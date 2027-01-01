// The road to the wormhole. The dot lets go of her and space turns into a river of
// colour: a folding kaleidoscope, gates of light rushing past, ribbons that braid
// round her, and at the far end one bright point that will open. Nothing strobes:
// the colours turn slowly and only the travelling is fast.
export const RIDE = 13; // seconds

const TAU = Math.PI * 2;
const clamp = (x) => Math.max(0, Math.min(1, x));
const span = (t, a, b) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };

export function buildRide(T, {halo}) {
  const group = new T.Group();
  const uniforms = {time: {value: 0}, travel: {value: 0}, open: {value: 0}, folds: {value: 6}, arrive: {value: 0}, press: {value: 0}, sway: {value: new T.Vector2()}};
  const sky = new T.Mesh(new T.SphereGeometry(18, 64, 48), new T.ShaderMaterial({side: T.BackSide, depthWrite: false, depthTest: false, uniforms,
    vertexShader: 'varying vec3 dir; void main(){ dir=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float time, travel, open, folds, arrive, press; uniform vec2 sway; varying vec3 dir;
      vec3 hue(float t){ return .5+.5*cos(6.2831853*(t+vec3(0.,.31,.64))); }
      void main(){
        vec3 d=normalize(dir); float ahead=max(-d.z,0.);
        vec2 p=d.xy/max(abs(d.z),.12);
        p-=sway*(1.-clamp(length(p),0.,1.));                 // the road bends
        // speed and pressure: shock rings run outward, the tube is squeezed and let go, the middle twists
        float far_=length(p);
        p*=1.+press*(.2*sin(far_*10.-time*9.)*exp(-far_*.7)-.3*sin(time*2.4)/(1.+far_*far_*3.));
        p*=vec2(1.+press*.24*sin(time*3.3), 1.-press*.24*sin(time*3.3));
        float raw=atan(p.y,p.x);
        float r=length(p)+1e-4, a=raw+time*.12+.35*sin(log(r)*2.+time*.5)+press*1.3*exp(-r*1.6)*sin(time*1.7);
        float wedge=6.2831853/folds; a=abs(mod(a,wedge)-wedge*.5);   // the kaleidoscope
        float z=.55/r+travel;                                // how far down the road
        vec2 q=vec2(z, a*3.+.35*sin(z*1.7+time*.4));
        q+=.28*vec2(sin(q.y*3.1+time*.7), cos(q.x*2.3-time*.6));     // melt it
        vec3 split=vec3(-1.,0.,1.)*press*1.15;                // the colours come apart
        vec3 band=pow(.5+.5*sin(q.x*5.5+sin(q.y*4.)*1.8+split),vec3(3.));
        float vein=pow(.5+.5*sin(q.y*13.+q.x*2.6),9.);
        float cell=pow(abs(sin(q.x*2.9)*sin(q.y*7.)),.35);
        vec3 col=hue(z*.085+a*.35+time*.025)*band*cell
                +hue(z*.05+.45-a*.2)*vein*.85
                +hue(r*.35-time*.04+.2)*.07;
        col*=smoothstep(.0,.16,r);                           // dark where it is still far
        col*=mix(1.,.45,smoothstep(1.4,4.5,r));              // and toward the edges of sight
        float lance=pow(.5+.5*sin(raw*90.+sin(raw*37.)*3.),24.)*pow(.5+.5*sin(log(r)*5.-time*13.+raw*23.),3.);
        col+=press*lance*smoothstep(.18,1.4,r)*vec3(.7,.86,1.)*1.1; // light drawn into needles
        float glow=exp(-r*r*(46.-34.*arrive))*ahead;
        col+=vec3(.86,.92,1.)*glow*(.5+1.1*arrive);
        col*=.9;
        col=mix(vec3(.004,.003,.012),col,open);
        gl_FragColor=vec4(col,1.); }`}));
  sky.frustumCulled = false; sky.renderOrder = -10; group.add(sky);

  // gates of light to fly through
  const colours = [0xff5fa2, 0xffb347, 0xf5f06a, 0x5dffb0, 0x52d6ff, 0x8f7bff, 0xe06bff];
  const LOOP = 14, SPACING = 3.4;
  const gates = Array.from({length: LOOP}, (_, i) => {
    const sides = [3, 6, 4, 64, 5, 8][i % 6];
    const material = new T.MeshBasicMaterial({color: colours[i % 7], transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false});
    const g = new T.Group();
    for (const [radius, tube, turn] of [[2.5, 0.022, 0], [2.85, 0.01, Math.PI / sides]]) {
      const ring = new T.Mesh(new T.TorusGeometry(radius, tube, 5, sides), material); ring.rotation.z = turn; g.add(ring);
    }
    group.add(g); return {g, material};
  });
  // ribbons that braid along the road
  const ribbons = Array.from({length: 7}, (_, k) => {
    const points = Array.from({length: 80}, (_, i) => { const u = i / 79, a = k / 7 * TAU + u * TAU * 1.6; return new T.Vector3(Math.cos(a) * (1.7 + Math.sin(u * 9 + k) * 0.35), Math.sin(a) * (1.35 + Math.cos(u * 7 + k) * 0.3), 4 - u * 44); });
    const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points), 220, 0.016, 5, false),
      new T.MeshBasicMaterial({color: colours[k], transparent: true, opacity: 0.75, depthWrite: false, blending: T.AdditiveBlending, fog: false}));
    group.add(m); return m;
  });
  // sparks streaming past
  const COUNT = 420; let seed = 91; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const sparks = Array.from({length: COUNT}, () => ({a: rnd() * TAU, r: 0.9 + rnd() * 3.4, z: rnd() * 40}));
  const lines = new T.BufferGeometry(), at = new Float32Array(COUNT * 6), tint = new Float32Array(COUNT * 6), c = new T.Color();
  sparks.forEach((s, i) => { c.setHex(colours[i % 7]).lerp(new T.Color(0xffffff), 0.35); tint.set([c.r, c.g, c.b, 0, 0, 0], i * 6); });
  lines.setAttribute('position', new T.BufferAttribute(at, 3)); lines.setAttribute('color', new T.BufferAttribute(tint, 3));
  const streaks = new T.LineSegments(lines, new T.LineBasicMaterial({vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false}));
  streaks.frustumCulled = false; group.add(streaks);
  // her wake
  const wake = Array.from({length: 22}, (_, i) => halo(colours[i % 7], 0.34 - i * 0.012, group));

  // where she is at s seconds along the road: wide, swooping loops toward the camera and away
  const path = (s, still) => {
    const come = span(s, 0, 2.4), leave = span(s, RIDE - 2.2, RIDE);
    return {
      x: (Math.sin(s * 0.95) * 1.15 + Math.sin(s * 2.1) * 0.2) * come * (1 - leave) * still,
      y: 0.55 + (Math.sin(s * 1.37 + 1) * 0.5 + 0.1) * come * (1 - leave) * still,
      z: -5 + come * 5.4 + Math.sin(s * 0.7) * 0.9 * still - leave * 6,
    };
  };

  function update(s, camera, reduced, look) {
    const still = reduced ? 0.2 : 1, travel = (s * 1.25 + s * s * 0.07) * (reduced ? 0.15 : 1);
    uniforms.time.value = s * (reduced ? 0.25 : 1);
    uniforms.travel.value = travel;
    uniforms.open.value = span(s, 0.15, 2.2);
    uniforms.folds.value = s < 4.5 ? 6 : s < 8.5 ? 8 : 12;
    uniforms.arrive.value = span(s, RIDE - 3, RIDE);
    uniforms.sway.value.set(Math.sin(s * 0.6) * 0.22 * still, Math.cos(s * 0.45) * 0.16 * still);
    const here = span(s, 0.8, 2.6) * (1 - span(s, RIDE - 1.4, RIDE - 0.2));
    const press = reduced ? 0 : span(s, 2, 4.5) * (1 - span(s, RIDE - 2.4, RIDE - 0.4)) * (0.72 + 0.28 * Math.sin(s * 2.9));
    uniforms.press.value = press;
    gates.forEach(({g, material}, i) => {
      const z = 6 - ((((i * SPACING - travel * 4) % (LOOP * SPACING)) + LOOP * SPACING) % (LOOP * SPACING));
      g.position.set(Math.sin(z * 0.09 + s * 0.6) * -z * 0.035 * still, 1.2 + Math.cos(z * 0.08 + s * 0.45) * -z * 0.028 * still, z);
      g.rotation.z = i * 0.37 + s * (i % 2 ? 0.5 : -0.35) * still;
      const squash = press * 0.34 * Math.sin(s * 3.4 + i * 1.7); g.scale.set(1 + squash, 1 - squash, 1);
      material.opacity = here * clamp((z + 38) / 14) * clamp((5.4 - z) / 3);
    });
    ribbons.forEach((m, k) => { m.rotation.z = s * (k % 2 ? 0.34 : -0.28) * still; m.position.y = 1.2; m.position.z = Math.sin(s * 0.9 + k) * 1.4 * still; m.material.opacity = 0.7 * here; });
    sparks.forEach((p, i) => {
      const z = 5 - (((p.z - travel * 7) % 40) + 40) % 40, x = Math.cos(p.a) * p.r, y = 1.2 + Math.sin(p.a) * p.r, long = (0.25 + s * 0.09) * (1 + press * 2.2) * (reduced ? 0.2 : 1);
      at.set([x, y, z, x, y, z - long], i * 6);
    });
    lines.attributes.position.needsUpdate = true; streaks.material.opacity = here;
    wake.forEach((w, i) => { const p = path(Math.max(0, s - (i + 1) * 0.055), still); w.position.set(p.x, p.y + 0.4, p.z - 0.25 - i * 0.03); w.material.opacity = 0.5 * here * (1 - i / 22); });

    const roll = (Math.sin(s * 0.5) * 0.22 + span(s, 8, 11.5) * TAU) * (reduced ? 0 : 1);
    camera.up.set(Math.sin(roll), Math.cos(roll), 0);
    const wide = Math.max(1, Math.min(1.35, 0.9 / camera.aspect)), away = 4.6 * wide;
    camera.position.set(Math.sin(look.yaw) * away, 1.25 - look.pitch * away * 0.4, Math.cos(look.yaw) * away);
    camera.position.x += Math.sin(s * 37) * 0.018 * press; camera.position.y += Math.sin(s * 43) * 0.018 * press; // the hull of nothing, shaking
    camera.lookAt(0, 1.15, 0);
    sky.position.copy(camera.position);
    const p = path(s, still);
    return {press, squeeze: press * Math.sin(s * 3.4), visible: s > 0.25 && s < RIDE - 0.35, x: p.x, y: p.y, z: p.z, sit: 0, clean: false, spread: 0.35 + 0.45 * Math.max(0, Math.sin(s * 1.9)),
      roll: (Math.sin(s * 0.95) * 0.6 + span(s, 5.5, 8) * TAU) * (reduced ? 0.2 : 1), flip: (span(s, 3, 4.6) + span(s, 8.6, 10.2)) * -TAU * (reduced ? 0 : 1)};
  }

  return {group, update};
}
