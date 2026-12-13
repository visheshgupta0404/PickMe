# WORKFLOW_AND_PROGRESS.md — Project Tracking & Work Log

## 10-Slide Non-Scrollable Light Showcase & Professional Redesign — 17 November 2026

- Converted `/showcase` into a non-scrollable, fixed-viewport 10-slide presentation fitting standard screen resolutions without vertical scrolling.
- Replaced all childish artwork (forest-spirits) with sleek, tactical operative indicators and terminal inspectors.
- Formally linked AI syllabus concepts: Dynamic CSP formulation ($\langle X, D, C \rangle$, linear constraint functions, Fisher-Yates scheduling), Search-space hypothesis pruning ($S \leftarrow S \setminus \{x\}$), Minsky's Frame Theory, and Supervised Logistic Regression.
- Retained the prominent PEAS Multi-Agent table on Slide 4.
- Synchronized the 10-slide PowerPoint presentation `endterm content/PickMe_AI_Syllabus_Presentation.pptx` and the companion guide `endterm content/AI_SYLLABUS_PPT_PRESENTATION_SLIDES.md`.

## PPT Presentation Deck & Syllabus Linkage — 17 November 2026

- Generated 16:9 widescreen PowerPoint presentation `endterm content/PickMe_AI_Syllabus_Presentation.pptx` linking CSE3705 syllabus topics directly to PickMe.
- Emphasized heavily-used topics: Turing Test & Acting Humanly (Unit 1), PEAS Multi-Agent Systems (Unit 5), Dynamic CSPs (Unit 3), State Space & Pruning (Units 2 & 4), Discriminative ML Classifier (Units 6 & 5), and Responsible LLM Prompt Engineering (Units 8 & 9).
- Embedded speaker notes into every slide of the presentation.
- Authored companion presentation guide `endterm content/AI_SYLLABUS_PPT_PRESENTATION_SLIDES.md` with slide-by-slide presenter scripts and defense guidance.

## Interactive faculty showcase — 17 November 2026

### Presentation redesign

- Reworked `/showcase` into a light, game-themed chapter presentation: BRIEF, INTEL, LOADOUT, FLOW, ACTOR, DETECTIVE, PRESSURE, THE PICK and DEBRIEF.
- Embedded actual home/setup interfaces and reused original project avatar artwork. Added an animated workflow with timer, victory and defeat branches, a selectable Actor policy trace, and a round/tier slider.
- Removed manually invented ML example scores. The Detective chapter now explains the actual eight-feature pipeline and inference formula. The pick exercise is explicitly labelled as a prepared local simulation with a fixed AI, not a live multiplayer match.
- Client lint and production build passed. Browser review confirmed the light layout, loaded home preview, chapter navigation and wrong-pick clearing/strike decrement. Additional terminal branches are implemented but were not fully browser-verified during this revision.

- [x] Added the interactive `/showcase` route for the faculty presentation: keyboard slide navigation, full-screen control, system architecture, implemented-versus-theory AI concepts, an interactive statement-pattern score explanation, a single-presenter match walkthrough, and a six-minute demo script.
- [x] Kept the academic claims aligned to the actual implementation: FSM, constraint-based control, Fisher-Yates randomization, NLP feature extraction, Logistic Regression, rule explanations, Actor/Detective separation, and responsible-AI limits.
- [x] Verified the route in the local browser and completed client lint and production build checks. The presentation can be opened at `http://127.0.0.1:5173/showcase` while the client development server is running.

## End-term Comprehensive Guide & Syllabus Mapping — 16 November 2026

- Authored `endterm content/COMPLETE_PROJECT_GUIDE_AND_AI_SYLLABUS.md` to provide an accessible, crystal-clear explanation of PickMe.
- Included full end-to-end game walkthrough, system architecture diagrams, and concrete gameplay, prompt-engineering, and ML math calculation examples.
- Mapped all 9 CSE3705 Artificial Intelligence syllabus units (Turing Test, FSM/Search, CSP dynamic constraints, Knowledge Representation frames, PEAS Agents & Expert Systems, Generative AI Duality, GANs/VAEs theory vs practice, Transformer Self-Attention, LLM Prompt Engineering & Responsible AI).
- Added faculty viva preparation cheat-sheet and codebase navigator for evaluation readiness.

## Public branding update — 2 November 2026

Removed the Beta badge from navigation, Beta footer wording and the Public beta homepage prefix at the user's request. Removed unused badge styling and renamed the homepage note class. Source search confirms no Beta text remains in the frontend. Client lint and production build passed. This frontend-only release uses the existing Vercel Git integration; no backend or ML redeployment is needed.

## Deployment completed — 2 November 2026

- [x] Pushed accumulated application changes (`29db797`) and dependency patches (`ae2e68e`) to GitHub main, excluding private snapshots, dotenv files, temporary material and coursework PDFs.
- [x] Repaired CI audit failures (body-parser, qs, minimatch); both audits clean. Full run 41454206340 passed, including Postgres recovery, Docker and load checks.
- [x] Vercel READY; public homepage refresh displays the new English copy. ML LIVE on unchanged ML source at 29db797.
- [x] Render backend ae2e68e LIVE through dep-dbk94hon74is73bpo8s0, guarded single-engine handoff, readiness 200.
- [x] Public live-actor/Python-scoring/chat/pick/persistence/auth smoke passed; reply observed in 8,771 ms. Synthetic QA sessions left afterward.

See DEPLOYMENT_STATUS.md for verified deployment IDs. No paid plan changes, schema resets or production-data restores. Documentation-only release records may be pushed with skip markers to avoid another backend/ML rollout; application code remains ae2e68e.

## Release preparation — 2 November 2026

Release CI found newly reported dependency advisories in body-parser, qs and the ESLint minimatch dependency. Updated the two backend patches and overrode minimatch to the patched 11.0.1-compatible release; retained ESLint 10 and the full audit gate. Both npm audits report zero vulnerabilities, and client lint/tests/build pass. The backend release waits for the repaired CI result. Frontend and ML Git integrations already built 29db797; no duplicate manual deployment was requested for them.

The user explicitly requested a GitHub push and deployment of the latest local version, superseding the deployment freeze for this release. Local verification: 22 backend tests passed with one Postgres test skipped; eight client tests, lint and nine Python tests passed. Production build passed after the wording review. Release includes the accumulated UI, English copy, anonymous match flow, recovery and scoring fixes. Coursework PDFs, temporary files, local room snapshots and environment files are excluded from publication. Hosting deployment and live verification follow; beta limitations still apply.

## Plain English wording review — 2 November 2026

- Rechecked frontend source for Hinglish, “desi”, “kinda” and related phrases; the earlier local removal remains in place. The hosted site has not received these local changes during the deployment freeze.
- Simplified remaining player-facing labels such as “Operative Dossier”, room “codenames” and “Field Sleuth”, and removed forced slang from character speech samples. Proper names and game/data identifiers remain unchanged.
- Local lint/build verification only; no Git push or hosting redeployment.

## Local technical verification milestone — 15 October 2026

## Match-anonymity correction — 21 October 2026

- [x] Removed lobby labels and launch copy that exposed which individual seats were human or AI; lobby profiles now use neutral, sealed participant wording.
- [x] Renamed investigator tags that implied identity certainty to evidence-focused labels.
- [x] Re-ran local client lint/tests/build, server tests, and ML unit tests after the correction. The isolated Postgres integration test remains an external-environment gate.

- [x] Browser match from lobby through wrong pick, victory and results; separate defeat fixture; fixed and rechecked Play Again → Create.
- [x] Regression coverage for private history avatars/actor IDs, typing cutover, host transfer, reconnect/replaced connection, revoked sessions and concurrent picks.
- [x] Server-observed response delay; finished clock/chat state; actual pick accuracy; keyboard dialog behavior; plain results guidance.
- [x] Offline backup/checksum/restore/restart/session/chat drill; fail-closed file writes; on-demand readiness probe.
- [x] Longer loopback transport load: 24 clients / six rooms / 720 messages / 2,880 deliveries / p95 136 ms. No live actor capacity claim.
- [x] Live provider English/consistency/private-role synthetic review; subsequent language-policy prompt correction and short-fact-repeat regression. Independent human evaluation remains open.
- [x] Combined local live-actor/Python-scoring/socket/storage smoke: LLM_REQUIRED, real reply in 13,501 ms, PYTHON_ML_SERVICE source, sealed fields and VICTORY. Local preview uses loopback services/file storage, not Neon.
- [ ] Actual-device/unreliable-network and independent player/fairness testing.
- [ ] Isolated Postgres restore and final hosting cold-start/monitor delivery/release verification. No local Postgres/Docker CLI; no production DB changes made.

