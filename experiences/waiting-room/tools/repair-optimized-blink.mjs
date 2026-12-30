// Generate a QA-only derivative from the already tracked optimized mascot.
// No canonical asset or canonical vertex data is needed.
import {readFile,writeFile,realpath} from "node:fs/promises";
import {createHash} from "node:crypto";
import {resolve,dirname,basename,relative,isAbsolute,sep} from "node:path";
import {MeshoptDecoder} from "meshoptimizer";
import {fileURLToPath} from "node:url";
await MeshoptDecoder.ready;
const [input,output]=process.argv.slice(2);
if(!input||!output)throw Error("Usage: node repair-optimized-blink.mjs INPUT.glb OUTPUT.glb");
const root=await realpath(fileURLToPath(new URL("../../../",import.meta.url)));
const dest=resolve(await realpath(dirname(resolve(output))),basename(output));
const rel=relative(root,dest);
if(!(rel===".."||rel.startsWith(".."+sep)||isAbsolute(rel)))throw Error("QA output must be outside the repository");
const sha=b=>createHash("sha256").update(b).digest("hex");
const source=await readFile(input);
if(sha(source)!=="ceb2f0f59900d15068e2aec621afe80b08d69b52643e19f8a1e76edb6dd2b2ad")throw Error("Unexpected optimized mascot revision");
const jsonLen=source.readUInt32LE(12),doc=JSON.parse(source.subarray(20,20+jsonLen)),bin=source.subarray(28+jsonLen);
const mesh=doc.meshes.find(m=>m.extras?.targetNames?.includes("Blink_Both")),target=mesh.extras.targetNames.indexOf("Blink_Both");
const prim=name=>mesh.primitives.find(p=>doc.materials[p.material].name===name);
function decode(index){
 const a=doc.accessors[index],v=doc.bufferViews[a.bufferView],x=v.extensions.EXT_meshopt_compression,buf=new Uint8Array(x.count*x.byteStride);
 MeshoptDecoder.decodeGltfBuffer(buf,x.count,x.byteStride,bin.subarray(x.byteOffset,x.byteOffset+x.byteLength),x.mode,x.filter);
 return buf.subarray(a.byteOffset||0);
}
function xyz(index){const a=doc.accessors[index],b=decode(index);if(a.componentType!==5122||!a.normalized||a.type!=="VEC3"||b.length!==a.count*8)throw Error("Unexpected quantized position layout");return new Int16Array(b.buffer,b.byteOffset,b.length/2);}
const eye=prim("Sophia_Eyes"),lid=prim("Sophia_Lids"),ei=eye.targets[target].POSITION,li=lid.targets[target].POSITION,base=xyz(eye.attributes.POSITION),original=xyz(ei),idData=decode(eye.indices),ids=new Uint16Array(idData.buffer,idData.byteOffset,doc.accessors[eye.indices].count);
if(base.length!==8174*4||xyz(lid.attributes.POSITION).length!==4392*4)throw Error("Unexpected topology");
const groups=[],map=new Map(),belongs=[];
for(let i=0;i<base.length;i+=4){const p=Array.from(base.subarray(i,i+3)),key=p.join(",");let g=map.get(key);if(g===undefined){g=groups.length;map.set(key,g);groups.push({p,d:[0,0,0],n:0,adj:new Set()});}belongs.push(g);groups[g].n++;for(let k=0;k<3;k++)groups[g].d[k]+=original[i+k];}
for(const g of groups)g.d=g.d.map(x=>x/g.n);
const sub=(a,b)=>a.map((v,k)=>v-b[k]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a.reduce((r,v,k)=>r+v*b[k],0);
const ts=[];
for(let i=0;i<ids.length;i+=3){const q=[ids[i],ids[i+1],ids[i+2]].map(k=>belongs[k]);for(let k=0;k<3;k++)if(q[k]!==q[(k+1)%3]){groups[q[k]].adj.add(q[(k+1)%3]);groups[q[(k+1)%3]].adj.add(q[k]);}const [a,b,c]=q.map(k=>groups[k].p),n=cross(sub(b,a),sub(c,a)),len=Math.hypot(...n);if(len>0)ts.push({q,n:n.map(x=>x/len),len});}
for(let it=0;it<4;it++){
 const ds=groups.map(g=>{if(!g.adj.size)return g.d;let sum=[0,0,0],weight=0;for(const i of g.adj){const n=groups[i],w=1/Math.max(1,Math.hypot(...sub(g.p,n.p)));weight+=w;for(let k=0;k<3;k++)sum[k]+=w*n.d[k];}return sum.map((v,k)=>g.d[k]*.65+v/weight*.35);});
 groups.forEach((g,i)=>g.d=ds[i]);
}
const at=(g,w)=>g.p.map((v,k)=>v+w*g.d[k]);
for(let it=0;it<120;it++){
 let bad=0;
 for(const {q,n,len} of ts)for(const w of [.4,.5,.6,.7,.75,.8,.85,.9,.95,1]){
  const [a,b,c]=q.map(k=>at(groups[k],w)),area=dot(cross(sub(b,a),sub(c,a)),n),floor=len*.12;
  if(area>=floor)continue;
  bad++;
  const gs=[cross(sub(b,c),n),cross(sub(c,a),n),cross(sub(a,b),n)].map(g=>g.map(x=>x*w)),norm=gs.reduce((s,g)=>s+dot(g,g),0);
  if(norm===0)continue;
  const step=(floor-area)/norm;
  for(let i=0;i<3;i++)for(let k=0;k<3;k++)groups[q[i]].d[k]+=step*gs[i][k];
 }
 if(!bad)break;
}
const eyes=new Int16Array(original.length);for(let i=0;i<belongs.length;i++)for(let k=0;k<3;k++)eyes[i*4+k]=Math.round(groups[belongs[i]].d[k]);
const lbs=xyz(lid.attributes.POSITION),lids=xyz(li).slice();
for(let i=0;i<lbs.length;i+=4){const x=lbs[i]+lids[i],center=x>-10460?-7077:-14029;lids[i]+=Math.round((x-center)*.045);}
// Shape the upper outer corner of the closing lids over the baked socket edge.
// This endpoint correction affects only Blink_Both and remains zero in neutral.
const lidBaseline=lids.slice();
const smoothstep=(x,a,b)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u);};
for(let i=0;i<lbs.length;i+=4){
 const x=lbs[i]+lids[i],y=lbs[i+1]+lids[i+1],side=x>-10460?1:-1,center=side===1?-7077:-14029;
 const influence=smoothstep((x-center)*side,1100,3300)*smoothstep(y,11400,12600);
 lids[i]+=Math.round(600*influence*side);
 lids[i+1]+=Math.round(350*influence);
 lids[i+2]+=Math.round(600*influence);
}
// The authored lid mesh collapses in its neutral pose. Compare each nonzero
// weight against the R2 lid at the same weight rather than against rest normals.
const lidIdData=decode(lid.indices),lidIds=new Uint16Array(lidIdData.buffer,lidIdData.byteOffset,doc.accessors[lid.indices].count);
const lidGroups=[],lidMap=new Map(),lidBelongs=[];
for(let i=0;i<lbs.length;i+=4){
 const p=Array.from(lbs.subarray(i,i+3)),reference=Array.from(lidBaseline.subarray(i,i+3)),d=Array.from(lids.subarray(i,i+3)),key=p.join(",")+"|"+reference.join(",");
 let k=lidMap.get(key);if(k===undefined){k=lidGroups.length;lidMap.set(key,k);lidGroups.push({p,reference,d});}lidBelongs.push(k);
}
const lidAt=(g,w,field)=>g.p.map((v,k)=>v+w*g[field][k]),lidTriangles=[];
for(let i=0;i<lidIds.length;i+=3){
 const q=[lidIds[i],lidIds[i+1],lidIds[i+2]].map(k=>lidBelongs[k]);if(new Set(q).size<3)continue;
 const samples=[];for(const w of [.1,.2,.3,.4,.5,.6,.7,.8,.9,1]){
  const [a,b,c]=q.map(k=>lidAt(lidGroups[k],w,"reference")),n=cross(sub(b,a),sub(c,a)),len=Math.hypot(...n);if(len>1e-8)samples.push({w,n:n.map(x=>x/len),len});
 }if(samples.length)lidTriangles.push({q,samples});
}
for(let it=0;it<40;it++){
 let bad=0;for(const {q,samples} of lidTriangles)for(const {w,n,len} of samples){
  const [a,b,c]=q.map(k=>lidAt(lidGroups[k],w,"d")),area=dot(cross(sub(b,a),sub(c,a)),n),floor=len*.08;
  if(area>=floor)continue;bad++;
  const gs=[cross(sub(b,c),n),cross(sub(c,a),n),cross(sub(a,b),n)].map(g=>g.map(x=>x*w)),norm=gs.reduce((s,g)=>s+dot(g,g),0);
  if(norm===0)continue;const step=(floor-area)/norm;
  for(let i=0;i<3;i++)for(let k=0;k<3;k++)lidGroups[q[i]].d[k]+=step*gs[i][k];
 }if(!bad)break;
}
for(let i=0;i<lidBelongs.length;i++)for(let k=0;k<3;k++)lids[i*4+k]=Math.round(lidGroups[lidBelongs[i]].d[k]);
let lidCompared=0,lidSkipped=0,lidOpposed=0,lidNewDegenerate=0;
const lidPosition=(d,i,w)=>[0,1,2].map(k=>lbs[i*4+k]+w*d[i*4+k]);
for(let i=0;i<lidIds.length;i+=3){
 const q=[lidIds[i],lidIds[i+1],lidIds[i+2]];
 for(let n=10;n<=100;n++){const w=n/100,[a,b,c]=q.map(k=>lidPosition(lidBaseline,k,w)),[x,y,z]=q.map(k=>lidPosition(lids,k,w)),ref=cross(sub(b,a),sub(c,a)),next=cross(sub(y,x),sub(z,x));if(Math.hypot(...ref)<1e-8){lidSkipped++;continue;}lidCompared++;if(dot(ref,next)<0)lidOpposed++;if(Math.hypot(...next)<1e-8)lidNewDegenerate++;}
}
if(lidOpposed||lidNewDegenerate)throw Error("Corner correction introduces lid orientation or area regressions");
const lidCheck={compared:lidCompared,referenceDegenerate:lidSkipped,opposed:lidOpposed,newDegenerate:lidNewDegenerate,weights:91};



