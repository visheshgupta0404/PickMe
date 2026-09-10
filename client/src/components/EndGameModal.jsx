import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '../context/GameContext';
import { Trophy, Skull, RefreshCw, Award, Target, Zap } from 'lucide-react';

export const EndGameModal = () => {
  const { gameStatus, resetGame, efficiencyScore, strikesRemaining, maxStrikes, lastAccusedSuspect, messages } = useGame();

  if (gameStatus !== 'VICTORY' && gameStatus !== 'DEFEAT') return null;

  const isVictory = gameStatus === 'VICTORY';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.88, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className={`rounded-3xl max-w-lg w-full p-8 text-center space-y-6 border ${
            isVictory
              ? 'tactical-panel-gold border-amber-500 shadow-tactical-gold'
              : 'tactical-panel-crimson border-rose-500 shadow-tactical-crimson'
          }`}
        >
          {/* Status Badge Icon */}
          <div className="flex justify-center">
            <div
              className={`w-20 h-20 rounded-2xl flex items-center justify-center text-4xl shadow-lg border ${
                isVictory
                  ? 'bg-amber-500/20 border-amber-500 text-amber-500 shadow-tactical-gold'
                  : 'bg-rose-500/20 border-rose-500 text-rose-500 shadow-tactical-crimson'
              }`}
            >
              {isVictory ? <Trophy size={42} /> : <Skull size={42} />}
            </div>
          </div>

          <div>
            <div
              className={`text-[11px] font-mono uppercase tracking-widest font-extrabold mb-1 ${
                isVictory ? 'text-amber-500 dark:text-amber-400' : 'text-rose-500 dark:text-rose-400'
              }`}
            >
              {isVictory ? 'DEBRIEFING // INFILTRATOR UNMASKED' : 'SYSTEM OVERRUN // TARGET ESCAPED'}
            </div>
            <h2 className="text-3xl font-black dark:text-white text-slate-900 font-display">
              {isVictory ? 'TACTICAL VICTORY' : 'INVESTIGATION COMPROMISED'}
            </h2>
            <p className="dark:text-slate-200 text-slate-700 text-xs sm:text-sm mt-2 max-w-sm mx-auto leading-relaxed font-semibold">
              {isVictory
                ? `You accurately isolated and accused ${lastAccusedSuspect?.name} under rigorous interrogation pressure.`
                : 'All operational strikes exhausted. The Hidden One successfully evaded detection and escaped.'}
            </p>
          </div>

          {/* Efficiency Breakdown Metrics */}
          {isVictory && (
            <div className="grid grid-cols-3 gap-2.5 dark:bg-slate-950 bg-slate-100 rounded-2xl p-4 border dark:border-slate-800 border-slate-300">
              <div className="p-2 text-center">
                <div className="text-[10px] dark:text-slate-300 text-slate-600 font-mono mb-1 flex items-center justify-center gap-1 uppercase font-bold">
                  <Award size={13} className="text-amber-500" />
                  Efficiency
                </div>
                <div className="text-2xl font-black text-amber-500 font-mono">{efficiencyScore}</div>
              </div>

              <div className="p-2 text-center border-x dark:border-slate-800 border-slate-300">
                <div className="text-[10px] dark:text-slate-300 text-slate-600 font-mono mb-1 flex items-center justify-center gap-1 uppercase font-bold">
                  <Zap size={13} className="text-amber-500" />
                  Strikes Left
                </div>
                <div className="text-2xl font-black dark:text-slate-100 text-slate-900 font-mono">
                  {strikesRemaining}/{maxStrikes}
                </div>
              </div>

              <div className="p-2 text-center">
                <div className="text-[10px] dark:text-slate-300 text-slate-600 font-mono mb-1 flex items-center justify-center gap-1 uppercase font-bold">
                  <Target size={13} className="text-emerald-500" />
                  Exchanges
                </div>
                <div className="text-2xl font-black text-emerald-500 font-mono">{messages.length}</div>
              </div>
            </div>
          )}

          {/* Re-deploy Action */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={resetGame}
            className={`w-full py-4 rounded-xl font-display font-bold text-sm tracking-wider uppercase flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer ${
              isVictory
                ? 'bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 text-slate-950 shadow-tactical-gold'
                : 'bg-gradient-to-r from-rose-600 to-rose-500 text-white shadow-tactical-crimson'
            }`}
          >
            <RefreshCw size={16} />
            <span>DISPATCH NEW MISSION</span>
          </motion.button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
