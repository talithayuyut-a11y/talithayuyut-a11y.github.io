// Native animal pass. Work in bind space, before LOD generation. Keep the saddle,
// bone origins, collision hulls and the original painted UV islands intact.
import * as T from './three.module.min.js';
const {abs,exp,sin,cos,PI}=Math;
const V=(...a)=>new T.Vector3(...a);
const bell=(v,c,w)=>exp(-(((v-c)/w)**2));
const clamp=x=>Math.min(1,Math.max(0,x));
// eye centre (from the painted atlas), radius, outward angle, skin and iris
const eyes={
 nin:[.130,2.125,1.255,.026,.86,0x142332,0x56e6eb],
 ratcha:[.108,1.791,1.166,.029,.62,0x412923,0xfaaa32],
 kotcha:[.113,1.791,1.165,.030,.66,0x433333,0xffbd49],
 hasadi:[.179,2.589,1.442,.023,1.08,0x633834,0xffbb52],
 hong:[.086,3.1996,1.107,.018,1.09,0x85441a,0xffb431],
 kwai:[.108,1.18,1.196,.020,1.40,0x322721,0x754220],
 nakha:[.140,.052,.293,.024,1.12,0x312925,0xff981f]
};
export function sculpt(name,geos,bones){
 if(!Object.hasOwn(eyes,name))return;
 const bird=name==='hong'||name==='hasadi',ox=name==='kwai',horse=name==='nin';
 const names=bones.map(b=>b.n);
 for(const [part,g] of geos){
  const {position:p,skinIndex:J,skinWeight:W}=g.attributes;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i),ax=abs(x);
   let X=x,Y=y,Z=z;
   if(bird){
    // Bake the shoulder transition once. Chest weights at the elbow used
    // to hold strips of the upper wing up in the air when it folded.
    if(part==='foot'&&ax>.36&&y>1.48){
     const side=x>0?'l':'r',wing=names.indexOf('w0_'+side);
     let total=0;
     for(let j=0;j<4;j++){
      const b=J.array[i*4+j];
      if(b===1||b===wing||b===wing+1)total+=W.array[i*4+j];
     }
     if(total>160&&wing>=0){
      const f=clamp((ax-.36)/.38),w=clamp((ax-.91)/.41);
      const ca=Math.round(255*(1-f)),el=Math.round((255-ca)*w);
      J.setXYZW(i,1,wing,names.indexOf('w1_'+side),0);
      W.array.set([ca,255-ca-el,el,0],4*i);
     }
    }
    X*=1+.13*bell(y,1.42,.26)*bell(z,.25,.54)*bell(ax,.24,.28);
    Y-=.048*bell(y,1.16,.19)*bell(z,.34,.47);
    if(name==='hasadi'&&names[J.getX(i)].startsWith('ear')){
     const t=clamp((ax-.22)/.36);Z+=.06*sin(t*PI)-.07*t*t;Y-=.065*t*t;
    }
    if(name==='hong'&&part==='foot'&&z>1.2&&y>3.11)
      Y-=.025*clamp((z-1.31)/.17)**2;
   }else if(name==='nakha'){
    X*=1+.10*bell(z,.18,.09)*bell(y,.015,.10);
    Y+=.032*bell(y,.43,.16)*bell(z,.04,.24);
   }else{
    const shoulder=bell(z,.44,.29)*bell(y,ox?.92:horse?1.16:1.03,.29);
    const hip=bell(z,-.57,.32)*bell(y,ox?.97:horse?1.22:1.08,.30);
    const waist=bell(z,-.15,.30)*bell(y,ox?.76:horse?1.06:.96,.24);
    X*=1+(ox?.14:horse?.13:.18)*shoulder+.12*hip-(ox?.01:.064)*waist;
    Y+=.04*hip-.03*shoulder+.025*waist;
    if(ox){
     X*=1+.24*bell(z,1.405,.12)*bell(y,.95,.105);
     Y+=.075*bell(z,.43,.27)*bell(y,1.33,.15);
     Z+=.036*bell(y,.94,.09)*bell(z,1.43,.08);
     if(names[J.getX(i)].startsWith('horn'))Y+=.08*clamp((ax-.28)/.29)**2;
    }else if(horse){
     X*=1+.17*bell(z,1.49,.14)*bell(y,1.91,.15);
     Y+=.04*bell(z,.83,.21)*bell(y,2.37,.29);
    }else{
     X*=1+.16*bell(z,1.05,.14)*bell(y,1.60,.115);
     if(name==='ratcha')X*=1+.12*bell(z,1.31,.08)*bell(y,1.65,.08);
    }
   }
   p.setXYZ(i,X,Y,Z);
  }
  p.needsUpdate=true;
  // Preserve baked split normals and the original tangent handedness.
  g.computeBoundingBox();
 }
}

