export const publicPlayer = (room, player) => {
  if (!player) return null;
  const alias = room.aliases?.[player.id];
  const ended = ['VICTORY', 'DEFEAT'].includes(room.status);
  const base = { id: alias?.id || player.id, name: alias?.name || player.name,
    avatarId: alias?.avatarId || player.avatarId, title: alias ? 'Operative' : player.title,
    ...(!alias || ended ? { isHost: player.id === room.hostPlayerId } : {}), isCleared: Boolean(player.isCleared),
    pickScore: player.pickScore, status: player.status };
  if (ended) return { ...base, isBot: player.isBot, isHuman: !player.isBot, isTheHiddenOne: player.id === room.hiddenOneId };
  if (!alias && room.status === 'LOBBY') return { ...base,
    ...(player.isOpenSlot ? { isOpenSlot: true } : {}),
    ...(player.isBot ? { name: 'Mystery seat', title: 'Assigned at match start', avatarId: 'avatar_noir_fedora', isReserved: true } : {}) };
  return base;
};
export const publicId = (room, id) => room.aliases?.[id]?.id || id;
export const internalId = (room, id) => room.aliases
  ? Object.keys(room.aliases).find(key => room.aliases[key].id === id)
  : id;
export const publicMessage = (room, message) => {
  const { isBot, isUser, actorSource, personalityIcon, personalityId, personalityLabel, ...safe } = message;
  const player = room.suspects.find(p => p.id === message.senderId);
  const identity = publicPlayer(room, player);
  return identity ? { ...safe, senderId: identity.id, senderName: identity.name, avatarId: identity.avatarId } : safe;
};
