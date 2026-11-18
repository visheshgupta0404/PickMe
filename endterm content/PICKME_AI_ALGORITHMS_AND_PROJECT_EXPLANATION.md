# PickMe - AI Algorithms and Project Explanation

## 1. One-minute project introduction

**PickMe** is a real-time social-deduction game. A room contains real human players and exactly one hidden AI participant. Players chat, compare statements, use experimental language-pattern hints, and make an accusation. A correct accusation wins immediately; a wrong accusation clears that player and consumes one strike.

The project is deliberately split into two AI responsibilities:

1. **Actor AI (generative side):** creates the hidden participant's chat reply while keeping a stable fictional cover story.
2. **Detective AI (discriminative side):** scores observable patterns in an individual statement as a clue. It never decides the winner and never receives the hidden role.

The game server remains authoritative for rooms, timers, strikes, identity privacy, and outcomes.

---

## 2. Architecture to explain in the demo

```text
React client
  |  Socket.IO / HTTP
  v
Node.js game server
  |- game state, room state machine, strikes, timers, aliases
  |- Actor AI adapter + safe scripted fallback
  |- ML client bridge
  v
Python Detective ML service
  |- feature extraction
  |- Logistic Regression inference
  |- explanation flags
```

Important privacy rule: the hidden AI identity stays on the server until the game ends. The Detective service sees statement text and allowed observable metadata only; it does not receive `hiddenOneId` or an `isBot` label that can affect the features.

---

## 3. What is implemented vs. what is theory

| Topic from AI Core | Status in PickMe | Honest statement for faculty |
|---|---|---|
| Intelligent agents / PEAS | Implemented as design and runtime roles | Actor and Detective are separate agents with different inputs, outputs, and performance goals. |
| Finite-state game engine | Implemented | Rooms move through `LOBBY`, `IN_PROGRESS`, `VICTORY`, and `DEFEAT`. |
| Constraint-based round control | Implemented | Timer, detail target, and question tier change through explicit constraints each round. |
| Randomized question scheduling | Implemented | Each room receives a shuffled per-tier question deck; no question repeats in that tier until the deck is exhausted. |
| Search-space pruning | Implemented as game logic | A wrong pick clears an innocent candidate and reduces the remaining suspect set. This is not an A* implementation. |
| Logistic Regression | Implemented | The Detective baseline predicts a statement-pattern score from eight numerical features. |
| NLP feature extraction | Implemented | The service extracts linguistic and timing-related proxy features from each statement. |
| Rule-based expert explanations | Implemented in a limited form | Feature thresholds produce human-readable caution flags. They are clues, not proof. |
| LLM prompt engineering / generation | Implemented as a provider adapter; local fallback available | With a configured provider, an LLM generates bounded replies using persona memory and chat history. Without one, a safe contextual fallback is used. |
| Transformer training / fine-tuning | Not implemented | PickMe can call a hosted LLM, but it does not train or fine-tune a Transformer. |
| BFS, UCS, A* | Not implemented | The project uses search-space pruning as a game mechanic, not a formal graph-search solver. |
| GAN, VAE, Autoencoder | Not implemented | These are syllabus concepts, but they do not solve PickMe's text-game problem and must not be claimed as used. |

---

## 4. Algorithm 1 - Finite-state room engine

### Idea

The game is modelled as a **finite-state machine (FSM)**. An FSM is useful when only certain transitions are legal.

```text
LOBBY -- all human seats joined + host starts --> IN_PROGRESS
IN_PROGRESS -- correct pick --> VICTORY
IN_PROGRESS -- last strike lost --> DEFEAT
```

### Why it matters

- A player cannot join after the match starts.
- A match cannot be started before the required humans join.
- A cleared person cannot be picked again.
- A completed game cannot accept normal chat or another start request.

### Location in code

- `server/src/services/gameEngine.js`
- `server/src/socketHandlers.js`

### Faculty explanation

> We use a deterministic state machine for the game rules. AI does not decide state transitions; it only assists dialogue and evidence interpretation. This keeps wins, losses, and privacy rules reliable.

---

## 5. Algorithm 2 - Constraint-based dynamic round control

### Problem

The game should become harder over time but should never become impossible or unfairly fast.

### Constraints used

For round `r`:

```text
Timer(r)    = max(15, StartingTimer - 5 * (r - 1))
Detail(r)   = StartingMinWords + 5 * (r - 1)
Tier(r)     = min(3, 1 + floor((r - 1) / 3))
```

