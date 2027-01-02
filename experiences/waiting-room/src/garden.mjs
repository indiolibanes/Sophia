// A perfect dream, still unfinished: a garden path where the small white fox walks,
// passes behind a column inside a ribbon of little stars, and walks out on two feet.

export const GARDEN = {meet: 16.4, stop: 31, end: 44, marks: [1.2, 9, 20.5, 33.5]};

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
const TAU = Math.PI * 2;
const PACE = 0.27; // units a second
const COLUMN_Z = 0.62;

export function buildGarden(T, {sophias}) {
  const scene = new T.Scene(); scene.fog = new T.Fog(0xe9d8ea, 5.5, 15);
  const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  let seed = 2027;
  const next = () => ((seed = (seed * 48271) % 2147483647) / 2147483647);
  const between = (a, b) => a + (b - a) * next();
  const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
  scene.background = canvas(4, 512, (x) => { const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#6f9fe8'); g.addColorStop(0.42, '#bcd4fa'); g.addColorStop(0.62, '#fbe3da'); g.addColorStop(1, '#f3d2df'); x.fillStyle = g; x.fillRect(0, 0, 4, 512); });
  scene.add(new T.HemisphereLight(0xeef2ff, 0x8fae7c, 1.7));
  const sun = new T.DirectionalLight(0xffe6bc, 2.1); sun.position.set(-2, 4, 2.5); scene.add(sun);
  const back = new T.DirectionalLight(0xffc4dc, 1.1); back.position.set(2, 2, -3); scene.add(back);
  const flat = (color, more) => new T.MeshLambertMaterial({color, ...more});
  const put = (geometry, material, x, y, z) => { const m = new T.Mesh(geometry, material); m.position.set(x, y, z); scene.add(m); return m; };
  // many small copies of one shape, each placed and coloured by `at`
  const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), one = new T.Color();
  function many(parent, geometry, material, count, at) {
    const mesh = new T.InstancedMesh(geometry, material, count);
    for (let i = 0; i < count; i++) {
      const p = at(i); e.set(p.rx ?? between(0, TAU), p.ry ?? between(0, TAU), p.rz ?? 0); q.setFromEuler(e);
      m4.compose(V(p.x, p.y, p.z), q, V(p.s, p.sy ?? p.s, p.sz ?? p.s)); mesh.setMatrixAt(i, m4); mesh.setColorAt(i, one.set(p.color));
    }
    mesh.frustumCulled = false; parent.add(mesh); return mesh;
  }
  const pick = (list) => list[(next() * list.length) | 0];
  const blossom = new T.IcosahedronGeometry(1, 0);
  const petal = (() => { const s = new T.Shape(); s.moveTo(0, -1); s.bezierCurveTo(0.95, -0.4, 0.9, 0.7, 0.18, 1); s.lineTo(0, 0.74); s.lineTo(-0.18, 1); s.bezierCurveTo(-0.9, 0.7, -0.95, -0.4, 0, -1); return new T.ShapeGeometry(s, 5); })();
  const leaves = ['#5f8f52', '#77a862', '#4e7d4a', '#8dbb6b'];

  // ---------- ground and path ----------
  const meadow = canvas(512, 512, (x) => { x.fillStyle = '#7fae66'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 2600; i++) { x.fillStyle = pick(['#72a05b', '#8cbb71', '#69975a', '#97c47a']); x.beginPath(); x.ellipse(next() * 512, next() * 512, 2 + next() * 6, 1 + next() * 3, next() * 3, 0, TAU); x.fill(); } });
  meadow.wrapS = meadow.wrapT = T.RepeatWrapping; meadow.repeat.set(7, 7);
  const ground = put(new T.PlaneGeometry(40, 40), flat(0xffffff, {map: meadow}), 0, -0.012, 0); ground.rotation.x = -Math.PI / 2;
  const stone = new T.CylinderGeometry(1, 1.04, 1, 7);
  many(scene, stone, flat(0xffffff, {flatShading: true}), 330, (i) => {
    const x = -6 + (i % 66) * 0.185 + between(-0.06, 0.06), row = Math.floor(i / 66);
    return {x, y: -0.008 + next() * 0.006, z: -0.34 + row * 0.165 + between(-0.04, 0.04), rx: 0, s: between(0.07, 0.108), sy: 0.016, color: pick(['#e6d7c3', '#d8c6b4', '#efe3d0', '#cbbcb4'])};
  });
  many(scene, new T.ConeGeometry(1, 1, 3), flat(0xffffff), 4200, () => { let z = between(-2.6, 1.9); if (z > -0.5 && z < 0.5) z = z > 0 ? z + 0.52 : z - 0.52; const h = between(0.035, 0.1); return {x: between(-6, 6), y: h / 2 - 0.012, z, rx: between(-0.25, 0.25), rz: between(-0.25, 0.25), s: 0.008, sy: h, color: pick(leaves)}; });
  // flowers in drifts along both edges
  const drifts = Array.from({length: 74}, (_, i) => ({x: -6 + (i % 37) * 0.33 + between(-0.1, 0.1), z: i < 37 ? between(-0.72, -0.5) : between(0.52, 0.78), tone: pick([['#ffb48c', '#ff9b7a', '#ffd0ac'], ['#b99cf0', '#9d82e0', '#d6c2ff'], ['#fff4f0', '#ffe0ea', '#ffc6da'], ['#ffd76e', '#ffeaa0', '#ffc25c']])}));
  many(scene, blossom, flat(0xffffff, {flatShading: true}), 74 * 30, (i) => { const d = drifts[Math.floor(i / 30)]; return {x: d.x + between(-0.17, 0.17), y: between(0.012, 0.11), z: d.z + between(-0.12, 0.12), s: between(0.012, 0.027), sy: 0.012, color: pick(d.tone)}; });
  many(scene, blossom, flat(0xffffff), 74 * 14, (i) => { const d = drifts[Math.floor(i / 14)]; return {x: d.x + between(-0.2, 0.2), y: between(0, 0.05), z: d.z + between(-0.14, 0.14), s: between(0.02, 0.04), sy: 0.012, color: pick(leaves)}; });

  // ---------- columns wound with vines ----------
  const marble = flat(0xf0e4d6, {flatShading: true}), gilt = new T.MeshStandardMaterial({color: 0xe8bd66, metalness: 0.7, roughness: 0.32, emissive: 0x4a3008});
  function column(x, z, height, radius) {
    put(new T.CylinderGeometry(radius * 0.86, radius, height, 18), marble, x, height / 2, z);
    put(new T.BoxGeometry(radius * 2.7, 0.07, radius * 2.7), marble, x, 0.035, z);
    put(new T.CylinderGeometry(radius * 1.25, radius * 0.9, 0.09, 18), marble, x, height + 0.045, z);
    put(new T.BoxGeometry(radius * 2.7, 0.05, radius * 2.7), marble, x, height + 0.115, z);
    for (const y of [0.11, height * 0.55, height - 0.03]) { const ring = put(new T.TorusGeometry(radius * (y > height / 2 ? 0.94 : 1.03), 0.013, 8, 32), gilt, x, y, z); ring.rotation.x = Math.PI / 2; }
    const start = between(0, TAU);
    class Vine extends T.Curve { getPoint(k, out = new T.Vector3()) { const a = start + k * TAU * 2.4, r = radius * (1.04 - k * 0.1); return out.set(x + Math.cos(a) * r, 0.06 + k * height * 0.96, z + Math.sin(a) * r); } }
    const vine = new Vine(); scene.add(new T.Mesh(new T.TubeGeometry(vine, 120, 0.008, 6), flat(0x4f7a44)));
    const p = V();
    many(scene, petal, flat(0xffffff, {side: T.DoubleSide}), 150, (i) => { vine.getPoint(i / 150, p); return {x: p.x + between(-0.03, 0.03), y: p.y + between(-0.035, 0.035), z: p.z + between(-0.03, 0.03), s: between(0.018, 0.032), color: pick(leaves)}; });
    many(scene, blossom, flat(0xffffff, {flatShading: true}), 34, (i) => { vine.getPoint((i + 0.5) / 34, p); return {x: p.x + between(-0.02, 0.02), y: p.y, z: p.z + between(-0.02, 0.02), s: between(0.012, 0.024), color: pick(['#ffb0c8', '#ff8fb1', '#fff0f4'])}; });
  }
  // she passes behind this one
  const meetX = 2.15 - PACE * (GARDEN.meet - 2);
  column(meetX, COLUMN_Z, 1.5, 0.13);
  for (const [x, z, h] of [[meetX + 2.1, -0.72, 1.15], [meetX - 1.55, -0.72, 1.3], [meetX - 3.6, -0.72, 1.15], [meetX + 4.1, -0.72, 1.3]]) column(x, z, h, 0.085);

  // ---------- arches of roses ----------
  for (const [x, z, r] of [[meetX - 2.55, -1.2, 0.72], [meetX + 1.1, -1.35, 0.84]]) {
    for (const s of [-1, 1]) put(new T.CylinderGeometry(0.022, 0.026, 0.66, 8), flat(0x6f8a58), x + s * r, 0.33, z);
    const arc = put(new T.TorusGeometry(r, 0.028, 8, 60, Math.PI), flat(0x587a46), x, 0.66, z);
    arc.userData.arch = true;
    const on = () => { const k = next(); if (k < 0.62) { const a = next() * Math.PI; return [x + Math.cos(a) * r, 0.66 + Math.sin(a) * r]; } return [x + (next() < 0.5 ? -r : r), next() * 0.66]; };
    many(scene, petal, flat(0xffffff, {side: T.DoubleSide}), 420, () => { const [a, b] = on(); return {x: a + between(-0.07, 0.07), y: b + between(-0.07, 0.07), z: z + between(-0.07, 0.07), s: between(0.022, 0.04), color: pick(leaves)}; });
    many(scene, blossom, flat(0xffffff, {flatShading: true}), 150, () => { const [a, b] = on(); return {x: a + between(-0.07, 0.07), y: b + between(-0.07, 0.07), z: z + between(0.01, 0.09), s: between(0.018, 0.038), color: pick(['#ff9db8', '#ff7aa2', '#ffd3df', '#ffb59a'])}; });
  }

  // ---------- wisteria, hanging from above ----------
  const drops = [];
  for (let n = 0; n < 24; n++) {
    const g = new T.Group(), x = -5.4 + n * 0.47 + between(-0.12, 0.12), z = between(-1.5, -0.9), top = between(1.48, 1.8);
    g.position.set(x, top, z); scene.add(g);
    const strands = Array.from({length: 5}, () => ({x: between(-0.19, 0.19), z: between(-0.08, 0.08), len: between(0.28, 0.66)}));
    many(g, blossom, flat(0xffffff, {flatShading: true, emissive: 0x241a44}), 190, (i) => { const s = strands[i % 5], k = next(); return {x: s.x + between(-1, 1) * 0.05 * (1 - k * 0.8), y: -k * s.len, z: s.z + between(-1, 1) * 0.04 * (1 - k), s: 0.026 * (1 - k * 0.62), color: k < 0.32 ? pick(['#cbb6ff', '#e4d6ff']) : k < 0.7 ? pick(['#a98bea', '#b99cf4']) : '#8f72d6'}; });
    many(g, petal, flat(0xffffff, {side: T.DoubleSide}), 46, () => ({x: between(-0.25, 0.25), y: between(-0.03, 0.14), z: between(-0.1, 0.1), s: between(0.035, 0.065), color: pick(leaves)}));
    drops.push(g);
  }

  // ---------- the cherry tree where she stops ----------
  const treeX = meetX - PACE * (GARDEN.stop - GARDEN.meet) - 0.42, bark = flat(0x6b4a48, {flatShading: true});
  const crowns = [];
  function limb(points, r) { const curve = new T.CatmullRomCurve3(points.map(([x, y, z]) => V(treeX + x, y, -0.86 + z))); scene.add(new T.Mesh(new T.TubeGeometry(curve, 24, r, 9), bark)); const end = curve.getPoint(1); crowns.push(end); return curve; }
  limb([[0, 0, 0], [-0.05, 0.4, 0.02], [0.04, 0.78, 0], [-0.02, 1.15, 0]], 0.085);
  limb([[0.01, 0.62, 0], [-0.34, 0.92, 0.06], [-0.66, 1.2, 0.1]], 0.035);
  limb([[0.02, 0.76, 0], [0.34, 1.05, 0.04], [0.68, 1.22, 0.2]], 0.032);
  limb([[-0.01, 0.98, 0], [-0.16, 1.28, -0.1], [-0.3, 1.52, -0.05]], 0.026);
  limb([[-0.01, 1.0, 0], [0.2, 1.3, -0.05], [0.28, 1.56, 0.08]], 0.026);
  limb([[0.02, 0.9, 0], [0.22, 1.02, 0.28], [0.34, 1.12, 0.52]], 0.022);
  crowns.push(V(treeX - 0.05, 1.42, -0.86), V(treeX + 0.44, 1.38, -0.72), V(treeX - 0.5, 1.38, -0.8));
  many(scene, blossom, flat(0xffffff, {flatShading: true, emissive: 0x4a1f30}), 2600, () => { const c = pick(crowns), a = next() * TAU, u = next() * 2 - 1, w = Math.sqrt(1 - u * u), r = 0.27 * Math.pow(next(), 0.4); return {x: c.x + Math.cos(a) * w * r, y: c.y + u * r * 0.72, z: c.z + Math.sin(a) * w * r, s: between(0.017, 0.032), color: pick(['#ffc2d8', '#ffaccb', '#ffe1ec', '#ff97bd', '#fff2f6'])}; });
  many(scene, petal, flat(0xffffff, {side: T.DoubleSide}), 420, () => ({x: treeX + between(-0.8, 0.8), y: between(0.002, 0.012), z: between(-0.85, 0.4), rx: -Math.PI / 2, ry: 0, rz: between(0, TAU), s: between(0.012, 0.02), color: pick(['#ffc2d8', '#ffaccb', '#ffe1ec'])}));

  // ---------- far woods and hills ----------
  // painted crowns, soft as the far side of a dream
  const crown = (tones) => canvas(256, 256, (x) => {
    for (let i = 0; i < 900; i++) { const a = next() * TAU, r = Math.sqrt(next()) * 108, px = 128 + Math.cos(a) * r, py = 132 + Math.sin(a) * r * 0.86, light = clamp(0.5 - (py - 132) / 190 + between(-0.2, 0.2));
      x.fillStyle = tones[Math.min(2, (light * 3) | 0)]; x.globalAlpha = between(0.5, 0.95); x.beginPath(); x.ellipse(px, py, between(4, 13), between(3, 8), between(0, TAU), 0, TAU); x.fill(); }
  });
  const crowns_ = [['#5f8f74', '#7fae86', '#b4d6a0'], ['#8f79b4', '#b49ad4', '#e0c6ee'], ['#c98aa8', '#eeaec6', '#ffdbe6'], ['#4f7f6c', '#6c9c7c', '#97c290']].map((tones) => new T.SpriteMaterial({map: crown(tones), transparent: true, depthWrite: false}));
  for (let i = 0; i < 130; i++) { const s = new T.Sprite(pick(crowns_)), size = between(0.7, 1.5), z = -5.6 + (i / 130) * 2.9; s.position.set(between(-9, 9), size * between(0.22, 0.52), z); s.scale.setScalar(size); scene.add(s); }
  for (const [x, z, r, c] of [[-6, -11, 4.4, 0xa9bfe0], [2, -13, 5.6, 0xb9c6ea], [8, -10, 3.8, 0x9fbdd0]]) { const h = put(new T.SphereGeometry(r, 32, 16), flat(c), x, -r * 0.55, z); h.scale.y = 0.72; }

  // ---------- falling petals ----------
  const FALL = 150, drifting = new T.InstancedMesh(petal, flat(0xffd0e0, {side: T.DoubleSide, emissive: 0x552838}), FALL), seeds = Array.from({length: FALL}, () => ({x: between(-2.6, 2.6), y: between(0, 2), z: between(-1.3, 1.2), v: between(0.05, 0.14), p: between(0, TAU), s: between(0.011, 0.022)}));
  drifting.frustumCulled = false; scene.add(drifting);
  function fall(t, centre) {
    seeds.forEach((d, i) => {
      const y = ((d.y - t * d.v) % 2 + 2) % 2, x = centre + ((((d.x - t * 0.06 + Math.sin(t * 0.7 + d.p) * 0.2) + 2.6) % 5.2) + 5.2) % 5.2 - 2.6;
      e.set(t * 1.3 + d.p, d.p, t * 0.9 + d.p); q.setFromEuler(e); m4.compose(V(x, y, d.z), q, V(d.s, d.s, d.s)); drifting.setMatrixAt(i, m4);
    });
    drifting.instanceMatrix.needsUpdate = true;
  }

  // ---------- the ribbon of little stars ----------
  const dot = canvas(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(140,238,255,.75)'); g.addColorStop(1, 'rgba(90,200,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
  const star = canvas(64, 64, (x) => { x.translate(32, 32); x.fillStyle = '#fff'; x.shadowColor = '#5fe4ff'; x.shadowBlur = 10; x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 9 : 24; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.fill(); });
  const ribbon = new T.Group(); scene.add(ribbon);
  class Coil extends T.Curve { getPoint(k, out = new T.Vector3()) { const a = k * TAU * 3.2, r = 0.2 + Math.sin(k * Math.PI) * 0.2; return out.set(Math.cos(a) * r, 0.02 + k * 1.08, Math.sin(a) * r); } }
  const coil = new Coil(), SEGMENTS = 260, SIDES = 5;
  const bands = [[0.016, 0.5, 0x8ff0ff], [0.006, 0.95, 0xffffff]].map(([r, opacity, color]) => { const m = new T.Mesh(new T.TubeGeometry(coil, SEGMENTS, r, SIDES), new T.MeshBasicMaterial({color, transparent: true, opacity, depthWrite: false, fog: false})); m.frustumCulled = false; ribbon.add(m); return m; });
  const sprite = (map, size) => { const s = new T.Sprite(new T.SpriteMaterial({map, transparent: true, depthWrite: false, fog: false})); s.scale.setScalar(size); ribbon.add(s); return s; };
  const stars = Array.from({length: 40}, (_, i) => ({s: sprite(i % 3 ? dot : star, 0.05), k: i / 40, off: V(between(-0.07, 0.07), between(-0.07, 0.07), between(-0.07, 0.07)), size: between(0.035, 0.085)}));
  const bloom = sprite(dot, 1); bloom.position.y = 0.48;
  function swirl(t) {
    const rise = smooth(GARDEN.meet - 2.6, GARDEN.meet + 0.2, t), leave = smooth(GARDEN.meet + 0.9, GARDEN.meet + 3.4, t);
    ribbon.visible = rise > 0 && leave < 1;
    if (!ribbon.visible) return;
    ribbon.rotation.y = -t * 2.6;
    for (const b of bands) b.geometry.setDrawRange(Math.floor(leave * SEGMENTS) * SIDES * 6, Math.max(0, Math.floor(rise * SEGMENTS) - Math.floor(leave * SEGMENTS)) * SIDES * 6);
    for (const p of stars) { const on = p.k <= rise && p.k >= leave; p.s.visible = on; if (!on) continue; coil.getPoint(p.k, p.s.position).add(p.off); p.s.scale.setScalar(p.size * (0.7 + 0.5 * Math.sin(t * 9 + p.k * 40))); }
    const flash = smooth(GARDEN.meet - 0.9, GARDEN.meet, t) * (1 - smooth(GARDEN.meet, GARDEN.meet + 1.3, t));
    bloom.scale.setScalar(0.1 + flash * 1.5); bloom.material.opacity = flash * 0.92;
  }

  // ---------- who walks ----------
  function walkers(t, reduced) {
    const fox = sophias.kitsune, woman = sophias.anime;
    if (fox.root.parent !== scene) scene.add(fox.root);
    if (woman.root.parent !== scene) scene.add(woman.root);
    const first = t < GARDEN.meet;
    // one place on the path for both, so the change happens without a jump
    const walked = PACE * (Math.min(t, GARDEN.stop) - GARDEN.meet), ease = PACE * 0.9 * smooth(GARDEN.stop - 1.8, GARDEN.stop, t) * smooth(GARDEN.stop - 1.8, GARDEN.stop, t);
    const x = meetX - walked + ease * 0.5;
    const blue = smooth(GARDEN.meet - 1.5, GARDEN.meet - 0.25, t) * (1 - smooth(GARDEN.meet + 0.4, GARDEN.meet + 2.8, t));
    fox.root.visible = first; woman.root.visible = !first;
    if (first) {
      fox.root.scale.setScalar(0.74); fox.root.position.set(x, 0, 0); fox.root.rotation.set(0, -Math.PI / 2, 0);
      fox.pose(t, 1); fox.glow.value = blue;
    } else {
      const stopped = smooth(GARDEN.stop - 1.1, GARDEN.stop + 0.4, t), turn = smooth(GARDEN.stop + 0.2, GARDEN.stop + 2.2, t);
      woman.root.scale.setScalar(1); woman.root.position.set(x, 0, 0); woman.root.rotation.set(0, -Math.PI / 2 * (1 - turn), 0);
      woman.walk((t - GARDEN.meet) * 2.45, 1 - stopped); woman.glow.value = blue;
      // she stops under the blossom, looks up, and then at whoever is dreaming with her
      const up = smooth(GARDEN.stop + 0.6, GARDEN.stop + 1.8, t) * (1 - smooth(GARDEN.stop + 3.6, GARDEN.stop + 4.8, t));
      woman.spin('Neck', 1, 0, 0, -0.2 * up); woman.spin('Head', 1, 0, 0, -0.3 * up);
      const hello = smooth(GARDEN.stop + 5.2, GARDEN.stop + 6.2, t);
      woman.spin('Head', 0, 0, 1, 0.14 * hello);
      if (hello > 0) { const to = woman.point(-0.17, 0.68 + (reduced ? 0 : Math.sin(t * 7) * 0.012), 0.13); woman.hand('Right', to, V(-1, -0.6, -0.2), hello); woman.aim('RightHand', 'RightHandMiddle1', woman.out(V((reduced ? 0 : Math.sin(t * 7) * 0.28) - 0.1, 1, 0.1)), hello); }
    }
    return {x, height: first ? 0.4 : 0.56};
  }

  function update(t, cam, reduced, look) {
    const her = walkers(t, reduced), change = smooth(GARDEN.meet - 0.4, GARDEN.meet + 1.6, t), near = smooth(GARDEN.stop, GARDEN.stop + 6, t);
    swirl(t); ribbon.position.set(her.x, 0, 0); fall(reduced ? 0 : t, her.x);
    drops.forEach((g, i) => { g.rotation.z = reduced ? 0 : Math.sin(t * 0.8 + i * 1.3) * 0.045; g.rotation.x = reduced ? 0 : Math.sin(t * 0.6 + i) * 0.03; });
    const open = 1 - smooth(0, 7, t);
    const aimAt = V(her.x - 0.12 + near * 0.12, 0.43 + change * 0.14 + open * 0.3, 0);
    const radius = 2.15 + open * 1.1 - near * 0.4, angle = look.yaw * 0.6 + (reduced ? 0 : open * 0.35 - near * 0.1);
    cam.position.set(aimAt.x + Math.sin(angle) * radius, clamp(0.68 + open * 0.45 + look.pitch * 0.9, 0.16, 2), aimAt.z + Math.cos(angle) * radius);
    cam.lookAt(aimAt);
  }

  return {scene, update};
}
