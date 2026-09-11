import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '../context/GameContext';
import { getAvatarById } from '../data/avatars';
import { TeammateEditorModal } from '../components/TeammateEditorModal';
import {
  Shield,
  Bot,
  Users,
  User,
  Play,
  KeyRound,
  UserPlus,
  Dices,
  Copy,
  Check,
  Radio,
  Wifi,
  Crown,
  LogOut,
  Send,
  MessageSquare,
  Sparkles,
  Edit3,
  Clock,
  Gauge
} from 'lucide-react';

export const LobbyPage = () => {
  const navigate = useNavigate();
  const { roomId: urlRoomId } = useParams();
  const {
    userName,
    userTitle,
    userAvatarId,
    teammates,
    updateTeammate,
    randomizeSingleTeammate,
    randomizeTeammates,
    roomType,
    difficulty,
    teamSize,
    roomId,
    setRoomId,
    roomPassword,
    gameStatus,
    launchGameSession,
    isHost,
    myPlayerId,
    suspects,
    isSocketConnected,
    resetGame,
    messages,
    sendMessage
  } = useGame();

  const [copied, setCopied] = useState(false);
  const [editingTeammate, setEditingTeammate] = useState(null);
  const [isStarting, setIsStarting] = useState(false);
  const [lobbyChatText, setLobbyChatText] = useState('');

  // Synchronized Transition: When game is started by host, all operatives navigate to chamber together!
  useEffect(() => {
    if (gameStatus === 'IN_PROGRESS') {
      navigate('/chamber');
    }
  }, [gameStatus, navigate]);

  // If URL has roomId and different from context, update it
  useEffect(() => {
    if (urlRoomId && urlRoomId !== roomId) {
      setRoomId(urlRoomId.toUpperCase());
    }
  }, [urlRoomId, roomId, setRoomId]);

  const handleCopyInvite = () => {
    navigator.clipboard.writeText(`Room: ${roomId} | Passcode: ${roomPassword}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleStartGame = () => {
    if (!isHost) return;
    setIsStarting(true);
    launchGameSession();
  };

  const handleSendLobbyMessage = (e) => {
    e?.preventDefault?.();
    if (!lobbyChatText.trim()) return;
    sendMessage(lobbyChatText.trim());
    setLobbyChatText('');
  };

  const handleSendQuickReaction = (reactionText) => {
    sendMessage(reactionText);
  };

  const handleLeaveLobby = () => {
    resetGame();
    navigate('/');
  };

  // Find host name
  const hostSuspect = suspects && suspects[0] ? suspects[0] : null;
  const hostDisplayName = hostSuspect?.name || (isHost ? userName : 'Lead Inquisitor');

  // Count connected humans
  const connectedHumans = (suspects || []).filter(s => s.isHuman || s.isHost).length || 1;

  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* ── 1. Top Lobby Header & Room Invite Banner ── */}
      <motion.div
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        className="tactical-panel rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-2 dark:border-amber-500/40 border-amber-500/50 shadow-xl"
      >
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-500 dark:text-emerald-400 font-mono text-xs font-black tracking-widest uppercase flex items-center gap-1.5 border border-emerald-500/40">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
              MULTIPLAYER WAITING LOBBY
            </span>

            <span className="px-2.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-500 dark:text-amber-400 font-mono text-xs font-bold">
              PROTOCOL: {roomType}
            </span>

            <span className="px-2.5 py-0.5 rounded dark:bg-slate-900 bg-slate-100 border dark:border-slate-800 border-slate-300 text-xs font-mono font-bold dark:text-slate-200 text-slate-700">
              {difficulty} PACING
            </span>
          </div>

          <div className="flex flex-wrap items-baseline gap-3">
            <h1 className="text-3xl sm:text-5xl font-black font-display tracking-tight dark:text-white text-slate-900">
              ROOM CODE: <span className="text-amber-500 dark:text-amber-400 font-mono">{roomId}</span>
            </h1>
            {roomPassword && (
              <span className="text-sm font-mono dark:text-slate-300 text-slate-600 font-bold">
                (Passcode: <span className="text-emerald-500 font-extrabold">{roomPassword}</span>)
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm font-mono dark:text-slate-300 text-slate-600 font-medium">
            Share this room code with other players to invite them into your interrogation cell.
          </p>
        </div>

        {/* Action Controls in Header */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleCopyInvite}
            className="px-4 py-3 rounded-xl font-mono text-xs font-bold border dark:border-amber-500/40 border-amber-500/60 dark:bg-game-dark bg-amber-50 dark:text-amber-400 text-amber-800 hover:scale-105 transition-all flex items-center gap-2 cursor-pointer shadow-sm"
          >
            {copied ? <Check size={16} className="text-emerald-500" /> : <Copy size={16} />}
            <span>{copied ? 'INVITE COPIED!' : 'COPY ROOM INVITE'}</span>
          </button>

          <button
            type="button"
            onClick={handleLeaveLobby}
            className="px-4 py-3 rounded-xl font-mono text-xs font-bold border dark:border-slate-800 border-slate-300 dark:bg-slate-950/80 bg-slate-100 dark:text-slate-400 text-slate-600 hover:text-rose-500 dark:hover:text-rose-400 hover:border-rose-400/40 transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            <LogOut size={15} />
            <span>Leave Lobby</span>
          </button>
        </div>
      </motion.div>

      {/* ── 2. Live Operatives Grid (Smash Karts / Among Us Style) ── */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Users size={22} className="text-amber-500" />
            <h2 className="font-display font-black text-2xl dark:text-white text-slate-900">
              Operatives on Tactical Frequency ({teamSize} Total Slots)
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-mono font-bold px-3 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-500 dark:text-emerald-400 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>{connectedHumans} LIVE HUMAN{connectedHumans > 1 ? 'S' : ''} CONNECTED</span>
            </span>

            {isHost && (
              <button
                type="button"
                onClick={randomizeTeammates}
                className="px-3.5 py-1.5 rounded-xl border dark:border-slate-700 border-slate-300 dark:bg-game-dark bg-slate-100 text-xs font-mono font-bold dark:text-amber-400 text-amber-700 hover:border-amber-400 flex items-center gap-1.5 cursor-pointer shadow-sm transition-all"
              >
                <Dices size={14} />
                <span>Re-roll All Bots</span>
              </button>
            )}
          </div>
        </div>

        {/* Operatives Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {/* Seat 1: Host Pod */}
          {(() => {
            const hSuspect = suspects && suspects[0] ? suspects[0] : null;
            const hName = hSuspect?.name || userName;
            const hTitle = hSuspect?.title || userTitle;
            const hAvatar = getAvatarById(hSuspect?.avatarId || userAvatarId);
            const isMe = hSuspect ? hSuspect.id === myPlayerId : isHost;

            return (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="tactical-panel rounded-2xl p-5 border-2 dark:border-amber-400 border-amber-500 dark:bg-game-dark bg-amber-50/60 shadow-lg flex flex-col justify-between space-y-4 relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 px-3 py-1 rounded-bl-xl bg-amber-500 text-slate-950 font-mono text-[10px] font-black flex items-center gap-1 shadow-sm">
                  <Crown size={12} className="fill-current" />
                  <span>LEAD HOST</span>
                </div>

                <div>
                  <div className="flex items-center gap-3.5 mb-3 pt-2">
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-md dark:bg-slate-900 bg-white border-2 dark:border-amber-400/80 border-amber-500/80 flex-shrink-0 relative">
                      {hAvatar.emoji}
                      <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 dark:border-slate-950 border-white flex items-center justify-center">
                        <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping"></span>
                      </span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="font-display font-black text-base dark:text-white text-slate-900 flex items-center gap-1.5 truncate">
                        <span className="truncate">{hName}</span>
                        {isMe && (
                          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-amber-500 text-slate-950 font-extrabold flex-shrink-0">
                            YOU
                          </span>
                        )}
                      </div>
                      <div className="text-xs font-mono text-amber-500 dark:text-amber-400 font-bold truncate">
                        {hTitle}
                      </div>
                      <div className="text-[10px] font-mono text-emerald-500 dark:text-emerald-400 font-black mt-0.5 flex items-center gap-1">
                        <Wifi size={10} />
                        <span>HOST FREQUENCY ACTIVE</span>
                      </div>
                    </div>
                  </div>

                  <div className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-[11px] font-mono text-emerald-500 dark:text-emerald-400 font-bold flex items-center justify-between">
                    <span>STATUS: ONLINE & READY</span>
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  </div>
                </div>

                <div className="pt-3 border-t dark:border-slate-800 border-amber-200/60 flex items-center justify-between text-[11px] font-mono font-bold">
                  <span className="text-amber-500">🛡️ Primary Search Warrant</span>
                  <span className="dark:text-slate-300 text-slate-600">SEAT #1</span>
                </div>
              </motion.div>
            );
          })()}

          {/* Seats 2..N: Operatives & Bots */}
          {Array.from({ length: teamSize - 1 }).map((_, idx) => {
            const serverSuspect = suspects && suspects[idx + 1] ? suspects[idx + 1] : null;
            const fallbackTeammate = teammates[idx] || {};
            const operative = serverSuspect || fallbackTeammate;
            const avatar = getAvatarById(operative.avatarId);
            const isHuman = operative.isHuman && !operative.isHost;
            const isMe = operative.id === myPlayerId;

            return (
              <motion.div
                key={operative.id || idx}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * (idx + 1) }}
                className={`tactical-panel rounded-2xl p-5 border shadow-md flex flex-col justify-between space-y-4 transition-all ${
                  isHuman
                    ? 'dark:border-emerald-500/70 border-emerald-500 dark:bg-emerald-950/30 bg-emerald-50/60 ring-1 ring-emerald-500/40'
                    : 'dark:border-slate-700 border-slate-200 dark:bg-slate-950/80 bg-white'
                }`}
              >
                <div>
                  <div className="flex items-center gap-3.5 mb-3">
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-inner dark:bg-slate-900 bg-slate-100 border dark:border-slate-800 border-slate-200 flex-shrink-0 relative">
                      {avatar.emoji}
                      <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 dark:border-slate-950 border-white"></span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="font-display font-bold text-base dark:text-white text-slate-900 flex items-center gap-1.5 truncate">
                        <span className="truncate">{operative.name || `Operative ${idx + 2}`}</span>
                        {isMe && (
                          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-amber-500 text-slate-950 font-extrabold flex-shrink-0">
                            YOU
                          </span>
                        )}
                      </div>
                      <div className="text-xs font-mono dark:text-slate-200 text-slate-600 font-semibold truncate">
                        {operative.title || 'Field Agent'}
                      </div>
                      <div className="text-[11px] font-mono text-amber-500 dark:text-amber-400 font-bold mt-0.5">
                        {operative.personalityIcon || '🧠'} {operative.personalityLabel || 'Analytical'}
                      </div>
                    </div>
                  </div>

                  <div className="px-3 py-1.5 rounded-xl dark:bg-slate-900 bg-slate-100 border dark:border-slate-800 border-slate-200 text-[11px] font-mono dark:text-slate-300 text-slate-700 font-semibold flex items-center justify-between mb-2">
                    {isHuman ? (
                      <span className="text-emerald-500 font-bold flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                        <span>👤 LIVE HUMAN OPERATIVE</span>
                      </span>
                    ) : (
                      <span className="text-amber-500/90 font-medium">🤖 AI Persona Seat</span>
                    )}
                    <span className="text-emerald-500 font-bold">READY</span>
                  </div>

                  {operative.quirk && (
                    <p className="text-[11px] font-sans dark:text-slate-300 text-slate-600 line-clamp-2 italic">
                      "{operative.quirk}"
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t dark:border-slate-800 border-slate-100 flex items-center justify-between">
                  <span className="text-[10px] font-mono dark:text-slate-300 text-slate-600 font-bold">
                    SEAT #{idx + 2}
                  </span>

                  {!isHuman && isHost && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => randomizeSingleTeammate(operative.id)}
                        title="Re-roll this operative"
                        className="p-1.5 rounded-lg dark:bg-slate-900 dark:hover:bg-slate-800 bg-slate-100 hover:bg-slate-200 text-amber-500 dark:text-amber-400 transition-colors cursor-pointer"
                      >
                        <Dices size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingTeammate(operative)}
                        title="Edit Operative Dossier"
                        className="px-2.5 py-1 rounded-lg dark:bg-slate-900 dark:hover:bg-slate-800 bg-slate-100 hover:bg-slate-200 text-xs font-mono font-bold dark:text-slate-200 text-slate-700 flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <Edit3 size={12} />
                        <span>Edit</span>
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* ── 3. Bottom Action Center & Pre-Game Comms ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Start Mission / Host Launch Panel (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {isHost ? (
            /* HOST VIEW: START BUTTON */
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="tactical-panel rounded-2xl p-6 sm:p-8 space-y-6 border-2 dark:border-amber-400 border-amber-500 bg-gradient-to-br dark:from-game-panel dark:to-game-dark from-amber-50/70 to-white shadow-xl"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Crown size={20} className="text-amber-500 fill-current" />
                  <h3 className="font-display font-black text-xl dark:text-white text-slate-900">
                    Lead Inquisitor Command Station
                  </h3>
                </div>
                <p className="text-xs sm:text-sm font-mono dark:text-slate-300 text-slate-600 font-medium">
                  All operatives have established signal link. When you click <strong className="text-amber-500">START GAME</strong>, all {teamSize} operatives will be dispatched simultaneously into the Interrogation Chamber!
                </p>
              </div>

              <div className="p-4 rounded-xl dark:bg-slate-900/90 bg-white border dark:border-slate-800 border-slate-200 grid grid-cols-3 gap-3 text-center font-mono text-xs">
                <div>
                  <div className="text-[10px] dark:text-slate-400 text-slate-500 font-bold">OPERATIVES</div>
                  <div className="text-lg font-black text-amber-500">{teamSize} Seats</div>
                </div>
                <div>
                  <div className="text-[10px] dark:text-slate-400 text-slate-500 font-bold">PACING</div>
                  <div className="text-lg font-black text-emerald-500">{difficulty}</div>
                </div>
                <div>
                  <div className="text-[10px] dark:text-slate-400 text-slate-500 font-bold">PROTOCOL</div>
                  <div className="text-lg font-black text-amber-500 truncate">{roomType}</div>
                </div>
              </div>

              {/* Big Glowing Start Button */}
              <motion.button
                type="button"
                whileHover={{ scale: isStarting ? 1 : 1.03 }}
                whileTap={{ scale: isStarting ? 1 : 0.97 }}
                onClick={handleStartGame}
                disabled={isStarting}
                className="w-full py-5 rounded-2xl font-display font-black text-base sm:text-lg tracking-wider uppercase flex items-center justify-center gap-3 shadow-tactical-gold hover:shadow-2xl transition-all cursor-pointer dark:bg-gradient-to-r dark:from-amber-500 dark:via-amber-400 dark:to-amber-500 dark:text-slate-950 bg-amber-600 hover:bg-amber-500 text-white disabled:opacity-75 disabled:cursor-not-allowed"
              >
                {isStarting ? (
                  <>
                    <span className="w-5 h-5 border-3 border-slate-950 border-t-transparent rounded-full animate-spin" />
                    <span>DISPATCHING CHAMBER...</span>
                  </>
                ) : (
                  <>
                    <Play size={22} className="fill-current" />
                    <span>START GAME — DISPATCH CHAMBER ({teamSize} OPERATIVES) →</span>
                  </>
                )}
              </motion.button>
            </motion.div>
          ) : (
            /* GUEST VIEW: WAITING FOR HOST (Smash Karts / Among Us style) */
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="tactical-panel rounded-2xl p-6 sm:p-8 space-y-6 border-2 dark:border-emerald-500/60 border-emerald-500 dark:bg-game-dark bg-emerald-50/50 shadow-xl"
            >
              <div className="p-4 rounded-xl dark:bg-emerald-950/40 bg-emerald-100/70 border dark:border-emerald-800 border-emerald-300 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="w-3 h-3 rounded-full bg-emerald-500 animate-ping flex-shrink-0" />
                  <div>
                    <div className="font-display font-extrabold text-sm dark:text-emerald-300 text-emerald-900">
                      CONNECTED TO FREQUENCY: {roomId}
                    </div>
                    <div className="text-xs font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                      Clearance Verified • Operative Slot Reserved
                    </div>
                  </div>
                </div>
                <span className="text-xs font-mono px-2.5 py-1 rounded bg-emerald-500 text-slate-950 font-black">
                  READY
                </span>
              </div>

              <div className="text-center py-6 space-y-4">
                <div className="inline-flex p-5 rounded-full bg-amber-500/15 border-2 border-amber-500/40 text-amber-500 dark:text-amber-400">
                  <Radio size={42} className="animate-pulse" />
                </div>
                <div className="space-y-2">
                  <h4 className="font-display font-black text-lg sm:text-xl dark:text-white text-slate-900">
                    WAITING FOR HOST ({hostDisplayName}) TO START THE MISSION...
                  </h4>
                  <p className="text-xs sm:text-sm font-mono dark:text-slate-300 text-slate-600 max-w-lg mx-auto font-medium">
                    Your terminal is synchronized with room frequency <strong>{roomId}</strong>. Please stand by in the lobby. As soon as the host initiates dispatch, everyone will transition into the interrogation chamber together.
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-xl dark:bg-slate-900 bg-slate-100 border dark:border-slate-800 border-slate-300 flex items-center gap-3 text-xs font-mono text-amber-500 font-bold">
                <Sparkles size={16} className="flex-shrink-0" />
                <span>Tip: You can use the Lobby Comms on the right to send tactical pings before starting!</span>
              </div>
            </motion.div>
          )}
        </div>

        {/* Right: Pre-Game Lobby Comms & Tactical Quick Pings (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="tactical-panel rounded-2xl p-6 space-y-4 flex flex-col justify-between h-[420px]">
            <div>
              <div className="flex items-center justify-between pb-3 border-b dark:border-slate-800 border-slate-200 mb-3">
                <div className="flex items-center gap-2">
                  <MessageSquare size={16} className="text-amber-500" />
                  <h3 className="font-display font-bold text-sm dark:text-white text-slate-900">
                    Lobby Pre-Game Comms
                  </h3>
                </div>
                <span className="text-[10px] font-mono text-emerald-500 font-bold">LIVE SYNC</span>
              </div>

              {/* Quick Reactions Bar */}
              <div className="flex flex-wrap gap-1.5 mb-3">
                {['👋 Ready!', '🕵️ Let\'s find the AI', '⚡ Watch for deflections', '🎯 I\'m innocent'].map((quick, qIdx) => (
                  <button
                    key={qIdx}
                    type="button"
                    onClick={() => handleSendQuickReaction(quick)}
                    className="px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold dark:bg-slate-900 bg-slate-100 border dark:border-slate-800 border-slate-200 dark:text-slate-200 text-slate-700 hover:border-amber-400 cursor-pointer transition-colors"
                  >
                    {quick}
                  </button>
                ))}
              </div>

              {/* Messages feed */}
              <div className="space-y-2.5 overflow-y-auto max-h-[220px] pr-1 font-mono text-xs">
                {messages && messages.length > 0 ? (
                  messages.slice(-8).map((msg, mIdx) => (
                    <div
                      key={msg.id || mIdx}
                      className={`p-2.5 rounded-xl border ${
                        msg.isSystem
                          ? 'dark:bg-slate-900/60 bg-slate-100 border-slate-300 dark:border-slate-800 text-amber-500 text-[11px]'
                          : msg.senderId === myPlayerId
                          ? 'dark:bg-amber-500/10 bg-amber-50 border-amber-400/40 text-slate-900 dark:text-slate-100'
                          : 'dark:bg-slate-900 bg-white border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {!msg.isSystem && (
                        <div className="flex items-center justify-between text-[10px] font-bold text-amber-500 mb-0.5">
                          <span>{msg.senderName || 'Operative'}</span>
                          <span className="opacity-60">{msg.timestamp || 'Just now'}</span>
                        </div>
                      )}
                      <div className="font-sans text-xs font-medium">{msg.content}</div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-10 dark:text-slate-500 text-slate-400 text-xs font-mono">
                    Tactical comms open. Send a message to fellow operatives.
                  </div>
                )}
              </div>
            </div>

            {/* Input Form */}
            <form onSubmit={handleSendLobbyMessage} className="flex gap-2 pt-2 border-t dark:border-slate-800 border-slate-200">
              <input
                type="text"
                value={lobbyChatText}
                onChange={(e) => setLobbyChatText(e.target.value)}
                placeholder="Type pre-game transmission..."
                className="flex-1 px-3 py-2 rounded-xl dark:bg-game-dark bg-slate-100 border dark:border-slate-700 border-slate-300 font-mono text-xs focus:outline-none focus:border-amber-500 dark:text-white text-slate-900"
              />
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold hover:bg-amber-400 transition-colors cursor-pointer flex items-center justify-center shadow-sm"
              >
                <Send size={14} />
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Teammate Dossier Customizer Modal */}
      <TeammateEditorModal
        teammate={editingTeammate}
        isOpen={Boolean(editingTeammate)}
        onClose={() => setEditingTeammate(null)}
        onSave={updateTeammate}
        onRandomizeSingle={randomizeSingleTeammate}
      />
    </div>
  );
};
