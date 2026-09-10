# GAME_SPEC.md — PickMe Game Design & Mechanics Specification

---

## 1. Executive Summary & Core Philosophy

**PickMe** is a real-time social deduction and Turing-test interrogation game. In a digital interrogation room, one entity among the participants is secretly designated as **"The Hidden One"**. 

Unlike conventional social deduction games with rigid phase schedules or instant knockout eliminations, PickMe is:
* **Asynchronous & Freeform:** Players can converse, inquire, and cross-examine for as long as they need.
* **Strike-Driven Pruning:** Accusations do not kill innocents; instead, incorrect guesses clear innocent suspects, consume 1 strike, and mathematically prune the search tree.
* **Adversarially Pressured:** Timer constraints tighten and minimum verbal detail demands grow as rounds progress, inducing cognitive fatigue and exposing AI/human discrepancies.

---

## 2. Game Modes — The Single Engine Architecture

All modes operate on the **same core state engine**, toggled solely by room parameters.

```
                    ┌─────────────────────────┐
                    │ Room Configuration Host │
                    └────────────┬────────────┘
                                 │
           ┌─────────────────────┼─────────────────────┐
           ▼                     ▼                     ▼
┌────────────────────┐ ┌────────────────────┐ ┌────────────────────┐
│   All-Human Room   │ │ AI Infiltrator Rm  │ │     Solo Mode      │
├────────────────────┤ ├────────────────────┤ ├────────────────────┤
│ • 4+ Real Players  │ │ • 1+ Real Players  │ │ • 1 Real Player    │
│ • 0 Bots           │ │ • Bots fill empty  │ │ • All others Bots  │
│ • Hidden = Human   │ │ • Hidden = Any     │ │ • Hidden = Bot     │
│ • Classifier: OFF  │ │ • Classifier: ON   │ │ • Classifier: ON   │
└────────────────────┘ └────────────────────┘ └────────────────────┘
```

### Detailed Room Matrix

| Parameter | All-Human Room | AI Infiltrator Room | Solo Interrogation |
| :--- | :--- | :--- | :--- |
| **Min. Real Players** | 4+ | 1+ | 1 (Fixed) |
| **Empty Seats Filled by Bots?** | No | Yes (up to total room cap) | Yes (e.g., 1 human + 3-5 bots) |
| **Hidden Role Assignment** | Strictly a Human | Randomly Human or Bot | Strictly an AI Bot |
| **ML Detective Classifier** | Disabled / Hidden | Enabled / Live Pick Score | Enabled / Live Pick Score |
| **Core Detection Method** | Social intuition & deceit | Linguistic features + Pick Score | NLP anomalies + CSP stress |

---

## 3. Gameplay Loop & Step-by-Step Flow

```mermaid
flowchart TD
    A[Host Creates Room / Selects Difficulty] --> B[Hidden Role Secretly Assigned]
    B --> C[Round Starts with Tier Question]
    C --> D[Players & Bots Converse in Chat]
    D --> E[Live ML Detective Scores Messages]
    E --> F{Player Accuses Suspect / 'Pick'}
    F -- No --> G{Round Timer Expires?}
    G -- Yes --> H[Scale Difficulty: Timer -5s, Words +5]
    H --> C
    G -- No --> D
    F -- Yes --> I{Is Suspect The Hidden One?}
    I -- YES (Correct Pick) --> J[🎉 VICTORY: Calculate Efficiency Score]
    I -- NO (Wrong Pick) --> K[❌ Suspect Cleared & Pruned from List]
    K --> L[Deduct 1 Strike]
    L --> M{Strikes Left > 0?}
    M -- YES --> D
    M -- NO --> N[💀 DEFEAT: Hidden One Escapes & Identity Revealed]
```

---

## 4. Question Hierarchy & Interrogation Tiers

Questions are categorized into 3 progressive tiers to prevent unnatural immediate grilling and encourage organic dialogue development:

