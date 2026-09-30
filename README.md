# VoiceFlow

VoiceFlow is a text-to-speech web application consisting of a React frontend and an Express/TypeScript backend, organized as a two-package repository (`frontend/` and `backend/`). The frontend provides a complete UI for entering text, selecting a language and voice, adjusting speech settings, and previewing/downloading generated audio. The backend currently exposes a minimal Express API (health check plus TTS/voice route scaffolding) that the frontend is designed to call.

This root README gives an overview of the repository and how the two packages relate. Each package also has its own, more detailed README.

## Repository Structure

```text
.
├── backend/          # Express + TypeScript API service
│   ├── src/
│   ├── tests/
│   ├── LICENSE
│   ├── package.json
│   └── README.md
│
├── frontend/         # React + TypeScript single-page application
│   ├── src/
│   ├── public/
│   ├── dist/          # Production build output (generated)
│   ├── LICENSE
│   ├── package.json
│   └── README.md
│
├── Dump.txt
└── README.md          # This file
```

`backend/` and `frontend/` are independent npm packages, each with their own `package.json`, `package-lock.json`, and `LICENSE` file. There is no root-level `package.json`, workspace configuration, or monorepo tooling (e.g. npm/yarn/pnpm workspaces, Turborepo, Nx) present in this repository — the two packages are installed and run separately.

## Packages

### `frontend/`

A React 19 + TypeScript single-page application, built with Vite and styled with Tailwind CSS. It implements the full text-to-speech workflow in the browser: text entry, language/voice selection, speed/pitch/volume controls, a custom audio player, and audio download. It communicates with a backend API over HTTP via Axios, using a base URL supplied through the `VITE_API_BASE_URL` environment variable.

See [`frontend/README.md`](./frontend/README.md) for full details, including its component architecture, state management, and available scripts.

### `backend/`

An Express 5 + TypeScript API service using a layered architecture (routes → controllers → services → providers/repositories). It currently implements a health check endpoint and global middleware (Helmet, CORS, rate limiting, JSON body parsing, centralized error handling). The text-to-speech and voice-listing endpoints exist as routes/controllers but their underlying service logic is not yet implemented (see the backend README's "Project Status" section for details).

See [`backend/README.md`](./backend/README.md) for full details, including API documentation, environment variables, and project status.

## Tech Stack Overview

| Package    | Language   | Framework      | Key Libraries                                   |
| ---------- | ---------- | -------------- | ----------------------------------------------- |
| `frontend` | TypeScript | React 19, Vite | Tailwind CSS, Axios, React Router, Lucide React |
| `backend`  | TypeScript | Express 5      | Zod, Helmet, cors, express-rate-limit, dotenv   |

Full, package-specific dependency lists are in each package's own README.

## Getting Started

Each package must be installed and run independently.

### Backend

```bash
cd backend
npm install
npm run dev
```

The backend reads configuration from environment variables (`NODE_ENV`, `PORT`, `FRONTEND_URL`). See [`backend/README.md`](./backend/README.md#environment-variables) for details. By default it listens on port `5000`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend reads its backend API base URL from `VITE_API_BASE_URL` (set in a `.env` file inside `frontend/`). See [`frontend/README.md`](./frontend/README.md#environment-variables) for details. By default it runs on Vite's development server at `http://localhost:5173`.

To use the two together locally, run both dev servers simultaneously (in separate terminals) and point `VITE_API_BASE_URL` at the running backend's `/api` prefix, e.g. `http://localhost:5000/api`.

## Project Status

- The **frontend** implements the complete text-to-speech UI/UX flow described in its own README, including validation, loading/error states, and audio playback/download, but it depends on a backend `/speech/generate` endpoint that does not currently match the backend's actual implemented routes (the backend currently exposes `/api/tts/generate`, not `/speech/generate`, and that route is a stub). The two packages are therefore not yet fully integrated end-to-end.
- The **backend** currently provides working infrastructure (server bootstrap, middleware, health check, validation schemas) but the actual text-to-speech generation and voice-listing logic is not yet implemented — see [`backend/README.md`](./backend/README.md#project-status) for the precise breakdown of what is implemented versus planned.

This repository should be treated as an early-stage, in-progress project rather than a production-ready application.

## License

Each package includes its own `LICENSE` file (MIT License, copyright (c) 2026 Vivan Pandya) under `backend/LICENSE` and `frontend/LICENSE` respectively. There is no separate root-level `LICENSE` file; refer to the license file within each package for the terms governing that package's code.
