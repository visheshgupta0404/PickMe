# PickMe

**A multiplayer social deduction game with conversational AI suspects.**

**Play the public beta:** [pickme-sand.vercel.app](https://pickme-sand.vercel.app). Hosted on Vercel + free Render services with Neon persistence. Room/chat, live AI/ML and refresh recovery were verified; free-tier cold starts and remaining playtest gates are documented in [hosting status](docs/DEPLOYMENT_STATUS.md).

Real humans and exactly one hidden AI share an anonymous interrogation room. Players investigate statements and identify the AI before their strikes run out. At launch everyone receives fresh anonymous IDs, names and avatars; role and model-source data remain private until the result.

## Gameplay and scope

The current public product direction is **AI Infiltrator**: a host creates a room and friends fill the human seats; one seat is reserved for the hidden AI. A four-seat match needs three connected humans before starting. All configurations use one room engine. Solo and All-Human are retired from the public UI; they are not separate backends. New matches do not fill missing friends with extra bots.

- Correct pick: immediate victory and efficiency scoring.
- Wrong pick: target is cleared, removed from the suspect pool, and one strike is lost.
- Zero strikes: defeat and the Hidden One is revealed.

The original branding tagline is “Pick the human. Trust no one.” The current gameplay objective is to find the hidden AI infiltrator.

## Current implementation and limitations

| Component | Existing code | What remains |
| --- | --- | --- |
| Room engine | Multiplayer chat, state transitions, rounds, picks and strikes | Current public scope differs from older three-mode specifications. |
| Actor | Optional bounded OpenAI-compatible LLM adapter, with labeled scripted personas when unconfigured or unavailable | Configure a provider and evaluate live dialogue, consistency and injection resistance. |
| Detective | Eight features, Logistic Regression trained on 21 statements and a separate 9-statement holdout | Larger participant/session-group evaluation; tiny curated holdout is not real-player validation. |
| Round pressure | Timer, minimum-word metadata and question progression | Minimum words do not block current chat; no actual CSP solver demonstrated. |
| Suspicion display | Observable-input scoring, equal initial scores, labeled ML/rule sources | Scores remain experimental and uncalibrated for real players. |

Actor and Detective are separate components, **not a trained GAN**. Candidate elimination is not a completed BFS or A* implementation. The classifier's curated labels describe innocent/infiltrator statement styles, not validated human/AI authorship. Scores are clues, not proof of hidden identity. Older accuracy percentages, completion percentages and test totals are historical. See the release audit for current verification.

## Deployment status

The server now issues private room recovery credentials, validates membership and host authority, owns round deadlines, and supports atomic snapshots on a persistent single-instance volume. Room data expires after six hours. Unsafe legacy REST mutations are disabled. Chat, room sizes, message history and bot work are bounded. Refresh restores accepted shared state; disconnected clients never invent offline multiplayer outcomes.

Use the [deployment guide](docs/DEPLOYMENT_GUIDE.md) and [release audit](docs/agent_workspace/RELEASE_AUDIT.md). Docker Compose packages the frontend, room server and private ML service. This is a candidate for a controlled beta, not a claim of proven commercial scale or completed syllabus implementation. Live model evaluation, external load testing and real-group/mobile playtests remain release gates.

## Public multiplayer rollout

See [PUBLIC_LAUNCH.md](docs/PUBLIC_LAUNCH.md) for Vercel + Render + Neon + Groq setup, operator controls, player safety, load checks and launch gates. The actor keeps consistent character memory, varies conversational responses and has bounded provider work. Public matches can require live dialogue rather than silently falling back. Postgres persistence supports free-host restart recovery while enforcing one engine. These are launch improvements, not proof of human-indistinguishable dialogue or unlimited free hosting.

## Historical AI syllabus alignment

Implement selected topics deeply and explain the rest honestly. Your instructor's rubric determines compulsory coverage.

| Unit | Recommended treatment |
| --- | --- |
| 1. Introduction to AI | Terminology, evolution, applications, AI versus deterministic software and a Turing inspired interaction. |
| 2. Search and problem solving | Add a finite investigation benchmark comparing BFS, uniform cost search and A*, with explicit costs and admissible heuristics. |
| 3. Planning and CSP | Add action preconditions/effects and question scheduling through backtracking, MRV and forward checking. |
| 4. Knowledge representation and reasoning | Add structured claims, contradiction rules and inference traces linked to source messages. |
| 5. Agents and expert systems | Document PEAS; demonstrate persona memory and a knowledge base with inference and explanations. |
| 6. Generative AI | Integrate a pretrained text model using persona prompts, bounded history and scripted fallback. |
| 7. Autoencoders VAEs and GANs | Theory or optional separate experiments; image/video generation is outside the core game. |
| 8. Transformers | Explain attention, architecture, pretraining and fine tuning for the selected model; API inference is not training. |
| 9. LLMs and responsible AI | Prompt engineering, privacy, bias, injection tests and fair evaluation; local models and LangChain are optional. |

The [full syllabus guide](docs/learning/07_SYLLABUS_ALIGNMENT_AND_IMPLEMENTATION.md) explains implementation steps, PEAS, evaluation and viva evidence. Its initial audit is historical: the release repair adds the LLM adapter and disjoint holdout; formal search, CSP and symbolic reasoning remain proposals.

## Architecture

```text
React + Vite client
       | REST / Socket.IO
Node.js + Express room engine
       |-- Actor: optional LLM adapter with scripted fallback
       |-- Detective: FastAPI + feature extraction + logistic scoring
       |-- Proposed evidence rules, CSP and investigation planner
```

The server owns private roles and game outcomes. Detective predictions use observable evidence and do not receive private roles. Use consented data and document provenance and retention when collecting player chat. The Actor receives only its own role and bounded room dialogue; a configured external provider receives that dialogue.

## Run locally

Neon Postgres is configured through `neon.ts`. The linked production project is `fancy-smoke-29729196`; local `.neon` and `.env.local` stay ignored. After `neon login`, run `neon deploy` to reconcile Postgres and pull credentials. The backend loads its own `.env`, then root `.env.local`/`.env`, without overwriting injected variables. Room storage and backups prefer `DATABASE_URL_UNPOOLED` because the engine owns a session advisory lock. Database credentials never belong in Vite variables.

From the root, `npm run build` builds the frontend, `npm start` starts the backend, and `npm run test:neon` starts isolated test backends against a temporary Neon schema, checks multiplayer chat and restart recovery, then removes that schema. Install dependencies with `npm ci`, `npm ci --prefix server`, and `npm ci --prefix client` first. The smoke test requires permission to create/drop its own schema and does not modify production room snapshots.

Use Node.js 24 and Python 3.12 or newer supported by the dependency wheels. From the repository root, use separate terminals:

```powershell
# Frontend
cd client
npm ci
npm run dev
```

```powershell
# Backend
cd server
npm ci
npm run dev
```

```powershell
# Detective service, from repository root
python -m pip install -r ml_service/requirements.txt
python -m uvicorn ml_service.src.server:app --host 127.0.0.1 --port 8000
```

Backend default: port 5000. Detective service: port 8000. Open the URL printed by Vite. No LLM API key is required for scripted dialogue. Copy `server/.env.example` to `server/.env` to enable persistent development rooms; keep credentials out of Git.

```powershell
npm test --prefix server
npm run lint --prefix client
npm run build --prefix client
python -m unittest discover -s ml_service/tests -v
```

## Documentation

- [Project pitch and synopsis](PickMe_Synopsis.docx)
- [Full syllabus mapping and implementation guide](docs/learning/07_SYLLABUS_ALIGNMENT_AND_IMPLEMENTATION.md)
- [Current product direction](docs/agent_workspace/PRODUCT_DIRECTION.md)
- [System blueprint](docs/agent_workspace/SYSTEM_BLUEPRINT.md)
- [Workflow and progress](docs/agent_workspace/WORKFLOW_AND_PROGRESS.md)
- [Component inventory](docs/agent_workspace/COMPONENT_INVENTORY.md)
- [QA and verification](docs/agent_workspace/QA_AND_VERIFICATION.md)
- [Release audit and remaining gates](docs/agent_workspace/RELEASE_AUDIT.md)
- [Game mechanics](docs/learning/02_GAME_MECHANICS.md)
- [Testing guide](docs/learning/05_HOW_TO_RUN_AND_TEST.md)

Older documents contain historical mode descriptions and model claims. The syllabus guide records the current code audit and proposed academic scope.
