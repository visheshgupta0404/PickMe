import React from 'react';
import { PrivacyPage } from './pages/PrivacyPage';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { HomePage } from './pages/HomePage';
import { ModeSelectPage } from './pages/ModeSelectPage';
import { AIModeSelectPage } from './pages/AIModeSelectPage';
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
            {/* ── Home ── */}
            <Route path="/" element={<HomePage />} />

            {/* ── Mode selection flow ── */}
            <Route path="/play" element={<ModeSelectPage />} />
            <Route path="/play/solo" element={<Navigate to="/play" replace />} />
            <Route path="/play/ai" element={<AIModeSelectPage />} />
            <Route path="/play/friends" element={<Navigate to="/play" replace />} />

            {/* ── Room management ── */}
            <Route path="/create" element={<CreateRoomPage />} />
            <Route path="/join" element={<JoinRoomPage />} />
            <Route path="/lobby" element={<LobbyPage />} />
            <Route path="/lobby/:roomId" element={<LobbyPage />} />

            {/* ── Game & results ── */}
            <Route path="/chamber" element={<InterrogationPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/rules" element={<RulesPage />} />
            <Route path="/debrief" element={<DebriefPage />} />

            {/* ── Fallback ── */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        <footer className="py-5 border-t transition-colors duration-200 dark:border-game-border/80 dark:bg-game-dark/95 bg-white border-slate-200 text-center text-sm font-mono dark:text-slate-500 text-slate-400 flex flex-wrap items-center justify-center gap-4 px-4">
          <span>PICKME 🇮🇳</span>
          <span className="hidden sm:inline opacity-40">•</span>
          <span className="text-amber-500 font-bold">Desi Social Deduction Game</span>
          <span className="hidden sm:inline opacity-40">•</span>
          <a className="underline" href="/privacy">Privacy &amp; player safety</a>
        </footer>
      </div>
    </Router>
  );
}

export default function App() {
  return <AppContent />;
}
