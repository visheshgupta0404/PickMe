import test from 'node:test';
import assert from 'node:assert/strict';
import { pickAccuracy } from '../src/utils/matchResults.js';

test('winning after a wrong pick reports actual accuracy, not automatic 100 percent', () => {
  assert.equal(pickAccuracy([{ isCorrect: false }, { isCorrect: true }]), 50);
  assert.equal(pickAccuracy([{ isCorrect: true }]), 100);
  assert.equal(pickAccuracy([{ isCorrect: false }]), 0);
  assert.equal(pickAccuracy([]), null);
});