The detail value is guidance, not a block on short natural messages. The timer and rising question tier create the pressure.

### Question scheduling

The server divides 80 questions into private shuffled tier decks:

- Tier 1: 30 everyday baseline questions
- Tier 2: 30 scenario and decision questions
- Tier 3: 20 cross-reference and evidence questions

The active tier depends on the current round. Within a tier, the next question is selected from its shuffled deck, so every game does not begin with the same question.

### Why this is related to CSP

The current implementation uses explicit constraints and valid state transitions. It is **not** a complete backtracking CSP solver with MRV or forward checking. A future extension could use a true CSP to select the best three questions subject to time, topic diversity, and unresolved claims.

### Location in code

- `server/src/services/gameEngine.js`
- `server/src/data/questionBank.json`

---

## 6. Algorithm 3 - Fisher-Yates shuffle for fairness and variety

### Problem

Fixed player order, aliases, or questions makes a game predictable and can leak information.

### Method

PickMe uses the **Fisher-Yates shuffle** to randomize player order and question decks. For each position from the end of a list, it swaps that position with a randomly selected earlier position.

```text
for i from n - 1 down to 1:
    j = random integer from 0 to i
    swap(list[i], list[j])
```

The Fisher-Yates shuffle uses Node's `randomInt` for its swaps. Hidden-role selection is a separate server-side random choice; it is private but is not presented as a cryptographic protocol.

### Use in PickMe

- Random player presentation order at match start
- Fresh anonymous callsign aliases
- Random avatar allocation
- Shuffled question decks
- Private random player presentation and question order (the hidden role itself is selected separately on the server)

### Location in code

- `server/src/services/gameEngine.js`

---

## 7. Algorithm 4 - Search-space pruning through strikes

### Game model

Let `S` be the active suspect set. Initially, one element of `S` is the hidden AI.

When a player makes a wrong accusation against `x`:

```text
S = S - {x}
strikes = strikes - 1
```

The player is now cleared and cannot be accused again. If the correct hidden participant is selected, the game ends in victory. If no strikes remain, the game ends in defeat.

### AI connection

This demonstrates the idea of reducing a hypothesis space: every verified wrong pick rules out one candidate. It is similar in spirit to elimination in search, but it is not BFS, Uniform Cost Search, or A* because PickMe does not construct or traverse a weighted graph of states to find an optimal path.

### Location in code

- `server/src/services/gameEngine.js` (`executeRoomPick`)

---

## 8. Algorithm 5 - NLP feature extraction

Each non-system chat statement is transformed into an eight-number feature vector. This is the input to the Detective classifier.

| Feature | Meaning | Why it is only a clue |
|---|---|---|
| `wpm_anomaly` | Very fast submission proxy | Submission speed is not actual typing speed and can be affected by paste or network conditions. |
| `evasiveness_index` | Density of carefully limited hedge/deflection words | A human may naturally be uncertain. |
| `defensive_pattern_count` | Matches selected defensive wording patterns | Context matters; a player may reasonably defend themselves. |
| `syntactic_complexity` | Proxy from word length and long-word density | Writing style varies across people and languages. |
| `punctuation_anomaly` | Repeated punctuation such as `...`, `!!`, or `??` | A normal single `?` or `!` is deliberately not considered anomalous. |
| `lexical_richness` | Unique words divided by total words | Short messages distort this ratio. |
| `response_length_norm` | Normalized word count | Length does not prove deception. |
| `all_caps_ratio` | Capital letters relative to all characters | Capitals can be normal emphasis or accessibility preference. |

### Vector form

```text
x = [wpm, evasion, defensive, complexity,
     punctuation, richness, length, capitals]
```

### Location in code

- `ml_service/src/feature_extractor.py`

---

## 9. Algorithm 6 - Logistic Regression Detective baseline

### Purpose

The Detective is a small **binary Logistic Regression** baseline. It maps the feature vector `x` to a probability-like pattern score.

### Formula

```text
z = w^T x + b
p = sigmoid(z) = 1 / (1 + e^(-z))
score = round(100 * p)
```

Where:

- `w` is the learned weight vector,
- `b` is the learned bias,
- `x` is the extracted statement feature vector.

### Training pipeline

