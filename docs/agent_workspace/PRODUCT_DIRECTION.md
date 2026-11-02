# PickMe Product Direction — AI Infiltrator Only

## Product decision

PickMe exposes one public game: **AI Infiltrator**. A host creates a room, the required friends join with its code, and the server reserves exactly one AI participant as The Hidden One. The room cannot start until every human seat is filled.

Solo and All-Human modes are retired from the public UI because they did not provide a reliable, meaningful distinction between an ordinary participant and The Hidden One.

## Player-facing loop

1. Host creates a room and shares the room code/passcode.
2. Friends join until the room is full; the final participant is the hidden AI.
3. Players answer the same prompts in the shared chat.
4. Players compare chat consistency, response behaviour, and the ML Pick Score.
5. A player accuses one AI suspect. A wrong accusation clears that suspect and costs one strike; a correct accusation wins.

## Build priorities for a real-world release

1. **Reliable rooms:** Persist rooms and player sessions in a database so a refresh can securely restore membership instead of relying on in-memory server state.
2. **Fair evidence:** Calibrate and evaluate the ML Pick Score against held-out examples. Present it as a probability clue, never proof.
3. **Bot quality:** Give each bot a stable persona, memory of prior statements, bounded response delays, and a clear deceptive strategy only for The Hidden One.
4. **Match integrity:** Prevent duplicate joins, validate room membership on every socket event, rate-limit chat, and add host controls for starting, ending, and removing a disconnected seat.
5. **Usability testing:** Playtest with real groups, measure time-to-first-message, accusation accuracy, and abandonment rate, then adjust room size, timing, and strike counts.

## Scope rule

New features must strengthen the loop “humans identify an AI infiltrator.” Features that create a separate game type or do not improve evidence, fairness, room reliability, or social play stay out of the release scope.
