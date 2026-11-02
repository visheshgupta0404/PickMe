export const AVATAR_PRESETS = [
  {
    id: 'avatar_noir_fedora',
    name: 'Inspector Kabir',
    callsign: 'KABIR-01',
    role: 'Lead Detective',
    emoji: '🕵️‍♂️',
    color: '#e5a93c', // Tactical Gold
    badge: 'LEAD DETECTIVE',
    department: 'Cyber Crime & Interrogation Cell',
    traits: ['Sharp Observer', 'Tea Lover', 'Team Player'],
    description: 'Catches small typing mistakes and answers that do not match before you even finish typing.'
  },
  {
    id: 'avatar_cyber_monocle',
    name: 'Techie Rohan',
    callsign: 'ROHAN-04',
    role: 'Cyber Hacker',
    emoji: '🧐',
    color: '#38bdf8', // Ice Cyan
    badge: 'TECH SPECIALIST',
    department: 'Campus Hackathon Crew',
    traits: ['Fast Typer', 'Wi-Fi Tracker', 'Night Owl'],
    description: 'Analyzes typing speed, response time, and suspicious robotic patterns in real time.'
  },
  {
    id: 'avatar_velvet_mask',
    name: 'Diplomat Zoya',
    callsign: 'ZOYA-09',
    role: 'Peacemaker',
    emoji: '🎭',
    color: '#f59e0b', // Amber Gold
    badge: 'COLLEGE PREFECT',
    department: 'Debate & Strategy Club',
    traits: ['Calm Mind', 'Logical', 'Never Panics'],
    description: 'Speaks politely and reminds everyone not to waste strikes on innocent suspects.'
  },
  {
    id: 'avatar_trenchcoat_agent',
    name: 'Agent Vikram',
    callsign: 'VIKRAM-07',
    role: 'Detective',
    emoji: '🧥',
    color: '#10b981', // Emerald Tactical
    badge: 'CID AGENT',
    department: 'Special Task Force',
    traits: ['Direct Talker', 'Sherlock Fan', 'Unshakable'],
    description: 'Believes in gut feeling and catching the impostor with unexpected counter-questions.'
  },
  {
    id: 'avatar_chrome_synth',
    name: 'Bot Chitti-X',
    callsign: 'CHITTI-06',
    role: 'Disguised AI Prototype',
    emoji: '🤖',
    color: '#e63946', // Tactical Crimson
    badge: 'SUSPECT BOT',
    department: 'Advanced AI Simulation',
    traits: ['Superfast Reply', 'Too Perfect', 'Sneaky'],
    description: 'Simulates human speech, pretends to have alibis, but occasionally gives away unusual speech patterns.'
  },
  {
    id: 'avatar_undercover_doc',
    name: 'Dr. Meera',
    callsign: 'MEERA-11',
    role: 'Psychological Profiler',
    emoji: '🥼',
    color: '#a855f7', // Purple Neon
    badge: 'CAMPUS COUNSELOR',
    department: 'Behavioral Insights Lab',
    traits: ['Empathetic', 'Detail-Oriented', 'Lie Catcher'],
    description: 'Reads between the lines to detect when someone is making up a story.'
  }
];

export const getAvatarById = (id) => {
  return AVATAR_PRESETS.find(a => a.id === id) || AVATAR_PRESETS[0];
};
