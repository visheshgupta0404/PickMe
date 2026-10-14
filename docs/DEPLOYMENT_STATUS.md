# Hosting status — 14 October 2026

| Resource | Observed status |
| --- | --- |
| Vercel frontend project | Created as `pickme` in the user's Hobby workspace, linked to PickMe/main, root `client`, Vite, Node 24 |
| Assigned frontend domain | `https://pickme-sand.vercel.app`; production deployment READY, browser create/chat/refresh verified |
| Backend | Free Singapore Render service `srv-db7p1rrncjis73f3aps0`, `https://pickme-server-z78k.onrender.com`; live, HTTP health/readiness 200, Postgres storage and required LLM |
| Detective ML | Free Singapore Render service `srv-db7p1javcj2c73ee5h3g`, `https://pickme-ml.onrender.com`; live, trained baseline ready, authenticated inference 200 and unauthenticated request 403 |
| Durable database | Neon project `fancy-smoke-29729196`, production branch `br-wandering-darkness-b42ac46d`; deploy and live isolated chat/restart persistence verified |
| Live actor | Groq Qwen configured privately and tested locally; credentials are not in Git |
| Release checks | Workflow 38580128785 passed for 2f5dc45, including Postgres recovery/lock, container and load checks |

The Vercel connector could identify the user but could not access the default workspace. Official CLI login succeeded and verified the same Hobby workspace before project creation. No alternate workspace or paid plan was used. Vercel production deployment `dpl_GdpX7UNWkMNZtzCyzdTKnBnFYdo6` is READY (15-second build), with the stable domain assigned. Render services deployed commit 2f5dc45. Public beta smoke checks passed; broad production-scale readiness remains unproven.

Vercel production builds now require an HTTPS VITE_SERVER_URL so an unconfigured frontend cannot accidentally launch while pointing sockets at the static host. Set it after Render provisioning. Node backend secrets can be supplied through a Render secret file using DOTENV_CONFIG_PATH. The ML service also supports a strong token file through ML_API_TOKEN_FILE, so deployment automation need not put secret values in process arguments.

Public verification: production-origin WebSocket connection, two-player room creation/join/start/chat, LLM bot response with PYTHON_ML_SERVICE scoring, authenticated state and disconnected-session recovery all passed. Browser verification covered create, lobby send and refresh recovery. Actor metrics showed generated=1, fallback=0, providerErrors=0, lastFailure=null, storageHealthy=true. Error-level Render log query returned no entries during this check. Browser QA lobby was left after testing.

The initial Vercel upload included server/.env in private deployment source. Explicit .vercelignore now excludes all dotenv files, backend, ML and nested worktrees; a checked dry run found none of those inputs. The replacement deployment is READY and the earlier deployment dpl_8ZXp9LYchstHJJDHErnVJEqjhvDH was removed. Backend credentials are not Vite variables and publicSource is disabled.

Backend auto-deploy is disabled to preserve the single-engine advisory-lock invariant during Render rolling replacements; operator-coordinated releases are required. ML auto-deploy remains enabled. Remaining gates: free-tier cold starts, an actual Render process replacement/restore drill, independent blind dialogue/fairness, actual-device and sustained public load checks, and operator abuse support. See PUBLIC_LAUNCH.md.
