import fs from 'node:fs';
import path from 'node:path';

// A single process owns this snapshot. Never share it between replicas.
const storePath = process.env.ROOM_STORE_PATH;
export const loadRooms = () => {
  if (!storePath || !fs.existsSync(storePath)) return [];
  const snapshot = JSON.parse(fs.readFileSync(storePath, 'utf8'));
  if (snapshot.version !== 1 || !Array.isArray(snapshot.rooms)) throw new Error('Invalid room snapshot');
  return snapshot.rooms;
};
export const saveRooms = (rooms) => {
  if (!storePath) return;
  fs.mkdirSync(path.dirname(path.resolve(storePath)), { recursive: true });
  const temporary = `${storePath}.tmp`;
  fs.writeFileSync(temporary, JSON.stringify({ version: 1, rooms: [...rooms.values()] }), { mode: 0o600 });
  fs.renameSync(temporary, storePath);
};
