// โลกหลังไฟ: ซากศึกข้างทาง โซ่ยักษ์ของราชา ลานไหม้ถ่านแดง เงาปราการบนขอบฟ้า เถ้าและสะเก็ดไฟในอากาศ
import * as T from './three.module.min.js';
import {LAY as Y} from './pbr.js';
import {G,burnV,patch,rng,noise,terrainH,pathD,tick,FAR,PATHS,BURN,N,HALF,CELL,LAKE} from './world.js';
import {B} from './models.js';
import {RUIN,EMB,rubble,brazier,floor as pave,floorMat} from './places.js';import {PIT} from './deep.js';
import {ruinWall,pier} from './site.js';
const TAU=Math.PI*2,{sin,cos,hypot,abs,min,max,atan2,PI}=Math,ST=0x8b7f74,S2=0x70655c,IR=0x4a4643;
const M4=(x,y,z,ry=0,rx=0,rz=0,s=1)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(s,s,s));
// เหล็กและถ่านร้อน: เปลือกดำแตกลาย เห็นไส้แดงเต้นช้าๆ
const HOT=patch(new T.MeshBasicMaterial({vertexColors:true}),s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vHp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvHp=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vHp;uniform float uTime;uniform sampler2D uNoise;').replace('#include <color_fragment>',`#include <color_fragment>
  {vec2 q=vHp.xz*.21+vHp.y*vec2(.17,-.13);float a=texture2D(uNoise,q).r,b=texture2D(uNoise,q*2.7+.3).g,k=smoothstep(.40,.62,a*.62+b*.38),e=1.-smoothstep(.0,.05,abs(a-.5)),p=.72+.28*sin(uTime*1.3+a*14.);diffuseColor.rgb=mix(vec3(.030,.022,.020)*(.6+b),mix(vec3(.42,.045,.012),vec3(1.05,.34,.07),k*k)*p,clamp(k*.85+e*.7,0.,1.)*vColor.r);}`)},'hot');
// ---------- ชิ้นส่วน ----------
function sword(b,x,y,z,ry,lean,k,kind){const m=M4(x,y,z,ry,lean,(k-1)*.3),o=q=>({t:Y.steel,loss:.9,m,...q});
  if(kind==0){b.box(.085*k,1.15*k,.022,0x8a8078,o({y:.30*k}));b.box(.34*k,.05,.06,0x6a4a2a,o({y:.90*k}));b.cyl(.022,.026,.26*k,0x3a2a20,{t:Y.timber,m,y:1.05*k},6);b.sph(.045,0x7a5a30,o({y:1.2*k}),6)}
  else{const h=2.1*k;b.cyl(.024,.028,h,0x5a4636,{t:Y.timber,m,y:h/2-.35},6);b.cone(.055,.36,0x8a8078,o({y:h-.2}),5);if(kind==2){const g=new T.PlaneGeometry(.55,.95,3,5),p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Q=p.getY(i);p.setZ(i,sin(Q*5+X*4)*.07*(.5+X));if(Q<-.3)p.setY(i,Q+.28*abs(noise(X*7+k,ry*3)))}g.computeVertexNormals();b.add(g,0x7a1f18,{t:Y.cloth,m,x:.30,y:h-.95,loss:.4,c2:0x9a3322})}}}
function shield(b,x,y,z,ry,rx){const m=M4(x,y,z,ry,rx);b.lathe([[0,.13],[.12,.12],[.14,.07],[.36,.045],[.42,.06],[.44,.0]],0x6a5a44,{t:Y.steel,loss:.8,m},14)}
function bones(b,x,z,r){const y=terrainH(x,z),a=r()*6,m=M4(x,y,z,a);const c=0xb4a68c,o=q=>({t:Y.plaster,loss:.2,m,...q});for(let i=0;i<6;i++){const zz=-.24+i*.105,w=.17-.02*abs(i-2);for(const e of[-1,1])b.tube([[0,.05,zz],[e*w*.8,.16-.01*i,zz],[e*w,.03,zz+.03]],.014,c,o(),4,6)}b.tube([[0,.04,-.32],[0,.06,0],[0,.03,.5]],.024,c,o(),5,8);b.sph(.105,c,o({x:.05,y:.08,z:-.50,sy:.92,sz:1.18}),9);b.box(.10,.05,.08,c,o({x:.06,y:.035,z:-.60}));for(const e of[-1,1]){b.cyl(.017,.021,.44,c,o({x:e*.14,y:.03,z:.72,rx:PI/2,ry:e*.4*r()}),5);b.cyl(.013,.016,.36,c,o({x:e*.32,y:.025,z:-.05+r()*.3,rx:PI/2,ry:e*.9}),5)}}
// ข้อโซ่ยักษ์: โผล่จากดิน โค้งขึ้นแล้วจมลง ร้อนแดงเฉพาะข้อที่ติดดิน
function chain(b,e,x,z,a,len,s,arc,r){const n=max(3,Math.round(len/(s*1.22))),ux=sin(a),uz=cos(a);for(let i=0;i<n;i++){const t=(i+.5)/n,X=x+ux*(t-.5)*len,Z=z+uz*(t-.5)*len,X2=x+ux*(t-.44)*len,Z2=z+uz*(t-.44)*len,f=q=>arc*(1-(2*q-1)**2)-s*.35,yy=terrainH(X,Z)+f(t)+noise(i*.9+x,z)*.12*s,rise=atan2(f(min(1,t+.06))+terrainH(X2,Z2)-f(t)-terrainH(X,Z),len*.06);
    const m=M4(X,yy,Z,a,-rise,i%2?PI/2+noise(i,x)*.5:noise(i,z)*.45);const g=new T.TorusGeometry(s*.42,s*.135,7,14);g.scale(1,1.5,1);g.rotateX(PI/2);b.add(g,IR,{t:Y.steel,loss:.75,m,c2:0x5c5550});
    if(e&&(i==0||i==n-1)){const h=new T.TorusGeometry(s*.42,s*.150,6,12,PI*.55);h.scale(1,1.5,1);h.rotateX(PI/2);h.rotateY(i?PI*.2:-PI*.8);e.add(h,0xffffff,{m,c2:0x606060})}}return n}
function burnt(b,e,x,z,h,r){const y=terrainH(x,z)-.25,W=0x2a2422,o={t:Y.bark,taper:.42},k=h/7,lx=(r()-.5)*1.4,lz=(r()-.5)*1.4;b.tube([[x,y,z],[x+lx*.2,y+h*.3,z+lz*.2],[x+lx*.7,y+h*.65,z+lz*.7],[x+lx,y+h,z+lz]],.42*k,W,{...o,taper:.34,c2:0x3c3430},8,10);
  for(let i=0;i<5;i++){const a=i*1.26+r(),t=.45+i*.11,px=x+lx*t,pz=z+lz*t,py=y+h*t,L=(1.7-.15*i+r())*k*1.25;b.tube([[px,py,pz],[px+cos(a)*L*.5,py+L*.38,pz+sin(a)*L*.5],[px+cos(a+.3)*L,py+L*(.75+.4*r()),pz+sin(a+.3)*L]],.15*k,W,{...o,taper:.2},5,6);const q=a+.8;b.tube([[px+cos(a)*L*.5,py+L*.38,pz+sin(a)*L*.5],[px+cos(q)*L*.85,py+L*.95,pz+sin(q)*L*.85]],.06*k,W,{...o,taper:.2},4,3)}
  for(let i=0;i<5;i++){const a=i*1.256;b.tube([[x+cos(a)*.25*k,y+.5*k,z+sin(a)*.25*k],[x+cos(a)*.7*k,y+.22,z+sin(a)*.7*k],[x+cos(a)*1.4*k,terrainH(x+cos(a)*1.4*k,z+sin(a)*1.4*k)-.12,z+sin(a)*1.4*k]],.17*k,W,{...o,taper:.35},5,5)}
  // รอยแตกถ่านแดงตามลำต้น
  if(e)for(let i=0;i<4;i++){const a=i*1.7+r(),t0=.05+r()*.2,t1=t0+.12+r()*.18,R=.40*k,P=[];for(let j=0;j<=4;j++){const t=t0+(t1-t0)*j/4,w=a+noise(j*.9,i+x)*.5,q=R*(1-.6*t);P.push([x+lx*t*.9+cos(w)*q,y+h*t,z+lz*t*.9+sin(w)*q])}e.tube(P,.035*k,0xffffff,{taper:.3,c2:0xffffff},4,6)}}
function stump(b,x,z,ry,h,r,seed){ // เจดีย์รายหักเอียง ปูนกะเทาะเห็นอิฐ
  const y=terrainH(x,z)-.35,m=M4(x,y,z,ry,.07*(r()-.3),.10*(r()-.5)),k=h/6,o=q=>({t:Y.plaster,loss:.62,drip:.6,m,...q});b.box(4.2*k,.8*k,4.2*k,S2,{t:Y.brick,m,y:.4*k});b.box(3.5*k,.7*k,3.5*k,ST,o({y:1.1*k}));b.box(2.9*k,.6*k,2.9*k,ST,o({y:1.7*k}));
  b.lathe([[1.42,2.0],[1.5,2.15],[1.36,2.3],[1.42,2.45],[1.28,2.6],[1.22,2.75],[1.16,3.3],[1.0,4.0],[.74,4.5],[.66,4.62]].map(q=>[q[0]*k,q[1]*k]),ST,o(),18);b.box(1.15*k,.42*k,1.15*k,ST,o({y:4.8*k}));
  if(seed%3)for(let i=0;i<9;i++)b.cyl((.50-.045*i)*k,(.53-.045*i)*k,.17*k,ST,o({y:(5.1+i*.19)*k}),12);else{const u=M4(x+cos(ry)*3.1*k,terrainH(x+cos(ry)*3.1*k,z-sin(ry)*3.1*k)+.3*k,z-sin(ry)*3.1*k,ry,0,PI/2-.12);for(let i=0;i<9;i++)b.cyl((.50-.045*i)*k,(.53-.045*i)*k,.17*k,ST,{t:Y.plaster,loss:.6,m:u,y:i*.19*k},12)}}
// ---------- วางทั้งโลก ----------
export async function build(c){const{scene,put,cols,lampAt,F,fires,avoid,q}=c,r=rng(4127),Z=Object.values(F),used=[],keep=[],D=[];
  const ok=(x,z,R,gap)=>{if(terrainH(x,z)<2)return 0;if(Z.some(f=>hypot(x-f[0],z-f[1])<f[2]+R+3)||avoid.some(a=>hypot(a[0]-x,a[1]-z)<a[2]+R)||used.some(a=>hypot(a[0]-x,a[1]-z)<gap))return 0;let lo=1e9,hi=-1e9;for(let k=0;k<8;k++){const h=terrainH(x+cos(k*.785)*R*.8,z+sin(k*.785)*R*.8);lo=min(lo,h);hi=max(hi,h)}return hi-lo<R*.42};
  const P=(g,mat=RUIN)=>{g.computeBoundingSphere();const o=g.boundingSphere.center.clone(),w=hypot(o.x,o.z)>40;if(w){g.translate(-o.x,-o.y,-o.z);g.computeBoundingSphere();g.boundingBox=null}const m=put(g,w?o.x:0,w?o.y:0,w?o.z:0,0,1,mat),s=g.boundingSphere;m.userData.cr=(s.radius*12+230)**2;FAR.push(m);if(mat!=RUIN)m.castShadow=false;return m};
  const [bz0,bz1]=brazier(),spots=[];
  // จุดตามทางเดินทุกราว 46 เมตร สลับซ้ายขวา
  for(const p of PATHS)for(let i=1;i<p.length;i++){const[a,b]=[p[i-1],p[i]],L=hypot(b[0]-a[0],b[1]-a[1]),n=Math.floor(L/46);for(let k=0;k<n;k++){const t=(k+.5)/n,s=(k+i)%2?1:-1,ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;spots.push([a[0]+ux*L*t,a[1]+uz*L*t,-uz*s,ux*s,atan2(ux,uz)])}}
  for(let i=0;i<60;i++){const a=r()*TAU,Q=240+r()*900,x=cos(a)*Q,z=sin(a)*Q-40;if(pathD(x,z)>60)spots.push([x,z,cos(a),sin(a),r()*6,1])}
  // ลานพิสูจน์วิญญาณ: วงหินเสาหัก ฆ้องคราสกลางลาน กระถางไฟสี่ทิศ
  {const{x,z,r:R}=PIT,y=terrainH(x,z),b=new B(),e=new B();scene.add(pave(x,z,R*2.1,R*2.1,.3,floorMat('stone'),.08));used.push([x,z]);keep.push([x,z,R+6]);for(let i=0;i<14;i++){const a=i/14*TAU+.22;if(i==3||i==10)continue;const X=x+cos(a)*(R+2.2),Q=z+sin(a)*(R+2.2);pier(b,X,terrainH(X,Q)-.4,Q,.62,i%3==1?2.2+r()*1.6:4.6+r()*2.2,ST,{seed:i*3.3,t:i%2?Y.stone:Y.laterite})}
    b.cyl(2.5,2.9,.34,S2,{t:Y.stone,x,y:y+.12,z},20);for(const s of[-1,1])pier(b,x+s*1.75,y+.2,z,.30,3.9,ST,{seed:s*7,t:Y.stone});b.box(4.6,.42,.62,ST,{t:Y.stone,x,y:y+4.15,z,loss:.4});P(b.geo());
    e.add(new T.TorusGeometry(1.12,.10,10,44),0xffffff,{x,y:y+2.35,z});P(e.geo(),HOT);const d=new B();d.cyl(1.05,1.05,.10,0x14100f,{t:Y.steel,x,y:y+2.35,z,rx:PI/2},36);P(d.geo());cols.push([x,z,1.2,y+4]);lampAt(x,y+2.4,z,0xff7a2a);
    for(let i=0;i<4;i++){const a=i*PI/2+.785,X=x+cos(a)*(R-1.2),Q=z+sin(a)*(R-1.2),h=terrainH(X,Q);P(bz0).position.set(X,h,Q);P(bz1,EMB).position.set(X,h,Q);cols.push([X,Q,.7,h+2]);lampAt(X,h+2.7,Q,0xff8a3a);fires.push(new T.Vector3(X,h+2.35,Q))}P(rubble(77,16,R+3)).position.set(x,y-.12,z)}
  let n=0;const KIND=['arch','field','stupa','cols','burnt','chain','fire','field','wall','burnt'],MAX=[34,46,54][q]??46;
  for(const[sx,sz,nx,nz,ya,free]of spots){if(n>=MAX)break;const kind=KIND[(n*7+3)%10],R={arch:7,field:7,stupa:6,cols:7,burnt:5,chain:9,fire:4,wall:7}[kind];let x,z,f=0;for(const d of free?[0,8,-8]:[R+5,R+9,R+14,-(R+6),-(R+11)]){x=sx+nx*d;z=sz+nz*d;if(ok(x,z,R,30)&&(free||pathD(x,z)>R*.72+2)){f=1;break}}if(!f)continue;
    n++;used.push([x,z]);keep.push([x,z,R*.72]);D.push([kind,x|0,z|0]);const b=new B(),e=new B(),y=terrainH(x,z),dir=atan2(sx-x,sz-z)||ya;
    const at=(u,v)=>[x+cos(dir)*u+sin(dir)*v,z-sin(dir)*u+cos(dir)*v];
    if(kind=='arch'||kind=='wall'){const w=kind=='arch'?2.1:0,[x0,z0]=at(-6.2,0),[x1,z1]=at(-w-.4,0),[x2,z2]=at(w+.4,0),[x3,z3]=at(6.2,0),yb=min(terrainH(x0,z0),terrainH(x3,z3),y)-.4,H=t=>1.4+3.2*(1-abs(t-.75))+.4;
      if(w){ruinWall(b,x0,z0,x1,z1,yb,H,.7,ST,{seed:n*3.1,loss:.5,t:Y.brick});ruinWall(b,x2,z2,x3,z3,yb,t=>.9+2.6*(1-t),.7,ST,{seed:n*1.7,t:Y.brick});for(const s of[-1,1]){const[px,pz]=at(s*(w+.1),0);pier(b,px,yb,pz,.52,s<0?5.6:3.4+r(),ST,{seed:n+s,t:Y.stone})}}
      else ruinWall(b,x0,z0,x3,z3,yb,t=>1.0+2.6*sin(t*2.6+.3)*abs(cos(t*4+n)),.62,ST,{seed:n*2.3,t:n%2?Y.laterite:Y.brick,win:[[3.2,4.5,1.1,2.6],[8,9.2,1.1,2.6]]});
      const g=rubble(n+60,13,5);P(g).position.set(x,y-.05,z)}
    else if(kind=='cols'){for(let i=0;i<4;i++){const[px,pz]=at(-4.5+i*3,i%2?1.6:-1.6);pier(b,px,terrainH(px,pz)-.4,pz,.50,2+((i*37+n*13)%9)*.55,ST,{seed:i+n,t:i%2?Y.laterite:Y.stone})}
      const[px,pz]=at(1.2,3.4),t=new B();pier(t,0,0,0,.5,5.2,ST,{seed:n});const g=t.geo();g.applyMatrix4(M4(px-2.4*cos(dir+.4),terrainH(px,pz)+.32,pz+2.4*sin(dir+.4),dir+.4,0,-PI/2+.05));P(g);P(rubble(n+20,10,5.5)).position.set(x,y-.05,z)}
    else if(kind=='stupa'){stump(b,x,z,dir,5+r()*3,r,n);if(n%2){const[u,v]=at(5.4,1.6);stump(b,u,v,dir+1,2.6+r(),r,n+1)}P(rubble(n+40,9,5)).position.set(x,y-.05,z)}
    else if(kind=='field'){for(let i=0;i<13;i++){const a=r()*TAU,Q=1+sqrt_(r())*6,u=x+cos(a)*Q,v=z+sin(a)*Q;sword(b,u,terrainH(u,v),v,r()*6,(r()-.5)*.75,.85+r()*.4,i%4==0?2:i%3==0?1:0)}for(let i=0;i<4;i++){const a=r()*TAU,Q=2+r()*4,u=x+cos(a)*Q,v=z+sin(a)*Q;shield(b,u,terrainH(u,v)+.03,v,r()*6,(r()-.5)*.7)}for(let i=0;i<3;i++){const a=r()*TAU,Q=1.5+r()*4.5;bones(b,x+cos(a)*Q,z+sin(a)*Q,r)}}
    else if(kind=='burnt'){burnt(b,e,x,z,6.5+r()*4,r);const[u,v]=at(4.2,1.5);burnt(b,n%2?e:null,u,v,3.5+r()*2,r)}
    else if(kind=='chain'){chain(b,e,x,z,dir+.6+r(),14+r()*7,1.5+r()*.6,2.0+r()*2.4,r)}
    else{for(const s of[-1,1]){const[u,v]=at(s*2.6,0),h=terrainH(u,v);P(bz0).position.set(u,h,v);P(bz1,EMB).position.set(u,h,v);cols.push([u,v,.7,h+2]);lampAt(u,h+2.7,v,0xff8a3a);fires.push(new T.Vector3(u,h+2.35,v))}ruinWall(b,...at(-3.4,-2.4),...at(3.4,-2.4),y-.4,t=>1.6+1.4*sin(t*3.1),.6,ST,{seed:n*5.3,t:Y.laterite})}
    if(b.p.length)P(b.geo());if(e.p.length)P(e.geo(),HOT);await tick()}
  // โซ่ยักษ์รั้งปราการจม และโซ่พาดข้างลานปราสาท
  {for(const[fx,fz,R,s]of[[F.cita[0],F.cita[1],64,3.0],[F.court[0],F.court[1]-6,62,2.2]])for(let i=0;i<4;i++){const a=.785+i*1.571+.2,x=fx+cos(a)*R,z=fz+sin(a)*R;if(terrainH(x,z)<1||avoid.some(q=>hypot(q[0]-x,q[1]-z)<q[2]+4))continue;const b=new B(),e=new B();chain(b,e,x,z,atan2(cos(a),sin(a)),26+s*3,s,5.5+s,r);keep.push([x,z,6]);P(b.geo());P(e.geo(),HOT)}}
  return{n,D,keep}}
const sqrt_=Math.sqrt;
// ---------- เงาปราการร้างและภูเขาไฟบนขอบฟ้า (ก้อนเดียว วาดครั้งเดียว) ----------
export function horizon(scene){const p=[],h=[],s=[],ix=[],r=rng(66);const add=(a,R,pts,seed,lava=0)=>{const k=p.length/3,ca=cos(a),sa=sin(a),n=pts.length;for(const[u,y]of pts){p.push(ca*R-sa*u,-14,sa*R+ca*u, ca*R-sa*u,y,sa*R+ca*u);h.push(u,-14,u,y);s.push(seed,lava,seed,lava)}for(let i=0;i<n-1;i++)ix.push(k+i*2,k+i*2+2,k+i*2+1,k+i*2+1,k+i*2+2,k+i*2+3)};
  const spire=(H,W,cx=0,cut=0)=>{const L=[];L.push([cx-W,0],[cx-W,H*.10],[cx-W*.82,H*.105],[cx-W*.82,H*.2]);const T_=9;for(let i=0;i<=T_;i++){const t=i/T_,w=W*.78*(1-t**1.7*.86),y=H*(.2+.68*t);L.push([cx-w,y],[cx-w*.90,y+H*.012],[cx-w*.90,y+H*.052])}L.push([cx-W*.03,H*.96],[cx,H]);const Q=L.concat(L.slice(0,-1).reverse().map(([u,y])=>[2*cx-u,y]));return cut?Q.map(([u,y])=>[u,min(y,H*(cut+.07*noise(u*.05,H)))]):Q};
  const ridge=(W,H,seed)=>{const L=[];for(let i=0;i<=36;i++){const t=i/36*2-1;L.push([t*W,max(0,(1-abs(t)**1.6)*H*(.62+.8*abs(noise(t*3+seed,seed))+.18*noise(t*11,seed)))])}return L};
  for(let i=0;i<15;i++){const a=i/15*TAU+r()*.2;add(a,3650+r()*500,ridge(620+r()*560,150+r()*260,i*3.3),i)}
  for(let i=0;i<11;i++){const a=i/11*TAU+.33+r()*.2,R=2500+r()*700,H=230+r()*190;add(a,R,spire(H,H*.17,0,i%4==2?.62:0),i+20);add(a+.055,R+60,spire(H*.62,H*.105),i+40);add(a-.05,R+40,spire(H*.5,H*.09,0,i%3==1?.7:0),i+60);const w=H*.55,L=[];for(let k=0;k<=12;k++){const u=(k/12*2-1)*w;L.push([u,H*(.10+.05*(k%2))],[u+w/14,H*(.10+.05*(k%2))])}add(a,R-20,L,i+80)}
  for(const[a,H]of[[-2.35,760],[.35,560],[2.62,640]]){const L=[];for(let k=0;k<=40;k++){const t=k/40*2-1,q=abs(t);L.push([t*H*1.9,max(0,q<.10?H*(.955-.05*cos(t*31)*.6):H*(1-q)**1.55*1.13+noise(t*9,H)*H*.03*(1-q))])}add(a,3300,L,99,1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('h',new T.Float32BufferAttribute(h,2));g.setAttribute('s',new T.Float32BufferAttribute(s,2));g.setIndex(ix);
  const m=new T.ShaderMaterial({uniforms:G,transparent:true,side:T.DoubleSide,depthWrite:false,vertexShader:'attribute vec2 h,s;varying vec2 vh,vs;varying vec3 vD;void main(){vh=h;vs=s;vec3 p=position+vec3(cameraPosition.x,0.,cameraPosition.z)*.72;vD=p-cameraPosition;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
   fragmentShader:`varying vec2 vh,vs;varying vec3 vD;uniform vec3 uHor,uZen,uSunDir,uSunGlow;uniform float uTime,uNight,uRain,uCalm;uniform sampler2D uNoise;
   void main(){vec3 d=normalize(vD);float R=length(vD.xz),sp=max(dot(d,uSunDir),0.);float n=texture2D(uNoise,vh*.0031+vs.x*.17).r,n2=texture2D(uNoise,vh*.017+vs.x*.31).g;
   float hz=clamp(exp(-max(vh.y,0.)/(95.+R*.018))*1.05+(R-2300.)*.00016,0.,1.);vec3 c=uHor*mix(.30,.46,n)*vec3(.92,.90,1.02);c+=uSunGlow*pow(sp,5.)*.20;c*=.86+.28*n2;
   if(vs.y>.5){float up=smoothstep(120.,620.,vh.y),fl=texture2D(uNoise,vec2(vh.x*.0042+n*.12,vh.y*.0011+uTime*.0035)).r,vein=smoothstep(.055,.0,abs(fl-.5))*smoothstep(.45,.62,n+up*.2);c+=vec3(1.,.27,.05)*(vein*.95*up+smoothstep(.80,1.,up)*.30)*(1.-uCalm)*(.8+.2*sin(uTime*.7+vh.x*.01));}
   else{vec2 w=vh*vec2(.10,.075);float k=fract(sin(dot(floor(w)+vs.x,vec2(12.98,78.23)))*43758.5);vec2 f=abs(fract(w)-.5);c+=vec3(1.,.42,.12)*step(.985,k)*step(f.x,.16)*step(f.y,.24)*step(14.,vh.y)*(.45+.4*uNight)*(1.-uCalm);}
   c=mix(c,uHor*1.02,hz);float a=(1.-hz*.92)*(1.-uRain*.9)*smoothstep(-.012,.012,d.y);gl_FragColor=vec4(c,a*.96);}`});
  const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=2.5;o.userData.lod=1;scene.add(o);return o}
// ---------- เถ้าร่วงและสะเก็ดไฟลอย (คำนวณในการ์ดจอทั้งหมด) ----------
export function motes(scene,q){const n=[150,280,460][q]??280,g=new T.InstancedBufferGeometry(),pl=new T.PlaneGeometry(1,1);g.index=pl.index;g.attributes.position=pl.attributes.position;const r=rng(12),a=new Float32Array(n*4);for(let i=0;i<n*4;i++)a[i]=r();g.setAttribute('a',new T.InstancedBufferAttribute(a,4));g.instanceCount=n;
  const m=new T.ShaderMaterial({uniforms:G,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,vertexShader:`attribute vec4 a;uniform float uTime,uWind,uRain,uCalm;uniform vec3 uPl;varying vec2 u;varying vec3 c;varying float o,e;
   void main(){u=position.xy*2.;e=step(.66,a.w);float sp=fract(a.w*7.13);vec3 S=vec3(46.,20.,46.),d=vec3(uWind*2.4+.5,e>.5?.75+sp*.9:-.42-sp*.4,uWind*.9+.2)*uTime;d.xz+=vec2(sin(uTime*(.5+sp)+a.x*40.),cos(uTime*(.43+sp*.8)+a.z*40.))*(.55+e*.5);vec3 b=vec3(uPl.x,uPl.y+6.,uPl.z),p=b+mod(a.xyz*S+d-b,S)-S*.5;vec3 r=p-b;
    float f=smoothstep(23.,14.,abs(r.x))*smoothstep(23.,14.,abs(r.z))*smoothstep(10.,6.,abs(r.y)),z=distance(p,cameraPosition);f*=smoothstep(2.,5.,z);
    vec4 v=viewMatrix*vec4(p,1.);float s=(e>.5?.030+.026*sp:.026+.028*sp)*(1.+z*.02),q=uTime*(1.+sp*2.)+a.x*9.;vec2 w=position.xy;if(e<.5)w=mat2(cos(q),sin(q),-sin(q),cos(q))*(w*vec2(1.,.35+.65*abs(sin(q*.7))));else w*=vec2(1.,1.35);v.xy+=w*s;gl_Position=projectionMatrix*v;
    o=f*(1.-uRain)*(1.-uCalm*.9);c=e>.5?mix(vec3(1.,.30,.06),vec3(1.,.62,.22),fract(a.x*17.))*(.65+.5*sin(uTime*(3.+sp*5.)+a.z*50.)):vec3(.46,.42,.41)*(.7+.5*sp);}`,
   fragmentShader:'varying vec2 u;varying vec3 c;varying float o,e;void main(){float r=length(u),k=smoothstep(1.,e>.5?.0:.55,r)*o;if(k<.01)discard;gl_FragColor=e>.5?vec4(c*k*k*1.5,0.):vec4(c*k*.62,k*.62);}'});
  const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=6;scene.add(o);return o}
// ลายดินแตกระแหง: ระยะถึงขอบเซลล์ สองขนาด ปูต่อกันได้
function crackTex(){const S=512,d=new Uint8Array(S*S*2),r=rng(90);const lay=(C,o,w)=>{const px=new Float32Array(C*C*2);for(let i=0;i<px.length;i++)px[i]=.12+r()*.76;const c=S/C;for(let j=0;j<S;j++)for(let i=0;i<S;i++){const a=TAU/S,wx=(sin(j*a*3+1)+sin(i*a*5+j*a*2)*.6+sin(j*a*11+i*a*4)*.3)*w,wy=(cos(i*a*3)+sin(j*a*5-i*a*3)*.6+cos(i*a*10+j*a*3)*.3)*w,x=((i+wx)/c+C)%C,y=((j+wy)/c+C)%C,X=x|0,Q=y|0;let f1=9,ax=0,ay=0,m=9;const P=[];for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){const k=(((Q+v+C)%C)*C+(X+u+C)%C)*2,dx=X+u+px[k]-x,dy=Q+v+px[k+1]-y,q=dx*dx+dy*dy;P.push(dx,dy);if(q<f1){f1=q;ax=dx;ay=dy}}for(let k=0;k<18;k+=2){const ex=P[k]-ax,ey=P[k+1]-ay,l=hypot(ex,ey);if(l>1e-4)m=min(m,((ax+P[k])*ex+(ay+P[k+1])*ey)*.5/l)}d[(j*S+i)*2+o]=255*max(0,1-m*3.2)}};lay(9,0,7);lay(24,1,3);
  const t=new T.DataTexture(d,S,S,T.RGFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;G.uCk.value=t}
// ---------- แผนที่ลานไหม้ ----------
export function burnMap(){crackTex();const S=512,d=new Uint8Array(S*S);const k=3072/S;for(const[x,z,R,p]of BURN){const i0=(x+HALF)/k,j0=(z+HALF)/k,n=Math.ceil(R*1.5/k);for(let j=max(0,Math.floor(j0-n));j<=min(S-1,j0+n);j++)for(let i=max(0,Math.floor(i0-n));i<=min(S-1,i0+n);i++){const X=i*k-HALF,Q=j*k-HALF,v=burnV(X,Q,x,z,R,p)*255;d[j*S+i]=max(d[j*S+i],v)}}
  const t=new T.DataTexture(d,S,S,T.RedFormat);t.magFilter=T.LinearFilter;t.minFilter=T.LinearFilter;t.needsUpdate=true;G.uBn.value=t}
