import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getAvatarById } from '../data/avatars';
import { useGame } from '../context/GameContext';
import { X, ShieldAlert, Crosshair, Sparkles, User, Activity, CheckCircle2, Mic, Star, FileText, Tag, MessageSquare } from 'lucide-react';
import { useDialogFocus } from '../hooks/useDialogFocus';
import { sounds } from '../utils/soundEffects';

const INVESTIGATOR_TAGS = [
  { id: 'UNVERIFIED', label: 'Unverified', icon: '❓', color: 'border-slate-600 text-slate-400 bg-slate-800/30' },
  { id: 'PRIME_SUSPECT', label: 'Prime Suspect', icon: '⚠️', color: 'border-rose-500 text-rose-400 bg-rose-500/15 shadow-[0_0_10px_rgba(244,63,94,0.3)]' },
  { id: 'ALIBI_VERIFIED', label: 'Story checked', icon: '🛡️', color: 'border-emerald-500 text-emerald-400 bg-emerald-500/15 shadow-[0_0_10px_rgba(16,185,129,0.3)]' },
  { id: 'GLITCHING_BOT', label: 'Pattern concern', icon: '🔎', color: 'border-violet-500 text-violet-400 bg-violet-500/15 shadow-[0_0_10px_rgba(139,92,246,0.3)]' },
  { id: 'LIKELY_HUMAN', label: 'More evidence needed', icon: '📝', color: 'border-sky-500 text-sky-400 bg-sky-500/15 shadow-[0_0_10px_rgba(14,165,233,0.3)]' }
];

