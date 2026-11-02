import { publicPlayer, publicId, internalId, publicMessage } from './publicIdentity.js';
import { actorConfigured } from './botActorService.js';
import { randomUUID as uuidv4 } from 'node:crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { generateClassyPersona } from '../data/namesAndPersonas.js';
import { randomBytes, randomInt, scryptSync, timingSafeEqual } from 'node:crypto';
import { loadRooms, saveRooms } from './roomStore.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const questionsPath = path.join(__dirname, '../data/questionBank.json');
const questions = JSON.parse(fs.readFileSync(questionsPath, 'utf-8'));
const matchAvatars = ['avatar_noir_fedora', 'avatar_cyber_visor', 'avatar_velvet_mask', 'avatar_chrome_synth', 'avatar_trenchcoat_agent', 'avatar_journalist_mic'];
const matchCallsigns = ['Cedar', 'Comet', 'Echo', 'Harbor', 'Juniper', 'Kestrel', 'Lumen', 'North', 'Orbit', 'Quartz', 'Raven', 'Saffron', 'Solace', 'Violet', 'Willow', 'Zephyr'];
const shufflePlayers = players => {
  for (let i = players.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [players[i], players[j]] = [players[j], players[i]];
  }
};
const shuffled = values => {
  const copy = [...values];
  shufflePlayers(copy);
  return copy;
};
/** A private, per-room deck prevents the fixed q1 → q2 opening every match. */
export const buildQuestionDecks = () => Object.fromEntries([1, 2, 3].map(tier => [tier, shuffled(questions.filter(question => question.tier === tier))]));
export const questionForRound = (room, round) => {
  const tier = Math.min(3, 1 + Math.floor((round - 1) / 3));
  room.questionDecks ||= buildQuestionDecks();
  const deck = room.questionDecks[tier] || [];
  const firstRoundForTier = tier === 1 ? 1 : tier === 2 ? 4 : 7;
  const index = (round - firstRoundForTier) % Math.max(1, deck.length);
  return deck[index] || { text: 'What detail from the conversation should we check next?', tier };
};
const freshMatchAlias = usedNames => {
  for (let attempt = 0; attempt < 48; attempt++) {
    const persona = generateClassyPersona();
    const candidate = `${matchCallsigns[randomInt(matchCallsigns.length)]} ${persona.name.split(' ')[0]}`;
    if (!usedNames.has(candidate)) {
      usedNames.add(candidate);
      return candidate;
    }
  }
  const fallback = `Signal ${usedNames.size + 1}`;
  usedNames.add(fallback);
  return fallback;
};

// In-Memory Active Room Store
const activeRooms = new Map((await loadRooms()).map(room => [room.id, room]));
for (const room of activeRooms.values()) if (room.status === 'IN_PROGRESS' && room.rulesVersion !== 3) {
  room.status = 'DEFEAT'; room.finishedAt = Date.now();
  room.messages.push({ id: `rules-${uuidv4()}`, isSystem: true, content: 'Match rules updated: create a new room for anonymous humans versus one hidden AI.' });
}
export const persistRooms = () => saveRooms(activeRooms);
const commitRoom = room => { room.revision = (room.revision || 0) + 1; pruneMessages(room); persistRooms(); return sanitizeRoomState(room); };
export const expireRooms = (now = Date.now()) => {
  let changed = false;
  for (const [id, room] of activeRooms) {
    if (now - room.createdAt > 6 * 60 * 60 * 1000) { activeRooms.delete(id); changed = true; }
  }
  if (changed) persistRooms();
};
export const getActiveRooms = () => [...activeRooms.values()];

// ── Room Status Enum ────────────────────────────────────────────────────────
export const RoomStatus = Object.freeze({
  LOBBY:       'LOBBY',
  IN_PROGRESS: 'IN_PROGRESS',
  VICTORY:     'VICTORY',
  DEFEAT:      'DEFEAT',
});

// ── Difficulty Constants ─────────────────────────────────────────────────────
const DIFFICULTY_CONFIG = {
  EASY:   { timer: 90, words: 3, strikeFn: (size) => Math.min(4, Math.max(2, Math.floor(size / 2))) },
  MEDIUM: { timer: 60, words: 4, strikeFn: (size) => Math.max(2, Math.floor(size / 3)) },
  HARD:   { timer: 45, words: 6, strikeFn: ()     => 1 },
};
const MAX_MSG_HISTORY = 80; // Prune to this size on advance-round

// ── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Normalizes any user-entered or pasted room ID into canonical "ROOM-XXXX" format.
 * Tolerates: "7842", "room-7842", "room 7842", "ROOM-7842"
 */
export const normalizeRoomId = (rawId) => {
  if (!rawId) return '';
  let id = String(rawId).trim();
  if (id.includes('|')) id = id.split('|')[0].trim();
  if (/^\d{4,6}$/.test(id)) return `ROOM-${id}`;
  const match = id.match(/^ROOM[-_\s]?([A-Za-z0-9]+)$/i);
  if (match) return `ROOM-${match[1].toUpperCase()}`;
  return id.toUpperCase().replace(/\s+/g, '-');
};

/**
 * Robust room lookup supporting raw custom codes, normalized IDs, and case-insensitivity.
 */
export const findActiveRoom = (rawRoomId) => {
  if (!rawRoomId) return null;
  const raw = String(rawRoomId).trim();
  if (activeRooms.has(raw)) return activeRooms.get(raw);
  const normalized = normalizeRoomId(raw);
  if (activeRooms.has(normalized)) return activeRooms.get(normalized);
  const normLower = normalized.toLowerCase();
  for (const [key, room] of activeRooms.entries()) {
    if (key.toLowerCase() === normLower) return room;
  }
  return null;
};

/**
 * DRY passcode validation — used by all join paths.
 * Throws if the supplied passcode is invalid.
 */
const validatePasscode = (room, supplied) => {
  if (!room.passcodeHash) return;
  const provided = typeof supplied === 'string' ? supplied.trim() : '';
  if (!provided || provided.length > 64) throw new Error('Invalid passcode. Access denied.');
  const actual = scryptSync(provided, room.passcodeSalt, 32);
  if (!timingSafeEqual(actual, Buffer.from(room.passcodeHash, 'hex'))) throw new Error('Invalid passcode. Access denied.');
};

/**
 * Pick the Hidden One from available bot suspects (never the host).
 * Never changes observable scores based on the private role.
 */
const assignHiddenOne = (room) => {
  let candidates = room.suspects.filter(s => s.isBot);
  if (candidates.length === 0) throw new Error('Keep at least one AI seat for the infiltrator.');
  const chosen = candidates[Math.floor(Math.random() * candidates.length)];
  room.hiddenOneId = chosen.id;
};

/**
 * Calculate efficiency score on victory.
 * Factors: difficulty base, strikes left, message count, rounds taken.
 */
const calcEfficiencyScore = (room) => {
  const base = room.difficulty === 'HARD' ? 5000 : room.difficulty === 'MEDIUM' ? 3500 : 2000;
  const seconds = Math.floor(((room.finishedAt || Date.now()) - room.startedAt) / 1000);
  return Math.max(0, base - (room.humanMessageCount || 0) * 10 - seconds * 2 + room.strikesRemaining * 250);
};

/**
 * Prune message history to prevent unbounded growth.
 * Archives excess messages in room.archivedMessages.
 */
const pruneMessages = (room) => {
  if (room.messages.length > MAX_MSG_HISTORY) {
    const pruned = room.messages.splice(0, room.messages.length - MAX_MSG_HISTORY);
    room.archivedMessages = (room.archivedMessages || []).concat(pruned).slice(-160);
  }
};

