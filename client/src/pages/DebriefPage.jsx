import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { Trophy, Skull, Award, Target, Zap, RefreshCw, Shield, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

export const DebriefPage = () => {
  const { gameStatus, efficiencyScore, strikesRemaining, maxStrikes, lastAccusedSuspect, messages, suspects, resetGame } = useGame();
  const navigate = useNavigate();

  const isComplete = gameStatus === 'VICTORY' || gameStatus === 'DEFEAT';
  const isVictory = gameStatus === 'VICTORY';

  if (!isComplete) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center text-3xl shadow-sm dark:bg-game-panel dark:text-amber-400 bg-amber-100 text-amber-700 border border-amber-500/30">
          <Award size={32} />
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl sm:text-3xl font-black font-display dark:text-white text-slate-900">
            NO COMPLETED CASE FILE
          </h2>
          <p className="text-xs sm:text-sm font-mono dark:text-slate-300 text-slate-600 max-w-md mx-auto font-semibold">
            A comprehensive case debrief is compiled once an interrogation session reaches Victory or Defeat.
          </p>
        </div>

        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => navigate('/lobby')}
          className="px-6 py-3.5 rounded-xl font-mono text-xs font-bold flex items-center gap-2 mx-auto shadow-tactical-gold cursor-pointer dark:bg-amber-500 dark:text-slate-950 bg-amber-600 text-white"
        >
          <span>ENTER INTERROGATION BRIEFING</span>
          <ArrowRight size={15} />
        </motion.button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Debrief Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b dark:border-slate-800 border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-2 font-mono text-xs font-bold text-amber-500 uppercase tracking-widest">
            <Award size={14} />
            <span>MISSION CASE RESOLUTION DEBRIEF</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black font-display dark:text-white text-slate-900">
            {isVictory ? '🎉 TACTICAL VICTORY // INFILTRATOR UNMASKED' : '💀 MISSION COMPROMISED // TARGET ESCAPED'}
          </h1>
        </div>

        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => {
            resetGame();
            navigate('/lobby');
          }}
          className="px-5 py-2.5 rounded-xl font-mono text-xs font-bold flex items-center gap-2 shadow-tactical-gold cursor-pointer dark:bg-amber-500 dark:text-slate-950 bg-amber-600 text-white"
        >
          <RefreshCw size={14} />
          <span>INITIALIZE NEW SESSION</span>
        </motion.button>
      </div>

      {/* Metrics Banner */}
      {isVictory && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="tactical-panel rounded-2xl p-6 text-center">
            <div className="text-[11px] font-mono dark:text-slate-300 text-slate-600 mb-1 flex items-center justify-center gap-1.5 uppercase font-bold">
              <Award size={14} className="text-amber-500" />
              Efficiency Score
            </div>
            <div className="text-3xl font-black text-amber-500 font-mono">{efficiencyScore}</div>
          </div>

          <div className="tactical-panel rounded-2xl p-6 text-center">
            <div className="text-[11px] font-mono dark:text-slate-300 text-slate-600 mb-1 flex items-center justify-center gap-1.5 uppercase font-bold">
              <Zap size={14} className="text-amber-500" />
              Strikes Preserved
            </div>
            <div className="text-3xl font-black dark:text-slate-100 text-slate-900 font-mono">
              {strikesRemaining} / {maxStrikes}
            </div>
          </div>

          <div className="tactical-panel rounded-2xl p-6 text-center">
            <div className="text-[11px] font-mono dark:text-slate-300 text-slate-600 mb-1 flex items-center justify-center gap-1.5 uppercase font-bold">
              <Target size={14} className="text-emerald-500" />
              Exchanges Required
            </div>
            <div className="text-3xl font-black text-emerald-500 font-mono">{messages.length}</div>
          </div>
        </div>
      )}

      {/* Suspect Breakdown & Chat Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Suspect Roster Result */}
        <div className="lg:col-span-5 space-y-3">
          <h3 className="text-sm font-mono font-bold text-amber-500 dark:text-amber-400 uppercase tracking-widest">
            Suspect Personnel Roster
          </h3>
          <div className="space-y-2.5">
            {suspects.map((s) => (
              <div
                key={s.id}
                className="tactical-panel rounded-xl p-3.5 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="font-bold text-sm dark:text-white text-slate-900 font-display">
                    {s.name}
                  </div>
                  <div className="text-[11px] font-mono dark:text-slate-300 text-slate-600 font-semibold">
                    {s.title} {s.isUser && '(YOU)'}
                  </div>
                </div>

                <div className="text-right">
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                      s.isCleared
                        ? 'bg-emerald-500/20 text-emerald-500 dark:text-emerald-400 border border-emerald-500/40'
                        : 'bg-amber-500/20 text-amber-500 dark:text-amber-400 border border-amber-500/40'
                    }`}
                  >
                    {s.isCleared ? 'CLEARED' : 'ACCUSED'}
                  </span>
                  <div className="text-[10px] font-mono dark:text-slate-300 text-slate-600 font-bold mt-0.5">
                    Score: {s.pickScore}%
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Message Transcript Record */}
        <div className="lg:col-span-7 space-y-3">
          <h3 className="text-sm font-mono font-bold text-amber-500 dark:text-amber-400 uppercase tracking-widest">
            Complete Dialogue Archive ({messages.length} Entries)
          </h3>
          <div className="tactical-panel rounded-2xl p-4 max-h-[450px] overflow-y-auto space-y-3">
            {messages.map((m) => (
              <div key={m.id} className="text-xs p-3 rounded-lg dark:bg-game-dark bg-slate-100 border dark:border-slate-700 border-slate-200">
                <div className="flex items-center justify-between font-mono text-[10px] opacity-90 mb-1">
                  <span className="font-bold text-amber-500">{m.senderName || 'SYSTEM'}</span>
                  <span className="dark:text-slate-300 text-slate-500 font-semibold">{m.timestamp}</span>
                </div>
                <div className="dark:text-slate-100 text-slate-900 font-sans text-xs font-medium">{m.content}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
