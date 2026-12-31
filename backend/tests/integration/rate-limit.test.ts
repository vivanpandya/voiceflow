import { expect, it, vi } from "vitest";
import request from "supertest";
import app from "../../src/app.js";

const synth = vi.hoisted(() => vi.fn());
vi.mock("../../src/services/voice.service.js", () => ({
  getAvailableVoices: () => [{ id: "test", language: "en-US" }],
}));
vi.mock("../../src/services/tts.service.js", () => ({ generateSpeech: synth }));
it("enforces the local synthesis allowance before provider work", async () => {
  synth.mockResolvedValue({ audioBuffer: Buffer.from([1]), contentType: "audio/mpeg" });
  const payload = { text: "Test", language: "en-US", voice: "test", rate: 1, pitch: 1, volume: 1 };
  for (let i = 0; i < 2; i++) await request(app).post("/api/tts").set("X-VoiceFlow-Adult", "1").send(payload).expect(200);
  const response = await request(app).post("/api/tts").set("X-VoiceFlow-Adult", "1").send(payload).expect(429);
  expect(response.body.success).toBe(false);
  expect(response.headers["retry-after"]).toBeDefined();
  expect(synth).toHaveBeenCalledTimes(2);
});
