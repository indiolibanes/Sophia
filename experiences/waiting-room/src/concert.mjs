// The piano room: a grand piano on a stage adrift among her constellations. The tall
// Sophia plays, every key going down when its note sounds; the small one listens from a
// crescent behind the instrument. The view circles them slowly and can be turned by hand.

export const CONCERT = {lead: 4, end: 74, marks: [0.8, 10, 24, 63]};

const BLACK = [1, 3, 6, 8, 10];
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };

export function buildConcert(T, {sophias, notes, celestial}) {
  const scene = new T.Scene(); scene.background = new T.Color(0x070a1c); scene.fog = new T.Fog(0x070a1c, 6, 16);
  const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  scene.add(new T.HemisphereLight(0xc4d4ff, 0x2a1c40, 1.5));
  const warm = new T.DirectionalLight(0xffe0b4, 2.0); warm.position.set(-2, 3, 1); scene.add(warm);
  const cool = new T.DirectionalLight(0x8fa6ff, 2.2); cool.position.set(2, 2, 3); scene.add(cool);
  const heart = new T.PointLight(0xffb860, 0.2, 2.5); heart.position.set(0, 0.62, 0.55); scene.add(heart);

  const std = (color, more) => new T.MeshStandardMaterial({color, roughness: 0.6, metalness: 0.1, ...more});
  const lacquer = std(0x0c0a16, {roughness: 0.22, metalness: 0.35}), gold = std(0xd9ab5a, {roughness: 0.3, metalness: 0.75, emissive: 0x3a2508});
  const ivory = std(0xf4efe2, {roughness: 0.35}), ebony = std(0x14101c, {roughness: 0.3});
  const litRight = std(0xffe2a6, {emissive: 0xffa930, emissiveIntensity: 0.9}), litLeft = std(0xbfdcff, {emissive: 0x2f7dff, emissiveIntensity: 0.9});
  const box = (parent, material, w, h, d, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), material); m.position.set(x, y, z); parent.add(m); return m; };
  const rod = (parent, material, a, b, r) => { const m = new T.Mesh(new T.CylinderGeometry(r, r, a.distanceTo(b), 8), material); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); parent.add(m); return m; };

  function dot(rgb) {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(0.35, `rgba(${rgb},.45)`); g.addColorStop(1, `rgba(${rgb},0)`);
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  }
  const soft = (map, size, opacity = 1) => { const s = new T.Sprite(new T.SpriteMaterial({map, transparent: true, opacity, depthWrite: false, blending: T.AdditiveBlending, fog: false})); s.scale.setScalar(size); return s; };
  const amber = dot('255,198,110'), azure = dot('110,170,255'), white = dot('236,240,255');

  // ---------- the instrument ----------
  const piano = new T.Group(); scene.add(piano);
  const W = 0.0146, KEY_Y = 0.432, KEY_Z = 0.17, HALF = 26 * W;
  const keys = new Map(), xOf = new Map();
  for (let midi = 21, white_ = 0; midi <= 108; midi++) {
    const black = BLACK.includes(midi % 12), x = black ? (26 - white_) * W : (25.5 - white_) * W;
    const key = black ? box(piano, ebony, W * 0.56, 0.011, 0.056, x, KEY_Y + 0.008, KEY_Z + 0.064) : box(piano, ivory, W * 0.93, 0.012, 0.096, x, KEY_Y - 0.004, KEY_Z + 0.046);
    key.userData = {y: key.position.y, plain: black ? ebony : ivory}; keys.set(midi, key); xOf.set(midi, x);
    if (!black) white_++;
  }
  box(piano, lacquer, HALF * 2 + 0.07, 0.04, 0.12, 0, KEY_Y - 0.032, KEY_Z + 0.05);
  box(piano, gold, HALF * 2 + 0.07, 0.004, 0.004, 0, KEY_Y - 0.014, KEY_Z - 0.01);
  for (const s of [-1, 1]) box(piano, lacquer, 0.034, 0.075, 0.125, s * (HALF + 0.018), KEY_Y - 0.002, KEY_Z + 0.05);
  box(piano, lacquer, HALF * 2 + 0.07, 0.1, 0.03, 0, KEY_Y + 0.02, KEY_Z + 0.126);
  // the case: straight along the bass, curved along the treble
  const FRONT = KEY_Z + 0.14, H = HALF + 0.035;
  const outline = (inset = 0) => {
    const s = new T.Shape(), h = H - inset;
    s.moveTo(h, inset); s.lineTo(h, 0.84 - inset);
    s.bezierCurveTo(h - 0.02, 1.02 - inset, 0.05, 1.04 - inset, 0.0, 0.82 - inset);
    s.bezierCurveTo(-0.06, 0.54 - inset, -h, 0.62 - inset, -h, 0.28 - inset);
    s.lineTo(-h, inset); s.closePath(); return s;
  };
  const slab = (shape, depth, y, material, holes) => {
    if (holes) shape.holes.push(holes);
    const m = new T.Mesh(new T.ExtrudeGeometry(shape, {depth, bevelEnabled: false, curveSegments: 40}), material);
    m.rotation.x = Math.PI / 2; m.position.set(0, y, FRONT); return m;
  };
  piano.add(slab(outline(), 0.11, 0.47, lacquer, outline(0.03)), slab(outline(), 0.012, 0.366, lacquer), slab(outline(), 0.008, 0.476, gold, outline(0.012)));
  piano.add(slab(outline(0.032), 0.008, 0.43, std(0x8a6326, {metalness: 0.7, roughness: 0.55, emissive: 0x2a1b06})));
  const strings = [];
  for (let i = 0; i < 56; i++) { const k = i / 55, x = H - 0.07 - k * (H * 2 - 0.14); strings.push(x, 0.437, FRONT + 0.06, x * 0.86, 0.437, FRONT + 0.4 + 0.52 * Math.pow(1 - k, 0.8)); }
  const wire = new T.BufferGeometry(); wire.setAttribute('position', new T.Float32BufferAttribute(strings, 3));
  const wires = new T.LineSegments(wire, new T.LineBasicMaterial({color: 0xffd9a0, transparent: true, opacity: 0.5})); piano.add(wires);
  // the lid, hinged along the bass side and raised towards the treble
  const hinge = new T.Group(); hinge.position.set(H, 0.48, 0); piano.add(hinge);
  // (its own copies of the paint, so it can turn to glass when it comes between her and the view)
  const lidPaint = [lacquer.clone(), gold.clone()];
  for (const m of lidPaint) m.transparent = true;
  const lid = slab(outline(), 0.014, 0.014, lidPaint[0]); lid.position.x = -H; hinge.add(lid);
  const lidGold = slab(outline(), 0.002, 0.0155, lidPaint[1], outline(0.008)); lidGold.position.x = -H; hinge.add(lidGold);
  hinge.rotation.z = -0.62;
  rod(piano, gold, V(-H + 0.06, 0.47, FRONT + 0.16), V(H - (H * 2 - 0.06) * Math.cos(0.62), 0.48 + (H * 2 - 0.06) * Math.sin(0.62), FRONT + 0.16), 0.005);
  // legs, lyre and pedals
  for (const [x, z] of [[H - 0.05, FRONT - 0.06], [-H + 0.05, FRONT - 0.06], [0.2, FRONT + 0.86]]) { rod(piano, lacquer, V(x, 0.37, z), V(x, 0.03, z), 0.022); const foot = new T.Mesh(new T.SphereGeometry(0.022, 12, 8), gold); foot.position.set(x, 0.022, z); piano.add(foot); }
  for (const x of [-0.035, 0, 0.035]) { rod(piano, gold, V(x, 0.37, FRONT + 0.03), V(x, 0.045, FRONT + 0.03), 0.004); box(piano, gold, 0.016, 0.006, 0.05, x, 0.03, FRONT - 0.005); }
  // her music: a page of little staves and one star
  const page = (() => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 300; const x = c.getContext('2d');
    x.fillStyle = '#f6efdc'; x.fillRect(0, 0, 512, 300); x.strokeStyle = '#4a4368'; x.lineWidth = 1.2;
    for (let s = 0; s < 4; s++) { for (let l = 0; l < 5; l++) { x.beginPath(); x.moveTo(24, 62 + s * 62 + l * 7); x.lineTo(488, 62 + s * 62 + l * 7); x.stroke(); }
      for (let n = 0; n < 22; n++) { const px = 40 + n * 20, py = 62 + s * 62 + 14 + Math.sin(n * 1.7 + s * 2.1) * 17; x.fillStyle = '#241f3d'; x.beginPath(); x.ellipse(px, py, 5, 3.6, -0.4, 0, Math.PI * 2); x.fill(); x.beginPath(); x.moveTo(px + 4.4, py); x.lineTo(px + 4.4, py - 22); x.stroke(); } }
    x.fillStyle = '#241f3d'; x.font = "italic 30px Georgia,serif"; x.textAlign = 'center'; x.fillText('Op. 25 · n. 11', 256, 38);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  })();
  const sheet = new T.Mesh(new T.PlaneGeometry(0.25, 0.146), new T.MeshBasicMaterial({map: page, color: 0xd8d2c4, side: T.DoubleSide}));
  sheet.position.set(0, 0.57, FRONT + 0.06); sheet.rotation.set(0.24, Math.PI, 0); piano.add(sheet);
  box(piano, lacquer, 0.29, 0.012, 0.03, 0, 0.49, FRONT + 0.045);
  // the bench
  const bench = new T.Group(); scene.add(bench);
  box(bench, std(0x5a1838, {roughness: 0.85}), 0.34, 0.036, 0.16, 0, 0.262, -0.005);
  bench.position.z = -0.055;
  box(bench, gold, 0.35, 0.006, 0.17, 0, 0.243, -0.005);
  for (const x of [-0.15, 0.15]) for (const z of [-0.065, 0.055]) rod(bench, lacquer, V(x, 0.24, z), V(x * 1.06, 0.01, z * 1.15), 0.009);

  // ---------- the stage and what turns about it ----------
  const floor = new T.Mesh(new T.CylinderGeometry(1.45, 1.38, 0.07, 96), std(0x14122e, {roughness: 0.4, metalness: 0.35})); floor.position.set(0, -0.036, 0.4); scene.add(floor);
  for (const [r, tube] of [[1.45, 0.009], [1.18, 0.003], [0.74, 0.003]]) { const ring = new T.Mesh(new T.TorusGeometry(r, tube, 8, 128), gold); ring.rotation.x = Math.PI / 2; ring.position.set(0, 0.002, 0.4); scene.add(ring); }
  const lanterns = [];
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, s = soft(amber, 0.15, 0.85); s.position.set(Math.cos(a) * 1.34, 0.06, 0.4 + Math.sin(a) * 1.34); scene.add(s); lanterns.push(s); }
  const halos = [3.4, 3.9, 4.5].map((r, i) => {
    const g = new T.Group(); g.position.set(0, 0.5, 0.4); scene.add(g);
    const tilt = new T.Group(); tilt.rotation.set(0.22 - i * 0.2, 0, -0.16 + i * 0.17); g.add(tilt);
    const ring = new T.Mesh(new T.TorusGeometry(r, 0.0035, 6, 200), new T.MeshBasicMaterial({color: [0xe9c17a, 0x8fb4ff, 0xbb94ee][i], transparent: true, opacity: 0.6, fog: false})); ring.rotation.x = Math.PI / 2; tilt.add(ring);
    for (let k = 0; k < 30; k++) { const a = k / 30 * Math.PI * 2, b = soft([amber, azure, white][i], k % 5 ? 0.05 : 0.14); b.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); tilt.add(b); }
    return g;
  });
  const spots = [], tones = [];
  let seed = 25;
  const next = () => ((seed = (seed * 48271) % 2147483647) / 2147483647);
  for (let i = 0; i < 2600; i++) { const v = V(next() - 0.5, next() - 0.5, next() - 0.5).normalize().multiplyScalar(7 + next() * 5); spots.push(v.x, v.y, v.z + 0.4); const t = next(); tones.push(t > 0.7 ? 1 : 0.76, t > 0.85 ? 0.78 : 0.84, t > 0.7 ? 0.7 : 1); }
  const sky = new T.BufferGeometry(); sky.setAttribute('position', new T.Float32BufferAttribute(spots, 3)); sky.setAttribute('color', new T.Float32BufferAttribute(tones, 3));
  scene.add(new T.Points(sky, new T.PointsMaterial({size: 0.04, vertexColors: true, fog: false})));
  // her constellations hang far off, one in each quarter of the sky
  const far = [];
  function hang() {
    if (far.length || !celestial) return;
    for (const [i, x, y, z, size] of [[0, 5.6, 2.2, 4.2, 2.1], [1, -6.2, 0.9, -3.4, 2.8], [3, 1.4, 3.1, 7.4, 3.6], [4, -4.6, 1.6, 6.2, 3.4], [2, 3.2, 0.6, -6.6, 3.2]]) {
      const map = new T.CanvasTexture(celestial.canvas(i)); map.colorSpace = T.SRGBColorSpace;
      const s = new T.Sprite(new T.SpriteMaterial({map, transparent: true, depthWrite: false, fog: false})); s.position.set(x, y, z); s.scale.setScalar(size); scene.add(s); far.push(s);
    }
  }
  // the crescent the small one sits on
  const moonSeat = new T.Group(); scene.add(moonSeat); // (outside the circle the view travels, so that she never stands in its way)
  moonSeat.position.set(2.25, 1.02, 0.85);
  {
    const s = new T.Shape(); s.absarc(0, 0, 0.22, Math.PI * 1.04, Math.PI * 1.96, false); s.quadraticCurveTo(0, -0.07, Math.cos(Math.PI * 1.04) * 0.22, Math.sin(Math.PI * 1.04) * 0.22);
    const m = new T.Mesh(new T.ExtrudeGeometry(s, {depth: 0.045, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3, curveSegments: 40}), std(0xf4d794, {emissive: 0x8a6420, emissiveIntensity: 0.7, roughness: 0.4}));
    m.position.set(0, 0.17, -0.022); moonSeat.add(m);
    const glow = soft(amber, 0.62, 0.35); glow.position.y = 0.02; moonSeat.add(glow);
  }

  // ---------- the notes ----------
  const hands = [[], []];
  for (const n of notes) hands[n.hand].push(n);
  // where each hand is, sampled thirty times a second and eased both ways
  const RATE = 30, LENGTH = Math.ceil((notes[notes.length - 1].at + 4) * RATE);
  const track = hands.map((list, hand) => {
    const xs = new Float32Array(LENGTH); let last = hand ? -0.09 : 0.11, from = 0;
    for (let i = 0; i < LENGTH; i++) {
      const s = i / RATE; let sum = 0, weight = 0;
      while (from < list.length && list[from].at < s - 0.25) from++;
      for (let j = from; j < list.length && list[j].at < s + 0.3; j++) { const w = Math.exp(-(((list[j].at - s - 0.03) / 0.13) ** 2)); sum += xOf.get(list[j].pitch) * w; weight += w; }
      if (weight > 0.05) last = sum / weight;
      xs[i] = last;
    }
    for (let i = 1; i < LENGTH; i++) xs[i] = xs[i - 1] + (xs[i] - xs[i - 1]) * 0.55;
    for (let i = LENGTH - 2; i >= 0; i--) xs[i] = xs[i + 1] + (xs[i] - xs[i + 1]) * 0.55;
    return xs;
  });
  const handX = (h, s) => { const f = clamp(s * RATE, 0, LENGTH - 2), i = Math.floor(f); return track[h][i] + (track[h][i + 1] - track[h][i]) * (f - i); };
  function touch(h, s) { // 1 as a finger lands, easing out; and how long since the hand last played
    let press = 0, since = 9;
    for (const n of hands[h]) { const d = s - n.at; if (d < -0.12) break; if (d > 1.6) continue; press = Math.max(press, smooth(-0.1, 0, d) * (1 - smooth(Math.min(0.22, n.length), Math.min(0.22, n.length) + 0.14, d)) * (0.6 + n.loud * 0.5)); if (d >= 0) since = Math.min(since, d); }
    return {press, since};
  }
  // light leaves the keys as they sound
  const SPARKS = 220;
  const sparkSets = [azure, amber].map((map) => {
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(new Float32Array(SPARKS * 3), 3));
    const points = new T.Points(geo, new T.PointsMaterial({map, size: 0.052, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false})); points.frustumCulled = false; scene.add(points); return points;
  });

  function play(s, reduced) {
    for (const key of keys.values()) { key.position.y = key.userData.y; key.material = key.userData.plain; }
    const counts = [0, 0];
    for (const n of notes) {
      const d = s - n.at;
      if (d < 0) break;
      if (d < Math.max(0.09, n.length)) { const key = keys.get(n.pitch); key.position.y = key.userData.y - 0.0045; key.material = n.hand ? litRight : litLeft; }
      if (d < 2.4 && counts[n.hand] < SPARKS && !reduced) {
        const at = sparkSets[n.hand].geometry.attributes.position, j = counts[n.hand]++, drift = n.pitch * 2.39;
        at.setXYZ(j, xOf.get(n.pitch) + Math.sin(drift + d * 2.2) * d * 0.06, KEY_Y + 0.02 + d * (0.2 + n.loud * 0.22), KEY_Z + 0.03 + Math.cos(drift) * d * 0.09);
      }
    }
    sparkSets.forEach((p, h) => { p.geometry.setDrawRange(0, counts[h]); p.geometry.attributes.position.needsUpdate = true; });
  }

  function pianist(s, t, reduced) {
    const a = sophias.anime; if (a.root.parent !== scene) scene.add(a.root);
    a.root.visible = true; a.root.scale.setScalar(1); a.root.position.set(0, 0, -0.058); a.root.rotation.set(0, 0, 0); a.glow.value = 0;
    a.sit(0.282);
    const xl = handX(1 - 1, s), xr = handX(1, s), middle = (xl + xr) / 2, both = [touch(0, s), touch(1, s)];
    const playing = smooth(-1.6, -0.3, s - notes[0].at) * (1 - smooth(notes[notes.length - 1].at + 1.2, notes[notes.length - 1].at + 3, s));
    const storm = smooth(19, 22, s) * (1 - smooth(63, 66, s)), sway = reduced ? 0 : Math.sin(t * (1.1 + storm)) * (0.035 + storm * 0.015);
    a.spin('Spine', 1, 0, 0, 0.07 + storm * 0.07 + (both[0].press + both[1].press) * 0.018 * storm);
    a.spin('Spine1', 0, 0, 1, -middle * 0.55 + sway);
    a.spin('Neck', 1, 0, 0, 0.14); a.spin('Head', 1, 0, 0, 0.2 - storm * 0.08 - smooth(66, 69, s) * 0.3);
    a.spin('Head', 0, 1, 0, -middle * 0.9 * playing); a.spin('Head', 0, 0, 1, sway * 1.4);
    for (const [side, sx, h] of [['Left', 1, 0], ['Right', -1, 1]]) {
      const {press, since} = both[h], x = clamp(h ? xr : xl, -HALF + 0.02, HALF - 0.02);
      const lift = smooth(0.25, 1.1, since) * 0.028;
      const onKeys = a.point(x, KEY_Y + 0.036 - press * 0.014 + lift, KEY_Z - 0.012);
      const lap = a.point(sx * 0.05, 0.355, 0.2);
      a.hand(side, lap.lerp(onKeys, playing), V(sx, -0.5, -0.5));
      a.aim(side + 'Hand', side + 'HandMiddle1', a.out(V(0, -0.22 - press * 0.3 - (1 - playing) * 0.4, 1)));
      for (const [i, finger] of ['Index', 'Middle', 'Ring', 'Pinky'].entries()) a.spin(side + 'Hand' + finger + '1', 1, 0, 0, playing * (0.16 + press * 0.3 * (0.5 + 0.5 * Math.sin(s * 23 + i * 2.4 + h))));
    }
  }

  function update(t, cam, reduced, look) {
    hang();
    const s = t - CONCERT.lead, storm = smooth(19, 23, s) * (1 - smooth(62, 67, s)), last = smooth(CONCERT.end - 9, CONCERT.end - 2, t);
    play(s, reduced); pianist(s, t, reduced);
    halos.forEach((g, i) => { g.rotation.y = (reduced ? 0.3 : t * (0.07 + i * 0.03) + Math.max(0, s - 20) * 0.1) * (i % 2 ? -1 : 1) + i * 2; });
    let loud = 0; for (const n of notes) { const d = s - n.at; if (d < 0) break; if (d < 0.5) loud += (1 - d * 2) * n.loud; }
    const pulse = clamp(loud / 5);
    lanterns.forEach((l, i) => l.scale.setScalar(0.13 + 0.03 * Math.sin(t * 2 + i) + pulse * 0.1));
    heart.intensity = 0.3 + pulse * 1.2; wires.material.opacity = 0.35 + pulse * 0.6;
    moonSeat.position.y = 1.02 + (reduced ? 0 : Math.sin(t * 0.9) * 0.022); moonSeat.rotation.z = reduced ? 0 : Math.sin(t * 0.7) * 0.035;
    // the view: close on her hands, then once round the stage, then away
    const orbit = smooth(4, 13, t), angle = -1.28 - orbit * 0.15 + (reduced ? 0 : Math.max(0, t - 9) * 0.085) + look.yaw;
    const radius = 0.6 + orbit * 1.14 - storm * 0.14 + last * 1.1 + Math.sin(t * 0.11) * 0.12 * orbit;
    // the open lid stands between the far side and her, so the view climbs to look over it
    const height = 0.8 + orbit * 0.2 + last * 0.7 + Math.sin(t * 0.17) * 0.1 * orbit + Math.pow(Math.max(0, Math.cos(angle + 0.5)), 2) * 0.35 * orbit + look.pitch * 1.4;
    const aimAt = V(0, 0.45 + orbit * 0.12, 0.16 + orbit * 0.26);
    cam.position.set(aimAt.x + Math.sin(angle) * radius, clamp(height, 0.22, 2.8), aimAt.z + Math.cos(angle) * radius);
    cam.lookAt(aimAt);
    const way = cam.position.clone().sub(aimAt).normalize(), between = smooth(-0.15, 0.55, way.x * 0.75 + way.z * 0.66);
    lidPaint[0].opacity = 1 - between * 0.84; lidPaint[1].opacity = 1 - between * 0.25; lidPaint[0].depthWrite = between < 0.5;
    return {mascot: {x: moonSeat.position.x, y: moonSeat.position.y, z: moonSeat.position.z, sway: reduced ? 0 : Math.sin(t * 1.3), smile: smooth(20, 24, s)}};
  }

  return {scene, update};
}
