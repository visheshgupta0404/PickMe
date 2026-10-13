# PickMe audio mapping

The original user-provided WAV files are retained here. Identical copies with deployment-friendly names are bundled by Vite from `client/src/assets/audio/`.

| Original filename | Bundled filename | Game event |
| --- | --- | --- |
| `soound if hover from buttons.wav` | `button-hover.wav` | Enter an enabled button/link or focus it with the keyboard |
| `sound for starting the match.wav` | `match-start.wav` | Server confirms that the room's match has started |

The master sound toggle controls both clips and stops active file playback when muted. Hover is throttled and does not repeat when moving between a button's children. The start cue plays once per match on participating clients, not on room creation, refresh or ordinary state updates. Browsers may require a click/key interaction before audio is allowed; blocked playback never interrupts gameplay.

Mapping and playback: `client/src/utils/soundEffects.js`. Match event: `client/src/context/GameContext.jsx`. Other game events retain their existing synthesized effects.