// ── Sanitizer ────────────────────────────────────────────────────────────────
export const sanitizeRoomState = (room) => {
  if (!room) return null;
  const isGameOver = room.status === RoomStatus.VICTORY || room.status === RoomStatus.DEFEAT;
  return {
    id:                room.id,
    revision:          room.revision || 0,
    hostPlayerId:      room.status === RoomStatus.IN_PROGRESS ? null : publicId(room, room.hostPlayerId),
    mode:              room.mode,
    difficulty:        room.difficulty,
    teamSize:          room.teamSize,
    requiresPasscode:  Boolean(room.passcodeHash),
    status:            room.status,
    currentRound:      room.currentRound,
    timeLeft:          room.status === RoomStatus.IN_PROGRESS ? Math.max(0, Math.ceil((room.roundEndsAt - Date.now()) / 1000)) : room.timeLeft,
    roundEndsAt:       room.roundEndsAt,
    serverTime:        Date.now(),
    actorMode:         actorConfigured() ? (process.env.ACTOR_REQUIRE_LLM === 'true' ? 'LLM_REQUIRED' : 'LLM_WITH_SCRIPTED_FALLBACK') : 'SCRIPTED',
    startingTimer:     room.startingTimer,
    minWords:          room.minWords,
    startingMinWords:  room.startingMinWords,
    activeQuestion:    room.activeQuestion,
    strikesRemaining:  room.strikesRemaining,
    maxStrikes:        room.maxStrikes,
    efficiencyScore:   room.efficiencyScore,
    humanMessageCount: room.humanMessageCount || 0,
    elapsedSeconds:    room.startedAt ? Math.max(0, Math.floor(((room.finishedAt || Date.now()) - room.startedAt) / 1000)) : 0,
    lastAccusedSuspect:publicPlayer(room, room.lastAccusedSuspect),
    hiddenOneId:       isGameOver ? publicId(room, room.hiddenOneId) : null,
    suspects: room.suspects.map(player => publicPlayer(room, player)),
    pickHistory: (room.pickHistory || []).map(pick => {
      const identity = publicPlayer(room, room.suspects.find(player => player.id === pick.suspectId));
      return { ...pick, suspectId: publicId(room, pick.suspectId), suspectName: identity?.name, avatarId: identity?.avatarId };
    }),
    messages: room.messages.map(message => publicMessage(room, message)),
  };
};

