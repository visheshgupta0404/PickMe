import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Maximize, ExternalLink, Bot, User, UserCheck, Shield, AlertTriangle, CheckCircle, Search, Sliders, Cpu, Activity } from 'lucide-react';
import homeScreenshot from '../assets/showcase-home.png';
import rulesScreenshot from '../assets/showcase-rules.png';
import './showcase.css';

const chapters = [
  ['BRIEF',      'PickMe',                              'A conversation. A hidden AI. One decisive pick.'],
  ['INTEL',      'Inside the room',                     'Real humans share a room with exactly one hidden AI.'],
  ['PEAS',       'What each agent sees and does',  'PEAS: goal, surroundings, actions and inputs.'],
  ['LOADOUT',    'Behind the game',                     'Three services connected around one authoritative room engine.'],
  ['FLOW',       'From joining to revealing',           'Follow the decisions that drive an actual PickMe match.'],
  ['ACTOR',      'How the AI joins the conversation',         'Read the chat, remember a story, choose a reply and send it.'],
  ['DETECTIVE',  'How a message gets a score',           'Turn a message into eight numbers, then apply Logistic Regression.'],
  ['PRESSURE',   'Every round raises the stakes',       'Constraint-based progression, shrinking timers, and fair question decks.'],
  ['THE PICK',   'One decision changes the room',       'Correct picks win. Wrong picks clear a suspect and consume a strike.'],
  ['DEBRIEF',    'The AI inside PickMe',                'Turing-inspired interaction, intelligent agents, constraints, pruning, and ML.'],
];

const stages = [
  {
    name: '1. Create / Join',
    tag: 'FSM: LOBBY_OPEN',
    title: 'Create a room and share its code',
    desc: 'The host creates a room. Friends join using its code and optional password.',
    engine: 'The server checks the password, adds each player and shares the updated player list.',
    syllabus: 'Multi-agent environment: several players and one AI share the same room.',
    invariant: 'Rooms support 3–8 participants. Private role data stays on the server.'
  },
  {
    name: '2. Waiting Gate',
    tag: 'FSM: CAPACITY_VERIFIED',
    title: 'Wait for the required players',
    desc: 'The host starts when enough human players have joined. One seat is reserved for the AI.',
    engine: 'The server checks the room and connected players. A saved session helps a player reconnect.',
    syllabus: 'Agent architecture: the AI has its own reply policy but uses the same chat as people.',
    invariant: 'Exactly one hidden AI joins the match.'
  },
  {
    name: '3. Anonymous Start',
    tag: 'FSM: ANONYMIZED_DISPATCH',
    title: 'Give everyone a new match name',
    desc: 'Everyone gets a fresh name and avatar. Lobby messages are kept separate from match chat.',
    engine: 'The server stores the link between real players and their new match names.',
    syllabus: 'Partial observability: players see the conversation but do not see the true roles.',
    invariant: 'The browser does not receive the hidden role map.'
  },
  {
    name: '4. Tiered Inquiry & Chat',
    tag: 'FSM: ACTIVE_ROUND_CHAT',
    title: 'Ask questions and compare replies',
    desc: 'A question starts the round. Players ask follow-ups while the AI answers using its saved story.',
    engine: 'Socket.IO shares chat instantly. A shuffled question deck supplies the next prompt.',
    syllabus: 'Constraint rules: each round sets a timer, detail target and question tier.',
    invariant: 'The timer gets shorter but never drops below 15 seconds. Short chat is still allowed.'
  },
  {
    name: '5. Message Clues',
    tag: 'FSM: ML_INFERENCE_READY',
    title: 'Calculate a clue from each statement',
    desc: 'The Detective reads the statement and its response time, then returns a score and short clues.',
    engine: 'Python extracts eight features. Logistic Regression combines them using learned weights.',
    syllabus: 'Supervised learning: learn patterns from labelled examples, then score a new example.',
    invariant: 'The model does not know the real role. A score cannot prove who is AI.'
  },
  {
    name: '6. The Accusation [Pick]',
    tag: 'FSM: TERMINAL_EVALUATION',
    title: 'Choose a suspect and check the result',
    desc: 'Players pick someone they suspect. Picking the AI wins. Picking a human costs one shared strike.',
    engine: 'The server checks the true role. A human picked by mistake is marked as cleared.',
    syllabus: 'Candidate pruning: remove a person who has been confirmed human from the remaining choices.',
    invariant: 'Correct pick: win. Wrong pick: one strike lost. No strikes left: lose and reveal the AI.'
  }
];

