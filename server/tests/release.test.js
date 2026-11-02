import { publicId } from '../src/services/publicIdentity.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { once } from 'node:events';
import { io } from 'socket.io-client';
import { createServer } from 'node:http';
import { createRoom, findActiveRoom, getRoom, executeRoomPick, startGameSession,
  advanceNextRound, joinRoomSlot, postRoomMessage, expireRooms } from '../src/services/gameEngine.js';
import { issueSession, authorizeSession } from '../src/services/sessionService.js';
import { generateActorResponse } from '../src/services/botActorService.js';
import { validateConfig } from '../src/services/validation.js';

test('engine preserves private roles, strict access and strike invariants', () => {
  const id = `UNIT-${Date.now()}`;
  const room = createRoom({ roomId: id, hostId: 'host', teamSize: 5, passcode: '4321' });
  assert.equal('passcode' in room, false);
  assert.equal('passcodeHash' in room, false);
  assert.equal(room.hiddenOneId, null);
  assert.throws(() => joinRoomSlot(id, { id: 'intruder' }), /passcode/);
  assert.throws(() => joinRoomSlot(id, { id: 'intruder', passcode: 'wrong' }), /passcode/);
  assert.throws(() => createRoom({ roomId: id, hostId: 'host' }), /already in use/);
  const joined = joinRoomSlot(id, { id: 'guest', passcode: '4321' });
  assert.equal(findActiveRoom(id).suspects.filter(s => s.isHuman).length, 2);
  assert.throws(() => joinRoomSlot(id, { id: 'guest', passcode: '4321' }), /session/);
  const token = issueSession(id, 'guest');
  assert.equal(authorizeSession(id, token).player.id, 'guest');
  assert.throws(() => authorizeSession(id, 'bad'), /session/);
  assert.equal(JSON.stringify(getRoom(id)).includes(token), false);
  assert.throws(() => startGameSession(id), /humans/);
  joinRoomSlot(id, { id: 'guest2', passcode: '4321' });
  joinRoomSlot(id, { id: 'guest3', passcode: '4321' });
  const started = startGameSession(id);
  assert.equal(new Set(started.suspects.map(s => s.pickScore)).size, 1, 'initial score must not reveal role');
  const secret = findActiveRoom(id).hiddenOneId;
  assert.equal(started.hiddenOneId, null);
  assert.throws(() => executeRoomPick(id, { suspectId: 'unknown' }), /cannot be accused/);
  const innocent = started.suspects.find(s => s.id === publicId(findActiveRoom(id), 'guest'));
  const wrong = executeRoomPick(id, { suspectId: innocent.id });
  assert.equal(wrong.strikesRemaining, started.strikesRemaining - 1);
  assert.throws(() => executeRoomPick(id, { suspectId: innocent.id }), /cleared/);
  const won = executeRoomPick(id, { suspectId: publicId(findActiveRoom(id), secret) });
  assert.equal(won.status, 'VICTORY');
  assert.equal(won.hiddenOneId, publicId(findActiveRoom(id), secret));
  assert.equal(won.humanMessageCount, 0);
  assert.equal(won.efficiencyScore, Math.max(0, 3500 - won.elapsedSeconds * 2 + won.strikesRemaining * 250));
  assert.equal(postRoomMessage(id, { content: 'late' }), null);
  assert.throws(() => startGameSession(id), /ended/);
});

test('capacity, constraints, defeat, bounded history and expiry', () => {
  assert.throws(() => createRoom({ teamSize: 100000 }), /capacity/);
  assert.throws(() => validateConfig({ teamSize: '4' }), /capacity/);
  assert.throws(() => validateConfig({ hostName: 'x'.repeat(500) }), /Name/);
  const id = `BOUNDS-${Date.now()}`;
  createRoom({ roomId: id, teamSize: 3, difficulty: 'HARD' });
  joinRoomSlot(id, { id: 'human' });
  assert.throws(() => joinRoomSlot(id, { id: 'another' }), /full/);
  startGameSession(id);
  const seenQuestionIds = new Set([findActiveRoom(id).activeQuestion.id]);
  for (let r = 2; r <= 9; r++) {
    const next = advanceNextRound(id);
    assert.equal(next.timeLeft, Math.max(15, 45 - 5 * (r - 1)));
    assert.equal(next.minWords, 6 + 5 * (r - 1));
    assert.equal(next.activeQuestion.tier, Math.min(3, 1 + Math.floor((r - 1) / 3)));
    assert.equal(seenQuestionIds.has(next.activeQuestion.id), false, 'a question should not repeat in a match before its tier deck is exhausted');
    seenQuestionIds.add(next.activeQuestion.id);
  }
  for (let i = 0; i < 300; i++) postRoomMessage(id, { content: `statement ${i}`, _skipBotReply: true });
  assert.equal(getRoom(id).messages.length, 80);
  assert.ok(findActiveRoom(id).archivedMessages.length <= 160);
  assert.throws(() => postRoomMessage(id, { content: 'x'.repeat(2001) }), /2000/);
  const defeatId = `DEFEAT-${Date.now()}`;
  createRoom({ roomId: defeatId, teamSize: 3, difficulty: 'HARD' });
  joinRoomSlot(defeatId, { id: 'human2' });
  const started = startGameSession(defeatId);
  const wrong = started.suspects.find(s => s.id === publicId(findActiveRoom(defeatId), 'human2'));
  assert.equal(executeRoomPick(defeatId, { suspectId: wrong.id }).status, 'DEFEAT');
  findActiveRoom(defeatId).createdAt = Date.now() - 7 * 3600000;
  expireRooms(); assert.equal(getRoom(defeatId), null);
});

