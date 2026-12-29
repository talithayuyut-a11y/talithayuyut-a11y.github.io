// ติดตั้งเป็นแอปและแชร์เกม: ปุ่มบนหน้าเปิดเกมและในเมนูตั้งค่า
const $=i=>document.getElementById(i),UA=navigator.userAgent,el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const URL_='https://talithayuyut-a11y.github.io/ashen-world/';
const ipad=/Macintosh/.test(UA)&&navigator.maxTouchPoints>1,ios=/iPhone|iPad|iPod/.test(UA)||ipad,android=/Android/.test(UA),edge=/Edg\//.test(UA),chrome=/Chrome\//.test(UA)&&!/OPR|SamsungBrowser/.test(UA),fox=/Firefox\//.test(UA),mac=/Macintosh/.test(UA)&&!ipad,inapp=/Line\/|FBAN|FBAV|Instagram|MicroMessenger|TikTok|musical_ly/i.test(UA);
const app=navigator.standalone===true||['standalone','fullscreen','minimal-ui','window-controls-overlay'].some(m=>matchMedia(`(display-mode:${m})`).matches);
let ask=null;const IB=[];
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e});
addEventListener('appinstalled',()=>{ask=null;IB.forEach(b=>b.hidden=true);sheet('ติดตั้งแล้ว',[ios||android?'เปิดเกมจากไอคอน Ashen World บนหน้าจอโฮมได้เลย':'เปิดเกมจากไอคอน Ashen World บนเดสก์ท็อปหรือเมนู Start ได้เลย'])});

const css=el('style');css.textContent=`
#apb{position:absolute;right:calc(14px + var(--sr,0px));top:calc(12px + var(--sa,0px));display:flex;gap:8px;z-index:3}
#apb button,.aps button{font:600 14.5px/1.4 var(--san);min-height:44px;padding:8px 16px;border-radius:22px;color:#ffe0a8;background:#0b0e11c8;box-shadow:inset 0 0 0 1px #d9b57a88}
#apb button:hover{background:#2a1a10e0}
@media(orientation:portrait){#apb{left:0;right:0;justify-content:center;top:auto;bottom:calc(12px + var(--sb,0px))}#title:has(#apb){padding-bottom:calc(74px + var(--sb,0px))}}
.aps{position:fixed;inset:0;z-index:60;display:grid;place-items:center;padding:18px;background:#000000a8;overflow:auto;touch-action:pan-y}
.aps>div{width:min(430px,100%);padding:22px 22px 18px;background:linear-gradient(#1c1310f5,#0d0a0afa);box-shadow:inset 0 0 0 1px #d9b57a66,0 18px 60px #000c;border-radius:16px;color:var(--cr);text-align:left}
.aps h2{font:600 23px/1.4 var(--ser);color:#ffe0a8;margin:0 0 8px;text-align:center}.aps ol{margin:0;padding-left:1.5em;font-size:16px;line-height:1.7}.aps li{margin:5px 0}.aps p{font-size:14.5px;line-height:1.6;color:#d6ccbf;margin:10px 0 0}
.aps .r{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:16px}.aps .r button:last-child{background:linear-gradient(#f0d9ab,#c8995a);color:#1c1208;box-shadow:none;min-width:110px}`;document.head.append(css);

function sheet(t,L,note,acts=[]){document.querySelector('.aps')?.remove();const s=el('div','aps'),b=el('div'),r=el('div','r');s.setAttribute('role','dialog');s.setAttribute('aria-label',t);
  const l=L.length>1?el('ol'):el('p');if(L.length>1)for(const x of L)l.append(el('li','',x));else l.textContent=L[0];b.append(el('h2','',t),l);if(note)b.append(el('p','',note));
  for(const[n,f]of acts){const q=el('button','',n);q.onclick=()=>f(q);r.append(q)}const c=el('button','','ปิด'),off=()=>{s.remove();removeEventListener('keydown',k,true)},k=e=>{e.stopImmediatePropagation();if(e.code=='Escape'){e.preventDefault();off()}};c.onclick=off;r.append(c);b.append(r);s.append(b);s.onclick=e=>{if(e.target===s)off()};
  for(const n of['pointerdown','touchstart'])s.addEventListener(n,e=>e.stopPropagation());addEventListener('keydown',k,true);document.body.append(s);c.focus()}
const copy=async(t,b)=>{try{await navigator.clipboard.writeText(t);b.textContent='คัดลอกแล้ว'}catch{const a=el('textarea');a.value=t;b.after(a);a.select();b.textContent='กดค้างที่ข้อความเพื่อคัดลอก'}};
const saved=()=>{try{const t=localStorage.getItem('ashen-world-v1'),d=JSON.parse(t);return d&&(d.pos||(d.p||[]).length)?t:null}catch{return null}};

