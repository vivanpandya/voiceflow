import { issueTicket } from "../../src/security/demo-access.js";
import request from "supertest";
import { expect, it, vi } from "vitest";


it("keeps health available and blocks TTS before Gemini when production Redis denies access", async () => {
  const key = "a".repeat(64);
  vi.stubEnv("DEMO_SESSION_KEY", key);
  const authorization = "Bearer " + issueTicket(key, "production", "https://frontend.example", Math.floor(Date.now()/1000) + 60);
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("VERCEL", "1");
  vi.stubEnv("VERCEL_ENV", "production");
  vi.stubEnv("GEMINI_ALLOWED_COUNTRIES", "IN");
  vi.stubEnv("GEMINI_LIVE", "true");
  vi.stubEnv("FRONTEND_URL", "https://frontend.example");
  vi.stubEnv("RATE_LIMIT_STORE", "redis");
  vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://redis.invalid");
  vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "test-token");
  const fetchRedis = vi.fn(async () => new Response(JSON.stringify({ error: "NOPERM private diagnostic" }), { status: 403 }));
  vi.stubGlobal("fetch", fetchRedis);
  const warning = vi.spyOn(console, "warn").mockImplementation(() => {});
  try {
    const { default: app } = await import("../../src/app.js");
    await request(app).get("/api/health").set("x-vercel-ip-country", "IN").set("Authorization", authorization).expect(200);
    expect(fetchRedis).not.toHaveBeenCalled();
    const body = {
      text: "Hello", language: "en-US", voice: "Kore", rate: 1, pitch: 1, volume: 1,
    };
    for (const region of ["", "GB"]) await request(app).post("/api/tts").set("Authorization", authorization).set("X-VoiceFlow-Adult", "1").set("x-vercel-ip-country", region).send(body).expect(403);
    expect(fetchRedis).not.toHaveBeenCalled();
    const res = await request(app).post("/api/tts").set("Authorization", authorization).set("X-VoiceFlow-Adult", "1").set("x-vercel-ip-country", "IN").set("X-Forwarded-For", "192.0.2.1").send(body).expect(503).expect("retry-after", "3");
    expect(res.body).toEqual({ success: false, message: expect.stringMatching(/temporarily unavailable/) });
    expect(warning).toHaveBeenCalledWith("TTS usage check unavailable", { reason: "redis-permission" });
    expect(fetchRedis).toHaveBeenCalledOnce();
    expect(fetchRedis.mock.calls[0]).toEqual(expect.arrayContaining([expect.stringContaining("redis.invalid")]));
    await request(app).get("/api/health").set("x-vercel-ip-country", "IN").set("Authorization", authorization).expect(200);
  } finally {
    warning.mockRestore();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  }
});
