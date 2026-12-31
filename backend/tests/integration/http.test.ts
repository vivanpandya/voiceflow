import { expect, it } from "vitest";
import request from "supertest";
import app from "../../src/app.js";
import { parseEnv } from "../../src/config/env.js";

const payload = { text: "Hello", language: "en-US", voice: "example", rate: 1, pitch: 1, volume: 1 };

it("serves API metadata and returns a JSON 404 for unknown paths", async () => {
  await request(app).get("/api").expect(200, { success: true, message: "VoiceFlow API" });
  await request(app).get("/api/missing").expect(404, { success: false, message: "Route not found" });
});
it("allows the configured UI origin and returns a safe 403 for other origins", async () => {
  await request(app).options("/api/tts").set("Origin", "http://localhost:5173")
    .set("Access-Control-Request-Method", "POST").expect(204).expect("access-control-allow-origin", "http://localhost:5173");
  const denied = await request(app).get("/api").set("Origin", "https://other.example").expect(403);
  expect(denied.headers["access-control-allow-origin"]).toBeUndefined();
});
it("preserves parser 400 and 413 responses", async () => {
  await request(app).post("/api/tts").type("json").send("{").expect(400);
  await request(app).post("/api/tts").send({ text: "a".repeat(42000) }).expect(413);
});
it.each([{ text: "\u0000bad" }, { text: "\ud800" }, { text: "   " }, { text: "a".repeat(5001) }, { language: undefined }, { voice: undefined },
  { pitch: 0.49 }, { pitch: 2.01 }, { rate: 0.1 }, { volume: -0.1 }])("rejects invalid input %#", async invalid => {
  await request(app).post("/api/tts").send({ ...payload, ...invalid }).expect(400);
});
it.each([{ PORT: "0" }, { PORT: "65536" }, { NODE_ENV: "invalid" }, { GEMINI_TTS_MODEL: "unapproved" },
  { FRONTEND_URL: "broken" }, { FRONTEND_URL: "https://example.org/path" }, { NODE_ENV: "production" },
  { GEMINI_API_KEY: "invalid key" }, { GEMINI_LIVE: "yes" }])("validates environment fields %#", invalid => {
  expect(() => parseEnv({ RATE_LIMIT_STORE: "memory", ...invalid })).toThrow("Invalid environment variables");
});
