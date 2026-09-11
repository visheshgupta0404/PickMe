import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useGame } from '../context/GameContext';
import { User, Play, ArrowLeft, Zap, Target, Clock } from 'lucide-react';

export const SoloModePage = () => {
  const navigate = useNavigate();
  const { startGame, setRoomType } = useGame();
  const [difficulty, setDifficulty] = useState('MEDIUM');
  const [loading, setLoading] = useState(false);

  const DIFFICULTIES = [
    { id: 'EASY', label: 'Seedha Saadha 😊', desc: '90 sec timer, bots are obvious', color: 'border-emerald-500 text-emerald-500' },
    { id: 'MEDIUM', label: 'Thoda Tough 🤔', desc: '60 sec timer, bots are smarter', color: 'border-amber-500 text-amber-500' },
    { id: 'HARD', label: 'Dimag Lagao 🔥', desc: '45 sec timer, bots mimic humans perfectly', color: 'border-rose-500 text-rose-500' },
  ];

  const handlePlay = async () => {
    setLoading(true);
    setRoomType('SOLO');
    await startGame('SOLO', difficulty, 4);
    navigate('/chamber');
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
        <div className="text-5xl">⚡</div>
        <h1 className="text-4xl font-black dark:text-white text-slate-900">Solo Mode</h1>
        <p className="text-slate-500 dark:text-slate-400 text-base">
          Akele khelne ka sabse fast tarika. 3 AI suspects mein se ek chhupa hua hai. Pakad lo!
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
          { icon: Clock, label: '~5 min', sub: 'Game time' },
          { icon: User, label: '1 Player', sub: 'Solo only' },
          { icon: Target, label: '3 Bots', sub: 'To interrogate' },
        ].map(({ icon: Icon, label, sub }) => (
          <div key={label} className="tactical-panel rounded-2xl p-4 text-center space-y-1">
            <Icon size={20} className="mx-auto text-amber-500" />
            <div className="font-black text-base dark:text-white text-slate-900">{label}</div>
            <div className="text-xs dark:text-slate-400 text-slate-500">{sub}</div>
          </div>
        ))}
      </motion.div>

      {/* Difficulty select */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="space-y-3"
      >
        <h2 className="font-bold text-base dark:text-white text-slate-900">Difficulty Chuno:</h2>
        <div className="space-y-3">
          {DIFFICULTIES.map((d) => (
            <button
              key={d.id}
              onClick={() => setDifficulty(d.id)}
              className={`
                w-full text-left p-4 rounded-2xl border-2 transition-all cursor-pointer
                dark:bg-slate-900/60 bg-white
                ${difficulty === d.id
                  ? d.color + ' dark:bg-slate-800/80 shadow-lg'
                  : 'border-slate-200 dark:border-slate-700 dark:text-slate-300 text-slate-600 hover:border-slate-400'}
              `}
            >
              <div className="font-bold text-base">{d.label}</div>
              <div className="text-sm opacity-75">{d.desc}</div>
            </button>
          ))}
        </div>
      </motion.div>

      {/* Play button */}
      <motion.button
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        onClick={handlePlay}
        disabled={loading}
        className="w-full py-5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-black text-lg flex items-center justify-center gap-3 shadow-xl shadow-emerald-500/30 cursor-pointer transition-all disabled:opacity-70"
      >
        {loading ? (
          <span className="animate-pulse">Room ban raha hai...</span>
        ) : (
          <>
            <Play size={22} fill="white" />
            Abhi Khelna Shuru Karo!
          </>
        )}
      </motion.button>
    </div>
  );
};
