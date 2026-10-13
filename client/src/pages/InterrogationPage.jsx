import React from 'react';
import { useNavigate } from 'react-router-dom';
import { InterrogationRoom } from '../components/InterrogationRoom';
import { useGame } from '../context/GameContext';
import { ShieldAlert, Play, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

export const InterrogationPage = () => {
  const { gameStatus, startGame, isRecovering, chatStatusError } = useGame();
  const navigate = useNavigate();
  if (isRecovering) return <p className="p-8 text-center" role="status">Restoring your room session…</p>;

  if (gameStatus === 'LOBBY') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center text-3xl shadow-tactical-gold dark:bg-game-panel dark:text-amber-400 bg-amber-100 text-amber-700 border border-amber-500/30">
          <ShieldAlert size={32} />
        </div>

        <div className="space-y-2">
          {chatStatusError && <p role="alert" className="text-rose-500">{chatStatusError}</p>}
          <h2 className="text-2xl sm:text-3xl font-black font-display dark:text-white text-slate-900">
            CHAMBER STANDBY // NO ACTIVE SESSION
          </h2>
          <p className="text-xs sm:text-sm font-mono dark:text-slate-400 text-slate-600 max-w-md mx-auto">
            You need to select your operative dossier and configure interrogation pressure parameters before entering the cell.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => navigate('/lobby')}
            className="px-6 py-3.5 rounded-xl font-mono text-xs font-bold flex items-center gap-2 shadow-tactical-gold cursor-pointer dark:bg-amber-500 dark:text-slate-950 bg-amber-600 text-white"
          >
            <ArrowLeft size={15} />
            <span>CONFIGURE BRIEFING DOSSIER</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => startGame('AI_INFILTRATOR', 'MEDIUM')}
            className="px-6 py-3.5 rounded-xl font-mono text-xs font-bold border transition-all cursor-pointer dark:bg-game-panel dark:border-game-border dark:text-slate-200 bg-white border-slate-300 text-slate-700 shadow-sm"
          >
            <Play size={14} className="fill-current" />
            <span>QUICK START STANDARD CELL</span>
          </motion.button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <InterrogationRoom />
    </div>
  );
};
