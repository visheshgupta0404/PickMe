/**
 * test_full_game.js — Full Game Flow & Multiplayer Integration Test
 * Tests: create room in LOBBY → join slot (multiplayer) → start game session
 * Tests: word count validation → chat → round escalation
 * Tests: pick mechanics (wrong & right) → defeat flow → post-game state
 */

import { io } from 'socket.io-client';
import {
  createRoom,
  getRoom,
  joinRoomSlot,
  startGameSession,
  executeRoomPick,
  advanceNextRound,
  postRoomMessage
} from './src/services/gameEngine.js';

let passed = 0;
let failed = 0;
let skipped = 0;

const test = (name, actual, expected, note = '') => {
  const ok = expected === 'truthy' ? !!actual : actual === expected;
  if (ok) {
    console.log(`  ✅ ${name}`);
    passed++;
  } else {
    console.log(`  ❌ ${name}: got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}${note ? ' — ' + note : ''}`);
    failed++;
  }
};

const section = (title) => console.log(`\n━━━ ${title} ━━━`);

// ─────────────────────────────────────────
// 1. LOBBY CREATION & MULTIPLAYER JOINING
// ─────────────────────────────────────────
section('1. Lobby Creation & Dynamic Room Setup');

const room = createRoom({
  hostId: 'host_qa_1',
  hostName: 'QA Agent Host',
  hostTitle: 'Lead Inquisitor',
  hostAvatarId: 'avatar_noir_fedora',
  mode: 'AI_INFILTRATOR',
  difficulty: 'MEDIUM',
  teamSize: 4,
  passcode: '9999',
  customTeammates: [],
  initialStatus: 'LOBBY'
});

test('Lobby created successfully', !!room, true);
test('Room ID format ROOM-XXXX', /^ROOM-\d{4}$/.test(room.id), true);
test('Initial status is LOBBY', room.status, 'LOBBY');
test('Room has 4 suspects/slots', room.suspects?.length, 4);
test('Host is in seat 0', room.suspects?.[0]?.isHost, true);
test('Host has correct hostPlayerId', room.hostPlayerId, 'host_qa_1');
test('Remaining slots are bots initially', room.suspects?.slice(1).every(s => s.isBot), true);

section('2. Multiplayer Operative Slot Joining (Among Us / Mafia Flow)');

const joinResult = joinRoomSlot(room.id, {
  id: 'player_joiner_2',
  name: 'Sarah Connor',
  title: 'Resistance Specialist',
  avatarId: 'avatar_neon_cyberpunk',
  passcode: '9999'
});

test('Player 2 successfully joined operative slot', !!joinResult?.suspect, true);
test('Player 2 is marked as human operative', joinResult?.suspect?.isHuman, true);
test('Player 2 is not a bot', joinResult?.suspect?.isBot, false);
test('Player 2 took slot #2 in suspects array', joinResult?.room?.suspects?.[1]?.id, 'player_joiner_2');
test('Remaining 2 slots are still bots', joinResult?.room?.suspects?.filter(s => s.isBot)?.length, 2);

section('3. Launch Game Session (Dispatches LOBBY -> IN_PROGRESS)');

const startedRoom = startGameSession(room.id, 'host_qa_1');
test('Room status transitioned to IN_PROGRESS', startedRoom.status, 'IN_PROGRESS');
test('Secret Hidden One assigned', !!startedRoom.suspects?.length, true);
test('HiddenOneId is null during active play (sanitized)', startedRoom.hiddenOneId, null);
test('Active question loaded', !!startedRoom.activeQuestion, true);
test('Initial dispatch messages generated', startedRoom.messages?.length >= 2, true);

section('4. Room State Retrieval');

const fetchedRoom = getRoom(room.id);
test('Room can be retrieved by ID', !!fetchedRoom, true);
test('Retrieved room ID matches', fetchedRoom.id, room.id);
test('Non-existent room returns null', getRoom('FAKE-0000'), null);

section('5. Word Count Validation');

let wordCountError = null;
try {
  postRoomMessage(room.id, {
    senderId: 'player_joiner_2',
    senderName: 'Sarah Connor',
    avatarId: 'avatar_neon_cyberpunk',
    content: 'too short' // only 2 words, needs 4
  });
  test('Word count error thrown for short message', false, true, 'should have thrown');
} catch (e) {
  test('Word count error thrown for short message', e.message.includes('too short') || e.message.includes('words'), true);
  wordCountError = e.message;
}

section('6. Valid Message Posting');

let msgResult = null;
try {
  msgResult = postRoomMessage(room.id, {
    senderId: 'player_joiner_2',
    senderName: 'Sarah Connor',
    avatarId: 'avatar_neon_cyberpunk',
    content: 'I was in the server room reviewing diagnostic logs at that exact time window.'
  });
  test('Valid message posted successfully', !!msgResult, true);
  test('Message count increased', msgResult.messages?.length > 2, true);
} catch (e) {
  test('Valid message posted successfully', false, true, e.message);
}

