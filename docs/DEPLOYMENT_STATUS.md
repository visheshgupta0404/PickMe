# Hosting status — 14 October 2026

| Resource | Observed status |
| --- | --- |
| Vercel frontend project | Created as `pickme` in the user's Hobby workspace, linked to PickMe/main, root `client`, Vite, Node 24 |
| Assigned frontend domain | `pickme-sand.vercel.app`; assigned and verified, not yet a working deployed game |
| Backend | Render CLI authorization timed out; a fresh flow needs the operator to be ready |
| Durable database | Neon not yet provisioned; its earlier browser authorization timed out |
| Live actor | Groq Qwen configured privately and tested locally; credentials are not in Git |
| Release checks | Workflow 38541118721 passed for 55b59e4, including deployment preflight scenarios |

The Vercel connector could identify the user but could not access the default workspace. Official CLI login succeeded and verified the same Hobby workspace before project creation. No alternate workspace or paid plan was used. The repository is linked, but no working public deployment is claimed.

Vercel production builds now require an HTTPS VITE_SERVER_URL so an unconfigured frontend cannot accidentally launch while pointing sockets at the static host. Set it after Render provisioning. Node backend secrets can be supplied through a Render secret file using DOTENV_CONFIG_PATH. The ML service also supports a strong token file through ML_API_TOKEN_FILE, so deployment automation need not put secret values in process arguments.

Next: start and complete a fresh Render CLI authorization, sign into Neon when its short-lived browser flow is started, provision one free direct-connection database and the free backend, wire exact origins and frontend URL, then deploy and run real-host recovery/chat/actor smoke checks. Free hosting limits and uncompleted independent playtests remain in PUBLIC_LAUNCH.md.
