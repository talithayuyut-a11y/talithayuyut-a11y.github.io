// Dungeon Lava multiplayer relay. Deploy as a persistent Node.js WebSocket service.
const http=require('node:http');
const auth=require('./auth');
const store=require('./store');
const fs=require('node:fs');
const path=require('node:path');
const SAVE_DIR=process.env.SAVE_DIR||path.join(__dirname,'player-saves');
fs.mkdirSync(SAVE_DIR,{recursive:true});
const WebSocket=require('ws');
const PORT=Number(process.env.PORT||8080);
const rooms=new Map();
const MAX_PLAYERS=Number(process.env.MAX_PLAYERS||4);
const ALLOWED_ORIGIN=process.env.ALLOWED_ORIGIN||'https://talithayuyut-a11y.github.io';
// V46: a client that loses its network sends no close frame, so the socket stays
// half-open and its player keeps a room slot until TCP gives up — which is why a
// four-slot room could read "Room full" with nobody in it. Ping every interval
// and drop anything that stops answering.
const PING_MS=Number(process.env.PING_MS||25000);
const AUTH_WINDOW_MS=Number(process.env.AUTH_WINDOW_MS||600000);
const AUTH_MAX=Number(process.env.AUTH_MAX||40);
const startedAt=Date.now();
const id=()=>Math.random().toString(36).slice(2,10);
const saveFile=username=>path.join(SAVE_DIR,username+'.json');
const saveKey=username=>'save:'+username;

// ---------- simple per-IP limiter for the auth endpoints ----------
const hits=new Map();
function throttled(ip){
 const now=Date.now();
 let rec=hits.get(ip);
 if(!rec||rec.resetAt<=now){rec={n:0,resetAt:now+AUTH_WINDOW_MS};hits.set(ip,rec)}
 rec.n++;
 return rec.n>AUTH_MAX;
}
setInterval(()=>{const now=Date.now();for(const [ip,rec] of hits)if(rec.resetAt<=now)hits.delete(ip)},AUTH_WINDOW_MS).unref();
const clientIp=req=>String(req.headers['x-forwarded-for']||'').split(',')[0].trim()||req.socket.remoteAddress||'?';

// Saves for one player run one at a time: compare-then-write must not interleave.
const chains=new Map();
function inOrder(who,job){
 const next=(chains.get(who)||Promise.resolve()).then(job).catch(e=>console.error('[save] '+e.message)).finally(()=>{if(chains.get(who)===next)chains.delete(who)});
 chains.set(who,next);
}
const server=http.createServer((req,res)=>{
 const headers={'content-type':'application/json','access-control-allow-origin':ALLOWED_ORIGIN,'access-control-allow-methods':'GET,POST,PUT,OPTIONS','access-control-allow-headers':'content-type,authorization','cache-control':'no-store'};
 function reply(status,data){res.writeHead(status,headers);res.end(JSON.stringify(data))}
 if(req.method==='OPTIONS')return reply(204,{});
 if((req.method==='GET'||req.method==='HEAD')&&['/','/healthz'].includes(req.url.split('?')[0])){
  let players=0;for(const room of rooms.values())players+=room.size;
  const s=auth.stats();
  return reply(200,{ok:true,service:'Dungeon Lava multiplayer',ready:auth.isReady(),rooms:rooms.size,players,maxPlayers:MAX_PLAYERS,
   uptimeSeconds:Math.round((Date.now()-startedAt)/1000),durableStorage:s.durable,sessionsSurviveRestart:!s.ephemeralSecret});
 }
 if(!auth.isReady())return reply(503,{error:'เซิร์ฟเวอร์กำลังเริ่มทำงาน กรุณาลองใหม่'});
 if(req.method==='POST'&&['/auth/register','/auth/login','/auth/code','/auth/reset'].includes(req.url)){
  if(throttled(clientIp(req)))return reply(429,{error:'ลองใหม่อีกครั้งในอีกสักครู่'});
  let data='';req.on('data',chunk=>{data+=chunk;if(data.length>4096)req.destroy()});
  req.on('end',async()=>{try{const body=JSON.parse(data);const result=await(req.url==='/auth/code'?auth.recoverCode(body.username,body.password):req.url==='/auth/reset'?auth.reset(body.username,body.code,body.password):req.url.endsWith('register')?auth.register(body.username,body.password):auth.login(body.username,body.password));reply(200,result)}catch(e){reply(e.status||400,{error:e.message})}});return;
 }
 if(req.url==='/account/save'&&['GET','PUT'].includes(req.method)){
  const username=auth.verify((req.headers.authorization||'').replace(/^Bearer /,''));
  if(!username)return reply(401,{error:'Unauthorized'});
  const file=saveFile(username),key=saveKey(username);
  if(req.method==='GET'){
   return store.read(key,file)
    .then(raw=>reply(200,{save:raw===null?null:JSON.parse(raw)}))
    .catch(()=>reply(500,{error:'Save unavailable'}));
  }
  let body='';req.on('data',c=>{body+=c;if(body.length>1000000)req.destroy()});
  req.on('end',()=>inOrder(username,async()=>{
   let data;
   try{data=JSON.parse(body);if(!data||typeof data!=='object'||Array.isArray(data))throw Error('Invalid save')}catch(e){return reply(400,{error:e.message})}
   try{
    // A stale tab must not replace newer progress. A stored timestamp from a
    // device whose clock runs ahead is ignored, or it would block every save.
    const current=JSON.parse(await store.read(key,file)||'null');
    const incoming=Number(data.last)||0,held=Number(current&&current.last)||0;
    if(held>incoming+1000&&held<=Date.now()+60000)return reply(200,{ok:true,kept:'server',last:held});
    await store.write(key,file,JSON.stringify(data));
    reply(200,{ok:true});
   }catch(e){console.error('[save] '+e.message);reply(503,{error:'Save unavailable'})}
  }));return;
 }
 if(req.method==='GET'&&req.url==='/auth/me'){const username=auth.verify((req.headers.authorization||'').replace(/^Bearer /,''));return username?reply(200,{username}):reply(401,{error:'Unauthorized'})}
 reply(404,{error:'Not found'});
});
const wss=new WebSocket.Server({server,maxPayload:2048,perMessageDeflate:false,
 verifyClient:({origin})=>!origin||origin===ALLOWED_ORIGIN||/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)});
