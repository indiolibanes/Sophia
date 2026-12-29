// Rebuilds the three delivery models from locally held sources, which stay outside Git.
// Usage: npm run prepare-assets -- <mascot.glb> <rocket.glb> <astronaut-flight.glb (ungzipped)>
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { dedup, meshopt, prune, resample, textureCompress } from "@gltf-transform/functions";
import { MeshoptDecoder, MeshoptEncoder } from "meshoptimizer";
import sharp from "sharp";
import { Matrix4, Quaternion, Vector3 } from "three";

const [mascot, rocket, astronaut] = process.argv.slice(2);
if (!astronaut) throw new Error("Expected three source paths: mascot, rocket, astronaut flight.");
await MeshoptEncoder.ready;
await MeshoptDecoder.ready;
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ "meshopt.encoder": MeshoptEncoder, "meshopt.decoder": MeshoptDecoder });

const write = async (doc, name) => {
  await doc.transform(
    prune(),
    dedup(),
    textureCompress({ encoder: sharp, targetFormat: "webp", resize: [1024, 1024], quality: 86 }),
    meshopt({ encoder: MeshoptEncoder, level: "medium" }),
  );
  await io.write(new URL(`../assets/${name}`, import.meta.url).pathname, doc);
};
const dropAnimations = (doc) => {
  for (const clip of doc.getRoot().listAnimations()) {
    clip.listChannels().forEach((c) => c.dispose());
    clip.listSamplers().forEach((s) => s.dispose());
    clip.dispose();
  }
};

// Mascot: keep only the expressions the story uses.
let doc = await io.read(mascot);
dropAnimations(doc);
const keep = ["Thoughtful", "Sad", "Surprised", "Curious", "Blink_Both", "Smile"];
for (const mesh of doc.getRoot().listMeshes()) {
  const names = mesh.getExtras()?.targetNames;
  if (!names || names.length < 10) continue;
  for (const prim of mesh.listPrimitives()) {
    prim.listTargets().forEach((target, i) => { if (!keep.includes(names[i])) prim.removeTarget(target); });
  }
  mesh.setExtras({ ...mesh.getExtras(), targetNames: names.filter((n) => keep.includes(n)) });
  mesh.setWeights(mesh.listPrimitives()[0].listTargets().map(() => 0));
}
for (const node of doc.getRoot().listNodes()) if (node.getMesh()) node.setWeights(node.getMesh().getWeights());
await write(doc, "sophia-mascot.glb");

// Rocket: every clip is kept.
doc = await io.read(rocket);
await doc.transform(resample());
await write(doc, "eclipse-runner.glb");

// Suited Sophia: drop the ride and its clip, then restore the bind pose (the source is saved mid-flight).
doc = await io.read(astronaut);
dropAnimations(doc);
for (const node of doc.getRoot().listNodes()) {
  if (!/^(Sophia_Eclipse_Runner_R4|SpeedRibbon_\d|Rocket_.*)$/.test(node.getName())) continue;
  const subtree = [];
  node.traverse((n) => subtree.push(n));
  subtree.forEach((n) => n.dispose());
}
const bind = new Map();
for (const skin of doc.getRoot().listSkins()) {
  const inverse = skin.getInverseBindMatrices();
  skin.listJoints().forEach((joint, i) => {
    if (!bind.has(joint)) bind.set(joint, new Matrix4().fromArray(inverse.getElement(i, [])).invert());
  });
}
const world = (node) => {
  if (bind.has(node)) return bind.get(node);
  const local = new Matrix4().fromArray(node.getMatrix());
  const parent = node.getParentNode();
  return parent ? world(parent).clone().multiply(local) : local;
};
for (const [joint, matrix] of bind) {
  const parent = joint.getParentNode();
  const local = parent ? world(parent).clone().invert().multiply(matrix) : matrix.clone();
  const t = new Vector3(), r = new Quaternion(), s = new Vector3();
  local.decompose(t, r, s);
  joint.setTranslation(t.toArray()).setRotation(r.toArray()).setScale(s.toArray());
}
await write(doc, "sophia-astronaut.glb");
