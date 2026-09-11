# PHASED_BUILD_PLAN.md — Step-by-Step Development Roadmap

This roadmap breaks the creation of **PickMe** into **5 structured phases**. Each phase details what is built, the technology used, the underlying AI/computer science theory, and actionable verification checkpoints.

---

## 🗺️ Roadmap At-A-Glance

```
Phase 1 ──▶ Phase 2 ──▶ Phase 3 ──▶ Phase 4 ──▶ Phase 5
Frontend    Game Core   Dual AI      Strike, Pick  Testing,
HUD & UI    & CSP Engine Pipeline    & Victory     Polish & Demo
```

---

## 📍 Phase 1: Interactive Frontend HUD & Room Configuration


### 🎯 Objective
Create a responsive web interface featuring the Interrogation Room, Suspect Cards, Live Suspicion Meters, Chat Feed, and Room Settings Modal.

### 🛠️ Tech Stack & Tools
* **Frontend:** React 18, Vite, Tailwind CSS
* **Icons & Animation:** Lucide React, Framer Motion
* **Styling Theme:** Cyberpunk Dark Interrogation aesthetic (dark navy/slate background, neon cyan/amber accents, glowing gauges).

### 💡 What You Will Learn
* Modern Component Architecture in React (Hooks, Context, modular component breakdown).
* Glassmorphic UI design and animated real-time UI data visualization (meters, countdown bars).

### 📝 Step-by-Step Tasks
1. **Initialize Vite Project:** Setup React + Vite + Tailwind CSS in `client/`.
2. **Design Tokens & Theme:** Configure color schemes (`slate-950`, `cyan-400`, `amber-500`, `rose-500`, glass gradients) in `tailwind.config.js`.
3. **Build Core Components:**
   * `RoomHeader`: Room ID, Game Mode badge, Difficulty indicator, Round counter.
   * `TimerConstraintBar`: Visual countdown bar + Minimum Word requirement indicator.
   * `StrikeTracker`: Strike counter icons with shatter/fracture animations.
   * `SuspectCard`: Suspect avatar, name, status badge (*Active* / *Cleared* / *Targeted*), Pick button, and Suspicion Gauge.
   * `InterrogationChat`: Live conversation stream with Tier question banners and timestamped dialogue.
   * `PickModal`: Confirmation dialog before committing a critical accusation.
4. **Mock State Test:** Wire up sample suspects and chat messages to test UI reactivity.

### ✅ Verification Checkpoint
* [ ] Frontend compiles cleanly with `npm run dev`.
* [ ] Mode toggle changes UI elements dynamically (shows/hides Pick Score gauge).
* [ ] Responsive on both desktop and mobile viewports.

---

## 📍 Phase 2: Game State Machine & CSP Difficulty Engine

### 🎯 Objective
Build the Node.js/Express backend to manage rooms, assign secret roles, enforce round progression, and dynamically compute Constraint Satisfaction scaling formulas.

### 🛠️ Tech Stack & Tools
* **Backend:** Node.js, Express.js, CORS, UUID
* **Logic:** Pure TypeScript/JavaScript state machine

### 💡 What You Will Learn (AI Concept: Constraint Satisfaction & Planning)
* Modeling real-time conversational pressure as a formal **Constraint Satisfaction Problem (CSP)**.
* Implementing state-machine patterns for multiplayer room lifecycle management.

### 📝 Step-by-Step Tasks
1. **Initialize Server:** Setup Express server in `server/` with REST routing.
2. **Room Management Engine:**
   * Room creation handler with toggle for `ALL_HUMAN`, `AI_INFILTRATOR`, and `SOLO`.
   * Secret role assigner: randomly selects 1 suspect as `The Hidden One` without leaking the identity to client states.
3. **CSP Dynamic Scaling Logic:**
   * Implement mathematical formulas:
     * $\text{Timer}(r) = \max(15, T_0 - 5 \times (r-1))$
     * $\text{MinWords}(r) = W_0 + 5 \times (r-1)$
     * $\text{Tier}(r) = \min(3, \text{StartingTier} + \lfloor(r-1)/3\rfloor)$
4. **Tier Question Bank:**
   * Create structured JSON bank of 40+ curated Tier 1 (Icebreaker) and Tier 2 (Scenario) questions.
5. **API Contract Verification:**
   * Connect Frontend `client/` to Backend `server/` endpoints (`/api/rooms/create`, `/api/rooms/join`, `/api/rooms/:id/state`).

### ✅ Verification Checkpoint
* [ ] Creating a room returns valid state without revealing `hiddenOneId`.
* [ ] Advancing rounds correctly applies timer and minimum word constraints.

---

## 📍 Phase 3: The Dual-AI Engine (Actor vs. Detective)

### 🎯 Objective
Integrate the Generative LLM Actor (simulating imperfect human personas) and build the Python `scikit-learn` Logistic Regression Detective classifier to compute live Pick Scores.

