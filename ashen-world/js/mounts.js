// สัตว์หิมพานต์: อยู่ตามป่า ย่องเข้าไปจับ สู้แรงดิ้น แล้วเรียกออกมาขี่และคุมเอง
import * as T from './three.module.min.js';
import {rigOf} from './rig.js';
const {sin,cos,abs,min,max,atan2,hypot,PI,exp,random,sign}=Math,TAU=PI*2,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,lp=(a,b,k)=>a+(b-a)*k,sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},dm=(a,b,k,dt)=>a+(b-a)*(1-exp(-k*dt)),wr=d=>{d%=TAU;return d>PI?d-TAU:d<-PI?d+TAU:d},$=i=>document.getElementById(i);
// h จุดที่อยู่ [x,z] · w เดิน r วิ่ง t เลี้ยว j แรงกระโดด · need วินาทีที่ต้องทรงตัว
export const BT={
 nin:{n:'ม้านิลมังกร',d:'หัวมังกร ตัวม้า เกล็ดดำอย่างนิล วิ่งไวที่สุด และวิ่งบนผิวน้ำได้',wh:'ทุ่งใกล้ลานเริ่มต้น และชายหาดอ่าวเขาปูน',h:[[-118,728],[750,780]],sc:1.04,w:7.5,r:29,t:2.5,j:12,rad:.75,col:'#4fe0ff',el:'ice',cd:5,sk:'คลื่นนิล',atk:'กัด',need:6.5,cam:8.6},
 ratcha:{n:'ราชสีห์',d:'ไกรสรขาวแผงคอเปลวแดง กระโดดไกลที่สุด คำรามแล้วศัตรูกระเด็น',wh:'ที่ราบผาแดง',h:[[430,-70],[630,-330]],sc:1.10,w:6.5,r:22,t:2.9,j:17.5,rad:.8,col:'#ff8a5a',el:'fire',cd:6,sk:'คำราม',atk:'ตะปบ',need:8,cam:8.6},
 kotcha:{n:'คชสีห์',d:'ตัวราชสีห์ งวงและงาช้าง หนังหนา พุ่งชนทุกอย่างที่ขวางหน้า',wh:'ป่าใหญ่ฝั่งตะวันตก และป่าเจดีย์เถ้า',h:[[-820,240],[-360,362]],sc:1.24,w:5.5,r:18,t:2.1,j:9.5,rad:1.,col:'#ffc04a',el:'light',cd:6,sk:'พุ่งชน',atk:'งาเสย',need:9,cam:9.6},
 hong:{n:'หงส์',d:'หงส์หิมพานต์คาบพู่ บินได้ กระโดดเพื่อออกบิน กดค้างเพื่อไต่ขึ้น',wh:'บึงบัวหลับ และริมทะเลสาบวังนาค',h:[[-570,110],[-120,276]],sc:.98,w:4,r:9,t:2.,j:0,rad:.8,fly:1,fs:[20,34],col:'#ffe2a0',el:'light',cd:6,sk:'พายุขนทอง',atk:'จิก',need:9,cam:10.5},
 hasadi:{n:'นกหัสดีลิงค์',d:'นกยักษ์หัวช้าง แรงมากที่สุดในหิมพานต์ บินสูง กระพือลมพัดศัตรูปลิว',wh:'ค่ายตีนเขา และที่ราบตีนเขาตะวันตก',h:[[-80,-370],[-830,410]],sc:1.22,w:4.5,r:10,t:1.6,j:0,rad:1.,fly:1,fs:[18,30],col:'#ff7a4a',el:'fire',cd:7,sk:'ลมหัสดี',atk:'งวงฟาด',need:10.5,cam:12.5}};