// ── 1. Create Room ────────────────────────────────────────────────────────────
export const createRoom = ({
  roomId: requestedRoomId,
  hostId       = 'player_host',
  hostName     = 'Julian Sterling',
  hostTitle    = 'Lead Inquisitor',
  hostAvatarId = 'avatar_noir_fedora',
  mode         = 'AI_INFILTRATOR',
  difficulty   = 'MEDIUM',
  teamSize     = 4,
    passcode     = '',
  customTeammates = [],
  initialStatus   = 'LOBBY'
}) => {
  if (mode !== 'AI_INFILTRATOR') {
    throw new Error('PickMe currently supports AI Infiltrator rooms only.');
  }
  if (!Number.isInteger(teamSize) || teamSize < 3 || teamSize > 8) throw new Error('Room capacity must be between 3 and 8.');
  if (!DIFFICULTY_CONFIG[difficulty]) throw new Error('Invalid difficulty.');
  expireRooms();
  if (activeRooms.size >= 100) throw new Error('Server capacity reached. Try again later.');
  const roomId      = requestedRoomId ? normalizeRoomId(requestedRoomId) : `ROOM-${Math.floor(Math.random() * 8999) + 1000}`;
  const cleanPass   = passcode != null ? String(passcode).trim() : '';
  const cfg         = DIFFICULTY_CONFIG[difficulty] || DIFFICULTY_CONFIG.MEDIUM;
  const baseTimer   = cfg.timer;
  const baseWords   = cfg.words;
  const strikes     = cfg.strikeFn(teamSize);

  if (activeRooms.has(roomId)) throw new Error('Room code already in use. Choose another code.');

  // Host suspect
  const hostSuspect = {
    id: hostId, name: hostName, title: hostTitle, avatarId: hostAvatarId,
    personalityLabel: 'Lead Inquisitor', personalityIcon: '🛡️',
    quirk: 'Room Host & Lead Investigator.',
    isUser: true, isHuman: true, isBot: false, isHost: true,
    isCleared: false, pickScore: 25, status: 'ACTIVE',
  };

  // AI rooms are filled with bot personas. All-Human rooms keep the same
  // number of seats, but those seats are explicitly open for real players —
  // they must never be represented as AI bots.
  // Reserve one AI seat; all other seats require real players.
  const botSuspects = [];
  for (let i = 0; i < teamSize - 1; i++) {
    if (i < teamSize - 2) {
      botSuspects.push({
        id: `open_slot_${i + 1}`,
        name: 'Awaiting Player',
        title: 'Open Human Seat',
        avatarId: 'avatar_tactical_agent',
        personalityLabel: 'Human player needed',
        personalityIcon: '👤',
        quirk: 'Share the room code and passcode to fill this seat.',
        slotType: 'OPEN_HUMAN',
        isUser: false, isHuman: false, isBot: false, isHost: false,
        isOpenSlot: true,
        isCleared: false, pickScore: 0, status: 'OPEN',
      });
      continue;
    }

    const custom = customTeammates[i];
    const persona = custom || generateClassyPersona();
    botSuspects.push({
      id: `player_${uuidv4()}`,
      name:              persona.name,
      title:             persona.title,
      avatarId:          persona.avatarId,
      personalityId:     persona.personalityId,
      personalityLabel:  persona.personalityLabel,
      personalityIcon:   persona.personalityIcon,
      quirk:             persona.quirk,
      slotType:          custom?.slotType || 'BOT',
      isUser: false, isHuman: false, isBot: true, isHost: false,
      isCleared: false, pickScore: 25, status: 'ACTIVE',
    });
  }

  const allSuspects    = [hostSuspect, ...botSuspects];
  const isImmediateStart = initialStatus === RoomStatus.IN_PROGRESS;
  const questionDecks = buildQuestionDecks();
  const firstQuestion  = questionDecks[1]?.[0] || { text: 'What have you been doing today?', tier: 1 };

  const room = {
    id: roomId, rulesVersion: 3, hostPlayerId: hostId,
    passcodeSalt: randomBytes(16).toString('hex'), mode, difficulty, teamSize,
    status: isImmediateStart ? RoomStatus.IN_PROGRESS : RoomStatus.LOBBY,
    currentRound: 1, currentQuestionIndex: questions.indexOf(firstQuestion), questionDecks,
    activeQuestion: firstQuestion,
    timeLeft: baseTimer, startingTimer: baseTimer,
    minWords: baseWords, startingMinWords: baseWords,
    strikesRemaining: strikes, maxStrikes: strikes,
    efficiencyScore: 0, lastAccusedSuspect: null,
    hiddenOneId: null,
    suspects: allSuspects,
    pickHistory: [], archivedMessages: [],
    messages: isImmediateStart ? [
      { id: `msg_sys_init_${Date.now()}`, isSystem: true,
        content: `🚨 INTERROGATION CELL SECURED [${mode} // ${teamSize} OPERATIVES // ${difficulty}]. ALL AGENTS MUST OBSERVE CONSTRAINTS.`,
        timestamp: new Date().toLocaleTimeString(), tier: 1 },
      { id: `msg_sys_q_${Date.now()}`, isSystem: true, isQuestion: true,
        content: `📋 TIER 1 BASELINE: "${firstQuestion.text}"`,
        timestamp: new Date().toLocaleTimeString(), tier: 1 }
    ] : [
      { id: `msg_sys_lobby_${Date.now()}`, isSystem: true,
        content: `📡 TACTICAL LOBBY SECURED [${mode} // ${teamSize} MAX OPERATIVES]. Awaiting operatives.`,
        timestamp: new Date().toLocaleTimeString() }
    ],
    createdAt: Date.now(), updatedAt: Date.now(), humanMessageCount: 0,
  };
  room.passcodeHash = cleanPass ? scryptSync(cleanPass, room.passcodeSalt, 32).toString('hex') : null;
  if (isImmediateStart) { room.startedAt = Date.now(); room.roundEndsAt = Date.now() + baseTimer * 1000; }

  // Hidden One only assigned at startGameSession — NOT here
  if (isImmediateStart) assignHiddenOne(room);

  activeRooms.set(roomId, room);
  return commitRoom(room);
};

