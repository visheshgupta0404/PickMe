"""Build the reference-style PickMe academic report and its page previews."""
from pathlib import Path
import json
from html import escape
from reportlab.pdfgen import canvas
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, Image, KeepTogether
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY
from reportlab.lib.pagesizes import A4
from reportlab.graphics.shapes import Drawing, Rect, String, Line, Polygon
import pypdfium2 as pdfium
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'endterm content'
PDF = OUT / 'PickMe_AI_Report_Vishesh_Gupta_240692.pdf'
QA = ROOT / 'tmp' / 'pickme-report-review'
QA.mkdir(parents=True, exist_ok=True)
styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name='BodyReport', fontName='Helvetica', fontSize=10.6, leading=15.2,
    spaceAfter=9, alignment=TA_JUSTIFY))
styles.add(ParagraphStyle(name='SmallReport', fontName='Helvetica', fontSize=9, leading=12.3, spaceAfter=7))
styles.add(ParagraphStyle(name='CoverReport', fontName='Helvetica-Bold', fontSize=18, leading=25,
    alignment=TA_CENTER, spaceAfter=18))
styles.add(ParagraphStyle(name='CenterReport', fontName='Helvetica', fontSize=11, leading=17,
    alignment=TA_CENTER, spaceAfter=14))
styles.add(ParagraphStyle(name='CaptionReport', fontName='Helvetica-Oblique', fontSize=9.2,
    leading=13, alignment=TA_CENTER, spaceAfter=12))
styles.add(ParagraphStyle(name='CellReport', fontName='Helvetica', fontSize=9.1, leading=12))
styles.add(ParagraphStyle(name='CodeReport', fontName='Courier', fontSize=8.4, leading=12, spaceAfter=9))
styles['Heading1'].fontName = 'Helvetica-Bold'
styles['Heading1'].fontSize = 16
styles['Heading1'].leading = 21
styles['Heading1'].spaceAfter = 15
styles['Heading2'].fontName = 'Helvetica-Bold'
styles['Heading2'].fontSize = 12
styles['Heading2'].leading = 16
styles['Heading2'].spaceBefore = 9
styles['Heading2'].spaceAfter = 8
story = []
manifest = []

def p(text, style='BodyReport'):
    story.append(Paragraph(text, styles[style]))

def h(text):
    story.append(Paragraph(text, styles['Heading2']))

def page(title):
    if story:
        story.append(PageBreak())
    manifest.append(title)
    story.append(Paragraph(title, styles['Heading1']))

def table(headers, rows, widths):
    values = [[Paragraph(f'<b>{escape(str(x))}</b>', styles['CellReport']) for x in headers]]
    values += [[Paragraph(escape(str(x)), styles['CellReport']) for x in row] for row in rows]
    t = Table(values, colWidths=widths, repeatRows=1, hAlign='LEFT')
    t.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#eeeeee')),
        ('GRID', (0,0), (-1,-1), .4, colors.HexColor('#a6a6a6')),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('LEFTPADDING', (0,0), (-1,-1), 7), ('RIGHTPADDING', (0,0), (-1,-1), 7),
        ('TOPPADDING', (0,0), (-1,-1), 7), ('BOTTOMPADDING', (0,0), (-1,-1), 7),
    ]))
    story.append(t)
    story.append(Spacer(1, 12))

def caption(text): p(text, 'CaptionReport')

def box(d, x, y, w, ht, lines, fill='#f4f4f4'):
    d.add(Rect(x,y,w,ht,rx=4,ry=4,fillColor=colors.HexColor(fill),strokeColor=colors.HexColor('#555555'),strokeWidth=.7))
    first = y + ht/2 + (len(lines)-1)*6
    for i,line in enumerate(lines):
        d.add(String(x+w/2, first-i*12-3, line, textAnchor='middle', fontName='Helvetica', fontSize=9.3))

def arrow(d, x1,y1,x2,y2):
    d.add(Line(x1,y1,x2,y2,strokeColor=colors.HexColor('#444444'),strokeWidth=.8))
    if abs(y2-y1)>abs(x2-x1):
        s=1 if y2>y1 else -1
        pts=[x2,y2,x2-3,y2-6*s,x2+3,y2-6*s]
    else:
        s=1 if x2>x1 else -1
        pts=[x2,y2,x2-6*s,y2-3,x2-6*s,y2+3]
    d.add(Polygon(pts,fillColor=colors.HexColor('#444444'),strokeColor=None))

