import { expect, it, vi } from "vitest";
import { liveTransport } from "../../src/providers/tts/gemini-transport.js";
import { geminiRequest, tokenAllowance } from "../../src/providers/tts/gemini-request.js";
import { parseEnv } from "../../src/config/env.js";
import { deploymentStage, isVercelIngress } from "../../src/usage/client.js";
import { MemoryUsageStore, usageLimits } from "../../src/usage/budget.js";
import { RedisUsageStore } from "../../src/usage/redis-budget.js";

const common = { GEMINI_API_KEY: "fixture", FRONTEND_URL: "https://ui.example" };
const redis = { RATE_LIMIT_STORE: "redis", UPSTASH_REDIS_REST_URL: "https://fixture.upstash.io", UPSTASH_REDIS_REST_TOKEN: "fixture" };
const production = { ...common, ...redis, NODE_ENV: "production" };

it.each([
  { RATE_LIMIT_STORE: undefined }, { RATE_LIMIT_STORE: "memory" }, { UPSTASH_REDIS_REST_TOKEN: "" },
  { UPSTASH_REDIS_REST_URL: undefined }, { UPSTASH_REDIS_REST_URL: "http://example.org" },
  { UPSTASH_REDIS_REST_URL: "https://user@example.org/path" }, { GEMINI_IP_SHORT_MAX: "0" },
  { GEMINI_IP_DAILY_MAX: "-1" }, { GEMINI_DAILY_BYTES: "1.5" }, { GEMINI_DAILY_BYTES: "" },
  { GEMINI_IP_SHORT_MAX: "NaN" }, { VERCEL: "1" },
])("rejects unsafe configuration %#", invalid => {
  expect(() => parseEnv({ ...production, ...invalid })).toThrow(/Invalid environment variables/);
});
it("requires explicit memory locally and Redis on hosted previews", () => {
  expect(() => parseEnv(common)).toThrow(/RATE_LIMIT_STORE/);
  expect(() => parseEnv({ ...common, VERCEL: "1", VERCEL_ENV: "preview", RATE_LIMIT_STORE: "memory" })).toThrow(/RATE_LIMIT_STORE/);
  expect(usageLimits(parseEnv(production))).toEqual({
    minuteMax: 2, minuteTokens: 8000, shortMax: 2, shortMs: 900000, ipDaily: 3, globalDaily: 8, dailyBytes: 16000, dayMs: 86400000,
  });
});
it("separates local, test, preview and production namespaces", () => {
  expect(() => parseEnv({ ...production, VERCEL_ENV: "preview" })).toThrow(/VERCEL/);
  const stages = [
    parseEnv({ ...common, RATE_LIMIT_STORE: "memory" }),
    parseEnv({ ...common, RATE_LIMIT_STORE: "memory", NODE_ENV: "test" }),
    parseEnv({ ...production, VERCEL: "1", VERCEL_ENV: "preview" }),
    parseEnv({ ...production, VERCEL: "1", VERCEL_ENV: "production" }),
  ];
  expect(stages.map(deploymentStage)).toEqual(["development", "test", "preview", "production"]);
  expect(stages.map(isVercelIngress)).toEqual([false, false, true, true]);
});
it.each([null, true, 0, [1], [1, 2], [0, -1], [0, "2"]].map(reply => ({ reply })))("rejects unconfirmed SDK results %#", async ({ reply }) => {
  const store = new RedisUsageStore({ eval: vi.fn().mockResolvedValue(reply) }, "test", usageLimits(parseEnv(production)));
  await expect(store.evaluate("bucket", 3, "reserve", 1000)).rejects.toThrow("Unconfirmed");
});

it.each([
  { NODE_ENV:"development" }, { NODE_ENV:"test" }, { VERCEL_ENV:"preview" },
  { VERCEL: undefined, VERCEL_ENV: undefined }, { GEMINI_API_KEY: undefined }, { DEMO_SESSION_KEY: undefined }, { GEMINI_ALLOWED_COUNTRIES: undefined },
  { GEMINI_ALLOWED_COUNTRIES: "GB" }, { GEMINI_ALLOWED_COUNTRIES: "IN,CH" }, { GEMINI_ALLOWED_COUNTRIES: "de" },
])("rejects live synthesis outside the shared production configuration %#", invalid => {
  expect(() => parseEnv({ ...production, DEMO_SESSION_KEY:"c".repeat(64), GEMINI_ALLOWED_COUNTRIES:"IN", GEMINI_LIVE:"true", VERCEL:"1", VERCEL_ENV:"production", ...invalid })).toThrow();
});
it("accounts for shared minute tokens and expires at the precise rolling boundary", async () => {
  let now = 0;
  const store = new MemoryUsageStore(usageLimits(parseEnv(production)), () => now);
  expect(await store.evaluate("a", 100, "reserve", 5001)).toBe(0);
  now = 1000;
  expect(await store.evaluate("b", 100, "reserve", 3000)).toBe(59);
  expect(await store.evaluate("b", 100, "reserve", 2999)).toBe(0);
  expect(await store.evaluate("c", 1, "reserve", 1)).toBe(59);
  now = 60000;
  expect(await store.evaluate("c", 1, "reserve", 1)).toBe(0);
});

it("accepts opaque header-safe provider keys and rejects whitespace or line breaks", () => {
  expect(parseEnv({ ...production, GEMINI_API_KEY:"fixture.part+suffix=" }).GEMINI_API_KEY).toBe("fixture.part+suffix=");
  expect(() => parseEnv({ ...production, GEMINI_API_KEY:"fixture\r\nvalue" })).toThrow(/GEMINI_API_KEY/);
});

it("prevents external transport in the real default configuration", () => {
  const network = vi.fn();
  vi.stubGlobal("fetch", network);
  try {
    expect(() => liveTransport("https://example.invalid")).toThrow(/disabled/);
    expect(network).not.toHaveBeenCalled();
  } finally { vi.unstubAllGlobals(); }
});

it("reserves serialized UTF-8 prompt overhead and escaped transcript bytes", () => {
  const request = { text:'नमस्ते\n"કેમ છો"', voice:"Leda", language:"gu-IN", pitch:1, rate:1, volume:1 };
  const wireBytes = Buffer.byteLength(JSON.stringify(geminiRequest(request)), "utf8");
  expect(tokenAllowance(request)).toBe(wireBytes + 256);
  expect(wireBytes).toBeGreaterThan(Buffer.byteLength(request.text, "utf8"));
});
