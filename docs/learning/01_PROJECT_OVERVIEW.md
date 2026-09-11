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

## 🎮 The Three Game Modes (One Single Engine)

Instead of building 3 different games, PickMe uses **one single game engine** with a single switch:

```
                              ┌────────────────────┐
                              │  PickMe Room Host  │
                              └─────────┬──────────┘
                                        │
             ┌──────────────────────────┼──────────────────────────┐
             ▼                          ▼                          ▼
   ┌───────────────────┐      ┌───────────────────┐      ┌───────────────────┐
   │  All-Human Room   │      │ AI Infiltrator Rm │      │     Solo Mode     │
   ├───────────────────┤      ├───────────────────┤      ├───────────────────┤
   │ 4+ real human     │      │ Humans + AI bots  │      │ 1 human vs bots   │
   │ players. No bots. │      │ in the same room. │      │ One bot is secret │
   │ Pure social       │      │ Real-time ML      │      │ infiltrator. Live │
   │ deception!        │      │ Pick Score active!│      │ Pick Score active!│
   └───────────────────┘      └───────────────────┘      └───────────────────┘
```

### Why is this powerful?
1. **Zero Waiting Time (Solo Mode):** You don't need to wait for 5 friends to be online; you can play immediately against realistic AI personas.
2. **Party Play (Multiplayer Mode):** You can play with real friends where some players might be secretly replaced by AI bots.
3. **Classic Mafia Mode (All-Human):** A clean, pure deduction game with your friends.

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
