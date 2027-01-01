// The climb after liftoff: the layers of the atmosphere, a slow orbit, then the dark
// departure with a distant sun and only the ship's own lights.
export const FLY = 13, CABIN = 19, ORBIT = 41, LEAVE = 55, SATURN_AT = 66, DOT = 83, GATE = 91, WRITE = 161, DONE = 171;

// Angle of the nose away from straight up: a gravity turn, ending in horizontal flight.
export function pitchAt(u) {
  const keys = [[14.2, 0], [CABIN, 0.66], [ORBIT, 1.12], [ORBIT + 6, Math.PI / 2]];
  if (u <= keys[0][0]) return 0;
  for (let i = 1; i < keys.length; i++) {
    const [a, p] = keys[i - 1], [b, q] = keys[i];
    if (u <= b) { const k = (u - a) / (b - a); return p + (q - p) * k * k * (3 - 2 * k); }
  }
  return Math.PI / 2;
}

export function buildAscent(T, { space, earth, earthUniforms, nightStars, hemi, rim, rocket, height }) {
  const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const glow = (inner, size = 128) => {
    const c = document.createElement("canvas"); c.width = c.height = size;
    const g = c.getContext("2d"), m = size / 2, f = g.createRadialGradient(m, m, 0, m, m, m);
    f.addColorStop(0, inner); f.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = f; g.fillRect(0, 0, size, size);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  };
  const sprite = (map, more) => new T.Sprite(new T.SpriteMaterial({ map, transparent: true, depthWrite: false, ...more }));
  const extras = new T.Group(); space.add(extras);

  // troposphere: clouds rushing down past the hull
  const puff = glow("rgba(255,255,255,0.85)");
  const clouds = Array.from({ length: 26 }, (_, i) => {
    const s = sprite(puff, { opacity: 0.6 }); extras.add(s);
    s.userData = { x: ((i * 37) % 23) - 11, y: ((i * 53) % 17) - 8, z: -((i * 29) % 9) + 1, w: 2.5 + (i % 5) * 0.8 };
    s.scale.set(s.userData.w * 1.9, s.userData.w * 0.75, 1); return s;
  });
  // the distant sun
  const sun = sprite(glow("rgba(255,244,214,1)"), { blending: T.AdditiveBlending }); extras.add(sun);
  const core = new T.Mesh(new T.CircleGeometry(0.09, 24), new T.MeshBasicMaterial({ color: 0xfff7e0 })); extras.add(core);
  // ship lights: warm portholes, cold engine
  const lamp = new T.PointLight(0xffd28a, 0, 7, 1.4), burn = new T.PointLight(0x9a7bff, 0, 9, 1.4);
  lamp.position.set(0, height * 0.6, 1.2); burn.position.set(0, -0.4, 0.4); rocket.add(lamp, burn);
  const beacons = [[-0.55, 0.45, 0xff5a5a], [0.55, 0.45, 0x6cff9d]].map(([x, y, color]) => {
    const s = sprite(glow("rgba(255,255,255,1)", 64), { color, blending: T.AdditiveBlending });
    s.position.set(x, height * y, 0.7); s.scale.setScalar(0.35); rocket.add(s); return s;
  });
  // a stepped rainbow trail, in her prismatic colours
  const trail = new T.Group(); rocket.add(trail);
  const bands = [0xff4d6d, 0xff9a3d, 0xffe45c, 0x5ee07a, 0x49b6ff, 0xa06bff];
  const tile = new T.PlaneGeometry(1, 1), STEPS = 16;
  const tiles = bands.flatMap((color, b) => {
    const material = new T.MeshBasicMaterial({ color, transparent: true, depthWrite: false, side: T.DoubleSide });
    return Array.from({ length: STEPS }, (_, k) => { const m = new T.Mesh(tile, material.clone()); trail.add(m); return { m, b, k }; });
  });
  // the Pale Blue Dot: bands of scattered sunlight and, inside one, a single point
  const beams = new T.Group(); extras.add(beams); beams.rotation.z = -0.32;
  for (const [x, width, color, strength] of [[-3.2, 1.5, 0x6b3b63, 0.3], [0.45, 1.9, 0x9a6a3c, 0.42], [2.7, 0.9, 0x3d6a55, 0.24]]) {
    const beam = new T.Mesh(new T.PlaneGeometry(width, 40), new T.ShaderMaterial({
      uniforms: { tint: { value: new T.Color(color) }, strength: { value: strength } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      vertexShader: "varying vec2 u; void main(){u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: "uniform vec3 tint; uniform float strength; varying vec2 u; void main(){float e=sin(3.1416*u.x); gl_FragColor=vec4(tint, e*e*strength);}",
    }));
    beam.position.x = x; beam.renderOrder = 1; beams.add(beam);
  }
  const dot = sprite(glow("rgba(190,222,255,1)", 64), { blending: T.AdditiveBlending }); extras.add(dot);
  dot.position.set(0.45 * Math.cos(0.32), -0.45 * Math.sin(0.32), 0.1); dot.scale.setScalar(0.11); dot.renderOrder = 2;
  // the trail is laid along where she has been, so the turn can be read in it
  function rainbow(on, u, reduced, length = 1, heading = null) {
    trail.visible = on; if (!on) return;
    const w = 0.15, step = 0.34 * length;
    trail.rotation.z = -rocket.rotation.z;
    let x = 0, y = 0;
    const path = Array.from({ length: STEPS }, (_, k) => {
      const angle = heading ? heading(u - k * 0.42) : rocket.rotation.z, reach = k ? step : 0.35 + step / 2;
      x += Math.sin(angle) * reach; y -= Math.cos(angle) * reach;
      return { x, y, angle };
    });
    for (const { m, b, k } of tiles) {
      const beat = reduced ? k % 2 : (k + Math.floor(u * 9)) % 2, at = path[k];
      const across = (b - 2.5) * w + (beat ? 0.11 : -0.11) * Math.min(1, k / 2);
      m.position.set(at.x + Math.cos(at.angle) * across, at.y + Math.sin(at.angle) * across, -0.05);
      m.rotation.z = at.angle;
      m.scale.set(w * 1.04, step * 1.12, 1); m.material.opacity = 0.95 * (1 - k / STEPS);
    }
  }

  const sky = [[FLY, 0x5f97d6], [15.5, 0x2b5aa8], [17.5, 0x10204f], [CABIN, 0x060a22], [ORBIT, 0x02030a]].map(([t, c]) => [t, new T.Color(c)]);
  const skyAt = (u) => {
    let i = 1; while (i < sky.length - 1 && u > sky[i][0]) i++;
    const [a, c] = sky[i - 1], [b, d] = sky[i];
    return space.background.copy(c).lerp(d, clamp((u - a) / (b - a)));
  };
  const LAYERS = [[FLY, 23, 0, 12], [23, 28, 12, 50], [28, 33, 50, 85], [33, ORBIT, 85, 600], [ORBIT, ORBIT + 6, 600, 2000]];
  const altitude = (u) => {
    const i = LAYERS.findIndex(([a, b]) => u >= a && u < b); if (i < 0) return null;
    const [a, b, low, high] = LAYERS[i];
    return { layer: i, km: low + (high - low) * clamp((u - a) / (b - a)) };
  };

  function update(u, camera, reduced, padLift, linger = 0) { // linger: time the viewer chose to stay by the planet
    const climbing = u >= FLY && u < ORBIT, orbiting = u >= ORBIT && u < LEAVE, leaving = u >= LEAVE && u < SATURN_AT, far = u >= SATURN_AT && u < DOT, looking = u >= DOT;
    const dark = ease(LEAVE, LEAVE + 6, u);
    const night = u < FLY; // on the pad the ship lights itself
    hemi.intensity = (night ? 0.32 : 0.6) - 0.56 * dark; rim.intensity = (night ? 0.9 : 1.7) - 1.4 * dark;
    if (u < FLY) space.background.setHex(0x02030a); else skyAt(u);
    if (leaving || far || looking) space.background.setHex(0x010105);
    nightStars.visible = (u < FLY || u > 17) && !looking;
    earth.visible = climbing || orbiting || leaving;
    for (const c of clouds) {
      c.visible = climbing && u < CABIN;
      const d = c.userData, run = reduced ? 0 : (u - FLY) * 7, at = pitchAt(u);
      const wrap = (v, size) => ((v % size) + size * 1.5) % size - size / 2;
      c.position.set(wrap(d.x - run * Math.sin(at), 24), wrap(d.y - run * Math.cos(at), 18), d.z); c.material.opacity = 0.55 * ease(FLY, FLY + 0.8, u) * (1 - ease(17, CABIN, u));
    }
    rocket.rotation.set(0, 0, 0);
    if (earthUniforms.tip) earthUniforms.tip.value = climbing ? 1.83 : 0.2; // the ground under the climb, then the whole face
    const roll = reduced ? 0 : 0.028 * Math.max(0, Math.min(u, LEAVE) - 14.2); // the ground sliding by underneath
    earth.rotation.z = climbing ? roll : 0; // the whole planet is seen the right way up
    if (u < FLY) { rainbow(padLift > 0.15, u, reduced, clamp(padLift / 4, 0.25, 1)); }
    if (climbing) { // liftoff and the first half of the turn, seen from one steady place
      const v = ease(FLY, CABIN, u), R = 60 - 22 * v;
      earth.scale.setScalar(R); earth.position.set(0, -R - 2.6 - 0.5 * v, -3 - 3 * v); earthUniforms.turn.value = u * 0.012;
      camera.position.set(0, 0.5, 10); camera.lookAt(0, 0.1, 0);
      const shake = reduced ? 0 : Math.sin(u * 47) * 0.012 * (1 - ease(FLY, CABIN, u));
      let x = -0.75, y = -1.75; // the path already flown, added up along the changing heading
      for (let t = FLY; t < Math.min(u, CABIN); t += 0.1) { x += Math.sin(pitchAt(t)) * 0.042; y += Math.cos(pitchAt(t)) * 0.042; }
      rocket.scale.setScalar(0.5 - 0.1 * v); rocket.position.set(x + shake, y, 0); rocket.rotation.z = -pitchAt(u);
      rainbow(true, u, reduced, 1, (t) => -pitchAt(t));
    } else if (orbiting) { // the turn completes: level with the ground, moving along it
      const v = (u - ORBIT) / (LEAVE - ORBIT), around = (t) => Math.PI / 2 + 0.52 - 0.92 * clamp((t - ORBIT) / (LEAVE - ORBIT), -1, 1);
      const heading = (t) => -Math.PI / 2 + (around(t) - Math.PI / 2) + (Math.PI / 2 - pitchAt(t));
      earth.scale.setScalar(3.4); earth.position.set(0, -0.7, 0); earthUniforms.turn.value = 0.4 + (reduced ? 0 : (u - ORBIT + linger) * 0.035);
      const a = around(u);
      rocket.scale.setScalar(0.24); rocket.position.set(Math.cos(a) * 4.25, -0.7 + Math.sin(a) * 4.25 * 0.92, 1.2); rocket.rotation.z = heading(u);
      camera.position.set(0, 0.9 - 0.5 * v, 15.5 - 2 * ease(0, 1, v)); camera.lookAt(0, -0.2, 0);
      rainbow(true, u + linger, reduced, 1, (t) => heading(t - linger));
    } else if (leaving) { // the planet falls behind, into the dark
      const v = ease(LEAVE, SATURN_AT, u);
      earth.scale.setScalar(3.4 - 2.9 * v); earth.position.set(-5.5 * v, -0.7 - 1.6 * v, -26 * v); earthUniforms.turn.value = 1.17 + (u - LEAVE) * 0.02;
      camera.position.set(0, 0.4, 13.5 - 2.5 * v); camera.lookAt(0, -0.2 + 0.2 * v, 0);
      const off = ease(LEAVE, LEAVE + 4, u), from = V(Math.cos(Math.PI / 2 - 0.4) * 4.25, -0.7 + Math.sin(Math.PI / 2 - 0.4) * 4.25 * 0.92, 1.2);
      rocket.scale.setScalar(0.24 + 0.22 * v); rocket.position.copy(from).lerp(V(1.4, -0.7, 2), off); rocket.rotation.z = -Math.PI / 2 - 0.4 + 0.8 * off;
      rainbow(true, u, reduced);
    } else if (far) {
      const v = clamp((u - SATURN_AT) / (DOT - SATURN_AT));
      camera.position.set(0, 0, 11); camera.lookAt(0, 0, 0);
      rocket.scale.setScalar(0.34 - 0.14 * v); rocket.position.set(-2.4 + 2.7 * v, -1.7 + 0.9 * v, 0); rocket.rotation.z = -1.05;
      rainbow(true, u, reduced, 0.7);
    } else if (looking) { // turning round, from very far away
      camera.position.set(0, 0, 11); camera.lookAt(0, 0, 0);
      rocket.position.set(0, -60, 0); rainbow(false);
    }
    beams.visible = dot.visible = looking && u < WRITE;
    sun.visible = core.visible = u >= LEAVE - 6 && !looking;
    const show = ease(LEAVE - 6, LEAVE + 2, u);
    sun.position.set(-7.5, 3.6, -14); core.position.copy(sun.position); sun.scale.setScalar(2.6 * show); core.scale.setScalar(show);
    lamp.intensity = 5 * dark; burn.intensity = u > 8.4 ? 1.2 + 4 * dark : 0;
    for (const b of beacons) { b.visible = u >= LEAVE && !looking && (reduced || Math.floor(u * 2) % 3 !== 0); }
  }
  function off() { trail.visible = false; lamp.intensity = burn.intensity = 0; beacons.forEach((b) => (b.visible = false)); }
  off();
  return { update, altitude, off };
}
