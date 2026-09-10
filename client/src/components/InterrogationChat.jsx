import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '../context/GameContext';
import { getAvatarById } from '../data/avatars';
import { Send, Bot, AlertCircle, MessageSquare, Shield, Activity, Sparkles } from 'lucide-react';

export const InterrogationChat = () => {
  const { messages, sendMessage, minWords, roomType, isBotTyping, typingBotName } = useGame();
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef(null);

  const wordCount = inputText.trim() ? inputText.trim().split(/\s+/).length : 0;
  const isWordCountValid = wordCount >= minWords;
  const showClassifier = roomType !== 'ALL_HUMAN';

  // Autoscroll on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isBotTyping]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isWordCountValid) return;
    sendMessage(inputText);
    setInputText('');
  };

  return (
    <div className="tactical-panel rounded-2xl border dark:border-slate-700/80 border-slate-200 flex flex-col h-[580px] overflow-hidden shadow-sm">
      {/* Tactical Dialogue Header */}
      <div className="p-3.5 border-b dark:border-slate-800 border-slate-200 dark:bg-slate-950 bg-slate-50 flex items-center justify-between">
        <div className="flex items-center gap-2.5 text-xs font-mono text-amber-500 font-bold">
          <MessageSquare size={16} />
          <span className="uppercase tracking-widest font-black">LIVE INTERROGATION TRANSCRIPT</span>
        </div>
        <div className="text-[11px] font-mono dark:text-slate-300 text-slate-600 flex items-center gap-2 font-bold">
          <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
          <span>{messages.length} LOGS RECORDED</span>
        </div>
      </div>

      {/* Messages Stream */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4">
        {messages.map((msg) => {
          if (msg.isSystem) {
            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`p-3.5 rounded-xl text-xs font-mono border ${
                  msg.isQuestion
                    ? 'dark:bg-amber-500/15 dark:border-amber-500/50 dark:text-amber-200 bg-amber-50 border-amber-300 text-amber-900 shadow-sm'
                    : 'dark:bg-slate-950 dark:border-slate-800 dark:text-slate-200 bg-slate-100 border-slate-200 text-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1 opacity-90 text-[10px] font-bold">
                  <span>OFFICIAL DISPATCH // {msg.timestamp}</span>
                  {msg.tier && <span className="text-amber-500 font-black">TIER {msg.tier} INQUIRY</span>}
                </div>
                <div className="leading-relaxed font-bold">{msg.content}</div>
              </motion.div>
            );
          }

          const avatar = getAvatarById(msg.avatarId);
          const isUser = msg.isUser;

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
                    : 'dark:bg-slate-950 dark:border-slate-700 dark:text-slate-100 bg-white border-slate-200 text-slate-900 rounded-tl-none shadow-sm'
                }`}
              >
                <div className="flex items-center justify-between gap-3 mb-2 text-[11px] font-mono dark:text-slate-300 text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <span className="font-extrabold dark:text-white text-slate-900 font-display">
                      {msg.senderName}
                    </span>
                    <span className="text-amber-500 dark:text-amber-400 font-semibold">
                      ({avatar.callsign || 'AGENT'})
                    </span>
                    {msg.personalityIcon && (
                      <span className="text-xs ml-0.5" title="Psychological Archetype">{msg.personalityIcon}</span>
                    )}
                  </div>
                  <span className="text-[10px] font-semibold">{msg.timestamp}</span>
                </div>

                <div className="font-sans text-sm font-medium leading-normal">{msg.content}</div>

                {/* Score & Latency Tag */}
                {showClassifier && msg.pickScore !== undefined && (
                  <div className="mt-3 pt-2 border-t dark:border-slate-800 border-slate-100 flex items-center justify-between text-[11px] font-mono">
                    <span className="dark:text-slate-300 text-slate-500 font-medium">Latency: {msg.responseTimeSec || 2.5}s</span>
                    <span
                      className={`font-black ${
                        msg.pickScore >= 60
                          ? 'text-rose-500 dark:text-rose-400'
                          : msg.pickScore >= 30
                          ? 'text-amber-500 dark:text-amber-400'
                          : 'text-emerald-500 dark:text-emerald-400'
                      }`}
                    >
                      Cadence Score: {msg.pickScore}%
                    </span>
                  </div>
                )}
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
            <span className="font-bold">{typingBotName} is formulating statement...</span>
            <div className="flex gap-1 ml-1">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-bounce" style={{ animationDelay: '0ms' }}></span>
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-bounce" style={{ animationDelay: '150ms' }}></span>
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-bounce" style={{ animationDelay: '300ms' }}></span>
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Box with Practical Word Constraint Validation */}
      <form onSubmit={handleSubmit} className="p-3.5 border-t dark:border-slate-800 border-slate-200 dark:bg-slate-950 bg-slate-50 space-y-2">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="dark:text-slate-300 text-slate-700 font-semibold">
            Statement Length: <span className={isWordCountValid ? 'text-emerald-500 dark:text-emerald-400 font-black' : 'text-amber-500 font-black'}>{wordCount}</span> / {minWords} words required
          </span>
          {!isWordCountValid && (
            <span className="text-amber-500 dark:text-amber-400 flex items-center gap-1 text-[11px] font-bold">
              <AlertCircle size={13} />
              Need {minWords - wordCount} more word{minWords - wordCount === 1 ? '' : 's'}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={`Draft your statement (Min ${minWords} words to submit)...`}
            className="flex-1 px-4 py-3 rounded-xl dark:bg-slate-900 bg-white border dark:border-slate-700 border-slate-300 dark:text-white text-slate-900 placeholder-slate-400 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-xs font-mono font-medium transition-all"
          />
          <motion.button
            type="submit"
            whileHover={{ scale: isWordCountValid ? 1.04 : 1 }}
            whileTap={{ scale: isWordCountValid ? 0.96 : 1 }}
            disabled={!isWordCountValid}
            className={`px-5 py-3 rounded-xl font-mono text-xs font-black flex items-center gap-2 transition-all ${
              isWordCountValid
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-tactical-gold cursor-pointer'
                : 'dark:bg-slate-800 bg-slate-200 dark:text-slate-400 text-slate-400 cursor-not-allowed'
            }`}
          >
            <span>DISPATCH</span>
            <Send size={13} />
          </motion.button>
        </div>
      </form>
    </div>
  );
};
