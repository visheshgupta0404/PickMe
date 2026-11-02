import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const directory = path.dirname(fileURLToPath(import.meta.url));
const questions = JSON.parse(fs.readFileSync(path.join(directory, '../src/data/questionBank.json'), 'utf8'));

test('question bank is varied, balanced and safe to shuffle', () => {
  assert.equal(questions.length, 80);
  assert.equal(new Set(questions.map(question => question.id)).size, questions.length);
  const byTier = new Map();
  for (const question of questions) {
    assert.match(question.id, /^q\d+$/);
    assert.ok([1, 2, 3].includes(question.tier));
    assert.ok(question.text.length >= 20 && question.text.length <= 220);
    byTier.set(question.tier, (byTier.get(question.tier) || 0) + 1);
  }
  assert.deepEqual(Object.fromEntries(byTier), { 1: 30, 2: 30, 3: 20 });
});
