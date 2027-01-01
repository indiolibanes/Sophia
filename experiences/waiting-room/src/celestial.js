// The sky the ship flies through is made of her own story: the moon folded out of
// the room's paper, the brass ball, the paper bird, her tail, the book's margins and
// the star on her forehead. All of it is drawn here, on canvases, for this piece.
const TAU = Math.PI * 2;
const seeded = (n) => () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
const surface = (size) => { const el = document.createElement('canvas'); el.width = el.height = size; return [el, el.getContext('2d')]; };
const path = (c, points, close = true) => { c.beginPath(); points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); if (close) c.closePath(); };
function glow(c, x, y, r, rgb, a) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
}
// smooth noise, summed over octaves: the grain of rock, gas and dust
function noise(seed) {
  const next = seeded(seed), table = Float32Array.from({ length: 4096 }, () => next());
  const at = (x, y) => table[((x & 63) | ((y & 63) << 6))];
  const value = (x, y) => {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v);
    return (at(i, j) * (1 - su) + at(i + 1, j) * su) * (1 - sv) + (at(i, j + 1) * (1 - su) + at(i + 1, j + 1) * su) * sv;
  };
  return (x, y, octaves = 5) => { let sum = 0, amp = 0.5; for (let o = 0; o < octaves; o++) { sum += value(x, y) * amp; x = x * 2.03 + 17; y = y * 2.03 + 9; amp *= 0.5; } return sum; };
}
const mix = (a, b, k) => a + (b - a) * k;
const clamp = (v) => Math.max(0, Math.min(1, v));
const smooth = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
// paint pixel by pixel; `shade` answers [r, g, b, alpha 0..1] or nothing
function pixels(c, size, shade) {
  const img = c.createImageData(size, size), d = img.data;
  for (let y = 0, i = 0; y < size; y++) for (let x = 0; x < size; x++, i += 4) {
    const p = shade(x, y); if (!p) continue;
    d[i] = p[0]; d[i + 1] = p[1]; d[i + 2] = p[2]; d[i + 3] = p[3] * 255;
  }
  c.putImageData(img, 0, 0);
}
// a star as a long exposure shows it: a hard core, a soft halo and, if bright, spikes
function star(c, x, y, r, rgb = '255,244,222', spikes = 0) {
  glow(c, x, y, r * 4, rgb, 0.5); glow(c, x, y, r * 1.7, '255,255,255', 0.95);
  if (!spikes) return;
  for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
    const g = c.createLinearGradient(x, y, x + dx * spikes, y + dy * spikes);
    g.addColorStop(0, `rgba(${rgb},.85)`); g.addColorStop(1, `rgba(${rgb},0)`);
    c.strokeStyle = g; c.lineWidth = Math.max(0.8, r * 0.34); c.beginPath(); c.moveTo(x, y); c.lineTo(x + dx * spikes, y + dy * spikes); c.stroke();
  }
}
// faint field stars, mostly tiny, in the colours stars really have
const TINTS = ['255,255,255', '196,214,255', '255,226,190', '255,204,170'];
function field(c, size, n, seed, spread = 0.5) {
  const next = seeded(seed);
  for (let i = 0; i < n; i++) {
    const a = next() * TAU, r = Math.sqrt(next()) * size * spread, x = size / 2 + Math.cos(a) * r, y = size / 2 + Math.sin(a) * r, big = next();
    c.fillStyle = `rgba(${TINTS[(next() * 4) | 0]},${(0.25 + next() * 0.7) * (1 - r / (size * spread) * 0.7)})`;
    c.fillRect(x, y, big > 0.96 ? 2.2 : 1.1, big > 0.96 ? 2.2 : 1.1);
  }
}

