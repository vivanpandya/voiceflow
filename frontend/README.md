# VoiceFlow Frontend

Frontend application for VoiceFlow, a text-to-speech web application that converts user-provided text into speech with adjustable voice settings.

## Overview

VoiceFlow's frontend is a single-page React application that lets a user enter text, select a language and voice, fine-tune speech rate, pitch, and volume, and generate an audio version of that text through a backend API. Once generated, the audio can be played back with a custom in-browser player or downloaded as a file.

Application state for the text-to-speech workflow is centralized in a single custom hook (`useSpeech`) and shared across the component tree through React's Context API, avoiding prop drilling. All communication with the backend goes through a dedicated Axios-based service layer.

This repository contains the frontend only. It expects a backend service that exposes a `POST /speech/generate` endpoint and returns generated audio data; the base URL of that service is supplied through an environment variable at build/run time.

## Features

- Multi-line text input with a live character count (against a configurable limit, currently 5,000 characters) and live word count
- Language selection from a predefined list (English (US), Hindi, Gujarati, Marathi)
- Voice selection that is dynamically filtered to match the selected language, displaying each voice's name and gender
- Adjustable voice settings before generation: speech rate (0.5x-2x), pitch (0.5-2), and volume (0-100%) via range sliders
- Speech generation triggered by a single action, disabled while no text has been entered or while a request is in progress
- Custom audio player for generated speech, with play/pause, a seekable progress bar showing elapsed and total time, a volume slider, and a mute toggle
- One-click audio download, using either a file name returned by the backend or one generated automatically from the input text
- Inline, dismissible error messages for both validation failures (missing text, language, or voice) and generation failures
- Empty-state placeholder shown before any audio has been generated
- Responsive layout built with Tailwind CSS utility classes

## Tech Stack

| Category         | Technology                                                                                           |
| ---------------- | ---------------------------------------------------------------------------------------------------- |
| Library          | React (`^19.2.8`), React DOM (`^19.2.8`)                                                             |
| Language         | TypeScript (`~6.0.2`)                                                                                |
| Build Tool       | Vite (`^8.3.0`), `@vitejs/plugin-react`                                                              |
| Styling          | Tailwind CSS (`^4.3.3`) via `@tailwindcss/vite`                                                      |
| HTTP Client      | Axios (`^1.20.0`)                                                                                    |
| State Management | React Context API (custom `SpeechContext` / `SpeechProvider`)                                        |
| Icons            | Lucide React (`^1.45.0`)                                                                             |
| Linting          | ESLint (`^10.10.0`), `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh` |

`react-router-dom` (`^7.18.3`) is listed as a project dependency but is not currently used for routing anywhere in the source code; the application is presently a single page.

## Project Structure

```text
frontend/
├── public/
│   ├── favicon.svg
│   └── icons.svg
│
├── src/
│   ├── assets/
│   │   ├── hero.png
│   │   ├── react.svg
│   │   └── vite.svg
│   │
│   ├── components/
│   │   ├── common/
│   │   │   ├── Button.tsx
│   │   │   ├── EmptyState.tsx
│   │   │   ├── ErrorMessage.tsx
│   │   │   └── Loader.tsx
│   │   │
│   │   ├── layout/
│   │   │   ├── Footer.tsx
│   │   │   └── Navbar.tsx
│   │   │
│   │   └── tts/
│   │       ├── AudioPlayer.tsx
│   │       ├── DownloadButton.tsx
│   │       ├── GenerateButton.tsx
│   │       ├── LanguageSelector.tsx
│   │       ├── TextInput.tsx
│   │       ├── VoiceControls.tsx
│   │       └── VoiceSelector.tsx
│   │
│   ├── context/
│   │   ├── SpeechContext.ts
│   │   └── SpeechProvider.tsx
│   │
│   ├── hooks/
│   │   ├── useSpeech.ts
│   │   └── useSpeechContext.ts
│   │
│   ├── pages/
│   │   └── HomePage.tsx
│   │
│   ├── services/
│   │   ├── api.ts
│   │   └── speech.service.ts
│   │
│   ├── styles/
│   │   └── globals.css
│   │
│   ├── types/
│   │   ├── api.types.ts
│   │   ├── language.types.ts
│   │   ├── speech.types.ts
│   │   └── voice.types.ts
│   │
│   ├── utils/
│   │   ├── formatFileName.ts
│   │   └── getErrorMessage.ts
│   │
│   ├── App.tsx
│   └── main.tsx
│
├── eslint.config.js
├── index.html
├── LICENSE
├── package.json
├── package-lock.json
├── tsconfig.app.json
├── tsconfig.json
├── tsconfig.node.json
└── vite.config.ts
```

