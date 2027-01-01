// The place between the rooms: a hypercube turning in four dimensions, then an
// endless lattice of rooms that could have been. A few are lit; those are the ones
// she visits. A nod to the tesseract of popular physics and film, drawn from scratch.
const TAU = Math.PI * 2;
const clamp = (x) => Math.max(0, Math.min(1, x));
const span = (t, a, b) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };

// seconds: the hypercube, the dive into it, and the moment a room can be chosen
export const TESS = {dive: 3.4, inside: 5.8, choose: 6.4, fly: 1.5};
export const ROOMS = ['waiting', 'orbit', 'deck', 'empty', 'feeling', 'piano', 'last'];
// where each open room hangs in the lattice; she has to fly to it
const PLACES = [[-5.6, 1.5, -4.2], [5.4, 3.9, -7.4], [-3.4, -1.5, -10], [3.6, -1.3, -3.6], [0, 3.7, -7.6], [6.4, 1.2, -12.2], [0, 2.1, -2.8]];
const HOME = [0, 0.6, 1.6];

// A symbol is never drawn: it is woven out of loose strands that gather, hold and let go.
const LOOM = {
  vertexShader: `
    uniform float time, calm, haze;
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
const HANKS = [[0xffc46b, 0xffe8b8, 0xd8893a], [0x8fa4ff, 0xc4ceff, 0x5a6ad0], [0x8fe8c8, 0xd2fff0, 0x3fa98c], [0xd8a8ff, 0xf0dcff, 0x9a62cc], [0xff9a86, 0xffd0c2, 0xc85a4a], [0xf4ead0, 0xffffff, 0xb9ab8a]];
const rgb = (hex) => [(hex >> 16 & 255) / 255, (hex >> 8 & 255) / 255, (hex & 255) / 255];

export function buildTesseract(T, {card, emblem}) {
  const scene = new T.Scene(); scene.background = new T.Color(0x05040c); scene.fog = new T.FogExp2(0x05040c, 0.064);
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
      uniforms: {time: {value: 0}, calm: {value: 0}, opacity: {value: 0}, haze: {value: haze}}});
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
  const CELL = 2.6, N = 7, frame = [], threads = [], half = 0.82;
  const box = [];
  for (let a = 0; a < 8; a++) for (let b = 0; b < 3; b++) {
    if (a & (1 << b)) continue;
    for (const v of [a, a | (1 << b)]) box.push([(v & 1 ? half : -half), (v & 2 ? half : -half), (v & 4 ? half : -half)]);
  }
  const cells = [];
  for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) for (let k = -N * 2; k <= 2; k++) {
    const c = [i * CELL, 1.2 + j * CELL + CELL / 2, k * CELL - 1.5];
    for (const p of box) frame.push(c[0] + p[0], c[1] + p[1], c[2] + p[2]);
    if (rnd() < 0.3) cells.push(c);
  }
  const lines = (array, color, opacity) => {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(array, 3));
    const m = new T.LineSegments(g, new T.LineBasicMaterial({color, transparent: true, opacity, depthWrite: false, blending: T.AdditiveBlending}));
    lattice.add(m); return m;
  };
  const walls = lines(frame, 0x6673d9, 0.3);
  // threads of time run from room to room
  for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) {
    const x = i * CELL + (rnd() - 0.5) * 1.2, y = 1.2 + j * CELL + CELL / 2 - half;
    threads.push(x, y, 2, x, y, -N * 2 * CELL);
  }
  const strings = lines(threads, 0xffc46b, 0.22);

  // ---------- time, stretched out: every surface drawn into strips along three axes ----------
  // A clear hall is left around the open doors; the slabs wall it in and run on behind.
  const HALL = [[-6.9, 6.9], [-2.4, 4.9], [-11.5, 9]], SPAN = [[-21, 21], [-15, 17], [-42, 4]];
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
  for (let i = -6; i <= 5; i++) for (let j = -4; j <= 5; j++) if (rnd() < 0.42) slab(2, gx(i), gy(j));
  for (let j = -4; j <= 5; j++) for (let k = -10; k <= 0; k++) if (rnd() < 0.36) slab(0, gy(j), gz(k));
  for (let i = -6; i <= 5; i++) for (let k = -10; k <= 0; k++) if (rnd() < 0.34) slab(1, gx(i), gz(k));
  const bar = new T.BoxGeometry(1, 1, 1), dummy = new T.Object3D();
  const slats = new T.InstancedMesh(bar, glow(0xffffff, {opacity: 0.6}), strips.length);
  strips.forEach(({pos, size, colour}, i) => {
    dummy.position.set(...pos); dummy.scale.set(...size); dummy.updateMatrix();
    slats.setMatrixAt(i, dummy.matrix); slats.setColorAt(i, colour);
  });
  lattice.add(slats);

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
  for (let x = -14.3; x <= 14.4; x += 2.6) {
    if (rnd() < 0.8) beam(2, x, -4.7 - rnd() * 1.3, 1.1 + rnd() * 1.2, 0.5 + rnd(), -40, 5);
    if (rnd() < 0.75) beam(2, x + 1.2, 7.2 + rnd() * 1.5, 1.1 + rnd() * 1.2, 0.5 + rnd(), -40, 5);
    if (rnd() < 0.5) beam(2, x, -9 - rnd() * 2, 1.8, 1.2, -40, 2);
  }
  for (let y = -3.4; y <= 6; y += 1.9) for (const side of [-1, 1]) if (rnd() < 0.7) beam(2, side * (9.2 + rnd() * 2.6), y, 0.5 + rnd(), 0.7 + rnd() * 0.9, -40, 4);
  // crossbars at the back, and pillars
  for (const z of [-16.5, -22, -29, -36]) {
    for (let y = -7; y <= 10; y += 2.4) if (rnd() < 0.48) beam(0, y, z + rnd() * 2, 0.6 + rnd(), 0.8 + rnd(), -22, 22);
    for (let x = -14; x <= 14; x += 3.4) if (rnd() < 0.46) beam(1, x + rnd(), z - 2, 0.9 + rnd() * 1.4, 0.7, -14, 16);
  }
  for (const side of [-1, 1]) for (let z = -12; z <= -1; z += 4.4) beam(1, side * (10.6 + rnd() * 2.2), z, 0.9 + rnd(), 0.8 + rnd(), -12, 14);
  const built = new T.BufferGeometry(); built.setAttribute('position', new T.Float32BufferAttribute(skin.pos, 3));
  built.setAttribute('uv', new T.Float32BufferAttribute(skin.uv, 2)); built.setAttribute('color', new T.Float32BufferAttribute(skin.colour, 3));
  const solid = new T.Mesh(built, new T.MeshBasicMaterial({map: bands, vertexColors: true, side: T.DoubleSide, fog: false}));
  const edging = new T.BufferGeometry(); edging.setAttribute('position', new T.Float32BufferAttribute(rims, 3)); edging.setAttribute('color', new T.Float32BufferAttribute(rimShade, 3));
  const rimLines = new T.LineSegments(edging, new T.LineBasicMaterial({vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false}));
  lattice.add(solid, rimLines);

  // sparks of code running along the edges
  const sparks = Array.from({length: 320}, (_, n) => {
    const axis = n % 3, a = Math.floor(rnd() * 12) - 6, b = Math.floor(rnd() * 10) - 4, k = -Math.floor(rnd() * 9);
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
    {thick: 0.032, haze: 0.056});
  lattice.add(symbols);

  // ---------- the few she will visit ----------
  const paint = {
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
    piano(c) {
      c.fillStyle = '#f4efe2'; c.beginPath(); c.moveTo(48, 214); c.lineTo(48, 110); c.bezierCurveTo(70, 60, 150, 70, 156, 130); c.bezierCurveTo(162, 172, 220, 150, 212, 214); c.fill();
      c.fillRect(56, 214, 12, 56); c.fillRect(190, 214, 12, 56);
      for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#1b1638' : '#fff'; c.fillRect(52 + i * 10, 204, 9, 12); }
      c.fillStyle = '#ffd27f'; c.beginPath(); c.moveTo(150, 60); c.lineTo(214, 34); c.lineTo(188, 82); c.lineTo(178, 66); c.fill();
    },
  };
  const backs = {waiting: ['#e8dcc4', '#8f7a58'], orbit: ['#2a3568', '#0c1028'], deck: ['#3a2a58', '#140e28'], empty: ['#1b1740', '#08061a'], feeling: ['#3a1430', '#12061a'], piano: ['#4a1f45', '#160a1e'], last: ['#4a3a10', '#140f04']};
  const doors = ROOMS.map((id) => {
    const group = new T.Group(); scene.add(group);
    const map = card(256, 320, (c) => {
      const g = c.createLinearGradient(0, 0, 0, 320); g.addColorStop(0, backs[id][0]); g.addColorStop(1, backs[id][1]);
      c.fillStyle = g; c.fillRect(0, 0, 256, 320); c.globalAlpha = 0.2; paint[id](c); c.globalAlpha = 1;
    });
    const picture = new T.Mesh(new T.PlaneGeometry(1, 1.25), new T.MeshBasicMaterial({map, transparent: true, fog: false}));
    const border = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1.08, 1.33, 0.3)), new T.LineBasicMaterial({color: 0xffd27f, transparent: true, fog: false}));
    const halo = new T.Mesh(new T.PlaneGeometry(1.5, 1.75), glow(0xffb45e, {opacity: 0.12, fog: false})); halo.position.z = -0.2;
    group.add(halo, picture, border);
    // its sign, woven in front of it (the waiting room's floor stays painted)
    const sign = weave([{at: [0, 0, 0.03], unit: 1 / 256, list: strands(256, 320, paint[id], 5, (x, y) => id === 'waiting' && y >= 248), own: rnd()}],
      {thick: 0.0172, additive: false, stray: 0.07});
    sign.renderOrder = 2; group.add(sign);
    // the same room a moment earlier, and a moment before that
    const echo = [], shade = [], near = new T.Color(backs[id][0]).lerp(new T.Color(0xffc46b), 0.55);
    const push = (a, b, ka, kb) => { echo.push(...a, ...b); for (const k of [ka, kb]) shade.push(near.r * k, near.g * k, near.b * k); };
    const rim_ = [[-0.54, -0.66], [0.54, -0.66], [0.54, 0.66], [-0.54, 0.66]];
    for (let n = 1; n <= 12; n++) { const z = -0.25 - n * n * 0.07 - n * 0.28, k = 0.75 * Math.pow(0.8, n);
      rim_.forEach((c, j) => push([...c, z], [...rim_[(j + 1) % 4], z], k, k)); }
    for (let n = 0; n < 26; n++) {
      const side = n % 4, k = (n * 0.381) % 1, [a, b] = [rim_[side], rim_[(side + 1) % 4]];
      const x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k;
      push([x, y, -0.15], [x, y, -6 - (n % 7) * 2.2], 0.5, 0);
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(echo, 3)); g.setAttribute('color', new T.Float32BufferAttribute(shade, 3));
    const past = new T.LineSegments(g, new T.LineBasicMaterial({vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending}));
    scene.add(past);
    return {id, group, picture, border, halo, past, sign};
  });
  PLACES.forEach((p, i) => doors[i].group.position.set(...p));
  // the room of Professor Damasio is the first thing she sees
  doors[4].halo.scale.setScalar(1.35);

  // ---------- flying ----------
  const hero = {pos: V(...HOME), vel: V(), facing: 0, speed: 0};
  let spread = 1; // narrower on an upright screen
  const at = (i) => V(PLACES[i][0] * spread, PLACES[i][1], PLACES[i][2]);
  const aimOf = (look) => V(-Math.sin(look.yaw) * Math.cos(look.pitch), Math.sin(look.pitch), -Math.cos(look.yaw) * Math.cos(look.pitch));
  function home(door = null) {
    hero.vel.set(0, 0, 0); hero.speed = 0; hero.facing = Math.PI;
    if (door === null) hero.pos.set(...HOME); else hero.pos.copy(at(door)).add(V(0, -0.5, 2.6));
  }
  const turnTo = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
  // input: {f, s} from keys or the pad; goal: the door she was sent to. Returns the door she reached.
  function step(dt, input, look, goal, open) {
    const want = V();
    if (goal !== null) {
      const to = at(goal).add(V(0, -0.35, 0.35)), away = to.sub(hero.pos), d = away.length();
      want.copy(away).normalize().multiplyScalar(Math.min(5.2, 1.2 + d * 1.6));
      // the view swings round to where she is going
      look.yaw = turnTo(look.yaw, Math.atan2(-away.x, -away.z), 1 - Math.exp(-2.4 * dt));
      look.pitch += (Math.max(-0.5, Math.min(0.5, Math.asin(want.y / (want.length() || 1)) * 0.7)) - look.pitch) * (1 - Math.exp(-2 * dt));
    } else {
      const ahead = aimOf(look), right = V(Math.cos(look.yaw), 0, -Math.sin(look.yaw));
      want.addScaledVector(ahead, input.f).addScaledVector(right, input.s);
      if (want.lengthSq() > 0) want.normalize().multiplyScalar(3.4);
    }
    // no gravity and nothing to stop her: she coasts until she pushes again
    hero.vel.lerp(want, 1 - Math.exp(-(goal !== null ? 3 : want.lengthSq() > 0 ? 2.2 : 0.7) * dt));
    hero.pos.addScaledVector(hero.vel, dt);
    for (const [axis, lo, hi] of [['x', -7.4, 7.4], ['y', -2.9, 5.2], ['z', -13, 4]]) {
      if (hero.pos[axis] < lo || hero.pos[axis] > hi) { hero.pos[axis] = Math.max(lo, Math.min(hi, hero.pos[axis])); hero.vel[axis] *= -0.35; }
    }
    hero.speed = hero.vel.length();
    for (let i = 0; i < doors.length; i++) {
      if (!open(i)) continue;
      if (hero.pos.clone().add(V(0, 0.35, 0)).distanceTo(at(i)) < (goal === i ? 0.75 : goal === null ? 0.7 : 0)) return i;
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
    walls.material.opacity = 0.18 * inside; solid.material.color.setScalar(inside); rimLines.material.opacity = 0.62 * inside; strings.material.opacity = (0.18 + 0.08 * Math.sin(t * 1.7) * still) * inside;
    slats.material.opacity = (0.3 + 0.05 * Math.sin(t * 0.8) * still) * inside;
    spark.material.opacity = 0.95 * inside; if (inside > 0) runSparks(reduced ? 3 : t);
    symbols.material.uniforms.time.value = reduced ? 0 : t; symbols.material.uniforms.calm.value = reduced ? 1 : 0; symbols.material.uniforms.opacity.value = inside;

    // the view: behind her, turned by dragging
    const dir = aimOf(look), dist = tall ? 4.6 : 3.5;
    const eye = hero.pos.clone().addScaledVector(dir, -dist); eye.y += 0.75;
    eye.set(Math.max(-7.7, Math.min(7.7, eye.x)), Math.max(-3.2, Math.min(5.7, eye.y)), Math.max(-14, eye.z));
    const aim = hero.pos.clone().addScaledVector(dir, 2.2); aim.y += 0.45;
    const front = V(0, 1.35, tall ? 7.4 : 5.6), middle = V(0, 1.3, 0);
    camera.up.set(0, 1, 0);
    camera.position.copy(front).lerp(eye, ready); camera.lookAt(middle.lerp(aim, ready));

    doors.forEach((d, i) => {
      const come = span(t, TESS.choose - 1.2 + i * 0.12, TESS.choose + i * 0.12), known = status.open(i), last = d.id === 'last';
      d.group.visible = come > 0 && (!last || known);
      d.group.position.copy(at(i)).y += Math.sin(t * 0.9 + i * 1.3) * 0.08 * still;
      const lit = goal === i || hover === i;
      d.group.scale.setScalar(come * (d.id === 'feeling' ? 1.5 : 1.25) * (lit ? 1.15 : 1));
      d.group.rotation.y = Math.atan2(camera.position.x - d.group.position.x, camera.position.z - d.group.position.z);
      d.halo.material.opacity = (lit ? 0.55 : d.id === 'feeling' ? 0.24 + 0.14 * Math.sin(t * 2.4) * still : 0.16) * (known ? 1 : 0.3);
      d.picture.material.opacity = known ? 1 : 0.42;
      d.border.material.opacity = known ? 1 : 0.35;
      const u = d.sign.material.uniforms; u.time.value = reduced ? 0 : t; u.opacity.value = known ? 1 : 0.5;
      // an open sign mostly holds together, and settles when it is chosen; a locked one keeps coming apart
      u.calm.value = reduced || lit ? 1 : known ? 0.62 : 0.15;
      d.past.visible = d.group.visible; d.past.position.copy(d.group.position); d.past.scale.set(d.group.scale.x, d.group.scale.y, Math.max(0.01, come));
      d.past.material.opacity = (lit ? 0.9 : 0.5) * (known ? 1 : 0.4);
    });

    const come = span(t, TESS.inside - 0.6, TESS.choose + 0.4);
    const toCamera = Math.atan2(-(camera.position.x - hero.pos.x), -(camera.position.z - hero.pos.z));
    const heading = hero.speed > 0.4 ? Math.atan2(-hero.vel.x, -hero.vel.z) : toCamera;
    hero.facing = turnTo(hero.facing, heading, 0.14);
    drift(t, still); runExhaust.time = t;
    return {visible: come > 0, x: hero.pos.x + Math.sin(t * 0.43) * 0.14 * still, y: hero.pos.y - (1 - come) * 1.6 + Math.sin(t * 0.61 + 1) * 0.16 * still, z: hero.pos.z + Math.sin(t * 0.33) * 0.1 * still, h: hero.facing, speed: hero.speed};
  }

  return {scene, update, step, home, doors, hero, exhaust: runExhaust};
}
