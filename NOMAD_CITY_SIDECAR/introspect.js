// The production call target is deliberately fixed, not controlled by request data or environment.
'use strict';
const AUTH_URL='https://dungeon-lava-online.onrender.com/auth/me';
const TOKEN=/^[A-Za-z0-9_-]{1,768}\.[A-Za-z0-9_-]{1,128}$/;
const ACCOUNT=/^[\p{L}\p{M}\p{N}_\-]{3,90}$/u;
const validToken=t=>typeof t==='string'&&t.length<=900&&TOKEN.test(t);
function createVerifier({url=AUTH_URL,timeoutMs=4000,testLoopback=false}={}){
 const target=new URL(url);
 if(target.href!==AUTH_URL&&!(testLoopback&&target.protocol==='http:'&&target.hostname==='127.0.0.1'&&!!target.port&&target.pathname==='/auth/me'&&!target.search&&!target.hash&&!target.username&&!target.password))throw Error('Disallowed introspection target');
 const limit=Math.max(50,Math.min(10000,Number(timeoutMs)||4000));
 return async function verify(token,signal){
  if(!validToken(token))return{status:'invalid'};
  const ctrl=new AbortController(),abort=()=>ctrl.abort(),timer=setTimeout(abort,limit);
  signal?.addEventListener('abort',abort,{once:true});
  if(signal?.aborted)ctrl.abort();
  try{
   // No redirects (even same-origin). No logging, no save read, no write, no username from client.
   const response=await fetch(target,{method:'GET',headers:{authorization:'Bearer '+token,accept:'application/json','cache-control':'no-store'},cache:'no-store',redirect:'error',signal:ctrl.signal});
   if(response.status===401||response.status===403){response.body?.cancel().catch(()=>{});return{status:'invalid'}}
   if(response.status!==200||!response.body){response.body?.cancel().catch(()=>{});return{status:'unavailable'}}
   const reader=response.body.getReader(),chunks=[];let size=0;
   for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>2048){reader.cancel().catch(()=>{});return{status:'unavailable'}}chunks.push(value)}
   let data;try{data=JSON.parse(Buffer.concat(chunks).toString('utf8'))}catch{return{status:'unavailable'}}
   if(!data||Object.getPrototypeOf(data)!==Object.prototype||typeof data.username!=='string'||data.username.length>120||!ACCOUNT.test(data.username))return{status:'unavailable'};
   return{status:'ok',username:data.username};
  }catch{return{status:'unavailable'}}
  finally{clearTimeout(timer);signal?.removeEventListener('abort',abort)}
 };
}
module.exports={AUTH_URL,createVerifier,validToken};
