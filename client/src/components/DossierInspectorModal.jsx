import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getAvatarById } from '../data/avatars';
import { useGame } from '../context/GameContext';
import { X, ShieldAlert, Crosshair, Sparkles, User, Activity, CheckCircle2 } from 'lucide-react';

export const DossierInspectorModal = () => {
  const { inspectingDossierSuspect, setInspectingDossierSuspect, setActiveAccuseModal, roomType } = useGame();

  if (!inspectingDossierSuspect) return null;

  const suspect = inspectingDossierSuspect;
  const avatar = getAvatarById(suspect.avatarId);
  const showClassifier = roomType !== 'ALL_HUMAN';

  const handleAccuseFromDossier = () => {
    const target = suspect;
    setInspectingDossierSuspect(null);
    setActiveAccuseModal(target);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 20 }}
          className="tactical-panel rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 border dark:border-amber-500/40 border-amber-500/50 shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b dark:border-slate-800 border-slate-200 pb-4">
            <div className="flex items-center gap-2 font-mono text-xs font-bold text-amber-500 uppercase tracking-widest">
              <Sparkles size={16} />
              <span>CLASSIFIED OPERATIVE DOSSIER</span>
            </div>
            <button
              onClick={() => setInspectingDossierSuspect(null)}
              className="p-1.5 rounded-xl dark:bg-slate-900 bg-slate-100 dark:text-slate-300 text-slate-700 hover:opacity-80 transition-opacity cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          {/* Profile Card */}
          <div className="flex items-start gap-4 dark:bg-slate-950 bg-slate-100 p-4 rounded-2xl border dark:border-slate-800 border-slate-300">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl dark:bg-slate-900 bg-white border dark:border-slate-700 border-slate-300 shadow-inner flex-shrink-0">
              {avatar.emoji}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-display font-black text-lg dark:text-white text-slate-900 truncate">
                  {suspect.name}
                </h3>
                {suspect.isUser && (
                  <span className="px-1.5 py-0.5 rounded bg-amber-500 text-slate-950 text-[10px] font-mono font-bold">
                    YOU
                  </span>
                )}
              </div>
              <div className="text-xs font-mono text-amber-500 dark:text-amber-400 font-bold">
                {avatar.callsign || 'OPERATIVE'} // {suspect.title}
              </div>
              <div className="text-[11px] font-mono dark:text-slate-300 text-slate-600 mt-1">
                Status: <strong className={suspect.isCleared ? 'text-emerald-500' : 'text-amber-500'}>{suspect.isCleared ? 'CLEARED INNOCENT' : 'ACTIVE SUSPECT'}</strong>
              </div>
            </div>
          </div>

          {/* Persona Traits & Quirks */}
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-[11px] font-mono uppercase tracking-widest text-amber-500 dark:text-amber-400 font-bold">
                Psychological Archetype
              </label>
              <div className="p-3 rounded-xl dark:bg-game-dark bg-slate-100 border dark:border-slate-800 border-slate-200 flex items-center gap-2 text-xs font-mono font-bold dark:text-slate-100 text-slate-900">
                <span>{suspect.personalityIcon || '🧠'}</span>
                <span>{suspect.personalityLabel || 'Analytical Observer'}</span>
              </div>
            </div>

            {suspect.quirk && (
              <div className="space-y-1">
                <label className="text-[11px] font-mono uppercase tracking-widest dark:text-slate-300 text-slate-700 font-bold">
                  Observed Behavioral Quirk
                </label>
                <div className="p-3 rounded-xl dark:bg-game-dark bg-slate-100 border dark:border-slate-800 border-slate-200 text-xs dark:text-slate-200 text-slate-800 italic leading-relaxed">
                  "{suspect.quirk}"
                </div>
              </div>
            )}

            {avatar.description && (
              <div className="space-y-1">
                <label className="text-[11px] font-mono uppercase tracking-widest dark:text-slate-300 text-slate-700 font-bold">
                  Syndicate Personnel Dossier
                </label>
                <div className="p-3 rounded-xl dark:bg-game-dark bg-slate-100 border dark:border-slate-800 border-slate-200 text-xs dark:text-slate-200 text-slate-800 leading-relaxed font-sans">
                  {avatar.description}
                </div>
              </div>
            )}
          </div>

          {/* Action */}
          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setInspectingDossierSuspect(null)}
              className="flex-1 py-3 rounded-xl border dark:border-slate-700 border-slate-300 dark:bg-slate-950 bg-slate-100 dark:text-slate-200 text-slate-700 font-mono text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-900 transition-colors cursor-pointer"
            >
              Close Dossier
            </button>

            {!suspect.isUser && !suspect.isCleared && (
              <button
                type="button"
                onClick={handleAccuseFromDossier}
                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-rose-600 to-rose-500 text-white font-mono text-xs font-bold flex items-center justify-center gap-1.5 shadow-tactical-crimson transition-all cursor-pointer"
              >
                <Crosshair size={14} />
                <span>Issue Pick Warrant</span>
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
