// The rest of the cabin, for when the viewer turns round: side walls with round
// windows (the same sky shows through them), the hatch to the Recreation Deck,
// lockers, a bunk, the second pilot's station, floor and ceiling.
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export function buildShipInterior(T, {solid, flat, card}) {
  const ship = new T.Group();
  const X0 = -2.6, X1 = 4.2, Z0 = -1.45, Z1 = 4.6, Y0 = 0.02, Y1 = 3.5;
  const add = (mesh, x, y, z, parent = ship) => { mesh.position.set(x, y, z); parent.add(mesh); return mesh; };
  const box = (w, h, d, color, x, y, z, parent) => add(new T.Mesh(new T.BoxGeometry(w, h, d), solid(color)), x, y, z, parent);
  const soft = (w, h, d, color, x, y, z, parent, r = 0.05) => add(new T.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), solid(color)), x, y, z, parent);
  const lit = (w, h, d, color, x, y, z, parent) => add(new T.Mesh(new T.BoxGeometry(w, h, d), flat(color)), x, y, z, parent);
  // a wall or deck with round openings, drawn in its own plane
  const sheet = (w, h, holes, color) => {
    const shape = new T.Shape();
    shape.moveTo(0, 0); shape.lineTo(w, 0); shape.lineTo(w, h); shape.lineTo(0, h); shape.closePath();
    for (const [x, y, r] of holes) shape.holes.push(new T.Path().absarc(x, y, r, 0, Math.PI * 2, true));
    return new T.Mesh(new T.ShapeGeometry(shape, 40), solid(color, {side: T.DoubleSide}));
  };
  const porthole = (r, parent, x, y) => {
    add(new T.Mesh(new T.TorusGeometry(r + 0.02, 0.07, 10, 48), solid(0x3d4a63)), x, y, 0.02, parent);
    add(new T.Mesh(new T.TorusGeometry(r + 0.1, 0.017, 8, 48), solid(0xb8975a)), x, y, 0.03, parent);
    for (let i = 0; i < 8; i++) add(new T.Mesh(new T.SphereGeometry(0.022, 8, 6), solid(0xd9b77a)), x + Math.cos(i * Math.PI / 4) * (r + 0.1), y + Math.sin(i * Math.PI / 4) * (r + 0.1), 0.05, parent);
  };
  // each wall is a group whose local x runs along it, facing into the cabin (+z)
  const wall = (x, z, turn, length, holes) => {
    const g = new T.Group(); g.position.set(x, Y0, z); g.rotation.y = turn; ship.add(g);
    g.add(sheet(length, Y1 - Y0, holes, 0x222a3d));
    for (let i = 0; i < Math.floor(length / 0.62); i++) for (let j = 0; j < 6; j++) {
      const px = 0.34 + i * 0.62, py = 0.32 + j * 0.57;
      if (holes.some(([hx, hy, r]) => Math.abs(px - hx) < r + 0.36 && Math.abs(py - hy) < r + 0.34)) continue;
      box(0.57, 0.52, 0.04, [0x4a5670, 0x55617b, 0x414b63][(i * 2 + j) % 3], px, py, 0.025, g);
    }
    for (const [hx, hy, r] of holes) porthole(r, g, hx, hy);
    lit(length - 0.3, 0.025, 0.02, 0xffc46b, length / 2, 0.08, 0.06, g);
    return g;
  };
  const depth = Z1 - Z0, width = X1 - X0;
  const left = wall(X0, Z1, Math.PI / 2, depth, [[2.2, 1.55, 0.52], [4.4, 1.55, 0.52]]);
  const right = wall(X1, Z0, -Math.PI / 2, depth, [[2.3, 1.7, 0.8]]);
  const back = wall(X1, Z1, Math.PI, width, []);

  // deck plates and ceiling with a skylight
  const plates = card(512, 512, (c, w) => {
    c.fillStyle = '#20263a'; c.fillRect(0, 0, w, w);
    c.strokeStyle = '#39435f'; c.lineWidth = 5;
    for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * w / 4, 0); c.lineTo(i * w / 4, w); c.moveTo(0, i * w / 4); c.lineTo(w, i * w / 4); c.stroke(); }
    c.fillStyle = '#39435f'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (const [x, y] of [[14, 14], [114, 14], [14, 114], [114, 114]]) { c.beginPath(); c.arc(i * 128 + x, j * 128 + y, 4, 0, 7); c.fill(); }
  });
  const floor = add(new T.Mesh(new T.PlaneGeometry(width, depth), solid(0xffffff, {map: plates})), (X0 + X1) / 2, Y0, (Z0 + Z1) / 2);
  floor.rotation.x = -Math.PI / 2;
  const ceiling = sheet(width, depth, [[3.4, 3.2, 0.75]], 0x1b2234);
  ceiling.rotation.x = Math.PI / 2; add(ceiling, X0, Y1, Z0);
  const sky = add(new T.Mesh(new T.TorusGeometry(0.77, 0.06, 10, 48), solid(0xb8975a)), X0 + 3.4, Y1 - 0.02, Z0 + 3.2);
  sky.rotation.x = Math.PI / 2;
  for (const x of [-1.4, 3.0]) lit(0.14, 0.02, 3.6, 0xdde8ff, x, Y1 - 0.02, 1.6);
  for (const x of [-0.7, 2.3]) {
    const rail = add(new T.Mesh(new T.CylinderGeometry(0.025, 0.025, 4.2, 10), solid(0x9aa7c4)), x, Y1 - 0.18, 1.6);
    rail.rotation.x = Math.PI / 2;
    for (const z of [-0.4, 1.6, 3.6]) box(0.04, 0.18, 0.04, 0x9aa7c4, x, Y1 - 0.09, z);
  }

  // back: the hatch to the Recreation Deck (local x runs from the right wall leftwards)
  const sign = (w, h, text, parent, x, y, z) => {
    const map = card(512, Math.round(512 * h / w), (c, W, H) => {
      c.fillStyle = '#1a2133'; c.fillRect(0, 0, W, H); c.strokeStyle = '#8d9ab5'; c.lineWidth = 6; c.strokeRect(3, 3, W - 6, H - 6);
      c.fillStyle = '#eef1f8'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${H * 0.52}px Georgia`; c.fillText(text, W / 2, H / 2, W - 30);
    });
    return add(new T.Mesh(new T.PlaneGeometry(w, h), flat(0xffffff, {map})), x, y, z, parent);
  };
  const hx = 3.3; // in front of the pilot seat, seen when the viewer turns right round
  add(new T.Mesh(new T.CircleGeometry(0.82, 48), solid(0x2c3550)), hx, 1.12, 0.07, back);
  add(new T.Mesh(new T.TorusGeometry(0.84, 0.09, 10, 56), solid(0x7c89a8)), hx, 1.12, 0.1, back);
  add(new T.Mesh(new T.CircleGeometry(0.2, 32), flat(0x8fd4ff)), hx, 1.5, 0.09, back);
  add(new T.Mesh(new T.TorusGeometry(0.22, 0.03, 8, 32), solid(0xb8975a)), hx, 1.5, 0.11, back);
  add(new T.Mesh(new T.TorusGeometry(0.24, 0.035, 8, 32), solid(0xd9b77a)), hx, 0.92, 0.16, back);
  for (let i = 0; i < 3; i++) box(0.48, 0.045, 0.045, 0xd9b77a, hx, 0.92, 0.16, back).rotation.z = i * Math.PI / 3;
  sign(1.3, 0.24, 'REC DECK · ZERO-G', back, hx, 2.2, 0.08);

  // lockers with a spare helmet, a shelf, a pinned queue ticket, a star chart
  for (const [i, name] of ['SOPHIA', 'N-047', '—'].entries()) {
    const x = 0.75 + i * 0.52;
    soft(0.48, 1.55, 0.3, 0x56627e, x, 0.8, 0.18, back, 0.03);
    box(0.04, 0.16, 0.03, 0xd9b77a, x + 0.16, 0.86, 0.34, back);
    for (let k = 0; k < 3; k++) box(0.28, 0.018, 0.01, 0x222a3d, x, 1.36 + k * 0.055, 0.335, back);
    sign(0.34, 0.11, name, back, x, 1.15, 0.34);
  }
  add(new T.Mesh(new T.SphereGeometry(0.22, 28, 20), new T.MeshStandardMaterial({color: 0xbfd8ff, transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0.4, depthWrite: false})), 0.75, 1.8, 0.2, back);
  add(new T.Mesh(new T.TorusGeometry(0.15, 0.03, 8, 32), solid(0x9aa7c4)), 0.75, 1.62, 0.2, back).rotation.x = Math.PI / 2;
  const shelfX = 5.3;
  box(1.2, 0.05, 0.24, 0x2f3850, shelfX, 1.45, 0.14, back);
  [0xd9c9a0, 0x344ebe, 0x8a5a3a, 0xc5ad70, 0x2b2f8f, 0xd9d4c5, 0x17635f, 0x9a3f4f].forEach((color, i) => {
    const h = 0.28 + (i % 3) * 0.045;
    box(0.085, h, 0.17, color, shelfX - 0.48 + i * 0.105, 1.48 + h / 2, 0.14, back);
  });
  const chart = card(512, 360, (c, w, h) => {
    c.fillStyle = '#0d1430'; c.fillRect(0, 0, w, h);
    const stars = [[60, 250], [130, 190], [215, 215], [268, 120], [350, 150], [430, 80], [390, 265], [300, 290]];
    c.strokeStyle = '#59c8e8'; c.lineWidth = 3; c.beginPath(); stars.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke();
    c.fillStyle = '#ffe9b0'; for (const [x, y] of stars) { c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); }
  });
  add(new T.Mesh(new T.PlaneGeometry(1.0, 0.7), flat(0xffffff, {map: chart})), shelfX, 2.35, 0.08, back);
  const ticket = sign(0.34, 0.18, 'N-047', back, 4.35, 1.75, 0.08); ticket.rotation.z = -0.14;

  // left: a bunk under the two windows, with a blanket and a pillow
  soft(2.3, 0.22, 0.66, 0x2f3850, 3.3, 0.36, 0.36, left);
  soft(2.2, 0.14, 0.6, 0xd9d4c5, 3.3, 0.53, 0.36, left, 0.06);
  soft(1.3, 0.08, 0.64, 0x344ebe, 2.85, 0.6, 0.37, left, 0.035);
  soft(0.42, 0.14, 0.44, 0xf1e7cf, 4.15, 0.66, 0.34, left, 0.07);
  for (const x of [2.25, 4.35]) box(0.1, 0.26, 0.5, 0x252b3c, x, 0.13, 0.36, left);
  sign(0.8, 0.18, 'QUIET HOURS', left, 3.3, 2.45, 0.07);

  // right: the second pilot's station, its seat empty
  soft(2.8, 0.14, 0.55, 0x1f263a, 2.3, 0.78, 0.3, right);
  box(2.6, 0.7, 0.12, 0x252b3c, 2.3, 0.36, 0.08, right);
  const readout = card(256, 160, (c, w, h) => {
    c.fillStyle = '#071423'; c.fillRect(0, 0, w, h); c.strokeStyle = '#7df0c0'; c.lineWidth = 4;
    c.beginPath(); for (let x = 12; x < w - 12; x += 6) c.lineTo(x, h * 0.45 + Math.sin(x / 17) * 26 * (x / w)); c.stroke();
    c.fillStyle = '#ffc46b'; for (let i = 0; i < 6; i++) c.fillRect(20 + i * 38, h - 24 - (i * 29) % 40, 24, (i * 29) % 40 + 10);
  });
  for (const x of [1.35, 2.05, 2.75]) add(new T.Mesh(new T.PlaneGeometry(0.6, 0.38), flat(0xffffff, {map: readout})), x, 1.02, 0.14, right).rotation.x = -0.14;
  for (let i = 0; i < 26; i++) lit(0.05, 0.025, 0.035, [0x7fd6ff, 0xffc46b, 0x52627f, 0xff6b7a][i % 4], 1.0 + i * 0.1, 0.87, 0.42 - (i % 3) * 0.06, right);
  soft(0.6, 0.12, 0.52, 0x4a5268, 3.35, 0.55, 1.05, right);
  soft(0.58, 0.8, 0.14, 0x3a4154, 3.35, 0.98, 1.34, right, 0.06);
  box(0.14, 0.5, 0.14, 0x252b3c, 3.35, 0.25, 1.05, right);

  const lamp = new T.PointLight(0xffd9a8, 4, 7, 1.6); lamp.position.set(0.9, 3.0, 3.2); ship.add(lamp);
  return ship;
}
