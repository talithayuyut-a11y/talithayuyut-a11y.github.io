// V46 regression suite: the failures V45 shipped with.
//  1. accounts and cloud saves vanish when the free instance restarts
//  2. every session token dies on restart (random AUTH_SECRET)
//  3. a half-open socket keeps its room slot forever ("Room full" with nobody in it)
//  4. the same account reconnecting occupies two slots and appears twice
//  5. a stale tab overwrites newer progress on the server
//  6. the auth endpoints have no brute-force limit
const {spawn}=require('node:child_process');
const {mkdtempSync,rmSync}=require('node:fs');
const {tmpdir}=require('node:os');
const http=require('node:http');
const path=require('node:path');
const WebSocket=require('ws');
const assert=require('node:assert/strict');

const delay=ms=>new Promise(r=>setTimeout(r,ms));
const dirs=[],procs=[],sockets=[];

// ---- stand-in for an Upstash REST key/value store (same shapes, in memory) ----
function fakeStore(){
 const data=new Map(),state={down:false};
 const run=([op,k,f,v])=>{
  if(op==='GET')return data.has(k)?data.get(k):null;
  if(op==='SET'){data.set(k,f);return 'OK'}
  const h=data.get(k)||{};
  if(op==='HGETALL')return Object.entries(h).flat();
  if(op==='HSETNX'&&Object.hasOwn(h,f))return 0;
  h[f]=v;data.set(k,h);return 1;
 };
 const srv=http.createServer((req,res)=>{let body='';req.on('data',c=>body+=c);req.on('end',()=>{
  if(state.down){res.writeHead(503);return res.end('{}')}
  res.end(JSON.stringify({result:run(JSON.parse(body))}));
 })});
 return new Promise(resolve=>srv.listen(0,'127.0.0.1',()=>resolve({srv,data,state,url:'http://127.0.0.1:'+srv.address().port})));
}

