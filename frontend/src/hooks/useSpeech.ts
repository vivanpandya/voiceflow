import { useState } from "react";

import { generateSpeech } from "../services/speech.service";

import type {
  GenerateSpeechResponse,
  SpeechSettings,
} from "../types/speech.types";

function useSpeech() {
  const [text, setText] = useState("");

  const [language, setLanguage] = useState("");

  const [voiceId, setVoiceId] = useState("");

  const [settings, setSettings] =
    useState<SpeechSettings>({
      rate: 1,
      pitch: 1,
      volume: 1,
    });

  const [audio, setAudio] =
    useState<GenerateSpeechResponse | null>(null);

  const [isLoading, setIsLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const generate = async () => {
    if (!text.trim()) {
      setError("Please enter some text.");
      return;
    }

    if (!language) {
      setError("Please select a language.");
      return;
    }

    if (!voiceId) {
      setError("Please select a voice.");
      return;
    }

    try {
      setIsLoading(true);
      setError("");

      const response = await generateSpeech({
        text,
        language,
        voiceId,
        settings,
      });

      setAudio(response);
    } catch {
      setError(
        "Failed to generate speech. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const clearError = () => {
    setError("");
  };

  const updateRate = (rate: number) => {
    setSettings((previous) => ({
      ...previous,
      rate,
    }));
  };

  const updatePitch = (pitch: number) => {
    setSettings((previous) => ({
      ...previous,
      pitch,
    }));
  };

  const updateVolume = (volume: number) => {
    setSettings((previous) => ({
      ...previous,
      volume,
    }));
  };

  return {
    text,
    setText,

    language,
    setLanguage,

    voiceId,
    setVoiceId,

    settings,

    audio,

    isLoading,

    error,

    generate,

    clearError,

    updateRate,
    updatePitch,
    updateVolume,
  };
}

export default useSpeech;