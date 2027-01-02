// The place between the rooms: a hypercube turning in four dimensions, then an
// endless lattice of rooms that could have been. A few are lit; those are the ones
// she visits. A nod to the tesseract of popular physics and film, drawn from scratch.
const TAU = Math.PI * 2;
const clamp = (x) => Math.max(0, Math.min(1, x));
const span = (t, a, b) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };

// seconds: the hypercube, the dive into it, and the moment a room can be chosen
export const TESS = {dive: 3.4, inside: 5.8, choose: 6.4, fly: 1.5};
export const ROOMS = ['waiting', 'orbit', 'deck', 'empty', 'feeling', 'piano', 'last', 'jung', 'augustine', 'plato', 'han', 'garden'];
// where each open room hangs in the lattice; she has to fly to it
// far apart: the dark between them has to be crossed
const PLACES = [[-11.5, 1, -9], [13.5, 7.5, -19], [-10, -5.5, -22], [9.5, -4, -9], [3.8, 5.6, -17], [18, 0, -31], [0, 2.1, -5.5], [-21, 3.5, -26], [10, -7, -33], [-8, 9.5, -31], [6.5, 0.5, -24], [-5.5, 5.8, -14]];
const SIZE = {waiting: 1.5, orbit: 1.9, deck: 1.9, empty: 1.5, feeling: 2, piano: 2, jung: 2.4, augustine: 2.4, plato: 7, han: 1.8, garden: 2.1};
const BOUNDS = [['x', -22, 22], ['y', -9.5, 13], ['z', -44, 4]];
const HOME = [0, 0.6, 1.6];

// A symbol is never drawn: it is woven out of loose strands that gather, hold and let go.
const LOOM = {
  vertexShader: `
    uniform float time, calm, haze, warp;
    attribute vec3 off, axis, drift, tone; attribute vec2 seed;
    varying vec3 vTone; varying float vHold;
    void main() {
      float cycle = fract(time * (0.065 + 0.05 * fract(seed.y * 7.31)) + seed.y);
      float form = smoothstep(0.0, 0.2, cycle - seed.x * 0.1) * (1.0 - smoothstep(0.78, 0.99, cycle + seed.x * 0.08));
      float loose = (1.0 - form) * (1.0 - calm);
      float glitch = step(0.955, fract(sin(floor(time * 9.0) * 12.9898 + seed.x * 78.233) * 43758.5453));
      vec3 p = position + off + axis * dot(off, axis) * loose * 4.0 + drift * loose * loose;
      p += drift * 0.02 * sin(time * (4.0 + seed.x * 9.0) + seed.x * 60.0) * (1.0 - calm * 0.75);
      p += axis * glitch * (seed.x - 0.5) * 0.3 * (1.0 - calm);
      float free = warp * (1.0 - calm * 0.8);
      p.x += free * (sin(p.y * 7.0 + time * 2.3 + seed.y * 6.0) * 0.13 + sin(p.y * 23.0 - time * 5.1) * 0.035);
      p.y += free * sin(p.x * 6.0 - time * 1.7 + seed.y * 3.0) * 0.12;
      p.z += free * sin((p.x + p.y) * 5.0 + time * 3.1) * 0.3;
      vec4 seen = modelViewMatrix * vec4(p, 1.0);
      float d = length(seen.xyz);
      vTone = tone * (0.72 + 0.42 * sin(time * (1.3 + seed.x * 2.0) + seed.x * 30.0));
      vHold = (1.0 - loose * 0.7) * exp(-haze * haze * d * d);
      gl_Position = projectionMatrix * seen;
    }`,
  fragmentShader: `
    uniform float opacity;
    varying vec3 vTone; varying float vHold;
    void main() { gl_FragColor = vec4(vTone, opacity * vHold); }`,
};
// straight lines that will not stay straight: a slow swell, a fast shiver and a tear now and then
const WARP = {
  vertexShader: `
    uniform float time, amount, split; attribute vec3 color; varying vec3 vTone;
    void main() {
      vec3 p = position;
      float t = time + split;
      p.x += amount * (sin(p.y * 0.9 + p.z * 0.4 + t * 0.9) * 0.34 + sin(p.z * 2.1 - t * 2.3) * 0.08 + split);
      p.y += amount * (sin(p.z * 0.7 + p.x * 0.5 - t * 0.7) * 0.3 + sin(p.x * 2.7 + t * 1.9) * 0.07);
      p.z += amount * sin(p.x * 0.6 + p.y * 0.8 + t * 0.5) * 0.4;
      float tear = step(0.9, fract(sin(floor(time * 7.0 + p.y * 1.7) * 91.7) * 43758.5453));
      p.x += tear * amount * sin(time * 40.0 + p.y * 9.0) * 0.45;
      vec4 seen = modelViewMatrix * vec4(p, 1.0);
      vTone = color * exp(-0.0011 * dot(seen.xyz, seen.xyz));
      gl_Position = projectionMatrix * seen;
    }`,
  fragmentShader: `uniform float opacity; varying vec3 vTone; void main() { gl_FragColor = vec4(vTone, opacity); }`,
};
const HANKS = [[0xffc46b, 0xffe8b8, 0xd8893a], [0x8fa4ff, 0xc4ceff, 0x5a6ad0], [0x8fe8c8, 0xd2fff0, 0x3fa98c], [0xd8a8ff, 0xf0dcff, 0x9a62cc], [0xff9a86, 0xffd0c2, 0xc85a4a], [0xf4ead0, 0xffffff, 0xb9ab8a]];
const rgb = (hex) => [(hex >> 16 & 255) / 255, (hex >> 8 & 255) / 255, (hex & 255) / 255];

