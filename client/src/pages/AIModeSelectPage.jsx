import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useGame } from '../context/GameContext';
import { Bot, PlusCircle, KeyRound, ArrowLeft, Users, Clock, Target } from 'lucide-react';

export const AIModeSelectPage = () => {
  const navigate = useNavigate();
  const { setRoomType } = useGame();

  const handleCreate = () => {
    setRoomType('AI_INFILTRATOR');
    navigate('/create');
  };

  const handleJoin = () => {
    navigate('/join');
  };

  return (
    <div className="w-full max-w-2xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <motion.button
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={() => navigate('/play')}
        className="flex items-center gap-2 text-sm dark:text-slate-400 text-slate-500 hover:text-amber-500 transition-colors cursor-pointer"
      >
        <ArrowLeft size={16} /> Back to Modes
      </motion.button>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-3"
      >
        <div className="text-5xl">🤖</div>
        <h1 className="text-4xl font-black dark:text-white text-slate-900">AI Infiltrator</h1>
        <p className="text-slate-500 dark:text-slate-400 text-base">
          Dosto ke saath khelo! Ek secret AI bot tumhare group mein ghus gaya hai. Pakad ke dikhao!
        </p>
      </motion.div>

      {/* Quick stats */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-3 gap-4"
      >
        {[
          { icon: Clock, label: '10-20 min', sub: 'Per round' },
          { icon: Users, label: '2-6 Players', sub: 'Real humans' },
          { icon: Target, label: '1 AI Bot', sub: 'Chhupa hua hai!' },
        ].map(({ icon: Icon, label, sub }) => (
          <div key={label} className="tactical-panel rounded-2xl p-4 text-center space-y-1">
            <Icon size={20} className="mx-auto text-amber-500" />
            <div className="font-black text-base dark:text-white text-slate-900">{label}</div>
            <div className="text-xs dark:text-slate-400 text-slate-500">{sub}</div>
          </div>
        ))}
      </motion.div>

      {/* How it works */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="tactical-panel rounded-2xl p-5 space-y-3 border dark:border-amber-500/20 border-amber-200"
      >
        <h2 className="font-bold text-base dark:text-amber-400 text-amber-700">📋 Kaise Kaam Karta Hai?</h2>
        <ul className="space-y-2 text-sm dark:text-slate-300 text-slate-600">
          <li>🏠 <strong>Host</strong> ek room banata hai aur Room Code share karta hai</li>
          <li>🚪 <strong>Sab log</strong> Room Code se join karte hain</li>
          <li>🤖 <strong>Game</strong> randomly ek AI bot ko secretly assign karta hai</li>
          <li>💬 <strong>Sabko questions</strong> ke jawab dene hote hain — aur AI ko pakadna hai</li>
          <li>🎯 <strong>Galat pick = strike</strong> chali jaati hai. 0 strikes = game over!</li>
        </ul>
      </motion.div>

      {/* Two big buttons */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-1 sm:grid-cols-2 gap-4"
      >
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={handleCreate}
          className="py-5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-black text-base flex flex-col items-center justify-center gap-2 shadow-xl shadow-amber-500/30 cursor-pointer"
        >
          <PlusCircle size={28} />
          <span>Room Banao (Host)</span>
          <span className="text-xs font-normal opacity-80">New room create karo</span>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={handleJoin}
          className="py-5 rounded-2xl border-2 border-amber-500 dark:bg-slate-900 bg-white text-amber-600 dark:text-amber-400 font-black text-base flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-amber-50 dark:hover:bg-amber-500/10 transition-all"
        >
          <KeyRound size={28} />
          <span>Room Join Karo</span>
          <span className="text-xs font-normal opacity-70">Code daalo aur ghuso</span>
        </motion.button>
      </motion.div>
    </div>
  );
};
