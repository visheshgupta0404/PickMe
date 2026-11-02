import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { Server } from 'socket.io';
import { io as connect } from 'socket.io-client';
import { registerSocketHandlers } from '../src/socketHandlers.js';
import { findActiveRoom } from '../src/services/gameEngine.js';
import { publicId } from '../src/services/publicIdentity.js';

const call = (socket, event, payload) => new Promise((resolve, reject) => socket.timeout(5000).emit(event, payload, (error, result) => error ? reject(error) : resolve(result)));
const harness = async () => {
  const http = createServer(), io = new Server(http), stop = registerSocketHandlers(io), clients = [];
  await new Promise(resolve => http.listen(0, '127.0.0.1', resolve));
  const open = async () => {
    const socket = connect(`http://127.0.0.1:${http.address().port}`, { reconnection: false });
    clients.push(socket); await once(socket, 'connect'); return socket;
  };
  return { open, close: async () => { clients.forEach(s => s.disconnect()); stop(); await new Promise(resolve => io.close(resolve)); } };
};
const match = async (h, suffix) => {
  const host = await h.open(), a = await h.open(), b = await h.open();
  const created = await call(host, 'room:create', { roomId: `RESILIENCE-${suffix}`, hostName: 'Private Host Name', teamSize: 4 });
  assert.equal(created.success, true);
  const roomId = created.room.id;
  const joinedA = await call(a, 'room:join', { roomId, player: { name: 'Private Guest Alpha' } });
  const joinedB = await call(b, 'room:join', { roomId, player: { name: 'Private Guest Beta' } });
  return { host, a, b, created, joinedA, joinedB, roomId };
};

test('match start clears typing; wrong-pick history and system text use match aliases', async () => {
  const h = await harness();
  try {
    const m = await match(h, 'PRIVACY');
    const oldNames = findActiveRoom(m.roomId).suspects.map(player => player.name);
    await call(m.a, 'chat:typing', { roomId: m.roomId, active: true });
    const typing = [];
    m.host.on('chat:typing:update', value => typing.push(value));
    const started = await call(m.host, 'game:start', { roomId: m.roomId });
    assert.equal(started.success, true);
    assert.deepEqual(typing.at(-1)?.players, [], 'lobby typing must not link old and new identities');
    const raw = findActiveRoom(m.roomId), target = publicId(raw, m.joinedA.playerId);
    const picked = await call(m.host, 'game:pick', { roomId: m.roomId, suspectId: target });
    assert.equal(picked.success, true);
    assert.equal(picked.room.status, 'IN_PROGRESS');
    assert.equal(picked.room.strikesRemaining, started.room.strikesRemaining - 1);
    const alias = started.room.suspects.find(s => s.id === target);
    assert.equal(picked.room.pickHistory.at(-1).suspectName, alias.name);
    assert.equal(picked.room.pickHistory.at(-1).avatarId, alias.avatarId);
    const encoded = JSON.stringify(picked.room);
    for (const name of oldNames) assert.equal(encoded.includes(name), false, `old name must stay private: ${name}`);
    assert.ok(picked.room.messages.at(-1).content.includes(alias.name));
  } finally { await h.close(); }
});

test('host disconnect/reconnect and connection replacement preserve one seat and sealed roles', async () => {
  const h = await harness();
  try {
    const m = await match(h, 'RECOVERY');
    const started = await call(m.host, 'game:start', { roomId: m.roomId });
    const raw = findActiveRoom(m.roomId);
    const transferred = new Promise(resolve => {
      const listener = state => {
        if (raw.hostPlayerId !== m.joinedA.playerId) return;
        m.a.off('room:state', listener); resolve([state]);
      };
      m.a.on('room:state', listener);
    });
    m.host.disconnect();
    const [state] = await transferred;
    assert.equal(state.hostPlayerId, null);
    assert.equal(state.suspects.some(s => 'isBot' in s || 'isHost' in s), false);
    assert.equal(raw.hostPlayerId, m.joinedA.playerId);
    const returning = await h.open();
    const resumed = await call(returning, 'room:resume', { roomId: m.roomId, sessionToken: m.created.sessionToken });
    assert.equal(resumed.success, true);
    assert.equal(resumed.playerId, publicId(raw, m.created.playerId));
    assert.equal(resumed.isHost, false, 'reconnecting does not steal host duties');
    assert.equal(resumed.room.suspects.length, started.room.suspects.length);
    const replacement = await h.open();
    const disconnected = once(returning, 'disconnect');
    assert.equal((await call(replacement, 'room:resume', { roomId: m.roomId, sessionToken: m.created.sessionToken })).success, true);
    await disconnected;
    assert.equal((await call(replacement, 'game:start', { roomId: m.roomId })).success, false);
    const sent = await call(replacement, 'chat:send', { roomId: m.roomId, message: { content: 'Back after reconnecting.', responseTimeSec: 299 } });
    assert.equal(sent.success, true);
    assert.ok(Number(sent.message.responseTimeSec) < 10, 'client cannot forge the response-delay feature');
    const token = m.created.sessionToken;
    assert.equal((await call(replacement, 'room:leave', {})).success, true);
    assert.equal((await call(replacement, 'room:resume', { roomId: m.roomId, sessionToken: token })).success, false);
  } finally { await h.close(); }
});

test('simultaneous duplicate wrong picks cost one strike; concurrent winning picks finish once', async () => {
  const h = await harness();
  try {
    const m = await match(h, 'PICKS');
    const started = await call(m.host, 'game:start', { roomId: m.roomId });
    const raw = findActiveRoom(m.roomId), target = publicId(raw, m.joinedB.playerId);
    const attempts = await Promise.all([m.host, m.a].map(socket => call(socket, 'game:pick', { roomId: m.roomId, suspectId: target })));
    assert.equal(attempts.filter(r => r.success).length, 1);
    assert.equal(raw.strikesRemaining, started.room.strikesRemaining - 1);
    const hidden = publicId(raw, raw.hiddenOneId);
    raw.roundEndsAt = Date.now() + 8000;
    const wins = await Promise.all([m.host, m.a].map(socket => call(socket, 'game:pick', { roomId: m.roomId, suspectId: hidden })));
    assert.equal(wins.filter(r => r.success).length, 1);
    assert.equal(raw.status, 'VICTORY');
    assert.ok(raw.timeLeft <= 8, 'finished timer must freeze at remaining time, not reset to the full round');
    assert.equal(raw.pickHistory.filter(p => p.isCorrect).length, 1);
    assert.equal((await call(m.b, 'chat:send', { roomId: m.roomId, message: { content: 'Too late.' } })).success, false);
  } finally { await h.close(); }
});
