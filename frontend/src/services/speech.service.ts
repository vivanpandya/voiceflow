import api from "./api";

import type {
  GenerateSpeechRequest,
  GenerateSpeechResponse,
} from "../types/speech.types";

export async function generateSpeech(
  payload: GenerateSpeechRequest,
): Promise<GenerateSpeechResponse> {
  const response = await api.post(
    "/tts",
    {
      text: payload.text,
      language: payload.language,
      voice: payload.voiceId,
      rate: payload.settings.rate,
      pitch: payload.settings.pitch,
      volume: payload.settings.volume,
    },
    {
      responseType: "blob",
    },
  );

  const contentType =
    typeof response.headers["content-type"] === "string"
      ? response.headers["content-type"]
      : "audio/mpeg";

  const audioBlob = new Blob(
    [response.data],
    {
      type: contentType,
    },
  );

  const audioUrl = URL.createObjectURL(
    audioBlob,
  );

  return {
    audioUrl,
    fileName: "voiceflow.mp3",
  };
}