const call = (socket, event, value) => new Promise((resolve, reject) => {
  socket.timeout(12000).emit(event, value, (error, result) => error ? reject(error) : resolve(result));
});
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const start = (storePath, extra = {}) => new Promise((resolve, reject) => {
  const child = spawn(process.execPath, ['src/server.js'], { cwd: path.resolve(import.meta.dirname, '..'),
    env: { ...process.env, PORT: '0', HOST: '127.0.0.1', ROOM_STORE_PATH: storePath,
      CLIENT_ORIGIN: 'http://localhost:5173', ML_SERVICE_URL: 'http://127.0.0.1:1',
      PICKME_LOAD_LOCAL_ENV: 'false', DATABASE_URL: '', DATABASE_URL_UNPOOLED: '', ACTOR_API_URL: '', ACTOR_MODEL: '', ACTOR_API_KEY: '', ACTOR_REQUIRE_LLM: 'false', ...extra }, stdio: ['ignore', 'pipe', 'pipe'] });
  const timer = setTimeout(() => { child.kill(); reject(new Error('Server did not start')); }, 10000);
  let output = '';
  child.stdout.on('data', chunk => {
    output += chunk;
    const match = output.match(/listening on (\d+)/);
    if (match) { clearTimeout(timer); resolve({ child, url: `http://127.0.0.1:${match[1]}` }); }
  });
  child.on('error', error => { clearTimeout(timer); reject(error); });
  child.stderr.on('data', chunk => { output += chunk; });
  child.on('exit', code => { clearTimeout(timer); if (code) reject(new Error(output)); });
});
const stop = async child => {
  if (child.exitCode !== null || child.signalCode !== null) return;
  const closed = once(child, 'exit'); child.kill(); await closed;
};
const socketAt = async url => {
  const socket = io(url, { transports: ['websocket'], reconnection: false });
  await Promise.race([once(socket, 'connect'), once(socket, 'connect_error').then(([error]) => { throw error; })]);
  return socket;
};

