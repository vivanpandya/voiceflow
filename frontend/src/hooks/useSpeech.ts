import { useEffect, useRef, useState } from "react";
import { generateSpeech } from "../services/speech.service";
import { getErrorMessage } from "../utils/getErrorMessage";
import type { GenerateSpeechResponse, SpeechSettings } from "../types/speech.types";
import type { Voice } from "../types/voice.types";

const defaults: SpeechSettings = { rate: 1, pitch: 1, volume: 1 };

function useSpeech() {
  const [adultConfirmed, setAdultConfirmed] = useState(false);
  const [text, setText] = useState("");
  const [language, setLanguage] = useState("");
  const [voiceId, setVoiceId] = useState("");
  const [settings, setSettings] = useState(defaults);
  const [audio, setAudio] = useState<GenerateSpeechResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef<AbortController | null>(null);
  const objectUrl = useRef("");

  useEffect(() => () => {
    pending.current?.abort();
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
  }, []);

  function selectVoice(voice?: Voice) {
    setVoiceId(voice?.id ?? "");
    if (voice) setSettings(previous => ({
      rate: voice.controls.rate ? previous.rate : 1,
      pitch: voice.controls.pitch ? previous.pitch : 1,
      volume: voice.controls.volume ? previous.volume : 1,
    }));
  }

  async function generate(voice?: Voice) {
    if (pending.current) return;
    if (!text.trim()) return setError("Please enter some text.");
    if (!language) return setError("Please select a language.");
    if (!voice || voice.id !== voiceId || voice.language !== language) return setError("Please select an available voice.");
    if (new TextEncoder().encode(text.trim()).length > voice.maxTextBytes) return setError("Text exceeds this voice's byte limit.");
    const request = new AbortController();
    pending.current = request;
    setIsLoading(true);
    setError("");
    try {
      const result = await generateSpeech({ adultConfirmed, text: text.trim(), language, voiceId, settings }, request.signal);
      if (request.signal.aborted) {
        URL.revokeObjectURL(result.audioUrl);
        return;
      }
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
      objectUrl.current = result.audioUrl;
      setAudio(result);
    } catch (error) {
      const message = await getErrorMessage(error);
      if (!request.signal.aborted) setError(message);
    } finally {
      pending.current = null;
      if (!request.signal.aborted) setIsLoading(false);
    }
  }

  return {
    adultConfirmed, setAdultConfirmed, text, setText, language, setLanguage, voiceId, selectVoice, settings,
    audio, isLoading, error, generate, clearError: () => setError(""),
    updateRate: (rate: number) => setSettings(previous => ({ ...previous, rate })),
    updatePitch: (pitch: number) => setSettings(previous => ({ ...previous, pitch })),
    updateVolume: (volume: number) => setSettings(previous => ({ ...previous, volume })),
  };
}

export default useSpeech;
