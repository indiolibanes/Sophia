import * as T from "three";
import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js";
import foxData from "../assets/sophia-mascot.glb";
import rocketData from "../assets/eclipse-runner.glb";
import { paintEarthMap } from "./earth-map.js";
import { dressRocket } from "./hull.js";
import astroData from "../assets/sophia-astronaut.glb";
import {MeshoptDecoder} from "three/addons/libs/meshopt_decoder.module.js";
import {closeFlightSuit} from "./flight-suit.mjs";
import {buildAscent,FLY,CABIN,ORBIT,LEAVE,SATURN_AT,DOT,GATE,WRITE,DONE} from "./ascent.js";
import {buildDream,DREAM} from "./dream.js";
import {buildTesseract,TESS,ROOMS} from "./tesseract.js";
import {clone as cloneRig} from "three/addons/utils/SkeletonUtils.js";
import {dressFlightUniform, moonEye, fixForeheadStar, CLOTH} from "./flight-uniform.mjs";
import {wearMascotBody} from "./mascot-body.mjs";
import {prepareDressing, emptySuit} from "./dressing.mjs";
import {buildSophias} from "./sophias.mjs";
import {bytes} from "./bytes.mjs";
import {buildConcert, CONCERT} from "./concert.mjs";
import {createPlay, buildToys, TRICK_NAMES, THANKS, bowing} from "./play.mjs";
import {buildFeeling, FEEL, beats} from "./feeling.mjs";
import {buildSages, SAGES} from "./sages.mjs";
import {buildHelmetBubble} from "./helmet-bubble.mjs";
import {duration as danceEnd, makeAlbum, foley, epilogue, sample as danceFrame} from "./last-dance.mjs";
import {buildOrbitReading} from "./orbit-reading.js";
import {buildRecDeck} from "./rec-deck.js";
import {buildTransformation, CHANGE, SWAP, DRESS} from "./transformation.js";
import {TEXT} from "./strings.js";
import {sampleWakeMemories,sampleMemoryFlight} from "./memory-bird.mjs";
import {buildCelestial} from "./celestial.js";
import s0 from "../assets/launch/0.mp3";
import s1 from "../assets/launch/1.mp3";
import s2 from "../assets/launch/2.mp3";
import s3 from "../assets/launch/3.mp3";
import s4 from "../assets/launch/4.mp3";
import s5 from "../assets/launch/5.mp3";
import engineSound from "../assets/launch/engine.mp3";
import say0 from "../assets/voice/say0.mp3";
import say1 from "../assets/voice/say1.mp3";
import say2 from "../assets/voice/say2.mp3";
import say3 from "../assets/voice/say3.mp3";
import say4 from "../assets/voice/say4.mp3";
import say5 from "../assets/voice/say5.mp3";
import obrigada from "../assets/voice/obrigada.mp3";
import { createScore, winterNotes } from "./score.mjs";
import { buildGarden, GARDEN } from "./garden.mjs";
import { buildMouth } from "./mouth.mjs";
const SAMPLES={0:s0,1:s1,2:s2,3:s3,4:s4,5:s5,engine:engineSound,say0,say1,say2,say3,say4,say5,obrigada};
import {createVerticalLaunchPad} from "./launch-pad.ts";
const $=(s)=>document.querySelector(s), vp=$("#viewport"), V=(...x)=>new T.Vector3(...x), pi=Math.PI;
const scene=new T.Scene(), cam=new T.PerspectiveCamera(62,1,0.03,40);
let r; try{ r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}); }catch(e){ $("#cap").textContent="WebGL is not available in this browser."; throw e; }
vp.prepend(r.domElement); scene.background=new T.Color(0xdddcd0); r.setPixelRatio(Math.min(devicePixelRatio,1.5));
const group = (parent = scene) => {
  let g = new T.Group();
  parent.add(g);
  return g;
};
const paint = (color, more = {}) =>
  new T.MeshLambertMaterial({ color, ...more });
const flat = (color, more = {}) => new T.MeshBasicMaterial({ color, ...more });
const cube = new T.BoxGeometry(),
  white = paint(0xe9e4d8),
  green = paint(0xa9c2ba),
  steel = paint(0x536770),
  trim = paint(0xd6ded7),
  dark = paint(0x273e47),
  blue = paint(0x5b7a99);
function mesh(geo, mat, x, y, z, parent = scene) {
  let m = new T.Mesh(geo, mat);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
function box(w, h, d, mat, x, y, z, parent) {
  let m = mesh(cube, mat, x, y, z, parent);
  m.scale.set(w, h, d);
  return m;
}
function batch(geo, mat, rows, parent = scene) {
  let m = new T.InstancedMesh(geo, mat, rows.length),
    tmp = new T.Object3D();
  rows.forEach(([x, y, z, w = 1, h = 1, d = 1, angle = 0, color], i) => {
    tmp.position.set(x, y, z);
    tmp.scale.set(w, h, d);
    tmp.rotation.y = angle;
    tmp.updateMatrix();
    m.setMatrixAt(i, tmp.matrix);
    if (color) m.setColorAt(i, new T.Color(color));
  });
  parent.add(m);
  return m;
}
function texture(n, fn) {
  let c = document.createElement("canvas");
  c.width = c.height = n;
  fn(c.getContext("2d"), n);
  let t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}
const ao = texture(128, (c) => {
  let g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "#112639c9");
  g.addColorStop(1, "#11263900");
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
});
const shadow = flat(0xffffff, {
  map: ao,
  transparent: true,
  depthWrite: false,
  opacity: 0.77,
});
function shade(x, z, w, d, y = 0.004, parent) {
  let m = mesh(new T.PlaneGeometry(w, d), shadow, x, y, z, parent);
  m.rotation.x = -pi / 2;
  return m;
}
const tile = texture(256, (c, n) => {
  c.fillStyle = "#959e99";
  c.fillRect(0, 0, n, n);
  c.strokeStyle = "#768684";
  c.lineWidth = 2;
  c.strokeRect(0, 0, n, n);
  let seed = 89;
  function rnd() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  for (let i = 0; i < 12000; i++) {
    c.fillStyle = i % 2 ? "#35403a12" : "#e4efe51a";
    c.fillRect(rnd() * n, rnd() * n, 2, 2);
  }
});
tile.wrapS = tile.wrapT = T.RepeatWrapping;
tile.repeat.set(15, 10);
box(9, 0.06, 6, paint(0xffffff, { map: tile }), 0, -0.03, 0).receiveShadow =
  true;
box(9, 0.06, 6, white, 0, 3.23, 0);
const walls = [];
for (let i = 0; i < 4; i++) {
  let g = group(),
    w = i < 2 ? 9 : 6;
  g.position.set(
    i < 2 ? 0 : i == 2 ? -4.54 : 4.54,
    0,
    i < 2 ? (i ? -3.04 : 3.04) : 0,
  );
  if (i >= 2) g.rotation.y = pi / 2;
  for (let [h, y, m, d] of [
    [1.2, 0.6, green, 0.08],
    [2, 2.2, white, 0.08],
    [0.045, 1.2, trim, 0.12],
    [0.105, 0.055, steel, 0.12],
  ])
    box(w, h, d, m, 0, y, 0, g);
  walls.push(g);
}
const lines = [];
for (let z of [-2.94, 2.94]) {
  for (let x of [-3.52, -1.8, 0, 1.8, 3.55])
    lines.push([x, 1.61, z, 0.012, 3.16, 0.009]);
}

for (let x = -4.5; x <= 4.51; x += 0.6)
  lines.push([x, 3.198, 0, 0.009, 0.003, 6]);
for (let z = -3; z <= 3.01; z += 0.6)
  lines.push([0, 3.198, z, 9, 0.003, 0.009]);
batch(cube, trim, lines);
for (let x of [-2.7, 0, 2.7]) {
  box(1.65, 0.06, 0.45, steel, x, 3.16, 0);
  box(1.6, 0.02, 0.41, flat(0xf5fcff), x, 3.124, 0);
}
let stripe = paint(0xd3b25e);
box(0.085, 0.002, 4.2, stripe, 0, 0.002, 0.9);
box(4.1, 0.002, 0.085, stripe, 2, 0.002, -1.2);
function door(parent, x, z) {
  box(1.02, 2.14, 0.06, steel, x, 1.07, z, parent);
  box(0.94, 2.1, 0.075, paint(0x73928f), x, 1.05, z, parent);
  box(0.22, 0.22, 0.083, trim, x, 1.57, z, parent);
  box(0.14, 0.035, 0.14, dark, x + 0.32, 1, z, parent);
}
for (let x of [-2.55, -1.3]) door(walls[1], x, 0.074);

box(1.65, 0.55, 0.12, dark, 0, 2.4, 0.15, walls[1]);
box(1.56, 0.46, 0.13, flat(0x10232a), 0, 2.4, 0.16, walls[1]);
const sky = texture(512, (ctx, n) => {
  let g = ctx.createLinearGradient(0, 0, 0, n);
  g.addColorStop(0, "#badbfa");
  g.addColorStop(0.66, "#fffefa");
  g.addColorStop(1, "#fff4dd");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, n, n);
  for (let i = 0; i < 60; i++) {
    ctx.fillStyle = "#718e9e24";
    ctx.beginPath();
    ctx.ellipse(
      i * 9,
      514 - 32 * Math.sin(i * 0.21) - 16 * Math.sin(i),
      21,
      39,
      0,
      0,
      pi * 2,
    );
    ctx.fill();
  }
});
const windowLight = flat(0xffedcd, { map: sky });
box(0.09, 0.78, 2.6, steel, -4.46, 2.6, 0);
box(0.12, 0.67, 2.48, windowLight, -4.45, 2.6, 0);
for (let z of [-0.64, 0, 0.64]) box(0.15, 0.7, 0.03, trim, -4.45, 2.6, z);
box(0.25, 0.05, 2.75, trim, -4.4, 2.21, 0);
const ray = flat(0xffdb9c, {
  transparent: true,
  opacity: 0.35,
  blending: T.AdditiveBlending,
  depthWrite: false,
});
let sunbeam = group();
for (let i = -2; i <= 2; i++)
  box(4.8, 0.001, 0.29, ray, 0, 0.006, i * 0.325, sunbeam);
const key = new T.DirectionalLight(0xffefce, 1.4);
scene.add(key);
r.shadowMap.enabled = true;
r.shadowMap.autoUpdate = false;
r.shadowMap.type = T.PCFShadowMap;
key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
Object.assign(key.shadow.camera, {
  left: -5,
  right: 5,
  top: 5,
  bottom: -5,
  near: 0.1,
  far: 16,
});
key.shadow.camera.updateProjectionMatrix();
key.shadow.bias = -0.0004;
key.shadow.normalBias = 0.009;
const hemi = new T.HemisphereLight(0xeaf5ff, 0xbcb9ac, 1.84);
scene.add(hemi);
const fill = new T.DirectionalLight(0xddeaff, 0.57);
fill.position.set(1, 4, -3);
scene.add(fill);
let lastLight = -1;
function light(t) {
  if (lastLight === t) return;
  lastLight = t;
  r.shadowMap.needsUpdate = true;
  let u = t * t * (3 - 2 * t),
    a = (u - 0.5) * 1.22,
    col = new T.Color(0xffb482)
      .lerp(new T.Color(0xfff9e3), Math.sin(pi * u))
      .lerp(new T.Color(0xf58956), u * u);
  key.color.copy(col);
  key.position.set(-5, 3.8 + Math.sin(pi * u) * 3, 5 * Math.sin(a));
  windowLight.color.copy(col);
  ray.color.copy(col);
  sunbeam.rotation.y = a;
  sunbeam.position.set(-4.44 + 2.4 * Math.cos(a), 0, -2.4 * Math.sin(a));
}
const seating = group();
const perforated = texture(64, (c) => {
  c.fillStyle = "#fff";
  c.fillRect(0, 0, 64, 64);
  c.fillStyle = "#586578";
  c.beginPath();
  c.arc(32, 32, 10, 0, pi * 2);
  c.fill();
});
perforated.wrapS = perforated.wrapT = T.RepeatWrapping;
perforated.repeat.set(17, 13);
let benches = [],
  legs = [],
  people = [];
for (let [i, z] of [-1.65, -0.6, 0.45, 1.7].entries())
  for (let x of [-1.45, 1.45]) {
    benches.push([x, 0.415, z, 1.65, 0.07, 0.435]);
    shade(x, z, 2.45, 1.1, 0.004, seating);
    for (let dx of [-0.64, 0.64])
      legs.push(
        [x + dx, 0.205, z, 0.063, 0.41, 0.32],
        [x + dx, 0.026, z, 0.1, 0.05, 0.43],
      );
    legs.push([x, 0.35, z, 1.56, 0.055, 0.31]);
    for (let dx of [-0.55, 0, 0.55]) {
      if (
        (i === 3 && x > 0) ||
        (i === 2 && Math.abs(x + dx) < 1) ||
        (i === 1 && x < 0 && dx === 0)
      )
        continue;
      people.push([
        x + dx,
        0,
        z,
        0.91 + Math.cos(people.length * 3) * 0.08,
        1,
        1,
        Math.sin(i + x + dx) * 0.16,
        [0x657b89, 0x839697, 0x687c82, 0x92a6ac][people.length % 4],
      ]);
    }
  }
batch(cube, paint(0x5b7a99, { map: perforated }), benches, seating);
batch(cube, steel, legs, seating);
for (let i = 0; i < 5; i++)
  box(
    0.009,
    0.003,
    0.093,
    dark,
    -1.45 + (i % 2) * 0.012,
    0.452,
    -0.77 + 0.084 * i,
    seating,
  ).rotation.y = i % 2 ? 0.32 : -0.32;
function paper(sitting) {
  let s = new T.Shape();
  s.moveTo(-0.16, 0);
  const base = sitting ? 0.46 : 0.79;
  s.lineTo(-0.17, base);
  s.quadraticCurveTo(-0.34, base + 0.51, -0.105, base + 0.53);
  s.lineTo(-0.09, base + 0.56);
  s.bezierCurveTo(-0.24, base + 0.91, 0.24, base + 0.91, 0.09, base + 0.56);
  s.lineTo(0.105, base + 0.53);
  s.quadraticCurveTo(0.34, base + 0.51, 0.17, base);
  s.lineTo(0.16, 0);
  s.lineTo(0.04, 0);
  s.lineTo(0, base * 0.84);
  s.lineTo(-0.04, 0);
  s.closePath();
  let geo = new T.ShapeGeometry(s, 9);
  geo.computeBoundingBox();
  geo.scale(1, (sitting ? 1.32 : 1.65) / geo.boundingBox.max.y, 1);
  let pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let y = pos.getY(i);
    pos.setZ(i, sitting && y < 0.55 ? -0.27 : 0);
  }
  geo.computeVertexNormals();
  return geo;
}
const cut = paint(0xffffff, { side: T.DoubleSide }),
  stand = paper(false);
const spectators = batch(paper(true), cut, people, seating);
spectators.castShadow = true;
box(0.4, 0.95, 2.46, steel, 3.94, 0.475, -1.23);
box(0.74, 0.075, 2.6, trim, 3.91, 0.98, -1.23);
box(
  0.035,
  1.23,
  2.38,
  flat(0x94c9dc, { transparent: true, opacity: 0.21 }),
  3.96,
  1.75,
  -1.23,
);
for (let z of [-2.45, 0]) box(0.05, 1.45, 0.048, steel, 3.96, 1.67, z);
mesh(
  stand,
  paint(0x667781, { side: T.DoubleSide }),
  4.19,
  0,
  -1.22,
).rotation.y = -pi / 2;
box(1.25, 0.82, 0.05, steel, 2.6, 1.75, -2.93);
for (let i = 0; i < 4; i++)
  box(
    0.23,
    0.37,
    0.02,
    i % 2 ? white : trim,
    2.17 + i * 0.29,
    1.76,
    -2.89,
  ).rotation.z = Math.sin(i * 4) * 0.07;
const matColors = [0xd89671, 0x80acac, 0xd3ba76, 0x91a995];
batch(
  cube,
  paint(0xffffff),
  Array.from({ length: 9 }, (_, i) => [
    -4.05 + (i % 3) * 0.43,
    0.017,
    -2.45 + Math.floor(i / 3) * 0.43,
    0.42,
    0.034,
    0.42,
    0,
    matColors[i % 4],
  ]),
);
batch(
  cube,
  paint(0xffffff),
  Array.from({ length: 7 }, (_, i) => [
    -3.7 + Math.floor(i / 3) * 0.19,
    0.114 + 0.16 * (i % 3),
    -1.96,
    0.16,
    0.16,
    0.16,
    i * 0.2,
    matColors[(i + 1) % 4],
  ]),
);
for (let [x, z] of [
  [-3.9, 2.24],
  [3.84, 2.25],
]) {
  shade(x, z, 1, 1);
  mesh(new T.CylinderGeometry(0.23, 0.16, 0.39, 12), trim, x, 0.2, z);
  for (let i = 0; i < 8; i++) {
    let l = mesh(
      new T.SphereGeometry(1, 7, 5),
      paint(i % 2 ? 0x577a64 : 0x709374),
      x + Math.sin(i * 2.4) * 0.12,
      0.6 + i * 0.043,
      z + Math.cos(i * 2.4) * 0.12,
    );
    l.scale.set(0.076, 0.35, 0.07);
    l.rotation.z = 0.7 * Math.sin(i * 2.4);
    l.rotation.x = 0.7 * Math.cos(i * 2.4);
  }
}

// ---------- walk scene ----------
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const ease=(x)=>{x=clamp(x);return x*x*(3-2*x)};
const span=(t,a,b)=>ease((t-a)/(b-a));
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
const END=30;
let lang="en"; try{ lang=localStorage.getItem("sophia-lang")||(navigator.language||"en").slice(0,2); }catch{} if(!TEXT[lang]) lang="en";
let L=TEXT[lang], playKey="loading";
function setPlay(k){ playKey=k; const el=$("#play"); el.textContent=L[k]; el.dataset.icon=k==="pause"?"pause":k==="replay"?"replay":"play"; }
scene.add(cam); light(0.5);

// queue panel as a texture, so it folds together with the room
const panel=texture(256,(c,n)=>{c.fillStyle="#10232a";c.fillRect(0,0,n,n);c.fillStyle="#7df0c0";c.font="bold 64px monospace";c.textAlign="center";c.textBaseline="middle";c.save();c.translate(128,128);c.scale(1,3);c.fillText("P-012",0,0);c.restore();});
mesh(new T.PlaneGeometry(1.5,0.44),flat(0xffffff,{map:panel}),0,2.4,-2.795);

// first person paws (stylised placeholder, Sophia palette)
const cream=paint(0xf0e2d2,{emissive:0x3a3028}), indigo=paint(0x2b2f8f,{emissive:0x0c0c30}), pad=paint(0xd99a9a,{emissive:0x2a1414});
// one furry arm: shoulder, elbow, thin wrist and the jagged indigo "glove" of her coat
const ELBOW=(side)=>V(side*0.008,-0.18,0.012);
function armFur(g,side){
  const path=new T.CatmullRomCurve3([V(side*0.014,-0.46,0.05),V(side*0.011,-0.31,0.03),ELBOW(side),V(side*0.003,-0.09,0.004),V(0,0.012,0)],false,"catmullrom",0.6);
  const R=[[0,0.054],[0.3,0.05],[0.55,0.047],[0.74,0.039],[0.9,0.03],[1,0.033]];
  const radius=(u)=>{let i=1; while(u>R[i][0]) i++; const [a,x]=R[i-1],[b,y]=R[i]; return x+(y-x)*ease((u-a)/(b-a));};
  const NU=90,NV=28, pos=[],col=[],idx=[], frames=path.computeFrenetFrames(NU,false);
  const light=new T.Color(0xf0e2d2), dk=new T.Color(0x2b2f8f);
  for(let i=0;i<=NU;i++){ const u=i/NU, c=path.getPointAt(u);
    for(let j=0;j<=NV;j++){ const a=(j%NV)/NV*pi*2, h=Math.abs(Math.sin((j%NV)*12.9898)*43758.5453)%1, lockPhase=(u*(9+3*h)+h*7)%1, tuft=(lockPhase**3)*0.06*(0.3+h), rr=radius(u)*(1+tuft);
      const p=c.clone().addScaledVector(frames.normals[i],Math.cos(a)*rr).addScaledVector(frames.binormals[i],Math.sin(a)*rr); pos.push(p.x,p.y,p.z);
      const k=u>0.69+[0.03,0,0.012,0][(j%NV)%4]?dk:light; col.push(k.r,k.g,k.b); } }
  for(let i=0;i<NU;i++) for(let j=0;j<NV;j++){const a=i*(NV+1)+j,b=a+NV+1; idx.push(a,b,a+1,b,b+1,a+1);}
  const geo=new T.BufferGeometry(); geo.setAttribute("position",new T.Float32BufferAttribute(pos,3)); geo.setAttribute("color",new T.Float32BufferAttribute(col,3)); geo.setIndex(idx); geo.computeVertexNormals();
  g.add(new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,emissive:0x1a1618,side:T.DoubleSide})));
  const lock=(at,dir,len,rad,mat)=>{const d=V(...dir).normalize(), m=mesh(new T.ConeGeometry(rad,len,8),mat,0,0,0,g); m.position.copy(at).addScaledVector(d,len*0.35); m.quaternion.setFromUnitVectors(V(0,1,0),d);};
  for(const [dx,dz] of [[0.9,0.1],[0.6,0.6],[0.6,-0.5]]) lock(ELBOW(side).add(V(side*0.03*dx,0,0.03*dz)),[side*dx*0.5,-1,dz*0.5],0.04,0.012,cream); // elbow tuft
  for(const [dx,dz] of [[1,0],[-1,0],[0.5,0.8],[-0.5,0.8]]) lock(V(side*0.008+dx*0.028,-0.062,dz*0.026),[dx*0.35,-1,dz*0.35],0.045,0.012,indigo);
}
function paw(side){
  const g=new T.Group(), hand=new T.Group();
  armFur(g,side); g.add(hand);
  const palm=mesh(new T.SphereGeometry(0.046,22,16),indigo,0,0.032,0,hand); palm.scale.set(1.06,1.14,0.72);
  for(let i=0;i<4;i++){const a=(i-1.5)*0.4; const toe=mesh(new T.SphereGeometry(0.018,16,12),indigo,Math.sin(a)*0.046,0.042+Math.cos(a)*0.042,0.002,hand);toe.scale.set(1,1.25,0.95);
    mesh(new T.SphereGeometry(0.0072,10,8),pad,Math.sin(a)*0.044,0.042+Math.cos(a)*0.044,-0.017,hand);}
  const thumb=mesh(new T.SphereGeometry(0.018,14,10),indigo,-side*0.048,0.024,0,hand); thumb.scale.set(0.9,1.35,0.9); thumb.rotation.z=side*0.75;
  const main=mesh(new T.SphereGeometry(0.021,14,10),pad,0,0.02,-0.029,hand); main.scale.set(1.15,0.9,0.4);
  g.userData.side=side; g.userData.hand=hand; cam.add(g); return g;
}
const paws=[paw(-1),paw(1)];
// her own body as seen from above, in the same style and palette as the paws (-z is forward)
const body=(()=>{ const g=new T.Group(), gold=flat(0xffc357);
  const ball=(rad,mat,x,y,z,sx=1,sy=1,sz=1,to=g)=>{const m=mesh(new T.SphereGeometry(rad,26,18),mat,x,y,z,to); m.scale.set(sx,sy,sz); return m;};
  const bar=(rad,mat,a,b,to=g)=>{const d=b.clone().sub(a), m=mesh(new T.CapsuleGeometry(rad,d.length(),6,16),mat,0,0,0,to); m.position.copy(a).addScaledVector(d,0.5); m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize()); return m;};
  ball(0.11,cream,0,0.62,0.09,1.05,1.2,0.75);             // chest
  ball(0.12,cream,0,0.45,0.1,1.1,1.15,0.85);              // belly and hips
  for(const s of [-1,1]){ bar(0.034,cream,V(s*0.12,0.66,0.08),V(s*0.21,0.47,0.02)); bar(0.036,indigo,V(s*0.21,0.47,0.02),V(s*0.23,0.4,-0.01)); ball(0.048,indigo,s*0.232,0.385,-0.02,1,1.1,1); }
  g.userData.legs=[-1,1].map((s)=>{ const l=new T.Group(); l.position.set(s*0.085,0.36,0.07); l.userData.side=s; g.add(l);
    bar(0.058,cream,V(0,0.02,0),V(s*0.01,-0.17,-0.07),l); bar(0.043,indigo,V(s*0.01,-0.17,-0.07),V(s*0.012,-0.3,-0.1),l);
    ball(0.062,indigo,s*0.012,-0.318,-0.15,1,0.65,1.35,l);
    for(let i=0;i<4;i++){const a=(i-1.5)*0.45; ball(0.025,indigo,s*0.012+Math.sin(a)*0.058,-0.33,-0.165-Math.cos(a)*0.065,1,0.85,1.25,l);}
    return l; });
  const curve=[[0,0.4,0.2,0.08],[0.12,0.38,0.3,0.11],[0.25,0.42,0.32,0.13],[0.35,0.52,0.26,0.12],[0.39,0.63,0.19,0.09],[0.37,0.72,0.14,0.055]];
  curve.forEach(([x,y,z,rad],i)=>ball(rad,i<2?cream:indigo,x,y,z));
  for(const [x,y,z] of [[0.25,0.55,0.32],[0.34,0.64,0.24],[0.39,0.72,0.17]]) ball(0.018,gold,x,y,z);
  shade(0,-0.02,0.7,0.6,0.007,g);
  g.visible=false; scene.add(g); return g;
})();

// nods to a certain 1980s laboratory: observation mirror, cameras, a painted rainbow and a subject number
function card(w,h,draw){const c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d"),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;}
box(2.7,1.08,0.03,steel,0,1.66,-0.055,walls[0]);
const glass=(tex,z,more={})=>{const m=mesh(new T.PlaneGeometry(2.56,0.94),flat(0xffffff,{map:tex,...more}),0,1.66,z,walls[0]); m.rotation.y=pi; return m;};
glass(card(512,190,(c,w,h)=>{const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,"#1c2b33");g.addColorStop(.45,"#4a616c");g.addColorStop(.55,"#22333c");g.addColorStop(1,"#131f27");c.fillStyle=g;c.fillRect(0,0,w,h);}),-0.072);
const watchers=glass(card(512,190,(c,w,h)=>{c.fillStyle="#bfd6c8";c.fillRect(0,0,w,h);c.fillStyle="#16252b";for(const [x,y,k] of [[110,78,1],[250,62,1.15],[390,84,.95]]){c.beginPath();c.arc(x,y,26*k,0,7);c.fill();c.fillRect(x-44*k,y+30*k,88*k,160);}
  c.fillStyle="#f4f1e6";c.fillRect(268,128,44,56);}),-0.074,{transparent:true,opacity:0,depthWrite:false});
const stencil=mesh(new T.PlaneGeometry(0.66,0.3),flat(0xffffff,{map:card(256,116,(c,w,h)=>{c.fillStyle="#24343f";c.font="bold 96px monospace";c.textAlign="center";c.textBaseline="middle";c.fillText("012",w/2,h/2);}),transparent:true}),0,2.52,-0.05,walls[0]); stencil.rotation.y=pi;
["#c8574d","#dd9448","#d9c455","#6fa56b","#5c7fae"].forEach((col,i)=>mesh(new T.TorusGeometry(0.95-i*0.062,0.031,6,48,pi),paint(col),-1.92,2.19,0.05,walls[1]));
const recs=[];
for(const [wall,x,z,dir] of [[walls[1],3.55,0.16,1],[walls[0],-3.3,-0.16,-1]]){ box(0.06,0.06,0.14,steel,x,2.86,z-dir*0.07,wall); box(0.17,0.13,0.28,dark,x,2.82,z+dir*0.06,wall).rotation.x=dir*0.3;
  mesh(new T.CylinderGeometry(0.045,0.045,0.07,14),dark,x,2.775,z+dir*0.21,wall).rotation.x=pi/2; recs.push(mesh(new T.SphereGeometry(0.016,10,8),flat(0xff3b30),x+0.055,2.87,z+dir*0.2,wall)); }
const gridTex=texture(128,(c,n)=>{c.fillStyle="#dde9e8";c.fillRect(0,0,n,n);c.strokeStyle="#8fa9ac";c.lineWidth=5;c.strokeRect(0,0,n,n);});
gridTex.wrapS=gridTex.wrapT=T.RepeatWrapping;
const tiling=walls.map((g,i)=>{const w=i<2?9:6, t=gridTex.clone(); t.repeat.set(w/0.3,3.2/0.3); const m=mesh(new T.PlaneGeometry(w,3.2),flat(0xffffff,{map:t,transparent:true,opacity:0,depthWrite:false}),0,1.6,(i===0||i===3)?-0.064:0.064,g); if(i===0||i===3) m.rotation.y=pi; return m;});
const warm={sky:new T.Color(0xeaf5ff),ground:new T.Color(0xbcb9ac)}, cold={sky:new T.Color(0xbfe4ff),ground:new T.Color(0x56717a)};
function labMode(k,t){ // 0 = waiting room, 1 = the laboratory she half remembers
  const dip=reduced||k<=0?0:Math.pow(Math.max(0,Math.sin(t*4.4)*Math.sin(t*1.7)),6)*k;
  hemi.color.copy(warm.sky).lerp(cold.sky,k); hemi.groundColor.copy(warm.ground).lerp(cold.ground,k); hemi.intensity=1.84*(1-0.22*k-0.4*dip);
  key.intensity=1.4*(1-0.75*k); tiling.forEach((m)=>m.material.opacity=0.82*k); watchers.material.opacity=k*(1-dip);
  recs.forEach((m)=>m.visible=Math.sin((t||clock)*3.2)>-0.35); }

// memories: short, soft, drawn on a 2D layer
const mem=$("#mem"), mc=mem.getContext("2d");
const memories=[
 (c,w,h,u)=>{c.fillStyle="#f3ecda";c.save();c.translate(w/2,h/2);c.rotate(-0.06);c.fillRect(-u*.3,-u*.2,u*.6,u*.4);c.fillStyle="#1d2a3a";c.font=`bold ${u*.14}px monospace`;c.fillText("N-047",0,0);c.restore();},
 (c,w,h,u)=>{c.fillStyle="#e8b04a";c.beginPath();c.arc(w/2-u*.05,h/2,u*.2,0,7);c.fill();c.fillStyle="#394665";c.beginPath();c.arc(w/2+u*.09,h/2-u*.03,u*.18,0,7);c.fill();},
 (c,w,h,u)=>{["#d89671","#80acac","#d3ba76","#91a995"].forEach((col,i)=>{c.save();c.translate(w/2+(i%2?1:-1)*u*.02*i,h/2+u*.22-i*u*.13);c.rotate((i-1.5)*.07);c.fillStyle=col;c.fillRect(-u*.07,-u*.06,u*.14,u*.12);c.restore();});},
 (c,w,h,u)=>{c.strokeStyle="#bfe0e8";c.lineWidth=u*.012;c.strokeRect(w/2-u*.3,h/2-u*.25,u*.6,u*.5);c.fillStyle="#24343f";c.beginPath();c.ellipse(w/2,h/2+u*.05,u*.07,u*.09,0,0,7);c.fill();for(let i=0;i<4;i++){c.beginPath();c.ellipse(w/2+(i-1.5)*u*.038,h/2-u*.07-(i%3?u*.025:0),u*.017,u*.06,(i-1.5)*.13,0,7);c.fill();}},
 (c,w,h,u)=>{for(let i=-5;i<=5;i++){c.fillStyle="#efe9dc";c.fillRect(w/2+i*u*.075-u*.035,h/2-u*.16,u*.069,u*.32);if((i+9)%7!==2&&(i+9)%7!==6){c.fillStyle="#141a2c";c.fillRect(w/2+i*u*.075+u*.016,h/2-u*.16,u*.04,u*.19);}}},
];
memories.splice(1,0,(c,w,h,u)=>{c.strokeStyle="#cfe3e0";c.lineWidth=u*.008;for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(w/2+i*u*.05,h/2);c.bezierCurveTo(w/2+i*u*.16,h/2-u*.3,w/2+i*u*.04,h*0.1,w/2+i*u*.2,0);c.stroke();}
  c.fillStyle="#e9e4d8";c.beginPath();c.arc(w/2,h/2+u*.06,u*.17,pi,0);c.fill();for(let i=-3;i<=3;i++){c.fillStyle="#46636b";c.beginPath();c.arc(w/2+Math.sin(i*.4)*u*.15,h/2+u*.06-Math.cos(i*.4)*u*.15,u*.016,0,7);c.fill();}c.fillStyle="#cfe3e0";c.font=`bold ${u*.09}px monospace`;c.fillText("012",w/2,h/2+u*.19);});
