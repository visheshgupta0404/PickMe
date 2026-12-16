# PickMe

**Find the AI hiding among humans.** PickMe is a real-time multiplayer social deduction game. Every match has exactly one hidden AI player answering questions through a language model, and everyone else is human. Interrogate the suspects, compare their answers and accuse the infiltrator before your strikes run out.

[Play it live](https://pickme-sand.vercel.app)

![PickMe home page in dark theme](docs/screenshots/home-dark.png)

## How a match works

1. **Host or join a room** with a room code. Everyone gets a fresh anonymous name and avatar, so nobody knows who is who.
2. **Three interrogation cycles:** casual icebreakers, then situational dilemmas, then a final confrontation with follow-up questions.
3. **Accuse a suspect:**
   - Correct pick: your team wins, with points for speed and accuracy.
   - Wrong pick: that player is cleared and you lose a strike.
   - Zero strikes left: you lose and the AI is revealed.
4. An experimental **ML suspicion meter** scores each answer as an extra clue.

## Architecture

| Part | Stack | What it does |
|------|-------|--------------|
| `client/` | React, Vite, Tailwind, Framer Motion | Game UI, lobby, interrogation room, debrief |
| `server/` | Node.js, Express, Socket.IO, PostgreSQL (Neon) | Rooms, real-time chat, game rounds, AI player via an OpenAI-compatible LLM API (Groq) |
| `ml_service/` | Python, FastAPI, scikit-learn | Logistic regression model that scores answers for the suspicion meter |

If no LLM key is set, the AI player falls back to scripted answers, so the game still runs offline.

## Run locally

**With Docker (all three services):**

```bash
docker compose up --build
```

Then open http://localhost:8080.

**Without Docker:**

```bash
npm --prefix client ci && npm --prefix server ci
pip install -r ml_service/requirements.txt

cp server/.env.example server/.env    # add ACTOR_API_KEY for the LLM (optional)
cp client/.env.example client/.env.local

npm --prefix server run dev
npm --prefix client run dev
```

On Windows you can also double-click `Start PickMe.cmd`.

## Tests

```bash
npm --prefix server test
npm --prefix client test
python -m unittest discover -s ml_service/tests
```

CI (`.github/workflows/release-checks.yml`) runs all tests, lint, a build, `npm audit`, and a Docker Compose smoke test.

## Deployment

- Frontend: Vercel (`client/vercel.json`)
- Server and ML service: Render (`render.yaml`)
- Database: Neon Postgres
