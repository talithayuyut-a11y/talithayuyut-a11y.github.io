// Ashen World | Four-view wardrobe. Units are metres in the source bind pose.
// All additions are local to the five player rigs. No changes to combat sockets.
import * as T from './three.module.min.js';
import {wireStyle} from './wardrobe.js?v=1';
import {G} from './world.js';
const PI=Math.PI, heroes=new Set(['kael','vex','nyx','mekha','krieng']);
const smooth=T.MathUtils.smoothstep;
const bind=(a,i,j)=>{a.skinIndex.setXYZW(i,j,0,0,0);a.skinWeight.setXYZW(i,1,0,0,0)};

// NYX's pistol shares a texture atlas with the hat. Mirror just the pistol
// triangles, preserve UV islands, reverse winding and rebuild the tangent frame.
function secondPistol(g,bones){
 const gun=bones.indexOf('sword'),hand=bones.indexOf('hand_l');
 if(gun<0||hand<0)return;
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
  p.setXYZ(j,-p.getX(j)-.004,p.getY(j)+.008,p.getZ(j)+.011);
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
  if(name==='nyx'&&k==='suit')secondPistol(g,bones);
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
   totalEmissiveRadiance+=coverage*ink*.29;`);
 };
 return mask;
}

// One skinned draw per outfit. All pieces inherit the existing bone transforms.
export function fit(h){
 if(!heroes.has(h.name))return;
 for(const m of Object.values(h.parts))if(m.geometry.attributes.color)m.material.vertexColors=true;
 const mask=stitch(h),pos=[],norm=[],rgb=[],indices=[],bones=[],weights=[],glow=[];
 const gold=0xd39b51,brass=0x926338,black=0x221e22,hide=0x452a23,iron=0x393942,
 plum=0x652831,red=0x74291e,amber=0xff5718,violet=0xbf59ff;
 const groups=[];let bone='spine_03';
 function add(g,col,light=0){
  const k=h.list.indexOf(h.B[bone]),c=new T.Color(col),start=pos.length/3;
  if(k<0)throw Error('Unknown attachment '+bone);
  const A=g.attributes;
  for(let i=0;i<A.position.count;i++){
   pos.push(A.position.getX(i),A.position.getY(i),A.position.getZ(i));
   norm.push(A.normal.getX(i),A.normal.getY(i),A.normal.getZ(i));
   rgb.push(c.r,c.g,c.b);glow.push(light);bones.push(k,0,0,0);weights.push(1,0,0,0);
  }
  for(const i of g.index.array)indices.push(i+start);
  groups.push([start,pos.length/3,bone]);g.dispose();
 }
 function box(x,y,z,w,a,d,c,rz=0,l=0){
  add(new T.BoxGeometry(w,a,d).rotateZ(rz).translate(x,y,z),c,l)
 }
 function orb(x,y,z,w,a,d,c,l=0){
  add(new T.SphereGeometry(1,12,7).scale(w,a,d).translate(x,y,z),c,l)
 }
 function link(a,b,r,c,l=0){
  const v=new T.Vector3(...a),t=new T.Vector3(...b).sub(v);
  const g=new T.CylinderGeometry(r,r,t.length(),7,1);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),t.clone().normalize()));
  v.addScaledVector(t,.5);add(g.translate(v.x,v.y,v.z),c,l)
 }
 function band(x,y,z,w,d,r,c,l=0){
  add(new T.TorusGeometry(1,r/w,5,20).rotateX(PI/2).scale(w,w,d).translate(x,y,z),c,l)
 }
 function gem(x,y,z,r,c){
  box(x,y,z,r*1.75,r*1.75,.024,brass,PI/4);
  box(x,y,z+.014,r*1.42,r*1.42,.016,gold,PI/4);
  box(x,y,z+.026,r,r,.019,c,PI/4,.92)
 }
 function cap(x,y,z,w,d,c,edge){
  add(new T.SphereGeometry(1,16,7,0,PI*2,0,PI*.53).scale(w,w*.82,d).translate(x,y,z),c);
  band(x,y-.007,z,w,d,.009,edge);
  band(x,y+.013,z,w*.992,d*.992,.0035,edge);
  for(let j=-2;j<=2;j++)orb(x+w*Math.sin(j*.52),y+.027,z+d*Math.cos(j*.52),.006,.006,.006,edge);
 }
 const sides=[-1,1];
 if(h.name==='kael'){
  band(0,1.527,.009,.168,.182,.033,hide);
  band(0,1.565,.013,.156,.182,.025,red);
  gem(0,1.353,.19,.031,amber);
  for(const s of sides){
   bone='upperarm_'+(s>0?'l':'r');
   cap(s>0?.246:-.266,1.486,.024,.126,.161,iron,gold);
   bone='head';
   link([s*.008,1.665,.193],[s*.057,1.692,.17],.005,amber,1.65);
   link([s*.005,1.641,.194],[s*.062,1.663,.173],.004,brass);
   link([s*.008,1.633,.194],[s*.037,1.594,.17],.004,brass);
   bone='calf_'+(s>0?'l':'r');
   orb(s*.168,.492,.126,.087,.089,.045,brass);
   orb(s*.168,.495,.137,.081,.082,.044,iron);
  }
 }else if(h.name==='vex'){
  bone='head';
  orb(-.01,1.633,.153,.118,.08,.059,black);
  orb(-.01,1.636,.17,.111,.055,.05,0x827191);
  orb(-.01,1.636,.176,.106,.049,.048,0x67249e,.62);
  link([-.068,1.662,.213],[.035,1.662,.217],.003,0xe3baff,1.2);
  for(const s of sides){
   for(let j=0;j<3;j++){
    const z=.194+j*.017;
    add(new T.CylinderGeometry(.041,.041,.019,14).rotateX(PI/2).translate(s*.081-.01,1.555,z),j===1?0x9156ae:iron);
   }
   for(let j=-2;j<=2;j++)box(s*.081-.01,1.555+j*.011,.239,.063,.005,.003,black);
   bone='upperarm_'+(s>0?'l':'r');cap(s*.268,1.424,.024,.13,.16,black,0x776b90);
   bone='spine_03';
   box(s*.126,1.308,.19,.043,.31,.036,black,s*.16);
   box(s*.132,1.368,.214,.056,.061,.024,iron);
   box(s*.132,1.37,.229,.034,.009,.005,violet,0,1.1);
   bone='head';
  }
  bone='spine_03';
  box(0,1.299,-.193,.29,.371,.121,black);
  box(0,1.306,-.258,.265,.33,.043,iron);
  box(0,1.398,-.282,.278,.109,.033,0x28242f);
  for(const s of sides){
   box(s*.088,1.29,-.303,.028,.317,.018,black);
   box(s*.088,1.301,-.315,.042,.039,.018,0x8d7d70);
   link([0,1.36,-.305],[s*.077,1.397,-.305],.006,violet,.84);
   box(s*.073,1.194,-.306,.117,.095,.046,0x332d30);
  }
 }else if(h.name==='nyx'){
  for(const s of sides){
   bone='clavicle_'+(s>0?'l':'r');cap(s*.205,1.39,.018,.119,.136,0x552523,brass);
  }
  bone='head';
  add(new T.TorusGeometry(.032,.006,6,20).translate(-.039,1.619,.144),gold);
  orb(-.039,1.619,.14,.03,.03,.009,0x7e3b0e);
  orb(-.039,1.619,.151,.011,.011,.005,0xffb52d,1);
  link([-.096,1.712,.055],[-.184,1.859,.026],.005,brass);
  for(let i=0;i<10;i++)link([-.105-i*.007,1.73+i*.012,.053-i*.002],[-.15-i*.004,1.753+i*.011,.048-i*.002],.006,i%2?brass:hide);
  bone='spine_03';band(0,1.471,.031,.125,.139,.024,plum);
  bone='pelvis';link([.19,.957,-.035],[.226,.912,-.057],.01,gold);
  orb(.224,.79,-.057,.051,.068,.052,0x43caff,1.3);
 }else if(h.name==='mekha'){
  gem(-.004,1.338,.188,.029,0x46c5d9);
  band(-.005,1.534,.014,.162,.152,.031,0x223631);
  for(const s of sides){
   bone='clavicle_'+(s>0?'l':'r');
   for(let i=0;i<11;i++){
    const t=(i-5)*.29,x=s*(.22+.074*Math.cos(t)),z=.012+.136*Math.sin(t);
    const p=[x,1.534,z],q=[x+s*(.093+.019*Math.cos(i*4)),1.344+.03*Math.cos(i*3.7),z+.069*Math.sin(t)];
    const v=new T.Vector3(...q).sub(new T.Vector3(...p));
    const g=new T.ConeGeometry(.035,v.length(),5);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()));
    add(g.translate((x+q[0])/2,(1.534+q[1])/2,(z+q[2])/2),[0x704222,0x916c41,0x886538][i%3]);
    link(p,q,.0027,0xb5884f);
   }
  }
  bone='head';band(-.007,1.716,.016,.123,.161,.01,0x543922);
 }else{
  bone='upperarm_l';cap(.249,1.441,.006,.13,.14,0x773119,brass);
  bone='spine_03';
  for(let j=0;j<25;j++){
   const t=2*PI*j/25;
   orb(.138*Math.sin(t),1.533-.141*Math.max(0,Math.cos(t)),.016+.166*Math.cos(t),.02,.02,.02,j%5?0x442615:brass)
  }
  gem(0,1.363,.183,.027,0xffab25);
  bone='pelvis';orb(-.251,.905,-.094,.095,.079,.089,0x32261f);
  band(-.251,.943,-.094,.083,.081,.008,brass);
  band(-.251,.965,-.094,.065,.063,.008,gold);
 }
 // Belt fittings and a recessed keeper matched to each waist.
 const [waist,level]={
  kael:[.227,1.034],vex:[.227,.981],nyx:[.192,.991],
  mekha:[.218,1.013],krieng:[.222,1.028]
 }[h.name];
 const accent=h.name==='vex'?0x797680:brass;
 bone='pelvis';
 for(const s of sides){
  const px=s*waist,dy=level-(s<0?.032:.006);
  if(h.name==='nyx'&&s>0)continue;
  if(h.name==='krieng'&&s<0)continue;
  const leather=h.name==='vex'?black:hide;
  box(px,dy,.055,.093,.116,.092,leather);
  box(px,dy+.026,.106,.097,.048,.015,leather);
  box(px,dy+.001,.116,.025,.058,.012,accent);
  box(px,dy,.123,.014,.033,.006,leather);
  orb(px,dy-.019,.13,.005,.005,.004,gold);
 }
 if(h.name==='vex'){
  for(const s of sides){
   bone='calf_'+(s>0?'l':'r');
   orb(s*.17,.476,.123,.079,.092,.041,iron);
   orb(s*.17,.479,.143,.073,.077,.034,black);
   box(s*.17,.514,.173,.054,.006,.005,0xb961f5,0,.65);
  }
 }
 const g=new T.BufferGeometry();
 for(const [key,v,size] of [['position',pos,3],['normal',norm,3],['color',rgb,3],['shine',glow,1],['skinWeight',weights,4]])g.setAttribute(key,new T.Float32BufferAttribute(v,size));
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(bones,4));g.setIndex(indices);
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.59,metalness:.26,side:T.DoubleSide});
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,G,{awPower:h.outfitUniforms.glow,awFade:h.uF,awHit:h.u.uFl,awFill:h.u.uFil,awDissolve:h.u.uDis});
  s.vertexShader='attribute float shine; varying float awLight;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nawLight=shine;');
  s.fragmentShader='varying float awLight;uniform float awPower,awFade,awFill,awDissolve; uniform vec3 awHit;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    if(fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))<max(awFade,awDissolve))discard;
    outgoingLight+=awHit+diffuseColor.rgb*(awLight*awPower+awFill*.78);
    #include <opaque_fragment>`);
 };
 const mesh=new T.SkinnedMesh(g,m);mesh.name=h.name+' / atelier';mesh.bind(h.sk,new T.Matrix4());
 mesh.boundingSphere=new T.Sphere(new T.Vector3(0,1.1,0),3.6);
 mesh.castShadow=mesh.receiveShadow=true;h.root.add(mesh);h.parts.atelier=mesh;
 wireStyle(h,mesh,groups);
 h.atelier=()=>{mask.dispose();m.dispose();g.dispose()};
}
