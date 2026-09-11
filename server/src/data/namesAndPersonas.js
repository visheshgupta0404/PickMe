/**
 * namesAndPersonas.js — Server Personas & Desi Indian Operatives
 */

export const FIRST_NAMES = [
  "Kabir", "Aarav", "Rohan", "Vikram", "Zoya", "Ananya", "Meera", "Dev",
  "Pooja", "Priya", "Aditya", "Rhea", "Karan", "Tara", "Rishi", "Ishaan",
  "Tanvi", "Sameer", "Neha", "Arjun", "Simran", "Siddharth", "Varun", "Deepak", "Alok"
];

export const LAST_NAMES = [
  "Sharma", "Verma", "Kapoor", "Gupta", "Mehta", "Malhotra", "Reddy", "Chopra",
  "Nair", "Iyer", "Patel", "Deshmukh", "Singhania", "Bose", "Rao", "Roy",
  "Choudhury", "Joshi", "Bhatia", "Saxena"
];

export const TITLES = [
  "Lead Detective",
  "Cyber Sleuth",
  "Over-Thinker",
  "Chai Addict",
  "Backbencher",
  "Jugaad Master",
  "Hostel Night Owl",
  "Data Analyst",
  "Campus Sherlock",
  "Tea Spiller",
  "Sigma Strategist",
  "Fast Typer"
];

export const PERSONALITIES = [
  {
    id: 'analytical',
    label: 'Logical Over-Thinker',
    icon: '🧠',
    quirk: 'Quotes exact timestamps, Wi-Fi logs, and logical evidence.',
    speechSamples: [
      "Bro, check the Wi-Fi log, I was in the library from 8:15 PM sharp working on the project.",
      "Statistically, I have zero reason to fake this alibi. Check my screen time.",
      "Don't guess randomly ya, look at the timeline and response speed logically.",
      "I was literally on a Google Meet call till 9:30 PM, ask anyone from my team."
    ]
  },
  {
    id: 'diplomat',
    label: 'Peaceful Peacemaker',
    icon: '⚖️',
    quirk: 'Keeps everyone calm and reminds the squad not to waste strikes.',
    speechSamples: [
      "Chill guys, let's not accuse anyone without solid proof. We only have limited strikes.",
      "I was having chai with friends during the break, everyone saw me sitting there.",
      "Fighting among ourselves will only help the AI bot win. Let's think carefully.",
      "Let everyone share their side before we vote. Hasty picks will cost us the game."
    ]
  },
  {
    id: 'deflector',
    label: 'Bahana Master',
    icon: '⚡',
    quirk: 'Quickly redirects questions to others with funny alibis.',
    speechSamples: [
      "Arre why are you suspecting me?! Look at how fast Rohan replied just now!",
      "My phone battery was at 2%, I was searching for the charger under my bed, sach me!",
      "Don't target me just because I type fast bro! Look at the person sitting quietly!",
      "I was stuck in Bangalore/Mumbai traffic, ask Swiggy driver if you don't believe me!"
    ]
  },
  {
    id: 'cryptic',
    label: 'Deep Philosopher',
    icon: '🔮',
    quirk: 'Replies with witty desi one-liners and mysterious clues.',
    speechSamples: [
      "The one who shouts the loudest is usually the one hiding the biggest secret, dost.",
      "Sach aur jhooth ke beech sirf ek fast prompt ka farak hota hai.",
      "Look closely at the word patterns. The AI impostor is trying too hard to look natural.",
      "Silence speaks louder than rehearsed answers in this room."
    ]
  },
  {
    id: 'inquisitor',
    label: 'Desi CID Officer',
    icon: '🎯',
    quirk: 'Fires counter-questions aggressively like Daya and ACP Pradyuman.',
    speechSamples: [
      "Daya, kuch toh gadbad hai! You didn't answer my question directly at all.",
      "Your alibi makes zero sense bro. Give exact details or face the warrant!",
      "Stop cooking up stories and tell straight: what were you actually doing?",
      "That reply was generated way too fast to be human. Explain yourself!"
    ]
  }
];

export const AVATAR_PRESETS = [
  { id: 'avatar_noir_fedora', name: 'Inspector Kabir', emoji: '🕵️‍♂️' },
  { id: 'avatar_tactical_agent', name: 'Agent Zoya', emoji: '🕶️' },
  { id: 'avatar_hacker_hoodie', name: 'Hacker Rohan', emoji: '💻' },
  { id: 'avatar_corporate_suit', name: 'Techie Ananya', emoji: '💼' },
  { id: 'avatar_cyber_sniper', name: 'Detective Vikram', emoji: '🎯' },
  { id: 'avatar_undercover_doc', name: 'Doc Meera', emoji: '🥼' }
];

export const generateClassyName = () => {
  const first = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
  const last = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
  return `${first} ${last}`;
};

export const generateClassyPersona = () => {
  const name = generateClassyName();
  const title = TITLES[Math.floor(Math.random() * TITLES.length)];
  const personality = PERSONALITIES[Math.floor(Math.random() * PERSONALITIES.length)];
  return {
    name,
    title,
    personalityId: personality.id,
    personalityLabel: personality.label,
    personalityIcon: personality.icon,
    quirk: personality.quirk
  };
};
