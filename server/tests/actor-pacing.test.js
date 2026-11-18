import test from 'node:test';
import assert from 'node:assert/strict';
import { planActorTurn } from '../src/services/actorTurn.js';
import { shortenActorReply } from '../src/services/botActorService.js';

test('round answers wait for a variable middle-of-round target and retain deadline headroom', () => {
  for (const duration of [15000,45000,60000,90000]) {
    const targets = [0,.5,.99].map(value=>planActorTurn({content:'What do you like?',botName:'Alex',participants:[],now:100000,roundEndsAt:100000+duration,roundQuestion:true,random:()=>value}));
    for(const plan of targets){
      assert.ok(plan.replyAfterMs>=duration*.3);
      assert.ok(plan.replyAfterMs<=duration*.6);
      assert.ok(plan.replyAfterMs<=duration-3500);
      assert.ok(plan.readingMs<plan.replyAfterMs);
    }
    assert.ok(targets[0].replyAfterMs<targets[2].replyAfterMs);
  }
  assert.equal(planActorTurn({content:'Alex?',botName:'Alex',participants:[],now:100000,roundEndsAt:103000,roundQuestion:true}),null);
});

test('short answers remain intact and long answers are limited to 18 words', () => {
  assert.equal(shortenActorReply('Toast and tea.'),'Toast and tea.');
  assert.equal(shortenActorReply('I had tea. '+ 'Extra explanation '.repeat(20)),'I had tea.');
  const shortened=shortenActorReply('This is a very long answer that keeps adding details about breakfast and hobbies and plans and yesterday and today and tomorrow without stopping');
  assert.ok(shortened.split(/\s+/).length<=18);
});
