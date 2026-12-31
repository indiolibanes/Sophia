// What the cabin window shows on the way up. One shader, drawn from the viewing
// direction, so it behaves like something very far away: the cloud deck, the sky
// darkening layer by layer, the horizon bending, and the ground sliding past as the
// ship turns its climb into horizontal flight. Colours are written in sRGB.
export function buildAscentSky(T) {
  const uniforms = { alt: { value: 0 }, travel: { value: 0 }, climb: { value: 0 }, time: { value: 0 }, roll: { value: 0 } };
  const sky = new T.Mesh(new T.SphereGeometry(30, 48, 32), new T.ShaderMaterial({
    uniforms, side: T.BackSide, depthWrite: false,
    vertexShader: "varying vec3 w; void main(){ w=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }",
    fragmentShader: `uniform float alt; uniform float travel; uniform float climb; uniform float time; uniform float roll; varying vec3 w;
float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float a=.5, s=0.; for(int i=0;i<5;i++){ s+=a*noise(p); p=p*2.03+vec2(1.7,9.2); a*=.5; } return s; }
void main(){
  vec3 d=normalize(w-cameraPosition);
  vec2 a=vec2(atan(d.x,-d.z)-.12, asin(d.y));
  a=mat2(cos(roll),-sin(roll),sin(roll),cos(roll))*a;
  float high=smoothstep(9.,45.,alt), space=smoothstep(30.,110.,alt);
  float curve=mix(.006,.17,smoothstep(10.,400.,alt));
  float hor=mix(-.015,.075,smoothstep(3.,45.,alt))-curve*a.x*a.x;
  float e=a.y-hor;
  vec3 haze=mix(vec3(.80,.72,.80), vec3(.36,.62,.98), high);
  vec3 col;
  if(e>0.){
    vec3 dusk=mix(vec3(.78,.68,.76), vec3(.40,.32,.50), smoothstep(0.,.075,e));
    dusk=mix(dusk, vec3(.09,.13,.29), smoothstep(.055,.24,e));
    vec3 upper=mix(vec3(.26,.50,.92), vec3(.03,.07,.20), smoothstep(0.,.075,e));
    upper=mix(upper, vec3(.006,.008,.022), smoothstep(.05,.17,e));
    col=mix(dusk,upper,high);
    col=mix(col, col*vec3(.35,.4,.55), space*smoothstep(.01,.08,e));
    col+=vec3(.22,.46,1.)*exp(-e*mix(55.,120.,space))*space*.75;
    vec2 cell=floor(a*260.), inside=fract(a*260.)-.5;
    float star=step(.986,hash(cell))*smoothstep(.42,.1,length(inside));
    col+=vec3(.9,.93,1.)*star*smoothstep(28.,100.,alt)*smoothstep(.015,.06,e)*(.5+.5*hash(cell+7.));
    // the thermosphere: aurora curtains hanging above the limb
    float au=smoothstep(95.,190.,alt)*(1.-smoothstep(520.,1100.,alt));
    float y=e-.055-.022*sin(a.x*6.+time*.45)-.012*sin(a.x*17.-time*.3);
    float rays=.6+.4*sin(a.x*130.+sin(a.x*23.+time*.8)*4.);
    col+=mix(vec3(.10,.95,.52), vec3(.55,.28,.92), smoothstep(0.,.09,y))*smoothstep(-.012,.012,y)*exp(-max(y,0.)*24.)*rays*au*.75;
    // the mesosphere: meteors burning up
    float me=smoothstep(48.,56.,alt)*(1.-smoothstep(84.,95.,alt));
    for(int i=0;i<3;i++){ float k=float(i), p=fract(time*.55+k*.37);
      vec2 head=vec2(-.28+k*.3+p*.16, .25-k*.035-p*.13), q=a-head, along=normalize(vec2(-.16,.13));
      float s=clamp(dot(q,along),0.,.09), far=length(q-along*s);
      col+=vec3(1.,.93,.78)*smoothstep(.0026,0.,far)*(1.-s/.09)*me*step(p,.7); }
    // still inside the weather: cloud going down and past the hull
    float near=1.-smoothstep(6.5,13.,alt);
    float puff=smoothstep(.54,.82,fbm(vec2(a.x*4.+travel*5., a.y*8.+climb*7.)));
    col=mix(col, vec3(.90,.84,.90), puff*near*.85);
  } else {
    float below=max(-e,.0015), far=mix(.05,.16,smoothstep(0.,120.,alt))/below;
    float bend=1.+curve*6.*a.x*a.x;
    vec2 g=vec2(a.x*(far+.35)*bend+travel, min(far,9.)+far*.04);
    float detail=exp(-far*.42);
    float shore=fbm(g*2.1+3.);
    float land=smoothstep(.49,.55,shore);
    vec3 earth=mix(vec3(.035,.105,.215), mix(vec3(.10,.19,.13), vec3(.27,.23,.17), fbm(g*7.)), land);
    float deck=fbm(vec2(g.x*2.4, g.y*4.2)+vec2(9.,2.)+fbm(g*1.3)*1.6);
    float cover=mix(.34,.50,smoothstep(8.,40.,alt));
    float cloud=smoothstep(cover,cover+.27,deck);
    vec3 top=mix(vec3(.66,.67,.77), vec3(.90,.92,.97), smoothstep(cover+.1,cover+.32,deck));
    col=mix(earth, top, mix(.45,cloud,detail));
    col*=mix(1.,.82,space);
    col=mix(col, haze, exp(-below*mix(20.,95.,high))*.92);
  }
  // sunrise catching the edge of the world near the top of the climb
  float dawn=smoothstep(140.,500.,alt);
  col+=vec3(1.,.66,.34)*exp(-abs(e)*70.)*exp(-pow((a.x-.34)*4.,2.))*dawn;
  gl_FragColor=vec4(col,1.);
}`,
  }));
  sky.frustumCulled = false;
  sky.renderOrder = -1;
  return { sky, uniforms };
}
