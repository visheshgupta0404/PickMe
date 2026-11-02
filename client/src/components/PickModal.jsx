import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getAvatarById } from '../data/avatars';
import { useGame } from '../context/GameContext';
import { Crosshair, AlertTriangle, X, ShieldAlert, Cpu, Activity, Radio } from 'lucide-react';
import { useDialogFocus } from '../hooks/useDialogFocus';
import { sounds } from '../utils/soundEffects';

export const PickModal = () => {
  const { activeAccuseModal, setActiveAccuseModal, executePick, strikesRemaining } = useGame();
  const [isScanning, setIsScanning] = useState(false);
  const scanStepText = 'Waiting for the room to confirm…';
  const dialogRef = useDialogFocus(Boolean(activeAccuseModal), () => setActiveAccuseModal(null), isScanning);

  if (!activeAccuseModal) return null;

  const avatar = getAvatarById(activeAccuseModal.avatarId);

  const handleCommitPick = async () => {
    if (isScanning) return;
    setIsScanning(true);
    sounds.playScanRiser();
    try { await executePick(activeAccuseModal.id); }
    finally { setIsScanning(false); }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
        <motion.div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="pick-dialog-title" tabIndex={-1}
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="tactical-panel-crimson rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-tactical-crimson border border-rose-500/60 relative overflow-hidden"
        >
          {/* Scanning Laser Sweep Effect */}
          {isScanning && (
            <motion.div
              initial={{ top: '0%' }}
              animate={{ top: ['0%', '100%', '0%'] }}
              transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
              className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-rose-500 to-transparent shadow-[0_0_15px_#f43f5e] z-30 pointer-events-none"
            />
          )}

          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-rose-500 font-mono text-xs uppercase tracking-widest font-extrabold">
              <ShieldAlert size={18} />
              <span id="pick-dialog-title">CONFIRM YOUR PICK</span>
            </div>
            {!isScanning && (
              <button
                aria-label="Close pick confirmation"
                onClick={() => setActiveAccuseModal(null)}
                className="p-1.5 rounded-lg dark:text-slate-300 text-slate-700 hover:text-white dark:hover:bg-slate-800 hover:bg-slate-200 transition-colors cursor-pointer"
              >
                <X size={18} aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Suspect Target File */}
          <div className="dark:bg-slate-950 bg-slate-100 rounded-2xl p-4 border dark:border-slate-800 border-slate-300 flex items-center gap-4 relative">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-inner dark:bg-slate-900 bg-white border dark:border-slate-700 border-slate-300 relative">
              {avatar.emoji}
              {isScanning && (
                <span className="absolute inset-0 rounded-2xl border-2 border-rose-500 animate-ping"></span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-base font-black dark:text-white text-slate-900 font-display">
                {activeAccuseModal.name}
              </div>
              <div className="text-xs text-amber-500 dark:text-amber-400 font-mono font-bold">
                {avatar.callsign || 'PLAYER'} // {activeAccuseModal.title}
              </div>
              <div className="text-[11px] dark:text-slate-200 text-slate-700 font-mono font-bold mt-1 flex items-center gap-1.5">
                <Activity size={13} className="text-rose-500" />
                <span>Suspicion score: </span>
                <strong className="text-rose-500 dark:text-rose-400 font-black">{activeAccuseModal.pickScore}%</strong>
              </div>
            </div>
          </div>

          {/* Dynamic Scanning Banner or Impact Warning */}
          {isScanning ? (
            <div className="dark:bg-rose-950/80 bg-rose-100 border-2 border-rose-500 rounded-xl p-4 text-center space-y-2 animate-pulse">
              <div className="flex items-center justify-center gap-2 text-rose-500 font-mono text-xs font-black tracking-widest uppercase">
                <Radio size={16} className="animate-spin" />
                <span>CHECKING YOUR PICK</span>
              </div>
              <div className="text-xs font-mono dark:text-rose-200 text-rose-900 font-bold">
                {scanStepText}
              </div>
            </div>
          ) : (
            <div className="dark:bg-rose-950/60 bg-rose-50 border border-rose-500/50 rounded-xl p-4 text-xs dark:text-rose-100 text-rose-900 leading-relaxed font-mono flex items-start gap-2.5">
              <AlertTriangle size={18} className="text-rose-500 flex-shrink-0 mt-0.5" />
              <div>
                <strong className="tracking-wide">IF YOU ARE WRONG:</strong> If this player is human, they will be marked <span className="text-emerald-500 dark:text-emerald-400 font-black">CLEARED INNOCENT</span> and your team will lose <strong>1 Strike</strong> ({strikesRemaining} remaining).
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={isScanning}
              onClick={() => setActiveAccuseModal(null)}
              className={`flex-1 py-3.5 rounded-xl border dark:border-slate-700 border-slate-300 dark:bg-slate-950 bg-slate-100 dark:text-slate-200 text-slate-800 font-mono text-xs font-bold transition-colors ${
                isScanning ? 'opacity-40 cursor-not-allowed' : 'hover:bg-slate-200 dark:hover:bg-slate-900 cursor-pointer'
              }`}
            >
              STAND DOWN (CANCEL)
            </button>

            <motion.button
              type="button"
              disabled={isScanning}
              whileHover={isScanning ? {} : { scale: 1.02 }}
              whileTap={isScanning ? {} : { scale: 0.98 }}
              onClick={handleCommitPick}
              className={`flex-1 py-3.5 rounded-xl text-white font-mono text-xs font-black flex items-center justify-center gap-2 shadow-tactical-crimson transition-all ${
                isScanning
                  ? 'bg-rose-700 cursor-wait animate-pulse'
                  : 'bg-gradient-to-r from-rose-600 via-rose-500 to-rose-600 hover:from-rose-500 hover:to-rose-600 cursor-pointer'
              }`}
            >
              <Crosshair size={16} className={isScanning ? 'animate-spin' : ''} />
              <span>{isScanning ? 'VERIFYING...' : 'CONFIRM PICK'}</span>
            </motion.button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
