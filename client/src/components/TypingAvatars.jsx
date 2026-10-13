import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import spiritAtlas from '../assets/avatars/forest-spirits.png';

const Character = ({ player }) => {
  const seed = [...player.playerId].reduce((n, c) => (Math.imul(n, 31) + c.charCodeAt(0)) >>> 0, 7);
  const variant = seed % 4;
  return (
    <div aria-hidden="true" className="h-14 w-14 shrink-0 bg-no-repeat"
      style={{ backgroundImage: `url(${spiritAtlas})`, backgroundSize: '200% 200%', backgroundPosition: `${variant % 2 * 100}% ${Math.floor(variant / 2) * 100}%` }} />
  );
};

export const TypingAvatars = ({ players = [] }) => {
  const reducedMotion = useReducedMotion();
  if (!players.length) return null;
  return (
    <div role="status" aria-live="polite" className="shrink-0 px-3 py-1.5">
      <span className="sr-only">{players.map(p => p.name).join(', ')} {players.length === 1 ? 'is' : 'are'} typing</span>
      <div className="flex gap-3 overflow-x-auto" aria-hidden="true">
        {players.map(player => (
          <motion.div key={player.playerId} initial={reducedMotion ? false : { opacity: 0, y: 6, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="shrink-0 flex items-center gap-2">
            <motion.div animate={reducedMotion ? {} : { y: [0, -2, 0], rotate: [0, -2, 0] }} transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}><Character player={player} /></motion.div>
            <div className="text-[11px] dark:text-slate-300 text-slate-600">
              <span className="block max-w-28 truncate mb-1">{player.name}</span>
              <div className="relative flex items-center gap-1 w-fit rounded-full border border-emerald-500/15 dark:bg-emerald-950/40 bg-emerald-50 px-3 py-2">
                {[0, 1, 2].map(index => <motion.span key={index} className="h-1 w-1 rounded-full dark:bg-emerald-300 bg-emerald-600" animate={reducedMotion ? {} : { opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.2, repeat: Infinity, delay: index * 0.15 }} />)}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
