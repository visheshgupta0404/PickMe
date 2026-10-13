import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useGame } from '../context/GameContext';
import { Shield, Bot, User, Users, RefreshCw, Activity, UserPlus, KeyRound, Copy, Check, Volume2, VolumeX, Radio, FileText } from 'lucide-react';

export const RoomHeader = () => {
  const {
    roomId,
    roomPassword,
    roomType,
    difficulty,
    currentRound,
    teamSize,
    suspects,
    resetGame,
    isSocketConnected,
    isAudioMuted,
    isVoiceMuted,
    toggleAudio,
    toggleVoice,
    setInspectingDossierSuspect
  } = useGame();
  const [copied, setCopied] = useState(false);

  const getModeDetails = () => {
    switch (roomType) {
      case 'SOLO':
        return { label: 'Solo Cell', icon: User, color: 'text-amber-500 dark:text-amber-400', bg: 'bg-amber-500/10 border-amber-500/30' };
      case 'ALL_HUMAN':
        return { label: 'All-Human Chamber', icon: Users, color: 'text-rose-500 dark:text-rose-400', bg: 'bg-rose-500/10 border-rose-500/30' };
      default:
        return { label: 'AI Infiltrator Protocol', icon: Bot, color: 'text-amber-500 dark:text-amber-400', bg: 'bg-amber-500/10 border-amber-500/30' };
    }
  };

  const handleCopyInvite = () => {
    navigator.clipboard.writeText(`Join PickMe Chamber: ${roomId} | Passcode: ${roomPassword}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleOpenTopDossier = () => {
    const target = suspects.find(s => !s.isCleared && !s.isUser) || suspects[0];
    if (target) setInspectingDossierSuspect(target);
  };

  const mode = getModeDetails();
  const ModeIcon = mode.icon;
  const activeCount = suspects.filter(s => !s.isCleared).length;

  return (
    <header className="tactical-panel rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 border dark:border-slate-800 border-slate-200">
      {/* Left: Tactical Call Sign, Room ID & Leader Passcode */}
      <div className="flex items-center gap-3.5">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-amber-500 shadow-sm dark:bg-game-dark dark:border dark:border-amber-500/30 bg-amber-50 border border-amber-300">
          <Activity size={18} className="animate-pulse" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-lg tracking-tight dark:text-white text-slate-900 font-display">
              PICK<span className="text-amber-500">ME</span>
            </span>
            <span className="text-xs font-mono px-2 py-0.5 rounded dark:bg-slate-950 dark:border-slate-700 bg-slate-100 border border-slate-300 text-amber-600 dark:text-amber-400 font-bold">
              {roomId}
            </span>

            {/* Room Passcode Badge */}
            {roomPassword && (
              <button
                type="button"
                onClick={handleCopyInvite}
                className="text-[11px] font-mono px-2 py-0.5 rounded dark:bg-slate-950 dark:border-emerald-500/50 bg-emerald-50 border border-emerald-300 text-emerald-600 dark:text-emerald-400 font-black flex items-center gap-1 hover:opacity-80 transition-opacity cursor-pointer shadow-sm"
                title="Click to copy room ID & passcode"
              >
                <KeyRound size={11} />
                <span>CODE: {roomPassword}</span>
                {copied ? <Check size={11} className="text-emerald-500" /> : <Copy size={11} className="opacity-70" />}
              </button>
            )}
          </div>
          <div className="text-[10px] dark:text-slate-300 text-slate-600 font-mono flex items-center gap-1.5 mt-0.5 font-semibold">
            <span className={`w-1.5 h-1.5 rounded-full ${isSocketConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500 animate-pulse'}`} />
            <span>{isSocketConnected ? 'LIVE SOCKET FEED // REAL-TIME SYNC' : 'LOCAL ENGINE // OFFLINE MODE'}</span>
          </div>
        </div>
      </div>

      {/* Center: Mission Badges & Dynamic Capacity */}
      <div className="flex items-center gap-2.5 flex-wrap">
        <div className={`px-3 py-1.5 rounded-xl border text-xs font-mono font-bold flex items-center gap-1.5 ${mode.bg} ${mode.color}`}>
          <ModeIcon size={14} />
          <span>{mode.label}</span>
        </div>

        <div className="px-3 py-1.5 rounded-xl dark:bg-slate-950 dark:border-slate-800 bg-slate-100 border border-slate-200 text-xs font-mono dark:text-slate-200 text-slate-800 flex items-center gap-1.5 font-bold">
          <UserPlus size={13} className="text-amber-500" />
          <span>CAPACITY: <strong className="text-amber-500 dark:text-amber-400">{activeCount}/{teamSize} Operatives</strong></span>
        </div>

        <div className="px-3 py-1.5 rounded-xl dark:bg-slate-950 dark:border-slate-800 bg-slate-100 border border-slate-200 text-xs font-mono dark:text-slate-200 text-slate-800 font-semibold">
          PRESSURE: <span className="text-amber-500 dark:text-amber-400 font-bold">{difficulty}</span>
        </div>

        <div className="px-3 py-1.5 rounded-xl dark:bg-slate-950 dark:border-slate-800 bg-slate-100 border border-slate-200 text-xs font-mono dark:text-slate-200 text-slate-800 font-semibold">
          CYCLE: <span className="text-amber-500 dark:text-amber-400 font-bold">ROUND {currentRound}</span>
        </div>
      </div>

      {/* Right: Tactical Tools, Audio Toggles & Abort */}
      <div className="flex items-center gap-2">
        {/* Quick Case File Access */}
        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          onClick={handleOpenTopDossier}
          className="px-3 py-1.5 rounded-xl border text-xs font-mono font-bold flex items-center gap-1.5 shadow-sm cursor-pointer dark:bg-amber-500/10 dark:border-amber-500/30 dark:text-amber-300 bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100 dark:hover:bg-amber-500/20"
          title="Open Classified Case Dossier"
        >
          <FileText size={13} />
          <span>DOSSIER</span>
        </motion.button>

        {/* SFX Audio Master Toggle */}
        <button
          type="button"
          onClick={toggleAudio}
          className={`p-2 rounded-xl border text-xs font-mono font-bold flex items-center gap-1 transition-colors cursor-pointer ${
            isAudioMuted
              ? 'dark:bg-slate-900 bg-slate-100 text-slate-500 border-slate-300 dark:border-slate-800'
              : 'dark:bg-emerald-500/15 bg-emerald-50 text-emerald-600 dark:text-emerald-400 border-emerald-300 dark:border-emerald-500/40'
          }`}
          title={isAudioMuted ? 'Unmute all audio' : 'Mute all audio'}
          aria-label={isAudioMuted ? 'Unmute all audio' : 'Mute all audio'}
          aria-pressed={isAudioMuted}
        >
          {isAudioMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
        </button>

        {/* Radio Voice Dispatcher Toggle */}
        <button
          type="button"
          onClick={toggleVoice}
          className={`p-2 rounded-xl border text-xs font-mono font-bold flex items-center gap-1 transition-colors cursor-pointer ${
            isVoiceMuted
              ? 'dark:bg-slate-900 bg-slate-100 text-slate-500 border-slate-300 dark:border-slate-800'
              : 'dark:bg-sky-500/15 bg-sky-50 text-sky-600 dark:text-sky-400 border-sky-300 dark:border-sky-500/40'
          }`}
          title={isVoiceMuted ? 'Enable Voice Dispatcher' : 'Mute Voice Dispatcher'}
        >
          <Radio size={14} />
        </button>

        {/* Abort Session */}
        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          onClick={resetGame}
          className="px-3.5 py-1.5 rounded-xl border text-xs font-mono font-bold flex items-center gap-1.5 transition-colors shadow-sm cursor-pointer dark:bg-slate-950 dark:border-slate-800 dark:text-slate-300 dark:hover:text-rose-400 dark:hover:border-rose-500/40 bg-white border-slate-300 text-slate-700 hover:text-rose-600 hover:border-rose-300"
        >
          <RefreshCw size={13} />
          <span>Abort</span>
        </motion.button>
      </div>
    </header>
  );
};
