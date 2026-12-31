# VoiceFlow production audit

## VF08 publication review · 31 December 2026

**NOT READY FOR DEPLOYMENT.** Vivan Pandya approved publication of his name and public contact, **vivan.pandya15@gmail.com**, and confirmed that VoiceFlow is a free, noncommercial personal internship assignment for learning, technical evaluation and portfolio demonstration. The intended audience is a controlled group of invited adults. The local technical work and legal drafts are complete. Final wording, provider eligibility for this internship and actual hosted enforcement await acceptance. VF07 and VF08 remain open.

| VF08 acceptance item | Status | Evidence or decision needed |
| --- | --- | --- |
| Operator identity, contact and purpose | Approved by operator | Both drafts name Vivan Pandya, use the authorized mail link and describe personal noncommercial use. |
| Policy and terms | Drafts complete | [Privacy Policy](frontend/src/pages/PrivacyPolicyPage.tsx) covers the actual data flow, retention, sensitive material and privacy requests. [Terms of Service](frontend/src/pages/TermsOfServicePage.tsx) covers adult eligibility, rights in submissions, acceptable use, quotas, fallible AI speech, suspension and mandatory legal rights. The revision date is 31 December 2026. |
| Disclosure, age and controlled access | Implemented and tested locally | Editor warning and policy links precede submission. The acknowledgment starts unchecked. The API requires it before reservation. Both hosted components have independent access and region checks. Invitations are limited to eligible adult evaluators. Self-attestation does not independently establish age. |
| Publication decision | Pending | Vivan must approve both final texts, the audience and countries, confirm how the contact inbox and withdrawal requests will be handled, and review applicable rights and liability wording for the actual audience. Resolve legal questions with qualified advice where needed. |
| Provider and hosting eligibility | Conditional | Confirm adult developer and professional evaluation, internship compensation or benefit to an employer/client, Hobby ownership/team, actual provider logging and genuinely unbilled accounts. Terms review does not certify the particular internship. |
| Hosted controls | Pending | Check the web proxy before cached content, direct API access, missing and untrusted geo/IP, all aliases, revocation, expired tickets, two-origin CORS and secrets on authorized staging. Keep synthesis disabled. Local tests use simulated Vercel ingress. |

### Official provider review

