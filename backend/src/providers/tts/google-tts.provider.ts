import textToSpeech from "@google-cloud/text-to-speech";

import type {
  TTSRequest,
  TTSResponse,
} from "../../types/tts.js";

import type { Voice } from "../../types/voice.js";

import type { TTSProvider } from "./tts.provider.js";

/**
 * Gemini-TTS voice names supported by Google Cloud.
 *
 * These voices require the Gemini TTS model to be specified.
 */
const GEMINI_VOICE_NAMES = new Set([
  "Achernar",
  "Achird",
  "Algenib",
  "Algieba",
  "Alnilam",
  "Aoede",
  "Autonoe",
  "Callirrhoe",
  "Charon",
  "Despina",
  "Enceladus",
  "Erinome",
  "Fenrir",
  "Gacrux",
  "Iapetus",
  "Kore",
  "Laomedeia",
  "Leda",
  "Orus",
  "Puck",
  "Pulcherrima",
  "Rasalgethi",
  "Sadachbia",
  "Sadaltager",
  "Schedar",
  "Sulafat",
  "Umbriel",
  "Vindemiatrix",
  "Zephyr",
  "Zubenelgenubi",
]);

export class GoogleTTSProvider implements TTSProvider {
  private readonly client: textToSpeech.TextToSpeechClient;

  constructor() {
    this.client = new textToSpeech.TextToSpeechClient();
  }

  async generateSpeech(
    request: TTSRequest,
  ): Promise<TTSResponse> {
    /**
     * Gemini voices have names such as:
     *   Kore
     *   Puck
     *   Iapetus
     *
     * Chirp 3 HD voices have names such as:
     *   hi-IN-Chirp3-HD-Iapetus
     *   en-US-Chirp3-HD-...
     *
     * Standard / WaveNet / Neural2 voices are handled
     * without a Gemini model.
     */
    const isGeminiVoice = GEMINI_VOICE_NAMES.has(request.voice);

    const isChirp3HDVoice = request.voice.includes("-Chirp3-HD-");

    /**
     * Build voice configuration.
     *
     * Gemini voices require modelName.
     * Other voice families must not receive the Gemini model.
     */
    const voiceConfig = {
      languageCode: request.language,
      name: request.voice,

      ...(isGeminiVoice
        ? {
            modelName: "gemini-2.5-flash-tts",
          }
        : {}),
    };

    /**
     * Build audio configuration.
     *
     * Chirp 3 HD does not support speakingRate or pitch,
     * so these parameters are omitted for Chirp 3 HD.
     *
     * Gemini / Standard / WaveNet / Neural2 voices can use
     * speakingRate and pitch.
     */
    const audioConfig = {
      audioEncoding: "MP3" as const,

      volumeGainDb: this.convertVolumeToDb(
        request.volume,
      ),

      ...(!isChirp3HDVoice
        ? {
            speakingRate: request.rate,
            pitch: request.pitch,
          }
        : {}),
    };

    const [response] =
      await this.client.synthesizeSpeech({
        input: {
          text: request.text,
        },

        voice: voiceConfig,

        audioConfig,
      });

    if (!response.audioContent) {
      throw new Error(
        "Google TTS returned empty audio content",
      );
    }

    const audioBuffer = Buffer.isBuffer(
      response.audioContent,
    )
      ? response.audioContent
      : Buffer.from(response.audioContent);

    return {
      audioBuffer,
      contentType: "audio/mpeg",
    };
  }

  async getAvailableVoices(): Promise<Voice[]> {
    const [response] =
      await this.client.listVoices({});

    const voices = response.voices ?? [];

    return voices
      .filter(
        (
          voice,
        ): voice is typeof voice & {
          name: string;
        } =>
          typeof voice.name === "string" &&
          voice.name.length > 0,
      )
      .map((voice) => ({
        id: voice.name,
        name: voice.name,
        language:
          voice.languageCodes?.[0] ?? "",
        gender:
          voice.ssmlGender?.toString(),
      }));
  }

  private convertVolumeToDb(
    volume: number,
  ): number {
    if (volume <= 0) {
      return -96;
    }

    return 20 * Math.log10(volume);
  }
}