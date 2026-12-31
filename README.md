# VoiceFlow

VoiceFlow turns a short passage into playable, downloadable MP3 speech. The React workspace loads a local voice catalog from Express. Express validates the selection, reserves capacity in Redis, requests audio from the Gemini Developer API and encodes the result in memory. The browser supports playback, seeking and download. Drafts and generated audio belong to the current editor session.

Vivan Pandya operates VoiceFlow as a personal, non-commercial internship assignment for learning, technical evaluation and portfolio demonstration. The intended hosted audience is a small group of invited adults in approved countries. Participation is free. The operator approved the name and public contact **vivan.pandya15@gmail.com**. The final publication decision is pending. [Privacy Policy source](frontend/src/pages/PrivacyPolicyPage.tsx) · [Terms of Service source](frontend/src/pages/TermsOfServicePage.tsx) · [Release evidence](PRODUCTION_AUDIT.md)

## Run locally

Use Node 22.13+ in the 22.x line and npm. In separate terminals, run these commands from the repository root. The copy commands preserve existing environment files.

```powershell
cd backend
npm ci
if (!(Test-Path .env)) { Copy-Item .env.example .env }
npm run dev
```

```powershell
cd frontend
npm ci
if (!(Test-Path .env)) { Copy-Item .env.example .env }
npm run dev
```

Open `http://localhost:5173`. The API listens at `http://localhost:5000/api`. Health and the catalog work offline. Live synthesis defaults to disabled and requires Vercel Production, a reviewed region list, Redis and the server key. To exercise the complete local speech workflow, run the browser regression with its offline provider fixture.

## API and voices

| Route | Response |
| --- | --- |
| `GET /api`, `GET /api/health` | API identity and process liveness |
| `GET /api/voices` | Local catalog in `data[]`, optionally filtered by `?language=hi-IN`. Rows carry the voice ID, name, locale, control availability and byte limit. |
| `POST /api/tts` | Raw MP3, `audio/mpeg`, inline filename, private no-store caching. Errors use JSON. |

```json
{"text":"Good morning.","language":"en-US","voice":"Kore","rate":1,"pitch":1,"volume":1}
```

On the hosted service every API endpoint requires the short-lived bearer obtained by the invited web workspace. A synthesis submission also carries `X-VoiceFlow-Adult: 1` after the participant checks the acknowledgment. The editor links both legal pages and explains Google’s unpaid-service processing before sending text. Use non-personal, non-confidential example passages.