// ── 2. Join Chamber Slot (Socket.IO path) ────────────────────────────────────
export const joinRoomSlot = (rawRoomId, { id, name, title, avatarId, passcode }) => {
  const room = findActiveRoom(rawRoomId);
  if (!room) {
    throw new Error('Chamber not found.');
  }

  validatePasscode(room, passcode);

  // Reconnect scenario
  const existing = room.suspects.find(s => s.id === id);
  if (existing) {
    throw new Error('Player already registered. Resume using your session.');
  }

  if (room.status !== RoomStatus.LOBBY) {
    throw new Error('Interrogation is already in progress. New operatives cannot join.');
  }

  const slotIndex = room.suspects.findIndex(s =>
    s.isOpenSlot
  );
  if (slotIndex === -1) throw new Error('Room is full. All operative slots are occupied.');

  const assigned = {
    id:               id || `player_${uuidv4().slice(0, 6)}`,
    name:             name     || `Operative ${slotIndex + 1}`,
    title:            title    || 'Field Agent',
    avatarId:         avatarId || 'avatar_tactical_agent',
    personalityLabel: 'Human Operative', personalityIcon: '👤',
    quirk:            'Joined via tactical frequency.',
    isUser: false, isHuman: true, isBot: false, isHost: false,
    isCleared: false, pickScore: 25, status: 'ACTIVE',
  };

  room.suspects[slotIndex] = assigned;
  room.messages.push({
    id: `msg_sys_join_${Date.now()}`, isSystem: true,
    content: `👤 ${assigned.name} has joined operative slot #${slotIndex + 1}.`,
    timestamp: new Date().toLocaleTimeString(),
  });

  room.updatedAt = Date.now();
  return { room: commitRoom(room), suspect: assigned };
};

// ── 3. Start Game Session (LOBBY → IN_PROGRESS) ───────────────────────────────
export const startGameSession = (rawRoomId, hostPlayerId) => {
  const room = findActiveRoom(rawRoomId);
  if (!room) throw new Error(`Room "${rawRoomId}" not found.`);
  if (room.status === RoomStatus.IN_PROGRESS) return sanitizeRoomState(room);
  if (room.status !== RoomStatus.LOBBY) throw new Error('This match has ended. Create a new room.');

  if (room.suspects.some(s => s.isOpenSlot) || room.suspects.filter(s => !s.isBot).length < 2 || room.suspects.filter(s => s.isBot).length !== 1) {
    throw new Error(`This match needs ${room.teamSize - 1} humans and exactly one hidden AI. Fill the human seats or create a new room.`);
  }
  shufflePlayers(room.suspects);
  room.aliases = {};
  const usedAliases = new Set();
  for (const player of room.suspects) {
    const name = freshMatchAlias(usedAliases);
    room.aliases[player.id] = { id: `player_${uuidv4()}`, name, avatarId: matchAvatars[randomInt(matchAvatars.length)] };
    player.name = name;
  }
  // Lobby names/IDs and join announcements must not identify match aliases.
  room.messages = [];
  shufflePlayers(room.suspects);

  // Single authoritative hidden-one assignment
  assignHiddenOne(room);

  room.questionDecks = buildQuestionDecks();
  const firstQ = questionForRound(room, 1);
  room.activeQuestion = firstQ;
  room.status         = RoomStatus.IN_PROGRESS;
  room.currentRound   = 1;
  room.currentQuestionIndex = questions.indexOf(firstQ);
  room.timeLeft       = room.startingTimer;
  room.startedAt      = Date.now();
  room.lastChatAt     = room.startedAt;
  room.updatedAt      = Date.now();
  room.roundEndsAt    = Date.now() + room.startingTimer * 1000;

  room.messages.push(
    { id: `msg_sys_init_${Date.now()}`, isSystem: true,
      content: `🚨 INTERROGATION CELL DISPATCHED [${room.mode} // ${room.teamSize} OPERATIVES // ${room.difficulty}].`,
      timestamp: new Date().toLocaleTimeString(), tier: 1 },
    { id: `msg_sys_q_${Date.now()}`, isSystem: true, isQuestion: true,
      content: `📋 TIER 1 BASELINE: "${firstQ.text}"`,
      timestamp: new Date().toLocaleTimeString(), tier: 1 }
  );

  return commitRoom(room);
};

// ── 4. Get Room State ─────────────────────────────────────────────────────────
export const getRoom = (rawRoomId) => {
  const room = findActiveRoom(rawRoomId);
  return room ? sanitizeRoomState(room) : null;
};

