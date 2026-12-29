// Secondary animal forms. One indexed, skinned draw per animal shares its
// existing skeleton. Dimensions here are measured in bind space (metres).
import * as T from './three.module.min.js';
const {sin,cos,PI,abs,max,min}=Math,vec=(...v)=>new T.Vector3(...v);

const wave=i=>sin(13.37*i+cos(i*11.2)*1.9);

// The lion meshes use twelve segments of six-sided locks with a UV seam.
// Broaden the roots and break up the cylindrical rows in the source groom.
export function locks(g,names,name){
 const {position:p,skinIndex:J,uv}=g.attributes;
 for(let i=0;i+90<p.count;i+=91){
  const b=names[J.getX(i)];
  if(!/^(head|neck[01])$/.test(b)||uv.getY(i)>.03||uv.getY(i+84)<.9)continue;
  const seed=i/91+(name==='kotcha'?37:0),r=wave(seed),v=wave(seed+9);
  for(let j=0;j<13;j++){
   const k=i+j*7,t=j/12,q=t*t;
   const X=(p.getX(k)+p.getX(k+3))/2,Y=(p.getY(k)+p.getY(k+3))/2,Z=(p.getZ(k)+p.getZ(k+3))/2;
   const flare=1+(1-t)*(.84+.20*v)+sin(t*PI)*.22;
   for(let m=k;m<=k+6;m++){
    const offset=t*sin(t*5+seed)*.026;
    p.setXYZ(m,X+flare*(p.getX(m)-X)+Math.sign(X)*(.034*t+.025*r*q)+offset,
      Y+flare*(p.getY(m)-Y)+.085*q*v+.016*t*cos(8*t+seed),
      Z+flare*(p.getZ(m)-Z)-.065*q*r-.035*t);
   }
  }
 }
}

