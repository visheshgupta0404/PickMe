export const TIER_QUESTIONS = [
  {
    tier: 1,
    category: "Icebreaker Alibi",
    text: "Where were you between 8 PM and 10 PM yesterday, and what were you eating or doing?"
  },
  {
    tier: 1,
    category: "Quick Check",
    text: "Quick alibi check: What was the last street food or snack you had, and where did you get it?"
  },
  {
    tier: 2,
    category: "Pressure Round",
    text: "The Wi-Fi or server went down at 9 PM. What was your exact reaction and action at that moment?"
  },
  {
    tier: 2,
    category: "Human Lie Detector",
    text: "Explain a funny or awkward moment that happened to you this week to prove you're human."
  },
  {
    tier: 3,
    category: "Final Showdown",
    text: "Final Showdown: Give your solid reason why accusing you will waste our last strike!"
  }
];

export const INITIAL_SUSPECTS = [
  {
    id: 'player_user',
    name: 'Inspector Kabir',
    title: 'Lead Detective',
    avatarId: 'avatar_noir_fedora',
    isUser: true,
    isBot: false,
    isCleared: false,
    pickScore: 14,
    status: 'ACTIVE'
  },
  {
    id: 'bot_zoya',
    name: 'Diplomat Zoya',
    title: 'Peacemaker',
    avatarId: 'avatar_velvet_mask',
    isUser: false,
    isBot: true,
    isCleared: false,
    pickScore: 28,
    status: 'ACTIVE'
  },
  {
    id: 'bot_rohan',
    name: 'Techie Rohan',
    title: 'Cyber Hacker',
    avatarId: 'avatar_cyber_monocle',
    isUser: false,
    isBot: true,
    isCleared: false,
    pickScore: 68,
    status: 'ACTIVE'
  },
  {
    id: 'bot_vikram',
    name: 'Agent Vikram',
    title: 'Field Sleuth',
    avatarId: 'avatar_trenchcoat_agent',
    isUser: false,
    isBot: true,
    isCleared: false,
    pickScore: 32,
    status: 'ACTIVE'
  }
];

export const INITIAL_MESSAGES = [
  {
    id: 'msg_sys_init',
    isSystem: true,
    content: "🕵️ Welcome to PickMe! One secret AI Bot is hiding among real players. Ask questions, check alibis, and vote out the bot before strikes run out!",
    timestamp: "Just now",
    tier: 1
  }
];
