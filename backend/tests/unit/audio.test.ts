import { expect, it } from "vitest";
import { decodeAudio, encodeSpeech } from "../../src/providers/tts/audio.js";
import { tone, wave } from "../fixtures/speech.js";

it("walks RIFF chunks, including odd-sized padded metadata", () => {
  const pcm = tone(32);
  const wav = Buffer.concat([wave(pcm), Buffer.from([74,85,78,75,1,0,0,0,99,0])]);
  wav.writeUInt32LE(wav.length - 8, 4);
  expect(decodeAudio("audio/wav", wav.toString("base64"))).toEqual(pcm);
});
it.each([[0,0], [4,15], [12,0], [16,1], [20,3], [22,2], [24,0], [28,0], [32,4], [34,32], [36,0], [41,255]])(
  "rejects malformed or unsupported WAV field at %i", (offset, value) => {
    const wav = wave(tone(8)); wav[offset] = value;
    expect(() => decodeAudio("audio/wav", wav.toString("base64"))).toThrow();
  });
it.each([["audio/mpeg","AAAA"],["audio/L16;rate=44100","AAAA"],["audio/L16;rate=24000;channels=2","AAAA"],
  ["audio/wav","[invalid]"],["audio/wav",""],["audio/L16;rate=24000","AQ=="]])("rejects invalid audio %#", (mime,data) => {
  expect(() => decodeAudio(mime,data)).toThrow();
});
it("bounds decoded PCM duration", () => {
  expect(() => decodeAudio("audio/l16;rate=24000",Buffer.alloc(24000*90*2+2).toString("base64"))).toThrow(/90 seconds/);
});
it.each([[1,1,1],[0.5,2,0.5],[2,0.5,1],[1,1,0]])("encodes speed %d, pitch %d, volume %d", async (rate,pitch,volume) => {
  const pcm = tone();
  const mp3 = await encodeSpeech(pcm,{ rate,pitch,volume });
  expect(mp3.subarray(0,3)).toEqual(Buffer.from([255,243,164]));
  expect(Math.abs(mp3.length / 12000 - 1/rate)).toBeLessThan(0.1);
  if (volume === 0) expect(mp3).toEqual(await encodeSpeech(Buffer.alloc(pcm.length),{rate,pitch,volume:1}));
});
