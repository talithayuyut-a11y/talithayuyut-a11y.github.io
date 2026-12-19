// Dungeon Lava multiplayer relay. Deploy as a persistent Node.js WebSocket service.
const http=require('node:http');
const auth=require('./auth');
const fs=require('node:fs');
const path=require('node:path');
const SAVE_DIR=process.env.SAVE_DIR||path.join(__dirname,'player-saves');
fs.mkdirSync(SAVE_DIR,{recursive:true});
const WebSocket=require('ws');
const PORT=Number(process.env.PORT||8080);
const rooms=new Map();
const MAX_PLAYERS=Number(process.env.MAX_PLAYERS||4);
const id=()=>Math.random().toString(36).slice(2,10);
const server=http.createServer((req,res)=>{
 const headers={'content-type':'application/json','access-control-allow-origin':process.env.ALLOWED_ORIGIN||'https://talithayuyut-a11y.github.io','access-control-allow-methods':'GET,POST,PUT,OPTIONS','access-control-allow-headers':'content-type,authorization','cache-control':'no-store'};
 function reply(status,data){res.writeHead(status,headers);res.end(JSON.stringify(data))}
 if(req.method==='OPTIONS')return reply(204,{});
 if((req.method==='GET'||req.method==='HEAD')&&['/','/healthz'].includes(req.url.split('?')[0])){
  return reply(200,{ok:true,service:'Dungeon Lava multiplayer',rooms:rooms.size});
 }
 if(req.method==='POST'&&['/auth/register','/auth/login','/auth/code','/auth/reset'].includes(req.url)){
  let data='';req.on('data',chunk=>{data+=chunk;if(data.length>4096)req.destroy()});
  req.on('end',()=>{try{const body=JSON.parse(data);const result=req.url==='/auth/code'?auth.recoverCode(body.username,body.password):req.url==='/auth/reset'?auth.reset(body.username,body.code,body.password):req.url.endsWith('register')?auth.register(body.username,body.password):auth.login(body.username,body.password);reply(200,result)}catch(e){reply(400,{error:e.message})}});return;
 }
 if(req.url==='/account/save'&&['GET','PUT'].includes(req.method)){
  const username=auth.verify((req.headers.authorization||'').replace(/^Bearer /,''));
  if(!username)return reply(401,{error:'Unauthorized'});
  const file=path.join(SAVE_DIR,username+'.json');
  if(req.method==='GET'){
   try{return reply(200,{save:JSON.parse(fs.readFileSync(file,'utf8'))})}catch(e){return e.code==='ENOENT'?reply(200,{save:null}):reply(500,{error:'Save unavailable'})}
  }
  let body='';req.on('data',c=>{body+=c;if(body.length>1000000)req.destroy()});
  req.on('end',()=>{try{
   if(body.length>1000000)throw Error('Save too large');
   const data=JSON.parse(body);
   if(!data||typeof data!=='object'||Array.isArray(data))throw Error('Invalid save');
   const tmp=file+'.tmp';fs.writeFileSync(tmp,JSON.stringify(data),{mode:0o600});fs.renameSync(tmp,file);
   reply(200,{ok:true});
  }catch(e){reply(400,{error:e.message})}});return;
 }
 if(req.method==='GET'&&req.url==='/auth/me'){const username=auth.verify((req.headers.authorization||'').replace(/^Bearer /,''));return username?reply(200,{username}):reply(401,{error:'Unauthorized'})}
 reply(404,{error:'Not found'});
});
const wss=new WebSocket.Server({server,maxPayload:2048,perMessageDeflate:false});
function send(ws,obj){if(ws.readyState===WebSocket.OPEN)ws.send(JSON.stringify(obj))}
function broadcast(room,obj,except){for(const p of room.values())if(p.ws!==except)send(p.ws,obj)}
wss.on('connection',ws=>{
 let room=null,player=null,lastMove=0,lastChat=0;
 ws.on('message',raw=>{
  let msg;try{msg=JSON.parse(raw.toString())}catch{return}
  if(!msg||typeof msg!=='object')return;
  if(msg.type==='join'){
   if(room)return;
   const username=auth.verify(msg.token);
   if(!username){send(ws,{type:'error',message:'กรุณาเข้าสู่ระบบก่อน'});return}
   const code=String(msg.room||'PUBLIC').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,12)||'PUBLIC';
   const name=username;
   room=rooms.get(code);if(!room){room=new Map();rooms.set(code,room)}
   if(room.size>=MAX_PLAYERS){send(ws,{type:'error',message:'Room full'});if(!room.size)rooms.delete(code);room=null;return}
   player={id:id(),name,x:0,z:0,rot:0,ws,code};room.set(player.id,player);
   send(ws,{type:'welcome',id:player.id,room:code,players:[...room.values()].filter(p=>p!==player).map(({id,name,x,z,rot})=>({id,name,x,z,rot}))});
   broadcast(room,{type:'joined',player:{id:player.id,name,x:0,z:0,rot:0}},ws);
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
 ws.on('close',()=>{if(!room||!player)return;room.delete(player.id);broadcast(room,{type:'left',id:player.id});if(!room.size)rooms.delete(player.code)});
});
server.listen(PORT,'0.0.0.0',()=>console.log('Dungeon Lava multiplayer listening on '+PORT));

