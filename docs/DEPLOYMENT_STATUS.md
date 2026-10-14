# Hosting status — 14 October 2026

**Release classification: controlled beta, not a completed public game.** The initial launch missed role-revealing chat presentation and predictable actor participation. Builds and synthetic socket checks do not establish gameplay quality. Independent real-player sessions, blind dialogue evaluation, mobile/accessibility/unreliable-network checks, sustained free-tier capacity, backup restore, operator moderation/support and reliable release monitoring remain required. Do not describe the project as 100% complete.

Latest verified release: backend `62c6d6e`, Render `dep-db7r7e3bc2fs73874qu0`, live with HTTP readiness 200 after guarded single-owner handoff; frontend `dpl_cgrcCxhTrWe6dTQDM6XwuUrUkKdR`, production READY and promoted. CI `38602015981` passed. Actor prompting, memory and turn-policy improvements are not foundation-model retraining or a demonstrated Turing-test pass. Earlier release records below are historical.

| Resource | Observed status |
| --- | --- |
| Vercel frontend project | Created as `pickme` in the user's Hobby workspace, linked to PickMe/main, root `client`, Vite, Node 24 |
| Assigned frontend domain | `https://pickme-sand.vercel.app`; production deployment READY, browser create/chat/refresh verified |
| Backend | Free Singapore Render service `srv-db7p1rrncjis73f3aps0`, `https://pickme-server-z78k.onrender.com`; live, HTTP health/readiness 200, Postgres storage and required LLM |
| Detective ML | Free Singapore Render service `srv-db7p1javcj2c73ee5h3g`, `https://pickme-ml.onrender.com`; live, trained baseline ready, authenticated inference 200 and unauthenticated request 403 |
| Durable database | Neon project `fancy-smoke-29729196`, production branch `br-wandering-darkness-b42ac46d`; deploy and live isolated chat/restart persistence verified |
| Live actor | Groq Qwen configured privately and tested locally; credentials are not in Git |
| Release checks | Workflow 38589200340 passed for cfe4292, including hidden-AI rules, Postgres recovery/lock, container and load checks |

The Vercel connector could identify the user but could not access the default workspace. Official CLI login succeeded and verified the same Hobby workspace before project creation. No alternate workspace or paid plan was used. Hidden-AI release cfe4292 deployed through Render dep-db7ptujrjlhs73cjmif0 and Vercel dpl_GVhNwmjSjpBUJFwJEJNx6dzv3afU (READY, 14-second build, promoted). Public beta smoke checks passed; broad production-scale readiness remains unproven.

Vercel production builds now require an HTTPS VITE_SERVER_URL so an unconfigured frontend cannot accidentally launch while pointing sockets at the static host. Set it after Render provisioning. Node backend secrets can be supplied through a Render secret file using DOTENV_CONFIG_PATH. The ML service also supports a strong token file through ML_API_TOKEN_FILE, so deployment automation need not put secret values in process arguments.

Public verification: production-origin WebSocket connection, two-player room creation/join/start/chat, LLM bot response with PYTHON_ML_SERVICE scoring, authenticated state and disconnected-session recovery all passed. Browser verification covered create, lobby send and refresh recovery. Actor metrics showed generated=1, fallback=0, providerErrors=0, lastFailure=null, storageHealthy=true. Error-level Render log query returned no entries during this check. Browser QA lobby was left after testing.

The initial Vercel upload included server/.env in private deployment source. Explicit .vercelignore now excludes all dotenv files, backend, ML and nested worktrees; a checked dry run found none of those inputs. The replacement deployment is READY and the earlier deployment dpl_8ZXp9LYchstHJJDHErnVJEqjhvDH was removed. Backend credentials are not Vite variables and publicSource is disabled.

Backend auto-deploy is disabled to preserve the single-engine advisory-lock invariant during Render rolling replacements; operator-coordinated releases are required. ML auto-deploy remains enabled. Remaining gates: free-tier cold starts, an actual Render process replacement/restore drill, independent blind dialogue/fairness, actual-device and sustained public load checks, and operator abuse support. See PUBLIC_LAUNCH.md.

Hidden-AI verification supersedes the original multi-bot game: new matches require real humans in all but one seat, assign fresh match identities, and suppress roles/model source/public host markers. Public tests passed waiting, generic typing, removal-side-channel protection, a real anonymous AI response in 22091ms with trained ML scoring, cooldown, wrong-human strike and correct-AI victory. An initial ML cold-start fallback was observed; after warming, ML scoring passed. Controlled Render ownership handoff restored healthy readiness and existing sessions; older revealing matches closed intentionally. The remaining host recovery gate is an independent backup restore drill, not the observed process replacement itself. Browser automation later timed out, so the final screenshot could not be captured; DOM and public protocol checks are recorded above.
