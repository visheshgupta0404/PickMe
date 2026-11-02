import React, { startTransition } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { pickAccuracy } from '../utils/matchResults';
import { useDialogFocus } from '../hooks/useDialogFocus';
import { getAvatarById } from '../data/avatars';
import { Trophy, Skull, RefreshCw, Award, Target, Zap, BarChart3, ArrowRight, ShieldAlert, CheckCircle2 } from 'lucide-react';

export const EndGameModal = () => {
  const {
    gameStatus,
    resetGame,
    efficiencyScore,
    strikesRemaining,
    maxStrikes,
    lastAccusedSuspect,
    suspects,
    hiddenOneId,
    humanMessageCount, pickHistory
  } = useGame();
  const navigate = useNavigate();

  const dialogRef = useDialogFocus(['VICTORY', 'DEFEAT'].includes(gameStatus), () => {});

  if (gameStatus !== 'VICTORY' && gameStatus !== 'DEFEAT') return null;

  const isVictory = gameStatus === 'VICTORY';
  const hiddenSuspect = suspects.find(s => s.id === hiddenOneId) || lastAccusedSuspect;
  const avatar = hiddenSuspect ? getAvatarById(hiddenSuspect.avatarId) : null;

  const getInvestigatorRank = (score, victory) => {
    if (!victory) return { rank: 'New Detective', stars: '🎖️', desc: 'All Strikes Exhausted' };
    if (score >= 3500) return { rank: 'Grand Detective', stars: '⭐⭐⭐', desc: 'Master of AI Deduction' };
    if (score >= 2500) return { rank: 'Senior Investigator', stars: '⭐⭐', desc: 'Sharp Analytical Precision' };
    if (score >= 1500) return { rank: 'Field Detective', stars: '⭐', desc: 'Target Apprehended Under Pressure' };
    return { rank: 'Junior Investigator', stars: '🔍', desc: 'Close Call Apprehension' };
  };

  const rankInfo = getInvestigatorRank(efficiencyScore, isVictory);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md overflow-y-auto">
        <motion.div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="match-result-title" tabIndex={-1}
          initial={{ opacity: 0, scale: 0.88, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className={`rounded-3xl max-w-lg w-full p-6 sm:p-8 text-center space-y-5 border my-8 ${
            isVictory
              ? 'tactical-panel-gold border-amber-500 shadow-tactical-gold'
              : 'tactical-panel-crimson border-rose-500 shadow-tactical-crimson'
          }`}
        >
          {/* Status Badge Icon */}
          <div className="flex justify-center">
            <div
              className={`w-20 h-20 rounded-2xl flex items-center justify-center text-4xl shadow-lg border ${
                isVictory
                  ? 'bg-amber-500/20 border-amber-500 text-amber-500 shadow-tactical-gold'
                  : 'bg-rose-500/20 border-rose-500 text-rose-500 shadow-tactical-crimson'
              }`}
            >
              {isVictory ? <Trophy size={42} /> : <Skull size={42} />}
            </div>
          </div>

          <div>
            <div
              className={`text-[11px] font-mono uppercase tracking-widest font-extrabold mb-1 ${
                isVictory ? 'text-amber-500 dark:text-amber-400' : 'text-rose-500 dark:text-rose-400'
              }`}
            >
              {isVictory ? 'HIDDEN AI FOUND' : 'MATCH OVER'}
            </div>
            <h2 id="match-result-title" className="text-2xl sm:text-3xl font-black dark:text-white text-slate-900 font-display">
              {isVictory ? 'Your team wins!' : 'The AI won this time'}
            </h2>
            <p className="dark:text-slate-200 text-slate-700 text-xs sm:text-sm mt-2 max-w-sm mx-auto leading-relaxed font-semibold">
              {isVictory
                ? `You found and picked ${lastAccusedSuspect?.name || 'the suspect'} before the game ended.`
                : 'You ran out of strikes. The hidden AI is shown below.'}
            </p>
          </div>

          {/* Unmasked Suspect Card */}
          {hiddenSuspect && (
            <div className="dark:bg-slate-950/80 bg-slate-100 rounded-2xl p-4 border dark:border-slate-800 border-slate-300 flex items-center gap-3 text-left">
              <div className="w-14 h-14 rounded-xl flex items-center justify-center text-3xl dark:bg-slate-900 bg-white border dark:border-slate-700 border-slate-300 shadow-inner">
                {avatar?.emoji || '🤖'}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-amber-500">
                  {isVictory ? '✅ UNMASKED INFILTRATOR' : '🚨 ESCAPED HIDDEN BOT'}
                </div>
                <div className="font-extrabold text-base dark:text-white text-slate-900 font-display truncate">
                  {hiddenSuspect.name}
                </div>
                <div className="text-xs font-mono dark:text-slate-300 text-slate-600 truncate">
                  {hiddenSuspect.title} • {hiddenSuspect.personalityLabel || 'Hidden AI'}
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded font-black bg-rose-500/20 text-rose-400 border border-rose-500/40">
                  AI PLAYER
                </span>
              </div>
            </div>
          )}

          {/* Investigator Rank & Score Banner */}
          <div className="p-3 rounded-2xl dark:bg-slate-950 bg-slate-100 border dark:border-slate-800 border-slate-300 flex items-center justify-between px-4">
            <div className="text-left">
              <div className="text-[10px] font-mono dark:text-slate-400 text-slate-600 font-bold uppercase tracking-wider">
                Investigator Rank
              </div>
              <div className="text-sm sm:text-base font-extrabold dark:text-amber-400 text-amber-600 font-display flex items-center gap-1.5">
                <span>{rankInfo.stars}</span>
                <span>{rankInfo.rank}</span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-mono dark:text-slate-400 text-slate-600 font-bold uppercase tracking-wider">
                Efficiency
              </div>
              <div className="text-xl font-black text-amber-500 font-mono">
                {efficiencyScore} PTS
              </div>
            </div>
          </div>

          {/* Efficiency Breakdown Metrics */}
          <div className="grid grid-cols-3 gap-2.5 dark:bg-slate-950 bg-slate-100 rounded-2xl p-3 border dark:border-slate-800 border-slate-300">
            <div className="p-1.5 text-center">
              <div className="text-[10px] dark:text-slate-400 text-slate-600 font-mono mb-0.5 flex items-center justify-center gap-1 uppercase font-bold">
                <Award size={12} className="text-amber-500" />
                Strikes
              </div>
              <div className="text-lg font-black dark:text-slate-100 text-slate-900 font-mono">
                {strikesRemaining}/{maxStrikes}
              </div>
            </div>

            <div className="p-1.5 text-center border-x dark:border-slate-800 border-slate-300">
              <div className="text-[10px] dark:text-slate-400 text-slate-600 font-mono mb-0.5 flex items-center justify-center gap-1 uppercase font-bold">
                <Target size={12} className="text-emerald-500" />
                Exchanges
              </div>
              <div className="text-lg font-black text-emerald-500 font-mono">{humanMessageCount}</div>
            </div>

            <div className="p-1.5 text-center">
              <div className="text-[10px] dark:text-slate-400 text-slate-600 font-mono mb-0.5 flex items-center justify-center gap-1 uppercase font-bold">
                <Zap size={12} className="text-amber-500" />
                Accuracy
              </div>
              <div className="text-lg font-black text-amber-500 font-mono">
                {pickAccuracy(pickHistory || []) === null ? '—' : `${pickAccuracy(pickHistory)}%`}
              </div>
            </div>
          </div>

          {/* Dual Action Buttons */}
          <div className="space-y-2.5 pt-1">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate('/debrief')}
              className="w-full py-3.5 rounded-xl font-display font-bold text-sm tracking-wider uppercase flex items-center justify-center gap-2 shadow-tactical-gold cursor-pointer dark:bg-amber-500 dark:text-slate-950 bg-amber-600 text-white"
            >
              <BarChart3 size={16} />
              <span>VIEW MATCH RESULTS</span>
              <ArrowRight size={15} />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                startTransition(() => { resetGame(); navigate('/create'); });
              }}
              className="w-full py-3 rounded-xl font-mono font-bold text-xs tracking-wider uppercase flex items-center justify-center gap-2 border transition-all cursor-pointer dark:bg-slate-900 dark:border-slate-700 dark:text-slate-300 hover:border-amber-500 bg-white border-slate-300 text-slate-700"
            >
              <RefreshCw size={14} />
              <span>CREATE ANOTHER ROOM</span>
            </motion.button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
