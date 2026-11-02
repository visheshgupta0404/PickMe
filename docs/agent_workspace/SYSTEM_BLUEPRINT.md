# SYSTEM_BLUEPRINT.md — Technical Architecture & Implementation Spec

---

## 1. System Topology & Invariants

```
┌─────────────────────────────────────────────────────────┐
│              Frontend Web Client (React + Vite)         │
│  - Cyberpunk Interrogation HUD, Glassmorphic Terminal   │
│  - Avatar Selector Carousel & Classy Name Randomizer   │
│  - Dynamic Suspicion Gauges, Shatter-Strike Tracker     │
└───────────────────────────┬─────────────────────────────┘
                            │ (HTTP REST / WebSockets)
                            ▼
┌─────────────────────────────────────────────────────────┐
│            Backend Game Server (Node.js + Express)      │
│  - Room Management & Session State Machine               │
│  - Bot Persona & Classy Identity Generator               │
│  - Strike Tracker & Pruning Engine                      │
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

## 2. Identity, Avatar & Classy Name Catalog

### 2.1 Classy Name Presets
* **First Names:** `["Julian", "Alistair", "Vivienne", "Damian", "Genevieve", "Evelyn", "Roman", "Beatrice", "Cassandra", "Dominique", "Lucian", "Sterling", "Valerian", "Soren", "Kaelen"]`
* **Surnames:** `["Sterling", "Cross", "Sinclair", "Mercer", "Callahan", "Finch", "DuPont", "Thorne", "Croft", "Shaw", "Montgomery", "Blackwood", "Vex", "Draven", "Holloway"]`

### 2.2 Avatar Catalog
* `avatar_noir_fedora`: Classic noir silhouette with glowing cyan rim light.
* `avatar_cyber_visor`: High-tech holographic eye visor analysis unit.
* `avatar_velvet_mask`: Enigmatic mask with gold & crimson accents.
* `avatar_chrome_synth`: Sleek cybernetic humanoid profile.
* `avatar_trenchcoat_agent`: Streetwise detective with luminous collar.
* `avatar_journalist_mic`: Charismatic investigator with modern styled look.

---

## 3. Data Models & Schemas

### 3.1 Player Schema
```typescript
interface Player {
  id: string;
  name: string;              // e.g. "Julian Sterling"
  avatarKey: string;         // e.g. "avatar_noir_fedora"
  isBot: boolean;
  personaId?: string;        // e.g. "persona_art_dealer"
  isHost: boolean;
  isCleared: boolean;        // true when cleared of suspicion via strike deduction
  pickScore: number;         // 0 to 100 (ML Detective score)
}
```

### 3.2 Room State Schema
```typescript
interface RoomState {
  roomId: string;
  roomType: 'AI_INFILTRATOR';
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  status: 'LOBBY' | 'IN_PROGRESS' | 'VICTORY' | 'DEFEAT';
  currentRound: number;
  roundTimerSeconds: number;
  minWordsRequired: number;
  topicTier: 1 | 2 | 3;
  strikesRemaining: number;
  maxStrikes: number;
  players: Player[];
  activeQuestion?: {
    tier: number;
    text: string;
  };
  // Server-side private secret:
  hiddenOneId: string;
}
```

### 3.3 Chat Message Schema
```typescript
interface ChatMessage {
  messageId: string;
  roomId: string;
  senderId: string;
  senderName: string;
  avatarKey: string;
  // Private server-side field. It is never included in active-match client payloads.
  isBot: boolean;
  content: string;
  timestamp: number;
  responseTimeSec: number;
  tier: number;
  pickScore?: number;
}
```

---

## 4. REST API Contract

| Method | Endpoint | Request Body | Response Payload | Description |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/rooms/create` | `{ roomType, difficulty, botCount, hostName, avatarKey }` | `{ roomId, sessionToken, roomState }` | Initializes room with custom host identity and classy bot personas. |
| `POST` | `/api/rooms/join` | `{ roomId, playerName, avatarKey }` | `{ sessionToken, roomState }` | Adds player to room. |
| `GET` | `/api/rooms/:id/state` | None | `{ roomState }` (sanitized) | Returns current room state without `hiddenOneId`. |
| `POST` | `/api/rooms/:id/message` | `{ senderId, content, responseTimeSec }` | `{ message, updatedPickScore, roomState }` | Validates minimum word CSP constraint $\to$ Calls ML service $\to$ Triggers bot queue. |
| `POST` | `/api/rooms/:id/pick` | `{ accuserPlayerId, accusedSuspectId }` | `{ result: 'CORRECT' \| 'WRONG', isCleared, strikesRemaining, roomState, finalScore? }` | Evaluates accusation, clears suspect if wrong, checks victory/defeat. |
| `POST` | `/api/rooms/:id/next-round`| None | `{ roomState, activeQuestion }` | Scales timer (-5s) and min words (+5), advances topic tier. |

## Transient typing protocol

Authenticated clients emit `chat:typing` with `{ roomId, active: boolean }`. The server uses the socket membership identity and broadcasts `chat:typing:update` with `{ roomId, players: [{ playerId, name, avatarId }] }` only inside that room. No draft text or key values are transmitted. Active state expires after 3.5 seconds (checked each second), and is cleared on send, disconnect, leave or connection replacement. Typing is not persisted to the room store. Existing actor typing events retain their selected-avatar identity.

## Public-beta persistence and operator protocol

Current match rules (14 October 2026): new rooms use exactly one hidden AI and real connected humans in all other seats. At match start private aliases rotate IDs/names/avatars and lobby history is separated. Public role/source/persona and host markers are suppressed; private room:identity communicates each authenticated player's own alias and host permission. Human accusations are allowed. Generic chat:typing:update covers every speaker; actor-specific typing events are retired. See ../HIDDEN_AI_MATCH.md for the anonymity and turn policy.

DATABASE_URL enables a direct PostgreSQL snapshot store with a single-engine session advisory lock; it supersedes local ROOM_STORE_PATH. Startup loads the private snapshot; acknowledged mutations await write flush. Storage loss blocks mutations/readiness until restart. Multiple simultaneous engine replicas are intentionally rejected. Actor context now includes stable private cover memory scoped by room and bot, bounded conversational history and provider budgets. Detective receives only observable message features.

New authenticated events: chat:report (playerId/reason), room:reports (host-only), room:remove_player (host-only; revoke token). Private reports are excluded from room state. New server events: room:removed and actor:status. /api/ready exposes readiness; /api/metrics requires an operator bearer token and returns aggregate counters only. Public ML inference optionally requires ML_API_TOKEN. See PUBLIC_LAUNCH.md for actual deployment constraints.
