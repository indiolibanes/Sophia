# Saturn flyby study

A portable snapshot of the numerical sampler from the Horologiarius portfolio's
Sophia flight experiment. The original sampler and tests were introduced by
Codex for Kauê Alencar's project at
local portfolio experiment commit `3516f26a34f5ee2f49d6dbf04112f2cdff83dd56`.
This extraction preserves the sampler's values and inlines its single easing dependency.

The sampled distance and apparent radius use a straight-line local reference
trajectory, a fictional cruise speed, and time compression. Saturn's dimensions
and ring references come from the
[NASA Saturn fact sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/saturnfact.html),
[NASA ring fact sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/satringfact.html)
and [JPL astrodynamic parameters](https://ssd.jpl.nasa.gov/astro_par.html).
The Hill-radius test compares an approximate influence-region boundary at
aphelion. A gravitational trajectory solver is outside this study.

Run the dependency-free regression tests from the repository root.

```sh
node --test tests/saturn-flyby.test.mjs
```

The experiment has its own trajectory and film continuity. The short film
retains an open destination after the fold.
