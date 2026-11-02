# QA_AND_VERIFICATION.md — Quality Assurance & Acceptance Testing

Current local pre-playtest evidence is in `../TECHNICAL_PLAYTEST_CHECK.md` (15 October 2026). It records actual browser match outcomes, replay, disconnect/concurrency regressions, offline restore and load checks. Hosting and independent human/device evidence remain separate gates. Do not treat historical completion percentages below as current readiness.

## Simple English acceptance — 15 October 2026

Home, mode pages, lobby shortcuts, chat shortcuts, round questions and player/pick instructions use plain English. Question IDs/tiers and protocol keys stay unchanged. Actor system instructions require simple English, short sentences and common words, including when the incoming chat uses another language. Real-provider language adherence remains a separate manual evaluation; mock-provider tests do not establish it. Historical user chat and saved conversations are not rewritten.

> Current release contract (14 October 2026): AI Infiltrator only; server-issued sessions; no unauthenticated REST mutations; server deadlines; natural chat with no word-count blocking. The older matrix below is historical. Use `server/tests/*.test.js`, `ml_service/tests/test_release.py`, client lint/build and `RELEASE_AUDIT.md` for current acceptance. Tests must fail the process on failed assertions. Live-model quality, public hosting and actual-device usability remain separate release gates.

---

## 🧪 Acceptance Criteria Matrix

| Feature / System | Test Case Description | Expected Result | Pass / Fail Criteria |
| :--- | :--- | :--- | :--- |
| **AI Infiltrator room** | Create an AI Infiltrator room and join all required human seats. | The server reserves exactly one AI participant, blocks early launch, and rotates public aliases at match start. | No public lobby, message, presence, or active-match payload exposes who is human or AI. |
| **Secret Assignment** | Server randomly selects 1 suspect as `hiddenOneId`. | Client payload NEVER receives `hiddenOneId` during active play. | Inspect network tab: `hiddenOneId` is `undefined` on client. |
| **CSP Timer Scaling** | Advance from Round 1 to Round 2. | Timer drops by 5s ($\max(15, T_0 - 5)$), Min words increases by $+5$. | Timers and word validation enforce new constraints. |
| **Correct Accusation** | Accuse the actual `hiddenOneId`. | Game immediately transitions to `VICTORY`. Unmasks suspect. Displays efficiency score. | Victory screen shown, score formula computed. |
| **Wrong Accusation** | Accuse an innocent suspect. | Suspect marked `isCleared = true` (cleared badge). Strikes reduce by 1. Pool reduces by 1. | Suspect cannot be picked again; search space pruned. |
| **Zero Strikes Defeat** | Exhaust all strikes on wrong accusations. | Game transitions to `DEFEAT`. Hidden One identity is revealed. | Defeat screen shown; true role unmasked. |
| **ML Detective Scoring**| Send human casual message vs robotic message. | Realistic distribution: casual text $\to$ low score; rigid/monotone text $\to$ high score. | ML score normalized between 0–100%. |
| **Question Variety** | Start several rooms and advance through a tier. | Each room has a private shuffled question deck; no question repeats within a tier before its deck is exhausted. | The initial prompt is not fixed, and public snapshots do not expose future deck order. |

---

## ⚡ Edge Cases & Stress Scenarios

1. **Short Message:**
   * *Trigger:* Player sends a short but non-empty statement.
   * *Expected Behavior:* The message is accepted. Natural chat is intentionally not blocked by a word-count rule.
2. **Timer Expiration:**
   * *Trigger:* Round timer hits 0 without a Pick.
   * *Expected Behavior:* Round automatically transitions to next round, escalating CSP constraints (timer shrinks, word count increases).
3. **Double Pick Prevention:**
   * *Trigger:* Fast double-clicking on the "Pick" button.
   * *Expected Behavior:* Button is debounced and disabled immediately upon the first click.
4. **ML Service Failure / Offline:**
   * *Trigger:* Python microservice is stopped or unreachable.
   * *Expected Behavior:* Backend gracefully falls back to heuristic rule-based score without crashing the room session.
5. **Refresh Recovery:**
   * *Trigger:* Refresh the browser in a lobby or active room with a valid saved session.
   * *Expected Behavior:* The same room, membership and retained chat return; refresh never creates a new random room or credentials.

## Avatar typing acceptance

Hidden-AI release acceptance: four seats require three connected humans and one AI; launching early fails. Active snapshots/messages/presence must omit roles, model source, bot identifiers and public host identity. All participants receive new aliases, IDs and avatars at start; lobby history is separated. Every non-self participant has the same accusation controls. Generic typing must not identify the actor. Roles may be revealed only at the outcome. server/tests/hidden-ai.test.js covers private-field boundaries, waiting and picks; actor turn tests cover silence, other-recipient exclusion and cooldown.

Automated multiplayer checks verify membership enforcement, server-derived identity, room isolation, explicit stop, timeout and disconnect cleanup. Manual two-browser acceptance: type in either lobby or interrogation composer; the other player sees the original character and name. Continue typing to keep it visible, pause/blur/send to clear it, and type concurrently to show several characters. Scrollback remains in place and the composer remains inside its card. Reduced-motion preference disables character movement.
