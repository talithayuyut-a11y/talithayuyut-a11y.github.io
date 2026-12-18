// Node scene integration test. Three.js uses real geometry and animation, DOM and GPU drawing are stubs. Run from dungeon-lava.
const fs=require('fs'),vm=require('vm'),THREE=require(require('node:path').resolve(process.argv[2]));
const noop=()=>{},cache={};
function element(tag='div'){
 const obj={firstChild:{style:{}},lastChild:{style:{}},closest:()=>element(),parentNode:{},tagName:tag.toUpperCase(),dataset:{},style:{setProperty:noop},children:[],classList:{toggle:noop,add:noop,remove:noop,contains:()=>false},clientWidth:390,clientHeight:844,width:390,height:844,textContent:'',innerHTML:'',src:'',getBoundingClientRect:()=>({width:390,height:844,x:0,y:0}),getContext:()=>element(),measureText:()=>({width:12}),querySelectorAll:()=>[],querySelector:sel=>cache[sel]??=element(),createElement:element,createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}),createLinearGradient:()=>element(),createRadialGradient:()=>element(),toDataURL:()=>'',showModal(){cache.modal=this}};
 return new Proxy(obj,{get:(t,k)=>k in t?t[k]:noop});
}
const document=element();document.getElementById=id=>document.querySelector('#'+id);document.fonts=null;document.body=element();document.head=element();document.documentElement=element();
THREE.WebGLRenderer=class {constructor(){return Object.assign(element(),{domElement:element(),shadowMap:{},capabilities:{},getPixelRatio:()=>1})}};
class Observer{observe(){}}
const c={ImageData:class{constructor(w,h){this.data=new Uint8ClampedArray(w*h*4)}},THREE,document,window:null,devicePixelRatio:1,location:{protocol:'http:',hostname:'localhost',search:''},navigator:{},atob,btoa,console,performance,URLSearchParams,matchMedia:()=>({matches:true}),localStorage:{getItem:()=>null,setItem:noop},requestAnimationFrame:noop,cancelAnimationFrame:noop,addEventListener:noop,ResizeObserver:Observer,MutationObserver:Observer,setTimeout:noop,setInterval:noop,Image:class{},innerWidth:390,innerHeight:844,getComputedStyle:()=>element()};
c.window=c;c.parent=c;vm.createContext(c);
const game=fs.readFileSync('game39.html','utf8').split('<script>\n{\nconst $=')[1].split('</script>')[0];
vm.runInContext(fs.readFileSync('visual-quality-v30.js','utf8'),c);
vm.runInContext('{\nconst $='+game.replace('let clock=0;\nreturn (t,dt)=>{','window.previewTest={animateSpirit40,spiritCache,set:p=>preview40=p};let clock=0;return (t,dt)=>{').replace("if('serviceWorker'", "window.test={follow41,districts41,VILS,manualStrike,ritualTarget,vilTick,seal40,S,heroes,loop,endCut,openTab,recruit,cam,camLook,voxHero,HEROES,dress38,EQ,RIG,TOWNS,L,scene,weatherBatch,NPCS,FOES,camPos,hurt,bossPack,JOY,update,foes,ultTick,warpTo,gainXp,pull,gachaCost,canCraft,swap38};if('serviceWorker'"),c,{timeout:120000});
cache.modal.onclick({target:{closest:()=>({dataset:{class:4}})}});
c.test.loop(2000);c.test.endCut();c.test.loop(3000);
c.test.S.heroes[4].lv=10;c.test.loop(4000);c.test.openTab('hero');
console.log('Roster',c.test.S.team);
const {S,cam,camLook,HEROES,voxHero,dress38,EQ}=c.test;
console.log('pitch',THREE.MathUtils.radToDeg(Math.asin(cam.position.clone().sub(camLook).normalize().y)));
const keys=Object.keys(EQ).filter(k=>EQ[k].model);
for(const [i,h] of HEROES.entries()){
 const v=voxHero(h.id);
 const test={...S.heroes[i],ew:keys[i%keys.length],ea:'a3'};
 dress38(v,h.id,1,test);
 v.t.updateMatrixWorld(true);
 const blade=v.bound39[0]; const orig=blade.matrixWorld.clone(); c.test.RIG.pose(v,{time:1,dt:.02,spd:0,atk:.42,skill:-1,dead:-1,hit:0}); v.t.updateMatrixWorld(true); if(orig.equals(blade.matrixWorld)||!blade.matrixWorld.elements.every(Number.isFinite))throw Error(h.id);
 const bb=new THREE.Box3().setFromObject(v.t);
 console.log(h.id,v.dl37,v.bound39?.length,v.h.toFixed(2),bb.getSize(new THREE.Vector3()).toArray().map(x=>x.toFixed(2)).join(','));
}
for(const t of c.test.TOWNS){
 c.test.L.set(t.x,2,t.z);c.test.camPos.set(0,0,0);c.test.loop(5000+t.id*100);
 if(!cam.position.toArray().every(Number.isFinite))throw Error(t.name);
 console.log('PASS',t.name);
}
console.log('PASS',c.test.NPCS.length,'NPCs',c.test.weatherBatch.count,'weather instances');
const assert=require('node:assert/strict');
assert.equal(THREE.REVISION,'128');
const q=c.test;
assert.equal(q.heroes.length,2);
assert.equal(HEROES.length,30);
assert.equal(new Set(HEROES.map(h=>h.id)).size,30);
assert.equal(q.TOWNS.length,4);
assert.equal(q.weatherBatch.count,90);
const hero=q.heroes[0],enemy=q.foes().find(f=>f.kind==='imp');
q.L.copy(enemy.pos);hero.pos.copy(enemy.pos);enemy.aggro=true;
q.JOY.on=true;q.JOY.x=1;
const from=hero.pos.clone();
for(let n=0;n<20;n++)q.update(.05);
assert.ok(hero.pos.distanceTo(from)>5);
q.JOY.on=false;q.JOY.x=0;
console.log('PASS manual retreat during auto-combat');
S.gold=100000;
const before=S.gold,price=q.gachaCost();
q.pull(10);assert.equal(S.gold,before-9*price);assert.equal(q.heroes.length,2);
S.inv.horn=8;assert.ok(q.canCraft('w1'));
S.eq.w1=1;const lead=S.heroes[hero.i];q.swap38(lead,'ew','w1');
assert.equal(lead.ew,'w1');assert.equal(S.eq.w1,0);
q.swap38(lead,'ew',null);assert.equal(S.eq.w1,1);
console.log('PASS ten-pull cost, capacity, recipe check and inventory roundtrip');
const boss=q.bossPack.mobs.find(f=>f.kind==='boss');
boss.hp=boss.max*.49;
q.hurt(boss,1);
assert.equal(boss.phase2,1);
assert.equal(boss.vm.phase,2);
console.log('PASS boss phase shift below half health');
const adult=q.VILS.find(v=>v.k==='v_guard'),kid=q.VILS.find(v=>v.k==='v_child');
q.L.copy(adult.pos);hero.pos.copy(adult.pos);hero.alive=true;
q.vilTick(.01,15);
S.auto=true;
assert.ok(q.ritualTarget(adult));
assert.equal(q.manualStrike(adult),false);
assert.equal(q.foes().some(e=>q.VILS.includes(e)),false);
S.auto=false;
assert.equal(q.manualStrike(kid),false);
assert.equal(q.manualStrike(q.NPCS[0]),false);
assert.equal(q.manualStrike(adult),true);
assert.equal(q.manualStrike(adult),false);
q.vilTick(.8,16);assert.equal(adult.root.visible,false);
S.ritual38.away[q.VILS.indexOf(adult)]=Date.now()-1;
q.vilTick(.02,17);assert.equal(adult.root.visible,true);
assert.match(q.seal40(),/orbit40/);
console.log('PASS demon-only auto, selected adult, protected NPCs, cooldown and return, rotating seal');
const preview=c.previewTest;
c.matchMedia=()=>({matches:false});
const canvas=element('canvas');canvas.isConnected=true;
for(const h of HEROES){
 preview.set({canvas,id:h.id,start:10,last:0});
 preview.animateSpirit40(10.1);
 const v=preview.spiritCache.get(h.id),angle=v.t.rotation.y;
 preview.animateSpirit40(10.65);
 assert.ok(v.rig&&Number.isFinite(v.h)&&angle!==v.t.rotation.y);
 assert.equal(v.t.parent,null);
}
console.log('PASS 30 summon previews animate, detach and share the existing renderer');

assert.equal(q.districts41.length,5);
for(const d of q.districts41){
 const batches=d.children.filter(m=>m.isInstancedMesh);
 assert.equal(batches.length,2);
 for(const m of batches)assert.ok(m.count>0&&m.instanceMatrix.array.every(Number.isFinite));
 console.log('PASS city',d.position.toArray(),batches.map(m=>m.count));
}

q.warpTo(-30,-30);q.follow41(.016);
const first=q.heroes[0];first.alive=true;first.hide=false;
first.pos.x+=3;
const start=q.camLook.x;
q.follow41(1/60);
assert.ok(q.camLook.x>start&&q.camLook.x<first.pos.x);
for(let i=0;i<60;i++)q.follow41(1/60);
assert.ok(Math.abs(q.camLook.x-first.pos.x)<.001);
first.alive=false;q.heroes[1].alive=true;q.heroes[1].hide=false;
q.warpTo(15,10);q.follow41(.016);
assert.equal(q.camLook.z,q.heroes[1].pos.z);
assert.ok(q.camPos.toArray().every(Number.isFinite));
console.log('PASS camera smooth tracking, leader fallback and warp');
