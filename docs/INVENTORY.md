# Initial Asset and Code Inventory

Prepared November 19, 2026 from earlier project decisions and **read-only inspection of `indiolibanes/portfolio/main`**. A listed path is an observed source or reference, **not** a file copied into this repository or an approved release.

For verified commits, current consumers, and digest evidence, use the [R0 migration audit](MIGRATION_AUDIT_R0.md) and the [R0 binary inventory](BINARY_INVENTORY_R0.md). The entries below preserve the foundation handoff.

## Text and code verified in the portfolio

| Portfolio path | Known purpose | Migration status |
| --- | --- | --- |
| `src/components/SophiaLabWebP.astro` | Lab WebP player; private GLB is not loaded by this component | External reference |
| `src/components/MethodPresenter.astro` | Methods WebP scene and SVG projection | External reference |
| `src/components/SophiaDetective.astro` | Detective cameo and runner game | External reference |
| `src/components/SophiaCorridaWebP.astro` | Running animation in WebP | External reference |
| `src/components/SophiaAnimation.astro` | Legacy integration | External reference |
| `src/pages/sophia.astro` | Existing Sophia page | Preserve; do not overwrite |
| `docs/characters/sophia-lab-r3/assets-manifest.json` | Lab R3 asset metadata | External reference |
| `docs/characters/sophia-lab-r3/WEBP_PUBLIC_INTEGRATION.md` | Lab R3 WebP contract | External reference |
| `docs/characters/sophia-immersive-r2-launchpad.md` | Rocket/launchpad R2 QA and history | External reference |
| `tests/sophia-lab-webp-r3-standalone.test.mjs` | Lab R3 tests | External reference |
| `tests/method-presenter-r1.test.mjs` | Methods tests | External reference |
| `tests/sophia-launch-timeline.test.mjs` and related tests | Launch timeline | External reference |
| `scripts/qa-sophia-launch-model.mjs` | Launch model CPU/rig inspection | External reference |

The portfolio declares `npm run check:sophia`, `npm run check`, and `npm run build`. These commands are **not available** in the new Sophia repository until relevant code and dependencies have been migrated.

## Binary files observed in the public portfolio repository

- `public/experimental/sophia-7b-e1-latest.glb` — 17,054,692 bytes in the GitHub listing.
- `public/experimental/sophia-alpha.glb` — 20,795,692 bytes in the GitHub listing.

**Exposure review required:** these paths belong to a public repository. Determine origin, rights, hashes, and whether public distribution was authorized. Do not assume the first file is byte-for-byte identical to the original canonical GLB merely because their sizes match. **Do not copy or delete either file as part of this documentation change.**

## Historical references not verified as accessible bytes here

- Original Tripo Sophia: previously reported SHA-256 `b0f2c2e9106768b74b0582a703cf5b1c4d4ac2aac57b461ddc22f5696791c53a`; 17,054,692 bytes. Verify the original before marking it canonical.
- Sophia v1.4/v1.4.1 Mixamo variants; v1.5 was a planned milestone. A dressed variant was reported to contain 47 clips; identify and validate each actual file.
- `Sophia_Dress_v1.0.glb`, original reference WebPs, back views, Kitsune Sentinel P4_3, and the R5.x eyelid packages.
- Astronaut/rocket assembly: historical R2 report noted 46,787,612 bytes and 47 clips, with **visual QA still pending** despite structural/CPU checks.
- `Sophia_Lab_v1.2.1.glb`, referenced by the R3 laboratory handoff. Do not place the private source in Git or a public directory without provenance and explicit authorization.
- Private Blendstra/Blender projects, textures, and historical chat attachments. **Conversation memory is not a recoverable copy of the binary data.**

## Suggested extraction sequence

1. Map consumers, imports, asset URLs, and hashes without moving binaries.
2. Establish the correct canonical source GLB for each character line.
3. Extract one small tested runtime utility with no Astro dependency.
4. Validate versioned Lab/Methods WebP delivery through a manifest.
5. Migrate more complex 3D experiences only after the first extraction passes review.

Each migration must record `portfolio@commit`, source path/hash, destination, tests, and explicit approval status.
