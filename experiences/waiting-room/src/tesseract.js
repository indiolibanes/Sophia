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
const PLACES = [[-5.6, 1.5, -4.2], [5.4, 3.9, -7.4], [-3.4, -1.5, -10], [3.6, -1.3, -3.6], [0, 3.7, -7.6], [8.2, 1.4, -13.5], [0, 2.1, -2.8]];
const HOME = [0, 0.6, 1.6];

export function buildTesseract(T, {card, emblem}) {
  const scene = new T.Scene(); scene.background = new T.Color(0x05040c); scene.fog = new T.FogExp2(0x05040c, 0.085);
  scene.add(new T.HemisphereLight(0xfff0dc, 0x1a1640, 1.9));
  const key = new T.DirectionalLight(0xffdca6, 1.4); key.position.set(1.5, 3, 3); scene.add(key);
  const rim = new T.DirectionalLight(0x6f7dff, 1.8); rim.position.set(-2, 1, -3); scene.add(rim);
  const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const glow = (color, more = {}) => new T.MeshBasicMaterial({color, transparent: true, depthWrite: false, blending: T.AdditiveBlending, ...more});
  let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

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

  // six small ways a room can be: a door, a bed, a window, a ladder, a tree, a moon
  const doodles = [
    (c) => { c.strokeRect(44, 30, 40, 76); c.fillRect(72, 66, 5, 5); },
    (c) => { c.strokeRect(22, 70, 84, 22); c.strokeRect(22, 54, 20, 16); },
    (c) => { c.strokeRect(34, 30, 60, 54); c.beginPath(); c.moveTo(64, 30); c.lineTo(64, 84); c.moveTo(34, 57); c.lineTo(94, 57); c.stroke(); },
    (c) => { c.beginPath(); c.moveTo(46, 24); c.lineTo(38, 108); c.moveTo(82, 24); c.lineTo(90, 108); for (let y = 36; y < 100; y += 16) { c.moveTo(44, y); c.lineTo(84, y); } c.stroke(); },
    (c) => { c.beginPath(); c.moveTo(64, 108); c.lineTo(64, 60); c.stroke(); c.beginPath(); c.arc(64, 48, 26, 0, TAU); c.stroke(); },
    (c) => { c.beginPath(); c.arc(64, 62, 30, 0.6, TAU - 0.6); c.stroke(); c.beginPath(); c.arc(84, 62, 22, 1.9, TAU - 1.9, false); c.stroke(); },
  ].map((draw) => card(128, 128, (c) => { c.strokeStyle = c.fillStyle = '#fff'; c.lineWidth = 5; c.shadowColor = '#fff'; c.shadowBlur = 8; draw(c); }));
  const plane = new T.PlaneGeometry(0.9, 0.9), dummy = new T.Object3D(), tint = new T.Color();
  const contents = doodles.map((map, d) => {
    const list = cells.filter((_, i) => i % doodles.length === d);
    const mesh = new T.InstancedMesh(plane, glow(0xffffff, {map, opacity: 0.55}), list.length);
    list.forEach((c, i) => {
      dummy.position.set(c[0], c[1], c[2]); dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, tint.set([0xffd9a0, 0x9fb0ff, 0xd8b4ff, 0x8fe0d8][(i + d) % 4]));
    });
    lattice.add(mesh); return mesh;
  });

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
      c.fillStyle = g; c.fillRect(0, 0, 256, 320); paint[id](c);
    });
    const picture = new T.Mesh(new T.PlaneGeometry(1, 1.25), new T.MeshBasicMaterial({map, transparent: true, fog: false}));
    const border = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1.08, 1.33, 0.3)), new T.LineBasicMaterial({color: 0xffd27f, transparent: true, fog: false}));
    const halo = new T.Mesh(new T.PlaneGeometry(1.5, 1.75), glow(0xffb45e, {opacity: 0.12, fog: false})); halo.position.z = -0.2;
    group.add(halo, picture, border);
    return {id, group, picture, border, halo};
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
    hero.vel.lerp(want, 1 - Math.exp(-4 * dt));
    hero.pos.addScaledVector(hero.vel, dt);
    hero.pos.set(Math.max(-11, Math.min(11, hero.pos.x)), Math.max(-4.5, Math.min(6.5, hero.pos.y)), Math.max(-17, Math.min(4, hero.pos.z)));
    hero.speed = hero.vel.length();
    for (let i = 0; i < doors.length; i++) {
      if (!open(i)) continue;
      if (hero.pos.clone().add(V(0, 0.35, 0)).distanceTo(at(i)) < (goal === i ? 0.75 : goal === null ? 0.7 : 0)) return i;
    }
    return null;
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
    walls.material.opacity = 0.3 * inside; strings.material.opacity = (0.18 + 0.08 * Math.sin(t * 1.7) * still) * inside;
    contents.forEach((m, i) => { m.material.opacity = inside * (0.4 + 0.22 * Math.sin(t * 1.1 + i * 1.9) * still); });

    // the view: behind her, turned by dragging
    const dir = aimOf(look), dist = tall ? 4.6 : 3.5;
    const eye = hero.pos.clone().addScaledVector(dir, -dist); eye.y += 0.75;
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
    });

    const come = span(t, TESS.inside - 0.6, TESS.choose + 0.4);
    const toCamera = Math.atan2(-(camera.position.x - hero.pos.x), -(camera.position.z - hero.pos.z));
    const heading = hero.speed > 0.4 ? Math.atan2(-hero.vel.x, -hero.vel.z) : toCamera;
    hero.facing = turnTo(hero.facing, heading, 0.14);
    return {visible: come > 0, x: hero.pos.x, y: hero.pos.y - (1 - come) * 1.6 + Math.sin(t * 1.4) * 0.05 * still, z: hero.pos.z, h: hero.facing, speed: hero.speed};
  }

  return {scene, update, step, home, doors, hero};
}
