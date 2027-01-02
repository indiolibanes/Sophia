// Ending B, adapted from Nisshoku's essay "A última dança do planeta" (2022),
// which takes its name from, and recommends, Snow Patrol's "The Lightning Strike".
// Only the titles of the song and of its three movements appear here: no lyrics,
// melody or recording.
import {COAST} from "./coast.js";

export const duration=58;
export const MOVEMENTS=["I · What If This Storm Ends?","II · The Sunlight Through the Flags","III · Daybreak"];
const LANG={PT:0,EN:1,IT:2};

const HEADS=[
  ["A última dança do planeta\ninspirado em “The Lightning Strike”\nSnow Patrol",
   "The Planet’s Last Dance\ninspired by “The Lightning Strike”\nSnow Patrol",
   "L’ultima danza del pianeta\nispirato a “The Lightning Strike”\nSnow Patrol"],
  ...MOVEMENTS.map(m=>[m,m,m]),
];
export const chapters=[[0.7,4.1,0],[4.4,8,1],[20.2,23.6,2],[41.6,45,3]];

export const beats=[
  [4.8,9.4,"Aos sete anos, ganhei do meu pai um almanaque.","When I was seven, my dad gave me an almanac.","A sette anni, mio padre mi regalò un almanacco."],
  [10,14.8,"Dentro vinha um CD. No CD, um álbum de figurinhas do céu.","Inside was a CD. On the CD, a sticker album of the sky.","Dentro c’era un CD. Nel CD, un album di figurine del cielo."],
  [15.3,19.6,"Plutão ainda era planeta. Saudades.","Pluto was still a planet. I miss that.","Plutone era ancora un pianeta. Che nostalgia."],
  [20.4,24.8,"Eu decorava bandeiras, capitais e mapas por horas.","For hours I learned flags, capitals and maps by heart.","Per ore imparavo a memoria bandiere, capitali e mappe."],
  [25.4,31,"Havia um livro de Sagan, em inglês. Eu ainda não sabia lê-lo. Só olhava.","There was a book by Sagan, in English. I couldn’t read it yet. I just looked.","C’era un libro di Sagan, in inglese. Non sapevo ancora leggerlo. Lo guardavo."],
  [31.8,36.4,"Depois cresci e estudei o que esperavam de mim.","Then I grew up and studied what was expected of me.","Poi sono cresciuta e ho studiato quello che ci si aspettava da me."],
  [38.2,41.4,"Até que um relâmpago. E eu lembrei de tudo.","Then, lightning. And I remembered everything.","Poi, un lampo. E mi sono ricordata di tutto."],
  [42,46.6,"Decolei. Destino: a física. Sem plano B.","I took off. Destination: physics. No plan B.","Sono decollata. Destinazione: la fisica. Senza piano B."],
  [47.4,51.6,"Um dia o Sol vai crescer, e a dança do planeta acaba.","One day the Sun will swell, and the planet’s dance will end.","Un giorno il Sole si gonfierà, e la danza del pianeta finirà."],
  [52.4,56.6,"Até lá, nunca é tarde para voltar a olhar.","Until then, it is never too late to look again.","Fino ad allora, non è mai tardi per tornare a guardare."],
];

const clamp=v=>Math.max(0,Math.min(1,v));
const smooth=v=>{v=clamp(v);return v*v*(3-2*v)};
const ramp=(t,a,b)=>smooth((t-a)/(b-a));
const span=(t,a,b,e=0.5)=>ramp(t,a,a+e)*(1-ramp(t,b-e,b));

// Page spreads: 0 the sticker album, 1 the atlas, 2 Sagan's book, 3 the album again.
export const turns=[20,25,31.6];
const STRIKE=37.5, TURN=0.8;