const actorStages = [
  {
    title: '1. Observe',
    badge: 'Sensing Environment',
    headline: 'Read the recent conversation',
    desc: 'Read the newest message and up to 12 recent chat messages.',
    technical: 'The provider request keeps the latest 12 non-system messages, with each message bounded before it enters the prompt.',
    minsky: 'Agent sensors: chat messages provide the information the AI uses to choose a reply.',
    formula: 'Window W_t = {m_{t-11}, ..., m_t} | |W_t| <= 12'
  },
  {
    title: '2. Choose Turn',
    badge: 'Agent Deliberation',
    headline: 'Decide whether to reply',
    desc: 'Check whether someone asked the AI a question and whether it spoke recently.',
    technical: 'Every round question schedules an answer. Chat replies use a 4-second cooldown; direct address permits a reply, while other questions use a 55% gate and ambient chat a 25% gate.',
    minsky: 'Agent policy: rules and random choices decide whether the AI speaks or waits.',
    formula: 'Round question: scheduled reply | Chat: 4s cooldown, then reply policy'
  },
  {
    title: '3. Recall Persona',
    badge: 'Knowledge Representation',
    headline: 'Recall the same fictional facts',
    desc: 'Load saved fictional facts such as breakfast, hobby, location and plans.',
    technical: 'SHA-256(RoomId:BotId) indexes fixed value lists, so the same participant receives the same cover memory throughout the room.',
    minsky: 'Frame-like memory: named slots hold facts, for example Breakfast = tea and Hobby = cycling.',
    formula: 'Frame = SHA256(RoomID || AgentID) mod |PersonaCatalog|'
  },
  {
    title: '4. Generate',
    badge: 'Generative AI',
    headline: 'Ask the language model for a reply',
    desc: 'Send the persona and recent chat to a hosted language model. It writes a short answer.',
    technical: 'The request uses temperature 0.7 and max_tokens 160. Instructions prefer simple English, usually 2–20 words, with occasional explanations up to 45 words.',
    minsky: 'Generative AI: a language model creates text from instructions and conversation context. We use a hosted model; we do not train it.',
    formula: 'max_tokens = 160 | temperature = 0.7 | timeout bounded by configuration'
  },
  {
    title: '5. Validate',
    badge: 'Responsible AI',
    headline: 'Check the reply before sending',
    desc: 'Reject replies that reveal private instructions, repeat an earlier answer or exceed the allowed size.',
    technical: 'revealsPrivateContext() detects explicit role, system-prompt and credential disclosures. Invalid, oversized or repeated long output is rejected.',
    minsky: 'Rule-based checks try to block role and prompt disclosures. These checks reduce risk but cannot guarantee protection.',
    formula: 'Guard(R) = R if safe; Fallback if private context detected'
  },
  {
    title: '6. Deliver',
    badge: 'Human Pacing Actuator',
    headline: 'Wait briefly, then send the reply',
    desc: 'Show typing, wait for a short delay and send the answer using the AI’s match name.',
    technical: 'Reading takes 0.35–1.2 seconds. Planned composing delay starts at 1.2 seconds, adds 0.08–0.18 seconds per word and up to 0.5 seconds jitter, with a 5-second cap. Provider time can add latency.',
    minsky: 'Agent actions: typing status and chat messages are how the AI acts in the room.',
    formula: 'Compose = min(5s, 1.2s + words × U(0.08, 0.18)s + U(0, 0.5)s)'
  }
];

const peasMatrix = [
  {
    agent: 'Actor AI', role: 'Generative Dialogue Agent', badge: 'Generative AI',
    p: 'Stay hidden and keep the story consistent.',
    e: 'A room with human players and hidden roles.',
    a: 'Send replies, show typing or wait.',
    s: 'Recent chat, current question and persona facts.',
  },
  {
    agent: 'Detective AI', role: 'Discriminative ML Microservice', badge: 'Supervised ML',
    p: 'Provide useful pattern scores and clear clues.',
    e: 'Messages submitted during the game.',
    a: 'Return a score and explanation flags.',
    s: 'Message text and observed response time.',
  },
  {
    agent: 'Game Engine', role: 'Authoritative Arbiter', badge: 'FSM & CSP',
    p: 'Apply the rules and keep players in sync.',
    e: 'Rooms, player connections and saved state.',
    a: 'Start rounds, update strikes and end games.',
    s: 'Player actions, timers and disconnects.',
  },
  {
    agent: 'Human player', role: 'Makes the final decision', badge: 'Human-in-the-Loop',
    p: 'Find the AI before strikes run out.',
    e: 'A timed chat room with hidden roles.',
    a: 'Ask, reply and pick a suspect.',
    s: 'Chat, questions, timer and model clues.',
  },
];

