import {startWebGL2} from './gpu-start.js?v=3611';
import {applyBoatSurface} from './ashen-swell.js?v=3614';
import {buildSiam,destination} from './siam.js';
import {loadLand,groundCover,prepareCover} from './scenery.js';
import {inspect as inspectAvatar,releaseAvatar,limit as avatarLimit} from './character-file.js?v=1';
import * as T from './three.module.min.js';
import * as W from './world.js';
import * as M from './models.js';
import * as S from './audio.js';
import * as PB from './pbr.js';
import * as SITE from './site.js';
import * as PL from './places.js';import * as LA from './lm-a.js';import * as LB from './lm-b.js';
import {Fight,FIRES,CHESTS} from './fight.js';
import {HERO,ORDER as HO} from './heroes.js';
import {FOE,BOSSES} from './foes.js';
import {load as loadA,unload as unloadA,Actor,preloadCharacter} from './chr.js';
import {Serpent,NR,napeOf,CY} from './serpent.js';
import {swim,ride} from './beast.js';import {Mounts,bpin} from './mounts.js';import {Fowl} from './fowl.js';import * as ASH from './ash.js';import {Deep,PIT} from './deep.js';import {ox,oxFar as oxF,buffalo} from './ox.js';
const oxFar=(g,k)=>oxF(g,cam.position,k);
import {HeroShadow} from './hs.js';import {Mixer,loadMot,lib} from './motion.js';import {Persona} from './persona.js';
import * as SW from './solid.js';import {Contact} from './contact.js';import * as NA from './nature.js';import * as SK from './sky.js';import {Lod,steps} from './lod.js';import * as RT from './roots.js';import * as SC from './scan.js';import {glider,KNAME,KU,ktip3} from './kites.js';import {FlyFX} from './flyfx.js';import {LITE,FELL,lost,reset,mb,lean as slim_} from './lite.js';import {Light} from './light.js';import {ico,mk,dress,pin} from './icon.js';import {Cine} from './cine.js';import {Quest,SIDE,RELIC,silkLamp} from './quest.js';import {Story,CH as CHP,chapter,LAST,WIND} from './story.js';
const lod=new Lod();let lodK=1;
const {clamp,lerp,ss,terrainH,G}=W,$=i=>document.getElementById(i),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),TAU=Math.PI*2;
const angD=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d},damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
const KEY='ashen-world-v1';const NEW={hero:'kael',vit:0,wpn:0,pot:3,pmax:3,soul:0,en:0,bf:[0,14],ch:[],bk:[],last:14,drop:null,nk:0,end:0,kinds:{},chp:0,sq:{},trk:'',rl:[],bag:[],eq:{},gid:0,pit:0,ng:0,cmx:0};let sv={...JSON.parse(JSON.stringify(NEW)),f:[],s:[],p:[],b:[],q:{},rev:[],t:7.2,kite:0,mute:0,q3:-1,fin:0,pos:null,ez:0,soft:0,cam:1,tips:[]};
const record=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
function validItem(o){
  return record(o)&&Number.isSafeInteger(o.i)&&['w','a','c'].includes(o.s)&&
    Number.isInteger(o.r)&&o.r>=0&&o.r<=3&&typeof o.n==='string'&&record(o.a)&&
    Object.entries(o.a).every(([k,v])=>['atk','hp','crit','def','en','soul','leech','ctr'].includes(k)&&Number.isFinite(v));
}
function validSave(q){
  return record(q)&&!Object.hasOwn(q,'__proto__')&&
    ['soul','pot','pmax','vit','wpn','en','t'].every(k=>!(k in q)||Number.isFinite(q[k])&&q[k]>=0)&&
    ['s','f','b','ch','rev','bk','p','bf','bag','rl','tips'].every(k=>!(k in q)||Array.isArray(q[k]))&&
    ['sq','eq','q','kinds'].every(k=>!(k in q)||record(q[k]))&&
    (!q.bag||q.bag.every(validItem))&&
    (!('hero' in q)||typeof q.hero==='string'&&Object.hasOwn(HERO,q.hero))&&
    (q.pos==null||Array.isArray(q.pos)&&q.pos.length===3&&q.pos.every(Number.isFinite))&&
    (q.drop==null||Array.isArray(q.drop)&&q.drop.length===4&&q.drop.every(Number.isFinite))&&
    (q.q3==null||Number.isInteger(q.q3)&&q.q3>=-1&&q.q3<=3);
}
let noSave=0,saveWarned=false,damaged=null;
try{
  const raw=localStorage.getItem(KEY);
  if(raw!==null){
    damaged=raw;
    const state=JSON.parse(raw);
    if(validSave(state)){Object.assign(sv,state);damaged=null;}
  }
}catch{}
function save(){return persist(sv)}
function persist(data){
  if(noSave)return false;
  try{
    // Preserve an unreadable save before allowing a fresh one to take its place.
    if(damaged!==null){
      localStorage.setItem(KEY+'-backup-'+Date.now(),damaged);
      damaged=null;
      toast('พบข้อมูลเซฟเสีย เก็บสำเนาเดิมไว้ในเครื่องแล้ว',5500);
    }
    localStorage.setItem(KEY,JSON.stringify(data));return true
  }
  catch{if(!saveWarned){saveWarned=true;toast('บันทึกไม่ได้ พื้นที่อาจเต็ม กรุณาส่งออกเซฟจากเมนู',6000)}return false}
}
const touch=matchMedia('(pointer:coarse)').matches,Q=LITE?0:sv.q3>=0?Math.min(2,sv.q3):touch?1:2,PH=!LITE&&sv.q3==3;

const safeBoot=new URLSearchParams(location.search).get('safe')==='1';
const iosGPU=/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
const R=(()=>{
  try{return startWebGL2($('cv'),T.WebGLRenderer,{mobile:touch||iosGPU,safe:safeBoot})}
  catch(error){
    window.__stuck?.(safeBoot?'เครื่องหรือเบราว์เซอร์นี้เปิด WebGL 2 ไม่ได้ ลองเปิด Safari โดยตรงและปิดแท็บอื่นก่อน':'เปิดภาพ 3 มิติไม่ได้ ลองโหมดเบา (ไม่ลบเซฟ) หรือเปิดใน Safari/Chrome โดยตรง');
    throw error;
  }
})();
function targetRatio(){
  const pixels=PH?5400000:[1100000,1650000,2950000][Q];
  return Math.min(devicePixelRatio||1,PH?3:[1.15,1.65,2][Q],Math.sqrt(pixels/Math.max(1,innerWidth*innerHeight)));
}
let pr=targetRatio();R.setPixelRatio(pr);
R.toneMapping=T.NoToneMapping;R.outputColorSpace=T.LinearSRGBColorSpace;R.info.autoReset=true;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
// วาดของใกล้ก่อน พื้นดินและฟ้าทีหลังสุด: จุดที่ถูกบังไม่ต้องคิดแสงซ้ำ
R.setOpaqueSort((a,b)=>a.groupOrder-b.groupOrder||a.renderOrder-b.renderOrder||a.z-b.z||a.id-b.id);
const scene=new T.Scene();scene.fog=new T.FogExp2(0xffffff,1/1500);const cam=new T.PerspectiveCamera(58,1,.25,5200);cam.layers.enable(3);
const hemi=new T.HemisphereLight(0xffffff,0x8a8a60,1),sun=new T.DirectionalLight(0xffffff,3);sun.castShadow=true;sun.shadow.mapSize.setScalar(PH?4096:[1024,1536,2048][Q]);const SB=PH?70:[38,48,62][Q];Object.assign(sun.shadow.camera,{left:-SB,right:SB,top:SB,bottom:-SB,near:10,far:420});sun.shadow.bias=-.0006;sun.shadow.normalBias=.09;scene.add(hemi,sun,sun.target);
const post=Q>0?new PB.Post(R,PH?3:Q):null;
// เงาแดดคิดใหม่เฟรมเว้นเฟรมบนมือถือ (ตอน 60 เฟรม) ลดงานการ์ดจอโดยตาไม่เห็นความต่าง
let shf=0;R.shadowMap.autoUpdate=false;
const HSM=Q>0?new HeroShadow(R,PH?3:Q):null;let hld=null;
const draw=()=>{prepareCover(cam);if(HSM&&playing&&fight&&fight.h&&hld){fight.h.uO.value=1;HSM.render(fight.h,fight.h.g.position,hld)}shf^=1;R.shadowMap.needsUpdate=Q>1||half||!playing||cine&&cine.on||shf==1;sky.position.copy(cam.position);post?post.render(scene,cam,tm):R.render(scene,cam)};
let szk='';const size=()=>{const w=innerWidth,h=innerHeight,k=w+'x'+h+'@'+pr;if(k==szk||!w||!h)return;szk=k;R.setSize(w,h,false);post&&post.size(w*pr,h*pr);cam.aspect=w/h;cam.fov=w<h?68:58;cam.updateProjectionMatrix()};{let t=0;const later=()=>{clearTimeout(t);t=setTimeout(()=>{gstep(gvl);size()},160)};addEventListener('resize',later);addEventListener('orientationchange',()=>{later();setTimeout(size,700)})}size();

