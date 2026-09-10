# PickMe — "Pick the human. Trust no one."

> A unified social deduction web game powered by Dual-AI architecture (Generative Actor AI vs. Trained Detective Classifier), exploring Turing tests, Constraint Satisfaction, and Adversarial ML dynamics.

---

## 🎯 Overview

**PickMe** is a social deduction game where one player or bot in the room is secretly marked as **"The Hidden One"**. Players converse freely without rigid turn structures, interrogate suspects, and make a **"Pick"** (accusation) whenever they are confident.

The entire game operates on **One Unified Engine** controlled by a single toggle:
1. **All-Human Room:** Classic Mafia/Among Us style deduction (4+ real players, classifier disabled).
2. **AI Infiltrator Room:** Blended room with humans and AI bots. The hidden role can be either human or bot; real-time ML suspicion tracking ("Pick Score") is enabled.
3. **Solo Play:** Zero-setup solo mode (1 human player vs. AI bots with one deceptive infiltrator).

---

## 📁 Repository Documentation Structure

This repository is organized into two dedicated documentation workspaces:

```
PickMe/
├── README.md                              # Main project landing page & index
├── AGENTS.md                              # Operational rules for IDE agents
│
└── docs/
    ├── learning/                          # 📘 USER LEARNING HUB (For You)
    │   ├── 01_PROJECT_OVERVIEW.md         # Plain-English project concept & 3-mode engine
    │   ├── 02_GAME_MECHANICS.md           # Tiers, CSP formulas, strikes & scoring
    │   ├── 03_AI_CONCEPTS_EXPLAINED.md    # Sem-5 AI syllabus deep-dive (Turing, CSP, GAN, ML)
    │   ├── 04_TECH_STACK_GUIDE.md         # Full-stack architectural breakdown
    │   └── 05_HOW_TO_RUN_AND_TEST.md      # Commands to run, test, and debug locally
    │
    └── agent_workspace/                   # 🤖 AGENT & PROJECT WORKSPACE (For Progress & Specs)
        ├── SYSTEM_BLUEPRINT.md            # Technical specs, API contracts & schemas
        ├── WORKFLOW_AND_PROGRESS.md       # Live project dashboard, sprint progress & work log
        ├── COMPONENT_INVENTORY.md         # Codebase file, component & service registry
        └── QA_AND_VERIFICATION.md         # Test matrices, edge cases & acceptance criteria
```

---

## 📘 1. User Learning Hub (`docs/learning/`)
Created specifically to help you understand every aspect of the project in depth:

* **[01_PROJECT_OVERVIEW.md](file:///c:/Users/lenovo/OneDrive/Desktop/Sem-5/AI/PickMe/docs/learning/01_PROJECT_OVERVIEW.md):** Concept, core pitch, and why the single engine architecture is powerful.
* **[02_GAME_MECHANICS.md](file:///c:/Users/lenovo/OneDrive/Desktop/Sem-5/AI/PickMe/docs/learning/02_GAME_MECHANICS.md):** The 3 question tiers, CSP constraint pressure, strike pruning, and scoring.
* **[03_AI_CONCEPTS_EXPLAINED.md](file:///c:/Users/lenovo/OneDrive/Desktop/Sem-5/AI/PickMe/docs/learning/03_AI_CONCEPTS_EXPLAINED.md):** Complete theoretical breakdown of Semester 5 AI syllabus topics.
* **[04_TECH_STACK_GUIDE.md](file:///c:/Users/lenovo/OneDrive/Desktop/Sem-5/AI/PickMe/docs/learning/04_TECH_STACK_GUIDE.md):** How React, Tailwind, Express, and Python communicate.
* **[05_HOW_TO_RUN_AND_TEST.md](file:///c:/Users/lenovo/OneDrive/Desktop/Sem-5/AI/PickMe/docs/learning/05_HOW_TO_RUN_AND_TEST.md):** Commands for local development and debugging.

---

## 🤖 2. Agent & Project Workspace (`docs/agent_workspace/`)
Created for IDE agents and developers to track workflow, specs, and progress like a real-world enterprise project:

* **[SYSTEM_BLUEPRINT.md](file:///c:/Users/lenovo/OneDrive/Desktop/Sem-5/AI/PickMe/docs/agent_workspace/SYSTEM_BLUEPRINT.md):** Technical schemas, REST contracts, and ML feature vector specs.
* **[WORKFLOW_AND_PROGRESS.md](file:///c:/Users/lenovo/OneDrive/Desktop/Sem-5/AI/PickMe/docs/agent_workspace/WORKFLOW_AND_PROGRESS.md):** Granular task checklist across Phases 1–5, sprint status, and work log.
* **[COMPONENT_INVENTORY.md](file:///c:/Users/lenovo/OneDrive/Desktop/Sem-5/AI/PickMe/docs/agent_workspace/COMPONENT_INVENTORY.md):** File directory map and component inventory.
* **[QA_AND_VERIFICATION.md](file:///c:/Users/lenovo/OneDrive/Desktop/Sem-5/AI/PickMe/docs/agent_workspace/QA_AND_VERIFICATION.md):** Quality assurance test cases and edge cases.

---

## 🛠️ Technology Stack Overview

```
[ Frontend: React + Vite + Tailwind CSS ]
                   │
                   ▼ (REST / WebSocket)
[ Backend: Node.js + Express ]
       │                     │
       ▼ (LLM Prompts)       ▼ (Feature Vector JSON)
[ Actor AI: Claude/GPT ]   [ Detective AI: Python + scikit-learn ]
```

---

## 🚀 Ready to Begin Phase 1!
Refer to **[WORKFLOW_AND_PROGRESS.md](file:///c:/Users/lenovo/OneDrive/Desktop/Sem-5/AI/PickMe/docs/agent_workspace/WORKFLOW_AND_PROGRESS.md)** to track implementation as we begin **Phase 1 (Frontend HUD & Interrogation Room UI)**.