test('real multiplayer security, recovery, server clock and restart persistence', { timeout: 40000 }, async () => {
  const directory = mkdtempSync(path.join(tmpdir(), 'pickme-release-'));
  const store = path.join(directory, 'rooms.json');
  let server = await start(store);
  const sockets = [];
  try {
    const host = await socketAt(server.url); sockets.push(host);
    const guest = await socketAt(server.url); sockets.push(guest);
    const attacker = await socketAt(server.url); sockets.push(attacker);
    const created = await call(host, 'room:create', { roomId: 'RELEASE-TEST', hostId: 'spoofed', teamSize: 3, passcode: '1234' });
    assert.equal(created.success, true);
    assert.notEqual(created.playerId, 'spoofed');
    assert.equal('passcode' in created.room, false);
    const roomId = created.room.id;
    assert.equal((await call(attacker, 'room:join', { roomId, player: { id: created.playerId } })).success, false);
    assert.equal((await call(attacker, 'room:resume', { roomId, sessionToken: 'bad' })).success, false);
    assert.equal((await call(attacker, 'game:start', { roomId })).success, false);
    assert.equal((await call(attacker, 'chat:send', { roomId, message: { content: 'intrusion' } })).success, false);
    assert.equal((await fetch(`${server.url}/api/ready`)).status, 200);
    assert.equal((await fetch(`${server.url}/api/metrics`)).status, 403);
    assert.equal((await fetch(`${server.url}/api/rooms/${roomId}/pick`, { method: 'POST' })).status, 410);
    assert.equal((await fetch(`${server.url}/api/rooms/${roomId}/state`)).status, 403);
    assert.equal((await fetch(`${server.url}/api/rooms/${roomId}/state`, { headers: { Authorization: `Bearer ${created.sessionToken}` } })).status, 200);
    const joined = await call(guest, 'room:join', { roomId, passcode: '1234', player: { id: created.playerId, name: 'Guest' } });
    assert.equal(joined.success, true); assert.notEqual(joined.playerId, created.playerId);
    assert.equal((await call(guest, 'game:start', { roomId })).success, false);
    const hostReceived = once(host, 'chat:message');
    const sent = await call(guest, 'chat:send', { roomId, message: { content: 'Lobby shared message', senderId: created.playerId } });
    assert.equal(sent.message.senderId, joined.playerId);
    assert.equal((await hostReceived)[0].id, sent.message.id);
    assert.equal(sent.message.scoreSource, 'HEURISTIC_FALLBACK');
    assert.equal((await call(guest, 'chat:send', { roomId, message: { content: 123 } })).success, false);
    assert.equal((await call(guest, 'chat:send', { roomId, message: { content: 'x'.repeat(2001) } })).success, false);
    const game = await call(host, 'game:start', { roomId });
    assert.equal(game.room.status, 'IN_PROGRESS');
    assert.equal(new Set(game.room.suspects.map(s => s.pickScore)).size <= 2, true);
    assert.equal((await call(host, 'game:advance_round', { roomId })).success, false);
    const privateRoom = JSON.parse(readFileSync(store, 'utf8')).rooms[0];
    const secret = privateRoom.aliases[privateRoom.hiddenOneId].id;
    const target = game.room.suspects.find(s => s.id === secret);
    await call(guest, 'chat:send', { roomId, message: { content: `@${target.name} explain yourself` } });
    const terminal = await call(guest, 'game:pick', { roomId, suspectId: secret });
    assert.equal(terminal.success, true, terminal.error);
    assert.equal(terminal.room.status, 'VICTORY');
    let lateMessages = 0;
    host.on('chat:message', () => lateMessages++);
    await wait(3800);
    assert.equal(lateMessages, 0, 'no delayed replies after victory');
    assert.equal((await call(host, 'game:start', { roomId })).success, false);
    host.disconnect();
    await wait(100);
    const recovered = await call(guest, 'room:resume', { roomId, sessionToken: joined.sessionToken });
    assert.equal(recovered.room.hostPlayerId, privateRoom.aliases[joined.playerId].id);
    assert.equal((await call(guest, 'room:resume', { roomId, sessionToken: joined.sessionToken })).success, true, 'same-socket recovery must not disconnect itself');
    for (const socket of sockets) socket.disconnect();
    await stop(server.child);
    server = await start(store);
    const refreshed = await socketAt(server.url); sockets.push(refreshed);
    const afterRestart = await call(refreshed, 'room:resume', { roomId, sessionToken: joined.sessionToken });
    assert.equal(afterRestart.success, true);
    assert.equal(afterRestart.room.status, 'VICTORY');
    assert.equal(afterRestart.room.messages.some(m => m.content === 'Lobby shared message'), false, 'lobby history remains separated');
    assert.equal((await call(refreshed, 'room:leave', {})).success, true);
    assert.equal((await call(refreshed, 'room:resume', { roomId, sessionToken: joined.sessionToken })).success, false);
    // Prove deadlines advance without a browser or host event.
    const clockRoom = await call(refreshed, 'room:create', { roomId: 'CLOCK-TEST', teamSize: 3 });
    const clockGuest = await socketAt(server.url); sockets.push(clockGuest);
    await call(clockGuest, 'room:join', { roomId: clockRoom.room.id, player: { name: 'Clock Guest' } });
    await call(refreshed, 'game:start', { roomId: clockRoom.room.id });
    refreshed.disconnect();
    await stop(server.child);
    const snapshot = JSON.parse(readFileSync(store, 'utf8'));
    const timed = snapshot.rooms.find(r => r.id === 'CLOCK-TEST');
    timed.roundEndsAt = Date.now() - 1000;
    const { writeFileSync } = await import('node:fs'); writeFileSync(store, JSON.stringify(snapshot));
    server = await start(store);
    await wait(1200);
    const clockSocket = await socketAt(server.url); sockets.push(clockSocket);
    const nextRound = await call(clockSocket, 'room:resume', { roomId: 'CLOCK-TEST', sessionToken: clockRoom.sessionToken });
    assert.equal(nextRound.room.currentRound, 2);
  } finally { for (const socket of sockets) socket.disconnect(); if (server.child.exitCode === null) await stop(server.child); }
});

