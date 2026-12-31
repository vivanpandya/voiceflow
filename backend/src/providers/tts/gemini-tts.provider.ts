import { z } from "zod";
import { env } from "../../config/env.js";
import type { TTSRequest, TTSResponse } from "../../types/tts.js";
import { AppError } from "../../utils/error.js";
import type { TTSProvider } from "./tts.provider.js";
import { catalog, selectCatalogVoice, validateSpeechProfile } from "./voice-profile.js";
import { decodeAudio, encodeSpeech, maxJsonBytes } from "./audio.js";
import { geminiRequest } from "./gemini-request.js";
import { liveTransport } from "./gemini-transport.js";

const responseSchema = z.object({
  promptFeedback: z.object({ blockReason: z.string().optional() }).optional(),
  candidates: z.array(z.object({
    finishReason: z.string().optional(),
    content: z.object({ parts: z.array(z.object({
      inlineData: z.object({ mimeType: z.string(), data: z.string() }).optional(),
    })) }).optional(),
  })).optional(),
});
const badResponse = () => new AppError("The speech provider returned an incomplete response.", 502);

async function readJson(response: Response, maxBytes: number): Promise<unknown> {
  if (!response.body || response.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    await response.body?.cancel();
    throw badResponse();
  }
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        throw new AppError("Audio is too long. Try a shorter passage.", 422);
      }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  try { return JSON.parse(Buffer.concat(chunks).toString("utf8")); } catch { throw badResponse(); }
}

async function extractSamples(response: Response) {
  const parsed = responseSchema.safeParse(await readJson(response, maxJsonBytes));
  if (!parsed.success) throw badResponse();
  const candidate = parsed.data.candidates?.[0];
  if (parsed.data.promptFeedback?.blockReason || ["SAFETY", "PROHIBITED_CONTENT", "BLOCKLIST", "RECITATION",
    "SPII", "IMAGE_SAFETY"].includes(candidate?.finishReason ?? "")) {
    throw new AppError("The speech provider declined this passage. Please revise the text.", 422);
  }
  if (parsed.data.candidates?.length !== 1 || candidate?.finishReason !== "STOP") throw badResponse();
  const parts = candidate.content?.parts.filter(part => part.inlineData);
  if (parts?.length !== 1 || !parts[0].inlineData) throw badResponse();
  return decodeAudio(parts[0].inlineData.mimeType, parts[0].inlineData.data);
}

export class GeminiTTSProvider implements TTSProvider {
  private active = 0;
  constructor(private transport = liveTransport) {}
  async getAvailableVoices() { return catalog; }
  async generateSpeech(request: TTSRequest): Promise<TTSResponse> {
    validateSpeechProfile(request);
    selectCatalogVoice(request, catalog);
    if (this.active >= 2) throw new AppError("Speech processing is busy. Please retry shortly.", 503);
    this.active++;
    const signal = AbortSignal.timeout(90000);
    try {
      const response = await this.transport("https://generativelanguage.googleapis.com/v1beta/models/" + env.GEMINI_TTS_MODEL + ":generateContent", {
        method: "POST", redirect: "error", cache: "no-store", signal,
        headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY ?? "" },
        body: JSON.stringify(geminiRequest(request)),
      });
      if (!response.ok) {
        if (response.status === 400) {
          const body = await readJson(response, 16384).catch(() => undefined);
          const diagnostic = z.object({error: z.object({details: z.array(z.object({reason:z.string().optional()})).optional()})}).safeParse(body);
          const auth = diagnostic.success && diagnostic.data.error.details?.some(entry => entry.reason?.startsWith("API_KEY_"));
          if (auth) throw new AppError("Speech provider access is unavailable.", 503);
          throw new AppError("The speech provider could not process this passage.", 400);
        }
        await response.body?.cancel();
        if (response.status === 429) {
          const header = response.headers.get("retry-after") ?? "";
          const seconds = /^\d+$/.test(header) ? Number(header) : Math.ceil((Date.parse(header) - Date.now()) / 1000);
          const retry = Number.isSafeInteger(seconds) && seconds > 0 ? Math.min(seconds, 86400) : 60;
          throw new AppError("The Gemini speech quota is exhausted.", 429, true, retry);
        }
        if (response.status === 401 || response.status === 403) throw new AppError("Speech provider access is unavailable.", 503);
        if ([408, 504].includes(response.status)) throw new AppError("Speech generation timed out. Try a shorter passage.", 504);
        throw new AppError("The speech provider is temporarily unavailable.", response.status >= 500 ? 503 : 502);
      }
      const samples = await extractSamples(response);
      return { audioBuffer: await encodeSpeech(samples, request), contentType: "audio/mpeg" };
    } catch (error) {
      if (error instanceof AppError) throw error;
      if (signal.aborted || (error instanceof Error && ["AbortError", "TimeoutError"].includes(error.name))) {
        throw new AppError("Speech generation timed out. Try a shorter passage.", 504);
      }
      throw new AppError("Speech processing is temporarily unavailable.", 503);
    } finally { this.active--; }
  }
}
export const geminiTTSProvider = new GeminiTTSProvider();
