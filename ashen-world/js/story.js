// เนื้อเรื่องหลัก 4 บท ฉากเปิดเรื่อง ฉากต่อบท ฉากจบ และเสียงสะท้อนของผู้ถูกสาป
import * as T from './three.module.min.js';
import {terrainH} from './world.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),{sin,cos,max,min,PI}=Math,lerp=(a,b,t)=>a+(b-a)*t,gy=(x,z)=>max(terrainH(x,z),0),wait=t=>new Promise(r=>setTimeout(r,t));
export const CH=[null,
 {n:'ลมหายใจสุดท้าย',d:'สั่นระฆังลมให้ครบห้าศาล ลมจะกลับมาทีละทิศ'},
 {n:'นาคาผู้กลืนเถ้า',d:'ตีฆ้องกลางทะเลสาบ แล้วปลดปล่อยพญานาคาจากเถ้า'},
 {n:'ห้าคำสาบาน',d:'ล้มผู้พิทักษ์ที่กลายเป็นปีศาจ ผนึกปราการจึงจะแตก'},
 {n:'วันสิ้นเถ้า',d:'ขึ้นเหนือไปมหาปราการจม จบสิ่งที่ราชันเงาเริ่มไว้'},
 {n:'แผ่นดินหายใจอีกครั้ง',d:'เรื่องหลักจบแล้ว ยังมีเสียงสะท้อนอีกหลายดวงรอคนมาฟัง'}];
export const chapter=sv=>sv.end||sv.bk.includes('colossus')?5:sv.s.length<5?1:!sv.fin?2:sv.bk.filter(k=>k!='colossus').length<5?3:4;
// คำพูดสุดท้ายของผู้ถูกสาป (ขึ้นหลังล้มบอส)
export const LAST={golem:['ผู้พิทักษ์ตะไคร่',['ข้าเคยเป็นร่มไม้ให้คนเดินทาง… จำไม่ได้แล้วว่าใบไม้สีอะไร','ขอบใจที่ปลุก บอกป่าด้วยว่าข้าหลับสนิทแล้ว']],
 wolf:['หมาป่าเพลิงถ้ำ',['ลูกของเราหนาว… เราจึงกินไฟเข้าไป','หิมะตกแล้วใช่ไหม ดีจริง ไม่ได้รู้สึกเย็นมานานแล้ว']],
 horn:['อัศวินเขาเพลิง',['ข้าสาบานว่าจะเฝ้าระฆัง แต่พระองค์สั่งให้ข้าทำมันเงียบ','คำสาบานมีไว้ให้คน ไม่ใช่ให้บัลลังก์ ข้ารู้ช้าไปร้อยปี']],
 king:['ราชันเงา',['ข้าเพียงอยากให้นางอยู่ต่ออีกสักวัน… ขอวันเดียว','แล้ววันนั้นก็ยาวร้อยปี เจ้าจงดับเตาแทนข้าที']],
 nakha:['พญานาคา',['น้ำ… ใสอีกครั้งแล้ว','ขึ้นหลังเรามาเถิดผู้ไม่ไหม้ไฟ เราจะพาไปดูแผ่นดินที่เจ้าช่วยไว้']],
 colossus:['มหายักษ์เถ้าถ่าน',['ลม… ที่ข้ากลืนไว้… คืนให้เจ้า']]};
