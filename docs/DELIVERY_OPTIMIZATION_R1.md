# Sophia Delivery Optimization R1

This branch stages lightweight derivatives and reusable material for private review. Source control determines where Sophia is maintained. Network cost depends on which assets a page actually requests, their sizes, and when it downloads and decodes them.

## Imported material

| Material | Imported into Sophia | Provenance and scope |
| --- | --- | --- |
| Methods R4 | [Three transparent media candidates and a poster](../assets/manifests/methods-r4-candidates.json) | Encoded from `Sophia_Metodo_R4_Cena_Transparente.webp`, a 2,285,028-byte Library render with a blank projection face. That render includes Sophia, pointer, frame, and projector. It is a full scene layer. The alternate render with baked diagram text was used for comparison. |
| Kitsune Sentinel P4.6 VFX | [Shader experiment](../experiments/kitsune-p46/SophiaTransformVFX.mjs) | Original Library module SHA-256 `91becb2bdedff5cd2a767d9864dbae4724adb7bd5f487d03ed0ab8b6cd35b9ce`. Only the diagnostic text was translated. It accepts the host's Three.js object and expects `controller.getVFXAnchors()`, `controller.getEnergy().tail`, compatible material roles and P4.6 mesh attributes. It is archived as a historical effect, has no active consumer import, and its warm plasma effect remains subject to the current blue Kitsune direction. Syntax passed. Shader compilation and the matching rig were outside this review. |
| Astronaut | [A Line to Saturn](ASTRONAUT_SATURN_STORYBOARD.md) | English adaptation of the Library storyboard `Roteiro_Sophia_Um_Risco_ate_Saturno.md`, SHA-256 `8f99e09cb5d99d549af8ace510ec584941f29f238301b87d89ab5d71ccf4fda9`. Editorial source for a future animation or short film. |

Private GLBs, Blender masters, mixed-content archives, raw art references, and heavy offline HTML and video stay with their current custodians. The candidate manifest records publication approval as false. The current portfolio destinations remain under the portfolio's control.

## Methods candidate and reproducibility

| File | Dimensions | Bytes | Reduction from the 2,285,028-byte scene source |
| --- | --- | ---: | ---: |
| `methods-poster.webp` | 480 × 345 | 20,878 | Single still |
| `methods-loop-320.webm` | 320 × 230 | 286,966 | 87.4% |
| `methods-loop-480.webm` | 480 × 345 | 505,039 | 77.9% |
| `methods-loop-320.webp` | 320 × 230 | 835,660 | 63.4% |

The loops retain 120 frames and 20 seconds. The WebP preserves individual source frame durations. The WebM candidates are constant 6 fps, silent, VP9, and include alpha. FFprobe and independent libvpx decoding verified stream structure, duration, all frames, and transparent and opaque pixel levels. Pillow checked the WebP and poster. Against each source frame resized to the same dimensions, measured visible-region PSNR over two composite backgrounds was 33.89 dB and 33.93 dB for the WebMs and 32.72 dB for the fallback WebP. Mean visible-region alpha error was below 0.6 on a 0–255 scale for all loops. A CPU contact sheet sampled the 480 px WebM against the source. Browser playback and physical-device QA are pending because the available Chromium process could not start in this environment.

