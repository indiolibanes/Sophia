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
| [Sophia in Somnium](experiences/waiting-room/) | Playable story in Portuguese, English and Italian: waiting room, origami void, launch, wormhole and a tesseract of endings | [Published prototype](https://indiolibanes.dev/somnium/) |
| [Journey](experiences/journey/) | Night launch of the Eclipse Runner and passage by Saturn | Kept as source material for the next scene |

## Quick start

Use Node 22.12 or newer.

```sh
cd experiences/waiting-room
npm ci && npm run build
python3 -m http.server -d dist   # then open http://localhost:8000
```

The page fetches its models, so opening `dist/index.html` from disk does not work. For a single file that does, run `npm run build:single` and open `dist/preview.html` (review only).

## Models

Sophia in Somnium ships five optimized derivatives (meshopt and WebP, textures up to 1024 px), about 7.8 MB in total:

| File | Size | Loaded |
| --- | --- | --- |
| `sophia-mascot.glb` | 2.8 MB | With the page |
| `sophia-astronaut.glb` | 2.6 MB | With the page |
| `eclipse-runner.glb` | 0.6 MB | With the page |
| `sophia-kitsune.glb` | 1.1 MB | When the flight or the rooms begin |
| `sophia-anime.glb` | 0.7 MB | When the flight or the rooms begin |

The build copies each one to `dist/assets/` under a content-hashed name, and it is served from the same origin as the page. Provenance and checksums are in the [asset manifest](experiences/waiting-room/assets/manifest.json). Their license status is still pending: the MIT license covers the code, not the models.

Source GLBs stay outside Git.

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
| `tests/` | Tests for the shared modules. |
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
