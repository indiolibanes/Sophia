# Sophia

**Sophia's private development laboratory** — a home for the character, her animation systems, expressions, interactive experiences, and reusable assets. The [Horologiarius portfolio](https://github.com/indiolibanes/portfolio) is a consumer of approved releases, not the source of truth for Sophia's development.

> **Foundation status — November 19, 2026:** this repository currently contains architectural documentation and an initial inventory. The canonical GLBs, Blender projects, original WebPs, and production runtime have **not** been migrated as part of this foundation. Written specifications are not proof of an implemented or visually approved feature.

## Purpose

Develop Sophia independently from the portfolio's publication cycle. Model revisions, rigging, morph targets, VFX, and choreography can evolve on isolated branches, while consumer projects explicitly select tested and approved versions.

## Character families and experiences

| Family / experience | Scope | Migration status |
| --- | --- | --- |
| Sophia Fox / 3D | Canonical ivory-and-navy fox, rig, expressions, animation | Specified; source assets not migrated |
| Sophia Anime | Dress, accessories, 2D/3D art direction | Specified; not interchangeable with the Fox rig |
| Kitsune Sentinel | Normal and plasma-transformed states | Art direction documented; visual QA outstanding |
| Astronaut | Rocket, launchpad, atmospheric ascent, flight | Implementations remain in the portfolio |
| Methods / Scientist | Presentation and laboratory sequences | Implementations remain in the portfolio |
| Detective | Error-page character and secret runner game | Implementation remains in the portfolio |

See [Character identity](docs/IDENTITY.md) and the [source inventory](docs/INVENTORY.md).

## Architecture

The intended boundaries are **private source assets**, **reusable animation/runtime logic**, **individual experiences**, and **approved distributable exports**. WebP/SVG presentations can run independently from WebGL; 3D scenes should load on demand, with accessible fallbacks.

See [Architecture](docs/ARCHITECTURE.md). The directory tree proposed there is **not yet implemented**. Do not invent packages, demos, or releases solely to match a document.

## Privacy and release policy

- The repository is private, but any asset served to a browser is effectively obtainable by visitors.
- Do not automatically commit, mirror, or publish canonical GLBs, `.blend` projects, source textures, private references, or other binary inputs.
- Before reusing any asset already under `portfolio/public/`, verify its provenance, rights, hash, current publication status, and whether it is an approved derivative.
- R2/CDN publication and consumer integration require explicit approval for the **exact** export and revision.
- No automatic merge, deployment, production asset replacement, or changes to `portfolio/main`.

## Next steps

1. Reconcile the [inventory](docs/INVENTORY.md) with files that are actually accessible.
2. Follow the [Work migration handoff](docs/WORK_MIGRATION_PROMPT.md) for preflight and a minimal isolated extraction.
3. Run technical, visual, accessibility, and mobile checks before integrating any result into a consumer.

**There is no installable SDK, runnable demo, or approved release in this foundation yet.**

## Language policy

This repository, its documentation, commit messages, reviews, and Work handoffs are written in **English**. The Horologiarius portfolio is the only project in this workflow that may use Brazilian Portuguese for user-facing copy.
