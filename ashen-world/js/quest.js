// เควสเสริม 9 เรื่องตามแผนที่: เสียงสะท้อนของคนที่จากไป ฝากเรื่องที่ทำไม่เสร็จไว้กับเรา
import * as T from './three.module.min.js';
import {terrainH,G} from './world.js';
const {sin,cos,max,min,hypot,PI}=Math;
// k: get เก็บให้ครบ · light จุดให้ทันเวลา · kill ล้มปีศาจ · order แตะตามลำดับ
export const SIDE=[
 {id:'flag',n:'ธงที่ไม่เคยล้ม',m:'วัดพระศรีสรรเพชญ์',who:'เสียงสะท้อนทหารกรุงเก่า',g:['guard',-27,829,2.6],k:'get',it:'flag',col:0xff5a3a,lb:'เก็บธงศึก',pts:[[-88,762],[-12,768],[-102,816]],
  a:['เจ้ามองเห็นข้าหรือ… ร้อยปีแล้วที่ไม่มีใครหยุดยืนตรงนี้','คืนที่กรุงแตก ข้าทำธงของกองหล่นไปสามผืน ช่วยเก็บมาให้ที ข้าอยากส่งเวรให้เรียบร้อย'],w:'ตามหาธงศึกสามผืนรอบเจดีย์',b:['ครบสามผืน… กองข้าอยู่กันพร้อมหน้าแล้ว','เอาผืนนี้ไว้กับตัว มันไม่เคยล้มเลยสักครั้ง'],r:'flag',soul:140},
 {id:'lamp',n:'ประทีปก่อนรุ่ง',m:'วัดมหาธาตุ สุโขทัย',who:'เสียงสะท้อนแม่ชี',g:['granny',-650,-199,1.5],k:'light',it:'lamp',col:0xffb040,lb:'จุดประทีป',time:75,pts:[[-690,-172],[-718,-170],[-738,-200],[-716,-231],[-686,-230]],
  a:['คืนนั้นลมแรงมากลูก ประทีปห้าดวงดับไปทีละดวง เด็ก ๆ เลยหาทางกลับไม่เจอ','จุดให้ครบทั้งห้าก่อนดวงแรกจะดับ แล้วพวกเขาจะเห็นทาง'],w:'จุดประทีปห้าดวงให้ครบใน 75 วินาที',b:['เห็นไหมลูก… เด็ก ๆ เดินกลับมากันแล้ว','รับไฟดวงนี้ไป มันไม่ดับอีกแล้ว'],r:'lamp',soul:180},
 {id:'fiend',n:'เงาใต้ฉัตร',m:'วัดเจดีย์หลวง',who:'เสียงสะท้อนทหารล้านนา',g:['guard',158,-470,2.9],k:'kill',f:'fiend',num:3,col:0xb070ff,pts:[[204,-490],[146,-512],[212,-540]],
  a:['อย่าเพิ่งเดินเข้าไป… มีบางอย่างเกาะอยู่ใต้เงาเจดีย์ มันกินเสียงของพวกข้า','ปอบเงาม่วงสามตน ล้มมันให้หมด แล้วเสียงจะกลับมา'],w:'ล้มปอบเงาม่วงรอบเจดีย์หลวง',b:['ได้ยินไหม… เสียงกลองของพวกข้า ดังอีกครั้งแล้ว','เขี้ยวของมันเก็บไว้เถอะ มันหิวพลังเหมือนที่เจ้าต้องการพลัง'],r:'fang',soul:220},
 {id:'stone',n:'จารึกสี่ทิศ',m:'ปราสาทหินพิมาย',who:'เสียงสะท้อนช่างหิน',g:['det',690,-396,3.0],k:'order',it:'stone',col:0x7ae0ff,lb:'แตะแผ่นจารึก',pts:[[727,-360,'ตะวันออก'],[676,-405,'เหนือ'],[633,-364,'ตะวันตก'],[682,-316,'ใต้']],ord:[0,1,2,3],
  a:['ข้าสลักจารึกไว้สี่ทิศ แต่ตายก่อนจะได้อ่านให้ครบ','จำคำนี้ไว้ ตะวันขึ้นก่อน ลมหนาวตามมา ตะวันลับฟ้า แล้วจึงถึงทะเล'],w:'แตะจารึกตามคำใบ้: ตะวันขึ้น ลมหนาว ตะวันลับ แล้วทะเล',b:['ครบทั้งสี่… ที่แท้มันเป็นชื่อลูกของข้านี่เอง','หินก้อนนี้รับแรงแทนคนมาพันปี ให้มันรับแทนเจ้าบ้าง'],r:'stone',soul:200},
 {id:'pearl',n:'มุกในเถ้า',m:'เกาะตาปู',who:'เสียงสะท้อนชาวเล',g:['somchai',594.5,1096,-1.9],k:'get',it:'pearl',col:0xbfeaff,lb:'เก็บมุก',pts:[[562,1092],[528,1116],[566,1141],[604,1128]],
  a:['น้ำตรงนี้เคยใสจนเห็นเงาเรือตัวเอง','เมียข้าร้อยมุกไว้สี่เม็ด วันที่เถ้าตกสร้อยขาดกลางทะเล ลงไปหาให้ทีเถอะ ข้าว่ายไม่ได้อีกแล้ว'],w:'ว่ายน้ำเก็บมุกสี่เม็ดรอบเกาะ',b:['ครบสี่เม็ด… นางจะได้เลิกบ่นข้าเสียที','ไปเถอะพี่ชาย ลมทะเลจะอยู่ข้างหลังเจ้าเสมอ'],r:'pearl',soul:200},
 {id:'herb',n:'ย่ามของหมอยา',m:'ป่าใหญ่ฝั่งตะวันตก',who:'เสียงสะท้อนหมอยา',g:['granny',-872,352,.4],k:'get',it:'herb',col:0x5affc8,lb:'เก็บเห็ดเรืองแสง',pts:[[-862,316],[-906,328],[-922,372],[-882,398],[-842,382]],
  a:['ยังมีคนป่วยรออยู่ที่หมู่บ้าน แต่ขาฉันมันไม่ไปไหนแล้ว','เห็ดเรืองแสงห้าดอกในป่านี้ เก็บมาใส่ย่ามให้ที เดี๋ยวฉันบอกวิธีต้มให้'],w:'เก็บเห็ดเรืองแสงห้าดอกในป่า',b:['ครบแล้ว ต้มไฟอ่อน อย่าให้เดือด… จำได้นะ','ย่ามใบนี้ใส่ขวดได้อีกใบ เอาไปใช้แทนฉันเถอะ'],r:'bag',soul:160},
 {id:'brute',n:'หัวใจถ่าน',m:'หุบผาแดง',who:'เสียงสะท้อนคนเผาถ่าน',g:['det',578,-66,.9],k:'kill',f:'brute',num:3,camp:1,col:0xff7a30,pts:[[594,-55],[704,88],[726,-95]],
  a:['ยักษ์พวกนั้น… เคยเป็นคนงานในเตาของข้าเอง','ช่วยดับไฟในอกพวกมันที สามตน แค่นั้นพวกมันก็จะได้พัก'],w:'ล้มยักษ์ถ่านเพลิงสามตนแถบผาแดง',b:['ไฟมอดแล้ว ขอบใจ… พวกเอ็งกลับบ้านได้แล้วนะ','แกนถ่านก้อนนี้ยังอุ่นอยู่ พกไว้ ใจเจ้าจะไม่เย็นลงง่าย ๆ'],r:'coal',soul:260},
 {id:'lantern',n:'โคมแดงหกดวง',m:'เยาวราช',who:'สมชาย',near:'somchai',k:'get',it:'lantern',col:0xff4a2a,lb:'จุดโคมแดง',keep:1,pts:[[110,479.6],[114,488.6],[130,479.6],[134,488.6],[152,479.6],[156,488.6]],
  a:['พี่ชาย คืนนี้ครบร้อยปีที่เยาวราชดับ ผมอยากให้ถนนสว่างสักคืน','โคมแดงหกดวงตามถนน จุดให้ครบทีครับ ค่าน้ำมันผมออกเอง'],w:'จุดโคมแดงหกดวงตามถนนเยาวราช',b:['สวยจังเลยครับ… เหมือนในรูปที่พ่อเคยเล่า','เอาโคมเรียกทรัพย์ดวงนี้ไป เก็บเถ้าได้มากขึ้นแน่นอน'],r:'lantern',soul:120},
 {id:'ore',n:'คมดาวตก',m:'โรงตีเหล็กขุนเดช',who:'ขุนเดช',near:'det',k:'get',it:'ore',col:0xff9a3a,lb:'เก็บแร่ดาวตก',pts:[[58,522],[214,452],[170,540]],
  a:['เมื่อคืนข้าเห็นดาวตกสามดวงรอบเยาวราช','แร่พวกนั้นแข็งกว่าเหล็กทุกก้อนที่ข้าเคยตี เก็บมาสามก้อน แล้วข้าจะตีคมใหม่ให้ไม่คิดเถ้า'],w:'ตามหาแร่ดาวตกสามก้อนรอบเยาวราช',b:['นี่แหละ! ฟังเสียงมันสิ ใสเหมือนระฆัง','เสร็จแล้ว ลองกวัดดู'],r:'ore',soul:80}];