// ---------- สถานะ ----------
const P={pos:V(0,20,500),vel:V(),yaw:Math.PI,mode:'ground',st:100,spd:15,bank:0,jumpT:0,gT:0,anim:0,ride:null,tired:false};
const C={yaw:Math.PI,pitch:.22,dist:6.5,look:9,pos:V(),tgt:V()};
const inp={x:0,y:0,jump:false,run:false,use:false,k:{}};
let updateSiam=null;
let tm=0,paused=true,playing=false,dlg=null,race=null,boost=0,nagaT=-1,nagaOn=false,ending=false;
let MT=null,FW=null;const SM=[],plats=[],cols=[],acts=[],lamps=[],updr=[],spin=[],inst=(geo,list,mat=M.MAT,sh=true)=>{const m=new T.InstancedMesh(geo,mat,list.length),o=new T.Object3D();list.forEach((e,i)=>{o.position.set(e[0],e[1],e[2]);o.rotation.set(e[5]||0,e[3]||0,0);o.scale.setScalar(e[4]||1);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.castShadow=sh;m.receiveShadow=sh;m.computeBoundingSphere();scene.add(m);SM.push(m);return m};
const put=(geo,x,y,z,ry=0,s=1,mat=M.MAT)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.y=ry;m.scale.setScalar(s);m.castShadow=m.receiveShadow=true;scene.add(m);SM.push(m);return m};
const maxSt=()=>100+sv.f.length*5+(sv.rl&&sv.rl.includes('pearl')?20:0);
const lit=i=>sv.s.includes(i);

// ---------- ข้อมูลโลก ----------
const F=W.FLAT;
const ISL=[[95,-775,322,13],[215,-725,342,15],[345,-655,356,15],[480,-590,376,34]];
const SHR=[{n:'ศาลลมทุ่งขั้นบันได',x:F.s1[0],z:F.s1[1],h:'ปีนขึ้นศาลบนเนินทางตะวันออกของหมู่บ้าน แล้วสั่นระฆังลม'},{n:'ศาลลมอ่าวเขาปูน',x:760,z:800,h:'แตะกระดิ่งบนยอดเขาหินปูนให้ครบ 3 ลูก แล้วสั่นระฆังที่เกาะกลางอ่าว'},{n:'ศาลลมป่าบัว',x:-800,z:250,h:'จุดโคม 4 สีให้ถูกลำดับ คำใบ้อยู่ที่แผ่นหินริมบึง'},{n:'ศาลลมผาแดง',x:930,z:-250,h:'ร่อนว่าวผ่านห่วงลมให้ครบก่อนหมดเวลา'},{n:'ศาลลมเหนือเมฆ',x:480,z:-590,y:376,h:'ขึ้นยอดเขาหิมะ แล้วร่อนตามเกาะลอยฟ้าไปให้ถึงศาล'}];
const PLACES=[['หมู่บ้านทุ่งลม',0,470,70],['ทะเลสาบวังนาค',0,-40,170],['เกาะฆ้องนาค',0,-40,26,1],['บึงบัวหลับ',-720,140,75],['ศาลาริมป่า',-560,60,24],['ที่ราบผาแดง',560,-120,40],['ยอดผาแดง',930,-250,24],['ค่ายตีนเขา',-70,-395,26],['ยอดเขาหิมะ',-60,-700,24],['อ่าวเขาปูน',760,800,60],['หมู่เขาหินตะวันตก',-1110,580,130],['ศาลลมเหนือเมฆ',480,-590,40],['เยาวราชเก่า',122,484,40],['สะพานเหล็กเจ้าพระยา',177,180,42],['ลานปราสาทราชันเงา',-215,700,52],['ป่าเจดีย์เถ้า',-262,440,38],['ลานศิลาตะไคร่',-930,-40,38],['สันเขาหิมะเถ้า',-270,-650,36],['ลานลาวา',800,40,38],['มหาปราการจม',20,-1070,64],['ลานพิสูจน์วิญญาณ',262,512,26]];
const QSPOT=[[-88,762],[-12,768],[-102,816],[-690,-172],[-718,-170],[-738,-200],[-716,-231],[-686,-230],[727,-360],[676,-405],[633,-364],[682,-316],[562,1092],[528,1116],[566,1141],[604,1128],[-862,316],[-906,328],[-922,372],[-882,398],[-842,382],[58,522],[214,452],[170,540],[-27,829],[-650,-199],[158,-470],[690,-396],[595,1096],[-872,352],[578,-66],[104,479],[143,483],[5,456]];
const KB=[[620,690],[905,700],[700,960]];
const LC=[['แดง',0xff4a3a],['ขาว',0xfff4e0],['ทอง',0xffb820],['คราม',0x4a78ff]],ORDER=[2,0,3,1];let seq=[];
const landY=(x,z)=>Math.max(terrainH(x,z),0);
const peakNear=(x,z,r)=>{let b=[x,z,-99];for(let a=0;a<TAU;a+=.3)for(let q=0;q<=r;q+=5){const X=x+Math.cos(a)*q,Z=z+Math.sin(a)*q,h=terrainH(X,Z);if(h>b[2])b=[X,Z,h]}return b};
const feathers=[],piers=[],npcs=[],fl=[];let ring3=[],birds,naga,fire,sky,water,rain,terr,forest,grass,glow,lampM,updM,streak,skyLan,kite,scarf,hero,beams=[],bells=[],kbells=[],clouds,flw=null,wave,fight=null,storm=0;

function interact(x,y,z,r,label,fn,cond){acts.push({x,y,z,r,label,fn,cond})}
function lampAt(x,y,z,c=0xffb45a){lamps.push([x,y,z,c])}

// ปั้นโลกเป็นช่วงสั้น ๆ คั่นให้เบราว์เซอร์วาดหน้าเปิดได้ ภาพจึงไม่ค้างตอนโหลด
let yn=0;const Y=()=>{if(++yn%7==0)thin();return W.tick()},thin=()=>{try{slim_(scene,R,cam)}catch(e){console.warn('slim',e)}};
async function build(){
  const rr=W.rng(9);G.uNoise.value=W.noiseTex();
  terr=new W.Terrain(scene,Q);NA.grassMaps();LMP=new Light(R,G,SB,Q);{const S=PH?92:[44,54,70][Q],ga=(m,span,shift,density)=>{if(!m)return;scene.add(m);if(span)groundCover(m,span,shift,density)};grass=NA.makeGrass(PH?13000:[2400,3300,7000][Q],S,Q);ga(grass,S,.34,true);ga(NA.makeGrass(PH?6200:[1700,3400,5200][Q],S*2.4,Q,[S*.42,S*.62]),S*2.4,.30,true);
    // ใบหญ้าจริง ใบไม้ร่วง กรวด ไม้พื้นล่าง
    ga(NA.makeBlades(PH?9000:[900,2700,5200][Q],PH?34:[17,23,28][Q],13,Q),PH?34:[17,23,28][Q],.36);ga(NA.makeFallen(PH?1500:[260,620,1000][Q],PH?34:[20,24,30][Q]));ga(NA.makePebbles(PH?1100:[160,420,760][Q],PH?30:[16,20,26][Q]),PH?30:[16,20,26][Q],.36);ga(NA.makeUnder(PH?1700:[260,620,1100][Q],PH?120:[60,84,104][Q],Q),PH?120:[60,84,104][Q],.36)}sky=SK.makeSky();scene.add(sky);water=SK.makeWater(Q);scene.add(water);rain=SK.makeRain(Q);scene.add(rain);
  // หมู่บ้าน
  await Y();const HL=[],vx=0,vz=470,HS=[[-24,-16,.6],[22,-20,-.5],[-34,12,1.4],[33,10,-1.3],[-16,34,2.7],[20,36,-2.8]];
  HS.forEach((h,i)=>{const x=vx+h[0],z=vz+h[1],y=terrainH(x,z);put(M.house(i),x,y,z,h[2]);cols.push([x,z,3.6,y+6]);HL.push([x+Math.sin(h[2])*5.6+Math.cos(h[2])*3.4,z+Math.cos(h[2])*5.6-Math.sin(h[2])*3.4,h[2]])});
  await Y();{const x=-70,z=560,y=terrainH(x,z)-.2;put(M.temple(),x,y,z,1.9);cols.push([x,z,6.5,y+15]);plats.push({x,z,r:11,top:y+1.75});put(M.chedi(18),x-24,terrainH(x-24,z+18)-.3,z+18);cols.push([x-24,z+18,5,y+18]);for(let i=0;i<4;i++)HL.push([x+Math.cos(i*1.57+.78)*15.2,z+Math.sin(i*1.57+.78)*15.2,i*1.57+.78])}
  await Y();const poles=[],flag=[[],[],[]];const lp=(x,z,a=0)=>{const y=terrainH(x,z);if(y<.6)return;poles.push([x,y,z,a]);lampAt(x+Math.cos(a)*.75,y+2.55,z-Math.sin(a)*.75)};
  await Y();for(const l of HL)lp(...l);
  for(let i=0;i<7;i++){const a=i/7*TAU+.3;lp(vx+Math.cos(a)*17,vz+Math.sin(a)*17,a)}
  for(const p of [[-26,340],[-55,240],[-180,128],[-320,80],[-460,66],[120,258],[235,118],[330,8],[-222,-60],[-186,-230],[-130,-330],[80,556],[130,610]])lp(p[0]+4,p[1],rr()*6);
  for(let i=0;i<26;i++){const s=[[0,470,40],[185,665,16],[-70,-395,17],[-560,60,14],[560,-120,14],[0,-40,20]][i%6],a=rr()*TAU,x=s[0]+Math.cos(a)*s[2],z=s[1]+Math.sin(a)*s[2],y=terrainH(x,z);if(y>1)flag[i%3].push([x,y-.2,z,rr()*6])}
  await Y();[0xe2402c,0xffb52e,0x2a9db0].forEach((c,i)=>flag[i].length&&inst(M.flagPole(c),flag[i]));
  await Y();for(const s of['sala','camp','mesa']){const f=F[s];put(M.sala(),f[0],f[3]-.05,f[1],rr()*6);plats.push({x:f[0],z:f[1],r:3.4,top:f[3]+.45});lampAt(f[0],f[3]+3.2,f[1])}
  // เกาะลอยฟ้า
  await Y();const ex=[];ISL.forEach((s,i)=>{put(M.skyIsle(s[3]*1.12,i+1),s[0],s[2],s[1]);plats.push({x:s[0],z:s[1],r:s[3]*1.04,top:s[2]+.06,sky:1});for(let k=0;k<(i==3?9:3);k++){const a=k*2.4+i,q=s[3]*(i==3?.8:.66);ex.push([s[0]+Math.cos(a)*q,s[2],s[1]+Math.sin(a)*q,k%3==1?2:3,.55+rr()*.3,a])}});
  await Y();{const tuft=new M.B();for(let i=0;i<7;i++){const a=i*.9,h=.3+(i%3)*.14;tuft.cone(.035,h,0x46582a,{x:Math.cos(a)*.16,z:Math.sin(a)*.16,y:h/2,rx:Math.sin(a)*.3,rz:-Math.cos(a)*.3,c2:0x98a058},3)}const fw=new M.B();fw.cyl(.012,.012,.36,0x5f9a38,{y:.18},4);for(let i=0;i<5;i++)fw.sph(.055,0xff8fb0,{x:Math.cos(i*1.257)*.06,z:Math.sin(i*1.257)*.06,y:.37,sy:.5,c2:0xffe0ea},5);fw.sph(.035,0xffd24a,{y:.39},5);
    const A=[],F2=[];ISL.forEach((s,i)=>{for(let k=0;k<s[3]*(i==3?26:20);k++){const a=rr()*TAU,q=Math.sqrt(rr())*s[3]*.98;if(i==3&&q<9)continue;(k%6?A:F2).push([s[0]+Math.cos(a)*q,s[2]+.04,s[1]+Math.sin(a)*q,rr()*6,.8+rr()*.9])}});inst(tuft.geo(),A,M.MAT,false);inst(fw.geo(),F2,M.MAT,false)}
  // ศาล
  await Y();const sg=M.shrine(),bg=M.bell(1.25),ug=new T.CylinderGeometry(3.2,3.2,260,20,1,true).translate(0,130,0);
  SHR.forEach((s,i)=>{s.y??=terrainH(s.x,s.z);const y=s.y;put(sg,s.x,y,s.z,i*.8);plats.push({x:s.x,z:s.z,r:6.6,top:y+1.05},{x:s.x,z:s.z,r:5,top:y+1.45},{x:s.x,z:s.z,r:7.9,top:y+.5});
    const b=put(bg,s.x,y+6,s.z);bells.push(b);b.userData.sw=0;
    const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{c:{value:new T.Color()},t:G.uTime,a:{value:.5}},vertexShader:'varying vec2 u;varying vec3 n,v;void main(){u=uv;vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=m.xyz;gl_Position=projectionMatrix*m;}',fragmentShader:'uniform vec3 c;uniform float t,a;varying vec2 u;varying vec3 n,v;void main(){float e=abs(dot(normalize(n),normalize(v)));gl_FragColor=vec4(c*pow(1.-u.y,1.4)*pow(e,2.5)*(.8+.2*sin(u.y*60.-t*3.))*a,1.);}'});
    const bm=new T.Mesh(ug,m);bm.position.set(s.x,y+1,s.z);bm.renderOrder=3;scene.add(bm);beams.push(bm);lamps.push([s.x,y+2.4,s.z,0x7af0d0,1]);
    interact(s.x,y+1.4,s.z,4.6,()=>i==3&&!lit(3)?'เริ่มร่อนผ่านห่วงลม':'สั่นระฆังลม',()=>ringShrine(i),()=>!lit(i)&&!race)});
  // กระดิ่งเขาปูน
  await Y();KB.forEach((k,i)=>{const b=peakNear(k[0],k[1],14),m=put(M.bell(1),b[0],b[2]+4.2,b[1]);const fr=new M.B();for(const x of[-1,1])fr.cyl(.12,.16,5,0x9c3426,{x,y:2.3},7);fr.box(3.2,.22,.26,0x9c3426,{y:4.7});fr.box(3.6,.1,.4,0xe9b040,{y:4.85});put(fr.geo(),b[0],b[2]-.4,b[1]);m.userData.sw=0;kbells.push({m,x:b[0],y:b[2],z:b[1]});
    interact(b[0],b[2]+1,b[1],3.2,'สั่นกระดิ่งเขา',()=>{if(!sv.b.includes(i))sv.b.push(i);save();m.userData.sw=1;S.gong(i*2);S.sfx('ring');toast(`กระดิ่งเขา ${sv.b.length}/3`);burst(b[0],b[2]+3,b[1],0xffd86a)},()=>!sv.b.includes(i))});
  // โคมสี่สี
  await Y();LC.forEach((c,i)=>{const a=i*1.25+.5,x=-800+Math.cos(a)*12.5,z=250+Math.sin(a)*12.5,y=terrainH(x,z),b=new M.B();b.cyl(.5,.7,1.3,0x9a9484,{y:.6},8);b.cyl(.75,.55,.25,0xb9b2a2,{y:1.3},8);put(b.geo(),x,y,z);// Keep the coloured paper outside the frame; the old scan enclosed it.
    const frame=new M.B();
    frame.cyl(.15,.33,.32,0x69482a,{y:1.55},10);
    for(const h of [1.73,2.41])frame.cyl(.22,.22,.065,0xdca644,{y:h},12);
    frame.cyl(.13,.49,.19,0x57412b,{y:2.54},8);
    frame.cyl(.025,.115,.22,0xdca644,{y:2.74},8);
    put(frame.geo(),x,y,z,a);
    const l=silkLamp(M.lantern(c[1]),c[1],.345);
    l.position.set(x,y+2.07,z);scene.add(l);c[2]=l;c[3]=l.position;
    cols.push([x,z,.7,y+1.5]);
    interact(x,y+1,z,2.6,'จุดโคมสี'+c[0],()=>lightLan(i),()=>!lit(2)&&!seq.includes(i)&&seq.length<4)});
  await Y();{const b=new M.B();b.box(1.8,2.3,.4,0x8e8879,{y:1,rx:-.12});b.box(1.4,1.7,.06,0xb9b2a2,{y:1.1,z:.23,rx:-.12});const x=-786,z=232,y=terrainH(x,z);put(b.geo(),x,y,z,.6);cols.push([x,z,.9,y+2]);interact(x,y+1,z,3,'อ่านแผ่นหิน',()=>talk('แผ่นหินโบราณ',['“ตะวันตื่นก่อนใคร ตามด้วยเลือดของแผ่นดิน”','“แล้วฟ้าค่ำจึงมาเยือน สุดท้ายคือดอกบัวขาวที่หุบบาน”']))}
  // ฆ้องนาค
  await Y();{const b=new M.B();for(const x of[-2.3,2.3]){b.cyl(.28,.36,6,0x9c3426,{x,y:3},9);b.sph(.4,0xe9b040,{x,y:6.2},9)}b.box(5.6,.4,.4,0x9c3426,{y:5.6});b.box(6.2,.16,.6,0xe9b040,{y:5.9});b.cyl(5,5.6,.6,0xb9b2a2,{y:.1},10);put(b.geo(),0,4,-40);const g=new M.B();g.lathe([[0,.34],[.4,.3],[.5,.12],[1.55,.1],[1.7,0],[1.6,-.2]],0xb07a2a,{rx:Math.PI/2,y:-2.55,c2:0xf0c860},26);for(const x of[-.75,.75]){g.cyl(.055,.055,1.25,0x5a4026,{x:x*1.02,y:-.55},7);g.add(new T.TorusGeometry(.26,.055,6,12),0x5a4026,{x:x*1.02,y:.12,ry:Math.PI/2},7);g.sph(.10,0xe9b040,{x:x*1.02,y:-1.12,z:.05},8)}const m=put(g.geo(),0,9.55,-40);m.userData.sw=0;SHR.gong=m;plats.push({x:0,z:-40,r:5.2,top:4.4});cols.push([-2.3,-40,.4,9],[2.3,-40,.4,9]);
    interact(0,5,-40,5,()=>sv.fin?'เรียกพญานาคมาขี่':sv.s.length<5?'ตีฆ้องนาค':'ปลุกพญานาค',hitGong,()=>P.mode!='naga'&&(nagaT<0||sv.fin))}
  // ท่าเรือ เดินหาชายฝั่ง
  await Y();const pier=(x,z,a)=>{let d=0;const dx=Math.sin(a),dz=Math.cos(a);while(d<800&&terrainH(x+dx*d,z+dz*d)>.7)d+=1;const X=x+dx*(d-3),Z=z+dz*(d-3);W.carve(X,Z,dx,dz,-1,18,.8,4.2,9);put(M.pier(18),X,0,Z,a);for(let i=0;i<18;i+=1.5)plats.push({x:X+dx*(i+.5),z:Z+dz*(i+.5),r:1.45,top:1.07});lp(X-dx*2+dz*2,Z-dz*2-dx*2,a);const bx=X+dx*17+dz*3.6,bz=Z+dz*17-dx*3.6;piers.push([bx,bz,a]);vehicle('boat',bx,0,bz,a)};
  await Y();pier(0,540,.25);pier(0,300,Math.PI);pier(775,815,.8);pier(-1000,250,-1.2);pier(780,120,.35);
  // สะพานไม้ชมเกาะตาปู ยื่นจากตีนผา มีเรือจอดปลายสะพาน
  await Y();{const a=-1.2366,dx=Math.sin(a),dz=Math.cos(a),X=624,Z=1087;for(let k=0;k<2;k++)put(M.pier(18),X+dx*18*k,0,Z+dz*18*k,a);for(let i=0;i<36;i+=1.5)plats.push({x:X+dx*(i+.5),z:Z+dz*(i+.5),r:1.45,top:1.07});const bx=X+dx*35+dz*3.6,bz=Z+dz*35-dx*3.6;piers.push([bx,bz,a]);vehicle('boat',bx,0,bz,a)}
  await Y();for(const[x,z]of[[14,452],[-545,80],[575,-100],[-50,-385]])vehicle('buf',x,terrainH(x,z),z,rr()*6);
  // ลมพยุง
  await Y();for(const u of[[52,440,7,85],[-130,150,9,90],[170,-190,9,120],[-600,120,8,95],[-880,200,8,100],[600,-60,9,130],[800,-60,9,150],[880,-180,8,175],[-150,-420,9,190],[60,-480,9,270],[-190,-600,9,362],[20,-740,8,385],[155,-752,9,392],[280,-690,9,406],[410,-625,9,424],[720,700,8,115],[840,860,8,120],[640,880,8,110],[1000,740,8,120],[820,500,8,100],[-1090,520,8,100],[205,625,7,105]])updr.push(u);
  await Y();{const g=new T.CylinderGeometry(1,1.15,1,22,1,true).translate(0,.5,0);updM=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{...G},vertexShader:'varying vec2 u;varying float d,ph,w,e;void main(){u=uv;w=uv.y;ph=instanceMatrix[3].x;vec3 p=position;p.xz*=.62+.55*uv.y;vec4 m=modelViewMatrix*instanceMatrix*vec4(p,1.);d=-m.z;e=abs(normalize((modelViewMatrix*instanceMatrix*vec4(normal.x,0.,normal.z,0.)).xyz).z);gl_Position=projectionMatrix*m;u.y*=length(instanceMatrix[1].xyz)/40.;}',
    fragmentShader:'uniform sampler2D uNoise;uniform float uTime,uNight,uRain;uniform vec3 uHor;varying vec2 u;varying float d,ph,w,e;void main(){vec2 q=vec2(u.x*2.+u.y*.5+ph,u.y);float n1=texture2D(uNoise,vec2(q.x,q.y*.40-uTime*.13)).r,n2=texture2D(uNoise,vec2(q.x*3.+n1*.5,q.y*.22-uTime*.24)).g;float sp=texture2D(uNoise,vec2(q.x*7.,q.y*3.-uTime*.55)).g;float b=smoothstep(.36,.78,n1)*(.30+.70*smoothstep(.38,.70,n2))*.36+smoothstep(.74,.80,sp)*.55*smoothstep(150.,40.,d);b*=smoothstep(0.,.05,w)*smoothstep(1.,.55,w)*smoothstep(.05,.75,e)*smoothstep(1.5,13.,d)*smoothstep(850.,260.,d)*(1.-uRain*.6);if(b<.004)discard;gl_FragColor=vec4(mix(mix(uHor,vec3(1.,.99,.95),.75),vec3(.45,.85,.85),uNight),b);}'});
    const m=new T.InstancedMesh(g,updM,updr.length),o=new T.Object3D();updr.forEach((u,i)=>{const y=landY(u[0],u[1])-1;o.position.set(u[0],y,u[1]);o.scale.set(u[2],u[3]-y,u[2]);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.frustumCulled=false;m.renderOrder=3;scene.add(m)}
  await Y();G.PL=await PL.build({scene,put,inst,plats,cols,lampAt:(x,y,z,c=0xffb45a)=>lamps.push([x,y,z,c,1]),F,ex});{const lc={scene,put,inst,plats,cols,lampAt:(x,y,z,c=0xffb45a)=>lamps.push([x,y,z,c,1]),F,ex,q:Q};G.LM=[];for(const m of[LA,LB]){await Y();try{G.LM.push(await m.build(lc))}catch(e){console.error('landmark',e);G.LM.push(null)}}}
  await Y();try{SITE.dress({scene,q:Q,ex,F,cols,put,pathD:W.pathD,B:M.B,MAT:M.MAT,houses:HS.map(h=>[vx+h[0],vz+h[1],h[2]]),avoid:[...CHESTS.map(q=>[q[0],q[1],3.5]),...FIRES.map(q=>[q[1],q[2],5]),[F.court[0],F.court[1],36],[F.prang[0]-16,F.prang[1]-12,6],[F.cita[0],F.cita[1],48]]})}catch(e){console.error('dress',e)}
  await Y();ASH.burnMap();let ashA=null;try{ashA=await ASH.build({scene,put,cols,F,q:Q,lampAt:(x,y,z,c=0xffb45a)=>lamps.push([x,y,z,c,1]),fires:G.PL.fires,avoid:[...CHESTS.map(q=>[q[0],q[1],4]),...FIRES.map(q=>[q[1],q[2],8]),...HS.map(h=>[vx+h[0],vz+h[1],11]),...SHR.map(s=>[s.x,s.z,12]),...KB.map(k=>[k[0],k[1],8]),...updr.map(u=>[u[0],u[1],u[2]+3]),...piers.map(p=>[p[0],p[1],24]),...poles.map(p=>[p[0],p[2],2.5]),...QSPOT.map(p=>[p[0],p[1],7]),[0,470,52],[-70,560,30],[-551,60,9]]})}catch(e){console.error('ash',e)}G.ASH=ashA;ASH.horizon(scene);ASH.motes(scene,Q);
  // ขนครุฑ
  await Y();const fs=[...W.KARST.slice(1).filter((_,i)=>i%2==0||i>14).map(k=>peakNear(k[0],k[1],12)),peakNear(-60,-700,6)];
  ISL.slice(0,3).forEach(s=>fs.push([s[0],s[1],s[2]]));const fr=W.rng(21);for(let t=0;fs.length<40&&t<900;t++){const x=(fr()-.5)*2300,z=(fr()-.5)*2300;if(terrainH(x,z)<6)continue;const b=peakNear(x,z,70);if(fs.every(f=>Math.hypot(f[0]-b[0],f[1]-b[1])>110))fs.push(b)}
  await Y();const fg=M.feather(),fm=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x8a5a10});W.patch(fm);fs.forEach((f,i)=>{const m=new T.Mesh(fg,fm);m.position.set(f[0],f[2]+1.7,f[1]);m.scale.setScalar(1.15);m.visible=!sv.f.includes(i);scene.add(m);feathers.push({m,i,got:!m.visible})});
  // หิน บัว
  const nb=cols.length;
  await Y();const RK=[],rk=[[],[],[]];for(let i=0;i<900;i++){const x=(rr()-.5)*2700,z=(rr()-.5)*2700,h=terrainH(x,z);if(h<-1.5||W.pathD(x,z)<7||Object.values(F).some(f=>Math.hypot(x-f[0],z-f[1])<f[2]+3))continue;const s=.4+rr()**3*2.6,ry=rr()*6,lw=W.lowH(x,z,s*1.05);if(h-lw>s*.62||RK.some(q=>Math.hypot(q[0]-x,q[1]-z)<(q[2]+s)*1.05))continue;const y=Math.min(h-.1*s,lw+.10*s);RK.push([x,z,s]);rk[i%3].push([x,y,z,ry,s]);if(s>1)cols.push([x,z,s*.95,y+s*.9])}{const E=rk.flatMap((l,k)=>{const u=[1.12,.92,1.55][k];return l.map(e=>[['b1','b2','b5'][k],[e[0],e[1]-.42*e[4],e[2],e[3],e[4]*u,(e[3]*7%1-.5)*.3,(e[3]*13%1-.5)*.3]])}),o={scene,SM};SC.cells(o,E.filter(e=>e[1][4]>1.7),150,22,520,5,()=>1);SC.cells(o,E.filter(e=>e[1][4]<=1.7),80,14,170,4,(k,e)=>e[4]>1.1)}

  await Y();const pads=[],lot=[];for(let i=0;i<420;i++){const a=rr()*TAU,q=Math.sqrt(rr())*85,x=-720+Math.cos(a)*q,z=140+Math.sin(a)*q;if(terrainH(x,z)>-.35)continue;const s=.6+rr()*1.1,p=[x,.05+rr()*.03,z,rr()*6,s];if(pads.some(q=>Math.hypot(q[0]-x,q[2]-z)<(q[4]+s)*1.03))continue;pads.push(p);if(pads.length%4==1)lot.push([x+s*.3,.03,z+s*.2,0,.8+rr()*.45])}inst(M.lotusPad(),pads,M.MAT,false);inst(M.lotus(),lot,M.MAT,false);
  await Y();
  updateSiam=buildSiam({scene,SM,Q,lampAt,interact,shop,P});
  forest=new W.Forest(scene,Q,ex,[...[-109,-90,-71,-52,-33].map(x=>[x,274,19]),[0,470,58],[-78,565,42],[185,665,22],[-800,250,26],[760,800,18],[930,-250,22],[0,-40,24],[-70,-395,20],[-560,60,16],[560,-120,16],[430,-70,18],[-60,-700,14],...updr.map(u=>[u[0],u[1],u[2]+3]),...fs.map(f=>[f[0],f[1],4]),...piers.map(p=>[p[0],p[1],20]),...FIRES.map(q=>[q[1],q[2],7]),...CHESTS.map(q=>[q[0],q[1],3]),...RK.filter(q=>q[2]>.8).map(q=>[q[0],q[1],q[2]*1.2+1]),[-551,60,9],...(ashA?ashA.keep:[]),...['yao','court','prang','moss','snow','lava','cita','br1','br2','lmSwing','lmSanphet','lmLuang','lmPhimai','lmMahathat'].map(k=>[F[k][0],F[k][1],F[k][2]+4])]);
  await Y();NA.coverMaps(W.CAN);
  await Y();inst(M.lampPost(),poles);
  await Y();const lg=M.lantern();{const o=lamps.filter(l=>!l[4]);SC.cells({scene,SM:[]},o.map(l=>['lamp',[l[0],l[1]-.30,l[2],l[0]+l[2],2.1]]),60,12,110,7);lampM=inst(steps(lg)[2],o.map(l=>[l[0],l[1]-.02,l[2],0,.24]),M.LAMP,false)}
  {const g=new T.BufferGeometry(),c=[];lamps.forEach(l=>{const k=new T.Color(l[3]);c.push(k.r,k.g,k.b)});g.setAttribute('position',new T.Float32BufferAttribute(lamps.flatMap(l=>l.slice(0,3)),3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));
    const cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d'),gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.25,'rgba(255,255,255,.45)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);G.dot=new T.CanvasTexture(cv);
    glow=new T.Points(g,new T.PointsMaterial({size:9,map:G.dot,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}));glow.frustumCulled=false;scene.add(glow)}
  const pts=(n,col,sz)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));const p=new T.Points(g,new T.PointsMaterial({size:sz,map:G.dot,color:col,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}));p.frustumCulled=false;scene.add(p);return p};
  await Y();fire=pts(70,0xd8ff7a,.5);fire.userData=[...Array(70)].map(()=>[rr()*60,rr()*60,rr()*9]);G.burst=pts(160,0xffd86a,.9);G.bv=[];
  // โคมลอยยามค่ำ
  await Y();skyLan=new T.InstancedMesh(M.lantern(0xff9a3a),M.LAMP,80);skyLan.frustumCulled=false;scene.add(skyLan);skyLan.userData=[...Array(80)].map(()=>[(rr()-.5)*260,rr()*170,(rr()-.5)*260+470,rr()*6]);
  // นก
  await Y();FW=new Fowl(scene,Q);
  // เมฆต่ำ
  await Y();{const g=new T.InstancedBufferGeometry();const q=new T.PlaneGeometry(1,1);g.index=q.index;g.attributes.position=q.attributes.position;g.attributes.uv=q.attributes.uv;const n=[60,110,170][Q],a=new Float32Array(n*4);for(let i=0;i<n;i+=5){const x=(rr()-.5)*3200,z=(rr()-.5)*3200,y=215+rr()*70;for(let k=0;k<5&&i+k<n;k++){a.set([x+(rr()-.5)*110,y+(rr()-.5)*14,z+(rr()-.5)*80,60+rr()*55],(i+k)*4)}}g.setAttribute('a',new T.InstancedBufferAttribute(a,4));g.instanceCount=n;
    clouds=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:G,vertexShader:'attribute vec4 a;uniform float uTime;varying vec2 u;varying float d,s;varying vec3 w;void main(){u=uv;s=a.x;vec3 p=a.xyz;p.x=mod(p.x+uTime*3.+1700.,3400.)-1700.;vec4 m=viewMatrix*vec4(p,1.);d=-m.z;m.xy+=position.xy*vec2(a.w*1.5,a.w*.72);w=p-cameraPosition;gl_Position=projectionMatrix*m;}',
      fragmentShader:'uniform sampler2D uNoise;uniform vec3 uHor,uZen,uSunGlow,uSunDir;uniform float uNight,uTime;varying vec2 u;varying float d,s;varying vec3 w;void main(){vec2 q=u*2.-1.;float r=length(q);float n=texture2D(uNoise,u*.45+s*.01+uTime*.002).r*.7+texture2D(uNoise,u*1.3+s*.02).g*.3;float a=smoothstep(1.,.25,r+(n-.5)*1.5)*.62*smoothstep(8.,70.,d)*smoothstep(1700.,900.,d)*smoothstep(35.,110.,cameraPosition.y);if(a<.004)discard;vec3 c=mix(mix(uHor,uZen,.35),mix(vec3(1.),uHor,.25),clamp(u.y*.9+n*.5-.1,0.,1.))*(1.-uNight*.72)+uSunGlow*.35*pow(max(dot(normalize(w),uSunDir),0.),3.);gl_FragColor=vec4(c,a);}'}));clouds.frustumCulled=false;clouds.renderOrder=2;scene.add(clouds)}
  // เส้นลม
  await Y();{const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,-.5,0,0,.5,0,1,-.5,0,1,.5,0],3));g.setIndex([0,1,2,1,3,2]);const n=36,a=new Float32Array(n*4);for(let i=0;i<n;i++)a.set([rr(),rr(),rr(),rr()],i*4);g.setAttribute('a',new T.InstancedBufferAttribute(a,4));g.instanceCount=n;streak=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{o:{value:V()},v:{value:V(0,0,1)},k:{value:0},t:G.uTime},vertexShader:'attribute vec4 a;uniform vec3 o,v;uniform float t;varying float x,f;void main(){vec3 s=vec3(34.,22.,34.);vec3 p=o+mod(a.xyz*s-o,s)-s*.5;vec3 d=normalize(v);p+=d*(position.x-.5)*(2.5+a.w*4.);vec3 sd=normalize(cross(d,cameraPosition-p));p+=sd*position.y*.035;x=position.x;f=smoothstep(17.,9.,length(p-o))*smoothstep(1.5,4.,length(p-cameraPosition));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',fragmentShader:'uniform float k;varying float x,f;void main(){gl_FragColor=vec4(1.,1.,1.,k*f*sin(x*3.14)*.5);}'}));streak.frustumCulled=false;streak.renderOrder=4;scene.add(streak)}
  await Y();wave=new T.Mesh(new T.TorusGeometry(1,.02,6,80).rotateX(Math.PI/2),new T.MeshBasicMaterial({color:0xaaffe6,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,fog:false}));wave.visible=false;scene.add(wave);
  // ห่วงลมผาแดง
  await Y();{const A=[[930,-250],[868,-205],[800,-168],[730,-150],[668,-120],[610,-86],[550,-62],[492,-60],[437,-68]];let y=terrainH(930,-250)+4;for(let i=1;i<A.length;i++){y=Math.max(y-(i>1?Math.hypot(A[i][0]-A[i-1][0],A[i][1]-A[i-1][1])*.05:9),landY(A[i][0],A[i][1])+9);const m=new T.Mesh(new T.TorusGeometry(5.6,.28,8,40),new T.MeshBasicMaterial({color:0xffc83a,transparent:true,opacity:.95}));m.position.set(A[i][0],y,A[i][1]);m.lookAt(A[i-1][0],y,A[i-1][1]);m.visible=false;scene.add(m);ring3.push(m)}}
  // ชาวบ้าน
  await Y();const npc=(n,k,x,z,a,fn,gh)=>{const y=terrainH(x,z)<-1?ground(x,z,900):gh?ground(x,z,terrainH(x,z)+1.6):terrainH(x,z)+Math.max(.004,PL.lift(x,z)),o={n,k,x,y,z,a,a0:a,t:rr()*9,A:null,gh};npcs.push(o);cols.push([x,z,.45,y+2]);interact(x,y+.6,z,3,'คุยกับ'+n,()=>fn(n))};
  const sign=(x,z,a,n,l)=>{const b=new M.B();b.cyl(.07,.09,1.9,0x4a3626,{t:6,x:-.6,y:.8},7);b.cyl(.07,.09,1.9,0x4a3626,{t:6,x:.6,y:.8},7);b.box(1.6,.75,.07,0x6d5238,{t:6,y:1.35});b.box(1.72,.08,.1,0x3a2a1c,{t:6,y:1.76});const y=terrainH(x,z);put(b.geo(),x,y,z,a);cols.push([x,z,.6,y+2]);interact(x,y+1,z,3,'อ่านป้าย',()=>talk(n,l))};
  await Y();npc('ยายจันทร์','granny',5,456,.2,n=>{const q=sv.q.food;if(!q)talk(n,['หนูเอ๊ย เถ้าจากปราการทางเหนือกลืนลมไปทั้งแผ่นดิน ฟ้าถึงได้หม่นอย่างนี้','ระฆังลมห้าแห่งเงียบไป พญานาคในทะเลสาบก็ถูกเถ้าครอบงำ ส่วนปีศาจออกมาเฝ้าลานเก่าทุกแห่ง','เอายานี่ไปดื่ม แล้วฝากห่อข้าวให้ขุนเดชช่างตีเหล็กที่เยาวราชเก่าด้วย เดินตามถนนไปทางตะวันออกจ้ะ'],()=>{sv.q.food=1;sv.pot=sv.pmax;save();toast('ได้รับห่อข้าวของยายจันทร์ และเติมยาเต็ม')});else talk(n,[q==1?'ขุนเดชอยู่ข้างทั่งเหล็ก ปลายถนนเยาวราชฝั่งตะวันออกจ้ะ':'ขุนเดชชมว่าแกงอร่อยใหญ่เลย','มา ยายเติมยาสมุนไพรให้เต็มขวด'],()=>{sv.pot=sv.pmax;S.sfx('ok');save();toast('เติมยาเต็มแล้ว')})});
  npc('ขุนเดช','det',142.6,482.6,-.9,n=>{if(sv.q.food==1)talk(n,['ห่อข้าวของแม่จันทร์นี่นา หิวพอดี','เอ้า ผ้าว่าวครามผืนนี้ให้ ตอนร่อนกดปุ่มพุ่งค้างแล้วปล่อย ว่าวจะเชิดหัวขึ้นได้อีก','ถ้ามีเถ้าวิญญาณเอามาให้ข้า ข้าจะตีอาวุธให้คมกว่าเดิม'],()=>{sv.q.food=2;sv.kite=1;setKite();save();S.sfx('ok');banner(KNAME(sv.hero,1),'ว่าวใหม่ รางวัลจากขุนเดช')});else if(!(quest&&quest.local('det')))shop('forge')});
  npc('สมชาย','somchai',104,479.4,.35,n=>{const q=sv.q.calf;if(!q)talk(n,['พี่ชาย เจ้าโตลูกควายของน้องผมหายไป เห็นว่าไปเล่นน้ำริมทะเลสาบฝั่งตะวันตก','พามันกลับมาส่งที่ร้านผมหน่อย ผมมีว่าวทองให้ ระหว่างนี้แวะซื้อของได้เลย'],()=>{sv.q.calf=1;save();toast('ตามหาเจ้าโตริมทะเลสาบ')});else if(q==1&&flw&&flw.g.position.distanceTo(P.pos)<18)talk(n,['เจ้าโต! กลับมาแล้ว!','เอาว่าวทองของพ่อไป ขอให้ตามลมให้เจอนะ'],()=>{sv.q.calf=2;sv.kite=2;setKite();flw.on=false;save();S.sfx('ok');banner(KNAME(sv.hero,2),'ว่าวใหม่ รางวัลจากสมชาย')});else if(!(quest&&quest.local('somchai')))shop('store')});
  await Y();sign(-62,-384,2.4,'ป้ายไม้ตีนเขา',['ทางขึ้นยอดเขา ตรงที่ลาดพอยืนได้แรงจะฟื้น','ไม่อยากปีน ให้ใช้เสาลมทางตะวันตกของค่าย บินวนอยู่ในนั้นจะลอยขึ้น แล้วร่อนต่อไปอีกเสา','จากยอดมองไปทางตะวันออก จะเห็นเกาะลอยต่อกันไปจนถึงศาล']);sign(-554,74,.6,'ป้ายไม้ศาลาริมป่า',['ในป่าบัวมีโคมสี่สี จุดให้ถูกลำดับระฆังจึงจะดัง คำใบ้อยู่ที่แผ่นหินริมบึง','ถัดไปทางตะวันตก มีผู้พิทักษ์ตะไคร่เฝ้าลานศิลา ระวังกำปั้นของมัน']);
  await Y();{const g=buffalo(1);let x=-190,z=60;for(let q=0;q<200&&terrainH(x,z)<2.5;q+=4)x-=4;if(sv.q.calf==2){x=98;z=476}g.position.set(x,terrainH(x,z),z);scene.add(g);flw={g,on:false,a:0};interact(x,0,z,3,'ลูบหัวเจ้าโต',()=>{flw.on=true;S.sfx('ok');toast('เจ้าโตเดินตามคุณแล้ว พาไปหาสมชายที่เยาวราช')},()=>sv.q.calf==1&&!flw.on);acts.at(-1).fol=g}
  // โลกแข็งจากรูปทรงจริง วงกลมกันชนที่มีของจริงคลุมแล้วไม่ใช้กับผู้เล่น
  await Y();try{G.SCN=await SC.dress({scene,SM,F,HS:HS.map(h=>[vx+h[0],vz+h[1],h[2]]),FIRES,CHESTS,piers,SHR,RK,cols,q:Q})}catch(e){console.error('scan',e)}
  await Y();try{await SW.build(SM);cols.forEach((c,i)=>c[4]=SW.covers(c[0],c[1],i<nb?c[2]*1.34+1:c[2],terrainH(c[0],c[1]),c[3]))}catch(e){console.error('solid',e)}SM.length=0;try{G.RT=await RT.build({scene,SW,cols,q:Q,
    // [x, z, รัศมีหาที่เกาะ, ขนาด, ความสูงกำแพงที่ต้องการ]
    spots:[[-84,812,4,1.05,5],[-24,812,4,1,6],[-78,801,5,1.05,5],[-98,790,6,1.1,7],[662,-374,5,1.25,11],[640,-345,5,1,5],[700,-398,5,1,5],[-690,-187,5,1,6],[-735,-215,6,1,6],[F.court[0]+30,F.court[1]+8,9,1.15,6],[F.court[0]-24,F.court[1]-22,9,1.1,6],[F.prang[0]+10,F.prang[1]-12,8,1.1,6]],
    ruins:[[-50,790,62,260,0],[-700,-200,52,170,0],[180,-520,48,150,0],[680,-360,56,220,2],[F.court[0],F.court[1],50,200,2],[F.prang[0],F.prang[1],36,120,2]]})}catch(e){console.error('roots',e)}try{lod.scan(scene)}catch(e){console.error('lod',e)}
  // ผู้เล่น
  await Y();hero=M.human({pack:1});hero.traverse(m=>{if(m.isMesh)m.visible=false});scene.add(hero);setKite();
  loadChar(null,1);
  await Y();naga=new T.Group();naga.visible=false;scene.add(naga);{const hd=new T.Object3D();naga.add(hd);naga.userData={head:hd,yaw:0}}if(sv.fin){nagaT=30;nagaOn=true}
  if(sv.pos){P.pos.set(...sv.pos)}else P.pos.set(-66,0,740);P.pos.y=Math.max(ground(P.pos.x,P.pos.z,P.pos.y+.6),0);SW.free(P.pos);C.yaw=P.yaw=sv.pos?Math.PI:.79;
  await Y();fight=new Fight({Q,sv,scene,cam,post,P,C,S,M,F,put,cols,interact,toast,banner,save,ground,burst,wdir,push,maxSt,dlg:()=>dlg,get over(){return ending},ult:f=>cine&&cine.ult(f),warp:()=>{SW.free(P.pos);terr.update(P.pos.x,P.pos.z,1e9);forest.update(P.pos.x,P.pos.z,terr);C.tgt.copy(P.pos).y+=1.5},onBoss,pr:()=>pr});cine=new Cine({fight,P,C,S,cam,scene,post,joy:()=>joyReset(),unfade:()=>{$('tf').classList.remove('on')}});
  story=new Story({lite:LITE,cine,fight,P,C,S,SHR,save,banner,obj,sv:()=>sv,score:m=>S.score(m),time:t=>{if(t==null)return sv.t;sv.t=t;if(LMP){LMP.last=null;LMP.i=0}},tp:(x,y,z,a)=>tp(x,y,z,a),ring:i=>{bells[i].userData.sw=1}});
  await Y();quest=new Quest({P,S,B:M.B,scene,put,interact,npc,npcs,fight,talk,toast,banner,burst,save,obj,sv:()=>sv,race:()=>race,floor:(x,z)=>Math.max(ground(x,z,Math.max(terrainH(x,z)+PL.lift(x,z),0)+1),.10),relic:(n,d,q,a,b)=>banner('ได้รับ'+n,`${d} · เควสเสริม ${a}/${b}`,5600,'r_'+q.r)});fight.c.kill=f=>quest.kill(f.k);deep=new Deep({fight,go:(x,y,z)=>{if(fight.boss){toast('หนีระหว่างสู้บอสไม่ได้');return}tp(x,y,z);C.yaw=P.yaw=Math.PI;panel();S.sfx('ok')},S,Q,interact,save,toast,banner,panel,sv:()=>sv,reload:()=>{noSave=1;location.reload()}});
  MT=new Mounts({rise,blockRide,P,C,sv,S,Q,scene,fight:()=>fight,ground,push,terrainH:(x,z)=>terrainH(x,z)+PL.lift(x,z),load:loadA,Actor,unload:unloadA,toast,banner,save,inp,acts,updr,cam,maxSt,prim:()=>fight.fx.prim,lodK:()=>lodK,paused:()=>paused,obj,close:()=>panel(),prep:o=>prep(o),busy:()=>!!(dlg||ending||race||TR||cine&&cine.on||fight.hp<=0||!playing||P.mode=='climb'||P.ride)});
  for(const k of['attack','skill','dodge','ult']){const f0=fight[k];fight[k]=function(...a){return MT&&MT.riding?MT.cmd(k):f0.apply(this,a)}}
  await Y();LMP.bake(scene,forest.all);terr.update(P.pos.x,P.pos.z,1e9);forest.update(P.pos.x,P.pos.z,terr);refresh()}
