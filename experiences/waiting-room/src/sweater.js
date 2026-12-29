// Her Recreation Deck sweater: teal knit with a crescent, grown out of the
// mascot's own skin so it follows every pose. There is no separate model.
export function knitSweater(T, model, bones) {
  const dressed = {value: 0};
  model.traverse((mesh) => {
    if (!mesh.isSkinnedMesh) return;
    const material = [].concat(mesh.material).find((m) => m.name === 'tripo_mat_315c0594');
    if (!material) return;
    const {geometry, skeleton} = mesh;
    const {position, skinIndex, skinWeight} = geometry.attributes;
    const names = skeleton.bones.map((b) => b.name.replace(/^mixamorig:?/, ''));
    // joints are read off the skin itself: the weighted centre of each bone's vertices,
    // which stays right however the delivery model was quantized
    const joint = (name) => {
      const id = names.indexOf(name), at = new T.Vector3(), v = new T.Vector3();
      let total = 0;
      for (let n = 0; n < position.count; n++) for (let i = 0; i < 4; i++) {
        if (skinIndex.getComponent(n, i) !== id) continue;
        const w = skinWeight.getComponent(n, i) ** 4;
        at.addScaledVector(v.fromBufferAttribute(position, n), w); total += w;
      }
      return at.divideScalar(total || 1);
    };
    const hips = joint('Hips'), neck = joint('Neck'), chest = joint('Spine2');
    const up = neck.clone().sub(hips).normalize();
    const side = joint('LeftArm').sub(joint('RightArm')).normalize();
    const front = side.clone().cross(up).normalize();
    // her toes point forward; trust them over the handedness of the rig
    if (names.includes('LeftToeBase') && joint('LeftToeBase').sub(joint('LeftFoot')).dot(front) < 0) front.negate();
    const size = neck.distanceTo(hips);

    const cloth = new Float32Array(position.count), cuff = new Float32Array(position.count);
    for (let v = 0; v < position.count; v++) {
      for (let i = 0; i < 4; i++) {
        const name = names[skinIndex.getComponent(v, i)], w = skinWeight.getComponent(v, i);
        if (/^(Spine\d?|Hips|(Left|Right)(Shoulder|Arm|ForeArm))$/.test(name)) cloth[v] += w;
        if (/^(Left|Right)Hand/.test(name)) cuff[v] += w;
      }
    }
    geometry.setAttribute('aCloth', new T.BufferAttribute(cloth, 1));
    geometry.setAttribute('aCuff', new T.BufferAttribute(cuff, 1));

    const uniforms = {
      uDressed: dressed, uUp: {value: up}, uSide: {value: side}, uFront: {value: front},
      uHips: {value: hips}, uChest: {value: chest}, uSize: {value: size},
    };
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      const shared = 'varying float vCloth; varying float vCuff; varying vec3 vRest; varying vec3 vRestNormal;\n'
        + 'uniform float uDressed; uniform float uSize; uniform vec3 uUp; uniform vec3 uHips;\n';
      shader.vertexShader = 'attribute float aCloth; attribute float aCuff;\n' + shared
        + shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
          vCloth = aCloth; vCuff = aCuff; vRest = position; vRestNormal = normal;
          float above = smoothstep(0.0, 0.08, dot(position - uHips, uUp) / uSize);
          transformed += normal * uDressed * smoothstep(0.45, 0.8, aCloth) * above * uSize * 0.07;`);
      shader.fragmentShader = shared + 'uniform vec3 uSide; uniform vec3 uFront; uniform vec3 uChest;\n'
        + shader.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
          float height = dot(vRest - uHips, uUp) / uSize;
          float knit = uDressed * step(0.55, vCloth) * step(0.12, height);
          if (knit > 0.5) {
            vec3 yarn = vec3(0.012, 0.215, 0.225);
            yarn *= 0.9 + 0.1 * step(0.0, sin(height * 95.0));
            if (height < 0.3 || vCuff > 0.06) yarn = vec3(0.006, 0.105, 0.125) * (0.8 + 0.2 * step(0.0, sin(dot(vRest, uSide) / uSize * 190.0)));
            vec2 p = vec2(dot(vRest - uChest, uSide), dot(vRest - uChest, uUp)) / uSize;
            p /= 0.92; p.y += 0.02;
            if (dot(vRest - uChest, uFront) > 0.0 && length(p) < 0.17 && length(p - vec2(0.085, 0.045)) > 0.145)
              yarn = vec3(0.92, 0.78, 0.42);
            diffuseColor.rgb = yarn;
          }`);
    };
    material.customProgramCacheKey = () => 'sophia-sweater';
    material.needsUpdate = true;
  });
  return (on) => { dressed.value = on ? 1 : 0; };
}
