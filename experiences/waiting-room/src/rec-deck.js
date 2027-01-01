// The Recreation Deck, rebuilt in Three.js from the film stills: padded wall
// panels, brass porthole, signs, benches, books, the brass ball with its blue
// seam, and the side window of the Earth departure shot.
export function buildRecDeck(T, {solid, flat, card, porthole}) {
  const group = new T.Group(), R = 3.5, PI = Math.PI;
  // wall things are placed by the arc they took on the first, smaller deck
  const near = (a) => PI + (a - PI) * 0.72;
  const onWall = (a, y, inset) => {
    const g = new T.Group();
    g.position.set(Math.sin(a) * (R - inset), y, Math.cos(a) * (R - inset));
    g.rotation.y = a + PI;
    group.add(g);
    return g;
  };
  const box = (w, h, d, color) => new T.Mesh(new T.BoxGeometry(w, h, d), solid(color));

  // shell and padded panels
  const shell = new T.Mesh(new T.CylinderGeometry(R + 0.04, R + 0.04, 4.4, 48, 1, true), solid(0x222a3d, {side: T.BackSide}));
  shell.position.y = 2.2;
  group.add(shell);
  const tones = [0x59657e, 0x647089, 0x505c75];
  const panels = new T.InstancedMesh(new T.BoxGeometry(0.56, 0.54, 0.07), solid(0xffffff), 36 * 7);
  const dummy = new T.Object3D(), tint = new T.Color();
  for (let col = 0, i = 0; col < 36; col++) for (let row = 0; row < 7; row++, i++) {
    const a = col / 36 * PI * 2;
    dummy.position.set(Math.sin(a) * (R - 0.02), 0.34 + row * 0.59, Math.cos(a) * (R - 0.02));
    dummy.rotation.set(0, a + PI, 0);
    dummy.updateMatrix();
    panels.setMatrixAt(i, dummy.matrix);
    panels.setColorAt(i, tint.setHex(tones[(col * 2 + row) % 3]));
  }
  panels.instanceMatrix.needsUpdate = true;
  if (panels.instanceColor) panels.instanceColor.needsUpdate = true;
  group.add(panels);
  // two rings of light, low and high, show how far the deck goes
  for (const [y, color] of [[0.035, 0x6f7fb0], [3.35, 0xffd9a0]]) {
    const ring = new T.Mesh(new T.TorusGeometry(R - 0.1, 0.022, 6, 96), flat(color));
    ring.rotation.x = PI / 2; ring.position.y = y;
    group.add(ring);
  }
  const floor = new T.Mesh(new T.CircleGeometry(R, 36), solid(0x262d42));
  floor.rotation.x = -PI / 2;
  group.add(floor);
  for (const r of [0.9, 1.65, 2.6]) {
    const seam = new T.Mesh(new T.RingGeometry(r, r + 0.015, 48), flat(0x46526e));
    seam.rotation.x = -PI / 2; seam.position.y = 0.002;
    group.add(seam);
  }

  // porthole (back right)
  const port = onWall(near(PI - 0.64), 1.52, 0.1);
  port.scale.setScalar(1.35);
  port.add(new T.Mesh(new T.CircleGeometry(0.42, 40), flat(0xffffff, {map: porthole})));
  port.add(new T.Mesh(new T.TorusGeometry(0.44, 0.08, 10, 48), solid(0x3d4a63)));
  port.add(new T.Mesh(new T.TorusGeometry(0.515, 0.018, 8, 48), solid(0xb8975a)));
  for (let i = 0; i < 8; i++) {
    const bolt = new T.Mesh(new T.SphereGeometry(0.022, 8, 6), solid(0xd9b77a));
    bolt.position.set(Math.cos(i * PI / 4) * 0.515, Math.sin(i * PI / 4) * 0.515, 0.02);
    port.add(bolt);
  }

  // signs
  const sign = (w, h, lines) => {
    const paint = (c, W, H, text) => {
      c.fillStyle = '#1a2133'; c.fillRect(0, 0, W, H);
      c.strokeStyle = '#8d9ab5'; c.lineWidth = 6; c.strokeRect(3, 3, W - 6, H - 6);
      c.fillStyle = '#eef1f8'; c.textAlign = 'center'; c.textBaseline = 'middle';
      text.forEach((t, i) => {
        c.font = `700 ${Math.round(H / (text.length + 0.9))}px Georgia`;
        c.fillText(t, W / 2, H * (i + 1) / (text.length + 1));
      });
    };
    const map = card(512, Math.round(512 * h / w), (c, W, H) => paint(c, W, H, lines));
    const mesh = new T.Mesh(new T.PlaneGeometry(w, h), flat(0xffffff, {map}));
    mesh.userData.write = (text) => {
      const {width: W, height: H} = map.image;
      paint(map.image.getContext('2d'), W, H, text);
      map.needsUpdate = true;
    };
    return mesh;
  };
  onWall(near(PI + 0.44), 2.2, 0.11).add(sign(1.1, 0.3, ['REC DECK']));
  const drive = sign(0.74, 0.3, ['FOLD DRIVE', 'STANDBY']);
  onWall(near(PI - 0.64), 0.62, 0.11).add(drive);
  for (let i = 0; i < 6; i++) {
    const dash = new T.Mesh(new T.PlaneGeometry(0.09, 0.028), flat(0xe8f2ff));
    onWall(PI + (i - 2.5) * 0.052, 2.85, 0.09).add(dash);
  }

  // her locker: a lit brass arch behind the stand the uniform waits on
  const locker = onWall(PI, 0, 0.16);
  const arch = new T.Mesh(new T.TorusGeometry(0.72, 0.05, 8, 40, PI), solid(0xb8975a));
  arch.position.y = 1.25;
  locker.add(arch);
  for (const x of [-0.72, 0.72]) {
    const post = box(0.1, 1.25, 0.1, 0xb8975a);
    post.position.set(x, 0.625, 0);
    locker.add(post);
    for (const y of [0.3, 0.7, 1.1]) {
      const bulb = new T.Mesh(new T.SphereGeometry(0.035, 8, 6), flat(0xffd27f));
      bulb.position.set(x, y, 0.06);
      locker.add(bulb);
    }
  }
  const recess = new T.Mesh(new T.PlaneGeometry(1.36, 1.25), flat(0x131a2c));
  recess.position.set(0, 0.625, -0.02);
  const dome = new T.Mesh(new T.CircleGeometry(0.68, 40, 0, PI), flat(0x131a2c));
  dome.position.set(0, 1.25, -0.02);
  locker.add(recess, dome);
  const plate = sign(0.62, 0.17, ['SOPHIA']);
  plate.position.set(0, 2.1, 0.02);
  locker.add(plate);

  // benches and shelf
  for (const a of [near(PI + 0.56), near(PI - 1.1)]) {
    const bench = onWall(a, 0.3, 0.26);
    bench.add(box(0.8, 0.13, 0.34, 0x8a97b0));
    const lamp = box(0.05, 0.03, 0.01, 0xffc357);
    lamp.position.set(-0.33, 0, 0.175);
    bench.add(lamp);
  }
  const shelf = onWall(near(PI + 0.5), 1.2, 0.14);
  const plank = box(0.66, 0.04, 0.16, 0x2f3850);
  shelf.add(plank);
  [0xd9c9a0, 0x344ebe, 0x8a5a3a, 0xc5ad70, 0x2b2f8f, 0xd9d4c5].forEach((color, i) => {
    const h = 0.24 + (i % 3) * 0.035, book = box(0.065, h, 0.11, color);
    book.position.set(-0.24 + i * 0.082, h / 2 + 0.02, 0);
    if (i === 5) book.rotation.z = 0.22;
    shelf.add(book);
  });

  // Earth window (Earth departure)
  const earth = card(512, 384, () => {});
  const paintEarth = (t, away) => {
    const c = earth.image.getContext('2d');
    c.fillStyle = '#05060f'; c.fillRect(0, 0, 512, 384);
    for (let i = 0, n = 31; i < 60; i++) {
      n = (n * 16807) % 2147483647; const x = n % 512;
      n = (n * 16807) % 2147483647; c.fillStyle = '#cfd8ff'; c.fillRect(x, n % 384, 2, 2);
    }
    const r = 330 - 250 * away, x = 256 + 60 * away, y = 360 + r * 0.45 - 260 * away;
    const sea = c.createRadialGradient(x - r * 0.3, y - r * 0.5, r * 0.2, x, y, r);
    sea.addColorStop(0, '#4f9fe0'); sea.addColorStop(1, '#0d2a63');
    c.save(); c.beginPath(); c.arc(x, y, r, 0, PI * 2); c.fillStyle = sea; c.fill(); c.clip();
    c.fillStyle = '#ffffff';
    for (let i = 0; i < 46; i++) {
      c.globalAlpha = 0.16 + (i % 4) * 0.07;
      const u = ((i * 137 + t * 9) % 700) / 700 * 2.6 - 1.3, v = ((i * 89) % 100) / 100 * 2 - 1;
      c.beginPath(); c.ellipse(x + u * r, y + v * r, r * 0.16, r * 0.035, -0.2, 0, PI * 2); c.fill();
    }
    c.restore(); c.globalAlpha = 1;
    c.strokeStyle = '#8fd4ff'; c.lineWidth = 5; c.beginPath(); c.arc(x, y, r + 3, 0, PI * 2); c.stroke();
    earth.needsUpdate = true;
  };
  const win = onWall(near(PI + 1.2), 1.55, 0.1);
  win.scale.setScalar(1.45);
  win.add(box(1.16, 0.92, 0.04, 0x161d2e));
  const glass = new T.Mesh(new T.PlaneGeometry(1.04, 0.8), flat(0xffffff, {map: earth}));
  glass.position.z = 0.025;
  win.add(glass);

  // the brass ball
  const ball = new T.Group();
  ball.add(new T.Mesh(new T.SphereGeometry(0.11, 24, 18), new T.MeshStandardMaterial({color: 0xe2b878, metalness: 0.55, roughness: 0.28, emissive: 0x3a2708})));
  const seam = new T.Mesh(new T.TorusGeometry(0.112, 0.008, 8, 40), flat(0x86bdf0));
  seam.rotation.set(1.25, 0.35, 0);
  ball.add(seam);
  group.add(ball);

  let ready = false;
  return {
    group, ball,
    setReady(value) {
      if (value === ready) return;
      ready = value;
      drive.userData.write(['FOLD DRIVE', ready ? 'READY' : 'STANDBY']);
    },
    // held: world position of the paw once she has caught the ball
    update(time, {away = 0, held = null} = {}) {
      paintEarth(time, away);
      if (held) ball.position.copy(held);
      else ball.position.set(0.72 + Math.sin(time * 0.5) * 0.18, 1.08 + Math.sin(time * 0.9) * 0.09, -0.75 + Math.cos(time * 0.4) * 0.14);
      ball.rotation.set(time * 0.5, time * 0.7, 0);
    },
  };
}
