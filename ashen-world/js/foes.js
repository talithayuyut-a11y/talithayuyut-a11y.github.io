// ศัตรูและบอส: ท่า การออกอาวุธ รูปแบบโจมตี
const n=1; // พิกัดมือแบบเทียบไหล่
const A0={armL:[-.15,0,-.28],armR:[-.15,0,.28],foreL:[-.45,0,0],foreR:[-.45,0,0]};
const LG={legL:[-.6,0,0],shinL:[.7,0,0],legR:[.45,0,0],shinR:[.45,0,0]},LR={legR:[-.6,0,0],shinR:[.7,0,0],legL:[.45,0,0],shinL:[.45,0,0]},SQ={legL:[-.7,0,-.2],shinL:[1.1,0,0],legR:[-.7,0,.2],shinR:[1.1,0,0]};
// ph: w ง้าง, a ฟาด, r คืนท่า
export const PZ={
 idle:(f,t)=>[{...A0,body:[.10+Math.sin(t*1.4)*.03,0,0],head:[-.05,Math.sin(t*.6)*.2,0]},f.d.carry||{}],
 slam:(ph)=>ph=='w'?[{body:[-.42,0,0],legL:[-.35,0,0],shinL:[.5,0,0]},{n,r:[.15,.72,.05],w:[0,.45,-.95],e:[0,-1,0],l:-.16,rate:7}]:[{...SQ,body:[.75,0,0]},{n,r:[.18,-.38,.80],w:[0,-.35,1],e:[0,-1,0],l:-.16,rate:ph=='a'?30:5}],
 fists:(ph)=>ph=='w'?[{body:[-.45,0,0],legL:[-.3,0,0],shinL:[.5,0,0]},{n,r:[.10,.86,.05],l:[-.10,.86,.05],rate:6}]:[{...SQ,body:[.85,0,0]},{n,r:[.25,-.55,.78],l:[-.25,-.55,.78],rate:ph=='a'?30:5}],
 sweepR:(ph)=>ph=='w'?[{...LG,body:[-.05,-.85,0]},{n,r:[-.72,.10,-.35],w:[-.85,.2,-.5],e:[1,0,0],rate:8}]:[{...LR,body:[.25,.85,0]},{n,r:[.50,-.15,.70],w:[.85,-.1,.5],e:[1,0,0],rate:ph=='a'?26:5}],
 sweepL:(ph)=>ph=='w'?[{...LR,body:[0,.85,0]},{n,r:[.65,.12,.45],w:[.95,.2,-.2],e:[-1,0,0],rate:9}]:[{...LG,body:[.2,-.85,0]},{n,r:[-.70,.05,.45],w:[-.95,0,.3],e:[-1,0,0],rate:ph=='a'?26:5}],
 thrust:(ph)=>ph=='w'?[{...LG,body:[.05,-.7,0]},{n,r:[-.25,-.05,-.5],w:[.05,.05,1],rate:8}]:[{...LR,body:[.35,.3,0]},{n,r:[.12,.02,.95],w:[0,0,1],rate:ph=='a'?30:5}],
 charge:(ph)=>[{...A0,body:[ph=='w'?.35:.6,0,0],head:[.3,0,0]},{n,r:[-.35,-.35,-.35],w:[-.3,-.1,-.95],rate:9}],
 stomp:(ph)=>ph=='w'?[{body:[-.15,0,-.12],legR:[-1.25,0,.1],shinR:[1.25,0,0],armL:[-.3,0,-.9],armR:[-.3,0,.9]},{rate:7}]:[{...SQ,body:[.4,0,0],armL:[.2,0,-.5],armR:[.2,0,.5]},{rate:ph=='a'?26:6}],
 roar:(ph)=>[{body:[-.30,0,0],head:[-.35,0,0],armL:[.25,0,-1.0],armR:[.25,0,1.0],foreL:[-.9,0,0],foreR:[-.9,0,0],legL:[-.2,0,-.15],shinL:[.3,0,0],legR:[-.2,0,.15],shinR:[.3,0,0]},{rate:7}],
 cast:(ph)=>ph=='w'?[{body:[-.2,0,0],head:[-.2,0,0]},{n,r:[-.35,.72,.30],l:[.35,.72,.30],w:[0,1,.2],rate:7}]:[{body:[.28,0,0]},{n,r:[-.15,.05,.9],l:[.15,.05,.9],w:[0,.2,1],rate:20}],
 plant:(ph)=>ph=='w'?[{body:[-.3,0,0]},{n,r:[.2,.8,.2],w:[0,-1,.15],l:.2,rate:7}]:[{...SQ,body:[.55,0,0]},{n,r:[.22,-.35,.6],w:[0,-1,.1],l:.2,rate:ph=='a'?28:6}],
 spin:(ph)=>[{...SQ,body:[.15,0,0]},{n,r:[-.9,-.05,.25],w:[-1,-.05,.1],e:[0,0,1],rate:12}],
 stare:()=>[{body:[.20,0,0],head:[-.30,0,0],armL:[.1,0,-.35],armR:[.1,0,.35],foreL:[-.5,0,0],foreR:[-.5,0,0]},{rate:5}],
 hit:()=>[{body:[-.28,.2,0],head:[-.3,0,0],armL:[-.3,0,-.6],armR:[-.3,0,.6]},{rate:22}],
 fall:()=>[{body:[1.0,0,.1],head:[.4,0,0],legL:[-1.3,0,0],shinL:[2.1,0,0],legR:[-1.1,0,0],shinR:[2.1,0,0],armL:[-.6,0,-.2],armR:[-.6,0,.2]},{rate:4}]};