def architecture():
    d=Drawing(451,244)
    box(d,128,194,195,42,['React browser client','Room setup, chat, clues and picks'])
    box(d,128,116,195,48,['Node and Express room engine','Socket.IO, rules and private roles'])
    arrow(d,225,194,225,164)
    box(d,0,25,139,48,['Actor AI','Persona + hosted LLM'])
    box(d,157,25,139,48,['Detective AI','FastAPI + Logistic Regression'])
    box(d,314,25,137,48,['PostgreSQL','Private room snapshots'])
    for cx in (70,226,383):
        arrow(d,225,116,cx,73)
    return d

def workflow():
    d=Drawing(451,272)
    box(d,0,214,130,42,['Create room','Share code or WhatsApp link'])
    box(d,160,214,130,42,['Join and wait','Required humans connected'])
    box(d,320,214,130,42,['Start match','Fresh names, one hidden AI'])
    arrow(d,130,235,160,235); arrow(d,290,235,320,235)
    box(d,160,133,200,46,['Question and chat','Actor replies; Detective returns clues'])
    arrow(d,385,214,260,179)
    box(d,160,55,130,42,['Player makes a pick','Server checks the true role'])
    arrow(d,225,133,225,97)
    box(d,0,0,130,42,['Correct pick','Victory and reveal'], '#edf5ed')
    box(d,320,0,130,55,['Wrong pick: clear human','Lose one strike','Continue, or lose at zero'], '#fbefef')
    arrow(d,160,76,65,42); arrow(d,290,76,385,55)
    return d

# Front matter follows the reference report's academic structure.
manifest.append('Cover')
story.append(Spacer(1,56))
p('Project Report', 'CenterReport')
p('<b>Artificial Intelligence</b><br/>CSE3705', 'CenterReport')
story.append(Spacer(1,20))
p('PickMe<br/>An AI Social Deduction Game with<br/>Conversational Agents and Message Pattern Clues', 'CoverReport')
story.append(Spacer(1,20))
p('By<br/><b>Vishesh Gupta</b><br/><b>240692</b>', 'CenterReport')
story.append(Spacer(1,6))
logo = Image(str(OUT / 'assets' / 'bml-munjal-university-logo.png'), width=74, height=68, kind='proportional')
logo.hAlign = 'CENTER'
story.append(logo)
story.append(Spacer(1,14))
p('<b>Department of Computer Science and Engineering<br/>School of Engineering and Technology<br/>BML Munjal University</b>', 'CenterReport')
p('November 2026', 'CenterReport')
story.append(Spacer(1,18))
p('Course Supervisor<br/><b>Dr. Saurabh Mishra</b><br/>Assistant Professor<br/>School of Engineering &amp; Technology', 'CenterReport')

page('Declaration and Abstract')
h('Declaration by the Candidate')
p('I submit the project report entitled <b>PickMe An AI Social Deduction Game with Conversational Agents and Message Pattern Clues</b> for the Artificial Intelligence course CSE3705. This report describes the implementation, course concepts, evaluation and limitations of the project. External libraries, hosted language models and reference materials are acknowledged. The project has used AI-assisted development tools; the implementation and the claims in this report remain subject to my review and academic responsibility.')
p('Vishesh Gupta (240692)<br/><br/>Signature: ____________________<br/>Place: BML Munjal University<br/>Date: ____________________ November 2026')
h('Abstract')
p('PickMe is a multiplayer browser game in which human players try to identify one hidden AI through conversation. Its design separates two AI responsibilities. The Actor uses a stable fictional persona, recent chat and a hosted language model to write replies. The Detective extracts eight numeric features from each eligible statement and applies a trained Logistic Regression baseline to produce advisory message-pattern clues.')
p('A single server controls room membership, anonymous match identities, round timers, strikes and game outcomes. A correct pick wins immediately. A wrong pick clears a human from the suspect pool and consumes one shared strike. The project connects intelligent agents and PEAS, frame-like knowledge representation, supervised learning, constraint rules and candidate pruning.')
p('The stored classifier was evaluated on nine held-out statements from a 30-statement hand-authored dataset. Its perfect score on this tiny split is not evidence of reliable detection in real games. Automated checks verify selected functional and multiplayer properties, while broader real-player evaluation remains future work.')

