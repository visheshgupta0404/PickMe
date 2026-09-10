export const FIRST_NAMES = [
  "Julian", "Alistair", "Vivienne", "Damian", "Genevieve",
  "Evelyn", "Roman", "Beatrice", "Cassandra", "Dominique",
  "Lucian", "Sterling", "Valerian", "Soren", "Kaelen",
  "Octavia", "Bartholomew", "Seraphina", "Maximilian", "Thaddeus"
];

export const LAST_NAMES = [
  "Sterling", "Cross", "Sinclair", "Mercer", "Callahan",
  "Finch", "DuPont", "Thorne", "Croft", "Shaw",
  "Montgomery", "Blackwood", "Vex", "Draven", "Holloway",
  "Kensington", "Ashford", "Vanderbilt", "Ravenscroft", "Lockwood"
];

export const TITLES = [
  "Antiquities Appraiser",
  "Biochemical Researcher",
  "Syndicate Archivist",
  "High-Court Barrister",
  "Cybernetics Curator",
  "Venture Capitalist",
  "Intelligence Analyst",
  "Forensic Cryptographer",
  "Sub-Orbital Pilot",
  "Neuro-Linguistic Specialist"
];

export const AVATAR_PRESETS = [
  { id: 'avatar_cyber_visor', name: 'Cyber Visor', emoji: '🥽', role: 'Telemetry Specialist', callsign: 'SPECTRE' },
  { id: 'avatar_noir_fedora', name: 'Noir Fedora', emoji: '🕵️‍♂️', role: 'Syndicate Investigator', callsign: 'SHADOW' },
  { id: 'avatar_velvet_mask', name: 'Velvet Mask', emoji: '🎭', role: 'Diplomatic Envoy', callsign: 'MASQUE' },
  { id: 'avatar_tactical_agent', name: 'Tactical Operative', emoji: '🕶️', role: 'Field Specialist', callsign: 'VANGUARD' },
  { id: 'avatar_android_synth', name: 'Neural Synth', emoji: '🤖', role: 'AI Archetype', callsign: 'CIPHER' },
  { id: 'avatar_golden_monocle', name: 'Golden Monocle', emoji: '🧐', role: 'Chief Magistrate', callsign: 'ORACLE' }
];

export const PERSONALITIES = [
  {
    id: 'analytical',
    label: 'Analytical Observer',
    icon: '🧠',
    quirk: 'Quotes timestamps, access logs, and exact telemetry.',
    speechSamples: [
      "Access logs recorded my badge scan in Sector 4 at precisely 21:04 hours.",
      "Statistically speaking, deflection patterns point away from my station.",
      "My diagnostic logs are immutable and available for immediate cryptographic review.",
      "Rushing conclusions without examining network telemetry is an amateur deduction."
    ]
  },
  {
    id: 'diplomat',
    label: 'Formal Diplomat',
    icon: '⚖️',
    quirk: 'Speaks with polite, measured court etiquette and calm composure.',
    speechSamples: [
      "Let us maintain decorum, colleagues. Hasty accusations benefit only the infiltrator.",
      "I was conferring with council delegates regarding our protocol clearance.",
      "Allow me to assure this assembly that my loyalty to the syndicate remains steadfast.",
      "A measured cross-examination reveals truth far better than panic."
    ]
  },
  {
    id: 'deflector',
    label: 'Nervous Deflector',
    icon: '⚡',
    quirk: 'Quickly redirects questions to others and cites alibis urgently.',
    speechSamples: [
      "Why are you looking at me? Did anyone check the surveillance feed for Hallway B?",
      "I was merely fetching cooling fluids for the mainframe! You can ask the security guard.",
      "Don't single me out when half the team hasn't even provided their timeline.",
      "I swear my terminal was locked the entire window! Check the badge reader!"
    ]
  },
  {
    id: 'cryptic',
    label: 'Cryptic Philosopher',
    icon: '🔮',
    quirk: 'Replies with philosophical maxims and thought-provoking parables.',
    speechSamples: [
      "In a chamber of mirrors, the one who speaks first is often chasing their own shadow.",
      "Truth is not found in haste, but in the silence between our answers.",
      "Perhaps the real question is not where I was, but why you fear what I found.",
      "A disguised intellect always hides behind obvious conformity."
    ]
  },
  {
    id: 'inquisitor',
    label: 'Aggressive Interrogator',
    icon: '🎯',
    quirk: 'Fires counter-questions aggressively to test suspect resilience.',
    speechSamples: [
      "You claim to have been in maintenance, yet the chamber pressure never changed. Explain that.",
      "Stop dodging and give a direct answer: who authorized your override key?",
      "Your hesitation spoke volumes before you even typed that reply.",
      "I know innocence when I see it, and your narrative has glaring holes."
    ]
  }
];

export const generateClassyPersona = () => {
  const first = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
  const last = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
  const name = `${first} ${last}`;
  const title = TITLES[Math.floor(Math.random() * TITLES.length)];
  const personality = PERSONALITIES[Math.floor(Math.random() * PERSONALITIES.length)];
  const avatar = AVATAR_PRESETS[Math.floor(Math.random() * AVATAR_PRESETS.length)];

  return {
    name,
    title,
    avatarId: avatar.id,
    personalityId: personality.id,
    personalityLabel: personality.label,
    personalityIcon: personality.icon,
    quirk: personality.quirk
  };
};
