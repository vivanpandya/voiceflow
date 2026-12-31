# VoiceFlow API

Express exports `src/app.ts` for Vercel and starts its local listener from `src/server.ts`. On hosted stages the API checks admission to the invited demo before parsing route bodies. The TTS route validates the request, checks a static catalog, reserves capacity and invokes a single Gemini Developer API provider. The service uses Node fetch with a server-only API key in the `x-goog-api-key` header. The model and HTTPS origin are fixed. Requests carry the language instructions and passage in separate text parts, one prebuilt voice and an audio-only response modality. No tools, synthesis retries or alternate model are configured.

## Configuration

| Variable | Use |
| --- | --- |
| `NODE_ENV`, `PORT`, `FRONTEND_URL` | Deployment mode, local port (5000 default) and one browser origin. HTTPS is required in production. |
| `GEMINI_TTS_MODEL` | Only `gemini-3.8-flash-tts` is accepted. |
| `GEMINI_LIVE`, `GEMINI_API_KEY` | Live defaults to false. Only Vercel Production with Redis and the server-side Gemini key may opt in. Keep preview and local keys out of deployment scope. |
| `GEMINI_ALLOWED_COUNTRIES` | Required for hosted access. Set the same reviewed uppercase subset, e.g. `IN`, on the web proxy and API. The compiled list excludes unsupported regions and the EEA, UK and Switzerland. Empty or invalid policies close access. |
| `DEMO_SESSION_KEY` | Private 32 random bytes encoded as 64 lowercase hex characters, shared with the web proxy for this stage. Use separate keys per environment. The API never needs individual invite codes or hashes. |
| `RATE_LIMIT_STORE` | Explicit `memory` for local/tests. Production and hosted Preview require `redis`. |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | HTTPS Redis REST origin and stage-scoped private bearer. No credentials in URL. |