page('Contents')
table(['Section','Printed page'],[
('1 Introduction','1'), ('2 Problem Statement','2'),
('3 Data and Knowledge Description','3-4'), ('4 Related Work and Course Foundations','5'),
('5 Methodology','6-10'), ('6 Technology Stack','11'),
('7 Experimental Results and Verification','12-13'),
('8 Contribution and Project Scope','14'), ('9 Conclusions and Future Work','14'),
('References','15'), ('Appendix','16'),
], [365,86])
h('Main course topics')
p('The report focuses on four topic groups: <b>intelligent agents and PEAS</b>, <b>knowledge representation</b>, <b>supervised learning</b>, and <b>constraints with candidate pruning</b>. Supporting software technologies are identified separately from AI algorithms.')
h('Project access')
p('Game: <link href="https://pickme-sand.vercel.app/">https://pickme-sand.vercel.app/</link><br/>Presentation: <link href="https://pickme-sand.vercel.app/showcase">https://pickme-sand.vercel.app/showcase</link><br/>Source: <link href="https://github.com/visheshgupta0404/PickMe">https://github.com/visheshgupta0404/PickMe</link>')
p('Implementation reviewed: commit f58d01d. Functional checks recorded on 18 November 2026. Screenshots in this report are captured project interfaces, not simulated gameplay results.', 'SmallReport')

page('1 Introduction')
p('Conversational AI can produce fluent text, but fluency alone does not explain whether a participant is human. PickMe turns that uncertainty into a social deduction game. A group of people enters a shared room with exactly one AI participant. The group asks questions, compares replies and decides whom to accuse.')
p('The interaction is Turing-inspired because conversation is used to judge whether a participant appears human. It is not a formal Turing Test and does not establish that the Actor is indistinguishable from a person. The practical goal is to create a playable environment where different AI ideas can be observed and explained.')
h('1.1 Two separate AI responsibilities')
p('The <b>Actor AI</b> creates dialogue. It uses recent messages and a stable fictional persona to answer in character. The <b>Detective AI</b> analyses observable message patterns. It converts a statement into eight numeric features and returns a model score with feature-based explanation flags. The Detective does not receive the hidden identity to calculate its score.')
p('This separation matters because creating a convincing answer and classifying a message are different tasks. The generative Actor does not decide who wins. The Detective does not submit accusations. Human players choose a suspect, and the server checks the actual role.')
h('1.2 Game structure')
p('A single room engine manages players, round progression and results. Each wrong pick clears a confirmed human from the remaining choices and deducts a strike. A correct pick ends in victory; exhausting strikes ends in defeat. Fresh match names and avatars reduce the ability to identify the AI from lobby membership rather than conversation.')
h('1.3 Course relevance')
p('The project demonstrates agent inputs and actions through PEAS, represents persona facts using named slots, trains a Logistic Regression model on labelled examples, and applies explicit limits to round settings. Cleared suspects illustrate candidate pruning. The report distinguishes these implemented mechanisms from algorithms such as A*, backtracking CSP search and reinforcement learning, which are not implemented.')

page('2 Problem Statement')
h('2.1 Problem')
p('Build a real-time multiplayer game in which humans can question one hidden AI without receiving its role from the client interface. The system must keep room state consistent across players, provide believable but bounded AI replies, and show useful message clues without presenting an uncertain score as proof.')
h('2.2 Objectives')
table(['Objective','Implemented approach'],[
('Keep roles hidden','Store true roles on the server and send sanitised match state with fresh aliases.'),
('Maintain conversation consistency','Use saved persona facts and a bounded recent-message history for Actor replies.'),
('Provide a simple ML baseline','Extract eight features and apply Logistic Regression trained on curated examples.'),
('Keep multiplayer rules consistent','Use one room engine for membership, strikes, timers and results.'),
('Support practical play','Provide reconnect sessions, room persistence, chat controls and WhatsApp invitations.'),
], [137,314])
h('2.3 Scope')
p('The current game uses one hidden AI and human players in the other seats. Rooms support three to eight participants. Natural text chat is the primary interaction. A hosted model is used for live Actor dialogue when configured; a scripted fallback exists, but strict deployment policy can require the hosted model and report failure rather than silently switch.')
h('2.4 Constraints')
p('The system depends on network access and service availability for multiplayer play and hosted dialogue. The database uses a single engine ownership model. The classifier dataset is small and stylistically narrow. Timing is observed response duration, not verified keystroke speed. These constraints limit both reliability and the interpretation of ML scores.')
h('2.5 Deliverables')
p('The deliverables are a React game client, Node backend, Python Detective service, persisted room state, automated tests, an interactive course presentation, speaking scripts, a Windows local launcher and this report.')

