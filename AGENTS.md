# AGENTS.md — Agent & Developer Operational Guidelines

Welcome, Agent / Developer! This document provides operational context, codebase conventions, and architectural invariants for **PickMe**.

---

## 🎯 Project Identity
* **Project Name:** PickMe
* **Tagline:** "Pick the human. Trust no one."
* **Core Goal:** A unified social deduction game pitting humans and AI bots in an interrogation room with live ML suspicion tracking and strike-based suspect elimination.

---

## 🧭 Source of Truth Documents
Before proposing or executing major changes, agents MUST consult:
1. **[SYSTEM_BLUEPRINT.md](file:///c:/Users/lenovo/OneDrive/Desktop/Sem-5/AI/PickMe/docs/agent_workspace/SYSTEM_BLUEPRINT.md)** — System layers, API endpoints, schemas, and ML pipeline.
2. **[WORKFLOW_AND_PROGRESS.md](file:///c:/Users/lenovo/OneDrive/Desktop/Sem-5/AI/PickMe/docs/agent_workspace/WORKFLOW_AND_PROGRESS.md)** — Active phase tracker, sprint progress, and work log.
3. **[COMPONENT_INVENTORY.md](file:///c:/Users/lenovo/OneDrive/Desktop/Sem-5/AI/PickMe/docs/agent_workspace/COMPONENT_INVENTORY.md)** — Registry of files, components, services, and models.
4. **[QA_AND_VERIFICATION.md](file:///c:/Users/lenovo/OneDrive/Desktop/Sem-5/AI/PickMe/docs/agent_workspace/QA_AND_VERIFICATION.md)** — Test cases and acceptance criteria.
5. **[02_GAME_MECHANICS.md](file:///c:/Users/lenovo/OneDrive/Desktop/Sem-5/AI/PickMe/docs/learning/02_GAME_MECHANICS.md)** — Game mechanics and mathematical formulas.

---

## 🏗️ Architectural Invariants (Never Violate)

1. **Single Engine Toggle Principle:**
   * Do NOT build separate game backends for "Mafia", "AI Infiltrator", and "Solo".
   * There is only ONE room engine. Solo is simply an AI Infiltrator room with 1 human and remaining seats populated by bots. All-Human is an AI Infiltrator room with 0 bots and the classifier UI hidden.

2. **Strike System & Suspect Elimination:**
   * When a player makes an accusation ("Pick"):
     * **Correct Pick:** Game ends immediately in victory. Score calculated from efficiency (message count, questions asked, time).
     * **Incorrect Pick:** Target player is marked as *Cleared* (removed from suspect pool). 1 strike is deducted. The room continues with fewer suspects.
     * **Zero Strikes:** Game ends in defeat; Hidden One identity is revealed.

3. **Dual AI Separation:**
   * **Actor AI (Generative):** Generates in-character bot dialogue with speech quirks and human-like delays/imperfections.
   * **Detective AI (Discriminative):** Evaluates messages using explicit feature extraction (typing speed, response length variance, punctuation/typos, syntactic complexity) passed to a trained `scikit-learn` Logistic Regression model.

4. **Dynamic Constraint Scaling (CSP):**
   * Scaling occurs dynamically per round:
     $$\text{Timer}(\text{round}) = \max(15, \text{StartingTimer} - 5 \times (\text{round} - 1))$$
     $$\text{MinWords}(\text{round}) = \text{StartingMinWords} + 5 \times (\text{round} - 1)$$
     $$\text{Tier}(\text{round}) = \min(3, \text{StartingTier} + \lfloor(\text{round}-1)/3\rfloor)$$

5. **Work Log Maintenance:**
   * Whenever completing a phase milestone, agents must update the checklist and work log in [WORKFLOW_AND_PROGRESS.md](file:///c:/Users/lenovo/OneDrive/Desktop/Sem-5/AI/PickMe/docs/agent_workspace/WORKFLOW_AND_PROGRESS.md).

---

## 📁 Repository Structure Convention

```
PickMe/
├── README.md                      # High-level overview & documentation index
├── AGENTS.md                      # Agent rules and operational guidelines
├── docs/
│   ├── learning/                  # Educational resources for user
│   └── agent_workspace/           # Engineering specs, work log & QA for agent
├── client/                        # Frontend (React + Vite + Tailwind)
├── server/                        # Backend (Node.js + Express)
└── ml_service/                    # Detective ML microservice (Python + scikit-learn)
```
