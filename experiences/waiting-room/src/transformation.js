// The suit-up as a slow ceremony: ribbons of her tail constellation wind up around
// her, then the uniform arrives one part at a time (see dressing.mjs) while the camera
// leans in on each, and the ribbons return to send her off.
export const CHANGE = 10.8;  // seconds
export const SWAP = 1.6;     // the suited rig takes over; with nothing on yet it looks the same
// when each part starts arriving: left arm, right arm, chest, legs, boots, done
export const DRESS = [[1.9, 0], [3.25, 0.2], [3.55, 0.2], [4.9, 0.4], [5.2, 0.4], [6.65, 0.66], [6.95, 0.66], [7.7, 0.84], [7.8, 0.84], [8.8, 1]];

export function buildTransformation(T, {card}) {
  const group = new T.Group();
  const dot = card(64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 30);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,233,176,.7)'); g.addColorStop(1, 'rgba(255,195,87,0)');
    c.fillStyle = g; c.fillRect(0, 0, 64, 64);
  });
  const sprite = (color) => new T.Sprite(new T.SpriteMaterial({map: dot, color, transparent: true, depthWrite: false, blending: T.AdditiveBlending}));
  const ribbons = [0xffd36b, 0x7fb6ff, 0xffffff].map((color) =>
    Array.from({length: 46}, () => { const s = sprite(color); group.add(s); return s; }));
  const rings = [0, 1].map(() => {
    const ring = new T.Mesh(new T.TorusGeometry(0.55, 0.008, 6, 64),
      new T.MeshBasicMaterial({color: 0xbfd8ff, transparent: true, blending: T.AdditiveBlending, depthWrite: false}));
    ring.rotation.x = Math.PI / 2; group.add(ring); return ring;
  });
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const span = (t, a, b) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };

  return {
    group,
    update(t, x, z, calm) {
      group.visible = t >= 0 && t < CHANGE;
      if (!group.visible) return;
      group.position.set(x, 0, z);
      // they gather, clear the stage for the close-ups, and come back at the end
      const first = span(t, 0.2, 0.7) * (1 - span(t, 1.5, 2.3)), last = span(t, 9, 9.5) * (1 - span(t, 10.2, CHANGE));
      ribbons.forEach((ribbon, k) => ribbon.forEach((s, i) => {
        const u = i / ribbon.length, a = k * Math.PI * 2 / 3 + u * 7 + (calm ? 0 : t * 2.6);
        const radius = 0.72 - 0.3 * span(t, 0.2, 1.6) + span(t, 9.7, CHANGE) * 0.9;
        s.position.set(Math.cos(a) * radius, u * 1.45, Math.sin(a) * radius);
        s.scale.setScalar(0.028 + (i % 5) * 0.009);
        s.material.opacity = (first + last) * (0.35 + 0.65 * u);
      }));
      rings.forEach((ring, i) => {
        const u = clamp((t - 9.05 - i * 0.35) / 1.2);
        ring.position.y = i ? 1.45 - u * 1.4 : u * 1.4;
        ring.material.opacity = Math.sin(u * Math.PI) * 0.7;
      });
    },
  };
}
