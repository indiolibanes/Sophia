# Sophia Bootstrap and Safe Extraction R0

## Repository snapshot

| Repository | Ref | Starting commit | State and existing checks |
| --- | --- | --- | --- |
| `indiolibanes/sophia` | `docs/english-standard-20261119` | `0a97e96276450b30faea223fe3f5535ae3103cd3` | Private. English foundation in open draft #2. The tree had seven files, no source assets, runtime, package manager metadata or workflow. The head had zero Actions runs and zero check runs. |
| `indiolibanes/sophia` | `main` | `c6ed82dacff7865e2b626ffe06417122fb07b01d` | Default branch. The English branch is the base for R0. |
| `indiolibanes/portfolio` | `main` | `90ec1d678045ec5f4189ba5e3ffc9959f5163f87` | Public. Existing Portfolio build and Cloudflare Pages checks succeeded. The pinned build ran source regressions and the production build. |

The two pinned Git trees were read recursively without truncation. Imports and tests were inspected from those snapshots. The portfolio was accessed read-only. Its snapshot sets the scope of the R0 inventory. Open variant branches are relevant to ownership and migration order, with adoption deferred.

Portfolio Lab #312 and #317 are open drafts for separate 3D candidates. #318 merged the WebP integration and #321 merged the R3 turns. Methods #332, arcade #334 and Detective #335 are merged. #319 is an open Kitsune draft. Other open Sophia work at inspection included actor/garment #306/#307/#311, face #308–#310 and adornments #303–#305. A merge receipt establishes code history. Artistic acceptance requires its own evidence.

