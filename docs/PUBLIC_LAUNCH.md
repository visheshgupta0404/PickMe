# PickMe public multiplayer launch

This is a single-engine public-beta implementation, not a measured 100% readiness score. Keep one backend replica. Live dialogue quality, hosting reliability and participant-model fairness require observed evidence.

## Free starting stack

- Frontend: Vercel, project root `client`, Vite preset, build `npm run build`, output `dist`. `client/vercel.json` supports room/deep-link refresh. Set `VITE_SERVER_URL` to the Render backend's HTTPS URL and redeploy after changes.
- Room backend: Render Node web service using `render.yaml`, root `server`, build `npm ci`, start `npm start`, health `/api/ready`.
- Persistence: Neon free Postgres. Set `DATABASE_URL` to a **direct** SSL connection URL, not the pooled connection. The engine holds a session advisory lock; simultaneous replicas refuse startup. Stop the old backend before a manual replacement if its lock prevents startup. This entails downtime, not zero-downtime deployment.
- Actor: Groq free API, `ACTOR_API_URL=https://api.groq.com/openai/v1/chat/completions`, `ACTOR_MODEL=qwen/qwen3.8-27b`, `ACTOR_API_KEY` secret. This currently available preview model is a candidate for dialogue evaluation, not a claim to be the best model. Recheck availability in the account before launch. Non-thinking mode is selected for short chat.
- Detective: optional second Render free Docker service, root `ml_service`. Set the same random `ML_API_TOKEN` on backend and ML, and `ML_SERVICE_URL` to its HTTPS URL. All inference routes require that token. `/health` remains public. If unavailable, the frontend labels the rule-based fallback. The classifier remains experimental.

