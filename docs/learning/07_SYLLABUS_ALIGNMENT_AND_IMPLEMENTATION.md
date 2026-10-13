# PickMe AI syllabus alignment and implementation guide

This guide maps all nine supplied syllabus units to PickMe, explains which topics fit the project, and separates existing code from recommended additions. It is a scope proposal, not evidence that the additions have been implemented. Your instructor's marking rubric determines compulsory coverage; the syllabus alone does not require every algorithm in one project.

**Release update, 14 October 2026:** The initial implementation audit below describes the pre-repair baseline. The release repair now adds an optional LLM adapter with labeled fallback, removes role-dependent scoring, and evaluates the classifier on a disjoint 21/9 curated split. Formal search, planning, CSP solving and claim reasoning remain proposals. See [the release audit](../agent_workspace/RELEASE_AUDIT.md) for current code status and limitations.

## Recommended project scope

Present PickMe as **an explainable AI assisted social deduction game**. Humans interrogate persona bots to identify one hidden AI infiltrator. Because ordinary bots are also present, identifying machine generated text does not establish which bot has the hidden role. Keep the classification target explicit: the current training labels represent innocent versus infiltrator style statements, not a validated human versus AI detector.

Use one room engine. Public product direction currently exposes AI Infiltrator only; do not create separate backends for retired Solo or All-Human configurations. Correct picks end in victory; wrong picks clear the target and consume one strike; zero strikes end in defeat. ML advice never decides these outcomes.

## All nine syllabus units

| Unit | Priority | Existing evidence | What to add or explain |
| --- | --- | --- | --- |
| 1. Introduction to AI | Core explanation | Game combines software rules, scripted bots, and learned suspicion scoring. | Define agent, environment, inference, learning, generative and discriminative AI. Contrast deterministic room rules with learned classification. Explain symbolic AI, expert systems, statistical learning, deep learning and contemporary conversational applications. Describe a Turing inspired interaction, not an official Turing Test or proof of intelligence. |
| 2. Search and problem solving | Recommended implementation | Wrong picks remove suspects; scores can guide human choices. No BFS or A* solver demonstrated. | Add a small deterministic investigation benchmark with explicit states, actions and costs. Compare BFS, uniform cost search and A*. Show expanded nodes, path cost and optimality conditions. |
| 3. Planning and CSP | Recommended implementation | Room transitions and round pressure formulas exist. Minimum words are not enforced in current chat. | Add an evidence collection plan with preconditions/effects and a real finite domain CSP for selecting questions or assigning alibis. Show backtracking, MRV and forward checking plus unsatisfiable cases. |
| 4. Knowledge representation and reasoning | Recommended implementation | Dossier notes and feature flags exist; no formal knowledge base demonstrated. | Store structured claims with source IDs and times. Add explicit inference rules and an explanation trace. Treat conflicting statements as clues rather than proof of guilt. |
| 5. Intelligent agents and expert systems | Core explanation plus small addition | Persona bots react to prompts using response pools; rule based feature explanations exist. | Document PEAS and agent types. Add bounded conversational memory for a model based agent. Demonstrate a knowledge base, inference engine, working memory and explanation interface. |
| 6. Generative AI fundamentals | Core addition | Actor currently samples authored responses in `botActorService.js`. | Connect a pretrained text model with persona prompts, bounded chat history, output validation and a visible scripted fallback. Explain generation, sampling, context and prompt based customization. |
| 7. Autoencoders VAEs and GANs | Optional theory or separate experiment | None implemented. Actor and Detective are independently run, not jointly trained. | Compare reconstruction in an autoencoder, latent probabilistic sampling in a VAE, and generator/discriminator adversarial training in a GAN. An optional notebook may demonstrate these; image/video generation does not serve the core game. |
| 8. Transformer architectures | Core explanation after LLM integration | No Transformer inference currently established by the actor code. | Explain tokens, positional information, Q/K/V self attention, multi head attention and pretraining versus fine tuning. Distinguish the original encoder-decoder Transformer from a chosen decoder-only text model. Using an API is inference, not training a Transformer. |
| 9. LLMs and responsible AI | Core implementation and evaluation | No real LLM integration or held-out evaluation established. | Add prompt engineering, privacy controls, injection tests, language/style bias checks, cost/context bounds and human control. Explain datasets, causal language modeling, supervised fine tuning and LoRA as theory unless actually run. Local LLMs and LangChain are optional integration choices. |

