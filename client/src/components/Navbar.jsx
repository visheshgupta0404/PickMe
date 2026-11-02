import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Sun, Moon, Shield, Volume2, VolumeX, Menu, X, ArrowRight } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useGame } from '../context/GameContext';
import { sounds } from '../utils/soundEffects';

const links = [{ to: '/create', label: 'Create room' }, { to: '/join', label: 'Join room' }, { to: '/rules', label: 'How to play' }];

export const Navbar = () => {
  const { toggleTheme, isDark } = useTheme();
  const { gameStatus, hasActiveRoom, isAudioMuted, toggleAudio } = useGame();
  const [menuOpen, setMenuOpen] = useState(false);
  const resume = gameStatus === 'LOBBY' ? '/lobby' : gameStatus === 'IN_PROGRESS' ? '/chamber' : '/debrief';
  const toggleSound = () => { toggleAudio(); if (isAudioMuted) sounds.playClick(); };
  const closeMenu = () => setMenuOpen(false);
  return <header className="site-header">
    <div className="site-header-inner">
      <Link to="/" className="brand" aria-label="PickMe home" onClick={closeMenu}>
        <span className="brand-icon"><Shield size={21} /></span>
        <span className="text-xl font-black tracking-tight">Pick<span className="text-amber-500">Me</span><span className="beta-label">BETA</span></span>
      </Link>
      <nav aria-label="Main navigation" className="hidden md:flex items-center gap-1">
        {links.map(link => <NavLink key={link.to} to={link.to} className={({ isActive }) => `nav-item ${isActive ? 'nav-item-active' : ''}`}>{link.label}</NavLink>)}
      </nav>
      <div className="flex items-center gap-1.5 sm:gap-2">
        {hasActiveRoom && <Link to={resume} onClick={closeMenu} className="game-button game-button-primary resume-button"><span className="hidden sm:inline">Back to </span>{gameStatus === 'LOBBY' ? 'Room' : gameStatus === 'IN_PROGRESS' ? 'Match' : 'Results'}<ArrowRight size={15} /></Link>}
        <button type="button" className="icon-button" onClick={toggleSound} aria-label={isAudioMuted ? 'Turn sound on' : 'Mute all sound'} aria-pressed={isAudioMuted} title={isAudioMuted ? 'Turn sound on' : 'Mute all sound'}>{isAudioMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}</button>
        <button type="button" className="icon-button" onClick={toggleTheme} aria-label={`Use ${isDark ? 'light' : 'dark'} theme`} title={`Use ${isDark ? 'light' : 'dark'} theme`}>{isDark ? <Sun size={18} /> : <Moon size={18} />}</button>
        <button type="button" className="icon-button md:!hidden" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} aria-controls="mobile-navigation" onClick={() => setMenuOpen(value => !value)} onKeyDown={event => { if (event.key === 'Escape') setMenuOpen(false); }}>{menuOpen ? <X size={20} /> : <Menu size={20} />}</button>
      </div>
    </div>
    {menuOpen && <nav id="mobile-navigation" aria-label="Mobile navigation" className="mobile-navigation md:hidden" onKeyDown={event => { if (event.key === 'Escape') setMenuOpen(false); }}>
      <NavLink to="/" end className="nav-item" onClick={closeMenu}>Home</NavLink>
      {links.map(link => <NavLink key={link.to} to={link.to} onClick={closeMenu} className={({ isActive }) => `nav-item ${isActive ? 'nav-item-active' : ''}`}>{link.label}</NavLink>)}
    </nav>}
  </header>;
};
