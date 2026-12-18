const {spawn}=require('node:child_process');
const WebSocket=require('ws');
const assert=require('node:assert/strict');
const port=18080+Math.floor(Math.random()*1000);
const server=spawn(process.execPath,['server.js'],{env:{...process.env,PORT:String(port)},stdio:'pipe'});
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const pending=[];
function client(){return new Promise((resolve,reject)=>{const ws=new WebSocket('ws://127.0.0.1:'+port);ws.once('open',()=>{pending.push(ws);resolve(ws)});ws.once('error',reject)})}
function wait(ws,type){return new Promise((resolve,reject)=>{const timeout=setTimeout(()=>{ws.off('message',handler);reject(Error('Timed out waiting for '+type))},4000);function handler(raw){const m=JSON.parse(raw);if(m.type===type){clearTimeout(timeout);ws.off('message',handler);resolve(m)}}ws.on('message',handler)})}
(async()=>{
 await delay(400);
 const a=await client(),b=await client();
 const aw=wait(a,'welcome');a.send(JSON.stringify({type:'join',room:'TEST',name:'Knight'}));assert.equal((await aw).room,'TEST');
 const joined=wait(a,'joined'),bw=wait(b,'welcome');b.send(JSON.stringify({type:'join',room:'TEST',name:'Mage'}));
 const welcome=await bw;assert.equal(welcome.players.length,1);assert.equal((await joined).player.name,'Mage');
 const moved=wait(a,'move');b.send(JSON.stringify({type:'move',x:7,z:9,rot:1}));assert.equal((await moved).x,7);
 const left=wait(a,'left');b.close();await left;
 console.log('PASS: join, room presence, movement, disconnect');
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{for(const ws of pending)ws.terminate();server.kill()});
