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
// a four-pointed star, the shape of the mark on her forehead
function spark(c, x, y, r, color, tall = 1) {
  c.save(); c.fillStyle = color; c.shadowColor = color; c.shadowBlur = r * 1.6; c.beginPath(); c.moveTo(x, y - r * tall);
  c.quadraticCurveTo(x + r * 0.12, y - r * 0.12, x + r * 0.62, y); c.quadraticCurveTo(x + r * 0.12, y + r * 0.12, x, y + r * tall);
  c.quadraticCurveTo(x - r * 0.12, y + r * 0.12, x - r * 0.62, y); c.quadraticCurveTo(x - r * 0.12, y - r * 0.12, x, y - r * tall);
  c.fill(); c.restore();
}

function foldedMoon() {
  const [el, c] = surface(360), next = seeded(47), mid = [156, 160];
  const ring = (n, r, turn) => Array.from({ length: n }, (_, i) => {
    const a = (i / n) * TAU + turn, k = r * (0.93 + next() * 0.09);
    return [180 + Math.cos(a) * k, 180 + Math.sin(a) * k];
  });
  const outer = ring(14, 146, 0.1), inner = ring(7, 82, 0.35);
  glow(c, 180, 180, 180, '214,206,240', 0.28);
  const facet = (a, b, d) => {
    const x = (a[0] + b[0] + d[0]) / 3 - 180, y = (a[1] + b[1] + d[1]) / 3 - 180;
    const lit = Math.max(0, Math.min(1, 0.55 - (x * 0.62 + y * 0.55) / 190 + (next() - 0.5) * 0.3));
    path(c, [a, b, d]);
    c.fillStyle = `rgb(${62 + lit * 175},${60 + lit * 166},${92 + lit * 122})`; c.fill();
    c.strokeStyle = `rgba(255,248,224,${0.12 + lit * 0.3})`; c.lineWidth = 1.4; c.stroke();
  };
  for (let i = 0; i < 7; i++) {
    const a = inner[i], b = inner[(i + 1) % 7], o = [outer[2 * i], outer[(2 * i + 1) % 14], outer[(2 * i + 2) % 14]];
    facet(mid, a, b); facet(a, o[0], o[1]); facet(a, o[1], b); facet(b, o[1], o[2]);
  }
  return el;
}

function brassPlanet() {
  const [el, c] = surface(360);
  const band = (from, to) => {
    c.save(); c.translate(180, 180); c.rotate(-0.32); c.strokeStyle = '#8fd4ff'; c.shadowColor = '#8fd4ff'; c.shadowBlur = 12;
    for (const [rx, width] of [[150, 7], [132, 2]]) { c.lineWidth = width; c.beginPath(); c.ellipse(0, 0, rx, rx * 0.24, 0, from, to); c.stroke(); }
    c.restore();
  };
  glow(c, 180, 180, 178, '255,196,107', 0.22);
  band(Math.PI, TAU);
  const g = c.createRadialGradient(146, 138, 8, 180, 180, 98);
  g.addColorStop(0, '#fff0c4'); g.addColorStop(0.35, '#d9a94e'); g.addColorStop(0.8, '#7a5422'); g.addColorStop(1, '#2c1c10');
  c.fillStyle = g; c.beginPath(); c.arc(180, 180, 92, 0, TAU); c.fill();
  c.save(); c.clip(); c.strokeStyle = 'rgba(60,38,14,.35)'; c.lineWidth = 3;
  for (let i = -3; i <= 3; i++) { c.beginPath(); c.ellipse(180, 180 + i * 25, 96, 18, -0.32, 0, Math.PI); c.stroke(); }
  c.restore();
  band(0, Math.PI);
  spark(c, 292, 88, 14, '#fff3cf');
  return el;
}

function paperBird() {
  const [el, c] = surface(420);
  // a folded crane in profile: head bent down, one wing raised, the far one behind, tail up
  const at = {
    beak: [44, 176], head: [88, 122], crown: [110, 156], breast: [168, 262], wing: [190, 36],
    far: [300, 82], back: [272, 244], tail: [390, 108], keel: [222, 322], shoulder: [216, 222],
  };
  const faces = [['beak', 'head', 'crown'], ['head', 'breast', 'crown'], ['shoulder', 'far', 'back'], ['breast', 'wing', 'back'], ['back', 'tail', 'keel'], ['breast', 'back', 'keel']];
  glow(c, 220, 180, 200, '120,110,220', 0.2);
  faces.forEach((f, i) => { path(c, f.map((k) => at[k])); c.fillStyle = `rgba(${i % 2 ? '242,232,205' : '150,160,255'},${0.2 + (i % 3) * 0.11})`; c.fill(); });
  c.strokeStyle = 'rgba(255,214,128,.8)'; c.lineWidth = 2; c.shadowColor = '#ffc46b'; c.shadowBlur = 9;
  faces.forEach((f) => { path(c, f.map((k) => at[k])); c.stroke(); });
  Object.values(at).forEach(([x, y], i) => spark(c, x, y, 11 + (i % 3) * 4, '#ffe9b0'));
  return el;
}

