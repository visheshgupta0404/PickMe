import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { HomePage } from './pages/HomePage';
import { CreateRoomPage } from './pages/CreateRoomPage';
import { JoinRoomPage } from './pages/JoinRoomPage';
import { LobbyPage } from './pages/LobbyPage';
import { InterrogationPage } from './pages/InterrogationPage';
import { RulesPage } from './pages/RulesPage';
import { DebriefPage } from './pages/DebriefPage';

export function AppContent() {
  return (
    <Router>
      <div className="min-h-screen flex flex-col justify-between transition-colors duration-200">
        <Navbar />

        <main className="flex-1 w-full">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/create" element={<CreateRoomPage />} />
            <Route path="/join" element={<JoinRoomPage />} />
            <Route path="/lobby" element={<LobbyPage />} />
            <Route path="/lobby/:roomId" element={<LobbyPage />} />
            <Route path="/chamber" element={<InterrogationPage />} />
            <Route path="/rules" element={<RulesPage />} />
            <Route path="/debrief" element={<DebriefPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        {/* Tactical Global Footer */}
        <footer className="py-6 border-t transition-colors duration-200 dark:border-game-border/80 dark:bg-game-dark/95 bg-white border-slate-200 text-center text-xs font-mono dark:text-slate-500 text-slate-500 flex flex-wrap items-center justify-center gap-4 px-4">
          <span>PICKME // DUAL-AI INTERROGATION ENGINE</span>
          <span className="hidden sm:inline opacity-40">•</span>
          <span className="text-amber-500 font-bold">SEMESTER-5 AI CAPSTONE RESEARCH</span>
          <span className="hidden sm:inline opacity-40">•</span>
          <span className="opacity-75">TURING TEST & CSP ARCHITECTURE</span>
        </footer>
      </div>
    </Router>
  );
}

export default function App() {
  return <AppContent />;
}
