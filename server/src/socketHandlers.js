/**
 * socketHandlers.js — Real-Time PickMe Interrogation Engine
 * Handles: Room join/leave, live chat broadcast, presence tracking,
 * bot reply orchestration, pick execution, game state sync
 */

import { v4 as uuidv4 } from 'uuid';
import {
  createRoom,
  joinRoom,
  joinRoomSlot,
  startGameSession,
  getRoom,
  postRoomMessage,
  executeRoomPick,
  advanceNextRound,
  sanitizeRoomState
} from './services/gameEngine.js';
import { PERSONALITIES } from './data/namesAndPersonas.js';

// Tracks who is in which room: Map<roomId, Map<socketId, presenceObj>>
const roomPresence = new Map();

// Maps socket -> { roomId, player }
const socketRoomMap = new Map();

// Bot cross-talk pool
const CROSS_TALK = [
  "That explanation feels rehearsed — no one speaks that precisely under pressure.",
  "I reviewed the corridor logs. Someone accessed the override exactly 4 minutes before the alarm.",
  "We should focus on who had clearance for Sub-Level 3 — not everyone here did.",
  "I'm not pointing fingers, but that response time was suspiciously fast.",
  "The cadence of that statement doesn't match the stress profile. Something's off.",
  "Let me be direct: two of us are lying right now. The question is who.",
  "Interesting — the badge system shows a duplicate ping at exactly 02:14.",
  "If we're being honest, I noticed unusual activity near the comms terminal.",
];

/**
 * Get or create presence map for a room
 */
const getRoomPresence = (roomId) => {
  if (!roomPresence.has(roomId)) {
    roomPresence.set(roomId, new Map());
  }
  return roomPresence.get(roomId);
};

/**
 * Build serializable presence list from a room's presence map
 */
const buildPresenceList = (roomId) => {
  const presMap = getRoomPresence(roomId);
  return Array.from(presMap.values());
};

/**
 * Schedule staggered bot replies after a human message
 */
const scheduleBotReplies = (io, roomId, room, triggerMsg) => {
  const activeBots = room.suspects.filter(s => s.isBot && !s.isCleared);
  if (activeBots.length === 0) return;

  // Primary bot reply
  const bot1 = activeBots[Math.floor(Math.random() * activeBots.length)];
  const delay1 = Math.floor(Math.random() * 1800) + 1500; // 1.5–3.3s

  // Signal typing to room
  setTimeout(() => {
    io.to(roomId).emit('bot:typing', { name: bot1.name, avatarId: bot1.avatarId });
  }, 600);

  setTimeout(() => {
    io.to(roomId).emit('bot:typing:stop');

    const isHidden1 = bot1.id === room.hiddenOneId;
    const pickScore1 = isHidden1
      ? Math.floor(Math.random() * 20) + 72
      : Math.floor(Math.random() * 22) + 18;

    const personality1 = PERSONALITIES.find(p => p.id === bot1.personalityId) || PERSONALITIES[0];
    const speech1 = personality1.speechSamples[Math.floor(Math.random() * personality1.speechSamples.length)];

    const botMsg1 = {
      id: `msg_bot_${Date.now()}_${uuidv4().slice(0, 6)}`,
      senderId: bot1.id,
      senderName: bot1.name,
      avatarId: bot1.avatarId,
      personalityIcon: bot1.personalityIcon || personality1.icon,
      isUser: false,
      isBot: true,
      content: speech1,
      timestamp: new Date().toLocaleTimeString(),
      responseTimeSec: (delay1 / 1000).toFixed(1),
      pickScore: pickScore1,
      broadcastTo: `${room.suspects.length} Operatives`
    };

    // Update suspect's pick score in engine and broadcast the message
    try {
      postRoomMessage(roomId, {
        senderId: bot1.id,
        senderName: bot1.name,
        avatarId: bot1.avatarId,
        content: speech1,
        isBot: true,
        pickScore: pickScore1,
        _skipBotReply: true // Prevent recursive bot replies
      });
    } catch (_) { /* ignore */ }

    io.to(roomId).emit('chat:message', botMsg1);

    // Secondary cross-talk (65% chance if more bots available)
    const remainingBots = activeBots.filter(b => b.id !== bot1.id);
    if (remainingBots.length > 0 && Math.random() > 0.35) {
      const bot2 = remainingBots[Math.floor(Math.random() * remainingBots.length)];
      const delay2 = Math.floor(Math.random() * 1600) + 2000; // 2–3.6s

      setTimeout(() => {
        io.to(roomId).emit('bot:typing', { name: bot2.name, avatarId: bot2.avatarId });
      }, 400);

      setTimeout(() => {
        io.to(roomId).emit('bot:typing:stop');

        const isHidden2 = bot2.id === room.hiddenOneId;
        const pickScore2 = isHidden2
          ? Math.floor(Math.random() * 20) + 70
          : Math.floor(Math.random() * 22) + 20;

        const crossTalkText = CROSS_TALK[Math.floor(Math.random() * CROSS_TALK.length)];

        const botMsg2 = {
          id: `msg_bot_x_${Date.now()}_${uuidv4().slice(0, 6)}`,
          senderId: bot2.id,
          senderName: bot2.name,
          avatarId: bot2.avatarId,
          personalityIcon: bot2.personalityIcon || '🧠',
          isUser: false,
          isBot: true,
          content: crossTalkText,
          timestamp: new Date().toLocaleTimeString(),
          responseTimeSec: (delay2 / 1000).toFixed(1),
          pickScore: pickScore2,
          broadcastTo: `${room.suspects.length} Operatives`
        };

        io.to(roomId).emit('chat:message', botMsg2);
      }, delay2);
    }
  }, delay1);
};

