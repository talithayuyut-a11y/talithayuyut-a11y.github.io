// เล่นบนคอม: ล็อกเมาส์หันกล้อง ซูมด้วยล้อ จอยเกม แถบสกิลแบบคอม เต็มจอ และตั้งค่า
// ไฟล์นี้อ่านเกมผ่าน window.game อย่างเดียว มือถือไม่ถูกแตะ: ทุกอย่างทำงานเมื่อ html มีคลาส pc
const $=i=>document.getElementById(i),H=document.documentElement,cv=$('cv');
const KEY='ashen-desk',O={s:1,inv:0,pad:1,zm:1,fs:1};try{Object.assign(O,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch{}
for(const[k,a,b,d]of[['s',.3,2.5,1],['pad',.3,2.5,1],['zm',.6,1.6,1]])O[k]=Number.isFinite(+O[k])?Math.min(b,Math.max(a,+O[k])):d;
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(O))}catch{}};
const cl=(v,a,b)=>v<a?a:v>b?b:v;
let G=null,pc=false,dev='',mine=0,noLock=0,fails=0,autoOff=0,escT=0,fire=0,fireT=0,drag=null,moved=0,L0=0;

const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const vis=i=>{const e=$(i);return!!e&&!e.hidden};
const titleUp=()=>!$('title').classList.contains('off');
const live=()=>G&&!titleUp()&&!$('hud').hidden;
const story=()=>G.cine&&G.cine.on&&G.cine.on.kind!='ult';
const ult=()=>G.cine&&G.cine.on&&G.cine.on.kind=='ult';
// ช่วงที่ต้องใช้ลูกศรเมาส์กดปุ่ม
const needCur=()=>!live()||G.paused||vis('hs')||vis('mtp')||vis('tour')||story()||!!document.querySelector('dialog[open]');
const locked=()=>document.pointerLockElement===cv;

// ---------- ป้ายปุ่ม ----------
const LB={kb:{atk:'คลิก',dge:'คลิกขวา',skb:'Q',ulb:'R',jump:'Space',run:'Shift',potb:'F',mnt:'H',use:'E'},
  pad:{atk:'X',dge:'B',skb:'Y',ulb:'RB',jump:'A',run:'LT',potb:'LB',mnt:'▲',use:'Y'}};
function label(d){if(d==dev)return;dev=d;H.classList.toggle('gp',d=='pad');const m=LB[d];for(const i in m){const k=$(i)&&$(i).querySelector('kbd');if(k)k.textContent=m[i]}
  const s=$('dlg').querySelector('small');if(s)s.textContent=d=='pad'?'กด A เพื่อไปต่อ':'คลิกหรือกด E เพื่อไปต่อ'}
const old=new Map();
function setPc(on){if(on==pc)return;pc=on;H.classList.toggle('pc',on);
  if(on){dev='';label('kb')}else{dev='';H.classList.remove('gp');fire=0;$('dlg').querySelector('small').textContent='แตะเพื่อไปต่อ';if(locked()){autoOff=1;document.exitPointerLock()}}
  // คำว่าแตะในเมนูคงที่เปลี่ยนเป็นคลิก และคืนเดิมเมื่อกลับไปใช้นิ้ว
  if(on){const w=document.createTreeWalker($('panel'),4);while(w.nextNode()){const n=w.currentNode;if(/แตะ/.test(n.data)&&!n.parentElement.closest('#ql,#sl,#bgl,#btl,#pl')){old.set(n,n.data);n.data=n.data.replace(/แตะ/g,'คลิก')}}}
  else{for(const[n,t]of old)n.data=t;old.clear()}}

// ---------- ล็อกเมาส์ ----------
const pill=el('div','dkh');pill.id='dkh';pill.setAttribute('role','status');$('hud').append(pill);
function say(t){if(pill.textContent!==t)pill.textContent=t;pill.classList.toggle('on',!!t)}
let byHand=0;function bad(){if(byHand&&++fails>=2&&!L0)noLock=1}
function lock(h){byHand=h?1:0;if(!pc||noLock||locked()||!cv.requestPointerLock)return;mine=performance.now();try{const r=cv.requestPointerLock();if(r&&r.catch)r.catch(e=>{if(/sandbox|NotSupported/i.test(e&&(e.name+e.message)||''))noLock=1;else bad()})}catch{bad()}}
if(!cv.requestPointerLock)noLock=1;
document.addEventListener('pointerlockerror',()=>{if(!L0&&performance.now()-mine<2000)bad()});
document.addEventListener('pointerlockchange',()=>{if(locked()){L0=1;fails=0;autoOff=0;return}fire=0;if(autoOff){autoOff=0;return}
  // ผู้เล่นกด Esc หรือสลับหน้าต่าง: ข้ามคัทซีน หรือเปิดเมนูพัก
  setTimeout(()=>{if(!G||!live()||G.paused||locked())return;escT=performance.now();if(G.cine&&G.cine.on)G.cine.skip();else if(!vis('tour')&&!needCur())G.panel('set')},40)});

