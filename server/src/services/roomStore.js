import fs from 'node:fs';
import path from 'node:path';
import pg from 'pg';

const storePath = process.env.ROOM_STORE_PATH;
const databaseURL = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
let database, pending = Promise.resolve(), failed = false;
export const persistenceHealthy = () => !failed;
export const persistenceMode = () => databaseURL ? 'POSTGRES_SINGLE_ENGINE' : storePath ? 'SINGLE_INSTANCE_SNAPSHOT' : 'VOLATILE';
const validate = snapshot => {
  if (snapshot.version !== 1 || !Array.isArray(snapshot.rooms)) throw new Error('Invalid room snapshot');
  return snapshot.rooms;
};
export const loadRooms = async () => {
  if (databaseURL) {
    database = new pg.Client({ connectionString: databaseURL, application_name: `pickme-engine:${process.env.RENDER_GIT_COMMIT || 'local'}`, connectionTimeoutMillis: 10000, query_timeout: 10000 });
    database.on('error', () => { failed = true; console.error('Room database connection lost; restart the engine after restoring connectivity.'); });
    await database.connect();
    // A session-level lock requires a direct connection, never a transaction pooler.
    const waitMs = Math.min(180000, Math.max(0, Number(process.env.ENGINE_LOCK_WAIT_MS ?? (process.env.RENDER ? 120000 : 0)) || 0));
    const deadline = Date.now() + waitMs;
    const lockKey = process.env.NODE_ENV === 'test' && /^\d{1,10}$/.test(process.env.ROOM_STORE_LOCK_KEY || '') ? process.env.ROOM_STORE_LOCK_KEY : '708631901';
    let lock, announced = false;
    do {
      lock = await database.query('SELECT pg_try_advisory_lock($1::bigint) AS acquired', [lockKey]);
      if (lock.rows[0].acquired || Date.now() >= deadline) break;
      if (!announced) console.log('Waiting for the previous game engine to release storage ownership.');
      announced = true;
      await new Promise(resolve => setTimeout(resolve, 250));
    } while (true);
    if (!lock.rows[0].acquired) { await database.end(); throw new Error('Another engine owns this database. Stop it before starting this instance.'); }
    await database.query('CREATE TABLE IF NOT EXISTS pickme_snapshot (id INTEGER PRIMARY KEY CHECK (id = 1), payload JSONB NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())');
    const result = await database.query('SELECT payload FROM pickme_snapshot WHERE id = 1');
    return result.rows.length ? validate(result.rows[0].payload) : [];
  }
  if (!storePath || !fs.existsSync(storePath)) return [];
  return validate(JSON.parse(fs.readFileSync(storePath, 'utf8')));
};
export const saveRooms = rooms => {
  if (failed) throw new Error('Room storage is unavailable.');
  const snapshot = JSON.stringify({ version: 1, rooms: [...rooms.values()] });
  if (database) {
    pending = pending.then(() => database.query('INSERT INTO pickme_snapshot (id, payload) VALUES (1, $1::jsonb) ON CONFLICT (id) DO UPDATE SET payload = EXCLUDED.payload, updated_at = NOW()', [snapshot]))
      .catch(() => { failed = true; console.error('Room persistence failed; gameplay is blocked until the engine restarts.'); });
    return;
  }
  if (!storePath) return;
  try {
    fs.mkdirSync(path.dirname(path.resolve(storePath)), { recursive: true });
    const temporary = `${storePath}.tmp`;
    fs.writeFileSync(temporary, snapshot, { mode: 0o600 });
    fs.renameSync(temporary, storePath);
  } catch {
    failed = true;
    console.error('Room snapshot write failed; gameplay is blocked until recovery and restart.');
    throw new Error('Room storage is unavailable.');
  }
};
export const flushRoomStore = async () => {
  await pending;
  if (failed) throw new Error('Room storage is unavailable. Please reconnect after recovery.');
};
export const closeRoomStore = async () => { await flushRoomStore(); if (database) await database.end(); };
