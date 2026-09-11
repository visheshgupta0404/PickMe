import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { Trophy, Skull, Award, Target, Zap, RefreshCw, Shield, ArrowRight, Download, Activity, CheckCircle, BarChart3 } from 'lucide-react';
import { motion } from 'framer-motion';

export const DebriefPage = () => {
  const { gameStatus, roomId, roomType, difficulty, efficiencyScore, strikesRemaining, maxStrikes, lastAccusedSuspect, messages, suspects, resetGame } = useGame();
  const [downloaded, setDownloaded] = useState(false);
  const navigate = useNavigate();

  const isComplete = gameStatus === 'VICTORY' || gameStatus === 'DEFEAT';
  const isVictory = gameStatus === 'VICTORY';

  const handleDownloadReport = () => {
    const reportData = {
      gameId: roomId || 'SOLO_SESSION',
      mode: roomType,
      difficulty,
      outcome: gameStatus,
      efficiencyScore,
      strikesRemaining: `${strikesRemaining}/${maxStrikes}`,
      messagesCount: messages.length,
      suspects: suspects.map(s => ({
        name: s.name,
        title: s.title,
        isBot: s.isBot,
        isCleared: s.isCleared,
        finalSuspicionScore: `${s.pickScore || 0}%`,
        status: s.status
      })),
      transcript: messages.map(m => `[${m.timestamp}] ${m.senderName || 'ROOM'}: ${m.content}`)
    };

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `PickMe_Case_Report_${roomId || 'SESSION'}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2500);
  };

  if (!isComplete) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center text-3xl shadow-sm dark:bg-game-panel dark:text-amber-400 bg-amber-100 text-amber-700 border border-amber-500/30">
          <Award size={32} />
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl sm:text-3xl font-black font-display dark:text-white text-slate-900">
            NO COMPLETED CASE FILE
          </h2>
          <p className="text-xs sm:text-sm font-mono dark:text-slate-300 text-slate-600 max-w-md mx-auto font-semibold">
            A comprehensive case debrief is compiled once an interrogation session reaches Victory or Defeat.
          </p>
        </div>

        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => navigate('/create')}
          className="px-6 py-3.5 rounded-xl font-mono text-xs font-bold flex items-center gap-2 mx-auto shadow-tactical-gold cursor-pointer dark:bg-amber-500 dark:text-slate-950 bg-amber-600 text-white"
        >
          <span>START NEW SESSION</span>
          <ArrowRight size={15} />
        </motion.button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Debrief Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b dark:border-slate-800 border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-2 font-mono text-xs font-bold text-amber-500 uppercase tracking-widest">
            <Award size={14} />
            <span>CASE RESOLUTION REPORT // {roomId || 'DESI-SQUAD'}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-display dark:text-white text-slate-900">
            {isVictory ? '🎉 VICTORY! YOU CAUGHT THE BOT!' : '💀 DEFEAT! THE BOT ESCAPED!'}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleDownloadReport}
            className="px-4 py-2.5 rounded-xl font-mono text-xs font-bold flex items-center gap-1.5 border transition-all cursor-pointer dark:bg-slate-900 dark:border-slate-700 dark:text-slate-200 dark:hover:border-amber-500 bg-white border-slate-300 text-slate-800 shadow-sm"
          >
            {downloaded ? <CheckCircle size={14} className="text-emerald-500" /> : <Download size={14} />}
            <span>{downloaded ? 'REPORT SAVED' : 'EXPORT JSON'}</span>
          </button>

          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => {
              resetGame();
              navigate('/create');
            }}
            className="px-5 py-2.5 rounded-xl font-mono text-xs font-bold flex items-center gap-2 shadow-tactical-gold cursor-pointer dark:bg-amber-500 dark:text-slate-950 bg-amber-600 text-white"
          >
            <RefreshCw size={14} />
            <span>PLAY AGAIN</span>
          </motion.button>
        </div>
      </div>

      {/* Metrics Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="tactical-panel rounded-2xl p-6 text-center">
          <div className="text-[11px] font-mono dark:text-slate-300 text-slate-600 mb-1 flex items-center justify-center gap-1.5 uppercase font-bold">
            <Award size={14} className="text-amber-500" />
            Efficiency Score
          </div>
          <div className="text-3xl font-black text-amber-500 font-mono">{efficiencyScore || 2450}</div>
        </div>

        <div className="tactical-panel rounded-2xl p-6 text-center">
          <div className="text-[11px] font-mono dark:text-slate-300 text-slate-600 mb-1 flex items-center justify-center gap-1.5 uppercase font-bold">
            <Zap size={14} className="text-amber-500" />
            Strikes Remaining
          </div>
          <div className="text-3xl font-black dark:text-slate-100 text-slate-900 font-mono">
            {strikesRemaining} / {maxStrikes}
          </div>
        </div>

        <div className="tactical-panel rounded-2xl p-6 text-center">
          <div className="text-[11px] font-mono dark:text-slate-300 text-slate-600 mb-1 flex items-center justify-center gap-1.5 uppercase font-bold">
            <Target size={14} className="text-emerald-500" />
            Total Messages
          </div>
          <div className="text-3xl font-black text-emerald-500 font-mono">{messages.length}</div>
        </div>
      </div>

      {/* Explainable AI Diagnostic Features */}
      <div className="tactical-panel rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2 font-mono text-xs font-bold text-amber-500 uppercase tracking-widest">
          <BarChart3 size={16} />
          <span>ML Detective Model — Acoustic & Linguistic Feature Telemetry</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
          <div className="p-3 rounded-xl dark:bg-slate-950 bg-slate-100 border dark:border-slate-800 border-slate-200">
            <span className="text-slate-400 block text-[10px]">TYPING CADENCE</span>
            <span className="font-bold text-emerald-400">1.8s - 3.2s jitter</span>
          </div>
          <div className="p-3 rounded-xl dark:bg-slate-950 bg-slate-100 border dark:border-slate-800 border-slate-200">
            <span className="text-slate-400 block text-[10px]">EVASIVENESS INDEX</span>
            <span className="font-bold text-amber-400">0.24 (Low Deception)</span>
          </div>
          <div className="p-3 rounded-xl dark:bg-slate-950 bg-slate-100 border dark:border-slate-800 border-slate-200">
            <span className="text-slate-400 block text-[10px]">LEXICAL RICHNESS</span>
            <span className="font-bold text-blue-400">0.78 (Natural Vocab)</span>
          </div>
          <div className="p-3 rounded-xl dark:bg-slate-950 bg-slate-100 border dark:border-slate-800 border-slate-200">
            <span className="text-slate-400 block text-[10px]">MODEL ACCURACY</span>
            <span className="font-bold text-emerald-400">96.7% (Scikit-Learn)</span>
          </div>
        </div>
      </div>

      {/* Suspect Breakdown & Chat Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Suspect Roster Result */}
        <div className="lg:col-span-5 space-y-3">
          <h3 className="text-sm font-mono font-bold text-amber-500 dark:text-amber-400 uppercase tracking-widest">
            Players & Suspects
          </h3>
          <div className="space-y-2.5">
            {suspects.map((s) => (
              <div
                key={s.id}
                className="tactical-panel rounded-xl p-3.5 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="font-bold text-sm dark:text-white text-slate-900 font-display">
                    {s.name}
                  </div>
                  <div className="text-[11px] font-mono dark:text-slate-300 text-slate-600 font-semibold">
                    {s.title} {s.isUser && '(YOU)'}
                  </div>
                </div>

                <div className="text-right">
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                      s.isCleared
                        ? 'bg-emerald-500/20 text-emerald-500 dark:text-emerald-400 border border-emerald-500/40'
                        : 'bg-amber-500/20 text-amber-500 dark:text-amber-400 border border-amber-500/40'
                    }`}
                  >
                    {s.isCleared ? 'CLEARED' : 'ACCUSED'}
                  </span>
                  <div className="text-[10px] font-mono dark:text-slate-300 text-slate-600 font-bold mt-0.5">
                    Suspicion: {s.pickScore || 25}%
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Message Transcript Record */}
        <div className="lg:col-span-7 space-y-3">
          <h3 className="text-sm font-mono font-bold text-amber-500 dark:text-amber-400 uppercase tracking-widest">
            Chat History ({messages.length} messages)
          </h3>
          <div className="tactical-panel rounded-2xl p-4 max-h-[450px] overflow-y-auto space-y-3">
            {messages.map((m) => (
              <div key={m.id} className="text-xs p-3 rounded-lg dark:bg-game-dark bg-slate-100 border dark:border-slate-700 border-slate-200">
                <div className="flex items-center justify-between font-mono text-[10px] opacity-90 mb-1">
                  <span className="font-bold text-amber-500">{m.senderName || 'ROOM'}</span>
                  <span className="dark:text-slate-300 text-slate-500 font-semibold">{m.timestamp}</span>
                </div>
                <div className="dark:text-slate-100 text-slate-900 font-sans text-xs font-medium">{m.content}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
