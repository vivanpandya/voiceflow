import api from "./api.ts";
import type { GenerateSpeechRequest, GenerateSpeechResponse } from "../types/speech.types";
import { formatFileName } from "../utils/formatFileName.ts";

export async function generateSpeech(
  { text, language, voiceId, settings, adultConfirmed }: GenerateSpeechRequest,
  signal?: AbortSignal,
): Promise<GenerateSpeechResponse> {
  if (!adultConfirmed) throw new Error("Confirm that you are at least 18 before generating speech.");
  const { data } = await api.post<Blob>("/tts", { text, language, voice: voiceId, ...settings }, {
    responseType: "blob", signal, headers: { "X-VoiceFlow-Adult": "1" },
  });
  if (!(data instanceof Blob) || !/^audio\/mpeg(?:;|$)/i.test(data.type) || data.size < 4) {
    throw new Error("VoiceFlow returned an invalid MP3. Please try again.");
  }
  const header = new Uint8Array(await data.slice(0, 4).arrayBuffer());
  const id3 = header[0] === 0x49 && header[1] === 0x44 && header[2] === 0x33;
  const frame = header[0] === 0xff && (header[1] & 0xe0) === 0xe0;
  if (!id3 && !frame) throw new Error("VoiceFlow returned unreadable audio. Please try again.");
  return { audioUrl: URL.createObjectURL(data), fileName: formatFileName(text) };
}
