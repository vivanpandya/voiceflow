# VoiceFlow Backend

Backend API service for **VoiceFlow**, a text-to-speech web application. This service is built with Express and TypeScript and currently exposes a small set of REST endpoints for health checking and for the (in-progress) text-to-speech and voice-listing features. Several parts of the text-to-speech and voice pipeline are scaffolded but not yet functionally implemented — this is documented explicitly below.

## Tech Stack

- **Runtime:** Node.js
- **Language:** TypeScript (`^6.0.3`)
- **Framework:** Express (`^5.2.1`)
- **Validation:** Zod (`^4.6.2`)
- **Security middleware:** Helmet (`^8.3.0`)
- **CORS:** cors (`^2.8.6`)
- **Rate limiting:** express-rate-limit (`^8.7.0`)
- **Environment configuration:** dotenv (`^17.4.2`)
- **Dev tooling:** tsx (`^4.23.13`) for hot-reload development, ESLint (`^10.10.0`) + typescript-eslint (`^8.70.0`) for linting

No database, ORM, authentication library, or external TTS provider SDK is currently included in `package.json`.

## Features

**Implemented**

- Express application with a layered structure (routes → controllers → services → repositories/providers)
- Global security headers via Helmet
- Configurable CORS middleware
- Global API rate limiting (100 requests per 15 minutes per client)
- Centralized JSON error responses (404 and 500 handlers)
- Environment variable loading and validation via Zod (`NODE_ENV`, `PORT`, `FRONTEND_URL`)
- Health check endpoint
- Graceful shutdown handling on `SIGTERM` / `SIGINT`
- Zod request validators for text-to-speech and voice-lookup payloads (defined, see note under [Validation](#validation))

**Planned / In Development (present as scaffolding only)**

- Actual text-to-speech generation — `tts.service.ts` currently throws `"TTS provider is not configured"` and is not yet wired to a real provider
- Actual voice listing — `voice.service.ts` currently returns an empty array
- A concrete `TTSProvider` implementation (`providers/tts/tts.provider.ts` only defines the interface)
- A concrete `VoiceRepository` implementation (`repositories/voice.repository.ts` only defines the interface)
- Wiring of the existing Zod validators into the route layer (see [Validation](#validation))
- Automated tests — test files exist under `tests/` but are currently empty

## Project Structure

```text
backend/
├── src/
│   ├── config/
│   │   ├── cors.ts              # CORS middleware configuration
│   │   └── env.ts               # Environment variable loading & validation (Zod)
│   ├── constants/
│   │   ├── app.ts                # App name, API prefix, health check path
│   │   ├── http.ts               # HTTP status code constants
│   │   └── messages.ts           # Shared response message strings
│   ├── controllers/
│   │   ├── health.controller.ts  # Health check handler
│   │   ├── tts.controller.ts     # Text-to-speech generation handler (stub)
│   │   └── voices.controller.ts  # Voice generation request handler (not mounted on any route)
│   ├── middleware/
│   │   ├── error.middleware.ts       # Global error handler
│   │   ├── not-found.middleware.ts   # 404 handler
│   │   ├── rate-limit.middleware.ts  # API rate limiter
│   │   └── validate.middleware.ts    # Generic Zod-schema validation middleware
│   ├── providers/
│   │   ├── tts/
│   │   │   ├── index.ts
│   │   │   └── tts.provider.ts   # TTSProvider interface (no concrete implementation)
│   │   └── index.ts
│   ├── repositories/
│   │   ├── index.ts
│   │   └── voice.repository.ts   # VoiceRepository interface (no concrete implementation)
│   ├── routes/
│   │   ├── health.routes.ts      # GET /health
│   │   ├── index.ts              # Mounts all sub-routers under the API prefix
│   │   ├── tts.routes.ts         # POST /tts/generate
│   │   └── voice.routes.ts       # GET /voice
│   ├── services/
│   │   ├── index.ts
│   │   ├── tts.service.ts        # generateSpeech (stub, throws not-configured error)
│   │   └── voice.service.ts      # getAvailableVoices (stub, returns [])
│   ├── types/
│   │   ├── api.ts                # ApiResponse<T>
│   │   ├── express.d.ts          # Express Request augmentation (requestId)
│   │   ├── index.ts
│   │   ├── tts.ts                # TTSRequest / TTSResponse types
│   │   └── voice.ts              # Voice type
│   ├── utils/
│   │   ├── api-response.ts       # sendSuccess / sendError helpers
│   │   ├── async-handler.ts      # asyncHandler wrapper for async route handlers
│   │   ├── error.ts              # AppError custom error class
│   │   └── index.ts
│   ├── validators/
│   │   ├── index.ts
│   │   ├── tts.validator.ts      # generateTTSValidator (Zod schema)
│   │   └── voice.validator.ts    # getVoicesValidator (Zod schema)
│   ├── app.ts                    # Express app assembly (middleware + routes)
│   └── server.ts                 # HTTP server bootstrap & graceful shutdown
├── tests/
│   ├── integration/
│   │   ├── tts.api.test.ts       # (empty — not yet implemented)
│   │   └── voices.api.test.ts    # (empty — not yet implemented)
│   └── unit/
│       ├── services/
│       │   ├── tts.service.test.ts     # (empty — not yet implemented)
│       │   └── voices.service.test.ts  # (empty — not yet implemented)
│       └── validators/
│           └── tts.validator.test.ts   # (empty — not yet implemented)
├── LICENSE
├── package.json
├── package-lock.json
├── README.md
└── tsconfig.json
```

## Architecture

The backend follows a conventional layered Express architecture:

- **`config/`** — Runtime configuration. `env.ts` loads and validates process environment variables with Zod and exits the process on invalid configuration. `cors.ts` builds the CORS middleware.
- **`constants/`** — Static, shared values used across the app: the application name and API prefix (`app.ts`), HTTP status codes (`http.ts`), and shared response message strings (`messages.ts`).
- **`controllers/`** — Request handlers bound to Express routes. Controllers read the request and build the HTTP response; they currently contain minimal/stub logic for `tts` and `voices`.
- **`middleware/`** — Cross-cutting Express middleware: request validation, rate limiting, 404 handling, and centralized error handling.
- **`providers/`** — Interfaces for external integrations. Currently only a `TTSProvider` interface exists (`generateSpeech`), with no concrete implementation.
- **`repositories/`** — Interfaces for data persistence. Currently only a `VoiceRepository` interface exists, with no concrete implementation and no database connection configured anywhere in the project.
- **`routes/`** — Express `Router` definitions that map HTTP methods and paths to controllers, and an `index.ts` that mounts all sub-routers.
- **`services/`** — Business logic layer, intended to sit between controllers and providers/repositories. Currently `tts.service.ts` and `voice.service.ts` are stubs.
- **`types/`** — Shared TypeScript type definitions (API response envelope, TTS request/response shapes, voice shape, Express request augmentation).
- **`utils/`** — Reusable helpers: standardized success/error response builders, an `asyncHandler` wrapper for async route handlers, and a custom `AppError` class.
- **`validators/`** — Zod schemas describing the expected shape of incoming request bodies for TTS generation and voice lookups.

## Installation

The project uses `npm` (a `package-lock.json` is present).

```bash
cd backend
npm install
```

## Environment Variables

Environment variables are loaded via `dotenv` and validated with Zod in `src/config/env.ts`. No `.env.example` file is currently included in the repository; create a `.env` file in the `backend` directory with the variables below as needed.

| Variable       | Purpose                                                                                                | Example                 |
| -------------- | ------------------------------------------------------------------------------------------------------ | ----------------------- |
| `NODE_ENV`     | Runtime environment. One of `development`, `production`, `test`. Defaults to `development` if unset.   | `development`           |
| `PORT`         | Port the HTTP server listens on. Defaults to `5000` if unset.                                          | `5000`                  |
| `FRONTEND_URL` | Expected frontend origin URL, validated as a URL string. Defaults to `http://localhost:5173` if unset. | `http://localhost:5173` |

**Note:** `FRONTEND_URL` is loaded and validated by `env.ts`, but `src/config/cors.ts` currently defines its allowed origins as a hardcoded array (`["http://localhost:5173"]`) and does not read from `env.FRONTEND_URL`. If you change `FRONTEND_URL`, the CORS allowlist must currently be updated manually in `cors.ts`.

If validation of the environment fails, `env.ts` logs a prettified error and calls `process.exit(1)`.

## Running the Backend

Scripts are defined in `package.json`:

```bash
# Development server with hot reload (tsx watch)
npm run dev

# Compile TypeScript to dist/
npm run build

# Run the compiled production build
npm run start

# Type-check the project without emitting output
npm run type-check
```

`npm run start` expects a prior `npm run build`, since it runs `node dist/server.js`.

No test script is currently defined in `package.json`.

## API Documentation

All routes are mounted under the API prefix defined in `src/constants/app.ts`:
