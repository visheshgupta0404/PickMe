import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { generateClassyPersona, PERSONALITIES, AVATAR_PRESETS } from '../data/namesAndPersonas.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const questionsPath = path.join(__dirname, '../data/questionBank.json');
const questions = JSON.parse(fs.readFileSync(questionsPath, 'utf-8'));

// In-Memory Active Room Store
const activeRooms = new Map();

/**
 * Normalizes any user-entered or pasted room ID into canonical "ROOM-XXXX" format.
 * Tolerates: "7842", "room-7842", "room 7842", "ROOM-7842", "Room: ROOM-7842 | Passcode: 4821"
 */
export const normalizeRoomId = (rawId) => {
  if (!rawId) return '';
  let id = String(rawId).trim();
  // Strip common label prefixes
  id = id.replace(/^(?:Room|Cell(?:\s*ID)?|Frequency)[:\s]+/i, '').trim();

  // If pasted with copy string: "ROOM-7842 | Passcode: 4821"
  if (id.includes('|')) {
    id = id.split('|')[0].trim();
  }

  // Pure 4-6 digits, e.g. "7842" -> "ROOM-7842"
  if (/^\d{4,6}$/.test(id)) {
    return `ROOM-${id}`;
  }

  // Standard ROOM-XXXX (case-insensitive, with hyphen, underscore or space)
  const match = id.match(/^ROOM[-_\s]?([A-Za-z0-9]+)$/i);
  if (match) {
    return `ROOM-${match[1].toUpperCase()}`;
  }

  return id.toUpperCase().replace(/\s+/g, '-');
};

/**
 * Robust room lookup supporting raw custom codes, normalized IDs, and case-insensitivity
 */
export const findActiveRoom = (rawRoomId) => {
  if (!rawRoomId) return null;
  const raw = String(rawRoomId).trim();
  if (activeRooms.has(raw)) return activeRooms.get(raw);
  
  const normalized = normalizeRoomId(raw);
  if (activeRooms.has(normalized)) return activeRooms.get(normalized);
  
  // Case-insensitive / whitespace-tolerant lookup
  const lower = raw.toLowerCase();
  const normLower = normalized.toLowerCase();
  for (const [key, room] of activeRooms.entries()) {
    if (key.toLowerCase() === lower || key.toLowerCase() === normLower) {
      return room;
    }
  }
  return null;
};

// Helper to sanitize room state (Never leak hiddenOneId during active play!)
export const sanitizeRoomState = (room) => {
  if (!room) return null;
  const isGameOver = room.status === 'VICTORY' || room.status === 'DEFEAT';
  return {
    id: room.id,
    hostPlayerId: room.hostPlayerId,
    mode: room.mode,
    difficulty: room.difficulty,
    teamSize: room.teamSize,
    passcode: room.passcode,
    status: room.status,
    currentRound: room.currentRound,
    timeLeft: room.timeLeft,
    startingTimer: room.startingTimer,
    minWords: room.minWords,
    startingMinWords: room.startingMinWords,
    activeQuestion: room.activeQuestion,
    strikesRemaining: room.strikesRemaining,
    maxStrikes: room.maxStrikes,
    efficiencyScore: room.efficiencyScore,
    lastAccusedSuspect: room.lastAccusedSuspect,
    // Only reveal hiddenOneId once game is over!
    hiddenOneId: isGameOver ? room.hiddenOneId : null,
    suspects: room.suspects.map(s => ({
      ...s,
      // Hide secret status on suspects unless game is over
      isTheHiddenOne: isGameOver ? s.id === room.hiddenOneId : undefined
    })),
    pickHistory: room.pickHistory || [],
    messages: room.messages
  };
};

// 1. Create a New Interrogation Chamber / Lobby
export const createRoom = ({
  roomId: requestedRoomId,
  hostId = 'player_host',
  hostName = 'Julian Sterling',
  hostTitle = 'Lead Inquisitor',
  hostAvatarId = 'avatar_noir_fedora',
  mode = 'AI_INFILTRATOR',
  difficulty = 'MEDIUM',
  teamSize = 4,
  passcode = '4821',
  customTeammates = [],
  initialStatus = 'LOBBY'
}) => {
  const roomId = requestedRoomId
    ? normalizeRoomId(requestedRoomId)
    : `ROOM-${Math.floor(Math.random() * 8999) + 1000}`;

  const cleanPasscode = passcode !== undefined && passcode !== null ? String(passcode).trim() : '4821';

  let baseTimer = 60;
  let baseWords = 4;
  let strikes = 2;

  if (difficulty === 'EASY') {
    baseTimer = 90;
    baseWords = 3;
    strikes = Math.min(4, Math.max(2, Math.floor(teamSize / 2)));
  } else if (difficulty === 'MEDIUM') {
    baseTimer = 60;
    baseWords = 4;
    strikes = Math.max(2, Math.floor(teamSize / 3));
  } else if (difficulty === 'HARD') {
    baseTimer = 45;
    baseWords = 6;
    strikes = 1;
  }

  // If room already exists in LOBBY mode with the same host, update room properties without erasing connected players
  if (activeRooms.has(roomId)) {
    const existing = activeRooms.get(roomId);
    if (existing.status === 'LOBBY' && (!existing.hostPlayerId || existing.hostPlayerId === hostId)) {
      existing.mode = mode;
      existing.difficulty = difficulty;
      existing.teamSize = teamSize;
      existing.passcode = cleanPasscode;
      existing.startingTimer = baseTimer;
      existing.timeLeft = baseTimer;
      existing.startingMinWords = baseWords;
      existing.minWords = baseWords;
      existing.strikesRemaining = strikes;
      existing.maxStrikes = strikes;

      const hostSuspect = existing.suspects.find(s => s.isHost);
      if (hostSuspect) {
        if (hostName) hostSuspect.name = hostName;
        if (hostTitle) hostSuspect.title = hostTitle;
        if (hostAvatarId) hostSuspect.avatarId = hostAvatarId;
      }
      return sanitizeRoomState(existing);
    }
  }

  // Host Suspect Object
  const hostSuspect = {
    id: hostId,
    name: hostName,
    title: hostTitle,
    avatarId: hostAvatarId,
    personalityLabel: 'Lead Inquisitor',
    personalityIcon: '🛡️',
    quirk: 'Room Host & Lead Investigator.',
    isUser: true,
    isHuman: true,
    isBot: false,
    isHost: true,
    isCleared: false,
    pickScore: Math.floor(Math.random() * 15) + 5,
    status: 'ACTIVE'
  };

  // Bot Suspects to fill remaining slots
  const botSuspects = [];
  const neededBotCount = teamSize - 1;

  for (let i = 0; i < neededBotCount; i++) {
    const custom = customTeammates[i];
    if (custom) {
      botSuspects.push({
        id: `bot_${i + 1}`,
        name: custom.name,
        title: custom.title,
        avatarId: custom.avatarId,
        personalityId: custom.personalityId,
        personalityLabel: custom.personalityLabel,
        personalityIcon: custom.personalityIcon,
        quirk: custom.quirk,
        slotType: custom.slotType || 'BOT',
        isUser: false,
        isHuman: false,
        isBot: true,
        isHost: false,
        isCleared: false,
        pickScore: Math.floor(Math.random() * 30) + 20,
        status: 'ACTIVE'
      });
    } else {
      const persona = generateClassyPersona();
      botSuspects.push({
        id: `bot_${i + 1}`,
        name: persona.name,
        title: persona.title,
        avatarId: persona.avatarId,
        personalityId: persona.personalityId,
        personalityLabel: persona.personalityLabel,
        personalityIcon: persona.personalityIcon,
        quirk: persona.quirk,
        slotType: 'BOT',
        isUser: false,
        isHuman: false,
        isBot: true,
        isHost: false,
        isCleared: false,
        pickScore: Math.floor(Math.random() * 30) + 20,
        status: 'ACTIVE'
      });
    }
  }

  const allSuspects = [hostSuspect, ...botSuspects];
  const isImmediateStart = initialStatus === 'IN_PROGRESS';

  // Secret Hidden One is chosen upon game start (or immediately if SOLO)
  let hiddenOneId = null;
  if (isImmediateStart) {
    const candidateBots = botSuspects.length > 0 ? botSuspects : allSuspects;
    const hiddenOneIndex = Math.floor(Math.random() * candidateBots.length);
    hiddenOneId = candidateBots[hiddenOneIndex].id;
    const targetHidden = allSuspects.find(s => s.id === hiddenOneId);
    if (targetHidden) {
      targetHidden.pickScore = Math.floor(Math.random() * 20) + 70;
    }
  }

  const firstQuestion = questions[0];

  const room = {
    id: roomId,
    hostPlayerId: hostId,
    passcode: passcode || `${Math.floor(Math.random() * 8999) + 1000}`,
    mode,
    difficulty,
    teamSize,
    status: isImmediateStart ? 'IN_PROGRESS' : 'LOBBY',
    currentRound: 1,
    currentQuestionIndex: 0,
    activeQuestion: firstQuestion,
    timeLeft: baseTimer,
    startingTimer: baseTimer,
    minWords: baseWords,
    startingMinWords: baseWords,
    strikesRemaining: strikes,
    maxStrikes: strikes,
    efficiencyScore: 0,
    lastAccusedSuspect: null,
    hiddenOneId,
    suspects: allSuspects,
    pickHistory: [],
    messages: isImmediateStart ? [
      {
        id: `msg_sys_init_${Date.now()}`,
        isSystem: true,
        content: `🚨 INTERROGATION CELL SECURED [${mode} // ${teamSize} OPERATIVES // ${difficulty}]. ALL AGENTS MUST OBSERVE CONSTRAINTS.`,
        timestamp: new Date().toLocaleTimeString(),
        tier: 1
      },
      {
        id: `msg_sys_q_${Date.now()}`,
        isSystem: true,
        isQuestion: true,
        content: `📋 TIER 1 BASELINE: "${firstQuestion.text}"`,
        timestamp: new Date().toLocaleTimeString(),
        tier: 1
      }
    ] : [
      {
        id: `msg_sys_lobby_${Date.now()}`,
        isSystem: true,
        content: `📡 TACTICAL LOBBY SECURED [${mode} // ${teamSize} MAX OPERATIVES]. Awaiting operatives to dispatch chamber.`,
        timestamp: new Date().toLocaleTimeString()
      }
    ],
    createdAt: Date.now()
  };

  activeRooms.set(roomId, room);
  return sanitizeRoomState(room);
};

// 2. Join Chamber / Lobby Slot
export const joinRoomSlot = (rawRoomId, { id, name, title, avatarId, passcode }) => {
  const room = findActiveRoom(rawRoomId);
  if (!room) {
    const activeList = Array.from(activeRooms.keys()).filter(k => activeRooms.get(k)?.status === 'LOBBY');
    if (activeList.length > 0) {
      throw new Error(`Chamber "${rawRoomId}" not found. Active chambers on server: ${activeList.join(', ')}`);
    }
    throw new Error(`Chamber "${rawRoomId}" not found. No active chambers open. Please have host create chamber first.`);
  }

  const roomId = room.id;

  if (room.passcode) {
    const expectedPass = String(room.passcode).trim();
    const providedPass = passcode !== undefined && passcode !== null ? String(passcode).trim() : '';
    if (room.isPrivateRoom) {
      if (!providedPass || providedPass !== expectedPass) {
        throw new Error(`Invalid passcode for private chamber "${roomId}". Passcode is "${expectedPass}".`);
      }
    } else if (providedPass && providedPass !== expectedPass) {
      throw new Error(`Invalid room passcode. Passcode is "${expectedPass}" (or leave blank).`);
    }
  }

  // Check if player is already registered in suspects (reconnect scenario)
  const existingSuspect = room.suspects.find(s => s.id === id);
  if (existingSuspect) {
    existingSuspect.status = 'ACTIVE';
    if (name) existingSuspect.name = name;
    if (avatarId) existingSuspect.avatarId = avatarId;
    if (title) existingSuspect.title = title;
    return { room: sanitizeRoomState(room), suspect: existingSuspect };
  }

  // If game is already underway, prevent new players from taking slots
  if (room.status !== 'LOBBY') {
    throw new Error('Interrogation is already in progress. New operatives cannot join.');
  }

  // Find first available bot slot to replace with this human player
  const openSlotIndex = room.suspects.findIndex(s => s.isBot && !s.isHuman);
  if (openSlotIndex === -1) {
    throw new Error('Room is full. All operative slots are occupied.');
  }

  const assignedSuspect = {
    id: id || `player_${uuidv4().slice(0, 6)}`,
    name: name || `Operative ${openSlotIndex + 1}`,
    title: title || 'Field Agent',
    avatarId: avatarId || 'avatar_tactical_agent',
    personalityLabel: 'Human Operative',
    personalityIcon: '👤',
    quirk: 'Joined interrogation chamber via tactical frequency.',
    isUser: false,
    isHuman: true,
    isBot: false,
    isHost: false,
    isCleared: false,
    pickScore: Math.floor(Math.random() * 20) + 10,
    status: 'ACTIVE'
  };

  room.suspects[openSlotIndex] = assignedSuspect;

  room.messages.push({
    id: `msg_sys_join_${Date.now()}`,
    isSystem: true,
    content: `👤 ${assignedSuspect.name} has joined operative slot #${openSlotIndex + 1}.`,
    timestamp: new Date().toLocaleTimeString()
  });

  return { room: sanitizeRoomState(room), suspect: assignedSuspect };
};

