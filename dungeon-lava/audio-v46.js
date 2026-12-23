/* Dungeon Lava V46 audio engine. WebAudio only, no libraries, no game state.
   Buses: Master <- Music / SFX / Ambience. Files load on demand and a missing or
   broken file is recorded and skipped: audio can never stop the game. */
(function(){
'use strict';
try{ // the game runs in a frame of the login page: share its unlocked context
 if(window.parent!==window&&window.parent.NomadAudio){window.NomadAudio=window.parent.NomadAudio;window.NomadAudio.attach(window);return}
}catch(e){}
const BASE=new URL('audio/',(document.currentScript&&document.currentScript.src)||location.href).href,V='?v=46',KEY='lavaAudio46';
const AC=window.AudioContext||window.webkitAudioContext,OAC=window.OfflineAudioContext||window.webkitOfflineAudioContext;
const set={master:.8,music:.6,sfx:.85,ambience:.55,mute:false};
try{const o=JSON.parse(localStorage.getItem(KEY)||'{}');for(const k of ['master','music','sfx','ambience'])if(o[k]>=0&&o[k]<=1)set[k]=+o[k];set.mute=o.mute===true}catch(e){}
let ctx=null,bus={},man=null,manP=null,unlocked=false,hidden=false,listen=null,want=null,cur=null,amb=new Map(),wantAmb={},duckT=0;
const index={},buf=new Map(),pend=new Map(),bad=new Map(),voices=[],last=new Map(),errors=[],stats={played:0,limited:0,debounced:0,notReady:0,far:0};
const MAXV=20,SAME=3,GAP=.055;
const fail=(w,e)=>{errors.push(w+': '+(e&&e.message||e));if(errors.length>40)errors.shift()};
const ramp=(p,v,t)=>{const n=ctx.currentTime;try{p.cancelScheduledValues(n);p.setValueAtTime(p.value,n);p.linearRampToValueAtTime(v,n+t)}catch(e){p.value=v}};
function graph(){
 if(ctx||!AC)return;
 try{ctx=new AC({latencyHint:'interactive'})}catch(e){try{ctx=new AC()}catch(x){return fail('context',x)}}
 const lim=ctx.createDynamicsCompressor();lim.threshold.value=-9;lim.knee.value=6;lim.ratio.value=8;lim.attack.value=.004;lim.release.value=.18;
 bus.master=ctx.createGain();bus.master.connect(lim);lim.connect(ctx.destination);bus.out=lim;
 for(const k of ['music','sfx','ambience']){bus[k]=ctx.createGain();bus[k].connect(bus.master)}
 bus.duck=ctx.createGain();bus.duck.connect(bus.music);levels(0);
}
function levels(t){if(!ctx)return;ramp(bus.master.gain,set.mute?0:set.master,t);for(const k of ['music','sfx','ambience'])ramp(bus[k].gain,set[k],t)}
const manifest=()=>man?Promise.resolve(man):manP||(manP=fetch(BASE+'manifest.json'+V).then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(m=>{for(const g in m.sfx)for(const k in m.sfx[g])index[k]=[g,...m.sfx[g][k]];return man=m}).catch(e=>{manP=null;throw e}));
function load(file){
 if(buf.has(file))return Promise.resolve(buf.get(file));
 if(pend.has(file))return pend.get(file);
 if((bad.get(file)||0)>Date.now())return Promise.reject(Error('retry later'));
 const p=fetch(BASE+file+'.mp3'+V).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(b=>new Promise((ok,no)=>{
  // decode below the phone's 48 kHz: effects need 24 kHz, music its own 32 kHz
  let d=ctx;try{d=new OAC(1,1,file[0]==='s'?24000:32000)}catch(e){}const q=d.decodeAudioData(b,ok,no);if(q&&q.catch)q.catch(no)
 })).then(b=>{pend.delete(file);buf.set(file,b);return b},e=>{pend.delete(file);bad.set(file,Date.now()+30000);fail(file,e);throw e});
 pend.set(file,p);return p;
}
const quiet=p=>p.catch(()=>{});
function preload(groups){if(ctx)quiet(manifest().then(()=>Promise.all([].concat(groups).map(g=>quiet(load('s_'+g))))))}
function start(){return ctx&&unlocked&&!hidden&&ctx.state==='running'}
// ---- one-shots ----
function play(name,at,o){
 o=o||{};if(!start())return false;
 const e=index[name];if(!e){if(man)fail('unknown sound',name);else quiet(manifest());return false}
 const b=buf.get('s_'+e[0]);if(!b){stats.notReady++;quiet(load('s_'+e[0]));return false}
 const now=ctx.currentTime,key=o.key||name;if(now-(last.get(key)??-9)<(o.gap??GAP)){stats.debounced++;return false}
 let vol=o.vol??1,pan=0;
 if(at&&listen){let l;try{l=listen()}catch(x){}
  if(l){const dx=at.x-l.x,dz=at.z-l.z,d=Math.hypot(dx,dz);if(d>(o.range||26)){stats.far++;return false}vol*=1/(1+Math.pow(d/(o.near||9),2));pan=Math.max(-.85,Math.min(.85,(dx*Math.cos(l.yaw)-dz*Math.sin(l.yaw))/12))}}
 const pr=o.pri??1;let same=0;for(const v of voices)if(v.key===key)same++;
 if(same>=(o.max||SAME)){stats.limited++;return false}
 if(voices.length>=MAXV){let low=null;for(const v of voices)if(!low||v.pr<low.pr||(v.pr===low.pr&&v.t<low.t))low=v;if(low.pr>pr){stats.limited++;return false}end(low)}
 const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;s.playbackRate.value=(o.rate||1)*(1+(Math.random()-.5)*(o.vary??.07));g.gain.value=vol;s.connect(g);
 if(ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(bus.sfx)}else g.connect(bus.sfx);
 const v={s,g,key,pr,t:now};s.onended=()=>{const i=voices.indexOf(v);if(i>=0)voices.splice(i,1);try{g.disconnect()}catch(x){}};
 s.start(now,e[1],e[2]);voices.push(v);last.set(key,now);stats.played++;if(o.duck)duck(o.duck,e[2]);return true;
}
function end(v){const i=voices.indexOf(v);if(i>=0)voices.splice(i,1);try{ramp(v.g.gain,0,.02);v.s.stop(ctx.currentTime+.03)}catch(e){}}
function duck(a,d){ramp(bus.duck.gain,a,.08);clearTimeout(duckT);duckT=setTimeout(()=>ctx&&ramp(bus.duck.gain,1,.9),Math.min(d,2.2)*1000)}
// ---- music and ambience loops ----
function loopNode(b,meta,when,dest,rate){
 const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;s.loop=true;s.loopStart=meta.start;s.loopEnd=Math.min(b.duration,meta.start+meta.len);s.playbackRate.value=rate||1;g.gain.value=0;s.connect(g);g.connect(dest);s.start(when,meta.start);return {s,g}
}
function drop(n,t){ramp(n.g.gain,0,t);try{n.s.stop(ctx.currentTime+t+.05)}catch(e){}setTimeout(()=>{try{n.g.disconnect()}catch(e){}},t*1000+200)}
/* music('battle') or music('boss_yeti',2): boss themes are two synchronised
   stems, so a phase change swaps the arrangement without missing a beat. */
function music(name,phase){want=name?{name,phase:phase||0}:null;pump()}
let pumping=false;
async function pump(){
 if(pumping||!start())return;
 if(cur&&want&&cur.name===want.name){if(cur.phase!==want.phase)mix(cur,want.phase,1.1);return}
 pumping=true;const w=want;
 try{
  if(!w){if(cur)cur.n.forEach(n=>drop(n,1.5));cur=null}
  else{
   await manifest();const files=man.music[w.name]?[w.name]:[w.name+'_1',w.name+'_2'];if(!man.music[files[0]])throw Error('unknown music '+w.name);
   const bs=await Promise.all(files.map(f=>load('m_'+f)));
   if(want&&want.name===w.name&&start()){
    const old=cur,t=ctx.currentTime+.06,c={name:w.name,phase:-1,n:bs.map((b,i)=>loopNode(b,man.music[files[i]],t,bus.duck))};
    const boss=files.length>1,fade=boss?.5:/battle/.test(w.name)?.8:2.2;cur=c;mix(c,want.phase,fade);if(old)old.n.forEach(n=>drop(n,boss?.7:fade));
    const keep=new Set(files.map(f=>'m_'+f));const songs=[...buf.keys()].filter(k=>k[0]==='m'&&!keep.has(k));while(songs.length>1)buf.delete(songs.shift());
   }
  }
 }catch(e){if(!/retry later/.test(e.message))fail('music',e)}
 pumping=false;if((want&&want.name)!==(w&&w.name))pump();
}
function mix(c,ph,t){c.phase=ph;if(c.n.length<2)return ramp(c.n[0].g.gain,1,t);ramp(c.n[0].g.gain,ph<2?1:0,t);ramp(c.n[1].g.gain,ph<2?0:1,t);const r=ph>=3?1.06:1;c.n.forEach(n=>ramp(n.s.playbackRate,r,1.5))}
function ambience(m){wantAmb=m||{};if(!start())return;
 for(const [k,a] of amb)if(!wantAmb[k]){amb.delete(k);if(a.n)drop(a.n,2);buf.delete('a_'+k)}
 for(const k in wantAmb){const v=wantAmb[k];let a=amb.get(k);if(a){if(a.n&&a.v!==v){a.v=v;ramp(a.n.g.gain,v,1.5)}continue}
  a={v,n:null};amb.set(k,a);manifest().then(()=>load('a_'+k)).then(b=>{if(amb.get(k)!==a||!start())return amb.get(k)===a&&amb.delete(k);a.n=loopNode(b,man.ambience[k],ctx.currentTime+.03,bus.ambience);ramp(a.n.g.gain,wantAmb[k]||0,2)}).catch(()=>amb.get(k)===a&&setTimeout(()=>amb.delete(k),30000))}
}
// ---- lifecycle: iOS only allows sound after a touch, and interrupts it for calls ----
function resume(){if(ctx&&unlocked&&!hidden&&ctx.state!=='running')Promise.resolve(ctx.resume()).then(()=>{pump();ambience(wantAmb)}).catch(e=>fail('resume',e))}
function unlock(){
 graph();if(!ctx)return;
 if(!unlocked){unlocked=true;try{const s=ctx.createBufferSource();s.buffer=ctx.createBuffer(1,1,22050);s.connect(ctx.destination);s.start(0)}catch(e){}
  quiet(manifest().then(()=>preload(['ui','world'])));ctx.onstatechange=()=>{if(ctx.state==='running'){pump();ambience(wantAmb)}}}
 resume();if(ctx.state==='running'&&!cur)pump();
}
function vis(d){hidden=d;if(!ctx)return;if(hidden){if(ctx.state==='running')quiet(ctx.suspend())}else resume()}
function attach(w){
 for(const e of ['pointerup','touchend','keydown','click'])w.addEventListener(e,unlock,{capture:true,passive:true});
 w.document.addEventListener('visibilitychange',()=>vis(w.document.hidden));w.addEventListener('pagehide',()=>{if(w===window)vis(true)});w.addEventListener('pageshow',()=>vis(w.document.hidden));
}
function volume(k,v){if(k==='mute')set.mute=!!v;else if(k in set)set[k]=Math.max(0,Math.min(1,+v||0));levels(.05);try{localStorage.setItem(KEY,JSON.stringify(set))}catch(e){}}
const unload=g=>{for(const v of voices)if(index[v.key]&&index[v.key][0]===g)return;buf.delete('s_'+g)};
window.NomadAudio={attach,unload,unlock,play,music,ambience,preload,volume,settings:set,setListener:f=>{listen=f},
 debug:()=>({state:ctx?ctx.state:'none',unlocked,hidden,voices:voices.length,music:cur&&cur.name,phase:cur&&cur.phase,want,ambience:[...amb.keys()],loaded:[...buf.keys()],bytes:[...buf.values()].reduce((a,b)=>a+b.length*b.numberOfChannels*4,0),errors:[...errors],stats:{...stats}}),_:{bus,ctx:()=>ctx,index}};
attach(window);
})();