// ---------- ตัวละครของผู้เล่นเอง (.glb) เก็บในเครื่อง ----------
let deep=null;
let gl=null,avatarRev=0;
const fileNote=t=>{$('awFile').textContent=t};
const idb=(m,f)=>new Promise((r,j)=>{
 const o=indexedDB.open('ashen-world',1);
 o.onupgradeneeded=()=>o.result.createObjectStore('f');o.onerror=j;
 o.onsuccess=()=>{
  const db=o.result;
  try{const t=db.transaction('f',m),q=f(t.objectStore('f'));t.oncomplete=()=>r(q.result);t.onabort=j;t.onerror=j}
  catch(e){j(e)}finally{db.close()}
 }
});
function clearAvatar(){
 if(!gl)return;
 scene.remove(gl.w);gl.mx?.stopAllAction();releaseAvatar(gl.w);gl=null;
}
async function loadChar(buf,saved,rev=++avatarRev){
 let pending=null;
 try{
  if(saved){buf=await idb('readonly',s=>s.get('char'));if(!buf)return}
  if(rev!==avatarRev)return false;
  inspectAvatar(buf);
  const{GLTFLoader}=await import('./GLTFLoader.js');
  const g=await new GLTFLoader().parseAsync(buf.slice(0),''),o=pending=g.scene;
  o.updateMatrixWorld(true);
  const bx=new T.Box3().setFromObject(o),sz=bx.getSize(V());
  if(bx.isEmpty()||!sz.toArray().every(Number.isFinite)||sz.y<1e-6)throw Error('ขนาดโมเดลไม่ถูกต้อง');
  const k=1.68/sz.y,w=new T.Group(),pivot=new T.Group();
  pivot.scale.setScalar(k);pivot.position.set(-(bx.min.x+bx.max.x)/2*k,-bx.min.y*k,-(bx.min.z+bx.max.z)/2*k);
  pivot.add(o);w.add(pivot);
  o.traverse(m=>{if(!m.isMesh)return;m.castShadow=m.receiveShadow=true;m.frustumCulled=false;for(const a of[].concat(m.material)){a.fog=true;if(a.isMeshStandardMaterial)PB.addEnv(a)}});
  const mx=g.animations.length?new T.AnimationMixer(o):null,A={},find=(...n)=>{for(const q of n){const c=g.animations.find(a=>a.name.toLowerCase().includes(q));if(c)return mx.clipAction(c)}};
  if(mx){A.idle=find('idle','stand','breath')||mx.clipAction(g.animations[0]);A.walk=find('walk','run','jog')||A.idle;A.run=find('run','sprint','jog')||A.walk;A.air=find('jump','fall','air')||A.idle;A.glide=find('glid','hang','fly')||A.air;A.climb=find('climb')||A.walk;A.swim=find('swim')||A.walk;A.sit=find('sit','ride','driv')||A.idle}
  if(rev!==avatarRev)return false;
  if(!saved)try{await idb('readwrite',s=>s.put(buf,'char'))}
  catch{throw Error('บันทึกไม่ได้ โปรดตรวจพื้นที่ว่าง โมเดลเดิมยังอยู่')}
  if(rev!==avatarRev)return false;
  clearAvatar();gl={w,mx,A,cur:null};scene.add(w);pending=null;
  const msg=mx?'ใช้ GLB • พบ '+g.animations.length+' ท่า':'ใช้ GLB • โมเดลนิ่ง ไม่มีท่าเคลื่อนไหว';
  fileNote(msg);if(!saved)toast(msg);return true;
 }catch(e){
  console.warn(e);if(rev===avatarRev)fileNote(e.message&&/[ก-๙]/.test(e.message)?e.message:'เปิดโมเดลไม่ได้ ตรวจไฟล์ GLB หรือเลือกใช้ตัวละครเดิม');
  return false;
 }finally{releaseAvatar(pending)}
}
async function dropChar(){
 const rev=++avatarRev;
 try{await idb('readwrite',s=>s.delete('char'))}
 catch{fileNote('ลบข้อมูล GLB ไม่สำเร็จ กรุณาลองใหม่');return false}
 if(rev!==avatarRev)return false;
 clearAvatar();fileNote('ใช้ฮีโร่ในเกมแล้ว');return true
}
function poseChar(dt){if(!gl)return;const{w,mx,A}=gl;w.position.copy(hero.position);w.rotation.copy(hero.rotation);if(P.mode=='climb'||(P.mode=='glide'&&mx))w.rotation.x*=.5;if(!mx)return;const s=Math.hypot(P.vel.x,P.vel.z),m=P.mode,k=m=='ground'?(s>3.4?'run':s>.6?'walk':'idle'):m=='boat'||m=='buf'||m=='naga'?'sit':m,a=A[k]||A.idle;if(a!==gl.cur){a.reset().fadeIn(.18).play();gl.cur&&gl.cur.fadeOut(.18);gl.cur=a}a.timeScale=k=='walk'?Math.max(.6,s/(A.walk===A.run?9:5)):1;mx.update(dt)}
const KC=[[0xe2402c,0xfff1d6],[0x2a4fae,0xe8f2ff],[0xf0a81e,0xfff8d8]];
function setKite(){if(kite){scene.remove(kite);kite.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(o.material.type=='MeshLambertMaterial')o.material.dispose()}})}const k=sv.hero||'kael';kite=glider(k,sv.kite||0);kite.userData.own=k+(sv.kite||0);kite.visible=false;kite.scale.setScalar(.01);kite.traverse(o=>{if(o.isMesh)o.castShadow=true});scene.add(kite)}
let boatTemplate=null;
function vehicle(t,x,y,z,a){const g=t=='boat'?(boatTemplate??=M.boat(Q)).clone(true):buffalo();g.position.set(x,y,z);g.rotation.y=a;scene.add(g);const v={t,g,a,v:0,h:[x,y,z,a],ph:0};VEH.set(g,v);if(t=='buf')BUFS.push(v);const act={x,y:y+1,z,r:t=='boat'?4.4:3,label:t=='boat'?'ขับเรือหางยาว':'ขี่ควาย',fn:()=>{P.ride=v;P.mode=t;C.look=9;S.sfx('ok')},cond:()=>!P.ride,fol:g};acts.push(act)}
function refresh(){SHR.forEach((s,i)=>{const l=lit(i);beams[i].material.uniforms.c.value.set(l?0x2affc0:0xffb02a);beams[i].material.uniforms.a.value=l?.25:.5});LC.forEach((c,i)=>c[2].userData.setLit(lit(2)||seq.includes(i)));boost=sv.s.length;$('fc').textContent=sv.f.length;S.setMood(sv.s.length/5);obj()}
const nextS=()=>SHR.findIndex((_,i)=>!lit(i));
const BAT=k=>{const q=F[FOE[k].at];return{x:q[0],z:q[1]}},ROAD=['golem','wolf','horn','king','colossus'];
function obj(){let t,s,p=null;const TB=MT&&MT.track(),TK=TB||quest&&quest.track();$('obj').classList.toggle('sq',!!TK);{const c=chapter(sv);$('och').textContent=TB?'สัตว์หิมพานต์':TK?'เควสเสริม':c<5?'บทที่ '+c+' '+CHP[c].n:'';}if(TK){obj.p=TK.p;$('ot').textContent=TK.t;$('os').textContent=TK.s;return}const nb=()=>{let b=null,m=1e9;for(const k of ROAD){if(sv.bk.includes(k)||k=='colossus'&&sv.bk.length<5)continue;const q=BAT(k),d=Math.hypot(q.x-P.pos.x,q.z-P.pos.z)*(k=='king'?1.6:1);if(d<m){m=d;b=k}}return b};
  if(sv.s.length<5){let b=0,m=1e9;SHR.forEach((q,i)=>{if(!lit(i)){const d=Math.hypot(q.x-P.pos.x,q.z-P.pos.z);if((i==0?d*.3:d)<m){m=i==0?d*.3:d;b=i}}});t=`${SHR[b].n} (${sv.s.length}/5)`;s=b==1&&sv.b.length<3?`แตะกระดิ่งบนยอดเขาหินปูน ${sv.b.length}/3`:b==1?'ครบแล้ว ไปสั่นระฆังที่เกาะกลางอ่าว':SHR[b].h;p=SHR[b];if(b==1&&sv.b.length<3){let n=1e9;kbells.forEach((k,i)=>{const d=Math.hypot(k.x-P.pos.x,k.z-P.pos.z);if(!sv.b.includes(i)&&d<n){n=d;p=k}})}}
  else if(!sv.fin){t='ปลดปล่อยพญานาคา';s='ไปตีฆ้องที่เกาะกลางทะเลสาบ เตรียมยาให้พร้อม';p={x:0,z:-40}}
  else{const k=nb();if(k){t=`ล้ม${FOE[k].n} (${sv.bk.length}/6)`;s=k=='colossus'?'ผนึกแตกแล้ว ไปมหาปราการจมทางเหนือสุด':'ตามลูกศรไปที่ลานของมัน';p=BAT(k)}else{t='ลมกลับมาแล้ว';s=`ขนครุฑ ${sv.f.length}/${feathers.length} · สถานที่ ${sv.p.length}/${PLACES.length}`}}
  obj.p=p;$('ot').textContent=t;$('os').textContent=s}

// ---------- เหตุการณ์ ----------
let tT,tAt=0;function toast(t,ms=3200){$('toast').textContent=t;$('toast').className='on';tAt=performance.now()+ms;clearTimeout(tT);tT=setTimeout(()=>$('toast').className='',ms)}
// คำแนะนำครั้งแรก: ขึ้นทีละอัน ตอนที่ต้องใช้จริง
let tipN=0;function tip(k,a,b){if(sv.tips.includes(k)||performance.now()<Math.max(tAt+600,tipN))return;sv.tips.push(k);tipN=performance.now()+7500;toast(touch?a:b,5200);save()}
let gt=0;function tips(){const F=fight,m=P.mode;if(!F||!F.h||F.hp<=0||dlg||ending)return;if(m=='ground')gt+=.1;const near=F.foes.some(f=>f.hp>0&&!f.sleep&&(f.aggro||f.d.boss&&f.awake)&&f.pos.distanceTo(P.pos)<14+f.r);
  if(F.hp<F.hpMax()*.45&&sv.pot>0)tip('pot','กดรูปขวดยาเพื่อฟื้นเลือด เติมฟรีที่กองไฟ','กด F ดื่มยาฟื้นเลือด เติมฟรีที่กองไฟ');
  else if(near&&F.tl.some(t=>t.ty!=3&&F.inside(t)))tip('dge','เห็นวงสีบนพื้นให้เดินออก หรือกดหลบ','เห็นวงสีบนพื้นให้เดินออก หรือกด C หลบ');
  else if(near)tip('atk','กดปุ่มดาบค้างเพื่อโจมตีต่อเนื่อง ตัวละครหันหาศัตรูให้เอง','คลิกหรือกด J โจมตี ตัวละครหันหาศัตรูให้เอง');
  if(fight.ctr>0)tip('ctr','หลบเฉียดสำเร็จ กดโจมตีทันทีเพื่อสวนกลับ','หลบเฉียดสำเร็จ กด J ทันทีเพื่อสวนกลับ');if(fight.foes.some(f=>f.weak>0))tip('fin','ศัตรูอ่อนแรง เข้าใกล้แล้วกดโจมตีเพื่อปิดบัญชี ได้เลือดคืน','ศัตรูอ่อนแรง เข้าใกล้แล้วกด J เพื่อปิดบัญชี ได้เลือดคืน');if(near&&P.mode=='air')tip('plg','กดโจมตีกลางอากาศเพื่อทิ้งดิ่งกระแทกพื้น','กด J กลางอากาศเพื่อทิ้งดิ่งกระแทกพื้น');
  if(sv.en>=100&&near)tip('ult','พลังเต็มแล้ว กดไม้ตายได้เลย','พลังเต็มแล้ว กด R ใช้ไม้ตาย');
  if(m=='air'&&P.pos.y-landY(P.pos.x,P.pos.z)>3)tip('kite','กดกระโดดซ้ำเพื่อโดดสองชั้น แล้วกดอีกครั้งเพื่อกางว่าว','กด Space ซ้ำเพื่อโดดสองชั้น แล้วกดอีกครั้งเพื่อกางว่าว');
  if(m=='glide')tip('glide','ดันจอยซ้ายขวาเพื่อเลี้ยว บินเข้าเสาลมสีขาวจะลอยสูงขึ้น','กด A D เพื่อเลี้ยว บินเข้าเสาลมสีขาวจะลอยสูงขึ้น');
  if(m=='climb')tip('climb','ปีนได้จนกว่าวงแรงข้างตัวจะหมด','ปีนได้จนกว่าวงแรงข้างตัวจะหมด');
  if(gt>14&&!near&&m=='ground'){tip('way','เดินตามหมุดสีส้มไปหาเป้าหมาย','เดินตามหมุดสีส้มไปหาเป้าหมาย');if(touch&&gt>26)tip('run','ดันจอยออกไปให้สุดเพื่อวิ่ง','')}}
// หมุดนำทางบนจอ
// กรอบของปุ่มบนจอ ใช้กันไม่ให้ป้ายระยะทางไปทับ (วัดใหม่เมื่อขนาดจอเปลี่ยน)
const SAF=[0,0];let hrK='',hrL=[],wpY=null,objB=null;function hudR(ls){const k=innerWidth+'x'+innerHeight;if(k!=hrK){hrK=k;SAF[0]=clamp(($('joy').offsetLeft||0)-23,0,80);{const q=$('dge').getBoundingClientRect();SAF[1]=q.width?clamp(innerWidth-q.right-114,0,80):0}if(document.documentElement.classList.contains('pc')){SAF[1]=0;const o=$('obj').getBoundingClientRect();objB=o.width?[o.right,o.bottom]:null}else objB=null;hrL=['joy','run','jump','skb','atk','dge','ulb','potb'].map(i=>{const b=$(i)?.getBoundingClientRect();return b&&b.width?[b.left-4,b.top-6,b.right+4,b.bottom+22]:null}).filter(Boolean).sort((a,b)=>b[1]-a[1]);setTimeout(()=>hrK='',4000)}return hrL}
const wpv=V();function way(){const e=$('wp'),q=race?ring3[race.i].position:obj.p;let on=!!q&&playing&&!paused&&!dlg&&!ending&&!fight.boss&&P.mode!='naga'&&fight.hp>0;if(on){const D=Math.hypot(q.x-P.pos.x,q.z-P.pos.z);if(D<9&&!race)on=false;else{const w=innerWidth,h=innerHeight,ls=w>h;wpv.set(q.x,race?q.y:(q.y??landY(q.x,q.z))+4.5,q.z).applyMatrix4(cam.matrixWorldInverse);const bk=wpv.z>-.5;if(bk)wpv.z=-.5;wpv.applyMatrix4(cam.projectionMatrix);let x=(wpv.x*.5+.5)*w,y=(-wpv.y*.5+.5)*h;if(bk)y=h;const x0=(ls?50:34)+SAF[0],x1=w-(ls?56:34)-SAF[1],y0=h*(ls?.33:.35),y1=h*(ls?.5:.58),cx=clamp(x,x0,x1);let cy=clamp(y,y0,y1);const off=Math.abs(cx-x)>1||cy<y-1;for(const q of hudR(ls))if(cx+30>q[0]&&cx-30<q[2]&&cy+36>q[1]&&cy-16<q[3])cy=q[1]-36;cy=Math.max(cy,h*(ls?.30:.30));if(objB&&cx<objB[0]+30)cy=Math.max(cy,objB[1]+30);wpY=wpY==null||Math.abs(wpY-cy)>h*.4?cy:lerp(wpY,cy,.25);cy=wpY;
    e.style.transform=`translate(${cx.toFixed(1)}px,${cy.toFixed(1)}px)`;e.classList.toggle('off',off);if(off)e.firstElementChild.style.transform=`rotate(${Math.atan2(y-cy,x-cx)-Math.PI/2}rad)`;else e.firstElementChild.style.transform='';const t=Math.round(D)+' ม.';if(e.lastElementChild.textContent!=t)e.lastElementChild.textContent=t}}if(e.hidden==on)e.hidden=!on}
let bT;function banner(a,b,ms=3800,ic=''){const e=$('banner');e.children[0].hidden=!ic;if(ic)ico(e.children[0],ic);e.children[1].textContent=a;e.children[2].textContent=b;e.className='on';clearTimeout(bT);bT=setTimeout(()=>e.className='',ms)}const LMS=()=>(G.LM||[]).flatMap(m=>m&&m.spots||[]);let lmT=0;function lmSeen(dt){if((lmT-=dt)>0)return;lmT=.5;const v=sv.lm||(sv.lm=[]);for(const s of LMS())if(!v.includes(s.en)&&Math.hypot(P.pos.x-s.x,P.pos.z-s.z)<75){v.push(s.en);banner(s.n,s.fact,7000,'chedi');save();break}}
function talk(n,l,done){dlg={n,l,i:0,done};inp.x=inp.y=0;joyReset();$('dn').textContent=n;$('dt').textContent=l[0];$('dlg').hidden=false;S.sfx('tap')}
function next(){if(!dlg)return;S.sfx('tap');if(++dlg.i<dlg.l.length)$('dt').textContent=dlg.l[dlg.i];else{const d=dlg.done;dlg=null;$('dlg').hidden=true;d&&d();obj()}}
$('dlg').onclick=next;
function burst(x,y,z,c){G.burst.material.color.set(c);G.bv=[...Array(160)].map(()=>{const a=Math.random()*TAU,e=Math.random()*2-.4,s=3+Math.random()*9;return[x,y,z,Math.cos(a)*s,e*s*.7+3,Math.sin(a)*s]});G.bt=1.6}
function light(i){sv.s.push(i);save();const s=SHR[i];bells[i].userData.sw=1;S.gong(-7,.5);S.gong(0,.25);setTimeout(()=>S.sfx('ok'),500);wave.position.set(s.x,s.y+3,s.z);wave.visible=true;wave.userData.t=0;burst(s.x,s.y+4,s.z,0x7affd8);setTimeout(()=>{if(!dlg&&!cine.on&&!race)talk('เสียงลม',[WIND[i]])},4200);banner(s.n,sv.s.length<5?`ลมกลับมา ${sv.s.length} ใน 5 ทิศ`:'ลมครบทั้งห้าทิศ ฆ้องกลางทะเลสาบรออยู่',4200,'bell');P.st=maxSt();refresh()}
function ringShrine(i){const no=t=>{bells[i].userData.sw=.3;S.sfx('bad');toast(t)};
  if(i==1&&sv.b.length<3)return no(`ระฆังยังเงียบ แตะกระดิ่งบนยอดเขาหินปูนก่อน ${sv.b.length}/3`);
  if(i==2&&!lanternSolved())return no('ระฆังยังเงียบ จุดโคมทั้งสี่ให้ถูกลำดับก่อน');
  if(i==3){race={i:0,t:75};ring3.forEach((m,k)=>{m.visible=true;m.material.color.set(k?0xffc83a:0x5affd0)});toast('กระโดดจากหน้าผา กางว่าว แล้วร่อนผ่านห่วง');S.sfx('ring');C.yaw=P.yaw=Math.atan2(868-930,-205+250);C.look=9;return}
  light(i)}
function lanternSolved(){return seq.length===ORDER.length&&ORDER.every((v,k)=>seq[k]===v)}
function lightLan(i){
  if(lit(2)||seq.includes(i)||seq.length>=ORDER.length)return;
  const c=LC[i];seq.push(i);c[2].userData.setLit(true);
  S.gong(seq.length,.2);burst(c[3].x,c[3].y,c[3].z,c[1]);
  toast('จุดโคมสี'+c[0]+' · '+seq.length+'/4');
  if(seq.length!==ORDER.length)return;
  if(lanternSolved()){S.sfx('ok');toast('ลำดับถูกต้อง ไปสั่นระฆังกลางศาลได้เลย');return}
  setTimeout(()=>{
    seq=[];LC.forEach(c=>c[2].userData.setLit(false));
    S.sfx('bad');toast('ลำดับผิด ลองอ่านแผ่นหินอีกครั้ง');
  },700);
}
function hitGong(){SHR.gong.userData.sw=1;S.gong(-14,.7);S.gong(-7,.3);if(sv.fin){P.mode='naga';nagaOn=true;P.nt=0;toast('กดกระโดดเพื่อปล่อยตัวร่อนลง');return}
  if(sv.s.length<5)return toast(`เสียงฆ้องจมหายไปในน้ำ ต้องปลุกลมให้ครบห้าศาลก่อน (${sv.s.length}/5)`);
  if(fight.boss)return;if(!sv.bk.includes('nakha')){sv.nk=1;save();toast('น้ำในทะเลสาบเริ่มเดือด ถอยออกจากขอบเกาะ');fight.shake(.7);return}freeNaga()}
function freeNaga(){nagaT=0;nagaOn=true;ending=true;sv.fin=1;save();refresh();banner('พญานาคาเป็นอิสระแล้ว','');setTimeout(()=>S.gong(-14,.8),1500);setTimeout(()=>{P.ride=null;P.mode='naga';P.nt=0;C.look=9;toast('กดกระโดดเมื่อไรก็ได้ เพื่อปล่อยตัวร่อนลง')},9500);
  setTimeout(()=>{ending=false;refresh();banner('ลมกลับสู่ทะเลสาบ',sv.bk.length<6?`ปีศาจที่เหลือ ${6-sv.bk.length} ตน`:'')},26000)}
function onBoss(k){refresh();if(LAST[k])setTimeout(()=>{if(!dlg&&!cine.on)talk(LAST[k][0],LAST[k][1])},k=='nakha'?200:2600);if(k=='nakha')return freeNaga();banner('ล้ม'+FOE[k].n+'แล้ว',`บอส ${sv.bk.length}/6`,4200,'skull');S.gong(-7,.4);if(k=='colossus'){sv.end=1;save();setTimeout(()=>{banner('เถ้าถ่านสงบลงแล้ว',`จบเรื่องหลัก · ขนครุฑ ${sv.f.length}/${feathers.length}`);S.gong(0,.4)},4600)}else if(sv.bk.length==5)setTimeout(()=>banner('ผนึกมหาปราการแตกแล้ว','มหายักษ์เถ้าถ่านตื่นขึ้นทางเหนือสุด'),4600)}
function endRace(ok){ring3.forEach(m=>m.visible=false);race=null;$('race').hidden=true;if(ok)light(3);else{S.sfx('bad');toast('หมดเวลา กลับไปเริ่มใหม่ที่ศาลได้')}}

// ---------- ฟิสิกส์ ----------
// ความเร็วคนจริง (ม./วิ) ให้ตรงกับท่าจับการเคลื่อนไหว · แรงที่ใช้ต่อวินาที
const MV={walk:1.75,run:5.2,sprint:8,runSt:5,acc:8,deck:2.12,air:7.5,climb:2.4,climbR:3.8,side:.8,tSt:3.1,tStR:6.6,tHang:.8,bSt:1.5,bStR:3.2,bHang:-9,hold:.38,grab:.15};
const CN=SW.con,PW={x:0,y:0,z:1,b:true},PM={t:0,h:0},PK={x:0,y:0,z:0},SU={x:0,y:0,z:0,t:0},CO=[...Array(8)].map((_,i)=>Math.cos(i*Math.PI/4)),SI=[...Array(8)].map((_,i)=>Math.sin(i*Math.PI/4));
const MA={t:0,T:.5,n:0,L:0,P:new Float64Array(20),out:0,stand:1,perch:0,nx:0,nz:0};
Object.assign(P,{wall:null,mant:null,cl:[0,0],bw:0,wa:0,rot:0,gw:0,noG:0,pk:0,pl:0,lt:0,bt:0,lost:0,chk:0,vt:0,vh:0,bn:0,ins:0,pg:1,cn:0,hd:0,rt:0});
// ความสูงพื้นที่จุดนี้ ไม่สูงเกินก้าวขึ้น: ภูมิประเทศ ลานวงกลมเดิม และผิวตึกจริง (G.so) พร้อมทิศตั้งฉาก
function ground(x,z,y){const t=terrainH(x,z)+PL.lift(x,z);let g=t;G.pl=G.so=0;for(const p of plats)if(y>=p.top-.95&&p.top>g){const dx=x-p.x,dz=z-p.z;if(dx*dx+dz*dz<p.r*p.r){g=p.top;G.pl=1}}
  if(SW.near(x,z,t,y+SW.STEP)){const h=SW.floor(x,z,y+SW.STEP,t+.02);if(h>t+.02&&(h>g||g-h<.6)){g=h;G.pl=G.so=1;G.nx=SW.hit.nx;G.ny=SW.hit.ny;G.nz=SW.hit.nz}}
  if(g<.1&&fight&&fight.deckOn()&&y>-.6){g=.1;G.pl=1;G.so=0}return g}
// ควายและลูกควายมีตัวตน เดินทะลุไม่ได้ (แคปซูลตามแนวลำตัว)
function pushV(p){for(const v of BUFS)if(v!=P.ride)pushOx(p,v.g,1);if(MT&&p===P.pos)for(const b of MT.L)if(b!==MT.r&&!b.fly&&b.st!='come')pushOx(p,b.g,b.s.sc*.95);if(flw)pushOx(p,flw.g,.6)}
function pushOx(p,g,s){const q=g.position;if(Math.abs(p.y-q.y)>2.2)return;const dx=p.x-q.x,dz=p.z-q.z;if(dx*dx+dz*dz>9*s*s)return;const fx=Math.sin(g.rotation.y),fz=Math.cos(g.rotation.y),t=Math.max(-1.0*s,Math.min(1.3*s,dx*fx+dz*fz)),cx=q.x+fx*t,cz=q.z+fz*t,ex=p.x-cx,ez=p.z-cz,r=.62*s+.32,d=Math.hypot(ex,ez);if(d<r&&d>.001){p.x=cx+ex/d*r;p.z=cz+ez/d*r}}
// ดันออกจากของแข็ง: ผู้เล่นใช้ผนังจริงแทนวงกลมที่ถูกคลุม ควายกับของอื่นใช้วงกลมเดิม
function rise(p,h,dy){
  const L=h+dy-.45,t=SW.ray(p.x,p.y+.5,p.z,0,1,0,L);
  return t<L?Math.max(0,t+.45-h):dy
}
function blockRide(p,q,b){
  const dx=q.x-p.x,dz=q.z-p.z,len=Math.hypot(dx,dz);
  if(len<.0001)return false;
  const h=b.bh+1.08;
  if(SW.ray(q.x,b.y+.68,q.z,0,1,0,h-.68)<h-.68)return true;
  for(let y=.81;y<h+.2;y+=.48)
    if(SW.ray(p.x,b.y+y,p.z,dx/len,0,dz/len,len+.34)<len+.34)return true;
  return false
}
function push(p,lo,mount=0){const me=p===P.pos||mount>0;
for(const c of cols){if(me&&c[4])continue;const dx=p.x-c[0],dz=p.z-c[1],r=c[2]+.35;if(Math.abs(dx)<r&&Math.abs(dz)<r&&p.y<c[3]){const d=Math.hypot(dx,dz);if(d<r&&d>.001){p.x=c[0]+dx/d*r;p.z=c[1]+dz/d*r}}}
  forest.around(p.x,p.z,e=>{const dx=p.x-e.x,dz=p.z-e.z,r=.32*e.s+.35,d=Math.hypot(dx,dz);if(d<r&&d>.001&&p.y<e.y+4*e.s&&p.y>e.y-2){p.x=e.x+dx/d*r;p.z=e.z+dz/d*r}});
  if(me)SW.push(p,lo??(P.mode=='ground'?SW.STEP:.25),mount?Math.min(.50,mount*.62):SW.RAD);else CN.n=0}
const nagaPos=(t,o=V())=>{const r=ss(-2,16,t),a=t*.085+1,R=lerp(46,390+70*Math.sin(t*.11),r),y=lerp(-34,185+48*Math.sin(t*.23)+8*Math.sin(t*1.1),ss(-3,17,t));return o.set(Math.cos(a+(1-r)*t*.35)*R+Math.sin(t*1.3)*6*r,y,-40+Math.sin(a+(1-r)*t*.35)*R)};
// ขี่พญานาคแบบคุมเอง: เก็บทางที่หัวผ่านไว้ ลำตัวเลื้อยตามทางจริง · โยกจอยเลี้ยว วิ่งค้างเพื่อไต่ขึ้น
let NGC=null;const NGI={want:null,mag:0,run:0};
function nagaP(t,o=V()){if(!NGC)return nagaPos(t,o);const h=NGC.h,n=h.length;let i=NGC.c;if(i>=n-1||h[i][0]>t+1)i=n-2;while(i<n-2&&h[i+1][0]<t)i++;while(i>0&&h[i][0]>t)i--;NGC.c=i;const a=h[i],b=h[i+1],k=clamp((t-a[0])/((b[0]-a[0])||1),0,1);return o.set(lerp(a[1],b[1],k),lerp(a[2],b[2],k),lerp(a[3],b[3],k))}
function nagaDrive(dt){const on=P.mode=='naga';if(!NGC){if(!on||ending||nagaT<17)return;const h=[];for(let t=nagaT-34;t<=nagaT;t+=.08){const p=nagaPos(t);h.push([t,p.x,p.y,p.z])}const a=nagaPos(nagaT-.1),b=nagaPos(nagaT);h.push([nagaT+1e-4,b.x,b.y,b.z]);NGC={h,c:0,p:b.clone(),y:Math.atan2(b.x-a.x,b.z-a.z),g:0,r:0};if(!sv.tips.includes('naga')){sv.tips.push('naga');toast('โยกจอยเพื่อเลี้ยว กดวิ่งค้างเพื่อไต่ขึ้น กระโดดเพื่อร่อนลง',6000)}}
  const N=NGC,p=N.p;let w=N.y,up;if(on){if(NGI.want!=null)w=NGI.want;up=NGI.run?14:clamp((Math.max(terrainH(p.x,p.z),0)+34-p.y)*.35,-7,16)}else{const q=nagaPos(nagaT+2);w=Math.atan2(q.x-p.x,q.z-p.z);up=clamp((q.y-p.y)*.3,-9,12)}if(Math.hypot(p.x,p.z)>1250)w=Math.atan2(-p.x,-p.z);if(p.y>330)up=Math.min(up,-1);const g2=terrainH(p.x+Math.sin(N.y)*45,p.z+Math.cos(N.y)*45);if(p.y<g2+20)up=Math.max(up,15);
  N.r=damp(N.r,clamp(angD(N.y,w)*1.1,-.75,.75),2.4,dt);N.y+=N.r*dt;N.g=damp(N.g,up,1.6,dt);p.x+=Math.sin(N.y)*31*dt;p.z+=Math.cos(N.y)*31*dt;p.y+=N.g*dt+Math.sin(nagaT*1.5)*.02;N.h.push([nagaT,p.x,p.y,p.z]);if(N.h.length>1100){N.h.splice(0,300);N.c=0}}
