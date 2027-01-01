<p align="center"><img src="experiences/waiting-room/src/favicon.svg" width="72" alt=""></p>

<h1 align="center">Sophia</h1>

<p align="center"><a href="https://github.com/indiolibanes/Sophia/actions/workflows/test.yml"><img src="https://github.com/indiolibanes/Sophia/actions/workflows/test.yml/badge.svg" alt="Test status"></a></p>

<p align="center">
  <img src="docs/media/waiting-room-blocks.webp" width="49%" alt="Sophia on origami blocks floating in a starry void">
  <img src="docs/media/waiting-room-pad.webp" width="49%" alt="The Eclipse Runner on its launch pad">
</p>

The lab for **Sophia**, a small ivory-and-navy fox: her character canon, animation code and interactive stories. The [portfolio](https://github.com/indiolibanes/portfolio) is a consumer of approved releases, not the source of truth for her development.

## Experiences

| Experience | What it is | Status |
| --- | --- | --- |
| [Sophia in Somnium](experiences/waiting-room/) | Playable story: waiting room, origami void, launch, wormhole and a tesseract of endings | [Published prototype](https://indiolibanes.dev/somnium/) |
| [Journey](experiences/journey/) | Night launch of the Eclipse Runner and passage by Saturn | Kept as source material for the next scene |

## Quick start

Use Node 22.12 or newer.

```sh
cd experiences/waiting-room
npm ci && npm run build   # then open dist/index.html
```

## Built with

Three.js 0.188, esbuild (Sophia in Somnium), Vite (Journey), glTF Transform with meshopt and WebP for the models, and Web Audio for synthesized sound.

## Layout

| Path | Contents |
| --- | --- |
| `experiences/` | One self-contained folder per experience. |
| `packages/core/` | Shared active-time clock, used by Journey. |
| `experiments/saturn/` | Saturn flyby sampler, used by Journey. |
| `tools/eclipse-runner/` | Script that builds the rocket. |
| `assets/manifests/` | Template for asset manifests. |
| `docs/` | [Character identity](docs/IDENTITY.md), [architecture](docs/ARCHITECTURE.md) and the [astronaut storyboard](docs/ASTRONAUT_SATURN_STORYBOARD.md). |

## Tests

```sh
node --test tests/*.test.mjs
```

Each experience has its own install and test steps in its README.

## Rules

- The repository is public: anything committed here or served to a browser can be obtained by others.
- Do not commit or publish canonical GLBs, `.blend` projects, source textures or private references. Optimized derivatives are versioned only with the owner's approval and a manifest entry.
- Publication needs explicit approval for the exact build. No automatic merge or deployment.
- Repository content, commit messages and reviews are written in English.

## Earlier material

Film studies, method and laboratory previews, other experiments and the migration audits were removed from the main line. They remain in the `archive/lab-before-cleanup-2026-12` branch.