memories.splice(4,0,(c,w,h,u)=>{c.fillStyle="#7c9295";c.fillRect(w/2-u*.22,h/2-u*.34,u*.44,u*.68);c.fillStyle="#e8f2ee";c.beginPath();c.arc(w/2,h/2-u*.14,u*.085,0,7);c.fill();c.fillStyle="#1c2b33";c.beginPath();c.arc(w/2,h/2-u*.11,u*.038,0,7);c.fill();c.fillRect(w/2+u*.11,h/2+u*.04,u*.06,u*.025);});
const MEM_START=11.3, MEM_STEP=0.4, MEM_LEN=0.3;
function drawMemory(t){
  const w=vp.clientWidth, h=vp.clientHeight, u=Math.min(w,h);
  if(mem.width!==w||mem.height!==h){ mem.width=w; mem.height=h; } else mc.clearRect(0,0,w,h);
  const i=Math.floor((t-MEM_START)/MEM_STEP), local=t-MEM_START-i*MEM_STEP;
  if(i<0||i>=memories.length||local>MEM_LEN) return;
  mc.save(); mc.globalAlpha=Math.sin(pi*local/MEM_LEN)*(reduced?0.6:0.92);
  mc.fillStyle="#101d2c";mc.fillRect(0,0,w,h);mc.textAlign="center";mc.textBaseline="middle";
  mc.beginPath(); memories[i](mc,w,h,u);mc.restore();
}

// paper dissolve: snapshot of the room cut into triangles that crease, crumple and fly
const rt=new T.WebGLRenderTarget(1024,1024,{samples:4}); rt.texture.colorSpace=T.SRGBColorSpace;
const voidScene=new T.Scene(), flatCam=new T.PerspectiveCamera(45,1,0.1,50);
flatCam.position.z=1/Math.tan(22.5*pi/180);
voidScene.background=new T.Color(0x0d0f2a);
let seed=7; const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const starGeo=new T.BufferGeometry(); starGeo.setAttribute("position",new T.Float32BufferAttribute(Array.from({length:1800},()=>[(rnd()-.5)*26,(rnd()-.4)*14,-1-rnd()*19]).flat(),3));
voidScene.add(new T.Points(starGeo,new T.PointsMaterial({color:0xffd98a,size:0.022})));
const paperMat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{map:{value:rt.texture},k:{value:0}},
 vertexShader:`attribute float shade; attribute float amount; varying vec2 v; varying float s; varying float a; void main(){v=uv;s=shade;a=amount;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform sampler2D map; varying vec2 v; varying float s; varying float a;
 float h(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);}
 void main(){vec3 room=texture2D(map,v).rgb; vec3 sheet=vec3(.86,.83,.74)+(h(floor(v*700.))-.5)*.05;
 vec3 c=mix(room,sheet,clamp(a*1.7,0.,.93)); c*=mix(1.,s,clamp(a*4.,0.,1.)); gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`});
let pieces=[], sheetGeo, sheet, group_;
function buildSheet(aspect){
  if(sheet) voidScene.remove(sheet);
  if(sheetGeo) sheetGeo.dispose();
  seed=31; pieces=[];
  const nx=aspect>1?8:4, ny=aspect>1?5:8, grid=[];
  for(let j=0;j<=ny;j++){grid.push([]);for(let i=0;i<=nx;i++){const jx=i&&i<nx?(rnd()-.5)*.6:0, jy=j&&j<ny?(rnd()-.5)*.6:0;grid[j].push([(i+jx)/nx,(j+jy)/ny]);}}
  const uvs=[];
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=grid[j][i],b=grid[j][i+1],c=grid[j+1][i+1],d=grid[j+1][i];
    for(const big of ((i+j)%2?[[a,b,d],[b,c,d]]:[[a,b,c],[a,c,d]])){
      const cu=[(big[0][0]+big[1][0]+big[2][0])/3,(big[0][1]+big[1][1]+big[2][1])/3], lift=(rnd()-.5)*.5;
      for(let e=0;e<3;e++){ const tri=[big[e],big[(e+1)%3],cu];
      const pts=tri.map(([u,v])=>V((u*2-1)*aspect,v*2-1,0)); const mid=V(); for(const [u,v] of big) mid.add(V((u*2-1)*aspect/3,(v*2-1)/3,0));
      if(e===0) group_ = {delay:Math.hypot(mid.x/aspect,mid.y)*-2.2+3.1+rnd()*.9,axis:pts[1].clone().sub(pts[0]).normalize(),spin:(rnd()-.5)*7,drift:V((rnd()-.5)*1.6,-.4-rnd()*1.4,(rnd()-.3)*1.2),jag:new Map()};
      pieces.push({pts,mid,...group_, jag:tri.map(([u,v])=>{const key=u.toFixed(4)+v.toFixed(4); if(!group_.jag.has(key)) group_.jag.set(key,V((rnd()-.5)*.3,(rnd()-.5)*.3,(rnd()-.5)*.45)); return group_.jag.get(key);})});
      pieces[pieces.length-1].lift=lift; pieces[pieces.length-1].face=e;
      uvs.push(...tri.flat());
    }}}
  sheetGeo=new T.BufferGeometry();
  sheetGeo.setAttribute("position",new T.BufferAttribute(new Float32Array(pieces.length*9),3));
  sheetGeo.setAttribute("uv",new T.Float32BufferAttribute(uvs,2));
  sheetGeo.setAttribute("shade",new T.BufferAttribute(new Float32Array(pieces.length*3),1));
  sheetGeo.setAttribute("amount",new T.BufferAttribute(new Float32Array(pieces.length*3),1));
  sheet=new T.Mesh(sheetGeo,paperMat); sheet.frustumCulled=false; sheet.visible=!inVoid; voidScene.add(sheet);
}
function foldSheet(x){ // x = seconds since the dissolve began
  const P=sheetGeo.attributes.position, S=sheetGeo.attributes.shade, A=sheetGeo.attributes.amount;
  pieces.forEach((q,n)=>{
    const age=x-q.delay, crease=span(age,0,1.1), ball=span(age,.9,2.2), go=clamp((age-1.5)/3);
    const rot=new T.Quaternion().setFromAxisAngle(q.axis,crease*((q.pts[0].x>0)?1.1:-1.1)+go*go*q.spin);
    q.pts.forEach((p,k)=>{
      const v=p.clone().sub(q.mid).addScaledVector(q.jag[k],ball).multiplyScalar(1-.34*ball).applyQuaternion(rot).add(q.mid);
      if(k===2) v.z+=q.lift*ball*(1-go);
      v.addScaledVector(q.drift,go*go*3.2); P.setXYZ(n*3+k,v.x,v.y,v.z);
      S.setX(n*3+k,[1.14,.66,.9][q.face]); A.setX(n*3+k,crease);
    });
  });
  P.needsUpdate=S.needsUpdate=A.needsUpdate=true;
}
// origami birds that rise from the void
const birds=[];
function bird(memory=false){
  const tri=[[0,0,.32, -.04,0,-.1, .04,0,-.1],[0,0,.12, -.46,.16,-.04, 0,0,-.08],[0,0,.12, .46,.16,-.04, 0,0,-.08],[0,0,-.06, 0,.22,-.34, 0,-.02,-.02]];
  const g=new T.Group();
  // The surviving memory has a shorter right fold and a darker crease: one recognizable physical bird.
  if(memory) tri[2][3]=0.40;
  const colors=memory?[0xd6ac58,0xba8a3b,0xe8c987,0x93682d]:[0xffc357,0xe8a23c,0xffd785,0xc9862f];
  tri.forEach((a,i)=>{const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(a,3));const m=new T.Mesh(geo,new T.MeshBasicMaterial({color:colors[i],side:T.DoubleSide,transparent:true}));g.add(m);});
  voidScene.add(g);return g;
}
for(let i=0;i<11;i++) birds.push({g:bird(i===0),x:(rnd()-.5)*2.6,y:-1.1-rnd()*.9,z:-.4-rnd()*1.8,sp:.3+rnd()*.22,ph:rnd()*7,s:.55+rnd()*.45});
const memoryBird=birds[0].g;
function birdOpacity(g,opacity){
  g.visible=opacity>0;
  g.children.forEach(m=>{m.material.opacity=opacity;m.material.depthWrite=opacity>=0.999;});
}
function returnBirdsToVoid(){
  birds.forEach(b=>{if(b.g.parent!==voidScene)voidScene.add(b.g);birdOpacity(b.g,1);});
}
function carryMemory(x,y,z,h,t){
  if(memoryBird.parent!==voidScene)voidScene.add(memoryBird);
  birds.slice(1).forEach(b=>birdOpacity(b.g,0));
  birdOpacity(memoryBird,1);
  const forward=V(-Math.sin(h),0,-Math.cos(h)),right=V(Math.cos(h),0,-Math.sin(h));
  memoryBird.position.set(x,y+0.64+(reduced?0:Math.sin(t*1.4)*0.035),z).addScaledVector(forward,0.58).addScaledVector(right,0.43);
  memoryBird.rotation.set(0,h+pi,0);memoryBird.scale.setScalar(0.36);
  memoryBird.children[1].rotation.z=0.12;memoryBird.children[2].rotation.z=-0.08;
}

// ---------- Sophia (clean mascot v1.6.1) ----------
const K=1.5, EYE=1.0;
const fox=new T.Group(); scene.add(fox); fox.visible=false;
let B={}, rest=new Map(), faces=[], tailGlow=new Map(), ready=false; const RIG={};
const tailLight=new T.PointLight(0xffc04a,0,4.5,1.4); scene.add(tailLight);
const flare=texture(64,(c)=>{const g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,"#ffe9a8");g.addColorStop(.35,"#ffc04a88");g.addColorStop(1,"#ffc04a00");c.fillStyle=g;c.fillRect(0,0,64,64);});
const flares=[0,1,2].map(()=>{const f=new T.Sprite(new T.SpriteMaterial({map:flare,transparent:true,opacity:0,depthWrite:false,depthTest:false,blending:T.AdditiveBlending}));scene.add(f);return f;});
// 2.5 pulses per second: strong, but under the three-flashes limit
function blinkTail(amount,time){
  const wave=reduced?0.6:Math.pow(0.5+0.5*Math.sin(time*2*pi*2.5),2), k=amount*wave;
  tailGlow.forEach((base,m)=>{m.emissiveIntensity=base*(1+amount*(wave*6-0.6));});
  tailLight.intensity=k*3.2;
  ["Tail_02","Tail_04","Tail_06"].forEach((n,i)=>{const b=B["POC_"+n]; if(!b) return; b.getWorldPosition(flares[i].position); flares[i].scale.setScalar(0.38+0.3*k); flares[i].material.opacity=fox.visible?k*0.55:0; if(i===1) tailLight.position.copy(flares[i].position);});
}
function useRig(name){ const rig=RIG[name]; if(!rig) return;
  // every scene starts unbuckled; only the chair scene straps her in
  if(RIG.flight) RIG.flight.helmet.visible=false; RIG.flight?.dressing.set(1); if(grin) grin.visible=false; ({B,rest,faces,tailGlow}=rig); for(const k in RIG) RIG[k].model.visible=RIG[k]===rig; }
// Two suited rigs from the same kit: the white one with its helmet for the launch,
// and the blue flight uniform for the deck and the film scenes.
let own=false;
function setupSuit(g){
  own=wearMascotBody(T,g.scene,RIG.mascot.model);
  const flight=cloneRig(g.scene);
  flight.traverse((o)=>{ if(o.isMesh&&o.material.name==="tripo_mat_315c0594") o.material=o.material.clone(); });
  addSuit("suit",g.scene,new T.Color().setRGB(0.037,0.055,0.112));
  addSuit("flight",flight,new T.Color(CLOTH));
}
function addSuit(name,model,nylon){
  const rig={model,B:{},rest:new Map(),faces:[],tailGlow:new Map()};
  closeFlightSuit(model,nylon,name==="flight"?new T.Color(0x252d63):null);
  model.traverse((o)=>{ if(o.isMesh){ o.frustumCulled=false; if(o.morphTargetDictionary) rig.faces.push(o); for(const m of [].concat(o.material)) if(/TailConstellation/i.test(m.name)) rig.tailGlow.set(m,m.emissiveIntensity);
      if(o.name.startsWith("Helmet_Glass")){ const v=o.material; v.side=T.FrontSide; v.transparent=true; v.depthWrite=false; v.opacity=0.16; } }
    if(o.isBone){ rig.B[o.name.replace(/^mixamorig:?/,"")]=o; rig.rest.set(o,o.quaternion.clone()); } });
  model.scale.setScalar(K); const holder=new T.Group(); holder.add(model); fox.add(holder); const keep=[fox.position.clone(),fox.rotation.clone()]; fox.position.set(0,0,0); fox.rotation.set(0,0,0); fox.updateMatrixWorld(true);
  const bb=new T.Box3().setFromObject(model,true); model.position.y=-bb.min.y; fox.updateMatrixWorld(true); const hips=wp(rig.B.Hips); model.position.x-=hips.x; model.position.z-=hips.z;
  model.updateMatrixWorld(true); if(name==="flight"){ dressFlightUniform(T,model,rig.B,card); rig.helmet=buildHelmetBubble(T,model,rig.B); } if(!own) fixForeheadStar(T,model,rig.B,RIG.mascot.model);
  if(name==="flight"){ rig.empty=emptySuit(T,cloneRig,model); rig.dressing=prepareDressing(T,model,rig.B); const stand=new T.Group(); stand.add(rig.empty); hanger.add(stand); }
  model.visible=false; RIG[name]=rig; fox.position.copy(keep[0]); fox.rotation.copy(keep[1]);
}
function face(w){ const shut=clamp(((w.Blink_Both||0)-0.2)/0.6); w={...w,Blink_Both:shut}; for(const k in w) if(k!=="Blink_Both") w[k]*=1-shut;
  for(const m of faces) for(const [n,i] of Object.entries(m.morphTargetDictionary)) if(!/Blush|Tears/.test(n)) m.morphTargetInfluences[i]=clamp(w[n]||0); }
const loader=new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
const parse=(buffer)=>new Promise((ok,no)=>loader.parse(buffer,"",ok,no));
const noSophia=(e)=>{ $("#cap").textContent="Could not load Sophia."; console.error(e); };
const [mascotFile,rocketFile,astroFile]=[foxData,rocketData,astroData].map((data)=>bytes(data)); // the three she starts with come down together
rocketFile.catch(()=>{}); astroFile.catch(()=>{});
mascotFile.then((buffer)=>loader.parse(buffer,"",async (g)=>{
  g.scene.traverse((o)=>{ if(o.isMesh){o.frustumCulled=false;o.castShadow=true; if(o.morphTargetDictionary) faces.push(o); for(const m of [].concat(o.material)) if(/TailConstellation/i.test(m.name)) tailGlow.set(m,m.emissiveIntensity);} if(o.isBone){B[o.name.replace(/^mixamorig:?/,"")]=o; rest.set(o,o.quaternion.clone());} });
  g.scene.scale.setScalar(K); fox.add(g.scene); fox.updateMatrixWorld(true);
  const box3=new T.Box3().setFromObject(fox,true); g.scene.position.y=-box3.min.y;
  fox.updateMatrixWorld(true); const hips=wp(B.Hips); g.scene.position.x-=hips.x; g.scene.position.z-=hips.z; // the file is not centred
  ready=true; calibrate(); ready=false;
  RIG.mascot={model:g.scene,B,rest,faces,tailGlow}; 
  try{ const [rk,as]=await Promise.all([rocketFile.then(parse),astroFile.then(parse)]); setupRocket(rk); setupSuit(as); }catch(e){ console.error(e); $("#cap").textContent="Could not load the rocket."; return; }
  ready=true; $("#play").disabled=false; setPlay("stand"); draw();
},noSophia)).catch(noSophia);

let sophias=null, sophiasLoad=null, dreamWait=null, concert=null, garden=null; // her other forms, and the two dreams that use them
// they come down only once something is about to need them: the flight, or the rooms
function needSophias(){ return sophiasLoad??=buildSophias(T).then((s)=>(sophias=s),(e)=>{ console.error(e); sophiasLoad=null; return null; }); }
const wp=(o)=>o.getWorldPosition(new T.Vector3()), wq=(o)=>o.getWorldQuaternion(new T.Quaternion());
function turn(bone,qWorld){ // apply a rotation expressed in world axes
  const p=wq(bone.parent); bone.quaternion.premultiply(p.clone().invert().multiply(qWorld).multiply(p)); bone.updateMatrixWorld(true); }
const spin=(bone,axis,a)=>bone&&turn(bone,new T.Quaternion().setFromAxisAngle(axis,a));
function reach(chain,end,target,weight){
  if(weight<=0) return; const start=chain.map((b)=>b.quaternion.clone());
  for(let n=0;n<10;n++) for(const b of chain){const o=wp(b),a=wp(end).sub(o).normalize(),c=target.clone().sub(o).normalize(); turn(b,new T.Quaternion().setFromUnitVectors(a,c));}
  chain.forEach((b,i)=>{b.quaternion.slerpQuaternions(start[i],b.quaternion.clone(),weight);}); chain[chain.length-1].updateMatrixWorld(true);
}
function pose({x,z,h,phase=0,gait=0,hold=0,look=0,sit=0,time=0,mood={},wave=0,slump=0,lift=0,lie=0,ground=0,scratch=0,spread=0,brace=0,contact=0,grip=null,roll=null,arch=0,crane=0,settle=0}){
  const tip=roll??lie; // how far the whole body is still tipped onto its side
  if(!ready) return;
  face({...mood, Blink_Both:Math.max(mood.Blink_Both||0,1-Math.abs((time%3.7)-3.5)/0.09)});
  rest.forEach((q,b)=>b.quaternion.copy(q)); body.visible=false;
  const fwd=V(-Math.sin(h),0,-Math.cos(h)), right=V(Math.cos(h),0,-Math.sin(h)), up=V(0,1,0);
  fox.position.set(x, Math.abs(Math.sin(phase))*0.025*gait+sit*0.1-slump*0.32+lift, z); fox.rotation.set(0,h+pi,0); fox.rotateZ(slump*0.22); fox.updateMatrixWorld(true);
  for(const [side,name] of [[1,"Right"],[-1,"Left"]]){
    const sw=Math.sin(phase)*side*gait;
    spin(B[name+"UpLeg"],right,sw*0.55+sit*1.5);
    spin(B[name+"Leg"],right,-(Math.max(0,Math.cos(phase)*side)*0.8*gait)-sit*1.45);
    spin(B[name+"Foot"],right,sit*0.1);
    // arms rest beside the body, swinging against the legs
    const sh=B[name+"Arm"], hand=B[name+"Hand"]; const o=wp(sh);
    reach([sh],hand,o.clone().addScaledVector(up,-0.3).addScaledVector(right,side*0.13).addScaledVector(fwd,0.03-sw*0.16),1);
  }
  if(spread>0) for(const [side,name] of [[1,"Right"],[-1,"Left"]]){ const o=wp(B[name+"Arm"]); reach([B[name+"ForeArm"],B[name+"Arm"]],B[name+"Hand"],o.clone().addScaledVector(right,side*0.42).addScaledVector(up,0.12).addScaledVector(fwd,0.04),spread); }
  if(wave>0){ const o=wp(B.RightArm), sway=Math.sin(time*8.2)*0.1;
    reach([B.RightArm],B.RightForeArm,o.clone().addScaledVector(right,0.4).addScaledVector(up,-0.14).addScaledVector(fwd,0.05),wave);
    reach([B.RightForeArm],B.RightHand,wp(B.RightForeArm).addScaledVector(up,0.26).addScaledVector(right,0.14+sway).addScaledVector(fwd,0.06),wave); spin(B.Head,fwd,0.1*wave); }
  spin(B.Spine1,right,-0.06*gait-0.12*hold+Math.sin(time*2.1)*0.012);
  spin(B.Neck,up,look*0.3); spin(B.Head,up,look*0.62); spin(B.Head,right,-0.1*hold);
  if(hold>0){ const head=wp(B.Head); const lr=right.clone().applyAxisAngle(up,look*0.9), lf=fwd.clone().applyAxisAngle(up,look*0.9);
    for(const [side,name] of [[1,"Right"],[-1,"Left"]]){
      const t=head.clone().addScaledVector(lr,side*0.162*K).addScaledVector(up,0.045*K).addScaledVector(lf,0.035*K);
      reach([B[name+"ForeArm"],B[name+"Arm"]],B[name+"Hand"],t,hold);
    } }
  if(slump>0){ // knees give way and she folds down, head last
    for(const [side,name] of [[1,"Right"],[-1,"Left"]]){ spin(B[name+"UpLeg"],right,slump*1.35); spin(B[name+"UpLeg"],up,side*slump*0.35); spin(B[name+"Leg"],right,-slump*0.45); }
    spin(B.Spine1,right,-0.28*slump); spin(B.Neck,right,-0.25*slump); spin(B.Head,right,-0.4*slump); spin(B.Head,fwd,0.3*slump); spin(B.POC_TailBase,up,0.9*slump); }
  if(lift>0){ const k=clamp(lift/0.2); for(const name of ["Right","Left"]){ spin(B[name+"UpLeg"],right,0.55*k); spin(B[name+"Leg"],right,-0.95*k); } }
  if(ground>0){ for(const [side,name] of [[1,"Right"],[-1,"Left"]]){ spin(B[name+"UpLeg"],right,1.5*ground); spin(B[name+"UpLeg"],up,-side*0.28*ground); spin(B[name+"Leg"],right,-0.12*ground);
      const o=wp(B[name+"Arm"]); reach([B[name+"ForeArm"],B[name+"Arm"]],B[name+"Hand"],o.clone().addScaledVector(up,-0.27).addScaledVector(fwd,0.16).addScaledVector(right,side*0.08),ground); }
    spin(B.Spine1,right,-0.1*ground); spin(B.POC_TailBase,up,1.15*ground); }
  if(lie>0){ for(const [side,name] of [[1,"Right"],[-1,"Left"]]){ spin(B[name+"UpLeg"],right,(0.95+side*0.12)*lie); spin(B[name+"Leg"],right,-1.25*lie);
      const o=wp(B[name+"Arm"]); reach([B[name+"ForeArm"],B[name+"Arm"]],B[name+"Hand"],o.clone().addScaledVector(up,-0.14).addScaledVector(fwd,0.27),lie); }
    const breath=Math.sin(time*1.7)*0.035;
    spin(B.Spine1,right,(-0.22+breath)*lie); spin(B.Neck,right,-0.18*lie); spin(B.Head,right,-0.22*lie); spin(B.Head,fwd,-0.2*lie);
    ["TailBase","Tail_01","Tail_02","Tail_03"].forEach((n,i)=>spin(B["POC_"+n],up,(i?0.34:0.8)*lie)); }
  if(scratch>0){ const head=wp(B.Head), rub=Math.sin(time*24)*0.03;
    reach([B.RightForeArm,B.RightArm],B.RightHand,head.clone().addScaledVector(right,0.27).addScaledVector(up,0.17+rub).addScaledVector(fwd,0.07),scratch); spin(B.Head,fwd,0.24*scratch); spin(B.Head,right,(0.06+rub)*scratch); }
  spin(B.POC_TailBase,right,-0.7*sit); // tail resting up over the seat
  ["TailBase","Tail_01","Tail_02","Tail_03","Tail_04"].forEach((n,i)=>spin(B["POC_"+n],up,Math.sin(time*1.6-i*0.6+phase*0.3)*(0.05+0.03*gait)));
  if(ground>0){ fox.position.y=T.MathUtils.lerp(fox.position.y,(fox.position.y-y0)+y0+REST.sit,ground); }
  // sitting up from her side: the ribs lead, the head comes first and settles last
  if(arch){ spin(B.Spine,fwd,-arch*0.55); spin(B.Spine1,fwd,-arch*0.45); }
  if(crane){ spin(B.Neck,fwd,-crane*0.3); spin(B.Head,fwd,-crane*0.28); }
  if(settle){ spin(B.Spine1,right,-settle*0.14); spin(B.Neck,right,-settle*0.12); spin(B.Head,right,-settle*0.2); }
  if(tip>0){ fox.rotateZ(tip*1.42); fox.position.y=T.MathUtils.lerp(fox.position.y,REST.lie+lift,tip); fox.updateMatrixWorld(true);
    const hips=wp(B.Hips); fox.position.x+=(x-hips.x)*tip; fox.position.z+=(z-hips.z)*tip; }
  if(contact>0){ fox.position.y-=lowest()*contact; fox.updateMatrixWorld(true); } // her weight stays on the floor
  if(brace>0&&grip) reach([B.RightForeArm,B.RightArm],B.RightHand,grip,brace); // and a paw pushing or holding on
  fox.updateMatrixWorld(true); r.shadowMap.needsUpdate=true;
}
// Getting up with no help: feet planted and hands on the floor, solved every frame so
// nothing slides. Heights are metres above the floor; z is how far forward.
let sitKey=null;
const soleLift=()=>REST.floor??0;
function sitting(){ // where the seated pose leaves hips, feet and hands
  if(sitKey) return sitKey;
  pose({x:0,z:0,h:pi,ground:1,contact:1});
  sitKey={hips:wp(B.Hips),feet:[wp(B.RightFoot),wp(B.LeftFoot)],hands:[wp(B.RightHand),wp(B.LeftHand)],turns:[wq(B.RightFoot),wq(B.LeftFoot)]};
  return sitKey;
}
function getUp(k,time,look){
  const sit=sitting();
  rest.forEach((q,b)=>b.quaternion.copy(q));
  const up=V(0,1,0), fwd=V(0,0,1), right=V(-1,0,0);
  fox.position.set(0,0,0); fox.rotation.set(0,0,0); fox.updateMatrixWorld(true);
  const hips0=wp(B.Hips), stand=[wp(B.RightFoot),wp(B.LeftFoot)], standTurn=[wq(B.RightFoot),wq(B.LeftFoot)], sole=soleLift();
  const H=hips0.y-sole;
  // k, hips height, hips forward, feet forward, torso lean, hands: where they go
  const keys=[
    [0,    sit.hips.y, sit.hips.z, sit.feet[0].z, 0.1,  "sit"],
    [0.24, sit.hips.y+0.02, 0.0,  0.14, 0.85, "floor"],
    [0.46, 0.25,      0.03,       0.07, 1.32, "floor"],
    [0.70, 0.31,      0.02,       0.05, 0.75, "knees"],
    [0.89, H+0.012,   0.05,       0.04, -0.07,"side"],
    [1,    H,         0.05,       0.04, 0,    "side"],
  ];
  let i=1; while(i<keys.length-1&&k>keys[i][0]) i++;
  const a=keys[i-1], b=keys[i], f=ease((k-a[0])/(b[0]-a[0])), mix=(n)=>a[n]+(b[n]-a[n])*f;
  const effort=span(k,0.3,0.45)*(1-span(k,0.7,0.85)), shake=reduced?0:Math.sin(time*37)*0.0035*effort;
  const lean=mix(4);
  fox.position.set(0,mix(1)-hips0.y+shake,mix(2)-hips0.z); fox.updateMatrixWorld(true);
  spin(B.Spine,right,-lean*0.45); spin(B.Spine1,right,-lean*0.55);
  spin(B.Neck,right,lean*0.35); spin(B.Head,right,lean*0.4);
  const plant=span(k,0,0.24);
  [["Right",0],["Left",1]].forEach(([name,n])=>{
    const foot=B[name+"Foot"], side=n?1:-1;
    const target=V(T.MathUtils.lerp(sit.feet[n].x,stand[n].x*1.08,plant), T.MathUtils.lerp(sit.feet[n].y,stand[n].y-sole,plant), mix(3));
    spin(B[name+"UpLeg"],right,1.0); spin(B[name+"Leg"],right,-1.2);
    reach([B[name+"Leg"],B[name+"UpLeg"]],foot,target,1);
    const want=sit.turns[n].clone().slerp(standTurn[n],plant); turn(foot,want.multiply(wq(foot).invert()));
  });
  [["Right",0],["Left",1]].forEach(([name,n])=>{
    const side=n?1:-1, shoulder=B[name+"Arm"], hand=B[name+"Hand"];
    const at=(kind)=>{
      if(kind==="sit") return sit.hands[n].clone();
      if(kind==="floor") return V(side*0.15,0.045,0.28);
      if(kind==="knees") return wp(B[name+"Leg"]).addScaledVector(fwd,0.05).addScaledVector(up,0.035).addScaledVector(right,-side*0.02);
      return wp(shoulder).addScaledVector(up,-0.3).addScaledVector(right,-side*0.13).addScaledVector(fwd,0.03);
    };
    const target=at(a[5]).lerp(at(b[5]),f);
    reach([B[name+"ForeArm"],shoulder],hand,target,1);
  });
  spin(B.Neck,up,look*0.3); spin(B.Head,up,look*0.62);
  spin(B.POC_TailBase,up,1.1*(1-span(k,0.45,0.85)));
  ["TailBase","Tail_01","Tail_02","Tail_03","Tail_04"].forEach((n,j)=>spin(B["POC_"+n],up,Math.sin(time*1.6-j*0.6)*0.05));
  fox.updateMatrixWorld(true);
}
// The same moment blended from the seated pose, so the hand-over does not jump.
function rise(args,k){
  pose(args);
  if(k<=0) return;
  const bones=[...rest.keys()], before=bones.map((b)=>b.quaternion.clone()), place=fox.position.clone(), facing=fox.quaternion.clone();
  getUp(k,args.time,args.look);
  const w=span(k,0,0.14);
  if(w<1){ bones.forEach((b,i)=>b.quaternion.slerpQuaternions(before[i],b.quaternion.clone(),w)); fox.position.lerpVectors(place,fox.position.clone(),w); fox.quaternion.slerpQuaternions(facing,fox.quaternion.clone(),w); fox.updateMatrixWorld(true); }
  r.shadowMap.needsUpdate=true;
}
const REST={sit:0,lie:0}, y0=0; // how far to move her so the resting body touches the ground
// A few thousand body vertices stand in for the whole mesh: skinning all of them on
// every frame froze phones while she got up. The tail is left out, or it would hold
// her body in the air.
const soles=new Map();
function soleSamples(mesh){
  if(soles.has(mesh)) return soles.get(mesh);
  const {position,skinIndex,skinWeight}=mesh.geometry.attributes, bones=mesh.skeleton.bones, list=[];
  for(let i=0;i<position.count;i++){
    let k=0; for(let n=1;n<4;n++) if(skinWeight.getComponent(i,n)>skinWeight.getComponent(i,k)) k=n;
    if(!/Tail/i.test(bones[skinIndex.getComponent(i,k)].name)) list.push(i);
  }
  const stride=Math.max(1,Math.floor(list.length/1500)), sample=list.filter((_,n)=>n%stride===0);
  soles.set(mesh,sample); return sample;
}
function lowest(){ const v=new T.Vector3(), ys=[]; fox.updateMatrixWorld(true);
  fox.traverse((o)=>{ if(!o.isSkinnedMesh) return; for(let m=o;m&&m!==fox;m=m.parent) if(!m.visible) return;
    o.skeleton.update(); for(const i of soleSamples(o)){ o.getVertexPosition(i,v); v.applyMatrix4(o.matrixWorld); ys.push(v.y); } });
  ys.sort((a,b)=>a-b); return ys[Math.floor(ys.length*0.008)]||0; }
