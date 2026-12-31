// Explicit, opt-in live Redis exercise. No Google RPC or production usage key is used.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mock } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";
import express from "express";
import { speechResponse, tone } from "../fixtures/speech.ts";
import request from "supertest";
const local = process.argv.includes("--local-redis");
if (!local && !process.argv.includes("--confirm-live-redis")) throw new Error("Pass --confirm-live-redis after approving live test writes.");
if (local) process.env.DOTENV_CONFIG_PATH = ".env.unused-in-tests";
else await import("dotenv/config");
const credentials = {
  UPSTASH_REDIS_REST_URL: process.env.UPSTASH_REDIS_REST_URL,
  UPSTASH_REDIS_REST_TOKEN: process.env.UPSTASH_REDIS_REST_TOKEN,
};
const endpoint = URL.canParse(credentials.UPSTASH_REDIS_REST_URL) && new URL(credentials.UPSTASH_REDIS_REST_URL);
if (!local && (!endpoint || endpoint.protocol !== "https:" || !endpoint.hostname.endsWith(".upstash.io") ||
    endpoint.origin !== endpoint.href.replace(/\/$/, "") || !credentials.UPSTASH_REDIS_REST_TOKEN)) {
  throw new Error("Configure the Upstash HTTPS origin and REST token for this test.");
}
// The app's default routes can only use memory. Only the injected test adapters write Redis.
Object.assign(process.env, { NODE_ENV: "test", RATE_LIMIT_STORE: "memory", GEMINI_LIVE: "false", GEMINI_API_KEY: "offline-fixture" });
delete process.env.VERCEL;
delete process.env.VERCEL_ENV;
let syntheses = 0;
mock.module(new URL("../../dist/providers/tts/gemini-transport.js", import.meta.url).href, { namedExports: {
  liveTransport: async () => { syntheses++; return speechResponse(tone(1000), "audio/L16;rate=24000"); },
} });

async function run(localClient) {
  const { RedisUsageStore, redisClient } = await import("../../dist/usage/redis-budget.js");
  const { createTtsAdmission } = await import("../../dist/middleware/tts-admission.middleware.js");
  const { createTtsRouter } = await import("../../dist/routes/tts.routes.js");
  const keyPrefix = "voiceflow:tts:v1:test:live:" + randomUUID() + ":";
  const makeClient = localClient ?? (() => redisClient(credentials));
  const clients = [makeClient(), makeClient()];
  const limits = { minuteMax: 10, minuteTokens: 10000, shortMax: 10, shortMs: 1000, ipDaily: 10, globalDaily: 10, dailyBytes: 100, dayMs: 12000 };
  const keys = [];
  function apps(label, overrides) {
    const key = keyPrefix + label;
    keys.push(key);
    return clients.map(client => {
      const store = new RedisUsageStore(client, key, { ...limits, ...overrides });
      const app = express();
      app.use(express.json(), createTtsRouter(createTtsAdmission(store, true)));
      return app;
    });
  }
  function send(app, n) {
    const body = { text: n % 2 ? "ह" : "ક", voice: "Kore", language: n % 2 ? "hi-IN" : "gu-IN", rate: 1, pitch: 1, volume: 1 };
    return request(app).post("/").set("X-VoiceFlow-Adult", "1").set("X-Forwarded-For", "192.0.2." + n).send(body);
  }

  const cases = [["requests", { globalDaily: 2 }], ["bytes", { dailyBytes: 6 }], ["minute", { minuteMax: 2 }]];
  const { tokenAllowance } = await import("../../dist/providers/tts/gemini-request.js");
  const cost = tokenAllowance({text:"હ",language:"gu-IN",voice:"Kore"});
  cases.push(["tokens", { minuteTokens: cost * 2 }]);
  for (const [label, overrides] of cases) {
    const pair = apps(label, overrides);
    const before = syntheses;
    const responses = await Promise.all([1, 2, 3, 4].map(n => send(pair[n % 2], n)));
    assert.deepEqual(responses.map(r => r.status).sort(), [200, 200, 429, 429]);
    for (const r of responses.filter(r => r.status === 429)) assert.ok(Number(r.headers["retry-after"]) >= 1);
    assert.equal(syntheses - before, 2);
    const ttl = await clients[0].pttl(keys.at(-1));
    assert.ok(ttl > 0 && ttl <= limits.dayMs);
    console.log(label + ": 2 admitted / 2 limited across two Redis clients, TTL verified");
  }

  const pair = apps("ip", { shortMax: 1, ipDaily: 2 });
  await send(pair[0], 1).expect(200);
  await send(pair[1], 1).expect(429).expect("retry-after", "1");
  await sleep(1100);
  await send(pair[1], 1).expect(200);
  const daily = await send(pair[0], 1).expect(429);
  assert.ok(Number(daily.headers["retry-after"]) > 1);
  if (local) {
    // Seed a pre-migration three-column row only on the network-isolated fixture.
    const key = keyPrefix + "legacy";
    const original = await clients[0].eval(
      "local t=redis.call('TIME'); local row=cjson.encode({{tonumber(t[1])*1000,'old',3}}); redis.call('SET',KEYS[1],row,'PX',12000); return row",
      [key], []);
    const store = new RedisUsageStore(clients[1], key, limits);
    assert.ok(await store.evaluate("new", 1, "reserve", 1) > 0);
    assert.equal(await clients[0].eval("return redis.call('GET',KEYS[1])", [key], []), original);
    console.log("Legacy ledger consumed full minute headroom and remained byte-identical after rejection.");
  }
  assert.equal(syntheses, 10);
  await sleep(limits.dayMs + 100);
  assert.equal(await clients[0].exists(...keys), 0);
  console.log("IP short and daily limits verified. All five isolated keys expired. 10 mock syntheses, 0 Gemini requests.");
}
try {
  if (local) {
    const { withLocalRedis } = await import("./local-redis.mjs");
    await withLocalRedis(run);
  } else {
    await run();
  }
} catch (error) {
  // SDK diagnostics may include request details. Report only bounded assertion/status information.
  console.error(local ? "Local Redis verification failed." : "Live Redis verification failed.", error instanceof assert.AssertionError
    ? error.message : "Check network, Redis credentials, command permissions and the backend build.");
  process.exitCode = 1;
}
