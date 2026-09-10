import React from 'react';
import { motion } from 'framer-motion';
import { getAvatarById } from '../data/avatars';
import { useGame } from '../context/GameContext';
import { Crosshair, AlertTriangle, CheckCircle2, Activity, Eye, Shield } from 'lucide-react';

export const SuspectCard = ({ suspect, onPick }) => {
  const { roomType, setInspectingDossierSuspect } = useGame();
  const avatar = getAvatarById(suspect.avatarId);
  const isCleared = suspect.isCleared;
  const isUser = suspect.isUser;
  const score = suspect.pickScore || 0;

  // Suspicion color thresholds with high contrast
  const getScoreTheme = (val) => {
    if (val >= 60) {
      return {
        text: 'text-rose-500 dark:text-rose-400',
        bg: 'bg-rose-500',
        barGlow: 'shadow-tactical-crimson',
        label: 'CRITICAL SUSPICION',
        border: 'border-rose-500/50'
      };
    }
    if (val >= 30) {
      return {
        text: 'text-amber-500 dark:text-amber-400',
        bg: 'bg-amber-500',
        barGlow: 'shadow-tactical-gold',
        label: 'ELEVATED CADENCE',
        border: 'border-amber-500/50'
      };
    }
    return {
      text: 'text-emerald-500 dark:text-emerald-400',
      bg: 'bg-emerald-500',
      barGlow: 'shadow-tactical-emerald',
      label: 'NOMINAL BASELINE',
      border: 'border-emerald-500/50'
    };
  };

  const theme = getScoreTheme(score);
  const showClassifier = roomType !== 'ALL_HUMAN';

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: isCleared ? 0 : -3 }}
      className={`relative rounded-2xl p-4 transition-all duration-300 border flex flex-col justify-between ${
        isCleared
          ? 'dark:bg-slate-950/70 bg-slate-100 border-slate-300 dark:border-slate-800 opacity-60'
          : 'tactical-panel border-slate-300 dark:border-slate-700/90 hover:border-amber-500 shadow-sm'
      }`}
    >
      {/* Cleared / Innocent Stamp Overlay */}
      {isCleared && (
        <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-[2px] rounded-2xl z-10 flex flex-col items-center justify-center p-4 text-center">
          <div className="px-3.5 py-1.5 rounded-lg bg-emerald-500/20 border-2 border-emerald-500 text-emerald-400 text-xs font-mono font-black flex items-center gap-1.5 shadow-tactical-emerald rotate-[-3deg]">
            <CheckCircle2 size={16} strokeWidth={3} />
            <span>CLEARED // INNOCENT</span>
          </div>
          <span className="text-[11px] text-slate-200 mt-1.5 font-mono uppercase tracking-wider font-bold">
            Search Space Pruned
          </span>
        </div>
      )}

      {/* Card Header */}
      <div>
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shadow-inner relative dark:bg-slate-900 dark:border dark:border-slate-700 bg-white border border-slate-300">
              {avatar.emoji}
              <span className="absolute -bottom-1 -right-1 w-3 h-3 rounded-full bg-emerald-500 border-2 dark:border-slate-950 border-white" title="Online Cadence"></span>
            </div>
            <div>
              <div className="font-extrabold text-sm dark:text-white text-slate-900 flex items-center gap-1.5 font-display">
                <span>{suspect.name}</span>
                {isUser && (
                  <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-amber-500 text-slate-950 font-black">
                    YOU
                  </span>
                )}
              </div>
              <div className="text-[11px] text-amber-500 dark:text-amber-400 font-mono font-bold tracking-wide">
                {avatar.callsign || 'OPERATIVE'} // {suspect.title}
              </div>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1">
            <span
              className={`text-[9px] font-mono px-2 py-0.5 rounded font-bold uppercase ${
                isCleared
                  ? 'bg-emerald-500/20 text-emerald-500 dark:text-emerald-400 border border-emerald-500/40'
                  : 'dark:bg-slate-900 dark:text-slate-100 bg-slate-100 text-slate-800 border dark:border-slate-700 border-slate-300'
              }`}
            >
              {isCleared ? 'CLEARED' : 'SUSPECT'}
            </span>

            {suspect.personalityLabel && (
              <span className="text-[9px] font-mono dark:text-amber-300 text-amber-700 font-bold flex items-center gap-1">
                <span>{suspect.personalityIcon || '🧠'}</span>
                <span className="truncate max-w-[80px]">{suspect.personalityLabel}</span>
              </span>
            )}
          </div>
        </div>

        {/* Live Suspicion Pick Score (Hidden in All-Human Mode) */}
        {showClassifier && (
          <div className="mb-3 dark:bg-slate-950 bg-slate-50 rounded-xl p-3 border dark:border-slate-800 border-slate-200 space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="dark:text-slate-200 text-slate-700 text-[10px] flex items-center gap-1.5 uppercase font-bold tracking-wider">
                <Activity size={13} className={theme.text} />
                <span>{theme.label}</span>
              </span>
              <span className={`font-mono font-black text-sm ${theme.text}`}>{score}%</span>
            </div>

            {/* Suspicion Bar */}
            <div className="w-full h-2 rounded-full dark:bg-slate-900 bg-slate-200 overflow-hidden">
              <motion.div
                className={`h-full rounded-full ${theme.bg} ${theme.barGlow}`}
                style={{ width: `${score}%` }}
                initial={{ width: 0 }}
                animate={{ width: `${score}%` }}
                transition={{ duration: 0.8 }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Card Action Controls: Inspect Dossier & Accuse */}
      <div className="flex items-center gap-2 pt-1">
        <button
          type="button"
          onClick={() => setInspectingDossierSuspect(suspect)}
          className="p-2.5 rounded-xl border dark:border-slate-700 border-slate-300 dark:bg-slate-900 bg-slate-100 dark:text-slate-200 text-slate-700 hover:text-amber-500 dark:hover:text-amber-400 hover:border-amber-400 transition-colors cursor-pointer"
          title="Inspect Classified Dossier"
        >
          <Eye size={14} />
        </button>

        {!isUser && (
          <motion.button
            type="button"
            whileHover={{ scale: isCleared ? 1 : 1.02 }}
            whileTap={{ scale: isCleared ? 1 : 0.98 }}
            disabled={isCleared}
            onClick={() => onPick(suspect)}
            className={`flex-1 py-2.5 rounded-xl font-mono text-xs font-bold flex items-center justify-center gap-2 transition-all duration-200 border cursor-pointer ${
              isCleared
                ? 'dark:bg-slate-950 dark:text-slate-700 bg-slate-100 text-slate-400 border-slate-300 dark:border-slate-900 cursor-not-allowed'
                : 'dark:bg-rose-500/15 dark:hover:bg-rose-500/25 dark:text-rose-300 dark:border-rose-500/40 bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-300 shadow-sm'
            }`}
          >
            <Crosshair size={14} />
            <span>ACCUSE (PICK)</span>
          </motion.button>
        )}
      </div>
    </motion.div>
  );
};