## Current implementation audit

- `server/src/services/botActorService.js`: chooses text from archetype pools with randomized delay; it does not call an LLM. Scripted output must not be described as live generative model inference.
- `ml_service/src/feature_extractor.py`: extracts eight features: WPM anomaly, evasiveness index, defensive patterns, syntactic complexity proxy, punctuation anomaly, lexical richness, normalized response length and capital ratio. Actual keystroke speed, typo detection and per-player length variance are not all implemented by this vector.
- `ml_service/train_baseline.py`: fits Logistic Regression to 30 curated statements and predicts on those same rows. Its metrics are training metrics; they do not establish held-out accuracy or generalization.
- `ml_service/src/model.py`: performs sigmoid inference with stored coefficients and emits rule based feature flags. Its confidence value is distance from 0.5, not a validated uncertainty measure; displayed scores are clipped to 5–98.
- `server/src/services/gameEngine.js`: a bot reply fallback assigns score ranges using `hiddenOneId`. Such scores are simulation, not independent ML evidence. Audit all message paths before reporting gameplay fairness.
- `docs/agent_workspace/PRODUCT_DIRECTION.md`: public mode is AI Infiltrator. Older documents describing three public modes are historical. Engine reuse remains an architectural requirement.

## How to implement the recommended additions

### 1. A real Actor LLM

Keep the Actor and Detective separate. Pass the Actor a stable persona, the active question, bounded prior statements and its private game role. Keep roles and API credentials on the server. A provider adapter should enforce timeout, token budget and safe output length, and identify scripted fallback responses in diagnostic logs. Do not send secrets belonging to other participants.

Use a prompt with role, character facts, task, constraints and response format. Test answering the question, persona consistency, repetition, latency and attempts to override the prompt or reveal server instructions. Prompt engineering is customization without changing weights; fine tuning changes weights. A local model may improve control over chat data but requires suitable hardware and does not automatically solve privacy or safety. LangChain is optional orchestration, not an AI algorithm or requirement for model access.

### 2. An honest Detective experiment

Define the label before collecting data. For this game, an innocent/infiltrator statement-style classifier is a defensible exploratory baseline. A human/AI authorship classifier needs a different dataset and still cannot identify the hidden role among several bots by authorship alone.

Collect consented or clearly identified synthetic examples with dataset provenance. Split train, validation and test sets before fitting; group by participant, session or template so near-identical text cannot cross splits. Fit preprocessing only on training data. Compare against majority-class and simple rule baselines. Report sample counts, confusion matrix, precision, recall, F1, ROC-AUC when applicable, and calibration such as Brier score. Do not promise an accuracy target or present training scores as test results.

Remove hidden-role-dependent scoring from every inference/fallback path. The Detective may receive text and observable timing/history, never secret identity or label-derived features. Compare predictions for identical observable input under different private roles. Preserve player choice and display feature contributions as clues, with uncertainty. Test English, Hinglish, formal writing, typos, short answers and network latency separately; timing measured from submission is not necessarily typing speed.

### 3. Search and state space demonstration

Keep algorithm evaluation in a coursework diagnostic or offline benchmark so it cannot reveal live hidden roles. Define a deterministic puzzle state as `(verifiedFacts, remainingTasks, budget)`, actions as evidence inspections with positive costs, and the goal as completing required verification tasks. Generate transitions from fixed puzzle facts, not unpredictable human answers. On this finite graph, BFS minimizes steps with equal costs, uniform cost search minimizes cost, and A* uses `f(n) = g(n) + h(n)`.

Begin with `h(n) = 0`, which is admissible and reduces A* to uniform cost search. An optional tighter lower bound can count unmet independent goals times the minimum action cost only when one action can satisfy at most one such goal. Prove the bound for the chosen graph. Use a consistent heuristic or reopen states when finding a cheaper path. Compare optimal cost against uniform cost search. A suspicion percentage is not an admissible remaining-cost heuristic; clearing a suspect alone is not an A* implementation.

