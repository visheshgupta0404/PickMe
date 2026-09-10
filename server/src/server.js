import express from 'express';
import { createServer } from 'http';
import { Server as SocketIO } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import roomRoutes from './routes/roomRoutes.js';
import { registerSocketHandlers } from './socketHandlers.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const PORT = process.env.PORT || 5000;

// Socket.IO — Real-Time Interrogation Engine
const io = new SocketIO(httpServer, {
  cors: {
    origin: ['http://localhost:5173', 'http://localhost:3000', 'http://localhost:5174'],
    methods: ['GET', 'POST'],
    credentials: true
  }
});

// Middlewares
app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:3000', 'http://localhost:5174'], credentials: true }));
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'PickMe Interrogation Engine Online', socketio: true, timestamp: Date.now() });
});

// REST API Routes (Room creation, joining)
app.use('/api/rooms', roomRoutes);

// Register all Socket.IO real-time event handlers
registerSocketHandlers(io);

// Start server
httpServer.listen(PORT, () => {
  console.log(`\n[PickMe Server] 🚀 Real-Time Interrogation Engine active on http://localhost:${PORT}`);
  console.log(`[PickMe Server] 🔌 Socket.IO enabled — bi-directional live comms ready\n`);
});

export { io };
