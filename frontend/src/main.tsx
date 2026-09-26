import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import App from "./App";

import SpeechProvider from "./context/SpeechProvider";

import "./styles/globals.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <SpeechProvider>
        <App />
      </SpeechProvider>
    </BrowserRouter>
  </StrictMode>,
);
