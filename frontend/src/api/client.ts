import api from "../services/api.ts";
import type { ApiResponse } from "../types/api.types";
import type { Voice } from "../types/voice.types";

function isVoice(value: unknown): value is Voice {
  if (!value || typeof value !== "object") return false;
  const row = value as Partial<Voice>;
  return typeof row.id === "string" && Boolean(row.id.trim()) &&
    typeof row.name === "string" && Boolean(row.name.trim()) &&
    typeof row.language === "string" && Boolean(row.language.trim()) &&
    (row.gender === undefined || typeof row.gender === "string") &&
    typeof row.maxTextBytes === "number" && row.maxTextBytes > 0 &&
    typeof row.controls?.rate === "boolean" && typeof row.controls.pitch === "boolean" &&
    typeof row.controls.volume === "boolean";
}

export async function getVoices(signal?: AbortSignal): Promise<Voice[]> {
  const { data } = await api.get<ApiResponse<Voice[]>>("/voices", { signal, timeout: 15000 });
  if (!data.success || !Array.isArray(data.data)) throw new Error("Could not load the voice catalog.");
  const catalog = new Map<string, Voice>();
  for (const voice of data.data) {
    if (isVoice(voice)) catalog.set(voice.id + ":" + voice.language, voice);
  }
  if (data.data.length && !catalog.size) throw new Error("The voice catalog has an unsupported format.");
  return [...catalog.values()];
}