### 4. Planning and an actual CSP

Planning asks which sequence of actions reaches a goal. For example, `inspect_log(A)` can require access permission and add a verified timestamp; `compare_claim(A)` can require a claim and that timestamp, then add a checked claim. Search explores possible plans; a planning representation supplies preconditions, effects and goals. The next-question policy should use available evidence rather than secretly knowing the answer.

A CSP asks which assignment satisfies constraints. For a three-question schedule, variables are `Q1, Q2, Q3`; domains are question IDs with tier, topic, target and estimated duration. Constraints can require unique questions, total duration within the round budget, appropriate tier, and at least one question addressing an unresolved claim. Backtracking with MRV chooses the smallest remaining domain; forward checking removes incompatible values. Return a clear no-solution result rather than silently violating limits. Use estimated durations, since actual response time is uncertain.

Preserve the documented round formulas:

```text
Timer(r)    = max(15, StartingTimer - 5 * (r - 1))
MinWords(r) = StartingMinWords + 5 * (r - 1)
Tier(r)     = min(3, StartingTier + floor((r - 1) / 3))
```

These define pressure parameters; they do not themselves search for a satisfying assignment. Minimum-word values currently exist without blocking natural chat. For a coursework demonstration, check them in an explicit optional answer task rather than claiming universal chat enforcement. Do not silently change the gameplay in a documentation update.

### 5. Knowledge base and expert reasoning

Represent a statement as `(speaker, predicate, value, timeInterval, messageId, provenance)`. Keep a generated alibi distinct from a verified game fact. Example rule: two claims by the same speaker assert different locations over overlapping time intervals, and the scenario defines those locations as mutually exclusive, therefore emit `potentialContradiction` with both source IDs. Missing detail alone does not imply contradiction or guilt.

Forward chaining applies rules to known facts to derive flags. Backward chaining starts with a hypothesis such as “does this alibi conflict?” and checks supporting facts. An expert-system demonstration consists of stored rules, working memory of claims, an inference engine, and an explanation view linking conclusions to statements. Keep the trained classifier alongside this symbolic layer rather than substituting rule scores for trained predictions.

### 6. PEAS and agent architecture

| Agent | Performance | Environment | Actuators | Sensors |
| --- | --- | --- | --- | --- |
| Actor persona | Relevant replies, consistent persona, bounded latency | Interrogation room and assigned private role | Chat text and scheduled response | Active question and permitted history |
| Detective assistant | Held-out predictive quality, calibration, useful explanations | Observable conversation | Suspicion scores and evidence flags | Text, measured timing and allowed history |
| Proposed investigation planner | Verified evidence per action cost | Finite evidence task model | Suggested next question or inspection | Known facts, remaining tasks and budget |

The environment is partially observable, multi-agent and dynamic. Scripted question-response behavior is closest to a simple reactive policy. Memory supports a model based agent; explicit goals support a goal based planner; a cost/benefit objective supports a utility based agent. Learning a classifier offline does not mean bots learn during each match.

## Topics to keep optional

You do not need to train an LLM from scratch, build a Transformer, train a GAN, generate videos, or adopt LangChain to make this project substantial. Explain autoencoders, VAEs and GANs in the report if required. A GAN learns through an adversarial training objective; calling two components Actor and Detective does not create that training process. Add a separate notebook only if the rubric requires implemented coverage of Unit 7. Label notebook results separately from the game.

## Theory notes for the report and viva

**AI foundations:** An agent perceives an environment and acts toward an objective. Search finds solutions in a state space; inference derives conclusions from facts; learning fits behavior from data. AI evolved through symbolic reasoning and search, rule based expert systems, statistical machine learning, deep learning and large pretrained models. Contemporary domains include language, vision, recommendation, robotics and decision support. In PickMe, the strike counter is deterministic software, while fitting classifier coefficients is learning. A Turing style judgment concerns observable conversation, not consciousness, truthfulness or hidden-role identification.

**Knowledge schemes:** Propositional facts express simple assertions; predicate logic represents relations between entities; frames organize attributes of a persona; semantic graphs connect entities and claims. PickMe can begin with frames and predicate-style facts. Deductive inference applies explicit rules; probabilistic inference expresses uncertainty. The current logistic score is a statistical estimate, not a logical theorem.

