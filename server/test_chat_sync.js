import { io } from 'socket.io-client';

const url = 'http://localhost:5000';
const host = io(url, { transports: ['websocket'], timeout: 5000 });
const guest = io(url, { transports: ['websocket'], timeout: 5000 });
let roomId;
let failures = [];

const fail = (message) => failures.push(message);
const waitFor = (socket, event, predicate = () => true) => new Promise((resolve, reject) => {
  const timeout = setTimeout(() => {
    socket.off(event, handler);
    reject(new Error(`Timed out waiting for ${event}`));
  }, 5000);
  const handler = (value) => {
    if (!predicate(value)) return;
    clearTimeout(timeout);
    socket.off(event, handler);
    resolve(value);
  };
  socket.on(event, handler);
});

try {
  await Promise.all([waitFor(host, 'connect'), waitFor(guest, 'connect')]);
  const created = waitFor(host, 'room:created');
  host.emit('room:create', {
    roomId: `SYNC-${Date.now()}`,
    hostId: 'host_sync', hostName: 'Host', hostAvatarId: 'avatar_noir_fedora',
    mode: 'AI_INFILTRATOR', difficulty: 'MEDIUM', teamSize: 3, passcode: '1234',
  });
  roomId = (await created).id;

  const joined = waitFor(guest, 'room:joined');
  guest.emit('room:join', {
    roomId, passcode: '1234',
    player: { id: 'guest_sync', name: 'Guest', avatarId: 'avatar_cyber_visor', title: 'Agent' },
  });
  await joined;

  const hostLobbyMessage = waitFor(host, 'chat:message', msg => msg.content === 'Lobby sync check');
  const guestLobbyMessage = waitFor(guest, 'chat:message', msg => msg.content === 'Lobby sync check');
  guest.emit('chat:send', { roomId, message: { content: 'Lobby sync check' } });
  const [hostMsg, guestMsg] = await Promise.all([hostLobbyMessage, guestLobbyMessage]);
  if (hostMsg.id !== guestMsg.id) fail('clients received different message IDs');
  if (hostMsg.senderId !== 'guest_sync') fail('server did not bind message to joined player');

  const started = waitFor(guest, 'game:started');
  host.emit('game:start', { roomId });
  await started;

  const hostGameMessage = waitFor(host, 'chat:message', msg => msg.content === 'Interrogation sync check');
  const guestGameMessage = waitFor(guest, 'chat:message', msg => msg.content === 'Interrogation sync check');
  guest.emit('chat:send', { roomId, message: { content: 'Interrogation sync check' } });
  const [hostGameMsg, guestGameMsg] = await Promise.all([hostGameMessage, guestGameMessage]);
  if (hostGameMsg.id !== guestGameMsg.id) fail('in-game clients received different message IDs');

  const hostTransfer = waitFor(guest, 'room:state', room => room.hostPlayerId === 'guest_sync');
  host.disconnect();
  await hostTransfer;

  if (failures.length) throw new Error(failures.join('; '));
  console.log('Chat sync passed: lobby and in-game messages reach both clients, and host authority transfers on disconnect.');
} finally {
  host.disconnect();
  guest.disconnect();
}
