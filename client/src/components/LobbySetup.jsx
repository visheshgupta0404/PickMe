import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useGame } from '../context/GameContext';
import { AvatarSelector } from './AvatarSelector';
import { NameGenerator } from './NameGenerator';
import { TeammateEditorModal } from './TeammateEditorModal';
import { RoomCodeSelector } from './RoomCodeSelector';
import { getAvatarById } from '../data/avatars';
import { ShieldAlert, Bot, Users, User, Play, Crosshair, Gauge, Terminal, Lock, KeyRound, UserPlus, Dices, Copy, Check, Sparkles, Edit3, Settings2, Wifi, AlertTriangle, Radio, Zap, ChevronDown, ChevronUp, Sliders } from 'lucide-react';
import { sounds } from '../utils/soundEffects';

export const LobbySetup = () => {
  const navigate = useNavigate();
  const {
    userName,
    setUserName,
    userTitle,
    setUserTitle,
    userAvatarId,
    setUserAvatarId,
    randomizeIdentity,
    teammates,
    updateTeammate,
    randomizeSingleTeammate,
    randomizeTeammates,
    roomType,
    setRoomType,
    difficulty,
    setDifficulty,
    teamSize,
    setTeamSize,
    roomId,
    setRoomId,
    roomPassword,
    setRoomPassword,
    randomizeRoomSecurity,
    gameStatus,
    startGame,
    createLobby,
    launchGameSession,
    joinRoom,
    isHost,
    myPlayerId,
    suspects,
    isSocketConnected,
    socketEpoch
  } = useGame();

  const [activeTab, setActiveTab] = useState('CREATE');
  const [joinRoomId, setJoinRoomId] = useState('');
  const [joinPasscode, setJoinPasscode] = useState('');
  const [copied, setCopied] = useState(false);
  const [editingTeammate, setEditingTeammate] = useState(null);
  const [isLaunching, setIsLaunching] = useState(false); // loading state
  const [joinError, setJoinError] = useState(''); // join error feedback
  const [hasJoinedRoom, setHasJoinedRoom] = useState(false);
  const [showAdvancedConfig, setShowAdvancedConfig] = useState(false);

  // Synchronized Navigation: When game starts, all operatives in room transition together
  useEffect(() => {
    if (gameStatus === 'IN_PROGRESS') {
      navigate('/chamber');
    }
  }, [gameStatus, navigate]);

  // Host Lobby Auto-Creation: Ensures Room ID and Passcode are live on server immediately without loops
  const lastSyncedRef = useRef(null);
  useEffect(() => {
    if (activeTab === 'CREATE' && isSocketConnected && !hasJoinedRoom) {
      const configKey = `${socketEpoch}_${roomId}_${roomPassword}_${roomType}_${difficulty}_${teamSize}`;
      if (lastSyncedRef.current === configKey) return;
      lastSyncedRef.current = configKey;
      createLobby(roomType, difficulty, teamSize, roomPassword, roomId);
    }
  }, [socketEpoch, activeTab, isSocketConnected, roomType, difficulty, teamSize, roomPassword, roomId, hasJoinedRoom, createLobby]);

  const GAME_MODES = [
    {
      id: 'AI_INFILTRATOR',
      name: 'AI Infiltrator Protocol',
      icon: Bot,
      tag: 'RECOMMENDED',
      desc: 'Blended syndicate chamber with real humans & AI personas. One secret entity is disguised. Real-time ML classifier is active.'
    },
    {
      id: 'SOLO',
      name: 'Solo Interrogation Cell',
      icon: User,
      tag: 'INSTANT PLAY',
      desc: 'Single-player tactical interrogation. You vs suspect bots with one disguised infiltrator. Zero waiting time.'
    },
    {
      id: 'ALL_HUMAN',
      name: 'All-Human Chamber',
      icon: Users,
      tag: 'PARTY DEDUCTION',
      desc: 'Pure psychological social deduction with live agents. Machine classifier is disabled for pure human intuition.'
    }
  ];

  const DIFFICULTIES = [
    {
      id: 'EASY',
      label: 'Casual Inquiry',
      timer: '90s Window',
      minWords: '3 words min',
      strikes: '3 Strikes'
    },
    {
      id: 'MEDIUM',
      label: 'Standard Interrogation',
      timer: '60s Window',
      minWords: '4 words min',
      strikes: '2 Strikes'
    },
    {
      id: 'HARD',
      label: 'High-Pressure Blitz',
      timer: '45s Window',
      minWords: '6 words min',
      strikes: '1 Strike'
    }
  ];

  const TEAM_SIZES = [3, 4, 5, 6, 7, 8];

  const TACTICAL_PRESETS = [
    {
      id: 'BLITZ',
      name: '⚡ Blitz Crucible',
      mode: 'SOLO',
      difficulty: 'HARD',
      teamSize: 3,
      tag: 'SPEEDRUN',
      desc: '45s • 1 Strike • 3 Operatives'
    },
    {
      id: 'TURING',
      name: '🧠 Turing Gauntlet',
      mode: 'AI_INFILTRATOR',
      difficulty: 'MEDIUM',
      teamSize: 6,
      tag: 'CHALLENGE',
      desc: '60s • 2 Strikes • 6 Operatives'
    },
    {
      id: 'CAMPUS',
      name: '🎓 Campus Sabotage',
      mode: 'AI_INFILTRATOR',
      difficulty: 'EASY',
      teamSize: 4,
      tag: 'STORY ALIBIS',
      desc: '90s • 3 Strikes • 4 Operatives'
    }
  ];

  const handleApplyPreset = (preset) => {
    sounds.playClick();
    setRoomType(preset.mode);
    setDifficulty(preset.difficulty);
    setTeamSize(preset.teamSize);
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(`Room: ${roomId} | Passcode: ${roomPassword}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleLaunchGame = async () => {
    setIsLaunching(true);
    try {
      if (roomType === 'SOLO') {
        await startGame('SOLO', difficulty, teamSize, roomPassword);
      } else {
        launchGameSession();
      }
    } finally {
      setIsLaunching(false);
    }
  };

  const handleJoinChamber = async (e) => {
    e?.preventDefault?.();
    let cleanedId = joinRoomId.trim();
    let cleanedPass = joinPasscode.trim();

    // Support pasted invite string: "Room: ROOM-7842 | Passcode: 4821"
    if (cleanedId.includes('|')) {
      const parts = cleanedId.split('|');
      cleanedId = parts[0].replace(/^(?:Room|Cell(?:\s*ID)?|Frequency)[:\s]*/i, '').trim();
      if (!cleanedPass && parts[1]) {
        cleanedPass = parts[1].replace(/Passcode[:\s]*/i, '').trim();
        setJoinPasscode(cleanedPass);
      }
    }

    if (!cleanedId) {
      setJoinError('Please enter a Room ID Code.');
      return;
    }

    setJoinError('');
    setIsLaunching(true);
    try {
      await joinRoom(cleanedId, cleanedPass);
      setHasJoinedRoom(true);
    } catch (err) {
      setJoinError(err.message || 'Failed to join room. Check ID and passcode.');
    } finally {
      setIsLaunching(false);
    }
  };

  const handleJoinRoomIdChange = (e) => {
    const val = e.target.value;
    if (val.includes('|') || val.includes('Passcode:')) {
      const parts = val.split('|');
      const rawRoom = parts[0].replace(/^(?:Room|Cell(?:\s*ID)?|Frequency)[:\s]*/i, '').trim().toUpperCase();
      setJoinRoomId(rawRoom);
      if (parts[1]) {
        const rawPass = parts[1].replace(/Passcode[:\s]*/i, '').trim();
        setJoinPasscode(rawPass);
      }
      return;
    }
    setJoinRoomId(val.toUpperCase());
  };

  const userAvatar = getAvatarById(userAvatarId);

  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Classified Mission Briefing Header */}
      <motion.div
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b dark:border-slate-800 border-slate-200"
      >
        <div>
          <div className="flex items-center gap-2.5 mb-2">
            <span className="px-2.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/40 text-amber-500 dark:text-amber-400 font-mono text-[11px] font-bold tracking-widest uppercase flex items-center gap-1.5 shadow-sm">
              <Lock size={12} />
              CLASSIFIED ACCESS PROTOCOL
            </span>
            <span className="dark:text-slate-300 text-slate-600 font-mono text-xs font-semibold">// CELL ID: {roomId}</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight dark:text-white text-slate-900 font-display">
            CHAMBER SECURITY & DOSSIER CONFIG
          </h1>
        </div>

        {/* Tab Switcher: Host vs Join */}
        <div className="flex items-center gap-1.5 p-1.5 rounded-xl dark:bg-game-dark bg-slate-200 border dark:border-slate-800 border-slate-300 font-mono text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('CREATE')}
            className={`px-4 py-2 rounded-lg font-bold transition-all cursor-pointer ${
              activeTab === 'CREATE'
                ? 'dark:bg-amber-500 dark:text-slate-950 bg-amber-600 text-white shadow-sm'
                : 'dark:text-slate-200 text-slate-700 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Host Chamber
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('JOIN')}
            className={`px-4 py-2 rounded-lg font-bold transition-all cursor-pointer ${
              activeTab === 'JOIN'
                ? 'dark:bg-amber-500 dark:text-slate-950 bg-amber-600 text-white shadow-sm'
                : 'dark:text-slate-200 text-slate-700 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Join via Passcode
          </button>
        </div>
      </motion.div>

      {/* Main Tactical Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Operative Identity Setup (7 cols) */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-7 space-y-6 tactical-panel rounded-2xl p-6 sm:p-8"
        >
          <NameGenerator
            name={userName}
            title={userTitle}
            onNameChange={setUserName}
            onTitleChange={setUserTitle}
            onRandomize={randomizeIdentity}
          />

          <div className="h-px dark:bg-slate-800 bg-slate-200" />

          <AvatarSelector
            selectedAvatarId={userAvatarId}
            onSelectAvatar={setUserAvatarId}
          />
        </motion.div>

        {/* Right Column: Game Protocol, Team Size & Password (5 cols) */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.15 }}
          className="lg:col-span-5 space-y-6 flex flex-col justify-between"
        >
          {activeTab === 'CREATE' ? (
            <>
              {/* Section 1: Hero Operation Presets (1-Click Launch) */}
              <div className="tactical-panel rounded-2xl p-6 space-y-4 border-amber-500/40 bg-amber-500/5 shadow-lg">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-mono uppercase tracking-widest text-amber-500 dark:text-amber-400 font-black flex items-center gap-2">
                    <Zap size={15} className="text-amber-500 fill-current animate-pulse" />
                    <span>CHOOSE TACTICAL OPERATION (1-CLICK SETUP)</span>
                  </label>
                  <span className="text-[10px] font-mono text-emerald-500 dark:text-emerald-400 font-bold">Fast Play Ready</span>
                </div>

                <div className="space-y-3">
                  {TACTICAL_PRESETS.map((preset) => {
                    const isPresetActive =
                      roomType === preset.mode &&
                      difficulty === preset.difficulty &&
                      teamSize === preset.teamSize;

                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleApplyPreset(preset)}
                        className={`w-full p-3.5 rounded-xl text-left border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                          isPresetActive
                            ? 'dark:bg-amber-500/20 bg-amber-100 border-amber-500 text-slate-950 dark:text-white shadow-tactical-gold ring-2 ring-amber-400/80 scale-[1.01]'
                            : 'dark:bg-slate-900/60 bg-white border-slate-300 dark:border-slate-800 hover:border-amber-400 opacity-85 hover:opacity-100'
                        }`}
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-extrabold text-sm font-mono dark:text-slate-100 text-slate-900">{preset.name}</span>
                            <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-500 font-black border border-amber-500/40">
                              {preset.tag}
                            </span>
                          </div>
                          <div className="text-xs font-mono dark:text-slate-300 text-slate-600">
                            {preset.desc}
                          </div>
                        </div>
                        <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${isPresetActive ? 'border-amber-400 bg-amber-500' : 'border-slate-500'}`}>
                          {isPresetActive && <div className="w-1.5 h-1.5 rounded-full bg-slate-950" />}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Direct Launch Button Under Presets */}
                <motion.button
                  type="button"
                  whileHover={{ scale: isLaunching ? 1 : 1.02 }}
                  whileTap={{ scale: isLaunching ? 1 : 0.98 }}
                  onClick={handleLaunchGame}
                  disabled={isLaunching}
                  className="w-full py-4 rounded-xl font-display font-black text-sm tracking-wider uppercase flex items-center justify-center gap-2 shadow-tactical-gold hover:shadow-2xl transition-all cursor-pointer dark:bg-gradient-to-r dark:from-amber-500 dark:via-amber-400 dark:to-amber-500 dark:text-slate-950 bg-amber-600 hover:bg-amber-500 text-white disabled:opacity-70 disabled:cursor-not-allowed mt-2"
                >
                  {isLaunching ? (
                    <><span className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" /><span>SECURING CHAMBER...</span></>
                  ) : (
                    <><Play size={18} className="fill-current" /><span>DISPATCH CHAMBER ({teamSize} OPERATIVES) →</span></>
                  )}
                </motion.button>
              </div>

              {/* Accordion Toggle for Advanced Manual Config */}
              <button
                type="button"
                onClick={() => setShowAdvancedConfig(!showAdvancedConfig)}
                className="w-full py-3 px-4 rounded-xl border font-mono text-xs font-bold flex items-center justify-between transition-all cursor-pointer dark:bg-slate-950 dark:border-slate-800 dark:text-slate-300 hover:dark:border-amber-500/50 bg-slate-100 border-slate-300 text-slate-700"
              >
                <span className="flex items-center gap-2">
                  <Sliders size={14} className="text-amber-500" />
                  <span>{showAdvancedConfig ? 'COLLAPSE CUSTOM PROTOCOLS' : '⚙️ CUSTOM PROTOCOLS & ROOM CODE (OPTIONAL)'}</span>
                </span>
                {showAdvancedConfig ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              </button>

              {/* Advanced Parameters Drawer */}
              {showAdvancedConfig && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4 pt-1"
                >
                  {/* Room Codename & Security Selector */}
                  <RoomCodeSelector
                    roomId={roomId}
                    setRoomId={setRoomId}
                    roomPassword={roomPassword}
                    setRoomPassword={setRoomPassword}
                  />

                  {/* Team Size Selector */}
                  <div className="tactical-panel rounded-2xl p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-mono uppercase tracking-widest text-amber-500 dark:text-amber-400 font-bold flex items-center gap-2">
                        <UserPlus size={14} />
                        Custom Capacity
                      </label>
                      <span className="text-xs font-mono font-bold text-amber-500">
                        {teamSize} Operatives
                      </span>
                    </div>

                    <div className="grid grid-cols-6 gap-2">
                      {TEAM_SIZES.map((size) => {
                        const isSelected = teamSize === size;
                        return (
                          <button
                            key={size}
                            type="button"
                            onClick={() => setTeamSize(size)}
                            className={`py-2 rounded-xl font-mono text-center font-bold text-xs transition-all border cursor-pointer ${
                              isSelected
                                ? 'dark:bg-game-dark dark:border-amber-400 dark:text-amber-400 bg-amber-50 border-amber-500 text-amber-700 ring-1 ring-amber-400/50'
                                : 'dark:bg-slate-950/60 dark:border-slate-800 dark:text-slate-200 bg-slate-50 border-slate-200 text-slate-700'
                            }`}
                          >
                            <div className="text-sm font-extrabold">{size}</div>
                            <div className="text-[8px] opacity-70">SEATS</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Chamber Protocol Mode */}
                  <div className="tactical-panel rounded-2xl p-5 space-y-3">
                    <label className="text-xs font-mono uppercase tracking-widest text-amber-500 dark:text-amber-400 font-bold flex items-center gap-2">
                      <Crosshair size={14} />
                      Interrogation Protocol
                    </label>

                    <div className="space-y-2">
                      {GAME_MODES.map((mode) => {
                        const isSelected = roomType === mode.id;
                        const Icon = mode.icon;
                        return (
                          <button
                            key={mode.id}
                            type="button"
                            onClick={() => setRoomType(mode.id)}
                            className={`w-full p-2.5 rounded-xl text-left transition-all border flex items-start gap-2.5 cursor-pointer ${
                              isSelected
                                ? 'dark:bg-game-dark dark:border-amber-400 dark:text-white bg-amber-50 border-amber-500 text-slate-900 ring-1 ring-amber-400/50'
                                : 'dark:bg-slate-950/60 dark:border-slate-800 bg-slate-50 border-slate-200 text-slate-700'
                            }`}
                          >
                            <div className={`p-1.5 rounded-lg mt-0.5 ${isSelected ? 'dark:bg-amber-400 dark:text-slate-950 bg-amber-500 text-white' : 'dark:bg-slate-900 dark:text-amber-400 bg-slate-200 text-slate-700'}`}>
                              <Icon size={14} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between mb-0.5">
                                <span className="font-bold text-xs font-mono dark:text-slate-100 text-slate-900">{mode.name}</span>
                                <span className="text-[8px] font-mono px-1 py-0.2 rounded bg-slate-800 text-slate-300">
                                  {mode.tag}
                                </span>
                              </div>
                              <p className="text-[10px] dark:text-slate-300 text-slate-600 leading-snug font-sans truncate">{mode.desc}</p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Difficulty Calibration */}
                  <div className="tactical-panel rounded-2xl p-5 space-y-3">
                    <label className="text-xs font-mono uppercase tracking-widest text-amber-500 dark:text-amber-400 font-bold flex items-center gap-2">
                      <Gauge size={14} />
                      Timer & Word Constraint
                    </label>

                    <div className="grid grid-cols-3 gap-2">
                      {DIFFICULTIES.map((diff) => {
                        const isSelected = difficulty === diff.id;
                        return (
                          <button
                            key={diff.id}
                            type="button"
                            onClick={() => setDifficulty(diff.id)}
                            className={`p-2 rounded-xl text-center transition-all border flex flex-col justify-between cursor-pointer ${
                              isSelected
                                ? 'dark:bg-game-dark dark:border-amber-400 dark:text-white bg-amber-50 border-amber-500 text-slate-900 ring-1 ring-amber-400/50'
                                : 'dark:bg-slate-950/60 dark:border-slate-800 bg-slate-50 border-slate-200 text-slate-700'
                            }`}
                          >
                            <div className="font-mono text-xs font-bold truncate mb-1">
                              {diff.label.split(' ')[0]}
                            </div>
                            <div className="text-[10px] font-mono text-emerald-500 dark:text-emerald-400 font-extrabold">
                              {diff.minWords}
                            </div>
                            <div className="text-[9px] font-mono dark:text-slate-300 text-slate-600">
                              {diff.timer.split(' ')[0]}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              )}
            </>
          ) : (
            /* JOIN TAB */
            hasJoinedRoom ? (
              /* Connected Waiting Room State */
              <div className="tactical-panel rounded-2xl p-6 sm:p-8 space-y-6">
                <div className="p-4 rounded-xl dark:bg-emerald-950/40 bg-emerald-50 border dark:border-emerald-800 border-emerald-300 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-3 h-3 rounded-full bg-emerald-500 animate-ping flex-shrink-0"></span>
                    <div>
                      <div className="font-display font-extrabold text-sm dark:text-emerald-300 text-emerald-800">
                        LINKED TO CHAMBER: {roomId}
                      </div>
                      <div className="text-xs font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                        Clearance Verified • Operative Slot Reserved
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-1 rounded bg-emerald-500 text-slate-950 font-black">
                    READY
                  </span>
                </div>

                <div className="text-center py-8 space-y-4">
                  <div className="inline-flex p-4 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-500 dark:text-amber-400">
                    <Radio size={36} className="animate-pulse" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-display font-extrabold text-base dark:text-white text-slate-900">
                      WAITING FOR LEAD INQUISITOR TO DISPATCH CHAMBER...
                    </h4>
                    <p className="text-xs font-mono dark:text-slate-400 text-slate-600 max-w-md mx-auto">
                      Your link to the tactical frequency is established. Keep this window open. When the host launches the interrogation, everyone transitions into the interrogation chamber simultaneously.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setHasJoinedRoom(false)}
                  className="w-full py-3 rounded-xl font-mono text-xs font-bold dark:bg-slate-900 bg-slate-100 dark:text-slate-400 text-slate-600 hover:text-rose-500 dark:hover:text-rose-400 border dark:border-slate-800 border-slate-300 transition-colors cursor-pointer"
                >
                  ← Disconnect & Leave Chamber
                </button>
              </div>
            ) : (
              /* Join Form */
              <form onSubmit={handleJoinChamber} className="tactical-panel rounded-2xl p-6 sm:p-8 space-y-6">
                <div className="space-y-2">
                  <h3 className="font-display font-black text-lg dark:text-white text-slate-900">
                    Join Private Chamber
                  </h3>
                  <p className="text-xs dark:text-slate-300 text-slate-600 font-semibold">
                    Enter the Room ID and Leader Passcode provided by your room host.
                  </p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-mono dark:text-slate-200 text-slate-700 font-bold block mb-1">
                      Room Identification ID
                    </label>
                    <input
                      type="text"
                      value={joinRoomId}
                      onChange={handleJoinRoomIdChange}
                      placeholder="e.g. ROOM-7842 or 7842"
                      required
                      className="w-full px-4 py-3 rounded-xl dark:bg-game-dark bg-slate-100 border dark:border-slate-700 border-slate-300 font-mono text-sm font-bold text-amber-500 uppercase focus:outline-none focus:border-amber-500"
                    />
                    <span className="text-[10px] font-mono dark:text-slate-400 text-slate-500 mt-1 block">
                      Tip: Enter full code (e.g. ROOM-7842), 4 digits (e.g. 7842), or paste invite message.
                    </span>
                  </div>

                  <div>
                    <label className="text-xs font-mono dark:text-slate-200 text-slate-700 font-bold block mb-1">
                      Room Passcode <span className="text-slate-400 font-normal">(Optional if open chamber)</span>
                    </label>
                    <input
                      type="text"
                      value={joinPasscode}
                      onChange={(e) => setJoinPasscode(e.target.value)}
                      placeholder="e.g. 4821 or leave blank"
                      className="w-full px-4 py-3 rounded-xl dark:bg-game-dark bg-slate-100 border dark:border-slate-700 border-slate-300 font-mono text-sm font-bold text-emerald-500 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                {/* JOIN Error Banner */}
                {joinError && (
                  <div className="p-3 rounded-xl dark:bg-rose-950/60 bg-rose-50 border dark:border-rose-900/60 border-rose-200 text-xs font-mono dark:text-rose-300 text-rose-700 font-bold flex items-center gap-2">
                    <AlertTriangle size={13} className="flex-shrink-0" />
                    <span>{joinError}</span>
                  </div>
                )}

                <motion.button
                  type="submit"
                  whileHover={{ scale: isLaunching ? 1 : 1.02 }}
                  whileTap={{ scale: isLaunching ? 1 : 0.98 }}
                  disabled={isLaunching}
                  className="w-full py-4 rounded-xl font-display font-extrabold text-sm tracking-wider uppercase flex items-center justify-center gap-2 shadow-tactical-gold transition-all cursor-pointer dark:bg-amber-500 dark:text-slate-950 bg-amber-600 text-white disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {isLaunching ? (
                    <><span className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" /><span>CONNECTING TO CHAMBER...</span></>
                  ) : (
                    <><Play size={18} className="fill-current" /><span>CONNECT TO PRIVATE CHAMBER →</span></>
                  )}
                </motion.button>
              </form>
            )
          )}
        </motion.div>
      </div>

      {/* Live Teammate Squad Preview Roster */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="tactical-panel rounded-2xl p-6 sm:p-8 space-y-4"
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b dark:border-slate-800 border-slate-200">
          <div>
            <div className="flex items-center gap-2">
              <Users size={18} className="text-amber-500" />
              <h3 className="font-display font-black text-lg dark:text-white text-slate-900">
                Live Chamber Squad Roster ({teamSize} Operatives)
              </h3>
            </div>
            <p className="text-xs font-mono dark:text-slate-300 text-slate-600 font-semibold mt-0.5">
              Live operatives linked to room frequency. Human operatives and AI bots occupy seats in real time.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-500 dark:text-emerald-400 font-bold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>{teamSize}/{teamSize} SLOTS READY</span>
            </span>

            {isHost && (
              <button
                type="button"
                onClick={randomizeTeammates}
                className="px-3.5 py-1.5 rounded-xl border dark:border-slate-700 border-slate-300 dark:bg-game-dark bg-slate-100 text-xs font-mono font-bold dark:text-amber-400 text-amber-700 hover:border-amber-400 flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Dices size={14} />
                <span>Re-roll All Bots</span>
              </button>
            )}
          </div>
        </div>

        {/* Squad Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 pt-2">
          {/* Seat 1: Host */}
          {(() => {
            const hostSuspect = suspects && suspects[0] ? suspects[0] : null;
            const hName = hostSuspect?.name || userName;
            const hTitle = hostSuspect?.title || userTitle;
            const hAvatar = getAvatarById(hostSuspect?.avatarId || userAvatarId);
            const isMe = hostSuspect ? hostSuspect.id === myPlayerId : isHost;

            return (
              <div className="p-4 rounded-xl border-2 dark:border-amber-400/80 border-amber-500/80 dark:bg-game-dark bg-amber-50/60 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-start gap-3 mb-2.5">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shadow-inner dark:bg-slate-900 bg-white border dark:border-slate-700 border-slate-300 flex-shrink-0 relative">
                      {hAvatar.emoji}
                      <span className="absolute -bottom-1 -right-1 w-3 h-3 rounded-full bg-emerald-500 border-2 dark:border-slate-950 border-white"></span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-display font-extrabold text-sm dark:text-white text-slate-900 flex items-center gap-1.5 truncate">
                        <span className="truncate">{hName}</span>
                        {isMe && (
                          <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-amber-500 text-slate-950 font-bold flex-shrink-0">
                            YOU
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] font-mono text-amber-500 dark:text-amber-400 font-bold truncate">
                        {hTitle}
                      </div>
                      <div className="text-[10px] font-mono text-emerald-500 dark:text-emerald-400 font-black mt-0.5">
                        LEAD INQUISITOR (HOST)
                      </div>
                    </div>
                  </div>

                  <div className="px-2 py-1 rounded bg-emerald-500/10 border border-emerald-500/30 text-[10px] font-mono text-emerald-500 dark:text-emerald-400 font-bold flex items-center gap-1">
                    <Wifi size={10} />
                    <span>HOST FREQUENCY ACTIVE</span>
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t dark:border-slate-800 border-amber-200/60 flex items-center justify-between text-[10px] font-mono font-bold">
                  <span className="text-amber-500">🛡️ Lead Warrant</span>
                  <span className="dark:text-slate-300 text-slate-600">SEAT #1</span>
                </div>
              </div>
            );
          })()}

          {/* Seats 2..N: Operatives */}
          {Array.from({ length: teamSize - 1 }).map((_, idx) => {
            const serverSuspect = suspects && suspects[idx + 1] ? suspects[idx + 1] : null;
            const fallbackTeammate = teammates[idx] || {};
            const operative = serverSuspect || fallbackTeammate;
            const avatar = getAvatarById(operative.avatarId);
            const isHuman = operative.isHuman && !operative.isHost;
            const isMe = operative.id === myPlayerId;

            return (
              <motion.div
                key={operative.id || idx}
                whileHover={{ y: -2 }}
                className={`p-4 rounded-xl border shadow-sm flex flex-col justify-between transition-all group ${
                  isHuman
                    ? 'dark:border-emerald-500/60 border-emerald-400 dark:bg-emerald-950/20 bg-emerald-50/50 ring-1 ring-emerald-500/30'
                    : 'dark:border-slate-700 border-slate-200 dark:bg-slate-950/80 bg-white'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shadow-inner dark:bg-slate-900 bg-slate-100 border dark:border-slate-800 border-slate-200 flex-shrink-0 relative">
                        {avatar.emoji}
                        <span className="absolute -bottom-1 -right-1 w-3 h-3 rounded-full bg-emerald-500 border-2 dark:border-slate-950 border-white"></span>
                      </div>
                      <div className="min-w-0">
                        <div className="font-display font-bold text-sm dark:text-white text-slate-900 flex items-center gap-1.5 truncate">
                          <span className="truncate">{operative.name || `Operative ${idx + 2}`}</span>
                          {isMe && (
                            <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-amber-500 text-slate-950 font-bold flex-shrink-0">
                              YOU
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] font-mono dark:text-slate-200 text-slate-600 font-semibold truncate">
                          {operative.title || 'Field Agent'}
                        </div>
                        <div className="text-[10px] font-mono text-amber-500 dark:text-amber-400 font-bold mt-0.5">
                          {operative.personalityIcon || '🧠'} {operative.personalityLabel || 'Analytical'}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="px-2 py-0.5 rounded dark:bg-slate-900 bg-slate-100 border dark:border-slate-800 border-slate-200 text-[10px] font-mono dark:text-slate-300 text-slate-700 font-semibold mb-2 flex items-center justify-between">
                    {isHuman ? (
                      <span className="text-emerald-500 font-bold flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                        <span>👤 LIVE HUMAN OPERATIVE</span>
                      </span>
                    ) : (
                      <span>🤖 AI Persona Ready</span>
                    )}
                    <span className="text-emerald-500 font-bold">ONLINE</span>
                  </div>

                  {operative.quirk && (
                    <p className="text-[10px] font-sans dark:text-slate-300 text-slate-600 line-clamp-2 italic mb-2">
                      "{operative.quirk}"
                    </p>
                  )}
                </div>

                <div className="pt-2.5 border-t dark:border-slate-800 border-slate-100 flex items-center justify-between gap-2">
                  <span className="text-[9px] font-mono dark:text-slate-300 text-slate-600 font-bold">
                    SEAT #{idx + 2}
                  </span>

                  {!isHuman && isHost && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => randomizeSingleTeammate(operative.id)}
                        title="Re-roll this operative"
                        className="p-1.5 rounded-lg dark:bg-slate-900 dark:hover:bg-slate-800 bg-slate-100 hover:bg-slate-200 text-amber-500 dark:text-amber-400 transition-colors cursor-pointer"
                      >
                        <Dices size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingTeammate(operative)}
                        title="Edit Operative Dossier"
                        className="px-2 py-1 rounded-lg dark:bg-slate-900 dark:hover:bg-slate-800 bg-slate-100 hover:bg-slate-200 text-xs font-mono font-bold dark:text-slate-200 text-slate-700 flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <Edit3 size={11} />
                        <span>Edit</span>
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Teammate Dossier Customizer Modal */}
      <TeammateEditorModal
        teammate={editingTeammate}
        isOpen={Boolean(editingTeammate)}
        onClose={() => setEditingTeammate(null)}
        onSave={updateTeammate}
        onRandomizeSingle={randomizeSingleTeammate}
      />
    </div>
  );
};