export function sample(t,flag,reduced){
  const lang=LANG[flag]??0;
  const beat=beats.find(b=>t>=b[0]&&t<=b[1]);
  const head=chapters.find(c=>t>=c[0]&&t<=c[1]);
  let spread=0;
  for(const at of turns) if(t>=at+(reduced?0:TURN/2)) spread++;
  const turning=turns.find(at=>t>at&&t<at+TURN);
  const strike=t<STRIKE?0:clamp((t-STRIKE+0.06)/0.06)*(1-ramp(t,STRIKE+0.15,STRIKE+1.3));
  const flicker=span(t,6.2,7.2,0.25)+span(t,17.6,18.4,0.2);
  return {
    text:beat?.[lang+2]??"", alpha:beat?span(t,beat[0],beat[1]):0,
    chapter:head?HEADS[head[2]][lang]:"", chapterAlpha:head?span(t,head[0],head[1],0.7):0,
    black:clamp(1-ramp(t,0,0.9)+ramp(t,56.8,57.8)),
    // the memory floats up, leaves for the take-off and comes back as a window
    lift:clamp(ramp(t,8.2,9.4)*(1-ramp(t,40.8,41.8))+ramp(t,47,48.4)*(1-ramp(t,55.4,56.4))),
    spread, turn:reduced||turning===undefined?0:(t-turning)/TURN,
    stickers:t<47?Math.max(0,Math.min(6,(t-11)/1.1)):6,
    disc:ramp(t,9.4,10.4)*(1-ramp(t,11.4,12.6)),
    grey:ramp(t,32,35.4)*(1-ramp(t,STRIKE,STRIKE+0.7)),
    storm:reduced?strike*0.25:clamp(strike+flicker*0.35), bolt:reduced?0:strike,
    window:reduced?Number(t>=43):ramp(t,41.4,45),
    sunrise:ramp(t,44,55),
    open:ramp(t,49.4,51.2),
  };
}

// The same album, later, in someone else's hands: complete but for the Earth.
export function epilogue(t,reduced){
  const lift=reduced?Number(t>=5&&t<10):ramp(t,4.8,6)*(1-ramp(t,9.2,10.2));
  return {lift,spread:0,turn:0,stickers:6,disc:0,grey:0,open:0,window:0,
    bird:reduced?1:ramp(t,6,7.6)};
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
  for(const t of [8.3,...turns,47.1]) if(at(t)) noise(740,2900,0.46,0.15); // paper
  if(at(9.4)) noise(2600,5200,0.5,0.06,6); // the disc slides out
  for(let i=0;i<6;i++) if(at(11.1+i*1.1)) noise(900,420,0.09,0.18,3); // a sticker pressed down
  if(at(STRIKE)){ noise(5200,900,0.22,0.24,0.8); noise(150,45,2.4,0.3,1.2,0.5); } // lightning, then thunder
  if(at(49.5)) noise(3000,6400,1.4,0.05,14); // the window opens
}

const NAMES=[
  ["Lua","Moon","Luna"],["Apollo 11","Apollo 11","Apollo 11"],
  ["Pilares da Criação","Pillars of Creation","Pilastri della Creazione"],["Saturno","Saturn","Saturno"],
  ["Nebulosa de Hélix","Helix Nebula","Nebulosa Elica"],["Plutão","Pluto","Plutone"],
];
const EARTH=["Terra","Earth","Terra"], TITLES=[["Álbum do céu","Sticker album","Album del cielo"],["Atlas","Atlas","Atlante"]];
// sticker centres, and the one empty place, in paper pixels
const SLOTS=[[138,222],[374,222],[138,500],[374,500],[650,222],[886,222]];
export const HOLE={x:768,y:500,r:132};
const tau=Math.PI*2;
const CAPITALS=[
  ["Brasília","Roma","Tóquio","Cairo","Oslo","Lima","Camberra","Nairóbi"],
  ["Brasília","Rome","Tokyo","Cairo","Oslo","Lima","Canberra","Nairobi"],
  ["Brasilia","Roma","Tokyo","Il Cairo","Oslo","Lima","Canberra","Nairobi"],
];