```
[ Tier 1: Icebreakers ]  ──▶  [ Tier 2: Scenario Dilemmas ]  ──▶  [ Tier 3: Cross-References ]
  Establish baseline            Reveal personality, ethics,         Direct contradiction hunting
  speed, syntax, tone.          difficult to fake consistently.      across previous chat history.
```

### Tier Specifications

| Tier | Category | Purpose | Example | Originator |
| :--- | :--- | :--- | :--- | :--- |
| **Tier 1** | **Icebreaker** | Establishes baseline tone, vocabulary, speed, and sentence complexity. | *"What's your comfort food on a rainy evening?"* | System Starter Bank |
| **Tier 2** | **Scenario / Ethical Dilemma** | Tests consistency, nuanced reasoning, and emotional response depth. | *"You find an unlabelled wallet with $500 in a parking lot. What do you do?"* | System Bank + LLM Dynamic Follow-up |
| **Tier 3** | **Cross-Reference & Inconsistency** | Stresses memory, catches hallucinations, and probes conversational logic. | *"Wait, 5 minutes ago you claimed you worked in finance, but you just said you hate math?"* | Human Players (Anytime) |

---

## 5. Constraint Satisfaction & Difficulty Scaling (CSP Modeling)

To model interrogation pressure formally as a **Constraint Satisfaction Problem (CSP)**, round parameters dynamically evolve. Every round introduces stricter constraints, escalating cognitive load on human liars and token-consistency constraints on AI bots.

### Base Starting Configurations

| Difficulty Level | Starting Timer ($T_0$) | Starting Min Words ($W_0$) | Starting Topic Tier | Max Strikes |
| :--- | :--- | :--- | :--- | :--- |
| **Easy** | $90\text{ seconds}$ | $10\text{ words}$ | Tier 1 (Icebreaker) | 3 Strikes |
| **Medium** | $60\text{ seconds}$ | $20\text{ words}$ | Tier 2 (Scenario) | 2 Strikes |
| **Hard** | $45\text{ seconds}$ | $30\text{ words}$ | Tier 2 / 3 Mixed | 1 Strike |

### Dynamic Scaling Formulas

For any round $r \ge 1$:

1. **Timer Decay Formula:**
   $$\text{Timer}(r) = \max(15, T_0 - 5 \times (r - 1))$$
   *(Caps at a minimum 15-second hyper-blitz floor)*

2. **Minimum Word Requirement:**
   $$\text{MinWords}(r) = W_0 + 5 \times (r - 1)$$
   *(Prevents one-line dodges and forces linguistic feature generation)*

3. **Topic Escalation:**
   $$\text{TopicTier}(r) = \min\left(3, \text{StartingTier} + \left\lfloor \frac{r - 1}{3} \right\rfloor \right)$$

---

## 6. Pick & Strike Mechanics (Search Space Pruning)

* **Suspect Space:** In a room of $N$ players, the search space begins at $N$.
* **The "Pick" Action:** A player clicks the dedicated "Pick" button on a suspect's profile card.
* **Outcome A — Correct Pick:**
  * The Hidden One is unmasked immediately.
  * Victory screen triggered.
* **Outcome B — Wrong Pick:**
  * Target suspect is given a **"CLEARED / INNOCENT"** badge and cannot be picked again.
  * Search space reduces: $N \leftarrow N - 1$.
  * Total Strikes decreases: $S \leftarrow S - 1$.
  * If $S = 0$, Defeat occurs.

---

## 7. Scoring & Efficiency Algorithm

Players are rewarded for speed, low inquiry overhead, and surgical precision:

$$\text{FinalScore} = \max\left(0, \text{BasePoints} - (\text{MessagesSent} \times 10) - (\text{ElapsedSeconds} \times 2) + (\text{StrikesRemaining} \times 250)\right)$$

* **BasePoints:** 2000 (Easy), 3500 (Medium), 5000 (Hard).
* **Efficiency Bonus:** Unmasking the Hidden One in fewer questions awards higher leader rankings.
