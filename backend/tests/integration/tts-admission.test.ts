import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createTtsRouter } from "../../src/routes/tts.routes.js";
import { createTtsAdmission } from "../../src/middleware/tts-admission.middleware.js";
import { MemoryUsageStore, type Limits, type UsageStore } from "../../src/usage/budget.js";
import { errorMiddleware } from "../../src/middleware/error.middleware.js";
import { RedisUsageStore, redisClient } from "../../src/usage/redis-budget.js";

const mocks = vi.hoisted(() => ({ load: vi.fn(), synthesize: vi.fn() }));
vi.mock("../../src/services/voice.service.js", () => ({
  getAvailableVoices: mocks.load,
}));
vi.mock("../../src/services/tts.service.js", () => ({ generateSpeech: mocks.synthesize }));

const policy: Limits = { minuteMax: 100, minuteTokens: 100000, shortMax: 5, shortMs: 900000, ipDaily: 30, globalDaily: 100, dailyBytes: 100000, dayMs: 86400000 };
const catalog = [{ id: "Charon", language: "hi-IN" }, { id: "Kore", language: "gu-IN" }];
const payload = { voice: catalog[0].id, language: "hi-IN", text: "ह", rate: 1, pitch: 1, volume: 1 };

function instance(store: UsageStore, hosted = true) {
  const app = express();
  app.use(express.json());
  app.use("/api/tts", createTtsRouter(createTtsAdmission(store, hosted)));
  app.use(errorMiddleware);
  return app;
}
const post = (app: ReturnType<typeof instance>, ip = "192.0.2.1", body = payload) =>
  request(app).post("/api/tts").set("X-VoiceFlow-Adult", "1").set("X-Forwarded-For", ip).send(body);

beforeEach(() => {
  vi.resetAllMocks();
  mocks.load.mockResolvedValue(catalog);
  mocks.synthesize.mockResolvedValue({ audioBuffer: Buffer.from([1]), contentType: "audio/mpeg" });
});

