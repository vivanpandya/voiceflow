import type { Voice } from "../types/voice.js";

import { GoogleTTSProvider } from "../providers/tts/google-tts.provider.js";

const ttsProvider = new GoogleTTSProvider();

export const getAvailableVoices = async (): Promise<Voice[]> => {
  return ttsProvider.getAvailableVoices();
};