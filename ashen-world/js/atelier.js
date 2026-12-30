// Ashen World | Four-view wardrobe. Units are metres in the source bind pose.
// All additions are local to the five player rigs. No changes to combat sockets.
import * as T from './three.module.min.js';
import {G} from './world.js';
import {ENV,SPEC} from './pbr.js';
import {HSF} from './hs.js';
import {wireStyle} from './wardrobe.js?v=3602';
import {HSC} from './chr.js';
const PI=Math.PI, heroes=new Set(['kael','vex','nyx','mekha','krieng']);
const smooth=T.MathUtils.smoothstep;
const bind=(a,i,j)=>{a.skinIndex.setXYZW(i,j,0,0,0);a.skinWeight.setXYZW(i,1,0,0,0)};

// NYX's pistol shares a texture atlas with the hat. Mirror just the pistol
// triangles, preserve UV islands, reverse winding and rebuild the tangent frame.
export function mirrorPistol(p,O){return p.set(-p.x-.004,p.y+.008,p.z+.011).add(O)}
function secondPistol(g,bones,rig){
 const gun=bones.indexOf('sword'),hand=bones.indexOf('hand_l');
 if(gun<0||hand<0)return;
 // เลื่อนด้ามเข้ากลางฝ่ามือซ้าย ค่าเดียวกับมือขวาใน chr.js (HGR.nyx.D)
 const P=n=>{const m=rig[bones.indexOf(n)].m;return new T.Vector3(m[3],m[7],m[11])},w=P('hand_l'),up=P('middle_01_l').sub(w).normalize(),sd=P('index_01_l').sub(P('pinky_01_l'));sd.addScaledVector(up,-sd.dot(up)).normalize();
 const O=up.clone().multiplyScalar(.058).addScaledVector(sd,.016).addScaledVector(new T.Vector3().crossVectors(up,sd),.004);
 const A=g.attributes,I=g.index.array,base=A.position.count,map=new Map(),extra=[];
 const id=i=>{if(!map.has(i))map.set(i,base+map.size);return map.get(i)};
 for(let i=0;i<I.length;i+=3){
  const a=I[i],b=I[i+1],c=I[i+2];
  if([a,b,c].every(k=>A.skinIndex.getX(k)===gun))extra.push(id(a),id(c),id(b));
 }
 if(!extra.length)return;
 for(const [key,v] of Object.entries(A)){
  if(key==='tangent')continue;
  const s=v.itemSize,out=new v.array.constructor((base+map.size)*s);
  out.set(v.array);
  for(const [i,j] of map)out.copyWithin(j*s,i*s,i*s+s);
  g.setAttribute(key,new T.BufferAttribute(out,s,v.normalized));
 }
 g.userData.leftStart=base;
 const point=new T.Vector3();
 for(const j of map.values()){
  const p=A.position,n=A.normal;
  mirrorPistol(point.fromBufferAttribute(p,j),O);p.setXYZ(j,point.x,point.y,point.z);
  n.setX(j,-n.getX(j));bind(A,j,hand);
 }
 g.setIndex([...I,...extra]);g.deleteAttribute('tangent');g.computeTangents();
 g.userData.offhand=extra.length/3;
}