describe("Gemini admission", () => {
  it("applies the short rolling allowance and gives the exact retry boundary", async () => {
    let now = 10000;
    const app = instance(new MemoryUsageStore({ ...policy, shortMax: 2 }, () => now));
    await post(app).expect(200);
    now += 1000;
    await post(app).expect(200);
    await post(app).expect(429).expect("retry-after", "899");
    now += 899000;
    await post(app).expect(200);
    await post(app).expect(429).expect("retry-after", "1");
    expect(mocks.synthesize).toHaveBeenCalledTimes(3);
  });
  it("retains the per-IP daily cap after the short window resets", async () => {
    let now = 0;
    const app = instance(new MemoryUsageStore({ ...policy, ipDaily: 1 }, () => now));
    await post(app).expect(200);
    now += policy.shortMs;
    await post(app).expect(429).expect("retry-after", "85500");
    await post(app, "192.0.2.2").expect(200);
    now = policy.dayMs;
    await post(app).expect(200);
  });
  it("enforces weighted Hindi and Gujarati bytes, including the exact boundary", async () => {
    let now = 0;
    const app = instance(new MemoryUsageStore({ ...policy, dailyBytes: 9 }, () => now));
    await post(app, "192.0.2.1", { ...payload, text: "  ह  " }).expect(200);
    now += 2000;
    const gujarati = { ...payload, voice: "Kore", language: "gu-IN", text: "કક" };
    await post(app, "192.0.2.2", gujarati).expect(200);
    const denied = await post(app, "192.0.2.3", gujarati).expect(429).expect("retry-after", "86400");
    expect(denied.body).toEqual({ success: false, message: expect.stringMatching(/usage limit/i) });
    expect(mocks.synthesize).toHaveBeenCalledTimes(2);
    now = policy.dayMs;
    await post(app).expect(200);
  });
  it.each([
    { globalDaily: 3, dailyBytes: 1000 },
    { globalDaily: 100, dailyBytes: 9 },
  ])("shares concurrent admissions across two routers using the memory model %#", async limits => {
    const store = new MemoryUsageStore({ ...policy, ...limits });
    const apps = [instance(store), instance(store)];
    const responses = await Promise.all(Array.from({ length: 10 }, (_, i) => post(apps[i % 2], "192.0.2." + (i + 1))));
    expect(responses.filter(r => r.status === 200)).toHaveLength(3);
    expect(responses.filter(r => r.status === 429)).toHaveLength(7);
    expect(mocks.synthesize).toHaveBeenCalledTimes(3);
  });
  it("ignores forwarding headers on direct connections", async () => {
    const app = instance(new MemoryUsageStore({ ...policy, shortMax: 1 }), false);
    await post(app, "192.0.2.1").expect(200);
    await post(app, "192.0.2.2").expect(429);
  });
  it("groups mapped IPv4 together and native IPv6 at /56", async () => {
    const app = instance(new MemoryUsageStore({ ...policy, shortMax: 1 }));
    await post(app, "192.0.2.1").expect(200);
    await post(app, "::ffff:c000:201").expect(429);
    await post(app, "2001:db8:0:1200::1").expect(200);
    await post(app, "2001:db8:0:12ff::2").expect(429);
    await post(app, "2001:db8:0:1300::1").expect(200);
  });
  it.each(["", "unknown", "192.0.2.1, 192.0.2.2", "fe80::1%12"])("fails closed for ambiguous hosted client %#", async ip => {
    const app = instance(new MemoryUsageStore(policy));
    const r = await post(app, ip).expect(503);
    expect(r.body.success).toBe(false);
    expect(mocks.synthesize).not.toHaveBeenCalled();
  });
  it("validates body, byte length, voice controls and membership before reservation", async () => {
    const evaluate = vi.fn().mockResolvedValue(0);
    const app = instance({ evaluate });
    for (const invalid of [{ text: "  " }, { text: "ह".repeat(1700) }, { language: "de-DE" }, { voice: "Kore", pitch: 2 }]) {
      await post(app, "192.0.2.1", { ...payload, ...invalid }).expect(400);
    }
    expect(evaluate).not.toHaveBeenCalled();
    expect(mocks.synthesize).not.toHaveBeenCalled();
  });
  it("uses one confirmed reservation per valid request and accounts for prompt overhead", async () => {
    const evaluate = vi.fn().mockResolvedValueOnce(7).mockResolvedValueOnce(0);
    const app = instance({ evaluate });
    await post(app).expect(429).expect("retry-after", "7");
    await post(app).expect(200);
    expect(evaluate.mock.calls.map(args => args[2])).toEqual(["reserve", "reserve"]);
    expect(evaluate.mock.calls[0][3]).toBeGreaterThan(Buffer.byteLength(payload.text));
    expect(mocks.synthesize).toHaveBeenCalledOnce();
  });
  it("keeps reservations after an ambiguous synthesis failure", async () => {
    mocks.synthesize.mockRejectedValueOnce(new Error("provider unavailable"));
    const app = instance(new MemoryUsageStore({ ...policy, globalDaily: 1 }));
    await post(app).expect(500);
    await post(app).expect(429);
    expect(mocks.synthesize).toHaveBeenCalledOnce();
  });
  it("returns safe 503 JSON when Redis rejects an operation", async () => {
    const app = instance({ evaluate: vi.fn().mockRejectedValue(new Error("private diagnostic")) });
    const r = await post(app).expect(503).expect("retry-after", "3");
    expect(r.body).toEqual({ success: false, message: expect.stringMatching(/temporarily unavailable/) });
    expect(mocks.synthesize).not.toHaveBeenCalled();
  });
  it("aborts a stalled SDK request within its deadline and never synthesizes", async () => {
    const transport = vi.fn((_url: unknown, init: RequestInit) => new Promise<Response>((_ok, fail) => {
      init.signal!.addEventListener("abort", () => fail(new Error("aborted")), { once: true });
    }));
    vi.stubGlobal("fetch", transport);
    try {
      const redis = redisClient({ UPSTASH_REDIS_REST_URL: "https://fixture.invalid", UPSTASH_REDIS_REST_TOKEN: "test" });
      await post(instance(new RedisUsageStore(redis, "test", policy))).expect(503);
      expect(transport).toHaveBeenCalledOnce();
      expect(mocks.synthesize).not.toHaveBeenCalled();
    } finally { vi.unstubAllGlobals(); }
  }, 7000);
});
