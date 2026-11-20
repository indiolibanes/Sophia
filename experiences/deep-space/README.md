# Between Stars

A 16-second silent visual study for the interval immediately after the fold.
The view emerges into a quiet star field and passes an hourglass-shaped dust
cloud. Play the shot or use the scrubber to inspect a still.

The original [MyCn 18 observatory](https://horologiarius.com/horologium/nebula/)
is by Kauê Alencar (The Watchmaker) for Horologiarius. The adapted source is
[nebula-observatory.js at a8cdb0e](https://github.com/indiolibanes/horologiarius/blob/a8cdb0e53b64d8ca78dfde895b916e8439f74450/horologium/src/scripts/nebula-observatory.js).
The inherited elements are the hourglass density profile, depth-ordered gas
particles, perspective projection, and rotating central light. The travel study
adds a repeatable camera path, a seeded cloud, and a responsive rendering
budget. This is an artistic visualization.

Steven Wilson's *The Overview* is an editorial influence for the sense of
distance and observation. The preview uses only procedural visuals. The
original observatory's photograph and audio are separate layers.

From the repository root:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/experiences/deep-space/`. The preview starts as a
still. It pauses offscreen or in a hidden tab. Reduced-motion users can move
the same scrubber to review stills. A compact particle preset is used at small
sizes and when the browser reports Save-Data.

This is a shot-development preview. The sound edition of the film is available
separately through its [delivery notes](../../docs/film/README.md).