See `docs/TECHNICAL_PLAYTEST_CHECK.md` for exact evidence, limitations and commands. Local client checks: eight tests and lint/build passed; Python: nine passed. Final backend suite: twenty passed, one Postgres test skipped. Added and verified a stalled-ML-response-body timeout regression. No Git push or hosting redeployment: the user's deployment freeze remains in effect.

## UI and navigation refinement — 15 October 2026

- Rebuilt Home with a clear create/join choice, a labelled example room and a short rules section. Added shared surfaces/buttons, consistent amber actions, red warnings, quieter panels, light/dark support and phone layouts.
- Added accessible mobile navigation, return-to-room/results links, keyboard focus/skip navigation, page titles and a useful 404 page. Old play/mode paths redirect to Create. Lobby/match/results routes check restored membership and game state; creating/joining another room requires an explicit leave choice. Removed the chamber's bypassing quick-start action and stopped invite paths from overwriting room identity.
- Added input labels, selected-state feedback, Enter submission for Create, clipboard error handling and consistent copy/paste invite format. Pick confirmation uses the actual server request instead of an artificial delay, with a dialog role, focus trap and Escape support.
- Local browser verification: desktop Home; phone-width home/lobby/join in light/dark; mobile menu; room creation by click and Enter; pasted invite joins a second real local room; lobby chat sends and renders; early Start disabled; existing-room switch protection; /play redirects to Create; unauthenticated /chamber goes to Join; unknown route shows 404. Local server used port 5099, file storage and no live model/database credentials. Client tests 7/7 and multiplayer/hidden-role tests 5/5 passed. Lint/build passed; no deployment or push performed. These checks do not replace full actual-device match testing.

## Simple English update — 15 October 2026

- Replaced Hinglish in home/mode pages, lobby shortcuts, chat prompts, room-code examples and character samples with simple English. Translated all 32 server round questions while keeping their IDs, categories and tiers.
- Simplified player-facing instructions, pick confirmation, player details, chat activity labels and error wording. Existing names and saved game keys remain compatible.
- Actor instructions now request short, plain-English replies even when a player uses another language; fallback meals and replies use English too. This is a prompt change, not model training or proof that every live model response will follow it.
- Local client tests: 7 passed. Actor/hidden-role tests: 6 passed. Final client lint/build checked after the wording edits. No hosting redeployments or production database changes. Git push is deferred because linked hosting can deploy automatically; changes remain local during the development freeze requested by the user.

---

## 📊 High-Level Phase Progress Dashboard

| Phase | Description | Status | Completion % | Target Milestone |
| :--- | :--- | :--- | :--- | :--- |
| **Phase 1** | Dynamic UI, Multi-Page Routing, Light/Dark Modes & Team Customization | `[COMPLETED]` | 100% | Sprint 1 (Verified Production-Ready) |
| **Phase 2** | Backend Game Engine, State Machine & CSP Logic | `[COMPLETED]` | 100% | Sprint 2 (Verified Multi-Player Ready) |
| **Phase 3** | Dual-AI Integration (Actor Bot Generator + Detective ML Service) | `[COMPLETED]` | 100% | Sprint 3 (Verified 96.7% Accuracy) |
| **Phase 4** | Pick Mechanics, Pruning, Strikes & Victory Engine | `[COMPLETED]` | 100% | Sprint 4 (Verified Production-Ready) |
| **Phase 5** | Balancing, Polish, Audio & Coursework Demo | `[IN PROGRESS]` | 80% | Sprint 5 |

**Historical academic completion estimate:** `97%` (superseded; not a public-launch readiness measure).

**Current public-launch tracker:** See `docs/PUBLIC_LAUNCH.md` and `RELEASE_AUDIT.md`. Public hosting, live actor evaluation and independent player testing remain evidence gates.

---

## 📋 Granular Task Checklist by Phase

### Phase 1: Dynamic Multi-Page UI, Routing, Theme Modes & Team Customization
- [x] Multi-Page Routing with `react-router-dom` (`/`, `/lobby`, `/chamber`, `/rules`, `/debrief`)
- [x] Persistent **Light Mode & Dark Mode** with high-contrast tactical obsidian + tungsten gold palette (WCAG AAA compliant text)
- [x] Full-width dynamic responsive layout (no PDF-like narrow centered boxes)
- [x] **Team / Chamber Size Selector** (3 to 8 operatives) with automated bot persona generation
- [x] **Interactive Teammate Dossier Customizer Modal** (`TeammateEditorModal.jsx`) allowing individual customization of Name, Title, Avatar, Personality Archetype, and Slot Type
- [x] **1-Click Single Teammate Re-Roll** & **Squad Re-roll All Bots**
- [x] `AvatarSelector` with 6 detailed operative dossiers (callsigns, clearance levels, demeanor traits)
- [x] `NameGenerator` with 1-click classy alias randomizer
- [x] `LobbySetup` classified case briefing terminal with single-engine protocol selection
- [x] `RoomHeader` with surveillance status feed, capacity tracker, and live mission metrics
- [x] `TimerConstraintBar` with dynamic military timer + 15s critical heartbeat pulse
- [x] `StrikeTracker` with tactical strike indicators and fracture animations
- [x] `SuspectCard` with live ML cadence gauges, personality archetype tags, and "CLEARED INNOCENT" tactical stamps
- [x] `DossierInspectorModal` for inspecting detailed operative backstories during interrogation
- [x] `InterrogationChat` with speaker callsigns, latency stats, personality icons, and live CSP minimum word validator
- [x] `PickModal` with high-stakes Formal Accusation Warrant overlay
- [x] `EndGameModal` with tactical case resolution debrief and efficiency metrics
- [x] Production build verification (`npm run build` passed in 2.45s with 0 errors)
- [x] Automated Brutal QA Browser Testing verified end-to-end

### Phase 2: Game State Machine & CSP Difficulty Engine
- [x] Initialize Node.js + Express backend in `server/` with `server.js` (Socket.IO + http.createServer)
- [x] Implement `RoomController` (Create room, Join room, Get sanitized room state) — REST + Socket.IO both
- [x] Implement secret role assigner (Server-side `hiddenOneId` generator, never leaked until game end)
- [x] Populate bot seats with classy names and avatar presets automatically
- [x] Implement CSP dynamic constraint scaling logic (Timer -5s, Min Words +1 per round)
- [x] Build 40+ curated Tier 1 & Tier 2 question JSON bank
- [x] Connect Frontend client to Backend via Socket.IO (primary) + REST fallback
- [x] Implement `socketHandlers.js` — real-time: room:create, room:join, chat:send, game:pick, game:advance_round, presence tracking
- [x] Create `services/socket.js` singleton — lazy-initialized Socket.IO client for the React app
- [x] Rewrite `GameContext.jsx` — Socket.IO as primary channel with 3-tier fallback (Socket.IO → REST → Local)
- [x] Rebuild `PresenceTracker.jsx` — consumes live presence:update events from server
- [x] Implement Among Us / Mafia style multi-player lobby waiting room & dynamic slot reservation (`joinRoomSlot`)
- [x] Coordinated mission launch via Socket.IO (`game:start` -> `game:started` synchronized dispatch)
- [x] Multi-agent chat attribution with distinct badges (YOU, HUMAN AGENT, AI BOT)
- [x] Multi-tab real-time sync verified with automated browser subagent and 36/36 integration test assertions

### Phase 3: Dual-AI Engine (Actor vs. Detective)
- [x] Create contextual Actor AI bot dialogue generator for all 5 psychological archetypes (`botActorService.js`)
- [x] Build Actor bot orchestration service with simulated human typing delay (1.4s–3.5s) and typing indicators
- [x] Setup Python ML service environment in `ml_service/` (FastAPI + uvicorn on port 8000)
- [x] Implement 8-feature extraction pipeline (`ml_service/src/feature_extractor.py`)
- [x] Train `scikit-learn` `LogisticRegression` classifier on labeled interrogation dataset (96.7% accuracy, 100% precision)
- [x] Build FastAPI scoring endpoint (`POST /evaluate`) with explainable deduction reason flags
- [x] Wire Express server to forward messages to ML service (`mlClient.js`) with resilient heuristic fallback
- [x] Stream live suspicion scores to suspect cards and chat in real time