// ---------- เมาส์ ----------
const look=(dx,dy,s)=>{const C=G.C;C.yaw-=dx*s;C.pitch=cl(C.pitch+dy*s*.8*(O.inv?-1:1),-.55,1.25);C.look=0};
const atk=()=>{if(G.fight&&!G.dlg&&!G.paused)G.fight.attack()};
const stop=e=>{e.preventDefault();e.stopImmediatePropagation()};
addEventListener('pointerdown',e=>{if(e.pointerType!='mouse'){if(e.pointerType=='touch')setPc(false);return}setPc(true);label('kb');
  if(!live()||(e.target!==cv&&!locked()))return;if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();
  if(vis('hs')||vis('mtp')){$('hs').hidden=true;$('mtp').hidden=true;stop(e);return}
  if(G.paused||story())return;stop(e);
  if(ult())return;
  if(G.dlg){G.next();return}
  if(back&&!fsEl())enter();if(!locked()&&!noLock){lock(1);if(!noLock)return}
  if(locked()){press(e.button);return}
  // เบราว์เซอร์ไม่ให้ล็อกเมาส์: ลากปุ่มไหนก็ได้เพื่อหันกล้อง คลิกสั้นคือสั่งท่า
  drag={x:e.clientX,y:e.clientY,b:e.button,t:performance.now()};moved=0;try{cv.setPointerCapture(e.pointerId)}catch{}},true);
function press(b){if(b==0){atk();fire=1;fireT=performance.now()}else if(b==2)G.fight.dodge();else if(b==1){O.zm=1;keep()}}
// ปุ่มเมาส์ที่กดเพิ่มระหว่างค้างอีกปุ่ม เบราว์เซอร์ส่งมาเป็น mousedown เท่านั้น
addEventListener('mousedown',e=>{if(pc&&live()&&e.button==1)e.preventDefault();if(pc&&locked()&&live()&&!G.paused&&!G.dlg&&!(G.cine&&G.cine.on)&&(e.buttons&(e.buttons-1)))press(e.button)},true);
addEventListener('mouseup',e=>{if(e.button==0)fire=0},true);
addEventListener('pointerup',e=>{if(e.pointerType!='mouse')return;if(e.button==0||!e.buttons)fire=0;if(drag){const d=drag;drag=null;if(moved<7&&performance.now()-d.t<260&&live()&&!G.paused&&!G.dlg){d.b==2?G.fight.dodge():d.b==1?(O.zm=1,keep()):atk()}}},true);
addEventListener('pointermove',e=>{if(e.pointerType!='mouse')return;if(!pc&&(e.movementX||e.movementY))setPc(true);if(!G||!live()||G.paused)return;
  if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);look(dx,dy,.0042*O.s)}},true);
// เบราว์เซอร์บางตัวส่งค่ากระโดดหลังล็อกใหม่ ตัดค่าที่เกินจริงทิ้ง
addEventListener('mousemove',e=>{if(!locked()||!live()||G.paused||G.cine&&G.cine.on)return;const x=e.movementX,y=e.movementY;if(Math.abs(x)>400||Math.abs(y)>400)return;if(x||y){if(dev!='kb')label('kb');look(x,y,.0024*O.s)}},true);
addEventListener('wheel',e=>{if(!pc||!live()||needCur()||e.ctrlKey)return;const d=e.deltaMode?e.deltaY*30:e.deltaY;O.zm=cl(O.zm*Math.exp(cl(d,-150,150)*.0009),.6,1.6);clearTimeout(keep.t);keep.t=setTimeout(keep,500)},{passive:true});

