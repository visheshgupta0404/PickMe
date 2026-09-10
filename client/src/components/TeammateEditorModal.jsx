import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AVATAR_PRESETS, getAvatarById } from '../data/avatars';
import { PERSONALITIES, generateClassyPersona } from '../data/names';
import { X, Dices, UserCheck, Sparkles, Bot, Shield, Check } from 'lucide-react';

export const TeammateEditorModal = ({ teammate, isOpen, onClose, onSave, onRandomizeSingle }) => {
  if (!isOpen || !teammate) return null;

  const [name, setName] = useState(teammate.name || '');
  const [title, setTitle] = useState(teammate.title || '');
  const [avatarId, setAvatarId] = useState(teammate.avatarId || 'avatar_noir_fedora');
  const [personalityId, setPersonalityId] = useState(teammate.personalityId || 'analytical');
  const [slotType, setSlotType] = useState(teammate.slotType || 'BOT');

  const handleRandomizeAlias = () => {
    const persona = generateClassyPersona();
    setName(persona.name);
    setTitle(persona.title);
    setPersonalityId(persona.personalityId);
  };

  const handleSave = () => {
    const selectedPersonality = PERSONALITIES.find(p => p.id === personalityId) || PERSONALITIES[0];
    onSave(teammate.id, {
      name,
      title,
      avatarId,
      personalityId,
      personalityLabel: selectedPersonality.label,
      personalityIcon: selectedPersonality.icon,
      quirk: selectedPersonality.quirk,
      slotType
    });
    onClose();
  };

  const currentAvatar = getAvatarById(avatarId);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 20 }}
          className="tactical-panel rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-6 my-8 border dark:border-amber-500/40 border-amber-500/50 shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b dark:border-slate-800 border-slate-200 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl dark:bg-game-dark bg-amber-100 border dark:border-amber-500/30 border-amber-300 text-amber-600 dark:text-amber-400">
                {currentAvatar.emoji}
              </div>
              <div>
                <h3 className="text-xl font-black font-display dark:text-white text-slate-900">
                  Custom Dossier: {name || 'Operative'}
                </h3>
                <p className="text-xs font-mono dark:text-slate-300 text-slate-600 font-semibold">
                  Chamber Seat Assignment & Psychological Archetype
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl dark:bg-slate-900 dark:hover:bg-slate-800 bg-slate-100 hover:bg-slate-200 dark:text-slate-300 text-slate-700 transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          {/* Quick Randomize Button */}
          <div className="flex items-center justify-between bg-amber-500/10 dark:border-amber-500/30 border-amber-500/40 border rounded-2xl p-4">
            <div className="flex items-center gap-2 text-xs font-mono dark:text-amber-300 text-amber-800 font-bold">
              <Sparkles size={16} className="text-amber-500" />
              <span>Generate New Classy Persona for this Seat</span>
            </div>
            <button
              type="button"
              onClick={handleRandomizeAlias}
              className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-mono font-black flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
            >
              <Dices size={14} />
              <span>Randomize Identity</span>
            </button>
          </div>

          {/* Inputs: Name and Title */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-mono dark:text-slate-200 text-slate-700 font-bold block mb-1.5 uppercase tracking-wider">
                Operative Alias
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Alistair Sinclair"
                className="w-full px-4 py-3 rounded-xl dark:bg-game-dark bg-slate-100 border dark:border-slate-700 border-slate-300 dark:text-white text-slate-900 font-mono text-sm font-bold focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all"
              />
            </div>

            <div>
              <label className="text-xs font-mono dark:text-slate-200 text-slate-700 font-bold block mb-1.5 uppercase tracking-wider">
                Cover Role / Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Syndicate Archivist"
                className="w-full px-4 py-3 rounded-xl dark:bg-game-dark bg-slate-100 border dark:border-slate-700 border-slate-300 dark:text-white text-slate-900 font-mono text-sm font-bold focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all"
              />
            </div>
          </div>

          {/* Avatar Selector Mini Grid */}
          <div className="space-y-2">
            <label className="text-xs font-mono dark:text-slate-200 text-slate-700 font-bold block uppercase tracking-wider">
              Select Profile Persona Avatar
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
              {AVATAR_PRESETS.map((av) => {
                const isAvSelected = avatarId === av.id;
                return (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => setAvatarId(av.id)}
                    className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                      isAvSelected
                        ? 'dark:bg-amber-500/20 dark:border-amber-400 dark:text-amber-300 bg-amber-100 border-amber-500 text-amber-800 shadow-sm ring-1 ring-amber-400'
                        : 'dark:bg-slate-900/80 dark:border-slate-800 bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="text-2xl">{av.emoji}</span>
                    <span className="text-[10px] font-mono font-bold truncate max-w-full">{av.callsign}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Behavioral Personality / Quirk Archetype */}
          <div className="space-y-2">
            <label className="text-xs font-mono dark:text-slate-200 text-slate-700 font-bold block uppercase tracking-wider">
              Psychological Archetype & Dialogue Quirks
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {PERSONALITIES.map((p) => {
                const isPSelected = personalityId === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPersonalityId(p.id)}
                    className={`p-3 rounded-xl border text-left flex items-start gap-2.5 transition-all cursor-pointer ${
                      isPSelected
                        ? 'dark:bg-game-dark dark:border-amber-400 dark:text-white bg-amber-50 border-amber-500 text-slate-900 ring-1 ring-amber-400 shadow-sm'
                        : 'dark:bg-slate-900/60 dark:border-slate-800 bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="text-xl">{p.icon}</span>
                    <div className="flex-1">
                      <div className="font-mono text-xs font-bold dark:text-slate-100 text-slate-900 flex items-center justify-between">
                        <span>{p.label}</span>
                        {isPSelected && <Check size={14} className="text-amber-500" />}
                      </div>
                      <p className="text-[11px] dark:text-slate-300 text-slate-600 font-sans mt-0.5 leading-tight">
                        {p.quirk}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Slot Type Toggle: Bot Suspect vs Human Player Slot */}
          <div className="flex items-center justify-between p-3.5 rounded-xl dark:bg-slate-950 bg-slate-100 border dark:border-slate-800 border-slate-300">
            <div className="flex items-center gap-2">
              <Bot size={16} className="text-amber-500" />
              <div>
                <div className="text-xs font-mono font-bold dark:text-slate-100 text-slate-900">
                  Seat Controller Type
                </div>
                <div className="text-[11px] font-mono dark:text-slate-300 text-slate-600">
                  {slotType === 'BOT' ? 'AI Persona Suspect (Simulated Dialogue)' : 'Open Slot for Joining Human Player'}
                </div>
              </div>
            </div>

            <div className="flex gap-1 bg-slate-200 dark:bg-slate-900 p-1 rounded-lg font-mono text-xs">
              <button
                type="button"
                onClick={() => setSlotType('BOT')}
                className={`px-3 py-1.5 rounded-md font-bold transition-all cursor-pointer ${
                  slotType === 'BOT'
                    ? 'bg-amber-500 text-slate-950'
                    : 'dark:text-slate-400 text-slate-600 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                AI Bot
              </button>
              <button
                type="button"
                onClick={() => setSlotType('HUMAN_OPEN')}
                className={`px-3 py-1.5 rounded-md font-bold transition-all cursor-pointer ${
                  slotType === 'HUMAN_OPEN'
                    ? 'bg-amber-500 text-slate-950'
                    : 'dark:text-slate-400 text-slate-600 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Human Slot
              </button>
            </div>
          </div>

          {/* Footer Save / Cancel Actions */}
          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3.5 rounded-xl border dark:border-slate-700 border-slate-300 dark:bg-slate-950 bg-slate-100 dark:text-slate-200 text-slate-700 font-mono text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-900 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="flex-1 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono text-xs font-black flex items-center justify-center gap-2 shadow-tactical-gold transition-all cursor-pointer"
            >
              <UserCheck size={16} />
              <span>Save Operative Dossier</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