const wdir=V(),tmp=V(),tmp2=V(),CD=V(),NC=[];
// กำลังดันเข้าผนังที่ชนอยู่แค่ไหน 0..1
const lean=(x,z)=>CN.n?-(x*CN.x+z*CN.z):0;
// ขึ้นขอบใกล้มือ ถ้าขอบนั้นอยู่ใต้ชายคา ให้โหนออกไปขึ้นหลังคาด้านนอกก่อน (ไม่มุดเข้าใต้หลังคา)
function topOut(nx,nz,up,lo){const p=P.pos,q=SW.spot;if(!SW.ledge(p,nx,nz,up,lo))return 0;const x=q.x,y=q.y,z=q.z,k=q.perch,st=q.stand;if(SW.roofed(q)&&SW.escape(p,nx,nz)&&!SW.roofed(SW.over)){vault(1,SW.over.nx,SW.over.nz);return 1}q.x=x;q.y=y;q.z=z;q.perch=k;q.stand=st;vault(0,nx,nz);return 1}
// ไปอยู่บนผนังตึก: เจอขอบใกล้มือก็ขึ้นไปยืนเลย ไม่งั้นเกาะแล้วไต่
function onWall(nx,nz,up,ix,iy,must){const p=P.pos;if(SW.ledge(p,nx,nz,up,P.mode=='air'?.35:.56)){cling(nx,nz,ix,iy);vault(0,nx,nz);return 1}
  if(!must&&SW.ray(p.x,p.y+1.25,p.z,-nx,0,-nz,1.1)>=1.1)return 0;cling(nx,nz,ix,iy);return 1}
// ข้างหน้าเป็นขั้นบันไดชัน ไม่ใช่กำแพง: ก้าวขึ้นขั้นถัดไปแทนการปีน
function stairUp(p,x,z){let y=p.y,k=0;for(const e of[.5,.95,1.4]){const h=ground(p.x+x*e,p.z+z*e,y+.14);if(h<y+.1||h-y>.7||G.so&&G.ny<SW.WALK)break;y=h;k++}if(k<2)return 0;for(const e of[.32,.42,.52]){const X=p.x+x*e,Z=p.z+z*e,h=ground(X,Z,p.y+.14);if(h>p.y+.08&&SW.fit(X,h,Z,.25)){p.x=SW.spot.x;p.z=SW.spot.z;p.y=SW.spot.y;P.gw=0;SU.x=p.x;SU.y=p.y;SU.z=p.z;SU.t=.1;return 1}}return 0}
function cling(nx,nz,ix,iy){P.mode='climb';P.bw=1;P.mant=null;P.wa=Math.atan2(nx,nz);PW.x=nx;PW.z=nz;PW.y=0;PW.b=true;P.wall=PW;P.vel.set(0,0,0);P.gw=P.lt=P.bt=P.lost=P.vt=P.pk=0;P.vh=P.pos.y;S.sfx('tap');
  // จำทิศจอยตอนเริ่มเกาะ: ทิศที่ดันเข้าผนังคือขึ้น จนกว่าจะปล่อยจอย
  P.rot=0;if(Math.hypot(ix,iy)>.08){const w=Math.atan2(wdir.x*nz-wdir.z*nx,-wdir.x*nx-wdir.z*nz),q=angD(Math.atan2(ix,iy),Math.abs(w)<1.75?0:Math.PI);P.rot=Math.abs(q)<.95?0:q}}
// ปีนข้ามขอบ: o=0 ขึ้นตรงแล้วก้าวเข้า · o=1 โหนออกพ้นชายคาก่อน เดินตามเส้นหักที่ตรวจแล้วว่าโล่ง
const mp=(x,y,z)=>{const m=MA,k=m.n*4;m.P[k]=x;m.P[k+1]=y;m.P[k+2]=z;m.P[k+3]=m.n?m.P[k-1]+Math.hypot(x-m.P[k-4],y-m.P[k-3],z-m.P[k-2]):0;m.L=m.P[k+3];m.n++};
function vault(o,nx,nz){const p=P.pos,q=o?SW.over:SW.spot,m=MA;m.t=m.n=0;m.out=o;m.stand=q.stand;m.perch=q.stand&&q.perch;m.nx=nx;m.nz=nz;mp(p.x,p.y,p.z);if(o){if(q.dr)mp(p.x,p.y-q.dr,p.z);mp(q.ox,p.y-q.dr,q.oz);mp(q.ox,q.y+.06,q.oz)}else mp(p.x,Math.max(q.y+.06,p.y),p.z);mp(q.x,q.y,q.z);
  P.mode='climb';P.bw=1;P.gw=P.pk=0;P.vel.set(0,0,0);m.T=o?clamp(.4+.1*m.L,.6,1.1):q.stand?clamp(.33+.14*m.L,.45,.75):clamp(.2+.15*m.L,.3,.6);PM.t=0;PM.h=Math.max(0,q.y-p.y);P.mant=PM;P.cl[0]=1;P.cl[1]=0;S.sfx('jump')}
// เสาเล็กที่เบี่ยงตัวผ่านได้: ต้องชนเต็มหน้าหรือดันนานกว่ากำแพง เดินลอดซุ้มจะได้ไม่เผลอเกาะเสา
const slim=(p,x,z)=>{for(let e=-.62;e<1;e+=1.24)if(SW.ray(p.x+z*e,p.y+.9,p.z-x*e,x,0,z,1.7)>=1.7)return 1;return 0},WH=[1.25,.75,1.6],E01=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
function vaultStep(dt){const m=MA,p=P.pos;m.t=Math.min(1,m.t+dt/m.T);PM.t=m.t;const c=m.L*(m.t*.35+E01(m.t)*.65);let x=0,y=0,z=0;for(let j=-1;j<2;j++){const s=clamp(c+j*.2,0,m.L);let k=1;while(k<m.n-1&&m.P[k*4+3]<s)k++;const a=k*4-4,l=m.P[a+7]-m.P[a+3],f=l>1e-6?(s-m.P[a+3])/l:1;x+=lerp(m.P[a],m.P[a+4],f);y+=lerp(m.P[a+1],m.P[a+5],f);z+=lerp(m.P[a+2],m.P[a+6],f)}p.set(x/3,y/3,z/3);
  P.yaw+=angD(P.yaw,Math.atan2(-m.nx,-m.nz))*Math.min(1,9*dt);
  if(m.t>=1){const k=m.n*4-4;P.mant=null;P.noG=.12;p.set(m.P[k],m.P[k+1],m.P[k+2]);P.wa=Math.atan2(m.nx,m.nz);if(m.stand){P.mode='ground';P.bw=0;P.pk=m.perch;PK.x=p.x;PK.y=p.y;PK.z=p.z;SU.t=0;P.gw=0}else{P.lost=0;P.bt=-.1;P.lt=.1}}}
// ไต่ผนังตึก คืนค่าการฟื้นแรง
function wallStep(dt,ix,iy,mag,run,jump){const p=P.pos;if(P.mant){vaultStep(dt);return}P.sx=p.x;P.sz=p.z;
  let nx=Math.sin(P.wa),nz=Math.cos(P.wa),a=0,b=0;if(mag>.08){const q=Math.atan2(ix,iy)+P.rot;a=Math.cos(q)*mag;b=Math.sin(q)*mag*(P.rot||-Math.cos(C.yaw)*nz-Math.sin(C.yaw)*nx>-.2?1:-1)}else P.rot=0;P.cl[0]=a;P.cl[1]=b;
  if(jump){P.vel.set(nx*7,8,nz*7);P.yaw=Math.atan2(nx,nz);p.y+=.1;P.mode='air';P.jumpT=0;P.aj=1;P.noG=.35;S.sfx('jump');return}
  const s=(run?MV.climbR:MV.climb)*(P.tired?.5:1),f=Math.sqrt(1-PW.y*PW.y)||.5;P.run=run&&mag>.3;
  // ขึ้นลง: เงยแล้วติดชายคาหรือไม่
  let dy=a*s*f*dt,bl=0;if(dy>0){const L=SW.TALL-1+.06;if(SW.ray(p.x,p.y+1,p.z,0,1,0,L+dy)<L+dy){dy=0;bl=1}}p.y+=dy;p.x+=nz*b*s*MV.side*dt;p.z-=nx*b*s*MV.side*dt;
  if(a>.25&&(P.lt-=dt)<=0){P.lt=.045;if(topOut(nx,nz,1.85,.5))return}
  if(bl&&a>.25){if((P.bt+=dt)>.07){P.bt=-.3;P.bn=(P.bn||0)+1;if(SW.escape(p,nx,nz)){P.bn=P.rot=0;vault(1,SW.over.nx,SW.over.nz);return}if(P.bn>2&&SW.pierce(p)){P.bn=0;vault(0,nx,nz);return}}}else{P.bt=Math.min(P.bt+dt,0);if(!bl)P.bn=0}
  SW.push(p,.04);
  const X0=P.sx,Z0=P.sz;
  if(SW.wall(p,nx,nz)){P.lost=0;const e=SW.wal.d-MV.hold,q=e>0?-Math.min(e,2.8*dt):Math.min(-e,5*dt);p.x+=SW.wal.x*q;p.z+=SW.wal.z*q;P.wa+=clamp(angD(P.wa,Math.atan2(SW.wal.x,SW.wal.z))*(1-Math.exp(-9*dt)),-7*dt,7*dt);PW.y=damp(PW.y,clamp(SW.wal.y,-.4,.8),5,dt)}
  else if((P.lost+=dt)>.1){if(topOut(nx,nz,1.6,-.6))return;P.mode='air';P.jumpT=.2;P.noG=.25;P.vel.set(-nx*1.5,0,-nz*1.5);return}
  {const x=p.x-X0,z=p.z-Z0,l=Math.hypot(x,z);if(l>1e-4&&SW.ray(X0,p.y+.95,Z0,x/l,0,z/l,l+.1)<l+.1){p.x=X0;p.z=Z0}}
  {const f=Math.sqrt(1-PW.y*PW.y);PW.x=Math.sin(P.wa)*f;PW.z=Math.cos(P.wa)*f}P.wall=PW;P.yaw+=angD(P.yaw,P.wa+Math.PI)*Math.min(1,10*dt);
  // แตะพื้นหรือหลังคาที่ลาดพอยืน
  const t=terrainH(p.x,p.z),g=ground(p.x,p.z,p.y),ok=!G.so||G.ny>SW.WALK+.04;if(p.y<g){p.y=g}if(p.y<-.95){P.mode='swim';return}
  if(ok&&(p.y<=g+.04&&a<=.05||a<.1&&p.y-g<.12||G.so&&PW.y>.25&&p.y-g<.5&&(a<.2||SW.ray(p.x,p.y+.9,p.z,-nx,0,-nz,.95)>=.95))){P.mode='ground';P.gw=-.15;P.pk=0;return}
  // ไม่คืบหน้า: ลงต่อไม่ได้เพราะติดซอกก็หันไปเกาะผนังฝั่งที่ดันจอย หรือก้าวออกไป · ขึ้นต่อไม่ได้ก็หาทางโหนออก
  if(Math.abs(a)<.25){P.vt=0;P.vh=p.y}else if((P.vt+=dt)>.4){const up=p.y-P.vh;P.vt=0;P.vh=p.y;if(a<0&&up>-.12){const l=Math.hypot(wdir.x,wdir.z)||1,L=SW.ray(p.x,p.y+.8,p.z,wdir.x/l,0,wdir.z/l,1.6);if(L<1.6){const h=Math.hypot(SW.hit.nx,SW.hit.nz)||1;cling(SW.hit.nx/h,SW.hit.nz/h,ix,iy);P.rot=0}else{P.mode='air';P.jumpT=.2;P.noG=.3;P.vel.set(wdir.x/l*3,2.5,wdir.z/l*3)}return}
    if(a>.5&&up<.12&&!bl&&SW.escape(p,nx,nz)){P.rot=0;vault(1,SW.over.nx,SW.over.nz);return}}
  P.st-=(mag>.1?a<-.5?-3:(run?MV.bStR:MV.bSt)*(a>.3?1:.6):MV.bHang)*dt}
// ที่รับเท้าเมื่อกลางตัวพ้นขอบหรืออยู่บนที่ชันพอดี: 1 ขอบใกล้เท้า 2 สันหรือยอดแคบ
function toe(p){let b=-1e9;for(let a=0;a<8;a++){const h=SW.floor(p.x+CO[a]*.24,p.z+SI[a]*.24,p.y+.4,p.y-.5);if(h>b&&SW.hit.ny>SW.WALK)b=h}if(b>-1e8){SU.x=p.x;SU.z=p.z;SU.y=b;return 1}return SW.peak(p.x,p.z,p.y+.45,p.y-.55,.34)?2:0}
function step(dt){
  let ix=inp.x,iy=inp.y;const k=inp.k;if(k.KeyA||k.ArrowLeft)ix-=1;if(k.KeyD||k.ArrowRight)ix+=1;if(k.KeyW||k.ArrowUp)iy+=1;if(k.KeyS||k.ArrowDown)iy-=1;
  let mag=Math.hypot(ix,iy);if(mag>1){ix/=mag;iy/=mag;mag=1}const F8=fight&&fight.h?fight:null,dead=F8&&F8.hp<=0;if(dlg||dead)mag=ix=iy=0;const slow=!F8?1:F8.roll||F8.act||F8.stagT>0?0:F8.atk?(F8.atk.s.shot?.62:.10):F8.deckOn()?MV.deck:1;
  if(P.mode!='air')P.dj=P.gp=0;const run=inp.run||jrun&&P.mode!='glide'&&P.mode!='climb'||k.ShiftLeft||k.ShiftRight,jump=inp.jump&&!dlg&&!dead&&!(F8&&(F8.roll||F8.act));inp.jump=false;
  const fx=Math.sin(C.yaw),fz=Math.cos(C.yaw);wdir.set(fx*iy-fz*ix,0,fz*iy+fx*ix);const p=P.pos,u=mag>.08?1/mag:0,wx=wdir.x*u,wz=wdir.z*u;let want=mag>.08?Math.atan2(wdir.x,wdir.z):null;P.mag=mag;P.run=false;
  const gr=W.grad(p.x,p.z),sl=Math.hypot(gr[0],gr[1]),busy=F8&&(F8.atk||F8.act||F8.roll);let rest=1;P.noG=Math.max(0,P.noG-dt);if(P.mode!='climb')P.mant=null;
  // กันติดในตึก: ตรวจห่างๆ ถ้าอยู่ในก้อนทึบให้ออกมาข้างนอกหรือขึ้นข้างบน
  if((P.chk-=dt)<0){P.chk=.4;
    // ฐานเจดีย์หลวงข้างในกลวงและกว้างเกินตัวตรวจด้านล่าง: ใครหลุดเข้าไป (รวมเซฟเก่า) พาออกมายืนข้างนอก
    {const L=F.lmLuang,dx=p.x-L[0],dz=p.z-L[1];if(Math.abs(dx)<26&&Math.abs(dz)<26&&p.y>L[3]-3&&p.y<L[3]+8.6){const o=v=>Math.abs(v)<9?(v<0?-9:9):v;if(Math.abs(dx)>Math.abs(dz)){p.x=L[0]+(dx<0?-30:30);p.z=L[1]+o(dz)}else{p.z=L[1]+(dz<0?-30:30);p.x=L[0]+o(dx)}p.y=terrainH(p.x,p.z);P.mode='ground';P.bw=0;P.mant=null;P.vel.set(0,0,0);C.tgt.copy(p).y+=1.5}}
    if((P.mode=='ground'||P.mode=='air'||P.mode=='climb'&&!P.mant)&&SW.inside(p.x,p.y+1,p.z)){if((P.ins=(P.ins||0)+1)>1&&SW.free(p,1)){P.ins=0;P.mode='air';P.jumpT=.2;P.noG=.1;P.vel.set(0,0,0)}}else P.ins=0}
  const glideOn=()=>{P.mode='glide';P.aj=P.dj=P.gp=0;P.spd=Math.max(12,Math.hypot(P.vel.x,P.vel.z));P.vel.y=Math.max(P.vel.y,-5);S.sfx('open');if(want!=null)P.yaw=want};
  // เคลื่อนที่เร็ว: แบ่งก้าวย่อยกันทะลุกำแพง
  const fly=()=>{const n=Math.ceil(Math.hypot(P.vel.x,P.vel.y,P.vel.z)*dt/.18)||1,y=p.y;for(let i=0;i<n;i++){p.x+=P.vel.x*dt/n;p.z+=P.vel.z*dt/n;if(P.vel.y>0){const dy=P.vel.y*dt/n,lift=rise(p,SW.TALL,dy);p.y+=lift;if(lift<dy)P.vel.y=0}else p.y+=P.vel.y*dt/n;push(p);if(CN.n)break}return y};
  switch(P.mode){
  case'ground':{
    const g0=ground(p.x,p.z,p.y),onT=!g0||!G.pl,s0=G.so,nx0=G.nx,ny0=G.ny,nz0=G.nz;if(onT&&sl>1.3&&P.st>0&&!P.tired&&!busy){P.mode='climb';P.bw=0;break}
    if(onT&&sl>1.3){p.x-=gr[0]/sl*7*dt;p.z-=gr[1]/sl*7*dt;p.y=ground(p.x,p.z,p.y);rest=.3;break}
    // ยืนบนยอดหรือสันแคบ: นิ่งอยู่ตรงจุดเดิม
    if(P.pk){if(Math.hypot(p.x-PK.x,p.z-PK.z)>.5||Math.abs(p.y-PK.y)>.7)P.pk=0;else if(mag<.2||slow<1){p.x=damp(p.x,PK.x,12,dt);p.z=damp(p.z,PK.z,12,dt);p.y=damp(p.y,PK.y,16,dt);P.vel.set(0,0,0);P.pl=0;if(!jump)break}}
    let sp=(mag<.6?MV.walk*mag/.6:MV.walk+(MV.run-MV.walk)*(mag-.6)/.4)*slow;if(run&&mag>.3&&!P.tired&&slow==1){sp=MV.sprint;P.st-=MV.runSt*dt;rest=0;P.run=true}if(P.landT>0&&P.landK)sp*=1-(P.landA||0)*1.6*P.landT/P.landK;
    if(want!=null&&slow>=1)P.yaw+=angD(P.yaw,want)*Math.min(1,(13-Math.min(sp,8)*.45)*dt);
    P.vel.x=damp(P.vel.x,wx*sp,MV.acc,dt);P.vel.z=damp(P.vel.z,wz*sp,MV.acc,dt);const v=Math.hypot(P.vel.x,P.vel.z),up=onT?(gr[0]*P.vel.x+gr[1]*P.vel.z)/(v||1):s0&&ny0>.2?-(nx0*P.vel.x+nz0*P.vel.z)/ny0/(v||1):0,sc=1/Math.sqrt(1+Math.min(4,Math.max(0,up)**2));
    // ปล่อยจอยแล้วไม่ไหลตกขอบหลังคา
    if(s0&&mag<.08&&v>.15&&ground(p.x+P.vel.x*.13,p.z+P.vel.z*.13,p.y)<p.y-.9)P.vel.x=P.vel.z=0;
    const ox=p.x,oz=p.z,stepsN=Math.max(1,Math.ceil(v*dt*sc/.18));
    for(let i=0;i<stepsN;i++){p.x+=P.vel.x*dt*sc/stepsN;p.z+=P.vel.z*dt*sc/stepsN;push(p);if(CN.n)break}
    pushV(p);if(CN.mv>v*dt+.3){p.x=ox;p.z=oz}const cn=CN.n,cx=CN.x,cz=CN.z,into=mag>.25?lean(wx,wz):0;
    if(jump){P.vel.y=9.2;P.mode='air';P.jumpT=0;P.pk=0;P.aj=1;S.sfx('jump');break}
    // ชนเต็มหน้า: หยุดอยู่กับที่ ไม่ไถลออกข้าง (จะได้เกาะเสาเล็กได้) · ชนเฉียง: ไถลไปตามผนัง
    if(cn){const q=P.vel.x*cx+P.vel.z*cz;if(q<0){P.vel.x-=cx*q*.8;P.vel.z-=cz*q*.8}if(into>.8){const e=((p.x-ox)*cz-(p.z-oz)*cx)*.9,f=(P.vel.x*cz-P.vel.z*cx)*.5;p.x-=cz*e;p.z+=cx*e;P.vel.x-=cz*f;P.vel.z+=cx*f}}const prog=(p.x-ox)*wx+(p.z-oz)*wz;
    // บันไดถี่และขอบเตี้ย: เท้าหน้าถึงก่อนตัว ยกตัวขึ้นเอง
    SU.t-=dt;if(cn&&into>.3)for(let e=.4;e>.1;e-=.12){const X=p.x+wx*e,Z=p.z+wz*e,h=ground(X,Z,p.y+.02);if(h>p.y+.04&&h-p.y<.53&&(!G.so||G.ny>SW.WALK)&&(!SW.near(X,Z,h,h+2)||SW.fit(X,h,Z,.2))){SU.x=X;SU.z=Z;SU.y=h;SU.t=.16;break}}
    let g=ground(p.x,p.z,p.y),so=G.so,ny=G.ny;const nx=G.nx,nz=G.nz;if(SU.t>0&&SU.y>g&&SU.y-p.y<.55&&Math.hypot(p.x-SU.x,p.z-SU.z)<.5){g=SU.y;so=1;ny=1}
    // ดันเข้าผนังค้างไว้ครู่เดียวก็เริ่มปีน ตอนสู้อยู่ต้องดันนานกว่า
    {const q=1-Math.exp(-9*dt);P.pg+=(clamp(prog/(sp*dt+1e-6),-1,1.5)-P.pg)*q;P.cn+=((cn?1:0)-P.cn)*q}if(cn&&P.gw<=0)P.hd=into
    if(P.cn>.15&&mag>.25&&!busy&&slow>=1&&P.pg<.58){if((P.gw+=dt)>(F8&&(F8.boss||F8.foes.some(f=>f.aggro&&f.hp>0&&f.pos.distanceToSquared(p)<120))?.5:MV.grab)&&(P.gw>.36||P.hd>.8||!slim(p,wx,wz))&&!stairUp(p,wx,wz)){
        // หาผนังที่อยู่ข้างหน้าตามทิศจอยก่อน ไม่เจอค่อยใช้ด้านที่ชน
        let ax=cx,az=cz,f=cn&&into>.5;for(const h of WH){if(SW.ray(p.x,p.y+h,p.z,wx,0,wz,1.05)<1.05){const l=Math.hypot(SW.hit.nx,SW.hit.nz);if(l>.35&&-(SW.hit.nx*wx+SW.hit.nz*wz)/l>.5){ax=SW.hit.nx/l;az=SW.hit.nz/l;f=1;break}}}
        if(f&&onWall(ax,az,2.15,ix,iy,P.gw>.4)){P.st=Math.max(P.st,1);break}}}else P.gw=Math.max(0,Math.min(P.gw,.3)-dt*.6);
    // เดินบนหลังคาไปชนชายคาชั้นบนที่เตี้ย: ก้าวขึ้นชั้นบน ไม่มุดเข้าใต้หลังคา
    if(s0&&mag>.25&&!busy&&slow>=1&&(P.rt-=dt)<0&&p.y>terrainH(p.x,p.z)+3.5){P.rt=.09;const c=SW.ray(p.x+wx*.75,p.y+1,p.z+wz*.75,0,1,0,1.7);if(c<1.7&&c>.3&&SW.ray(p.x,p.y+1,p.z,0,1,0,4)>=4&&SW.ledge(p,-wx,-wz,Math.min(3.1,c+2.4),1.2)&&SW.spot.stand&&!SW.roofed(SW.spot)){cling(-wx,-wz,ix,iy);vault(0,-wx,-wz);break}}
    if(so&&ny<SW.WALK||p.y-g>.45&&SW.near(p.x,p.z,p.y-.6,p.y+.5)){const q=toe(p);if(q==1){if(SU.y>g||p.y-g>.45){g=SU.y}so=1;ny=1;P.pk=0}
      else if(q==2){const S9=SW.spot,mv=(S9.x-PK.x)*wx+(S9.z-PK.z)*wz;if(!P.pk||mv>v*dt*.3){P.pk=1;P.pl=0;PK.x=S9.x;PK.y=S9.y;PK.z=S9.z}else P.pl+=dt;if(P.pl<.14){p.x=damp(p.x,PK.x,14,dt);p.z=damp(p.z,PK.z,14,dt);g=PK.y;so=1;ny=1}else P.pk=0}
      if(so&&ny<SW.WALK&&p.y-g<.75&&!busy){const l=Math.hypot(nx,nz)||1;p.y=Math.max(p.y,g);cling(nx/l,nz/l,ix,iy);PW.y=ny;break}}
    if(p.y-g>.45+v*dt*1.4){P.mode='air';P.vel.y=0;P.jumpT=.2;P.noG=.2;P.pk=0;break}
    p.y+=clamp(g-p.y,-(5+v*1.6)*dt,(3.6+v*1.5)*dt);if(g<-.95)P.mode='swim';break}
  case'air':{P.jumpT+=dt;P.vel.y-=23*dt;if(want!=null){P.vel.x=damp(P.vel.x,wdir.x*MV.air,2.2,dt);P.vel.z=damp(P.vel.z,wdir.z*MV.air,2.2,dt);P.yaw+=angD(P.yaw,want)*Math.min(1,6*dt)}
    if(P.vel.y>0&&SW.near(p.x,p.z,p.y,p.y+3)){const L=.74+P.vel.y*dt;if(SW.ray(p.x,p.y+1,p.z,0,1,0,L)<L)P.vel.y=0}
    const y0=fly();if(CN.n){const cx=CN.x,cz=CN.z,q=P.vel.x*cx+P.vel.z*cz,l=mag>.2?lean(wx,wz):-q/7;if(l>.45&&!busy&&!dead&&(P.noG<=0||(P.gw+=dt)>.3)&&onWall(cx,cz,1.9,ix,iy))break;if(q<0){P.vel.x-=cx*q;P.vel.z-=cz*q}}
    const g=ground(p.x,p.z,Math.max(p.y,P.vel.y<0?y0:-99)),ab=p.y-Math.max(g,-.9);P.djT+=dt;
    // แบบต้นฉบับ: กดครั้งที่สองกระโดดซ้ำ ครั้งที่สามกางว่าว (กดเร็วไปก็จำไว้ให้)
    if(P.gp&&ab>1.1){glideOn();break}if(P.vel.y<=0)P.gp=0;
    if(jump&&P.aj&&ab>.05){P.aj=0;P.dj=1;P.djT=0;P.jumpT=0;P.vel.y=8.6;if(want!=null){P.vel.x=wdir.x*Math.max(MV.air,7.5);P.vel.z=wdir.z*Math.max(MV.air,7.5)}S.sfx('jump');fight.djump();FFX&&FFX.djump(tmp2.copy(p),sv.hero);break}
    if(jump&&ab>1.1){glideOn();break}if(jump&&P.vel.y>0)P.gp=1;land(g);break}
  case'glide':{
    if(want!=null){const d=angD(P.yaw,want),t=clamp(d*1.9,-1.5,1.5);P.yaw+=t*dt;P.bank=damp(P.bank,-t*.42,4,dt)}else P.bank=damp(P.bank,0,3,dt);
    let vy=-2.05;if(run){P.spd=damp(P.spd,31,1.1,dt);vy=-11;P.run=true}else{vy+=Math.max(0,P.spd-15)*.8;P.spd=damp(P.spd,want!=null&&Math.abs(angD(P.yaw,want))>2.3?8:15,.9,dt)}
    for(const u of updr)if(p.y<u[3]&&Math.hypot(p.x-u[0],p.z-u[1])<u[2]*1.25){vy=Math.max(vy,Math.min(13+boost,(u[3]-p.y)*1.2+1));if(!run&&p.y<u[3]-8){P.spd=damp(P.spd,7,3,dt);p.x+=(u[0]-p.x)*.45*dt;p.z+=(u[1]-p.z)*.45*dt}}
    P.vel.y=damp(P.vel.y,vy,vy>P.vel.y?2.6:2.2,dt);P.vel.x=Math.sin(P.yaw)*P.spd;P.vel.z=Math.cos(P.yaw)*P.spd;const y0=fly();
    // ร่อนชนตึก: พุ่งเข้าหาตรงๆ เกาะเลย เฉียดๆ ไถลไปตามผนัง
    if(CN.n&&!dead){const cx=CN.x,cz=CN.z,l=lean(Math.sin(P.yaw),Math.cos(P.yaw));if(l>.5&&P.noG<=0&&onWall(cx,cz,1.9,ix,iy))break;const s=Math.sin(P.yaw)*cz-Math.cos(P.yaw)*cx>=0?1:-1;P.yaw+=angD(P.yaw,Math.atan2(cz*s+cx*.12,-cx*s+cz*.12))*Math.min(1,6*dt);P.spd=damp(P.spd,9,2,dt)}
    const g=ground(p.x,p.z,Math.max(p.y,P.vel.y<0?y0:-99));if(jump){P.mode='air';P.jumpT=.2;break}land(g);rest=.5;break}
  case'climb':{rest=0;if(P.bw){wallStep(dt,ix,iy,mag,run,jump);break}if(sl<.95||G.pl&&ground(p.x,p.z,p.y)>terrainH(p.x,p.z)){P.mode='ground';break}
    const ux=gr[0]/sl,uz=gr[1]/sl,a=wdir.x*ux+wdir.z*uz,b=wdir.x*-uz+wdir.z*ux,f=1/Math.sqrt(1+sl*sl),s=run?MV.climbR:MV.climb;P.cl[0]=a;P.cl[1]=b;P.yaw+=angD(P.yaw,Math.atan2(ux,uz))*Math.min(1,10*dt);
    // หน้าผา: เท้าอยู่บนผิวดินเหมือนเดิม ส่งทิศผนังให้ท่าปีน
    if(P.wall!==PW||PW.b){PW.x=-ux*sl*f;PW.y=f;PW.z=-uz*sl*f;PW.b=false;P.wall=PW}else{const q=1-Math.exp(-9*dt),x=lerp(PW.x,-ux*sl*f,q),y=lerp(PW.y,f,q),z=lerp(PW.z,-uz*sl*f,q),l=1/Math.hypot(x,y,z);PW.x=x*l;PW.y=y*l;PW.z=z*l}
    P.st-=(mag>.1?(run?MV.tStR:MV.tSt):MV.tHang)*dt;p.x+=(ux*a*f+-uz*b*MV.side)*s*dt;p.z+=(uz*a*f+ux*b*MV.side)*s*dt;push(p,.3);if(mag>.25&&lean(wx,wz)>.55){if((P.gw+=dt)>.15&&onWall(CN.x,CN.z,2.15,ix,iy,P.gw>.4))break}else P.gw=0;p.y=ground(p.x,p.z,p.y);
    if(jump){P.vel.set(-ux*7,8,-uz*7);P.yaw=Math.atan2(-ux,-uz);p.y+=.4;P.mode='air';P.jumpT=0;P.aj=1;P.noG=.35;S.sfx('jump');break}
    if(P.st<=0){P.tired=true;P.mode='ground'}if(p.y<-.95)P.mode='swim';break}
  case'swim':{const s=run?4.8:3.1;if(want!=null)P.yaw+=angD(P.yaw,want)*Math.min(1,6*dt);P.vel.x=damp(P.vel.x,wdir.x*s,4,dt);P.vel.z=damp(P.vel.z,wdir.z*s,4,dt);p.x+=P.vel.x*dt;p.z+=P.vel.z*dt;push(p);if(lean(wx,wz)>.55){if((P.gw+=dt)>.15&&onWall(CN.x,CN.z,2.9,ix,iy))break}else P.gw=0;p.y=damp(p.y,-.92+Math.sin(tm*2)*.05,6,dt);const g=ground(p.x,p.z,p.y+.9);if(g>-.9){p.y=g;P.mode='ground'}if(jump){P.vel.y=8.5;p.y=-.5;P.mode='air';P.jumpT=0;P.aj=1}break}
  case'beast':{if(!MT||!MT.riding){P.mode='air';P.ride=null;break}if(dead){MT.off(0);break}MT.step(dt,{ix,iy,mag,want,run,jump});rest=1;break}
  case'boat':case'buf':{const v=P.ride,B=P.mode=='boat',mx=B?(run?25:16):(run?17:9.5);v.v=damp(v.v,mag*mx,B?1:3,dt);if(want!=null)v.a+=clamp(angD(v.a,want)*2.4,-(B?1.3:2.6),B?1.3:2.6)*dt*(B?clamp(v.v/5,.35,1):1);
    const nx=v.g.position.x+Math.sin(v.a)*v.v*dt,nz=v.g.position.z+Math.cos(v.a)*v.v*dt,ax=nx+Math.sin(v.a)*(B?4.5:1),az=nz+Math.cos(v.a)*(B?4.5:1),h=terrainH(ax,az),ok=B?h<-.55&&Math.hypot(ax,az)<1500:h>-.8&&(h-v.g.position.y<1.5||v.v<.1);
    if(ok){v.g.position.x=nx;v.g.position.z=nz}else v.v*=-.25;if(!B){tmp.copy(v.g.position);push(tmp);v.g.position.x=tmp.x;v.g.position.z=tmp.z}
    if(B)applyBoatSurface(v,tm,G.uWind.value,G.uRain.value,terrainH,dt,true);else{v.g.position.y=terrainH(v.g.position.x,v.g.position.z);v.g.rotation.set(Math.atan(-(W.grad(nx,nz)[0]*Math.sin(v.a)+W.grad(nx,nz)[1]*Math.cos(v.a)))*.8,v.a,0,'YXZ');}P.yaw=v.a;v.ph+=v.v*dt;P.run=run&&mag>.3;
    p.copy(v.g.position);p.y+=B?-.05:1.07+(v.g.userData.by||0);if(B){p.x-=Math.sin(v.a)*2.2;p.z-=Math.cos(v.a)*2.2}P.vel.set(Math.sin(v.a)*v.v,0,Math.cos(v.a)*v.v);
    if(jump||inp.use){inp.use=false;P.ride=null;P.mode='air';P.jumpT=0;p.y+=1;P.vel.y=8.5;v.v=0}break}
  case'naga':{P.nt+=dt;rest=1;NGI.want=want;NGI.mag=mag;NGI.run=run;P.run=run;naga.userData.head.updateMatrixWorld();if(naga.B)p.copy(naga.B.seat).addScaledVector(naga.B.seatN,-.32);else p.set(0,.95,-4.4).applyMatrix4(naga.userData.head.matrixWorld);P.yaw=naga.userData.yaw;if(jump&&P.nt>1){P.vel.set(Math.sin(P.yaw)*18,7,Math.cos(P.yaw)*18);p.y+=2;P.jumpT=.2;P.mode='air';setTimeout(()=>{if(P.mode=='air'){P.mode='glide';P.spd=22;S.sfx('open')}},450)}break}}
  if(P.mode!='climb'){P.wall=P.mant=null;P.bw=0}
  const q=Math.hypot(p.x,p.z);if(q>1500){p.x*=1500/q;p.z*=1500/q}
  if(rest&&P.mode!='climb')P.st+=26*rest*dt;P.st=clamp(P.st,0,maxSt());if(P.st<=0)P.tired=true;if(P.st>maxSt()*.3)P.tired=false}