Key directories and files:

- `src/App.tsx` — Root component; composes `Navbar`, `HomePage`, and `Footer` into the page layout.
- `src/main.tsx` — Application entry point; mounts the app inside `SpeechProvider` and `StrictMode`, and imports global styles.
- `src/assets/` — Static image assets bundled with the project.
- `src/components/common/` — Generic, reusable UI building blocks not tied to the text-to-speech feature.
- `src/components/layout/` — Page-level layout components (header and footer).
- `src/components/tts/` — Components specific to the text-to-speech workflow.
- `src/context/` — React Context definition and provider used to share speech state across the app.
- `src/hooks/` — Custom hooks encapsulating state logic and context access.
- `src/pages/` — Top-level page component assembling the text-to-speech feature.
- `src/services/` — Axios client configuration and API call definitions.
- `src/styles/` — Global CSS, including the Tailwind CSS import and base resets.
- `src/types/` — Shared TypeScript interfaces used across components, hooks, and services.
- `src/utils/` — Standalone helper functions.
- `public/` — Static files served as-is (favicon and an icon sprite).

## Installation

1. Clone the repository:

```bash
   git clone <repository-url>
```

2. Navigate to the frontend directory:

```bash
   cd frontend
```

3. Install dependencies:

```bash
   npm install
```

## Environment Variables

The frontend reads one environment variable at build/run time, consumed in `src/services/api.ts` as the Axios base URL:

| Variable            | Description                                                                       |
| ------------------- | --------------------------------------------------------------------------------- |
| `VITE_API_BASE_URL` | Base URL of the backend API that the frontend sends speech-generation requests to |

No `.env` file is checked into the repository. Create a `.env` file in the project root (next to `package.json`) before running the app, for example:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

## Running the Application

Start the development server:

```bash
npm run dev
```

Create a production build:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

Run the linter:

```bash
npm run lint
```

## Application Architecture

The frontend follows a layered structure: pages compose feature components, feature components read and update state through a shared context, and that context is backed by a hook that talks to the backend through a dedicated service layer.

```text
main.tsx
  └─ SpeechProvider (wraps the app, instantiates useSpeech once)
       └─ App.tsx
            ├─ Navbar
            ├─ HomePage (page)
            │    ├─ TextInput
            │    ├─ LanguageSelector
            │    ├─ VoiceSelector
            │    ├─ GenerateButton
            │    ├─ VoiceControls
            │    ├─ ErrorMessage (conditional)
            │    ├─ EmptyState (conditional)
            │    ├─ AudioPlayer (conditional)
            │    └─ DownloadButton (conditional)
            └─ Footer

HomePage
   └─ useSpeechContext()
        └─ SpeechContext (React Context, value = useSpeech() from SpeechProvider)
             └─ useSpeech()
                  └─ speech.service.ts (generateSpeech)
                       └─ api.ts (Axios instance)
                            └─ Backend API (VITE_API_BASE_URL)
```

- **Components** — Presentational building blocks under `src/components/`, grouped into `common`, `layout`, and `tts`.
- **Pages** — `HomePage` assembles the components and wires them to shared state.
- **Custom Hooks** — `useSpeech` holds all text-to-speech state and logic; `useSpeechContext` provides safe access to it.
- **Context API** — `SpeechContext` and `SpeechProvider` share a single `useSpeech` instance across the component tree.
- **Services** — `api.ts` and `speech.service.ts` isolate HTTP communication from UI code.
- **Types** — Shared interfaces in `src/types/` describe API payloads, responses, and domain entities.
- **Utility functions** — Small, pure helpers in `src/utils/` used by components.

## Component Architecture

**Common components** (`src/components/common/`):