// a moon with craters, maria and a terminator; the creases of its folding still show
function foldedMoon() {
  const [el, c] = surface(360), R = 120, rough = noise(47), next = seeded(47);
  const craters = Array.from({ length: 90 }, (_, i) => {
    const u = next() * 2 - 1, a = next() * TAU, w = Math.sqrt(1 - u * u);
    return { x: w * Math.cos(a), y: w * Math.sin(a), r: i < 5 ? 0.13 + next() * 0.09 : 0.015 + next() ** 2 * 0.075 };
  }).sort((a, b) => b.r - a.r);
  const creases = [[-0.9, 0.35], [0.4, 0.95], [1.9, -0.7], [2.8, 0.15]].map(([a, off]) => [Math.cos(a), Math.sin(a), off]);
  const light = [-0.72, -0.34, 0.6];
  pixels(c, 360, (px, py) => {
    const x = (px - 180) / R, y = (py - 180) / R, rr = x * x + y * y;
    if (rr > 1.02) return null;
    const z = Math.sqrt(Math.max(0, 1 - rr));
    let height = 0, albedo = 0.62 + (rough(x * 9 + 5, y * 9 + 5) - 0.5) * 0.42, bx = 0, by = 0;
    albedo -= smooth(0.47, 0.62, rough(x * 1.7 + 31, y * 1.7 + 12)) * 0.26; // the dark seas
    for (const k of craters) {
      const dx = x - k.x, dy = y - k.y, d = Math.hypot(dx, dy) / k.r;
      if (d > 1.5) continue;
      const slope = d < 1 ? d * 0.9 : -Math.exp(-(d - 1) * 5) * 0.75;
      bx += (dx / (d * k.r || 1)) * slope; by += (dy / (d * k.r || 1)) * slope;
      albedo += Math.exp(-((d - 1) ** 2) * 22) * 0.1; height += d < 1 ? -0.03 : 0;
    }
    bx += (rough(x * 26, y * 26, 3) - 0.5) * 0.9; by += (rough(x * 26 + 40, y * 26 + 40, 3) - 0.5) * 0.9;
    let crease = 0;
    for (const [ux, uy, off] of creases) { const d = x * ux + y * uy - off; crease += Math.exp(-d * d * 2600); bx += Math.sign(d) * Math.exp(-Math.abs(d) * 9) * 0.07 * ux; by += Math.sign(d) * Math.exp(-Math.abs(d) * 9) * 0.07 * uy; }
    let nx = x - bx * 0.42, ny = y - by * 0.42, nz = z + 0.02; const m = Math.hypot(nx, ny, nz); nx /= m; ny /= m; nz /= m;
    const lit = clamp(nx * light[0] + ny * light[1] + nz * light[2]), v = clamp((albedo + height) * (0.07 + 1.35 * Math.pow(lit, 0.85)) + crease * 0.08 * lit);
    return [v * 248, v * 240, v * 228, clamp((1.01 - Math.sqrt(rr)) * R)];
  });
  c.globalCompositeOperation = 'destination-over';
  glow(c, 166, 172, 175, '168,176,226', 0.22); field(c, 360, 90, 5);
  return el;
}

// a banded giant of brass-coloured cloud, its ring casting and receiving shadow
function brassPlanet() {
  const [el, c] = surface(360), R = 80, cloud = noise(83), tilt = -0.34, flatness = 0.26;
  const ca = Math.cos(tilt), sa = Math.sin(tilt), light = [-0.62, -0.5, 0.6];
  const stops = [[0, [110, 78, 40]], [0.22, [214, 174, 104]], [0.38, [238, 212, 158]], [0.52, [172, 120, 62]], [0.68, [226, 188, 120]], [0.84, [146, 104, 58]], [1, [84, 62, 40]]];
  const band = (k) => { let i = 1; while (i < stops.length - 1 && stops[i][0] < k) i++; const [a, from] = stops[i - 1], [b, to] = stops[i], t = clamp((k - a) / (b - a)); return from.map((v, j) => mix(v, to[j], t)); };
  const ring = (u, v) => { // u, v in the tilted frame, in planet radii
    const r = Math.hypot(u, v / flatness); if (r < 1.28 || r > 2.08) return 0;
    const lanes = 0.55 + 0.45 * Math.sin(r * 41) * 0.5 + (cloud(r * 26, 3.5, 3) - 0.5) * 1.2;
    return clamp(lanes) * smooth(1.28, 1.4, r) * (1 - smooth(1.98, 2.08, r)) * (r > 1.72 && r < 1.78 ? 0.08 : 1);
  };
  pixels(c, 360, (px, py) => {
    const x = (px - 180) / R, y = (py - 180) / R, u = x * ca + y * sa, v = -x * sa + y * ca, rr = x * x + y * y;
    let out = null;
    if (rr <= 1.02) {
      const z = Math.sqrt(Math.max(0, 1 - rr)), lat = (v + z * flatness * 0.6) + (cloud(u * 3 + 9, v * 11, 5) - 0.5) * 0.17;
      const col = band(clamp(0.5 + lat * 0.5)), storm = Math.exp(-(((u - 0.35) / 0.2) ** 2 + ((v - 0.34) / 0.085) ** 2));
      const lit = clamp(x * light[0] + y * light[1] + z * light[2]), shade = 0.06 + 1.18 * Math.pow(lit, 0.8) * (0.55 + 0.45 * Math.pow(z, 0.35));
      const ringShadow = ring(u + 0.16, v + 0.2) * 0.62; // the ring's shadow across the clouds
      out = [...col.map((val, j) => clamp((val + storm * [60, 34, 10][j]) / 255 * shade * (1 - ringShadow)) * 255), clamp((1.012 - Math.sqrt(rr)) * R)];
    }
    const a = ring(u, v);
    if (a > 0 && (v > 0 || rr > 1.0)) { // the near side of the ring passes in front
      const behind = u * 0.9 + v * 2.2 > 0 && Math.abs(-u * 0.55 + v * 3) < 1 && u > 0.2 ? 0.28 : 1; // the planet's shadow on it
      const col = [206 * behind, 184 * behind, 148 * behind], k = a * 0.92;
      out = out ? [mix(out[0], col[0], k), mix(out[1], col[1], k), mix(out[2], col[2], k), Math.max(out[3], k)] : [...col, k];
    }
    return out;
  });
  c.globalCompositeOperation = 'destination-over';
  glow(c, 170, 170, 170, '255,196,120', 0.16); field(c, 360, 90, 9);
  return el;
}

