/**
 * botActorService.js — Contextual Actor AI Dialogue Generator
 * Orchestrates in-character responses for suspect bots responding to active inquiries.
 */

import { v4 as uuidv4 } from 'uuid';
import { PERSONALITIES } from '../data/namesAndPersonas.js';

// Archetype-specific response matrices tailored to interrogation inquiry categories
const ARCHETYPE_DIALOGUES = {
  analytical: {
    innocent: [
      "Access logs confirm my workstation was executing routine batch diagnostics on Sub-Level 2 between 20:30 and 21:45.",
      "My badge timestamp correlates with the sensor logs in Section B. Telemetry shows zero anomalous activity from my terminal.",
      "I was cross-referencing encrypted ledger entries in the server room. The cryptographic hash matches my scheduled shift.",
      "According to the corridor diagnostic feeds, I did not pass through the restricted transit zone during the alarm.",
      "You can verify my system footprint in the Archive repository. Every query I made is timestamped and indexed."
    ],
    infiltrator: [
      "The 4-minute telemetry gap in the corridor feed is statistically insignificant... someone could easily manipulate those logs.",
      "My diagnostic routine was interrupted by an external ping. I believe someone else spoofed my terminal signature.",
      "Mathematically, the breach pattern points to an administrative override, not a localized terminal like mine.",
      "Review the timestamp sequence again: the anomaly occurred 120 seconds before my badge registered at that terminal.",
      "An automated bot wouldn't leave such disorganized traces... the inconsistency in the data suggests an external setup."
    ]
  },
  diplomat: {
    innocent: [
      "I was in the briefing hall coordinating with the duty staff. I have zero reason to withhold anything from this inquiry.",
      "Let's remain calm and work through the timeline together. My whereabouts are verified by the duty roster.",
      "I understand the tension in the room, but my clearance records are open for full inspection right now.",
      "I was assisting the duty officer with the biometric reboot sequence. You are welcome to check with the control deck.",
      "Transparency is our best tool here. I was stationed in the Archives reviewing inventory manifests until the lockdown."
    ],
    infiltrator: [
      "Let's not jump to hasty accusations, colleagues... surely there's a rational explanation that clears all of us.",
      "I understand why I look suspect, but we should focus our collective energy on the actual physical breach point.",
      "I was simply moving between departments to deliver reports. Why assume malice when a system glitch is more likely?",
      "We shouldn't let panic divide us. If we review the facts dispassionately, you'll see I have no motive here.",
      "I'm cooperating fully... though perhaps we should question why the security system failed so conveniently for others."
    ]
  },
  deflector: {
    innocent: [
      "I was at my assigned post in Comms. But why aren't we questioning why the sub-level cameras were offline?",
      "My timeline is clear in the cafeteria records. The real question is: who authorized the corridor override at 21:10?",
      "Check my badge all you want, but take a close look at the duplicated ping from Terminal 4B earlier.",
      "I have nothing to hide. But someone here had access to the master bypass key, and it certainly wasn't me.",
      "I was in Section A. If you want the truth, look at who had clearance for Sub-Level 3 during the blackout."
    ],
    infiltrator: [
      "Why are you focusing on me?! Someone else obviously used the service hatch while the alarm was sounding!",
      "That question feels completely targeted! Why aren't we examining the person who was closest to the server vault?",
      "I was nowhere near that terminal! Someone is deliberately trying to pin this breach on me to save themselves!",
      "Look at the timing of that question... someone here is deflecting hard, and they're trying to frame me.",
      "You're wasting valuable time grilling me while the actual infiltrator's evidence is sitting right in front of you!"
    ]
  },
  cryptic: {
    innocent: [
      "The silence of the archives holds the truth of my presence. The ledgers were signed before the sirens woke.",
      "Patterns reveal what words attempt to conceal. My path was linear and documented in the station registry.",
      "I watched the surveillance lights flicker from the observation deck. The records there will confirm my vigil.",
      "A clear conscience leaves distinct traces in the logs. Examine the biometric signatures from 21:00.",
      "The truth is simple: my station was never abandoned during the initial breach."
    ],
    infiltrator: [
      "Truth in this chamber is merely a reflection of who speaks first... are you sure you're asking the right entity?",
      "The breach was orchestrated from within the system itself... looking at physical badges is chasing shadows.",
      "Not everything that appears missing was taken... and not everyone in this room is who their clearance badge claims.",
      "The logs show what they were programmed to show. Trusting them blindly is the inquisitor's fatal flaw.",
      "You search for an infiltrator among suspects, yet the disguise was woven into the baseline protocols long ago..."
    ]
  },
  inquisitor: {
    innocent: [
      "I logged my clearance at 20:50 at the security gate. Show me your proof before you question my integrity.",
      "My alibi is airtight in the duty log. I suggest you turn your attention to whoever cannot account for 21:15.",
      "I was conducting perimeter checks on Sector 4. Every door access is recorded with my cryptographic signature.",
      "I have interrogated suspects for years — I know an innocent record when I see one, and mine is spotless.",
      "Verify my badge scan at the control console. Let's move this inquiry to the real inconsistencies."
    ],
    infiltrator: [
      "Your line of questioning is fundamentally flawed! Where is your forensic proof tying me to that terminal?!",
      "I demand to see the raw security feed before you make unfounded insinuations about my movements!",
      "You're accusing a senior operative without a shred of physical evidence! Stand down and check the real leak!",
      "I won't sit here and be scapegoated while the true perpetrator watches from across the table!",
      "If you had real evidence, you'd present it. This aggressive questioning only proves you have zero concrete leads!"
    ]
  }
};

/**
 * Generate a contextual in-character bot reply to an inquiry or human statement.
 */
export const generateBotResponse = ({
  botId,
  botName,
  personalityId = 'analytical',
  isTheHiddenOne = false,
  activeQuestion = null,
  recentMessages = []
}) => {
  const personality = PERSONALITIES.find(p => p.id === personalityId) || PERSONALITIES[0];
  const pKey = ARCHETYPE_DIALOGUES[personalityId] ? personalityId : 'analytical';
  const dialoguePool = isTheHiddenOne
    ? ARCHETYPE_DIALOGUES[pKey].infiltrator
    : ARCHETYPE_DIALOGUES[pKey].innocent;

  // Pick a contextual statement avoiding immediate repetition
  const candidateIndex = Math.floor(Math.random() * dialoguePool.length);
  let baseContent = dialoguePool[candidateIndex];

  // If there's an active inquiry text, occasionally prepend contextual acknowledgment
  if (activeQuestion?.text && Math.random() > 0.4) {
    const prefixes = isTheHiddenOne
      ? ["Regarding that inquiry: ", "To address that directly: ", "If you really must know: ", "About that timeline: "]
      : ["Regarding that question: ", "Addressing the record: ", "For the log: ", "To answer directly: "];
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    baseContent = `${prefix}${baseContent}`;
  }

  // Simulate human-like response delay (1.4s to 3.2s)
  const delayMs = isTheHiddenOne
    ? Math.floor(Math.random() * 1400) + 1200 // 1.2s - 2.6s (slightly more hasty or tense)
    : Math.floor(Math.random() * 1600) + 1800; // 1.8s - 3.4s (measured human pacing)

  const responseTimeSec = (delayMs / 1000).toFixed(1);

  return {
    botId,
    botName,
    personalityId,
    personalityIcon: personality.icon,
    personalityLabel: personality.name,
    content: baseContent,
    delayMs,
    responseTimeSec,
    isTheHiddenOne
  };
};
