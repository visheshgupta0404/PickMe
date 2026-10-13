import { randomBytes, createHash } from 'node:crypto';
import { findActiveRoom, persistRooms } from './gameEngine.js';

const hash = token => createHash('sha256').update(token).digest('hex');
export const issueSession = (roomId, playerId) => {
  const room = findActiveRoom(roomId);
  if (!room?.suspects.some(s => s.id === playerId && !s.isBot)) throw new Error('Invalid membership');
  const token = randomBytes(32).toString('hex');
  room.sessions ||= {};
  // One credential per player, bounded by room capacity.
  for (const [key, id] of Object.entries(room.sessions)) if (id === playerId) delete room.sessions[key];
  room.sessions[hash(token)] = playerId;
  persistRooms();
  return token;
};
export const authorizeSession = (roomId, token) => {
  if (typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token)) throw new Error('Invalid or expired room session. Join with an invite.');
  const room = findActiveRoom(roomId);
  const playerId = room?.sessions?.[hash(token)];
  const player = room?.suspects.find(s => s.id === playerId && !s.isBot);
  if (!player) throw new Error('Invalid or expired room session. Join with an invite.');
  return { room, player };
};
export const revokeSession = (roomId, token) => {
  const room = findActiveRoom(roomId);
  if (room?.sessions && typeof token === 'string') {
    delete room.sessions[hash(token)];
    persistRooms();
  }
};