function tailNebula() {
  const [el, c] = surface(420), next = seeded(163);
  // the curl of her tail: thick in the middle, cream at the tip
  const at = (k) => {
    const a = 2.5 - k * 4.3, r = 148 - k * 70;
    return [214 + Math.cos(a) * r, 222 - Math.sin(a) * r];
  };
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 620; i++) {
    const k = next(), [x, y] = at(k), wide = 8 + Math.sin(k * Math.PI * 0.92) * 46;
    const rgb = k > 0.74 ? '238,226,196' : next() < 0.3 ? '132,96,230' : '52,72,190';
    glow(c, x + (next() - 0.5) * wide, y + (next() - 0.5) * wide, 7 + next() * wide * 0.5, rgb, 0.085);
  }
  const chain = [0.04, 0.17, 0.3, 0.38, 0.52, 0.66, 0.8, 0.95].map((k, i) => { const [x, y] = at(k); return [x + ((i % 2) * 2 - 1) * 13, y + (((i + 1) % 3) - 1) * 9]; });
  c.strokeStyle = 'rgba(255,205,110,.7)'; c.lineWidth = 1.8; c.shadowColor = '#ffc46b'; c.shadowBlur = 8; path(c, chain, false); c.stroke();
  chain.forEach(([x, y], i) => spark(c, x, y, i % 3 ? 10 : 17, '#ffdf9a'));
  return el;
}

function marginNebula() {
  const [el, c] = surface(420), next = seeded(911);
  glow(c, 210, 250, 190, '96,120,230', 0.24);
  for (const side of [-1, 1]) {
    const x = (v) => 210 + side * v;
    c.beginPath(); c.moveTo(x(4), 246); c.quadraticCurveTo(x(78), 208, x(166), 236); c.lineTo(x(150), 326);
    c.quadraticCurveTo(x(74), 300, x(4), 334); c.closePath();
    c.fillStyle = 'rgba(214,206,240,.2)'; c.fill(); c.strokeStyle = 'rgba(255,240,205,.75)'; c.lineWidth = 2.4; c.stroke();
    // unreadable handwriting: the note in the margin, too far away to read
    c.strokeStyle = 'rgba(255,224,158,.5)'; c.lineWidth = 1.5;
    for (let row = 0; row < 5; row++) {
      c.beginPath();
      for (let v = 24; v < 134 - row * 5; v += 3) c.lineTo(x(v), 250 + row * 14 - Math.sin((v / 166) * Math.PI) * 17 + Math.sin(v * 0.9 + row) * 2.6 * next());
      c.stroke();
    }
  }
  for (let i = 0; i < 90; i++) {
    const k = next(), x = 210 + (next() - 0.5) * (90 + k * 260), y = 236 - k * 200;
    if (i % 9) { c.fillStyle = `rgba(255,224,158,${1 - k * 0.8})`; c.beginPath(); c.arc(x, y, 1 + next() * 2.2, 0, TAU); c.fill(); }
    else spark(c, x, y, 7 + (1 - k) * 9, '#ffe9b0');
  }
  return el;
}

function foreheadStar() {
  const [el, c] = surface(420);
  glow(c, 210, 210, 205, '255,196,107', 0.3); glow(c, 210, 210, 80, '255,240,200', 0.7);
  c.strokeStyle = 'rgba(255,214,128,.38)'; c.lineWidth = 1.6;
  for (const r of [112, 150]) { c.beginPath(); c.ellipse(210, 210, r, r * 0.34, -0.5, 0, TAU); c.stroke(); }
  spark(c, 210, 210, 104, '#ffd68a', 1.45);
  spark(c, 210, 210, 48, '#fff6da');
  spark(c, 210, 38, 15, '#ffe9b0'); spark(c, 210, 388, 21, '#ffe9b0');
  return el;
}

const BODIES = [
  { size: 3.0, glow: false, paint: foldedMoon },
  { size: 3.6, glow: false, paint: brassPlanet },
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