const featuresList = [
  { symbol: 'x₁', name: 'WPM Anomaly', val: '1.0000', desc: 'Observed word count / response time, normalized against 130 WPM' },
  { symbol: 'x₂', name: 'Evasive Wording Index', val: '0.1562', desc: 'Density of exact hedge and deflection terms from a curated lexicon' },
  { symbol: 'x₃', name: 'Defensive Pattern Count', val: '0.0000', desc: 'Selected defensive phrases matched by regular expressions, normalized against two hits' },
  { symbol: 'x₄', name: 'Complexity Proxy', val: '0.3929', desc: 'Average word length combined with long-word density' },
  { symbol: 'x₅', name: 'Punctuation Anomaly', val: '0.0000', desc: 'Repeated ellipses, exclamation marks and question marks; single marks do not count' },
  { symbol: 'x₆', name: 'Lexical Richness (TTR)', val: '1.0000', desc: 'Unique words divided by total words in this statement' },
  { symbol: 'x₇', name: 'Normalized Word Count', val: '0.8889', desc: 'Word count normalized against an 18-word reference' },
  { symbol: 'x₈', name: 'Capitalization Ratio', val: '0.0238', desc: 'Uppercase characters divided by all message characters' },
];

const suspectsData = [
  { name: 'Ember', score: 24, badge: 'LOW', quote: 'Was at the 3rd floor library studying until 8:30 PM.', isAI: false },
  { name: 'Atlas', score: 38, badge: 'MED', quote: 'Left lab late, mess food was cold so grabbed maggi.', isAI: false },
  { name: 'Nova', score: 76, badge: 'HIGH', quote: 'Honestly I made tea and left for class around nine.', isAI: true },
  { name: 'River', score: 29, badge: 'LOW', quote: 'Roommate and I were discussing the assignment.', isAI: false },
];

const initialChapter = () => {
  const requested = Number.parseInt(new URLSearchParams(window.location.search).get('slide'), 10);
  return Number.isInteger(requested) ? Math.max(0, Math.min(chapters.length - 1, requested - 1)) : 0;
};

function Source({ children }) {
  return <p className="sc-source">Implementation / {children}</p>;
}

/* Stable captures of the real project keep the presentation reliable offline. */
function Preview({ page = '', label, image }) {
  const srcUrl = page ? `/${page}` : '/';

  return (
    <div className="sc-preview-wrapper">
      <figure className="sc-preview">
        <div className="sc-browser">
          <i /><i /><i />
          <span>PickMe / {label}</span>
          <a href={srcUrl} target="_blank" rel="noreferrer" aria-label={`Open ${label}`}>
            <ExternalLink size={13} />
          </a>
        </div>
        <div className="sc-viewport">
          <img src={image} alt={`Actual PickMe ${label} interface`} loading="eager" decoding="sync" fetchPriority="high" />
        </div>
        <figcaption>Actual project interface · captured from this build</figcaption>
      </figure>
    </div>
  );
}

