import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useGame } from '../context/GameContext';
import {
  Shield,
  Bot,
  Users,
  User,
  Play,
  Crosshair,
  Sparkles,
  BookOpen,
  ChevronRight,
  PlusCircle,
  KeyRound,
  MessageSquare,
  HelpCircle,
  Award
} from 'lucide-react';

export const HomePage = () => {
  const navigate = useNavigate();
  const { startGame, setRoomType } = useGame();

  const handleInstantSolo = () => navigate('/play/solo');
  const handlePlayNow = () => navigate('/play');

  const GAME_MODES = [
    {
      id: 'AI_INFILTRATOR',
      name: 'AI Impostor Mode',
      subtitle: 'Most Popular ⭐',
      icon: Bot,
      badge: 'RECOMMENDED',
      badgeClass: 'bg-amber-500/20 text-amber-500 dark:text-amber-400 border-amber-500/40',
      desc: 'Play with friends or bots. One secret AI bot is hiding among you, pretending to be human. Can you spot it?',
      cta: 'Host This Room'
    },
    {
      id: 'SOLO',
      name: 'Solo Chai Break',
      subtitle: 'Quick 3-Min Play ☕',
      icon: User,
      badge: 'INSTANT',
      badgeClass: 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-500/40',
      desc: 'No waiting! You are the detective against 3 AI suspects with one sneaky liar. Put your detective skills to test.',
      cta: 'Play Solo Now'
    },
    {
      id: 'ALL_HUMAN',
      name: 'All-Human Mafia Room',
      subtitle: 'Party Night 👥',
      icon: Users,
      badge: 'FRIENDS ONLY',
      badgeClass: 'bg-rose-500/20 text-rose-600 dark:text-rose-400 border-rose-500/40',
      desc: 'Classic Mafia / Among Us game with only real human friends. Zero AI helpers — pure bluff and intuition.',
      cta: 'Host Party Room'
    }
  ];

  const HOW_IT_WORKS = [
    {
      step: '1',
      title: 'Ask Questions & Check Alibis',
      desc: 'Take turns questioning each other about what you were doing, college stories, or funny alibis.'
    },
    {
      step: '2',
      title: 'Spot the Suspicious Bot',
      desc: 'Watch out for robotic answers, weird deflections, or unnaturally fast typing speeds.'
    },
    {
      step: '3',
      title: 'Vote & Accuse the Liar',
      desc: 'Use your warrant to pick the hidden bot! Wrong picks cost strikes, so discuss before you vote.'
    }
  ];

  return (
    <div className="w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      {/* ── 1. Hero Section (Clean, Big, Punchy) ── */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center max-w-3xl mx-auto space-y-6 pt-4"
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full font-mono text-xs font-bold uppercase tracking-wide border dark:bg-game-panel dark:border-amber-500/40 dark:text-amber-400 bg-amber-50 border-amber-300 text-amber-800 shadow-sm">
          <span>🇮🇳</span>
          <span>DESI SOCIAL DEDUCTION GAME • SPOT THE AI IMPOSTOR</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-black tracking-tight dark:text-white text-slate-900 font-display leading-[1.15]">
          Chor-Police meets AI! 🇮🇳<br />
          <span className="text-amber-500 dark:text-amber-400">Pakad lo bot, bachao squad!</span>
        </h1>

        <p className="text-lg sm:text-xl dark:text-slate-300 text-slate-700 max-w-2xl mx-auto leading-relaxed font-sans font-medium">
          Dosto ke saath ek interrogation room mein ghuso. Sawaal karo, suspicious log pakdo — aur AI bot ko dhundh ke nikaalo!
        </p>

        {/* Big Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={handlePlayNow}
            className="px-10 py-5 rounded-2xl font-display font-black text-base tracking-wide uppercase flex items-center gap-3 shadow-tactical-gold cursor-pointer transition-all dark:bg-gradient-to-r dark:from-amber-500 dark:via-amber-400 dark:to-amber-500 dark:text-slate-950 bg-amber-600 hover:bg-amber-500 text-white"
          >
            <Play size={22} className="stroke-[2.5]" />
            <span>ABHI KHELNA SHURU KARO</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => navigate('/join')}
            className="px-8 py-5 rounded-2xl font-display font-black text-base tracking-wide uppercase flex items-center gap-3 border-2 dark:border-amber-400/80 border-amber-500 dark:bg-game-panel bg-white text-amber-500 dark:text-amber-400 hover:bg-amber-500/10 transition-all cursor-pointer shadow-sm"
          >
            <KeyRound size={20} />
            <span>CODE SE JOIN KARO</span>
          </motion.button>
        </div>
      </motion.div>

      {/* ── 2. Three Clean Game Modes ── */}
      <div className="space-y-6">
        <div className="text-center max-w-xl mx-auto space-y-1">
          <h2 className="text-2xl sm:text-3xl font-black font-display dark:text-white text-slate-900">
            Pick How You Want to Play
          </h2>
          <p className="text-xs sm:text-sm font-mono dark:text-slate-400 text-slate-600">
            Simple rules. One unified room engine. Zero complicated setup.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {GAME_MODES.map((mode) => {
            const Icon = mode.icon;
            return (
              <motion.div
                key={mode.id}
                whileHover={{ y: -4 }}
                className="tactical-panel rounded-2xl p-6 flex flex-col justify-between space-y-5 border dark:border-slate-800 border-slate-200 shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center dark:bg-slate-900 dark:border dark:border-amber-500/30 dark:text-amber-400 bg-amber-50 border border-amber-200 text-amber-700">
                      <Icon size={22} />
                    </div>
                    <span className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border ${mode.badgeClass}`}>
                      {mode.badge}
                    </span>
                  </div>

                  <div className="space-y-1 mb-2.5">
                    <h3 className="font-display font-black text-xl dark:text-white text-slate-900">
                      {mode.name}
                    </h3>
                    <div className="text-sm font-mono font-bold text-amber-500 dark:text-amber-400">
                      {mode.subtitle}
                    </div>
                  </div>

                  <p className="text-sm dark:text-slate-300 text-slate-600 leading-relaxed font-sans font-medium">
                    {mode.desc}
                  </p>
                </div>

                <button
                  onClick={() => {
                    setRoomType(mode.id);
                    if (mode.id === 'SOLO') navigate('/play/solo');
                    else if (mode.id === 'AI_INFILTRATOR') navigate('/play/ai');
                    else navigate('/play/friends');
                  }}
                  className="w-full py-3.5 rounded-xl font-mono text-sm font-bold border transition-colors flex items-center justify-center gap-1.5 cursor-pointer dark:bg-amber-500/15 dark:border-amber-500/40 dark:text-amber-400 dark:hover:bg-amber-500/25 bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100"
                >
                  <span>{mode.cta}</span>
                  <ChevronRight size={15} />
                </button>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* ── 3. How It Works (Clean 3 Steps) ── */}
      <div className="tactical-panel rounded-3xl p-8 sm:p-10 space-y-6 border dark:border-slate-800 border-slate-200">
        <div className="text-center max-w-xl mx-auto space-y-1">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-amber-500 dark:text-amber-400">
            SIMPLE 3-STEP GAMEPLAY
          </span>
          <h2 className="text-2xl sm:text-3xl font-black font-display dark:text-white text-slate-900">
            How to Play PickMe
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
          {HOW_IT_WORKS.map((item, idx) => (
            <div key={idx} className="p-5 rounded-2xl dark:bg-slate-900/80 bg-slate-50 border dark:border-slate-800 border-slate-200 space-y-2">
              <div className="w-8 h-8 rounded-xl bg-amber-500 text-slate-950 font-display font-black text-sm flex items-center justify-center shadow-sm">
                {item.step}
              </div>
              <h3 className="font-display font-bold text-base dark:text-white text-slate-900">
                {item.title}
              </h3>
              <p className="text-xs dark:text-slate-300 text-slate-600 leading-relaxed font-sans">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
