"""Bake the audited Methods R4 render into private WebM and WebP candidates."""

import argparse
import hashlib
import subprocess
from pathlib import Path

from PIL import Image

SOURCE_SHA256 = "e7e00dddc57ffa276b1434d750884ef019f47257f1f728b9908bb5cfabaa7bd7"
SIZES = ((320, 230), (480, 345))


def sha256(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def read_animation(path):
    frames, durations = [], []
    with Image.open(path) as image:
        for index in range(image.n_frames):
            image.seek(index)
            frames.append(image.convert("RGBA"))
            durations.append(image.info["duration"])
        return frames, durations, image.info["loop"]


def verify_animation(path, size, durations, loop):
    with Image.open(path) as image:
        if image.size != size or image.n_frames != len(durations) or image.info["loop"] != loop:
            raise ValueError(f"Animation geometry, frame count or loop mode changed in {path}")
        for index, duration in enumerate(durations):
            image.seek(index)
            image.load()
            if image.info["duration"] != duration or image.mode != "RGBA":
                raise ValueError(f"Animation timing or alpha changed at frame {index} in {path}")
            alpha = image.getchannel("A")
            if alpha.getextrema() != (0, 255):
                raise ValueError(f"Expected transparent and opaque pixels in frame {index} of {path}")


def encode_webm(path, frames, size):
    width, height = size
    command = [
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
        "-f", "rawvideo", "-pixel_format", "rgba", "-video_size", f"{width}x{height}",
        "-framerate", "6", "-i", "-", "-an", "-c:v", "libvpx-vp9",
        "-pix_fmt", "yuva420p", "-auto-alt-ref", "0", "-crf", "33", "-b:v", "0",
        "-deadline", "good", "-cpu-used", "3", "-threads", "2", str(path),
    ]
    with subprocess.Popen(command, stdin=subprocess.PIPE) as encoder:
        assert encoder.stdin is not None
        for frame in frames:
            encoder.stdin.write(frame.tobytes())
        encoder.stdin.close()
        if encoder.wait():
            raise subprocess.CalledProcessError(encoder.returncode, command)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="The Methods R4 render with a blank projection")
    parser.add_argument("output_dir", type=Path)
    args = parser.parse_args()
    if sha256(args.source) != SOURCE_SHA256:
        parser.error("The source digest differs from the audited Methods R4 render")

    frames, durations, loop = read_animation(args.source)
    args.output_dir.mkdir(parents=True, exist_ok=True)
    if len(frames) != 120 or sum(durations) != 20_000 or loop != 0:
        raise ValueError("Expected the 120-frame, 20-second looping source")
    for size in SIZES:
        width, _ = size
        resized = [frame.resize(size, Image.Resampling.LANCZOS) for frame in frames]
        path = args.output_dir / f"methods-loop-{width}.webm"
        encode_webm(path, resized, size)
        print(path.name, path.stat().st_size, sha256(path))
        if width == 320:
            fallback = path.with_suffix(".webp")
            resized[0].save(
                fallback,
                save_all=True,
                append_images=resized[1:],
                duration=durations,
                loop=loop,
                quality=60,
                alpha_quality=70,
                method=4,
                kmax=0,
            )
            verify_animation(fallback, size, durations, loop)
            print(fallback.name, fallback.stat().st_size, sha256(fallback))

    poster = args.output_dir / "methods-poster.webp"
    frames[0].resize((480, 345), Image.Resampling.LANCZOS).save(
        poster, quality=76, alpha_quality=100, method=4
    )
    print(poster.name, poster.stat().st_size, sha256(poster))


if __name__ == "__main__":
    main()
