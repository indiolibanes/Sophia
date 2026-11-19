# R0 Binary Inventory

Snapshot of `indiolibanes/portfolio@90ec1d678045ec5f4189ba5e3ffc9959f5163f87`. Source paths are relative to that tree. Git supplied byte counts. **read** means the public derivative was available as bytes from the pinned blob, its header was checked, and SHA-256 was computed. **CI / manifest** means the existing build at that exact commit ran the manifest hash check successfully. **UNAVAILABLE** means a field could not be verified from the available evidence. No binary was added to Sophia. The rights and QA statements beneath each heading apply to every file in that group.

## Public experimental GLB exposure

The two Git blobs below are publicly visible in the portfolio repository and sit under Astro's static `public/` tree. Their URL paths are listed for exposure review. R0 did not request a deployed URL or a GLB body. Current HTTP availability and distribution approval are PENDING for both.

| Portfolio path | Static URL | Git bytes | Format | SHA-256 | Identity and observed QA |
| --- | --- | ---: | --- | --- | --- |
| `public/experimental/sophia-7b-e1-latest.glb` | `/experimental/sophia-7b-e1-latest.glb` | 17054692 | glTF binary v2 (CI header check) | `b0f2c2e9106768b74b0582a703cf5b1c4d4ac2aac57b461ddc22f5696791c53a` (pinned CI) | Owner-account upload `616907db85f1d80785ad8f7c3971901dd4891056`. Same digest as the historical Tripo original record. CI recorded one mesh, one material, three images, zero skins and zero clips. The separately held source was not compared. Ownership and release rights PENDING. |
| `public/experimental/sophia-alpha.glb` | `/experimental/sophia-alpha.glb` | 20795692 | glTF binary (pinned CI parser) | UNAVAILABLE for current bytes | Introduced at `8d34acf93f58091acdc7c9145367b8de09efb678` as Alpha 6H. Pinned CI ran its morph playback regression. The archived 6H candidate report gives digest `3b0e7db84809d6e4fe6eaa2bc6299874c202c529adcbd369cf83c6a29d3c3a2a` and the same byte count. Current blob identity, ownership and release rights PENDING. |

Git blob IDs for future comparison are `db5df8c5fd4ea1dfb86be0762ac447e664e63294` (7B E1) and `6b73f0fb818029a9706981cbcfbeec487de1efc6` (Alpha). The upload history, the archived 6H partial verdict and the committed loaders establish provenance leads. They leave authorization for existing exposure unresolved. The current `/404` template mounts SVG/WebP versions instead of the old 3D stage. Git visibility and static-path exposure still matter even when the primary route does not mount those files.

