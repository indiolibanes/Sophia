// A room in homage to António Damásio's neuroscience. It walks through his ideas in
// pictures: the body mapping itself (proto-self), an emotion that moves the body before
// anyone knows it, the feeling that notices that change (core self), memories stitching
// a story together (autobiographical self), and a bodily hunch that helps choose
// (the somatic marker). It also shows a range of emotions and the split he called
// Descartes' error: knowing on one side, feeling on the other, until the pane breaks.
// Every drawing and sentence here is our own.
export const FEEL = {body: 3, emotion: 11, gamut: 18, feeling: 28, memory: 35, choose: 43, descartes: 51, whole: 64, end: 72};

const TAU = Math.PI * 2;
const clamp = (x) => Math.max(0, Math.min(1, x));
const span = (t, a, b) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };

// beats per second along the room: calm, startled, calm again, a little quicker while choosing
const rate = (t) => 1 + 1.15 * span(t, FEEL.emotion + 0.8, FEEL.emotion + 2) * (1 - span(t, FEEL.emotion + 4.6, FEEL.gamut))
  + 0.35 * span(t, FEEL.choose + 0.5, FEEL.choose + 2) * (1 - span(t, FEEL.choose + 4.5, FEEL.choose + 6)) - 0.15 * span(t, FEEL.whole, FEEL.whole + 3);
export function beats(t) { let n = 0; const step = 0.05; for (let s = 0; s < t; s += step) n += rate(s) * Math.min(step, t - s); return n; }
const thump = (phase) => { const k = phase % 1; return Math.exp(-(((k - 0.08) * 16) ** 2)) + 0.6 * Math.exp(-(((k - 0.3) * 16) ** 2)); };

