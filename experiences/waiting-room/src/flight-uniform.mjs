import {surfaceCaster} from './surface-caster.mjs';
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
  const trace = surfaceCaster(T, skin);
  // a point on the cloth: u across the body, v from the hips (0) to the neck (1)
  const cast = (u, v, from = front) => {
    const across = up.clone().cross(from).normalize();
    const origin = hips.clone().addScaledVector(up, v * size).addScaledVector(across, u * size).addScaledVector(from, 3);
    return trace(origin, from.clone().negate());
  };
  const surface = (u, v, from = front) => cast(u, v, from)?.point.addScaledVector(from, 0.008) ?? null;
  // Every detail is sewn to the cloth: its vertices lie on the body surface and copy
  // the skin weights found there, so it bends with her instead of hovering over it.
  const lay = (cols, rows, uvAt, material, from, lift, depthAt = null) => {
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
      const on = hit.point.clone();
      if (depthAt) on.addScaledVector(from, depthAt(u, v) - on.clone().sub(hips).dot(from));
      const local = base.worldToLocal(on.addScaledVector(from, lift)).applyMatrix4(skinned.invert());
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
    return mesh;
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

  // The name tape is sewn on like every other detail. To keep the lettering straight it
  // is cast along the cloth's own facing there, smoothed into one gentle curve (the
  // modelled cloth is lumpy) and spaced by the length actually walked over the chest.
  const nameTag = (u, v, w, h) => {
    const at3 = (du, dv) => surface(u + du, v + dv);
    const left = at3(-w / 2, 0), right = at3(w / 2, 0), low = at3(0, -h), high = at3(0, h);
    if (!left || !right || !low || !high) return;
    const facing = right.clone().sub(left).cross(high.clone().sub(low)).normalize();
    if (facing.dot(front) < 0) facing.negate();
    facing.setY(0).normalize();
    const across = up.clone().cross(facing).normalize();
    const centre = at3(0, 0).sub(hips);
    const cu = centre.dot(across) / size, cv = centre.y / size;
    const depth = (x, y) => { const hit = cast(x, y, facing); return hit ? hit.point.clone().sub(hips).dot(facing) : null; };
    // least squares for depth = a + b*x + c*y + d*x*x over the patch
    const rows = [];
    for (let i = 0; i <= 16; i++) for (let j = 0; j <= 4; j++) {
      const x = (i / 16 - 0.5) * w * 1.25, y = (j / 4 - 0.5) * h, z = depth(cu + x, cv + y);
      if (z !== null) rows.push([[1, x, y, x * x], z]);
    }
    const m = [0, 1, 2, 3].map((i) => [0, 1, 2, 3, 4].map((j) => rows.reduce((t, [k, z]) => t + k[i] * (j < 4 ? k[j] : z), 0)));
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) { const f = m[j][i] / m[i][i]; for (let k = i; k <= 4; k++) m[j][k] -= f * m[i][k]; }
    const fit = [0, 0, 0, 0];
    for (let i = 3; i >= 0; i--) fit[i] = (m[i][4] - fit.reduce((t, c, k) => t + (k > i ? m[i][k] * c : 0), 0)) / m[i][i];
    const smooth = (x, y) => fit[0] + fit[1] * x + fit[2] * y + fit[3] * x * x;
    const clear = Math.max(0, ...rows.map(([k, z]) => z - smooth(k[1], k[2]))) + 0.004 * size;
    // equal steps along the curve, so no letter is squeezed where the chest turns away
    const walk = [[-w * 0.75, 0]];
    for (let i = 1; i <= 64; i++) {
      const x = -w * 0.75 + (i / 64) * w * 1.5, [px, len] = walk[i - 1];
      walk.push([x, len + Math.hypot((x - px) * size, smooth(x, 0) - smooth(px, 0))]);
    }
    const lengthAt = (x) => { const i = walk.findIndex(([px]) => px >= x); const [a0, l0] = walk[Math.max(0, i - 1)], [a1, l1] = walk[Math.max(0, i)]; return a1 === a0 ? l1 : l0 + (l1 - l0) * (x - a0) / (a1 - a0); };
    const xAt = (len) => { const i = walk.findIndex(([, l]) => l >= len); const [a0, l0] = walk[Math.max(0, i - 1)], [a1, l1] = walk[Math.max(0, i)]; return l1 === l0 ? a1 : a0 + (a1 - a0) * (len - l0) / (l1 - l0); };
    const middle = lengthAt(0);
    const map = card(512, Math.round(512 * h / w), (c, W, H) => {
      c.fillStyle = '#cfd6e2'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#10152a'; c.fillRect(10, 10, W - 20, H - 20);
      c.fillStyle = '#ffffff'; c.font = `700 ${H * 0.62}px "Arial", "Liberation Sans", sans-serif`;
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SOPHIA', W / 2, H / 2 + 3, W - 44);
    });
    map.anisotropy = 8;
    // A stiff strip, not part of the cloth: sewn vertex by vertex it took each vertex's
    // own bone weights, and the letters bent out of shape whenever she moved.
    const strip = new T.PlaneGeometry(1, 1, 32, 6), at = strip.attributes.position;
    for (let i = 0; i < at.count; i++) {
      const s = at.getX(i), x = xAt(middle + s * w * size), y = at.getY(i) * h;
      const p = hips.clone().addScaledVector(up, (cv + y) * size).addScaledVector(across, (cu + x) * size).addScaledVector(facing, smooth(x, y) + clear + 0.006 * size);
      at.setXYZ(i, p.x, p.y, p.z);
    }
    strip.computeVertexNormals();
    strip.applyMatrix4(model.matrixWorld.clone().invert());
    const badge_ = new T.Mesh(strip, new T.MeshStandardMaterial({ map, roughness: 0.7, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.25, polygonOffset: true, polygonOffsetFactor: -4 }));
    badge_.name = 'name-tag';
    badge_.frustumCulled = false;
    model.add(badge_);
    model.updateMatrixWorld(true);
    B.Spine2.attach(badge_);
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
  nameTag(0.175, 0.665, 0.25, 0.095);
  for (const [u, v, tint] of [[-0.2, 0.38, '#8a93a6'], [0.2, 0.36, '#c8423f']]) badge(u, v, 0.15, 0.15, (c, w) => {
    const m = w / 2;
    for (const [r, f] of [[m - 4, '#cfd6e2'], [m * 0.68, '#232839'], [m * 0.36, tint]]) { c.fillStyle = f; c.beginPath(); c.arc(m, m, r, 0, 7); c.fill(); }
  });
  // her own patch on each shoulder: no country's flag, but a sleeping moon with an open
  // eye, a small nod to the Surrealists, who never had an official banner
  for (const s of [-1, 1]) {
    const bone = s > 0 ? 'LeftArm' : 'RightArm';
    const out = side.clone().multiplyScalar(s).add(front).normalize();
    const offset = at(bone).lerp(at(s > 0 ? 'LeftForeArm' : 'RightForeArm'), 0.6).sub(hips);
    badge(offset.dot(up.clone().cross(out)) / size, offset.y / size, 0.22, 0.22, (c, w) => moonEye(c, w), out);
  }
  futureShoes(T, model, B, skin, { front, side, up });
}

