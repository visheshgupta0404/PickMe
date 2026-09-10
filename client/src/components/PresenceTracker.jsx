import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '../context/GameContext';
import { getAvatarById } from '../data/avatars';
import { Users, Wifi, Activity, CheckCircle2, ShieldAlert, Bot, User, Eye, Crosshair } from 'lucide-react';

export const PresenceTracker = ({ onSelectSuspect }) => {
  const { suspects, teamSize, hiddenOneId, roomType, isBotTyping, typingBotName, setActiveAccuseModal, setInspectingDossierSuspect } = useGame();

  const activeCount = suspects.filter(s => !s.isCleared).length;
  const clearedCount = suspects.filter(s => s.isCleared).length;

  return (
    <div className="tactical-panel rounded-2xl p-4 border dark:border-slate-800 border-slate-200 flex flex-col justify-between space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b dark:border-slate-800 border-slate-200 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center dark:bg-amber-500/15 bg-amber-100 dark:border dark:border-amber-500/30 border-amber-300 text-amber-500 dark:text-amber-400">
            <Users size={16} />
          </div>
          <div>
            <h3 className="font-display font-extrabold text-sm dark:text-white text-slate-900">
              Operatives Presence & Status
            </h3>
            <span className="text-[10px] font-mono dark:text-slate-300 text-slate-600 font-bold block">
              {activeCount} Active // {clearedCount} Cleared // {teamSize} Total
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full dark:bg-slate-950 bg-emerald-50 border dark:border-emerald-500/30 border-emerald-300 text-emerald-500 dark:text-emerald-400 font-mono text-[10px] font-black">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>ROOM SYNCED</span>
        </div>
      </div>

      {/* Operatives Presence List */}
      <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
        {suspects.map((suspect) => {
          const avatar = getAvatarById(suspect.avatarId);
          const isTyping = isBotTyping && typingBotName === suspect.name;

          return (
            <motion.div
              key={suspect.id}
              whileHover={{ x: 2 }}
              className={`p-2.5 rounded-xl border flex items-center justify-between gap-3 transition-all ${
                suspect.isCleared
                  ? 'dark:bg-slate-950/60 bg-slate-100 border-slate-300 dark:border-slate-850 opacity-70'
                  : suspect.isUser
                  ? 'dark:bg-amber-500/10 dark:border-amber-500/40 bg-amber-50 border-amber-300 shadow-sm'
                  : 'dark:bg-slate-950 bg-white dark:border-slate-800 border-slate-200 shadow-sm'
              }`}
            >
              {/* Left: Avatar + Name + Role */}
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0 relative dark:bg-slate-900 bg-slate-100 border dark:border-slate-700 border-slate-300 shadow-inner">
                  {avatar.emoji}
                  <span
                    className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 dark:border-slate-950 border-white ${
                      suspect.isCleared
                        ? 'bg-slate-400'
                        : isTyping
                        ? 'bg-amber-500 animate-pulse'
                        : 'bg-emerald-500'
                    }`}
                  />
                </div>

                <div className="min-w-0">
                  <div className="font-display font-bold text-xs dark:text-white text-slate-900 flex items-center gap-1 truncate">
                    <span className="truncate">{suspect.name}</span>
                    {suspect.isUser && (
                      <span className="text-[8px] font-mono px-1 py-0.1 rounded bg-amber-500 text-slate-950 font-black flex-shrink-0">
                        YOU
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] font-mono text-amber-500 dark:text-amber-400 font-semibold truncate">
                    {suspect.title}
                  </div>
                </div>
              </div>

              {/* Right: Live Status Badge + Action */}
              <div className="flex items-center gap-1.5 flex-shrink-0">
                {isTyping ? (
                  <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-500 dark:text-amber-400 border border-amber-500/40 flex items-center gap-1 animate-pulse">
                    <span>Typing</span>
                    <span className="flex gap-0.5">
                      <span className="w-1 h-1 rounded-full bg-amber-500"></span>
                      <span className="w-1 h-1 rounded-full bg-amber-500"></span>
                    </span>
                  </span>
                ) : suspect.isCleared ? (
                  <span className="text-[9px] font-mono font-black px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-500 dark:text-emerald-400 border border-emerald-500/40 flex items-center gap-1">
                    <CheckCircle2 size={10} />
                    <span>CLEARED</span>
                  </span>
                ) : (
                  <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded dark:bg-slate-900 bg-slate-100 dark:text-slate-200 text-slate-700 border dark:border-slate-800 border-slate-200">
                    ONLINE
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => setInspectingDossierSuspect(suspect)}
                  className="p-1 rounded-lg dark:bg-slate-900 bg-slate-100 dark:text-slate-300 text-slate-600 hover:text-amber-500 dark:hover:text-amber-400 transition-colors cursor-pointer"
                  title="View Dossier"
                >
                  <Eye size={12} />
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Live Room Activity Footer */}
      <div className="pt-2 border-t dark:border-slate-800 border-slate-200 flex items-center justify-between text-[10px] font-mono dark:text-slate-300 text-slate-600 font-semibold">
        <span className="flex items-center gap-1.5">
          <Activity size={12} className="text-amber-500" />
          <span>Surveillance Broadcast Active</span>
        </span>
        <span className="text-emerald-500 font-bold">100% Signal</span>
      </div>
    </div>
  );
};
