import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useGame } from '../context/GameContext';
import { AvatarSelector } from '../components/AvatarSelector';
import { NameGenerator } from '../components/NameGenerator';
import { KeyRound, ArrowLeft, Play, AlertTriangle, Shield, Users, Radio } from 'lucide-react';

export const JoinRoomPage = () => {
  const navigate = useNavigate();
  const {
    userName,
    setUserName,
    userTitle,
    setUserTitle,
    userAvatarId,
    setUserAvatarId,
    randomizeIdentity,
    joinRoom
  } = useGame();

  const [joinRoomId, setJoinRoomId] = useState('');
  const [joinPasscode, setJoinPasscode] = useState('');
  const [isJoining, setIsJoining] = useState(false);
  const [joinError, setJoinError] = useState('');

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
      setJoinError('Please enter a Room ID Code (e.g. ROOM-7842 or 7842).');
      return;
    }

    setJoinError('');
    setIsJoining(true);
    try {
      await joinRoom(cleanedId, cleanedPass);
      navigate('/lobby');
    } catch (err) {
      setJoinError(err.message || 'Failed to join room. Check ID and passcode.');
    } finally {
      setIsJoining(false);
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
            <span className="px-2.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/40 text-emerald-500 dark:text-emerald-400 font-mono text-[11px] font-bold tracking-widest uppercase flex items-center gap-1.5 shadow-sm">
              <KeyRound size={12} />
              JOIN MULTIPLAYER CHAMBER
            </span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight dark:text-white text-slate-900 font-display">
            ENTER ROOM WITH CODE
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('/create')}
            className="px-4 py-2.5 rounded-xl border dark:border-slate-700 border-slate-300 dark:bg-game-dark bg-slate-100 text-xs font-mono font-bold dark:text-slate-200 text-slate-700 hover:border-amber-400 cursor-pointer shadow-sm transition-all"
          >
            Want to Host instead? Create Room →
          </button>
        </div>
      </motion.div>

      {/* Main Grid: Left Identity / Right Room Input */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Operative Identity Setup (7 cols) */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-7 space-y-6 tactical-panel rounded-2xl p-6 sm:p-8"
        >
          <div className="flex items-center justify-between pb-2 border-b dark:border-slate-800 border-slate-200">
            <div>
              <h2 className="font-display font-black text-xl dark:text-white text-slate-900">
                1. Your Operative Dossier
              </h2>
              <p className="text-xs dark:text-slate-300 text-slate-600 font-semibold mt-0.5">
                Customize your name, alias, and avatar before entering the multiplayer lobby.
              </p>
            </div>
            <span className="text-[10px] font-mono px-2 py-1 rounded bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-bold border border-emerald-500/30">
              OPERATIVE PROFILE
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

        {/* Right Column: Room Code Input (5 cols) */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.15 }}
          className="lg:col-span-5 space-y-6"
        >
          <form onSubmit={handleJoinChamber} className="tactical-panel rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="space-y-2">
              <h3 className="font-display font-black text-lg dark:text-white text-slate-900">
                2. Chamber Frequency Details
              </h3>
              <p className="text-xs dark:text-slate-300 text-slate-600 font-semibold">
                Enter the Room Code and Passcode given by the room leader.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-mono dark:text-slate-200 text-slate-700 font-bold block mb-1">
                  Room ID Code <span className="text-amber-500">*</span>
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
                  Tip: Enter full code (ROOM-7842), 4 digits (7842), or paste invite message.
                </span>
              </div>

              <div>
                <label className="text-xs font-mono dark:text-slate-200 text-slate-700 font-bold block mb-1">
                  Security Passcode <span className="text-slate-400 font-normal">(Optional if open chamber)</span>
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

            {/* Error Banner */}
            {joinError && (
              <div className="p-3 rounded-xl dark:bg-rose-950/60 bg-rose-50 border dark:border-rose-900/60 border-rose-200 text-xs font-mono dark:text-rose-300 text-rose-700 font-bold flex items-center gap-2">
                <AlertTriangle size={14} className="flex-shrink-0" />
                <span>{joinError}</span>
              </div>
            )}

            <motion.button
              type="submit"
              whileHover={{ scale: isJoining ? 1 : 1.02 }}
              whileTap={{ scale: isJoining ? 1 : 0.98 }}
              disabled={isJoining}
              className="w-full py-4 rounded-xl font-display font-extrabold text-sm tracking-wider uppercase flex items-center justify-center gap-2 shadow-tactical-gold transition-all cursor-pointer dark:bg-amber-500 dark:text-slate-950 bg-amber-600 text-white disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isJoining ? (
                <>
                  <span className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                  <span>CONNECTING TO LOBBY...</span>
                </>
              ) : (
                <>
                  <Play size={18} className="fill-current" />
                  <span>ENTER MULTIPLAYER LOBBY →</span>
                </>
              )}
            </motion.button>
          </form>

          <div className="tactical-panel rounded-2xl p-5 space-y-2">
            <div className="flex items-center gap-2 font-mono text-xs font-bold text-amber-500">
              <Radio size={14} className="animate-pulse" />
              <span>Multiplayer Sync Information</span>
            </div>
            <p className="text-xs font-sans dark:text-slate-300 text-slate-600 leading-relaxed font-medium">
              Once you join, you will enter the live waiting lobby with other operatives. When the room host clicks <strong className="text-amber-500">START GAME</strong>, everyone will be dispatched into the interrogation chamber simultaneously!
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