page('3 Data and Knowledge Description')
h('3.1 Curated classifier dataset')
p('The training script contains 30 hand-authored statements: 15 labelled innocent and 15 labelled infiltrator. Each record combines a statement, a supplied response duration and a binary label. These are fictional interrogation-style examples, not messages collected from independently verified human and AI participants.')
table(['Property','Value'],[
('Total records','30 hand-authored statements'), ('Class balance','15 innocent and 15 infiltrator examples'),
('Training split','21 records'), ('Held-out split','9 records: 5 label-0 and 4 label-1'),
('Split method','Stratified 70/30 split with random seed 42'),
('Classifier','LogisticRegression, C=1.5, lbfgs, max_iter=200'),
], [160,291])
p('The labels describe a designed difference in statement style. They do not establish a representative human-versus-AI ground truth. Related vocabulary and synthetic timing can make the held-out task easier than genuine gameplay. The stored weights should therefore be treated as a coursework baseline.')
h('3.2 Persona knowledge')
p('The Actor uses named facts such as location, breakfast, hobby, daily plan and speaking style. A deterministic hash of room and bot identity selects values from fixed lists. The same room participant therefore receives the same cover facts across turns. This is frame-like storage, not a full frame reasoning engine.')
h('3.3 Runtime room data')
p('The engine stores membership, private role information, aliases, status, round settings, strikes, messages and reconnect credentials. Only permitted public fields are sent to players. Private snapshots support recovery, while bounded message history prevents unlimited transcript growth.')
h('3.4 Question knowledge')
p('The question bank contains 80 prompts across three tiers: 30, 30 and 20. Each tier is shuffled into a room-specific deck. The engine advances through the deck before repeating its questions. Prompts are authored game content, not training examples for the Actor model.')

page('3 Data and Knowledge Description continued')
h('3.5 Eight message features')
table(['Feature','How the implementation measures it'],[
('Response-speed feature','Word count divided by response duration, expressed as WPM and capped after normalisation against 130 WPM.'),
('Evasive wording index','Density of exact hedge and deflection words from a fixed lexicon.'),
('Defensive pattern count','Regular-expression matches for selected defensive phrases, capped after two hits.'),
('Complexity proxy','Average word length combined with the proportion of long words; not a syntactic parse tree.'),
('Punctuation pattern','Repeated ellipses, question marks or exclamation marks. A single mark is not an anomaly.'),
('Lexical richness','Unique words divided by total words in the statement.'),
('Normalised length','Word count divided by an 18-word reference, bounded in the feature extractor.'),
('Capitalisation ratio','Uppercase characters divided by all message characters.'),
], [132,319])
h('3.6 Output data')
p('The Detective returns a score, sigmoid output, explanation flags and the feature breakdown. The displayed score is rounded from the model output and clipped to 5-98. This clipping only changes the display range; it does not calibrate the model or prevent false positives.')
p('Explanation flags are separate feature-threshold rules. A fast-delivery flag means the timing feature passed a threshold. It is not a causal explanation of every model weight and is not evidence that the sender is an AI.')
h('3.7 Data limitations')
p('Language style, copy-paste, short messages, network delays and English proficiency can affect these measurements. The extractor mainly tokenises English-like words. Real-player evaluation should include varied writing styles, languages and connection conditions before making general detection claims.')

page('4 Related Work and Course Foundations')
p('The design draws on established AI concepts rather than claiming a new detection method. The sources below explain the main ideas and how they relate to the implementation.')
table(['Source','Relevant idea','Use and boundary in PickMe'],[
('Russell and Norvig [1]','Intelligent agents, PEAS and environment properties','Describe what the Actor and Detective perceive, do and aim to achieve. PEAS is a design framework.'),
('Minsky [2]','Frames represent knowledge using structured slots','Persona fields store stable fictional facts. The project uses a frame-like representation, not general frame inference.'),
('scikit-learn documentation [3]','Logistic Regression classification','Train a supervised baseline from eight features. Inference uses exported weights and a sigmoid.'),
('scikit-learn calibration guide [4]','Predicted probabilities need calibration assessment','The sigmoid output is not established as real-world confidence. Display clipping does not solve calibration.'),
('Socket.IO documentation [5]','Realtime events and acknowledgements','Synchronise room actions and chat. This is application infrastructure, not an AI learning algorithm.'),
], [103,118,230])
h('4.1 Design choice')
p('A general language model is suitable for producing flexible dialogue, but the game needs deterministic rules for identity, strikes and outcomes. PickMe therefore places control in the server and uses the model only within a bounded Actor pipeline. The Detective is a separate, inspectable numeric baseline.')
h('4.2 Research gap and practical limitation')
p('The existing curated dataset does not show whether the Detective can separate natural human messages from current hosted-model replies. A useful next experiment is to collect consented gameplay messages, label their origin independently, and split evaluation by participant and match. This would test generalisation rather than recognition of a few authored styles.')

