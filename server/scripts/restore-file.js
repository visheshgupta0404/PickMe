// Offline drill/helper only. Never overwrites an existing store or writes Postgres.
import fs from 'node:fs';
import path from 'node:path';
import { createHash, timingSafeEqual } from 'node:crypto';

const [source, checksum, destination] = process.argv.slice(2);
if (!source || !destination || !/^[a-f0-9]{64}$/i.test(checksum || '')) throw new Error('Usage: npm run restore:file -- BACKUP SHA256 NEW_STORE_PATH');
if (path.resolve(source) === path.resolve(destination)) throw new Error('Backup and destination must differ.');
if (fs.statSync(source).size > 128 * 1024 * 1024) throw new Error('Backup exceeds the 128 MB safety limit.');
const payload = fs.readFileSync(source);
const actual = createHash('sha256').update(payload).digest();
if (!timingSafeEqual(actual, Buffer.from(checksum, 'hex'))) throw new Error('Backup checksum does not match.');
const snapshot = JSON.parse(payload.toString('utf8'));
if (snapshot.version !== 1 || !Array.isArray(snapshot.rooms)) throw new Error('Invalid snapshot format.');
const ids = new Set();
for (const room of snapshot.rooms) {
  if (!room || typeof room.id !== 'string' || ids.has(room.id) || !Array.isArray(room.suspects) || !Array.isArray(room.messages) || !['LOBBY', 'IN_PROGRESS', 'VICTORY', 'DEFEAT'].includes(room.status)) throw new Error('Invalid room in snapshot.');
  ids.add(room.id);
}
// Exclusive create: restoration must go into a fresh path with its engine stopped.
fs.writeFileSync(destination, payload, { flag: 'wx', mode: 0o600 });
console.log(JSON.stringify({ restored: true, rooms: ids.size, sha256: actual.toString('hex'), scope: 'new offline file store only; configure ROOM_STORE_PATH before starting its engine' }));