export function moonEye(c, w) {
  const m = w / 2;
  c.fillStyle = '#d9b45c'; c.beginPath(); c.arc(m, m, m - 3, 0, 7); c.fill();
  c.fillStyle = '#161238'; c.beginPath(); c.arc(m, m, m - 16, 0, 7); c.fill();
  c.fillStyle = '#f1e3b4'; c.beginPath(); c.arc(m, m, m * 0.66, 0, 7); c.fill();
  c.fillStyle = '#161238'; c.beginPath(); c.arc(m + m * 0.3, m - m * 0.16, m * 0.6, 0, 7); c.fill();
  // the eye that stays awake in the hollow of the moon
  const x = m + m * 0.2, y = m - m * 0.06, r = m * 0.3;
  c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x - r, y); c.quadraticCurveTo(x, y - r, x + r, y); c.quadraticCurveTo(x, y + r, x - r, y); c.fill();
  c.fillStyle = '#5fb7d8'; c.beginPath(); c.arc(x, y, r * 0.42, 0, 7); c.fill();
  c.fillStyle = '#161238'; c.beginPath(); c.arc(x, y, r * 0.2, 0, 7); c.fill();
  c.fillStyle = '#f1e3b4';
  for (const [u, v, k] of [[0.62, 0.74, 0.035], [0.72, 0.64, 0.022], [0.46, 0.8, 0.018]]) { c.beginPath(); c.arc(w * u, w * v, w * k, 0, 7); c.fill(); }
}

