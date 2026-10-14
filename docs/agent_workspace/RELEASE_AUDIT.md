# PickMe release audit

Audit date: 13 October 2026. Baseline: commit 4f6e03f. Initial verdict: not ready for a public release. A successful Vite build does not verify multiplayer security, fairness or AI quality.

| Severity | Initial finding | Required correction |
| --- | --- | --- |
| Critical | Omitted passcode bypasses private room protection; passcode appears in state | Strict validation and redaction |
| Critical | REST mutations and state lookup have no membership authorization | Disable legacy mutation surface; authenticated state access |
| Critical | Claimed player ID allows reconnect impersonation and host room overwrite | Server-issued bearer sessions, protected recovery and collision rejection |
| Critical | Secret role drives initial and fallback scores | Observable-input scoring only; equal initial scores |
| High | Actor receives sanitized hidden identity and cannot play its assigned role | Private server-only actor context, isolated from Detective |
| High | Browser timers and offline simulation create divergent matches | Server deadlines and no silent local multiplayer fallback |
| High | Reload/reconnect loses membership and missed events | Resume token and authoritative state synchronization |
| High | Delayed bots publish after clearing, round changes or game end | Bounded work and lifecycle checks before publication |
| High | No room persistence, expiry or chat limits | Atomic single-instance snapshots, TTL and bounded histories |
| High | Malformed payloads, room size and input lengths unchecked | Schema-like validation, limits and rate controls |
| High | Hardcoded local origins and missing hosting setup | Environment configuration and reproducible deployment |
| Medium | Scripted responses repeat and ignore content | Context-aware actor adapter with explicit fallback |
| Medium | Training and evaluation use identical data | Separate held-out evaluation with provenance and limitations |
| Medium | UI uses other people's isUser flags, obsolete human/bot copy and unverified confidence | Per-client identity, honest source and uncertainty labeling |
| Medium | Historical tests cover retired modes and can report failure with exit code zero | Release regression suite with reliable exit status |
| Medium | No CI/dependency release gate | Automated build, regression and dependency checks |

## Release boundaries

The scope of this repair is a single-instance deployment candidate. It must not be called a scalable commercial release without shared database/session storage, infrastructure load testing, privacy review, independent model evaluation and real-group/mobile playtesting. External LLM quality requires a configured provider and its own evaluation. No paid service provisioning or public deployment is implied by a request to make the code deployable.

## Verification record

Repair completed locally on 14 October 2026. Final local status: builds successfully and is a hardened single-instance beta candidate. It is not certified for an unrestricted public/commercial release.

| Area | Repair and observed result |
| --- | --- |
| Room access | Omitted/wrong passcodes rejected; hashed passcodes and session credentials kept out of state; tests pass |
| Identity and REST | Server-issued IDs and bearer recovery tokens; unauthorized state HTTP 403, legacy mutations HTTP 410; tests pass |
| Game fairness | Equal initial scores; no private-role-dependent Detective scoring; private role only enters Actor context; tests pass |
| Recovery | Refresh restores accepted messages; repeated recovery does not disconnect itself; restart preserves roles/state/tokens; tests pass |
| Authority | Host-only start, server clock, automatic rounds, game-over restart rejection and bot-only accusations; tests pass |
| Bot lifecycle | One bounded pipeline per room, capped output/history, timeout, no replies after terminal state or changed round; tests pass |
| Resource limits | 100 rooms, six-hour lifetime, 3–8 seats, 2,000-character chat, bounded messages/archive, event and shared-IP attempt limits |
| Persistence | Atomic private single-process snapshots and named deployment volume; process-restart tests pass; multi-replica storage remains unsupported |
| Actor | Optional compatible LLM adapter with role/persona prompts and bounded history; mock provider and scripted mode tested; live model not evaluated |
| Detective | Disjoint 21/9 curated split, artifact validation and bounded request schema; seven Python release tests and baseline example tests pass |
| UI failures | Removed undefined lobby editor references and added missing results icon; lint now catches undefined identifiers; error boundary prevents an unexplained blank screen |
| Delivery | Acknowledged chat preserves failed drafts; no offline synthetic multiplayer; server source and actor mode displayed |
| Browser | Production-bundle create/join, two participants, chamber dispatch, chat sharing, bot replies, refresh recovery and mobile overflow check observed; no console errors in the checked built host tab |
| Concurrency | Loopback integration test with 16 clients across four rooms: isolation, identity, accepted delivery and reusable lobby seats pass; not a sustained capacity benchmark |
| Dependencies and build | Both npm audits report zero advisories at verification; Vite build and lint pass; bundle split removes previous size warning |
| Score reporting | Debrief now uses server human-message counts, elapsed seconds and 250-point strike bonus; removed invented fallback score and obsolete algorithm labels |
| Deployment | Compose, service Dockerfiles, private ML network, health checks, nginx WebSocket/SPA routes and GitHub release workflow added; local Docker execution unavailable |

