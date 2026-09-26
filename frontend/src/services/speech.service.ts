import api from "./api";

import type {
  GenerateSpeechRequest,
  GenerateSpeechResponse,
} from "../types/speech.types";

import type { ApiResponse } from "../types/api.types";

export async function generateSpeech(
  payload: GenerateSpeechRequest,
): Promise<GenerateSpeechResponse> {
  const response = await api.post<
    ApiResponse<GenerateSpeechResponse>
  >(
    "/speech/generate",
    payload,
  );

  return response.data.data;
}