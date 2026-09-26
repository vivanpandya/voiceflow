import { createContext } from "react";

import useSpeech from "../hooks/useSpeech";

export type SpeechContextType = ReturnType<typeof useSpeech>;

export const SpeechContext =
  createContext<SpeechContextType | undefined>(
    undefined,
  );