import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';

test('file write failure blocks readiness and later writes instead of reporting healthy storage', async () => {
  const code = `
    import assert from 'node:assert/strict';
    import fs from 'node:fs';
    import os from 'node:os';
    import path from 'node:path';
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pickme-disk-failure-'));
    process.env.ROOM_STORE_PATH = path.join(dir, 'rooms.json');
    const store = await import('./src/services/roomStore.js');
    assert.deepEqual(await store.loadRooms(), []);
    fs.mkdirSync(process.env.ROOM_STORE_PATH);
    assert.throws(() => store.saveRooms(new Map()), /storage is unavailable/);
    assert.equal(store.persistenceHealthy(), false);
    await assert.rejects(store.flushRoomStore(), /storage is unavailable/);
    assert.throws(() => store.saveRooms(new Map()), /storage is unavailable/);
    console.log('BLOCKED_AS_EXPECTED');
  `;
  const child = spawn(process.execPath, ['--input-type=module', '-e', code], {
    cwd: new URL('../', import.meta.url), env: { ...process.env, DATABASE_URL: '', DATABASE_URL_UNPOOLED: '' },
  });
  let output = '';
  child.stdout.on('data', chunk => output += chunk);
  child.stderr.resume();
  const exit = await new Promise((resolve, reject) => { child.on('error', reject); child.on('exit', resolve); });
  assert.equal(exit, 0);
  assert.match(output, /BLOCKED_AS_EXPECTED/);
});
