# VoiceFlow frontend

This Vite application renders the speech workspace, About drawer and legal pages. React Router handles navigation, Tailwind supplies the visual styles, and both catalog and MP3 requests use the Axios instance in `src/services/api.ts`.

Run `npm ci` and `npm run dev` in this directory. The local API is `http://localhost:5000/api`. Set the public `VITE_API_BASE_URL` at build time to use another backend. See [.env.example](.env.example).

| Command | Purpose |
| --- | --- |
| `npm run type-check` | Check app and Vite project references |
| `npm run lint` | Check source and hooks with ESLint |
| `npm test` | Run catalog, API, audio and language tests with Node |
| `npm run build` | Type-check and produce `dist/` |
| `npm run preview` | Serve locally built assets |

`HomePage` loads voices and filters them by locale. `useSpeech` owns the draft, settings, active request and MP3 object URL for the lifetime of the workspace. The player and download button reuse that URL. The selected catalog entry governs control availability and input limits.

The editor links the Privacy Policy and Terms next to the text input and asks the invited participant to confirm being 18 or older before Generate. The checkbox starts unchecked and stays in page memory. No account, birth date, identity document, analytics or application storage is used. Each download remains on the participant’s device.

The browser sends text only on Generate. The API returns a real MP3 and exposes Retry-After across the two origins. The editor displays shared-quota feedback and warns about Google's unpaid-service data practices. Only the public API origin belongs in Vite variables.

## Inviting and removing a participant

After publication and configuration approval, Vivan Pandya invites only known eligible adults in the approved evaluation group. Keep the participant list and minimal invitation administration private. Provide both legal documents for review before requesting any passages. Send privacy and withdrawal requests to vivan.pandya15@gmail.com.

1. For each stage, use a protected secret manager to generate a random 32-byte session signing key in lowercase hex. Set `DEMO_SESSION_KEY` on the paired web and API servers. Use distinct stage keys. Set the same reviewed `GEMINI_ALLOWED_COUNTRIES` on both.
2. Generate a distinct 32-byte random invitation for each participant, encoded as unpadded base64url (43 characters). Put its lowercase SHA-256 hex digest of the **encoded invitation string** in the web-only `DEMO_INVITE_HASHES` list, comma-separated without spaces. Deliver username `demo` and the individual code over a private channel. Keep invitations, keys and authorization headers out of source, URLs, logs, screenshots and `VITE_` settings.
3. The web proxy challenges requests using HTTP Basic over HTTPS, including page assets and both legal routes. It checks Vercel’s country and removes the Basic credential before continuing to a static page. A same-origin `POST /demo/session` exchanges the invitation for a signed bearer valid for at most five minutes. The browser sends the bearer to the paired API, keeps it in memory for the request and requests a fresh one for the next operation. Browser-managed HTTP sign-in may persist until the browser clears it. Use a private browser session on a shared device.
4. To withdraw access, remove that participant’s digest and apply the configuration to every serving deployment after authorization. Retire revisions with the old list. Previously issued tickets can work for up to five minutes after the last issuance. To close the web demo to everyone, withdraw all invites. An empty list closes the proxy. The API independently enforces stage, web origin, country and expiry.
5. Verify the trusted ingress, permitted and denied requests, legal deep links, assets, stale tickets and all serving aliases on authorized staging. Monitor requests without logging secrets. A localhost browser pass establishes application behavior. Vercel’s deployed routing, caching and env bindings still need verification. [Vercel routing middleware](https://vercel.com/docs/routing-middleware/getting-started) · [Vercel geolocation header](https://vercel.com/docs/headers/request-headers)

See the [repository guide](../README.md) for backend setup, Vercel configuration, browser tests and license information.

## Architecture

```mermaid
flowchart TD
  U[Invited adult] --> P[Web proxy: invitation and country]
  P --> R[React Router]
  R --> H[HomePage]
  R --> L[Privacy and Terms]
  H --> S[useSpeech]
  H --> C[TextInput and voice controls]
  S --> A[API client]
  A --> T[Same-origin session endpoint]
  A --> B[Express API]
  B --> M[MP3 Blob]
  M --> O[AudioPlayer and download]
```

### Component responsibilities

| Module | Responsibility |
| --- | --- |
| `src/App.tsx` | Application routing |
| `src/pages/HomePage.tsx` | Speech workspace and eligibility acknowledgment |
| `src/hooks/useSpeech.ts` | Draft, controls, request state and audio lifecycle |
| `src/components/tts/` | Text input, selectors, controls and player |
| `src/api/client.ts` | HTTP client and hosted authorization |
| `src/services/` | API and synthesis operations |
| `src/components/legal/LegalPage.tsx` | Shared legal presentation |
| `proxy.ts` | Hosted invitation and country boundary |
| `vercel.json` | Hosting routing configuration |

## Request lifecycle

```mermaid
sequenceDiagram
  actor User
  participant UI as Workspace
  participant Proxy as Web session endpoint
  participant API as Express API
  User->>UI: Select language and voice
  UI->>Proxy: Request short-lived ticket
  Proxy-->>UI: Signed bearer
  UI->>API: GET /api/voices with bearer
  API-->>UI: Voice catalog
  User->>UI: Confirm age and generate
  UI->>Proxy: Request fresh ticket
  Proxy-->>UI: Signed bearer
  UI->>API: POST /api/tts with adult header
  alt Accepted and live enabled
    API-->>UI: Binary MP3
    UI-->>User: Playback and download
  else Rejected or unavailable
    API-->>UI: JSON error
    UI-->>User: Error and retry guidance
  end
```

## Supported controls

| Control | Range or options |
| --- | --- |
| Language | English (US), Hindi, Gujarati, German |
| Voice | Kore, Puck, Charon, Zephyr, Leda, Fenrir |
| Rate and pitch | 0.5–2 |
| Volume | 0–1 |
| Text | Up to 3,000 trimmed UTF-8 bytes and 5,000 UTF-16 code units |

The API is authoritative for validation. A successful response is binary MP3, not an audio URL. Release replaced object URLs and retain downloads only on the participant device.

## Deployment configuration

| Setting | Value |
| --- | --- |
| Project | `voiceflow-web` (planned) |
| Root | `frontend` |
| Framework | Vite |
| Node | 22.x |
| Install / build | `npm ci` / `npm run build` |
| Output | `dist` |
| Source outside root | Enabled for shared policy imports |

Set `VITE_API_BASE_URL` to the paired HTTPS API origin plus `/api`. Set `DEMO_SESSION_KEY`, `DEMO_INVITE_HASHES` and `GEMINI_ALLOWED_COUNTRIES` as private server variables. Use separate Production and Preview credentials. Never expose a secret in a `VITE_` variable. The initial proposed country is `IN`; confirm before release.

## Quality and acceptance

The 31 December 2026 Codex report records 26 frontend tests passing, type checking, lint, build and dependency audits passing. Browser regression covered four languages, mobile layout, legal navigation, access checks, playback and download using mocked synthesis. These are local results, not hosted certification.

Before release, verify protected assets and deep links on every serving alias, invalid invitations, country rejection, ticket expiry, withdrawal, readable legal text and direct API denial. If access fails, inspect the exact paired origins, stage variables and proxy routing without printing credentials. If playback fails, inspect response content type and JSON error handling. Keep live synthesis disabled until the release gates in the root audit are satisfied.
