import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { getAvatarById } from '../data/avatars';
import { useGame } from '../context/GameContext';
import { Crosshair, AlertTriangle, CheckCircle2, Activity, Eye, Shield, Mic, TrendingUp, TrendingDown, Bot, ShieldCheck, Sparkles } from 'lucide-react';
import { sounds } from '../utils/soundEffects';

const TAG_BADGES = {
  PRIME_SUSPECT: { label: 'PRIME SUSPECT', Icon: AlertTriangle, color: 'bg-rose-500/20 text-rose-400 border-rose-500/60 shadow-[0_0_8px_rgba(244,63,94,0.3)]' },
  ALIBI_VERIFIED: { label: 'ALIBI VERIFIED', Icon: Shield, color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/60 shadow-[0_0_8px_rgba(16,185,129,0.3)]' },
  GLITCHING_BOT: { label: 'GLITCHING BOT', Icon: Bot, color: 'bg-violet-500/20 text-violet-400 border-violet-500/60 shadow-[0_0_8px_rgba(139,92,246,0.3)]' },
  LIKELY_HUMAN: { label: 'LIKELY HUMAN', Icon: CheckCircle2, color: 'bg-sky-500/20 text-sky-400 border-sky-500/60 shadow-[0_0_8px_rgba(14,165,233,0.3)]' }
};

export const SuspectCard = ({ suspect, onPick }) => {
  const { roomType, setInspectingDossierSuspect, sendMessage, suspectTags, isBotTyping, typingBotName, messages } = useGame();
  const avatar = getAvatarById(suspect.avatarId);
  const isCleared = suspect.isCleared;
  const isUser = suspect.isUser;
  const score = suspect.pickScore || 0;
  const activeTag = suspectTags?.[suspect.id];
  const tagBadge = TAG_BADGES[activeTag];
  const isCurrentlyComposing = isBotTyping && typingBotName === suspect.name;

  // Active spotlight: highlight when speaking or composing
  const lastMessage = messages?.[messages.length - 1];
  const isRecentSpeaker = lastMessage && (lastMessage.senderId === suspect.id || lastMessage.senderName === suspect.name) && !lastMessage.isSystem;
  const isInSpotlight = (isCurrentlyComposing || isRecentSpeaker) && !isCleared;

  // Track dynamic suspicion delta (listening pulse)
  const prevScoreRef = useRef(score);
  const [delta, setDelta] = useState(0);

  useEffect(() => {
    if (score !== prevScoreRef.current) {
      const diff = score - prevScoreRef.current;
      setDelta(diff);
      prevScoreRef.current = score;
      const timer = setTimeout(() => setDelta(0), 4000);
      return () => clearTimeout(timer);
    }
  }, [score]);

  // Suspicion color thresholds with friendly, simple Indian English
  const getScoreTheme = (val) => {
    if (val >= 60) {
      return {
        text: 'text-rose-500 dark:text-rose-400',
        bg: 'bg-rose-500',
        barGlow: 'shadow-tactical-crimson',
        label: '🔴 High Statement Suspicion',
        border: 'border-rose-500/50'
      };
    }
    if (val >= 30) {
      return {
        text: 'text-amber-500 dark:text-amber-400',
        bg: 'bg-amber-500',
        barGlow: 'shadow-tactical-gold',
        label: '🟡 Slightly Suspicious',
        border: 'border-amber-500/50'
      };
    }
    return {
      text: 'text-emerald-500 dark:text-emerald-400',
      bg: 'bg-emerald-500',
      barGlow: 'shadow-tactical-emerald',
      label: '🟢 Normal Cadence',
      border: 'border-emerald-500/50'
    };
  };

  const theme = getScoreTheme(score);
  const showClassifier = roomType !== 'ALL_HUMAN';
  const isHighSuspicionAnomaly = score >= 65 && !isCleared && showClassifier;

  const handleGrillSuspect = () => {
    if (isCleared) return;
    sounds.playGrillWhoosh();
    sendMessage(`@${suspect.name}, state your exact alibi and account for your whereabouts during the breach!`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: isCleared ? 0 : -3 }}
      className={`relative rounded-2xl p-4 transition-all duration-300 border flex flex-col justify-between ${
        isCleared
          ? 'dark:bg-slate-950/70 bg-slate-100 border-slate-300 dark:border-slate-800 opacity-60'
          : isInSpotlight
          ? 'tactical-panel interrogation-spotlight'
          : isHighSuspicionAnomaly
          ? 'tactical-panel border-rose-500/80 shadow-[0_0_18px_rgba(244,63,94,0.35)] animate-pulse'
          : 'tactical-panel border-slate-300 dark:border-slate-700/90 hover:border-amber-500 shadow-sm'
      }`}
    >
      {/* Cleared / Innocent Stamp Overlay */}
      {isCleared && (
        <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-[2px] rounded-2xl z-10 flex flex-col items-center justify-center p-4 text-center">
          <div className="px-3.5 py-1.5 rounded-lg bg-emerald-500/20 border-2 border-emerald-500 text-emerald-400 text-xs font-mono font-black flex items-center gap-1.5 shadow-tactical-emerald rotate-[-3deg]">
            <ShieldCheck size={16} strokeWidth={2.5} />
            <span>CLEARED INNOCENT</span>
          </div>
          <span className="text-[11px] text-slate-300 mt-1.5 font-mono uppercase tracking-wide font-bold">
            1 Suspect Eliminated
          </span>
        </div>
      )}

      {/* Card Header */}
      <div>
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl shadow-inner relative dark:bg-slate-900 dark:border ${
              isInSpotlight
                ? 'border-amber-400 ring-2 ring-amber-400/40'
                : isHighSuspicionAnomaly
                ? 'border-rose-500 hologram-halo-anomaly'
                : 'dark:border-slate-700'
            } bg-white border border-slate-300`}>
              {avatar.emoji}
              <span className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 dark:border-slate-950 border-white ${isCurrentlyComposing ? 'bg-amber-400 animate-ping' : 'bg-emerald-500'}`} title={isCurrentlyComposing ? 'Synthesizing...' : 'Active in room'}></span>
            </div>
            <div>
              <div className="font-extrabold text-sm dark:text-white text-slate-900 flex items-center gap-1.5 font-display">
                <span>{suspect.name}</span>
                {isUser && (
                  <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-amber-500 text-slate-950 font-black">
                    YOU
                  </span>
                )}
                {isInSpotlight && (
                  <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-400 font-bold border border-amber-500/40 animate-pulse">
                    SPOTLIGHT
                  </span>
                )}
              </div>
              <div className="text-[11px] text-amber-500 dark:text-amber-400 font-mono font-bold tracking-wide">
                {suspect.title}
              </div>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1">
            <span
              className={`text-[9px] font-mono px-2 py-0.5 rounded font-bold uppercase ${
                isCleared
                  ? 'bg-emerald-500/20 text-emerald-500 dark:text-emerald-400 border border-emerald-500/40'
                  : 'dark:bg-slate-900 dark:text-slate-100 bg-slate-100 text-slate-800 border dark:border-slate-700 border-slate-300'
              }`}
            >
              {isCleared ? 'CLEARED' : 'SUSPECT'}
            </span>

            {suspect.personalityLabel && (
              <span className="text-[9px] font-mono dark:text-amber-300 text-amber-700 font-bold flex items-center gap-1">
                <span>{suspect.personalityIcon || '🧠'}</span>
                <span className="truncate max-w-[90px]">{suspect.personalityLabel}</span>
              </span>
            )}
          </div>
        </div>

        {/* Detective Stamped Tag Badge with SVG Vector Icon */}
        {tagBadge && (
          <div className="mb-2">
            <span className={`inline-flex items-center gap-1.5 text-[9px] font-mono font-black px-2 py-0.5 rounded-md border ${tagBadge.color}`}>
              <tagBadge.Icon size={11} className="shrink-0" />
              <span>{tagBadge.label}</span>
            </span>
          </div>
        )}

        {/* Simulated AI Thinking Tell (when bot is typing) */}
        {isCurrentlyComposing && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-2 px-2 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[10px] font-mono flex items-center gap-1.5 animate-pulse"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping"></span>
            <span>Synthesizing response & latency jitter...</span>
          </motion.div>
        )}

        {/* Live Suspicion Pick Score (Hidden in All-Human Mode) */}
        {showClassifier && (
          <div className="mb-3 dark:bg-slate-950 bg-slate-50 rounded-xl p-3 border dark:border-slate-800 border-slate-200 space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="dark:text-slate-200 text-slate-700 text-[10px] flex items-center gap-1.5 font-bold">
                <Activity size={13} className={theme.text} />
                <span>{theme.label}</span>
              </span>

              <div className="flex items-center gap-1.5">
                {delta !== 0 && (
                  <motion.span
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className={`text-[10px] font-mono px-1 py-0.2 rounded font-black flex items-center gap-0.5 ${
                      delta > 0
                        ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40 animate-pulse'
                        : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                    }`}
                  >
                    {delta > 0 ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                    <span>{delta > 0 ? `+${delta}%` : `${delta}%`}</span>
                  </motion.span>
                )}
                <span className={`font-mono font-black text-sm ${theme.text}`}>{score}%</span>
              </div>
            </div>

            {/* Suspicion Bar */}
            <div className="w-full h-2 rounded-full dark:bg-slate-900 bg-slate-200 overflow-hidden">
              <motion.div
                className={`h-full rounded-full ${theme.bg} ${theme.barGlow}`}
                style={{ width: `${score}%` }}
                initial={{ width: 0 }}
                animate={{ width: `${score}%` }}
                transition={{ duration: 0.8 }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Card Action Controls: Inspect Dossier, Grill Alibi & Accuse */}
      <div className="flex items-center gap-2 pt-1">
        <button
          type="button"
          onClick={() => setInspectingDossierSuspect(suspect)}
          className="p-2.5 rounded-xl border dark:border-slate-700 border-slate-300 dark:bg-slate-900 bg-slate-100 dark:text-slate-200 text-slate-700 hover:text-amber-500 dark:hover:text-amber-400 hover:border-amber-400 transition-colors cursor-pointer"
          title="Inspect Suspect Profile"
        >
          <Eye size={14} />
        </button>

        {!isUser && suspect.isBot && (
          <>
            <motion.button
              type="button"
              whileHover={{ scale: isCleared ? 1 : 1.03 }}
              whileTap={{ scale: isCleared ? 1 : 0.97 }}
              disabled={isCleared}
              onClick={handleGrillSuspect}
              className={`px-3 py-2.5 rounded-xl font-mono text-[11px] font-bold flex items-center justify-center gap-1 transition-all border cursor-pointer ${
                isCleared
                  ? 'opacity-30 cursor-not-allowed border-transparent'
                  : 'dark:bg-amber-500/15 dark:hover:bg-amber-500/25 dark:text-amber-300 dark:border-amber-500/40 bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-300 shadow-sm'
              }`}
              title="Demand Alibi in Chat"
            >
              <Mic size={13} />
              <span>GRILL</span>
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: isCleared ? 1 : 1.02 }}
              whileTap={{ scale: isCleared ? 1 : 0.98 }}
              disabled={isCleared}
              onClick={() => onPick(suspect)}
              className={`flex-1 py-2.5 rounded-xl font-mono text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all duration-200 border cursor-pointer ${
                isCleared
                  ? 'dark:bg-slate-950 dark:text-slate-700 bg-slate-100 text-slate-400 border-slate-300 dark:border-slate-900 cursor-not-allowed'
                  : 'dark:bg-rose-500/15 dark:hover:bg-rose-500/25 dark:text-rose-300 dark:border-rose-500/40 bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-300 shadow-sm'
              }`}
            >
              <Crosshair size={13} />
              <span>ACCUSE 🎯</span>
            </motion.button>
          </>
        )}
      </div>
    </motion.div>
  );
};
