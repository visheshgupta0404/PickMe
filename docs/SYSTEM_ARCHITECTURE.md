# SYSTEM_ARCHITECTURE.md — Technical Architecture & Implementation Spec

---

## 1. System Architecture Overview

PickMe consists of three decoupled components communicating via REST and WebSocket protocols:

```
┌─────────────────────────────────────────────────────────┐
│              Frontend Web Client (React + Vite)         │
│  - Interrogation HUD, Live Suspicion Gauge, Chat Terminal│
│  - Strike Bar, Round Timer, Suspect Cards               │
└───────────────────────────┬─────────────────────────────┘
                            │ (HTTP REST / WebSockets)
                            ▼
┌─────────────────────────────────────────────────────────┐
│            Backend Game Server (Node.js + Express)      │
│  - Room Management & Session State Machine               │
│  - Strike Tracker & Pruning Engine                      │
│  - Bot Orchestrator & Dispatcher                        │
└─────────────┬─────────────────────────────┬─────────────┘
              │ (Prompt Dispatch)           │ (Feature Vector / Text)
              ▼                             ▼
┌──────────────────────────────┐ ┌──────────────────────────────┐
│       Actor AI Engine        │ │      Detective ML Service    │
│  (Claude / OpenAI API)       │ │  (Python + scikit-learn)     │
│  - Persona Injection         │ │  - Feature Extraction Engine │
│  - Human-like Delay & Jitter │ │  - Logistic Regression Model │
│  - Typo & Flaw Simulation    │ │  - Pick Score Calculation    │
└──────────────────────────────┘ └──────────────────────────────┘
```

---

## 2. Component Specifications

### 2.1 Frontend Client (`client/`)
* **Framework:** React 18 + Vite
* **Styling:** Tailwind CSS (Cyberpunk/Dark Modern Interrogation aesthetic)
* **Animation:** Framer Motion (Accusation pulse, Strike deduction fracture effect, Gauge changes)
* **Icons:** Lucide React
* **State Management:** React Context + Custom Hooks (`useGameEngine`, `useInterrogationChat`, `useSuspects`)

### 2.2 Backend Game Server (`server/`)
* **Runtime:** Node.js + Express
* **Responsibilities:**
  1. Room creation and lobby management (Mode toggle: All-Human vs AI Infiltrator vs Solo).
  2. Secret role allocation (assigning `isHiddenOne: true` privately).
  3. Turn timer and CSP parameter escalation calculation.
  4. Strike verification and victory/defeat evaluation.
  5. Proxying messages to the Python Detective ML microservice and calling Actor LLM APIs.

### 2.3 Detective AI Microservice (`ml_service/`)
* **Runtime:** Python 3.10+ (FastAPI or Flask)
* **Library:** `scikit-learn`, `numpy`, `pandas`
* **Model Type:** Binary Logistic Regression classifier ($P(\text{AI} \mid X)$).
* **Input Features ($X$):**
  1. `response_time_sec`: Time elapsed between question/prior message and response.
  2. `char_count`: Character length of the message.
  3. `word_count`: Total words in the response.
  4. `type_token_ratio`: Measure of vocabulary diversity ($\frac{\text{unique tokens}}{\text{total tokens}}$).
  5. `punctuation_density`: Ratio of punctuation marks to character count.
  6. `uppercase_ratio`: Ratio of uppercase characters (detecting casual vs robotic capitalization).
  7. `avg_sentence_length`: Average words per sentence.
  8. `typo_frequency`: Count of deliberate or accidental spelling mistakes.

---

## 3. Data Models & Schemas

### 3.1 Room & Game Session Schema
```json
{
  "roomId": "ROOM-7821",
  "roomType": "AI_INFILTRATOR", 
  "difficulty": "MEDIUM",
  "status": "IN_PROGRESS",
  "currentRound": 1,
  "roundTimer": 60,
  "minWordsRequired": 20,
  "topicTier": 2,
  "strikesRemaining": 2,
  "maxStrikes": 2,
  "createdAt": "2026-09-10T20:00:00Z",
  "players": [
    {
      "id": "player_1",
      "name": "Alex (You)",
      "isBot": false,
      "isHost": true,
      "isCleared": false,
      "pickScore": 12.4
    },
    {
      "id": "bot_1",
      "name": "Marcus Vance",
      "isBot": true,
      "personaId": "persona_marcus_journalist",
      "isCleared": false,
      "pickScore": 68.9
    }
  ],
  "hiddenOneId": "bot_1" 
}
```

