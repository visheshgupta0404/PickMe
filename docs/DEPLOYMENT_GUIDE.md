# PickMe deployment guide

PickMe is packaged for a **single-instance controlled beta**. The room server owns state and writes private atomic snapshots to a persistent volume. Do not run multiple replicas against the same snapshot file. A managed transactional database and a shared Socket.IO adapter are required before horizontal scaling.

## Docker Compose

Install Docker with Compose on the deployment host. From the repository root:

```sh
docker compose config --quiet
docker compose up --build -d --wait
```

Open `http://localhost:8080`. The frontend proxies `/api/` and `/socket.io/` to the room server; the ML service is private to the container network. The named `rooms` volume preserves snapshots on ordinary container recreation. Do not remove this volume while live sessions must survive.

The default web binding is loopback only. For an actual public host, place a TLS reverse proxy in front of port 8080, configure its domain and WebSocket forwarding, and set `CLIENT_ORIGIN=https://your-domain.example` in the Compose environment. Do not expose the ML port publicly. Confirm `/chamber` refresh returns the SPA and both WebSocket and fallback polling connect. No infrastructure or domain is provisioned by these files.

```sh
docker compose logs --tail=100
docker compose stop
docker compose up -d --wait
```

After restarting, reload a participant's tab and verify session recovery, accepted chat and the server round deadline. Keep snapshots backed up with restricted access: they contain chat, private roles, passcode hashes and hashed recovery credentials. Sessions and room data expire six hours after room creation. This retention period should be disclosed to players.

## Separate frontend and backend hosts

Frontend build: `npm ci && npm run lint && npm run build` in `client/`, publish `dist/`, and configure an SPA rewrite to `/index.html`. Set `VITE_SERVER_URL=https://your-room-server.example` **before building**. Without that variable, production uses the frontend's own origin and requires the proxy above. Node.js 24 is the reference build runtime; Tailwind 4 requires modern browsers.

Backend: run `npm ci --omit=dev && npm start` in `server/`. Configure:

| Variable | Purpose |
| --- | --- |
| `NODE_ENV=production` | Enable deployment configuration checks |
| `PORT` | Provider-assigned listening port |
| `HOST=0.0.0.0` | Container or host binding |
| `CLIENT_ORIGIN` | Comma-separated exact frontend origins; no wildcard |
| `ROOM_STORE_PATH` | Private path on a persistent disk, required in production |
| `ML_SERVICE_URL` | Private ML service address |
| `ACTOR_API_URL` | Optional OpenAI-compatible chat-completions endpoint |
| `ACTOR_MODEL` | Provider-specific model ID |
| `ACTOR_API_KEY` | Optional server-only provider credential |

ML: run `pip install -r requirements.txt` then `python -m uvicorn src.server:app --host 0.0.0.0 --port 8000` in `ml_service/`. Its address should be reachable by the backend only. If the service is unavailable, the game identifies scores as a rule fallback. `/health` reports whether trained coefficients are loaded; it does not certify predictive quality.

The browser uses server-issued room tokens in per-tab session storage to recover after refresh. Tokens are never broadcast with room state. Legacy unauthenticated REST create/join/message/pick/next-round paths return HTTP 410. Authenticated state reads require `Authorization: Bearer <room-session-token>`. Gameplay mutations use the Socket.IO request/ack protocol.

## Actor configuration and privacy

Without both `ACTOR_API_URL` and `ACTOR_MODEL`, dialogue is explicitly scripted. With them, the server sends only bounded recent dialogue and the selected bot's own private role to the chosen provider, with an eight-second deadline and a 180-token output request. Errors return labeled scripted fallback. The adapter is tested against a mock provider; real-model persona consistency, prompt-injection resistance, moderation and cost need operator evaluation. A local compatible endpoint can avoid external transmission, subject to its actual network configuration.

Explain the provider and data handling before inviting real players. Do not treat a synthetic game suspicion score as evidence about a real person's honesty. The current 21/9 curated training/holdout split is not an independently validated human/AI detector.

## Release checks

```sh
npm ci --prefix server
npm test --prefix server
npm audit --prefix server --audit-level=moderate
npm ci --prefix client
npm run lint --prefix client
npm run build --prefix client
npm audit --prefix client --audit-level=moderate
python -m unittest discover -s ml_service/tests -v
python ml_service/test_ml_service.py
```

GitHub Actions runs these checks plus Docker builds and container smoke tests. Check the workflow result for the actual commit being deployed. The local repair environment has no Docker executable, so local container execution cannot be claimed; the workflow provides the reproducible container gate.

Before public release, complete real-group and mobile accessibility playtests, exercise unreliable networks behind the actual TLS proxy, evaluate the configured model, and perform host-level load and abuse testing. Current limits (100 rooms, 3–8 seats, 2,000-character messages, 80 recent and 160 archived messages, one bot pipeline per room) bound work; they are not a capacity guarantee. Atomic synchronous snapshots are appropriate for a small single-process beta and need replacement for higher write throughput.
