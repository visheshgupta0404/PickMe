import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getAvatarById } from '../data/avatars';
import { useGame } from '../context/GameContext';
import { Crosshair, AlertTriangle, X, ShieldAlert } from 'lucide-react';

export const PickModal = () => {
  const { activeAccuseModal, setActiveAccuseModal, executePick, strikesRemaining } = useGame();

  if (!activeAccuseModal) return null;

  const avatar = getAvatarById(activeAccuseModal.avatarId);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="tactical-panel-crimson rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-tactical-crimson border border-rose-500/60"
        >
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-rose-500 font-mono text-xs uppercase tracking-widest font-extrabold">
              <ShieldAlert size={18} />
              <span>FORMAL ACCUSATION WARRANT</span>
            </div>
            <button
              onClick={() => setActiveAccuseModal(null)}
              className="p-1.5 rounded-lg dark:text-slate-300 text-slate-700 hover:text-white dark:hover:bg-slate-800 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          {/* Suspect Target File */}
          <div className="dark:bg-slate-950 bg-slate-100 rounded-2xl p-4 border dark:border-slate-800 border-slate-300 flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-inner dark:bg-slate-900 bg-white border dark:border-slate-700 border-slate-300">
              {avatar.emoji}
            </div>
            <div>
              <div className="text-base font-black dark:text-white text-slate-900 font-display">
                {activeAccuseModal.name}
              </div>
              <div className="text-xs text-amber-500 dark:text-amber-400 font-mono font-bold">
                {avatar.callsign || 'OPERATIVE'} // {activeAccuseModal.title}
              </div>
              <div className="text-[11px] dark:text-slate-200 text-slate-700 font-mono font-bold mt-1">
                Detected Cadence Score: <strong className="text-rose-500 dark:text-rose-400 font-black">{activeAccuseModal.pickScore}%</strong>
              </div>
            </div>
          </div>

          {/* Impact Warning */}
          <div className="dark:bg-rose-950/60 bg-rose-50 border border-rose-500/50 rounded-xl p-4 text-xs dark:text-rose-100 text-rose-900 leading-relaxed font-mono">
            ⚠️ <strong>TACTICAL CONSEQUENCE:</strong> If this suspect is innocent, they will receive an irrevocable <span className="text-emerald-500 dark:text-emerald-400 font-black">CLEARED INNOCENT</span> clearance badge and your team will lose <strong>1 Strike</strong> ({strikesRemaining} remaining).
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveAccuseModal(null)}
              className="flex-1 py-3.5 rounded-xl border dark:border-slate-700 border-slate-300 dark:bg-slate-950 bg-slate-100 dark:text-slate-200 text-slate-800 font-mono text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-900 transition-colors cursor-pointer"
            >
              STAND DOWN (CANCEL)
            </button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => executePick(activeAccuseModal.id)}
              className="flex-1 py-3.5 rounded-xl bg-gradient-to-r from-rose-600 to-rose-500 text-white font-mono text-xs font-black flex items-center justify-center gap-1.5 shadow-tactical-crimson transition-all cursor-pointer"
            >
              <Crosshair size={15} />
              <span>COMMIT PICK</span>
            </motion.button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
