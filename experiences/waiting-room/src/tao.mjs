// What the empty room is full of: ink mountains, an old sage leaving on an ox, the
// two fish that chase each other into one circle, sun and moon, hanging scrolls with
// lines from the Daodejing and the "ten thousand things" rising from the middle.
// Every picture is drawn here; the quoted Chinese is the ancient text itself.

const TAU = Math.PI * 2;
const clamp = (x) => Math.max(0, Math.min(1, x));
const span = (t, a, b) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
const CREAM = '#cfc6ae', INK = '#0b0b12';

export function buildTao(T, {card, halo, flat}) {
  const group = new T.Group();
  let seed = 81; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const picture = (width, height, map, opacity = 1, more = {}) => {
    const m = new T.Mesh(new T.PlaneGeometry(width, height), flat(0xffffff, {map, opacity, fog: false, ...more}));
    m.userData.full = opacity; return m;
  };

  // ---------- mountains and water, nearer ones darker ----------
  const ridges = [[-13.5, 30, 9, '#3b4056', '#12131d', 0.9], [-11, 27, 7.2, '#2b3044', '#0b0c13', 0.95], [-8.6, 23, 5.4, '#1d2131', '#050508', 1]].map(([z, wide, tall, crest, foot, alpha], n) => {
    const map = card(1024, 384, (c) => {
      const line = [];
      let y = 210;
      for (let x = 0; x <= 1024; x += 16) {
        const peak = Math.max(0, Math.sin(x * 0.011 + n * 2.3)) ** 3 * 150 + Math.max(0, Math.sin(x * 0.027 + n * 5)) ** 4 * 70;
        const hollow = Math.exp(-(((x - 512) / 190) ** 2)) * 90; // the view stays open behind her
        y = 300 - peak + hollow - n * 6 + (rnd() - 0.5) * 16; line.push([x, Math.min(340, y)]);
      }
      const g = c.createLinearGradient(0, 110, 0, 384); g.addColorStop(0, crest); g.addColorStop(0.7, foot); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.beginPath(); c.moveTo(0, 384); for (const [x, h] of line) c.lineTo(x, h); c.lineTo(1024, 384); c.fill();
      c.strokeStyle = 'rgba(205,196,172,.5)'; c.lineWidth = 2; c.beginPath(); line.forEach(([x, h], i) => (i ? c.lineTo(x, h) : c.moveTo(x, h))); c.stroke();
    });
    const m = picture(wide, tall, map, alpha); m.position.set(0, tall * 0.24, z); group.add(m); return m;
  });

  // ---------- the old master rides west ----------
  const sage = picture(1.9, 1.5, card(320, 256, (c) => {
    c.shadowColor = '#e8dcb4'; c.shadowBlur = 14; c.fillStyle = c.strokeStyle = CREAM; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.ellipse(160, 168, 82, 40, 0, 0, TAU); c.fill();                           // the ox
    c.beginPath(); c.ellipse(250, 160, 32, 25, 0.5, 0, TAU); c.fill();
    c.lineWidth = 9; c.beginPath(); c.moveTo(246, 140); c.quadraticCurveTo(262, 104, 292, 112); c.moveTo(232, 142); c.quadraticCurveTo(216, 112, 226, 96); c.stroke();
    c.lineWidth = 15; c.beginPath(); for (const x of [104, 134, 188, 214]) { c.moveTo(x, 190); c.lineTo(x + (x % 3) * 3 - 3, 232); } c.stroke();
    c.lineWidth = 6; c.beginPath(); c.moveTo(80, 156); c.quadraticCurveTo(48, 170, 56, 208); c.stroke();
    c.beginPath(); c.moveTo(112, 134); c.quadraticCurveTo(128, 66, 160, 62); c.quadraticCurveTo(196, 70, 194, 140); c.fill(); // the rider
    c.beginPath(); c.arc(166, 52, 19, 0, TAU); c.fill(); c.beginPath(); c.arc(160, 31, 9, 0, TAU); c.fill();
    c.lineWidth = 4; c.beginPath(); c.moveTo(178, 60); c.quadraticCurveTo(196, 92, 182, 108); c.moveTo(170, 68); c.quadraticCurveTo(182, 96, 172, 112); c.stroke(); // his beard
    c.beginPath(); c.moveTo(108, 130); c.lineTo(70, 44); c.stroke(); c.beginPath(); c.ellipse(68, 40, 12, 17, -0.4, 0, TAU); c.stroke(); // staff and gourd
  }), 0.85);
  group.add(sage);

  // ---------- one circle, upright behind her ----------
  const circle = picture(4.3, 4.3, card(512, 512, (c) => {
    c.translate(256, 256); const R = 226;
    const disc = (x, y, r, color) => { c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
    disc(0, 0, R, INK);
    c.fillStyle = CREAM; c.beginPath(); c.arc(0, 0, R, -Math.PI / 2, Math.PI / 2); c.arc(0, R / 2, R / 2, Math.PI / 2, -Math.PI / 2); c.arc(0, -R / 2, R / 2, Math.PI / 2, -Math.PI / 2, true); c.fill();
    disc(0, -R / 2, R / 7, INK); disc(0, R / 2, R / 7, CREAM);
    c.strokeStyle = 'rgba(207,198,174,.8)'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke();
    // thirty spokes round a hub: it is the hollow that makes the wheel turn
    c.lineWidth = 2; for (let i = 0; i < 30; i++) { const a = (i / 30) * TAU; c.beginPath(); c.moveTo(Math.cos(a) * (R + 5), Math.sin(a) * (R + 5)); c.lineTo(Math.cos(a) * 252, Math.sin(a) * 252); c.stroke(); }
  }), 0.34);
  circle.position.set(0, 1.5, -3.4); group.add(circle);

  // ---------- the two fish, dark with a pale eye and pale with a dark one ----------
  const koiShape = () => {
    const s = new T.Shape();
    s.moveTo(0.34, 0); s.bezierCurveTo(0.3, 0.2, 0.02, 0.19, -0.16, 0.08); s.quadraticCurveTo(-0.28, 0.03, -0.34, 0.02);
    s.lineTo(-0.34, -0.02); s.quadraticCurveTo(-0.28, -0.03, -0.16, -0.08); s.bezierCurveTo(0.02, -0.19, 0.3, -0.2, 0.34, 0);
    return new T.ShapeGeometry(s, 20);
  };
  const tailShape = new T.Shape(); tailShape.moveTo(0, 0); tailShape.quadraticCurveTo(-0.14, 0.05, -0.3, 0.17); tailShape.quadraticCurveTo(-0.2, 0, -0.3, -0.17); tailShape.quadraticCurveTo(-0.14, -0.05, 0, 0);
  const koi = [[0xe9e2cf, 0x0b0b12], [0x14151f, 0xe9e2cf]].map(([body, eye]) => {
    const g = new T.Group(); group.add(g);
    const skin = flat(body, {fog: false}), head = new T.Mesh(koiShape(), skin), tail = new T.Mesh(new T.ShapeGeometry(tailShape, 12), skin);
    tail.position.x = -0.32; const dot = new T.Mesh(new T.CircleGeometry(0.042, 16), flat(eye, {fog: false})); dot.position.set(0.18, 0, 0.005);
    const edge = new T.Line(new T.BufferGeometry().setFromPoints(head.geometry.parameters.shapes.getPoints(20)), new T.LineBasicMaterial({color: 0x8d7c56, transparent: true, fog: false}));
    g.add(head, tail, dot, edge); const shine = halo(body === 0x14151f ? 0x4b5486 : 0x8d7c56, 0.9, g); shine.position.z = -0.05; shine.material.opacity = 0.4;
    return {g, tail, shine};
  });

  // ---------- sun and moon ----------
  const sun = halo(0xffd9a0, 1.1, group), moon = halo(0x9db4ff, 0.9, group);
  const disc = new T.Mesh(new T.CircleGeometry(0.16, 40), flat(0xf3e6c2, {fog: false})); group.add(disc);
  const crescent = picture(0.38, 0.38, card(128, 128, (c) => { c.fillStyle = '#dbe4ff'; c.beginPath(); c.arc(64, 64, 56, 0, TAU); c.fill(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(90, 50, 50, 0, TAU); c.fill(); })); group.add(crescent);

  // ---------- scrolls let down one by one ----------
  const LINES = ['道可道非常道', '無之以為用', '道生一一生二', '上善若水', '自知者明', '千里之行始於足下'];
  const SPOTS = [[-1.75, -2.4], [1.75, -2.4], [-2.9, -1.7], [2.9, -1.7], [-3.9, -3.3], [3.9, -3.3]];
  const scrolls = LINES.map((text, i) => {
    const map = card(128, 640, (c) => {
      c.fillStyle = '#e4d9bc'; c.fillRect(8, 24, 112, 592);
      c.fillStyle = '#3a2416'; c.fillRect(0, 8, 128, 18); c.fillRect(0, 614, 128, 18);
      c.fillStyle = '#14100c'; c.textAlign = 'center'; c.textBaseline = 'middle';
      const step = Math.min(88, 520 / text.length); c.font = `600 ${step * 0.82}px "Noto Serif CJK SC","Songti SC","SimSun","PMingLiU",serif`;
      [...text].forEach((ch, k) => c.fillText(ch, 64, 320 + (k - (text.length - 1) / 2) * step));
      c.fillStyle = '#9c2b1c'; c.fillRect(82, 560, 26, 26); // the seal
    });
    const pivot = new T.Group(); pivot.position.set(SPOTS[i][0], 3.15 - (i > 3 ? -0.3 : 0), SPOTS[i][1]); group.add(pivot);
    const sheet = picture(0.4, 2, map, 0.92); sheet.position.y = -1; pivot.add(sheet);
    return {pivot, sheet};
  });

  // ---------- one, two, three, ten thousand things ----------
  const COUNT = 520, grains = new T.InstancedMesh(new T.CircleGeometry(0.018, 8), flat(0xffffff, {fog: false}), COUNT);
  const dummy = new T.Object3D();
  for (let i = 0; i < COUNT; i++) grains.setColorAt(i, new T.Color(i % 2 ? 0xe9e2cf : 0x6a74a8));
  grains.frustumCulled = false; group.add(grains);

  const fade = (mesh, a) => { mesh.visible = a > 0.005; mesh.material.opacity = mesh.userData.full * a; };

  // d: seconds since the room appeared
  function update(d, still, at) {
    const t = d * still;
    ridges.forEach((m, i) => { const k = span(d, 0.4 + i * 0.5, 4 + i * 0.5); fade(m, k); m.position.y = m.geometry.parameters.height * 0.24 - (1 - k) * 1.2 + Math.sin(t * 0.17 + i) * 0.04; });
    const walk = clamp((d - 3) / (at.end - 3));
    fade(sage, span(d, 3.5, 6)); sage.position.set(-4.6 + walk * 7.4, 2.05 + Math.abs(Math.sin(t * 2.2)) * 0.035 + Math.sin(walk * Math.PI) * 0.25, -8.4);
    sage.scale.setScalar(1 - walk * 0.35);
    fade(circle, span(d, 1.5, 5)); circle.rotation.z = -t * 0.12; circle.scale.setScalar(0.6 + 0.4 * span(d, 1.5, 6));
    koi.forEach(({g, tail, shine}, i) => {
      const come = span(d, 2.4, 5.4), a = t * 0.75 + i * Math.PI, r = 1.22 + (1 - come) * 3;
      g.visible = come > 0;
      g.position.set(Math.cos(a) * r, 1.08 + Math.sin(a) * r * 0.62, Math.sin(a) * 0.42 - 0.12);
      g.rotation.set(0, 0, a + Math.PI / 2 + Math.sin(t * 5 + i) * 0.09); g.scale.setScalar(0.9 * come);
      tail.rotation.z = Math.sin(t * 7 + i * 2) * 0.42; shine.material.opacity = 0.35 * come;
    });
    const day = t * 0.22 + 0.5, up = span(d, 2, 5);
    for (const [k, light, body] of [[0, sun, disc], [1, moon, crescent]]) {
      const a = day + k * Math.PI; light.position.set(Math.cos(a) * 2.7, 2.35 + Math.sin(a) * 0.85, -3.1);
      body.position.copy(light.position); body.position.z += 0.02; light.material.opacity = 0.7 * up; body.visible = up > 0; body.scale.setScalar(up);
    }
    scrolls.forEach(({pivot, sheet}, i) => {
      const down = span(d, 1.2 + i * 2.6, 3.4 + i * 2.6);
      pivot.visible = down > 0; pivot.scale.y = Math.max(0.02, down); pivot.rotation.z = Math.sin(t * 0.7 + i * 1.9) * 0.035;
      sheet.material.opacity = 0.92 * span(d, 1.2 + i * 2.6, 2 + i * 2.6);
    });
    const many = span(d, at.tails + 4, at.tails + 11);
    for (let i = 0; i < COUNT; i++) {
      const life = ((i * 0.6180339 + t * 0.055) % 1), a = (i % 2) * Math.PI + life * 9 + (i % 7) * 0.09 + t * 0.2;
      const r = 0.25 + life * life * 4.2;
      dummy.position.set(Math.cos(a) * r, 0.04 + life * life * 2.6 + Math.sin(i) * 0.08, Math.sin(a) * r * 0.75 - 0.2);
      dummy.scale.setScalar(i < COUNT * many ? Math.sin(life * Math.PI) * (0.5 + (i % 5) * 0.22) : 0); dummy.updateMatrix(); grains.setMatrixAt(i, dummy.matrix);
    }
    grains.visible = many > 0; grains.instanceMatrix.needsUpdate = true;
  }

  return {group, update};
}
