import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useGame } from '../context/GameContext';
import { AvatarSelector } from '../components/AvatarSelector';
import { NameGenerator } from '../components/NameGenerator';
import { getAvatarById } from '../data/avatars';
import {
  Shield,
  Bot,
  Users,
  User,
  Play,
  KeyRound,
  UserPlus,
  Dices,
  Copy,
  Check,
  Gauge,
  Crosshair,
  ArrowRight,
  ArrowLeft,
  Sparkles
} from 'lucide-react';

export const CreateRoomPage = () => {
  const navigate = useNavigate();
  const {
    userName,
    setUserName,
    userTitle,
    setUserTitle,
    userAvatarId,
    setUserAvatarId,
    randomizeIdentity,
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
    createLobby,
    isSocketConnected
  } = useGame();

  const [copied, setCopied] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  const GAME_MODES = [
    {
      id: 'AI_INFILTRATOR',
      name: 'AI Infiltrator Protocol',
      icon: Bot,
      tag: 'FLAGSHIP MODE',
      tagBg: 'bg-amber-500/20 text-amber-500 dark:text-amber-400 border-amber-500/40',
      desc: 'Blended room of humans and AI bots. One secret infiltrator is disguised among suspects. Real-time ML Detective tracks suspicion.'
    },
    {
      id: 'SOLO',
      name: 'Solo Interrogation Cell',
      icon: User,
      tag: 'INSTANT PLAY',
      tagBg: 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-500/40',
      desc: 'Single-player tactical interrogation. You vs suspect bots with one disguised infiltrator. Zero waiting queue.'
    },
    {
      id: 'ALL_HUMAN',
      name: 'All-Human Chamber',
      icon: Users,
      tag: 'PARTY DEDUCTION',
      tagBg: 'bg-rose-500/20 text-rose-600 dark:text-rose-400 border-rose-500/40',
      desc: 'Classic Mafia-style party room with live agents. Machine classifier is hidden for pure human intuition & deceit.'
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

  const handleCopyInvite = () => {
    navigator.clipboard.writeText(`Room: ${roomId} | Passcode: ${roomPassword}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCreateRoom = async () => {
    setIsCreating(true);
    try {
      await createLobby(roomType, difficulty, teamSize, roomPassword, roomId);
      navigate('/lobby');
    } catch (err) {
      console.error('Failed to create room:', err);
      navigate('/lobby');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Header */}
      <motion.div
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b dark:border-slate-800 border-slate-200"
      >
        <div>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1.5 text-xs font-mono font-bold dark:text-slate-400 text-slate-600 hover:text-amber-500 dark:hover:text-amber-400 mb-2 cursor-pointer transition-colors"
          >
            <ArrowLeft size={14} />
            <span>BACK TO HOME</span>
          </button>
          <div className="flex items-center gap-2.5 mb-1">
            <span className="px-2.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/40 text-amber-500 dark:text-amber-400 font-mono text-[11px] font-bold tracking-widest uppercase flex items-center gap-1.5 shadow-sm">
              <Shield size={12} />
              HOST CHAMBER PROTOCOL
            </span>
            <span className="dark:text-slate-300 text-slate-600 font-mono text-xs font-semibold">
              // ROOM ID: {roomId}
            </span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight dark:text-white text-slate-900 font-display">
            CREATE MULTIPLAYER ROOM
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('/join')}
            className="px-4 py-2.5 rounded-xl border dark:border-slate-700 border-slate-300 dark:bg-game-dark bg-slate-100 text-xs font-mono font-bold dark:text-slate-200 text-slate-700 hover:border-amber-400 cursor-pointer shadow-sm transition-all"
          >
            Already have a code? Join Room →
          </button>
        </div>
      </motion.div>

      {/* Main Grid: Left Dossier / Right Calibrations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Host Operative Profile (7 cols) */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-7 space-y-6 tactical-panel rounded-2xl p-6 sm:p-8"
        >
          <div className="flex items-center justify-between pb-2 border-b dark:border-slate-800 border-slate-200">
            <div>
              <h2 className="font-display font-black text-xl dark:text-white text-slate-900">
                1. Lead Inquisitor Dossier
              </h2>
              <p className="text-xs dark:text-slate-300 text-slate-600 font-semibold mt-0.5">
                Customize your host identity before creating the interrogation cell.
              </p>
            </div>
            <span className="text-[10px] font-mono px-2 py-1 rounded bg-amber-500/20 text-amber-500 dark:text-amber-400 font-bold border border-amber-500/30">
              HOST PROFILE
            </span>
          </div>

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

        {/* Right Column: Room Security, Capacity, Mode & Constraints (5 cols) */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.15 }}
          className="lg:col-span-5 space-y-6 flex flex-col justify-between"
        >
          {/* Section 1: Room ID & Passcode */}
          <div className="tactical-panel rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-mono uppercase tracking-widest text-amber-500 dark:text-amber-400 font-bold flex items-center gap-2">
                <KeyRound size={15} />
                2. Chamber Code & Security
              </label>
              <button
                type="button"
                onClick={randomizeRoomSecurity}
                className="text-[11px] font-mono text-amber-500 dark:text-amber-400 hover:underline flex items-center gap-1 cursor-pointer font-bold"
              >
                <Dices size={13} />
                <span>Randomize</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-mono dark:text-slate-200 text-slate-700 font-bold block mb-1">
                  Room ID Code
                </label>
                <input
                  type="text"
                  value={roomId}
                  onChange={(e) => setRoomId(e.target.value.toUpperCase())}
                  className="w-full px-3.5 py-2.5 rounded-xl dark:bg-game-dark bg-slate-100 border dark:border-slate-700 border-slate-300 font-mono text-xs font-bold text-amber-500 dark:text-amber-400 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-mono dark:text-slate-200 text-slate-700 font-bold block mb-1">
                  Passcode (Optional)
                </label>
                <input
                  type="text"
                  value={roomPassword}
                  onChange={(e) => setRoomPassword(e.target.value)}
                  placeholder="e.g. 4821"
                  className="w-full px-3.5 py-2.5 rounded-xl dark:bg-game-dark bg-slate-100 border dark:border-slate-700 border-slate-300 font-mono text-xs font-bold text-emerald-500 dark:text-emerald-400 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] font-mono dark:text-slate-300 text-slate-600 font-semibold">
                Share code with party members to join.
              </span>
              <button
                type="button"
                onClick={handleCopyInvite}
                className="px-3 py-1.5 rounded-lg text-xs font-mono font-bold border dark:border-slate-700 border-slate-300 dark:bg-game-dark bg-slate-100 dark:text-amber-400 text-amber-700 hover:border-amber-400 flex items-center gap-1.5 cursor-pointer shadow-sm transition-all"
              >
                {copied ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
                <span>{copied ? 'COPIED' : 'COPY CODE'}</span>
              </button>
            </div>
          </div>

          {/* Section 2: Capacity / Team Size */}
          <div className="tactical-panel rounded-2xl p-6 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-mono uppercase tracking-widest text-amber-500 dark:text-amber-400 font-bold flex items-center gap-2">
                <UserPlus size={15} />
                3. Operatives Capacity ({teamSize} Seats)
              </label>
              <span className="text-xs font-mono font-bold text-amber-500 dark:text-amber-400">
                {teamSize} Total Operatives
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
                    className={`py-2.5 rounded-xl font-mono text-center font-bold text-xs transition-all border cursor-pointer ${
                      isSelected
                        ? 'dark:bg-game-dark dark:border-amber-400 dark:text-amber-400 bg-amber-50 border-amber-500 text-amber-700 shadow-sm ring-1 ring-amber-400/50'
                        : 'dark:bg-slate-950/60 dark:border-slate-800 dark:text-slate-200 bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <div className="text-sm font-extrabold">{size}</div>
                    <div className="text-[9px] opacity-80">SEATS</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 3: Protocol Mode */}
          <div className="tactical-panel rounded-2xl p-6 space-y-3">
            <label className="text-xs font-mono uppercase tracking-widest text-amber-500 dark:text-amber-400 font-bold flex items-center gap-2">
              <Crosshair size={14} />
              4. Interrogation Protocol Mode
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
                    className={`w-full p-3 rounded-xl text-left transition-all border flex items-start gap-3 cursor-pointer ${
                      isSelected
                        ? 'dark:bg-game-dark dark:border-amber-400 dark:text-white bg-amber-50 border-amber-500 text-slate-900 shadow-sm ring-1 ring-amber-400/50'
                        : 'dark:bg-slate-950/60 dark:border-slate-800 bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <div
                      className={`p-1.5 rounded-lg mt-0.5 ${
                        isSelected
                          ? 'dark:bg-amber-400 dark:text-slate-950 bg-amber-500 text-white'
                          : 'dark:bg-slate-900 dark:text-amber-400 bg-slate-200 text-slate-700'
                      }`}
                    >
                      <Icon size={15} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="font-bold text-xs font-mono dark:text-slate-100 text-slate-900">
                          {mode.name}
                        </span>
                        <span className={`text-[9px] font-mono px-1.5 py-0.2 rounded border ${mode.tagBg}`}>
                          {mode.tag}
                        </span>
                      </div>
                      <p className="text-[11px] dark:text-slate-300 text-slate-600 leading-snug font-sans">
                        {mode.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 4: Difficulty */}
          <div className="tactical-panel rounded-2xl p-6 space-y-3">
            <label className="text-xs font-mono uppercase tracking-widest text-amber-500 dark:text-amber-400 font-bold flex items-center gap-2">
              <Gauge size={14} />
              5. Pacing & Word Constraints
            </label>

            <div className="grid grid-cols-3 gap-2">
              {DIFFICULTIES.map((diff) => {
                const isSelected = difficulty === diff.id;
                return (
                  <button
                    key={diff.id}
                    type="button"
                    onClick={() => setDifficulty(diff.id)}
                    className={`p-2.5 rounded-xl text-center transition-all border flex flex-col justify-between cursor-pointer ${
                      isSelected
                        ? 'dark:bg-game-dark dark:border-amber-400 dark:text-white bg-amber-50 border-amber-500 text-slate-900 shadow-sm ring-1 ring-amber-400/50'
                        : 'dark:bg-slate-950/60 dark:border-slate-800 bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <div className="font-mono text-xs font-bold truncate mb-1">
                      {diff.label.split(' ')[0]}
                    </div>
                    <div className="text-[11px] font-mono text-emerald-500 dark:text-emerald-400 font-extrabold mb-0.5">
                      {diff.minWords}
                    </div>
                    <div className="text-[10px] font-mono dark:text-slate-200 text-slate-600 font-semibold">
                      {diff.timer.split(' ')[0]}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Create Button */}
          <motion.button
            type="button"
            whileHover={{ scale: isCreating ? 1 : 1.02 }}
            whileTap={{ scale: isCreating ? 1 : 0.98 }}
            onClick={handleCreateRoom}
            disabled={isCreating}
            className="w-full py-4 rounded-xl font-display font-extrabold text-sm tracking-wider uppercase flex items-center justify-center gap-2 shadow-tactical-gold hover:shadow-xl transition-all cursor-pointer dark:bg-gradient-to-r dark:from-amber-500 dark:via-amber-400 dark:to-amber-500 dark:text-slate-950 bg-amber-600 hover:bg-amber-500 text-white disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isCreating ? (
              <>
                <span className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                <span>INITIALIZING LOBBY...</span>
              </>
            ) : (
              <>
                <Play size={18} className="fill-current" />
                <span>CREATE LOBBY & INVITE SQUAD →</span>
              </>
            )}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
};
