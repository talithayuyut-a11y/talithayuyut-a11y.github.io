// การเคลื่อนไหวของสัตว์: หมาป่าสี่เท้า (เท้าล็อกพื้นจริง + IK) พญานาค และควาย
import * as T from './three.module.min.js';
import {terrainH as tH} from './world.js';
import {lift} from './places.js';
// พื้นที่มองเห็นจริง รวมลานหินและถนนที่ปูทับดิน
const terrainH=(x,z)=>tH(x,z)+lift(x,z);
const {sin,cos,abs,min,max,hypot,atan2,sqrt,PI,exp,sign}=Math,TAU=PI*2;
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,lp=(a,b,k)=>a+(b-a)*k,sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},fr=x=>x-Math.floor(x),wrap=d=>{d%=TAU;return d>PI?d-TAU:d<-PI?d+TAU:d};
const V=()=>new T.Vector3(),Q=()=>new T.Quaternion();
const v1=V(),v2=V(),v3=V(),v4=V(),q1=Q(),q2=Q(),q3=Q(),qf=Q(),e1=new T.Euler();
const rx=(q,a)=>{q.x=sin(a/2);q.y=q.z=0;q.w=cos(a/2);return q},ry=(q,a)=>{q.y=sin(a/2);q.x=q.z=0;q.w=cos(a/2);return q},rz=(q,a)=>{q.z=sin(a/2);q.x=q.y=0;q.w=cos(a/2);return q};
// ช่องค่าท่าทางของลำตัว: + ก้มลง / - เงยขึ้น
const CH=['x','y','z','pit','rol','che','hip','nk','hd','jaw','nkY','hdY','hdR','bend','tl','tlY','wid','fz','hz','twi'],I=Object.fromEntries(CH.map((n,i)=>[n,i])),NC=CH.length;
// ลำดับขา: หลังซ้าย หน้าซ้าย หลังขวา หน้าขวา
const LEGS=[['h','l'],['f','l'],['h','r'],['f','r']];
const OFF=[[0,.25,.5,.75],[0,.5,.5,1],[0,.53,.09,.43]]; // เดิน 4 จังหวะ / เหยาะ ขาทแยง / ควบ คู่หลังแล้วคู่หน้า
const BALL_Y=.1,BALL_Z=.12; // ข้อเท้าสูงจากพื้น และระยะถึงอุ้งเท้า
export class Wolf{
 constructor(a){this.a=a;const B=a.B,R=n=>B[n].userData;this.sc=a.sc;this.ts=sqrt(a.sc);this.A=new Float32Array(NC);this.Av=new Float32Array(NC);this.G=new Float32Array(NC);
  this.D={};this.P={};for(const b of a.list){this.D[b.name]=Q();this.P[b.name]=V();b.userData.iq=b.userData.q.clone().invert();b.userData.off=b.parent.isBone?b.userData.pos.clone().sub(b.parent.userData.pos):b.userData.pos.clone()}
  this.L=LEGS.map(([k,s],i)=>{const n=[0,1,2,3].map(j=>k+j+'_'+s),r=n.map(m=>R(m).pos);return{i,k,f:k=='f',sd:s=='l'?1:-1,n,l:[r[0].distanceTo(r[1]),r[1].distanceTo(r[2]),r[2].distanceTo(r[3])],d:[0,1,2].map(j=>r[j+1].clone().sub(r[j]).normalize()),hx:abs(r[3].x),hz:r[3].z+BALL_Z,S:V(),J:V(),mode:0,wx:0,wy:0,wz:0,x:0,y:0,z:0,ax:0,ay:0,az:0,u0:0,t:0,dur:.2,lift:.08,off:OFF[0][i],fold:0,hr:0,gl:0,plant:0}});
  this.w=[1,0,0];this.ph=0;this.ox=this.oz=this.ovx=this.ovz=0;this.vx=this.vz=0;this.om=0;this.mv=0;this.sl=0;this.sr=0;this.tp=[0,0,0,0];this.tpv=[0,0,0,0];this.ty=[0,0,0,0];this.tyv=[0,0,0,0];this.clk=Math.random()*20;this.ev=0;this.evT=1+Math.random()*2;this.lkY=0;this.lkP=0;this.sniff=0;this.flick=0;this.pant=0;this.init=0;this.hp=null;this.side=1;this.bz=0;this.pvy=0}
 // จุดโลก -> พิกัดลำตัว (หน่วยโมเดล หันหน้า +z)
 toM(L){const x=(L.wx-this.X)/this.sc,z=(L.wz-this.Z)/this.sc;L.x=x*this.cy-z*this.sy;L.z=x*this.sy+z*this.cy;L.y=(L.wy-this.Y)/this.sc}
 toW(L){L.wx=this.X+(L.x*this.cy+L.z*this.sy)*this.sc;L.wz=this.Z+(-L.x*this.sy+L.z*this.cy)*this.sc;L.wy=terrainH(L.wx,L.wz)}
 ground(x,z){return(terrainH(this.X+(x*this.cy+z*this.sy)*this.sc,this.Z+(-x*this.sy+z*this.cy)*this.sc)-this.Y)/this.sc}
 plant(L){this.toW(L);L.y=(L.wy-this.Y)/this.sc;L.mode=0;L.fold=0}
 lift(L,mode,dur,h){L.ax=L.x;L.ay=L.y;L.az=L.z;L.mode=mode;L.t=0;L.dur=dur;L.lift=h}
 kick(ch,v){this.Av[I[ch]]+=v}
 update(f,dt){if(!(dt>0))return;const{sc,ts,G,A}=this,a=this.a,st=f.st,p=f.pos,c=f.c,PP=c.P.pos,mv=f.mv,LL=this.L;dt=min(dt,.1);this.clk+=dt;const tm=this.clk;
  // ---------- ความเร็วจริงจากตำแหน่งในเกม แล้วทำให้ต่อเนื่องแบบมีมวล ----------
  const gx=a.g.position.x,gz=a.g.position.z,gy=a.g.position.y;let nx=(gx-this.px)/dt,nz=(gz-this.pz)/dt;const jump=!this.init||hypot(gx-this.px,gz-this.pz)>max(4,60*dt);
  if(jump){nx=nz=0;this.ox=this.oz=this.ovx=this.ovz=0;this.vx=this.vz=0;this.yaw=f.yaw;this.om=0}
  const leap=mv&&mv.p=='leap',iw=(leap&&(st=='a'||st=='r')?16:9)/ts;this.ovx-=nx-this.vx;this.ovz-=nz-this.vz;this.vx=nx;this.vz=nz;
  {const d=1+2*iw*dt+iw*iw*dt*dt;this.ovx=(this.ovx-iw*iw*dt*this.ox)/d;this.ovz=(this.ovz-iw*iw*dt*this.oz)/d;this.ox+=this.ovx*dt;this.oz+=this.ovz*dt}
  this.px=gx;this.pz=gz;const Vx=nx+this.ovx,Vz=nz+this.ovz;this.X=gx+this.ox;this.Z=gz+this.oz;this.Y=gy;const cy=this.cy=cos(f.yaw),sy=this.sy=sin(f.yaw);
  const om=wrap(f.yaw-this.yaw)/dt;this.yaw=f.yaw;this.om+=(cl(om,-6,6)-this.om)*(1-exp(-8*dt));
  const lx=(Vx*cy-Vz*sy)/sc,lz=(Vx*sy+Vz*cy)/sc,sp=hypot(lx,lz),ux=sp>.01?lx/sp:0,uz=sp>.01?lz/sp:0;
  if(jump){for(const L of LL){L.x=L.sd*L.hx;L.z=L.hz;this.plant(L)}this.init=1;this.mv=0;A.fill(0);this.Av.fill(0)}
  // ---------- ท่าตามสถานะ ----------
  const hit=this.hp!=null&&f.hp<this.hp-.5;this.hp=f.hp;if(hit&&st!='dead'){this.side=Math.random()<.5?-1:1;const k=min(1.4,1.1/ts);this.kick('nk',-2.6*k);this.kick('hdY',this.side*5*k);this.kick('hdR',this.side*3*k);this.kick('che',-1.2*k);this.kick('y',-.5*k);this.kick('rol',this.side*.9*k);this.kick('bend',-this.side*2*k);this.kick('jaw',4*k)}
  if(st!=this.st0){this.st0=st;if(st=='stun'||st=='dead')this.side=Math.random()<.5?-1:1;if(st=='dead')this.dq=0}
  G.fill(0);let w=8/ts,ze=.85,air=0,stand=1,aggr=st!='idle'&&st!='dead',tr=aggr?1:0,dead=0;const t=f.t,s=sin;
  const dx=PP.x-gx,dz=PP.z-gz,D=hypot(dx,dz),bear=wrap(atan2(dx,dz)-f.yaw);
  if(st=='idle'){ // หายใจ มอง ดมพื้น สะบัดหาง
   if((this.evT-=dt)<0){this.ev=Math.random()*4|0;this.evT=1.4+Math.random()*2.6;this.lkY=(Math.random()-.5)*1.7;this.lkP=(Math.random()-.6)*.35;if(this.ev==3)this.tyv[0]+=(Math.random()<.5?-1:1)*7}
   const sn=this.ev==1&&sp<.3;G[I.nk]=sn?.95:.10+this.lkP*.5+s(tm*.7)*.02;G[I.hd]=sn?.10+s(tm*9)*.035:this.lkP*.5;G[I.y]=sn?-.07:0;G[I.che]=sn?.16:0;G[I.nkY]=sn?s(tm*1.3)*.22:this.lkY*.45;G[I.hdY]=sn?s(tm*1.3+.6)*.15:this.lkY*.5;G[I.hdR]=sn?0:this.ev==2?.16*sign(this.lkY):0;G[I.x]=s(tm*.45)*.018;G[I.rol]=s(tm*.45-.4)*.02;G[I.z]=s(tm*.31)*.012;G[I.tlY]=s(tm*1.1)*.22;G[I.jaw]=.05;w=sn?4.5/ts:7/ts}
  else if(st=='chase'){const near=D-f.r<9*sc**.4;G[I.nk]=near?.34:.12;G[I.hd]=near?-.10:0;G[I.y]=near?-.075:-.02;G[I.che]=near?.10:0;G[I.jaw]=.16;G[I.tl]=near?-.25:0;G[I.tlY]=s(tm*3)*.10;w=6/ts}
  else if(st=='w'&&leap){const k=cl(t/mv.w),q=sm(0,.42,k),x=sm(.86,1,k);this.k=0;G[I.y]=lp(-.27*q,-.02,x);G[I.z]=lp(-.22*q,.12,x);G[I.che]=lp(.20*q,-.12,x);G[I.pit]=lp(.12*q,-.26,x);G[I.hip]=-.28*q*(1-x);G[I.nk]=lp(-.10*q,-.05,x);G[I.hd]=.05;G[I.jaw]=.12+.30*q;G[I.tl]=-.35*q+.5*x;G[I.bend]=s(t*17/ts)*.045*sm(.45,.7,k)*(1-x);G[I.wid]=.03*q;w=lp(15,30,x)/ts;ze=.9;if(k>.9)air=1}
  else if(st=='a'&&leap){const k=cl(t/mv.a);air=2;this.k=k;G[I.y]=.62*4*k*(1-k)*(1-.25*k);G[I.pit]=lp(-.32,.27,sm(.10,.78,k));G[I.che]=lp(-.24,.10,sm(.35,.9,k));G[I.hip]=lp(.38,-.42,sm(.30,.85,k));G[I.nk]=lp(-.02,-.22,k);G[I.hd]=-.05;G[I.jaw]=.62*sm(0,.3,k);G[I.tl]=lp(.5,.9,k);w=36/ts;ze=1}
  else if(st=='r'&&leap){const u=t/ts,b=exp(-u*5.5);this.k=u;G[I.y]=-.21*b*sm(0,.05,u+.03)-.03;G[I.che]=.24*b;G[I.pit]=.17*b;G[I.hip]=-.34*b;G[I.nk]=.10-.40*b;G[I.jaw]=.18+.3*b;G[I.tl]=.35*b;G[I.z]=.05*b;w=17/ts;ze=.7;G[I.hz]=.10*b;G[I.fz]=.14*b}
  else if((st=='w'||st=='a'||st=='r')&&mv.p=='bite'){const aim=cl(((gy+.95*sc)-(PP.y+1.0))/max(1.2,D)*.8,-.35,.6);if(st=='w'){const k=sm(0,.62,t/mv.w),x=sm(.86,1,t/mv.w);G[I.z]=-.22*k+.12*x;G[I.y]=-.13*k;G[I.che]=-.10*k;G[I.pit]=-.07*k;G[I.hip]=-.26*k;G[I.nk]=-.66*k;G[I.hd]=.36*k;G[I.jaw]=.12+.62*sm(.45,.9,t/mv.w);G[I.bend]=.10*k*this.side;G[I.hdR]=.10*k*this.side;G[I.tl]=.25*k;G[I.fz]=.10*x;w=19/ts}
   else if(st=='a'){const k=t/mv.a;G[I.z]=.33;G[I.y]=-.09;G[I.che]=.10;G[I.pit]=.05;G[I.hip]=.16;G[I.nk]=.12+aim;G[I.hd]=-.12+aim*.3;G[I.jaw]=k<.45?.78:-.04;G[I.hdR]=-.28*this.side;G[I.fz]=.32;w=k<.45?38/ts:44/ts;ze=.75}
   else{const u=t/ts,b=exp(-u*4.2),sh=s(u*30)*exp(-u*5.5);G[I.z]=.22*b;G[I.y]=-.06*b;G[I.che]=.08*b;G[I.nk]=.14+.10*b;G[I.jaw]=.02+.12*(1-b);G[I.hdY]=sh*.62;G[I.nkY]=sh*.34;G[I.hdR]=-sh*.42;G[I.bend]=-sh*.14;G[I.rol]=sh*.07;G[I.fz]=.22*b;w=24/ts;ze=.75}}
  else if((st=='w'||st=='a'||st=='r')&&mv.p=='breath'){const q=G;if(st=='w'){const k=t/mv.w,i=sm(0,.7,k),x=sm(.82,1,k);q[I.wid]=.07*i;q[I.y]=-.13*i;q[I.z]=-.13*i+.10*x;q[I.che]=-.16*i+.22*x;q[I.hip]=-.12*i;q[I.nk]=-.46*i+.62*x;q[I.hd]=-.10*i+.12*x;q[I.jaw]=.12+.10*i+.5*x;q[I.tl]=.4*i;w=lp(12,24,x)/ts}
   else if(st=='a'){const d=s(tm*46)*.012+s(tm*31)*.010;q[I.wid]=.07;q[I.y]=-.15+d*.6;q[I.z]=-.02+d;q[I.che]=.09+d;q[I.nk]=.17+d*2+s(t*3.1)*.03;q[I.hd]=-.02+s(t*3.1+.6)*.04;q[I.nkY]=s(t*2.6)*.10;q[I.hdY]=s(t*2.6-.5)*.09;q[I.jaw]=.80+d*3;q[I.hip]=-.05;q[I.tl]=.45;w=14/ts}
   else{const u=t/ts,b=exp(-u*4);q[I.wid]=.05*b;q[I.y]=-.07*b;q[I.nk]=.30*(1-b)+.12;q[I.jaw]=.08+.45*b;q[I.hdY]=s(u*22)*.30*exp(-(u-.25)*(u-.25)*30);q[I.hdR]=-q[I.hdY]*.6;w=9/ts}}
  else if((st=='w'||st=='a'||st=='r')){ // หอน: ก้มสูดลม แล้วไล่จากอกขึ้นไปถึงปลายปาก
   if(st!='r'){const T_=mv.w,k=t/T_+(st=='a'?1:0),d=sm(0,.18,k)*(1-sm(.24,.46,k)),i=sm(.20,.50,k),n=sm(.32,.66,k),h=sm(.46,.80,k),j=sm(.55,.80,k),vb=st=='a'||k>.8?s(tm*17)*.012+s(tm*5.2)*.03:0;G[I.nk]=.42*d-1.0*n+vb;G[I.hd]=.20*d-.88*h+vb;G[I.che]=.14*d-.20*i;G[I.pit]=-.10*i;G[I.hip]=-.16*i;G[I.y]=-.06*d-.05*i;G[I.z]=-.06*i;G[I.jaw]=.06+.50*j+vb*2;G[I.tl]=-.15*i+.25*h;G[I.hdR]=s(tm*1.2)*.05*h;w=13/ts;ze=.8;tr=.25*(1-i)}
   else{const u=t/ts,b=exp(-u*5);G[I.nk]=-.5*b+.34*(1-b);G[I.hd]=-.2*b;G[I.jaw]=.10+.2*b;const sh=s(u*24)*.34*exp(-(u-.30)*(u-.30)*40);G[I.hdY]=sh;G[I.hdR]=-sh*.6;G[I.y]=-.06;w=8/ts;ze=.65}}
  else if(st=='stun'){const T_=f.sd,e=sm(T_-.45*ts,T_-.05,t),k=sm(0,.12,t)*(1-e),big=T_>1.2,sway=s(tm*2.6/ts);if(t<.13*ts){G[I.z]=-.16;G[I.pit]=-.14;G[I.nk]=-.50;G[I.hdY]=this.side*.55;G[I.hdR]=this.side*.35;G[I.nkY]=this.side*.3;G[I.rol]=this.side*.13;G[I.y]=-.07;G[I.jaw]=.5;w=24/ts;tr=0}
   else{tr=.2*e;G[I.y]=(big?-.24:-.12)*k;G[I.pit]=(big?.13:.05)*k;G[I.x]=sway*.05*k;G[I.rol]=sway*.10*k;G[I.nk]=(big?.78:.35)*k;G[I.hd]=.12*k;G[I.nkY]=s(tm*2.6/ts-.7)*.22*k;G[I.hdR]=s(tm*2.6/ts-1.1)*.16*k;G[I.hz]=.08*k;G[I.wid]=.05*k;G[I.jaw]=.30+.10*s(tm*9/ts);G[I.tl]=-.4*k;const sh=s(t*22/ts)*.40*sm(T_-.5*ts,T_-.3*ts,t)*(1-sm(T_-.12,T_,t));G[I.hdY]=sh;G[I.hdR]-=sh*.6;w=lp(7,13,e)/ts;ze=.7}}
  else if(st=='dead'){const T_=f.d.boss?1.45:.78,k=t/T_,S=this.side;tr=0;dead=sm(.42,.78,k);this.k=k;const br=k>1.1?s(t*5)*.02*exp(-(k-1.1)*1.6):0;
   const f1_=sm(.08,.34,k),h1_=sm(.34,.62,k),r1=sm(.44,.80,k),n1=sm(.72,.98,k);G[I.y]=-.03-.34*f1_-.10*h1_-.13*r1+br;G[I.pit]=.34*f1_*(1-h1_);G[I.che]=.18*f1_*(1-r1)+br;G[I.hip]=-.35*h1_*(1-r1)-.1*r1;G[I.rol]=S*(-.10*f1_+1.55*r1);G[I.nk]=-.45*sm(0,.1,k)*(1-f1_)-.10*f1_+.24*n1;G[I.hd]=.05+.10*n1;G[I.jaw]=.45*(1-n1)+.16;G[I.nkY]=S*(.42*r1*(1-n1)-.14*n1);G[I.hdY]=S*(.25*r1*(1-n1)-.10*n1);G[I.bend]=S*.16*r1;G[I.tl]=-.2;w=k<.1?20/ts:12/ts;ze=.62}
  // หันมองผู้เล่น
  if(tr){const b=cl(bear,-1.25,1.25),far=D>40?0:1;G[I.nkY]+=b*.42*tr*far;G[I.hdY]+=b*.42*tr*far;if(!leap||st!='a')G[I.hd]+=cl(atan2(gy+sc-PP.y-1.1,max(2,D))-.1,-.4,.35)*.5*tr*far}
  for(let i=0;i<NC;i++){const k=w*w*dt;this.Av[i]=(this.Av[i]+k*(G[i]-A[i]))/(1+2*ze*w*dt+k*dt);A[i]+=this.Av[i]*dt}
  if(A[I.jaw]<-.03)A[I.jaw]=-.03;
  // ---------- จังหวะก้าว ----------
  const Fr=(sp*sc)**2/(9.8*.78*sc),W=this.w,go=sp>.22/ts+(this.mv?0:.06)&&!air&&st!='dead'&&st!='stun'&&!(leap&&st=='r');let gt=this.gt??0;if(gt==0&&Fr>.55)gt=1;else if(gt==1&&Fr<.40)gt=0;if(gt==1&&Fr>2.4)gt=2;else if(gt==2&&Fr<1.8)gt=1;this.gt=gt;
  const kg=1-exp(-6*dt/ts);for(let i=0;i<3;i++)W[i]+=((i==gt?1:0)-W[i])*kg;const lat=abs(ux);
  const lam=max(.62,.78*2.3*max(Fr,.02)**.30)*(1-.40*lat),ex=(W[0]*.54+W[1]*.62+W[2]*.80)*(1-.45*lat),du=min(ex/lam,W[0]*.64+W[1]*.46+W[2]*.32),half=du*lam/2,m=this.mvk=(this.mvk??0)+((go?1:0)-(this.mvk??0))*(1-exp(-10*dt/ts));
  if(go&&!this.mv){this.mv=1;for(const L of LL)L.off=OFF[gt][L.i];this.ph=fr(OFF[gt][LL[1].z<LL[3].z?0:2]+du*.98)}if(!go)this.mv=0;
  const dph=sp*dt/lam;if(go){this.ph=fr(this.ph+dph);for(const L of LL)L.off+=cl(OFF[gt][L.i]-L.off,-dph*.6,dph*.6)}
  const P=this.ph*TAU,nar=1-.38*m*(W[1]*.8+W[2])*(1-lat);let nAir=0;for(const L of LL)if(L.mode)nAir++;
  for(const L of LL){const fz=L.f?A[I.fz]:A[I.hz],hx=L.sd*(L.hx*nar+A[I.wid]*(L.f?1:.5)),hz=(L.f?lp(.41,.42,m):lp(-.44,-.36,m))+fz;
   if(L.mode==0)this.toM(L);
   if(air||dead>.02||L.mode==3){ // ลอยตัว / ล้ม
    if(air==1&&!L.f){continue}if(air==2&&!L.f&&L.mode==0&&L.z>-.98&&this.k<.4)continue;
    if(!air&&!dead){if(L.f||this.k>.055)this.lift(L,2,(L.f?.03:.10)*ts,.02);else continue}
    else{if(L.mode!=3){L.mode=3;L.fold=.2}const k=this.k;let x,y,z,fo;if(dead>.02){this.air3(L,dead,dt);continue}
     if(L.f){const e=sm(.40,.80,k)*(air==2?1:0);x=L.sd*.11;y=lp(.40,.10,e)+A[I.y]*lp(1,.55,e);z=lp(.44,.86,e);fo=lp(1.15,.05,e)}else{const e=sm(.22,.72,k);x=L.sd*.12;y=lp(.26,.30,e)+A[I.y];z=lp(-1.10,-.18,e);fo=lp(.15,.75,e)}
     const r=1-exp(-(air==1?16:30)/ts*dt);L.x+=(x-L.x)*r;L.y+=(y-L.y)*r;L.z+=(z-L.z)*r;L.fold+=(fo-L.fold)*r;L.y=max(L.y,this.ground(L.x,L.z));L.hr=lp(L.hr,.5*(L.f?1-sm(.4,.8,k):1-sm(.2,.7,k)),r);continue}}
   if(go){const q=fr(this.ph-L.off);const tx=hx+ux*half,tz=hz+uz*half;
    if(L.mode==0){const ov=hypot(L.x-hx,L.z-hz);if(q>=du){this.lift(L,1,0,0);L.u0=min(.6,(q-du)/(1-du))}else if(ov>half+.30&&q>.12)this.lift(L,2,.14*ts,.14)}
    if(L.mode==1){if(q<du){L.x=tx;L.z=tz;this.plant(L)}else{const u=cl(((q-du)/(1-du)-L.u0)/(1-L.u0)),k=min(1,sp*.4),mx=-ux*min(.9,(1-du)*lam*.45)*k,mz=-uz*min(.9,(1-du)*lam*.45)*k;this.arc(L,u,tx,tz,mx,mz,(L.f?W[0]*.10+W[1]*.17+W[2]*.27:W[0]*.085+W[1]*.13+W[2]*.24)*(.55+.45*min(1,sp)),L.f?W[0]*.95+W[1]*1.35+W[2]*1.55:W[0]*.55+W[1]*.75+W[2]*1.0)}}}
   else if(L.mode==1)this.lift(L,2,.16*ts,.05);
   else if(L.mode==0&&!dead){const e=hypot(L.x-hx,L.z-hz),o=LL[(L.i+3)%4],o2=LL[(L.i+1)%4];if((e>(st=='idle'?.13:.10)&&nAir<2&&!o.mode&&!o2.mode)||e>.42){this.lift(L,2,.25*ts,.055+min(.08,e*.2));nAir++}}
   if(L.mode==2){L.t+=dt/L.dur;const g2=go?1:0;if(L.t>=1){L.x=hx+ux*half*g2;L.z=hz+uz*half*g2;this.plant(L)}else this.arc(L,L.t,hx+ux*half*g2,hz+uz*half*g2,0,0,L.lift,L.f?.8:.45)}}
  // ---------- ลำตัว ----------
  const b=this.b??=new Float32Array(NC);b.set(A);const w0=W[0]*m,w1=W[1]*m,w2=W[2]*m,am=cl(sp*1.2,.3,1);
  // หายใจและหอบ
  this.pant+=((sp>1.5?1:st=='chase'||st=='stun'?.6:0)-this.pant)*(1-exp(-dt*.7));const br=s(tm*(1.7+3.5*this.pant)/ts);b[I.che]+=br*(.014+.012*this.pant)*(1-dead);b[I.y]+=br*.004;b[I.nk]+=s(tm*(1.7+3.5*this.pant)/ts-.7)*.018*(1-dead);if(!air&&st!='a'&&st!='dead')b[I.jaw]+=this.pant*(.10+.07*s(tm*17/ts));
  const F=cos(P-TAU*.88)*w2,c2=cos(2*P-TAU*.46);
  b[I.y]+=w0*(-.025+.012*cos(2*P-TAU*.1))+w1*(-.055-.030*c2)+w2*(-.105+.050*cos(2*(P-TAU*.36))*am);
  b[I.pit]+=w0*.018*cos(2*P+.6)+w1*(.02+.016*s(2*P))+w2*(.02-.085*cos(P-TAU*.24));
  b[I.che]+=F*.19+w2*.03;b[I.hip]+=-F*.33-w2*.05;b[I.rol]+=w0*.035*cos(P-TAU*.32)+w1*.018*cos(P-TAU*.23)+w2*.025*cos(P-TAU*.5);
  b[I.bend]+=w0*.075*cos(P-TAU*.32)+w1*.035*cos(P)+w2*.02*cos(P);b[I.x]+=w0*.016*cos(P-TAU*.32);b[I.twi]+=w0*.05*cos(P-TAU*.07)+w1*.03*cos(P);
  b[I.nk]+=w0*(.10+.045*cos(2*P-TAU*.35))+w1*(.10+.02*c2)+w2*(.20-.05*cos(P-TAU*.2));b[I.tl]+=w1*.30+w2*(.75+.12*cos(P-TAU*.3));
  // เลี้ยว: งอตัวและเอียงเข้าโค้ง
  const oc=this.om*(1-dead);b[I.bend]+=cl(oc*.13,-.34,.34);b[I.rol]-=cl(oc*sp*sc/9.8*.8,-.30,.30)*(st=='dead'?0:1);b[I.nkY]+=cl(oc*.10,-.3,.3);
  // ความลาดเอียงพื้น
  const gF=this.ground(0,.42),gH=this.ground(0,-.45),ks=1-exp(-12*dt);if(jump){this.sl=(gF-gH)/.87;this.bg=(gF+gH)/2}this.sl+=((gF-gH)/.87-this.sl)*ks;this.bg+=((gF+gH)/2-this.bg)*ks;const slope=-atan2(cl(this.sl,-.8,.8),1);b[I.pit]+=slope*(air==2?.4:.92);b[I.y]+=this.bg;
  // ---------- ลงโครง ----------
  const Dm=this.D,Pm=this.P;let drop=0,dpit=0;
  for(let it=0;it<2;it++){const R=Dm.root;rx(q1,b[I.pit]+dpit);rz(q2,b[I.rol]);R.copy(q2).multiply(q1);Pm.root.copy(a.B.root.userData.pos);Pm.root.x+=b[I.x];Pm.root.y+=b[I.y]-drop;Pm.root.z+=b[I.z];
   Dm.chest.copy(R).multiply(ry(q1,b[I.bend])).multiply(rx(q2,b[I.che])).multiply(rz(q3,-b[I.twi]*.6));Dm.hips.copy(R).multiply(ry(q1,-b[I.bend])).multiply(rx(q2,b[I.hip])).multiply(rz(q3,b[I.twi]));this.fk('chest');this.fk('hips');
   let eF=0,eH=0;for(const L of LL){const u=a.B[L.n[0]].userData,D_=L.f?Dm.chest:Dm.hips;v1.copy(u.off);if(L.f){const g=cl((L.z-.42)*.20,-.075,.075);L.gl+=(g-L.gl)*(1-exp(-30*dt));v1.z+=L.gl;v1.y-=abs(L.gl)*.25;L.sy=v1.y-u.off.y}L.S.copy(v1).applyQuaternion(D_).add(L.f?Pm.chest:Pm.hips);
     // ส้นเท้ายกตอนปลายก้าว
     if(L.mode<3&&!it){const bk=(L.f?.40:-.40)-L.z;const h=L.mode==0?cl((bk-.10)*2.3,0,.95):L.hr*exp(-dt*7);L.hr=L.mode==0?max(h,L.hr*exp(-dt*16)):h}
     const hs=L.hr+slope*(1-dead);v2.set(L.x,L.y+BALL_Y*cos(hs)+BALL_Z*sin(hs),L.z+BALL_Y*sin(hs)-BALL_Z*cos(hs));L.J.copy(v2);
     if(L.mode==0&&!dead){const mxR=(L.l[0]+L.l[1]+L.l[2])*.975,h2=(v2.x-L.S.x)**2+(v2.z-L.S.z)**2,need=L.S.y-v2.y-sqrt(max(.04,mxR*mxR-h2));if(need>0){if(L.f)eF=max(eF,need);else eH=max(eH,need)}}}
   if(it||(!eF&&!eH))break;drop=(eF*.36+eH*.44)/.8;dpit=(eF-eH)/.8;this.dr=drop}
  // คอ หัว ปาก: นิ่งในโลก ไม่แกว่งตามลำตัว
  const inh=.28,tors=b[I.pit]+dpit+b[I.che],npi=b[I.nk]+tors*inh,hpi=npi*.42+b[I.hd]+slope*.25,rk=lp(.35,1,dead);
  Dm.neck.copy(rz(q1,b[I.rol]*rk)).multiply(ry(q2,b[I.bend]*.8+b[I.nkY])).multiply(rx(q3,npi)).multiply(rz(q1,b[I.hdR]*.4));this.fk('neck');
  Dm.head.copy(rz(q1,b[I.rol]*rk)).multiply(ry(q2,b[I.bend]*.6+b[I.nkY]+b[I.hdY])).multiply(rx(q3,hpi)).multiply(rz(q1,b[I.hdR]));this.fk('head');Dm.jaw.copy(Dm.head).multiply(rx(q1,b[I.jaw]));this.fk('jaw');
  // หาง: ข้อต่อสปริงไล่ตามกัน
  {const vy=(Pm.hips.y-(this.lhy??Pm.hips.y))/dt;this.lhy=Pm.hips.y;const ay=cl(vy-this.pvy,-1.5,1.5);this.pvy=vy;let py=b[I.tlY]-cl(this.om*.28,-.7,.7)-b[I.bend]*.8,pp=b[I.tl]*.55;const n=min(3,1+(dt*60|0)),h=dt/n;for(let i=0;i<4;i++){const wt=(15-i*2.2)/ts,zt=.34;for(let q=0;q<n;q++){this.tyv[i]=(this.tyv[i]+wt*wt*h*(py-this.ty[i]))/(1+2*zt*wt*h+wt*wt*h*h);this.ty[i]+=this.tyv[i]*h;this.tpv[i]=(this.tpv[i]+wt*wt*h*(pp-this.tp[i]))/(1+2*zt*wt*h+wt*wt*h*h);this.tp[i]+=this.tpv[i]*h}if(ay)this.tpv[i]-=ay*(.5+.25*i);py=this.ty[i]*1.12+s(tm*2/ts-i*.8)*.03;pp=this.tp[i]*1.05+b[I.tl]*.14;
     Dm['tail'+i].copy(Dm.hips).multiply(ry(q1,cl(this.ty[i],-1.2,1.2))).multiply(rx(q2,cl(this.tp[i],-.75,1.6)));this.fk('tail'+i)}}
  // ขา
  rz(qf,b[I.rol]*dead);for(const L of LL)this.leg(L,slope,dead);
  for(const n of a.list){const u=n.userData,k=n.name,pa=n.parent.isBone?n.parent.name:null;q1.copy(Dm[k]).multiply(u.q);if(pa){q2.copy(Dm[pa]).multiply(n.parent.userData.q).invert();n.quaternion.copy(q2).multiply(q1)}else n.quaternion.copy(q1)}
  a.B.root.position.copy(Pm.root);for(const L of LL)if(L.f){const n=a.B[L.n[0]],u=n.userData;n.position.copy(u.lp).add(v1.set(0,L.sy,L.gl).applyQuaternion(n.parent.userData.iq))}
  a.root.position.set((this.ox*cy-this.oz*sy),0,(this.ox*sy+this.oz*cy));this.sp=sp;a.g.updateMatrixWorld(true)}
 fk(n){const u=this.a.B[n].userData,p=this.a.B[n].parent.name;this.P[n].copy(u.off).applyQuaternion(this.D[p]).add(this.P[p])}
 // เส้นทางเท้าช่วงยก: เริ่มไหลตามพื้น ยกพับ แล้วยื่นลงพร้อมความเร็วใกล้พื้น
 arc(L,u,tx,tz,mx,mz,h,fo){const u2=u*u,u3=u2*u,a=2*u3-3*u2+1,b=u3-2*u2+u,c=1-a,d=u3-u2;L.x=a*L.ax+c*tx+b*mx+d*mx*.8;L.z=a*L.az+c*tz+b*mz+d*mz*.8;const g=this.ground(L.x,L.z),e=sin(PI*u**.85);L.y=lp(L.ay,g,sm(0,.5,u));if(L.y<g)L.y=g;L.y+=h*e*e**.15;L.fold=fo*sin(PI*min(1,u**.72*1.02))**1.3}
 // ขาตอนล้มนอนตะแคง: พิกัดติดลำตัว แล้ววางลงพื้น
 air3(L,k,dt){const R=this.A[I.rol],y0=.82+this.A[I.y]+(this.bg||0);if(L.mode!=3){L.mode=3;L.kx=L.x;L.ky=L.y;L.kz=L.z}const top=L.sd*this.side>0,lx=L.sd*(top?.10:.13),ly=L.f?-.60:-.56,lz=L.f?(top?.62:.74):(top?-.50:-.28);const tx=lx*cos(R)-ly*sin(R),ty=y0+lx*sin(R)+ly*cos(R),r=1-exp(-16*dt/this.ts);const g=(this.bg||0);L.x+=(tx-L.x)*r;L.z+=(lz-L.z)*r;const yy=max(ty-.06,g+(top?.10:.0));L.y+=(yy-L.y)*r;L.y=max(L.y,g-.02);L.fold+=((top?.35:.15)-L.fold)*r;L.hr+=(.0-L.hr)*r}
 leg(L,slope,dead){const D=this.D,P=this.P,n=L.n,S=L.S;v4.copy(L.J).sub(S);if(dead)v4.applyQuaternion(q3.copy(qf).invert());const th=atan2(v4.z,-v4.y);let al=L.f?.10+.78*cl(th,-.9,.8):.18+.85*cl(th+.14,-.9,.9);al-=L.fold;if(L.mode==0)al-=L.hr*.25;
  // เป้าข้อมือ/ข้อเท้าหลัง
  v2.set(v4.x,v4.y+L.l[2]*cos(al),v4.z-L.l[2]*sin(al));let d=v2.length();const l0=L.l[0],l1=L.l[1],mx=(l0+l1)*.992,mn=abs(l0-l1)+.07;const d0=d;d=cl(d,mn,mx);v2.multiplyScalar(d/d0);v3.copy(v2).divideScalar(d);
  const x=(l0*l0-l1*l1+d*d)/(2*d),h=sqrt(max(0,l0*l0-x*x));v1.set(L.sd*.10,0,L.f?-1:1);v1.addScaledVector(v3,-v1.dot(v3)).normalize();v1.multiplyScalar(h).addScaledVector(v3,x); // ศอก/เข่า
  const j2=v2;q1.setFromUnitVectors(L.d[0],v3.copy(v1).divideScalar(l0));D[n[0]].copy(q1);v3.copy(j2).sub(v1).normalize();D[n[1]].setFromUnitVectors(L.d[1],v3);v3.copy(v4).sub(j2);const e=v3.length();v3.divideScalar(e||1);D[n[2]].setFromUnitVectors(L.d[2],v3);L.err=abs(e-L.l[2]);
  // อุ้งเท้า: ราบพื้นตอนยืน พับตามข้อมือตอนยก
  const pp=L.hr+slope*(1-dead)+(L.mode==0?0:L.fold*(L.f?.95:.75));rx(D[n[3]],pp);if(dead)for(let i=0;i<4;i++)D[n[i]].premultiply(qf)}
}

