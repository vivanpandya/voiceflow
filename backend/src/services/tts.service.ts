import { geminiTTSProvider } from "../providers/tts/gemini-tts.provider.js";
import type { TTSRequest } from "../types/tts.js";

export const generateSpeech = (request: TTSRequest) => geminiTTSProvider.generateSpeech(request);