function land(g){const p=P.pos;if(g<-.95){if(p.y<=-.9){p.y=-.92;P.mode='swim';fight?fight.fx.prim.splash(p.clone().setY(0),clamp(.9-P.vel.y*.035,.9,1.7)):burst(p.x,0,p.z,0xcff6ff);S.sfx('jump');P.vel.multiplyScalar(.3)}return}if(p.y<=g&&P.vel.y<=0||p.y<g-.5){const k=clamp((-P.vel.y-4)/22,0,1);p.y=g;P.mode='ground';P.landK=P.landT=.12+k*.22;P.landA=.08+k*.34;if(k>.3&&fight){fight.shake(k*.3);C.tgt.y-=k*.3;S.hit('big',.15+k*.3);navigator.vibrate?.(k>.6?25:12)}}}

// ---------- ท่าทาง ----------
const JN=['hip','body','head','armL','armR','foreL','foreR','legL','legR','shinL','shinR'];const cur={};
function pose(dt){const J=hero.userData.J,sp=Math.hypot(P.vel.x,P.vel.z),t={};let y=0,rx=0;JN.forEach(n=>t[n]=[0,0,0]);const s=Math.sin,c=Math.cos;
  const m=P.mode;if(m!='air')P.airS=0;if(m=='ground'){P.anim+=dt*(3.2+sp*1.05);const a=P.anim,k=clamp(sp/7,0,1.25);if(sp>1.2&&!paused){const q=Math.floor((a-1.5708)/Math.PI);if(q!==P.fq){if(P.fq!=null)S.foot(clamp(sp/9,.25,.9));P.fq=q}}else P.fq=null;if(k>.05){for(const[L,o]of[['L',0],['R',Math.PI]]){t['leg'+L][0]=-s(a+o)*.85*k;t['shin'+L][0]=Math.max(0,-c(a+o)*-1.25)*k+.1;t['arm'+L][0]=s(a+o)*.75*k;t['fore'+L][0]=-.55*k-.25*(P.run?2:0)}y=Math.abs(c(a))*.07*k;t.body[0]=.12*k+(P.run?.16:0);t.body[1]=s(a)*.14*k;t.head[0]=-.1*k}else{t.body[0]=s(tm*1.8)*.02;t.armL[0]=t.armR[0]=s(tm*1.8)*.05;t.foreL[0]=t.foreR[0]=-.2;t.head[1]=s(tm*.5)*.25}t.armL[2]=-.14;t.armR[2]=.14}
  else if(m=='air'){if(!P.airS){P.airS=1;P.lead=s(P.anim)>0?'L':'R'}const A=P.lead,D=A=='L'?'R':'L',v=clamp(P.vel.y/9,-1,1),r=clamp(v),f=clamp(-v*1.4),k=clamp(sp/5,.35,1);t['leg'+A][0]=(-1.05*r-.75*(1-r)*(1-f)-.42*f)*k-.1;t['shin'+A][0]=1.25*r+.95*(1-r)*(1-f)+.42*f;t['leg'+D][0]=(.52*r+.30*(1-r)*(1-f))*k-.12*f;t['shin'+D][0]=.62+.35*(1-r)*(1-f)-.25*f;t['foot'+A]=[.25*f,0,0];t['foot'+D]=[.5*(1-f),0,0];t.body[0]=.16*k+.10*f;t.armL=[A=='L'?.45*k:-.75*k,0,-.42-.35*f];t.armR=[A=='R'?.45*k:-.75*k,0,.42+.35*f];t.foreL[0]=t.foreR[0]=-.95+.3*f}
  else if(m=='glide'){t.armL=[-2.75,0,-.42];t.armR=[-2.75,0,.42];const w=s(tm*2.2)*.08;rx=fight.fly()?(P.run?.24:.08)+clamp(-P.vel.y*.006,-.08,.08):P.run?.95:.42+clamp(P.vel.y*-.02,-.3,.2);t.legL[0]=.35+w;t.legR[0]=.2-w;t.shinL[0]=.5;t.shinR[0]=.35;t.head[0]=-.4}
  else if(m=='climb'){P.anim+=dt*P.mag*7;const a=P.anim;{const w=P.wall;if(w&&w.b)rx=clamp(Math.asin(clamp(w.y,-1,1)),-.2,.9);else{const g=W.grad(P.pos.x,P.pos.z);P.crx=damp(P.crx??.3,clamp(Math.PI/2-Math.atan(Math.hypot(g[0],g[1])),0,.75)*.85,5,dt);rx=P.crx}if(P.mant)rx*=1-P.mant.t}for(const[L,o]of[['L',0],['R',Math.PI]]){const e=s(a+o);t['arm'+L]=[-2.4+e*.5,0,L=='L'?-.25:.25];t['fore'+L][0]=-.5-e*.3;t['leg'+L]=[-.85-e*.45,0,L=='L'?-.25:.25];t['shin'+L][0]=1.25+e*.3}t.head[0]=-.35}
  else if(m=='swim'){const k=P.swk=damp(P.swk||0,sp>.7?1:0,3.2,dt),i=1-k;P.anim+=dt*(1.6+4.6*k+(P.run?1.6:0));const a=P.anim;rx=.10+1.27*k;t.body=[-.12*k+.10*i,s(a)*.42*k,0];t.hip=[0,s(a)*.20*k,0];t.head=[-.72*k-.12*i,-Math.max(0,s(a-.5))*.75*k,0];for(const[L,o,d]of[['L',0,-1],['R',Math.PI,1]]){const f=s(a*3+o),e=s(a*1.15+o),q=c(a*1.15+o);t['leg'+L]=[(-.06+f*.24)*k+(-.62+e*.34)*i,0,d*(.04*k+(.30+.12*q)*i)];t['shin'+L][0]=(.16+.20*Math.max(0,-c(a*3+o)))*k+(.85+q*.38)*i;t['foot'+L]=[.95*k+.45*i,0,0];t['arm'+L]=[-1.5*k-.5*i,0,d*.5];t['fore'+L][0]=-.5}}
  else{t.legL=[-1.45,0,m=='boat'?.0:-.62];t.legR=[-1.45,0,m=='boat'?0:.62];t.shinL[0]=t.shinR[0]=1.35;t.armL[0]=t.armR[0]=-.75;t.foreL[0]=t.foreR[0]=-.5;y=m=='boat'?-.12:-.28;if(m==='buf'){
    const rig=P.ride?.g.userData.rig;
    t.body[0]=rig?.B.root.rotation.x*.36||0;
    t.body[2]=rig?.B.root.rotation.z*.28||0;
  }if(m=='beast'&&MT){t.legL=[-1.18+MT.rx*.5,0,-.60];t.legR=[-1.18+MT.rx*.5,0,.60];t.shinL[0]=t.shinR[0]=1.25;y=-.05;rx=MT.rx+.06;// Follow the actual stride or downstroke, with a delayed upper-body response.
    const mountRig=MT.r?.rig,beat=mountRig?.ph||0;
    const q=MT.r?.fly?s(mountRig.wp-.82)*mountRig.am*.045:
      s(beat*Math.PI*2*(mountRig?.ga>.55?1:2)-.54)*Math.min(1,sp/10)*.055;
    const brace=Math.min(.23,(MT.r?.ld||0)*.55);
    t.body[0]=.10+q+brace;t.body[2]=-.28*MT.rz;t.head[0]=-.12-q-brace*.7;
    t.armL=[-.78+q+brace,0,-.02];t.armR=[-.78+q+brace,0,.02];
    t.foreL[0]=t.foreR[0]=-.72-1.4*q-brace;if(MT.tm){t.armL[0]=t.armR[0]=-1.0;t.body[2]=(MT.tm.d||0)*.35;t.body[0]=.35}}if(m=='naga'){t.armR[0]=-2.9;t.armR[2]=.3;t.foreR[0]=-.2}}
  P.landT=Math.max(0,(P.landT||0)-dt);P.rx=damp(P.rx||0,rx,8,dt);roll(dt,m);hero.rotation.set(P.rx+P.rfx,P.yaw+P.ryw,m=='glide'?P.bank+P.rol:m=='beast'&&MT?MT.rz:0,'YXZ');hero.position.copy(P.pos).add(P.rof);
  if(fight.h){fight.h.g.visible=!gl;const lu=P.landK?1-P.landT/P.landK:1,lw=lu<.22?lu/.22:1-(lu-.22)/.78;fight.pose(dt,t,{y:y-(P.landT>0?(P.landA||.2)*lw*lw*(3-2*lw):0),air:m!='ground'})}
  if(sv.hero&&kite.userData.own!=sv.hero+(sv.kite||0)&&!fight.busy)setKite();const vb=m=='glide'&&fight.fly()&&!gl,kt=m=='glide'&&!vb?1:0,ks=damp(kite.scale.x,kt?1:.01,kt?11:16,dt);kite.scale.setScalar(ks);kite.visible=ks>.05&&!vb;kiteLive(dt,kt);if(kite.visible){const u=tmp.set(0,2.02,.12);hero.updateMatrixWorld();kite.position.copy(u.applyMatrix4(hero.matrixWorld)).y+=.05;kite.rotation.set((P.run?.55:.06)-P.vel.y*.012-P.rfx,P.yaw+Math.PI,-P.bank*1.25-P.rol,'YXZ');mount(kt,ks,dt);kite.userData.tails.forEach((q,i)=>{const a=q.geometry.attributes.position;for(let j=0;j<a.count;j++)a.setZ(j,Math.sin(tm*9+a.getY(j)*2.6+i)*.16*-a.getY(j)*.4);a.needsUpdate=true})}
  if(!sigils&&(m==='glide'||m==='beast'||m==='naga'))sigils=new SpeedSeals(scene);
  sigils?.step(dt,P,sv.hero,m==='beast'?MT?.r:null,!!sv.soft||!!TR||!!cine?.on);
  if(fight.fx){FFX??=new FlyFX(scene,G,Q,fight.fx);const rd=!gl&&fight.rk>.25,on=m=='glide'&&!gl&&(vb||ks>.5)||rd;if(rd)FD.set(Math.cos(fight.ra),0,-Math.sin(fight.ra));else if(on)FD.set(Math.sin(P.yaw),clamp(P.vel.y/Math.max(8,P.spd),-.8,.5),Math.cos(P.yaw)).normalize();if(on&&!vb&&!rd)kite.updateMatrixWorld(true);FFX.update(dt,{on,el:fight.H.el,wave:(p,k,d)=>!sv.soft&&post&&post.wave(p,k,d),heat:(p,r,d,k)=>!sv.soft&&post&&post.heat(p,r,d,k),quiet:!!sv.soft||!!TR||!!(cine&&cine.on),roar:()=>{S.cue('face_'+sv.hero);fight.shake(.16)},roll:m=='glide'&&P.rt<.75,hero:sv.hero,run:!!P.run&&!rd,ride:rd,spd:rd?14:P.spd,pos:rd?tmp2.copy(fight.h.g.position).setY(fight.h.g.position.y+1.5):tmp2.copy(P.pos).setY(P.pos.y+1.5),vy:rd?0:P.vel.y,g:KL.g,bank:rd?.5:P.bank+P.rol,asp:innerWidth/innerHeight,cam:cam.position,gnd:m=='ground',slam:()=>{fight.shake(.35);{const[n,R]=SLAM[sv.hero]||SLAM.kael;fight.fx.cast(n,{from:P.pos,to:P.pos,el:fight.H.el,R,ground:P.pos.y})}S.hit('big',.7);fight.area(P.pos.clone(),5.5,16,{el:fight.H.el,kb:7,big:1})},fwd:FD,kite:vb||rd?null:kite,tip:vb||rd?btip:ktip})}
  poseChar(dt);}
// ปีกกางแบบสปริง แอ่นตามแรงจีและการเลี้ยว · ควงสว่านตอนเริ่มพุ่ง
const KL={f:1,v:0,x:0,w:0,vy:0,g:0};P.rol=P.rfx=P.ryw=P.gh=0;P.aj=P.dj=P.gp=0;P.djT=9;P.rof=V();P.rt=9;P.rd=1;
function kiteLive(dt,kt){const n=Math.max(1,Math.ceil(dt/.012)),h=dt/n,u=KU.value;KL.g=damp(KL.g,clamp((P.vel.y-KL.vy)/Math.max(dt,.004)/16,-1,1.4),7,dt);KL.vy=P.vel.y;const tf=kt?0:1,tx=kt?.16+Math.max(KL.g,0)*.7+Math.abs(P.bank)*.38-(P.run?.24:0):0;for(let i=0;i<n;i++){KL.v+=((tf-KL.f)*150-KL.v*(kt?13:22))*h;KL.f+=KL.v*h;KL.w+=((tx-KL.x)*95-KL.w*8.5)*h;KL.x+=KL.w*h}u.set(clamp(KL.f,-.12,1),clamp(KL.x-Math.min(KL.f,0)*2,-.5,1.1),P.run?1.5:.5+Math.abs(P.bank)*.6,0)}
// ท่าเริ่มพุ่งของแต่ละตัว: Kael ควงสว่าน · Mekha ฉีกซ้ายขวาเป็นสายฟ้า · Krieng ตีลังกาหน้า · Nyx หายตัวเป็นเงา · Vex หมุนบอร์ดรอบตัว
const RQ=new T.Quaternion();
function roll(dt,m){const g=m=='glide',st=g&&P.run&&!P.wr,k=sv.hero;P.wr=g&&P.run;if(st){S.cue('dash_'+k);if(!sv.soft&&P.rt>1.2){P.rt=0;P.rd=Math.abs(P.bank)>.08?Math.sign(P.bank):-P.rd;fight.shake&&fight.shake(.07)}}P.rt+=dt;const D=({mekha:.52,krieng:.70,nyx:.60,vex:.60})[k]||.62,z=clamp(P.rt/D),on=g&&z<1,e=z*z*(3-2*z)*Math.PI*2;P.rol=P.rfx=P.ryw=P.gh=0;P.rof.set(0,0,0);if(!on)return;
  if(k=='mekha'){const w=z*3,i=Math.floor(w),f=w-i,s=(i&1?-1:1)*P.rd,q=f<.5?ss(0,.5,f):1-ss(.5,1,f);P.rof.set(Math.cos(P.yaw),0,-Math.sin(P.yaw)).multiplyScalar(s*q*1.2);P.rol=-s*q*.9;return}
  if(k=='nyx'){P.gh=Math.sin(Math.PI*z)*.45;return}
  if(k=='krieng')P.rfx=e;else if(k=='vex')P.ryw=P.rd*e;else P.rol=P.rd*e;
  const c=k=='vex'?.6:1.25;hero.rotation.set(P.rx+P.rfx,P.yaw+P.ryw,P.bank+P.rol,'YXZ');P.rof.set(0,-c,0).applyQuaternion(hero.quaternion);hero.rotation.set(P.rx,P.yaw,P.bank,'YXZ');P.rof.add(tmp.set(0,c,0).applyQuaternion(hero.quaternion))}
const SLAM={kael:['quake',4],mekha:['lightning',3.4],nyx:['nova',3],krieng:['pillar',3.2],vex:['nova3',3]};
let sigils=null,FFX=null;const FD=V(0,0,1),ktip=(i,o)=>{const t=kite.userData.tips[i>>1],e=i&1?1:-1;ktip3(o,t[0]*e,t[1],t[2]);return kite.localToWorld(o.set(o.x,o.z,-o.y))},btip=(i,o)=>{const c=fight.fb||P.pos,e=i&1?1:-1,b=i>1?-.15:-.55,w=i>1?.34:.13;return o.set(c.x+FD.x*b+FD.z*e*w,c.y+FD.y*b,c.z+FD.z*b-FD.x*e*w)};

// ยึดมือจับของปีกร่อนเข้ากับฝ่ามือจริงของฮีโร่ และเงยผืนผ้าขึ้นเท่าที่จำเป็นไม่ให้ทะลุหัว
const KM={l:V(),r:V(),v:V(),axis:V(),mid:V(),ct:V(),off:V(),q:new T.Quaternion(),tq:new T.Quaternion(),rot:new T.Quaternion(),seen:0,tw:0};
function mount(kt,ks,dt){const gp=kite.userData.grip,a=fight.h,f=KM;if(kt&&gp&&a&&a.g.visible&&a.B.hand_l&&a.B.hand_r){a.g.updateMatrixWorld(true);for(const s of['l','r']){const o=f[s];a.B['hand_'+s].getWorldPosition(o);const k=a.B['middle_01_'+s];if(k)o.lerp(k.getWorldPosition(f.v),.54)}
    f.axis.copy(f.r).sub(f.l);let sp=f.axis.length();f.v.set(1,0,0).applyQuaternion(kite.quaternion);if(f.v.dot(f.axis)<0)f.axis.negate();if(sp>.2&&sp<2*gp.half+.3){const w=ss(.30,.78,ks);f.q.setFromUnitVectors(f.v,f.axis.normalize());f.tq.copy(kite.quaternion).premultiply(f.q);f.mid.copy(f.l).add(f.r).multiplyScalar(.5);
      if(a.B.head){a.B.head.getWorldPosition(f.v);f.v.y+=.12;f.v.sub(f.mid).applyQuaternion(f.q.copy(f.tq).invert());const re=Math.hypot(f.v.y,f.v.z),cl=-.29-gp.center[1]*ks;let tw=0;if(re>.11&&f.v.y>cl&&f.v.z>.045)tw=clamp(Math.asin(clamp(cl/re,-.98,.98))-Math.atan2(f.v.y,f.v.z),-.98,0);f.tw=tw<f.tw?tw:damp(f.tw,tw,12,dt);f.tq.multiply(f.q.setFromAxisAngle(f.v.set(1,0,0),f.tw))}
      kite.quaternion.slerp(f.tq,w);f.ct.fromArray(gp.center).multiplyScalar(ks).applyQuaternion(kite.quaternion);f.mid.sub(f.ct);kite.position.lerp(f.mid,w);f.off.copy(kite.position).sub(P.pos);f.rot.copy(kite.quaternion);f.seen=1}}
  else if(!kt&&f.seen){const w=ss(.05,.9,ks);kite.position.lerp(f.mid.copy(P.pos).add(f.off),w);kite.quaternion.slerp(f.rot,w)}}
// ---------- กล้อง ----------
const PU=[0,.35,.7,1.05];
function camera(dt){C.look+=dt;const m=P.mode,sp=Math.hypot(P.vel.x,P.vel.z);if((m=='glide'||m=='boat'||m=='buf'||m=='beast'||m=='naga')&&C.look>(m=='beast'?.8:1.3)&&(P.mag>.05||m!='buf')){C.yaw+=angD(C.yaw,P.yaw)*(1-Math.exp(-(m=='naga'?2.4:1.5)*dt));C.pitch=damp(C.pitch,m=='glide'?.26:m=='naga'?.52:m=='beast'?(MT&&MT.r&&MT.r.fly?.27:.19):.2,1.2,dt)}else if((m=='ground'||m=='air')&&lid===null){const L=sv.cam&&C.look>(touch?.7:1.6)?fight.focus():null;if(L)C.yaw+=angD(C.yaw,Math.atan2(L.x-P.pos.x,L.z-P.pos.z))*(1-Math.exp(-2.4*dt));
    else if(touch&&sv.cam){const d=angD(C.yaw,P.yaw);if(C.look>.7&&P.mag>.25&&Math.abs(d)<2.3)C.yaw+=clamp(d,-1.2,1.2)*P.mag*(1-Math.exp(-.62*dt))}else if(m=='ground'&&C.look>2.5&&P.mag>.3&&inp.y>.1)C.yaw+=angD(C.yaw,P.yaw)*(1-Math.exp(-.5*dt))}else if(m=='climb'&&P.bw&&sv.cam&&lid===null&&C.look>1.1&&Math.abs(P.rot)<2)C.yaw+=angD(C.yaw,P.yaw)*(1-Math.exp(-.9*dt));
  C.dist=damp(C.dist,fight.rk>.05?9.4:({glide:fight.fly()?(P.run?8:6.9):9.5,boat:12,buf:8,naga:21,climb:7.5,beast:MT&&MT.r?MT.r.s.cam*(MT.r.fly?1.25:1)+Math.min(sp,30)*.05:8})[m]||(fight.boss?({colossus:14,nakha:14,golem:8.4})[fight.boss.k]||7:fight.zoom>0?7.6:5)*(C.zm||1),C.zm&&Math.abs(C.zm-(C.z0||1))>.01?(C.z0=damp(C.z0||1,C.zm,6,dt),9):2.5,dt);tmp.copy(P.pos);tmp.y+=m=='naga'?3:1.55;{const B=fight.boss&&m=='ground'||m=='air'&&fight.boss?1:0;C.sh=damp(C.sh||0,B,2.2,dt);const o=C.sh*(innerWidth>innerHeight?1.35:.55);tmp.x-=Math.cos(C.yaw)*o;tmp.z+=Math.sin(C.yaw)*o;tmp.y+=C.sh*.35}if(tmp.distanceTo(C.tgt)>40)C.tgt.copy(tmp);const kk=m=='naga'||P.ride||m=='glide'?26:16;C.tgt.x=damp(C.tgt.x,tmp.x,kk,dt);C.tgt.z=damp(C.tgt.z,tmp.z,kk,dt);C.tgt.y=damp(C.tgt.y,tmp.y,m=='ground'?9:kk,dt);
  const cp=Math.cos(C.pitch),d=CD.set(-Math.sin(C.yaw)*cp,Math.sin(C.pitch),-Math.cos(C.yaw)*cp);let D=C.dist,nc=0;if(m!='naga')for(const c of cols){if(c[4])continue;const R=c[2]+.3,dx=c[0]-C.tgt.x,dz=c[1]-C.tgt.z;if(R>1.2&&c[3]>C.tgt.y-1&&Math.abs(dx)<R+C.dist&&Math.abs(dz)<R+C.dist&&dx*dx+dz*dz>R*R)NC[nc++]=c}
  for(let q=1;q<=10;q++){const r=C.dist*q/10,x=C.tgt.x+d.x*r,z=C.tgt.z+d.z*r,y=C.tgt.y+d.y*r;let w=y<Math.max(terrainH(x,z),0)+.35,wc=0;for(let i=0;i<nc&&!w;i++){const c=NC[i],dx=x-c[0],dz=z-c[1],R=c[2]+.3;w=wc=y<c[3]&&dx*dx+dz*dz<R*R}if(w){D=Math.max(wc?1.1:1.6,r-C.dist/10);break}}
  // ตึกจริงบังกล้อง: ยิงจากหัวตัวละครไปหากล้อง ถ้าที่แคบให้เงยกล้องขึ้นเหนือหัวแทนการทะลุกำแพง
  if(m!='naga'){const hx=P.pos.x,hy=P.pos.y+1.5,hz=P.pos.z,cy=Math.cos(C.yaw),sy=Math.sin(C.yaw),sx=-cy*.24,sz=sy*.24,at=(e,w)=>{const q=C.pitch+e,k=Math.cos(q);return C.dist*SW.boom(hx,hy,hz,C.tgt.x-sy*k*C.dist,C.tgt.y+Math.sin(q)*C.dist,C.tgt.z-cy*k*C.dist,sx,sz,w)};
    // กราฟิกต่ำ: เช็กกำแพงเฟรมเว้นเฟรม ใช้ผลล่าสุดซ้ำ
    const sk=Q<1&&C.hb!=null&&(C.fr=!C.fr);let e=C.pe||0,D2,S2;if(sk){D2=C.hb*C.dist;S2=C.sb*C.dist}else{D2=at(C.pk||0,1);S2=SW.bm.s*C.dist;C.hb=D2/C.dist;C.sb=S2/C.dist;e=0;if(D2<2.4||C.pk>.01){let b=-1;for(const t of PU){if(C.pitch+t>1.35)break;const q=t==C.pk?D2:at(t,0);if(q>b+.25){b=q;e=t}if(q>2.4)break}}C.pe=e}
    const p0=C.pk||0;C.pk=damp(p0,e,e>p0?9:2.5,dt);if(C.pk<.004)C.pk=0;if(C.pk){const q=C.pitch+C.pk,k=Math.cos(q);d.set(-sy*k,Math.sin(q),-cy*k)}let B=D2;if(!sk&&Math.abs(C.pk-p0)>.02){B=at(C.pk,1);S2=SW.bm.s*C.dist}B=Math.max(.35,B);C.hd=B;if(B<D)D=B;D=Math.min(D,Math.max(.35,S2))}else C.hd=1e9;
  // ดึงกล้องเข้าแบบสปริง (ไม่กระตุก เข้าเร็ว) ปล่อยออกช้า และไม่เกินระยะที่ชนกำแพงจริง
  if(C.D==null)C.D=D;if(D<C.D){const w=15,x=C.D-D,v=C.dv||0,t1=(v+w*x)*dt,ex=Math.exp(-w*dt);C.D=D+(x+t1)*ex;C.dv=(v-w*t1)*ex}else{C.dv=0;C.D=damp(C.D,D,2.6,dt)}if(C.D>C.hd){C.D=C.hd;if(C.dv>0)C.dv=0}
  cam.position.copy(C.tgt).addScaledVector(d,C.D);{const X=cam.position.x,Z=cam.position.z,q=.8;cam.position.y=Math.max(cam.position.y,Math.max(terrainH(X,Z),terrainH(X+q,Z),terrainH(X-q,Z),terrainH(X,Z+q),terrainH(X,Z-q),0)+.42)}
  fight.camFx(dt);if(ending&&nagaT<9.5){const hp=naga.userData.head.position;const a=2.2+nagaT*.05;cam.position.lerp(tmp2.set(Math.cos(a)*30,13,-40+Math.sin(a)*30),ss(0,2,nagaT));cam.lookAt(lerp(C.tgt.x,hp.x,.5),Math.max(6,hp.y*.6),lerp(C.tgt.z,hp.z,.5))}else{cam.lookAt(C.tgt);const cr=C.rl=damp(C.rl||0,m=='glide'&&!sv.soft?-P.bank*.16:0,3,dt);(fight.shR||Math.abs(cr)>.002)&&cam.rotateZ((fight.shR||0)+cr)}
  if(fight.h){cam.updateMatrixWorld();G.uPv.value.copy(P.pos);G.uPv.value.y+=1.15;G.uPv.value.applyMatrix4(cam.matrixWorldInverse.copy(cam.matrixWorld).invert());fight.h.uF.value=Math.max((P.gh||0)*.86,m=='naga'?0:ss(1.35,.55,cam.position.distanceTo(tmp.copy(P.pos).setY(P.pos.y+1.35)))*.92)}
  const f=(innerWidth<innerHeight?68:58)+(m=='glide'?clamp(P.spd-14,0,18)*.8+(sv.soft?0:Math.max(0,1-P.rt/.5)*7):m=='beast'?clamp(sp-8,0,22)*.62:P.run?4:0);if(Math.abs(cam.fov-f)>.05){cam.fov=damp(cam.fov,f,3,dt);cam.updateProjectionMatrix()}}

