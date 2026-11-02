/**
 * namesAndPersonas.js — Server Player Names and Characters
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
  "Tech Detective",
  "Over-Thinker",
  "Tea Lover",
  "Backbencher",
  "Quick Thinker",
  "Hostel Night Owl",
  "Data Analyst",
  "Campus Sherlock",
  "Tea Spiller",
  "Careful Planner",
  "Fast Typer"
];

export const PERSONALITIES = [
  {
    id: 'analytical',
    label: 'Careful Thinker',
    icon: '🧠',
    quirk: 'Checks times and compares details.',
    speechSamples: [
      "I was in the library working on the project at about eight.",
      "I am telling you what I remember. Which part seems wrong?",
      "Look at what people said before making a pick.",
      "I was literally on a Google Meet call till 9:30 PM, ask anyone from my team."
    ]
  },
  {
    id: 'diplomat',
    label: 'Peacemaker',
    icon: '⚖️',
    quirk: 'Keeps everyone calm and reminds the team to use their strikes carefully.',
    speechSamples: [
      "Wait until we have a good reason to pick someone. We have only a few strikes.",
      "I was having tea during the break.",
      "Fighting among ourselves will only help the AI bot win. Let's think carefully.",
      "Let everyone share their side before we vote. Picking too soon could cost us the game."
    ]
  },
  {
    id: 'deflector',
    label: 'Quick Talker',
    icon: '⚡',
    quirk: 'Answers with a joke or a question.',
    speechSamples: [
      "Why do you think it is me? What did I say that felt wrong?",
      "My phone was almost dead. I was looking for my charger.",
      "Typing fast does not mean I am the AI. What makes you think it is me?",
      "I was stuck in traffic on my way home."
    ]
  },
  {
    id: 'cryptic',
    label: 'Quiet Thinker',
    icon: '🔮',
    quirk: 'Replies with short comments and careful questions.',
    speechSamples: [
      "Being loud does not make someone right.",
      "A good story is not always a true story.",
      "Look closely at the word patterns. The AI impostor is trying too hard to look natural.",
      "Silence speaks louder than rehearsed answers in this room."
    ]
  },
  {
    id: 'inquisitor',
    label: 'Direct Detective',
    icon: '🎯',
    quirk: 'Asks direct follow-up questions.',
    speechSamples: [
      "You did not answer my question. Can you try again?",
      "Your answer does not match. Tell us what happened.",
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