// ท่าหมาป่า
export const QZ={
 idle:(t)=>({chest:[Math.sin(t*1.6)*.02,0,0],neck:[.12+Math.sin(t*.8)*.06,Math.sin(t*.5)*.25,0],tail0:[.2,Math.sin(t*2)*.25,0],jaw:[.12,0,0]}),
 run:(a,k)=>{const o={},s=Math.sin;for(const[q,p,w]of[['f','l',0],['f','r',.6],['h','l',3.1],['h','r',3.7]]){const x=s(a+w),c=Math.cos(a+w);o[q+'0_'+p]=[-x*.75*k,0,0];o[q+'1_'+p]=[(q=='f'?-1:1)*Math.max(0,c)*1.0*k,0,0];o[q+'2_'+p]=[(q=='f'?1:-1)*Math.max(0,c)*.7*k,0,0];o[q+'3_'+p]=[Math.max(0,c)*.6*k,0,0]}o.chest=[s(a+.4)*.16*k,0,0];o.hips=[-s(a+.4)*.20*k,0,0];o.neck=[.05-s(a+.4)*.12*k,0,0];o.tail0=[-.35*k,s(a*.5)*.2,0];o.jaw=[.2,0,0];return o},
 crouch:()=>({chest:[.32,0,0],f0_l:[-.55,0,0],f0_r:[-.55,0,0],f1_l:[-.75,0,0],f1_r:[-.75,0,0],h0_l:[-.4,0,0],h0_r:[-.4,0,0],h1_l:[.5,0,0],h1_r:[.5,0,0],neck:[-.45,0,0],jaw:[.3,0,0],tail0:[-.4,0,0]}),
 leap:()=>({chest:[-.32,0,0],hips:[.25,0,0],f0_l:[-1.1,0,0],f0_r:[-1.0,0,0],f1_l:[.3,0,0],f1_r:[.3,0,0],h0_l:[.95,0,0],h0_r:[1.05,0,0],h1_l:[.2,0,0],h1_r:[.2,0,0],neck:[.1,0,0],jaw:[.7,0,0],tail0:[-.5,0,0]}),
 bite:()=>({chest:[.1,0,0],neck:[.35,0,.15],head:[.2,0,.3],jaw:[-.05,0,0],f0_l:[-.4,0,0]}),
 breath:()=>({chest:[-.12,0,0],f0_l:[-.25,0,0],f0_r:[-.25,0,0],neck:[-.1,0,0],head:[.05,0,0],jaw:[.75,0,0]}),
 howl:()=>({chest:[-.25,0,0],neck:[-.85,0,0],head:[-.5,0,0],jaw:[.55,0,0],tail0:[-.6,0,0]}),
 fall:()=>({chest:[.15,0,.5],hips:[0,0,.5],neck:[.6,.3,0],f0_l:[-1.2,0,0],f0_r:[-.8,0,0],h0_l:[-.9,0,0],h0_r:[.8,0,0],jaw:[.4,0,0]})};