// ---------- คีย์บอร์ด ----------
const send=(c,t='keydown')=>dispatchEvent(new KeyboardEvent(t,{code:c}));
addEventListener('keydown',e=>{if(!G||e.target.closest&&e.target.closest('textarea,dialog,input:not([type=range])'))return;
  if(e.isTrusted){if(!H.classList.contains('pc')&&matchMedia('(any-pointer:fine)').matches)setPc(true);if(pc)label('kb')}
  if(titleUp()){const b=$('go');if((e.code=='Enter'||e.code=='Space')&&!b.hidden&&document.activeElement!==b&&!e.repeat){e.preventDefault();b.click()}return}
  if(!live()||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.code=='Escape'&&performance.now()-escT<250){stop(e);return}
  if(e.code=='Escape'&&(vis('hs')||vis('mtp'))){$('hs').hidden=$('mtp').hidden=true;stop(e);return}
  const n=/^Digit([1-9])$/.exec(e.code);if(n&&vis('mtp')){const b=$('mtp').children[n[1]-1];if(b)b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}));stop(e);return}
  if(G.cine&&G.cine.on||vis('tour')||G.dlg||e.repeat)return;
  if(vis('ppick'))return;const to={Tab:'quest',KeyI:'bag',KeyB:'beast'}[e.code];
  if(to&&!vis('pshop')&&!(e.code=='Tab'&&G.paused)){e.preventDefault();G.panel(G.paused&&!$({quest:'pquest',bag:'pbag',beast:'pbeast'}[to]).hidden?null:to)}},true);

// ---------- จอยเกม ----------
const MAP={0:'Space',1:'KeyC',3:'KeyE',4:'KeyF',5:'KeyR',6:'ShiftLeft',8:'KeyM',9:'Escape',12:'KeyH'},was=[];let stick=0,navT=0;
const dz=(x,y)=>{const m=Math.hypot(x,y);if(m<.16)return[0,0,0];const k=Math.min(1,(m-.16)/.78)/m;return[x*k,y*k,Math.min(1,(m-.16)/.78)]};
function area(){return document.querySelector('dialog[open]')||(vis('tour')?$('tour'):vis('panel')?$('panel'):vis('mtp')?$('mtp'):vis('hs')?$('hs'):titleUp()?$('title'):null)}
function nav(a,dx,dy){const B=[...a.querySelectorAll('button,input,select,label.fb')].filter(b=>!b.disabled&&b.offsetParent&&!(b.type=='file'));if(!B.length)return;let c=document.activeElement;if(!B.includes(c)){(B.find(b=>b.getAttribute('aria-current')=='true')||B[0]).focus();return}
  if(c.type=='range'&&dx){c[dx>0?'stepUp':'stepDown']();c.dispatchEvent(new Event('input'));return}
  const r=c.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;let best=null,bd=1e9;for(const b of B){if(b===c)continue;const q=b.getBoundingClientRect(),u=q.left+q.width/2-x,v=q.top+q.height/2-y,f=u*dx+v*dy,s=Math.abs(u*dy)+Math.abs(v*dx);if(f<6)continue;const d=f+s*2.2;if(d<bd){bd=d;best=b}}
  if(best){best.focus({preventScroll:true});best.scrollIntoView({block:'nearest'})}}
