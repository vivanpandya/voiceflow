<div align="center">

# VoiceFlow

**Multilingual AI text-to-speech · Secure by design · Downloadable MP3**

A full-stack speech synthesis workspace built with React, TypeScript, Express and Google Gemini.

![React](https://img.shields.io/badge/React-UI-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Full%20Stack-3178C6?logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-22.x-339933?logo=node.js&logoColor=white)
![Gemini](https://img.shields.io/badge/Gemini-Flash%20TTS-4285F4?logo=google&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-Distributed%20Limits-DC382D?logo=redis&logoColor=white)
![Tests](https://img.shields.io/badge/Local%20Tests-218%20passed-238636)
![Deployment](https://img.shields.io/badge/Deployment-Pending-D97706)

[Features](#features) · [Architecture](#architecture) · [Quick start](#quick-start) · [API](#api-reference) · [Security](#security-and-privacy) · [Deployment](#deployment) · [Testing](#testing-and-quality)

</div>

> **Release status:** Local implementation and regression testing are complete according to the 31 December 2026 verification report. Hosted acceptance remains pending. VoiceFlow is intended for a free, invite-only educational evaluation, not an unrestricted public service.

## Overview

VoiceFlow transforms short text passages into playable, downloadable speech. It combines a responsive browser workspace with a typed API, a generative speech provider, in-memory audio processing and distributed quota enforcement. The project demonstrates end-to-end software engineering: interface design, API contracts, validation, provider integration, audio encoding, access control, privacy and operational readiness.

Developed by **Vivan Pandya** as a personal internship assignment for learning, technical evaluation and portfolio demonstration.

## Features

| Capability | Description |
| --- | --- |
| Multilingual speech | English (US), Hindi, Gujarati and German |
| Voice selection | Six prebuilt Gemini voices per supported locale |
| Audio controls | Speed, pitch and volume applied to generated samples |
| Playback | In-browser audio playback and seeking |
| Export | Genuine MP3 downloads, rather than renamed WAV files |
| Validation | Language, voice, control and input-size checks |
| Distributed quotas | Atomic Redis-backed admission across API instances |
| Controlled access | Individual invitations, short-lived bearer tokens, country checks and adult acknowledgment |
| Privacy | In-memory text and audio processing; no application archive |
| Responsive interface | Dark-themed workspace, About drawer and legal pages |

## Technology stack

| Layer | Technology |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS, React Router, Axios, Lucide |
| Backend | Node.js 22.x, Express, TypeScript |
| Speech generation | Gemini Developer API, `gemini-3.8-flash-tts` |
| Audio processing | WAV/PCM validation, sample processing, WASM MP3 encoding |
| Shared admission | Upstash Redis REST API, atomic Lua operations |
| Quality | TypeScript, ESLint, automated tests, Playwright/Chromium, npm audit |
| Planned hosting | Vercel Hobby, separate frontend and backend projects |
| Source control | Git and GitHub |

## Architecture

### 1. System context and trust boundaries

```mermaid
flowchart LR
    U[Invited adult participant]
    subgraph Web[Web project - Vercel]
        P[Invitation and country proxy]
        UI[React speech workspace]
        S[Session ticket endpoint]
    end
    subgraph API[API project - Vercel]
        A[Express access and validation]
        Q[Distributed admission]
        T[Gemini provider]
        M[In-memory audio processing and MP3 encoder]
    end
    R[(Upstash Redis)]
    G[Google Gemini Developer API]
    U -->|HTTPS Basic invitation| P
    P --> UI
    UI -->|Same-origin session request| S
    S -->|Short-lived signed ticket| UI
    UI -->|HTTPS bearer and speech request| A
    A --> Q
    Q <-->|Atomic quota reservation| R
    Q --> T
    T <-->|Text and generated audio| G
    T --> M
    M -->|MP3 response| UI
    UI -->|Playback and download| U
```

### 2. Logical application layers

```mermaid
flowchart TB
    subgraph Client[Frontend]
        H[HomePage and speech controls]
        K[useSpeech hook]
        C[API client and speech service]
        H --> K --> C
    end
    subgraph Server[Backend]
        E[Express app and routes]
        V[Access middleware and validators]
        B[Admission middleware]
        CT[Controllers]
        SV[Speech and voice services]
        PR[Gemini provider and voice catalog]
        AU[Audio processing]
        E --> V --> B --> CT --> SV --> PR --> AU
    end
    C --> E
    B --> RD[(Redis ledger)]
    PR --> GE[Gemini API]
```

The diagram represents the synthesis path; catalog and health routes do not require a synthesis reservation.

### 3. End-to-end synthesis sequence

```mermaid
sequenceDiagram
    actor User
    participant Web as Browser workspace
    participant Proxy as Web session proxy
    participant API as Express API
    participant Redis as Redis admission ledger
    participant Gemini as Gemini API
    User->>Web: Enter text and select voice/settings
    User->>Web: Confirm adult acknowledgment and generate
    Web->>Proxy: POST /demo/session
    Proxy-->>Web: Signed short-lived bearer
    Web->>API: POST /api/tts with bearer and adult header
    API->>API: Verify access, region and request
    API->>Redis: Atomically reserve quota
    alt Quota unavailable
        Redis-->>API: Reject reservation
        API-->>Web: Rate-limit error and retry guidance
    else Admitted and live enabled
        Redis-->>API: Reservation accepted
        API->>Gemini: Synthesis request
        Gemini-->>API: Generated audio
        API->>API: Validate, transform and encode MP3
        API-->>Web: audio/mpeg response
        Web-->>User: Play, seek or download
    end
```

### 4. Access-control architecture

```mermaid
flowchart TD
    A[Hosted request] --> B{Approved country?}
    B -->|No or unknown| X[Deny]
    B -->|Yes| C{Web or API?}
    C -->|Web| D{Valid individual invitation?}
    D -->|No| X
    D -->|Yes| E[Serve protected pages/assets or issue ticket]
    C -->|API| F{Valid ticket and expected origin/stage?}
    F -->|No| X
    F -->|Yes| G{Synthesis request?}
    G -->|No| H[Authorized catalog or health response]
    G -->|Yes| I{Adult acknowledgment and valid input?}
    I -->|No| X
    I -->|Yes| J[Apply live and quota safeguards before provider call]
```

### 5. Distributed admission

```mermaid
flowchart TD
    A[Validated synthesis request] --> B[Estimate bytes and token cost]
    B --> C[Atomic Redis admission operation]
    C --> D[Evaluate shared rolling limits and per-IP limits]
    D --> E{All limits satisfied?}
    E -->|No| F[Reject without extending ledger expiry]
    E -->|Yes| G[Record reservation and refresh expiry]
    G --> H[Allow provider attempt]
    C -->|Redis unavailable| I[Fail closed]
```

| Application safeguard | Configured ceiling reported by local audit |
| --- | ---: |
| Shared attempts per rolling minute | 2 |
| Shared attempts per rolling day | 8 |
| Estimated input-token units per minute | 8,000 |
| Input bytes per day | 16,000 |
| Per-IP attempts per 15 minutes | 2 |
| Per-IP attempts per day | 3 |

These are application limits, not guarantees of provider capacity. Failed admitted attempts may consume capacity. Recheck effective provider quotas before enabling live synthesis.

### 6. Audio processing pipeline

```mermaid
flowchart LR
    A[Gemini audio response] --> B[Validate WAV or PCM]
    B --> C[Decode samples]
    C --> D[Apply speed, pitch and volume]
    D --> E[Encode genuine MP3 using WASM]
    E --> F[Return audio/mpeg]
    F --> G[Browser object URL]
    G --> H[Playback / download]
```

The processing stage is conceptual; the exact transformation implementation is maintained in the backend provider code. Generated speech can contain pronunciation or content errors. MP3 derivatives do not preserve original WAV signed metadata.

### 7. Deployment topology (planned)

```mermaid
flowchart TB
    GH[GitHub repository] --> W[voiceflow-web / frontend]
    GH --> A[voiceflow-api / backend]
    subgraph Vercel[Vercel Hobby]
        W -->|HTTPS API requests| A
    end
    A --> G[Unbilled Gemini project]
    A --> R[(Upstash Free Redis)]
    U[Invited users in approved countries] --> W
```

Production and Preview use distinct credentials, invitations and exact paired origins. Preview must not have a Gemini key or live synthesis enabled.

## Repository structure

```text
voiceflow/
├── README.md
├── PRODUCTION_AUDIT.md
├── .gitignore
├── backend/
│   ├── .env.example
│   ├── README.md
│   ├── package.json
│   ├── src/
│   │   ├── app.ts
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── providers/tts/
│   │   ├── routes/
│   │   ├── security/
│   │   ├── services/
│   │   ├── types/
│   │   ├── usage/
│   │   ├── utils/
│   │   └── validators/
│   └── tests/
│       ├── browser/
│       ├── fixtures/
│       ├── integration/
│       ├── live/
│       └── unit/
└── frontend/
    ├── .env.example
    ├── README.md
    ├── package.json
    ├── proxy.ts
    ├── vercel.json
    ├── src/
    │   ├── api/
    │   ├── components/
    │   ├── hooks/
    │   ├── pages/
    │   ├── services/
    │   ├── types/
    │   └── utils/
    └── tests/
```

Selected directories only; see the repository for the complete inventory.

## Quick start

### Prerequisites

- Node.js 22.13 or later within the 22.x line and npm.
- Git and a terminal (examples use PowerShell).
- Chromium/Playwright for browser regression; Docker Redis 7 for disposable Redis tests.
- No paid subscription or live speech credentials are required for offline regression testing.

From the cloned repository root, open two terminals.

**Terminal 1 — backend**

```powershell
cd backend
npm ci
if (!(Test-Path .env)) { Copy-Item .env.example .env }
npm run dev
```

**Terminal 2 — frontend**

```powershell
cd frontend
npm ci
if (!(Test-Path .env)) { Copy-Item .env.example .env }
npm run dev
```

| Service | Local address |
| --- | --- |
| Frontend | http://localhost:5173 |
| API | http://localhost:5000/api |

Health and catalog routes work offline. Live synthesis is disabled by default and requires an approved Vercel Production environment. Use the mocked browser regression to exercise speech generation locally.

## Environment configuration

Use the checked-in `.env.example` files as the source of truth. Never commit real `.env` files or credentials.

| Variable | Scope | Purpose |
| --- | --- | --- |
| `NODE_ENV` | API | Runtime mode |
| `PORT` | Local API | Local listening port |
| `FRONTEND_URL` | API | Exact paired frontend origin |
| `RATE_LIMIT_STORE` | API | Hosted value: `redis` |
| `UPSTASH_REDIS_REST_URL` | API | Redis REST endpoint |
| `UPSTASH_REDIS_REST_TOKEN` | API secret | Restricted Redis identity |
| `GEMINI_API_KEY` | Production API secret | Dedicated unbilled Gemini project |
| `GEMINI_TTS_MODEL` | API | `gemini-3.8-flash-tts` |
| `GEMINI_LIVE` | API | Initially `false` |
| `GEMINI_ALLOWED_COUNTRIES` | Both servers | Reviewed uppercase country codes; initial plan `IN` |
| `DEMO_SESSION_KEY` | Both server secrets | Matching 32-byte signing key in lowercase hex, per stage |
| `DEMO_INVITE_HASHES` | Web server | Comma-separated SHA-256 invitation digests |
| `VITE_API_BASE_URL` | Web build, public | Paired API base URL including `/api` |

Vercel supplies `VERCEL` and `VERCEL_ENV`. Never place private values in `VITE_` variables, URLs, screenshots or logs.

## API reference

Base path: `/api`. Hosted endpoints require a valid short-lived bearer from the invited workspace. Synthesis also requires `X-VoiceFlow-Adult: 1`.

| Method | Route | Description |
| --- | --- | --- |
| GET | `/api` | API identity |
| GET | `/api/health` | Process liveness |
| GET | `/api/voices` | Local voice catalog; optional `language` filter |
| POST | `/api/tts` | Generate and return binary MP3 |

The web project additionally exposes same-origin `POST /demo/session` for ticket issuance.

### Voice catalog

`GET /api/voices?language=hi-IN`

The JSON response contains a `data` array of voice entries with voice ID, name, locale, control availability and byte limit. Consult the current API types for exact fields.

### Generate speech

`POST /api/tts`

```json
{
  "text": "Good morning.",
  "language": "en-US",
  "voice": "Kore",
  "rate": 1,
  "pitch": 1,
  "volume": 1
}
```

| Field | Accepted values |
| --- | --- |
| `text` | Non-empty passage; maximum 3,000 trimmed UTF-8 bytes and 5,000 UTF-16 code units |
| `language` | `en-US`, `hi-IN`, `gu-IN`, `de-DE` |
| `voice` | Kore, Puck, Charon, Zephyr, Leda, Fenrir |
| `rate` | 0.5–2 |
| `pitch` | 0.5–2 |
| `volume` | 0–1, including silence |

Success returns binary `audio/mpeg`, an inline filename and private no-store caching. Errors use JSON. Rate-limit feedback includes retry guidance where applicable. Do not treat the response as a JSON audio URL.

## Security and privacy

VoiceFlow uses defense in depth: invitation checks on the web, independently authorized API requests, country and stage restrictions, exact paired origins, adult self-attestation, input validation, distributed quota admission and restricted Redis credentials. CORS is not a substitute for authentication.

### Data lifecycle

```mermaid
flowchart LR
    B[Browser memory: draft and settings] -->|Generate only| A[API memory]
    A -->|Passage and voice instructions| G[Gemini processing]
    G -->|Audio| A
    A -->|Hashed IP identifier and quota metadata| R[(Redis ledger)]
    A -->|MP3| B
    B -->|Optional download| D[Participant device]
    A -.->|Limited technical failure metadata| L[Operational logs]
```

- No application archive for passages or audio; browser drafts and player state remain in page memory.
- Redis receives admission metadata, not passages or audio. The ledger expires 24 hours after the last accepted reservation; rejected requests do not extend expiry.
- No application analytics, advertising, cookies, local storage or session storage are described in the current implementation. Browser-managed HTTP sign-in and hosting security features may have separate behavior.
- Google's unpaid-service terms permit certain product-improvement uses and human review. The legal draft cites a 55-day abuse-monitoring retention period, which is not a universal retention limit. Provider-controlled logs and retention are separate.
- Do not submit confidential, personal or sensitive material. Access is intended for invited adults in approved regions only.

Read the [Privacy Policy source](frontend/src/pages/PrivacyPolicyPage.tsx), [Terms of Service source](frontend/src/pages/TermsOfServicePage.tsx) and [invitation procedure](frontend/README.md#inviting-and-removing-a-participant).

### Invitation lifecycle

```mermaid
flowchart LR
    A[Generate individual random invitation] --> B[Store SHA-256 digest on web server]
    A --> C[Privately deliver invitation]
    C --> D[HTTPS Basic authentication]
    D --> E[Issue signed ticket up to five minutes]
    E --> F[Authorized API request]
    B --> G[Remove digest and retire old deployments]
    G --> H[No new tickets; existing tickets expire]
```

Use a protected secret manager. Invitations are 32 random bytes encoded as unpadded base64url (43 characters); hash the encoded string. The Basic username is `demo`. Never share invitations publicly. Revocation requires applying the new digest list to all serving releases and retiring old revisions.

## Deployment

**Do not enable billing or live synthesis during initial setup.** The target is ₹0 using eligible free services; this is a deployment constraint, not a guarantee of future provider pricing.

### Project configuration

| Setting | API project | Web project |
| --- | --- | --- |
| Name (planned) | `voiceflow-api` | `voiceflow-web` |
| Root directory | `backend` | `frontend` |
| Framework preset | Express | Vite |
| Node version | 22.x | 22.x |
| Install | `npm ci` | `npm ci` |
| Build | Default | `npm run build` |
| Output | Default | `dist` |
| Additional setting | Fluid Compute; duration at least 120 seconds within plan limits | Allow source files outside root for shared proxy policy |

1. Verify Vercel Hobby eligibility, dedicated unbilled Gemini project and effective quotas, Upstash Free and restricted production identity. Confirm operator eligibility, legal publication approval and participant group. Do not add a payment method or upgrade.
2. Select stable HTTPS hostnames and an eligible function region. Import the same repository into the two projects only after authorization; import may trigger deployment.
3. Configure API Production variables with exact frontend origin, Redis bindings, model, key, country list and `GEMINI_LIVE=false`. Configure web Production variables with exact API base URL, matching signing key and country list, and private invitation digests.
4. Configure Preview independently: separate keys, invites, origins and restricted Redis credential; omit Gemini key and disable live synthesis. Enable system environment variables at build/runtime as required.
5. Verify invited and uninvited access across every serving alias, static assets, legal deep links, direct API requests, missing adult acknowledgment, country and trusted IP metadata, ticket expiry, invitation withdrawal and Preview denial. Check logs, cold starts, encoding, shared admission and rollback using isolated staging resources and synthetic responses.
6. Only after hosted gates pass and separate live authorization is obtained, enable Production `GEMINI_LIVE=true` and perform one short authorized end-to-end generation. Disable the flag and apply it to every serving release to stop synthesis; retire old revisions.

See [backend operations](backend/README.md), [frontend operations](frontend/README.md) and [release evidence](PRODUCTION_AUDIT.md) before deploying.

## Testing and quality

### Latest reported local verification — 31 December 2026

| Check | Result |
| --- | --- |
| Backend tests | 192 passed across 14 files |
| Frontend tests | 26 passed |
| Total | **218 passed; zero failures or skips** |
| TypeScript, ESLint, production builds | Passed in both packages |
| Full and production-only dependency audits | Zero reported vulnerabilities in four scans |
| Chromium regression | Four languages, access checks, legal links, mobile layouts, playback, seeking and MP3 download |
| Disposable Redis | Two-client shared admission, per-IP limits and key expiry passed |

These are recorded local results, not a live CI badge or a hosted availability guarantee. Regression synthesis used mocked Gemini responses.

Run the following in **each** package directory:

```powershell
npm ci
npm run type-check
npm run lint
npm test
npm run build
npm audit
npm audit --omit=dev
```

After building the backend, run from `backend/`:

```powershell
npm run test:browser
npm run test:redis:local
```

Browser tests require Playwright and Chromium; set `PLAYWRIGHT_MODULE` and `CHROMIUM_EXECUTABLE` if needed. Redis tests require a disposable Docker Redis 7 instance. Do not run hosted Redis or live provider tests without explicit authorization.

## Operational limitations and release gates

- Generative speech is not guaranteed verbatim or pronunciation-perfect; review audio before sharing.
- Shared free-tier capacity is intentionally small. No automatic paid fallback is intended.
- Adult acknowledgment is self-attestation, not independent identity verification.
- Network-derived country and IP checks require hosted ingress verification.
- VF07 remains open for production quota bindings, shared admission, ingress and runtime acceptance.
- VF08 remains open for recorded publication approval and hosted access verification; the operator has indicated approval in conversation, but repository audit closure and hosted evidence are pending.
- No live deployment URL is claimed in this README.

## Documentation and references

| Resource | Purpose |
| --- | --- |
| [Production audit](PRODUCTION_AUDIT.md) | Findings, evidence and release blockers |
| [Backend README](backend/README.md) | API operations and quota accounting |
| [Frontend README](frontend/README.md) | Workspace and invitation administration |
| [Gemini speech guide](https://ai.google.dev/gemini-api/docs/speech-generation) | Provider speech integration |
| [Gemini terms](https://ai.google.dev/gemini-api/terms) | Eligibility and data-use terms |
| [Gemini billing](https://ai.google.dev/gemini-api/docs/billing) | Billing configuration |
| [Gemini pricing](https://ai.google.dev/gemini-api/docs/pricing) | Current provider pricing |
| [Vercel Express](https://vercel.com/docs/frameworks/backend/express) | Backend hosting |
| [Vercel terms](https://vercel.com/legal/terms) | Hosting eligibility |
| [Upstash pricing](https://upstash.com/pricing/redis) | Redis plan limits |

## License and contact

See the [backend license](backend/LICENSE) and [frontend license](frontend/LICENSE) for applicable source-code licensing. Third-party services and generated content remain subject to their applicable terms.

**Vivan Pandya** — Developer and project operator  
Contact: [vivan.pandya15@gmail.com](mailto:vivan.pandya15@gmail.com)

VoiceFlow is an independent educational project and is not an official product of Google, Vercel or Upstash.

---

<div align="center">
Built for learning, engineering practice and responsible AI integration.
</div>
