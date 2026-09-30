import type {
  TTSRequest,
  TTSResponse,
} from "../../types/tts.js";

import type { Voice } from "../../types/voice.js";

export interface TTSProvider {
  generateSpeech(
    request: TTSRequest
  ): Promise<TTSResponse>;

  getAvailableVoices(): Promise<Voice[]>;
}