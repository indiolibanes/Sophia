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
    if (/^Helmet|ChestPlate|Pelvis|Suit_Chest|UpperArm|Forearm|Thigh|Elbow|Knee|Waist|Wrist|Glove/.test(mesh.name)) drop.push(mesh);
    else if (name === 'Astro suit graffiti') mesh.material = /Glove|Boot/.test(mesh.name) ? navy : cloth;
    else if (name === 'Astro gold') mesh.material = silver;
  });
  drop.forEach((mesh) => mesh.removeFromParent());
  model.updateMatrixWorld(true);

  const skin = [];
  model.traverse((mesh) => { if (mesh.isSkinnedMesh && /^tripo_mesh/.test(mesh.name)) skin.push(mesh); });
  const at = (bone) => B[bone].getWorldPosition(new T.Vector3());
  const up = new T.Vector3(0, 1, 0);
  const front = at('LeftToeBase').sub(at('LeftFoot')).setY(0).normalize();
  const side = up.clone().cross(front).normalize(); // her left
  const hips = at('Hips'), neck = at('Neck');
  const size = neck.y - hips.y;
  const ray = new T.Raycaster();
  // a point on the cloth: u across the body, v from the hips (0) to the neck (1)
  const cast = (u, v, from = front) => {
    const across = up.clone().cross(from).normalize();
    const origin = hips.clone().addScaledVector(up, v * size).addScaledVector(across, u * size).addScaledVector(from, 3);
    ray.set(origin, from.clone().negate());
    return ray.intersectObjects(skin, false)[0];
  };
  const surface = (u, v, from = front) => cast(u, v, from)?.point.addScaledVector(from, 0.008) ?? null;
  // Every detail is sewn to the cloth: its vertices lie on the body surface and copy
  // the skin weights found there, so it bends with her instead of hovering over it.
  const lay = (cols, rows, uvAt, material, from, lift) => {
    const base = skin[0], bones = base.skeleton.bones;
    const verts = [], uvs = [], ids = [], weights = [], index = [], ok = [];
    const p = new T.Vector3(), mix = new T.Matrix4(), one = new T.Matrix4();
    base.skeleton.update();
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
      const [u, v, tu, tv] = uvAt(i / cols, j / rows);
      const hit = cast(u, v, from);
      ok.push(!!hit);
      uvs.push(tu, tv);
      if (!hit) { verts.push(0, 0, 0); ids.push(0, 0, 0, 0); weights.push(1, 0, 0, 0); continue; }
      const mesh = hit.object, { skinIndex, skinWeight, position } = mesh.geometry.attributes;
      let near = hit.face.a, best = Infinity;
      for (const n of [hit.face.a, hit.face.b, hit.face.c]) {
        mesh.getVertexPosition(n, p).applyMatrix4(mesh.matrixWorld);
        const d = p.distanceToSquared(hit.point);
        if (d < best) { best = d; near = n; }
      }
      const id = [], w = [];
      for (let k = 0; k < 4; k++) {
        const bone = mesh.skeleton.bones[skinIndex.getComponent(near, k)];
        id.push(Math.max(0, bones.indexOf(bone)));
        w.push(skinWeight.getComponent(near, k));
      }
      ids.push(...id); weights.push(...w);
      mix.elements.fill(0);
      for (let k = 0; k < 4; k++) {
        one.multiplyMatrices(bones[id[k]].matrixWorld, base.skeleton.boneInverses[id[k]]);
        for (let e = 0; e < 16; e++) mix.elements[e] += one.elements[e] * w[k];
      }
      const skinned = base.bindMatrixInverse.clone().multiply(mix).multiply(base.bindMatrix);
      const local = base.worldToLocal(hit.point.clone().addScaledVector(from, lift)).applyMatrix4(skinned.invert());
      verts.push(local.x, local.y, local.z);
    }
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const a = j * (cols + 1) + i, b = a + 1, c = a + cols + 1, d = c + 1;
      if (ok[a] && ok[b] && ok[c] && ok[d]) index.push(a, b, c, b, d, c);
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(verts, 3));
    geometry.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2));
    geometry.setAttribute('skinIndex', new T.Uint16BufferAttribute(ids, 4));
    geometry.setAttribute('skinWeight', new T.Float32BufferAttribute(weights, 4));
    geometry.setIndex(index);
    geometry.computeVertexNormals();
    material.side = T.DoubleSide;
    material.polygonOffset = true;
    material.polygonOffsetFactor = -4;
    const mesh = new T.SkinnedMesh(geometry, material);
    mesh.frustumCulled = false;
    base.parent.add(mesh);
    mesh.position.copy(base.position); mesh.quaternion.copy(base.quaternion); mesh.scale.copy(base.scale);
    mesh.bind(base.skeleton, base.bindMatrix);
    mesh.updateMatrixWorld(true);
  };
  const tape = (path, width, material, lift, from = front) => {
    for (let i = 0; i < path.length - 1; i++) {
      const [u0, v0] = path[i], [u1, v1] = path[i + 1];
      const len = Math.hypot(u1 - u0, v1 - v0), nu = -(v1 - v0) / len * width / 2, nv = (u1 - u0) / len * width / 2;
      lay(Math.ceil(len * 30), 3, (s, t) => [u0 + (u1 - u0) * s + nu * (t * 2 - 1), v0 + (v1 - v0) * s + nv * (t * 2 - 1), s, t], material, from, lift);
    }
  };
  const badge = (u, v, w, h, draw, from = front, lift = 0.006) => {
    const map = card(256, Math.round(256 * h / w), draw);
    const across = up.clone().cross(from).normalize();
    const flip = across.dot(up.clone().cross(front)) < -0.5 ? -1 : 1;
    lay(14, 10, (s, t) => [u + (s - 0.5) * w * flip, v + (t - 0.5) * h, flip > 0 ? s : 1 - s, t],
      new T.MeshStandardMaterial({ map, transparent: true, roughness: 0.6, metalness: 0.1 }), from, lift);
  };

  // The name plate is rigid: projected onto the curved chest, the lettering bent out of shape.
  const nameTag = (u, v, w, h) => {
    const hit = surface(u, v);
    if (!hit) return;
    // the highest point of the cloth under the plate, so it never sinks into it
    let depth = hit.dot(front);
    for (const du of [-0.5, 0, 0.5]) for (const dv of [-0.5, 0, 0.5]) {
      const point = surface(u + du * w, v + dv * h);
      if (point) depth = Math.max(depth, point.dot(front));
    }
    const map = card(512, Math.round(512 * h / w), (c, W, H) => {
      c.fillStyle = '#cfd6e2'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#10152a'; c.fillRect(10, 10, W - 20, H - 20);
      c.fillStyle = '#ffffff'; c.font = `700 ${H * 0.6}px "Arial", "Liberation Sans", sans-serif`;
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SOPHIA', W / 2, H / 2 + 3, W - 44);
    });
    map.anisotropy = 8;
    const edge = silver, face = new T.MeshBasicMaterial({ map, color: 0xdddddd });
    const plate = new T.Mesh(new T.BoxGeometry(w * size, h * size, size * 0.025), [edge, edge, edge, edge, face, edge]);
    plate.name = 'name-tag';
    plate.position.copy(hit).addScaledVector(front, depth - hit.dot(front) + size * 0.012);
    plate.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(side, up, front));
    model.attach(plate);
    B.Spine2.attach(plate);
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
  tape([[0, 0.94], [0, 0.1]], 0.085, harness, 0.004);
  tape([[0, 0.94], [0, 0.1]], 0.035, silver, 0.007);
  for (const s of [-1, 1]) tape([[s * 0.44, 0.98], [s * 0.41, 0.6], [s * 0.33, 0.18]], 0.085, harness, 0.005);
  tape([[-0.5, 0.14], [0, 0.11], [0.5, 0.14]], 0.12, harness, 0.006);
  badge(0, 0.84, 0.13, 0.26, (c, w, h) => {
    c.strokeStyle = '#dfe5ee'; c.lineWidth = w * 0.13; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(w * 0.34, h * 0.12); c.lineTo(w * 0.66, h * 0.12); c.lineTo(w * 0.78, h * 0.86); c.lineTo(w * 0.22, h * 0.86); c.closePath(); c.stroke();
  }, front, 0.009);
  // mission badge on her right, name tag on her left
  badge(-0.2, 0.66, 0.24, 0.24, (c, w) => {
    const m = w / 2;
    c.fillStyle = '#cfd6e2'; c.beginPath(); c.arc(m, m, m - 4, 0, 7); c.fill();
    c.fillStyle = '#18213f'; c.beginPath(); c.arc(m, m, m - 22, 0, 7); c.fill();
    c.fillStyle = '#8fe0e8'; c.beginPath(); c.moveTo(m, w * 0.2); c.lineTo(w * 0.76, w * 0.74); c.lineTo(m, w * 0.6); c.lineTo(w * 0.24, w * 0.74); c.closePath(); c.fill();
  });
  nameTag(0.2, 0.66, 0.29, 0.11);
  for (const [u, v, tint] of [[-0.2, 0.38, '#8a93a6'], [0.2, 0.36, '#c8423f']]) badge(u, v, 0.15, 0.15, (c, w) => {
    const m = w / 2;
    for (const [r, f] of [[m - 4, '#cfd6e2'], [m * 0.68, '#232839'], [m * 0.36, tint]]) { c.fillStyle = f; c.beginPath(); c.arc(m, m, r, 0, 7); c.fill(); }
  });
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
    }, out);
  }
}

