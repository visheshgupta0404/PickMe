import { acceptsRoomSnapshot } from '../utils/roomSnapshot';
import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import confetti from 'canvas-confetti';
import { AVATAR_PRESETS } from '../data/avatars';
import { generateClassyPersona } from '../data/names';
import { generateRandomRoomCode, generateRandomPasscode } from '../data/roomCodes';
import { getSocket } from '../services/socket';
import { sounds } from '../utils/soundEffects';

const GameContext = createContext();
const SESSION_KEY = 'pickme.roomSession.v1';
const readSession = () => {
  try { return JSON.parse(sessionStorage.getItem(SESSION_KEY)); } catch { return null; }
};
const writeSession = value => {
  try { value ? sessionStorage.setItem(SESSION_KEY, JSON.stringify(value)) : sessionStorage.removeItem(SESSION_KEY); } catch { /* Private browser storage may be unavailable. */ }
};
const request = (socket, event, payload) => new Promise((resolve, reject) => {
  if (!socket?.connected) { reject(new Error('Disconnected. Wait for the room connection to recover.')); return; }
  socket.timeout(12000).emit(event, payload, (error, result) => {
    if (error) { reject(new Error('Delivery could not be confirmed. Check the room before retrying.')); return; }
    if (!result?.success) { reject(new Error(result?.error || 'Request failed.')); return; }
    resolve(result);
  });
});
const connect = socket => new Promise((resolve, reject) => {
  if (socket.connected) return resolve();
  const done = () => { clearTimeout(timer); socket.off('connect', onConnect); };
  const onConnect = () => { done(); resolve(); };
  const timer = setTimeout(() => { done(); reject(new Error('Game server is unavailable. Please try again.')); }, 8000);
  socket.once('connect', onConnect);
  socket.connect();
});
export const useGame = () => {
  const context = useContext(GameContext);
  if (!context) throw new Error('GameProvider is required.');
  return context;
};

