import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { Server } from 'socket.io';
import { io as client } from 'socket.io-client';
import { once } from 'node:events';
import { registerSocketHandlers } from '../src/socketHandlers.js';

const call = (socket, event, payload) => new Promise((resolve, reject) => {
  socket.timeout(12000).emit(event, payload, (error, result) => error ? reject(error) : resolve(result));
});

test('16 clients in four rooms keep chat isolated and lobby seats reusable', { timeout: 20000 }, async () => {
  const http = createServer();
  const server = new Server(http);
  const stop = registerSocketHandlers(server);
  await new Promise(resolve => http.listen(0, '127.0.0.1', resolve));
  const sockets = [];
  try {
    const groups = [];
    for (let index = 0; index < 4; index++) {
      const members = [];
      for (let seat = 0; seat < 4; seat++) {
        const socket = client(`http://127.0.0.1:${http.address().port}`, { reconnection: false });
        sockets.push(socket); await once(socket, 'connect'); members.push(socket);
      }
      const created = await call(members[0], 'room:create', { roomId: `ISOLATION-${index}`, teamSize: 5 });
      assert.equal(created.success, true);
      for (const guest of members.slice(1)) assert.equal((await call(guest, 'room:join', {
        roomId: created.room.id, player: { name: `Guest ${index}` },
      })).success, true);
      groups.push({ members, id: created.room.id });
    }
    const deliveries = await Promise.all(groups.flatMap(({ members, id }) => members.map((socket, seat) =>
      call(socket, 'chat:send', { roomId: id, message: { content: `${id} message ${seat}` } }))));
    assert.equal(deliveries.filter(r => r.success).length, 16);
    for (const group of groups) {
      const foreign = groups.find(g => g.id !== group.id);
      assert.equal((await call(group.members[1], 'chat:send', { roomId: foreign.id, message: { content: 'cross-room intrusion' } })).success, false);
      assert.equal((await call(group.members[1], 'room:leave', {})).success, true);
      assert.equal((await call(group.members[1], 'room:join', { roomId: group.id, player: { name: 'Returning guest' } })).success, true);
      assert.equal((await call(group.members[2], 'room:join', null)).success, false, 'malformed input rejected without crashing');
      const started = await call(group.members[0], 'game:start', { roomId: group.id });
      assert.equal(started.success, true);
      const playerMessages = started.room.messages.filter(m => !m.isSystem);
      assert.equal(playerMessages.length, 4);
      assert.equal(playerMessages.every(m => m.content.startsWith(group.id)), true);
    }
  } finally {
    for (const socket of sockets) socket.disconnect();
    stop(); await new Promise(resolve => server.close(resolve));
  }
});
