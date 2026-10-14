import '../src/config/environment.js';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { randomBytes } from 'node:crypto';
import pg from 'pg';
import { io } from 'socket.io-client';

const connectionString = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
assert.ok(connectionString, 'Neon database environment is missing');
assert.ok(!new URL(connectionString).hostname.includes('-pooler.'), 'A direct connection is required');
const schema = `pickme_smoke_${randomBytes(8).toString('hex')}`;
const lockKey = String(randomBytes(4).readUInt32BE());
const admin = new pg.Client({ connectionString, connectionTimeoutMillis: 15000, query_timeout: 15000 });
let child;
const sockets = [];
const stop = async () => {
  sockets.splice(0).forEach(socket => socket.disconnect());
  if (child && child.exitCode === null) {
    const exited = once(child, 'exit'); child.kill(); await exited;
  }
};
const start = async () => {
  const url = new URL(connectionString);
  url.searchParams.set('options', `-c search_path=${schema}`);
  child = spawn(process.execPath, ['src/server.js'], {
    cwd: new URL('../', import.meta.url),
    env: { ...process.env, PORT: '0', HOST: '127.0.0.1', NODE_ENV: 'test', ROOM_STORE_LOCK_KEY: lockKey,
      DATABASE_URL: url.href, DATABASE_URL_UNPOOLED: url.href, ROOM_STORE_PATH: '',
      ACTOR_API_KEY: '', ACTOR_REQUIRE_LLM: 'false' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  child.stderr.resume(); // Provider credentials and connection errors are never echoed.
  return await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Test backend startup timed out')), 25000);
    child.stdout.on('data', chunk => {
      const match = String(chunk).match(/listening on (\d+)/);
      if (match) { clearTimeout(timer); resolve(`http://127.0.0.1:${match[1]}`); }
    });
    child.once('exit', () => { clearTimeout(timer); reject(new Error('Test backend exited before readiness')); });
  });
};
const connect = async url => {
  const socket = io(url, { reconnection: false, timeout: 10000 });
  sockets.push(socket); await once(socket, 'connect'); return socket;
};
const call = (socket, event, payload) => new Promise((resolve, reject) => {
  socket.timeout(15000).emit(event, payload, (error, result) => error ? reject(error) : resolve(result));
});

try {
  await admin.connect();
  await admin.query(`CREATE SCHEMA "${schema}"`);
  console.log('PASS: direct Neon TLS connection and isolated schema');
  let base = await start();
  assert.equal((await (await fetch(`${base}/api/health`)).json()).persistence, 'POSTGRES_SINGLE_ENGINE');
  assert.equal((await fetch(`${base}/api/ready`)).status, 200);
  const host = await connect(base), guest = await connect(base);
  const created = await call(host, 'room:create', { roomId: 'NEON-SMOKE', teamSize: 4 });
  assert.equal(created.success, true);
  assert.equal((await call(guest, 'room:join', { roomId: created.room.id, player: { name: 'Neon guest' } })).success, true);
  const delivered = once(guest, 'chat:message');
  const sent = await call(host, 'chat:send', { roomId: created.room.id, message: { content: 'Neon persistence end to end check' } });
  assert.equal(sent.success, true);
  assert.equal((await delivered)[0].content, 'Neon persistence end to end check');
  // Inspect the committed snapshot independently after the acknowledged mutation.
  const saved = await admin.query(`SELECT payload FROM "${schema}".pickme_snapshot WHERE id = 1`);
  assert.ok(JSON.stringify(saved.rows[0].payload).includes('Neon persistence end to end check'));
  console.log('PASS: HTTP readiness, multiplayer room/join/chat and committed Neon snapshot');
  await stop();
  base = await start();
  const recovered = await connect(base);
  const resumed = await call(recovered, 'room:resume', { roomId: created.room.id, sessionToken: created.sessionToken });
  assert.equal(resumed.success, true);
  assert.ok(resumed.room.messages.some(message => message.content === 'Neon persistence end to end check'));
  console.log('PASS: backend restart, authenticated session recovery and persisted chat');
} catch (error) {
  console.error(`FAIL: ${error instanceof assert.AssertionError ? 'Neon end-to-end assertion failed' : 'Neon smoke could not complete'}`);
  process.exitCode = 1;
} finally {
  await stop();
  if (admin._connected) {
    await admin.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`);
    await admin.end();
    console.log('CLEANUP: isolated smoke schema removed');
  }
}