function boot(env){
 const port=19000+Math.floor(Math.random()*2000);
 const proc=spawn(process.execPath,['server.js'],{cwd:__dirname,env:{...process.env,PORT:String(port),...env},stdio:['ignore','pipe','pipe']});
 procs.push(proc);
 let log='';proc.stdout.on('data',d=>log+=d);proc.stderr.on('data',d=>log+=d);
 return {port,proc,base:'http://127.0.0.1:'+port,log:()=>log,
  stop:()=>new Promise(r=>{proc.once('exit',r);proc.kill()})};
}
async function ready(s,ms=6000){
 const until=Date.now()+ms;
 while(Date.now()<until){
  try{const r=await fetch(s.base+'/healthz');if(r.ok)return r.json()}catch{}
  await delay(120);
 }
 throw Error('server did not start: '+s.log());
}
const post=(base,p,body)=>fetch(base+'/auth/'+p,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
function client(port){return new Promise((resolve,reject)=>{const ws=new WebSocket('ws://127.0.0.1:'+port);ws.once('open',()=>{sockets.push(ws);resolve(ws)});ws.once('error',reject)})}
function wait(ws,type,ms=5000){return new Promise((resolve,reject)=>{const t=setTimeout(()=>{ws.off('message',h);reject(Error('timeout waiting for '+type))},ms);function h(raw){const m=JSON.parse(raw);if(m.type===type){clearTimeout(t);ws.off('message',h);resolve(m)}}ws.on('message',h)})}
function join(ws,room,token){const w=wait(ws,'welcome');ws.send(JSON.stringify({type:'join',room,token}));return w}

const results=[];
const check=async(name,fn)=>{try{await fn();results.push(['PASS',name])}catch(e){results.push(['FAIL',name+' — '+e.message]);process.exitCode=1}};

(async()=>{
 const store=await fakeStore();
 const tmp=()=>{const d=mkdtempSync(path.join(tmpdir(),'dl46-'));dirs.push(d);return d};

 // ---- 1 + 2: accounts, saves and tokens survive a restart with a wiped disk ----
 await check('accounts, cloud saves and tokens survive a restart on a wiped disk',async()=>{
  const common={AUTH_SECRET:'stable-secret-for-tests',UPSTASH_REDIS_REST_URL:store.url,UPSTASH_REDIS_REST_TOKEN:'t',STORE_PREFIX:'t1:'};
  const first=boot({...common,ACCOUNTS_FILE:path.join(tmp(),'accounts.json'),SAVE_DIR:tmp()});
  const health=await ready(first);
  assert.equal(health.durableStorage,true,'health should report durable storage');
  assert.equal(health.sessionsSurviveRestart,true,'health should report stable sessions');
  const {token}=await (await post(first.base,'register',{username:'เจมส์',password:'dungeon-pass-123'})).json();
  assert.ok(token,'register returned no token');
  const put=await fetch(first.base+'/account/save',{method:'PUT',headers:{authorization:'Bearer '+token,'content-type':'application/json'},body:JSON.stringify({gold:4242,last:1000})});
  assert.equal(put.status,200);
  await delay(250);
  await first.stop();

  // Fresh container: brand new empty disk, same environment.
  const second=boot({...common,ACCOUNTS_FILE:path.join(tmp(),'accounts.json'),SAVE_DIR:tmp()});
  await ready(second);
  const me=await fetch(second.base+'/auth/me',{headers:{authorization:'Bearer '+token}});
  assert.equal(me.status,200,'the old token was rejected after restart');
  const loaded=await (await fetch(second.base+'/account/save',{headers:{authorization:'Bearer '+token}})).json();
  assert.equal(loaded.save&&loaded.save.gold,4242,'the cloud save did not survive the restart');
  const relogin=await post(second.base,'login',{username:'เจมส์',password:'dungeon-pass-123'});
  assert.equal(relogin.status,200,'the account did not survive the restart');
  await second.stop();
 });

 await check('a storage outage never replaces existing accounts or reports false success',async()=>{
  const env={AUTH_SECRET:'x',UPSTASH_REDIS_REST_URL:store.url,UPSTASH_REDIS_REST_TOKEN:'t',STORE_PREFIX:'t3:',SAVE_DIR:tmp(),ACCOUNTS_FILE:path.join(tmp(),'a.json')};
  store.data.set('t3:accounts',{old1:JSON.stringify({salt:'aa',hash:'bb'})});
  store.state.down=true;
  const o=boot(env);assert.equal((await ready(o)).ready,false);
  assert.equal((await post(o.base,'register',{username:'newbie',password:'dungeon-pass-123'})).status,503);
  store.state.down=false;
  for(let i=0;i<40&&!(await ready(o)).ready;i++)await delay(150);
  const {token}=await (await post(o.base,'register',{username:'newbie',password:'dungeon-pass-123'})).json();
  assert.deepEqual(Object.keys(store.data.get('t3:accounts')).sort(),['newbie','old1']);
  assert.equal((await post(o.base,'register',{username:'old1',password:'dungeon-pass-123'})).status,400);
  store.state.down=true;
  const h={authorization:'Bearer '+token};
  assert.equal((await fetch(o.base+'/account/save',{headers:h})).status,500,'an outage was reported as an empty save');
  assert.equal((await fetch(o.base+'/account/save',{method:'PUT',headers:h,body:'{"gold":1}'})).status,503);
  assert.equal((await post(o.base,'register',{username:'lost',password:'dungeon-pass-123'})).status,503);
  store.state.down=false;
  assert.equal((await post(o.base,'login',{username:'lost',password:'dungeon-pass-123'})).status,400);
  await o.stop();
 });

 // ---- the rest run against one instance ----
 const s=boot({AUTH_SECRET:'stable-secret-for-tests',ACCOUNTS_FILE:path.join(tmp(),'accounts.json'),SAVE_DIR:tmp(),
  UPSTASH_REDIS_REST_URL:store.url,UPSTASH_REDIS_REST_TOKEN:'t',STORE_PREFIX:'t2:',PING_MS:'600',MAX_PLAYERS:'2',AUTH_MAX:'6',AUTH_WINDOW_MS:'60000'});
 await ready(s);
 const mk=async n=>(await (await post(s.base,'register',{username:n,password:'dungeon-pass-123'})).json()).token;
 const tA=await mk('heroa'),tB=await mk('herob'),tC=await mk('heroc');

 // ---- 3: a silently dropped client must free its room slot ----
 await check('a half-open socket is dropped by the heartbeat and frees its slot',async()=>{
  const ghost=await client(s.port);
  await join(ghost,'GHOST',tA);
  ghost.pong=()=>{};                       // stop answering pings, send no close frame
  ghost._receiver.removeAllListeners('ping');
  ghost.on('ping',()=>{});
  const watcher=await client(s.port);
  await join(watcher,'GHOST',tB);
  await wait(watcher,'left',8000);         // heartbeat terminated the unresponsive socket
  const health=await (await fetch(s.base+'/healthz')).json();
  assert.ok(health.players<=1,'the ghost still holds a slot: '+health.players);
  watcher.close();
 });

 // ---- 4: reconnecting with the same account replaces its old session ----
 await check('the same account reconnecting replaces its old session instead of doubling',async()=>{
  const one=await client(s.port);await join(one,'DUP',tA);
  const two=await client(s.port);
  const told=wait(one,'error');
  const w=await join(two,'DUP',tA);
  assert.match((await told).message,/อีกเครื่อง/);
  assert.equal(w.players.length,0,'the stale session is still in the room');
  const third=await client(s.port);
  const w3=await join(third,'DUP',tB);
  assert.equal(w3.players.length,1,'room should hold exactly one earlier player, saw '+w3.players.length);
  one.close();two.close();third.close();
  await delay(150);
 });

 // ---- 5: a stale tab must not overwrite newer progress ----
 await check('a stale save does not overwrite newer progress',async()=>{
  const head={authorization:'Bearer '+tC,'content-type':'application/json'};
  await fetch(s.base+'/account/save',{method:'PUT',headers:head,body:JSON.stringify({gold:900,last:50000})});
  const stale=await (await fetch(s.base+'/account/save',{method:'PUT',headers:head,body:JSON.stringify({gold:1,last:10000})})).json();
  assert.equal(stale.kept,'server','the server accepted the stale write');
  const now=await (await fetch(s.base+'/account/save',{headers:{authorization:'Bearer '+tC}})).json();
  assert.equal(now.save.gold,900,'newer progress was overwritten');
  const fresh=await fetch(s.base+'/account/save',{method:'PUT',headers:head,body:JSON.stringify({gold:1500,last:90000})});
  assert.equal(fresh.status,200);
  const after=await (await fetch(s.base+'/account/save',{headers:{authorization:'Bearer '+tC}})).json();
  assert.equal(after.save.gold,1500,'a newer write was refused');
 });

 // ---- 6: brute force against the auth endpoints is limited ----
 await check('repeated login attempts are rate limited',async()=>{
  let limited=false;
  for(let i=0;i<12;i++){
   const r=await post(s.base,'login',{username:'heroa',password:'wrong-password-'+i});
   if(r.status===429){limited=true;break}
  }
  assert.ok(limited,'no 429 after 12 failed logins');
 });

 // ---- room full still reports clearly once slots are genuinely taken ----
 await check('a genuinely full room still answers Room full',async()=>{
  const p1=await client(s.port);await join(p1,'FULL',tB);
  const p2=await client(s.port);await join(p2,'FULL',tC);
  const p3=await client(s.port);
  const err=wait(p3,'error');
  p3.send(JSON.stringify({type:'join',room:'FULL',token:tA}));
  assert.equal((await err).message,'Room full');
  p1.close();p2.close();p3.close();
 });

 await s.stop();
 store.srv.close();
})().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{
 for(const ws of sockets)try{ws.terminate()}catch{}
 for(const p of procs)try{p.kill()}catch{}
 for(const d of dirs)rmSync(d,{recursive:true,force:true});
 for(const [state,name] of results)console.log(state+': '+name);
 console.log(results.every(r=>r[0]==='PASS')?'\nV46 regression suite: all checks passed':'\nV46 regression suite: FAILURES PRESENT');
});