// 3. Start Game Session (Transitions LOBBY -> IN_PROGRESS)
export const startGameSession = (rawRoomId, hostPlayerId) => {
  const room = findActiveRoom(rawRoomId);
  if (!room) throw new Error(`Room "${rawRoomId}" not found.`);
  if (room.status === 'IN_PROGRESS') return sanitizeRoomState(room);

  // Pick secret Hidden One
  // If AI_INFILTRATOR mode: prefer a bot suspect; if none, any non-host
  let candidates = room.suspects.filter(s => s.isBot);
  if (candidates.length === 0) {
    candidates = room.suspects.filter(s => s.id !== room.hostPlayerId);
  }
  if (candidates.length === 0) {
    candidates = room.suspects;
  }

  const chosenOne = candidates[Math.floor(Math.random() * candidates.length)];
  room.hiddenOneId = chosenOne.id;
  chosenOne.pickScore = Math.floor(Math.random() * 20) + 70;

  const firstQuestion = questions[0] || { text: 'State your whereabouts during the network breach.', tier: 1 };
  room.activeQuestion = firstQuestion;
  room.status = 'IN_PROGRESS';
  room.currentRound = 1;
  room.currentQuestionIndex = 0;
  room.timeLeft = room.startingTimer;

  room.messages.push(
    {
      id: `msg_sys_init_${Date.now()}`,
      isSystem: true,
      content: `🚨 INTERROGATION CELL DISPATCHED [${room.mode} // ${room.teamSize} OPERATIVES // ${room.difficulty}]. ALL AGENTS MUST OBSERVE CONSTRAINTS.`,
      timestamp: new Date().toLocaleTimeString(),
      tier: 1
    },
    {
      id: `msg_sys_q_${Date.now()}`,
      isSystem: true,
      isQuestion: true,
      content: `📋 TIER 1 BASELINE: "${firstQuestion.text}"`,
      timestamp: new Date().toLocaleTimeString(),
      tier: 1
    }
  );

  return sanitizeRoomState(room);
};

// 4. Join Chamber via Passcode (Legacy / REST endpoint)
export const joinRoom = ({ roomId: rawRoomId, passcode, playerName = 'Guest Agent', playerAvatarId = 'avatar_tactical_agent' }) => {
  const room = findActiveRoom(rawRoomId);
  if (!room) {
    throw new Error(`Room "${rawRoomId}" not found. Please verify the Room ID.`);
  }

  if (room.passcode) {
    const expectedPass = String(room.passcode).trim();
    const providedPass = passcode !== undefined && passcode !== null ? String(passcode).trim() : '';
    if (expectedPass && providedPass !== expectedPass) {
      throw new Error('Invalid room passcode. Access denied.');
    }
  }

  return sanitizeRoomState(room);
};

