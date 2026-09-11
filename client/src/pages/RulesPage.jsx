import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Shield, HelpCircle, Gauge, KeyRound, Play } from 'lucide-react';
import { motion } from 'framer-motion';

export const RulesPage = () => {
  const navigate = useNavigate();

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b dark:border-slate-800 border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-2 font-mono text-xs font-bold text-amber-500 uppercase tracking-widest">
            <BookOpen size={14} />
            <span>HOW TO PLAY // SIMPLE GUIDE</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-display dark:text-white text-slate-900">
            Rules of PickMe (Chor-Police Meets AI)
          </h1>
        </div>

        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => navigate('/create')}
          className="px-5 py-2.5 rounded-xl font-mono text-xs font-bold flex items-center gap-2 shadow-tactical-gold cursor-pointer dark:bg-amber-500 dark:text-slate-950 bg-amber-600 text-white"
        >
          <Play size={14} className="fill-current" />
          <span>PLAY NOW</span>
        </motion.button>
      </div>

      {/* Grid of Rules Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Section 1: The Core Goal */}
        <div className="tactical-panel rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-amber-500 font-display font-bold text-base dark:text-amber-400">
            <Shield size={18} />
            <span>1. The Core Mission</span>
          </div>
          <p className="text-xs sm:text-sm dark:text-slate-200 text-slate-700 leading-relaxed font-sans font-medium">
            One player or bot in the room is secretly the <strong>"Hidden Bot"</strong> trying to act like a real human. Everyone chats freely and answers situational questions.
          </p>
          <ul className="text-xs space-y-2 font-mono dark:text-slate-300 text-slate-700 font-semibold">
            <li className="flex items-start gap-2">
              <span className="text-emerald-500 font-bold">🎯 Correct Pick:</span> You catch the bot and win instantly!
            </li>
            <li className="flex items-start gap-2">
              <span className="text-amber-500 font-bold">❌ Wrong Pick:</span> That player is cleared innocent, you lose 1 strike.
            </li>
            <li className="flex items-start gap-2">
              <span className="text-rose-500 font-bold">💀 0 Strikes Left:</span> Game Over! The bot escapes.
            </li>
          </ul>
        </div>

        {/* Section 2: Question Rounds */}
        <div className="tactical-panel rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-amber-500 font-display font-bold text-base dark:text-amber-400">
            <HelpCircle size={18} />
            <span>2. Three Question Rounds</span>
          </div>
          <div className="space-y-2 text-xs font-mono">
            <div className="p-3 rounded-xl dark:bg-slate-950 bg-slate-100 border dark:border-slate-800 border-slate-200 dark:text-slate-200 text-slate-800">
              <strong className="text-amber-500 dark:text-amber-400 font-bold">Round 1 (Icebreaker):</strong> Simple everyday campus & casual questions to catch typing rhythm.
            </div>
            <div className="p-3 rounded-xl dark:bg-slate-950 bg-slate-100 border dark:border-slate-800 border-slate-200 dark:text-slate-200 text-slate-800">
              <strong className="text-amber-500 dark:text-amber-400 font-bold">Round 2 (Situational):</strong> Funny ethical dilemmas & hostel alibis to test human logic.
            </div>
            <div className="p-3 rounded-xl dark:bg-slate-950 bg-slate-100 border dark:border-slate-800 border-slate-200 dark:text-slate-200 text-slate-800">
              <strong className="text-amber-500 dark:text-amber-400 font-bold">Round 3 (Cross-Exam):</strong> Catch contradictions in previous alibis!
            </div>
          </div>
        </div>

        {/* Section 3: Word Limits */}
        <div className="tactical-panel rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-amber-500 font-display font-bold text-base dark:text-amber-400">
            <Gauge size={18} />
            <span>3. Word Count Limits</span>
          </div>
          <p className="text-xs sm:text-sm dark:text-slate-200 text-slate-700 leading-relaxed font-sans font-medium">
            To prevent one-word dry answers, every message requires a short minimum word count:
          </p>
          <div className="p-3 rounded-xl dark:bg-slate-950 bg-slate-100 font-mono text-xs space-y-1.5 border dark:border-slate-800 border-slate-200 dark:text-slate-200 text-slate-800 font-semibold">
            <div>• <strong>Easy Mode:</strong> Starts at 3 words min</div>
            <div>• <strong>Medium Mode:</strong> Starts at 4 words min</div>
            <div>• <strong>Hard Mode:</strong> Starts at 6 words min</div>
            <div className="text-amber-500 dark:text-amber-400 font-bold pt-1">• Increases by +1 word in later rounds</div>
          </div>
        </div>

        {/* Section 4: Private Rooms */}
        <div className="tactical-panel rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-amber-500 font-display font-bold text-base dark:text-amber-400">
            <KeyRound size={18} />
            <span>4. Custom Room Codenames & PINs</span>
          </div>
          <p className="text-xs sm:text-sm dark:text-slate-200 text-slate-700 leading-relaxed font-sans font-medium">
            Create rooms with fun custom names like <code>CHAI-42</code>, <code>GULLY-BOY</code>, or simple 4-digit PINs. Share with your friends and play together on the same Wi-Fi or internet.
          </p>
        </div>
      </div>
    </div>
  );
};
