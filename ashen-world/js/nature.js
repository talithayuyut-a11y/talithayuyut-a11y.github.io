// ธรรมชาติ: หญ้าเป็นกอ ต้นไม้มีกิ่งจริง ใบจากโมเดล 3 มิติที่เรนเดอร์เป็นลาย (tex/nat.webp 4x4 ช่อง)
// แถว 0 หญ้าเขียว หญ้ามีรวง ไม้พุ่มดอก หญ้าแห้ง · แถว 1 ช่อใบ 2 แบบ หางนกยูง สน · แถว 2 ทางมะพร้าว (กว้าง 2) เปลือกไม้ เปลือกมะพร้าว · แถว 3 ภาพต้นไม้ไกล 4 ชนิด
import * as T from './three.module.min.js';
import {G,N,CELL,HALF,H,COL,rng,clamp,lerp,ss,patch,THRU} from './world.js';
import {XL} from './pbr.js';
import {LITE,once} from './lite.js';
export const NAT=new T.Texture();NAT.flipY=false;NAT.colorSpace=T.SRGBColorSpace;NAT.minFilter=T.LinearMipmapLinearFilter;NAT.anisotropy=8;
export const natReady=new Promise(r=>{const i=new Image();i.onload=()=>{once(NAT).image=i;NAT.needsUpdate=true;r()};i.onerror=()=>{console.error('nat.webp');r()};i.src=LITE?'tex/nats.webp':'tex/nat.webp'});
const NOFLIP=s=>s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;');
// ขอบใบเนียน: ใช้จุดย่อยของ MSAA แทนการตัดขอบแข็ง และชดเชยความทึบเมื่อย่อเล็ก
const EDGE=(q,cut,sp)=>`{float ml_=max(0.,log2(max(length(dFdx(vMapUv)),length(dFdy(vMapUv)))*2048.));float a_=diffuseColor.a*(1.+ml_*.24);${sp?`{vec3 gn_=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));a_*=${sp>1?'smoothstep(.05,.24,abs(dot(gn_,normalize(vViewPosition))))':'mix(1.,smoothstep(.10,.34,abs(dot(gn_,normalize(vViewPosition)))),lf_)'};}`:''}${q?`float fw_=max(fwidth(a_),.08);a_=clamp((a_-${cut})/fw_+.5,0.,1.);if(a_<.05)discard;diffuseColor.a=a_;`:`if(a_<${cut})discard;diffuseColor.a=1.;`}}`;
const soft=(m,q)=>{if(!q)return m;m.alphaToCoverage=true;m.blending=T.CustomBlending;m.blendSrc=T.OneFactor;m.blendDst=T.ZeroFactor;m.blendSrcAlpha=T.ZeroFactor;m.blendDstAlpha=T.OneFactor;return m};

