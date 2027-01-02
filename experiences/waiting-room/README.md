# Sophia in Somnium

A narrative game in the browser. The title borrows from Kepler's *Somnium*, an early story of a dreamed voyage to the Moon.

An interactive, surreal short story in Three.js. Sophia waits for her number, the room folds into paper, and she wakes among origami blocks that lead to the Eclipse Runner.

This is a **prototype**, playable at [indiolibanes.dev/somnium](https://indiolibanes.dev/somnium/). It builds to a light page plus one content-hashed file per model, all on the same origin; the portfolio hosts a copy of that folder. No third-party host is used at run time.

## Scenes

1. **Waiting room.** First and third person. Walk to the middle of the room, or look around first.
2. **Memories.** She holds her head, her tail flashes, and the room crumples into paper.
3. **Waking in the void.** While she lies fainted, dragging turns the view round her and the story waits.
4. **Origami blocks.** Jump to the launch pad. A counter records falls.
5. **Recreation Deck.** The blue flight uniform waits on its stand. Walking to it starts the transformation, shown close up and slowly: one arm, then the other, the chest, the legs and a pair of shoes with thrusters in the soles. The shoulder patch is an original moon with an eye. Afterwards she can catch the brass ball, which arms the Fold Drive.
6. **Launch, cabin ascent and passage past worlds drawn from her own story.** The ship leaves on its own once she is dressed. Aboard, moving the mouse or dragging turns the view all the way round the cabin. Two places wait for the viewer. Over the whole Earth, a click switches between the view from space and the view from her seat, the viewer can come closer or fall back, and the story holds until "Carry on" is pressed. Then she plays in zero gravity: she chases the brass ball, which can be dragged or flung, somersaults, twirls, flies through a hoop, and thanks the viewer with a smile before the story goes on. On the way out the viewer can steer the ship and change the shot, and the mouth of a wormhole appears ahead.
7. **Film scenes.** Orbit reading, which adapts Nisshoku's essay “A última dança do planeta” in three movements named after those of Snow Patrol's “The Lightning Strike” (titles only: no lyrics, melody or recording), and the same zero-gravity play on the Recreation Deck. The cabin can be looked round in both.
8. **The road and the empty room.** After the Pale Blue Dot, a road of kaleidoscopic colour carries her to a wormhole, where a soft voice reads the captions in English, then a passage of hexagrams, then into a dim room with a yin-yang floor and the eight trigrams, ink mountains, an old master leaving on an ox, two fish closing one circle, sun and moon, and hanging scrolls with lines from the Daodejing, quoted in the captions. Her tail becomes nine, a paper bird turns into butterflies and a fish into a bird before her handwriting closes the story. It borrows from Daoist reading (the Zhuangzi butterfly and the Kun and Peng) and from the nine-tailed fox of Chinese myth. The room can be looked round.
9. **The tesseract.** A hypercube turning in four dimensions opens into a wide lattice of thousands of rooms, drawn in lines that bend and tear, of which a few open. Dressed for flight, she crosses the dark between them, with the keys or the pad or by choosing a door, and each room throws her back into the hall when it ends. Each open room ends in its own way (A, the waiting room; B, orbit reading; C, the Recreation Deck; D, the empty room; E, the room of feeling; F, Jung; G, Saint Augustine; H, Plato; I, the piano; J, the unfinished garden), and they open, with the piano and the garden, one last door (Z). A door already opened stays open. Endings found are remembered in the browser. The Byung-Chul Han room stays locked. The "Scenes" button and the "next" button at the end of the story lead here.
10. **The room of feeling.** A homage to António Damásio's neuroscience: the body mapping itself (proto-self), an emotion, a range of background, primary and social emotions, the feeling that notices the body (core self), memories (autobiographical self), a bodily hunch that helps her choose (somatic marker), and Descartes' error, a pane between knowing and feeling that breaks. Drawings and sentences are original apart from Descartes' own.
11. **Three more homages.** Carl Gustav Jung (persona, shadow, the scarab, anima and animus, the mandala), Saint Augustine (take up and read, the stolen pears, the palaces of memory, time) and, on a far larger scale, Plato (the cave, the Sun, the Academy, the chariot, the five solids). Drawings are made in code and the captions are our own wording.

12. **The piano and the garden.** Two dreams of hers. In the first she plays an adaptation of Chopin's *Winter Wind* étude on a floating stage, the keys following the notes while the camera turns round her. In the second, still unfinished, the fox walks into a garden, becomes a young woman and waves from under the cherry tree. Dragging turns the view in both.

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

The page must stay under 3 MiB and each model under 25 MiB. The mascot, the rocket and the astronaut load with the page; the two other forms load when the flight or the rooms begin.

The page fetches its models, so serve `dist/` over HTTP (for example `python3 -m http.server -d dist`). `npm run build:single` writes `dist/preview.html`, one self-contained file that opens from disk, for review only. `tests/browser.py` is an optional end-to-end check that needs Python Playwright.

## Layout

| Path | Contents |
| --- | --- |
| `src/main.js` | Scenes, character posing, physics, audio and interface. Splitting it by scene is the next refactor. |
| `src/strings.js` | Interface and caption strings in the three languages. |
| `src/launch-pad.ts` | Vertical launch pad, adapted from the portfolio. |
| `src/flight-suit.mjs`, `src/flight-uniform.mjs` | Suit pressure layer shader and the blue flight uniform with its details. |
| `src/orbit-reading.js` | Set of the orbit reading scene. |
| `src/last-dance.mjs` | Ending B: its timeline, captions, sticker album and Foley. |
| `src/hull.js` | Run-time dressing of the rocket: panelled metal, reflections and lamp halos. The model file is not changed. |
| `src/earth-map.js`, `src/coast.js` | The planet map, painted at load from Natural Earth coastlines (public domain). |
| `src/dream.js` | The wormhole, the passage and the empty room after the Pale Blue Dot, drawn in code with no extra assets. |
| `src/ride.mjs` | The road of colour that leads to the wormhole. |
| `src/feeling.mjs` | The room of feeling. |
| `src/sages.mjs` | The rooms of Jung, Saint Augustine and Plato. |
| `src/tao.mjs` | The furnishings of the empty room. |
| `src/sophias.mjs` | Her two other forms, loaded on demand: posing, walking and seating. |
| `src/concert.mjs`, `src/garden.mjs` | The piano and the garden dreams. |
| `src/bytes.mjs` | Loads a model from its own file, or from the bytes of the one-file preview. |
| `src/play.mjs` | The zero-gravity play: her movement, the ball, tricks and floating things. |
| `src/dressing.mjs`, `src/mascot-body.mjs` | The piece-by-piece suit-up, and the mascot's face and body on the suited rigs. |
| `src/tesseract.js` | The hypercube, the lattice of rooms and the doors she can choose. |
| `src/rec-deck.js` | The Recreation Deck, rebuilt from the film stills. |
| `src/transformation.js` | Effects of the suit-up sequence. |
| `src/score.mjs` | The soundtrack: note data of five pieces and the instrument that plays them. |
| `src/mouth.mjs` | The wormhole mouth seen from the ship. |
| `assets/` | Five delivery models and their [manifest](assets/manifest.json). |
| `tools/prepare-assets.mjs`, `tools/prepare-dream-assets.mjs` | Rebuild the models from sources held outside Git. |

## Assets and audio

The models are optimized derivatives, versioned at the owner's request. Their publication and license status are pending, and the repository's MIT code license does not by itself cover them. Effects and music are synthesized in the browser with Web Audio.

- **Music:** note data from [Mutopia Project](https://www.mutopiaproject.org/) editions released as CC0: Satie, Gymnopédie No. 1; Debussy, Clair de lune and Arabesque No. 1; Bach, Prelude in C major, BWV 846. The piano dream plays a working transcription of Chopin, Étude Op. 25 No. 11, made for the project from the public-domain Friedheim edition (G. Schirmer, 1916), simplified, with an adapted close from bar 25 that is not Chopin's text.
- **Voice:** `assets/voice/` holds seven short synthetic lines made with [Piper](https://github.com/rhasspy/piper) (`en-us-kathleen-low`, trained on a CC0 dataset) and processed with pitch, chorus and reverb.

## Known gaps

- Not yet tested on a physical phone; frame rate has not been measured.
- The sound mix has not had a listening review.