async function install(){
  if(ask){const p=ask;ask=null;p.prompt();try{await p.userChoice}catch{}return}
  const sv=saved(),mv=ios&&sv?[['คัดลอกเซฟ',b=>copy(sv,b)]]:[],nt=ios?'เปิดจากไอคอนแล้วจะเต็มจอ ไม่มีแถบเบราว์เซอร์'+(sv?' เซฟในแอปแยกจากในเบราว์เซอร์ กดคัดลอกเซฟไว้ก่อน แล้วไปที่ ตั้งค่า > วางเซฟ ในแอป':''):'';
  if(inapp)return sheet('เปิดในเบราว์เซอร์ก่อน',['ตอนนี้เปิดอยู่ในแอปแชตหรือโซเชียล ซึ่งติดตั้งเกมไม่ได้ คัดลอกลิงก์ไปเปิดใน '+(ios?'Safari':'Chrome')+' แล้วกดปุ่มนี้อีกครั้ง'],'',[['คัดลอกลิงก์',b=>copy(URL_,b)]]);
  if(ios)return sheet('ติดตั้งบน '+(/iPhone/.test(UA)?'iPhone':'iPad'),['กดปุ่มแชร์ (สี่เหลี่ยมมีลูกศรชี้ขึ้น) ถ้าไม่เห็น ให้กดปุ่ม ⋯ ก่อน','เลื่อนหา "เพิ่มไปยังหน้าจอโฮม"','กด "เพิ่ม" แล้วเปิดเกมจากไอคอนบนหน้าจอโฮม'],nt,mv);
  if(android)return sheet('ติดตั้งบน Android',['เปิดลิงก์นี้ใน Chrome','กดเมนู ⋮ มุมขวาบน','เลือก "เพิ่มลงในหน้าจอหลัก" หรือ "ติดตั้งแอป"'],'ถ้าเคยติดตั้งแล้ว ให้เปิดจากไอคอน Ashen World ได้เลย');
  if(edge)return sheet('ติดตั้งบนคอม',['กดเมนู ⋯ มุมขวาบนของ Edge','เลือก "เครื่องมือเพิ่มเติม" หรือ "แอป"','กด "ติดตั้งไซต์นี้เป็นแอป"'],'ถ้าเคยติดตั้งแล้ว ให้เปิดจากเมนู Start');
  if(chrome)return sheet('ติดตั้งบนคอม',['กดเมนู ⋮ มุมขวาบนของ Chrome','เลือก "แคสต์ บันทึก และแชร์"','กด "ติดตั้งหน้าเว็บเป็นแอป"'],'ถ้าเคยติดตั้งแล้ว ให้เปิดจากไอคอนบนเดสก์ท็อปหรือเมนู Start');
  if(mac&&!fox)return sheet('ติดตั้งบน Mac',['ใน Safari กดเมนู "ไฟล์"','เลือก "เพิ่มไปยัง Dock"','เปิดเกมจากไอคอนใน Dock'],'เซฟในแอปแยกจากใน Safari',sv?[['คัดลอกเซฟ',b=>copy(sv,b)]]:[]);
  sheet('ใช้ Chrome หรือ Edge',['เบราว์เซอร์นี้ติดตั้งเว็บเป็นแอปไม่ได้ คัดลอกลิงก์ไปเปิดใน Chrome หรือ Edge แล้วกดปุ่มนี้อีกครั้ง'],'',[['คัดลอกลิงก์',b=>copy(URL_,b)]])}
async function share(){const d={title:'THE ASHEN WORLD',text:'เกมแอ็กชัน RPG โลกเปิด 3 มิติ แดนไทยดาร์กแฟนตาซี เล่นฟรีในเบราว์เซอร์ ทั้งมือถือและคอม',url:URL_};if((ios||android)&&navigator.share)try{await navigator.share(d);return}catch(e){if(e.name=='AbortError')return}
  sheet('แชร์เกม',[URL_],'ใครเปิดลิงก์นี้ก็เล่นได้ และกดติดตั้งเป็นแอปได้เอง',[['คัดลอกลิงก์',b=>copy(URL_,b)]])}

if(window.top===window){const row=()=>{const a=[];if(!app){const i=el('button','','ติดตั้งเป็นแอป');i.type='button';i.onclick=install;IB.push(i);a.push(i)}const s=el('button','','แชร์เกม');s.type='button';s.onclick=share;a.push(s);return a};
  const t=el('div');t.id='apb';t.append(...row());$('title').append(t);
  const h=el('h3','',app?'แชร์เกม':'แอปและแชร์'),g=el('div','seg');g.append(...row());$('awOpen').after(h,g)}
window.__app={get s(){return{app,ios,android,ask:!!ask}},install,share};
