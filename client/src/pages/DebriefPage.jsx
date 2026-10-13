import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { getAvatarById } from '../data/avatars';
import {
  Trophy,
  Skull,
  Award,
  Target,
  Zap,
  RefreshCw,
  Shield,
  ArrowRight,
  Download,
  Activity,
  CheckCircle,
  CheckCircle2,
  BarChart3,
  Filter,
  Clock,
  TrendingUp,
  GitFork,
  ChevronRight,
  Layers,
  Search,
  BookOpen,
  Cpu,
  Bot
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const DebriefPage = () => {
  const {
    gameStatus,
    roomId,
    roomType,
    difficulty,
    efficiencyScore,
    humanMessageCount,
    elapsedSeconds,
    strikesRemaining,
    maxStrikes,
    lastAccusedSuspect,
    hiddenOneId,
    messages,
    suspects,
    pickHistory,
    resetGame
  } = useGame();

  const [downloaded, setDownloaded] = useState(false);
  const [selectedSuspectFilter, setSelectedSuspectFilter] = useState('ALL');
  const [selectedTimelinePoint, setSelectedTimelinePoint] = useState(null);
  const [activeTab, setActiveTab] = useState('TIMELINE'); // 'TIMELINE' | 'PRUNING' | 'TELEMETRY' | 'AI_THEORY'
  const navigate = useNavigate();

  const isComplete = gameStatus === 'VICTORY' || gameStatus === 'DEFEAT';
  const isVictory = gameStatus === 'VICTORY';

  // Calculate Investigator Rank
  const getInvestigatorRank = (score, victory) => {
    if (!victory) {
      return {
        rank: 'Rookie Operative',
        stars: '🎖️',
        desc: 'Investigation compromised — strikes exhausted before target isolation.'
      };
    }
    if (score >= 3500) {
      return {
        rank: 'Grand Detective',
        stars: '⭐⭐⭐',
        desc: 'Master of AI deduction! Solved rapidly with minimal strikes spent.'
      };
    }
    if (score >= 2500) {
      return {
        rank: 'Senior Investigator',
        stars: '⭐⭐',
        desc: 'Sharp analytical precision. Dissected linguistic deception effectively.'
      };
    }
    if (score >= 1500) {
      return {
        rank: 'Field Detective',
        stars: '⭐',
        desc: 'Target apprehended under pressure. Solid search-space navigation.'
      };
    }
    return {
      rank: 'Junior Investigator',
      stars: '🔍',
      desc: 'Close call apprehension with high conversation overhead.'
    };
  };

  const rank = getInvestigatorRank(efficiencyScore, isVictory);

  // Extract statements that have suspicion scores
  const evaluatedMessages = useMemo(() => {
    return messages
      .filter(m => !m.isSystem && (m.pickScore !== undefined || m.content))
      .map((m, idx) => ({
        ...m,
        seqIndex: idx + 1,
        score: m.pickScore !== undefined ? m.pickScore : 25
      }));
  }, [messages]);

  // Filtered statements for the timeline
  const filteredMessages = useMemo(() => {
    if (selectedSuspectFilter === 'ALL') return evaluatedMessages;
    return evaluatedMessages.filter(m => m.senderId === selectedSuspectFilter);
  }, [evaluatedMessages, selectedSuspectFilter]);

  // Suspect stats calculation
  const suspectMetrics = useMemo(() => {
    return suspects.map(s => {
      const suspectMsgs = evaluatedMessages.filter(m => m.senderId === s.id);
      const avgScore = suspectMsgs.length > 0
        ? Math.round(suspectMsgs.reduce((acc, curr) => acc + (curr.score || 0), 0) / suspectMsgs.length)
        : (s.pickScore || 20);
      const maxScore = suspectMsgs.length > 0
        ? Math.max(...suspectMsgs.map(m => m.score || 0))
        : (s.pickScore || 20);
      return {
        ...s,
        messageCount: suspectMsgs.length,
        avgScore,
        maxScore
      };
    });
  }, [suspects, evaluatedMessages]);

  const handleDownloadReport = () => {
    const reportData = {
      gameId: roomId || 'SOLO_SESSION',
      mode: roomType,
      difficulty,
      outcome: gameStatus,
      investigatorRank: rank.rank,
      efficiencyScore,
      strikesRemaining: `${strikesRemaining}/${maxStrikes}`,
      messagesCount: messages.length,
      humanMessageCount,
      elapsedSeconds,
      searchSpacePruning: pickHistory,
      suspects: suspectMetrics.map(s => ({
        name: s.name,
        title: s.title,
        isBot: s.isBot,
        isTheHiddenOne: s.id === hiddenOneId,
        isCleared: s.isCleared,
        finalSuspicionScore: `${s.pickScore || 0}%`,
        avgSuspicionScore: `${s.avgScore}%`,
        maxSuspicionScore: `${s.maxScore}%`,
        statementCount: s.messageCount
      })),
      transcript: evaluatedMessages.map(m => ({
        sequence: m.seqIndex,
        sender: m.senderName,
        content: m.content,
        responseTime: `${m.responseTimeSec}s`,
        mlSuspicionScore: `${m.score}%`,
        flagReasons: m.flagReasons || [],
        features: m.features || null
      }))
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
            A comprehensive case debrief & ML timeline is compiled once an interrogation session reaches Victory or Defeat.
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

  const hiddenSuspect = suspects.find(s => s.id === hiddenOneId) || lastAccusedSuspect;
  const hiddenAvatar = hiddenSuspect ? getAvatarById(hiddenSuspect.avatarId) : null;

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Debrief Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b dark:border-slate-800 border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-2 font-mono text-xs font-bold text-amber-500 uppercase tracking-widest">
            <Award size={14} />
            <span>CASE RESOLUTION DEBRIEF // {roomId || 'DESI-SQUAD'}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-display dark:text-white text-slate-900 flex items-center gap-2.5">
            <span>{isVictory ? '🎉 TACTICAL VICTORY' : '💀 INVESTIGATION COMPROMISED'}</span>
          </h1>
          <p className="text-xs sm:text-sm font-mono dark:text-slate-300 text-slate-600 mt-1">
            {isVictory
              ? `Target Infiltrator unmasked with ${strikesRemaining} strikes in reserve.`
              : 'All investigative strikes depleted. Target successfully evaded unmasking.'}
          </p>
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

      {/* Top Banner: Rank & Unmasked Target */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Investigator Rank Card */}
        <div className="md:col-span-6 tactical-panel rounded-2xl p-5 border dark:border-slate-800 border-slate-300 flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl dark:bg-slate-900 bg-amber-100 border dark:border-amber-500/30 border-amber-300 shadow-inner">
            {rank.stars.split('')[0] || '⭐'}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[10px] font-mono uppercase tracking-wider text-amber-500 font-extrabold flex items-center gap-1">
              <span>OFFICIAL INVESTIGATOR RATING</span>
            </div>
            <div className="text-xl sm:text-2xl font-black font-display dark:text-white text-slate-900 flex items-center gap-2">
              <span>{rank.rank}</span>
              <span className="text-sm font-mono text-amber-500">{rank.stars}</span>
            </div>
            <div className="text-xs font-mono dark:text-slate-300 text-slate-600 mt-0.5">
              {rank.desc}
            </div>
          </div>
        </div>

        {/* Unmasked Hidden One Card */}
        <div className="md:col-span-6 tactical-panel rounded-2xl p-5 border dark:border-slate-800 border-slate-300 flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl dark:bg-slate-900 bg-rose-100 border dark:border-rose-500/30 border-rose-300 shadow-inner">
            {hiddenAvatar?.emoji || '🤖'}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[10px] font-mono uppercase tracking-wider text-rose-500 font-extrabold">
              {isVictory ? '🎯 UNMASKED SECRET INFILTRATOR' : '🚨 ESCAPED HIDDEN AGENT'}
            </div>
            <div className="text-xl font-black font-display dark:text-white text-slate-900 truncate">
              {hiddenSuspect?.name || 'Unknown Suspect'}
            </div>
            <div className="text-xs font-mono dark:text-slate-300 text-slate-600 truncate">
              {hiddenSuspect?.title} • {hiddenSuspect?.personalityLabel || 'Synthesized Bot'}
            </div>
          </div>
          <div>
            <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-400 border border-rose-500/40">
              BOT
            </span>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="tactical-panel rounded-2xl p-4 text-center">
          <div className="text-[10px] font-mono dark:text-slate-400 text-slate-600 mb-1 flex items-center justify-center gap-1 uppercase font-bold">
            <Award size={13} className="text-amber-500" />
            Efficiency Score
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-500 font-mono">
            {efficiencyScore}
          </div>
          <div className="text-[10px] font-mono dark:text-slate-400 text-slate-500 mt-0.5">
            Base - Messages - Time + Strikes
          </div>
        </div>

        <div className="tactical-panel rounded-2xl p-4 text-center">
          <div className="text-[10px] font-mono dark:text-slate-400 text-slate-600 mb-1 flex items-center justify-center gap-1 uppercase font-bold">
            <Zap size={13} className="text-amber-500" />
            Strikes Saved
          </div>
          <div className="text-2xl sm:text-3xl font-black dark:text-slate-100 text-slate-900 font-mono">
            {strikesRemaining} / {maxStrikes}
          </div>
          <div className="text-[10px] font-mono dark:text-slate-400 text-slate-500 mt-0.5">
            +{strikesRemaining * 250} bonus pts
          </div>
        </div>

        <div className="tactical-panel rounded-2xl p-4 text-center">
          <div className="text-[10px] font-mono dark:text-slate-400 text-slate-600 mb-1 flex items-center justify-center gap-1 uppercase font-bold">
            <Target size={13} className="text-emerald-500" />
            Human Messages
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-500 font-mono">
            {humanMessageCount}
          </div>
          <div className="text-[10px] font-mono dark:text-slate-400 text-slate-500 mt-0.5">
            -{humanMessageCount * 10} message pts · -{elapsedSeconds * 2} time pts
          </div>
        </div>

        <div className="tactical-panel rounded-2xl p-4 text-center">
          <div className="text-[10px] font-mono dark:text-slate-400 text-slate-600 mb-1 flex items-center justify-center gap-1 uppercase font-bold">
            <GitFork size={13} className="text-blue-500" />
            Search Pruning
          </div>
          <div className="text-2xl sm:text-3xl font-black text-blue-500 font-mono">
            {suspects.filter(s => s.isCleared).length} Cleared
          </div>
          <div className="text-[10px] font-mono dark:text-slate-400 text-slate-500 mt-0.5">
            Candidate elimination
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b dark:border-slate-800 border-slate-200 pb-1">
        <button
          type="button"
          onClick={() => setActiveTab('TIMELINE')}
          className={`px-4 py-2.5 rounded-xl font-mono text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'TIMELINE'
              ? 'dark:bg-amber-500/20 text-amber-500 dark:border dark:border-amber-500/40 bg-amber-100'
              : 'dark:text-slate-400 text-slate-600 hover:dark:text-slate-200'
          }`}
        >
          <TrendingUp size={15} />
          <span>ML SUSPICION TIMELINE</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('PRUNING')}
          className={`px-4 py-2.5 rounded-xl font-mono text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'PRUNING'
              ? 'dark:bg-amber-500/20 text-amber-500 dark:border dark:border-amber-500/40 bg-amber-100'
              : 'dark:text-slate-400 text-slate-600 hover:dark:text-slate-200'
          }`}
        >
          <GitFork size={15} />
          <span>SEARCH SPACE PRUNING</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('TELEMETRY')}
          className={`px-4 py-2.5 rounded-xl font-mono text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'TELEMETRY'
              ? 'dark:bg-amber-500/20 text-amber-500 dark:border dark:border-amber-500/40 bg-amber-100'
              : 'dark:text-slate-400 text-slate-600 hover:dark:text-slate-200'
          }`}
        >
          <Activity size={15} />
          <span>STATEMENT TELEMETRY</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('AI_THEORY')}
          className={`px-4 py-2.5 rounded-xl font-mono text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'AI_THEORY'
              ? 'dark:bg-amber-500/20 text-amber-500 dark:border dark:border-amber-500/40 bg-amber-100'
              : 'dark:text-slate-400 text-slate-600 hover:dark:text-slate-200'
          }`}
        >
          <BookOpen size={15} />
          <span>SEM-5 AI CONCEPTS</span>
        </button>
      </div>

      {/* TAB 1: INTERACTIVE ML SUSPICION TIMELINE */}
      {activeTab === 'TIMELINE' && (
        <div className="space-y-6">
          <div className="tactical-panel rounded-2xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-display font-extrabold text-lg dark:text-white text-slate-900 flex items-center gap-2">
                  <TrendingUp size={18} className="text-amber-500" />
                  <span>Interactive Suspicion Trajectory</span>
                </h3>
                <p className="text-xs font-mono dark:text-slate-400 text-slate-600">
                  Message-by-message experimental scores from the classifier or labeled rule fallback.
                </p>
              </div>

              {/* Operative Filter Filter Chips */}
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedSuspectFilter('ALL')}
                  className={`px-3 py-1 rounded-lg font-mono text-[11px] font-bold transition-all cursor-pointer ${
                    selectedSuspectFilter === 'ALL'
                      ? 'bg-amber-500 text-slate-950 shadow-tactical-gold'
                      : 'dark:bg-slate-900 bg-slate-100 dark:text-slate-300 text-slate-700 border dark:border-slate-800 border-slate-300'
                  }`}
                >
                  ALL OPERATIVES
                </button>
                {suspects.map(s => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSelectedSuspectFilter(s.id)}
                    className={`px-2.5 py-1 rounded-lg font-mono text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
                      selectedSuspectFilter === s.id
                        ? 'bg-amber-500 text-slate-950 shadow-tactical-gold'
                        : 'dark:bg-slate-900 bg-slate-100 dark:text-slate-300 text-slate-700 border dark:border-slate-800 border-slate-300'
                    }`}
                  >
                    <span>{s.id === hiddenOneId ? '🔴' : s.isCleared ? '🟢' : '⚪'}</span>
                    <span className="truncate max-w-[80px]">{s.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Visual Timeline Bars Chart */}
            <div className="space-y-3 pt-2">
              <div className="h-44 sm:h-52 w-full dark:bg-slate-950/90 bg-slate-50 rounded-2xl p-4 border dark:border-slate-800 border-slate-200 flex items-end gap-2 sm:gap-3 overflow-x-auto">
                {filteredMessages.length === 0 ? (
                  <div className="m-auto text-xs font-mono text-slate-500">
                    No statements recorded for selected operative.
                  </div>
                ) : (
                  filteredMessages.map((m, idx) => {
                    const isHidden = m.senderId === hiddenOneId;
                    const heightPercent = Math.max(10, Math.min(100, m.score));
                    const isSelected = selectedTimelinePoint?.id === m.id;

                    return (
                      <div
                        key={m.id || idx}
                        onClick={() => setSelectedTimelinePoint(m)}
                        className="flex-1 min-w-[32px] sm:min-w-[40px] max-w-[56px] h-full flex flex-col justify-end items-center cursor-pointer group"
                      >
                        <span className="text-[9px] font-mono text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity mb-1 font-bold">
                          {m.score}%
                        </span>

                        <div
                          className={`w-full rounded-t-lg transition-all duration-300 relative ${
                            isSelected
                              ? 'ring-2 ring-amber-400 brightness-125'
                              : 'hover:brightness-110'
                          } ${
                            m.score >= 60
                              ? 'bg-gradient-to-t from-rose-600 to-rose-400'
                              : m.score >= 30
                              ? 'bg-gradient-to-t from-amber-600 to-amber-400'
                              : 'bg-gradient-to-t from-emerald-600 to-emerald-400'
                          }`}
                          style={{ height: `${heightPercent}%` }}
                        >
                          {isHidden && (
                            <span className="absolute -top-2 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
                          )}
                        </div>

                        <span className="text-[10px] font-mono text-slate-400 mt-1 truncate max-w-full font-bold">
                          #{m.seqIndex}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Threshold Legend */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono dark:text-slate-400 text-slate-600 pt-1">
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                    <span>Low statement suspicion (&lt;30%)</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                    <span>Elevated Evasion (30-59%)</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                    <span>High Statement Suspicion (≥60%)</span>
                  </span>
                </div>
                <div>Click any bar to inspect linguistic vector</div>
              </div>
            </div>

            {/* Selected Data Point Inspector Card */}
            {selectedTimelinePoint && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 rounded-2xl dark:bg-slate-900 bg-slate-100 border dark:border-slate-800 border-slate-300 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-amber-500 text-slate-950">
                      STATEMENT #{selectedTimelinePoint.seqIndex}
                    </span>
                    <span className="font-bold text-sm dark:text-white text-slate-900">
                      {selectedTimelinePoint.senderName}
                    </span>
                    <span className="text-xs font-mono text-slate-400">
                      ({selectedTimelinePoint.responseTimeSec}s response latency)
                    </span>
                  </div>

                  <div className="flex items-center gap-2 font-mono font-bold text-sm">
                    <span className="text-slate-400 text-xs">ML SCORE:</span>
                    <span
                      className={
                        selectedTimelinePoint.score >= 60
                          ? 'text-rose-400'
                          : selectedTimelinePoint.score >= 30
                          ? 'text-amber-400'
                          : 'text-emerald-400'
                      }
                    >
                      {selectedTimelinePoint.score}%
                    </span>
                  </div>
                </div>

                <div className="p-3 rounded-xl dark:bg-slate-950 bg-white border dark:border-slate-800 border-slate-200 text-xs dark:text-slate-200 text-slate-800 italic">
                  "{selectedTimelinePoint.content}"
                </div>

                {/* Extracted Reasons */}
                {selectedTimelinePoint.flagReasons?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 text-[11px] font-mono">
                    <span className="text-slate-400 font-bold self-center mr-1">FLAGS:</span>
                    {selectedTimelinePoint.flagReasons.map((flag, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30"
                      >
                        ⚠️ {flag}
                      </span>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: SEARCH SPACE PRUNING FLOW (BRANCH-AND-BOUND) */}
      {activeTab === 'PRUNING' && (
        <div className="tactical-panel rounded-2xl p-6 space-y-6">
          <div className="space-y-1">
            <h3 className="font-display font-extrabold text-lg dark:text-white text-slate-900 flex items-center gap-2">
              <GitFork size={18} className="text-blue-500" />
              <span>Search-Space Pruning & Branch Elimination</span>
            </h3>
            <p className="text-xs font-mono dark:text-slate-400 text-slate-600">
              Visualizes how false accusations eliminate innocent nodes and shrink the deduction search tree (State-Space Reduction).
            </p>
          </div>

          {/* Pruning Step-by-Step Table */}
          <div className="space-y-3">
            {pickHistory.length === 0 ? (
              <div className="p-8 rounded-2xl dark:bg-slate-950 bg-slate-50 border dark:border-slate-800 border-slate-200 text-center space-y-2">
                <CheckCircle2 size={32} className="text-emerald-500 mx-auto" />
                <div className="font-bold text-sm dark:text-white text-slate-900">
                  ZERO UNNECESSARY ACCUSATIONS
                </div>
                <div className="text-xs font-mono text-slate-400 max-w-sm mx-auto">
                  You identified the Hidden Infiltrator on your first accusation or reached session end without branch pruning!
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {pickHistory.map((pick, idx) => (
                  <div
                    key={idx}
                    className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      pick.isCorrect
                        ? 'dark:bg-amber-500/10 bg-amber-50 border-amber-500/40'
                        : 'dark:bg-slate-950 bg-slate-50 border-slate-300 dark:border-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center font-mono font-black text-xs ${
                          pick.isCorrect
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                        }`}
                      >
                        #{idx + 1}
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm dark:text-white text-slate-900 font-display">
                            {pick.suspectName}
                          </span>
                          <span
                            className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                              pick.isCorrect
                                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                                : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                            }`}
                          >
                            {pick.isCorrect ? '🎯 BOT UNMASKED' : '✅ CLEARED INNOCENT'}
                          </span>
                        </div>
                        <div className="text-xs font-mono text-slate-400">
                          Accused in Cycle {pick.round} • {pick.timestamp}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-right font-mono text-xs">
                      <div>
                        <div className="text-[10px] text-slate-400">SEARCH SPACE</div>
                        <div className="font-bold text-blue-400">{pick.searchSpacePruned}</div>
                      </div>

                      <div>
                        <div className="text-[10px] text-slate-400">ENTROPY REDUCED</div>
                        <div className="font-bold text-emerald-400">+{pick.entropyReduction}</div>
                      </div>

                      <div>
                        <div className="text-[10px] text-slate-400">STRIKES LEFT</div>
                        <div className="font-bold text-amber-400">{pick.strikesRemaining}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Suspect Roster Pruning Summary */}
          <div className="p-4 rounded-2xl dark:bg-slate-950 bg-slate-100 border dark:border-slate-800 border-slate-300">
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-amber-500 mb-3">
              Final Suspect Pool Status
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {suspects.map(s => {
                const isTarget = s.id === hiddenOneId;
                return (
                  <div
                    key={s.id}
                    className="p-3 rounded-xl dark:bg-slate-900 bg-white border dark:border-slate-800 border-slate-200 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-xs dark:text-white text-slate-900">
                        {s.name}
                      </div>
                      <div className="text-[10px] font-mono text-slate-400">
                        {s.title}
                      </div>
                    </div>

                    <span
                      className={`text-[9px] font-mono px-2 py-0.5 rounded font-black ${
                        isTarget
                          ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                          : s.isCleared
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                          : 'bg-slate-500/20 text-slate-400 border border-slate-500/40'
                      }`}
                    >
                      {isTarget ? 'HIDDEN BOT' : s.isCleared ? 'CLEARED' : 'UNTOUCHED'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: STATEMENT TELEMETRY LOG */}
      {activeTab === 'TELEMETRY' && (
        <div className="tactical-panel rounded-2xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="font-display font-extrabold text-lg dark:text-white text-slate-900 flex items-center gap-2">
                <Activity size={18} className="text-emerald-500" />
                <span>Interrogation Transcript & ML Diagnostics</span>
              </h3>
              <p className="text-xs font-mono dark:text-slate-400 text-slate-600">
                Full record of statements analyzed by the Detective AI classifier.
              </p>
            </div>
            <div className="text-xs font-mono text-slate-400">
              {evaluatedMessages.length} Statements Analyzed
            </div>
          </div>

          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
            {evaluatedMessages.map(m => {
              const isHidden = m.senderId === hiddenOneId;
              return (
                <div
                  key={m.id}
                  className="p-4 rounded-xl dark:bg-slate-950 bg-slate-50 border dark:border-slate-800 border-slate-200 space-y-2"
                >
                  <div className="flex items-center justify-between font-mono text-xs">
                    <div className="flex items-center gap-2">
                      <span className="text-slate-500 font-bold">#{m.seqIndex}</span>
                      <span className="font-bold text-amber-500">{m.senderName}</span>
                      {isHidden && (
                        <span className="text-[9px] px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-400 border border-rose-500/40 font-bold">
                          HIDDEN ONE
                        </span>
                      )}
                      <span className="text-[10px] text-slate-400">({m.timestamp})</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-[11px] text-slate-400">
                        Latency: <strong className="text-slate-200">{m.responseTimeSec}s</strong>
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                          m.score >= 60
                            ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                            : m.score >= 30
                            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                            : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                        }`}
                      >
                        Suspicion: {m.score}%
                      </span>
                    </div>
                  </div>

                  <div className="text-xs dark:text-slate-200 text-slate-800 font-medium">
                    {m.content}
                  </div>

                  {m.flagReasons?.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {m.flagReasons.map((f, i) => (
                        <span
                          key={i}
                          className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-amber-400"
                        >
                          ⚠️ {f}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: SEM-5 AI COURSEWORK CONCEPTS */}
      {activeTab === 'AI_THEORY' && (
        <div className="tactical-panel rounded-2xl p-6 space-y-6">
          <div>
            <h3 className="font-display font-extrabold text-lg dark:text-white text-slate-900 flex items-center gap-2">
              <BookOpen size={18} className="text-amber-500" />
              <span>Sem-5 AI Coursework Topic Mapping</span>
            </h3>
            <p className="text-xs font-mono dark:text-slate-400 text-slate-600">
              How PickMe's game loop implements key concepts from Academic AI Syllabus.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl dark:bg-slate-950 bg-slate-50 border dark:border-slate-800 border-slate-200 space-y-2">
              <div className="flex items-center gap-2 text-amber-400 font-display font-bold text-sm">
                <Cpu size={16} />
                <span>1. State-Space Search & Tree Pruning</span>
              </div>
              <p className="text-xs font-mono dark:text-slate-300 text-slate-700 leading-relaxed">
                An incorrect accusation marks one suspect CLEARED and removes it from the candidate pool. This illustrates candidate reduction; it does not itself implement a search-tree algorithm or update a Bayesian posterior.
              </p>
            </div>

            <div className="p-4 rounded-xl dark:bg-slate-950 bg-slate-50 border dark:border-slate-800 border-slate-200 space-y-2">
              <div className="flex items-center gap-2 text-emerald-400 font-display font-bold text-sm">
                <TrendingUp size={16} />
                <span>2. Advisory Heuristics</span>
              </div>
              <p className="text-xs font-mono dark:text-slate-300 text-slate-700 leading-relaxed">
                A suspicion score may guide a player's next question. It is not an admissible remaining-cost heuristic for A*, and the game does not claim an optimal interrogation plan.
              </p>
            </div>

            <div className="p-4 rounded-xl dark:bg-slate-950 bg-slate-50 border dark:border-slate-800 border-slate-200 space-y-2">
              <div className="flex items-center gap-2 text-blue-400 font-display font-bold text-sm">
                <Layers size={16} />
                <span>3. Dynamic Round Parameters</span>
              </div>
              <p className="text-xs font-mono dark:text-slate-300 text-slate-700 leading-relaxed">
                Timer decreases by five seconds per round to a 15-second floor. Minimum-word metadata grows by five; natural chat is not blocked by it. A finite-domain CSP solver remains a coursework extension.
              </p>
            </div>

            <div className="p-4 rounded-xl dark:bg-slate-950 bg-slate-50 border dark:border-slate-800 border-slate-200 space-y-2">
              <div className="flex items-center gap-2 text-rose-400 font-display font-bold text-sm">
                <Activity size={16} />
                <span>4. Supervised ML Classification</span>
              </div>
              <p className="text-xs font-mono dark:text-slate-300 text-slate-700 leading-relaxed">
                Eight text and timing features feed a Logistic Regression baseline trained on curated innocent/infiltrator statement styles. The separate holdout contains only nine statements. Outputs are experimental and are not validated probabilities of authorship or guilt; unavailable ML uses a labeled rule fallback.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