// ---------- พญานาคบอส: หัวมีน้ำหนัก ลำคอไล่ตามกันเป็นคลื่น ขดก่อนฉก ----------
const angD=(a,b)=>wrap(b-a);
export class Naga{
 constructor(f,CY,NR){this.f=f;this.CY=CY;this.NR=NR;this.v=V();this.p=[...Array(13)].map(V);this.tg=[...Array(13)].map(V);this.pv=[...Array(13)].map(V);this.cv=new T.CatmullRomCurve3(this.p,false,'centripetal');this.L=[...Array(97)].map(V);this.h=V();this.base=V();this.fw=V();this.F=V();this.U=V();this.S=V();this.s0=V();
  this.a=new Float32Array(5);this.av=new Float32Array(5);this.side=1;this.coil=0;this.str=0;this.hp=null;this.vy=null;this.yv=0;this.gulp=-1;this.gu=0;this.rd=k=>{const r=this.NR(k,f.d.sc*.20),g=this.gulp;return r*(1+.035*this.br*exp(-((k-.16)**2)/.006)+(g>=0?.24*this.gu*exp(-((k-g)**2)/.0012):0))};this.fin=k=>(1.5+1.2*sin(min(1,k*4)*PI))*(1-k)+(k>.9?2.6*(k-.9)*10:0);this.tail=k=>k>.88?2.4*(k-.88)*8:0;this.R={head:[0,0,0],jaw:[0,0,0]}}
 // a: 0 ก้มเงย 1 เอียง 2 ส่ายหน้า 3 ปาก 4 ขด
 sp(i,t,w,z,dt){const k=w*w*dt;this.av[i]=(this.av[i]+k*(t-this.a[i]))/(1+2*z*w*dt+k*dt);return this.a[i]+=this.av[i]*dt}
 update(dt){const f=this.f,c=f.c,d=f.d,P=c.P.pos,a=f.a,A=c.arena.nakha,t=c.t;if(f.sleep||!a.g.visible){this.hp=null;return}dt=min(dt,.1);const st=f.st,ft=f.t,mv=f.mv,T_=x=>mv&&mv.p==x&&(st=='w'||st=='a'||st=='r'),bite=T_('bite'),br=T_('breath'),sc=d.sc;
  if(this.st0!=st){this.st0=st;this.s0.copy(f.hd||this.h);if(st=='w'||st=='stun'||st=='dead')this.side=Math.random()<.5?-1:1}
  f.rise+=((st=='dead'&&ft>1.5?-.4:1)-(f.rise||0))*(1-exp(-1.6*dt));f.ga=f.ga??0;f.ga+=(f.goto-f.ga)*(1-exp(-1.2*dt));const ga=f.ga,sg=sin(ga),cg=cos(ga),s=sin,base=this.base.set(A.x+sg*37,-6,A.z+cg*37),h=this.h,S=this.side;
  // เป้าหมายของหัว + สปริง
  let R=24.5,y=12.2+s(t*1.1)*.8+s(t*.53)*.5,lx=s(t*.62)*1.5,w=6.2,z=.68,tilt=.22+s(t*1.1-.6)*.05,roll=s(t*.7)*.07,look=s(t*.47)*.10,jaw=.10+.05*s(t*2),coil=.25+.12*s(t*.8),aw=8,az=.6,fix=0;this.br=s(t*1.5);this.gulp=-1;this.gu=0;
  const lead=.15,k=mv?ft/mv.w:0;
  if(bite){
   if(st=='w'&&ft<mv.w-lead){const u=ft/(mv.w-lead),q=sm(0,.62,u),hold=sm(.6,.8,u);R=lp(24.5,28.5,q);y=lp(12.6,16.8,q)+s(ft*26)*.10*hold;lx=S*3.2*s(q*PI*.5)*(1-.35*hold);coil=lp(.2,1,q);tilt=lp(.1,.42,q);roll=S*.16*q;jaw=lp(.08,.78,sm(.5,.95,u));w=8.5;z=.8;aw=13;this.s0.copy(f.hd||h)}
   else if(st=='w'||(st=='a'&&ft<.03)){ // ฉก: พุ่งเส้นตรงเร็วขึ้นเรื่อย ๆ ถึงเป้าตอนวงเตือนลั่น
    const u=cl((st=='w'?ft-(mv.w-lead):lead+ft)/(lead+.01)),e=u*u*(1.6-.6*u);fix=1;h.copy(f.aim);h.y+=2.0;h.lerpVectors(this.s0,h,e);h.y+=s(u*PI)*.8;coil=1-u*1.6;tilt=lp(.42,.62,u);jaw=.92;aw=34;az=.9}
   else{const g=st=='a'?ft:ft+mv.a,up=st=='r'&&ft>1.9;h.copy(f.aim);y=f.aim.y+1.95+1.5*exp(-g*7)*s(g*13)+(g>.5?s(t*2.1)*.14:0);const qx=(h.x-base.x),qz=(h.z-base.z),ql=hypot(qx,qz)||1,bk=1.1*exp(-g*3.5);h.x-=qx/ql*bk;h.z-=qz/ql*bk;h.y=y;fix=2;w=up?4.5:19;z=.7;tilt=up?-.12:lp(.34,.04,sm(0,.35,g));coil=up?.5:.05;jaw=g<.10?.75:lp(.02,.17,sm(.3,.7,g));look=s(g*17)*.30*exp(-((g-.32)**2)*16);roll=-look*.5+S*.10*exp(-g*3);aw=20;az=.55}}
  else if(br){if(st=='w'){const q=sm(0,.6,k),x=sm(.80,1,k);R=lp(24.5,28,q)-3*x;y=lp(12.2,14.6,q)-3.5*x;tilt=lp(.15,-.22,q)+.40*x;coil=lp(.25,.8,q)*(1-x);jaw=.14+.12*q+.6*x;this.gulp=lp(.42,.02,sm(.15,.98,k));this.gu=1;w=7;aw=11}else if(st=='a'){const sw=s(ft*4.2);R=22.5+.35*s(ft*39);y=8.4+.12*s(ft*31);lx=sw*.5;tilt=.12+.03*s(ft*43);look=sw*.07;roll=s(ft*3.1)*.06;jaw=.98+.05*s(ft*37);coil=.1;this.gulp=fr(1-ft*2.6)*.4;this.gu=.6;w=9;aw=22}else{const u=ft/mv.r;R=25;y=8.4+2.6*u;tilt=.34-.2*u;jaw=.45*(1-sm(0,.5,u));look=s(ft*15)*.2*exp(-((ft-.35)**2)*20);roll=-look*.6;w=5}}
  else if(T_('tail')||T_('rise')){const e=T_('rise'),q=st=='r'?1-sm(0,.7,ft/mv.r):sm(0,.35,st=='w'?k:1);y=lp(12.4,e?16.6:15,q)+s(ft*24)*.07*q;R=lp(24.5,27,q);tilt=lp(.2,-.42,q);jaw=lp(.1,.80,q)+.04*s(ft*30)*q;roll=s(t*(e?3.2:2))*.12*q;look=s(t*2.3)*.16*q;coil=.55*q;if(!e&&st=='a'){tilt=.1;look=S*.35;y=13.5}w=7;aw=9}
  else if(T_('dive')){if(st=='w'){const q=sm(.1,1,k);R=lp(25,33,q);y=lp(12.5,14.5,s(min(1,k*1.4)*PI*.5))-6*sm(.6,1,k);tilt=lp(-.15,.8,sm(.4,1,k));jaw=.08}else{R=34;y=-9;tilt=.95;jaw=.05;w=5}coil=.4}
  if(st=='stun'){const q=sm(0,.18,ft);R=17;y=A.y+2.5+s(t*1.7)*.22;lx=s(t*1.1)*1.1;tilt=ft<.2?-.55:.10+.07*s(t*1.7);roll=ft<.25?S*.5:S*.16+s(t*1.2)*.14;look=ft<.25?S*.5:s(t*1.1-.8)*.24;jaw=ft<.25?.8:.34+.07*s(t*3.4);w=ft<.16?3:7;z=.42;coil=.1*q;f.vul=.3;if(ft>f.sd-.5){const e=s((ft-f.sd)*20)*.28;look=e;roll=-e*.7;tilt=0}}
  if(st=='dead'){if(ft<.55){R=26;y=15.5;tilt=-.62;roll=S*.3*s(ft*14);look=s(ft*17)*.28;jaw=.95;w=7}else{const u=ft-.55;R=lp(24,19,sm(0,.6,u));y=A.y+1.75;lx=S*3.4;tilt=lp(.5,.02,sm(.2,.8,u));roll=S*1.15*sm(.25,.95,u);jaw=.5-.15*sm(.6,1.2,u);look=S*.2;w=5.4;z=.5}coil=0;aw=6;az=.55}
  if(fix!=1){if(fix!=2)h.set(A.x+sg*R+cg*lx,y,A.z+cg*R-sg*lx);h.y=lp(-12,h.y,cl(f.rise));f.hd??=base.clone().setY(-10);const kk=w*w*dt,dn=1/(1+2*z*w*dt+kk*dt);for(const ax of['x','y','z']){this.v[ax]=(this.v[ax]+kk*(h[ax]-f.hd[ax]))*dn;f.hd[ax]+=this.v[ax]*dt}}else{f.hd??=h.clone();this.v.subVectors(h,f.hd).divideScalar(dt).multiplyScalar(.12);f.hd.copy(h)}
  if((bite&&st=='r')||st=='stun'||st=='dead'&&f.rise>.95){const m=(st=='dead'?A.y:bite?f.aim.y:A.y)+1.25;if(f.hd.y<m&&!(st=='stun'&&f.hd.y<0)){f.hd.y=m;if(this.v.y<0)this.v.y*=-.32}}
  if(f.hd.y<0&&!f.sp){f.sp=1;c.fx.prim.smoke(f.hd.clone().setY(.4),18,'water',{r:3,spd:[3,6],size:[1,2.6]})}else if(f.hd.y>1)f.sp=0;
  // ทิศของตัว (ใช้คำนวณวงเตือน) คงสูตรเดิม; ทิศที่เห็นตามมาอย่างมีน้ำหนัก
  const fy=atan2(P.x-f.hd.x,P.z-f.hd.z);if(!(st=='a'||st=='r'&&bite)&&!(br&&st!='w')&&!(st=='w'&&ft>mv?.w*.5)&&st!='dead')f.yaw+=angD(f.yaw,fy)*min(1,3.2*dt);f.pos.set(f.hd.x,A.y,f.hd.z);
  if(this.vy==null){this.vy=f.yaw;this.yv=0}{const wy=bite&&st!='r'?22:9,kk=wy*wy*dt;this.yv=(this.yv+kk*angD(this.vy,f.yaw))/(1+2*.62*wy*dt+kk*dt);this.vy=wrap(this.vy+this.yv*dt)}
  if(this.hp!=null&&f.hp<this.hp-.5&&st!='dead'){const q=Math.random()<.5?-1:1;this.av[0]-=1.5;this.av[1]+=q*1.7;this.av[2]+=q*1.5;this.av[3]+=2}this.hp=f.hp;
  const tl=this.sp(0,tilt+(bite&&st!='r'?0:cl(-this.v.y*.018,-.3,.35)),aw,az,dt),rl=this.sp(1,roll-cl(this.yv*.16,-.3,.3),aw*.8,az,dt),lk=this.sp(2,look,aw,az,dt),jw=max(-.02,this.sp(3,jaw,bite&&st!='w'?40:aw*1.5,.85,dt)),co=this.sp(4,coil,bite&&(st!='r')&&ft>mv.w-lead||st=='a'?26:7,.75,dt);f.c0t=tl;
  const yw=this.vy+lk,fw=this.fw.set(sin(yw),0,cos(yw)),F=this.F.set(fw.x*cos(tl),-sin(tl),fw.z*cos(tl)),U=this.U.set(fw.x*sin(tl),cos(tl),fw.z*sin(tl)),p=this.p,g=this.tg,at=(o,q)=>o.copy(f.hd).addScaledVector(F,q*sc).addScaledVector(U,this.CY*sc);
  at(g[0],.14);at(g[1],-.06);at(g[2],-.32);const nk=g[2];g[3].copy(nk).addScaledVector(fw,-2.6);g[3].y=nk.y-.9-co*.7;
  // คอรูปตัว S: ขดมากก่อนฉก เหยียดตรงตอนพุ่ง
  const bx=base.x,bz=base.z,cx=cg,cz=-sg,sw=s(t*.95-1.1)*.9*(1-min(1,this.v.length()*.02)),lat=(co*S*2.4+sw);
  g[4].set(lp(nk.x-fw.x*6,bx,.35)+fw.x*co*3.6+cx*lat,max(nk.y-3.4-co*2.4,-1),lp(nk.z-fw.z*6,bz,.35)+fw.z*co*3.6+cz*lat);
  const sw2=s(t*.95-2.1)*1.3-co*S*2.6;g[5].set(lp(nk.x,bx,.72)-fw.x*co*2.4+cx*sw2,nk.y*.36-1.5+co*1.2,lp(nk.z,bz,.72)-fw.z*co*2.4+cz*sw2);g[6].set(bx+cx*s(t*.95-3)*.8,-5,bz+cz*s(t*.95-3)*.8);
  // โค้งลำตัวเหนือน้ำ: คลื่นไล่ไปทางหาง
  const arc=(i,o,r,y0,am)=>{const q=ga+o+s(t*.34)*.05,rr=r+s(t*.85-i*1.15)*1.4;g[i].set(A.x+sin(q)*rr,y0+s(t*.85-i*1.15+.8)*am,A.z+cos(q)*rr)};arc(7,.42,42,2.7,1.0);arc(8,.75,41,-5.3,.7);arc(9,1.1,40,2.0,1.1);arc(10,1.4,38,-4.9,.6);
  if(T_('tail')){const q=c.tl.find(x=>x.fx=='tail');if(q){this.tx=q.x;this.tz=q.z}else if(st=='w'&&ft<.05){this.tx=A.x;this.tz=A.z}const tx=this.tx??A.x,tz=this.tz??A.z,u=st=='w'&&ft<mv.w-.13,rs=sm(0,.6,k),wg=s(ft*7)*1.6*rs;g[11].set(lp(g[10].x,tx,.45)+cx*wg,u?lp(5,17,rs):st=='r'?5+s(ft*9)*.6:4.6,lp(g[10].z,tz,.45)+cz*wg);g[12].set(tx-cx*wg*1.6,u?lp(8,25,rs):A.y+1,tz-cz*wg*1.6)}
  else{arc(11,1.7,37,4,1.0);arc(12,1.86,36,9,1.5);g[12].x+=s(t*1.5)*1.4*cx;g[12].z+=s(t*1.5)*1.4*cz}
  if(!this.on){this.on=1;for(let i=0;i<13;i++)p[i].copy(g[i])}
  for(let i=0;i<13;i++){if(i<4){p[i].copy(g[i]);continue}const slam=T_('tail')&&i>10,wi=slam?(st=='w'&&ft<mv.w-.13?7:30-(12-i)*3):i<6?(bite&&st!='r'&&ft>mv.w-lead||bite&&st=='a'?26-(i-4)*6:10-(i-4)*2):6,zi=slam&&st!='w'?.62:.6,kk=wi*wi*dt,dn=1/(1+2*zi*wi*dt+kk*dt),v=this.pv[i];v.x=(v.x+kk*(g[i].x-p[i].x))*dn;v.y=(v.y+kk*(g[i].y-p[i].y))*dn;v.z=(v.z+kk*(g[i].z-p[i].z))*dn;p[i].addScaledVector(v,dt)}
  if(T_('tail')&&p[12].y<A.y+.9){p[12].y=A.y+.9;this.pv[12].y*=-.3}
  for(let i=0;i<97;i++){const u=i/96;this.cv.getPoint(u<.22?u*1.36:.2992+(u-.22)*.8985,this.L[i])}f.body.set(this.L,this.rd,this.fin,this.tail,f.nk);
  const D_=this.R;D_.head[0]=tl;D_.head[2]=rl;D_.jaw[0]=jw;a.beast(dt,D_,60);a.g.position.copy(f.hd);a.g.rotation.set(0,yw,0);a.g.updateMatrixWorld(true);a.u.uEk.value+=((st=='w'?2.4:1)-a.u.uEk.value)*(1-exp(-6*dt))}
}
// ---------- พญานาคที่ให้ขี่: คลื่นว่ายไล่จากคอไปหาง ----------
const side=V(),UP=new T.Vector3(0,1,0);
export function swim(L,t){let s=0;for(let i=1;i<L.length;i++){const a=L[i-1],b=L[min(L.length-1,i+1)];v2.copy(b).sub(a);s+=v2.length()*.5;const k=sm(12,48,s);if(k<=0)continue;side.crossVectors(v2,UP);const l=side.length();if(l<1e-4)continue;L.w??=new Float32Array(L.length*4);side.multiplyScalar(1/l);const w=s*.115-t*1.9,am=k*3.6;L.w[i*4]=side.x*sin(w)*am;L.w[i*4+1]=sin(w*.8+1.2)*am*.42;L.w[i*4+2]=side.z*sin(w)*am;L.w[i*4+3]=1}
 if(L.w)for(let i=1;i<L.length;i++)if(L.w[i*4+3]){L[i].x+=L.w[i*4];L[i].y+=L.w[i*4+1];L[i].z+=L.w[i*4+2];L.w[i*4+3]=0}}
