import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getInviteRoom, getInvitePasscode } from '../services/roomInvite';
import { motion } from 'framer-motion';
import { useGame } from '../context/GameContext';
import { NameGenerator } from '../components/NameGenerator';
import { ArrowLeft, Play, AlertTriangle } from 'lucide-react';

export const JoinRoomPage = () => {
  const navigate = useNavigate();
  const { search, hash } = useLocation();
  const {
    userName,
    setUserName,
    userTitle,
    setUserTitle,
    randomizeIdentity,
    joinRoom
  } = useGame();

  const [joinRoomId, setJoinRoomId] = useState(() => getInviteRoom(search));
  const [joinPasscode, setJoinPasscode] = useState(() => getInvitePasscode(hash));
  const [isJoining, setIsJoining] = useState(false);
  const [joinError, setJoinError] = useState('');

  const handleJoinChamber = async (e) => {
    e?.preventDefault?.();
    let cleanedId = joinRoomId.trim();
    let cleanedPass = joinPasscode.trim();

    // Support pasted invite string: "Room: HAWK-42 | Passcode: 4821"
    if (cleanedId.includes('|')) {
      const parts = cleanedId.split('|');
      cleanedId = parts[0].replace(/^(?:Room|Cell(?:\s*ID)?|Frequency)[:\s]*/i, '').trim();
      if (!cleanedPass && parts[1]) {
        cleanedPass = parts[1].replace(/Passcode[:\s]*/i, '').trim();
        setJoinPasscode(cleanedPass);
      }
    }

    if (!cleanedId) {
      setJoinError('Please enter a Room Code (e.g. HAWK-42, VIPER-88, or 7842).');
      return;
    }

    setJoinError('');
    setIsJoining(true);
    try {
      await joinRoom(cleanedId, cleanedPass);
      navigate('/lobby');
    } catch (err) {
      setJoinError(err.message || 'Room not found. Please check room code and passcode.');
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
    <div className="w-full max-w-[680px] mx-auto px-4 sm:px-6 py-8 space-y-6">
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
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight dark:text-white text-slate-900 font-display">
            Join a room
          </h1>
          <p className="text-xs font-mono dark:text-slate-400 text-slate-600 mt-0.5">
            Enter the room code shared by your host to jump straight into the lobby.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/create')}
          className="px-4 py-2.5 rounded-xl border dark:border-slate-700 border-slate-300 dark:bg-game-dark bg-slate-100 text-xs font-mono font-bold dark:text-slate-200 text-slate-700 hover:border-amber-400 cursor-pointer shadow-sm transition-all flex-shrink-0"
        >
          Want to host instead? Create Room →
        </button>
      </motion.div>

      {/* Single Centered Panel */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="tactical-panel rounded-2xl p-6 sm:p-8 space-y-6"
      >
        <form onSubmit={handleJoinChamber} className="space-y-6">
          {/* Section 1: Player Profile */}
          <div>
            <div className="flex items-center justify-between pb-3 border-b dark:border-slate-800 border-slate-200 mb-4">
              <div>
                <h2 className="font-display font-black text-base dark:text-white text-slate-900">
                  Your Player Profile
                </h2>
                <p className="text-xs dark:text-slate-400 text-slate-600">
                  Set your detective alias for this match.
                </p>
              </div>
              <span className="text-[10px] font-mono px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-bold">
                PLAYER DETAILS
              </span>
            </div>

            <NameGenerator
              name={userName}
              onNameChange={setUserName}
              onRandomize={randomizeIdentity}
            />
          </div>

          <div className="h-px dark:bg-slate-800 bg-slate-200" />

          {/* Section 2: Room Code & Passcode */}
          <div className="space-y-4">
            <div className="space-y-1 pb-3 border-b dark:border-slate-800 border-slate-200">
              <h3 className="font-display font-black text-base dark:text-white text-slate-900">
                Enter Room Code
              </h3>
              <p className="text-xs dark:text-slate-400 text-slate-600">
                Ask the room host for the Room Code and optional Passcode.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-mono dark:text-slate-200 text-slate-700 font-bold block mb-1">
                  Room code <span className="text-amber-500">*</span>
                </label>
                <input
                  type="text"
                  id="join-room-code" aria-label="Room code" autoComplete="off" spellCheck={false}
                  value={joinRoomId}
                  onChange={handleJoinRoomIdChange}
                  placeholder="e.g. HAWK-42 or VIPER-88 or 7842"
                  required
                  className="w-full px-4 py-3 rounded-xl dark:bg-game-dark bg-slate-100 border-2 dark:border-amber-500/50 border-amber-500/60 font-mono text-sm font-black text-amber-500 dark:text-amber-400 uppercase focus:outline-none focus:border-amber-400"
                />
                <span className="text-[10px] font-mono dark:text-slate-400 text-slate-500 mt-1 block">
                  Enter a room code, a PIN, or paste an invite.
                </span>
              </div>

              <div>
                <label className="text-xs font-mono dark:text-slate-200 text-slate-700 font-bold block mb-1">
                  Passcode <span className="text-slate-400 font-normal">(Optional for open rooms)</span>
                </label>
                <input
                  type="text"
                  id="join-room-passcode" aria-label="Room passcode" autoComplete="off"
                  value={joinPasscode}
                  onChange={(e) => setJoinPasscode(e.target.value)}
                  placeholder="e.g. 4821 or leave empty"
                  className="w-full px-4 py-3 rounded-xl dark:bg-game-dark bg-slate-100 border dark:border-slate-700 border-slate-300 font-mono text-sm font-extrabold text-emerald-500 dark:text-emerald-400 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Error Banner */}
          {joinError && (
            <div className="p-3.5 rounded-xl dark:bg-rose-950/60 bg-rose-50 border dark:border-rose-900/60 border-rose-200 text-xs font-mono dark:text-rose-300 text-rose-700 font-bold flex items-center gap-2">
              <AlertTriangle size={15} className="flex-shrink-0" />
              <span>{joinError}</span>
            </div>
          )}

          {/* Submit Button */}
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
      </motion.div>
    </div>
  );
};