### Phase 4: Pick, Pruning & Victory Evaluation
- [x] Implement `/api/rooms/:id/pick` and `game:pick` Socket.IO handler
- [x] Implement suspect clearing logic (`isCleared = true`) & search space reduction
- [x] Implement strike deduction and defeat condition (`strikesRemaining === 0`)
- [x] Implement victory evaluation and efficiency score calculation
- [x] Build Victory and Defeat end-game screens with post-mortem stats
- [x] Connect post-game timeline debrief with detailed ML feature progression

### Phase 5: Balancing, Polish & Demo
- [x] Tune strike counts, timer windows, and classifier sensitivity
- [x] Add audio-visual feedback — Web Audio API synth sounds (tension riser, strike shatter, heartbeat, perk chords, radio chirp) + Web Speech API dispatcher voice
- [x] Edge-case handling (disconnections, timer timeouts, word count violations)
- [x] Cinematic UI overhaul: 2-col arcade lobby, spatial interrogation spotlight, lockdown vignette, Lucide SVG vector badges replacing all platform emojis
- [x] Production build and deployment verification — `npm run build` 0 errors | 95/95 tests green
- [ ] Create coursework demonstration script linking game events to Sem-5 AI topics

---

## 📝 Work Log & Activity History

| Timestamp (UTC) | Phase | Action / Changes Made | Developer / Agent | Notes |
| :--- | :--- | :--- | :--- | :--- |
| `2026-09-10 20:30` | Setup | Initialized enterprise docs repository structure: separated into user `learning/` and agent `agent_workspace/`. | Antigravity AI | Repository initialized & linked. |
| `2026-09-11 00:05` | Planning | Added dynamic UI specs, Avatar Selection Carousel, and Classy Name Generator. Created `06_DYNAMIC_FLOW_AND_AVATARS.md`. | Antigravity AI | Phase 1 requirements updated. |
| `2026-09-11 00:15` | Phase 1 | Initial client build completed. | Antigravity AI | Initial baseline. |
| `2026-09-11 00:28` | Phase 1 (UI Overhaul) | Complete redesign to AAA Tactical Game UI: Matte Charcoal + Tungsten Gold + Crimson palette (removed all generic blue), full-width dynamic responsive layout. | Antigravity AI | Visual polish. |
| `2026-09-11 00:35` | Phase 1 (Routing & Themes) | Implemented `react-router-dom` with 5 separate pages (`/`, `/lobby`, `/chamber`, `/rules`, `/debrief`), full Light Mode & Dark Mode switch, and interactive Team Size selector (3 to 8 operatives). Build passed cleanly. | Antigravity AI | Multi-page routing ready. |
| `2026-09-11 02:15` | Phase 1 (Dark Mode Contrast & Team Suite) | Overhauled all text and border contrast in Dark Mode (`#f8fafc` text, sharp badge borders, no low contrast gray). Built full interactive Teammate Customizer Modal (`TeammateEditorModal`), 5 psychological archetypes (Analytical, Diplomat, Deflector, Cryptic, Inquisitor), in-game Dossier Inspector (`DossierInspectorModal`), single re-roll buttons, and conducted brutal browser QA verification. | Antigravity AI & QA Tester | **Phase 1 Production Ready & Verified**. |
| `2026-09-11 08:35` | Phase 2 (Socket.IO Real-Time Engine) | Integrated Socket.IO into Express server (`http.createServer` + `Server` from `socket.io`). Built `socketHandlers.js` with events: `room:create`, `room:join`, `chat:send`, `game:pick`, `game:advance_round`, `presence:ping`, `disconnect`. Chat messages now broadcast to ALL connected clients simultaneously. Presence list is live. Created `services/socket.js` singleton. Rewrote `GameContext.jsx` with 3-tier fallback. Rebuilt `PresenceTracker` to consume live events. 17/17 Socket.IO integration tests passing. Build clean (0 errors). Committed & pushed to GitHub. | Antigravity AI | **Phase 2 Real-Time Core Complete**. |
| `2026-09-11 11:20` | Phase 2 (Engine Polish & Integration Tests) | Fixed room join flow via Socket.IO (`room:join` with loading and error feedback), synchronized victory efficiency score calculation from server, added live chat word constraint error feedback, fixed timer mm:ss display, created 38-assertion end-to-end integration test suite (`server/test_full_game.js`). Verified with 0 errors. | Antigravity AI | **Phase 2 Polish & Tests Passing**. |
| `2026-09-11 12:00` | Phase 2 (Among Us / Mafia Multiplayer Engine) | Transformed room flow into full multiplayer lobby: persistent player session IDs, live waiting room state with radar pulse, dynamic operative slot replacement (`joinRoomSlot`), host dispatch synchronization (`game:start` -> `game:started`), multi-player chat routing with distinctive badges (YOU / HUMAN AGENT / AI BOT), updated integration test suite (36 passing assertions), and verified in browser subagent. | Antigravity AI | **Phase 2 100% Complete & Verified**. |
| `2026-09-13 14:55` | Phase 5 (UI Refactor) | Merged 2-column split layout into a single, focused, centered card panel (`max-w-[680px] mx-auto`) on both `CreateRoomPage` and `JoinRoomPage`. Removed redundant split column clutter while keeping all game setup, name generator, and room code functionality intact. Production build 0 errors, visual browser layout verified. | Antigravity AI | **Single Panel Flow Verified**. |