export const DossierInspectorModal = () => {
  const {
    inspectingDossierSuspect,
    setInspectingDossierSuspect,
    setActiveAccuseModal,
    messages,
    sendMessage,
    suspectTags,
    setSuspectTag,
    suspectNotes,
    setSuspectNote,
    pinnedEvidenceIds,
    togglePinEvidence
  } = useGame();

  const dialogRef = useDialogFocus(Boolean(inspectingDossierSuspect), () => setInspectingDossierSuspect(null));
  if (!inspectingDossierSuspect) return null;

  const suspect = inspectingDossierSuspect;
  const avatar = getAvatarById(suspect.avatarId);
  const showClassifier = true;
  const currentTag = suspectTags[suspect.id] || 'UNVERIFIED';
  const currentNote = suspectNotes[suspect.id] || '';

  // Filter messages spoken by this suspect
  const suspectMessages = messages.filter(
    (m) => (m.senderId === suspect.id || m.senderName === suspect.name) && !m.isSystem
  );

  const avgWords = suspectMessages.length > 0
    ? Math.round(suspectMessages.reduce((sum, m) => sum + (m.content?.trim().split(/\s+/).length || 0), 0) / suspectMessages.length)
    : 0;

  const handleAccuseFromDossier = () => {
    const target = suspect;
    setInspectingDossierSuspect(null);
    setActiveAccuseModal(target);
  };

  const handleGrillFromDossier = () => {
    sounds.playGrillWhoosh();
    sendMessage(`@${suspect.name}, where were you, and what were you doing?`);
    setInspectingDossierSuspect(null);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
        <motion.div ref={dialogRef} role="dialog" aria-modal="true" aria-label="Player details" tabIndex={-1}
          initial={{ opacity: 0, scale: 0.94, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 15 }}
          className="tactical-panel rounded-3xl max-w-2xl w-full p-5 sm:p-7 space-y-5 border dark:border-amber-500/40 border-amber-500/50 shadow-[0_0_50px_rgba(0,0,0,0.8)] my-auto max-h-[92vh] flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b dark:border-slate-800 border-slate-200 pb-3 shrink-0">
            <div className="flex items-center gap-2 font-mono text-xs font-black text-amber-500 uppercase tracking-widest">
              <Sparkles size={16} />
              <span>PLAYER DETAILS // #{suspect.id.toUpperCase()}</span>
            </div>
            <button
              onClick={() => setInspectingDossierSuspect(null)}
              className="p-1.5 rounded-xl dark:bg-slate-900 bg-slate-100 dark:text-slate-300 text-slate-700 hover:opacity-80 transition-opacity cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          {/* Modal Scrollable Body */}
          <div className="overflow-y-auto space-y-5 pr-1 flex-1">
            {/* 1. Profile Banner */}
            <div className="flex items-start gap-4 dark:bg-slate-950/90 bg-slate-100 p-4 rounded-2xl border dark:border-slate-800 border-slate-300">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl dark:bg-slate-900 bg-white border dark:border-slate-700 border-slate-300 shadow-inner shrink-0 relative">
                {avatar.emoji}
                {suspect.isCleared && (
                  <span className="absolute -top-1 -right-1 text-emerald-400 bg-emerald-950 rounded-full border border-emerald-500 p-0.5" title="Cleared">
                    <CheckCircle2 size={14} />
                  </span>
                )}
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
                  {avatar.callsign || 'PLAYER'} // {suspect.title}
                </div>
                <div className="text-[11px] font-mono dark:text-slate-300 text-slate-600 mt-1 flex items-center gap-2">
                  <span>Status:</span>
                  <strong className={suspect.isCleared ? 'text-emerald-500' : 'text-amber-500'}>
                    {suspect.isCleared ? 'CLEARED INNOCENT ✅' : 'ACTIVE UNDER SCRUTINY ⚠️'}
                  </strong>
                </div>
              </div>
            </div>

            {/* 2. Investigator Tagging Stamp Bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-mono uppercase tracking-widest text-amber-500 dark:text-amber-400 font-black flex items-center gap-1.5">
                  <Tag size={12} />
                  <span>Your player notes</span>
                </label>
                <span className="text-[10px] font-mono dark:text-slate-400 text-slate-500">
                  Tag visible on chamber roster
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {INVESTIGATOR_TAGS.map((tag) => {
                  const isSelected = currentTag === tag.id;
                  return (
                    <button
                      key={tag.id}
                      type="button"
                      onClick={() => setSuspectTag(suspect.id, tag.id)}
                      className={`px-2.5 py-2 rounded-xl font-mono text-[11px] font-bold border flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        isSelected
                          ? tag.color + ' ring-2 ring-amber-500/40'
                          : 'dark:bg-slate-900/60 bg-white border-slate-300 dark:border-slate-800 text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      <span>{tag.icon}</span>
                      <span className="truncate">{tag.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. ML Forensic Diagnostics & Stats */}
            {showClassifier && (
              <div className="p-3.5 rounded-2xl dark:bg-slate-950/80 bg-slate-100 border dark:border-slate-800 border-slate-300 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="dark:text-slate-300 text-slate-700 font-bold flex items-center gap-1.5">
                    <Activity size={14} className="text-amber-500" />
                    <span>Suspicion score</span>
                  </span>
                  <span className="font-black text-sm text-amber-500">{suspect.pickScore || 0}%</span>
                </div>
                <div className="w-full h-2 rounded-full dark:bg-slate-900 bg-slate-200 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      (suspect.pickScore || 0) >= 60
                        ? 'bg-rose-500 shadow-tactical-crimson'
                        : (suspect.pickScore || 0) >= 30
                        ? 'bg-amber-500 shadow-tactical-gold'
                        : 'bg-emerald-500 shadow-tactical-emerald'
                    }`}
                    style={{ width: `${suspect.pickScore || 0}%` }}
                  />
                </div>
                <div className="grid grid-cols-3 gap-2 pt-1 text-center font-mono text-[10px]">
                  <div className="p-2 rounded-xl dark:bg-slate-900 bg-white border dark:border-slate-800 border-slate-200">
                    <div className="text-slate-400 font-semibold">Statements</div>
                    <div className="font-bold text-slate-200 text-xs mt-0.5">{suspectMessages.length}</div>
                  </div>
                  <div className="p-2 rounded-xl dark:bg-slate-900 bg-white border dark:border-slate-800 border-slate-200">
                    <div className="text-slate-400 font-semibold">Avg Words</div>
                    <div className="font-bold text-slate-200 text-xs mt-0.5">{avgWords} w/msg</div>
                  </div>
                  <div className="p-2 rounded-xl dark:bg-slate-900 bg-white border dark:border-slate-800 border-slate-200">
                    <div className="text-slate-400 font-semibold">Reply time</div>
                    <div className="font-bold text-slate-200 text-xs mt-0.5">
                      {(suspect.pickScore || 0) > 55 ? 'Deflective' : 'Natural'}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 4. Persona Traits & Campus Alibi */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 rounded-2xl dark:bg-slate-950/80 bg-slate-100 border dark:border-slate-800 border-slate-200 space-y-1">
                <label className="text-[10px] font-mono uppercase tracking-widest text-amber-500 font-bold">
                  Psychological Archetype
                </label>
                <div className="flex items-center gap-2 text-xs font-mono font-bold dark:text-slate-100 text-slate-900">
                  <span>{suspect.personalityIcon || '🧠'}</span>
                  <span>{suspect.personalityLabel || 'Analytical Observer'}</span>
                </div>
              </div>

              {suspect.quirk && (
                <div className="p-3 rounded-2xl dark:bg-slate-950/80 bg-slate-100 border dark:border-slate-800 border-slate-200 space-y-1">
                  <label className="text-[10px] font-mono uppercase tracking-widest dark:text-slate-300 text-slate-700 font-bold">
                    Observed Behavioral Quirk
                  </label>
                  <div className="text-xs dark:text-slate-200 text-slate-800 italic leading-snug">
                    "{suspect.quirk}"
                  </div>
                </div>
              )}
            </div>

            {/* 5. Statement Transcript History & Evidence Pinning */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-mono uppercase tracking-widest text-amber-500 font-black flex items-center gap-1.5">
                  <MessageSquare size={12} />
                  <span>Chat messages ({suspectMessages.length})</span>
                </label>
                <span className="text-[10px] font-mono dark:text-slate-400 text-slate-500">
                  Click ⭐ to pin to evidence
                </span>
              </div>
              <div className="max-h-36 overflow-y-auto space-y-2 p-2 rounded-2xl dark:bg-slate-950/60 bg-slate-100 border dark:border-slate-800 border-slate-200">
                {suspectMessages.length === 0 ? (
                  <div className="text-center py-4 text-xs font-mono dark:text-slate-400 text-slate-600">
                    No messages yet. Use <strong>'ASK'</strong> below to ask a question.
                  </div>
                ) : (
                  suspectMessages.map((msg) => {
                    const isPinned = pinnedEvidenceIds.includes(msg.id);
                    return (
                      <div
                        key={msg.id}
                        className={`p-2.5 rounded-xl border text-xs leading-relaxed flex items-start justify-between gap-2 ${
                          isPinned
                            ? 'border-amber-500/60 dark:bg-amber-500/10 bg-amber-50 text-slate-900 dark:text-amber-200'
                            : 'border-slate-300 dark:border-slate-800 dark:bg-slate-900 bg-white dark:text-slate-200 text-slate-800'
                        }`}
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 text-[10px] font-mono dark:text-slate-400 text-slate-500 mb-1">
                            <span>{msg.timestamp}</span>
                            <span>•</span>
                            <span>{msg.content?.trim().split(/\s+/).length || 0} words</span>
                          </div>
                          <p className="italic">"{msg.content}"</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => togglePinEvidence(msg.id)}
                          className={`p-1.5 rounded-lg shrink-0 cursor-pointer transition-colors ${
                            isPinned
                              ? 'text-amber-500 hover:text-amber-400 bg-amber-500/20'
                              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                          }`}
                          title={isPinned ? 'Unpin Evidence' : 'Pin to Evidence Board'}
                        >
                          <Star size={13} fill={isPinned ? 'currentColor' : 'none'} />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* 6. Detective's Field Notes Scratchpad */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase tracking-widest text-amber-500 font-black flex items-center gap-1.5">
                <FileText size={12} />
                <span>Your notes</span>
              </label>
              <textarea
                rows={2}
                value={currentNote}
                onChange={(e) => setSuspectNote(suspect.id, e.target.value)}
                placeholder="Write down answers that do not match or details you want to check..."
                className="w-full px-3 py-2 rounded-xl text-xs font-mono dark:bg-slate-950 dark:border-slate-800 border-slate-300 border focus:border-amber-500 dark:text-slate-100 text-slate-900 outline-none resize-none transition-colors"
              />
            </div>
          </div>

          {/* Action Footer */}
          <div className="flex items-center gap-2.5 pt-2 border-t dark:border-slate-800 border-slate-200 shrink-0">
            <button
              type="button"
              onClick={() => setInspectingDossierSuspect(null)}
              className="flex-1 py-2.5 rounded-xl border dark:border-slate-700 border-slate-300 dark:bg-slate-950 bg-slate-100 dark:text-slate-200 text-slate-700 font-mono text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-900 transition-colors cursor-pointer"
            >
              Close Dossier
            </button>

            {!suspect.isUser && !suspect.isCleared && (
              <>
                <button
                  type="button"
                  onClick={handleGrillFromDossier}
                  className="px-4 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 font-mono text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <Mic size={14} />
                  <span>Ask a question</span>
                </button>

                <button
                  type="button"
                  onClick={handleAccuseFromDossier}
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-white font-mono text-xs font-bold flex items-center justify-center gap-1.5 shadow-tactical-crimson transition-all cursor-pointer"
                >
                  <Crosshair size={14} />
                  <span>Pick this player 🎯</span>
                </button>
              </>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
