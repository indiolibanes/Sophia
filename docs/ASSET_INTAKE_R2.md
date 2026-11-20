# Sophia asset intake R2

This review branch groups reusable sources, a private film poster, and delivery
metadata. Existing Methods R4 candidates are in
[assets/candidates/methods-r4](../assets/candidates/methods-r4/) and retain their
own [review report](DELIVERY_OPTIMIZATION_R1.md).

| Path | Contents |
| --- | --- |
| [tools/eclipse-runner](../tools/eclipse-runner/) | Original procedural rocket generator and reproducible Blender instructions |
| [experiments/saturn](../experiments/saturn/) | Dependency-free Saturn flyby sampler and provenance |
| [experiences/deep-space](../experiences/deep-space/) | Between Stars travel study adapted from the Horologium's MyCn 18 visual |
| [docs/film](film/) | Sound Edition media links, credits, and the next sequence |
| [assets/manifests](../assets/manifests/) | Film and poster hashes, dimensions, roles and approval states |
| [assets/candidates/film](../assets/candidates/film/) | A 640 × 360 private-review cockpit WebP poster derived from the Sound Edition |

## Shared sources

The [Lab R3 manifest at portfolio@90ec1d6](https://github.com/indiolibanes/portfolio/blob/90ec1d678045ec5f4189ba5e3ffc9959f5163f87/docs/characters/sophia-lab-r3/assets-manifest.json)
is the pinned inventory for that web experience. All 18 local WebP exports
matched the remote manifest's digests and byte sizes. The portfolio remains the
current consumer. An independent Sophia consumer can use this pin when it needs
specific media. The Methods R4 candidates, including the fallback, are already
tracked on the English documentation base.

The film master and mobile edition are available in the owner's review
downloads. The reusable generator rebuilds outputs locally. Canonical GLBs,
Blender masters, original references, and source textures have separate
custodians and require asset-specific review for distribution.

## Verification

- Node's test runner passed 10 tests across the clock, Saturn sampler, and new
  travel scene. The standalone Saturn sampler matched the original over 1,601
  sampled times.
- Blender 4.3.2 rebuilt the unmodified Eclipse Runner generator. Image and
  video formats, byte sizes, and hashes were checked against the film manifest.
- The travel scene rendered repeatably to Canvas at 960 × 540 and 360 × 270.
  Visual samples were inspected. In-browser interaction and device performance
  are pending. The available Chromium process could not open its local socket.
- The film and interactive study are private review candidates. Public
  publication statuses remain pending.
