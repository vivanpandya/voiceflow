import request from "supertest";
import { describe, expect, it, vi } from "vitest";

const { mockGenerateSpeech } = vi.hoisted(() => ({
  mockGenerateSpeech: vi.fn(),
}));

vi.mock("../../src/services/tts.service.js", () => ({
  generateSpeech: mockGenerateSpeech,
}));
vi.mock("../../src/services/voice.service.js", () => ({
  getAvailableVoices: () => [{ id: "Kore", language: "en-US" }],
}));
import app from "../../src/app.js";

describe("POST /api/tts", () => {
  it("should generate speech successfully", async () => {
    mockGenerateSpeech.mockResolvedValue({
      audioBuffer: Buffer.from("fake-mp3-audio"),
      contentType: "audio/mpeg",
    });

    const response = await request(app)
      .post("/api/tts").set("X-VoiceFlow-Adult", "1")
      .send({
        text: "Hello from VoiceFlow",
        language: "en-US",
        voice: "Kore",
        rate: 1,
        pitch: 1,
        volume: 1,
      });

    expect(response.status).toBe(200);
    expect(response.headers["content-type"]).toMatch(/audio\/mpeg/);
    expect(response.body).toBeDefined();

    expect(mockGenerateSpeech).toHaveBeenCalledWith({
      text: "Hello from VoiceFlow",
      language: "en-US",
      voice: "Kore",
      rate: 1,
      pitch: 1,
      volume: 1,
    });
  });

  it("should reject an empty text", async () => {
    const response = await request(app)
      .post("/api/tts").set("X-VoiceFlow-Adult", "1")
      .send({
        text: "",
        language: "en-US",
        voice: "Kore",
        rate: 1,
        pitch: 1,
        volume: 1,
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe("Validation failed");
  });

  it("should reject an invalid rate", async () => {
    const response = await request(app)
      .post("/api/tts").set("X-VoiceFlow-Adult", "1")
      .send({
        text: "Hello from VoiceFlow",
        language: "en-US",
        voice: "Kore",
        rate: 3,
        pitch: 1,
        volume: 1,
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe("Validation failed");
  });

  it("should reject an invalid volume", async () => {
    const response = await request(app)
      .post("/api/tts").set("X-VoiceFlow-Adult", "1")
      .send({
        text: "Hello from VoiceFlow",
        language: "en-US",
        voice: "Kore",
        rate: 1,
        pitch: 1,
        volume: 2,
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe("Validation failed");
  });
});
