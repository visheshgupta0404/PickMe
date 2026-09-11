/**
 * roomCodes.js — Creative, Fun & Desi Room Codename & Passcode Generator
 */

export const TACTICAL_CODENAMES = [
  'KABIR', 'SHADOW', 'GHOST', 'DETECTIVE', 'SHERLOCK', 'VIPER', 'JUGAAD', 'CHAI',
  'MASALA', 'DESI', 'BOMBAY', 'DELHI', 'BANGALORE', 'NEXUS', 'TITAN', 'SPECTRE',
  'APEX', 'BLITZ', 'ECLIPSE', 'KOBRA', 'VORTEX', 'HAWK', 'FALCON', 'DELTA',
  'OMEGA', 'ONYX', 'MATRIX', 'CYBER', 'ZULU', 'ALPHA', 'HOSTEL', 'COLLEGE'
];

export const CELL_PREFIXES = [
  'ROOM', 'CELL', 'DESI', 'CHAI', 'STATION', 'ZONE', 'POD', 'HQ', 'SECTOR', 'CLUB'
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
  () => '77'
];

export const ROOM_PRESETS = [
  { id: 'TACTICAL', label: 'Desi Codename', icon: '🇮🇳', example: 'CHAI-42' },
  { id: 'CYBER', label: 'Cyber Sleuth', icon: '⚡', example: 'NEXUS-808' },
  { id: 'CLASSIFIED', label: 'Secret Room', icon: '🕵️', example: 'ROOM-ALPHA' },
  { id: 'NUMERIC', label: 'Simple PIN', icon: '🔢', example: '9482' }
];

/**
 * Generate a fresh, random room code based on selected preset style
 */
export const generateRandomRoomCode = (style = 'TACTICAL') => {
  const randomSuffixFn = SUFFIX_PATTERNS[Math.floor(Math.random() * SUFFIX_PATTERNS.length)];
  const randomSuffix = randomSuffixFn();

  switch (style) {
    case 'CYBER': {
      const cyberWords = ['NEXUS', 'MATRIX', 'CYBER', 'HACKER', 'NEO', 'VORTEX', 'ECLIPSE', 'OVERRIDE', 'CODE'];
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
 * Generate a random 4-digit passcode
 */
export const generateRandomPasscode = () => {
  return String(Math.floor(Math.random() * 8999) + 1000);
};
