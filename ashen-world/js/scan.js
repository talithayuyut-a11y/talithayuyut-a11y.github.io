// ของในฉากที่สแกนจากของจริง (Poly Haven, CC0) ย่อและรวมเป็นแผ่นเดียว: หิน หน้าผา ท่อนไม้ ตะเกียง หม้อดิน หีบ ลัง ฯลฯ
import * as T from './three.module.min.js';
import {std} from './pbr.js';
import {shrink} from './lod.js';
import {pic,drop,once} from './lite.js';
import {G,rng,noise,terrainH,pathD,tick} from './world.js';
const TAU=Math.PI*2;export const SP={};
export const SCAN=std({roughness:.95},'propscan',s=>{
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vS;varying vec3 vWP;').replace('#include <begin_vertex>',`#include <begin_vertex>
   vS=uv;{vec4 w_=vec4(transformed,1.);
   #ifdef USE_INSTANCING
   w_=instanceMatrix*w_;
   #endif
   vWP=(modelMatrix*w_).xyz;}`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vS;varying vec3 vWP;uniform sampler2D uPA,uPB,uNoise;uniform highp sampler2D uH;')
  .replace('float AO_=1.;',`float AO_=1.;vec3 pnS_(vec3 N,vec2 uv,vec2 t){vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 s0=dFdx(uv),s1=dFdy(uv);vec3 q1p=cross(q1,N),q0p=cross(N,q0),tg=q1p*s0.x+q0p*s1.x,bt=q1p*s0.y+q0p*s1.y;float d=max(dot(tg,tg),dot(bt,bt));float k=d<=0.?0.:inversesqrt(d);return normalize(tg*k*t.x-bt*k*t.y+N);}`)
  .replace('#include <color_fragment>',`vec4 a_=texture2D(uPA,vS),b_=texture2D(uPB,vS);vec3 nw_=inverseTransformDirection(normalize(vNormal),viewMatrix),al_=pow(a_.rgb,vec3(2.2));float fw_=length(fwidth(vWP)),kd_=clamp(1.6-fw_*110.,0.,1.);
   vec3 an_=abs(nw_);vec2 wu_=an_.y>.6?vWP.xz:an_.x>an_.z?vWP.zy:vWP.xy;vec4 g_=texture(uA,vec3(wu_*2.6,22.)),gb_=texture(uB,vec3(wu_*2.6,22.)),gr_=texture(uA,vec3(wu_*.21+.13,21.));
   al_*=1.+(g_.g-.6)*1.3*kd_;float w1=texture2D(uNoise,vWP.xz*.05+vWP.y*.043).r;al_=mix(vec3(dot(al_,vec3(.3,.59,.11))),al_,.72)*(.92+.5*w1);
   float as_=smoothstep(.40,.95,nw_.y+(gr_.g-.5)*.5+(w1-.5)*.5);al_=mix(al_,vec3(.155,.146,.138)*(.7+.5*gr_.g),as_*.55);al_*=1.-.35*gr_.r*(1.-an_.y);
   float gh_=vWP.y-texelFetch(uH,clamp(ivec2((vWP.xz+1536.)/3.+.5),ivec2(0),ivec2(1024)),0).r,gk_=(1.-smoothstep(-.1,.7,gh_+(gr_.g-.5)*.8))*step(-2.,gh_);al_*=mix(vec3(1.),vec3(.45,.42,.38),gk_*.75);AO_=1.-gk_*.25;
   diffuseColor.rgb*=al_;`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(b_.z+as_*.3,.25,1.);')
  .replace('#include <normal_fragment_maps>','normal=pnS_(normal,vS,(b_.xy*2.-1.)*1.1);normal=normalize(normal+(viewMatrix*vec4((gb_.x-.5)*kd_*.7,0.,(gb_.y-.5)*kd_*.7,0.)).xyz);')});
const D=b=>{if(Uint8Array.fromBase64)return Uint8Array.fromBase64(b).buffer;const s=atob(b),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a.buffer};
export async function load(q){const sf=q>1?'':'s',J=await(await fetch('tex/pp.json')).json(),A=await pic('tex/pa'+sf+'.webp'),B=await pic('tex/pb'+sf+'.webp');
  const tx=i=>{const t=once(new T.Texture(i));t.flipY=false;t.anisotropy=q>1?8:4;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;return t};G.uPA={value:tx(A)};G.uPB={value:tx(B)};
  for(const k in J){const e=J[k],p=new Int16Array(D(e.p)),P=new Float32Array(p.length);for(let i=0;i<p.length;i++)P[i]=p[i]/32767*e.s;const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(D(e.n)),3,true));g.setAttribute('uv',new T.BufferAttribute(new Uint16Array(D(e.u)),2,true));g.setIndex(new T.BufferAttribute(new Uint16Array(D(e.i)),1));g.computeBoundingBox();g.computeBoundingSphere();g.userData.keep=1;SP[k]=g}}
// รวมของในพื้นที่เดียวกันเป็นก้อนเดียว (วาดครั้งเดียว) สองระดับ: ใกล้ละเอียด ไกลเบา ไกลมากไม่วาด   e=[x,y,z,ry,s,rx,rz]
const O=new T.Object3D(),CE=[],LO={};O.rotation.order='YXZ';
const low=(k,f=6)=>LO[k+f]??=shrink(SP[k],SP[k].boundingSphere.radius/f);
function merge(list,lo){let nv=0,ni=0;const gs=list.map(([k])=>{const g=lo?low(k,lo):SP[k];nv+=g.attributes.position.count;ni+=g.index.count;return g});const P=new Float32Array(nv*3),N=new Int8Array(nv*3),U=new Uint16Array(nv*2),I=new Uint32Array(ni),v=new T.Vector3(),nm=new T.Matrix3();let a=0,b=0;
  list.forEach(([k,e],q)=>{const g=gs[q],p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,x=g.index.array;O.position.set(e[0],e[1],e[2]);O.rotation.set(e[5]||0,e[3]||0,e[6]||0);O.scale.setScalar(e[4]||1);O.updateMatrix();nm.getNormalMatrix(O.matrix);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(O.matrix);P[(a+i)*3]=v.x;P[(a+i)*3+1]=v.y;P[(a+i)*3+2]=v.z;v.set(n.array[i*3],n.array[i*3+1],n.array[i*3+2]).applyMatrix3(nm).normalize();N[(a+i)*3]=v.x*127;N[(a+i)*3+1]=v.y*127;N[(a+i)*3+2]=v.z*127}U.set(u.array,a*2);for(let i=0;i<x.length;i++)I[b+i]=x[i]+a;a+=p.count;b+=x.length});
  const o=new T.BufferGeometry();o.setAttribute('position',new T.BufferAttribute(P,3));o.setAttribute('normal',new T.BufferAttribute(N,3,true));o.setAttribute('uv',new T.BufferAttribute(U,2,true));o.setIndex(new T.BufferAttribute(nv<65536?new Uint16Array(I):I,1));o.computeBoundingSphere();return o}
// L=[[ชนิด, e],...]  near=ระยะที่ใช้รุ่นละเอียด  far=ระยะที่เลิกวาด
export function cells(c,L,size,near,far,lo=6,solid=null){const M=new Map();for(const q of L){if(!SP[q[0]])continue;const k=Math.floor(q[1][0]/size)+','+Math.floor(q[1][2]/size);(M.get(k)||M.set(k,[]).get(k)).push(q)}
  for(const l of M.values()){const h=merge(l,0),w=merge(l,lo),m=new T.Mesh(w,SCAN);m.receiveShadow=true;m.castShadow=true;m.userData.lod=1;m.matrixAutoUpdate=false;c.scene.add(m);CE.push({m,h,w,c:h.boundingSphere.center,r:h.boundingSphere.radius,near,far,s:0})}
  if(solid){const by={};for(const[k,e]of L)if(solid(k,e))(by[k]??=[]).push(e);for(const k in by){const m=new T.InstancedMesh(low(k,11),SCAN,by[k].length);by[k].forEach((e,i)=>{O.position.set(e[0],e[1],e[2]);O.rotation.set(e[5]||0,e[3]||0,e[6]||0);O.scale.setScalar(e[4]||1);O.updateMatrix();m.setMatrixAt(i,O.matrix)});m.castShadow=true;c.SM.push(m)}}}
let tk=0;export function update(cam,dt,k=1){if((tk-=dt)>0)return;tk=.2;const p=cam.position;for(const q of CE){const d=Math.max(0,q.c.distanceTo(p)-q.r)/k,s=d<q.near*(q.s==2?1.12:1)?2:d<q.far*(q.s?1.06:1)?1:0;if(s!=q.s||q.i==null){q.i=1;q.s=s;q.m.layers.mask=s?1:0;q.m.geometry=s==2?q.h:q.w}const sh=d<55;if(q.m.castShadow!=sh)q.m.castShadow=sh}}
const slope=(x,z,d=3)=>{const a=(terrainH(x+d,z)-terrainH(x-d,z))/(2*d),b=(terrainH(x,z+d)-terrainH(x,z-d))/(2*d);return[a,b,Math.hypot(a,b)]};
export async function dress(c){const{F,HS,FIRES,CHESTS,piers,SHR,RK,cols,q}=c,r=rng(771),L={},add=(k,x,z,ry=0,s=1,o={})=>{const y=o.y??terrainH(x,z)-(o.d??.03);(L[k]??=[]).push([x,y,z,ry,s,o.rx||0,o.rz||0])},Z=Object.values(F),clear=(x,z,m=4)=>!Z.some(f=>Math.hypot(x-f[0],z-f[1])<f[2]+m)&&!FIRES.some(f=>Math.hypot(x-f[1],z-f[2])<6)&&!CHESTS.some(f=>Math.hypot(x-f[0],z-f[1])<4);
  // หน้าผาจริงแทรกตามไหล่เขาที่ชัน ใกล้ทางที่ผู้เล่นผ่าน
  const CL=[];for(let i=0;i<16000&&CL.length<(q>0?64:40);i++){const x=(r()-.5)*2700,z=(r()-.5)*2700,h=terrainH(x,z);if(h<2.5)continue;const p=pathD(x,z);if(p<14||p>95||!clear(x,z,14))continue;const[a,b,s]=slope(x,z,7);if(s<.62||s>2.1)continue;if(CL.some(e=>Math.hypot(e[0]-x,e[1]-z)<27))continue;const n=Math.hypot(a,b),dx=-a/n,dz=-b/n,k='c2',sc=.85+r()*.6,H=SP[k].boundingBox.max.y*sc,y0=terrainH(x+dx*H*.35,z+dz*H*.35);
      // หลังหน้าผาต้องจมในเนินจริง ไม่งั้นจะเห็นเป็นแผ่นลอย
      const wd=SP[k].boundingBox.max.x*sc*.8;if([0,-1,1].some(e=>terrainH(x-dx*H*.55+dz*wd*e,z-dz*H*.55-dx*wd*e)<y0+H*.48))continue;CL.push([x,z]);(L[k]??=[]).push([x,y0-H*.10,z,Math.atan2(dx,dz)+(r()-.5)*.3,sc,-.10-r()*.10,(r()-.5)*.12])}
  await tick();
  // ป่า: ท่อนไม้ล้ม ตอ รากโผล่ กิ่งแห้ง
  let n=0;for(let i=0;i<9000&&n<(q>0?330:200);i++){const x=(r()-.5)*2600,z=(r()-.5)*2600,h=terrainH(x,z);if(h<1.4||h>150)continue;const p=pathD(x,z);if(p<4.5||p>48||!clear(x,z,3))continue;const[a,b,s]=slope(x,z,2);const t=r(),ry=r()*TAU;
    if(t<.20&&s<.32){const sc=.8+r()*.8,ux=Math.cos(ry),uz=-Math.sin(ry),y1=terrainH(x+ux*1.7*sc,z+uz*1.7*sc),y2=terrainH(x-ux*1.7*sc,z-uz*1.7*sc);add('log',x,z,ry,sc,{y:(y1+y2)/2-.24*sc,rz:Math.atan2(y1-y2,3.4*sc)});n++}
    else if(t<.36&&s<.35){add('stump',x,z,ry,.9+r()*.7,{d:.12});n++}else if(t<.50&&s>.18&&s<.8){add('roots',x,z,Math.atan2(-a,-b),.7+r()*.5,{d:.35,rx:Math.atan(s)*.8});n++}else if(t>=.5&&s<.4){add('sticks',x,z,ry,1+r()*1.1,{d:.04});n++}}
  await tick();
  // หมู่บ้าน: ของใช้ใต้ถุนและหน้าบ้าน
  for(let i=0;i<HS.length;i++){const[hx,hz,a]=HS[i],P=(u,v)=>[hx+Math.cos(a)*u+Math.sin(a)*v,hz-Math.sin(a)*u+Math.cos(a)*v],U=(k,u,v,ry,s,o)=>add(k,...P(u,v),a+ry,s,o);
    U('cpot',-2.2,-1.6,r()*6,1.5);U('cpot',-1.4,-2.1,r()*6,1.15);U('basket',-2.4,.4,r()*6,2.1);U('pot',-3.2,2.9,0,1.7);U('pot',-2.8,3.4,1,1.25);U('bucket',2.6,-2.0,.5,1.1);U('crate',1.5,-2.3,.2,1.1);U('stool',.2,-1.4,.4,2.0);U('stool',-.9,-.5,1.9,1.9);U('barrel',2.9,.2,0,.95);U('spade',3.35,2.3,1.2,1.25,{rx:-.22,y:terrainH(...P(3.35,2.3))-.05});if(i%2){U('ladder',-4.4,-1.2,1.2,1.5);U('crate',1.6,-1.5,-.35,1)}else{U('basket',-1.7,1.3,2,1.7);U('barrel',2.2,1.1,1,.9)}U('sticks',3.6,-1.8,.3,1.2);U('sticks',3.7,-1.4,.5,1.1)}
  // ท่าเรือ
  for(const[x,z,a]of piers){const X=x-Math.sin(a)*24,Y=z-Math.cos(a)*24;if(terrainH(X,Y)>.8){add('barrel',X+1.8,Y+.4,0,1);add('barrel',X+2.6,Y+1.0,1,1);add('crate',X+2.3,Y-.8,.4,1.25);add('basket',X-1.9,Y,0,2)}}
  // ศาล: เครื่องบูชาทองเหลือง
  for(const s of SHR){for(let k=0;k<4;k++){const e=k*TAU/4+.4,X=s.x+Math.cos(e)*2.7,Y=s.z+Math.sin(e)*2.7;add(k%2?'bpot':'vase',X,Y,e,k%2?1.4:2.6,{y:s.y+1.45})}}
  await tick();
  // เยาวราช: ของบนทางเท้าและถนน
  {const[cx,cz,,h]=F.yao,g=h+.22,W=(k,x,z,ry=0,s=1,o={})=>add(k,cx+x,cz+z,ry,s,{y:g,...o});for(const e of[-1,1]){const f=e>0?Math.PI:0,wz=e*8.55;
      for(const[x,k,s,dy]of[[-32,'bin',1.05],[-30.6,'bag',1.15],[-30.1,'bag',.95],[-24.4,'pcrate',1.15],[-24.4,'pcrate',1.15,.29],[-23.8,'box',1.1],[-14,'ubox',1.15],[-11.2,'box',1.2],[-10.8,'box',.95],[-6.2,'bag',1.1],[-5.7,'bag',1.2],[-5.1,'bin',1],[2.6,'gas',1.1],[3.1,'gas',1.1],[5,'pcrate',1.15],[5.02,'pcrate',1.15,.29],[5,'pcrate',1.15,.58],[12.2,'tyre',1],[15.6,'box',1.3],[19.4,'bin',1.05],[20.4,'bag',1.2],[24,'ubox',1.15],[27.6,'crate',1.2],[29,'cpot',1.4]])if(!(e>0&&Math.abs(x)<3.4)||k!='gas')W(k,x+(e>0?1.3:0),wz+(k=='ubox'?e*.15:0),f+(r()-.5)*.5,s,{y:g+(dy||0),...(k=='tyre'?{rx:-.25*e}:{})});
      for(const x of[-26.2,-18.7,10.1,-29.3,0,11.9]){const z=e*(6.95+r()*.3);if((e>0)==(x<-20||x==10.1||x==-18.7))W('chair',x+(r()-.5),z,r()*6,1)}
      for(let x=-27;x<30;x+=11.5)W('air',x+r()*2,e*8.86,f,1.0,{y:g+4.1+r()*.8});for(const x of[-28.5,-11.6,5.8,23])W('chan',x,e*8.05,0,.85,{y:g+2.65})}
    for(const x of[-18,4.5,22])W('hole',x,(x>0?-1:1)*1.6,0,1.05,{y:h+.075});W('bar',34.2,-2.2,1.35,1.1,{y:h+.02});W('bar',34.6,.4,1.7,1.1,{y:h+.02});W('bar',-34.4,2.6,1.5,1.1,{y:h+.02});W('tyre',33.2,2.2,0,1,{y:h+.15,rx:Math.PI/2});W('tyre',-33.2,4.4,0,1.05,{y:h+.15,rx:Math.PI/2});W('tyre',-33.2,4.4,.5,1.05,{y:h+.31,rx:Math.PI/2});
    for(const[x,z,a]of[[-15.6,4.95,Math.PI-.04],[2.2,-4.95,.06]]){W('car',x,z,a+Math.PI/2,1,{y:h+.09});for(const k of[-1,0,1])cols.push([cx+x+Math.cos(a)*1.35*k,cz+z-Math.sin(a)*1.35*k,.95,h+1.5])}}
  G.SCL=L;const pick=t=>Object.entries(L).filter(([k])=>t.test(k)).flatMap(([k,l])=>l.map(e=>[k,e]));
  const CLF=/^(c1|c2|f1)$/,WD=/^(log|stump|roots|sticks)$/;for(const q of pick(CLF))cells(c,[q],1e6,70,1100,9,()=>1);cells(c,pick(WD),70,26,120,5,k=>k=='log'||k=='stump');
  cells(c,Object.entries(L).filter(([k])=>!CLF.test(k)&&!WD.test(k)).flatMap(([k,l])=>l.map(e=>[k,e])),26,15,95,6,k=>k=='bar'||k=='barrel'||k=='ubox');
  return Object.fromEntries(Object.entries(L).map(([k,l])=>[k,l.length]))}
