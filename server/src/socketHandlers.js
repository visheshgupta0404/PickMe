import { flushRoomStore, persistenceHealthy } from './services/roomStore.js';
import { randomUUID } from 'node:crypto';
import {
  createRoom, joinRoomSlot, startGameSession, getRoom, findActiveRoom,
  postRoomMessage, executeRoomPick, advanceNextRound, transferRoomHost,
  getActiveRooms, expireRooms, releaseLobbySeat, RoomStatus, persistRooms,
} from './services/gameEngine.js';
import { issueSession, authorizeSession, revokeSession } from './services/sessionService.js';
import { validateConfig, text } from './services/validation.js';
import { generateActorResponse, actorConfigured } from './services/botActorService.js';
import { evaluateMessageSuspicion } from './services/mlClient.js';

export const registerSocketHandlers = (io) => {
  const memberships = new Map();
  const busyBots = new Set();
  const jobs = new Set();
  const ipLimits = new Map();
  const typing = new Map();
  const broadcastTyping = roomId => io.to(roomId).emit('chat:typing:update', {
    roomId, players: [...typing.values()].filter(p => p.roomId === roomId)
      .map(({ playerId, name, avatarId }) => ({ playerId, name, avatarId })),
  });
  const stopTyping = socketId => {
    const previous = typing.get(socketId);
    if (previous) { typing.delete(socketId); broadcastTyping(previous.roomId); }
  };
  const presence = roomId => [...memberships].filter(([, e]) => e.roomId === roomId).map(([socketId, e]) => {
    const room = getRoom(roomId);
    return { socketId, playerId: e.playerId, name: e.name, avatarId: e.avatarId,
      isHost: room?.hostPlayerId === e.playerId, isBot: false, status: 'ONLINE' };
  });
  const broadcast = roomId => {
    const room = getRoom(roomId);
    if (room) io.to(room.id).emit('room:state', room);
    io.to(roomId).emit('presence:update', presence(roomId));
  };
  const detach = (socket, revoke = false) => {
    const e = memberships.get(socket.id);
    if (!e) return;
    stopTyping(socket.id);
    memberships.delete(socket.id);
    socket.leave(e.roomId);
    if (revoke) revokeSession(e.roomId, e.token);
    const room = getRoom(e.roomId);
    if (room?.hostPlayerId === e.playerId) {
      const next = presence(e.roomId)[0];
      if (next) transferRoomHost(e.roomId, next.playerId);
    }
    if (revoke) releaseLobbySeat(e.roomId, e.playerId);
    broadcast(e.roomId);
  };
  const attach = (socket, room, player, token) => {
    const previous = memberships.get(socket.id);
    if (previous && (previous.roomId !== room.id || previous.playerId !== player.id)) detach(socket);
    // A resumed credential replaces an older connection, never duplicates a seat.
    for (const [id, e] of memberships) if (id !== socket.id && e.roomId === room.id && e.playerId === player.id) {
      stopTyping(id);
      memberships.delete(id);
      io.sockets.sockets.get(id)?.disconnect(true);
    }
    memberships.set(socket.id, { roomId: room.id, playerId: player.id, token,
      name: player.name, avatarId: player.avatarId, busy: false });
    socket.join(room.id);
    broadcastTyping(room.id);
    if (!presence(room.id).some(p => p.playerId === getRoom(room.id)?.hostPlayerId)) transferRoomHost(room.id, player.id);
  };
  const member = (socket, roomId, host = false) => {
    const e = memberships.get(socket.id);
    const room = getRoom(roomId);
    if (!room || !e || e.roomId !== room.id) throw new Error('Join this room first.');
    authorizeSession(room.id, e.token);
    if (host && room.hostPlayerId !== e.playerId) throw new Error('Only the room host can perform this action.');
    return { e, room };
  };
  const defer = (fn, ms) => {
    const timer = setTimeout(() => { jobs.delete(timer); fn(); }, ms);
    jobs.add(timer);
  };
  const scheduleBot = async (roomId, trigger) => {
    const key = roomId;
    if (busyBots.has(key)) return; // at most one generation pipeline per room
    const room = findActiveRoom(roomId);
    if (room?.status !== RoomStatus.IN_PROGRESS || presence(roomId).length === 0) return;
    const bots = room.suspects.filter(s => s.isBot && !s.isCleared);
    const lower = trigger.content.toLowerCase();
    const bot = bots.find(b => lower.includes(b.name.toLowerCase())) || bots[Math.floor(Math.random() * bots.length)];
    if (!bot) return;
    busyBots.add(key);
    const round = room.currentRound;
    const valid = () => {
      const current = findActiveRoom(roomId);
      return current === room && current.status === RoomStatus.IN_PROGRESS && current.currentRound === round &&
        current.suspects.some(s => s.id === bot.id && !s.isCleared) && presence(roomId).length > 0;
    };
    try {
      io.to(roomId).emit('bot:typing', { name: bot.name, avatarId: bot.avatarId });
      const response = await generateActorResponse({
        roomId: room.id, botId: bot.id, botName: bot.name, personalityId: bot.personalityId,
        isTheHiddenOne: bot.id === room.hiddenOneId,
        activeQuestion: { ...room.activeQuestion, text: trigger.content }, recentMessages: room.messages, participants: room.suspects,
      });
      io.to(roomId).emit('actor:status', { available: true });
      if (!valid()) { busyBots.delete(key); io.to(roomId).emit('bot:typing:stop'); return; }
      defer(async () => {
        try {
          if (!valid()) return;
          const result = await evaluateMessageSuspicion({ message: response.content,
            responseTimeSec: response.responseTimeSec, senderId: bot.id, senderName: bot.name });
          if (!valid()) return;
          const id = randomUUID();
          const updated = postRoomMessage(roomId, {
            senderId: bot.id, senderName: bot.name, avatarId: bot.avatarId, isBot: true,
            content: response.content, responseTimeSec: response.responseTimeSec,
            pickScore: result.suspicionScore, messageId: id, _skipBotReply: true,
            flagReasons: result.flagReasons, features: result.features,
            scoreSource: result.source, actorSource: response.source,
          });
          await flushRoomStore();
          if (updated) { io.to(roomId).emit('chat:message', updated.messages.find(m => m.id === id)); broadcast(roomId); }
        } catch (error) {
          console.error('Bot reply failed:', error.message);
        } finally { busyBots.delete(key); io.to(roomId).emit('bot:typing:stop'); }
      }, response.delayMs);
    } catch (error) {
      busyBots.delete(key);
      io.to(roomId).emit('bot:typing:stop');
      io.to(roomId).emit('actor:status', { available: false, message: 'AI dialogue is temporarily unavailable or its free-tier limit was reached. Human chat remains available.' });
      console.error('Actor failed:', error.message);
    }
  };

  // Server owns the round clock, including when the host is disconnected.
  const clock = setInterval(() => {
    try {
      expireRooms();
      for (const [id, entry] of typing) {
        const room = getRoom(entry.roomId);
        if (entry.until <= Date.now() || !room || ![RoomStatus.LOBBY, RoomStatus.IN_PROGRESS].includes(room.status)) stopTyping(id);
      }
      for (const room of getActiveRooms()) {
        if (room.status === RoomStatus.IN_PROGRESS && room.roundEndsAt <= Date.now()) {
          advanceNextRound(room.id);
          broadcast(room.id);
        }
      }
      for (const [ip, limit] of ipLimits) if (Date.now() - limit.at > 60000) ipLimits.delete(ip);
    } catch (error) { console.error('Room clock failed:', error.message); }
  }, 1000);
  clock.unref();

  io.on('connection', socket => {
    const counters = new Map();
    const limit = (event, maximum, windowMs) => {
      const now = Date.now();
      let c = counters.get(event);
      if (!c || now - c.at >= windowMs) c = { at: now, count: 0 };
      counters.set(event, c);
      if (++c.count > maximum) throw new Error('Too many requests. Please wait.');
      if (event === 'room:create' || event === 'room:join' || event === 'room:resume') {
        const ip = socket.handshake.address;
        let shared = ipLimits.get(ip);
        if (!shared || now - shared.at > 60000) shared = { at: now, count: 0 };
        ipLimits.set(ip, shared);
        if (++shared.count > 60) throw new Error('Too many room attempts. Please wait.');
      }
    };
    const handle = (event, fn, max = 20, windowMs = 10000) => socket.on(event, async (payload, ack) => {
      try {
        if (!persistenceHealthy()) throw new Error('Room storage is unavailable.');
        limit(event, max, windowMs);
        if (!payload || typeof payload !== 'object' || Array.isArray(payload)) throw new Error('Invalid request.');
        const result = await fn(payload);
        await flushRoomStore();
        if (typeof ack === 'function') ack({ success: true, ...result });
      } catch (error) {
        const message = error.message || 'Request failed.';
        socket.emit('error', { message, action: event });
        if (typeof ack === 'function') ack({ success: false, error: message });
      }
    });
    handle('room:create', config => {
      const validated = validateConfig(config);
      const playerId = `player_${randomUUID()}`;
      const room = createRoom({ ...validated, hostId: playerId });
      const token = issueSession(room.id, playerId);
      const player = room.suspects.find(s => s.id === playerId);
      attach(socket, room, player, token);
      socket.emit('room:created', { ...room, sessionToken: token, playerId }); // private response
      broadcast(room.id);
      return { room, sessionToken: token, playerId };
    }, 5, 60000);
    handle('room:join', ({ roomId, passcode, player = {} }) => {
      const playerId = `player_${randomUUID()}`;
      const { room, suspect } = joinRoomSlot(text(roomId, 'Room code', 40), {
        id: playerId, name: text(player.name, 'Name', 40, 'Investigator'),
        title: text(player.title, 'Title', 60, 'Investigator'),
        avatarId: text(player.avatarId, 'Avatar', 60, 'avatar_noir_fedora'),
        passcode: text(passcode, 'Passcode', 64),
      });
      const token = issueSession(room.id, playerId);
      attach(socket, room, suspect, token);
      socket.emit('room:joined', { room, assignedSuspect: suspect, sessionToken: token, playerId });
      broadcast(room.id);
      return { room, sessionToken: token, playerId };
    }, 10, 60000);
    handle('room:resume', ({ roomId, sessionToken }) => {
      const { room, player } = authorizeSession(text(roomId, 'Room code', 40), sessionToken);
      attach(socket, room, player, sessionToken);
      broadcast(room.id);
      return { room: getRoom(room.id), playerId: player.id, sessionToken };
    });
    handle('room:leave', () => { detach(socket, true); return {}; });
    handle('game:start', ({ roomId }) => {
      member(socket, roomId, true);
      if (process.env.ACTOR_REQUIRE_LLM === 'true' && !actorConfigured()) throw new Error('Live dialogue must be configured before starting a public match.');
      const room = startGameSession(roomId);
      io.to(room.id).emit('game:started', room);
      broadcast(room.id);
      return { room };
    });
    handle('game:advance_round', ({ roomId }) => {
      const { room } = member(socket, roomId, true);
      if (room.timeLeft > 0) throw new Error('The server advances rounds when the timer expires.');
      const updated = advanceNextRound(room.id);
      broadcast(room.id);
      return { room: updated };
    });
    handle('game:pick', ({ roomId, suspectId }) => {
      member(socket, roomId);
      const room = executeRoomPick(roomId, { suspectId: text(suspectId, 'Suspect', 80) });
      if (!room) throw new Error('This match is not active.');
      io.to(room.id).emit('bot:typing:stop');
      broadcast(room.id);
      io.to(room.id).emit('game:pick:result', room);
      return { room };
    }, 2, 1000);
    handle('chat:typing', ({ roomId, active }) => {
      const { e, room } = member(socket, roomId);
      if (typeof active !== 'boolean') throw new Error('Invalid typing state.');
      if (!active || ![RoomStatus.LOBBY, RoomStatus.IN_PROGRESS].includes(room.status)) stopTyping(socket.id);
      else {
        const wasTyping = typing.has(socket.id);
        typing.set(socket.id, { roomId: room.id, playerId: e.playerId, name: e.name, avatarId: e.avatarId, until: Date.now() + 3500 });
        if (!wasTyping) broadcastTyping(room.id);
      }
      return {};
    }, 30, 10000);
    handle('chat:report', ({ roomId, playerId, reason }) => {
      const { e, room } = member(socket, roomId);
      if (!room.suspects.some(s => s.id === playerId) || playerId === e.playerId) throw new Error('Select another participant.');
      if (!['HARASSMENT', 'SPAM', 'INAPPROPRIATE', 'OTHER'].includes(reason)) throw new Error('Select a report reason.');
      const storedRoom = findActiveRoom(room.id);
      storedRoom.reports ||= [];
      storedRoom.reports.push({ id: randomUUID(), reporterId: e.playerId, playerId, reason, at: Date.now() });
      storedRoom.reports = storedRoom.reports.slice(-50);
      persistRooms();
      return {};
    }, 3, 60000);
    handle('room:reports', ({ roomId }) => {
      const { room } = member(socket, roomId, true);
      return { reports: findActiveRoom(room.id).reports || [] };
    });
    handle('room:remove_player', ({ roomId, playerId }) => {
      const { e } = member(socket, roomId, true);
      if (playerId === e.playerId) throw new Error('Use Leave to leave your room.');
      const target = [...memberships].find(([, entry]) => entry.roomId === roomId && entry.playerId === playerId);
      if (!target) throw new Error('That participant is no longer connected.');
      const targetSocket = io.sockets.sockets.get(target[0]);
      targetSocket.emit('room:removed', { message: 'The host removed you from this room.' });
      detach(targetSocket, true);
      return {};
    }, 5, 60000);
    handle('chat:send', async ({ roomId, message }) => {
      const { e, room } = member(socket, roomId);
      stopTyping(socket.id);
      const content = text(message?.content, 'Message', 2000);
      if (!content) throw new Error('Message cannot be empty.');
      if (![RoomStatus.LOBBY, RoomStatus.IN_PROGRESS].includes(room.status)) throw new Error('This match is closed for chat.');
      if (e.busy) throw new Error('Wait for your previous message to be delivered.');
      e.busy = true;
      try {
        const responseTimeSec = Math.max(.4, Math.min(300, Number(message?.responseTimeSec) || 2.4));
        const result = await evaluateMessageSuspicion({ message: content, responseTimeSec });
        // Revalidate after asynchronous inference (leave/end could have happened).
        member(socket, roomId);
        const id = randomUUID();
        const updated = postRoomMessage(room.id, { senderId: e.playerId, senderName: e.name, avatarId: e.avatarId,
          content, responseTimeSec, isBot: false, messageId: id, _skipBotReply: true,
          pickScore: result.suspicionScore, flagReasons: result.flagReasons, features: result.features,
          scoreSource: result.source });
        if (!updated) throw new Error('This match is closed for chat.');
        const msg = updated.messages.find(m => m.id === id);
        io.to(room.id).emit('chat:message', msg);
        broadcast(room.id);
        if (updated.status === RoomStatus.IN_PROGRESS) void scheduleBot(room.id, msg);
        return { message: msg };
      } finally { e.busy = false; }
    }, 8, 10000);
    handle('presence:ping', ({ roomId }) => { member(socket, roomId); return {}; });
    socket.on('disconnect', () => detach(socket));
  });
  return () => { clearInterval(clock); for (const job of jobs) clearTimeout(job); };
};
