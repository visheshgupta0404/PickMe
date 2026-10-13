# PickMe audio mapping

The original user-provided WAV files are retained here. Identical copies with deployment-friendly names are bundled by Vite from `client/src/assets/audio/`.

| Original filename | Bundled filename | Game event |
| --- | --- | --- |
| `soound if hover from buttons.wav` | `button-hover.wav` | Retained original; inactive after replacement with the shorter click cue |
| `sound for starting the match.wav` | `match-start.wav` | Server confirms that the room's match has started |

The master sound toggle controls both clips and stops active file playback when muted. Hover is throttled and does not repeat when moving between a button's children. The start cue plays once per match on participating clients, not on room creation, refresh or ordinary state updates. Browsers may require a click/key interaction before audio is allowed; blocked playback never interrupts gameplay.

Mapping and playback: `client/src/utils/soundEffects.js`. Match event: `client/src/context/GameContext.jsx`. Additional game events use the mappings below; scan, radio and perk effects remain synthesized.

## Additional cues

Eight selected files are bundled locally; there are no runtime requests to the sound provider. The original pack filenames and sources are recorded below. Both packs are distributed by Kenney under CC0; their supplied license notices are retained in `Sounds/licenses/`.

| Game event | Bundled file | Original file | Pack |
| --- | --- | --- | --- |
| Button hover, keyboard focus and click | `button-click.ogg` | `click_001.ogg` | Interface Sounds |
| Message sent | `message-sent.ogg` | `select_002.ogg` | Interface Sounds |
| Message received | `message-received.ogg` | `confirmation_001.ogg` | Interface Sounds |
| Wrong accusation | `strike-lost.ogg` | `error_005.ogg` | Interface Sounds |
| Critical countdown | `countdown.ogg` | `tick_001.ogg` | Interface Sounds |
| Question/profile interaction | `question.ogg` | `question_001.ogg` | Interface Sounds |
| Victory | `victory.ogg` | `powerUp3.ogg` | Digital Audio |
| Defeat | `defeat.ogg` | `lowDown.ogg` | Digital Audio |

Sources: [Kenney Interface Sounds](https://kenney.nl/assets/interface-sounds) and [Kenney Digital Audio](https://kenney.nl/assets/digital-audio). Scan, radio and perk effects remain synthesized through one master gain. The navbar **Mute all audio** button pauses/resets every playing file, stops scheduled synthesizer notes, silences the master output and cancels dispatcher speech. Unmuting allows new effects; it does not resume canceled notes. Voice retains its separate preference beneath the master switch.
