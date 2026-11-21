# Sophia Journey

Standalone Three.js build for the Eclipse Runner night launch and Saturn passage. The platform is visible in standby. YES starts the clock and audio, while NO keeps the scene in standby. Drag or use the arrow keys to orbit. The launch includes the glazed canopy, expanding vapour, grounded thrust and its reflection on the wet deck.

The source migrated from [portfolio PR #337](https://github.com/indiolibanes/portfolio/pull/337) at `be372cec63e82d8b68dfc639187c3e044b451625`. The standalone page and same-origin delivery replace the portfolio route and API adapter. The launch director uses Sophia's existing active clock and Saturn sampler. The portfolio may link to an approved, pinned delivery.

## Run and build

Use Node 22.12 or newer. Install the pinned dependencies in this directory. Stage the locally held flight-assembly source GLB using Python 3.

```sh
npm ci
python3 tools/prepare_rocket.py /absolute/path/to/Sophia_Astronauta_no_Foguete_R1.glb public/assets/rocket.glb
npm test
npm run dev
npm run build
```

Serve `dist/` over HTTP for a standalone preview. The browser expects `assets/rocket.glb` on the same origin. The app validates the GLB header before parsing. Static snapshots use relative URLs so hosts can serve them beneath a prefix. Record the exact Sophia commit and output SHA-256 when copying a built snapshot to a review host.

## Asset provenance

The owner-only review uses the 5,216,884-byte exterior derivative from `tools/prepare_rocket.py`. It retains the Eclipse Runner, the eight flight ribbons and three engine/flight-effect clips. The source Sophia rig, character textures, actor animation tracks, saddle, and cameras are absent from the output. The original assembly and generated GLB stay outside Git. Public release of this derivative is pending the owner's approval.

| Asset | SHA-256 |
| --- | --- |
| Flight assembly input | `e9bddcd76eae3607227b58f5d1a71ae2fedc51e2ddcaeb0900c013e710d3e674` |
| Exterior review GLB | `f890622b32c6fcdaa03dacf1b85e20f7a8d9e62cdbd6b9f3dd8ad9add3e402be` |

The standby WebP carries over from the portfolio's `assets/immersive-banner/sophia-rocket-still.webp`. Countdown audio comes from [qubodup, Freesound 67628](https://freesound.org/people/qubodup/sounds/67628/), and the engine loop from [Zovex, Freesound 237974](https://freesound.org/people/Zovex/sounds/237974/). The original samples were credited as CC0 in the [pinned audio notes](https://github.com/indiolibanes/portfolio/blob/be372cec63e82d8b68dfc639187c3e044b451625/docs/audio/sophia-launch-r3-credits.md). They are served from this build. The vent and hold-down sound use deterministic Web Audio synthesis.