test('offline backup restores an active match, session and chat; rejects tampering and overwrites', { timeout: 30000 }, async () => {
  const { execFile } = await import('node:child_process');
  const { promisify } = await import('node:util');
  const run = promisify(execFile);
  const directory = mkdtempSync(path.join(tmpdir(), 'pickme-restore-'));
  const store = path.join(directory, 'source.json'), backup = path.join(directory, 'backup.json'), restored = path.join(directory, 'restored.json');
  const cwd = path.resolve(import.meta.dirname, '..');
  const env = { ...process.env, PICKME_LOAD_LOCAL_ENV: 'false', DATABASE_URL: '', DATABASE_URL_UNPOOLED: '', ROOM_STORE_PATH: store };
  let server = await start(store);
  const sockets = [];
  try {
    const host = await socketAt(server.url), guest = await socketAt(server.url); sockets.push(host, guest);
    const created = await call(host, 'room:create', { roomId: 'RESTORE-DRILL', teamSize: 3 });
    const joined = await call(guest, 'room:join', { roomId: created.room.id, player: { name: 'Restore Guest' } });
    await call(host, 'game:start', { roomId: created.room.id });
    const sent = await call(guest, 'chat:send', { roomId: created.room.id, message: { content: 'This message must survive the backup.' } });
    assert.equal(sent.success, true);
    const saved = JSON.parse((await run(process.execPath, ['scripts/backup.js', backup], { cwd, env })).stdout);
    assert.equal(saved.rooms, 1);
    await assert.rejects(run(process.execPath, ['scripts/restore-file.js', backup, '0'.repeat(64), restored], { cwd, env }));
    const result = JSON.parse((await run(process.execPath, ['scripts/restore-file.js', backup, saved.sha256, restored], { cwd, env })).stdout);
    assert.equal(result.restored, true);
    await assert.rejects(run(process.execPath, ['scripts/restore-file.js', backup, saved.sha256, restored], { cwd, env }), 'existing store cannot be overwritten');
    await stop(server.child);
    server = await start(restored);
    const recovered = await socketAt(server.url); sockets.push(recovered);
    const resumed = await call(recovered, 'room:resume', { roomId: created.room.id, sessionToken: joined.sessionToken });
    assert.equal(resumed.success, true);
    assert.equal(resumed.room.status, 'IN_PROGRESS');
    assert.ok(resumed.room.messages.some(m => m.content === 'This message must survive the backup.'));
    const raw = JSON.parse(readFileSync(restored, 'utf8')).rooms[0];
    assert.equal((await call(recovered, 'game:pick', { roomId: created.room.id, suspectId: raw.aliases[raw.hiddenOneId].id })).room.status, 'VICTORY');
    const health = JSON.parse((await run(process.execPath, ['scripts/check-health.js', server.url], { cwd, env })).stdout);
    assert.equal(health.healthy, true);
    await stop(server.child);
    await assert.rejects(run(process.execPath, ['scripts/check-health.js', server.url], { cwd, env }), 'an offline backend must fail the readiness check');
  } finally {
    sockets.forEach(socket => socket.disconnect());
    if (server.child.exitCode === null) await stop(server.child);
  }
});

test('actor provider and fallback are honest and role context is server only', async () => {
  let captured;
  const provider = createServer((req, res) => {
    let data = ''; req.on('data', chunk => data += chunk);
    req.on('end', () => { captured = JSON.parse(data); res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ choices: [{ message: { content: 'I was reviewing the inventory at the library.' } }] })); });
  });
  await new Promise(resolve => provider.listen(0, '127.0.0.1', resolve));
  const oldURL = process.env.ACTOR_API_URL, oldModel = process.env.ACTOR_MODEL;
  try {
    process.env.ACTOR_API_URL = `http://127.0.0.1:${provider.address().port}`;
    process.env.ACTOR_MODEL = 'test-model';
    const response = await generateActorResponse({ botId: 'bot', botName: 'A', isTheHiddenOne: true,
      activeQuestion: { text: 'Where were you?' }, recentMessages: [] });
    assert.equal(response.source, 'LLM');
    assert.match(captured.messages[0].content, /infiltrator/);
    assert.equal(captured.messages.at(-1).content, 'Where were you?');
    delete process.env.ACTOR_API_URL;
    assert.equal((await generateActorResponse({ botId: 'bot', botName: 'A' })).source, 'SCRIPTED');
  } finally {
    oldURL === undefined ? delete process.env.ACTOR_API_URL : process.env.ACTOR_API_URL = oldURL;
    oldModel === undefined ? delete process.env.ACTOR_MODEL : process.env.ACTOR_MODEL = oldModel;
    await new Promise(resolve => provider.close(resolve));
  }
});
