// The clear bubble helmet of the film, sized from her head and ears in the bind pose.
export function buildHelmetBubble(T, model, B) {
  model.updateMatrixWorld(true);
  const box = new T.Box3(), p = new T.Vector3();
  model.traverse((mesh) => {
    if (!mesh.isSkinnedMesh || !/^tripo_mesh/.test(mesh.name)) return;
    mesh.skeleton.update();
    const { position, skinIndex, skinWeight } = mesh.geometry.attributes;
    const head = mesh.skeleton.bones.map(({ name }) => /Head|Ear/i.test(name));
    for (let i = 0; i < position.count; i += 3) {
      let weight = 0;
      for (let k = 0; k < 4; k++) if (head[skinIndex.getComponent(i, k)]) weight += skinWeight.getComponent(i, k);
      if (weight > 0.8) box.expandByPoint(mesh.getVertexPosition(i, p).applyMatrix4(mesh.matrixWorld));
    }
  });
  const size = box.getSize(new T.Vector3());
  const glass = new T.Mesh(new T.SphereGeometry(Math.max(size.x, size.y) * 0.53, 48, 32), new T.ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: 'varying vec3 n; varying vec3 v; void main(){ n=normalize(normalMatrix*normal); vec4 m=modelViewMatrix*vec4(position,1.); v=-m.xyz; gl_Position=projectionMatrix*m; }',
    fragmentShader: `varying vec3 n; varying vec3 v; void main(){
      vec3 N=normalize(n), V=normalize(v); float rim=pow(1.-abs(dot(N,V)),3.);
      float glint=pow(max(dot(N,normalize(vec3(-.55,.6,.58))),0.),60.);
      gl_FragColor=vec4(mix(vec3(.55,.75,1.),vec3(1.),glint), .035+rim*.55+glint*.8); }`,
  }));
  glass.name = 'helmet-bubble';
  glass.position.copy(box.getCenter(new T.Vector3()));
  glass.visible = false;
  model.attach(glass);
  B.Head.attach(glass);
  return glass;
}
