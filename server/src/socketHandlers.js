import { publicPlayer, publicId, internalId } from './services/publicIdentity.js';
import { planActorTurn } from './services/actorTurn.js';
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
  const pendingRoundQuestions = new Map();
  const actorWaits = new Map();
  const jobs = new Set();
  const ipLimits = new Map();
  const typing = new Map();
  const connectedMembers = roomId => [...memberships.values()].filter(e => e.roomId === roomId);
  const broadcastTyping = roomId => io.to(roomId).emit('chat:typing:update', {
    roomId, players: [...typing.values()].filter(p => p.roomId === roomId)
      .flatMap(entry => {
        const room = findActiveRoom(roomId);
        const identity = room && publicPlayer(room, room.suspects.find(p => p.id === entry.playerId));
        return identity ? [{ playerId: identity.id, name: identity.name, avatarId: identity.avatarId }] : [];
      }),
  });
  const stopTyping = socketId => {
    const previous = typing.get(socketId);
    if (previous) { typing.delete(socketId); broadcastTyping(previous.roomId); }
  };
  const stopActorTyping = roomId => stopTyping(`actor:${roomId}`);
  const presence = roomId => {
    const room = getRoom(roomId);
    if (room?.status !== RoomStatus.LOBBY) return (room?.suspects || []).map(player => ({ playerId: player.id, name: player.name, avatarId: player.avatarId, status: 'IDENTITY SEALED' }));
    return connectedMembers(roomId).map(e => ({ playerId: e.playerId, name: e.name, avatarId: e.avatarId, isHost: room?.hostPlayerId === e.playerId, status: 'ONLINE' }));
  };
  const syncIdentities = roomId => {
    const room = findActiveRoom(roomId);
    for (const [socketId, e] of memberships) if (e.roomId === roomId) io.sockets.sockets.get(socketId)?.emit('room:identity', { roomId, playerId: publicId(room, e.playerId), isHost: room.hostPlayerId === e.playerId });
  };
  const broadcast = roomId => {
    const room = getRoom(roomId);
    if (room) syncIdentities(roomId);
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
    if (findActiveRoom(e.roomId)?.hostPlayerId === e.playerId) {
      const next = connectedMembers(e.roomId)[0];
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
    if (!connectedMembers(room.id).some(p => p.playerId === findActiveRoom(room.id)?.hostPlayerId)) transferRoomHost(room.id, player.id);
  };
  const member = (socket, roomId, host = false) => {
    const e = memberships.get(socket.id);
    const room = getRoom(roomId);
    if (!room || !e || e.roomId !== room.id) throw new Error('Join this room first.');
    authorizeSession(room.id, e.token);
    if (host && findActiveRoom(roomId).hostPlayerId !== e.playerId) throw new Error('Only the room host can perform this action.');
    return { e, room };
  };
  const finishActorTurn = roomId => {
    busyBots.delete(roomId);
    stopActorTyping(roomId);
    const pending = pendingRoundQuestions.get(roomId);
    pendingRoundQuestions.delete(roomId);
    if (pending) void scheduleBot(roomId, pending, true);
  };
  const waitForActor = (roomId, ms) => new Promise(resolve => {
    const done = () => {
      clearTimeout(timer); jobs.delete(timer);
      if (actorWaits.get(roomId) === done) actorWaits.delete(roomId);
      resolve();
    };
    const timer = setTimeout(done, Math.max(0, ms));
    jobs.add(timer); actorWaits.set(roomId, done);
  });
  const scheduleBot = async (roomId, trigger, roundQuestion = false) => {
    const key = roomId;
    if (busyBots.has(key)) {
      if (roundQuestion) { pendingRoundQuestions.set(roomId, trigger); actorWaits.get(roomId)?.(); }
      return;
    }
    const room = findActiveRoom(roomId);
    if (room?.status !== RoomStatus.IN_PROGRESS || connectedMembers(roomId).length === 0) return;
    const bots = room.suspects.filter(s => s.isBot && !s.isCleared);
    const lower = trigger.content.toLowerCase();
    const bot = bots.find(b => lower.includes(publicPlayer(room, b).name.toLowerCase())) || bots[Math.floor(Math.random() * bots.length)];
    if (!bot) return;
    const identity = publicPlayer(room, bot);
    const plan = planActorTurn({ content: trigger.content, botName: identity.name, participants: room.suspects.map(p => publicPlayer(room, p)), now: Date.now(), lastReplyAt: room.actorLastReplyAt || 0, roundQuestion, roundEndsAt: room.roundEndsAt });
    if (!plan) return;
    busyBots.add(key);
    const turnStartedAt = Date.now();
    const turnRound = room.currentRound;
    const valid = () => {
      const current = findActiveRoom(roomId);
      return current === room && current.currentRound === turnRound && Date.now() < current.roundEndsAt && current.status === RoomStatus.IN_PROGRESS &&
        current.suspects.some(s => s.id === bot.id && !s.isCleared) && connectedMembers(roomId).length > 0;
    };
    try {
      await waitForActor(roomId, plan.readingMs);
      if (!valid()) return;
      const response = await generateActorResponse({
        roomId: room.id, botId: identity.id, botName: identity.name, personalityId: bot.personalityId,
        isTheHiddenOne: bot.id === room.hiddenOneId,
        replyDeadlineAt: room.roundEndsAt,
        activeQuestion: { ...room.activeQuestion, text: trigger.content }, recentMessages: getRoom(roomId).messages,
        participants: room.suspects.map(player => publicPlayer(room, player)),
      });
      if (!valid()) return;
      const deliveryDelay = Math.max(0, Math.min(room.roundEndsAt - Date.now() - 3500,
        Math.max(response.delayMs, turnStartedAt + plan.replyAfterMs - Date.now())));
      // Show typing only shortly before delivery, not throughout the thinking pause.
      await waitForActor(roomId, Math.max(0, deliveryDelay - 1500));
      if (!valid()) return;
      typing.set(`actor:${roomId}`, { roomId, playerId: bot.id, until: Date.now() + 60000 });
      broadcastTyping(roomId);
      await waitForActor(roomId, Math.min(1500, deliveryDelay));
          if (!valid()) return;
          const responseTimeSec = Math.max(.4, Math.min(300, (Date.now() - turnStartedAt) / 1000));
          const result = await evaluateMessageSuspicion({ message: response.content,
            responseTimeSec, senderId: identity.id, senderName: identity.name });
          if (!valid()) return;
          const id = randomUUID();
          const updated = postRoomMessage(roomId, {
            senderId: bot.id, senderName: bot.name, avatarId: bot.avatarId, isBot: true,
            content: response.content, responseTimeSec,
            pickScore: result.suspicionScore, messageId: id, _skipBotReply: true,
            flagReasons: result.flagReasons, features: result.features,
            scoreSource: result.source, actorSource: response.source,
          });
          room.actorLastReplyAt = Date.now();
          persistRooms();
          await flushRoomStore();
          if (updated) { io.to(roomId).emit('actor:status', { available: true }); io.to(roomId).emit('chat:message', updated.messages.find(m => m.id === id)); broadcast(roomId); }
    } catch (error) {
      io.to(roomId).emit('actor:status', { available: false, message: 'AI dialogue is temporarily unavailable or its free-tier limit was reached. Human chat remains available.' });
      console.error('Actor failed:', error.message);
    } finally { finishActorTurn(roomId); }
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
          void scheduleBot(room.id, { content: room.activeQuestion.text }, true);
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
        if (result?.room) result.room = getRoom(result.room.id);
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
      return { room: getRoom(room.id), playerId: publicId(room, player.id), isHost: room.hostPlayerId === player.id, sessionToken };
    });
    handle('room:leave', () => { detach(socket, true); return {}; });
    handle('game:start', ({ roomId }) => {
      member(socket, roomId, true);
      if (process.env.ACTOR_REQUIRE_LLM === 'true' && !actorConfigured()) throw new Error('Live dialogue must be configured before starting a public match.');
      const pendingRoom = findActiveRoom(roomId);
      if (pendingRoom.status === RoomStatus.LOBBY && pendingRoom.suspects.some(p => !p.isBot && !p.isOpenSlot && !connectedMembers(roomId).some(e => e.playerId === p.id))) throw new Error('Every human must be connected before starting.');
      const room = startGameSession(roomId);
      // Do not carry lobby typing into the anonymous match.
      for (const [key, entry] of typing) if (entry.roomId === room.id) typing.delete(key);
      broadcastTyping(room.id);
      syncIdentities(roomId);
      io.to(room.id).emit('game:started', room);
      broadcast(room.id);
      void scheduleBot(room.id, { content: room.activeQuestion.text }, true);
      return { room };
    });
    handle('game:advance_round', ({ roomId }) => {
      const { room } = member(socket, roomId, true);
      if (room.timeLeft > 0) throw new Error('The server advances rounds when the timer expires.');
      const updated = advanceNextRound(room.id);
      broadcast(room.id);
      if (updated) void scheduleBot(room.id, { content: updated.activeQuestion.text }, true);
      return { room: updated };
    });
    handle('game:pick', ({ roomId, suspectId }) => {
      const { e } = member(socket, roomId);
      if (internalId(findActiveRoom(roomId), suspectId) === e.playerId) throw new Error('You cannot accuse yourself.');
      const room = executeRoomPick(roomId, { suspectId: text(suspectId, 'Suspect', 80) });
      if (!room) throw new Error('This match is not active.');
      stopActorTyping(room.id);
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
      const publicTarget = playerId;
      playerId = internalId(findActiveRoom(roomId) || {}, playerId);
      const { e, room } = member(socket, roomId);
      if (!room.suspects.some(s => s.id === publicTarget) || playerId === e.playerId) throw new Error('Select another participant.');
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
      const stored = findActiveRoom(room.id);
      return { reports: (stored.reports || []).map(report => ({ ...report, playerId: publicId(stored, report.playerId), reporterId: publicId(stored, report.reporterId) })) };
    });
    handle('room:remove_player', ({ roomId, playerId }) => {
      playerId = internalId(findActiveRoom(roomId) || {}, playerId);
      const { e, room } = member(socket, roomId, true);
      if (room.status !== RoomStatus.LOBBY) throw new Error('During a match use hide/report. Player removal is available in the lobby.');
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
        // Observable reply delay, never a client-provided score input or a
        // fixed human-only constant. It is not a keystroke-speed measurement.
        const current = findActiveRoom(room.id);
        const responseTimeSec = Math.max(.4, Math.min(300, (Date.now() - (current.lastChatAt || current.startedAt || current.createdAt)) / 1000));
        const result = await evaluateMessageSuspicion({ message: content, responseTimeSec });
        // Revalidate after asynchronous inference (leave/end could have happened).
        member(socket, roomId);
        const id = randomUUID();
        const updated = postRoomMessage(room.id, { senderId: e.playerId, senderName: publicPlayer(findActiveRoom(room.id), findActiveRoom(room.id).suspects.find(p => p.id === e.playerId)).name, avatarId: e.avatarId,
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
