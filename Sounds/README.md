# PickMe audio mapping

The original user-provided WAV files are retained here. Identical copies with deployment-friendly names are bundled by Vite from `client/src/assets/audio/`.

| Original filename | Bundled filename | Game event |
| --- | --- | --- |
| `soound if hover from buttons.wav` | `button-hover.wav` | Button click (swapped with the short hover cue) |
| `sound for starting the match.wav` | `match-start.wav` | Server confirms that the room's match has started |

The master sound toggle controls both clips and stops active file playback when muted. Hover and keyboard focus are silent; button feedback plays only on click. The start cue plays once per match on participating clients, not on room creation, refresh or ordinary state updates. Browsers may require a click/key interaction before audio is allowed; blocked playback never interrupts gameplay.

Mapping and playback: `client/src/utils/soundEffects.js`. Match event: `client/src/context/GameContext.jsx`. Additional game events use the mappings below; scan, radio and perk effects remain synthesized.

## Additional cues

Eight selected files are bundled locally; there are no runtime requests to the sound provider. The original pack filenames and sources are recorded below. Both packs are distributed by Kenney under CC0; their supplied license notices are retained in `Sounds/licenses/`.

| Game event | Bundled file | Original file | Pack |
| --- | --- | --- | --- |
| Inactive retained cue; hover and focus are silent | `button-click.ogg` | `click_001.ogg` | Interface Sounds |
| Message sent | `message-sent.ogg` | `select_002.ogg` | Interface Sounds |
| Message received | `message-received.ogg` | `confirmation_001.ogg` | Interface Sounds |
| Wrong accusation | `strike-lost.ogg` | `error_005.ogg` | Interface Sounds |
| Critical countdown | `countdown.ogg` | `tick_001.ogg` | Interface Sounds |
| Question/profile interaction | `question.ogg` | `question_001.ogg` | Interface Sounds |
| Victory | `victory.ogg` | `powerUp3.ogg` | Digital Audio |
| Defeat | `defeat.ogg` | `lowDown.ogg` | Digital Audio |

Sources: [Kenney Interface Sounds](https://kenney.nl/assets/interface-sounds) and [Kenney Digital Audio](https://kenney.nl/assets/digital-audio). Scan, radio and perk effects remain synthesized through one master gain. The navbar **Mute all audio** button stops every active decoded clip, stops scheduled synthesizer notes, silences the master output and cancels dispatcher speech. Unmuting allows new effects; it does not resume canceled notes. Voice retains its separate preference beneath the master switch.

## Mechanical typing feedback

Editable text fields use a generated 32 ms mechanical-style switch click, cached as a Web Audio buffer on the first interaction. Each physical text/edit keypress starts a separate buffer at the audio context's current time; rapid keys are not throttled or restarted. Held-key repeats, modifiers, shortcuts, paste, read-only fields and duplicate `beforeinput` events do not add clicks. Soft-keyboard edits use `beforeinput` when no physical keydown is present. The master mute stops active key clicks and prevents new ones. No key values are recorded or sent to generate the cue.

## Immediate playback

All active file cues are fetched and decoded when interaction handlers mount. Playback starts from cached Web Audio buffers at `AudioContext.currentTime`, with leading silence skipped. Rapid distinct clicks have no cooldown; duplicate strike notifications are still suppressed. Loading never queues a late sound: a short cached synthesized transient plays immediately if an asset is not ready. Master mute stops all active sources. Hover stays silent. Browser activation, audio hardware and native speech synthesis can still introduce external latency; confirmed game events sound when their server event arrives.
