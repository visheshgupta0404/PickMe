import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '../context/GameContext';
import { RoomHeader } from './RoomHeader';
import { TimerConstraintBar } from './TimerConstraintBar';
import { StrikeTracker } from './StrikeTracker';
import { SuspectCard } from './SuspectCard';
import { InterrogationChat } from './InterrogationChat';
import { PresenceTracker } from './PresenceTracker';
import { PickModal } from './PickModal';
import { EndGameModal } from './EndGameModal';
import { DossierInspectorModal } from './DossierInspectorModal';
import { PolygraphOscilloscope } from './PolygraphOscilloscope';
import { DetectiveToolbelt } from './DetectiveToolbelt';
import { Users, AlertOctagon } from 'lucide-react';
import { sounds } from '../utils/soundEffects';

export const InterrogationRoom = () => {
  const { suspects, setActiveAccuseModal, teamSize, strikesRemaining, maxStrikes, gameStatus, activeAccuseModal } = useGame();

  const [isShaking, setIsShaking] = useState(false);
  const [showRedFlash, setShowRedFlash] = useState(false);
  const [strikeAlertMessage, setStrikeAlertMessage] = useState('');
  const prevStrikesRef = useRef(strikesRemaining);

  const activeSuspectsCount = suspects.filter(s => !s.isCleared).length;

  // Detect strike loss: trigger physical screen shake, red vignette flash & audio crunch
  useEffect(() => {
    if (gameStatus === 'IN_PROGRESS' && strikesRemaining < prevStrikesRef.current && prevStrikesRef.current !== undefined) {
      setIsShaking(true);
      setShowRedFlash(true);
      sounds.playStrikeShatter();
      setStrikeAlertMessage(`⚠️ INCORRECT ACCUSATION! STRIKE LOST [${strikesRemaining} LEFT] // SEARCH SPACE PRUNED`);

      const shakeTimer = setTimeout(() => setIsShaking(false), 500);
      const flashTimer = setTimeout(() => setShowRedFlash(false), 700);
      const alertTimer = setTimeout(() => setStrikeAlertMessage(''), 3800);

      return () => {
        clearTimeout(shakeTimer);
        clearTimeout(flashTimer);
        clearTimeout(alertTimer);
      };
    }
    prevStrikesRef.current = strikesRemaining;
  }, [strikesRemaining, gameStatus]);

  return (
    <div className={`relative min-h-screen transition-all ${isShaking ? 'animate-shake' : ''}`}>
      {/* Red Warning Vignette Flash on Strike Loss */}
      {showRedFlash && (
        <div className="fixed inset-0 pointer-events-none z-40 bg-rose-600/15 backdrop-blur-[1px] animate-pulse" />
      )}

      {/* Emergency Accusation Room Lockdown Vignette */}
      {activeAccuseModal && (
        <div className="lockdown-vignette" />
      )}

      {/* Floating Tactical Emergency Alert HUD */}
      <AnimatePresence>
        {strikeAlertMessage && (
          <motion.div
            initial={{ opacity: 0, y: -30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="fixed top-18 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-2xl bg-rose-950/95 text-rose-200 border-2 border-rose-500 shadow-[0_0_35px_rgba(244,63,94,0.6)] font-mono text-xs font-black flex items-center gap-3 backdrop-blur-md max-w-lg text-center"
          >
            <AlertOctagon size={18} className="text-rose-400 shrink-0 animate-spin" />
            <span>{strikeAlertMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-8 py-5 space-y-6">
        {/* 1. Header Tactical Bar */}
        <RoomHeader />

        {/* 2. Tactical Metrics Row */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-8 lg:col-span-9">
            <TimerConstraintBar />
          </div>
          <div className="md:col-span-4 lg:col-span-3">
            <StrikeTracker />
          </div>
        </div>

        {/* 3. Suspect Lineup Grid */}
        <div>
          <div className="flex items-center justify-between mb-3 px-1">
            <div className="flex items-center gap-2 text-xs font-mono text-amber-500 uppercase tracking-widest font-bold">
              <Users size={15} />
              <span>Chamber Suspect Roster ({activeSuspectsCount} of {teamSize} Targets Active)</span>
            </div>
            <div className="text-[11px] font-mono dark:text-slate-300 text-slate-600 flex items-center gap-2 font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span>Click '🎙️ Grill' to question or 'Accuse' to issue warrant</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {suspects.map((suspect) => (
              <SuspectCard
                key={suspect.id}
                suspect={suspect}
                onPick={(target) => setActiveAccuseModal(target)}
              />
            ))}
          </div>
        </div>

        {/* 4. Tactical Perks Ribbon */}
        <DetectiveToolbelt />

        {/* 5. Live Multi-Party Discussion Feed, Polygraph & Presence Dashboard */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Discussion Chat Feed & Live Polygraph (8 Cols) */}
          <div className="lg:col-span-8 space-y-4">
            <PolygraphOscilloscope />
            <InterrogationChat />
          </div>

          {/* Live Participant Presence & Readiness Status (4 Cols) */}
          <div className="lg:col-span-4 space-y-4">
            <PresenceTracker />
          </div>
        </div>

        {/* 5. Modals */}
        <PickModal />
        <EndGameModal />
        <DossierInspectorModal />
      </div>
    </div>
  );
};
