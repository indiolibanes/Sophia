# Sophia in Somnium

A narrative game in the browser. The title borrows from Kepler's *Somnium*, an early story of a dreamed voyage to the Moon.

An interactive, surreal short story in Three.js. Sophia waits for her number, the room folds into paper, and she wakes among origami blocks that lead to the Eclipse Runner.

This is a **prototype**, playable at [indiolibanes.dev/somnium](https://indiolibanes.dev/somnium/). It builds to one HTML file that runs offline; the portfolio hosts a copy of that file.

## Scenes

1. **Waiting room.** First and third person. Walk to the middle of the room, or look around first.
2. **Memories.** She holds her head, her tail flashes, and the room crumples into paper.
3. **Waking in the void.** While she lies fainted, dragging turns the view round her and the story waits.
4. **Origami blocks.** Jump to the launch pad. A counter records falls.
5. **Recreation Deck.** The blue flight uniform waits on its stand. Walking to it starts the transformation, shown close up and slowly: one arm, then the other, the chest, the legs and a pair of shoes with thrusters in the soles. The shoulder patch is an original moon with an eye. Afterwards she can catch the brass ball, which arms the Fold Drive.
6. **Launch, cabin ascent and passage past worlds drawn from her own story.** The ship leaves on its own once she is dressed. Aboard, moving the mouse or dragging turns the view all the way round the cabin. Two places wait for the viewer. Over the whole Earth, a click switches between the view from space and the view from her seat, the viewer can come closer or fall back, and the story holds until "Carry on" is pressed. Then she plays in zero gravity: she chases the brass ball, which can be dragged or flung, somersaults, twirls, flies through a hoop, and thanks the viewer with a smile before the story goes on. On the way out the viewer can steer the ship and change the shot, and the mouth of a wormhole appears ahead.
7. **Film scenes.** Orbit reading, where the cabin can be looked round in the same way, and the same zero-gravity play on the Recreation Deck.
8. **The road and the empty room.** After the Pale Blue Dot, a road of kaleidoscopic colour carries her to a wormhole, where a soft voice reads the captions in English, then a passage of hexagrams, then into a dim room with a yin-yang floor and the eight trigrams. Her tail becomes nine, a paper bird turns into butterflies and a fish into a bird before her handwriting closes the story. It borrows from Daoist reading (the Zhuangzi butterfly and the Kun and Peng) and from the nine-tailed fox of Chinese myth. The room can be looked round.
9. **The tesseract.** A hypercube turning in four dimensions opens into a lattice of thousands of rooms, of which a few open. Dressed for flight, she is flown between them: with the keys or the pad, or by choosing a door. Each open room ends in its own way (A, the waiting room; B, orbit reading; C, the Recreation Deck; D, the empty room; E, the room of feeling), and the five together open one last door (Z). Endings found are remembered in the browser. The piano room stays locked. The "Scenes" button and the "next" button at the end of the story lead here.
10. **The room of feeling.** A homage to António Damásio's neuroscience: the body mapping itself (proto-self), an emotion, the feeling that notices it (core self), memories (autobiographical self) and a bodily hunch that helps her choose (somatic marker). Drawings and sentences are original.

Two addresses skip ahead after pressing play: `#damasio` opens the room of feeling and `#rooms` opens the tesseract.

## Controls

| Action | Keyboard and mouse | Touch |
| --- | --- | --- |
| Walk and strafe | WASD or arrows | Left thumb |
| Look | Mouse (click to capture, Esc to release) | Right thumb |
| Jump | Space | Jump button |
| Wave or scratch | Click | Tap |
| Closer or farther (views from outside) | Wheel | Pinch |
| Lead her in zero gravity | Drag | Drag |
| Steer the ship | WASD or arrows | Buttons |
| Change the shot while steering | Click | Tap |
| Fly through the tesseract | WASD or arrows, or click a door | Buttons, or tap a door |

Interface languages: Brazilian Portuguese, English and Italian. "Walk by herself" plays the walking parts automatically.

## Phones and small screens

The layout respects notches and gesture bars. On narrow or short screens the footer shows icons in a single row, and the direction pad, hints, captions and door labels keep clear of each other. Keep it that way when changing the interface; 360×640, 390×844, 667×375, 844×390 and 1280×712 are the sizes used for review.

## Run and build

Use Node 22.12 or newer.

```sh
npm ci
npm test       # builds, then checks models, strings and size
```

The size test fails above 10 MiB, and the build is close to that limit.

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
| `src/dream.js` | The wormhole, the passage and the empty room after the Pale Blue Dot, drawn in code with no extra assets. |
| `src/ride.mjs` | The road of colour that leads to the wormhole. |
| `src/feeling.mjs` | The room of feeling. |
| `src/play.mjs` | The zero-gravity play: her movement, the ball, tricks and floating things. |
| `src/dressing.mjs`, `src/mascot-body.mjs` | The piece-by-piece suit-up, and the mascot's face and body on the suited rigs. |
| `src/tesseract.js` | The hypercube, the lattice of rooms and the doors she can choose. |
| `src/rec-deck.js` | The Recreation Deck, rebuilt from the film stills. |
| `src/transformation.js` | Effects of the suit-up sequence. |
| `src/score.mjs` | The soundtrack: note data of four pieces and the instrument that plays them. |
| `src/mouth.mjs` | The wormhole mouth seen from the ship. |
| `assets/` | Three delivery models and their [manifest](assets/manifest.json). |
| `tools/prepare-assets.mjs` | Rebuilds the models from sources held outside Git. |

## Assets and audio

The models are optimized derivatives, versioned at the owner's request. Their publication and license status are pending, and the repository's MIT code license does not by itself cover them. Effects and music are synthesized in the browser with Web Audio.

- **Music:** note data from [Mutopia Project](https://www.mutopiaproject.org/) editions released as CC0: Satie, Gymnopédie No. 1; Debussy, Clair de lune and Arabesque No. 1; Bach, Prelude in C major, BWV 846.
- **Voice:** `assets/voice/` holds seven short synthetic lines made with [Piper](https://github.com/rhasspy/piper) (`en-us-kathleen-low`, trained on a CC0 dataset) and processed with pitch, chorus and reverb.

## Known gaps

- Not yet tested on a physical phone; frame rate has not been measured.
- The sound mix has not had a listening review.