| Provider | Finding and consequence for this demonstration |
| --- | --- |
| Google Gemini | Developers must be adults. Apps must avoid audiences likely to include minors. Use must serve a professional or business developer purpose and occur in supported regions. Only paid services may be offered to users in the EEA, UK or Switzerland, even where Gemini is generally available. A controlled technical evaluation can fit professional development if the actual facts support it. Keep the unpaid client unavailable in those excluded regions. [Developer terms](https://ai.google.dev/gemini-api/terms) · [Available locations](https://ai.google.dev/gemini-api/docs/available-regions) |
| Gemini data and cost | Free Tier lists both text input and audio output for the configured model as free. Unpaid submissions and outputs can be used to develop products and reviewed by people. Exclude personal, sensitive and confidential information. Google specifies 55 days for abuse-monitoring prompts, context and outputs. Other purposes have their own rules. The operator reports an unbilled project. Confirm the deployment binding and effective model limits before any approved live use. [Model pricing](https://ai.google.dev/gemini-api/docs/pricing#gemini-3.8-flash-tts) · [Billing](https://ai.google.dev/gemini-api/docs/billing) · [Unpaid data terms](https://ai.google.dev/gemini-api/terms#data-use-unpaid) · [Abuse monitoring](https://ai.google.dev/gemini-api/docs/usage-policies) |
| Vercel | Hobby permits personal/noncommercial use with finite included usage. Fees to participants are only one consideration. Confirm whether anyone compensates the operator for this work or commercially benefits from it. Keep deployment blocked if the arrangement cannot qualify for Hobby. Its one-hour Hobby runtime-log window describes dashboard access. Other infrastructure records follow their own policies. Standard protection excludes production domains, so both projects enforce application access. [Terms §4](https://vercel.com/legal/terms) · [Hobby](https://vercel.com/docs/plans/hobby) · [Runtime logs](https://vercel.com/docs/logs/runtime) · [Deployment protection](https://vercel.com/docs/deployment-protection) |
| Upstash | Free Redis includes 250 MB and 500,000 commands per month. Adding a card can upgrade the database to a paid plan. Confirm the production database is genuinely Free and leave paid add-ons off. Redis supports TLS and scoped ACLs. Upstash lists encryption at rest under its paid Prod Pack. Its privacy policy gives separate retention rules for provider/account information. Redis key expiry applies to the application's active ledger. [Pricing and upgrade rules](https://upstash.com/pricing/redis) · [Privacy and retention](https://upstash.com/trust/privacy) · [Redis security](https://upstash.com/docs/redis/features/security) |

### What the implementation handles

| Where | Data and lifetime |
| --- | --- |
| Participant’s browser | Draft, language, voice, controls, age acknowledgment and audio object URL stay in memory while editing. The client sends the passage only on Generate and releases the previous URL on replacement or editor unmount. An MP3 a participant saves remains on their device. Its suggested filename includes words from the passage. No application cookies, web storage, ad pixels or analytics. The browser may cache HTTP Basic credentials. |
| Website and API | Vercel handles network addresses and supplies a country code. The web proxy validates an individual invitation against a configured digest. A short-lived bearer contains an expiry and signature. It carries no passage or participant identifier. A separate per-instance 15-minute IP throttle counts API requests in memory. Application 5xx logs contain method, status and a sanitized classification. The production dashboard, any drains and infrastructure logging require verification. |
| Synthesis | The API sends Gemini the passage, language instructions and selected voice. VoiceFlow adjusts returned PCM for rate, pitch and volume, then encodes an MP3 in server memory. Application code writes neither passages nor audio to a file or database. Provider retention is described above. |
| Redis | The shared ledger holds admission time, hashed IP/IPv6-network bucket, UTF-8 byte count and estimated input-token cost. This identifier can link requests. Accepted reservations prune expired rows and refresh a 24-hour key expiry. With no further admissions the key expires. Rejection or capacity inspection leaves the ledger and expiry intact. No transcript, audio or age record is sent to Redis. |
| Operator contact | A privacy request goes directly to Vivan’s mailbox. The sender address and message are used to handle it. Confirm inbox access, retention practice and provider referral procedure before collecting requests. |

### Controlled demonstration and acceptance

The web proxy protects pages, legal routes, assets and session issuance on the planned host. A high-entropy private invitation and a reviewed country are required. The API independently checks the country, expected web origin, deployment stage and a bearer with a five-minute maximum life. Missing platform context, access configuration or required country closes hosted access. Neither language selection nor a client-supplied country field is an eligibility signal. The trusted network boundary is direct Vercel ingress. The two projects use the same reviewed country subset and stage-specific signing key. Production and Preview use distinct pairs. Preview has live synthesis disabled. [Deployment steps](README.md#manual-vercel-configuration) · [Invitation and revocation procedure](frontend/README.md#inviting-and-removing-a-participant) · [Platform geo/IP headers](https://vercel.com/docs/headers/request-headers)

Before opening any alias, verify the web proxy and its shared module actually bundle with the chosen Root Directory, all routes challenge before cache, unauthorized direct API calls fail, and Vercel supplies authoritative region and single-client IP values. Test with invited and uninvited sessions, missing or rejected geography, an expired ticket and a withdrawn invitation. An active bearer may last up to five minutes after the last issuance. Retire old serving revisions. Confirm real log visibility and third-party tracking/cookies against the policy, the private response process, and the zero-cost account settings. VF07 additionally requires staged multi-instance quota enforcement and deployed audio/runtime/rollback acceptance.

### Local VF08 verification

| Gate | Result |
| --- | --- |
| Backend TypeScript, ESLint, Vitest and build | Passed. **192/192 tests in 14 files**. |
| Frontend TypeScript, ESLint, Node tests and Vite production build | Passed. **26/26 tests**. |
| Total individually reported tests | **218 passed, 0 failed, 0 skipped**. Previous Gemini migration baseline was 175. Browser and Docker workflows are reported separately. |
| npm advisories | Backend and frontend each passed `npm audit` and `npm audit --omit=dev`. All four reported zero vulnerabilities. The web package adds the official routing helper `@vercel/functions`. |
| Chromium, two local origins | Passed for English, Hindi, Gujarati and German with the actual web gate, simulated trusted ingress, independent API authorization and mocked Gemini transport. Verified age check/uncheck, editor and footer links, operator, mail link, dates, mobile deep links, clean console, accessible About drawer, quota feedback, duplicate-submit guard, audio settings, playback, seeking, MP3 downloads and object URL cleanup. Checked absence of app cookies/web storage and private test key material in the hosted-mode client build. |
| Local Docker Redis 7 | All four shared budgets each admitted 2 and limited 2 requests across two clients. Both per-IP limits and five key expiries passed. A rejected legacy ledger remained byte-identical. Ten mock syntheses and zero Gemini requests. The prior hosted ACL evidence is preserved below. |
| Production boundaries | No hosted configuration, ACL or ledger change. No live synthesis, paid service activation, deployment, commit or push during VF08. |

### VF08 file inventory

Paths are relative to the repository root. Brace groups enumerate files in the same directory. This inventory covers the VF08 changes against the already-modified migration working tree.

| Change | Paths |
| --- | --- |
| Added, hosted access | `backend/src/security/demo-access.ts`, `backend/src/middleware/demo-access.middleware.ts`, `frontend/proxy.ts` |
| Added, tests | `backend/tests/integration/demo-access.test.ts`, `frontend/tests/demo-access.test.mjs` |
| Updated, backend | `backend/.env.example`, `backend/src/app.ts`, `backend/src/config/{cors,env}.ts`, `backend/src/routes/tts.routes.ts` |
| Updated, backend verification | `backend/tests/integration/{provider,rate-limit,redis-failure,tts,tts-admission}.test.ts`, `backend/tests/unit/usage.test.ts`, `backend/tests/browser/smoke.mjs`, `backend/tests/live/redis.mjs` |
| Updated, frontend | `frontend/src/components/legal/LegalPage.tsx`, `frontend/src/components/tts/TextInput.tsx`, `frontend/src/pages/{PrivacyPolicyPage,TermsOfServicePage,HomePage}.tsx`, `frontend/src/hooks/useSpeech.ts`, `frontend/src/types/speech.types.ts`, `frontend/src/services/{api,speech.service}.ts`, `frontend/tests/speech.test.mjs` |
| Updated, web configuration | `frontend/.env.example`, `frontend/package.json`, `frontend/package-lock.json`, `frontend/vercel.json`, `frontend/vite.config.ts`, `frontend/tsconfig.node.json` |
| Updated, documentation | `README.md`, `backend/README.md`, `frontend/README.md`, `PRODUCTION_AUDIT.md` |

No files were deleted for VF08. Final branch `main`, HEAD `efb16bc`, no staged changes. Relative to HEAD the combined working tree contains 50 modified tracked files, eight previously deleted tracked files and 32 untracked files.

## Previous Gemini migration and evidence

The following migration results are an earlier snapshot. The VF08 review above records current audience controls and verification counts.

| Area | Previous architecture | Current implementation and evidence |
| --- | --- | --- |
| Provider | Google Cloud TTS SDK, ADC/service-account credentials, project-specific voice discovery and provider MP3 | Fixed Gemini Developer API model `gemini-3.8-flash-tts`, server-only opaque header key, built-in fetch and a 90-second deadline. One AUDIO request, one confirmed Redis reservation, no automatic retry. |
| Catalog | Google voice IDs and family-dependent controls | Static 24 unique pairs. English, Hindi, Gujarati and German × Kore, Puck, Charon, Zephyr, Leda and Fenrir. A catalog lookup consumes zero upstream requests. The operator previously verified English, Hindi and Gujarati live. German is documented and exercised with mocks. |
| Audio | Upstream MP3 | Validated RIFF/WAVE PCM or explicitly identified Gemini raw PCM. Local resampling, time stretching and gain feed an actual MP3 encoder. Browser decoding measured duration, frequency and amplitude at neutral and boundary settings, plus digital silence. |
| Quota | Per-IP and global daily counts/bytes | Single Redis ledger adds global rolling-minute requests and a weighted input estimate. Missing identity, unconfirmed Redis and unknown live-region origin fail before Gemini. The prior ACL and production ledger key still apply. |
| Deployment | Cloud billing, SDK credentials and quota setup | Separate Vite/Express projects. Live defaults off and requires Vercel Production, a checked region list, Redis, and a Gemini key bound to an unbilled project. No billable Cloud TTS dependency remains. |

**Provider evidence.** The operator reported HTTP 200 from Models, named the primary model and confirmed three real speech tests on the Free Tier. The previous English artifact contained a 300,560-byte RIFF file with 292,800 PCM bytes (6.100 seconds). The Hindi artifact contained 362,480 bytes with 354,720 PCM bytes (7.390 seconds), despite its .bin extension. Both were mono, 24 kHz, PCM16LE with trailing metadata. Both converted locally at neutral and extreme settings. The unmodified-speed MP3s were 74,016 and 89,280 bytes. Gujarati relies on operator evidence for live sound. No live call tested the newly integrated request path. [Gemini speech guide](https://ai.google.dev/gemini-api/docs/speech-generation)

**Resource and licensing review.** Node loads the embedded LAME WebAssembly encoder from the installed package, with no external conversion service, audio file or executable at runtime. Pinned dependencies are `wasm-media-encoders@0.7.0` (about 2.96 MB unpacked, MP3 WASM 132,999 bytes, MIT wrapper over LGPL LAME) and `@soundtouchjs/core@2.1.1` (about 224 kB unpacked, MPL-2.0). Their licenses and corresponding notices apply to distributions. The two packages are server-only. A single synthetic 90-second input at 0.5× speed and 2× pitch yielded 2,160,576 MP3 bytes. This Windows Node process measured 2.107 seconds elapsed, 2.110 seconds user CPU, 0.078 seconds system CPU and 78,172 KiB peak RSS. Cold-start, concurrency and function tracing on Vercel need hosted measurements. The app caps decoded PCM at 90 s, bounds streamed JSON, and permits at most two active provider jobs per instance. At most 180 s of 96 kb/s output fits under Vercel's 4.5 MB buffered-response limit. The embedded WASM build and codec versions require continued upstream maintenance review. [Encoder upstream](https://github.com/arseneyr/wasm-media-encoders) · [LAME](https://lame.sourceforge.io/) · [SoundTouchJS](https://www.npmjs.com/package/@soundtouchjs/core) · [Vercel function limits](https://vercel.com/docs/functions/limitations)

## Verification results from the Gemini migration

| Check | Result |
| --- | --- |
| Fresh pre-migration checks | Backend 113/113, frontend 14/14. Type checks, lint and production builds passed. A fresh backend advisory scan identified one low-severity grpc-js advisory on the retired Cloud SDK path. |
| Clean install, final | `npm ci` passed separately in backend and frontend with their lockfiles. The Cloud TTS SDK and unused Upstash rate-limit wrapper were removed. |
| Backend | `npm run type-check`, `npm run lint`, `npm test`, `npm run build` passed. **158 tests in 13 files, 0 failed, 0 skipped.** The existing ignored environment also passed the compiled schema with live mode disabled. |
| Frontend | Same four commands passed. **17 tests, 0 failed, 0 skipped.** Vite produced 378.02 kB JS (117.99 kB gzip) and 50.35 kB CSS (9.62 kB gzip). |
| Advisory scans | `npm audit` and `npm audit --omit=dev` passed in each package. Zero reported vulnerabilities in all four scans. |
| Built frontend + real Express | `npm run test:browser`, Chromium over two loopback origins with transport-level Gemini fixture. Four complete workflows passed. Browser verified retry feedback, double-submit protection, settings, decoded frequency/amplitude/duration, play/pause, seeking, MP3 signature, byte-for-byte downloads, object URL release, three viewport widths, modal keyboard focus and both legal deep links. |
| Distributed admission | `npm run test:redis:local` passed on isolated Redis 7 using two clients. Daily requests, daily bytes, minute requests and minute token estimate each admitted 2 and limited 2 concurrent requests. Short/daily IP limits and expiry of the five workload keys passed. A separate local three-column ledger retained its exact contents on rejection. Ten mock syntheses, zero Gemini requests. |
| Secret handling | Backend and frontend env paths are Git-ignored and absent from the index. Local comparison of configured secrets and credential signatures against 125 Git-visible working files, 106 indexed blobs and five built frontend files found zero matches. Checks printed counts only. Raw errors, provider bodies, passages, key values and audio are excluded from application failure logs. |
| Hosted evidence retained | 28 December: cross-client enforcement, TTL, and 6 mocked syntheses on hosted Upstash. 30 December: the restricted production REST token passed authentication, scripting, permitted operations, key and command isolation and the previous limiter's non-mutating checks. The migrated Lua was exercised locally. The production ledger and ACL were untouched. |

The browser runner's deliberately injected catalog failure initially occurred outside Express CORS. Moving the fixture to the catalog service boundary exercised the application’s actual middleware and allowed a clean console on the final run. The two-origin browser integration checks public contract and binary behavior. No live speech quality, Safari, physical-device, screen-reader or hosted performance claim follows from those tests.

## Cost, privacy and outstanding acceptance

| Blocker | Production acceptance evidence required |
| --- | --- |
| **VF07 · Dedicated Gemini Free Tier** | Confirm the exact deployed secret belongs to the operator's unbilled AI Studio project, the model still includes free input and audio output, and dashboard limits remain at least 3 RPM / 10,000 input TPM / 10 RPD. Record all project consumers and a responder for 429/503 or unexpected tier changes. The key inherits project billing. Verified model discovery alone cannot attest to billing. [Pricing](https://ai.google.dev/gemini-api/docs/pricing#gemini-3.8-flash-tts) · [Billing](https://ai.google.dev/gemini-api/docs/billing) |
| **VF07 · Free Redis and shared enforcement** | Confirm Upstash Free, no payment method, eviction off and Vercel Production bound to the previously verified restricted identity/database on every serving revision. Quota protection uses 2 attempts/rolling minute, 8/rolling day, 8,000 estimated input units/minute, 16,000 UTF-8 bytes/day, and 2/IP/15 min and 3/IP/day. Drain old revisions. Application budgeting cannot cover external consumers or force a billed project onto Free. Upstash lists 250 MB and 500,000 commands/month on Free. [Upstash pricing](https://upstash.com/pricing/redis) · [Rate-limit accounting](backend/README.md#quota-accounting) |
| **VF07 · Ingress and runtime** | Use authorized, protected staging with synthetic transport and an isolated ledger. Verify trusted single client IP and country through the real ingress, separate networks, concurrent instances and the actual allowed origins. Verify Node/WASM packaging, default-off Preview, response headers, payload size, cold/warm timing and two-project routing. Confirm the rollback disables all live aliases. [Vercel request headers](https://vercel.com/docs/headers/request-headers) |
| **Hosting and audience eligibility** | GitHub confirmed a public, user-owned source repository on branch main. It meets Vercel’s repository-ownership condition. The target Hobby team and its connection still require confirmation. A personal/noncommercial project can qualify for Hobby. “Internship” alone does not establish eligibility. Confirm who owns, directs and benefits from the project, including any employer deliverable or compensation. Google requires an adult audience and professional/business developer use. Confirm the intended usage qualifies for both. Google restricts availability of an unpaid API client in the EEA, UK and Switzerland. Verify the implemented access controls on both hosted projects and all aliases, an approved list of eligible regions, and the intended adult group before enabling live. A country header or legal notice alone cannot establish age. Hobby generally pauses excess use. A paid plan's included allowance cannot meet the ₹0 account requirement. [Vercel Git eligibility](https://vercel.com/docs/git) · [Vercel terms §4](https://vercel.com/legal/terms) · [Hobby limits](https://vercel.com/docs/plans/hobby) · [Gemini terms](https://ai.google.dev/gemini-api/terms) · [Available regions](https://ai.google.dev/gemini-api/docs/available-regions) |
| **VF08 · Privacy and legal** | Operator identity and contact are approved. Legal drafts and local safeguards are complete. See the current VF08 checklist above for final wording approval, purpose and region eligibility, actual host logging, rights handling and hosted access evidence. |
| **Final owner authorization** | Deployment and a short production end-to-end generation require separate approval after the preceding gates. The owner previously verified the actual languages. Integrated live behavior and audible output from the deployed revision remain unverified. |

Use the [manual Vercel configuration](README.md#manual-vercel-configuration) for both projects and the [backend operations guide](backend/README.md) for environments and recovery. No Cloud TTS billing-alert setup applies to the migrated application. A truly unbilled Gemini project is the cost boundary.

## Migration file inventory

Paths below are relative to the repository root at the start of **this migration**, including files inherited from earlier, uncommitted audit work.

| Action | Paths |
| --- | --- |
| Added provider and audio pipeline | `backend/src/providers/tts/audio.ts`, `gemini-request.ts`, `gemini-transport.ts`, `gemini-tts.provider.ts` in the same directory |
| Added test coverage and shared fixture | `backend/tests/unit/audio.test.ts`, `backend/tests/fixtures/speech.ts` |
| Updated setup and documentation | `README.md`, `PRODUCTION_AUDIT.md`, `backend/README.md`, `frontend/README.md`, `backend/.env.example`, `backend/package.json`, `backend/package-lock.json` |
| Updated backend routing dependencies and validation | `backend/src/config/{cors,env}.ts`, `backend/src/middleware/{error,tts-admission}.middleware.ts`, `backend/src/providers/tts/{index,voice-profile}.ts`, `backend/src/services/{tts,voice}.service.ts`, `backend/src/usage/{budget,redis-budget}.ts`, `backend/src/utils/error.ts`, `backend/src/validators/tts.validator.ts` |
| Updated backend tests | `backend/tests/setup.ts`, `backend/tests/unit/usage.test.ts`, `backend/tests/integration/{http,provider,rate-limit,redis-failure,tts,tts-admission}.test.ts`, `backend/tests/live/redis.mjs`, `backend/tests/browser/smoke.mjs` |
| Updated frontend | `frontend/src/components/tts/VoiceControls.tsx`, `frontend/src/pages/{HomePage,PrivacyPolicyPage,TermsOfServicePage}.tsx`, `frontend/src/utils/getErrorMessage.ts`, `frontend/tests/speech.test.mjs` |
| Removed obsolete code | `backend/src/providers/tts/google-tts.provider.ts`, `backend/tests/unit/sdk.test.ts` (retired protobuf contract superseded by Gemini wire/audio tests) |
| Cleaned operator-authorized temporary files | `backend/test-gemini-tts.mjs`, `backend/gemini-test-english.wav`, `backend/gemini-test-hindi.bin`. Also removed the retired provider's three stale, ignored build outputs. |

<details><summary>Historical Git working tree at completion of the Gemini migration</summary>

Branch `main`, HEAD `efb16bc`. The index is empty of staged changes. Relative to HEAD, 47 tracked files are modified, eight tracked files are deleted and 27 files are untracked.

```text
## main...origin/main
 M .gitignore
 D Dump.txt
 M README.md
 M backend/.env.example
 M backend/README.md
 M backend/package-lock.json
 M backend/package.json
 M backend/src/app.ts
 M backend/src/config/cors.ts
 M backend/src/config/env.ts
 M backend/src/controllers/tts.controller.ts
 M backend/src/controllers/voices.controller.ts
 M backend/src/middleware/error.middleware.ts
 M backend/src/middleware/rate-limit.middleware.ts
 D backend/src/providers/tts/google-tts.provider.ts
 M backend/src/providers/tts/index.ts
 D backend/src/repositories/index.ts
 D backend/src/repositories/voice.repository.ts
 M backend/src/routes/index.ts
 M backend/src/routes/tts.routes.ts
 M backend/src/services/tts.service.ts
 M backend/src/services/voice.service.ts
 D backend/src/types/express.d.ts
 M backend/src/types/tts.ts
 M backend/src/types/voice.ts
 M backend/src/utils/error.ts
 M backend/src/validators/tts.validator.ts
 M backend/tests/integration/tts.test.ts
 M backend/tests/setup.ts
 M frontend/README.md
 M frontend/package-lock.json
 M frontend/package.json
 M frontend/src/App.tsx
 M frontend/src/api/client.ts
 M frontend/src/components/layout/AboutDrawer.tsx
 M frontend/src/components/tts/AudioPlayer.tsx
 M frontend/src/components/tts/LanguageSelector.tsx
 M frontend/src/components/tts/VoiceControls.tsx
 M frontend/src/components/tts/VoiceSelector.tsx
 D frontend/src/context/SpeechContext.ts
 D frontend/src/context/SpeechProvider.tsx
 M frontend/src/hooks/useSpeech.ts
 D frontend/src/hooks/useSpeechContext.ts
 M frontend/src/main.tsx
 M frontend/src/pages/HomePage.tsx
 M frontend/src/pages/PrivacyPolicyPage.tsx
 M frontend/src/pages/TermsOfServicePage.tsx
 M frontend/src/services/api.ts
 M frontend/src/services/speech.service.ts
 M frontend/src/types/speech.types.ts
 M frontend/src/types/voice.types.ts
 M frontend/src/utils/formatFileName.ts
 M frontend/src/utils/getErrorMessage.ts
 M frontend/tsconfig.app.json
 M frontend/tsconfig.node.json
?? PRODUCTION_AUDIT.md
?? backend/eslint.config.js
?? backend/src/middleware/tts-admission.middleware.ts
?? backend/src/providers/tts/audio.ts
?? backend/src/providers/tts/gemini-request.ts
?? backend/src/providers/tts/gemini-transport.ts
?? backend/src/providers/tts/gemini-tts.provider.ts
?? backend/src/providers/tts/voice-profile.ts
?? backend/src/usage/budget.ts
?? backend/src/usage/client.ts
?? backend/src/usage/redis-budget.ts
?? backend/tests/browser/smoke.mjs
?? backend/tests/fixtures/speech.ts
?? backend/tests/integration/http.test.ts
?? backend/tests/integration/provider.test.ts
?? backend/tests/integration/rate-limit.test.ts
?? backend/tests/integration/redis-failure.test.ts
?? backend/tests/integration/tts-admission.test.ts
?? backend/tests/live/local-redis.mjs
?? backend/tests/live/redis.mjs
?? backend/tests/unit/audio.test.ts
?? backend/tests/unit/usage.test.ts
?? backend/tsconfig.check.json
?? frontend/.env.example
?? frontend/src/utils/languages.ts
?? frontend/tests/speech.test.mjs
?? frontend/vercel.json
```

</details>

## Historical audit evidence

The following dated records cover the retired Cloud TTS architecture and earlier Upstash checks. The release gates above govern the Gemini migration.

## Production ACL verification, 30 December 2026

**The existing restricted REST token passed hosted Upstash authentication, permissions, isolation and limiter compatibility checks. This result predates the Gemini migration.** The live `ACL GETUSER voiceflow-production` inspection confirmed an enabled, password-protected user with no additional selectors. Its sole key rule is `~voiceflow:tts:v1:production` and its command rule is `-@all +eval +time +get +set`. The runtime checks below used the restricted token itself.

| Check | Hosted result | Evidence |
| --- | --- | --- |
| Authentication | **PASS** | Git confirmed the temporary file was ignored and untracked before it was read. Upstash accepted its existing value as a REST bearer without conversion. |
| Scripting and time | **PASS** | `EVAL` returned `1` on the production key and `TIME` returned a valid server timestamp. |
| Read | **PASS** | A direct `GET` on the allowed ledger succeeded. A separate presence-only check found the key absent. |
| Write | **PASS** | With explicit approval, an atomic Lua probe confirmed the key was absent. The restricted token's `SET … XX PX 86400000` was authorized and returned nil because `XX` requires an existing key. A second `GET` inside the same script confirmed the key remained absent. No data or expiry changed. |
| Key isolation | **PASS** | Upstash rejected a `GET` on a unique unrelated test key as a permissions violation. |
| Command isolation | **PASS** | Upstash rejected `PTTL` on the allowed production key as a permissions violation. |
| Rate-limiter compatibility | **PASS** | The compiled `RedisUsageStore` and production REST client ran the source-matched Lua on the production key. It returned a valid capacity decision and rejected an oversized reservation with a positive retry time. The approved probe verified write permission without consuming production allowance. Successful reservations and expiry were verified on 28 December with a development token and isolated hosted keys. |

The earlier local exercise used a disposable Redis 7 container with identical ACL rules and a synthetic password. The hosted checks used the existing token in short-lived processes, left the production ledger untouched and made zero Google TTS requests. The ignored verification file was removed after the checks. The production credential and its ACL were unchanged.

The operator reported `WRONGPASS` and an invalid authorization header during manual PowerShell entry. The same credential worked when loaded directly from the file into a bearer header. The earlier header error is consistent with input or header construction problems. The precise value sent during the failed attempt is unknown. The operator confirmed the credential was provided privately for authorized testing and the screenshot was manually redacted. The earlier public-exposure assumption was unsupported.

## VF07 follow-up, 28 December 2026

**Hosted Upstash Redis enforcement is verified. VF07 remains open.** The operator's terminal run confirmed shared request and byte limits, both per-IP limits and key expiry on the configured database. The later 30 December check established least-privilege production credential compatibility. The migration gates above supersede the former Cloud billing acceptance criteria. VF08 remains a separate publication blocker.

On 27 December, the read-only `default_ro` credential returned `NOPERM` for `EVAL`. All four attempted requests failed closed with HTTP 503 and zero syntheses. The operator replaced that credential with a read/write REST token and reported the successful checks below on 28 December.

### What now governs a synthesis

After the general API limiter, the route validates and trims the request, checks UTF-8 size and voice controls, resolves the client bucket, and checks the voice/language pair. On a cold catalog it prechecks capacity before fetching voice metadata. Admission then requires one atomic reservation before the Google synthesis method can run. A competing request can consume the last slot during a metadata lookup. An ambiguous provider failure keeps the reservation.

All instances in a stage share `voiceflow:tts:v1:<stage>` on the same Redis primary. The defaults are **5 requests per IP bucket per 900 seconds, 30 per IP bucket per 24 hours, 100 requests and 100,000 UTF-8 input bytes globally per 24 hours**. Windows roll continuously. Redis time drives one Lua script that checks all four limits and commits the timestamp, hashed bucket and input byte count in one expiring write. An idle ledger expires after 24 hours. The general API limiter still allows 100 requests per IP per 15 minutes per instance. Budget denials return JSON 429 with a computed retry time. Redis errors, timeouts or unconfirmed decisions return JSON 503 with a three-second retry. Neither response admits synthesis.

### Verification on the VF07 working tree

| Check | Backend | Frontend |
| --- | --- | --- |
| Baseline before VF07 | 75 tests passed | 12 tests passed |
| `npm ci` | Passed | Passed |
| `npm audit` and `npm audit --omit=dev` | Zero reported vulnerabilities in each run | Zero reported vulnerabilities in each run |
| `npm run type-check`, `npm run lint`, `npm run build` | All passed | All passed |
| `npm test` | 113 passed in 13 files | 14 passed |

**127 tests passed, 40 more than the 87-test baseline.** Backend coverage includes independent app instances, rolling windows, weighted Hindi and Gujarati UTF-8 inputs, IPv4 and IPv6 grouping, trusted ingress selection, namespace separation, production configuration, SDK deadline and permission failures, retry headers, retained reservations and liveness during Redis failure. Two frontend tests exercise the existing JSON Blob handling for 429 and 503.

| Additional exercise | Observed outcome |
| --- | --- |
| Chromium using the real UI and mocked Google SDK | Four locale workflows passed, including synthesis, playback and download. |
| Real local Redis with independent clients and routers | Four concurrent requests at a global cap of two produced two admissions and two 429s. Four three-byte requests against a six-byte cap also produced two admissions and two 429s. The IP short/daily checks passed, positive TTLs were observed, and all three unique keys expired. Six mock syntheses, zero Google RPCs. |
| Hosted Upstash, operator terminal results recorded 28 December | `PING` returned `PONG` and `EVAL` returned `1`. The backend `npm run build` and `npm run test:redis:live -- --confirm-live-redis` both passed. Across two independent Redis clients, the request-count case admitted two and limited two, and the byte-budget case admitted two and limited two. Both TTL checks passed. The short and daily per-IP limits held, and all three isolated keys expired. Six mock syntheses, zero Google RPCs. |
| Google project, read-only checks | Billing is active. Service Usage returned all 11 Cloud TTS quota metrics with no consumer overrides. Effective project limits include 1,000 general requests/minute, 1,000 Neural2 requests/minute and 200 Chirp 3 requests/minute. The Cloud Quotas and Billing Budgets APIs reported disabled for the requesting project. Gemini-specific project limits, applicable billing thresholds, alert delivery and response ownership remain unverified. [Service Usage quota inventory](https://docs.cloud.google.com/service-usage/docs/reference/rest/v1beta1/services.consumerQuotaMetrics/list) · [Cloud TTS quota definitions](https://docs.cloud.google.com/text-to-speech/quotas) |
| Git and build-output review on 27 December | `git diff --check` passed. A local comparison found no configured Redis credential values in the Git diff, 121 tracked or unignored working-tree files, or 134 generated build files. The backend environment file is ignored and untracked. Both manifests' dependency declarations match their lockfiles. |

### VF07 file inventory

These paths are relative to the repository root. “Added” and “updated” refer to the 87-test working tree at the start of VF07. The earlier audit inventory and dependency updates predate this follow-up.

| Change | Files |
| --- | --- |
| Added usage stores and client identity | `backend/src/usage/budget.ts`, `backend/src/usage/client.ts`, `backend/src/usage/redis-budget.ts` |
| Added route admission | `backend/src/middleware/tts-admission.middleware.ts` |
| Updated route, proxy trust, configuration and catalog validation | `backend/src/app.ts`, `backend/src/config/env.ts`, `backend/src/middleware/rate-limit.middleware.ts`, `backend/src/routes/tts.routes.ts`, `backend/src/providers/tts/voice-profile.ts`, `backend/src/providers/tts/google-tts.provider.ts`, `backend/src/services/voice.service.ts` |
| Added automated and opt-in tests | `backend/tests/integration/tts-admission.test.ts`, `backend/tests/integration/redis-failure.test.ts`, `backend/tests/unit/usage.test.ts`, `backend/tests/live/redis.mjs`, `backend/tests/live/local-redis.mjs` |
| Updated test scripts, existing suites and fixtures | `backend/package.json`, `backend/tests/setup.ts`, `backend/tests/browser/smoke.mjs`, `backend/tests/integration/http.test.ts`, `backend/tests/integration/rate-limit.test.ts`, `backend/tests/integration/tts.test.ts`, `frontend/tests/speech.test.mjs` |
| Updated configuration example and documentation | `backend/.env.example`, `backend/README.md`, `README.md`, `PRODUCTION_AUDIT.md` |

Usage budgets limit requests and input volume. Voice pricing, other project traffic and alert delays prevent treating them as a monetary ceiling. The package checks and local regressions above were run on 27 December. The 28 December update records the operator's hosted results. [Verification commands](README.md#verification) · [Current release checks](README.md#manual-vercel-configuration)

## A. Executive summary

The core workflow passed in headless Chrome with the production frontend, a separate Express origin and a simulated Google SDK. Chrome decoded, played and downloaded a valid synthetic MP3 in four language workflows. Both local production builds, both type checks and both linters passed. Automated coverage grew from 20 backend tests to 75 backend and 12 frontend tests. The browser suite is additional.

The original audit identified **22 issues**, fixed **20**, and left **two P1 issues open**. Shared admission and expiry passed on hosted Upstash. VF07 remains open for production configuration and acceptance. At the time of the 25 December audit, the legal pages contained placeholders and the Cloud TTS project, speech quality and hosting behavior awaited verification. The current VF08 section records the replacement wording and open publication gates. The original 25 December file inventory and test/build results are preserved in sections D–F.

## B. Architecture assessment

| Flow | Implementation and assessment |
| --- | --- |
| Discover | The home page requests `GET /api/voices` through the same Axios client used for synthesis. Express applies Helmet, origin checks and rate limiting. The voice controller and service read the catalog from one Google provider. A five-minute per-instance cache coalesces in-flight refreshes and leaves failed refreshes retryable. |
| Configure | The page derives sorted language names from original locale codes, filters the voice list, and clears the previous selection on language change. Catalog metadata drives control availability and the byte counter. `useSpeech` owns the draft, pending request, errors and current audio. |
| Synthesize | `POST /api/tts` validates the request, checks voice compatibility and reserves shared usage before invoking synthesis. The provider builds the family-specific SDK request and returns MP3 bytes. The controller adds content type, disposition and cache headers. |
| Play and download | Axios receives a Blob. The client checks MIME, size and the opening MP3 marker. The audio element decodes the Blob URL. The player and download button reuse it. Replacing the result or leaving the page releases the URL. |
| Operate | `src/app.ts` exports Express for hosting. `src/server.ts` supplies the local listener and shutdown handlers. Redis holds expiring usage metadata. Text and audio are processed in memory. Google calls and CORS configuration stay on the backend. |

The two independently locked packages fit the product. The adapter boundary allowed end-to-end testing with only the Google SDK substituted. Static traversal of relative TypeScript imports found zero cycles across 30 frontend and 37 backend source modules. The repository contains separate MIT license files. The original READMEs described route scaffolding although the baseline already contained a real Google provider. The original provider interface for a storage repository had no implementation or callers. Unreferenced starter artwork remains outside the executed module graph.

## C. Issues identified

Locations refer to the audited working tree. For deleted files, locations refer to the baseline. Each ID groups symptoms with the same cause and remedy.

| ID | Severity | Category | File/line | Issue | Resolution and verification | Status |
| --- | --- | --- | --- | --- | --- | --- |
| VF01 | P1 | CORS | `backend/src/config/cors.ts:5` | A fixed localhost allowlist ignored the configured production origin. | Validate the origin at startup, allow the exact match, return safe 403s and limit allowed methods. Supertest preflight and cross-origin Chrome runs passed. | Fixed |
| VF02 | P1 | HTTP client | `frontend/src/services/api.ts:3` | GET and POST used different transports and defaults. Unconfigured synthesis could go to the frontend host at the wrong path. | One Axios base, explicit deployment examples and bounded requests. Client tests and the two-origin smoke passed. | Fixed |
| VF03 | P1 | Voice catalog | `backend/src/providers/tts/google-tts.provider.ts:52` | Only the first language survived discovery. Arbitrary voice/language combinations could enter synthesis. | Expand and deduplicate valid pairs, normalize gender, filter multispeaker entries, check membership before synthesis. Mocked multilingual, invalid-pair and list tests passed. | Fixed |
| VF04 | P1 | Input limits | `backend/src/providers/tts/google-tts.provider.ts:81` | The single character-count ceiling admitted over-budget Unicode and Gemini text. | Enforce per-family UTF-8 limits before any catalog or synthesis call and show the byte budget to the user. Hindi and Gujarati boundary tests passed. | Fixed |
| VF05 | P1 | Runtime identity | `backend/src/config/env.ts:4`, `backend/src/providers/tts/google-tts.provider.ts:9` | The SDK ignored the application's project setting. Production identity configuration was undocumented and startup validation was coupled to the listener. | Validate config when importing the app, pass the project ID, support ADC and a paired service-account credential, and fail with field names only. Environment tests and production-mode bootstrap passed. Hosted identity acceptance remains external. | Fixed in code |
| VF06 | P1 | Voice controls | `backend/src/providers/tts/voice-profile.ts:36`, `frontend/src/components/tts/VoiceControls.tsx:1` | Chirp speed was dropped, unavailable sliders appeared active, and a neutral pitch ratio was sent as +1 semitone. Tiny positive gain values could exceed Google's dB range. | Advertise family capabilities, reset incompatible state, reject non-neutral unsupported settings, convert ratios and clamp gain. SDK payload tests and Chrome control checks passed. | Fixed |
| VF07 | P1 | Public API cost | `backend/src/middleware/tts-admission.middleware.ts`, `backend/src/usage/redis-budget.ts` | Anonymous synthesis consumes a shared provider budget. | Hosted enforcement and the restricted production credential passed. Vercel Production secret binding, ingress/client-IP behavior and Google quota and billing safeguards await acceptance. | Open, production Redis credential verified |
| VF08 | P1 | Publication | `frontend/src/pages/PrivacyPolicyPage.tsx:69`, `frontend/src/pages/TermsOfServicePage.tsx:64` | The pages contained template instructions and placeholder contacts on 25 December. | Both routes rendered and deep-linked. On 31 December the operator details and draft replacements were completed. Final wording and hosted verification remain open. | Open |
| VF09 | P2 | Provider usage | `frontend/src/App.tsx:1`, `backend/src/providers/tts/google-tts.provider.ts:37` | An app-wide debugging fetch duplicated the workspace request. Two clients and uncached catalog requests increased upstream work. | Removed the debug fetch and console dump, shared one lazy SDK client and cached/coalesced catalog reads. Cache hit, expiry and recovery tests passed. | Fixed |
| VF10 | P2 | HTTP safety | `backend/src/app.ts:11`, `backend/src/middleware/error.middleware.ts:4` | Parsing preceded limiting, 1 MB bodies exceeded the product's needs, parser errors became 500s and raw errors were logged. | Applied API limiting earlier, reduced parser limits, classified parser failures and limited logs to safe fields. Verified 400, 403, 404, 413 and JSON responses. | Fixed |
| VF11 | P2 | Upstream failures | `backend/src/providers/tts/google-tts.provider.ts:16` | SDK retries/deadlines and a generic 500 could obscure quota, permission, timeout and provider failures. | Set explicit deadlines and disabled SDK retries on these calls. Tests assert safe mappings for seven provider codes. | Fixed |
| VF12 | P2 | Audio transport | `backend/src/providers/tts/google-tts.provider.ts:103`, `frontend/src/services/speech.service.ts:5` | Empty buffers were truthy, base64 strings were interpreted as text, and non-MP3 or oversized payloads could look successful. | Decode both SDK representations, validate size and MP3 markers, guard the buffered transport ceiling and surface decoder failures. Boundary tests and byte-for-byte browser downloads passed. | Fixed |
| VF13 | P2 | Request lifecycle | `frontend/src/hooks/useSpeech.ts:17` | Repeated generation leaked object URLs. React state alone left a duplicate-submission window. | A synchronous in-flight guard, abort controller and URL ownership cover retries, replacement and unmount. Chrome verified one SDK call on a double click and URL revocation. | Fixed |
| VF14 | P2 | Failure recovery | `frontend/src/utils/getErrorMessage.ts:3`, `frontend/src/pages/HomePage.tsx:64` | Blob-form server errors were hidden behind one generic message. A catalog failure left no retry action. | Decode JSON Blob errors, explain network and timeout failures, add catalog retry and ignore aborted requests. Injected catalog and synthesis failures recovered in Chrome. | Fixed |
| VF15 | P2 | Localization | `frontend/src/utils/languages.ts:3`, `frontend/src/pages/HomePage.tsx:126` | Splitting locale names on a hyphen could throw on scripts. Whitespace counts misrepresented unspaced languages and estimated duration ignored rate. | Use full-locale display names, filter malformed metadata, use word segmentation, count code points and scale the estimate by rate. Locale and segmentation tests passed. | Fixed |
| VF16 | P2 | Static hosting | `frontend/vercel.json:3` | Direct legal routes had no static-host fallback. Express headers did not reach frontend assets. | Added two exact SPA rewrites, CSP, MIME and referrer headers. The local browser fixture applied the checked-in headers and rewrites. Vercel Preview is a separate check. | Fixed in configuration |
| VF17 | P2 | Secret hygiene | `.gitignore:29`, `backend/.env.example:1` | Environment suffixes and common credential artifacts lacked ignore coverage. The example used a project-specific ID. | Added ignore patterns, safe placeholders and a frontend environment example. Git ignore and scoped signature checks passed. | Fixed |
| VF18 | P2 | Verification | `backend/package.json:7`, `frontend/package.json:6` | No frontend test suite, backend lint entry or provider-boundary coverage. Original endpoint tests mocked the entire synthesis service. | Added strict checks, backend lint, 67 tests and a two-origin browser suite. All original tests still run. | Fixed |
| VF19 | P2 | Accessibility | `frontend/src/components/layout/AboutDrawer.tsx:39`, `frontend/src/components/tts/AudioPlayer.tsx:29` | The drawer did not restore opener focus. Playback/decode failures could leave no feedback. | Made the hidden drawer inert, restore focus and expose player errors as alerts. Keyboard close/focus, normal playback and seeking passed in Chrome. | Fixed |
| VF20 | P3 | Documentation | `README.md:1`, both package READMEs | Setup guides described stub routes, mismatched endpoints and obsolete state architecture. | Rewrote the guides against the actual entry points, scripts, env names and deployment model. | Fixed |
| VF21 | P3 | Dead scaffolding | `frontend/src/context/SpeechProvider.tsx:1`, `backend/src/repositories/voice.repository.ts:1` at baseline | The root created an unused speech state. Persistence interfaces and an Express augmentation had no consumers. | Removed those unused paths, reused selector types and verified imports, lint and builds. | Fixed |
| VF22 | P3 | Output metadata | `frontend/src/utils/formatFileName.ts:1`, `frontend/src/pages/HomePage.tsx` format row | Every download had a fixed name and the UI advertised 48 kHz although the request did not establish it. | Generate bounded, Unicode-safe MP3 names at synthesis time and display the guaranteed format. Filename tests and four browser downloads passed. | Fixed |

**Severity totals** P0 0, P1 8 (6 fixed, 2 open), P2 11 fixed, P3 3 fixed. Google and Vercel release checks are verification gaps and are tracked in the current release gates above.

## D. Files modified in the 25 December audit

The inventory covers audit-owned working-tree changes. The baseline already contained a deleted, empty `Dump.txt`; its deletion belongs to the pre-existing working tree. No package dependency or lockfile changed.

| File | Reason for modification | Changes made |
| --- | --- | --- |
| `.gitignore` | Credential hygiene | Ignore environment variants, Vercel state and common key files. |
| `backend/.env.example` | Reproducible configuration | List public API URL or server-only project and credential variables with safe examples. |
| `backend/eslint.config.js` | Backend linting | Apply installed ESLint and TypeScript rules. |
| `backend/package.json` | Verification entry points | Expose lint, expanded type checking and browser smoke commands. |
| `backend/README.md` | Package documentation | Replace stale architecture and endpoints with the package entry points and commands. |
| `backend/src/app.ts` | HTTP middleware | Scope proxy trust to Vercel and limit requests before parsing. |
| `backend/src/config/cors.ts` | Production origins | Read the configured origin and return a safe rejection. |
| `backend/src/config/env.ts` | Runtime configuration | Validate origin, port, project and credential pair and redact invalid inputs. |
| `backend/src/controllers/tts.controller.ts` | MP3 response | Reject empty results and apply private, no-store caching. |
| `backend/src/controllers/voices.controller.ts` | Catalog contract | Validate the optional language filter and apply it to the cached catalog. |
| `backend/src/middleware/error.middleware.ts` | Error handling | Preserve client errors and expose sanitized upstream failures. |
| `backend/src/providers/tts/google-tts.provider.ts` | Google integration | Reuse one lazy client, validate the catalog and text, convert settings and decode bounded MP3 bytes. |
| `backend/src/providers/tts/voice-profile.ts` | Voice capabilities | Classify exact Gemini names and expose supported controls and text limits. |
| `backend/src/repositories/index.ts` | Unused persistence abstraction | Remove unused repository interfaces and their barrel. |
| `backend/src/repositories/voice.repository.ts` | Unused persistence abstraction | Remove unused repository interfaces and their barrel. |
| `backend/src/routes/index.ts` | API identity | Register GET /api alongside the original endpoints. |
| `backend/src/services/tts.service.ts` | Provider lifetime | Share a single provider between listing and synthesis. |
| `backend/src/services/voice.service.ts` | Provider lifetime | Share a single provider between listing and synthesis. |
| `backend/src/types/express.d.ts` | Dead type augmentation | Remove unused request ID declaration and import. |
| `backend/src/types/tts.ts` | Binary contract | Require an MP3 buffer and its literal MIME type. |
| `backend/src/types/voice.ts` | API metadata | Describe the per-voice text limit and supported controls. |
| `backend/tests/browser/smoke.mjs` | Browser regression | Exercise a production build and real Express API with a mocked SDK in Chrome. |
| `backend/tests/integration/http.test.ts` | API regression | Cover middleware, routes, bad input and startup configuration. |
| `backend/tests/integration/provider.test.ts` | Provider regression | Cover catalog, SDK payloads, byte limits, audio representations and failure mapping. |
| `backend/tests/integration/rate-limit.test.ts` | Cost guard regression | Verify the synthesis allowance and its 429 response with a mock service. |
| `backend/tests/setup.ts` | Test environment | Supply synthetic project and frontend configuration. |
| `backend/tests/unit/sdk.test.ts` | SDK compatibility | Round-trip modelName and MP3 through the installed v1 protobuf schema. |
| `backend/tsconfig.check.json` | Backend type coverage | Include tests and Vitest config without emitting test artifacts. |
| `frontend/.env.example` | Reproducible configuration | List public API URL or server-only project and credential variables with safe examples. |
| `frontend/package.json` | Verification entry points | Add standalone type-check and built-in Node tests. |
| `frontend/README.md` | Package documentation | Replace stale architecture and endpoints with the package entry points and commands. |
| `frontend/src/api/client.ts` | Catalog transport | Use the shared client, support cancellation, validate rows and deduplicate them. |
| `frontend/src/App.tsx` | Duplicate catalog work | Remove the debugging request and voice dump. |
| `frontend/src/components/layout/AboutDrawer.tsx` | Keyboard navigation | Restore focus to the opener and make the hidden drawer inert. |
| `frontend/src/components/tts/AudioPlayer.tsx` | Audio lifecycle | Use a keyed player, guard invalid durations and report decode/play failures. |
| `frontend/src/components/tts/LanguageSelector.tsx` | Type consistency | Use shared catalog types. |
| `frontend/src/components/tts/VoiceControls.tsx` | Speech compatibility | Disable unavailable settings, explain affected controls and label the volume floor. |
| `frontend/src/components/tts/VoiceSelector.tsx` | Type consistency | Use shared catalog types. |
| `frontend/src/context/SpeechContext.ts` | Unused global state | Remove the unused context wrapper and consumer. |
| `frontend/src/context/SpeechProvider.tsx` | Unused global state | Remove the unused context wrapper and consumer. |
| `frontend/src/hooks/useSpeech.ts` | Synthesis lifecycle | Guard duplicate requests, manage object URLs, display backend errors and reset unsupported settings. |
| `frontend/src/hooks/useSpeechContext.ts` | Unused global state | Remove the unused context wrapper and consumer. |
| `frontend/src/main.tsx` | Root state | Mount the application without a redundant speech provider. |
| `frontend/src/pages/HomePage.tsx` | Workspace integration | Load and retry the catalog, select compatible voices, count text and reflect actual audio metadata. |
| `frontend/src/services/api.ts` | Transport defaults | Use consistent development and production URLs and a deadline. |
| `frontend/src/services/speech.service.ts` | Audio transport | Validate the returned Blob, construct the URL and bind the filename to the submitted text. |
| `frontend/src/types/speech.types.ts` | Download contract | Require a filename for successful generated audio. |
| `frontend/src/types/voice.types.ts` | API metadata | Describe the per-voice text limit and supported controls. |
| `frontend/src/utils/formatFileName.ts` | Downloaded filenames | Preserve Unicode, sanitize separators and avoid reserved names. |
| `frontend/src/utils/getErrorMessage.ts` | Error presentation | Decode JSON Blob errors and classify timeout, network and HTTP failures. |
| `frontend/src/utils/languages.ts` | Language presentation | Use full locale tags and language-aware segmentation. |
| `frontend/tests/speech.test.mjs` | Client regression | Test transport, Blob errors, languages, counts and download names. |
| `frontend/tsconfig.app.json` | Frontend type coverage | Make strict compiler settings explicit. |
| `frontend/tsconfig.node.json` | Frontend type coverage | Make strict compiler settings explicit. |
| `frontend/vercel.json` | Static hosting | Add legal-page rewrites and frontend security headers. |
| `PRODUCTION_AUDIT.md` | Release evidence | Record findings, verification, release gates and decision. |
| `README.md` | Setup and release | Document architecture, endpoints, configuration, local workflows and Vercel settings. |

## E. Test results from 25 December

| Test suite | Before audit | After audit | Status |
| --- | --- | --- | --- |
| Backend Vitest / Supertest | 20 passed, 0 failed, 0 skipped in 6 files | 75 passed, 0 failed, 0 skipped in 10 files | Passed |
| Frontend Node test runner | No test script or suite | 12 passed, 0 failed, 0 skipped | Passed |
| Total individually reported tests | 20 passed | **87 passed, 0 failed, 0 skipped** | 67 added |
| Browser regression, reported separately | No suite | 1 suite passed, 4 locale workflows | Passed |

The backend additions cover the HTTP boundary, rate limits, SDK substitution and a real protobuf encode/decode round trip. The original 20 tests and their assertions were retained. Frontend tests do not require a separate test framework. No instrumented line or branch coverage percentage was collected.

A repeated browser run exposed a race in the test assertion immediately after clicking a navigation link. The runner now waits for the destination heading and actual URL revocation. The final run exited 0 with both checks enabled.

## F. Build and verification results from 25 December

| Verification | Working directory and command | Result | Status |
| --- | --- | --- | --- |
| Reproducible install | Each package, `npm ci --prefer-offline --no-audit --fund=false` | Frontend installed 202 packages and backend 307 on Windows. Dependency and devDependency maps matched both version-3 lockfiles. | Exit 0 each |
| Frontend lint | `frontend`, `npm run lint` | Passed before and after the changes. | Exit 0 |
| Frontend type check | `frontend`, `npm run type-check` | App and Vite project references passed. Baseline checked types during its build. | Exit 0 |
| Frontend tests | `frontend`, `npm test` | 12 passed. | Exit 0 |
| Frontend production build | `frontend`, `npm run build` | Baseline JS 370.12 kB / 115.00 kB gzip. Final JS 372.22 kB / 115.54 kB gzip. Final CSS 50.23 kB / 9.58 kB gzip. | Exit 0 before and after |
| Backend lint | `backend`, `npm run lint` | Added configuration for already-installed ESLint tooling. The first run identified an unused declaration import, removed with its unused augmentation. | Final exit 0 |
| Backend type check | `backend`, `npm run type-check` | Baseline source passed. Final check also included TypeScript tests and Vitest config. | Exit 0 before and after |
| Backend tests | `backend`, `npm test` | 20 at baseline, 75 on the final source. | Exit 0 before and after |
| Backend production build | `backend`, `npm run build` | Strict NodeNext ESM compilation to `dist/`. | Exit 0 before and after |
| Browser smoke | `backend`, `npm run test:browser` with `PLAYWRIGHT_MODULE` and `CHROMIUM_EXECUTABLE` pointing to the installed Playwright and Chrome | Built a temporary production UI, mounted actual Express routes at another origin, applied checked-in web headers/rewrites and used an SDK test double. | Final exit 0 |
| Dependency advisories | Each package, `npm audit --json` | Zero known advisories across the reported 248 frontend and 357 backend dependencies, before and after. Counts include development and optional dependencies. | Exit 0 each |
| Compiled server | `backend`, Node ESM probe importing `./dist/server.js` | Production-mode health returned 200. SIGTERM reached the installed handler and the server closed. | Exit 0 |
| Development entry points | `backend`, Node with `--import tsx`; `frontend`, Vite `createServer` | Source backend health returned 200. Vite served `/` and transformed `/src/main.tsx` with 200. | Exit 0 each |
| Git, imports and secrets | Repository root, `git status --short --untracked-files=all`, `git diff --check`, relative-import traversal and filename-only signature checks | Reviewed tracked edits and new files. No whitespace errors, import cycles or matched credential signatures in the checked material. | Passed within scope |

The Windows sandbox initially returned `spawn EPERM` for Vitest, Vite, the frontend test runner and a backend install lifecycle subprocess. The initial runs exited 1. Authorized reruns with subprocess access succeeded. Both lockfiles and all dependency version declarations were preserved. The backend clean install emitted a transitive `node-domexception` deprecation warning.

The compiled bootstrap probe below ran from `backend` with synthetic `GOOGLE_CLOUD_PROJECT_ID`, production mode, an HTTPS example origin and `PORT=49581`. It exercises the same compiled listener targeted by `npm start`.

```sh
node --input-type=module -e "await import('./dist/server.js'); const response = await fetch('http://127.0.0.1:49581/api/health'); console.log(response.status, await response.text()); if (response.status !== 200) throw Error('health'); process.emit('SIGTERM');"
```

The two local source-entry probes used an available loopback port and the normal Vite configuration. The backend used `PORT=49583`.

```sh
# backend/
node --import tsx --input-type=module -e "await import('./src/server.ts'); const r = await fetch('http://127.0.0.1:49583/api/health'); console.log(r.status); if (!r.ok) throw Error('health'); process.emit('SIGTERM');"
# frontend/
node --input-type=module -e "import { createServer } from 'vite'; const server = await createServer({ server: { host: '127.0.0.1', port: 49582, strictPort: true } }); try { await server.listen(); for (const path of ['/', '/src/main.tsx']) { const r = await fetch('http://127.0.0.1:49582' + path); console.log(path, r.status); if (!r.ok) throw Error(path); }} finally { await server.close(); }"
```

## G. Integration and requirements verification

| Area | Evidence | Status and remaining gap |
| --- | --- | --- |
| Frontend to backend | Chrome loaded the catalog across origins and submitted text through Axios, Express, validation, controllers and the real provider adapter. | Verified locally up to the SDK boundary. |
| Google Cloud | Compiled against `@google-cloud/text-to-speech@7.1.1`; its actual v1 protobuf preserved modelName and MP3. Tests substituted list/synthesize results and inspected requests. | Mocked RPCs. ADC, production identity, IAM, live inventory, latency, limits and output quality require a target-project check. |
| Gemini | The 30-name exact allowlist identifies documented bare names. A Kore fixture selected `gemini-2.5-flash-tts`, MP3 and the 4,000-byte limit. | SDK schema verified, service mocked. Actual availability depends on the selected project's catalog. Confirm before promising a particular voice or locale. [Gemini guide](https://docs.cloud.google.com/text-to-speech/docs/gemini-tts) |
| Chirp 3 HD | A Hindi Chirp voice sharing the suffix Kore kept its full ID, sent speed, omitted pitch and had no Gemini model. | Payload and UI verified with fixtures. The current synchronous API documents pace control. [Chirp guide](https://docs.cloud.google.com/text-to-speech/docs/chirp3-hd) |
| Standard, WaveNet, Neural2 and other | Each classic family has a tested ordinary voice request with ratio-to-semitone and gain conversion. An unfamiliar single-speaker family gets neutral configuration. Multispeaker records are excluded. | Mocked. Conservative controls for other families can be extended after confirming support. [AudioConfig](https://docs.cloud.google.com/text-to-speech/docs/reference/rest/v1/AudioConfig) |
| English | `en-US`, Standard fixture, pitch edit, injected quota failure, retry and MP3 download. | Browser verified. |
| Hindi | `hi-IN`, Chirp 3 HD fixture and Devanagari text. | Browser transport and selection verified. |
| Gujarati | `gu-IN`, Gemini fixture and Gujarati text. | Browser transport and selection verified. Google lists this locale as Preview for the model. [Gemini languages](https://docs.cloud.google.com/text-to-speech/docs/gemini-tts) |
| Additional language | `de-DE`, Studio fixture using neutral settings. | Browser verified. |
| Playback | Chrome parsed metadata, advanced current time, paused and sought in the synthetic MP3. | Local browser/media pipeline verified. Human assessment of real generated speech is pending. |
| Download | Chrome produced four MP3 downloads. Each downloaded byte sequence matched the SDK fixture. Filename tests covered Unicode, empty and reserved stems. | Verified. |
| Layout, console and navigation | Widths 320, 768 and 1440 had no document-level horizontal overflow. About opened, Escape closed it and focus returned. Direct legal URLs rendered the expected headings. | Chrome only. The runner checked page exceptions and unexpected console warnings/errors, excluding intentional 429/503 resource failures. Physical devices, Safari, Firefox and screen-reader testing were outside the executed matrix. |

### Requirements traceability

The repository inventory contained no formal SRS. Formal SRS acceptance could not be completed. This matrix traces the supplied audit brief and existing product documentation.

| Requirement | Relevant implementation | Verification | Status and gap |
| --- | --- | --- | --- |
| Multilingual input and limits | TextInput, HomePage, Zod validator and Google provider | Boundary, whitespace, word/character, byte and language tests | Verified in local fixtures. |
| Select valid voices and compatible settings | Catalog, voice profile, selectors and controls | SDK request assertions and switching locale in Chrome | Verified locally. Production catalog pending. |
| Generate, recover, preview and download | useSpeech, Axios, Express, Google adapter and audio player | Injected failures, retries, duplicate clicks, URL cleanup and actual file download | Verified with synthetic audio. |
| About, legal routes and responsive dark workspace | App, layout components, legal pages and web rewrites | Keyboard, route and width smoke | Routes verified. Final legal content is open. |
| Public deployment with protected credentials and controlled usage | Backend env, CORS, Helmet and Redis admission | Production schema, fail-closed API tests, hosted enforcement, restricted-token checks and dependency audits | Hosted Redis and restricted-token verification passed. Vercel Production binding, client-IP attribution and Google safeguards remain open. |
