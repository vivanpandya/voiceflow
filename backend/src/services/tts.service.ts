import type {
  TTSRequest,
  TTSResponse,
} from "../types/tts.js";

import { GoogleTTSProvider } from "../providers/tts/google-tts.provider.js";

const ttsProvider = new GoogleTTSProvider();

export const generateSpeech = async (
  request: TTSRequest
): Promise<TTSResponse> => {
  return ttsProvider.generateSpeech(request);
};