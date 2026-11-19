# Work Handoff — Sophia Bootstrap and Safe Extraction R0

## Mission and project context

Repositories:

- **Source of truth:** `indiolibanes/sophia` — private character development repository.
- **Existing consumer:** `indiolibanes/portfolio` — public Astro 7 + Three.js portfolio.

Build a reusable, independently versioned Sophia project without breaking the Horologiarius. This handoff combines earlier owner-approved requirements with limited read-only checks. **Do not assume access to attachments from other conversations, and never reconstruct binary assets from remembered descriptions.**

Read `README.md`, `docs/IDENTITY.md`, `docs/ARCHITECTURE.md`, and `docs/INVENTORY.md` first. Check live repository state: branches, HEADs, current PRs, and CI may have changed since this document was written.

## Non-negotiable constraints

1. Work in a new isolated Sophia branch and submit a **draft PR**. Do not merge automatically or modify `portfolio/main`.
2. No Cloudflare Pages/R2 setup, production deployment, or public URL is needed for R0.
3. Do not upload, copy, or expose canonical/private GLBs, `.blend` files, source textures, reference images, backups, caches, or credentials. Confirm provenance and obtain explicit artifact-specific permission before any distribution.
4. Preserve canonical meshes, joint names, inverse bind matrices, UVs, skin weights, morphs, materials, animation clips, and `Root_Motion`. Do not silently replace a rig or canonical source file.
5. Never substitute CSS mirroring for true 3D turnarounds. Do not label visual QA as PASS if actual WebGL rendering and inspection did not occur.
6. Do not alter Cloudflare secrets, Access settings, Hsin/Shorekeeper resources, the `/api/sophia/rocket` endpoint, or the live `/sophia/` page. Preserve earlier approved behavior and legacy files.
7. **Use English for all Sophia repository code comments, documentation, commit messages, PRs, and handoffs.** Brazilian Portuguese may be used for the portfolio's public-facing copy only.

## Phase A — Verified preflight

- Inspect both repositories and record the exact starting commit for each.
- Inventory current Sophia-related imports, URLs, components, scripts, tests, binary resources, and dependencies. Build an `origin → consumer → proposed module` map.
- Classify each item as canonical source, variant, optimized public export, WebP, reusable logic, Astro-specific composition, test, or obsolete experiment. Do not delete anything in R0.
- For each available binary, record verified path, SHA-256, bytes, format, ownership/rights, version, and observed QA. If inaccessible, say **UNAVAILABLE** rather than guessing.
- Audit exposure and provenance of existing GLBs under `portfolio/public/experimental`; report only, with no deletion or re-publication.
- Review original Lab R3 manifest/integration notes and the immersive launchpad R2 report, then reconcile their claims with the current implementation.

## Phase B — Design the minimum reusable layer

- Define a small framework-agnostic contract for animation timing, expression control, asset metadata, or another clearly shared concern.
- Distinguish reusable Three.js logic from Astro templates and WebP/SVG-only experiences.
- Avoid duplicate Three.js bundles, unnecessary dependencies, speculative packages, or empty directories.
- Preserve lazy loading, fallback behavior, accessibility, reduced motion, data saving, visibility handling, and deterministic timing.
- Select **one** low-risk extraction with an identifiable current consumer and meaningful tests. If rights, binary access, or code ownership block it, stop at a documented design.

## Phase C — Minimal implementation (only if safe)

- Implement the selected utility in the Sophia branch with unit tests and a reproduction/equivalence check against the original portfolio logic.
- Do **not** modify the portfolio in this PR. Explain how the portfolio could later consume a pinned version through a separate reviewed PR.
- Add a sample manifest contract with `id`, `revision`, `sha256`, `source`, `format`, `distribution`, `license_status`, `qa_status`, and `approved_for_publication`. Use `null`/`PENDING` where values cannot be verified; never invent a digest.
- Do not claim 3D/visual/mobile validation from CPU-only or DOM-only tests.

## Acceptance gates

- **A — Change scope:** No private binary, credential, accidental public asset, or production mutation.
- **B — Correctness:** Reproducible tests, comparison with source behavior, invariants, and edge cases.
- **C — Visual/browser (if relevant):** Real WebGL browser, mobile/desktop, fallback, context loss, reduced motion, accessibility, and measured performance. Otherwise mark NOT APPLICABLE.
- **D — Reporting:** Every gate explicitly PASS, FAIL, PENDING, or NOT APPLICABLE, with evidence.

## Deliverable

One **draft PR** in `indiolibanes/sophia`, without merge. Include the verified inventory, refined architecture, a minimal tested extraction **if feasible**, and integration guidance for a later portfolio PR. Report exact HEAD, affected files, commands and results, provenance, unresolved rights/asset questions, artistic QA limitations, and next steps.

**Do not create a portfolio PR, trigger Pages, publish R2 assets, or deploy production without a separate explicit request.**
