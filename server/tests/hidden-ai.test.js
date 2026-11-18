import test from 'node:test';
import assert from 'node:assert/strict';
import { createRoom, joinRoomSlot, startGameSession, findActiveRoom, postRoomMessage, executeRoomPick } from '../src/services/gameEngine.js';
import { publicId } from '../src/services/publicIdentity.js';
import { planActorTurn } from '../src/services/actorTurn.js';
import { characterMemory, generateBotResponse } from '../src/services/botActorService.js';

test('one AI among humans: waiting gate, unlinkable aliases, private roles and human accusations', () => {
  const id = `PRIVACY-${Date.now()}`;
  const lobby = createRoom({ roomId: id, teamSize: 3, hostId: 'private-host', hostName: 'Original Host' });
  assert.equal(lobby.suspects.filter(p => p.isOpenSlot).length, 1);
  assert.equal(lobby.suspects.filter(p => p.isReserved).length, 1);
  assert.throws(() => startGameSession(id), /humans/);
  joinRoomSlot(id, { id: 'private-guest', name: 'Original Guest' });
  const raw = findActiveRoom(id);
  const lobbyIds = raw.suspects.map(p => p.id);
  raw.suspects.forEach((player, index) => { player.avatarId = `private-lobby-avatar-${index}`; });
  assert.equal(raw.suspects.filter(p => p.isBot).length, 1);
  const started = startGameSession(id);
  assert.equal(started.hostPlayerId, null, 'a public host marker would identify a human');
  assert.equal(started.suspects.some(p => lobbyIds.includes(p.id)), false);
  assert.equal(new Set(started.suspects.map(player => player.name)).size, started.suspects.length, 'match aliases must be distinct');
  assert.equal(started.suspects.some(player => /^Agent [A-Z]\b/.test(player.name)), false, 'fixed Agent A/B labels make matches feel repeated');
  assert.ok(started.suspects.every(player => player.avatarId?.startsWith('avatar_')));
  assert.equal(started.suspects.some(player => player.avatarId.startsWith('private-lobby-avatar')), false);
  const forbidden = ['isBot', 'isHuman', 'isUser', 'personalityId', 'personalityLabel', 'quirk', 'slotType', 'isHost', 'actorSource'];
  for (const player of started.suspects) for (const key of forbidden) assert.equal(key in player, false, key);
  const bot = raw.suspects.find(p => p.isBot);
  const message = postRoomMessage(id, { senderId: bot.id, senderName: bot.name, content: 'I missed that part.', isBot: true, actorSource: 'LLM', personalityIcon: 'robot', _skipBotReply: true });
  const publicReply = message.messages.at(-1);
  for (const key of forbidden) assert.equal(key in publicReply, false, key);
  assert.equal(publicReply.senderId, publicId(raw, bot.id));
  for (const oldId of lobbyIds) assert.equal(JSON.stringify(message).includes(oldId), false);
  assert.equal(JSON.stringify(message).includes('Original Guest'), false);
  const human = publicId(raw, 'private-guest');
  const incorrect = executeRoomPick(id, { suspectId: human });
  assert.equal(incorrect.strikesRemaining, started.strikesRemaining - 1);
  assert.equal(incorrect.suspects.find(p => p.id === human).isCleared, true);
  if (incorrect.status === 'IN_PROGRESS') {
    const ended = executeRoomPick(id, { suspectId: publicId(raw, bot.id) });
    assert.equal(ended.status, 'VICTORY');
    assert.equal(ended.suspects.filter(p => p.isBot).length, 1);
  }
});

test('actor can stay silent, respects directed conversations and has reading delay/cooldown', () => {
  const base = { botName: 'Agent Blue', participants: [{ name: 'Agent Blue' }, { name: 'Agent Red' }], now: 100000 };
  assert.equal(planActorTurn({ ...base, content: 'okay', random: () => .9 }), null);
  assert.equal(planActorTurn({ ...base, content: '@Agent Red where were you?', random: () => 0 }), null);
  assert.equal(planActorTurn({ ...base, content: '@Agent Blue answer me', lastReplyAt: 99000 }), null);
  const plan = planActorTurn({ ...base, content: '@Agent Blue where were you?', random: () => .5 });
  assert.ok(plan.readingMs >= 350 && plan.readingMs <= 1200);
  assert.ok(planActorTurn({ ...base, content: 'New round prompt', lastReplyAt: base.now, random: () => .99, roundQuestion: true }));
});

test('ordinary breakfast questions get a consistent personal answer instead of an alibi', () => {
  const context = { roomId: 'breakfast', botId: 'profile', activeQuestion: { text: 'What did you eat for breakfast?' } };
  assert.ok(generateBotResponse(context).content.includes(characterMemory(context).breakfast));
});