page('5 Methodology')
h('5.1 Overall architecture')
story.append(architecture())
caption('Figure 5.1  PickMe architecture and the separation of dialogue generation from message scoring')
p('All players connect to one Node room engine. The React client displays public room state and submits player actions. Socket.IO carries room events and chat. The server checks membership and applies rules before broadcasting an updated state.')
p('The Actor branch receives persona facts and recent chat to produce a reply. The Detective branch receives message text and observed response time to produce a clue. PostgreSQL stores private room snapshots. A session-level database lock prevents two engine instances from independently writing the same room store.')
h('5.2 Information flow and identity')
p('At match start the server assigns fresh aliases, public identifiers and avatars. The private identity map remains on the server. Lobby history is separated from match chat so players cannot simply map a lobby participant to a match alias. Sanitisation is checked by tests, but it is not a claim of formal anonymity against every possible behavioural inference.')
h('5.3 Persistence boundary')
p('Storage health is separate from basic process health. When persistence fails, gameplay mutations are blocked to avoid reporting successful actions that were not saved. This protects consistency but can interrupt play; automatic recovery and clearer storage error messages remain operational improvements.')

page('5 Methodology continued')
h('5.4 PEAS model')
table(['Agent','Performance','Environment','Actions','Inputs'],[
('Actor AI','Stay hidden; keep a consistent story','Shared room with hidden roles','Reply, show typing or wait','Recent chat, question, persona'),
('Detective AI','Useful pattern scores and readable clues','Submitted game messages','Return score and flags','Text and observed duration'),
('Game engine','Apply rules and keep players in sync','Rooms, connections and saved state','Start rounds, update strikes, end game','Actions, timers, disconnects'),
('Human player','Find the AI before strikes run out','Timed room with anonymous roles','Ask, reply, pick a suspect','Chat, questions, timer and clues'),
], [65,99,98,95,94])
caption('Table 5.1  PEAS describes responsibilities; it is not a classifier or learning algorithm')
h('5.5 Environment properties')
p('<b>Partially observable:</b> players observe messages but not true roles. <b>Multi-agent:</b> humans and one AI affect the shared conversation. <b>Sequential:</b> earlier replies and picks influence later choices. <b>Dynamic:</b> timers advance while conversation continues. <b>Stochastic:</b> human responses, shuffled questions and reply gates introduce uncertainty.')
h('5.6 State-based control')
p('The main room statuses are LOBBY, IN_PROGRESS, VICTORY and DEFEAT. A host can start only when required human membership is present. Picks are accepted only during a valid active match. Terminal results stop further match actions. The state machine provides control; it is not an AI search planner.')
p('Reconnect credentials restore an existing player seat after a refresh or temporary disconnect. A URL containing a room code is an invitation, not proof of membership. The server still validates the join and any required passcode.')

page('5 Methodology continued')
h('5.7 Actor pipeline')
table(['Step','Implementation'],[
('Observe','Read the newest message and a bounded window of up to 12 recent non-system messages.'),
('Choose a turn','Use a 12-second cooldown. Direct address permits a turn; otherwise a question uses a 55% gate and ambient chat a 25% gate, subject to other turn checks.'),
('Recall persona','Load deterministic fictional facts from named memory slots.'),
('Generate','Send instructions, persona and recent chat to the configured hosted language model.'),
('Validate','Reject detected private-context disclosures, invalid output and repeated long replies.'),
('Deliver','Show typing and send after a bounded word-dependent delay.'),
], [95,356])
h('5.8 Frame-like memory example')
p('A persona might store Breakfast = tea, Hobby = cycling and DayPlan = class. When a player asks about breakfast, the reply is grounded in that saved fact. When another player asks again, the same fact remains available. The language model chooses wording; the stored slots provide consistency. This is the practical connection to knowledge representation [2].')
h('5.9 Generation and pacing')
p('The hosted request uses temperature 0.7 and a 160-token output limit. Instructions prefer short, informal English replies. Planned composing delay starts at 1.8 seconds, adds a random 0.55-1.45 seconds per word and up to 2.5 seconds of jitter, and is capped at 24 seconds. Turn reading and cooldown checks also influence when a reply can occur.')
h('5.10 Limits of the Actor')
p('Persona grounding reduces contradictions but does not prove consistency across all questions. Pattern-based output checks cannot guarantee that prompt injection will never succeed. Human-like pacing is a presentation mechanism, not evidence that the model reasons like a person. The project does not train or fine-tune the hosted language model.')