// Per-vertex pigments follow the moving cloth and survive the built-in LOD pass.
export function cut(name,geos,rig){
 if(!heroes.has(name))return;
 const bones=rig.map(b=>b.n),hip=bones.indexOf('pelvis');
 for(const [k,g] of geos){
  if(k==='rf'){g.setAttribute('color',new T.BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(1),3));continue}
  if(!['rfw','gar','suit','clo','foot','wpn','face'].includes(k))continue;
  if(name==='nyx'&&k==='suit')secondPistol(g,bones,rig);
  const A=g.attributes,p=A.position,colors=new Float32Array(p.count*3);
  let moved=false;
  for(let i=0;i<p.count;i++){
   let x=p.getX(i),y=p.getY(i),z=p.getZ(i),b=bones[A.skinIndex.getX(i)],c=[1,1,1];
   const upper=b.startsWith('upperarm'),torso=b.startsWith('spine'),coat=b.startsWith('coat');
   if(k==='foot')c=[1,1,1];
   else if(k==='rfw'||k==='wpn'||b==='sword'||i>=g.userData.leftStart){
    // Pigment only the weapon islands. Preserve the atlas and metal map.
    const tint=name==='nyx'?(b==='hand_l'||i>=g.userData.leftStart?[.82,1.14,1.43]:[1.42,1.08,.79]):
     name==='kael'?[1.37,1.06,.88]:name==='vex'?[1.12,.94,1.4]:name==='mekha'?[.86,1.18,1.32]:[1.4,1.21,.86];
    const edge=Math.abs(A.normal.getY(i));
    c=tint.map(v=>v*(.91+.18*edge));
   }
   else if(k==='face')c=name==='nyx'?[1,.90,.82]:[1.08,.91,.80];
   else if(name==='kael'){
    c=[1,1,1];
    if(b.startsWith('cape')){
     // Shoulder mantle with an open back over the split coat.
     y=1.45+(y-1.45)*.36;x*=.86;z*=.91;
    }
    if(coat||b.startsWith('tabard'))y-=.14*(1-smooth(y,.54,.97));
    if(upper&&k==='suit')x*=1.055;
   }else if(name==='vex'){
    c=[1,1,1];
   }else if(name==='nyx'){
    c=[1,1,1];
    if(coat){x*=1+.25*(1-smooth(y,.36,.84));z-=.068*(1-smooth(y,.38,.83))}
   }else if(name==='mekha'){
    c=[1,1,1];
    if(b.startsWith('sk')){x*=1.06;y-=.056*(1-smooth(y,.62,.89))}
   }else if(name==='krieng'){
    c=[1,1,1];
    if(b.startsWith('ov')){x*=1+.058*(1-smooth(y,.61,.96));y-=.046*(1-smooth(y,.62,.92))}
   }
   if(x!==p.getX(i)||y!==p.getY(i)||z!==p.getZ(i)){p.setXYZ(i,x,y,z);moved=true}
   colors.set(c,i*3);
  }
  g.setAttribute('color',new T.BufferAttribute(colors,3));
  if(k==='rfw')g.userData.finish=colors.slice();
  if(moved)g.computeTangents();
 }
 tailor(name,geos,rig);
}
// Each design has its own silhouette. Thread and luminous enamel use separate mask channels.
function design(name){
 const c=document.createElement('canvas');c.width=c.height=512;
 const d=c.getContext('2d');d.translate(256,256);d.scale(2.35,2.35);
 d.lineJoin='round';d.lineCap='round';
 const gold='#f00',hot='#0f0',ink='#00f';
 function line(p,w=2,col=gold,fill=false){let path=new Path2D(p);d.strokeStyle=d.fillStyle=col;d.lineWidth=w;if(fill)d.fill(path);else d.stroke(path)}
 function circle(x,y,r,w=2,col=gold){d.beginPath();d.arc(x,y,r,0,2*PI);d.strokeStyle=col;d.lineWidth=w;d.stroke()}
 function kite(x,y,r,h,c=hot){line('M'+x+' '+(y-h)+'l'+r+' '+h+' -'+r+' '+h+' -'+r+' -'+h+'Z',1,c,true)}
 function mirror(f){d.save();f();d.scale(-1,1);f();d.restore()}
 function sun(x,y,r,count){d.save();d.translate(x,y);for(let i=0;i<count;i++){d.rotate(PI*2/count);line('M0 '+r+'v'+(i%2?3:8),1.7)}d.restore()}
 if(name==='kael'){
  line('M0 -74 L45 -18 0 72 -45 -18Z',4,ink,true);
  line('M0 -74 L45 -18 0 72 -45 -18Z',2.2);
  circle(0,-12,35,2.6);circle(0,-12,29,1.1);
  mirror(()=>{line('M0 89L57 -18 35 -45 85 -66 59 -31 74 -35 30 34 43 28 0 89',2.4);
   line('M17 32L51 -27 38 -40 68 -55 48 -30 61 -34Z',1,gold,true);line('M48 5L87 -41 71 -10 82 -13 41 36',1.7);
   kite(75,21,2.2,6);kite(58,42,1.8,4,gold)});
  line('M-2 33Q-39 4 -16 -20Q-18 -3 -11 -4Q5 -22 -4 -57Q24 -29 10 -8Q22 -8 22 -23Q34 10 -2 33Z',1,hot,true);
  line('M0 34Q-19 21 0 -11Q-1 4 6 5L11 -1Q15 21 0 34Z',1,ink,true);kite(0,19,3,10,gold);
  kite(0,-86,3,7);kite(0,97,2,4);
 }
 if(name==='vex'){
  mirror(()=>{line('M0 -67L54 -38 74 -49 74 10 29 55 29 68 0 86',3.4);
   line('M5 -52L47 -30 61 -36 61 -2 35 23 35 -4 49 -18 31 -9 10 -21',4,hot);
   line('M0 63L21 51 23 31 10 17 0 28',3.2);line('M84 -30V16L50 49',2.3,hot);circle(50,49,4);
   line('M5 -36L21 -27 5 6Z',1,gold,true);kite(12,40,3,6,hot)});
  line('M-23 -81H23 M-9 -90H9',3,hot);
 }
 if(name==='nyx'){
  mirror(()=>{let x=49;
   line('M9 -91Q22 -71 14 -15T16 88M23 -82Q32 -70 26 -50M25 47Q34 57 25 82',1.8);
   line('M48 -75Q94 -14 49 70Q7 -10 48 -75Z',2);
   circle(x,-9,30,1.8);circle(x,-9,26,1);
   line('M54 -31A23 23 0 1 0 70 2A23 23 0 0 1 54 -31Z',1,gold,true);
   kite(56,-10,4,12);kite(x,33,4,11);kite(x,-55,2.2,5);kite(x,81,2,6,gold);
   line('M78 -39Q92 -21 89 -8T78 30Q72 44 85 53',1.8);circle(85,53,3,2,hot);
   for(let i=0;i<4;i++)circle(18,41+i*8,1.35,1.4,hot)});
 }
 if(name==='mekha'){
  mirror(()=>{line('M0 58L19 7 76 -26 99 -78 48 -43 25 -48 0 -25',3.2);
   line('M14 17L32 -26 65 -41 82 -57 72 -28Z',1,gold,true);
   for(let i=0;i<3;i++){d.save();d.translate(-i*9,20*i);line('M35 14L85 -23 78 -7 31 28Z',1,i===1?hot:gold,true);d.restore()}});
  kite(0,-15,7,19);kite(0,77,2.8,10,gold);
 }
 if(name==='krieng'){
  circle(0,-5,47,2.7);circle(0,-5,42,1.1);sun(0,-5,51,40);
  mirror(()=>{line('M0 31Q-24 18 0 -35Q22 14 0 31Z',2.2);
   line('M1 31Q-31 31 -33 -17Q-17 -10 -12 4M0 34Q-67 43 -68 -38Q-52 -35 -44 -20',2.5);
   line('M8 39Q74 43 87 -16Q64 -7 64 7M0 74Q47 47 96 50Q66 58 46 74',2);
   kite(69,27,3,6);kite(68,-57,2.7,6,gold)});
  kite(0,3,5,16);kite(0,-74,4,10);kite(0,86,4,10);
 }
 const t=new T.CanvasTexture(c);t.flipY=false;t.anisotropy=2;t.name=name+' / embroidered crest';return t;
}