export function buildTesseract(T, {card, emblem}) {
  const scene = new T.Scene(); scene.background = new T.Color(0x05040c); scene.fog = new T.FogExp2(0x05040c, 0.032);
  scene.add(new T.HemisphereLight(0xfff0dc, 0x1a1640, 1.9));
  const key = new T.DirectionalLight(0xffdca6, 1.4); key.position.set(1.5, 3, 3); scene.add(key);
  const rim = new T.DirectionalLight(0x6f7dff, 1.8); rim.position.set(-2, 1, -3); scene.add(rim);
  const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const glow = (color, more = {}) => new T.MeshBasicMaterial({color, transparent: true, depthWrite: false, blending: T.AdditiveBlending, ...more});
  let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

  // reads a drawing and lays strands along it: rows across the filled parts, columns down the upright strokes
  function strands(w, h, draw, pitch, skip = () => false) {
    const sheet = document.createElement('canvas'); sheet.width = w; sheet.height = h;
    const c = sheet.getContext('2d', {willReadFrequently: true}); draw(c);
    const data = c.getImageData(0, 0, w, h).data, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && data[(y * w + x) * 4 + 3] > 120 && !skip(x, y);
    const reach = (x, y, dx, dy) => { let n = 1; for (const k of [1, -1]) for (let i = 1; i < 40 && on(x + dx * i * k, y + dy * i * k); i++) n++; return n; };
    const out = [];
    for (const flat of [true, false]) {
      // a column only where the stroke is narrow and upright; everything else is laid in rows
      const want = (x, y) => on(x, y) && (flat ? reach(x, y, 1, 0) >= 12 || reach(x, y, 0, 1) < 14 : reach(x, y, 1, 0) < 12 && reach(x, y, 0, 1) >= 14);
      const lanes = flat ? h : w, span_ = flat ? w : h;
      for (let lane = pitch >> 1; lane < lanes; lane += pitch) {
        for (let i = 0; i < span_; i++) {
          if (!want(flat ? i : lane, flat ? lane : i)) continue;
          let end = i; while (end < span_ && want(flat ? end : lane, flat ? lane : end)) end++;
          for (let x0 = i; x0 < end;) {
            const long = Math.min(end - x0, Math.round(7 + rnd() * 18)), mid = x0 + long / 2, o = (flat ? lane * w + Math.floor(mid) : Math.floor(mid) * w + lane) * 4;
            if (long >= 2) out.push({x: (flat ? mid : lane) - w / 2, y: h / 2 - (flat ? lane : mid), flat, long: Math.max(4, long), colour: [data[o] / 255, data[o + 1] / 255, data[o + 2] / 255]});
            x0 += long + 1;
          }
          i = end;
        }
      }
    }
    return out;
  }
  // gathers any number of woven symbols into one mesh
  function weave(symbols, {thick, additive = true, haze = 0, stray = 0}) {
    const a = {position: [], off: [], axis: [], drift: [], tone: [], seed: []};
    for (const {at: centre, unit, list, own, hank} of symbols) {
      for (const k of list) {
        const axis = k.flat ? [1, 0, 0] : [0, 1, 0], half = k.long * unit / 2, side = thick * (0.75 + rnd() * 0.5) / 2;
        const mid = [centre[0] + k.x * unit, centre[1] + k.y * unit, centre[2] + (rnd() - 0.5) * 0.09];
        const way = Math.floor(rnd() * 3), far = (rnd() - 0.5) * 2.4, drift = [0, 0, 0]; drift[way] = far; drift[(way + 1) % 3] = (rnd() - 0.5) * 0.25;
        let tone = k.colour;
        if (hank !== undefined) { const h = HANKS[rnd() < 0.8 ? hank : Math.floor(rnd() * HANKS.length)]; tone = rgb(h[Math.floor(rnd() * h.length)]); }
        if (rnd() < stray) tone = rgb(HANKS[Math.floor(rnd() * HANKS.length)][0]);
        tone = tone.map((v) => Math.min(1, v * (0.75 + rnd() * 0.55)));
        const seed = [rnd(), own];
        for (const [l, s_] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) {
          a.position.push(...mid); a.off.push(k.flat ? l * half : s_ * side, k.flat ? s_ * side : l * half, 0);
          a.axis.push(...axis); a.drift.push(...drift); a.tone.push(...tone); a.seed.push(...seed);
        }
      }
    }
    const g = new T.BufferGeometry();
    for (const [name, values] of Object.entries(a)) g.setAttribute(name, new T.Float32BufferAttribute(values, name === 'seed' ? 2 : 3));
    const material = new T.ShaderMaterial({...LOOM, transparent: true, depthWrite: false, side: T.DoubleSide, blending: additive ? T.AdditiveBlending : T.NormalBlending,
      uniforms: {time: {value: 0}, calm: {value: 0}, opacity: {value: 0}, haze: {value: haze}, warp: {value: 1}}});
    const mesh = new T.Mesh(g, material); mesh.frustumCulled = false; return mesh;
  }

  // ---------- the hypercube ----------
  const cube = new T.Group(); scene.add(cube);
  const corners = Array.from({length: 16}, (_, i) => [0, 1, 2, 3].map((b) => (i & (1 << b) ? 1 : -1)));
  const rod = new T.CylinderGeometry(1, 1, 1, 6), bead = new T.SphereGeometry(0.035, 8, 6);
  const gold = glow(0xffd27f, {fog: false}), blue = glow(0x8fa4ff, {fog: false});
  const edges = [];
  for (let a = 0; a < 16; a++) for (let b = 0; b < 4; b++) {
    if (a & (1 << b)) continue;
    const m = new T.Mesh(rod, b === 3 ? blue : gold); cube.add(m); edges.push([a, a | (1 << b), m]);
  }
  const beads = corners.map(() => { const m = new T.Mesh(bead, gold); cube.add(m); return m; });
  const points = corners.map(() => V()), up = V(0, 1, 0), dir = V();
  function turnCube(t) {
    const a = t * 0.55, b = t * 0.31 + 0.5;
    corners.forEach(([x, y, z, w], i) => {
      const x1 = x * Math.cos(a) - w * Math.sin(a), w1 = x * Math.sin(a) + w * Math.cos(a);
      const z1 = z * Math.cos(b) - w1 * Math.sin(b), w2 = z * Math.sin(b) + w1 * Math.cos(b);
      const s = 2.6 / (3.2 - w2);
      points[i].set(x1 * s, y * s, z1 * s); beads[i].position.copy(points[i]);
    });
    edges.forEach(([i, j, m]) => {
      dir.subVectors(points[j], points[i]); const length = dir.length();
      m.position.copy(points[i]).addScaledVector(dir, 0.5); m.scale.set(0.012, length, 0.012); m.quaternion.setFromUnitVectors(up, dir.divideScalar(length));
    });
  }

  // ---------- the lattice of possible rooms ----------
  const lattice = new T.Group(); scene.add(lattice);
  const CELL = 3.4, N = 7, frame = [], threads = [], half = 1.05;
  const box = [];
  for (let a = 0; a < 8; a++) for (let b = 0; b < 3; b++) {
    if (a & (1 << b)) continue;
    const p = [(a & 1 ? half : -half), (a & 2 ? half : -half), (a & 4 ? half : -half)], q = [0, 1, 2].map((x) => ((a | (1 << b)) & (1 << x) ? half : -half));
    for (let n = 0; n < 4; n++) box.push(p.map((v, x) => v + (q[x] - v) * n / 4), p.map((v, x) => v + (q[x] - v) * (n + 1) / 4)); // short pieces can bend
  }
  const cells = [];
  for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) for (let k = -N * 2; k <= 2; k++) {
    const c = [i * CELL, 1.2 + j * CELL + CELL / 2, k * CELL - 1.5];
    if (rnd() < 0.5) for (const p of box) frame.push(c[0] + p[0], c[1] + p[1], c[2] + p[2]);
    if (rnd() < 0.3) cells.push(c);
  }
  const warped = [];
  // array: xyz pairs; tone: one colour, or a colour for every point
  const lines = (array, tone, opacity, amount, split = 0, parent = lattice) => {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(array, 3));
    let colours = tone;
    if (typeof tone === 'number') { const c = new T.Color(tone); colours = new Float32Array(array.length); for (let i = 0; i < array.length; i += 3) colours.set([c.r, c.g, c.b], i); }
    g.setAttribute('color', new T.Float32BufferAttribute(colours, 3));
    const m = new T.LineSegments(g, new T.ShaderMaterial({...WARP, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      uniforms: {time: {value: 0}, amount: {value: amount}, split: {value: split}, opacity: {value: opacity}}}));
    m.frustumCulled = false; warped.push(m); parent.add(m); return m;
  };
  const walls = lines(frame, 0x6673d9, 0.3, 0.9);
  const ghost = new T.LineSegments(walls.geometry, walls.material.clone()); ghost.frustumCulled = false; lattice.add(ghost); warped.push(ghost);
  ghost.material.uniforms.split.value = 0.13; ghost.material.uniforms.opacity.value = 0.12;
  // threads of time run from room to room
  for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) {
    const x = i * CELL + (rnd() - 0.5) * 1.2, y = 1.2 + j * CELL + CELL / 2 - half;
    for (let z = 2; z > -N * 2 * CELL; z -= 1.6) threads.push(x, y, z, x, y, z - 1.6);
  }
  const strings = lines(threads, 0xffc46b, 0.2, 0.75);

  // ---------- time, stretched out: every surface drawn into strips along three axes ----------
  // A clear hall is left around the open doors; the slabs wall it in and run on behind.
  const HALL = [[-19, 19], [-9, 12], [-43, 9]], SPAN = [[-34, 34], [-24, 28], [-72, 4]];
  const HUES = [0x8a6232, 0xc69650, 0xe9dcbc, 0x5b4128, 0x7c6a4a, 0x35606e, 0x6b7fd0, 0xd8c79a, 0x9a5a34, 0x8fd8c8];
  const strips = [];
  function slab(axis, a, b) {
    // a ribbon of parallel strips lying across one of the two other axes
    const [u, v] = [0, 1, 2].filter((x) => x !== axis), flat = rnd() < 0.5, width = rnd() < 0.3 ? 2.1 : 0.9;
    const base = HUES[Math.floor(rnd() * HUES.length)];
    for (let off = -width / 2; off < width / 2;) {
      const w = 0.014 + rnd() * rnd() * 0.12, at_ = [0, 0, 0];
      at_[u] = a + (flat ? off : 0); at_[v] = b + (flat ? 0 : off);
      off += w + 0.012 + rnd() * 0.05;
      const colour = new T.Color(rnd() < 0.72 ? base : HUES[Math.floor(rnd() * HUES.length)]).multiplyScalar(0.25 + rnd() * rnd() * 1.1);
      const inHall = at_[u] > HALL[u][0] && at_[u] < HALL[u][1] && at_[v] > HALL[v][0] && at_[v] < HALL[v][1];
      const from = SPAN[axis][0] + rnd() * 2, to = SPAN[axis][1] - rnd() * 2;
      for (const [x0, x1] of inHall ? [[from, HALL[axis][0] - rnd() * 1.4], [HALL[axis][1] + rnd() * 1.4, to]] : [[from, to]]) {
        if (x1 - x0 < 0.6) continue;
        const pos = at_.slice(); pos[axis] = (x0 + x1) / 2;
        const size = [0.012, 0.012, 0.012]; size[axis] = x1 - x0; size[flat ? u : v] = w;
        strips.push({pos, size, colour});
      }
    }
  }
  const gx = (i) => (i + 0.5) * CELL, gy = (j) => 1.2 + j * CELL, gz = (k) => (k + 0.5) * CELL - 1.5;
  for (let i = -8; i <= 7; i++) for (let j = -6; j <= 7; j++) if (rnd() < 0.22) slab(2, gx(i), gy(j));
  for (let j = -6; j <= 7; j++) for (let k = -17; k <= 0; k++) if (rnd() < 0.15) slab(0, gy(j), gz(k));
  for (let i = -8; i <= 7; i++) for (let k = -17; k <= 0; k++) if (rnd() < 0.14) slab(1, gx(i), gz(k));
  const bar = new T.BoxGeometry(1, 1, 1), dummy = new T.Object3D();
  // each strip is a loose thread or two now, short enough in its pieces to bend
  const strand = [], strandTone = [];
  strips.forEach(({pos, size, colour}) => {
    const axis = size.indexOf(Math.max(...size)), long = size[axis], parts = Math.max(1, Math.ceil(long / 1.8)), wide = [0, 1, 2].find((x) => x !== axis && size[x] > 0.0121);
    for (const side of wide === undefined || size[wide] < 0.07 ? [0] : [-0.5, 0.5]) for (let n = 0; n < parts; n++) for (const k of [n / parts, (n + 1) / parts]) {
      const q = pos.slice(); q[axis] += (k - 0.5) * long; if (side) q[wide] += side * size[wide];
      strand.push(...q); strandTone.push(colour.r, colour.g, colour.b);
    }
  });
  const slats = lines(strand, strandTone, 0.3, 0.85, 0.04);

  // ---------- the built part: solid striped beams beyond the hall, crossing at right angles ----------
  const bands = card(512, 8, (c) => {
    c.fillStyle = '#140d08'; c.fillRect(0, 0, 512, 8);
    const tones = ['#5d4022', '#8a6232', '#b98d4c', '#e6d5ab', '#3a2a18', '#6f6038', '#9a7048', '#f4ead0', '#2c5560', '#4a3a6a'];
    for (let x = 0; x < 512;) { const w = 2 + rnd() * rnd() * 26; c.fillStyle = tones[Math.floor(rnd() * (rnd() < 0.88 ? 7 : tones.length))]; c.fillRect(x, 0, w, 8); x += w + (rnd() < 0.5 ? 1 : 3); }
  });
  bands.wrapS = T.RepeatWrapping;
  const skin = {pos: [], uv: [], colour: []}, rims = [], rimShade = [];
  function beam(axis, a, b, wa, wb, from, to) {
    const [u, v] = [0, 1, 2].filter((x) => x !== axis), slide = rnd(), warm = 0.75 + rnd() * 0.5;
    const at_ = (pu, pv, pa) => { const q = [0, 0, 0]; q[u] = pu; q[v] = pv; q[axis] = pa; return q; };
    const fade = (q) => Math.max(0.07, Math.min(1, 1.35 - Math.hypot(q[0], q[1] - 1, q[2] + 4) / 24));
    const corners_ = [[a - wa / 2, b - wb / 2], [a + wa / 2, b - wb / 2], [a + wa / 2, b + wb / 2], [a - wa / 2, b + wb / 2]];
    const parts = Math.max(1, Math.ceil((to - from) / 5));
    corners_.forEach((p0, j) => {
      const p1 = corners_[(j + 1) % 4], across = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) / 3.2, light = [0.1, 0.3, 0.52, 0.18][j] * warm;
      for (let n = 0; n < parts; n++) {
        const x0 = from + (to - from) * n / parts, x1 = from + (to - from) * (n + 1) / parts;
        const quad = [[p0, x0, slide], [p1, x0, slide + across], [p1, x1, slide + across], [p0, x0, slide], [p1, x1, slide + across], [p0, x1, slide]];
        for (const [c, x, uu] of quad) { const q = at_(c[0], c[1], x), k = light * fade(q); skin.pos.push(...q); skin.uv.push(uu, 0.5); skin.colour.push(k, k, k); }
      }
    });
    // glowing edges, and a ring every few steps
    const glint = new T.Color([0x7f93ff, 0x8fa4ff, 0x6fe8c0, 0x9ff0d4, 0xffd27f][Math.floor(rnd() * 5)]);
    const line = (q0, q1) => { rims.push(...q0, ...q1); for (const q of [q0, q1]) { const k = fade(q); rimShade.push(glint.r * k, glint.g * k, glint.b * k); } };
    for (const c of corners_) for (let n = 0; n < parts; n++) line(at_(c[0], c[1], from + (to - from) * n / parts), at_(c[0], c[1], from + (to - from) * (n + 1) / parts));
    for (let n = 0; n <= parts; n++) { const x = from + (to - from) * n / parts; corners_.forEach((c, j) => line(at_(c[0], c[1], x), at_(corners_[(j + 1) % 4][0], corners_[(j + 1) % 4][1], x))); }
  }
  // floor and ceiling shelves, side walls: they all run away into the distance
  for (let x = -27; x <= 27; x += 3.6) {
    if (rnd() < 0.8) beam(2, x, -11.5 - rnd() * 2.5, 1.1 + rnd() * 1.4, 0.5 + rnd(), -70, 5);
    if (rnd() < 0.75) beam(2, x + 1.6, 14.5 + rnd() * 2.5, 1.1 + rnd() * 1.4, 0.5 + rnd(), -70, 5);
  }
  for (let y = -8; y <= 12; y += 2.8) for (const side of [-1, 1]) if (rnd() < 0.7) beam(2, side * (22 + rnd() * 4), y, 0.5 + rnd(), 0.7 + rnd() * 0.9, -70, 4);
  // crossbars at the back, and pillars
  for (const z of [-47, -54, -63]) {
    for (let y = -14; y <= 18; y += 3.4) if (rnd() < 0.48) beam(0, y, z + rnd() * 2, 0.6 + rnd(), 0.8 + rnd(), -34, 34);
    for (let x = -26; x <= 26; x += 4.4) if (rnd() < 0.46) beam(1, x + rnd(), z - 2, 0.9 + rnd() * 1.4, 0.7, -20, 24);
  }
  const built = new T.BufferGeometry(); built.setAttribute('position', new T.Float32BufferAttribute(skin.pos, 3));
  built.setAttribute('uv', new T.Float32BufferAttribute(skin.uv, 2)); built.setAttribute('color', new T.Float32BufferAttribute(skin.colour, 3));
  const solid = new T.Mesh(built, new T.MeshBasicMaterial({map: bands, vertexColors: true, side: T.DoubleSide, fog: false, transparent: true, depthWrite: false, blending: T.AdditiveBlending}));
  const rimLines = lines(rims, rimShade, 0.5, 1.1);
  lattice.add(solid);

  // sparks of code running along the edges
  const sparks = Array.from({length: 520}, (_, n) => {
    const axis = n % 3, a = Math.floor(rnd() * 16) - 8, b = Math.floor(rnd() * 14) - 6, k = -Math.floor(rnd() * 17);
    const pos = axis === 2 ? [gx(a), gy(b), 0] : axis === 0 ? [0, gy(b), gz(k)] : [gx(a), 0, gz(k)];
    return {axis, pos, speed: (0.9 + rnd() * 3.6) * (rnd() < 0.5 ? -1 : 1), phase: rnd(), long: 0.14 + rnd() * 0.7};
  });
  const spark = new T.InstancedMesh(bar, glow(0xffffff, {opacity: 0.95}), sparks.length);
  sparks.forEach((_, i) => spark.setColorAt(i, new T.Color([0xbfffe4, 0x8fa4ff, 0xffd27f, 0xfff4dc][i % 4])));
  spark.frustumCulled = false; lattice.add(spark);
  function runSparks(t) {
    sparks.forEach(({axis, pos, speed, phase, long}, i) => {
      const [lo, hi] = SPAN[axis], length = hi - lo, at_ = pos.slice();
      at_[axis] = lo + ((((phase * length + t * speed) % length) + length) % length);
      const inHall = [0, 1, 2].every((x) => at_[x] > HALL[x][0] && at_[x] < HALL[x][1]);
      const size = [0.026, 0.026, 0.026]; size[axis] = inHall ? long * 0.4 : long;
      dummy.position.set(...at_); dummy.scale.set(...size); dummy.updateMatrix(); spark.setMatrixAt(i, dummy.matrix);
    });
    spark.instanceMatrix.needsUpdate = true;
  }

  // six small ways a room can be: a door, a bed, a window, a ladder, a tree, a moon
  const doodles = [
    (c) => { c.strokeRect(44, 30, 40, 76); c.fillRect(72, 66, 5, 5); },
    (c) => { c.strokeRect(22, 70, 84, 22); c.strokeRect(22, 54, 20, 16); },
    (c) => { c.strokeRect(34, 30, 60, 54); c.beginPath(); c.moveTo(64, 30); c.lineTo(64, 84); c.moveTo(34, 57); c.lineTo(94, 57); c.stroke(); },
    (c) => { c.beginPath(); c.moveTo(46, 24); c.lineTo(38, 108); c.moveTo(82, 24); c.lineTo(90, 108); for (let y = 36; y < 100; y += 16) { c.moveTo(44, y); c.lineTo(84, y); } c.stroke(); },
    (c) => { c.beginPath(); c.moveTo(64, 108); c.lineTo(64, 60); c.stroke(); c.beginPath(); c.arc(64, 48, 26, 0, TAU); c.stroke(); },
    (c) => { c.beginPath(); c.arc(64, 62, 30, 0.6, TAU - 0.6); c.stroke(); c.beginPath(); c.arc(84, 62, 22, 1.9, TAU - 1.9, false); c.stroke(); },
  ].map((draw) => (c) => { c.strokeStyle = c.fillStyle = '#fff'; c.lineWidth = 7; draw(c); });
  // a few patterns of each are enough; each symbol gathers and scatters on its own time
  const patterns = doodles.map((draw) => [4, 5, 6].map((pitch) => strands(128, 128, draw, pitch)));
  const symbols = weave(cells.filter((_, i) => i % 3 === 0).map((c, i) => ({at: c, unit: 1.5 / 128, list: patterns[i % 6][Math.floor(i / 6) % 3], own: rnd(), hank: (i * 5 + Math.floor(i / 7)) % HANKS.length})),
    {thick: 0.03, haze: 0.034, stray: 0.15});
  lattice.add(symbols);

  // ---------- the few she will visit ----------
  const paint = {
    jung(c) {
      c.strokeStyle = '#e8c878'; c.lineWidth = 7; for (const r of [96, 62]) { c.beginPath(); c.arc(128, 150, r, 0, TAU); c.stroke(); }
      for (let i = 0; i < 8; i++) { c.save(); c.translate(128, 150); c.rotate(i * TAU / 8); c.strokeStyle = i % 2 ? '#c9a8ef' : '#ff9a86'; c.beginPath(); c.moveTo(0, -20); c.quadraticCurveTo(26, -58, 0, -94); c.quadraticCurveTo(-26, -58, 0, -20); c.stroke(); c.restore(); }
      c.fillStyle = '#fff4d6'; c.beginPath(); c.arc(128, 150, 14, 0, TAU); c.fill();
    },
    augustine(c) {
      c.fillStyle = '#d9b64a'; c.beginPath(); c.moveTo(128, 60); c.bezierCurveTo(150, 60, 148, 112, 172, 132); c.bezierCurveTo(196, 160, 168, 196, 128, 190); c.bezierCurveTo(88, 196, 60, 160, 84, 132); c.bezierCurveTo(108, 112, 106, 60, 128, 60); c.fill();
      c.strokeStyle = '#8fd07a'; c.lineWidth = 9; c.beginPath(); c.moveTo(128, 62); c.quadraticCurveTo(132, 40, 152, 30); c.stroke();
      c.fillStyle = '#f4efe2'; c.beginPath(); c.moveTo(128, 232); c.lineTo(56, 212); c.lineTo(62, 262); c.lineTo(128, 282); c.lineTo(194, 262); c.lineTo(200, 212); c.fill();
    },
    plato(c) {
      c.strokeStyle = '#ffe6b0'; c.lineWidth = 7; const ring = (r, turn) => Array.from({length: 5}, (_, i) => { const a = turn + i * TAU / 5; return [128 + Math.cos(a) * r, 160 + Math.sin(a) * r]; });
      const inner = ring(48, -Math.PI / 2), outer = ring(104, -Math.PI / 2);
      for (const p of [inner, outer]) { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.stroke(); }
      inner.forEach(([x, y], i) => { c.beginPath(); c.moveTo(x, y); c.lineTo(...outer[i]); c.stroke(); });
    },
    han(c) {
      c.strokeStyle = '#c9b28c'; c.lineWidth = 9; c.beginPath(); c.moveTo(128, 270); c.lineTo(128, 150); c.stroke(); c.fillStyle = '#8a6a48'; c.fillRect(82, 268, 92, 14);
      c.fillStyle = '#ff9a5a'; c.beginPath(); c.arc(128, 146, 9, 0, TAU); c.fill();
      c.strokeStyle = '#d8d2e8'; c.lineWidth = 5; c.beginPath(); c.moveTo(128, 134); c.bezierCurveTo(96, 108, 168, 90, 134, 66); c.bezierCurveTo(110, 48, 148, 36, 132, 22); c.stroke();
    },
    last(c) { c.save(); c.translate(28, 60); emblem(c, 200); c.restore(); },
    waiting(c) {
      c.fillStyle = '#c9b28c'; c.fillRect(0, 250, 256, 70);
      c.fillStyle = '#34506b'; c.fillRect(70, 190, 70, 14); c.fillRect(70, 130, 14, 74); c.fillRect(74, 200, 10, 70); c.fillRect(128, 200, 10, 70);
      c.fillStyle = '#f4efe2'; c.beginPath(); c.moveTo(150, 120); c.lineTo(214, 100); c.lineTo(188, 140); c.lineTo(178, 126); c.fill();
    },
    orbit(c) {
      c.fillStyle = '#0a1030'; c.beginPath(); c.arc(128, 128, 92, 0, TAU); c.fill();
      c.save(); c.clip(); c.fillStyle = '#3f8ff0'; c.beginPath(); c.arc(128, 290, 140, 0, TAU); c.fill(); c.restore();
      c.strokeStyle = '#d9c28a'; c.lineWidth = 12; c.beginPath(); c.arc(128, 128, 96, 0, TAU); c.stroke();
      c.fillStyle = '#f4efe2'; c.beginPath(); c.moveTo(128, 262); c.lineTo(62, 244); c.lineTo(68, 282); c.lineTo(128, 296); c.lineTo(188, 282); c.lineTo(194, 244); c.fill();
    },
    deck(c) {
      const g = c.createRadialGradient(106, 126, 6, 128, 148, 70); g.addColorStop(0, '#fff3c4'); g.addColorStop(1, '#a87420');
      c.fillStyle = g; c.beginPath(); c.arc(128, 148, 62, 0, TAU); c.fill();
      c.strokeStyle = '#8fa4ff'; c.lineWidth = 6; for (const r of [88, 108]) { c.beginPath(); c.ellipse(128, 148, r, r * 0.34, -0.3, 0, TAU); c.stroke(); }
      c.fillStyle = '#e9e0c8'; c.fillRect(70, 260, 116, 12);
    },
    empty(c) {
      c.strokeStyle = '#f1e7cf'; c.lineWidth = 14; c.lineCap = 'round'; c.beginPath(); c.arc(128, 150, 86, -1.9, 3.9); c.stroke();
      c.fillStyle = '#e9e0c8'; c.beginPath(); c.arc(128, 150, 52, -Math.PI / 2, Math.PI / 2); c.arc(128, 176, 26, Math.PI / 2, -Math.PI / 2); c.arc(128, 124, 26, Math.PI / 2, -Math.PI / 2, true); c.fill();
      c.strokeStyle = '#e9e0c8'; c.lineWidth = 3; c.beginPath(); c.arc(128, 150, 52, 0, TAU); c.stroke();
    },
    feeling(c) {
      c.strokeStyle = '#c9a8ef'; c.lineWidth = 5; c.lineCap = 'round';
      for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.2, x = 128 + Math.cos(a) * 96, y = 150 + Math.sin(a) * 108; c.beginPath(); c.moveTo(128, 150); c.quadraticCurveTo(128 + Math.cos(a + 0.5) * 54, 150 + Math.sin(a + 0.5) * 60, x, y); c.stroke(); c.beginPath(); c.arc(x, y, 6, 0, TAU); c.fillStyle = '#ffd9a8'; c.fill(); }
      c.fillStyle = '#ff7a68'; c.beginPath(); c.moveTo(128, 186); c.bezierCurveTo(62, 146, 84, 96, 128, 128); c.bezierCurveTo(172, 96, 194, 146, 128, 186); c.fill();
    },
    garden(c) { // an arch of roses over a path, and a small white fox on it
      c.strokeStyle = '#8fd07a'; c.lineWidth = 10; c.beginPath(); c.moveTo(48, 268); c.lineTo(48, 150); c.arc(128, 150, 80, Math.PI, TAU); c.lineTo(208, 268); c.stroke();
      c.fillStyle = '#ff9db8'; for (let i = 0; i <= 10; i++) { const a = Math.PI + i * Math.PI / 10; c.beginPath(); c.arc(128 + Math.cos(a) * 80, 150 + Math.sin(a) * 80, i % 2 ? 9 : 13, 0, TAU); c.fill(); }
      c.fillStyle = '#f7f1ff'; c.beginPath(); c.ellipse(132, 232, 34, 20, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(98, 212, 16, 0, TAU); c.fill(); c.beginPath(); c.moveTo(86, 202); c.lineTo(88, 180); c.lineTo(100, 198); c.lineTo(112, 180); c.lineTo(112, 204); c.fill();
      c.strokeStyle = '#8fd8ff'; c.lineWidth = 11; c.beginPath(); c.moveTo(164, 228); c.quadraticCurveTo(200, 210, 186, 178); c.stroke();
      c.fillStyle = '#e6d7c3'; for (const [x, y, r] of [[128, 272, 30], [102, 294, 22], [156, 296, 24]]) { c.beginPath(); c.ellipse(x, y, r, 8, 0, 0, TAU); c.fill(); }
    },
    piano(c) {
      c.fillStyle = '#f4efe2'; c.beginPath(); c.moveTo(48, 214); c.lineTo(48, 110); c.bezierCurveTo(70, 60, 150, 70, 156, 130); c.bezierCurveTo(162, 172, 220, 150, 212, 214); c.fill();
      c.fillRect(56, 214, 12, 56); c.fillRect(190, 214, 12, 56);
      for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#1b1638' : '#fff'; c.fillRect(52 + i * 10, 204, 9, 12); }
      c.fillStyle = '#ffd27f'; c.beginPath(); c.moveTo(150, 60); c.lineTo(214, 34); c.lineTo(188, 82); c.lineTo(178, 66); c.fill();
    },
  };
  const backs = {waiting: ['#e8dcc4', '#8f7a58'], orbit: ['#2a3568', '#0c1028'], deck: ['#3a2a58', '#140e28'], empty: ['#1b1740', '#08061a'], feeling: ['#3a1430', '#12061a'], piano: ['#4a1f45', '#160a1e'], last: ['#4a3a10', '#140f04'], jung: ['#2a1a4a', '#0c0818'], augustine: ['#43240f', '#140a05'], plato: ['#2a2c44', '#0a0a14'], han: ['#1c1c22', '#08080a'], garden: ['#5b4a8a', '#241a3e']};
  const doors = ROOMS.map((id) => {
    const group = new T.Group(); scene.add(group);
    const map = card(256, 320, (c) => {
      const g = c.createLinearGradient(0, 0, 0, 320); g.addColorStop(0, backs[id][0]); g.addColorStop(1, backs[id][1]);
      c.fillStyle = g; c.fillRect(0, 0, 256, 320); c.globalAlpha = 0.07; paint[id](c); c.globalAlpha = 1;
    });
    const picture = new T.Mesh(new T.PlaneGeometry(1, 1.25), new T.MeshBasicMaterial({map, transparent: true, fog: false}));
    // a frame that is never quite in one place
    const edges_ = new T.EdgesGeometry(new T.BoxGeometry(1.08, 1.33, 0.3)).attributes.position.array, bent = [];
    for (let i = 0; i < edges_.length; i += 6) for (let n = 0; n < 6; n++) for (const k of [n / 6, (n + 1) / 6]) for (let x = 0; x < 3; x++) bent.push(edges_[i + x] + (edges_[i + 3 + x] - edges_[i + x]) * k);
    const border = lines(bent, 0xffd27f, 0.9, 0.16, 0, group), twin = lines(bent, 0x6f8cff, 0.45, 0.2, 0.07, group);
    const halo = new T.Mesh(new T.PlaneGeometry(1.5, 1.75), glow(0xffb45e, {opacity: 0.12, fog: false})); halo.position.z = -0.2;
    group.add(halo, picture);
    // its sign, woven in front of it (the waiting room's floor stays painted)
    const sign = weave([{at: [0, 0, 0.03], unit: 1 / 256, list: strands(256, 320, paint[id], 5, (x, y) => id === 'waiting' && y >= 248), own: rnd()}],
      {thick: 0.0172, additive: false, stray: 0.07});
    sign.renderOrder = 2; group.add(sign);
    // the same room a moment earlier, and a moment before that
    const echo = [], shade = [], near = new T.Color(backs[id][0]).lerp(new T.Color(0xffc46b), 0.55);
    const push = (a, b, ka, kb) => { for (let n = 0; n < 8; n++) for (const u of [n / 8, (n + 1) / 8]) { echo.push(...a.map((v, x) => v + (b[x] - v) * u)); const k = ka + (kb - ka) * u; shade.push(near.r * k, near.g * k, near.b * k); } };
    const rim_ = [[-0.54, -0.66], [0.54, -0.66], [0.54, 0.66], [-0.54, 0.66]];
    for (let n = 1; n <= 12; n++) { const z = -0.25 - n * n * 0.07 - n * 0.28, k = 0.75 * Math.pow(0.8, n);
      rim_.forEach((c, j) => push([...c, z], [...rim_[(j + 1) % 4], z], k, k)); }
    for (let n = 0; n < 26; n++) {
      const side = n % 4, k = (n * 0.381) % 1, [a, b] = [rim_[side], rim_[(side + 1) % 4]];
      const x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k;
      push([x, y, -0.15], [x, y, -6 - (n % 7) * 2.2], 0.5, 0);
    }
    const past = lines(echo, shade, 0.5, 0.3, 0, scene);
    return {id, group, picture, border, twin, halo, past, sign};
  });
  PLACES.forEach((p, i) => doors[i].group.position.set(...p));
  // the room of Professor Damasio is the first thing she sees
  doors[4].halo.scale.setScalar(1.25);

  // ---------- flying ----------
  const hero = {pos: V(...HOME), vel: V(), facing: 0, speed: 0};
  let spread = 1; // narrower on an upright screen
  const at = (i) => V(PLACES[i][0] * spread, PLACES[i][1], PLACES[i][2]);
  const aimOf = (look) => V(-Math.sin(look.yaw) * Math.cos(look.pitch), Math.sin(look.pitch), -Math.cos(look.yaw) * Math.cos(look.pitch));
  function home(door = null) {
    hero.vel.set(0, 0, 0); hero.speed = 0; hero.facing = Math.PI; thrown = null;
    if (door === null) hero.pos.set(...HOME); else hero.pos.copy(at(door)).add(V(0, -0.5, 2.6));
  }
  // a room throws her out, back toward the middle of the hall
  let thrown = null;
  function eject(door, t) {
    home(null); hero.pos.copy(at(door)).add(V(0, -0.35, 0.9));
    hero.vel.set(0, 1.5, -6).sub(hero.pos).normalize().multiplyScalar(13); thrown = {door, t};
  }
  const burst = [0, 1, 2].map(() => { const m = new T.Mesh(new T.TorusGeometry(1, 0.03, 6, 72), glow(0xffd27f, {fog: false})); m.visible = false; scene.add(m); return m; });
  const turnTo = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
  // input: {f, s} from keys or the pad; goal: the door she was sent to. Returns the door she reached.
  function step(dt, input, look, goal, open) {
    const want = V();
    if (goal !== null) {
      const to = at(goal).add(V(0, -0.35, 0.35)), away = to.sub(hero.pos), d = away.length();
      want.copy(away).normalize().multiplyScalar(Math.min(11, 1.2 + d * 1.5));
      // the view swings round to where she is going
      look.yaw = turnTo(look.yaw, Math.atan2(-away.x, -away.z), 1 - Math.exp(-2.4 * dt));
      look.pitch += (Math.max(-0.5, Math.min(0.5, Math.asin(want.y / (want.length() || 1)) * 0.7)) - look.pitch) * (1 - Math.exp(-2 * dt));
    } else {
      const ahead = aimOf(look), right = V(Math.cos(look.yaw), 0, -Math.sin(look.yaw));
      want.addScaledVector(ahead, input.f).addScaledVector(right, input.s);
      if (want.lengthSq() > 0) want.normalize().multiplyScalar(6);
    }
    // no gravity and nothing to stop her: she coasts until she pushes again
    hero.vel.lerp(want, 1 - Math.exp(-(goal !== null ? 3 : want.lengthSq() > 0 ? 2.2 : 0.7) * dt));
    hero.pos.addScaledVector(hero.vel, dt);
    for (const [axis, lo, hi] of BOUNDS) {
      if (hero.pos[axis] < lo || hero.pos[axis] > hi) { hero.pos[axis] = Math.max(lo, Math.min(hi, hero.pos[axis])); hero.vel[axis] *= -0.35; }
    }
    hero.speed = hero.vel.length();
    for (let i = 0; i < doors.length; i++) {
      if (!open(i)) continue;
      if (thrown && i === thrown.door) continue;
      if (hero.pos.clone().add(V(0, 0.35, 0)).distanceTo(at(i)) < (goal === i ? 0.75 : goal === null ? 0.7 : 0) * Math.min(2, (SIZE[doors[i].id] || 1.25) / 1.4)) return i;
    }
    return null;
  }

  // loose paper turning over in the hall: nothing here falls
  const scrap = new T.BufferGeometry(); scrap.setAttribute('position', new T.Float32BufferAttribute([0, 0.09, 0, -0.08, -0.05, 0, 0, -0.02, 0.035, 0, 0.09, 0, 0, -0.02, 0.035, 0.08, -0.05, 0], 3)); scrap.computeVertexNormals();
  const papers = new T.InstancedMesh(scrap, new T.MeshStandardMaterial({color: 0xffffff, roughness: 0.7, side: T.DoubleSide, emissive: 0x221a10, flatShading: true}), 70);
  const loose = Array.from({length: papers.count}, (_, i) => ({at: [(rnd() - 0.5) * 13, -2.4 + rnd() * 7, 3 - rnd() * 14], spin: [rnd() - 0.5, rnd() - 0.5, rnd() - 0.5], phase: rnd() * TAU, size: 0.5 + rnd() * 1.1}));
  loose.forEach((_, i) => papers.setColorAt(i, new T.Color([0xf4efe2, 0xffd27f, 0xc9d4ff, 0xf4efe2][i % 4])));
  papers.frustumCulled = false; lattice.add(papers);
  function drift(t, still) {
    loose.forEach(({at: p, spin, phase, size}, i) => {
      const s = still * t;
      dummy.position.set(p[0] + Math.sin(s * 0.17 + phase) * 0.7, p[1] + Math.sin(s * 0.13 + phase * 2) * 0.55, p[2] + Math.cos(s * 0.11 + phase) * 0.6);
      dummy.rotation.set(phase + s * spin[0] * 0.9, phase * 2 + s * spin[1] * 0.9, s * spin[2] * 0.9); dummy.scale.setScalar(size); dummy.updateMatrix(); papers.setMatrixAt(i, dummy.matrix);
    });
    papers.instanceMatrix.needsUpdate = true; dummy.rotation.set(0, 0, 0);
  }
  const puffs = new T.InstancedMesh(new T.OctahedronGeometry(1), glow(0xffffff, {opacity: 0.8, fog: false}), 64); puffs.frustumCulled = false; scene.add(puffs);
  const mist = new T.Color();
  // jets: [{at, way}] in the world, one per nozzle
  function runExhaust(jets, power) {
    const t = runExhaust.time || 0, each = Math.floor(puffs.count / (jets.length || 1));
    let n = 0;
    for (const {at: p, way} of jets) for (let i = 0; i < each; i++, n++) {
      const age = (i / each + t * 1.7 + n * 0.013) % 1;
      dummy.position.copy(p).addScaledVector(way, 0.05 + age * (0.3 + power * 0.55));
      dummy.position.x += Math.sin(n * 12.9 + t * 7) * 0.05 * age; dummy.position.z += Math.cos(n * 7.3 + t * 6) * 0.05 * age;
      dummy.scale.setScalar(0.022 * (1 - age) + 0.004); dummy.updateMatrix(); puffs.setMatrixAt(n, dummy.matrix);
      puffs.setColorAt(n, mist.set(age < 0.35 ? 0xe8ffff : 0x5fd0ff).multiplyScalar(1 - age));
    }
    puffs.visible = n > 0; puffs.instanceMatrix.needsUpdate = true; if (puffs.instanceColor) puffs.instanceColor.needsUpdate = true;
  }

  // Draws the moment and returns where she is.
  function update(t, camera, reduced, look, goal, hover, status) {
    const still = reduced ? 0 : 1, tall = camera.aspect < 0.95;
    const dive = span(t, TESS.dive, TESS.inside), inside = span(t, TESS.dive + 0.8, TESS.inside + 0.4);
    const ready = span(t, TESS.inside - 0.6, TESS.choose);
    spread = tall ? 0.55 : 1;
    cube.visible = dive < 1 || status.whole > 0; turnCube(reduced ? 1.2 : t);
    if (status.whole > 0) { cube.position.copy(hero.pos).y += 0.35; cube.scale.setScalar(0.25 + 1.1 * (1 - status.whole)); gold.opacity = blue.opacity = 1; }
    else { cube.position.set(0, 1.2, 0); cube.scale.setScalar(span(t, 0, 1.2) * (1 + dive * dive * 7)); gold.opacity = blue.opacity = 1 - span(t, TESS.inside - 1, TESS.inside); }
    lattice.visible = inside > 0;
    for (const m of warped) m.material.uniforms.time.value = reduced ? 0 : t;
    walls.material.uniforms.opacity.value = 0.2 * inside; ghost.material.uniforms.opacity.value = 0.11 * inside; solid.material.color.setScalar(inside * 0.16); rimLines.material.uniforms.opacity.value = 0.34 * inside; strings.material.uniforms.opacity.value = (0.17 + 0.08 * Math.sin(t * 1.7) * still) * inside;
    slats.material.uniforms.opacity.value = (0.24 + 0.06 * Math.sin(t * 0.8) * still) * inside;
    spark.material.opacity = 0.95 * inside; if (inside > 0) runSparks(reduced ? 3 : t);
    symbols.material.uniforms.time.value = reduced ? 0 : t; symbols.material.uniforms.calm.value = reduced ? 1 : 0; symbols.material.uniforms.opacity.value = inside;

    // the view: behind her, turned by dragging
    const dir = aimOf(look), dist = tall ? 4.6 : 3.5;
    const eye = hero.pos.clone().addScaledVector(dir, -dist); eye.y += 0.75;
    eye.set(Math.max(-23, Math.min(23, eye.x)), Math.max(-10, Math.min(14, eye.y)), Math.max(-46, eye.z));
    const aim = hero.pos.clone().addScaledVector(dir, 2.2); aim.y += 0.45;
    const front = V(0, 1.35, tall ? 7.4 : 5.6), middle = V(0, 1.3, 0);
    camera.up.set(0, 1, 0);
    camera.position.copy(front).lerp(eye, ready); camera.lookAt(middle.lerp(aim, ready));

    doors.forEach((d, i) => {
      const come = span(t, TESS.choose - 1.2 + i * 0.12, TESS.choose + i * 0.12), known = status.open(i), last = d.id === 'last';
      d.group.visible = come > 0 && (!last || known);
      d.group.position.copy(at(i)).y += Math.sin(t * 0.9 + i * 1.3) * 0.08 * still;
      const lit = goal === i || hover === i;
      d.group.scale.setScalar(come * (SIZE[d.id] || 1.25) * (lit ? 1.12 : 1));
      d.group.rotation.y = Math.atan2(camera.position.x - d.group.position.x, camera.position.z - d.group.position.z);
      d.halo.material.opacity = (lit ? 0.55 : d.id === 'feeling' ? 0.24 + 0.14 * Math.sin(t * 2.4) * still : 0.16) * (known ? 1 : 0.3);
      d.picture.material.opacity = (lit ? 0.75 : 0.45) * (known ? 1 : 0.6);
      d.border.material.uniforms.opacity.value = known ? 0.75 : 0.28; d.twin.material.uniforms.opacity.value = known ? 0.4 : 0.14;
      const u = d.sign.material.uniforms; u.time.value = reduced ? 0 : t; u.opacity.value = known ? 0.8 : 0.4;
      // an open sign mostly holds together, and settles when it is chosen; a locked one keeps coming apart
      u.calm.value = reduced ? 1 : lit ? 0.7 : known ? 0.12 : 0; u.warp.value = reduced ? 0 : lit ? 0.5 : 1.25;
      d.past.visible = d.group.visible; d.past.position.copy(d.group.position); d.past.scale.set(d.group.scale.x, d.group.scale.y, Math.max(0.01, come));
      d.past.material.uniforms.opacity.value = (lit ? 0.75 : 0.34) * (known ? 1 : 0.4);
    });
    const since = thrown ? t - thrown.t : 9;
    burst.forEach((m, i) => { const k = clamp((since - i * 0.16) / 1.1); m.visible = !!thrown && k > 0 && k < 1; if (!m.visible) return;
      m.position.copy(at(thrown.door)); m.scale.setScalar(0.4 + k * 4.5); m.material.opacity = (1 - k) * 0.8; m.lookAt(camera.position); });

    const come = span(t, TESS.inside - 0.6, TESS.choose + 0.4);
    const toCamera = Math.atan2(-(camera.position.x - hero.pos.x), -(camera.position.z - hero.pos.z));
    const heading = hero.speed > 0.4 ? Math.atan2(-hero.vel.x, -hero.vel.z) : toCamera;
    hero.facing = turnTo(hero.facing, heading, 0.14);
    drift(t, still); runExhaust.time = t;
    if (thrown && since > 2.2) thrown = null;
    return {thrown: thrown ? 1 - span(since, 0, 2.2) : 0, visible: come > 0, x: hero.pos.x + Math.sin(t * 0.43) * 0.14 * still, y: hero.pos.y - (1 - come) * 1.6 + Math.sin(t * 0.61 + 1) * 0.16 * still, z: hero.pos.z + Math.sin(t * 0.33) * 0.1 * still, h: hero.facing, speed: hero.speed};
  }

  return {scene, update, step, home, eject, doors, hero, exhaust: runExhaust};
}
