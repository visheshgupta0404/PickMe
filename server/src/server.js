import 'dotenv/config';
import express from 'express';
import { createServer } from 'node:http';
import { Server } from 'socket.io';
import cors from 'cors';
import { registerSocketHandlers } from './socketHandlers.js';
import { authorizeSession } from './services/sessionService.js';
import { getRoom, persistRooms } from './services/gameEngine.js';

export const app = express();
export const httpServer = createServer(app);
const origins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173,http://localhost:5174,http://localhost:3000,http://127.0.0.1:4173')
  .split(',').map(s => s.trim()).filter(Boolean);
if (process.env.NODE_ENV === 'production' && !process.env.CLIENT_ORIGIN) throw new Error('CLIENT_ORIGIN is required in production.');
if (process.env.NODE_ENV === 'production' && !process.env.ROOM_STORE_PATH) throw new Error('ROOM_STORE_PATH on a persistent volume is required in production.');
const allowed = origin => !origin || origins.includes(origin);
const corsConfig = { origin: (origin, done) => done(null, allowed(origin)), methods: ['GET', 'POST'], credentials: false };
export const io = new Server(httpServer, {
  cors: corsConfig, maxHttpBufferSize: 16000,
  allowRequest: (req, callback) => callback(null, allowed(req.headers.origin)),
});
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('Cache-Control', 'no-store');
  res.set('Referrer-Policy', 'same-origin');
  next();
});
app.use(cors(corsConfig));
app.use(express.json({ limit: '16kb' }));
app.get('/api/health', (req, res) => res.json({ status: 'OK', socketio: true,
  persistence: process.env.ROOM_STORE_PATH ? 'SINGLE_INSTANCE_SNAPSHOT' : 'VOLATILE',
  actor: process.env.ACTOR_API_URL && process.env.ACTOR_MODEL ? 'LLM_WITH_FALLBACK' : 'SCRIPTED' }));
app.get('/api/rooms/:id/state', (req, res) => {
  try {
    authorizeSession(req.params.id, req.get('Authorization')?.replace(/^Bearer /, ''));
    res.json({ success: true, room: getRoom(req.params.id) });
  } catch { res.status(403).json({ success: false, error: 'A valid room session is required.' }); }
});
// Old REST mutation routes bypassed Socket.IO membership, identity and broadcasts.
// One authenticated realtime surface owns all gameplay mutations now.
app.use('/api/rooms', (req, res) => res.status(410).json({ success: false, error: 'Use the authenticated room socket protocol.' }));
app.use((error, req, res, next) => res.status(error.status === 413 ? 413 : 400).json({ success: false, error: 'Invalid request.' }));
const stopHandlers = registerSocketHandlers(io);
const port = Number(process.env.PORT || 5000);
httpServer.listen(port, process.env.HOST || '0.0.0.0', () => console.log(`PickMe server listening on ${httpServer.address().port}`));
const shutdown = () => {
  stopHandlers();
  persistRooms();
  io.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 5000).unref();
};
process.once('SIGTERM', shutdown);
process.once('SIGINT', shutdown);