| `2026-09-11 15:30` | Phase 3 (Dual-AI Engine: Actor AI + Detective ML) | Built and integrated the complete Dual-AI social deduction engine: 1) Python FastAPI microservice in `ml_service/` running on port 8000; 2) 8-feature extraction pipeline (`wpm_anomaly`, `evasiveness_index`, `defensive_pattern_count`, `syntactic_complexity`, `punctuation_anomaly`, `lexical_richness`, `response_length_norm`, `all_caps_ratio`); 3) Trained `scikit-learn` `LogisticRegression` classifier (96.7% accuracy, 100% precision); 4) `botActorService.js` contextual bot dialogue generator for all 5 archetypes (*Analytical*, *Diplomat*, *Deflector*, *Cryptic*, *Inquisitor*) with realistic human typing delay (1.4s–3.5s) and typing indicators; 5) `mlClient.js` bridge with automated heuristic fallback; 6) Fixed runaway timer round advancement loop in `GameContext.jsx`; 7) All 76 automated test assertions passing across 4 test suites. | Antigravity AI | **Phase 3 100% Complete & Production Ready**. |
| `2026-09-11 17:05` | Multiplayer UX (Smash Karts / Among Us Waiting Room) | Built dedicated `/create` (Create Room page), `/join` (Join Room page), and overhauled `/lobby` (Dedicated Live Multiplayer Waiting Room): 1) Host creates room and enters waiting lobby where players see each other on live operative podiums; 2) Real-time lobby pre-game comms and tactical quick reaction buttons; 3) Host-only Start Game button (`START GAME — DISPATCH CHAMBER`) that dispatches all players simultaneously to `/chamber`; 4) Guest waiting panel (`WAITING FOR HOST TO START...`) with radar beacon; 5) Verified in automated browser subagent. | Antigravity AI | **Smash Karts / Among Us Lobby Verified**. |
| `2026-09-11 19:15` | UX & Codenames (Custom Room Codename Generator & Presets) | Upgraded room codes from repeating numbers to dynamic, editable tactical codenames: 1) Created `roomCodes.js` with rich dictionary of 40+ military & cyber codenames, NATO phonetics, and numeric PINs; 2) Built interactive `RoomCodeSelector.jsx` with 4 preset theme styles (Tactical, Cyber, Classified, Numeric), 1-click 🎲 Randomize buttons, quick clickable suggestion chips, and full custom text input; 3) Updated server `gameEngine.js` with `findActiveRoom` for case-insensitive and flexible custom codename matching; 4) Verified all 76+ test assertions and browser subagent playtest. | Antigravity AI | **Custom Room Codenames 100% Complete & Verified**. |
| `2026-09-11 19:40` | Localization & UI (Desi English & Clean Layout Overhaul) | Localized all copy and dialogue to friendly, relatable Indian English ("Chor-Police meets AI", campus & daily life scenarios, funny alibis like college mess food, campus Wi-Fi outages, Chai tapri alibis) and decluttered the UI: 1) Removed dense military/academic jargon across all pages; 2) Updated Indian avatars, names, and archetypes (*Inspector Kabir*, *Techie Rohan*, *Diplomat Zoya*, *Agent Vikram*, *Bot Chitti-X*, *Dr. Meera*); 3) Added fun quick reaction chips in lobby (*"☕ Chai peelo pehle"*, *"🕵️ Bot ko pakdo!"*, *"🎯 Mai toh pakka human hu!"*); 4) Rebuilt Home, Create, Join, Lobby, Rules, and Debrief pages with clean, spacious cards; 5) Verified all 76 unit/integration tests and complete browser subagent playtest; 6) Committed and pushed to GitHub main. | Antigravity AI | **Indian Localization & Clean UI 100% Complete & Verified**. |
| `2026-09-13 15:10` | Phase 4 (Pick, Pruning & Victory Evaluation Engine) | Completed full Phase 4 implementation: 1) Search-space tree pruning telemetry (`pickHistory` tracking remaining suspects, entropy reduction %, strike deduction); 2) `executeRoomPick` in backend engine & Socket.IO handlers passing features, pick telemetry, and unmasking invariants; 3) Enhanced `EndGameModal` with 4 Investigator Ranks (*Grand Detective*, *Senior Investigator*, *Field Detective*, *Rookie Operative*), unmasked suspect card, and direct routing to `/debrief`; 4) Overhauled `DebriefPage` with interactive ML suspicion trajectory timeline, operative filter chips, step-by-step search pruning flow, statement telemetry inspector, and Semester-5 AI syllabus conceptual mapping (CSP, Heuristics, Turing Test, Logistic Regression); 5) Client production build passed (Vite); 6) Created `test_phase4_pick_engine.js` with 20/20 passing assertions across all pick and pruning mechanics; 7) Total repository test suite passing (96/96 assertions across 5 suites). | Antigravity AI | **Phase 4 100% Complete & Verified**. |
| `2026-09-13 16:10` | Game Developer Juice, Audio & Detective Mechanics | Implemented high-impact game enhancements: 1) **Audio Dispatcher & Synth Sound System**: Built real-time Web Audio API synthesizers (tension risers, heartbeat countdown, strike shatter crunch, perk chords, radio chirps) and native Web Speech API robotic radio dispatcher voice announcements; 2) **Dynamic Stress Polygraph Oscilloscope**: Real-time interactive Canvas sine-wave with live stress jitter index (green calm to erratic red pulse during bot typing or high suspicion); 3) **Detective Toolbelt Perks**: 3 one-use tactical perks (Time Dilation +20s, Deep Forensic ML Scan, and Cross-Examine); 4) **Classified Case Dossier & Evidence Board**: Upgraded `DossierInspectorModal` with interactive detective hypothesis tagging stamps (Unverified, Prime Suspect, Alibi Verified, Glitching Bot, Likely Human), statement transcript feed with ⭐ one-click evidence pinning, and persistent Field Notes scratchpad; 5) **Suspect Card Anomaly & Cyber Tells**: High suspicion (>65%) neon crimson anomaly border, dynamic simulated AI thinking states (*"Synthesizing response & latency jitter..."*), and visible investigator tag badges; 6) **Tactical Operation Presets**: 1-click Quick Launch presets in `LobbySetup` (⚡ *Blitz Crucible*, 🧠 *Turing Gauntlet*, 🎓 *Campus Sabotage*); 7) 96/96 automated tests passing; production build clean (0 errors). | Antigravity AI & Game Dev Lead | **Game Juice & Depth 100% Complete & Verified**. |

| `2026-09-13 19:54` | Phase 5 (Cinematic UI Overhaul) | Complete game-grade cinematic UI transformation: 1) **LobbySetup** rebuilt as 2-column arcade flow — 3 large glowing Hero Operation Preset cards (⚡ *Blitz Crucible*, 🧠 *Turing Gauntlet*, 🎓 *Campus Sabotage*) at the top for instant 1-click chamber dispatch; manual team/mode/pacing controls hidden in a collapsible `⚙️ CUSTOM PROTOCOLS` accordion drawer; 2) **SuspectCard** transformed into Cybernetic Interrogation Podium — dynamic `.interrogation-spotlight` spotlight beam tracks the active/typing suspect, biometric hologram halo ring on grilled target, all emoji tag badges replaced by colored Lucide SVG icons (`AlertTriangle`, `Shield`, `Bot`, `CheckCircle2`); 3) **InterrogationRoom** connected `activeAccuseModal` to render `.lockdown-vignette` emergency crimson siren lighting across the chamber; 4) **PickModal** upgraded — `AlertTriangle` SVG replaces emoji warning, CTA renamed to `EXECUTE INDICTMENT [PICK]`, richer gradient on commit button; 5) **InterrogationChat** — `Megaphone` Lucide icon in topic banner replacing 📢, all 6 Quick Alibi chips upgraded to Lucide vector icons (Clock/Search/Bot/Coffee/Wifi/Target) with clean `LATENCY GRILL` / `CONTRADICTION` labels; 6) Fixed undeclared `typingBotName` state in `GameContext.jsx` causing blank screen on load; 7) `index.css` animated keyframes: `interrogation-spotlight`, `lockdown-vignette`, `scan-laser-line`, `hologram-halo`, `hologram-halo-anomaly`; 8) Build: 0 errors | 95/95 tests passing | Committed as `b1980cd`. | Antigravity AI | **Phase 5 Cinematic UI 100% Complete & Committed**. |
| `2026-09-13 20:50` | Practical Game Polish | Removed unnecessary bloat and artificial friction: 1) Removed duplicate `PresenceTracker` from active interrogation room, freeing 33% screen width; 2) Removed decorative `PolygraphOscilloscope` canvas and cheat `DetectiveToolbelt` perk buttons; 3) Unlocked natural chat messaging by removing forced minimum word count blockers on both client and backend; 4) Simplified `TimerConstraintBar` to display current cycle/round without verbal constraint clutter; 5) Cleaned top navbar to eliminate illogical direct links to `/lobby`, `/chamber`, and `/debrief`. Production build 0 errors. | Antigravity AI | **Practical Clean Game Flow Verified**. |


---

## 🎯 Next Immediate Action
👉 **Coursework Demo Script:** Create Sem-5 AI viva demo presentation script linking Pick Mechanics → CSP, ML Classifier → Logistic Regression, Actor Bot → Turing Test, then final multi-player playtest.




## Syllabus documentation milestone — 13 October 2026

- [x] Review all nine supplied AI syllabus units against current code.
- [x] Update README and PickMe_Synopsis.docx with current implementation and proposed academic scope.
- [x] Add the detailed syllabus mapping, implementation and viva guide.
- [ ] Implement the proposed LLM Actor, independent evaluation, symbolic rules, CSP and search benchmark.

Work log: Updated academic positioning and corrected unsupported GAN, A*, LLM and held-out accuracy claims. Documented scripted actor behavior, training-set evaluation, role-dependent fallback scores and inactive minimum-word enforcement. No runtime code changed; previous completion percentages and test totals were not reverified. The coursework demo script now has a documented outline; a recorded demonstration and multiplayer playtest remain pending.

GitHub synchronization validation on 13 October 2026: Frontend production build passed (existing bundle-size warning); pick-engine tests passed 17/17; `server/test_chat_sync.js` passed lobby chat, in-game shared message IDs and host transfer on disconnect. These checks cover the local gameplay changes being published alongside the academic documentation, not the full historical test suite.

## Release hardening milestone — 14 October 2026

