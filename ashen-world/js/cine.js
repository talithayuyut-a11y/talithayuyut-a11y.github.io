// ผู้กำกับคัทซีน: ไม้ตายปีศาจ ฉากเปิดเรื่อง ฉากต่อบท (กล้องอย่างเดียว ไม่โหลดอะไรเพิ่มนอกจากตัวละครในฉาก)
import * as T from './three.module.min.js';
import {terrainH} from './world.js';
import {FOE} from './foes.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),{sin,cos,min,max,PI,atan2,hypot,abs}=Math,clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,sm=x=>(x=clamp(x),x*x*(3-2*x)),out=x=>1-(1-clamp(x))**3,$=i=>document.getElementById(i);
const v1=V(),v2=V(),v3=V();
// สีของไม้ตายแต่ละสาย [สว่าง, หลัก, เข้ม]
const COL={fire:['#ffd9a0','#ff5a1a','#4a0d02'],magma:['#ffd08a','#ff4a10','#420a02'],moss:['#d8ffef','#2affc0','#02352a'],void:['#ffd0d6','#ff1f3d','#3a0210'],venom:['#fff0a0','#ffa01a','#3a2002']};
export class Cine{
 constructor(x){this.x=x;this.on=null;this.p=V();this.l=V();this.fov=50;this.roll=0;this.storm=null;this.calm=null;this.t=0;
  const e=this.el=document.createElement('div');e.id='cine';e.hidden=true;
  e.innerHTML='<div class="cb"></div><i class="lt"></i><i class="lb2"></i><div class="cs"><b></b><span></span></div><div class="uc"><em></em><small></small><strong></strong><span></span></div><div class="cl"></div><button class="ck">ข้าม</button>';
  document.body.append(e);const q=s=>e.querySelector(s);this.cb=q('.cb');this.cs=q('.cs');this.uc=q('.uc');this.cl=q('.cl');this.lt=q('.lt');this.lb=q('.lb2');this.ck=q('.ck');
  this.ck.onclick=v=>{v.stopPropagation();this.skip(1)};e.onclick=()=>this.tap()}
 // ---------- เล่นลำดับภาพ ----------
 play(o){if(this.on)return false;const X=this.x;X.joy();this.on=o;o.i=-1;o.black=o.kind=='story'?1:0;this.el.hidden=false;this.el.className=o.kind;this.cb.style.opacity=o.black;
  if(o.foe)this.el.style.cssText=(COL[o.foe.d.el]||COL.fire).map((c,i)=>`--u${i}:${c}`).join(';');
  this.ck.textContent=o.kind=='story'?'ข้ามฉากนี้':'ข้าม';document.body.classList.add('trn');this.bar=0;this.cs.className='cs';this.uc.className='uc';this.cl.className='cl';this.next();return true}
 async next(){const o=this.on;if(!o)return;o.s&&o.s.off&&o.s.off();const n=++o.i,s=o.shots[n];o.s=null;if(!s)return this.end();
  if(s.pre){o.black=1;this.cb.style.opacity=1;this.sub();try{await s.pre()}catch(e){console.error('cine',e)}if(this.on!==o||o.i!==n)return}
  s.t=0;s.sd=Math.random()*9;o.s=s;s.on&&s.on();if(!s.keep)this.sub(s.tx,s.nm)}
 sub(t,n){const e=this.cs;if(!t){e.className='cs';return}e.children[0].textContent=n||'';e.children[1].textContent=t;e.className='cs';void e.offsetWidth;e.className='cs on'}
 card(n,en,who){const e=this.uc;e.children[0].textContent=who||'';e.children[1].textContent=en;e.children[2].textContent=n;e.children[3].textContent='';e.className='uc';void e.offsetWidth;e.className='uc on'}
 tap(){const o=this.on;if(!o||!o.s)return;if(o.kind=='ult')return this.skip();if(o.s.t>.7&&!o.s.lock)this.next()}
 skip(){const o=this.on;if(!o||o.dead)return;if(o.kind=='ult'&&this.t0>0&&o.s&&o.i==0&&o.s.t<.15)return;o.i=1e6;this.end()}
 end(){const o=this.on;if(!o||o.dead)return;o.dead=1;o.s&&o.s.off&&o.s.off();const f=()=>{this.on=null;this.calm=null;for(const t of this.x.fight.tl)if(t.m)t.m.visible=true;this.storm=null;this.el.hidden=true;document.body.classList.remove('trn');o.end&&o.end()};
  if(o.kind=='story'){this.cb.style.opacity=1;this.sub();o.s=null;const z=$('tf');z.style.transition='none';z.classList.add('on');setTimeout(()=>{this.cl.className='cl';f();setTimeout(()=>{z.style.transition='';this.x.unfade()},420)},60)}else f()}
 get pf(){return innerWidth<innerHeight?1.7:1}
 dt(raw){const s=this.on&&this.on.s;return raw*(s&&s.sp!=null?s.sp:1)}
 // ---------- เดินเวลา ----------
 step(dt,raw){const o=this.on,F=this.x.fight;if(!o)return;this.bar+=(1-this.bar)*(1-Math.exp(-raw*9));const h=o.kind=='ult'?8.5:10.5;this.lt.style.height=this.lb.style.height=(this.bar*h).toFixed(2)+'vh';
  // เวลาในสนามรบหยุด แต่ตัวในฉากกับเอฟเฟกต์ยังขยับ
  F.t+=dt;for(const j of F.jobs)j.t+=dt;if(F.tS)F.tS+=dt;for(const t of F.tl)if(t.m)t.m.visible=false;for(const f of(o.foes||[])){if(f.a&&!f.gone){f.t=min(f.t,3);f.update(dt)}}
  F.raid?F.raid.tick(dt,this.x.cam):F.fx.tick(dt,this.x.cam);
  const s=o.s;if(!s)return;s.t+=raw;const u=clamp(s.t/s.d);s.up&&s.up(u,s.t,dt);
  let b=s.dark?1:0;if(s.fi)b=max(b,1-s.t/s.fi);if(s.fo)b=max(b,1-(s.d-s.t)/s.fo);o.black=clamp(b);this.cb.style.opacity=o.black.toFixed(3);
  if(s.t>=s.d)this.next()}
 view(raw){const o=this.on;if(!o)return;const X=this.x,c=X.cam,s=o.s;this.t+=raw;if(s)s.cam(clamp(s.t/s.d),s.t);
  const p=c.position.copy(this.p),t=this.t,k=(s&&s.sh!=null?s.sh:.012)*p.distanceTo(this.l)*.35;p.x+=k*sin(t*.9);p.y+=k*.7*sin(t*1.23+1);p.z+=k*sin(t*.77+2);
  if(!(s&&s.free)){const q=.6;p.y=max(p.y,max(terrainH(p.x,p.z),terrainH(p.x+q,p.z),terrainH(p.x-q,p.z),terrainH(p.x,p.z+q),terrainH(p.x,p.z-q),0)+.28)}
  X.fight.camFx(raw);c.lookAt(this.l);c.rotateZ(this.roll+(X.fight.shR||0));
  const por=innerWidth<innerHeight,f=por?min(82,this.fov*1.42):this.fov;if(abs(c.fov-f)>.02){c.fov=f;c.updateProjectionMatrix()}}
 // ช่วยตั้งกล้อง: จากจุด a ไป b มองจาก la ไป lb
 mv(a,b,la,lb,f0,f1,e=sm){return u=>{const k=e(u);this.p.set(lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(a[2],b[2],k));this.l.set(lerp(la[0],lb[0],k),lerp(la[1],lb[1],k),lerp(la[2],lb[2],k));this.fov=lerp(f0,f1??f0,k);this.roll=0}}
 // ---------- คัทซีนปล่อยไม้ตาย ----------
 ult(f){const X=this.x,F=X.fight,d=f.d,U=d.ul,P=X.P;if(this.on||!U)return;const n=f.un=(f.un||0)+1,S=X.S,pr=F.fx.prim,H=d.serpent?11:max(1.2,((f.a.g.updateMatrixWorld(true),f.a.B.head)?f.a.bonePos('head',v1).y-f.pos.y:d.sc*1.6)*(d.quad?1.25:1.16),d.quad?0:d.sc*(d.fists&&d.boss?1.5:1.72)),W=d.serpent?1.6:d.quad?1.25:1;
  if(!d.serpent)f.yaw=atan2(P.pos.x-f.pos.x,P.pos.z-f.pos.z);const yaw=()=>f.yaw,head=o=>{if(d.serpent&&f.hd)return o.copy(f.hd);if(f.a.B.head)return f.a.bonePos('head',o);return f.mid(o).setY(f.pos.y+H*.9)},
   mid=o=>d.serpent&&f.hd?o.copy(f.hd).setY(f.hd.y-1.5):o.set(f.pos.x,f.pos.y+(f.jy||0)+H*.55,f.pos.z),
   pose=p=>{f.mv={p,w:99,a:1,r:1};f.wn=(f.wn||0)+1;f.st='w';f.t=0},gx=H/3;
  const gather=(m,dt)=>{if((this.gt=(this.gt||0)-dt)>0)return;this.gt=.045;const q=mid(V()),a=Math.random()*PI*2,R=H*(.5+Math.random()*.5);pr.embers(v3.set(q.x+cos(a)*R,f.pos.y+.1,q.z+sin(a)*R).clone(),2,d.el,{r:.4*gx,up:[2.2*gx,5*gx],size:[.10*gx**.6,.02],life:[.7,1.5],gap:.05});
    if(Math.random()<.3)pr.streaks(q.clone(),4,d.el,{lo:.2,spd:[4*gx,9*gx],grav:-2,size:[.07*gx**.6,.02],life:[.25,.5]})};
  const eye={d:n>1?0:.95,sp:.5,sh:.02,on:()=>{pose(U.p1||'roar');S.cue&&S.cue('sting');F.shake(.12);if(f.a.u)f.a.u.uEk.value=6},up:(u,t,dt)=>{f.a.u.uEk.value=f.a.uw.uEk.value=2+6*u;gather(0,dt)},
    cam:u=>{head(this.l);const a=yaw()+(U.sd||.5)*(1-u*.4),r=(H*W*lerp(.62,.42,out(u))+.35)*this.pf;this.p.set(this.l.x+sin(a)*r,this.l.y-H*.05-(d.serpent?1:0),this.l.z+cos(a)*r);this.l.y-=H*.01;this.fov=lerp(36,27,out(u));this.roll=lerp(.10,.03,u)}},
   roar={d:n>1?1.5:1.75,sp:.75,sh:.02,on:()=>{pose(U.p2||'roar');this.card(U.n,U.en,d.n);S.cue&&S.cue('ult');S.hit('roar',1);F.shake(.8);const g=v3.set(f.pos.x,d.serpent?.2:f.pos.y+.06,f.pos.z).clone();
      try{F.fx.cast('nova',{from:g,to:g,el:d.el,R:H*.9+1,ground:g.y})}catch(e){}pr.dustRing&&pr.dustRing(g.clone(),H*.8,1);X.post&&!F.sv.soft&&X.post.wave(mid(V()),1.2,.8);pr.debris(g.clone(),16,d.el,{r:H*.3,size:gx**.5})},
    up:(u,t,dt)=>{f.a.u.uEk.value=f.a.uw.uEk.value=5+2*sin(t*40);gather(1,dt);if(t>.35&&!roar.k){roar.k=1;F.shake(.5);X.post&&!F.sv.soft&&X.post.wave(mid(V()),.8,.6)}},
    cam:u=>{mid(this.l);const a=yaw()+(d.serpent?lerp(-.12,.34,out(u)):lerp(-.95,-.22,out(u))),r=H*W*lerp(1.62,1.36,out(u))+.8;this.l.y=(d.serpent?this.l.y-2:f.pos.y+(f.jy||0)+H*(d.boss?lerp(.38,.58,u):lerp(.52,.62,u)));this.p.set(this.l.x+sin(a)*r,(d.serpent?1.2:f.pos.y)+H*lerp(.07,.12,u)+.3,this.l.z+cos(a)*r);this.fov=lerp(56,48,u);this.roll=lerp(-.07,-.02,u)}},
   over={d:n>1?.7:1.05,sp:.6,sh:.01,on:()=>{pose(U.p);this.uc.className='uc bye'},up:(u,t,dt)=>{f.a.u.uEk.value=f.a.uw.uEk.value=6;gather(1,dt)},
    cam:u=>{const m=mid(v1),a=atan2(P.pos.x-m.x,P.pos.z-m.z),r=lerp(5.6,4.7,sm(u)),s=this.pf>1?.75:1.9;this.p.set(P.pos.x+sin(a)*r+cos(a)*s,P.pos.y+lerp(.7,1.05,u),P.pos.z+cos(a)*r-sin(a)*s);this.l.copy(m);this.l.y=lerp(P.pos.y+1.2,m.y,.72);this.fov=lerp(40,33,sm(u));this.roll=.02}};
  roar.k=0;const L=!d.boss?[{...roar,d:1.25}]:n>1?[roar,over]:[eye,roar,over];
  this.t0=1;this.play({kind:'ult',foe:f,foes:[f],shots:L,end:()=>{const C=X.C,m=mid(v1);C.yaw=atan2(m.x-P.pos.x,m.z-P.pos.z);C.pitch=d.sc>3?.10:.20;C.look=9;C.tgt.copy(P.pos).setY(P.pos.y+1.55);C.D=null;F.inv=max(F.inv,.35);f.a.u.uEk.value=f.a.uw.uEk.value=2.4;if(f.hp>0&&F.hp>0){f.begin(U);S.cue&&S.cue('drop')}}})}
}
