# PickMe

**An explainable AI assisted social deduction game for Semester 5 Artificial Intelligence.**

Humans and persona bots share an interrogation room. One AI bot is secretly assigned the Hidden One role. Players investigate statements and make an accusation before their strikes run out. The goal is to identify the hidden infiltrator among suspects, not simply identify any bot.

## Gameplay and scope

The current public product direction is **AI Infiltrator**: a host creates a room, friends join, and bots fill remaining seats. All configurations use one room engine. Solo and All-Human are retired from the public UI; they are not separate backends.

- Correct pick: immediate victory and efficiency scoring.
- Wrong pick: target is cleared, removed from the suspect pool, and one strike is lost.
- Zero strikes: defeat and the Hidden One is revealed.

The original branding tagline is “Pick the human. Trust no one.” The current gameplay objective is to find the hidden AI infiltrator.

## Current implementation and limitations

| Component | Existing code | What remains |
| --- | --- | --- |
| Room engine | Multiplayer chat, state transitions, rounds, picks and strikes | Current public scope differs from older three-mode specifications. |
| Actor | Authored persona response pools with randomized delays | Real LLM integration and bounded conversational memory. |
| Detective | Eight extracted features, stored Logistic Regression coefficients and feature flags | Held-out evaluation; current training script predicts on the rows it fits. |
| Round pressure | Timer, minimum-word metadata and question progression | Minimum words do not block current chat; no actual CSP solver demonstrated. |
| Suspicion display | ML integration and fallback paths | Some simulated fallback scores depend on the private role; audit before claiming independent evidence. |

Actor and Detective are separate components, **not a trained GAN**. Candidate elimination is not a completed BFS or A* implementation. The classifier's curated labels describe innocent/infiltrator statement styles, not validated human/AI authorship. Scores are clues, not proof of hidden identity. Older accuracy percentages, completion percentages and test totals are historical; this documentation update does not reverify them.

## AI syllabus alignment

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

The [full syllabus guide](docs/learning/07_SYLLABUS_ALIGNMENT_AND_IMPLEMENTATION.md) explains implementation steps, PEAS, evaluation and viva evidence. These additions are **proposed**, not implemented by this documentation change.

## Architecture

```text
React + Vite client
       | REST / Socket.IO
Node.js + Express room engine
       |-- Actor: scripted personas today; LLM adapter proposed
       |-- Detective: FastAPI + feature extraction + logistic scoring
       |-- Proposed evidence rules, CSP and investigation planner
```

The server owns private roles and game outcomes. Detective predictions should depend only on observable evidence. Remove secret-role-dependent fallback scoring before evaluating fairness. Use consented data and document provenance and retention when collecting player chat.

## Run locally

Install Node.js and Python compatible with the package manifests. From the repository root, use separate terminals:

```powershell
# Frontend
cd client
npm install
npm run dev
```

```powershell
# Backend
cd server
npm install
npm run dev
```

```powershell
# Detective service, from repository root
python -m pip install -r ml_service/requirements.txt
python -m uvicorn ml_service.src.server:app --host 127.0.0.1 --port 8000
```

Backend default: port 5000. Detective service: port 8000. Open the URL printed by Vite. No LLM API key is required for the current scripted actor.

## Documentation

- [Project pitch and synopsis](PickMe_Synopsis.docx)
- [Full syllabus mapping and implementation guide](docs/learning/07_SYLLABUS_ALIGNMENT_AND_IMPLEMENTATION.md)
- [Current product direction](docs/agent_workspace/PRODUCT_DIRECTION.md)
- [System blueprint](docs/agent_workspace/SYSTEM_BLUEPRINT.md)
- [Workflow and progress](docs/agent_workspace/WORKFLOW_AND_PROGRESS.md)
- [Component inventory](docs/agent_workspace/COMPONENT_INVENTORY.md)
- [QA and verification](docs/agent_workspace/QA_AND_VERIFICATION.md)
- [Game mechanics](docs/learning/02_GAME_MECHANICS.md)
- [Testing guide](docs/learning/05_HOW_TO_RUN_AND_TEST.md)

Older documents contain historical mode descriptions and model claims. The syllabus guide records the current code audit and proposed academic scope.
