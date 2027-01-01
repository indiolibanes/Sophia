// Rebuilds the two models of the dream scenes from locally held sources, which stay outside Git.
// Usage: node tools/prepare-dream-assets.mjs <anime.glb> <kitsune.glb>
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { dedup, meshopt, prune, resample, simplify, textureCompress, weld } from "@gltf-transform/functions";
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer";
import sharp from "sharp";

const [anime, kitsune] = process.argv.slice(2);
if (!kitsune) throw new Error("Expected two source paths: anime, kitsune.");
await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ "meshopt.encoder": MeshoptEncoder, "meshopt.decoder": MeshoptDecoder });

const write = async (doc, name, ratio) => {
  await doc.transform(
    weld(),
    simplify({ simplifier: MeshoptSimplifier, ratio, error: 0.002, lockBorder: false }),
    prune(),
    dedup(),
    textureCompress({ encoder: sharp, targetFormat: "webp", resize: [1024, 1024], quality: 82, slots: /^(?!emissive).*$/ }),
    textureCompress({ encoder: sharp, targetFormat: "webp", resize: [512, 512], quality: 80, slots: /emissive/ }),
    meshopt({ encoder: MeshoptEncoder, level: "medium" }),
  );
  await io.write(new URL(`../assets/${name}`, import.meta.url).pathname, doc);
};
const drop = (clip) => {
  clip.listChannels().forEach((c) => c.dispose());
  clip.listSamplers().forEach((s) => s.dispose());
  clip.dispose();
};
// the editor's n-gon hint means nothing once the triangles are simplified
const dropNgon = (doc) => doc.getRoot().listExtensionsUsed().filter((e) => e.extensionName === "FB_ngon_encoding").forEach((e) => e.dispose());

// Anime form: posed by the scenes themselves, so no clips are kept.
let doc = await io.read(anime);
dropNgon(doc);
doc.getRoot().listAnimations().forEach(drop);
await write(doc, "sophia-anime.glb", 0.3);

// Quadruped form: only the walk and the idle, without facial shapes.
doc = await io.read(kitsune);
for (const clip of doc.getRoot().listAnimations()) {
  if (!/^Sophia_(Walk|Idle)_P4$/.test(clip.getName())) drop(clip);
  else clip.listChannels().filter((c) => c.getTargetPath() === "weights").forEach((c) => c.dispose());
}
for (const mesh of doc.getRoot().listMeshes()) {
  for (const prim of mesh.listPrimitives()) prim.listTargets().forEach((target) => prim.removeTarget(target));
  mesh.setWeights([]);
  mesh.setExtras({});
}
for (const node of doc.getRoot().listNodes()) {
  node.setWeights([]);
  if (/Flames_Geometry|Aura_Geometry/.test(node.getName())) node.setMesh(null);
}
await doc.transform(resample());
await write(doc, "sophia-kitsune.glb", 0.6);
