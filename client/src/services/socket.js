/**
 * socket.js — PickMe Client Socket.IO Service
 * Manages the single socket instance and provides hooks for components
 */

import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SERVER_URL || (import.meta.env.PROD ? window.location.origin : 'http://localhost:5000');

// Singleton socket instance
let socket = null;

export const getSocket = () => {
  if (!socket) {
    socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      // Keep retrying: the frontend can be opened before the local API server.
      // A finite retry count left the app permanently disconnected after a
      // server restart until the user manually refreshed the page.
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      timeout: 10000,
    });

    socket.on('connect', () => {
      console.log('[Socket.IO] ✅ Connected to PickMe server:', socket.id);
    });

    socket.on('disconnect', (reason) => {
      console.warn('[Socket.IO] ❌ Disconnected:', reason);
    });

    socket.on('connect_error', (err) => {
      console.error('[Socket.IO] Connection error:', err.message);
    });
  }
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
    console.log('[Socket.IO] 🔌 Socket disconnected and reset.');
  }
};

export default getSocket;