export function buildFeeling(T, {card}) {
  const scene = new T.Scene(); scene.background = new T.Color(0x0a0510); scene.fog = new T.FogExp2(0x0a0510, 0.075);
  scene.add(new T.HemisphereLight(0xffe6d2, 0x1a0c22, 1.35));
  const key = new T.DirectionalLight(0xffd2a8, 1.3); key.position.set(1.4, 3, 2.6); scene.add(key);
  const rim = new T.DirectionalLight(0x8a7bd0, 1.6); rim.position.set(-2, 1.5, -2.5); scene.add(rim);
  const heartLight = new T.PointLight(0xff8a6a, 0, 3.2, 1.6); scene.add(heartLight);
  const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const glow = (color, more = {}) => new T.MeshBasicMaterial({color, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, ...more});
  const dot = card(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  });
  const halo = (color, size, parent = scene) => {
    const s = new T.Sprite(new T.SpriteMaterial({map: dot, color, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false}));
    s.scale.setScalar(size); parent.add(s); return s;
  };
  let seed = 1939; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  // ---------- the body's map: a tree of fibres from the chest ----------
  const heartAt = V(0, 0.98, 0.16);
  const fibres = new T.Group(); scene.add(fibres);
  const paths = [];
  const fibreMaterial = glow(0x7a4f9e, {opacity: 0.5});
  const grow = (from, direction, length, radius, depth, route) => {
    const mid = from.clone().addScaledVector(direction, length * 0.5).add(V((rnd() - 0.5) * 0.25, (rnd() - 0.5) * 0.2, (rnd() - 0.5) * 0.15));
    const to = from.clone().addScaledVector(direction, length).add(V((rnd() - 0.5) * 0.3, (rnd() - 0.5) * 0.25, (rnd() - 0.5) * 0.2));
    fibres.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([from, mid, to]), 12, radius, 4, false), fibreMaterial));
    const full = [...route, mid, to];
    if (!depth) { paths.push(new T.CatmullRomCurve3(full)); return; }
    for (const side of [-1, 1]) {
      const next = direction.clone().applyAxisAngle(V(0, 0, 1), side * (0.3 + rnd() * 0.4)).normalize();
      grow(to, next, length * 0.76, radius * 0.65, depth - 1, full);
    }
  };
  const back = heartAt.clone().add(V(0, -0.05, -0.55));
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU + 0.35;
    grow(back, V(Math.sin(a), Math.cos(a), -0.15).normalize(), 0.62, 0.009, 2, [heartAt.clone(), back]);
  }
  const impulses = Array.from({length: paths.length}, (_, i) => halo(i % 3 ? 0xffb08a : 0xbfa8ff, 0.11));

  const heart = halo(0xff6f61, 0.5), core = halo(0xffe0c0, 0.16);
  const ripples = [0, 1, 2, 3].map(() => { const m = new T.Mesh(new T.TorusGeometry(1, 0.006, 4, 96), glow(0xff9a7a)); scene.add(m); return m; });

  // the floor: quiet rings, like a map of somewhere
  for (let i = 1; i <= 9; i++) {
    const ring = new T.Mesh(new T.TorusGeometry(i * 0.42, 0.004, 4, 128), glow(0x4a2d62, {opacity: 0.75 - i * 0.06}));
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.02; scene.add(ring);
  }
  const motes = (() => {
    const at = []; for (let i = 0; i < 500; i++) at.push((rnd() - 0.5) * 12, rnd() * 5, -rnd() * 7 + 1);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(at, 3));
    const points = new T.Points(g, new T.PointsMaterial({color: 0xcdb4e8, size: 0.022, transparent: true, opacity: 0.55, depthWrite: false})); scene.add(points); return points;
  })();

  // ---------- the three selves, one ring each ----------
  const selfRing = (radius, color, y, tilt) => {
    const g = new T.Group(); g.position.y = y; g.rotation.x = Math.PI / 2 + tilt; scene.add(g);
    const line = new T.Mesh(new T.TorusGeometry(radius, 0.011, 6, 160), glow(color)); g.add(line);
    const soft = new T.Mesh(new T.TorusGeometry(radius, 0.05, 6, 160), glow(color, {opacity: 0.18})); g.add(soft);
    return {g, set(k) { g.visible = k > 0.001; g.scale.setScalar(0.4 + 0.6 * k); line.material.opacity = k * 0.5; soft.material.opacity = k * 0.07; }};
  };
  const proto = selfRing(0.58, 0xff8a6a, 0.5, 0.08), present = selfRing(0.98, 0xffd27f, 0.98, -0.16), story = selfRing(1.85, 0x9fb0ff, 1.05, 0.12);

  // memories: the things this journey left in her
  const drawings = [
    (c) => { c.beginPath(); c.moveTo(20, 74); c.lineTo(112, 34); c.lineTo(76, 96); c.lineTo(62, 70); c.closePath(); c.stroke(); },               // the paper bird
    (c) => { c.beginPath(); c.moveTo(64, 16); c.quadraticCurveTo(92, 48, 82, 94); c.lineTo(46, 94); c.quadraticCurveTo(36, 48, 64, 16); c.moveTo(46, 76); c.lineTo(28, 108); c.lineTo(48, 94); c.moveTo(82, 76); c.lineTo(100, 108); c.lineTo(80, 94); c.stroke(); c.beginPath(); c.arc(64, 54, 10, 0, TAU); c.stroke(); },
    (c) => { c.beginPath(); c.arc(64, 64, 42, 0, TAU); c.moveTo(34, 40); c.quadraticCurveTo(62, 52, 52, 66); c.quadraticCurveTo(44, 82, 62, 104); c.moveTo(88, 34); c.quadraticCurveTo(74, 54, 104, 66); c.stroke(); },
    (c) => { c.beginPath(); c.arc(64, 64, 30, 0, TAU); c.fill(); c.beginPath(); c.ellipse(64, 64, 52, 16, -0.35, 0, TAU); c.stroke(); },                 // the brass ball
    (c) => { c.beginPath(); c.moveTo(64, 36); c.quadraticCurveTo(40, 24, 18, 34); c.lineTo(18, 94); c.quadraticCurveTo(40, 84, 64, 96); c.quadraticCurveTo(88, 84, 110, 94); c.lineTo(110, 34); c.quadraticCurveTo(88, 24, 64, 36); c.lineTo(64, 96); c.stroke(); },
    (c) => { c.beginPath(); c.moveTo(64, 14); c.quadraticCurveTo(70, 58, 114, 64); c.quadraticCurveTo(70, 70, 64, 114); c.quadraticCurveTo(58, 70, 14, 64); c.quadraticCurveTo(58, 58, 64, 14); c.fill(); }, // her star
  ];
  const memories = drawings.map((draw, i) => {
    const map = card(128, 128, (c) => { c.strokeStyle = c.fillStyle = '#fff1d8'; c.lineWidth = 6; c.lineJoin = c.lineCap = 'round'; c.shadowColor = '#ffd27f'; c.shadowBlur = 10; draw(c); });
    const g = new T.Group(); scene.add(g);
    const picture = new T.Mesh(new T.PlaneGeometry(0.64, 0.64), glow(0xffffff, {map})); g.add(picture);
    const aura = halo([0x6a4a9c, 0x8a5a48, 0x3f5a9a][i % 3], 1.05, g); aura.position.z = -0.02;
    return {g, picture, aura};
  });
  const threads = new T.LineLoop(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(new Float32Array(memories.length * 3), 3)),
    new T.LineBasicMaterial({color: 0xffd9a8, transparent: true, depthWrite: false, blending: T.AdditiveBlending}));
  threads.frustumCulled = false; scene.add(threads);

  // something that comes too close, and turns out to be paper wings
  const stranger = new T.Group(); scene.add(stranger);
  const thorn = new T.Mesh(new T.IcosahedronGeometry(0.2, 0), new T.MeshStandardMaterial({color: 0x120508, emissive: 0x4a0712, roughness: 0.6, flatShading: true})); stranger.add(thorn);
  const spikes = Array.from({length: 14}, (_, i) => {
    const d = V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize(), m = new T.Mesh(new T.ConeGeometry(0.045, 0.28, 5), thorn.material);
    m.position.copy(d).multiplyScalar(0.25); m.quaternion.setFromUnitVectors(V(0, 1, 0), d); stranger.add(m); return m;
  });
  const dread = halo(0xb0102a, 1.1, stranger);
  const wing = new T.BufferGeometry();
  wing.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, 0.26, 0.2, 0, 0.18, -0.02, 0, 0, 0, 0, 0.18, -0.02, 0, 0.14, -0.18, 0], 3));
  const friend = new T.Group(); scene.add(friend);
  const wingMaterial = glow(0xffd9a8);
  const leftWing = new T.Mesh(wing, wingMaterial), rightWing = new T.Mesh(wing, wingMaterial); leftWing.scale.x = -1; friend.add(leftWing, rightWing);

  // the mind's picture of all that, above her head
  const chart = new T.Group(); chart.position.set(0, 2.02, -0.1); scene.add(chart);
  const nodes = Array.from({length: 26}, (_, i) => { const a = i * 2.4, r = 0.06 + Math.sqrt(i) * 0.1; return V(Math.cos(a) * r * 1.35, Math.sin(a) * r * 0.62, (rnd() - 0.5) * 0.2); });
  const nodeDots = nodes.map((p, i) => { const s = halo(i % 2 ? 0xffd27f : 0xbfa8ff, 0.1, chart); s.position.copy(p); return s; });
  const links = nodes.flatMap((p, i) => nodes.slice(i + 1).filter((q) => p.distanceTo(q) < 0.24).flatMap((q) => [p, q]));
  const web = new T.LineSegments(new T.BufferGeometry().setFromPoints(links), new T.LineBasicMaterial({color: 0xd8b4ff, transparent: true, depthWrite: false, blending: T.AdditiveBlending})); chart.add(web);

  // two ways to go; the body leans before she has reasons
  const arches = [[-1, 0x4f7bd8], [1, 0xffb45e]].map(([side, color]) => {
    const g = new T.Group(); g.position.set(side * 1.25, 0, -0.35); g.rotation.y = -side * 0.35; scene.add(g);
    const frame = glow(color);
    const top = new T.Mesh(new T.TorusGeometry(0.46, 0.022, 8, 48, Math.PI), frame); top.position.y = 1.25; g.add(top);
    for (const x of [-0.46, 0.46]) { const post = new T.Mesh(new T.BoxGeometry(0.044, 1.25, 0.044), frame); post.position.set(x, 0.62, 0); g.add(post); }
    const light = halo(color, 2.1, g); light.position.y = 0.95;
    return {g, side, frame, light};
  });

  // ---------- words in the room, redrawn only when the language changes ----------
  const written = new Map();
  const ink = (text) => {
    if (!written.has(text)) written.set(text, card(512, 96, (c) => {
      c.font = '600 60px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = '#000'; c.shadowBlur = 10; c.fillStyle = '#fff1d8';
      const k = Math.min(1, 480 / c.measureText(text).width); c.translate(256, 50); c.scale(k, 1); c.fillText(text, 0, 0);
    }));
    return written.get(text);
  };
  const word = (width) => {
    const m = new T.Mesh(new T.PlaneGeometry(width, width * 96 / 512), new T.MeshBasicMaterial({map: ink(' '), transparent: true, depthWrite: false, depthTest: false, fog: false}));
    m.renderOrder = 5; scene.add(m);
    return {m, set(text, k, x, y, z, camera) { const map = ink(text || ' '); if (m.material.map !== map) m.material.map = map; m.visible = k > 0.004 && !!text; m.material.opacity = k; m.position.set(x, y, z); m.quaternion.copy(camera.quaternion); }};
  };

  // ---------- the range of what moves her: each one a colour and a rhythm ----------
  const FEELINGS = [0x8a6ae0, 0xffd24a, 0x5a8ae8, 0xe8503a, 0x6ad0c0, 0x8fbf4a, 0xff8fb0, 0xffb07a];
  const moods = FEELINGS.map((color) => {
    const g = new T.Group(); scene.add(g);
    const glowing = halo(color, 0.75, g), ring = new T.Mesh(new T.TorusGeometry(0.17, 0.008, 5, 48), glow(color)); g.add(ring);
    const tie = new T.Line(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(new Float32Array(6), 3)), new T.LineBasicMaterial({color, transparent: true, depthWrite: false, blending: T.AdditiveBlending}));
    tie.frustumCulled = false; scene.add(tie);
    return {g, glowing, ring, tie, label: word(0.85)};
  });

  // ---------- the error: a pane between thinking and feeling ----------
  const PANE = 1.36;
  const cage = new T.Group(); cage.position.set(0, 1.72, 0); scene.add(cage);
  const cold = [new T.IcosahedronGeometry(0.66, 0), new T.BoxGeometry(0.78, 0.78, 0.78)].map((g) => {
    const l = new T.LineSegments(new T.EdgesGeometry(g), new T.LineBasicMaterial({color: 0x9fd0ff, transparent: true, depthWrite: false, blending: T.AdditiveBlending})); cage.add(l); return l;
  });
  const shards = Array.from({length: 64}, (_, i) => {
    const a = (i % 16) / 16 * TAU, ring = Math.floor(i / 16), r0 = ring * 0.32, r1 = r0 + 0.31, b = a + TAU / 16;
    const p = [[Math.cos(a) * r0, Math.sin(a) * r0], [Math.cos(a) * r1, Math.sin(a) * r1], [Math.cos(b) * r1, Math.sin(b) * r1], [Math.cos(b) * r0, Math.sin(b) * r0]];
    const cx = (p[0][0] + p[2][0]) / 2, cz = (p[0][1] + p[2][1]) / 2;
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, 1, 2, 0, 2, 3].flatMap((k) => [p[k][0] - cx, 0, p[k][1] - cz]), 3));
    const m = new T.Mesh(g, glow(0x9fd0ff, {opacity: 0.2})); scene.add(m);
    const edge = new T.LineLoop(new T.BufferGeometry().setFromPoints(p.map(([x, z]) => V(x - cx, 0, z - cz))), new T.LineBasicMaterial({color: 0xcfe8ff, transparent: true, depthWrite: false, blending: T.AdditiveBlending})); m.add(edge);
    return {m, edge, cx, cz, spin: [rnd() - 0.5, rnd() - 0.5, rnd() - 0.5], fall: 0.6 + rnd()};
  });
  // what joins head and heart again
  const bonds = Array.from({length: 40}, (_, i) => halo(i % 2 ? 0xffb07a : 0xffd27f, 0.09));
  const knowing = word(1.15), feelingWord = word(1.15);

  // Where she is and how she carries herself, t seconds into the room.
  function update(t, camera, reduced, look, poke = 0, names = {}) {
    const still = reduced ? 0 : 1;
    const count = beats(t), pulse = thump(count) * (reduced ? 0.4 : 1) + poke;
    const startled = span(t, FEEL.emotion + 1.4, FEEL.emotion + 2.2) * (1 - span(t, FEEL.emotion + 4.4, FEEL.emotion + 5.4));
    const gamut = span(t, FEEL.gamut, FEEL.gamut + 1.5) * (1 - span(t, FEEL.feeling - 0.8, FEEL.feeling + 0.4));
    const split = span(t, FEEL.descartes, FEEL.descartes + 1.5), broken = span(t, FEEL.descartes + 5, FEEL.descartes + 7.5), joined = span(t, FEEL.descartes + 6, FEEL.descartes + 9);
    const notice = span(t, FEEL.feeling + 0.5, FEEL.feeling + 1.8) * (1 - span(t, FEEL.memory, FEEL.memory + 1.2));
    const remember = span(t, FEEL.memory + 0.3, FEEL.memory + 3);
    const choosing = span(t, FEEL.choose, FEEL.choose + 1.2) * (1 - span(t, FEEL.descartes - 0.8, FEEL.descartes + 0.4));
    const lean = span(t, FEEL.choose + 3, FEEL.choose + 4.8) * choosing;
    const whole = span(t, FEEL.whole, FEEL.whole + 3);
    const warmth = span(t, FEEL.choose + 2, FEEL.choose + 4);

    const her = {x: lean * 0.42, z: -startled * 0.3, y: 0.42 + Math.sin(t * 1.1) * 0.035 * still - startled * 0.06,
      turn: lean * 0.5, startled, notice, lean, whole, remember,
      shut: Math.max(1 - span(t, FEEL.body + 2.5, FEEL.body + 3.5), span(t, FEEL.feeling + 1.4, FEEL.feeling + 2.2) * (1 - span(t, FEEL.feeling + 4.5, FEEL.feeling + 5.2))),
      paws: Math.max(notice, startled * 0.7, span(t, FEEL.whole + 1.5, FEEL.whole + 3))};

    const at = heartAt.clone().add(V(her.x, her.y - 0.42, her.z));
    heart.position.copy(at).add(V(0, 0, 0.12)); core.position.copy(heart.position);
    const lit = span(t, 1, FEEL.body + 0.5);
    const mood = new T.Color(0xff6f61).lerp(new T.Color(0xd81e3c), startled).lerp(new T.Color(0xffb45e), Math.max(warmth * choosing, whole));
    heart.material.color.copy(mood); heartLight.color.copy(mood);
    heart.scale.setScalar(0.24 + pulse * 0.22 + whole * 0.3); heart.material.opacity = lit * (0.4 + pulse * 0.35); core.material.opacity = lit * (0.3 + pulse * 0.6);
    heartLight.position.copy(at).add(V(0, 0, 0.45)); heartLight.intensity = lit * (0.5 + pulse * 2.4);
    ripples.forEach((m, i) => { const k = (count / 4 + i / 4) % 1; m.position.copy(at); m.scale.setScalar(0.12 + k * (1.3 + startled)); m.material.opacity = lit * (1 - k) * (0.28 + startled * 0.35); m.material.color.copy(mood); });

    const alive = span(t, FEEL.body, FEEL.body + 2);
    fibres.position.set(her.x, her.y - 0.42, her.z);
    fibreMaterial.opacity = alive * (0.24 + pulse * 0.16 + notice * 0.3);
    impulses.forEach((s, i) => {
      // out from the heart while the body speaks; back up toward the head while she listens
      const k = (count * 0.5 + i * 0.137) % 1;
      s.position.copy(paths[i].getPointAt(k)).add(fibres.position);
      s.material.opacity = alive * Math.sin(Math.PI * k) * (0.75 + startled * 0.25);
    });
    proto.set(span(t, FEEL.body + 2, FEEL.body + 3.5) * (1 - 0.7 * choosing)); proto.g.rotation.z = t * 0.25 * still;
    present.set(span(t, FEEL.feeling + 2, FEEL.feeling + 3.5) * (1 - choosing)); present.g.rotation.z = -t * 0.18 * still;
    story.set(remember * (1 - choosing) * (1 - split)); story.g.rotation.z = t * 0.1 * still;

    const come = span(t, FEEL.emotion, FEEL.emotion + 2.4), turned = span(t, FEEL.emotion + 4, FEEL.emotion + 4.8);
    stranger.visible = t > FEEL.emotion && turned < 1;
    stranger.position.set(-3.6 + come * 2.75, 1.25 + Math.sin(t * 2.3) * 0.06 * still, 0.15);
    stranger.rotation.set(t * 0.9 * still, t * 1.3 * still, 0); stranger.scale.setScalar((0.5 + come * 0.7) * (1 - turned));
    dread.material.opacity = 0.7 * come * (1 - turned);
    friend.visible = turned > 0 && t < FEEL.gamut + 1.5;
    const drift = span(t, FEEL.emotion + 4.8, FEEL.gamut + 1.5);
    friend.position.set(-0.85 + drift * 1.5, 1.25 + Math.sin(drift * Math.PI) * 0.75 + Math.sin(t * 1.9) * 0.05 * still, 0.35);
    const flap = Math.sin(t * 7) * 0.8 * still + 0.35; leftWing.rotation.y = flap; rightWing.rotation.y = -flap;
    friend.scale.setScalar(turned * 1.3); wingMaterial.opacity = turned * (1 - span(t, FEEL.gamut, FEEL.gamut + 1.5));

    const mapped = span(t, FEEL.feeling + 2.6, FEEL.feeling + 5);
    const chartOn = mapped * (1 - span(t, FEEL.memory + 1, FEEL.memory + 2.5)) + whole * span(t, FEEL.whole + 2, FEEL.whole + 4);
    chart.visible = chartOn > 0.001;
    nodeDots.forEach((s, i) => { s.material.opacity = clamp(chartOn * nodeDots.length - i * 0.7) * (0.55 + 0.45 * Math.sin(t * 3 + i) * still); });
    web.material.opacity = 0.6 * clamp(chartOn * 1.4 - 0.3);

    const ring = threads.geometry.attributes.position, gather = whole;
    memories.forEach((m, i) => {
      const k = span(t, FEEL.memory + 0.4 + i * 0.5, FEEL.memory + 1.4 + i * 0.5) * (1 - choosing) * (1 - split * (1 - whole));
      const a = (i / memories.length) * TAU + (t - FEEL.memory) * 0.16 * still, r = 1.85 - gather * 0.55;
      const p = V(Math.sin(a) * r, 1.15 + Math.sin(a * 2 + i) * 0.16 + Math.cos(a) * -0.18, Math.cos(a) * r * 0.62 - 0.3);
      m.g.visible = k > 0; m.g.position.lerpVectors(heartAt, p, k); m.g.scale.setScalar(k * (1 - gather * 0.25));
      m.g.quaternion.copy(camera.quaternion);
      m.picture.material.opacity = k; m.aura.material.opacity = k * 0.5;
      ring.setXYZ(i, m.g.position.x, m.g.position.y, m.g.position.z);
    });
    ring.needsUpdate = true; threads.material.opacity = 0.5 * span(t, FEEL.memory + 3.5, FEEL.memory + 5) * (1 - choosing) * (1 - split * (1 - whole));

    arches.forEach((a) => {
      const k = choosing, chosen = a.side > 0 ? lean : -lean;
      a.g.visible = k > 0.001; a.g.position.y = (k - 1) * 0.5;
      a.frame.opacity = k * (0.75 + chosen * 0.25); a.light.material.opacity = k * (0.14 + Math.max(0, chosen) * 0.4 + Math.min(0, chosen) * 0.1);
    });
    motes.rotation.y = Math.sin(t * 0.05) * 0.1 * still;

    const narrow = camera.aspect < 0.95 ? 0.68 : 1;
    let strongest = -1;
    moods.forEach(({g, glowing, ring, tie, label}, i) => {
      const k = span(t, FEEL.gamut + 0.3 + i * 0.75, FEEL.gamut + 1.2 + i * 0.75) * gamut, a = (i / moods.length) * TAU + (t - FEEL.gamut) * 0.2 * still;
      const p = V(Math.sin(a) * 1.75 * narrow, 1.25 + Math.cos(a * 2 + i) * 0.38, Math.cos(a) * 0.75 - 0.25), beat = thump(count * (0.7 + i * 0.17) + i * 0.2);
      if (k > 0.6 && t < FEEL.gamut + 2.4 + i * 0.75) strongest = i;
      g.visible = k > 0; g.position.lerpVectors(heartAt, p, k); glowing.material.opacity = k * (0.3 + beat * 0.5); ring.material.opacity = k * 0.8; ring.scale.setScalar(1 + beat * 0.35); g.quaternion.copy(camera.quaternion);
      tie.visible = k > 0; tie.material.opacity = k * (0.15 + beat * 0.45);
      const line = tie.geometry.attributes.position; line.setXYZ(0, heart.position.x, heart.position.y, heart.position.z); line.setXYZ(1, g.position.x, g.position.y, g.position.z); line.needsUpdate = true;
      label.set(names.emotions?.[i], k * (p.z > -0.65 ? 1 : 0.55), g.position.x, g.position.y - 0.3, g.position.z, camera);
    });

    cage.visible = split > 0 && t < FEEL.end;
    cage.position.y = 1.72 + Math.sin(t * 1.3) * 0.02 * still;
    cold.forEach((l, i) => { l.rotation.set(t * (0.3 + i * 0.2) * still * (1 - joined), t * (0.45 - i * 0.7) * still * (1 - joined), 0); l.material.color.set(0x9fd0ff).lerp(new T.Color(0xffc08a), joined); l.material.opacity = split * (1 - 0.75 * joined); l.scale.setScalar(1 + joined * 0.5); });
    shards.forEach(({m, edge, cx, cz, spin, fall}) => {
      m.visible = split > 0 && broken < 1;
      m.position.set(cx * (1 + broken * 1.2), PANE - broken * broken * fall * 1.3, cz * (1 + broken * 1.2));
      m.rotation.set(spin[0] * broken * 7, spin[1] * broken * 7, spin[2] * broken * 7);
      const k = clamp(split * 1.6 - Math.hypot(cx, cz) * 0.5) * (1 - broken);
      m.material.opacity = 0.14 * k; edge.material.opacity = 0.55 * k;
    });
    bonds.forEach((s, i) => {
      const k = (i / bonds.length + t * 0.16 * still) % 1, a = k * TAU * 2 + (i % 2) * Math.PI;
      s.position.set(Math.cos(a) * 0.46 * Math.sin(k * Math.PI), heart.position.y + k * 0.95, Math.sin(a) * 0.46 * Math.sin(k * Math.PI) + 0.1);
      s.material.opacity = joined * Math.sin(k * Math.PI) * (1 - span(t, FEEL.end - 2, FEEL.end));
    });
    const said = span(t, FEEL.descartes + 1, FEEL.descartes + 2.5) * (1 - span(t, FEEL.whole + 2, FEEL.whole + 4));
    // apart, one above and one below; once the pane is gone they come to the same height
    knowing.set(names.knowFeel?.[0], said, -joined * 0.52 + (1 - joined) * 0.95 * narrow, 2.2 - joined * 0.14, 0.2, camera);
    feelingWord.set(names.knowFeel?.[1], said, joined * 0.52 - (1 - joined) * 0.95 * narrow, 0.62 + joined * 1.44, 0.2, camera);

    const wide = Math.max(1, Math.min(1.1, 1.15 / camera.aspect));
    const distance = (3.5 - span(t, 0, FEEL.body + 3) * 0.35 + remember * 1.25 * (1 - split) + gamut * 0.85 - choosing * 0.6 + split * 0.35 + whole * 0.1) * wide;
    const height = 1.28 + remember * 0.2 * (1 - split) - choosing * 0.1;
    const yaw = look.yaw + Math.sin(t * 0.16) * 0.12 * still, pitch = look.pitch * 0.7;
    camera.up.set(0, 1, 0);
    camera.position.set(Math.sin(yaw) * Math.cos(pitch) * distance, height - Math.sin(pitch) * distance * 0.6, Math.cos(yaw) * Math.cos(pitch) * distance);
    camera.lookAt(0, 1.12 + remember * 0.06 + split * 0.1, 0);
    her.emotion = strongest; her.broken = broken; her.split = split;
    return her;
  }

  return {scene, update};
}
