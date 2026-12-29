// The suit-up as a transformation: ribbons of her tail constellation wind up
// around her, a flash of light hides the change, and sparks settle.
export const CHANGE = 4.8;   // seconds
export const SWAP = 2.45;    // the uniform replaces the fur under the flash

export function buildTransformation(T, {card}) {
  const group = new T.Group();
  const star = card(64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 30);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.25, '#ffe9b0'); g.addColorStop(1, 'rgba(255,195,87,0)');
    c.fillStyle = g; c.fillRect(0, 0, 64, 64);
    c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath();
    c.moveTo(32, 2); c.lineTo(32, 62); c.moveTo(2, 32); c.lineTo(62, 32); c.stroke();
  });
  const sprite = (color) => new T.Sprite(new T.SpriteMaterial({map: star, color, transparent: true, depthWrite: false, blending: T.AdditiveBlending}));
  const ribbons = [0xffd36b, 0x7fb6ff, 0xffffff].map((color) =>
    Array.from({length: 34}, () => { const s = sprite(color); group.add(s); return s; }));
  const rings = [0, 1].map(() => {
    const ring = new T.Mesh(new T.TorusGeometry(0.55, 0.012, 6, 64),
      new T.MeshBasicMaterial({color: 0xbfd8ff, transparent: true, blending: T.AdditiveBlending, depthWrite: false}));
    ring.rotation.x = Math.PI / 2; group.add(ring); return ring;
  });
  const flash = sprite(0xffffff);
  flash.material.depthTest = false;
  group.add(flash);
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const span = (t, a, b) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };

  return {
    group,
    update(t, x, z, calm) {
      group.visible = t >= 0 && t < CHANGE;
      if (!group.visible) return;
      group.position.set(x, 0, z);
      const gather = span(t, 0.2, 2.2), burst = span(t, SWAP, CHANGE);
      ribbons.forEach((ribbon, k) => ribbon.forEach((s, i) => {
        const u = i / ribbon.length, a = k * Math.PI * 2 / 3 + u * 7 + (calm ? 0 : t * 5.5);
        const radius = (0.85 - 0.45 * gather) * (1 + burst * 1.9);
        s.position.set(Math.cos(a) * radius, (u * 1.6 * span(t, 0.2, 1.6)) + burst * 0.3, Math.sin(a) * radius);
        s.scale.setScalar((0.05 + (i % 5) * 0.018) * (1 - burst));
        s.material.opacity = span(t, 0.2, 0.7) * (1 - burst);
      }));
      rings.forEach((ring, i) => {
        const u = clamp((t - 0.5 - i * 0.55) / 1.7);
        ring.position.y = i ? 1.5 - u * 1.45 : u * 1.45;
        ring.material.opacity = Math.sin(u * Math.PI) * 0.85;
      });
      const glow = span(t, 1.7, SWAP) * (1 - span(t, SWAP + 0.1, SWAP + 0.9));
      flash.position.set(0, 0.62, 0);
      flash.scale.setScalar(0.1 + glow * (calm ? 1.1 : 1.9));
      flash.material.opacity = glow * 0.85;
    },
  };
}