function stitch(h){
 const isVex=h.name==='vex',m=h.parts[isVex?'rf':'clo'].material;
 const [y,w,height,tint]={
  kael:[.68,.43,.36,'1.,.105,.012'],vex:[1.631,.028,.028,'.52,.06,1.'],
  nyx:[.59,.43,.395,'.1,.55,1.'],mekha:[.746,.31,.204,'.12,.59,.69'],
  krieng:[.748,.32,.24,'1.,.52,.06']
 }[h.name];
 const mask=design(h.name),before=m.onBeforeCompile,key=m.customProgramCacheKey.bind(m);
 m.customProgramCacheKey=()=>key()+'|woven2951-'+h.name;
 m.onBeforeCompile=function(s,r){
  before.call(this,s,r);
  s.uniforms.awCrest={value:mask};s.uniforms.awStitch=h.outfitUniforms.crest;
  s.fragmentShader='uniform sampler2D awCrest;uniform float awStitch;\n'+s.fragmentShader.replace('vec4 mt_=texture2D(map,vMapUv);diffuseColor.rgb*=mt_.rgb;',`
   vec4 mt_=texture2D(map,vMapUv);diffuseColor.rgb*=mt_.rgb;
   vec2 crestUV=vec2(.5-vRp.x/${w},.5+(${y}-vRp.y)/${height});
   vec4 silk=texture2D(awCrest,crestUV);
   float coverage=silk.a*awStitch*(1.-smoothstep(-.065,-.016,vRp.z));
   vec3 ink=vec3(${tint})*silk.g+vec3(${isVex?'.4,.22,.7':'.84,.405,.089'})*silk.r;
   diffuseColor.rgb=mix(diffuseColor.rgb,ink*.76+vec3(.012),coverage);
   totalEmissiveRadiance+=coverage*ink*.15;`);
 };
 return mask;
}

