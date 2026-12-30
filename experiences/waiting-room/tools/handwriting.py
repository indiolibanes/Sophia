"""Recover the stroke order of the closing title from the film it was written in.

Usage: python3 -I tools/handwriting.py film.mp4 hand.png assets/letters
The film and the hand sprite are private and are not versioned.
"""
import json, subprocess, sys
import numpy as np
from PIL import Image
from scipy import ndimage

film, hand, out = sys.argv[1:4]
START, END, FPS, W, H = 16.2, 27.4, 15, 1280, 720
raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(START), "-t", str(END - START), "-i", film,
                      "-vf", f"fps={FPS}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                     check=True, capture_output=True).stdout
frames = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3).astype(np.float32)
luma = frames @ np.array([0.299, 0.587, 0.114], np.float32)

final, last = frames[-1], luma[-1]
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
written = len(frames) - np.argmax(bare[::-1], axis=0)
written[~bare.any(axis=0)] = 0
written = ndimage.median_filter(np.where(ink, written, 0), 3)
written = np.where(ink & (written == 0), ndimage.grey_dilation(written, 5), written)
red = (final[..., 0] - final[..., 1] > 35) & ink
# the underline is drawn last; brown fringes on earlier strokes are not red ink
red &= written > len(frames) * 0.7

y0, y1 = np.flatnonzero(ink.any(1))[[0, -1]]
x0, x1 = np.flatnonzero(ink.any(0))[[0, -1]]
y0, y1, x0, x1 = y0 - 8, y1 + 9, x0 - 8, x1 + 9
soft = ndimage.binary_dilation(ink, iterations=1)
t = written[ink].astype(np.float32)
first, stop = t.min(), np.percentile(t, 99.8)
order = np.clip((ndimage.grey_dilation(np.where(ink, written, 0), 3) - first) / (stop - first), 0, 1)
data = np.dstack((order * 254, np.where(soft, coverage, 0) * 255, red * 255)).astype(np.uint8)
Image.fromarray(data[y0:y1, x0:x1]).save(f"{out}/margins-strokes.webp", lossless=True)

# where the pen is at each step: the middle of the ink that has just appeared
path, steps = [], 90
for n in range(steps + 1):
    k = first + (stop - first) * n / steps
    new = ink & (np.abs(written - k) <= 1.5)
    if new.any():
        path.append([n / steps, float(xs[new].mean() - x0) / (x1 - x0), float(ys[new].mean() - y0) / (y1 - y0)])
path = np.array(path)
path[:, 1:] = ndimage.uniform_filter1d(path[:, 1:], 3, axis=0)

sprite = Image.open(hand).convert("RGBA")
scale = 800 / sprite.width
small = np.array(sprite.resize((800, round(sprite.height * scale)), Image.LANCZOS))
# keep the glove and cuff only: the flat sleeve extension is replaced by a jointed arm drawn live
yy, xx = np.mgrid[0:small.shape[0], 0:800]
small[(yy >= 196) & (xx > 379 - (yy - 205) * 0.56), 3] = 0
Image.fromarray(small).crop((0, 0, 400, 330)).save(f"{out}/hand.webp", quality=86)
json.dump({"size": [int(x1 - x0), int(y1 - y0)], "nib": [218 * scale, 631 * scale], "wrist": [348, 254],
           "path": np.round(path, 4).tolist()}, open(f"{out}/margins-strokes.json", "w"), separators=(",", ":"))
