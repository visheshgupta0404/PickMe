import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '../context/GameContext';
import { ShieldAlert, Zap, Skull, Shield } from 'lucide-react';

export const StrikeTracker = () => {
  const { strikesRemaining, maxStrikes } = useGame();

  return (
    <div className="tactical-panel rounded-2xl p-4 border dark:border-slate-800 border-slate-200 flex items-center justify-between">
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center dark:bg-amber-500/15 bg-amber-100 dark:border dark:border-amber-500/30 border-amber-300 text-amber-500 dark:text-amber-400">
          <ShieldAlert size={16} />
        </div>
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest dark:text-slate-300 text-slate-600 block font-bold">
            STRIKE TOLERANCE
          </span>
          <span className="text-xs font-mono font-black dark:text-white text-slate-900">
            {strikesRemaining} of {maxStrikes} Remaining
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {Array.from({ length: maxStrikes }).map((_, index) => {
          const isIntact = index < strikesRemaining;
          return (
            <AnimatePresence key={index} mode="wait">
              {isIntact ? (
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 1.4, opacity: 0, rotate: 20 }}
                  whileHover={{ scale: 1.1 }}
                  className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/50 flex items-center justify-center text-amber-500 dark:text-amber-400 shadow-tactical-gold"
                  title="Strike Intact"
                >
                  <Zap size={16} className="fill-current text-amber-500 dark:text-amber-400" />
                </motion.div>
              ) : (
                <motion.div
                  initial={{ scale: 1.2, opacity: 0 }}
                  animate={{ scale: 1, opacity: 0.5 }}
                  className="w-9 h-9 rounded-xl dark:bg-slate-950 bg-slate-200 border dark:border-slate-800 border-slate-300 flex items-center justify-center dark:text-slate-400 text-slate-500 line-through"
                  title="Strike Lost"
                >
                  <Skull size={15} />
                </motion.div>
              )}
            </AnimatePresence>
          );
        })}
      </div>
    </div>
  );
};
