/* DUNGEON_LAVA_V49_UR
   A separate banner: the first summon is free, every later one costs the same 500 gold,
   and a character already owned is never drawn again. Nothing here uses real money. */
const UR_GOLD49=500;
let urAt49=-1e9;
{ // Old saves simply have none of these fields. Damaged values fall back to "nothing owned".
 S.ur49=[...new Set((Array.isArray(S.ur49)?S.ur49:[]).filter(n=>n===1||n===2||n===3))];
 S.urPulls49=Math.max(Number.isInteger(S.urPulls49)&&S.urPulls49>0?S.urPulls49:0,S.ur49.length);
 const worn=new Set();
 for(const h of S.heroes)if(h.look49!=null){if(!owned49(h.look49)||worn.has(h.look49))h.look49=0;else worn.add(h.look49)}
}
const urLeft49=()=>[1,2,3].filter(n=>!S.ur49.includes(n));
const urCost49=()=>S.urPulls49>0?UR_GOLD49:0;
function pullUR49(){
 const now=performance.now();if(now-urAt49<700||choosing||saveBlocked)return 0;
 const left=urLeft49(),cost=urCost49();
 if(!left.length){toast('gem','ได้ครบทั้ง 3 ตัวแล้ว');return 0}
 if(!Number.isFinite(S.gold)||S.gold<cost){toast('gold','ทองไม่พอ · ต้องใช้ '+fmt(cost)+' ทอง');return 0}
 urAt49=now;const n=left[Math.floor(Math.random()*left.length)];
 S.gold-=cost;S.urPulls49++;S.ur49.push(n);snd('summon',null,{pri:4,duck:.4});save();return n
}
function wearUR49(i,n){ // One body per character: putting it on a second hero takes it off the first.
 const h=S.heroes[i];if(!h?.owned||(n&&!owned49(n)))return false;
 if(n)S.heroes.forEach((o,j)=>{if(j!==i&&o.look49===n)setSkin(j,o.skin||0,0)});
 setSkin(i,h.skin||0,n);snd('equip',null,{pri:3});return true
}
function openUR49(first=S.team[0],done){
 if(document.getElementById('ur49'))return;
 const prev=PAUSED,dlg=document.createElement('dialog');dlg.id='ur49';dlg.setAttribute('aria-labelledby','urName49');
 dlg.innerHTML=`<style>
#ur49{margin:auto;inset:0;width:min(96vw,460px);max-height:95dvh;padding:0;overflow:auto;overscroll-behavior:contain;border:1px solid #8d6a3d;border-radius:16px;background:#0e0b14;color:#f6ead4;font:15px/1.55 system-ui;box-shadow:0 18px 60px #000c}
#ur49::backdrop{background:#050308e0}#ur49 *{box-sizing:border-box}
#ur49 header{position:sticky;top:0;z-index:3;display:flex;align-items:center;gap:10px;padding:8px 8px 8px 14px;background:#0e0b14f2;border-bottom:1px solid #3a2c33}
#ur49 header b{flex:1;font-size:17px;color:#ffd894}#ur49 button,#ur49 select{font:600 15px/1.35 system-ui;color:#fbeed6;background:#221a2a;border:1px solid #5e4a5c;border-radius:10px;min-width:44px;min-height:44px;padding:6px 10px;cursor:pointer}
#ur49 button:disabled{opacity:.5;cursor:default}#ur49 button:focus-visible,#ur49 select:focus-visible{outline:3px solid #ffd894;outline-offset:1px}
#ur49 .view{position:relative;background:radial-gradient(ellipse 58% 15% at 50% 88%,color-mix(in srgb,var(--c) 42%,transparent),transparent),radial-gradient(circle at 50% 42%,color-mix(in srgb,var(--c) 22%,#17111f),#0e0b14 72%)}
#ur49 canvas{display:block;width:min(100%,35dvh);aspect-ratio:1;margin:auto;touch-action:pan-y;cursor:grab}
#ur49 .trio{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:8px 10px}#ur49 .trio button{padding:3px 2px 5px;font-size:14px}#ur49 .trio img{display:block;width:min(64px,80%);aspect-ratio:1;margin:auto}#ur49 .trio small{display:block;font:500 12px/1.3 system-ui;color:#c9b9bd}
#ur49 .trio [aria-pressed=true]{border-color:var(--c);box-shadow:inset 0 0 0 1px var(--c)}
#ur49 .info{padding:4px 14px 12px}#ur49 h3{margin:0;font-size:21px;line-height:1.3;color:#fff4dd}#ur49 h3 small{font:500 14px system-ui;color:#d9c3a0;margin-left:6px}#ur49 p{margin:5px 0;color:#d8cbd0}
#ur49 .acts,#ur49 .wear{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:9px 0}#ur49 .acts button{font-size:13px;padding:5px 4px}#ur49 .wear{grid-template-columns:1fr auto}#ur49 .wear select{min-width:0;width:100%}
#ur49 .buy{position:sticky;bottom:0;z-index:2;margin:0 -14px;padding:8px 14px 10px;background:#0e0b14;border-top:1px solid #3a2c33}#ur49 .pull{width:100%;min-height:54px;font-size:18px;color:#26140a;background:linear-gradient(#ffe2a0,#dc9440);border-color:#ffe5b0}#ur49 .pull:disabled{background:#2a2230;color:#cbb9c2;border-color:#4a3c4c;opacity:1}
#ur49 output:empty{display:none}#ur49 output{display:block;text-align:center;color:#ffd894}#ur49 .rule{display:block;font-size:13px;color:#bcaeb5;text-align:center}
@media(max-height:620px){#ur49 canvas{width:min(100%,29dvh)}#ur49 .trio img{width:44px}}
@media(orientation:landscape) and (max-height:560px){#ur49{width:min(97vw,860px)}#ur49 .body{display:grid;grid-template-columns:44% 1fr}#ur49 .view{grid-row:1/3;align-self:start;position:sticky;top:61px}#ur49 canvas{width:min(100%,calc(95dvh - 64px))}#ur49 .trio img{width:44px}}
</style><header><b>แท่นอัญเชิญ UR</b><span class="gold"></span><button class="x" aria-label="ปิด">✕</button></header>
<div class="body"><div class="view"><canvas width="560" height="560" aria-label="โมเดล 3 มิติ ลากเพื่อหมุน"></canvas></div><div class="trio"></div>
<div class="info"><h3 id="urName49"></h3><p class="tale"></p><p class="kit"></p><div class="acts"></div><div class="wear"><select aria-label="ฮีโร่ที่จะสวมร่าง"></select><button class="put"></button></div><div class="buy"><output role="status"></output><button class="pull"></button><small class="rule"></small></div></div></div>`;
 const get=q=>dlg.querySelector(q),can=get('canvas'),ctx=can.getContext('2d'),stage=new THREE.Group(),sel=get('select'),mark=rune38(0xffffff,12);
 mark.scale.setScalar(.95);mark.position.y=.01;stage.add(mark);
 S.heroes.forEach((h,i)=>{if(h.owned)sel.add(new Option(HEROES[i].name+(S.team.includes(i)?' · ในทีม':''),i))});
 let look=S.heroes[first]?.look49||urLeft49()[0]||1,hero=S.heroes[first]?.owned?first:S.team[0],model=null,yaw=0,drag=null,last=0,act=null,trail=null,alive49=true;
 sel.value=hero;
 function clear(){
  if(!model)return;stage.remove(model.t);
  for(const m of model.bound39||[]){m.geometry.dispose();m.material.dispose()}
  model.fx38?.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});model.g.traverse(o=>{if(o.userData.body38)o.material?.dispose()});model=null
 }
 function build(){clear();model=voxHero(HIDS[hero],0,look);model.t.rotation.y=0;stage.add(model.t);mark.traverse(o=>{if(o.material)o.material.color.setHex(UR49[look].fx[0])});act=null;if(trail)trail.obj.visible=false;yaw=0}
 function text(msg=''){
  const u=UR49[look],own=owned49(look),left=urLeft49().length,cost=urCost49();
  dlg.style.setProperty('--c',hex49(u.fx[0]));
  get('.gold').textContent='🪙 '+fmt(S.gold);
  get('.trio').innerHTML=[1,2,3].map(n=>`<button data-n="${n}" aria-pressed="${n===look}"><img alt="" src="${skinPort(HIDS[0],0,n)}">${UR49[n].name}<small>${owned49(n)?'มีแล้ว':'ยังไม่มี'}</small></button>`).join('');
  get('h3').innerHTML=u.name+'<small>'+u.title+'</small>';get('.tale').textContent=u.tale;get('.kit').textContent='อาวุธ '+u.arm+' · ออร่า '+u.aura;
  get('.acts').innerHTML=u.act.map((a,j)=>`<button data-act="${j}"><small>${['โจมตี','สกิล','ท่าไม้ตาย'][j]}</small><br>${a}</button>`).join('');
  const b=get('.pull');b.disabled=!left||S.gold<cost;b.textContent=!left?'ได้ครบทั้ง 3 ตัวแล้ว':cost?'อัญเชิญ · '+fmt(cost)+' ทอง':'อัญเชิญครั้งแรก · ฟรี';
  get('.rule').textContent=!left?'ไม่มีการหักทองเพิ่ม':S.gold<cost?'ทองไม่พอ · ขาดอีก '+fmt(cost-S.gold)+' ทอง':'ไม่ซ้ำจนกว่าจะครบ · ทุกตัวโอกาสเท่ากัน';
  const on=S.heroes[hero].look49===look,put=get('.put');put.textContent=!own?'ยังไม่มีตัวนี้':on?'ถอดร่าง':'สวมร่างนี้';put.disabled=!own;put.dataset.on=on?1:'';
  get('output').textContent=msg
 }
 function play(j){act={mode:j,t:0,dur:[1.15,1.35,2.1][j]};if(reduced42.matches)act.still=.5}
 function quiet(f){PORTR.setSize(320,320);try{return f()}finally{PORTR.setSize(560,560)}}
 dlg.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.classList.contains('x'))return dlg.close();
  if(b.dataset.n){look=+b.dataset.n;build();quiet(()=>text())}
  else if(b.dataset.act)play(+b.dataset.act);
  else if(b.classList.contains('pull')){const n=pullUR49();if(n){look=n;build();quiet(()=>text('ได้รับ '+UR49[n].name+' แล้ว'));play(2)}else quiet(()=>text())}
  else if(b.classList.contains('put')){const n=b.dataset.on?0:look;if(quiet(()=>wearUR49(hero,n)))quiet(()=>text(n?HEROES[hero].name+' สวมร่าง '+UR49[look].name+' แล้ว':'กลับเป็นชุดเดิมแล้ว'))}
 };
 sel.onchange=()=>{hero=+sel.value;build();quiet(()=>text())};
 dlg.onkeydown=e=>e.stopPropagation();
 can.onpointerdown=e=>{drag=e.clientX;can.setPointerCapture(e.pointerId)};
 can.onpointermove=e=>{if(drag!=null){yaw+=(e.clientX-drag)*.014;drag=e.clientX}};can.onlostpointercapture=can.onpointercancel=()=>drag=null;
 function frame(t){
  if(!alive49)return;requestAnimationFrame(frame);
  if(document.hidden||t-last<33||!model)return;
  const dt=Math.min(.07,(t-last)*.001),H=model.h,time=t*.001;last=t;
  let k=-1;
  if(act){act.t+=dt;k=act.still??act.t/act.dur;if(act.t>=act.dur){act=null;k=-1}}
  else if(drag==null&&!reduced42.matches)yaw+=dt*.55;
  if(model.rig)RIG.pose(model,{time:reduced42.matches?0:time,dt,spd:0,atk:k>=0&&act.mode===0?k:-1,skill:k>=0&&act.mode>0?k:-1,sp:-1,dead:-1,hit:0,stun:0});
  if(model.aura48)model.aura48.userData.pose48(time,k>=0?.8:0);
  mark.rotation.y=time*.3;
  const go=k<0?-1:(k-.3)/.7,mode=act?act.mode:0,zoom=k<0?0:Math.sin(Math.min(1,k*1.4)*Math.PI/2)*(k>.85?(1-k)/.15:1);
  if(go>=0&&go<1&&S.gfx.fx){
   if(!trail)trail=ribbon45(stage,[]);
   const id=117+look*3+mode;trail.obj.position.set(mode===0?1.25:.75,0,0);trail.obj.rotation.y=0;
   Object.assign(trail,{id,mode,n:trail49[id],time:go,dur:1,dist:0,dy:0,color:new THREE.Color(UR49[look].fx[0]).convertSRGBToLinear(),steps:24});
   trail.obj.visible=true;update45(0,[trail])
  }else if(trail)trail.obj.visible=false;
  stage.rotation.y=-Math.PI/2-.2+yaw;
  PCAM.position.set(0,H*(1.0+.1*zoom),H*(2.95+zoom*1.15));PCAM.lookAt(0,H*(.52+.12*zoom),0);
  PSC.add(stage);try{PORTR.render(PSC,PCAM)}finally{PSC.remove(stage)}
  ctx.clearRect(0,0,560,560);ctx.drawImage(PORTR.domElement,0,0,560,560)
 }
 dlg.onclose=()=>{alive49=false;clear();mark.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});if(trail){trail.obj.geometry.dispose();trail.obj.material.dispose()}PORTR.setSize(320,320);PAUSED=prev;dlg.remove();done?.()};
 text();build();document.body.append(dlg);dlg.showModal();PAUSED=true;PORTR.setSize(560,560);requestAnimationFrame(frame)
}