export const BK=Object.keys(BT);
const grazing={ratcha:.21,kotcha:.30,hasadi:.24,hong:.68,nin:.93};
export class Mounts{
  // c: P C sv S Q scene fight() ground push terrainH load Actor unload toast banner save inp acts tip prim cam
  constructor(c){this.c=c;const sv=c.sv;sv.mt=Array.isArray(sv.mt)?sv.mt.filter(k=>BT[k]):[];sv.ma=BT[sv.ma]&&sv.mt.includes(sv.ma)?sv.ma:sv.mt[0]||'';this.L=[];this.r=null;this.tm=null;this.t=0;this.hp=.62;this.rx=this.rz=0;this.cdT=0;this.S={gr:null};this.miss={};this.ui0='';
    this.W=BK.map((k,i)=>({k,w:0,h:BT[k].h[(sv.last+i)%2]}));
    $('mnt').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();this.callUI()});$('mtp').addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();e.stopPropagation();$('mtp').hidden=true;this.call(b.dataset.k)});this.ui()}
  get riding(){return!!this.r}
  // ความผูกพัน 1-5: ขี่ไกลและสู้ด้วยกันแล้วเก่งขึ้น
  lv(k){const x=(this.c.sv.mx||{})[k]||0;return x>=15000?5:x>=8000?4:x>=3500?3:x>=1200?2:1}
  grow(k,n){const v=this.c.sv,a=v.mx??={},l=this.lv(k);a[k]=(+a[k]||0)+n;const m=this.lv(k);if(m>l){this.c.banner('ผูกพันกับ'+BT[k].n+' ขั้น '+m,'วิ่งเร็วขึ้น โจมตีแรงขึ้น ใช้ท่าพิเศษได้ถี่ขึ้น');this.c.S.cue('mroar_'+k);this.c.save()}}
  has(k){return this.c.sv.mt.includes(k)}
  // ---------- เกิด โหลด เก็บ ----------
  async spawn(k,x,z,yaw,st){const c=this.c;const a=await c.load(k);const s=BT[k],A=new c.Actor(a,{scale:s.sc,sim:0});const b={k,s,A,g:A.g,rig:rigOf(A),a:yaw,v:0,vy:0,y:0,fly:0,st,t:0,al:0,home:[x,z],tx:x,tz:z,wait:1+random()*3,turn:0,act:null,S:{},seat:V(),jaw:0,air:0,flap:0};
    const y=this.floor(b,x,z,999);b.g.position.set(x,y,z);b.y=y;b.g.rotation.order='YXZ';b.g.rotation.y=yaw;const q=A.B[a.meta.bird?'root':'root'].userData.pos,m=a.meta.seat;b.sl=V(m[0]-q.x,m[1]-q.y,m[2]-q.z);b.bh=a.meta.seat[1]*s.sc;c.scene.add(b.g);b.act0={x,y,z,r:st=='wild'?3.6*s.sc:3.4*s.sc,fol:b.g,label:()=>b.st=='wild'?'จับ'+s.n:'ขี่'+s.n,cond:()=>!c.P.ride&&!this.r&&(b.st=='wild'||b.st=='stay')&&b.vis!==false,fn:()=>b.st=='wild'?this.tame(b):this.mount(b)};c.acts.push(b.act0);this.L.push(b);this.pose(b,.016);if(c.prep){b.vis=false;try{await Promise.race([c.prep(b.g),new Promise(r=>setTimeout(r,9000))])}catch{}b.vis=true}return b}
  drop(b){const c=this.c,i=this.L.indexOf(b);if(i>=0)this.L.splice(i,1);const j=c.acts.indexOf(b.act0);if(j>=0)c.acts.splice(j,1);b.g.removeFromParent();b.A.dispose&&b.A.dispose();if(!this.L.some(q=>q.k==b.k)&&c.Q<2)c.unload(b.k)}
  floor(b,x,z,y){const c=this.c,t=c.terrainH(x,z),g=y>900?t:c.ground(x,z,y+.7),k=b.k;if(t<-.05&&g<.3){if(k=='nin')return max(g,.03);if(b.s.fly)return max(g,-.62*b.s.sc);return max(g,-.95*b.s.sc)}return g}
  // ---------- เรียก ----------
  callUI(){if(this.r||this.tm)return;const L=this.c.sv.mt;if(L.length<2)return this.call(L[0]);const e=$('mtp');if(!e.hidden){e.hidden=true;return}e.innerHTML=L.map(k=>`<button data-k="${k}" style="--bc:${BT[k].col}"><img src="ui/bt_${k}.webp" alt=""><span>${BT[k].n}</span></button>`).join('');e.hidden=false}
  async call(k){const c=this.c,P=c.P;if(!k||this.r||this.tm||this.calling)return;if(P.ride||P.mode=='naga'||c.busy())return c.toast('ตอนนี้เรียกสัตว์ขี่ไม่ได้');c.sv.ma=k;c.save();this.ui();const near=this.L.find(b=>b.k==k&&b.st!='wild');if(near){near.st='come';near.t=0;return}for(const b of[...this.L])if(b.st=='stay'||b.st=='come'){b.st='leave';b.t=0}
    this.calling=1;c.S.cue('mcall_'+k);const a=c.C.yaw+PI+.5*(random()<.5?1:-1),d=BT[k].fly?30:24;let x=P.pos.x+sin(a)*d,z=P.pos.z+cos(a)*d;try{const b=await this.spawn(k,x,z,atan2(P.pos.x-x,P.pos.z-z),'come');if(b.s.fly){b.fly=1;b.y=b.g.position.y=max(P.pos.y,b.y)+16}}catch(e){console.warn(e);c.toast('โหลดสัตว์ขี่ไม่สำเร็จ ลองเรียกอีกครั้ง')}this.calling=0}
  mount(b){const c=this.c,P=c.P;this.r=b;b.st='ride';b.t=0;b.v=0;P.ride=b;P.mode='beast';P.vel.set(0,0,0);P.jh=0;c.inp.use=c.inp.jump=false;c.C.look=9;c.sv.ma=b.k;this.up=.25;this.from=P.pos.clone();c.S.sfx('ok');c.S.cue('mroar_'+b.k);const n='rd_'+b.k;if(!c.sv.tips.includes(n)){c.sv.tips.push(n);c.toast(b.s.fly?'กระโดดเพื่อออกบิน กดกระโดดค้างไต่ขึ้น วิ่งเพื่อพุ่งเร็ว ปล่อยมือจะร่อนลง':'วิ่งเพื่อควบ กระโดดได้ ปุ่มดาบโจมตี ปุ่มสกิลใช้ท่าของสัตว์',7000)}this.ui()}
  off(th){const c=this.c,P=c.P,b=this.r;if(!b)return;this.r=null;P.ride=null;P.mode='air';P.aj=1;P.jumpT=.2;P.noG=.3;const s=th?1:1,x=cos(b.a),z=-sin(b.a);P.pos.x+=x*1.1;P.pos.z+=z*1.1;P.vel.set(x*(th?9:4)+sin(b.a)*b.v*.4,th?9:6.5,z*(th?9:4)+cos(b.a)*b.v*.4);b.st=th?'flee':'stay';b.t=0;b.act=null;P.yaw=b.a;this.ui()}
  // ---------- จับ ----------
  tame(b){const c=this.c;this.mount(b);b.st='tame';b.act=null;this.tm={b,g:1,p:0,d:0,n:.9,t:0,k:0,sp:random()<.5?1:-1};$('tm').hidden=false;document.body.classList.add('tmg');$('tmn').textContent=b.s.n;c.S.cue('mroar_'+b.k);c.fight().shake(.5);if(!c.sv.tips.includes('tame')){c.sv.tips.push('tame');c.toast('โยกจอยไปทางลูกศรเพื่อทรงตัว อย่าให้แรงยึดหมด',5200)}}
  tameStep(dt,ix){const c=this.c,m=this.tm,b=m.b,s=b.s,ez=c.sv.ez;m.t+=dt;if((m.n-=dt)<0){m.d=m.d?0:random()<.5?-1:1;m.n=m.d?lp(1.5,.95,m.p)*(.85+.4*random())*(ez?1.25:1):lp(.55,.25,m.p);m.r=.32;if(m.d){c.S.hit('swing',.7);navigator.vibrate?.(18);m.sp=m.d;b.act={n:m.k++%3==2?'kick':'rear',t:0,d:.75}}}
    m.r-=dt;const ok=m.d&&ix*m.d>.3,bad=m.d&&m.r<0&&!ok;if(ok){m.p+=dt/s.need*.95;m.g=min(1,m.g+dt*.16)}else if(!m.d)m.p+=dt/s.need*.25;else if(bad)m.g-=dt*(ez?.24:.44);b.a+=m.sp*(1.1+1.5*sm(0,1,b.act?1:0))*dt;b.v=dm(b.v,3+3*sin(m.t*2.3),3,dt);
    const e=$('tm');e.dataset.d=m.d<0?'l':m.d>0?'r':'';e.classList.toggle('ok',!!ok);e.classList.toggle('bad',!!bad);$('tmp').style.transform=`scaleX(${cl(m.p)})`;$('tmg').style.transform=`scaleX(${cl(m.g)})`;
    if((m.dt=(m.dt||0)-dt)<0){m.dt=.22;c.prim().dust(b.g.position.clone(),c.Q>0?5:2,{r:1.1,spd:[1,3],up:[.4,1.6],size:[.5,1.2],life:[.6,1.2],thin:.4})}
    if(m.p>=1){this.tm=null;e.hidden=true;b.st='ride';b.act={n:'rear',t:0,d:1.3};const sv=c.sv;sv.mt.push(b.k);sv.ma=b.k;c.save();c.banner(b.s.n+' ยอมให้เจ้าขี่แล้ว',`สัตว์หิมพานต์ ${sv.mt.length}/${BK.length} · กดปุ่มรูปสัตว์เพื่อเรียกได้ทุกที่`,5200);c.S.sfx('ok');c.S.gong(4,.3);c.S.cue('mroar_'+b.k);c.fight().fx.cast('nova3',{from:b.g.position,to:b.g.position,el:s.el,R:6,ground:b.y});this.ui()}
    else if(m.g<=0||c.fight().hp<=0){this.tm=null;e.hidden=true;this.off(1);c.toast(b.s.n+'สลัดเจ้าตกจากหลัง รอให้มันสงบแล้วย่องเข้าไปใหม่',4200);c.S.hit('big',.6);c.fight().shake(.6)}}
  // ---------- คุมตอนขี่ (เรียกจากขั้นเดินของเกม) ----------
  step(dt,o){const c=this.c,P=c.P,b=this.r;if(!b)return;const s=b.s;this.cdT=max(0,this.cdT-dt);if(this.tm){this.tameStep(dt,o.ix);if(!this.r)return;this.move(b,dt,{hold:1});this.seat(b);return}
    if(c.inp.use){c.inp.use=false;this.off(0);return}
    const K=1+.05*(this.lv(b.k)-1);this.dd=(this.dd||0)+b.v*dt;if(this.dd>40){this.grow(b.k,this.dd);this.dd=0;if((this.ds=(this.ds||0)+1)%10==0)c.save()}const mag=o.mag,want=o.want;let mx=0,dash=b.act&&b.act.n=='charge'?1:0;
    if(b.fly){// บิน
      const run=o.run,ho=P.jh||c.inp.k.Space;b.v=dm(b.v,run?s.fs[1]*K:mag>.15?s.fs[0]:8,run?1.1:.9,dt);let tr=0;if(want!=null)tr=cl(wr(want-b.a)*1.9,-s.t*.75,s.t*.75);b.turn=dm(b.turn,tr,4,dt);b.a+=b.turn*dt;const top=b.y>430?-2:9.5;let vy=ho?top:run?-3.2:-1.5;for(const u of c.updr)if(b.y<u[3]&&hypot(b.g.position.x-u[0],b.g.position.z-u[1])<u[2]*1.25)vy=max(vy,8);b.vy=dm(b.vy,vy,ho?2.4:1.5,dt);b.flap=dm(b.flap,ho?1:run?.12:mag<.15?.75:.32,3,dt);P.run=run}
    else{const run=o.run&&mag>.2;mx=mag*(run?s.r*K:s.w);if(b.act&&/roar|gust|feather/.test(b.act.n))mx*=.25;if(dash)mx=s.r*1.5;const wt=this.c.terrainH(b.g.position.x,b.g.position.z)<-.7&&b.k!='nin'&&b.y<.1;if(wt)mx=min(mx,5.5);b.v=dm(b.v,mx,mx>b.v?(dash?6:1.7):2.6,dt);let tr=0;if(want!=null)tr=cl(wr(want-b.a)*4,-1,1)*s.t*lp(1.25,.62,sm(4,s.r,b.v))*(dash?.4:1);b.turn=dm(b.turn,tr,8,dt);b.a+=b.turn*dt;P.run=run;
      if(o.jump&&b.air<.05){if(s.fly){b.fly=1;b.vy=8.5;b.y+=.4;b.flap=1;b.v=max(b.v,7);P.jh=1;c.S.cue('wing');this.puff(b,2.2)}else{b.vy=s.j;b.up=1;b.jump=1;c.S.sfx('jump');this.puff(b,1.2)}}}
    this.move(b,dt,o);this.seat(b)}
  puff(b,k){const c=this.c;c.prim().dustRing(b.g.position.clone(),1.6*k,.8)}
  move(b,dt,o){const c=this.c,p=b.g.position,s=b.s,q=this.tv??=V(),n=max(1,Math.ceil(Math.abs(b.v)*dt/(this.r===b?.18:.4))),fx=sin(b.a),fz=cos(b.a);let blk=0;for(let i=0;i<n;i++){const ox=p.x,oz=p.z,nx=p.x+fx*b.v*dt/n,nz=p.z+fz*b.v*dt/n;q.set(nx+fx*1.0*s.sc,b.y,nz+fz*1.0*s.sc);const ax=q.x,az=q.z;c.push(q,.7,this.r===b?s.rad:0);let dx=q.x-ax,dz=q.z-az;q.set(nx+dx,b.y,nz+dz);c.push(q,.7,this.r===b?s.rad:0);
    if(this.r===b&&c.blockRide&&c.blockRide(p,q,b)){blk=1;break}
    const g=this.floor(b,q.x+fx*.5,q.z+fz*.5,b.y),lim=b.fly||b.air>.1?3:1.7;if(g-b.y>lim){blk=1;break}p.x=q.x;p.z=q.z;const sl=hypot(q.x-nx,q.z-nz);if(sl>.02)b.v*=1-min(.5,sl*1.2)*(b.act&&b.act.n=='charge'?.2:1)}if(blk){b.v*=.35;if(b.fly){b.vy=max(b.vy,5)}}
    const R=hypot(p.x,p.z);if(R>1480){p.x*=1480/R;p.z*=1480/R}
    const g=this.floor(b,p.x,p.z,b.y);b.gy=g;
    if(this.r===b&&b.vy>0&&c.rise)b.vy=Math.min(b.vy,c.rise(p,b.bh+1.12,b.vy*dt)/Math.max(dt,.0001));
    if(b.fly){b.y+=b.vy*dt;b.air=1;if(b.y<=g+.05){b.y=g;if(b.vy<=.5&&(b.st!='leave')){b.ld=.16+cl(-b.vy/24)*.26;b.fly=0;b.air=0;b.vy=0;b.v=min(b.v,s.r);c.S.hit('big',.25);this.puff(b,1.6)}else b.vy=max(b.vy,0)}}
    else if(b.air||b.vy>0||b.y>g+.35+b.v*dt*1.3){b.vy-=(b.jump&&b.vy>0?21:26)*dt;b.y+=b.vy*dt;b.air=1;if(b.y<=g){const k=cl((-b.vy-5)/20);b.y=g;b.vy=0;b.air=0;b.jump=0;b.ld=.25+k*.5;if(k>.15&&this.r==b){c.fight().shake(.15+k*.4);c.S.hit('big',.2+k*.4);this.puff(b,1.2+k)}else if(k>.05)this.puff(b,.8)}}
    else{b.y+=cl(g-b.y,-(7+b.v*1.8)*dt,(5+b.v*1.7)*dt);b.air=0;b.vy=0}p.y=b.y;b.g.rotation.y=b.a}
  seat(b){const P=this.c.P,B=b.A.B.root;B.updateWorldMatrix(true,false);b.seat.copy(b.sl).applyMatrix4(B.matrixWorld);P.yaw=b.a;const y=b.seat.y-this.hp;if(this.up>0&&this.from){const k=sm(0,.25,.25-this.up);P.pos.lerpVectors(this.from,(this.rideTarget??=V()).set(b.seat.x,y,b.seat.z),k);P.pos.y+=sin(k*PI)*.7}else P.pos.set(b.seat.x,y,b.seat.z);P.vel.set(sin(b.a)*b.v,b.vy,cos(b.a)*b.v);P.st=min(this.c.maxSt(),P.st+.4)}
  // ---------- ท่าโจมตีของสัตว์ ----------
  cmd(k){const b=this.r,c=this.c;if(!b||this.tm)return;const s=b.s,F_=c.fight(),LV=this.lv(b.k),F=Object.create(F_,{area:{value:(q,r,d,o)=>{const n=F_.area(q,r,d*(1+.15*(LV-1)),o);if(n)this.grow(b.k,60*n);return n}}}),p=b.g.position,fw=(d,y=0)=>V(p.x+sin(b.a)*d,b.y+y,p.z+cos(b.a)*d);if(k=='dodge'){if(c.P.st<18||b.dT>0)return;c.P.st-=18;b.dT=1.1;b.v=max(b.v,b.fly?s.fs[1]*1.25:s.r*1.25);if(b.fly)b.vy=max(b.vy,-1);c.S.hit('dodge');this.puff(b,1.6);F_.inv=max(F_.inv||0,.4);return}
    if(b.act&&b.act.t<b.act.d*.75)return;const later=(t,f)=>setTimeout(()=>{if(this.r==b&&!c.paused())f()},t*1000);
    if(k=='attack'){b.act={n:b.s.fly?'peck':'bite',t:0,d:.62};c.S.hit('swing',.8);later(.24,()=>{const q=fw(2.6*s.sc);const n=F.area(q,2.9*s.sc,b.k=='kotcha'||b.k=='hasadi'?17:13,{el:s.el,kb:5});F.fx.prim.streaks(q.setY(b.y+1.3),n?14:6,s.el,{spd:[4,9]});if(n)F_.shake(.2)});return}
    if(k!='skill'||this.cdT>0)return this.cdT>0?c.S.sfx('tap'):0;this.cdT=s.cd*(1-.07*(LV-1));
    if(b.k=='nin'){b.act={n:'rear',t:0,d:.95,slam:1};c.S.cue('mroar_nin');later(.62,()=>{for(let i=0;i<4;i++)later(i*.11,()=>{const q=fw(3+i*3.4);q.y=max(c.terrainH(q.x,q.z),0);F.fx.cast(i==3?'nova3':'quake',{from:p,to:q,el:'ice',R:3.6+i*.3,ground:q.y});F.area(q,3.9,i==3?24:15,{el:'ice',kb:6,big:1})});F_.shake(.5);c.S.hit('big',.9)})}
    else if(b.k=='ratcha'){b.act={n:'roar',t:0,d:1.35};later(.30,()=>{c.S.cue('mroar_ratcha');c.S.hit('roar',1.1);F_.shake(.7);F.fx.cast('nova',{from:p,to:p,el:'fire',R:9,ground:b.y});for(let i=0;i<3;i++)later(i*.18,()=>F.fx.prim.dustRing(fw(1),5+i*3.4,1.1));F.area(p,10.5,30,{el:'fire',kb:13,big:1})})}
    else if(b.k=='kotcha'){b.act={n:'charge',t:0,d:1.15};c.S.cue('mroar_kotcha');for(let i=0;i<7;i++)later(.12+i*.15,()=>{const q=fw(2.4);const n=F.area(q,3.4,n0(i),{el:'light',kb:12,big:i==6});F.fx.prim.dustRing(p.clone(),2.4,.8);if(n){F_.shake(.45);c.S.hit('big',.7)}});later(1.12,()=>{const q=fw(3);F.fx.cast('quake',{from:p,to:q,el:'light',R:5,ground:b.y});F.area(q,5.5,20,{el:'light',kb:9,big:1});F_.shake(.6);c.S.hit('big',1)})}
    else if(b.k=='hong'){b.act={n:'feather',t:0,d:1.0};c.S.cue('wing');const tg=F.foes.filter(f=>f.hp>0&&!f.sleep&&hypot(f.pos.x-p.x,f.pos.z-p.z)<34).sort((x,y)=>hypot(x.pos.x-p.x,x.pos.z-p.z)-hypot(y.pos.x-p.x,y.pos.z-p.z)).slice(0,5);for(let i=0;i<5;i++)later(.25+i*.13,()=>{const f=tg[i%max(1,tg.length)],q=f?f.pos.clone():fw(8+i*2.4);q.y=max(c.terrainH(q.x,q.z),0);F.fx.cast('pillar',{from:fw(1,2),to:q,el:'light',R:2.8,ground:q.y});F.area(q,3.2,17,{el:'light',kb:4,big:1});F_.shake(.18)})}
    else{b.act={n:'gust',t:0,d:1.3};c.S.cue('wing');for(let i=0;i<3;i++)later(.22+i*.34,()=>{const q=fw(4+i*3);c.S.cue('wing');F.fx.prim.dustRing(fw(1).setY(max(c.terrainH(p.x,p.z),0)),6+i*3.5,1.2);if(i==2)F.fx.cast('nova',{from:p,to:q,el:'fire',R:8,ground:max(c.terrainH(q.x,q.z),0)});F.area(q,8.5,i==2?22:9,{el:'fire',kb:15,big:i==2});F_.shake(.35)})}
    this.ui()}
  // ---------- ตัวป่า ตัวที่เรียกมา ตัวที่รออยู่ ----------
  ai(b,dt){if(b.vis===false)return;const c=this.c,P=c.P,p=b.g.position,s=b.s,dx=P.pos.x-p.x,dz=P.pos.z-p.z,D=hypot(dx,dz),to=atan2(dx,dz);b.t+=dt;let want=null,v=0;b.D=D;
    if(b.st=='wild'){const sp=P.mode=='ground'?hypot(P.vel.x,P.vel.z):P.mode=='glide'||P.mode=='beast'?12:5,seen=D<30&&abs(wr(to-b.a))<1.9;b.al=cl(b.al+dt*(D<17&&sp>3.3?(sp>6?1.5:.75):D<8&&sp>.4?.10:seen&&sp>6?.25:-.22),0,1.2);if(b.al>=1){b.st='flee';b.t=0;c.S.cue('mroar_'+b.k);c.toast(s.n+'ตกใจหนีไปแล้ว ดันจอยเบาๆ เพื่อย่องเข้าไป',3600);return}
      if(D<34&&!c.sv.tips.includes('wild')){c.sv.tips.push('wild');c.toast('เจอสัตว์หิมพานต์! ดันจอยเบาๆ ย่องเข้าไป แล้วกระโดดขึ้นหลัง',6000)}
      b.lk=b.al>.18&&D<26?[cl(wr(to-b.a),-1.2,1.2),0]:null;if(!b.lk){if((b.wait-=dt)<0){b.wait=5+random()*9;const a=random()*TAU,r=4+random()*14;b.tx=b.home[0]+cos(a)*r;b.tz=b.home[1]+sin(a)*r}const ex=b.tx-p.x,ez=b.tz-p.z,e=hypot(ex,ez);if(e>1.6){want=atan2(ex,ez);v=s.w*.24}}}
    else if(b.st=='flee'){want=D<46?to+PI+sin(b.t*.8)*.4:null;v=D<46?s.r*.8:0;if(s.fly&&b.t<5){if(!b.fly){b.fly=1;b.vy=7;b.y+=.3;c.S.cue('wing')}b.vyT=b.t<2.4?6:-3;v=s.fs[0]}else b.vyT=-4;if(b.t>9&&D>30&&!b.fly){b.st='wild';b.al=0;b.home=[p.x,p.z];b.tx=p.x;b.tz=p.z}}
    else if(b.st=='come'){want=to;v=D>12?s.r*.95:D>4?s.w*1.2:0;if(s.fly&&b.fly){v=D>16?s.fs[0]:8;b.vyT=cl((max(P.pos.y,this.floor(b,p.x,p.z,b.y))+(D>12?5:-1)-b.y)*1.1,-9,8)}if(b.t>8&&!b.fly&&D>9||b.t>14&&D>30){p.x=P.pos.x-sin(c.C.yaw)*10;p.z=P.pos.z-cos(c.C.yaw)*10;b.t=8;b.y=this.floor(b,p.x,p.z,999)}if(D<4.6*s.sc&&!b.fly){const m=P.mode;if((m=='ground'||m=='swim')&&!c.busy()&&abs(P.pos.y-b.y)<4)this.mount(b);else if((b.wt=(b.wt||0)+dt)>10){b.st='stay';b.t=0;b.wt=0}else{b.v=dm(b.v,0,5,dt);this.move(b,dt,{hold:1})}return}}
    else if(b.st=='stay'){b.lk=D<14?[cl(wr(to-b.a),-1.1,1.1),0]:null;if(b.fly)b.vyT=-5;if(D>70||b.t>90){b.st='leave';b.t=0}}
    else if(b.st=='leave'){want=to+PI;v=s.fly?s.fs[0]:s.r*.8;if(s.fly&&!b.fly){b.fly=1;b.vy=6;b.y+=.3}b.vyT=6;b.fade=cl((b.t-1.2)/1.1);if(b.t>2.4||D>130)return this.drop(b)}
    if(b.fly){b.vy=dm(b.vy,b.vyT??-4,2,dt);b.flap=dm(b.flap,b.vy>1?1:b.vy<-3?.2:.5,3,dt)}
    b.v=dm(b.v,v,v>b.v?2.2:3,dt);let tr=0;if(want!=null)tr=cl(wr(want-b.a)*3,-1,1)*(b.fly?1.4:s.t);b.turn=dm(b.turn,tr,6,dt);b.a+=b.turn*dt;if(D<130||b.v>.1||b.fly)this.move(b,dt,{})}
  pose(b,dt){const c=this.c,S=b.S,A=b.A,p=b.g.position,s=b.s,cy=cos(b.a),sy=sin(b.a),k=s.sc,a=b.act;S.clearance=b.fly?max(0,(b.y-(b.gy??this.floor(b,p.x,p.z,b.y)))/k):0;
    S.v=b.v;S.turn=b.turn;S.air=b.fly?0:b.air;S.fly=b.fly?1:0;S.vy=b.vy;S.flap=b.flap;S.idle=!b.lk&&b.v<.4&&b.st!='tame'&&!a;S.graze=b.st==='wild'?(grazing[b.k]??0):0;S.lk=b.lk;S.ear=b.al>.3?1:0;S.shut=b.st!='tame'&&!a?1:0;S.up=S.kick=S.jaw=S.nk=S.trunk=S.pit=S.roll=S.brake=0;S.dive=b.fly&&b.vy<-2.5&&b.v>22?1:0;S.gr=!b.fly&&(b.D==null||b.D<38||this.r==b)?(x,z)=>{const X=p.x+(x*cy+z*sy)*k,Z=p.z+(-x*sy+z*cy)*k;return(this.floor(b,X,Z,b.y)-b.y)/k+sin(b.sx||0)*z}:null;
    if(b.ld>0){b.ld=max(0,b.ld-dt);S.dy=-b.ld*.35;S.pit=b.ld*.12}else S.dy=0;b.dT=max(0,(b.dT||0)-dt);
    if(a){a.t+=dt;const u=a.t/a.d,e=sm(0,.28,u)*(1-sm(.6,1,u));if(a.n=='rear'){const q=a.slam?sm(0,.35,u)*(1-sm(.55,.70,u)):e;S.up=q*(s.fly?1.2:.95);S.jaw=q;S.nk=a.slam&&u>.6?.4*(1-u):-.1;S.trunk=q}else if(a.n=='kick'){S.kick=e*1.1;S.nk=e*.8;S.up=s.fly?e*.6:0;S.jaw=e*.6}else if(a.n=='bite'){const w=sm(0,.3,u)*(1-sm(.3,.5,u)),h=sm(.32,.46,u)*(1-sm(.6,1,u));S.nk=-.55*w+.75*h;S.jaw=w*.9+h*.2;S.up=.16*w;S.trunk=w*1.2-h*.5;S.pit=.10*h}else if(a.n=='peck'){const w=sm(0,.3,u)*(1-sm(.3,.5,u)),h=sm(.32,.46,u)*(1-sm(.6,1,u));S.nk=-.5*w+1.15*h;S.jaw=w*.8;S.trunk=w*1.4-h*.8}else if(a.n=='roar'){S.up=e*.22;S.nk=-.35*e;S.jaw=e*1.15;S.roll=sin(a.t*46)*.012*e;S.trunk=e}else if(a.n=='charge'){S.nk=e*.95;S.trunk=e*1.25;S.pit=.05*e}else if(a.n=='feather'||a.n=='gust'){S.up=e;S.flap=1;S.jaw=e*.8;S.trunk=e;S.brake=b.fly?e:0;S.nk=-.25*e}if(u>=1)b.act=null}
    // Impact at 0.24 s, matching the existing hit timer. No change to damage.
    S.paw=S.lift=S.sweep=0;
    if(a&&(a.n==='bite'||a.n==='peck')){
      const u=cl(a.t/a.d),wind=sm(0,.23,u)*(1-sm(.23,.42,u)),hit=sm(.21,.4,u)*(1-sm(.43,.94,u));
      if(b.k==='ratcha'){
        S.paw=wind;S.lift=hit;S.roll+=.10*wind-.11*hit;
        S.up=.23*wind+.10*hit;S.nk=-.15*wind+.31*hit;
      }else if(b.k==='kotcha'){
        S.nk=.39*wind-.55*hit;S.pit=.11*wind-.14*hit;
        S.trunk=.30*wind+.68*hit;S.jaw=.28*hit;
      }else if(b.k==='hasadi'){
        S.sweep=.58*wind-.75*hit;S.trunk=.58*wind-.24*hit;S.nk=.42*hit;
      }
    }
    if(b.st=='tame'&&this.tm){const d=this.tm.d;S.roll+=-d*.20;S.pit+=sin(b.t*9)*.05;S.jaw=max(S.jaw,.5);if(s.fly){S.up=max(S.up,.7);S.flap=1}}
    b.t0=(b.t0||0)+dt;
    // เอียงตามพื้น
    const sx=b.fly||b.air?0:atan2(this.floor(b,p.x-sy*.8*k,p.z-cy*.8*k,b.y)-this.floor(b,p.x+sy*.8*k,p.z+cy*.8*k,b.y),1.6*k)*.55;b.sx=dm(b.sx||0,cl(sx,-.45,.45),7,dt);b.g.rotation.x=b.sx;b.rig.update(dt,S);b.A.u.uDis.value=b.fade||0}
  // เรียกทุกเฟรมจาก world(): เลี้ยงตัวที่อยู่ใกล้ และวางผู้ขี่บนอาน
  frame(dt){const c=this.c,P=c.P;if(c.paused?.()&&this.r)return;this.t+=dt;if(this.r&&P.mode!='beast'){const b=this.r;this.r=null;if(P.ride===b)P.ride=null;b.st='stay';b.t=0;b.act=null;if(this.tm){this.tm=null;$('tm').hidden=true;b.st=this.has(b.k)?'stay':'wild'}this.ui()}for(const w of this.W){if(this.has(w.k)||w.w||this.L.some(b=>b.k==w.k))continue;let d=1e9,q=null;for(const h of BT[w.k].h){const e=hypot(h[0]-P.pos.x,h[1]-P.pos.z);if(e<d){d=e;q=h}}if(d<(c.Q>1?150:120)&&!this.tm){w.w=1;this.spawn(w.k,q[0],q[1],random()*TAU,'wild').then(()=>w.w=0).catch(e=>{console.warn('beast',e);w.w=2;setTimeout(()=>w.w=0,15000)})}}
    for(const b of[...this.L]){const p=b.g.position,D=b.D=hypot(P.pos.x-p.x,P.pos.z-p.z);if(b.st=='wild'&&D>(c.Q>1?230:180)){this.drop(b);continue}if(this.r!=b&&dt>0)this.ai(b,dt);if(!this.L.includes(b))continue;const cd=c.cam.position.distanceTo(p);b.A.lod(cd/c.lodK());if(cd>90&&(b.sk=!b.sk)&&this.r!=b)continue;this.pose(b,cd>90&&this.r!=b?dt*2:dt);
      const r=b.rig,landed=b.fs!=null&&r.step!==b.fs;b.fs=r.step;
      if(landed&&D<40&&!b.fly&&!b.air){const v=b.v;if(this.r==b||D<18){c.S.foot(cl(v/14,.25,1));if(v>9&&c.Q>0&&!b.fly){// Emit from the foot that touched down, including turns and banks.
          const paw=r.L[r.last],pt=this.contact??=V();
          if(paw){
            const foot=paw.b[3];foot.updateWorldMatrix(true,false);
            pt.set(0,paw.H[1],paw.H[0]).sub(foot.userData.pos);pt.x=0;
            pt.applyMatrix4(foot.matrixWorld);
          }else pt.copy(p);
          const wet=c.terrainH(pt.x,pt.z)<-.1&&p.y<.3;
          pt.y=wet?.05:this.floor(b,pt.x,pt.z,b.y)+.04;
          if(wet)c.prim().splash(pt.clone(),cl(v*.05,.6,1.6));
          else c.prim().dust(pt.clone(),2,{r:.4,spd:[.6,2],up:[.3,1.2],size:[.35,.95],life:[.5,1.1],thin:.35})}}}
      if(b.fly&&D<60){const w=cos(b.rig.wp);if(w<0&&b.wq>=0&&b.flap>.22){c.S.cue('wing')}b.wq=w}}
    if(this.r&&P.mode=='beast'){const b=this.r;this.up=max(0,(this.up||0)-dt);this.seat(b);const h=c.fight().h;if(h&&h.B.pelvis){const y=h.B.pelvis.getWorldPosition(this.pv??=V()).y-h.g.position.y;if(y>.2&&y<1.4)this.hp=dm(this.hp,y-.13,6,dt)}// Match the rider to the saddle pitch and bank; attenuate the fast
      // part of the gait instead of moving the camera on every footfall.
      const rot=b.A.B.root.rotation,landing=cl((b.ld||0)*2);
      const lean=b.fly?.15:min(b.v,20)*.009;
      this.rx=dm(this.rx,cl(lean+.42*b.sx+.28*rot.x+.18*landing+(b.S.up||0)*.37,-.24,.51),10,dt);
      const roll=b.fly?.72*rot.z:.42*rot.z-.010*b.turn*min(b.v,16);
      this.rz=dm(this.rz,cl(roll+(this.tm?.d||0)*.22,-.52,.52),9,dt)}
    if((this.ut=(this.ut||0)-dt)<0){this.ut=.2;this.ui()}}
  ui(){if(!this.tm)document.body.classList.remove('tmg');const c=this.c,m=$('mnt'),k=c.sv.ma,on=!!k&&!this.r&&!this.tm&&!c.P.ride&&c.P.mode!='naga';m.hidden=!on;if(this.r||!on)$('mtp').hidden=true;if(k&&this.ui0!=k){this.ui0=k;m.firstElementChild.src='ui/bt_'+k+'.webp';m.style.setProperty('--bc',BT[k].col)}document.body.classList.toggle('mtd',!!this.r);if(this.r){$('skl').textContent=this.r.s.sk;const e=$('skb');e.style.setProperty('--cd',cl(this.cdT/this.r.s.cd).toFixed(2));e.classList.toggle('wait',this.cdT>0)}else if(this.was){$('skl').textContent=c.sv.hero=='vex'?'เด็ค':'สกิล'}this.was=!!this.r}
  // การ์ดในเมนู
  page(){const c=this.c;$('btc').textContent=`จับได้แล้ว ${c.sv.mt.length} จาก ${BK.length} ตัว`;$('btl').innerHTML=BK.map(k=>{const s=BT[k],h=this.has(k),t=c.sv.btk==k;return`<div class="bc${h?' ok':''}" style="--bc:${s.col}"><img src="ui/bt_${k}.webp" alt=""><div><strong>${s.n}</strong><p>${s.d}</p>${h?`<i class="bv" aria-label="ความผูกพันขั้น ${this.lv(k)} จาก 5">${[1,2,3,4,5].map(i=>`<b${i<=this.lv(k)?' class="on"':''}></b>`).join('')}<span>ผูกพันขั้น ${this.lv(k)}</span></i>`:''}<small>${h?'ท่าพิเศษ: '+s.sk:'พบที่ '+s.wh}</small><button data-${h?'call':'trk'}="${k}">${h?'เรียกมาขี่':t?'เลิกนำทาง':'นำทางไปหา'}</button></div></div>`}).join('');$('btl').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.call){c.close();this.call(b.dataset.call)}else{c.sv.btk=c.sv.btk==b.dataset.trk?'':b.dataset.trk;c.save();c.obj();if(c.sv.btk)c.close();else this.page()}}}
  track(){const k=this.c.sv.btk;if(!k||!BT[k])return null;if(this.has(k)){this.c.sv.btk='';return null}const b=this.L.find(q=>q.k==k&&q.st!='leave'),P=this.c.P.pos;let q=b?[b.g.position.x,b.g.position.z]:BT[k].h.slice().sort((x,y)=>hypot(x[0]-P.x,x[1]-P.z)-hypot(y[0]-P.x,y[1]-P.z))[0];return{t:'ตามหา'+BT[k].n,s:'ย่องเข้าไปใกล้ แล้วกระโดดขึ้นหลัง',p:{x:q[0],z:q[1]}}}
  marks(){return this.W.filter(w=>!this.has(w.k)).map(w=>{const b=this.L.find(q=>q.k==w.k),p=b?[b.g.position.x,b.g.position.z]:w.h;return{k:w.k,x:p[0],z:p[1]}})}
}
const n0=i=>i<6?11:20;
const IM={};export function bpin(x,X,Y,r,k,rot=0){const i=IM[k]??=Object.assign(new Image(),{src:'ui/bt_'+k+'.webp'});x.save();x.translate(X,Y);if(rot)x.rotate(rot);x.beginPath();x.arc(0,0,r,0,TAU);x.fillStyle='#0d0a0ae0';x.fill();if(i.complete&&i.naturalWidth){x.save();x.clip();x.drawImage(i,-r,-r,r*2,r*2);x.restore()}x.lineWidth=max(.6,r*.16);x.strokeStyle=BT[k].col;x.stroke();x.restore()}
