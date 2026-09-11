import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useGame } from '../context/GameContext';
import { Bot, Users, User, ChevronRight, Flame, Zap, Crown } from 'lucide-react';

const MODES = [
  {
    id: 'SOLO',
    route: '/play/solo',
    emoji: '⚡',
    name: 'Solo Mode',
    hindiName: 'Akela Warrior',
    badge: 'INSTANT PLAY',
    badgeColor: 'bg-emerald-500',
    icon: User,
    color: 'from-emerald-600 to-teal-700',
    glowColor: 'shadow-emerald-500/30',
    borderColor: 'border-emerald-500/50',
    desc: 'No waiting, no friends needed! Jump in right now and interrogate 3 AI suspects solo. Perfect to practice your detective skills.',
    desi: '5 minute mein ek round. Akele khelo, AI ko pakdo!',
    time: '~5 min',
    players: '1 player',
    difficulty: 'Easy to Hard',
  },
  {
    id: 'AI_INFILTRATOR',
    route: '/play/ai',
    emoji: '🤖',
    name: 'AI Infiltrator',
    hindiName: 'Chor Kaun Hai?',
    badge: '⭐ MOST POPULAR',
    badgeColor: 'bg-amber-500',
    icon: Bot,
    color: 'from-amber-600 to-orange-700',
    glowColor: 'shadow-amber-500/40',
    borderColor: 'border-amber-500/60',
    desc: 'Host a room, call your friends! One secret AI bot is hiding among real humans. Can your group catch the AI before strikes run out?',
    desi: 'Dosto ke saath khelo — ek AI chhupa hua hai room mein!',
    time: '10-20 min',
    players: '2–6 players',
    difficulty: 'Medium',
  },
  {
    id: 'ALL_HUMAN',
    route: '/play/friends',
    emoji: '👥',
    name: 'All Human',
    hindiName: 'Asli Mafia Night',
    badge: 'PARTY MODE',
    badgeColor: 'bg-rose-500',
    icon: Users,
    color: 'from-rose-600 to-pink-700',
    glowColor: 'shadow-rose-500/30',
    borderColor: 'border-rose-500/50',
    desc: 'Classic Mafia / Among Us vibes — pure humans only! One random person is secretly the "traitor". Trust no one!',
    desi: 'Sirf asli log, koi AI nahi. Sab pe shak karo!',
    time: '15-30 min',
    players: '3–8 players',
    difficulty: 'Easy',
  },
];

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.12 } }
};
const item = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 260, damping: 22 } }
};

export const ModeSelectPage = () => {
  const navigate = useNavigate();
  const { setRoomType } = useGame();

  const handleSelect = (mode) => {
    setRoomType(mode.id);
    navigate(mode.route);
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-12">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12 space-y-3"
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-bold border dark:bg-slate-900 dark:border-amber-500/40 dark:text-amber-400 bg-amber-50 border-amber-300 text-amber-700">
          <Flame size={15} />
          <span>SELECT YOUR GAME MODE</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-black dark:text-white text-slate-900 leading-tight">
          Kaise Khelna Hai? 🎮
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-base max-w-lg mx-auto">
          Teen modes hain — akele, dosto ke saath ya pure mafia style. Ek chuno aur shuru ho jao!
        </p>
      </motion.div>

      {/* Mode Cards */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 gap-6"
      >
        {MODES.map((mode) => {
          const Icon = mode.icon;
          return (
            <motion.div
              key={mode.id}
              variants={item}
              whileHover={{ scale: 1.015 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleSelect(mode)}
              className={`
                relative overflow-hidden cursor-pointer rounded-3xl border-2 p-6 sm:p-8
                dark:bg-slate-900/80 bg-white
                ${mode.borderColor}
                shadow-xl ${mode.glowColor}
                transition-all duration-200
                flex flex-col sm:flex-row items-start sm:items-center gap-6
              `}
            >
              {/* Left: Icon */}
              <div className={`
                flex-shrink-0 w-20 h-20 rounded-2xl
                bg-gradient-to-br ${mode.color}
                flex items-center justify-center text-white shadow-lg
              `}>
                <span className="text-4xl">{mode.emoji}</span>
              </div>

              {/* Center: Info */}
              <div className="flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-2xl font-black dark:text-white text-slate-900">
                    {mode.name}
                  </h2>
                  <span className={`text-xs font-bold text-white px-2.5 py-0.5 rounded-full ${mode.badgeColor}`}>
                    {mode.badge}
                  </span>
                </div>
                <div className="text-sm font-bold text-amber-500 dark:text-amber-400 font-mono">
                  {mode.hindiName}
                </div>
                <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
                  {mode.desc}
                </p>
                <div className="pt-1 px-3 py-2 rounded-xl dark:bg-slate-800/60 bg-slate-50 border dark:border-slate-700 border-slate-200 inline-block">
                  <span className="text-sm font-semibold dark:text-amber-300 text-amber-700 italic">
                    "{mode.desi}"
                  </span>
                </div>

                {/* Stats row */}
                <div className="flex flex-wrap gap-4 pt-2 text-xs font-mono dark:text-slate-400 text-slate-500">
                  <span>⏱ {mode.time}</span>
                  <span>👥 {mode.players}</span>
                  <span>🎯 {mode.difficulty}</span>
                </div>
              </div>

              {/* Right: CTA Arrow */}
              <div className={`
                flex-shrink-0 w-12 h-12 rounded-xl
                bg-gradient-to-br ${mode.color}
                flex items-center justify-center text-white shadow-md
                transition-transform duration-200 group-hover:scale-110
              `}>
                <ChevronRight size={22} strokeWidth={2.5} />
              </div>

              {/* Glow effect on hover */}
              <div className={`
                absolute inset-0 opacity-0 hover:opacity-100 transition-opacity duration-300
                bg-gradient-to-r ${mode.color} opacity-[0.03] pointer-events-none
              `} />
            </motion.div>
          );
        })}
      </motion.div>

      {/* Bottom tip */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-10 text-center text-sm dark:text-slate-500 text-slate-500"
      >
        💡 <span className="font-medium">Pehli baar? </span>
        Solo mode se shuru karo — 5 minute mein samajh aa jaayega!
      </motion.div>
    </div>
  );
};