// Transfer authority when the host disconnects so an active multiplayer room
// never becomes permanently stuck without a timer/round controller.
export const transferRoomHost = (rawRoomId, nextHostId) => {
  const room = findActiveRoom(rawRoomId);
  if (!room) return null;
  const nextHost = room.suspects.find(s => s.id === nextHostId);
  if (!nextHost) return null;

  room.hostPlayerId = nextHostId;
  room.suspects.forEach(s => { s.isHost = s.id === nextHostId; });
  room.messages.push({
    id: `msg_sys_host_${Date.now()}`,
    isSystem: true,
    content: room.status === RoomStatus.IN_PROGRESS ? 'Room host duties transferred.' : `📡 ${nextHost.name} is now the room host.`,
    timestamp: new Date().toLocaleTimeString(),
  });
  return commitRoom(room);
};

// Explicitly leaving a lobby returns the seat to the bot pool. A transient
// disconnect preserves the human seat and its recovery credential.
export const releaseLobbySeat = (rawRoomId, playerId) => {
  const room = findActiveRoom(rawRoomId);
  if (!room || room.status !== RoomStatus.LOBBY) return;
  const index = room.suspects.findIndex(s => s.id === playerId && !s.isBot);
  if (index < 0) return;
  room.suspects[index] = { id: `open_slot_${uuidv4()}`, name: 'Awaiting Player', title: 'Open Human Seat', avatarId: 'avatar_noir_fedora',
    isBot: false, isHuman: false, isUser: false, isHost: false, isOpenSlot: true, isCleared: false, pickScore: 25, status: 'OPEN', slotType: 'OPEN_HUMAN' };
  commitRoom(room);
};

// ── 5. Advance Round (CSP Escalation) ────────────────────────────────────────
export const advanceNextRound = (rawRoomId) => {
  const room = findActiveRoom(rawRoomId);
  if (!room || room.status !== RoomStatus.IN_PROGRESS) return null;

  room.currentRound += 1;
  const r = room.currentRound;

  // CSP scaling per SYSTEM_BLUEPRINT spec
  const newTime     = Math.max(15, room.startingTimer - 5 * (r - 1));
  const newMinWords = room.minWords + 5; // +5 words per round as per spec

  room.timeLeft = newTime;
  room.minWords = newMinWords;
  room.roundEndsAt = Date.now() + newTime * 1000;
  room.updatedAt = Date.now();

  const nextQ = questionForRound(room, r);
  room.currentQuestionIndex = questions.indexOf(nextQ);
  room.activeQuestion = nextQ;

  room.messages.push(
    { id: `msg_escalate_${Date.now()}`, isSystem: true,
      content: `Round ${r} has started. You have ${newTime} seconds for this round.`,
      timestamp: new Date().toLocaleTimeString(), tier: nextQ.tier },
    { id: `msg_q_${Date.now()}`, isSystem: true, isQuestion: true,
      content: `📋 TIER ${nextQ.tier} INQUIRY: "${nextQ.text}"`,
      timestamp: new Date().toLocaleTimeString(), tier: nextQ.tier }
  );

  // Prune message history to keep payload size manageable
  pruneMessages(room);

  return commitRoom(room);
};

// ── 6. Post Message ───────────────────────────────────────────────────────────
export const postRoomMessage = (rawRoomId, {
  senderId, senderName, avatarId, content, isBot = false, pickScore, _skipBotReply = false,
  messageId, timestamp, responseTimeSec, personalityIcon, flagReasons, features, scoreSource, actorSource,
}) => {
  const room = findActiveRoom(rawRoomId);
  // Connected players can chat in the lobby as well as during interrogation.
  if (!room || (room.status !== RoomStatus.LOBBY && room.status !== RoomStatus.IN_PROGRESS)) return null;

  if (typeof content !== 'string' || content.length > 2000) throw new Error('Message must contain at most 2000 characters.');
  const trimmed = content.trim();
  if (!trimmed) throw new Error('Statement cannot be empty.');

  const resolvedScore = pickScore !== undefined ? pickScore : 25;

  const msg = {
    id:          messageId || `msg_${Date.now()}_${uuidv4().slice(0, 6)}`,
    senderId:    senderId  || 'player_user',
    senderName:  senderName || 'Operative',
    avatarId:    avatarId  || 'avatar_tactical_agent',
    isUser:      !isBot,
    isBot,
    content,
    timestamp:   timestamp || new Date().toLocaleTimeString(),
    ...(responseTimeSec !== undefined ? { responseTimeSec: String(responseTimeSec) } : {}),
    ...(personalityIcon ? { personalityIcon } : {}),
    ...(flagReasons ? { flagReasons } : {}),
    ...(features ? { features } : {}),
    pickScore:   resolvedScore,
    scoreSource: scoreSource || 'UNSCORED',
    actorSource,
    broadcastTo: `${room.suspects.length} Operatives`,
  };

  room.messages.push(msg);
  room.lastChatAt = Date.now();
  room.updatedAt = Date.now();
  if (!isBot && room.status === RoomStatus.IN_PROGRESS) room.humanMessageCount = (room.humanMessageCount || 0) + 1;

  // Sync pickScore to suspect record for bot messages
  if (senderId && pickScore !== undefined) {
    const s = room.suspects.find(s => s.id === senderId);
    if (s) s.pickScore = pickScore;
  }

  return commitRoom(room);
};

