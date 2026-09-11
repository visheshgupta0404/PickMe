# 🌐 PickMe Production Deployment Guide

This guide details how to deploy **PickMe** (Frontend, Backend, and Python ML Service) to production cloud platforms like **Render**, **Vercel**, or **Railway**.

---

## 🏗️ Architecture Overview for Production

```
┌────────────────────────┐
│  Frontend (Vercel)     │  https://pickme.vercel.app
│  React + Vite Client   │  VITE_SERVER_URL=https://pickme-server.onrender.com
└───────────┬────────────┘
            │ (WebSocket + REST)
            ▼
┌────────────────────────┐
│  Backend (Render)      │  https://pickme-server.onrender.com
│  Node.js + Socket.IO   │  ML_SERVICE_URL=https://pickme-ml.onrender.com
└───────────┬────────────┘
            │ (FastAPI HTTP /evaluate)
            ▼
┌────────────────────────┐
│  ML Service (Render)   │  https://pickme-ml.onrender.com
│  Python + scikit-learn │  FastAPI microservice running port 8000
└────────────────────────┘
```

---

## 🚀 Option 1: Deploy on Render (Recommended — All in One)

### 1. Deploy the Python ML Microservice
* **Service Type:** Web Service
* **Root Directory:** `ml_service`
* **Build Command:** `pip install -r requirements.txt`
* **Start Command:** `uvicorn src.server:app --host 0.0.0.0 --port $PORT`
* **Note:** Note down your deployed URL (e.g., `https://pickme-ml.onrender.com`).

### 2. Deploy the Node.js Backend Server
* **Service Type:** Web Service
* **Root Directory:** `server`
* **Build Command:** `npm install`
* **Start Command:** `npm run start`
* **Environment Variables:**
  * `PORT=5000`
  * `NODE_ENV=production`
  * `ML_SERVICE_URL=https://pickme-ml.onrender.com`
  * `CLIENT_ORIGIN=https://pickme.vercel.app,http://localhost:5173`
* **Note:** Note down your backend URL (e.g., `https://pickme-server.onrender.com`).

### 3. Deploy the Frontend (Vercel / Render Static Site)
* **Framework Preset:** Vite
* **Root Directory:** `client`
* **Build Command:** `npm run build`
* **Output Directory:** `dist`
* **Environment Variables:**
  * `VITE_SERVER_URL=https://pickme-server.onrender.com`

---

## 🧪 Local Testing & Multi-Device Testing (Same Wi-Fi)

To play with friends on your local Wi-Fi network:
1. Find your computer's local IP (e.g., `192.168.1.15`).
2. Run backend and ML services.
3. Start the client with host exposure:
   ```bash
   cd client
   npx vite --host
   ```
4. Share the URL (`http://192.168.1.15:5173`) with anyone on the same Wi-Fi. They can join your room and play instantly from phone or laptop!

---

## 🛠️ Verification Commands

```bash
# Test Node backend & game mechanics
node server/test_full_game.js
node server/test_ai_engine.js
node server/test_room_joining_fixes.js

# Test Python ML service
python ml_service/test_ml_service.py

# Test Frontend production bundle
cd client && npm run build
```