function calibrate(){ const vis=fox.visible; fox.visible=true;
  REST.sit=0; pose({x:0,z:0,h:pi,ground:1}); REST.sit=-lowest(); 
  REST.lie=0; pose({x:0,z:0,h:pi,lie:1}); REST.lie=-lowest();
  pose({x:0,z:0,h:pi}); REST.floor=lowest(); sitKey=null; fox.visible=vis; }

// ---------- state ----------
const ring=mesh(new T.RingGeometry(0.27,0.34,48),flat(0xffc357,{transparent:true,opacity:0.8,depthWrite:false}),0,0.012,0); ring.rotation.x=-pi/2; ring.visible=false;
const spectatorBase=people.map((p)=>p.slice()), tmp=new T.Object3D(); let foldedState=-1;
function foldPeople(f){
  if(f===foldedState) return; foldedState=f;
  spectatorBase.forEach(([x,y,z,w,h,d,a],i)=>{const u=ease(f*1.6-(i%5)*.12);
    tmp.position.set(x,y,z);tmp.rotation.set(-u*1.35*(i%2?1:-1),a+u*(i%3-1),0);tmp.scale.set(w*(1-.5*u),h*(1-.35*u),d);tmp.updateMatrix();spectators.setMatrixAt(i,tmp.matrix);});
  spectators.instanceMatrix.needsUpdate=true; r.shadowMap.needsUpdate=true;
}
const START={x:0.9,z:1.08}, SEAT={x:0.9,z:1.62};
const view={x:0,y:0,tx:0,ty:0}; // cursor position before the game starts
const P={x:START.x,z:START.z,h:0,pitch:-0.12,phase:0,gait:0,third:false,intro:0,y:0,vy:0};
const pend={x:0,y:0}; // mouse movement still to be applied, for a smooth camera
let waveT=-1, cool=0, edge=0, turning=false, last_=null; const WAVE=2.2, COOLDOWN=5;
const waveW=()=>waveT<0?0:span(waveT,0,0.45)*(1-span(waveT,WAVE-0.45,WAVE));
let mode="title", now=0, clock=0, from={...P}, auto=false;
const DS=12.8, FALL=15.8, D=16.8, WAKE=D+8.4, WEND=WAKE+17.6, CINE=WEND+DONE;
const line=(t,a,b)=>t>a&&t<b?Math.min(1,(t-a)/0.25,(b-t)/0.25):0;

function firstPerson(x,z,yaw,pitch,bob,hold,swing){
  fox.visible=false; cam.fov=cam.aspect<1?72:60;
  cam.position.set(x,EYE+bob,z); cam.rotation.set(pitch,yaw,0,"YXZ");
  const halfH=Math.tan((cam.fov*pi)/360)*0.45, halfW=halfH*cam.aspect, sc=clamp(halfW/0.34,0.55,1.05);
  paws.forEach((g)=>{const s=g.userData.side, sw=swing*s; g.visible=true; g.scale.setScalar(sc); g.userData.hand.rotation.set(0,0,0);
    const walkPos=V(s*halfW*0.56, -halfH+0.04+Math.max(0,sw)*0.055, -0.45-sw*0.05);
    const headPos=V(s*(halfW-0.05*sc), -halfH*0.05, -0.45);
    g.position.lerpVectors(walkPos,headPos,hold);
    g.rotation.set(T.MathUtils.lerp(-1.22,0.05,hold), s*0.3*hold, s*T.MathUtils.lerp(0.18,0.34,hold)); });
}
function shot(px,py,pz,tx,ty,tz,fov){
  fox.visible=ready; paws.forEach((g)=>g.visible=false);
  const tall=clamp(0.95/cam.aspect,1,1.6); cam.fov=360/pi*Math.atan(Math.tan(fov*pi/360)*tall); cam.position.set(clamp(px,-4.3,4.3),py,clamp(pz,-2.85,2.85)); cam.lookAt(tx,ty,tz);
}
function output(){
  cam.updateProjectionMatrix(); walls[0].visible=cam.position.z<3; walls[1].visible=cam.position.z>-3;
  r.render(scene,cam);
}
// A new caption flies in letter by letter from the right and lands in the centre.
// Screen readers get the whole line; the loose letters are decoration.
// which voice each line speaks in; the rest keep the cartoon lettering
const VOICES={deja:"whisper",think:"whisper",crumple:"whisper",intro:"whisper",stands:"whisper",lead:"whisper",prof:"whisper",head:"ache",what:"alarm",where:"drift",bird:"glam",dot:"dot",window:"junni",orbit:"junni",journey:"junni",scene1:"junni",scene2:"junni"};
// A word between asterisks takes the accent colour.
function writeCaption(el,text){
  if(el.dataset.line===text) return; el.dataset.line=text;
  el.dataset.voice=L.tao?.includes(text)?"glam":L.dream?.includes(text)?"whisper":VOICES[Object.keys(VOICES).find((k)=>L[k]===text)]??"toon"; // the empty room speaks quietly
  const span=(cls,content="")=>{ const s=document.createElement("span"); s.className=cls; s.textContent=content; return s; };
  const art=span("art"); art.setAttribute("aria-hidden","true");
  const step=Math.min(28,650/Math.max(1,text.length)), total=text.replaceAll(" ","").length; let n=0;
  for(const word of text.split(" ").filter(Boolean)){
    const w=span(word.startsWith("*")?"word hot":"word"); for(const letter of word.replaceAll("*","")){ const l=span("letter",letter); l.dataset.ch=letter; l.style.setProperty("--i",n); l.style.setProperty("--n",total); l.style.animationDelay=Math.round(n++*step)+"ms"; w.append(l); }
    art.append(w," "); }
  el.replaceChildren(...(text?[span("sr",text.replaceAll("*","")),art]:[]));
}
function overlay(cap,veil=0,next=0,pale=false,alpha=1){
  $("#chapter").hidden=true;
  $("#cap").style.opacity=alpha;
  writeCaption($("#cap"),cap); $("#cap").classList.toggle("pale",pale); $("#veil").style.opacity=veil; $("#next").style.opacity=next;
  $("#cap").style.color=pale?"#1d2a3a":""; $("#cap").style.textShadow=pale?"none":"";
}
const clearMem=()=>mc.clearRect(0,0,mem.width,mem.height);

function renderExplore(){
  stage(false); useRig(visit==="waiting"?"flight":"mascot"); labMode(0,0); $("#nextbtn").hidden=true; $("#count").hidden=true;
  $("#black").style.opacity=0;
  blinkTail(0,0); foldPeople(0); ring.visible=true; ring.material.opacity=0.55+0.3*Math.sin(clock*3);
  const standing=P.intro<1;
  const w=waveW(), turned=P.third?Math.PI*w*(1-P.gait):0; // in third person she turns around to greet you
  const up=ease(P.intro*1.6), step0=span(P.intro,0.35,1), at=standing?{x:T.MathUtils.lerp(SEAT.x,P.x,step0),z:T.MathUtils.lerp(SEAT.z,P.z,step0)}:P;
  const back=0;
  pose({x:at.x+Math.sin(P.h)*back,z:at.z+Math.cos(P.h)*back,h:(standing||!P.third?P.h:P.face)+turned,phase:standing?step0*9:P.phase,gait:standing?Math.sin(pi*step0)*0.7:P.gait,sit:standing?1-up:0,time:clock,wave:w,lift:P.y,mood:{Smile:w}});
  const fwdx=-Math.sin(P.h), fwdz=-Math.cos(P.h);
  if(standing){ const a=-0.5+view.x*0.75, dist=cam.aspect<1?2.35:1.95; shot(at.x+Math.sin(a)*dist,1.22-view.y*0.42,at.z-Math.cos(a)*dist, at.x,cam.aspect<1?0.62:0.78,at.z-0.05, cam.aspect<1?50:52); }
  else if(P.third) shot(P.x-fwdx*1.45,clamp(1.55-(P.pitch+0.12)*1.3,0.55,2.7)+P.y*0.5,P.z-fwdz*1.45, P.x+fwdx*0.5,0.75+P.y*0.5,P.z+fwdz*0.5, 55);
  else { const step=reduced?0:Math.sin(P.phase)*P.gait; firstPerson(P.x,P.z,P.h,P.pitch,Math.abs(step)*0.025+P.y,0,step);
    paws.forEach((g)=>g.position.y+=clamp(P.vy*0.016,-0.035,0.035));
    const down=span(-P.pitch,0.4,0.85);
    if(down>0){ const sw=(reduced?0:Math.sin(P.phase))*P.gait; // looking down: chest, belly, arms, legs, feet and tail
      body.position.set(P.x,P.y,P.z); body.rotation.y=P.h; body.visible=true;
      body.userData.legs.forEach((l)=>{const a=sw*l.userData.side*0.3; l.rotation.x=a; l.position.y=0.36+Math.max(0,a)*0.08;});
      paws.forEach((g)=>g.position.y-=down*0.3); }
    if(w>0){ const g=paws[1], halfH=Math.tan((cam.fov*pi)/360)*0.45, halfW=halfH*cam.aspect, beat=waveT*8.2;
      const q=new T.Quaternion().setFromEuler(new T.Euler(-0.14,0,0.12+Math.sin(beat)*0.24)), elbow=ELBOW(1).multiplyScalar(g.scale.x);
      const at=V(halfW*0.6,-halfH*0.9,-0.47), pos=at.sub(elbow.applyQuaternion(q));
      g.position.lerp(pos,w); g.quaternion.slerp(q,w); g.userData.hand.rotation.z=Math.sin(beat-0.9)*0.22*w; } }
  output(); clearMem();
  overlay(standing?L.stands:L.lead);
  const hintEl=$("#hint"); if(hintEl.textContent!==L.hint) hintEl.textContent=L.hint;
  hintEl.hidden=standing;
}

function renderCine(t){
  if(t>WEND){ renderLaunch(t-WEND); return; }
  stage(false); useRig("mascot"); $("#nextbtn").hidden=true; $("#count").hidden=true;
  if(t>=WAKE){ renderWake(t-WAKE); return; }
  ring.visible=false; $("#hint").hidden=true;
  const settle=span(t,0,1.2), x=T.MathUtils.lerp(from.x,0,settle), z=T.MathUtils.lerp(from.z,0,settle);
  const h=Math.atan2(Math.sin(from.h),Math.cos(from.h))*(1-settle); // turn to face the queue panel
  const hold=span(t,3.8,4.8)*(1-span(t,14.9,15.9)), slump=span(t,15.3,16), lie=span(t,16.5,18.3), brace=span(t,14.8,15.5)*(1-span(t,16.7,17.5)), sway=Math.sin((t-14.6)*4.2)*span(t,14.6,15.2)*(1-span(t,15.6,16.4));
  const shake=reduced?0:span(t,7.6,8.6)*(1-span(t,13.8,14.6));
  labMode(span(t,3.9,6.2),t);
  support.position.set(0.3,0,-0.2); support.scale.y=1;
  pose({x:x+sway*0.035,z,h:h+sway*0.12,hold:hold*(1-lie),slump:slump*(1-lie),lie,brace,grip:V(0.27,BLOCK,-0.19),gait:(1-settle)*0.8,phase:t*9,time:t,mood:{Thoughtful:span(t,0.8,1.8)*(1-span(t,3.4,4)),Sad:0.8*span(t,3.8,4.8)*(1-span(t,14.6,15.2)),Surprised:span(t,14.6,14.9)*(1-span(t,15,15.3)),Blink_Both:Math.max(span(t,4.4,5)*(1-span(t,6.6,7.2)),span(t,14.9,15.1)*(1-span(t,15.2,15.4)),span(t,15.5,16))}});
  foldPeople(span(t,14.8,16.8));
  if(t<3.8) { const u=span(t,0,3.8); shot(0.5-0.3*u,1.22-0.1*u,-1.9+0.25*u, 0,0.82,0, 48); }
  else if(t<7.6) { const u=span(t,3.8,7.6); shot(-0.55+1.0*u,1.1,-1.55+0.12*u, 0,0.98,0, 45-4*u); }
  else if(t<FALL) { firstPerson(x,z,h+Math.sin(t*7.3)*0.014*shake,-0.05+Math.sin(t*9.1)*0.012*shake-span(t,14.6,FALL)*0.25,0,hold,0); cam.rotation.z=span(t,14.6,FALL)*0.22; }
  else { const u=span(t,FALL,D+5); shot(1.35-0.35*u,1.45+0.7*u,-1.75-0.2*u, 0.05,0.4,0, 52); around(V(0.05,0.4,0),t); }
  blinkTail(hold*(1-span(t,FALL,D)),t);
  if(t<DS) output(); else dissolve(t,t>=FALL);
  drawMemory(t);
  let cap="", a=0;
  for(const [from_,to,key_] of [[0.6,3.8,"deja"],[4.5,7.3,"head"],[8.2,11.1,"what"],[12.6,15.4,"think"],[16.4,20.6,"crumple"]]){ const k=line(t,from_,to); if(k){cap=L[key_];a=k;} }
  $("#black").style.opacity=Math.max(span(t,15.2,FALL)*(1-span(t,FALL,16.4)),span(t,WAKE-0.7,WAKE));
  overlay(cap, t>7.6&&t<FALL?hold*0.5:0, 0, false, a);
  turnHint(t);
}
function turnHint(t){ if(t>=FAINT[0]+0.6&&t<FAINT[0]+5||t>=WAKE+1.5&&t<WAKE+4){ $("#hint").hidden=false; $("#hint").textContent=L.turnHint; } }
// The room is photographed and the photograph unfolds. From outside, she is drawn on top, lying still.
function dissolve(t,outside){
  cam.updateProjectionMatrix(); walls[0].visible=cam.position.z<3; walls[1].visible=cam.position.z>-3;
  fox.visible=!outside&&fox.visible;
  r.setRenderTarget(rt); r.render(scene,cam); r.setRenderTarget(null);
  foldSheet(t-DS);
  returnBirdsToVoid();
  birds.forEach((b)=>{const u=Math.max(0,t-D-1);b.g.position.set(b.x+Math.sin(u*.8+b.ph)*.15,b.y+u*b.sp,b.z);b.g.rotation.set(-.35,Math.sin(u*.5+b.ph)*.5+b.ph,0);b.g.scale.setScalar(b.s);
    b.g.children[1].rotation.z=Math.sin(u*6+b.ph)*.5;b.g.children[2].rotation.z=-Math.sin(u*6+b.ph)*.5;});
  rocket.visible=level.visible=lpad.group.visible=false; r.render(voidScene,flatCam);
  if(!outside) return;
  island.visible=true;
  const keep=new Set([fox,tailLight,support,island,...flares]), hidden=scene.children.filter((o)=>o.visible&&!keep.has(o)&&!o.isLight), bg=scene.background;
  hidden.forEach((o)=>o.visible=false); scene.background=null; fox.visible=ready; r.autoClear=false; r.clearDepth(); r.render(scene,cam);
  r.autoClear=true; scene.background=bg; hidden.forEach((o)=>o.visible=true); island.visible=false;
}
function draw(){ if(!ready) return; $("#note").hidden=true; if(mode==="ending"){ fillEnding(); return; } if(mode==="tess"){ renderTess(); return; } if(mode==="feel"||mode==="feelEnd"){ renderFeel(); return; } if(mode==="sage"){ renderSage(); return; } if(mode==="reverie"){ renderDreaming(); return; } if(mode!=="cine"&&mode!=="end") $("#relaunch").hidden=$("#autocam").hidden=true; support.visible=mode==="cine"&&now<WEND; if(mode==="film"||mode==="filmEnd"){ renderFilm(P.t); return; } if(mode==="hop"||mode==="board"){ renderHop(); return; } if(mode==="cabin"){ renderCabin(); return; } if(mode==="cine"||mode==="end"||mode==="wait"){ renderCine(Math.min(now,CINE)); if(mode==="wait") $("#nextbtn").hidden=false; } else if(mode==="title"){ P.intro=0; renderExplore(); overlay(L.intro); ring.visible=false; } else renderExplore(); }

// ---------- waking up in the void ----------
const voidSky=new T.HemisphereLight(0xaab8ff,0x2a2038,1.7); voidScene.add(voidSky);
const moon=new T.DirectionalLight(0xffe2b0,1.6); moon.position.set(1.5,2.5,2); voidScene.add(moon);
const leaf=new T.Group(); voidScene.add(leaf); leaf.visible=false;
{ const geo=new T.CircleGeometry(0.85,11), at=geo.attributes.position; for(let i=1;i<at.count;i++){const k=0.82+((i*37)%11)/30; at.setXY(i,at.getX(i)*k,at.getY(i)*k); at.setZ(i,(i%2)*0.07);} geo.computeVertexNormals();
  const m=new T.Mesh(geo,new T.MeshLambertMaterial({color:0xe9e2cc,flatShading:true,side:T.DoubleSide})); m.rotation.x=-pi/2; m.position.y=-0.04; leaf.add(m); }
const island=leaf.clone(); island.visible=false; scene.add(island); // the last scrap of floor under her
let inVoid=false;
function stage(v){ if(v===inVoid) return; inVoid=v; cam.far=v===5?150:40; cam.updateProjectionMatrix(); const to=v===6?feeling.scene:v===5?tess.scene:v===4?dream.scene:v===3?reading.scene:v===2?cabin:v?voidScene:scene; to.add(fox,tailLight,support,...flares); leaf.visible=v===true; if(sheet) sheet.visible=!v; }
// While she lies there the viewer may walk round her: drag to turn and to rise.
const FAINT=[FALL+0.6,WAKE+5];
const fainted=()=>mode==="cine"&&now>=FAINT[0]&&now<FAINT[1];
function around(target,t){
  const k=span(t,FAINT[0],FAINT[0]+1)*(1-span(t,FAINT[1]-1,FAINT[1]));
  $("#autocam").hidden=!(k>0&&Math.abs(look.yaw)+Math.abs(look.pitch)>0.02);
  if(!k) return;
  const o=cam.position.clone().sub(target).applyAxisAngle(V(0,1,0),look.yaw*k);
  const level=Math.asin(o.y/o.length()), side=V().crossVectors(o,V(0,1,0)).normalize();
  o.applyAxisAngle(side,(clamp(level+look.pitch*1.6*k,0.08,1.45)-level));
  cam.position.copy(target).add(o); cam.lookAt(target);
}
function renderWake(u){
  stage(true); paws.forEach((g)=>g.visible=false); body.visible=false; fox.visible=ready; rocket.visible=false;
  const k=clamp((u-5)/3.7); // head, paw, ribs, hips, then the weight settles
  const lie=1-span(k,0.3,0.82), ground=span(k,0.32,0.86), roll=1-span(k,0.2,0.84), bump=(a,b)=>Math.sin(pi*span(k,a,b)), eyes=1-span(u,2.4,3.3)+span(u,3.8,4)*(1-span(u,4.2,4.5));
  // one paw pushes the floor as she props herself up, then she stands on her own
  const push=span(k,0.04,0.2)*(1-span(k,0.72,0.96)), getting=clamp((u-10)/3.9);
  support.visible=false;
  const look=span(u,14,14.7)-span(u,14.8,15.5)*1.8+span(u,15.7,16.3)*0.8, sleepy=1-span(u,7.8,8.6);
  rise({x:0,z:0,h:pi,lie,ground,roll,arch:bump(0.08,0.88),crane:bump(0,0.55),settle:bump(0.76,1),contact:span(k,0,0.14),brace:push,grip:V(-0.25,0.035,0.16),look:look+ground*Math.sin(u*1.7)*0.4*(1-sleepy)*(1-span(u,9.6,10.2)),time:u,mood:{Blink_Both:clamp(Math.max(eyes,0*sleepy)),Surprised:0.7*span(u,8.4,9)*(1-span(u,10,10.6)),Thoughtful:0.5*span(u,10,10.6)*(1-span(u,13,13.6)),Curious:span(u,13.6,14.2),Smile:span(u,15.8,16.4)}},getting);
  blinkTail(0,0);
  const wide=clamp(0.95/cam.aspect,1,1.6), c=span(u,0,15); cam.fov=360/pi*Math.atan(Math.tan(42*pi/360)*wide);
  cam.position.set(-1.45+0.45*c,0.8+0.2*c,1.75+0.55*c); cam.lookAt(-0.05,0.47,0.08); // three quarters, so her paws on the floor read
  around(V(-0.05,0.4,0.08),WAKE+u);
  level.visible=false; lpad.group.visible=false; rocket.visible=false;
  circle(u);
  cam.updateProjectionMatrix(); cam.updateMatrixWorld(); r.render(voidScene,cam); clearMem();
  $("#black").style.opacity=1-span(u,0.1,1.8);
  let cap="", a=0;
  for(const [x0,x1,key_] of [[8.6,11.4,"where"],[14.4,17.6,"bird"]]){ const v=line(u,x0,x1+0.3); if(v){cap=L[key_];a=v;} }
  overlay(cap,0,0,false,a);
  $("#hint").hidden=true; turnHint(WAKE+u);
}
function circle(u){ // the other memories recede; one lands at Sophia's side.
  const {land,others}=sampleWakeMemories(u);
  returnBirdsToVoid();
  birds.forEach((b,i)=>{ const a=u*(0.22+i*0.012)+i*0.57; const p=V(Math.cos(a)*(1.3+i%3*0.4),0.5+(i%4)*0.28+Math.sin(u+i)*0.06,Math.sin(a)*0.9-0.9); let s=0.34, rot=-a, flap=reduced?0:Math.sin(u*6+i)*0.5;
    if(i===0){ p.lerp(V(0.45,0.09,0.4),land); s=0.34+0.1*land; rot=T.MathUtils.lerp(-a,-2.3,land); flap*=1-land*0.9; }
    else { p.y+=(1-others)*0.8; birdOpacity(b.g,others); }
    b.g.position.copy(p); b.g.rotation.set(0,rot,0); b.g.scale.setScalar(s); b.g.children[1].rotation.z=flap; b.g.children[2].rotation.z=-flap; });
}

// ---------- the hop level: folded blocks that change colour, and things that need not make sense ----------
const level=new T.Group(); voidScene.add(level); level.visible=false;
const solid=(color,more={})=>new T.MeshLambertMaterial({color,flatShading:true,...more});
function folded(rad,depth){ // a paper flower of creases: ridges and valleys around a flat middle
  const n=12, pos=[], top=[0,0,0], tip=[0,-depth,0];
  const ring=(y,k,crease)=>Array.from({length:n},(_,i)=>{const a=i/n*pi*2+(y?0.16:0), q=rad*k*(i%2?0.88:1.06); return [Math.cos(a)*q,y+(i%2?-crease:crease),Math.sin(a)*q];});
  const a=ring(0,1,0.045), b=ring(-depth*0.5,0.62,0.02);
  for(let i=0;i<n;i++){ const j=(i+1)%n; pos.push(...top,...a[j],...a[i], ...a[i],...a[j],...b[i], ...a[j],...b[j],...b[i], ...b[i],...b[j],...tip); }
  const g=new T.BufferGeometry(); g.setAttribute("position",new T.Float32BufferAttribute(pos,3)); g.computeVertexNormals(); return g;
}
const START_S={x:0,z:0,r:0.82,y:0};
const blocks=[[0.3,-1.55,0.12],[-0.45,-2.9,0.26],[0.25,-4.2,0.4],[0.85,-5.5,0.52],[0.05,-6.7,0.66],[-0.6,-8.0,0.8],[0,-9.3,0.92]].map(([x,z,y],i)=>{
  const geo=folded(0.62,0.5), m=new T.Mesh(geo,solid(0xffffff,{side:T.DoubleSide})); m.position.set(x,y,z); level.add(m); return {x,z,y,r:0.62,i,m,geo,flat:geo.attributes.position.array.slice(),base:x,dx:0,dip:0,vel:0}; });
// the rocket keeps its own proportions; it is only scaled so that she can walk in
const RS=0.85, RH=(4.78-0.12)*RS, PADR=RH*0.85;
const tail_=blocks[blocks.length-1], PAD={x:0,z:tail_.z-tail_.r-PADR-0.12,y:tail_.y+0.1}, BASE=PAD.y+RH*0.1;
const surfaces=[START_S,...blocks,{x:PAD.x,z:PAD.z,y:PAD.y,r:PADR,pad:true}];
const DOORZ=PAD.z+0.9, FOOT={x:PAD.x,z:PAD.z+2.3};
const rocket=new T.Group(); voidScene.add(rocket); rocket.position.set(PAD.x,BASE,PAD.z); rocket.visible=false;
const hullBox=new T.Mesh(new T.BoxGeometry(1.7,RH,1.7)); hullBox.position.set(PAD.x,BASE+RH/2,PAD.z); const nozzle=new T.Object3D(); nozzle.position.set(PAD.x,BASE,PAD.z); nozzle.updateMatrixWorld(true);
const lpad=createVerticalLaunchPad(hullBox,nozzle); voidScene.add(lpad.group); lpad.group.scale.x=-1; lpad.group.visible=false;
const lpadY=lpad.group.position.y;
lpad.group.traverse((o)=>{ const m=o.material; if(m&&m.isMeshStandardMaterial) m.color.multiplyScalar(1.3).addScalar(0.015); }); // just enough to read as a pad at night
// boarding: a warm doorway and an unfolded paper ramp
const hatch=new T.Group(); rocket.add(hatch);
{ const sh=new T.Shape(); sh.moveTo(-0.34,0); sh.lineTo(-0.34,0.72); sh.absarc(0,0.72,0.34,pi,0,true); sh.lineTo(0.34,0); sh.closePath();
  const d=new T.Mesh(new T.ShapeGeometry(sh,16),flat(0xffe2a8)); d.position.set(0,0.55,0.9); hatch.add(d);
  const rim=new T.Mesh(new T.TorusGeometry(0.34,0.04,8,30,pi),flat(0xc5ad70)); rim.position.set(0,1.27,0.91); hatch.add(rim); for(const x of [-0.34,0.34]) box(0.07,0.72,0.05,flat(0xc5ad70),x,0.91,0.91,hatch);
  const len=Math.hypot(FOOT.z-DOORZ,BASE+0.55-PAD.y); const ramp=box(0.66,0.04,len,solid(0xf3ead2),0,(0.55+PAD.y-BASE)/2,(FOOT.z+DOORZ)/2-PAD.z,hatch); ramp.rotation.x=Math.atan2(BASE+0.55-PAD.y,FOOT.z-DOORZ); }
let mixer=null, clips={}, plumes=[], boosting=false;
function setupRocket(g){
  const m=g.scene; m.scale.setScalar(RS); m.position.y=-0.12*RS; rocket.add(m);
  m.traverse((o)=>{ o.frustumCulled=false; if(o.name==="Plume_Root"||/^Vernier_\d_Plume$/.test(o.name)) plumes.push(o); });
  dressRocket(T,r,m);
  mixer=new T.AnimationMixer(m); for(const c of g.animations) clips[c.name]=mixer.clipAction(c);
}
function engines(boost,t){ // ambient lights always; the flame only when lit
  if(!mixer) return;
  if(boost!==boosting||!mixer.started){ mixer.started=true; boosting=boost; mixer.stopAllAction(); for(const n of ["LED_Constellations","UFO_Lights","Eclipse_Solar","Eclipse_Lunar",boost?"Engine_Boost":"Engine_Idle",boost?"Verniers_RCS":null]) n&&clips[n]&&clips[n].play(); }
  mixer.setTime(t); plumes.forEach((o)=>o.visible=boost);
}

const sign=(text,w,h,bg,fg,font)=>card(w,h,(c)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle=fg;c.font=font;c.textAlign="center";c.textBaseline="middle";c.fillText(text,w/2,h/2);});
// a queue ticket, big as a boat, flying like a manta ray
const ticket=new T.Mesh(new T.PlaneGeometry(1.7,0.95,14,4),new T.MeshBasicMaterial({map:sign("N-047",512,286,"#f3ecda","#1d2a3a","bold 130px monospace"),side:T.DoubleSide})); level.add(ticket);
const ticketBase=ticket.geometry.attributes.position.array.slice();
// an eye in the moon that follows her
const eye=new T.Group(); level.add(eye); eye.position.set(5.5,4.6,-19);
mesh(new T.SphereGeometry(0.85,24,18),flat(0xf2ead6),0,0,0,eye); const iris=mesh(new T.SphereGeometry(0.33,20,14),flat(0xd08a2c),0,0,0.66,eye); const pupil=mesh(new T.SphereGeometry(0.14,16,12),flat(0x140f22),0,0,0.93,eye); iris.scale.z=0.55;
// a lonely door, ajar, with a waiting-room light behind it
const door2=new T.Group(); level.add(door2); door2.position.set(-3,0.6,-4.6); door2.rotation.y=0.6;
box(0.9,1.8,0.04,flat(0xffe7b0),0,0,0,door2); for(const x of [-0.5,0.5]) box(0.09,1.96,0.12,solid(0x536770),x,0,0,door2); box(1.09,0.09,0.12,solid(0x536770),0,0.95,0,door2);
const leaf2=new T.Group(); leaf2.position.set(-0.45,0,0.04); door2.add(leaf2); box(0.88,1.8,0.05,solid(0x73928f),0.44,0,0,leaf2);
// a melting clock
const clock3=new T.Group(); level.add(clock3); clock3.position.set(3,1.9,-5.6);
{ const face=new T.CircleGeometry(0.55,40), at=face.attributes.position; for(let i=0;i<at.count;i++){const x=at.getX(i), y=at.getY(i); if(y<0) at.setY(i,y*(1.35+0.55*Math.sin(x*7))); at.setZ(i,Math.sin(y*5)*0.06);}
  clock3.add(new T.Mesh(face,new T.MeshBasicMaterial({map:card(256,256,(c)=>{c.fillStyle="#e8c97c";c.fillRect(0,0,256,256);c.strokeStyle="#3a2c18";c.lineWidth=7;for(let i=0;i<12;i++){const a=i*pi/6;c.beginPath();c.moveTo(128+Math.cos(a)*92,128+Math.sin(a)*92);c.lineTo(128+Math.cos(a)*112,128+Math.sin(a)*112);c.stroke();}c.beginPath();c.moveTo(128,128);c.lineTo(128,52);c.moveTo(128,128);c.quadraticCurveTo(170,140,176,196);c.stroke();}),side:T.DoubleSide}))); }
