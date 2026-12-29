# Sophia: The Waiting Room

An interactive, surreal short story in Three.js. Sophia waits for her number, the room folds into paper, and she wakes among origami blocks that lead to the Eclipse Runner.

This is a **private prototype**. It builds to one HTML file that runs offline.

## Scenes

1. **Waiting room.** First and third person. Walk to the middle of the room, or look around first.
2. **Memories.** She holds her head, her tail flashes, and the room crumples into paper.
3. **Waking in the void.**
4. **Origami blocks.** Jump to the launch pad. A counter records falls.
5. **Recreation Deck.** A crescent waits above a stand. Walking to it starts her transformation into the teal crescent sweater; afterwards she can catch the brass ball, which arms the Fold Drive.
6. **Launch and passage past Saturn.**
7. **Film scenes.** Orbit reading and the zero-gravity drift on the Recreation Deck. The "Scenes" button plays them directly.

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
| `src/flight-suit.mjs` | Suit pressure layer shader. |
| `src/sweater.js` | The crescent sweater, knitted over the mascot's skin by shader. |
| `src/orbit-reading.js` | Set of the orbit reading scene. |
| `src/rec-deck.js` | The Recreation Deck, rebuilt from the film stills. |
| `src/transformation.js` | Effects of the suit-up sequence. |
| `assets/` | Three delivery models and their [manifest](assets/manifest.json). |
| `tools/prepare-assets.mjs` | Rebuilds the models from sources held outside Git. |

## Assets and audio

The models are optimized derivatives, versioned at the owner's request. Their publication and license status are pending, and the repository's MIT code license does not by itself cover them. All sound is synthesized with Web Audio; there are no audio files.

## Known gaps

- Not yet tested on a physical phone or a hardware GPU.
- The sound mix has not had a listening review.