export const RELIC={flag:['ธงกล้า','แรงโจมตี +12%'],lamp:['ประทีปนิรันดร์','ยาฟื้นเลือดเพิ่มขึ้น'],fang:['เขี้ยวปอบ','พลังไม้ตายสะสมเร็วขึ้น 30%'],stone:['จารึกศิลา','รับความเสียหายน้อยลง 12%'],pearl:['มุกคืนลม','แรงสูงสุด +20'],bag:['ย่ามหมอยา','พกยาได้เพิ่ม 1 ขวด'],coal:['แกนถ่านอุ่น','เลือดสูงสุด +25'],lantern:['โคมเรียกทรัพย์','ได้เถ้าวิญญาณเพิ่ม 25%'],ore:['คมดาวตก','อาวุธขึ้น 1 ระดับ']};
const gy=(x,z)=>max(terrainH(x,z),0);
// Unlit silk has its own colour, even in deep shade. The brass ring marks ignition.
export function silkLamp(geometry,hex,radius){
  const shade=new T.Mesh(geometry,new T.MeshBasicMaterial({
    color:hex,side:T.DoubleSide,toneMapped:false,fog:false
  }));
  const band=new T.Mesh(new T.TorusGeometry(radius,.016,6,36),
    new T.MeshBasicMaterial({color:0xffedab,toneMapped:false,fog:false}));
  band.rotation.x=Math.PI/2;
  shade.add(band);
  shade.userData.setLit=on=>{
    band.visible=!!on;
    shade.material.color.setHex(hex).multiplyScalar(on?1.32:.78);
    if(on)shade.material.color.lerp(new T.Color(0xffffff),.12);
  };
  shade.userData.setLit(false);
  return shade;
}

