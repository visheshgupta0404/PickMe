/**
 * socketHandlers.js — Real-Time PickMe Interrogation Engine
 * Handles: Room join/leave, live chat broadcast, presence tracking,
 * bot reply orchestration, pick execution, game state sync
 */

import { v4 as uuidv4 } from 'uuid';
import {
  createRoom,
  joinRoomSlot,
  startGameSession,
  getRoom,
  postRoomMessage,
  executeRoomPick,
  advanceNextRound,
  transferRoomHost,
  sanitizeRoomState,
  RoomStatus,
} from './services/gameEngine.js';

import { PERSONALITIES } from './data/namesAndPersonas.js';
import { generateBotResponse } from './services/botActorService.js';
import { evaluateMessageSuspicion } from './services/mlClient.js';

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
 * Schedule staggered bot replies after a human message using Actor AI and Detective ML
 */
const scheduleBotReplies = (io, roomId, room, triggerMsg) => {
  const activeBots = room.suspects.filter(s => s.isBot && !s.isCleared);
  if (activeBots.length === 0) return;

  // Primary bot reply using Actor AI Contextual Generator (priority to @mentioned suspects)
  let bot1 = null;
  const triggerLower = (triggerMsg?.content || '').toLowerCase();
  for (const b of activeBots) {
    if (triggerLower.includes(`@${b.name.toLowerCase()}`) || triggerLower.includes(b.name.toLowerCase())) {
      bot1 = b;
      break;
    }
  }
  if (!bot1) {
    bot1 = activeBots[Math.floor(Math.random() * activeBots.length)];
  }
  const isHidden1 = bot1.id === room.hiddenOneId;

  const botResp1 = generateBotResponse({
    botId: bot1.id,
    botName: bot1.name,
    personalityId: bot1.personalityId,
    isTheHiddenOne: isHidden1,
    activeQuestion: room.activeQuestion,
    recentMessages: room.messages
  });

  // Signal typing to room
  setTimeout(() => {
    io.to(roomId).emit('bot:typing', { name: bot1.name, avatarId: bot1.avatarId });
  }, 400);

  setTimeout(async () => {
    io.to(roomId).emit('bot:typing:stop');

    // Run statement through Detective ML Model
    const mlEval1 = await evaluateMessageSuspicion({
      message: botResp1.content,
      senderId: bot1.id,
      senderName: bot1.name,
      responseTimeSec: botResp1.responseTimeSec,
      isBot: true,
      topicTier: room.currentRound || 1,
      questionText: room.activeQuestion?.text
    });

    const botMsg1 = {
      id: `msg_bot_${Date.now()}_${uuidv4().slice(0, 6)}`,
      senderId: bot1.id,
      senderName: bot1.name,
      avatarId: bot1.avatarId,
      personalityIcon: bot1.personalityIcon || botResp1.personalityIcon,
      isUser: false,
      isBot: true,
      content: botResp1.content,
      timestamp: new Date().toLocaleTimeString(),
      responseTimeSec: botResp1.responseTimeSec,
      pickScore: mlEval1.suspicionScore,
      flagReasons: mlEval1.flagReasons,
      features: mlEval1.features,
      broadcastTo: `${room.suspects.length} Operatives`
    };

    // Update suspect's pick score in engine
    try {
      postRoomMessage(roomId, {
        senderId: bot1.id,
        senderName: bot1.name,
        avatarId: bot1.avatarId,
        content: botResp1.content,
        isBot: true,
        pickScore: mlEval1.suspicionScore,
        _skipBotReply: true,
        messageId: botMsg1.id,
        timestamp: botMsg1.timestamp,
        responseTimeSec: botMsg1.responseTimeSec,
        personalityIcon: botMsg1.personalityIcon,
        flagReasons: botMsg1.flagReasons,
        features: botMsg1.features,
      });
    } catch (_) { /* ignore */ }

    io.to(roomId).emit('chat:message', botMsg1);

    // Sync updated room state to room
    const freshRoom1 = getRoom(roomId);
    if (freshRoom1) io.to(roomId).emit('room:state', freshRoom1);

    // Secondary cross-talk (65% chance if more bots available)
    const remainingBots = activeBots.filter(b => b.id !== bot1.id);
    if (remainingBots.length > 0 && Math.random() > 0.35) {
      const bot2 = remainingBots[Math.floor(Math.random() * remainingBots.length)];
      const isHidden2 = bot2.id === room.hiddenOneId;

      const botResp2 = generateBotResponse({
        botId: bot2.id,
        botName: bot2.name,
        personalityId: bot2.personalityId,
        isTheHiddenOne: isHidden2,
        activeQuestion: room.activeQuestion,
        recentMessages: room.messages
      });

      setTimeout(() => {
        io.to(roomId).emit('bot:typing', { name: bot2.name, avatarId: bot2.avatarId });
      }, 500);

      setTimeout(async () => {
        io.to(roomId).emit('bot:typing:stop');

        const mlEval2 = await evaluateMessageSuspicion({
          message: botResp2.content,
          senderId: bot2.id,
          senderName: bot2.name,
          responseTimeSec: botResp2.responseTimeSec,
          isBot: true,
          topicTier: room.currentRound || 1,
          questionText: room.activeQuestion?.text
        });

        const botMsg2 = {
          id: `msg_bot_x_${Date.now()}_${uuidv4().slice(0, 6)}`,
          senderId: bot2.id,
          senderName: bot2.name,
          avatarId: bot2.avatarId,
          personalityIcon: bot2.personalityIcon || botResp2.personalityIcon,
          isUser: false,
          isBot: true,
          content: botResp2.content,
          timestamp: new Date().toLocaleTimeString(),
          responseTimeSec: botResp2.responseTimeSec,
          pickScore: mlEval2.suspicionScore,
          flagReasons: mlEval2.flagReasons,
          features: mlEval2.features,
          broadcastTo: `${room.suspects.length} Operatives`
        };

        try {
          postRoomMessage(roomId, {
            senderId: bot2.id,
            senderName: bot2.name,
            avatarId: bot2.avatarId,
            content: botResp2.content,
            isBot: true,
            pickScore: mlEval2.suspicionScore,
            _skipBotReply: true,
            messageId: botMsg2.id,
            timestamp: botMsg2.timestamp,
            responseTimeSec: botMsg2.responseTimeSec,
            personalityIcon: botMsg2.personalityIcon,
            flagReasons: botMsg2.flagReasons,
            features: botMsg2.features,
          });
        } catch (_) { /* ignore */ }

        io.to(roomId).emit('chat:message', botMsg2);

        const freshRoom2 = getRoom(roomId);
        if (freshRoom2) io.to(roomId).emit('room:state', freshRoom2);
      }, botResp2.delayMs + 700);
    }
  }, botResp1.delayMs);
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

        // joinRoomSlot already persisted its system notice in room.messages;
        // room:state above delivers that one canonical event to every client.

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
        const room = getRoom(roomId);
        const entry = socketRoomMap.get(socket.id);
        if (!room || !entry || entry.roomId !== room.id) {
          socket.emit('error', { message: 'Join this room before starting the game.' });
          return;
        }
        if (entry.player.playerId !== room.hostPlayerId) {
          socket.emit('error', { message: 'Only the room host can start the game.' });
          return;
        }
        const startedRoom = startGameSession(roomId);
        console.log(`[Socket] 🚀 Room ${roomId} dispatched by host! Broadcasting to all operatives.`);
        io.to(roomId).emit('game:started', startedRoom);
        io.to(roomId).emit('room:state', startedRoom);
      } catch (err) {
        console.error('[Socket] game:start error:', err.message);
        socket.emit('error', { message: err.message });
      }
    });

    // ─────────────────────────────────────────────
    // EVENT: chat:send
    // Payload: { roomId, message: { content, senderId, senderName, avatarId, personalityIcon } }
    // ─────────────────────────────────────────────
    socket.on('chat:send', async ({ roomId, message }) => {
      try {
        const room = getRoom(roomId);
        if (!room) {
          socket.emit('error', { message: 'Room not found.' });
          return;
        }

        if (room.status !== RoomStatus.LOBBY && room.status !== RoomStatus.IN_PROGRESS) {
          socket.emit('error', { message: 'This room is closed for chat.' });
          return;
        }

        // Validate non-empty message
        const trimmedContent = message.content?.trim() || '';
        if (!trimmedContent) {
          return;
        }

        const entry = socketRoomMap.get(socket.id);
        if (!entry || entry.roomId !== room.id) {
          socket.emit('error', { message: 'Join this room before sending messages.' });
          return;
        }
        // Identity is bound to the socket at room join; never trust a client
        // supplied sender ID, name, or avatar for room chat.
        const pId = entry.player.playerId;
        const sName = entry.player.name || 'Agent';
        const aId = entry.player.avatarId || 'avatar_tactical_agent';
        const respTime = message.responseTimeSec || 2.4;

        // Run human statement through Detective ML Model
        const mlEval = await evaluateMessageSuspicion({
          message: message.content,
          senderId: pId,
          senderName: sName,
          responseTimeSec: respTime,
          isBot: false,
          topicTier: room.currentRound || 1,
          questionText: room.activeQuestion?.text
        });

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
          responseTimeSec: String(respTime),
          pickScore: mlEval.suspicionScore,
          flagReasons: mlEval.flagReasons,
          features: mlEval.features,
          broadcastTo: `${room.suspects.length} Operatives`
        };

        // Persist the same object and ID that is broadcast to every client.
        try {
          postRoomMessage(roomId, {
            senderId: pId,
            senderName: sName,
            avatarId: aId,
            content: message.content,
            isBot: false,
            pickScore: mlEval.suspicionScore,
            _skipBotReply: true,
            messageId: fullMsg.id,
            timestamp: fullMsg.timestamp,
            responseTimeSec: fullMsg.responseTimeSec,
            personalityIcon: fullMsg.personalityIcon,
            flagReasons: fullMsg.flagReasons,
            features: fullMsg.features,
          });
        } catch (_) { /* ignore */ }

        // Broadcast to ALL clients in the room (including sender)
        io.to(roomId).emit('chat:message', fullMsg);

        console.log(`[Socket] 💬 ${fullMsg.senderName}: "${fullMsg.content.slice(0, 40)}..." [ML Score: ${mlEval.suspicionScore}%]`);

        // Schedule contextual bot replies (only if AI mode)
        if (room.status === RoomStatus.IN_PROGRESS && room.mode !== 'ALL_HUMAN') {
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
        const room = getRoom(roomId);
        const entry = socketRoomMap.get(socket.id);
        if (!room || !entry || entry.roomId !== room.id) {
          socket.emit('error', { message: 'Join this room before making an accusation.' });
          return;
        }
        const updatedRoom = executeRoomPick(roomId, { suspectId });
        if (!updatedRoom) {
          socket.emit('error', { message: 'Pick failed — room not found or game not in progress.' });
          return;
        }

        // Broadcast updated game state to all in room
        io.to(roomId).emit('room:state', updatedRoom);
        io.to(roomId).emit('game:pick:result', {
          suspectId,
          status: updatedRoom.status,
          strikesRemaining: updatedRoom.strikesRemaining,
          messages: updatedRoom.messages,
          efficiencyScore: updatedRoom.efficiencyScore, // already calculated by engine
          pickHistory: updatedRoom.pickHistory,
          lastAccusedSuspect: updatedRoom.lastAccusedSuspect,
          hiddenOneId: updatedRoom.status !== RoomStatus.IN_PROGRESS ? updatedRoom.hiddenOneId : undefined
        });

        console.log(`[Socket] ⚡ Pick in ${roomId}: suspect=${suspectId}, result=${updatedRoom.status}${updatedRoom.efficiencyScore ? `, score=${updatedRoom.efficiencyScore}` : ''}`);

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
        const room = getRoom(roomId);
        const entry = socketRoomMap.get(socket.id);
        if (!room || !entry || entry.roomId !== room.id || entry.player.playerId !== room.hostPlayerId) {
          socket.emit('error', { message: 'Only the room host can advance the cycle.' });
          return;
        }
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

        // Promote the next connected human if the host leaves. Bots are never
        // elected because only human sockets appear in roomPresence.
        if (player?.isHost) {
          const nextHost = buildPresenceList(roomId)[0];
          if (nextHost?.playerId) {
            const updatedRoom = transferRoomHost(roomId, nextHost.playerId);
            if (updatedRoom) io.to(roomId).emit('room:state', updatedRoom);
          }
        }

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
