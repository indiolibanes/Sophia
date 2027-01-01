// Scene 1 of the film study, "Orbit Reading": strapped into the pilot seat with a
// blue-green hardcover, the journey passing outside a very wide window.
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {buildAscentSky} from './ascent-sky.js';
import {buildShipInterior} from './ship-interior.js';

export function buildOrbitReading(T, {solid, flat, card, earth}) {
  const scene = new T.Scene();
  scene.background = new T.Color(0x02030a);
  scene.add(new T.HemisphereLight(0x9fb8e8, 0x1a1420, 1.2));
  const key = new T.DirectionalLight(0xbfdcff, 1.7); key.position.set(3, 2, -1); scene.add(key);
  const warm = new T.DirectionalLight(0xffd9a8, 1.1); warm.position.set(-1.5, 1.8, 2.5); scene.add(warm);
  const add = (mesh, x, y, z, parent = scene) => { mesh.position.set(x, y, z); parent.add(mesh); return mesh; };
  const box = (w, h, d, color, x, y, z, parent = scene) => add(new T.Mesh(new T.BoxGeometry(w, h, d), solid(color)), x, y, z, parent);
  const soft = (w, h, d, color, x, y, z, parent = scene, r = 0.05) => add(new T.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), solid(color)), x, y, z, parent);

  // outside: stars and the same planet the launch leaves behind
  const spots = [];
  for (let i = 0, n = 97; i < 700; i++) {
    const next = () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
    spots.push((next() - 0.5) * 60, (next() - 0.3) * 30, -20 - next() * 6);
  }
  const stars = new T.BufferGeometry(); stars.setAttribute('position', new T.Float32BufferAttribute(spots, 3));
  const outside = new T.Group(); scene.add(outside);
  outside.add(new T.Points(stars, new T.PointsMaterial({color: 0xdfe6ff, size: 1.6, sizeAttenuation: false})));
  const around = []; // stars for the side windows and the skylight
  for (let i = 0, n = 53; i < 900; i++) {
    const next = () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
    const a = next() * Math.PI * 2, y = next() * 2 - 1, q = Math.sqrt(1 - y * y);
    if (Math.sin(a) * q > -0.55) around.push(Math.cos(a) * q * 40, y * 40, Math.sin(a) * q * 40);
  }
  const ring = new T.BufferGeometry(); ring.setAttribute('position', new T.Float32BufferAttribute(around, 3));
  outside.add(new T.Points(ring, new T.PointsMaterial({color: 0xdfe6ff, size: 1.6, sizeAttenuation: false})));
  scene.add(buildShipInterior(T, {solid, flat, card}));
  const planet = earth.clone(); planet.scale.setScalar(13); planet.position.set(2.2, -10.85, -15); planet.rotation.set(0.5, 0, 0.12); outside.add(planet); // wholly behind the wall
  const comet = add(new T.Mesh(new T.SphereGeometry(0.035, 8, 8), flat(0xfff4c8)), 0, 0, -6, outside);
  const trail = add(new T.Mesh(new T.PlaneGeometry(0.9, 0.012), flat(0xffe6a0, {transparent: true, opacity: 0.5})), 0.45, -0.02, 0, comet);
  trail.rotation.z = -0.07;

  // the wall around the giant window, with chamfered corners
  const octagon = (x0, x1, y0, y1, c, path = new T.Path()) => {
    path.moveTo(x0 + c, y0); path.lineTo(x1 - c, y0); path.lineTo(x1, y0 + c); path.lineTo(x1, y1 - c);
    path.lineTo(x1 - c, y1); path.lineTo(x0 + c, y1); path.lineTo(x0, y1 - c); path.lineTo(x0, y0 + c); path.closePath();
    return path;
  };
  const WIN = [-2.2, 4.9, 0.5, 3.5, 0.6]; // a wall of glass: the view is the room
  const hull = (outer, hole, depth, color, z, parent) => {
    const shape = outer; shape.holes.push(hole);
    add(new T.Mesh(new T.ExtrudeGeometry(shape, {depth, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 2}), solid(color)), 0, 0, z, parent);
  };
  const wall = (win, parent) => {
    hull(octagon(-9, 11, -12, 9, 0.1, new T.Shape()), octagon(...win), 0.12, 0x161c2e, -1.55, parent);
    hull(octagon(win[0] - 0.14, win[1] + 0.14, win[2] - 0.14, win[3] + 0.14, win[4] + 0.08, new T.Shape()), octagon(...win), 0.14, 0x39435c, -1.45, parent);
  };
  const reading = new T.Group(); scene.add(reading);
  wall(WIN, reading);
  box(0.07, 3.0, 0.08, 0x2a3144, 3.15, 2.0, -1.38, reading);
  // for the climb the window is one tall pane: the landscape is the subject
  const climb = new T.Group(); scene.add(climb); climb.visible = false;
  wall([-2.5, 5.4, 0.46, 4.7, 0.9], climb);
  add(new T.Mesh(new T.BoxGeometry(0.035, 0.035, 0.02), flat(0xffb24a)), 5.52, 1.35, -1.27, climb);
  const view = buildAscentSky(T); view.sky.visible = false; scene.add(view.sky);
  const ascent = (on) => { outside.visible = reading.visible = !on; climb.visible = view.sky.visible = on; comet.visible = true; planet.scale.setScalar(13); planet.position.set(2.2, -10.85, -15); planet.rotation.set(0.5, 0, 0.12); };
  // in orbit: the tall pane again, with the whole planet standing in it
  const globe = (tall) => {
    ascent(false); reading.visible = false; climb.visible = true; comet.visible = false;
    planet.scale.setScalar(tall ? 2.2 : 3.9); planet.position.set(tall ? 1.1 : 6.2, tall ? 5.6 : 3, -15); planet.rotation.set(0, 0, 0);
  };

  // console under the window, with a few calm lights
  soft(7.6, 0.2, 0.5, 0x1f263a, 1.4, 0.3, -1.12);
  for (let i = 0; i < 46; i++) box(0.05, 0.025, 0.03, [0x7fd6ff, 0xffc46b, 0x52627f, 0x52627f][i % 4], -1.5 + i * 0.13, 0.415, -0.95 - (i % 3) * 0.07).material = flat([0x7fd6ff, 0xffc46b, 0x52627f, 0x52627f][i % 4]);
  const screen = card(256, 128, (c, w, h) => {
    c.fillStyle = '#071423'; c.fillRect(0, 0, w, h); c.strokeStyle = '#59c8e8'; c.lineWidth = 3;
    c.beginPath(); c.arc(w * 0.28, h * 0.6, 38, 0, 7); c.stroke();
    c.beginPath(); c.ellipse(w * 0.28, h * 0.6, 62, 20, -0.4, 0, 7); c.stroke();
    for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#ffc46b' : '#59c8e8'; c.fillRect(w * 0.58, 22 + i * 19, 40 + (i * 37) % 60, 6); }
  });
  for (const x of [1.15, 1.85, 2.55, 3.25]) add(new T.Mesh(new T.PlaneGeometry(0.55, 0.27), flat(0xffffff, {map: screen})), x, 0.24, -0.86, reading);

  // pilot seat: tall padded back, headrest, arm rests and pedestal
  const chair = new T.Group(); scene.add(chair);
  soft(0.66, 0.12, 0.52, 0x4a5268, 0, -0.07, -0.05, chair);
  soft(0.64, 0.98, 0.16, 0x3a4154, 0, 0.42, -0.36, chair, 0.07);
  soft(0.44, 0.72, 0.07, 0x59627a, 0, 0.4, -0.27, chair, 0.03);
  soft(0.42, 0.24, 0.18, 0x4a5268, 0, 1.0, -0.37, chair, 0.08);
  for (const s of [-1, 1]) {
    soft(0.11, 0.1, 0.5, 0x2c3346, s * 0.42, 0.13, -0.08, chair, 0.04);
    soft(0.09, 0.66, 0.2, 0x2c3346, s * 0.37, 0.42, -0.31, chair, 0.04);
  }
  box(0.16, 0.4, 0.16, 0x252b3c, 0, -0.34, -0.05, chair);

  // seat belt: two shoulder straps and a lap belt meeting in a gold buckle. It belongs
  // to the chair; on her skin it tore wherever the legs and hips bent.
  const webbing = new T.MeshStandardMaterial({color: 0xe0a43a, emissive: 0x4a3006, roughness: 0.7, side: T.DoubleSide});
  const gold = new T.MeshStandardMaterial({color: 0xf0c566, emissive: 0x5a3f0c, metalness: 0.55, roughness: 0.3});
  const ribbon = (points, width) => {
    const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
    const verts = [], index = [], steps = 32;
    for (let i = 0; i <= steps; i++) {
      const p = curve.getPoint(i / steps), along = curve.getTangent(i / steps);
      // flat against her: across is perpendicular to the strap and to straight ahead
      const across = along.clone().cross(new T.Vector3(0, 0, 1)).normalize().multiplyScalar(width / 2);
      verts.push(p.x - across.x, p.y - across.y, p.z - across.z, p.x + across.x, p.y + across.y, p.z + across.z);
      if (i < steps) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(verts, 3));
    geometry.setIndex(index); geometry.computeVertexNormals();
    chair.add(new T.Mesh(geometry, webbing));
  };
  for (const s of [-1, 1]) ribbon([[s * 0.18, 0.86, -0.27], [s * 0.15, 0.52, 0.04], [s * 0.125, 0.34, 0.215], [s * 0.04, 0.2, 0.238]], 0.036);
  ribbon([[-0.36, 0.0, -0.16], [-0.2, 0.15, 0.13], [0, 0.18, 0.235], [0.2, 0.15, 0.13], [0.36, 0.0, -0.16]], 0.055);
  add(new T.Mesh(new RoundedBoxGeometry(0.085, 0.075, 0.025, 2, 0.01), gold), 0, 0.185, 0.245, chair);

  // the book: two covers hinged at the spine, pages, and one that lifts
  const book = new T.Group(); scene.add(book);
  const leaves = [-1, 1].map((s) => {
    const half = new T.Group(); half.rotation.z = s * 0.16; book.add(half);
    box(0.2, 0.022, 0.27, 0x17635f, s * 0.1, 0, 0, half);
    box(0.185, 0.026, 0.25, 0xf1e7cf, s * 0.096, 0.022, 0, half);
    for (let i = 0; i < 7; i++) box(0.13 - (i % 3) * 0.015, 0.002, 0.008, 0x8b8272, s * 0.096, 0.037, -0.09 + i * 0.03, half);
    return half;
  });
  const page = new T.Group(); page.position.y = 0.05; book.add(page);
  box(0.18, 0.004, 0.245, 0xfaf3df, 0.092, 0, 0, page);

  // the planet turns below, and something passes in orbit and catches her eye
  const paint = (t) => {
    planet.rotation.y = 0.6 + t * 0.012;
    const k = (t - 2.9) / 1.8;
    comet.visible = k > 0 && k < 1;
    comet.position.set(6 - 6 * k, 3.1 - 0.45 * k, -6);
  };
  return {scene, chair, book, leaves, page, paint, ascent, globe, sky: view.uniforms};
}