// paper fish swimming through the air, and benches that forgot gravity
const fish=Array.from({length:6},(_,i)=>{const g=new T.Group(), col=[0xd89671,0x80acac,0xd3ba76][i%3]; const b=mesh(new T.OctahedronGeometry(0.11),solid(col),0,0,0,g); b.scale.set(1.8,0.9,0.4);
  const t=mesh(new T.ConeGeometry(0.09,0.14,3),solid(col),-0.26,0,0,g); t.rotation.z=-pi/2; t.scale.z=0.3; level.add(g); return g;});
const drifters=Array.from({length:4},(_,i)=>{const g=new T.Group(); box(1.1,0.07,0.32,solid(0x5b7a99),0,0,0,g); for(const x of [-0.45,0.45]) box(0.06,0.3,0.26,solid(0x536770),x,-0.18,0,g); g.position.set((i%2?1:-1)*(2.1+i*0.25),0.2+i*0.6,-1.8-i*1.9); level.add(g); return g;});
// the board that finally calls her letter
const board=new T.Mesh(new T.PlaneGeometry(1.5,0.55),new T.MeshBasicMaterial({map:sign("N-047",512,188,"#10232a","#7df0c0","bold 130px monospace"),transparent:true})); level.add(board); board.position.set(PAD.x+1.9,PAD.y+3.4,PAD.z+0.6);
let lastT=0;
function surreal(t){
  const step=Math.min(0.05,Math.max(0,t-lastT)); lastT=t;
  blocks.forEach((b)=>{ b.m.material.color.setHSL((b.i*0.137+(reduced?0:t*0.07))%1,0.55,0.66); b.dx=0; if(b.i===3){ const x=b.base+Math.sin(t*0.9)*0.25; b.dx=x-b.x; b.x=x; }
    b.vel+=(-70*b.dip-7*b.vel)*step; b.dip+=b.vel*step; // the paper gives under her weight and springs back
    const k=P.on===b?1:0.25;
    b.m.position.set(b.x,b.y-b.dip+Math.sin(t*1.3+b.i*2)*0.012,b.z); b.m.scale.set(1+b.dip*0.4,1-b.dip*0.6,1+b.dip*0.4);
    b.m.rotation.set(((P.z||0)-b.z)*b.dip*1.4*(P.on===b?1:0),Math.sin(t*0.4+b.i)*0.12,-((P.x||0)-b.x)*b.dip*1.4*(P.on===b?1:0));
    const a=b.geo.attributes.position; for(let i=0;i<a.count;i++){ const x=b.flat[i*3], y=b.flat[i*3+1], z=b.flat[i*3+2], edge=Math.hypot(x,z)/0.66; if(y>-0.1) a.setY(i,y+(reduced?0:Math.sin(t*2.2+Math.atan2(z,x)*3+b.i)*0.03*edge)-b.dip*edge*0.5*(P.on===b?-1:1)); }
    a.needsUpdate=true; });
  const at=ticket.geometry.attributes.position; for(let i=0;i<at.count;i++){const x=ticketBase[i*3]; at.setZ(i,Math.sin(t*2.4-Math.abs(x)*3)*Math.abs(x)*0.34);} at.needsUpdate=true;
  ticket.position.set(Math.sin(t*0.21)*3.2,2.6+Math.sin(t*0.5)*0.3,-6+Math.cos(t*0.21)*2.4); ticket.rotation.set(-0.9,Math.sin(t*0.21)*0.8,0);
  eye.lookAt(P.x,P.y+0.6,P.z); eye.scale.y=1-0.92*Math.max(0,1-Math.abs((t%5.3)-5)/0.12);
  leaf2.rotation.y=-0.5-Math.sin(t*0.7)*0.35; door2.position.y=0.6+Math.sin(t*0.6)*0.12;
  clock3.rotation.set(0,-0.5,Math.sin(t*0.33)*0.35);
  fish.forEach((f,i)=>{const a=t*(0.28+i*0.02)+i*1.05; f.position.set(Math.cos(a)*(1.9+i%2*0.5),0.7+(i%3)*0.45+Math.sin(t*2+i)*0.08,-3.4+Math.sin(a)*2.2); f.rotation.y=-a-pi/2; f.children[1].rotation.y=Math.sin(t*9+i)*0.5;});
  drifters.forEach((d,i)=>d.rotation.set(Math.sin(t*0.3+i)*0.5,t*0.12*(i%2?1:-1),pi+Math.sin(t*0.4+i)*0.3));
}
// a waist-high paper block: what she catches when her legs give way, and climbs up with
const support=new T.Group(); scene.add(support); support.visible=false;
{ const b=box(0.2,0.33,0.2,solid(0xe9d9a8),0,0.165,0,support); b.rotation.y=0.35; const cap=box(0.23,0.04,0.23,solid(0xc5ad70),0,0.35,0,support); cap.rotation.y=0.35; }
const BLOCK=0.37;
let falls=0;
function showTries(on=true){ const el=$("#tries"); el.hidden=!on; el.textContent=L.tries+": "+falls; }
function renderHop(){
  $("#jumpbtn").style.visibility="";
  showTries();
  stage(true); useRig("mascot"); voidScene.add(rocket,lpad.group); rocket.scale.setScalar(1); rocket.rotation.set(0,0,0); level.visible=true; lpad.group.visible=true; rocket.visible=true; rocket.position.set(PAD.x,BASE,PAD.z); hatch.visible=true; engines(false,P.t);
  $("#black").style.opacity=1-span(P.t,0,0.8); $("#nextbtn").hidden=true; $("#count").hidden=true; ring.visible=false; body.visible=false;
  if(paused||P.t===0) surreal(P.t); lpad.update(P.t,0,0,0,true); blinkTail(0,0);
  const scratching=scratchT<0?0:span(scratchT,0,0.35)*(1-span(scratchT,1.9,2.3));
  pose({x:P.x,z:P.z,h:P.face,phase:P.phase,gait:P.y-P.floor>0.03?0:P.gait,lift:P.y-((P.on&&P.on.dip)||0),time:P.t,scratch:scratching,mood:{Curious:scratching,Surprised:0.3*scratching}});
  const fx=-Math.sin(P.h), fz=-Math.cos(P.h);
  if(!P.first){ fox.visible=ready; paws.forEach((g)=>g.visible=false); const k=clamp(0.95/cam.aspect,1,1.5); cam.fov=360/pi*Math.atan(Math.tan(56*pi/360)*k);
    const base=Math.max(P.floor,Math.min(P.y,P.floor+0.5));
    const w=1-span(Math.hypot(P.x-PAD.x,P.z-PAD.z),PADR*0.7,PADR+1.6), back=2.25+1.9*w; // step back to take the whole rocket in
    cam.position.set(P.x-fx*back,base+clamp(1.95+1.1*w-(P.pitch+0.12)*1.6,0.45,4.4),P.z-fz*back); cam.lookAt(P.x+fx*0.8,base+0.35+1.2*w,P.z+fz*0.8); }
  else { firstPerson(P.x,P.z,P.h,P.pitch,P.y,0,0); if(scratching>0){ const g=paws[1]; g.position.lerp(V(0.2,0.14+Math.sin(P.t*24)*0.012,-0.42),scratching); g.rotation.set(0.2,0,0.5); } }
  carryMemory(P.x,P.y,P.z,P.first?P.h:P.face,P.t);
  voidSky.intensity=0.75; moon.intensity=0.95; // the yard is dim, so the ship's lamps lead
  cam.updateProjectionMatrix(); cam.updateMatrixWorld(); r.render(voidScene,cam); clearMem(); voidSky.intensity=1.7; moon.intensity=1.6;
  const nearPad=P.on&&P.on.pad; overlay(nearPad?L.turn:L.blocks,0,0,false,nearPad?1:1-span(P.t,9,10)); $("#hint").hidden=false; $("#hint").textContent=L.hopHint;
}
// The launch is night, a countdown, the Earth falling away, then nebulae: no confetti, no smiles.
const space=new T.Scene(); space.background=new T.Color(0x02030a);
const spaceCam=new T.PerspectiveCamera(50,1,0.1,900);
const skyLight=new T.HemisphereLight(0x6f86c9,0x07070d,0.9); space.add(skyLight);
const rim=new T.DirectionalLight(0xffd9a0,2.2); rim.position.set(-6,3,2); space.add(rim);
const celestial=buildCelestial(T,space);
const dream=buildDream(T,{card});
const tess=buildTesseract(T,{card,emblem:moonEye});
const night=new T.BufferGeometry(); night.setAttribute("position",new T.Float32BufferAttribute(Array.from({length:900},()=>{const a=rnd()*pi*2, y=rnd()*2-1, q=Math.sqrt(1-y*y); return [Math.cos(a)*q*300,y*300,Math.sin(a)*q*300];}).flat(),3));
const nightStars=new T.Points(night,new T.PointsMaterial({color:0x9fb0d8,size:1.3,sizeAttenuation:false})); space.add(nightStars);
const earth=new T.Group(); space.add(earth);
const earthUniforms={sun:{value:V(-0.82,0.34,0.46).normalize()},turn:{value:0}};
const earthVertex=`varying vec3 p; varying vec3 n; varying vec3 v; void main(){p=position;n=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);v=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`;
// real coastlines (Natural Earth); clouds, seas, snow and city lights are drawn here
const landMap=paintEarthMap(T);
earthUniforms.map={value:landMap}; earthUniforms.tip={value:0.2};
earth.add(new T.Mesh(new T.SphereGeometry(1,128,96),new T.ShaderMaterial({uniforms:earthUniforms,vertexShader:earthVertex,fragmentShader:`uniform vec3 sun; uniform float turn; uniform float tip; uniform sampler2D map; varying vec3 p; varying vec3 n; varying vec3 v;
 float h(vec3 q){return fract(sin(dot(q,vec3(12.99,78.23,37.71)))*43758.5453);}
 float noise(vec3 q){vec3 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);
  return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
 float fbm(vec3 q){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*noise(q);q*=2.03;a*=.5;}return s;}
 void main(){
  vec3 a=vec3(p.x, cos(tip)*p.y-sin(tip)*p.z, sin(tip)*p.y+cos(tip)*p.z);
  float c=cos(turn),s=sin(turn); vec3 q=normalize(vec3(c*a.x+s*a.z,a.y,c*a.z-s*a.x));
  float lat=asin(clamp(q.y,-1.,1.)), lon=atan(q.x,q.z)-1.55;
  vec2 uv=vec2(fract(lon/6.2831853+.5), lat/3.14159265+.5);
  vec2 jag=(vec2(fbm(q*40.),fbm(q*40.+7.))-.48)*.004; // coasts keep their grain up close
  vec3 m=texture2D(map,uv+jag).rgb;
  float land=smoothstep(.35,.65,m.r);
  float near=(texture2D(map,uv+vec2(.004,0.)).r+texture2D(map,uv-vec2(.004,0.)).r+texture2D(map,uv+vec2(0.,.007)).r+texture2D(map,uv-vec2(0.,.007)).r)*.25;
  float fine=fbm(q*26.), broad=fbm(q*7.);
  vec3 soil=mix(vec3(.050,.085,.030),vec3(.150,.125,.060),smoothstep(.38,.66,broad+fine*.25-.12));
  soil=mix(soil,vec3(.014,.055,.018),m.b*(.65+.35*fine));                    // forests
  soil=mix(soil,mix(vec3(.36,.22,.095),vec3(.50,.37,.18),fine),clamp(m.g*1.15,0.,1.)); // deserts
  soil=mix(soil,vec3(.11,.085,.06),smoothstep(.56,.72,fbm(q*14.+3.))*.6);     // uplands
  float ice=smoothstep(1.08,1.22,abs(lat)+(fine-.5)*.35);
  soil=mix(soil,vec3(.72,.76,.80),ice)*(.75+.5*fine);
  vec3 sea=mix(vec3(.004,.020,.066),vec3(.010,.052,.115),fbm(q*5.));
  sea=mix(sea,vec3(.020,.120,.150),smoothstep(.02,.4,near)*(1.-land));       // shelves
  sea=mix(sea,vec3(.62,.67,.72),ice*smoothstep(1.2,1.32,abs(lat)));
  vec3 warp=vec3(fbm(q*3.1),fbm(q*3.1+11.),fbm(q*3.1+23.));
  float belt=.75+.35*cos(lat*6.)+.2*smoothstep(.6,1.1,abs(lat));
  float cloud=smoothstep(.50,.80,fbm(q*4.+warp*2.6)*belt)*(.55+.45*fbm(q*17.+warp));
  vec3 sunLocal=normalize(sun);
  float sunny=dot(n,sunLocal), day=smoothstep(-.14,.34,sunny);
  vec3 col=mix(sea,soil,land)*(.035+1.35*max(sunny,0.)+.12*day);
  float shadow=smoothstep(.50,.80,fbm((q+vec3(.014,.008,-.012))*4.+warp*2.6)*belt);
  col*=1.-.35*shadow*day*(1.-cloud);
  vec3 r=reflect(-sunLocal,n); float glint=pow(max(dot(r,v),0.),90.)*.9+pow(max(dot(r,v),0.),12.)*.12;
  col+=vec3(1.,.86,.62)*glint*(1.-land)*day*(1.-cloud);
  col=mix(col,vec3(.82,.84,.87)*(.04+.98*max(sunny,0.)+.1*day),clamp(cloud*.95,0.,1.));
  float dusk=(1.-smoothstep(.0,.3,abs(sunny)))*.5; col+=vec3(.35,.11,.03)*dusk*(cloud*.8+.12);
  float towns=smoothstep(.60,.78,fbm(q*48.))*smoothstep(.45,.62,fbm(q*11.+5.))+smoothstep(.62,.80,fbm(q*90.))*smoothstep(.05,.5,near)*(1.-near);
  col+=vec3(1.,.66,.26)*towns*land*(1.-m.g*.8)*(1.-ice)*(1.-day)*(1.-cloud*.85)*1.5;
  float limb=1.-max(dot(n,v),0.);
  col=mix(col,vec3(.16,.40,.85)*(.08+day),pow(limb,2.2)*.62);
  col+=vec3(.10,.30,.80)*pow(limb,5.)*(.15+day);
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
 }`})));
const air=new T.Mesh(new T.SphereGeometry(1.035,96,64),new T.ShaderMaterial({uniforms:earthUniforms,vertexShader:earthVertex,side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  fragmentShader:`uniform vec3 sun; varying vec3 n; varying vec3 v; void main(){float e=clamp(-dot(n,v)*3.6,0.,1.); gl_FragColor=vec4(.18,.45,1.,pow(e,2.)*(.25+.75*smoothstep(-.3,.6,dot(n,sun))));}`})); earth.add(air);
const PAD_AT=200;
const ascent=buildAscent(T,{space,earth,earthUniforms,nightStars,hemi:skyLight,rim,rocket,height:RH});
// look around during the flight: her composition stays, the viewer only swings round it
const look={yaw:0,pitch:0,zoom:1,id:null,x:0,y:0}, orbitQ=new T.Quaternion(), tiltQ=new T.Quaternion();
function swing(dx,dy){ look.yaw-=dx*0.005; look.pitch=clamp(look.pitch-dy*0.004,-0.7,0.7); }
function lookAround(u){
  $("#autocam").hidden=!(Math.abs(look.yaw)+Math.abs(look.pitch)>0.02&&u<WRITE);
  const pivot=u<FLY||(rocket.visible&&rocket.position.y>-30)?rocket.position:V(0,0,0);
  orbitQ.setFromAxisAngle(V(0,1,0),look.yaw); tiltQ.setFromAxisAngle(V(1,0,0).applyQuaternion(spaceCam.quaternion),look.pitch); orbitQ.multiply(tiltQ);
  spaceCam.position.sub(pivot).applyQuaternion(orbitQ).add(pivot); spaceCam.quaternion.premultiply(orbitQ);
}
let wasAboard=false;
// ---------- the viewer takes the controls on the long leg of the voyage ----------
const PILOT=[LEAVE+0.8,DOT], mouth=buildMouth(T); space.add(mouth.object);
const pilot={x:0,y:0,vx:0,vy:0,plane:0,mix:[1,0,0]};
const piloting=()=>mode==="cine"&&stay.play<0&&now-WEND>=PILOT[0]&&now-WEND<PILOT[1];
function pilotReset(){ Object.assign(pilot,{x:0,y:0,vx:0,vy:0,plane:0,mix:[1,0,0]}); }
function pilotStep(dt){
  const on=piloting(), ax=on?(keys.has("right")?1:0)-(keys.has("left")?1:0):0, ay=on?(keys.has("up")?1:0)-(keys.has("down")?1:0):0;
  pilot.vx+=(ax*7-pilot.vx*3)*dt; pilot.vy+=(ay*7-pilot.vy*3)*dt;
  pilot.x=clamp(pilot.x+pilot.vx*dt,-3.4,3.4); pilot.y=clamp(pilot.y+pilot.vy*dt,-2.2,2.2);
  pilot.mix=pilot.mix.map((v,i)=>v+((i===pilot.plane?1:0)-v)*Math.min(1,dt*3));
}
function nextPlane(){ pilot.plane=(pilot.plane+1)%3; look.yaw=look.pitch=0; sfx("blip"); if(paused){ pilot.mix=[0,1,2].map((i)=>i===pilot.plane?1:0); draw(); } }
// the ship goes where she steers it, and the camera keeps the chosen angle on it
function pilotView(u){
  const ease_=span(u,PILOT[0],PILOT[0]+1.2), near=span(u,DOT-8,DOT-0.4);
  const plunge=span(u,DOT-6,DOT-0.15);
  mouth.update(u>=DOT?0:near,spaceCam,reduced?0:u,plunge);
  if(u<PILOT[0]||u>=PILOT[1]) return;
  rocket.position.x+=pilot.x*ease_*(1-plunge); rocket.position.y+=pilot.y*ease_*(1-plunge); rocket.rotation.z+=(pilot.vy*0.07-pilot.vx*0.09)*ease_*(1-plunge);
  const eye_=mouth.object.position.clone(), rim=eye_.clone().add(V(-0.28,-0.22,0.5));
  if(plunge>0){ // caught by it: the ship turns in, is drawn out long, and all but crosses
    const pull=plunge*plunge*(3-2*plunge), toward=Math.atan2(-(eye_.x-rocket.position.x),eye_.y-rocket.position.y);
    rocket.position.lerp(rim,pull); rocket.rotation.z+=(toward-rocket.rotation.z)*span(u,DOT-6,DOT-3.5);
    const small=rocket.scale.x*(1-0.62*span(u,DOT-2.2,DOT)), long=1+1.1*span(u,DOT-1.8,DOT);
    rocket.scale.set(small/Math.sqrt(long),small*long,small/Math.sqrt(long));
    if(!reduced) rocket.position.x+=Math.sin(u*47)*0.025*plunge*plunge; }
  const ship=rocket.position, h=rocket.rotation.z, ahead=V(-Math.sin(h),Math.cos(h),0), tall=cam.aspect<1;
  const views=[null,
    [ship.clone().addScaledVector(ahead,-2.6).add(V(0,0.55,tall?3.4:2.3)), ship.clone().addScaledVector(ahead,1.6)],
    [ship.clone().add(V(0.5,0.25,tall?3.6:2.4)), ship.clone().addScaledVector(ahead,0.25)]];
  spaceCam.updateMatrixWorld();
  const wide=spaceCam.position.clone(), middle=wide.clone().addScaledVector(spaceCam.getWorldDirection(V()),wide.distanceTo(ship));
  const eye=wide.clone().multiplyScalar(pilot.mix[0]), aim=middle.clone().multiplyScalar(pilot.mix[0]);
  for(const i of [1,2]){ eye.addScaledVector(views[i][0],pilot.mix[i]); aim.addScaledVector(views[i][1],pilot.mix[i]); }
  // the camera follows it in
  const follow=span(u,DOT-6.5,DOT-1.5);
  eye.lerp(eye_.clone().add(V(-0.9,-0.55,tall?7.5:5.2-1.4*span(u,DOT-2,DOT))),follow); aim.lerp(eye_.clone().add(V(-0.25,-0.16,0)),follow);
  spaceCam.position.copy(eye); spaceCam.lookAt(aim);
}

// Two places in the voyage where nothing hurries: the whole Earth, seen from outside or
// from her seat, and then a while of play in the Recreation Deck.
const PLAY=20, ORBIT_HOLD=ORBIT+9, PLAY_AT=LEAVE-0.2;
const stay={inside:false,orbit:false,holdAt:ORBIT_HOLD,linger:0,play:-1,played:false,back:-9};
function stayReset(){ pilotReset(); Object.assign(stay,{inside:false,orbit:false,holdAt:ORBIT_HOLD,linger:0,play:-1,played:false,back:-9}); $("#peek").hidden=$("#onward").hidden=$("#tricks").hidden=true; toys.group.visible=false; }
const inOrbit=()=>mode==="cine"&&stay.play<0&&now-WEND>=ORBIT+0.8&&now-WEND<PLAY_AT;
function voyageButtons(){
  $("#peek").hidden=!inOrbit(); $("#peek").textContent=stay.inside?L.peekOut:L.peekIn;
  $("#onward").hidden=!((stay.play>=0&&play.state.mode!=="thanks")||(inOrbit()&&stay.orbit)); $("#onward").textContent=L.onward+" ▶";
  $("#tricks").hidden=!(stay.play>=0&&play.state.mode!=="thanks"); [...$("#tricks").children].forEach((b,i)=>b.textContent=L.tricks[i]);
}
function redrawStill(){ if(paused) draw(); else renderCine(Math.min(now,CINE)); }
function peek(){
  if(!inOrbit()||paused) return;
  stay.inside=!stay.inside; look.yaw=look.pitch=0;
  if(!stay.orbit){ stay.orbit=true; stay.holdAt=Math.min(PLAY_AT-0.3,Math.max(ORBIT_HOLD,now-WEND)); }
  sfx("ting"); redrawStill();
}
function nudge(kind){ if(stay.play<0||paused) return; play.state.idle=0; play.trick(kind); }
function onward(){
  if(stay.play>=0){ if(play.thank()) return; stay.play=-1; stay.played=true; stay.back=clock; toys.group.visible=false; } // first she says goodbye
  else { stay.orbit=false; stay.inside=false; }
  look.yaw=look.pitch=0; if(paused){ paused=false; setPlay("pause"); ac?.resume(); } redrawStill();
}
function playScene(){
  look.yaw=look.pitch=0; fox.visible=ready; rocket.visible=false; renderPlay(); clearMem();
  $("#note").hidden=true; $("#count").hidden=$("#alt").hidden=$("#relaunch").hidden=$("#autocam").hidden=$("#hint").hidden=true;
  $("#black").style.opacity=Math.max(1-span(play.state.t,0,0.6),span(play.state.thanksT,THANKS-0.5,THANKS));
  overlay(play.state.mode==="thanks"?"":L.playHint,0,0,false,line(play.state.t,0.8,6)); voyageButtons();
}
function orbitInside(u){ // the same moment, from her seat
  stage(3); useRig("flight"); strapIn(); reading.globe(cam.aspect<1); $("#note").hidden=true; fox.visible=ready; fox.scale.setScalar(1);
  const t=u+stay.linger-ORBIT;
  const hips=seated(t,pi+1.12,{lookUp:1,turn:-0.08,mood:{Smile:0.6,Curious:0.25+0.25*Math.sin(t*0.4)}});
  const gaze=V(Math.cos(pi+1.12),0,-Math.sin(pi+1.12)); spin(B.Neck,gaze,0.12); spin(B.Head,gaze,0.2);
  const tall=cam.aspect<1; lens(41);
  cam.position.set(tall?0.55:1.3,tall?1.58:1.45,4.3);
  turnHead(V(tall?0.68:2.05,tall?1.52:hips.y+0.8,0),41);
  cam.updateProjectionMatrix(); cam.updateMatrixWorld(); r.render(reading.scene,cam);
}
let warmed=false;
function warmPlay(){
  if(warmed||!ready) return; warmed=true;
  stage(2); useRig("flight"); toys.group.visible=true; smileMouth(1); fox.visible=true;
  cam.position.set(0,1.4,2.6); cam.lookAt(0,1.2,-0.8); cam.updateMatrixWorld(); r.compile(cabin,cam); r.render(cabin,cam);
  toys.group.visible=false; smileMouth(0);
}
// the room's own lines, and between them the old master's
const DREAM_LINES=[[10,15],[19.5,23.6],[28,33],[37,42],[46.5,50.6]];
const TAO_LINES=[[15.4,19.2],[23.9,27.8],[33.4,36.8],[42.4,46.2],[51,55.6]];
function renderLaunch(u){
  if(u<1.2||(u>=ORBIT-0.4&&u<ORBIT+0.2)) warmPlay();
  if(stay.play>=0){ showTries(false); $("main").classList.add("launch"); playScene(); return; }
  showTries(false); $("main").classList.add("launch"); stage(true); useRig("suit"); paws.forEach((g)=>g.visible=false); body.visible=false; fox.visible=false; ring.visible=false;
  space.add(rocket,lpad.group); hatch.visible=u<2; rocket.visible=true; lpad.group.visible=u<FLY;
  const k=clamp(0.95/cam.aspect,1,1.7), lens=(f)=>360/pi*Math.atan(Math.tan(f*pi/360)*k);
  spaceCam.aspect=cam.aspect; let lift=0;
  rocket.scale.setScalar(1); rocket.rotation.set(0,0,0); lpad.group.position.y=lpadY;
  if(u<FLY){ // the pad, at night
    const rise=Math.max(0,u-9.2); lift=rise*rise*0.42;
    const rattle=reduced?0:span(u,6.5,8.5)*(1-span(u,9.2,10))*Math.sin(u*55)*0.012;
    rocket.position.set(PAD.x+rattle,BASE+lift,PAD.z); lpad.update(u,span(u,8.6,9.4),span(u,7.2,8.8),span(u,12,13),reduced); engines(u>8.4,u);
    const up=span(u,9.4,12.6), turn=span(u,0,9); spaceCam.fov=lens(46);
    spaceCam.position.set(PAD.x+4.6-2*turn,PAD.y+0.5,PAD.z+8+1.4*up); spaceCam.lookAt(PAD.x,PAD.y+2.3+up*4.4,PAD.z); }
  else { engines(u<DOT,u); spaceCam.fov=lens(u<CABIN?48:46); }
  const dreaming=u>=GATE&&u<WRITE;
  if(!dreaming) cam.up.set(0,1,0);
  ascent.update(u,spaceCam,reduced,lift,stay.linger);
  pilotView(u);
  lookAround(u);
  spaceCam.fov=360/pi*Math.atan(Math.tan(spaceCam.fov*pi/360)*look.zoom); // the viewer comes closer or falls back
  $("#relaunch").hidden=u<FLY;
  spaceCam.updateProjectionMatrix();
  spaceCam.updateMatrixWorld();
  const passing=u>=SATURN_AT&&u<DOT?celestial.update(u-SATURN_AT,spaceCam,reduced):(celestial.hide(),null);
  const memory=sampleMemoryFlight(u), alt=ascent.altitude(u), aboard=u>=CABIN&&u<ORBIT;
  if(!aboard&&wasAboard) look.yaw=look.pitch=0; // back outside, the composed view returns
  wasAboard=aboard;
  if(dreaming) renderDream(u-GATE); else if(stay.inside&&u>=ORBIT&&u<PLAY_AT) orbitInside(u); else if(aboard) ascentCabin(u,alt.km); else if(memory.interior) cabinView(u,true,memory); else if(u<WRITE) r.render(space,spaceCam); clearMem();
  const n=$("#count"), sec=Math.floor(u-3.4); n.hidden=!(sec>=0&&sec<6); if(!n.hidden) n.textContent=5-sec;
  const seen=u>DOT+3&&u<GATE-0.5, tag=$("#alt"); tag.hidden=memory.interior||(!alt&&!seen&&passing===null); tag.classList.toggle("panel",!!alt||passing!==null);
  if(alt){ const km=alt.km<10?alt.km.toLocaleString(lang,{minimumFractionDigits:1,maximumFractionDigits:1}):Math.round(alt.km).toLocaleString(lang); tag.textContent=L.layers[alt.layer]+"\n"+L.altitude+"  "+km+" km"; }
  else if(passing!==null) tag.textContent=L.bodies[passing];
  else if(seen) tag.textContent=L.voyager;
  $("#black").style.opacity=Math.max(1-span(u,0,1.4),span(u,FLY-0.7,FLY)*(1-span(u,FLY,FLY+1)),span(u,CABIN-0.6,CABIN)*(1-span(u,CABIN,CABIN+0.8)),span(u,ORBIT-0.6,ORBIT)*(1-span(u,ORBIT,ORBIT+0.9)),
    span(u,SATURN_AT-0.9,SATURN_AT)*(1-span(u,SATURN_AT,SATURN_AT+1.2)),span(u,DOT-0.45,DOT)*(1-span(u,DOT,DOT+1.6)),span(u,GATE-0.7,GATE)*(1-span(u,GATE,GATE+0.6)),span(u,GATE+DREAM.hall-0.5,GATE+DREAM.hall)*(1-span(u,GATE+DREAM.hall,GATE+DREAM.hall+0.9)),span(u,WRITE-1.4,WRITE),memory.blackout);
  writing(u); voyageButtons();
  if(u>=ORBIT&&clock-stay.back<0.8) $("#black").style.opacity=1-(clock-stay.back)/0.8;
  const steer=u>=PILOT[0]&&u<PILOT[1]&&mode==="cine"; $("main").classList.toggle("pilot",steer);
  $("#nextbtn").hidden=mode!=="end"; $("#hint").hidden=!((aboard&&u<CABIN+5.5)||(steer&&u<PILOT[0]+7)); $("#hint").textContent=steer?($("main").classList.contains("touch")||matchMedia("(pointer:coarse)").matches?L.pilotTouch:L.pilotHint):L.lookHint;
  let cap="", a=0;
  for(const [x0,x1,key_] of [[0.8,3.2,"window"],[ORBIT+2,ORBIT+8,"orbit"],[58,63,"journey"],[DOT-7,DOT-1.4,"ahead"],[DOT+2,GATE-0.3,"dot"],[DONE-2,999,"more"]]){ const v=line(u,x0,x1); if(v){cap=L[key_];a=v;} }
  DREAM_LINES.forEach(([x0,x1],i)=>{ const v=line(u,GATE+DREAM.ride+x0,GATE+DREAM.ride+x1); if(v){cap=L.dream[i];a=v;} });
  TAO_LINES.forEach(([x0,x1],i)=>{ const v=line(u,GATE+DREAM.ride+x0,GATE+DREAM.ride+x1); if(v){cap=L.tao[i];a=v;} });
  { const v=line(u,GATE+2.5,GATE+7.6); if(v){cap=L.ride;a=v;} }
  { const v=line(u,GATE+8,GATE+13.6); if(v){cap=L.trip;a=v;} }
  overlay(cap,0,0,false,a);
}
// ---------- the tesseract: every room there could be, and the few that open ----------
// Each open room can be flown to and lived in, and each one ends in its own way.
// Five endings open the last door.
let tessT=0, tessGoal=null, tessHover=null, tessIn=-1, tessDoor=0, tessNote=-9, tessLocked="", visit=null;
const ENDS=["waiting","orbit","deck","empty","feeling","jung","augustine","plato","piano","garden"], LETTERS={waiting:"A",orbit:"B",deck:"C",empty:"D",feeling:"E",jung:"F",augustine:"G",plato:"H",piano:"I",garden:"J",last:"Z"};
let endings=new Set(); try{ const saved=JSON.parse(localStorage.getItem("sophia-endings")||"[]"); if(Array.isArray(saved)) endings=new Set(saved.filter((k)=>typeof k==="string")); }catch{}
const collected=()=>ENDS.filter((id)=>endings.has(id)).length;
// Han waits for a life with more in it; the last door stays open once earned
const opens=(i)=>ROOMS[i]==="han"?false:ROOMS[i]==="last"?endings.has("last")||collected()===ENDS.length:true;
const doorBox=$("#doors");
const doorButtons=ROOMS.map((id,i)=>{ const b=document.createElement("button"); b.type="button"; b.dataset.room=id; doorBox.append(b);
  b.addEventListener("pointerdown",(e)=>e.stopPropagation());
  b.addEventListener("click",()=>pickRoom(i)); for(const on of ["pointerenter","focus"]) b.addEventListener(on,()=>{ tessHover=i; if(paused) draw(); });
  for(const off of ["pointerleave","blur"]) b.addEventListener(off,()=>{ tessHover=null; if(paused) draw(); }); return b; });
