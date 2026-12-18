// Run with node regression.cjs /path/to/three.r128.min.js. No network or player data.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const THREE=require(require('node:path').resolve(process.argv[2]));
assert.equal(THREE.REVISION,'128');
const html=fs.readFileSync(__dirname+'/game39.html','utf8');
for(const [,script] of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi))new vm.Script(script);
const part=(start,end)=>{
 const a=html.indexOf(start),b=html.indexOf(end,a+1);
 assert.ok(a>=0&&b>a,start);return html.slice(a,b);
};
const line=s=>part(s,'\n');
const noop=()=>{};
function load(raw=null){
 let dialog,storage=raw,queue=[],hits=[];
 const box=vm.createContext({
  THREE,localStorage:{getItem:()=>storage,setItem:(key,val)=>{storage=val}},
  document:{createElement:()=>dialog={setAttribute:noop,showModal:noop,remove:noop},body:{append:noop}},
  SAVE:'test',auth39:{},L:{x:0,z:0},scene:{remove:noop},buildStrip:noop,toast:noop,
  mkHero:(i,slot)=>({i,slot,pos:new THREE.Vector3(),bar:{remove:noop},alive:true}),
  gY:()=>0,PORT:{},SEL:0,startCut:noop,CH:null,
  after:(time,fn)=>queue.push({time,fn}),VFX:new Proxy({},{get:()=>noop}),banner:noop,
  hurt:(t,d)=>hits.push(d),faceTo:noop,ring:noop,rnd:()=>1,BIG:k=>k==='boss',setTimeout:noop
 });
 const run=code=>vm.runInContext(code,box);
 run([part('const HEROES=[','const ELN='),line('const SLOT='),part('let S={gold:', 'if(!S.bounty)'),
 part('function save(){if(choosing', '// NOMAD_AUTOSAVE'),
 line('const avgLv='),part('const heroes=S.team.map','function refresh('),
 part('if(!Array.isArray(S.presets)','// ---- gear enhance'),part('function chooseClass()', '// ---------- start'),
 line('const dist2='),line('const alive='),part('function act(u,t)','function skill(u,en,t)'),
 part('const EC={fire:', 'let SLOWT=0;')].join('\n'));
 return {run,choose(i){run('chooseClass()');dialog.onclick({target:{closest:()=>({dataset:{class:i}})}})},
 get data(){return storage},hits,fire(t){const i=queue.findIndex(x=>x.time===t);assert.ok(i>=0);queue.splice(i,1)[0].fn()}};
}
for(let i=0;i<6;i++){
 const x=load();x.run('save()');assert.equal(x.data,null);
 x.choose(i);
 assert.deepEqual(JSON.parse(x.data).team,[i]);
 assert.equal(x.run('S.heroes.filter(h=>h.owned).length'),1);
 assert.equal(x.run('avgLv()'),1);
 x.run('S.heroes[S.team[0]].lv=9;recruit();save()');
 assert.equal(load(x.data).run('heroes.length'),1);
 for(const level of [10,20,30,40,50]){
  x.run('S.heroes[S.team[0]].lv='+level+';recruit();recruit();usePreset(2);save()');
  const y=load(x.data);
  assert.equal(y.run('heroes.length'),1+level/10);
  assert.ok(y.run('S.presets.every(t=>viable(t,heroes.length))'));
 }
}
console.log('PASS all starters, thresholds, presets, reload, no pre-selection writes');
const old={heroes:[{id:'knight',lv:42,gear:7,skin:2}],team:[5,4,3,2,1,0],gold:706,custom:'keep'};
const a=load(JSON.stringify(old));a.run('recruit();save()');
const saved=JSON.parse(a.data);
assert.deepEqual(saved.team,old.team);
assert.equal(saved.heroes[0].skin,2);assert.equal(saved.heroes[0].gear,7);
assert.equal(saved.gold,706);assert.equal(saved.custom,'keep');
assert.throws(()=>load('{bad'),/Save protected/);
console.log('PASS legacy team, progression, inventory metadata and invalid JSON guard');
for(const dodge of [true,false])for(const attack of ['boss','imp']){
 const x=load();x.choose(1);
 x.run(`S.gfx={};const target=heroes[0];target.root={position:target.pos};
 const f={kind:'${attack}',side:'e',alive:true,aggro:true,melee:true,hits:3,atk:10,root:{position:new THREE.Vector3()},pos:new THREE.Vector3()};
 if(f.kind==='boss')ultFire(f,target);else act(f,target);`);
 if(dodge)x.run('target.pos.x=12');
 if(attack==='boss'){x.fire(1.05);x.fire(.25)}else x.fire(.85);
 assert.equal(x.hits.length,dodge?0:1);
}
console.log('PASS boss quake and fourth melee strike hit inside and miss outside the marked area');

// No live players, tokens or network in the synchronization tests.
(async()=>{
 const writes=[],local=new Map([['u','{"gold":9}'],['guest','{"gold":8}']]);
 const env={window:{},choosing:false,saveBlocked:false,S:{gold:11},SAVE:'u',L:{x:4,z:7},
  auth39:{token:'fake',username:'u'},AbortSignal,toast:noop,
  localStorage:{getItem:k=>local.get(k)??null,setItem:(k,v)=>local.set(k,v)},
  fetch:(url,o)=>new Promise(resolve=>writes.push({resolve,body:JSON.parse(o.body)}))};
 vm.runInNewContext(part('function save(){if(choosing','// NOMAD_AUTOSAVE'),env);
 const drain=()=>new Promise(resolve=>setImmediate(resolve));
 env.save();env.S.gold=15;env.save();env.S.gold=16;env.save();
 assert.equal(writes.length,1);assert.equal(local.get('u:before41'),'{"gold":9}');
 assert.equal(local.get('guest'),'{"gold":8}');
 writes[0].resolve({ok:true});await drain();
 assert.equal(writes[1].body.gold,16);
 writes[1].resolve({ok:false,status:503});await drain();
 env.S.gold=21;env.save();assert.equal(writes[2].body.gold,21);
 writes[2].resolve({ok:true});await drain();
 env.save.restoring=true;env.S.gold=24;env.save();
 assert.equal(JSON.parse(local.get('u')).gold,21);
 console.log('PASS isolated backup, queued sync, retry, import protection');
})().catch(err=>{console.error(err);process.exitCode=1});
