// Her two other forms: the tall one who walks on two feet and the fox who walks on four.
// Both face +Z with their feet at the origin, so a scene only has to place and turn them.
// Neither depends on the lights of the scene it visits.
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import animeData from '../assets/sophia-anime.glb';
import kitsuneData from '../assets/sophia-kitsune.glb';
import {bytes} from './bytes.mjs';

export async function buildSophias(T) {
  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  const parse = async (data) => { const buffer = await bytes(data); return new Promise((ok, no) => loader.parse(buffer, '', ok, no)); };
  const [a, k] = await Promise.all([parse(animeData), parse(kitsuneData)]);
  // one light in her own pocket: a painted sphere that shades whatever uses it
  const ball = document.createElement('canvas'); ball.width = ball.height = 128;
  const c = ball.getContext('2d'), g = c.createRadialGradient(48, 40, 6, 64, 64, 66);
  g.addColorStop(0, '#fffdf6'); g.addColorStop(0.5, '#e4e0ea'); g.addColorStop(1, '#8b93c4');
  c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  const matcap = new T.CanvasTexture(ball); matcap.colorSpace = T.SRGBColorSpace;

  // glow: 0 as painted, 1 a figure of blue light (used while one form becomes the other)
  function lightable(material, glow, emissive) {
    material.onBeforeCompile = (shader) => {
      shader.uniforms.glow = glow;
      let head = 'uniform float glow;\n', tail = '\n gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(.46,.92,1.), glow);';
      if (emissive) {
        shader.uniforms.shine = {value: emissive.map}; shader.uniforms.power = {value: emissive.power};
        head += 'uniform sampler2D shine; uniform float power;\n';
        tail = '\n gl_FragColor.rgb += texture2D(shine, vMapUv).rgb * power;' + tail;
      }
      shader.fragmentShader = head + shader.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>' + tail);
    };
    material.customProgramCacheKey = () => 'sophia-form' + (emissive ? '-shine' : '');
    return material;
  }

  // ---------- two feet ----------
  function buildAnime(gltf) {
    const root = new T.Group(), model = gltf.scene, glow = {value: 0}, B = {}, rest = new Map();
    model.traverse((o) => {
      if (o.isMesh) { o.frustumCulled = false; for (const m of [].concat(o.material)) { lightable(m, glow); m.fog = false; } }
      if (o.isBone) { B[o.name.replace(/^mixamorig:?/, '')] = o; rest.set(o, o.quaternion.clone()); }
    });
    root.add(model); root.updateMatrixWorld(true);
    const wp = (o) => o.getWorldPosition(new T.Vector3()), wq = (o) => o.getWorldQuaternion(new T.Quaternion());
    const hipsRest = wp(B.Hips).clone();
    function turn(bone, q) { const p = wq(bone.parent); bone.quaternion.premultiply(p.clone().invert().multiply(q).multiply(p)); bone.updateMatrixWorld(true); }
    // directions and points are given in her own frame: x to her left, y up, z ahead
    const out = (v) => v.clone().applyQuaternion(root.quaternion).normalize();
    const point = (x, y, z) => root.localToWorld(new T.Vector3(x, y, z));
    const spin = (name, x, y, z, angle) => angle && turn(B[name], new T.Quaternion().setFromAxisAngle(out(new T.Vector3(x, y, z)), angle));
    // turn one bone until its child lies along a direction: one step, so sleeves never twist
    function aim(name, child, dir, weight = 1) {
      const bone = B[name], now = wp(B[child]).sub(wp(bone)).normalize(), q = new T.Quaternion().setFromUnitVectors(now, dir.clone().normalize());
      if (weight < 1) q.slerp(new T.Quaternion(), 1 - weight);
      turn(bone, q);
    }
    const lengths = {};
    for (const s of ['Left', 'Right']) lengths[s] = [wp(B[s + 'Arm']).distanceTo(wp(B[s + 'ForeArm'])), wp(B[s + 'ForeArm']).distanceTo(wp(B[s + 'Hand']))];
    // put a wrist on a point of the world, the elbow falling towards `pole`
    function hand(side, target, pole, weight = 1) {
      const [u, f] = lengths[side], scale = root.scale.x, shoulder = wp(B[side + 'Arm']), to = target.clone().sub(shoulder);
      const d = Math.min(Math.max(to.length(), Math.abs(u - f) * scale + 0.001), (u + f) * scale * 0.999); to.normalize();
      const cos = (u * u * scale * scale + d * d - f * f * scale * scale) / (2 * u * scale * d);
      const bend = out(pole).addScaledVector(to, -out(pole).dot(to)).normalize();
      const elbow = shoulder.clone().addScaledVector(to, u * scale * cos).addScaledVector(bend, u * scale * Math.sqrt(Math.max(0, 1 - cos * cos)));
      aim(side + 'Arm', side + 'ForeArm', elbow.clone().sub(shoulder), weight);
      aim(side + 'ForeArm', side + 'Hand', target.clone().sub(wp(B[side + 'ForeArm'])), weight);
    }
    function reset() { rest.forEach((q, b) => b.quaternion.copy(q)); B.Hips.position.copy(B.Hips.userData.home ??= B.Hips.position.clone()); root.updateMatrixWorld(true); }
    // arms at her sides, ready to swing
    function arms(swing = 0, still = 1) {
      for (const [side, sx] of [['Left', 1], ['Right', -1]]) {
        aim(side + 'Arm', side + 'ForeArm', out(new T.Vector3(sx * 0.2, -1, -Math.sin(swing) * sx * 0.3 * (1 - still))));
        aim(side + 'ForeArm', side + 'Hand', out(new T.Vector3(sx * 0.14, -1, 0.14 - Math.sin(swing) * sx * 0.34 * (1 - still))));
      }
    }
    // a slow, upright walk; phase advances by one turn every two steps
    function walk(phase, amount = 1) {
      reset();
      for (const [side, sx] of [['Left', 1], ['Right', -1]]) {
        const p = phase + (sx > 0 ? 0 : Math.PI), fore = Math.sin(p), lift = Math.max(0, Math.cos(p));
        spin(side + 'UpLeg', 1, 0, 0, -fore * 0.36 * amount);
        spin(side + 'Leg', 1, 0, 0, lift * 0.72 * amount);
        spin(side + 'Foot', 1, 0, 0, (-lift * 0.25 + Math.max(0, -fore) * 0.18) * amount);
      }
      spin('Spine', 0, 1, 0, Math.sin(phase) * 0.05 * amount); spin('Head', 0, 1, 0, -Math.sin(phase) * 0.05 * amount);
      arms(phase, 1 - amount);
    }
    // move the hips straight up or down, whichever way the file's own axes point
    const lift = (dy) => { const holder = B.Hips.parent, up = new T.Vector3(0, dy * root.scale.x, 0).applyQuaternion(wq(holder).invert()).divide(holder.getWorldScale(new T.Vector3())); B.Hips.position.copy(B.Hips.userData.home ??= B.Hips.position.clone()).add(up); root.updateMatrixWorld(true); };
    // seated, hips at seat height
    function sit(seat) {
      reset(); lift(seat + 0.045 - hipsRest.y);
      for (const [side, sx] of [['Left', 1], ['Right', -1]]) {
        spin(side + 'UpLeg', 1, 0, 0, -1.48); spin(side + 'UpLeg', 0, 1, 0, sx * 0.07);
        spin(side + 'Leg', 1, 0, 0, 1.36); spin(side + 'Foot', 1, 0, 0, 0.1);
      }
    }
    return {root, B, glow, reset, walk, sit, arms, spin, aim, hand, point, out, wp, lift};
  }

  // ---------- four feet ----------
  function buildKitsune(gltf) {
    const root = new T.Group(), model = gltf.scene, glow = {value: 0};
    const swap = new Map();
    model.traverse((o) => {
      if (!o.isMesh) return;
      o.frustumCulled = false;
      const m = o.material;
      if (!swap.has(m)) {
        const shine = m.emissiveMap && m.emissiveMap.channel === 0 && m.map ? {map: m.emissiveMap, power: Math.min(1.1, (m.emissiveIntensity ?? 1) * 0.45)} : null;
        const n = new T.MeshMatcapMaterial({matcap, map: m.map ?? null, color: m.map ? 0xffffff : m.color, transparent: m.transparent, opacity: m.opacity, alphaTest: m.alphaTest, side: m.side, fog: false});
        if (!m.map && m.emissive && m.emissive.getHex()) n.color.lerp(m.emissive, 0.6);
        swap.set(m, lightable(n, glow, shine));
      }
      o.material = swap.get(m);
    });
    model.position.x = 0.14; // the file stands a little off its own centre
    root.add(model);
    const mixer = new T.AnimationMixer(model), clip = (name) => mixer.clipAction(gltf.animations.find((x) => x.name.includes(name)));
    const walkAction = clip('Walk'), idleAction = clip('Idle');
    walkAction.play(); idleAction.play();
    // time in seconds of each clip; `walking` blends from standing to walking
    function pose(time, walking = 1) {
      walkAction.setEffectiveWeight(walking); idleAction.setEffectiveWeight(1 - walking);
      walkAction.time = time % walkAction.getClip().duration; idleAction.time = time % idleAction.getClip().duration;
      mixer.update(0);
    }
    pose(0, 0);
    return {root, glow, pose, period: walkAction.getClip().duration};
  }

  return {anime: buildAnime(a), kitsune: buildKitsune(k)};
}
