// ควายน้ำ: ปั้นด้วยสนามระยะ มีกระดูก 25 ชิ้น ขาสี่ท่อนวางเท้าติดพื้นด้วย IK
import {Lod} from './lod.js';
import * as T from './three.module.min.js';
import {std} from './pbr.js';
import {terrainH} from './world.js';
const {sin,cos,abs,min,max,atan2,sqrt,acos,PI,exp,hypot}=Math,TAU=PI*2,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,lp=(a,b,k)=>a+(b-a)*k,sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},fr=x=>x-Math.floor(x);
let PR=null;const mats={};
const mat=calf=>mats[calf?1:0]??=std({vertexColors:true,roughness:calf?.82:.66,color:calf?0xffffff:0xffffff},'ox'+(calf?1:0),s=>{
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vO;uniform sampler2D uNoise;').replace('#include <color_fragment>',`#include <color_fragment>
  {vec3 w_=abs(normalize(vNormal))+.1;w_/=w_.x+w_.y+w_.z;vec4 a_=texture2D(uNoise,vO.zy*1.7)*w_.x+texture2D(uNoise,vO.xz*1.7)*w_.y+texture2D(uNoise,vO.xy*1.7)*w_.z;vec4 b_=texture2D(uNoise,vO.zy*vec2(3.1,7.5));diffuseColor.rgb*=(.62+.75*a_.g)*(.80+.40*b_.r);${calf?'diffuseColor.rgb=diffuseColor.rgb*vec3(2.5,1.75,1.25)+vec3(.012,.006,.0);':''}}`)});
const loadOx=()=>PR??=(async()=>{const d=window.__chr?.ox?JSON.parse(await window.__chr.ox()):await(await fetch('chr/ox.json')).json(),s=atob(d.d),u=new Uint8Array(s.length);for(let i=0;i<u.length;i++)u[i]=s.charCodeAt(i);const n=d.n,o=d.o,b=u.buffer;
  const p=new Float32Array(n*3),q=new Int16Array(b,0,n*3);for(let i=0;i<n*3;i++)p[i]=q[i]/8000;const c=new Float32Array(n*3);for(let i=0;i<n*3;i++)c[i]=(u[o[2]+i]/255)**2.2;
  const at={position:new T.BufferAttribute(p,3),normal:new T.BufferAttribute(new Int8Array(b,o[1],n*3),3,true),color:new T.BufferAttribute(c,3),skinIndex:new T.BufferAttribute(new Uint8Array(b,o[3],n*4),4),skinWeight:new T.BufferAttribute(new Uint8Array(b,o[4],n*4),4,true)},ix=new Uint16Array(b,o[5],d.t*3),r=d.r;
  const mk=L=>{const g=new T.BufferGeometry();for(const k in at)g.setAttribute(k,at[k]);const a=[];for(const i of L)for(let j=r[i];j<r[i+1];j++)a.push(ix[j]);g.setIndex(a);g.boundingSphere=new T.Sphere(new T.Vector3(0,1,.2),2.2);return g};
  const G=mk([0,1,2,3,4,5]),C=mk([0,2,3,4]);return{b:d.b,g:G,c:C,lg:Lod.skin(G,[20,70]),lc:Lod.skin(C,[14,48])}})().catch(e=>{PR=null;console.warn('ox',e);return null});
const LG=['fr','fl','hr','hl'];
function build(g,d,calf){const B={},L=[];d.b.forEach((b,i)=>{const n=new T.Bone(),p=b[1]>=0?d.b[b[1]]:null;n.name=b[0];n.position.set(b[2]-(p?p[2]:0),b[3]-(p?p[3]:0),b[4]-(p?p[4]:0));n.userData.p=n.position.clone();if(p)L[b[1]].add(n);B[b[0]]=n;L.push(n)});
  const m=new T.SkinnedMesh(calf?d.c:d.g,mat(calf));m.add(L[0]);m.castShadow=m.receiveShadow=true;g.updateMatrixWorld(true);m.bind(new T.Skeleton(L,d.b.map(b=>new T.Matrix4().makeTranslation(-b[2],-b[3],-b[4]))),new T.Matrix4());m.frustumCulled=true;g.add(m);
  if(calf){B.head.scale.setScalar(1.14);for(const k of LG)B[k+'0'].scale.setScalar(1.0)}
  // ขาแต่ละข้าง: จุดต่อ (z,y) ความยาว และมุมพัก วัดจากแนวดิ่ง หน้าเป็นบวก
  const legs=LG.map(k=>{const J=[0,1,2,3].map(i=>d.b.find(b=>b[0]==k+i)),q=[...J.map(b=>[b[4],b[3]]),[J[3][7],J[3][6]]],l=[],a=[];for(let i=0;i<4;i++){const z=q[i+1][0]-q[i][0],y=q[i+1][1]-q[i][1];l.push(hypot(z,y));a.push(atan2(z,-y))}return{b:J.map(b=>B[b[0]]),S:q[0],H:q[4],l,a,f:k[0]=='f'}});
  g.userData.B=B;g.userData.lg=legs;g.userData.m=m;g.userData.lod=calf?d.lc:d.lg}
// ควายไกล: โมเดลเบาลงสองขั้น ไกลมากไม่วาดและไม่คิดท่า · คืน true เมื่อไม่ต้องขยับ
export function oxFar(g,p,k){const U=g.userData,m=U.m;if(!m)return false;const d=g.position.distanceTo(p)/k,s=g.scale.x,l=d>70*s?2:d>20*s?1:0;m.visible=d<430*s;const e=U.lod[l];if(m.geometry!==e)m.geometry=e;if(!m.visible)return true;U.sk=((U.sk||0)+1)&3;return d>130*s&&U.sk!=0}
export function buffalo(calf){const g=new T.Group(),hd=new T.Group();if(calf)g.scale.setScalar(.6);g.userData={head:hd,legs:LG,calf};loadOx().then(d=>d&&build(g,d,calf));return g}
const OW=[.75,.25,.5,0],OG=[.62,.50,.12,0]; // จังหวะเท้า เดิน / ควบ : หน้าขวา หน้าซ้าย หลังขวา หลังซ้าย
export function ox(g,v,dt,t,idle){const U=g.userData,B=U.B;if(!B)return;const s=g.scale.x;v=abs(v)/s;const o=U.ox??={ph:Math.random(),v:0,g:0,o:[...OW],k:Math.random()*9,gz:0};o.v+=(v-o.v)*(1-exp(-9*dt));const Fr=v*v*s/9.8,m=sm(.05,.6,o.v);o.g+=((Fr>1.9?1:0)-o.g)*(1-exp(-4*dt));
 const lam=max(1.05,2.35*max(Fr,.02)**.3),ex=lp(.72,.92,o.g),du=min(lp(.64,.34,o.g),ex/lam),half=du*lam/2,dp=v*dt/lam;o.ph=fr(o.ph+dp);const P=o.ph*TAU,w=m*(1-o.g),r=m*o.g,br=sin(t*1.3)*.006*(1-m*.5);
 // ลำตัว: ขึ้นลง ก้มเงย โยกตามสะโพก
 const by=br-.030*w-.05*r+.016*w*cos(2*P-2.2)+.08*r*cos(P-.9),pit=.014*w*sin(2*P)+.095*r*cos(P-2.5),rol=.036*w*cos(P-TAU*.32)+(1-m)*sin(t*.4)*.01,yaw=.030*w*sin(P-TAU*.32);
 U.by=by*s;B.body.position.y=B.body.userData.p.y+by;B.body.rotation.set(pit,yaw,rol);B.chest.rotation.set(-.6*pit-.05*r*cos(P-1.2),-1.7*yaw,-1.5*rol);
 const gz=o.gz+=((idle?sm(.25,.6,sin(t*.17+o.k)):0)*(1-m)-o.gz)*(1-exp(-1.6*dt)),ch=sin(t*6.5)*gz;
 B.neck.rotation.set(-.4*pit+w*(.10+.050*cos(2*P-1.1))+r*(.05-.12*cos(P-2.2))+gz*.86+(1-m)*sin(t*.7)*.03,(1-m)*(1-gz)*sin(t*.31+o.k)*.28+gz*sin(t*.4)*.18,0);B.head.rotation.set(-w*(.03+.035*cos(2*P-1.7))+r*.10*cos(P-2.4)+gz*.30+ch*.02,(1-m)*(1-gz)*sin(t*.31+o.k+.3)*.18,(1-m)*sin(t*1.1)*.025+ch*.02);
 const cy=cos(g.rotation.y),sy=sin(g.rotation.y),near=1;const e1=max(0,sin(t*.9+o.k))**20,e2=max(0,sin(t*.7+o.k*2))**20;B.er.rotation.set(0,-.35*e1*sin(t*22)-.12,-.18*sin(t*1.1)-w*.08*sin(2*P));B.el.rotation.set(0,.35*e2*sin(t*22)+.12,.18*sin(t*1.3)+w*.08*sin(2*P));
 const sw=sin(t*1.5+o.k)*(.22+.25*sm(.3,.9,sin(t*.4+o.k)))+w*.12*sin(P);B.t0.rotation.set(-.05-r*.7,0,sw*.5);B.t1.rotation.set(.04-r*.25,0,sw*.8+.1*cos(t*1.5+o.k));B.t2.rotation.set(0,0,sw*.9+.2*cos(t*1.5+o.k-.6));
 for(let i=0;i<4;i++){o.o[i]+=cl((o.g>.5?OG:OW)[i]-o.o[i],-dp*.5,dp*.5);const q=fr(o.ph-o.o[i]);let z,h=0,f=0,rl=0;if(q<du){z=half-q*lam;rl=sm(.70,1,q/du)}else{const u=(q-du)/(1-du),u2=u*u,u3=u2*u,mm=-min(.7,(1-du)*lam*.4);z=(2*u3-3*u2+1)*-half+(3*u2-2*u3)*half+(u3-2*u2+u)*mm+(u3-u2)*mm*.6;h=sin(PI*u**.80);f=h;rl=(1-sm(0,.35,u))}
  const L=U.lg[i],F=L.f,py=(F?-1:1)*0;z*=m;h*=m*lp(.15,.27,o.g);f*=m;rl*=m;
  // สะโพก/ไหล่จริงหลังลำตัวขยับ
  const pz=L.S[0]+.75,yo=L.S[1]-1.36,bpt=F?pit*.4-.05*r*cos(P-1.2):pit,Sz=L.S[0]-pit*yo*-1*0+pit*yo,Sy=L.S[1]+by-pit*pz,Tz=L.H[0]+z;let Ty=h;if(near&&abs(g.rotation.x)<.001){const wx=(L.b[0].name[1]=='r'?-.26:.26)*s,wz=Tz*s,gy=cl((terrainH(g.position.x+wx*cy+wz*sy,g.position.z-wx*sy+wz*cy)-g.position.y)/s,-.34,.34);L.gy=(L.gy||0)+(gy-(L.gy||0))*(1-exp(-14*dt));Ty+=L.gy}
  const l=L.l,a=L.a,sa=atan2(Tz-Sz,Sy-Ty)-atan2(L.H[0]-L.S[0],L.S[1]);const a0=a[0]+sa*(F?.62:.80)+f*(F?.20:.34),a3=a[3]-(F?1.25:1.05)*f-rl*.55,Ez=Sz+l[0]*sin(a0),Ey=Sy-l[0]*cos(a0),Fz=Tz-l[3]*sin(a3),Fy=Ty+l[3]*cos(a3);
  let dz=Fz-Ez,dy=Ey-Fy,D=hypot(dz,dy);const mx=(l[1]+l[2])*.997;D=min(max(D,abs(l[1]-l[2])+.03),mx);const c=atan2(dz,dy),x=acos(cl((l[1]*l[1]+D*D-l[2]*l[2])/(2*l[1]*D),-1,1)),y=acos(cl((l[2]*l[2]+D*D-l[1]*l[1])/(2*l[2]*D),-1,1)),sg=F?1:-1,a1=c+sg*x,a2=c-sg*y;
  const R0=-(a0-a[0]),R1=-(a1-a[1]),R2=-(a2-a[2]),R3=-(a3-a[3]);L.b[0].rotation.set(R0-bpt,0,-rol*(F?-.5:1));L.b[1].rotation.x=R1-R0;L.b[2].rotation.x=R2-R1;L.b[3].rotation.x=R3-R2}}
