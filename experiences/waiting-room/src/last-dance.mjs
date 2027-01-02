// Room B. The missing sticker is a hole cut through a real page.
// Keep the clock pure so seeking, resizing and replay need no history.
export const duration = 42;
const beats = [
  [1, 5.6, "Eu sabia de cor quantas luas cada planeta tinha.", "I knew every planet’s moon count by heart.", "Sapevo a memoria quante lune aveva ogni pianeta."],
  [6, 10.6, "No meu álbum só faltava a Terra.", "My album was missing just one sticker. Earth.", "Al mio album mancava solo la Terra."],
  [11, 15.6, "Passei anos guardando aquele lugar.", "I saved that spot for years.", "Ho tenuto libero quel posto per anni."],
  [16, 20.6, "Lá embaixo, alguém acabou de ver um relâmpago.", "Down there, someone just saw lightning.", "Laggiù qualcuno ha appena visto un lampo."],
  [21, 25.6, "Será que também está contando até o trovão?", "Are they counting the seconds to thunder, too?", "Chissà se conta anche i secondi prima del tuono."],
  [27, 30, "Peguei a tesoura.", "I picked up the scissors.", "Ho preso le forbici."]
];
export function sample(t, flag, reduced) {
  const fade = (a,b) => {
    const x = Math.min(1, Math.max(0,(t-a)/(b-a)));
    return x*x*(3-2*x);
  };
  const beat = beats.find(([a,b]) => t>=a && t<b);
  const pulse = reduced ? 0 : fade(15,15.4)*(1-fade(15.4,17));
  return {
    text: beat?.[{PT:2,EN:3,IT:4}[flag] ?? 3] ?? "",
    alpha: beat ? fade(beat[0],beat[0]+0.35)*(1-fade(beat[1]-0.35,beat[1])) : 0,
    pulse,
    lift: reduced ? Number((t>=6 && t<12) || t>=29) : fade(5,7)*(1-fade(11,13))+fade(27,29),
    ...cutPose(t,reduced),
    returnToPage: fade(25,27)*(1-fade(35,37)),
    black: 1-fade(0,0.7)+fade(41,42)
  };
}

const tau=2*Math.PI;
const smooth=x=>{ x=Math.min(1,Math.max(0,x)); return x*x*(3-2*x); };
const count=12, step=0.5, start=29.5;
export function cutPose(t,reduced=false){
  const n=Math.max(0,Math.min(count,(t-start)/step));
  const phase=n%1, close=smooth(phase/0.65);
  const cut=reduced?Number(n===count):(Math.floor(n)+close)/count;
  return {
    cut, angle:tau*cut, jaw:0.025+0.22*(1-close+smooth((phase-0.65)/0.35)),
    tools:reduced?0:smooth((t-29)*2)*(1-smooth((t-35.5)*2)),
    drop:reduced?cut:smooth((t-35.5)/1.45)
  };
}
export function epilogue(t,reduced){
  const lift=reduced?Number(t>=5&&t<10):smooth(t-4.8)*(1-smooth(t-9.2));
  return {...cutPose(40),lift,pulse:0,bird:reduced?1:smooth((t-6)/1.6)};
}

// All sounds are short Foley gestures. Nothing is scheduled beyond the
// current frame except the decay of an already struck sound.
export function foley(c,out,from,to){
  if(!c||!out||to<=from||to-from>0.5) return;
  const at=t=>from<t&&t<=to;
  function noise(f,hz,len,level,q=1,delay=0){
    const t=c.currentTime+delay;
    const b=c.createBuffer(1,Math.ceil(c.sampleRate*len),c.sampleRate);
    const a=b.getChannelData(0);
    for(let j=0;j<a.length;j++) a[j]=Math.random()*2-1;
    const src=c.createBufferSource(), eq=c.createBiquadFilter(), env=c.createGain();
    src.buffer=b; eq.type="bandpass"; eq.Q.value=q;
    eq.frequency.setValueAtTime(f,t); eq.frequency.exponentialRampToValueAtTime(hz,t+len);
    env.gain.setValueAtTime(0,t); env.gain.linearRampToValueAtTime(level,t+len*0.13);
    env.gain.exponentialRampToValueAtTime(0.0001,t+len);
    src.connect(eq).connect(env).connect(out); src.start(t);
  }
  for(const t of [5.1,11.2,27.3,36.1]){
    if(at(t)){ noise(740,2900,0.46,0.16); noise(3200,690,0.37,0.11,1,0.16); }
  }
  if(at(15.4)) noise(115,48,1.3,0.11,2); // cabin resonance, then silence
  if(at(28.95)) noise(4200,2500,0.18,0.2,12);
  for(let i=0;i<count;i++){
    const t=start+i*step;
    if(at(t+0.06)) noise(1100+i%3*140,5500,0.29,0.22,1.6);
    if(at(t+0.325)){
      noise(3800,2400,0.067,0.25,6);
      noise(820,580,0.085,0.14,3);
    }
  }
}

