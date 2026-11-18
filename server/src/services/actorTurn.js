// Conversation decisions are separate from generation; silence is a valid turn.
export const planActorTurn = ({ content, botName, participants, now, lastReplyAt = 0, random = Math.random, roundQuestion = false, roundEndsAt = now + 60000 }) => {
  if (!roundQuestion && now - lastReplyAt < 4000) return null;
  const lower = content.toLowerCase();
  const addressed = lower.includes(botName.toLowerCase());
  const someoneElse = participants.some(p => p.name !== botName && lower.includes(`@${p.name.toLowerCase()}`));
  if (!roundQuestion && !addressed && someoneElse) return null;
  if (!roundQuestion && !addressed && random() > (/\?/.test(content) ? .55 : .25)) return null;
  const remainingMs = Math.max(0, roundEndsAt - now);
  if (remainingMs < 4000) return null;
  const replyAfterMs = roundQuestion
    ? Math.min(remainingMs - 3500, Math.round(remainingMs * (.3 + random() * .3)))
    : Math.min(remainingMs - 3500, 1800 + Math.floor(random() * 2200));
  return { readingMs: roundQuestion ? Math.max(350, replyAfterMs - 6500) : 650 + Math.floor(random() * 750), replyAfterMs };
};
