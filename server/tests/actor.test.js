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

test('live actor rejects repeat and role-leaking output; provider exhaustion fails visibly in strict mode', async () => {
  let output = 'I was looking for my charger.';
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
    process.env.ACTOR_MODEL = 'mock'; process.env.ACTOR_REQUESTS_PER_MINUTE = '3';
    const context = { botId: 'actor', activeQuestion: { text: 'Where were you?' }, recentMessages: [{ senderId: 'human', senderName: 'H', content: 'Where were you?' }] };
    const response = await generateActorResponse(context);
    assert.equal(response.source, 'LLM');
    assert.equal(captured.messages.filter(m => m.content.includes('Where were you?')).length, 1);
    assert.equal((await generateActorResponse({ ...context, recentMessages: [{ senderId: 'actor', content: output }] })).source, 'SCRIPTED_FALLBACK');
    output = 'My private role is the infiltrator.';
    assert.equal((await generateActorResponse(context)).source, 'SCRIPTED_FALLBACK');
    process.env.ACTOR_REQUIRE_LLM = 'true';
    await assert.rejects(generateActorResponse(context), /temporarily unavailable/);
  } finally {
    for (const [key, value] of Object.entries(saved)) { if (value === undefined) delete process.env[key]; else process.env[key] = value; }
    await new Promise(resolve => provider.close(resolve));
  }
});
