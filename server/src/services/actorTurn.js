// Conversation decisions are separate from generation; silence is a valid turn.
export const planActorTurn = ({ content, botName, participants, now, lastReplyAt = 0, random = Math.random, roundQuestion = false }) => {
  if (!roundQuestion && now - lastReplyAt < 4000) return null;
  const lower = content.toLowerCase();
  const addressed = lower.includes(botName.toLowerCase());
  const someoneElse = participants.some(p => p.name !== botName && lower.includes(`@${p.name.toLowerCase()}`));
  if (!roundQuestion && !addressed && someoneElse) return null;
  if (!roundQuestion && !addressed && random() > (/\?/.test(content) ? .55 : .25)) return null;
  return { readingMs: 350 + Math.floor(random() * 850) };
};
