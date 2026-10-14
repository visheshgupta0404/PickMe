import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';

const run = code => new Promise(resolve => {
  const child = spawn(process.execPath, ['--input-type=module', '-e', code], {
    cwd: new URL('../', import.meta.url), env: { ...process.env, DATABASE_URL: process.env.POSTGRES_TEST_URL, DATABASE_URL_UNPOOLED: '', ROOM_STORE_PATH: '' },
  });
  let output = ''; child.stdout.on('data', chunk => output += chunk);
  child.stderr.resume(); child.on('exit', code => resolve({ code, output }));
});
test('Postgres snapshot survives engine restart and rejects a second writer', { skip: !process.env.POSTGRES_TEST_URL, timeout: 20000 }, async () => {
  const module = "./src/services/roomStore.js";
  const saved = await run(`const s = await import('${module}'); await s.loadRooms(); s.saveRooms(new Map([['test-room', { id: 'test-room', sessions: { hash: 'p1' }, hiddenOneId: 'bot1' }]])); await s.closeRoomStore();`);
  assert.equal(saved.code, 0);
  const loaded = await run(`const s = await import('${module}'); const r = await s.loadRooms(); console.log(JSON.stringify(r)); await s.closeRoomStore();`);
  assert.equal(loaded.code, 0);
  assert.equal(JSON.parse(loaded.output)[0].hiddenOneId, 'bot1');
  const owner = spawn(process.execPath, ['--input-type=module', '-e', `const s = await import('${module}'); await s.loadRooms(); console.log('READY'); process.stdin.once('data', async () => { await s.closeRoomStore(); process.exit(0); });`],
    { cwd: new URL('../', import.meta.url), env: { ...process.env, DATABASE_URL: process.env.POSTGRES_TEST_URL, DATABASE_URL_UNPOOLED: '', ROOM_STORE_PATH: '' } });
  owner.stderr.resume();
  try {
    await once(owner.stdout, 'data');
    assert.notEqual((await run(`const s = await import('${module}'); await s.loadRooms();`)).code, 0);
  } finally {
    const exited = once(owner, 'exit'); owner.stdin.write('stop'); await exited;
  }
});