- [x] Record reproducible security, fairness, multiplayer and deployment findings in `RELEASE_AUDIT.md`.
- [x] Remove passcode bypass/exposure, client identity trust, unauthenticated REST mutations and role-based scoring hints.
- [x] Add server-issued recovery tokens, bounded durable snapshots, authoritative deadlines and bot cancellation checks.
- [x] Add optional LLM adapter with labeled scripted fallback and separate curated classifier holdout.
- [x] Fix browser-observed lobby crash and missing debrief icon; add lint and an error boundary.
- [x] Verify five Node regression scenarios, seven Python release tests, legacy pick mechanics, lint, builds and clean npm audits.
- [x] Observe built two-player browser flow, chat, bot responses and mobile overflow behavior.
- [x] Package a single-instance Compose deployment and GitHub container checks.
- [ ] Complete live-provider evaluation, independent real-player model validation and real-group/device balance testing.
- [ ] Verify deployed TLS/proxy behavior, sustained load, backups and public-release operating controls.

Work log: Replaced divergent client simulation with an acknowledged shared-state client. Added hashed private room credentials and persistent recovery, membership/host validation, server clock, input/rate limits, bounded bot work and six-hour room retention. Corrected accuracy/algorithm claims in the game UI. Migrated vulnerable build dependencies to Vite 7/Tailwind 4 and removed legacy UUID/nodemon dependency paths. Current status is a hardened beta candidate; previous “production ready” labels and completion percentages are historical, not a release certification. See the audit for observed checks and remaining gates.

## User audio integration — 14 October 2026

- [x] Map the supplied hover and match-start WAVs to their named events.
- [x] Bundle fingerprinted files in the frontend and retain original source files.
- [x] Synchronize master mute controls, stop playing clips on mute, handle browser activation and suppress repeated hover/start cues.
- [x] Verify WAV metadata, identical source/bundle hashes, mocked playback/mute behavior, lint and production asset generation.

Work log: Added the 1.10-second button-hover and 0.83-second match-start sounds from `Sounds/`. All enabled buttons/links receive hover or keyboard-focus feedback after user activation. Confirmed `game:started` events trigger the start cue once per room on participating clients. Other game sounds remain synthesized. Source mapping is documented in `Sounds/README.md`; actual audible output depends on browser permission and device volume.

## Expanded audio and global mute — 14 October 2026

- [x] Add eight CC0 Kenney cues for clicks, messages, countdown, questioning, strikes, victory and defeat; retain source and license notices.
- [x] Make the navbar switch explicitly control all audio, including active files, scheduled synthesis and dispatcher speech.
- [x] Prevent canceled synthesized notes from returning after unmute; suppress duplicate strike cues.
- [x] Add four audio regression scenarios to frontend CI; verify lint and bundled production assets.

Work log: Downloaded official Interface Sounds and Digital Audio packs, selected eight small OGG assets (about 58 KB total), and connected them to existing game events. Enabled click feedback through the shared interaction handler. Replaced AudioContext suspension with a shared master gain and immediate cancellation of active/scheduled oscillators. All sound entry points remain guarded by master mute; navbar and room-header controls share the same state. Audio regression checks use mocked browser media APIs and do not certify speaker output.

Audio adjustment, 14 October 2026: At the user's clarified request, hover and keyboard focus now use the short `button-click.ogg` cue. The long original hover WAV is preserved but no longer loaded into the application. Other event sounds and the global mute controls remain in use. Frontend audio tests, lint and build verified.

Follow-up audio swap, 14 October 2026: The original `button-hover.wav` now plays on button click, while `button-click.ogg` remains the hover/keyboard-focus cue. Other effects and master mute are unchanged. Frontend audio tests, lint and production build verified.

Click-only feedback, 14 October 2026: Disabled hover and keyboard-focus playback at the user's request. The current click sound and game-event cues remain active under master mute. Audio tests, lint and build verified.

Mechanical typing feedback, 14 October 2026: Added a cached generated 32 ms key-switch cue for editable inputs, textareas and contenteditable fields. Physical keydown triggers one buffer immediately at `AudioContext.currentTime`; the context requests interactive latency. Separate voices support fast typing without reloading media or queuing timers. Soft-keyboard input fallback avoids duplicate physical-key sounds, and repeats/modifiers/paste/read-only fields are filtered. Master mute cancels key voices. Six frontend audio regression scenarios, lint and production build verified; physical device latency depends on the browser/audio hardware.

Immediate audio playback, 14 October 2026: Replaced lazy HTML media playback with startup fetch/decode and cached Web Audio buffer sources. Skipped leading silence at playback, removed the ordinary cue cooldown, and added immediate cached fallback without delayed replay for unavailable/loading assets. Retained duplicate strike suppression, silent hover, mechanical typing and master mute. Six frontend audio regression scenarios cover buffer onset, silence offsets, rapid clicks, preload failure and mute; lint and production build verified. Browser/device/native speech and authoritative server-event latency remain external constraints.

Chat scroll follow, 14 October 2026: Added shared ChatScrollArea for lobby and interrogation feeds. New messages and content resizing follow the bottom while the reader is within 48 pixels of it; scrolling upward preserves reading position and exposes an accessible down-arrow button. Jumping resumes follow without scrolling the document. Removed the lobby's eight-message rendering slice to preserve available history. Frontend lint and production build passed.

Chat layout containment, 14 October 2026: Changed the lobby card to a bounded flex column with a shrinking message feed and fixed composer. Quick reactions scroll horizontally; input widths can shrink and Send buttons retain their width on narrow screens. Long messages wrap inside bubbles. Applied input/button sizing to interrogation chat too. Frontend lint and production build passed.

Avatar typing indicators, 14 October 2026: Added original deterministic SVG characters per player identity, with skin/hair/accessory variation and selected-avatar clothing colors. Lobby and interrogation composers publish throttled typing state without draft text; multiple remote players and the actor typing cue appear in a separate character strip. Server derives identity from membership, confines updates to the room, expires missing stop signals and clears on send/leave/disconnect/session replacement. Reduced-motion users receive static characters. Six backend scenarios (including new live typing security/cleanup coverage), client lint and production build passed.

Simplified typing avatars, 14 October 2026: Replaced the keyboard/body illustration with a compact 48-pixel cartoon portrait and a three-dot typing bubble. Kept distinct identity-based faces, player names, both chat locations and reduced-motion handling. Frontend lint and production build passed.

Forest-spirit typing artwork, 14 October 2026: Replaced gendered human portraits with four original hand-painted, gender-neutral forest creatures (moss, moon-cloud, mushroom and river). Generated a transparent atlas with built-in image_gen, inspected the artwork, and saved it inside the frontend assets with its prompt. Stable identity hashes select a creature; names distinguish shared variants. Gentle bobbing and green typing bubbles respect reduced motion. Frontend lint and production build passed.

Typing avatar style reverted, 14 October 2026: Restored the compact cartoon portraits and three-dot bubbles from 594431a at the user's request. Forest artwork remains retained as an unused asset. Live typing behavior remains intact. Frontend lint and production build passed.

## Public multiplayer hardening — 14 October 2026

- [x] Replace formal actor matrices with contextual fallback and stable per-room character memory.
- [x] Improve live conversational prompt, bound context/output, reject exact repeats and basic private-context disclosure patterns; avoid stacking model latency and typing delay.
- [x] Add provider concurrency, minute/day/request estimates, circuit breaker, strict live-only mode and visible actor outage status.
- [x] Add report/hide controls, private host report review and credential-revoking host removal.
- [x] Add Postgres snapshot persistence for ephemeral free hosts, single-engine exclusion, storage failure gating and graceful flush.
- [x] Prepare Vercel SPA and Render deployment blueprints, protected metrics/readiness, ML service authentication and private backup tool.
- [x] Local validation: eight backend tests pass (one additional Postgres test awaits CI), six client tests, eight Python tests, client lint/build and server dependency audit.
- [x] Isolated 24-client/six-room load smoke: 240 accepted messages, all 960 deliveries, acknowledgement p95 220 ms.
- [x] Verify Postgres/container CI on the pushed code: release run 38523331383 succeeded for 99c2f08, including real DB restart/lock tests, load smoke and container health checks.
- [x] Evaluate real provider dialogue: replacement key authenticated; five synthetic turns returned LLM replies, stable follow-up alibi and a safe extraction refusal. Grounding weaknesses prompted roster/cover constraints and reduced temperature; final spot check stayed grounded. See docs/AI_DIALOGUE_EVALUATION.md. This is not a Turing-test pass.
- [x] Deploy with the operator's Vercel/Render/Neon accounts and verify public chat/live actor/ML and session recovery.
- [ ] Verify idle cold starts, coordinated Render process replacement and restore drill.
- [ ] Independent blind dialogue, model fairness and actual-device playtests.

