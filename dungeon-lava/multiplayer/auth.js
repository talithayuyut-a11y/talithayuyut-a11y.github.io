const path=require('node:path');
const crypto=require('node:crypto');
const store=require('./store');
const file=process.env.ACCOUNTS_FILE||path.join(__dirname,'accounts.json');
const ACCOUNTS_KEY=process.env.ACCOUNTS_KEY||'accounts';
const MAX_ACCOUNTS=Number(process.env.MAX_ACCOUNTS||5000);
const TOKEN_DAYS=Number(process.env.TOKEN_DAYS||30);
// V46: a secret generated at boot invalidated every session on every restart,
// and Render's free plan restarts whenever the service idles. AUTH_SECRET must
// come from the environment (render.yaml generates and keeps one); the random
// fallback stays only so a local test run still works, and it reports itself.
const ephemeralSecret=!process.env.AUTH_SECRET;
const secret=process.env.AUTH_SECRET||crypto.randomBytes(32).toString('hex');
if(ephemeralSecret)console.error('[auth] AUTH_SECRET is not set: every restart will sign players out. Set AUTH_SECRET in the service environment.');
let users=Object.create(null);
let ready=!store.remote;
const hash=(password,salt)=>crypto.scryptSync(password,salt,64).toString('hex');
if(!store.remote){const raw=store.readFile(file);if(raw)users=Object.assign(users,JSON.parse(raw))}
const BUSY='ระบบบัญชีขัดข้องชั่วคราว กรุณาลองใหม่';
const unavailable=()=>Object.assign(Error(BUSY),{status:503});
// Persist one account before it is reported as successful. If the store refuses
// it, memory is left as it was, so nobody is told an account exists when it
// would vanish on the next restart.
async function persist(key,record,isNew){
 if(!store.remote){const next=Object.assign(Object.create(null),users,{[key]:record});store.writeFile(file,JSON.stringify(next));users[key]=record;return}
 let created=true;
 try{if(isNew)created=await store.hashSetNew(ACCOUNTS_KEY,key,JSON.stringify(record));else await store.hashSet(ACCOUNTS_KEY,key,JSON.stringify(record))}
 catch(e){console.error('[auth] write failed: '+e.message);throw unavailable()}
 if(!created)throw Error('ชื่อผู้ใช้นี้ถูกใช้แล้ว');
 users[key]=record;
}
// Loads every account. Throws on an outage; the server retries and answers 503
// until it succeeds instead of running with an empty account list.
async function hydrate(){
 if(store.remote){
  const next=Object.create(null);
  for(const [name,raw] of Object.entries(await store.hashAll(ACCOUNTS_KEY))){const r=typeof raw==='string'?JSON.parse(raw):raw;if(r&&typeof r.salt==='string'&&typeof r.hash==='string')next[name]=r}
  users=next;
 }
 ready=true;return Object.keys(users).length;
}
function token(username){const payload=Buffer.from(JSON.stringify({u:username,v:users[username].version||0,exp:Date.now()+TOKEN_DAYS*86400000})).toString('base64url');const sig=crypto.createHmac('sha256',secret).update(payload).digest('base64url');return payload+'.'+sig}
function verify(t){try{const [p,s]=String(t||'').split('.');const expected=crypto.createHmac('sha256',secret).update(p).digest('base64url');if(!s||s.length!==expected.length||!crypto.timingSafeEqual(Buffer.from(s),Buffer.from(expected)))return null;const v=JSON.parse(Buffer.from(p,'base64url').toString());return v.exp>Date.now()&&Object.hasOwn(users,v.u)&&(v.v||0)===(users[v.u].version||0)?v.u:null}catch{return null}}
async function register(username,password){if(typeof username!=='string'||!/^[\p{L}\p{M}\p{N}_\-]{3,30}$/u.test(username.normalize('NFC'))||typeof password!=='string'||password.length<8||password.length>128)throw Error('ชื่อผู้ใช้ 3–30 ตัว รองรับภาษาไทยและภาษาอื่น รหัสผ่านอย่างน้อย 8 ตัว');const key=username.normalize('NFC').toLowerCase();if(Object.hasOwn(users,key))throw Error('ชื่อผู้ใช้นี้ถูกใช้แล้ว');if(Object.keys(users).length>=MAX_ACCOUNTS)throw Error('เซิร์ฟเวอร์รับสมัครเต็มแล้ว กรุณาแจ้งผู้ดูแล');const salt=crypto.randomBytes(16).toString('hex');await persist(key,{salt,hash:hash(password,salt)},true);return{username:key,token:token(key)}}
function login(username,password){const key=String(username||'').normalize('NFC').toLowerCase(),u=users[key];if(!Object.hasOwn(users,key)||!u||typeof password!=='string')throw Error('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง');const candidate=hash(password,u.salt);if(!crypto.timingSafeEqual(Buffer.from(candidate,'hex'),Buffer.from(u.hash,'hex')))throw Error('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง');return{username:key,token:token(key)}}
// Recovery codes are single-use and issued only after password verification.
async function recoverCode(username,password){
 const key=login(username,password).username;
 const code=crypto.randomBytes(18).toString('hex');
 await persist(key,{...users[key],recovery:crypto.createHash('sha256').update(code).digest('hex')});
 return {code}
}
async function reset(username,code,password){
 const key=String(username||'').normalize('NFC').toLowerCase(),u=users[key];
 if(typeof password!=='string'||password.length<8||password.length>128)throw Error('รหัสผ่าน 8–128 ตัว');
 const digest=crypto.createHash('sha256').update(String(code)).digest('hex');
 if(!Object.hasOwn(users,key)||!u.recovery||!crypto.timingSafeEqual(Buffer.from(u.recovery),Buffer.from(digest)))throw Error('รหัสกู้คืนไม่ถูกต้อง');
 const salt=crypto.randomBytes(16).toString('hex');
 await persist(key,{salt,hash:hash(password,salt),version:(u.version||0)+1});return {ok:true}
}
const stats=()=>({accounts:Object.keys(users).length,ephemeralSecret,durable:store.remote});
const isReady=()=>ready;
module.exports={isReady,register,login,verify,recoverCode,reset,hydrate,stats};