export const WIND=['ลมทิศตะวันออกกลับมาแล้ว กลิ่นข้าวใหม่ลอยมาจากทุ่งที่ไม่มีใครปลูกมาร้อยปี','ลมทะเลกลับมาแล้ว ได้ยินเสียงเรือของคนที่ไม่เคยกลับถึงฝั่ง','ลมป่าบัวกลับมาแล้ว มีเสียงสวดเบา ๆ อยู่ใต้น้ำ','ลมผาแดงกลับมาแล้ว เสียงเด็กหัวเราะไล่ตามว่าวอยู่ไกล ๆ','ลมเหนือเมฆกลับมาแล้ว ฟ้าเปิดออกเพียงครู่เดียว แต่ก็พอให้เห็นดาว'];
const END=[['แผ่นดินที่กลั้นหายใจมาร้อยปี',0],['ก็หายใจออกเสียที',0]];
export class Story{
 constructor(x){this.x=x;this.c=x.cine;this.t=0}
 // ย้ายฉากใต้จอดำ แล้วรอพื้นกับต้นไม้ของที่ใหม่ขึ้น
 go(x,z,t,o={}){return async()=>{const X=this.x,F=X.fight;this.clear();this.c.storm=o.storm??null;this.c.calm=o.calm??0;for(const f of[...F.foes])F.drop(f);for(const q of F.camps){q.on=0;q.l=[]}F.boss&&F.endBoss();X.time(t);X.tp(x,gy(x,z)+(o.up||.2),z,o.yaw||0);X.score(o.m??1);
   if(o.boss){const[k,bx,bz,a,p]=o.boss;const f=await F.spawn(k,bx,bz,a||0);if(f&&f.a){f.home.set(bx,f.pos.y,bz);f.sleep=0;f.awake=0;if(f.d.serpent){f.rise=.6;f.a.g.visible=f.body.visible=true;f.goto=f.ga=a||0}f.pose=p2=>{f.mv={p:p2,w:99,a:1,r:1};f.wn=(f.wn||0)+1;f.st='w';f.t=0};f.pose(p||'stare');this.c.on&&(this.c.on.foes=[f]);this.f=f;for(let i=0;i<30&&f.a.g.children.length&&!f.a.root.children.some(m=>m.isMesh&&m.layers.mask);i++)await wait(120)}}
   await wait(o.w||650)}}
 clear(){const F=this.x.fight;if(this.f){const f=this.f;this.f=null;this.c.on&&(this.c.on.foes=[]);F.drop(f)}}
 busy(){return !!this.c.on}
 // ห่อฉาก: จำที่เดิมไว้ เล่นจบแล้วพากลับ
 run(shots,done,o={}){const X=this.x,P=X.P,b=[P.pos.x,P.pos.y,P.pos.z,X.C.yaw],t0=X.time();if(!o.stay)X.tp0=b;
  return this.c.play({kind:'story',shots,end:()=>{this.clear();X.score(null);X.time(o.time??t0);X.tp(b[0],b[1],b[2],b[3]);done&&done();X.save()}})}
 card(ch,d=3.6){return{d,fi:.5,fo:.7,full:1,cam:u=>{},on:()=>{const e=this.c.cl;e.innerHTML='<div class="chc"><small>บทที่ '+ch+'</small><strong></strong><span></span></div>';e.querySelector('strong').textContent=CH[ch].n;e.querySelector('span').textContent=CH[ch].d;e.className='cl on';this.x.S.cue('page')},up:u=>{if(u>.98)this.c.cl.className='cl'}}}
 logo(d=5.8){let L=null;return{d,fo:.9,full:1,pre:async()=>{this.clear();this.x.score(null);const e=this.c.cl;e.innerHTML='<div class="lgc"></div>';const b=e.firstChild;try{if(!window.__logo)throw 0;const v=document.createElement('canvas');L=await window.__logo(v);b.append(v);b.className='lgc gl';L.draw(0)}catch(x){L=null;const i=new Image();i.alt='THE ASHEN WORLD: ECHOES OF RUIN';i.src='ti/logo.webp';b.append(i);await Promise.race([i.decode().catch(()=>0),wait(2500)])}},cam:u=>{},on:()=>{this.c.cl.className='cl on';setTimeout(()=>this.x.S.cue('logo'),L?700:0)},up:(u,t)=>{L&&L.draw(t);if(u>.985){this.c.cl.className='cl';L&&L.end();L=null}},off:()=>{L&&L.end();L=null}}}
 // ---------- ฉากเปิดเรื่อง ----------
 intro(done){const c=this.c,X=this.x,F=X.fight,A=F.arena,g=(x,z,h)=>[x,gy(x,z)+h,z],s0=X.SHR[0],K=A.king,C=A.colossus,G=A.golem,W=A.wolf,H=A.horn,N=A.nakha,S=X.S,pr=F.fx.prim,lk=o=>o,
   head=()=>this.f?this.f.a.B.head?this.f.a.bonePos('head',V()):this.f.mid(V()):V(),
   face=(dy,r0,r1,a0,a1,f0,f1,oy=0)=>u=>{const f=this.f;if(!f)return;const h=f.hd?f.hd:head(),k=u*u*(3-2*u),a=f.yaw+lerp(a0,a1,k),r=lerp(r0,r1,k)*c.pf;c.p.set(h.x+sin(a)*r,h.y+dy,h.z+cos(a)*r);c.l.copy(h);c.l.y+=oy;c.fov=lerp(f0,f1,k);c.roll=0},
   roar=(p='roar')=>()=>{const f=this.f;if(!f)return;f.pose(p);S.hit('roar',1);S.cue('ult');F.shake(.6)},hot=()=>{const f=this.f;if(f)f.a.u.uEk.value=f.a.uw.uEk.value=5};
  const hz=[-66,740],L=[
   {d:3.4,fi:.9,fo:.6,tx:'ก่อนที่เถ้าจะตกลงมา',pre:this.go(0,488,7.6,{storm:0,m:0,calm:1}),cam:c.mv(g(0,560,60),g(0,560,60),g(0,470,60),g(0,470,60),50),dark:1,on:()=>{}},
   {d:5.6,fi:1.1,fo:.4,tx:'แผ่นดินนี้เคยมีลมหายใจ',cam:c.mv(g(34,540,26),g(8,505,6),g(0,455,4),g(0,455,4),46,42)},
   {d:6.2,fi:.7,fo:.5,tx:'ศาลลมห้าแห่งเป่าลมให้ผู้คน ระฆังดังเมื่อไร ฝนก็มาเมื่อนั้น',pre:this.go(s0.x+6,s0.z+8,8.4,{storm:0,m:0,calm:1}),on:()=>{S.gong(-7,.4);setTimeout(()=>S.gong(0,.2),260);X.ring&&X.ring(0)},cam:c.mv([s0.x+17,s0.y+7,s0.z+15],[s0.x+9,s0.y+2.2,s0.z+14],[s0.x,s0.y+3.4,s0.z],[s0.x,s0.y+3,s0.z],48,42)},
   {d:5.4,fi:.6,tx:'แต่ราชาองค์หนึ่งกลัวความตาย มากกว่ากลัวบาป',pre:this.go(K.x+16,K.z+14,17.4,{m:1,boss:['king',K.x,K.z,.55,'stare']}),cam:face(-.05,2.7,1.15,.75,.28,34,30)},
   {d:5.4,fo:.35,tx:'พระองค์ขังลมทั้งห้าไว้ในเตาใต้ปราการ เพื่อสั่งให้เวลาหยุดเดิน',on:()=>{const f=this.f;if(f){f.pose('cast');S.hit('roar',.5);F.shake(.4);const p=f.pos.clone();p.y=f.gy();try{F.fx.cast('vortex',{from:p,to:p,el:'void',R:5,ground:p.y})}catch(e){}}},up:hot,cam:face(-1.7,4.2,6.6,-.55,.25,50,54,-.5)},
   {d:4.6,fi:.7,tx:'เวลาไม่หยุด มีแต่ไฟที่ไม่ยอมดับ',pre:this.go(C.x,C.z+30,18.4,{m:1,boss:['colossus',C.x,C.z-6,0,'stare']}),cam:c.mv(g(C.x+34,C.z+30,17),g(C.x+15,C.z+27,2.2),g(C.x,C.z-10,9),g(C.x,C.z-6,8.5),52,46)},
   {d:4.4,fo:.3,tx:'และสิ่งที่หลับอยู่ใต้เตา ก็ลืมตาขึ้น',on:()=>{roar('roar')();X.score(2)},up:hot,cam:face(-2.2,9.5,6.4,.55,.18,44,36)},
   {d:3.3,fi:.35,fo:.2,tx:'ผู้พิทักษ์ป่า กลายเป็นหินที่ไร้ใจ',pre:this.go(G.x+14,G.z+12,18.4,{m:2,boss:['golem',G.x,G.z,.6,'stare'],w:420}),on:roar('roar'),up:hot,cam:face(-1.2,6.6,4.2,.6,.1,44,38)},
   {d:3.3,fi:.35,fo:.2,tx:'แม่หมาป่าบนยอดเขา กลายเป็นไฟ',pre:this.go(W.x+12,W.z+12,18.6,{m:2,boss:['wolf',W.x,W.z,.5,'howl'],w:420}),on:roar('howl'),up:hot,cam:face(-.5,6.4,4.0,1.0,.35,46,40)},
   {d:3.5,fi:.35,fo:.2,tx:'อัศวินที่สาบานจะเฝ้าระฆัง กลับทำให้มันเงียบลงเอง',pre:this.go(H.x+12,H.z+12,18.4,{m:2,boss:['horn',H.x,H.z,.4,'stare'],w:420}),up:hot,cam:face(-.35,4.4,1.75,-.8,-.22,40,32)},
   {d:4.6,fi:.5,fo:.4,tx:'แม้พญานาคาผู้ดูแลสายน้ำ ก็กลืนเถ้าจนจำใครไม่ได้',pre:this.go(N.x+4,N.z+16,18.9,{m:2,boss:['nakha',N.x,N.z,0,'rise'],w:500}),on:()=>{S.hit('roar',1);S.cue('ult');F.shake(.5)},up:hot,cam:u=>{const f=this.f,h=f&&f.hd;if(!h){c.p.set(N.x+10,6,N.z+20);c.l.set(N.x,9,N.z-20);c.fov=50;return}const a=f.yaw+lerp(.5,.12,u),r=lerp(19,13,u);c.p.set(h.x+sin(a)*r,lerp(4.4,5.4,u),h.z+cos(a)*r);c.l.set(h.x,max(h.y-1.2,6),h.z);c.fov=lerp(54,46,u)}},
   {d:4.8,fi:.7,fo:.4,tx:'ร้อยปีผ่านไป เหลือคนอยู่เพียงหยิบมือ',pre:this.go(100,484,18.3,{m:1}),cam:c.mv(g(92,484,7.5),g(116,484,2.4),g(170,484,6),g(170,484,5),50,44)},
   {d:4.8,fi:.7,fo:.6,tx:'กับเสียงสะท้อนของคนที่จากไป',pre:this.go(-660,-200,7.0,{m:1}),cam:c.mv(g(-640,-190,9),g(-655,-204,3.4),g(-700,-200,9),g(-700,-200,10),48,44)},
   {d:5.2,fi:1.1,hero:1,tx:'แล้วคืนหนึ่ง คนที่เถ้าเผาไม่ไหม้ก็ตื่นขึ้น',pre:this.go(hz[0],hz[1],17.6,{m:1,yaw:.79}),on:()=>{S.gong(-14,.3)},up:(u,t,dt)=>{const h=F.h;if(h)h.uw.uEk.value=1+3*u;if((this.e=(this.e||0)-dt)<0){this.e=.12;pr.embers(X.P.pos.clone(),2,F.H.el,{r:1.1,up:[.6,2.2],gap:.3})}},cam:u=>{const P=X.P,k=u*u*(3-2*u),h=F.h?F.h.bonePos('head',V()):P.pos.clone().setY(P.pos.y+1.6),a=P.yaw+lerp(1.5,.35,k),r=lerp(2.6,1.05,k)*c.pf;c.p.set(h.x+sin(a)*r,lerp(P.pos.y+.7,h.y-.02,k),h.z+cos(a)*r);c.l.set(h.x,lerp(P.pos.y+.95,h.y-.03,k),h.z);c.fov=lerp(40,34,k);c.roll=0}},
   {d:6.2,fo:1.1,hero:1,tx:'ปลุกลมทั้งห้า ปลดปล่อยผู้ถูกสาป แล้วจบรัชกาลของเถ้า',on:()=>{X.score(2)},up:(u,t,dt)=>{if((this.e=(this.e||0)-dt)<0){this.e=.12;pr.embers(X.P.pos.clone(),2,F.H.el,{r:1.4,up:[.6,2.2],gap:.3})}},cam:u=>{const P=X.P,k=u*(2-u),a=P.yaw+PI+lerp(-.32,-.08,k),r=lerp(3.0,8.5,k);c.p.set(P.pos.x+sin(a)*r,P.pos.y+lerp(1.0,2.6,k),P.pos.z+cos(a)*r);c.l.set(P.pos.x+sin(P.yaw)*20,P.pos.y+lerp(-1.4,-.2,k),P.pos.z+cos(P.yaw)*20);c.fov=lerp(48,56,k);c.roll=0}},
   this.logo(),this.card(1)];
  return this.run(X.lite?L.filter((q,i)=>i<7||i>9):L,done)}
 // ---------- ฉากต่อบท ----------
 bridge(ch,done){const c=this.c,X=this.x,F=X.fight,A=F.arena,g=(x,z,h)=>[x,gy(x,z)+h,z],S=X.S,N=A.nakha,K=A.king,C=A.colossus,L=[];
  if(ch==2)L.push({d:5,fi:.8,tx:'ลมครบทั้งห้าทิศแล้ว',pre:this.go(N.x+4,N.z+18,18.6,{m:1}),cam:c.mv([N.x+60,34,N.z+120],[N.x+22,11,N.z+52],[N.x,6,N.z],[N.x,7,N.z],50,42)},{d:4.8,fo:.7,tx:'แต่ใต้ทะเลสาบ ยังมีบางอย่างร้องไห้อยู่',on:()=>{S.gong(-14,.5);F.shake(.3)},cam:c.mv([N.x+9,7.5,N.z+15],[N.x+7,6.2,N.z+11],[N.x,6,N.z-3],[N.x,6.4,N.z-3],46,38)});
  if(ch==3)L.push({d:5,fi:.8,tx:'พญานาคากลับสู่สายน้ำ ปีศาจที่เหลือเริ่มรู้ตัว',pre:this.go(K.x+16,K.z+20,18.2,{m:2,boss:F.sv.bk.includes('king')?null:['king',K.x,K.z,.5,'stare']}),cam:c.mv(g(K.x+30,K.z+40,14),g(K.x+9,K.z+15,2),g(K.x,K.z,5),g(K.x,K.z,3),50,42)},{d:4.6,fo:.7,tx:'คำสาบานเก่าผูกผนึกปราการไว้ ต้องปลดให้ครบทุกดวง',cam:c.mv(g(K.x-7,K.z+9,1.2),g(K.x-4,K.z+6,1.5),g(K.x,K.z,2.6),g(K.x,K.z,2.4),44,36)});
  if(ch==4)L.push({d:4.8,fi:.8,tx:'ผนึกสุดท้ายแตกออก ทั้งแผ่นดินสะเทือน',pre:this.go(C.x,C.z+30,18.6,{m:2,boss:['colossus',C.x,C.z-6,0,'stare']}),on:()=>{F.shake(.8);S.hit('big',1)},cam:c.mv(g(C.x-50,C.z+70,26),g(C.x-24,C.z+50,6),g(C.x,C.z-10,14),g(C.x,C.z-6,10),52,46)},{d:4.4,fo:.6,tx:'ผู้ที่กลืนลมทั้งโลกไว้ รอเราอยู่ทางเหนือ',on:()=>{if(this.f)this.f.pose('roar');S.hit('roar',1);S.cue('ult');F.shake(.9)},up:()=>{const f=this.f;if(f)f.a.u.uEk.value=f.a.uw.uEk.value=5},cam:u=>{const f=this.f,h=f?f.a.bonePos('head',V()):V(C.x,16,C.z);c.p.set(h.x+4,h.y-6,h.z+lerp(17,12,u));c.l.set(h.x,h.y-1.5,h.z);c.fov=lerp(50,42,u);c.roll=.03}});
  L.push(this.card(ch));return this.run(L,done)}
 ending(done){const c=this.c,X=this.x,F=X.fight,g=(x,z,h)=>[x,gy(x,z)+h,z],S=X.S,o={storm:0,m:0,calm:1},C=F.arena.colossus;const L=[
   {d:5,fi:1,hero:1,tx:'เตาใต้ปราการดับลงแล้ว',pre:this.go(C.x,C.z+14,6.2,{storm:.1,m:0,yaw:0,calm:.35}),cam:u=>{const P=X.P,a=P.yaw+lerp(.5,.2,u),r=lerp(3.4,2.2,u)*c.pf;c.p.set(P.pos.x+sin(a)*r,P.pos.y+1.35,P.pos.z+cos(a)*r);c.l.set(P.pos.x,P.pos.y+1.55,P.pos.z);c.fov=40}},
   {d:5.2,fi:.7,fo:.5,tx:'แผ่นดินที่กลั้นหายใจมาร้อยปี',pre:this.go(0,488,6.6,o),on:()=>S.gong(0,.3),cam:c.mv(g(8,505,5),g(34,548,30),g(0,455,4),g(0,455,6),44,50)},
   {d:5.2,fi:.7,fo:.5,tx:'ก็หายใจออกเสียที',pre:this.go(-20,835,16.8,o),cam:c.mv(g(-70,846,5),g(10,848,16),[-50,gy(-50,790)+12,790],[-50,gy(-50,790)+14,790],46,50)},
   {d:5.6,fi:.7,fo:.8,tx:'เสียงสะท้อนยังอยู่ แต่ไม่ได้ร้องไห้อีกแล้ว',pre:this.go(4,-20,17.8,o),cam:c.mv([18,7,18],[70,30,110],[0,8,-40],[0,10,-40],46,52)},this.logo(6.4),this.card(5,4.5)];return this.run(L,done,{time:7})}
 // เรียกทุกครึ่งวินาที: ถึงบทใหม่เมื่อว่างแล้วค่อยเล่นฉาก
 check(dt,free){if((this.t-=dt)>0||!free)return;this.t=.5;const X=this.x,sv=X.sv(),ch=chapter(sv);if(!sv.chp){sv.chp=ch;this.intro(()=>{X.save();ch>1&&X.banner('บทที่ '+ch+' '+CH[ch].n,CH[ch].d,6000);X.obj()});return}if(sv.chp<ch){sv.chp=ch;X.save();ch==5?this.ending(()=>X.obj()):this.bridge(ch,()=>X.obj())}}
}
