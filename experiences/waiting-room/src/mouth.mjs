// The mouth of a wormhole, first seen far ahead of the ship: a slow whirlpool of
// light with nothing at its centre.
export function buildMouth(T) {
  const uniforms = {time: {value: 0}, show: {value: 0}};
  const disc = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 p; void main(){ p = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float time; uniform float show; varying vec2 p;
      void main(){
        float r = length(p), a = atan(p.y, p.x);
        float swirl = sin(a * 3.0 + log(r + 0.04) * 9.0 + time * 2.4) * 0.5 + 0.5;
        float fine = sin(a * 11.0 - log(r + 0.04) * 17.0 - time * 3.1) * 0.5 + 0.5;
        vec3 hue = 0.5 + 0.5 * cos(6.2831 * (r * 0.9 - time * 0.09 + vec3(0.0, 0.33, 0.67)));
        float body = smoothstep(1.0, 0.72, r) * smoothstep(0.16, 0.34, r);
        float rim = exp(-pow((r - 0.33) * 13.0, 2.0));
        vec3 col = hue * (pow(swirl, 3.0) * 0.9 + pow(fine, 8.0) * 0.5) * body + vec3(1.0, 0.86, 0.62) * rim;
        float alpha = max(clamp(body * (0.25 + swirl * 0.7) + rim, 0.0, 1.0), smoothstep(0.34, 0.24, r));
        gl_FragColor = vec4(col, alpha * show);
      }`,
  }));
  disc.renderOrder = 6; disc.visible = false; disc.frustumCulled = false;
  return {
    object: disc,
    // k: 0 not there yet, 1 right in front of the ship
    update(k, camera, time, plunge = 0) {
      disc.visible = k > 0.001; if (!disc.visible) return;
      uniforms.time.value = time; uniforms.show.value = Math.min(1, k * 2.5);
      const tall = camera.aspect < 0.95;
      disc.position.set(tall ? 1.2 : 3.6, tall ? 2.6 : 1.5, -1.5);
      disc.quaternion.copy(camera.quaternion);
      disc.scale.setScalar(0.25 + 2.35 * k * k + 1.9 * plunge * plunge);
    },
  };
}
