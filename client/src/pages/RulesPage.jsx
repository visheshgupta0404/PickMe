import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Target, AlertTriangle, Skull, HelpCircle, MessageSquare, Flame, CheckCircle2, ArrowRight, Play, Users, Cpu } from 'lucide-react';
import { motion } from 'framer-motion';

export const RulesPage = () => {
  const navigate = useNavigate();

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b dark:border-slate-800 border-slate-300">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-black uppercase tracking-widest bg-amber-500/15 text-amber-500 border border-amber-500/30 mb-2">
            <Shield size={13} />
            <span>OPERATIONAL BRIEFING</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black font-display dark:text-white text-slate-900 tracking-tight">
            How to Play <span className="text-amber-500">PickMe</span>
          </h1>
          <p className="text-sm font-mono dark:text-slate-400 text-slate-600 mt-1">
            Social deduction meets real-time AI interrogation. Find the hidden infiltrator before your strikes run out.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => navigate('/create')}
            className="px-5 py-2.5 rounded-xl font-mono text-xs font-bold flex items-center gap-2 shadow-tactical-gold cursor-pointer bg-amber-500 text-slate-950 hover:bg-amber-400 transition-all"
          >
            <Play size={14} className="fill-current" />
            <span>HOST ROOM</span>
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => navigate('/join')}
            className="px-5 py-2.5 rounded-xl font-mono text-xs font-bold flex items-center gap-2 border dark:border-slate-700 border-slate-300 dark:bg-slate-900 bg-white dark:text-slate-200 text-slate-800 hover:border-amber-500 transition-all cursor-pointer"
          >
            <span>JOIN ROOM →</span>
          </motion.button>
        </div>
      </div>

      {/* SECTION 1: THE CORE MISSION (Structured Showcase) */}
      <div className="tactical-panel rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b dark:border-slate-800 border-slate-300">
          <div>
            <span className="text-xs font-mono font-bold text-amber-500 uppercase tracking-widest">
              PRIMARY DIRECTIVE
            </span>
            <h2 className="text-2xl font-black font-display dark:text-white text-slate-900 mt-0.5">
              1. The Core Mission: Catch the Infiltrator
            </h2>
          </div>
          <span className="px-3 py-1 rounded-lg text-xs font-mono font-bold dark:bg-slate-950 bg-slate-200 dark:text-slate-300 text-slate-700 border dark:border-slate-800 border-slate-300 self-start sm:self-auto">
            1 AI INFILTRATOR vs HUMANS
          </span>
        </div>

        {/* Narrative Context Banner */}
        <div className="p-4 rounded-xl dark:bg-slate-950/80 bg-slate-100/90 border dark:border-slate-800 border-slate-300 flex items-start gap-3.5">
          <div className="p-2 rounded-lg bg-amber-500/20 text-amber-500 shrink-0 mt-0.5">
            <Cpu size={18} />
          </div>
          <div className="text-sm dark:text-slate-200 text-slate-800 leading-relaxed font-sans">
            Every match has exactly one hidden AI and real human players in all other seats. Fill all human seats before starting. Everyone receives fresh anonymous names, IDs and avatars; lobby chat is separated so it cannot reveal match identities. Dialogue uses the configured language model. Ask questions, compare claims and make an accusation before your strikes run out. The server advances rounds automatically; suspicion scores are experimental clues.
          </div>
        </div>

        {/* 3 Clear Outcome Blocks */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          {/* 1. Correct Pick */}
          <div className="p-5 rounded-xl border border-emerald-500/40 dark:bg-emerald-950/20 bg-emerald-50/70 space-y-2.5">
            <div className="flex items-center gap-2 text-emerald-500 font-mono font-black text-sm uppercase tracking-wide">
              <CheckCircle2 size={18} />
              <span>Correct Accusation</span>
            </div>
            <div className="font-display font-black text-base dark:text-white text-slate-900">
              Instant Squad Victory
            </div>
            <p className="text-xs font-sans dark:text-slate-300 text-slate-700 leading-relaxed">
              You correctly identify the hidden AI bot. The session ends immediately and efficiency points are awarded based on speed and accuracy.
            </p>
          </div>

          {/* 2. False Accusation */}
          <div className="p-5 rounded-xl border border-amber-500/40 dark:bg-amber-950/20 bg-amber-50/70 space-y-2.5">
            <div className="flex items-center gap-2 text-amber-500 font-mono font-black text-sm uppercase tracking-wide">
              <AlertTriangle size={18} />
              <span>False Accusation</span>
            </div>
            <div className="font-display font-black text-base dark:text-white text-slate-900">
              Lose 1 Strike & Clear Target
            </div>
            <p className="text-xs font-sans dark:text-slate-300 text-slate-700 leading-relaxed">
              The accused player is confirmed innocent and removed from the suspect pool. Your strike meter deducts by 1, narrowing down remaining candidates.
            </p>
          </div>

          {/* 3. Strikeout */}
          <div className="p-5 rounded-xl border border-rose-500/40 dark:bg-rose-950/20 bg-rose-50/70 space-y-2.5">
            <div className="flex items-center gap-2 text-rose-500 font-mono font-black text-sm uppercase tracking-wide">
              <Skull size={18} />
              <span>Zero Strikes Left</span>
            </div>
            <div className="font-display font-black text-base dark:text-white text-slate-900">
              Chamber Lockdown / Defeat
            </div>
            <p className="text-xs font-sans dark:text-slate-300 text-slate-700 leading-relaxed">
              An incorrect accusation clears a human and costs a strike. If your strikes reach zero, the interrogation fails. The game ends in defeat and reveals the hidden infiltrator.
            </p>
          </div>
        </div>
      </div>

      {/* SECTION 2: INTERROGATION CYCLES */}
      <div className="tactical-panel rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between pb-4 border-b dark:border-slate-800 border-slate-300">
          <div>
            <span className="text-xs font-mono font-bold text-amber-500 uppercase tracking-widest">
              SESSION PACING
            </span>
            <h2 className="text-2xl font-black font-display dark:text-white text-slate-900 mt-0.5">
              2. Three Progressive Interrogation Cycles
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-5 rounded-xl dark:bg-slate-950 bg-slate-100 border dark:border-slate-800 border-slate-300 space-y-2">
            <div className="text-xs font-mono font-bold text-amber-500 uppercase">
              CYCLE 01 // CALIBRATION
            </div>
            <div className="font-display font-black text-lg dark:text-white text-slate-900">
              Everyday Campus Icebreakers
            </div>
            <p className="text-xs font-sans dark:text-slate-300 text-slate-700 leading-relaxed">
              Start with casual questions about daily habits and the suspect’s timeline. Listen to their answers before deciding who seems inconsistent.
            </p>
          </div>

          <div className="p-5 rounded-xl dark:bg-slate-950 bg-slate-100 border dark:border-slate-800 border-slate-300 space-y-2">
            <div className="text-xs font-mono font-bold text-amber-500 uppercase">
              CYCLE 02 // PRESSURE
            </div>
            <div className="font-display font-black text-lg dark:text-white text-slate-900">
              Situational Moral Dilemmas
            </div>
            <p className="text-xs font-sans dark:text-slate-300 text-slate-700 leading-relaxed">
              Ask situational questions and compare the details with earlier claims. Unusual phrasing alone does not prove someone is the infiltrator.
            </p>
          </div>

          <div className="p-5 rounded-xl dark:bg-slate-950 bg-slate-100 border dark:border-slate-800 border-slate-300 space-y-2">
            <div className="text-xs font-mono font-bold text-amber-500 uppercase">
              CYCLE 03 // FINAL CONFRONTATION
            </div>
            <div className="font-display font-black text-lg dark:text-white text-slate-900">
              Cross-Examination & Alibis
            </div>
            <p className="text-xs font-sans dark:text-slate-300 text-slate-700 leading-relaxed">
              Call out conflicting statements, grill suspects directly using the <strong>🎙️ GRILL</strong> action, and force the infiltrator into a contradiction.
            </p>
          </div>
        </div>
      </div>

      {/* SECTION 3: CORE DETECTIVE TOOLS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="tactical-panel rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-amber-500 font-display font-bold text-base">
            <Flame size={18} />
            <span>Real-Time ML Suspicion Meter</span>
          </div>
          <p className="text-xs sm:text-sm dark:text-slate-300 text-slate-700 leading-relaxed font-sans">
            Statements receive experimental language-based suspicion hints from a small ML baseline or a labelled rule fallback. Actual keystrokes are not tracked, and scores are not proof of the hidden role. Compare claims and use your own judgment.
          </p>
        </div>

        <div className="tactical-panel rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-amber-500 font-display font-bold text-base">
            <Users size={18} />
            <span>Host or Join in Seconds</span>
          </div>
          <p className="text-xs sm:text-sm dark:text-slate-300 text-slate-700 leading-relaxed font-sans">
            Create a custom chamber with memorable codenames like <code>VIPER-88</code> or <code>CHAI-42</code>. Share the code and passcode with friends. A four-seat match requires three connected humans and one hidden AI. Use Chat safety to hide messages or report a participant to the host.
          </p>
        </div>
      </div>
    </div>
  );
};
