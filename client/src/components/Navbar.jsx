import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useGame } from '../context/GameContext';
import { Sun, Moon, Shield, Radio, BookOpen, User, Play, Award, Terminal, PlusCircle, KeyRound, Users, Volume2, VolumeX, Gamepad2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { sounds } from '../utils/soundEffects';

export const Navbar = () => {
  const { theme, toggleTheme, isDark } = useTheme();
  const { gameStatus, roomId, isSocketConnected } = useGame();
  const [isMuted, setIsMuted] = useState(() => sounds.getMuted());
  const navigate = useNavigate();

  const isGameActive = gameStatus === 'IN_PROGRESS';

  const handleToggleSound = () => {
    const muted = sounds.toggleMute();
    setIsMuted(muted);
    if (!muted) sounds.playClick();
  };

  return (
    <nav className="sticky top-0 z-40 w-full border-b transition-colors duration-200 backdrop-blur-md dark:bg-game-dark/95 dark:border-slate-800 bg-white/95 border-slate-200">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Left: Brand / Logo */}
        <div className="flex items-center gap-6">
          <NavLink to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center transition-all shadow-sm dark:bg-game-panel dark:border dark:border-amber-500/40 dark:text-amber-400 bg-amber-50 border border-amber-300 text-amber-600">
              <Shield size={18} className="transition-transform group-hover:scale-110" />
            </div>
            <div className="flex flex-col">
              <span className="font-display font-black text-lg tracking-tight dark:text-white text-slate-900 leading-none">
                PICK<span className="text-amber-500">ME</span>
              </span>
              <span className="text-[9px] font-mono tracking-widest uppercase dark:text-slate-300 text-slate-600 font-bold mt-0.5">
                INTERROGATION ENGINE
              </span>
            </div>
          </NavLink>

          {/* Center Links (Desktop) */}
          <div className="hidden md:flex items-center gap-1 font-mono text-xs">
            <NavLink
              to="/"
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-lg transition-all ${
                  isActive
                    ? 'dark:bg-game-panel dark:text-amber-400 dark:border dark:border-amber-500/40 bg-slate-100 text-amber-700 font-black'
                    : 'dark:text-slate-200 dark:hover:text-white text-slate-700 hover:text-slate-900 font-bold'
                }`
              }
            >
              Home
            </NavLink>

            <NavLink
              to="/play"
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                  isActive
                    ? 'dark:bg-game-panel dark:text-amber-400 dark:border dark:border-amber-500/40 bg-slate-100 text-amber-700 font-black'
                    : 'dark:text-slate-200 dark:hover:text-white text-slate-700 hover:text-slate-900 font-bold'
                }`
              }
            >
              <Gamepad2 size={13} />
              <span>Game Modes</span>
            </NavLink>

            <NavLink
              to="/create"
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                  isActive
                    ? 'dark:bg-game-panel dark:text-amber-400 dark:border dark:border-amber-500/40 bg-slate-100 text-amber-700 font-black'
                    : 'dark:text-slate-200 dark:hover:text-white text-slate-700 hover:text-slate-900 font-bold'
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
                    : 'dark:text-slate-200 dark:hover:text-white text-slate-700 hover:text-slate-900 font-bold'
                }`
              }
            >
              <KeyRound size={13} />
              <span>Join Room</span>
            </NavLink>

            <NavLink
              to="/lobby"
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                  isActive
                    ? 'dark:bg-game-panel dark:text-amber-400 dark:border dark:border-amber-500/40 bg-slate-100 text-amber-700 font-black'
                    : 'dark:text-slate-200 dark:hover:text-white text-slate-700 hover:text-slate-900 font-bold'
                }`
              }
            >
              <Users size={13} />
              <span>Lobby</span>
            </NavLink>

            <NavLink
              to="/chamber"
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                  isActive
                    ? 'dark:bg-game-panel dark:text-amber-400 dark:border dark:border-amber-500/40 bg-slate-100 text-amber-700 font-black'
                    : 'dark:text-slate-200 dark:hover:text-white text-slate-700 hover:text-slate-900 font-bold'
                }`
              }
            >
              <span>Chamber</span>
              {isGameActive && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              )}
            </NavLink>

            <NavLink
              to="/rules"
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-lg transition-all ${
                  isActive
                    ? 'dark:bg-game-panel dark:text-amber-400 dark:border dark:border-amber-500/40 bg-slate-100 text-amber-700 font-black'
                    : 'dark:text-slate-200 dark:hover:text-white text-slate-700 hover:text-slate-900 font-bold'
                }`
              }
            >
              Rules
            </NavLink>

            <NavLink
              to="/debrief"
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-lg transition-all ${
                  isActive
                    ? 'dark:bg-game-panel dark:text-amber-400 dark:border dark:border-amber-500/40 bg-slate-100 text-amber-700 font-black'
                    : 'dark:text-slate-200 dark:hover:text-white text-slate-700 hover:text-slate-900 font-bold'
                }`
              }
            >
              Debrief
            </NavLink>
          </div>
        </div>

        {/* Right: Audio Toggle, Theme Toggle & Fast Play Button */}
        <div className="flex items-center gap-2.5">
          {/* Real-time Connection Badge */}
          <div className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[10px] font-mono font-black border transition-all ${
            isSocketConnected
              ? 'dark:bg-emerald-500/10 dark:border-emerald-500/40 dark:text-emerald-300 bg-emerald-50 border-emerald-300 text-emerald-700'
              : 'dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400 bg-slate-100 border-slate-300 text-slate-500'
          }`}>
            <span className={`w-1.5 h-1.5 rounded-full ${isSocketConnected ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
            <span>{isSocketConnected ? 'LIVE' : 'LOCAL'}</span>
          </div>

          {/* Sound FX Toggle */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleToggleSound}
            className="p-2 rounded-xl border transition-all flex items-center gap-1 text-xs font-mono dark:bg-game-panel dark:border-slate-700 dark:text-slate-300 bg-slate-100 border-slate-300 text-slate-700 hover:border-amber-400 cursor-pointer shadow-sm"
            title={isMuted ? 'Unmute Sound Effects' : 'Mute Sound Effects'}
          >
            {isMuted ? <VolumeX size={16} className="text-rose-500" /> : <Volume2 size={16} className="text-amber-500" />}
          </motion.button>

          {/* Dark / Light Mode Switch */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={toggleTheme}
            className="p-2 rounded-xl border transition-all flex items-center gap-1.5 text-xs font-mono dark:bg-game-panel dark:border-slate-700 dark:text-amber-400 bg-slate-100 border-slate-300 text-slate-700 hover:border-amber-400 cursor-pointer shadow-sm"
            title={`Switch to ${isDark ? 'Light' : 'Dark'} Mode`}
          >
            {isDark ? <Sun size={16} className="text-amber-400" /> : <Moon size={16} className="text-slate-700" />}
            <span className="hidden sm:inline font-bold">
              {isDark ? 'LIGHT MODE' : 'DARK MODE'}
            </span>
          </motion.button>

          {/* Quick Play CTA */}
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => navigate('/play')}
            className="px-4 py-2 rounded-xl text-xs font-mono font-black flex items-center gap-1.5 transition-all shadow-sm cursor-pointer dark:bg-amber-500 dark:hover:bg-amber-400 dark:text-slate-950 bg-amber-600 hover:bg-amber-500 text-white"
          >
            <Play size={13} className="fill-current" />
            <span>PLAY NOW</span>
          </motion.button>
        </div>
      </div>
    </nav>
  );
};
