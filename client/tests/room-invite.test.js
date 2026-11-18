import test from 'node:test';
import assert from 'node:assert/strict';
import { createRoomInvite, getInviteRoom } from '../src/services/roomInvite.js';

test('WhatsApp invite links to the room and keeps passcodes out of the join URL', () => {
  const invite = createRoomInvite('https://pickme-sand.vercel.app', 'HAWK-42', 'pass & 42');
  const link = new URL(invite.link);
  assert.equal(link.pathname, '/join');
  assert.equal(link.searchParams.get('room'), 'HAWK-42');
  assert.equal(link.searchParams.has('passcode'), false);
  assert.equal(new URL(invite.whatsappUrl).searchParams.get('text'), invite.text);
  assert.ok(invite.text.includes('Passcode: pass & 42'));
  assert.equal(getInviteRoom(link.search), 'HAWK-42');
});

test('invites handle special characters, missing passwords and missing room parameters', () => {
  const invite = createRoomInvite('https://example.com', 'ROOM & 5');
  assert.equal(getInviteRoom(new URL(invite.link).search), 'ROOM & 5');
  assert.equal(invite.text.includes('Passcode:'), false);
  assert.equal(getInviteRoom('?room=hawk-42'), 'HAWK-42');
  assert.equal(getInviteRoom(''), '');
});