// 3. Get Active Room State
export const getRoom = (rawRoomId) => {
  const room = findActiveRoom(rawRoomId);
  if (!room) return null;
  return sanitizeRoomState(room);
};

// 4. Advance CSP Round & Escalation
export const advanceNextRound = (rawRoomId) => {
  const room = findActiveRoom(rawRoomId);
  if (!room || room.status !== 'IN_PROGRESS') return null;

  room.currentRound += 1;
  const nextRound = room.currentRound;

  const newTime = Math.max(15, room.startingTimer - 5 * (nextRound - 1));
  const newMinWords = Math.min(12, room.startingMinWords + (nextRound - 1));

  room.timeLeft = newTime;
  room.minWords = newMinWords;

  const nextQIndex = Math.min(nextRound - 1, questions.length - 1);
  room.currentQuestionIndex = nextQIndex;
  const nextQ = questions[nextQIndex];
  room.activeQuestion = nextQ;

  room.messages.push({
    id: `msg_escalate_${Date.now()}`,
    isSystem: true,
    content: `⚡ CYCLE ${nextRound} ESCALATION! Timer: ${newTime}s. Min words: ${newMinWords}.`,
    timestamp: new Date().toLocaleTimeString(),
    tier: nextQ.tier
  });

  room.messages.push({
    id: `msg_q_${Date.now()}`,
    isSystem: true,
    isQuestion: true,
    content: `📋 TIER ${nextQ.tier} INQUIRY: "${nextQ.text}"`,
    timestamp: new Date().toLocaleTimeString(),
    tier: nextQ.tier
  });

  return sanitizeRoomState(room);
};

// 5. Post Message (used by REST controller only — Socket.IO bypasses this directly)
export const postRoomMessage = (rawRoomId, { senderId, senderName, avatarId, content, isBot = false, pickScore, _skipBotReply = false }) => {
  const room = findActiveRoom(rawRoomId);
  if (!room || room.status !== 'IN_PROGRESS') return null;

  const wordCount = (content || '').trim().split(/\s+/).filter(Boolean).length;
  if (!_skipBotReply && wordCount < room.minWords) {
    throw new Error(`Statement too short. Requires at least ${room.minWords} words under current cycle constraints.`);
  }

  const msgScore = pickScore !== undefined ? pickScore : Math.floor(Math.random() * 18) + 8;

  const msg = {
    id: `msg_${Date.now()}_${uuidv4().slice(0, 6)}`,
    senderId: senderId || 'player_user',
    senderName: senderName || 'Julian Sterling',
    avatarId: avatarId || 'avatar_noir_fedora',
    isUser: !isBot,
    isBot,
    content,
    timestamp: new Date().toLocaleTimeString(),
    responseTimeSec: (Math.random() * 1.5 + 1.2).toFixed(1),
    pickScore: msgScore,
    broadcastTo: `${room.suspects.length} Operatives`
  };

  room.messages.push(msg);

  // Only fire inline bot replies for REST path (not Socket.IO path which has scheduleBotReplies)
  if (!_skipBotReply && !isBot) {
    const activeBots = room.suspects.filter(s => s.isBot && !s.isCleared);
    if (activeBots.length > 0) {
      const chosenBot1 = activeBots[Math.floor(Math.random() * activeBots.length)];
      const botScore1 = chosenBot1.id === room.hiddenOneId
        ? Math.floor(Math.random() * 25) + 70
        : Math.floor(Math.random() * 20) + 25;

      const personality1 = PERSONALITIES.find(p => p.id === chosenBot1.personalityId) || PERSONALITIES[0];
      const speech1 = personality1.speechSamples[Math.floor(Math.random() * personality1.speechSamples.length)];

      const botMsg1 = {
        id: `msg_bot_${Date.now()}_${uuidv4().slice(0, 6)}`,
        senderId: chosenBot1.id, senderName: chosenBot1.name, avatarId: chosenBot1.avatarId,
        personalityIcon: chosenBot1.personalityIcon || personality1.icon,
        isUser: false, isBot: true, content: speech1,
        timestamp: new Date().toLocaleTimeString(),
        responseTimeSec: (Math.random() * 1.5 + 2.0).toFixed(1),
        pickScore: botScore1, broadcastTo: `${room.suspects.length} Operatives`
      };
      chosenBot1.pickScore = botScore1;
      room.messages.push(botMsg1);
    }
  }

  // Update suspect pickScore for bot messages
  if (isBot && senderId && pickScore !== undefined) {
    const s = room.suspects.find(s => s.id === senderId);
    if (s) s.pickScore = pickScore;
  }

  return sanitizeRoomState(room);
};

