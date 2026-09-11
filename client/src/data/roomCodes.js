/**
 * roomCodes.js — Creative Room Codename & Passcode Generator
 * Provides rich military, cyber, classified, and phonetic presets.
 */

export const TACTICAL_CODENAMES = [
  'VIPER', 'SHADOW', 'GHOST', 'CIPHER', 'PHANTOM', 'VALKYRIE', 'RAVEN', 'TITAN',
  'SPECTRE', 'NEXUS', 'APEX', 'BLITZ', 'ECLIPSE', 'KOBRA', 'VORTEX', 'HAWK',
  'FALCON', 'DELTA', 'OMEGA', 'ONYX', 'CYBER', 'MATRIX', 'ENIGMA', 'SOLARIS',
  'TEMPEST', 'STEALTH', 'SENTINEL', 'BLACKOUT', 'AURORA', 'VALIANT', 'HYDRA',
  'BARRACUDA', 'ZERO', 'STRIKE', 'HAVOC', 'VALOR', 'COBALT', 'NEO', 'RONIN', 'TALON'
];

export const CELL_PREFIXES = [
  'CELL', 'SECTOR', 'VAULT', 'BUNKER', 'ZONE', 'CHAMBER', 'STATION', 'GRID', 'OUTPOST', 'POD'
];

export const NATO_PHONETIC = [
  'ALPHA', 'BRAVO', 'CHARLIE', 'DELTA', 'ECHO', 'FOXTROT', 'GOLF', 'HOTEL',
  'INDIA', 'JULIET', 'KILO', 'LIMA', 'MIKE', 'NOVEMBER', 'OSCAR', 'PAPA',
  'QUEBEC', 'ROMEO', 'SIERRA', 'TANGO', 'UNIFORM', 'VICTOR', 'WHISKEY', 'XRAY',
  'YANKEE', 'ZULU'
];

export const SUFFIX_PATTERNS = [
  () => String(Math.floor(Math.random() * 90) + 10), // 10-99
  () => String(Math.floor(Math.random() * 900) + 100), // 100-999
  () => 'X' + (Math.floor(Math.random() * 9) + 1), // X1-X9
  () => NATO_PHONETIC[Math.floor(Math.random() * NATO_PHONETIC.length)] // ALPHA, OMEGA, etc.
];

export const ROOM_PRESETS = [
  { id: 'TACTICAL', label: 'Tactical Codename', icon: '🕵️', example: 'SHADOW-42' },
  { id: 'CYBER', label: 'Cyber Syndicate', icon: '⚡', example: 'NEXUS-808' },
  { id: 'CLASSIFIED', label: 'Classified Cell', icon: '🏛️', example: 'CELL-OMEGA' },
  { id: 'NUMERIC', label: 'Numeric PIN', icon: '🔢', example: '9482' }
];

/**
 * Generate a fresh, random room code based on selected preset style
 */
export const generateRandomRoomCode = (style = 'TACTICAL') => {
  const randomSuffixFn = SUFFIX_PATTERNS[Math.floor(Math.random() * SUFFIX_PATTERNS.length)];
  const randomSuffix = randomSuffixFn();

  switch (style) {
    case 'CYBER': {
      const cyberWords = ['NEXUS', 'MATRIX', 'CYBER', 'ENIGMA', 'SOLARIS', 'NEO', 'VORTEX', 'ECLIPSE', 'OVERRIDE', 'QUANTUM'];
      const word = cyberWords[Math.floor(Math.random() * cyberWords.length)];
      const num = [404, 808, 99, 77, 505, 101, 707, 303][Math.floor(Math.random() * 8)];
      return `${word}-${num}`;
    }
    case 'CLASSIFIED': {
      const prefix = CELL_PREFIXES[Math.floor(Math.random() * CELL_PREFIXES.length)];
      const nato = NATO_PHONETIC[Math.floor(Math.random() * NATO_PHONETIC.length)];
      return `${prefix}-${nato}`;
    }
    case 'NUMERIC': {
      // 4 distinct random digits
      return String(Math.floor(Math.random() * 8999) + 1000);
    }
    case 'TACTICAL':
    default: {
      const word = TACTICAL_CODENAMES[Math.floor(Math.random() * TACTICAL_CODENAMES.length)];
      return `${word}-${randomSuffix}`;
    }
  }
};

/**
 * Generate a list of quick suggested codenames
 */
export const getQuickCodenameSuggestions = () => {
  return [
    generateRandomRoomCode('TACTICAL'),
    generateRandomRoomCode('CYBER'),
    generateRandomRoomCode('CLASSIFIED'),
    generateRandomRoomCode('TACTICAL'),
    generateRandomRoomCode('NUMERIC')
  ];
};

/**
 * Generate a truly random 4-digit passcode
 */
export const generateRandomPasscode = () => {
  return String(Math.floor(Math.random() * 8999) + 1000);
};
