'use strict';
// Public presence only. The only retained secret is a short-lived authenticated token in RAM
// until the socket is removed; it is never sent to peers or written to disk.
const http=require('node:http'),crypto=require('node:crypto'),WebSocket=require('ws');
const {validToken}=require('./introspect');
const GAME_ORIGIN='https://talithayuyut-a11y.github.io';
const REALMS=new Set(['S88','S89','PUBLIC']);
const HUB=Object.freeze({x:-7,z:8,r:12}),MAX_NEAR=12,NEAR_RADIUS=14;
const PROTOCOL='nomad-city-v1';
const allowedInt=(n,lo,hi,d)=>Number.isInteger(n)&&n>=lo&&n<=hi?n:d;
function position(m){
 const {x,z,rot,hero}=m;
 if(![x,z,rot].every(Number.isFinite)||Math.hypot(x-HUB.x,z-HUB.z)>=HUB.r||Math.abs(rot)>10000||!Number.isInteger(hero)||hero<0||hero>=30)return null;
 const px=Math.round(x*100)/100,pz=Math.round(z*100)/100;
 if(Math.hypot(px-HUB.x,pz-HUB.z)>=HUB.r)return null;
 return{x:px,z:pz,rot:Math.atan2(Math.sin(rot),Math.cos(rot)),hero};
}
function createCityService({verify,allowedOrigin=GAME_ORIGIN,config={}}){
 if(typeof verify!=='function')throw Error('Verifier required');
 if(allowedOrigin!==GAME_ORIGIN&&allowedOrigin!=='http://127.0.0.1:3000')throw Error('Disallowed origin');
 const capacity=allowedInt(config.capacity,2,96,64),totalCapacity=allowedInt(config.totalCapacity,2,192,96);
 const maxPending=allowedInt(config.maxPending,1,32,16),maxOpen=allowedInt(config.maxOpen,2,256,128);
 // Tests inject shortened intervals; production start never changes these intervals.
 const tickMs=allowedInt(config.tickMs,20,1000,200),joinMs=allowedInt(config.joinMs,100,15000,10000);
 const recheckMs=allowedInt(config.recheckMs,100,60000,30000),idleMs=allowedInt(config.idleMs,200,60000,15000);
 const rateWindow=allowedInt(config.rateWindow,100,60000,10000),ipJoins=allowedInt(config.ipJoins,1,100,32),globalJoins=allowedInt(config.globalJoins,1,256,64);
 const messageRate=allowedInt(config.messageRate,1,1000,120),maxBuffer=allowedInt(config.maxBuffer,1024,131072,32768),moveMs=allowedInt(config.moveMs,10,1000,95);
 const aliasKey=crypto.randomBytes(32),cities=new Map(),accounts=new Map(),connections=new Set(),ipRate=new Map(),upRate=new Map(),globalRate={n:0,until:0},upGlobal={n:0,until:0};
 let pending=0,closing=false;
 const status=()=>({version:1,protocol:PROTOCOL,authMode:'upstream-auth-me',partyMode:'none',capacity,totalCapacity,maxNear:MAX_NEAR,realms:[...REALMS]});
 const hash=(scope,name)=>crypto.createHmac('sha256',aliasKey).update(scope+'\0'+name).digest('hex');
 const nameTag=(realm,key)=>'นักผจญภัย '+hash(realm,key).slice(0,8).toUpperCase();
 const publicRow=p=>({id:p.id,name:p.name,x:p.x,z:p.z,rot:p.rot,hero:p.hero});
 const send=(ws,obj)=>{if(ws.readyState!==WebSocket.OPEN||ws.bufferedAmount>maxBuffer)return false;try{ws.send(JSON.stringify(obj));return true}catch{return false}};
 function remove(st){
  clearTimeout(st.timer);
  st.abort?.abort();st.abort=null;
  if(st.accountKey&&accounts.get(st.accountKey)===st){accounts.delete(st.accountKey);const city=cities.get(st.realm);if(city?.get(st.accountKey)===st){city.delete(st.accountKey);if(city.size===0)cities.delete(st.realm)}}
  st.accountKey=null;st.token=null;st.phase='closed';connections.delete(st);
 }
 function close(st,code,reason){
  if(st.phase==='closed')return;
  remove(st);try{st.ws.close(code,reason)}catch{st.ws.terminate()}
 }
 function reject(st,message){if(st.phase==='closed')return;send(st.ws,{type:'city_error',message});close(st,1008,'city policy')}
 function bump(obj,now,max,window=rateWindow){if(now>=obj.until){obj.until=now+window;obj.n=0}if(obj.n>=max)return false;obj.n++;return true}
 function joinAllowed(ip){
  const now=Date.now();let r=ipRate.get(ip);if(!r){if(ipRate.size>=4096)return false;ipRate.set(ip,r={n:0,until:0})}
  // No client-controlled forwarding headers. A shared NAT/proxy may share this generous limit.
  return bump(r,now,ipJoins)&&bump(globalRate,now,globalJoins)
 }
 async function checked(st,token){
  if(pending>=maxPending)return{status:'busy'};
  pending++;const ctrl=new AbortController();st.abort=ctrl;
  try {const r=await verify(token,ctrl.signal);return r&&typeof r==='object'?r:{status:'unavailable'}}
  catch{return{status:'unavailable'}}
  finally{pending--;if(st.abort===ctrl)st.abort=null}
 }
 async function join(st,msg){
  if(st.phase!=='waiting')return reject(st,'duplicate_join');
  if(!validToken(msg.token))return reject(st,'auth_required');
  if(!REALMS.has(msg.realm)||!position(msg))return reject(st,'invalid_city');
  if(!joinAllowed(st.ip))return reject(st,'rate_limited');
  if(accounts.size+pending>=totalCapacity||pending>=maxPending)return reject(st,'city_full');
  const coords=position(msg);st.phase='verifying';
  const r=await checked(st,msg.token);
  if(st.phase!=='verifying'||st.ws.readyState!==WebSocket.OPEN)return;
  if(r.status!=='ok'||typeof r.username!=='string')return reject(st,r.status==='invalid'?'auth_required':r.status==='busy'?'city_full':'auth_unavailable');
  const key=hash('account',r.username); // discard actual account name immediately; never put it on state or peers.
  if(accounts.has(key))return reject(st,'duplicate');
  const city=cities.get(msg.realm)||new Map();
  if(city.size>=capacity||accounts.size>=totalCapacity)return reject(st,'city_full');
  const now=Date.now();clearTimeout(st.timer);
  Object.assign(st,{phase:'active',accountKey:key,realm:msg.realm,...coords,token:msg.token,id:crypto.randomBytes(9).toString('hex'),name:nameTag(msg.realm,key),at:now,authDue:now+recheckMs*.70+Math.random()*recheckMs*.30,authExpires:now+recheckMs,checking:false,lastMove:0});
  cities.set(st.realm,city);city.set(key,st);accounts.set(key,st);
  if(!send(st.ws,{type:'city_welcome',id:st.id,realm:st.realm,name:st.name,capacity,maxNear:MAX_NEAR}))close(st,1008,'city unavailable');
 }
 async function revalidate(st){
  if(st.phase!=='active'||st.checking||pending>=maxPending)return;
  st.checking=true;const r=await checked(st,st.token);
  if(st.phase!=='active')return;
  st.checking=false;
  if(r.status!=='ok'||typeof r.username!=='string'||hash('account',r.username)!==st.accountKey)return reject(st,r.status==='invalid'?'auth_required':'auth_unavailable');
  const now=Date.now();st.authDue=now+recheckMs*.70+Math.random()*recheckMs*.30;st.authExpires=now+recheckMs;
 }
 function handle(ws,req){
  const st={ws,ip:req.socket.remoteAddress||'unknown',phase:'waiting',timer:null,abort:null,msgRate:{n:0,until:0},lastPong:Date.now()};connections.add(st);
  st.timer=setTimeout(()=>reject(st,'join_timeout'),joinMs);st.timer.unref();
  ws.on('pong',()=>{st.lastPong=Date.now()});
  ws.on('message',(raw,isBinary)=>{
   if(st.phase==='closed')return;
   if(!bump(st.msgRate,Date.now(),messageRate))return reject(st,'rate_limited');
   if(isBinary)return reject(st,'invalid_message');
   let msg;try{msg=JSON.parse(raw.toString())}catch{return reject(st,'invalid_message')}
   if(!msg||typeof msg!=='object'||Array.isArray(msg))return reject(st,'invalid_message');
   if(msg.type==='city_leave')return close(st,1000,'left city');
   if(st.phase==='waiting'){if(msg.type!=='city_join')return reject(st,'join_required');void join(st,msg);return}
   if(st.phase==='verifying'){if(msg.type==='city_join')return reject(st,'duplicate_join');return}
   if(msg.type==='city_join')return reject(st,'duplicate_join');
   if(msg.type!=='city_move')return reject(st,'invalid_message');
   const now=Date.now();if(now-st.lastMove<moveMs)return;st.lastMove=now;
   const coords=position(msg);if(!coords)return reject(st,'outside_city');
   Object.assign(st,coords,{at:now});
  });
  ws.on('error',()=>{remove(st);try{ws.terminate()}catch{}});ws.on('close',()=>remove(st));
 }
 const server=http.createServer((req,res)=>{
  const origin=req.headers.origin;
  res.setHeader('content-type','application/json');res.setHeader('cache-control','no-store');res.setHeader('x-content-type-options','nosniff');
  if(origin===allowedOrigin){res.setHeader('access-control-allow-origin',allowedOrigin);res.setHeader('vary','Origin')}
  if(origin&&origin!==allowedOrigin){res.writeHead(403);res.end('{}');return}
  if((req.method==='GET'||req.method==='HEAD')&&req.url==='/healthz'){res.writeHead(200);res.end(req.method==='HEAD'?undefined:JSON.stringify({ok:true,service:'Dungeon Lava city presence sidecar',cityPresence:status()}));return}
  res.writeHead(404);res.end('{}')
 });
 server.requestTimeout=10000;server.headersTimeout=10000;server.maxHeadersCount=32;
 const wss=new WebSocket.Server({noServer:true,maxPayload:2048,perMessageDeflate:false,clientTracking:true});
 server.on('upgrade',(req,socket,head)=>{
  const now=Date.now(),ip=req.socket.remoteAddress||'unknown';let limiter=upRate.get(ip);
  if(!limiter&&upRate.size<4096){limiter={n:0,until:0};upRate.set(ip,limiter)}
  if(!limiter||!bump(limiter,now,128)||!bump(upGlobal,now,256)){socket.end('HTTP/1.1 429 Too Many Requests\r\nConnection: close\r\n\r\n');return}
  if(closing||req.url!=='/city'||req.headers.origin!==allowedOrigin||wss.clients.size>=maxOpen){try{socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n')}catch{socket.destroy()}return}
  wss.handleUpgrade(req,socket,head,ws=>handle(ws,req))
 });
 const tick=setInterval(()=>{
  const now=Date.now();for(const [ip,r] of ipRate)if(now>=r.until+rateWindow)ipRate.delete(ip);for(const [ip,r] of upRate)if(now>=r.until+rateWindow)upRate.delete(ip);
  for(const st of [...connections]){
   if(st.phase!=='active')continue;
   if(st.ws.readyState!==WebSocket.OPEN||now-st.at>idleMs||st.ws.bufferedAmount>maxBuffer*2){close(st,1008,'city expired');continue}
   if(now>=st.authExpires+4000){reject(st,'auth_unavailable');continue}
   if(now>=st.authDue)void revalidate(st)
  }
  for(const [realm,city] of cities){
   const active=[...city.values()].filter(s=>s.phase==='active'&&s.ws.readyState===WebSocket.OPEN&&now<s.authExpires);
   for(const p of active){
    const nearby=active.filter(q=>q!==p).map(q=>[q,Math.hypot(q.x-p.x,q.z-p.z)]).filter(a=>a[1]<NEAR_RADIUS).sort((a,b)=>a[1]-b[1]).slice(0,MAX_NEAR).map(a=>publicRow(a[0]));
    send(p.ws,{type:'city_snapshot',realm,count:active.length,players:nearby})
   }
  }
 },tickMs);tick.unref();
 const ping=setInterval(()=>{const now=Date.now();for(const st of connections){if(now-st.lastPong>30000){remove(st);st.ws.terminate();continue}try{if(st.ws.readyState===WebSocket.OPEN)st.ws.ping()}catch{}}},10000);ping.unref();
 return{server,status,listen(port=0,host='127.0.0.1'){return new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,host,()=>{server.off('error',reject);resolve(server.address())})})},async close(){closing=true;clearInterval(tick);clearInterval(ping);for(const st of [...connections]){remove(st);st.ws.terminate()}await new Promise(resolve=>wss.close(resolve));server.closeAllConnections?.();await new Promise(resolve=>server.close(resolve))}};
}
module.exports={createCityService,GAME_ORIGIN,PROTOCOL,HUB};