page('5 Methodology continued')
h('5.11 Detective training and inference')
p('The training script extracts feature vectors from the 30 curated statements, makes a stratified split, and fits scikit-learn Logistic Regression. It exports the feature order, learned weights, bias and evaluation metadata to a JSON artifact. The inference service loads this artifact and checks its shape and finite numeric values.')
p('For feature vector x, learned weights w and bias b, inference uses:')
p('<b>z = w1*x1 + w2*x2 + ... + w8*x8 + b</b><br/><b>p = 1 / (1 + exp(-z))</b>')
p('The first equation combines the numeric features. The sigmoid maps the result to a value between zero and one. The implementation rounds 100*p and clips the displayed score to 5-98. A high output means resemblance to the curated positive-class pattern, not verified AI authorship.')
h('5.12 Worked example')
p('<i>Honestly I made tea and left for class around nine, was rushing because of the rain.</i>')
table(['Observed or calculated item','Value'],[
('Observed response duration','2.42 seconds'), ('Word count','16'),
('Feature vector in stored order','[1.0000, 0.1562, 0.0000, 0.3929, 0.0000, 1.0000, 0.8889, 0.0238]'),
('Sigmoid output','0.4218'), ('Displayed score','42'),
('Explanation flag','Fast message delivery - timing is only a weak clue'),
], [170,281])
h('5.13 Human oversight')
p('The true hidden role does not enter feature calculations or prediction. Metadata flags do not change the feature vector. Players can inspect clues and compare context before picking. The returned field called confidence is a distance-from-0.5 measure, not externally validated confidence. The model should not be used as a general authorship detector or to assess a person outside the game.')

page('5 Methodology continued')
h('5.14 Match workflow')
story.append(workflow())
caption('Figure 5.2  Actual room flow with server-checked pick outcomes')
h('5.15 Constraint-based round progression')
p('For round r, the engine applies Timer(r) = max(15, StartingTimer - 5*(r-1)), DetailTarget(r) = StartingMinWords + 5*(r-1), and Tier(r) = min(3, StartingTier + floor((r-1)/3)). The detail target is guidance; natural short chat remains allowed.')
p('These formulas relate to the course concept of constraints because variables have bounded values. They are fixed progression rules, not a backtracking CSP solver. Fisher-Yates shuffling supplies varied questions within each tier.')
h('5.16 Candidate pruning and strikes')
p('A correct accusation ends the match. A wrong accusation confirms a human and removes that target from the suspect set: S_next = S_current minus {cleared player}. One strike is deducted. If no strikes remain, the match ends in defeat. This illustrates candidate pruning; it does not implement A* or a heuristic search tree.')

page('6 Technology Stack')
table(['Layer','Technology','Purpose'],[
('Frontend','React, Vite, Tailwind CSS','Room setup, chat, timers, scores, picks and presentation'),
('Realtime channel','Socket.IO','Room-scoped messages, acknowledgements, presence and state updates'),
('Backend','Node.js and Express','Membership, state machine, roles, validation and game rules'),
('Actor generation','Configured hosted LLM endpoint','Generate replies from instructions, persona and chat history'),
('Detective API','Python and FastAPI','Validate requests, extract features and return scores'),
('Training','scikit-learn and NumPy','Train Logistic Regression and export learned parameters'),
('Inference artifact','JSON weights and bias','Reproduce the linear model and sigmoid without retraining per message'),
('Persistence','PostgreSQL and pg','Save private room snapshots under one engine owner'),
('Hosting','Vercel frontend and Render backend','Serve the public game and backend services'),
('Testing','Node test runner and Python unittest','Check rules, recovery, privacy, message handling and ML behaviour'),
], [84,132,235])
h('6.1 Practical features')
p('The lobby supports copying an invite and sharing through WhatsApp. The shared link includes the room code in the query and a passcode in the fragment when present. The join form pre-fills both, but the player still confirms joining. The fragment is not sent in the initial page request; it remains visible to anyone who receives the invite, so it is not a secret-access substitute.')
h('6.2 Local startup')
p('Start PickMe.cmd launches the frontend, backend and ML service, reuses healthy processes and opens the game and presentation. Startup logs are written under tmp/service-logs. Missing dependencies, unhealthy occupied ports or database ownership conflicts still require diagnosis; the launcher is not an automatic repair service.')