function startTess(back=null){ needSophias(); dreamWait=null; $("main").classList.remove("launch"); leaveLaunch(); look.yaw=look.pitch=0; document.exitPointerLock?.(); mode="tess"; visit=null; tessGoal=tessHover=null; tessIn=-1; paused=false; keys.clear(); leap=null; auto=false; yay(false); say(); stopScore(); blush(0);
  tessT=back===null?0:TESS.choose+1; tessNote=-9;
  if(back===null) tess.home(); else { tess.eject(ROOMS.indexOf(back),tessT); sfx("zap"); }
  stage(5); r.compile(tess.scene,cam); // every shader now, not in the middle of the dive
  $("main").dataset.mode="tess"; $("#nextbtn").hidden=true; $("#count").hidden=true; $("#tries").hidden=true; $("#note").hidden=true; $("#bar").style.width="0"; setPlay("pause"); renderTess(); }
// she is sent to a door; a locked one only says so
function pickRoom(i){ if(mode!=="tess"||tessIn>=0||tessT<TESS.choose) return; audio(); paused=false; setPlay("pause");
  if(!opens(i)){ tessNote=tessT; tessLocked=ROOMS[i]; sfx("ting"); return; }
  tessGoal=i; sfx("hop"); }
function enterRoom(id,visiting=false){
  if(id!==dreamWait) dreamWait=null; visit=visiting?id:null; $("#ending").hidden=true;
  if(id==="feeling"){ startFeel(); return; }
  if(SAGES[id]){ startSage(id); return; }
  if(id==="piano"||id==="garden"){ startDream(id); return; }
  if(id==="waiting"){ reset(); if(visiting){ Object.assign(P,{x:1.05,z:1.15,h:0.75,face:0.75,intro:1,third:true}); $("#view").textContent=L.first; } return; }
  if(id==="empty"){ startLaunch(); now=WEND+GATE+(visiting?DREAM.hall-0.6:-0.6); while(fired<events.length&&events[fired][0]<=now) fired++; setPlay("pause"); return; }
  startFilm(); if(id==="deck"){ P.t=FILM.read; play.reset(); }
}
// the card that closes a visit
function finishRoom(id){
  const known=endings.has(id); endings.add(id); try{ localStorage.setItem("sophia-endings",JSON.stringify([...endings])); }catch{}
  mode="ending"; visit=id; paused=false; keys.clear(); stopScore(); say(); yay(false); sfx(known?"ting":"box"); $("#nextbtn").hidden=true; $("#hint").hidden=true; $("#black").style.opacity=0; overlay("");
  fillEnding(); $("#ending").hidden=false; $("#ending button").focus({preventScroll:true});
}
function fillEnding(){
  if(!visit||!L.endings[visit]) return; const [title,text]=L.endings[visit], card_=$("#ending");
  card_.querySelector(".letter").textContent=L.ending+" "+LETTERS[visit];
  card_.querySelector("h2").textContent=title; card_.querySelector(".text").textContent=text;
  card_.querySelector(".count").textContent=collected()===ENDS.length?(visit==="last"?L.allDone:L.lastOpen):L.endingsCount+" "+collected()+"/"+ENDS.length;
  card_.querySelector("button").textContent=L.backToRooms;
}
$("#ending button").addEventListener("click",()=>{ const from=visit; $("#ending").hidden=true; ac&&ac.resume(); startTess(from); });
function tessStep(dt){
  const before=tessT; tessT+=dt;
  if(tessIn>=0&&ROOMS[tessDoor]==="last"&&before<tessIn+5&&tessT>=tessIn+5) sfx("paper");
  const cue=(t,name)=>before<t&&tessT>=t&&sfx(name);
  cue(0.3,"zap"); cue(TESS.dive,"go"); cue(TESS.choose,"ting");
  if(tessT>=TESS.choose&&tessIn<0){
    const f=(keys.has("up")?1:0)-(keys.has("down")?1:0), s=(keys.has("right")?1:0)-(keys.has("left")?1:0);
    if(f||s) tessGoal=null;
    const at=tess.step(dt,{f,s},look,tessGoal,opens);
    if(at!==null){ tessIn=tessT; tessDoor=at; tessGoal=null; sfx("go"); }
  }
  if(tessIn>=0&&ROOMS[tessDoor]!=="last"&&tessT-tessIn>=TESS.fly){ enterRoom(ROOMS[tessDoor],true); return; }
  if(tessIn>=0&&ROOMS[tessDoor]==="last"&&tessT-tessIn>=10.3){ renderTess(); finishRoom("last"); return; }
  renderTess();
}
function renderTess(){
  const whole=tessIn>=0&&ROOMS[tessDoor]==="last"?span(tessT,tessIn,tessIn+4.5):0;
  stage(5); const her=tess.update(tessT,cam,reduced,look,tessGoal,tessHover,{open:opens,whole});
  cam.fov=cam.aspect<0.95?Math.min(82,360/pi*Math.atan(Math.tan(52*pi/360)*Math.min(1.8,0.95/cam.aspect))):52; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  useRig("flight"); magic.update(-1,0,0); fox.visible=ready&&her.visible;
  if(fox.visible){ const move=clamp(her.speed/3);
    // weightless: the arms float out, the knees fold unevenly and the whole body turns over slowly
    const float=reduced?0:1, wave=(f,o)=>Math.sin(tessT*f+o)*float;
    pose({x:her.x,z:her.z,h:her.h,time:tessT,lift:her.y-0.45,spread:0.62+0.22*wave(0.8,0)+0.1*move,mood:{Smile:0.4+0.4*whole,Curious:tessHover!==null?0.4:0,Surprised:Math.max(Math.min(1,her.thrown*2),span(tessT,TESS.choose,TESS.choose+0.4)*(1-span(tessT,TESS.choose+1.4,TESS.choose+2)))}});
    const fwd=V(-Math.sin(her.h),0,-Math.cos(her.h)), across=V(1,0,0).applyAxisAngle(V(0,1,0),her.h+pi), centre=V(her.x,her.y,her.z);
    const lean=new T.Quaternion().setFromAxisAngle(V().crossVectors(V(0,1,0),fwd).normalize(),move*0.75*(1-her.thrown));
    lean.premultiply(new T.Quaternion().setFromAxisAngle(across,her.thrown*her.thrown*pi*6*float));
    const cartwheel=span(tessT%11,6.2,9.8)*pi*2*float;
    lean.multiply(new T.Quaternion().setFromAxisAngle(fwd,wave(0.41,0.6)*0.38+cartwheel)).multiply(new T.Quaternion().setFromAxisAngle(across,wave(0.31,2)*0.3));
    fox.position.sub(centre).applyQuaternion(lean).add(centre); fox.quaternion.premultiply(lean); fox.updateMatrixWorld(true);
    const beat=wave(3+move*5,0)*move*0.3;
    for(const [name,side] of [["Left",1],["Right",-1]]){
      spin(B[name+"UpLeg"],across,beat*side-0.34*side*side+wave(0.9,side*2)*0.32-(side>0?0.28:0));
      spin(B[name+"Leg"],across,0.5+wave(0.7,side)*0.34+Math.abs(beat)*0.5+(side<0?0.35:0)); }
    const top=V(0,1,0).applyQuaternion(lean);
    ["TailBase","Tail_01","Tail_02","Tail_03","Tail_04"].forEach((n,i)=>{ spin(B["POC_"+n],top,wave(1.5,-i*0.8)*0.2); spin(B["POC_"+n],across,wave(1.1,-i*0.6)*0.14); });
    fox.updateMatrixWorld(true); const push=Math.max(0.5,move); RIG.flight.dressing.thrust(tessT,push); blinkTail(0.3,tessT);
    const jets=[]; RIG.flight.model.traverse((o)=>{ if(o.name==="shoe") o.children.filter((f)=>f.name==="shoe-flame").forEach((f,i)=>{ if(i%2) return; jets.push({at:f.getWorldPosition(V()),way:V(0,-1,0).applyQuaternion(o.getWorldQuaternion(new T.Quaternion()))}); }); });
    tess.exhaust(jets,push); }
  else tess.exhaust([],0);
  if(whole===1){
    lastAlbum??=makeAlbum(T,tess.scene);
    lastAlbum(cam,epilogue(tessT-tessIn,reduced),reduced,{PT:0,EN:1,IT:2}[L.flag]??0);
    try { r.render(tess.scene,cam); } finally { lastAlbum(cam,null,reduced); }
  } else r.render(tess.scene,cam);
  // each name sits under its door, or waits at the edge of the screen pointing to it
  const open=tessT>=TESS.choose&&tessIn<0&&mode==="tess"; doorBox.hidden=!open;
  $("main").classList.toggle("pilot",open);
  $("#hint").hidden=!(open&&tessT<TESS.choose+9); $("#hint").textContent=$("main").classList.contains("touch")||matchMedia("(pointer:coarse)").matches?L.roomsTouch:L.roomsHint;
  if(open){ const c=r.domElement, v=V(), taken=[], bottomPad=72, pad=$("#pad"), padRight=pad.offsetWidth?pad.offsetLeft+pad.offsetWidth+6:0;
    const tip=$("#hint"); if(!tip.hidden&&tip.offsetWidth){ const a_=tip.getBoundingClientRect(), b_=c.getBoundingClientRect(); taken.push([a_.left+a_.width/2-b_.left,a_.top-b_.top,a_.width/2,a_.height]); }
    tess.doors.forEach((d,i)=>{ const b=doorButtons[i], id=ROOMS[i], isOpen=opens(i); b.hidden=!d.group.visible; if(b.hidden) return;
      if(isOpen) b.removeAttribute("aria-disabled"); else b.setAttribute("aria-disabled","true");
      v.set(0,-0.78,0); d.group.localToWorld(v); const behind=v.clone().applyMatrix4(cam.matrixWorldInverse).z>0; v.project(cam);
      let x=(v.x+1)/2*c.clientWidth, y=(1-v.y)/2*c.clientHeight;
      if(behind){ x=c.clientWidth-x; y=c.clientHeight-bottomPad; }
      const label=(isOpen?"":"🔒 ")+L.rooms[i]+(endings.has(id)?" · "+LETTERS[id]+" ✓":""); if(b.textContent!==label) b.textContent=label;
      const half=b.offsetWidth/2+6, cx=clamp(x,half,Math.max(half,c.clientWidth-half)), off=behind||x!==cx||y<56||y>c.clientHeight-bottomPad;
      const floor=padRight&&c.offsetLeft+cx-half<padRight?pad.offsetTop-c.offsetTop-44:c.clientHeight-bottomPad;
      let cy=clamp(y,56,Math.max(56,floor)), bx=cx; const tall_=b.offsetHeight||36;
      const low=(at)=>padRight&&c.offsetLeft+at-half<padRight?pad.offsetTop-c.offsetTop-44:c.clientHeight-bottomPad;
      const free=(px_,py_)=>py_>=56&&py_<=low(px_)&&px_>=half&&px_<=c.clientWidth-half&&!taken.some(([px,py,pw,ph])=>py_<py+ph+3&&py_+tall_+3>py&&Math.abs(px_-px)<pw+half-4);
      // the nearest clear spot: up or down first, then to either side
      if(!free(bx,cy)){ const spots=[]; for(const col of [0,-1,1,-2,2,-3,3]) for(let k=-14;k<=14;k++) spots.push([cx+col*(half*2+2),cy+k*22,Math.abs(col)*half*1.6+Math.abs(k)*22]);
        const spot=spots.sort((m,n)=>m[2]-n[2]).find(([sx,sy])=>free(sx,sy)); if(spot) [bx,cy]=spot; }
      taken.push([bx,cy,half,tall_]);
      b.classList.toggle("far",off); b.style.left=(c.offsetLeft+bx)+"px"; b.style.top=(c.offsetTop+cy)+"px"; }); }
  $("#black").style.opacity=Math.max(1-span(tessT,0,0.6),tessIn<0||ROOMS[tessDoor]==="last"?0:span(tessT-tessIn,TESS.fly-0.7,TESS.fly));
  let cap="", a=0;
  for(const [x0,x1,key_] of [[0.8,TESS.dive,0],[TESS.dive+0.6,TESS.choose+2.6,1]]){ const v=line(tessT,x0,x1); if(v){cap=L.tess[key_];a=v;} }
  if(whole>0){ cap=tessT-tessIn>5?L.albumReturn:L.tess[3]; a=span(tessT,tessIn+0.8,tessIn+1.6); }
  else if(tessT-tessNote<(tessLocked==="han"?5.5:3)){ cap=tessLocked==="han"?L.han:L.tess[2]; a=1; }
  overlay(cap,0,0,false,a);
}
// a tap on any other cell of the lattice finds it locked
function knock(e){ if(mode!=="tess"||tessIn>=0||tessT<TESS.choose) return; const box_=r.domElement.getBoundingClientRect(), ray=new T.Raycaster();
  ray.setFromCamera(new T.Vector2((e.clientX-box_.left)/box_.width*2-1,1-(e.clientY-box_.top)/box_.height*2),cam);
  const hit_=tess.doors.findIndex((d)=>d.group.visible&&ray.intersectObject(d.picture).length);
  if(hit_>=0) pickRoom(hit_); else { tessNote=tessT; tessLocked=""; tessGoal=null; sfx("ting"); } }
window.ejectTest=(id,after)=>{ startTess(id); const from=tessT; for(let k=0;k<Math.round(after*30);k++){ tessT+=1/30; tess.step(1/30,{f:0,s:0},look,null,opens); renderTess(); } paused=true; renderTess(); };
window.tessTest=(t,o={})=>{ startTess(); tessT=t; tessHover=o.hover??null; if(o.look) Object.assign(look,o.look); if(o.door!==undefined) tess.home(o.door); if(o.inside!==undefined){ tessDoor=ROOMS.indexOf(o.inside); tessIn=t-(o.since??0); tess.home(tessDoor); } paused=true; renderTess(); };
window.endingTest=(id,ids)=>{ if(ids) endings=new Set(ids); startTess(id); paused=true; finishRoom(id); };
// ---------- the room of what is felt ----------
const feeling=buildFeeling(T,{card});
let feelT=0, poked=-9;
function startFeel(){ $("main").classList.remove("launch"); leaveLaunch(); look.yaw=look.pitch=0; document.exitPointerLock?.(); mode="feel"; feelT=0; poked=-9; paused=false; keys.clear(); leap=null; auto=false; yay(false); say(); stopScore(); blush(0);
  $("main").dataset.mode="feel"; $("#nextbtn").hidden=true; $("#count").hidden=true; $("#tries").hidden=true; $("#note").hidden=true; $("#bar").style.width="0"; setPlay("pause"); renderFeel(); }
function feelStep(dt){
  const before=feelT; feelT+=dt; const cue=(t,name)=>before<t&&feelT>=t&&sfx(name);
  if(Math.floor(beats(feelT))>Math.floor(beats(before))){ noise(.09,72,5,.55); setTimeout(()=>{ if(mode==="feel"&&!paused) noise(.08,60,5,.35); },190); }
  cue(0.4,"hum"); cue(FEEL.emotion+1.6,"uuh"); cue(FEEL.emotion+4.4,"paper"); cue(FEEL.feeling+2.4,"ting");
  for(let i=0;i<6;i++) cue(FEEL.memory+0.6+i*0.5,"ting");
  cue(FEEL.choose+0.4,"box"); cue(FEEL.choose+4,"hi"); cue(FEEL.whole+0.5,"hum");
  renderFeel(); $("#bar").style.width=(100*clamp(feelT/FEEL.end))+"%";
  if(feelT>=FEEL.end&&visit==="feeling"){ finishRoom("feeling"); return; }
  if(feelT>=FEEL.end){ mode="feelEnd"; setPlay("replay"); $("#nextbtn").textContent=L.next+" ▶"; $("#nextbtn").hidden=false; }
}
function renderFeel(){
  const t=Math.min(feelT,FEEL.end); stage(6); lens(46);
  const her=feeling.update(t,cam,reduced,look,Math.max(0,1-(clock-poked)*2),{emotions:L.emotions,knowFeel:L.knowFeel});
  cam.updateProjectionMatrix(); cam.updateMatrixWorld(); useRig(visit?"flight":"mascot"); fox.visible=ready;
  if(fox.visible){
    pose({x:her.x,z:her.z,h:pi-her.turn,time:t,lift:her.y,spread:Math.max(her.startled*0.5,her.whole*(1-her.paws)*0.5,0.12),
      mood:{Surprised:Math.max(her.startled,her.emotion===0||her.emotion===4?0.8:0),Blink_Both:Math.max(her.shut,her.emotion===5||her.emotion===2?0.5:0),Curious:her.split*(1-her.broken),
        Smile:her.emotion>=0?(her.emotion===1||her.emotion===7?1:0):Math.max(her.lean,her.whole,her.broken,her.remember*0.6*(1-her.split),span(t,FEEL.emotion+4.8,FEEL.emotion+5.6)*(1-her.notice))}});
    if(her.paws>0.01){ const chest=V(her.x,her.y+0.6,her.z+0.24); // a paw over her heart, then both
      reach([B.LeftForeArm,B.LeftArm],B.LeftHand,chest.clone().add(V(0.07,0,0)),her.paws);
      reach([B.RightForeArm,B.RightArm],B.RightHand,chest.clone().add(V(-0.07,0,0)),her.paws*her.paws); }
    if(her.startled>0) spin(B.Head,V(0,1,0),-0.5*her.startled);
    fox.updateMatrixWorld(true); blush(Math.max(her.lean,her.whole)*0.7); blinkTail(0.15+her.startled*0.5+her.whole*0.5,t);
  }
  r.render(feeling.scene,cam);
  $("#black").style.opacity=1-span(t,0,1.2);
  const tag=$("#alt"), which=t>=FEEL.memory+1&&t<FEEL.choose?2:t>=FEEL.feeling+2.5&&t<FEEL.memory?1:t>=FEEL.body+2.5&&t<FEEL.emotion?0:-1;
  tag.hidden=which<0; tag.classList.remove("panel"); if(which>=0) tag.textContent=L.selves[which];
  let cap="", a=0;
  [[0.6,3.4],[FEEL.body+0.6,FEEL.emotion-0.4],[FEEL.emotion+0.6,FEEL.gamut-0.4],[FEEL.gamut+0.4,FEEL.gamut+4.6],[FEEL.gamut+5,FEEL.feeling-0.4],[FEEL.feeling+0.6,FEEL.memory-0.4],[FEEL.memory+0.6,FEEL.choose-0.4],[FEEL.choose+0.6,FEEL.descartes-0.4],[FEEL.descartes+0.4,FEEL.descartes+4.4],[FEEL.descartes+4.8,FEEL.descartes+8.6],[FEEL.descartes+9,FEEL.whole-0.2],[FEEL.whole+0.6,FEEL.end+1]].forEach(([x0,x1],i)=>{ const v=line(t,x0,x1); if(v){cap=L.feel[i];a=v;} });
  overlay(cap,0,0,false,a); $("#hint").hidden=true;
}
vp.addEventListener("pointerup",(e)=>{ if(mode==="feel"&&!paused&&tapAt&&Math.hypot(e.clientX-tapAt[0],e.clientY-tapAt[1])<8){ poked=clock; noise(.1,90,5,.5); } });
window.feelTest=(t)=>{ startFeel(); feelT=t; paused=true; renderFeel(); };
// after the dot: the ring, the passage of hexagrams and the empty room
// A slip in the wormhole: for a blink she is each of her other two selves. Twice, and briefly.
const SLIPS=[9.3,DREAM.tunnel+1.7], SLIP=0.34;
function otherSelves(d,her){
  if(!sophias) return;
  let who=null, k=0;
  if(!reduced&&her.visible) for(const at of SLIPS) for(const [n,form] of [[0,sophias.anime],[1,sophias.kitsune]]){ const u=(d-at-n*SLIP)/SLIP; if(u>=0&&u<1){ who=form; k=u; } }
  for(const form of [sophias.anime,sophias.kitsune]) if(form!==who&&form.root.parent===dream.scene) form.root.visible=false;
  if(!who) return;
  if(who.root.parent!==dream.scene) dream.scene.add(who.root);
  const walking=who===sophias.kitsune;
  who.root.visible=true; who.root.scale.setScalar(walking?1.2:1.18); who.root.position.set(her.x,her.y+(walking?0.04:-0.1),her.z); who.root.rotation.set(0,walking?-0.9:0,her.roll||0);
  who.glow.value=Math.max(0,1-Math.min(k,1-k)*4)*0.85;
  if(walking) who.pose(d,0); else { who.reset(); who.arms(); who.aim("LeftArm","LeftForeArm",who.out(V(0.8,-0.4,0))); who.aim("RightArm","RightForeArm",who.out(V(-0.8,-0.4,0))); }
  fox.visible=false;
}
function renderDream(d){
  stage(4); const her=dream.update(d,cam,reduced,look);
  lens(48+(her.press||0)*9*(1+(her.squeeze||0))); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  fox.visible=ready&&her.visible; useRig(her.clean?"mascot":"flight");
  if(fox.visible){
    const hall=d>=DREAM.hall, turned=span(d,DREAM.butterflies+2,DREAM.butterflies+3.5);
    pose({x:her.x,z:her.z,h:pi+(hall?-0.35*turned*(1-span(d,DREAM.fish,DREAM.fish+1)):0),time:d,lift:her.y,sit:her.sit,spread:her.spread,
      mood:d<DREAM.ride?{Surprised:span(d,0.3,0.9)*(1-span(d,2.4,3.2)),Smile:span(d,3,3.8)}:hall?{Smile:0.35+0.6*turned,Blink_Both:span(d,DREAM.hall+1.5,DREAM.hall+2.2)*(1-span(d,DREAM.tails+0.2,DREAM.tails+0.8))}:{Surprised:span(d,DREAM.tunnel+0.4,DREAM.tunnel+1)*(1-span(d,DREAM.signs+1,DREAM.signs+2)),Smile:span(d,DREAM.signs+3,DREAM.signs+4)}});
    if(her.sit>0){ const chest=V(her.x,her.y+0.5,her.z+0.24); // paws together
      reach([B.LeftForeArm,B.LeftArm],B.LeftHand,chest.clone().add(V(0.05,0,0)),her.sit*(1-turned*0.8));
      reach([B.RightForeArm,B.RightArm],B.RightHand,chest.clone().add(V(-0.05,0,0)),her.sit*(1-turned*0.8)); }
    if(her.roll){ const centre=V(her.x,her.y+0.48,her.z), q=new T.Quaternion().setFromAxisAngle(V(0,0,1),her.roll);
      fox.position.sub(centre).applyQuaternion(q).add(centre); fox.quaternion.premultiply(q); }
    if(her.flip){ const centre=V(her.x,her.y+0.48,her.z), q=new T.Quaternion().setFromAxisAngle(V(1,0,0),her.flip);
      fox.position.sub(centre).applyQuaternion(q).add(centre); fox.quaternion.premultiply(q); }
    if(d<DREAM.ride) smileMouth(span(d,3,3.8));
    if(her.squeeze){ const long=1+her.squeeze*0.24; fox.scale.set(1/Math.sqrt(long),long,1/Math.sqrt(long)); fox.position.y-=0.48*(long-1); } // the pressure pulls at her too
    fox.updateMatrixWorld(true); blush(hall?turned*0.6:0); blinkTail(hall?0.5*span(d,DREAM.tails,DREAM.tails+2):0.25,d);
  }
  otherSelves(d,her);
  r.render(dream.scene,cam); fox.scale.setScalar(1);
}
function leaveLaunch(){ $("#ending").hidden=true; $("main").classList.remove("pilot"); stayReset(); $("#doors").hidden=true; cam.up.set(0,1,0); look.yaw=look.pitch=0; look.zoom=1; look.id=null; $("#autocam").hidden=true; $("#relaunch").hidden=true; ascent.off(); $("#alt").hidden=true; $("#letters").hidden=true; }
// Her handwriting closes the story, stroke by stroke in the order it was written.
// Each pixel stores when the pen reached it (red), its ink (green) and its colour (blue).
const pen=(()=>{
  const el=$("#letters"), canvas=el.querySelector(".ink"), armCanvas=el.querySelector(".arm"), source=el.querySelector(".strokes"), hand=el.querySelector(".hand");
  const {size:[w,h],nib,art,path}=JSON.parse(el.querySelector("script").textContent), c=canvas.getContext("2d"), a=armCanvas.getContext("2d");
  canvas.width=w*2; canvas.height=h*2;
  let image=null, order=null, when=null, drawn=0, shown=-1;
  function prepare(){
    const off=document.createElement("canvas"); off.width=w*2; off.height=h*2; const o=off.getContext("2d",{willReadFrequently:true});
    o.drawImage(source,0,0); const data=o.getImageData(0,0,w*2,h*2).data, ink=[];
    image=c.createImageData(w*2,h*2); const time=(i)=>data[i]*128+(data[i+2]&127);
    for(let i=0;i<data.length;i+=4){ if(!data[i+1]) continue; image.data.set(data[i+2]>127?[214,74,60]:[250,232,190],i); ink.push([time(i),i,data[i+1]]); }
    ink.sort((p,q)=>p[0]-q[0]); when=ink.map((p)=>p[0]); order=ink;
  }
  // only the pixels the pen has crossed since the last frame are touched
  function paint(p){
    if(!order){ if(!source.complete||!source.naturalWidth) return; prepare(); }
    const now=Math.round(p*32001); if(now===shown) return;
    if(now<shown){ for(const [,i] of order) image.data[i+3]=0; drawn=0; c.clearRect(0,0,w*2,h*2); }
    shown=now;
    let x0=w*2, y0=h*2, x1=-1, y1=-1;
    for(;drawn<order.length&&when[drawn]<now;drawn++){ const [,i,alpha]=order[drawn]; image.data[i+3]=alpha;
      const x=(i/4)%(w*2), y=Math.floor(i/4/(w*2)); x0=Math.min(x0,x); x1=Math.max(x1,x); y0=Math.min(y0,y); y1=Math.max(y1,y); }
    if(x1>=0) c.putImageData(image,0,0,x0,y0,x1-x0+1,y1-y0+1);
  }
  // brightness and shadow are painted once: filtering every frame stutters on phones
  let glove=null;
  function dress(){
    glove=document.createElement("canvas"); glove.width=hand.naturalWidth+80; glove.height=hand.naturalHeight+80; const g=glove.getContext("2d");
    g.filter="brightness(1.3)"; g.shadowColor="#000a"; g.shadowBlur=28; g.shadowOffsetX=18; g.shadowOffsetY=24; g.drawImage(hand,40,40);
  }
  // the hand glides over pen lifts, and the camera follows a much calmer line
  const mean=(p,span,n)=>{ let x=0, y=0; for(let k=-n;k<=n;k++){ const q=at(p+k*span/n); x+=q[0]; y+=q[1]; } return [x/(2*n+1),y/(2*n+1)]; };
  // the nib at a given moment, in fractions of the title
  function at(p){
    const k=clamp(p,0,1)*(path.length-1), i=Math.min(path.length-2,Math.floor(k)), f=k-i;
    return [path[i][0]+(path[i+1][0]-path[i][0])*f, path[i][1]+(path[i+1][1]-path[i][1])*f];
  }
  // The fingers follow every loop; the forearm only follows the drift of the line,
  // turning about an elbow that stays below and to the right, off the screen.
  function move(p,enter,leaving,pull){
    const lens=el.querySelector(".lens"), gone=ease(leaving); armCanvas.hidden=leaving>=1||reduced; lens.hidden=reduced;
    if(reduced||!hand.naturalWidth){ canvas.style.transform=""; return; }
    if(!glove) dress();
    const view=vp.getBoundingClientRect(), box=el.getBoundingClientRect(), W=view.width, H=view.height, ratio=Math.min(2,devicePixelRatio||1);
    if(armCanvas.width!==Math.round(W*ratio)||armCanvas.height!==Math.round(H*ratio)){ armCanvas.width=Math.round(W*ratio); armCanvas.height=Math.round(H*ratio); }
    const frame={left:`${view.left-box.left}px`,top:`${view.top-box.top}px`,width:`${W}px`,height:`${H}px`};
    Object.assign(armCanvas.style,frame); Object.assign(lens.style,frame,{opacity:1-ease(pull)});
    const tw=box.width, th=canvas.clientHeight, s=tw*0.42/(1550*art);
    // One slow, even pull-back. Zoom eases in ratios so it never seems to jump.
    const near=clamp(W/(tw*0.5),1.6,2.2), zoom=Math.pow(near,1-pull*pull*(3-2*pull)), held=(zoom-1)/(near-1);
    const left=box.left-view.left, top=box.top-view.top, cx=W*(0.5+0.1*held), cy=H*(0.5-0.04*held);
    const lookX=(left+mean(p,0.11,24)[0]*tw)*held+cx*(1-held), lookY=(top+th/2)*held+cy*(1-held);
    canvas.style.transformOrigin="0 0";
    canvas.style.transform=`translate(${cx-left+zoom*(left-lookX)}px,${cy-top+zoom*(top-lookY)}px) scale(${zoom})`;
    if(armCanvas.hidden) return;
    a.setTransform(ratio,0,0,ratio,0,0); a.clearRect(0,0,W,H);
    const [x,y]=mean(p,0.007,4), [drift,level]=mean(p,0.09,12), arrive=1-ease(enter);
    const turn=(2+19*drift+(level-0.5)*4-arrive*10+gone*12)*pi/180;
    a.translate(cx,cy); a.scale(zoom,zoom); a.translate(-lookX,-lookY);
    a.translate(left+x*tw+(arrive*0.35+gone*0.55)*tw, top+y*th+(arrive*0.5+gone*0.7)*tw);
    a.rotate(turn);
    a.drawImage(glove,-(nib[0]+40)*s,-(nib[1]+40)*s,glove.width*s,glove.height*s);
  }
  return {paint,move,canvas};
})();
function writing(u){
  const el=$("#letters"); el.hidden=u<WRITE; if(el.hidden) return;
  // linear: the stroke data already sets the pace of the pen
  const p=reduced?1:clamp((u-WRITE-0.8)/8.2);
  pen.paint(p); pen.move(p,clamp((u-WRITE)/0.9),clamp((u-WRITE-9)/0.95),clamp((u-WRITE-4.8)/5.1));
}