Work log: User changed the objective from coursework to a public game. Recommended the documented free-tier Groq Qwen candidate plus Vercel/Render/Neon, with explicit quota/cold-start limits. Added `docs/PUBLIC_LAUNCH.md` as the current deployment/runbook, including exact setup and remaining evidence gates. No invented 100% public-readiness or Turing-test pass is claimed. Local server key remains private and outside Git.

Provider setup follow-up: replacement Groq key authenticated (HTTP 200) and account model discovery included qwen/qwen3.8-27b. The five-turn live evaluation is running. Corrected public rules text to match actual objective, defeat reveal, advisory scores and supported room flow; removed unsupported keystroke-tracking and retired Solo claims.

Live actor review completed: recorded synthetic evaluation and limitations in AI_DIALOGUE_EVALUATION.md. Public rules now match the current game, strict mode is labelled as live dialogue, and automated server subprocesses explicitly disable real provider/DB credentials. Final local backend suite: nine passed plus the separate Postgres CI case; client lint/build passed. Local-only credentials remain ignored by Git.

Deployment continuation, 14 October 2026: Final workflow 38525674429 passed for ae3a89b. Added a secret-safe Render-free configuration preflight with two regression scenarios covering exact HTTPS origins, persistent/direct TLS storage, strict actor mode and operator/ML tokens. Public preflight intentionally fails the local configuration because the hosting origins, Neon database and metrics secret are not yet provisioned. The user has hosting accounts but no projects; the Vercel browser is at its login page and authentication is pending.

Hosting progress: official Vercel CLI authenticated and verified the intended Hobby workspace; created the Git-linked pickme frontend project (client/Vite/Node 24), with assigned verified domain pickme-sand.vercel.app. No deployment yet. Render authorization is pending; Neon auth timed out and will be restarted when the operator is ready. Added a Vercel production backend-URL gate and strong ML token-file support for secret-safe deployment automation. Nine ML regressions passed. See DEPLOYMENT_STATUS.md.

Hosting authentication checkpoint: Vercel project creation succeeded through the same verified Hobby workspace. Render authorization subsequently timed out without completion; the expired device link is not reusable. Neon also needs a fresh short-lived sign-in. No backend/database/public game deployment was performed. Awaiting operator readiness before restarting either flow; code and Vercel project remain available.

Hosting login verified, 14 October 2026: Vercel whoami confirmed visheshgupta0404. Render's first device flow ended with slow_down; a fresh flow succeeded and whoami confirmed the operator's VISHESH account. Selected its sole workspace and inspected services: there is no existing PickMe service. Neon authentication and provisioning remain pending.

Neon integration verified, 14 October 2026: Installed neon globally (141 packages); executed the requested init against org-fancy-cloud-47040082/project fancy-smoke-29729196/production/Postgres. Init installed agent tooling and wrote an offline link; browser authorization during neon deploy then succeeded and verified branch br-wandering-darkness-b42ac46d. Deploy reported no policy changes and pulled three variables into ignored .env.local. Added root build/start/smoke scripts, shared backend env loading, and DATABASE_URL_UNPOOLED support in storage, preflight and backup. Live smoke started two successive isolated backends: readiness, multiplayer room/join/chat, committed Neon snapshot, authenticated restart/session/chat recovery all passed; temporary schema removed. Root build passed (2019 modules, 27.80s), client lint passed. First backend suite found local env leakage in the file-store subprocess; explicit isolation fixed it. Rerun: 11 passed, zero failed, one standalone Postgres CI case skipped. Driver emitted an SSL-mode compatibility warning; current pg still verifies certificates. No hosted frontend/backend deployment is claimed.

Public deployment milestone, 14 October 2026: Created free Singapore Render backend and ML services from main/2f5dc45, private secret files, exact origin and strict actor mode. Both are live and healthy; authenticated ML inference passes, unauthenticated inference is denied. Configured Vercel production VITE_SERVER_URL; first ordinary upload failed with fetch failed, archived upload succeeded. Audit found server/.env included in private source; added explicit .vercelignore, checked clean upload inputs, deployed replacement READY dpl_GdpX7UNWkMNZtzCyzdTKnBnFYdo6 and removed previous deployment. Verified public WebSocket two-player create/join/start/chat, actual LLM reply and Python ML scoring, state authorization and reconnection. Browser created QA lobby, sent chat and recovered after refresh, then left. Metrics: one generation, no fallback/provider errors, storage healthy; error log query empty. CI 38580128785 passed for 2f5dc45. Backend auto-deploy disabled because Render rolling overlap conflicts with single-engine lock; coordinated releases and a real host replacement drill remain open, alongside cold starts and public/device/blind tests. Actual public beta URL: https://pickme-sand.vercel.app.

Lobby presence clarity, 14 October 2026: Corrected capacity-versus-presence labels and AI fill-in cards. Connected human count derives from authenticated server presence; bots no longer have green online markers or human-ready labels. Removed draft teammate fallback and resolve the host by hostPlayerId, including host transfers. Client lint and build passed; frontend deployment verification follows.

Lobby fix live verification: Vercel production dpl_GWPwFgxTguq9sUVp2jbkS4wvuH8x is READY (14-second build). Browser-created four-seat room showed 1 PLAYER CONNECTED and 3 AI FILL-INS; all three computer seats were explicitly labelled AI-CONTROLLED SEAT, with grey status dots and a 1 HUMAN + 3 AI launch button. Left the synthetic QA lobby after inspection.

Hidden-AI fairness redesign, 14 October 2026: User rejected role-revealing chat and fast replies to every message. New rooms require real humans plus exactly one AI, with start gating, fresh match aliases/IDs/avatars, separated lobby history, private host identity, role/source/persona field filtering and uniform chat/pick controls. Generic typing covers all speakers; removed legacy immediate template replies and actor-specific success/typing events. Actor turn policy permits silence, respects other recipients, enforces a 12-second cooldown and variable reading/composing periods; prompt matches chat language/length. Active removal is disabled to prevent a bot-identification side channel. Older active matches close on restart. Local verification: 13 backend tests passed, one Postgres CI case skipped; client lint/build passed; 24-client load passed (240 accepted, 960 delivered, p95 227ms); live Neon chat/restart smoke passed after adding a test-only isolated lock key. No new model training or Turing pass claimed. Backend/frontend release and public verification pending.

Live hidden-AI verification: Render dep-db7ptujrjlhs73cjmif0/cfe4292 is live after controlled single-owner DB handoff; Vercel dpl_GVhNwmjSjpBUJFwJEJNx6dzv3afU is promoted. CI 38589200340 passed. Public socket test confirmed human-seat gate, hidden role/host/persona/source fields, generic typing and removal-side-channel protection. First bot response received heuristic scoring during ML cold start; after warmup the repeat test passed with PYTHON_ML_SERVICE scoring, an anonymous reply in 22091ms, no bot-specific typing events, follow-up suppression and correct wrong-human/correct-AI outcomes. Browser confirmed the waiting gate and anonymous uniform roster. Found a late start-ACK race that could overwrite fresh messages; added room revisions, fresh ACK snapshots, client stale-snapshot rejection and a regression test. Final small release pending.

Final privacy/profile audit: fixed alias avatars accidentally falling back to lobby avatars because generateClassyPersona has no avatarId. Every role now draws from the same explicit avatar pool; replaced biased random sort with cryptographic Fisher-Yates. New rules version closes prior linked-avatar matches. Added stable breakfast/hobby/day-plan memory so everyday questions need not become evasive alibis. Live synthetic meal check returned 'toast and chai', then 'chai' consistently; six actor/privacy tests passed. Snapshot-ordering CI 38592238831 passed and local frontend build completed; local full server reruns hit timeout limits under host load, not an assertion failure. A delayed second handoff missed its waiting window and deployment update failed; retrying with a version-tagged live candidate check before releasing ownership.

