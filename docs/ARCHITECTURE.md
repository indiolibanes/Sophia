# Sophia Architecture

`indiolibanes/sophia` owns character development and its reusable code. The portfolio may link to approved, pinned deliveries.

## Experiences

Each folder in `experiences/` owns its rendering, input, audio, accessibility, asset loading and cleanup.

- [The Waiting Room](../experiences/waiting-room/) builds to one HTML file, with its delivery models and [asset manifest](../experiences/waiting-room/assets/manifest.json).
- [Journey](../experiences/journey/) is served over HTTP and uses the shared clock and the Saturn sampler.

Add a shared package only when two experiences actually use the same code.

## Active scene clock

`packages/core/active-scene-clock.mjs` accepts timestamps in milliseconds from one monotonic origin and returns elapsed active seconds. It creates no timers, renderer, event handlers or requests.

| Operation | Behavior |
| --- | --- |
| `start(now)` | Start or replay from zero, keeping existing pause reasons. |
| `read(now)` | Return elapsed active time. |
| `pause(reason, now)` | Record elapsed time and register the reason. |
| `resume(reason, now)` | Remove that reason. Other reasons still suspend playback. |
| `reset(now)` | Return to the stopped state at zero, keeping pause reasons. |

## Asset manifest

[`example.json`](../assets/manifests/example.json) is the template. `id` is a stable name, `revision` the exact reviewed version, `source` its provenance and `sha256` the digest of its bytes. License, QA and publication approval are recorded separately. `approved_for_publication` stays false until the owner approves that exact version.