const sheet=(w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h;return c};
function scatter(g,n,w,h,colors){
  for(let i=0;i<n;i++){g.fillStyle=colors[i%colors.length];g.fillRect((i*557+i*i*13)%w,(i*431+i*i*7)%h,1+i%2,1+i%2)}
}
function disc(g,x,y,r,stops,dx=-0.35,dy=-0.35){
  const f=g.createRadialGradient(x+r*dx,y+r*dy,r*0.05,x,y,r*1.15);
  stops.forEach((c,i)=>f.addColorStop(i/(stops.length-1),c));
  g.fillStyle=f; g.beginPath(); g.arc(x,y,r,0,tau); g.fill();
}
// what the child saw on each sticker, drawn from scratch
const PICTURES=[
  (g)=>{ disc(g,90,105,62,["#f4f2ea","#a9a69e","#4c4b4a"]);
    for(const [x,y,r] of [[68,88,12],[110,120,17],[100,72,8],[74,135,9],[122,90,6]]) disc(g,x,y,r,["#77746d","#bdb9b0"],0.3,0.3); },
  (g)=>{ g.fillStyle="#8d8a86";g.fillRect(0,0,180,220); scatter(g,900,180,220,["#5f5c58","#b9b5af"]);
    g.save();g.translate(90,108);g.rotate(0.18); g.fillStyle="#57534f";g.beginPath();g.ellipse(0,0,42,80,0,0,tau);g.fill();
    g.fillStyle="#a6a29c"; for(let i=-5;i<=5;i++){const w=34*Math.sqrt(Math.max(0,1-(i/6.2)**2));g.fillRect(-w,i*12-3,w*2,5)} g.restore(); },
  (g)=>{ const sky=g.createLinearGradient(0,0,0,220);sky.addColorStop(0,"#12303f");sky.addColorStop(1,"#3f7f77");g.fillStyle=sky;g.fillRect(0,0,180,220);
    for(const [x,top,w] of [[36,42,34],[92,76,30],[138,116,26]]){
      const dust=g.createLinearGradient(x,top,x,220);dust.addColorStop(0,"#d59c5c");dust.addColorStop(1,"#3a2018");g.fillStyle=dust;
      g.beginPath();g.moveTo(x-w,220);g.bezierCurveTo(x-w*0.3,170,x-w,top+60,x-w*0.35,top);g.bezierCurveTo(x+w*0.1,top-16,x+w*0.9,top+8,x+w*0.25,top+44);g.bezierCurveTo(x+w,top+90,x+w*0.4,170,x+w,220);g.fill(); }
    scatter(g,60,180,220,["#fff6dc","#ffd9e6"]); },
  (g)=>{ scatter(g,80,180,220,["#ffeac4","#98acc4"]); g.save();g.translate(90,108);g.rotate(-0.4);
    const ring=(a,b)=>{for(let j=0;j<8;j++){g.strokeStyle=["#d3a569","#f5d797","#c18b52","#ffe2ae"][j%4];g.lineWidth=2;g.beginPath();g.ellipse(0,0,68+j*2.4,17+j*0.6,0,a,b);g.stroke()}};
    ring(Math.PI,tau); disc(g,0,0,45,["#fff4d2","#e8af69","#7a453e"]); ring(0,Math.PI); g.restore(); },
  (g)=>{ scatter(g,90,180,220,["#ffffff","#8fb4d8"]);
    const f=g.createRadialGradient(90,108,6,90,108,84);
    for(const [s,c] of [[0,"#0a1830"],[0.22,"#2f8fb0"],[0.45,"#7fd4c0"],[0.6,"#f0c05c"],[0.76,"#d0533c"],[1,"#d0533c00"]]) f.addColorStop(s,c);
    g.fillStyle=f;g.beginPath();g.ellipse(90,108,84,70,-0.5,0,tau);g.fill(); disc(g,90,108,3,["#ffffff","#cfe8ff"]); },
  // Pluto as a child of the 2000s knew it: small and out of focus
  (g)=>{ scatter(g,80,180,220,["#ffffff","#8a8fb0"]); g.save();g.filter="blur(3px)";
    disc(g,90,108,40,["#e8d3b6","#a8846a","#4a342c"]); disc(g,104,96,13,["#f4e4cc","#c9a888"]); g.restore(); },
];
function card(i,lang){
  const c=sheet(204,270), g=c.getContext("2d");
  g.fillStyle="#fff9e6";g.fillRect(0,0,204,270); g.fillStyle="#101b33";g.fillRect(12,12,180,220);
  g.save();g.translate(12,12);g.beginPath();g.rect(0,0,180,220);g.clip();PICTURES[i](g);g.restore();
  g.fillStyle="#54402f";g.textAlign="center";g.font="italic 20px Georgia";g.fillText(NAMES[i][lang],102,256,190);
  return c;
}
function paperArt(){
  const c=sheet(1024,704), g=c.getContext("2d");
  const wash=g.createLinearGradient(0,0,1024,0);
  for(const [stop,color] of [[0,"#ddc596"],[0.16,"#fff1ce"],[0.46,"#efdab4"],[0.5,"#ac8352"],[0.55,"#f8e8c6"],[0.93,"#ffefcb"],[1,"#ddc397"]]) wash.addColorStop(stop,color);
  g.fillStyle=wash; g.fillRect(0,0,1024,704); scatter(g,5000,1024,703,["#79522a11","#ffffff55"]);
  g.strokeStyle="#a98753"; g.lineWidth=2; for(const x of [20,532]) g.strokeRect(x,20,472,664);
  return c;
}
function heading(g,text,x){ g.fillStyle="#634535";g.font="italic 30px Georgia";g.textAlign="center";g.fillText(text,x,64,440); }

