/** Two-state rendering for the Sophia Sentinel P4.6 Web asset. */
const formAmount = (x) => Math.max(0, Math.min(1, x));
const backgroundPass = /* glsl */`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy,0.,1.);
}
`;

const blurFragment = /* glsl */`
uniform sampler2D uSource;
uniform vec2 uOffset;
varying vec2 vUv;
void main() {
  float mask=texture2D(uSource,vUv).r*.227027;
  mask+=.316216*(texture2D(uSource,vUv+uOffset*1.384615).r+
                 texture2D(uSource,vUv-uOffset*1.384615).r);
  mask+=.070270*(texture2D(uSource,vUv+uOffset*3.230769).r+
                 texture2D(uSource,vUv-uOffset*3.230769).r);
  gl_FragColor=vec4(mask,mask,mask,1.);
}
`;
const auraFragment = /* glsl */`
uniform sampler2D uSilhouette;
uniform sampler2D uSoft;
uniform float uTime;
uniform float uPower;
uniform vec2 uStep;
uniform float uScale;
varying vec2 vUv;

float silhouette(vec2 uv) { return texture2D(uSilhouette,uv).r; }
float soft(vec2 uv) { return texture2D(uSoft,uv).r; }
float hash(float x) { return fract(sin(x*42.121)*43758.5453); }
float irregular(float x) {
  float i=floor(x), f=fract(x);
  return mix(hash(i),hash(i+1.),f*f*(3.-2.*f));
}
void main() {
  vec2 uv=vUv;
  if (silhouette(uv)>.025) discard;

  vec2 gap=uStep*.95;
  float adjacent=max(max(silhouette(uv+vec2(gap.x,0.)),silhouette(uv-vec2(gap.x,0.))),
                     max(silhouette(uv+vec2(0.,gap.y)),silhouette(uv-vec2(0.,gap.y))));
  float exclusion=1.-smoothstep(.015,.72,adjacent);
  float domain=uv.x*47.0+.60*sin(uv.y*15.-uTime*2.3);
  float teeth=.27*irregular(domain*2.3+1.0)+.73*irregular(domain);
  float crests=pow(teeth,1.95);
  float flow=.78+.22*sin(uv.y*47.-uTime*4.0+domain*1.2);
  float rise=(5.0+54.*crests)*(.73+.27*flow)*uScale;
  float jitter=sin(uv.y*28.-uTime*3.5+domain)*1.8;
  float fixedGlow=soft(uv);
  float glow1=soft(uv+uStep*vec2(jitter*.7,-rise*.32));
  float glow2=soft(uv+uStep*vec2(jitter,-rise*.58));
  float glow3=soft(uv+uStep*vec2(jitter*1.52,-rise*.86));
  float base=smoothstep(.014,.40,fixedGlow);
  float swept=smoothstep(.032,.51,glow1*.43+glow2*.38+glow3*.19);
  float threads=pow(.5+.5*sin(domain*4.9+uv.y*31.-uTime*4.5),3.5);
  float alpha=max(base*.53,swept*(.30+.38*threads))*flow;
  alpha *= exclusion*uPower;
  if(alpha < .008) discard;
  vec3 amber=vec3(1.0,.35,.06);
  vec3 gold=vec3(1.0,.70,.23);
  vec3 ivory=vec3(1.0,.95,.76);
  vec3 color=mix(amber,gold,clamp(base*.43+swept*.43+flow*.12,0.,1.));
  color=mix(color,ivory,clamp(.64*threads*swept+base*.18,0.,.87));
  gl_FragColor=vec4(color,min(alpha,.71));
  #include <colorspace_fragment>
}
`;