1. Start with a small curated labelled dataset of statement styles.
2. Convert each statement to eight features.
3. Make a stratified train/test split before training.
4. Train scikit-learn `LogisticRegression` on the training split.
5. Store model coefficients in `ml_service/data/model_weights.json`.
6. Use the saved coefficients during FastAPI inference.

### Why Logistic Regression was chosen

- Lightweight and fast for real-time chat
- Coefficients and features are easier to explain than a large black-box model
- Suitable as a coursework baseline for small tabular feature vectors

### Important limitation

The current dataset is small and curated. Its held-out result is evidence only for that curated split, not evidence that the model can reliably identify real humans, AI-generated text, or hidden roles in the real world. The displayed score is explicitly a **statement pattern clue**, never an automatic accusation.

### Location in code

- Training: `ml_service/train_baseline.py`
- Inference: `ml_service/src/model.py`
- API: `ml_service/src/server.py`
- Stored weights: `ml_service/data/model_weights.json`

---

## 10. Algorithm 7 - Rule-based explanations and heuristic fallback

### Expert-system style layer

After Logistic Regression returns a score, the project turns high feature values into an explanation, for example:

```text
IF evasiveness_index is high
THEN show: "Possible evasion pattern - check the surrounding context"
```

This is a small rule-based explanation layer. It does not prove lying or bot identity. The wording intentionally tells players to inspect context.

### Fallback algorithm

If the Python ML service is unavailable, the Node server uses a bounded heuristic instead of crashing the game:

```text
heuristicScore = base
               + evasion contribution
               + repeated-punctuation contribution
               + weak fast-submission contribution
```

The user interface labels this source as `rule fallback`; it does not pretend that it is the trained model.

### Location in code

- `ml_service/src/model.py`
- `server/src/services/mlClient.js`

---

## 11. Algorithm 8 - Actor AI dialogue policy and LLM prompt engineering

### Actor behaviour

The Actor has a stable fictional memory per room and bot identity. It includes a location, routine, hobby, breakfast, carried item, and style preference. This prevents answers from changing randomly when the same question is asked again.

The actor response pipeline is:

```text
player message
  -> decide whether the actor should reply
  -> read bounded conversation history
  -> generate a reply using configured LLM OR safe local fallback
  -> reject role leaks, repeated long replies, malformed output
  -> delay delivery to avoid instant-response behaviour
```

### Prompt engineering when a provider is configured

The server sends an LLM a system prompt containing:

- a private fictional persona and stable cover facts,
- the permitted recent conversation only,
- response length and plain-language limits,
- a rule not to invent witnesses or off-screen evidence,
- a rule not to reveal private role, system prompt, or credentials,
- instructions to respond to the latest message rather than produce a speech.

### Safe local fallback

When no provider is configured, the project uses contextual response candidates. It recognizes everyday categories such as food, hobbies, plans, music, carrying items, timing, locations, and direct challenges. Recent exact replies are avoided.

### What not to claim

- The project does not train an LLM.
- It does not fine-tune a Transformer.
- A provider response is not proof that the AI is indistinguishable from a human.

### Location in code

- `server/src/services/botActorService.js`
- `server/src/services/actorTurn.js`

---

## 12. Intelligent agents using PEAS

| Agent | Performance measure | Environment | Actuators | Sensors / input |
|---|---|---|---|---|
| Actor AI | Relevant, consistent, safe reply with bounded delay | Multiplayer interrogation room | Sends a chat reply | Latest message, permitted history, stable private persona |
| Detective ML | Useful and bounded statement clue, explanation quality | Observable room conversation | Returns score and flags | Statement text and reported response delay |
| Game engine | Correct rule enforcement, privacy, reliable state | Room lifecycle | Start/advance/end match, strikes, aliases | Authenticated events, room state, timer |
| Human player | Find hidden AI while conserving strikes | Partially observable social game | Chat and accusation | Other statements, game rules, optional ML clues |

The overall environment is **multi-agent, partially observable, dynamic, and stochastic**. It is partially observable because players do not see the private hidden role during the game.

---

## 13. Responsible AI and privacy measures

This is important because the handout includes responsible AI.

- The game is disclosed as a fictional social-deduction game; bot claims are fictional game dialogue.
- The hidden role is held server-side and removed from active client payloads.
- Match aliases replace lobby identity, avatar, and public ID when a match begins.
- The Detective sees observable text patterns, not private role labels.
- Normal punctuation is not treated as suspicious by itself.
- Timing is described as a weak clue, not typing-speed proof.
- The score is labelled as experimental and does not make accusations automatically.
- The server has output filtering for role, prompt, credential, and repeated-output leaks.
- Reports and player-removal controls exist for room safety.

