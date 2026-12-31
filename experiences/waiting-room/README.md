# Sophia: The Waiting Room

An interactive, surreal short story in Three.js. Sophia waits for her number, the room folds into paper, and she wakes among origami blocks that lead to the Eclipse Runner.

This is a **private prototype**. It builds to one HTML file that runs offline.

## Scenes

1. **Waiting room.** First and third person. Walk to the middle of the room, or look around first.
2. **Memories.** She holds her head, her tail flashes, and the room crumples into paper.
3. **Waking in the void.**
4. **Origami blocks.** Jump to the launch pad. A counter records falls.
5. **Recreation Deck.** A mission badge waits above a stand. Walking to it starts her transformation into the blue flight uniform; afterwards she can catch the brass ball, which arms the Fold Drive.
6. **Launch, cabin ascent and passage past worlds drawn from her own story.** The ship leaves on its own once she is dressed. Aboard, moving the mouse or dragging turns the view all the way round the cabin. Two places wait for the viewer. Over the whole Earth, a click switches between the view from space and the view from her seat, and the story holds until "Carry on" is pressed. Then comes a while of play in the Recreation Deck, where a tap nudges her into a somersault; with no tap it moves on by itself after one round, and otherwise after 30 quiet seconds.
7. **Film scenes.** Orbit reading, where the cabin can be looked round in the same way, and a longer zero-gravity game on the Recreation Deck.
8. **The empty room.** After the Pale Blue Dot, the dot opens into a ring and a passage of hexagrams, then into a dim room with a yin-yang floor and the eight trigrams. Her tail becomes nine, a paper bird turns into butterflies and a fish into a bird before her handwriting closes the story. It borrows from Daoist reading (the Zhuangzi butterfly and the Kun and Peng) and from the nine-tailed fox of Chinese myth. The room can be looked round.
9. **The tesseract.** A hypercube turning in four dimensions opens into a lattice of possible rooms, and she chooses a few: the waiting room, orbit reading, the Recreation Deck and the empty room. The piano room is shown as still being dreamed. The "Scenes" button and the "next" button at the end lead here.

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
| `src/hull.js` | Run-time dressing of the rocket: panelled metal, reflections and lamp halos. The model file is not changed. |
| `src/earth-map.js`, `src/coast.js` | The planet map, painted at load from Natural Earth coastlines (public domain). |
| `src/dream.js` | The ring, the passage and the empty room after the Pale Blue Dot, drawn in code with no extra assets. |
| `src/tesseract.js` | The hypercube, the lattice of rooms and the doors she can choose. |
| `src/rec-deck.js` | The Recreation Deck, rebuilt from the film stills. |
| `src/transformation.js` | Effects of the suit-up sequence. |
| `assets/` | Three delivery models and their [manifest](assets/manifest.json). |
| `tools/prepare-assets.mjs` | Rebuilds the models from sources held outside Git. |

## Assets and audio

The models are optimized derivatives, versioned at the owner's request. Their publication and license status are pending, and the repository's MIT code license does not by itself cover them. All sound is synthesized with Web Audio; there are no audio files.

## Known gaps

- Not yet tested on a physical phone or a hardware GPU.
- The sound mix has not had a listening review.
