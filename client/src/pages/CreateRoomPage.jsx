import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useGame } from '../context/GameContext';
import { generateRandomRoomCode } from '../data/roomCodes';
import {
  Bot,
  Play,
  ArrowLeft,
  Fingerprint,
  Crosshair,
  Dices,
  RefreshCw,
  KeyRound
} from 'lucide-react';

export const CreateRoomPage = () => {
  const navigate = useNavigate();
  const {
    userName,
    setUserName,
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
    createLobby
  } = useGame();

  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState('');

  const GAME_MODES = [{
    id: 'AI_INFILTRATOR',
    name: 'Find the hidden AI',
    icon: Bot,
    tag: 'CORE MODE',
    desc: 'A secret AI bot blends into your room. Use chat evidence and the Pick Score to expose it.'
  }];

  const DIFFICULTIES = [
    { id: 'EASY', label: 'Easy', time: '90s', strikes: `${Math.min(4, Math.max(2, Math.floor(teamSize / 2)))} strikes` },
    { id: 'MEDIUM', label: 'Medium', time: '60s', strikes: `${Math.max(2, Math.floor(teamSize / 3))} strikes` },
    { id: 'HARD', label: 'Hard', time: '45s', strikes: '1 strike' }
  ];

  const TEAM_SIZES = [3, 4, 5, 6, 7, 8];

  const handleCreateRoom = async (event) => {
    event?.preventDefault();
    if (isCreating) return;
    setIsCreating(true);
    setCreateError('');
    try {
      const room = await createLobby(roomType, difficulty, teamSize, roomPassword, roomId);
      if (!room?.id) throw new Error('Room creation did not return a room code.');
      navigate('/lobby');
    } catch (err) {
      console.error('Failed to create room:', err);
      setCreateError(err.message || 'Unable to create the room. Please try again.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleRollNewCode = () => {
    const newCode = generateRandomRoomCode();
    setRoomId(newCode);
  };

  return (
    <form onSubmit={handleCreateRoom} aria-busy={isCreating} className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b dark:border-slate-800 border-slate-300"
      >
        <div>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1.5 text-xs font-mono font-bold dark:text-slate-400 text-slate-600 hover:text-amber-500 mb-1 cursor-pointer transition-colors"
          >
            <ArrowLeft size={14} />
            <span>Back to Home</span>
          </button>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight dark:text-white text-slate-900 font-display">
            Host a New Room
          </h1>
          <p className="text-xs font-mono dark:text-slate-400 text-slate-600">
            Choose your name and settings, then invite your friends.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/join')}
          className="px-4 py-2 rounded-xl border dark:border-slate-700 border-slate-300 dark:bg-slate-900 bg-white text-xs font-mono font-bold dark:text-slate-200 text-slate-700 hover:border-amber-400 cursor-pointer shadow-sm transition-all"
        >
          Have a code? Join Room →
        </button>
      </motion.div>

      {/* 2-Column Balanced Dashboard (No Endless Scrolling) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Left Column: Player Profile & Room Credentials (5 cols) */}
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="md:col-span-5 space-y-5 tactical-panel rounded-2xl p-5 sm:p-6"
        >
          <div className="flex items-center gap-2 pb-3 border-b dark:border-slate-800 border-slate-300">
            <Fingerprint size={16} className="text-amber-500" />
            <h2 className="font-display font-black text-sm uppercase tracking-wider dark:text-white text-slate-900">
              Your name and room
            </h2>
          </div>

          {/* Detective Name */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono font-bold">
              <span className="dark:text-slate-200 text-slate-700">Your name</span>
              <button
                type="button"
                onClick={randomizeIdentity}
                className="text-amber-500 hover:underline flex items-center gap-1 cursor-pointer text-[11px]"
              >
                <Dices size={12} />
                <span>Randomize</span>
              </button>
            </div>
            <input
              type="text"
              aria-label="Your name" maxLength={40}
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="e.g. Julian Sterling"
              className="w-full px-3.5 py-2.5 rounded-xl dark:bg-slate-950 bg-slate-100 border dark:border-slate-800 border-slate-300 font-mono text-sm font-semibold dark:text-white text-slate-900 focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* Room Code */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono font-bold">
              <span className="dark:text-slate-200 text-slate-700">Room Code (Share with friends)</span>
              <button
                type="button"
                onClick={handleRollNewCode}
                className="text-amber-500 hover:underline flex items-center gap-1 cursor-pointer text-[11px]"
              >
                <RefreshCw size={12} />
                <span>New Code</span>
              </button>
            </div>
            <input
              type="text"
              aria-label="Room code" maxLength={32} spellCheck={false}
              value={roomId}
              onChange={(e) => setRoomId(e.target.value.toUpperCase().replace(/\s+/g, '-'))}
              placeholder="e.g. VIPER-42"
              className="w-full px-3.5 py-2.5 rounded-xl dark:bg-slate-950 bg-slate-100 border-2 dark:border-amber-500/50 border-amber-500/60 font-mono text-sm font-black text-amber-500 focus:outline-none focus:border-amber-400 uppercase tracking-wider"
            />
          </div>

          {/* Passcode (Optional) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono font-bold">
              <span className="dark:text-slate-300 text-slate-600 flex items-center gap-1">
                <KeyRound size={12} className="text-slate-400" />
                <span>Passcode (Optional)</span>
              </span>
              <span className="text-[10px] opacity-70">Leave blank for open match</span>
            </div>
            <input
              type="text"
              aria-label="Room passcode" maxLength={64}
              value={roomPassword}
              onChange={(e) => setRoomPassword(e.target.value)}
              placeholder="Leave empty for public join"
              className="w-full px-3.5 py-2 rounded-xl dark:bg-slate-950 bg-slate-100 border dark:border-slate-800 border-slate-300 font-mono text-xs dark:text-slate-200 text-slate-800 focus:outline-none focus:border-amber-500"
            />
          </div>
        </motion.div>

        {/* Right Column: Game Protocol & Chamber Rules (7 cols) */}
        <motion.div
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          className="md:col-span-7 space-y-5 tactical-panel rounded-2xl p-5 sm:p-6"
        >
          <div className="flex items-center gap-2 pb-3 border-b dark:border-slate-800 border-slate-300">
            <Crosshair size={16} className="text-amber-500" />
            <h2 className="font-display font-black text-sm uppercase tracking-wider dark:text-white text-slate-900">
              Game settings
            </h2>
          </div>

          {/* Game Mode Radios */}
          <div className="space-y-2">
            <label className="text-xs font-mono font-bold dark:text-slate-200 text-slate-700 block">
              Game mode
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
                    className={`w-full p-2.5 rounded-xl text-left transition-all border flex items-center gap-3 cursor-pointer ${
                      isSelected
                        ? 'dark:bg-slate-950 dark:border-amber-400 border-amber-500 ring-1 ring-amber-400/50 shadow-sm'
                        : 'dark:bg-slate-950/50 dark:border-slate-800/80 bg-slate-100 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className={`p-2 rounded-lg shrink-0 ${isSelected ? 'bg-amber-500 text-slate-950' : 'dark:bg-slate-900 dark:text-slate-400 bg-slate-200 text-slate-700'}`}>
                      <Icon size={16} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs font-mono dark:text-white text-slate-900">{mode.name}</span>
                        <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-amber-500/15 text-amber-500 font-bold">{mode.tag}</span>
                      </div>
                      <p className="text-[10px] dark:text-slate-400 text-slate-600 truncate">{mode.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Capacity and Difficulty Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            {/* Squad Seats */}
            <div>
              <div className="flex items-center justify-between mb-1.5 text-xs font-mono font-bold">
                <span className="dark:text-slate-200 text-slate-700">Capacity</span>
                <span className="text-emerald-500 text-[10px]">{teamSize} Seats</span>
              </div>
              <div className="grid grid-cols-6 gap-1">
                {TEAM_SIZES.map((size) => (
                  <button
                    key={size}
                    type="button"
                    aria-pressed={teamSize === size}
                    onClick={() => setTeamSize(size)}
                    className={`py-2 rounded-lg font-mono text-center font-black text-xs transition-all border cursor-pointer ${
                      teamSize === size
                        ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-sm'
                        : 'dark:bg-slate-950/60 dark:border-slate-800 dark:text-slate-300 bg-slate-100 border-slate-200 text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Round length */}
            <div>
              <div className="flex items-center justify-between mb-1.5 text-xs font-mono font-bold">
                <span className="dark:text-slate-200 text-slate-700">Round length</span>
                <span className="text-amber-500 text-[10px]">{difficulty}</span>
              </div>
              <div className="grid grid-cols-3 gap-1">
                {DIFFICULTIES.map((diff) => (
                  <button
                    key={diff.id}
                    type="button"
                    aria-pressed={difficulty === diff.id}
                    onClick={() => setDifficulty(diff.id)}
                    className={`py-1.5 px-1 rounded-lg text-center transition-all border font-mono text-xs font-bold cursor-pointer ${
                      difficulty === diff.id
                        ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-sm'
                        : 'dark:bg-slate-950/60 dark:border-slate-800 dark:text-slate-300 bg-slate-100 border-slate-200 text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    <div>{diff.id}</div>
                    <div className="text-[9px] opacity-75 font-normal">{diff.time}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {createError && (
        <div role="alert" className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-700 dark:text-rose-300">
          {createError}
        </div>
      )}

      {/* Full-width Big Launch Button */}
      <motion.button
        type="submit"
        whileHover={{ scale: isCreating ? 1 : 1.01 }}
        whileTap={{ scale: isCreating ? 1 : 0.99 }}
        disabled={isCreating}
        className="w-full py-4 rounded-2xl font-display font-black text-sm tracking-wider uppercase flex items-center justify-center gap-2 shadow-tactical-gold hover:shadow-xl transition-all cursor-pointer bg-amber-500 hover:bg-amber-400 text-slate-950 disabled:opacity-70 disabled:cursor-not-allowed"
      >
        {isCreating ? (
          <>
            <span className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
            <span>CREATING YOUR ROOM...</span>
          </>
        ) : (
          <>
            <Play size={18} className="fill-current" />
            <span>CREATE ROOM →</span>
          </>
        )}
      </motion.button>
    </form>
  );
};