// One material variant for the whole family. No extra texture downloads.
// Region tests in rest space keep fibres and lids anchored during skinning.
// Eye aim and drag share one small per-actor uniform. Keep the pupil
// motion inside the sclera so the eyelids stay attached to the socket.
function flow(m,a){
 if(!m)return;
 const old=m.onBeforeCompile,key=m.customProgramCacheKey(),bird=!!a.meta.bird;
 m.customProgramCacheKey=()=>key+(bird?'-plume2':'-mane2');
 m.onBeforeCompile=function(s,r){
  old.call(this,s,r);s.uniforms.faMotion=a.faMotion;
  s.vertexShader='uniform vec4 faMotion;\n'+s.vertexShader;
  const flex=bird?`
    float feather=clamp((abs(position.x)-1.45)*.48,0.,1.);
    float stream=smoothstep(1.22,2.65,-position.z);
    transformed.y+=(feather*.035+stream*.058)*faMotion.x*sin(faMotion.w*12.-abs(position.x)*3.+position.z*1.6);
    transformed.x-=stream*faMotion.y*.125;
  `:`
    float tips=uv.y*uv.y;
    float falloff=tips*faMotion.x;
    transformed.z-=.064*falloff;
    transformed.x+=tips*(faMotion.y*.048+falloff*.018*sin(faMotion.w*11.+position.z*6.));
    transformed.y+=falloff*.021*cos(faMotion.w*13.+position.x*9.);
  `;
  s.vertexShader=s.vertexShader.replace('#include <project_vertex>',flex+'\n#include <project_vertex>');
 };
}
function finish(m,a,e){
 const prior=m.onBeforeCompile,key=m.customProgramCacheKey();
 m.customProgramCacheKey=()=>key+'-fauna2';
 m.onBeforeCompile=function(s,r){
  prior.call(this,s,r);
  const [x,y,z,rad,angle,skin,iris]=e;
  Object.assign(s.uniforms,{
   faMotion:a.faMotion,faEye:{value:new T.Vector4(x,y,z,rad)},faIris:{value:new T.Color(iris)},
   faSkin:{value:new T.Color(skin)},faType:{value:new T.Vector4(
    ['kwai','nin','ratcha','kotcha','hong','hasadi','nakha'].indexOf(a.name),
    sin(angle),cos(angle),Math.random()*5)}
  });
  s.fragmentShader='uniform vec4 faEye,faType,faMotion; uniform vec3 faIris,faSkin;\n'+s.fragmentShader;
  s.fragmentShader=s.fragmentShader.replace('float dl_=',`
   {
    float kind=faType.x;
    vec3 pos=vec3(abs(vRp.x),vRp.yz);
    float nearK=1.-smoothstep(5.,15.,fdv_);
    float soft=(1.-smoothstep(.12,.5,metalnessFactor))*nearK;
    float low=1.-smoothstep(.05,.47,hy_);
    float grain=n2_-.5;
    #if CQ>0
      if(nearK>0.)grain=texture2D(uNoise,mu_*vec2(24.,6.)).g-.5;
    #endif
    float fold=clamp(cav_+.25*(.5-n2_),0.,1.);
    if(kind<.5){
      float muzzle=smoothstep(1.33,1.46,pos.z)*(1.-smoothstep(.98,1.08,pos.y));
      float horn=smoothstep(.16,.26,pos.x)*smoothstep(1.22,1.31,pos.y);
      float damp=max(muzzle,low*(.38+.46*n1_));
      diffuseColor.rgb*=vec3(1.18,1.08,.99)*(1.+grain*.32*soft)*(1.-.32*damp);
      roughnessFactor=mix(.79,.31,max(horn*.69,damp));
      e_=0.;rm_*=.45;
    }else if(kind<1.5||kind>5.5){
      float plate=soft*(1.-fold)*smoothstep(.22,.73,hy_);
      diffuseColor.rgb*=1.+plate*vec3(.06,.24,.31);
      roughnessFactor=mix(roughnessFactor,.32,plate*.79);
      totalEmissiveRadiance+=vec3(.018,.078,.085)*plate*pow(1.-nv_,3.);
    }else{
      float hide=(kind>2.5&&kind<3.5||kind>4.5)?smoothstep(1.11,1.36,pos.z):0.;
      float sheen=(1.-hide)*soft*pow(1.-nv_,2.);
      diffuseColor.rgb*=1.+soft*(grain*.27-.23*fold);
      roughnessFactor=mix(roughnessFactor,.78+.09*grain,soft*.52);
      totalEmissiveRadiance+=diffuseColor.rgb*sheen*vec3(.23,.19,.13);
    }
    vec3 de=(pos-faEye.xyz)/faEye.w;
    if(dot(de,de)<3.5 && nearK>.0){
      vec2 uv=vec2(dot(de.xz,vec2(-faType.z,faType.y)),de.y);
      float tm=mod(uTime+faType.w,3.5+.19*kind);
      float blink=smoothstep(.0,.078,tm)*(1.-smoothstep(.085,.21,tm));
      float aperture=.84-.29*uv.x*uv.x-blink*1.68;
      float edge=nearK*(1.-smoothstep(.98,1.16,length(uv*vec2(.88,1.1))));
      float lid=smoothstep(aperture-.08,aperture+.04,uv.y);
      float micro=sin((uTime+faType.w)*1.73);
      uv.x+=sign(vRp.x)*(.18*faMotion.z+.045*micro);
      uv.y+=.04*cos(uTime*1.68+faType.w);
      float iris=1.-smoothstep(.6,.86,length(uv));
      float pupil=1.-smoothstep(.30,.405,length(uv*vec2(kind>5.5||kind==1.?2.35:kind<.5?.77:1.,kind<.5?1.6:1.)));
      float ring=.68+.2*cos(length(uv)*11.)+.11*sin(atan(uv.y,uv.x+.00001)*27.);
      vec3 col=mix(vec3(.012,.007,.006),faIris*ring,iris*(1.-pupil));
      float spec=1.-smoothstep(.055,.155,length(uv-vec2(.22,.29)));
      diffuseColor.rgb=mix(diffuseColor.rgb,mix(col,faSkin,lid),edge);
      roughnessFactor=mix(roughnessFactor,mix(.13,.72,lid),edge);
      e_*=1.-edge;
      totalEmissiveRadiance+=edge*(1.-lid)*(col*(kind<.5?.08:.57)+vec3(1.2)*spec);
    }
   }
   float dl_=`);
 };
}