**Generative model families:** Autoregressive models generate a sequence token by token. Autoencoders encode an input and reconstruct it, usually optimizing reconstruction loss; a plain autoencoder is not automatically a good sampler of new examples. VAEs learn a probabilistic latent representation, combining reconstruction with a regularizing distribution term. GANs alternate generator and discriminator updates in an adversarial objective; training can be unstable or suffer mode collapse. Diffusion models learn to reverse a noise process. Image and video synthesis are applications of generative modeling, but PickMe needs text generation. Understanding these families does not require adding each to the game.

**Attention:** Tokens become vectors with positional information. Self attention computes queries, keys and values from the same sequence and combines values according to query-key similarity: `Attention(Q,K,V) = softmax(QK^T / sqrt(d_k)) V`. Multiple heads learn different relationships. An encoder processes input representations; a decoder predicts output using masked attention and, in encoder-decoder systems, cross attention to the encoder. A decoder-only LLM instead predicts subsequent tokens from preceding context. Explain the architecture of the actual selected model rather than assuming every LLM has an encoder-decoder design. See [the original Transformer paper](https://arxiv.org/abs/1706.03762).

**LLM training and customization:** Pretraining commonly learns next-token prediction from large text collections; the exact sources depend on the selected model's documentation. Supervised fine tuning learns from task examples, while parameter-efficient approaches such as LoRA update a smaller trainable representation. Prompting and supplying retrieved context do not modify model weights. Synthetic game dialogue must be labeled as synthetic and checked for template leakage when used as training data. Evaluate the Actor using relevance, factual consistency within its fictional persona, role leakage, latency and human review; token perplexity alone does not measure game quality. Evaluate the Detective separately using classification and calibration metrics.

**Ethics and misinformation:** Bots can make fictional claims as part of a disclosed game. Do not turn stylistic suspicion into allegations about real people's honesty. Avoid associating a language, accent or disability with deception. Explain when text is generated, how chat is handled and what the score can and cannot establish. Prompt injection tests should include requests to expose secret roles, ignore persona instructions and reveal other participants' information.

## Build order and evidence for submission

1. Correct claims and define the prediction target; record current limitations. **Documentation completed by this update.**
2. Integrate the Actor LLM with persona memory, timeouts and scripted fallback. **Proposed.**
3. Remove role-dependent scoring, collect data and evaluate the Detective on unseen groups. **Proposed.**
4. Add structured claims, inference rules and a traceable explanation panel. **Proposed.**
5. Implement a question scheduling CSP and finite investigation planning/search benchmark. **Proposed.**
6. Run privacy, bias, injection, consistency and multiplayer checks; record reproducible results. **Proposed.**

For each implemented addition, keep the module path, sample input/output, algorithm trace and limitations. Report no proposed feature as completed. Existing completion percentages and test totals in older logs are historical and were not reverified for this documentation change.

## Suggested viva demonstration

Explain the AI/non-AI boundary, then show the actual actor mode. Compare its generated or scripted response with the Detective feature vector. Show a wrong pick clearing one suspect and reducing strikes. Once implemented, display a rule explanation with source statements, a CSP valid/no-solution trace, and BFS/UCS/A* results on the same fixed puzzle. Finish with held-out classifier results and one bias or prompt-injection failure case. This covers selected units through observable evidence without claiming comprehensive syllabus implementation.

## Primary references

- [CMU search notes](https://www.cs.cmu.edu/~15281/coursenotes/search/index.html): search strategies, heuristic admissibility and optimality.
- [CMU CSP notes](https://www.cs.cmu.edu/~15281/coursenotes/constraints/): finite domains, constraints and backtracking.
- [scikit-learn common pitfalls](https://scikit-learn.org/stable/common_pitfalls.html): splitting data and preventing leakage.
- [Attention Is All You Need](https://arxiv.org/abs/1706.03762): original Transformer attention architecture.
- [Auto-Encoding Variational Bayes](https://arxiv.org/abs/1312.6114): variational latent variable modeling.

These references explain methods; they are not evidence that PickMe implements them.