export function pageArt(){
  const paper=document.createElement("canvas"); paper.width=1024; paper.height=704;
  const g=paper.getContext("2d");
  const wash=g.createLinearGradient(0,0,1024,0);
  for(const [stop,color] of [[0,"#ddc596"],[0.16,"#fff1ce"],[0.46,"#efdab4"],[0.5,"#ac8352"],[0.55,"#f8e8c6"],[0.93,"#ffefcb"],[1,"#ddc397"]]) wash.addColorStop(stop,color);
  g.fillStyle=wash; g.fillRect(0,0,1024,704);
  for(let i=0;i<6000;i++){
    g.fillStyle=i%2?"#79522a11":"#ffffff55";
    g.fillRect(i*557%1024,(i*431+i*i)%703,1+i%3,1);
  }
  g.strokeStyle="#a98753"; g.lineWidth=2;
  for(const x of [20,532]) g.strokeRect(x,20,472,664);
  g.fillStyle="#634535"; g.font="italic 26px Georgia"; g.textAlign="center";
  g.fillText("Saturnus",253,78); g.fillText("Terra",749,78);
  g.save(); g.translate(253,340); g.rotate(-0.047);
  g.fillStyle="#fff9e6"; g.fillRect(-194,-233,388,466);
  g.fillStyle="#192744"; g.fillRect(-183,-222,366,444);
  for(let i=0;i<127;i++){
    g.fillStyle=i%3?"#ffeac4":"#98acc4";
    g.fillRect(-174+(i*113)%344,-210+(i*i*31)%420,1+i%3,1+i%3);
  }
  g.rotate(-0.42);
  const ring=(a,b)=>{
    for(let j=0;j<12;j++){
      g.strokeStyle=["#d3a569","#f5d797","#c18b52","#ffe2ae"][j%4];
      g.lineWidth=2; g.beginPath(); g.ellipse(0,0,147+j*2.4,35+j*0.65,0,a,b); g.stroke();
    }
  };
  ring(Math.PI,tau);
  g.save(); g.beginPath(); g.arc(0,0,97,0,tau); g.clip();
  const planet=g.createRadialGradient(-44,-45,2,-25,-30,128);
  planet.addColorStop(0,"#fff4d2"); planet.addColorStop(0.7,"#e8af69"); planet.addColorStop(1,"#7a453e");
  g.fillStyle=planet; g.fillRect(-100,-100,200,200);
  for(let j=-95;j<98;j+=7){g.fillStyle=j%3?"#8a563326":"#fff0c347";g.fillRect(-100,j,200,4);}
  g.restore(); ring(0,Math.PI); g.restore();
  g.fillStyle="#705840"; g.font="32px Georgia"; g.textAlign="center";
  g.fillText("VI",250,630); g.fillText("III",749,630);
  g.lineWidth=3; g.strokeStyle="#876949"; g.setLineDash([9,8]);
  g.beginPath(); g.arc(749,341,196,0,tau); g.stroke();
  g.globalCompositeOperation="destination-out";
  g.beginPath(); g.arc(749,341,184,0,tau); g.fill();
  return paper;
}