// Draws one spread onto the 1024x704 canvas.
export function painter(){
  const paper=paperArt(), cards={};
  return (g,state,lang)=>{
    const {spread,stickers,grey}=state;
    g.globalCompositeOperation="source-over"; g.filter="none"; g.drawImage(paper,0,0);
    if(spread===1){
      heading(g,TITLES[1][lang],256); heading(g,TITLES[1][lang],768);
      // twelve flags to learn by heart
      const flag=(i,draw)=>{const x=58+(i%2)*218,y=96+Math.floor(i/2)*96;g.save();g.translate(x,y);g.beginPath();g.rect(0,0,178,76);g.clip();draw();g.restore();g.strokeStyle="#6b5238";g.lineWidth=2;g.strokeRect(x,y,178,76)};
      const down=(...c)=>()=>c.forEach((v,k)=>{g.fillStyle=v;g.fillRect(k*178/c.length,0,178/c.length+1,76)});
      const across=(...c)=>()=>c.forEach((v,k)=>{g.fillStyle=v;g.fillRect(0,k*76/c.length,178,76/c.length+1)});
      const cross=(bg,line)=>()=>{g.fillStyle=bg;g.fillRect(0,0,178,76);g.fillStyle=line;g.fillRect(52,0,18,76);g.fillRect(0,29,178,18)};
      [down("#1d8a4e","#f4f1e8","#cd2f37"),down("#1f3f8f","#f4f1e8","#cd2f37"),down("#1d8a4e","#f4f1e8","#e8862b"),
       across("#222222","#c62f2f","#e9b93c"),cross("#1e5f99","#f0c94b"),cross("#c33d45","#f4f1e8"),
       down("#1d7a48","#f4f1e8","#1d7a48"),across("#b8333d","#f4f1e8","#b8333d"),across("#f4f1e8","#c62f2f"),
       ()=>{g.fillStyle="#f4f1e8";g.fillRect(0,0,178,76);disc(g,89,38,23,["#c4323f","#a92433"],0,0)},
       across("#f4f1e8","#2b52a0","#c4323f"),down("#222222","#e9b93c","#c4323f")].forEach((d,i)=>flag(i,d));
      // the world, from the same coastlines the planet is painted with
      const X=lon=>548+(lon+180)/360*440, Y=lat=>118+(90-lat)/180*290;
      g.save();g.beginPath();g.rect(548,118,440,290);g.clip();g.fillStyle="#9fc3c9";g.fillRect(548,118,440,290);
      for(const ring of COAST.split(";")){
        const lake=ring[0]==="!", n=(lake?ring.slice(1):ring).split(" ").map(Number);
        g.fillStyle=lake?"#9fc3c9":"#b39a55";
        for(const around of [-360,0,360]){ let x=n[0],y=n[1];g.beginPath();g.moveTo(X(x/10+around),Y(y/10));
          for(let i=2;i<n.length;i+=2){x+=n[i];y+=n[i+1];g.lineTo(X(x/10+around),Y(y/10))} g.fill(); }
      }
      g.strokeStyle="#4d6f7855";g.lineWidth=1;
      for(let lon=-150;lon<180;lon+=30){g.beginPath();g.moveTo(X(lon),118);g.lineTo(X(lon),408);g.stroke()}
      for(let lat=-60;lat<90;lat+=30){g.beginPath();g.moveTo(548,Y(lat));g.lineTo(988,Y(lat));g.stroke()}
      g.restore();g.strokeStyle="#6b5238";g.lineWidth=2;g.strokeRect(548,118,440,290);
      g.fillStyle="#54402f";g.font="italic 27px Georgia";g.textAlign="center";
      CAPITALS[lang].forEach((name,i)=>g.fillText(name,656+(i%2)*224,466+Math.floor(i/2)*50));
    } else if(spread===2){
      g.fillStyle="#080d22";g.fillRect(34,34,448,636); scatter2(g,34,34,448,636);
      g.save();g.translate(258,352);g.rotate(-0.5);
      for(let i=0;i<1500;i++){const arm=i%2*Math.PI, r=8+(i%750)*0.25, a=arm+r*0.035+Math.sin(i*9.7)*0.28;
        g.fillStyle=["#fff2d4","#a9c6ff","#f3a9c4"][i%3];g.globalAlpha=1-r/230;g.fillRect(Math.cos(a)*r,Math.sin(a)*r*0.46,3,3)}
      g.globalAlpha=1;disc(g,0,0,34,["#fff8e6","#f5d38a","#f5d38a00"],0,0);g.restore();
      heading(g,"Cosmos",768); g.fillStyle="#6b584866";
      // words she could not read yet
      for(let col=0;col<2;col++)for(let row=0;row<26;row++){let x=560+col*220;const y=104+row*21;
        for(let w=0;x<560+col*220+180;w++){const len=18+((row*7+w*13+col*5)%5)*9;g.fillRect(x,y,Math.min(len,760+col*220-x-16),7);x+=len+9}}
    } else {
      heading(g,TITLES[0][lang],256); heading(g,TITLES[0][lang],768);
      for(let i=0;i<6;i++){
        const [x,y]=SLOTS[i], k=clamp(stickers-i);
        g.strokeStyle="#a08660";g.lineWidth=2;g.setLineDash([8,7]);g.strokeRect(x-102,y-135,204,270);g.setLineDash([]);
        if(!k) continue;
        const key=i+":"+lang, img=cards[key]??=card(i,lang), s=1+(1-smooth(k*2))*0.35;
        g.save();g.translate(x,y);g.rotate([-0.035,0.028,0.022,-0.03,0.03,-0.022][i]);g.scale(s,s);g.globalAlpha=smooth(k*2);
        g.filter=grey?`grayscale(${grey}) opacity(${1-grey*0.35})`:"none";
        g.shadowColor="#4a2e1655";g.shadowBlur=10;g.shadowOffsetY=4;g.drawImage(img,-102,-135);g.restore();
      }
      // the Earth was never stuck in
      g.strokeStyle="#876949";g.lineWidth=3;g.setLineDash([9,8]);g.beginPath();g.arc(HOLE.x,HOLE.y,HOLE.r+12,0,tau);g.stroke();g.setLineDash([]);
      g.fillStyle="#54402f";g.font="italic 26px Georgia";g.textAlign="center";g.fillText(EARTH[lang],HOLE.x,672);
      if(state.open>0){
        g.globalCompositeOperation="destination-out";g.beginPath();g.arc(HOLE.x,HOLE.y,HOLE.r*state.open,0,tau);g.fill();
        g.globalCompositeOperation="source-over";g.strokeStyle="#d8a84e";g.lineWidth=7;g.beginPath();g.arc(HOLE.x,HOLE.y,HOLE.r*state.open+3,0,tau);g.stroke();
      }
    }
    if(grey&&spread===3){ g.globalCompositeOperation="source-atop";g.fillStyle=`rgba(86,92,108,${grey*0.3})`;g.fillRect(0,0,1024,704);g.globalCompositeOperation="source-over"; }
  };
}
function scatter2(g,x,y,w,h){ g.save();g.translate(x,y);scatter(g,300,w,h,["#ffeac4","#98acc4","#ffffff"]);g.restore(); }

