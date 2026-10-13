export const text = (value, label, maximum = 80, fallback = '') => {
  if (value == null) return fallback;
  if (typeof value !== 'string' || value.length > maximum) throw new Error(`${label} must be text of at most ${maximum} characters.`);
  return value.trim();
};
export const validateConfig = (config = {}) => {
  if (!config || typeof config !== 'object' || Array.isArray(config)) throw new Error('Invalid room configuration.');
  const teamSize = config.teamSize ?? 4;
  if (!Number.isInteger(teamSize) || teamSize < 3 || teamSize > 8) throw new Error('Room capacity must be between 3 and 8.');
  if (config.difficulty && !['EASY', 'MEDIUM', 'HARD'].includes(config.difficulty)) throw new Error('Invalid difficulty.');
  if (config.mode && config.mode !== 'AI_INFILTRATOR') throw new Error('Only AI Infiltrator is supported.');
  const roomId = text(config.roomId, 'Room code', 40);
  if (roomId && !/^[a-z0-9 _-]+$/i.test(roomId)) throw new Error('Invalid room code.');
  const passcode = text(config.passcode, 'Passcode', 64);
  if (passcode && passcode.length < 4) throw new Error('Passcode needs at least 4 characters.');
  return {
    roomId, teamSize, difficulty: config.difficulty || 'MEDIUM', mode: 'AI_INFILTRATOR', passcode,
    hostName: text(config.hostName, 'Name', 40, 'Investigator'),
    hostTitle: text(config.hostTitle, 'Title', 60, 'Investigator'),
    hostAvatarId: text(config.hostAvatarId, 'Avatar', 60, 'avatar_noir_fedora'),
    customTeammates: (Array.isArray(config.customTeammates) ? config.customTeammates : []).slice(0, teamSize - 1).map(p => ({
      name: text(p?.name, 'Bot name', 40, 'Suspect'), title: text(p?.title, 'Bot title', 60, 'Suspect'),
      avatarId: text(p?.avatarId, 'Avatar', 60, 'avatar_noir_fedora'),
      personalityId: ['analytical', 'diplomat', 'deflector', 'cryptic', 'inquisitor'].includes(p?.personalityId) ? p.personalityId : 'analytical',
      personalityLabel: text(p?.personalityLabel, 'Personality label', 40, 'Analytical'),
      personalityIcon: text(p?.personalityIcon, 'Icon', 8, '🤖'), quirk: text(p?.quirk, 'Quirk', 250),
      slotType: 'BOT',
    })),
  };
};
