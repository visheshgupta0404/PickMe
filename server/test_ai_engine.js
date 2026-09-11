/**
 * test_ai_engine.js — Dual-AI Engine Integration Test Suite
 * Tests: Actor AI Contextual Bot Generator & Detective ML Suspicion Evaluator
 */

import { generateBotResponse } from './src/services/botActorService.js';
import { evaluateMessageSuspicion } from './src/services/mlClient.js';
import { createRoom, startGameSession, postRoomMessage, getRoom } from './src/services/gameEngine.js';

let passed = 0;
let failed = 0;

const assert = (name, cond, note = '') => {
  if (cond) {
    console.log(`  ✅ ${name}`);
    passed++;
  } else {
    console.error(`  ❌ ${name}${note ? ' — ' + note : ''}`);
    failed++;
  }
};

const section = (title) => console.log(`\n━━━ ${title} ━━━`);

async function runTests() {
  section('1. Actor AI: Contextual Bot Dialogue Generation');
  
  const archetypes = ['analytical', 'diplomat', 'deflector', 'cryptic', 'inquisitor'];
  
  for (const arch of archetypes) {
    const innocentResp = generateBotResponse({
      botId: `bot_${arch}`,
      botName: `Agent ${arch.toUpperCase()}`,
      personalityId: arch,
      isTheHiddenOne: false,
      activeQuestion: { text: 'Where were you during the 9 PM network breach?', tier: 1 }
    });
    
    assert(`${arch.toUpperCase()} (Innocent) generated valid dialogue`, !!innocentResp.content && innocentResp.content.length > 20);
    assert(`${arch.toUpperCase()} (Innocent) has realistic delay (1.4s-3.5s)`, innocentResp.delayMs >= 1400 && innocentResp.delayMs <= 3600);

    const infiltratorResp = generateBotResponse({
      botId: `bot_${arch}_infiltrator`,
      botName: `Disguised ${arch.toUpperCase()}`,
      personalityId: arch,
      isTheHiddenOne: true,
      activeQuestion: { text: 'Where were you during the 9 PM network breach?', tier: 1 }
    });

    assert(`${arch.toUpperCase()} (Infiltrator) generated distinct dialogue`, !!infiltratorResp.content && infiltratorResp.content !== innocentResp.content);
  }

  section('2. Detective ML: Linguistic & Cadence Feature Scoring');

  const innocentMsg = "Access logs confirm my workstation was executing routine batch diagnostics on Sub-Level 2 between 20:30 and 21:45.";
  const innocentEval = await evaluateMessageSuspicion({
    message: innocentMsg,
    senderId: 'bot_analytical',
    senderName: 'Agent Analytical',
    responseTimeSec: 2.8,
    isBot: true
  });

  console.log(`  [Innocent Eval] Score: ${innocentEval.suspicionScore}%, Source: ${innocentEval.source}, Flags:`, innocentEval.flagReasons);
  assert('Innocent statement gets low suspicion score (< 50%)', innocentEval.suspicionScore < 50);
  assert('Innocent eval returns valid probability & features', innocentEval.probability !== undefined && !!innocentEval.features);

  const evasiveMsg = "Why are you asking me?! Someone else definitely accessed the corridor override, check them! I have nothing to hide...";
  const evasiveEval = await evaluateMessageSuspicion({
    message: evasiveMsg,
    senderId: 'bot_deflector',
    senderName: 'Agent Deflector',
    responseTimeSec: 0.9,
    isBot: true
  });

  console.log(`  [Evasive Eval] Score: ${evasiveEval.suspicionScore}%, Source: ${evasiveEval.source}, Flags:`, evasiveEval.flagReasons);
  assert('Evasive statement gets elevated suspicion score (>= 60%)', evasiveEval.suspicionScore >= 60);
  assert('Evasive statement flags deflection or hesitation', evasiveEval.flagReasons.length > 0);

  section('3. Full Engine & Suspect State Integration');

  const room = createRoom({
    roomId: 'ROOM-AI-TEST',
    hostId: 'host_p1',
    hostName: 'Julian Sterling',
    teamSize: 4
  });

  const liveRoom = startGameSession('ROOM-AI-TEST', 'host_p1');
  assert('Game session started in progress', liveRoom.status === 'IN_PROGRESS');

  // Post ML-evaluated message
  postRoomMessage('ROOM-AI-TEST', {
    senderId: 'bot_1',
    senderName: 'Bot Alpha',
    content: evasiveMsg,
    isBot: true,
    pickScore: evasiveEval.suspicionScore,
    _skipBotReply: true
  });

  const updatedRoom = getRoom('ROOM-AI-TEST');
  const suspect1 = updatedRoom.suspects.find(s => s.id === 'bot_1');
  assert('Suspect pickScore updated in game state', suspect1?.pickScore === evasiveEval.suspicionScore);

  console.log(`\n════════════════════════════════════════`);
  console.log(`  AI Engine Tests Passed: ${passed}`);
  console.log(`  AI Engine Tests Failed: ${failed}`);
  console.log(`════════════════════════════════════════`);

  if (failed > 0) process.exit(1);
}

runTests();