Use [the preview](../experiences/methods/preview.html) from a local server at the repo root. It starts with the still, selects a WebM width at play time, offers an explicit WebP check, and returns to the still for hidden tabs, blocked playback, reduced motion and data saving. A simulated DOM test passed these control paths. For the reproducible media recipe, use Python 3.11+ with Pillow 13.0.0/libwebp 1.6.0 and FFmpeg 7.1.5 with libvpx-vp9. Container metadata can vary across builds. The manifest hashes apply to the committed artifact bytes.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/experiences/methods/preview.html`. To recreate the candidates from the source render, use an output directory outside the repository and compare format, timing and alpha before replacing a pinned version.

```sh
python3 scripts/encode-methods-r4.py /path/to/Sophia_Metodo_R4_Cena_Transparente.webp /tmp/sophia-methods-r4
```

## Portfolio delivery order

The baseline below is from `indiolibanes/portfolio@90ec1d678045ec5f4189ba5e3ffc9959f5163f87`. These are Git or historical reference bytes, with no live transfer or timing claim. Keep WebP posters, existing route fallbacks, and active animated derivatives until each consumer is switched to an exact reviewed replacement.

| Priority | Current consumer and cost | Proposed change and verification |
| --- | --- | --- |
| 1 | Home immersive banner. A 25,630-byte poster, then one of 1,242,690 / 2,801,590 / 4,368,278 animated WebPs near the viewport when policy allows. | Keep the poster on initial load. Prepare a lower-resolution play-on-request preview once the exact banner source is available. Compare transparent WebM and WebP on target browsers. A poster-only visit would avoid the selected animation transfer. Keep the existing immersive link and keyboard access. |
| 2 | Methods. The current actor overlay is 1,250,634 bytes. Its reduced-motion poster is 12,318 bytes. A separate static frame and SVG diagram compose the scene. | Keep the current poster for the existing composition. In a draft consumer integration, align the new full-scene layer with the SVG projection and labels. Verify the pointer, projected face, pose sequence and palette. Where alpha playback passes, use one width of the WebM. Offer a reviewed WebP for other browsers. Keep the poster for reduced-motion, Save-Data, load failures and paused cases. The 286,966/505,039 byte candidates can lower the active-transfer ceiling after composition QA. |
| 3 | Lab. Eight default animated phases plus on-demand Notice, with 3,793,914 bytes for all nine at 256 px and 5,194,554 bytes at 384 px, plus a 155,749-byte still. It lazy-loads phases. | Retain the two actual turnaround sequences, one-phase loading and the fallback. First evaluate a smaller still at the same alpha quality, then consider recompressing the two walk phases. Test both transitions across the turns, Notice, cold cache, visibility and network failure. |
| 4 | `/modo-imersivo/`. The historical rocket reference is 46,787,612 bytes. The current runtime initializes WebGL and starts loading on route entry. | Keep the intro immediately usable. In separate work, request the renderer and model at Start or another reviewed intent signal, especially under Save-Data. Evaluate GPU-friendly texture and mesh compression against rig, morphs, materials, and timeline playback. No expected saving is assigned to an unmeasured compression candidate. |
| 5 | Curiosities runner and 404 reaction. The running fox is 157,382 bytes plus 56,998 bytes of town layers. The 404 reaction animation is 300,816 bytes. | Keep their WebP paths for now. Confirm idle and failure fallbacks, and optimize these only if device traces identify recurring decode or transfer cost. |

The current Methods scene mounts a separate actor overlay. The R4 candidate contains the stage, so a URL swap alone would duplicate stage rendering and can cover the diagram. Review layer alignment and text before substituting files. Likewise, VP9 decoding alone does not establish WebM alpha rendering. Inspect the transparent edges over the actual light and dark themes before changing selection on a browser.

## Consumer checks and cleanup

For each later portfolio PR, compare cold and warm page loads at the same viewport, network settings and browser cache state. Record requests and bytes before and after visibility and play, LCP, and sampled decode or frame pacing on a physical Android device. Test reduced motion, Save-Data, background tabs, keyboard interaction, loading errors and Safari/iOS transparency. Verify that a single animation derivative is fetched per scene under normal playback. Keep pinned WebPs and previous URLs until the new consumer has been verified, then remove only files shown to have no remaining route, stylesheet, script, feed, service worker or build consumer. Use a content-versioned URL for the replacement to preserve rollback.

Scope and payload validation pass in this private branch. Portfolio integration, artistic approval and the device/browser matrix are pending.

Baseline references include the [portfolio consumer snapshot](https://github.com/indiolibanes/portfolio/commit/90ec1d678045ec5f4189ba5e3ffc9959f5163f87), [R0 binary ledger](BINARY_INVENTORY_R0.md), and [R0 migration audit](MIGRATION_AUDIT_R0.md).