function statistics(d){
 let opposed=0,maxAreaRatio=0,degenerate=0;
 for(let i=0;i<ids.length;i+=3){const q=[ids[i],ids[i+1],ids[i+2]],v=(i,w)=>[0,1,2].map(k=>base[i*4+k]+w*d[i*4+k]),[a,b,c]=q.map(i=>v(i,0)),n=cross(sub(b,a),sub(c,a)),len=Math.hypot(...n);if(!len){degenerate++;continue;}for(let s=0;s<=100;s++){const [x,y,z]=q.map(i=>v(i,s/100)),nn=cross(sub(y,x),sub(z,x));if(dot(nn,n)<0)opposed++;maxAreaRatio=Math.max(maxAreaRatio,Math.hypot(...nn)/len);}}
 return {opposed,degenerate,maxAreaRatio:+maxAreaRatio.toFixed(3)};
}
const before=statistics(original),after=statistics(eyes);
if(after.opposed)throw Error("Candidate has opposed normals: "+JSON.stringify(after));
const chunks=[bin];let offset=bin.length;
function append(index,data){
 const buf=Buffer.from(data.buffer,data.byteOffset,data.byteLength),a=doc.accessors[index],min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
 for(let i=0;i<data.length;i+=4)for(let k=0;k<3;k++){min[k]=Math.min(min[k],data[i+k]);max[k]=Math.max(max[k],data[i+k]);}
 const view={buffer:0,byteOffset:offset,byteLength:buf.length,byteStride:8,target:34962};a.bufferView=doc.bufferViews.length;a.byteOffset=0;a.min=min;a.max=max;doc.bufferViews.push(view);chunks.push(buf);offset+=buf.length;
}
append(ei,eyes);append(li,lids);doc.buffers[0].byteLength=offset;
const body=Buffer.concat(chunks),json=Buffer.from(JSON.stringify(doc)),pad=(4-json.length%4)%4,header=Buffer.alloc(20),bh=Buffer.alloc(8);header.write("glTF");header.writeUInt32LE(2,4);header.writeUInt32LE(28+json.length+pad+body.length,8);header.writeUInt32LE(json.length+pad,12);header.write("JSON",16);bh.writeUInt32LE(body.length);bh.writeUInt32LE(0x004e4942,4);
const result=Buffer.concat([header,json,Buffer.alloc(pad,32),bh,body]);
if(sha(result)!=="45ef9226cda174f0832bec72d261c01956e669ccae3fed80d61eeb70e1621dad")throw Error("Unexpected R3 candidate hash");
await writeFile(dest,result,{flag:"wx"});
console.log(JSON.stringify({sourceSha256:sha(source),candidateSha256:sha(result),before,after,lidCheck,weights:101,scope:"Optimized mascot: eye and lid Blink_Both POSITION only; diagnostic QA derivative."},null,2));


