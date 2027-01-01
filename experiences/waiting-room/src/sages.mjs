// Three rooms in homage: Carl Gustav Jung, Saint Augustine and, on an immense scale,
// Plato. Each walks through a few of their images. Every drawing is made here in code
// and every caption is our own wording.
const TAU = Math.PI * 2;
const clamp = (x) => Math.max(0, Math.min(1, x));
const span = (t, a, b) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };

// when each caption begins, and how long each room lasts
export const SAGES = {
  jung: {end: 54, marks: [0.8, 6, 13, 21, 29, 37, 45]},
  augustine: {end: 54, marks: [0.8, 5, 12, 19, 27, 35, 45]},
  plato: {end: 64, marks: [0.8, 5, 13, 21, 31, 40, 50, 56]},
};

export function buildSages(T, {card}) {
  const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const glow = (color, more = {}) => new T.MeshBasicMaterial({color, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, ...more});
  const flat = (color, more = {}) => new T.MeshBasicMaterial({color, transparent: true, depthWrite: false, side: T.DoubleSide, ...more});
  const dot = card(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  });
  const halo = (color, size, parent) => {
    const s = new T.Sprite(new T.SpriteMaterial({map: dot, color, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false}));
    s.scale.setScalar(size); parent.add(s); return s;
  };
  const picture = (parent, width, height, map, material = flat) => {
    const m = new T.Mesh(new T.PlaneGeometry(width, height), material(0xffffff, {map})); parent.add(m); return m;
  };
  const show = (mesh, k) => { mesh.visible = k > 0.004; if (mesh.material) mesh.material.opacity = k; };
  // a word floating in the room, redrawn only when the language changes
  const written = new Map();
  const ink = (text) => {
    if (!written.has(text)) written.set(text, card(512, 96, (c) => {
      c.font = '600 58px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = '#000'; c.shadowBlur = 10;
      c.fillStyle = '#fff4d6'; const wide = c.measureText(text).width, k = Math.min(1, 480 / wide);
      c.translate(256, 50); c.scale(k, 1); c.fillText(text, 0, 0);
    }));
    return written.get(text);
  };
  const word = (parent, width = 1.4) => {
    const m = picture(parent, width, width * 96 / 512, ink(' ')); m.renderOrder = 5; m.material.depthTest = false; m.material.fog = false;
    return {m, set(text, k, x, y, z, camera) { const map = ink(text || ' '); if (m.material.map !== map) m.material.map = map; show(m, text ? k : 0); m.position.set(x, y, z); m.quaternion.copy(camera.quaternion); }};
  };
  const strokes = (parent, points, color, opacity = 1) => {
    const line = new T.LineSegments(new T.BufferGeometry().setFromPoints(points), new T.LineBasicMaterial({color, transparent: true, opacity, depthWrite: false, blending: T.AdditiveBlending}));
    parent.add(line); return line;
  };
  let seed = 1875; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const room = (background, fog) => {
    const scene = new T.Scene(); scene.background = new T.Color(background); scene.fog = new T.FogExp2(background, fog);
    scene.add(new T.HemisphereLight(0xffeedd, 0x181030, 1.5));
    const key = new T.DirectionalLight(0xffd9b0, 1.3); key.position.set(1.4, 3, 2.6); scene.add(key);
    const rim = new T.DirectionalLight(0x7f8cff, 1.5); rim.position.set(-2, 1.5, -2.5); scene.add(rim);
    return scene;
  };
  const dust = (scene, color, count, wide) => {
    const at = []; for (let i = 0; i < count; i++) at.push((rnd() - 0.5) * wide, rnd() * wide * 0.5 - 0.5, (rnd() - 0.7) * wide);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(at, 3));
    const points = new T.Points(g, new T.PointsMaterial({color, size: 0.024, transparent: true, opacity: 0.6, depthWrite: false})); scene.add(points); return points;
  };
  const orbit = (camera, look, distance, height, target, drift = 0) => {
    const yaw = look.yaw + drift, pitch = look.pitch * 0.7, d = distance * Math.max(1, Math.min(1.25, 1.2 / camera.aspect));
    camera.up.set(0, 1, 0);
    camera.position.set(Math.sin(yaw) * Math.cos(pitch) * d, height - Math.sin(pitch) * d * 0.6, Math.cos(yaw) * Math.cos(pitch) * d);
    camera.lookAt(0, target, 0);
  };

  // ==================== Jung ====================
  function jung() {
    const scene = room(0x07060f, 0.06);
    const mandalaMap = card(1024, 1024, (c) => {
      c.translate(512, 512); c.strokeStyle = '#e8c878'; c.lineCap = 'round';
      const ring = (r, w = 3) => { c.lineWidth = w; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); };
      [496, 470, 360, 250, 150, 62].forEach((r, i) => ring(r, i < 2 ? 6 : 3));
      const petals = (n, r0, r1, wide, color) => { c.strokeStyle = color; c.lineWidth = 3; for (let i = 0; i < n; i++) { c.save(); c.rotate((i / n) * TAU); c.beginPath(); c.moveTo(0, -r0); c.quadraticCurveTo(wide, -(r0 + r1) / 2, 0, -r1); c.quadraticCurveTo(-wide, -(r0 + r1) / 2, 0, -r0); c.stroke(); c.restore(); } };
      petals(32, 365, 466, 34, '#b98d4c'); petals(16, 255, 356, 46, '#9fb0ff'); petals(8, 155, 246, 52, '#ff9a86'); petals(4, 66, 146, 46, '#f4ead0');
      c.strokeStyle = '#e8c878'; c.lineWidth = 4; for (const a of [0, Math.PI / 4]) { c.save(); c.rotate(a); c.strokeRect(-176, -176, 352, 352); c.restore(); }
      c.fillStyle = '#fff4d6'; c.beginPath(); c.arc(0, 0, 18, 0, TAU); c.fill();
    });
    const floor = picture(scene, 9, 9, mandalaMap, glow); floor.rotation.x = -Math.PI / 2; floor.position.y = 0.02;
    const quarters = [0, 1, 2, 3].map((i) => {
      const map = mandalaMap.clone(); map.needsUpdate = true; map.repeat.set(0.5, 0.5); map.offset.set(i % 2 ? 0.5 : 0, i < 2 ? 0.5 : 0);
      const m = picture(scene, 2.6, 2.6, map, glow); m.userData.home = [i % 2 ? 1.3 : -1.3, 1.5 + (i < 2 ? 1.3 : -1.3)]; return m;
    });
    // her shadow, drawn large
    const shadow = picture(scene, 2.2, 2.6, card(440, 520, (c) => {
      c.translate(220, 0); c.fillStyle = '#04030a'; c.shadowColor = '#7b4fd0'; c.shadowBlur = 34;
      c.beginPath(); c.moveTo(-26, 190); c.lineTo(-128, 24); c.lineTo(-46, 104); c.quadraticCurveTo(0, 84, 46, 104); c.lineTo(128, 24); c.lineTo(26, 190);
      c.quadraticCurveTo(96, 220, 70, 270); c.quadraticCurveTo(40, 300, 44, 320); c.quadraticCurveTo(120, 380, 96, 470); c.quadraticCurveTo(190, 440, 196, 300); c.quadraticCurveTo(232, 500, 70, 500);
      c.lineTo(-80, 500); c.quadraticCurveTo(-112, 370, -44, 320); c.quadraticCurveTo(-40, 300, -70, 270); c.quadraticCurveTo(-96, 220, -26, 190); c.fill();
      c.shadowBlur = 16; c.shadowColor = c.fillStyle = '#c9a8ff'; for (const x of [-34, 34]) { c.beginPath(); c.ellipse(x, 190, 17, 6, x * 0.004, 0, TAU); c.fill(); }
    }));
    // the persona: a porcelain face she can set down
    const mask = picture(scene, 0.62, 0.62, card(320, 320, (c) => {
      c.translate(160, 170); c.fillStyle = '#f6f1e4'; c.strokeStyle = '#b98d4c'; c.lineWidth = 8; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(-56, -56); c.lineTo(-128, -148); c.lineTo(-124, -12); c.quadraticCurveTo(-90, 90, 0, 132); c.quadraticCurveTo(90, 90, 124, -12); c.lineTo(128, -148); c.lineTo(56, -56); c.quadraticCurveTo(0, -78, -56, -56); c.fill(); c.stroke();
      c.globalCompositeOperation = 'destination-out'; for (const x of [-50, 50]) { c.beginPath(); c.ellipse(x, -6, 28, 13, x * 0.006, 0, TAU); c.fill(); }
      c.globalCompositeOperation = 'source-over'; c.beginPath(); c.moveTo(0, -60); c.lineTo(10, -36); c.lineTo(0, -12); c.lineTo(-10, -36); c.closePath(); c.fillStyle = '#d9a441'; c.fill();
      c.strokeStyle = '#a13a2c'; c.lineWidth = 6; c.beginPath(); c.moveTo(-34, 72); c.quadraticCurveTo(0, 96, 34, 72); c.stroke();
    }));
    // a window, and the golden beetle that knocks on it
    const window_ = new T.Group(); window_.position.set(1.85, 1.55, -0.7); window_.rotation.y = -0.4; scene.add(window_);
    const pane = [V(-0.55, -0.7), V(0.55, -0.7), V(0.55, -0.7), V(0.55, 0.7), V(0.55, 0.7), V(-0.55, 0.7), V(-0.55, 0.7), V(-0.55, -0.7), V(0, -0.7), V(0, 0.7), V(-0.55, 0), V(0.55, 0)];
    const frame = strokes(window_, pane, 0x9fb0ff);
    const beetle = new T.Group(); scene.add(beetle);
    const shell = new T.MeshStandardMaterial({color: 0xc9a227, metalness: 0.75, roughness: 0.25, emissive: 0x3a2c04});
    const body = new T.Mesh(new T.SphereGeometry(0.1, 20, 14), shell); body.scale.set(0.8, 0.55, 1.1); beetle.add(body);
    const head = new T.Mesh(new T.SphereGeometry(0.05, 14, 10), shell); head.position.z = 0.13; beetle.add(head);
    const legs = []; for (const s of [-1, 1]) for (const z of [-0.06, 0.01, 0.08]) legs.push(V(s * 0.06, 0, z), V(s * 0.15, -0.04, z + (z - 0.01) * 0.5));
    strokes(beetle, legs, 0xffdf8a);
    const wings = [-1, 1].map((s) => { const w = new T.Mesh(new T.CircleGeometry(0.11, 16), glow(0xbfffe4, {opacity: 0.4})); w.scale.set(1, 0.45, 1); w.position.set(s * 0.12, 0.06, 0); w.rotation.x = -Math.PI / 2; beetle.add(w); return w; });
    const shine = halo(0xffc94a, 0.7, beetle);
    // sun and moon, and the old figures that visit everyone's dreams
    const sun = halo(0xffb45e, 1.3, scene), moon = halo(0x9fb0ff, 1.1, scene);
    const GLYPHS = [
      (c) => { c.moveTo(64, 18); c.lineTo(64, 112); c.moveTo(64, 18); c.quadraticCurveTo(96, 22, 92, 48); c.moveTo(40, 112); c.lineTo(88, 112); },                                   // the old sage's staff
      (c) => { c.arc(64, 66, 40, 0.15, Math.PI - 0.15); c.moveTo(64, 74); c.arc(64, 60, 14, Math.PI / 2, Math.PI / 2 + TAU); },                                                    // the mother's vessel
      (c) => { c.moveTo(24, 40); c.lineTo(48, 92); c.lineTo(64, 34); c.lineTo(80, 92); c.lineTo(104, 40); c.moveTo(48, 104); c.lineTo(80, 104); },                                  // the trickster's cap
      (c) => { c.arc(64, 44, 18, 0, TAU); c.moveTo(64, 62); c.lineTo(64, 96); c.moveTo(36, 74); c.lineTo(92, 74); c.moveTo(64, 96); c.lineTo(44, 116); c.moveTo(64, 96); c.lineTo(84, 116); }, // the child
      (c) => { c.moveTo(64, 14); c.lineTo(76, 52); c.lineTo(114, 64); c.lineTo(76, 76); c.lineTo(64, 114); c.lineTo(52, 76); c.lineTo(14, 64); c.lineTo(52, 52); c.closePath(); },   // the Self
    ];
    const figures = GLYPHS.map((draw, i) => { const m = picture(scene, 0.55, 0.55, card(128, 128, (c) => { c.strokeStyle = '#fff1d8'; c.lineWidth = 6; c.lineCap = c.lineJoin = 'round'; c.shadowColor = '#c9a8ff'; c.shadowBlur = 12; c.beginPath(); draw(c); c.stroke(); }), glow); const a = halo([0x6a4a9c, 0x8a5a48, 0x3f5a9a][i % 3], 0.9, m); a.position.z = -0.01; return m; });
    const motes = dust(scene, 0xc9a8ff, 420, 12), words = [0, 1, 2, 3, 4].map(() => word(scene, 1.2));

    function update(t, camera, reduced, look, names) {
      const still = reduced ? 0 : 1, s = t * still;
      floor.rotation.z = s * 0.05; floor.scale.setScalar(0.25 + 0.75 * span(t, 0, 6)); floor.material.opacity = 0.55 * span(t, 0, 4);
      const worn = span(t, 5.5, 7.5), aside = span(t, 10.5, 13);
      show(mask, worn);
      mask.position.set(-aside * 1.35, 1.38 - aside * 0.15 + Math.sin(s * 1.3) * 0.03, 0.62 - aside * 0.4); mask.rotation.y = aside * 0.5 + Math.sin(s * 0.7) * 0.06;
      const rise = span(t, 13, 18), near = span(t, 21.5, 27.5);
      show(shadow, rise * (1 - span(t, 25.5, 28.5)));
      shadow.position.set((1 - near) * 0.5, 0.2 + rise * 1.4 - near * 0.65 + Math.sin(s * 0.9) * 0.04, -1.7 + near * 1.55);
      shadow.scale.setScalar(0.3 + rise * 1.05 - near * 0.8);
      const knock = span(t, 29, 30.5), flight = span(t, 33, 36), tap = Math.abs(Math.sin(t * 9)) * (1 - flight) * still;
      window_.visible = knock > 0 && t < 38; frame.material.opacity = knock * (1 - span(t, 35, 38)) * (0.65 + tap * 0.3);
      beetle.visible = knock > 0 && t < 44;
      const a = s * 1.5;
      beetle.position.set((1.85 + tap * 0.06) * (1 - flight) + Math.cos(a) * 0.75 * flight, 1.6 * (1 - flight) + (1.25 + Math.sin(a * 1.7) * 0.25) * flight, (-0.55 - tap * 0.08) * (1 - flight) + Math.sin(a) * 0.75 * flight);
      beetle.rotation.y = -a * flight + (1 - flight) * -0.4; wings.forEach((w, i) => { w.visible = flight > 0; w.rotation.y = Math.sin(t * 38) * 0.7 * (i ? 1 : -1); }); shine.material.opacity = 0.35 + tap * 0.4;
      const old = span(t, 36.5, 39);
      for (const [k, light] of [[0, sun], [1, moon]]) { const b = s * 0.35 + k * Math.PI; light.position.set(Math.cos(b) * 2.3, 2.1 + Math.sin(b) * 0.7, -1.4); light.material.opacity = 0.7 * old; }
      figures.forEach((m, i) => {
        const k = span(t, 37 + i * 0.7, 38.4 + i * 0.7) * (1 - span(t, 45, 47)), b = (i / figures.length) * TAU + s * 0.22;
        show(m, k); m.position.set(Math.sin(b) * 1.7, 1.25 + Math.sin(b * 2) * 0.25, Math.cos(b) * 0.9 - 0.4); m.quaternion.copy(camera.quaternion);
      });
      const whole = span(t, 45, 50);
      quarters.forEach((m, i) => { const [x, y] = m.userData.home, far = 1 + (1 - whole) * 2.4; show(m, 0.8 * span(t, 45, 47.5)); m.position.set(x * far, 1.5 + (y - 1.5) * far, -1.6); m.rotation.z = (1 - whole) * (i - 1.5) * 1.1; });
      motes.rotation.y = s * 0.02;
      orbit(camera, look, 3.5 + whole * 0.9, 1.45, 1.2, Math.sin(t * 0.15) * 0.14 * still);
      words[0].set(names[0], span(t, 7, 8) * (1 - span(t, 12, 13)), mask.position.x, mask.position.y - 0.45, mask.position.z, camera);
      words[1].set(names[1], rise * (1 - span(t, 25, 27)), shadow.position.x + 0.85, shadow.position.y + 0.8, shadow.position.z + 0.2, camera);
      words[2].set(names[2], old * (1 - span(t, 45, 46)), moon.position.x, moon.position.y + 0.35, moon.position.z, camera);
      words[3].set(names[3], old * (1 - span(t, 45, 46)), sun.position.x, sun.position.y + 0.35, sun.position.z, camera);
      words[4].set(names[4], span(t, 49, 50.5), 0, 2.5, -0.2, camera);
      return {x: 0, y: 0.38 + Math.sin(t * 1.1) * 0.035 * still, z: 0, turn: flight * (1 - old) * Math.sin(a) * 0.5 + span(t, 14, 17) * (1 - span(t, 22, 25)) * 2.5,
        spread: 0.15 + whole * 0.5, mood: {Surprised: span(t, 16, 17) * (1 - span(t, 19, 20)), Curious: span(t, 29.5, 31) * (1 - span(t, 36, 37)), Blink_Both: span(t, 24.5, 26) * (1 - span(t, 27.5, 28.5)), Smile: Math.max(span(t, 27.5, 29), whole)}};
    }
    return {scene, update};
  }

  // ==================== Augustine ====================
  function augustine() {
    const scene = room(0x0c0710, 0.085);
    // the palaces of memory, one arch behind another, each with its candle
    const arches = [], candles = [];
    for (let n = 0; n < 9; n++) for (const side of [-1, 1]) {
      const z = 1 - n * 1.5, x = side * (2.5 + (n % 2) * 0.25), points = [];
      for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI, b = ((i + 1) / 24) * Math.PI; points.push(V(Math.cos(a) * 0.7, 1.9 + Math.sin(a) * 0.7, 0), V(Math.cos(b) * 0.7, 1.9 + Math.sin(b) * 0.7, 0)); }
      for (const p of [-0.7, 0.7]) points.push(V(p, 0, 0), V(p, 1.9, 0), V(p * 0.86, 0, 0), V(p * 0.86, 1.82, 0));
      const arch = new T.Group(); arch.position.set(x, 0, z); arch.rotation.y = -side * 0.55; scene.add(arch);
      arches.push(strokes(arch, points, 0xc69650, 0.4));
      const flame = halo(0xffb45e, 0.55, arch); flame.position.set(0, 1.55, 0); candles.push({flame, order: n * 2 + (side > 0 ? 1 : 0)});
    }
    const tiles = []; for (let i = -6; i <= 6; i++) tiles.push(V(i * 0.8, 0.01, 2), V(i * 0.8, 0.01, -12)); for (let k = -15; k <= 2; k++) tiles.push(V(-4.8, 0.01, k * 0.8), V(4.8, 0.01, k * 0.8));
    strokes(scene, tiles, 0x6a4a2c, 0.5);
    // take up and read
    const book = new T.Group(); book.position.set(0, 0.6, 0.75); book.rotation.x = -0.75; scene.add(book);
    const leafMap = card(256, 320, (c) => { c.fillStyle = '#f1e6c8'; c.fillRect(0, 0, 256, 320); c.fillStyle = '#5a3d22'; c.font = '700 54px Georgia'; c.fillText('T', 26, 70); for (let i = 0; i < 12; i++) c.fillRect(i < 2 ? 70 : 26, 46 + i * 20, i < 2 ? 150 : 168 + ((i * 37) % 38), 5); });
    const leaves = [-1, 1].map((s) => { const g = new T.Group(); book.add(g); const m = picture(g, 0.4, 0.5, leafMap); m.position.x = s * 0.2; return g; });
    const turning = new T.Group(); book.add(turning); const loose = picture(turning, 0.4, 0.5, leafMap); loose.position.x = 0.2;
    const bookLight = halo(0xffe6b0, 1.4, book); bookLight.position.z = -0.05;
    // the pear tree he remembered robbing
    const tree = new T.Group(); tree.position.set(-1.75, 0, -0.75); scene.add(tree);
    const boughs = []; const bough = (from, dir, length, depth) => { const to = from.clone().addScaledVector(dir, length); boughs.push(from, to); if (depth) for (const s of [-1, 1]) bough(to, dir.clone().applyAxisAngle(V(0, 0, 1), s * (0.35 + rnd() * 0.35)).applyAxisAngle(V(0, 1, 0), rnd() - 0.5).normalize(), length * 0.76, depth - 1); };
    bough(V(0, 0, 0), V(0, 1, 0), 0.75, 4); const limbs = strokes(tree, boughs, 0xa9784a);
    const pearShape = new T.LatheGeometry([[0, -0.1], [0.07, -0.085], [0.09, -0.03], [0.065, 0.03], [0.035, 0.075], [0.022, 0.1], [0, 0.11]].map(([x, y]) => new T.Vector2(x, y)), 16);
    const pears = Array.from({length: 9}, () => { const m = new T.Mesh(pearShape, new T.MeshStandardMaterial({color: 0xd9b64a, emissive: 0x3a2c06, roughness: 0.4})); tree.add(m); const end = boughs[1 + 2 * Math.floor(rnd() * (boughs.length / 2 - 1))]; m.userData = {at: end.clone().add(V(0, -0.14, 0.04)), phase: rnd() * TAU, fall: rnd()}; return m; });
    // time, in a glass as tall as the room
    const glass = new T.Group(); glass.position.set(0, 1.75, -2.6); scene.add(glass);
    const bell = [];
    for (let m = 0; m < 10; m++) { const a = (m / 10) * TAU; for (let i = 0; i < 20; i++) { const y0 = -1.4 + i * 0.14, y1 = y0 + 0.14, r = (y) => 0.06 + 0.72 * Math.sin((Math.abs(y) / 1.4) * Math.PI * 0.72); bell.push(V(Math.cos(a) * r(y0), y0, Math.sin(a) * r(y0)), V(Math.cos(a) * r(y1), y1, Math.sin(a) * r(y1))); } }
    const glassLines = strokes(glass, bell, 0xbfd0ff, 0.35);
    const GRAINS = 300, sand = new T.InstancedMesh(new T.OctahedronGeometry(0.022), glow(0xffd27f), GRAINS); sand.frustumCulled = false; glass.add(sand);
    const dummy = new T.Object3D();
    const dawn = halo(0xffc98a, 7, scene); dawn.position.set(0, 1.4, -8);
    const heart = halo(0xff6f61, 0.4, scene), dustMotes = dust(scene, 0xffe0b0, 380, 11), words = [0, 1, 2, 3].map(() => word(scene, 1.25));

    function update(t, camera, reduced, look, names) {
      const still = reduced ? 0 : 1, s = t * still;
      const hall = span(t, 19, 26);
      arches.forEach((a, i) => { a.material.opacity = (0.12 + 0.4 * span(t, 19 + Math.floor(i / 2) * 0.45, 21 + Math.floor(i / 2) * 0.45)) * span(t, 0, 3); });
      candles.forEach(({flame, order}) => { const k = span(t, 19.5 + order * 0.38, 20.5 + order * 0.38); flame.material.opacity = k * (0.75 + 0.2 * Math.sin(s * 9 + order * 2)); flame.scale.setScalar(0.35 + k * 0.2); });
      const open = span(t, 4.5, 6.5);
      leaves.forEach((g, i) => { g.rotation.y = (i ? -1 : 1) * (1 - open) * 1.5 + (i ? -0.18 : 0.18) * open; });
      turning.rotation.y = -((s * 0.55) % 1) * Math.PI * open; turning.visible = open > 0.9 && t % 8 < 3.6;
      book.visible = t > 3.5; book.position.y = 0.6 - (1 - span(t, 3.5, 5)) * 0.6 + Math.sin(s * 1.2) * 0.02; bookLight.material.opacity = 0.55 * open * (1 - 0.6 * hall);
      const grow = span(t, 11, 14), gone = span(t, 20, 23);
      tree.visible = grow > 0 && gone < 1; tree.scale.setScalar(0.2 + 0.8 * grow); limbs.material.opacity = grow * (1 - gone);
      pears.forEach((m, i) => {
        const drop = i < 4 ? span(t, 14.5 + i * 0.7, 16.5 + i * 0.7) : 0, {at, phase, fall} = m.userData;
        m.visible = grow > 0.4; m.position.copy(at); m.position.x += drop * (1.1 + fall * 0.7); m.position.z += drop * 0.6; m.position.y -= Math.sin(drop * Math.PI * 0.9) * at.y * 0.55;
        m.rotation.z = Math.sin(s * 2 + phase) * 0.12 + drop * 4; m.scale.setScalar(grow * (1 - gone) * 1.2);
      });
      const hour = span(t, 26.5, 29), now_ = span(t, 35.5, 37) * (1 - span(t, 43, 45));
      glass.visible = hour > 0; glassLines.material.opacity = 0.4 * hour * (1 - 0.5 * span(t, 45, 49));
      for (let i = 0; i < GRAINS; i++) {
        // sand that runs, and hangs still while she attends to the present
        const life = (i * 0.6180339 + (Math.min(t, 35.5) + Math.max(0, t - 44)) * 0.14 * still) % 1, y = 1.32 - life * 2.64, a = i * 2.4;
        const r = (0.05 + 0.6 * Math.sin((Math.abs(y) / 1.4) * Math.PI * 0.72)) * ((i % 11) / 11) + Math.sin(a + s) * now_ * 0.25;
        dummy.position.set(Math.cos(a) * r, y, Math.sin(a) * r); dummy.scale.setScalar(hour * (1 + now_ * Math.max(0, Math.sin(s * 3 + i)))); dummy.updateMatrix(); sand.setMatrixAt(i, dummy.matrix);
      }
      sand.instanceMatrix.needsUpdate = true;
      const rest = span(t, 45, 50);
      heart.position.set(Math.sin(s * 7) * 0.07 * (1 - rest), 0.98 + Math.cos(s * 9) * 0.05 * (1 - rest), 0.3);
      heart.material.opacity = span(t, 44, 46) * (0.55 + 0.25 * Math.sin(s * (8 - 6 * rest))); heart.scale.setScalar(0.3 + rest * 0.35);
      dawn.material.opacity = 0.65 * rest; dustMotes.rotation.y = s * 0.015;
      orbit(camera, look, 3.4 + hall * 0.7 - rest * 0.3, 1.5, 1.2, Math.sin(t * 0.13) * 0.12 * still);
      words[0].set(names[3], span(t, 5.2, 6.2) * (1 - span(t, 10.5, 11.5)), 0, 2.15, 0.1, camera);
      words[1].set(names[0], span(t, 29, 30.5) * (1 - span(t, 44, 45)), -1.35, 2.3, -1.4, camera);
      words[2].set(names[1], span(t, 35.5, 37) * (1 - span(t, 44, 45)), 0, 2.75, -1.4, camera);
      words[3].set(names[2], span(t, 31, 32.5) * (1 - span(t, 44, 45)), 1.35, 2.3, -1.4, camera);
      return {x: 0, y: 0.36 + Math.sin(t * 0.9) * 0.03 * still, z: 0, turn: span(t, 13, 15) * (1 - span(t, 18, 20)) * 0.6, spread: 0.12 + rest * 0.2,
        paws: rest, mood: {Curious: span(t, 5, 6) * (1 - span(t, 10, 11)) + now_, Surprised: span(t, 15, 15.6) * (1 - span(t, 17, 17.8)), Blink_Both: span(t, 47, 49), Smile: Math.max(span(t, 20, 22) * 0.5, rest)}};
    }
    return {scene, update};
  }

  // ==================== Plato ====================
  function plato() {
    const scene = room(0x050409, 0.018);
    // the cave: rock all round, a fire at her back, shadows on the far wall
    const cave = new T.Group(); scene.add(cave);
    const stone = new T.MeshStandardMaterial({color: 0x241c24, roughness: 1, flatShading: true});
    const rocks = Array.from({length: 70}, () => {
      const m = new T.Mesh(new T.DodecahedronGeometry(0.5 + rnd() * 0.75, 0), stone); cave.add(m);
      const a = rnd() * TAU, r = 3.5 + rnd() * 1.6; m.userData.at = V(Math.cos(a) * r, Math.max(-0.35, 1.2 + Math.sin(a) * r * 0.8), -3.6 + rnd() * 3.4); m.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6); return m;
    });
    const wall = picture(cave, 6.4, 3.4, card(640, 340, (c) => { const g = c.createRadialGradient(320, 230, 10, 320, 230, 340); g.addColorStop(0, '#d98b3a'); g.addColorStop(0.55, '#5a3018'); g.addColorStop(1, 'rgba(20,10,10,0)'); c.fillStyle = g; c.fillRect(0, 0, 640, 340); }));
    wall.position.set(0, 1.6, -3.3); wall.material.fog = false;
    const PUPPETS = [
      (c) => { c.moveTo(20, 150); c.quadraticCurveTo(30, 90, 70, 92); c.quadraticCurveTo(90, 40, 112, 60); c.lineTo(100, 82); c.quadraticCurveTo(130, 110, 120, 150); },  // a horse's head
      (c) => { c.moveTo(48, 160); c.lineTo(56, 88); c.quadraticCurveTo(30, 60, 52, 34); c.quadraticCurveTo(92, 12, 104, 50); c.quadraticCurveTo(106, 74, 84, 86); c.lineTo(94, 160); }, // a jar bearer
      (c) => { c.moveTo(14, 100); c.quadraticCurveTo(50, 40, 74, 92); c.quadraticCurveTo(100, 30, 138, 66); c.lineTo(96, 100); c.lineTo(84, 150); c.lineTo(66, 104); }, // a bird
      (c) => { c.moveTo(70, 160); c.lineTo(70, 100); c.bezierCurveTo(10, 100, 20, 20, 70, 40); c.bezierCurveTo(120, 10, 140, 100, 78, 100); c.lineTo(78, 160); }, // a tree
    ];
    const shades = PUPPETS.map((draw) => picture(cave, 0.9, 1.05, card(150, 175, (c) => { c.fillStyle = '#0a0506'; c.beginPath(); draw(c); c.closePath(); c.fill(); })));
    shades.forEach((m) => (m.material.fog = false));
    const fire = new T.Group(); fire.position.set(1.35, 0, 0.15); cave.add(fire);
    const tongues = Array.from({length: 7}, (_, i) => { const m = new T.Mesh(new T.ConeGeometry(0.09 + (i % 3) * 0.02, 0.5, 6), glow(i % 2 ? 0xff7a2a : 0xffd24a, {opacity: 0.75})); fire.add(m); m.position.set((rnd() - 0.5) * 0.35, 0.25, (rnd() - 0.5) * 0.25); return m; });
    const emberLight = halo(0xff8a3a, 2.4, fire); emberLight.position.y = 0.35;
    const chains = [-1, 1].map((side) => { const g = new T.Group(); cave.add(g); const links = Array.from({length: 14}, (_, i) => { const m = new T.Mesh(new T.TorusGeometry(0.055, 0.014, 6, 12), new T.MeshStandardMaterial({color: 0x8a8478, metalness: 0.7, roughness: 0.4, transparent: true})); g.add(m); m.rotation.y = i % 2 ? Math.PI / 2 : 0; return m; }); return {side, links}; });
    // outside: the Sun, the Academy, the chariot, the five solids and the stars
    const out = new T.Group(); scene.add(out);
    const sunCore = halo(0xfff2c0, 5, out), sunWide = halo(0xffb45e, 22, out);
    const rays = []; for (let i = 0; i < 72; i++) { const a = (i / 72) * TAU, r0 = 2.2 + (i % 2) * 0.5, r1 = 5 + (i % 3) * 2.2; rays.push(V(Math.cos(a) * r0, Math.sin(a) * r0, 0), V(Math.cos(a) * r1, Math.sin(a) * r1, 0)); }
    const sunRays = strokes(out, rays, 0xffd98a);
    const marble = new T.MeshStandardMaterial({color: 0xe9e2d2, roughness: 0.65, emissive: 0x1d1a18});
    const colonnade = new T.Group(); out.add(colonnade);
    const shaft = new T.CylinderGeometry(0.55, 0.68, 11, 16), cap = new T.BoxGeometry(1.7, 0.45, 1.7);
    for (let i = 0; i < 8; i++) for (const side of [-1, 1]) {
      const x = side * 9, z = 2 - i * 4.4;
      const column = new T.Mesh(shaft, marble); column.position.set(x, 5.5, z); colonnade.add(column);
      for (const y of [0.2, 11.2]) { const b = new T.Mesh(cap, marble); b.position.set(x, y, z); colonnade.add(b); }
    }
    for (const side of [-1, 1]) { const beam = new T.Mesh(new T.BoxGeometry(1.8, 0.9, 33), marble); beam.position.set(side * 9, 11.9, -13.4); colonnade.add(beam); }
    const lintel = picture(colonnade, 19.8, 1.9, card(1024, 98, (c) => { c.fillStyle = '#e9e2d2'; c.fillRect(0, 0, 1024, 98); c.fillStyle = '#4a3a28'; c.fillRect(0, 8, 1024, 3); c.fillRect(0, 86, 1024, 3); c.font = '600 46px Georgia'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ΑΓΕΩΜΕΤΡΗΤΟΣ ΜΗΔΕΙΣ ΕΙΣΙΤΩ', 512, 50); }));
    lintel.position.set(0, 13.2, -28);
    const gable = []; gable.push(V(-10, 14.2, -28), V(0, 18, -28), V(0, 18, -28), V(10, 14.2, -28), V(-10, 14.2, -28), V(10, 14.2, -28));
    for (const x of [-7, -3.5, 3.5, 7]) { gable.push(V(x - 0.35, 0, -28), V(x - 0.35, 12.2, -28), V(x + 0.35, 0, -28), V(x + 0.35, 12.2, -28)); }
    strokes(colonnade, gable, 0xffe6b0, 0.8);
    const steps = []; for (let i = -12; i <= 12; i++) steps.push(V(i * 1.5, 0, 4), V(i * 1.5, 0, -30)); for (let k = -20; k <= 2; k++) steps.push(V(-18, 0, k * 1.5), V(18, 0, k * 1.5));
    const ground = strokes(colonnade, steps, 0x8a7a9c, 0.3);
    // the charioteer and his two horses, one pale and willing, one dark and pulling away
    const horse = (body_, edge) => card(320, 240, (c) => {
      c.fillStyle = body_; c.strokeStyle = edge; c.lineWidth = 5; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(40, 110); c.quadraticCurveTo(70, 80, 150, 96); c.quadraticCurveTo(180, 90, 200, 56); c.lineTo(214, 22); c.lineTo(228, 44); c.quadraticCurveTo(262, 56, 294, 98); c.quadraticCurveTo(284, 112, 262, 104); c.quadraticCurveTo(236, 96, 228, 120); c.quadraticCurveTo(222, 150, 204, 156); c.lineTo(252, 188); c.lineTo(282, 176); c.lineTo(284, 192); c.lineTo(246, 212); c.lineTo(180, 166); c.lineTo(110, 166); c.lineTo(84, 192); c.lineTo(96, 232); c.lineTo(78, 232); c.lineTo(60, 184); c.lineTo(82, 150); c.quadraticCurveTo(54, 150, 40, 110); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(42, 112); c.quadraticCurveTo(4, 110, 8, 186); c.quadraticCurveTo(28, 140, 52, 140); c.fill(); c.stroke();
    });
    const chariot = new T.Group(); out.add(chariot);
    const pale = picture(chariot, 3.6, 2.7, horse('#f4ecd8', '#ffd27f')), dark = picture(chariot, 3.6, 2.7, horse('#141020', '#8f7bd0'));
    const car = []; for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU, b = ((i + 1) / 28) * TAU; car.push(V(-2.6 + Math.cos(a) * 0.75, -0.9 + Math.sin(a) * 0.75, 0), V(-2.6 + Math.cos(b) * 0.75, -0.9 + Math.sin(b) * 0.75, 0)); if (i % 4 === 0) car.push(V(-2.6, -0.9, 0), V(-2.6 + Math.cos(a) * 0.75, -0.9 + Math.sin(a) * 0.75, 0)); }
    car.push(V(-3.2, -0.2, 0), V(-1.8, -0.2, 0), V(-1.8, -0.2, 0), V(-1.6, 0.55, 0), V(-2.7, -0.2, 0), V(-2.6, 1.1, 0), V(-2.6, 0.8, 0), V(1.1, 0.65, 0.2), V(-2.6, 0.8, 0), V(0.6, 0.35, -0.2));
    strokes(chariot, car, 0xffd27f);
    const driver = halo(0xfff2c0, 0.9, chariot); driver.position.set(-2.6, 1.35, 0);
    const SOLIDS = [[new T.TetrahedronGeometry(1.25), 0xff7a3a], [new T.BoxGeometry(1.5, 1.5, 1.5), 0x8fd07a], [new T.OctahedronGeometry(1.2), 0xd2ecff], [new T.IcosahedronGeometry(1.15), 0x5aa8ff], [new T.DodecahedronGeometry(1.15), 0xd8a8ff]];
    const solids = SOLIDS.map(([geometry, color]) => {
      const g = new T.Group(); out.add(g);
      g.add(new T.LineSegments(new T.EdgesGeometry(geometry), new T.LineBasicMaterial({color, transparent: true, fog: false})));
      g.add(new T.Mesh(geometry, glow(color, {opacity: 0.12, fog: false})));
      const a = halo(color, 3.2, g); a.material.opacity = 0.35; return g;
    });
    const sky = []; for (let i = 0; i < 1500; i++) { const a = rnd() * TAU, h = rnd(), r = 40 + rnd() * 25; sky.push(Math.cos(a) * r * (1 - h * 0.4), h * 45 - 4, Math.sin(a) * r * (1 - h * 0.4)); }
    const skyGeometry = new T.BufferGeometry(); skyGeometry.setAttribute('position', new T.Float32BufferAttribute(sky, 3));
    const ideas = new T.Points(skyGeometry, new T.PointsMaterial({color: 0xfff4d6, size: 0.22, transparent: true, depthWrite: false, fog: false})); out.add(ideas);
    const words = Array.from({length: 7}, () => word(scene, 1));

    function update(t, camera, reduced, look, names) {
      const still = reduced ? 0 : 1, s = t * still;
      const freed = span(t, 12, 14.5), leave = span(t, 17, 25), vast = span(t, 20, 30);
      cave.visible = leave < 1;
      rocks.forEach((m) => { m.position.copy(m.userData.at).multiplyScalar(1 + leave * leave * 5); m.scale.setScalar(1 - leave * 0.8); });
      show(wall, span(t, 2, 5) * (1 - leave) * (0.85 + 0.1 * Math.sin(s * 11) * Math.sin(s * 7.3)));
      shades.forEach((m, i) => { const k = (i / shades.length + s * 0.045) % 1; m.position.set(-3 + k * 6, 1.25 + Math.abs(Math.sin(s * 3 + i)) * 0.07, -3.2 + i * 0.01); show(m, span(t, 4, 6) * Math.sin(k * Math.PI) * (1 - leave)); m.scale.setScalar(1.1 + Math.sin(s * 5 + i * 2) * 0.04); });
      tongues.forEach((m, i) => { const k = 0.75 + 0.4 * Math.sin(s * (9 + i) + i * 2); m.scale.set(1, k, 1); m.position.y = 0.25 * k; m.material.opacity = 0.7 * (1 - leave); });
      emberLight.material.opacity = (0.55 + 0.12 * Math.sin(s * 13)) * (1 - leave);
      chains.forEach(({side, links}) => links.forEach((m, i) => {
        const k = i / 13, broke = i > 6 ? freed : 0;
        m.position.set(side * (0.24 + k * 2.3) + side * broke * 0.5, 0.62 - Math.sin(k * Math.PI) * 0.35 - k * 0.5 - broke * (k * 0.9), 0.25 - k * 0.5); m.material.opacity = span(t, 5, 7) * (1 - span(t, 15, 18));
      }));
      out.visible = leave > 0;
      const dawn = span(t, 17.5, 24);
      for (const m of [sunCore, sunWide, sunRays]) m.position.set(0, 3 + dawn * 7.5, -31);
      sunCore.material.opacity = dawn; sunWide.material.opacity = 0.55 * dawn; sunRays.material.opacity = 0.55 * dawn; sunRays.rotation.z = s * 0.06;
      colonnade.position.y = (1 - span(t, 19, 27)) * -15; colonnade.visible = t > 19; ground.material.opacity = 0.35 * vast;
      const ride = span(t, 31, 40);
      chariot.visible = t > 30 && t < 44; chariot.position.set(-14 + ride * 24, 5.2 + ride * 3 + Math.sin(s * 2) * 0.25, -9);
      pale.position.set(1.1, 0.35 + Math.sin(s * 6) * 0.16, 0.2); dark.position.set(0.35, -0.15 + Math.sin(s * 7 + 2) * 0.3, -0.25); dark.rotation.z = Math.sin(s * 3.1) * 0.22 - 0.12;
      for (const m of [pale, dark]) m.material.opacity = span(t, 30.5, 32) * (1 - span(t, 42, 44));
      solids.forEach((g, i) => {
        const k = span(t, 39 + i * 0.8, 41.5 + i * 0.8), a = (i / 5) * TAU + s * 0.14;
        g.visible = k > 0; g.position.set(Math.sin(a) * 5.6, 4.6 + Math.sin(a * 2 + i) * 0.8, Math.cos(a) * 4 - 6); g.scale.setScalar(k); g.rotation.set(s * 0.3 + i, s * 0.4 + i * 2, 0);
        words[i].set(names[i], k, g.position.x, g.position.y - 1.75, g.position.z, camera); words[i].m.scale.setScalar(1.9);
      });
      ideas.material.opacity = span(t, 24, 34) * (0.6 + 0.4 * span(t, 50, 56));
      words[5].set(names[5], span(t, 6, 7.5) * (1 - span(t, 16, 17)), 0, 2.65, -1.5, camera);
      words[6].set(names[6], span(t, 24, 26) * (1 - span(t, 31, 32)), 0, 6.2, -8, camera); words[6].m.scale.setScalar(3);
      // from a few paces to the whole of it
      orbit(camera, look, 3.5 + vast * 10 - span(t, 52, 60) * 3, 1.45 + vast * 1.6, 1.2 + vast * 2.8, Math.sin(t * 0.1) * 0.2 * still * vast);
      return {x: 0, y: 0.32 + vast * 0.5 + Math.sin(t) * 0.04 * still, z: 0, turn: freed * (1 - span(t, 17, 19)) * 2.6, spread: 0.12 + vast * 0.45,
        mood: {Curious: span(t, 5, 7) * (1 - span(t, 12, 13)), Surprised: Math.max(span(t, 18, 19) * (1 - span(t, 22, 23)), span(t, 31, 32) * (1 - span(t, 35, 36))), Blink_Both: span(t, 19.5, 20.2) * (1 - span(t, 21.5, 22.3)), Smile: span(t, 42, 46)}};
    }
    return {scene, update};
  }

  return {jung: jung(), augustine: augustine(), plato: plato()};
}