// Tapered ridges, guards and whiskers share one close-range draw per head.
export function fitFauna(a,world){
 const e=eyes[a.name];if(!e||!a.B.head)return;
 const [x,y,z,r,ang,skin]=e,n=a.name;
 a.faMotion={value:new T.Vector4(0,0,0,0)};
 if(a.meta.bird)flow(a.parts.clo?.material,a);
 else if(n!=='kwai')flow(a.parts.hair?.material,a);
 const mat=a.parts.foot?.material||a.parts.arm?.material;
 if(mat)finish(mat,a,e);
 const p=[],rgb=[],idx=[],tau=PI*2;
 function line(points,radii,color,sides=5){
  const data=points.map(v=>V(...v)),base=p.length/3,c=new T.Color(color);
  let ref=V(0,1,0);
  data.forEach((v,i)=>{
   const t=data[Math.min(i+1,data.length-1)].clone().sub(data[Math.max(i-1,0)]).normalize();
   if(abs(t.dot(ref))>.96)ref=V(1,0,0);
   const u=V().crossVectors(t,ref).normalize(),b=ref=V().crossVectors(u,t).normalize();
   for(let j=0;j<sides;j++){
    const q=tau*j/sides,R=radii[i],P=v.clone().addScaledVector(u,cos(q)*R).addScaledVector(b,sin(q)*R);
    p.push(...P);const shade=.78+.22*sin(q);rgb.push(c.r*shade,c.g*shade,c.b*shade);
    if(i){const a=base+i*sides+j,d=base+i*sides+(j+1)%sides;idx.push(a-sides,a,d,d,d-sides,a-sides)}
   }
  });
 }
 for(const s of [-1,1]){
  const eye=(h,v,d)=>[s*(x+r*(d*sin(ang)-h*cos(ang))),y+v*r,z+r*(d*cos(ang)+h*sin(ang))];
  line([eye(-1.75,.75,-.72),eye(-.93,.87,-.13),eye(-.26,.92,.07),eye(.53,.75,.04),eye(1.38,.18,-.46)],[.001,r*.27,r*.29,r*.23,.001],skin,7);
  line([eye(-1.45,.12,-.5),eye(-.67,-.65,-.02),eye(.21,-.84,.03),eye(.94,-.47,-.18),eye(1.3,-.13,-.64)],[.001,r*.11,r*.14,r*.09,.0004],skin);
  if(n==='ratcha'||n==='kwai'||n==='nin'){
   const lion=n==='ratcha',ox=n==='kwai';
   for(let i=0;i<(lion?12:7);i++){
    const f=i/(lion?11:6),X=lion?.091:ox?.080:.078,Y=(lion?1.64:ox?.945:1.90)+.051*f,Z=(lion?1.315:ox?1.442:1.545)-.065*f+.009*(i%3);
    const l=(lion?.237:ox?.086:.13)*(1-.22*sin(i*4));
    line([[s*X,Y,Z],[s*(X+l*.32),Y+.012,Z+.03],[s*(X+l*.74),Y+.026*f-.014,Z+.027-.05*f],[s*(X+l),Y+.084*f-.055,Z+.012-.10*f]],
     [.0026,.0019,.0011,.00015],lion?0xe5c99e:ox?0xa6957a:0x6cabb2,3);
   }
  }
  if(n==='kotcha'||n==='hasadi'){
   const big=n==='hasadi';
   // Paired temple folds that fan back toward the ear.
   for(let i=0;i<5;i++){
    const f=i*.009;
    line(big?[[s*.18,2.6-f,1.44],[s*.222,2.62-f,1.39],[s*.24,2.65-f,1.32],[s*.216,2.68-f,1.25]]:
      [[s*.12,1.80-f,1.16],[s*.152,1.82-f,1.108],[s*.171,1.84-f,1.036],[s*.15,1.87-f,.96]],
      [.0004,.0038,.004,.0004],i%2?0x785348:skin,4);
   }
  }
  if(n==='hong'){
   for(let i=0;i<4;i++){
    const f=i*.016;
    line([[s*.071,3.20-f,1.09],[s*.107,3.235-f,1.037],[s*.111,3.252-f,.967],[s*.106,3.248-f,.913],[s*.085,3.26-f,.86-.019*i]],
     [.001,.009,.012,.007,.0002],i%2?0xc47721:0xffda78);
   }
  }
  if(n==='nakha'||n==='nin'){
   const dragon=n==='nakha';
   for(let i=0;i<3;i++){
    const f=i*.025;
    line(dragon?[[s*.135,.046-f,.274],[s*.179,.057-f,.195],[s*.211,.096-f,.123],[s*.24,.123-f,.064]]:
     [[s*.116,2.125-f,1.24],[s*.16,2.136-f,1.17],[s*.178,2.17-f,1.077],[s*.159,2.235-f,1.001]],
     [.001,.011,.009,.0002],dragon?0x96785b:i===0?0x45808a:0x244353);
   }
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(idx);
 g.applyMatrix4(a.B.head.userData.m.clone().invert());g.computeVertexNormals();
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.63,side:T.DoubleSide});
 m.onBeforeCompile=s=>Object.assign(s.uniforms,world);
 const mesh=new T.Mesh(g,m);mesh.name='Animal facial detail';mesh.receiveShadow=true;
 a.B.head.add(mesh);a.fauna=mesh;
}