/**
 * Register all Socket.IO event handlers
 */
export const registerSocketHandlers = (io) => {
  io.on('connection', (socket) => {
    console.log(`[Socket] ✅ Connected: ${socket.id}`);

    // ─────────────────────────────────────────────
    // EVENT: room:create
    // Payload: room config object
    // ─────────────────────────────────────────────
    socket.on('room:create', (config) => {
      try {
        const pId = config.hostId || `player_${socket.id.slice(0, 6)}`;
        const room = createRoom({
          ...config,
          roomId: config.roomId,
          hostId: pId
        });

        // Host auto-joins their own room
        socket.join(room.id);

        const hostPresence = {
          socketId: socket.id,
          playerId: pId,
          name: config.hostName || 'Lead Inquisitor',
          avatarId: config.hostAvatarId || 'avatar_noir_fedora',
          title: config.hostTitle || 'Lead Inquisitor',
          isBot: false,
          isHost: true,
          status: 'ONLINE',
          joinedAt: Date.now()
        };

        socketRoomMap.set(socket.id, { roomId: room.id, player: hostPresence });
        getRoomPresence(room.id).set(socket.id, hostPresence);

        console.log(`[Socket] 🏠 Room ${room.id} created by ${hostPresence.name} (${pId}) in status ${room.status}`);

        socket.emit('room:created', room);
        socket.emit('room:state', room);
        io.to(room.id).emit('presence:update', buildPresenceList(room.id));

      } catch (err) {
        console.error('[Socket] room:create error:', err.message);
        socket.emit('error', { message: err.message });
      }
    });

    // ─────────────────────────────────────────────
    // EVENT: room:join
    // Payload: { roomId, passcode, player: { id, name, avatarId, title } }
    // ─────────────────────────────────────────────
    socket.on('room:join', ({ roomId, passcode, player }) => {
      try {
        const pId = player?.id || `player_${socket.id.slice(0, 6)}`;
        const { room: updatedRoom, suspect: assignedSuspect } = joinRoomSlot(roomId, {
          id: pId,
          name: player?.name,
          title: player?.title,
          avatarId: player?.avatarId,
          passcode
        });

        // If socket was previously registered in another room, leave it cleanly
        const prev = socketRoomMap.get(socket.id);
        if (prev?.roomId && prev.roomId !== updatedRoom.id) {
          socket.leave(prev.roomId);
          const prevPres = getRoomPresence(prev.roomId);
          prevPres.delete(socket.id);
          io.to(prev.roomId).emit('presence:update', buildPresenceList(prev.roomId));
        }

        // Join the Socket.IO room channel using canonical room ID
        socket.join(updatedRoom.id);

        // Register in socketRoomMap
        const presenceEntry = {
          socketId: socket.id,
          playerId: pId,
          name: assignedSuspect.name,
          avatarId: assignedSuspect.avatarId,
          title: assignedSuspect.title,
          isBot: false,
          isHost: false,
          status: 'ONLINE',
          joinedAt: Date.now()
        };

        socketRoomMap.set(socket.id, { roomId: updatedRoom.id, player: presenceEntry });
        getRoomPresence(updatedRoom.id).set(socket.id, presenceEntry);

        console.log(`[Socket] 🚪 ${presenceEntry.name} (${pId}) joined room ${updatedRoom.id} as operative slot`);

        // Send confirmation to the joining player
        socket.emit('room:joined', { room: updatedRoom, assignedSuspect });

        // Broadcast updated room state & presence to EVERYONE in the room (including host)
        io.to(updatedRoom.id).emit('room:state', updatedRoom);
        io.to(updatedRoom.id).emit('presence:update', buildPresenceList(updatedRoom.id));

        // Announce arrival to others in chat
        io.to(updatedRoom.id).emit('chat:message', {
          id: `msg_sys_join_${Date.now()}`,
          isSystem: true,
          content: `📡 Operative ${presenceEntry.name} has linked to tactical frequency.`,
          timestamp: new Date().toLocaleTimeString()
        });

      } catch (err) {
        console.error('[Socket] room:join error:', err.message);
        socket.emit('error', { message: err.message });
      }
    });

    // ─────────────────────────────────────────────
    // EVENT: game:start (Host launches interrogation chamber from LOBBY)
    // Payload: { roomId }
    // ─────────────────────────────────────────────
    socket.on('game:start', ({ roomId }) => {
      try {
        const room = startGameSession(roomId);
        console.log(`[Socket] 🚀 Room ${roomId} dispatched by host! Broadcasting to all operatives.`);
        io.to(roomId).emit('game:started', room);
        io.to(roomId).emit('room:state', room);
      } catch (err) {
        console.error('[Socket] game:start error:', err.message);
        socket.emit('error', { message: err.message });
      }
    });

    // ─────────────────────────────────────────────
    // EVENT: chat:send
    // Payload: { roomId, message: { content, senderId, senderName, avatarId, personalityIcon } }
    // ─────────────────────────────────────────────
    socket.on('chat:send', ({ roomId, message }) => {
      try {
        const room = getRoom(roomId);
        if (!room) {
          socket.emit('error', { message: 'Room not found.' });
          return;
        }

        if (room.status !== 'IN_PROGRESS') {
          socket.emit('error', { message: 'Game is not in progress.' });
          return;
        }

        // Word count validation
        const wordCount = message.content?.trim().split(/\s+/).length || 0;
        if (wordCount < room.minWords) {
          socket.emit('chat:word_count_error', {
            required: room.minWords,
            actual: wordCount,
            message: `Statement too short. Needs at least ${room.minWords} words.`
          });
          return;
        }

        const pickScore = Math.floor(Math.random() * 18) + 8;
        const entry = socketRoomMap.get(socket.id);
        const pId = message.senderId || entry?.player?.playerId || `player_${socket.id.slice(0, 6)}`;
        const sName = message.senderName || entry?.player?.name || 'Agent';
        const aId = message.avatarId || entry?.player?.avatarId || 'avatar_tactical_agent';

        const fullMsg = {
          id: `msg_${Date.now()}_${uuidv4().slice(0, 6)}`,
          senderId: pId,
          senderName: sName,
          avatarId: aId,
          personalityIcon: message.personalityIcon || '🛡️',
          isUser: true,
          isBot: false,
          content: message.content,
          timestamp: new Date().toLocaleTimeString(),
          responseTimeSec: ((Date.now() % 2000 + 1000) / 1000).toFixed(1),
          pickScore,
          broadcastTo: `${room.suspects.length} Operatives`
        };

        // Broadcast to ALL clients in the room (including sender)
        io.to(roomId).emit('chat:message', fullMsg);

        console.log(`[Socket] 💬 ${fullMsg.senderName}: "${fullMsg.content.slice(0, 40)}..." → room ${roomId}`);

        // Schedule bot replies (only if AI mode)
        if (room.mode !== 'ALL_HUMAN') {
          const freshRoom = getRoom(roomId);
          if (freshRoom) scheduleBotReplies(io, roomId, freshRoom, fullMsg);
        }

      } catch (err) {
        console.error('[Socket] chat:send error:', err.message);
        socket.emit('error', { message: err.message });
      }
    });

    // ─────────────────────────────────────────────
    // EVENT: game:pick
    // Payload: { roomId, suspectId }
    // ─────────────────────────────────────────────
    socket.on('game:pick', ({ roomId, suspectId }) => {
      try {
        const updatedRoom = executeRoomPick(roomId, { suspectId });
        if (!updatedRoom) {
          socket.emit('error', { message: 'Pick failed — room not found or game not in progress.' });
          return;
        }

        // Calculate efficiency score on victory
        let efficiencyScore;
        if (updatedRoom.status === 'VICTORY') {
          const diff = updatedRoom.difficulty || 'MEDIUM';
          const basePoints = diff === 'HARD' ? 5000 : diff === 'MEDIUM' ? 3500 : 2000;
          efficiencyScore = Math.max(0,
            basePoints
            - (updatedRoom.messages.length * 15)
            + (updatedRoom.strikesRemaining * 300)
          );
        }

        // Broadcast updated game state to all in room
        io.to(roomId).emit('room:state', updatedRoom);
        io.to(roomId).emit('game:pick:result', {
          suspectId,
          status: updatedRoom.status,
          strikesRemaining: updatedRoom.strikesRemaining,
          messages: updatedRoom.messages,
          efficiencyScore, // BUG-007 FIX
          hiddenOneId: updatedRoom.status !== 'IN_PROGRESS' ? updatedRoom.hiddenOneId : undefined
        });

        console.log(`[Socket] ⚡ Pick in ${roomId}: suspect=${suspectId}, result=${updatedRoom.status}${efficiencyScore ? `, score=${efficiencyScore}` : ''}`);

      } catch (err) {
        console.error('[Socket] game:pick error:', err.message);
        socket.emit('error', { message: err.message });
      }
    });

    // ─────────────────────────────────────────────
    // EVENT: game:advance_round
    // Payload: { roomId }
    // ─────────────────────────────────────────────
    socket.on('game:advance_round', ({ roomId }) => {
      try {
        const updatedRoom = advanceNextRound(roomId);
        if (!updatedRoom) return;

        io.to(roomId).emit('room:state', updatedRoom);
        io.to(roomId).emit('game:round_advanced', {
          round: updatedRoom.currentRound,
          timeLeft: updatedRoom.timeLeft,
          minWords: updatedRoom.minWords,
          activeQuestion: updatedRoom.activeQuestion,
          messages: updatedRoom.messages
        });

        console.log(`[Socket] 🔁 Round advanced in ${roomId} → Round ${updatedRoom.currentRound}`);

      } catch (err) {
        console.error('[Socket] game:advance_round error:', err.message);
      }
    });

    // ─────────────────────────────────────────────
    // EVENT: presence:ping (heartbeat)
    // ─────────────────────────────────────────────
    socket.on('presence:ping', ({ roomId }) => {
      const entry = socketRoomMap.get(socket.id);
      if (entry && entry.roomId === roomId) {
        const presMap = getRoomPresence(roomId);
        const p = presMap.get(socket.id);
        if (p) {
          p.lastPing = Date.now();
          p.status = 'ONLINE';
          presMap.set(socket.id, p);
        }
        // Reflect updated presence to room
        io.to(roomId).emit('presence:update', buildPresenceList(roomId));
      }
    });

    // ─────────────────────────────────────────────
    // EVENT: disconnect
    // ─────────────────────────────────────────────
    socket.on('disconnect', () => {
      const entry = socketRoomMap.get(socket.id);
      if (entry) {
        const { roomId, player } = entry;
        getRoomPresence(roomId).delete(socket.id);
        socketRoomMap.delete(socket.id);

        console.log(`[Socket] ❌ ${player?.name || socket.id} disconnected from room ${roomId}`);

        // Notify remaining players
        io.to(roomId).emit('presence:update', buildPresenceList(roomId));
        io.to(roomId).emit('chat:message', {
          id: `msg_sys_leave_${Date.now()}`,
          isSystem: true,
          content: `📴 ${player?.name || 'An agent'} has left the chamber.`,
          timestamp: new Date().toLocaleTimeString()
        });
      }

      console.log(`[Socket] ❌ Disconnected: ${socket.id}`);
    });
  });
};