// ---------- the two film scenes ----------
const reading=buildOrbitReading(T,{solid,flat,card,earth});
// the belt and the bubble helmet belong to the chair only
const strapIn=()=>{ if(RIG.flight) RIG.flight.helmet.visible=true; };
const FILM={read:8, end:30};
let album, lastAlbum;
const readingNow=()=>visit==="orbit"||P.t<FILM.read;
const FACING=pi+0.62; // turned toward the window
const lens=(deg)=>{ cam.fov=360/pi*Math.atan(Math.tan(deg*pi/360)*clamp(1.15/cam.aspect,1,2.1)); };
const blush=(v)=>faces.forEach((m)=>{ const i=m.morphTargetDictionary.Blush; if(i!==undefined) m.morphTargetInfluences[i]=v; });
// While she reads, the same pen writes a note in the margin. The book is too small to
// read on a phone, so a close-up of the page floats above it.
const note=(()=>{
  const card=$("#note"), c=card.getContext("2d");
  card.width=900; card.height=Math.round(900*pen.canvas.height/pen.canvas.width); // small enough that a fine nib survives on a phone
  const small=document.createElement("canvas"); small.width=512; small.height=Math.round(512*card.height/card.width);
  const s=small.getContext("2d"), ink=new T.CanvasTexture(small); ink.colorSpace=T.SRGBColorSpace;
  const margin=new T.Mesh(new T.PlaneGeometry(0.16,0.16*small.height/small.width),new T.MeshBasicMaterial({map:ink,transparent:true}));
  margin.rotation.x=-pi/2; margin.position.set(0.092,0.0035,0.094); reading.page.add(margin);
  let shown=-1;
  return (t)=>{
    card.hidden=t<0.9; const p=reduced?1:clamp((t-1.1)/5.4);
    pen.paint(p); if(p===shown) return; shown=p;
    for(const [g,cv] of [[c,card],[s,small]]){ // the same ink, darkened for paper
      g.globalCompositeOperation="source-over"; g.clearRect(0,0,cv.width,cv.height);
      for(const [dx,dy] of cv===card?[[0,0],[1.6,0],[-1.6,0],[0,1.6],[0,-1.6],[1.1,1.1],[-1.1,-1.1]]:[[0,0]]) g.drawImage(pen.canvas,dx,dy,cv.width,cv.height); // a broader stroke on the card
      g.globalCompositeOperation="source-atop"; g.fillStyle=cv===card?"#ffe9ac":"rgba(34,20,12,.82)"; g.fillRect(0,0,cv.width,cv.height); }
    ink.needsUpdate=true;
  };
})();
// The viewer's head, free inside the ship: from the composed shot it turns all the
// way round, stepping towards the middle of the cabin and opening the lens as it goes.
function turnHead(target,fov){
  const away=(1-Math.cos(look.yaw))/2;
  cam.position.lerp(V(0.9,1.55,1.6),away);
  const dir=target.clone().sub(cam.position).lerp(V(0,0,-1),away).normalize();
  dir.applyAxisAngle(V(0,1,0),look.yaw);
  const side=V().crossVectors(dir,V(0,1,0)).normalize(), level=Math.asin(dir.y);
  dir.applyAxisAngle(side,clamp(level+look.pitch*1.5,-0.72,1.3)-level);
  lens(fov+24*Math.max(away,Math.min(1,Math.abs(look.pitch))));
  cam.lookAt(dir.add(cam.position));
}
// (the room after the dot can be looked round too)
const aboardShip=()=>((mode==="film"||mode==="filmEnd")&&readingNow())||(mode==="cine"&&((now-WEND>=CABIN&&now-WEND<ORBIT)||(now-WEND>=GATE+DREAM.hall&&now-WEND<WRITE)));
// Strapped into the seat with the book open: shared by the reading scene and the climb.
function seated(t,h,{lookUp,lifting=0,mood={},turn=0.3}){
  const breath=reduced?0:Math.sin(t*2.2)*0.006;
  pose({x:0,z:0,h,sit:1,time:t,mood});
  fox.position.y=0.2+breath; fox.updateMatrixWorld(true);
  const fwd=V(-Math.sin(h),0,-Math.cos(h)), right=V(Math.cos(h),0,-Math.sin(h)), up=V(0,1,0);
  const shoulders=wp(B.RightArm).add(wp(B.LeftArm)).multiplyScalar(0.5);
  const arm=wp(B.RightArm).distanceTo(wp(B.RightForeArm))+wp(B.RightForeArm).distanceTo(wp(B.RightHand));
  const hold=shoulders.clone().addScaledVector(fwd,arm*0.82).addScaledVector(up,-arm*1.02);
  reading.book.position.copy(hold); reading.book.rotation.set(0.42,h+pi,0,"YXZ");
  for(const [side,name] of [[1,"Right"],[-1,"Left"]]){
    const grip=hold.clone().addScaledVector(right,side*0.17).addScaledVector(up,-0.01+(side<0?lifting*0.07:0));
    reach([B[name+"ForeArm"],B[name+"Arm"]],B[name+"Hand"],grip,1); }
  reading.page.rotation.z=0.16+lifting*1.3;
  spin(B.Neck,right,-0.2*(1-lookUp)); spin(B.Head,right,-0.3*(1-lookUp)+0.06*lookUp); spin(B.Head,up,turn*lookUp);
  blinkTail(0.15,t);
  const hips=wp(B.Hips); reading.chair.position.set(hips.x,hips.y-0.09,hips.z); reading.chair.rotation.y=h+pi;
  return hips;
}
function readScene(t,dance=null){
  stage(3); useRig("flight"); strapIn(); reading.ascent(false);
  const lookUp=dance&&t>8?span(t,8,9)*(1-span(t,31.5,33))+span(t,37.6,38.4):span(t,0,0.9)*(1-span(t,1,1.8))+span(t,3,3.5)*(1-span(t,4.3,4.9))+span(t,6,6.9);
  const lifting=span(t,4.9,5.5)*(1-span(t,5.6,6.2));
  const hips=seated(t,FACING,{lookUp,lifting,mood:{Curious:span(t,3,3.5)*(1-span(t,4.3,4.9)),Smile:span(t,6.4,7.4),Thoughtful:span(t,1.4,2)*(1-span(t,3,3.4))}});
  reading.paint(t); if(dance) $("#note").hidden=true; else note(t);
  const drift=reduced?0:span(t,0,FILM.read);
  const tall=cam.aspect<1; // on a phone, keep her in the middle
  cam.position.set((tall?0.3:0.75)+drift*0.25,1.3,(tall?3.5:3.9)-drift*0.25); const aim=V(tall?0.46:1.25,hips.y+(tall?0.5:0.6),0);
  if(dance){
    if(!tall) aim.y-=0.22; // leave the captions the floor, not her shoes
    cam.position.lerp(V(1.25,1.5,-0.4),dance.window);
    aim.lerp(V(1.25,1.3,-4),dance.window);
  }
  turnHead(aim,36);
  cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  if(dance){
    album??=makeAlbum(T,reading.scene);
    album(cam,dance,reduced,{PT:0,EN:1,IT:2}[L.flag]??0);
    try { r.render(reading.scene,cam); } finally { album(cam,null,reduced); }
  } else r.render(reading.scene,cam);
}
// The climb from inside: she reads, looks up when the world outside changes, and the
// landscape does the talking. Dragging lets the viewer lean around the window.
function ascentCabin(u,km){
  stage(3); useRig("flight"); strapIn(); reading.ascent(true); $("#note").hidden=true; fox.visible=ready; fox.scale.setScalar(1);
  const t=u-CABIN, at=(a,b)=>span(u,a,a+0.7)*(1-span(u,b,b+0.7));
  const wonder=at(CABIN+0.2,CABIN+2.6)+at(22.8,25.6)+at(28,30.6);
  // the aurora: she turns to her left, lights up, and is back in the book before it fades
  const awe=span(u,34,34.5)*(1-span(u,36.5,37));
  const lookUp=clamp(wonder+awe), lifting=span(t,7.2,7.8)*(1-span(t,7.9,8.5))+span(t,12.6,13.2)*(1-span(t,13.3,13.9));
  const hips=seated(t,pi+1.12,{lookUp,lifting,turn:-0.08-0.75*awe,mood:{Curious:at(22.8,25.6),Surprised:0.4*awe*(1-span(u,34.7,35.3)),Smile:clamp(at(28,30.6)+awe),Blink_Both:0.3*span(u,35.1,35.6)*awe,Thoughtful:0.6*(1-lookUp)}});
  const gaze=V(Math.cos(pi+1.12),0,-Math.sin(pi+1.12)); // chin up, eyes on the window
  spin(B.Neck,gaze,0.12*lookUp); spin(B.Head,gaze,0.2*lookUp);
  spin(B.Neck,V(0,1,0),-0.4*awe); // round to her left as the screen has it, so the smile shows
  const turn=(p)=>Math.min(1,Math.max(0,(p-CABIN)/(ORBIT-CABIN)));
  const sky=reading.sky, s=reduced?0:t;
  sky.alt.value=km; sky.time.value=s; sky.climb.value=s*(1-turn(u))*0.5;
  sky.travel.value=reduced?0:t*0.035+t*t*0.0042; // slow at first, then fast: the climb has turned sideways
  sky.roll.value=0.1*(1-span(u,CABIN,CABIN+14)); // the horizon settles level as the ship pitches over
  const tall=cam.aspect<1, drift=reduced?0:span(u,CABIN,ORBIT);
  smileMouth(awe*span(u,34.5,35)); blush(awe*0.8);
  const fov=41-(tall?7:14)*awe; lens(fov); // close enough to read her face
  cam.position.set((tall?0.55:1.3)+drift*0.14,tall?1.58:1.45,(4.3)-drift*0.14);
  turnHead(V(tall?0.68-0.4*awe:2.05-1.35*awe,tall?1.52:hips.y+0.8-0.12*awe,0),fov);
  if(!reduced) cam.position.y+=Math.sin(u*31)*0.0022*(1-span(u,CABIN,CABIN+10)); // the engines, still pushing hard
  cam.updateProjectionMatrix(); cam.updateMatrixWorld(); r.render(reading.scene,cam);
}
// ---------- play in zero gravity (play.mjs does the moving) ----------
var grin=null; // a small curve for a mouth: her morph alone is too faint to read as a smile
function smileMouth(amount){
  if(!grin){ const R=0.027, SPAN=2.3; grin=new T.Group(); const arc=new T.Mesh(new T.TorusGeometry(R,0.0036,6,28,SPAN),flat(0x3a1a12)); arc.rotation.z=-pi/2-SPAN/2; arc.position.set(0,R,0.008); grin.add(arc);
    grin.position.set(0.1474,0.0333,-0.0535); grin.quaternion.set(-0.0971,0.8,0.1347,0.5766).normalize(); RIG.flight.B.Head.add(grin); }
  grin.visible=amount>0.45; grin.scale.setScalar((0.6+0.4*clamp(amount))/1.5);
}
function renderPlay(){
  const s=play.state; stage(2); useRig("flight"); magic.update(-1,0,0); bust.visible=false; memoryBird.visible=false; toys.group.visible=true;
  const speed=s.vel.length(), t=s.t, calm=s.mode==="thanks", thanks=calm?s.thanksT:0, move=reduced?0:1;
  const smile=Math.max(s.happy,s.hold*0.6,span(thanks,0.6,1.3)), bow=calm?bowing(thanks):0;
  pose({x:s.pos.x,z:s.pos.z,h:pi,time:t*1.5,lift:s.pos.y-0.48,spread:s.trick?.kind==="twirl"?Math.sin(pi*s.trick.k):Math.max(0,s.happy-0.5)*(1-s.hold),
    mood:{Smile:smile,Surprised:s.mode==="chase"&&s.drag?0.5:0,Blink_Both:calm?Math.min(1,bow*1.6):(s.happy>0.75?0.9:0)}});
  // the whole body turns about her middle
  const centre=V(s.pos.x,s.pos.y,s.pos.z); fox.position.sub(centre).applyQuaternion(s.quat).add(centre); fox.quaternion.premultiply(s.quat); fox.updateMatrixWorld(true);
  const across=V(1,0,0).applyQuaternion(s.quat), up=V(0,1,0).applyQuaternion(s.quat), fwd=V(0,0,1).applyQuaternion(s.quat);
  // legs paddle faster the faster she flies, and tuck in for a somersault
  const tuck=s.trick?.kind==="flip"?Math.sin(pi*s.trick.k):0, beat=Math.sin(t*(5+speed*3))*(0.16+Math.min(0.45,speed*0.2))*move*(1-tuck)*(calm?0.3:1);
  for(const [name,side] of [["Left",1],["Right",-1]]){ spin(B[name+"UpLeg"],across,beat*side-tuck*0.9); spin(B[name+"Leg"],across,-beat*side*0.7+Math.abs(beat)*0.4+tuck*1.2); }
  ["TailBase","Tail_01","Tail_02","Tail_03","Tail_04"].forEach((n,i)=>spin(B["POC_"+n],up,(Math.sin(t*4-i*0.8)*0.12-clamp(s.vel.x*0.09,-0.22,0.22))*move));
  // she keeps an eye on the ball
  const to=s.ball.clone().sub(wp(B.Head)); if(!calm){ const yaw=clamp(Math.atan2(to.dot(across),to.dot(fwd)),-0.7,0.7); spin(B.Neck,up,yaw*0.3); spin(B.Head,up,yaw*0.4); }
  const paws_=s.hold>s.reach?s.hold:s.reach*(s.trick?0.4:1);
  if(paws_>0.02) for(const [name,side] of [["Left",1],["Right",-1]]){
    const open=0.12+(1-s.hold)*0.05; reach([B[name+"ForeArm"],B[name+"Arm"]],B[name+"Hand"],s.ball.clone().addScaledVector(across,side*open),paws_*0.95); }
  const waving=span(thanks,1.1,1.45)*(1-span(thanks,2.5,2.9));
  if(waving>0){ // first she waves: from the bind pose, one bone at a time, so the sleeve never twists on itself
    const k=waving, out=across.clone().negate(), sway=Math.sin(t*11)*0.07*move;
    for(const name of ["RightArm","RightForeArm","RightHand"]) B[name].quaternion.slerp(rest.get(B[name]),k);
    fox.updateMatrixWorld(true);
    const aim=(bone,end,x,y,z)=>reach([bone],end,wp(bone).addScaledVector(out,x).addScaledVector(up,y).addScaledVector(fwd,z),k);
    aim(B.RightArm,B.RightForeArm,0.3,-0.07,0.14); aim(B.RightForeArm,B.RightHand,0.1+sway,0.27,0.1); }
  // and last, the bow of "arigatō gozaimasu": from the waist, the head lowest of all
  if(bow>0){ spin(B.Spine,across,0.13*bow); spin(B.Spine1,across,0.13*bow); spin(B.Neck,across,0.14*bow); spin(B.Head,across,0.2*bow); }
  const pull=clamp(speed*0.035,0,0.09)*move; fox.scale.set(1-pull*0.5,1+pull,1-pull*0.5); fox.updateMatrixWorld(true);
  smileMouth(smile);
  blush(smile*0.9); blinkTail(0.12+0.4*s.happy,t);
  RIG.flight.dressing.thrust(t,clamp(speed/2.2)); toys.update(s); paintWindow(t,false); deck.setReady(false); deck.update(t,{held:s.ball});
  const tall=cam.aspect<1, close=span(thanks,0.4,1.8), follow=tall?0.72:0.22;
  lens(tall?40:50); cam.position.set(s.pos.x*follow*(1-close),1.4-close*0.1,(tall?2.4:2.85)-close*(tall?0.4:0.9)); cam.lookAt(s.pos.x*(tall?0.8:0.35)*(1-close),(tall?1.38:1.25)-close*(tall?0.25:0.08),-0.8+close*0.6);
  cam.updateProjectionMatrix(); cam.updateMatrixWorld(); r.render(cabin,cam); fox.scale.setScalar(1);
}
function playSounds(){ const names={catch:"hi",toss:"hop",trick:"uuh",hoop:"ting",bounce:"blip",thanks:"hum",bow:"ting"}; for(const e of play.state.events.splice(0)){ sfx(names[e]); if(e==="thanks"){ yay(L.obrigada,2200); clip("obrigada",1.3); } if(e==="bow") yay(L.arigato,3000); } }
function renderFilm(t){
  paws.forEach((g)=>g.visible=false); body.visible=false; ring.visible=false; fox.visible=ready; rocket.visible=false; fox.scale.setScalar(1);
  blush(0);
  if(visit==="orbit"){
    const frame=danceFrame(t,L.flag,reduced);
    readScene(t,frame);
    clearMem(); showTries(false); $("#count").hidden=true;
    $("#autocam").hidden=Math.abs(look.yaw)+Math.abs(look.pitch)<=0.02;
    $("#hint").hidden=!(t>=45&&t<47.4); $("#hint").textContent=L.lookHint;
    $("#black").style.opacity=frame.black;
    overlay(frame.text,0,0,false,frame.alpha);
    $("#cap").dataset.voice="whisper";
    const head=$("#chapter"); head.hidden=!frame.chapter; head.textContent=frame.chapter; head.style.opacity=frame.chapterAlpha;
    return;
  }
  const first=t<FILM.read;
  if(first) readScene(t); else { look.yaw=look.pitch=0; renderPlay(); }
  clearMem(); showTries(false); $("#count").hidden=true;
  $("#autocam").hidden=!(first&&Math.abs(look.yaw)+Math.abs(look.pitch)>0.02); $("#hint").hidden=!(first&&t>3.4&&t<7); $("#hint").textContent=L.lookHint;
  $("#black").style.opacity=Math.max(1-span(t,0,0.6),span(t,FILM.read-0.5,FILM.read)*(1-span(t,FILM.read,FILM.read+0.5)));
  if(!first) $("#note").hidden=true;
  const title=first?L.scene1:L.scene2, shown=line(t,first?0.5:FILM.read+0.5,first?3.2:FILM.read+3.2);
  overlay(t>=FILM.end?L.more:shown?title:"",0,0,false,t>=FILM.end?1:shown);
}
function startFilm(){ $("main").classList.remove("launch"); leaveLaunch(); look.yaw=look.pitch=0; document.exitPointerLock?.(); mode="film"; P.t=0; keys.clear(); leap=null; auto=false; yay(false); stopScore(); $("main").dataset.mode="film"; $("#nextbtn").hidden=true; setPlay("pause"); renderFilm(0); }
function filmStep(dt){
  const before=P.t; P.t+=dt; const cue=(t,name)=>before<t&&P.t>=t&&sfx(name);
  if(visit==="orbit"){
    if(soundOn) foley(ac,master,before,P.t);
    if(P.t>=danceEnd) finishRoom("orbit"); else renderFilm(P.t);
    return;
  }
  cue(0.2,"call"); cue(3.0,"ting"); cue(3.3,"hum"); cue(5.1,"paper");
  if(before<FILM.read&&P.t>=FILM.read) play.reset();
  if(visit==="deck"&&P.t>=FILM.end){ finishRoom("deck"); return; }
  if(P.t>=FILM.read){ if(P.t>=FILM.end-THANKS) play.thank(); play.step(dt); playSounds(); }
  renderFilm(P.t);
  if(P.t>=FILM.end){ mode="filmEnd"; setPlay("replay"); $("#nextbtn").textContent=L.next+" ▶"; $("#nextbtn").hidden=false; }
}
window.filmTest=(t)=>{ mode="filmEnd"; $("main").dataset.mode="film"; $("#nextbtn").hidden=true; P.t=t; if(t>=FILM.read) play.seek(t-FILM.read,FILM.end-FILM.read-THANKS); renderFilm(t); };

// ---------- the cabin, where the suit waits ----------
const cabin=new T.Scene(); cabin.background=new T.Color(0x151a33);
cabin.add(new T.HemisphereLight(0xeaf0ff,0x2b3350,1.75)); { const d=new T.DirectionalLight(0xfff0d8,1.25); d.position.set(1,3,2); cabin.add(d); }
const emblem=new T.Sprite(new T.SpriteMaterial({map:card(256,256,(c)=>{ c.fillStyle="#cfd6e2"; c.beginPath(); c.arc(128,128,124,0,7); c.fill(); c.fillStyle="#18213f"; c.beginPath(); c.arc(128,128,100,0,7); c.fill(); c.fillStyle="#8fe0e8"; c.beginPath(); c.moveTo(128,50); c.lineTo(196,190); c.lineTo(128,154); c.lineTo(60,190); c.closePath(); c.fill(); }),transparent:true})); emblem.scale.setScalar(0.5); const bust=new T.Group(); cabin.add(bust); bust.position.set(0,0,-2.2);
const view_=card(512,512,()=>{}); 
function paintWindow(t,flying,planet=0){ const c=view_.image.getContext("2d"); c.fillStyle="#0b0d26"; c.fillRect(0,0,512,512); let n=17; for(let i=0;i<90;i++){ n=(n*16807)%2147483647; const x=n%512; n=(n*16807)%2147483647; const y=(n%512+(flying?t*(60+i%5*30):0))%512; c.fillStyle="#ffe9b0"; c.fillRect(x,y,2+(i%3),flying?10+(i%4)*5:2+(i%3)); }
  if(flying&&planet>0){ c.save(); c.globalAlpha=planet; c.globalCompositeOperation="lighter"; const size=380; c.drawImage(celestial.canvas(2),256-size/2+40,220-size/2+Math.sin(t)*6,size,size); c.restore(); }
  view_.needsUpdate=true; }
const deck=buildRecDeck(T,{solid,flat,card,porthole:view_}); cabin.add(deck.group);
const play=createPlay(T), toys=buildToys(T,{solid,flat}); cabin.add(toys.group); toys.group.visible=false;
const magic=buildTransformation(T,{card}); cabin.add(magic.group);
// the uniform waits on its stand, whole, until she walks up to it
const hanger=new T.Group(); hanger.position.y=0.12; bust.add(hanger);
{ const base=new T.Mesh(new T.CylinderGeometry(0.42,0.5,0.12,24),solid(0x8a97b0)); base.position.y=0.06; bust.add(base);
  const halo=new T.Mesh(new T.TorusGeometry(0.43,0.012,6,48),flat(0xffd27f)); halo.rotation.x=pi/2; halo.position.y=0.125; bust.add(halo);
  emblem.scale.setScalar(0.22); emblem.position.set(0,0.06,0.5); bust.add(emblem); }
// how far along the dressing is, from 0 (fur) to 1 (uniform)
const dressAt=(t)=>{ for(let i=1;i<DRESS.length;i++) if(t<DRESS[i][0]){ const [a,x]=DRESS[i-1], [b,y]=DRESS[i]; return t<a?x:x+(y-x)*(t-a)/(b-a); } return 1; };
// the camera goes from part to part: when, where to look, and from where
const between=(a,b)=>wp(B[a]).lerp(wp(B[b]),0.55);
const CLOSE=[[1.75,()=>between("LeftArm","LeftHand"),[0.2,0.07,0.6]],[3.35,()=>between("RightArm","RightHand"),[-0.2,0.07,0.6]],
  [5.0,()=>wp(B.Spine2).add(V(0,-0.02,0)),[0.05,0.05,0.66]],[6.8,()=>between("LeftFoot","RightFoot").add(V(0,-0.01,0)),[0.4,0.34,1.08]],[9.15,null]];
let caught=false;
let suitT=-1, suited=false, afterT=0;
const LINGER=16, AFTER_CATCH=5; // seconds to play once dressed before the ship leaves
function positionCabinMemory(t,turn=0){
  if(memoryBird.parent!==cabin)cabin.add(memoryBird);
  birdOpacity(memoryBird,1);
  memoryBird.position.set(0.98,1.29+(reduced?0:Math.sin(t*0.8)*0.018),-2.65);
  // The beak's local +Z points directly at the brass porthole.
  const target=V(Math.sin(pi-0.46)*3.4,1.52,Math.cos(pi-0.46)*3.4);
  const direction=target.sub(memoryBird.position);
  const yaw=Math.atan2(direction.x,direction.z);
  memoryBird.rotation.set(0,T.MathUtils.lerp(-0.35,yaw,turn),0);
  memoryBird.rotateX(-Math.atan2(direction.y,Math.hypot(direction.x,direction.z))*turn);
  memoryBird.scale.setScalar(0.43);
  memoryBird.children[1].rotation.z=0.14;memoryBird.children[2].rotation.z=-0.09;
}
function cabinView(u,flying,memory=null){
  stage(2); bust.visible=true; blush(0); paws.forEach((g)=>g.visible=false); body.visible=false; ring.visible=false; fox.visible=ready; paintWindow(u,flying,memory?.planet??0);
  positionCabinMemory(u,memory?.turn??0);
  const k=clamp(0.95/cam.aspect,1,1.7); let fov=58;
  if(flying){ useRig("suit"); bust.visible=false; emblem.visible=false; magic.update(-1,0,0); deck.setReady(true);
    pose({x:0.18,z:-1.95,h:pi-0.25,time:u,mood:{Thoughtful:0.6}}); blinkTail(0,0);
    // A quiet insert, framed around the bird and the porthole, before the passage outside.
    fov=42; cam.position.set(0.2,1.44,-0.3); cam.lookAt(1.15,1.4,-2.85); deck.update(u,{away:span(u,13,22)}); }
  else{
    const changing=suitT>=0&&suitT<CHANGE, swapped=suited&&suitT>=SWAP; useRig(swapped?"flight":"mascot"); if(swapped){ RIG.flight.dressing.set(changing?dressAt(suitT):1); RIG.flight.dressing.thrust(suitT,span(suitT,8,8.4)*(1-span(suitT,9.6,10.6))*0.9); }
    // the waiting uniform comes down to meet her
    const fly=suited?span(suitT,0.3,SWAP):0; hanger.visible=!swapped; hanger.position.set((P.x-bust.position.x)*fly,0.12+fly*0.2,(P.z-bust.position.z)*fly); hanger.scale.setScalar(1-0.25*fly);
    const calm=reduced, rise=changing?span(suitT,0,1.1)*(1-span(suitT,9.3,10.4)):0;
    const spins=calm||!changing?0:(span(suitT,0.3,SWAP+0.2)+span(suitT,9.1,10.3))*pi*2;
    pose({x:P.x,z:P.z,h:P.face+spins,phase:P.phase,gait:changing?0:P.gait,time:P.t,lift:rise*0.3,spread:rise*0.6,wave:caught?0:span(suitT,10,10.3)*(1-span(suitT,10.5,CHANGE)),mood:{Surprised:changing&&suitT<SWAP?0.6:0,Smile:swapped?1:0,Blink_Both:changing?span(suitT,8.6,8.9)*(1-span(suitT,9.4,9.7)):0}});
    // she holds out each arm as its sleeve arrives
    if(changing) for(const [name,sign,a,b] of [["Left",1,1.7,3.4],["Right",-1,3.3,5]]){ const w=span(suitT,a,a+0.6)*(1-span(suitT,b-0.3,b+0.2));
      if(w>0) reach([B[name+"ForeArm"],B[name+"Arm"]],B[name+"Hand"],wp(B[name+"Arm"]).add(V(sign*0.3,0.03,0.22)),w); }
    blinkTail(changing?0.18:0,P.t);
    magic.update(suited?suitT:-1,P.x,P.z,calm);
    const fx=-Math.sin(P.h), fz=-Math.cos(P.h); let cx=P.x-fx*2.35, cz=P.z-fz*2.35; const d=Math.hypot(cx,cz); if(d>3.25){ cx*=3.25/d; cz*=3.25/d; }
    const eye=V(cx,clamp(1.9-(P.pitch+0.12)*1.4,0.8,3.2),cz), aim=V(P.x+fx*0.35,0.72,P.z+fz*0.35);
    // the camera leans in for the transformation
    const lean=changing?span(suitT,0,0.8)*(1-span(suitT,CHANGE-0.8,CHANGE)):0;
    eye.lerp(V(P.x-fx*1.95,1.05+span(suitT,SWAP,3.6)*0.2,P.z-fz*1.95),lean); aim.lerp(V(P.x,0.72,P.z),lean);
    if(changing&&!calm){ fox.updateMatrixWorld(true); const wide=eye.clone(), middle=aim.clone(); let near=0;
      for(const [at,look_at,from] of CLOSE){ const k=span(suitT,at-0.1,at+0.5); if(!k) continue;
        const target=look_at?look_at():middle; eye.lerp(look_at?target.clone().add(V(...from)):wide,k); aim.lerp(target,k); near+=((look_at?1:0)-near)*k; }
      fov=58-26*near; }
    cam.position.copy(eye); cam.lookAt(aim);
    const paw=caught&&!changing?wp(B.RightHand).addScaledVector(V(0,1,0),0.07):null;
    deck.update(P.t,{held:paw}); deck.setReady(caught); }
  cam.fov=360/pi*Math.atan(Math.tan(fov*pi/360)*k);
  cam.updateProjectionMatrix(); cam.updateMatrixWorld(); r.render(cabin,cam);
}
function renderCabin(){
  $("#jumpbtn").style.visibility="hidden";
  cabinView(P.t,false); clearMem(); $("#count").hidden=true; $("#black").style.opacity=1-span(P.t,0,0.8);
  $("#nextbtn").hidden=true;
  $("#hint").hidden=suited; $("#hint").textContent=L.hopHint.split(" · ").slice(0,2).join(" · ");
  overlay(suited?"":L.cabin,0,0,false,1); // nothing to press: the ship leaves on its own
  if(afterT>LINGER-1.2) $("#black").style.opacity=span(afterT,LINGER-1.2,LINGER);
}
function enterCabin(){ mode="cabin"; yay(false); suitT=-1; suited=false; caught=false; afterT=0; keys.clear(); leap=null; Object.assign(P,{x:0,z:0.7,y:0,vy:0,h:0,face:0,pitch:-0.12,gait:0,phase:0,t:0,on:null}); $("main").dataset.mode="explore"; document.exitPointerLock?.(); sfx("call"); renderCabin(); }
function dress(){ if(suited) return; suited=true; suitT=0; keys.clear(); auto=false; yay(false); sfx("paper"); }
function cabinStep(dt){
  P.t+=dt; look_(dt);
  if(suitT>=0&&suitT<CHANGE){ const before=suitT; suitT+=dt;
    // she drifts to the middle of the deck, clear of the walls
    const pull=Math.min(1,dt*2.5); P.x+=(0-P.x)*pull; P.z+=(-0.5-P.z)*pull; P.h=turnTo(P.h,0,pull); P.face=turnTo(P.face,pi,pull); const at=(t)=>before<t&&suitT>=t;
    [0.3,0.65,1,1.35].forEach((t,i)=>at(t)&&sfx("note"+i)); [1.9,3.55,5.2,6.95,7.8].forEach((t,i)=>at(t)&&sfx("note"+(i+2))); if(at(9.1)){ sfx("ting"); sfx("hum"); } }
  if(edge&&!auto) P.h-=edge*dt*0.8;
  let [f,sd]=input(); if(suitT>=0&&suitT<CHANGE) f=sd=0;
  if(auto&&!suited){ const dx=-P.x, dz=-1.6-P.z, want=Math.atan2(-dx,-dz); P.h=turnTo(P.h,want,Math.min(1,dt*4)); P.face=turnTo(P.face,want,Math.min(1,dt*8)); f=1; sd=0; }
  const v=1.0*dt, fx=-Math.sin(P.h), fz=-Math.cos(P.h); let nx=P.x+(fx*f-fz*sd)*v, nz=P.z+(fz*f+fx*sd)*v; const d=Math.hypot(nx,nz); if(d>2.9){ nx*=2.9/d; nz*=2.9/d; }
  if(Math.hypot(nx,nz+2.2)>0.4){ P.x=nx; P.z=nz; }
  const moving=Math.min(1,Math.hypot(f,sd)); P.gait+=(moving-P.gait)*Math.min(1,dt*8);
  if(moving>0.1&&!auto) P.face=turnTo(P.face,P.h-Math.atan2(sd,f),Math.min(1,dt*10));
  else if(suited&&suitT>=CHANGE&&moving<=0.1) P.face=turnTo(P.face,P.h+pi,Math.min(1,dt*3)); // turns to show the suit
  if(moving>0.1){ const prev=Math.floor(P.phase/pi); P.phase+=dt*8.6*moving; if(Math.floor(P.phase/pi)!==prev) sfx("step"); }
  if(!suited&&Math.hypot(P.x,P.z+2.2)<0.72) dress();
  // the catch: walk under the brass ball once dressed
  if(suited&&suitT>=CHANGE&&!caught&&Math.hypot(P.x-deck.ball.position.x,P.z-deck.ball.position.z)<0.45){ caught=true; sfx("ting"); sfx("hi"); yay(true); afterT=Math.max(afterT,LINGER-AFTER_CATCH); }
  if(suited&&suitT>=CHANGE&&(afterT+=dt)>=LINGER){ startLaunch(); return false; }
  return true;
}
// walking up the ramp and through the door
let boardFrom=null;
function startBoard(){ mode="board"; boardFrom=V(P.x,P.y,P.z); P.t0=0; sfx("heh"); yay(L.won); document.exitPointerLock?.(); keys.clear(); }
function boardStep(dt){
  P.t+=dt; P.t0+=dt; const a=span(P.t0,0,0.9), b=span(P.t0,0.9,2.1);
  const at=boardFrom.clone().lerp(V(FOOT.x,PAD.y,FOOT.z),a).lerp(V(PAD.x,BASE+0.55,DOORZ+0.1),b);
  Object.assign(P,{x:at.x,y:at.y,z:at.z,floor:at.y,face:turnTo(P.face,0,Math.min(1,dt*8)),gait:1,phase:P.phase+dt*8,on:null}); P.h=turnTo(P.h,0,Math.min(1,dt*3));
  renderHop(); $("#black").style.opacity=span(P.t0,1.7,2.2);
  if(P.t0>2.25) enterCabin();
}

