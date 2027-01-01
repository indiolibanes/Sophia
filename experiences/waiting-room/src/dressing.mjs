// The uniform goes on one part at a time. Every vertex of the suit carries a moment
// between 0 and 1: left arm, right arm, torso, legs, boots. One number then dresses
// her, with a bright seam running along the edge of the cloth as it arrives.
export const PARTS = {leftArm: [0, 0.2], rightArm: [0.2, 0.4], torso: [0.4, 0.66], legs: [0.66, 0.84], boots: [0.84, 1]};

const GOLD = 'vec3(1.0, 0.82, 0.45)';
const clamp = (x) => Math.max(0, Math.min(1, x));

function moments(T, mesh, joints, fixed) {
  const {position, skinIndex, skinWeight} = mesh.geometry.attributes;
  const when = new Float32Array(position.count), p = new T.Vector3();
  const names = mesh.skeleton.bones.map((b) => b.name.replace(/^mixamorig:?/, ''));
  const group = names.map((n) => /^Left(Arm|ForeArm|Hand)/.test(n) ? 'leftArm' : /^Right(Arm|ForeArm|Hand)/.test(n) ? 'rightArm'
    : /^(Left|Right)(UpLeg|Leg)$/.test(n) ? 'legs' : /^(Left|Right)(Foot|Toe)/.test(n) ? 'boots' : 'torso');
  const along = (part) => {
    if (part === 'leftArm' || part === 'rightArm') { // from the shoulder down to the fingers
      const [from, to] = joints[part], axis = to.clone().sub(from);
      return clamp(p.clone().sub(from).dot(axis) / axis.lengthSq() / 1.25);
    }
    const [top, bottom] = joints[part]; // from the top down
    return clamp((top - p.y) / (top - bottom));
  };
  const at = (part) => PARTS[part][0] + along(part) * (PARTS[part][1] - PARTS[part][0]);
  for (let i = 0; i < position.count; i++) {
    mesh.getVertexPosition(i, p).applyMatrix4(mesh.matrixWorld);
    if (fixed) { when[i] = at(fixed); continue; }
    let sum = 0, total = 0;
    for (let k = 0; k < 4; k++) {
      const w = skinWeight.getComponent(i, k);
      if (!w) continue;
      sum += w * w * at(group[skinIndex.getComponent(i, k)]); total += w * w; // the main bone decides
    }
    when[i] = total ? sum / total : 1;
  }
  mesh.geometry.setAttribute('dressWhen', new T.Float32BufferAttribute(when, 1));
}

function patch(material, dress, body) {
  const before = material.onBeforeCompile, own = material.clone();
  own.onBeforeCompile = (shader, renderer) => {
    before?.call(own, shader, renderer);
    shader.uniforms.uDress = dress;
    shader.vertexShader = 'attribute float dressWhen; varying float vWhen;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvWhen = dressWhen;');
    let code = 'uniform float uDress; varying float vWhen;\n' + shader.fragmentShader;
    if (body) code = code.replace('vPressureLayer);', 'vPressureLayer * step(vWhen, uDress));').replace('vGloveLayer);', 'vGloveLayer * step(vWhen, uDress));');
    else code = code.replace('void main() {', 'void main() {\nif (vWhen > uDress) discard;');
    const seam = `(1.0 - smoothstep(0.0, 0.022, abs(vWhen - uDress))) * step(0.001, uDress) * step(uDress, 0.999)${body ? ' * smoothstep(0.1, 0.4, vPressureLayer)' : ''}`;
    shader.fragmentShader = code.replace('#include <dithering_fragment>', `#include <dithering_fragment>\ngl_FragColor.rgb = mix(gl_FragColor.rgb, ${GOLD}, ${seam});`);
  };
  own.customProgramCacheKey = () => (body ? 'dress-body' : 'dress-piece');
  return own;
}

const isFur = (m) => m.material.name === 'tripo_mat_315c0594';
const isHer = (m) => /^tripo_mesh|Blush|Tears/.test(m.name);

export function prepareDressing(T, model, B) {
  model.updateMatrixWorld(true);
  const at = (bone) => B[bone].getWorldPosition(new T.Vector3());
  const hips = at('Hips').y, neck = at('Neck').y, ankle = Math.min(at('LeftFoot').y, at('RightFoot').y), toe = Math.min(at('LeftToeBase').y, at('RightToeBase').y);
  const joints = {
    leftArm: [at('LeftArm'), at('LeftHand')], rightArm: [at('RightArm'), at('RightHand')],
    torso: [neck + (neck - hips) * 0.1, hips - (neck - hips) * 0.25], legs: [hips, ankle], boots: [ankle + (hips - ankle) * 0.35, toe - (hips - ankle) * 0.1],
  };
  const dress = {value: 1}, loose = [], boots = [], flames = [], meshes = [];
  model.traverse((m) => { if (m.isMesh) meshes.push(m); });
  for (const mesh of meshes) {
    if (mesh.isSkinnedMesh && isFur(mesh)) { moments(T, mesh, joints); mesh.material = patch(mesh.material, dress, true); }
    else if (mesh.isSkinnedMesh && !isHer(mesh)) { moments(T, mesh, joints, /Boot|Ankle/.test(mesh.name) ? 'boots' : /Shin/.test(mesh.name) ? 'legs' : null); mesh.material = patch(mesh.material, dress, false); }
    else if (/^shoe/.test(mesh.name)) { boots.push(mesh); if (mesh.name === 'shoe-flame') flames.push([mesh, mesh.scale.y, mesh.position.y]); }
    else if (!mesh.isSkinnedMesh && mesh.name !== 'helmet-bubble') loose.push(mesh); // the collar
  }
  return {
    set(v) { dress.value = v; for (const m of loose) m.visible = v > PARTS.torso[0] + 0.2; for (const m of boots) m.visible = v > PARTS.boots[0] + 0.06; },
    // how hard the soles are pushing: 0 idles, 1 is full thrust
    thrust(t, power) { flames.forEach(([f, length, top], i) => { const k = 0.25 + power * 1.5 + Math.sin(t * 31 + i * 2) * 0.12 * (0.3 + power); f.scale.y = length * k; f.position.y = top - length * (k - 1) / 2; }); },
  };
}

// The same uniform with nobody in it, waiting on its stand: the fur, face and tail are left out.
export function emptySuit(T, clone, model) {
  const suit = clone(model), drop = [];
  suit.traverse((m) => {
    if (!m.isMesh) return;
    m.frustumCulled = false;
    if (m.name === 'helmet-bubble' || (isHer(m) && !(m.isSkinnedMesh && isFur(m)))) { drop.push(m); return; }
    if (!isFur(m)) return;
    const before = m.material.onBeforeCompile, own = m.material.clone();
    own.onBeforeCompile = (shader, renderer) => {
      before?.call(own, shader, renderer);
      shader.fragmentShader = shader.fragmentShader.replace('void main() {', 'void main() {\nif (vPressureLayer < 0.5) discard;');
    };
    own.customProgramCacheKey = () => 'empty-suit';
    own.side = T.DoubleSide;
    m.material = own;
  });
  drop.forEach((m) => m.removeFromParent());
  return suit;
}