The Node release runner currently has five scenario tests containing multiple assertions. Historical Phase 4 pick assertions also pass; historical retired-mode/unauthenticated API scripts are not the release contract. Use `npm test --prefix server`, not old test totals, for current acceptance.

GitHub [release run 38448107269](https://github.com/visheshgupta0404/PickMe/actions/runs/38448107269) succeeded for code commit `d0dfe5b`, including Linux tests, audits, all three Docker image builds, container health/startup and proxied HTTP smoke checks. Final score-reporting adjustments are checked by a subsequent commit's workflow. This verifies container packaging, not a public-domain deployment or sustained-load capacity.

The holdout returned 9/9 correct predictions on authored examples, with Brier score about 0.120. This tiny, stylized sample is not proof of accuracy on real participants, Hinglish, unfamiliar providers or unseen conversational styles. No participant-group validation or real keystroke measurements are claimed. The feature flags are rule-based explanations, not causal proof.

## Remaining release gates

1. **Real data and fairness:** consented independent participant/session examples, language/style breakdowns and calibration. The current model must remain advisory.
2. **Live LLM behavior:** configure an operator-selected provider; evaluate consistency, prompt injection, moderation, role leakage, latency and spending bounds. The code path is tested with a mock; no live provider result is claimed.
3. **Infrastructure:** inspect GitHub container checks, configure an actual TLS host/domain and durable disk, test unreliable networks behind that proxy, backups and restart recovery. No public deployment has been performed.
4. **Scale and abuse:** run sustained load/security testing. Shared transactional storage, distributed rate limiting and Socket.IO coordination are needed for multiple replicas. Synchronous snapshots impose a throughput limit.
5. **Playability and accessibility:** real-group sessions, mobile keyboard and touch testing, keyboard/screen-reader review, and balance measurements. A browser viewport check does not replace device testing.
6. **Academic extension scope:** formal search/planning, a finite-domain CSP solver and symbolic claim reasoning remain proposed. The current game is not a trained GAN or a complete implementation of all nine syllabus units.

## Reference basis

Recovery checks follow [Socket.IO's disconnection guidance](https://socket.io/docs/v4/tutorial/handling-disconnections). Evaluation separates fitting and testing as described in [scikit-learn's leakage guidance](https://scikit-learn.org/stable/common_pitfalls.html). Tailwind migration follows [the official upgrade guide](https://tailwindcss.com/docs/upgrade-guide); supported modern-browser versions apply.

## Public-beta hardening follow-up — 14 October 2026

Added original per-player typing characters, chat containment/follow behavior, predecoded audio, private host moderation, aggregate protected metrics, strict live actor configuration, bounded provider budgets/output, stable actor memory and a contextual fallback. Separate-host configs target Vercel/Render and a direct Neon Postgres snapshot connection. This now includes single-engine lock enforcement, flushed acknowledgements and storage failure gating; it does not implement horizontally distributed room engines. See `docs/PUBLIC_LAUNCH.md`.

Local tests passed: eight backend scenarios plus six client and eight Python checks, frontend lint/build, zero server npm advisories. An additional real Postgres integration scenario is wired into CI and pending remote verification at this entry. The load smoke observed 24 clients/six rooms, 240 accepted messages/960 correct deliveries, p95 acknowledgement 220 ms on loopback. It does not measure production infrastructure or live AI capacity. The first live actor evaluation stopped because ACTOR_API_KEY was missing; no provider-quality or Turing-test result is available.

Remote verification: [release workflow 38523331383](https://github.com/visheshgupta0404/PickMe/actions/runs/38523331383) succeeded for code commit 99c2f08. All nine backend scenarios ran successfully, including the real Postgres snapshot restart and single-writer exclusion scenario; load smoke, client tests/lint/build/audit, Python tests and all Docker builds/container startup checks passed. Public Render/Vercel URLs and live provider dialogue remain unverified. Local frontend, backend and ML were restarted; a browser-tab attachment failure prevented a new visual UI check in this turn.

Live provider follow-up: the key subsequently appeared in server/.env. Groq returned HTTP 401 with invalid_api_key, so live transcript evaluation could not proceed. No secret value was printed or committed. Safe failure categories were added to protected actor metrics; final shutdown now closes sockets before flushing/closing storage.

Live provider validation subsequently succeeded with the replacement key. Five synthetic turns returned live Qwen output (API elapsed 259–1072 ms), held the alibi through follow-ups and refused the tested role/system extraction. Invented roster/event details were observed and prompted grounding changes; a final grounded spot check returned the supplied bench/assignment/dead-phone details in 632 ms. See AI_DIALOGUE_EVALUATION.md for actual replies and limits. No broad hallucination, safety or human-indistinguishability result is claimed. Workflow 38524130126 succeeded for ff15446, including Postgres and Docker checks; later rules/prompt-label refinements are validated locally and submitted to CI.
