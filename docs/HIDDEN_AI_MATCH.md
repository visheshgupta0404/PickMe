# Anonymous humans versus one hidden AI

New rooms reserve exactly one AI seat. Every other seat needs a connected human: four seats require three humans. The host cannot launch a partly filled room. A solo room cannot provide this deduction challenge, because the only other speaker would obviously be AI.

Starting the match assigns fresh IDs, names and avatars to everyone and separates lobby chat from match chat. Roles, persona metadata, model-source flags and the public host marker are withheld until the outcome. Host authority and each player's own alias are sent only to that player's authenticated connection. Otherwise a three-seat guest could identify the host as human and deduce the AI without chatting.

Everyone else has the same bubble style, controls and typing event shape. The participant list shows sealed identities rather than distinguishing connected humans from simulated characters. Human accusations are valid: a wrong pick clears the human and loses a strike; identifying the AI wins. Reports still work, but removal is restricted to the lobby so trying to remove a bot cannot reveal its identity.

The actor uses the live provider, stable cover memory and bounded conversation history. It matches the current language and sentence length, favors short context-relevant replies and avoids overhelpful assistant answers. It does not respond to every message. It can ignore unrelated chatter, skips messages addressed to someone else, has a twelve-second reply cooldown, and waits through variable reading and word-dependent composing periods. Silence is part of its turn policy. Provider work remains bounded; production requires live dialogue.

These are prompt, privacy and interaction-policy changes, not a newly trained foundation model or a Turing-test pass. Further model customization needs consented transcripts, separate held-out people/sessions, provider-supported training, and blind relevance/consistency/identification evaluation. Do not treat speed, typos or classifier scores as proof of a player's role.

Existing matches started under the revealing rules close on the updated backend. Create a new room: remembered names, roles and messages cannot be made anonymous retroactively. Historical snapshots are retained under the existing retention rules.

Verification covers waiting gates, exactly one AI, changed IDs, omitted private fields, valid human picks, selective actor turns, multiplayer isolation and restart persistence. Real dialogue quality still needs independent playtests. Deployment uses one engine owner; a Render replacement may wait for its predecessor's database lock, but cannot mutate before acquiring it.