export const GameProvider = ({ children }) => {
  const [userName, setUserName] = useState('Investigator');
  const [userTitle, setUserTitle] = useState('Field Agent');
  const [userAvatarId, setUserAvatarId] = useState(AVATAR_PRESETS[0].id);
  const [roomId, setRoomId] = useState(() => generateRandomRoomCode('TACTICAL'));
  const [roomPassword, setRoomPassword] = useState(() => generateRandomPasscode());
  const [isPrivateRoom, setIsPrivateRoom] = useState(false);
  const [roomType, setRoomType] = useState('AI_INFILTRATOR');
  const [difficulty, setDifficulty] = useState('MEDIUM');
  const [teamSize, setTeamSize] = useState(4);
  const [teammates, setTeammates] = useState([]);
  const [myPlayerId, setMyPlayerId] = useState(() => readSession()?.playerId || null);
  const identityRef = useRef(myPlayerId);
  const sessionRef = useRef(readSession());
  const [room, setRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [hiddenPlayerIds, setHiddenPlayerIds] = useState([]);
  const [presenceList, setPresenceList] = useState([]);
  const [isRoomHost, setIsRoomHost] = useState(false);
  const [isSocketConnected, setIsSocketConnected] = useState(false);
  const [isRecovering, setIsRecovering] = useState(Boolean(readSession()));
  const [socketEpoch, setSocketEpoch] = useState(0);
  const [actorStatusError, setActorStatusError] = useState('');
  const [chatStatusError, setChatStatusError] = useState('');
  const [isBotTyping, setIsBotTyping] = useState(false);
  const [typingBotName, setTypingBotName] = useState('');
  const [typingPlayers, setTypingPlayers] = useState([]);
  const [typingBotAvatarId, setTypingBotAvatarId] = useState(null);
  const [timeLeft, setTimeLeft] = useState(60);
  const clockRef = useRef(null);
  const [activeAccuseModal, setActiveAccuseModal] = useState(null);
  const [inspectingDossierSuspect, setInspectingDossierSuspect] = useState(null);
  const [lastCompletedCase, setLastCompletedCase] = useState(null);
  const [pinnedEvidenceIds, setPinnedEvidenceIds] = useState([]);
  const [suspectTags, setSuspectTags] = useState({});
  const [suspectNotes, setSuspectNotes] = useState({});
  const [isAudioMuted, setIsAudioMuted] = useState(() => sounds.getMuted());
  const [isVoiceMuted, setIsVoiceMuted] = useState(() => sounds.getVoiceMuted());
  const socketRef = useRef(null);
  const pendingPick = useRef(false);
  const startCueRoomRef = useRef(null);
  useEffect(() => {
    const unbind = sounds.bindInteractions();
    const unsubscribe = sounds.subscribe(() => {
      setIsAudioMuted(sounds.getMuted());
      setIsVoiceMuted(sounds.getVoiceMuted());
    });
    return () => { unbind(); unsubscribe(); };
  }, []);
  const roomSnapshotRef = useRef(null);
  const applyRoom = useCallback(next => {
    if (!next || !acceptsRoomSnapshot(roomSnapshotRef.current, next)) return;
    roomSnapshotRef.current = next;
    setRoom(next); setRoomId(next.id); setRoomType(next.mode); setDifficulty(next.difficulty); setTeamSize(next.teamSize);
    setMessages(next.messages || []); // authoritative snapshot, already includes all accepted messages
    setTimeLeft(next.timeLeft);
    clockRef.current = next.roundEndsAt ? { deadline: next.roundEndsAt, offset: next.serverTime - Date.now() } : null;
    if (next.status === 'VICTORY' || next.status === 'DEFEAT') setLastCompletedCase(next);
  }, []);
  const acceptMembership = useCallback((result, passcode) => {
    const saved = { roomId: result.room.id, playerId: result.playerId, sessionToken: result.sessionToken, passcode };
    sessionRef.current = saved; writeSession(saved);
    identityRef.current = result.playerId; setMyPlayerId(result.playerId);
    setIsRoomHost(result.isHost ?? result.room.hostPlayerId === result.playerId);
    setRoomPassword(passcode || '');
    applyRoom(result.room);
  }, [applyRoom]);

  useEffect(() => {
    const socket = getSocket(); socketRef.current = socket;
    let cancelled = false;
    const onConnect = async () => {
      setIsSocketConnected(true); setSocketEpoch(value => value + 1);
      const saved = sessionRef.current;
      if (!saved) { setIsRecovering(false); return; }
      setIsRecovering(true);
      try {
        const result = await request(socket, 'room:resume', saved);
        if (!cancelled) { acceptMembership(result, saved.passcode); setChatStatusError(''); }
      } catch (error) {
        if (!cancelled) { setChatStatusError(error.message); writeSession(null); sessionRef.current = null; roomSnapshotRef.current = null; setRoom(null); }
      } finally { if (!cancelled) setIsRecovering(false); }
    };
    const onDisconnect = () => { setIsSocketConnected(false); setIsBotTyping(false); setTypingPlayers([]); setChatStatusError('Connection lost. Reconnecting to the shared room…'); };
    const onState = next => {
      if (!sessionRef.current || next.id !== sessionRef.current.roomId) return;
      applyRoom(next);
    };
    const onMessage = message => {
      if (!message) return;
      if (message.senderId === identityRef.current) sounds.playMessageSent(); else sounds.playMessageReceived();
      setMessages(previous => previous.some(m => m.id === message.id) ? previous : [...previous, message].slice(-80));
    };
    const onGameStarted = next => {
      if (!sessionRef.current || next.id !== sessionRef.current.roomId) return;
      if (startCueRoomRef.current !== next.id) {
        startCueRoomRef.current = next.id;
        sounds.playMatchStart();
      }
      onState(next);
    };
    const onIdentity = payload => {
      if (payload.roomId !== sessionRef.current?.roomId) return;
      identityRef.current = payload.playerId; setMyPlayerId(payload.playerId); setIsRoomHost(payload.isHost);
      sessionRef.current.playerId = payload.playerId; writeSession(sessionRef.current);
    };
    const onHumanTyping = payload => {
      if (payload?.roomId === sessionRef.current?.roomId) setTypingPlayers(payload.players.filter(p => p.playerId !== identityRef.current));
    };
    const onRemoved = ({ message }) => {
      writeSession(null); sessionRef.current = null; roomSnapshotRef.current = null; setRoom(null); setMessages([]); setTypingPlayers([]); setChatStatusError(message);
    };
    const onActorStatus = ({ available, message }) => setActorStatusError(available ? '' : message);
    const onError = ({ message }) => setChatStatusError(message || 'Request failed.');
    const onPick = next => {
      if (next.status === 'VICTORY') { sounds.playVictory(); confetti({ particleCount: 80, spread: 70 }); }
      else if (next.status === 'DEFEAT') sounds.playDefeat(); else sounds.playStrikeLost();
      onState(next);
    };
    socket.on('connect', onConnect); socket.on('disconnect', onDisconnect);
    socket.on('room:state', onState); socket.on('game:started', onGameStarted);
    socket.on('chat:message', onMessage); socket.on('room:identity', onIdentity);
    socket.on('actor:status', onActorStatus);
    socket.on('room:removed', onRemoved);
    socket.on('chat:typing:update', onHumanTyping);
    socket.on('presence:update', setPresenceList); socket.on('error', onError); socket.on('game:pick:result', onPick);
    if (socket.connected) void onConnect();
    return () => {
      cancelled = true;
      socket.off('connect', onConnect); socket.off('disconnect', onDisconnect);
      socket.off('room:state', onState); socket.off('game:started', onGameStarted);
      socket.off('chat:message', onMessage); socket.off('room:identity', onIdentity);
      socket.off('actor:status', onActorStatus);
      socket.off('room:removed', onRemoved);
      socket.off('chat:typing:update', onHumanTyping);
      socket.off('presence:update', setPresenceList); socket.off('error', onError); socket.off('game:pick:result', onPick);
    };
  }, [acceptMembership, applyRoom]);
  useEffect(() => {
    const timer = setInterval(() => {
      const clock = clockRef.current;
      if (clock && room?.status === 'IN_PROGRESS') setTimeLeft(Math.max(0, Math.ceil((clock.deadline - Date.now() - clock.offset) / 1000)));
    }, 250);
    return () => clearInterval(timer);
  }, [room?.status]);
  useEffect(() => {
    setTeammates(previous => Array.from({ length: teamSize - 1 }, (_, index) => previous[index] || {
      ...generateClassyPersona(), id: `bot_${index + 1}`, isBot: true, slotType: 'BOT',
      avatarId: AVATAR_PRESETS[(index + 1) % AVATAR_PRESETS.length].id,
    }));
  }, [teamSize]);
  const createLobby = useCallback(async (mode, diff, size, passcode, code) => {
    await connect(socketRef.current);
    const result = await request(socketRef.current, 'room:create', {
      mode: mode || roomType, difficulty: diff || difficulty, teamSize: size || teamSize,
      passcode: passcode ?? roomPassword, roomId: code || roomId,
      hostName: userName, hostTitle: userTitle, hostAvatarId: userAvatarId, customTeammates: teammates,
    });
    acceptMembership(result, passcode ?? roomPassword); setChatStatusError(''); return result.room;
  }, [roomType, difficulty, teamSize, roomPassword, roomId, userName, userTitle, userAvatarId, teammates, acceptMembership]);
  const joinRoom = useCallback(async (code, passcode) => {
    await connect(socketRef.current);
    const result = await request(socketRef.current, 'room:join', {
      roomId: code, passcode, player: { name: userName, title: userTitle, avatarId: userAvatarId },
    });
    acceptMembership(result, passcode); setChatStatusError(''); return result.room;
  }, [userName, userTitle, userAvatarId, acceptMembership]);
  const launchGameSession = useCallback(async () => {
    try {
      const result = await request(socketRef.current, 'game:start', { roomId: sessionRef.current?.roomId });
      applyRoom(result.room); return result.room;
    } catch (error) { setChatStatusError(error.message); throw error; }
  }, [applyRoom]);
  const startGame = useCallback(async (...args) => {
    try { if (!sessionRef.current) await createLobby(...args); await launchGameSession(); }
    catch (error) { setChatStatusError(error.message); }
  }, [createLobby, launchGameSession]);
  const roomAction = useCallback((event, payload = {}) => request(socketRef.current, event, { ...payload, roomId: sessionRef.current?.roomId }), []);
  const hidePlayer = useCallback(playerId => setHiddenPlayerIds(previous => previous.includes(playerId) ? previous.filter(id => id !== playerId) : [...previous, playerId]), []);
  const updateTyping = useCallback(active => {
    const socket = socketRef.current;
    if (socket?.connected && sessionRef.current) socket.emit('chat:typing', { roomId: sessionRef.current.roomId, active });
  }, []);
  const sendMessage = useCallback(async content => {
    try {
      const result = await request(socketRef.current, 'chat:send', { roomId: sessionRef.current?.roomId, message: { content } });
      setChatStatusError(''); return Boolean(result.message);
    } catch (error) { setChatStatusError(error.message); return false; }
  }, []);
  const executePick = useCallback(async suspectId => {
    if (pendingPick.current) return;
    pendingPick.current = true;
    try {
      const result = await request(socketRef.current, 'game:pick', { roomId: sessionRef.current?.roomId, suspectId });
      applyRoom(result.room); setActiveAccuseModal(null);
    } catch (error) { setChatStatusError(error.message); }
    finally { pendingPick.current = false; }
  }, [applyRoom]);
  const resetGame = useCallback(() => {
    if (socketRef.current?.connected) void request(socketRef.current, 'room:leave', {}).catch(() => {});
    sessionRef.current = null; writeSession(null); roomSnapshotRef.current = null; setRoom(null); setMessages([]); setPresenceList([]); setTypingPlayers([]); setHiddenPlayerIds([]);
    setActiveAccuseModal(null); setInspectingDossierSuspect(null); setIsBotTyping(false);
    setChatStatusError(''); setActorStatusError(''); setPinnedEvidenceIds([]); setSuspectTags({}); setSuspectNotes({});
    setRoomId(generateRandomRoomCode('TACTICAL')); setRoomPassword(generateRandomPasscode());
  }, []);
  const randomizeIdentity = useCallback(() => {
    const persona = generateClassyPersona(); setUserName(persona.name); setUserTitle(persona.title);
    setUserAvatarId(AVATAR_PRESETS[Math.floor(Math.random() * AVATAR_PRESETS.length)].id);
  }, []);
  const updateTeammate = (id, updates) => setTeammates(list => list.map(t => t.id === id ? { ...t, ...updates } : t));
  const randomizeSingleTeammate = id => updateTeammate(id, generateClassyPersona());
  const randomizeTeammates = () => setTeammates(list => list.map(t => ({ ...t, ...generateClassyPersona() })));
  const randomizeRoomSecurity = style => { setRoomId(generateRandomRoomCode(style)); setRoomPassword(generateRandomPasscode()); };
  const suspects = (room?.suspects || []).map(s => ({ ...s, isUser: s.id === myPlayerId }));
  return <GameContext.Provider value={{
    userName, setUserName, userTitle, setUserTitle, userAvatarId, setUserAvatarId, randomizeIdentity,
    roomId, setRoomId, roomPassword, setRoomPassword, isPrivateRoom, setIsPrivateRoom, randomizeRoomSecurity,
    roomType, setRoomType, difficulty, setDifficulty, teamSize, setTeamSize, teammates, setTeammates,
    updateTeammate, randomizeSingleTeammate, randomizeTeammates,
    myPlayerId, hostPlayerId: room?.hostPlayerId, isHost: Boolean(room && (room.status === 'LOBBY' ? room.hostPlayerId === myPlayerId : isRoomHost)),
    hasActiveRoom: Boolean(room), isRecovering, isSocketConnected, isBackendConnected: isSocketConnected, socketEpoch,
    gameStatus: room?.status || 'LOBBY', actorMode: room?.actorMode || 'SCRIPTED',
    createLobby, joinRoom, launchGameSession, startGame, resetGame,
    currentRound: room?.currentRound || 1, timeLeft, startingTimer: room?.startingTimer || 60,
    minWords: room?.minWords || 0, activeQuestion: room?.activeQuestion,
    advanceToNextRound: () => setChatStatusError('Rounds advance automatically on the server.'),
    suspects, hiddenOneId: room?.hiddenOneId, strikesRemaining: room?.strikesRemaining ?? 2, maxStrikes: room?.maxStrikes || 2,
    executePick, lastAccusedSuspect: room?.lastAccusedSuspect, efficiencyScore: room?.efficiencyScore || 0,
    humanMessageCount: room?.humanMessageCount || 0, elapsedSeconds: room?.elapsedSeconds || 0,
    pickHistory: room?.pickHistory || [], activeAccuseModal, setActiveAccuseModal,
    inspectingDossierSuspect, setInspectingDossierSuspect, lastCompletedCase, setLastCompletedCase,
    messages: messages.filter(m => !hiddenPlayerIds.includes(m.senderId)), roomAction, hidePlayer, hiddenPlayerIds, sendMessage, updateTyping, typingPlayers: typingPlayers.filter(p => !hiddenPlayerIds.includes(p.playerId)), typingBotAvatarId, isBotTyping, typingBotName, chatStatusError, actorStatusError, chatWordCountError: '', presenceList,
    pinnedEvidenceIds, togglePinEvidence: id => setPinnedEvidenceIds(list => list.includes(id) ? list.filter(x => x !== id) : [...list, id]),
    suspectTags, setSuspectTag: (id, tag) => setSuspectTags(tags => ({ ...tags, [id]: tag })),
    suspectNotes, setSuspectNote: (id, note) => setSuspectNotes(notes => ({ ...notes, [id]: note })),
    isAudioMuted, isVoiceMuted, toggleAudio: () => setIsAudioMuted(sounds.toggleMute()), toggleVoice: () => setIsVoiceMuted(sounds.toggleVoice()),
    perksUsed: {}, usePerk: () => false,
  }}>{children}</GameContext.Provider>;
};
