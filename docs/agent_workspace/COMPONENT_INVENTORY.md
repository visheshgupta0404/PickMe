# COMPONENT_INVENTORY.md — Codebase & Module Directory

## Technical verification additions — 15 October 2026

- `server/tests/resilience.test.js`: host/reconnect, session replacement, identity/typing and concurrent pick regressions.
- `server/tests/ml-timeout.test.js`: a stalled scoring response cannot hang chat.
- `server/tests/storage-failure.test.js`: file-store failure blocks readiness/writes.
- `server/tests/release.test.js`: offline backup/restore/session/chat drill.
- `server/scripts/restore-file.js`: checksum-verified exclusive offline file restore.
- `server/scripts/check-health.js`: on-demand readiness probe; no scheduled infrastructure.
- `client/src/utils/matchResults.js` and its test: actual pick accuracy.
- `docs/TECHNICAL_PLAYTEST_CHECK.md`: current local verification evidence and remaining external gates.

## UI refinement — 15 October 2026

- `client/src/ui.css`: shared theme surfaces, navigation, buttons and responsive Home styles.
- `client/src/components/RouteExperience.jsx`: route focus/titles, membership/stage checks, existing-room protection and 404 recovery.
- `client/src/hooks/useDialogFocus.js`: keyboard focus, Escape and scroll handling for pick confirmation.
- `Navbar.jsx` and `HomePage.jsx`: direct create/join navigation, mobile menu, session return links and labelled game preview.

This document tracks all files, UI components, backend services, ML scripts, and data assets in the PickMe repository.

## End-term presentation

- `endterm content/PICKME_AI_ALGORITHMS_AND_PROJECT_EXPLANATION.md`: faculty-facing guide to PickMe's implemented algorithms, equations, code map, PEAS analysis, limitations, demo flow and viva answers.

---

## 📁 Workspace Directory Structure

```
PickMe/
├── README.md                              # Main landing page & index
├── AGENTS.md                              # Operational rules for AI agents
├── pickme_pitch.docx                      # Original concept pitch
├── docs/
│   ├── learning/                          # 📘 USER LEARNING FOLDER
│   │   ├── 01_PROJECT_OVERVIEW.md         # AI Infiltrator product overview
│   │   ├── 02_GAME_MECHANICS.md           # Tiers, CSP formulas, strikes, scoring
│   │   ├── 03_AI_CONCEPTS_EXPLAINED.md    # Sem-5 AI topics (Turing, CSP, GAN, Search)
│   │   ├── 04_TECH_STACK_GUIDE.md         # Full-stack architectural breakdown
│   │   ├── 05_HOW_TO_RUN_AND_TEST.md      # Running, testing & debugging commands
│   │   └── 06_DYNAMIC_FLOW_AND_AVATARS.md # Dynamic UI, avatars & classy names guide
│   │
│   └── agent_workspace/                   # 🤖 AGENT & PROJECT WORKSPACE
│       ├── SYSTEM_BLUEPRINT.md            # Technical specs, API contracts, schemas
│       ├── WORKFLOW_AND_PROGRESS.md       # Live project dashboard, sprint log, blockers
│       ├── COMPONENT_INVENTORY.md         # File & component registry
│       ├── PHASED_BUILD_PLAN.md           # 5-Phase detailed development roadmap
│       └── QA_AND_VERIFICATION.md         # Testing matrices, edge cases & acceptance criteria
│
├── client/                                # 💻 FRONTEND (React 18 + Vite + Tailwind) [PHASE 1 COMPLETE]
│   ├── src/
│   │   ├── components/
│   │   │   ├── AvatarSelector.jsx         # 🎭 Operative avatar carousel (6 profiles)
│   │   │   ├── NameGenerator.jsx          # 🎲 Classy name & alias randomizer
│   │   │   ├── RoomHeader.jsx             # 🛡️ Room ID, status badge & round counter
│   │   │   ├── TimerConstraintBar.jsx     # ⏱️ Dynamic countdown + 15s pulse + min words
│   │   │   ├── StrikeTracker.jsx          # ⚡ Visual strikes with fracture animation
│   │   │   ├── SuspectCard.jsx            # 🔍 Suspect card with live Pick Score gauge
│   │   │   ├── InterrogationChat.jsx      # 💬 Chat feed, tier banners & word validator
│   │   │   ├── PickModal.jsx              # ⚠️ Accusation confirmation dialog
│   │   │   ├── EndGameModal.jsx           # 🏆 Victory/Defeat screen & efficiency metrics
│   │   │   └── InterrogationRoom.jsx      # 🏢 Main interrogation terminal view
│   │   ├── context/
│   │   │   └── GameContext.jsx            # 🧠 Global game state & simulation engine
│   │   ├── data/
│   │   │   ├── avatars.js                 # 🎨 Avatar presets & metadata
│   │   │   ├── names.js                   # 📜 Classy name generation algorithm
│   │   │   └── mockData.js                # 🧪 Mock suspects, tier questions & chat
│   │   ├── App.jsx                        # 🖥️ Root application view
│   │   ├── main.jsx                       # 🚪 Entry point with GameProvider
│   │   └── index.css                      # 🌌 Cyberpunk styles, scrollbars & glow utilities
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── server/                                # ⚙️ BACKEND (Node.js + Express) [PHASE 2]
└── ml_service/                            # 🐍 ML CLASSIFIER (Python + scikit-learn) [PHASE 3]
```