Use [.env.example](.env.example) for first setup. The maintained deployment procedure includes per-environment bindings. [Vercel configuration](../README.md#manual-vercel-configuration)

## Hosted access

Every hosted `/api` handler, including health, validates Vercel’s country and a signed bearer scoped to the paired web origin and deployment stage. A missing, invalid or expired ticket returns 401. A disallowed or missing country returns 403. Unavailable hosting configuration fails closed. Requests carrying only an Origin do not grant access. CORS preflights disclose the allowed methods and headers. On loopback in offline development and tests, the app permits local catalog use. Keep the local listener private.

`POST /api/tts` requires `X-VoiceFlow-Adult: 1` after a participant explicitly acknowledges being at least 18 and accepts the terms. The server rejects a valid speech submission lacking this declaration before Redis or provider access. This records a declaration for the request only. The operator manages invitations and chooses eligible adult reviewers. Preview always keeps the live provider disabled. [Invitation and revocation](../frontend/README.md#inviting-and-removing-a-participant)

## Quota accounting

| Scope | Rolling budget | Reason |
| --- | --- | --- |
| Shared project | 2 attempts per minute, 8 per 24 hours | Leaves headroom under the operator's reported 3 RPM and 10 RPD. |
| Shared project | 8,000 estimated input-token units per minute | Below the operator's 10,000 TPM. Charge the byte length of the complete serialized request, including JSON escaping, voice, instructions and transcript, plus 256 units for framing. This deliberately conservative estimate can reject a request Gemini would accept. |
| Shared project | 16,000 input text bytes per day | Separate UTF-8 volume ceiling. `GEMINI_DAILY_BYTES` can lower it. |
| Client | 2 per 15 minutes, 3 per 24 hours | Fair share of the small daily allocation. `GEMINI_IP_SHORT_MAX` and `GEMINI_IP_DAILY_MAX` can only lower the defaults. |

Token units are an estimate, never actual usage returned by Google's tokenizer. An additional token-count API call would introduce an external dependency, latency and quota uncertainty. Gemini enforces its own limits per project across all keys. Different API keys, additional apps and direct scripts can consume the same quota. Dedicate the project, disable other live consumers, and recheck the dashboard before enabling the flag. Preview and development cannot send live requests. [Gemini rate limits](https://ai.google.dev/gemini-api/docs/rate-limits)

The general per-instance API cap is 100 requests per IP per 15 minutes. A valid TTS request additionally requires one confirmed atomic Redis reservation. The script runs `TIME` and `GET`, then one `SET ... PX` on acceptance. It uses only `voiceflow:tts:v1:production` for live traffic with the existing ACL `~voiceflow:tts:v1:production -@all +eval +time +get +set`. Entries record time, hashed client bucket, bytes and token estimate. Old three-column rows consume full token headroom for their first minute. Drain earlier revisions before enabling the migrated release. Expired entries are pruned on admission and the key expires 24 hours after the last accepted reservation. Rejection leaves the ledger and expiry intact. A timeout or ambiguous result retains any committed reservation. Each upstream attempt counts even when it fails. Keep eviction off and use the same database, key and policy on every live instance.

Direct local connections use the socket peer. Production uses a single Vercel ingress address, normalizes mapped IPv4 and groups native IPv6 at /56. Missing or ambiguous forwarded addresses fail closed. NAT can group different callers. Restrict direct API access as well as the UI. CORS and hashed IP buckets do not authenticate a person. [Vercel headers](https://vercel.com/docs/headers/request-headers)

## Audio and privacy

Successful Gemini responses must contain a complete audio candidate with canonical base64. The decoder validates RIFF sizes, PCM format, sample rate, channel count, data boundaries and metadata padding. It also accepts the documented mono 24 kHz signed 16-bit little-endian Gemini PCM format. Input is bounded to 90 seconds, with a bounded JSON stream and metadata allowance. Pitch uses resampling, with WSOLA time scaling to control duration independently. Gain is linear, with true silence at zero. LAME WebAssembly encodes 24 kHz, mono, 96 kb/s MPEG Layer III in bounded blocks. Slowest speed yields about 2.17 MB at 180 seconds. Processing uses memory, with two active provider jobs per instance. Original container metadata, including a signed C2PA manifest, does not transfer to the MP3 derivative. Treat and label downloads as AI-generated.

The editor and audio converter use memory. VoiceFlow does not archive passages or audio. An admitted live request sends text, language instructions and voice choice to Gemini. Speed, pitch and volume are applied locally on the API. The general 15-minute API throttle uses an IP-derived bucket in process memory. The shared Redis reservation stores only the timestamp, hashed IP bucket, UTF-8 byte count and estimated token cost. Rejected reservations leave its expiry intact. Application failure logs omit bodies, audio and credential values. Keep request headers, payloads, response bodies and invite codes out of host logging and log drains.

Google’s unpaid-service terms cover product improvement and potential human review. Google's 55-day abuse-monitoring retention covers a particular purpose. Hosting and provider logs follow separate policies. Vivan Pandya handles privacy questions at vivan.pandya15@gmail.com. Confirm deployed logging and the rights-request workflow before publication. [Abuse monitoring](https://ai.google.dev/gemini-api/docs/usage-policies) · [Privacy Policy](../frontend/src/pages/PrivacyPolicyPage.tsx) · [Gemini data terms](https://ai.google.dev/gemini-api/terms)

## Verification and troubleshooting

Run both package gate sets and the offline browser and Redis suites from the [repository guide](../README.md#verification). The live Redis command `npm run test:redis:live -- --confirm-live-redis` needs separate approval for short-lived writes, a **test** credential restricted to `voiceflow:tts:v1:test:live:*`, and permission for TTL/existence assertions. The local Docker variant uses no hosted credentials. Historical hosted verification and the migration evidence are recorded in the [production audit](../PRODUCTION_AUDIT.md).

| Response | Check |
| --- | --- |
| 400 / 413 | Valid UTF-8 passage, voice/locale pair, settings, body and byte cap |
| 401 | Open the invited web workspace to obtain a current ticket for this exact stage and origin. |
| 403 | Check the exact CORS origin, Vercel-provided country and explicit adult acknowledgment. |
| 422 | Shorten or revise the passage after a safety block or audio-duration limit |
| 429 | Observe exposed `Retry-After` in seconds. Application windows, other project consumers and Gemini capacity all matter. Never automatically resubmit. |
| 502 | Invalid or incomplete provider data, format or response |
| 503 | Disabled environment, invalid provider credential, unavailable provider or unconfirmed Redis reservation. Check secret bindings privately and health independently. |
| 504 | Upstream deadline is 90 seconds. Use a shorter passage and retry only by choice. |
