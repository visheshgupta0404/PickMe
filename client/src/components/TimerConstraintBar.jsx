import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useGame } from '../context/GameContext';
import { Clock, AlignLeft, FastForward, AlertTriangle } from 'lucide-react';
import { sounds } from '../utils/soundEffects';

export const TimerConstraintBar = () => {
  const { timeLeft, startingTimer, minWords, advanceToNextRound, gameStatus } = useGame();

  const progressPercent = Math.min(100, Math.max(0, (timeLeft / startingTimer) * 100));
  const isUrgent = timeLeft <= 15;

  // Heartbeat pulse audio on critical countdown (<10s)
  useEffect(() => {
    if (gameStatus === 'IN_PROGRESS' && timeLeft <= 10 && timeLeft > 0) {
      const intensity = 1 + (10 - timeLeft) * 0.15;
      sounds.playHeartbeat(intensity);
    }
  }, [timeLeft, gameStatus]);

  return (
    <div className="tactical-panel rounded-2xl p-4 border dark:border-slate-800 border-slate-200 space-y-3">
      <div className="flex items-center justify-between flex-wrap gap-2">
        {/* Left: Interrogation Window Counter */}
        <div className="flex items-center gap-3">
          <div
            className={`p-2.5 rounded-xl transition-all ${
              isUrgent
                ? 'bg-rose-500/20 text-rose-500 dark:text-rose-400 animate-pulse-fast border border-rose-500/50'
                : 'bg-amber-500/15 text-amber-500 dark:text-amber-400 border border-amber-500/30'
            }`}
          >
            {isUrgent ? <AlertTriangle size={18} /> : <Clock size={18} />}
          </div>
          <div>
            <div className="text-[10px] font-mono dark:text-slate-300 text-slate-600 uppercase tracking-widest flex items-center gap-1.5 font-bold">
              <span>INTERROGATION WINDOW</span>
              {isUrgent && <span className="text-rose-500 dark:text-rose-400 font-bold animate-pulse">// CRITICAL BLITZ</span>}
            </div>
            <div
              className={`text-2xl font-mono font-black tracking-tight ${
                isUrgent ? 'text-rose-500 dark:text-rose-400 animate-pulse' : 'dark:text-white text-slate-900'
              }`}
            >
              {/* BUG-001 FIX: proper mm:ss format */}
              {Math.floor(timeLeft / 60).toString().padStart(2, '0')}:{(timeLeft % 60).toString().padStart(2, '0')}
            </div>
          </div>
        </div>

        {/* Center: Dynamic CSP Practical Word Limit */}
        <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl dark:bg-slate-950 bg-slate-100 border dark:border-slate-800 border-slate-200 text-xs font-mono">
          <AlignLeft size={14} className="text-amber-500" />
          <span className="dark:text-slate-300 text-slate-700 font-semibold">Verbal Constraint:</span>
          <span className="text-amber-500 dark:text-amber-400 font-black text-sm">{minWords} words min</span>
        </div>

        {/* Right: Manual Round Escalation */}
        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          onClick={advanceToNextRound}
          className="px-3.5 py-2 rounded-xl border text-xs font-mono font-bold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer dark:bg-amber-500/15 dark:hover:bg-amber-500/25 dark:border-amber-500/40 dark:text-amber-300 bg-amber-50 hover:bg-amber-100 border-amber-300 text-amber-800"
        >
          <FastForward size={14} />
          <span>Escalate Cycle →</span>
        </motion.button>
      </div>

      {/* Military Progress Bar */}
      <div className="w-full h-2 rounded-full dark:bg-slate-950 bg-slate-200 border dark:border-slate-800 border-slate-300 overflow-hidden relative">
        <motion.div
          className={`h-full rounded-full transition-all duration-300 ${
            isUrgent
              ? 'bg-gradient-to-r from-rose-600 via-rose-500 to-amber-500 shadow-tactical-crimson'
              : 'bg-gradient-to-r from-amber-600 via-amber-500 to-amber-400 shadow-tactical-gold'
          }`}
          style={{ width: `${progressPercent}%` }}
          initial={false}
          animate={{ width: `${progressPercent}%` }}
        />
      </div>
    </div>
  );
};