// ---------- หญ้า ----------
export function grassMaps(){const ht=new T.DataTexture(H,N,N,T.RedFormat,T.FloatType);ht.needsUpdate=true;const ct=new T.DataTexture(COL,N,N);ct.magFilter=T.LinearFilter;ct.minFilter=T.LinearFilter;ct.needsUpdate=true;G.uH={value:ht};G.uC={value:ct}}
// S = ช่องที่ปูรอบผู้เล่น (ม.)  far = กอไกล (เริ่มโผล่ที่ in0..in1)
export function makeGrass(count,S,q,far){if(!count)return null;
  const p=[],uv=[],ix=[],nm=[],nq=far?2:3,rows=far?1:2,W=far?.95:.55,HH=far?.80:.60;
  for(let k=0;k<nq;k++){const a=k*Math.PI/nq+.3,c=Math.cos(a),s=Math.sin(a),off=far?0:.13,b=p.length/3;for(let r=0;r<=rows;r++){const v=r/rows,l=off+v*v*.12;for(const e of[-1,1]){p.push(c*W*e-s*l,HH*v,s*W*e+c*l);uv.push(e*.5+.5,v);const nx=c*e*.35-s*.25*v,nz=s*e*.35+c*.25*v,L=Math.hypot(nx,1,nz);nm.push(nx/L,1/L,nz/L)}}for(let r=0;r<rows;r++){const o=b+r*2;ix.push(o,o+1,o+2,o+1,o+3,o+2)}}
  const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('normal',new T.Float32BufferAttribute(nm,3));g.setIndex(ix);
  const r=rng(far?9:5),o=new Float32Array(count*4);for(let i=0;i<count;i++){o[i*4]=r()*S;o[i*4+1]=r()*S;o[i*4+2]=r();o[i*4+3]=r()}g.setAttribute('aO',new T.InstancedBufferAttribute(o,4));g.instanceCount=count;
  const m=soft(patch(new T.MeshLambertMaterial({map:NAT,alphaTest:.3,side:T.DoubleSide}),s=>{NOFLIP(s);
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
      attribute vec4 aO;uniform highp sampler2D uH;uniform sampler2D uC,uNoise;uniform vec3 uPl;uniform vec2 uGd;uniform sampler2D uCv;uniform float uTime,uWind;varying vec3 vG;varying float vTip;
      float hf(ivec2 i){return texelFetch(uH,i,0).r;}
      vec3 hG(vec2 w){vec2 f=(w+${HALF.toFixed(1)})/${CELL.toFixed(1)};ivec2 i=ivec2(floor(f));f=fract(f);float a=hf(i),b=hf(i+ivec2(1,0)),c=hf(i+ivec2(0,1)),d=hf(i+ivec2(1,1));return f.x+f.y<1.?vec3(a+(b-a)*f.x+(c-a)*f.y,(b-a)/${CELL.toFixed(1)},(c-a)/${CELL.toFixed(1)}):vec3(d+(c-d)*(1.-f.x)+(b-d)*(1.-f.y),(d-c)/${CELL.toFixed(1)},(d-b)/${CELL.toFixed(1)});}`)
     .replace('#include <begin_vertex>',`const float S=${S.toFixed(1)};vec2 ctr=cameraPosition.xz+uGd*S*${far?'.30':'.34'},w=ctr+mod(aO.xy-ctr,S)-S*.5;vec3 hg=hG(w);
      vec4 cc=textureLod(uC,(w+${HALF.toFixed(1)})/${CELL.toFixed(1)}/${N.toFixed(1)}+${(.5/N).toFixed(6)},0.);
      float cv_=textureLod(uCv,(w+${HALF.toFixed(1)})/${CELL.toFixed(1)}/${N.toFixed(1)}+${(.5/N).toFixed(6)},0.).r;float dd=length(w-uPl.xz),de=length(w-ctr),cd=distance(cameraPosition,vec3(w.x,hg.x+.5,w.y)),r1=fract(aO.w*53.7),r2=fract(aO.w*91.3);
      float cv=textureLod(uNoise,w*.035,0.).b,pt=textureLod(uNoise,w*.017+.3,0.).r;
      float k=(1.-smoothstep(118.,172.,hg.x)*smoothstep(640.,430.,length(w-vec2(-60.,-700.))))*step(aO.z,cc.a*1.05)*smoothstep(S*.5,S*.40,de)*(1.-.55*cv_)*(.62+.62*aO.w)*(.78+.5*pt)*(1.-.92*smoothstep(${far?'.55,.95':'.85,1.30'},length(hg.yz)))*${far?`smoothstep(${far[0].toFixed(1)},${far[1].toFixed(1)},length(w-cameraPosition.xz))`:'smoothstep(1.6,4.5,cd)'};
      k*=step(.34,k)*(1.-smoothstep(.62,.90,(cameraPosition.y-hg.x-.4)/max(cd,.1)));float dry=smoothstep(.96,1.22,cc.r/max(cc.g,.01));
      float tl=r1<dry*.85+.03?3.:r1>.96-.26*smoothstep(.58,.76,cv)?1.:r2>.95-.40*smoothstep(.62,.74,pt)?2.:0.;
      if(tl==0.||tl==3.)k*=${far||!q?'1.':'smoothstep(6.,13.,cd)'};else k*=${far||!q?'1.':'step(.35,fract(aO.z*37.))'};if(tl==2.)k*=.82;if(tl==1.)k*=1.12;
      float an=aO.w*6.28;mat2 R=mat2(cos(an),-sin(an),sin(an),cos(an));vec3 transformed=position*k;transformed.xz=R*transformed.xz*(r2>.5?1.:1.18);
      {vec3 n_=objectNormal;n_.xz=R*n_.xz-hg.yz*.8;vNormal=normalize(normalMatrix*normalize(n_));}
      float ty=uv.y;vTip=ty;vMapUv=vec2((tl+mix(.012,.988,r2>.5?uv.x:1.-uv.x))*.25,(1.-mix(.004,tl==0.?.86:.985,ty))*.25);if(tl==0.)transformed.y*=.88;
      float gust=textureLod(uNoise,w*.012-vec2(uTime*.05,uTime*.02),0.).r,yy=ty*ty*.42;
      vec2 bend=vec2(.9,.4)*(gust-.25)*uWind*1.5+vec2(sin(uTime*2.6+w.x+position.x*2.),cos(uTime*2.1+w.y+position.z*2.))*.07*(uWind+.3);
      vec2 aw=w-uPl.xz;float pu=smoothstep(1.5,.35,dd)*step(abs(uPl.y-hg.x),1.2);bend+=normalize(aw+.001)*pu*1.1;k*=1.-.45*pu;
      transformed.xz+=bend*yy*k;transformed.y-=dot(bend,bend)*.35*yy*k+pu*ty*.22;transformed.y+=hg.x-.075+dot(hg.yz,transformed.xz);transformed.xz+=w;
      vec3 b0=pow(cc.rgb,vec3(2.2));vec3 mc=tl==3.?vec3(.120,.088,.070):tl==1.?vec3(.090,.066,.053):vec3(.052,.039,.034);
      vec3 hu=b0/mc;float lu=dot(b0,vec3(.3,.6,.1))/dot(mc,vec3(.3,.6,.1));vG=mix(vec3(lu),hu,tl==2.?.25:${far?'.8':'.66'});vG*=min(1.,1.5/max(vG.r,max(vG.g,vG.b*.5)))*(${far?'1.0+.30':'.92+.42'}*r1)*vec3(.80,.74,.70)*(tl==1.||tl==3.?vec3(.74,.74,.72):vec3(1.));
      vG*=1.+max(gust-.5,0.)*uWind*1.2*ty;`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vG;varying float vTip;uniform vec4 uXv;uniform vec3 uXk;').replace('#include <map_fragment>',`vec4 tx_=texture2D(map,vMapUv);diffuseColor=vec4(tx_.rgb*vG*mix(${far?'.74':q>1?'.62':'.44'},${q>1?'1.40':q>0?'1.08':'.84'},smoothstep(0.,.75,vTip)),tx_.a*smoothstep(.0,.16,vTip-.10*abs(sin(vMapUv.x*190.)*sin(vMapUv.x*71.+1.))));`).replace('#include <alphatest_fragment>',EDGE(q>0,'.36',2)).replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+XL);THRU(s,'.16*(.25+vTip*1.1)')},'gr3'+S+(far?'f':'')+(q>0?1:0)),q>0);
  return gmesh(g,m)}

// ---------- ต้นไม้ ----------
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),UP=V(0,1,0);
class Tree{
  constructor(ctr,ry=1){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[];this.ctr=ctr;this.ry=ry}
  v(p,n,u,v,c){this.p.push(p.x,p.y,p.z);this.n.push(n.x,n.y,n.z);this.u.push(u,v);this.c.push(...c);return this.p.length/3-1}
  // ท่อตามเส้น มีหน้าตัดตั้งฉากกับแนวกิ่ง
  tube(P,R,seg,bk=0,col=[1,1,1],rep=1.4){let X=V(1,0,.2),pr=null,s0=0;for(let k=0;k<P.length;k++){const t=P[Math.min(k+1,P.length-1)].clone().sub(P[Math.max(k-1,0)]).normalize();X=X.sub(t.clone().multiplyScalar(X.dot(t))).normalize();const Y=t.clone().cross(X);if(k)s0+=P[k].distanceTo(P[k-1]);const f=s0/rep%2,vv=(f>1?2-f:f),row=[];for(let s=0;s<=seg;s++){const a=s/seg*6.2832,n=X.clone().multiplyScalar(Math.cos(a)).addScaledVector(Y,Math.sin(a)),w=k==0&&!bk?1+.28*Math.max(0,Math.sin(a*4+1)):1;const d=lerp(.62,1,clamp((P[k].y+.2)/1.6,0,1));row.push(this.v(P[k].clone().addScaledVector(n,R[k]*w),n,(bk?.753:.503)+s/seg*.244,.503+vv*.244,[col[0]*d,col[1]*d,col[2]*d]))}if(pr)for(let s=0;s<seg;s++)this.i.push(pr[s],pr[s+1],row[s],pr[s+1],row[s+1],row[s]);pr=row}}
  shade(p){const d=p.clone().sub(this.ctr);d.y/=this.ry;const l=d.length();return{n:d.multiplyScalar(1/Math.max(l,.01)).add(V(0,.45,0)).normalize(),l}}
  // ช่อใบ: โคนที่ b ชี้ไปทาง d กว้าง/ยาว s ลายช่อง (tx,ty)
  spray(b,d,side,s,tx,ty,col,R,bend=.22,w=.92,two=1){d=d.clone().normalize();const S=side.clone().sub(d.clone().multiplyScalar(side.dot(d))).normalize(),Nn=S.clone().cross(d);let pr=null;const m=two?2:1;for(let k=0;k<=m;k++){const t=k/m,row=[];for(const e of[-1,1]){const p=b.clone().addScaledVector(d,s*t).addScaledVector(S,s*.5*w*e).addScaledVector(Nn,-Math.abs(e)*s*.07*t);p.y-=bend*s*t*t;const h=this.shade(p),q=lerp(.40,1.12,ss(.30,1.02,h.l/R))*lerp(.80,1.06,clamp((p.y-this.ctr.y)/(R*this.ry)*.5+.5,0,1));row.push(this.v(p,h.n,(tx+.5+e*.488)*.25,(ty+1-t*.985-.006)*.25,[col[0]*q,col[1]*q,col[2]*q]))}if(pr)this.i.push(pr[0],pr[1],row[0],pr[1],row[1],row[0]);pr=row}}
  // ทางมะพร้าว: พับกลางเป็นตัว V โค้งลงตามน้ำหนัก
  frond(o,yaw,el,L,w,seg,g,col){let p=o.clone(),a=el;const h=V(Math.cos(yaw),0,Math.sin(yaw)),S=V(-h.z,0,h.x);let pr=null;for(let k=0;k<=seg;k++){const t=k/seg,d=h.clone().multiplyScalar(Math.cos(a)).addScaledVector(UP,Math.sin(a)),U=S.clone().cross(d);if(U.y<0)U.negate();const fo=.30+.35*t,row=[-1,0,1].map(e=>{const q=p.clone().addScaledVector(S,e*w*.5*Math.cos(fo)).addScaledVector(U,-Math.abs(e)*w*.5*Math.sin(fo)),n=U.clone().addScaledVector(S,e*.35).add(V(0,.5,0)).normalize(),c=e?1.04:.9;return this.v(q,n,.004+.492*t,.625+e*.121,[col[0]*c,col[1]*c,col[2]*c])});if(pr)for(let j=0;j<2;j++)this.i.push(pr[j],pr[j+1],row[j],pr[j+1],row[j+1],row[j]);pr=row;p=p.addScaledVector(d,L/seg);a-=g/seg*(.6+.9*t)}}
  geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setIndex(this.i);return g}}
const curve=(a,b,c,n)=>{const o=[];for(let k=0;k<=n;k++){const t=k/n,q=1-t;o.push(V(q*q*a.x+2*q*t*b.x+t*t*c.x,q*q*a.y+2*q*t*b.y+t*t*c.y,q*q*a.z+2*q*t*b.z+t*t*c.z))}return o};
const taper=(a,b,n,p=1)=>Array.from({length:n+1},(_,k)=>lerp(a,b,Math.pow(k/n,p)));
// ไม้ใหญ่และหางนกยูง: ลำต้น → กิ่งใหญ่ → กิ่งย่อย → ช่อใบ
function broad(f,o){const r=rng(o.seed),lo=f==1,ctr=V(0,o.cy,0),t=new Tree(ctr,o.ry/o.R),bk=o.bark,fk=V(.10,o.fork,.05);
  const tr=[V(0,-1,0),V(0,.02,0),V(.03,.45,0),V(.08,1.15,.03),fk.clone().lerp(V(.02,1.2,.02),.35),fk];t.tube(tr,[.80,.60,.40,.32,.29,.27].map(x=>x*o.th),lo?5:10,0,bk);
  const nL=o.limbs,ends=[];for(let i=0;i<nL;i++){const top=i==nL-1,a=i*6.2832/(nL-1)+r()*.55,d=top?.35:o.R*(.62+.2*r()),y=top?o.cy+o.ry*.62:o.cy+o.ry*(-.12+.42*r()),e=V(Math.cos(a)*d,y,Math.sin(a)*d),c=V(Math.cos(a)*d*.30,lerp(fk.y,y,o.arch),Math.sin(a)*d*.30),n=lo?3:6,P=curve(fk.clone().addScaledVector(UP,-.12),c,e,n);t.tube(P,taper(.19*o.th*(top?.8:1),.045,n,.75),lo?3:6,0,bk);
    const m=lo?2:6;for(let k=0;k<m;k++){const u=.42+.58*(k+.5*r())/(m-1||1),j=Math.min(P.length-1.001,u*(P.length-1)),b=P[j|0].clone().lerp(P[(j|0)+1],j%1),dir=b.clone().sub(ctr);dir.y=dir.y*.6+o.R*.22;dir.normalize().add(V(r()-.5,r()*.5-.1,r()-.5).multiplyScalar(1.15)).normalize();const L=o.tw*(.75+.5*r()),q=b.clone().addScaledVector(dir,L);if(!lo)t.tube([b,b.clone().lerp(q,.5).add(V(0,.05,0)),q],[.045,.028,.012],3,0,bk);ends.push([b,q,dir])}}
  const S=o.leaf*(lo?1.62:1),card=(b,d,s)=>{const sd=V(r()-.5,(r()-.5)*.55,r()-.5),k=o.pick(r,b),c=o.tint(r,k);t.spray(b,d,sd,s,k,1,c,o.R,.16+.2*r(),.98,!lo)};
  for(const[b,q,d]of ends){const n=lo?1:2;for(let k=0;k<n;k++){const p=b.clone().lerp(q,lo?.4:.25+.5*k),e=d.clone().add(V(r()-.5,r()*.6-.2,r()-.5).multiplyScalar(1.3));card(p,e,S*(.85+.35*r()))}}
  // เปลือกพุ่ม: ช่อใบเรียงบนผิวทรงพุ่มให้เต็ม แหว่งเป็นช่องบ้าง
  const n=lo?o.shell*.36|0:o.shell;for(let k=0;k<n;k++){const y=1-1.62*(k+.5)/n,a=k*2.39996+r()*.5,q=Math.sqrt(Math.max(0,1-y*y)),lump=.86+.16*Math.sin(a*3+y*4+o.seed)+.08*Math.sin(a*5-y*7),d=V(Math.cos(a)*q,y,Math.sin(a)*q),b=V(d.x*o.R*lump*.86,o.cy+d.y*o.ry*lump*.86,d.z*o.R*lump*.86),e=V(d.x*.62+(r()-.5)*1.1,.34+d.y*.30+(r()-.5)*.8,d.z*.62+(r()-.5)*1.1);b.addScaledVector(e.clone().normalize(),-S*.42);card(b,e,S*(.85+.4*r()))}
  return t.geo()}
const vary=(r,a,b)=>{const k=a+(b-a)*r();return[k*(.94+.16*r()),k,k*(.86+.2*r())]};
const KIND=[
 f=>broad(f,{seed:11,R:3.75,cy:5.45,ry:2.75,fork:2.15,limbs:8,th:1.15,arch:.55,tw:1.15,leaf:1.68,shell:12,bark:[.95,.9,.85],pick:r=>r()<.55?0:1,tint:r=>vary(r,.78,1.15)}),
 f=>{const lo=f==1,r=rng(23),t=new Tree(V(1.75,6.6,0),1),P=[V(0,-1,0),V(.02,.05,0),V(.06,.5,0),V(.20,1.7,0),V(.46,3.2,.02),V(.85,4.7,.03),V(1.3,6.1,.02),V(1.72,7.15,0)];t.tube(lo?P.filter((_,i)=>i%2||i==0):P,(lo?[.44,.29,.18,.165,.13]:[.44,.31,.21,.18,.165,.155,.145,.13]),lo?4:9,1,[1,.97,.92],2.1);
   const o=V(1.74,7.2,0),n=lo?8:13;for(let k=0;k<n;k++){const u=(k+.5)/n,old=u>.84,el=lerp(1.32,-.62,Math.pow(u,.86))+(r()-.5)*.22,c=old?[1.5,1.05,.62].map(x=>x*(.62+.2*r())):vary(r,lerp(1.12,.80,u),lerp(1.25,.98,u));t.frond(o.clone().add(V((r()-.5)*.1,(r()-.5)*.12,(r()-.5)*.1)),k*2.39996,el,(3.35+.7*r())*(old?.82:1),1.42*(lo?1.25:1),lo?3:7,lerp(1.35,.75,u),c)}
   if(!lo)for(let k=0;k<6;k++){const a=k*1.05+.3,x=o.x+Math.cos(a)*.22,z=Math.sin(a)*.22,y=6.86+(k%2)*.1;t.tube([V(x,y-.15,z),V(x,y-.07,z),V(x,y+.06,z),V(x,y+.15,z)],[.02,.12,.125,.03],6,1,k%3?[.42,.55,.22]:[.75,.5,.25],.6)}return t.geo()},
 f=>broad(f,{seed:19,R:3.9,cy:4.75,ry:1.25,fork:1.75,limbs:8,th:.95,arch:.80,tw:1.05,leaf:1.5,shell:12,bark:[1.1,1.05,1],pick:(r,b)=>b.y<4.35&&r()<.55?1:r()<.90?2:1,tint:(r,k)=>k==2?[1.12+.2*r(),1.+.15*r(),.95]:vary(r,.85,1.15)}),
 f=>{const lo=f==1,r=rng(8),Ht=8.7,t=new Tree(V(0,3.6,0),2.2);t.tube([V(0,-1,0),V(0,.05,0),V(.02,.7,0),V(.03,3,.02),V(0,6,.01),V(0,Ht-.3,0)],[.46,.34,.24,.17,.09,.02],lo?4:8,0,[.8,.72,.68]);
   const nl=lo?6:11;for(let k=0;k<nl;k++){const u=k/(nl-1),y=1.15+u*(Ht-1.75),L=(2.45*Math.pow(1-u,.82)+.34)*(.9+.2*r()),n=lo?5:u>.8?5:7;for(let j=0;j<n;j++){const a=(j+r()*.5)*6.2832/n+k*1.13,el=lerp(-.20,.95,Math.pow(u,1.7))+(r()-.5)*.25,d=V(Math.cos(a)*Math.cos(el),Math.sin(el),Math.sin(a)*Math.cos(el)),sd=V(-d.z,(r()-.5)*.9,d.x),c=vary(r,.85,1.2),b=V(0,y+(r()-.5)*.3,0);const q=t.shade;t.shade=p=>{const l=Math.hypot(p.x,p.z)/Math.max(.5,L),n=V(p.x,.9,p.z).normalize();return{n,l:l*1.02}};t.spray(b,d,sd,L*1.12,3,1,c,1,.10+.16*(1-u),lo?1.15:.86,!lo);t.shade=q}}
   t.spray(V(0,Ht-1.25,0),UP,V(1,0,0),1.4,3,1,[1,1,1],1,0,.5,0);t.spray(V(0,Ht-1.25,0),UP,V(0,0,1),1.4,3,1,[1,1,1],1,0,.5,0);return t.geo()}];
// กรอบภาพต้นไม้ไกล: [กึ่งกลาง x, ครึ่งกว้าง, y ล่าง, สูง]
export const FRAME=[[0,5.6,-.3,11.2],[1.2,6,-.3,12],[0,5.6,-.3,11.2],[0,5.6,-.3,11.2]];
function imp(k){const[cx,w,y0,h]=FRAME[k],g=new T.BufferGeometry(),p=[],n=[],u=[],c=[],ix=[];for(let q=0;q<2;q++){const a=q*Math.PI/2,cs=Math.cos(a),sn=Math.sin(a),b=p.length/3;for(const[e,v]of[[-1,0],[1,0],[-1,.9],[1,.9]]){const x=q?e*w:cx+e*w;p.push(cs*x+(q?cx:0),y0+v*h,sn*x);const N=V(cs*e*.55,.75,sn*e*.55).normalize();n.push(N.x,N.y,N.z);u.push((k+.5+e*.497)*.25,(3.997-v*.994)*.25);c.push(.74,.72,.70)}ix.push(b,b+1,b+2,b+1,b+3,b+2)}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);return g}
export const treeSet=()=>KIND.map((f,k)=>[f(0),f(1),imp(k)]);
export function treeMat(q){return soft(patch(new T.MeshLambertMaterial({map:NAT,alphaTest:.35,vertexColors:true,side:T.DoubleSide}),s=>{NOFLIP(s);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uPv;varying float vSn;float lf_=1.;uniform highp sampler2DArray uA;').replace('#include <map_fragment>',`// ต้นไม้ที่ขวางระหว่างกล้องกับฮีโร่จางเป็นจุด มองทะลุเห็นตัวละคร
   {vec3 p_=-vViewPosition;float L_=dot(uPv,uPv),t_=dot(p_,uPv)/max(L_,.01);if(uPv.z<0.&&t_<.93){float r_=length(p_-uPv*t_),f_=smoothstep(2.,.95,r_)*smoothstep(.93,.80,t_)*.88;f_=max(f_,smoothstep(1.3,.4,length(p_)));if(f_>.01){float dit_=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));if(dit_<f_)discard;}}}`+'vec4 tx_=texture2D(map,vMapUv);if(vMapUv.y>.75)tx_.a*=smoothstep(.774,.782,vMapUv.y)*smoothstep(.994,.988,fract(vMapUv.x*4.))*smoothstep(.006,.012,fract(vMapUv.x*4.));lf_=1.-step(.5,vMapUv.x)*step(.5,vMapUv.y)*step(vMapUv.y,.75);if(lf_<.5){vec2 bu_=(vMapUv-vec2(vMapUv.x>.7515?.753:.503,.503))/.244*vec2(2.,2.4),bx_=dFdx(vMapUv)*9.,by_=dFdy(vMapUv)*9.;float bk_=dot(textureGrad(uA,vec3(bu_,10.),bx_,by_).rgb,vec3(.333));tx_.rgb=mix(tx_.rgb,vec3(dot(tx_.rgb,vec3(.333)))*vec3(1.04,1.,.92),.35)*(.30+1.75*bk_)*1.12;}diffuseColor=vec4(diffuseColor.rgb*tx_.rgb*mix(2.3,1.85,lf_),tx_.a);if(vSn>.01)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.84,.90)*(.75+.5*dot(tx_.rgb,vec3(.8))),vSn*.88);').replace('#include <alphatest_fragment>',EDGE(q>0,'.38',1));THRU(s,'.10*lf_');
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uTime,uWind;varying float vSn;').replace('#include <begin_vertex>',`vec3 transformed=position;vSn=0.;
   #ifdef USE_INSTANCING
   vSn=smoothstep(118.,172.,instanceMatrix[3].y)*smoothstep(640.,430.,length(instanceMatrix[3].xz-vec2(-60.,-700.)))*smoothstep(.15,.75,normal.y+.12*sin(position.x*9.+position.z*7.));float ph=instanceMatrix[3].x*.13+instanceMatrix[3].z*.17,ky=max(position.y-2.,0.)*.03*(uWind+.15);transformed.x+=(sin(uTime*1.3+ph)+.6)*ky;transformed.z+=cos(uTime*1.05+ph)*ky*.7;
   {float lf=1.-step(.5,uv.x)*step(.5,uv.y)*step(uv.y,.75);lf*=step(uv.y,.7499);vec3 fl_=sin(uTime*vec3(2.6,3.4,2.9)+position.yzx*2.7+ph)*vec3(.045,.06,.045)*(uWind+.2)*lf;transformed+=fl_;}
   #endif`)},'natre6'+(q>0?1:0)),q>0)}

// ---------- พุ่มไม้ รั้วต้นเข็ม และเรือนยอดป่าบนหน้าผา (ช่อใบชุดเดียวกับต้นไม้) ----------
// k: 0 ก้อนเรือนยอดป่า (รัศมี 1) 1 รั้วต้นเข็มออกดอก (ยาว 2 กว้าง 1.1 สูง .95) 2 พุ่มเขียวกลม
export function shrubGeo(k){const r=rng(40+k*7),hd=k==1,t=new Tree(V(0,hd?.25:.05,0),hd?.75:.9),card=(b,d,s,cell,c)=>t.spray(b,d,V(r()-.5,(r()-.5)*.5,r()-.5),s,cell,1,c,1,.12+.2*r(),1,0);
  // แกนทึบกันมองทะลุ
  if(0){const n=8,H=hd?.62:.62,ax=hd?.86:.62,az=hd?.40:.62,c=[.10,.085,.08],row=[[1,-.25],[1,H*.55],[.72,H*.95],[0,H]].map(([q,y])=>{const o=[];for(let i=0;i<=n;i++){const a=i/n*6.2832,x=Math.cos(a),z=Math.sin(a),p=hd?Math.pow(Math.abs(x),.4)*Math.sign(x)*ax*q:x*ax*q,w=hd?Math.pow(Math.abs(z),.4)*Math.sign(z)*az*q:z*az*q;o.push(t.v(V(p,y,w),V(x,.5,z).normalize(),.06+.01*(i%2),.62,c))}return o});for(let l=0;l<3;l++)for(let i=0;i<n;i++){const[a,b,c_,d]=[row[l][i],row[l][i+1],row[l+1][i],row[l+1][i+1]];t.i.push(a,c_,b,b,c_,d)}}
  if(hd){for(let i=0;i<64;i++){const top=i%5<2,s=r()<.5?-1:1,x=(r()*2-1)*.98,y=top?.62+r()*.08:.06+r()*.55,z=top?(r()*2-1)*.42:s*.40,end=!top&&r()<.16,b=end?V((r()<.5?-1:1)*.9,y,(r()*2-1)*.36):V(x,y,z),d=end?V(Math.sign(b.x),.55,(r()-.5)*.5):V((r()-.5)*.9,top?1:.75,top?(r()-.5)*.9:s*.95),f=r()<(top?.42:.20);card(b,d,(f?.40:.46)*(.8+.4*r()),f?2:r()<.5?0:1,f?[1.25,.62+.2*r(),.6]:vary(r,.8,1.2))}}
  else{const n=k==2?36:42;for(let i=0;i<n;i++){const y=1-1.05*(i+.5)/n,a=i*2.39996+r()*.6,q=Math.sqrt(Math.max(0,1-y*y)),d=V(Math.cos(a)*q,y,Math.sin(a)*q),b=d.clone().multiplyScalar((k==2?.50:.62)+.16*r()),e=d.clone().add(V((r()-.5)*.8,.35+(r()-.5)*.4,(r()-.5)*.8));card(b,e,(k==2?.64:.56)*(.8+.45*r()),r()<.5?0:1,k==2?vary(r,.85,1.25):vary(r,.62,1.12))}}
  return t.geo()}

// ---------- พื้นดินมุมผู้เล่น: ใบหญ้าจริงทีละใบ ใบไม้ร่วง กรวด และไม้พื้นล่าง (วางในเชเดอร์ ไม่กินหน่วยประมวลผลหลัก) ----------
// ช่องปูเลื่อนไปข้างหน้ากล้อง จึงไม่เสียแรงวาดของที่อยู่หลังกล้อง · uCv: ร่มไม้, หางนกยูง, ดิน, ทราย/หิมะ
const GV=(S,ex='')=>`#include <common>
  attribute vec4 aO,aB;uniform highp sampler2D uH;uniform sampler2D uC,uCv,uNoise;uniform vec3 uPl;uniform vec2 uGd;uniform float uTime,uWind;varying vec3 vG;varying float vTip;${ex}
  float hf(ivec2 i){return texelFetch(uH,i,0).r;}
  vec3 hG(vec2 w){vec2 f=(w+${HALF.toFixed(1)})/${CELL.toFixed(1)};ivec2 i=ivec2(floor(f));f=fract(f);float a=hf(i),b=hf(i+ivec2(1,0)),c=hf(i+ivec2(0,1)),d=hf(i+ivec2(1,1));return f.x+f.y<1.?vec3(a+(b-a)*f.x+(c-a)*f.y,(b-a)/${CELL.toFixed(1)},(c-a)/${CELL.toFixed(1)}):vec3(d+(c-d)*(1.-f.x)+(b-d)*(1.-f.y),(d-c)/${CELL.toFixed(1)},(d-b)/${CELL.toFixed(1)});}
  vec2 cU(vec2 w){return (w+${HALF.toFixed(1)})/${CELL.toFixed(1)}/${N.toFixed(1)}+${(.5/N).toFixed(6)};}
  const float S=${S.toFixed(1)};`;
const GC=`vec2 ctr=cameraPosition.xz+uGd*S*.36,w=ctr+mod(aO.xy-ctr,S)-S*.5;float dc=length(w-ctr);`;
const ginst=(g,count,S,seed)=>{const r=rng(seed),o=new Float32Array(count*4);for(let i=0;i<count;i++){o[i*4]=r()*S;o[i*4+1]=r()*S;o[i*4+2]=r();o[i*4+3]=r()}g.setAttribute('aO',new T.InstancedBufferAttribute(o,4));g.instanceCount=count};
const GD_=new T.Vector3(),aim=(r,s,c)=>{c.getWorldDirection(GD_);G.uGd.value.set(GD_.x,GD_.z)};
const gmesh=(g,m)=>{const me=new T.Mesh(g,m);me.onBeforeRender=aim;me.frustumCulled=false;me.receiveShadow=true;me.userData.gnd=1;me.renderOrder=.5;return me};
const FG=(c,k)=>s=>{s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vG;varying float vTip;uniform vec4 uXv;uniform vec3 uXk;').replace('#include <map_fragment>',c).replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+XL);if(k)THRU(s,k)};
export function makeBlades(count,S,n=13,q=1){if(!count)return null;const p=[],ab=[],ix=[],r=rng(71);
  for(let k=0;k<n;k++){const a=k*2.39996,R=.46*Math.sqrt((k+.5)/n),b=p.length/3,B=[Math.cos(a)*R+(r()-.5)*.12,Math.sin(a)*R+(r()-.5)*.12,r()*6.283,r()],L=[0,.52];for(const t of L)for(const e of[-1,1]){p.push(e,t,0);ab.push(...B)}p.push(0,1,0);ab.push(...B);ix.push(b,b+1,b+2,b+1,b+3,b+2,b+2,b+3,b+4)}
  const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(p.map((_,i)=>i%3==1?1:0),3));g.setAttribute('aB',new T.Float32BufferAttribute(ab,4));g.setIndex(ix);ginst(g,count,S,31);
  const m=patch(new T.MeshLambertMaterial({side:T.DoubleSide}),s=>{NOFLIP(s);s.vertexShader=s.vertexShader.replace('#include <common>',GV(S)).replace('#include <begin_vertex>',GC+`
    vec2 rt=w+aB.xy*(.85+.5*aO.w);vec3 hg=hG(rt);vec4 cc=textureLod(uC,cU(rt),0.),cv=textureLod(uCv,cU(rt),0.);float t=position.y,rn=fract(aB.w*17.3+aO.w*31.7),rm=fract(aB.w*7.7+aO.z*53.1);
    float n1=textureLod(uNoise,rt*.017+.3,0.).r,n2=textureLod(uNoise,rt*.055,0.).g,cd=distance(cameraPosition,vec3(rt.x,hg.x+.3,rt.y));
    float dn=cc.a*(1.-.62*cv.r)*(1.-smoothstep(.8,1.2,length(hg.yz)));
    float k=smoothstep(rn*.92,rn*.92+.10,dn*1.12)*smoothstep(S*.5,S*.40,dc)*smoothstep(.5,1.6,cd)*(1.-smoothstep(118.,172.,hg.x)*smoothstep(640.,430.,length(rt-vec2(-60.,-700.))));
    float h=(.13+.36*smoothstep(.36,.66,n1)*(.45+.75*n2)+.05*aO.w)*(.62+.76*rm)*(1.-.35*cv.r)*k,dry=smoothstep(.96,1.22,cc.r/max(cc.g,.01));
    float yw=aB.z+aO.w*6.283;vec2 ld=vec2(cos(yw),sin(yw)),sd=vec2(-ld.y,ld.x);vec2 vr=normalize(vec2(cameraPosition.z-rt.y,rt.x-cameraPosition.x)+1e-4);sd=normalize(mix(sd,vr*(dot(sd,vr)<0.?-1.:1.),.45));
    float gust=textureLod(uNoise,rt*.012-vec2(uTime*.05,uTime*.02),0.).r;vec2 aw=rt-uPl.xz;float pu=smoothstep(1.25,.25,length(aw))*step(abs(uPl.y-hg.x),1.2);
    vec2 bd=ld*(.30+.75*rn)+vec2(.9,.4)*(gust-.25)*uWind*2.1+vec2(sin(uTime*2.6+rt.x*1.3+rn*3.),cos(uTime*2.1+rt.y*1.3))*.09*(uWind+.3)+normalize(aw+.001)*pu*1.7;
    float wd=(.0085+.0060*rm)*(1.+.045*cd)*(1.-pow(t,1.7))*smoothstep(0.,.08,k);
    vec3 transformed=vec3(rt.x,hg.x-.03,rt.y);transformed.xz+=bd*h*t*t*.62+sd*position.x*wd;transformed.y+=h*(t-min(dot(bd,bd),1.6)*.24*t*t)*(1.-.45*pu)+dot(hg.yz,sd*position.x*wd);
    {vec3 u_=normalize(vec3(-hg.y,1.,-hg.z)),f_=vec3(ld.x,.35,ld.y);vNormal=normalize(normalMatrix*normalize(u_*1.0+f_*.30+vec3(sd.x,0.,sd.y)*position.x*.30));}
    vTip=t;vec3 b0=pow(cc.rgb,vec3(2.2));float cl=textureLod(uNoise,rt*.21,0.).g;
    vec3 gr=b0*mix(vec3(.86,.80,.78),vec3(1.22,1.02,.90),smoothstep(.35,.65,cl))*(.80+.46*rm);vec3 st=vec3(.175,.125,.095)*(.55+.6*rm);gr=mix(gr,st,step(.90-.55*dry,rn)*(.55+.35*dry)*(1.-.5*cv.r));
    vG=mix(gr*vec3(.44,.42,.42),gr*vec3(1.22,1.10,1.02),smoothstep(0.,.85,t))*(1.+max(gust-.5,0.)*uWind*1.3*t);`);
    FG('diffuseColor=vec4(vG,1.);','.30*(.2+vTip*1.1)')(s)},'bl'+S);return gmesh(g,m)}
// ใบไม้ร่วง: กองใต้ร่มไม้ และบางใบกำลังร่วงลงมาจริง
export function makeFallen(count,S,n=6){if(!count)return null;const p=[],ab=[],ix=[],r=rng(73),Y=[[-1,0,.0],[-.35,-.42,.10],[-.35,.42,.10],[.35,-.36,.09],[.35,.36,.09],[1,0,.05],[-.35,0,-.02],[.35,0,-.02]],F=[0,1,6,0,6,2,1,3,6,6,3,7,6,7,2,2,7,4,3,5,7,7,5,4];
  for(let k=0;k<n;k++){const b=p.length/3,B=[(r()-.5)*1.5,(r()-.5)*1.5,r()*6.283,r()];for(const q of Y){p.push(q[0],q[2],q[1]);ab.push(...B)}ix.push(...F.map(i=>i+b))}
  const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(p.map((_,i)=>i%3==1?1:0),3));g.setAttribute('aB',new T.Float32BufferAttribute(ab,4));g.setIndex(ix);ginst(g,count,S,33);
  const m=patch(new T.MeshLambertMaterial({side:T.DoubleSide}),s=>{NOFLIP(s);s.vertexShader=s.vertexShader.replace('#include <common>',GV(S)).replace('#include <begin_vertex>',GC+`
    vec2 rt=w+aB.xy;vec4 cv=textureLod(uCv,cU(rt),0.),cc=textureLod(uC,cU(rt),0.);float a=fract(aB.w*13.7+aO.w*41.3),b=fract(aB.w*5.1+aO.z*77.7),fl=step(.90,aO.w)*step(b,.5);
    float k=step(a*.95+.03,cv.r*1.15+.035*step(.2,cc.a))*smoothstep(S*.5,S*.42,dc)*(1.-smoothstep(120.,150.,cc.b*0.+uPl.y));
    float ti=uTime*(.055+.03*a)+a*9.,ph=fract(ti)*fl;rt+=vec2(sin(uTime*1.7+a*20.),cos(uTime*1.3+b*20.))*.45*fl+vec2(.9,.4)*uWind*2.*ph;vec3 hg=hG(rt);
    float s=(.030+.042*b*b+.012*a)*k,yw=aB.z+aO.w*6.28+fl*uTime*1.9;vec2 c=vec2(cos(yw),sin(yw));vec3 q=position;q.y*=(.4+2.6*a)*(b>.6?-1.:1.);q.y+=q.x*(b-.5)*.8;if(b>.6)q.y+=.35;
    vec3 v=vec3(q.x*c.x-q.z*c.y,q.y,q.x*c.y+q.z*c.x)*s;{float w1=sin(uTime*3.+a*30.)*fl;v.y+=v.x*w1*.8;}
    vec3 transformed=vec3(rt.x,hg.x+.016+.02*a,rt.y)+v+vec3(0.,dot(hg.yz,v.xz)*(1.-fl),0.);transformed.y+=fl*(1.-fract(ti))*6.5;
    vNormal=normalize(normalMatrix*normalize(vec3(-hg.y,1.,-hg.z)+vec3(c.x,0.,c.y)*(q.x*(b-.5)*.9)+vec3(-c.y,0.,c.x)*position.z*.8));
    vec3 cA=a<.28?vec3(.185,.085,.030):a<.52?vec3(.250,.155,.050):a<.72?vec3(.105,.058,.030):a<.86?vec3(.29,.215,.09):vec3(.11,.125,.035);cA=mix(vec3(dot(cA,vec3(.33)))*vec3(.62,.54,.50),vec3(.40,.075,.02),step(a,.55)*smoothstep(.3,.8,cv.g));vG=cA*(.6+.6*b)*(position.z==0.?1.15:.95);vTip=1.;`);
    FG('diffuseColor=vec4(vG,1.);','.25')(s)},'fal'+S);return gmesh(g,m)}
// กรวดและก้อนหินเล็กฝังดิน
export function makePebbles(count,S,n=3){if(!count)return null;const p=[],nr=[],ab=[],ix=[],r=rng(75);
  for(let k=0;k<n;k++){const b=p.length/3,B=[(r()-.5)*1.6,(r()-.5)*1.6,r()*6.283,r()],put=(x,y,z)=>{p.push(x,y,z);const l=Math.hypot(x,y+.35,z);nr.push(x/l,(y+.35)/l,z/l);ab.push(...B)};for(let i=0;i<6;i++){const a=i/6*6.283+(r()-.5)*.5,R=.85+r()*.3;put(Math.cos(a)*R,-.25,Math.sin(a)*R)}for(let i=0;i<5;i++){const a=i/5*6.283+.4+(r()-.5)*.6,R=.62+r()*.25;put(Math.cos(a)*R,.42+r()*.2,Math.sin(a)*R)}put((r()-.5)*.3,.72,(r()-.5)*.3);
    for(let i=0;i<6;i++){const a=b+i,c=b+(i+1)%6,d=b+6+Math.round(i*5/6)%5,e=b+6+Math.round((i+1)*5/6)%5;ix.push(a,d,c);if(d!=e)ix.push(c,d,e)}for(let i=0;i<5;i++)ix.push(b+6+i,b+11,b+6+(i+1)%5)}
  const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(nr,3));g.setAttribute('aB',new T.Float32BufferAttribute(ab,4));g.setIndex(ix);ginst(g,count,S,37);
  const m=patch(new T.MeshLambertMaterial(),s=>{s.vertexShader=s.vertexShader.replace('#include <common>',GV(S)).replace('#include <begin_vertex>',GC+`
    vec2 rt=w+aB.xy;vec4 cv=textureLod(uCv,cU(rt),0.),cc=textureLod(uC,cU(rt),0.);vec3 hg=hG(rt);float a=fract(aB.w*13.7+aO.w*41.3),b=fract(aB.w*5.1+aO.z*77.7),n1=textureLod(uNoise,rt*.09+.6,0.).g;
    float k=step(a,(cv.b*.75+.10*cc.a+.12*cv.r)*smoothstep(.38,.62,n1)*(1.-cv.a))*smoothstep(S*.5,S*.42,dc)*step(.4,hg.x);
    float s=(.018+.17*b*b*b*b+.03*b)*k,yw=aB.z+aO.w*6.28;vec2 c=vec2(cos(yw),sin(yw));vec3 q=position*vec3(1.,.55+.4*a,.72);vec3 v=vec3(q.x*c.x-q.z*c.y,q.y,q.x*c.y+q.z*c.x)*s;
    vec3 transformed=vec3(rt.x,hg.x,rt.y)+v;transformed.y+=dot(hg.yz,v.xz);{vec3 n_=objectNormal;n_.xz=vec2(n_.x*c.x-n_.z*c.y,n_.x*c.y+n_.z*c.x);vNormal=normalize(normalMatrix*n_);}
    vec3 b0=pow(cc.rgb,vec3(2.2));vG=mix(vec3(dot(b0,vec3(.333)))*vec3(1.08,1.,.9),b0,.45)*(.62+.8*fract(a*7.))*(position.y<0.?.5:1.);vTip=0.;`);
    FG('{vec3 p_=vViewPosition;diffuseColor=vec4(vG,1.);}')(s)},'peb'+S);return gmesh(g,m)}
