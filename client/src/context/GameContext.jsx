import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import confetti from 'canvas-confetti';
import { AVATAR_PRESETS, getAvatarById } from '../data/avatars';
import { generateClassyName, generateClassyPersona, PERSONALITIES } from '../data/names';
import { TIER_QUESTIONS, INITIAL_SUSPECTS, INITIAL_MESSAGES } from '../data/mockData';

const GameContext = createContext();

export const useGame = () => {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
};

export const GameProvider = ({ children }) => {
  // 1. User / Leader Profile
  const [userName, setUserName] = useState('Julian Sterling');
  const [userTitle, setUserTitle] = useState('Lead Inquisitor');
  const [userAvatarId, setUserAvatarId] = useState('avatar_noir_fedora');

  // 2. Room Configuration & Security
  const [roomId, setRoomId] = useState('ROOM-7842');
  const [roomPassword, setRoomPassword] = useState('4821');
  const [isPrivateRoom, setIsPrivateRoom] = useState(false);
  const [roomType, setRoomType] = useState('AI_INFILTRATOR'); // 'SOLO' | 'AI_INFILTRATOR' | 'ALL_HUMAN'
  const [difficulty, setDifficulty] = useState('MEDIUM'); // 'EASY' | 'MEDIUM' | 'HARD'
  const [teamSize, setTeamSize] = useState(4); // 3 to 8 operatives
  const [gameStatus, setGameStatus] = useState('LOBBY'); // 'LOBBY' | 'IN_PROGRESS' | 'VICTORY' | 'DEFEAT'
  
  // 3. Live Teammate Roster State (Configured in Lobby)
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
        slotType: 'BOT', // 'BOT' | 'HUMAN_OPEN'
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

  // Sync teammates when teamSize or userAvatarId changes
  useEffect(() => {
    setTeammates((prev) => {
      const neededCount = teamSize - 1;
      const availableAvatars = AVATAR_PRESETS.filter(a => a.id !== userAvatarId);

      if (prev.length === neededCount) {
        return prev;
      }
      if (prev.length < neededCount) {
        const added = [];
        for (let i = prev.length + 1; i <= neededCount; i++) {
          const persona = generateClassyPersona();
          const avatar = availableAvatars[(i - 1) % availableAvatars.length];
          added.push({
            id: `bot_${i}`,
            name: persona.name,
            title: persona.title,
            avatarId: avatar.id,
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
        return [...prev, ...added];
      }
      return prev.slice(0, neededCount);
    });
  }, [teamSize, userAvatarId, generateInitialTeammates]);

  // Update a single teammate by ID
  const updateTeammate = useCallback((id, updates) => {
    setTeammates((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updates } : t))
    );
  }, []);

  // Randomize a single teammate
  const randomizeSingleTeammate = useCallback((id) => {
    const availableAvatars = AVATAR_PRESETS.filter(a => a.id !== userAvatarId);
    setTeammates((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          const persona = generateClassyPersona();
          const randomAvatar = availableAvatars[Math.floor(Math.random() * availableAvatars.length)];
          return {
            ...t,
            name: persona.name,
            title: persona.title,
            avatarId: randomAvatar.id,
            personalityId: persona.personalityId,
            personalityLabel: persona.personalityLabel,
            personalityIcon: persona.personalityIcon,
            quirk: persona.quirk,
            pickScore: Math.floor(Math.random() * 30) + 20
          };
        }
        return t;
      })
    );
  }, [userAvatarId]);

  // Randomize all teammates in the lobby
  const randomizeTeammates = useCallback(() => {
    const availableAvatars = AVATAR_PRESETS.filter(a => a.id !== userAvatarId);
    const updated = teammates.map((t, idx) => {
      const persona = generateClassyPersona();
      const avatar = availableAvatars[idx % availableAvatars.length];
      return {
        ...t,
        name: persona.name,
        title: persona.title,
        avatarId: avatar.id,
        personalityId: persona.personalityId,
        personalityLabel: persona.personalityLabel,
        personalityIcon: persona.personalityIcon,
        quirk: persona.quirk,
        pickScore: Math.floor(Math.random() * 30) + 20
      };
    });
    setTeammates(updated);
  }, [teammates, userAvatarId]);

  // 4. Dynamic CSP Scaling Variables (Practical Conversational Limits)
  const [currentRound, setCurrentRound] = useState(1);
  const [timeLeft, setTimeLeft] = useState(60);
  const [startingTimer, setStartingTimer] = useState(60);
  const [minWords, setMinWords] = useState(4);
  const [startingMinWords, setStartingMinWords] = useState(4);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  // 5. Suspects & Hidden One State
  const [suspects, setSuspects] = useState(INITIAL_SUSPECTS);
  const [hiddenOneId, setHiddenOneId] = useState('bot_2');
  const [strikesRemaining, setStrikesRemaining] = useState(2);
  const [maxStrikes, setMaxStrikes] = useState(2);
  const [lastAccusedSuspect, setLastAccusedSuspect] = useState(null);
  const [efficiencyScore, setEfficiencyScore] = useState(0);

  // 6. Chat & Typing Indicator
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [isBotTyping, setIsBotTyping] = useState(false);
  const [typingBotName, setTypingBotName] = useState('');
  const [activeAccuseModal, setActiveAccuseModal] = useState(null);
  const [inspectingDossierSuspect, setInspectingDossierSuspect] = useState(null);

  const timerRef = useRef(null);

  // Randomize Player Identity
  const randomizeIdentity = useCallback(() => {
    const persona = generateClassyPersona();
    setUserName(persona.name);
    setUserTitle(persona.title);
    const randomAvatar = AVATAR_PRESETS[Math.floor(Math.random() * AVATAR_PRESETS.length)];
    setUserAvatarId(randomAvatar.id);
  }, []);

  // Randomize Room Code & Password
  const randomizeRoomSecurity = useCallback(() => {
    const newRoomCode = `ROOM-${Math.floor(Math.random() * 8999) + 1000}`;
    const newPasscode = `${Math.floor(Math.random() * 8999) + 1000}`;
    setRoomId(newRoomCode);
    setRoomPassword(newPasscode);
  }, []);

  // Initialize and Launch Game Session
  const startGame = useCallback((selectedMode, selectedDifficulty, selectedTeamSize, customPasscode) => {
    const mode = selectedMode || roomType;
    const diff = selectedDifficulty || difficulty;
    const size = selectedTeamSize || teamSize;

    if (customPasscode !== undefined) {
      setRoomPassword(customPasscode);
    }

    let baseTimer = 60;
    let baseWords = 4; // Practical baseline (4 words)
    let strikes = 2;

    if (diff === 'EASY') {
      baseTimer = 90;
      baseWords = 3; // 3 words
      strikes = Math.min(4, Math.max(2, Math.floor(size / 2)));
    } else if (diff === 'MEDIUM') {
      baseTimer = 60;
      baseWords = 4; // 4 words
      strikes = Math.max(2, Math.floor(size / 3));
    } else if (diff === 'HARD') {
      baseTimer = 45;
      baseWords = 6; // 6 words
      strikes = 1;
    }

    setRoomType(mode);
    setDifficulty(diff);
    setTeamSize(size);
    setStartingTimer(baseTimer);
    setTimeLeft(baseTimer);
    setStartingMinWords(baseWords);
    setMinWords(baseWords);
    setStrikesRemaining(strikes);
    setMaxStrikes(strikes);
    setCurrentRound(1);
    setCurrentQuestionIndex(0);

    // Setup Active Suspects from Customized Lobby Teammates
    const userSuspect = {
      id: 'player_user',
      name: userName || 'Julian Sterling',
      title: userTitle || 'Lead Inquisitor',
      avatarId: userAvatarId,
      personalityLabel: 'Lead Human Inquisitor',
      personalityIcon: '🛡️',
      quirk: 'Holds primary search warrant and leads formal accusation picks.',
      isUser: true,
      isBot: false,
      isCleared: false,
      pickScore: Math.floor(Math.random() * 15) + 5,
      status: 'ACTIVE'
    };

    const activeBots = teammates.slice(0, size - 1).map((t, idx) => ({
      ...t,
      id: `bot_${idx + 1}`,
      isCleared: false,
      status: 'ACTIVE',
      pickScore: Math.floor(Math.random() * 30) + 20
    }));

    const allSuspects = [userSuspect, ...activeBots];

    // Secretly pick 1 bot as The Hidden One
    const chosenHiddenIndex = Math.floor(Math.random() * activeBots.length);
    const chosenHiddenId = activeBots[chosenHiddenIndex].id;
    setHiddenOneId(chosenHiddenId);

    // Elevate initial score for Hidden One
    const targetHidden = allSuspects.find(s => s.id === chosenHiddenId);
    if (targetHidden) {
      targetHidden.pickScore = Math.floor(Math.random() * 20) + 70;
    }

    setSuspects(allSuspects);

    // Reset Chat Messages
    setMessages([
      {
        id: `msg_sys_start_${Date.now()}`,
        isSystem: true,
        content: `🚨 INTERROGATION CELL SECURED [${mode} // ${size} OPERATIVES // ${diff}]. ALL AGENTS MUST OBSERVE CONSTRAINTS.`,
        timestamp: new Date().toLocaleTimeString(),
        tier: 1
      },
      {
        id: `msg_sys_q_${Date.now()}`,
        isSystem: true,
        isQuestion: true,
        content: `📋 TIER 1 BASELINE: "${TIER_QUESTIONS[0].text}"`,
        timestamp: new Date().toLocaleTimeString(),
        tier: 1
      }
    ]);

    setGameStatus('IN_PROGRESS');
  }, [userName, userTitle, userAvatarId, roomType, difficulty, teamSize, teammates]);

  // Round Escalation Logic (Practical +1 Word per Round)
  const advanceToNextRound = useCallback(() => {
    setCurrentRound((prevRound) => {
      const nextRound = prevRound + 1;
      const newTime = Math.max(15, startingTimer - 5 * (nextRound - 1));
      const newMinWords = Math.min(12, startingMinWords + (nextRound - 1));
      
      setTimeLeft(newTime);
      setMinWords(newMinWords);

      const nextQIndex = Math.min(nextRound - 1, TIER_QUESTIONS.length - 1);
      setCurrentQuestionIndex(nextQIndex);
      const nextQ = TIER_QUESTIONS[nextQIndex];

      setMessages((prev) => [
        ...prev,
        {
          id: `msg_escalate_${Date.now()}`,
          isSystem: true,
          content: `⚡ CYCLE ${nextRound} ESCALATION! Timer: ${newTime}s. Min words: ${newMinWords}.`,
          timestamp: new Date().toLocaleTimeString(),
          tier: nextQ.tier
        },
        {
          id: `msg_q_${Date.now()}`,
          isSystem: true,
          isQuestion: true,
          content: `📋 TIER ${nextQ.tier} INQUIRY: "${nextQ.text}"`,
          timestamp: new Date().toLocaleTimeString(),
          tier: nextQ.tier
        }
      ]);

      return nextRound;
    });
  }, [startingTimer, startingMinWords]);

  // Timer Tick
  useEffect(() => {
    if (gameStatus !== 'IN_PROGRESS') return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          advanceToNextRound();
          return startingTimer;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [gameStatus, advanceToNextRound, startingTimer]);

  // Multi-Party Discussion Broadcast & Conversational Reaction Engine
  const sendMessage = useCallback((text) => {
    if (!text.trim()) return;

    const randomPickScore = Math.floor(Math.random() * 18) + 8;

    const newMsg = {
      id: `msg_user_${Date.now()}`,
      senderId: 'player_user',
      senderName: userName,
      avatarId: userAvatarId,
      personalityIcon: '🛡️',
      isUser: true,
      isBot: false,
      content: text,
      timestamp: new Date().toLocaleTimeString(),
      responseTimeSec: (Math.random() * 1.5 + 1.2).toFixed(1),
      pickScore: randomPickScore,
      broadcastTo: `${suspects.length} Operatives`
    };

    setMessages((prev) => [...prev, newMsg]);

    const activeBots = suspects.filter(s => s.isBot && !s.isCleared);
    if (activeBots.length === 0) return;

    // 1st Bot Primary Reply
    const chosenBot1 = activeBots[Math.floor(Math.random() * activeBots.length)];
    setIsBotTyping(true);
    setTypingBotName(chosenBot1.name);

    const delay1 = Math.floor(Math.random() * 1400) + 1500;
    setTimeout(() => {
      setIsBotTyping(false);

      const botScore1 = chosenBot1.id === hiddenOneId 
        ? Math.floor(Math.random() * 25) + 70
        : Math.floor(Math.random() * 20) + 25;

      const personalityObj1 = PERSONALITIES.find(p => p.id === chosenBot1.personalityId) || PERSONALITIES[0];
      const speechList1 = personalityObj1.speechSamples;
      const selectedReply1 = speechList1[Math.floor(Math.random() * speechList1.length)];

      const botReply1 = {
        id: `msg_bot_${Date.now()}`,
        senderId: chosenBot1.id,
        senderName: chosenBot1.name,
        avatarId: chosenBot1.avatarId,
        personalityIcon: chosenBot1.personalityIcon || personalityObj1.icon,
        isUser: false,
        isBot: true,
        content: selectedReply1,
        timestamp: new Date().toLocaleTimeString(),
        responseTimeSec: (delay1 / 1000).toFixed(1),
        pickScore: botScore1,
        broadcastTo: `${suspects.length} Operatives`
      };

      setSuspects((prev) =>
        prev.map(s => s.id === chosenBot1.id ? { ...s, pickScore: botScore1 } : s)
      );

      setMessages((prev) => [...prev, botReply1]);

      // 2nd Bot Cross-Talk Reply (60% probability for genuine multi-party chat room feel)
      const remainingBots = activeBots.filter(b => b.id !== chosenBot1.id);
      if (remainingBots.length > 0 && Math.random() > 0.35) {
        const chosenBot2 = remainingBots[Math.floor(Math.random() * remainingBots.length)];

        setTimeout(() => {
          setIsBotTyping(true);
          setTypingBotName(chosenBot2.name);

          const delay2 = Math.floor(Math.random() * 1600) + 1600;
          setTimeout(() => {
            setIsBotTyping(false);

            const botScore2 = chosenBot2.id === hiddenOneId 
              ? Math.floor(Math.random() * 25) + 72
              : Math.floor(Math.random() * 20) + 22;

            const personalityObj2 = PERSONALITIES.find(p => p.id === chosenBot2.personalityId) || PERSONALITIES[1];
            
            // Contextual Cross-Talk statements
            const crossTalkSamples = [
              `I noticed ${chosenBot1.name}'s timestamp doesn't fully align with the central corridor feed.`,
              `Regarding ${userName}'s statement: I observed standard badge activity in Sector 4.`,
              `Let us not jump to premature conclusions before reviewing the cycle inquiry logs.`,
              `That explanation seems plausible, but someone still accessed the override console.`
            ];

            const selectedReply2 = crossTalkSamples[Math.floor(Math.random() * crossTalkSamples.length)];

            const botReply2 = {
              id: `msg_bot_cross_${Date.now()}`,
              senderId: chosenBot2.id,
              senderName: chosenBot2.name,
              avatarId: chosenBot2.avatarId,
              personalityIcon: chosenBot2.personalityIcon || personalityObj2.icon,
              isUser: false,
              isBot: true,
              content: selectedReply2,
              timestamp: new Date().toLocaleTimeString(),
              responseTimeSec: (delay2 / 1000).toFixed(1),
              pickScore: botScore2,
              broadcastTo: `${suspects.length} Operatives`
            };

            setSuspects((prev) =>
              prev.map(s => s.id === chosenBot2.id ? { ...s, pickScore: botScore2 } : s)
            );

            setMessages((prev) => [...prev, botReply2]);
          }, delay2);
        }, 1200);
      }
    }, delay1);
  }, [userName, userAvatarId, suspects, hiddenOneId]);

  // Execute Pick
  const executePick = useCallback((suspectId) => {
    const targetSuspect = suspects.find(s => s.id === suspectId);
    if (!targetSuspect || targetSuspect.isCleared) return;

    setLastAccusedSuspect(targetSuspect);
    setActiveAccuseModal(null);

    if (suspectId === hiddenOneId) {
      const basePoints = difficulty === 'HARD' ? 5000 : difficulty === 'MEDIUM' ? 3500 : 2000;
      const calculatedScore = Math.max(0, basePoints - (messages.length * 15) + (strikesRemaining * 300));
      
      setEfficiencyScore(calculatedScore);
      setGameStatus('VICTORY');

      confetti({
        particleCount: 130,
        spread: 85,
        origin: { y: 0.6 }
      });

      setMessages((prev) => [
        ...prev,
        {
          id: `msg_vic_${Date.now()}`,
          isSystem: true,
          content: `🎉 UNMASKED! ${targetSuspect.name} was successfully identified as THE HIDDEN ONE! Efficiency Score: ${calculatedScore}`,
          timestamp: new Date().toLocaleTimeString()
        }
      ]);
    } else {
      const newStrikes = strikesRemaining - 1;
      setStrikesRemaining(newStrikes);

      setSuspects((prev) =>
        prev.map(s => s.id === suspectId ? { ...s, isCleared: true, status: 'CLEARED' } : s)
      );

      if (newStrikes <= 0) {
        const hiddenSuspect = suspects.find(s => s.id === hiddenOneId);
        setGameStatus('DEFEAT');

        setMessages((prev) => [
          ...prev,
          {
            id: `msg_def_${Date.now()}`,
            isSystem: true,
            content: `💀 STRIKES EXHAUSTED! The Hidden One has escaped. True identity unmasked: ${hiddenSuspect?.name || 'Unknown'}.`,
            timestamp: new Date().toLocaleTimeString()
          }
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `msg_err_${Date.now()}`,
            isSystem: true,
            content: `❌ INCORRECT ACCUSATION! ${targetSuspect.name} is INNOCENT and stamped CLEARED. [${newStrikes} Strikes Left]`,
            timestamp: new Date().toLocaleTimeString()
          }
        ]);
      }
    }
  }, [suspects, hiddenOneId, strikesRemaining, difficulty, messages.length]);

  // Reset Game
  const resetGame = useCallback(() => {
    setGameStatus('LOBBY');
    setLastAccusedSuspect(null);
    setEfficiencyScore(0);
    setInspectingDossierSuspect(null);
  }, []);

  const activeQuestion = TIER_QUESTIONS[currentQuestionIndex] || TIER_QUESTIONS[0];

  return (
    <GameContext.Provider
      value={{
        // User Identity
        userName,
        setUserName,
        userTitle,
        setUserTitle,
        userAvatarId,
        setUserAvatarId,
        randomizeIdentity,
        // Live Teammates Roster
        teammates,
        setTeammates,
        updateTeammate,
        randomizeSingleTeammate,
        randomizeTeammates,
        // Room Security & Password
        roomId,
        setRoomId,
        roomPassword,
        setRoomPassword,
        isPrivateRoom,
        setIsPrivateRoom,
        randomizeRoomSecurity,
        // Game State & Team Size
        roomType,
        setRoomType,
        difficulty,
        setDifficulty,
        teamSize,
        setTeamSize,
        gameStatus,
        setGameStatus,
        startGame,
        resetGame,
        // CSP & Escalation
        currentRound,
        timeLeft,
        startingTimer,
        minWords,
        activeQuestion,
        advanceToNextRound,
        // Suspects & Strikes
        suspects,
        hiddenOneId,
        strikesRemaining,
        maxStrikes,
        executePick,
        lastAccusedSuspect,
        efficiencyScore,
        activeAccuseModal,
        setActiveAccuseModal,
        inspectingDossierSuspect,
        setInspectingDossierSuspect,
        // Chat
        messages,
        sendMessage,
        isBotTyping,
        typingBotName
      }}
    >
      {children}
    </GameContext.Provider>
  );
};