// m: ชื่อท่า w ง้าง(วิ) a ฟาด r พัก rg ระยะใช้ do(c,f): วางวงเตือน
const rnd=(a,b)=>a+Math.random()*(b-a);
export const FOE={
 guard:{n:'ทหารผีเฝ้าวัด',asset:'guard',mo:{set:'soldier',idle:'idleS',alt:'look'},el:'fire',sc:1.06,hp:70,dmg:13,spd:4.2,r:.55,soul:22,carry:{n,r:[-.18,-.62,.42],w:[-.12,.35,.9],e:[1,0,0]},mv:[
   {p:'sweepR',w:.55,a:.25,r:.75,rg:3.2,do:(c,f)=>c.cone(f,3.4,1.0,.55,1)},{p:'slam',w:.72,a:.22,r:.9,rg:3.4,do:(c,f)=>c.circ(f,2.2,1.9,.72,1.3)},{p:'thrust',w:.62,a:.25,r:.8,rg:5.2,dash:9,do:(c,f)=>c.line(f,5.6,1.3,.62,1.1)}]},
 pup:{n:'ลูกหมาป่าเถ้า',asset:'wolf',el:'fire',sc:.92,hp:42,dmg:10,spd:7.6,r:.6,soul:15,quad:1,mv:[{p:'leap',w:.55,a:.35,r:.8,rg:7,dash:16,do:(c,f)=>c.line(f,6,1.3,.55,1)},{p:'bite',w:.38,a:.2,r:.6,rg:2.6,do:(c,f)=>c.cone(f,2.8,.8,.38,.8)}]},
 mossling:{n:'ศิลาตะไคร่',asset:'golem',mo:{set:'heavy',idle:'idleS',alt:0},fists:1,el:'moss',sc:1.35,hp:120,dmg:16,spd:2.6,r:.95,soul:34,mv:[{p:'fists',w:.95,a:.25,r:1.1,rg:3.6,do:(c,f)=>c.circ(f,2.4,2.6,.95,1.2)},{p:'sweepR',w:.75,a:.25,r:.9,rg:3.4,do:(c,f)=>c.cone(f,3.6,1.1,.75,1)}]},
 // ปีศาจสามตนจากชุดปั้น
 brute:{n:'ยักษ์ถ่านเพลิง',en:'EMBER BRUTE',asset:'brute',demon:1,mo:{set:'heavy',idle:'idleS',alt:0},fists:1,el:'magma',sc:1.25,hp:230,dmg:21,spd:3.7,r:1.05,soul:70,mv:[
   {p:'fists',w:.95,a:.25,r:1.0,rg:4,do:(c,f)=>c.circ(f,2.6,3,.95,1.25,{fx:'quake'})},{p:'sweepR',w:.72,a:.25,r:.35,rg:3.8,then:2,do:(c,f)=>c.cone(f,4.2,1.1,.72,1)},{p:'sweepL',w:.55,a:.25,r:.9,rg:4,do:(c,f)=>c.cone(f,4.2,1.1,.55,1)},{p:'charge',w:.85,a:.6,r:1.1,rg:16,min:6,cd:7,dash:17,do:(c,f)=>c.line(f,11,2.2,.85,1.2)}]},
 ogre:{n:'ยักษ์หนองเน่า',en:'ROT OGRE',asset:'ogre',demon:1,mo:{set:'dead',idle:'idleS',alt:0},fists:1,el:'moss',sc:1.35,hp:300,dmg:23,spd:2.7,r:1.25,soul:85,mv:[
   {p:'fists',w:1.1,a:.28,r:1.2,rg:4.4,do:(c,f)=>{c.circ(f,2.8,3.2,1.1,1.25,{fx:'quake'});c.ring(f,9,1.15,.6,{off:2.8})}},{p:'sweepL',w:.85,a:.28,r:1.0,rg:4.2,do:(c,f)=>c.cone(f,4.6,1.2,.85,1)},{p:'cast',w:.9,a:.9,r:.9,rg:18,min:5,cd:8,do:(c,f)=>{for(let i=0;i<3;i++)c.later(i*.3,()=>c.at(c.pp(i?2.2:0),2.2,1.0,.8,{fx:'roots'}))}}]},
 fiend:{n:'ปอบเงาม่วง',en:'PALE FIEND',asset:'fiend',demon:1,mo:{set:'beast',idle:'ready',alt:0},fists:1,el:'void',sc:1.12,hp:105,dmg:14,spd:6.4,r:.65,soul:45,mv:[
   {p:'sweepR',w:.45,a:.2,r:.15,rg:3,then:1,do:(c,f)=>c.cone(f,3.3,1,.45,.9)},{p:'sweepL',w:.36,a:.2,r:.7,rg:3.2,do:(c,f)=>c.cone(f,3.3,1,.36,.9)},{p:'thrust',w:.6,a:.32,r:.8,rg:9,min:3.5,dash:17,do:(c,f)=>c.line(f,7,1.5,.6,1.15)}]},
 golem:{n:'ผู้พิทักษ์ตะไคร่',en:'MOSS GOLEM',asset:'golem',mo:{set:'heavy',idle:'idleS',alt:0},fists:1,el:'moss',sc:3.1,hp:900,dmg:22,spd:3.4,r:2.1,soul:420,boss:1,at:'moss',mv:[
   {p:'fists',w:1.05,a:.25,r:1.0,rg:9,do:(c,f)=>{c.circ(f,5,5,1.05,1.1,{fx:'quake'});if(f.ph2)c.ring(f,18,1.1,.8)}},{p:'sweepR',w:.75,a:.25,r:.7,rg:8,do:(c,f)=>c.cone(f,8,1.15,.75,1)},{p:'sweepL',w:.65,a:.25,r:.7,rg:8,do:(c,f)=>c.cone(f,8,1.15,.65,1)},
   {p:'fists',w:1.0,a:.5,r:1.1,rg:30,min:9,leap:1,do:(c,f)=>c.at(c.pp(),6,1.45,1.3,{fx:'quake',ring:16,jumpTo:f})},{p:'plant',w:.9,a:.3,r:1.2,rg:30,cd:7,do:(c,f)=>{for(let i=0;i<6;i++)c.later(i*.32,()=>c.at(c.pp(),2.4,.85,.8,{fx:'roots'}))}},{p:'roar',w:1.1,a:1.8,r:.8,rg:40,cd:16,ph:2,name:'วงแหวนมรกต',do:(c,f)=>{for(let i=0;i<3;i++)c.ring(f,26,1.1+i*.75,1)}}]},
 wolf:{n:'หมาป่าเพลิงถ้ำ',en:'CAVE FIRE WOLF',asset:'wolf',el:'fire',sc:2.7,hp:820,dmg:20,spd:9.5,r:1.7,soul:460,boss:1,quad:1,at:'snow',mv:[
   {p:'leap',w:.75,a:.45,r:.7,rg:18,dash:26,do:(c,f)=>c.line(f,16,3.2,.75,1.15)},{p:'bite',w:.5,a:.22,r:.6,rg:5.5,do:(c,f)=>c.cone(f,6.2,.85,.5,1)},{p:'breath',w:.85,a:1.5,r:.7,rg:13,cd:6,do:(c,f)=>{c.cone(f,13,.55,.85,.9,{fx:'breath'});for(let i=1;i<5;i++)c.cone(f,13,.55,.85+i*.3,.45,{quiet:1})}},
   {p:'howl',w:.9,a:.6,r:.6,rg:40,cd:18,name:'หอนเรียกฝูง',do:(c,f)=>c.later(.9,()=>c.summon('pup',2,f))},{p:'howl',w:.8,a:1.6,r:.8,rg:40,cd:12,ph:2,name:'ฝนลูกไฟ',do:(c,f)=>{for(let i=0;i<8;i++)c.later(i*.2,()=>c.at(c.pp(i%2?4.5:0),2.8,1.1,1,{fx:'meteor'}))}}]},
 horn:{n:'อัศวินเขาเพลิง',en:'HORNED EMBER KNIGHT',asset:'horn',mo:{set:'knight',idle:'idleS',alt:0},el:'fire',sc:1.95,hp:1150,dmg:24,spd:5,r:1.25,soul:560,boss:1,at:'lava',carry:{n,r:[-.22,-.60,.40],w:[-.15,.5,.85],e:[1,0,0]},mv:[
   {p:'sweepR',w:.7,a:.22,r:.25,rg:5.4,then:2,do:(c,f)=>c.cone(f,6,1.15,.7,1)},{p:'slam',w:.95,a:.25,r:1.0,rg:14,do:(c,f)=>{c.circ(f,3.6,3.2,.95,1.2);c.line(f,16,2.2,1.15,1,{fx:'fissure'})}},{p:'sweepL',w:.45,a:.22,r:.8,rg:6,do:(c,f)=>c.cone(f,6,1.15,.45,1)},
   {p:'charge',w:.8,a:.75,r:.9,rg:30,min:8,dash:24,do:(c,f)=>c.line(f,19,3,.8,1.25)},{p:'spin',w:.7,a:1.1,r:.8,rg:7,cd:8,ph:1,spin:1,do:(c,f)=>{for(let i=0;i<3;i++)c.circ(f,0,5.6,.7+i*.36,.7,{follow:f,quiet:i})}},{p:'plant',w:1.0,a:1.4,r:1,rg:40,cd:14,ph:2,name:'ลานลาวาปะทุ',do:(c,f)=>{for(let i=0;i<8;i++)c.line(f,22,2,1.1+(i%2)*.7,1,{ang:i*Math.PI/4,fx:'fissure'})}}]},
 king:{n:'ราชันเงา',en:'THE SHADOW KING',asset:'king',mo:{set:'soldier',idle:'idleS',alt:0},el:'void',sc:1.42,hp:1500,dmg:26,spd:6.4,r:.95,soul:900,boss:1,at:'court',hover:.5,blades:8,carry:{n,r:[-.30,-.55,.35],w:[-.2,-.25,.95],e:[1,0,0]},mv:[
   {p:'thrust',w:.55,a:.3,r:.5,rg:16,dash:30,do:(c,f)=>c.line(f,13,2.2,.55,1.1)},{p:'sweepR',w:.42,a:.2,r:.12,rg:4.8,then:2,do:(c,f)=>c.cone(f,5,1.2,.42,.9)},{p:'sweepL',w:.32,a:.2,r:.12,rg:5,then:3,do:(c,f)=>c.cone(f,5,1.2,.32,.9)},{p:'slam',w:.55,a:.22,r:.9,rg:5.4,do:(c,f)=>c.circ(f,2.8,3.2,.55,1.3)},
   {p:'cast',w:.8,a:1.7,r:.7,rg:40,cd:9,name:'ฝนดาบวิญญาณ',do:(c,f)=>{for(let i=0;i<9;i++)c.later(i*.17,()=>c.at(c.pp(i%3?3.6:0),2,.95,.9,{fx:'blade'}))}},{p:'sweepR',w:.95,a:.35,r:.9,rg:40,cd:11,ph:2,name:'คมว่างเปล่า',do:(c,f)=>{for(let i=-1;i<2;i++)c.line(f,30,1.8,.95+Math.abs(i)*.18,1.25,{ang:f.yaw+i*.42,fx:'void'})}},{p:'cast',w:.3,a:.15,r:.1,rg:40,min:9,cd:4,blink:1,do:()=>{}}]},
 colossus:{n:'มหายักษ์เถ้าถ่าน',en:'ASHEN COLOSSUS',asset:'colossus',mo:{set:'heavy',idle:'idleS',alt:0},el:'magma',sc:7.2,hp:2600,dmg:32,spd:4.6,r:4.3,soul:2000,boss:1,at:'cita',carry:{n,r:[-.25,-.70,.35],w:[-.15,.25,.95],e:[1,0,0]},mv:[
   {p:'slam',w:1.25,a:.28,r:1.2,rg:17,do:(c,f)=>{c.circ(f,11,7.5,1.25,1.25,{fx:'quake'});c.ring(f,34,1.35,.8,{off:11})}},{p:'sweepR',w:1.05,a:.3,r:.9,rg:16,do:(c,f)=>c.cone(f,17,1.05,1.05,1.1)},{p:'stomp',w:.95,a:.25,r:.8,rg:12,do:(c,f)=>{c.circ(f,1,8,.95,1);c.ring(f,30,1.0,.8)}},
   {p:'cast',w:1.0,a:1.8,r:.9,rg:60,cd:10,name:'ลาวาปะทุ',do:(c,f)=>{for(let i=0;i<10;i++)c.later(i*.2,()=>c.at(c.pp(i%2?7:0),3.6,1.15,1,{fx:'erupt'}))}},{p:'sweepL',w:.9,a:.3,r:.9,rg:16,ph:2,do:(c,f)=>c.cone(f,17,1.05,.9,1.1)},{p:'slam',w:2.1,a:.35,r:1.8,rg:60,cd:22,ph:2,name:'ทุบแผ่นดินหลอมเหลว',do:(c,f)=>{c.circ(f,6,17,2.1,1.7,{fx:'cataclysm'});c.ring(f,46,2.2,1);c.ring(f,46,2.9,1)}}]},
 nakha:{n:'พญานาคา',en:'PHYA NAKHA',asset:'nakha',el:'venom',sc:6.4,hp:1400,dmg:26,spd:0,r:3.2,soul:1100,boss:1,serpent:1,at:'isle',mv:[
   {p:'bite',w:.95,a:.3,r:2.7,rg:60,do:(c,f)=>{const q=c.pp();f.aim=q;c.at(q,4.2,.95,1.25,{fx:'quake'})}},{p:'breath',w:1.15,a:1.9,r:.9,rg:60,cd:6,name:'ลมหายใจพิษหลอมเหลว',do:(c,f)=>{c.cone(f,46,.20,1.15,1,{fx:'venom'});for(let i=1;i<6;i++)c.cone(f,46,.20,1.15+i*.3,.45,{quiet:1})}},
   {p:'tail',w:1.05,a:.3,r:.8,rg:60,cd:5,do:(c,f)=>{const a=Math.random()*6.28,q=c.pp();c.bar(q,a,44,3.4,1.05,1.15,{fx:'tail'})}},{p:'rise',w:.9,a:1.9,r:.7,rg:60,cd:11,ph:1,name:'แมกมาพวยพุ่ง',do:(c,f)=>{for(let i=0;i<10;i++)c.later(i*.2,()=>c.at(c.pp(i%2?5.5:0),2.9,1.0,1,{fx:'erupt'}))}},{p:'dive',w:.6,a:.9,r:.2,rg:60,cd:9,do:(c,f)=>{f.goto=f.goto+rnd(1.4,3)}}]}};
