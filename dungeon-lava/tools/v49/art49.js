/* DUNGEON_LAVA_V49_ART
   Palettes for 30 heroes x 5 outfits, and three original UR characters.
   The UR trio (Kangsadan, Som Ratri, Kalathan) was designed for this game. */
const UR49=[null,
 {id:'kangsadan',name:'กังสดาล',title:'ผู้พิทักษ์ระฆังเถ้า',arm:'ค้อนระฆังลาวา',aura:'คลื่นเสียงสำริด',
  act:['ระฆังทุบพสุธา','ระฆังครอบวิญญาณ','ระฆังล่มพิภพ'],tint:0xff7a2b,fx:[0xff8a2e,0xffd48a,0xc9512a],
  tale:'เฝ้าระฆังใต้ภูเขาไฟมาพันปี เสียงตีแต่ละครั้งปลุกเถ้าให้ลุกขึ้นยืน'},
 {id:'somratri',name:'โสมราตรี',title:'ราชินีมอธจันทรา',arm:'คทาโคมจันทร์เสี้ยว',aura:'ฝูงมอธเรืองแสง',
  act:['มอธกินแสง','จันทร์เสี้ยวซ้อน','ปีกราตรีนิรันดร์'],tint:0xf4569c,fx:[0x7dffc4,0xff9fd0,0xf3ffe9],
  tale:'ดวงจันทร์ดับไปหนึ่งคืน เธอจึงเก็บแสงที่เหลือไว้ในโคมแล้วเดินนำทาง'},
 {id:'kalathan',name:'กาลทัณฑ์',title:'นักดาบเข็มนาฬิกา',arm:'ดาบเข็มยาวและเข็มสั้น',aura:'หน้าปัดสิบสองขีด',
  act:['เข็มยาวตัดวินาที','หน้าปัดพันธนาการ','สิบสองนาฬิกาสุดท้าย'],tint:0x12c4b4,fx:[0xffd76a,0x3fe6d2,0xfff6d8],
  tale:'เขาตายตอนเที่ยงคืน แต่นาฬิกาในอกยังเดินอยู่ จึงขอทวงเวลาคืนทีละวินาที'}];
function owned49(n){return !!UR49[n]&&Array.isArray(S.ur49)&&S.ur49.includes(n)}
function wear49(id){const n=S.heroes[HIDS.indexOf(id)]?.look49;return owned49(n)?n:0}

