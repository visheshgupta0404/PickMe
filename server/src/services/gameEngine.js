import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { generateClassyPersona, PERSONALITIES } from '../data/namesAndPersonas.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const questionsPath = path.join(__dirname, '../data/questionBank.json');
const questions = JSON.parse(fs.readFileSync(questionsPath, 'utf-8'));

// In-Memory Active Room Store
const activeRooms = new Map();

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
  if (!room.passcode) return; // no passcode set → open room
  const expected = String(room.passcode).trim();
  const provided = supplied != null ? String(supplied).trim() : '';
  if (provided && provided !== expected) {
    throw new Error(`Invalid passcode. Access denied.`);
  }
};

/**
 * Pick the Hidden One from available bot suspects (never the host).
 * Mutates the chosen suspect's pickScore to a "guilty" range (70-90).
 */
const assignHiddenOne = (room) => {
  let candidates = room.suspects.filter(s => s.isBot);
  if (candidates.length === 0) candidates = room.suspects.filter(s => s.id !== room.hostPlayerId);
  if (candidates.length === 0) candidates = [...room.suspects];
  const chosen = candidates[Math.floor(Math.random() * candidates.length)];
  room.hiddenOneId = chosen.id;
  chosen.pickScore = Math.floor(Math.random() * 20) + 70;
};

/**
 * Calculate efficiency score on victory.
 * Factors: difficulty base, strikes left, message count, rounds taken.
 */
const calcEfficiencyScore = (room) => {
  const base = room.difficulty === 'HARD' ? 5000 : room.difficulty === 'MEDIUM' ? 3500 : 2000;
  const strikBonus   = room.strikesRemaining * 400;
  const msgPenalty   = Math.min(room.messages.length * 12, 1500);
  const roundPenalty = (room.currentRound - 1) * 150;
  return Math.max(0, base + strikBonus - msgPenalty - roundPenalty);
};

/**
 * Prune message history to prevent unbounded growth.
 * Archives excess messages in room.archivedMessages.
 */
const pruneMessages = (room) => {
  if (room.messages.length > MAX_MSG_HISTORY) {
    const pruned = room.messages.splice(0, room.messages.length - MAX_MSG_HISTORY);
    room.archivedMessages = (room.archivedMessages || []).concat(pruned);
  }
};