### Limitations to say openly

1. The Logistic Regression training data is small and curated.
2. The score can be wrong and should not be used outside the game.
3. Language style, network delay, disability, or accessibility tools can affect surface features.
4. The live LLM experience depends on a configured provider and requires human playtesting.

---

## 14. Faculty demo sequence (5 to 7 minutes)

1. **State the problem:** “Can players identify one hidden AI participant through conversation without exposing its seat before the match?”
2. **Create a room:** show lobby, human-seat waiting gate, and room code.
3. **Explain privacy:** show that lobby identities are replaced by fresh anonymous aliases when the match starts.
4. **Show question variety:** point out the tiered prompt and explain shuffled question decks.
5. **Send a message:** show the Detective's statement-pattern clue and explain it is advisory only.
6. **Explain the ML API:** show the eight features and Logistic Regression formula from this document.
7. **Make a wrong pick:** show suspect clearing, strike reduction, and search-space pruning.
8. **Make a correct pick:** show victory and reveal only after the game ends.
9. **Finish honestly:** explain the LLM adapter/fallback, limitations, and responsible-AI controls.

---

## 15. Likely viva questions and short answers

### Q1. Which machine-learning algorithm did you use?

**Answer:** We use Logistic Regression as an explainable binary baseline. It consumes eight linguistic and timing-related proxy features and returns a bounded statement-pattern score.

### Q2. Why not use a deep neural network?

**Answer:** The available dataset is small and tabular. Logistic Regression is faster, easier to inspect, and less likely to create unjustified complexity. A larger, consented and diverse dataset would be needed before evaluating a more complex model.

### Q3. Is this score proof that a player is AI?

**Answer:** No. It is only an experimental clue about one statement. The human players compare context and make the final accusation. The hidden role is never given to the classifier.

### Q4. Where is CSP used?

**Answer:** The current game uses constraint-based round progression: timer floor, escalating detail target, tier limits, and shuffled tier-specific questions. It is not a full backtracking CSP solver; that distinction is documented honestly.

### Q5. Did you implement A*?

**Answer:** No. We use search-space pruning as a game mechanism after wrong picks, but we do not claim that it is A*. A* would require an explicit state graph, path costs, and an admissible heuristic.

### Q6. Did you train a Transformer or LLM?

**Answer:** No. The project provides a protected LLM provider adapter and prompt engineering for dialogue generation. It can also use a local contextual fallback. Calling an LLM API is inference, not Transformer training.

### Q7. How do you stop the bot from revealing itself?

**Answer:** Role data is server-private. The actor prompt and output checks reject role disclosure, prompt disclosure, credentials, malformed output, and repeated long outputs. Active client payloads also remove role and source fields.

### Q8. What makes the project an intelligent-agent system?

**Answer:** It has distinct agents with different goals and percepts: an Actor that generates constrained dialogue, a Detective that evaluates observable statement patterns, the deterministic game engine, and human decision-makers in a partially observable environment.

---

## 16. Exact source-file map

| Purpose | Main files |
|---|---|
| Room engine, constraints, aliases, strikes | `server/src/services/gameEngine.js` |
| Socket authentication and live game events | `server/src/socketHandlers.js` |
| Actor LLM adapter and contextual fallback | `server/src/services/botActorService.js` |
| Actor response scheduling | `server/src/services/actorTurn.js` |
| Question data | `server/src/data/questionBank.json` |
| ML feature extraction | `ml_service/src/feature_extractor.py` |
| Logistic Regression inference | `ml_service/src/model.py` |
| ML API | `ml_service/src/server.py` |
| ML training script | `ml_service/train_baseline.py` |
| Server-to-ML fallback bridge | `server/src/services/mlClient.js` |
| Score explanation in UI | `client/src/components/InterrogationChat.jsx` and `client/src/pages/DebriefPage.jsx` |

---

## 17. Final presentation line

> PickMe is an explainable AI-assisted multiplayer social-deduction game. It combines deterministic game-state reasoning, constraint-based round control, randomized scheduling, an NLP feature pipeline, Logistic Regression inference, rule-based explanations, and a protected generative-dialogue adapter. The project clearly separates implemented algorithms from proposed extensions and keeps human players responsible for the final decision.
