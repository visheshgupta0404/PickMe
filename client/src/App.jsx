import React from 'react';
import { PrivacyPage } from './pages/PrivacyPage';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { HomePage } from './pages/HomePage';
import { RouteExperience, RoomRoute, NotFoundPage } from './components/RouteExperience';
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
        <a className="skip-link" href="#main-content">Skip to content</a>
        <Navbar />
        <RouteExperience />

        <main id="main-content" tabIndex={-1} className="flex-1 w-full outline-none">
          <Routes>
            {/* ── Home ── */}
            <Route path="/" element={<HomePage />} />

            {/* ── Mode selection flow ── */}
            <Route path="/play" element={<Navigate to="/create" replace />} />
            <Route path="/play/solo" element={<Navigate to="/play" replace />} />
            <Route path="/play/ai" element={<Navigate to="/create" replace />} />
            <Route path="/play/friends" element={<Navigate to="/play" replace />} />

            {/* ── Room management ── */}
            <Route path="/create" element={<RoomRoute stage="entry"><CreateRoomPage /></RoomRoute>} />
            <Route path="/join" element={<RoomRoute stage="entry"><JoinRoomPage /></RoomRoute>} />
            <Route path="/lobby" element={<RoomRoute stage="lobby"><LobbyPage /></RoomRoute>} />
            <Route path="/lobby/:roomId" element={<RoomRoute stage="lobby"><LobbyPage /></RoomRoute>} />

            {/* ── Game & results ── */}
            <Route path="/chamber" element={<RoomRoute stage="match"><InterrogationPage /></RoomRoute>} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/rules" element={<RulesPage />} />
            <Route path="/debrief" element={<RoomRoute stage="results"><DebriefPage /></RoomRoute>} />

            {/* ── Fallback ── */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>

        <footer className="py-5 border-t transition-colors duration-200 dark:border-game-border/80 dark:bg-game-dark/95 bg-white border-slate-200 text-center text-sm font-mono dark:text-slate-500 text-slate-400 flex flex-wrap items-center justify-center gap-4 px-4">
          <span>PICKME · BETA</span>
          <span className="hidden sm:inline opacity-40">•</span>
          <span className="text-amber-500 font-bold">Find the hidden AI</span>
          <span className="hidden sm:inline opacity-40">•</span>
          <Link className="text-link" to="/privacy">Privacy &amp; player safety</Link>
        </footer>
      </div>
    </Router>
  );
}

export default function App() {
  return <AppContent />;
}
