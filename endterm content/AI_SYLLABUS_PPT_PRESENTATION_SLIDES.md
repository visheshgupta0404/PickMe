# PickMe — Page-wise presentation script

Updated for the latest ten web slides on 18 November 2026.

[Open the presentation](http://127.0.0.1:5173/showcase?slide=1)

Read the speaking scripts in your own words. Focus on the main course connections rather than memorising code names or every number. Allow about 6–8 minutes including the interactive examples.

## Page 1 — BRIEF: PickMe

### Speaking script

“Good morning. Our project is PickMe, a multiplayer social deduction game. Human players share a chat room with one hidden AI. They ask questions, compare answers and try to find the AI before their strikes run out.

We use two separate AI systems. The Actor AI writes the hidden participant’s replies. The Detective AI looks at message patterns and provides clues. The human players make the final choice.”

### Main course connection

**Intelligent agents:** the Actor receives information through chat and acts by sending replies.

The game is also **Turing-inspired** because people judge whether a participant sounds human through conversation. Do not claim it is a formal Turing Test or proof of human-like intelligence.

## Page 2 — INTEL: Inside the room

### Speaking script

“Players see match names, questions, chat, timers and message-pattern clues. The true roles stay on the server, so the conversation is the main evidence.

A correct pick wins immediately. A wrong pick confirms that the selected person is human, clears them from the suspect list and costs one shared strike. If no strikes remain, the team loses and the AI is revealed.”

### Main course connection

**Partially observable environment:** players see messages but cannot see the true roles. They decide using incomplete information.

**Multi-agent environment:** several human players and one AI interact in the same room.

## Page 3 — PEAS: What each agent sees and does

### Speaking script

“PEAS describes an agent using four parts. P is its performance measure or goal. E is its environment. A is its actuators or actions. S is its sensors or inputs.

For the Actor, the goal is to stay hidden and keep its story consistent. The environment is the game room. Its actions are replying, showing typing or waiting. Its inputs are recent chat, the current question and persona facts.

The Detective has a different job. It receives message text and response time, then returns a score and clues. The table also describes the engine and human player using the same framework.”

### Main course connection

**PEAS framework:** we use it to define what each agent receives, does and aims to achieve. It is an analysis framework, not a learning algorithm.

**While presenting:** explain the Actor row fully, then briefly compare it with the Detective. You do not need to read every cell.

## Page 4 — LOADOUT: Behind the game

### Speaking script

“The project has three main services. React displays the game. Node and Express manage rooms, rules and real-time chat. Python runs the Detective model. PostgreSQL saves room state for recovery.

The backend connects the two AI jobs. It sends persona facts and recent chat to the Actor for a reply. It sends message text and timing to the Detective for a score. These two systems have separate responsibilities.”

### Main course connection

**Generative AI versus supervised learning:** the Actor creates text using a hosted language model. The Detective uses a trained Logistic Regression model to score patterns.

React, Socket.IO and PostgreSQL support the application; they are not AI algorithms.

## Page 5 — FLOW: From joining to revealing

### Speaking script

“First, the host creates a room and friends join. The server checks that enough players are present. When the match starts, everyone gets a fresh match name so lobby identities do not directly identify participants.

Players receive questions and chat. The Actor participates, and the Detective provides clues. A correct pick ends the match. A wrong pick clears a human and the match continues if strikes remain. When a round timer ends, the server starts the next round.”

### Main course connection

**State-based control:** the room engine tracks the game’s current state and checks which actions are allowed. Players must join before playing, and a finished match cannot accept another pick.

**Demonstration:** select the six steps or use **Auto-play flow**. Explain the sequence once instead of reading every technical label.

## Page 6 — ACTOR: How the AI joins the conversation

### Speaking script

“The Actor follows six steps: read chat, decide whether to reply, recall its persona, generate an answer, check it and send it after a delay.

The persona stores fictional facts such as breakfast, hobby and location. If the AI says it had tea, these saved facts help it stay consistent when someone asks again.

A hosted language model writes the reply using these facts and recent chat. Rules reduce repetition and check for private information before sending. These checks reduce mistakes, but they are not a perfect guarantee.”

### Main course connection

**Knowledge representation — frame-like memory:** named slots hold facts, such as `Breakfast = tea` and `Hobby = cycling`. This resembles the frame concept taught in AI.

**Agent policy:** written rules and random choices decide whether the AI speaks or waits. This is not reinforcement learning.

**Demonstration:** select **Recall Persona**, then **Generate**. Explain stored facts first and generated wording second. Skip the hash formula unless asked.

## Page 7 — DETECTIVE: How a message gets a score

### Speaking script

“The Detective converts a message into eight numeric features. Examples include response speed, message length, word variety and punctuation patterns.

We train Logistic Regression using labelled examples. It learns a weight for each feature. For a new message, it combines those features and uses a sigmoid function to produce a value between zero and one. We display a bounded pattern score and separate explanation clues.

The example on screen gets a score of 42, with a clue about fast delivery. This does not prove the writer is AI. Our stored model has only 21 training statements and nine test statements, so it is a small coursework baseline.”

### Main course connection

**Supervised learning — Logistic Regression:** learn weights from labelled messages, then use them to score a new message.

The equations mean:

1. `z = wᵀx + b`: combine the features using learned weights and a bias.
2. `p = 1 / (1 + e⁻ᶻ)`: sigmoid maps that result to a value between zero and one.

The model receives text and timing, not the hidden role. Feature rules produce the explanation flags. The output is a clue, not proof, and its probability is not established as reliably calibrated on real players.

**While presenting:** explain three feature examples. Read all eight only if asked.

## Page 8 — PRESSURE: Every round raises the stakes

### Speaking script

“As rounds progress, the timer gets shorter, the suggested answer detail increases and the question tier rises.

With the starting values shown, round one has 60 seconds and tier one. Round four has 45 seconds and tier two. The timer cannot go below 15 seconds, and the tier cannot exceed three. Short chat remains allowed because the detail target is guidance.

Questions come from shuffled tier decks. A question repeats only after its tier deck is used.”

### Main course connection

**Constraint-based rules:** timer, detail target and question tier are variables with limits. Fixed formulas update them each round.

This relates to constraints, but we do not implement a backtracking CSP solver. **Fisher–Yates shuffle** randomises the question decks; it is a supporting algorithm, not a learning model.

**Demonstration:** move the round slider from **1 to 4**, and point to the timer and tier changing. You do not need to derive every formula.

## Page 9 — THE PICK: One decision changes the room

### Speaking script

“This example shows how a pick changes the game. Picking a human clears that person and costs one strike. That leaves fewer possible suspects. Picking the AI wins immediately.

For example, clearing one person reduces four candidates to three. A model score can guide discussion, but it cannot make the final decision. The names and scores on this slide are a fixed demonstration, not a live model evaluation.”

### Main course connection

**Candidate pruning:** remove a possibility after it is ruled out. PickMe removes a confirmed human from the remaining suspect list.

This is not A* or a full search-tree algorithm. The equal-chance percentage on the slide is only a uniform baseline over remaining candidates, not a model prediction.

**Demonstration:** pick **Ember** to show a cleared human and a lost strike. Then pick **Nova** to show victory. Use **Reset Simulation** before repeating.

## Page 10 — DEBRIEF: The AI inside PickMe

### Speaking script

“PickMe combines intelligent agents, structured memory, supervised learning and constraint-based game rules.

The Actor uses saved facts and recent chat to generate replies. The Detective uses Logistic Regression to provide pattern clues. The engine manages rounds and strikes, while players use their judgment to find the AI.

Our next improvements are a larger labelled dataset, testing with independent players and better model reliability. I will now open the game for a short demonstration.”

### Main topics to remember

| Course topic | How we use it in PickMe |
|---|---|
| Intelligent agents and PEAS | Define each agent’s inputs, actions, environment and goal. |
| Knowledge representation | Store consistent fictional facts in persona slots. |
| Supervised learning | Train Logistic Regression using eight message features. |
| Constraints and candidate pruning | Limit round settings and remove cleared suspects. |

## Short answers for faculty questions

**Which model did you train?**  
“The Detective’s Logistic Regression model. We use a hosted language model for Actor replies; we did not train that language model.”

**Why Logistic Regression?**  
“It is a simple baseline for a small numeric feature vector, and we can inspect its learned weights.”

**How is persona memory related to frames?**  
“Frames store information in named slots. Our persona similarly stores breakfast, location, hobby and other facts.”

**Is this a full CSP solver?**  
“No. It uses fixed constraint formulas and limits, rather than solving constraints through backtracking.”

**How accurate is the detector?**  
“Our evaluation dataset is very small, so we cannot claim reliable accuracy on real players. It provides advisory clues.”

**Does a high score prove someone is AI?**  
“No. Human messages can show similar patterns. Players compare the conversation and make the final pick.”

## Before presenting

Double-click **Start PickMe.cmd** in the project folder. It starts the three services and opens the game and presentation. Use arrow keys to change slides and the full-screen button when presenting.

Focus on the project, the four main topic groups above and the interactive examples. Keep implementation details for questions.