// ── Sanitizer ────────────────────────────────────────────────────────────────
export const sanitizeRoomState = (room) => {
  if (!room) return null;
  const isGameOver = room.status === RoomStatus.VICTORY || room.status === RoomStatus.DEFEAT;
  return {
    id:                room.id,
    hostPlayerId:      room.hostPlayerId,
    mode:              room.mode,
    difficulty:        room.difficulty,
    teamSize:          room.teamSize,
    passcode:          room.passcode,
    status:            room.status,
    currentRound:      room.currentRound,
    timeLeft:          room.timeLeft,
    startingTimer:     room.startingTimer,
    minWords:          room.minWords,
    activeQuestion:    room.activeQuestion,
    strikesRemaining:  room.strikesRemaining,
    maxStrikes:        room.maxStrikes,
    efficiencyScore:   room.efficiencyScore,
    lastAccusedSuspect:room.lastAccusedSuspect,
    hiddenOneId:       isGameOver ? room.hiddenOneId : null,
    suspects: room.suspects.map(s => ({
      ...s,
      isTheHiddenOne: isGameOver ? s.id === room.hiddenOneId : undefined
    })),
    pickHistory: room.pickHistory || [],
    messages:    room.messages,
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
  passcode     = '4821',
  customTeammates = [],
  initialStatus   = 'LOBBY'
}) => {
  if (mode !== 'AI_INFILTRATOR') {
    throw new Error('PickMe currently supports AI Infiltrator rooms only.');
  }
  const roomId      = requestedRoomId ? normalizeRoomId(requestedRoomId) : `ROOM-${Math.floor(Math.random() * 8999) + 1000}`;
  const cleanPass   = passcode != null ? String(passcode).trim() : '4821';
  const cfg         = DIFFICULTY_CONFIG[difficulty] || DIFFICULTY_CONFIG.MEDIUM;
  const baseTimer   = cfg.timer;
  const baseWords   = cfg.words;
  const strikes     = cfg.strikeFn(teamSize);

  // Update existing LOBBY room owned by this host without erasing connected players
  if (activeRooms.has(roomId)) {
    const existing = activeRooms.get(roomId);
    if (existing.status === RoomStatus.LOBBY && (!existing.hostPlayerId || existing.hostPlayerId === hostId)) {
      Object.assign(existing, {
        mode, difficulty, teamSize, passcode: cleanPass,
        startingTimer: baseTimer, timeLeft: baseTimer,
        minWords: baseWords, strikesRemaining: strikes, maxStrikes: strikes,
      });
      const hostSuspect = existing.suspects.find(s => s.isHost);
      if (hostSuspect) {
        if (hostName) hostSuspect.name = hostName;
        if (hostTitle) hostSuspect.title = hostTitle;
        if (hostAvatarId) hostSuspect.avatarId = hostAvatarId;
      }
      return sanitizeRoomState(existing);
    }
  }

  // Host suspect
  const hostSuspect = {
    id: hostId, name: hostName, title: hostTitle, avatarId: hostAvatarId,
    personalityLabel: 'Lead Inquisitor', personalityIcon: '🛡️',
    quirk: 'Room Host & Lead Investigator.',
    isUser: true, isHuman: true, isBot: false, isHost: true,
    isCleared: false, pickScore: 10, status: 'ACTIVE',
  };

  // AI rooms are filled with bot personas. All-Human rooms keep the same
  // number of seats, but those seats are explicitly open for real players —
  // they must never be represented as AI bots.
  const isAllHumanRoom = mode === 'ALL_HUMAN';
  const botSuspects = [];
  for (let i = 0; i < teamSize - 1; i++) {
    if (isAllHumanRoom) {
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
      id: `bot_${i + 1}`,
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
  const firstQuestion  = questions[0];

  const room = {
    id: roomId, hostPlayerId: hostId,
    passcode: cleanPass, mode, difficulty, teamSize,
    status: isImmediateStart ? RoomStatus.IN_PROGRESS : RoomStatus.LOBBY,
    currentRound: 1, currentQuestionIndex: 0,
    activeQuestion: firstQuestion,
    timeLeft: baseTimer, startingTimer: baseTimer,
    minWords: baseWords,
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
    createdAt: Date.now(),
  };

  // Hidden One only assigned at startGameSession — NOT here
  if (isImmediateStart) assignHiddenOne(room);

  activeRooms.set(roomId, room);
  return sanitizeRoomState(room);
};

// ── 2. Join Chamber Slot (Socket.IO path) ────────────────────────────────────
export const joinRoomSlot = (rawRoomId, { id, name, title, avatarId, passcode }) => {
  const room = findActiveRoom(rawRoomId);
  if (!room) {
    const open = Array.from(activeRooms.keys()).filter(k => activeRooms.get(k)?.status === RoomStatus.LOBBY);
    if (open.length > 0) throw new Error(`Chamber not found. Open chambers: ${open.join(', ')}`);
    throw new Error(`Chamber not found. No active chambers open.`);
  }

  validatePasscode(room, passcode);

  // Reconnect scenario
  const existing = room.suspects.find(s => s.id === id);
  if (existing) {
    existing.status = 'ACTIVE';
    if (name)     existing.name     = name;
    if (avatarId) existing.avatarId = avatarId;
    if (title)    existing.title    = title;
    return { room: sanitizeRoomState(room), suspect: existing };
  }

  if (room.status !== RoomStatus.LOBBY) {
    throw new Error('Interrogation is already in progress. New operatives cannot join.');
  }

  const slotIndex = room.suspects.findIndex(s =>
    room.mode === 'ALL_HUMAN' ? s.isOpenSlot : (s.isBot && !s.isHuman)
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
    isCleared: false, pickScore: 15, status: 'ACTIVE',
  };

  room.suspects[slotIndex] = assigned;
  room.messages.push({
    id: `msg_sys_join_${Date.now()}`, isSystem: true,
    content: `👤 ${assigned.name} has joined operative slot #${slotIndex + 1}.`,
    timestamp: new Date().toLocaleTimeString(),
  });

  return { room: sanitizeRoomState(room), suspect: assigned };
};

// ── 3. Start Game Session (LOBBY → IN_PROGRESS) ───────────────────────────────
export const startGameSession = (rawRoomId, hostPlayerId) => {
  const room = findActiveRoom(rawRoomId);
  if (!room) throw new Error(`Room "${rawRoomId}" not found.`);
  if (room.status === RoomStatus.IN_PROGRESS) return sanitizeRoomState(room);

  if (room.mode === 'ALL_HUMAN' && room.suspects.some(s => s.isOpenSlot)) {
    throw new Error('All Human mode requires every player slot to join before the game can start.');
  }

  // Single authoritative hidden-one assignment
  assignHiddenOne(room);

  const firstQ = questions[0] || { text: 'State your whereabouts during the network breach.', tier: 1 };
  room.activeQuestion = firstQ;
  room.status         = RoomStatus.IN_PROGRESS;
  room.currentRound   = 1;
  room.currentQuestionIndex = 0;
  room.timeLeft       = room.startingTimer;

  room.messages.push(
    { id: `msg_sys_init_${Date.now()}`, isSystem: true,
      content: `🚨 INTERROGATION CELL DISPATCHED [${room.mode} // ${room.teamSize} OPERATIVES // ${room.difficulty}].`,
      timestamp: new Date().toLocaleTimeString(), tier: 1 },
    { id: `msg_sys_q_${Date.now()}`, isSystem: true, isQuestion: true,
      content: `📋 TIER 1 BASELINE: "${firstQ.text}"`,
      timestamp: new Date().toLocaleTimeString(), tier: 1 }
  );

  return sanitizeRoomState(room);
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
    content: `📡 ${nextHost.name} is now the room host.`,
    timestamp: new Date().toLocaleTimeString(),
  });
  return sanitizeRoomState(room);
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

  const nextQIndex = Math.min(r - 1, questions.length - 1);
  room.currentQuestionIndex = nextQIndex;
  const nextQ = questions[nextQIndex];
  room.activeQuestion = nextQ;

  room.messages.push(
    { id: `msg_escalate_${Date.now()}`, isSystem: true,
      content: `⚡ CYCLE ${r} ESCALATION! Timer: ${newTime}s. Min words: ${newMinWords}.`,
      timestamp: new Date().toLocaleTimeString(), tier: nextQ.tier },
    { id: `msg_q_${Date.now()}`, isSystem: true, isQuestion: true,
      content: `📋 TIER ${nextQ.tier} INQUIRY: "${nextQ.text}"`,
      timestamp: new Date().toLocaleTimeString(), tier: nextQ.tier }
  );

  // Prune message history to keep payload size manageable
  pruneMessages(room);

  return sanitizeRoomState(room);
};