function tab(d){const B=[...$('nav').children],i=B.findIndex(b=>b.getAttribute('aria-current')=='true');if(i>=0&&!$('nav').hidden)B[(i+d+B.length)%B.length].click()}
function hit(a){const b=document.activeElement;if(!a.contains(b)||b===document.body){nav(a,0,1);return}if(a.id=='mtp')b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}));else b.click()}
function pads(dt){let p=null;try{for(const q of navigator.getGamepads?navigator.getGamepads():[])if(q&&q.connected&&q.buttons.length>=10){p=q;break}}catch{}
  if(!p){if(stick||was.some(Boolean)){was.forEach((v,i)=>v&&MAP[i]&&send(MAP[i],'keyup'));was.length=0;if(stick){G.inp.x=G.inp.y=0;stick=0}fire&=~2}return}
  const on=i=>!!(p.buttons[i]&&(p.buttons[i].pressed||p.buttons[i].value>.45)),A=p.axes,[lx,ly,lm]=dz(A[0]||0,A[1]||0),[rx,ry]=dz(A[2]||0,A[3]||0),any=lm||rx||ry||p.buttons.some((b,i)=>on(i));
  if(any){setPc(true);label('pad')}const a=area(),menu=!!a,now=performance.now();
  if(menu&&stick){G.inp.x=G.inp.y=0;stick=0}
  if(menu){let x=(on(15)||lx>.6?1:0)-(on(14)||lx<-.6?1:0),y=(on(13)||ly>.6?1:0)-(on(12)||ly<-.6?1:0);if(!x&&!y)navT=0;else if(now>navT){nav(a,y?0:x,y);navT=now+(navT?150:340)}if(ry&&a.id=='panel')a.scrollTop+=ry*900*dt}
  else{if(lm){G.inp.x=lx;G.inp.y=-ly;stick=1}else if(stick){G.inp.x=G.inp.y=0;stick=0}
    if((rx||ry)&&!(G.cine&&G.cine.on)){const q=v=>v*(.45+.55*Math.abs(v));look(q(rx)*3.1*O.pad*dt,q(ry)*2.5*O.pad*dt,1)}}
  for(let i=0;i<16;i++){const n=on(i);if(n==!!was[i])continue;was[i]=n;
    if(!n){if(MAP[i])send(MAP[i],'keyup');if(i==2||i==7)fire&=~2;continue}
    if(menu){if(i==0||(i==9&&titleUp()))titleUp()?($('go').hidden||$('go').click()):hit(a);else if(i==1||i==9){if(a.id=='panel')$('px').hidden||$('px').click();else if(a.id=='hs'||a.id=='mtp')a.hidden=true;else if(a.id=='tour')$('tx').click();else if(a.id=='awStudio')a.querySelector('#awClose').click()}else if(i==4)tab(-1);else if(i==5)tab(1);continue}
    if(i==2||i==7){if(G.dlg)G.next();else if(!(G.cine&&G.cine.on)){atk();fire|=2;fireT=now}}
    else if(i==13)$('pfb').click();
    else if(i==14||i==15){const B=[...$('hs').children].map(b=>b.dataset.h),k=B.indexOf(G.sv.hero);if(!G.dlg&&!(G.cine&&G.cine.on))G.fight.swap(B[(k+(i==15?1:-1)+B.length)%B.length])}
    else if(i==11){O.zm=O.zm<.85?1:O.zm<1.2?1.4:.7;keep()}
    else if(MAP[i])send(MAP[i])}}

