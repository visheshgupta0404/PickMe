import React from 'react';
import { motion } from 'framer-motion';
import { Dices, Fingerprint } from 'lucide-react';

export const NameGenerator = ({ name, onNameChange, onRandomize }) => {
  return (
    <div className="space-y-3 w-full">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Fingerprint size={16} className="text-amber-500" />
          <span className="text-xs font-mono uppercase tracking-widest text-amber-500 dark:text-amber-400 font-bold">
            Your Name / Alias
          </span>
        </div>
        <motion.button
          type="button"
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          onClick={onRandomize}
          className="px-3 py-1.5 rounded-lg border dark:border-amber-500/40 border-amber-500/50 dark:bg-amber-500/15 bg-amber-50 text-amber-600 dark:text-amber-300 text-xs font-mono font-bold flex items-center gap-1.5 hover:bg-amber-500/25 transition-all shadow-sm cursor-pointer"
        >
          <Dices size={14} className="text-amber-500" />
          <span>Randomize</span>
        </motion.button>
      </div>

      <div>
        <input
          type="text"
          aria-label="Your name" maxLength={40} autoComplete="nickname"
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder="Enter your name (e.g. Julian Sterling)..."
          className="w-full px-3.5 py-2.5 rounded-xl dark:bg-game-dark bg-slate-100 border dark:border-slate-700 border-slate-300 dark:text-white text-slate-900 placeholder-slate-400 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-sm font-mono font-semibold transition-all"
        />
      </div>
    </div>
  );
};
