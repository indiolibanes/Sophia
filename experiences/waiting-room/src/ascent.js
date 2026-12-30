// The climb after liftoff: the layers of the atmosphere, a slow orbit, then the dark
// departure with a distant sun and only the ship's own lights.
export const FLY = 13, ORBIT = 33, LEAVE = 55, SATURN_AT = 66, DOT = 79, WRITE = 90, DONE = 100;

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
  // mesosphere: meteors burning up
  const streak = new T.MeshBasicMaterial({ color: 0xfff1cf, transparent: true, blending: T.AdditiveBlending, depthWrite: false });
  const meteors = Array.from({ length: 5 }, () => { const m = new T.Mesh(new T.PlaneGeometry(1.6, 0.025), streak); m.rotation.z = -0.7; extras.add(m); return m; });
  // thermosphere: aurora curtains above the limb
  const auroraUniforms = { time: { value: 0 }, strength: { value: 0 } };
  const aurora = new T.Mesh(new T.PlaneGeometry(34, 7, 80, 1), new T.ShaderMaterial({
    uniforms: auroraUniforms, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `uniform float time; varying vec2 u; void main(){u=uv; vec3 p=position; p.y+=sin(p.x*.35+time*.5)*.9; p.z+=sin(p.x*.8-time*.7)*.6; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader: `uniform float time; uniform float strength; varying vec2 u; void main(){
      float rays=.55+.45*sin(u.x*140.+sin(u.x*23.+time)*5.); float body=smoothstep(0.,.18,u.y)*pow(1.-u.y,2.);
      vec3 c=mix(vec3(.1,1.,.55),vec3(.55,.2,.9),u.y); gl_FragColor=vec4(c,body*rays*strength*sin(3.1416*u.x));}`,
  }));
  aurora.position.set(0, -0.6, -9); extras.add(aurora);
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
  function rainbow(on, u, reduced, length = 1) {
    trail.visible = on; if (!on) return;
    const w = 0.15, step = 0.34 * length;
    for (const { m, b, k } of tiles) {
      const beat = reduced ? k % 2 : (k + Math.floor(u * 9)) % 2;
      m.position.set((b - 2.5) * w + (beat ? 0.11 : -0.11) * Math.min(1, k / 2), -0.35 - (k + 0.5) * step, -0.05);
      m.scale.set(w * 1.04, step * 1.04, 1); m.material.opacity = 0.95 * (1 - k / STEPS);
    }
  }

  const sky = [[FLY, 0x5f97d6], [17, 0x2b5aa8], [21, 0x10204f], [25, 0x060a22], [29, 0x02030a]].map(([t, c]) => [t, new T.Color(c)]);
  const skyAt = (u) => {
    let i = 1; while (i < sky.length - 1 && u > sky[i][0]) i++;
    const [a, c] = sky[i - 1], [b, d] = sky[i];
    return space.background.copy(c).lerp(d, clamp((u - a) / (b - a)));
  };
  const LAYERS = [[FLY, 17, 0, 12], [17, 21, 12, 50], [21, 25, 50, 85], [25, 29, 85, 600], [29, ORBIT, 600, 2000]];
  const altitude = (u) => {
    const i = LAYERS.findIndex(([a, b]) => u >= a && u < b); if (i < 0) return null;
    const [a, b, low, high] = LAYERS[i];
    return { layer: i, km: Math.round(low + (high - low) * clamp((u - a) / (b - a))) };
  };

  function update(u, camera, reduced, padLift) {
    const climbing = u >= FLY && u < ORBIT, orbiting = u >= ORBIT && u < LEAVE, leaving = u >= LEAVE && u < SATURN_AT, far = u >= SATURN_AT && u < DOT, looking = u >= DOT;
    const dark = ease(LEAVE, LEAVE + 6, u);
    hemi.intensity = 0.9 - 0.86 * dark; rim.intensity = 2.2 - 1.9 * dark;
    if (u < FLY) space.background.setHex(0x02030a); else skyAt(u);
    if (leaving || far || looking) space.background.setHex(0x010105);
    nightStars.visible = (u < FLY || u > 24) && !looking;
    earth.visible = climbing || orbiting || leaving;
    for (const c of clouds) {
      c.visible = climbing && u < 19;
      const d = c.userData, y = ((d.y - (reduced ? 0 : (u - FLY) * 9) + 800) % 18) - 9;
      c.position.set(d.x, y, d.z); c.material.opacity = 0.55 * ease(FLY, FLY + 0.8, u) * (1 - ease(16.5, 19, u));
    }
    meteors.forEach((m, i) => {
      const p = ((u * 0.9 + i * 0.37) % 1.3) / 0.5;
      m.visible = !reduced && u > 21 && u < 25.5 && p < 1;
      m.position.set(-6 + i * 2.8 + p * 2.2, 4.5 - (i % 3) - p * 1.9, -5);
    });
    aurora.visible = u > 24.5 && u < ORBIT;
    auroraUniforms.time.value = reduced ? 0 : u; auroraUniforms.strength.value = 0.85 * ease(24.5, 27, u) * (1 - ease(30, ORBIT, u));
    rocket.rotation.set(0, 0, 0);
    if (u < FLY) { rainbow(padLift > 0.15, u, reduced, clamp(padLift / 4, 0.25, 1)); }
    if (climbing) { // a huge curved ground that rounds into a planet as she rises
      const v = ease(FLY, ORBIT, u), R = 60 - 52 * v;
      earth.scale.setScalar(R); earth.position.set(0, -R - 2.6 - 0.8 * v, -3 - 6 * v); earthUniforms.turn.value = u * 0.012;
      camera.position.set(1.4 * Math.sin(v * 2), 0.5, 10 + 2 * v); camera.lookAt(0, 0.1, 0);
      const shake = reduced ? 0 : Math.sin(u * 47) * 0.012 * (1 - ease(FLY, 24, u));
      rocket.scale.setScalar(0.5 - 0.16 * v); rocket.position.set(-0.3 + shake, -1.5 + 0.9 * v, 0); rocket.rotation.z = -0.22 * v;
      rainbow(true, u, reduced);
    } else if (orbiting) { // one slow arc around the whole planet, into sunrise
      const v = (u - ORBIT) / (LEAVE - ORBIT), a = 2.55 - 2.3 * v;
      earth.scale.setScalar(3.4); earth.position.set(0, -0.7, 0); earthUniforms.turn.value = 0.4 + (reduced ? 0 : (u - ORBIT) * 0.035);
      const R = 4.7, at = V(Math.cos(a) * R, -0.7 + Math.sin(a) * R * 0.82, Math.sin(a) * 1.6 + 1.2);
      rocket.scale.setScalar(0.24); rocket.rotation.z = a - Math.PI + 0.02; rocket.position.copy(at);
      camera.position.set(-1.8 + 3.6 * v, 0.9 - 0.5 * v, 15.5 - 2 * ease(0, 1, v)); camera.lookAt(0, -0.2, 0);
      rainbow(true, u, reduced);
    } else if (leaving) { // the planet falls behind, into the dark
      const v = ease(LEAVE, SATURN_AT, u);
      earth.scale.setScalar(3.4 - 2.9 * v); earth.position.set(-5.5 * v, -0.7 - 1.6 * v, -26 * v); earthUniforms.turn.value = 1.17 + (u - LEAVE) * 0.02;
      camera.position.set(1.8 - 1.8 * v, 0.4, 13.5 - 2.5 * v); camera.lookAt(0, -0.2 + 0.2 * v, 0);
      rocket.scale.setScalar(0.24 + 0.22 * v); rocket.position.set(1.1 + 0.3 * v - 3 * (1 - v) * 0.4, -1.4 + 0.7 * v, 2); rocket.rotation.z = -1.15;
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
