import { Link } from 'react-router-dom';
import { ArrowRight, KeyRound, MessageCircle, Search, Target, Users } from 'lucide-react';
import { useGame } from '../context/GameContext';

const steps = [
  { icon: MessageCircle, title: 'Start a conversation', text: 'Ask about everyday life. Everyone answers under a new name.' },
  { icon: Search, title: 'Look for clues', text: 'Compare answers. Ask a follow-up when something feels wrong.' },
  { icon: Target, title: 'Make your pick', text: 'Find the AI to win. A wrong pick costs your team one strike.' }
];

export const HomePage = () => {
  const { hasActiveRoom, gameStatus } = useGame();
  const resume = gameStatus === 'LOBBY' ? '/lobby' : gameStatus === 'IN_PROGRESS' ? '/chamber' : '/debrief';
  return <div className="landing-shell">
    {hasActiveRoom && <div className="resume-banner"><span><span className="status-dot" />Your {gameStatus === 'LOBBY' ? 'room is waiting' : gameStatus === 'IN_PROGRESS' ? 'match is still running' : 'match results are ready'}.</span><Link to={resume}>Back to {gameStatus === 'LOBBY' ? 'room' : gameStatus === 'IN_PROGRESS' ? 'match' : 'results'}<ArrowRight size={16} /></Link></div>}
    <section className="landing-hero" aria-labelledby="hero-heading">
      <div className="hero-copy">
        <span className="eyebrow"><span className="status-dot" />A game of trust and good questions</span>
        <h1 id="hero-heading">Someone here<br />is <span>not human.</span></h1>
        <p>Bring your friends. One hidden AI joins the chat.<br className="hidden sm:block" /> Can you find it before your strikes run out?</p>
        <div className="hero-actions">
          <Link className="game-button game-button-primary" to="/create">Create a room<ArrowRight size={18} /></Link>
          <Link className="game-button game-button-secondary" to="/join"><KeyRound size={18} />Join with a code</Link>
        </div>
        <div className="hero-details"><span><Users size={16} />Play with friends</span><span>One hidden AI</span><span>New names each match</span></div>
      </div>
      <div className="room-preview" aria-label="Example game preview. These are sample players, not a live room.">
        <div className="preview-heading"><span><span className="status-dot" />The room</span><span className="preview-tag">PREVIEW</span></div>
        <div className="preview-players">{['A', 'B', 'C', '?'].map((letter, index) => <div key={letter} className={`preview-player preview-player-${index}`}><span>{letter}</span><small>Agent {index + 1}</small></div>)}</div>
        <div className="preview-message"><span className="preview-speaker">Agent 2</span><p>What did you do last weekend?</p></div>
        <div className="preview-message preview-message-reply"><span className="preview-speaker">Agent 4</span><p>Stayed in. Said I would clean my room. Did not.</p></div>
        <div className="preview-question"><Search size={17} /><span>Sounds human. But is it?</span></div>
      </div>
    </section>
    <section className="landing-guide" aria-labelledby="guide-heading">
      <div className="guide-heading"><div><span className="eyebrow">Simple to learn. Hard to trust.</span><h2 id="guide-heading">Three steps. One hidden AI.</h2></div><Link to="/rules" className="text-link">Read the rules<ArrowRight size={16} /></Link></div>
      <div className="guide-grid">{steps.map(({ icon: Icon, title, text }, index) => <article key={title} className="guide-card"><div className="guide-card-top"><Icon size={23} /><span>0{index + 1}</span></div><h3>{title}</h3><p>{text}</p></article>)}</div>
      <p className="beta-note">Public beta · Best played with friends. A four-seat room needs three people and one AI.</p>
    </section>
  </div>;
};
