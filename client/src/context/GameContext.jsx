/**
 * GameContext.jsx — PickMe Unified Game State Manager (Socket.IO Edition)
 * 
 * Architecture:
 * - Socket.IO is the PRIMARY real-time channel for: chat, presence, game state
 * - REST API is used only for initial room creation (one-time HTTP call)
 * - Local fallback (offline mode) keeps game playable without server
 */

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import confetti from 'canvas-confetti';
import { AVATAR_PRESETS, getAvatarById } from '../data/avatars';
import { generateClassyName, generateClassyPersona, PERSONALITIES } from '../data/names';
import { generateRandomRoomCode, generateRandomPasscode } from '../data/roomCodes';
import { TIER_QUESTIONS, INITIAL_SUSPECTS, INITIAL_MESSAGES } from '../data/mockData';
import * as API from '../services/api';
import { getSocket, disconnectSocket } from '../services/socket';
import { sounds } from '../utils/soundEffects';

const GameContext = createContext();

const ensureSocketConnection = (socket, timeoutMs = 6000) => {
  if (!socket) return Promise.reject(new Error('Chat server is unavailable.'));
  if (socket.connected) return Promise.resolve(socket);

  socket.connect();
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      cleanup();
      reject(new Error('Unable to reach the game server. Please try again.'));
    }, timeoutMs);
    const cleanup = () => {
      clearTimeout(timeout);
      socket.off('connect', onConnect);
      socket.off('connect_error', onError);
    };
    const onConnect = () => {
      cleanup();
      resolve(socket);
    };
    const onError = () => {
      // Socket.IO keeps retrying; only the timeout turns this into a UI error.
    };
    socket.once('connect', onConnect);
    socket.on('connect_error', onError);
  });
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (!context) throw new Error('useGame must be used within a GameProvider');
  return context;
};

