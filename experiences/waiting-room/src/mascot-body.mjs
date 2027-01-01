// The suit kit was exported before her eyes were rebuilt: its blink leaves the iris
// showing through the lids and its forehead star had to be pasted back on. So the
// suited rigs keep the kit's hardware and wear the mascot's own body and face,
// bound to the kit's skeleton (same rig, same bone names).
export function wearMascotBody(T, kit, mascot) {
  const bones = new Map(), old = [], own = [];
  kit.traverse((o) => { if (o.isBone) bones.set(o.name, o); else if (o.isSkinnedMesh && /^tripo_mesh/.test(o.name)) old.push(o); });
  mascot.traverse((o) => { if (o.isSkinnedMesh && /^tripo_mesh/.test(o.name)) own.push(o); });
  if (!old.length || !own.length || own.some((m) => m.skeleton.bones.some((b) => !bones.has(b.name)))) return false;
  const parent = old[0].parent;
  for (const source of own) {
    const mesh = new T.SkinnedMesh(source.geometry, source.material.clone());
    mesh.name = source.name;
    mesh.castShadow = true;
    mesh.frustumCulled = false;
    if (source.morphTargetDictionary) {
      mesh.morphTargetDictionary = {...source.morphTargetDictionary};
      mesh.morphTargetInfluences = source.morphTargetInfluences.map(() => 0);
    }
    parent.add(mesh);
    mesh.bind(new T.Skeleton(source.skeleton.bones.map((b) => bones.get(b.name)), source.skeleton.boneInverses.map((m) => m.clone())), source.bindMatrix.clone());
  }
  old.forEach((m) => m.removeFromParent());
  return true;
}
