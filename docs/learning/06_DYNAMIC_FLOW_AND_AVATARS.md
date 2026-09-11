# 06. Dynamic UI Flow, Classy Name Generator & Avatar System

This guide explains how PickMe's **dynamic visual experience**, **avatar selection system**, and **classy name generation** work together to create an immersive interrogation experience.

---

## 🎭 1. Classy Name Generator & Avatar Selection

When players join the interrogation room, each participant (human or bot) is given a distinctive identity.

```
┌────────────────────────────────────────────────────────────┐
│                AGENT IDENTITY TERMINAL                     │
│                                                            │
│    [ 🎭 Avatar Carousel: Detective Noir / Cyber Visor ]    │
│                                                            │
│    Agent Codename: [ Julian Sterling          ] [ 🎲 Dice ] │
│    Role / Alias:   [ Antiquities Appraiser    ]            │
│                                                            │
│           [ ENTER THE INTERROGATION ROOM → ]               │
└────────────────────────────────────────────────────────────┘
```

### 🎲 Curated Classy Name Bank

Names are generated from high-elegance noir and cyberpunk aristocratic presets:

| Category | First Names | Surnames | Sample Generated Personas |
| :--- | :--- | :--- | :--- |
| **Noir Sleuths** | Alistair, Julian, Damian, Roman, Lucian, Sterling | Vance, Cross, Sinclair, Mercer, Callahan, Finch | *Julian Sterling*, *Alistair Finch*, *Damian Vance* |
| **Enigmatic Aristocrats** | Vivienne, Genevieve, Evelyn, Beatrice, Cassandra, Dominique | DuPont, Thorne, Croft, Shaw, Montgomery, Blackwood | *Vivienne Cross*, *Genevieve Mercer*, *Beatrice DuPont* |
| **Cyber Operatives** | Soren, Valerian, Kaelen, Orion, Nyx, Morgan | Sterling, Vex, Draven, Holloway, Ravenscroft | *Valerian Vex*, *Soren Holloway*, *Cassandra Thorne* |

### 🎨 Curated Avatar Presets

Players and bots can choose or be assigned distinct cyberpunk-detective avatars:
1. 🕵️‍♂️ **The Shadow Fedora** — Classic noir investigator with neon backlighting.
2. 🕶️ **The Cyber Visor** — High-tech augmented reality monocle analyst.
3. 🎭 **The Velvet Mask** — Enigmatic aristocrat hiding half their face.
4. 🤖 **The Chrome Synth** — Polished android persona attempting to mimic human flaws.
5. 🧥 **The Trenchcoat Operative** — Streetwise cross-examiner with glowing collar trim.
6. 🎙️ **The Media Interrogator** — Sharp-dressed charismatic journalist.

---

## ⚡ 2. The Dynamic UI Experience (Visual & Interactive Flow)

PickMe's UI is designed as a **living, reactive terminal** that dynamically responds to interrogation tension:

```
┌───────────────────────────────────────────────────────────────────────────────┐
│ [🔴 2 STRIKES LEFT]        [⚡ ROUND 3 — HARD]        [⏱️ 00:32 TIMER PULSE]   │
├───────────────────────────────────────────────────────────────────────────────┤
│                                                                               │
│  ┌──────────────────────┐  ┌──────────────────────┐  ┌──────────────────────┐ │
│  │ 🕵️‍♂️ Julian Sterling   │  │ 🕶️ Vivienne Cross    │  │ 🤖 Marcus Vance (Bot)│ │
│  │ [🟢 ACTIVE SUSPECT]   │  │ [✅ CLEARED INNOCENT]│  │ [🔴 HIGH SUSPICION]  │ │
│  │ Suspicion: [ 14% ░░ ] │  │ Suspicion: [ -- ]     │  │ Suspicion: [ 78% █▓ ]│ │
│  │ [ 🔍 ACCUSE / PICK ] │  │ [ CLEARED ]          │  │ [ 🔍 ACCUSE / PICK ] │ │
│  └──────────────────────┘  └──────────────────────┘  └──────────────────────┘ │
│                                                                               │
├───────────────────────────────────────────────────────────────────────────────┤
│ 💬 INTERROGATION LOG                                                           │
│ ┌───────────────────────────────────────────────────────────────────────────┐ │
│ │ [SYSTEM]: ⚠️ Tier 2 Dilemma: "What would you do with the unlabelled $500?" │ │
│ │ [Julian Sterling]: "I'd turn it into lost & found immediately." (Pick: 12%)│ │
│ │ [Marcus Vance]: "Calculating optimal recovery... I mean, call police." (78%)│ │
│ └───────────────────────────────────────────────────────────────────────────┘ │
│ ✍️ Input (Min 25 words required): [ Type your defense...                ] [SEND]│
└───────────────────────────────────────────────────────────────────────────────┘
```

### Dynamic Visual Elements:
1. **Heartbeat Timer Pulse:** When the timer drops below 15 seconds, the countdown bar pulses with amber and crimson neon animations.
2. **Dynamic Suspicion Gauges (Pick Score):** Bars fill from glowing Cyan ($0-30\%$) $\to$ Neon Amber ($31-60\%$) $\to$ Intense Crimson ($61-100\%$) in real time as the ML Detective evaluates messages.
3. **Strike Fracture Feedback:** When an accusation is wrong, the strike icon triggers a glass-shatter visual effect, and the innocent suspect card dynamically stamps a green **"CLEARED"** seal.
4. **Live Typing Simulators:** Bots display a *"Julian is typing..."* animation with human-like variable pauses (2–4 seconds) before their message appears.

---

## 🔄 3. Complete Game Flow & What Happens at Every Step

| Step | State | What the UI Does | What the Engine Does |
| :--- | :--- | :--- | :--- |
| **1. Identity Setup** | `LOBBY` | Player selects avatar, clicks dice for classy name (*e.g., Alistair Finch*), chooses Room Mode (`SOLO` / `AI_INFILTRATOR` / `ALL_HUMAN`) and Difficulty. | Backend creates room, assigns unique ID, and populates bots with randomized classy names. |
| **2. Secret Assignment** | `START` | Terminal displays *"ROLE ASSIGNED: INTERROGATOR"*. | Backend secretly marks 1 entity as `hiddenOneId`. Identity is masked from frontend. |
| **3. Interrogation Loop** | `ROUND_ACTIVE` | Tier question appears in neon banner. Dynamic timer counts down. Minimum word count validator checks input. | Express server collects messages, calls ML Detective on Port 5001, updates Pick Scores, triggers bot response queues. |
| **4. The "Pick" Accusation**| `ACCUSATION` | Player clicks "Pick" $\to$ Modal asks *"Are you sure you want to accuse Julian Sterling?"* with strike warning. | Server checks: `accusedId === hiddenOneId`. |
| **5A. Correct Accusation** | `VICTORY` | Confetti / holographic victory HUD triggers. Efficiency score, questions asked, and time bonuses are tallied. | Session marks `status = 'VICTORY'`. Room unlocks secret backstory. |
| **5B. Wrong Accusation** | `ROUND_ACTIVE` | Strike fractures. Accused card is locked with green **"CLEARED"** badge. | `strikesRemaining -= 1`. Suspect is pruned ($N \to N-1$). If strikes hit 0 $\to$ `DEFEAT` unmasks Hidden One. |