Sources and evidence are in the [pinned CI job](https://github.com/indiolibanes/portfolio/actions/runs/44433066247/job/135255014685), [7B upload](https://github.com/indiolibanes/portfolio/commit/616907db85f1d80785ad8f7c3971901dd4891056), [Alpha introduction](https://github.com/indiolibanes/portfolio/commit/8d34acf93f58091acdc7c9145367b8de09efb678), [6H archive](https://github.com/indiolibanes/portfolio/blob/90ec1d678045ec5f4189ba5e3ffc9959f5163f87/docs/archive/sophia6h/Relatorio_6H.md) and [legacy 404 loader](https://github.com/indiolibanes/portfolio/blob/90ec1d678045ec5f4189ba5e3ffc9959f5163f87/src/scripts/sophia-404-renderer.js).

## Lab R3 WebP and PNG derives from the private v1.2.1 rig

Lab R3 from the v1.2.1 private rig. The integration notes attribute the renders to the rigged scene in Blender 4.3.2 and describe the two separate volumetric turns. Existing portfolio publication is visible in Git. Ownership and redistribution permission for a Sophia release are pending. CI at the pinned commit verified all 18 WebP sizes and hashes against the manifest. The still PNG matches the manifest in this audit. Real visual and Android QA remain pending in R0.

Directory `public/assets/characters/sophia/lab/r3/`.

| File | Git bytes | Format | SHA-256 | Evidence |
| --- | ---: | --- | --- | --- |
| `sophia-lab-v121-front-to-left-256-r3.webp` | 208452 | WebP | `bd9c10b639e2b6993af64af0ddba463327ac84b7594da4854b2e152ff0a7542b` | read |
| `sophia-lab-v121-front-to-left-384-r3.webp` | 287134 | WebP | `ea53ef2244524cb475818408f7b4a96923207163c0d3a3d26abe63519458002a` | read |
| `sophia-lab-v121-left-to-front-256-r3.webp` | 208620 | WebP | `df4bd4e4df63cd448fd325a260664c0a38edd97c4c4d426caf6b7a46753da24b` | read |
| `sophia-lab-v121-left-to-front-384-r3.webp` | 287104 | WebP | `f19f402de402845d04d27bdf83eabcb37bb95d49bdb4c68d7aa4745cb03e8357` | read |
| `sophia-lab-v121-notice-256-r3.webp` | 263820 | WebP | `ef7eb3281840018ec89c8010f790c715490b7a86ba5dfb7ef72008bde450a2c6` | read |
| `sophia-lab-v121-notice-384-r3.webp` | 371150 | WebP | `bf5312c9e178954479e92a5b13766de9b18e863f0f9efe6c16185d54314f0abe` | read |
| `sophia-lab-v121-think-256-r3.webp` | 401738 | WebP | `2f19e0bf5ea65834c3fb9f8cc1a9a98417f9496c5e9016de6e838a8fbec00021` | read |
| `sophia-lab-v121-think-384-r3.webp` | 563738 | WebP | `318c7ca208e5a10e39c0740b54407f963543ea7734d929160b3e95b03108d2f5` | read |
| `sophia-lab-v121-turn-ltr-256-r3.webp` | 294704 | WebP | `a0007139d8c4d4804081a7a779a74314174713ee8e15722ddf803195e50128cb` | read |
| `sophia-lab-v121-turn-ltr-384-r3.webp` | 403990 | WebP | `bbcf1a70c3ce70fff07440ecc76066f4e58b86cd7a7ad5dd5702bf990a4c57aa` | read |
| `sophia-lab-v121-turn-rtl-256-r3.webp` | 296534 | WebP | `ca8ad8fff98708d16870a67046c8c2367800db90a15691133fd9ee6094a7916a` | read |
| `sophia-lab-v121-turn-rtl-384-r3.webp` | 405662 | WebP | `3e1992c8d6c43807b463043cdd37e07b9bf6e1eea475427b712841bdf0c9b444` | read |
| `sophia-lab-v121-walk-left-256-r3.webp` | 813876 | WebP | `5507f41ee739badd6194c46471af522209295e34033d96b71168a2db5d678938` | read |
| `sophia-lab-v121-walk-left-384-r3.webp` | 1108560 | WebP (extension) | `8ddf5b55ed2dd4727fc18ca08f4a441ad386de5daaf7dd0c56229b7b367b90db` | CI / manifest |
| `sophia-lab-v121-walk-right-256-r3.webp` | 793238 | WebP | `93c278180f5b2fd1107526d88842e7c8fe0ea81de623f4f7494f9fe4145f7999` | read |
| `sophia-lab-v121-walk-right-384-r3.webp` | 1048138 | WebP | `a1858507222f287e0c819439c1699f4624d2c9d2939aa29014d63926764233d5` | read |
| `sophia-lab-v121-write-256-r3.webp` | 512932 | WebP | `42a65127a250fd0ed9ef1dbf20ce16a2da092efe815898425bb00438bedba48e` | read |
| `sophia-lab-v121-write-384-r3.png` | 155749 | PNG | `33783c38f4c7f3dd83ca0372f2e15888d92baa5445d1c0d1a9aa311285c2b4f9` | read |
| `sophia-lab-v121-write-384-r3.webp` | 719078 | WebP | `313ab4ed125535530cf56ad44166da29178f6a0d6b558875b417588a5ca846e7` | read |

## Methods, arcade and other Sophia images

The Methods native loop and poster are the current presenter pair (portfolio PR #332). The scene backdrop keeps its R1 name. The arcade pair is current on `/404` (portfolio PR #334). Other filenames are historical image variants with no adoption proposed. Source-art ownership, exact derivative rights and artistic QA beyond the existing route tests are pending.

Directory `public/images/sophia/`.

| File | Git bytes | Format | SHA-256 | Evidence |
| --- | ---: | --- | --- | --- |
| `arcade-sophia-lab-still.webp` | 13456 | WebP | `212ba7fd2d78c74d9e51a9570ac4f1ef5272e1bb13e4696461871e6c4f12a14e` | read |
| `arcade-sophia-lab.webp` | 300816 | WebP | `a07d5b62fd3be27401c77b589ec9a29146f9fe0f592a75ab0cb7c657513399a8` | read |
| `lab-oriental.webp` | 154614 | WebP | `b27c8f29b740e22b94ef22f4208169bbc7d3e9b23747ee1e61f6b87d43deee61` | read |
| `lab-single-tail.webp` | 98178 | WebP | `34b236c78d29892dfd90252825a2bb61991c288d8eb458e8a0d26d1b05b3a452` | read |
| `method-native-loop.webp` | 1250634 | WebP (extension) | UNAVAILABLE | UNAVAILABLE |
| `method-native-poster.webp` | 12318 | WebP | `f38a9105b27a329d15103021805bf0c92d2111693873acc2e446d22f8e45d21b` | read |
| `method-presenter-r1-loop.webp` | 598378 | WebP | `ab7db33e2f2ac1337c139b035f92a3a56f07874e1f51064b5653a2421d5566b5` | read |
| `method-presenter-r1-scene.webp` | 3884 | WebP | `a9199aacada57533cd97c57cc421e12e4c8b1a143bc37a64ba11d11a0535f642` | read |
| `method-presenter-r1-still.webp` | 15000 | WebP | `5911baccec821b4f6bd348cc54e3368e37addbfa62e7f7ec53f95d6b0b0ef5e4` | read |
| `method-presenter-still.webp` | 61826 | WebP | `84cd933773e8e73c8ae3bc874f56498db9e28fe783c52c01c3e10ba7b8ecbafc` | read |
| `method-presenter.webp` | 224082 | WebP | `33fe1b0d508032474e00a213a88366b11965f8729dc60d9451d2fc0f09fe882d` | read |
| `music-dance.webp` | 206660 | WebP | `21e5fd8f33ee26ea42b8fa98e493dc5a753c8d5ee44009c7c3a6d0e8c72e0e34` | read |

## 2D lounge sprites

Existing 2D lounge WebPs referenced by `SophiaRoom2DTemp.astro` and its playback script. Individual revision, art ownership, derivative rights and fresh visual QA are pending.

Directory `public/assets/characters/sophia/sprites/`.

| File | Git bytes | Format | SHA-256 | Evidence |
| --- | ---: | --- | --- | --- |
| `sophia-2d-gamepad.webp` | 11110 | WebP | `57a5f7e17919e54207b96e1509ac208f48c65da1853a1a898732247407430723` | read |
| `sophia-2d-leave.webp` | 55632 | WebP | `f93de0ca23f2585d81ca73b5e40d1fc47ffa5faf452f2a185e3e48c6b7a57faf` | read |
| `sophia-2d-play.webp` | 50480 | WebP | `dcaaa133a4897815403d90e6a9f71763b544475b053b880fba5f9480f1058953` | read |
| `sophia-2d-run.webp` | 61554 | WebP | `f85a925e9779825b8497e5a1af492a2449d865ac9841683d7d114dba9edb7130` | read |
| `sophia-2d-stress.webp` | 51922 | WebP | `0a45a8bcbb87f191878dd9fb679d00eebf16a07cac79437d07abafbd61d4a1c3` | read |
| `sophia-2d-throw.webp` | 60884 | WebP | `6bc64d3fd6d68dd4dba8af8fb46e3d20edb34dde1968ad5a7ccff26e00ffa839` | read |

## Curiosities runner and its scene layers

Existing runner WebPs and layered town WebPs used by `SophiaCorridaWebP.astro`. Source-art rights, exact asset revisions and fresh visual QA are pending.

Directory `public/assets/corrida/`.

| File | Git bytes | Format | SHA-256 | Evidence |
| --- | ---: | --- | --- | --- |
| `sophia-run-still.webp` | 16040 | WebP | `9d77c0c87114197579d59fd648c8107179d6670b82e402be55d3537b8b5fd01c` | read |
| `sophia-run.webp` | 157382 | WebP | `7b6d7e9153a4f45fa71103d4275b6c68c1be61954ae4c1d1a649aca6eaeeab4d` | read |
| `town-far.webp` | 16024 | WebP | `2d4a3a6955ed758f040eedca3f417eadbc6257cf96bd453ecc14fc23f21c4e0b` | read |
| `town-hills.webp` | 5592 | WebP | `00e7efb54dc8eef0add86c1a099a4fcb6ab9070390cb5068ddc08f7b3cbd6bb9` | read |
| `town-mid.webp` | 24172 | WebP | `9f34f2d18f53e06f41f694583847c5c6edfada440313b8859c22b13c981a1a51` | read |
| `town-near.webp` | 5854 | WebP | `40b977eb156d70f48b94a5596a142d77d3f783b1b9fad8db021889fa3a2ca48c` | read |
| `town-sky.webp` | 3896 | WebP | `5a0635e616450a03caec7778cbdc6fba2d785791d3cd8b6927ffc4a7103c49a3` | read |
| `town-street.webp` | 1460 | WebP | `a62da9f3cdd7885046feef523a648daeedcda6b8ad216d6f7a999dbb71eb285d` | read |

## Immersive banner

The prismatic WebP poster and three sizes are current. The older rocket poster and WebM remain as legacy variants. The existing source tests cover paths and width variants. Byte access, art ownership and redistribution permission vary as indicated or remain pending. Fresh visual QA is pending.

Directory `public/assets/immersive-banner/`.

| File | Git bytes | Format | SHA-256 | Evidence |
| --- | ---: | --- | --- | --- |
| `sophia-rocket-still.webp` | 22178 | WebP | `dd97ac8727850e67a583dc149099857bdcc0f5ba83278e19e738f750482f81b4` | read |
| `sophia-rocket.webm` | 543744 | WebM (EBML) | `18ac91688c13ef43e489964e4da53217007630629d549d3ee6717b63acbac0a4` | read |
| `sophia-voo-prismatico-480.webp` | 1242690 | WebP (extension) | UNAVAILABLE | UNAVAILABLE |
| `sophia-voo-prismatico-768.webp` | 2801590 | WebP (extension) | UNAVAILABLE | UNAVAILABLE |
| `sophia-voo-prismatico-960.webp` | 4368278 | WebP (extension) | UNAVAILABLE | UNAVAILABLE |
| `sophia-voo-prismatico-poster.webp` | 25630 | WebP | `eed9200792ce4eaae4d953abdf3b28e7df51b66d0dc9e09b0f937e08411bdfaf` | read |

## Launch R3 audio derivatives

Portfolio R3 credits attribute the derived countdown to qubodup and engine to Zovex and report CC0 1.0 for both source sounds. This audit matched the edited MP3 hashes against the checked-in credits. License status is based on the credits, and approval for inclusion in a Sophia release is pending. Playback and mix on physical devices were not assessed.

Directory `public/audio/sophia/launch-r3/`.

| File | Git bytes | Format | SHA-256 | Evidence |
| --- | ---: | --- | --- | --- |
| `0.mp3` | 5007 | MP3 | `edf1fb5f549b44325f0c23ed5890c2ad26b9aa071633a1875c81ac4a80fd9b64` | read |
| `1.mp3` | 4746 | MP3 | `21216fea76d2308b581e2d0676be4f18b2d555f8d15364b85c8af138d2bde0a5` | read |
| `2.mp3` | 4746 | MP3 | `8b7f8f45979c24dcacfb5c528f4a1458a1bfe0a09b6b87b00bf7b30dff579e75` | read |
| `3.mp3` | 4746 | MP3 | `ff092a5d98d2ecb505cb9da9a4a26c74bc14ec220233087786d17e34810c4b65` | read |
| `4.mp3` | 5007 | MP3 | `7b1645e856889edf71aca68278d14054cdbc83818783e487f75c0b844ce52c15` | read |
| `5.mp3` | 5530 | MP3 | `b4678a916b05fe716d69bfe2496138ac8cb974ead9293417eb2299d91b44f641` | read |
| `engine.mp3` | 72620 | MP3 | `4c3f494da4f494dbbe2965b08c09d0353458d4bb128d3c1b32653f7b624dc018` | read |

## Unavailable source and external bytes

| Artifact | Version and known location | SHA-256 and bytes verified in R0 | Ownership and QA |
| --- | --- | --- | --- |
| Original Tripo Sophia | Separately held original. No verified path in Sophia Git. | UNAVAILABLE for that original. The public 7B E1 digest above matches the historical record. | Canonical source custody and rights PENDING. |
| Lab scene and rig | `Sophia_Lab_v1.2.1.glb` and `Sophia_R3_private.blend` are referenced by the handoff and integration notes. | UNAVAILABLE | Private distribution. Integration notes report 73 joints, five morph targets and 17 original clips on an independent GLB export. Turnarounds are reported in the rendered WebPs. No fresh rig or visual validation. |
| Astronaut and rocket assembly | Served by the portfolio contract at `/api/sophia/rocket`. The R2/R3 reports name a local reference export and the implementation resolves a configured storage name. | UNAVAILABLE for the API body. Historical CPU reference is 46787612 bytes and SHA-256 `e9bddcd76eae3607227b58f5d1a71ae2fedc51e2ddcaeb0900c013e710d3e674`. | Reports record 47 clips and CPU rig/transform checks. Live storage equivalence, rights and visual acceptance PENDING. |
| Mixamo Fox variants, dressed Sophia, Kitsune Sentinel P4_3, R5.x eyelid masters, Blender/Blendstra projects, original reference WebPs and textures | Historical names in the [foundation inventory](INVENTORY.md). No verified source paths in the Sophia tree. | UNAVAILABLE | Version, provenance, rights and current visual QA PENDING. |

Portfolio evidence includes the [Lab manifest](https://github.com/indiolibanes/portfolio/blob/90ec1d678045ec5f4189ba5e3ffc9959f5163f87/docs/characters/sophia-lab-r3/assets-manifest.json), [Lab integration notes](https://github.com/indiolibanes/portfolio/blob/90ec1d678045ec5f4189ba5e3ffc9959f5163f87/docs/characters/sophia-lab-r3/WEBP_PUBLIC_INTEGRATION.md), [R2 reference report](https://github.com/indiolibanes/portfolio/blob/90ec1d678045ec5f4189ba5e3ffc9959f5163f87/docs/characters/sophia-immersive-r2-launchpad.md), [R3 reference report](https://github.com/indiolibanes/portfolio/blob/90ec1d678045ec5f4189ba5e3ffc9959f5163f87/docs/sophia/immersive-r3-model-qa.json), and [audio credits](https://github.com/indiolibanes/portfolio/blob/90ec1d678045ec5f4189ba5e3ffc9959f5163f87/docs/audio/sophia-launch-r3-credits.md).
