export const AVATAR_PRESETS = [
  {
    id: 'avatar_noir_fedora',
    name: 'Julian Vance',
    callsign: 'SHADOW-01',
    role: 'Senior Inquisitor',
    emoji: '🕵️‍♂️',
    color: '#e5a93c', // Tactical Gold
    badge: 'CLEARANCE LEVEL 5',
    department: 'Special Investigations Bureau',
    traits: ['Calculated', 'Skeptical', 'Keen Observer'],
    description: 'Watches vocal cadence and pupil dilation from beneath a tailored charcoal fedora.'
  },
  {
    id: 'avatar_cyber_monocle',
    name: 'Damian Cross',
    callsign: 'CIPHER-04',
    role: 'Neural Cryptographer',
    emoji: '🧐',
    color: '#38bdf8', // Ice Cyan
    badge: 'CLEARANCE LEVEL 4',
    department: 'Cybernetics & Logic Division',
    traits: ['Analytical', 'Cold', 'Syntax Expert'],
    description: 'Armed with an augmented optical monocle analyzing lexical diversity in real time.'
  },
  {
    id: 'avatar_velvet_mask',
    name: 'Vivienne DuPont',
    callsign: 'MASK-09',
    role: 'High-Court Envoy',
    emoji: '🎭',
    color: '#f59e0b', // Amber Gold
    badge: 'DIPLOMATIC IMMUNITY',
    department: 'Executive Chancellery',
    traits: ['Poised', 'Enigmatic', 'Rhetorical'],
    description: 'Conceals genuine emotional reactions behind a polished porcelain half-mask.'
  },
  {
    id: 'avatar_trenchcoat_agent',
    name: 'Genevieve Mercer',
    callsign: 'RAVEN-07',
    role: 'Field Operative',
    emoji: '🧥',
    color: '#10b981', // Emerald Tactical
    badge: 'SPECIAL FORCES',
    department: 'Tactical Reconnaissance',
    traits: ['Intuitive', 'Direct', 'Unflappable'],
    description: 'Hardened by black-ops counter-intelligence and high-stakes criminal interrogations.'
  },
  {
    id: 'avatar_chrome_synth',
    name: 'Unit Echo-6',
    callsign: 'SYNTH-06',
    role: 'Synthetic Auxiliary',
    emoji: '🤖',
    color: '#e63946', // Tactical Crimson
    badge: 'EXPERIMENTAL PROTOTYPE',
    department: 'Artificial Cognition Lab',
    traits: ['Hyper-Precise', 'Measured', 'Adaptive'],
    description: 'A polished titanium android executing behavioral imitation subroutines.'
  },
  {
    id: 'avatar_media_inquisitor',
    name: 'Alistair Sinclair',
    callsign: 'HERALD-12',
    role: 'Investigative Chronicler',
    emoji: '🎙️',
    color: '#c084fc', // Violet Slate
    badge: 'PRESS CREDENTIALS',
    department: 'Independent Bureau of Truth',
    traits: ['Relentless', 'Articulate', 'Probing'],
    description: 'Cross-examines timeline claims looking for psychological dissonance.'
  }
];

export const getAvatarById = (id) => {
  return AVATAR_PRESETS.find(a => a.id === id) || AVATAR_PRESETS[0];
};