// Main cloth of each hero's first outfit. The other four step around the wheel from it.
const dyes49='445eaf e24c17 008885 76a62e 863cc8 f2bb55 348468 e9942e 3a5668 946337 268bcc 685071 a22244 e2a732 1d427d 1ba777 c7b8ea 6b4fb0 2062cc a43a2c 925632 d04394 b17727 47c3df a31925 4e92ed 642460 d69957 983017 e3cf97'.split(' ').map(s=>parseInt(s,16));
const trims49=[0xf2bd45,0xd3deee,0xefa189,0x86e6bb,0xf4e6c4,0xbb95ff,0xdd7b3c,0x72d2ff,0xe84a5c,0xcbe85e];
const auras49=[0xff5a2a,0xffd23f,0x8dff5a,0x2affc3,0x38c6ff,0x5a7bff,0xb45aff,0xff5ad1,0xff3d5e,0xf4f7ff];
// Trim and aura for each hero and outfit, solved offline: no repeats within a hero,
// every trim stands out from its cloth, and no two of the 150 sets look alike.
const pickT49='01234 05139 56820 75698 83590 58769 67359 38759 53068 97581 83762 15790 98371 76235 04983 96850 69250 01493 34120 31845 18350 68341 38149 45823 94126 47859 85206 17629 06275 51492'.split(' ');
const pickA49='01436 24879 25091 38247 82365 53087 35192 42608 60791 34768 49107 21950 15864 74153 38715 26871 70594 97581 41906 69310 30942 34075 89241 03624 93401 78925 25384 07685 47601 86932'.split(' ');
const book49=dyes49.map((hex,i)=>{
 // Heroes with a similar first colour walk the wheel in a different order.
 const base=new THREE.Color(hex).getHSL({}),walk=[[0,2,4,1,3],[0,3,1,4,2],[0,1,3,2,4],[0,4,2,3,1],[0,2,1,4,3],[0,3,4,2,1]][(i+(i/6|0))%6];
 const paint=(h,s,l)=>new THREE.Color().setHSL(((h%1)+1)%1,s,l).getHex();
 return Array.from({length:5},(_,k)=>{
  const h=(base.h+walk[k]*.2+(k?((i*5)%7-3)*.012:0)+1)%1,calm=h>.16&&h<.36?.72:h>.77&&h<.93?.7:h>.58&&h<.7?.82:1;
  const main=k?paint(h,[0,.55,.62,.66,.78][k]*calm,[0,.24,.5,.36,.29][k]+((i*7)%5-2)*.026):hex;
  const t=+pickT49[i][k],a=+pickA49[i][k];
  return [paint(h,.42,.1+.012*(i%3)),main,trims49[t],auras49[a],new THREE.Color(trims49[t]).lerp(new THREE.Color(0xffffff),.62).getHex()]
 })
});
function dye49(i,k){return book49[i]?.[k]||book49[0][0]}
function hex49(c){return '#'+c.toString(16).padStart(6,'0')}
function shade49(c){
 const {h,s,l}=new THREE.Color(c).getHSL({});
 if(s<.14)return l>.6?'เงิน':'นิล';
 return ['ชาด','อิฐ','อำพัน','ทองคำ','ตองอ่อน','เขียวป่า','มรกต','หยก','ธารา','คราม','ไพลิน','อัญชัน','ม่วง','บานเย็น','กุหลาบ','ทับทิม'][Math.round(h*16)%16]
}
function outfit49(i,k){return ['ชุดประจำตัว','ราตรีเงา','คริสตัล','ศักดิ์สิทธิ์','เจ้าบาป'][k]+' · สี'+shade49(dye49(i,k)[1])}

