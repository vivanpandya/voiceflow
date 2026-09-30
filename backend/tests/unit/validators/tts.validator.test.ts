import { describe, expect, it } from "vitest";

import { generateTTSValidator } from "../../../src/validators/tts.validator.js";

describe("generateTTSValidator", () => {
  it("should accept valid TTS input", () => {
    const result = generateTTSValidator.safeParse({
      text: "Hello, welcome to VoiceFlow.",
      language: "en-US",
      voice: "default",
      rate: 1,
      pitch: 1,
      volume: 1,
    });

    expect(result.success).toBe(true);
  });

  it("should reject empty text", () => {
    const result = generateTTSValidator.safeParse({
      text: "",
      language: "en-US",
      voice: "default",
      rate: 1,
      pitch: 1,
      volume: 1,
    });

    expect(result.success).toBe(false);
  });

  it("should reject invalid rate", () => {
    const result = generateTTSValidator.safeParse({
      text: "Hello",
      language: "en-US",
      voice: "default",
      rate: 3,
      pitch: 1,
      volume: 1,
    });

    expect(result.success).toBe(false);
  });

  it("should reject invalid volume", () => {
    const result = generateTTSValidator.safeParse({
      text: "Hello",
      language: "en-US",
      voice: "default",
      rate: 1,
      pitch: 1,
      volume: 2,
    });

    expect(result.success).toBe(false);
  });
});