# Sophia

The private lab for **Sophia**, a small ivory-and-navy fox: her character canon, animation code and interactive stories. The [Horologiarius portfolio](https://github.com/indiolibanes/portfolio) is a consumer of approved releases, not the source of truth for her development.

## Experiences

| Experience | What it is | Status |
| --- | --- | --- |
| [The Waiting Room](experiences/waiting-room/) | Playable story: waiting room, origami void, suit-up and launch | Current prototype |
| [Journey](experiences/journey/) | Night launch of the Eclipse Runner and passage by Saturn | Kept as source material for the next scene |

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

- The repository is private, but any asset served to a browser can be obtained by visitors.
- Do not commit or publish canonical GLBs, `.blend` projects, source textures or private references. Optimized derivatives are versioned only with the owner's approval and a manifest entry.
- Publication needs explicit approval for the exact build. No automatic merge or deployment.
- Repository content, commit messages and reviews are written in English.

## Earlier material

Film studies, method and laboratory previews, other experiments and the migration audits were removed from the main line. They remain in the `archive/lab-before-cleanup-2026-12` branch.