Verified source references on 14 October 2026: [Vercel Vite](https://vercel.com/docs/frameworks/frontend/vite), [Vercel Hobby use](https://vercel.com/docs/plans/hobby), [Render free limits](https://render.com/docs/free), [Render WebSockets](https://render.com/docs/websocket), [Groq free quotas](https://console.groq.com/docs/rate-limits), [Qwen model](https://console.groq.com/docs/model/qwen/qwen3.8-27b), [Neon plans](https://neon.com/docs/introduction/plans).

Free services have quotas and cold starts. Render free cannot preserve local disk changes. Vercel Hobby is for personal non-commercial use. Neon free has usage allowances and limited restore history. Free hosting does not offer an always-on multiplayer guarantee. Upgrade the backend if cold starts or capacity are unacceptable; do not hide them with manufactured availability claims.

## Exact setup order

1. Create Neon and save the direct connection string as a Render secret. Never put it in Vite or Git.
2. Create a free Groq account/key and store it in Render `ACTOR_API_KEY`. Keep the account on its free allowance unless intentionally upgrading.
3. Create the Vercel project from `client` and obtain its stable production URL. Set that exact origin in Render `CLIENT_ORIGIN`. Do not allow all wildcard Vercel previews.
4. Deploy backend and optional ML from the blueprint. Set `ACTOR_REQUIRE_LLM=true` for public matches so an outage/quota failure does not silently replace live dialogue with scripts. Human chat still works, and the actor status message explains failures.
5. Set Vercel `VITE_SERVER_URL`, rebuild, then verify `/api/health`, `/api/ready`, origin enforcement and deep-link reload on the deployed domains.
6. Test two different browsers: create/join, human chat, actor replies, picks, host removal, reports, refresh, disconnected-host rounds and reconnect after backend restart.
7. Run a cold-start test after the Render service idles. Room snapshots survive in Postgres, but interrupted sockets must resume.

## Preflight configuration check

From `server`, run `npm run check:deploy -- --render-free` against the deployment settings. It checks exact HTTPS origins, persistent storage, direct Neon/TLS configuration, required live dialogue, metrics protection and public ML authentication. It prints issue descriptions without secret values. A passing check is not a deployment or credential verification. The local-development settings are expected to fail this public preflight until real hosting values are supplied.

## Operator controls

`ACTOR_MAX_CONCURRENT` (default 4), `ACTOR_REQUESTS_PER_MINUTE` (6), `ACTOR_ESTIMATED_TOKENS_PER_MINUTE` (6000), `ACTOR_REQUESTS_PER_DAY` (200), and `ACTOR_TIMEOUT_MS` (10000) bound actor work. Token accounting is an estimate, not provider billing. Budgets reset on process restart; account-level provider quotas remain authoritative. Three consecutive provider/output failures open a 30-second circuit. Output is capped and exact repeats/private-context phrases are rejected. This is defense in depth, not a guarantee against prompt injection or all abusive outputs.

`GET /api/metrics` requires `Authorization: Bearer METRICS_TOKEN` and returns aggregate counts only, not chats or secrets. `/api/ready` fails on storage loss or missing required actor configuration. A database loss blocks new gameplay and requires an operator restart after connectivity returns. Monitor the platform logs and provider limits; avoid logging credentials or full player conversations.

Chat safety lets players hide messages locally and report to the host. Hosts can review reports and revoke a connected player's access. Removal is not a permanent ban against rejoining with a new identity; passcode-protected rooms and trusted hosts remain useful. There is no global moderation/support team yet. Publish an operator contact and abuse response process before unrestricted public access.

## Backups and retention

Run `npm run backup -- /private/location/rooms-backup.json` from `server`. It reads the DB or local snapshot, creates an exclusive owner-only file and reports a SHA-256 checksum without printing message contents. Backups contain private chats, session hashes and game secrets: encrypt and restrict access, never commit or put them in the frontend.

Test restoration in a separate database: stop its engine, verify the checksum/schema, write the snapshot into `pickme_snapshot.payload` in a transaction, restart and verify recovery. Restore is an operator action, not an automatic destructive script. Adopt a documented retention/deletion schedule for backups and hosting logs. In-game rooms expire after six hours on the running server; expiry does not erase historical backups.

## Verification and open gates

- Local backend regression tests cover identity, access, timers, restart recovery, actor output limits, repeats, role-leak patterns, typed presence and host moderation.
- `npm run test:load` launches an isolated loopback server with 24 clients in six rooms. It checks all broadcast deliveries and acknowledgement p95 under five seconds. It tests lobby chat, not live model concurrency or public infrastructure.
- Postgres CI uses a real Postgres service to test snapshot recovery and second-writer exclusion.
- `npm run test:actor-live -- actor-evaluation.json` makes five synthetic provider requests, one per minute, and saves replies for manual review. It requires a configured key and rejects non-live responses. This is not a Turing-test result.
- Initial live results and grounding corrections are recorded in [AI_DIALOGUE_EVALUATION.md](AI_DIALOGUE_EVALUATION.md); they do not replace independent playtesting.
- Blind playtest gate: at least 20 independent players across several sessions; mix unlabelled human/bot transcript samples for consenting judges, record accuracy/confidence and agreement, compare relevance, continuity, variety, language quality and failure rates. Label samples after judging. Do not claim human indistinguishability from five authored examples.
- Classifier gate: collect consented session-level data; hold out whole participants/sessions; report calibration and language breakdowns. Current tiny authored data must remain advisory.
- Device gate: mobile keyboards, touch, zoom, keyboard navigation, screen reader, reduced motion and unreliable networks on actual devices.
- Hosting gate: real HTTPS URLs, free-tier cold starts, DB restart/restore drill, abusive traffic and sustained actor load under provider quotas.

## Observed public beta deployment — 14 October 2026

Local verification update (15 October 2026): see [Technical playtest check](TECHNICAL_PLAYTEST_CHECK.md). Added `npm run restore:file -- BACKUP SHA256 NEW_STORE_PATH` for exclusive offline file restoration and `npm run check:health -- SERVER_ORIGIN` for an on-demand readiness probe. The former does not restore Postgres, and the latter does not install a recurring monitor. Deployment remains frozen at the user's request; the local changes are not yet hosted.

The live frontend is https://pickme-sand.vercel.app, backend https://pickme-server-z78k.onrender.com, and ML https://pickme-ml.onrender.com. Render services use the free plan in Singapore. Backend secrets are loaded from /etc/secrets/pickme.env through DOTENV_CONFIG_PATH; ML reads its token file. Vercel receives only public VITE_SERVER_URL, with exact backend CORS origin https://pickme-sand.vercel.app.

The Vercel upload boundary is explicit in .vercelignore. Before a CLI upload, inspect vercel deploy --dry --json and ensure no dotenv/private backend/worktree files are included. Do not remove those exclusions. Neon and Vercel local credentials remain outside Git.

Backend auto-deploy is disabled in the live service. Render starts a replacement before stopping the old instance (https://render.com/docs/deploys), which conflicts with the deliberate single-engine session lock. Keep GitHub updated, but coordinate backend releases without overlapping engine owners; automatic rolling backend upgrades are an open engineering gate. Do not bypass the lock or add replicas to force a deployment. ML can roll independently.

Public smoke passed two-player WebSocket chat, a live LLM reply scored by the trained Python baseline, authenticated state/session recovery, and browser create/send/refresh. This is a controlled-beta deployment. Idle cold-start behavior, real Render process replacement, sustained public capacity and independent playtesting still need evidence. Details and deployment IDs are in DEPLOYMENT_STATUS.md.
