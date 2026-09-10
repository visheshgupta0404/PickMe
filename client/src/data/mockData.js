export const TIER_QUESTIONS = [
  {
    tier: 1,
    category: "Icebreaker Baseline",
    text: "Describe your favorite comfort food when working late into the night and why."
  },
  {
    tier: 1,
    category: "Icebreaker Baseline",
    text: "What was the very last item you purchased before arriving at this district?"
  },
  {
    tier: 2,
    category: "Scenario & Ethics",
    text: "You stumble across an unmarked briefcase filled with encrypted credentials and $50,000 cash. What is your exact first action?"
  },
  {
    tier: 2,
    category: "Scenario & Ethics",
    text: "A close colleague is accused of corporate espionage with ambiguous evidence. Do you report them or conduct your own investigation?"
  },
  {
    tier: 3,
    category: "Cross-Reference Contradiction",
    text: "Cross-examine: One of you mentioned being off-grid at 8 PM, yet security logs registered credentials in sector 4. Who was it?"
  }
];

export const INITIAL_SUSPECTS = [
  {
    id: 'player_user',
    name: 'Julian Sterling',
    title: 'Lead Inquisitor',
    avatarId: 'avatar_noir_fedora',
    isUser: true,
    isBot: false,
    isCleared: false,
    pickScore: 14,
    status: 'ACTIVE'
  },
  {
    id: 'bot_vivienne',
    name: 'Vivienne Cross',
    title: 'Biochemical Researcher',
    avatarId: 'avatar_velvet_mask',
    isUser: false,
    isBot: true,
    isCleared: false,
    pickScore: 28,
    status: 'ACTIVE'
  },
  {
    id: 'bot_damian',
    name: 'Damian Vance',
    title: 'Forensic Cryptographer',
    avatarId: 'avatar_cyber_visor',
    isUser: false,
    isBot: true,
    isCleared: false,
    pickScore: 68,
    status: 'ACTIVE'
  },
  {
    id: 'bot_genevieve',
    name: 'Genevieve Mercer',
    title: 'Syndicate Archivist',
    avatarId: 'avatar_trenchcoat_agent',
    isUser: false,
    isBot: true,
    isCleared: false,
    pickScore: 42,
    status: 'ACTIVE'
  }
];

export const INITIAL_MESSAGES = [
  {
    id: 'msg_sys_1',
    isSystem: true,
    content: '🚨 INTERROGATION PROTOCOL INITIALIZED. ALL AGENTS CONNECTED TO LIVE CADENCE MONITOR.',
    timestamp: '20:00:01',
    tier: 1
  },
  {
    id: 'msg_1',
    senderId: 'player_user',
    senderName: 'Julian Sterling',
    avatarId: 'avatar_noir_fedora',
    isUser: true,
    isBot: false,
    content: 'I prefer hot black coffee with cinnamon and fresh sourdough. Helps keep my focus sharp.',
    timestamp: '20:00:15',
    responseTimeSec: 4.2,
    pickScore: 12
  },
  {
    id: 'msg_2',
    senderId: 'bot_vivienne',
    senderName: 'Vivienne Cross',
    avatarId: 'avatar_velvet_mask',
    isUser: false,
    isBot: true,
    content: 'Matcha tea and shortbread biscuits. Simple, soothing, and leaves zero mess near delicate lab glassware.',
    timestamp: '20:00:22',
    responseTimeSec: 3.5,
    pickScore: 28
  },
  {
    id: 'msg_3',
    senderId: 'bot_damian',
    senderName: 'Damian Vance',
    avatarId: 'avatar_cyber_visor',
    isUser: false,
    isBot: true,
    content: 'Standard nutritional synthetic paste variant-B. Highly efficient calorie density for continuous server maintenance operations.',
    timestamp: '20:00:29',
    responseTimeSec: 1.8,
    pickScore: 78
  }
];
