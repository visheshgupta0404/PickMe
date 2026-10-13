import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '../context/GameContext';
import { getAvatarById } from '../data/avatars';
import { Send, Bot, AlertCircle, MessageSquare, Shield, Activity, Sparkles, Radio, Users, AtSign, Star, Megaphone, Clock, Search, Coffee, Wifi, Target } from 'lucide-react';

export const InterrogationChat = () => {
  const {
    messages,
    sendMessage,
    minWords,
    roomType,
    isBotTyping,
    typingBotName,
    suspects,
    chatWordCountError,
    chatStatusError,
    myPlayerId,
    pinnedEvidenceIds,
    togglePinEvidence
  } = useGame();
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [selectedTag, setSelectedTag] = useState('');
  const [filterPinnedOnly, setFilterPinnedOnly] = useState(false);
  const messagesScrollRef = useRef(null);

  const hasText = inputText.trim().length > 0 && !isSending;
  const showClassifier = roomType !== 'ALL_HUMAN';

  // Filter messages if "Pinned Evidence Only" is active
  const displayedMessages = filterPinnedOnly
    ? messages.filter(m => m.isSystem || pinnedEvidenceIds?.includes(m.id))
    : messages;

  // Keep new room activity visible inside the chat pane.  scrollIntoView()
  // was scrolling the entire document, which could push the composer below
  // the visible chat card on long chamber pages.
  useEffect(() => {
    const stream = messagesScrollRef.current;
    if (!stream) return;
    stream.scrollTo({ top: stream.scrollHeight, behavior: 'smooth' });
  }, [messages, isBotTyping]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!hasText || isSending) return;
    const draft = inputText;
    setIsSending(true);
    const sent = await sendMessage(draft.trim());
    setIsSending(false);
    if (sent) { setInputText(previous => previous === draft ? '' : previous); setSelectedTag(''); }
  };

  const handleQuickPrompt = (promptText) => {
    setInputText(promptText);
  };

  const QUICK_PROMPTS = [
    { label: 'LATENCY GRILL', icon: Clock, text: 'Why did you take so long to reply to the question? That hesitation looks very suspicious!' },
    { label: 'CONTRADICTION', icon: Search, text: 'Check the security logs carefully, that alibi does not match the access records at all!' },
    { label: 'BOT SYNTAX', icon: Bot, text: 'You sound way too formal and robotic! Explain what you were doing in simple words like a human.' },
    { label: 'CANTEEN ALIBI', icon: Coffee, text: 'Bhai mai toh canteen tapri pe chai aur samosa kha raha tha pure time sabke saath!' },
    { label: 'WI-FI LOGS', icon: Wifi, text: 'Mera phone log dekh lo bhai, campus Wi-Fi band tha toh mai library me assignment kar raha tha.' },
    { label: 'ACCUSATION', icon: Target, text: 'Dosto mujhe pura shaq hai yehi hidden bot hai, ispe formal warrant issue karo abhi!' }
  ];

  return (
    <div className="tactical-panel rounded-2xl border dark:border-slate-700/80 border-slate-200 flex flex-col h-[min(620px,calc(100dvh-1.5rem))] min-h-[420px] overflow-hidden shadow-sm">
      {/* Tactical Dialogue Header & Room Broadcast Channel */}
      <div className="shrink-0 p-3.5 border-b dark:border-slate-800 border-slate-200 dark:bg-slate-950 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 text-xs font-mono text-amber-500 font-bold">
          <MessageSquare size={16} />
          <span className="uppercase tracking-widest font-black">ROOM INTERROGATION CHAT</span>
        </div>

        <div className="flex items-center gap-2.5">
          {pinnedEvidenceIds?.length > 0 && (
            <button
              type="button"
              onClick={() => setFilterPinnedOnly(prev => !prev)}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                filterPinnedOnly
                  ? 'bg-amber-500 text-slate-950 shadow-tactical-gold'
                  : 'dark:bg-amber-500/15 bg-amber-100 text-amber-600 dark:text-amber-400 border border-amber-500/30'
              }`}
            >
              <Star size={11} className={filterPinnedOnly ? 'fill-current' : ''} />
              <span>{pinnedEvidenceIds.length} PINNED {filterPinnedOnly ? '(FILTER ON)' : ''}</span>
            </button>
          )}

          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg dark:bg-slate-900 bg-white border dark:border-slate-800 border-slate-300 text-[10px] font-mono dark:text-slate-200 text-slate-700 font-bold">
            <Radio size={12} className="text-emerald-500 animate-pulse" />
            <span>LIVE WITH {suspects.length} SUSPECTS</span>
          </div>
          <div className="text-[11px] font-mono dark:text-slate-300 text-slate-600 flex items-center gap-1.5 font-bold">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
            <span>{messages.length} MSGS</span>
          </div>
        </div>
      </div>

      {/* Messages Stream */}
      <div ref={messagesScrollRef} aria-live="polite" className="min-h-0 flex-1 p-4 overflow-y-auto overscroll-contain space-y-4">
        {displayedMessages.map((msg) => {
          if (msg.isSystem) {
            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`p-4 sm:p-5 rounded-2xl border shadow-md ${
                  msg.isQuestion
                    ? 'dark:bg-gradient-to-r dark:from-amber-950/50 dark:to-orange-950/40 dark:border-amber-500/60 dark:text-amber-100 bg-amber-50/90 border-amber-300 text-amber-950'
                    : 'dark:bg-slate-900 dark:border-slate-800 dark:text-slate-200 bg-slate-100 border-slate-200 text-slate-700 text-xs font-mono'
                }`}
              >
                <div className="flex items-center justify-between mb-2 text-xs font-mono font-bold tracking-wide text-amber-600 dark:text-amber-400">
                  <span className="flex items-center gap-1.5">
                    <Megaphone size={14} className="text-amber-500 animate-pulse" />
                    <span>CURRENT TOPIC TO DISCUSS</span>
                  </span>
                  {msg.tier && (
                    <span className="px-2.5 py-0.5 rounded-full dark:bg-amber-500/20 bg-amber-200/80 border border-amber-400/40 text-[11px] font-black uppercase">
                      ROUND {msg.tier}
                    </span>
                  )}
                </div>
                <div className="text-base sm:text-lg font-bold leading-relaxed font-sans">
                  {msg.content}
                </div>
              </motion.div>
            );
          }

          const avatar = getAvatarById(msg.avatarId);
          const isUser = msg.senderId ? msg.senderId === myPlayerId : msg.isUser;
          const isOtherHuman = !isUser && !msg.isBot;

          return (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
            >
              {/* Speaker Avatar */}
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0 shadow-inner dark:bg-slate-900 dark:border dark:border-slate-700 bg-white border border-slate-300">
                {avatar.emoji}
              </div>

              {/* Speech Bubble */}
              <div
                className={`max-w-[82%] rounded-2xl p-4 text-xs leading-relaxed border ${
                  isUser
                    ? 'dark:bg-slate-900 dark:border-amber-400/60 dark:text-white bg-amber-50 border-amber-300 text-slate-900 rounded-tr-none shadow-sm'
                    : isOtherHuman
                    ? 'dark:bg-slate-950 dark:border-emerald-500/50 dark:text-slate-100 bg-emerald-50/50 border-emerald-300 text-slate-900 rounded-tl-none shadow-sm'
                    : 'dark:bg-slate-950 dark:border-slate-700 dark:text-slate-100 bg-white border-slate-200 text-slate-900 rounded-tl-none shadow-sm'
                }`}
              >
                <div className="flex items-center justify-between gap-3 mb-2 text-[11px] font-mono dark:text-slate-300 text-slate-600">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-extrabold dark:text-white text-slate-900 font-display">
                      {msg.senderName}
                    </span>
                    <span className="text-amber-500 dark:text-amber-400 font-semibold">
                      ({avatar.callsign || 'OPERATIVE'})
                    </span>
                    {msg.personalityIcon && (
                      <span className="text-xs" title="Persona Archetype">{msg.personalityIcon}</span>
                    )}
                    {isUser && (
                      <span className="text-[9px] px-1 py-0.2 rounded bg-amber-500 text-slate-950 font-black">
                        YOU
                      </span>
                    )}
                    {isOtherHuman && (
                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/40 font-bold">
                        HUMAN
                      </span>
                    )}
                    {msg.isBot && (
                      <span className="text-[9px] px-1 py-0.2 rounded dark:bg-slate-800 bg-slate-200 dark:text-slate-400 text-slate-600 border dark:border-slate-700 border-slate-300 font-mono">
                        AI BOT
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] font-semibold flex-shrink-0">{msg.timestamp}</span>
                </div>

                <div className="font-sans text-sm sm:text-base font-medium leading-relaxed">{msg.content}</div>

                {/* Score & Broadcast Info + Evidence Pin Action */}
                <div className="mt-3 pt-2 border-t dark:border-slate-800 border-slate-100 flex items-center justify-between text-[10px] font-mono flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => togglePinEvidence(msg.id)}
                      className={`px-2 py-0.5 rounded text-[10px] font-mono flex items-center gap-1 transition-all cursor-pointer ${
                        pinnedEvidenceIds?.includes(msg.id)
                          ? 'bg-amber-500 text-slate-950 font-black shadow-sm'
                          : 'dark:bg-slate-900 dark:hover:bg-slate-800 bg-slate-100 hover:bg-slate-200 dark:text-slate-300 text-slate-700 border dark:border-slate-700 border-slate-300'
                      }`}
                      title="Pin statement to Evidence Tray"
                    >
                      <Star size={10} className={pinnedEvidenceIds?.includes(msg.id) ? 'fill-current' : ''} />
                      <span>{pinnedEvidenceIds?.includes(msg.id) ? 'PINNED' : 'PIN EVIDENCE'}</span>
                    </button>

                    <span className="dark:text-slate-400 text-slate-500 hidden sm:flex items-center gap-1">
                      <Radio size={10} className="text-emerald-500" />
                      <span>{msg.broadcastTo || 'Everyone'}</span>
                    </span>
                  </div>

                  {showClassifier && msg.pickScore !== undefined && (
                    <span
                      className={`font-black ${
                        msg.pickScore >= 60
                          ? 'text-rose-500 dark:text-rose-400'
                          : msg.pickScore >= 30
                          ? 'text-amber-500 dark:text-amber-400'
                          : 'text-emerald-500 dark:text-emerald-400'
                      }`}
                    >
                      Statement suspicion: {msg.pickScore}% ({msg.scoreSource === 'PYTHON_ML_SERVICE' ? 'ML baseline' : msg.scoreSource === 'HEURISTIC_FALLBACK' ? 'rule fallback' : 'unscored'}) {msg.actorSource && `· ${msg.actorSource === 'LLM' ? 'generated dialogue' : 'scripted dialogue'}`}
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}

        {/* Live Bot Typing Indicator */}
        {isBotTyping && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 text-xs font-mono text-amber-500 dark:bg-amber-500/15 dark:border-amber-500/40 bg-amber-50 border border-amber-300 px-4 py-3 rounded-xl w-fit shadow-sm"
          >
            <Bot size={16} className="animate-pulse" />
            <span className="font-bold">{typingBotName} is typing to the room...</span>
            <div className="flex gap-1 ml-1">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-bounce" style={{ animationDelay: '0ms' }}></span>
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-bounce" style={{ animationDelay: '150ms' }}></span>
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-bounce" style={{ animationDelay: '300ms' }}></span>
            </div>
          </motion.div>
        )}

      </div>

      {/* Quick Tactical Prompt Chips */}
      <div className="shrink-0 px-3.5 py-2 border-t dark:border-slate-800/80 border-slate-200 dark:bg-slate-950/80 bg-slate-100 flex items-center gap-1.5 overflow-x-auto">
        <span className="text-[10px] font-mono dark:text-slate-300 text-slate-600 font-bold uppercase flex-shrink-0 flex items-center gap-1">
          <Sparkles size={11} className="text-amber-500" />
          <span>Quick Alibis:</span>
        </span>
        {QUICK_PROMPTS.map((qp, idx) => {
          const Icon = qp.icon;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleQuickPrompt(qp.text)}
              className="px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold dark:bg-slate-900 bg-white border dark:border-slate-700 border-slate-300 dark:text-slate-200 text-slate-800 hover:border-amber-500 hover:text-amber-500 dark:hover:text-amber-400 transition-colors flex-shrink-0 cursor-pointer shadow-sm flex items-center gap-1.5"
            >
              {Icon && <Icon size={11} className="text-amber-500" />}
              <span>{qp.label}</span>
            </button>
          );
        })}
      </div>

      {/* Input Box */}
      <form onSubmit={handleSubmit} className="shrink-0 p-3.5 border-t dark:border-slate-800 border-slate-200 dark:bg-slate-950 bg-slate-50">
        {(chatStatusError || chatWordCountError) && (
          <div role="alert" className="mb-2.5 flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-600 dark:text-rose-300">
            <AlertCircle size={14} className="flex-shrink-0" />
            <span>{chatStatusError || chatWordCountError}</span>
          </div>
        )}
        <div className="flex items-center gap-2.5">
          <input
            type="text"
            maxLength={2000}
            aria-label="Room message"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type your statement or question to the room (Press Enter to send)..."
            className="flex-1 px-4 py-3 rounded-xl dark:bg-slate-900 bg-white border dark:border-slate-700 border-slate-300 dark:text-white text-slate-900 placeholder-slate-400 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-sm font-sans font-medium transition-all"
          />
          <motion.button
            type="submit"
            whileHover={{ scale: hasText ? 1.04 : 1 }}
            whileTap={{ scale: hasText ? 0.96 : 1 }}
            disabled={!hasText}
            className={`px-6 py-3 rounded-xl font-mono text-sm font-black flex items-center gap-2 transition-all ${
              hasText
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-tactical-gold cursor-pointer'
                : 'dark:bg-slate-800 bg-slate-200 dark:text-slate-500 text-slate-400 cursor-not-allowed'
            }`}
          >
            <span>SEND</span>
            <Send size={15} />
          </motion.button>
        </div>
      </form>
    </div>
  );
};
