// Deterministic signal for transport, DSP and decoder tests. No external audio files.
export function tone(frames = 24000) {
  const pcm = Buffer.alloc(frames * 2);
  for (let i = 0; i < frames; i++) pcm.writeInt16LE(Math.round(12000 * Math.sin(2 * Math.PI * 440 * i / 24000)), i * 2);
  return pcm;
}
export function wave(pcm = tone()) {
  const result = Buffer.alloc(44 + pcm.length);
  result.write("RIFF"); result.writeUInt32LE(result.length - 8, 4); result.write("WAVEfmt ", 8);
  result.writeUInt32LE(16, 16); result.writeUInt16LE(1, 20); result.writeUInt16LE(1, 22);
  result.writeUInt32LE(24000, 24); result.writeUInt32LE(48000, 28); result.writeUInt16LE(2, 32);
  result.writeUInt16LE(16, 34); result.write("data", 36); result.writeUInt32LE(pcm.length, 40);
  pcm.copy(result, 44);
  return result;
}
export function speechResponse(data = wave(), mimeType = "audio/wav") {
  return Response.json({ candidates: [{ finishReason: "STOP", content: { parts: [
    { inlineData: { mimeType, data: data.toString("base64") } },
  ] } }] });
}