function discArt(){
  const c=sheet(256,256), g=c.getContext("2d");
  const sheen=g.createConicGradient(0.6,128,128);
  ["#dfe8f2","#9fd0ff","#e6c2ff","#fff1b8","#b7f0d0","#dfe8f2","#aeb9c9","#dfe8f2"].forEach((v,i,a)=>sheen.addColorStop(i/(a.length-1),v));
  g.fillStyle=sheen;g.beginPath();g.arc(128,128,126,0,tau);g.fill();
  g.fillStyle="#1d2c55";g.font="bold 24px Georgia";g.textAlign="center";g.fillText("CD-ROM",128,62);
  g.globalCompositeOperation="destination-out";g.beginPath();g.arc(128,128,24,0,tau);g.fill();
  g.globalCompositeOperation="source-over";g.strokeStyle="#8d97a8";g.lineWidth=6;g.beginPath();g.arc(128,128,31,0,tau);g.stroke();
  return c;
}
function glow(inner,outer){
  const c=sheet(128,128), g=c.getContext("2d"), f=g.createRadialGradient(64,64,0,64,64,64);
  f.addColorStop(0,"#ffffff");f.addColorStop(0.28,inner);f.addColorStop(1,outer);g.fillStyle=f;g.fillRect(0,0,128,128);
  return c;
}
function boltArt(){
  const c=sheet(128,256), g=c.getContext("2d");
  const line=(points,w)=>{g.lineWidth=w;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()};
  g.strokeStyle="#eaf4ff";g.shadowColor="#7fb4ff";g.shadowBlur=14;g.lineJoin="round";
  line([[70,0],[52,52],[74,84],[48,136],[66,150],[40,250]],5); line([[52,52],[24,94],[30,122]],2); line([[66,150],[98,188],[90,226]],2);
  return c;
}

