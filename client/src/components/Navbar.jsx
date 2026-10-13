import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useGame } from '../context/GameContext';
import { Sun, Moon, Shield, BookOpen, PlusCircle, KeyRound, Volume2, VolumeX, Radio } from 'lucide-react';
import { motion } from 'framer-motion';
import { sounds } from '../utils/soundEffects';

export const Navbar = () => {
  const { toggleTheme, isDark } = useTheme();
  const { gameStatus, isAudioMuted: isMuted, toggleAudio } = useGame();
  const navigate = useNavigate();

  const isGameActive = gameStatus === 'IN_PROGRESS';

  const handleToggleSound = () => {
    const wasMuted = isMuted;
    toggleAudio();
    if (wasMuted) sounds.playClick();
  };

  return (
    <nav className="sticky top-0 z-40 w-full border-b transition-colors duration-200 backdrop-blur-md dark:bg-game-dark/95 dark:border-slate-800 bg-white/95 border-slate-200">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Left: Brand / Logo */}
        <div className="flex items-center gap-8">
          <NavLink to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center transition-all shadow-sm dark:bg-game-panel dark:border dark:border-amber-500/40 dark:text-amber-400 bg-amber-50 border border-amber-300 text-amber-600">
              <Shield size={18} className="transition-transform group-hover:scale-110" />
            </div>
            <div className="flex flex-col">
              <span className="font-display font-black text-lg tracking-tight dark:text-white text-slate-900 leading-none">
                PICK<span className="text-amber-500">ME</span>
              </span>
              <span className="text-[9px] font-mono tracking-widest uppercase dark:text-slate-300 text-slate-600 font-bold mt-0.5">
                TACTICAL SOCIAL DEDUCTION
              </span>
            </div>
          </NavLink>

          {/* Clean Navigation Links */}
          <div className="hidden md:flex items-center gap-1.5 font-mono text-xs">
            <NavLink
              to="/"
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-lg transition-all ${
                  isActive
                    ? 'dark:bg-game-panel dark:text-amber-400 dark:border dark:border-amber-500/40 bg-slate-100 text-amber-700 font-black'
                    : 'dark:text-slate-300 dark:hover:text-white text-slate-700 hover:text-slate-900 font-bold'
                }`
              }
            >
              Home
            </NavLink>

            <NavLink
              to="/create"
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                  isActive
                    ? 'dark:bg-game-panel dark:text-amber-400 dark:border dark:border-amber-500/40 bg-slate-100 text-amber-700 font-black'
                    : 'dark:text-slate-300 dark:hover:text-white text-slate-700 hover:text-slate-900 font-bold'
                }`
              }
            >
              <PlusCircle size={13} />
              <span>Create Room</span>
            </NavLink>

            <NavLink
              to="/join"
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                  isActive
                    ? 'dark:bg-game-panel dark:text-amber-400 dark:border dark:border-amber-500/40 bg-slate-100 text-amber-700 font-black'
                    : 'dark:text-slate-300 dark:hover:text-white text-slate-700 hover:text-slate-900 font-bold'
                }`
              }
            >
              <KeyRound size={13} />
              <span>Join Room</span>
            </NavLink>

            <NavLink
              to="/rules"
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                  isActive
                    ? 'dark:bg-game-panel dark:text-amber-400 dark:border dark:border-amber-500/40 bg-slate-100 text-amber-700 font-black'
                    : 'dark:text-slate-300 dark:hover:text-white text-slate-700 hover:text-slate-900 font-bold'
                }`
              }
            >
              <BookOpen size={13} />
              <span>How to Play</span>
            </NavLink>

            {/* If user is inside an active match and navigates away, show a Return button */}
            {isGameActive && (
              <NavLink
                to="/chamber"
                className="px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 bg-rose-500/20 text-rose-400 border border-rose-500/40 font-black animate-pulse"
              >
                <Radio size={12} className="text-rose-400" />
                <span>Return to Match</span>
              </NavLink>
            )}
          </div>
        </div>

        {/* Right: Audio Toggle & Theme Toggle */}
        <div className="flex items-center gap-2.5">
          {/* Sound FX Toggle */}
          <motion.button
            type="button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleToggleSound}
            className="p-2 rounded-xl border transition-all flex items-center gap-1 text-xs font-mono dark:bg-game-panel dark:border-slate-700 dark:text-slate-300 bg-slate-100 border-slate-300 text-slate-700 hover:border-amber-400 cursor-pointer shadow-sm"
            title={isMuted ? 'Unmute all audio' : 'Mute all audio'}
            aria-label={isMuted ? 'Unmute all audio' : 'Mute all audio'}
            aria-pressed={isMuted}
          >
            {isMuted ? <VolumeX size={16} className="text-rose-500" /> : <Volume2 size={16} className="text-amber-500" />}
          </motion.button>

          {/* Dark / Light Mode Switch */}
          <motion.button
            type="button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={toggleTheme}
            className="p-2 rounded-xl border transition-all flex items-center gap-1.5 text-xs font-mono dark:bg-game-panel dark:border-slate-700 dark:text-amber-400 bg-slate-100 border-slate-300 text-slate-700 hover:border-amber-400 cursor-pointer shadow-sm"
            title={`Switch to ${isDark ? 'Light' : 'Dark'} Mode`}
          >
            {isDark ? <Sun size={16} className="text-amber-400" /> : <Moon size={16} className="text-slate-700" />}
            <span className="hidden sm:inline font-bold">
              {isDark ? 'LIGHT' : 'DARK'}
            </span>
          </motion.button>

          {/* Quick Create CTA */}
          <motion.button
            type="button"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => navigate('/create')}
            className="px-4 py-2 rounded-xl text-xs font-mono font-black flex items-center gap-1.5 transition-all shadow-sm cursor-pointer dark:bg-amber-500 dark:hover:bg-amber-400 dark:text-slate-950 bg-amber-600 hover:bg-amber-500 text-white"
          >
            <PlusCircle size={14} />
            <span>HOST GAME</span>
          </motion.button>
        </div>
      </div>
    </nav>
  );
};