const HR={head:[0,0,0],jaw:[0,0,0]};
export function ride(n,dt,t){const y=n.userData.yaw,r=dt>0?wrap(y-(n.y0??y))/dt:0;n.y0=y;n.bk=(n.bk??0)+(cl(-r*.9,-.38,.38)-(n.bk??0))*(1-exp(-2.2*dt));const c=t%11,ro=sm(7.6,8.2,c)*(1-sm(9.2,10,c));HR.head[0]=-.05*ro+sin(t*1.9)*.018;HR.head[1]=cl(r*.12,-.07,.07)+sin(t*.6)*.03;HR.head[2]=n.bk+sin(t*.9)*.05;HR.jaw[0]=.09+.05*sin(t*1.7)+.55*ro+.04*sin(t*21)*ro;return HR}

// ---------- ควาย: ขาแข็งท่อนเดียว เหยียบแล้วเท้าไม่ไถล ตัวโยกตามจังหวะ ----------
const OXW=[.75,.25,.5,0],OXG=[.62,.50,.12,0]; // ลำดับในโมเดล: หน้าขวา(-x) หน้าซ้าย หลังขวา หลังซ้าย
export function ox(g,v,dt,t,idle){const u=g.userData,s=g.scale.x,L=u.legs,bd=g.children[0],hd=u.head;v=abs(v)/s;const o=u.ox??={ph:Math.random(),v:0,g:0,o:[...OXW],hy:hd.position.y,hz:hd.position.z,n:0};o.v+=(v-o.v)*(1-exp(-12*dt));const Fr=v*v*s/9.8,m=sm(.05,.6,o.v);o.g+=((Fr>2.2?1:0)-o.g)*(1-exp(-4*dt));
 const lam=max(.95,2.3*max(Fr,.02)**.3),ex=lp(.78,.98,o.g),du=min(lp(.64,.34,o.g),ex/lam),half=du*lam/2,dp=v*dt/lam;o.ph=fr(o.ph+dp);for(let i=0;i<4;i++){o.o[i]+=cl((o.g>.5?OXG:OXW)[i]-o.o[i],-dp*.5,dp*.5);const q=fr(o.ph-o.o[i]);let z,h=0;if(q<du)z=half-q*lam;else{const w=(q-du)/(1-du),w2=w*w,w3=w2*w,mm=-min(.7,(1-du)*lam*.4);z=(2*w3-3*w2+1)*-half+(3*w2-2*w3)*half+(w3-2*w2+w)*mm+(w3-w2)*mm*.6;h=sin(PI*w**.85)*lp(.12,.26,o.g)}
  z*=m;h*=m;const a=Math.asin(cl(z,-.8,.8));L[i].rotation.x=-a;L[i].position.y=cos(a)+h*.45;L[i].scale.y=1-h*.55}
 const P=o.ph*TAU,w=m*(1-o.g),r=m*o.g,br=sin(t*1.5)*.008;bd.position.y=br-.035*w-.05*r+.018*w*cos(2*P-2.2)+.075*r*cos(P-.9);bd.rotation.x=.012*w*sin(2*P)+.075*r*cos(P-2.5);bd.rotation.z=.030*w*cos(P-TAU*.32)+(1-m)*sin(t*.4)*.008;
 o.n+=(idle?dt:0);const gz=idle?sm(.2,.7,sin(t*.23+o.hy*9))*(1-m):0;hd.position.y=o.hy+bd.position.y-gz*.18-bd.rotation.x*1.2;hd.rotation.x=.18*(1-m)+sin(t*.9)*.05*(1-m)+w*(.10+.055*cos(2*P-1.2))+r*(.12-.13*cos(P-2.2))+gz*(.75+sin(t*7)*.03);hd.rotation.y=(1-m)*(1-gz)*sin(t*.31)*.28;hd.rotation.z=(1-m)*sin(t*1.3)*.03}