export function ShowcasePage() {
  const [chapter, setChapter] = useState(initialChapter);
  const [flow, setFlow] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [actor, setActor] = useState(0);
  const [round, setRound] = useState(1);
  const [cleared, setCleared] = useState([]);
  const [outcome, setOutcome] = useState('IN_PROGRESS');
  const [notice, setNotice] = useState('Select a participant to execute an accusation and test the pruning logic.');
  const [fullscreenError, setFullscreenError] = useState('');

  const [code, title, subtitle] = chapters[chapter];
  const navigate = delta => setChapter(c => Math.max(0, Math.min(chapters.length - 1, c + delta)));

  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set('slide', String(chapter + 1));
    window.history.replaceState({}, '', url);
  }, [chapter]);

  useEffect(() => {
    const key = e => {
      if (e.target.closest('input, textarea, select, [contenteditable="true"]')) return;
      if (['ArrowRight', 'PageDown'].includes(e.key)) { e.preventDefault(); navigate(1); }
      else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); navigate(-1); }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);

  useEffect(() => {
    if (!playing || chapter !== 4) return undefined;
    const t = setInterval(() => setFlow(f => (f + 1) % stages.length), 3200);
    return () => clearInterval(t);
  }, [playing, chapter]);

  function pick(index) {
    if (outcome !== 'IN_PROGRESS' || cleared.includes(index)) return;
    if (index === 2) {
      setOutcome('VICTORY');
      setNotice('Target Nova confirmed as Hidden AI! Hypothesis tree collapsed — immediate victory with strikes preserved.');
    } else {
      const next = [...cleared, index];
      setCleared(next);
      if (next.length >= 2) {
        setOutcome('DEFEAT');
        setNotice('Zero strikes remain! Operative team exhausted all allowances. Nova unmasked as the infiltrator.');
      } else {
        setNotice(`Wrong pick! ${suspectsData[index].name} cleared as innocent human. Strike deducted. Candidate pool pruned to ${4 - next.length}.`);
      }
    }
  }

  return (
    <div className="sc-root light">

      {/* ── Top Header ── */}
      <header className="sc-top">
        <a href="/" className="sc-brand">PICK<span>ME</span><small>AI COURSE PROJECT</small></a>
        <div className="sc-actions">
          <a href="/" target="_blank" rel="noreferrer">Open game <ExternalLink size={12} /></a>
          <button
            aria-label="Toggle full screen"
            onClick={async () => {
              try {
                if (document.fullscreenElement) await document.exitFullscreen();
                else await document.documentElement.requestFullscreen();
              } catch {
                setFullscreenError('Use your browser’s full-screen command.');
              }
            }}
          >
            <Maximize size={15} />
          </button>
        </div>
      </header>

      {/* ── Chapters Nav ── */}
      <nav className="sc-chapters" aria-label="Presentation chapters">
        {chapters.map(([name], i) => (
          <button
            key={name}
            aria-current={chapter === i ? 'step' : undefined}
            onClick={() => setChapter(i)}
          >
            <small>{String(i + 1).padStart(2, '0')}</small>
            {name}
          </button>
        ))}
      </nav>

      {/* ── Main Slide Viewport ── */}
      <main className={`sc-main sc-slide-${chapter + 1}`} key={chapter}>

        {/* Slide Header */}
        <div className="sc-heading">
          <p className="sc-eyebrow">CASE FILE {String(chapter + 1).padStart(2, '0')} / {code}</p>
          <h1>{title}<span>.</span></h1>
          <p>{subtitle}</p>
        </div>

        {/* ── SLIDE 1: BRIEF ── */}
        {chapter === 0 && (
          <div className="sc-body">
            <div className="sc-split sc-hero">
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <span className="sc-tag">EXPLAINABLE AI × SOCIAL DEDUCTION</span>
                <h2>Who sounds<br />human to you?</h2>
                <p>Talk. Compare. Question. Find the hidden participant before your strikes run out.</p>
                <button className="sc-primary" onClick={() => setChapter(4)}>
                  Trace a match <ArrowRight size={16} />
                </button>
                <div className="sc-stats">
                  <div><b>01</b><span>hidden AI</span></div>
                  <div><b>02</b><span>AI responsibilities</span></div>
                  <div><b>08</b><span>ML features</span></div>
                </div>
              </div>
              <Preview page="" label="home" image={homeScreenshot} />
            </div>
            <div className="sc-overview-cards">
              <article><span>ACTOR AI</span><h3>Writes replies using recent chat and a saved fictional story.</h3></article>
              <article><span>DETECTIVE AI</span><h3>Looks for message patterns and returns a score with clues.</h3></article>
              <article><span>ROOM ENGINE</span><h3>Manages players, rounds, timers, strikes and results.</h3></article>
              <article><span>HUMAN PLAYERS</span><h3>Question the room, compare evidence and make the final accusation.</h3></article>
            </div>
          </div>
        )}

        {/* ── SLIDE 2: INTEL ── */}
        {chapter === 1 && (
          <div className="sc-body">
            <div className="sc-split">
              <Preview page="rules" label="rules and outcomes" image={rulesScreenshot} />
              <div className="sc-intel-panel">
                <h2>Conversation is the playing field.</h2>
                <div className="sc-intel-grid">
                  {[
                    ['MISSION', 'Find exactly one hidden AI before the shared strike allowance reaches zero.'],
                    ['WHAT PLAYERS SEE', 'Questions, chat, match names, timers and message-pattern clues.'],
                    ['WHAT STAYS HIDDEN', 'Only the server knows each participant’s true role.'],
                    ['WHAT PLAYERS DO', 'Ask questions, compare answers and pick a suspect.'],
                  ].map(([label, text]) => <article key={label}><span>{label}</span><h3>{text}</h3></article>)}
                </div>
                <p className="sc-note">
                  <strong>AI environment:</strong> multiple agents share a changing room with hidden roles and random events. A correct pick wins; a wrong pick clears a human and costs one strike.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ── SLIDE 3: PEAS ── */}
        {chapter === 2 && (
          <div className="sc-body">
            <div className="sc-peas-wrap">
              <div className="sc-peas-container">
                <table className="sc-peas-table">
                  <thead>
                    <tr>
                      <th style={{ width: '18%' }}>Agent Role &amp; Type</th>
                      <th style={{ width: '25%' }}>Performance Measure (P)</th>
                      <th style={{ width: '19%' }}>Environment (E)</th>
                      <th style={{ width: '19%' }}>Actuators (A)</th>
                      <th style={{ width: '19%' }}>Sensors (S)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {peasMatrix.map(row => (
                      <tr key={row.agent}>
                        <td>
                          <span className="sc-peas-badge">{row.badge}</span>
                          <strong className="sc-peas-agent-name">{row.agent}</strong>
                          <div className="sc-peas-agent-role">{row.role}</div>
                        </td>
                        <td>{row.p}</td>
                        <td>{row.e}</td>
                        <td>{row.a}</td>
                        <td>{row.s}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="sc-taxonomy-bar">
                <div className="sc-tax-card">
                  <span className="sc-tag">TAXONOMY</span>
                  <h3>Partially Observable</h3>
                  <p>Private roles hidden server-side; clients receive only match callsigns and dialogue.</p>
                </div>
                <div className="sc-tax-card">
                  <span className="sc-tag">TAXONOMY</span>
                  <h3>Multi-Agent &amp; Adversarial</h3>
                  <p>Humans cooperate to find evidence; hidden AI blends in to exhaust strikes.</p>
                </div>
                <div className="sc-tax-card">
                  <span className="sc-tag">TAXONOMY</span>
                  <h3>Dynamic &amp; Stochastic</h3>
                  <p>Round clocks tick continuously; question decks are shuffled with Fisher-Yates randomness.</p>
                </div>
              </div>
              <Source>botActorService.js · mlClient.js · gameEngine.js</Source>
            </div>
          </div>
        )}

        {/* ── SLIDE 4: LOADOUT ── */}
        {chapter === 3 && (
          <div className="sc-body">
            <div className="sc-loadout">
              <div className="sc-stack">
                <article>
                  <span>INTERFACE</span>
                  <h2>React + Vite</h2>
                  <p>Room setup · chat · timers · statement clues · accusation</p>
                </article>
                <div className="sc-wire">⇄ Socket.IO</div>
                <article className="sc-accent">
                  <span>AUTHORITY</span>
                  <h2>Node + Express</h2>
                  <p>Identity · room state · rules · CSP constraints · persistence</p>
                </article>
              </div>
              <div className="sc-branches">
                <article>
                  <span>GENERATION BRANCH</span>
                  <h3>Actor / hosted LLM</h3>
                  <p>Saved persona + recent chat → decide whether to speak → generate a reply → send after a delay.</p>
                </article>
                <article>
                  <span>SCORING BRANCH</span>
                  <h3>FastAPI + scikit-learn</h3>
                  <p>Message + timing → eight numeric features → Logistic Regression → score and clues.</p>
                </article>
                <article>
                  <span>PERSISTENCE BRANCH</span>
                  <h3>PostgreSQL</h3>
                  <p>Saves room state so players can recover their session after a refresh or reconnect.</p>
                </article>
              </div>
              <Source>gameEngine.js · botActorService.js · mlClient.js · roomStore.js</Source>
            </div>
          </div>
        )}

        {/* ── SLIDE 5: FLOW (RICH CONTENT UPGRADE) ── */}
        {chapter === 4 && (
          <div className="sc-body">
            {/* Top 6 Step Buttons */}
            <div className="sc-flow">
              {stages.map((st, i) => (
                <button
                  key={st.name}
                  className={flow === i ? 'active' : ''}
                  onClick={() => { setFlow(i); setPlaying(false); }}
                >
                  <small>{st.tag}</small>
                  <strong>{st.name}</strong>
                  {i < stages.length - 1 && <span>→</span>}
                </button>
              ))}
            </div>

            {/* Active Step Detailed Showcase Box */}
            <div className="sc-flow-detail" aria-live="polite">
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                  <span className="sc-tag">STEP {flow + 1} OF 6</span>
                  <span className="sc-step-badge">{stages[flow].tag}</span>
                </div>
                <h2>{stages[flow].title}</h2>
                <p className="sc-flow-desc">{stages[flow].desc}</p>
                
                {/* 2 Detailed Cards Side-by-Side */}
                <div className="sc-flow-subgrid">
                  <div className="sc-subcard">
                    <span className="sc-subcard-label">HOW THE GAME DOES IT</span>
                    <p>{stages[flow].engine}</p>
                    <small>Game rule: {stages[flow].invariant}</small>
                  </div>
                  <div className="sc-subcard">
                    <span className="sc-subcard-label">COURSE TOPIC</span>
                    <p>{stages[flow].syllabus}</p>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                <button className="sc-primary" onClick={() => setPlaying(!playing)}>
                  {playing ? 'Pause flow' : 'Auto-play flow'}
                </button>
                <span style={{ fontSize: '10px', color: '#888' }}>
                  {playing ? '▶ 3.2s step timer' : 'Click steps or auto-play'}
                </span>
              </div>
            </div>

            {/* Bottom 3 Terminal Branches */}
            <div className="sc-flow-branches">
              <article>
                <b>↳ Round Timer Expires (CSP Scaling)</b>
                <p>Advance round r → r+1. Recalculate timer T(r) = max(15, T₀ - 5(r-1)), increment word target W(r), pull next tier inquiry.</p>
              </article>
              <article>
                <b>↳ Correct Pick (AI Unmasked)</b>
                <p>Instant VICTORY! Engine halts room timer, reveals private AI identity, calculates score from efficiency and preserved strikes.</p>
              </article>
              <article>
                <b>↳ Wrong Pick (Human Cleared)</b>
                <p>Prune candidate pool (S ← S - &#123;x&#125;). Deduct 1 strike. If strikes == 0, trigger DEFEAT; otherwise room continues.</p>
              </article>
            </div>
            <Source>gameEngine.js: advanceNextRound / executeRoomPick · socketHandlers.js</Source>
          </div>
        )}

        {/* ── SLIDE 6: ACTOR (RICH CONTENT UPGRADE) ── */}
        {chapter === 5 && (
          <div className="sc-body">
            <div className="sc-split" style={{ alignItems: 'stretch' }}>
              {/* Left Pipeline Selector */}
              <div className="sc-pipeline">
                {actorStages.map((st, i) => (
                  <button
                    key={st.title}
                    className={actor === i ? 'active' : ''}
                    onClick={() => setActor(i)}
                  >
                    <span className="sc-pipeline-num">{i + 1}</span>
                    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 }}>
                      <strong>{st.title}</strong>
                      <small style={{ fontSize: '9.5px', color: '#888' }}>{st.badge}</small>
                    </div>
                    <ArrowRight size={14} />
                  </button>
                ))}
                <Source>actorTurn.js · botActorService.js</Source>
              </div>

              {/* Right Agent Card with Deep Content */}
              <article className="sc-agent">
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <span className="sc-tag">ACTOR AI · STEP {actor + 1}</span>
                      <span className="sc-step-badge">{actorStages[actor].badge}</span>
                    </div>
                    <h2>{actorStages[actor].headline}</h2>
                  </div>
                  <div className="sc-agent-badge-box">
                    <Bot size={26} />
                  </div>
                </div>

                <p className="sc-agent-desc">{actorStages[actor].desc}</p>

                {/* 2 Technical Detail Cards */}
                <div className="sc-agent-grid">
                  <div className="sc-agent-card">
                    <span className="sc-subcard-label">HOW IT WORKS</span>
                    <p>{actorStages[actor].technical}</p>
                  </div>
                  <div className="sc-agent-card">
                    <span className="sc-subcard-label">COURSE TOPIC</span>
                    <p>{actorStages[actor].minsky}</p>
                  </div>
                </div>

                {/* Formula / Constraint Badge */}
                <div className="sc-formula-pill">
                  <span style={{ fontWeight: 800, color: '#cf3156', marginRight: '8px' }}>RULE:</span>
                  <code>{actorStages[actor].formula}</code>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto' }}>
                  <div className="sc-typing"><i /><i /><i /><span>Waiting before sending</span></div>
                  <small style={{ fontSize: '10.5px', color: '#777' }}>Seed: SHA-256(RoomId:BotId) · Bounded Context</small>
                </div>
              </article>
            </div>
          </div>
        )}

        {/* ── SLIDE 7: DETECTIVE (RICH CONTENT UPGRADE) ── */}
        {chapter === 6 && (
          <div className="sc-body">
            <div className="sc-ml">
              {/* Card 1: Raw Observations & Telemetry */}
              <article>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span className="sc-tag">01 / OBSERVATIONS</span>
                  <span className="sc-step-badge">INPUT TELEMETRY</span>
                </div>
                <h2>A Statement</h2>
                <blockquote>&ldquo;Honestly I made tea and left for class around nine, was rushing because of the rain.&rdquo;</blockquote>
                
                <div className="sc-obs-metrics">
                  <div><span>Latency Delta:</span><b>Δt = 2,420 ms</b></div>
                  <div><span>Message Length:</span><b>L = 84 chars (16 words)</b></div>
                  <div><span>Punctuation Count:</span><b>2 marks (comma, period)</b></div>
                  <div><span>Uppercase Ratio:</span><b>0.024 (2/84)</b></div>
                </div>
                <p style={{ marginTop: '8px', fontSize: '11px', color: '#777' }}>
                  Roles are strictly sealed server-side. Detection evaluates empirical behavioral signals only.
                </p>
              </article>

              {/* Card 2: 8 Extracted Features with Math Values */}
              <article>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span className="sc-tag">02 / FEATURE VECTOR</span>
                  <span className="sc-step-badge">x ∈ ℝ⁸</span>
                </div>
                <h2>Extracted Signals</h2>
                <div className="sc-features-rich">
                  {featuresList.map(f => (
                    <div key={f.symbol} className="sc-feat-row">
                      <div className="sc-feat-left">
                        <small>{f.symbol}</small>
                        <span>{f.name}</span>
                      </div>
                      <div className="sc-feat-right">
                        <b>{f.val}</b>
                      </div>
                    </div>
                  ))}
                </div>
              </article>

              {/* Card 3: Logistic Regression Inference */}
              <article>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span className="sc-tag">03 / INFERENCE</span>
                  <span className="sc-step-badge">CLASSIFICATION</span>
                </div>
                <h2>Logistic Regression</h2>
                <div className="sc-formula" style={{ margin: '8px 0' }}>
                  z = wᵀx + b = ∑ᵢ wᵢ xᵢ + b<br />
                  p = 1 / (1 + e⁻ᶻ)
                </div>
                <div className="sc-score-badge-box">
                  <div><span>MODEL OUTPUT FOR THIS SAMPLE</span><b>42 PATTERN SCORE</b></div>
                  <span className="sc-prob-tag">p = 0.4218</span>
                </div>
                <p style={{ marginTop: '8px', fontSize: '11px', color: '#555' }}>
                  Sigmoid output scaled to [5, 98] range to prevent overconfident false positives.
                </p>
                <div className="sc-clue-pill">
                  <b>Explanation flag:</b> Fast message delivery — timing is only a weak clue.
                </div>
              </article>
            </div>

            {/* Evidence Rationale Bar */}
            <div className="sc-evidence-rich">
              <div className="sc-ev-card">
                <b>1. Why this model?</b>
                <p>Logistic Regression is a simple baseline with learned feature weights. Separate feature rules provide readable clues.</p>
              </div>
              <div className="sc-ev-card">
                <b>2. Small Held-Out Evaluation</b>
                <p>The stored artifact records 21 training and 9 test statements; this is coursework evidence, not broad real-world validation.</p>
              </div>
              <div className="sc-ev-card">
                <b>3. Human-in-the-Loop</b>
                <p>A score is a clue, not proof. The player decides whom to pick.</p>
              </div>
            </div>
            <Source>feature_extractor.py · train_baseline.py · model.py · model_weights.json</Source>
          </div>
        )}

        {/* ── SLIDE 8: PRESSURE (CSP) ── */}
        {chapter === 7 && (
          <div className="sc-body">
            <div className="sc-split" style={{ alignItems: 'stretch' }}>
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <h2>Turn the round dial.</h2>
                <p>Constraint view: X = &#123;Timer, DetailTarget, QuestionTier&#125;.
                  Explore the deterministic bounds used by the game engine.</p>
                <label className="sc-slider">
                  Round <b>{round}</b>
                  <input
                    type="range" min="1" max="12" value={round}
                    onChange={e => setRound(Number(e.target.value))}
                  />
                </label>
                <div className="sc-stats" style={{ marginTop: '14px' }}>
                  <div><b>{Math.max(15, 60 - 5 * (round - 1))}s</b><span>round timer</span></div>
                  <div><b>{4 + 5 * (round - 1)}w</b><span>detail target</span></div>
                  <div><b>Tier {Math.min(3, 1 + Math.floor((round - 1) / 3))}</b><span>question tier</span></div>
                </div>
                <p className="sc-formula">T(r) = max(15, T₀ &minus; 5(r &minus; 1)) &nbsp;|&nbsp; W(r) = W₀ + 5(r &minus; 1)</p>
              </div>
              <div className="sc-paper">
                <h2>Fresh questions. Bounded pressure.</h2>
                <p>80 prompts form three tier decks: 30 / 30 / 20. Fisher&ndash;Yates shuffles each deck privately.
                  Questions repeat only after the tier deck is exhausted.</p>
                <div className="sc-deck">
                  {[1, 2, 3, 4].map(n => (
                    <span key={n} style={{ transform: `rotate(${(n - 2) * 5}deg)` }}>
                      ?<small>TIER {Math.min(3, 1 + Math.floor((round - 1) / 3))}</small>
                    </span>
                  ))}
                </div>
                <p className="sc-note">
                  Constraint-based progression is implemented; a backtracking CSP solver is not.
                  The rising detail target is guidance: short natural chat remains allowed.
                </p>
                <Source>gameEngine.js · questionBank.json</Source>
              </div>
            </div>
          </div>
        )}

        {/* ── SLIDE 9: THE PICK (RICH CONTENT UPGRADE) ── */}
        {chapter === 8 && (
          <div className="sc-body">
            <div className="sc-pick-wrap">
              {/* Header with Strikes Counter & Reset */}
              <div className="sc-demo-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span className="sc-tag">ACCUSATION PROTOCOL</span>
                  <span className="sc-step-badge">
                    STRIKES REMAINING: {2 - cleared.length} / 2
                  </span>
                  <span className="sc-step-badge" style={{ background: '#eef2ff', color: '#4338ca' }}>
                    HYPOTHESIS POOL: {4 - cleared.length} SUSPECTS
                  </span>
                </div>
                <button className="sc-reset-btn" onClick={() => {
                  setCleared([]); setOutcome('IN_PROGRESS');
                  setNotice('Select a participant to execute an accusation and test the pruning logic.');
                }}>&#8635; Reset Simulation</button>
              </div>

              {/* 4 Suspect Forensic Dossier Cards */}
              <div className="sc-suspects-rich">
                {suspectsData.map((s, i) => {
                  const isCleared = cleared.includes(i);
                  const isRevealed = outcome !== 'IN_PROGRESS' && s.isAI;
                  return (
                    <button
                      key={s.name}
                      className={`sc-suspect-card ${isCleared ? 'cleared' : ''} ${isRevealed ? 'revealed' : ''}`}
                      disabled={outcome !== 'IN_PROGRESS' || isCleared}
                      onClick={() => pick(i)}
                    >
                      <div className="sc-suspect-top">
                        <div className="sc-tactical-avatar">
                          {isRevealed ? <Bot size={26} /> : isCleared ? <UserCheck size={26} /> : <User size={26} />}
                        </div>
                        <div className="sc-suspect-identity">
                          <h3>{s.name}</h3>
                          <span className={`sc-poly-badge ${s.badge.toLowerCase()}`}>
                            PATTERN CLUE: {s.score} {s.badge}
                          </span>
                        </div>
                      </div>

                      <div className="sc-suspect-quote">
                        <span>LATEST STATEMENT:</span>
                        <p>&ldquo;{s.quote}&rdquo;</p>
                      </div>

                      <div className="sc-suspect-status">
                        {isRevealed ? (
                          <strong style={{ color: '#cf3156' }}>🎯 HIDDEN AI UNMASKED</strong>
                        ) : isCleared ? (
                          <strong style={{ color: '#059669' }}>✓ INNOCENT HUMAN CLEARED</strong>
                        ) : (
                          <span>COMMIT ACCUSATION [PICK]</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Mathematical Telemetry Bar */}
              <div className="sc-pruning-telemetry">
                <div className="sc-tele-item">
                  <span className="sc-subcard-label">HYPOTHESIS CANDIDATES</span>
                  <b>|S| = {4 - cleared.length} suspects</b>
                  <small>Prior P(AI) = {Math.round(100 / (4 - cleared.length))}% per active suspect</small>
                </div>
                <div className="sc-tele-item">
                  <span className="sc-subcard-label">BRANCH ELIMINATION</span>
                  <b>{cleared.length} branches pruned</b>
                  <small>Verified innocents excluded from search space</small>
                </div>
                <div className="sc-tele-item">
                  <span className="sc-subcard-label">EFFICIENCY SCORE FORMULA</span>
                  <b>Base − (messages × 10) − (seconds × 2) + (strikes × 250)</b>
                  <small>Difficulty selects the base; quicker, focused play and preserved strikes score higher</small>
                </div>
              </div>

              {/* Live Outcome Notice Banner */}
              <div className={`sc-result ${outcome.toLowerCase()}`} aria-live="polite">
                <strong>{outcome.replace('_', ' ')} · {2 - cleared.length} strikes remaining</strong>
                <p>{notice}</p>
              </div>
              <Source>gameEngine.js: executeRoomPick · calcEfficiencyScore</Source>
            </div>
          </div>
        )}

        {/* ── SLIDE 10: DEBRIEF ── */}
        {chapter === 9 && (
          <div className="sc-body">
            <div className="sc-summary">
              {[
                ['INTELLIGENT AGENTS & PEAS',   'The Actor reads chat and replies. The Detective reads message features and returns clues. Each has its own inputs, actions and goal.'],
                ['KNOWLEDGE REPRESENTATION',  'Named persona slots store fictional facts such as breakfast and hobby. Recent chat helps the AI answer follow-up questions.'],
                ['SUPERVISED LEARNING & CONSTRAINTS',  'Logistic Regression learns weights from labelled messages. Round rules reduce the timer while keeping a 15-second minimum.'],
                ['HUMAN JUDGMENT & PRIVACY',    'True roles stay on the server. The small training dataset limits reliability, so model scores are clues and players make the final pick.'],
              ].map(([heading, text]) => (
                <article key={heading}>
                  <span>{heading}</span>
                  <h3>{text}</h3>
                </article>
              ))}
            </div>
            <div className="sc-closing">
              <h2>Can you find the hidden AI?</h2>
              <a className="sc-primary" href="/" target="_blank" rel="noreferrer">
                Open the actual game <ExternalLink size={15} />
              </a>
            </div>
            <p className="sc-note">
              Course boundaries: suspect elimination is pruning, not A*. Hosted LLM inference is used;
              Transformer training, GANs and VAEs are not implemented.
              Next steps: broader data, independent player evaluation and operational testing.
            </p>
          </div>
        )}

      </main>

      {/* ── Footer ── */}
      <footer className="sc-footer">
        <span>{fullscreenError || 'PICKME / FIND THE HIDDEN AI'}</span>
        <div>
          <button onClick={() => navigate(-1)} disabled={chapter === 0} aria-label="Previous chapter">
            <ArrowLeft size={15} />
          </button>
          <span>{String(chapter + 1).padStart(2, '0')} / {chapters.length}</span>
          <button onClick={() => navigate(1)} disabled={chapter === chapters.length - 1} aria-label="Next chapter">
            <ArrowRight size={15} />
          </button>
        </div>
        <small>&larr; &rarr; to navigate</small>
      </footer>
    </div>
  );
}