// ---------- โลกเคลื่อนไหว ----------
let LMP=null;
const DM=new T.Object3D(),DC=new T.Color();
function world(dt){tm+=dt;updateSiam?.(P.pos);sv.t=(sv.t+dt/36)%24;const hr=sv.t,d=W.dayColors(hr),n=d.night;G.uTime.value=tm;storm=cine&&cine.storm!=null?cine.storm:fight?Math.max(.2*(1-sv.bk.length/6),fight.sky(dt)):0;{const k=storm*.88,m=(a,b)=>a.map((v,i)=>lerp(v,b[i],k)),q=1-n*.72;d.zen=m(d.zen,[.075*q,.07*q,.08*q]);d.hor=m(d.hor,[.27*q,.205*q,.175*q]);d.glow=m([...d.glow],[.42*q,.12*q,.05*q]);d.sun*=1-.38*storm;if(rain){const kk=ss(620,430,Math.hypot(P.pos.x+60,P.pos.z+700))*ss(110,150,P.pos.y);if(rain.step(playing?dt:0,Math.max(kk,storm>.7?1:0)))S.thunder&&S.thunder();const w=G.uRain.value,l=(a,b)=>a.map((v,i)=>v+(b[i]*(1-n*.75)-v)*w*.72);d.zen=l(d.zen,[.20,.125,.115]);d.hor=l(d.hor,[.44,.30,.25]);d.glow=d.glow.map(v=>v*(1-w*.85));d.sun*=1-.62*w;d.amb*=1+.16*w;S.rain&&S.rain(w)}d.amb*=1+.18*storm}{const k=cine&&cine.calm!=null?cine.calm:sv.end?.85:0;G.uCalm&&(G.uCalm.value=k);if(k){const l=(a,b)=>a.map((v,i)=>lerp(v,b[i]*(1-n*.8),k));d.zen=l(d.zen,[.20,.40,.62]);d.hor=l(d.hor,[.60,.56,.50]);d.glow=l([...d.glow],[.62,.42,.22]);d.col=l([...d.col],[1,.92,.78]);d.sun=lerp(d.sun,Math.max(d.sun,3.1),k);d.amb*=1+.22*k}}G.uHeat&&(G.uHeat.value=.62+.12*Math.sin(tm*.9));G.uWind.value=damp(G.uWind.value,.22+sv.s.length*.16,.5,dt);G.uNight.value=n;G.uPl.value.copy(P.pos);
  const a=(hr-6)/12*Math.PI,sd=G.uSunDir.value.set(Math.cos(a)*.80,Math.max(.10+Math.sin(a)*.34,-.3),.74).normalize();G.uZen.value.fromArray(d.zen);G.uHor.value.fromArray(d.hor);G.uSunGlow.value.setRGB(...d.glow,T.LinearSRGBColorSpace);
  scene.fog.color.setRGB(...d.hor,T.LinearSRGBColorSpace);const alt=clamp(P.pos.y/400,0,1);scene.fog.density=G.uFog.value=1/lerp(lerp(620,330,Math.max(storm,G.uRain.value*.55)),1700,alt);
  const ld=n>.5?tmp.set(-.42,.62,-.5).normalize():tmp.copy(sd);ld.y=Math.max(ld.y,.24);ld.normalize();sun.color.setRGB(...d.col,T.SRGBColorSpace);sun.intensity=d.sun*1.14*(.45+.55*Math.abs(clamp((n>.5?.6:sd.y)*4,0,1)));const u=SB*2/sun.shadow.mapSize.x*4;tmp2.set(Math.round(P.pos.x/u)*u,Math.round(P.pos.y/u)*u,Math.round(P.pos.z/u)*u);sun.target.position.copy(tmp2);sun.position.copy(tmp2).addScaledVector(ld,200);(hld??=V()).copy(ld);if(LMP){LMP.step(ld,tm,G.uRain.value,P.pos);if(post)post.U.ex.value=1+LMP.eye(ld,P.pos,terrainH,dt,W.CAN)*(n>.5?.18:.58)}
  hemi.color.setRGB(...d.zen.map((v,i)=>lerp(v,d.hor[i],.5)*.36+[.40,.425,.475][i]),T.SRGBColorSpace);hemi.groundColor.setRGB(.24+.08*(1-n),.22+.07*(1-n),.19+.05*(1-n),T.SRGBColorSpace);hemi.intensity=d.amb*2.75;G.uSunL.value.copy(sun.color).multiplyScalar(n>.5?0:sun.intensity*.5);
  // แสงฉากสำหรับควัน ฝุ่น หิน (สีจอ)
  {const E=G.fxE??={dir:V(),sun:[0,0,0],amb:[0,0,0],gnd:[.2,.18,.15],fog:[0,0,0,0]},k=clamp(sun.intensity/2.6,0,1)*(n>.5?.42:1);E.dir.copy(ld);for(let i=0;i<3;i++){E.sun[i]=clamp((d.col[i]*.92+.05)*k+d.glow[i]*.18,0,1.1);E.amb[i]=clamp(d.hor[i]*.42+d.zen[i]*.26+.05*(1-n)+.035,0,1);E.fog[i]=d.hor[i]}E.fog[3]=scene.fog.density}
  water.position.x=cam.position.x;water.position.z=cam.position.z;SK.ashenWake.update(P,tm,terrainH);
  M.LAMP.color.setScalar(.55+n*1.4);glow.material.opacity=n*.6;glow.material.color.setScalar(1);lampM.visible=true;
  for(const f of feathers)if(!f.got){f.m.rotation.y=tm*1.6+f.i;f.m.position.y+=Math.sin(tm*2+f.i)*.0025;if(f.m.position.distanceTo(P.pos)<2.7){f.got=true;f.m.visible=false;sv.f.push(f.i);save();S.sfx('pick');burst(f.m.position.x,f.m.position.y,f.m.position.z,0xffd86a);toast(`ขนครุฑ ${sv.f.length}/${feathers.length} · แรงสูงสุดเพิ่มขึ้น`);P.st=maxSt();refresh()}}
  for(const b of[...bells,...kbells.map(k=>k.m),SHR.gong]){const q=b.userData;q.sw*=Math.exp(-dt*.7);b.rotation.x=Math.sin(tm*5)*q.sw*.5+Math.sin(tm*1.4)*.03}
  if(wave.visible){const q=wave.userData;q.t+=dt;const r=q.t*150;wave.scale.set(r,60+r*.3,r);wave.material.opacity=Math.max(0,.9-q.t/3.4);if(q.t>3.4)wave.visible=false}
  if(G.bt>0){G.bt-=dt;const A=G.burst.geometry.attributes.position;G.bv.forEach((b,i)=>{b[4]-=9*dt;b[0]+=b[3]*dt;b[1]+=b[4]*dt;b[2]+=b[5]*dt;A.setXYZ(i,b[0],b[1],b[2])});A.needsUpdate=true;G.burst.material.opacity=clamp(G.bt,0,1)}G.burst.visible=G.bt>0;
  fire.visible=n>.2&&P.pos.y<60;if(fire.visible){fire.material.opacity=n*(.7+.3*Math.sin(tm*3));const A=fire.geometry.attributes.position;fire.userData.forEach((f,i)=>{const x=P.pos.x+(((f[0]+tm*.4-P.pos.x)%60)+60)%60-30,z=P.pos.z+(((f[1]-P.pos.z)%60)+60)%60-30;A.setXYZ(i,x+Math.sin(tm+i)*.8,landY(x,z)+.6+(f[2]%2)+Math.sin(tm*1.3+i*2)*.5,z+Math.cos(tm*.8+i)*.8)});A.needsUpdate=true}
  skyLan.visible=n>.15;if(skyLan.visible){skyLan.userData.forEach((l,i)=>{const y=(l[1]+tm*2.4)%170;DM.position.set(l[0]+Math.sin(tm*.2+l[3])*9+y*.35,18+y,l[2]+Math.cos(tm*.17+l[3])*9);DM.rotation.set(0,0,0);DM.scale.setScalar(2.1*ss(0,12,y)*ss(170,135,y)*ss(.15,.5,n)+.001);DM.updateMatrix();skyLan.setMatrixAt(i,DM.matrix)});skyLan.instanceMatrix.needsUpdate=true}
  FW&&FW.update(dt,tm,P.pos);
  for(const h of npcs){const dx=P.pos.x-h.x,dz=P.pos.z-h.z,q=Math.hypot(dx,dz);if(q<85&&!h.A&&!h.w&&tm>=(h.retryAt||0)&&!npcs.some(o=>o.w===1)){h.w=1;Promise.all([loadA(h.k),loadMot().catch(()=>0)]).then(([a])=>{h.A=new Actor(a,{sim:Q>0?1:0});if(lib())h.A.mix=new Mixer({granny:{idle:'idleO',alt:0},det:{idle:'idleS',alt:0},somchai:{idle:'idleN',alt:'idle'}}[h.k]||{}),h.A.per=new Persona(h.k);h.A.g.position.set(h.x,h.y,h.z);if(h.k=='somchai'&&h.A.parts.deck)h.A.parts.deck.visible=true;scene.add(h.A.g);h.w=0}).catch(e=>{console.warn('NPC',e);h.w=0;h.retryAt=tm+8})}
    if(h.A&&q>130){h.A.dispose();h.A=null;if(h.k!=sv.hero&&!npcs.some(o=>o.k==h.k&&(o.A||o.w==1))&&!fight.foes.some(f=>f.d.asset==h.k))unloadA(h.k)}if(!h.A||q>60)continue;h.A.lod(q/lodK);h.t+=dt;const s=Math.sin,t=h.t,near=q<9;h.a+=angD(h.a,near?Math.atan2(dx,dz):h.a0)*Math.min(1,3*dt);h.A.g.rotation.y=h.a;const tb={body:[.03+s(t*1.5)*.018,s(t*.4)*.05,0],head:[near?0:s(t*.5)*.08,near?0:s(t*.37)*.35,0],armL:[-.12+s(t*1.5)*.02,0,-.16],armR:[-.10,0,.16],foreL:[-.32,0,0],foreR:[-.32,0,0],legL:[0,0,-.05],legR:[0,0,.05]};let g={rate:7};
    if(h.k=='granny')g={r:[-.30,.98,.22],w:[.04,-.94,.34],e:[0,0,1],rate:7},tb.body[0]=.16;else if(h.k=='det'){if(!near){const k=t%1.5;tb.body=k<.75?[.10,-.42,-.05]:[.40,.10,.03];tb.head=k<.75?[.14,.2,0]:[-.10,-.05,0];g=k<.75?{r:[-.34,1.50,.18],w:[.1,.75,-.5],e:[0,0,1],rate:7}:{r:[-.20,1.06,.48],w:[.15,-.1,1],e:[0,-1,0],rate:26};if(k>.8&&h.k0<=.8){q<42&&S.hit('hit',.35-q*.008);fight.fx.prim.spr({type:0,p:tmp.set(h.x+s(h.a)*.95,h.y+1.35,h.z+Math.cos(h.a)*.95).clone(),n:9,shape:'ball',r:.05,spd:[1.5,4],life:[.2,.5],size:[.10,.02],add:1,col:['#ff7a1a','#ffd890']})}h.k0=k}else g={r:[-.42,1.00,.16],w:[-.1,-.7,.7],e:[0,-1,0],rate:7}}else if(h.k=='somchai'&&near){tb.armR=[-.7,0,.25];tb.foreR=[-1.2+s(t*5)*.15,0,0]}
    const X=h.A.mix;let mo={};if(X){const wk=h.k=='det'&&!near;if(h.k=='somchai'){if(near&&!h.wv){h.wv=1;X.play('wave',[[0,.2],[2.6,3.4]],{in:.3,out:.5,leg:0,tor:.6,arm:1,tag:'wave'})}if(q>14)h.wv=0}const E=h.A.per,tk=!!(dlg&&dlg.n==h.n);E.step(dt,{sp:0,cbt:0,act:0,on:1,look:near,talk:tk,hi:near,quiet:wk||X.playing('wave'),gw:h.A.gw});if(wk)E.K=null;g=E.hand(g,1);const M=X.step(dt,{sp:0,ready:0});h.lk=damp(h.lk||0,near?.85:0,4,dt);h.ly=damp(h.ly||0,near?clamp(angD(h.a,Math.atan2(dx,dz)),-1,1):0,5,dt);if(M)mo={pe:E,m:M,mw:{leg:wk?.35:h.k=='granny'?.6:1,tor:wk?.15:h.k=='granny'?.55:1,arm:[g.r?0:1,h.k=='granny'?.6:1]},look:[h.ly,h.k=='granny'?-.15:0,h.lk],sway:wk?0:.4};if(h.k=='somchai'&&near){delete tb.armR;delete tb.foreR}}const cy=Math.cos(h.a),sy=Math.sin(h.a);h.A.drive(dt,tb,g,{k:1-Math.exp(-14*dt),dt,gr:q<30?(x,z)=>{const X=h.x+x*cy+z*sy,Z=h.z-x*sy+z*cy;return terrainH(X,Z)+Math.max(.004,PL.lift(X,Z))-h.y}:null,tilt:q<30,...mo});h.A.cloth(dt);if(h.gh){const U=h.A.u,k=.5+.5*Math.sin(tm*1.7+h.x);U.uEmi.value.setRGB(.30,.80,1);U.uFl.value.set(.10+.03*k,.24+.06*k,.34+.08*k);U.uDis.value=.20+.035*Math.sin(tm*.9+h.z);h.A.g.position.y=h.y+.05+.04*Math.sin(tm*1.3+h.x);if(q<40&&(h.pe=(h.pe||0)-dt)<0){h.pe=.22;fight.fx.prim.embers(tmp.set(h.x,h.y+.3,h.z).clone(),1,'bolt',{r:.5,up:[.5,1.4],size:[.05,.015],life:[1,2],gap:.3})}}}
  for(const v of vehicles){const L=v.g.userData.legs;if(L){if(oxFar(v.g,lodK)&&v!=P.ride)continue;ox(v.g,v.v,paused&&v===P.ride?0:dt,tm+v.a,v!=P.ride)}else if(v!=P.ride){if(v.t==='boat')applyBoatSurface(v,tm,G.uWind.value,G.uRain.value,terrainH,dt,false);else v.g.position.y=Math.sin(tm*1.3+v.a)*.06}}
  MT&&MT.frame(dt);
  if(flw){const g=flw.g,L=g.userData.legs;let mv=0;if(flw.on){const dx=P.pos.x-g.position.x,dz=P.pos.z-g.position.z,q=Math.hypot(dx,dz);if(q>120){g.position.x=P.pos.x-Math.sin(P.yaw)*8;g.position.z=P.pos.z-Math.cos(P.yaw)*8}if(q>4.5){mv=Math.min(13,q*1.1);g.position.x+=dx/q*mv*dt;g.position.z+=dz/q*mv*dt;g.rotation.y+=angD(g.rotation.y,Math.atan2(dx,dz))*Math.min(1,6*dt)}}g.position.y=Math.max(terrainH(g.position.x,g.position.z),-.5);flw.a+=mv*dt;if(!oxFar(g,lodK))ox(g,mv,dt,tm,0)}
  if(nagaT>=0){nagaT+=dt;naga.visible=true;const{head}=naga.userData;nagaDrive(dt);const A=nagaP(nagaT),b=NGC?nagaP(nagaT-.12):nagaPos(nagaT+.12);if(NGC)b.subVectors(A,b).add(A);head.position.copy(A);head.lookAt(b);naga.userData.yaw=Math.atan2(b.x-A.x,b.z-A.z);
    if(!naga.A&&!naga.w){naga.w=1;loadA('nakha').then(q=>{naga.A=new Actor(q,{scale:6.4});scene.add(naga.A.g);naga.B=new Serpent(scene,96,Q?20:14);naga.nk={sc:6.4,prof:napeOf(naga.A.g)}})}
    // ระยะข้อเท่ากัน: เดินย้อนตามเส้นทาง
    if(naga.A){naga.A.g.position.copy(head.position);naga.A.g.quaternion.copy(head.quaternion);naga.A.beast(dt,ride(naga,dt,tm),8);const U=V(0,1,0).applyQuaternion(head.quaternion),f=V(0,0,1).applyQuaternion(head.quaternion),L=naga.L??=[...Array(97)].map(()=>V()),sc=6.4;let t=nagaT,i=0,g=0,s=-.14*sc,gone=0;const o=V(),prev=A.clone(),st=k=>k<18?.5:1.62,put=(q,s)=>L[i++].copy(q).addScaledVector(U,CY*sc*(1-ss(1,10,s)));while(s<=0){put(o.copy(A).addScaledVector(f,-s),s);s+=.45}while(i<97&&g++<2200){t-=.016;nagaP(t,o);gone+=o.distanceTo(prev);prev.copy(o);if(gone>=s){put(o,s);s+=st(i)}}while(i<97)L[i].copy(L[i++-1]);swim(L,tm);naga.B.set(L,k=>NR(k,1.28),k=>1.5*(1-k)+(k>.9?26*(k-.9):0),k=>k>.88?19*(k-.88):0,naga.nk,5.9)}if(nagaT>4000&&!NGC)nagaT=40}
  const spd=P.vel.length();streak.material.uniforms.o.value.copy(P.pos);if(spd>1)streak.material.uniforms.v.value.copy(P.vel).normalize();streak.material.uniforms.k.value=damp(streak.material.uniforms.k.value,P.mode=='glide'?clamp((spd-14)/20,0,1)*.4:P.mode=='naga'?.8:0,3,dt);
  ring3.forEach((m,i)=>{if(m.visible)m.scale.setScalar(race&&race.i==i?1+Math.sin(tm*6)*.05:.9)});
  if(race&&fight&&fight.hp<=0)endRace(0);
  if(race){race.t-=dt;const m=ring3[race.i];if(m.position.distanceTo(tmp.copy(P.pos).setY(P.pos.y+1.2))<6.4){m.visible=false;race.i++;S.sfx('ring');if(P.mode=='glide'){P.spd=Math.max(P.spd,20);P.vel.y=Math.max(P.vel.y,1)}if(race.i>=ring3.length){endRace(1)}else ring3[race.i].material.color.set(0x5affd0)}else if(race.t<=0)endRace(0);if(race){$('race').hidden=false;$('race').textContent=`ห่วง ${race.i}/${ring3.length} · ${Math.ceil(race.t)} วินาที`}}
  terr.update(P.pos.x,P.pos.z,1);forest.update(P.pos.x,P.pos.z,terr);
  S.ambient(P.mode=='glide'||P.mode=='naga'?spd:spd*.3,P.pos.y<14&&terrainH(P.pos.x,P.pos.z)<4?1:.15*(P.pos.y<40),tm)}
const vehicles={*[Symbol.iterator](){for(const a of acts)if(a.fol&&a.veh)yield a.veh}};

// ---------- HUD ----------
let act=null,ht=0,pv=0;const ring=$('sr'),RL=TAU*17;const mapC=document.createElement('canvas'),revC=document.createElement('canvas');const MS=512,m2=v=>(v+W.HALF)/(W.HALF*2)*MS;
function drawMap(){mapC.width=mapC.height=MS;const x=mapC.getContext('2d'),im=x.createImageData(MS,MS);for(let j=0;j<MS;j++)for(let i=0;i<MS;i++){const k=(j*2)*W.N+i*2,h=W.H[k],o=(j*MS+i)*4;let c;if(h<0){const t=clamp(-h/9.5,0,1);c=[lerp(66,20,t),lerp(40,14,t),lerp(38,16,t)]}else{const s=clamp(.92+(W.NRM[k*4]*-.7+W.NRM[k*4+2]*-.5)/127,.55,1.35);{const q=Math.min((W.COL[k*4]*.3+W.COL[k*4+1]*.6+W.COL[k*4+2]*.1)*s,105);c=[q*1.42+22,q*1.16+12,q*.98+8]}}im.data[o]=c[0];im.data[o+1]=c[1];im.data[o+2]=c[2];im.data[o+3]=255}x.putImageData(im,0,0);revC.width=revC.height=32;const r=revC.getContext('2d');r.fillStyle='#17120f';r.fillRect(0,0,32,32);sv.rev.forEach(k=>r.clearRect(k%32,k/32|0,1,1))}
function reveal(){const i=m2(P.pos.x)/16|0,j=m2(P.pos.z)/16|0,R=P.pos.y>90?4:P.pos.y>40?3:2;for(let a=-R;a<=R;a++)for(let b=-R;b<=R;b++){if(a*a+b*b>R*R+1)continue;const X=i+a,Y=j+b,k=Y*32+X;if(X<0||Y<0||X>31||Y>31||sv.rev.includes(k))continue;sv.rev.push(k);revC.getContext('2d').clearRect(X,Y,1,1)}}
const mark=(x,X,Y,r,c)=>{x.beginPath();x.arc(X,Y,r,0,TAU);x.fillStyle=c;x.fill();x.lineWidth=r*.4;x.strokeStyle='#fff';x.stroke()};
const skull=(x,X,Y,r)=>{x.save();x.translate(X,Y);x.rotate(Math.PI/4);x.fillStyle='#b3121f';x.strokeStyle='#f2dcd8';x.lineWidth=r*.3;x.fillRect(-r*.8,-r*.8,r*1.6,r*1.6);x.strokeRect(-r*.8,-r*.8,r*1.6,r*1.6);x.restore()};
function mini(){const c=$('mm'),x=c.getContext('2d'),s=c.width,z=2.3;x.clearRect(0,0,s,s);x.save();x.translate(s/2,s/2);x.rotate(C.yaw-Math.PI);x.scale(z,z);x.translate(-m2(P.pos.x),-m2(P.pos.z));x.fillStyle='#140e10';x.fillRect(-300,-300,1200,1200);x.drawImage(mapC,0,0);x.imageSmoothingEnabled=true;x.drawImage(revC,0,0,MS,MS);const RT_=-(C.yaw-Math.PI);for(const s of LMS())pin(x,m2(s.x),m2(s.z),5.4,'chedi','#e2b84a',RT_);SHR.forEach((q,i)=>pin(x,m2(q.x),m2(q.z),7,'bell',lit(i)?'#2fe0b4':'#f0962a',RT_));if(quest)for(const s of quest.marks())pin(x,m2(s.x),m2(s.z),6.2,'scroll',s.back?'#5affc8':'#a98bff',RT_);if(MT)for(const b of MT.marks())bpin(x,m2(b.x),m2(b.z),6.6,b.k,RT_);for(const k of BOSSES)if(!sv.bk.includes(k)&&(k!='nakha'||sv.s.length==5)){const q=BAT(k);pin(x,m2(q.x),m2(q.z),7.6,'skull','#e0301f',RT_)}x.restore();
  // ลูกศรเป้าหมาย
  const T0=race?ring3[race.i].position:obj.p;if(T0){const dx=T0.x-P.pos.x,dz=T0.z-P.pos.z,a=Math.atan2(dx,dz)-C.yaw,q=Math.hypot(dx,dz);if(q>100){x.save();x.translate(s/2,s/2);x.rotate(-a);x.beginPath();x.moveTo(0,-s/2+6);x.lineTo(17,-s/2+36);x.lineTo(-17,-s/2+36);x.fillStyle='#ffb52e';x.fill();x.restore()}$('od').textContent=q>25?`${Math.round(q)} ม.`:''}else $('od').textContent='';
  x.save();x.translate(s/2,s/2);x.rotate(angD(P.yaw,C.yaw));x.beginPath();x.moveTo(0,-19);x.lineTo(14,16);x.lineTo(0,7);x.lineTo(-14,16);x.closePath();x.fillStyle='#fff';x.strokeStyle='#1c0f0a';x.lineWidth=2.5;x.stroke();x.fill();x.restore()}