page('7 Experimental Results and Verification')
h('7.1 Stored classifier evaluation')
table(['Metric','Stored result','Interpretation'],[
('Held-out records','9','Five innocent-style and four infiltrator-style statements'),
('Confusion matrix','[[5, 0], [0, 4]]','All nine curated test statements classified correctly'),
('Accuracy / precision / recall / F1','1.0 for each','Perfect on this split only; not a real-player accuracy claim'),
('Brier score','0.1195','Probability error on the same nine statements; no calibration guarantee'),
], [131,99,221])
p('These values are recorded in ml_service/data/model_weights.json. The report reads the saved artifact rather than retraining or selecting a better split. The test set is too small and too similar to the authored training styles to establish generalisation. No independent gameplay benchmark, human-likeness rate or fairness result is claimed.')
h('7.2 Automated checks run for this report')
table(['Suite','Observed result','Selected coverage'],[
('Server','22 passed; 1 skipped','Rules, private roles, reconnect, duplicate picks, chat isolation, file persistence and failure handling'),
('Client','10 passed','Invite encoding and prefilling, sound behaviour, typing and match-start state handling'),
('Detective service','9 passed','Input validation, finite features, bounded scores, artifact validation, metadata independence and disjoint split'),
], [88,116,247])
p('The skipped server test requires an isolated PostgreSQL integration environment. Passing the file-store tests does not replace that database test. These counts are functional test outcomes recorded on 18 November 2026, not statistical accuracy or a guarantee of complete correctness.')
h('7.3 Operational limitation observed')
p('A local database disconnect caused readiness to fail and room mutations to be blocked. The public backend was ready when checked, but the local engine required recovery. This demonstrates that graceful database reconnection, clearer error wording and long-running connection tests remain necessary. No service should be described as permanently available based on a single health check.')

page('7 Experimental Results continued')
h('7.4 Screenshots of the working interface')
for name, cap in [
    ('showcase-home.png','Figure 7.1  Actual PickMe home interface with room creation and joining entry points'),
    ('showcase-rules.png','Figure 7.2  Actual rules interface describing the goal and strike outcomes'),
]:
    img=Image(str(ROOT/'client'/'src'/'assets'/name))
    scale=min(451/img.imageWidth,232/img.imageHeight)
    img.drawWidth=img.imageWidth*scale; img.drawHeight=img.imageHeight*scale
    story.append(img); story.append(Spacer(1,7)); caption(cap)
p('These captures show the project interface. They do not establish gameplay performance or classifier reliability. The presentation also includes interactive examples of round scaling and candidate elimination; those examples are demonstrations rather than recorded multiplayer experiments.', 'SmallReport')

page('8 Contribution and Project Scope')
p('The following matrix records the implementation areas included in this submission by Vishesh Gupta (240692). The project integrates open-source libraries, a hosted language model and AI-assisted development tools. Library internals and the hosted model are not claimed as independently developed algorithms.')
table(['Project area','Work included in the submission'],[
('Game design and control','Single room engine, start gate, anonymous aliases, shared strikes and outcomes'),
('Actor integration','Persona slots, recent-message context, reply policy, output checks and pacing'),
('Detective baseline','Curated examples, eight-feature extraction, Logistic Regression training and score API'),
('Multiplayer interface','Room setup, lobby, chat, clues, pick controls, reconnect flow and WhatsApp invites'),
('Verification and documentation','Automated suites, release checks, course showcase, speaking script and report'),
], [133,318])
h('9 Conclusions and Future Work')
p('PickMe provides a playable setting for explaining how different AI components work together. The Actor creates dialogue using structured facts and a hosted model. The Detective applies a small supervised baseline to observable message features. The server controls the game, and people remain responsible for the final pick.')
p('The strongest demonstrated results are functional: tested role sanitisation, strike handling, selected recovery paths and message processing. The classifier result is narrow evidence from nine curated statements. It cannot support a claim of dependable real-world AI detection.')
h('9.1 Next improvements')
p('<b>Broader data:</b> collect consented gameplay messages with independently verified origins and evaluate using participant- and match-separated splits.<br/><b>Better evaluation:</b> compare the model with simple baselines and assess calibration, language/style effects and blind Actor playtests.<br/><b>Operational resilience:</b> improve storage reconnection, run isolated PostgreSQL recovery tests, and test slow connections and real mobile devices.')