// ---------- walking ----------
const keys=new Set(); const hit=(x,z)=>{
  if(Math.abs(x)>3.55||Math.abs(z)>2.75) return true;
  for(const [bx,,bz,w,,d] of benches) if(Math.abs(x-bx)<w/2+0.13&&Math.abs(z-bz)<d/2+0.13) return true;
  return false; };
let route=[[0,0]];
const GAPS=[-2.3,-1.12,-0.07,1.08,2.3];
function plan(){ if(Math.abs(P.x)<0.45) return [[0,P.z],[0,0]]; const g=GAPS.reduce((a,b)=>Math.abs(b-P.z)<Math.abs(a-P.z)?b:a); return [[P.x,g],[0,g],[0,0]]; }
let leg=0;
function input(){ // forward and sideways, from keys or the thumb stick
  let f=(keys.has("up")?1:0)-(keys.has("down")?0.75:0)+stick.f, sd=(keys.has("right")?1:0)-(keys.has("left")?1:0)+stick.s;
  const m=Math.hypot(f,sd); if(m>1){ f/=m; sd/=m; } return [f,sd]; }
function look_(dt){ const take=1-Math.exp(-dt*22); if(pend.x||pend.y){ P.h-=pend.x*take; P.pitch=clamp(P.pitch-pend.y*take,-1.35,0.95); pend.x*=1-take; pend.y*=1-take; } }
const turnTo=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
function walkStep(dt){
  P.intro=Math.min(1,P.intro+dt/2.4); if(P.intro<1){ P.face=P.h; return; }
  if(P.y>0||P.vy>0){ P.vy-=8.5*dt; P.y+=P.vy*dt; if(P.y<=0){ P.y=0; P.vy=0; sfx("land"); } }
  look_(dt);
  let f=0, sd=0;
  if(auto){ const [tx,tz]=route[leg], dx=tx-P.x, dz=tz-P.z, want=Math.atan2(-dx,-dz);
    let d=Math.atan2(Math.sin(want-P.h),Math.cos(want-P.h)); P.h+=clamp(d,-dt*3,dt*3); P.pitch+=(-0.12-P.pitch)*dt*3; if(Math.abs(d)<0.5) f=1;
    if(Math.hypot(dx,dz)<0.14&&leg<route.length-1) leg++; }
  else [f,sd]=input();
  const v=0.95*dt, fx=-Math.sin(P.h), fz=-Math.cos(P.h), nx=P.x+(fx*f-fz*sd)*v, nz=P.z+(fz*f+fx*sd)*v;
  if(!hit(nx,P.z)) P.x=nx; if(!hit(P.x,nz)) P.z=nz;
  const moving=Math.min(1,Math.hypot(f,sd));
  P.gait+=(moving-P.gait)*Math.min(1,dt*8);
  P.face=turnTo(P.face,moving>0.1&&P.third?P.h-Math.atan2(sd,f):P.h,Math.min(1,dt*10));
  if(moving>0.1&&!P.y){ const prev=Math.floor(P.phase/pi); P.phase+=dt*8.6*moving; if(Math.floor(P.phase/pi)!==prev) sfx("step"); }
  if(keys.size||auto||stick.id!==null) turning=false;
  if(turning){ const want=Math.atan2(P.x,P.z), d=Math.atan2(Math.sin(want-P.h),Math.cos(want-P.h)), k=Math.min(1,dt*3.5); P.h+=d*k; P.pitch+=(-0.12-P.pitch)*k; if(Math.abs(d)<0.02) turning=false; }
  else if(edge&&!auto) P.h-=edge*dt*0.8;
  cool=Math.max(0,cool-dt); if(waveT>=0){ waveT+=dt; if(waveT>=WAVE) waveT=-1; }
  if(!P.y&&Math.hypot(P.x,P.z)<0.34){ if(visit==="waiting") finishRoom("waiting"); else startCine(); }
}
let scratchT=-1, leap=null;
const over=(s,x,z)=>Math.hypot(x-s.x,z-s.z)<s.r+0.05;
function startHop(){ falls=0; mode="hop"; useRig("mascot"); suited=false; blocks.forEach((b)=>b.dip=b.vel=0); surreal(0); Object.assign(P,{x:0,z:0.2,y:0,vy:0,h:0,face:0,pitch:-0.12,gait:0,phase:0,t:0,first:false,floor:0,on:START_S,at:0}); keys.clear(); auto=false; leap=null; scratchT=-1; pend.x=pend.y=0;
  $("main").dataset.mode="explore"; $("#view").textContent=L.first; setPlay("pause"); $("#nextbtn").hidden=true; setTimeout(()=>{ if(mode==="hop") scratch(); },900); }
function scratch(){ if(scratchT>=0||leap) return; scratchT=0; sfx("scritch"); if(!said.hmm){ said.hmm=true; sfx("hmm"); yay("hmm...?"); } }
const said={};
function hopStep(dt){
  P.t+=dt; look_(dt); surreal(P.t); if(scratchT>=0){ scratchT+=dt; if(scratchT>2.3) scratchT=-1; }
  if(edge&&!auto) P.h-=edge*dt*0.8;
  if(P.on&&P.on.dx){ P.x+=P.on.dx; }
  let [f,sd]=auto?[0,0]:input();
  if(auto){ // hops by herself, one block at a time
    if(!leap){ const next=surfaces[P.at+1]; if(next&&P.on) leap={k:-0.45,from:V(P.x,P.y,P.z),to:next}; else if(P.on&&P.on.pad) f=1; }
    if(P.on&&P.on.pad&&!leap){ P.h=turnTo(P.h,Math.atan2(-(FOOT.x-P.x),-(FOOT.z-P.z)),Math.min(1,dt*5)); P.face=P.h; P.x+=-Math.sin(P.h)*1.3*dt; P.z+=-Math.cos(P.h)*1.3*dt; }
    if(leap){ const before=leap.k; leap.k+=dt/0.7; const to=leap.to, k=clamp(leap.k);
      if(before<0&&leap.k>=0){ sfx("hop"); leap.from.set(P.x,P.y,P.z); }
      const tz=to.pad?to.z+to.r-0.6:to.z, tx=to.x; P.face=turnTo(P.face,Math.atan2(-(tx-P.x),-(tz-P.z)),Math.min(1,dt*9)); P.h=turnTo(P.h,Math.atan2(-(tx-leap.from.x),-(tz-leap.from.z)),Math.min(1,dt*3));
      if(leap.k>0){ P.x=T.MathUtils.lerp(leap.from.x,tx,k); P.z=T.MathUtils.lerp(leap.from.z,tz,k); P.y=T.MathUtils.lerp(leap.from.y,to.y,k)+Math.sin(pi*k)*0.42; P.on=null; }
      if(leap.k>=1){ P.on=to; landed(to); leap=null; } }
  } else {
    const v=1.3*dt, fx=-Math.sin(P.h), fz=-Math.cos(P.h), nx=P.x+(fx*f-fz*sd)*v, nz=P.z+(fz*f+fx*sd)*v;
    const wall=(x,z)=>Math.hypot(x-PAD.x,z-PAD.z)<1.3||surfaces.some((s)=>over(s,x,z)&&s.y-P.y>0.04&&s.y-P.y<0.45);
    if(!wall(nx,P.z)) P.x=nx; if(!wall(P.x,nz)) P.z=nz;
    if(P.on&&!over(P.on,P.x,P.z)){ P.on=surfaces.find((s)=>over(s,P.x,P.z)&&Math.abs(s.y-P.y)<0.03)||null; if(!P.on) P.vy=0; }
    if(!P.on){ const was=P.y; P.vy-=8.5*dt; P.y+=P.vy*dt;
      if(P.vy<=0){ const s=surfaces.find((s)=>over(s,P.x,P.z)&&was>=s.y-0.001&&P.y<=s.y); if(s){ P.y=s.y; P.vy=0; P.on=s; landed(s); } }
      if(P.y<-2.2){ const back=surfaces[P.at]; Object.assign(P,{x:back.x,z:back.z,y:back.y,vy:0,on:back}); sfx("fall"); yay("ops!"); falls++; showTries(); } }
  }
  const moving=Math.min(1,Math.hypot(f,sd)); P.gait+=(moving-P.gait)*Math.min(1,dt*8);
  if(moving>0.1) P.face=turnTo(P.face,P.first?P.h:P.h-Math.atan2(sd,f),Math.min(1,dt*10));
  if(moving>0.1&&P.on){ const prev=Math.floor(P.phase/pi); P.phase+=dt*9.5*moving; if(Math.floor(P.phase/pi)!==prev) sfx("step"); }
  if(P.on&&P.on.pad&&!leap&&Math.hypot(P.x-FOOT.x,P.z-FOOT.z)<0.55) startBoard();
}
function landed(s){ const i=surfaces.indexOf(s); P.floor=s.y; if(i>P.at){ P.at=i; } if(s.m) s.vel+=1.3; sfx("land"); if(s.i!==undefined) sfx("note"+(s.i%7)); }
function startLaunch(){ stayReset(); needSophias(); $("#doors").hidden=true; look.yaw=look.pitch=0; wasAboard=false; for(let i=0;i<celestial.count;i++) setTimeout(()=>celestial.canvas(i),600+i*900); document.exitPointerLock?.(); mode="cine"; now=WEND+0.001; fired=0; while(fired<events.length&&events[fired][0]<=now) fired++; keys.clear(); leap=null; yay(false); $("main").dataset.mode="cine"; $("main").classList.add("launch"); $("#nextbtn").hidden=true; }
function startCine(){ document.exitPointerLock?.(); pend.x=pend.y=0; yay(false); say(); edge=0; waveT=-1; from={...P}; mode="cine"; now=0; fired=0; keys.clear(); $("main").dataset.mode="cine"; setPlay("pause"); }
function jump(){ if(paused) return; if(mode==="hop"){ if(!P.on||leap) return; P.vy=2.65; P.on=null; scratchT=-1; sfx("hop"); return; } if(mode!=="explore"||P.intro<1||P.y>0) return; P.vy=2.2; P.y=0.001; sfx("hop"); }

// ---------- sound ----------
let ac,master,soundOn=true,fired=0;
function noise(dur,freq,q,vol){ if(!ac||!soundOn) return; const n=Math.ceil(ac.sampleRate*dur),b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<n;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);
  const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;f.type="bandpass";f.frequency.value=freq;f.Q.value=q;g.gain.value=vol;s.connect(f).connect(g).connect(master);s.start();}
// original sound effects, synthesised: menu blip, alert "!", and her little voice
function tone(c,out,t,type,f0,f1,dur,vol){ const o=c.createOscillator(), g=c.createGain(); o.type=type; o.frequency.setValueAtTime(f0,t); o.frequency.exponentialRampToValueAtTime(f1,t+dur);
  g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(vol,t+0.008); g.gain.setValueAtTime(vol,t+dur*0.7); g.gain.linearRampToValueAtTime(0.0001,t+dur); o.connect(g).connect(out); o.start(t); o.stop(t+dur+0.02); }
// a small sung "hai!": harmonics shaped by two vowel resonances that glide from "a" to "i", with breath and vibrato
// each entry: pitch curve, first and second vowel resonance, when the voice starts and stops, and how much breath
const SAY={
 hai:{len:1.5,f0:[[0,470],[0.13,690],[0.3,640],[0.8,665],[1.25,790]],F1:[[0,1150],[0.1,1100],[0.27,520],[1,500]],F2:[[0,1750],[0.1,1850],[0.29,3000],[1,3050]],on:0.05,off:1.15,breath:0.55,vol:0.2},
 hmm:{len:0.85,f0:[[0,430],[0.3,400],[0.5,450],[0.75,640]],F1:[[0,300],[1,330]],F2:[[0,1100],[1,1250]],on:0.04,off:0.62,breath:0.08,vol:0.16},
 hum:{len:0.45,f0:[[0,480],[0.3,640]],F1:[[0,420],[1,520]],F2:[[0,1500],[1,2100]],on:0.03,off:0.28,breath:0.3,vol:0.17},
 heh:{len:0.55,f0:[[0,520],[0.35,780]],F1:[[0,620],[1,700]],F2:[[0,2200],[1,2500]],on:0.05,off:0.34,breath:0.6,vol:0.17},
 uuh:{len:1.2,f0:[[0,620],[0.4,560],[1,300]],F1:[[0,520],[1,420]],F2:[[0,1300],[1,900]],on:0.04,off:0.8,breath:0.3,vol:0.16},
 nng:{len:0.55,f0:[[0,500],[0.2,560],[0.4,470]],F1:[[0,320],[1,300]],F2:[[0,1600],[1,1400]],on:0.02,off:0.35,breath:0.25,vol:0.13},
};
const sung={};
function voice(c,kind="hai"){ return sung[kind+c.sampleRate]??=sing(c,kind); }
function sing(c,kind){
  const V_=SAY[kind], sr=c.sampleRate, len=V_.len, buf=c.createBuffer(1,Math.ceil(sr*len),sr), d=buf.getChannelData(0);
  const curve=(pts,t)=>{let i=1; while(i<pts.length-1&&t>pts[i][0]) i++; const [a,x]=pts[i-1],[b,y]=pts[i]; return x+(y-x)*ease((t-a)/(b-a));};
  let ph=0, amp=[], hiss=0;
  for(let n=0;n<d.length;n++){ const t=n/sr;
    const f0=curve(V_.f0,t)*(1+0.022*span(t,0.28,0.5)*Math.sin(t*2*pi*6.2));
    ph+=2*pi*f0/sr;
    if(n%64===0){ const F1=curve(V_.F1,t), F2=curve(V_.F2,t);
      amp=[]; for(let k=1;k<=10&&k*f0<sr*0.45;k++){ const f=k*f0; amp.push((0.16/k+Math.exp(-(((f-F1)/260)**2))*0.9+Math.exp(-(((f-F2)/420)**2))*0.42+Math.exp(-(((f-4100)/500)**2))*0.08)/Math.sqrt(k)); } }
    let v=0; for(let k=0;k<amp.length;k++) v+=amp[k]*Math.sin(ph*(k+1));
    hiss+=0.35*((Math.random()*2-1)-hiss);
    const env=span(t,V_.on,V_.on+0.06)*(1-span(t,V_.off,len-0.08)), breath=hiss*(span(t,0,0.02)*(1-span(t,0.07,0.14))*V_.breath+0.03*env);
    d[n]=v*env+breath; }
  let m=0; for(const v of d) m=Math.max(m,Math.abs(v)); for(let n=0;n<d.length;n++) d[n]*=V_.vol/m;
  const lag=Math.floor(sr*0.085); for(let n=lag;n<d.length;n++) d[n]+=d[n-lag]*0.16; // a touch of room
  return buf;
}
function burst(c,out,t,dur,freq,q,vol){ const n=Math.ceil(c.sampleRate*dur), b=c.createBuffer(1,n,c.sampleRate), d=b.getChannelData(0); for(let i=0;i<n;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);
  const s=c.createBufferSource(), f=c.createBiquadFilter(), g=c.createGain(); s.buffer=b; f.type="bandpass"; f.frequency.value=freq; f.Q.value=q; g.gain.value=vol; s.connect(f).connect(g).connect(out); s.start(t); }
const SFX={
  blip(c,out,t){ tone(c,out,t,"square",880,880,0.045,0.09); tone(c,out,t+0.05,"square",1320,1320,0.06,0.09); },
  alert(c,out,t){ tone(c,out,t,"square",523,1046,0.09,0.12); tone(c,out,t+0.1,"square",1568,1568,0.07,0.12); tone(c,out,t+0.19,"square",1568,1568,0.2,0.12); },
  hi(c,out,t){ const s=c.createBufferSource(); s.buffer=voice(c); s.connect(out); s.start(t); },
  ...Object.fromEntries(["hmm","hum","heh","uuh","nng"].map((k)=>[k,(c,out,t)=>{ const s=c.createBufferSource(); s.buffer=voice(c,k); s.connect(out); s.start(t); }])),
  step(c,out,t){ burst(c,out,t,0.09,260,1.2,0.45); tone(c,out,t,"sine",150,90,0.05,0.035); },
  land(c,out,t){ burst(c,out,t,0.14,180,0.8,0.7); tone(c,out,t,"sine",190,70,0.11,0.09); },
  fall(c,out,t){ tone(c,out,t,"sine",900,180,0.5,0.09); },
  bubble(c,out,t){ const f=190+Math.random()*420; tone(c,out,t,"sine",f,f*(2+Math.random()),0.05+Math.random()*0.06,0.075); },
  ting(c,out,t){ tone(c,out,t,"sine",2093,2093,0.22,0.035); tone(c,out,t+0.015,"sine",3136,3136,0.16,0.022); },
  zap(c,out,t){ burst(c,out,t,0.07,3400,2.5,0.22); tone(c,out,t,"sawtooth",118,112,0.09,0.02); },
  scritch(c,out,t){ for(let i=0;i<14;i++) burst(c,out,t+0.25+i*0.13,0.055,2600+(i%2)*900,1.4,0.3); },
  call(c,out,t){ tone(c,out,t,"sine",784,784,0.35,0.12); tone(c,out,t+0.36,"sine",587,587,0.6,0.12); },
  paper(c,out,t){ for(let i=0;i<16;i++) burst(c,out,t+i*0.11+Math.random()*0.05,0.07,1500+Math.random()*3500,0.8,0.18); },
  ...Object.fromEntries([523,587,659,784,880,1047,1175].map((f,i)=>["note"+i,(c,out,t)=>{ tone(c,out,t,"triangle",f,f,0.3,0.08); tone(c,out,t,"sine",f*2,f*2,0.18,0.03); }])),
  hop(c,out,t){ tone(c,out,t,"triangle",300,760,0.13,0.12); },
  count(c,out,t){ tone(c,out,t,"sine",660,660,0.16,0.14); },
  go(c,out,t){ tone(c,out,t,"sine",1320,1320,0.5,0.14); tone(c,out,t,"sawtooth",55,120,3.2,0.09); },
  box(c,out,t){ [659,988,880,1319,1175,988,1319,1760].forEach((f,i)=>{ tone(c,out,t+i*0.85,"sine",f,f,0.7,0.07); tone(c,out,t+i*0.85,"triangle",f/2,f/2,0.8,0.04); }); },
};
function sfx(name){ if(ac&&soundOn) SFX[name](ac,master,ac.currentTime+0.01); }
window.sfxPeak=async(name)=>{ const c=new OfflineAudioContext(1,32000*8,32000); SFX[name](c,c.destination,0); const d=(await c.startRendering()).getChannelData(0); let m=0; for(const v of d) m=Math.max(m,Math.abs(v)); return +m.toFixed(2); };
let yayTimer=0;
function yay(on,ms=1300){ clearTimeout(yayTimer); const y=$("#yay"); y.hidden=true; if(!on) return; y.textContent=on===true?"HIIIIIIIIIIII!":on; y.dataset.voice=on===L.won?"won":on===L.arigato?"arigato":""; void y.offsetWidth; y.hidden=false; yayTimer=setTimeout(()=>y.hidden=true,ms); }
const clips_={};
function clip(name,gain=1){ const b=clips_[name]; if(!ac||!soundOn||!b) return; const s=ac.createBufferSource(), g=ac.createGain(); s.buffer=b; g.gain.value=gain; s.connect(g).connect(master); s.start(); }
const events=[];
// a voice reads the lines of the passage, in English, as they appear
const NARRATION=[2.5,...DREAM_LINES.map(([x])=>DREAM.ride+x)];
const narrating=()=>mode==="cine"&&NARRATION.some((x)=>now-WEND-GATE>x-0.2&&now-WEND-GATE<x+4.6);
NARRATION.forEach((x,i)=>events.push([WEND+GATE+x+0.15,()=>clip("say"+i,1.25)]));
events.push([WAKE+0.8,()=>sfx("box")]);
const speak=(t,kind,text)=>events.push([t,()=>{ sfx(kind); if(text) yay(text); }]);
speak(4.6,"nng","nngh..."); speak(9.1,"heh","hã?!"); speak(14.7,"uuh"); speak(WAKE+8.7,"heh","hã?");
events.push([WEND+9,()=>sfx("paper")]);
events.push([WEND+WRITE+0.4,()=>sfx("paper")]);
for(const [at,name] of [[0.3,"go"],[3,"ting"],[5.5,"hum"],[8.6,"ting"],[DREAM.ride+0.4,"zap"],[DREAM.tunnel-0.5,"go"],[DREAM.signs,"ting"],[DREAM.hall,"ting"],[DREAM.tails,"ting"],[DREAM.tails+1.1,"ting"],[DREAM.tails+2.2,"ting"],[DREAM.tails+3.3,"ting"],[DREAM.tails+4.4,"ting"],[DREAM.butterflies,"paper"],[DREAM.butterflies+2,"blip"],[DREAM.fish+2.8,"go"],[DREAM.turn,"box"]]) events.push([WEND+GATE+at,()=>sfx(name)]);
for(let i=0;i<5;i++) events.push([WEND+3.4+i,()=>clip(5-i)]);
events.push([WEND+8.4,()=>{clip(0); clip("engine",0.5); noise(3,240,.5,.7);}]);
for(let i=0;i<5;i++) events.push([MEM_START+i*MEM_STEP,()=>noise(.25,900+i*300,8,.35)]);
for(let t=13;t<D+5;t+=0.16) events.push([t,()=>noise(.03+Math.random()*.09,1800+Math.random()*4200,.8,.08+Math.random()*.15)]);

// room tone: mains hum and the faint whine of the lamps; in the void, a slow soft chord
let beds=null, bubbleIn=0, tingAt=-1, zapping=false;
function makeBeds(){
  const bed=(list)=>{ const g=ac.createGain(); g.gain.value=0; g.connect(master); for(const [type,f,v] of list){ const o=ac.createOscillator(), k=ac.createGain(); o.type=type; o.frequency.value=f; k.gain.value=v; o.connect(k).connect(g); o.start(); } return g; };
  beds={room:bed([["sine",60,0.5],["sine",120,0.35],["triangle",240,0.09],["sine",7900,0.012],["sine",7912,0.012]]), dream:bed([["sine",110,0.45],["sine",164.8,0.28],["sine",220.6,0.2],["sine",329.6,0.08]])};
}
function soundscape(dt){
  if(!beds) return; const cine=mode==="cine"||mode==="end", inRoom=mode==="explore"||mode==="title"||(cine&&now<D);
  const lab=cine&&now<D?span(now,3.9,6.2):0;
  beds.room.gain.setTargetAtTime(inRoom?0.016+0.03*lab:0,ac.currentTime,0.2); beds.dream.gain.setTargetAtTime(!inRoom&&now>WAKE-1||mode==="hop"||mode==="wait"?0.05:0,ac.currentTime,0.8);
  if(!cine||mode==="end") return;
  const hold=span(now,3.9,4.8)*(1-span(now,14.9,15.6));
  if(hold>0.3){ bubbleIn-=dt; if(bubbleIn<=0){ sfx("bubble"); bubbleIn=0.55-0.33*span(now,5,13)+Math.random()*0.1; } // her head, boiling
    const beat=Math.floor(now*2.5-0.25); if(beat!==tingAt){ tingAt=beat; sfx("ting"); } } // one chime per tail pulse
  const dip=lab>0.5&&now<D&&Math.pow(Math.max(0,Math.sin(now*4.4)*Math.sin(now*1.7)),6)>0.25; if(dip&&!zapping) sfx("zap"); zapping=dip;
}

// original suspense cue, rendered once, played while the room comes apart
const SCORE_AT=14.8; let score=null, scoreSrc=null;
async function renderScore(){
  const sr=32000, len=15, o=new OfflineAudioContext(1,sr*len,sr), out=o.createDynamicsCompressor(); out.connect(o.destination);
  const gain=(pts,dest=out)=>{const g=o.createGain(); g.gain.setValueAtTime(0.0001,0); for(const [t,v] of pts) g.gain.linearRampToValueAtTime(v,t); g.connect(dest); return g;};
  const osc=(type,f,a,b,dest)=>{const n=o.createOscillator(); n.type=type; n.frequency.value=f; n.connect(dest); n.start(a); n.stop(b); return n;};
  // low drone that slowly opens
  const lp=o.createBiquadFilter(); lp.type="lowpass"; lp.frequency.setValueAtTime(140,0); lp.frequency.exponentialRampToValueAtTime(1100,10.7);
  lp.connect(gain([[0.01,0],[2,0.16],[10.6,0.3],[10.8,0]])); for(const f of [55,55.5,58.27]) osc("sawtooth",f,0,10.9,lp);
  osc("sine",36.7,0,10.9,gain([[2.5,0.3],[10.6,0.36],[10.8,0]]));
  // trembling high cluster
  const trem=o.createGain(); trem.gain.value=0.6; const lfo=osc("sine",6,0,10.9,o.createGain()); lfo.disconnect(); const depth=o.createGain(); depth.gain.value=0.4; lfo.connect(depth).connect(trem.gain);
  lfo.frequency.setValueAtTime(5,0); lfo.frequency.linearRampToValueAtTime(13,10.7);
  const hp=o.createBiquadFilter(); hp.type="lowpass"; hp.frequency.value=2600; hp.connect(trem); trem.connect(gain([[1.5,0],[5,0.025],[10.6,0.085],[10.8,0]]));
  for(const f of [466.2,493.9,698.5]) osc("sawtooth",f,1.5,10.9,hp);
  // heartbeat, getting closer together
  const thump=(t,v)=>{const g=o.createGain(); g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(v,t+0.012); g.gain.exponentialRampToValueAtTime(0.001,t+0.28); g.connect(out);
    const n=osc("sine",90,t,t+0.3,g); n.frequency.exponentialRampToValueAtTime(42,t+0.25);};
  for(let t=0.6,step=1.25;t<10.4;t+=step,step=Math.max(0.42,step*0.88)){ thump(t,0.55); thump(t+0.2,0.35); }
  // noise riser into a held breath, then the hit
  const noiseBuf=o.createBuffer(1,sr*5,sr), d=noiseBuf.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
  const ns=o.createBufferSource(); ns.buffer=noiseBuf; const bp=o.createBiquadFilter(); bp.type="bandpass"; bp.Q.value=3; bp.frequency.setValueAtTime(250,6.5); bp.frequency.exponentialRampToValueAtTime(6000,10.8);
  ns.connect(bp).connect(gain([[6.5,0],[10.75,0.3],[10.8,0]])); ns.start(6.5);
  const boom=osc("sine",60,11.3,len,gain([[11.3,0],[11.32,0.8],[12.2,0.2],[14.8,0]])); boom.frequency.setValueAtTime(60,11.3); boom.frequency.exponentialRampToValueAtTime(30,13);
  osc("sine",932.3,11.3,len,gain([[11.3,0],[11.4,0.05],[14.8,0]]));
  return o.startRendering();
}
function stopScore(){ if(scoreSrc){ try{scoreSrc.stop();}catch{} scoreSrc=null; } }
function playScore(){ stopScore(); if(!ac||!score) return; scoreSrc=ac.createBufferSource(); scoreSrc.buffer=score; scoreSrc.connect(master); scoreSrc.start(0,Math.max(0,now-SCORE_AT)); }
events.push([SCORE_AT,playScore]); events.sort((a,b)=>a[0]-b[0]);
window.score=async()=>{const b=await renderScore(), d=b.getChannelData(0); return Array.from({length:15},(_,i)=>{let m=0;for(let j=i*32000;j<(i+1)*32000;j++) m=Math.max(m,Math.abs(d[j]));return +m.toFixed(2);});};

// ---------- three rooms in homage ----------
const sages=buildSages(T,{card});
let sageT=0, sageId="jung";
function startSage(id){ $("main").classList.remove("launch"); leaveLaunch(); look.yaw=look.pitch=0; document.exitPointerLock?.(); mode="sage"; sageId=id; sageT=0; paused=false; keys.clear(); leap=null; auto=false; yay(false); say(); stopScore(); blush(0);
  $("main").dataset.mode="feel"; $("#nextbtn").hidden=true; $("#count").hidden=true; $("#tries").hidden=true; $("#note").hidden=true; $("#alt").hidden=true; $("#bar").style.width="0"; setPlay("pause"); renderSage(); }
function sageStep(dt){
  const before=sageT, {end,marks}=SAGES[sageId]; sageT+=dt;
  for(const m of marks) if(before<m&&sageT>=m) sfx(m===marks[0]?"hum":"ting");
  renderSage(); $("#bar").style.width=(100*clamp(sageT/end))+"%";
  if(sageT>=end) finishRoom(sageId);
}
function renderSage(){
  const {end,marks}=SAGES[sageId], t=Math.min(sageT,end), scene_=sages[sageId];
  if(inVoid!==sageId){ inVoid=sageId; scene_.scene.add(fox,tailLight,support,...flares); leaf.visible=false; }
  lens(46); cam.far=150; // Plato's room is far wider than the others
  const her=scene_.update(t,cam,reduced,look,L.sageWords[sageId]);
  cam.updateProjectionMatrix(); cam.updateMatrixWorld(); useRig("flight"); fox.visible=ready;
  if(fox.visible){
    pose({x:her.x,z:her.z,h:pi-her.turn,time:t,lift:her.y,spread:her.spread,mood:her.mood});
    if(her.paws>0.01){ const chest=V(her.x,her.y+0.6,her.z+0.24);
      reach([B.LeftForeArm,B.LeftArm],B.LeftHand,chest.clone().add(V(0.07,0,0)),her.paws);
      reach([B.RightForeArm,B.RightArm],B.RightHand,chest.clone().add(V(-0.07,0,0)),her.paws); }
    fox.updateMatrixWorld(true); blinkTail(0.25,t);
  }
  r.render(scene_.scene,cam);
  $("#black").style.opacity=Math.max(1-span(t,0,1.2),span(t,end-0.8,end));
  let cap="", a=0;
  marks.forEach((x0,i)=>{ const v=line(t,x0,(marks[i+1]??end)-0.4); if(v){cap=L.sage[sageId][i];a=v;} });
  overlay(cap,0,0,false,a); $("#hint").hidden=true;
}
window.sageTest=(id,t)=>{ startSage(id); sageT=t; paused=true; renderSage(); };