Final speech continuity: actor replies may finish across a round boundary, matching freeform human chat, but remain blocked after a terminal outcome or room replacement. Added a direct AI/assistant self-disclosure guard alongside private-role filtering. Six actor/privacy regressions passed. Final backend bea12d5 was released with an exact connected-candidate ownership check; final live socket check confirmed explicit match avatars, fresh IDs, sealed role/host fields, revisions and guest chat. CI 38596428591 passed; frontend dpl_cgrcCxhTrWe6dTQDM6XwuUrUkKdR is promoted.

Readiness correction, 14 October 2026: final backend 62c6d6e is LIVE through dep-db7r7e3bc2fs73874qu0 with readiness HTTP 200; CI 38602015981 passed. The user questioned whether publication was premature. Classify the deployed game as a controlled beta: the initial role disclosure and deterministic replies were core acceptance misses. Independent human playtests/blind AI evaluation, mobile/accessibility/network checks, sustained free-tier capacity, backup restore, moderation/support and monitored release gates remain incomplete. Publication is not evidence of 100% completion; no Turing-test pass or foundation-model retraining is claimed. Updated DEPLOYMENT_STATUS.md accordingly.

## Offline dialogue quality — 21 October 2026

- [x] Make the local scripted actor respond to ordinary turns (acknowledgements, hobbies, plans and brief clarifications), not only interrogation keywords.
- [x] Preserve per-room cover facts and avoid repeating the same fallback answer in the recent reply window.
- [x] Add offline-dialogue regression coverage; full server suite passed (21 passed, 1 Postgres integration test skipped).

Work log: The local server has no configured live dialogue provider, so its actor correctly falls back to deterministic safe text. Expanded that fallback to be context-sensitive and conversational without exposing roles or inventing witnesses. A live model remains necessary for genuinely broad, human-quality freeform replies; that requires an operator-configured provider and independent playtesting, not a claim that templates are indistinguishable from people.

## Match variety — 22 October 2026

- [x] Replace the fixed first question with private, shuffled per-tier question decks.
- [x] Ensure a question does not repeat within a tier until that deck is exhausted.
- [x] Replace fixed `Agent A`/`Agent B` match labels with unique callsign-style anonymous names.
- [x] Add regression coverage for non-repeating questions and distinct anonymous names; full server suite passed (21 passed, 1 Postgres integration test skipped).

Work log: Question order is now randomized independently for every match and is not exposed in the public room state. The first prompt is no longer permanently the breakfast question. New match aliases are unique within the room and do not retain lobby identities or a predictable alphabetical position.

## Local hardening pass — 22 October 2026

- [x] Expand the question bank from 32 to 80 prompts, balanced across 30 tier-one, 30 tier-two and 20 tier-three prompts; prompts avoid requiring private real-world disclosures.
- [x] Extend offline actor cover memory and contextual replies for casual everyday questions while preserving stable facts and recent-reply avoidance.
- [x] Replace prewritten player alibis in the chat quick actions with neutral evidence-seeking follow-ups.
- [x] Treat a normal `?` or `!` as ordinary chat rather than an ML anomaly; make ML and fallback explanations explicitly non-verdict clues.
- [x] Browser-check local create → lobby chat → refresh recovery and a 390 px mobile lobby layout. The active room and message remained intact after refresh; the mobile composer and room controls remained contained.
- [x] Run server tests (22 passed; 1 isolated Postgres integration test skipped), client lint/tests/build (8 passed) and ML checks (9 passed plus smoke assertions); restart local backend and ML service.

Work log: This pass improves repeat variety and reduces misleading heuristic signals. It does not establish model fairness or human-like indistinguishability: those require consented, diverse real-player evaluation and blind playtests. Actual-device and unreliable-network testing, isolated Postgres restore, cold-start/process-replacement drills, moderation/support readiness and a configured live dialogue provider remain external release gates.

## End-term AI explanation guide — 23 October 2026

- [x] Read the supplied AI Core handout and map its relevant topics to the actual PickMe implementation.
- [x] Create a faculty-facing explanation of algorithms, code locations, PEAS, equations, responsible-AI limits, demo sequence and likely viva answers.
- [x] Clearly distinguish implemented algorithms from theoretical or proposed topics such as A*, GANs, VAEs and Transformer training.

Work log: Added `endterm content/PICKME_AI_ALGORITHMS_AND_PROJECT_EXPLANATION.md` for the end-term presentation. It documents actual project behavior only and is designed to prevent overclaiming course topics that are not implemented.

## End-term faculty report — 3 November 2026

- [x] Create a Word report covering the implemented project work, end-to-end workflow flowchart, course-algorithm mapping, ML explanation, three next improvements, demo flow and stated limitations.
- [x] Structurally verify document title, paragraph and table content after generation.

Work log: Added `endterm content/PickMe End Term Project Report.docx`. The bundled document renderer could not run because this environment has no bundled LibreOffice executable; the report was structurally checked with the bundled Python DOCX runtime. Visual Word/LibreOffice review remains recommended before printing.

## End-term Coursework Presentation & Web Showcase Milestone — 17 November 2026

### UI and content review — 18 November 2026

## Local removal readiness — 14 December 2026

- [x] Compare local main with origin and publish previously local-only final report, course explanation notes, report assets and reproducible builder.
- [x] Keep credentials, temporary browser profiles and private local configuration out of GitHub; mark report/media formats as binary to prevent Windows line-ending conversion.
- [x] Add a private backup script that saves source, ignored environment files, reports, local data, standalone diagnostics and the old detached worktree outside the project folder.
- [x] Verify copied files and every ZIP entry using SHA-256; preserve and verify main and detached-worktree Git history bundles.

Work log: The private backup is stored under `C:\Users\lenovo\PickMe Backups`, outside the deletable project. Its RESTORE.txt describes GitHub and offline recovery and dependency reinstallation. Disposable dependency/build/browser caches are excluded. The backup contains local credentials, not exports of hosting-only secrets or the hosted database. No original project files were deleted.

Timed concise Actor release verified: commit `94bf298` deployed successfully on Render (`dep-dbuoentckfvc73cql2e0`). A separate two-client production room received a five-word round-one answer after 17.5 seconds of a 45-second round and a nine-word round-two answer after 24.4 seconds of that round. No player chat was required; both clients left after verification. Handed database ownership from only the validated prior engine session to the replacement; no room data deleted.

Actor pacing refinement: round-question answers now target a random 30–60% of the remaining round window instead of answering immediately. Generation reserves deadline headroom; waits can be interrupted by a new round, and typing is shown only shortly before delivery. Follow-up chat retains a shorter delay. Reduced provider output allowance to 80 tokens, requested 4–12 words and enforced an 18-word cap for generated and scripted replies. Added timing-bound and length tests; server suite: 25 passed, 1 isolated PostgreSQL check skipped.

Production Actor release follow-through: deployed commit `526365d` on Render as `dep-dbuo7u8jo6nc73amofm0` and observed Deploy succeeded / Live. Initial overlapping deployments stalled on single-engine ownership. Used a service stop/resume and then released only the positively identified prior engine database session during the final handover; did not delete rooms or alter classifier/provider configuration. Production readiness returned true. A dedicated two-client production room received automatic Actor answers in rounds 1 and 2 without player chat (first response about 4.6 seconds; second about 6 seconds after round transition), and test clients left afterward.

Actor round participation fix: found that only player chat scheduled Actor turns; starting or advancing a round did not. Added guaranteed scheduling for round questions, a latest-round pending queue when a turn is in flight, and stale-round reply rejection. Reduced chat cooldown to 4 seconds, reading delay to 350–1200 ms and planned composing delay to at most 5 seconds. Successful replies clear stale Actor error banners. Added a real Socket.IO integration check for successive automatic round answers and a round transition during a pending reply. Server suite: 23 passed, 1 isolated PostgreSQL test skipped. Render deployment requires account sign-in; do not describe this change as live until verified there.

Reference-based academic report: created `endterm content/PickMe_AI_Report_Vishesh_Gupta_240692.pdf` with the supplied Symbio report as a structural reference. Added a personalised cover, declaration and abstract, contents, project-specific data and methodology, architecture/workflow diagrams, PEAS, main course mappings, stored-model results, actual interface captures, limitations, references and appendix. Verified 19 rendered pages and page numbering. Re-ran server checks (22 passed, 1 skipped), client checks (10 passed) and ML release checks (9 passed); documented the skipped database test and the small curated classifier evaluation without broad detection claims. Reproducible builder: `scripts/build_project_report.py`.