// The astronaut kit was simplified so far that her forehead star became a lumpy shard.
// It is replaced by a clean four-point star laid on the forehead and carried by the head.
export function fixForeheadStar(T, model, B) {
  model.updateMatrixWorld(true);
  let old = null;
  const skin = [];
  model.traverse((mesh) => {
    if (!mesh.isSkinnedMesh) return;
    if (/ForeheadStar/i.test(mesh.material.name)) old = mesh;
    else if (/^tripo_mesh/.test(mesh.name)) skin.push(mesh);
  });
  if (!old) return null;
  old.skeleton.update();
  const box = new T.Box3(), p = new T.Vector3();
  for (let i = 0; i < old.geometry.attributes.position.count; i++) box.expandByPoint(old.getVertexPosition(i, p).applyMatrix4(old.matrixWorld));
  const centre = box.getCenter(new T.Vector3()), extent = box.getSize(new T.Vector3());
  const at = (bone) => B[bone].getWorldPosition(new T.Vector3());
  const up = new T.Vector3(0, 1, 0);
  const front = at('LeftToeBase').sub(at('LeftFoot')).setY(0).normalize();
  const side = up.clone().cross(front).normalize();
  const radius = extent.y * 0.62;
  const ray = new T.Raycaster();
  const lay = (x, y, lift) => {
    const target = centre.clone().addScaledVector(side, x * radius).addScaledVector(up, y * radius);
    ray.set(target.clone().addScaledVector(front, 2), front.clone().negate());
    const hit = ray.intersectObjects(skin, false)[0];
    return (hit?.point ?? target).addScaledVector(front, lift);
  };
  // a diamond with gently hollow sides, a little taller than wide
  const corners = [[0, 1], [0.86, 0], [0, -1], [-0.86, 0]];
  const outline = corners.flatMap(([x, y], i) => {
    const [nx, ny] = corners[(i + 1) % 4];
    return [0, 1, 2, 3].map((k) => {
      const t = k / 4, pinch = 1 - 0.22 * Math.sin(Math.PI * t);
      return [(x + (nx - x) * t) * pinch, (y + (ny - y) * t) * pinch];
    });
  });
  const rings = 4, points = [lay(0, 0, 0.016)];
  for (let r = 1; r <= rings; r++) for (const [x, y] of outline) points.push(lay(x * r / rings, y * r / rings, 0.016 - 0.008 * r / rings));
  const index = [], n = outline.length;
  for (let k = 0; k < n; k++) index.push(0, 1 + k, 1 + (k + 1) % n);
  for (let r = 1; r < rings; r++) for (let k = 0; k < n; k++) {
    const a = 1 + (r - 1) * n + k, b = 1 + (r - 1) * n + (k + 1) % n, c = a + n, d = b + n;
    index.push(a, c, b, b, c, d);
  }
  const geometry = new T.BufferGeometry().setFromPoints(points);
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  const star = new T.Mesh(geometry, new T.MeshStandardMaterial({ color: 0xf0bd55, emissive: 0xc98a2b, emissiveIntensity: 0.45, roughness: 0.4, metalness: 0.25, side: T.DoubleSide }));
  star.name = 'forehead-star';
  star.frustumCulled = false;
  old.visible = false;
  model.attach(star);
  B.Head.attach(star);
  return star;
}
