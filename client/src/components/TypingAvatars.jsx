import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { getAvatarById } from '../data/avatars';

const Character = ({ player }) => {
  const seed = [...player.playerId].reduce((n, c) => (Math.imul(n, 31) + c.charCodeAt(0)) >>> 0, 7);
  const skin = ['#f4c7a1', '#dca27b', '#b77c55', '#82533b'][seed % 4];
  const hair = ['#24202e', '#674032', '#bd8441', '#494854'][(seed >>> 3) % 4];
  const shirt = getAvatarById(player.avatarId).color;
  return (
    <svg viewBox="0 0 80 68" className="h-12 w-12 shrink-0" aria-hidden="true">
      <circle cx="40" cy="34" r="32" fill={shirt} opacity=".12" />
      <path d="M19 66Q19 54 40 54Q61 54 61 66Z" fill={shirt} />
      <rect x="34" y="47" width="12" height="14" rx="5" fill={skin} />
      <ellipse cx="40" cy="31" rx="21" ry="25" fill={hair} />
      <ellipse cx="40" cy="34" rx="17" ry="21" fill={skin} />
      <path d={seed % 2 ? 'M21 29Q18 5 40 7Q62 7 59 26Q43 12 21 29Z' : 'M21 25Q19 5 40 6Q61 6 60 26L50 17L28 21Z'} fill={hair} />
      <circle cx="33" cy="33" r="2" fill="#24202e" /><circle cx="47" cy="33" r="2" fill="#24202e" />
      {seed % 3 === 0 && <g fill="none" stroke={hair} strokeWidth="2"><rect x="25" y="28" width="14" height="10" rx="4" /><rect x="41" y="28" width="14" height="10" rx="4" /><path d="M39 32H41" /></g>}
      <path d="M35 43Q40 47 45 43" fill="none" stroke="#784437" strokeWidth="2" strokeLinecap="round" />
    </svg>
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
          <motion.div key={player.playerId} initial={reducedMotion ? false : { opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="shrink-0 flex items-center gap-2">
            <motion.div animate={{ y: 0 }}><Character player={player} /></motion.div>
            <div className="text-[11px] dark:text-slate-300 text-slate-600">
              <span className="block max-w-28 truncate mb-1">{player.name}</span>
              <div className="relative flex items-center gap-1 w-fit rounded-full dark:bg-slate-800 bg-slate-100 px-3 py-2">
                {[0, 1, 2].map(index => <motion.span key={index} className="h-1 w-1 rounded-full dark:bg-slate-400 bg-slate-500" animate={reducedMotion ? {} : { opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.2, repeat: Infinity, delay: index * 0.15 }} />)}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