// A is the side (+1/-1) of the weapon arm in the rig. Every part names its bone.
function costume49(n,A){
 const g=new THREE.Group(),mats=new Map(),PI=Math.PI;
 const cube=new THREE.BoxGeometry(),spike=new THREE.ConeGeometry(.5,1,4),gem=new THREE.OctahedronGeometry(.5),bell=new THREE.CylinderGeometry(.34,.5,1,10),drum=new THREE.CylinderGeometry(.5,.5,1,12);
 g.userData.box49=new THREE.Box3(new THREE.Vector3(-1,0,-1),new THREE.Vector3(1,2.94,1));
 function part(b,c,x,y,z,w,h,d,r=0,shape=cube,rx=0,ry=0){
  if(!mats.has(c))mats.set(c,new THREE.MeshBasicMaterial({color:new THREE.Color(c).convertSRGBToLinear()}));
  const o=new THREE.Mesh(shape,mats.get(c));o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,r);
  o.userData.bone47=b;g.add(o);return o
 }
 const H=(...a)=>part('head',...a),T=(...a)=>part('torso',...a),arm=s=>s*A>0?'shA':'shB',leg=s=>s*A>0?'hpA':'hpB';
 const W=(c,x,y,z,w,h,d,r=0,...q)=>part('wrA',c,A*x,y,z,w,h,d,A*r,...q),O=(c,x,y,z,w,h,d,r=0,...q)=>part('wrB',c,-A*x,y,z,w,h,d,-A*r,...q);
 const both=f=>{for(const s of [-1,1])f(s)};
 function body(skin,top,sleeve,trouser,boot,band){
  H(skin,0,1.98,0,1.39,1.165,1.14);T(top,0,1.0,0,.92,.86,.6);T(trouser,0,.575,0,.85,.28,.52);
  both(s=>{
   const x=s*.25,a=arm(s),l=leg(s);
   H(skin,s*.718,1.892,.022,.15,.23,.22);
   part(l,trouser,x,.42,0,.4,.52,.43);part(l,boot,x,.17,.07,.43,.33,.58);part(l,band,x,.335,.05,.46,.065,.6);
   part(a,sleeve,s*.63,1.12,.02,.36,.5,.46,s*.15);part(a,sleeve,s*.73,.88,.12,.32,.32,.4,s*.19);
   part(a,skin,s*.79,.69,.2,.3,.28,.36,s*.16);part(a,band,s*.755,.845,.155,.38,.075,.46,s*.17)
  })
 }
 if(n===1){ // Kangsadan: a broad bronze bell crown, ash braids, half-bell shoulders.
  const skin=0xb27a55,coal=0x2a2125,soot=0x171216,ash=0xd9d2c7,ashD=0x9c948d,bz=0xb1702b,bzD=0x6f3f1c,bzL=0xf0bf66,lava=0xff5a14,hot=0xffd166,wine=0x7c1f2a;
  body(skin,coal,coal,soot,bzD,bz);
  H(ashD,0,1.97,-.47,1.42,.92,.3);for(let j=-2;j<=2;j++)H(ash,j*.27,1.93-.04*Math.abs(j),-.63,.21,.96,.07);
  H(bzD,0,2.44,0,1.98,.1,1.72,0,drum);H(bzL,0,2.505,0,1.86,.055,1.6,0,drum);
  H(bz,0,2.7,0,1.66,.36,1.44,0,bell);H(bzL,0,2.83,0,1.3,.05,1.14,0,drum);H(bz,0,2.95,0,1.12,.26,.96,0,bell);H(bzL,0,3.12,0,.32,.15,.3,.785,gem);
  for(let j=0;j<12;j++){const a=j*PI/6;H(j%2?hot:lava,.83*Math.sin(a),2.64,.72*Math.cos(a),.075,.17,.05,0,cube,0,a)}
  both(s=>{
   H(ash,s*.7,2.13,.3,.2,.46,.42);
   for(let j=0;j<5;j++)H(j%2?ashD:ash,s*(.75+.012*j),1.83-j*.17,.47,.235-.012*j,.2,.23-.012*j,s*.12*(j%2?1:-1),gem);
   H(bzL,s*.8,1.0,.47,.2,.09,.2);H(lava,s*.8,.9,.47,.1,.16,.1,0,gem);
   H(0x3c2622,s*.5,1.79,.577,.25,.07,.02,s*-.18);H(lava,s*.55,1.68,.578,.13,.028,.02,s*.5);
   part(arm(s),bzD,s*.7,1.36,0,.86,.07,.86,0,drum);part(arm(s),bz,s*.7,1.5,0,.76,.26,.76,0,bell);part(arm(s),bzL,s*.7,1.65,0,.38,.06,.38,0,drum);
   for(let j=-1;j<=1;j++)part(arm(s),lava,s*.7+j*.2,1.47,.34,.045,.17,.04,j*.14);
   T(wine,s*.27,.62,.33,.27,.55,.06,s*.09);T(bz,s*.27,.36,.36,.29,.05,.05,s*.09);
   T(lava,s*.24,1.02,.306,.035,.37,.02,s*.33)
  });
  T(coal,0,.45,-.05,1.0,.42,.66);T(wine,0,.56,.36,.3,.74,.06);T(bzL,0,.2,.4,.32,.05,.05);
  T(ash,0,.77,0,.99,.13,.68);both(s=>T(ashD,s*.13,.63,.4,.09,.28,.09,s*.2));T(bz,0,.75,.39,.2,.2,.18,0,bell);T(hot,0,.63,.41,.08,.08,.08,0,gem);
  T(bzD,0,1.38,.02,.86,.13,.68);T(bz,0,1.14,.33,.34,.34,.08,.785);T(lava,0,1.14,.39,.17,.25,.07,0,gem);
  T(wine,0,.84,-.4,.92,1.12,.08,0,cube,.1);for(let j=0;j<4;j++)T(bz,0,1.24-j*.26,-.46-j*.018,.62-.1*j,.05,.04);
  // Bell maul: the mouth of the bell faces the strike.
  W(0x4a2b1a,1.0,1.24,.36,.1,2.1,.1);for(let j=0;j<5;j++)W(ash,1.0,.45+j*.12,.36,.125,.035,.125);W(bzL,1.0,.17,.36,.19,.2,.19,0,gem);
  W(bzD,1.0,2.3,.36,.26,.24,.26,0,drum);
  W(bz,1.0,2.3,.62,.94,.6,.94,0,bell,-PI/2);W(bz,1.0,2.3,.12,.62,.3,.62,0,drum,-PI/2);W(bzL,1.0,2.3,.93,1.02,.08,1.02,0,drum,-PI/2);W(soot,1.0,2.3,.975,.84,.02,.84,0,drum,-PI/2);
  W(hot,1.0,2.3,1.0,.3,.3,.17,0,gem);W(bzL,1.0,2.3,-.08,.4,.08,.4,0,drum,-PI/2);
  for(let j=0;j<8;j++){const a=j*PI/4;W(j%2?lava:hot,1.0+.425*Math.sin(a),2.3+.425*Math.cos(a),.66,.055,.05,.35,0)}
 }else if(n===2){ // Som Ratri: feathered antennae, fur ruff, four eyed wings.
  const skin=0xf3cdbd,hair=0xece2f8,hairD=0xb39bd3,plum=0x43174f,plumD=0x260b33,jade=0x57e0ab,jadeD=0x1c8a74,rose=0xf07ab2,cream=0xfff3d9,gold=0xe3bb6b;
  body(skin,plum,plumD,plumD,0x6b2d6d,gold);
  H(hairD,0,2.03,-.42,1.5,1.12,.42);H(hair,0,2.5,-.06,1.5,.38,1.24);
  for(let j=-3;j<=3;j++){H(j%2?hair:hairD,j*.2,2.42-.02*Math.abs(j),.6,.27,.42-.045*Math.abs(j),.12,PI+j*.05,spike);H(hair,j*.2,2.68,-.05,.3,.19,1.02,-j*.12)}
  both(s=>{
   H(hair,s*.7,2.02,.2,.23,1.0,.72,s*.05);H(hairD,s*.72,1.52,.26,.27,.3,.62,PI+s*.22,spike);H(jade,s*.79,1.74,.42,.1,.18,.1,0,gem);
   for(let j=0;j<6;j++){const x=s*(.24+.115*j),y=2.72+.15*j-.012*j*j;H(gold,x,y,.24,.075,.21,.075,-s*.66);if(j)both(q=>H(cream,x+s*q*.075,y+q*-.055,.24,.24-.022*j,.042,.05,-s*.66+q*.95))}
   H(jade,s*.94,3.37,.24,.13,.15,.13,0,gem);
   for(let j=0;j<4;j++)T(j%2?cream:0xf3dfe6,s*(.12+.17*j),1.43-.02*j,.33-.13*j,.27,.33,.27,s*(.25+.32*j),gem);
   for(let j=0;j<3;j++)T(j%2?0xf3dfe6:cream,s*(.16+.2*j),1.47,-.34,.31,.32,.27,s*.4,gem);
   // Wings. Upper pair then lower pair, each with rim, field and eye.
   const wing=(x,y,w,h,r,z)=>{T(plumD,s*x,y,z-.045,w*.98,h*.95,.07,s*r,gem);T(jadeD,s*x,y,z-.075,w*.6,h*.6,.07,s*r,gem);T(gold,s*x,y,z-.1,w*.24,h*.24,.07,s*r,gem);T(cream,s*x,y,z,w*1.13,h*1.09,.07,s*r,gem);T(plum,s*x,y,z+.035,w,h,.075,s*r,gem);T(jadeD,s*x,y,z+.066,w*.74,h*.72,.07,s*r,gem);T(jade,s*x,y+.02,z+.095,w*.46,h*.4,.07,s*r,gem);T(plumD,s*x,y+.02,z+.12,w*.28,h*.25,.07,s*r,gem);T(rose,s*x,y+.03,z+.145,w*.14,h*.13,.07,s*r,gem)};
   wing(1.02,1.78,.92,1.72,-.93,-.72);wing(.88,.83,.74,1.18,-2.12,-.79);
   for(let j=0;j<4;j++)T(rose,s*(1.27+.12*j),1.61+.21*j,-.6,.075,.16,.05,-s*.9,gem);
   T(cream,s*1.24,.3,-.78,.13,.42,.06,s*.42,spike);
   T(plum,s*.27,.42,.02,.5,.52,.66,s*.12);T(jadeD,s*.3,.19,.05,.52,.055,.7,s*.12);T(rose,s*.18,.98,.31,.05,.5,.03,-s*.24);
   part(arm(s),plum,s*.62,1.28,.02,.44,.25,.5,s*.2);part(arm(s),jade,s*.63,1.19,.28,.3,.045,.03,s*.2);part(arm(s),cream,s*.76,.82,.14,.4,.13,.46,s*.18)
  });
  T(gold,0,.77,0,.95,.09,.63);T(jade,0,.77,.34,.17,.23,.08,0,gem);T(plumD,0,.46,.33,.24,.55,.06);T(gold,0,.46,.365,.05,.42,.02);T(rose,0,1.16,.33,.17,.24,.09,0,gem);
  H(gold,0,2.6,.62,.36,.055,.05);H(jade,0,2.66,.64,.13,.24,.08,0,gem);H(0x8d3a5b,.36,1.66,.578,.035,.035,.01);
  // Crescent staff with a hanging lantern.
  W(0x5b3a6d,.98,1.22,.34,.085,2.2,.085);W(gold,.98,.13,.34,.16,.26,.16,PI,spike);W(gold,.98,2.27,.34,.17,.1,.17);
  for(let j=0;j<13;j++){const a=-.45+j*.335,w=.07+.17*Math.sin(PI*j/12);W(j%2?cream:gold,.98-.47*Math.cos(a),2.72+.47*Math.sin(a)-.1,.34,.17,w,.1,a+PI/2)}
  W(gold,1.06,2.77,.34,.035,.3,.035);W(gold,1.06,2.62,.34,.26,.06,.26);W(jade,1.06,2.46,.34,.21,.27,.21);W(0xefffe2,1.06,2.46,.34,.12,.31,.235);W(gold,1.06,2.3,.34,.26,.05,.26);W(rose,1.06,2.18,.34,.07,.2,.07,0,gem)
 }else{ // Kalathan: midnight coat, monocle, hourglass chest, a brass dial behind him.
  const skin=0xd8a27c,hair=0x20333a,streak=0xf1e6cf,coat=0x0f4a50,coatD=0x082c33,cream=0xefe2c4,br=0xc9973f,brL=0xffdc84,brD=0x7d5522,glow=0x3fe6d2,ink=0x101a20,red=0xb43a3a;
  body(skin,cream,coat,coatD,ink,br);
  H(hair,0,2.45,-.06,1.5,.44,1.26);H(hair,0,2.02,-.52,1.42,.98,.3);
  for(let j=-3;j<=3;j++)H(j===1?streak:hair,j*.2+.05,2.64-.03*Math.abs(j),.12,.24,.27,1.12,.16-j*.05,cube,-.16);
  H(hair,-.02,2.45,.6,1.4,.3,.12);H(streak,.24,2.44,.68,.14,.42,.08,.35);H(hair,-.36,2.42,.68,.64,.24,.09,.2);H(hair,.52,2.41,.68,.34,.26,.09,-.35);
  both(s=>H(hair,s*.7,2.17,.26,.14,.5,.5,s*.06));
  H(br,0,1.99,-.73,.24,.24,.16,.785);for(let j=0;j<5;j++)H(j%2?hair:0x2d474f,.03*j,1.8-j*.2,-.8-.035*j,.29-.04*j,.25,.24-.03*j,.1*(j%2?1:-1),gem);
  // Tilted small top hat with an exposed gear.
  H(ink,-.34,2.8,.05,.86,.07,.8,.2);H(coatD,-.4,3.03,.05,.54,.42,.52,.2);H(red,-.365,2.88,.05,.57,.09,.55,.2);
  for(let j=0;j<8;j++){const a=j*PI/4;H(j%2?br:brL,-.33+.13*Math.cos(a),2.97+.13*Math.sin(a),.34,.075,.075,.05,a)}H(brD,-.33,2.97,.34,.16,.16,.04,.785);
  // Monocle over the eye on the viewer's right.
  for(let j=0;j<12;j++){const a=j*PI/6;H(brL,.325+.19*Math.cos(a),1.935+.175*Math.sin(a),.612,.055,.105,.03,a)}for(let j=0;j<5;j++)H(br,.53+.035*j,1.86-.07*j,.6-.02*j,.03,.055,.03,.45);
  both(s=>{
   T(coat,s*.36,1.03,.03,.3,.92,.68,-s*.03);T(brL,s*.215,1.03,.375,.04,.86,.025,-s*.03);T(coatD,s*.27,1.36,.29,.32,.3,.16,s*.52);T(brL,s*.24,1.27,.38,.34,.035,.02,s*.95);
   T(coat,s*.39,.42,-.1,.3,.72,.62,s*.16);T(brL,s*.43,.09,-.1,.31,.045,.64,s*.16);T(red,s*.25,.44,-.36,.2,.66,.05,s*.08);
   part(arm(s),coatD,s*.61,1.33,.01,.48,.17,.54,s*.24);part(arm(s),brL,s*.63,1.245,.01,.5,.04,.56,s*.24);for(let j=-1;j<=1;j++)part(arm(s),br,s*.76,1.2,j*.17,.09,.18,.07,s*.2);
   part(arm(s),cream,s*.77,.79,.17,.36,.07,.44,s*.17);part(leg(s),brL,s*.25,.21,.37,.13,.13,.04,.785)
  });
  both(s=>{T(brL,0,1.07+s*.2,.36,.3,.045,.14);T(glow,0,1.07+s*.09,.365,.2,.18,.1,s>0?PI:0,spike);T(br,s*.125,1.07,.365,.03,.4,.05)});
  T(ink,0,.75,0,.96,.11,.7);T(brL,0,.75,.36,.2,.15,.04);T(cream,0,1.42,.3,.24,.12,.12);T(red,0,1.36,.37,.14,.14,.06,.785);
  const cy=1.47,R=1.02,z=-.66; // The dial: rim, twelve marks and two hands.
  for(let j=0;j<24;j++){const a=j*PI/12;T(j%2?br:brL,R*Math.sin(a),cy+R*Math.cos(a),z,.29,.1,.09,-a)}
  for(let j=0;j<12;j++){const a=j*PI/6,q=j%3===0;T(q?glow:cream,.83*Math.sin(a),cy+.83*Math.cos(a),z+.02,q?.085:.05,q?.25:.14,.06,-a)}
  for(let j=0;j<8;j++){const a=j*PI/4+.2;T(brD,1.13*Math.sin(a),cy+1.13*Math.cos(a),z-.03,.16,.16,.07,-a)}
  // Minute hand (long blade) and hour hand (off-hand blade).
  W(brD,.97,.68,.38,.11,.5,.11);W(brL,.97,.42,.38,.17,.17,.17,0,gem);W(br,.97,.96,.38,.5,.09,.15);both(s=>W(brL,.97+s*.25,.99,.38,.12,.2,.12,0,gem));
  W(ink,.97,1.72,.38,.15,1.42,.055);W(cream,.97,1.72,.38,.055,1.46,.085);W(brL,.97,2.42,.38,.38,.3,.08,0,gem);W(glow,.97,2.42,.4,.15,.13,.1,0,gem);W(cream,.97,2.78,.38,.15,.56,.07,0,spike);
  O(brD,.97,.68,.38,.1,.4,.1);O(br,.97,.9,.38,.36,.08,.13);O(ink,.97,1.27,.38,.19,.66,.055);O(brL,.97,1.27,.38,.06,.7,.085);O(brL,.97,1.62,.38,.36,.26,.08,0,gem);O(cream,.97,1.82,.38,.16,.32,.07,0,spike)
 }
 return g
}

