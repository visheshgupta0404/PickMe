/**
 * PresenceTracker.jsx
 * Real-time participant roster — shows who's in the chamber, their status,
 * and avatar. Data fed from Socket.IO presence:update events via GameContext.
 */

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '../context/GameContext';
import { getAvatarById } from '../data/avatars';
import { Wifi, WifiOff, Crown, Bot, User, Activity, Radio } from 'lucide-react';

export const PresenceTracker = () => {
  const { presenceList, suspects, isSocketConnected, roomId } = useGame();

  // If no live presence data (offline/solo), build from suspects
  const displayList = presenceList.length > 0
    ? presenceList
    : suspects.map(s => ({
        playerId: s.id,
        name: s.name,
        avatarId: s.avatarId,
        title: s.title,
        isBot: s.isBot,
        isHost: s.isUser,
        status: s.isCleared ? 'CLEARED' : 'ONLINE',
      }));

  const onlineCount = displayList.filter(p => p.status === 'ONLINE').length;
  const totalCount = displayList.length;

  return (
    <div className="tactical-panel rounded-2xl border dark:border-slate-700/80 border-slate-200 overflow-hidden shadow-sm">
      {/* Header */}
      <div className="px-4 py-3 border-b dark:border-slate-800 border-slate-200 dark:bg-slate-950 bg-slate-50 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-mono font-black text-amber-500 uppercase tracking-widest">
          <Radio size={14} className="animate-pulse" />
          <span>OPERATIVE ROSTER</span>
        </div>
        <div className="flex items-center gap-2">
          {/* Socket connection badge */}
          <div className={`flex items-center gap-1.5 px-2 py-1 rounded-lg text-[10px] font-mono font-bold border ${
            isSocketConnected
              ? 'dark:bg-emerald-500/10 dark:border-emerald-500/40 dark:text-emerald-300 bg-emerald-50 border-emerald-300 text-emerald-700'
              : 'dark:bg-slate-900 dark:border-slate-700 dark:text-slate-400 bg-slate-100 border-slate-300 text-slate-500'
          }`}>
            {isSocketConnected ? <Wifi size={10} /> : <WifiOff size={10} />}
            <span>{isSocketConnected ? 'LIVE' : 'LOCAL'}</span>
          </div>
          {/* Count badge */}
          <div className="flex items-center gap-1 px-2 py-1 rounded-lg dark:bg-slate-900 dark:border-slate-700 bg-white border-slate-300 border text-[10px] font-mono font-bold dark:text-slate-200 text-slate-700">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>{onlineCount}/{totalCount}</span>
          </div>
        </div>
      </div>

      {/* Room ID banner */}
      {roomId && (
        <div className="px-4 py-1.5 dark:bg-slate-950/80 bg-slate-100/80 border-b dark:border-slate-800/60 border-slate-200 text-[10px] font-mono dark:text-slate-400 text-slate-500 flex items-center gap-2">
          <Activity size={10} className="text-amber-500" />
          <span>CHAMBER:</span>
          <span className="font-bold dark:text-amber-400 text-amber-600">{roomId}</span>
        </div>
      )}

      {/* Participant List */}
      <div className="p-3 space-y-2 max-h-[360px] overflow-y-auto">
        <AnimatePresence>
          {displayList.map((p, idx) => {
            const avatar = getAvatarById(p.avatarId);
            const isOnline = p.status === 'ONLINE';
            const isCleared = p.status === 'CLEARED';

            return (
              <motion.div
                key={p.playerId || p.socketId || idx}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 8 }}
                transition={{ delay: idx * 0.04 }}
                className={`flex items-center gap-3 p-2.5 rounded-xl border transition-all ${
                  isCleared
                    ? 'dark:bg-slate-950/40 dark:border-slate-800/40 bg-slate-50 border-slate-200 opacity-50'
                    : isOnline
                    ? 'dark:bg-slate-900/60 dark:border-slate-700/60 bg-white border-slate-200 shadow-sm'
                    : 'dark:bg-slate-950/60 dark:border-slate-800/40 bg-slate-50 border-slate-200 opacity-70'
                }`}
              >
                {/* Avatar */}
                <div className="relative flex-shrink-0">
                  <div className="w-9 h-9 rounded-xl dark:bg-slate-800 bg-slate-100 flex items-center justify-center text-lg shadow-inner">
                    {avatar?.emoji || '🕵️'}
                  </div>
                  {/* Online indicator dot */}
                  <span className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 dark:border-slate-900 border-white ${
                    isCleared ? 'bg-slate-400' : isOnline ? 'bg-emerald-500' : 'bg-slate-500'
                  }`} />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-bold dark:text-white text-slate-900 truncate font-display">
                      {p.name}
                    </span>
                    {p.isHost && (
                      <span className="text-[9px] px-1 py-0.5 rounded bg-amber-500 text-slate-950 font-black flex items-center gap-0.5">
                        <Crown size={8} />HOST
                      </span>
                    )}
                    {p.isBot && (
                      <span className="text-[9px] px-1 py-0.5 rounded dark:bg-slate-800 bg-slate-200 dark:text-slate-300 text-slate-600 font-bold flex items-center gap-0.5">
                        <Bot size={8} />BOT
                      </span>
                    )}
                    {isCleared && (
                      <span className="text-[9px] px-1 py-0.5 rounded bg-slate-500/20 text-slate-500 font-bold">CLEARED</span>
                    )}
                  </div>
                  <div className="text-[10px] font-mono dark:text-slate-400 text-slate-500 truncate mt-0.5">
                    {p.title || 'Field Operative'}
                  </div>
                </div>

                {/* Status */}
                <div className={`text-[9px] font-mono font-black flex-shrink-0 ${
                  isCleared ? 'text-slate-500'
                  : isOnline ? 'text-emerald-500 dark:text-emerald-400'
                  : 'dark:text-slate-500 text-slate-400'
                }`}>
                  {isCleared ? 'CLEARED' : isOnline ? '● ACTIVE' : '○ AWAY'}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {displayList.length === 0 && (
          <div className="text-center py-6 text-xs font-mono dark:text-slate-500 text-slate-400">
            <Radio size={20} className="mx-auto mb-2 opacity-40" />
            <p>Awaiting operatives...</p>
          </div>
        )}
      </div>
    </div>
  );
};