- `Button.tsx` — Generic wrapper around the native `<button>` element, supporting an `isLoading` state and standard HTML button attributes.
- `EmptyState.tsx` — Generic placeholder for empty/no-data states, with an optional icon, a title, and a description.
- `ErrorMessage.tsx` — Dismissible inline alert for displaying an error message, with an icon and an optional close handler.
- `Loader.tsx` — Reusable spinner with `sm` / `md` / `lg` size variants and an optional label.

**Layout components** (`src/components/layout/`):

- `Navbar.tsx` — Top header showing the VoiceFlow logo/name and simple navigation links (Home, About).
- `Footer.tsx` — Bottom footer showing the app name, a dynamically computed copyright year, and a short tagline.

**Text-to-Speech components** (`src/components/tts/`):

- `TextInput.tsx` — Textarea for entering the text to convert, with live character and word counts and a maximum length.
- `LanguageSelector.tsx` — Dropdown for selecting the target language from a supplied list.
- `VoiceSelector.tsx` — Dropdown for selecting a voice; disabled when no voices are available for the chosen language.
- `VoiceControls.tsx` — Range sliders for adjusting speech rate, pitch, and volume before generation.
- `GenerateButton.tsx` — Primary action button that triggers speech generation and displays a loading label while a request is in flight.
- `AudioPlayer.tsx` — Custom player built on the native `<audio>` element, with play/pause, a seekable progress bar, elapsed/total time display, a volume slider, and mute toggle.
- `DownloadButton.tsx` — Triggers a browser download of the generated audio using a temporary anchor element.

`Button` and `Loader` are available as general-purpose common components but are not currently invoked by any other component in the codebase.

## State Management

Text-to-speech state is managed centrally rather than in individual components:

- **`useSpeech`** (`src/hooks/useSpeech.ts`) is the single source of truth. It holds `text`, `language`, `voiceId`, `settings` (`rate`, `pitch`, `volume`), the last generated `audio` result, `isLoading`, and `error`, and exposes the actions `generate`, `clearError`, `updateRate`, `updatePitch`, and `updateVolume`.
- **`SpeechContext`** (`src/context/SpeechContext.ts`) is a React Context whose type is derived directly from the return type of `useSpeech` (`ReturnType<typeof useSpeech>`), defaulting to `undefined`.
- **`SpeechProvider`** (`src/context/SpeechProvider.tsx`) calls `useSpeech()` once and supplies the result to `SpeechContext.Provider`. It wraps the entire application in `main.tsx`.
- **`useSpeechContext`** (`src/hooks/useSpeechContext.ts`) wraps `useContext(SpeechContext)` and throws an error if it is called outside of `SpeechProvider`. `HomePage` uses this hook to read and update shared state without prop drilling.

## API Integration

- **`api.ts`** creates a single Axios instance with its `baseURL` set from `import.meta.env.VITE_API_BASE_URL` and a default `Content-Type: application/json` header.
- **`speech.service.ts`** exposes one function, `generateSpeech(payload)`, which sends a `POST` request to `/speech/generate` with a body of `{ text, language, voiceId, settings }`. The response is expected to match `ApiResponse<GenerateSpeechResponse>` (`{ success, message, data: { audioUrl, fileName? } }`), and only the `data` field is returned to the caller.
- This is the only network request made by the frontend. The available languages and voices are static arrays defined locally in `HomePage.tsx`, not fetched from the backend.

Request flow: `HomePage` → `useSpeechContext().generate()` → `useSpeech`'s `generate()` → `speech.service.ts`'s `generateSpeech()` → the Axios instance in `api.ts` → backend API.

## Utility Functions

- **`formatFileName(text, extension = "mp3")`** (`src/utils/formatFileName.ts`) — Builds a safe download file name from the entered text: trims it, replaces whitespace with hyphens, strips any character that is not alphanumeric or a hyphen, lowercases the result, truncates it to 40 characters, and falls back to `voiceflow-audio` if the result is empty.
- **`getErrorMessage(error)`** (`src/utils/getErrorMessage.ts`) — Given an unknown error value, returns a readable message: the backend-provided message for Axios errors, the `message` property for generic `Error` instances, or a generic fallback string otherwise. This function is defined as a standalone utility and is not currently called elsewhere in the codebase; the `generate` action in `useSpeech.ts` currently sets a static error message on failure instead.

