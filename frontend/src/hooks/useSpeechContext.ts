import { useContext } from "react";

import { SpeechContext } from "../context/SpeechContext";

function useSpeechContext() {
  const context = useContext(SpeechContext);

  if (!context) {
    throw new Error(
      "useSpeechContext must be used within a SpeechProvider",
    );
  }

  return context;
}

export default useSpeechContext;