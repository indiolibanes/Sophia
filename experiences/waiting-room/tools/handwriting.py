"""Recover the stroke order of the closing title from the film it was written in.

Usage: python3 -I tools/handwriting.py film.mp4 hand.png assets/letters
The film and the hand sprite are private and are not versioned.
"""
import json, subprocess, sys
import numpy as np
from PIL import Image
from scipy import ndimage

film, hand, out = sys.argv[1:4]
START, END, FPS, W, H = 16.2, 27.4, 30, 1280, 720
def decode(pixels, channels):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(START), "-t", str(END - START), "-i", film,
                          "-vf", f"fps={FPS}", "-f", "rawvideo", "-pix_fmt", pixels, "-"],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W, channels)

luma = decode("gray", 1)[..., 0]
final = decode("rgb24", 3)[-1].astype(np.float32)
last = luma[-1].astype(np.float32)
paper = ndimage.uniform_filter(ndimage.maximum_filter(last, 25), 25)
coverage = np.clip((paper - last) / (paper * 0.6), 0, 1)
ink = coverage > 0.36
# keep the writing only, not the vignette at the edges
ys, xs = np.mgrid[0:H, 0:W]
ink &= (xs > 100) & (xs < 1220) & (ys > 180) & (ys < 540)
labels, count = ndimage.label(ink)
sizes = ndimage.sum(ink, labels, range(1, count + 1))
ink = np.isin(labels, np.flatnonzero(sizes > 12) + 1)

# a pixel was written right after the last time bare paper showed there
bare = luma > paper[None] * 0.8
written = len(luma) - np.argmax(bare[::-1], axis=0)
written[~bare.any(axis=0)] = 0
written = ndimage.median_filter(np.where(ink, written, 0), 3)
written = np.where(ink & (written == 0), ndimage.grey_dilation(written, 5), written)
red = (final[..., 0] - final[..., 1] > 35) & ink
# the underline is drawn last; brown fringes on earlier strokes are not red ink
red &= written > len(luma) * 0.7

y0, y1 = np.flatnonzero(ink.any(1))[[0, -1]]
x0, x1 = np.flatnonzero(ink.any(0))[[0, -1]]
y0, y1, x0, x1 = y0 - 8, y1 + 9, x0 - 8, x1 + 9
# Within one film frame ink appears in blobs. Grow each blob outwards from what is
# already on the page, then pace the whole title by the amount of ink, so the pen
# runs at a steady speed and only hesitates when it is lifted.
NEIGHBOURS = [(dy, dx) for dy in (-1, 0, 1) for dx in (-1, 0, 1) if dy or dx]
done, sequence, weight, clock = np.zeros_like(ink), [], [], 0.0
for k in np.unique(written[ink]):
    todo = ink & (written == k)
    while todo.any():
        seeds = todo & ndimage.binary_dilation(done, structure=np.ones((3, 3)))
        if not seeds.any():
            yy, xx = np.nonzero(todo)
            i = np.lexsort((yy, xx))[0]
            seeds = np.zeros_like(ink)
            seeds[yy[i], xx[i]] = True
            clock += 30  # pen lifted
        queue = list(zip(*np.nonzero(seeds)))
        for y, x in queue:
            todo[y, x] = False
        for y, x in queue:  # the list grows while it is walked: breadth first
            done[y, x] = True
            sequence.append((y, x))
            clock += 1
            weight.append(clock)
            for dy, dx in NEIGHBOURS:
                if todo[y + dy, x + dx]:
                    todo[y + dy, x + dx] = False
                    queue.append((y + dy, x + dx))
sy, sx = np.array(sequence).T
when = np.array(weight) / clock
progress = np.zeros(ink.shape)
progress[sy, sx] = when

soft = ndimage.binary_dilation(ink, iterations=1)
code = (ndimage.grey_dilation(progress, 3) * 32000).astype(np.int32)
code = np.where(ink, (progress * 32000).astype(np.int32), code)
data = np.dstack((code >> 7, np.where(soft, coverage, 0) * 255, (red * 128) | (code & 127))).astype(np.uint8)
crop = data[y0:y1, x0:x1]
big = ndimage.zoom(crop, (2, 2, 1), order=0)
alpha = ndimage.zoom(crop[..., 1].astype(np.float32), 2, order=3)
big[..., 1] = np.clip((alpha - 128) * 1.6 + 128, 0, 255)
big[..., 0] = np.where(big[..., 1] > 0, ndimage.grey_dilation(big[..., 0], 3), big[..., 0])
Image.fromarray(big).save(f"{out}/margins-strokes.webp", lossless=True)

# the pen follows the ink it is laying down
steps = 420
grid = np.linspace(0, 1, steps + 1)
nib_x = np.interp(grid, when, ndimage.uniform_filter1d(sx.astype(float), 40))
nib_y = np.interp(grid, when, ndimage.uniform_filter1d(sy.astype(float), 40))
nib_x = ndimage.gaussian_filter1d(nib_x, 1.2, mode="nearest")
nib_y = ndimage.gaussian_filter1d(nib_y, 1.2, mode="nearest")
path = np.column_stack(((nib_x - x0) / (x1 - x0), (nib_y - y0) / (y1 - y0)))

# the sleeve in the artwork stops short; carry it on until it leaves the screen
art = np.array(Image.open(hand).convert("RGBA"))
width, height = 7400, 3600
long = np.zeros((height, width, 4), np.uint8)
long[: art.shape[0], : art.shape[1]] = art
edge = art.shape[1] - 4
rows = np.flatnonzero(art[:, edge, 3] > 128)
top, bottom = rows[0], rows[-1]
for x in range(edge, width):
    step = x - edge
    mirrored = step % 1200
    source = edge - (mirrored if mirrored < 600 else 1200 - mirrored)
    band = np.flatnonzero(art[:, source, 3] > 128)
    column = Image.fromarray(art[band[0]: band[-1] + 1, source][:, None, :])
    a, b = int(top + step * 0.214), min(height, int(bottom + step * 0.33))
    long[:, x] = 0
    long[a:b, x] = np.array(column.resize((1, b - a)))[:, 0]
scale = 0.4
sprite = Image.fromarray(long).resize((int(width * scale), int(height * scale)), Image.LANCZOS)
sprite.save(f"{out}/hand.webp", quality=80)
json.dump({"size": [int(x1 - x0), int(y1 - y0)], "nib": [218 * scale, 631 * scale], "art": scale,
           "path": np.round(path, 4).tolist()}, open(f"{out}/margins-strokes.json", "w"), separators=(",", ":"))
