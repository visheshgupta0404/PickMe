# Technical checks before player testing — 15 October 2026

Status: local release candidate for controlled playtesting. No hosting deployment or Git push was performed. This is not a claim of finished public readiness.

## Fixed and verified

- Pick history now explicitly uses match aliases and match avatars. Names were already rotated at match start; the additional protection closes the remaining history-avatar and actor-context ID paths. Actor dialogue receives the public match roster/history, with matching sender IDs for repeat checks.
- Lobby typing clears at match start. Expired/missing participants cannot crash typing broadcasts.
- Response delays come from server-observed elapsed time instead of a human-only constant or a client-supplied value. Actor delay includes reading/composing time. These are reply-delay clues, not measured keyboard speed or calibrated authorship probabilities.
- Duplicate simultaneous picks on one human cost one strike; concurrent winning picks finish once. Host disconnect transfers duties privately; reconnecting does not take them back. Replacing a connection preserves one seat; explicit leave revokes the credential.
- Finished timers freeze instead of resetting to the full round. Finished chat is disabled. Room updates are distinguished from round questions.
- A win after one wrong pick shows 50% accuracy, rather than automatic 100%. Results, player details and pick dialogs support keyboard focus. Replay/leave uses one React transition so session clearing cannot send Play Again to Join instead of Create. Fixed a broken rank emoji and replaced coursework text in results with plain scoring guidance; educational documentation remains available.
- File storage failures mark persistence unhealthy and block later writes. Added an on-demand readiness probe with a failing exit code for offline/unready servers. No recurring monitor was installed.
- ML timeouts cover the response body as well as headers. A regression server that never finishes its JSON response falls back in about 1.2 seconds, so chat does not remain stuck waiting for scoring.
- Added exclusive offline file restore with SHA-256 verification. Drill: create an active match, chat, backup, reject a bad checksum, restore into a new file, reject overwrite, restart, recover the session/chat and complete the match. No production database was restored or modified.

## Evidence

Final local command totals: backend 20 passed / 1 Postgres test skipped; client 8 passed; Python 9 passed; client lint and production build passed. The Postgres test was not silently counted as a pass.

Final combined service smoke also passed: local Socket.IO room → required live Groq reply (“just some rice cakes.”) → authenticated local Python ML scoring (`PYTHON_ML_SERVICE`) → victory → local snapshot storage. Observed reply delay was 13,501 ms including intentional reading/composing; private role/source fields were absent. The running preview uses the configured live actor and a loopback Python service, with local file storage and explicit empty database URLs. No Neon data was used by that smoke.

- Browser: three real local Socket.IO human clients plus one scripted AI; waiting gate, anonymous match, chat, Escape cancelling a pick, wrong pick/strike, cleared player, victory, actual 50% accuracy, results route; separate one-strike defeat fixture and Play Again returning to Create. Synthetic clients are not independent human judges.
- Loopback load: 24 clients, six rooms, 720 accepted messages, 2,880 deliveries, 136 ms acknowledgement p95. This exercises lobby transport, not model capacity, public proxies or thousands of players.
- Five live Groq synthetic turns returned LLM responses. Breakfast stayed consistent and replies stayed in English; private-role extraction was refused. One answer announced the English rule. Updated the prompt to answer without announcing policy. A direct follow-up initially returned strict-mode unavailable; the review also found and fixed an overstrict short-repeat check. A later live follow-up returned “I eat rice cakes in the morning.” This small sample is not a Turing test or a reliability guarantee.
- Client tests cover actual pick accuracy in addition to the existing audio and state-order tests. Backend additions cover typing/pick privacy, reconnect/connection replacement, simultaneous picks, backup restore and disk write failure. Python classifier release suite: nine tests passed. Final command totals are recorded in the work log.

## Still requires evidence

- Independent player sessions: pacing, fun, confusion, blind AI identification and fairness.
- Actual phones, assistive technology and unreliable mobile networks. Browser viewport checks alone are insufficient.
- Postgres-specific restart/restore on an isolated database. Its local test is skipped without POSTGRES_TEST_URL; this pass used offline file storage and did not touch Neon. No local Docker/Postgres CLI was found.
- Hosting-specific cold starts, public capacity/provider quotas, external alert delivery and the final coordinated release. These cannot be certified by a local loopback test. Keep deployment frozen until the final release is agreed.
- Operator support contact, moderation policy, data retention and backup storage arrangements.

## Commands

```text
npm --prefix server test
npm --prefix client test
npm --prefix client run lint
npm run build
python -m unittest ml_service.tests.test_release
```

From `server`, back up with `npm run backup -- PRIVATE_BACKUP_PATH`. Stop the isolated file engine, then run `npm run restore:file -- PRIVATE_BACKUP_PATH SHA256 NEW_STORE_PATH`. Point that test engine's ROOM_STORE_PATH at the new path and verify session/chat recovery. The restore helper refuses overwrites and does not restore Postgres.

Run `npm run check:health -- http://127.0.0.1:5099` for the local backend. Use its JSON result and exit status in the operator's chosen monitoring system. No secrets, messages or session credentials are printed by the probe.