const tongueVertex = /* glsl */`
attribute vec2 aFlow;
attribute float aPhase;
varying vec2 vFlow;
varying float vPhase;
void main() {
  vFlow=aFlow;
  vPhase=aPhase;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
}
`;
const tongueFragment = /* glsl */`
uniform float uTime;
uniform float uPower;
varying vec2 vFlow;
varying float vPhase;
void main() {
  float s=vFlow.x, x=vFlow.y;
  float center=.16*sin(s*9.-uTime*3.2+vPhase)+.08*sin(s*16.-uTime*3.6);
  float edge=abs(x-center);
  float profile=1.-smoothstep(.28,1.,edge);
  float stream=exp(-5.*abs(x-center-.19*sin(s*11.-uTime*2.7)));
  float phase=sin(s*17.0-uTime*4.0+vPhase*1.66);
  float fade=smoothstep(0.,.16,s)*(1.-smoothstep(.64,1.,s));
  float t=clamp(stream*.66+.24+phase*.11,0.,1.);
  vec3 color=mix(vec3(.76,.10,.018),vec3(1.,.55,.14),smoothstep(.10,.72,t));
  color=mix(color,vec3(1.,.91,.66),smoothstep(.63,.98,t));
  float alpha=fade*profile*(.47+.39*stream)*uPower;
  gl_FragColor=vec4(color,alpha);
  #include <colorspace_fragment>
}
`;

