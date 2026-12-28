// จังหวะต่อสู้: หลบเฉียดแล้วสวนกลับ คอมโบสะสมขั้น พุ่งฟัน ทิ้งดิ่ง ปิดบัญชี และหลอดเสียหลักของบอส
import * as T from './three.module.min.js';
import {terrainH} from './world.js';
import {low,lunge,lungeR} from './heroes.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),{sin,cos,min,max,PI,atan2,hypot,abs}=Math,clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,$=i=>document.getElementById(i);
export const RANK=[[0,'','#f3ead9',0],[8,'เถ้าคุ','#ffb06a',.05],[20,'ไฟลาม','#ff8a3a',.10],[40,'ลาวาเดือด','#ff5a2a',.16],[70,'สุริยคราส','#ffd86a',.25]];
export const rankOf=n=>{let r=0;for(let i=1;i<RANK.length;i++)if(n>=RANK[i][0])r=i;return r};
const el=(id,h,p='hud')=>{let e=$(id);if(!e){e=document.createElement('div');e.id=id;e.innerHTML=h;$(p).append(e)}return e};
export const Duel={
 dInit(){this.cmb=0;this.cmT=0;this.cmR=0;this.ctr=0;this.dsa=0;const e=el('cmb','<b></b><i></i><u><s></s></u>');this.cE=[e,...e.children,e.querySelector('s')];const b=$('bb');if(b&&!$('bp')){const q=document.createElement('div');q.id='bp';q.innerHTML='<i></i>';b.append(q)}},
 // ---------- คอมโบ ----------
 dHit(n=1){this.cmb+=n;this.cmT=3.2;if(this.cmb>(this.sv.cmx||0))this.sv.cmx=this.cmb;this.deep&&this.deep.job('cmb',this.cmb,1);const r=rankOf(this.cmb);if(r>this.cmR){this.cmR=r;this.cE[0].classList.remove('up');void this.cE[0].offsetWidth;this.cE[0].classList.add('up');this.S.sfx('ring');this.fx.prim.embers(this.P.pos.clone().setY(this.P.pos.y+.6),10+r*6,this.H.el,{r:.8,up:[1.5,4],gap:.2})}this.cmD=1},
 dMul(){return 1+RANK[this.cmR||0][3]},
 dHurt(){this.cmb=this.cmb>>1;this.cmR=rankOf(this.cmb);this.cmD=1;this.ctr=0},
 // ---------- หลบเฉียด ----------
 dPerfect(from){let b=null,d=1e9;for(const f of this.foes)if(f.hp>0&&f.a&&!f.sleep){const m=f.mid(V()),q=hypot(m.x-this.P.pos.x,m.z-this.P.pos.z)-f.r;if(q<d){d=q;b=f}}this.ctr=2.2;this.ctF=d<16?b:null;this.slow=max(this.slow||0,.34);this.zoom=max(this.zoom||0,.5);this.dHit(3);this.deep&&this.deep.job('pf');const p=this.P.pos.clone().setY(this.P.pos.y+1);this.fx.prim.decal(this.fx.prim.D.SHOCK,p.clone().setY(this.P.pos.y+.06),2.6,.45,this.H.el);this.fx.prim.streaks(p,10,this.H.el,{lo:.4,spd:[3,8],size:[.07,.02],life:[.2,.45]});if(this.c.post&&!this.sv.soft)this.c.post.wave(p,.55,.4);$('atk').classList.add('ctr')},
 // ---------- ท่าพิเศษจากปุ่มโจมตีปุ่มเดียว คืน true ถ้าใช้แทนท่าปกติ ----------
 dStart(){const P=this.P,H=this.H,g=this.ground(P.pos.x,P.pos.z,P.pos.y);
  if(P.mode=='air'&&!this.deckOn()&&P.pos.y-g>2.4){this.plg={h:P.pos.y-g,y:P.pos.y,t:0};this.atk=null;this.inv=max(this.inv,.5);this.act={n:'plunge',t:0,d:3,kf:[[0,{r:[-.08,1.9,.05],w:[0,-.95,.25],e:[0,0,1],l:H.ranged?undefined:-.2,rate:24},{body:[.25,0,0],head:[.35,0,0],legL:[-1.1,0,0],shinL:[1.5,0,0],legR:[-.5,0,0],shinR:[1.3,0,0]}]]};this.S.hit('swing',.7);return 1}
  if(P.mode!='ground')return 0;
  // ปิดบัญชีศัตรูที่อ่อนแรงหรือเสียหลัก
  const w=this.foes.filter(f=>f.hp>0&&f.a&&!f.sleep&&f.st=='stun'&&(f.weak>0||f.d.boss&&!f.fin)).map(f=>[hypot(f.pos.x-P.pos.x,f.pos.z-P.pos.z)-f.r,f]).sort((a,b)=>a[0]-b[0])[0];
  if(w&&w[0]<(H.ranged?7:5.2)){this.dFin(w[1]);return 1}
  if(this.ctr>0&&this.ctF&&this.ctF.hp>0){this.dCounter(this.ctF);return 1}
  return 0},
 dGo(f,gap,t){const P=this.P.pos,a=atan2(f.pos.x-P.x,f.pos.z-P.z),R=f.r+gap,x=f.pos.x-sin(a)*R,z=f.pos.z-cos(a)*R;this.P.yaw=a;const d=hypot(x-P.x,z-P.z);if(d>.3&&d<18&&!f.d.serpent&&abs(terrainH(x,z)-P.y)<3.5)this.dash={x,z,t};return a},
 dCounter(f){this.ctr=0;$('atk').classList.remove('ctr');const H=this.H,P=this.P,rg=!!H.ranged;if(!rg)this.dGo(f,1.3,.12);else this.face(f);this.inv=max(this.inv,.8);this.atk=null;const s=H.combo.at(-1);this.act={n:'counter',t:0,d:.72,kf:rg?[[0,{...s.kf[0][1]},s.kf[0][2]||{}]]:[[0,{r:[-.40,1.5,-.1],w:[-.7,.6,-.5],e:[1,0,0],l:-.2,rate:30},{...lunge,body:[-.1,-.6,0]}],[.13,{r:[.15,1.2,.5],w:[.9,-.2,.4],e:[1,0,0],l:-.2,rate:40},{...lungeR,body:[.35,.7,0]}]]};this.S.hit('swing',.7);
  this.later(.15,()=>{if(f.hp<=0)return;const p=f.mid(V());this.strike(f,(rg?34:42),{kb:6,stun:.8,ctr:1});this.deep&&this.deep.job('ctr');this.fx.swing(V(P.pos.x,P.pos.y,P.pos.z),P.yaw,H.el,{r:3.2,y:1.2,tilt:.5});this.fx.swing(V(P.pos.x,P.pos.y,P.pos.z),P.yaw,H.el,{r:3.0,y:1.2,tilt:-.6});this.fx.prim.streaks(p,12,H.el,{lo:.3,spd:[6,16],size:[.10,.03],life:[.25,.5]});if(this.c.post&&!this.sv.soft)this.c.post.wave(p,.8,.45);this.stop(.10);this.shake(.5);this.S.hit('big',.9);this.num(V(P.pos.x,P.pos.y+2.3,P.pos.z),'สวนกลับ!',1,1)})},
 dFin(f){const H=this.H,P=this.P,boss=f.d.boss,rg=!!H.ranged;f.weak=0;f.fin=1;if(!rg||hypot(f.pos.x-P.pos.x,f.pos.z-P.pos.z)>f.r+3)this.dGo(f,1.2,.16);else this.face(f);this.inv=max(this.inv,1.3);this.atk=null;this.slow=max(this.slow||0,.32);this.zoom=max(this.zoom||0,1);f.sd=max(f.sd||0,f.t+1.1);
  this.act={n:'finish',t:0,d:1.05,kf:[[0,{r:[-.12,1.95,-.02],w:[0,.7,-.7],e:[0,-1,0],l:-.2,rate:16},{body:[-.34,0,0],legL:[-.3,0,0],shinL:[.5,0,0]}],[.38,{r:[-.05,.95,.62],w:[0,-.55,.85],e:[0,-1,0],l:-.2,rate:44},{...low,body:[.70,0,0]}]]};this.S.hit('roar',.25);
  this.later(.42,()=>{const p=f.mid(V()),g=V(f.pos.x,f.gy()+.05,f.pos.z);if(f.hp>0)this.strike(f,boss?max(60,f.max*.055/this.pow()):max(80,f.hp*1.12/this.pow()),{big:1,fin:1,kb:3});this.fx.prim.boom(g,H.el,boss?1.2:.75,{debris:1});this.fx.prim.decal(this.fx.prim.D.CRACK,g,boss?4.2:2.8,2.2,H.el,{a:4});this.fx.prim.streaks(p,14,H.el,{lo:.3,spd:[6,18],size:[.12,.03],life:[.3,.7]});if(this.c.post&&!this.sv.soft)this.c.post.wave(p,1.1,.6);this.stop(.16);this.shake(.85);this.S.hit('big',1.2);this.hp=min(this.hpMax(),this.hp+this.hpMax()*(boss?.18:.10));this.sv.en=min(100,this.sv.en+12);this.dHit(6);this.deep&&this.deep.job('fin');this.num(V(p.x,p.y+1.2,p.z),boss?'ฟันจุดตาย!':'ปิดบัญชี!',1,1)})},
 // ---------- ทุกเฟรม ----------
 dTick(dt){if(this.ctr>0){this.ctr-=dt;if(this.ctr<=0)$('atk').classList.remove('ctr')}if(this.dsa>0)this.dsa-=dt;const P=this.P;
  if(this.plg){const q=this.plg;q.t+=dt;if(P.mode=='air'&&q.t<2.5){P.vel.y=-27;P.vel.x*=.9;P.vel.z*=.9;if((q.e=(q.e||0)-dt)<0){q.e=.03;this.fx.prim.streaks(P.pos.clone().setY(P.pos.y+1),2,this.H.el,{lo:.1,spd:[1,3],size:[.10,.02],life:[.2,.35]})}}else{this.plg=null;this.act=null;if(P.mode=='ground'&&this.hp>0){const h=clamp((q.y-P.pos.y)/14),p=P.pos.clone(),R=3.4+h*2.2;p.y+=.05;this.fx.prim.boom(p,this.H.el,.7+h*.6,{debris:1});this.fx.prim.decal(this.fx.prim.D.CRACK,p,R*1.05,2.2,this.H.el,{a:3});this.fx.prim.dustRing(p,R*.9,.8);if(this.c.post&&!this.sv.soft)this.c.post.wave(p,.7+h*.6,.5);if(this.area(P.pos,R,26+h*46,{big:1,kb:6,stun:.7}))this.deep&&this.deep.job('plg');this.stop(.07);this.shake(.45+h*.5);this.S.hit('big',.8+h*.5);this.act={n:'land',t:0,d:.34,kf:[[0,{r:[-.02,.85,.45],w:[0,-.9,.35],e:[0,0,1],l:-.2,rate:40},{...low,body:[.8,0,0]}]]}}}}
  if(this.cmT>0&&!(this.c.dlg&&this.c.dlg())){this.cmT-=dt;if(this.cmT<=0){this.cmb=0;this.cmR=0;this.cmD=1}}
  for(const f of this.foes)if(f.weak>0){f.weak-=dt;if((f.we=(f.we||0)-dt)<0&&f.hp>0){f.we=.16;const m=f.mid(V());m.y+=f.d.sc*.9;this.fx.prim.embers(m,2,this.H.el,{r:.25,up:[.4,1.2],size:[.09,.03],life:[.3,.6]})}}},
 dHud(){const n=this.cmb,E=this.cE;if(this.cmD){this.cmD=0;const r=RANK[this.cmR];E[0].classList.toggle('on',n>=3);E[1].textContent=n;E[2].textContent=r[1];E[0].style.setProperty('--rc',r[2])}if(n>=3){const k=clamp(this.cmT/3.2)*60|0;if(k!==this._ck){this._ck=k;E[4].style.transform=`scaleX(${k/60})`}}
  const b=this.boss,B=$('bp');if(b&&B){const k=b.st=='stun'?1:clamp((b.poise||0)/(b.max*.17)),q=k*100|0;if(q!==this._bp){this._bp=q;B.firstElementChild.style.transform=`scaleX(${k})`;B.classList.toggle('brk',b.st=='stun')}}}
};
