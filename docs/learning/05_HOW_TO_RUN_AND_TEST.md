# 05. How to Run, Test & Debug PickMe

This guide provides practical commands and troubleshooting tips for running, testing, and debugging the PickMe application.

---

## 🛠️ Environment Prerequisites

Make sure you have the following installed on your machine:
* **Node.js (v18 or higher):** `node -v`
* **Python (v3.10 or higher):** `python --version`
* **Git:** `git --version`

---

## 🚀 Running the Services (Local Development)

The project consists of three services that can be started concurrently:

### 1. Frontend Client
```bash
# Navigate to client directory
cd client

# Install dependencies (First time only)
npm install

# Start Vite dev server
npm run dev
# -> Opens on http://localhost:5173
```

### 2. Backend Game Server
```bash
# Navigate to server directory
cd server

# Install dependencies (First time only)
npm install

# Start Express server with auto-reload
npm run dev
# -> Runs on http://localhost:5000
```

### 3. ML Detective Microservice
```bash
# Navigate to ml_service directory
cd ml_service

# Setup Python virtual environment (Optional but recommended)
python -m venv venv
venv\Scripts\activate

# Install ML requirements
pip install -r requirements.txt

# Run ML Classifier API
python app.py
# -> Runs on http://localhost:5001
```

---

## 🧪 Testing & Verification Checks

### 1. Test Room Creation API
```bash
# In PowerShell or Terminal
curl -X POST http://localhost:5000/api/rooms/create `
  -H "Content-Type: application/json" `
  -d '{"roomType": "SOLO", "difficulty": "MEDIUM", "botCount": 3}'
```

### 2. Test ML Scoring Endpoint
```bash
curl -X POST http://localhost:5001/api/classify `
  -H "Content-Type: application/json" `
  -d '{"text": "Hello, I was just observing the situation.", "responseTimeSec": 2.1}'
```

---

## 🔍 Common Debugging Scenarios

| Issue | Likely Cause | Solution |
| :--- | :--- | :--- |
| **Port 5000 / 5001 in use** | An old background process is holding the port. | Kill the process or update port in `.env`. |
| **Pick Score not updating** | Python ML service not running. | Verify `app.py` is running on port 5001. Check backend console logs. |
| **Bot responses are instant** | Typing delay simulation is 0. | Check `botService.js` delay jitter settings (default: 2–5s). |
| **Strikes not decrementing** | Client state out of sync. | Verify `/api/rooms/:id/pick` response payload and hook state. |

---

## 🎓 Summary of Learning Docs

You now have a complete educational handbook for PickMe:
1. **[01_PROJECT_OVERVIEW.md](file:///c:/Users/lenovo/OneDrive/Desktop/Sem-5/AI/PickMe/docs/learning/01_PROJECT_OVERVIEW.md)** — What PickMe is and why it's unique.
2. **[02_GAME_MECHANICS.md](file:///c:/Users/lenovo/OneDrive/Desktop/Sem-5/AI/PickMe/docs/learning/02_GAME_MECHANICS.md)** — Game rules, tiers, CSP formulas, and strikes.
3. **[03_AI_CONCEPTS_EXPLAINED.md](file:///c:/Users/lenovo/OneDrive/Desktop/Sem-5/AI/PickMe/docs/learning/03_AI_CONCEPTS_EXPLAINED.md)** — Direct connections to Sem-5 AI coursework.
4. **[04_TECH_STACK_GUIDE.md](file:///c:/Users/lenovo/OneDrive/Desktop/Sem-5/AI/PickMe/docs/learning/04_TECH_STACK_GUIDE.md)** — Frontend, backend, and ML microservice architecture.
5. **[05_HOW_TO_RUN_AND_TEST.md](file:///c:/Users/lenovo/OneDrive/Desktop/Sem-5/AI/PickMe/docs/learning/05_HOW_TO_RUN_AND_TEST.md)** — Commands and debugging steps.
