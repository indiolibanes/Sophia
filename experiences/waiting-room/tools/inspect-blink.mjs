// Inspect, but never rewrite, the canonical mascot's isolated blink geometry.
// Run from this experience: node tools/inspect-blink.mjs /path/to/canonical.glb
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
const manifest = JSON.parse(await readFile(new URL("../assets/manifest.json", import.meta.url)));
const expected = manifest.find(e => e.id === "sophia.waiting-room.mascot").source.sha256;
if (!process.argv[2]) throw new Error("Pass the externally held canonical mascot GLB.");
const bytes = await readFile(process.argv[2]);
const sha256 = createHash("sha256").update(bytes).digest("hex");
if (sha256 !== expected) throw new Error("Canonical mascot SHA-256 does not match the manifest.");
if (bytes.toString("ascii", 0, 4) !== "glTF") throw new Error("Not a GLB.");
const size = bytes.readUInt32LE(12);
const doc = JSON.parse(bytes.subarray(20, 20 + size).toString());
const offset = size + 28;
function dense(index, type) {
  const a = doc.accessors[index], v = doc.bufferViews[a.bufferView];
  const T = {5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array, 5121: Uint8Array}[a.componentType];
  if (a.sparse || !v || !T || a.type !== type || v.byteStride) throw new Error("Expected dense tightly packed accessor.");
  return new T(bytes.buffer, bytes.byteOffset + offset + (v.byteOffset || 0) + (a.byteOffset || 0), a.count * (type === "VEC3" ? 3 : 1));
}
const mesh = doc.meshes.find(m => m.extras?.targetNames?.includes("Blink_Both"));
const target = mesh.extras.targetNames.indexOf("Blink_Both");
const cross = (a,b,c) => {
  const u=b.map((x,k)=>x-a[k]),v=c.map((x,k)=>x-a[k]);
  return [u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
};
const dot = (a,b) => a.reduce((s,x,k)=>s+x*b[k],0);
const length = a => Math.sqrt(dot(a,a));
for (const p of mesh.primitives) {
  const name=doc.materials[p.material].name;
  if (!/^Sophia_(Eyes|Lids)$/.test(name)) continue;
  const base=dense(p.attributes.POSITION,"VEC3"), delta=dense(p.targets[target].POSITION,"VEC3"), ids=dense(p.indices,"SCALAR");
  let maxDelta=0, moved=0;
  for(let i=0;i<delta.length;i+=3){
    const d=Math.hypot(delta[i],delta[i+1],delta[i+2]);
    maxDelta=Math.max(maxDelta,d); if(d>1e-5)moved++;
  }
  const at=(i,w)=>[0,1,2].map(k=>base[i*3+k]+w*delta[i*3+k]);
  const triangles=[];
  for(let i=0;i<ids.length;i+=3){
    const abc=[ids[i],ids[i+1],ids[i+2]], n=cross(...abc.map(k=>at(k,0))), area=length(n);
    triangles.push({abc,n,area});
  }
  const result=[];
  for(let s=0;s<=10;s++){
    const w=s/10; let degenerate=0,normalOpposesRest=0,maxAreaRatio=0;
    for(const {abc,n,area} of triangles){
      const m=cross(...abc.map(k=>at(k,w))), current=length(m);
      if(current<=1e-12)degenerate++;
      if(area>1e-12){if(dot(n,m)<0)normalOpposesRest++;maxAreaRatio=Math.max(maxAreaRatio,current/area);}
    }
    result.push({weight:w,degenerate,normalOpposesRest,maxAreaRatio:+maxAreaRatio.toFixed(2)});
  }
  console.log(JSON.stringify({name,vertices:base.length/3,moved,maxDelta,triangles:triangles.length,samples:result},null,2));
}
