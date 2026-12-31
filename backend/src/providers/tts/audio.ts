import { RateTransposer, Stretch } from "@soundtouchjs/core";
import { createMp3Encoder } from "wasm-media-encoders";
import type { TTSRequest } from "../../types/tts.js";
import { AppError } from "../../utils/error.js";

export const sampleRate = 24000;
const maxFrames = sampleRate * 90;
export const maxAudioBytes = maxFrames * 2 + 65536;
export const maxJsonBytes = 4 * Math.ceil(maxAudioBytes / 3) + 65536;
const invalid = () => new AppError("The speech provider returned invalid or unsupported audio.", 502);

function wavSamples(wav: Buffer): Buffer {
  if (wav.length < 44 || wav.toString("ascii", 0, 4) !== "RIFF" || wav.toString("ascii", 8, 12) !== "WAVE" ||
      wav.readUInt32LE(4) !== wav.length - 8) throw invalid();
  let format = false, samples: Buffer | undefined;
  for (let pos = 12, chunks = 0; pos < wav.length; chunks++) {
    if (chunks > 256 || pos + 8 > wav.length) throw invalid();
    const id = wav.toString("ascii", pos, pos + 4);
    const size = wav.readUInt32LE(pos + 4);
    const start = pos + 8;
    pos = start + size + size % 2;
    if (pos > wav.length) throw invalid();
    if (id === "fmt ") {
      if (format || size < 16 || wav.readUInt16LE(start) !== 1 || wav.readUInt16LE(start + 2) !== 1 ||
          wav.readUInt32LE(start + 4) !== sampleRate || wav.readUInt32LE(start + 8) !== sampleRate * 2 ||
          wav.readUInt16LE(start + 12) !== 2 || wav.readUInt16LE(start + 14) !== 16) throw invalid();
      format = true;
    } else if (id === "data") {
      if (!format || samples) throw invalid();
      samples = wav.subarray(start, start + size);
    }
  }
  if (!samples) throw invalid();
  return samples;
}

export function decodeAudio(mime: string, base64: string): Buffer {
  if (!base64 || base64.length % 4 || base64.length > Math.ceil(maxAudioBytes / 3) * 4 ||
      !/^[A-Za-z0-9+/]+={0,2}$/.test(base64)) throw invalid();
  const bytes = Buffer.from(base64, "base64");
  if (bytes.length > maxAudioBytes || bytes.toString("base64") !== base64) throw invalid();
  const [type, ...parameters] = mime.toLowerCase().split(";").map(p => p.trim());
  let samples: Buffer;
  if (type === "audio/wav" || type === "audio/x-wav") {
    samples = wavSamples(bytes);
  } else if (type === "audio/l16" && parameters.includes("rate=24000") &&
      parameters.every(p => ["codec=pcm", "rate=24000", "channels=1"].includes(p)) &&
      bytes.toString("ascii", 0, 4) !== "RIFF") {
    // Gemini's PCM examples specify signed little-endian mono samples.
    samples = bytes;
  } else throw invalid();
  if (!samples.length || samples.length % 2) throw invalid();
  if (samples.length / 2 > maxFrames) throw new AppError("Audio exceeds 90 seconds. Try a shorter passage.", 422);
  return samples;
}

export async function encodeSpeech(samples: Buffer, settings: Pick<TTSRequest, "rate" | "pitch" | "volume">) {
  const frames = samples.length / 2;
  const encoder = await createMp3Encoder();
  encoder.configure({ channels: 1, sampleRate, outputSampleRate: sampleRate, bitrate: 96 });
  const output: Buffer[] = [];
  const block = 2048;
  const mono = new Float32Array(block);
  if (settings.pitch === 1 && settings.rate === 1) {
    for (let pos = 0; pos < frames; pos += block) {
      const n = Math.min(block, frames - pos);
      for (let i = 0; i < n; i++) mono[i] = samples.readInt16LE((pos + i) * 2) / 32768 * settings.volume;
      output.push(Buffer.from(encoder.encode([mono.subarray(0, n)])));
    }
  } else {
    // Resampling changes both speed and pitch. WSOLA restores the specified
    // duration independently. Drain in blocks to bound DSP working memory.
    const transpose = new RateTransposer({ createBuffers: true });
    transpose.rate = settings.pitch;
    const stretch = new Stretch({ sampleRate, createBuffers: true });
    stretch.tempo = settings.rate / settings.pitch;
    const stereo = new Float32Array(block * 2);
    let remaining = Math.max(1, Math.round(frames / settings.rate));
    for (let pos = 0; remaining > 0; pos += block) {
      if (pos > frames + sampleRate * 2) throw invalid();
      for (let i = 0; i < block; i++) {
        const value = pos + i < frames ? samples.readInt16LE((pos + i) * 2) / 32768 : 0;
        stereo[2 * i] = stereo[2 * i + 1] = value;
      }
      transpose.inputBuffer!.putSamples(stereo);
      transpose.process();
      const transposed = transpose.outputBuffer!;
      while (transposed.frameCount) {
        const count = Math.min(block, transposed.frameCount);
        transposed.extract(stereo, 0, count);
        transposed.receive(count);
        stretch.inputBuffer!.putSamples(stereo, 0, count);
      }
      stretch.process();
      const available = stretch.outputBuffer!;
      while (available.frameCount && remaining) {
        const n = Math.min(remaining, block, available.frameCount);
        available.extract(stereo, 0, n);
        available.receive(n);
        for (let i = 0; i < n; i++) mono[i] = Math.max(-1, Math.min(1, stereo[i * 2] * settings.volume));
        output.push(Buffer.from(encoder.encode([mono.subarray(0, n)])));
        remaining -= n;
      }
    }
  }
  output.push(Buffer.from(encoder.finalize()));
  return Buffer.concat(output);
}