// One skinned draw per outfit. All pieces inherit the existing bone transforms.
// ชิ้นเสริมปั้นใหม่: แผ่นเกราะซ้อนเป็นลอน ผ้าพันมีรอยจีบ กระเป๋าหนังนูน ขนนกเป็นใบจริง ผิววัสดุละเอียดชุดเดียวกับตัวละคร
const CLOTH=0,HIDE=1,METAL=2,PLUME=3,GLASS=4,BEAD=5;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),fr=x=>x-Math.floor(x),hs=(a,b=0)=>fr(Math.sin(a*127.1+b*311.7)*43758.5453);
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return(hs(i,j)*(1-a)+hs(i+1,j)*a)*(1-b)+(hs(i,j+1)*(1-a)+hs(i+1,j+1)*a)*b};
const MALA=[-15,1396,172,18,1402,165,47,1417,158,71,1439,146,89,1463,130,104,1491,116,116,1520,102,131,1543,81,141,1553,49,142,1558,15,144,1567,-19,124,1555,-46,99,1547,-69,75,1540,-94,42,1540,-108,6,1544,-104,-28,1549,-100,-63,1555,-97,-89,1567,-77,-116,1581,-58,-131,1586,-26,-134,1575,8,-132,1552,34,-130,1530,61,-127,1510,88,-122,1487,114,-111,1460,131,-99,1434,150,-78,1414,169,-47,1403,178];
export function fit(h){
 if(!heroes.has(h.name))return;
 for(const m of Object.values(h.parts))if(m.geometry.attributes.color)m.material.vertexColors=true;
 const mask=stitch(h),pos=[],norm=[],rgb=[],idx=[],bones=[],weights=[],glow=[],mt=[];
 const gold=0xb98a48,brass=0x8a6236,black=0x1c1a20,hide=0x46291f,iron=0x4a4a52,steel=0x7c7c84,
 plum=0x5e2433,red=0x6e211b,amber=0xff5718,violet=0xbf59ff;
 const groups=[];let bone='spine_03',M=METAL;const C1=new T.Color(),bi=n=>h.list.indexOf(h.B[n]);
 // เพิ่มผิว: f(i) คืนค่าหมองของจุด (เงาซอก) · w2 กระดูกที่สองกับน้ำหนัก
 function add(g,col,light=0,sh=null,b2=null){
  if(h.name==='vex'&&bone==='head')g.translate(0,.004,-.062); // หน้ากากย้ายเข้าในฮู้ดแล้ว
  const k=bi(bone),k2=b2?bi(b2[0]):0,c=C1.set(col),start=pos.length/3,A=g.attributes;if(k<0)throw Error('Unknown attachment '+bone);
  for(let i=0;i<A.position.count;i++){
   const x=A.position.getX(i),y=A.position.getY(i),z=A.position.getZ(i),q=(sh?sh(i,x,y,z):1)*(.86+.28*vn(x*38+7,y*38+z*31));
   pos.push(x,y,z);norm.push(A.normal.getX(i),A.normal.getY(i),A.normal.getZ(i));rgb.push(c.r*q,c.g*q,c.b*q);glow.push(light);mt.push(M);
   const w=b2?b2[1](x,y,z):0;bones.push(k,k2,0,0);weights.push(1-w,w,0,0);
  }
  if(g.index)for(const i of g.index.array)idx.push(i+start);else for(let i=0;i<A.position.count;i++)idx.push(i+start);
  groups.push([start,pos.length/3,bone]);g.dispose();
 }
 // ผิวพาราเมตริก (u,v) -> จุด
 function surf(nu,nv,f,col,o={}){
  const p=[],ix=[],q=V();for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){f(i/nu,j/nv,q);p.push(q.x,q.y,q.z)}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;o.flip?ix.push(a,a+1,b,a+1,b+1,b):ix.push(a,b,a+1,a+1,b,b+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();
  if(o.wrap){const N=g.attributes.normal;for(let j=0;j<=nv;j++){const a=j*(nu+1),b=a+nu,x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=Math.hypot(x,y,z)||1;N.setXYZ(a,x/l,y/l,z/l);N.setXYZ(b,x/l,y/l,z/l)}}
  add(g,col,o.light||0,o.sh?i=>o.sh((i%(nu+1))/nu,Math.floor(i/(nu+1))/nv):null,o.b2);
 }
 // กล่องมุมมนอมนูน (หนังยัดไส้/แผ่นเหล็กลบขอบ)
 function box(x,y,z,w,a,d,c,rz=0,l=0,puff=0){
  const R=Math.min(w,a,d)*.30,n=Math.max(w,a,d)>.045?4:2,g=new T.BoxGeometry(w,a,d,n+1,n+1,n),P=g.attributes.position,N=g.attributes.normal,q=V(),m=V();
  for(let i=0;i<P.count;i++){q.fromBufferAttribute(P,i);const X=w/2,Y=a/2,Z=d/2;m.set(Math.max(-X+R,Math.min(X-R,q.x)),Math.max(-Y+R,Math.min(Y-R,q.y)),Math.max(-Z+R,Math.min(Z-R,q.z)));q.sub(m);const L=q.length()||1;q.multiplyScalar(1/L);N.setXYZ(i,q.x,q.y,q.z);
   if(puff){const e=(1-(m.x/X)**2)*(1-(m.y/Y)**2),k=(vn(m.x*60+x*90,m.y*60)-.5)*.5+1;m.z+=Math.sign(q.z)*puff*e*k*(Math.abs(q.z)>.5?1:0);m.x+=q.x*puff*.35}
   q.multiplyScalar(R).add(m);P.setXYZ(i,q.x,q.y,q.z)}
  add(g.rotateZ(rz).translate(x,y,z),c,l)
 }
 function orb(x,y,z,w,a,d,c,l=0,seg=0){const n=seg||(Math.max(w,a,d)>.03?24:10);add(new T.SphereGeometry(1,n,n*.7|0).scale(w,a,d).translate(x,y,z),c,l)}
 function link(a,b,r,c,l=0){const v=V(...a),t=V(...b).sub(v),g=new T.CapsuleGeometry(r,Math.max(.001,t.length()-r*2),3,8);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),t.clone().normalize()));v.addScaledVector(t,.5);add(g.translate(v.x,v.y,v.z),c,l)}
 function tube(P,r,c,l=0,b2=null,cl=false){add(new T.TubeGeometry(new T.CatmullRomCurve3(P,cl),Math.max(12,P.length*3),r,6,cl),c,l,null,b2)}
 function band(x,y,z,w,d,r,c,l=0){add(new T.TorusGeometry(1,r/w,8,52).rotateX(PI/2).scale(w,w*.9,d).translate(x,y,z),c,l)}
 function gem(x,y,z,r,c){M=METAL;box(x,y,z,r*1.7,r*1.7,.012,brass,PI/4);box(x,y,z+.007,r*1.35,r*1.35,.010,gold,PI/4);M=GLASS;const g=new T.OctahedronGeometry(r*.72,1);const P=g.attributes.position,N=g.attributes.normal;g.scale(1,1,.55).translate(x,y,z+.012);add(g,c,.55);M=METAL}
 // ผ้าพันคอ: หลายชั้นบิดทับกัน มีจีบเฉียงและหย่อนไม่เท่ากัน
 function wrap(x,y,z,w,d,r,c,seed=1,drop=0){M=CLOTH;const L=2;for(let k=0;k<L;k++){const ph=seed*2.1+k*2.4,rr=r*(k?.80:1),oy=(k-.5)*r*.95;
   const F=(u,v,q)=>{const t=u*2*PI,s=-v*2*PI,fw=Math.max(0,Math.cos(t)),wb=.34*Math.sin(t*2+ph)+.22*Math.sin(t*3-ph*1.7),n=vn(u*9+seed*3+k*5,3)+0;let R=rr*(.86+.30*n);const pl=s*3+t*2.5+ph+1.6*Math.sin(t*2+ph);R*=1+.13*Math.sin(pl)+.07*Math.sin(pl*2.3+1)+.10*(vn(u*34+k*9,v*7)-.5);
     const cx=Math.cos(s)*R*.80,cy=Math.sin(s)*R*1.12,o=1+cx/Math.max(w,.01);q.set(x+Math.sin(t)*w*o,y+oy+cy+rr*wb-drop*fw*fw-.010*Math.abs(Math.sin(t)),z+Math.cos(t)*d*(1+cx/d))};
   surf(72,18,F,c,{wrap:1,sh:(u,v)=>{const t=u*2*PI,s=-v*2*PI,pl=s*3+t*2.5+ph+1.6*Math.sin(t*2+ph);return(.62+.40*(.5+.5*Math.sin(pl)))*(.70+.30*(.5+.5*Math.sin(s)))}})}M=METAL}
 // เกราะไหล่: แผ่นโค้งซ้อนกันตามแนวแขนจริง ขอบบาน มีหมุดและขอบโลหะ
 function pauldron(s,o){const U='upperarm_'+(s>0?'l':'r'),a=h.B[U].userData.pos,b=h.B['lowerarm_'+(s>0?'l':'r')].userData.pos,ax=b.clone().sub(a).normalize(),out=V(s,1.05,0);out.addScaledVector(ax,-out.dot(ax)).normalize();const f=V().crossVectors(ax,out).multiplyScalar(s);const n=o.n||4,W=o.a||1.45,r0=o.r;
   for(let k=n-1;k>=0;k--){const t0=(o.t||-.055)+k*o.st,len=o.st*1.42,rk=r0*(1-.055*k)+(n-1-k)*.0028,Wk=W*(1-.07*k);bone=k<1&&o.top?o.top:U;M=o.m;
    const pt=(u,v,q,e=0)=>{const an=(u*2-1)*Wk,ed=1-Math.pow(Math.abs(u*2-1),6),fl=v*v*.0085+.0035*Math.sin(v*PI);let R=rk+fl+e;let t=t0+len*v-(.018*(1-ed))*(v>.5?1:-1)*.6;if(k==0){const c=Math.pow(1-v,1.7);R*=1-c*.80;t+=.0-.012*c;t-=.012*Math.sin(v*PI)}R+=.0022*Math.exp(-Math.pow(an*5,2))*o.rd;R+=(vn(u*17+k*7,v*5+s*3)-.5)*o.dent;q.copy(a).addScaledVector(ax,t).addScaledVector(out,Math.cos(an)*R).addScaledVector(f,Math.sin(an)*R)};
    const nv=k==0?12:6,sh=(u,v)=>(.52+.48*smooth(v,.0,.42))*(.86+.14*smooth(1-Math.abs(u*2-1),0,.2));surf(34,nv,(u,v,q)=>pt(u,v,q),o.c,{flip:s>0,sh});surf(34,3,(u,v,q)=>pt(u,.55+.45*v,q,-.0042),o.c,{flip:s<0,sh:()=>.4});
    // ขอบ
    M=o.em??METAL;const E=[];for(let i=0;i<=18;i++){const q=V();pt(i/18,1,q,-.0012);E.push(q)}tube(E,o.er||.0032,o.e);
    for(const u of[.07,.93])if(k){const q=V();pt(u,.55,q,.001);orb(q.x,q.y,q.z,.0048,.0048,.0048,o.e,0,8)}
    if(o.glow&&k==1){M=GLASS;const G_=[];for(let i=0;i<=10;i++){const q=V();pt(.30+i*.04,.62,q,.0018);G_.push(q)}tube(G_,.0022,o.glow,1.1)}}M=METAL}
 // แผ่นเข่า: โค้งครอบ มีสันกลาง ปีกข้าง ขอบลบคม
 function cop(s,x,y,z,w,a,d,c,e,m=METAL,gl=0){M=m;const F=(u,v,q,k=0)=>{const X=(u*2-1),Y=(v*2-1),r=Math.min(1,X*X*.92+Y*Y*.92),sh=1-.16*Y*Y;q.set(x+X*w*sh*(1-.10*Math.abs(Y)),y+Y*a*(1-.20*X*X),z-d*.2+d*Math.sqrt(Math.max(0,1-r))+.0085*Math.exp(-X*X*26)*(1-Y*Y)+.004*Math.exp(-Math.pow((Math.abs(Y)-.55)*9,2))*(1-X*X)+k)};
   surf(18,18,(u,v,q)=>F(u,v,q),c,{flip:1,sh:(u,v)=>.60+.40*smooth(1-Math.max(Math.abs(u*2-1),Math.abs(v*2-1)),0,.35)});const E=[];for(let i=0;i<40;i++){const t=i/40*2*PI,k=1/Math.max(Math.abs(Math.cos(t)),Math.abs(Math.sin(t))),q=V();F(.5+.5*Math.cos(t)*k,.5+.5*Math.sin(t)*k,q);E.push(q)}M=METAL;tube(E,.0030,e,0,null,true);if(gl){M=GLASS;link([x-w*.42,y+.016,z+d*.78],[x+w*.42,y+.016,z+d*.78],.0024,gl,.9);M=METAL}}
 // ขนนก: ก้านกลาง ใบสองข้างงุ้ม ลายขวาง ขอบแตกปอย
 function feather(p,t,w,c,c2,up,cv=.02,b2=null){M=PLUME;const a=V(...p),d=V(...t).sub(a),L=d.length();d.normalize();const sd=V().crossVectors(d,up).normalize(),n=V().crossVectors(sd,d).normalize(),R=11,CO=[-1,-.5,0,.5,1],k1=new T.Color(c),k2=new T.Color(c2),sd0=hs(p[0]*91,p[2]*53);const P=[],ix=[],cl=[];
   for(let j=0;j<=R;j++){const v=j/R,W=w*Math.pow(Math.sin(PI*Math.min(1,.10+v*.86)),.62)*(v>.93?.45:1);for(const x of CO){const nt=Math.abs(x)==1?(hs(j*3.1+sd0*9,x)-.5)*.20*W:0,q=a.clone().addScaledVector(d,L*(v-Math.abs(x)*.050)).addScaledVector(sd,x*W+nt).addScaledVector(n,-Math.abs(x)*W*.34+Math.sin(v*2.1)*L*.10-v*v*L*cv*8);P.push(q.x,q.y,q.z);const br=.5+.5*Math.sin(v*24+sd0*6+Math.abs(x)*1.5),m=Math.min(1,Math.max(0,(br-.45)*2.2))*(.35+.65*v),k=k1.clone().lerp(k2,m).multiplyScalar((x==0?1.35:1)*(.62+.38*v)*(.9+.2*sd0));cl.push(k.r,k.g,k.b)}}
   for(let j=0;j<R;j++)for(let i=0;i<4;i++){const e=j*5+i;ix.push(e,e+5,e+1,e+1,e+5,e+6)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(ix);g.computeVertexNormals();const s0=rgb.length;add(g,0xffffff,0,null,b2);for(let i=0;i<cl.length;i++)rgb[s0+i]=cl[i];M=METAL}
 function buckle(x,y,z,w,a,c){const r=.0026,q=(i,j)=>V(x+i*w,y+j*a,z);tube([q(-1,-1),q(0,-1.04),q(1,-1),q(1.03,0),q(1,1),q(0,1.04),q(-1,1),q(-1.03,0)],r,c,0,null,true);link([x-w,y,z+.001],[x+w*.9,y,z+.003],r*.7,c)}
 const sides=[-1,1];
 if(h.name==='kael'){
  for(const s of sides){
   bone='calf_'+(s>0?'l':'r');cop(s,s*.168,.494,.112,.068,.078,.060,iron,brass);
  }
 }else if(h.name==='vex'){
  M=METAL;
  for(const s of sides){bone='calf_'+(s>0?'l':'r');cop(s,s*.170,.478,.112,.062,.080,.062,0x26242c,0x5d5570,METAL,0xb961f5)}
 }else if(h.name==='nyx'){
 }else if(h.name==='mekha'){
  bone='spine_03';
 }else{
  bone='pelvis';M=METAL;surf(36,20,(u,v,q)=>{const t=-u*2*PI,a=v*PI*.80+.02,r=Math.sin(a);q.set(-.205+Math.sin(t)*r*.088,.905-Math.cos(a)*.074,-.094+Math.cos(t)*r*.084)},0x3a2c22,{wrap:1,flip:1,sh:(u,v)=>.7+.3*v});band(-.205,.9640,-.094,.0530,.0500,.0055,brass);band(-.205,.935,-.094,.0835,.0795,.0020,gold);
 }
 // Belt fittings and a recessed keeper matched to each waist.
 const [waist,level]={kael:[.150,1.034],vex:[.180,.981],nyx:[.160,.991],mekha:[.178,1.013],krieng:[.176,1.028]}[h.name];
 const accent=h.name==='vex'?0x797680:brass;
 bone='pelvis';
 for(const s of sides){
  const px=s*waist,dy=level-(s<0?.032:.006);
  if(h.name==='nyx'&&s>0)continue;
  if(h.name==='krieng'&&s<0)continue;
  const lt=h.name==='vex'?0x232028:hide,l2=h.name==='vex'?0x2e2a35:0x54321f;M=HIDE;
  box(px,dy-.004,.055,.084,.100,.074,lt,0,0,.008);
  surf(14,10,(u,v,q)=>{const X=u*2-1;q.set(px+X*.0455,dy+.052-.0+(v<.35?.004*Math.sin(v/.35*PI):0)-Math.max(0,v-.35)*.095-.006*X*X*v,.030+Math.min(1,v/.35)*.068+(v>.35?.003+.004*Math.sin((v-.35)*4):0)+.004*(1-X*X))},l2,{flip:1,sh:(u,v)=>.8+.2*v});
  box(px,dy-.006,.1035,.017,.062,.006,lt);M=METAL;buckle(px,dy-.014,.1085,.0125,.0105,accent);orb(px,dy-.040,.105,.0036,.0036,.003,accent,0,8);
 }
 const g=new T.BufferGeometry();
 for(const [key,v,size] of [['position',pos,3],['normal',norm,3],['color',rgb,3],['shine',glow,1],['amt',mt,1],['skinWeight',weights,4]])g.setAttribute(key,new T.Float32BufferAttribute(v,size));
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(bones,4));g.setIndex(idx);
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1,side:T.DoubleSide});
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,G,{awPower:h.outfitUniforms.glow,uFd:h.uF,uHO:h.uO,awHit:h.u.uFl,awFill:h.u.uFil,awDissolve:h.u.uDis});
  s.vertexShader='attribute float shine,amt;varying float awL,awM;varying vec3 vRp,vRn;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nawL=shine;awM=amt;vRp=position;vRn=normal;');
  s.fragmentShader='varying float awL,awM;varying vec3 vRp,vRn;uniform float awPower,uFd,awFill,awDissolve;uniform vec3 awHit;\n'+s.fragmentShader
   .replace('#include <fog_pars_fragment>','#include <fog_pars_fragment>\n'+ENV+'\nfloat AO_=1.;uniform highp sampler2DArray uCD;uniform sampler2D uNoise;float aH_=.6,aW_=0.,aF_=0.;\n'+HSF(h.lq|0))
   .replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))<max(uFd,awDissolve))discard;')
   .replace('#include <color_fragment>',`#include <color_fragment>
   {vec3 b_=pow(abs(vRn),vec3(4.));b_/=b_.x+b_.y+b_.z+1e-4;float L_=awM<.5?0.:awM<1.5?1.:awM<2.5?3.:awM<3.5?0.:awM<4.5?3.:1.,s_=awM<.5?15.:awM<1.5?11.:awM<2.5?4.2:awM<3.5?26.:awM<4.5?2.:22.;
    aF_=smoothstep(7.,1.4,length(vViewPosition));vec3 h_=texture(uCD,vec3(vRp.zy*s_,L_)).xyz*b_.x+texture(uCD,vec3(vRp.xz*s_,L_)).xyz*b_.y+texture(uCD,vec3(vRp.xy*s_,L_)).xyz*b_.z;aH_=mix(.6,h_.z,aF_);
    float n1=texture2D(uNoise,vRp.xy*2.3+vRp.z*1.7).r,n2=texture2D(uNoise,vRp.zy*7.1+vRp.x*5.).g;aW_=clamp(length(fwidth(normalize(vRn)))/max(length(fwidth(vViewPosition)),1e-5)*.010,0.,1.);
    float w_=smoothstep(.35,.9,aW_)*smoothstep(.35,.62,n2);
    if(awM<4.4||awM>4.6){float gl=step(awM,3.4)+step(4.5,awM);diffuseColor.rgb*=mix(1.,.62+.62*aH_,awM>1.5&&awM<2.5?.45:.9);diffuseColor.rgb*=.78+.40*n1;
     if(awM>1.5&&awM<2.5)diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.7+.10,w_*.8);else if(awM>.5&&awM<1.5)diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.55+.015,w_*.7);
     float d_=smoothstep(.45,.75,n1*.6+n2*.4);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.070,.058,.048),d_*(awM>1.5&&awM<2.5?.38:.24));aW_=w_-d_*.5;}}`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=awM<.5?.96:awM<1.5?.66:awM<2.5?.44:awM<3.5?.74:awM<4.5?.10:.42;roughnessFactor=clamp(roughnessFactor+(.6-aH_)*.30-aW_*.16,.05,1.);')
   .replace('#include <metalnessmap_fragment>','float metalnessFactor=awM>1.5&&awM<2.5?.86-.35*max(0.,-aW_):0.;')
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   {vec3 p_=-vViewPosition,dx=dFdx(p_),dy=dFdy(p_),r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1)*faceDirection,k_=(awM<.5?.0026:awM<1.5?.0030:awM<2.5?.0011:awM<3.5?.0012:awM<4.5?0.:.0012)*aF_;vec3 g_=sign(dt)*(dFdx(aH_)*r1+dFdy(aH_)*r2)*k_;normal=normalize(max(abs(dt),1e-12)*normal-g_);}`)
   .replace('#include <lights_fragment_begin>',HSC).replace('#include <lights_fragment_end>',SPEC)
   .replace('#include <opaque_fragment>',`float nv_=saturate(dot(normal,normalize(vViewPosition)));float sh_=awM<.5?.55:awM>2.5&&awM<3.5?.35:.10;
    outgoingLight+=awHit+diffuseColor.rgb*(awL*awPower*(awM>3.5&&awM<4.5?.55+.75*nv_:1.)+awFill*(.34+.62*nv_)+sh_*pow(1.-nv_,2.5)*dot(uHor,vec3(.45)));
    #include <opaque_fragment>`);
 };
 m.customProgramCacheKey=()=>'atelier4'+(h.lq|0);
 const mesh=new T.SkinnedMesh(g,m);mesh.name=h.name+' / atelier';mesh.bind(h.sk,new T.Matrix4());
 mesh.boundingSphere=new T.Sphere(new T.Vector3(0,1.1,0),3.6);
 mesh.castShadow=mesh.receiveShadow=true;h.root.add(mesh);h.parts.atelier=mesh;
 wireStyle(h,mesh,groups);h.atTri=idx.length/3;
 h.atelier=()=>{mask.dispose();m.dispose();g.dispose()};
}
// Bind-space tailoring, in metres. Each row defines the waist, ribs,
// chest, chest depth, shoulder slope and outer shoulder trim.
const profiles={
 kael:  [.157,.100,.048,-.052,.033,.016],
 vex:   [-.076,.025,.065,.018,.024,.011],
 nyx:   [.034,.062,.050,-.030,.022,.010],
 mekha: [.092,.105,.062,.043,.025,.009],
 krieng:[.090,.104,.052,.058,.017,.006]
};
function tailor(name,geos,rig){
 const [waist,ribs,chest,depth,drop,trim]=profiles[name];
 const point=n=>rig.find(b=>b.n===n)?.m;
 const left=point('upperarm_l'),right=point('upperarm_r'),hip=point('pelvis');
 if(!left||!right||!hip)return;
 const shoulder=(left[7]+right[7])*.5,base=hip[7],height=shoulder-base;
 const mid=(left[3]+right[3])*.5;
 const bell=(t,c,w)=>{const d=(t-c)/w;return Math.max(0,1-d*d)**2};
 function warp(v){
  const t=(v.y-base)/height,x=v.x-mid,r=Math.abs(x),z=v.z;
  const core=1-smooth(r,.174,.265),side=smooth(r,.072,.26);
  const low=bell(t,.365,.249),rib=bell(t,.60,.245),high=bell(t,.804,.242);
  const cap=bell(t,1,.335)*side*(1-smooth(r,.32,.41));
  const w=core*(1-smooth(Math.abs(z),.23,.33));
  v.x+=x*w*(waist*low+ribs*rib+chest*high)-Math.sign(x)*trim*cap;
  v.y-=drop*cap;
  // Modest lumbar curve and a gradual transition into the sternum.
  v.z+=w*((waist*.48*low+ribs*.42*rib+depth*high)*z+
    .009*low-.006*rib+.009*high*smooth(z,.01,.12)*smooth(r,.008,.078));
  return v;
 }
 const v=new T.Vector3(),a=v.clone(),b=v.clone(),n=v.clone(),u=v.clone(),q=v.clone();
 const excluded=rig.map(j=>/^(sword|hand|head|neck|finger|lowerarm|thumb|index|middle|pinky|ring)/.test(j.n));
 for(const [key,g] of geos){
  if(!['gar','suit','clo','rf','deck'].includes(key))continue;
  const {position:p,normal,skinIndex:j,tangent}=g.attributes;
  let changed=false;
  for(let i=0;i<p.count;i++){
   if(excluded[j.getX(i)]||i>=g.userData.leftStart)continue;
   v.fromBufferAttribute(p,i);
   if(v.y<base+.11*height||v.y>shoulder+.34*height||Math.abs(v.x-mid)>.415)continue;
   // Carry the original split normals and UV tangents through the same
   // deformation as the cloth, without welding hard edges or UV seams.
   n.fromBufferAttribute(normal,i).normalize();
   u.fromBufferAttribute(tangent,i);
   u.addScaledVector(n,-n.dot(u));
   if(u.lengthSq()<1e-8)u.set(0,Math.abs(n.y)<.9?1:0,Math.abs(n.y)<.9?0:1).cross(n);
   u.normalize();q.crossVectors(n,u);
   warp(a.copy(v).addScaledVector(u,.0002));
   warp(b.copy(v).addScaledVector(q,.0002));
   warp(v);a.sub(v).normalize();b.sub(v);
   n.crossVectors(a,b).normalize();
   p.setXYZ(i,v.x,v.y,v.z);
   normal.setXYZ(i,n.x,n.y,n.z);
   tangent.setXYZ(i,a.x,a.y,a.z);
   changed=true;
  }
  if(changed)p.needsUpdate=normal.needsUpdate=tangent.needsUpdate=true;
 }
}