export const GameProvider = ({ children }) => {

  // ── Identity ─────────────────────────────────────────────────────────────
  const [userName, setUserName] = useState('Julian Sterling');
  const [userTitle, setUserTitle] = useState('Lead Inquisitor');
  const [userAvatarId, setUserAvatarId] = useState(() => {
    // Auto-assign a random avatar — no manual picker needed
    const randomIndex = Math.floor(Math.random() * AVATAR_PRESETS.length);
    return AVATAR_PRESETS[randomIndex].id;
  });

  // ── Room Config ───────────────────────────────────────────────────────────
  const [roomId, setRoomId] = useState(() => generateRandomRoomCode('TACTICAL'));
  const [roomPassword, setRoomPassword] = useState(() => generateRandomPasscode());
  const [isPrivateRoom, setIsPrivateRoom] = useState(false);
  const [roomType, setRoomType] = useState('AI_INFILTRATOR');
  const [difficulty, setDifficulty] = useState('MEDIUM');
  const [teamSize, setTeamSize] = useState(4);
  const [gameStatus, setGameStatus] = useState('LOBBY');
  // A room code is only a draft until the server has created or joined it.
  // Do not treat the randomly generated form defaults as an active lobby.
  const [hasActiveRoom, setHasActiveRoom] = useState(false);
  const [isBackendConnected, setIsBackendConnected] = useState(false);
  const [isSocketConnected, setIsSocketConnected] = useState(false);
  const [socketEpoch, setSocketEpoch] = useState(0);
  const [chatWordCountError, setChatWordCountError] = useState(''); // BUG-009 fix
  const [chatStatusError, setChatStatusError] = useState('');

  // ── Presence ──────────────────────────────────────────────────────────────
  const [presenceList, setPresenceList] = useState([]);

  // ── Teammates ─────────────────────────────────────────────────────────────
  const generateInitialTeammates = useCallback((size, userAvatar) => {
    const list = [];
    const availableAvatars = AVATAR_PRESETS.filter(a => a.id !== userAvatar);
    for (let i = 1; i < size; i++) {
      const persona = generateClassyPersona();
      const avatarIndex = (i - 1) % availableAvatars.length;
      list.push({
        id: `bot_${i}`,
        name: persona.name,
        title: persona.title,
        avatarId: availableAvatars[avatarIndex].id,
        personalityId: persona.personalityId,
        personalityLabel: persona.personalityLabel,
        personalityIcon: persona.personalityIcon,
        quirk: persona.quirk,
        slotType: 'BOT',
        isUser: false,
        isBot: true,
        isCleared: false,
        pickScore: Math.floor(Math.random() * 30) + 20,
        status: 'ACTIVE'
      });
    }
    return list;
  }, []);

  const [teammates, setTeammates] = useState(() => generateInitialTeammates(4, 'avatar_noir_fedora'));

  useEffect(() => {
    setTeammates((prev) => {
      const neededCount = teamSize - 1;
      const availableAvatars = AVATAR_PRESETS.filter(a => a.id !== userAvatarId);
      if (prev.length === neededCount) return prev;
      if (prev.length < neededCount) {
        const added = [];
        for (let i = prev.length + 1; i <= neededCount; i++) {
          const persona = generateClassyPersona();
          const avatar = availableAvatars[(i - 1) % availableAvatars.length];
          added.push({
            id: `bot_${i}`,
            name: persona.name, title: persona.title,
            avatarId: avatar.id,
            personalityId: persona.personalityId,
            personalityLabel: persona.personalityLabel,
            personalityIcon: persona.personalityIcon,
            quirk: persona.quirk,
            slotType: 'BOT', isUser: false, isBot: true,
            isCleared: false, pickScore: Math.floor(Math.random() * 30) + 20, status: 'ACTIVE'
          });
        }
        return [...prev, ...added];
      }
      return prev.slice(0, neededCount);
    });
  }, [teamSize, userAvatarId, generateInitialTeammates]);

  const updateTeammate = useCallback((id, updates) => {
    setTeammates(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
  }, []);

  const randomizeSingleTeammate = useCallback((id) => {
    const availableAvatars = AVATAR_PRESETS.filter(a => a.id !== userAvatarId);
    setTeammates(prev => prev.map(t => {
      if (t.id === id) {
        const persona = generateClassyPersona();
        const randomAvatar = availableAvatars[Math.floor(Math.random() * availableAvatars.length)];
        return { ...t, name: persona.name, title: persona.title, avatarId: randomAvatar.id,
          personalityId: persona.personalityId, personalityLabel: persona.personalityLabel,
          personalityIcon: persona.personalityIcon, quirk: persona.quirk,
          pickScore: Math.floor(Math.random() * 30) + 20 };
      }
      return t;
    }));
  }, [userAvatarId]);

  const randomizeTeammates = useCallback(() => {
    const availableAvatars = AVATAR_PRESETS.filter(a => a.id !== userAvatarId);
    setTeammates(prev => prev.map((t, idx) => {
      const persona = generateClassyPersona();
      const avatar = availableAvatars[idx % availableAvatars.length];
      return { ...t, name: persona.name, title: persona.title, avatarId: avatar.id,
        personalityId: persona.personalityId, personalityLabel: persona.personalityLabel,
        personalityIcon: persona.personalityIcon, quirk: persona.quirk,
        pickScore: Math.floor(Math.random() * 30) + 20 };
    }));
  }, [userAvatarId]);

  // ── Game State ─────────────────────────────────────────────────────────────
  const [currentRound, setCurrentRound] = useState(1);
  const [timeLeft, setTimeLeft] = useState(60);
  const [startingTimer, setStartingTimer] = useState(60);
  const [minWords, setMinWords] = useState(4);
  const [startingMinWords, setStartingMinWords] = useState(4);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [suspects, setSuspects] = useState(INITIAL_SUSPECTS);
  const [hiddenOneId, setHiddenOneId] = useState('bot_2');
  const [strikesRemaining, setStrikesRemaining] = useState(2);
  const [maxStrikes, setMaxStrikes] = useState(2);
  const [lastAccusedSuspect, setLastAccusedSuspect] = useState(null);
  const [efficiencyScore, setEfficiencyScore] = useState(0);
  const [pickHistory, setPickHistory] = useState([]);
  const [lastCompletedCase, setLastCompletedCase] = useState(null);
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [isBotTyping, setIsBotTyping] = useState(false);
  const [typingBotName, setTypingBotName] = useState('');
  const [activeAccuseModal, setActiveAccuseModal] = useState(null);
  const [inspectingDossierSuspect, setInspectingDossierSuspect] = useState(null);

  // Tactical Investigation Perks & Evidence Pinboard
  const [perksUsed, setPerksUsed] = useState({
    timeDilation: false,
    deepScan: false,
    crossExamine: false
  });
  const [pinnedEvidenceIds, setPinnedEvidenceIds] = useState([]);

  // Investigator Case Dossier Tags & Field Notes
  const [suspectTags, setSuspectTags] = useState({});
  const [suspectNotes, setSuspectNotes] = useState({});
  const [isAudioMuted, setIsAudioMuted] = useState(() => sounds.getMuted());
  const [isVoiceMuted, setIsVoiceMuted] = useState(() => sounds.getVoiceMuted());

  const setSuspectTag = useCallback((suspectId, tag) => {
    setSuspectTags(prev => ({ ...prev, [suspectId]: tag }));
    sounds.playClick();
  }, []);

  const setSuspectNote = useCallback((suspectId, note) => {
    setSuspectNotes(prev => ({ ...prev, [suspectId]: note }));
  }, []);

  const toggleAudio = useCallback(() => {
    const muted = sounds.toggleMute();
    setIsAudioMuted(muted);
    return muted;
  }, []);

  const toggleVoice = useCallback(() => {
    const muted = sounds.toggleVoice();
    setIsVoiceMuted(muted);
    return muted;
  }, []);

  // Unique per-tab Player Identity for Multiplayer
  const [myPlayerId] = useState(() => {
    return 'player_' + Math.random().toString(36).substring(2, 9) + '_' + Date.now().toString(36).slice(-4);
  });
  const [hostPlayerId, setHostPlayerId] = useState(null);
  const isHost = !hostPlayerId || hostPlayerId === myPlayerId;

  const timerRef = useRef(null);
  const socketRef = useRef(null);
  const activeRoomIdRef = useRef(null);

  // ── Socket.IO Connection & Server Health ─────────────────────────────────
  useEffect(() => {
    // Check REST health
    API.checkServerHealth().then((healthy) => {
      setIsBackendConnected(healthy);
    }).catch(() => setIsBackendConnected(false));

    // Connect socket
    const sock = getSocket();
    socketRef.current = sock;

    // BUG-002 FIX: check if already connected (singleton may return live socket)
    if (sock.connected) setIsSocketConnected(true);

    sock.on('connect', () => {
      setIsSocketConnected(true);
      setSocketEpoch(prev => prev + 1);
    });
    sock.on('disconnect', () => setIsSocketConnected(false));
    sock.on('connect_error', () => setIsSocketConnected(false));

    // ── Incoming Socket Events ────────────────────────────────────────────
    
    // Full room state sync (on join + after picks + lobby updates)
    sock.on('room:state', (room) => {
      if (!room) return;
      const isDifferentRoom = Boolean(activeRoomIdRef.current && activeRoomIdRef.current !== room.id);
      // Always track the active room ID
      activeRoomIdRef.current = room.id;
      setHasActiveRoom(true);
      setRoomId(room.id);
      if (room.hostPlayerId) setHostPlayerId(room.hostPlayerId);
      setRoomType(room.mode);
      setDifficulty(room.difficulty);
      setTeamSize(room.teamSize);
      setStartingTimer(room.startingTimer);
      setTimeLeft(room.timeLeft);
      setMinWords(room.minWords);
      setStartingMinWords(room.startingMinWords ?? room.minWords);
      setStrikesRemaining(room.strikesRemaining);
      setMaxStrikes(room.maxStrikes);
      setCurrentRound(room.currentRound);
      setSuspects(room.suspects);
      if (room.pickHistory?.length) setPickHistory(room.pickHistory);
      if (room.hiddenOneId) setHiddenOneId(room.hiddenOneId);
      if (room.lastAccusedSuspect) setLastAccusedSuspect(room.lastAccusedSuspect);
      if (room.efficiencyScore !== undefined) setEfficiencyScore(room.efficiencyScore);

      // ── Message sync strategy:
      // Only replace messages from room:state on initial load (local state is empty)
      // During active game, chat:message events handle real-time delivery to all clients.
      // This prevents room:state from clobbering messages that arrived via chat:message.
      setMessages(prev => {
        if (isDifferentRoom) return room.messages || [];
        if (!prev || prev.length === 0) {
          return room.messages || [];
        }
        // Merge: add any server messages that are not already in local state
        if (!room.messages?.length) return prev;
        const existingIds = new Set(prev.map(m => m.id));
        const newOnes = room.messages.filter(m => !existingIds.has(m.id));
        return newOnes.length > 0 ? [...prev, ...newOnes] : prev;
      });

      if (room.status) {
        setGameStatus(prev => {
          if (prev === 'VICTORY' || prev === 'DEFEAT') return prev;
          return room.status;
        });
        if (room.status === 'VICTORY') {
          confetti({ particleCount: 130, spread: 85, origin: { y: 0.6 } });
        }
      }
    });

    // Synchronized Launch (Host dispatches chamber -> all operatives transition together)
    sock.on('game:started', (room) => {
      if (!room) return;
      activeRoomIdRef.current = room.id;
      setHasActiveRoom(true);
      setRoomId(room.id);
      if (room.hostPlayerId) setHostPlayerId(room.hostPlayerId);
      setRoomType(room.mode);
      setDifficulty(room.difficulty);
      setTeamSize(room.teamSize);
      setStartingTimer(room.startingTimer);
      setTimeLeft(room.timeLeft);
      setMinWords(room.minWords);
      setStartingMinWords(room.startingMinWords);
      setStrikesRemaining(room.strikesRemaining);
      setMaxStrikes(room.maxStrikes);
      setCurrentRound(room.currentRound);
      setSuspects(room.suspects);
      if (room.messages?.length) setMessages(room.messages);
      setGameStatus('IN_PROGRESS');
    });

    // Individual chat message (from any player or bot) — primary real-time chat delivery
    sock.on('chat:message', (msg) => {
      // Play correct sound: sent for YOUR messages, received for everyone else
      if (msg.senderId === myPlayerId) {
        sounds.playMessageSent();
      } else if (!msg.isSystem) {
        sounds.playMessageReceived();
      }
      setMessages(prev => {
        // Deduplicate by ID
        if (prev.some(m => m.id === msg.id)) return prev;
        return [...prev, msg];
      });
      setChatStatusError('');
    });

    // Bot typing indicator
    sock.on('bot:typing', ({ name }) => {
      setIsBotTyping(true);
      setTypingBotName(name);
    });
    sock.on('bot:typing:stop', () => {
      setIsBotTyping(false);
      setTypingBotName('');
    });

    // Presence list from server
    sock.on('presence:update', (list) => {
      setPresenceList(list);
    });

    // Round advanced — merge new system messages, don't wholesale replace
    sock.on('game:round_advanced', ({ round, timeLeft: newTime, minWords: newMin, activeQuestion, messages: newMsgs }) => {
      setCurrentRound(round);
      setTimeLeft(newTime);
      setMinWords(newMin);
      if (newMsgs?.length) {
        setMessages(prev => {
          const existingIds = new Set(prev.map(m => m.id));
          const additions = newMsgs.filter(m => !existingIds.has(m.id));
          return additions.length > 0 ? [...prev, ...additions] : prev;
        });
      }
    });

    // Pick result
    sock.on('game:pick:result', ({ status, strikesRemaining: sr, messages: newMsgs, efficiencyScore: eff, pickHistory: ph, lastAccusedSuspect: las, hiddenOneId: hId }) => {
      setStrikesRemaining(sr);
      if (newMsgs?.length) {
        setMessages(prev => {
          const existingIds = new Set(prev.map(m => m.id));
          const additions = newMsgs.filter(m => !existingIds.has(m.id));
          return additions.length > 0 ? [...prev, ...additions] : prev;
        });
      }
      if (ph) setPickHistory(ph);
      if (las) setLastAccusedSuspect(las);
      if (hId) setHiddenOneId(hId);
      if (status === 'VICTORY') {
        if (eff !== undefined) setEfficiencyScore(eff);
        setGameStatus('VICTORY');
        sounds.playVictory();
        confetti({ particleCount: 130, spread: 85, origin: { y: 0.6 } });
      } else if (status === 'DEFEAT') {
        if (eff !== undefined) setEfficiencyScore(eff);
        setGameStatus('DEFEAT');
        sounds.playDefeat();
      } else {
        sounds.playStrikeLost();
      }
    });

    // BUG-009 FIX: Word count violation — show visible UI feedback
    sock.on('chat:word_count_error', ({ message }) => {
      setChatWordCountError(message || 'Statement too short for current constraints.');
      setChatStatusError(message || 'Statement could not be sent.');
      setTimeout(() => setChatWordCountError(''), 4000); // auto-clear after 4s
      setTimeout(() => setChatStatusError(''), 4000);
    });

    // Error
    sock.on('error', ({ message }) => {
      console.error('[GameContext] Socket error:', message);
      setChatStatusError(message || 'Message could not be sent.');
      setTimeout(() => setChatStatusError(''), 4000);
    });

    return () => {
      sock.off('connect');
      sock.off('disconnect');
      sock.off('connect_error');
      sock.off('room:state');
      sock.off('game:started');
      sock.off('chat:message');
      sock.off('bot:typing');
      sock.off('bot:typing:stop');
      sock.off('presence:update');
      sock.off('game:round_advanced');
      sock.off('game:pick:result');
      sock.off('chat:word_count_error');
      sock.off('error');
    };
  }, []);

  // ── Presence Heartbeat (every 20s) ───────────────────────────────────────
  useEffect(() => {
    if (!activeRoomIdRef.current) return;
    const heartbeat = setInterval(() => {
      if (socketRef.current?.connected && activeRoomIdRef.current) {
        socketRef.current.emit('presence:ping', { roomId: activeRoomIdRef.current });
      }
    }, 20000);
    return () => clearInterval(heartbeat);
  }, [gameStatus]);

  // ── Identity Helpers ──────────────────────────────────────────────────────
  const randomizeIdentity = useCallback(() => {
    const persona = generateClassyPersona();
    setUserName(persona.name);
    setUserTitle(persona.title);
    const randomAvatar = AVATAR_PRESETS[Math.floor(Math.random() * AVATAR_PRESETS.length)];
    setUserAvatarId(randomAvatar.id);
  }, []);

  const randomizeRoomSecurity = useCallback((presetStyle = 'TACTICAL') => {
    const newRoomCode = generateRandomRoomCode(presetStyle);
    const newPasscode = generateRandomPasscode();
    setRoomId(newRoomCode);
    setRoomPassword(newPasscode);
  }, []);

  // ── joinRoom (for JOIN tab) ────────────────────────────────────────────────
  const joinRoom = useCallback(async (targetRoomId, passcode) => {
    const socket = await ensureSocketConnection(socketRef.current);
    return new Promise((resolve, reject) => {
      const playerPayload = {
        id: myPlayerId,
        name: userName,
        avatarId: userAvatarId,
        title: userTitle,
        isBot: false,
        isHost: false
      };

      socket.emit('room:join', {
        roomId: targetRoomId,
        passcode,
        player: playerPayload
      });

      const onJoined = ({ room }) => {
        cleanup();
        activeRoomIdRef.current = room.id;
        setHasActiveRoom(true);
        setRoomId(room.id);
        setRoomPassword(room.passcode);
        if (room.hostPlayerId) setHostPlayerId(room.hostPlayerId);
        setRoomType(room.mode);
        setDifficulty(room.difficulty);
        setTeamSize(room.teamSize);
        setSuspects(room.suspects);
        setMessages(room.messages || []);
        setGameStatus(room.status);
        resolve(room);
      };

      const onError = ({ message }) => {
        cleanup();
        reject(new Error(message || 'Failed to join room'));
      };

      const cleanup = () => {
        socket.off('room:joined', onJoined);
        socket.off('error', onError);
      };

      socket.once('room:joined', onJoined);
      socket.once('error', onError);

      setTimeout(() => {
        cleanup();
        reject(new Error('Join timed out — room may not exist or code is invalid'));
      }, 5000);
    });
  }, [myPlayerId, userName, userAvatarId, userTitle]);

  // ── createLobby (Host initializes or updates room on server) ───────────────
  const createLobby = useCallback(async (selectedMode, selectedDifficulty, selectedTeamSize, customPasscode, customRoomId) => {
    const mode = selectedMode || roomType;
    const diff = selectedDifficulty || difficulty;
    const size = selectedTeamSize || teamSize;
    const pass = customPasscode !== undefined ? customPasscode : roomPassword;
    const targetRoomId = customRoomId || roomId;

    const socket = await ensureSocketConnection(socketRef.current);

    return new Promise((resolve, reject) => {
      const config = {
        roomId: targetRoomId,
        hostId: myPlayerId,
        hostName: userName || 'Julian Sterling',
        hostTitle: userTitle || 'Lead Inquisitor',
        hostAvatarId: userAvatarId,
        mode,
        difficulty: diff,
        teamSize: size,
        passcode: pass,
        customTeammates: teammates.slice(0, size - 1),
        initialStatus: mode === 'SOLO' ? 'IN_PROGRESS' : 'LOBBY'
      };

      const cleanup = () => {
        clearTimeout(timeout);
        socket.off('room:created', onCreated);
        socket.off('error', onError);
      };
      const onCreated = (room) => {
        cleanup();
        activeRoomIdRef.current = room.id;
        setHasActiveRoom(true);
        setRoomId(room.id);
        setRoomPassword(room.passcode);
        setHostPlayerId(room.hostPlayerId || myPlayerId);
        setRoomType(room.mode);
        setDifficulty(room.difficulty);
        setTeamSize(room.teamSize);
        setSuspects(room.suspects);
        setMessages(room.messages || []);
        setGameStatus(room.status);
        resolve(room);
      };
      const onError = ({ message }) => {
        cleanup();
        reject(new Error(message || 'Unable to create the room.'));
      };
      const timeout = setTimeout(() => {
        cleanup();
        reject(new Error('Room creation timed out. Please try again.'));
      }, 6000);

      socket.once('room:created', onCreated);
      socket.once('error', onError);
      socket.emit('room:create', config);
    });
  }, [myPlayerId, userName, userTitle, userAvatarId, roomType, difficulty, teamSize, roomPassword, roomId, teammates]);

  // ── launchGameSession (Host launches chamber) ─────────────────────────────
  const launchGameSession = useCallback(() => {
    if (socketRef.current?.connected && activeRoomIdRef.current) {
      socketRef.current.emit('game:start', { roomId: activeRoomIdRef.current });
    } else {
      setGameStatus('IN_PROGRESS');
    }
  }, []);

  // ── startGame (Immediate launch or dispatch) ──────────────────────────────
  const startGame = useCallback(async (selectedMode, selectedDifficulty, selectedTeamSize, customPasscode) => {
    const mode = selectedMode || roomType;
    const diff = selectedDifficulty || difficulty;
    const size = selectedTeamSize || teamSize;
    const pass = customPasscode !== undefined ? customPasscode : roomPassword;

    if (mode === 'SOLO') {
      if (socketRef.current?.connected) {
        const config = {
          hostId: myPlayerId,
          hostName: userName || 'Julian Sterling',
          hostTitle: userTitle || 'Lead Inquisitor',
          hostAvatarId: userAvatarId,
          mode: 'SOLO', difficulty: diff, teamSize: size, passcode: pass,
          customTeammates: teammates.slice(0, size - 1),
          initialStatus: 'IN_PROGRESS'
        };
        socketRef.current.emit('room:create', config);
        return new Promise((resolve) => {
          socketRef.current.once('room:created', (room) => {
            activeRoomIdRef.current = room.id;
            setRoomId(room.id);
            setGameStatus('IN_PROGRESS');
            resolve(room);
          });
          setTimeout(() => resolve(null), 3000);
        });
      } else {
        localStartGame(mode, diff, size, pass);
      }
    } else {
      // If already in a lobby room on server, dispatch it
      if (activeRoomIdRef.current) {
        launchGameSession();
      } else {
        // Create and dispatch directly
        await createLobby(mode, diff, size, pass);
        launchGameSession();
      }
    }
  }, [myPlayerId, userName, userTitle, userAvatarId, roomType, difficulty, teamSize, roomPassword, teammates, createLobby, launchGameSession]);

  // ── Local Fallback Engine ─────────────────────────────────────────────────
  const localStartGame = (mode, diff, size, pass) => {
    let baseTimer = 60, baseWords = 4, strikes = 2;
    if (diff === 'EASY') { baseTimer = 90; baseWords = 3; strikes = Math.min(4, Math.max(2, Math.floor(size / 2))); }
    else if (diff === 'HARD') { baseTimer = 45; baseWords = 6; strikes = 1; }
    else { strikes = Math.max(2, Math.floor(size / 3)); }

    setRoomType(mode); setDifficulty(diff); setTeamSize(size);
    setStartingTimer(baseTimer); setTimeLeft(baseTimer);
    setStartingMinWords(baseWords); setMinWords(baseWords);
    setStrikesRemaining(strikes); setMaxStrikes(strikes);
    setCurrentRound(1); setCurrentQuestionIndex(0);

    const userSuspect = {
      id: 'player_user', name: userName, title: userTitle, avatarId: userAvatarId,
      personalityLabel: 'Lead Human Inquisitor', personalityIcon: '🛡️',
      quirk: 'Holds primary search warrant.', isUser: true, isBot: false,
      isCleared: false, pickScore: Math.floor(Math.random() * 15) + 5, status: 'ACTIVE'
    };

    const activeBots = teammates.slice(0, size - 1).map((t, idx) => ({
      ...t, id: `bot_${idx + 1}`, isCleared: false, status: 'ACTIVE',
      pickScore: Math.floor(Math.random() * 30) + 20
    }));

    const allSuspects = [userSuspect, ...activeBots];
    const chosenHiddenIndex = Math.floor(Math.random() * activeBots.length);
    const chosenHiddenId = activeBots[chosenHiddenIndex].id;
    setHiddenOneId(chosenHiddenId);

    const targetHidden = allSuspects.find(s => s.id === chosenHiddenId);
    if (targetHidden) targetHidden.pickScore = Math.floor(Math.random() * 20) + 70;

    setSuspects(allSuspects);
    setMessages([
      { id: `msg_sys_start_${Date.now()}`, isSystem: true,
        content: `🚨 INTERROGATION CELL SECURED [${mode} // ${size} OPERATIVES // ${diff}]. ALL AGENTS MUST OBSERVE CONSTRAINTS.`,
        timestamp: new Date().toLocaleTimeString(), tier: 1 },
      { id: `msg_sys_q_${Date.now()}`, isSystem: true, isQuestion: true,
        content: `📋 TIER 1 BASELINE: "${TIER_QUESTIONS[0].text}"`,
        timestamp: new Date().toLocaleTimeString(), tier: 1 }
    ]);
    sounds.dispatchVoice('Interrogation protocol initiated. Identify the hidden operative.');
    setGameStatus('IN_PROGRESS');
  };

  // ── advanceToNextRound ─────────────────────────────────────────────────────
  const advanceToNextRound = useCallback(async () => {
    // Try socket first
    if (socketRef.current?.connected && activeRoomIdRef.current) {
      socketRef.current.emit('game:advance_round', { roomId: activeRoomIdRef.current });
      return;
    }

    // Local fallback — CSP scaling per spec
    setCurrentRound((prevRound) => {
      const nextRound = prevRound + 1;
      const newTime = Math.max(15, startingTimer - 5 * (nextRound - 1));
      setTimeLeft(newTime);
      setMinWords(prev => prev + 5); // +5 words per round per spec
      const nextQIndex = Math.min(nextRound - 1, TIER_QUESTIONS.length - 1);
      setCurrentQuestionIndex(nextQIndex);
      const nextQ = TIER_QUESTIONS[nextQIndex];
      setMessages(prev => [
        ...prev,
        { id: `msg_escalate_${Date.now()}`, isSystem: true,
          content: `⚡ CYCLE ${nextRound} ESCALATION! Timer: ${newTime}s.`,
          timestamp: new Date().toLocaleTimeString(), tier: nextQ.tier },
        { id: `msg_q_${Date.now()}`, isSystem: true, isQuestion: true,
          content: `📋 TIER ${nextQ.tier} INQUIRY: "${nextQ.text}"`,
          timestamp: new Date().toLocaleTimeString(), tier: nextQ.tier }
      ]);
      return nextRound;
    });
  }, [startingTimer]);

  // ── Timer Tick (Only Host triggers round advancement) ─────────────────────
  useEffect(() => {
    if (gameStatus !== 'IN_PROGRESS') return;
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          if (isHost) {
            advanceToNextRound();
          }
          return startingTimer || 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [gameStatus, isHost, startingTimer, advanceToNextRound]);

  // ── sendMessage ────────────────────────────────────────────────────────────
  const sendMessage = useCallback((text) => {
    if (!text.trim()) return;

    // Route through Socket.IO if connected and in a live room
    if (socketRef.current?.connected && activeRoomIdRef.current) {
      socketRef.current.emit('chat:send', {
        roomId: activeRoomIdRef.current,
        message: {
          senderId: myPlayerId,
          senderName: userName,
          avatarId: userAvatarId,
          personalityIcon: '🛡️',
          content: text
        }
      });
      return;
    }

    // Local fallback (offline mode)
    sounds.playMessageSent();
    const randomPickScore = Math.floor(Math.random() * 18) + 8;
    const newMsg = {
      id: `msg_user_${Date.now()}`,
      senderId: myPlayerId, senderName: userName, avatarId: userAvatarId,
      personalityIcon: '🛡️', isUser: true, isBot: false, content: text,
      timestamp: new Date().toLocaleTimeString(),
      responseTimeSec: (Math.random() * 1.5 + 1.2).toFixed(1),
      pickScore: randomPickScore, broadcastTo: `${suspects.length} Operatives`
    };
    setMessages(prev => [...prev, newMsg]);

    // Local bot simulation
    const activeBots = suspects.filter(s => s.isBot && !s.isCleared);
    if (activeBots.length === 0) return;

    // Prioritize targeted @mention in local fallback
    let chosenBot = null;
    const lowerText = text.toLowerCase();
    for (const b of activeBots) {
      if (lowerText.includes(`@${b.name.toLowerCase()}`) || lowerText.includes(b.name.toLowerCase())) {
        chosenBot = b;
        break;
      }
    }
    if (!chosenBot) {
      chosenBot = activeBots[Math.floor(Math.random() * activeBots.length)];
    }

    setIsBotTyping(true);
    setTypingBotName(chosenBot.name);

    const delay1 = Math.floor(Math.random() * 1400) + 1500;
    setTimeout(() => {
      setIsBotTyping(false);
      sounds.playMessageReceived();
      const botScore = chosenBot.id === hiddenOneId
        ? Math.floor(Math.random() * 25) + 70
        : Math.floor(Math.random() * 20) + 25;
      const personalityObj = PERSONALITIES.find(p => p.id === chosenBot.personalityId) || PERSONALITIES[0];
      const reply = personalityObj.speechSamples[Math.floor(Math.random() * personalityObj.speechSamples.length)];
      const botReply = {
        id: `msg_bot_${Date.now()}`, senderId: chosenBot.id, senderName: chosenBot.name,
        avatarId: chosenBot.avatarId, personalityIcon: chosenBot.personalityIcon || personalityObj.icon,
        isUser: false, isBot: true, content: reply,
        timestamp: new Date().toLocaleTimeString(),
        responseTimeSec: (delay1 / 1000).toFixed(1), pickScore: botScore,
        broadcastTo: `${suspects.length} Operatives`
      };
      setSuspects(prev => prev.map(s => s.id === chosenBot.id ? { ...s, pickScore: botScore } : s));
      setMessages(prev => [...prev, botReply]);
    }, delay1);
  }, [myPlayerId, userName, userAvatarId, suspects, hiddenOneId]);

  // ── executePick ──────────────────────────────────────────────────────────
  const executePick = useCallback((suspectId) => {
    const targetSuspect = suspects.find(s => s.id === suspectId);
    if (!targetSuspect || targetSuspect.isCleared) return;

    setLastAccusedSuspect(targetSuspect);
    setActiveAccuseModal(null);

    // Route through socket if connected
    if (socketRef.current?.connected && activeRoomIdRef.current) {
      socketRef.current.emit('game:pick', { roomId: activeRoomIdRef.current, suspectId });
      return;
    }

    // Local fallback pick
    const activeSuspectsBefore = suspects.filter(s => !s.isCleared && !s.isUser).length;

    if (suspectId === hiddenOneId) {
      const basePoints  = difficulty === 'HARD' ? 5000 : difficulty === 'MEDIUM' ? 3500 : 2000;
      const strikeBonus  = strikesRemaining * 400;
      const msgPenalty   = Math.min(messages.length * 12, 1500);
      const roundPenalty = (currentRound - 1) * 150;
      const calculatedScore = Math.max(0, basePoints + strikeBonus - msgPenalty - roundPenalty);
      setEfficiencyScore(calculatedScore);
      setGameStatus('VICTORY');
      sounds.playVictory();
      sounds.dispatchVoice('Biometric lock confirmed. Disguised human identified. Victory achieved.');
      confetti({ particleCount: 130, spread: 85, origin: { y: 0.6 } });

      setPickHistory(prev => [...prev, {
        round: currentRound,
        suspectId,
        suspectName: targetSuspect.name,
        avatarId: targetSuspect.avatarId,
        isCorrect: true,
        strikesRemaining,
        remainingSuspects: 0,
        searchSpacePruned: `${activeSuspectsBefore} -> 1 (TARGET UNMASKED)`,
        entropyReduction: '100%',
        timestamp: new Date().toLocaleTimeString()
      }]);

      setMessages(prev => [...prev, {
        id: `msg_vic_${Date.now()}`, isSystem: true,
        content: `🎉 UNMASKED! ${targetSuspect.name} identified as THE HIDDEN ONE! Score: ${calculatedScore}`,
        timestamp: new Date().toLocaleTimeString()
      }]);
    } else {
      const newStrikes = strikesRemaining - 1;
      setStrikesRemaining(newStrikes);
      setSuspects(prev => prev.map(s => s.id === suspectId ? { ...s, isCleared: true, status: 'CLEARED' } : s));
      const remainingSuspects = Math.max(1, activeSuspectsBefore - 1);

      setPickHistory(prev => [...prev, {
        round: currentRound,
        suspectId,
        suspectName: targetSuspect.name,
        avatarId: targetSuspect.avatarId,
        isCorrect: false,
        strikesRemaining: newStrikes,
        remainingSuspects,
        searchSpacePruned: `${activeSuspectsBefore} -> ${remainingSuspects}`,
        entropyReduction: `${Math.round((1 / activeSuspectsBefore) * 100)}%`,
        timestamp: new Date().toLocaleTimeString()
      }]);

      if (newStrikes <= 0) {
        const hiddenSuspect = suspects.find(s => s.id === hiddenOneId);
        setGameStatus('DEFEAT');
        sounds.playDefeat();
        sounds.dispatchVoice('All strikes depleted. Chamber compromised. Mission failed.');
        setMessages(prev => [...prev, {
          id: `msg_def_${Date.now()}`, isSystem: true,
          content: `💀 STRIKES EXHAUSTED! Hidden One: ${hiddenSuspect?.name || 'Unknown'}`,
          timestamp: new Date().toLocaleTimeString()
        }]);
      } else {
        sounds.playStrikeLost();
        sounds.dispatchVoice(`Incorrect accusation. Suspect cleared. ${newStrikes} strike remaining.`);
        setMessages(prev => [...prev, {
          id: `msg_err_${Date.now()}`, isSystem: true,
          content: `❌ WRONG! ${targetSuspect.name} is INNOCENT. [${newStrikes} Strikes Left]`,
          timestamp: new Date().toLocaleTimeString()
        }]);
      }
    }
  }, [suspects, hiddenOneId, strikesRemaining, difficulty, messages.length, currentRound]);

  // ── resetGame ─────────────────────────────────────────────────────────────
  const resetGame = useCallback(() => {
    activeRoomIdRef.current = null;
    setHasActiveRoom(false);
    setGameStatus('LOBBY');
    setLastAccusedSuspect(null);
    setEfficiencyScore(0);
    setInspectingDossierSuspect(null);
    setPresenceList([]);
    setChatWordCountError('');
    setIsBotTyping(false);
    setTypingBotName('');
    setCurrentRound(1);
    setMessages([]);
    setPerksUsed({ timeDilation: false, deepScan: false, crossExamine: false });
    setPinnedEvidenceIds([]);
  }, []);

  // ── Tactical Investigation Perks ───────────────────────────────────────────
  const togglePinEvidence = useCallback((messageId) => {
    setPinnedEvidenceIds(prev =>
      prev.includes(messageId) ? prev.filter(id => id !== messageId) : [...prev, messageId]
    );
  }, []);

  const usePerk = useCallback((perkName) => {
    if (perksUsed[perkName]) return false;

    sounds.playPerkActivated();
    setPerksUsed(prev => ({ ...prev, [perkName]: true }));

    if (perkName === 'timeDilation') {
      setTimeLeft(prev => prev + 20);
      sounds.dispatchVoice('Time dilation protocol active. 20 seconds added.');
      setMessages(prev => [
        ...prev,
        {
          id: `msg_perk_${Date.now()}`,
          isSystem: true,
          content: '⏳ INVESTIGATOR PERK TRIGGERED: Time Dilation granted +20s interrogation window extension!',
          timestamp: new Date().toLocaleTimeString()
        }
      ]);
      return true;
    }

    if (perkName === 'deepScan') {
      const activeBots = suspects.filter(s => s.isBot && !s.isCleared);
      const target = activeBots.reduce((max, b) => ((b.pickScore || 0) > (max.pickScore || 0) ? b : max), activeBots[0]);
      if (target) {
        const isHidden = target.id === hiddenOneId;
        const reasons = isHidden
          ? ['High evasion word density (>28%)', 'Response latency jitter anomaly', 'Defensive phrasing cluster']
          : ['Grounded cadence rhythm', 'Low syntactic deflection', 'Consistent response latency'];
        sounds.dispatchVoice('Deep forensic scan completed. Diagnostics updated.');
        setMessages(prev => [
          ...prev,
          {
            id: `msg_scan_${Date.now()}`,
            isSystem: true,
            content: `🔬 FORENSIC DEEP SCAN on [${target.name}]: Suspicion Level: ${target.pickScore || 45}% | Diagnostics: ${reasons.join(' • ')}`,
            timestamp: new Date().toLocaleTimeString()
          }
        ]);
      }
      return true;
    }

    if (perkName === 'crossExamine') {
      const activeBots = suspects.filter(s => s.isBot && !s.isCleared);
      if (activeBots.length >= 2) {
        const botA = activeBots[0];
        const botB = activeBots[1];
        sounds.dispatchVoice('Cross examination protocol initiated.');
        setMessages(prev => [
          ...prev,
          {
            id: `msg_cross_${Date.now()}`,
            isSystem: true,
            content: `⚔️ CROSS-EXAMINATION COMPELLED: [${botA.name}] vs [${botB.name}] timeline confrontation!`,
            timestamp: new Date().toLocaleTimeString()
          }
        ]);
        sendMessage(`@${botA.name} and @${botB.name}, your alibis conflict! Explain your whereabouts during the security breach.`);
      }
      return true;
    }

    return false;
  }, [perksUsed, suspects, hiddenOneId, sendMessage]);

  const activeQuestion = TIER_QUESTIONS[currentQuestionIndex] || TIER_QUESTIONS[0];

  return (
    <GameContext.Provider value={{
      // Identity & Multiplayer Roles
      myPlayerId, hostPlayerId, isHost,
      // Identity
      userName, setUserName, userTitle, setUserTitle, userAvatarId, setUserAvatarId, randomizeIdentity,
      // Teammates
      teammates, setTeammates, updateTeammate, randomizeSingleTeammate, randomizeTeammates,
      // Room
      roomId, setRoomId, roomPassword, setRoomPassword, isPrivateRoom, setIsPrivateRoom,
      randomizeRoomSecurity, hasActiveRoom, isBackendConnected, isSocketConnected, socketEpoch,
      // Game State
      roomType, setRoomType, difficulty, setDifficulty, teamSize, setTeamSize,
      gameStatus, setGameStatus, startGame, createLobby, launchGameSession, joinRoom, resetGame,
      // CSP
      currentRound, timeLeft, startingTimer, minWords, activeQuestion, advanceToNextRound,
      // Suspects & Strikes
      suspects, hiddenOneId, strikesRemaining, maxStrikes, executePick,
      lastAccusedSuspect, efficiencyScore, activeAccuseModal, setActiveAccuseModal,
      inspectingDossierSuspect, setInspectingDossierSuspect,
      pickHistory, lastCompletedCase, setLastCompletedCase,
      // Tactical Perks & Evidence Pinboard
      perksUsed, usePerk, pinnedEvidenceIds, togglePinEvidence,
      // Case Dossier Tags & Detective Field Notes
      suspectTags, setSuspectTag, suspectNotes, setSuspectNote,
      // Master Audio & Voice Toggles
      isAudioMuted, isVoiceMuted, toggleAudio, toggleVoice,
      // Chat
    messages, sendMessage, isBotTyping, typingBotName, chatWordCountError,
    chatStatusError,
      // Presence
      presenceList,
    }}>
      {children}
    </GameContext.Provider>
  );
};