// ul: ไม้ตาย (มีคัทซีน) p1 p2 ท่าในคัทซีน p ท่าปล่อย
const spread=(c,n,gap,j,R,d,k,fx,t0=0)=>{for(let i=0;i<n;i++)c.later(t0+i*gap,()=>c.at(c.pp(i%3?j:0),R,d,k,{fx}))};
const UL={
 golem:{n:'พิพากษาพงไพร',en:'VERDICT OF THE BURIED FOREST',p1:'stare',p2:'roar',p:'fists',w:1.5,a:.5,r:2.4,do:(c,f)=>{c.rz('dl:ent',f.pos,c.pp(),2.6,'poison');c.circ(f,4.5,7.5,1.5,1.35,{fx:'quake'});for(let i=0;i<3;i++)c.ring(f,30,1.6+i*.85,.9);spread(c,12,.24,4.5,2.6,.95,.8,'roots',.5)}},
 wolf:{n:'จันทร์เพลิงกลืนฟ้า',en:'THE MOON THAT BURNS',p1:'howl',p2:'howl',p:'howl',w:1.3,a:2.6,r:1.4,do:(c,f)=>{c.rz('dl:hy_dragonlord',f.pos,c.pp(),1.7,'fire');spread(c,15,.17,6,3,1.15,1,'meteor',.35);for(let i=0;i<4;i++)c.line(f,34,2.4,1.5+(i%2)*.7,1,{ang:f.yaw+(i-1.5)*.5,fx:'fissure'})}},
 horn:{n:'เปิดประตูนรก',en:'THE GATE OF INFERNO',p1:'stare',p2:'cast',p:'plant',w:1.5,a:1.8,r:2,do:(c,f)=>{c.rz('dl:boss',f.pos,c.pp(),2,'fire');c.circ(f,0,6.5,1.5,1.4,{fx:'quake'});for(let w=0;w<3;w++)for(let i=0;i<6;i++)c.line(f,34,2.1,1.6+w*.75,1,{ang:(i+w*.5)*Math.PI/3+w*.12,fx:'fissure'});spread(c,8,.3,5,2.6,1.05,.9,'erupt',1.2)}},
 king:{n:'พันคมราตรี',en:'NIGHT OF A THOUSAND BLADES',p1:'stare',p2:'cast',p:'cast',w:1.4,a:2.8,r:1.8,do:(c,f)=>{c.rz('dl:g_sin:p2',f.pos,c.pp(),1.7,'dark');spread(c,24,.115,5.5,2,1,.85,'blade',.3);for(let i=0;i<4;i++)c.line(f,40,2,2.9+(i%2)*.35,1.25,{ang:f.yaw+i*Math.PI/4,fx:'void'});c.ring(f,34,3.4,1)}},
 colossus:{n:'วันสิ้นเถ้า',en:'THE LAST ASHFALL',p1:'stare',p2:'roar',p:'slam',w:2.2,a:.5,r:3,do:(c,f)=>{c.rz('dl:boss:p2',f.pos,c.pp(),2.8,'fire');c.circ(f,8,16,2.2,1.6,{fx:'cataclysm'});for(let i=0;i<4;i++)c.ring(f,54,2.3+i*.8,1);spread(c,16,.2,9,3.8,1.3,1,'meteor',.8)}},
 nakha:{n:'มหาสมุทรเพลิงกลืนฟ้า',en:'THE SEA OF BURNING VENOM',sd:.35,p1:'rise',p2:'breath',p:'rise',w:1.4,a:2.8,r:1.4,do:(c,f)=>{c.rz('dl:hy_dragonknight',f.hd||f.pos,c.pp(),1.6,'fire');spread(c,16,.17,6,3.1,1.05,1,'erupt',.3);for(let i=0;i<3;i++)c.later(1+i*.8,()=>c.bar(c.pp(),i*1.1+.4,46,3.2,1.05,1.1,{fx:'tail'}))}},
 brute:{n:'หมัดเตาหลอม',en:'FURNACE FIST',p2:'roar',p:'fists',w:1.05,a:.3,r:1.8,do:(c,f)=>{c.rz('dl:hx_brawler',f.pos,c.pp(),1.3,'fire',1);c.circ(f,2.6,4.6,1.05,1.4,{fx:'quake'});c.ring(f,16,1.15,.8,{off:2.6})}},
 ogre:{n:'หนองกลืนวิญญาณ',en:'SOULROT MIRE',p2:'roar',p:'cast',w:1.1,a:1.4,r:1.6,do:(c,f)=>{c.rz('dl:mushroom',f.pos,c.pp(),1.5,'poison',1);spread(c,8,.2,3.4,2.5,1,.85,'roots',.2)}},
 fiend:{n:'กรงเล็บพันเงา',en:'THOUSAND SHADOW CLAWS',p2:'roar',p:'sweepR',w:.9,a:.4,r:1.6,do:(c,f)=>{c.rz('dl:ur4',f.pos,c.pp(),1.2,'dark',1);for(let i=0;i<5;i++)c.line(f,13,1.5,.9+i*.16,.9,{ang:f.yaw+(i-2)*.34,fx:'void'})}}};
for(const k in UL)FOE[k].ul=UL[k];
export const BOSSES=['golem','wolf','horn','nakha','king','colossus'];
