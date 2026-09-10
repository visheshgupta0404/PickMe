import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Shield, HelpCircle, Activity, Crosshair, Gauge, Award, Play, KeyRound } from 'lucide-react';
import { motion } from 'framer-motion';

export const RulesPage = () => {
  const navigate = useNavigate();

  return (
    <div className="w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b dark:border-slate-800 border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-2 font-mono text-xs font-bold text-amber-500 uppercase tracking-widest">
            <BookOpen size={14} />
            <span>OPERATIONAL MANUAL // CLASSIFIED</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black font-display dark:text-white text-slate-900">
            Rules, Mechanics & Practical CSP Pacing
          </h1>
        </div>

        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => navigate('/lobby')}
          className="px-5 py-2.5 rounded-xl font-mono text-xs font-bold flex items-center gap-2 shadow-tactical-gold cursor-pointer dark:bg-amber-500 dark:text-slate-950 bg-amber-600 text-white"
        >
          <Play size={14} className="fill-current" />
          <span>START INVESTIGATION</span>
        </motion.button>
      </div>

      {/* Grid of Rules Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Section 1: The Core Objective */}
        <div className="tactical-panel rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-amber-500 font-display font-bold text-lg dark:text-amber-400">
            <Shield size={20} />
            <span>1. The Core Objective</span>
          </div>
          <p className="text-xs sm:text-sm dark:text-slate-100 text-slate-800 leading-relaxed font-sans font-medium">
            One player or bot in the chamber is secretly marked as <strong>"The Hidden One"</strong>. There are no fixed turn counts. Players talk freely, interrogate suspects, and make a <strong>"Pick" (Accusation)</strong> whenever they feel ready.
          </p>
          <ul className="text-xs space-y-1.5 font-mono dark:text-slate-200 text-slate-700 list-disc list-inside font-semibold">
            <li><strong>Correct Pick:</strong> Immediate Victory & efficiency score tallied.</li>
            <li><strong>Wrong Pick:</strong> Suspect stamped CLEARED INNOCENT, 1 strike lost, search space pruned.</li>
            <li><strong>Zero Strikes:</strong> Defeat. Hidden One escapes unmasked.</li>
          </ul>
        </div>

        {/* Section 2: Question Tiers */}
        <div className="tactical-panel rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-amber-500 font-display font-bold text-lg dark:text-amber-400">
            <HelpCircle size={20} />
            <span>2. The 3-Tier Question Hierarchy</span>
          </div>
          <div className="space-y-2 text-xs font-mono">
            <div className="p-3 rounded-xl dark:bg-game-dark bg-slate-100 border dark:border-slate-700 border-slate-200 dark:text-slate-100 text-slate-800 font-medium">
              <strong className="text-amber-500 dark:text-amber-400 font-black">Tier 1 — Icebreaker Baseline:</strong> Establishes baseline typing speed, syntax, and capitalization habits.
            </div>
            <div className="p-3 rounded-xl dark:bg-game-dark bg-slate-100 border dark:border-slate-700 border-slate-200 dark:text-slate-100 text-slate-800 font-medium">
              <strong className="text-amber-500 dark:text-amber-400 font-black">Tier 2 — Scenario & Ethics:</strong> Tests nuanced moral reasoning and persona backstory consistency.
            </div>
            <div className="p-3 rounded-xl dark:bg-game-dark bg-slate-100 border dark:border-slate-700 border-slate-200 dark:text-slate-100 text-slate-800 font-medium">
              <strong className="text-amber-500 dark:text-amber-400 font-black">Tier 3 — Cross-Reference:</strong> Detective work catching timeline contradictions across earlier chat messages.
            </div>
          </div>
        </div>

        {/* Section 3: Practical Conversational Word Limits */}
        <div className="tactical-panel rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-amber-500 font-display font-bold text-lg dark:text-amber-400">
            <Gauge size={20} />
            <span>3. Practical Conversational Pacing (CSP)</span>
          </div>
          <p className="text-xs sm:text-sm dark:text-slate-100 text-slate-800 leading-relaxed font-sans font-medium">
            Word limits are fast, natural, and conversational (like real-world social deduction games):
          </p>
          <div className="p-3 rounded-xl dark:bg-game-dark bg-slate-100 font-mono text-xs space-y-1.5 border dark:border-slate-700 border-slate-200 dark:text-slate-100 text-slate-800 font-semibold">
            <div className="text-amber-500 dark:text-amber-400">• <strong>Easy:</strong> Starts at 3 words (e.g. "I was reading")</div>
            <div className="text-amber-500 dark:text-amber-400">• <strong>Medium:</strong> Starts at 4 words (e.g. "I was in lab")</div>
            <div className="text-amber-500 dark:text-amber-400">• <strong>Hard:</strong> Starts at 6 words</div>
            <div className="text-emerald-500 dark:text-emerald-400 font-black pt-1">• Scaling: +1 word per round (capped at 10-12 words max)</div>
          </div>
        </div>

        {/* Section 4: Private Rooms & Passcodes */}
        <div className="tactical-panel rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-amber-500 font-display font-bold text-lg dark:text-amber-400">
            <KeyRound size={20} />
            <span>4. Leader Passcodes & Private Rooms</span>
          </div>
          <p className="text-xs sm:text-sm dark:text-slate-100 text-slate-800 leading-relaxed font-sans font-medium">
            Room leaders can set custom numeric/alphanumeric passcodes during briefing setup or 1-click randomize a code to share with party members.
          </p>
          <ul className="text-xs space-y-1.5 font-mono dark:text-slate-200 text-slate-700 list-disc list-inside font-semibold">
            <li><strong>Host:</strong> Chooses room code + secret passcode.</li>
            <li><strong>Teammates:</strong> Switch to "Join via Passcode" tab and connect instantly.</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
