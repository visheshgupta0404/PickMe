# 01. Project Overview — What is PickMe?

---

## 💡 The Core Idea

Imagine you are in a digital interrogation room with multiple participants. Everyone is talking, answering questions, and defending themselves. 

**Here is the twist:** One entity in the room is secretly **"The Hidden One"** — an infiltrator trying to blend in. Your goal is to cross-examine everyone, analyze their dialogue, and **"Pick"** (accuse) the infiltrator before you run out of strikes!

```
      "Pick the human. Trust no one."
      ────────────────────────────────
        A social deduction game powered
             by dual-AI architecture.
```

---

## 🎮 One Focused Game Mode: AI Infiltrator

PickMe now has one public, real-world-ready game loop: **AI Infiltrator**. A host creates a room, friends join it, and AI bots fill the remaining seats. One AI bot is secretly selected as The Hidden One.

This focus is deliberate. Solo mode made every opponent an AI bot, so finding “the bot” was not meaningful. All-Human mode gave players no distinct hidden-role behaviour, so its result was only a random server assignment. Removing both keeps the product honest: the player’s evidence, the ML score, and the final accusation all serve the same goal—identify the AI infiltrator.

---

## 🔍 How a Match Plays Out (Step-by-Step)

```mermaid
sequenceDiagram
    autonumber
    actor Player as You (Investigator)
    participant Game as PickMe Room Engine
    participant ML as Detective ML Service
    actor Suspects as Suspects (Humans & Bots)

    Game->>Suspects: Assigns secret "Hidden One" role (Secret)
    Game->>Player: Round starts with an Icebreaker question
    Suspects->>Game: Suspects send replies in chat
    Game->>ML: Message text & typing speed evaluated
    ML-->>Game: Computes real-time "Pick Score" (Suspicion %)
    Game->>Player: Updates Live Suspicion Gauge
    Player->>Game: Player interrogates & clicks "PICK" on a Suspect
    alt Correct Accusation
        Game->>Player: 🎉 VICTORY! Efficiency score computed
    else Wrong Accusation
        Game->>Suspects: Suspect cleared (Innocent badge)
        Game->>Player: ❌ Strike deducted (Search space pruned)
    end
```

---

## 🕵️ What “Suspect” Means in PickMe (Actual Game Logic)

In PickMe, **suspect is a game-state label, not an accusation that a player is a bot or has done something wrong**. At the start of an interrogation, every eligible participant except the host is in the suspect pool because the server has secretly selected one of them as **The Hidden One**. The goal is to reduce that unknown pool using the chat evidence and the strike system.

### Who is a suspect?

In an AI Infiltrator room, every non-host participant is a possible suspect until cleared. Some participants are humans who joined with the room code; unfilled seats are occupied by AI bots. The server secretly selects one of those AI bots as The Hidden One. A card is therefore a candidate to investigate, not a claim of guilt.

### What makes one suspect different from another?

At the beginning, **nothing proves that one card is guilty**. All active suspect cards have the same status: *possible Hidden One*. They become different only through evidence collected during the match:

1. **Chat consistency:** Compare a player’s current answer with their earlier answers, the question asked, and their chosen persona or explanation.
2. **Response behaviour:** In AI-enabled modes, PickMe records timing and writing patterns such as response speed, length variation, punctuation, sentence complexity, lexical richness, defensive phrasing, and all-caps usage.
3. **Pick Score:** The Detective ML model (Logistic Regression) turns those features into a 0–100 suspicion signal. A higher score is a clue for investigation, **not proof** and not a direct statement that the player is AI.
4. **Clearing through a Pick:** A wrong Pick is authoritative game evidence: that player receives **CLEARED** status, is removed from the remaining suspect pool, and cannot be picked again. A correct Pick ends the match because that card was The Hidden One.

The Pick Score is shown only in this AI Infiltrator game mode because it is specifically an AI-likelihood clue, not a general “guilty person” score.

### Example: the suspect pool changes logically

In a four-seat AI Infiltrator room, the host investigates three remaining participants. One of the AI participants is The Hidden One:

```
Start:    Host + [Player A] [Player B] [Player C]
Pool:            A          B          C

Wrong Pick B:    B is CLEARED; one strike is lost
New pool:        A                     C

Correct Pick C:  C is revealed as The Hidden One → victory
```

So the practical purpose of a suspect card is simple: it is the place where the player reads that participant’s messages, sees any permitted evidence, and chooses whether to Pick them. It is **not** a label saying that the person is already guilty.

---

## 🚀 Key Differences from Other Games (e.g. Among Us, Mafia)

| Feature | Traditional Games (Mafia / Among Us) | PickMe |
| :--- | :--- | :--- |
| **Pacing** | Rigid voting phases and fixed timers | **Freeform & Asynchronous:** Converse and investigate at your own pace |
| **Eliminations** | Wrong votes kill innocent players | **Strike-Based Pruning:** Wrong guesses clear suspects and deduct 1 strike |
| **AI Integration** | None (pure human) or dumb chatbots | **Dual AI:** Generative bot actors vs. Trained ML classifier detective |
| **Interrogation** | Simple text chat | **Dynamic CSP Scaling:** Timer gets faster, word minimums rise every round |

---

## 📖 Next in Your Learning Path
👉 Proceed to **[02_GAME_MECHANICS.md](file:///c:/Users/lenovo/OneDrive/Desktop/Sem-5/AI/PickMe/docs/learning/02_GAME_MECHANICS.md)** to learn how the question tiers, difficulty scaling formulas, and strikes work in detail!
