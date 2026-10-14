# Hosting status — 14 October 2026

| Resource | Observed status |
| --- | --- |
| Vercel frontend project | Created as `pickme` in the user's Hobby workspace, linked to PickMe/main, root `client`, Vite, Node 24 |
| Assigned frontend domain | `pickme-sand.vercel.app`; assigned and verified, not yet a working deployed game |
| Backend | Render CLI login verified in VISHESH's workspace; no PickMe service provisioned yet |
| Durable database | Neon project `fancy-smoke-29729196`, production branch `br-wandering-darkness-b42ac46d`; deploy and live isolated chat/restart persistence verified |
| Live actor | Groq Qwen configured privately and tested locally; credentials are not in Git |
| Release checks | Workflow 38541118721 passed for 55b59e4, including deployment preflight scenarios |

The Vercel connector could identify the user but could not access the default workspace. Official CLI login succeeded and verified the same Hobby workspace before project creation. No alternate workspace or paid plan was used. The repository is linked, but no working public deployment is claimed.

Vercel production builds now require an HTTPS VITE_SERVER_URL so an unconfigured frontend cannot accidentally launch while pointing sockets at the static host. Set it after Render provisioning. Node backend secrets can be supplied through a Render secret file using DOTENV_CONFIG_PATH. The ML service also supports a strong token file through ML_API_TOKEN_FILE, so deployment automation need not put secret values in process arguments.

Next: provision the free Render backend/ML services using private database/provider settings, wire exact origins and frontend URL, then deploy and run real-host recovery/chat/actor smoke checks. Free hosting limits and uncompleted independent playtests remain in PUBLIC_LAUNCH.md.