// gas following a curve, torn by dust, with young stars inside it
function cloudOn(c, size, seed, density) {
  const grain = noise(seed), warp = noise(seed + 7);
  const layer = document.createElement('canvas'); layer.width = layer.height = size;
  pixels(layer.getContext('2d'), size, (x, y) => {
    const wx = x + (warp(x / 46, y / 46) - 0.5) * 92, wy = y + (warp(x / 46 + 30, y / 46 + 30) - 0.5) * 92;
    const base = density(wx, wy); if (!base || base.a < 0.004) return null;
    const puff = grain(wx / 30, wy / 30, 6), dust = smooth(0.5, 0.68, grain(wx / 21 + 60, wy / 21 + 60, 4));
    const a = clamp(base.a * (0.1 + 2.5 * Math.pow(puff, 2.2)) * (1 - dust * 0.72));
    const hot = clamp((puff - 0.52) * 3.2);
    return [mix(base.rgb[0], 255, hot * 0.6), mix(base.rgb[1], 250, hot * 0.6), mix(base.rgb[2], 255, hot * 0.5), a];
  });
  c.drawImage(layer, 0, 0);
}
function tailNebula() {
  const [el, c] = surface(420), next = seeded(163);
  const at = (k) => { const a = 2.5 - k * 4.3, r = 148 - k * 70; return [214 + Math.cos(a) * r, 222 - Math.sin(a) * r]; };
  const spine = Array.from({ length: 48 }, (_, i) => [...at(i / 47), i / 47]);
  field(c, 420, 320, 12);
  cloudOn(c, 420, 163, (x, y) => {
    let best = 1e9, k = 0; for (const [sx, sy, sk] of spine) { const d = (x - sx) ** 2 + (y - sy) ** 2; if (d < best) { best = d; k = sk; } }
    const wide = 16 + Math.sin(k * Math.PI * 0.92) * 38, a = Math.exp(-best / (wide * wide));
    const tip = smooth(0.68, 0.88, k), core = clamp(1 - Math.sqrt(best) / wide);
    const rgb = [mix(mix(62, 168, core), 240, tip), mix(mix(84, 124, core), 226, tip), mix(236, 214, tip)];
    return { a: a * 0.95, rgb };
  });
  for (let i = 0; i < 140; i++) { const k = next(), [x, y] = at(k), w = 12 + Math.sin(k * Math.PI) * 34; star(c, x + (next() - 0.5) * w * 2, y + (next() - 0.5) * w * 2, 0.5 + next() ** 3 * 1.5, TINTS[(next() * 4) | 0]); }
  const chain = [0.04, 0.17, 0.3, 0.38, 0.52, 0.66, 0.8, 0.95].map((k, i) => { const [x, y] = at(k); return [x + ((i % 2) * 2 - 1) * 13, y + (((i + 1) % 3) - 1) * 9]; });
  c.strokeStyle = 'rgba(255,226,170,.22)'; c.lineWidth = 1; path(c, chain, false); c.stroke();
  chain.forEach(([x, y], i) => star(c, x, y, i % 3 ? 2 : 3.4, '255,226,168', i % 3 ? 0 : 26));
  return el;
}

