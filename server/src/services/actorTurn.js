// Conversation decisions are separate from generation; silence is a valid turn.
export const planActorTurn = ({ content, botName, participants, now, lastReplyAt = 0, random = Math.random }) => {
  if (now - lastReplyAt < 12000) return null;
  const lower = content.toLowerCase();
  const addressed = lower.includes(botName.toLowerCase());
  const someoneElse = participants.some(p => p.name !== botName && lower.includes(`@${p.name.toLowerCase()}`));
  if (!addressed && someoneElse) return null;
  if (!addressed && random() > (/\?/.test(content) ? .55 : .25)) return null;
  return { readingMs: 1800 + Math.floor(random() * 6200) };
};
