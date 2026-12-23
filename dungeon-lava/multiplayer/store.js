// Dungeon Lava durable storage adapter.
//
// Render's free plan has no persistent disk, so files written beside server.js
// disappear on a restart or deploy. With UPSTASH_REDIS_REST_URL and
// UPSTASH_REDIS_REST_TOKEN set, the remote store is the source of truth.
// Without them this behaves like V45: local disk only, and NOT durable.
//
// Rule: a remote failure is an error, never "no data". Treating an outage as an
// empty store would let the next write replace every existing account.
const fs=require('node:fs');
const REST_URL=(process.env.UPSTASH_REDIS_REST_URL||'').replace(/\/+$/,'');
const REST_TOKEN=process.env.UPSTASH_REDIS_REST_TOKEN||'';
const PREFIX=process.env.STORE_PREFIX||'dungeonlava:';
const TIMEOUT=Number(process.env.STORE_TIMEOUT_MS||8000);
const remote=Boolean(REST_URL&&REST_TOKEN);

async function command(...args){
 const res=await fetch(REST_URL,{method:'POST',headers:{authorization:'Bearer '+REST_TOKEN,'content-type':'application/json'},
  body:JSON.stringify(args),signal:AbortSignal.timeout(TIMEOUT)});
 if(!res.ok)throw Error('store '+res.status);
 const data=await res.json();
 if(!data||data.error||!Object.hasOwn(data,'result'))throw Error('store: '+(data&&data.error||'bad reply'));
 return data.result;
}
function writeFile(file,value){const tmp=file+'.tmp';fs.writeFileSync(tmp,value,{mode:0o600});fs.renameSync(tmp,file)}
function readFile(file){try{return fs.readFileSync(file,'utf8')}catch(e){if(e.code!=='ENOENT')throw e;return null}}

// Single values (one save per player). Throws when the remote is unreachable.
async function read(key,file){return remote?command('GET',PREFIX+key):readFile(file)}
async function write(key,file,value){if(remote)await command('SET',PREFIX+key,value);else writeFile(file,value)}

// Accounts live in one hash, written one field at a time, so two overlapping
// instances during a deploy cannot overwrite each other's accounts.
async function hashAll(key){
 const flat=await command('HGETALL',PREFIX+key),out={};
 if(Array.isArray(flat))for(let i=0;i+1<flat.length;i+=2)out[flat[i]]=flat[i+1];
 else if(flat&&typeof flat==='object')Object.assign(out,flat);
 return out;
}
const hashSet=(key,field,value)=>command('HSET',PREFIX+key,field,value);
const hashSetNew=async(key,field,value)=>Number(await command('HSETNX',PREFIX+key,field,value))===1;
module.exports={remote,read,write,readFile,writeFile,hashAll,hashSet,hashSetNew};
