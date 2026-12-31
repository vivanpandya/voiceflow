import type { TTSRequest } from "../../types/tts.js";
import type { Voice } from "../../types/voice.js";
import { AppError } from "../../utils/error.js";

// Curated subset of the Gemini speech guide's prebuilt voices and supported languages.
export const languages = { "en-US": "English", "hi-IN": "Hindi", "gu-IN": "Gujarati", "de-DE": "German" } as const;
export const maxTextBytes = 3000;
const names = ["Kore", "Puck", "Charon", "Zephyr", "Leda", "Fenrir"];
export const catalog: Voice[] = Object.keys(languages).flatMap(language =>
  names.map(name => ({ id: name, name, language, controls: { rate: true, pitch: true, volume: true }, maxTextBytes })));

export function validateSpeechProfile(request: TTSRequest) {
  if (Buffer.byteLength(request.text, "utf8") > maxTextBytes) {
    throw new AppError("Text exceeds the 3,000 UTF-8 byte limit.", 400);
  }
}

export function selectCatalogVoice(request: TTSRequest, catalog: Voice[]) {
  const voice = catalog.find(row => row.id === request.voice && row.language === request.language);
  if (!voice) throw new AppError("Select an available voice for this language.", 400);
  return voice;
}
