# QA_AND_VERIFICATION.md — Quality Assurance & Acceptance Testing

> Current release contract (14 October 2026): AI Infiltrator only; server-issued sessions; no unauthenticated REST mutations; server deadlines; natural chat with no word-count blocking. The older matrix below is historical. Use `server/tests/*.test.js`, `ml_service/tests/test_release.py`, client lint/build and `RELEASE_AUDIT.md` for current acceptance. Tests must fail the process on failed assertions. Live-model quality, public hosting and actual-device usability remain separate release gates.

---

## 🧪 Acceptance Criteria Matrix

| Feature / System | Test Case Description | Expected Result | Pass / Fail Criteria |
| :--- | :--- | :--- | :--- |
| **Room Toggle** | Switch between `SOLO`, `AI_INFILTRATOR`, and `ALL_HUMAN`. | `ALL_HUMAN` hides ML gauge. `SOLO` fills empty seats with bots automatically. | UI and room state match mode invariants. |
| **Secret Assignment** | Server randomly selects 1 suspect as `hiddenOneId`. | Client payload NEVER receives `hiddenOneId` during active play. | Inspect network tab: `hiddenOneId` is `undefined` on client. |
| **CSP Timer Scaling** | Advance from Round 1 to Round 2. | Timer drops by 5s ($\max(15, T_0 - 5)$), Min words increases by $+5$. | Timers and word validation enforce new constraints. |
| **Correct Accusation** | Accuse the actual `hiddenOneId`. | Game immediately transitions to `VICTORY`. Unmasks suspect. Displays efficiency score. | Victory screen shown, score formula computed. |
| **Wrong Accusation** | Accuse an innocent suspect. | Suspect marked `isCleared = true` (cleared badge). Strikes reduce by 1. Pool reduces by 1. | Suspect cannot be picked again; search space pruned. |
| **Zero Strikes Defeat** | Exhaust all strikes on wrong accusations. | Game transitions to `DEFEAT`. Hidden One identity is revealed. | Defeat screen shown; true role unmasked. |
| **ML Detective Scoring**| Send human casual message vs robotic message. | Realistic distribution: casual text $\to$ low score; rigid/monotone text $\to$ high score. | ML score normalized between 0–100%. |

---

## ⚡ Edge Cases & Stress Scenarios

1. **Word Count Violation:**
   * *Trigger:* Player attempts to send a 5-word message when the minimum is 20 words.
   * *Expected Behavior:* Input button disabled; UI displays warning banner *"Minimum 20 words required (Currently 5)"*.
2. **Timer Expiration:**
   * *Trigger:* Round timer hits 0 without a Pick.
   * *Expected Behavior:* Round automatically transitions to next round, escalating CSP constraints (timer shrinks, word count increases).
3. **Double Pick Prevention:**
   * *Trigger:* Fast double-clicking on the "Pick" button.
   * *Expected Behavior:* Button is debounced and disabled immediately upon the first click.
4. **ML Service Failure / Offline:**
   * *Trigger:* Python microservice is stopped or unreachable.
   * *Expected Behavior:* Backend gracefully falls back to heuristic rule-based score without crashing the room session.

## Avatar typing acceptance

Hidden-AI release acceptance: four seats require three connected humans and one AI; launching early fails. Active snapshots/messages/presence must omit roles, model source, bot identifiers and public host identity. All participants receive new aliases, IDs and avatars at start; lobby history is separated. Every non-self participant has the same accusation controls. Generic typing must not identify the actor. Roles may be revealed only at the outcome. server/tests/hidden-ai.test.js covers private-field boundaries, waiting and picks; actor turn tests cover silence, other-recipient exclusion and cooldown.

Automated multiplayer checks verify membership enforcement, server-derived identity, room isolation, explicit stop, timeout and disconnect cleanup. Manual two-browser acceptance: type in either lobby or interrogation composer; the other player sees the original character and name. Continue typing to keep it visible, pause/blur/send to clear it, and type concurrently to show several characters. Scrollback remains in place and the composer remains inside its card. Reduced-motion preference disables character movement.
