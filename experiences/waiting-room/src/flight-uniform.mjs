// The blue flight uniform of the film, built on the supplied suit kit: soft blue
// cloth, navy gloves and boots, silver rings, dark harness, and the chest details
// (zipper, name tag, mission badge, dials and shoulder patch).
export const CLOTH = 0x4a76b4;

export function dressFlightUniform(T, model, B, card) {
  const make = (color, more) => new T.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0.02, ...more });
  const cloth = make(CLOTH), navy = make(0x252d63, { roughness: 0.6 });
  const silver = make(0xd5dbe6, { metalness: 0.8, roughness: 0.28 }), harness = make(0x232839, { roughness: 0.6 });
  const drop = [];
  model.traverse((mesh) => {
    if (!mesh.isMesh) return;
    const name = mesh.material.name;
    // the kit's rigid torso plates are left out: the pressure layer gives a fitted coverall
    if (/^Helmet|ChestPlate|Pelvis|Suit_Chest|Thigh|Elbow|Knee|Waist/.test(mesh.name)) drop.push(mesh);
    else if (name === 'Astro suit graffiti') mesh.material = /Glove|Boot/.test(mesh.name) ? navy : cloth;
    else if (name === 'Astro gold') mesh.material = silver;
  });
  drop.forEach((mesh) => mesh.removeFromParent());
  model.updateMatrixWorld(true);

  const skin = [];
  model.traverse((mesh) => { if (mesh.isSkinnedMesh && /^(Suit_UpperArm|tripo_mesh)/.test(mesh.name)) skin.push(mesh); });
  const at = (bone) => B[bone].getWorldPosition(new T.Vector3());
  const up = new T.Vector3(0, 1, 0);
  const front = at('LeftToeBase').sub(at('LeftFoot')).setY(0).normalize();
  const side = up.clone().cross(front).normalize(); // her left
  const hips = at('Hips'), neck = at('Neck');
  const size = neck.y - hips.y;
  const ray = new T.Raycaster();
  // a point on the cloth: u across the body, v from the hips (0) to the neck (1)
  const surface = (u, v, from = front, lift = 0.008) => {
    const across = up.clone().cross(from).normalize();
    const origin = hips.clone().addScaledVector(up, v * size).addScaledVector(across, u * size).addScaledVector(from, 3);
    ray.set(origin, from.clone().negate());
    const hit = ray.intersectObjects(skin, false)[0];
    return hit ? hit.point.addScaledVector(from, lift) : null;
  };
  const tape = (path, width, material, bone, lift, from = front) => {
    const points = [];
    for (let i = 0; i < path.length - 1; i++) for (let s = 0; s < 8; s++) {
      const u = path[i][0] + (path[i + 1][0] - path[i][0]) * s / 8, v = path[i][1] + (path[i + 1][1] - path[i][1]) * s / 8;
      const p = surface(u, v, from, lift);
      if (p) points.push(p);
    }
    const verts = [], index = [];
    points.forEach((p, i) => {
      const along = points[Math.min(i + 1, points.length - 1)].clone().sub(points[Math.max(i - 1, 0)]);
      const w = along.cross(from).normalize().multiplyScalar(width * size / 2);
      verts.push(...p.clone().add(w).toArray(), ...p.clone().sub(w).toArray());
      if (i) index.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i, 2 * i - 1, 2 * i + 1);
    });
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(verts, 3));
    geometry.setIndex(index);
    geometry.computeVertexNormals();
    geometry.applyMatrix4(model.matrixWorld.clone().invert());
    const mesh = new T.Mesh(geometry, material);
    material.side = T.DoubleSide;
    mesh.frustumCulled = false;
    model.add(mesh);
    model.updateMatrixWorld(true);
    B[bone].attach(mesh);
  };
  const badge = (u, v, w, h, draw, bone, from = front, lift = 0.03) => {
    const p = surface(u, v, from, lift);
    if (!p) return;
    const map = card(256, Math.round(256 * h / w), draw);
    const mesh = new T.Mesh(new T.PlaneGeometry(w * size, h * size),
      new T.MeshStandardMaterial({ map, transparent: true, roughness: 0.55, metalness: 0.15, polygonOffset: true, polygonOffsetFactor: -4 }));
    model.add(mesh);
    mesh.position.copy(model.worldToLocal(p.clone()));
    model.updateMatrixWorld(true);
    mesh.lookAt(p.clone().add(from));
    mesh.scale.setScalar(1 / model.getWorldScale(new T.Vector3()).x);
    mesh.frustumCulled = false;
    model.updateMatrixWorld(true);
    B[bone].attach(mesh);
  };

  // the metal collar, measured on the cloth just under the chin
  const rim = surface(0, 0.93), back = surface(0, 0.93, front.clone().negate());
  if (rim && back) {
    const collar = new T.Mesh(new T.TorusGeometry(rim.distanceTo(back) / 2, size * 0.045, 10, 40), silver);
    collar.position.copy(model.worldToLocal(rim.clone().add(back).multiplyScalar(0.5)));
    collar.rotation.x = Math.PI / 2;
    collar.scale.setScalar(1 / model.getWorldScale(new T.Vector3()).x);
    collar.frustumCulled = false;
    model.add(collar);
    model.updateMatrixWorld(true);
    B.Spine2.attach(collar);
  }

  // zipper, harness and belt
  tape([[0, 0.94], [0, 0.1]], 0.085, harness, 'Spine1', 0.014);
  tape([[0, 0.94], [0, 0.1]], 0.035, silver, 'Spine1', 0.02);
  for (const s of [-1, 1]) tape([[s * 0.4, 0.98], [s * 0.36, 0.6], [s * 0.3, 0.18]], 0.085, harness, 'Spine1', 0.018);
  tape([[-0.5, 0.14], [0, 0.11], [0.5, 0.14]], 0.12, harness, 'Hips', 0.022);
  badge(0, 0.84, 0.13, 0.26, (c, w, h) => {
    c.strokeStyle = '#dfe5ee'; c.lineWidth = w * 0.13; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(w * 0.34, h * 0.12); c.lineTo(w * 0.66, h * 0.12); c.lineTo(w * 0.78, h * 0.86); c.lineTo(w * 0.22, h * 0.86); c.closePath(); c.stroke();
  }, 'Spine2', front, 0.05);
  // mission badge on her right, name tag on her left
  badge(-0.2, 0.66, 0.24, 0.24, (c, w) => {
    const m = w / 2;
    c.fillStyle = '#cfd6e2'; c.beginPath(); c.arc(m, m, m - 4, 0, 7); c.fill();
    c.fillStyle = '#18213f'; c.beginPath(); c.arc(m, m, m - 22, 0, 7); c.fill();
    c.fillStyle = '#8fe0e8'; c.beginPath(); c.moveTo(m, w * 0.2); c.lineTo(w * 0.76, w * 0.74); c.lineTo(m, w * 0.6); c.lineTo(w * 0.24, w * 0.74); c.closePath(); c.fill();
  }, 'Spine2');
  badge(0.23, 0.66, 0.34, 0.14, (c, w, h) => {
    c.fillStyle = '#cfd6e2'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#151a2c'; c.fillRect(7, 7, w - 14, h - 14);
    c.fillStyle = '#fff'; c.font = `bold ${h * 0.55}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SOPHIA', w / 2, h / 2 + 2);
  }, 'Spine2', front, 0.035);
  for (const [u, v, tint] of [[-0.2, 0.38, '#8a93a6'], [0.2, 0.36, '#c8423f']]) badge(u, v, 0.15, 0.15, (c, w) => {
    const m = w / 2;
    for (const [r, f] of [[m - 4, '#cfd6e2'], [m * 0.68, '#232839'], [m * 0.36, tint]]) { c.fillStyle = f; c.beginPath(); c.arc(m, m, r, 0, 7); c.fill(); }
  }, 'Spine1');
  // striped mission patch on each shoulder
  for (const s of [-1, 1]) {
    const bone = s > 0 ? 'LeftArm' : 'RightArm';
    const out = side.clone().multiplyScalar(s).add(front).normalize();
    const offset = at(bone).lerp(at(s > 0 ? 'LeftForeArm' : 'RightForeArm'), 0.6).sub(hips);
    badge(offset.dot(up.clone().cross(out)) / size, offset.y / size, 0.24, 0.17, (c, w, h) => {
      c.fillStyle = '#e8ecf2'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#c8423f'; for (let i = 0; i < 4; i++) c.fillRect(0, h * (0.08 + i * 0.24), w, h * 0.12);
      c.fillStyle = '#25356f'; c.fillRect(0, 0, w * 0.45, h * 0.56);
      c.fillStyle = '#fff'; for (const [x, y] of [[0.1, 0.14], [0.24, 0.3], [0.34, 0.12], [0.12, 0.42]]) { c.beginPath(); c.arc(w * x, h * y, 6, 0, 7); c.fill(); }
    }, bone, out, 0.012);
  }
}
