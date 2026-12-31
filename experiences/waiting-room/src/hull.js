// The ship, dressed for a real flight: brushed panels, rivets, heat at the tail and lights that carry.
// Only the look changes, at run time; the rocket asset itself is left as it was made.
export function dressRocket(T, renderer, model) {
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const W = 1024, H = 682;
  const canvas = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; return [c, c.getContext("2d")]; };
  const [paint, p] = canvas(), [relief, b] = canvas();
  p.fillStyle = "#9da3ab"; p.fillRect(0, 0, W, H); b.fillStyle = "#808080"; b.fillRect(0, 0, W, H);
  const COLS = 16, ROWS = [0, 74, 172, 268, 356, 452, 560, 632, 682];
  for (let j = 0; j < ROWS.length - 1; j++) {
    const y = ROWS[j], h = ROWS[j + 1] - y, offset = (j % 2) * (W / COLS / 2);
    for (let i = -1; i < COLS; i++) {
      const x = i * (W / COLS) + offset, w = W / COLS, tone = 148 + Math.floor(rnd() * 34);
      p.fillStyle = `rgb(${tone},${tone + 4},${tone + 11})`; p.fillRect(x, y, w, h);
      p.fillStyle = "rgba(20,24,32,.75)"; p.fillRect(x, y, 2, h); p.fillRect(x, y, w, 2);
      p.fillStyle = "rgba(255,255,255,.2)"; p.fillRect(x + 2, y + 2, 1, h - 2); p.fillRect(x + 2, y + 2, w - 2, 1);
      b.fillStyle = "#303030"; b.fillRect(x, y, 3, h); b.fillRect(x, y, w, 3);
      for (let k = 9; k < w - 4; k += 12) for (const yy of [y + 8, y + h - 7]) { p.fillStyle = "rgba(34,38,48,.6)"; p.beginPath(); p.arc(x + k, yy, 1.6, 0, 7); p.fill(); b.fillStyle = "#c8c8c8"; b.beginPath(); b.arc(x + k, yy, 1.8, 0, 7); b.fill(); }
      if (rnd() < 0.07) { p.fillStyle = "rgba(30,34,44,.35)"; p.fillRect(x + 12, y + h * 0.3, w - 24, h * 0.34); b.strokeStyle = "#404040"; b.lineWidth = 2; b.strokeRect(x + 12, y + h * 0.3, w - 24, h * 0.34); }
    }
  }
  for (let i = 0; i < 2600; i++) { p.fillStyle = rnd() < 0.5 ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.06)"; p.fillRect(rnd() * W, rnd() * H, 1, 8 + rnd() * 46); }
  for (let i = 0; i < 260; i++) { p.fillStyle = `rgba(34,30,28,${0.03 + rnd() * 0.08})`; p.fillRect(rnd() * W, ROWS[1 + Math.floor(rnd() * 6)], 2 + rnd() * 4, 14 + rnd() * 70); } // streaks below the seams
  // her colours survive as two thin service bands
  for (const [y, h, color] of [[520, 9, "#8d2635"], [533, 4, "#243a7a"], [92, 5, "#243a7a"]]) { p.fillStyle = color; p.globalAlpha = 0.92; p.fillRect(0, y, W, h); p.globalAlpha = 1; }
  // scorched by the engine
  const heat = p.createLinearGradient(0, 610, 0, H); heat.addColorStop(0, "rgba(40,26,20,0)"); heat.addColorStop(0.55, "rgba(70,40,30,.55)"); heat.addColorStop(1, "rgba(18,14,20,.92)");
  p.fillStyle = heat; p.fillRect(0, 610, W, H - 610);
  p.textAlign = "center"; p.textBaseline = "middle"; p.fillStyle = "#171c28"; p.font = "600 30px Georgia, serif";
  for (const x of [256, 768]) {
    p.save(); p.translate(x, 598); p.fillStyle = "rgba(206,210,216,.95)"; p.fillRect(-132, -26, 264, 52); p.fillStyle = "#171c28"; p.fillText("S O P H I A", 0, 1); p.restore();
  }
  p.font = "bold 13px monospace"; p.fillStyle = "rgba(24,28,38,.8)";
  for (let i = 0; i < 9; i++) p.fillText(["NO STEP", "P-012", "VENT", "ACCESS", "O2", "DO NOT PAINT"][i % 6], 60 + i * 113, 150 + ((i * 137) % 340));

  const texture = (c, like, colour) => { const t = new T.CanvasTexture(c); t.flipY = false; t.wrapS = like.wrapS; t.wrapT = like.wrapT; t.channel = like.channel; t.anisotropy = 4; if (colour) t.colorSpace = T.SRGBColorSpace; return t; };

  // what the metal reflects: a low sun, the blue of a planet below, and the dark
  const sky = new T.Scene(); sky.background = new T.Color(0x04060d);
  const panel = (color, x, y, z, s) => { const m = new T.Mesh(new T.SphereGeometry(s, 24, 16), new T.MeshBasicMaterial({ color })); m.position.set(x, y, z); sky.add(m); };
  panel(new T.Color(9, 7.4, 5.2), -6, 3, 4, 1.1); panel(new T.Color(0.25, 0.6, 1.5), 1, -11, 1, 7.5); panel(new T.Color(1.1, 1.35, 1.9), 8, 1, -3, 1.6); panel(new T.Color(1.6, 1.6, 1.7), 1, 9, 6, 1.8);
  const pm = new T.PMREMGenerator(renderer), env = pm.fromScene(sky, 0.03).texture; pm.dispose();

  const metal = { "Midnight enamel": [0x252a35, 0.85, 0.38], "Champagne gold": [0x8a693c, 0.92, 0.4], "Engine graphite": [0x1b1d22, 0.85, 0.3], "Porthole ink": [0x070b16, 0.6, 0.06], "Coil copper-gold": [0x8a5a2c, 0.9, 0.32] };
  const done = new Set();
  model.traverse((o) => {
    const m = o.material; if (!o.isMesh || !m || done.has(m)) return; done.add(m);
    if (m.name.startsWith("Graffiti") && m.map) {
      const like = m.map; m.map = texture(paint, like, true); m.bumpMap = texture(relief, like, false); m.bumpScale = 1.4;
      m.color.set(0xffffff); m.metalness = 0.72; m.roughness = 0.44; m.envMap = env; m.envMapIntensity = 0.85; m.needsUpdate = true;
    } else if (metal[m.name]) {
      const [color, metalness, roughness] = metal[m.name];
      m.color.set(color); m.metalness = metalness; m.roughness = roughness; m.envMap = env; m.envMapIntensity = 1; m.needsUpdate = true;
    } else if (m.emissive && m.emissive.getHex()) { m.emissiveIntensity = 2.6; m.toneMapped = false; }
  });

  // a soft halo around every lamp, so the lights read against the dark
  const [dotCanvas] = canvas(); dotCanvas.width = dotCanvas.height = 64; const d = dotCanvas.getContext("2d");
  const fade = d.createRadialGradient(32, 32, 0, 32, 32, 32); fade.addColorStop(0, "rgba(255,255,255,1)"); fade.addColorStop(0.18, "rgba(255,255,255,.6)"); fade.addColorStop(1, "rgba(255,255,255,0)");
  d.fillStyle = fade; d.fillRect(0, 0, 64, 64);
  const spot = new T.CanvasTexture(dotCanvas), lamps = [];
  model.traverse((o) => { if (o.isMesh && /^(Star_.*|Fin_Beacon_\d|Nose_Star_.*|Nose_Beacon|UFO_LED_\d+_\d+)$/.test(o.name) && !/_Halo$/.test(o.name)) lamps.push(o); });
  for (const o of lamps) {
    o.geometry.computeBoundingBox(); const at = o.geometry.boundingBox.getCenter(new T.Vector3()), size = o.geometry.boundingBox.getSize(new T.Vector3()).length();
    const own = o.material.emissive && o.material.emissive.getHex() ? o.material.emissive : new T.Color(0xffc266);
    const s = new T.Sprite(new T.SpriteMaterial({ map: spot, color: own, blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.9 }));
    s.position.copy(at); s.scale.setScalar(Math.min(0.55, Math.max(0.17, size * 4.6))); o.add(s);
  }
  // the lamps spill onto whatever is near: warm from the ring, cool from the far side
  for (const [color, x, y, z, power] of [[0xffb257, 0.9, 0.55, 1.1, 2.2], [0x6f9bff, -1.1, 1.9, 0.9, 1.6]]) { const l = new T.PointLight(color, power, 3.6, 1.6); l.position.set(x, y, z); model.add(l); }
  return lamps.length;
}
