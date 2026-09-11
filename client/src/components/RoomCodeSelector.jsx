import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  KeyRound,
  Dices,
  Copy,
  Check,
  Sparkles,
  Shield,
  Hash,
  Terminal,
  RefreshCw,
  Lock,
  Unlock
} from 'lucide-react';
import {
  ROOM_PRESETS,
  generateRandomRoomCode,
  generateRandomPasscode,
  getQuickCodenameSuggestions
} from '../data/roomCodes';

export const RoomCodeSelector = ({
  roomId,
  setRoomId,
  roomPassword,
  setRoomPassword,
  className = ''
}) => {
  const [selectedPreset, setSelectedPreset] = useState('TACTICAL');
  const [suggestions, setSuggestions] = useState(() => getQuickCodenameSuggestions());
  const [copied, setCopied] = useState(false);
  const [isRotating, setIsRotating] = useState(false);

  const handleRandomizeCode = () => {
    setIsRotating(true);
    const newCode = generateRandomRoomCode(selectedPreset);
    setRoomId(newCode);
    setSuggestions(getQuickCodenameSuggestions());
    setTimeout(() => setIsRotating(false), 400);
  };

  const handleSelectPreset = (presetId) => {
    setSelectedPreset(presetId);
    const newCode = generateRandomRoomCode(presetId);
    setRoomId(newCode);
  };

  const handleRandomizePasscode = () => {
    const newPass = generateRandomPasscode();
    setRoomPassword(newPass);
  };

  const handleCopyInvite = () => {
    navigator.clipboard.writeText(`Room: ${roomId} | Passcode: ${roomPassword}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRoomIdChange = (e) => {
    const val = e.target.value;
    // Auto-clean spaces to hyphens and uppercase for clean codenames
    const cleaned = val.toUpperCase().replace(/\s+/g, '-');
    setRoomId(cleaned);
  };

  return (
    <div className={`tactical-panel rounded-2xl p-6 space-y-5 ${className}`}>
      {/* Section Header */}
      <div className="flex items-center justify-between pb-3 border-b dark:border-slate-800 border-slate-200">
        <div className="flex items-center gap-2">
          <KeyRound size={17} className="text-amber-500" />
          <h3 className="font-display font-black text-sm uppercase tracking-wider dark:text-white text-slate-900">
            Chamber Codename & Security Passcode
          </h3>
        </div>

        <button
          type="button"
          onClick={handleRandomizeCode}
          className="text-xs font-mono font-bold text-amber-500 dark:text-amber-400 hover:underline flex items-center gap-1.5 cursor-pointer"
          title="Generate fresh random room codename"
        >
          <Dices size={14} className={isRotating ? 'animate-spin' : ''} />
          <span>Randomize All</span>
        </button>
      </div>

      {/* Preset Theme Selector Tabs */}
      <div className="space-y-1.5">
        <label className="text-[11px] font-mono dark:text-slate-300 text-slate-600 font-bold block">
          Codename Preset Style
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {ROOM_PRESETS.map((preset) => {
            const isSelected = selectedPreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPreset(preset.id)}
                className={`py-2 px-2.5 rounded-xl font-mono text-left transition-all border flex items-center gap-2 cursor-pointer ${
                  isSelected
                    ? 'dark:bg-game-dark dark:border-amber-400 dark:text-amber-400 bg-amber-50 border-amber-500 text-amber-800 shadow-sm ring-1 ring-amber-400/50'
                    : 'dark:bg-slate-950/60 dark:border-slate-800 dark:text-slate-300 bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="text-base">{preset.icon}</span>
                <div className="min-w-0">
                  <div className="text-[11px] font-extrabold truncate">{preset.label.split(' ')[0]}</div>
                  <div className="text-[9px] opacity-70 truncate">{preset.example}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Editable Fields Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
        {/* Room ID Custom Input (7 cols) */}
        <div className="sm:col-span-7 space-y-1">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-mono dark:text-slate-200 text-slate-700 font-bold">
              Custom Room Codename
            </label>
            <span className="text-[10px] font-mono text-amber-500 font-bold">
              Editable • Any Name
            </span>
          </div>

          <div className="relative">
            <input
              type="text"
              value={roomId}
              onChange={handleRoomIdChange}
              placeholder="e.g. VIPER-42 or SHADOW-X7"
              className="w-full pl-4 pr-10 py-3 rounded-xl dark:bg-game-dark bg-slate-100 border-2 dark:border-amber-500/50 border-amber-500/60 font-mono text-sm font-black text-amber-500 dark:text-amber-400 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50 shadow-inner uppercase tracking-wide"
            />
            <button
              type="button"
              onClick={handleRandomizeCode}
              title="Roll fresh codename"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg dark:hover:bg-slate-800 hover:bg-slate-200 text-amber-500 transition-colors cursor-pointer"
            >
              <RefreshCw size={14} className={isRotating ? 'animate-spin' : ''} />
            </button>
          </div>
        </div>

        {/* Passcode Custom Input (5 cols) */}
        <div className="sm:col-span-5 space-y-1">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-mono dark:text-slate-200 text-slate-700 font-bold">
              Passcode (Optional)
            </label>
            <button
              type="button"
              onClick={handleRandomizePasscode}
              className="text-[10px] font-mono text-emerald-500 font-bold hover:underline cursor-pointer flex items-center gap-0.5"
            >
              <Dices size={10} />
              <span>Roll PIN</span>
            </button>
          </div>

          <input
            type="text"
            value={roomPassword}
            onChange={(e) => setRoomPassword(e.target.value)}
            placeholder="e.g. 4821"
            className="w-full px-3.5 py-3 rounded-xl dark:bg-game-dark bg-slate-100 border dark:border-slate-700 border-slate-300 font-mono text-sm font-extrabold text-emerald-500 dark:text-emerald-400 focus:outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      {/* Quick Suggestions Chips */}
      <div className="space-y-1.5 pt-1">
        <span className="text-[10px] font-mono dark:text-slate-400 text-slate-500 font-bold block">
          Quick Suggested Codenames (1-Click Apply):
        </span>
        <div className="flex flex-wrap gap-1.5">
          {suggestions.map((suggestion, sIdx) => {
            const isCurrent = roomId === suggestion;
            return (
              <button
                key={sIdx}
                type="button"
                onClick={() => setRoomId(suggestion)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold transition-all border cursor-pointer ${
                  isCurrent
                    ? 'dark:bg-amber-500 dark:text-slate-950 bg-amber-600 text-white border-amber-500'
                    : 'dark:bg-slate-900 bg-slate-100 border-slate-300 dark:border-slate-800 dark:text-slate-300 text-slate-700 hover:border-amber-400 hover:text-amber-500'
                }`}
              >
                {suggestion}
              </button>
            );
          })}
        </div>
      </div>

      {/* Copy Invite & Live Frequency Status */}
      <div className="pt-2 border-t dark:border-slate-800 border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 text-[11px] font-mono dark:text-slate-300 text-slate-600 font-semibold truncate">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse flex-shrink-0" />
          <span className="truncate">
            Tactical Code: <strong className="text-amber-500 font-mono">{roomId || 'CHAMBER'}</strong> (PIN: <strong className="text-emerald-500">{roomPassword || 'None'}</strong>)
          </span>
        </div>

        <button
          type="button"
          onClick={handleCopyInvite}
          className="px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold border dark:border-slate-700 border-slate-300 dark:bg-game-dark bg-slate-100 dark:text-amber-400 text-amber-800 hover:border-amber-400 flex items-center gap-1.5 cursor-pointer shadow-sm transition-all flex-shrink-0"
        >
          {copied ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
          <span>{copied ? 'COPIED TO CLIPBOARD' : 'COPY INVITE'}</span>
        </button>
      </div>
    </div>
  );
};