function bodyShader(material, uniforms) {
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = `
      attribute float _vfx_tail;
      varying vec3 vBind;
      varying float vTail;
    ` + shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      vBind=position;
      vTail=_vfx_tail;
    `);
    shader.fragmentShader = `
      uniform float uTime;
      uniform float uPower;
      varying vec3 vBind;
      varying float vTail;
    ` + shader.fragmentShader.replace('#include <emissivemap_fragment>', `
      #include <emissivemap_fragment>
      vec3 p=vBind;
      float domain=smoothstep(.032,.135,-p.z)*smoothstep(.202,.348,p.y);
      domain=max(domain,smoothstep(.075,.35,vTail));
      float transform=domain*uPower;
      vec3 albedo=diffuseColor.rgb;
      float blue=smoothstep(.008,.18,albedo.b-albedo.r);
      float shade=clamp(pow(dot(albedo,vec3(.24,.61,.15)),.55),0.,1.);
      float hotBands=.5+.5*sin(p.x*34.-p.z*17.+sin(p.y*18.-p.z*12.-uTime*2.8)*1.45+
         .38*sin(p.x*68.+p.z*11.-uTime*3.7));
      float filament=pow(hotBands,4.);
      float path=.59+.41*sin(p.y*37.+p.z*14.-uTime*4.1+sin(p.x*15.));
      float heat=clamp(shade*1.20+filament*.29,0.,1.);
      vec3 c=mix(vec3(.18,.027,.003),vec3(1.,.30,.018),heat);
      c=mix(c,vec3(1.,.73,.235),smoothstep(.65,1.,heat));
      // The bright cyan fur keeps its painted folds, reinterpreted as gold.
      float hotFur=mix(.89,1.,blue);
      float star=smoothstep(.075,.75,totalEmissiveRadiance.r) *
          smoothstep(.02,.25,totalEmissiveRadiance.r-totalEmissiveRadiance.b);
      diffuseColor.rgb=mix(albedo,c,transform*hotFur*(1.-star*.95));
      vec3 oldLight=totalEmissiveRadiance;
      float lum=dot(oldLight,vec3(.25,.56,.19));
      vec3 warmLight=vec3(1.,.51+.16*shade,.14+.14*shade)*lum*1.07;
      totalEmissiveRadiance=mix(oldLight,warmLight,transform*(1.-star*.98));
      totalEmissiveRadiance+=transform*(1.-star*.97)*
          (vec3(.038,.007,.001)+filament*(.12+.30*path)*vec3(.98,.31,.045));
    `);
  };
  material.customProgramCacheKey = () => 'Sophia46_GoldTail_4';
}

function irisShader(material, uniforms, left) {
  const iris = left ? 'vec4(.448,.467,.190,.197)' : 'vec4(.417,.497,.163,.188)';
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms);
    shader.fragmentShader = `
      uniform float uTime;
      uniform float uPower;
    ` + shader.fragmentShader.replace('#include <emissivemap_fragment>', `
      #include <emissivemap_fragment>
      #ifdef USE_MAP
      vec4 iris=${iris};
      vec2 q=(vMapUv-iris.xy)/iris.zw;
      vec3 source=diffuseColor.rgb;
      float pigment=smoothstep(.022,.14,source.r-source.g)*smoothstep(.012,.07,source.g-source.b);
      float radial=length(q);
      float transition=smoothstep(.57,.91,radial+.10*q.y);
      vec3 cobalt=mix(vec3(.005,.065,.62),vec3(.022,.50,1.),1.-smoothstep(.09,.71,radial));
      vec3 rim=mix(vec3(.12,.010,.37),vec3(.85,.007,.014),smoothstep(.68,.94,radial));
      vec3 gamma=mix(cobalt,rim,transition);
      float grain=.67+.33*clamp(pow(source.r,.7),0.,1.);
      diffuseColor.rgb=mix(source,gamma*grain,pigment*uPower);
      totalEmissiveRadiance=mix(totalEmissiveRadiance,
         gamma*grain*(.64+.12*sin(uTime*5.+radial*9.)),
         pigment*uPower);
      #endif
    `);
  };
  material.customProgramCacheKey = () => 'Sophia46_GammaIris_4_' + left;
}

function createSilhouetteAura(THREE, root, uniforms) {
  const maskLayer = 26;
  const meshes = [];
  root.traverse(o => {
    if (o.isMesh && o.material?.userData?.role !== 'aura') {
      meshes.push({object:o, wasEnabled:o.layers.isEnabled(maskLayer)});
      o.layers.enable(maskLayer);
    }
  });
  const maskMaterial = new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide,toneMapped:false});
  const target = new THREE.WebGLRenderTarget(1,1,{magFilter:THREE.LinearFilter,minFilter:THREE.LinearFilter,generateMipmaps:false,stencilBuffer:false});
  const work=target.clone();
  const blurred=target.clone();
  const scene2D = new THREE.Scene();
  const passCamera = new THREE.Camera();
  const geometry = new THREE.PlaneGeometry(2,2);
  const auraUniforms = {
    ...uniforms,
    uSilhouette:{value:target.texture},
    uSoft:{value:blurred.texture},
    uStep:{value:new THREE.Vector2()},
    uScale:{value:1}
  };
  const auraMaterial=new THREE.ShaderMaterial({
    uniforms:auraUniforms,
    vertexShader:backgroundPass,
    fragmentShader:auraFragment,
    transparent:true,
    depthTest:false,
    depthWrite:false,
    toneMapped:false
  });
  const overlay = new THREE.Mesh(geometry,auraMaterial);
  overlay.frustumCulled=false;
  scene2D.add(overlay);
  const blurScene=new THREE.Scene();
  const blurUniforms={uSource:{value:target.texture},uOffset:{value:new THREE.Vector2()}};
  const blur=new THREE.ShaderMaterial({
    uniforms:blurUniforms,vertexShader:backgroundPass,fragmentShader:blurFragment,
    depthTest:false,depthWrite:false,toneMapped:false
  });
  const blurQuad=new THREE.Mesh(geometry,blur);
  blurQuad.frustumCulled=false;
  blurScene.add(blurQuad);
  const size=new THREE.Vector2();
  const clear=new THREE.Color();

  function render(renderer,scene,camera) {
    const back=renderer.getRenderTarget();
    const autoClear=renderer.autoClear;
    renderer.getDrawingBufferSize(size);
    const ratio=Math.min(1,720/Math.max(size.x,size.y));
    const width=Math.max(1,Math.round(size.x*ratio));
    const height=Math.max(1,Math.round(size.y*ratio));
    target.setSize(width,height);
    work.setSize(width,height);
    blurred.setSize(width,height);
    auraUniforms.uStep.value.set(1/width,1/height);
    auraUniforms.uScale.value=Math.max(.58, Math.min(width,height)/490);
    const color=renderer.getClearColor(clear);
    const alpha=renderer.getClearAlpha();
    const background=scene.background;
    const material=scene.overrideMaterial;
    const layers=camera.layers.mask;
    try {
      camera.layers.set(maskLayer);
      scene.overrideMaterial=maskMaterial;
      scene.background=null;
      renderer.setClearColor(0x000000,1);
      renderer.setRenderTarget(target);
      renderer.autoClear=true;
      renderer.render(scene,camera);
      blurUniforms.uSource.value=target.texture;
      blurUniforms.uOffset.value.set(2.15*auraUniforms.uScale.value/width,0);
      renderer.setRenderTarget(work);
      renderer.render(blurScene,passCamera);
      blurUniforms.uSource.value=work.texture;
      blurUniforms.uOffset.value.set(0,2.55*auraUniforms.uScale.value/height);
      renderer.setRenderTarget(blurred);
      renderer.render(blurScene,passCamera);
    } finally {
      scene.overrideMaterial=material;
      scene.background=background;
      camera.layers.mask=layers;
      renderer.setClearColor(color,alpha);
      renderer.setRenderTarget(back);
      renderer.autoClear=autoClear;
    }
    // Render over the background but mask out every projected model pixel.
    // The layer uses the same live camera and clip as the beauty pass.
    try {
      renderer.autoClear=false;
      renderer.render(scene2D,passCamera);
    } finally {
      renderer.autoClear=autoClear;
    }
  }

  return {
    render, target,
    dispose() {
      for (const {object,wasEnabled} of meshes) if(!wasEnabled) object.layers.disable(maskLayer);
      geometry.dispose();
      auraMaterial.dispose();
      blur.dispose();
      work.dispose();
      blurred.dispose();
      maskMaterial.dispose();
      target.dispose();
    }
  };
}

function createTailTongues(THREE, root, body, anchors, uniform) {
  const positions=body.geometry.attributes.position;
  const crestPositions=[
    [[-.26,.71,-.21],[-.28,.66,-.28],[-.21,.61,-.27],[-.22,.57,-.37]],
    [[.32,.69,-.29],[.31,.64,-.35],[.23,.59,-.40],[.18,.53,-.43]]
  ];
  const crests=crestPositions.map(side=>side.map(([x,y,z])=>{
    let best=Infinity,index=0;
    for(let i=0;i<positions.count;i++){
      const distance=(positions.getX(i)-x)**2+(positions.getY(i)-y)**2+(positions.getZ(i)-z)**2;
      if(distance<best){best=distance;index=i;}
    }
    return index;
  }));
  const segments=16, columns=5, stride=(segments+1)*columns;
  const coords=new Float32Array(8*stride*3);
  const curve=new Float32Array(8*stride*2);
  const phase=new Float32Array(8*stride);
  const indices=[];
  for(let ribbon=0;ribbon<8;ribbon++){
    for(let k=0;k<=segments;k++){
      for(let j=0;j<columns;j++){
        const id=ribbon*stride+k*columns+j;
        curve.set([k/segments,2*j/(columns-1)-1],id*2);
        phase[id]=ribbon*2.41;
        if(k<segments&&j<columns-1) indices.push(id,id+1,id+columns,id+1,id+columns+1,id+columns);
      }
    }
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.BufferAttribute(coords,3).setUsage(THREE.DynamicDrawUsage));
  geometry.setAttribute('aFlow',new THREE.BufferAttribute(curve,2));
  geometry.setAttribute('aPhase',new THREE.BufferAttribute(phase,1));
  geometry.setIndex(indices);
  const material=new THREE.ShaderMaterial({
    uniforms:uniform, vertexShader:tongueVertex, fragmentShader:tongueFragment,
    transparent:true, depthWrite:false, side:THREE.DoubleSide, forceSinglePass:true, toneMapped:false
  });
  const object=new THREE.Mesh(geometry,material);
  object.name='Sophia_Tail_Surface_Flames';
  object.frustumCulled=false;
  const vec=()=>new THREE.Vector3();
  const samples=crests.map(side=>side.map(vec));
  const up=new THREE.Vector3(0,1,0), xAxis=vec(), forward=vec(), bend=vec(), side=vec(), cross=vec(), center=vec(), point=vec();

  function update(time,energy) {
    object.visible=energy>.007;
    if(!object.visible)return;
    forward.set(0,0,1).transformDirection(root.matrixWorld);
    xAxis.set(1,0,0).transformDirection(root.matrixWorld);
    crests.forEach((ids,lobe)=>ids.forEach((id,i)=>anchors.position(id,samples[lobe][i])));
    samples.forEach((crest,lobe)=>crest.forEach((base,rank)=>{
      const r=lobe*4+rank, seed=r*2.41;
      side.copy(xAxis).multiplyScalar(lobe===0?-1:1);
      bend.copy(crest[Math.max(0,rank-1)]).sub(crest[Math.min(3,rank+1)]).normalize()
        .multiplyScalar(.55).addScaledVector(up,.48).addScaledVector(side,.22).normalize();
      cross.crossVectors(bend,forward).normalize();
      if(cross.lengthSq()<.01)cross.copy(xAxis);
      const length=[.100,.132,.101,.079][rank]*(.72+energy*.28);
      const width=[.018,.026,.021,.016][rank];
      for(let k=0;k<=segments;k++){
        const s=k/segments;
        const wave=Math.sin(s*8.3-time*3.1+seed)*.13+Math.sin(s*15.9-time*4.4+seed)*.045;
        center.copy(base).addScaledVector(bend,length*s)
          .addScaledVector(side,length*s*s*(.16+wave)).addScaledVector(up,length*s*s*.19);
        const taper=width*Math.pow(1-s,.68)*(.71+.29*Math.sin(Math.PI*s));
        for(let j=0;j<columns;j++){
          const x=j*2/(columns-1)-1,id=r*stride+k*columns+j;
          point.copy(center).addScaledVector(cross,x*taper).addScaledVector(forward,(1-x*x)*taper*.42);
          coords.set([point.x,point.y,point.z],id*3);
        }
      }
    }));
    geometry.attributes.position.needsUpdate=true;
  }
  return {object,update,dispose(){geometry.dispose();material.dispose();object.removeFromParent();}};
}

export function createSophiaTransformVFX(THREE, root, {controller}) {
  const anchors=controller.getVFXAnchors(), body=anchors.body;
  if(!body)throw new Error('The effect requires the Sophia Sentinel P4.6 body mesh.');
  const uniforms={uTime:{value:0},uPower:{value:0}};
  const accentUniforms={uTime:uniforms.uTime,uPower:{value:0}};
  const originals=[];
  const hidden=[];
  root.traverse(o=>{
    if(!o.isMesh)return;
    const source=o.material;
    const role=source?.userData?.role;
    if(role==='aura') {hidden.push({object:o,visible:o.visible});return;}
    if(o!==body&&role!=='eyes')return;
    const mat=source.clone();
    if(o===body)bodyShader(mat,uniforms);
    else irisShader(mat,uniforms,source.name.includes('EyeL'));
    originals.push({mesh:o,source,shader:mat,emission:source.userData.neutralEmission});
    o.material=mat;
  });
  const aura=createSilhouetteAura(THREE,root,accentUniforms);
  const tail=createTailTongues(THREE,root,body,anchors,uniforms);
  let time=0;

  return {
    object:tail.object,
    silhouetteTarget:aura.target,
    update(dt) {
      time+=Math.max(0,dt);
      const power=formAmount(controller.getEnergy().tail);
      uniforms.uTime.value=time;
      uniforms.uPower.value=power;
      accentUniforms.uPower.value=power*power*(3-2*power);
      for(const {object} of hidden)object.visible=false;
      for(const {shader,emission} of originals) {
        if(typeof emission==='number')shader.emissiveIntensity=emission;
      }
      root.updateMatrixWorld(true);
      tail.update(time,power);
    },
    render(renderer,scene,camera) {
      renderer.render(scene,camera);
      if(accentUniforms.uPower.value>.009)aura.render(renderer,scene,camera);
    },
    dispose() {
      for(const {mesh,source,shader} of originals){mesh.material=source;shader.dispose();}
      for(const {object,visible} of hidden)object.visible=visible;
      aura.dispose();
      tail.dispose();
    }
  };
}