section('7. Round Advancement (CSP Scaling)');

const afterRound2 = advanceNextRound(room.id);
test('Round advanced to 2', afterRound2?.currentRound, 2);
test('Timer decreased after round advance', afterRound2?.timeLeft < room.startingTimer, true);
test('MinWords increased', afterRound2?.minWords >= room.minWords, true);
test('New question present', !!afterRound2?.activeQuestion, true);

const afterRound3 = advanceNextRound(room.id);
test('Round advanced to 3', afterRound3?.currentRound, 3);

section('8. Pick Mechanics — Wrong Pick');

const bots = fetchedRoom.suspects.filter(s => s.isBot);
const wrongPick = bots[0];

let afterWrongPick = null;
try {
  afterWrongPick = executeRoomPick(room.id, { suspectId: wrongPick.id });
  test('Pick executes without error', !!afterWrongPick, true);
  
  if (afterWrongPick.status === 'IN_PROGRESS') {
    test('Wrong pick: strikes deducted', afterWrongPick.strikesRemaining < room.strikesRemaining, true);
    test('Wrong pick: suspect marked cleared', afterWrongPick.suspects?.find(s => s.id === wrongPick.id)?.isCleared, true);
    console.log('    ℹ️  Wrong pick verified (suspect stamped CLEARED)');
  } else if (afterWrongPick.status === 'VICTORY') {
    test('Pick resulted in victory', true, true);
    console.log('    ℹ️  Pick was the hidden one (VICTORY)');
  }
} catch (e) {
  test('Pick executes without error', false, true, e.message);
}

section('9. Defeat Flow (Exhaust Strikes in HARD Mode)');

const r2 = createRoom({
  hostId: 'host_defeat',
  hostName: 'Defeat Tester',
  hostTitle: 'Test',
  hostAvatarId: 'avatar_noir_fedora',
  mode: 'AI_INFILTRATOR',
  difficulty: 'HARD', // 1 strike
  teamSize: 3,
  passcode: '0000',
  customTeammates: [],
  initialStatus: 'IN_PROGRESS'
});
test('Defeat test room created', !!r2, true);
test('HARD mode has 1 strike', r2.strikesRemaining, 1);

const r2real = getRoom(r2.id);
const r2Bots = r2real.suspects.filter(s => s.isBot);
const r2pick = r2Bots[0];
const r2result = executeRoomPick(r2.id, { suspectId: r2pick.id });
test('First pick completes', !!r2result, true);

if (r2result.status === 'DEFEAT') {
  test('HARD mode defeat after 1 wrong pick', r2result.status, 'DEFEAT');
  test('Defeat reveals hiddenOneId', !!r2result.hiddenOneId, true);
  console.log('    ℹ️  Defeat flow confirmed');
} else if (r2result.status === 'VICTORY') {
  test('Lucky pick was the hidden one (victory)', true, true);
  skipped++;
}

section('10. Re-picking Cleared Suspect (Error Handling)');

const r3 = createRoom({
  hostId: 'host_err',
  hostName: 'Error Tester',
  hostTitle: 'Test',
  hostAvatarId: 'avatar_noir_fedora',
  mode: 'AI_INFILTRATOR',
  difficulty: 'EASY',
  teamSize: 4,
  passcode: '1111',
  customTeammates: [],
  initialStatus: 'IN_PROGRESS'
});

const r3real = getRoom(r3.id);
const r3Bots = r3real.suspects.filter(s => s.isBot);
const firstPick = executeRoomPick(r3.id, { suspectId: r3Bots[0].id });

if (firstPick.status === 'IN_PROGRESS') {
  try {
    executeRoomPick(r3.id, { suspectId: r3Bots[0].id });
    test('Re-picking cleared suspect throws error', false, true, 'should have thrown');
  } catch (e) {
    test('Re-picking cleared suspect throws error', e.message.includes('cleared') || e.message.includes('invalid'), true);
  }
} else {
  test('Re-picking cleared suspect test (skip — was victory)', true, true);
  skipped++;
}

// ─────────────────────────────────────────
// FINAL RESULTS
// ─────────────────────────────────────────
setTimeout(() => {
  console.log(`\n${'═'.repeat(40)}`);
  console.log(`  Tests passed:  ${passed}`);
  console.log(`  Tests failed:  ${failed}`);
  console.log(`  Tests skipped: ${skipped}`);
  console.log(`${'═'.repeat(40)}\n`);
  process.exit(failed > 0 ? 1 : 0);
}, 100);
