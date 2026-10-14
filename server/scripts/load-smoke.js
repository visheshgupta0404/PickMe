// Isolated loopback test: never creates rooms in the user's running server.
import { createServer } from 'node:http';
import { once } from 'node:events';
import { performance } from 'node:perf_hooks';
import { Server } from 'socket.io';
import { io as client } from 'socket.io-client';
delete process.env.DATABASE_URL;
delete process.env.ROOM_STORE_PATH;
const { registerSocketHandlers } = await import('../src/socketHandlers.js');

const call = (socket, event, payload) => new Promise((resolve, reject) => socket.timeout(12000).emit(event, payload, (error, result) => {
  if (error || !result?.success) reject(new Error(error?.message || result?.error || 'Request failed')); else resolve(result);
}));
const http = createServer(); const io = new Server(http); const stop = registerSocketHandlers(io);
await new Promise(resolve => http.listen(0, '127.0.0.1', resolve));
const sockets = [], groups = [], latencies = [];
let deliveries = 0;
try {
  for (let group = 0; group < 6; group++) {
    const members = [];
    for (let seat = 0; seat < 4; seat++) {
      const socket = client(`http://127.0.0.1:${http.address().port}`, { reconnection: false });
      sockets.push(socket); members.push(socket); await once(socket, 'connect');
    }
    const { room } = await call(members[0], 'room:create', { roomId: `LOAD-${group}`, teamSize: 5 });
    for (const socket of members.slice(1)) await call(socket, 'room:join', { roomId: room.id, player: { name: `Guest ${group}` } });
    for (const socket of members) socket.on('chat:message', message => {
      if (!message.content.startsWith(`${room.id}:`)) throw new Error('Cross-room delivery');
      deliveries++;
    });
    groups.push({ members, roomId: room.id });
  }
  const rounds = Math.min(30, Math.max(1, Number(process.env.LOAD_ROUNDS) || 10));
  for (let round = 0; round < rounds; round++) {
    await Promise.all(groups.flatMap(({ members, roomId }) => members.map(async (socket, seat) => {
      const start = performance.now();
      await call(socket, 'chat:send', { roomId, message: { content: `${roomId}: message ${round} from ${seat}` } });
      latencies.push(performance.now() - start);
    })));
    await new Promise(resolve => setTimeout(resolve, 1500));
  }
  const expected = rounds * sockets.length * 4;
  if (deliveries !== expected) throw new Error(`Expected ${expected} deliveries, got ${deliveries}`);
  latencies.sort((a, b) => a - b);
  const p95 = latencies[Math.ceil(latencies.length * .95) - 1];
  if (p95 > 5000) throw new Error(`Chat acknowledgement p95 exceeds 5 seconds: ${p95}`);
  console.log(JSON.stringify({ clients: sockets.length, rooms: groups.length, acceptedMessages: latencies.length, deliveries, acknowledgementP95Ms: Math.round(p95), scope: 'loopback lobby chat; no live actor or public proxy capacity claim' }));
} finally { sockets.forEach(socket => socket.disconnect()); stop(); await new Promise(resolve => io.close(resolve)); }
