import {
  createRoom,
  joinRoomSlot,
  getRoom,
  normalizeRoomId,
  startGameSession
} from './src/services/gameEngine.js';

let passed = 0;
let failed = 0;

const assert = (name, condition, extra = '') => {
  if (condition) {
    console.log(`  ✅ ${name}`);
    passed++;
  } else {
    console.error(`  ❌ ${name} ${extra}`);
    failed++;
  }
};

console.log('━━━ Testing Room Normalization & Joining Fixes ━━━');

// 1. Test normalizeRoomId
assert('ROOM-7842 matches', normalizeRoomId('ROOM-7842') === 'ROOM-7842');
assert('room-7842 normalizes', normalizeRoomId('room-7842') === 'ROOM-7842');
assert('7842 normalizes to ROOM-7842', normalizeRoomId('7842') === 'ROOM-7842');
assert('Pasted string normalizes', normalizeRoomId('Room: ROOM-7842 | Passcode: 4821') === 'ROOM-7842');
assert('Spaces normalize', normalizeRoomId('  ROOM 9123  ') === 'ROOM-9123');

// 2. Test createRoom with explicit roomId
const r1 = createRoom({
  roomId: 'ROOM-7842',
  hostId: 'host_p1',
  hostName: 'Julian Host',
  passcode: '4821',
  teamSize: 4
});
assert('Room created with specified ID', r1.id === 'ROOM-7842');
assert('Passcode is 4821', r1.passcode === '4821');

// 3. Test re-calling createRoom with same roomId does not wipe room
const r1Updated = createRoom({
  roomId: 'ROOM-7842',
  hostId: 'host_p1',
  hostName: 'Julian Host Senior',
  passcode: '4821',
  difficulty: 'HARD',
  teamSize: 4
});
assert('Room updated without breaking', r1Updated.id === 'ROOM-7842');
assert('Difficulty updated to HARD', r1Updated.difficulty === 'HARD');

// 4. Test joining by partial/digits "7842"
const joinRes1 = joinRoomSlot('7842', {
  id: 'joiner_p2',
  name: 'Marcus Vance',
  passcode: '4821'
});
assert('Join by 4-digit code succeeds', joinRes1.suspect.name === 'Marcus Vance');
assert('Suspect is human', joinRes1.suspect.isHuman === true);

// 5. Test joining with wrong passcode throws
let passErrorThrown = false;
try {
  joinRoomSlot('ROOM-7842', {
    id: 'joiner_p3',
    name: 'Eve Intruder',
    passcode: 'wrong'
  });
} catch (e) {
  passErrorThrown = e.message.includes('Invalid room passcode');
}
assert('Wrong passcode throws error', passErrorThrown);

// 6. Test joining with pasted invite string
const joinRes2 = joinRoomSlot('Room: ROOM-7842 | Passcode: 4821', {
  id: 'joiner_p3',
  name: 'Elena Rostova',
  passcode: '4821'
});
assert('Join with full pasted string succeeds', joinRes2.suspect.name === 'Elena Rostova');

// 7. Verify suspects roster
const currentRoom = getRoom('ROOM-7842');
assert('Roster has 4 suspects', currentRoom.suspects.length === 4);
assert('Seat 0 is Host', currentRoom.suspects[0].id === 'host_p1');
assert('Seat 1 is Marcus', currentRoom.suspects[1].id === 'joiner_p2');
assert('Seat 2 is Elena', currentRoom.suspects[2].id === 'joiner_p3');
assert('Seat 3 is Bot', currentRoom.suspects[3].isBot === true);

// 8. Start game session
const launched = startGameSession('7842', 'host_p1');
assert('Game launched to IN_PROGRESS', launched.status === 'IN_PROGRESS');

console.log(`\nResults: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
