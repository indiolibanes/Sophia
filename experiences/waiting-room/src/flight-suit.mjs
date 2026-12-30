import { Float32BufferAttribute, MathUtils } from 'three';

// The supplied kit has rigid decorative panels with gaps behind the torso
// and at the joints. A pressure layer follows the original skinned surface
// underneath them, including the articulated hips, wrists and knees.
export function closeFlightSuit(flight, color, glove) {
  flight.traverse((mesh) => {
    if (!mesh.isSkinnedMesh || mesh.material.name !== 'tripo_mat_315c0594') return;
    const { skinIndex, skinWeight, position } = mesh.geometry.attributes;
    const covered = mesh.skeleton.bones.map(({name}) =>
      !/Neck|Head|^POC_/.test(name),
    );
    const lining = new Float32Array(position.count), hands = new Float32Array(position.count);
    const isHand = mesh.skeleton.bones.map(({name}) => /Hand/.test(name));
    for (let vertex = 0; vertex < position.count; vertex++) {
      let weight = 0, hand = 0;
      for (let influence = 0; influence < 4; influence++) {
        if (covered[skinIndex.getComponent(vertex, influence)])
          weight += skinWeight.getComponent(vertex, influence);
        if (isHand[skinIndex.getComponent(vertex, influence)])
          hand += skinWeight.getComponent(vertex, influence);
      }
      // End the pressure layer under the collar and around the tail seal.
      lining[vertex] = MathUtils.smoothstep(weight, 0.14, 0.55);
      // gloves are painted on the hand itself, so no loose cuff can hover over the wrist
      hands[vertex] = glove ? MathUtils.smoothstep(hand, 0.35, 0.65) : 0;
    }
    mesh.geometry.setAttribute('pressureLayer', new Float32BufferAttribute(lining, 1));
    mesh.geometry.setAttribute('gloveLayer', new Float32BufferAttribute(hands, 1));
    const nylon = { value: color }, leather = { value: glove ?? color };
    mesh.material.onBeforeCompile = (shader) => {
      shader.uniforms.uNylon = nylon;
      shader.uniforms.uGlove = leather;
      shader.vertexShader = 'attribute float pressureLayer; varying float vPressureLayer; attribute float gloveLayer; varying float vGloveLayer;\n'
        + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvPressureLayer = pressureLayer;\nvGloveLayer = gloveLayer;');
      shader.fragmentShader = 'uniform vec3 uNylon; uniform vec3 uGlove; varying float vPressureLayer; varying float vGloveLayer;\n'
        + shader.fragmentShader.replace(
          '#include <map_fragment>',
          `#include <map_fragment>
           diffuseColor.rgb = mix(diffuseColor.rgb, uNylon, vPressureLayer);
           diffuseColor.rgb = mix(diffuseColor.rgb, uGlove, vGloveLayer);`,
        );
    };
  });
}
