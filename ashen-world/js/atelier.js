// Ashen World | Four-view wardrobe. Units are metres in the source bind pose.
// All additions are local to the five player rigs. No changes to combat sockets.
import * as T from './three.module.min.js';
import {G} from './world.js';
import {ENV,SPEC} from './pbr.js';
import {HSF} from './hs.js';
import {wireStyle} from './wardrobe.js?v=1';
import {HSC} from './chr.js';
const PI=Math.PI, heroes=new Set(['kael','vex','nyx','mekha','krieng']);
const smooth=T.MathUtils.smoothstep;
const bind=(a,i,j)=>{a.skinIndex.setXYZW(i,j,0,0,0);a.skinWeight.setXYZW(i,1,0,0,0)};

// NYX's pistol shares a texture atlas with the hat. Mirror just the pistol
// triangles, preserve UV islands, reverse winding and rebuild the tangent frame.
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
 for(const j of map.values()){
  const p=A.position,n=A.normal;
  p.setXYZ(j,-p.getX(j)-.004+O.x,p.getY(j)+.008+O.y,p.getZ(j)+.011+O.z);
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
  if(!['gar','suit','clo','foot','wpn','face'].includes(k))continue;
  if(name==='nyx'&&k==='suit')secondPistol(g,bones,rig);
  const A=g.attributes,p=A.position,colors=new Float32Array(p.count*3);
  let moved=false;
  for(let i=0;i<p.count;i++){
   let x=p.getX(i),y=p.getY(i),z=p.getZ(i),b=bones[A.skinIndex.getX(i)],c=[1,1,1];
   const upper=b.startsWith('upperarm'),torso=b.startsWith('spine'),coat=b.startsWith('coat');
   if(k==='foot')c=name==='vex'?[.76,.75,.8]:[1.15,1.01,.88];
   else if(k==='wpn')c=[1.32,1.17,1.04];
   else if(k==='face')c=name==='nyx'?[1,.92,.85]:[1.08,.91,.80];
   else if(name==='kael'){
    c=k==='clo'?[1.63,.46,.38]:k==='suit'?[.88,.87,.94]:[.86,.84,.85];
    if(b==='head')c=z>.141?[.39,.32,.3]:[1.24,1.17,1.13];
    if(b.startsWith('cape')){
     // Shoulder mantle with an open back over the split coat.
     y=1.45+(y-1.45)*.36;x*=.86;z*=.91;
    }
    if(coat||b.startsWith('tabard'))y-=.14*(1-smooth(y,.54,.97));
    if(upper&&k==='suit')x*=1.055;
   }else if(name==='vex'){
    c=k==='gar'?[.52,.53,.52]:[.68,.64,.8];
    if(b==='sword')c=[1.14,.87,1.6];
    if(b==='head'){x=(x+.01)*1.055-.01;y+=.018*smooth(y,1.65,1.76)}
   }else if(name==='nyx'){
    c=k==='clo'?[1.8,.47,.52]:k==='gar'?[1.07,.65,.49]:[1.24,.88,.69];
    if(b==='lantern'){
     x=.224+(x-.332)*.71;y=.952+(y-.875)*.71;z=-.057+(z-.264)*.71;
     bind(A,i,hip);c=[.55,1.52,1.95];
    }
    if(coat){x*=1+.25*(1-smooth(y,.36,.84));z-=.068*(1-smooth(y,.38,.83))}
    if(b==='head'&&k==='suit')y+=.048*smooth(Math.abs(x),.12,.228);
    if(b==='sword'||b==='hand_l'&&k==='suit')c=[1.6,1.24,.92];
   }else if(name==='mekha'){
    c=b.startsWith('deck')?[1,1,1]:k==='clo'?[.59,.89,.37]:torso||b==='neck_01'?[.66,.9,.44]:[1.12,.98,.74];
    if(torso){const k=smooth(-z,.13,.158);c=c.map((v,j)=>v+([1.12,.96,.78][j]-v)*k)}
    if(b.startsWith('sk')){x*=1.06;y-=.056*(1-smooth(y,.62,.89))}
    if(upper&&z<.1&&y>1.38)x*=1+.045*smooth(y,1.38,1.5);
   }else if(name==='krieng'){
    c=k==='clo'?[1.26,.70,.36]:[1.06,.94,.83];
    if(b.startsWith('ov')){x*=1+.058*(1-smooth(y,.61,.96));y-=.046*(1-smooth(y,.62,.92))}
   }
   if(x!==p.getX(i)||y!==p.getY(i)||z!==p.getZ(i)){p.setXYZ(i,x,y,z);moved=true}
   colors.set(c,i*3);
  }
  g.setAttribute('color',new T.BufferAttribute(colors,3));
  if(moved)g.computeTangents();
 }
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
 const isVex=h.name==='vex',m=h.parts[isVex?'suit':'clo'].material;
 const [y,w,height,tint]={
  kael:[.68,.43,.36,'1.,.105,.012'],vex:[1.625,.186,.166,'.52,.06,1.'],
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
  wrap(0,1.532,.006,.150,.158,.030,hide,1,.006);wrap(0,1.562,.010,.140,.156,.022,red,2.3,.010);
  gem(0,1.353,.183,.026,amber);
  for(const s of sides){
   pauldron(s,{r:s>0?.116:.133,st:.047,n:4,a:1.42,c:iron,e:gold,m:METAL,dent:.0045,rd:1.6,t:-.062});
   bone='head';M=GLASS;link([s*.009,1.665,.1905],[s*.055,1.690,.169],.0024,amber,1.5);M=METAL;link([s*.006,1.641,.1915],[s*.060,1.662,.1715],.0020,brass);link([s*.009,1.633,.1915],[s*.036,1.595,.168],.0018,brass);
   bone='calf_'+(s>0?'l':'r');cop(s,s*.168,.494,.112,.068,.078,.060,iron,brass);
  }
 }else if(h.name==='vex'){
  bone='head';M=HIDE;orb(-.01,1.633,.150,.108,.066,.056,black);M=METAL;orb(-.01,1.636,.168,.104,.050,.049,0x4a4456);M=GLASS;
  orb(-.01,1.636,.1790,.0965,.0425,.0500,0x67249e,.42,40);link([-.060,1.658,.2175],[.018,1.658,.2235],.0015,0xe3baff,.9);
  for(const s of sides){
   M=METAL;for(let j=0;j<4;j++)add(new T.CylinderGeometry(j%2?.0350:.0385,j%2?.0350:.0385,.0125,30,1).rotateX(PI/2).translate(s*.078-.01,1.555,.190+j*.0125),j==1?0x5a3a70:j%2?black:iron);
   add(new T.TorusGeometry(.0345,.0036,8,34).translate(s*.078-.01,1.555,.234),steel);for(let j=-2;j<=2;j++)box(s*.078-.01,1.555+j*.0115,.236,.052-Math.abs(j)*.008,.0046,.005,black);
   pauldron(s,{r:.089,st:.050,n:3,a:1.35,c:0x24222b,e:0x6a6080,m:METAL,dent:.0012,rd:.6,t:-.060,glow:violet,er:.0026});
   bone='spine_03';M=HIDE;box(s*.122,1.308,.176,.036,.30,.016,black,s*.16);M=METAL;box(s*.130,1.368,.196,.050,.052,.018,iron);M=GLASS;box(s*.130,1.370,.2065,.030,.006,.004,violet,0,.9);
  }
  // เป้: ผ้าใบอมนูน ฝาม้วน สายรัด กระเป๋าหน้า
  bone='spine_03';M=CLOTH;box(0,1.292,-.190,.270,.350,.120,0x25222b,0,0,.022);box(0,1.215,-.262,.215,.150,.050,0x2c2833,0,0,.016);
  M=CLOTH;surf(28,16,(u,v,q)=>{const t=-u*2*PI,X=v*2-1,R=.052*(1+.05*Math.sin(X*17)+.04*Math.sin(t*3+X*4))*(Math.abs(X)>.92?Math.sqrt(Math.max(0,1-Math.pow((Math.abs(X)-.92)/.08,2))):1);q.set(X*.150,1.462+Math.sin(t)*R,-.200+Math.cos(t)*R)},0x302b38,{wrap:1});
  for(const s of sides){M=HIDE;box(s*.080,1.300,-.262,.024,.33,.010,black);tube([V(s*.080,1.45,-.250),V(s*.080,1.505,-.232),V(s*.080,1.52,-.195),V(s*.082,1.500,-.155)],.0085,black);M=METAL;buckle(s*.080,1.325,-.272,.017,.013,steel);M=GLASS;link([s*.004,1.372,-.272],[s*.066,1.400,-.262],.0026,violet,.75)}
  M=METAL;
  for(const s of sides){bone='calf_'+(s>0?'l':'r');cop(s,s*.170,.478,.112,.062,.080,.062,0x26242c,0x5d5570,METAL,0xb961f5)}
 }else if(h.name==='nyx'){
  for(const s of sides)pauldron(s,{r:.074,st:.040,n:3,a:1.30,c:0x55251f,e:brass,m:HIDE,dent:.0050,rd:.9,t:-.052,er:.0022});
  // แว่นขยายตาเดียว: กรอบทอง เห็นดวงตาข้างใน สร้อยห้อยข้างแก้ม
  bone='head';M=METAL;add(new T.TorusGeometry(.0225,.0026,10,40).translate(-.038,1.618,.1425),gold);add(new T.TorusGeometry(.0192,.0014,8,36).translate(-.038,1.618,.1450),brass);link([-.0605,1.620,.1415],[-.083,1.628,.110],.0018,gold);
  for(const a of[.8,2.4,4.0,5.6])orb(-.038+.0225*Math.cos(a),1.618+.0225*Math.sin(a),.1450,.0026,.0026,.0026,brass,0,8);
  tube([V(-.056,1.603,.140),V(-.071,1.575,.120),V(-.082,1.562,.094),V(-.090,1.585,.066)],.0012,gold);
  feather([-.098,1.712,.055],[-.196,1.868,.010],.017,0x9a5a1e,0x20130c,V(.3,.2,1),.012);feather([-.099,1.708,.045],[-.170,1.835,-.040],.013,0x5b2a16,0x130b08,V(.3,.2,1),.010);
  bone='spine_03';wrap(0,1.470,.030,.112,.122,.022,plum,3.1,.012);
  bone='pelvis';link([.19,.957,-.035],[.226,.912,-.057],.0055,gold);M=GLASS;orb(.224,.79,-.057,.046,.062,.047,0x43caff,.95);M=METAL;
 }else if(h.name==='mekha'){
  gem(-.004,1.338,.182,.024,0x46c5d9);wrap(-.005,1.532,.012,.146,.134,.026,0x24382f,4.2,.012);
  for(const s of sides){const S='l r'.split(' ')[s>0?0:1];bone='clavicle_'+S;const w2=(x,y)=>smooth(Math.abs(x),.235,.33)*.85;
   for(let L=0;L<2;L++){const N=L?10:12;for(let i=0;i<N;i++){
    const t=(i-(N-1)/2)*(L?.30:.26),j=hs(i+L*20,s),x=s*(.205+.066*Math.cos(t)-L*.012),z=.010+.128*Math.sin(t),y=1.530+L*.014+.008*j;
    feather([x,y,z],[x+s*(.105+.020*j-L*.020)*Math.cos(t*.55),1.360+L*.058+.030*hs(i,7+L),z+.075*Math.sin(t)],.0185+.004*j,[0x5a3a20,0x7a5c38,0x46382a][(i+L)%3],[0x17110c,0x2a1c10,0xb09a72][(i*2+L)%3],V(s*.5,1,0),.012,['upperarm_'+S,w2])}}
   M=HIDE;tube([-1.5,-1,-.5,0,.5,1,1.5].map(t=>V(s*(.198+.070*Math.cos(t)),1.541+.004*Math.sin(t*5),.010+.130*Math.sin(t))),.0085,0x3f2716);M=METAL;for(const t of[-1,-.33,.33,1])orb(s*(.203+.070*Math.cos(t)),1.546,.010+.133*Math.sin(t),.0062,.0062,.0062,brass,0,10);
  }
  bone='head';M=HIDE;band(-.007,1.716,.016,.1245,.1625,.0055,0x4a2f1f);M=METAL;
 }else{
  pauldron(1,{r:.081,st:.043,n:4,a:1.40,c:0x6b2415,e:brass,m:HIDE,dent:.0038,rd:1.3,t:-.058});
  bone='spine_03';M=BEAD;for(let j=0;j<30;j++){const g=new T.SphereGeometry(1,14,10).scale(.0168,.0156,.0168).rotateZ(j*1.7).translate(MALA[j*3]/1000,MALA[j*3+1]/1000,MALA[j*3+2]/1000);M=j%6?BEAD:METAL;add(g,j%6?0x3a1f12:brass)}
  gem(-.015,1.368,.187,.020,0xffab25);
  bone='pelvis';M=METAL;surf(36,20,(u,v,q)=>{const t=-u*2*PI,a=v*PI*.80+.02,r=Math.sin(a);q.set(-.251+Math.sin(t)*r*.088,.905-Math.cos(a)*.074,-.094+Math.cos(t)*r*.084)},0x3a2c22,{wrap:1,flip:1,sh:(u,v)=>.7+.3*v});band(-.251,.9640,-.094,.0530,.0500,.0055,brass);band(-.251,.935,-.094,.0835,.0795,.0020,gold);
 }
 // Belt fittings and a recessed keeper matched to each waist.
 const [waist,level]={kael:[.227,1.034],vex:[.227,.981],nyx:[.192,.991],mekha:[.218,1.013],krieng:[.222,1.028]}[h.name];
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
