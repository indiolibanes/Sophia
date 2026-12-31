// Moons, nebulae and a galaxy painted by code (no photographs), adapted from the
// owner's own study of astronomical scales, and flown past after the Earth.
const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const mix = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
function hash2(x,y,s){let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(s|0,1274126177);h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return(h>>>0)/4294967296}
function vnoise(x,y,s){const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);
  const a=hash2(ix,iy,s),b=hash2(ix+1,iy,s),c=hash2(ix,iy+1,s),d=hash2(ix+1,iy+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
function fbm(x,y,s,o){let a=.5,f=1,t=0;for(let i=0;i<o;i++){t+=a*vnoise(x*f,y*f,s+i*17);f*=2.03;a*=.5}return t}
function pvn(x,y,s,P){const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);
  const x0=((ix%P)+P)%P,x1=(x0+1)%P,a=hash2(x0,iy,s),b=hash2(x1,iy,s),c=hash2(x0,iy+1,s),d=hash2(x1,iy+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
function pfbm(x,y,s,o,P){let a=.5,f=1,t=0;for(let i=0;i<o;i++){t+=a*pvn(x*f,y*f,s+i*17,P*f);f*=2;a*=.5}return t}
function rng(a){return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}}
const OUT=new Float64Array(4);
function cv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function paint(w,h,fn){
  const c=cv(w,h),x=c.getContext('2d'),im=x.createImageData(w,h),d=im.data;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    OUT[0]=OUT[1]=OUT[2]=OUT[3]=0;fn((i+.5)/w,(j+.5)/h,OUT,i,j);
    const k=(j*w+i)*4;d[k]=OUT[0]*255;d[k+1]=OUT[1]*255;d[k+2]=OUT[2]*255;d[k+3]=OUT[3]*255;
  }
  x.putImageData(im,0,0);return c;
}
function put(o,r,g,b,i){const m=.55+.9*i;o[0]=r*m;o[1]=g*m;o[2]=b*m;o[3]=i<0?0:i>1?1:i}
function craters(cx,size,rnd,P){
  for(let i=0;i<P.n;i++){
    const a=rnd()*TAU,rr=Math.sqrt(rnd())*.97,px=Math.cos(a)*rr,py=Math.sin(a)*rr,z=Math.sqrt(1-rr*rr);
    const R=size*(.0035+Math.pow(rnd(),3.4)*P.cr1)*(.55+.45*z),hb=.25+.75*rnd();
    cx.save();cx.translate((px+1)*size/2,(py+1)*size/2);cx.rotate(a);cx.scale(Math.max(.2,z),1);
    const g=cx.createRadialGradient(0,0,R*.25,0,0,R*2.1);
    g.addColorStop(0,`rgba(${P.bright},${P.haloA*hb})`);g.addColorStop(1,`rgba(${P.bright},0)`);
    cx.fillStyle=g;cx.beginPath();cx.arc(0,0,R*2.1,0,TAU);cx.fill();
    cx.fillStyle=`rgba(20,15,10,${P.floorA})`;cx.beginPath();cx.arc(0,0,R*.62,0,TAU);cx.fill();
    cx.restore();
  }
}
function moon(size,seed,P){
  const A=paint(size,size,(u,v,o)=>{
    const x=u*2-1,y=v*2-1,r2=x*x+y*y;if(r2>1.04)return;
    const z=Math.sqrt(Math.max(0,1-r2)),lon=Math.atan2(x,z),lat=Math.asin(clamp(y,-1,1));
    const n1=fbm(lon*P.f1+5,lat*P.f1+2,seed,5),n2=fbm(lon*P.f2,lat*P.f2+9,seed+5,4);
    const t=sstep(P.t0,P.t1,n1),m=.78+.44*n2;
    o[0]=mix(P.dark[0],P.light[0],t)*m;o[1]=mix(P.dark[1],P.light[1],t)*m;o[2]=mix(P.dark[2],P.light[2],t)*m;o[3]=1;
  });
  const cx=A.getContext('2d'),rnd=rng(seed*7+3);
  craters(cx,size,rnd,P);
  if(P.valhalla){
    const pcx=-.22,pcy=-.18,rr=Math.hypot(pcx,pcy),z=Math.sqrt(1-rr*rr);
    cx.save();cx.translate((pcx+1)*size/2,(pcy+1)*size/2);cx.rotate(Math.atan2(pcy,pcx));cx.scale(z,1);
    const g=cx.createRadialGradient(0,0,0,0,0,size*.06);g.addColorStop(0,'rgba(225,215,200,.6)');g.addColorStop(1,'rgba(225,215,200,0)');
    cx.fillStyle=g;cx.beginPath();cx.arc(0,0,size*.06,0,TAU);cx.fill();
    for(let k=1;k<=8;k++){cx.strokeStyle=`rgba(215,205,190,${.32-k*.03})`;cx.lineWidth=size*.0042;cx.beginPath();cx.arc(0,0,size*(.014+k*.02),0,TAU);cx.stroke()}
    cx.restore();
  }
  const im=cx.getImageData(0,0,size,size),d=im.data,L=[-.52,-.42,.74];
  for(let j=0;j<size;j++){const y=(j+.5)/size*2-1;for(let i=0;i<size;i++){
    const x=(i+.5)/size*2-1,r2=x*x+y*y,k=(j*size+i)*4,r=Math.sqrt(r2),edge=clamp((1-r)*size*.5+.5);
    if(edge<=0){d[k+3]=0;continue}
    const z=Math.sqrt(Math.max(0,1-r2)),lam=Math.max(0,x*L[0]+y*L[1]+z*L[2]),sh=.035+1.12*Math.pow(lam,.85)*(.82+.18*z);
    d[k]*=sh;d[k+1]*=sh;d[k+2]*=sh;d[k+3]=255*edge;
  }}
  cx.putImageData(im,0,0);return A;
}
function galaxy(size,seed,P){
  return paint(size,size,(u,v,o,i,j)=>{
    const x=u*2-1,y=v*2-1,c=Math.cos(P.rot),s=Math.sin(P.rot),xr=x*c+y*s,yr=(-x*s+y*c)/P.tilt,r=Math.hypot(xr,yr);if(r>1.3)return;
    const th=Math.atan2(yr,xr),ph=P.arms*(th+P.wind*Math.log(r+.05))+2.2*(fbm(xr*3,yr*3,seed,3)-.5);
    const armA=Math.pow(.5+.5*Math.cos(ph),P.sharp),Id=Math.exp(-r/.3),Ib=Math.exp(-Math.pow(r/.1,1.4))*1.5;
    let bar=0;if(P.bar){const bx=xr*.9+yr*.43,by=-xr*.43+yr*.9;bar=Math.exp(-((bx/.22)*(bx/.22)+(by/.08)*(by/.08)))*.9}
    let I=Id*(.25+.95*armA*sstep(.06,.28,r))*1.9+Ib+bar+Math.exp(-r/.6)*.06;
    I*=.7+.6*fbm(xr*14,yr*14,seed+3,3);
    const dust=Math.pow(.5+.5*Math.cos(P.arms*(th+P.wind*Math.log(r+.05))+.9),5)*sstep(.12,.4,r)*.75;
    I*=1-dust*.75;I*=1-sstep(.85,1.2,r);
    const wn=clamp(armA*sstep(.15,.5,r)),pink=sstep(.72,.8,fbm(xr*20,yr*20,seed+9,2))*armA*.5;
    put(o,mix(1,.66,wn)+pink*.4,mix(.82,.78,wn)-pink*.2,mix(.55,1,wn)-pink*.1,I*.8);
    if(hash2(i,j,seed)>.9985){o[0]=o[1]=o[2]=1;o[3]=Math.max(o[3],.9)}
  });
}
const mkHelix=()=>paint(360,360,(u,v,o)=>{
  const x=u*2-1,y=v*2-1,c=Math.cos(-.35),s=Math.sin(-.35),xr=x*c+y*s,yr=(-x*s+y*c)/.9,r=Math.hypot(xr,yr);if(r>1.2)return;
  const a=(Math.atan2(yr,xr)/TAU+.5)*40,stk=pfbm(a,r*3.2,21,4,40),n=fbm(x*8,y*8,22,4);
  const ring=Math.exp(-Math.pow((r-.5)/.2,2)),ring2=Math.exp(-Math.pow((r-.64)/.14,2))*.7;
  const I=(ring+ring2)*(.25+1.1*stk)*(.7+.6*n)+Math.max(0,1-r/.45)*.1+Math.exp(-r*r/.0012)*.9,k=sstep(.25,.85,r);
  put(o,mix(.25,.95,k),mix(.85,.42,k),mix(.95,.3,k)*(1-k*.4),I*.55);
});
const mkHour=()=>paint(340,340,(u,v,o)=>{
  const x=u*2-1,y=v*2-1,d1=Math.hypot(x,y-.4),d2=Math.hypot(x,y+.4);let e=9;
  if(d2>.5)e=Math.min(e,Math.abs(d1-.5));if(d1>.5)e=Math.min(e,Math.abs(d2-.5));
  const n=fbm(x*6,y*6,61,4);let I=Math.exp(-(e/.05)*(e/.05))*(.55+.9*n);
  if(d1<.5||d2<.5)I+=.12*(.4+n);
  const wr=Math.abs(Math.hypot(x/.3,y/.075)-1);I+=Math.exp(-(wr/.16)*(wr/.16))*1.2+Math.exp(-(x*x+y*y)/.004)*.8;
  if(I<.01)return;const k=sstep(.1,.8,Math.abs(y));
  put(o,mix(.45,1,k),mix(.98,.38,k),mix(.7,.28,k),I);
});
const mkSpire=()=>paint(220,440,(u,v,o)=>{
  const M=(uu,vv)=>{const xc=.5+.05*Math.sin(vv*3.2+.6),hw=.05+.3*Math.pow(sstep(.04,1,vv),1.15)+.05*(fbm(uu*8,vv*8,42,4)-.5),top=.05+.03*fbm(uu*10,1.7,43,3);
    return clamp((hw-Math.abs(uu-xc))/.022)*clamp((vv-top)/.022)*(1-sstep(.86,1,vv))};
  const m0=M(u,v),m1=M(u+.024,v-.016),rim=m0*(1-m1),bgA=clamp(1.15-Math.hypot((u-.5)*2,(v-.4)*1.25)*1.3)*sstep(0,.2,v),n=fbm(u*4+3,v*4,44,5);
  const pr=.12+.25*fbm(u*14,v*14,45,4);
  o[0]=mix((.08+.35*n)*bgA,pr,m0)+rim*(.55+.6*n);
  o[1]=mix((.3+.5*n)*bgA*.7,pr*.5,m0)+rim*(.34+.3*n);
  o[2]=mix((.38+.6*n)*bgA*.8,pr*.28,m0)+rim*.18;
  o[3]=Math.max(bgA*.9,m0);
});