const shared=new WeakMap();
export function regalia(a,p,C,I,world){
 let entry=shared.get(a.a);
 if(!entry){
  entry={geometry:build(a,p,C,I),refs:0};
  shared.set(a.a,entry);
 }
 entry.refs++;
 const mesh=attach(a,world,entry.geometry);
 mesh.userData.release=()=>{
  if(!mesh.userData.release)return;
  delete mesh.userData.release;
  mesh.material.dispose();
  if(--entry.refs===0){
   entry.geometry.dispose();shared.delete(a.a);
  }
 };
}
function build(a,p,C,I){
 const n=a.name,bones=a.list.map(b=>b.name),J=[],W=[],surface=[];
 const base=bones.indexOf('head');
 function weight(b,motion,material){
  J.push(b,0,0,0);W.push(1,0,0,0);surface.push(material,motion);
 }
 for(let i=0;i<p.length/3;i++)weight(base,0,0);
 const gold=0xeab454,light=0xffe7a0,shade=0x93532a,brass=0xbb773c;
 const jade=0x0c7779,ruby=0x9c2132;
 const colors=new Map();
 function color(k){if(!colors.has(k))colors.set(k,new T.Color(k));return colors.get(k)}
 // Transport an elliptical cross section along a centreline. The narrow
 // edges are bevelled and the raised centre catches a separate highlight.
 function carve(bone,points,widths,palette,depth=1,mat=0,flex=0,axis=[1,0,0],sides=6){
  const B=bones.indexOf(bone),input=points.map(v=>vec(...v)),start=p.length/3;
  const steps=sides<=4?1:2;
  const P=steps===1?input:new T.CatmullRomCurve3(input).getPoints((points.length-1)*steps);
  if(B<0)return;
  let u=vec(...axis);
  for(let i=0;i<P.length;i++){
   const v=P[i],h=P[min(i+1,P.length-1)].clone().sub(P[max(i-1,0)]).normalize();
   u.addScaledVector(h,-u.dot(h));
   if(u.lengthSq()<.0001)u.crossVectors(h,abs(h.y)<.9?vec(0,1,0):vec(0,0,1));
   u.normalize();const f=vec().crossVectors(h,u),t=i/(P.length-1);
   const q0=i/steps,k0=Math.floor(q0),k1=Math.min(k0+1,input.length-1),f0=q0-k0;
   const w=widths[k0]*(1-f0)+widths[k1]*f0;
   const c=Array.isArray(palette)?color(palette[k0]).clone().lerp(color(palette[k1]),f0):color(palette);
   for(let j=0;j<sides;j++){
    const q=2*PI*j/sides,x=w*cos(q),y=w*depth*sin(q),k=start+i*sides+j,l=start+i*sides+(j+1)%sides;
    p.push(v.x+u.x*x+f.x*y,v.y+u.y*x+f.y*y,v.z+u.z*x+f.z*y);
    const sheen=(.62+.38*abs(sin(q)))*(i===0?.65:1);
    C.push(c.r*sheen,c.g*sheen,c.b*sheen);weight(B,t*t*flex,mat);
    if(i)I.push(k-sides,l-sides,k,l-sides,l,k);
   }
  }
 }
 const head=(...args)=>carve('head',...args);
 const wire=(P,w,k=gold)=>head(P,w,k,1,1);
 const blade=(P,w,k,axis=[1,0,0],flex=0)=>head(P,w,k,.38,1,flex,axis,8);
 // Crown fitted to the forehead slope. Pierced central flame with double
 // chasing along the border and a polished inset backed by antique gold.
 function diadem([x,y,z],pitch,r,tint,tall){
  const c=cos(pitch),s=sin(pitch);
  const at=(u,v,d)=>[x+r*u,y+r*(v*c+d*s),z+r*(d*c-v*s)];
  const path=L=>L.map(e=>at(...e)),size=L=>L.map(v=>r*v);
  blade(path([[0,-1.15,-.16],[0,-.45,.07],[0,.26,.08],[0,1,.04],[0,1.65,-.13]]),size([.015,.54,.69,.38,.01]),[shade,brass,gold,light,shade]);
  head(path([[0,-.76,.25],[0,-.35,.33],[0,.10,.34],[0,.57,.31],[0,1.04,.14]]),size([.01,.25,.39,.23,.01]),[shade,tint,tint,tint,light],.42,2,0,[1,0,0],10);
  for(const h of [-1,1]){
   wire(path([[0,-1.07,.02],[h*.52,-.49,.18],[h*.63,.14,.23],[h*.45,.75,.17],[0,1.61,-.08]]),size([.015,.084,.089,.082,.012]),[shade,gold,light,gold,brass]);
   blade(path([[h*.34,-.55,0],[h*.79,-.22,-.06],[h*1.14,.15,-.25],[h*1.25,.69,-.49],[h*1.18,1.10,-.76]]),size([.02,.16,.22,.11,.002]),[shade,brass,gold,light,gold],[h,.1,-.3]);
   if(tall)blade(path([[h*.16,.52,.1],[h*.4,1.21,.01],[h*.37,1.96,.05],[h*.12,2.57,.35],[0,3.06,.27]]),size([.012,.18,.15,.08,.005]),[shade,gold,brass,light,gold]);
  }
 }
 const dragon=n==='nakha',horse=n==='nin',lion=n==='ratcha',lionElephant=n==='kotcha',swan=n==='hong',bird=n==='hasadi',ox=n==='kwai';
 if(horse)diadem([0,2.239,1.309],.82,.098,0x20caca,true);
 if(lion)diadem([0,1.904,1.106],1.03,.074,0xcf2821,false);
 if(lionElephant)diadem([0,1.889,1.148],.96,.112,0x138f85,true);
 if(bird)diadem([0,2.733,1.565],1.05,.131,0xcf4323,true);
 if(swan)diadem([0,3.28,1.144],.94,.055,0x21bda9,true);
 if(dragon){
  // A distinct central keel follows the tall bony naga crest.
  for(const s of [-1,1]){
   const arc=[[s*.01,.121,.403],[s*.046,.173,.392],[s*.059,.251,.323],[s*.044,.32,.232],[s*.016,.43,.095],[0,.492,.018]];
   wire(arc,[.001,.009,.012,.011,.008,.001],[shade,brass,light,gold,brass,shade]);
   wire([[0,.17,.393],[s*.024,.202,.39],[s*.032,.242,.369],[s*.022,.277,.324],[0,.325,.252]],
    [.001,.005,.006,.005,.0004],[shade,light,brass,gold,light]);
  }
  blade([[0,.154,.391],[0,.212,.374],[0,.267,.328],[0,.331,.236],[0,.371,.168]],
   [.006,.043,.046,.032,.002],[shade,0xbd461a,0x9e2810,brass,gold]);
 }
 if(ox){
  // Soft muzzle, recessed nostrils and a dark split at the lower lip.
  head([[0,.873,1.448],[0,.896,1.451],[0,.934,1.461],[0,.969,1.46],[0,.991,1.451]],
   [.011,.098,.128,.112,.028],[0x281f1b,0x4a3934,0x59443a,0x47342c,0x302522],.59,3,0,[1,0,0],16);
  head([[0,.89,1.512],[0,.922,1.538],[0,.953,1.538]],[.0005,.003,.0003],0x211a19);
 }
 for(const s of [-1,1]){
  const side=s===1?'l':'r',mirror=q=>q.map(([x,y,z])=>[x*s,y,z]);
  const tendril=(path,rad,col,motion)=>head(mirror(path),rad,col,1,0,motion);
  if(horse||dragon){
   const k=dragon?0x967251:0x236376,tip=dragon?0xf0bf63:0x69decf;
   // Fluted temple fins, separated along the cheek, plus swept barbels.
   for(let i=0;i<4;i++){
    const d=i*.034;
    const P=dragon?[[.13,.076-d,.278],[.167,.095-d,.216],[.209,.15-d,.111],[.237,.181-d*1.5,.029],[.26,.233-2*d,-.054]]:
     [[.105,2.148-d,1.23],[.161,2.188-d,1.143],[.181,2.24-d*1.3,1.023],[.216,2.31-1.6*d,.935],[.222,2.37-2.1*d,.80]];
    blade(mirror(P),[.005,.025,.032,.018,.0005],[shade,k,k,brass,tip],[0,1,0],.15);
    wire(mirror(P.map(([x,y,z])=>[x+.009,y+.007,z])),[.001,.004,.004,.003,.0003],i%2?k:gold);
   }
   const barb=dragon?[[.068,.019,.424],[.125,.004,.445],[.226,-.033,.411],[.299,-.042,.265],[.311,-.012,.122],[.343,.032,.058],[.383,.047,.059]]:
   [[.062,1.928,1.57],[.148,1.928,1.56],[.232,1.91,1.49],[.331,1.89,1.32],[.378,1.907,1.12],[.365,1.969,.915],[.41,2.027,.79]];
   tendril(barb,[.012,.014,.012,.009,.006,.003,.0003],[shade,gold,k,k,k,tip,tip],.95);
   if(horse){
    // Curving, forked horn with a dark keratin core and burnished ridge.
    blade(mirror([[.075,2.252,1.112],[.117,2.32,1.105],[.156,2.462,1.025],[.224,2.558,.882],[.25,2.61,.705],[.23,2.726,.59]]),
      [.012,.062,.05,.034,.017,.0003],[shade,brass,0x37404b,0x293b47,brass,light],[1,0,0]);
    wire(mirror([[.136,2.416,1.064],[.181,2.495,1.05],[.211,2.544,1.013],[.219,2.65,.975]]),[.008,.023,.014,.0003],[shade,brass,gold,light]);
   }
  }
  if(lion||lionElephant){
   const red=lion?0xa32315:0x81422a,root=lion?0x51121a:0x361b11;
   // Downy cheek ruff bridges the seam from short hair into the longer locks.
   for(let i=0;i<21;i++){
    const t=i/20,h=1.86-.273*t+.013*wave(19+i),w=.017*wave(i),z=.964+.097*t+.032*wave(i+7);
    const len=.223+.091*wave(2*i)+.11*t;
    const P=mirror([[.103,h,z],[.164+w,h+.01,z-.003],[.201+w,h-.058*t,z-.055],
      [.262+w,h-len*.38,z-.132],[.32+2*w,h-len*.67,z-len]]);
    const col=i%6===1?gold:i%2===0?red:brass;
    head(P,[.004,.018,.026,.011,.0002],[root,lion?0xb04c25:0x6b3523,red,red,col],.46,0,.29,[0,1,0],5);
   }
   if(lion){
    for(let i=0;i<6;i++){
     const t=i/5,x=.026+.125*t;
     head(mirror([[x*.8,1.864,1.078],[x,1.97,1.007],[x*1.25,2.045-.05*t,.92],[x*1.6,2.123-.105*t,.82],[x*1.48,2.18-.14*t+.021*wave(i),.783+.037*wave(i)]]),
      [.01,.026,.019,.012,.0002],[root,red,0xbd381c,i%2?gold:0xc24418,light],.55,0,.4);
    }
    // The top lip remains attached to the skull when the jaw opens.
    head(mirror([[.034,1.727,1.307],[.08,1.702,1.32],[.125,1.674,1.29],[.15,1.66,1.24],[.137,1.663,1.18]]),
      [.004,.024,.026,.021,.003],0xe4cbb1,.7,0,0,[0,1,0]);
   }
  }
  if(lionElephant||bird){
   const x=bird?.178:.126,y=bird?2.59:1.792,z=bird?1.447:1.166;
   for(let i=0;i<4;i++){
    const d=i*.014;
    head(mirror([[x-.022,y+.029-d,z+.006],[x+.012,y+.054-d,z-.052],[x+.008,y+.067-d,z-.11],[x-.006,y+.056-d,z-.179]]),
      [.0001,.005,.006,.0001],i%2?0x582d25:0x986958,.56);
   }
   // Raised ear margins move with the pinna, not the head.
   const arch=bird?[[.22,2.674,1.225],[.283,2.75,1.234],[.39,2.788,1.194],[.502,2.744,1.123],[.558,2.627,1.065],[.556,2.53,1.045]]:
     [[.14,1.91,.825],[.19,1.975,.857],[.248,2.005,.857],[.302,1.99,.83],[.34,1.941,.807],[.354,1.848,.78]];
   carve('ear_'+side,mirror(arch),[.002,.014,.018,.017,.012,.0004],bird?0x7a4537:0x70524a,.68);
  }
  if(swan||bird){
   const scale=bird?1.16:1,origin=bird?[.146,2.696,1.302]:[.07,3.232,1.054];
   for(let i=0;i<6;i++){
    const h=.172-i*.063,l=(bird?.38:.45)-.029*i+.038*wave(i);
    const points=[[0,0,0],[.045,.025,-.07],[.072,h*.45,-.189],[.093,h*.75,-l*.87],[.07,h+.11-i*.006,-l-.035]]
      .map(([x,y,z])=>[s*(origin[0]+scale*x),origin[1]+scale*(y-.009*i),origin[2]+scale*z]);
    head(points,[.003,.027,.034,.023,.0003],swan?[brass,gold,0xffecca,i%2?jade:gold,light]:
     [shade,0x9e2f16,0xc03d20,brass,light],.29,0,.63,[0,1,0],6);
   }
   // Twin tail trains with a ridged rachis and split tips.
   for(let i=0;i<4;i++){
    const t=i/3,L=(swan?3.43:3.09)-.39*t,R=.13+.81*t;
    const P=mirror([[.12+.22*t,1.68,-1.74],[.24+.29*t,1.89,-2.07],[R*.8,2.07-.15*t,-L*.736],
      [R,2.32-.26*t,-L*.857],[R+.054,2.59-.34*t,-L*.96],[R-.092,2.86-.38*t,-L]]);
    const palette=[shade,swan?jade:ruby,swan?0x1fa5a5:0xbf3019,swan?0x58c2be:0xd55328,brass,light];
    carve('tail2',P,[.032,.08,.118,.108,.055,.001],palette,.2,0,.77,[1,0,0],6);
    carve('tail2',P.map(([x,y,z])=>[x,y+.012,z+.011]),[.003,.008,.01,.009,.005,.0004],gold,.92,1,.77);
   }
  }
  if(ox){
   const path=mirror([[.06,.933,1.51],[.068,.946,1.518],[.078,.961,1.511],[.088,.968,1.499]]);
   head(path,[.005,.024,.018,.005],0x180f0e,.48,3,0,[1,0,0],10);
   head(mirror([[.046,.932,1.51],[.044,.953,1.525],[.062,.972,1.517],[.093,.978,1.497],[.11,.94,1.48]]),
     [.0004,.006,.009,.009,.001],0x755544,.9,3);
   for(let i=0;i<20;i++){
    const t=i/20,w=wave(i+18),x=.091*t,y=1.304+.014*w;
    head(mirror([[x,y,1.093],[x+.012,y+.034,1.135],[x*.9,y+.006,1.19],[x+.011,y-.05+.025*w,1.224]]),
      [.001,.007,.005,.0002],i%2?0x533f32:0x372a24,.5,0,.08,[1,0,0],5);
   }
  }
 }
 const g=new T.BufferGeometry();
 const attr=(k,arr,size)=>g.setAttribute(k,new T.Float32BufferAttribute(arr,size));
 attr('position',p,3);attr('color',C,3);attr('finish',surface,2);
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(J,4));attr('skinWeight',W,4);
 g.setIndex(I);g.computeVertexNormals();
 return g;
}
function attach(a,world,g){
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.67,side:T.DoubleSide});
 m.customProgramCacheKey=()=>'animal-relief-1';
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,world,{faMotion:a.faMotion});
  s.vertexShader='attribute vec2 finish; varying float trim; uniform vec4 faMotion; uniform float uTime;\n'+s.vertexShader;
  s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   trim=finish.x;
   float wave_=uTime*3.4+position.z*4.+position.y;
   transformed.x+=finish.y*(.023*sin(wave_)+.049*faMotion.y);
   transformed.y+=finish.y*(.016*cos(wave_)+.033*faMotion.x*sin(2.4*wave_));
   transformed.z-=finish.y*faMotion.x*.045;
  `);
  s.fragmentShader='varying float trim; uniform float uTime;\n'+s.fragmentShader;
  s.fragmentShader=s.fragmentShader.replace('#include <metalnessmap_fragment>',`
   #include <metalnessmap_fragment>
   if(trim>.5){
    metalnessFactor=trim<1.5?.69:.11;
    roughnessFactor=trim<1.5?.33:trim<2.5?.15:.35;
    if(trim<2.5)totalEmissiveRadiance+=diffuseColor.rgb*(trim<1.5?.084:.57+.10*sin(uTime*2.));
   }
  `);
 };
 const mesh=new T.SkinnedMesh(g,m);mesh.bind(a.sk,new T.Matrix4());
 mesh.name='Animal facial detail';mesh.receiveShadow=true;
 // Follow the same LOD gates as the parent without per-frame CPU skinning.
 mesh.frustumCulled=false;a.root.add(mesh);a.fauna=mesh;return mesh;
}
