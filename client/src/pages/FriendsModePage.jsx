import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useGame } from '../context/GameContext';
import { Users, PlusCircle, KeyRound, ArrowLeft, Clock, Target, Smile } from 'lucide-react';

export const FriendsModePage = () => {
  const navigate = useNavigate();
  const { setRoomType } = useGame();

  const handleCreate = () => {
    setRoomType('ALL_HUMAN');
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
        className="flex items-center gap-2 text-sm dark:text-slate-400 text-slate-500 hover:text-rose-500 transition-colors cursor-pointer"
      >
        <ArrowLeft size={16} /> Back to Modes
      </motion.button>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-3"
      >
        <div className="text-5xl">👥</div>
        <h1 className="text-4xl font-black dark:text-white text-slate-900">All Human Mode</h1>
        <p className="text-slate-500 dark:text-slate-400 text-base">
          Asli Mafia! Sirf real log — koi AI nahi. Game randomly ek traitor choose karta hai. Dhoondh ke dikhao!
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
          { icon: Clock, label: '15-30 min', sub: 'Party time' },
          { icon: Users, label: '3-8 Players', sub: 'All humans' },
          { icon: Target, label: 'Pure Bluff', sub: 'Trust no one!' },
        ].map(({ icon: Icon, label, sub }) => (
          <div key={label} className="tactical-panel rounded-2xl p-4 text-center space-y-1">
            <Icon size={20} className="mx-auto text-rose-500" />
            <div className="font-black text-base dark:text-white text-slate-900">{label}</div>
            <div className="text-xs dark:text-slate-400 text-slate-500">{sub}</div>
          </div>
        ))}
      </motion.div>

      {/* Tips */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="tactical-panel rounded-2xl p-5 space-y-3 border dark:border-rose-500/20 border-rose-200"
      >
        <h2 className="font-bold text-base dark:text-rose-400 text-rose-700">🎭 Ye Mode Kab Perfect Hai?</h2>
        <ul className="space-y-2 text-sm dark:text-slate-300 text-slate-600">
          <li>🏠 <strong>House party</strong> ya hostel room mein sab log baithe ho</li>
          <li>🎉 <strong>Birthday</strong> ya college farewell ke baad fun ke liye</li>
          <li>👯 <strong>3+ dost</strong> hain aur sab bored hain</li>
          <li>🤫 <strong>Bluff karna aata hai</strong> toh ye mode best hai!</li>
        </ul>
        <div className="mt-3 p-3 rounded-xl dark:bg-rose-950/30 bg-rose-50 border dark:border-rose-500/20 border-rose-200">
          <p className="text-sm dark:text-rose-300 text-rose-700 font-medium">
            ⚠️ Koi AI helper nahi hai — tumhara dimag hi tumhara weapon hai!
          </p>
        </div>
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
          className="py-5 rounded-2xl bg-gradient-to-r from-rose-600 to-pink-700 text-white font-black text-base flex flex-col items-center justify-center gap-2 shadow-xl shadow-rose-500/30 cursor-pointer"
        >
          <PlusCircle size={28} />
          <span>Party Room Banao</span>
          <span className="text-xs font-normal opacity-80">Tum host karoge</span>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={handleJoin}
          className="py-5 rounded-2xl border-2 border-rose-500 dark:bg-slate-900 bg-white text-rose-600 dark:text-rose-400 font-black text-base flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-all"
        >
          <KeyRound size={28} />
          <span>Room Mein Ghuso</span>
          <span className="text-xs font-normal opacity-70">Kisi ka code lo aur join karo</span>
        </motion.button>
      </motion.div>
    </div>
  );
};
