# Earth Departure — edit handoff

The owner selected the corrected Omni take. Its attachment,
`1000067324.mp4`, was unavailable during repository intake. The current v12
master still has the preceding cabin picture. Source metadata, hash, and
technical review are pending.

| Reference | Use |
| --- | --- |
| [Cabin timing guide, 3 seconds](https://chatgpt.com/library?file_id=libfile_b0614a37f5cc819182ab6e27eb4abf35&account_id=personal) | Match the Earth departure timing and interior composition. |
| [Sophia face and visor](https://chatgpt.com/library?file_id=libfile_a7ddca8828608191bfef555b4c97b21c&account_id=personal) | Match facial identity and the clear helmet. |
| [Exterior handoff](https://chatgpt.com/library?file_id=libfile_2be44293b2e88191a45d5ee944dc8671&account_id=personal) | Compare against the outgoing cut. |

## Editorial procedure

1. Inspect the replacement frame by frame for a fixed window, stable console
   geometry, Sophia’s restrained expression, and continuous Earth movement.
   Confirm source frame rate, length, and color metadata.
2. Replace picture only in v12 frames **[2256, 2328)** (01:34.000–01:37.000).
   Retain the wardrobe transition at the head and the existing exterior from
   frame 2328. Match Earth’s movement across the cut. Use the original
   editorial altitude panel and soundtrack.
3. Normalize the picture to 1920 × 1080, 24 fps, and limited-range BT.709
   using the verified source color metadata. Record the input hash, exact
   source frame range, and any remaining continuity differences.
4. Verify 3,114 frames, eight unchanged chapters, matching AAC payload, and a
   complete decode. Compare decoded frames outside the rebuilt video
   segment with v12 and inspect both joins.

The original hand and arm animation and the full notebook chapter are locked.
The launch cut remains the Journey capture. See the
[revised Omni prompt](CUTSCENE_PROMPTS.md#earth-departure--cabin).
