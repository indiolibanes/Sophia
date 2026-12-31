// What comes after the Pale Blue Dot. The dot opens into a ring, the ring into a
// passage of hexagrams and folded paper, and the passage into a dim room that is
// useful because it is empty. There her tail becomes nine, a paper bird turns into
// butterflies (who is dreaming whom?) and a fish learns to be sky. The images are
// borrowed from Daoist reading and Chinese myth; every one of them is drawn here.
const TAU = Math.PI * 2;
const clamp = (x) => Math.max(0, Math.min(1, x));
const span = (t, a, b) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };

// seconds from the moment the dot opens
export const DREAM = {tunnel: 3, hall: 13, tails: 18, butterflies: 25, fish: 30.5, turn: 37, end: 41};

export function buildDream(T, {card}) {
  const scene = new T.Scene(); scene.background = new T.Color(0x04030a); scene.fog = new T.FogExp2(0x04030a, 0.052);
  scene.add(new T.HemisphereLight(0xfff0dc, 0x1a1640, 1.7));
  const key = new T.DirectionalLight(0xffdca6, 1.5); key.position.set(1.5, 3, 2.5); scene.add(key);
  const rim = new T.DirectionalLight(0x6f7dff, 2.2); rim.position.set(-2, 2, -3); scene.add(rim);
  const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const flat = (color, more = {}) => new T.MeshBasicMaterial({color, transparent: true, depthWrite: false, side: T.DoubleSide, ...more});
  const glowMap = card(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  });
  const halo = (color, size, parent = scene) => {
    const s = new T.Sprite(new T.SpriteMaterial({map: glowMap, color, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false}));
    s.scale.setScalar(size); parent.add(s); return s;
  };
  let seed = 47; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

  // ---------- the gate: a dot becomes a ring ----------
  const gate = new T.Group(); gate.position.set(0, 1.2, 0); scene.add(gate);
  const rings = [0, 1, 2].map((i) => {
    const ring = new T.Mesh(new T.TorusGeometry(1, 0.012 + i * 0.006, 8, 160, TAU * (0.96 - i * 0.09)), flat([0xbfe0ff, 0xffd27f, 0xb98cff][i], {blending: T.AdditiveBlending, fog: false}));
    gate.add(ring); return ring;
  });
  const core = halo(0x9fd0ff, 0.1, gate);

  // ---------- the passage ----------
  const tunnel = new T.Group(); scene.add(tunnel);
  // broken and unbroken lines, six to a figure
  const figures = [63, 0, 21, 42, 56, 7, 45, 18].map((bits) => card(128, 160, (c) => {
    c.shadowColor = '#ffc46b'; c.shadowBlur = 12; c.fillStyle = '#ffe2a8';
    for (let i = 0; i < 6; i++) {
      const y = 22 + i * 22;
      if (bits & (1 << i)) c.fillRect(22, y, 84, 9);
      else { c.fillRect(22, y, 36, 9); c.fillRect(70, y, 36, 9); }
    }
  }));
  const figureMaterials = figures.map((map) => flat(0xffffff, {map, blending: T.AdditiveBlending}));
  const tile = new T.PlaneGeometry(0.62, 0.78), SPACING = 2.1, LOOP = 26;
  const coils = Array.from({length: LOOP}, (_, i) => {
    const coil = new T.Group(); tunnel.add(coil);
    for (let j = 0; j < 8; j++) {
      const a = (j / 8) * TAU, m = new T.Mesh(tile, figureMaterials[(i * 3 + j * 5) % 8]);
      m.position.set(Math.cos(a) * 3.1, Math.sin(a) * 3.1, 0); m.rotation.z = a - Math.PI / 2; coil.add(m);
    }
    const stroke = new T.Mesh(new T.TorusGeometry(3.75, 0.035, 6, 96, TAU * (0.82 + (i % 3) * 0.05)), flat([0x5a63d8, 0xc9a2ff, 0xffc46b, 0x57b8c9][i % 4], {blending: T.AdditiveBlending}));
    coil.add(stroke); return coil;
  });
  const shard = new T.TetrahedronGeometry(0.14, 0);
  const shards = Array.from({length: 90}, (_, i) => {
    const m = new T.Mesh(shard, new T.MeshLambertMaterial({color: [0xf1ead8, 0xdccfae, 0x8f97d8, 0xd9a94e][i % 4], flatShading: true}));
    const a = rnd() * TAU, r = 1.2 + rnd() * 1.6; m.userData = {a, r, z: rnd() * LOOP * SPACING, spin: 0.5 + rnd() * 2};
    m.scale.set(0.5 + rnd(), 0.2 + rnd() * 0.6, 0.5 + rnd()); tunnel.add(m); return m;
  });

  // ---------- the room ----------
  const hall = new T.Group(); scene.add(hall);
  const taiji = card(1024, 1024, (c) => {
    const R = 490;
    c.translate(512, 512);
    const disc = (x, y, r, color) => { c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
    disc(0, 0, R, '#12102a');
    c.fillStyle = '#e9e0c8'; c.beginPath(); c.arc(0, 0, R, -Math.PI / 2, Math.PI / 2); c.arc(0, R / 2, R / 2, Math.PI / 2, -Math.PI / 2); c.arc(0, -R / 2, R / 2, Math.PI / 2, -Math.PI / 2, true); c.fill();
    disc(0, -R / 2, R / 8, '#12102a'); disc(0, R / 2, R / 8, '#e9e0c8');
    // the edge of a brush, not of a compass
    for (let i = 0; i < 46; i++) {
      c.strokeStyle = `rgba(233,224,200,${0.06 + rnd() * 0.3})`; c.lineWidth = 1 + rnd() * 6;
      const from = rnd() * TAU; c.beginPath(); c.arc(0, 0, R - 8 + rnd() * 18, from, from + 0.3 + rnd() * 1.6); c.stroke();
    }
  });
  const floor = new T.Mesh(new T.CircleGeometry(3.4, 96), flat(0xffffff, {map: taiji})); floor.rotation.x = -Math.PI / 2; floor.renderOrder = 1; hall.add(floor);
  const ripples = [0, 1, 2, 3].map(() => {
    const m = new T.Mesh(new T.TorusGeometry(1, 0.008, 6, 128), flat(0x9aa8ff, {blending: T.AdditiveBlending}));
    m.rotation.x = -Math.PI / 2; m.position.y = 0.02; hall.add(m); return m;
  });
  // the eight trigrams stand round her like quiet furniture
  const trigrams = Array.from({length: 8}, (_, i) => {
    const map = card(128, 96, (c) => {
      c.shadowColor = '#ffc46b'; c.shadowBlur = 10; c.fillStyle = '#ffdf9c';
      for (let k = 0; k < 3; k++) { const y = 16 + k * 28; if (i & (1 << k)) c.fillRect(14, y, 100, 11); else { c.fillRect(14, y, 43, 11); c.fillRect(71, y, 43, 11); } }
    });
    const a = (i / 8) * TAU + TAU / 16, m = new T.Mesh(new T.PlaneGeometry(0.9, 0.68), flat(0xffffff, {map, blending: T.AdditiveBlending}));
    m.position.set(Math.sin(a) * 4.7, 1.9, Math.cos(a) * 4.7); m.lookAt(0, 1.9, 0); hall.add(m); return m;
  });
  const paper = new T.MeshBasicMaterial({color: 0xffb45e, transparent: true, opacity: 0.92});
  const lanterns = Array.from({length: 12}, (_, i) => {
    const g = new T.Group(); hall.add(g);
    const body = new T.Mesh(new T.SphereGeometry(0.17, 14, 10), paper); body.scale.y = 1.25; g.add(body);
    for (const y of [0.22, -0.22]) { const cap = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 0.035, 10), new T.MeshLambertMaterial({color: 0x3a1420})); cap.position.y = y; g.add(cap); }
    halo(0xff9a3c, 1.0, g).material.opacity = 0.55;
    const side = i % 2 ? 1 : -1;
    g.userData = {x: side * (1.7 + rnd() * 2.3), y: 0.7 + rnd() * 2.8, z: -0.4 - rnd() * 3.6, p: rnd() * TAU};
    return g;
  });
  const enso = new T.Mesh(new T.RingGeometry(1.34, 1.52, 160, 1, Math.PI * 0.62, -TAU * 0.93), flat(0xf1e7cf, {opacity: 0.85}));
  enso.position.set(0, 1.16, -1.15); hall.add(enso);

  // nine tails of light: thick in the middle, cream at the tip
  const indigo = new T.Color(0x2b36a8), violet = new T.Color(0x8a5cf0), cream = new T.Color(0xfff0c8);
  const SEG = 48, SIDES = 10;
  const tails = Array.from({length: 9}, (_, k) => {
    const a = ((k - 4) / 4) * 2.05, s = Math.sin(a), c = Math.cos(a);
    const curve = new T.CatmullRomCurve3([V(0, 0, 0), V(s * 0.45, c * 0.3 - 0.05, -0.25), V(s * 1.15, c * 0.85, -0.42), V(s * 1.62 + c * 0.22 * (k % 2 ? 1 : -1), c * 1.5 - s * 0.22 * (k % 2 ? 1 : -1), -0.5)]);
    const geometry = new T.TubeGeometry(curve, SEG, 0.13, SIDES, false), at = geometry.attributes.position, colors = [];
    const centre = V(), v = V(), color = new T.Color();
    for (let i = 0; i <= SEG; i++) {
      const u = i / SEG, thick = Math.sin(Math.PI * (0.08 + u * 0.92)) * (0.55 + u * 0.65);
      curve.getPointAt(u, centre);
      for (let j = 0; j <= SIDES; j++) {
        const n = i * (SIDES + 1) + j;
        v.fromBufferAttribute(at, n).sub(centre).multiplyScalar(thick).add(centre); at.setXYZ(n, v.x, v.y, v.z);
        color.copy(indigo).lerp(violet, span(u, 0.2, 0.65)).lerp(cream, span(u, 0.66, 0.9)); colors.push(color.r, color.g, color.b);
      }
    }
    geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    const mesh = new T.Mesh(geometry, new T.MeshBasicMaterial({vertexColors: true, transparent: true, opacity: 0.82, depthWrite: false}));
    const pivot = new T.Group(); pivot.position.set(0, 0.82, -0.3); pivot.add(mesh); hall.add(pivot);
    const tip = halo(0xffd98a, 0.34, pivot); tip.position.copy(curve.getPointAt(1));
    return {pivot, geometry, tip, order: [4, 3, 5, 2, 6, 1, 7, 0, 8].indexOf(k)};
  });

  // origami butterflies: two folded triangles each
  const wing = new T.BufferGeometry();
  wing.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, 0.16, 0.12, 0, 0.11, -0.01, 0, 0, 0, 0, 0.11, -0.01, 0, 0.09, -0.11, 0], 3));
  wing.computeVertexNormals();
  const butterflies = Array.from({length: 44}, (_, i) => {
    const g = new T.Group(); hall.add(g);
    const material = flat([0xfff0c8, 0xffc46b, 0x9fb0ff, 0xd8b4ff][i % 4]);
    const left = new T.Mesh(wing, material), right = new T.Mesh(wing, material); left.scale.x = -1; g.add(left, right);
    g.userData = {left, right, a: rnd() * TAU, r: 0.5 + rnd() * 2.4, y: rnd() * 2.4, p: rnd() * TAU, lag: rnd() * 2.5, size: i ? 0.55 + rnd() * 0.8 : 4.2};
    return g;
  });

  // the fish under the floor, and the bird it turns into
  const outline = (points, color) => {
    const shape = new T.Shape(); shape.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) { const p = points[i]; p.length === 4 ? shape.quadraticCurveTo(...p) : shape.lineTo(...p); }
    const g = new T.Group();
    g.add(new T.Mesh(new T.ShapeGeometry(shape, 24), flat(color, {opacity: 0.7, fog: false})));
    g.add(new T.Line(new T.BufferGeometry().setFromPoints(shape.getPoints(24)), new T.LineBasicMaterial({color: 0xffd98a, transparent: true, fog: false})));
    return g;
  };
  const fish = outline([[3, 0], [1.8, 1.25, -0.4, 0.75], [-1.6, 0.35, -2.2, 0.12], [-3.2, 1.05], [-2.75, 0], [-3.2, -1.05], [-2.2, -0.12], [-1.6, -0.35, -0.4, -0.75], [1.8, -1.25, 3, 0]], 0x4453d6);
  hall.add(fish);
  const bird = new T.Group(); hall.add(bird);
  const halfWing = [[0, 0.5], [1.6, 2.3, 4.2, 1.9], [6.6, 1.6, 7.4, 2.9], [6.2, 0.5], [6.9, 0.55], [5.2, -0.35], [5.7, -0.55], [3.6, -0.7], [1.7, -0.5, 0.45, -1.1], [0, -2.6]];
  const wings = [1, -1].map((side) => { const half = outline(halfWing, 0x29307e); half.scale.x = side; bird.add(half); return half; });
  const head = outline([[0, 1.7], [0.42, 1.15, 0.16, 0.45], [-0.16, 0.45], [-0.42, 1.15, 0, 1.7]], 0x3a429c); bird.add(head);
  const sun = halo(0xffd27f, 9, bird); sun.position.set(0, 0.4, -0.3);

  const fade = (object, a) => object.traverse((o) => { if (o.material) { o.userData.full ??= o.material.opacity; o.material.opacity = o.userData.full * a; } });

  // Where she is, and how the camera sees it, at d seconds into the passage.
  function update(d, camera, reduced, look) {
    const still = reduced ? 0 : 1, inGate = d < DREAM.tunnel + 0.6, inTunnel = d >= DREAM.tunnel - 0.2 && d < DREAM.hall, inHall = d >= DREAM.hall;
    gate.visible = inGate; tunnel.visible = inTunnel; hall.visible = inHall;
    scene.fog.density = inHall ? 0.045 : 0.062;

    if (inGate) {
      const open = span(d, 0.3, 2.7), through = span(d, 2.6, 3.6);
      rings.forEach((ring, i) => {
        ring.scale.setScalar(0.02 + open * (1.1 + i * 0.28) + through * (7 + i * 2));
        ring.rotation.z = d * (0.6 + i * 0.5) * (i % 2 ? -1 : 1) * still; ring.material.opacity = 1 - through;
      });
      core.scale.setScalar(0.08 + open * 1.1 + span(d, 2.3, 3) * 26 * (1 - span(d, 3, 3.6)));
      core.material.opacity = 1 - span(d, 3.1, 3.6);
      core.material.color.set(0x9fd0ff).lerp(cream, span(d, 1, 2.6));
    }

    if (inTunnel) {
      const s = d - DREAM.tunnel, travel = (s * 4.2 + s * s * 0.55) * (reduced ? 0.25 : 1), length = LOOP * SPACING;
      const bend = (z) => [Math.sin(z * 0.11 + s * 0.9) * -z * 0.05 * still, 1.2 + Math.cos(z * 0.08 + s * 0.6) * -z * 0.035 * still];
      coils.forEach((coil, i) => {
        const z = 5 - ((((i * SPACING - travel) % length) + length) % length), [x, y] = bend(z);
        coil.position.set(x, y, z); coil.rotation.z = i * 0.31 + s * (i % 2 ? 0.45 : -0.3) * still;
      });
      shards.forEach((m) => {
        const u = m.userData, z = 5 - ((((u.z - travel * 1.25) % length) + length) % length), [x, y] = bend(z), a = u.a + s * 0.35 * still;
        m.position.set(x + Math.cos(a) * u.r, y + Math.sin(a) * u.r, z); m.rotation.set(s * u.spin, s * u.spin * 0.7, 0);
      });
    }

    let turn = 0;
    if (inHall) {
      floor.rotation.z = d * 0.09 * still;
      // the floor turns to still water so the fish can be seen under it
      floor.material.opacity = 1 - 0.5 * span(d, DREAM.fish - 0.8, DREAM.fish + 0.4) * (1 - span(d, DREAM.fish + 3.5, DREAM.fish + 5));
      ripples.forEach((m, i) => { const k = ((d * 0.22 + i / 4) % 1); m.scale.setScalar(0.3 + k * 5); m.material.opacity = 0.55 * (1 - k) * span(d, DREAM.hall + 1, DREAM.hall + 3); });
      trigrams.forEach((m, i) => { m.material.opacity = 0.8 * span(d, DREAM.hall + 0.8 + i * 0.3, DREAM.hall + 1.8 + i * 0.3); });
      lanterns.forEach((g, i) => {
        const u = g.userData, rise = span(d, DREAM.hall + i * 0.18, DREAM.hall + 3 + i * 0.18);
        g.position.set(u.x + Math.sin(d * 0.4 + u.p) * 0.12 * still, u.y - (1 - rise) * 3 + Math.sin(d * 0.8 + u.p) * 0.1 * still, u.z);
      });
      const drawn = span(d, DREAM.hall + 2, DREAM.hall + 5);
      enso.geometry.setDrawRange(0, Math.floor(drawn * 160) * 6);
      tails.forEach((t) => {
        const grown = span(d, DREAM.tails + t.order * 0.55, DREAM.tails + 1.3 + t.order * 0.55);
        t.pivot.visible = grown > 0.001;
        t.geometry.setDrawRange(0, Math.floor(grown * SEG) * SIDES * 6);
        t.pivot.rotation.z = Math.sin(d * 1.3 + t.order) * 0.055 * still;
        t.tip.material.opacity = span(grown, 0.9, 1) * (0.6 + 0.4 * Math.sin(d * 3 + t.order * 1.7) * still);
      });
      butterflies.forEach((g, i) => {
        const u = g.userData, k = span(d, DREAM.butterflies + (i ? u.lag : 0), DREAM.butterflies + (i ? u.lag : 0) + 2.2);
        g.visible = k > 0;
        const a = u.a + d * (0.28 + (i % 5) * 0.05) * (i % 2 ? 1 : -1) * still, flap = Math.sin(d * (i ? 9 : 3.2) + u.p) * 0.9 * still + 0.35;
        u.left.rotation.y = flap; u.right.rotation.y = -flap;
        if (i) g.position.set(Math.cos(a) * u.r * k, 0.95 + (u.y - 0.7) * k + Math.sin(d * 1.7 + u.p) * 0.12, Math.sin(a) * u.r * k * 0.6);
        else { // the one that looks back at her
          const near = span(d, DREAM.butterflies + 2, DREAM.butterflies + 4.5), gone = span(d, DREAM.fish + 0.5, DREAM.fish + 2);
          g.position.set(1.35 - near * 0.55 + gone * 2.4, 2.25 - near * 0.45 + gone * 2 + Math.sin(d * 1.6) * 0.08, 0.3);
        }
        g.scale.setScalar(u.size * k); g.rotation.x = -0.35;
      });
      const swim = span(d, DREAM.fish, DREAM.fish + 3.4), leap = span(d, DREAM.fish + 2.7, DREAM.fish + 5);
      fish.visible = swim > 0 && leap < 1;
      fish.position.set(-6 + swim * 8 - leap * 2, -0.35 + leap * 2.2, -1.2 - leap * 4.8);
      fish.rotation.set(-Math.PI / 2 * (1 - leap), 0, Math.sin(d * 4) * 0.07 * still + leap * 0.9);
      fade(fish, span(d, DREAM.fish, DREAM.fish + 0.8) * (1 - leap));
      bird.visible = leap > 0;
      bird.position.set(0, -0.4 + span(d, DREAM.fish + 2.7, DREAM.fish + 6.5) * 3.7, -6.2);
      bird.scale.setScalar(0.25 + span(d, DREAM.fish + 2.7, DREAM.fish + 6.2) * 0.75);
      wings.forEach((w, i) => { w.rotation.y = (i ? 1 : -1) * (0.12 + Math.sin(d * 2.1) * 0.3 * still); });
      fade(bird, leap);
      turn = span(d, DREAM.turn, DREAM.turn + 3.2);
    }

    // she floats at the centre of it all
    const sit = span(d, DREAM.hall + 0.6, DREAM.hall + 2.4);
    const her = {visible: d >= DREAM.tunnel + 0.3, x: 0, z: 0, y: 0.35, roll: 0, sit: 0, spread: 0, clean: inHall};
    if (inTunnel) {
      const s = d - DREAM.tunnel, come = span(s, 0, 2.2);
      her.z = -3 + come * 4.6; her.y = 0.62 + Math.sin(s * 1.9) * 0.14 * still; her.x = Math.sin(s * 1.1) * 0.45 * still;
      her.roll = (s * 0.5 + span(s, 5.5, 8.5) * TAU) * still; her.spread = 0.55;
    } else if (inHall) { her.sit = sit; her.y = 0.3 + span(d, DREAM.hall, DREAM.hall + 3) * 0.16 + Math.sin(d * 1.1) * 0.035 * still; }

    // the camera: close in the passage, then stepping back as the room grows
    const wide = Math.max(1, Math.min(1.3, 0.85 / camera.aspect));
    let distance = 4.6, height = 1.35, aim = 1.12;
    if (inHall) {
      const settle = span(d, DREAM.hall, DREAM.hall + 4), open = span(d, DREAM.tails - 0.5, DREAM.tails + 4), sky = span(d, DREAM.fish + 2.4, DREAM.fish + 5);
      distance = 6.4 - settle * 2.6 + open * 0.9 + sky * 2.2;
      height = 2.6 - settle * 1.35 + span(d, DREAM.fish, DREAM.fish + 1) * (1 - sky) * 1.3 - sky * 0.55;
      aim = 0.95 + open * 0.15 - span(d, DREAM.fish, DREAM.fish + 1) * (1 - sky) * 0.5 + sky * 0.75;
    }
    const yaw = look.yaw, pitch = look.pitch * 0.8, away = distance * (inHall ? wide : 1);
    camera.up.set(Math.sin(turn * Math.PI), Math.cos(turn * Math.PI), 0);
    camera.position.set(Math.sin(yaw) * Math.cos(pitch) * away, height - Math.sin(pitch) * away * 0.6, Math.cos(yaw) * Math.cos(pitch) * away);
    camera.lookAt(0, aim, 0);
    return her;
  }

  return {scene, update};
}
