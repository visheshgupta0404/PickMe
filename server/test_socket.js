/**
 * Test Socket.IO connection and room:create flow
 */
import { io } from 'socket.io-client';

const socket = io('http://localhost:5000', {
  transports: ['websocket'],
  timeout: 5000
});

let passed = 0;
let failed = 0;

const test = (name, result, expected) => {
  if (result === expected || (expected === 'truthy' && result)) {
    console.log(`  ✅ ${name}`);
    passed++;
  } else {
    console.log(`  ❌ ${name}: got ${JSON.stringify(result)}, expected ${expected}`);
    failed++;
  }
};

socket.on('connect', () => {
  console.log('\n[Test] 🔌 Socket.IO connected:', socket.id);
  test('Socket connected', socket.connected, true);

  // Test 1: room:create
  socket.emit('room:create', {
    hostName: 'Test Agent',
    hostTitle: 'Test Inquisitor',
    hostAvatarId: 'avatar_noir_fedora',
    mode: 'AI_INFILTRATOR',
    difficulty: 'MEDIUM',
    teamSize: 3,
    passcode: '1234',
    customTeammates: []
  });
});

socket.on('room:created', (room) => {
  console.log('\n[Test] 🏠 Room created:', room.id);
  test('Room has ID', room.id, 'truthy');
  test('Room has suspects', room.suspects?.length >= 3, true);
  test('Room status IN_PROGRESS', room.status, 'IN_PROGRESS');
  test('Room has minWords', typeof room.minWords, 'number');
  test('Room has strikesRemaining', typeof room.strikesRemaining, 'number');

  // Test 2: chat:send
  const roomId = room.id;
  socket.emit('room:join', {
    roomId,
    passcode: '1234',
    player: { id: 'player_user', name: 'Test Agent', avatarId: 'avatar_noir_fedora', title: 'Lead Inquisitor', isBot: false, isHost: true }
  });

  setTimeout(() => {
    console.log('\n[Test] 💬 Sending chat message...');
    socket.emit('chat:send', {
      roomId,
      message: {
        senderId: 'player_user',
        senderName: 'Test Agent',
        avatarId: 'avatar_noir_fedora',
        content: 'I was in the server room reviewing the logs at that time period.'
      }
    });
  }, 500);
});

socket.on('presence:update', (list) => {
  console.log('\n[Test] 👥 Presence update received:', list.length, 'players');
  test('Presence list is array', Array.isArray(list), true);
  test('At least 1 player', list.length >= 1, true);
});

socket.on('chat:message', (msg) => {
  if (!msg.isSystem) {
    console.log(`\n[Test] 💬 Chat message received: "${msg.content?.slice(0, 40)}..."`);
    test('Message has senderName', msg.senderName, 'truthy');
    test('Message has content', msg.content, 'truthy');
    test('Message has pickScore', typeof msg.pickScore, 'number');
  }
});

socket.on('bot:typing', ({ name }) => {
  console.log(`\n[Test] ⌨️  Bot typing: ${name}`);
  test('Bot typing name truthy', name, 'truthy');
});

socket.on('error', (err) => {
  console.error('\n[Test] ❌ Server error:', err.message);
  failed++;
});

socket.on('connect_error', (err) => {
  console.error('\n[Test] ❌ Connection failed:', err.message);
  process.exit(1);
});

// Print results and exit after 7s
setTimeout(() => {
  socket.disconnect();
  console.log(`\n══════════════════════════════`);
  console.log(`  Tests passed: ${passed}`);
  console.log(`  Tests failed: ${failed}`);
  console.log(`══════════════════════════════\n`);
  process.exit(failed > 0 ? 1 : 0);
}, 7000);
