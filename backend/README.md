# VoiceFlow API

Express and TypeScript backend for multilingual Gemini speech synthesis, distributed quota admission and in-memory MP3 encoding. Designed for a controlled, non-commercial evaluation using free-tier services. Hosted acceptance remains pending.

[Project overview](../README.md) · [Frontend guide](../frontend/README.md) · [Production audit](../PRODUCTION_AUDIT.md)

## Architecture

```mermaid
flowchart TD
  C[Invited web client] --> A[Express app]
  A --> S[Access and ingress checks]
  S --> V[Request and voice validation]
  V --> Q[Atomic quota admission]
  Q <--> R[(Upstash Redis)]
  Q --> G[Gemini provider]
  G --> W[WAV or PCM validation]
  W --> P[Rate pitch and volume processing]
  P --> M[WASM MP3 encoding]
  M --> C
```

| Module | Responsibility |
| --- | --- |
| `src/app.ts` | Exported Express application |
| `src/config/` | Environment and CORS policy |
| `src/routes/` | API routes |
| `src/middleware/` | Access, admission, rate limits and error handling |
| `src/security/` | Shared demo access policy |
| `src/controllers/` and `src/services/` | Request orchestration |
| `src/providers/tts/` | Gemini transport, request construction, voice profiles and audio processing |
| `src/usage/` | Shared budget and Redis adapter |
| `src/validators/` | Input validation |
| `tests/` | Unit, integration, browser and Redis verification |

## Local setup

Use Node 22.13+ in the 22.x line. From `backend/`:

```powershell
npm ci
if (!(Test-Path .env)) { Copy-Item .env.example .env }
npm run dev
```

Default local base URL: `http://localhost:5000/api`. Live synthesis is disabled by default; local health and catalog do not require live Gemini. Use the offline browser fixture for end-to-end testing.

## Configuration

The checked-in `.env.example` and environment validator are authoritative.

| Variable | Purpose |
| --- | --- |
| `NODE_ENV`, `PORT` | Runtime and local port |
| `FRONTEND_URL` | Exact paired frontend origin |
| `RATE_LIMIT_STORE` | Hosted value `redis` |
| `UPSTASH_REDIS_REST_URL` | REST endpoint |
| `UPSTASH_REDIS_REST_TOKEN` | Restricted stage credential |
| `GEMINI_API_KEY` | Dedicated unbilled project key; Production only |
| `GEMINI_TTS_MODEL` | `gemini-3.8-flash-tts` |
| `GEMINI_LIVE` | Initially `false` |
| `GEMINI_ALLOWED_COUNTRIES` | Reviewed uppercase country codes |
| `DEMO_SESSION_KEY` | Matching private stage signing key, 32 bytes in lowercase hex |

Vercel supplies `VERCEL` and `VERCEL_ENV`. Never commit credentials or assign Production secrets to Preview. Do not enable billing.

## API contract

| Method | Route | Response |
| --- | --- | --- |
| GET | `/api` | API identity |
| GET | `/api/health` | Process liveness, not provider readiness |
| GET | `/api/voices` | JSON catalog; optional `language` filter |
| POST | `/api/tts` | Binary MP3 or JSON error |

Hosted endpoints require a short-lived bearer issued by the paired web workspace. Synthesis additionally requires `X-VoiceFlow-Adult: 1`.

```json
{"text":"Good morning.","language":"en-US","voice":"Kore","rate":1,"pitch":1,"volume":1}
```

Text is limited to 3,000 trimmed UTF-8 bytes and 5,000 UTF-16 code units. Locales: `en-US`, `hi-IN`, `gu-IN`, `de-DE`. Voices: Kore, Puck, Charon, Zephyr, Leda and Fenrir. Rate and pitch: 0.5–2; volume: 0–1. Success uses `audio/mpeg`, inline filename and private no-store caching. Errors use JSON; respect `Retry-After` when supplied.

## Distributed admission

Latest reported application ceilings (rolling windows):

| Scope | Ceiling |
| --- | ---: |
| Shared attempts per minute | 2 |
| Shared attempts per day | 8 |
| Shared estimated input-token units per minute | 8,000 |
| Shared input bytes per day | 16,000 |
| Client attempts per 15 minutes | 2 |
| Client attempts per day | 3 |

These are application limits, not provider quota guarantees. Confirm effective AI Studio quotas before activation. Redis reserves capacity atomically before provider synthesis. Accepted attempts count even if synthesis fails. Rejections do not extend the ledger expiry. The ledger expires after 24 hours without an accepted reservation. Redis failures must fail closed.

```mermaid
flowchart TD
  A[Validated request] --> B[Redis atomic reservation]
  B --> C{Decision}
  C -->|Accepted| D[Provider attempt]
  C -->|Exhausted| E[429 and retry guidance]
  C -->|Unavailable| F[503 fail closed]
  D --> G[Encode MP3 or return error]
```

The previously verified Production ACL identity was scoped to `voiceflow:tts:v1:production` with EVAL, TIME, GET and SET permissions. Verify the actual deployed binding; do not broaden permissions. Keep isolated test keys and Preview credentials separate.

## Audio and privacy

Gemini returns audio that is validated and transformed in server memory before genuine MP3 encoding. Speed, pitch and volume are applied locally. The derivative MP3 does not retain original WAV signed metadata. Passages and audio have no application archive. Redis stores admission time, hashed IP-derived identifier, byte count and estimated token cost, not text or audio. Third-party logs and retention are separate. Do not submit confidential or sensitive content. See the [Gemini terms](https://ai.google.dev/gemini-api/terms).

## Verification

```powershell
npm ci
npm run type-check
npm run lint
npm test
npm run build
npm audit
npm audit --omit=dev
npm run test:browser
npm run test:redis:local
```

Browser checks require Playwright and Chromium; Redis checks require disposable Docker Redis 7. The latest reported results are 192 backend tests across 14 files, no failures or skips, successful type checking, lint, builds and dependency audits. Browser and local Redis tests used synthetic responses, not live Gemini.

## Vercel deployment and operations

Use the planned `voiceflow-api` project, root `backend`, Express preset, Node 22.x, `npm ci`, default build/output overrides, Fluid Compute and at least 120 seconds function duration within Hobby limits. Bind exact origins, private stage keys, reviewed countries and restricted Redis credentials. Keep `GEMINI_LIVE=false` and omit the Gemini key from Preview. Verify every alias, trusted ingress, direct API rejection, shared admission across instances, cold-start MP3 encoding and logs before authorizing a live test.

For quota exhaustion, wait for the reported retry window. For Redis failure, inspect binding and ACL without printing secrets. For origin or authorization failure, verify stage, exact origin, ticket expiry and trusted country. For an incident, disable live synthesis, apply the disabled configuration to every serving release and retire old revisions. Never bypass quota or access checks to restore service.

Official references: [Gemini pricing](https://ai.google.dev/gemini-api/docs/pricing), [Gemini billing](https://ai.google.dev/gemini-api/docs/billing), [Upstash pricing](https://upstash.com/pricing/redis), [Vercel Express](https://vercel.com/docs/frameworks/backend/express).