// A little fox on each toe: cream face, indigo ears, amber eyes and her own golden star.
function foxFace(T) {
  const sheet = document.createElement('canvas'); sheet.width = sheet.height = 256;
  const c = sheet.getContext('2d'), shape = (fill, points) => { c.fillStyle = fill; c.beginPath(); points.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.closePath(); c.fill(); };
  c.lineJoin = 'round';
  for (const s of [-1, 1]) {
    shape('#262a73', [[128 + s * 100, 14], [128 + s * 86, 122], [128 + s * 22, 66]]);
    shape('#f3d9b4', [[128 + s * 86, 44], [128 + s * 76, 100], [128 + s * 42, 72]]);
  }
  c.fillStyle = '#fff4df'; c.strokeStyle = '#262a73'; c.lineWidth = 9; c.beginPath();
  c.moveTo(128, 50); c.bezierCurveTo(196, 52, 214, 104, 212, 132); c.lineTo(240, 156); c.lineTo(204, 168); c.lineTo(214, 190); c.bezierCurveTo(176, 196, 158, 230, 128, 236);
  c.bezierCurveTo(98, 230, 80, 196, 42, 190); c.lineTo(52, 168); c.lineTo(16, 156); c.lineTo(44, 132); c.bezierCurveTo(42, 104, 60, 52, 128, 50); c.closePath(); c.fill(); c.stroke();
  for (const s of [-1, 1]) {
    shape('#2b1a14', [[128 + s * 22, 140], [128 + s * 50, 118], [128 + s * 72, 124], [128 + s * 58, 148], [128 + s * 36, 154]]);
    c.fillStyle = '#f2a81d'; c.beginPath(); c.arc(128 + s * 45, 137, 13, 0, 7); c.fill();
    c.fillStyle = '#1b100c'; c.beginPath(); c.arc(128 + s * 45, 137, 6.5, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(128 + s * 45 - 4, 133, 3, 0, 7); c.fill();
  }
  shape('#e8a12a', [[128, 62], [136, 86], [152, 94], [136, 102], [128, 128], [120, 102], [104, 94], [120, 86]]);
  shape('#2b1a14', [[115, 176], [141, 176], [128, 191]]);
  c.strokeStyle = '#2b1a14'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(128, 190); c.quadraticCurveTo(122, 206, 108, 202); c.moveTo(128, 190); c.quadraticCurveTo(134, 206, 148, 202); c.stroke();
  const map = new T.CanvasTexture(sheet); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4; return map;
}

// Shoes from a little further ahead: white shell, a line of light round the sole and
// two small thrusters underneath. They are measured on her own paws and carried by them.
function futureShoes(T, model, B, skin, { front, side, up }) {
  model.updateMatrixWorld(true);
  model.traverse((m) => { if (m.isMesh && /Boot/.test(m.name)) m.visible = false; }); // these replace the plain boots
  const shell = new T.MeshStandardMaterial({ color: 0xe8edf6, roughness: 0.32, metalness: 0.45, emissive: 0x1c2236 });
  const sole = new T.MeshStandardMaterial({ color: 0x232a4a, roughness: 0.5, metalness: 0.3 });
  const light = new T.MeshBasicMaterial({ color: 0x7ff3ff });
  const fire = new T.MeshBasicMaterial({ color: 0x8fd8ff, transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false });
  const face = new T.MeshBasicMaterial({ map: foxFace(T), transparent: true, alphaTest: 0.05 });
  const ear = new T.MeshStandardMaterial({ color: 0x2a2f7c, roughness: 0.45, metalness: 0.25, emissive: 0x0c0f33 });
  const core = new T.MeshBasicMaterial({ color: 0xf4ffff, transparent: true, opacity: 0.9, blending: T.AdditiveBlending, depthWrite: false });
  const p = new T.Vector3();
  for (const name of ['Left', 'Right']) {
    const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9], axes = [side, up, front];
    for (const mesh of skin) {
      const { position, skinIndex, skinWeight } = mesh.geometry.attributes;
      const mine = mesh.skeleton.bones.map((b) => new RegExp(name + '(Foot|Toe)').test(b.name));
      for (let i = 0; i < position.count; i++) {
        let on = 0;
        for (let k = 0; k < 4; k++) if (mine[skinIndex.getComponent(i, k)]) on += skinWeight.getComponent(i, k);
        if (on < 0.5) continue;
        mesh.getVertexPosition(i, p).applyMatrix4(mesh.matrixWorld);
        axes.forEach((a, j) => { const d = p.dot(a); min[j] = Math.min(min[j], d); max[j] = Math.max(max[j], d); });
      }
    }
    if (min[0] > max[0]) continue;
    const [w, h, l] = max.map((v, j) => v - min[j]), [x, , z] = max.map((v, j) => (v + min[j]) / 2);
    const shoe = new T.Group(); shoe.name = 'shoe';
    shoe.position.set(0, 0, 0).addScaledVector(side, x).addScaledVector(up, min[1]).addScaledVector(front, z);
    shoe.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(side, up, front));
    const add = (geometry, material, px, py, pz, sx = 1, sy = 1, sz = 1) => {
      const m = new T.Mesh(geometry, material); m.position.set(px, py, pz); m.scale.set(sx, sy, sz); m.name = 'shoe-part'; m.frustumCulled = false; shoe.add(m); return m;
    };
    const ball = new T.SphereGeometry(1, 28, 18), disc = new T.CylinderGeometry(1, 1, 1, 28), ring = new T.TorusGeometry(1, 0.055, 8, 40);
    add(disc, sole, 0, h * 0.08, l * 0.02, w * 0.64, h * 0.16, l * 0.6);
    add(ring, light, 0, h * 0.17, l * 0.02, w * 0.65, l * 0.61, h * 0.5).rotation.x = Math.PI / 2;
    add(ball, shell, 0, h * 0.46, l * 0.03, w * 0.6, h * 0.5, l * 0.57);
    add(ring, light, 0, h * 0.62, -l * 0.08, w * 0.45, l * 0.3, h * 0.35).rotation.x = Math.PI / 2;
    add(ring, sole, 0, h * 0.9, -l * 0.14, w * 0.36, l * 0.26, h * 1.4).rotation.x = Math.PI / 2;
    const fin = new T.ConeGeometry(1, 1, 3);
    for (const edge of [-1, 1]) { // swept fins at the heel
      const f = add(fin, shell, edge * w * 0.64, h * 0.62, -l * 0.3, w * 0.07, l * 0.62, w * 0.22);
      f.rotation.set(-1.15, 0, -edge * 0.5);
      add(ball, light, edge * w * 0.62, h * 0.46, l * 0.12, w * 0.05, h * 0.07, l * 0.12);
    }
    // the face wraps the toe, and two ears stand up from it
    add(new T.SphereGeometry(1, 32, 24, Math.PI / 2 - 0.92, 1.84, 0.5, 1.55), face, 0, h * 0.46, l * 0.03, w * 0.625, h * 0.525, l * 0.592);
    for (const edge of [-1, 1]) {
      const e = add(new T.ConeGeometry(1, 1, 4), ear, edge * w * 0.34, h * 0.99, l * 0.24, w * 0.19, h * 0.46, w * 0.1);
      e.rotation.set(0.22, 0, -edge * 0.3);
      add(new T.ConeGeometry(1, 1, 4), shell, edge * w * 0.34, h * 0.95, l * 0.258, w * 0.09, h * 0.26, w * 0.09).rotation.set(0.22, 0, -edge * 0.3);
    }
    const cone = new T.ConeGeometry(1, 1, 16, 1, true);
    for (const end of [-0.24, 0.24]) {
      add(disc, shell, 0, -h * 0.05, l * end, w * 0.24, h * 0.14, w * 0.24);
      add(ring, light, 0, -h * 0.12, l * end, w * 0.24, w * 0.24, h * 0.3).rotation.x = Math.PI / 2;
      for (const [material, wide, long] of [[fire, 0.25, 0.9], [core, 0.12, 0.55]]) {
        const flame = add(cone, material, 0, -h * 0.12 - h * long / 2, l * end, w * wide, h * long, w * wide);
        flame.rotation.x = Math.PI; flame.name = 'shoe-flame';
      }
    }
    model.add(shoe);
    shoe.scale.setScalar(1 / model.getWorldScale(new T.Vector3()).x);
    shoe.position.copy(model.worldToLocal(shoe.position.clone()));
    shoe.quaternion.premultiply(model.getWorldQuaternion(new T.Quaternion()).invert());
    model.updateMatrixWorld(true);
    B[name + 'Foot'].attach(shoe);
  }
}

