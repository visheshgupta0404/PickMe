# PickMe — "Pick the human. Trust no one."

<div align="center">

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![React](https://img.shields.io/badge/Frontend-React%2018%20%2B%20Vite-61dafb?logo=react)](https://reactjs.org/)
[![TailwindCSS](https://img.shields.io/badge/Styling-Tailwind%20CSS-38bdf8?logo=tailwindcss)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Backend-Node.js%20%2B%20Express-339933?logo=nodedotjs)](https://nodejs.org/)
[![Python](https://img.shields.io/badge/ML%20Service-Python%20%2B%20scikit--learn-3776ab?logo=python)](https://scikit-learn.org/)

**A unified social deduction web game powered by Dual-AI architecture (Generative Actor AI vs. Trained Detective Classifier), exploring the Turing Test, Constraint Satisfaction, and Adversarial ML dynamics.**

</div>

---

## 🎯 What is PickMe?

**PickMe** is a social deduction game set in a digital interrogation terminal. One entity in the room (human or AI bot) is secretly marked as **"The Hidden One"**. 

Players converse freely without rigid turn structures, investigate suspects, and make a **"Pick"** (accusation) whenever they are ready. 
* **Correct Pick:** Victory! Unmasks the infiltrator and calculates an efficiency score.
* **Incorrect Pick:** The accused player is cleared from suspicion, 1 strike is deducted, and the search space is pruned so the room continues with fewer suspects.
* **Zero Strikes:** The Hidden One escapes and their secret identity is revealed!

---

## 🎮 The Three Game Modes (One Single Engine)

PickMe unifies three deduction experiences under a single, flexible room engine:

```
                              ┌────────────────────┐
                              │  PickMe Room Engine│
                              └─────────┬──────────┘
                                        │
             ┌──────────────────────────┼──────────────────────────┐
             ▼                          ▼                          ▼
   ┌───────────────────┐      ┌───────────────────┐      ┌───────────────────┐
   │  All-Human Room   │      │ AI Infiltrator Rm │      │     Solo Mode     │
   ├───────────────────┤      ├───────────────────┤      ├───────────────────┤
   │ • 4+ Real Players │      │ • 1+ Real Players │      │ • 1 Real Player   │
   │ • 0 Bots          │      │ • Bots fill empty │      │ • All others Bots │
   │ • Hidden = Human  │      │ • Hidden = Any    │      │ • Hidden = Bot    │
   │ • Classifier: OFF │      │ • Classifier: ON  │      │ • Classifier: ON  │
   └───────────────────┘      └───────────────────┘      └───────────────────┘
```

1. **All-Human Room:** Classic Mafia/Among Us style deduction (4+ real players, classifier disabled).
2. **AI Infiltrator Room:** Blended room where humans and AI bots converse together. The hidden role can be either human or bot; real-time ML suspicion tracking (**"Pick Score"**) is enabled.
3. **Solo Mode:** Zero-setup single-player interrogation (1 human player vs. realistic AI personas with one deceptive infiltrator).

---

## ✨ Key Features

### 1. Dynamic Interrogation Pressure (CSP Scaling)
Interrogation pressure escalates dynamically each round:
* **Timer Decay:** Shrinks by 5 seconds every round down to a 15-second floor.
* **Word Count Demands:** Minimum required words in each answer rises by +5 words every round, forcing real elaboration instead of one-line dodges.
* **Question Tier Escalation:** Shifts from Icebreakers (Tier 1) $\to$ Scenarios (Tier 2) $\to$ Contradiction Cross-References (Tier 3).

### 2. Dual-AI Separation (GAN-Inspired)
* **The Actor (Generative AI):** Generates in-character bot dialogue with distinct personas, speech quirks, and natural human-like typing delays.
* **The Detective (Discriminative ML):** An in-house `scikit-learn` Logistic Regression classifier that analyzes 8 linguistic and timing features (response time, lexical diversity, punctuation density, sentence complexity) to compute each player's live **Pick Score (0–100%)**.

### 3. Search Space Pruning & Strike Elimination
Accusations never kill innocent suspects. Instead, innocent suspects receive a verified **"CLEARED"** badge, removing a branch from the search tree ($N \to N-1$).

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                   Frontend Client (React + Vite)            │
│  - Cyberpunk Interrogation HUD, Chat Terminal, Gauge Meters │
│  - Dynamic Timer & Word Count Bar, Strike Fracture Visuals  │
└──────────────────────────────┬──────────────────────────────┘
                               │ (REST / WebSocket)
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                 Backend Server (Node.js + Express)          │
│  - Unified Room State Machine & Secret Role Allocation      │
│  - Strike Tracker & Search Space Pruning Engine             │
│  - Bot Orchestrator & Delayed Dispatcher                    │
└──────────────┬──────────────────────────────┬───────────────┘
               │ (LLM API)                    │ (Feature Extraction)
               ▼                              ▼
┌──────────────────────────────┐ ┌──────────────────────────────┐
│       Actor AI Engine        │ │     Detective ML Service     │
│    (Claude / OpenAI API)     │ │   (Python + scikit-learn)    │
│  - Persona Prompt Injection  │ │  - 8-Feature NLP Pipeline    │
│  - Human-like Jitter & Flaws │ │  - Logistic Regression Model │
└──────────────────────────────┘ └──────────────────────────────┘
```

---

## 🧠 Academic Curriculum Alignment (Semester-5 AI)

* **The Turing Test:** Real-time multi-agent conversational discrimination between human and machine speech patterns.
* **Search Trees & Pruning:** Mathematical branch elimination upon incorrect accusations, guided by Pick Score heuristics.
* **Constraint Satisfaction Problems (CSP):** Interrogation timer decay and minimum word requirements formalize conversational pressure as a CSP.
* **Generative Adversarial Dynamics (GANs):** The Actor (Generator) attempts to produce realistic conversational dialogue while the Detective (Discriminator) detects statistical machine artifacts.
* **Intelligent Agents (PEAS):** Formal modeling of suspect bots and human investigators with Performance, Environment, Actuators, and Sensors.

---

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 18, Vite, Tailwind CSS, Framer Motion, Lucide Icons |
| **Backend** | Node.js, Express.js, CORS |
| **Actor AI** | Anthropic Claude / OpenAI API |
| **Detective ML** | Python 3, `scikit-learn`, `numpy`, `pandas`, Flask / FastAPI |

---

## 🚀 Quick Start & Local Setup

### 1. Prerequisites
* **Node.js:** v18 or higher
* **Python:** v3.10 or higher
* **Git**

### 2. Installation & Running

```bash
# Clone the repository
git clone https://github.com/visheshgupta0404/PickMe.git
cd PickMe

# 1. Start the Frontend Client
cd client
npm install
npm run dev

# 2. Start the Backend Server (in a new terminal)
cd server
npm install
npm run dev

# 3. Start the Detective ML Service (in a new terminal)
cd ml_service
pip install -r requirements.txt
python app.py
```

---

## 📄 License
This project is open-source and available under the [MIT License](LICENSE).