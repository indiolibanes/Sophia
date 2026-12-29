# Sophia Architecture

`indiolibanes/sophia` owns character development and its reusable code. The Horologiarius portfolio can present approved deliveries as a viewing or transmission channel. Interactive animation implementations and their reviews belong in Sophia.

## R0 boundaries

| Layer | R0 contract |
| --- | --- |
| Core | [ActiveSceneClock](../packages/core/active-scene-clock.mjs) is a standalone ECMAScript module. It accepts timestamps and returns elapsed active seconds. |
| Host adapter | Journey owns its event listeners, viewport, reduced-motion behavior, pause controls, asset loading, accessibility, rendering and cleanup. A viewer host mounts an approved build independently. |
| Experience | The standalone [Journey](../experiences/journey/) owns the launch, camera, effects, audio adapter, and its Saturn scene. It shares the clock and Saturn sampler already in this repository. Lab, Methods, banner and Detective can use WebP or SVG on their own. |
| Experience | [The Waiting Room](../experiences/waiting-room/) is a self-contained story with its own delivery models and [asset manifest](../experiences/waiting-room/assets/manifest.json). It does not use the shared clock yet. |
| Assets | [Example manifest](../assets/manifests/example.json) records approval state independently of the runtime. Asset payloads and sources stay with their current custodians. |

A future Three.js adapter should receive a renderer or use the host's existing Three.js dependency, keeping one Three.js version per consumer bundle. It should preserve the existing lazy loading, fallback UI, accessibility, context-loss handling and reduced-motion behavior. WebP and SVG hosts can stay entirely outside that adapter. Add an experience folder or package only when actual shared code and a tested consumer justify it.

## Active scene clock

Import `ActiveSceneClock` from `packages/core/active-scene-clock.mjs`. Pass finite timestamps in milliseconds from one monotonic origin, such as `performance.now()` and the corresponding animation-frame time. Mutation timestamps should be nondecreasing. `read(now)` returns elapsed active time in seconds and leaves clock state intact.

| Operation | Behavior |
| --- | --- |
| `start(now)` | Start or replay from zero while preserving existing pause reasons. |
| `read(now)` | Before start or under any pause, return stored elapsed time. During playback, add time since the current anchor, with negative deltas clamped to zero. |
| `pause(reason, now)` | Record active elapsed time and register the reason. Repeating a reason leaves a single pause entry. |
| `resume(reason, now)` | Remove that reason and re-anchor without counting paused time. Other reasons continue to suspend playback. |
| `reset(now)` | Return to the stopped state at zero while preserving pause reasons. |

The portfolio QA hook currently writes `seconds` and `anchor` before pausing with reason `qa`. Those fields and the state transitions are retained for compatibility. Regular callers can use the public methods. The caller decides which reasons to clear on replay. The clock creates no timers, renderer, event handlers or requests.

## Asset manifest

Use `id` as a stable logical identifier and `revision` for the exact reviewed version. `source` records the provenance of that version once it is known. `format` describes the actual file format, and `sha256` holds the lowercase digest of its exact bytes once verified. Use `null` or `PENDING` for unresolved fields as shown in the sample. `distribution` records intended access. `license_status` and `qa_status` record independent checks. Keep `approved_for_publication` false until the owner explicitly approves the exact version for that distribution. Existing Git or deployed visibility alone does not establish approval.

For a GLB, qualify the file against its verified source, the Khronos validator and actual renderer inspection. Review joints, inverse bind matrices, weights, UVs, morphs, materials, clips and `Root_Motion` where applicable. For published derivatives, record both hashes, byte sizes and transformation history. Asset QA should record device, context-loss/recovery behavior, reduced motion, accessibility, mobile frame timing and the visual acceptance decision where relevant.

## Reproduce the source comparison

In the Sophia checkout, run this from the root with a separate portfolio checkout at `../portfolio` that contains the audited commit.

```sh
clock_source=$(mktemp)
git -C ../portfolio show 90ec1d678045ec5f4189ba5e3ffc9959f5163f87:src/scripts/sophia-launch-timeline.mjs > "$clock_source" &&
  node tests/verify-active-scene-clock.mjs "$clock_source"
result=$?
rm -f "$clock_source"
exit "$result"
```

The comparison verifies the original Git blob before it imports the source, then compares lifecycle, overlapping pauses, reset, replay and seek traces.

## Journey delivery

Build the standalone [Journey](../experiences/journey/) from an exact Sophia commit and stage the reviewed asset for that delivery. An owner-only Sites deployment can serve the build snapshot with commit provenance. A portfolio mirror should reference an approved hosted build or a pinned delivery with no separate animation source branch.

## Historical R0 portfolio adoption

1. After approval, pin the exact Sophia commit that contains the clock. For a first consumer PR, vendor the reviewed text module and record the Sophia commit, path and SHA-256 next to the vendored code or in its dependency notes. A future multi-module release can use a versioned package when there is a concrete need.
2. In the consumer PR, replace only the old clock class definition in `src/scripts/sophia-launch-timeline.mjs` with a re-export of the vendored module. Existing imports, R2 choreography, current R3/Saturn composition and the rocket URL can keep their contracts.
3. Run the source parity check and the portfolio's `npm run check:sophia`, `npm run check` and `npm run build`. Use a local WebGL browser to exercise start, user pause, background/foreground, context loss, QA seek, replay, reduced motion, failure fallback and accessible status. Review real mobile and desktop timing before adoption.

R0 implements only the clock, manifest sample and evidence record. See the [audit](MIGRATION_AUDIT_R0.md) for current provenance and QA status.
