import '../src/config/environment.js';
process.env.DATABASE_URL = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
import fs from 'node:fs';
import pg from 'pg';
import { createHash } from 'node:crypto';

const destination = process.argv[2];
if (!destination) throw new Error('Usage: npm run backup -- /private/path/rooms-backup.json');
let snapshot;
if (process.env.DATABASE_URL) {
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 10000, query_timeout: 10000 });
  await client.connect();
  try {
    const result = await client.query('SELECT payload FROM pickme_snapshot WHERE id = 1');
    snapshot = result.rows[0]?.payload || { version: 1, rooms: [] };
  } finally { await client.end(); }
} else {
  if (!process.env.ROOM_STORE_PATH) throw new Error('Configure DATABASE_URL or ROOM_STORE_PATH.');
  snapshot = JSON.parse(fs.readFileSync(process.env.ROOM_STORE_PATH, 'utf8'));
}
if (snapshot.version !== 1 || !Array.isArray(snapshot.rooms)) throw new Error('Invalid snapshot');
const payload = JSON.stringify(snapshot);
fs.writeFileSync(destination, payload, { flag: 'wx', mode: 0o600 });
console.log(JSON.stringify({ saved: destination, rooms: snapshot.rooms.length, sha256: createHash('sha256').update(payload).digest('hex') }));