// ── 7. Execute Pick Accusation ────────────────────────────────────────────────
export const executeRoomPick = (rawRoomId, { suspectId }) => {
  const room = findActiveRoom(rawRoomId);
  if (!room || room.status !== RoomStatus.IN_PROGRESS) return null;

  suspectId = internalId(room, suspectId);
  const target = room.suspects.find(s => s.id === suspectId);
  if (!target || target.isOpenSlot || target.isCleared) {
    throw new Error('Target suspect cannot be accused (already cleared or invalid).');
  }

  room.lastAccusedSuspect = target;
  room.timeLeft = Math.max(0, Math.ceil((room.roundEndsAt - Date.now()) / 1000));
  room.pickHistory = room.pickHistory || [];
  const activeBefore = room.suspects.filter(s => !s.isCleared && !s.isOpenSlot).length;

  if (suspectId === room.hiddenOneId) {
    // ── VICTORY ──
    room.finishedAt = Date.now();
    room.efficiencyScore = calcEfficiencyScore(room);
    room.status          = RoomStatus.VICTORY;

    room.pickHistory.push({
      round: room.currentRound, suspectId,
      suspectName: target.name, avatarId: target.avatarId,
      isCorrect: true, strikesRemaining: room.strikesRemaining,
      remainingSuspects: 0,
      searchSpacePruned: `${activeBefore} → 1 (TARGET UNMASKED)`,
      entropyReduction:  '100%',
      timestamp: new Date().toLocaleTimeString(),
    });

    room.messages.push({
      id: `msg_vic_${Date.now()}`, isSystem: true,
      content: `${publicPlayer(room, target).name} was the hidden AI. Your team wins! Score: ${room.efficiencyScore}.`,
      timestamp: new Date().toLocaleTimeString(),
    });
  } else {
    // ── INCORRECT PICK ──
    room.strikesRemaining -= 1;
    target.isCleared = true;
    target.status    = 'CLEARED';

    const remaining = Math.max(1, activeBefore - 1);
    room.pickHistory.push({
      round: room.currentRound, suspectId,
      suspectName: target.name, avatarId: target.avatarId,
      isCorrect: false, strikesRemaining: room.strikesRemaining,
      remainingSuspects: remaining,
      searchSpacePruned: `${activeBefore} → ${remaining}`,
      entropyReduction:  `${Math.round((1 / activeBefore) * 100)}%`,
      timestamp: new Date().toLocaleTimeString(),
    });

    if (room.strikesRemaining <= 0) {
      room.status = RoomStatus.DEFEAT;
      const hidden = room.suspects.find(s => s.id === room.hiddenOneId);
      room.messages.push({
        id: `msg_def_${Date.now()}`, isSystem: true,
        content: `No strikes left. The hidden AI was ${publicPlayer(room, hidden)?.name || 'Unknown'}.`,
        timestamp: new Date().toLocaleTimeString(),
      });
    } else {
      room.messages.push({
        id: `msg_err_${Date.now()}`, isSystem: true,
        content: `Wrong pick. ${publicPlayer(room, target).name} is human and has been cleared. ${room.strikesRemaining} strikes left.`,
        timestamp: new Date().toLocaleTimeString(),
      });
    }
  }

  room.updatedAt = Date.now();
  if ((room.status === RoomStatus.VICTORY || room.status === RoomStatus.DEFEAT) && !room.finishedAt) room.finishedAt = Date.now();
  return commitRoom(room);
};
