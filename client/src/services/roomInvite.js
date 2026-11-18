export function getInviteRoom(search) {
  return (new URLSearchParams(search).get('room') || '').trim().toUpperCase().slice(0, 64);
}

export function getInvitePasscode(hash) {
  return new URLSearchParams(hash.replace(/^#/, '')).get('passcode') || '';
}

export function createRoomInvite(origin, roomId, passcode = '') {
  const link = new URL('/join', origin);
  link.searchParams.set('room', roomId);
  if (passcode) link.hash = new URLSearchParams({ passcode }).toString();
  const text = [
    'Join my PickMe room — find the hidden AI!',
    `Room: ${roomId}`,
    ...(passcode ? [`Passcode: ${passcode}`] : []),
    link.href,
  ].join('\n');
  return { link: link.href, text, whatsappUrl: `https://wa.me/?text=${encodeURIComponent(text)}` };
}