// Coordinates in pixels on the paper, positive y up.
export function makeAlbum(T, scene){
  const group=new T.Group(); group.visible=false; scene.add(group);
  const map=new T.CanvasTexture(pageArt()); map.colorSpace=T.SRGBColorSpace;
  const items=[];
  function mesh(parent,geometry,color,order,x=0,y=0,z=0){
    const material=new T.MeshBasicMaterial({color,transparent:true,depthWrite:false,side:T.DoubleSide});
    const object=new T.Mesh(geometry,material);
    object.position.set(x,y,z); object.renderOrder=order;
    parent.add(object); items.push(object); return object;
  }
  const sheet=mesh(group,new T.PlaneGeometry(1024,704),0xffffff,900);
  sheet.material.map=map;
  const plug=mesh(group,new T.CircleGeometry(185,100),0xfaeac6,901,237,11,1);
  const slit=mesh(group,new T.RingGeometry(181,185,120),0x533b29,902,237,11,2);
  const scissors=new T.Group(); group.add(scissors);
  const arms=[-1,1].map((sign,i)=>{
    const arm=new T.Group(); scissors.add(arm);
    const blade=new T.Shape();
    blade.moveTo(-57,-5); blade.lineTo(0,-10); blade.lineTo(79,0);
    blade.lineTo(0,6); blade.lineTo(-57,5); blade.closePath();
    mesh(arm,new T.ExtrudeGeometry(blade,{depth:2,bevelEnabled:false}),i?0xcadbed:0x67788c,904+i,0,0,i*3);
    const loop=mesh(arm,new T.TorusGeometry(24,5,8,48),i?0xd39542:0x925422,906,-80,sign*22,2);
    loop.scale.y=0.75;
    return arm;
  });
  mesh(scissors,new T.CircleGeometry(8,20),0xffce74,908,0,0,7);
  mesh(scissors,new T.CircleGeometry(3,16),0x533925,909,0,0,8);
  const crane=new T.Group(); group.add(crane);
  for(const [color,...p] of [
    [0xbe782c,-112,5,0,-23,29,17],[0xe6a942,-65,84,-13,-22,29,17],
    [0xffdb74,-13,-22,86,62,29,17],[0xc2822f,12,-12,42,47,62,48],
    [0xffdf85,42,47,62,48,77,31]]){
    const tri=new T.Shape(); tri.moveTo(p[0],p[1]); tri.lineTo(p[2],p[3]); tri.lineTo(p[4],p[5]); tri.closePath();
    mesh(crane,new T.ShapeGeometry(tri),color,910+crane.children.length);
  }
  const light=new T.PointLight(0xaddaff,0,9);
  light.position.set(1.6,2,-1); scene.add(light);
  // One diffuse cell below the limb, never a full-screen flash.
  const cloud=document.createElement("canvas");
  cloud.width=cloud.height=128;
  const ctx=cloud.getContext("2d");
  const glow=ctx.createRadialGradient(64,64,0,64,64,64);
  glow.addColorStop(0,"#ffffff"); glow.addColorStop(0.32,"#a0caff99");
  glow.addColorStop(1,"#557aff00"); ctx.fillStyle=glow; ctx.fillRect(0,0,128,128);
  const storm=new T.Sprite(new T.SpriteMaterial({
    map:new T.CanvasTexture(cloud),transparent:true,depthWrite:false,blending:T.AdditiveBlending
  }));
  storm.position.set(3.5,1.38,-10.1); storm.scale.set(2.1,0.85,1); scene.add(storm);
  return (cam,state,reduced)=>{
    storm.visible=!!state?.pulse;
    storm.material.opacity=state?.pulse ?? 0;
    group.visible=!!state;
    light.intensity=state ? state.pulse*4 : 0;
    if(!state) return;
    const {cut,lift,drop,angle,tools,jaw,bird}=state;
    const distance=0.32, height=2*distance*Math.tan(cam.fov*Math.PI/360);
    const size=Math.min(height*cam.aspect*0.84,height*0.85);
    group.scale.setScalar(size/1024);
    group.quaternion.copy(cam.quaternion);
    group.position.set(0,height*(0.05-(reduced?0:(1-lift)*0.85)),-distance)
      .applyQuaternion(cam.quaternion).add(cam.position);
    if(!reduced) group.rotateZ(-0.12*(1-lift));
    for(const item of items) item.material.opacity=lift;
    slit.geometry.setDrawRange(0,6*Math.round(cut*120));
    slit.visible=drop<1;
    plug.visible=drop<1;
    plug.position.set(237-52*drop,11-510*drop,1+drop*65);
    plug.rotation.x=drop*1.8; plug.material.opacity=lift*(1-drop);
    scissors.visible=tools>0;
    const x=Math.cos(angle),y=Math.sin(angle);
    scissors.position.set(237+184*x+38*y,11+184*y-38*x,10);
    scissors.rotation.z=angle+Math.PI/2;
    scissors.scale.setScalar(tools);
    arms[0].rotation.z=-jaw; arms[1].rotation.z=jaw;
    crane.visible=bird!==undefined;
    if(crane.visible){
      crane.position.set(-15-212*bird,-210+182*bird,14);
      crane.rotation.z=0.36*bird; crane.scale.setScalar(1.08);
    }
  };
}