// 6. Execute Pick Accusation Warrant
export const executeRoomPick = (rawRoomId, { suspectId }) => {
  const room = findActiveRoom(rawRoomId);
  if (!room || room.status !== 'IN_PROGRESS') return null;

  const targetSuspect = room.suspects.find(s => s.id === suspectId);
  if (!targetSuspect || targetSuspect.isCleared) {
    throw new Error('Target suspect cannot be accused (already cleared or invalid).');
  }

  room.lastAccusedSuspect = targetSuspect;
  room.pickHistory = room.pickHistory || [];
  const activeSuspectsBefore = room.suspects.filter(s => !s.isCleared && !s.isUser).length;

  if (suspectId === room.hiddenOneId) {
    // VICTORY
    const basePoints = room.difficulty === 'HARD' ? 5000 : room.difficulty === 'MEDIUM' ? 3500 : 2000;
    const score = Math.max(0, basePoints - (room.messages.length * 15) + (room.strikesRemaining * 300));
    
    room.efficiencyScore = score;
    room.status = 'VICTORY';

    room.pickHistory.push({
      round: room.currentRound,
      suspectId,
      suspectName: targetSuspect.name,
      avatarId: targetSuspect.avatarId,
      isCorrect: true,
      strikesRemaining: room.strikesRemaining,
      remainingSuspects: 0,
      searchSpacePruned: `${activeSuspectsBefore} -> 1 (TARGET UNMASKED)`,
      entropyReduction: '100%',
      timestamp: new Date().toLocaleTimeString()
    });

    room.messages.push({
      id: `msg_vic_${Date.now()}`,
      isSystem: true,
      content: `🎉 UNMASKED! ${targetSuspect.name} was successfully identified as THE HIDDEN ONE! Efficiency Score: ${score}`,
      timestamp: new Date().toLocaleTimeString()
    });
  } else {
    // INCORRECT -> Prune Search Space
    room.strikesRemaining -= 1;
    targetSuspect.isCleared = true;
    targetSuspect.status = 'CLEARED';

    const remainingSuspects = Math.max(1, activeSuspectsBefore - 1);
    room.pickHistory.push({
      round: room.currentRound,
      suspectId,
      suspectName: targetSuspect.name,
      avatarId: targetSuspect.avatarId,
      isCorrect: false,
      strikesRemaining: room.strikesRemaining,
      remainingSuspects,
      searchSpacePruned: `${activeSuspectsBefore} -> ${remainingSuspects}`,
      entropyReduction: `${Math.round((1 / activeSuspectsBefore) * 100)}%`,
      timestamp: new Date().toLocaleTimeString()
    });

    if (room.strikesRemaining <= 0) {
      room.status = 'DEFEAT';
      const hiddenSuspect = room.suspects.find(s => s.id === room.hiddenOneId);
      room.messages.push({
        id: `msg_def_${Date.now()}`,
        isSystem: true,
        content: `💀 STRIKES EXHAUSTED! The Hidden One has escaped. True identity unmasked: ${hiddenSuspect?.name || 'Unknown'}.`,
        timestamp: new Date().toLocaleTimeString()
      });
    } else {
      room.messages.push({
        id: `msg_err_${Date.now()}`,
        isSystem: true,
        content: `❌ INCORRECT ACCUSATION! ${targetSuspect.name} is INNOCENT and stamped CLEARED. [${room.strikesRemaining} Strikes Left]`,
        timestamp: new Date().toLocaleTimeString()
      });
    }
  }

  return sanitizeRoomState(room);
};
