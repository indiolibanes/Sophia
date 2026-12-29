// Scene 1 of the film study, "Orbit Reading": a chair, a blue-green hardcover
// and the Earth beyond the window.
export function buildOrbitReading(T, {solid, flat, card}) {
  const scene = new T.Scene();
  scene.background = new T.Color(0x070910);
  scene.add(new T.HemisphereLight(0x9fb8e8, 0x1a1420, 1.3));
  const key = new T.DirectionalLight(0xbfdcff, 1.6); key.position.set(3, 2, -1); scene.add(key);
  const warm = new T.DirectionalLight(0xffd9a8, 0.9); warm.position.set(-2, 1.5, 2); scene.add(warm);
  const box = (w, h, d, color, x, y, z, parent = scene) => {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), solid(color));
    m.position.set(x, y, z); parent.add(m); return m;
  };

  // window and Earth
  const earth = card(1024, 576, () => {});
  const view = new T.Mesh(new T.PlaneGeometry(4.6, 2.6), flat(0xffffff, {map: earth}));
  view.position.set(0.9, 0.95, -1.9); view.rotation.y = -0.22; scene.add(view);
  const frame = new T.Group(); frame.position.copy(view.position); frame.rotation.copy(view.rotation); scene.add(frame);
  box(4.8, 0.14, 0.2, 0x2a3144, 0, -1.02, 0.05, frame);
  box(4.8, 0.14, 0.2, 0x2a3144, 0, 1.3, 0.05, frame);
  box(0.11, 2.4, 0.16, 0x2a3144, -0.62, 0.1, 0.06, frame);
  box(2.2, 2.6, 0.12, 0x151a28, -2.55, 0, 0.1, frame);

  // chair
  const chair = new T.Group(); scene.add(chair);
  box(0.62, 0.12, 0.5, 0x6d6a50, 0, -0.06, -0.06, chair);
  box(0.54, 0.86, 0.14, 0x77745a, 0, 0.36, -0.34, chair);
  box(0.3, 0.16, 0.12, 0x5a5842, 0, 0.84, -0.34, chair);
  box(0.12, 0.32, 0.12, 0x33384a, 0, -0.28, -0.06, chair);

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

  const paint = (t) => {
    const c = earth.image.getContext('2d');
    c.fillStyle = '#03040a'; c.fillRect(0, 0, 1024, 576);
    for (let i = 0, n = 97; i < 110; i++) {
      n = (n * 16807) % 2147483647; const x = n % 1024;
      n = (n * 16807) % 2147483647; c.fillStyle = '#dfe6ff'; c.fillRect(x, n % 300, 2, 2);
    }
    const x = 700, y = 1180, r = 940;
    const sea = c.createRadialGradient(x, y - r, 60, x, y - r + 200, 520);
    sea.addColorStop(0, '#5aa6dd'); sea.addColorStop(1, '#0b2250');
    c.save(); c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = sea; c.fill(); c.clip();
    for (let i = 0; i < 260; i++) {
      c.globalAlpha = 0.07 + (i % 5) * 0.045; c.fillStyle = i % 11 ? '#ffffff' : '#2f6b4a';
      const px = ((i * 211 + t * 14) % 1400) - 200, py = 250 + (i * 97) % 340;
      c.beginPath(); c.ellipse(px, py, 20 + (i % 7) * 11, 4 + (i % 4) * 3, -0.12, 0, Math.PI * 2); c.fill();
    }
    c.restore(); c.globalAlpha = 1;
    for (const [w, a] of [[26, 0.12], [12, 0.35], [4, 0.9]]) {
      c.strokeStyle = `rgba(143,212,255,${a})`; c.lineWidth = w; c.beginPath(); c.arc(x, y, r + 3, 0, Math.PI * 2); c.stroke();
    }
    // something passes in orbit and catches her eye
    const k = (t - 2.9) / 1.8;
    if (k > 0 && k < 1) {
      const sx = 1000 - 560 * k, sy = 150 + 40 * k;
      c.fillStyle = '#fff4c8'; c.beginPath(); c.arc(sx, sy, 5, 0, Math.PI * 2); c.fill();
      c.strokeStyle = 'rgba(255,230,160,0.55)'; c.lineWidth = 3; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + 70, sy - 5); c.stroke();
    }
    earth.needsUpdate = true;
  };
  return {scene, chair, book, leaves, page, paint};
}
