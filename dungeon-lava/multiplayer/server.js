// Dungeon Lava multiplayer relay. Deploy as a persistent Node.js WebSocket service.
const http=require('node:http');
const WebSocket=require('ws');
const PORT=Number(process.env.PORT||8080);
const rooms=new Map();
const MAX_PLAYERS=Number(process.env.MAX_PLAYERS||4);
const id=()=>Math.random().toString(36).slice(2,10);
const server=http.createServer((req,res)=>{res.writeHead(200,{'content-type':'application/json','access-control-allow-origin':'*'});res.end(JSON.stringify({ok:true,service:'Dungeon Lava multiplayer',rooms:rooms.size}))});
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
   const code=String(msg.room||'PUBLIC').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,12)||'PUBLIC';
   const name=String(msg.name||'Adventurer').replace(/[<>]/g,'').slice(0,20);
   room=rooms.get(code);if(!room){room=new Map();rooms.set(code,room)}
   if(room.size>=MAX_PLAYERS){send(ws,{type:'error',message:'Room full'});room=null;return}
   player={id:id(),name,x:0,z:0,rot:0,ws,code};room.set(player.id,player);
   send(ws,{type:'welcome',id:player.id,room:code,players:[...room.values()].filter(p=>p!==player).map(({id,name,x,z,rot})=>({id,name,x,z,rot}))});
   broadcast(room,{type:'joined',player:{id:player.id,name,x:0,z:0,rot:0}},ws);
  }else if(msg.type==='chat'&&player){
   if(Date.now()-lastChat<900)return;lastChat=Date.now();
   const message=String(msg.message||'').replace(/[<>\\x00-\\x1f]/g,'').trim().slice(0,180);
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
