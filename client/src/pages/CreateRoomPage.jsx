import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useGame } from '../context/GameContext';
import { AvatarSelector } from '../components/AvatarSelector';
import { NameGenerator } from '../components/NameGenerator';
import { RoomCodeSelector } from '../components/RoomCodeSelector';
import {
  Shield,
  Bot,
  Users,
  User,
  Play,
  UserPlus,
  Gauge,
  Crosshair,
  ArrowLeft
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
    createLobby
  } = useGame();

  const [isCreating, setIsCreating] = useState(false);

  const GAME_MODES = [
    {
      id: 'AI_INFILTRATOR',
      name: 'AI Impostor Protocol',
      icon: Bot,
      tag: '⭐ RECOMMENDED',
      desc: 'Blended room of humans and AI bots. 1 secret bot is pretending to be human.'
    },
    {
      id: 'SOLO',
      name: 'Solo Practice Cell',
      icon: User,
      tag: 'INSTANT PLAY',
      desc: 'Single-player interrogation against 3 AI suspects. Zero waiting queue.'
    },
    {
      id: 'ALL_HUMAN',
      name: 'All-Human Party Room',
      icon: Users,
      tag: 'FRIENDS ONLY',
      desc: 'Classic Mafia / Among Us deduction with real friends only. Pure human bluff.'
    }
  ];

  const DIFFICULTIES = [
    { id: 'EASY', label: 'Easy (90s, 3 strikes)', minWords: '3 words min' },
    { id: 'MEDIUM', label: 'Medium (60s, 2 strikes)', minWords: '4 words min' },
    { id: 'HARD', label: 'Hard (45s, 1 strike)', minWords: '6 words min' }
  ];

  const TEAM_SIZES = [3, 4, 5, 6, 7, 8];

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
    <div className="w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b dark:border-slate-800 border-slate-200"
      >
        <div>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1.5 text-xs font-mono font-bold dark:text-slate-400 text-slate-600 hover:text-amber-500 mb-1.5 cursor-pointer transition-colors"
          >
            <ArrowLeft size={14} />
            <span>Back to Home</span>
          </button>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight dark:text-white text-slate-900 font-display">
            Host a New Room
          </h1>
          <p className="text-xs sm:text-sm font-mono dark:text-slate-400 text-slate-600 mt-0.5">
            Set up your detective profile and room settings to invite your friends.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/join')}
          className="px-4 py-2.5 rounded-xl border dark:border-slate-700 border-slate-300 dark:bg-game-dark bg-slate-100 text-xs font-mono font-bold dark:text-slate-200 text-slate-700 hover:border-amber-400 cursor-pointer shadow-sm transition-all"
        >
          Have a room code? Join Room →
        </button>
      </motion.div>

      {/* Clean 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Player Dossier (6 cols) */}
        <motion.div
          initial={{ opacity: 0, x: -15 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-6 space-y-6 tactical-panel rounded-2xl p-6"
        >
          <div className="flex items-center justify-between pb-3 border-b dark:border-slate-800 border-slate-200">
            <div>
              <h2 className="font-display font-black text-lg dark:text-white text-slate-900">
                1. Your Detective Profile
              </h2>
              <p className="text-xs dark:text-slate-400 text-slate-600">
                Choose your name, alias, and avatar for the game.
              </p>
            </div>
            <span className="text-[10px] font-mono px-2.5 py-1 rounded bg-amber-500/20 text-amber-500 dark:text-amber-400 font-bold">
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

        {/* Right Column: Room Codename & Settings (6 cols) */}
        <motion.div
          initial={{ opacity: 0, x: 15 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-6 space-y-6"
        >
          {/* Room Codename & Passcode Selector */}
          <RoomCodeSelector
            roomId={roomId}
            setRoomId={setRoomId}
            roomPassword={roomPassword}
            setRoomPassword={setRoomPassword}
          />

          {/* Player Capacity */}
          <div className="tactical-panel rounded-2xl p-6 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-mono uppercase tracking-wider text-amber-500 dark:text-amber-400 font-bold flex items-center gap-1.5">
                <UserPlus size={15} />
                Squad Capacity ({teamSize} Players)
              </label>
              <span className="text-xs font-mono text-emerald-500 font-bold">
                Unfilled slots will be AI Bots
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
                        ? 'dark:bg-game-dark dark:border-amber-400 dark:text-amber-400 bg-amber-50 border-amber-500 text-amber-800 shadow-sm ring-1 ring-amber-400/50'
                        : 'dark:bg-slate-950/60 dark:border-slate-800 dark:text-slate-300 bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <div className="text-sm font-extrabold">{size}</div>
                    <div className="text-[9px] opacity-70">SEATS</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Game Mode */}
          <div className="tactical-panel rounded-2xl p-6 space-y-3">
            <label className="text-xs font-mono uppercase tracking-wider text-amber-500 dark:text-amber-400 font-bold flex items-center gap-1.5">
              <Crosshair size={14} />
              Game Mode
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
                      className={`p-2 rounded-lg mt-0.5 ${
                        isSelected
                          ? 'dark:bg-amber-400 dark:text-slate-950 bg-amber-500 text-white'
                          : 'dark:bg-slate-900 dark:text-amber-400 bg-slate-200 text-slate-700'
                      }`}
                    >
                      <Icon size={16} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="font-bold text-xs font-mono dark:text-slate-100 text-slate-900">
                          {mode.name}
                        </span>
                        <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-amber-500/15 text-amber-500 font-bold">
                          {mode.tag}
                        </span>
                      </div>
                      <p className="text-[11px] dark:text-slate-300 text-slate-600 leading-snug">
                        {mode.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Difficulty Pacing */}
          <div className="tactical-panel rounded-2xl p-6 space-y-3">
            <label className="text-xs font-mono uppercase tracking-wider text-amber-500 dark:text-amber-400 font-bold flex items-center gap-1.5">
              <Gauge size={14} />
              Timer & Strikes Pacing
            </label>

            <div className="grid grid-cols-3 gap-2">
              {DIFFICULTIES.map((diff) => {
                const isSelected = difficulty === diff.id;
                return (
                  <button
                    key={diff.id}
                    type="button"
                    onClick={() => setDifficulty(diff.id)}
                    className={`p-3 rounded-xl text-center transition-all border flex flex-col justify-between cursor-pointer ${
                      isSelected
                        ? 'dark:bg-game-dark dark:border-amber-400 dark:text-white bg-amber-50 border-amber-500 text-slate-900 shadow-sm ring-1 ring-amber-400/50'
                        : 'dark:bg-slate-950/60 dark:border-slate-800 bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <div className="font-mono text-xs font-bold truncate mb-1">
                      {diff.id}
                    </div>
                    <div className="text-[10px] font-mono dark:text-slate-300 text-slate-600">
                      {diff.label.split('(')[1]?.replace(')', '') || diff.label}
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
                <span>STARTING LOBBY...</span>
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