## Type Definitions

- **`api.types.ts`**
  - `ApiResponse<T>` — generic wrapper for a successful API response: `{ success: boolean; message: string; data: T }`.
  - `ApiError` — shape for an error response: `{ success: boolean; message: string }`. Defined for reference; not currently imported elsewhere in the codebase.
- **`speech.types.ts`**
  - `SpeechSettings` — `{ rate: number; pitch: number; volume: number }`.
  - `GenerateSpeechRequest` — `{ text: string; language: string; voiceId: string; settings: SpeechSettings }`.
  - `GenerateSpeechResponse` — `{ audioUrl: string; fileName?: string }`.
- **`language.types.ts`**
  - `Language` — `{ code: string; name: string }`.
- **`voice.types.ts`**
  - `Voice` — `{ id: string; name: string; language: string; gender?: string }`.

`HomePage.tsx` imports `Language` and `Voice` from `src/types/` for its static data arrays. `LanguageSelector.tsx` and `VoiceSelector.tsx` each declare their own local prop interfaces with an equivalent shape rather than importing these shared types.

## Application Flow

```text
User opens the application
        │
        ▼
Types text into TextInput ───────────► character count / word count update live
        │
        ▼
Selects a Language (LanguageSelector) ─► voiceId is reset
        │
        ▼
VoiceSelector becomes enabled, showing
only voices that match the selected language
        │
        ▼
Selects a Voice (VoiceSelector)
        │
        ▼
Optionally adjusts Speed / Pitch / Volume
via VoiceControls (defaults: 1 / 1 / 1)
        │
        ▼
Clicks "Generate Speech" (GenerateButton)
        │
        ▼
useSpeech's generate() runs:
        │
        ├── text is empty        → error: "Please enter some text."
        ├── no language selected → error: "Please select a language."
        ├── no voice selected    → error: "Please select a voice."
        │
        ▼ (validation passed)
isLoading = true, error cleared
        │
        ▼
generateSpeech() sends a POST request with
{ text, language, voiceId, settings } to /speech/generate
        │
        ├── success ─► audio = { audioUrl, fileName? }
        │                   │
        │                   ▼
        │             AudioPlayer renders (play/pause, seek, volume)
        │             DownloadButton renders (downloads the audio file)
        │
        └── failure ─► error: "Failed to generate speech. Please try again."
                              │
                              ▼
                        ErrorMessage is displayed above the form
        │
        ▼
isLoading = false
```

## Available Scripts

| Script            | Command                | Description                                                                                             |
| ----------------- | ---------------------- | ------------------------------------------------------------------------------------------------------- |
| `npm run dev`     | `vite`                 | Starts the Vite development server with hot module replacement.                                         |
| `npm run build`   | `tsc -b && vite build` | Type-checks the project via TypeScript project references, then produces an optimized production build. |
| `npm run lint`    | `eslint .`             | Runs ESLint across the project using the configuration in `eslint.config.js`.                           |
| `npm run preview` | `vite preview`         | Serves the production build locally for preview.                                                        |

## Code Quality

- The entire codebase is written in TypeScript, with `noUnusedLocals`, `noUnusedParameters`, and `noFallthroughCasesInSwitch` enabled in `tsconfig.app.json`.
- The UI is broken into small, single-responsibility components grouped by purpose (`common`, `layout`, `tts`).
- Shared types are centralized in `src/types/` and used to define API request/response contracts (`ApiResponse`, `GenerateSpeechRequest`, `GenerateSpeechResponse`).
- State and business logic are separated from presentation: `useSpeech` owns all state and actions, while presentational components receive data and callbacks via props.
- A single React Context (`SpeechContext`) avoids prop drilling for text-to-speech state across the page.
- Loading state (`isLoading`) and error state (`error`) are modeled explicitly and surfaced in the UI through disabled controls, a loading label on `GenerateButton`, and the `ErrorMessage` component.
- Input is validated (empty text, missing language, missing voice) before any network request is made.
- ESLint is configured with the recommended JavaScript and TypeScript-ESLint rule sets, the recommended React Hooks rules, and the `react-refresh` rules for Vite's Fast Refresh.

## License

This project is licensed under the MIT License. See the `LICENSE` file for details.
