# Sophia

**Sophia's private development laboratory** — a home for the character, her animation systems, expressions, interactive experiences, and reusable assets. The [Horologiarius portfolio](https://github.com/indiolibanes/portfolio) is a consumer of approved releases, not the source of truth for Sophia's development.

> **Development status:** this repository contains the audited architecture, the shared scene clock, and two standalone experiences: Journey and The Waiting Room. Canonical binary inputs remain with their current custodians; The Waiting Room versions three optimized derivatives. Visual acceptance is tracked per experience.

## Purpose

Develop Sophia independently from the portfolio's publication cycle. Model revisions, rigging, morph targets, VFX, and choreography can evolve on isolated branches, while consumer projects explicitly select tested and approved versions.

## Character families and experiences

| Family / experience | Scope | Migration status |
| --- | --- | --- |
| Sophia Fox / 3D | Canonical ivory-and-navy fox, rig, expressions, animation | Delivery derivative in [The Waiting Room](experiences/waiting-room/); sources not migrated |
| Sophia Anime | Dress, accessories, 2D/3D art direction | Specified; not interchangeable with the Fox rig |
| Kitsune Sentinel | Normal and plasma-transformed states | Art direction documented; visual QA outstanding |
| Astronaut | Rocket, launchpad, atmospheric ascent, flight | [Journey](experiences/journey/) is maintained here |
| The Waiting Room | Interactive story: waiting room, origami void, suit-up and launch | [Prototype](experiences/waiting-room/) is maintained here |
| Methods / Scientist | Presentation and laboratory sequences | Implementations remain in the portfolio |
| Detective | Error-page character and secret runner game | Implementation remains in the portfolio |

See [Character identity](docs/IDENTITY.md), the [R0 migration audit](docs/MIGRATION_AUDIT_R0.md), and the [binary inventory](docs/BINARY_INVENTORY_R0.md).

## The Waiting Room

[The Waiting Room](experiences/waiting-room/) is the current narrative prototype: a playable story that builds to a single offline HTML file.

## Interactive Journey

[Journey](experiences/journey/) contains the Three.js experience, launch choreography, effects, and standalone entry. Sophia is the source repository for the character and its animation experiences. The portfolio can point to an approved, versioned delivery as a viewing channel.

## Architecture

The intended boundaries are **private source assets**, **reusable animation/runtime logic**, **individual experiences**, and **approved distributable exports**. WebP/SVG presentations can run independently from WebGL; 3D scenes should load on demand, with accessible fallbacks.

See [Architecture](docs/ARCHITECTURE.md) for the scene clock contract, asset boundaries, and the procedure for a future portfolio PR.

## Privacy and release policy

- The repository is private, but any asset served to a browser is effectively obtainable by visitors.
- Do not automatically commit, mirror, or publish canonical GLBs, `.blend` projects, source textures, private references, or other binary inputs. Optimized derivatives are versioned only with the owner's approval and a manifest entry.
- Before reusing any asset already under `portfolio/public/`, verify its provenance, rights, hash, current publication status, and whether it is an approved derivative.
- R2/CDN publication and consumer integration require explicit approval for the **exact** export and revision.
- No automatic merge, deployment, production asset replacement, or changes to `portfolio/main`.

## Delivery candidates

[The Future Began in the Margins](docs/film/CONCEPT_PILOT.md) indexes the current
linear review master and its scene references.

[Delivery Optimization R1](docs/DELIVERY_OPTIMIZATION_R1.md) includes the private Methods preview, production notes and transfer budgets. It records the review required before a portfolio integration.

[Asset Intake R2](docs/ASSET_INTAKE_R2.md) lists the film deliveries, private review poster, reusable rocket and Saturn sources, and the Between Stars travel study.

## Local validation

Run the dependency-free clock and scene tests from the repository root.

```sh
node --test tests/*.test.mjs
```

The [reproduction steps](docs/ARCHITECTURE.md#reproduce-the-source-comparison) compare the module with the pinned portfolio implementation. The [audit](docs/MIGRATION_AUDIT_R0.md#acceptance-gates) records the results and remaining QA.

## Language policy

This repository, its documentation, commit messages, reviews, and Work handoffs are written in **English**. The Horologiarius portfolio is the only project in this workflow that may use Brazilian Portuguese for user-facing copy.
