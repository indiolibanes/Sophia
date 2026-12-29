// Produce a private, review-only mascot GLB. Never edit the input or commit the result.
// Usage: node tools/repair-blink.mjs <canonical.glb> <new-output.glb>
import {readFile,writeFile,realpath} from "node:fs/promises";
import {createHash} from "node:crypto";
import {resolve,relative,isAbsolute,dirname,basename,sep} from "node:path";
import {fileURLToPath} from "node:url";

const [input,output]=process.argv.slice(2);
if(!input||!output)throw new Error("Pass canonical input and a new private output path.");
const root=await realpath(fileURLToPath(new URL("../../../",import.meta.url)));
const out=resolve(await realpath(dirname(resolve(output))),basename(output));
const rel=relative(root,out);
if(!(rel===".."||rel.startsWith(".."+sep)||isAbsolute(rel)))throw new Error("Output must be outside the repository.");
const source=await readFile(input),manifest=JSON.parse(await readFile(new URL("../assets/manifest.json",import.meta.url)));
const sha=b=>createHash("sha256").update(b).digest("hex");
if(sha(source)!==manifest.find(e=>e.id==="sophia.waiting-room.mascot").source.sha256)throw new Error("Unrecognized canonical GLB.");
const jsonLength=source.readUInt32LE(12),binOffset=28+jsonLength,binLength=source.readUInt32LE(20+jsonLength);
if(source.toString("ascii",0,4)!=="glTF"||source.readUInt32LE(4)!==2||source.toString("ascii",16,20)!=="JSON"||source.readUInt32LE(24+jsonLength)!==0x004e4942||binOffset+binLength!==source.length)throw new Error("Unexpected GLB container.");
const doc=JSON.parse(source.subarray(20,20+jsonLength).toString());
const binary=Buffer.from(source.subarray(binOffset));
function dense(index,type){
 const a=doc.accessors[index],v=doc.bufferViews[a.bufferView],T={5126:Float32Array,5125:Uint32Array,5123:Uint16Array,5121:Uint8Array}[a.componentType];
 if(a.sparse||!v||!T||a.type!==type||v.byteStride)throw new Error("Expected dense, tightly packed accessor.");
 return new T(binary.buffer,binary.byteOffset+(v.byteOffset||0)+(a.byteOffset||0),a.count*(type==="VEC3"?3:1));
}
const mesh=doc.meshes.find(m=>m.extras?.targetNames?.includes("Blink_Both"));
const target=mesh.extras.targetNames.indexOf("Blink_Both");
const prim=name=>mesh.primitives.find(p=>doc.materials[p.material].name===name);
const eye=prim("Sophia_Eyes"),lid=prim("Sophia_Lids"),base=dense(eye.attributes.POSITION,"VEC3"),d=dense(eye.targets[target].POSITION,"VEC3"),ids=dense(eye.indices,"SCALAR");
if(base.length/3!==8174||dense(lid.attributes.POSITION,"VEC3").length/3!==4392)throw new Error("Unexpected canonical topology.");
const groups=[],map=new Map(),belongs=new Int32Array(base.length/3);
// Weld matching source positions so UV seams cannot get different position offsets.
for(let i=0;i<base.length;i+=3){
 const key=Array.from(base.subarray(i,i+3),v=>Math.round(v*1e6)).join(",");
 let index=map.get(key);
 if(index===undefined){index=groups.length;map.set(key,index);groups.push({p:[...base.subarray(i,i+3)],d:[0,0,0],count:0,neighbors:new Set()});}
 belongs[i/3]=index;const g=groups[index];g.count++;
 for(let k=0;k<3;k++)g.d[k]+=d[i+k];
}
for(const g of groups)g.d=g.d.map(x=>x/g.count);
for(let i=0;i<ids.length;i+=3){
 const q=[belongs[ids[i]],belongs[ids[i+1]],belongs[ids[i+2]]];
 for(let k=0;k<3;k++)if(q[k]!==q[(k+1)%3]){groups[q[k]].neighbors.add(q[(k+1)%3]);groups[q[(k+1)%3]].neighbors.add(q[k]);}
}
let ds=groups.map(g=>g.d);
for(let it=0;it<4;it++)ds=groups.map((g,i)=>{
 if(!g.neighbors.size)return ds[i];
 const sum=[0,0,0];let weight=0;
 for(const n of g.neighbors){const other=groups[n],r=Math.hypot(...g.p.map((v,k)=>v-other.p[k])),w=1/Math.max(.00001,r);weight+=w;for(let k=0;k<3;k++)sum[k]+=w*ds[n][k];}
 return sum.map((v,k)=>ds[i][k]*.65+v/weight*.35);
});
const sub=(a,b)=>a.map((v,k)=>v-b[k]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a.reduce((x,v,k)=>x+v*b[k],0);
const triangles=[];
for(let i=0;i<ids.length;i+=3){
 const q=[belongs[ids[i]],belongs[ids[i+1]],belongs[ids[i+2]]];
 if(new Set(q).size<3)continue;
 const [a,b,c]=q.map(k=>groups[k].p),n=cross(sub(b,a),sub(c,a)),len=Math.hypot(...n);
 if(len>1e-12)triangles.push({q,n:n.map(x=>x/len),len});
}
// Constrain local signed area along the rest normal without replacing the authored blink silhouette.
for(let it=0;it<100;it++)for(const {q,n,len} of triangles)for(const w of [.7,.8,.9,1]){
 const [a,b,c]=q.map(i=>groups[i].p.map((x,k)=>x+w*ds[i][k]));
 const area=dot(cross(sub(b,a),sub(c,a)),n),floor=len*.02;
 if(area>=floor)continue;
 const gs=[cross(sub(b,c),n),cross(sub(c,a),n),cross(sub(a,b),n)].map(g=>g.map(x=>x*w));
 const norm=gs.reduce((s,g)=>s+dot(g,g),0);if(norm<1e-20)continue;
 const step=Math.min((floor-area)/norm*.7,.002/Math.sqrt(norm));
 for(let i=0;i<3;i++)for(let k=0;k<3;k++)ds[q[i]][k]+=step*gs[i][k];
}
for(let i=0;i<d.length;i++)d[i]=ds[belongs[Math.floor(i/3)]][i%3];
// Slight lateral expansion of the closing lid's target covers more of the baked socket edge.
// Preserve neutral positions, depth, UVs, skin and all other expressions.
const lb=dense(lid.attributes.POSITION,"VEC3"),ld=dense(lid.targets[target].POSITION,"VEC3");
for(let i=0;i<lb.length;i+=3){const x=lb[i]+ld[i],center=x>-.170?-.115:-.228;ld[i]+=(x-center)*.045;}
function bounds(index,arr){
 const a=doc.accessors[index],min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
 for(let i=0;i<arr.length;i++){let k=i%3;min[k]=Math.min(min[k],arr[i]);max[k]=Math.max(max[k],arr[i]);}
 a.min=min;a.max=max;
}
bounds(eye.targets[target].POSITION,d);bounds(lid.targets[target].POSITION,ld);
// Test the exact stored float32 result across 101 full-range weights, not just optimization samples.
let opposed=0,maxAreaRatio=0;
for(let i=0;i<ids.length;i+=3){
 const q=[ids[i],ids[i+1],ids[i+2]],at=(k,w)=>[0,1,2].map(n=>base[k*3+n]+w*d[k*3+n]);
 const [a,b,c]=q.map(k=>at(k,0)),normal=cross(sub(b,a),sub(c,a)),area=Math.hypot(...normal);
 if(area<=1e-12)continue;
 for(let s=0;s<=100;s++){
  const [x,y,z]=q.map(k=>at(k,s/100)),n=cross(sub(y,x),sub(z,x));
  if(dot(n,normal)<0)opposed++;
  maxAreaRatio=Math.max(maxAreaRatio,Math.hypot(...n)/area);
 }
}
if(opposed)throw new Error(`Candidate still has ${opposed} opposed-normal samples; review constraints before writing.`);
const json=Buffer.from(JSON.stringify(doc)),pad=(4-json.length%4)%4,header=Buffer.alloc(20),binHeader=Buffer.alloc(8);
header.write("glTF");header.writeUInt32LE(2,4);header.writeUInt32LE(20+json.length+pad+8+binary.length,8);header.writeUInt32LE(json.length+pad,12);header.write("JSON",16);
binHeader.writeUInt32LE(binary.length);binHeader.writeUInt32LE(0x004e4942,4);
const result=Buffer.concat([header,json,Buffer.alloc(pad,0x20),binHeader,binary]);
await writeFile(out,result,{flag:"wx"});
console.log(JSON.stringify({inputSha256:sha(source),candidateSha256:sha(result),eyeSamples:101,opposedNormalSamples:opposed,maxAreaRatio:+maxAreaRatio.toFixed(2),scope:"Blink_Both eye and lid POSITION offsets only; review in the actual animation before promotion."},null,2));
