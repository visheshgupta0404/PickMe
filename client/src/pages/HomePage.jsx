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
  Gauge,
  Zap,
  BookOpen,
  ChevronRight,
  Activity,
  Award,
  PlusCircle,
  KeyRound,
  Radio,
  Sparkles
} from 'lucide-react';

export const HomePage = () => {
  const navigate = useNavigate();
  const { startGame, setRoomType } = useGame();

  const handleInstantSolo = async () => {
    setRoomType('SOLO');
    await startGame('SOLO', 'MEDIUM', 4);
    navigate('/chamber');
  };

  const GAME_MODES = [
    {
      id: 'AI_INFILTRATOR',
      name: 'AI Infiltrator Protocol',
      icon: Bot,
      tag: 'FLAGSHIP MODE',
      tagBg: 'bg-amber-500/20 text-amber-500 dark:text-amber-400 border-amber-500/40',
      desc: 'Blended room of humans and AI personas. One secret entity is disguised. Real-time ML Detective scores cadence and syntax.'
    },
    {
      id: 'SOLO',
      name: 'Solo Interrogation Cell',
      icon: User,
      tag: 'INSTANT PLAY',
      tagBg: 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-500/40',
      desc: 'Single player vs suspect bots with one disguised infiltrator. Zero matchmaking queue. Put your cross-examination skills to the test immediately.'
    },
    {
      id: 'ALL_HUMAN',
      name: 'All-Human Chamber',
      icon: Users,
      tag: 'PARTY DEDUCTION',
      tagBg: 'bg-rose-500/20 text-rose-600 dark:text-rose-400 border-rose-500/40',
      desc: 'Classic Mafia-style room with 4+ live agents. Machine classifier is disabled for pure human intuition and deceit.'
    }
  ];

  const FEATURES = [
    {
      icon: Gauge,
      title: 'Constraint Pressure (CSP)',
      desc: 'Timer shrinks by 5s every round while minimum word count demands grow (+1 word/round), forcing deceptive agents into consistency violations.'
    },
    {
      icon: Crosshair,
      title: 'Search-Tree Pruning',
      desc: 'Wrong accusations never kill innocents. Accused targets receive verified CLEARED badges, mathematically pruning the search space.'
    },
    {
      icon: Activity,
      title: 'Dual-AI Separation',
      desc: 'Generative Actor LLM creates flawed, persona-conditioned dialogue while the Trained Logistic Regression Detective classifies ML cadence.'
    }
  ];

  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center max-w-4xl mx-auto space-y-6 pt-6"
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full font-mono text-xs font-bold uppercase tracking-widest border dark:bg-game-panel dark:border-amber-500/40 dark:text-amber-400 bg-amber-50 border-amber-300 text-amber-700 shadow-sm">
          <Shield size={14} className="animate-pulse" />
          <span>DUAL-AI SOCIAL DEDUCTION & TURING TEST ENGINE</span>
        </div>

        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight dark:text-white text-slate-900 font-display leading-[1.1]">
          PICK THE HUMAN. <br className="hidden sm:block" />
          <span className="text-amber-500">TRUST NO ONE.</span>
        </h1>

        <p className="text-base sm:text-lg dark:text-slate-200 text-slate-700 max-w-2xl mx-auto leading-relaxed font-sans font-medium">
          Step into a high-stakes digital interrogation room. Cross-examine suspects under real-time machine-learning suspicion tracking and strike-based search pruning.
        </p>

        {/* Smash Karts / Multiplayer Action CTA Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          {/* 1. CREATE ROOM */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/create')}
            className="px-8 py-4 rounded-2xl font-display font-black text-sm tracking-wider uppercase flex items-center gap-2.5 shadow-tactical-gold cursor-pointer transition-all dark:bg-gradient-to-r dark:from-amber-500 dark:via-amber-400 dark:to-amber-500 dark:text-slate-950 bg-amber-600 hover:bg-amber-500 text-white"
          >
            <PlusCircle size={19} className="stroke-[2.5]" />
            <span>CREATE ROOM</span>
          </motion.button>

          {/* 2. JOIN ROOM */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/join')}
            className="px-7 py-4 rounded-2xl font-display font-black text-sm tracking-wider uppercase flex items-center gap-2.5 border-2 dark:border-amber-400/80 border-amber-500 dark:bg-game-panel bg-white text-amber-500 dark:text-amber-400 hover:bg-amber-500/10 transition-all cursor-pointer shadow-sm"
          >
            <KeyRound size={18} />
            <span>JOIN WITH CODE</span>
          </motion.button>

          {/* 3. INSTANT SOLO */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleInstantSolo}
            className="px-6 py-4 rounded-2xl font-mono text-xs font-bold border flex items-center gap-2 transition-all cursor-pointer dark:bg-slate-900 dark:border-emerald-500/40 text-emerald-500 hover:border-emerald-400 bg-emerald-50 border-emerald-300 shadow-sm"
          >
            <User size={16} />
            <span>SOLO CELL (INSTANT)</span>
          </motion.button>

          {/* 4. RULES & THEORY */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/rules')}
            className="px-6 py-4 rounded-2xl font-mono text-xs font-bold border flex items-center gap-2 transition-all cursor-pointer dark:bg-game-panel dark:border-slate-700 dark:text-slate-200 dark:hover:border-amber-500/40 bg-white border-slate-300 text-slate-700 hover:bg-slate-50 shadow-sm"
          >
            <BookOpen size={16} />
            <span>RULES & THEORY</span>
          </motion.button>
        </div>
      </motion.div>

      {/* Game Modes Showcase */}
      <div className="space-y-6">
        <div className="text-center max-w-xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-black font-display dark:text-white text-slate-900">
            One Engine. Three Ways to Play.
          </h2>
          <p className="text-xs sm:text-sm font-mono dark:text-slate-300 text-slate-600 mt-1 font-semibold">
            Controlled by a single room parameter toggle without separate game logic.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {GAME_MODES.map((mode) => {
            const Icon = mode.icon;
            return (
              <motion.div
                key={mode.id}
                whileHover={{ y: -4 }}
                className="tactical-panel rounded-2xl p-6 flex flex-col justify-between space-y-4 shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center dark:bg-game-dark dark:border dark:border-amber-500/30 dark:text-amber-400 bg-amber-50 border border-amber-200 text-amber-700">
                      <Icon size={22} />
                    </div>
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${mode.tagBg}`}>
                      {mode.tag}
                    </span>
                  </div>

                  <h3 className="font-display font-black text-lg dark:text-white text-slate-900 mb-2">
                    {mode.name}
                  </h3>
                  <p className="text-xs dark:text-slate-300 text-slate-600 leading-relaxed font-medium">
                    {mode.desc}
                  </p>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    onClick={() => {
                      setRoomType(mode.id);
                      navigate('/create');
                    }}
                    className="flex-1 py-2.5 rounded-xl font-mono text-xs font-bold border transition-colors flex items-center justify-center gap-1.5 cursor-pointer dark:bg-amber-500/15 dark:border-amber-500/40 dark:text-amber-400 dark:hover:bg-amber-500/25 bg-amber-50 border-amber-300 text-amber-700 hover:bg-amber-100"
                  >
                    <span>HOST ROOM</span>
                    <ChevronRight size={14} />
                  </button>
                  <button
                    onClick={() => navigate('/join')}
                    className="px-4 py-2.5 rounded-xl font-mono text-xs font-bold border transition-colors flex items-center justify-center dark:bg-game-surface dark:border-game-border dark:text-slate-300 dark:hover:bg-game-border bg-slate-100 border-slate-200 text-slate-800 hover:bg-slate-200 cursor-pointer"
                  >
                    <span>JOIN</span>
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Technical & Academic Features */}
      <div className="tactical-panel-gold rounded-3xl p-8 sm:p-12 space-y-8">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-amber-500 dark:text-amber-400">
            SEMESTER-5 ARTIFICIAL INTELLIGENCE CURRICULUM
          </span>
          <h2 className="text-2xl sm:text-4xl font-black font-display dark:text-white text-slate-900 mt-1">
            Built on Core AI & CS Principles
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {FEATURES.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div key={idx} className="space-y-3 dark:bg-game-dark/80 bg-slate-50/80 p-5 rounded-2xl border dark:border-game-border/80 border-slate-200">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center dark:bg-game-panel dark:text-amber-400 bg-amber-100 text-amber-700">
                  <Icon size={20} />
                </div>
                <h3 className="font-display font-bold text-base dark:text-white text-slate-900">
                  {feat.title}
                </h3>
                <p className="text-xs dark:text-slate-300 text-slate-600 leading-relaxed font-medium">
                  {feat.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
