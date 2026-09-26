import type { ReactNode } from "react";

import useSpeech from "../hooks/useSpeech";

import { SpeechContext } from "./SpeechContext";

interface SpeechProviderProps {
  children: ReactNode;
}

function SpeechProvider({
  children,
}: SpeechProviderProps) {
  const speech = useSpeech();

  return (
    <SpeechContext.Provider value={speech}>
      {children}
    </SpeechContext.Provider>
  );
}

export default SpeechProvider;