# Sophia — Character Identity and Art Direction

This file records the owner's creative decisions. It does **not** certify that any particular mesh, rig, animation, or render already passes inspection.

## Canonical appearance

- A small anthropomorphic fox with ivory fur and a short muzzle.
- Large ivory ears with navy-blue tips.
- Amber-gold eyes and a golden star on her forehead.
- Navy-blue paws.
- **One** large navy-and-ivory tail with golden constellations and stars.
- A warm, curious, expressive personality. Preserve the approved silhouette, proportions, smile, and accessories for each variant.

## Variants

### Original Sophia Fox

The character foundation. Preserve rig/skin compatibility, UVs, materials, textures, joint names, inverse bind matrices, morph targets, and animation clips. Treat the source GLB as immutable evidence; outfits, effects, and transformations should be separate, reversible derivatives where feasible.

### Sophia Anime / Dress

Premium anime-inspired cel shading, coordinated dress, skirt, stockings, shoes, ornaments, and star/halo as supported by approved references. A halo selected for the **2D artwork must not be assumed present on the 3D model**: its removal was explicitly requested. Validate the back view and accessory proportions against the actual reference images. This is a separate visual line, not merely a material swap on the Fox mesh.

### Kitsune Sentinel

**Normal state:** navy-and-ivory palette, predominantly navy tail, gold eyes and stars, enlarged luminous blue under-eye markings, and a more horizontal tail. Avoid excessive forward-facing emission around the face and neck.

**Transformed state:** invert the palette so the raised tail becomes incandescent gold-orange; make the eyes intensely blue with a transition toward scarlet. Use continuous plasma-like flames and a silhouette-hugging surrounding aura, rather than a flat overlay or kitchen-fire effect. Preserve active facial morphs and readable features. Directional visual references are a style target, not a requirement to reproduce third-party effects or assets.

### Astronaut / Rocket

Keep Sophia's canonical shape and usable rig. In the launch narrative, she runs toward the rocket, grabs on, settles into the flight pose, and celebrates the adventure. The specified framing has the rocket traveling left, with an animated wave-like light trail. Evaluate character-to-rocket proportions and the atmospheric ascent visually, including the distant Earth in the final moments.

### Methods, Scientist, and Detective

- **Methods:** elegant academic outfit and projector; Sophia stretches to point at distant diagram nodes, loses her balance, falls, stands back up smiling, and continues.
- **Scientist:** laboratory presentation with consistent character identity and separately versioned visual resources.
- **Detective:** error-page cameo and optional secret obstacle runner with jump/duck controls and accessible UI.

## Motion and expression requirements

1. Walking and running require proper foot contact, weight transfer, and grounded support; avoid heel-only locomotion.
2. Both laboratory turnarounds require **genuine volumetric 3D rotation**, anticipation, secondary ear/tail motion, and continuous transitions into walking. **Never replace a 3D turn with CSS mirroring.**
3. Validate dancing, pirouettes, punches, arm gestures, idle cycles, and facial expressions against actual clips or compatible reconstructed motion.
4. Eyelids must close without intersecting eyeballs, leaking the iris, flattening unnaturally, or creating sharp seams. Historical blink measurements are not proof of a successful shape.
5. Preserve previously approved source motions while fixing local defects; do not collapse incompatible character lines into one rig without evidence.

## Coordinate conventions

Some historical specifications assume `Y up`, `+Z` forward, and `+X` to Sophia's left. **Verify the coordinate system and root transforms of each actual GLB** before applying these conventions. A file's verified hash and structure take precedence over legacy version labels.
