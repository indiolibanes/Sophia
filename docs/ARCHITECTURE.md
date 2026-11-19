# Architecture — Sophia as an Independent Project

## Ownership boundary

`indiolibanes/sophia` owns the character's source of truth, compatible animation logic, experiments, and approved exports. `indiolibanes/portfolio` consumes pinned versions and remains the public showcase. Do not move routes, Cloudflare configuration, or deployed assets during the foundation phase.

## Target structure (proposed, not yet created)

```text
packages/
  core/                 # Rig contracts, animation mixers, expression controllers
  adapters/             # Optional Astro/Three.js integration boundaries
experiences/
  laboratory/           # Motion, morph, and visual QA
  methods/              # Presentation and projection
  astronaut/            # Launchpad, rocket, and flight
  kitsune/              # Normal/transformed states
  detective/            # Interactive runner and error-page cameo
assets/
  manifests/            # Source hashes, versions, rights, release metadata
docs/                   # Decisions, inventories, contracts, QA results
tests/                  # Unit, integration, model, and browser checks
```

Create a package or folder only when it has real contents, a consumer, and suitable tests. Avoid scaffolding unimplemented features.

## Asset and code boundaries

| Category | Examples | Policy |
| --- | --- | --- |
| Private source | Canonical GLB, `.blend`, editable textures | No automatic public upload or insertion under `public/` |
| Reusable code | Mixer, controller, animation timeline | Versioned and tested independently from Astro routes |
| Experiences | Methods, Lab, rocket, Kitsune, Detective | Compose shared logic; keep scene ownership explicit |
| Approved export | Optimized WebP, poster, distributable GLB | Publish only by explicit version-specific approval |

A browser can retrieve assets that it loads. Neither `noindex`, a preview URL, nor a private Git repository makes publicly delivered assets confidential.

## Integration contract

- Pin every consumed release to a tag/commit or manifest containing verified SHA-256 values; never silently consume `latest`.
- Keep WebP/SVG presentations independent of Three.js where possible. The existing Lab R3 WebP integration is a concrete example.
- Load WebGL resources on demand and provide static fallbacks; avoid bundling multiple Three.js copies.
- Handle page visibility, pause/resume, reduced motion, save-data, WebGL context loss, and accessibility explicitly.
- Do not blindly copy whole Astro components into a supposedly framework-independent package. Extract reusable logic first.
- Sophia releases do **not** automatically change the portfolio. Consumer adoption requires its own reviewed PR and artistic sign-off.
- Preserve the existing `/api/sophia/rocket` contract until a separate approved migration. Do not copy Cloudflare secrets or modify Hsin/Shorekeeper Access settings.
- **Cloudflare Pages and R2 are not required for the initial audit, documentation, or local extraction.**

## Quality and release gates

1. Identify the exact source artifact, owner, permitted use, and provenance.
2. Record input/output SHA-256 hashes, file size, version, and transformation history.
3. Run the glTF/Khronos validator; inspect geometry, materials, UVs, joints, animation clips, morphs, and root motion where applicable.
4. Perform real visual inspection at representative frames and viewing angles, checking eyelids, collisions, silhouette, and continuity.
5. Test a real WebGL browser, context loss, reduced motion, accessibility, and mobile performance. CPU-only checks cannot certify visual quality.
6. Receive explicit approval before public distribution. Mark any unperformed gate **PENDING**, never PASS by inference.
