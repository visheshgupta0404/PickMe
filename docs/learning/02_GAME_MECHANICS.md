# 02. Game Mechanics & Interrogation Rules

---

## 🎯 Core Mechanics Breakdown

PickMe is built on four core game systems:
1. **Tiered Interrogation Questions** (Natural conversation flow)
2. **Dynamic Difficulty Scaling (CSP Constraint Pressure)**
3. **The Strike & Search Space Pruning System**
4. **Efficiency-Based Victory Scoring**

---

## 1. The 3-Tier Question Hierarchy

In real investigations, you don't start by screaming accusations; you build baseline understanding first. PickMe uses 3 progressive tiers:

```
[ Tier 1: Icebreaker ] ────▶ [ Tier 2: Scenario Dilemma ] ────▶ [ Tier 3: Cross-Reference ]
  "What is your comfort        "What do you do if you find       "You said you were sleeping at 9,
   food on rainy days?"         a lost wallet with $500?"         why did you answer your email?"
```

### Why Tiered Questions Matter:
* **Tier 1 (Baseline Read):** Lets you measure how fast each character responds, whether they use uppercase/lowercase, emojis, or formal language.
* **Tier 2 (Persona Consistency):** Forces characters to explain moral or situational logic. AI bots must stay consistent with their persona backstory.
* **Tier 3 (Contradiction Traps):** You can ask custom cross-reference questions anytime to catch contradictions between earlier answers.

---

## 2. Dynamic Constraint Scaling (Mathematical Pressure)

As the game goes on, the room automatically turns up the heat. Every round introduces stricter rules:

```
Round 1 (Easy):  90s Timer  |  Detail target 10 words  |  Tier 1 Questions
Round 2 (Easy):  85s Timer  |  Detail target 15 words  |  Tier 1 Questions
Round 3 (Easy):  80s Timer  |  Detail target 20 words  |  Tier 1 Questions
Round 4 (Easy):  75s Timer  |  Detail target 25 words  |  Tier 2 Questions (Escalation!)
```

### Mathematical Formulas:

1. **Timer Shrinkage (Down to 15s floor):**
   $$\text{Timer}(r) = \max(15, T_0 - 5 \times (r - 1))$$
2. **Detail Target:**
   $$\text{MinWords}(r) = W_0 + 5 \times (r - 1)$$
3. **Question Tier Escalation:**
   $$\text{Tier}(r) = \min\left(3, \text{StartingTier} + \left\lfloor \frac{r - 1}{3} \right\rfloor \right)$$

> The detail target is an investigation prompt, not a send blocker. PickMe accepts natural short chat so players can ask follow-up questions, challenge a claim, or respond normally. The pressure comes from the clock, question progression, and comparison of statements—not from preventing someone from speaking.

---

## 3. The Strike & Pruning System

Unlike other games where a wrong vote kills someone:
* **When you click "PICK" on an Innocent Suspect:**
  1. The innocent suspect is marked as **"CLEARED / INNOCENT"** with a green badge.
  2. That person is removed from your suspect list.
  3. You lose **1 Strike**.
  4. The game continues with a **smaller suspect pool**!

```
Initial Room: [ Suspect A ] [ Suspect B ] [ Suspect C ] [ Suspect D ] (4 Suspects)
Guess A (Wrong): [ ❌ Cleared A ] [ Suspect B ] [ Suspect C ] [ Suspect D ] (3 Suspects left, 1 Strike lost)
Guess B (Wrong): [ ❌ Cleared A ] [ ❌ Cleared B ] [ Suspect C ] [ Suspect D ] (2 Suspects left, 2 Strikes lost)
Guess C (Correct!): 🎉 VICTORY! Suspect C was The Hidden One!
```

* **Zero Strikes Left:** If you run out of strikes, **Defeat** occurs. The Hidden One escapes and their secret identity is unmasked!

---

## 4. Victory Scoring Formula

Your score rewards speed, low conversational overhead, and strike conservation:

$$\text{FinalScore} = \max\left(0, \text{BasePoints} - (\text{MessagesSent} \times 10) - (\text{ElapsedSeconds} \times 2) + (\text{StrikesRemaining} \times 250)\right)$$

* **Base Points:** Easy = 2,000 | Medium = 3,500 | Hard = 5,000
* **Efficiency Titles:**
  * 🏆 **Master Inquisitor:** Unmasked in $< 5$ messages with all strikes intact.
  * 🕵️ **Senior Detective:** Unmasked in $< 10$ messages.
  * 🔍 **Rookie Investigator:** Unmasked on the final strike.

---

## 📖 Next in Your Learning Path
👉 Proceed to **[03_AI_CONCEPTS_EXPLAINED.md](file:///c:/Users/lenovo/OneDrive/Desktop/Sem-5/AI/PickMe/docs/learning/03_AI_CONCEPTS_EXPLAINED.md)** to see how PickMe directly implements Semester 5 AI syllabus topics!
