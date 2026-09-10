import React from 'react';
import { motion } from 'framer-motion';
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
import { Users, Radio } from 'lucide-react';

export const InterrogationRoom = () => {
  const { suspects, setActiveAccuseModal, teamSize } = useGame();

  const activeSuspectsCount = suspects.filter(s => !s.isCleared).length;

  return (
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
            <span>Click '👁️' for dossier or 'Accuse' to trigger Pick</span>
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

      {/* 4. Live Multi-Party Discussion Feed & Participant Presence Dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Discussion Chat Feed (8 Cols) */}
        <div className="lg:col-span-8">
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
  );
};