const BODIES = [
  { size: 3.0, glow: false, paint: () => moon(340, 7, { f1: 3.2, f2: 11, t0: 0.42, t1: 0.58, dark: [0.27, 0.23, 0.19], light: [0.62, 0.57, 0.5], n: 70, cr1: 0.05, bright: '235,230,220', haloA: 0.55, floorA: 0.3 }) },
  { size: 2.7, glow: false, paint: () => moon(340, 19, { f1: 4.5, f2: 14, t0: 0.35, t1: 0.75, dark: [0.2, 0.17, 0.14], light: [0.36, 0.31, 0.26], n: 330, cr1: 0.03, bright: '225,215,200', haloA: 0.5, floorA: 0.25, valhalla: true }) },
  { size: 5.4, glow: true, paint: mkHelix },
  { size: 5.0, glow: true, paint: mkHour },
  { size: 3.4, tall: 2, glow: false, paint: mkSpire },
  { size: 7.0, glow: true, paint: () => galaxy(420, 47, { tilt: 0.34, rot: -0.62, arms: 2, wind: 1.6, sharp: 2.6, bar: false }) },
];
const STEP = 2.3, LIFE = 5.4;

export function buildCelestial(T, space) {
  const canvases = [];
  const planes = BODIES.map((body) => {
    const plane = new T.Mesh(new T.PlaneGeometry(1, body.tall ?? 1), new T.MeshBasicMaterial({
      transparent: true, depthWrite: false, blending: body.glow ? T.AdditiveBlending : T.NormalBlending,
    }));
    plane.visible = false; space.add(plane); return plane;
  });
  // Painting takes a moment on a phone, so it is done one body at a time.
  function canvas(i) {
    if (!canvases[i]) {
      canvases[i] = BODIES[i].paint();
      const map = new T.CanvasTexture(canvases[i]); map.colorSpace = T.SRGBColorSpace;
      planes[i].material.map = map; planes[i].material.needsUpdate = true;
    }
    return canvases[i];
  }
  const forward = new T.Vector3(), right = new T.Vector3(), up = new T.Vector3();
  // t: seconds into the passage. Returns the index of the body nearest the middle.
  function update(t, camera, reduced) {
    camera.getWorldDirection(forward); right.setFromMatrixColumn(camera.matrixWorld, 0); up.setFromMatrixColumn(camera.matrixWorld, 1);
    let nearest = null, best = 0.34;
    planes.forEach((plane, i) => {
      const k = (t - i * STEP) / LIFE;
      plane.visible = k > 0 && k < 1;
      if (!plane.visible) return;
      canvas(i);
      // they cross from ahead to behind, the way the ship is pointing
      const far = 23 - 11 * k, halfH = Math.tan((camera.fov * Math.PI) / 360) * far, halfW = halfH * camera.aspect;
      const x = (1.3 - 2.6 * k) * halfW, y = ((i % 2 ? -0.28 : 0.34) + (reduced ? 0 : 0.1 * (0.5 - k))) * halfH;
      plane.position.copy(camera.position).addScaledVector(forward, far).addScaledVector(right, x).addScaledVector(up, y);
      plane.quaternion.copy(camera.quaternion);
      plane.scale.setScalar(BODIES[i].size);
      plane.material.opacity = Math.min(1, k * 7, (1 - k) * 7);
      plane.renderOrder = i;
      if (Math.abs(k - 0.5) < best) { best = Math.abs(k - 0.5); nearest = i; }
    });
    return nearest;
  }
  const hide = () => planes.forEach((plane) => { plane.visible = false; });
  return { update, hide, canvas, count: BODIES.length };
}
