import test from 'node:test';
import assert from 'node:assert/strict';
import { acceptsRoomSnapshot } from '../src/utils/roomSnapshot.js';

test('a late match-start acknowledgement cannot erase already delivered chat', () => {
  const launch = { id: 'room', revision: 2, messages: [] };
  const delivered = { id: 'room', revision: 3, messages: [{ content: 'newly accepted chat' }] };
  let current = launch;
  for (const snapshot of [delivered, launch]) if (acceptsRoomSnapshot(current, snapshot)) current = snapshot;
  assert.equal(current.messages[0].content, 'newly accepted chat');
  assert.ok(acceptsRoomSnapshot(current, { ...current, revision: 4 }));
  assert.ok(acceptsRoomSnapshot(current, { id: 'new-room', revision: 1 }));
});