function send(ws,obj){if(ws.readyState===WebSocket.OPEN)ws.send(JSON.stringify(obj))}
function broadcast(room,obj,except){for(const p of room.values())if(p.ws!==except)send(p.ws,obj)}
wss.on('connection',ws=>{
 let room=null,player=null,lastMove=0,lastChat=0;
 ws.isAlive=true;
 ws.on('pong',()=>{ws.isAlive=true});
 ws.on('message',raw=>{
  let msg;try{msg=JSON.parse(raw.toString())}catch{return}
  if(!msg||typeof msg!=='object')return;
  if(msg.type==='join'){
   if(room)return;
   if(!auth.isReady())return ws.close(1013,'starting');
   const username=auth.verify(msg.token);
   if(!username){send(ws,{type:'error',message:'กรุณาเข้าสู่ระบบก่อน'});return}
   const code=String(msg.room||'PUBLIC').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,12)||'PUBLIC';
   const name=username;
   room=rooms.get(code);if(!room){room=new Map();rooms.set(code,room)}
   // V46: the same account reconnecting after a dropped signal used to occupy a
   // second slot and appear twice. Retire the stale session first.
   for(const [pid,existing] of [...room]){
    if(existing.name===name){
     room.delete(pid);broadcast(room,{type:'left',id:pid});
     // Tell the client why first: it stops retrying on an error message. A bare
     // close would make two devices on one account evict each other forever.
     send(existing.ws,{type:'error',message:'บัญชีนี้เข้าห้องจากอีกเครื่องแล้ว'});
     try{existing.ws.close(4001,'replaced')}catch{}
    }
   }
   if(room.size>=MAX_PLAYERS){send(ws,{type:'error',message:'Room full'});if(!room.size)rooms.delete(code);room=null;return}
   player={id:id(),name,x:0,z:0,rot:0,ws,code};room.set(player.id,player);
   send(ws,{type:'welcome',id:player.id,room:code,players:[...room.values()].filter(p=>p!==player).map(({id,name,x,z,rot})=>({id,name,x,z,rot}))});
   broadcast(room,{type:'joined',player:{id:player.id,name,x:0,z:0,rot:0}},ws);
  }else if(msg.type==='ping'){
   send(ws,{type:'pong',at:Date.now()});
  }else if(msg.type==='chat'&&player){
   if(Date.now()-lastChat<900)return;lastChat=Date.now();
   const message=String(msg.message||'').replace(/[<>\x00-\x1f\x7f]/g,'').trim().slice(0,180);
   if(!message)return;
   broadcast(room,{type:'chat',id:player.id,name:player.name,message,at:Date.now()});
  }else if(msg.type==='move'&&player){
   if(Date.now()-lastMove<70)return;lastMove=Date.now();
   const x=Number(msg.x),z=Number(msg.z),rot=Number(msg.rot);
   if(![x,z,rot].every(Number.isFinite)||Math.abs(x)>10000||Math.abs(z)>10000)return;
   player.x=x;player.z=z;player.rot=rot;
   broadcast(room,{type:'move',id:player.id,x,z,rot},ws);
  }
 });
 ws.on('close',()=>{if(!room||!player)return;if(room.get(player.id)!==player)return;room.delete(player.id);broadcast(room,{type:'left',id:player.id});if(!room.size)rooms.delete(player.code)});
});
const heartbeat=setInterval(()=>{
 for(const ws of wss.clients){
  if(ws.isAlive===false){ws.terminate();continue}
  ws.isAlive=false;
  try{ws.ping()}catch{ws.terminate()}
 }
},PING_MS);
heartbeat.unref();
wss.on('close',()=>clearInterval(heartbeat));

if(!store.remote)console.error('[store] no durable backend: accounts and cloud saves are lost whenever the disk is replaced.');
(async function load(wait){
 try{console.log('[auth] accounts loaded: '+await auth.hydrate())}
 catch(e){console.error('[auth] cannot load accounts, retrying: '+e.message);setTimeout(load,wait,Math.min(wait*2,30000))}
})(1000);
server.listen(PORT,'0.0.0.0',()=>console.log('Dungeon Lava multiplayer listening on '+PORT));
module.exports={server,wss};