### 3.2 Chat Message Schema
```json
{
  "messageId": "msg_9012",
  "roomId": "ROOM-7821",
  "senderId": "bot_1",
  "senderName": "Marcus Vance",
  "content": "Honestly, I'd probably secure the perimeter first before touching the wallet.",
  "timestamp": 1726000000,
  "responseTimeSec": 3.4,
  "tier": 2,
  "pickScore": 72.5
}
```

---

## 4. REST & WebSocket API Specification

### 4.1 Room Management Endpoints
* `POST /api/rooms/create`
  * **Body:** `{ roomType: "SOLO" | "AI_INFILTRATOR" | "ALL_HUMAN", difficulty: "EASY" | "MEDIUM" | "HARD", botCount: 3 }`
  * **Response:** `{ roomId, sessionToken, roomState }`
* `POST /api/rooms/join`
  * **Body:** `{ roomId, playerName }`
  * **Response:** `{ sessionToken, roomState }`
* `GET /api/rooms/:roomId/state`
  * **Response:** `{ roomState }` (excluding `hiddenOneId` to prevent client-side inspection cheats)

### 4.2 Interrogation & Action Endpoints
* `POST /api/rooms/:roomId/message`
  * **Body:** `{ senderId, content, responseTimeSec }`
  * **Action:** Validates minimum word constraint $\to$ Calls ML service for Pick Score $\to$ Triggers bot response queue if bots are in room.
* `POST /api/rooms/:roomId/pick`
  * **Body:** `{ accuserPlayerId, accusedSuspectId }`
  * **Action:** Evaluates if `accusedSuspectId === hiddenOneId`.
    * If TRUE $\to$ Returns `{ result: "VICTORY", finalScore, hiddenOneId }`.
    * If FALSE $\to$ Prunes suspect (`isCleared = true`), deducts strike (`strikesRemaining -= 1`), checks defeat condition.

### 4.3 Detective ML Service API
* `POST /api/classify`
  * **Host:** `http://localhost:5001/api/classify`
  * **Body:**
    ```json
    {
      "text": "Honestly, I'd probably secure the perimeter first...",
      "responseTimeSec": 3.4,
      "roundNumber": 2
    }
    ```
  * **Response:**
    ```json
    {
      "pickScore": 72.5,
      "probabilityAI": 0.725,
      "extractedFeatures": {
        "wordCount": 10,
        "typeTokenRatio": 0.9,
        "avgSentenceLength": 10.0,
        "typoFrequency": 0
      }
    }
    ```

---

## 5. The Actor AI (Persona Conditioning)

Bots in PickMe are not dry assistants; they are **flawed, human-like characters**.

### Persona Prompt Template
```
You are playing {persona_name}, a {profession} participating in a social deduction interrogation game.
Backstory & Secrets: {backstory}
Speech Quirks: {speech_quirks} (e.g., occasional slang, typos, hesitancy, short pauses).
Deception Status: {is_hidden_one ? "You are THE HIDDEN ONE. Avoid getting caught. Deflect suspicion subtly." : "You are an INNOCENT civilian. Answer honestly but defend yourself if pressed."}

Current Interrogation Constraint:
- Minimum words: {min_words}
- Current Question: {current_question}

Rules:
- Respond in character. Never mention you are an AI or language model.
- Mimic natural chat cadence (use lowercase, casual contractions, natural pauses).
```

---

## 6. Security & Anti-Cheat Invariants
1. **Server-Side Authority:** `hiddenOneId` is NEVER exposed to the frontend payload until the game reaches a terminal state (`VICTORY` or `DEFEAT`).
2. **Payload Sanitization:** Accusations and message constraints are verified on the Express server.
