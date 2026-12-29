# The Waiting Room — follow-up QA

## Editorial decision

The main story ends at Saturn. Orbit reading and zero-gravity recreation remain accessible through "Scenes" as optional vignettes; neither is deleted. Preserve the dark, restrained atmosphere of the original film and launch. Do not use song lyrics in dialogue. The owner approved the memory-bird symbolism: the other birds recede, one remains, then the same object reappears aboard the ship and turns toward the porthole before Saturn. The cutaway is deliberately restrained and preserves the exterior launch and ending.

## Eyelid investigation

The current `face()` function remaps `Blink_Both` from 0.2–0.8 to 0–1 and attenuates the other expressions. `pose()` also supplies a short periodic blink. These are possible contributors, not proof of the visual root cause.

### Local model inspection (2026-12-29)

The canonical mascot was found locally under a different filename; its SHA-256 matched the manifest. `node tools/inspect-blink.mjs <canonical.glb>` passed with that exact source. The isolated `Blink_Both` target changes all 8,174 eye vertices and 4,392 lid vertices, with maximum position offsets of 0.04109 and 0.05405 model units respectively. At weight 1, 33 eye triangles have geometric normals opposing their rest normals; the highest nondegenerate triangle area ratio is 11.21. The lid mesh has 8,160 degenerate triangles at the neutral weight and 180 at each sampled nonzero weight. These measurements flag strong model-side deformation, but may partly reflect intentional morph topology; they do not prove visible inversion, collision, or an artistic defect. A local isolated WebGL render was attempted and blocked by a Chrome GPU process failure. Visual inspection remains pending; no canonical model was modified.

Run `npm ci && npm run build`, then `python tests/eyelid_frames.py` with Playwright Chromium installed. The script pauses the timeline and captures the authored blink, distress, blackout and wake intervals at 60 samples per second; it writes only to ignored `dist/`. Inspect all frames in order, at full resolution, especially the intermediate lids.

For the model-side isolation, use the exact canonical mascot listed in `assets/manifest.json` outside Git (verify SHA-256 first). In a local model editor, isolate the blink target at weights 0, .1, .2, …, 1, with every other morph target at zero. Then repeat with Thoughtful/Sad/Surprised/Curious. Check upper/lower lid continuity, eye penetration, symmetry and normals. Compare the canonical model with its delivery derivative and the authored runtime frames. Repeat for the suit rig if the defect occurs there. If the isolated blink deforms the mesh, fix the target in the canonical source rather than adding a runtime masking workaround. Re-export and compare visually before requesting approval for any optimized derivative. Never commit canonical GLBs.

## Physical-device release gate (not run)

Record the exact build SHA, device, OS, browser, orientation, screen recording and outcome. Desktop emulation is not a substitute.

| Check | Acceptance |
| --- | --- |
| Fainting and blackout | No abrupt pose jump, clipping or unintended flashes; dissolve and waking remain coherent. |
| Transitions | Room → void → blocks → boarding → cabin → launch → Saturn; no black screen or stranded control. |
| Countdown | 5, 4, 3, 2, 1, 0 in order, once each, with visible digits and synchronized calls. |
| Sound | Check room tone, memory cues, voice, engine, mute/resume and audible distortion on device speakers; compare launch against the original without adding music. |
| Vertical framing | Character, origami, pad, rocket, countdown and Saturn visible at their intended moments; no control/caption overlap. |
| Ending | Saturn ends the main route; "Scenes" separately opens both film vignettes. |

Test on actual Android Chrome and iOS Safari if available. Record untested devices explicitly.
