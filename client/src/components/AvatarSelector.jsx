import React from 'react';
import { motion } from 'framer-motion';
import { AVATAR_PRESETS } from '../data/avatars';
import { Crosshair } from 'lucide-react';

export const AvatarSelector = ({ selectedAvatarId, onSelectAvatar }) => {
  return (
    <div className="w-full space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></div>
          <span className="text-xs font-mono uppercase tracking-widest text-amber-500 dark:text-amber-400 font-bold">
            Select Operative Dossier Profile
          </span>
        </div>
        <span className="text-xs text-slate-500 dark:text-slate-300 font-mono font-bold">
          6 Available Personnel
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {AVATAR_PRESETS.map((avatar) => {
          const isSelected = selectedAvatarId === avatar.id;
          return (
            <motion.button
              key={avatar.id}
              type="button"
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onSelectAvatar(avatar.id)}
              className={`relative p-3.5 rounded-xl text-left transition-all duration-200 border flex flex-col justify-between cursor-pointer ${
                isSelected
                  ? 'dark:bg-game-dark dark:border-amber-400 dark:shadow-tactical-gold ring-1 ring-amber-400 bg-amber-50/80 border-amber-500 text-slate-900 shadow-sm'
                  : 'dark:bg-slate-950/70 dark:border-slate-800 dark:hover:border-slate-700 bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {/* Top Row: CallSign & Status Icon */}
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center text-2xl shadow-inner dark:bg-slate-900 dark:border dark:border-slate-700 bg-white border border-slate-300">
                    {avatar.emoji}
                  </div>
                  <div>
                    <div className="font-extrabold text-sm dark:text-white text-slate-900 font-display">
                      {avatar.name}
                    </div>
                    <div className="text-[10px] font-mono text-amber-500 dark:text-amber-400 font-bold tracking-wide">
                      {avatar.callsign} // {avatar.role}
                    </div>
                  </div>
                </div>

                {isSelected ? (
                  <div className="px-2 py-0.5 rounded bg-amber-500 text-slate-950 text-[10px] font-mono font-black shadow-sm flex items-center gap-1">
                    <Crosshair size={11} strokeWidth={3} />
                    <span>CHOSEN</span>
                  </div>
                ) : (
                  <span className="text-[9px] font-mono dark:text-slate-400 text-slate-500 px-1.5 py-0.5 rounded dark:bg-slate-900 bg-white border dark:border-slate-800 border-slate-300 font-semibold">
                    SELECT
                  </span>
                )}
              </div>

              {/* Traits Tags */}
              <div className="flex flex-wrap gap-1 my-2">
                {avatar.traits.map((t, idx) => (
                  <span key={idx} className="text-[9px] font-mono font-semibold px-1.5 py-0.5 rounded dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800 bg-white text-slate-600 border border-slate-200">
                    {t}
                  </span>
                ))}
              </div>

              {/* Description */}
              <p className="text-[11px] dark:text-slate-300 text-slate-600 leading-snug font-sans line-clamp-2 mt-1">
                {avatar.description}
              </p>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};
