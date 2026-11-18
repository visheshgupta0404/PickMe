import { useEffect } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Home } from 'lucide-react';
import { useGame } from '../context/GameContext';

// Keep navigation changes separate from room/socket updates.
export function RouteExperience() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.getElementById('main-content')?.focus({ preventScroll: true });
    const titles = { '/': 'Find the hidden AI', '/create': 'Create a room', '/join': 'Join a room', '/lobby': 'Waiting room', '/chamber': 'Your match', '/debrief': 'Match results', '/rules': 'How to play', '/privacy': 'Privacy and safety', '/showcase': 'AI project showcase' };
    document.title = `${titles[pathname] || 'Page not found'} · PickMe`;
  }, [pathname]);
  return null;
}

export function RoomRoute({ stage, children }) {
  const { hasActiveRoom, isRecovering, gameStatus, resetGame } = useGame();
  const { pathname } = useLocation();
  if (isRecovering) return <div className="route-state" role="status"><span className="status-dot" />Restoring your room…</div>;
  if (stage === 'entry') {
    if (!hasActiveRoom) return children;
    const target = gameStatus === 'LOBBY' ? '/lobby' : gameStatus === 'IN_PROGRESS' ? '/chamber' : '/debrief';
    return <section className="route-state flex-col text-center">
      <span className="eyebrow">You already have a room</span>
      <h1 className="text-3xl font-bold">Keep your place.</h1>
      <p className="max-w-md text-sm text-slate-500 dark:text-slate-400">Return to your room, or leave it before {pathname === '/create' ? 'creating' : 'joining'} another one.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link className="game-button game-button-primary" to={target}>Back to my room</Link>
        <button type="button" className="game-button game-button-secondary" onClick={resetGame}>Leave and {pathname === '/create' ? 'create a room' : 'join another room'}</button>
      </div>
    </section>;
  }
  if (!hasActiveRoom) return <Navigate to="/join" replace />;
  if (stage !== 'lobby' && gameStatus === 'LOBBY') return <Navigate to="/lobby" replace />;
  if (stage === 'lobby' && gameStatus !== 'LOBBY') return <Navigate to={gameStatus === 'IN_PROGRESS' ? '/chamber' : '/debrief'} replace />;
  if (stage === 'results' && gameStatus === 'IN_PROGRESS') return <Navigate to="/chamber" replace />;
  return children;
}

export function NotFoundPage() {
  return <section className="route-state flex-col text-center">
    <span className="eyebrow">404 · Wrong turn</span>
    <h1 className="text-3xl font-bold">This room does not exist.</h1>
    <p className="text-slate-500 dark:text-slate-400">Check the link, or join using a room code.</p>
    <div className="flex flex-wrap justify-center gap-3">
      <Link className="game-button game-button-primary" to="/"><Home size={18} />Go home</Link>
      <Link className="game-button game-button-secondary" to="/join"><ArrowLeft size={18} />Join a room</Link>
    </div>
  </section>;
}