export class Quest{
 constructor(x){this.x=x;this.t=0;this.it=[];this.need=0;const s=x.sv();s.sq??={};s.rl??=[];for(const q of SIDE){const k=s.sq[q.id];if(q.k=='light'&&k&&k.s==1)k.g=[];
    if(q.id==='pearl'&&k?.s===1){
      // Old saves can contain duplicate taps or the last pickup before turn-in.
      const ids=Array.isArray(k.g)?k.g.map(Number):[];
      k.g=[...new Set(ids.filter(i=>Number.isInteger(i)&&i>=0&&i<q.pts.length))];
      if(k.g.length===q.pts.length){k.s=2;k.g=[]}
    }}
  // ของในเควส + แสงบอกจุด
  const bm=new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,map:G.dot,opacity:.42,fog:false}),pl=new T.PlaneGeometry(.9,18),bg=new T.BufferGeometry();{const A=pl,B=pl.clone().rotateY(PI/2),n=A.attributes.position.count;for(const k of['position','uv']){const s=k=='uv'?2:3,a=new Float32Array(n*2*s);a.set(A.attributes[k].array);a.set(B.attributes[k].array,n*s);bg.setAttribute(k,new T.BufferAttribute(a,s))}bg.setIndex([...A.index.array,...[...B.index.array].map(v=>v+n)])}
  for(const q of SIDE){if(q.k=='kill')continue;q.pts.forEach(([X,Z,nm],i)=>{const y=x.floor(X,Z),m=x.put(this.geo(q.it,i),X,y,Z,i*1.7,1);const b=new T.Mesh(bg,bm.clone());b.material.color.set(q.col);b.position.set(X,y+2.2,Z);b.frustumCulled=true;x.scene.add(b);m.visible=b.visible=false;const o={q,i,x:X,y,z:Z,m,b,nm};if(q.it==='lantern'){
      o.shade=silkLamp(m.geometry.userData.shade,0xff2715,.325);
      o.shade.position.set(0,2.42,.55);m.add(o.shade);
    }
    this.it.push(o);
    x.interact(X,y+.6,Z,q.it=='pearl'?3.4:2.6,()=>nm?q.lb+'ทิศ'+nm:q.lb,()=>this.take(o),()=>this.can(o))})}
  for(const q of SIDE)if(q.g){const[k,X,Z,a]=q.g;x.npc(q.who,k,X,Z,a,()=>this.speak(q),1)}
  const capacity=this.it.length,P=new T.BufferGeometry();P.setAttribute('position',new T.BufferAttribute(new Float32Array(capacity*3),3));P.setAttribute('color',new T.BufferAttribute(new Float32Array(capacity*3),3));this.gl=new T.Points(P,new T.PointsMaterial({size:1.5,map:G.dot,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}));this.gl.frustumCulled=false;x.scene.add(this.gl);this.sync()}
 geo(k,i){let shade;const b=new this.x.B(),add=(g,c,o)=>b.add(g,c,o),W=6,C=10,S=9,M=12,ST=21,GI=22;
  if(k=='flag'){b.cyl(.03,.045,2.6,0x5a4230,{t:W,y:1.18,rz:.20},8);const g=new T.PlaneGeometry(1.05,.72,14,8),p=g.attributes.position;for(let n=0;n<p.count;n++){const x=p.getX(n)+.525;p.setXYZ(n,x,p.getY(n)-x*x*.22-(x>.95?((n*7)%5)*.035:0),sin(x*5.2+p.getY(n)*2)*.10*x+.02)}g.computeVertexNormals();const bk=g.clone();bk.index.array.reverse();const nn=bk.attributes.normal.array;for(let n=0;n<nn.length;n++)nn[n]*=-1;for(const q of[g,bk])add(q,0xa8281c,{t:C,x:-.42,y:2.06,z:0});b.cyl(.034,.034,.06,0xd9a441,{t:GI,x:-.44,y:2.38,rz:.2},10);add(new T.SphereGeometry(.055,10,8),0xd9a441,{t:GI,x:-.49,y:2.50});add(new T.ConeGeometry(.045,.2,8),0xd9a441,{t:GI,x:-.52,y:2.62,rz:.2})}
  if(k=='lamp'){const L=[[.27,0],[.29,.05],[.22,.09],[.12,.13],[.06,.22],[.075,.30],[.05,.38],[.055,.58],[.09,.64],[.20,.70],[.31,.80],[.32,.84],[.29,.84],[.20,.76],[0,.73]].map(p=>new T.Vector2(...p));add(new T.LatheGeometry(L,26),0xb8863e,{t:GI});for(let j=0;j<8;j++){const a=j*PI/4;add(new T.ConeGeometry(.05,.13,4),0xb8863e,{t:GI,x:cos(a)*.30,z:sin(a)*.30,y:.88})}b.cyl(.27,.27,.02,0x1c120a,{y:.80},18);b.cyl(.30,.36,.10,0x8a7a68,{t:S,y:-.02},10)}
  if(k=='stone'){b.box(1.15,.16,.74,0x9a8872,{t:14,y:.06});b.box(.98,.14,.56,0xa8947a,{t:14,y:.20});const h=new T.Shape();h.moveTo(-.38,0);h.lineTo(-.38,1.25);h.bezierCurveTo(-.36,1.5,-.12,1.52,0,1.78);h.bezierCurveTo(.12,1.52,.36,1.5,.38,1.25);h.lineTo(.38,0);const g=new T.ExtrudeGeometry(h,{depth:.13,bevelEnabled:true,bevelSize:.025,bevelThickness:.025,bevelSegments:2,curveSegments:8});g.translate(0,.26,-.065);add(g,0xb09a7c,{t:14});for(let r=0;r<7;r++)for(let q=0;q<7-(r%3);q++)b.box(.045+.02*((q*3+r)%3),.05,.012,0x3a2c20,{x:-.27+q*.088,y:1.42-r*.135,z:.096});add(new T.TorusGeometry(.085,.012,6,20),0x7ae0ff,{x:0,y:1.72,z:.095})}
  if(k=='pearl'){for(const u of[0,1]){const g=new T.SphereGeometry(.34,22,9,0,PI*2,0,PI*.42),p=g.attributes.position;for(let n=0;n<p.count;n++){const a=Math.atan2(p.getZ(n),p.getX(n)),k=1+.05*sin(a*18);p.setXYZ(n,p.getX(n)*k,p.getY(n)*.55*k,p.getZ(n)*k)}g.computeVertexNormals();add(g,0xb9a893,{t:S,y:u?.04:-.02,rx:u?PI-.0:PI,rz:0});if(u)add(g.clone(),0xb9a893,{t:S,y:.26,z:-.25,rx:-1.15})}add(new T.SphereGeometry(.12,20,16),0xffffff,{y:.07})}
  if(k=='herb'){for(let j=0;j<7;j++){const a=j*2.4+i,r=j?.10+.035*j:0,h=.22+.10*((j*7+i)%4),c=.055+.022*((j+i)%4),L=[[0,.62],[.35,.58],[.7,.38],[.95,.08],[1,-.05],[.9,-.02],[.5,.12],[.16,.14]].map(p=>new T.Vector2(p[0]*c*1.5,p[1]*c*1.6));b.cyl(.013,.022,h,0xd8f2e4,{x:cos(a)*r,z:sin(a)*r,y:h/2,rz:cos(a)*.12,rx:-sin(a)*.12},7);add(new T.LatheGeometry(L,16),j%2?0x5affc8:0x2fcfa4,{x:cos(a)*r*1.12,z:sin(a)*r*1.12,y:h-.02,rz:cos(a)*.12,rx:-sin(a)*.12})}}
  if(k=='lantern'){b.cyl(.045,.07,3.0,0x4a261a,{t:W,y:1.5},8);b.cyl(.13,.17,.16,0x7a6a58,{t:S,y:.06},10);b.box(.055,.06,.74,0x4a261a,{t:W,y:2.92,z:.30});b.box(.04,.04,.42,0x4a261a,{t:W,y:2.76,z:.16,rx:-.8});b.cyl(.006,.006,.22,0x2a1a12,{y:2.80,z:.55},4);const g=new T.SphereGeometry(.30,28,14),p=g.attributes.position;for(let n=0;n<p.count;n++){const a=Math.atan2(p.getZ(n),p.getX(n)),k=1+.035*Math.cos(a*14);p.setXYZ(n,p.getX(n)*k,p.getY(n)*.86,p.getZ(n)*k)}g.computeVertexNormals();shade=g;for(const y of[2.17,2.67])b.cyl(.13,.13,.05,0xe2b04a,{t:GI,y,z:.55},18);for(let j=0;j<7;j++)b.cyl(.007,.007,.24,0xd9a441,{x:cos(j*.9)*.03,y:2.04,z:.55+sin(j*.9)*.03},4)}
  if(k=='ore'){for(let j=0;j<6;j++){const a=j*1.15+i,g=new T.DodecahedronGeometry(j?.12+.05*(j%3):.30,1),p=g.attributes.position;for(let n=0;n<p.count;n++){const h=Math.sin(p.getX(n)*37+j)*Math.sin(p.getY(n)*41)*Math.sin(p.getZ(n)*31+i);const k=1+h*.16;p.setXYZ(n,p.getX(n)*k,p.getY(n)*k,p.getZ(n)*k)}g.computeVertexNormals();add(g,j?0x4a403a:0x6a4a36,{t:3,x:cos(a)*(j?.36+.05*(j%2):0),z:sin(a)*(j?.36:0),y:j?.05:.20})}for(let j=0;j<6;j++){const a=j*1.05;add(new T.OctahedronGeometry(.055+.02*(j%3),0).scale(1,2.1,1),0xffa040,{x:cos(a)*.17,z:sin(a)*.17,y:.34+.05*(j%2),rx:sin(a)*.6,rz:-cos(a)*.6})}}
  const geo=b.geo();if(shade)geo.userData.shade=shade;return geo}
 st(q){return this.x.sv().sq[q.id]||null}
 rel(k){return this.x.sv().rl.includes(k)}
 can(o){const s=this.st(o.q);return !!(s&&s.s==1&&!s.g.includes(o.i))}
 done(){return SIDE.filter(q=>{const s=this.st(q);return s&&s.s==3}).length}
 // ---------- คุยกับผู้ฝากเรื่อง ----------
 speak(q){const X=this.x,sv=X.sv(),s=this.st(q);
  if(!s)return X.talk(q.who,q.a,()=>{sv.sq[q.id]={s:1,g:[]};sv.trk=q.id;X.save();this.sync();X.S.cue('page');X.banner(q.n,q.w,4600);X.obj()});
  if(s.s==1)return X.talk(q.who,[q.w+(q.k=='order'?'':` (${this.num(q)}/${this.tot(q)})`)]);
  if(s.s==2)return X.talk(q.who,q.b,()=>this.reward(q));
  X.talk(q.who,['ขอบใจนะ… ตอนนี้เงียบสงบดีแล้ว'])}
 // ชาวบ้านที่มีร้านอยู่แล้ว: มีเรื่องฝากก็พูดก่อน ไม่มีค่อยเปิดร้าน
 local(k){const q=SIDE.find(q=>q.near==k),s=this.st(q);if(s&&(s.s==3||s.s==1&&this.ask===q.id))return false;this.ask=q.id;this.speak(q);return true}
 tot(q){return q.k=='kill'?q.num:q.pts.length}num(q){const s=this.st(q);return !s?0:s.s>1?this.tot(q):q.k=='kill'?s.n||0:s.g.length}
 reward(q){const X=this.x,sv=X.sv(),R=RELIC[q.r];sv.sq[q.id]={s:3};if(!sv.rl.includes(q.r))sv.rl.push(q.r);if(q.r=='bag'){sv.pmax=min(9,sv.pmax+1);sv.pot=sv.pmax}if(q.r=='ore')sv.wpn=min(9,sv.wpn+1);if(q.r=='coal')X.fight.hp+=25;X.fight.gain(q.soul);if(sv.trk==q.id)sv.trk='';X.save();this.sync();X.S.sfx('ok');X.S.cue('page');X.relic(R[0],R[1],q,this.done(),SIDE.length);X.obj()}
 full(q){const X=this.x,s=this.st(q);s.s=2;s.g=[];this.sync();X.save();X.S.sfx('ok');X.S.gong(0,.3);const g=this.giver(q);X.banner(q.n,'ครบแล้ว กลับไปหา'+q.who,4200);this.clock(null);X.obj()}
 clock(q){this.run=q?{q,t:q.time}:null;const e=document.getElementById('race');if(!q&&!this.x.race())e.hidden=true}
 take(o){if(!this.can(o))return;const X=this.x,q=o.q,s=this.st(q),P=o;
  if(q.k=='order'){if(q.ord[s.g.length]!=o.i){s.g=[];X.save();X.S.sfx('bad');X.toast('จารึกดับลง ลองนึกคำใบ้ใหม่ ตะวันขึ้น ลมหนาว ตะวันลับ แล้วทะเล',5200);return this.sync()}}
  s.g.push(o.i);
  const count=s.g.length,complete=count>=q.pts.length;
  if(complete)this.full(q);
  else{
    this.sync();X.save();X.obj();
    X.toast(`${q.n} ${count}/${q.pts.length}`);
  }
  X.S.sfx('pick');
  if(q.k=='order'||q.k=='light')X.S.gong(count,.18);
  X.burst(o.x,o.y+1,o.z,q.col);
  if(q.k=='light'&&count===1&&!complete)this.clock(q);
 }
 kill(k){const X=this.x;for(const q of SIDE)if(q.k=='kill'&&q.f==k){const s=this.st(q);if(!s||s.s!=1)continue;s.n=(s.n||0)+1;X.save();if(s.n>=q.num)this.full(q);else X.toast(`${q.n} ${s.n}/${q.num}`);X.obj()}}
 giver(q){if(q.g)return{x:q.g[1],z:q.g[2]};const n=this.x.npcs.find(n=>n.k==q.near&&!n.gh);return n?{x:n.x,z:n.z}:{x:0,z:0}}
 // ---------- แสดงของตามสถานะ ----------
 sync(){let n=0;const A=this.gl.geometry.attributes,c=new T.Color();for(const o of this.it){const s=this.st(o.q),on=this.can(o),lit=!!(s&&(o.q.k!=='get'||o.q.keep)&&(s.s>1||s.g.includes(o.i)));
    // Three.js skips only visible === false. An absent keep flag used to yield undefined.
    o.m.visible=on||lit;o.b.visible=on;
    if(o.shade)o.shade.userData.setLit(lit);
    if(o.q.it==='pearl'){
      for(const node of [o.m,o.b]){
        if(!on)node.removeFromParent();
        else if(!node.parent)this.x.scene.add(node);
      }
    }
    if((on||lit)&&n<A.position.count){const h={flag:1.6,lamp:1.05,stone:1.72,pearl:.2,herb:.3,lantern:2.42,ore:.3}[o.q.it],dz=o.q.it=='lantern'?.55:0,r=o.i*1.7;A.position.setXYZ(n,o.x+sin(r)*dz,o.y+h,o.z+cos(r)*dz);c.set(o.q.col).multiplyScalar(lit?1.3:.55);A.color.setXYZ(n,c.r,c.g,c.b);n++}}
  A.position.needsUpdate=A.color.needsUpdate=true;this.gl.geometry.setDrawRange(0,n);this.gl.visible=n>0}
 // จุดหมายของเควสที่กำลังตาม
 track(){const X=this.x,sv=X.sv(),q=SIDE.find(q=>q.id==sv.trk);if(!q)return null;const s=this.st(q),P=X.P.pos;if(!s||s.s>1){if(s&&s.s==3){sv.trk='';return null}return{t:q.n,s:s?'กลับไปหา'+q.who:'ไปคุยกับ'+q.who+' ที่'+q.m,p:this.giver(q)}}
  let b=null,m=1e9;if(q.k=='order'){const c=this.it.filter(o=>o.q==q);b=c.length?{x:680,z:-362}:null}else if(q.k=='kill'){for(const f of X.fight.foes)if(f.k==q.f&&f.hp>0){const d=hypot(f.pos.x-P.x,f.pos.z-P.z);if(d<m&&d<140){m=d;b=f.pos}}if(!b)for(const[x,z]of q.pts){const d=hypot(x-P.x,z-P.z);if(d>12&&d<m){m=d;b={x,z}}}}else for(const o of this.it)if(o.q==q&&!s.g.includes(o.i)){const d=hypot(o.x-P.x,o.z-P.z);if(d<m){m=d;b=o}}
  return{t:`${q.n} (${this.num(q)}/${this.tot(q)})`,s:q.w,p:b&&{x:b.x,z:b.z}}}
 marks(){return SIDE.filter(q=>{const s=this.st(q);return !s||s.s==2}).map(q=>({...this.giver(q),q,back:!!this.st(q)}))}
 tick(dt){const X=this.x,P=X.P.pos,F=X.fight;this.gl.material.size=1.35+.25*sin((this.t+=dt)*3);
  if(this.run){const r=this.run,e=document.getElementById('race');r.t-=dt;if(r.t<=0){const s=this.st(r.q);s.g=[];X.save();X.S.sfx('bad');X.toast('ลมพัดประทีปดับหมด เริ่มจุดใหม่ได้เลย');this.clock(null);this.sync();X.obj()}else{e.hidden=false;const t=`ประทีป ${this.st(r.q).g.length}/${r.q.pts.length} · ${Math.ceil(r.t)} วินาที`;if(e.textContent!=t)e.textContent=t}}
  if((this.n=(this.n||0)-dt)>0)return;this.n=1;
  // เควสล่าปอบ: เรียกมาทีละตัวเมื่อเข้าใกล้
  for(const q of SIDE)if(q.k=='kill'&&!q.camp){const s=this.st(q);if(!s||s.s!=1||this.w)continue;const live=F.foes.filter(f=>f.sq==q.id&&f.hp>0);if(live.length>=min(2,q.num-(s.n||0)))continue;const p=q.pts.map(p=>[p,hypot(p[0]-P.x,p[1]-P.z)]).filter(p=>p[1]<62&&p[1]>9&&!live.some(f=>hypot(f.home.x-p[0][0],f.home.z-p[0][1])<4)).sort((a,b)=>a[1]-b[1])[0];if(p){this.w=1;F.spawn(q.f,p[0][0],p[0][1],Math.random()*6).then(f=>{this.w=0;if(f){f.sq=q.id;f.minion=1}})}}}
}
