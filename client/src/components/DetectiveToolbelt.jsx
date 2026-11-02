import React from 'react';
import { motion } from 'framer-motion';
import { useGame } from '../context/GameContext';
import { Clock, Search, Swords, Zap, CheckCircle2, ShieldAlert } from 'lucide-react';

export const DetectiveToolbelt = () => {
  const { perksUsed, usePerk, gameStatus } = useGame();

  if (gameStatus !== 'IN_PROGRESS') return null;

  const PERKS = [
    {
      id: 'timeDilation',
      name: 'TIME DILATION',
      desc: '+20s Breathing Window',
      icon: Clock,
      used: perksUsed.timeDilation,
      color: 'amber'
    },
    {
      id: 'deepScan',
      name: 'DEEP ML SCAN',
      desc: 'Extract Forensic Evasion Flags',
      icon: Search,
      used: perksUsed.deepScan,
      color: 'emerald'
    },
    {
      id: 'crossExamine',
      name: 'CROSS-EXAMINE',
      desc: 'Ask a player to explain their answer',
      icon: Swords,
      used: perksUsed.crossExamine,
      color: 'rose'
    }
  ];

  return (
    <div className="tactical-panel rounded-2xl p-3 sm:p-4 border dark:border-slate-800 border-slate-200 space-y-2.5">
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-1.5 font-mono text-[11px] font-extrabold text-amber-500 uppercase tracking-widest">
          <Zap size={13} />
          <span>TACTICAL INVESTIGATION PERKS</span>
        </div>
        <span className="text-[10px] font-mono dark:text-slate-400 text-slate-500 font-bold">
          1 USE PER MISSION
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {PERKS.map((perk) => {
          const Icon = perk.icon;
          const isUsed = perk.used;

          return (
            <motion.button
              key={perk.id}
              type="button"
              disabled={isUsed}
              whileHover={isUsed ? {} : { scale: 1.02 }}
              whileTap={isUsed ? {} : { scale: 0.98 }}
              onClick={() => usePerk(perk.id)}
              className={`p-2.5 rounded-xl border text-left flex items-center justify-between transition-all ${
                isUsed
                  ? 'dark:bg-slate-950/60 bg-slate-100 border-slate-300 dark:border-slate-800/80 opacity-50 cursor-not-allowed'
                  : 'dark:bg-slate-900/90 bg-white border-slate-300 dark:border-slate-700/80 hover:border-amber-500 shadow-sm cursor-pointer'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    isUsed
                      ? 'dark:bg-slate-800 bg-slate-200 text-slate-400'
                      : perk.color === 'amber'
                      ? 'dark:bg-amber-500/20 bg-amber-100 text-amber-500'
                      : perk.color === 'emerald'
                      ? 'dark:bg-emerald-500/20 bg-emerald-100 text-emerald-500'
                      : 'dark:bg-rose-500/20 bg-rose-100 text-rose-500'
                  }`}
                >
                  <Icon size={16} />
                </div>

                <div className="min-w-0">
                  <div className="font-mono text-xs font-black dark:text-white text-slate-900 truncate">
                    {perk.name}
                  </div>
                  <div className="font-mono text-[10px] dark:text-slate-400 text-slate-500 truncate">
                    {perk.desc}
                  </div>
                </div>
              </div>

              <span
                className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-black shrink-0 ml-1.5 ${
                  isUsed
                    ? 'dark:bg-slate-800 bg-slate-200 text-slate-500'
                    : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                }`}
              >
                {isUsed ? 'SPENT' : 'READY'}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};