// ---------- เต็มจอ ----------
// กดเริ่มเกมแล้วเต็มจอเอง (คอมและ Android) · iPhone เต็มจอได้ทางเดียวคือเพิ่มไปหน้าจอโฮม
// จอง Esc ไว้ให้เปิดเมนูโดยไม่หลุดเต็มจอ กด Esc ค้างคือออกจริง เบราว์เซอร์ที่จองไม่ได้จะกลับเต็มจอให้ตอนคลิกเล่นต่อ
const fsEl=()=>document.fullscreenElement||document.webkitFullscreenElement,canFs=!!(document.fullscreenEnabled||document.webkitFullscreenEnabled);
let escK=0,back=0,wantOut=0;
async function enter(){back=0;if(!canFs||fsEl())return!!fsEl();try{await(H.requestFullscreen||H.webkitRequestFullscreen).call(H,{navigationUI:'hide'});escK=0;if(navigator.keyboard&&navigator.keyboard.lock)navigator.keyboard.lock(['Escape','KeyW','KeyS','KeyD','KeyR','Tab']).then(()=>{escK=1},()=>{});return true}catch{return false}}
async function full(){if(fsEl()){wantOut=1;O.fs=0;keep();await(document.exitFullscreen||document.webkitExitFullscreen).call(document)}else{O.fs=1;keep();if(!await enter())fsb.textContent='หน้านี้เปิดเต็มจอไม่ได้ กด F11 แทน'}}
$('go').addEventListener('click',()=>{if(O.fs&&(pc||/Android/.test(navigator.userAgent))&&/เริ่มเกม|เล่นต่อ/.test($('go').textContent))enter()});
for(const n of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(n,()=>{const on=!!fsEl();fsb.textContent=on?'ออกจากเต็มจอ':'เล่นเต็มจอ';if(!on){back=!wantOut&&!escK&&O.fs&&live()?1:0;wantOut=0;if(navigator.keyboard&&navigator.keyboard.unlock)navigator.keyboard.unlock()}});

// ---------- หน้าตั้งค่า ----------
const box=el('div','dks'),fsb=el('button','','เล่นเต็มจอ');fsb.onclick=full;
function range(t,k){const l=el('label','dkr'),i=el('input'),o=el('output');i.type='range';i.min=.3;i.max=2.5;i.step=.1;i.value=O[k];const f=()=>{O[k]=+i.value;o.textContent=Math.round(O[k]*100)+'%';keep()};i.oninput=f;l.append(el('span','',t),i,o);f();return l}
{const inv=el('button');const f=()=>{inv.textContent='กลับแกนตั้งของกล้อง: '+(O.inv?'เปิด':'ปิด');inv.setAttribute('aria-pressed',!!O.inv)};inv.onclick=()=>{O.inv=O.inv?0:1;keep();f()};f();
  const s=el('div','seg');if(canFs)s.append(fsb);s.append(inv);
  const T=[['เดิน','W A S D','แท่งซ้าย'],['หันกล้อง','เมาส์','แท่งขวา'],['ซูมกล้อง','ล้อเมาส์','กดแท่งขวา'],['โจมตี กดค้างได้','คลิกซ้าย หรือ J','X หรือ RT'],['หลบ','คลิกขวา หรือ C','B'],['สกิล','Q','Y'],['ไม้ตาย','R','RB'],['คุย เก็บ ใช้','E','Y'],['กระโดด สองชั้น กางว่าว','Space','A'],['วิ่ง พุ่ง','Shift','LT'],['ดื่มยา','F','LB'],['เปลี่ยนตัวละคร','1 ถึง 5','◀ ▶'],['เรียกสัตว์ขี่','H','▲'],['แผนที่','M','Back'],['บันทึก','Tab','LB RB ในเมนู'],['ของสวม','I','LB RB ในเมนู'],['สัตว์','B','LB RB ในเมนู'],['พัก เมนู','Esc','Start']];
  const t=el('table','dkt'),h=el('tr');h.append(el('th','',''),el('th','','คีย์บอร์ดและเมาส์'),el('th','','จอยเกม'));t.append(h);for(const r of T){const q=el('tr');r.forEach((x,i)=>q.append(el(i?'td':'th','',x)));t.append(q)}
  box.append(el('h3','','เล่นบนคอม'),s,range('ความไวเมาส์','s'),range('ความไวจอย','pad'),t);const a=$('awOpen');a.after(box)}
// เลขกำกับตัวละคร และปุ่มลัดข้างไอคอนมุมขวาบน
for(const[i,k]of[['pfb','1-5'],['gear','Esc'],['mini','M']])$(i).append(el('kbd','',k));

// ---------- วงรอบ ----------
let lt=performance.now(),gate=false;
function tick(t){requestAnimationFrame(tick);const dt=Math.min(.05,Math.max(0,(t-lt)/1000));lt=t;if(!G){G=window.game||null;if(!G)return}
  if(G.C.zm!==O.zm)G.C.zm=pc?O.zm:1;
  if(document.hidden)return;pads(dt);if(!pc)return;
  const c=needCur();
  if(c&&locked()){autoOff=1;document.exitPointerLock()}
  // ปิดเมนูแล้วกลับไปบังคับต่อได้เลย ถ้าเบราว์เซอร์ไม่ยอมจะขึ้นข้อความให้คลิก
  if(gate&&!c){if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();if(dev!='pad'&&!locked())lock()}
  if(c&&!gate)fire=0;gate=c;
  H.classList.toggle('lk',locked());
  say(c||locked()||dev=='pad'||G.dlg||G.cine&&G.cine.on?'':noLock?(t<hint?'ลากเมาส์เพื่อหันกล้อง คลิกเพื่อโจมตี':''):t-mine>450?'คลิกที่จอเพื่อบังคับกล้องด้วยเมาส์':'');
  if(noLock&&!hint&&!c&&!G.dlg&&!(G.cine&&G.cine.on)&&t-L1>1500)hint=t+9000;if(c||G.cine&&G.cine.on)L1=t;
  if((fire||G.inp.k.KeyJ)&&t-fireT>130&&live()&&!G.paused&&!G.dlg&&!(G.cine&&G.cine.on)){fireT=t;atk()}}
let hint=0,L1=0;
if(matchMedia('(hover:hover) and (pointer:fine)').matches)setPc(true);
addEventListener('blur',()=>{fire=0;drag=null});
window.__desk={get o(){return O},get s(){return{full:!!fsEl(),back,pc,dev,noLock,locked:locked(),fire}}};
requestAnimationFrame(tick);