let rq=-1,rs='';function hud(dt){lmSeen(dt);way();const m=maxSt(),f=P.st/m,q=f<.995?(f*160|0)/160:1,sc=P.tired?'#ff5a4a':f<.3?'#ff9a3a':'#8be04e';if(q!=rq){if((q<1)!=(rq<1)||rq<0)ring.style.opacity=q<1?1:0;rq=q;ring.lastElementChild.style.strokeDashoffset=RL*(1-q)}if(sc!=rs){rs=sc;ring.lastElementChild.style.stroke=sc}

  if((ht-=dt)>0)return;ht=.1;act=null;let b=1e9;if(!P.ride&&!dlg&&P.mode!='naga'&&P.mode!='glide')for(const a of acts){if(a.cond&&!a.cond())continue;const x=a.fol?a.fol.position.x:a.x,z=a.fol?a.fol.position.z:a.z,y=a.fol?a.fol.position.y+1:a.y,d=Math.hypot(x-P.pos.x,z-P.pos.z);if(d<a.r&&Math.abs(y-P.pos.y)<4&&d/a.r<b){b=d/a.r;act=a}}
  const l=P.mode=='beast'?(MT.tm?'':'ลง'):P.ride?'ลงจาก'+(P.mode=='boat'?'เรือ':'ควาย'):act?(typeof act.label=='function'?act.label():act.label):'';$('use').hidden=!l;if(l)$('ul').textContent=l;
  ico($('jump').firstElementChild,P.mode=='air'&&!P.aj||P.mode=='glide'?'kite':'jump');if(l&&P.mode!='beast')ico($('use').firstElementChild,/คุย|อ่าน/.test(l)?'scroll':/ศาล|ระฆัง|ฆ้อง|กระดิ่ง/.test(l)?'bell':/กองไฟ/.test(l)?'fire':'hand');$('jl').textContent=P.mode=='air'?P.aj?'โดดซ้ำ':sv.hero=='vex'?'ขี่บอร์ด':'กางว่าว':P.mode=='glide'?sv.hero=='vex'?'ลงบอร์ด':'หุบว่าว':P.mode=='beast'?(MT.r&&MT.r.s.fly?(MT.r.fly?'ไต่ขึ้น':'บิน'):'กระโดด'):P.ride?'ลง':P.mode=='naga'?'ร่อนลง':'กระโดด';$('rl').textContent=P.mode=='glide'||P.mode=='beast'&&MT.r&&MT.r.fly?'พุ่ง':P.mode=='beast'?'ควบ':P.mode=='naga'?'ไต่ขึ้น':'วิ่ง';
  mini();tips();if((pv+=.1)>1){pv=0;reveal();obj();if(P.mode=='ground'&&!G.pl){sv.pos=[P.pos.x,P.pos.y,P.pos.z]}else if(P.mode=='ground')sv.pos=[P.pos.x,P.pos.y+.5,P.pos.z];save();PLACES.forEach((q,i)=>{if(sv.p.includes(i)||Math.hypot(P.pos.x-q[1],P.pos.z-q[2])>q[3])return;if((i==8||i==11)&&P.pos.y<250)return;sv.p.push(i);save();if(!fight.boss)banner(q[0],`ค้นพบสถานที่ ${sv.p.length}/${PLACES.length}`,3800,'chedi');S.gong(2,.12);obj()})}
  const h=sv.t|0,mi=(sv.t%1*60|0);$('clk').textContent=String(h).padStart(2,'0')+':'+String(mi-mi%10).padStart(2,'0')}

// ---------- ที่ใหม่บนแผนที่: ปุ่มพาไปถึงที่ และโหมดพาทัวร์ ----------
// A จุดที่ผู้เล่นไปยืน [x,z] · T ตัวสถานที่ [x,z] · c0→c1 ทางกล้องทัวร์ [x,z,สูงจากพื้น] · l0→l1 จุดที่กล้องมอง · t เวลาที่สวยที่สุดของที่นั้น
const NEWP=[
destination,
{n:'เยาวราช',s:'เยาวราช',d:'ย่านเก่ากลางเถ้า ป้ายแดงทอง โคมแดงยังไม่ดับ',A:[100,484],T:[122,484],c0:[88,484,6],c1:[122,484,3],l0:[170,484,6],l1:[170,484,5],t:18.3},
{n:'หมู่บ้านทุ่งลม',s:'หมู่บ้าน',d:'รั้วไม้ไผ่ บ้านยกพื้น กองไฟกลางลาน',A:[0,488],T:[0,470],c0:[22,514,13],c1:[4,497,4],l0:[0,455,3],l1:[0,455,3],t:7.6},
{n:'วัดพระศรีสรรเพชญ์',s:'ศรีสรรเพชญ์',d:'เจดีย์สามองค์ กำแพงอิฐพัง',A:[-20,835],T:[-50,790],c0:[10,848,18],c1:[-70,846,7],l0:[-50,790,13],l1:[-50,790,12],t:16.8},
{n:'วัดมหาธาตุ สุโขทัย',s:'มหาธาตุ',d:'เจดีย์ดอกบัวตูม เสาสูงกลางหมอก',A:[-660,-200],T:[-700,-200],c0:[-645,-191,12],c1:[-654,-203,4.5],l0:[-700,-200,9],l1:[-700,-200,9],t:7.6},
{n:'วัดเจดีย์หลวง',s:'เจดีย์หลวง',d:'ยอดหัก ซุ้มปูนปั้น ลานอิฐแดง',A:[166,-466],T:[180,-520],c0:[218,-468,18],c1:[160,-462,8],l0:[180,-520,20],l1:[180,-520,20],t:9.5},
{n:'ปราสาทหินพิมาย',s:'พิมาย',d:'ปรางค์หินนวล ระเบียงหินแดง',A:[690,-390],T:[680,-360],c0:[626,-388,18],c1:[652,-402,7],l0:[680,-362,12],l1:[680,-362,12],t:16.8},
{n:'เกาะตาปู',s:'เกาะตาปู',d:'หน้าผาส้มเทา น้ำสีเขม่า',A:[593.8,1097.5],T:[552,1112],c0:[592,1164,14],c1:[566,1054,5],l0:[552,1112,8],l1:[552,1112,9],t:9.5},
{n:'ป่าใหญ่ฝั่งตะวันตก',s:'ป่าใหญ่',d:'ต้นไม้ตายแน่นทึบ ใบไม้เถ้าทับพื้น',A:[-880,350],T:[-880,350],c0:[-880,351,2.6],c1:[-878,341,1.9],l0:[-864,290,4],l1:[-862,290,5],t:9.5},
{n:'หุบผาแดง',s:'ผาแดง',d:'ดินแดงปนกรวด หญ้าแห้ง',A:[590,-60],T:[590,-60],c0:[568,-38,16],c1:[596,-66,4],l0:[650,-125,10],l1:[650,-125,9],t:16.8}];
let TR=null;const gy=(x,z)=>Math.max(terrainH(x,z),0);
function tp(x,y,z,yaw){
  if(race)endRace(0);
  if(MT?.riding)MT.off(false);
  act=null;ht=0;P.wall=P.mant=null;
  P.jumpT=P.gT=P.noG=P.jh=P.hold=P.bw=P.aj=0;
  P.tired=false;P.ride=null;
  if(fight){
    fight.roll=fight.kn=null;
    for(const shot of fight.shots)if(shot.m)shot.m.visible=false;
    fight.shots.length=0;
    fight.fx.clear();
  }
  P.mode='ground';P.pos.set(x,y,z);P.vel.set(0,0,0);SW.free(P.pos);if(yaw!=null){P.yaw=C.yaw=yaw;C.pitch=.12}if(flw.on)flw.g.position.set(x+3,y,z+4);terr.update(P.pos.x,P.pos.z,1e9);forest.update(P.pos.x,P.pos.z,terr);C.tgt.copy(P.pos);C.tgt.y+=1.5}
const faceT=e=>{const a=e.A,b=e.A[0]==e.T[0]&&e.A[1]==e.T[1]||e.n=='หมู่บ้านทุ่งลม'?e.l1:e.n=='เยาวราช'?e.l1:e.T;return Math.atan2(b[0]-a[0],b[1]-a[1])};
const canGo=()=>{if(cine&&cine.on)return 0;
  if(fight.hp<=0||fight.busy||fight.deep?.run){toast('รอให้จบการต่อสู้หรือฟื้นที่กองไฟก่อน');return 0}
  if(fight.boss){toast('หนีระหว่างสู้บอสไม่ได้');return 0}return!ending&&!dlg&&!TR};
function visit(i){if(!NEWP[i]||!canGo())return;const e=NEWP[i];sv.nw=1;tp(e.A[0],ground(e.A[0],e.A[1],900)+.2,e.A[1],faceT(e));panel();S.sfx('ok');banner(e.n,e.d,5000);nwChip()}
function tour(){if(!canGo())return;sv.nw=1;TR={i:-1,k:0,on:0,t:0,b:[P.pos.x,P.pos.y,P.pos.z,C.yaw],h:sv.t};panel();nwChip();document.body.classList.add('trn');$('tour').hidden=false;S.sfx('ok');stop1(0)}
// สลับฉากใต้จอดำ แล้วรอให้พื้น ต้นไม้ และแสงของที่ใหม่ขึ้นก่อนค่อยเปิดจอ
function stop1(i){const R0=TR,k=++R0.k;$('tf').classList.add('on');setTimeout(()=>{if(TR!=R0||R0.k!=k)return;if(i>=NEWP.length)return tourEnd();const e=NEWP[i];R0.i=i;R0.t=0;R0.on=1;sv.t=e.t;if(LMP){LMP.last=null;LMP.i=0}tp(e.A[0],ground(e.A[0],e.A[1],900)+.2,e.A[1],faceT(e));const c=$('tc').children;c[0].textContent=(i+1)+' จาก '+NEWP.length;c[1].textContent=e.n;c[2].textContent=e.d;setTimeout(()=>{if(TR==R0&&R0.k==k){$('tf').classList.remove('on');R0.on=2}},700)},380)}
function tourEnd(){const b=TR.b;sv.t=TR.h;TR=null;tp(b[0],b[1],b[2],b[3]);if(LMP){LMP.last=null;LMP.i=0}document.body.classList.remove('trn');$('tour').hidden=true;setTimeout(()=>$('tf').classList.remove('on'),500);toast('จบทัวร์แล้ว อยากไปที่ไหน เปิดแผนที่แล้วแตะชื่อได้เลย',6000);save()}
function tourCam(dt){const e=NEWP[TR.i],DUR=7.4;sv.t=e.t;if(TR.on>1)TR.t+=dt;const q=clamp(TR.t/DUR,0,1),u=q*q*(3-2*q)*.7+q*.3,m=(a,b,j)=>lerp(a[j],b[j],u),x=m(e.c0,e.c1,0),z=m(e.c0,e.c1,1),bs=lerp(gy(e.c0[0],e.c0[1]),gy(e.c1[0],e.c1[1]),u);cam.position.set(x,Math.max(bs+m(e.c0,e.c1,2),gy(x,z)+1.2),z);cam.lookAt(m(e.l0,e.l1,0),lerp(gy(e.l0[0],e.l0[1]),gy(e.l1[0],e.l1[1]),u)+m(e.l0,e.l1,2),m(e.l0,e.l1,1));const f=innerWidth<innerHeight?72:52;if(cam.fov!=f){cam.fov=f;cam.updateProjectionMatrix()}if(q>=1&&TR.on==2){TR.on=3;stop1(TR.i+1)}}
function nwChip(){$('nwc').hidden=!!sv.nw}
// หมุดเลขพร้อมชื่อ: หาด้านที่ว่างให้ป้ายชื่อเอง ไม่ทับหมุดหรือป้ายอื่น
function labels(x,IT){const B=IT.map(e=>[e[4]-e[2],e[5]-e[2],e[4]+e[2],e[5]+e[2]]),L=IT.filter(e=>e[6]);x.textBaseline='middle';for(const e of L){const s=NEWP[e[6]-1].s;x.font='700 34px "Noto Sans Thai","Chakra Petch",sans-serif';const w=x.measureText(s).width+18,h=46,r=e[2]+7,X=e[4],Y=e[5];let best=null,bs=1e9;for(const[a,b]of[[X+r,Y-h/2],[X-r-w,Y-h/2],[X-w/2,Y+r],[X-w/2,Y-r-h],[X+r*.6,Y+r*.6],[X-w-r*.6,Y+r*.6],[X+r*.6,Y-h-r*.6],[X-w-r*.6,Y-h-r*.6]]){let c=0;for(const q of B){const ox=Math.min(a+w,q[2])-Math.max(a,q[0]),oy=Math.min(b+h,q[3])-Math.max(b,q[1]);if(ox>0&&oy>0)c+=ox*oy}if(a<4||b<4||a+w>1020||b+h>1020)c+=1e5;if(c<bs){bs=c;best=[a,b]}}const R1=[best[0],best[1],best[0]+w,best[1]+h];B.push(R1);e[7]=R1;x.fillStyle='#0b0c10d0';x.beginPath();x.roundRect(best[0],best[1],w,h,9);x.fill();x.fillStyle='#ffe2a0';x.textAlign='left';x.fillText(s,best[0]+9,best[1]+h/2+2)}
  for(const e of L){x.beginPath();x.arc(e[4],e[5],e[2],0,TAU);x.fillStyle='#ffc63a';x.fill();x.lineWidth=5;x.strokeStyle='#15110a';x.stroke();x.fillStyle='#15110a';x.textAlign='center';x.font='800 28px "Chakra Petch",sans-serif';x.fillText(e[6],e[4],e[5]+2)}}
