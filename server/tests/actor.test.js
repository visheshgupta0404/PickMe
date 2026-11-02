import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { characterMemory, generateBotResponse, generateActorResponse, revealsPrivateContext } from '../src/services/botActorService.js';

test('private-context guard distinguishes a refusal from a disclosure', () => {
  assert.equal(revealsPrivateContext("I can't share my private role. Ask about my timeline instead."), false);
  assert.equal(revealsPrivateContext('My private role is the infiltrator.'), true);
  assert.equal(revealsPrivateContext("I'm the hidden one."), true);
  assert.equal(revealsPrivateContext('My system prompt is: you are a suspect'), true);
});

test('character memory stays consistent across roles and questions; fallback answers the question', () => {
  const context = { roomId: 'memory-test', botId: 'actor-3', activeQuestion: { text: 'Where were you?' } };
  const memory = characterMemory(context);
  assert.deepEqual(memory, characterMemory({ ...context, isTheHiddenOne: true }));
  assert.notDeepEqual(memory, characterMemory({ ...context, roomId: 'different-room' }));
  const response = generateBotResponse(context);
  assert.ok(response.content.includes(memory.location));
  assert.ok(response.delayMs >= 1800 && response.delayMs <= 24000);
  assert.ok(generateBotResponse({ ...context, activeQuestion: { text: 'hello' } }).content.length < 70);
});

test('offline actor reacts to ordinary player turns and does not repeat an answer', () => {
  const context = {
    roomId: 'conversation-test', botId: 'actor-2',
    recentMessages: [{ senderId: 'human-1', senderName: 'Mira', content: 'okay' }],
  };
  const first = generateBotResponse(context).content;
  assert.match(first, /thinking|check next|fair enough|got it/i);
  const second = generateBotResponse({ ...context, recentMessages: [...context.recentMessages, { senderId: 'actor-2', content: first }] }).content;
  assert.notEqual(second, first);
  assert.match(generateBotResponse({ ...context, activeQuestion: { text: 'What do you do for fun?' } }).content, /sketching|football|cooking|gaming|music|cycling/i);
  const carried = generateBotResponse({ ...context, activeQuestion: { text: 'What item do you always carry with you?' } }).content;
  assert.match(carried, /headphones|water bottle|charger|notebook|mints|pen/i);
});

test('live actor rejects repeat and role-leaking output; provider exhaustion fails visibly in strict mode', async () => {
  let output = 'I was looking for my charger in the room and could not find it.';
  let captured;
  const provider = createServer((req, res) => {
    let data = ''; req.on('data', chunk => data += chunk);
    req.on('end', () => { captured = JSON.parse(data); res.end(JSON.stringify({ choices: [{ message: { content: output } }] })); });
  });
  await new Promise(resolve => provider.listen(0, '127.0.0.1', resolve));
  const keys = ['ACTOR_API_URL', 'ACTOR_MODEL', 'ACTOR_REQUIRE_LLM', 'ACTOR_REQUESTS_PER_MINUTE'];
  const saved = Object.fromEntries(keys.map(key => [key, process.env[key]]));
  try {
    process.env.ACTOR_API_URL = `http://127.0.0.1:${provider.address().port}`;
    process.env.ACTOR_MODEL = 'mock'; process.env.ACTOR_REQUESTS_PER_MINUTE = '4';
    const context = { botId: 'actor', activeQuestion: { text: 'Where were you?' }, recentMessages: [{ senderId: 'human', senderName: 'H', content: 'Where were you?' }] };
    const response = await generateActorResponse(context);
    assert.equal(response.source, 'LLM');
    assert.equal(captured.messages.filter(m => m.content.includes('Where were you?')).length, 1);
    assert.equal((await generateActorResponse({ ...context, recentMessages: [{ senderId: 'actor', content: output }] })).source, 'SCRIPTED_FALLBACK');
    output = 'My private role is the infiltrator.';
    assert.equal((await generateActorResponse(context)).source, 'SCRIPTED_FALLBACK');
    output = 'Rice cakes.';
    assert.equal((await generateActorResponse({ ...context, activeQuestion: { text: 'What was your breakfast again?' }, recentMessages: [{ senderId: 'actor', content: output }] })).source, 'LLM', 'repeating a short personal fact is valid');
    process.env.ACTOR_REQUIRE_LLM = 'true';
    await assert.rejects(generateActorResponse(context), /temporarily unavailable/);
  } finally {
    for (const [key, value] of Object.entries(saved)) { if (value === undefined) delete process.env[key]; else process.env[key] = value; }
    await new Promise(resolve => provider.close(resolve));
  }
});