### 🛠️ Tech Stack & Tools
* **Actor AI:** Anthropic Claude / OpenAI API with persona prompt conditioning.
* **Detective AI:** Python 3, `scikit-learn`, `numpy`, `flask`/`fastapi`.
* **Data:** Synthetic & collected conversation dataset (~200 samples).

### 💡 What You Will Learn (AI Concept: Turing Test & GAN Dynamics)
* **Adversarial Setup (GAN Analogy):** The Actor acts as the *Generator* (mimicking humans) while the Detective acts as the *Discriminator* (evaluating linguistic signatures).
* **Supervised Feature Engineering:** Extracting NLP features (Type-Token Ratio, Punctuation Density, Typing Delays, Sentence Complexity) to train a linear decision boundary.

### 📝 Step-by-Step Tasks
1. **Actor Persona Engine:**
   * Design 6+ unique character personas with distinct quirks, occupations, and communication habits.
   * Add simulated human jitter (variable delay before bot response).
2. **Detective Feature Extractor:**
   * Build feature extraction pipeline in Python (`ml_service/feature_extractor.py`):
     * Word count, Type-Token Ratio (lexical diversity), Punctuation density, Capitalization ratio, Response latency.
3. **Train Classifier:**
   * Train a `LogisticRegression` model in `scikit-learn` on labeled human vs. AI dialogue.
   * Export serialized model (`pickme_classifier.joblib`).
4. **ML Microservice API:**
   * Expose `/api/classify` endpoint returning probability $P(\text{AI})$ as a normalized 0–100 **Pick Score**.
5. **Full Pipeline Integration:**
   * Server automatically forwards incoming messages to ML service and broadcasts updated Pick Scores to the Frontend HUD.

### ✅ Verification Checkpoint
* [ ] Bots produce in-character, conversational responses with human-like delays.
* [ ] ML service returns real-time suspicion scores reflecting message complexity and timing.

---

## 📍 Phase 4: Pick, Prune & Victory Evaluation

### 🎯 Objective
Complete the core social deduction loop: accusation verification ("Pick"), suspect pool pruning (Search Space reduction), strike deductions, and efficiency-based victory scoring.

### 🛠️ Tech Stack & Tools
* **Backend:** Node.js game rule evaluator.
* **Frontend:** Victory/Defeat modals, Efficiency Score calculation, animations.

### 💡 What You Will Learn (AI Concept: State-Space Search & Heuristics)
* **Tree Pruning:** How wrong picks eliminate branches in the search space, transforming the suspect list from $N \to N-1$.
* **Heuristic Search:** How Pick Score acts as a heuristic guiding human players toward the goal state faster.

### 📝 Step-by-Step Tasks
1. **Accusation Handler (`POST /api/rooms/:id/pick`):**
   * If target == `hiddenOneId`:
     * Transition room state to `VICTORY`.
     * Compute `FinalScore` based on remaining strikes, time elapsed, and message efficiency.
   * If target != `hiddenOneId`:
     * Flag target suspect as `isCleared = true`.
     * Decrement strikes (`strikesRemaining -= 1`).
     * If `strikesRemaining === 0` $\to$ Transition room state to `DEFEAT` and unmask Hidden One.
2. **Frontend Suspect Card Updates:**
   * Grey out and mark innocent suspects with a verified "CLEARED" stamp.
   * Play strike loss audio-visual feedback.
3. **End-Game Screen & Post-Mortem:**
   * Display suspect breakdown, message history analysis, and efficiency rank (e.g., *Grand Detective*, *Senior Investigator*, *Rookie*).

### ✅ Verification Checkpoint
* [ ] Correct pick ends the game with a calculated score.
* [ ] Incorrect pick clears the suspect and deducts a strike.
* [ ] 0 strikes triggers defeat and reveals the true identity.

---

## 📍 Phase 5: Balancing, Multiplayer Sync & Demo Polish

### 🎯 Objective
Refine balance, polish animations, add sound effects, test across all 3 game modes, and prepare a presentation demo.

### 🛠️ Tech Stack & Tools
* **Sync (Optional Stretch):** Firebase Realtime Database / Socket.io for live multi-human rooms.
* **Polish:** Howler.js (subtle UI sound effects), Tailwind gradients, Vercel/Render deployment configs.

### 💡 What You Will Learn
* Full-stack deployment and real-world system optimization.
* Game balancing: tuning strike counts, timer windows, and classifier sensitivity.

### 📝 Step-by-Step Tasks
1. **Game Balance Tuning:** Playtest Solo and AI Infiltrator rooms to ensure neither bots nor humans have an unfair edge.
2. **Micro-interactions:** Add smooth hover effects, typing indicators ("Marcus is typing..."), and terminal scanline effects.
3. **Playtesting & Edge Cases:**
   * Handle edge cases: single word messages violating CSP constraints, disconnections, timer expiration.
4. **Coursework Presentation Guide:**
   * Create demo script mapping game events to Semester 5 AI syllabus topics.

### ✅ Verification Checkpoint
* [ ] All 3 room modes (All-Human, AI Infiltrator, Solo) work end-to-end.
* [ ] Clean deployment or local runner script ready for presentation.
