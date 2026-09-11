# 04. Technical Architecture & Stack Guide

This document breaks down the full-stack architecture of **PickMe**, detailing how the frontend, backend, and machine learning microservice communicate.

---

## 🏗️ The 3-Tier System Architecture

```
┌────────────────────────────────────────────────────────────┐
│                    1. Frontend Web Client                  │
│               (React 18 + Vite + Tailwind CSS)             │
│   • Interrogation HUD Terminal                             │
│   • Suspect Cards with Live Suspicion Gauges               │
│   • Strike Tracker with Shatter Animation                  │
│   • Dynamic Timer & Word Count Constraint Bar              │
└─────────────────────────────┬──────────────────────────────┘
                              │ (HTTP REST / WebSocket)
                              ▼
┌────────────────────────────────────────────────────────────┐
│                  2. Backend Game Controller                │
│                     (Node.js + Express)                    │
│   • Single-Engine Room Management (Solo / AI / All-Human)  │
│   • Secret Role Assignment (The Hidden One)                │
│   • CSP Interrogation Constraint State Machine             │
│   • Strike Deduction & Suspect Pruning Engine              │
└──────────────┬──────────────────────────────┬──────────────┘
               │ (Async LLM API)              │ (JSON Feature Vector)
               ▼                              ▼
┌──────────────────────────────┐ ┌──────────────────────────────┐
│       3A. Actor AI LLM       │ │     3B. Detective ML Micro   │
│   (Claude / OpenAI API)      │ │   (Python + scikit-learn)    │
│ • Persona prompt injection   │ │ • NLP Feature Extractor      │
│ • Flaw & typo simulation     │ │ • Logistic Regression Model  │
│ • Natural human-like jitter  │ │ • Real-time Pick Score (0-100)│
└──────────────────────────────┘ └──────────────────────────────┘
```

---

## 💻 1. Frontend: React + Vite + Tailwind CSS

* **Why React 18 + Vite?**
  * Instant Hot Module Replacement (HMR) during development.
  * Component-based design allows clean separation between Chat, Suspect Cards, Timers, and Accusation Modals.
* **Why Tailwind CSS?**
  * Rapid creation of a sleek, Cyberpunk dark interrogation room aesthetic.
  * Custom glowing neon borders (`cyan-500`, `amber-500`, `rose-500`) and glassmorphic card overlays.
* **Why Framer Motion?**
  * Smooth animations when suspects are cleared.
  * Heartbeat pulse on the timer when under 10 seconds.
  * Fracture animation when a strike is lost.

---

## ⚙️ 2. Backend: Node.js + Express

* **Why Node.js + Express?**
  * Event-driven, non-blocking I/O allows handling multiple rooms, bot responses, and ML scoring requests simultaneously.
* **Core Responsibilities:**
  1. **Room State Machine:** Manages room status (`LOBBY` $\to$ `IN_PROGRESS` $\to$ `VICTORY` / `DEFEAT`).
  2. **Security & Anti-Cheat:** Keeps `hiddenOneId` strictly on the server until the game finishes.
  3. **Constraint Scaling:** Computes dynamic timer shrinkage and minimum word requirements per round.
  4. **Actor Orchestration:** Simulates realistic delays (e.g. 2–5 seconds) before bot personas reply to make them feel human.

---

## 🐍 3. ML Service: Python + `scikit-learn`

* **Why Python for ML?**
  * Python's scientific ecosystem (`scikit-learn`, `numpy`, `pandas`) provides industry-standard ML tools.
* **The Classifier Microservice:**
  * Runs on a lightweight Flask or FastAPI server (e.g., `http://localhost:5001`).
  * Receives text payload $\to$ extracts 8 linguistic & timing features $\to$ predicts $P(\text{AI})$ via Logistic Regression $\to$ returns normalized Pick Score (0–100%).

---

## 🔄 End-to-End Data Flow (Example)

1. Player types: *"Where were you during the power cut?"* $\to$ Sent to Backend.
2. Backend receives message $\to$ Calls ML Detective $\to$ Detective returns `{ pickScore: 18% }` (classified as human-like).
3. Backend queues Bot Suspect (e.g. *Marcus Vance*) $\to$ LLM generates reply in persona.
4. Bot waits 3.2 seconds (human jitter) $\to$ Sends: *"I was fixing the breaker in the basement, chill."*
5. Backend sends bot reply to ML Detective $\to$ Detective computes `{ pickScore: 64% }`.
6. Frontend updates chat feed and updates Marcus's Suspicion Gauge to 64%!

---

## 📖 Next in Your Learning Path
👉 Proceed to **[05_HOW_TO_RUN_AND_TEST.md](file:///c:/Users/lenovo/OneDrive/Desktop/Sem-5/AI/PickMe/docs/learning/05_HOW_TO_RUN_AND_TEST.md)** to see how to start and test the codebase!
