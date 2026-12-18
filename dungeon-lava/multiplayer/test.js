const {spawn}=require('node:child_process');
const {mkdtempSync,rmSync}=require('node:fs');
const {tmpdir}=require('node:os');
const path=require('node:path');
const WebSocket=require('ws');
const assert=require('node:assert/strict');
const port=18080+Math.floor(Math.random()*1000);
const dir=mkdtempSync(path.join(tmpdir(),'dungeon-lava-test-'));
const server=spawn(process.execPath,['server.js'],{env:{...process.env,PORT:String(port),ACCOUNTS_FILE:path.join(dir,'accounts.json'),SAVE_DIR:path.join(dir,'saves'),AUTH_SECRET:'test-secret-do-not-use-in-production'},stdio:'pipe'});
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const pending=[];
function client(){return new Promise((resolve,reject)=>{const ws=new WebSocket('ws://127.0.0.1:'+port);ws.once('open',()=>{pending.push(ws);resolve(ws)});ws.once('error',reject)})}
function wait(ws,type){return new Promise((resolve,reject)=>{const timeout=setTimeout(()=>{ws.off('message',handler);reject(Error('Timed out waiting for '+type))},4000);function handler(raw){const m=JSON.parse(raw);if(m.type===type){clearTimeout(timeout);ws.off('message',handler);resolve(m)}}ws.on('message',handler)})}
async function register(username){const response=await fetch('http://127.0.0.1:'+port+'/auth/register',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({username,password:'test-pass-12345'})});const data=await response.json();assert.equal(response.status,200,JSON.stringify(data));return data.token}
(async()=>{
 await delay(500);
 const tokenA=await register('อัศวิน'),tokenB=await register('Mage');
 const unauthorized=await client();const rejected=wait(unauthorized,'error');unauthorized.send(JSON.stringify({type:'join',room:'TEST'}));await rejected;unauthorized.close();
 const a=await client(),b=await client();
 const aw=wait(a,'welcome');a.send(JSON.stringify({type:'join',room:'TEST',token:tokenA}));assert.equal((await aw).room,'TEST');
 const joined=wait(a,'joined'),bw=wait(b,'welcome');b.send(JSON.stringify({type:'join',room:'TEST',token:tokenB}));
 const welcome=await bw;assert.equal(welcome.players.length,1);assert.equal((await joined).player.name,'mage');
 const moved=wait(a,'move');b.send(JSON.stringify({type:'move',x:7,z:9,rot:1}));assert.equal((await moved).x,7);
 const chat=wait(a,'chat');b.send(JSON.stringify({type:'chat',message:'สวัสดี'}));assert.equal((await chat).message,'สวัสดี');
 const saved=await fetch('http://127.0.0.1:'+port+'/account/save',{method:'PUT',headers:{authorization:'Bearer '+tokenA,'content-type':'application/json'},body:JSON.stringify({level:3})});assert.equal(saved.status,200);
 const loaded=await fetch('http://127.0.0.1:'+port+'/account/save',{headers:{authorization:'Bearer '+tokenA}});assert.deepEqual((await loaded.json()).save,{level:3});
 const endpoint='http://127.0.0.1:'+port;
 const opts=await fetch(endpoint+'/account/save',{method:'OPTIONS'});
 assert.match(opts.headers.get('access-control-allow-methods'),/PUT/);
 const post=(path,body)=>fetch(endpoint+'/auth/'+path,{method:'POST',body:JSON.stringify(body)});
 const {code}=await (await post('code',{username:'Mage',password:'test-pass-12345'})).json();
 const input={username:'Mage',code,password:'test-new-password'};
 assert.equal((await post('reset',input)).status,200);
 assert.equal((await post('reset',input)).status,400);
 assert.equal((await post('login',input)).status,200);
 assert.equal((await fetch(endpoint+'/auth/me',{headers:{authorization:'Bearer '+tokenB}})).status,401);
 const left=wait(a,'left');b.close();await left;
 console.log('PASS: Unicode registration, token auth, join, movement, Thai chat, save/load, disconnect');
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{for(const ws of pending)ws.terminate();server.kill();rmSync(dir,{recursive:true,force:true})});