// Coordinates inside the album are paper pixels, origin at the centre, positive y up.
export function makeAlbum(T, scene){
  const group=new T.Group(); group.visible=false; scene.add(group);
  const paint=painter();
  const page=sheet(1024,704), pen=page.getContext("2d");
  const map=new T.CanvasTexture(page); map.colorSpace=T.SRGBColorSpace;
  const items=[];
  const texture=(canvas)=>{const x=new T.CanvasTexture(canvas);x.colorSpace=T.SRGBColorSpace;return x};
  function mesh(parent,geometry,color,order,x=0,y=0,z=0){
    const material=new T.MeshBasicMaterial({color,transparent:true,depthWrite:false,side:T.DoubleSide});
    const object=new T.Mesh(geometry,material);
    object.position.set(x,y,z); object.renderOrder=order;
    parent.add(object); items.push(object); return object;
  }
  const spread=mesh(group,new T.PlaneGeometry(1024,704),0xffffff,900);
  spread.material.map=map;
  const hinge=new T.Group(); group.add(hinge);
  const leaf=mesh(hinge,new T.PlaneGeometry(492,664),0xf2e0bb,903,246,0,0);
  const cd=mesh(group,new T.PlaneGeometry(270,270),0xffffff,899);
  cd.material.map=texture(discArt());
  const crane=new T.Group(); group.add(crane);
  for(const [color,...p] of [
    [0xbe782c,-112,5,0,-23,29,17],[0xe6a942,-65,84,-13,-22,29,17],
    [0xffdb74,-13,-22,86,62,29,17],[0xc2822f,12,-12,42,47,62,48],
    [0xffdf85,42,47,62,48,77,31]]){
    const tri=new T.Shape(); tri.moveTo(p[0],p[1]); tri.lineTo(p[2],p[3]); tri.lineTo(p[4],p[5]); tri.closePath();
    mesh(crane,new T.ShapeGeometry(tri),color,910+crane.children.length);
  }
  const light=new T.PointLight(0xaddaff,0,14); light.position.set(1.6,2,-1); scene.add(light);
  // in the sky beyond the window: the storm cell, its bolt and the sunrise
  function sprite(canvas,w,h,x,y,z){
    const s=new T.Sprite(new T.SpriteMaterial({map:texture(canvas),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
    s.position.set(x,y,z); s.scale.set(w,h,1); s.visible=false; scene.add(s); return s;
  }
  const storm=sprite(glow("#a0caffaa","#557aff00"),2.6,1.1,3.2,1.25,-9.9);
  const bolt=sprite(boltArt(),0.85,1.7,3.15,1.75,-9.8);
  const sun=sprite(glow("#ffd48acc","#ff8a3a00"),5,5,7.9,1,-39);
  let drawn="";
  return (cam,state,reduced,lang=0)=>{
    group.visible=!!state&&state.lift>0.001;
    storm.visible=!!state?.storm; storm.material.opacity=state?.storm??0;
    bolt.visible=!!state?.bolt; bolt.material.opacity=state?.bolt??0;
    sun.visible=!!state?.sunrise;
    if(sun.visible){ const tall=cam.aspect<1; sun.position.x=tall?7.9:15.4; sun.position.y=(tall?1.2:0.3)+state.sunrise*2.4; sun.material.opacity=Math.min(1,state.sunrise*2.5); sun.scale.setScalar(4+state.sunrise*3.5); }
    light.intensity=state?(state.storm??0)*7:0;
    if(!group.visible) return;
    const key=[lang,state.spread,state.stickers.toFixed(2),state.grey.toFixed(2),state.open.toFixed(2)].join();
    if(key!==drawn){ drawn=key; pen.clearRect(0,0,1024,704); paint(pen,state,lang); map.needsUpdate=true; }
    const {lift}=state, shot=state.window??0;
    const distance=0.32, height=2*distance*Math.tan(cam.fov*Math.PI/360), width=height*cam.aspect;
    const tall=cam.aspect<1;
    const size=tall?Math.min(width*0.92,height*0.52):Math.min(width*0.44,height*0.8);
    // a memory floats above her; at the window it moves down to the edge of the world
    const resting=state.bird!==undefined, memory=!resting&&shot<0.5;
    // on a wide screen the rim of the world drops away to the sides, so it sits off centre
    let x=tall||resting?0:memory?width*0.24:width*0.17;
    let y=resting?0:memory?height*(tall?0.23:0.07):height*0.065+size*(HOLE.y-352)/1024;
    if(!reduced) y-=height*0.25*(1-lift);
    group.scale.setScalar(size/1024);
    group.quaternion.copy(cam.quaternion);
    group.position.set(x,y,-distance).applyQuaternion(cam.quaternion).add(cam.position);
    if(!reduced) group.rotateZ(-0.08*(1-lift));
    for(const item of items) item.material.opacity=lift;
    hinge.visible=state.turn>0;
    hinge.rotation.y=-Math.PI*smooth(state.turn);
    leaf.material.color.setScalar(1).multiply(new T.Color(0xf2e0bb)).multiplyScalar(1-0.25*Math.sin(Math.PI*clamp(state.turn)));
    cd.visible=state.disc>0;
    cd.position.set(300,190+300*state.disc,-2); cd.rotation.z=state.disc*2.2;
    crane.visible=state.bird!==undefined;
    if(crane.visible){
      crane.position.set(HOLE.x-512+32,-278+90*state.bird,14); // into the empty place
      crane.rotation.z=0.36*state.bird; crane.scale.setScalar(1.3);
    }
  };
}