// a constellation as an atlas photographs it: stars of every magnitude joined by hairlines
function paperBird() {
  const [el, c] = surface(420), next = seeded(71);
  const at = {
    beak: [44, 176], head: [88, 122], crown: [110, 156], breast: [168, 262], wing: [190, 36],
    far: [300, 82], back: [272, 244], tail: [390, 108], keel: [222, 322], shoulder: [216, 222],
  };
  const lines = [['beak', 'head'], ['head', 'crown'], ['crown', 'beak'], ['crown', 'breast'], ['breast', 'wing'], ['wing', 'back'], ['back', 'far'], ['far', 'shoulder'], ['shoulder', 'back'], ['back', 'tail'], ['tail', 'keel'], ['keel', 'breast'], ['breast', 'shoulder']];
  field(c, 420, 520, 21);
  cloudOn(c, 420, 71, (x, y) => ({ a: 0.24 * Math.exp(-(((x - 210) * 0.6 + (y - 200) * 0.8) ** 2) / 2600 - ((x - 210) ** 2 + (y - 190) ** 2) / 42000), rgb: [128, 132, 214] }));
  c.strokeStyle = 'rgba(190,208,255,.3)'; c.lineWidth = 1;
  for (const [a, b] of lines) { // the line stops short of each star, as charts draw it
    const [x0, y0] = at[a], [x1, y1] = at[b], d = Math.hypot(x1 - x0, y1 - y0), gx = (x1 - x0) / d * 9, gy = (y1 - y0) / d * 9;
    c.beginPath(); c.moveTo(x0 + gx, y0 + gy); c.lineTo(x1 - gx, y1 - gy); c.stroke();
  }
  const magnitude = { beak: 2.2, head: 1.7, crown: 1.5, breast: 3.6, wing: 3.1, far: 2.1, back: 2.4, tail: 2.9, keel: 1.6, shoulder: 1.9 };
  const colour = { breast: '255,214,170', wing: '188,210,255', tail: '255,236,200' };
  for (const [name, [x, y]] of Object.entries(at)) star(c, x, y, magnitude[name], colour[name] ?? TINTS[(next() * 2) | 0], magnitude[name] > 2.8 ? 30 : 0);
  return el;
}

// two lobes of gas like an open book, with fine filaments where the notes would be
function marginNebula() {
  const [el, c] = surface(420), grain = noise(911), next = seeded(911);
  field(c, 420, 360, 33);
  cloudOn(c, 420, 911, (x, y) => {
    const dx = Math.abs(x - 210) / 168, dy = (y - 258 + Math.sin(Math.min(1, dx) * Math.PI) * 34) / (34 + 62 * Math.sin(Math.min(1, dx * 0.9) * Math.PI));
    const a = Math.exp(-dy * dy * 1.3) * (1 - smooth(0.74, 1.06, dx)) * smooth(0.02, 0.12, dx);
    const warm = clamp(1 - dx * 1.5);
    return { a: a * 0.92, rgb: [mix(72, 238, warm), mix(122, 170, warm), mix(228, 150, warm)] };
  });
  c.lineWidth = 0.9;
  for (const side of [-1, 1]) for (let row = 0; row < 7; row++) {
    c.strokeStyle = `rgba(255,226,180,${0.1 + grain(row * 3.1, side + 4) * 0.22})`; c.beginPath();
    for (let v = 18; v < 150 - row * 5; v += 3) { const y = 232 + row * 11 - Math.sin((v / 168) * Math.PI) * 32 + (grain(v / 13, row * 2 + side * 7) - 0.5) * 16; if (v === 18) c.moveTo(210 + side * v, y); else c.lineTo(210 + side * v, y); }
    c.stroke();
  }
  star(c, 210, 248, 3.2, '255,232,200', 38);
  for (let i = 0; i < 70; i++) { const k = next(); star(c, 210 + (next() - 0.5) * (90 + k * 250), 236 - k * 196, 0.5 + (1 - k) * next() * 1.6, i % 4 ? '255,230,190' : '196,214,255'); }
  return el;
}