// ---------- the piano, and the garden ----------
let reverieId="piano", reverieT=0;
const REVERIE={piano:{end:CONCERT.end,marks:CONCERT.marks},garden:{end:GARDEN.end,marks:GARDEN.marks}};
function startDream(id){
  // this is asked again on every frame while she waits at the door
  if(!sophias){ if(dreamWait===id) return; dreamWait=id; const from=mode; say(L.loading); needSophias().then((s)=>{ const still=dreamWait===id&&mode===from; if(still){ dreamWait=null; say(); if(s) startDream(id); else startTess(); } }); return; }
  $("main").classList.remove("launch"); leaveLaunch(); look.yaw=look.pitch=0; document.exitPointerLock?.(); mode="reverie"; reverieId=id; reverieT=0; paused=false; keys.clear(); leap=null; auto=false; yay(false); say(); stopScore(); blush(0);
  if(id==="piano") concert??=buildConcert(T,{sophias,notes:winterNotes(),celestial}); else garden??=buildGarden(T,{sophias});
  r.compile((id==="piano"?concert:garden).scene,cam); // every shader before the first frame
  $("main").dataset.mode="feel"; $("#nextbtn").hidden=true; $("#count").hidden=true; $("#tries").hidden=true; $("#note").hidden=true; $("#alt").hidden=true; $("#bar").style.width="0"; setPlay("pause"); renderDreaming(); }
function reverieStep(dt){
  const before=reverieT, {end}=REVERIE[reverieId]; reverieT+=dt;
  if(reverieId==="piano"){ const at=soundOn&&music?music.at("winter"):null; const drift=at===null?null:at+CONCERT.lead-reverieT; if(drift!==null&&drift>-1.5) reverieT=Math.max(before+dt*0.5,reverieT+(drift>1.5?drift:drift*0.5)); } // the keys follow the sound, and never stop for it
  else { const cue=(t,name)=>before<t&&reverieT>=t&&sfx(name); cue(GARDEN.meet-2.4,"hum"); cue(GARDEN.meet-1,"paper"); cue(GARDEN.meet,"ting"); cue(GARDEN.meet+0.5,"ting"); cue(GARDEN.stop+5.4,"hi"); }
  renderDreaming(); $("#bar").style.width=(100*clamp(reverieT/end))+"%";
  if(reverieT>=end) finishRoom(reverieId);
}
function renderDreaming(){
  const {end,marks}=REVERIE[reverieId], t=Math.min(reverieT,end), dreamt=reverieId==="piano"?concert:garden;
  if(inVoid!==reverieId){ inVoid=reverieId; dreamt.scene.add(fox); leaf.visible=false; }
  const wide=reverieId==="piano"?50:46;
  cam.fov=cam.aspect<0.95?Math.min(76,360/pi*Math.atan(Math.tan(wide*pi/360)*Math.min(1.75,0.95/cam.aspect))):wide-6; cam.far=60; cam.updateProjectionMatrix();
  const out=dreamt.update(t,cam,reduced,look); cam.updateMatrixWorld();
  useRig("flight"); fox.visible=false;
  if(out?.mascot&&ready){ const her=out.mascot; fox.visible=true; fox.scale.setScalar(0.55);
    pose({x:her.x,z:her.z,h:Math.atan2(her.x,her.z-0.3),time:t,sit:1,lift:her.y-0.16,look:her.sway*0.25,mood:{Smile:Math.max(0.3,her.smile),Curious:0.3}});
    spin(B.POC_TailBase,V(0,1,0),her.sway*0.5); spin(B.POC_Tail_02,V(0,1,0),her.sway*0.35); fox.updateMatrixWorld(true); blinkTail(0.25,t); }
  r.render(dreamt.scene,cam); fox.scale.setScalar(1);
  $("#black").style.opacity=Math.max(1-span(t,0,1.4),span(t,end-1.2,end));
  let cap="", a=0;
  marks.forEach((x0,i)=>{ const v=line(t,x0,Math.min(x0+6.5,(marks[i+1]??end)-0.4)); if(v){cap=L.reverie[reverieId][i];a=v;} });
  overlay(cap,0,0,false,a); $("#hint").hidden=true;
}
window.danceTest=(t,o)=>{ enterRoom("orbit",true); P.t=t; paused=true; if(o) Object.assign(look,o); renderFilm(t); };
window.reverieTest=async(id,t,o)=>{ await needSophias(); startDream(id); reverieT=t; if(o) Object.assign(look,o); paused=true; renderDreaming(); };

// ---------- the soundtrack ----------
let music=null;
const cueAt=(piece,more)=>({piece,...more});
function cueFor(){
  if(mode==="title") return null;
  if(mode==="explore") return cueAt("gymnopedie",{volume:0.7});
  if(mode==="cabin") return cueAt("prelude",{volume:0.9});
  if(mode==="tess") return cueAt("prelude",{shift:-5,volume:0.8});
  if(mode==="ending") return cueAt("gymnopedie",{volume:0.8});
  if(mode==="feel"||mode==="feelEnd") return cueAt("clair",{volume:0.75});
  if(mode==="reverie"){ if(reverieId==="garden") return cueAt("clair",{shift:2,volume:0.9}); return reverieT<CONCERT.lead||reverieT>CONCERT.end-1.5?null:cueAt("winter",{from:Math.max(0,reverieT-CONCERT.lead-0.2),volume:1}); }
  if(mode==="sage") return sageId==="plato"?cueAt("prelude",{shift:-5,volume:0.9}):cueAt(sageId==="jung"?"gymnopedie":"arabesque",{shift:-3,volume:0.7});
  if(mode==="film"||mode==="filmEnd") return visit!=="orbit"?cueAt(P.t<FILM.read?"clair":"arabesque"):P.t<37?cueAt("clair",{volume:0.55}):P.t<42?null:cueAt("arabesque",{volume:0.75});
  if(mode==="hop"||mode==="wait"||mode==="board") return cueAt("gymnopedie",{shift:-3,volume:0.8});
  if(mode!=="cine"&&mode!=="end") return null;
  if(now<WEND){ if(now>=WAKE) return cueAt("gymnopedie",{shift:-3,volume:0.6}); return now<SCORE_AT?cueAt("gymnopedie",{volume:0.45}):null; } // the faint has its own cue
  const u=now-WEND;
  if(stay.play>=0) return cueAt("arabesque");
  if(u<FLY) return null; // only the countdown
  if(u<CABIN) return cueAt("arabesque",{volume:0.75});
  if(u<LEAVE) return cueAt("clair");
  if(u<GATE) return cueAt("gymnopedie",{volume:u>DOT?0.6:0.9});
  if(u<WRITE) return cueAt("prelude",{shift:-12,volume:narrating()?0.4:0.8});
  return cueAt("clair",{volume:0.8});
}
function score_(){ if(!music) return; music.duck(narrating()); music.play(soundOn?cueFor():null); }

// ---------- loop and controls ----------
let paused=false,last=0;
function tick(ts){ const dt=Math.min(0.1,(ts-last)/1000||0); last=ts; requestAnimationFrame(tick); advance(dt); }
window.run=(seconds,dt=0.1)=>{ for(let t=0;t<seconds;t+=dt) advance(dt); };
function advance(dt){
  $("#wordmark").hidden=mode!=="title";
  if(ready&&!paused) score_();
  if(!ready||paused||mode==="end"||mode==="wait"||mode==="filmEnd"||mode==="ending") return;
  clock+=dt; const k=Math.min(1,dt*5); view.x+=(view.tx-view.x)*k; view.y+=(view.ty-view.y)*k;
  soundscape(dt); pilotStep(dt);
  if(mode==="title"){ draw(); return; }
  if(mode==="hop"){ hopStep(dt); if(mode==="hop") renderHop(); return; }
  if(mode==="board"){ boardStep(dt); return; }
  if(mode==="film"){ filmStep(dt); return; }
  if(mode==="tess"){ tessStep(dt); return; }
  if(mode==="feel"){ feelStep(dt); return; }
  if(mode==="sage"){ sageStep(dt); return; }
  if(mode==="reverie"){ reverieStep(dt); return; }
  if(mode==="cabin"){ if(cabinStep(dt)) renderCabin(); return; }
  if(mode==="explore"){ walkStep(dt); if(mode==="explore") renderExplore(); return; }
  if(stay.play>=0){ const s=play.state; stay.play+=dt; if((s.t>=PLAY&&s.idle>=5)||s.t>=75) play.thank(); play.step(dt); playSounds(); if(s.done) onward(); else renderCine(Math.min(now,CINE)); return; }
  const before=now; now+=dt;
  if(stay.orbit&&now-WEND>stay.holdAt){ stay.linger+=dt; now=Math.max(before,WEND+stay.holdAt); } // she stays until asked to go on
  if(!stay.played&&before<WEND+PLAY_AT&&now>=WEND+PLAY_AT){ now=WEND+PLAY_AT; Object.assign(stay,{play:0,inside:false}); play.reset(); }
  if(visit==="empty"&&now>=WEND+WRITE){ finishRoom("empty"); return; }
  if(before<WEND&&now>=WEND){ now=WEND; yay(false); startHop(); return; } while(fired<events.length&&events[fired][0]<=now) events[fired++][1]();
  renderCine(Math.min(now,CINE)); $("#bar").style.width=(100*Math.min(now,CINE)/CINE)+"%";
  if(now>=CINE){mode="end";setPlay("replay"); $("#nextbtn").textContent=L.next+" ▶"; $("#nextbtn").hidden=false;}
}
requestAnimationFrame(tick);
function reset(){ visit=visit==="waiting"?"waiting":null; $("main").classList.remove("launch"); leaveLaunch(); blush(0); bust.visible=true; $("#jumpbtn").style.visibility=""; $("#tries").hidden=true; falls=0; auto=false; useRig("mascot"); suited=false; suitT=-1; said.hi=false; said.hmm=false; level.visible=false; lpad.group.visible=false; rocket.visible=false; leap=null; scratchT=-1; P.face=0; yay(false); waveT=-1; cool=0; edge=0; turning=false; last_=null; say(); stopScore(); Object.assign(P,{x:START.x,z:START.z,h:0,pitch:-0.12,phase:0,gait:0,intro:0,third:false}); $("#view").textContent=L.third; leg=0; now=0; fired=0; paused=false; pend.x=pend.y=0; P.y=P.vy=0; $("#nextbtn").hidden=true; $("#count").hidden=true; mode="explore"; $("main").dataset.mode="explore"; $("#bar").style.width="0"; setPlay("pause"); }
function audio(){ if(!ac){ac=new AudioContext();master=ac.createGain();master.gain.value=soundOn?1:0;master.connect(ac.destination); music=createScore(ac,master); ["hai","hum","uuh","heh","nng","hmm"].forEach((k,i)=>setTimeout(()=>voice(ac,k),400+i*220)); makeBeds(); renderScore().then((b)=>score=b); for(const [k,d] of Object.entries(SAMPLES)) ac.decodeAudioData(d.slice().buffer).then((b)=>clips_[k]=b).catch(()=>{});} ac.resume(); }
$("#home").addEventListener("click",()=>{ document.exitPointerLock?.(); });
function togglePause(){ paused=!paused; if(paused) document.exitPointerLock?.(); setPlay(paused?"resume":"pause"); if(ac) paused?ac.suspend():ac.resume(); }
$("#play").onclick=()=>{ audio();
  if(mode==="ending") return;
  if(mode==="title"&&location.hash==="#damasio"){ paused=false; enterRoom("feeling",true); return; }
  if(mode==="title"&&location.hash==="#last-dance"){ paused=false; enterRoom("orbit",true); return; }
  if(mode==="title"&&location.hash==="#rooms"){ paused=false; startTess(); return; }
  if(mode==="title"||mode==="end"||mode==="filmEnd") visit=null;
  if(mode==="feelEnd") startFeel(); else if(mode==="title"||mode==="end"||mode==="filmEnd") reset(); else togglePause(); };
$("#go").onclick=()=>{ auto=true; leg=0; leap=null; if(mode==="explore") route=plan(); paused=false; ac&&ac.resume(); setPlay("pause"); };
$("#view").onclick=()=>{ if(mode==="hop"){ P.first=!P.first; $("#view").textContent=P.first?L.third:L.first; return; } P.third=!P.third; $("#view").textContent=P.third?L.first:L.third; };
$("#sound").onclick=()=>{soundOn=!soundOn; if(master) master.gain.value=soundOn?1:0;$("#sound").textContent=soundOn?L.soundOn:L.soundOff; $("#sound").toggleAttribute("data-off",!soundOn);};
function applyLang(){ L=TEXT[lang]; document.documentElement.lang=lang==="pt"?"pt-BR":lang; $("#lang").textContent=L.flag; $("#lang").setAttribute("aria-label",lang==="pt"?"Idioma: PT":lang==="it"?"Lingua: IT":"Language: EN"); setPlay(playKey); $("#go").textContent=L.go; $("#films").textContent=L.films; $("#autocam").textContent=L.autocam; $("#relaunch").textContent=L.relaunch; $("#view").textContent=mode==="hop"?(P.first?L.third:L.first):(P.third?L.first:L.third); $("#sound").textContent=soundOn?L.soundOn:L.soundOff; $("#hint").textContent=mode==="hop"?L.hopHint:mode==="tess"?($("main").classList.contains("touch")||matchMedia("(pointer:coarse)").matches?L.roomsTouch:L.roomsHint):mode==="cabin"?L.hopHint.split(" · ").slice(0,2).join(" · "):L.hint; $("#touchhint").textContent=L.touch; $("#nextbtn").textContent=L.next+" ▶"; if(!$("#tries").hidden) $("#tries").textContent=L.tries+": "+falls; }
$("#lang").onclick=()=>{ const all=Object.keys(TEXT); lang=all[(all.indexOf(lang)+1)%all.length]; try{localStorage.setItem("sophia-lang",lang);}catch{} applyLang(); if(ready) draw(); };
$("#films").onclick=()=>{ if(!ready) return; audio(); paused=false; startTess(); };
$("#nextbtn").onclick=()=>{ ac&&ac.resume(); if(mode==="end"||mode==="feelEnd") startTess(); else if(mode==="filmEnd"){ $("#nextbtn").hidden=true; paused=false; enterRoom("empty"); } else if(mode==="wait") startHop(); };
document.querySelectorAll("footer button").forEach((b)=>b.addEventListener("pointerup",()=>b.blur()));
const KEYS={ArrowUp:"up",KeyW:"up",ArrowDown:"down",KeyS:"down",ArrowLeft:"left",KeyA:"left",ArrowRight:"right",KeyD:"right"};
addEventListener("keydown",(e)=>{ if(e.code==="Space"&&(mode==="explore"||mode==="hop")){ e.preventDefault(); if(!e.repeat) jump(); return; } const k=KEYS[e.code]; if(k&&(playing()||piloting()||mode==="tess")){e.preventDefault();keys.add(k);auto=false;leap=null;}});
addEventListener("keyup",(e)=>{ if(e.code==="Space"&&(mode==="explore"||mode==="hop")) e.preventDefault(); keys.delete(KEYS[e.code]); }); addEventListener("blur",()=>keys.clear());
const stick={id:null,x:0,y:0,f:0,s:0};
// inspecting the scenery: there is a time and place for everything
const spots=[[0,2.4,-2.8,1.6,.55,.2],[-2.55,1.07,-2.97,1.05,2.15,.2],[-1.3,1.07,-2.97,1.05,2.15,.2],[2.6,1.75,-2.9,1.3,.9,.2],[-4.43,2.6,0,.2,.9,2.7],
  [3.94,1,-1.23,.9,2,2.6],[0,1.66,2.97,2.7,1.1,.2],[-1.92,2.8,-2.97,1.9,.8,.2],[3.55,2.82,-2.85,.3,.3,.4],[-3.9,.75,2.24,.6,1.5,.6],[3.84,.75,2.25,.6,1.5,.6],[-3.62,.2,-2.02,1.4,.5,1.2],[2.55,1.9,2.97,0,0,0],...benches.map(([x,,z,w,,d])=>[x,.25,z,w,.5,d])]
  .map(([x,y,z,w,h,d])=>new T.Box3().setFromCenterAndSize(V(x,y,z),V(w,h,d)).expandByScalar(.06));
const caster=new T.Raycaster(); let sayTimer=0;
function say(text=""){ clearTimeout(sayTimer); const m=$("#msg"); m.textContent=text; m.hidden=!text; if(text) sayTimer=setTimeout(()=>say(),3200); }
function inspect(cx,cy){
  const b=vp.getBoundingClientRect(); cam.updateMatrixWorld();
  caster.setFromCamera(new T.Vector2((cx-b.left)/b.width*2-1,1-(cy-b.top)/b.height*2),cam);
  const shown=(o)=>{for(;o;o=o.parent) if(!o.visible) return false; return true;};
  const hit=caster.intersectObjects(scene.children.filter((o)=>o!==fox&&o!==body&&o!==leaf&&o!==ring&&o!==cam&&!o.isSprite),true).find((h)=>shown(h.object)&&!(h.object.material&&h.object.material.depthWrite===false));
  const near=hit&&Math.hypot(hit.point.x-P.x,hit.point.z-P.z)<0.85;
  if(near&&(hit.object===spectators||spots.some((s)=>s.containsPoint(hit.point)))){ turning=true; waveT=-1; edge=0; say(L.prof); return true; }
  return false;
}
function act(e){ if(paused) return; if(mode==="hop"){ scratch(); return; } if(mode==="cabin"){ const b=vp.getBoundingClientRect(); caster.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),cam); if(!suited&&(document.pointerLockElement===vp||caster.intersectObject(bust,true).length)&&Math.hypot(P.x,P.z+1.15)<1.6) dress(); return; } if(mode!=="explore"||P.intro<1) return;
  sfx("blip");
  const mid=vp.getBoundingClientRect(), locked=document.pointerLockElement===vp;
  if(inspect(locked?mid.left+mid.width/2:e.clientX,locked?mid.top+mid.height/2:e.clientY)){ yay(false); sfx("alert"); return; }
  if(cool<=0){ waveT=0; cool=COOLDOWN; sfx("hi"); yay(true); }
}
const playing=()=>mode==="explore"||mode==="hop"||mode==="cabin";
const looks=new Map(), presses=new Map();
addEventListener("pointerdown",(e)=>{ if(e.pointerType==="touch") $("main").classList.add("touch"); });
vp.addEventListener("pointerdown",(e)=>{ if(!playing()||e.button!==0||e.target.tagName==="BUTTON") return; presses.set(e.pointerId,[e.clientX,e.clientY]);
  if(e.pointerType==="mouse"){ if(!document.pointerLockElement){ try{ vp.requestPointerLock?.()?.catch?.(()=>{}); }catch{} } return; }
  try{ vp.setPointerCapture(e.pointerId); }catch{}
  const b=vp.getBoundingClientRect();
  if(e.clientX-b.left<b.width*0.45&&stick.id===null){ const sx=clamp(e.clientX-b.left,62,Math.max(62,b.width-62)), sy=clamp(e.clientY-b.top,62,Math.max(62,b.height-62)); Object.assign(stick,{id:e.pointerId,x:b.left+sx,y:b.top+sy,f:0,s:0}); const el=$("#stick"); el.style.left=sx+"px"; el.style.top=sy+"px"; el.classList.add("on"); }
  else looks.set(e.pointerId,[e.clientX,e.clientY]); });
function lookBy(dx,dy,k){ pend.x+=dx*k; pend.y+=dy*k; turning=false; auto=false; leap=null; }
document.addEventListener("pointerlockchange",()=>{ const on=document.pointerLockElement===vp; $("#dot").hidden=!on; last_=null; edge=0; });
vp.addEventListener("pointermove",(e)=>{ const b=vp.getBoundingClientRect(), u=(e.clientX-b.left)/b.width;
  if(mode==="title"||(mode==="explore"&&P.intro<1)){ view.tx=clamp(u*2-1,-1,1); view.ty=clamp((e.clientY-b.top)/b.height*2-1,-1,1); return; }
  if(!playing()||paused) return;
  if(document.pointerLockElement===vp){ if(!turning&&(Math.abs(e.movementX)+Math.abs(e.movementY))>0) lookBy(clamp(e.movementX,-250,250),clamp(e.movementY,-250,250),0.0019); return; }
  if(e.pointerType==="mouse"){
    if(turning||e.target.tagName==="BUTTON"){ edge=0; last_=null; return; }
    if(last_) lookBy(clamp(e.clientX-last_[0],-120,120),clamp(e.clientY-last_[1],-120,120),0.0021);
    last_=[e.clientX,e.clientY]; edge=u<0.07?-(0.07-u)/0.07:u>0.93?(u-0.93)/0.07:0; return; }
  if(e.pointerId===stick.id){ let dx=(e.clientX-stick.x)/46, dy=(e.clientY-stick.y)/46; const m=Math.hypot(dx,dy); if(m>1){ dx/=m; dy/=m; }
    stick.s=Math.abs(dx)<0.15?0:dx; stick.f=Math.abs(dy)<0.15?0:-dy; $("#knob").style.transform=`translate(${dx*34}px,${dy*34}px)`; if(m>0.2){ auto=false; leap=null; } }
  else if(looks.has(e.pointerId)){ const [px,py]=looks.get(e.pointerId); lookBy(e.clientX-px,e.clientY-py,0.0046); looks.set(e.pointerId,[e.clientX,e.clientY]); } });
function release(e,tap){ const start=presses.get(e.pointerId); presses.delete(e.pointerId); looks.delete(e.pointerId);
  if(e.pointerId===stick.id){ Object.assign(stick,{id:null,f:0,s:0}); $("#stick").classList.remove("on"); $("#stick").style.left=""; $("#stick").style.top=""; $("#knob").style.transform=""; }
  if(tap&&start&&Math.hypot(e.clientX-start[0],e.clientY-start[1])<10) act(e); }
const flying=()=>$("main").classList.contains("launch");
// inside the ship a mouse only has to move; elsewhere, and on touch, it is a drag
const turnView=(dx,dy)=>{ swing(dx,dy); if(paused||mode==="filmEnd"||mode==="end") draw(); };
const playing_=()=>stay.play>=0||(mode==="film"&&!readingNow());
const viewable=()=>!playing_()&&(flying()||aboardShip()||fainted())||(mode==="tess"&&tessIn<0)||mode==="feel"||mode==="feelEnd"||mode==="sage"||mode==="reverie";
vp.addEventListener("pointerdown",(e)=>{ if(viewable()&&e.target.tagName!=="BUTTON"){ look.id=e.pointerId; look.x=e.clientX; look.y=e.clientY; try{ vp.setPointerCapture(e.pointerId); }catch{} } });
vp.addEventListener("pointermove",(e)=>{ if(!viewable()) return; if(document.pointerLockElement===vp) turnView(e.movementX,e.movementY); else if(look.id===e.pointerId){ turnView(e.clientX-look.x,e.clientY-look.y); look.x=e.clientX; look.y=e.clientY; } else if(e.pointerType==="mouse"&&!e.buttons&&e.target.tagName!=="BUTTON"&&aboardShip()) turnView(clamp(e.movementX,-40,40),clamp(e.movementY,-40,40)); });
for(const n of ["pointerup","pointercancel"]) vp.addEventListener(n,(e)=>{ if(look.id===e.pointerId) look.id=null; });
// over the planet the wheel, or two fingers, brings it closer or lets it go
const zoomable=()=>mode==="cine"&&flying()&&stay.play<0&&!stay.inside;
function zoomBy(k){ look.zoom=clamp(look.zoom*k,0.28,2); if(paused) draw(); }
vp.addEventListener("wheel",(e)=>{ if(!zoomable()) return; e.preventDefault(); zoomBy(Math.exp(clamp(e.deltaY,-200,200)*0.0015)); },{passive:false});
const fingers=new Map(); let spread=0;
vp.addEventListener("pointerdown",(e)=>{ if(e.pointerType==="touch"&&e.target.tagName!=="BUTTON") fingers.set(e.pointerId,[e.clientX,e.clientY]); spread=0; });
vp.addEventListener("pointermove",(e)=>{ if(!fingers.has(e.pointerId)) return; fingers.set(e.pointerId,[e.clientX,e.clientY]);
  if(fingers.size!==2||!zoomable()) return; const [a,b]=[...fingers.values()], d=Math.hypot(a[0]-b[0],a[1]-b[1]); look.id=null; tapAt=null; if(spread&&d) zoomBy(spread/d); spread=d; });
for(const n of ["pointerup","pointercancel"]) vp.addEventListener(n,(e)=>{ fingers.delete(e.pointerId); spread=0; });
// drag the ball and she goes after it; let go while moving and it flies
const aim_=new T.Raycaster(), table=new T.Plane(V(0,0,1),0.55); let pull=null;
function ballAt(e){ const b=r.domElement.getBoundingClientRect(); aim_.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),cam);
  const at=aim_.ray.intersectPlane(table,V()); if(at) play.dragTo(at.set(clamp(at.x,-2.1,2.1),clamp(at.y,0.6,2.35),at.z)); }
vp.addEventListener("pointerdown",(e)=>{ if(!playing_()||paused||e.target.tagName==="BUTTON") return; pull={id:e.pointerId,x:e.clientX,y:e.clientY,on:false}; try{ vp.setPointerCapture(e.pointerId); }catch{} });
vp.addEventListener("pointermove",(e)=>{ if(!pull||pull.id!==e.pointerId||!playing_()) return; pull.on||=Math.hypot(e.clientX-pull.x,e.clientY-pull.y)>=8; if(pull.on) ballAt(e); });
for(const n of ["pointerup","pointercancel"]) vp.addEventListener(n,(e)=>{ if(pull?.id===e.pointerId){ if(pull.on) play.release(); pull=null; } });
[...$("#tricks").children].forEach((b,i)=>b.addEventListener("click",()=>nudge(TRICK_NAMES[i])));
for(const b of $("#pad").children){ const way=b.dataset.steer;
  b.addEventListener("pointerdown",(e)=>{ e.preventDefault(); e.stopPropagation(); try{ b.setPointerCapture(e.pointerId); }catch{} keys.add(way); });
  for(const n of ["pointerup","pointercancel","lostpointercapture"]) b.addEventListener(n,()=>keys.delete(way)); }
// a click (not a drag) turns the orbit view inside out, or nudges her while she plays
let tapAt=null;
vp.addEventListener("pointerdown",(e)=>{ tapAt=e.button===0&&e.target.tagName!=="BUTTON"?[e.clientX,e.clientY]:null; });
vp.addEventListener("pointerup",(e)=>{ const a=tapAt; tapAt=null; if(a&&mode==="tess"&&Math.hypot(e.clientX-a[0],e.clientY-a[1])<8){ knock(e); return; } if(!a||mode!=="cine"||Math.hypot(e.clientX-a[0],e.clientY-a[1])>=8) return; if(stay.play>=0) nudge(); else if(piloting()) nextPlane(); else peek(); });
$("#peek").addEventListener("click",()=>{ if(stay.play<0) peek(); }); $("#onward").addEventListener("click",onward);
addEventListener("keydown",(e)=>{ const d={ArrowLeft:[-24,0],ArrowRight:[24,0],ArrowUp:[0,-24],ArrowDown:[0,24]}[e.code]; if(d&&viewable()&&!piloting()&&mode!=="tess"){ e.preventDefault(); turnView(...d); } });
$("#relaunch").addEventListener("click",()=>{ audio(); paused=false; setPlay("pause"); look.yaw=look.pitch=0; startLaunch(); });
$("#autocam").addEventListener("click",()=>{ look.yaw=look.pitch=0; if(paused||mode==="filmEnd"||mode==="end") draw(); });
vp.addEventListener("pointerleave",()=>{edge=0;last_=null;});
vp.addEventListener("pointerup",(e)=>release(e,true));
vp.addEventListener("pointercancel",(e)=>release(e,false));
$("#jumpbtn").addEventListener("pointerdown",(e)=>{ e.preventDefault(); e.stopPropagation(); jump(); });
function resize(){ const w=vp.clientWidth, h=vp.clientHeight; if(w<=0||h<=0) return; cam.aspect=w/h; r.setSize(w,h,false);
  const pr=r.getPixelRatio(); rt.setSize(Math.max(1,w*pr|0),Math.max(1,h*pr|0)); flatCam.aspect=cam.aspect; flatCam.updateProjectionMatrix(); buildSheet(cam.aspect); draw(); }
document.onvisibilitychange=()=>{ if(document.hidden&&!paused&&!["title","end","filmEnd","feelEnd","ending"].includes(mode)) togglePause(); };
window.seek=(t)=>{mode="cine";$("#nextbtn").hidden=true;now=t;from={x:0,z:0.2,h:0};$("main").dataset.mode="cine";draw();};
window.explore=(o)=>{mode="explore";Object.assign(P,{intro:1},o);$("main").dataset.mode="explore";draw();};
window.hop=(o)=>{startHop(); if(o) Object.assign(P,o); if(o&&o.at!==undefined){const k=surfaces[o.at]; Object.assign(P,{x:k.x,z:k.z,y:k.y,floor:k.y,on:k});} draw();};
window.cabinTest=(o)=>{enterCabin(); if(o) Object.assign(P,o); if(o&&o.suited){suited=true; suitT=o.suitT??9; P.face=P.h+pi+(o.turn||0); caught=!!o.caught;} if(o&&o.hold) paused=true; draw();};
window.playTest=(t,thanksAt,live)=>{startLaunch(); now=WEND+PLAY_AT; while(fired<events.length&&events[fired][0]<=now) fired++; play.seek(t,thanksAt); stay.play=t; paused=!live; draw();};
window.orbitTest=(u)=>{window.launchSeek(u); stay.inside=true; draw();};
window.launchSeek=(u,hold)=>{startLaunch(); now=WEND+u; while(fired<events.length&&events[fired][0]<=now) fired++; if(hold) paused=true; draw();};
window.state=()=>({h:+P.h.toFixed(2),pitch:+P.pitch.toFixed(2),waveT:+waveT.toFixed(2),cool:+cool.toFixed(1),mode,x:+P.x.toFixed(2),z:+P.z.toFixed(2),y:+P.y.toFixed(2),now:+now.toFixed(1),lang,ready,suited,at:P.at,face:+(P.face||0).toFixed(2)});
// the launch is composed for 16:9: landscape screens get side bars, portrait screens stay full
function fit(){ const m=$("main"), side=m.classList.contains("launch")?Math.max(0,Math.floor((m.clientWidth-vp.clientHeight*16/9)/2)):0;
  if(vp.style.marginInline!==(side?side+"px":"")) vp.style.marginInline=side?side+"px":""; }
new MutationObserver(fit).observe($("main"),{attributes:true,attributeFilter:["class"]});
new ResizeObserver(()=>{ fit(); resize(); }).observe(vp); applyLang(); resize();