Repository evidence includes [Sophia #2](https://github.com/indiolibanes/sophia/pull/2), [portfolio main snapshot](https://github.com/indiolibanes/portfolio/commit/90ec1d678045ec5f4189ba5e3ffc9959f5163f87), [Portfolio build](https://github.com/indiolibanes/portfolio/actions/runs/44433066247), [Lab R2 #312](https://github.com/indiolibanes/portfolio/pull/312), [Lab WebP #318](https://github.com/indiolibanes/portfolio/pull/318) and [Lab R3 #321](https://github.com/indiolibanes/portfolio/pull/321).

## Origin, consumer and proposed module

Source paths below refer to the pinned portfolio tree unless marked otherwise. The [binary inventory](BINARY_INVENTORY_R0.md) records file-level exposure, format, bytes, digest evidence, rights and QA.

| Classification and origin | Current consumer or evidence | Proposed ownership |
| --- | --- | --- |
| **Reusable logic** `src/scripts/sophia-launch-timeline.mjs` | `ActiveSceneClock` is imported by `src/scripts/sophia-immersive-runtime.ts` and the launch/R3 tests. The same file also holds legacy R2 scene choreography. | Extract only the clock to `packages/core/active-scene-clock.mjs`. Keep R2 choreography in the portfolio. |
| **Astro composition and Three.js runtime** `src/pages/modo-imersivo.astro`, `sophia-immersive-runtime.ts`, `sophia-launch-director.ts` | `/modo-imersivo/` owns Start, status, model loading, renderer, OrbitControls, GLTFLoader, audio, and fallbacks. Runtime imports the shared `shorekeeper/render-loop.mjs`. Director uses `sophia-vertical-pad.ts`, `sophia-grip-ik.ts`, the R3 timeline and Saturn scene/flyby. `sophia-start-wipe.ts` and `sophia-launch-audio.ts` consume R3 helpers. | Keep route, input, rendering and audio lifecycle in the consumer. Consider an astronaut experience and a host-supplied Three.js adapter only as a future reviewed step. Keep Shorekeeper's runner in place. |
| **External variant and delivery** `functions/api/sophia/rocket.js`, `functions/api/sophia/status.js`, `public/_headers`, `public/_redirects` | Runtime uses `/api/sophia/rocket`; the handler supports conditional GET/HEAD and named storage resolution. The status route and API tests cover availability. Legacy immersive URL redirects to `/modo-imersivo`. | Portfolio infrastructure and CSP stay with the portfolio. The reusable core accepts timestamps and has no URL or storage dependency. |
| **Astro composition, WebP and optimized export** `src/components/SophiaLabWebP.astro`, `src/scripts/sophia-lab-webp-r3.js`, `public/assets/characters/sophia/lab/r3/` | `src/pages/index.astro` embeds the player in `#lab`, using the still PNG and the guide link to `/sophia/`. Script requests individual 256/384 px WebP phases and owns interruption policy. | Future Lab experience may own phase metadata or a WebP playback utility. The link, focus, layout and Astro lifecycle belong to the host. |
| **Astro composition, SVG and WebP** `src/components/MethodPresenter.astro`, `src/styles/method-scene.css`, `public/images/sophia/method-*` | Home Methods scene composes the SVG diagram with the R1 scene backdrop and the native WebP loop/poster pair. Reduced-motion and reduced-data media queries select the poster. | Future Methods experience may own approved scene metadata. Diagram and placement stay with the host. |
| **Astro composition and WebP** `SophiaCorridaWebP.astro`, `src/scripts/sophia-corrida-webp.js`, `src/styles/sophia-corrida-webp.css`, `public/assets/corrida/` | Home curiosities strip uses two fox images and six town layers. Script coordinates decorative motion, viewport, visibility, reduced motion and Save-Data. `/curiosidades/` retains a separate Sophia link. | Future 2D playback candidate after the common policy and ownership are reviewed. |
| **Astro composition and WebP** `ImmersiveBanner.astro`, `public/assets/immersive-banner/`, `DecorativeMotion.astro` | Home banner links to the immersive route and supplies a still and responsive WebP variants. Older rocket still/WebM remain tracked. | Keep link, layout and responsive delivery with the host. Qualify each derivative separately. |
| **SVG, WebP and reusable game logic** `SophiaDetective.astro`, `src/sophia-detective.ts`, `src/scripts/sophia-detective-runner.mjs` | `/404` mounts the Detective and its keyboard/touch runner. The script separates `newRun` and `stepRun` from DOM mounting. The arcade reaction is a separate WebP pair. `SophiaRoom2DTemp.astro`, `sophia-room2d-temp.js` and the lounge sprite/markup helpers power the 2D room. | Candidate later extraction of runner simulation. Keep focus behavior, SVG markup and accessibility announcements with the adapter. |
| **Astro composition and legacy experiments** `src/pages/sophia.astro`, `SophiaSigil.astro`, `SophiaAnimation.astro`, `SophiaCorrida.astro`, `SophiaLounge.astro`, `sophia-404-stage.js`, `sophia-404-renderer.js`, `public/experimental/sophia-scene.js` | `/sophia/` is the existing character page and uses the sigil. The older Lab/running/404 compositions, Alpha/7B renderer paths and two public GLBs remain tracked. The current 404 template uses 2D render paths. Some legacy GLBs still feed CI. | Preserve the legacy files. Audit exposure and runtime reachability before considering a replacement or removal. |
| **Canonical source and variants** Lab v1.2.1 GLB/Blender scene, original Fox, Mixamo variants, Dress, Kitsune, eyelid masters | Core source bytes absent from the Sophia Git snapshot. Some variant information is recorded in the historical docs and portfolio PRs. | Keep custody and approval at the asset level. Add only verified manifest metadata in R0. |
| **Tests and QA scripts** `tests/sophia-*.test.mjs`, `method-presenter-r1.test.mjs`, `immersive-banner.test.mjs`, `scripts/check-sophia-7b.mjs`, `scripts/test-sophia-morph-runtime.mjs`, `scripts/qa-sophia-*.mjs` | Portfolio `check:sophia` covers 7B, Alpha morph playback, launch, API, R3, audio and Saturn. Other suites cover Lab, Methods, banner and 404. The model QA scripts inspect rig/geometry; the test suite contains fixture and source assertions. | Clock unit/parity tests live with the extraction. Keep route, browser, model and API QA with the consumer until they have a separate verified scope. |

The portfolio declares Astro `^7.3.1`, Three.js `^0.186.1`, `@types/three` `^0.186.0` and Sharp `^0.35.4`. Its Node engine is `>=22.12.0`. This extraction uses standard ECMAScript at runtime and Node built-ins for testing. There is no React, Three.js, Astro, bundler or npm dependency in the extracted module.

## Historical claims versus current code

- **Lab R3.** The integration notes describe 18 WebPs and one visible PNG. The pinned tree matches; the working manifest also lists 17 additional PNG renders that are outside the published directory. CI verified every WebP digest and this audit verified the published still. The script drives distinct 875 ms left-to-right and right-to-left turn files inside a 16.11 s cycle. It translates the element on X and queues Notice at the cycle boundary. Visibility, viewport, reduced motion, Save-Data and fetch/decode errors return to the static PNG. Those facts support the integration contract. Volumetric source rendering and continuity claims come from the historical notes and manifest, with real visual/mobile acceptance pending.
- **Immersive launchpad R2.** The historical report documents horizontal cradle, 5.80 s docking, 6.10 s release, and a local 47-clip CPU-tested reference. The current runtime uses R3 vertical staging, grip/orbit and pitch to the left, followed by a later Saturn segment. R3 starts countdown at 2.10 s, releases at 7.10 s and reaches its flight phase at 11.20 s. The active clock is the R2 logic still imported by the current runtime. The runtime uses a credentialless GET through the API. The historical HEAD-plus-GET loading description should not be read as a promise that the current browser makes a standalone HEAD request. The endpoint still handles HEAD.
- **Legacy 404.** Archived notes describe Alpha and 7B E1 as 3D sources. Their paths still exist under `public/experimental/` and in the retained loader, while the current 404 page imports the Detective and 2D room and uses the arcade WebP. Recorded Git exposure is independent of current route usage.

Sources include the [R2 report](https://github.com/indiolibanes/portfolio/blob/90ec1d678045ec5f4189ba5e3ffc9959f5163f87/docs/characters/sophia-immersive-r2-launchpad.md), [R3 notes](https://github.com/indiolibanes/portfolio/blob/90ec1d678045ec5f4189ba5e3ffc9959f5163f87/docs/sophia/immersive-r3-technical-notes.md) and [current immersive runtime](https://github.com/indiolibanes/portfolio/blob/90ec1d678045ec5f4189ba5e3ffc9959f5163f87/src/scripts/sophia-immersive-runtime.ts).

## Extraction provenance and verification

The source is `src/scripts/sophia-launch-timeline.mjs` in the pinned portfolio commit, Git blob `344426f7c58a00e05e2360b2ce67cf7d0d9c3152`, SHA-256 `757901cbf03c3b4e4af1254d9d53b2d8323d5b4ae57e18590880b7bcd5379c17`. History attributes its introduction in PR #296 to the same owner account as Sophia. The owner's migration request covers internal transfer of this timing class to private Sophia. The extraction includes no third-party imports or art assets. Sophia's existing code license is MIT. Portfolio main has no root LICENSE file, and asset licensing and external redistributions require independent verification. [Source introduction](https://github.com/indiolibanes/portfolio/commit/b9c4d02bd800b905bd728d2769008d5ad9faacd7)

Changed files are `README.md`, `docs/ARCHITECTURE.md`, `docs/INVENTORY.md`, this report, `docs/BINARY_INVENTORY_R0.md`, `assets/manifests/example.json`, `packages/core/active-scene-clock.mjs`, `tests/active-scene-clock.test.mjs` and `tests/verify-active-scene-clock.mjs`. The exact delivered head is the draft PR's head commit.

Local validation used Node v24.22.3 and text snapshots of the pinned files in scratch. The equivalent consumer trial replaced the class definition with a re-export of the extracted module in a second scratch snapshot.

| Command | Result |
| --- | --- |
| `node --test tests/active-scene-clock.test.mjs` | 5 passed. Units, overlapping pauses, replay, reset and QA seek. |
| `node tests/verify-active-scene-clock.mjs <pinned-timeline-file>` | 4 traces and 41 steps matched return values and runtime-visible state. The script verified the exact source Git blob before importing it. |
| `node --test tests/sophia-launch-timeline.test.mjs tests/sophia-immersive-r3.test.mjs tests/sophia-saturn-flyby.test.mjs` | 14 passed against the pinned source and 14 passed with the scratch re-export. |
| `git hash-object <pinned-timeline-file>` and `sha256sum <pinned-timeline-file>` | Matched the provenance values above. |

## Acceptance gates

| Gate | Status | Evidence |
| --- | --- | --- |
| A — Change scope | **PASS** | R0 adds text files only, confined to the private Sophia draft branch. Portfolio access was read-only. No private asset transfer, credential, public release, Cloudflare change or deployment action was part of R0. |
| B — Correctness | **PASS** | Five unit tests, four equivalence traces against the pinned source and the two runs of 14 source regressions above. |
| C — Visual/browser | **NOT APPLICABLE** | The extracted clock has no browser or renderer dependency. Visual acceptance and physical device QA for existing assets and any future integration are **PENDING**. |
| D — Reporting | **PASS** | Source commits, inventory, rights and evidence limits, tests, and adoption steps are recorded. Independently unavailable binary data is labeled in the ledger. |

A separate consumer PR may pin the clock after review. Follow [the adoption procedure](ARCHITECTURE.md#portfolio-adoption) and run the portfolio checks and browser scenarios there. Resolve asset custody, rights and visual review before proposing any binary redistribution.
