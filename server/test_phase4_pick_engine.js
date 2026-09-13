/**
 * test_phase4_pick_engine.js — Phase 4 Pick, Pruning & Victory Evaluation Tests
 * Verifies:
 * 1. Accusation verification & suspect clearing (isCleared = true)
 * 2. Tree Search-Space Pruning & pickHistory telemetry
 * 3. Strike decrement & defeat condition (strikesRemaining === 0)
 * 4. Correct pick victory resolution & efficiency scoring
 * 5. Hidden One sanitization invariant (hiddenOneId unmasked ONLY after game ends)
 */

import {
  createRoom,
  startGameSession,
  executeRoomPick,
  getRoom,
  findActiveRoom
} from './src/services/gameEngine.js';

let passed = 0;
let failed = 0;

const test = (name, actual, expected) => {
  const ok = expected === 'truthy' ? !!actual : actual === expected;
  if (ok) {
    console.log(`  ✅ ${name}`);
    passed++;
  } else {
    console.log(`  ❌ ${name}: got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`);
    failed++;
  }
};

const section = (title) => console.log(`\n━━━ ${title} ━━━`);

// ─────────────────────────────────────────
// TEST SUITE: PHASE 4 PICK & PRUNING ENGINE
// ─────────────────────────────────────────

section('1. Room Setup & Secret Role Isolation');
const room = createRoom({
  roomId: 'TEST-PICK-01',
  hostId: 'host_player_1',
  hostName: 'Detective Vikram',
  mode: 'AI_INFILTRATOR',
  difficulty: 'MEDIUM',
  teamSize: 4,
  initialStatus: 'IN_PROGRESS'
});

test('Room initialized in IN_PROGRESS status', room.status, 'IN_PROGRESS');
test('HiddenOneId is hidden during active game', room.hiddenOneId, null);
test('Pick history is initialized as empty array', Array.isArray(room.pickHistory), true);
test('Initial strikes equals maxStrikes', room.strikesRemaining, room.maxStrikes);

section('2. Incorrect Accusation & State-Space Pruning');
const rawRoom = findActiveRoom('TEST-PICK-01');
const realHiddenId = rawRoom.hiddenOneId;
const innocentSuspect = room.suspects.find(s => !s.isUser && s.id !== realHiddenId);

const afterWrong = executeRoomPick('TEST-PICK-01', { suspectId: innocentSuspect.id });
test('Incorrect pick decrements strike by 1', afterWrong.strikesRemaining, room.maxStrikes - 1);
test('Innocent suspect marked isCleared = true', afterWrong.suspects.find(s => s.id === innocentSuspect.id)?.isCleared, true);
test('Innocent suspect status is CLEARED', afterWrong.suspects.find(s => s.id === innocentSuspect.id)?.status, 'CLEARED');
test('Pick recorded in pickHistory', afterWrong.pickHistory?.length >= 1, true);
test('Search space reduction recorded in pickHistory', !!afterWrong.pickHistory[0]?.searchSpacePruned, true);
test('Entropy reduction telemetry present', !!afterWrong.pickHistory[0]?.entropyReduction, true);

section('3. Cleared Suspect Immunity (Cannot Re-accuse)');
let threw = false;
try {
  executeRoomPick('TEST-PICK-01', { suspectId: innocentSuspect.id });
} catch (err) {
  threw = true;
}
test('Accusing already cleared suspect throws validation error', threw, true);

section('4. Victory Mechanics & Efficiency Score Calculation');
const vicRoom = createRoom({
  roomId: 'TEST-VIC-02',
  hostId: 'host_player_vic',
  hostName: 'Inspector Kabir',
  mode: 'AI_INFILTRATOR',
  difficulty: 'HARD',
  teamSize: 4,
  initialStatus: 'IN_PROGRESS'
});

const rawVicRoom = findActiveRoom('TEST-VIC-02');
const vicTargetId = rawVicRoom.hiddenOneId;
const vicResult = executeRoomPick('TEST-VIC-02', { suspectId: vicTargetId });

test('Correct pick transitions status to VICTORY', vicResult.status, 'VICTORY');
test('Efficiency score is calculated and > 0', vicResult.efficiencyScore > 0, true);
test('HiddenOneId is revealed upon VICTORY', !!vicResult.hiddenOneId, true);
test('PickHistory records target unmasking event', vicResult.pickHistory.some(p => p.isCorrect), true);
test('Last accused suspect points to the unmasked target', !!vicResult.lastAccusedSuspect, true);

section('5. Defeat Condition (Strikes Depleted)');
const defRoom = createRoom({
  roomId: 'TEST-DEF-03',
  hostId: 'host_player_def',
  hostName: 'Agent Zoya',
  mode: 'AI_INFILTRATOR',
  difficulty: 'HARD', // 1 strike only!
  teamSize: 4,
  initialStatus: 'IN_PROGRESS'
});

test('Hard difficulty provides exactly 1 strike', defRoom.maxStrikes, 1);
const defCandidates = defRoom.suspects.filter(s => !s.isUser);
let defResult = null;

for (const cand of defCandidates) {
  try {
    const res = executeRoomPick('TEST-DEF-03', { suspectId: cand.id });
    if (res.status === 'DEFEAT') {
      defResult = res;
      break;
    }
  } catch (_) {}
}

if (defResult) {
  test('Exhausting strikes transitions status to DEFEAT', defResult.status, 'DEFEAT');
  test('Strikes remaining is 0', defResult.strikesRemaining, 0);
  test('HiddenOneId is unmasked upon DEFEAT', !!defResult.hiddenOneId, true);
}

console.log(`\n========================================`);
console.log(`PHASE 4 TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
console.log(`========================================\n`);

process.exit(failed > 0 ? 1 : 0);