// ไม้พื้นล่าง: กอเฟิร์นและพุ่มเตี้ย หนาใต้ร่มไม้กับเป็นหย่อมในทุ่ง
export function makeUnder(count,S,q=1){if(!count)return null;const r=rng(79),t=new Tree(V(0,.15,0),.8),n=9;
  for(let i=0;i<n;i++){const a=i*2.39996,e=i<5?.45+r()*.3:1.0+r()*.5,d=V(Math.cos(a),e,Math.sin(a));t.spray(V(Math.cos(a)*.06,-.04,Math.sin(a)*.06),d,V(-Math.sin(a),(r()-.5)*.4,Math.cos(a)),.72+.35*r(),0,1,vary(r,.85,1.15),1,.42+.2*r(),.92,1)}
  const s0=t.geo(),g=new T.InstancedBufferGeometry();for(const k of['position','normal','uv','color'])g.setAttribute(k,s0.attributes[k]);g.setIndex(s0.index);ginst(g,count,S,39);
  const m=soft(patch(new T.MeshLambertMaterial({map:NAT,alphaTest:.3,side:T.DoubleSide,vertexColors:true}),s=>{NOFLIP(s);s.vertexShader=s.vertexShader.replace('#include <common>',GV(S).replace('attribute vec4 aO,aB;','attribute vec4 aO;')).replace('#include <begin_vertex>',GC+`
    vec4 cv=textureLod(uCv,cU(w),0.),cc=textureLod(uC,cU(w),0.);vec3 hg=hG(w);float r1=fract(aO.w*53.7),n1=textureLod(uNoise,w*.021+.11,0.).r,n2=textureLod(uNoise,w*.05+.4,0.).b,cd=distance(cameraPosition,vec3(w.x,hg.x+.5,w.y));
    float pr=smoothstep(.10,.55,cv.r)*.62*smoothstep(.30,.55,n2)+smoothstep(.54,.68,n1)*.55*smoothstep(.45,.62,n2);
    pr*=.34;float k=step(aO.z,pr)*step(.12,cc.a)*(1.-smoothstep(.9,1.25,length(hg.yz)))*(1.-cv.a)*smoothstep(S*.5,S*.42,dc)*smoothstep(1.4,3.4,cd)*(.55+.95*r1)*step(2.2,hg.x);
    float an=aO.w*6.283;mat2 R=mat2(cos(an),-sin(an),sin(an),cos(an));vec3 transformed=position*k*vec3(1.,.8+.45*fract(aO.w*7.),1.);transformed.xz=R*transformed.xz;{vec3 n_=objectNormal;n_.xz=R*n_.xz;vNormal=normalize(normalMatrix*n_);}
    vMapUv=vec2(uv.x+step(.5,fract(aO.w*17.))*.25,uv.y);vTip=clamp(position.y,0.,1.);float gu=textureLod(uNoise,w*.012-vec2(uTime*.05,uTime*.02),0.).r;vec2 aw=w-uPl.xz;float pu=smoothstep(1.4,.3,length(aw))*step(abs(uPl.y-hg.x),1.2);
    transformed.xz+=(vec2(.9,.4)*(gu-.25)*uWind*.45+vec2(sin(uTime*2.3+w.x+position.x*3.),cos(uTime*1.9+w.y+position.z*3.))*.028*(uWind+.4)+normalize(aw+.001)*pu*.5)*vTip*k;transformed.y-=pu*.25*vTip*k;
    transformed+=vec3(w.x,hg.x-.05+dot(hg.yz,transformed.xz)*.8,w.y);vec3 b0=pow(cc.rgb,vec3(2.2));float lu=dot(b0,vec3(.3,.6,.1));vG=mix(vec3(1.),b0/max(lu,.01)*vec3(1.05,.95,1.4),.35)*(.62+.5*r1)*mix(vec3(1.),vec3(1.25,.92,.5),step(.86,fract(aO.w*29.)));`);
    s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb*=mix(vec3(1.),vColor.rgb,.7);');FG('vec4 tx_=texture2D(map,vMapUv);diffuseColor=vec4(tx_.rgb*vG*(1.35+1.0*vTip),tx_.a);','.12*(.3+vTip)')(s);s.fragmentShader=s.fragmentShader.replace('#include <alphatest_fragment>',EDGE(q>0,'.36',2))},'und'+S+(q>0?1:0)),q>0);return gmesh(g,m)}
// แผนที่ร่มไม้และชนิดดิน + ลายใบไม้ทับถม
export function coverMaps(CAN){const t=new T.DataTexture(CAN,N,N);t.magFilter=T.LinearFilter;t.minFilter=T.LinearFilter;t.needsUpdate=true;G.uCv.value=t}
export const LIT=new T.Texture();LIT.wrapS=LIT.wrapT=T.RepeatWrapping;LIT.flipY=false;LIT.premultiplyAlpha=false;LIT.minFilter=T.LinearMipmapLinearFilter;LIT.anisotropy=6;
export const litReady=new Promise(r=>{const i=new Image();i.onload=()=>{once(LIT).image=i;LIT.needsUpdate=true;G.uLi.value=LIT;r()};i.onerror=()=>{console.error('li.webp');r()};i.src='tex/li.webp'});