## Academic documentation update — 13 October 2026

- `PickMe_Synopsis.docx`: actual repository pitch, revised for supplied syllabus and honest implementation status; the earlier `pickme_pitch.docx` listing is historical.
- `docs/learning/07_SYLLABUS_ALIGNMENT_AND_IMPLEMENTATION.md`: all nine units, current code audit, proposed algorithms, PEAS, responsible AI, evaluation and viva evidence.
- `README.md`: revised project overview, current scope, limitations, proposed coverage and valid ML launch command.

## Release modules — 14 October 2026

- `server/src/services/sessionService.js`: private bearer issuance, hashing, recovery authorization and revocation.
- `server/src/services/roomStore.js`: versioned atomic single-process room snapshots.
- `server/src/services/validation.js`: room identity/configuration input limits.
- `server/src/socketHandlers.js`: sole live mutation protocol, membership, bounded bot work and server clock.
- `server/tests/release.test.js` and `multiplayer.test.js`: release regressions, restart recovery and four-room isolation.
- `ml_service/tests/test_release.py`: artifact, feature, request and evaluation-split checks.
- `client/eslint.config.js` and `ErrorBoundary.jsx`: undefined-reference checks and recoverable render failures.
- `compose.yaml`, three service Dockerfiles and `client/nginx.conf`: single-instance hosting package.
- `.github/workflows/release-checks.yml`: build/test/audit/container release gate.
- `docs/agent_workspace/RELEASE_AUDIT.md`: initial defects, fixes, observed results and outstanding public-release gates.

## Bundled audio — 14 October 2026

- `Sounds/`: original user WAVs and filename-to-event mapping.
- `client/src/assets/audio/button-hover.wav`: hover/keyboard-focus feedback.
- `client/src/assets/audio/match-start.wav`: confirmed match launch cue.
- `client/src/utils/soundEffects.js`: cached file playback, activation, throttling and shared mute subscriptions alongside synthesized effects.

- `client/src/assets/audio/*.ogg`: eight selected CC0 game-event cues, mapped in `Sounds/README.md`.
- `Sounds/licenses/`: original Kenney license notices.
- `client/tests/audio.test.js`: activation, master mute, synthesis cancellation, voice, duplicate-cue and autoplay-rejection regressions.

## Live typing characters

- `client/src/components/TypingAvatars.jsx`: original inline SVG character variants keyed by player identity, simultaneous typing strip, reduced-motion support.
- `client/src/hooks/useTypingSignal.js`: first-edit signal, 1.2-second refresh throttle, 1.8-second idle stop and blur/unmount cleanup.
- `server/src/socketHandlers.js`: authenticated transient room typing state, server identity and 3.5-second expiry.

## Public-beta delivery additions

- `server/src/services/roomStore.js`: local atomic snapshots or Postgres snapshots with single-engine advisory lock, flush and failure state.
- `server/src/services/botActorService.js`: stable cover memory, conversational contextual fallback (including casual turns and repeat avoidance), bounded live provider, rate/token/day estimates, circuit and aggregate metrics.
- `client/src/components/ChatSafetyControls.jsx`: hide/report and host moderation.
- `client/src/pages/PrivacyPage.jsx`: actual data processing and safety controls.
- `client/vercel.json`, `render.yaml`: separate-host deployment settings.
- `server/scripts/`: isolated load smoke, private backup and synthetic live actor evaluation.
- `server/tests/actor.test.js`, `postgres.test.js`: output controls and real DB CI recovery/lock checks.
- `docs/PUBLIC_LAUNCH.md`: current rollout/runbook and evidence gates.

Deployment preflight: `server/src/services/deploymentConfig.js`, `server/scripts/deployment-check.js` and `server/tests/deployment.test.js` validate public configuration without disclosing secrets. Run `npm run check:deploy -- --render-free` from server.

Neon integration: root `neon.ts` declares Postgres policy; root package scripts build/start the existing apps. `server/src/config/environment.js` loads private backend/root environment files while preserving injected settings. `server/scripts/neon-smoke.js` verifies live Postgres through multiplayer chat and authenticated backend restart using a disposable schema, with cleanup.

Hosted beta: `.vercelignore` excludes backend, private dotenv and nested worktrees from CLI frontend uploads. `render.yaml` disables backend automatic rolling deploys to preserve single-engine ownership. `docs/DEPLOYMENT_STATUS.md` records actual hosts and observed smoke checks.

Hidden AI: `server/src/services/publicIdentity.js` bounds public participant/message fields and resolves private match aliases. `gameEngine.js` gives every match private shuffled question decks and fresh unique callsign aliases. `server/src/data/questionBank.json` contains 80 balanced, non-sensitive prompts. `actorTurn.js` decides whether/when to speak separately from generation. `server/tests/hidden-ai.test.js` checks anonymity, one-AI waiting rules, human picks and turn selection. `docs/HIDDEN_AI_MATCH.md` describes the revised public game.