page('References')
refs=[
('[1]','S. Russell and P. Norvig, Artificial Intelligence A Modern Approach, 4th edition. Agent framework and course foundations.','https://aima.cs.berkeley.edu/'),
('[2]','M. Minsky, A Framework for Representing Knowledge, MIT Artificial Intelligence Laboratory, 1974.','https://dspace.mit.edu/entities/publication/0eca0164-cb5f-42de-8c86-43f54b23306d'),
('[3]','scikit-learn, LogisticRegression API documentation.','https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegression.html'),
('[4]','scikit-learn, Probability calibration user guide.','https://scikit-learn.org/stable/modules/calibration.html'),
('[5]','Socket.IO, Documentation.','https://socket.io/docs/v4/'),
('[6]','PickMe source repository, implementation reviewed at commit f58d01d, 18 November 2026.','https://github.com/visheshgupta0404/PickMe/tree/f58d01d71f56d81b8a28a134b36259213be28cee'),
]
for number,desc,url in refs:
    p(f'<b>{number}</b> {desc}<br/><link href="{escape(url)}" color="#244a77">{escape(url)}</link>', 'SmallReport')
h('Implementation evidence')
table(['Claim area','Primary project files'],[
('Game state and identity','server/src/services/gameEngine.js; publicIdentity.js; socketHandlers.js'),
('Actor behaviour','server/src/services/botActorService.js; actorTurn.js'),
('Detective model','ml_service/train_baseline.py; src/feature_extractor.py; src/model.py; data/model_weights.json'),
('Recovery and storage','server/src/services/roomStore.js; sessionService.js'),
('Invite and UI','client/src/services/roomInvite.js; pages/JoinRoomPage.jsx; LobbyPage.jsx'),
], [119,332])
p('External sources explain the underlying methods; project-specific behaviour and results are supported by the source files and tests above. Documentation links were consulted for this report in November 2026.', 'SmallReport')

page('Appendix')
h('A Project structure')
p('PickMe/<br/>  client/        React game and presentation<br/>  server/        Room engine, sockets, Actor and persistence<br/>  ml_service/    Feature extraction, classifier and training<br/>  docs/          Engineering and learning documents<br/>  endterm content/  Report, slides and speaking script<br/>  scripts/       Local launcher and report builder', 'CodeReport')
h('B Run and verify')
p('Windows startup: double-click Start PickMe.cmd<br/>Game: http://127.0.0.1:5173/<br/>Presentation: http://127.0.0.1:5173/showcase', 'CodeReport')
p('npm --prefix client test<br/>npm --prefix client run lint<br/>npm --prefix client run build<br/>npm --prefix server test<br/>python -m unittest discover -s ml_service/tests -v', 'CodeReport')
h('C Main course mapping')
table(['Topic','Concrete use','Boundary'],[
('Agents and PEAS','Actor reads chat and replies; Detective scores messages','PEAS describes the design; it is not a learning algorithm.'),
('Knowledge representation','Persona facts stored in named slots','Frame-like storage, not a general reasoning engine.'),
('Supervised learning','Logistic Regression learns weights from labelled examples','Tiny curated dataset; no broad detection claim.'),
('Constraints','Round timer, detail and question tier limits','Fixed formulas; no backtracking CSP solver.'),
('Candidate pruning','Remove a confirmed human from suspects','No A* or full heuristic search implementation.'),
], [101,163,187])
h('D Short demonstration sequence')
p('Create a room, share a new WhatsApp invite and join from another browser session. Fill the required human seats before starting. Show anonymous match names, ask a question, compare a reply and a clue, then show a wrong pick clearing a suspect. Use the presentation simulations if a full set of players is unavailable; identify them as simulations.')

def footer(c,doc):
    if doc.page>3:
        c.setFont('Helvetica',9)
        c.drawCentredString(A4[0]/2,30,str(doc.page-3))

doc=SimpleDocTemplate(str(PDF),pagesize=A4,rightMargin=72,leftMargin=72,topMargin=50,bottomMargin=48,
    title='PickMe AI Project Report',author='Vishesh Gupta 240692')
doc.build(story,onFirstPage=footer,onLaterPages=footer)
reader=PdfReader(PDF)
assert len(reader.pages)==len(manifest), (len(reader.pages),len(manifest))
for i,pg in enumerate(reader.pages):
    assert pg.extract_text().strip(), f'Empty page {i+1}'
text='\n'.join(pg.extract_text() for pg in reader.pages)
assert 'Vedansh' not in text and 'Symbio' not in text
assert '240692' in text and 'Saurabh Mishra' in text
d=pdfium.PdfDocument(str(PDF))
for i in range(len(d)):
    d[i].render(scale=1.3).to_pil().save(QA/f'page-{i+1:02d}.png')
(QA/'manifest.json').write_text(json.dumps(manifest,indent=2),encoding='utf-8')
print(f'Created {PDF}\nPages: {len(reader.pages)}\nPreview directory: {QA}')
