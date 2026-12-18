const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const file=process.env.ACCOUNTS_FILE||path.join(__dirname,'accounts.json');
const secret=process.env.AUTH_SECRET||crypto.randomBytes(32).toString('hex');
let users={};
try{users=JSON.parse(fs.readFileSync(file,'utf8'))}catch(e){if(e.code!=='ENOENT')throw e}
const hash=(password,salt)=>crypto.scryptSync(password,salt,64).toString('hex');
function save(){const tmp=file+'.tmp';fs.writeFileSync(tmp,JSON.stringify(users),{mode:0o600});fs.renameSync(tmp,file)}
function token(username){const payload=Buffer.from(JSON.stringify({u:username,exp:Date.now()+7*86400000})).toString('base64url');const sig=crypto.createHmac('sha256',secret).update(payload).digest('base64url');return payload+'.'+sig}
function verify(t){try{const [p,s]=String(t||'').split('.');const expected=crypto.createHmac('sha256',secret).update(p).digest('base64url');if(!s||s.length!==expected.length||!crypto.timingSafeEqual(Buffer.from(s),Buffer.from(expected)))return null;const v=JSON.parse(Buffer.from(p,'base64url').toString());return v.exp>Date.now()&&users[v.u]?v.u:null}catch{return null}}
function register(username,password){if(typeof username!=='string'||!/^[\p{L}\p{M}\p{N}_ .\-]{3,30}$/u.test(username.normalize('NFC'))||typeof password!=='string'||password.length<8||password.length>128)throw Error('ชื่อผู้ใช้ 3–30 ตัว รองรับภาษาไทยและภาษาอื่น รหัสผ่านอย่างน้อย 8 ตัว');const key=username.normalize('NFC').toLowerCase();if(users[key])throw Error('ชื่อผู้ใช้นี้ถูกใช้แล้ว');const salt=crypto.randomBytes(16).toString('hex');users[key]={salt,hash:hash(password,salt)};save();return{username:key,token:token(key)}}
function login(username,password){const key=String(username||'').normalize('NFC').toLowerCase(),u=users[key];if(!u||typeof password!=='string')throw Error('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง');const candidate=hash(password,u.salt);if(!crypto.timingSafeEqual(Buffer.from(candidate,'hex'),Buffer.from(u.hash,'hex')))throw Error('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง');return{username:key,token:token(key)}}
module.exports={register,login,verify};