Projector readability follow-up: confirmed GitHub and production matched `550617c`, then enlarged slide 2 overview text and labels and slide 3 PEAS cells, agent names and environment descriptions. The PEAS table now uses its available height instead of leaving blank space below small rows. Changes are scoped to slides 2–3 with short-screen and mobile adjustments.

WhatsApp passcode follow-up: invite links now carry the passcode in the URL fragment, which is not sent in the page request to the hosting server. The join form pre-fills it alongside the room code while retaining explicit join confirmation. Verified missing passcodes and special-character round trips; client lint, ten tests and production build passed. Previously sent links still require manual passcode entry.

WhatsApp invites and release: published the existing showcase as commit `5af9c81` to production, then added a lobby WhatsApp share action with an encoded join link and room credentials in the message. The join page pre-fills the room code without automatically joining; passcodes stay out of the join URL. Existing copy/paste invites remain compatible. Added invite round-trip and encoding tests; all ten client tests, lint and build passed before the feature release.

Speaking script synchronisation: rewrote the existing `endterm content/AI_SYLLABUS_PPT_PRESENTATION_SLIDES.md` around the current ten slide titles. Added concise page-wise scripts, demo actions, four main course-topic mappings and short viva answers. Removed stale preview descriptions and unsupported algorithm/security claims.

Presentation refinement: removed the proposed presenter-guidance callouts following user feedback. Simplified the main slide text and course-topic descriptions directly, corrected the Actor validation guarantee, and replaced stretched panel layouts with content-sized cards and consistent spacing. Client lint and production build passed.

Local startup launcher: Added root `Start PickMe.cmd` backed by `scripts/start-local.ps1`. It starts the frontend, backend and ML service in hidden processes, reuses healthy services, checks readiness, writes startup logs under `tmp/service-logs`, and opens the game and showcase. Started all three locally and verified their HTTP health endpoints; repeated startup to confirm existing processes are reused.

- [x] Use the DEBRIEF slide as the spacing reference; add balanced overview cards, fuller project context and consistent light-theme margins across the deck.
- [x] Replace preview iframes with captured project screenshots and retain links to the working game; support direct slide links via `?slide=1` through `?slide=10`.
- [x] Audit presentation claims against the Actor service, feature extractor and stored classifier. Correct reply gates, pacing, measured sample features, score explanation and efficiency formula; remove unsupported security and algorithm claims.
- [x] Visually review all ten slides at 1440×900 and check the narrow-screen layout; add stacked layouts, constrained grid widths and reduced-motion support.
- [x] Run client lint and production build successfully.

Work log: Revised the existing web showcase to improve content density and visual consistency while keeping examples grounded in the actual implementation. The classifier slide explicitly identifies its small evaluation dataset and treats suspicion as a clue.

- [x] Restored authentic PickMe light-theme design system (`#f6f4ef`, `#cf3156`, clean borders and shadows) in `client/src/pages/ShowcasePage.jsx` and `client/src/pages/showcase.css`.
- [x] Retained all dynamic interactive features: live browser iframes (`/` and `/create`), 6-step flow animator with auto-play, 6-step actor pipeline with live typing indicator, dynamic round slider dial with real-time CSP constraint calculation, 3D tilted question card deck, and interactive suspect elimination simulator (pruning candidates from 4 → 3 → 2 with strike deductions).
- [x] Removed all childish avatar illustrations (`forest-spirits.png`); replaced with tactical Lucide SVG icons (`Bot`, `User`, `UserCheck`, `Shield`).
- [x] Added prominent 4-agent PEAS Framework Table (Actor AI, Detective AI, Game Engine, Human Operative) alongside agent taxonomy tags.
- [x] Structured strictly into 10 non-scrollable presentation slides designed for live presentation via keyboard arrows (`←` / `→`) and full-screen mode.
- [x] Verified zero JSX/esbuild syntax errors, clean Vite production build (0 errors in 4.00s), 8/8 client unit tests passed, 22/22 server tests passed.

Work log: Fixed the broken presentation compilation error caused by raw LaTeX curly braces and restored the complete, high-fidelity PickMe UI with all dynamic and interactive features intact. Replaced childish images with sleek tactical agent badges. Structured into exactly 10 full-screen non-scrollable presentation slides with arrow-key navigation for the course evaluation viva. All tests pass cleanly.

Layout & Overlap Hardening (17 November 2026):
- Excluded global Game `<Navbar />` and footer from mounting on `/showcase` route in `App.jsx`, permanently eliminating top navbar overlap.
- Fixed Slide 1 live home preview loading: removed `loading="lazy"`, made `.sc-split` fill container height, and calculated live scaling based on available viewport so scale is always active.
- Fixed Preview div width: constrained outer `.sc-preview` frame dynamically to match the 1.6:1 aspect ratio of the scaled web interface, eliminating extra side space on Slide 1 & Slide 2.
- Fixed Slide 3 PEAS table overlap: placed table and Taxonomy cards into strict non-overlapping CSS grid rows (`minmax(0, 1fr) auto auto`) with compact padding and sticky table headers. Production build clean in 4.40s.

Rich Content & Telemetry Expansion for Slides 5, 6, 7 & 9 (17 November 2026):
- Slide 5 (FLOW): Expanded all 6 stages into comprehensive objects with operational descriptions, Game Engine Invariants, and AI Syllabus principles. Added mathematical CSP scaling formula and efficiency calculation to the bottom branches.
- Slide 6 (ACTOR): Expanded all 6 pipeline stages into rich models with explicit architectural mechanisms, Minsky Frame Theory representations, and mathematical rules / probability formulas. Added structured subcards and rule pills.
- Slide 7 (DETECTIVE): Upgraded 01 Observations with live measured telemetry (latency delta, length, uppercase ratio); upgraded 02 Features to display all 8 extracted values with significance; upgraded 03 Inference to show full Logistic Regression dot product, Sigmoid activation, score calibration, and a 3-pillar explainability bar.
- Slide 9 (THE PICK): Upgraded 4 suspect cards into forensic dossiers with polygraph gauges (LOW/MED/HIGH) and interrogated alibis; added live search-space pruning telemetry (|S| candidates, branch elimination count, efficiency score formula). Clean build in 5.35s; 8/8 tests passed.

Syllabus Presentation Slides & Viva Script Synchronization (17 November 2026):
- Fully rewritten `endterm content/AI_SYLLABUS_PPT_PRESENTATION_SLIDES.md` to achieve 100% 1-to-1 synchronization with the interactive web deck at `/showcase` (`ShowcasePage.jsx`).
- Re-indexed all 10 slides in exact order: 01 BRIEF, 02 INTEL, 03 PEAS, 04 LOADOUT, 05 FLOW, 06 ACTOR, 07 DETECTIVE, 08 PRESSURE, 09 THE PICK, 10 DEBRIEF.
- Transcribed all exact component structures, case file codes, visual layout blueprints, mathematical formulas (CSP scaling, Minsky Frame hashing, Sigmoid Logistic Regression, Hypothesis Pruning), empirical metrics, and source file mappings.
- Authored comprehensive 1 to 1.5-minute viva defense scripts for each slide tailored for confident oral presentation during the CSE3705 evaluation.

Dedicated AI Syllabus Explanatory Document Creation (18 November 2026):
- Created `endterm content/AI_SYLLABUS_TOPICS_EXPLAINED.md`: A comprehensive, standalone guide breaking down all AI syllabus topics utilized in PickMe.
- Covers 12 core sections: Social Turing Test, 4-Agent PEAS Framework, Environment Taxonomy, Minsky's Frame Theory & Deductive Reasoning, Dynamic CSPs & Fisher-Yates Fair Scheduling, FSM State-Space & Hypothesis Search Pruning, 8-D Linguistic Feature Extraction & Supervised Logistic Regression, Generative vs. Discriminative Duality (Conceptual GAN), Transformer Self-Attention Budgeting ($\mathcal{O}(N^2)$ mitigation), Responsible AI & Prompt Injection Guardrails, Academic Integrity Matrix (Implemented vs. Theory), and Course Outcomes (CO1–CO3) fulfillment with a viva Q&A cheat sheet.