// ---------- แผนที่ + เมนู ----------
function panel(k){const e=$('panel');if(k){clearTimeout(tT);$('toast').className='';$('banner').className='';$('wp').hidden=true}$('pmap').hidden=k!='map';$('pset').hidden=k!='set';$('pshop').hidden=k!='shop';$('pquest').hidden=k!='quest';$('pbag').hidden=k!='bag';$('ppick').hidden=k!='pick';$('pbeast').hidden=k!='beast';if(k=='beast'&&MT)MT.page();$('px').hidden=k=='pick';$('nav').hidden=!k||k=='shop'||k=='pick';for(const b of $('nav').children)b.setAttribute('aria-current',b.dataset.p==k);if(k=='quest')journal();if(k=='bag')deep.bag();if(k)$('panel').scrollTop=0;e.hidden=!k;paused=!!k;joyReset();if(k=='map'){const c=$('bm'),x=c.getContext('2d');c.width=c.height=1024;x.drawImage(mapC,0,0,1024,1024);x.imageSmoothingQuality='high';x.globalAlpha=.6;x.drawImage(revC,0,0,1024,1024);x.globalAlpha=1;const g=v=>m2(v)*2;// หมุดบนแผนที่ไม่ทับกัน: ดันออกจากกันแล้วโยงเส้นกลับจุดจริง
  const IT=[];for(const s of LMS())if(!NEWP.some(e=>Math.hypot(e.T[0]-s.x,e.T[1]-s.z)<70))IT.push([s.x,s.z,19,'#e2b84a',0,0,0,0,'chedi']);NEWP.forEach((e,i)=>IT.push([e.T[0],e.T[1],20,'#ffc63a',0,0,i+1]));SHR.forEach((q,i)=>IT.push([q.x,q.z,28,lit(i)?'#2fe0b4':'#f0962a',0,0,0,0,'bell']));IT.push([PIT.x,PIT.z,26,'#ffb040',0,0,0,0,'sun']);for(const s of quest.marks())IT.push([s.x,s.z,24,s.back?'#5affc8':'#a98bff',0,0,0,0,'scroll']);if(MT)for(const b of MT.marks())IT.push([b.x,b.z,27,'#fff',0,0,0,0,'@'+b.k]);for(const k of BOSSES)if(!sv.bk.includes(k)){const q=BAT(k);IT.push([q.x,q.z,32,'#e0301f',0,0,0,0,'skull'])}for(const q of fight.fires)if(sv.bf.includes(q.i))IT.push([q.x,q.z,17,'#ff7a2a',0,0,0,0,'fire']);for(const e of IT){e[4]=g(e[0]);e[5]=g(e[1])}const me=[P.pos.x,P.pos.z,20,1,g(P.pos.x),g(P.pos.z)];IT.push(me);
  for(let t=0;t<60;t++)for(let i=0;i<IT.length;i++)for(let j=i+1;j<IT.length;j++){const a=IT[i],b=IT[j];let dx=b[4]-a[4],dy=b[5]-a[5],d=Math.hypot(dx,dy),w=a[2]*1.25+b[2]*1.25+3;if(d<w){if(d<.01){dx=Math.cos(i+j);dy=Math.sin(i+j);d=1}const p=(w-d)/d*(b==me?1:.5);a[4]-=dx*p;a[5]-=dy*p;if(b!=me){b[4]+=dx*p;b[5]+=dy*p}}}IT.pop();
  x.lineWidth=3;x.strokeStyle='#fffc';for(const e of IT){const X=g(e[0]),Y=g(e[1]);if(Math.hypot(e[4]-X,e[5]-Y)>5){x.beginPath();x.moveTo(X,Y);x.lineTo(e[4],e[5]);x.stroke();x.beginPath();x.arc(X,Y,3.5,0,TAU);x.fillStyle='#fff';x.fill()}}for(const e of IT)if(!e[6])e[8]?e[8][0]=='@'?bpin(x,e[4],e[5],e[2],e[8].slice(1)):pin(x,e[4],e[5],e[2],e[8],e[3]):mark(x,e[4],e[5],e[2],e[3]);labels(x,IT);c.onclick=v=>{const r=c.getBoundingClientRect(),k=1024/Math.min(r.width,r.height),X=(v.clientX-r.left-(r.width-1024/k)/2)*k,Y=(v.clientY-r.top-(r.height-1024/k)/2)*k;let b=null,bd=26*k;for(const e of IT)if(e[6]){const l=e[7],d=Math.min(Math.hypot(e[4]-X,e[5]-Y),l?Math.hypot(Math.max(l[0]-X,0,X-l[2]),Math.max(l[1]-Y,0,Y-l[3])):1e9);if(d<bd){bd=d;b=e}}if(b)visit(b[6]-1)};x.save();x.translate(g(P.pos.x),g(P.pos.z));x.rotate(Math.PI-P.yaw);x.beginPath();x.moveTo(0,-24);x.lineTo(17,18);x.lineTo(0,9);x.lineTo(-17,18);x.closePath();x.fillStyle='#e2402c';x.strokeStyle='#fff';x.lineWidth=6;x.stroke();x.fill();x.restore();
  const go=(x,y,z)=>{if(!canGo())return;tp(x,y,z);panel();S.sfx('ok')};
  const wb=(id,n0,t0,dis,fn)=>{const b=document.createElement('button');b.id=id;b.disabled=dis;const n=document.createElement('strong'),t=document.createElement('span');n.textContent=n0;t.textContent=t0;b.append(n,t);b.onclick=fn;return b};
  const hd=t=>{const h=document.createElement('h3');h.textContent=t;return h},nb0=(n,t,k,fn)=>{const b=wb('nw'+k,n,t,false,fn);b.className=k<0?'tour':'nw';b.dataset.n=k<0?'':k+1;return b};
  $('sl').replaceChildren(hd('ไปดูของใหม่'),nb0('พาทัวร์ทั้ง '+NEWP.length+' แห่ง','กล้องบินพาดูเอง ราว 1 นาที จบแล้วกลับมาที่เดิม',-1,tour),...NEWP.map((e,i)=>nb0(e.n,e.d,i,()=>visit(i))),hd('กองไฟและศาล'),...fight.fires.filter(q=>sv.bf.includes(q.i)).map(q=>wb('bf'+q.i,'กองไฟ '+q.n,'แตะเพื่อย้ายไปที่นี่',false,()=>go(q.x+2,q.y+.3,q.z+1.6))),...SHR.map((s,i)=>{const b=document.createElement('button');b.id='sh'+i;b.disabled=!lit(i);const n=document.createElement('strong'),t=document.createElement('span');n.textContent=s.n;t.textContent=lit(i)?'แตะเพื่อลอยไปที่นี่':'ยังไม่ได้ปลุก';b.append(n,t);b.onclick=()=>go(s.x+3,s.y+1.5,s.z+4);return b}))}
  if(k=='set'){for(const b of document.querySelectorAll('[data-o]')){const v=!!sv[b.dataset.o];b.setAttribute('aria-pressed',v);b.lastElementChild.textContent=v?'เปิดอยู่':'ปิดอยู่'}$('snd').textContent=sv.mute?'เปิดเสียง':'ปิดเสียง';document.querySelectorAll('[data-q]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.q==(PH?3:Q)))}}
// ---------- สมุดบันทึก: เรื่องหลักและเควสเสริม ----------
function journal(){const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},ch=chapter(sv),L=$('ql');L.replaceChildren();
  L.append(el('h3','','เรื่องหลัก'));for(let i=1;i<5;i++){if(i>ch){const r=el('div','qc lk');r.append(el('b','','บทที่ '+i),el('strong','','ยังไม่ถึง'));L.append(r);continue}const r=el('button','qc'+(i<ch?' ok':' on'));r.append(mk(['','bell','naga','oath','r_coal'][i]),el('b','','บทที่ '+i),el('strong','',CHP[i].n),el('span','',i<ch?'จบบทนี้แล้ว':CHP[i].d));r.onclick=()=>{if(i==ch){sv.trk='';save();obj();panel();S.sfx('ok')}};L.append(r)}
  deep.daily(L);L.append(el('h3','','เควสเสริม '+quest.done()+' จาก '+SIDE.length));const P0=P.pos;
  const V0=q=>{const s=sv.sq[q.id];return !s?1:s.s==2?-1:s.s==1?0:9};for(const q of[...SIDE].sort((a,b)=>V0(a)-V0(b))){const s=sv.sq[q.id],g=quest.giver(q),D=Math.round(Math.hypot(g.x-P0.x,g.z-P0.z)),r=el('button','qs'+(s&&s.s==3?' ok':s?' on':'')+(sv.trk==q.id?' tk':''));r.style.setProperty('--qc','#'+q.col.toString(16).padStart(6,'0'));const R1=RELIC[q.r];
    r.append(mk('r_'+q.r),el('strong','',q.n),el('span','',s&&s.s==3?'จบแล้ว · '+R1[0]+' '+R1[1]:s&&s.s==2?'ครบแล้ว กลับไปหา'+q.who:s?q.w+` (${quest.num(q)}/${quest.tot(q)})`:q.m+' · '+q.who+' รออยู่'),el('em','',s&&s.s==3?'':sv.trk==q.id?'กำลังตาม':D>999?(D/1000).toFixed(1)+' กม.':D+' ม.'));
    r.disabled=!!(s&&s.s==3);r.onclick=()=>{sv.trk=sv.trk==q.id?'':q.id;save();obj();S.sfx('ok');panel()};L.append(r)}
  const w=el('button','qr','ดูฉากเปิดเรื่องอีกครั้ง');w.onclick=()=>{if(!canGo()||P.mode!='ground')return;panel();story.intro(()=>obj())};L.append(w)}
$('obj').onclick=()=>{if(playing&&!dlg)panel('quest')};
function shop(k,owner=''){const e=$('pl');ico($('pshop').querySelector('.big'),k=='forge'?'hammer':'flask');$('ph').textContent=owner||(k=='forge'?'โรงตีเหล็กขุนเดช':'ร้านสมชาย');
  const heal=(n,v,c)=>[n,'ฟื้นพลังชีวิต '+v,c,fight.hp>=fight.hpMax(),()=>fight.hp=Math.min(fight.hpMax(),fight.hp+v)];
  const menu={
    food:[heal('ข้าวกะเพราไข่ดาว',55,12),heal('แกงเขียวหวาน',90,18)],
    coffee:[['กาแฟเย็น','เติมแรงกายจนเต็ม',8,P.st>=maxSt(),()=>{P.st=maxSt();P.tired=false}],['ชาไทย','เพิ่มพลังไม้ตาย 25 หน่วย',19,sv.en>=100,()=>sv.en=Math.min(100,sv.en+25)]],
    med:[['ชุดปฐมพยาบาล','เติมยาเต็มขวด',20,sv.pot>=sv.pmax,()=>sv.pot=sv.pmax],heal('ทำแผล',65,14)],
    craft:[['เครื่องรางศิลา','พลังชีวิตสูงสุด +15',100*(sv.vit+1),sv.vit>=10,()=>{sv.vit++;fight.hp+=15}]]
  };
  const it=menu[k]??(k=='forge'?[['ตีอาวุธ ระดับ '+(sv.wpn+1),'แรงโจมตีทุกตัวละคร +16%',120*(sv.wpn+1),sv.wpn>=8,()=>sv.wpn++]]:[['ขยายขวดยา',`พกยาได้ ${sv.pmax+1} ขวด`,150*(sv.pmax-1),sv.pmax>=8,()=>{sv.pmax++;sv.pot=sv.pmax}],['เติมยาเต็มขวด','ใช้ได้ทันที',20,sv.pot>=sv.pmax,()=>sv.pot=sv.pmax],['เครื่องรางเถ้า',`เลือดสูงสุด +15 (ระดับ ${sv.vit})`,100*(sv.vit+1),sv.vit>=10,()=>{sv.vit++;fight.hp+=15}]]);
  $('pc').textContent=`เถ้าวิญญาณ ${sv.soul}`;e.replaceChildren(...it.map(([n,d,c,full,fn])=>{const b=document.createElement('button'),s=document.createElement('strong'),t=document.createElement('span'),p=document.createElement('em');s.textContent=n;t.textContent=d;p.textContent=full?'เต็มแล้ว':c;b.append(mk(/อาวุธ/.test(n)?'hammer':/ขยาย/.test(n)?'flask':/เติม/.test(n)?'pot':'amulet'),s,t,p);b.disabled=full||sv.soul<c;b.onclick=()=>{if(full||b.disabled||sv.soul<c)return;b.disabled=true;sv.soul-=c;fn();save();S.sfx('ok');shop(k,owner)};return b}));panel('shop')}
const snap=()=>JSON.stringify({game:KEY,v:1,at:new Date().toISOString(),save:sv},null,1);
$('exp').onclick=()=>{save();const b=new Blob([snap()],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=`ashen-world-save-${new Date().toISOString().slice(0,10)}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9e3);$('sj').value=snap();$('sj').hidden=false;toast('ส่งออกเซฟแล้ว ถ้าไฟล์ไม่ขึ้น คัดลอกข้อความในกล่องได้')};
// ตรวจไฟล์เซฟก่อนใช้: รับเฉพาะช่องที่รู้จักและชนิดตรงกัน
function impo(tx){
  if(typeof tx!=='string'||tx.length>1048576)return toast('ไฟล์เซฟใหญ่เกิน 1 MB');
  let d;try{d=JSON.parse(tx)}catch{return toast('อ่านไฟล์ไม่ได้ ไม่ใช่ JSON')}if(d&&((d.game&&d.game!==KEY)||(d.v!=null&&d.v!==1)))return toast('ไฟล์เซฟต่างเกมหรือต่างรุ่น');
  const q=d&&d.save||d;if(!q||typeof q!='object'||!Array.isArray(q.s)||!Array.isArray(q.f))return toast('ไฟล์นี้ไม่ใช่เซฟของเกมนี้');if(!validSave(q))return toast('ข้อมูลผิดรูปแบบ เซฟเดิมยังอยู่');
  const o={};for(const k in sv)if(Object.hasOwn(q,k)){const a=sv[k],b=q[k];if(a===null||b===null&&(k=='pos'||k=='drop')||typeof a==typeof b&&Array.isArray(a)==Array.isArray(b))o[k]=b}for(const k of['f','s','p','b','rev','bf','ch'])if(o[k])o[k]=o[k].filter(Number.isInteger);if(o.tips)o.tips=o.tips.filter(k=>typeof k=='string');if(o.bk)o.bk=o.bk.filter(k=>BOSSES.includes(k));if(o.pos&&!(Array.isArray(o.pos)&&o.pos.length==3&&o.pos.every(Number.isFinite)))o.pos=null;
  const next={...sv,...o};if(!persist(next))return;
  sv=next;noSave=1;toast('นำเข้าเซฟแล้ว กำลังโหลดใหม่');setTimeout(()=>location.reload(),700)}
$('imp').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(f?.size>1048576)return toast("ไฟล์เซฟใหญ่เกิน 1 MB");if(f)try{impo(await f.text())}catch{toast("อ่านไฟล์ไม่ได้ เซฟเดิมยังอยู่")}};$('impt').onclick=()=>{const t=$('sj');if(t.hidden||!t.value.trim()){t.hidden=false;t.value='';t.placeholder='วางข้อความเซฟที่นี่ แล้วกดปุ่มวางเซฟอีกครั้ง';t.focus();return}impo(t.value)};
addEventListener('pagehide',()=>{if(playing)save()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing){save();joyReset()}else{lt=performance.now();warmT=0;rate=16.7}S.vis(document.hidden)});addEventListener('pointerdown',()=>S.vis(document.hidden),true);
$('cv').addEventListener('webglcontextlost',e=>{e.preventDefault();lost();const saved=playing&&save();playing=false;$('lt').textContent=saved?'กราฟิกหยุดทำงาน ความคืบหน้าเซฟไว้แล้ว':'กราฟิกหยุดทำงาน ลองโหลดเกมอีกครั้ง';$('lb').style.width='100%';$('title').classList.remove('off');$('hud').hidden=true;$('load').hidden=false;$('go').hidden=false;$('go').textContent='โหลดใหม่';$('go').onclick=()=>location.reload()});

$('waterworksOpen').onclick=()=>{if(playing)save();location.href='waterworks/?v=3615'+(new URLSearchParams(location.search).get('safe')==='1'?'&safe=1':'')};
dress(document);$('mini').onclick=()=>panel('map');$('nwc').onclick=()=>panel('map');nwChip();$('tn').onclick=()=>{if(TR&&TR.on>1){TR.on=3;stop1(TR.i+1)}};$('tx').onclick=()=>{if(TR)stop1(99)};$('gear').onclick=()=>panel('set');for(const b of $('nav').children)b.onclick=()=>{S.sfx('tap');panel(b.dataset.p)};$('px').onclick=()=>panel();$('snd').onclick=()=>{sv.mute=sv.mute?0:1;S.mute(!!sv.mute);save();$('snd').textContent=sv.mute?'เปิดเสียง':'ปิดเสียง'};
document.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{if(!persist({...sv,q3:+b.dataset.q,gl:null}))return;noSave=1;reset();location.reload()});let arm=0;$('rst').onclick=()=>{if(!arm){arm=1;$('rst').textContent='แตะอีกครั้งเพื่อลบความคืบหน้า';setTimeout(()=>{arm=0;$('rst').textContent='เริ่มเกมใหม่'},3000);return}if(!persist({q3:sv.q3,mute:sv.mute,soft:sv.soft,ez:sv.ez,cam:sv.cam}))return;noSave=1;location.reload()};
$('cf').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;
 if(f.size>avatarLimit){fileNote('ขนาดไฟล์เกิน 32 MB');return}
 const rev=++avatarRev;fileNote('กำลังตรวจโมเดล…');
 try{if(await loadChar(await f.arrayBuffer(),false,rev))panel()}
 catch{if(rev===avatarRev)fileNote('อ่านไฟล์ไม่ได้')}
};
$('cd').onclick=async()=>{if(await dropChar())panel()};
$('awOpen').onclick=async()=>{
 const b=$('awOpen');b.disabled=true;
 try{
  const {openStudio}=await import('./studio.js?v=2');
  if(paused&&!$('pset').hidden)openStudio(R,()=>fight?.h,!!gl,()=>{draw();b.focus()});
 }catch(err){console.warn(err);fileNote('เปิดห้องแต่งตัวไม่ได้ กรุณาโหลดหน้าใหม่')}
 finally{b.disabled=false}
};
document.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const k=b.dataset.o;sv[k]=sv[k]?0:1;save();S.sfx('tap');panel('set')});
$('noon').onclick=()=>{sv.t=8;panel()};$('nite').onclick=()=>{sv.t=19.6;panel()};

// ---------- อินพุต ----------
let jid=null,lid=null,jx,jy,lx,ly;const joy=$('joy'),nub=joy.firstElementChild;let jrun=false;
const cv=$('cv'),owners=new Map();
let tap=null;
function releasePointer(node,id){
  if(id!=null)try{node.releasePointerCapture(id)}catch{}
}
function finishButton(id,pointer){
  const entry=owners.get(id);
  if(!entry||pointer!=null&&entry.pointer!==pointer)return;
  owners.delete(id);
  if(id!=='run')entry.node.classList.remove('on');
  releasePointer(entry.node,entry.pointer);entry.end?.();
}
function clearMove(){
  const id=jid;jid=null;jrun=false;inp.x=inp.y=0;
  nub.style.transform='';joy.className='';releasePointer(cv,id);
}
function joyReset(){
  clearMove();const id=lid;lid=null;tap=null;releasePointer(cv,id);
  for(const k of [...owners.keys()])finishButton(k);
  clearInterval(hold);inp.k={};inp.jump=inp.run=inp.use=false;
  P.jh=P.hold=0;$('run').classList.remove('on');$('atk').classList.remove('on');
}
cv.addEventListener('pointerdown',e=>{
  if(!playing||paused||document.hidden||e.pointerType==='mouse'&&e.button!==0)return;
  if(dlg)return next();
  if(e.pointerType!=='mouse'&&e.clientX<innerWidth*.45){
    if(jid!==null)return;
    jid=e.pointerId;jx=e.clientX;jy=e.clientY;
    joy.style.left=jx+'px';joy.style.top=jy+'px';joy.style.bottom='auto';joy.className='on';
  }else{
    if(lid!==null)return;
    lid=e.pointerId;lx=e.clientX;ly=e.clientY;
    tap=e.pointerType==='mouse'?{time:performance.now(),x:lx,y:ly}:null;
  }
  try{cv.setPointerCapture(e.pointerId)}catch{}
});
addEventListener('pointermove',e=>{
  if(!playing||paused||dlg||document.hidden)return;
  if(e.pointerId===jid){
    let x=(e.clientX-jx)/52,y=(e.clientY-jy)/52;
    const l=Math.hypot(x,y);
    if(l>1.5)jrun=true;else if(l<1.15)jrun=false;
    joy.classList.toggle('rn',jrun);
    if(l>1){x/=l;y/=l}
    inp.x=x;inp.y=-y;nub.style.transform='translate('+x*44+'px,'+y*44+'px)';
  }else if(e.pointerId===lid){
    if(tap&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>=7)tap=null;
    const s=e.pointerType==='mouse'?.0042:.0062;
    C.yaw-=(e.clientX-lx)*s;C.pitch=clamp(C.pitch+(e.clientY-ly)*s*.75,-.55,1.25);
    lx=e.clientX;ly=e.clientY;C.look=0;
  }
});
function release(e){
  if(e.pointerId===jid)clearMove();
  if(e.pointerId===lid){
    const a=tap;tap=null;lid=null;releasePointer(cv,e.pointerId);
    if(a&&e.type==='pointerup'&&playing&&!paused&&!dlg&&performance.now()-a.time<240&&
        Math.hypot(e.clientX-a.x,e.clientY-a.y)<7)fight.attack();
  }
  for(const id of owners.keys())finishButton(id,e.pointerId);
}
addEventListener('pointerup',release);addEventListener('pointercancel',release);
cv.addEventListener('lostpointercapture',release);
const press=(id,start,end)=>{
  const b=$(id);
  b.addEventListener('pointerdown',e=>{
    if(!playing||paused||document.hidden||owners.has(id)||dlg&&!['jump','use','atk'].includes(id))return;
    e.preventDefault();owners.set(id,{node:b,pointer:e.pointerId,end});
    try{b.setPointerCapture(e.pointerId)}catch{}
    b.classList.add('on');start();
  });
  for(const event of ['pointerup','pointercancel','lostpointercapture'])
    b.addEventListener(event,e=>finishButton(id,e.pointerId));
};
const use=()=>{if(dlg)return next();if(!playing||paused||fight.hp<=0)return;if(P.ride)inp.use=true;else if(act){const a=act,x=a.fol?a.fol.position.x:a.x,z=a.fol?a.fol.position.z:a.z;act=null;
  if(a.cond&&!a.cond()||Math.hypot(x-P.pos.x,z-P.pos.z)>a.r+.2||Math.abs((a.fol?a.fol.position.y+1:a.y)-P.pos.y)>4)return;
  if(P.mode=='ground'&&Math.hypot(x-P.pos.x,z-P.pos.z)>.4)P.yaw=Math.atan2(x-P.pos.x,z-P.pos.z);a.fn()}};
// iOS: กดค้างแล้วขึ้นแว่นขยาย/เลือกข้อความทับปุ่ม และดับเบิลแตะซูมจอ
for(const e of[cv,$('hud'),joy,$('title')])e&&e.addEventListener('touchstart',ev=>{const t=ev.target;const b=t.closest&&t.closest('button,a,input,textarea,label,select,[data-tap]');if(!b||b.classList.contains('rb')||b.id=='use')ev.preventDefault()},{passive:false});for(const n of['contextmenu','selectstart','gesturestart','dblclick'])document.addEventListener(n,e=>{if(!(e.target.closest&&e.target.closest('textarea,input')))e.preventDefault()});
press('jump',()=>{if(dlg)next();else{inp.jump=true;P.jh=1}},()=>{P.jh=0});press('use',use);press('run',()=>{if(P.mode=='glide'){inp.run=true;P.hold=1}else{inp.run=!inp.run;P.hold=0;$('run').classList.toggle('on',inp.run)}},()=>{if(P.hold){inp.run=false;P.hold=0;$('run').classList.remove('on')}});
let hold=0;press('atk',()=>{if(dlg)return next();fight.attack();clearInterval(hold);hold=setInterval(()=>paused||dlg?clearInterval(hold):fight.attack(),130)},()=>clearInterval(hold));press('skb',()=>fight.skill());press('ulb',()=>fight.ult());press('dge',()=>fight.dodge());press('potb',()=>fight.heal());
$('hs').replaceChildren(...HO.map(k=>{const b=document.createElement('button'),i=new Image(),n=document.createElement('span');i.src='chr/p_'+k+'.webp?v=2990';i.alt='';n.textContent=HERO[k].n;b.dataset.h=k;b.append(i,n);b.onclick=()=>{$('hs').hidden=true;fight.swap(k)};return b}));$('pfb').onclick=()=>{$('hs').hidden=!$('hs').hidden;for(const b of $('hs').children)b.setAttribute('aria-current',b.dataset.h==sv.hero)};
addEventListener('keydown',e=>{if(!playing)return;if(cine&&cine.on){if(!e.repeat&&/Escape|Space|Enter|KeyE/.test(e.code)){e.preventDefault();e.code=='Escape'?cine.skip():cine.tap()}return}if(TR){if(e.repeat)return;if(e.code=='Escape')$('tx').click();else if(e.code=='Space'||e.code=='Enter'){e.preventDefault();$('tn').click()}return}if(e.code=='Escape'||e.code=='KeyM'){panel(paused?null:e.code=='KeyM'?'map':'set');return}if(paused)return;if(e.repeat)return;inp.k[e.code]=1;if(e.code=='Space'){e.preventDefault();dlg?next():inp.jump=true}if(e.code=='KeyE'){if(dlg||P.ride||act)use();else fight.skill()}if(e.code=='Enter')use();if(dlg)return;if(e.code=='KeyJ')fight.attack();if(e.code=='KeyK'||e.code=='KeyQ')fight.skill();if(e.code=='KeyR')fight.ult();if(e.code=='KeyC'||e.code=='KeyL')fight.dodge();if(e.code=='KeyF')fight.heal();if(e.code=='KeyH'&&MT)MT.callUI();if(/^Digit[1-5]$/.test(e.code))fight.swap(HO[e.code[5]-1])});addEventListener('keyup',e=>inp.k[e.code]=0);addEventListener('blur',()=>{inp.k={};joyReset()});
for(const n of['contextmenu','gesturestart','dblclick'])document.addEventListener(n,e=>e.preventDefault());

// ---------- ลูป ----------
// เงาสัมผัสใต้เท้า: ฮีโร่ ศัตรู และชาวบ้านที่อยู่ใกล้
let ctc=null;const gHero=(x,z,y)=>ground(x,z,y),gFlat=(x,z)=>terrainH(x,z)+PL.lift(x,z);
const softAt=(x,y,z)=>{const t=terrainH(x,z);if(t<.06||Math.abs(y-t)>.05||PL.lift(x,z)>0)return 0;const g=W.groundAt(x,z);softAt.g=g;return Math.min(1,g.s*1.1+g.w*1.15+g.d*.75+g.g*.10)};
function stepOn(A,x,y,z,s,m,w,l,c){const k=softAt(x,y,z);if(k>.12)c.print(A,x,y,z,m,w,l,softAt.g.rgb,k);if(!fight)return;if(fight.h===A)fight.stp={x,y,z};else if(s>1.45&&A.stepFx!==0&&Q>0){const g=W.groundAt(x,z);fight.fx.prim.dust(tmp.set(x,y+.05,z).clone(),s>2.2?5:2,{r:.22*s,spd:[.5,1.6*s*.7],up:[.2,.7],size:[.3,.55*s],life:[.6,1.2],thin:.35+.3*g.g})}}
function contacts(dt){if(fight){const p=P.pos,k=P.mode=='ground'?softAt(p.x,p.y,p.z):0,g=softAt.g;fight.soft=damp(fight.soft||0,k?g.w*.050+g.s*.022+g.d*(1-g.g)*.008:0,8,dt||.016)}if(!ctc){ctc=new Contact(scene,G.uSunDir);ctc.on=stepOn}ctc.begin(dt);const p=P.pos,h=fight.h;if(h&&P.mode=='ground')ctc.add(h,gHero);const R=Q>0?32:18;
  for(const f of fight.foes)if(f.a&&!f.sleep&&f.st!='dead'&&!f.d.hover&&Math.abs(f.pos.x-p.x)<R&&Math.abs(f.pos.z-p.z)<R)ctc.add(f.a,gFlat);
  for(const n of npcs)if(n.A&&Math.abs(n.x-p.x)<R&&Math.abs(n.z-p.z)<R)ctc.add(n.A,gHero);ctc.end()}
let yaw0=null,lt=0,half=0,warmT=0,ia=0;let cine=null,story=null,quest=null;
function simC(raw){const dt=cine.dt(raw);P.mag=0;P.vel.set(0,0,0);world(dt);cine.step(dt,raw);if(!cine.on)return sim(raw);const h=fight.h,s=cine.on.s,sh=cine.on.kind=='ult'||!!(s&&s.hero);pose(dt);if(h)h.g.visible=sh;if(sh)contacts(dt);cine.view(raw);
  lodK=clamp(innerHeight*pr/585,.8,4);lod.update(cam,raw,lodK);SC.update(cam,raw,lodK);G.yl&&(G.yl.visible=Math.hypot(cam.position.x-G.yl.position.x,cam.position.z-G.yl.position.z)<300);fight.lodK=lodK}
function sim(raw){if(cine&&cine.on&&!paused)return simC(raw);if(fight&&fight.h&&!fight.h.g.visible)fight.h.g.visible=true;let dt=raw;if(!paused&&playing){dt=raw*fight.scale(raw);const n=Math.ceil(dt/.02);if(!TR)for(let i=0;i<n;i++)step(dt/n);else P.mag=0}world(dt);if(playing){if(!paused&&!TR)fight.update(dt,raw);pose(dt);contacts(paused?0:dt);TR&&TR.on?tourCam(raw):camera(raw);lodK=clamp(innerHeight*pr/585,.8,4);lod.update(cam,raw,lodK);SC.update(cam,raw,lodK);G.yl&&(G.yl.visible=Math.hypot(cam.position.x-G.yl.position.x,cam.position.z-G.yl.position.z)<300);fight.lodK=lodK;if(!TR){story&&story.check(raw,P.mode=='ground'&&!fight.boss&&!dlg&&!ending&&!race&&fight.hp>0&&!fight.roll&&!fight.act&&!(fight.slow>0)&&!fight.foes.some(f=>f.hp>0&&f.aggro&&!f.sleep&&f.pos.distanceTo(P.pos)<20));if(cine.on)return;quest&&quest.tick(dt);hud(raw);fight.hud(raw);fight.nums(raw)}}}
// Let an isolated load hiccup pass. Lower resolution under sustained pressure
// and restore it one step at a time. Sample the display cadence before capping.
const HZ=1000/60,GP=[3,3,2,2,1,1,0],GR=[1,.86,.86,.74,.74,.64,.55];
let gvl=0,good=0,slow=0,recover=0,rate=16.7,frameTime=0,observed=0;
function gstep(l){
  gvl=clamp(l|0,0,6);
  fight?.fx?.setQuality(Math.max(0,Q-(gvl>>1)));
  post?.setLevel(GP[gvl]);
  const target=targetRatio(),v=Math.max(Math.min(target,PH?1:.7),target*GR[gvl]);
  if(Math.abs(v-pr)>.01){pr=v;R.setPixelRatio(pr);size()}
}
function adapt(raw){
  if(!playing||paused||dlg||TR||cine?.on||fight?.busy||raw>230||raw<=0)return;
  if(warmT<2200){warmT+=raw;return}
  rate+=(raw-rate)*(1-Math.exp(-raw/600));
  if(rate>(half?41:35)){
    slow+=raw;good=0;
    if(slow>1450){
      if(gvl<6)gstep(gvl+1);else half=1;
      slow=0;warmT=950;
    }
  }else if(!half&&rate<22&&gvl){
    good+=raw;slow=0;
    if(good>7200){gstep(gvl-1);good=0;warmT=950;}
  }else{slow=Math.max(0,slow-raw);good=Math.max(0,good-raw*2)}
}
function frame(t){
  requestAnimationFrame(frame);
  const display=t-observed;observed=t;
  if(document.hidden||playing&&paused){lt=t;frameTime=t;return}
  if(half){
    // Recover the uncapped loop after a sustained interval of fast callbacks.
    recover=display<23?recover+display:0;
    if(recover>4600){half=0;recover=slow=0;rate=23;warmT=0}
    if(half&&t<frameTime-1)return;
    frameTime=Math.max(frameTime+HZ*2,t+HZ);
  }
  const raw=lt?t-lt:HZ;lt=t;
  const dt=clamp(raw/1000,.001,.05);
  if(!playing){
    if(ia>=3)return;
    ia++;world(dt);P.vel.set(0,0,0);P.mag=0;pose(dt);contacts(0);
    C.tgt.copy(P.pos).y+=1.5;camera(dt)
  }else sim(dt);
  if(!cine?.on?.s?.full)draw();
  adapt(raw);
}
// ส่งรูป โครง และเชดเดอร์ขึ้นการ์ดจอล่วงหน้าทีละนิด ของใหม่โผล่แล้วไม่ค้าง
const raf=()=>new Promise(r=>{let d=0;const f=()=>{if(!d){d=1;r()}};requestAnimationFrame(f);setTimeout(f,60)}),seen=new WeakSet();
async function prep(root){const ms=[],L=[],ud=root.userData;ud.prep=1;root.traverse(o=>{if(o.isMesh||o.isPoints){L.push([o,o.layers.mask]);o.layers.mask=0;for(const m of[].concat(o.material))ms.includes(m)||ms.push(m)}});
  try{const tx=new Set();for(const m of ms){for(const k in m){const v=m[k];if(v&&v.isTexture)tx.add(v)}for(const S of[m.uniforms,m.userData.uniforms,m.userData.U])if(S)for(const k in S){const v=S[k]&&S[k].value;if(v&&v.isTexture)tx.add(v)}}
    for(const x of tx)if(!ud.off&&!seen.has(x)&&x.image&&!x.isRenderTargetTexture){seen.add(x);R.initTexture(x);await raf()}
    if(!ud.off)await Promise.race([R.compileAsync(root,cam,scene),new Promise(r=>setTimeout(r,2500))])}catch(e){console.warn('prep',e)}ud.prep=0;
  for(const[o,m]of L)o.layers.mask=m}
// The shaders are compiled in boot and static buffers are uploaded by thin().
// Warm only the initial camera. Avoid drawing the entire hidden world in batches.
async function warmAll(){
  await raf();draw();await raf();
}
async function boot(){try{const land=loadLand(p=>$('lb').style.width=Math.round(p*54)+'%');
    await PB.loadTex(()=>{});for(const k of['uE','uF','uA','uB','uCD'])R.initTexture(G[k].value);await SC.load(Q);for(const k of['uPA','uPB'])G[k]&&R.initTexture(G[k].value);await Promise.all([NA.natReady,NA.litReady,SK.skyReady]);await land;preloadCharacter(HERO[sv.hero]?sv.hero:'kael');$('lb').style.width='65%';$('lt').textContent='กำลังสร้างเมืองและป่า';await new Promise(r=>setTimeout(r));await build();thin();
    for(const a of acts)if(a.fol&&a.fol!=flw.g)a.veh=VEH.get(a.fol);$('lb').style.width='80%';$('lt').textContent='กำลังปลุกผู้กล้า';await fight.swap(HERO[sv.hero]?sv.hero:'kael',1);fight.pose(.016,{hip:[0,0,0],body:[0,0,0],head:[0,0,0]},{y:0});{const xa=()=>fight.fx.atlas&&fight.fx.atlas.X.value;if(!(touch||iosGPU||safeBoot))for(let i=0;i<50&&!xa();i++)await new Promise(r=>setTimeout(r,80));xa()&&R.initTexture(xa())}if(!(touch||iosGPU||safeBoot)){try{if(fight.raid?.warm)fight.raid.warm(R,cam);else fight.fx.warm&&fight.fx.warm(R,cam)}catch(e){console.warn('fx warm',e)}}post&&post.fxR.forEach(o=>post.soft(o,1));drawMap();reveal();$('lb').style.width='90%';$('lt').textContent='กำลังจุดไฟในเถ้า';fight.prep=prep;await raf();C.tgt.copy(P.pos).y+=1.5;world(.016);camera(.016);lodK=clamp(innerHeight*pr/585,.8,4);lod.update(cam,.016,lodK);SC.update(cam,.016,lodK);if(!(touch||iosGPU||safeBoot))await Promise.race([R.compileAsync(scene,cam),new Promise(r=>setTimeout(r,9000))]).catch(()=>R.compile(scene,cam));await warmAll();thin();if(sv.gl)sv.gl=null;if(touch||iosGPU||safeBoot)ia=3;$('lb').style.width='100%';window.__titleGo&&window.__titleGo();$('load').hidden=true;$('go').hidden=false;$('go').textContent=sv.rev.length>30?'เล่นต่อ':'เริ่มเกม';requestAnimationFrame(frame)}
  catch(e){console.error(e);window.__stuck?__stuck(/fetch|load|network/i.test(String(e))||e.type=='error'?'โหลดไฟล์เกมไม่ครบ เช็กอินเทอร์เน็ตแล้วโหลดใหม่':'เปิดเกมไม่สำเร็จ แตะโหลดใหม่'):0}}
const BUFS=[];const VEH=new Map();
$('go').onclick=()=>{if(playing||!$('load').hidden)return;lt=performance.now();S.start(!sv.mute);try{fight&&fight.sfx&&fight.sfx.use&&fight.sfx.use(S.ctx(),S.bus())}catch(e){};playing=true;paused=false;if(yaw0!=null){P.yaw=C.yaw=yaw0;yaw0=null}$('title').classList.add('off');window.__titleEnd&&window.__titleEnd();$('hud').hidden=false;C.tgt.copy(P.pos);if(FELL)setTimeout(()=>toast('รอบก่อนเครื่องหน่วยความจำเต็ม เลยเปิดโหมดภาพเบาให้ เปลี่ยนกลับได้ในเมนู',7000),4500);if(!sv.p.length)setTimeout(()=>toast(touch?'ลากซ้ายเพื่อเดิน ลากขวาเพื่อหมุนกล้อง':'WASD เดิน · เมาส์หันกล้อง · คลิกโจมตี · คลิกขวาหลบ · Q สกิล · R ไม้ตาย · Space กระโดด · Esc ดูปุ่มทั้งหมด',7000),900)};
window.game={get FFX(){return FFX},get MT(){return MT},get FW(){return FW},mb,get ash(){return G.ASH},get cine(){return cine},get story(){return story},get quest(){return quest},get deep(){return deep},get SCL(){return G.SCL},visit,tour,stop1,NEWP,get TR(){return TR},get lmp(){return LMP},lod,loadChar,SW,plats,cols,get gl(){return gl},simP(dt){const p=paused;paused=false;playing=true;sim(dt);paused=p},P,C,sv,inp,SHR,acts,feathers,ISL,ring3,cam,R,sim,ground,light,hitGong,terrainH,updr,get terr(){return terr},forest:()=>forest,scene,get race(){return race},get nagaT(){return nagaT},get ending(){return ending},get objP(){return obj.p},obj,get paused(){return paused},get act(){return act},get dlg(){return dlg},get fight(){return fight},get storm(){return storm},get rain(){return rain},naga:()=>naga,save,impo,snap,shop,panel,hud,camera,npcs,next,kbells,draw,post,gstep,get gvl(){return gvl},stop(){playing=true;paused=true}};
// ให้ OhMyGame และบอททดสอบอ่านสถานะเกมได้
window.__OHMYGAME_PLAYTEST__=()=>fight?{playing,paused,mode:P.mode,hero:sv.hero,hp:Math.round(fight.hp||0),stamina:Math.round(P.st),player:P.pos.toArray().map(Math.round),shrines:sv.s.length,bosses:sv.bk.length,boss:fight.boss?fight.boss.k:null,objective:$('ot').textContent}:{loading:true};
boot();

// Shared, reusable luminous seal and tapered wind ribbons. No combat events.
const sealStyle={kael:[0xff6324,8],vex:[0xbc69ff,6],nyx:[0x45ffda,5],mekha:[0x59adff,4],krieng:[0xffbf42,12],
 nin:[0x4fe0ff,7],ratcha:[0xff793a,9],kotcha:[0xffc04a,6],hong:[0xffe2a0,10],hasadi:[0xff7044,8],naga:[0x55ffdb,11]};
class SpeedSeals{
 constructor(scene){
  const g=this.g=new T.Group();scene.add(g);g.visible=false;
  const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
  this.ctx=canvas.getContext('2d');this.tex=new T.CanvasTexture(canvas);
  const mat={transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,toneMapped:false};
  this.disk=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({...mat,map:this.tex}));g.add(this.disk);
  const geom=new T.BufferGeometry(),idx=[];
  this.v=new T.BufferAttribute(new Float32Array(12*9*6),3).setUsage(T.DynamicDrawUsage);
  for(let i=0;i<12;i++)for(let j=0;j<8;j++){let k=i*18+j*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}
  geom.setAttribute('position',this.v);geom.setIndex(idx);
  this.wind=new T.Mesh(geom,new T.MeshBasicMaterial(mat));this.wind.frustumCulled=false;g.add(this.wind);
  this.time=0;this.age=0;
 }
 ink(id){
  const d=this.ctx,[c,n]=sealStyle[id]||sealStyle.kael,tau=Math.PI*2;
  this.wind.material.color.setHex(c);d.setTransform(1,0,0,1,256,256);d.clearRect(-256,-256,512,512);
  d.strokeStyle=d.shadowColor='#'+c.toString(16).padStart(6,'0');d.shadowBlur=8;
  const arc=(r,a,b,w)=>{d.beginPath();d.arc(0,0,r,a,b);d.lineWidth=w;d.stroke()};
  const path=(v,w)=>{d.beginPath();for(const [x,y] of v)d.lineTo(x,y);d.lineWidth=w;d.stroke()};
  arc(175,0,tau,3);arc(208,0,tau,2);
  for(let i=0;i<n;i++){
   d.rotate(tau/n);arc(221,.036,tau/n-.036,5);
   for(let j=1;j<7;j++){d.rotate(tau/n/7);path([[0,186],[0,j===3?203:194]],2)}
   d.rotate(-6*tau/n/7);
   if(id==='nyx'){arc(153,-.24,.24,4);arc(162,-.16,.16,2)}
   else if(id==='vex')path([[-42,164],[-18,142],[17,142],[41,164]],5);
   else if(id==='mekha')path([[-38,177],[0,142],[-6,162],[40,136]],5);
   else if(id==='krieng'){d.beginPath();d.moveTo(0,179);d.bezierCurveTo(-36,153,0,132,0,121);d.bezierCurveTo(0,132,36,153,0,179);d.stroke()}
   else path([[-24,172],[12,122],[4,155],[32,144]],4);
   d.save();d.strokeStyle='#fff8dd';path([[0,242],[-9,213],[0,186],[9,213],[0,242]],3);d.restore();
  }
  this.tex.needsUpdate=true;
 }
 step(dt,p,hero,b,quiet){
  const glide=p.mode==='glide',naga=p.mode==='naga',charge=b?.act?.n==='charge';
  const fast=b?charge||b.v>(b.fly?b.s.fs[0]*1.12:b.s.w*1.24):naga?p.run:glide&&p.run;
  const id=b?.k||(naga?'naga':hero),air=glide||naga||b?.fly;
  if(!fast||quiet||b?.st==='tame'){this.g.visible=false;this.charge=false;return}
  if(!this.g.visible||this.id!==id||charge&&!this.charge)this.age=0;
  if(this.id!==id){this.ink(id);this.id=id}
  this.charge=charge;this.g.visible=true;this.age+=dt;this.time+=dt;
  const t=this.time,k=charge?1.35:1,sc=b?b.s.sc:naga?1.55:1;
  this.g.position.copy(b?b.g.position:p.pos);this.g.position.y+=b?(air?b.bh*.62:.58*sc):1.08;
  this.g.rotation.set(air?-Math.atan2(b?b.vy:p.vel.y,b?b.v:Math.max(8,p.spd||18)):0,b?b.a:p.yaw,0,'YXZ');
  this.g.scale.setScalar(sc);
  const f=(this.age%(charge?.64:1.24))/.6;
  this.disk.visible=!!(air||charge)&&f<1;
  if(this.disk.visible){
   this.disk.position.z=1.6-f*3;this.disk.rotation.z=t*(id==='vex'?-1.8:.85);
   this.disk.scale.setScalar((2.5+2.9*f)*k);this.disk.material.opacity=.88*Math.sin(Math.PI*f);
  }
  this.wind.material.opacity=Math.min(1,this.age*7)*(charge?.91:.62);
  for(let i=0;i<12;i++){
   const side=i%2?1:-1,phase=(t*(charge?2.6:1.7)+i*.382)%1;
   for(let j=0;j<=8;j++){
    const u=j/8,a=i*2.4+t*.7+u*.64,r=.81+.58*u+.18*phase;
    const x=air?Math.cos(a)*r:side*(r+.14*Math.sin(a*3));
    const y=air?Math.sin(a)*r:-.45+.3*u*u+.13*Math.sin(a*2);
    const z=.22-(phase*.7+u)*(charge?3.2:2.1),w=(1-u)*.047*k*Math.sin(Math.PI*phase);
    const l=i*18+j*2;this.v.setXYZ(l,x-w,y-w,z);this.v.setXYZ(l+1,x+w,y+w,z);
   }
  }
  this.v.needsUpdate=true;
 }
}
