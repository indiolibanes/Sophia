// Casts horizontal rays against a posed character. Raycaster re-skins every triangle
// on every ray, which stalled phones for minutes, so the pose is baked once here and
// triangles are bucketed by height: a level ray only tests its own slice.
export function surfaceCaster(T, meshes, slices = 256) {
  const triangles = [];
  for (const mesh of meshes) {
    mesh.skeleton?.update();
    const { index, attributes: { position } } = mesh.geometry;
    const baked = Array.from({ length: position.count }, (_, i) =>
      mesh.getVertexPosition(i, new T.Vector3()).applyMatrix4(mesh.matrixWorld));
    const cull = mesh.material.side !== T.DoubleSide;
    const total = index ? index.count : position.count;
    for (let i = 0; i < total; i += 3) {
      const [a, b, c] = [0, 1, 2].map((k) => (index ? index.getX(i + k) : i + k));
      const face = { a, b, c }, p = baked[a], q = baked[b], r = baked[c];
      triangles.push({ mesh, face, p, q, r, cull, low: Math.min(p.y, q.y, r.y), high: Math.max(p.y, q.y, r.y) });
    }
  }
  const floor = triangles.reduce((m, t) => Math.min(m, t.low), Infinity);
  const top = triangles.reduce((m, t) => Math.max(m, t.high), -Infinity);
  const step = (top - floor) / slices || 1;
  const slice = (y) => Math.min(slices - 1, Math.max(0, Math.floor((y - floor) / step)));
  const buckets = Array.from({ length: slices }, () => []);
  for (const t of triangles) for (let s = slice(t.low); s <= slice(t.high); s++) buckets[s].push(t);

  const ray = new T.Ray(), hit = new T.Vector3();
  return (origin, direction) => {
    ray.set(origin, direction);
    let best = null;
    for (const t of buckets[slice(origin.y)]) {
      // a mirrored model flips the winding, as Mesh.raycast accounts for
      const flipped = t.mesh.matrixWorld.determinant() < 0;
      if (!ray.intersectTriangle(flipped ? t.r : t.p, t.q, flipped ? t.p : t.r, t.cull, hit)) continue;
      const distance = origin.distanceTo(hit);
      if (!best || distance < best.distance) best = { distance, point: hit.clone(), face: t.face, object: t.mesh };
    }
    return best ?? undefined;
  };
}