The catalog offers English (United States), Hindi (India), Gujarati (India) and German (Germany). Each has six prebuilt voices: Kore, Puck, Charon, Zephyr, Leda and Fenrir. A locale selects the language instruction. Regional accent and verbatim delivery depend on the generative model. Rate and pitch accept 0.5–2×, and volume accepts 0–1 including digital silence. The API applies them to the resulting samples. Input is limited to 3,000 trimmed UTF-8 bytes and 5,000 UTF-16 code units. [Gemini speech guide](https://ai.google.dev/gemini-api/docs/speech-generation)

## Verification

Run `npm ci`, `npm run type-check`, `npm run lint`, `npm test`, `npm run build`, `npm audit` and `npm audit --omit=dev` in each package. After building the backend, run `npm run test:browser` and `npm run test:redis:local` there. The former needs Playwright and Chromium. Set `PLAYWRIGHT_MODULE` and `CHROMIUM_EXECUTABLE` if they are installed outside the default locations. The latter uses a disposable Docker Redis 7 server. Both use a synthetic Gemini response.

## Manual Vercel configuration

Carry out these steps only after release approval. Importing a repository can trigger an initial deployment. The owner must first establish a genuinely free account combination and access control covering every UI and API alias. The current decision is recorded in the [production audit](PRODUCTION_AUDIT.md).

1. Confirm the AI Studio project shows Free Tier, billing unlinked, the exact primary model and effective quotas. Dedicate this project to VoiceFlow. Confirm the existing Redis database is on Upstash Free without a payment method and that the Vercel team is on Hobby. Record whether the internship involves compensation or a deliverable for an employer or customer, the operator’s adult status and how the evaluation fits Google’s professional developer use. Approve both legal drafts and the participant group before publishing. Keep live synthesis off if any condition is unresolved. [Gemini billing](https://ai.google.dev/gemini-api/docs/billing) · [Upstash Free](https://upstash.com/pricing/redis) · [Vercel terms §4](https://vercel.com/legal/terms) · [Gemini terms](https://ai.google.dev/gemini-api/terms)
2. Choose two stable HTTPS hostnames and an eligible function region. The source repository is public and user-owned. Connect the authorized GitHub account to the intended Hobby team. In Vercel, import the same GitHub repository twice. Name the API project `voiceflow-api`, root `backend`, Express preset, Node 22.x, install `npm ci`, default build and output overrides off. Express exports `src/app.ts`. Use Fluid Compute and set a function duration of at least 120 seconds within Hobby limits. Name the web project `voiceflow-web`, root `frontend`, Vite preset, Node 22.x, install `npm ci`, build `npm run build`, output `dist`. Enable access to source files outside the web Root Directory for its server proxy to import the shared policy. Ensure system environment variables are available during build and at runtime. [Vercel monorepo settings](https://vercel.com/docs/monorepos/monorepo-faq) [Vercel Express](https://vercel.com/docs/frameworks/backend/express) · [Function limits](https://vercel.com/docs/functions/limitations)
3. On the API, use production Node mode and set `FRONTEND_URL=https://YOUR_UI_HOST`, `RATE_LIMIT_STORE=redis`, and sensitive `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` for the verified production database and identity. Set Production-only `GEMINI_API_KEY` from the dedicated unbilled project, `GEMINI_TTS_MODEL=gemini-3.8-flash-tts`, `GEMINI_LIVE=false` and `GEMINI_ALLOWED_COUNTRIES` to reviewed uppercase codes, e.g. `IN` for an India evaluation. Let Vercel supply `VERCEL` and `VERCEL_ENV`. Bind the private `DEMO_SESSION_KEY` to both halves of this Production pair. Supply Preview with its own exact frontend origin and restricted Preview Redis credential, omit the Gemini key and keep live disabled. Never assign the production secrets to all environments.
4. On the web project set the public `VITE_API_BASE_URL=https://YOUR_API_HOST/api` to its paired API. Set private server variables `DEMO_SESSION_KEY`, `DEMO_INVITE_HASHES` and `GEMINI_ALLOWED_COUNTRIES` on the web proxy. Use the same key and country selection on the paired API. Use distinct keys, invites and exact UI/API origins for Preview and Production. See the [invitation procedure](frontend/README.md#inviting-and-removing-a-participant). Keep secrets out of all `VITE_` variables. The checked-in proxy runs on all web paths, including assets and legal deep links. [Vercel routing middleware](https://vercel.com/docs/routing-middleware/getting-started)
5. After separate deployment authorization, keep live disabled. From invited and uninvited sessions verify both production and preview domains, custom domains, deployment URLs, protected assets and direct legal URLs. On each serving alias verify the web challenge, rejected regions, short-lived ticket and exact browser origin, direct API authorization and rejection of missing age acknowledgment. Confirm the trusted IP and country at both ingress points and no-key Preview denial. Use an isolated staging ledger and synthetic provider for multi-instance acceptance, cold starts, binary size and rollback. Confirm runtime logging, provider retention settings, no unexpected tracking and the private invitation withdrawal process. Retire old revisions that can still serve traffic. Vercel Standard Protection alone leaves production domains accessible. [Deployment protection](https://vercel.com/docs/deployment-protection) · [Request headers](https://vercel.com/docs/headers/request-headers)
6. Only after these gates and separate live approval, set Production `GEMINI_LIVE=true` and apply the configuration to an approved deployment. Verify one short authorized end-to-end generation. To stop synthesis, disable the flag and apply it to all serving releases. Use the Gemini-compatible disabled release for rollback.

See the [backend operations guide](backend/README.md) for rate-limit accounting and failure handling, and the [frontend guide](frontend/README.md) for UI commands. Application licenses are in [backend/LICENSE](backend/LICENSE) and [frontend/LICENSE](frontend/LICENSE).
