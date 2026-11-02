/**
 * mlClient.js — Detective AI Microservice Bridge
 * Communicates with Python FastAPI ML service on http://localhost:8000.
 * Includes automated heuristic fallback if ML service is unreachable.
 */

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://127.0.0.1:8000';

const HEDGE_PATTERNS = [
  /\b(?:maybe|perhaps|honestly|believe|think|guess|suppose|cannot|can't|forget|wasn't|definitely|swear|someone else)\b/gi,
  /\b(?:why are you asking me|check the logs|impossible|ridiculous|nothing to hide)\b/gi
];

/**
 * Fallback linguistic heuristic when Python ML service is offline
 */
const evaluateHeuristically = ({ message, responseTimeSec = 2.0, isBot = false }) => {
  const text = (message || '').trim();
  const words = text.split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  let hedgeMatches = 0;
  for (const pat of HEDGE_PATTERNS) {
    const hits = text.match(pat);
    if (hits) hedgeMatches += hits.length;
  }

  const evasionRatio = wordCount > 0 ? (hedgeMatches / wordCount) : 0;
  const ellipsisCount = (text.match(/\.{2,}/g) || []).length;
  const exclamationCount = (text.match(/!+/g) || []).length;

  // Base score from evasion and punctuation
  let score = 25 + Math.floor(evasionRatio * 90) + (ellipsisCount * 8) + (exclamationCount * 6);

  // Cadence anomaly
  const safeTime = Math.max(0.4, parseFloat(responseTimeSec) || 2.0);
  const wpm = (wordCount / (safeTime / 60));
  if (wpm > 110) score += 12;

  score = Math.max(8, Math.min(96, score));

  const flagReasons = [];
  if (evasionRatio > 0.2) flagReasons.push('Possible evasion pattern — check the surrounding context');
  if (ellipsisCount > 0) flagReasons.push('Repeated punctuation pattern — check the actual message');
  if (wpm > 110) flagReasons.push('Fast message delivery — timing is only a weak clue');

  if (flagReasons.length === 0) {
    flagReasons.push(score >= 50 ? 'Weak language pattern only — compare statements before picking' : 'No strong language pattern in this statement');
  }

  return {
    suspicionScore: score,
    probability: (score / 100).toFixed(4),
    isSuspicious: score >= 60,
    confidence: null,
    flagReasons,
    features: {
      word_count: wordCount,
      raw_wpm: Math.round(wpm),
      evasion_ratio: evasionRatio.toFixed(3)
    },
    source: 'HEURISTIC_FALLBACK'
  };
};

/**
 * Evaluate statement through Python ML Microservice with resilient fallback.
 */
export const evaluateMessageSuspicion = async ({
  message,
  senderId = 'unknown',
  senderName = 'Agent',
  responseTimeSec = 2.0,
  isBot = false,
  topicTier = 1,
  questionText = null
}) => {
  let timeout;
  try {
    const controller = new AbortController();
    timeout = setTimeout(() => controller.abort(), 1200);

    const res = await fetch(`${ML_SERVICE_URL}/evaluate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(process.env.ML_API_TOKEN ? { Authorization: `Bearer ${process.env.ML_API_TOKEN}` } : {}) },
      body: JSON.stringify({
        message,
        sender_id: senderId,
        sender_name: senderName,
        response_time_sec: parseFloat(responseTimeSec) || 2.0,
        is_bot: Boolean(isBot),
        topic_tier: topicTier || 1,
        question_text: questionText
      }),
      signal: controller.signal
    });

    if (res.ok) {
      const data = await res.json();
      if (!Number.isFinite(data.suspicion_score) || data.suspicion_score < 0 || data.suspicion_score > 100 || !Array.isArray(data.flag_reasons)) throw new Error('Invalid ML response');
      return {
        suspicionScore: data.suspicion_score,
        probability: data.probability,
        isSuspicious: data.is_suspicious,
        confidence: data.confidence,
        flagReasons: data.flag_reasons,
        features: data.features,
        source: 'PYTHON_ML_SERVICE'
      };
    }
  } catch (err) {
    // Expected during service warm-up or offline testing — seamless fallback
  } finally { clearTimeout(timeout); }

  return evaluateHeuristically({ message, responseTimeSec, isBot });
};
