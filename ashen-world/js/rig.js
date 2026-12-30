// กระดูกสัตว์: สี่ขา (ม้านิลมังกร ราชสีห์ คชสีห์ ควาย) และนกยักษ์ (หงส์ หัสดีลิงค์)
// เท้าวางติดพื้นจริงด้วย IK จังหวะเดินและควบคิดจากความเร็วจริง ปีกพับแบบนกจริงด้วยกระดูกพัดขน
import * as T from './three.module.min.js';
const {sin,cos,abs,min,max,atan2,acos,PI,exp,hypot,sqrt}=Math,TAU=PI*2,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,lp=(a,b,k)=>a+(b-a)*k,sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},fr=x=>x-Math.floor(x),dm=(a,b,k,dt)=>a+(b-a)*(1-exp(-k*dt));
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),q1=new T.Quaternion(),q2=new T.Quaternion(),q3=new T.Quaternion(),m1=new T.Matrix4(),v1=V(),v2=V(),v3=V(),v4=V();
const OW=[.75,.25,.5,0],OT=[.5,0,0,.5],OG=[.62,.50,.12,0]; // เดิน เหยาะ ควบ : หน้าขวา หน้าซ้าย หลังขวา หลังซ้าย
const LG=[['f','r',-1],['f','l',1],['h','r',-1],['h','l',1]];
// สถานะที่ส่งเข้ามา: v ความเร็ว(ม./วิ) turn อัตราเลี้ยว air 0..1 vy up ยกหน้า(ผาดโผน) kick ยกหลัง nk ก้มคอ jaw อ้าปาก lk [หัน,ก้ม] idle gr(x,z)->สูงพื้นเทียบตัว
function attention(r,S,t,dt){
 const p=r.A.faMotion?.value;if(!p)return;
 p.x=sm(.4,14,r.vv);p.y=dm(p.y,cl(S.turn||0,-1,1),6,dt);
 p.z=dm(p.z,cl((S.lk?.[0]||0)+p.y*.6,-1,1),11,dt);p.w=t;
}
// Rest-space contact envelope sampled once per model. The lowest point moves
// from heel to toe as a foot rolls. No per-frame mesh readback or raycasts.
const soles=new WeakMap();
function pads(A,legs,bird=false){
 const geo=A.parts.foot.geometry;
 if(soles.has(geo))return soles.get(geo);
 const {position:p,skinIndex:J}=geo.attributes;
 const tables=legs.map(()=>new Float32Array(37).fill(-1));
 const ids=legs.map(L=>A.list.indexOf(L.b[3]));
 for(let i=0;i<p.count;i++){
  const j=ids.indexOf(J.getX(i));if(j<0)continue;
  const L=legs[j],z=p.getZ(i)-L.H[0],y=p.getY(i)-L.H[1];
  // Keep the toe pads, not the shins or decorative cuffs.
  if(y>.085)continue;
  const h=tables[j];
  for(let k=0;k<h.length;k++){
   const a=(k-4)*.04;
   h[k]=max(h[k],z*sin(a)-y*cos(a));
  }
 }
 for(const h of tables)for(let i=0;i<h.length;i++)
   h[i]=cl(h[i]-(bird?.07:0),-.025,.13);
 soles.set(geo,tables);return tables;
}
function contact(h,angle){
 const k=cl(angle*25+4,0,35.999),i=k|0;
 return lp(h[i],h[i+1],k-i);
}
// Ground travel in model metres. Reject spawn/warp discontinuities. The body
// responds to changes in speed, but a planted foot follows measured travel.
function travel(r,S,dt,v){
 const p=r.A.g.position,dx=p.x-(r.x0??p.x),dz=p.z-(r.z0??p.z);
 r.x0=p.x;r.z0=p.z;
 const d=hypot(dx,dz)/r.s;
 const actual=d<dt*max(3,v*1.65)+.08?d:v*dt;
 // Keep edited poses and stationary preview rigs cycling outside the map.
 if(!S.gr&&!S.fly&&!S.air&&d<1e-6&&v>.1){r.travel=v*dt}
 else r.travel=actual;
 r.pace=dm(r.pace??v,r.travel/dt,13,dt);
 const a=cl((r.pace-(r.lastPace??r.pace))/dt,-22,20);
 r.lastPace=r.pace;
 r.load=dm(r.load||0,a/22,a<0?9:6,dt);
 // Absorb touchdown through the legs, then restore the seat height.
 const land=S.dy||0;
 r.sink=dm(r.sink||0,land,land<(r.sink||0)?23:11,dt);
 r.turnLag=dm(r.turnLag||0,cl(S.turn||0,-2,2),4,dt);
}
// A sudden gait change can switch the IK bend solution in a single frame.
// Limit only large angular steps, leaving normal stance corrections intact.
function legPose(L,dt,a,b,c,d,roll,planted=false){
 const bones=L.b,prev=L.prev??=[];
 for(let i=0;i<4;i++){
   const joint=bones[i],target=i===0?a:i===1?b:i===2?c:d;
   joint.rotation.set(target,0,i?0:roll);
   if(!prev[i])prev[i]=joint.quaternion.clone();
   else{
     const q=prev[i],next=joint.quaternion;
     if(!planted&&Math.abs(q.dot(next))<.998){
       const limit=min(1.35,(i===0?13:i===3?21:25)*dt);
       if(q.angleTo(next)>limit)next.copy(q.rotateTowards(next,limit));
     }
     q.copy(next);
   }
 }
}
function plant(r,L,z,stance,weight,S,dt){
 const turn=cl((S.turn||0)*L.x*dt,-.06,.06);
 if(stance&&L.down&&weight>.9){
  L.padZ=cl(L.padZ-r.travel+turn,z-.115,z+.115);
  L.error=L.padZ-z;
 }else if(stance){L.padZ=z;L.error=0}
 else L.error=dm(L.error||0,0,19,dt);
 L.down=stance&&weight>.9;
 return z+(L.error||0)*weight
}
export class Quad{
  constructor(A){this.A=A;const B=this.B=A.B,P=n=>B[n].userData.pos;this.s=A.sc;this.ph=Math.random();this.vv=0;this.ga=this.tr=0;this.o=[...OW];this.k=Math.random()*9;this.t=Math.random()*20;this.by=0;this.gz=0;this.ai=0;this.ln=0;this.sp={p:0,v:0};this.tq=[0,0,0,0];this.j=0;this.u=0;this.kk=0;this.nk=0;this.roll=0;
    this.R=P('root');this.C=P('chest');const te=A.meta.toe;this.L=LG.map(([a,s,x])=>{const J=[0,1,2,3].map(i=>P(a+i+'_'+s)),t=te[a=='f'?0:1],q=[...J.map(p=>[p.z,p.y]),[t[2],t[1]]],l=[],an=[];for(let i=0;i<4;i++){const z=q[i+1][0]-q[i][0],y=q[i+1][1]-q[i][1];l.push(hypot(z,y));an.push(atan2(z,-y))}return{b:[0,1,2,3].map(i=>B[a+i+'_'+s]),S:q[0],H:q[4],x:J[3].x,l,a:an,f:a=='f',gy:0}});
    this.tail=[0,1,2,3].map(i=>B['tail'+i]);this.tk=[0,1,2,3].map(i=>B['tr'+i]).filter(Boolean);// Stride, lift and respiration follow build, independent of top speed.
    this.style=({nin:[1.06,1.12,1.48],ratcha:[1.04,1.0,1.22],kotcha:[.97,.92,1.04],kwai:[.95,.76,.95]})[A.name]||[1,1,1.3];
    this.pads=pads(A,this.L);this.cfg={ex:.92,len:1,...(A.meta.cfg||{})};this.step=0;this.foot=[0,0,0,0]}
  update(dt,S){const B=this.B,s=this.s;if(!(dt>0))return;dt=min(dt,.12);const t=this.t+=dt,v=abs(S.v||0)/s;travel(this,S,dt,v);this.vv+=(v-this.vv)*(1-exp(-9*dt));attention(this,S,t,dt);const Fr=this.vv*this.vv*s/9.8,m=sm(.05,.6,this.vv),H=this.C.y;
    const G=sm(1.85,3.4,Fr),TR=sm(.50,1.02,Fr)*(1-G);this.ga=dm(this.ga,G,5,dt);this.tr=dm(this.tr,TR,5,dt);this.ai=dm(this.ai,S.air||0,(S.air||0)>this.ai?14:18,dt);this.u=dm(this.u,S.up||0,9,dt);this.kk=dm(this.kk,S.kick||0,12,dt);this.j=dm(this.j,S.jaw||0,14,dt);this.nk=dm(this.nk,S.nk||0,8,dt);this.ln=dm(this.ln,cl(-(S.turn||0)*min(v,16)*.018,-.28,.28),5,dt);this.roll=dm(this.roll,S.roll||0,10,dt);
    const g=this.ga,tr=this.tr*(1-g),wk=m*(1-g)*(1-tr),r=m*g,q=m*tr,lam=max(1.05,2.35*max(Fr,.02)**.3)*H/1.3*this.style[0],ex=lp(lp(.74,.86,tr),1.10,g)*H/1.3*this.cfg.ex/.92,du=min(lp(lp(.64,.46,tr),.32,g),ex/lam),half=du*lam/2,dp=this.travel/lam;this.ph=fr(this.ph+dp);const P=this.ph*TAU,br=sin(t*this.style[2]+this.k)*.009*(1-m*.5),air=this.ai,al=1-air;
    const cat=this.A.name==='ratcha',mass=this.A.name==='kotcha',horse=this.A.name==='nin';
    const drive=al*(1-this.u)*(1-this.kk),load=this.load*drive;
    const bound=drive*r*sin(P-.65);
    // Pelvis leads the rib cage in a bound. The heavy mount braces on braking.
    const flex=bound*(cat?.098:mass?.024:.043);
    // ลำตัว
    const by=br+al*(-.03*wk-.03*q-.06*r+.016*wk*cos(2*P-2.2)+.040*q*cos(2*P)+.095*r*cos(P-.9))+this.sink-abs(load)*(mass?.055:.032),pit=-load*(mass?.098:.071)+flex*.44+al*(.014*wk*sin(2*P)+.11*r*cos(P-2.5))+air*cl(-(S.vy||0)*.030,-.34,.32)-this.u*.78+this.kk*.42+(S.pit||0),rol=al*(.036*wk*cos(P-TAU*.32))+(1-m)*sin(t*.4)*.01+this.ln+this.roll,yaw=.030*wk*sin(P-TAU*.32);
    const hz=this.L[2].S[0]*this.u+this.L[0].S[0]*this.kk;this.by=by;const rb=B.root,Rp=this.R;const up=this.u,py=by+(up>0?sin(up*.78)*-this.L[2].S[0]*1.0:0)+(this.kk>0?sin(this.kk*.42)*this.L[0].S[0]*.8:0);rb.position.set(0,Rp.y+py,Rp.z);rb.rotation.set(pit,yaw,rol);const cp=-.6*pit*(1-up)*(1-this.kk)-.06*r*cos(P-1.2)-flex;B.chest.rotation.set(cp,-1.7*yaw+cl(S.turn||0,-1.5,1.5)*.05*m,-1.2*rol*(1-abs(this.ln)*2)*.6);
    // คอ หัว หู ปาก
    const idle=S.idle?1:0,gz=this.gz=dm(this.gz,(idle?sm(.25,.6,sin(t*.17+this.k)):0)*(1-m)*(S.graze??1),1.6,dt),ch=sin(t*6.5)*gz,L=S.lk||[0,0],kn=1-gz,look=idle?(1-m)*kn*sin(t*.31+this.k)*.30:0,n0=-.35*pit*(1-up)+wk*(.08+.045*cos(2*P-1.1))+q*(.03+.03*cos(2*P-.4))+r*(.10-.13*cos(P-2.2))+(1-m)*sin(t*.7)*.025+this.nk*.55;
    B.neck0.rotation.set(n0*.55+gz*.78+up*.18,(look+L[0]*.35)*.5,0);B.neck1.rotation.set(n0*.45+gz*.50+up*.12,(look+L[0]*.35)*.5,-rol*.4);B.head.rotation.set(-wk*(.03+.035*cos(2*P-1.7))+r*.10*cos(P-2.4)-gz*.30+ch*.02+this.nk*.30+up*.30-r*.10+L[1],look*.6+L[0]*.4,(1-m)*sin(t*1.1)*.025+ch*.02);B.jaw.rotation.x=.02+this.j*.62+ch*.06+(S.shut?-.30*(1-this.j):0);
    const e1=max(0,sin(t*.9+this.k))**20,e2=max(0,sin(t*.7+this.k*2))**20,eb=S.ear||0;if(B.ear_r){B.ear_r.rotation.set(-eb*.5,-.35*e1*sin(t*22)-.05,-.12*sin(t*1.1)-m*.08*sin(2*P));B.ear_l.rotation.set(-eb*.5,.35*e2*sin(t*22)+.05,.12*sin(t*1.3)+m*.08*sin(2*P))}
    // หาง งวง ไหลตามเฉื่อย
    const tv=this.ln*1.6,sw=sin(t*1.5+this.k)*(.20+.24*sm(.3,.9,sin(t*.4+this.k)))*(1-r)+q*.14*sin(2*P)+r*.10*sin(P);this.tail.forEach((b,i)=>{b&&b.rotation.set((i?0:-.05-r*.45-air*.35+up*.5)+(i?-.10*r-.10*air+.05*sin(t*2.1-i*.9)+.10*r*sin(P-i*.8):0),sw*(.5+.22*i)*cos(i*.5)+tv*(.3+.15*i)+.12*cos(t*1.5+this.k-i*.7),0)});
    this.tk.forEach((b,i)=>{const c=S.trunk||0;b.rotation.set(-.10*r-.16*air+sin(t*1.15-i*.75+this.k)*(.07+.03*i)-c*(.35+.30*i)-up*.25+gz*(i<2?-.25:-.1)+q*.05*sin(2*P-i),0,sin(t*.8-i*.6)*(.05+.03*i)+tv*.3+look*.4)});
    // A delayed head check, rib expansion and counter-swing during turns.
    const breath=sin(t*this.style[2]+this.k-.45)*(1-.60*m);
    B.chest.scale.set(1+.012*breath,1+.006*breath,1);
    this.scan=dm(this.scan||0,L[0]*.13+cl(S.turn||0,-2,2)*.065,5,dt);
    B.head.rotation.y+=this.scan;
    B.head.rotation.z-=.48*this.ln;
    B.neck0.rotation.x+=drive*((horse?.085:mass?.028:.046)*r*sin(P-1.05)+.06*this.load);
    B.neck1.rotation.x+=drive*(horse?.065:.025)*q*sin(2*P-.75);
    B.tail0.rotation.y+=drive*.17*this.turnLag;
    B.tail2.rotation.y+=drive*.11*this.turnLag;
    if(mass)for(let i=0;i<this.tk.length;i++){
      const b=this.tk[i];b.rotation.x+=drive*(.042+.012*i)*m*sin(P-.52*i)+load*.058;
      b.rotation.z+=drive*this.turnLag*(.024+.011*i);
    }
    if(this.A.name==='kwai'){
      B.head.rotation.x+=.035*ch+.023*breath;
      B.jaw.rotation.y=.043*gz*sin(t*6.5+.6);
      B.tail2.rotation.z+=.33*sin(t*7)*max(0,sin(t*.86+this.k))**10;
    }
    if(this.A.name==='ratcha')B.tail3.rotation.z+=.18*sin(t*2.3+this.k);
    if(this.A.name==='nin'){
      B.neck1.rotation.x+=.024*m*sin(P-.5);
      // The tail points down -Z. Positive pitch lifts the dock.
      const lift=.12+.16*m+.66*r+.44*air+.38*up;
      B.tail0.rotation.x+=lift;
      B.tail1.rotation.x+=.14*r+.06*m;
      B.tail2.rotation.x+=.11*r+.06*sin(P-.8)*m;
      B.tail3.rotation.x+=.10*r;
    }
    // Short ear flicks and a slow scan have separate phases on each animal.
    const rest=idle*(1-m)*(1-this.j)*(1-this.u)*(1-air);
    if(this.A.name==='ratcha'){
      const scent=rest*max(0,sin(.62*t+this.k))**7;
      B.neck1.rotation.x-=.092*scent;
      B.head.rotation.y+=.21*scent*sin(2.4*t);
      B.jaw.rotation.x+=scent*(.10+.044*sin(t*9.2));
      B.tail2.rotation.y+=rest*.26*sin(t*2.8+this.k);
    }else if(this.A.name==='kotcha'){
      const sniff=rest*max(0,sin(t*.52+this.k))**4;
      B.tr1.rotation.x-=.47*sniff;B.tr2.rotation.x-=.79*sniff;
      B.tr3.rotation.x-=.72*sniff;B.tr0.rotation.z+=sniff*.24*sin(t*2.1);
      B.ear_l.rotation.y+=.18*sniff;B.ear_r.rotation.y-=.18*sniff;
    }else if(this.A.name==='kwai'){
      const flick=rest*max(0,sin(1.35*t+this.k))**10;
      B.ear_l.rotation.z+=.26*flick*sin(18*t);
      B.ear_r.rotation.z+=.22*flick*cos(18*t);
    }
    for(let i=0;i<4;i++){const O=lp(OW[i],OT[i],this.tr),goal=lp(O,OG[i],g);
      // A phase change is taken mainly in swing, avoiding a sliding support leg.
      const rate=(this.foot[i] ? .065 : .58)*dp+dt*.09;
      this.o[i]+=cl(goal-this.o[i],-rate,rate);const p=fr(this.ph-this.o[i]);let z,h=0,f=0,rl=0;if(p<du){z=half-p*lam;rl=sm(.70,1,p/du);if(!this.foot[i]&&m>.4&&al>.6){this.step++;this.last=i}this.foot[i]=1}else{this.foot[i]=0;const u=(p-du)/(1-du),u2=u*u,u3=u2*u,mm=-min(.7,(1-du)*lam*.4);z=(2*u3-3*u2+1)*-half+(3*u2-2*u3)*half+(u3-2*u2+u)*mm+(u3-u2)*mm*.6;h=sin(PI*u**.88)**1.28;f=h;rl=1-sm(0,.35,u)}
      const L=this.L[i],F=L.f,l=L.l,a=L.a;z*=m*al;h*=m*this.style[1]*lp(lp(.14,.20,tr),.30,g)*H/1.3*al;f*=m*al;rl*=m*al;
      // ลอยตัว: หน้าเก็บงอ หลังเหยียดส่ง แล้วยื่นรับพื้น
      const dn=cl(-(S.vy||0)*.09,0,1),fold=F?air*(1-dn*.75)+up*(.85+.15*sin(t*9+i*2)):air*.45*(1-dn)+this.kk*.15;z+=F?air*lp(.10,.34,dn)+up*.10:air*lp(-.52,.06,dn)-this.kk*.75;h+=fold*(F?.42:.22)*H/1.3+(F?0:this.kk*.62*H/1.3)+air*.10;f=max(f,fold);rl=max(rl,fold*.5);
      // Lift and extend the lion's leading paw, then let IK take it back.
      if(i===0&&this.A.name==='ratcha'){
        const prep=S.paw||0,strike=S.lift||0;
        z+=.19*prep+.67*strike;h+=.44*prep+.39*strike;f=max(f,.82*prep+.22*strike);
      }
      z=plant(this,L,z,p<du,m*drive*(1-(S.lift||0)),S,dt);
      const pz=L.S[0]-Rp.z,yo=L.S[1]-Rp.y,bpt=F?pit+cp:pit;
      const tilt=F?rol+B.chest.rotation.z:rol;
      const Sz=Rp.z+pz*cos(pit)+yo*sin(pit)-(F?yaw+B.chest.rotation.y:yaw)*L.x;
      const Sy=Rp.y+py+yo*cos(pit)-pz*sin(pit)+L.x*sin(tilt)-(F?(L.S[0]-this.C.z)*sin(cp):0);const Tz=L.H[0]+z+(F?up*.25:0);let Ty=h+(F?up*this.L[0].S[1]*.50:0);if(S.gr&&al>.3){const gy=cl(S.gr(L.x,Tz),-.36,.36)*al*(F?1-up:1);L.gy=dm(L.gy,gy,16,dt)}else L.gy=dm(L.gy,0,10,dt);Ty+=L.gy;
      const peel=(F?1.25:1.05)*f+rl*.55;
      Ty+=contact(this.pads[i],peel)*al*(1-up)*(1-this.kk);
      const sa=atan2(Tz-Sz,Sy-Ty)-atan2(L.H[0]-L.S[0],L.S[1]),a0=a[0]+sa*(F?.62:.80)+f*(F?.20:.34),a3=a[3]-peel,Ez=Sz+l[0]*sin(a0),Ey=Sy-l[0]*cos(a0),Fz=Tz-l[3]*sin(a3),Fy=Ty+l[3]*cos(a3);let dz=Fz-Ez,dy=Ey-Fy,D=hypot(dz,dy);D=min(max(D,abs(l[1]-l[2])+.03),(l[1]+l[2])*.997);const c=atan2(dz,dy),x=acos(cl((l[1]*l[1]+D*D-l[2]*l[2])/(2*l[1]*D),-1,1)),y=acos(cl((l[2]*l[2]+D*D-l[1]*l[1])/(2*l[2]*D),-1,1)),sg=F?1:-1,a1=c+sg*x,a2=c-sg*y,R0=-(a0-a[0]),R1=-(a1-a[1]),R2=-(a2-a[2]),R3=-(a3-a[3]);
      legPose(L,dt,R0-bpt,R1-R0,R2-R1,R3-R2,-tilt)}}
}
// ---------- นก ----------
const basis=(d,n,o)=>{v1.copy(d).normalize();v2.copy(n).addScaledVector(v1,-v1.dot(n)).normalize();v3.crossVectors(v1,v2);return o.setFromRotationMatrix(m1.makeBasis(v1,v2,v3))};
const frm=(d0,n0,d1,n1)=>basis(d1,n1,new T.Quaternion()).multiply(basis(d0,n0,q3).clone().invert());
export class Bird{
  constructor(A){this.A=A;const B=this.B=A.B,P=n=>B[n].userData.pos;this.s=A.sc;this.t=Math.random()*20;this.k=Math.random()*9;this.f=1;this.ph=0;this.wp=0;this.am=0;this.vv=0;this.j=0;this.bk=0;this.pt=0;this.by=0;this.step=0;this.foot=[0,0];this.fl=0;this.nk=0;this.gz=0;this.R=P('root');this.C=P('chest');const te=A.meta.toe[0];
    this.L=[['r',-1],['l',1]].map(([s,x])=>{const J=[0,1,2,3].map(i=>P('t'+i+'_'+s)),l=[],a=[];for(let i=0;i<3;i++){const z=J[i+1].z-J[i].z,y=J[i+1].y-J[i].y;l.push(hypot(z,y));a.push(atan2(z,-y))}return{b:[0,1,2,3].map(i=>B['t'+i+'_'+s]),S:[J[0].z,J[0].y],H:[J[3].z,J[3].y],x:J[0].x,l,a,gy:0}});
    this.pads=pads(A,this.L,true);this.W=[['l',1],['r',-1]].map(([s,x])=>{const w=[0,1,2].map(i=>B['w'+i+'_'+s]),k=[0,1,2,3,4].map(i=>B['k'+i+'_'+s]),p=[P('w0_'+s),P('w1_'+s),P('w2_'+s),P('k4_'+s)],U=V(0,1,0),fd=[V(x*.17,-.20,-1),V(x*.035,.26,1),V(x*.08,-.23,-1)],fn=V(x*.92,.38,0),d=[0,1,2].map(i=>p[i+1].clone().sub(p[i]));
      const A_=[[.02,-.02,-1],[.04,-.02,-1],[.22,-.02,-1],[.70,0,-.80],[1,.04,-.20]].map(a=>V(a[0]*x,a[1],a[2])),FK=[[.12,-.56,-1],[.08,-.43,-1],[.06,-.33,-1],[.05,-.27,-1],[.04,-.24,-1]].map(a=>V(a[0]*x,a[1],a[2]));
      return{x,w,k,QF:d.map((q,i)=>frm(q,U,fd[i],i==1?V(x*.92,.38,0):fn)),KF:A_.map((a,i)=>frm(a,U,FK[i],V(x*(.95-.04*i),.42+.05*i,0))),q:[0,1,2].map(()=>new T.Quaternion()),kq:[0,1,2,3,4].map(()=>new T.Quaternion())}});
    this.tail=[0,1,2].map(i=>B['tail'+i]);this.tk=[0,1,2,3].map(i=>B['tr'+i]).filter(Boolean);this.ck=0}
  // S: v fly 0..1 flap แรงกระพือ vy turn jaw lk idle gr up(กาง/ขู่) dive
  update(dt,S){if(!(dt>0))return;dt=min(dt,.12);const B=this.B,s=this.s,t=this.t+=dt,v=abs(S.v||0)/s;travel(this,S,dt,v);this.fl=dm(this.fl,S.fly||0,(S.fly||0)>this.fl?7:5,dt);const fl=this.fl;this.vv=dm(this.vv,v,9,dt);const m=sm(.05,.5,this.vv)*(1-fl);this.f=dm(this.f,S.fly?0:(S.up?.10:1),S.fly?9:3.2,dt);const f=this.f;this.am=dm(this.am,S.flap||0,4,dt);this.j=dm(this.j,S.jaw||0,14,dt);this.bk=dm(this.bk,cl(-(S.turn||0)*.42,-.75,.75),3.2,dt);this.pt=dm(this.pt,S.fly?cl(-(S.vy||0)*.030,-.45,.60):0,3,dt);this.nk=dm(this.nk,S.nk||0,8,dt);
    // Lower the legs before contact. Keep the wrists above the ground on
    // the last downstroke, even if the body is still banking.
    attention(this,S,t,dt);const clearance=S.clearance??(S.fly?8:0);
    const safe=sm(.1,2.65,clearance),tuck=fl*sm(.04,1.05,clearance);
    const flare=fl*(1-safe)*cl(-(S.vy||0)/2);
    const heavy=this.tk.length>0;
    // Fold the wrists on recovery and bank into turns. A fast level flight
    // alternates powered strokes and glides. Climbing overrides the glide.
    const cruise=sm(13,23,v)*safe*(1-sm(.18,.72,this.am))*fl;
    const pulse=sm(.32,.82,sin(t*(heavy?1.62:1.18)+this.k));
    const power=lp(this.am,heavy?.44:.32,cruise*pulse);
    this.effort=dm(this.effort||0,power*(1-cruise*(1-pulse)*.93),6,dt);
    const am=this.effort,rate=lp(.55,heavy?1.06:1.25,am)*(1.35/sqrt(s))*(S.up&&!S.fly?1.5:1);if(S.fly&&!this.airborne&&clearance<.85&&this.f>.67)this.wp=-.58;
    this.airborne=!!S.fly;
    this.wp+=dt*rate*TAU;const w=this.wp,dn=cos(w+.19*sin(w)),A0=(1-f)*(.10*(1-cruise)+.62*am)*(S.dive?.78:1);
    // Longer running stride, with a short suspension phase for fast birds.
    const stride=1.55+.88*sm(2.4,9,v);
    this.ph=fr(this.ph+this.travel*(1-fl)/stride);const P=this.ph*TAU,br=sin(t*1.4)*.012*(1-m);const by=br+fl*(-sin(w-.5)*.16*am)+m*(.035*cos(2*P)-.05)-(S.crouch||0)*.25+this.sink-.028*abs(this.load)*(1-fl),pit=-.065*this.load*(1-fl)+this.pt-.13*flare+m*.05+(S.pit||0)-(S.up||0)*.18*(1-fl),rol=this.bk*fl*(.15+.85*safe)+m*.05*sin(P)+(S.roll||0);this.by=by;B.root.position.set(0,this.R.y+by,this.R.z);B.root.rotation.set(pit,0,rol);B.chest.rotation.set(-(S.up||0)*.25*(1-fl)-fl*.05,0,0);
    // คอ: ยืนโก่งเป็นตัว S บินยืดไปข้างหน้า เดินผงกหัว
    const id=S.idle?1:0,gz=this.gz=dm(this.gz,id*(1-fl)*(1-m)*sm(.35,.7,sin(t*.19+this.k))*(S.graze??1),1.4,dt),L=S.lk||[0,0],lo=(1-m)*(1-fl)*(id?sin(t*.33+this.k)*.5:0)+L[0],hb=m*sin(2*P-.6)*.10,K=this.tk.length?.62:1,n=this.nk;
    const F=fl*(1-max(S.brake||0,flare)*.6);B.neck0.rotation.set(F*.62*K+hb+gz*.75+n*.35+sin(w-.9)*.05*am*fl,lo*.2,0);B.neck1.rotation.set(F*.42*K-hb*.6+gz*.55+n*.25,lo*.25,0);B.neck2.rotation.set(-F*.10+gz*.35-hb*.4+n*.1,lo*.25,0);B.neck3.rotation.set(-F*.30*K-gz*.1,lo*.2,0);B.head.rotation.set(-F*.52*K-pit*.7-gz*.75+hb*.4+L[1]-n*.35,lo*.3,-rol*.72+(1-m)*sin(t*.9)*.03);B.jaw.rotation.x=this.j*.42+max(0,sin(t*3.1))**12*.05;
    // ปีก
    this.sweep=dm(this.sweep||0,S.dive?.48:0,5,dt);
    for(const W of this.W){const x=W.x;
      const lift=(1-f)*(1-safe)*(.17+.18*flare);
      const arc=fl*safe*cl(this.bk*x,-.6,.6);
      const recover=max(0,-sin(w-.24))*(1-f)*am;
      const stroke=h=>A0*h*(h<0?.26+.74*safe:1);
      const a=x*(stroke(dn*.95+.12)+lift+(1-f)*(.10+.12*abs(this.bk)*(this.bk*x>0?-1:1)*fl)),
            b=x*(stroke(cos(w-.65)*.55+.05)-.045*arc),
            c=x*(stroke(cos(w-1.25)*.60-.05)-.17*recover+.055*arc),
            sw=(this.sweep??0)+recover*(heavy?.32:.43)+.07*arc,
            tw=sin(w-.26)*.30*am*(1-f)+.11*arc+.12*flare;
      q1.setFromAxisAngle(v4.set(0,1,0),x*sw*.55);W.q[0].setFromAxisAngle(v4.set(0,0,1),a).multiply(q1).slerp(W.QF[0],f);q1.setFromAxisAngle(v4.set(0,1,0),-x*sw*.55);W.q[1].setFromAxisAngle(v4.set(0,0,1),a+b).multiply(q1).slerp(W.QF[1],f);q1.setFromAxisAngle(v4.set(0,1,0),x*sw*1.0);W.q[2].setFromAxisAngle(v4.set(0,0,1),a+b+c).multiply(q1).slerp(W.QF[2],f);
      W.w[0].quaternion.copy(W.q[0]);W.w[1].quaternion.copy(q1.copy(W.q[0]).invert()).multiply(W.q[1]);W.w[2].quaternion.copy(q1.copy(W.q[1]).invert()).multiply(W.q[2]);
      for(let i=0;i<5;i++){const e=W.kq[i],pa=i<2?W.q[0]:i<3?W.q[1]:W.q[2];if(i==0)e.identity().slerp(W.q[0],.5);else if(i==1)e.copy(W.q[0]).slerp(W.q[1],.5);else if(i==2)e.copy(W.q[1]).slerp(W.q[2],.5);else e.copy(W.q[2]);q1.setFromAxisAngle(v4.set(1,0,0),tw*(1-.12*i)+(.024+.009*i)*sin(w-1.45-i*.21)*fl*am+.022*sin(t*2.1+i*.56)*f);e.multiply(q1).slerp(W.KF[i],f);W.k[i].quaternion.copy(q1.copy(pa).invert()).multiply(e)}}
    const breath=sin(t*(heavy?1.14:1.55)+this.k);
    B.chest.scale.set(1+.011*breath,1+.006*breath,1);
    const watch=id*(1-fl)*(1-m)*(1-gz)*(1-this.j)*max(0,sin(t*.65+this.k))**6;
    if(heavy){
      B.head.rotation.z+=watch*.092;
      B.neck1.rotation.x-=watch*.09;
      B.neck2.rotation.y+=watch*.14;
    }else{
      B.neck1.rotation.y+=watch*.28;
      B.neck3.rotation.y+=watch*.39;
      B.head.rotation.x+=watch*.26;
      B.head.rotation.z-=watch*.15;
    }
    const bk=this.bk*fl;this.tail[0].rotation.set(-.16*(1-fl)-fl*.05-this.pt*.35+sin(w-1.4)*.10*am*fl+max(S.brake||0,flare)*.45+(S.up||0)*-.35,bk*.25+.05*sin(t*.9),bk*.4);this.tail[1].rotation.set(.05+sin(w-2.2)*.12*am*fl+sin(t*1.6)*.04,bk*.35+.07*sin(t*1.1-.6),0);this.tail[2].rotation.set(.05+sin(w-3.)*.14*am*fl+sin(t*1.6-.8)*.06,bk*.35+.09*sin(t*1.1-1.3),0);
    this.tk.forEach((b,i)=>{b.rotation.set(-fl*(i<2?.22:.02)+sin(t*1.15-i*.75+this.k)*(.07+.03*i)-(S.trunk||0)*(.30+.28*i)+gz*-.15,0,sin(t*.8-i*.6)*(.05+.03*i)+bk*.3+(S.sweep||0)*(.19+i*.13))});if(B.ear_l){const e=.10*sin(t*1.7+this.k)+fl*.45+.35*max(0,sin(t*.6))**8*sin(t*9);B.ear_l.rotation.set(0,e,0);B.ear_r.rotation.set(0,-e,0)}
    for(let i=0;i<2;i++){const L=this.L[i],p=fr(this.ph+i*.5),du=.58-.195*sm(2.4,9,v),lam=stride,ha=min(du*lam,.95)/2;let z,h=0,fo=0,rl=0;if(p<du){z=ha-p/du*2*ha;rl=sm(.7,1,p/du);if(!this.foot[i]&&m>.4&&fl<.2){this.step++;this.last=i}this.foot[i]=1}else{this.foot[i]=0;const u=(p-du)/(1-du);z=lp(-ha,ha,u*u*(3-2*u));h=sin(PI*u);fo=h;rl=1-sm(0,.4,u)}z*=m;h*=m*(heavy?.155:.174);fo*=m;rl*=m;
      const l=L.l,a=L.a,yo=L.S[1]-this.R.y,pz=L.S[0]-this.R.z,Sz=this.R.z+pz*cos(pit)+yo*sin(pit),Sy=this.R.y+by+yo*cos(pit)-pz*sin(pit)+L.x*sin(rol);let gy=0;if(S.gr&&fl<.4&&!S.fly)gy=cl(S.gr(L.x,L.H[0]+z),-.4,.4);L.gy=dm(L.gy,gy,14,dt);const Tz=L.H[0]+z,Ty=L.H[1]+h+L.gy+contact(this.pads[i],.32*fo)*(1-fl);const a2=a[2]-fo*.81-rl*.29,Az=Tz-l[2]*sin(a2),Ay=Ty+l[2]*cos(a2);let dz=Az-Sz,dy=Sy-Ay,D=min(max(hypot(dz,dy),abs(l[0]-l[1])+.03),(l[0]+l[1])*.997);const c=atan2(dz,dy),X=acos(cl((l[0]*l[0]+D*D-l[1]*l[1])/(2*l[0]*D),-1,1)),Y=acos(cl((l[1]*l[1]+D*D-l[0]*l[0])/(2*l[1]*D),-1,1)),a0=c+X,a1=c-Y,fd=(i?1:-1)*sin(t*1.3)*.03;
      const R0=lp(-(a0-a[0]),1.05+fd,tuck)-pit*(1-tuck),R1=lp(-(a1-a[1])+(a0-a[0]),-.35,tuck),R2=lp(-(a2-a[2])+(a1-a[1]),.75,tuck),R3=lp((a2-a[2])+fo*.32,.65,tuck);legPose(L,dt,R0,R1,R2,R3,-rol*(1-tuck),fl<.05&&p<du)}}
}
export const rigOf=A=>A.meta.bird?new Bird(A):new Quad(A);