// The astronaut kit was simplified so far that her forehead star became a lumpy shard.
// The complete star of the canonical mascot (large point, centre light, the small
// sparkles above and below) takes its place, pressed onto this head and carried by it.
export function fixForeheadStar(T, model, B, mascot) {
  model.updateMatrixWorld(true);
  let old = null, original = null;
  const skin = [];
  model.traverse((mesh) => {
    if (!mesh.isSkinnedMesh) return;
    if (/ForeheadStar/i.test(mesh.material.name)) old = mesh;
    else if (/^tripo_mesh/.test(mesh.name)) skin.push(mesh);
  });
  mascot?.traverse((mesh) => { if (mesh.isSkinnedMesh && /ForeheadStar/i.test(mesh.material.name)) original = mesh; });
  if (!old || !original) return null;
  old.skeleton.update();
  const at = (bone) => B[bone].getWorldPosition(new T.Vector3());
  const front = at('LeftToeBase').sub(at('LeftFoot')).setY(0).normalize();
  const trace = surfaceCaster(T, skin);
  // both rigs share the head bone, so a point relative to it lands on the same spot
  const head = original.skeleton.bones.findIndex((bone) => /Head$/.test(bone.name));
  const local = original.skeleton.boneInverses[head].clone().multiply(original.bindMatrix);
  const source = original.geometry.attributes.position;
  const points = Array.from({ length: source.count }, (_, i) => {
    const point = new T.Vector3().fromBufferAttribute(source, i).applyMatrix4(local).applyMatrix4(B.Head.matrixWorld);
    const hit = trace(point.clone().addScaledVector(front, 2), front.clone().negate());
    return (hit?.point ?? point).addScaledVector(front, 0.006);
  });
  const geometry = new T.BufferGeometry().setFromPoints(points);
  geometry.setAttribute('uv', original.geometry.attributes.uv.clone());
  geometry.setIndex(original.geometry.index?.clone() ?? null);
  geometry.computeVertexNormals();
  const material = original.material.clone();
  material.side = T.DoubleSide;
  const star = new T.Mesh(geometry, material);
  star.name = 'forehead-star';
  star.frustumCulled = false;
  old.visible = false;
  model.attach(star); // the points are in world space; attach keeps them there
  B.Head.attach(star);
  return star;
}