// Trails for the UR trio: ids 120-128, three per character (attack, skill, ultimate).
const trail49={120:4,121:8,122:8,123:6,124:6,125:8,126:4,127:4,128:6};
function curve49(id,j,n,u,k,i){
 const S1=Math.sin,C=Math.cos,P=Math.PI,tau=P*2,s=j%2?-1:1,h=j*tau/n,on=Math.min(1,k*3.2),out=k>.72?1-(k-.72)/.28:1;
 const bellAt=(size,lift,a)=>{const r=(.2+.36*Math.min(1,u*3)+.46*u*u*u)*size;return [r*C(a),lift+(1.95-1.8*u)*size,r*S1(a)]};
 const dial=(r,lift,spin)=>{const a=u*tau+spin,q=r+(i%2?.14*r:0);return [0,lift+q*C(a),q*S1(a)]};
 const hand=(r,lift,a)=>[0,lift+u*r*C(a),u*r*S1(a)];
 switch(id){
  case 120:{const a=(u-.5)*(1.5+k*1.4),r=Math.max(.05,.35+k*2.1-j*.33);return [r*C(a)-.75,.22+j*.36+.1*S1(k*9+j),r*S1(a)]}
  case 121:return bellAt(1.2,1.5*(1-on),h+k*1.3);
  case 122:if(j<5)return bellAt(1.55,2.1*(1-on),j*tau/5-k*2);{const a=u*tau,r=.4+k*(1.1+(j-5)*.62);return [r*C(a),.14+.05*(j-5),r*S1(a)]}
  case 123:{const t=u*tau,f=.5+.5*Math.abs(S1(k*22+j)),a=h+k*5,r=1.5*(1-k*.75);return [r*C(a)+.1*S1(t),1+.42*S1(h*2+k*7)+.24*S1(2*t),r*S1(a)+.42*S1(t)*f]}
  case 124:{const a=(u-.5)*P*1.3,r=(1.02+.17*Math.floor(j/2))*on;return [s*(.18+.7*k)-.3,1.2+r*S1(a),s*(r*C(a)-.45)]}
  case 125:{const t=(u-.5)*P,q=1+.24*Math.floor(j/4),up=j%4<2,open=on*(.86+.14*S1(k*15)),r=(up?1.65:1.12)*q*C(t),lean=up?.62:-.6;const x=r*C(lean)-S1(t)*.55*q*S1(lean),y=r*S1(lean)+S1(t)*.55*q*C(lean);return [-.35+k*.7,1.15+y*.74,s*x*open*.74]}
  case 126:if(j<2)return hand(j?1.15:1.75,1.05,(j?1.1:-.9)+k*tau*(j?-.62:.92));{const lead=(j===2?-.9:1.1)+k*tau*(j===2?.92:-.62),r=j===2?1.72:1.12,a=lead-(j===2?1:-1)*u*1.25*on;return [0,1.05+r*C(a),r*S1(a)]}
  case 127:if(j<2)return dial((1.5-.42*j)*on,1.25,(j?-1:1)*k*1.7);return hand(j===2?1.42:.92,1.25,Math.floor(k*12)*tau/12*(j===2?1:.34)+j);
  default:if(j<4){const p=dial((1.05+.42*j)*on*Math.max(.04,out),1.55,(j%2?-1:1)*k*2.6);p[0]=(j-1.5)*.3*out;return p}return hand((j===4?2.1:1.35)*out,1.55,j===4?-tau*(1-Math.min(1,k/.72)):-tau*(1-Math.min(1,k/.72))/3)
 }
}
function burst49(u,at,mode){ // Pooled particles that go with a UR skill or ultimate.
 const n=u.vm?.look49,c=UR49[n]?.fx;if(!c||!mode||!S.gfx.fx||reduced42.matches)return;
 const p=(at||u.pos).clone(),me=u.pos.clone(),big=mode===2;
 if(n===1){for(let j=0;j<(big?4:2);j++)VFX.ring(p,c[j%3],.3+j*.3,(big?2.4:1.5)+j*.75,.42+j*.16);VFX.burst(p,c,big?30:14,big?5:3.2,.75,big?4:2.4)}
 else if(n===2){VFX.vortex(p,c,big?34:16,big?3.2:1.9,big?1.7:1.1);VFX.rise(me,[c[0],c[2]],big?18:8,1.1,1.3)}
 else{for(let j=0;j<(big?12:6);j++){const a=j*Math.PI*2/(big?12:6),r=big?2.6:1.7,q=p.clone();q.x+=Math.cos(a)*r;q.z+=Math.sin(a)*r;const top=q.clone();top.y+=big?1.5:.9;VFX.beam(q,top,c[j%3?0:1],.05,.3+j*.045)}VFX.ring(p,c[0],big?2.6:1.7,.2,.6)}
}
function both49(f){for(const s of [-1,1])f(s)}
