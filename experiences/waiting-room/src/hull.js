// The ship keeps the paint it was made with. Only its lamps change, at run time:
// brighter, each with a halo, spilling light onto the hull, so they lead in the dark yard.
export function dressRocket(T, renderer, model) {
  const done = new Set();
  model.traverse((o) => {
    const m = o.material; if (!o.isMesh || !m || done.has(m)) return; done.add(m);
    if (m.emissive && m.emissive.getHex()) { m.emissiveIntensity = 2.6; m.toneMapped = false; }
  });

  // a soft halo around every lamp, so the lights read against the dark
  const dotCanvas = document.createElement("canvas"); dotCanvas.width = dotCanvas.height = 64; const d = dotCanvas.getContext("2d");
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