// the four-pointed star of her forehead, as a bright star seen through a telescope
function foreheadStar() {
  const [el, c] = surface(420);
  field(c, 420, 260, 55);
  cloudOn(c, 420, 229, (x, y) => { const r = Math.hypot(x - 210, y - 210); return { a: 0.5 * Math.exp(-(((r - 104) / 42) ** 2)) + 0.5 * Math.exp(-((r / 60) ** 2)), rgb: r > 80 ? [150, 150, 226] : [255, 208, 142] }; });
  glow(c, 210, 210, 150, '255,204,130', 0.3); glow(c, 210, 210, 62, '255,236,196', 0.85); glow(c, 210, 210, 22, '255,255,255', 1);
  c.globalCompositeOperation = 'lighter';
  for (const [angle, reach, width] of [[-Math.PI / 2, 200, 5], [Math.PI / 2, 200, 5], [0, 128, 4], [Math.PI, 128, 4], [0.7854, 52, 1.6], [2.356, 52, 1.6], [3.927, 52, 1.6], [5.498, 52, 1.6]]) {
    const x = 210 + Math.cos(angle) * reach, y = 210 + Math.sin(angle) * reach, g = c.createLinearGradient(210, 210, x, y);
    g.addColorStop(0, 'rgba(255,250,232,.95)'); g.addColorStop(0.3, 'rgba(255,214,140,.5)'); g.addColorStop(1, 'rgba(255,196,107,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(x, y); c.lineTo(210 - Math.sin(angle) * width, 210 + Math.cos(angle) * width); c.lineTo(210 + Math.sin(angle) * width, 210 - Math.cos(angle) * width); c.fill();
  }
  c.globalCompositeOperation = 'source-over';
  return el;
}

const BODIES = [
  { size: 3.6, glow: false, paint: foldedMoon },
  { size: 4.4, glow: false, paint: brassPlanet },
  { size: 5.6, glow: true, paint: tailNebula },
  { size: 5.0, glow: true, paint: paperBird },
  { size: 5.4, glow: true, paint: marginNebula },
  { size: 5.2, glow: true, paint: foreheadStar },
];
const STEP = 2.3, LIFE = 5.4;

export function buildCelestial(T, space) {
  const canvases = [];
  const planes = BODIES.map((body) => {
    const plane = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({
      transparent: true, depthWrite: false, blending: body.glow ? T.AdditiveBlending : T.NormalBlending,
    }));
    plane.visible = false; space.add(plane); return plane;
  });
  // Painting takes a moment on a phone, so it is done one body at a time.
  function canvas(i) {
    if (!canvases[i]) {
      canvases[i] = BODIES[i].paint();
      const map = new T.CanvasTexture(canvases[i]); map.colorSpace = T.SRGBColorSpace;
      planes[i].material.map = map; planes[i].material.needsUpdate = true;
    }
    return canvases[i];
  }
  const forward = new T.Vector3(), right = new T.Vector3(), up = new T.Vector3();
  // t: seconds into the passage. Returns the index of the body nearest the middle.
  function update(t, camera, reduced) {
    camera.getWorldDirection(forward); right.setFromMatrixColumn(camera.matrixWorld, 0); up.setFromMatrixColumn(camera.matrixWorld, 1);
    let nearest = null, best = 0.34;
    planes.forEach((plane, i) => {
      const k = (t - i * STEP) / LIFE;
      plane.visible = k > 0 && k < 1;
      if (!plane.visible) return;
      canvas(i);
      // they cross from ahead to behind, the way the ship is pointing
      const far = 23 - 11 * k, halfH = Math.tan((camera.fov * Math.PI) / 360) * far, halfW = halfH * camera.aspect;
      const x = (1.3 - 2.6 * k) * halfW, y = ((i % 2 ? -0.28 : 0.34) + (reduced ? 0 : 0.1 * (0.5 - k))) * halfH;
      plane.position.copy(camera.position).addScaledVector(forward, far).addScaledVector(right, x).addScaledVector(up, y);
      plane.quaternion.copy(camera.quaternion);
      plane.scale.setScalar(BODIES[i].size);
      plane.material.opacity = Math.min(1, k * 7, (1 - k) * 7);
      plane.renderOrder = i;
      if (Math.abs(k - 0.5) < best) { best = Math.abs(k - 0.5); nearest = i; }
    });
    return nearest;
  }
  const hide = () => planes.forEach((plane) => { plane.visible = false; });
  return { update, hide, canvas, count: BODIES.length };
}