// ── 6. Post Message ───────────────────────────────────────────────────────────
export const postRoomMessage = (rawRoomId, {
  senderId, senderName, avatarId, content, isBot = false, pickScore, _skipBotReply = false,
  messageId, timestamp, responseTimeSec, personalityIcon, flagReasons, features,
}) => {
  const room = findActiveRoom(rawRoomId);
  // Connected players can chat in the lobby as well as during interrogation.
  if (!room || (room.status !== RoomStatus.LOBBY && room.status !== RoomStatus.IN_PROGRESS)) return null;

  const trimmed = (content || '').trim();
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
    broadcastTo: `${room.suspects.length} Operatives`,
  };

  room.messages.push(msg);

  // Bot reply — only when game is still active and not suppressed
  if (!_skipBotReply && !isBot && room.status === RoomStatus.IN_PROGRESS) {
    const activeBots = room.suspects.filter(s => s.isBot && !s.isCleared);
    if (activeBots.length > 0) {
      const chosenBot = activeBots[Math.floor(Math.random() * activeBots.length)];
      const botScore  = chosenBot.id === room.hiddenOneId
        ? Math.floor(Math.random() * 25) + 70
        : Math.floor(Math.random() * 20) + 25;

      const personality = PERSONALITIES.find(p => p.id === chosenBot.personalityId) || PERSONALITIES[0];
      const speech      = personality.speechSamples[Math.floor(Math.random() * personality.speechSamples.length)];

      room.messages.push({
        id: `msg_bot_${Date.now()}_${uuidv4().slice(0, 6)}`,
        senderId:        chosenBot.id, senderName: chosenBot.name, avatarId: chosenBot.avatarId,
        personalityIcon: chosenBot.personalityIcon || personality.icon,
        isUser: false, isBot: true, content: speech,
        timestamp: new Date().toLocaleTimeString(),
        pickScore: botScore,
        broadcastTo: `${room.suspects.length} Operatives`,
      });

      chosenBot.pickScore = botScore;
    }
  }

  // Sync pickScore to suspect record for bot messages
  if (isBot && senderId && pickScore !== undefined) {
    const s = room.suspects.find(s => s.id === senderId);
    if (s) s.pickScore = pickScore;
  }

  return sanitizeRoomState(room);
};

// ── 7. Execute Pick Accusation ────────────────────────────────────────────────
export const executeRoomPick = (rawRoomId, { suspectId }) => {
  const room = findActiveRoom(rawRoomId);
  if (!room || room.status !== RoomStatus.IN_PROGRESS) return null;

  const target = room.suspects.find(s => s.id === suspectId);
  if (!target || target.isCleared) {
    throw new Error('Target suspect cannot be accused (already cleared or invalid).');
  }

  room.lastAccusedSuspect = target;
  room.pickHistory = room.pickHistory || [];
  const activeBefore = room.suspects.filter(s => !s.isCleared && !s.isUser).length;

  if (suspectId === room.hiddenOneId) {
    // ── VICTORY ──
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
      content: `🎉 UNMASKED! ${target.name} identified as THE HIDDEN ONE! Efficiency Score: ${room.efficiencyScore}`,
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
        content: `💀 STRIKES EXHAUSTED! The Hidden One has escaped. Identity revealed: ${hidden?.name || 'Unknown'}.`,
        timestamp: new Date().toLocaleTimeString(),
      });
    } else {
      room.messages.push({
        id: `msg_err_${Date.now()}`, isSystem: true,
        content: `❌ INCORRECT ACCUSATION! ${target.name} is INNOCENT — CLEARED. [${room.strikesRemaining} Strikes Left]`,
        timestamp: new Date().toLocaleTimeString(),
      });
    }
  }

  return sanitizeRoomState(room);
};
