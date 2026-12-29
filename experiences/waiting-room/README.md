# Sophia: The Waiting Room

An interactive, surreal short story in Three.js. Sophia waits for her number, the room folds into paper, and she wakes among origami blocks that lead to the Eclipse Runner.

This is a **private prototype**. It builds to one HTML file that runs offline.

## Scenes

1. **Waiting room.** First and third person. Walk to the middle of the room, or look around first.
2. **Memories.** She holds her head, her tail flashes, and the room crumples into paper.
3. **Waking in the void.**
4. **Origami blocks.** Jump to the launch pad. A counter records falls.
5. **Recreation Deck.** A mission badge waits above a stand. Walking to it starts her transformation into the blue flight uniform; afterwards she can catch the brass ball, which arms the Fold Drive.
6. **Launch and passage past Saturn.** One surviving origami memory reappears aboard the ship, turns toward the porthole when Sophia asks where they are going, and leads into the Saturn reveal.
7. **Optional film scenes.** Orbit reading and the zero-gravity drift on the Recreation Deck are available only through "Scenes"; the main story ends at Saturn.

## Controls

| Action | Keyboard and mouse | Touch |
| --- | --- | --- |
| Walk and strafe | WASD or arrows | Left thumb |
| Look | Mouse (click to capture, Esc to release) | Right thumb |
| Jump | Space | Jump button |
| Wave or scratch | Click | Tap |

Interface languages: Brazilian Portuguese, English and Italian. "Walk by herself" plays the walking parts automatically.

## Run and build

Use Node 22.12 or newer.

```sh
npm ci
npm test       # builds, then checks models, strings and size
```

Open `dist/index.html` in a browser. `tests/browser.py` is an optional end-to-end check that needs Python Playwright.

## Layout

| Path | Contents |
| --- | --- |
| `src/main.js` | Scenes, character posing, physics, audio and interface. Splitting it by scene is the next refactor. |
| `src/strings.js` | Interface and caption strings in the three languages. |
| `src/launch-pad.ts` | Vertical launch pad, adapted from the portfolio. |
| `src/flight-suit.mjs`, `src/flight-uniform.mjs` | Suit pressure layer shader and the blue flight uniform with its details. |
| `src/orbit-reading.js` | Set of the orbit reading scene. |
| `src/rec-deck.js` | The Recreation Deck, rebuilt from the film stills. |
| `src/transformation.js` | Effects of the suit-up sequence. |
| `assets/` | Three delivery models and their [manifest](assets/manifest.json). |
| `tools/prepare-assets.mjs` | Rebuilds the models from sources held outside Git. |

## Assets and audio

The models are optimized derivatives, versioned at the owner's request. Their publication and license status are pending, and the repository's MIT code license does not by itself cover them. Most sound is synthesized with Web Audio; the countdown and engine use the samples credited in [launch assets](assets/launch/CREDITS.md). The launch display font is Rubik Glitch (SIL OFL 1.1); the unmodified font and license are bundled into the offline HTML.

## Known gaps

- Not yet tested on a physical phone or a hardware GPU.
- The sound mix has not had a listening review.
- The isolated blink correction has a private, reproducible candidate, but full rig and in-scene visual qualification are pending. See [follow-up QA](FOLLOW_UP_QA.md).
