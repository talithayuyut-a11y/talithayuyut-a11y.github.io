// A paused turntable using the existing renderer. Never reparent the live hero.
import * as T from './three.module.min.js';
import {Actor,load,unload} from './chr.js';
import {HERO} from './heroes.js';
import {Mixer} from './motion.js';
import {readStyle,saveStyle,styles,clean,roster} from './wardrobe.js?v=1';

export function stepActor(actor,mixer,run,dt){
 const h=HERO[actor.name],m=mixer.step(dt,{sp:run?5.2:0,ready:0,air:false});
 actor.drive(dt,{},run?h.run:h.idle,{m,gr:()=>0});
 if(actor.name==='mekha')actor.B.deck.position.y=8;
 actor.cloth(dt);
}

export function openStudio(R,current,custom,done){
 const dialog=document.createElement('dialog');dialog.id='awStudio';
 dialog.setAttribute('aria-label','ห้องแต่งตัว');
 const chips=(field,label)=>`<fieldset><legend>${label}</legend><div class="tones">${styles.map(([title,c],i)=>`<button type="button" data-field="${field}" data-value="${i}" aria-label="${label} ${title}" title="${title}" style="--tone:#${c.toString(16).padStart(6,'0')}"></button>`).join('')}</div></fieldset>`;
 dialog.innerHTML=`
 <div class="turn">
 <header><span>THE ASHEN WORLD</span><button id="awClose" aria-label="ปิดห้องแต่งตัว">ปิด ×</button></header>
 <div class="angle">${['หน้า','ซ้าย','หลัง','ขวา'].map((s,i)=>`<button data-angle="${i}">${s}</button>`).join('')}</div>
 <div id="awView" aria-label="ลากเพื่อหมุนตัวละคร"><span id="awLoading" role="status"></span></div>
 <div class="moves"><button id="awSpin">หมุน</button><button id="awZoom">ซูม</button><button id="awRun">วิ่ง</button><button id="awOld">เทียบเดิม</button></div>
 </div>
 <section><div class="editor">
 <h2>ห้องแต่งตัว</h2>
 <label>ตัวละคร<select id="awName">${roster.map(n=>`<option value="${n}">${HERO[n].n}</option>`).join('')}</select></label>
 <small>ลากบนตัวละครเพื่อหมุน • บันทึกแยกรายตัวบนเครื่องนี้</small>
 ${custom?'<p>กำลังใช้ GLB ในเกม เลือก “ใช้ตัวละครเดิม” ในตั้งค่าเพื่อเห็นชุดฮีโร่</p>':''}
 ${chips('dye','สีชุด')}${chips('metal','สีเครื่องประดับ')}
 <label>ขนาดเกราะไหล่ <output id="awWidth"></output></label>
 <input type="range" aria-label="ขนาดเกราะไหล่" min="80" max="120" data-key="shoulders">
 <label>แสงเครื่องประดับ <output id="awLight"></output></label>
 <input type="range" aria-label="แสงเครื่องประดับ" min="0" max="200" step="5" data-key="power">
 <div class="toggles"><button data-toggle="gear">อุปกรณ์เสริม</button><button data-toggle="crest">ตราประจำตัว</button></div>
 <div class="toggles"><button id="awUndo">ย้อนหนึ่งขั้น</button><button id="awDefault">ค่าเริ่มต้น</button></div>
 </div><footer><div id="awNote" role="status"></div><button id="awSave">บันทึกชุด</button></footer></section>`;
 document.body.append(dialog);
 const el=id=>dialog.querySelector('#aw'+id),all=q=>[...dialog.querySelectorAll(q)],view=el('View'),sel=el('Name');
 sel.value=roster.includes(current()?.name)?current().name:roster[0];
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.05,15);
 scene.background=new T.Color(0x14191f);scene.fog=new T.FogExp2(0x14191f,.0001);
 const key=new T.DirectionalLight(0xffead7,2.15),rim=new T.DirectionalLight(0xaacfff,2.6);
 key.position.set(-3,4,4);rim.position.set(2,2,-3);
 scene.add(key,rim,new T.HemisphereLight(0xe0eeff,0xffd5a1,1.12));
 let actor=null,mixer,request=0,closed=false,yaw=0,run=false,spin=false,zoom=0,compare=false,drag=null,last=0,raf;
 const drafts=new Map(),history=new Map();
 const note=s=>el('Note').textContent=s;
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 function release(){
  if(!actor)return;const n=actor.name;actor.dispose();actor=null;if(current()?.name!==n)unload(n);
 }
 function close(){
  if(closed)return;
  closed=true;request++;cancelAnimationFrame(raf);release();
  document.body.classList.remove('awFitting');dialog.close();dialog.remove();done();
 }
 function markAngle(){
  for(const b of all('[data-angle]'))b.setAttribute('aria-pressed',!spin&&Math.cos(yaw+Number(b.dataset.angle)*Math.PI/2)>.999)
 }
 function refresh(){
  markAngle();
  const n=sel.value,v=drafts.get(n);
  actor?.setOutfit(compare?readStyle(n):v);
  for(const b of all('[data-field]'))b.setAttribute('aria-pressed',+b.dataset.value===v[b.dataset.field]);
  for(const b of all('[data-toggle]'))b.setAttribute('aria-pressed',!!v[b.dataset.toggle]);
  for(const s of all('input'))s.value=v[s.dataset.key];
  el('Width').textContent=v.shoulders+'%';el('Light').textContent=v.power+'%';
  for(const [k,val] of Object.entries({Old:compare,Spin:spin,Run:run,Zoom:zoom>0}))el(k).setAttribute('aria-pressed',val);
  el('Undo').disabled=!history.get(n).length;
  el('Save').disabled=!actor||compare;
  note(compare?'กำลังดูชุดที่บันทึก':eq(v,readStyle(n))?'ใช้ชุดที่บันทึกอยู่':'ยังไม่ได้บันทึก');
 }
 function edit(next,remember=true){
  const n=sel.value,prior=drafts.get(n),v=clean({...prior,...next});
  if(remember&&!eq(prior,v)){const u=history.get(n);u.push(prior);if(u.length>24)u.shift()}
  drafts.set(n,v);compare=false;refresh();
 }
 async function choose(){
  const id=++request,n=sel.value;release();compare=false;yaw=0;
  if(!drafts.has(n)){drafts.set(n,readStyle(n));history.set(n,[])}
  el('Loading').textContent='กำลังโหลด '+HERO[n].n;sel.disabled=true;refresh();
  try{
   const data=await load(n);
   if(closed||request!==id){if(current()?.name!==n)unload(n);return}
   actor=new Actor(data);mixer=new Mixer(HERO[n].mo);
   if(actor.parts.deck)actor.parts.deck.visible=false;
   scene.add(actor.g);
   for(let i=0;i<15;i++)stepActor(actor,mixer,run,1/30);
   el('Loading').textContent='';refresh();
  }catch(e){console.warn(e);release();el('Loading').textContent='โหลดไม่ได้ ลองเลือกตัวอื่นแล้วกลับมา';refresh()}
  finally{if(id===request)sel.disabled=false}
 }
 dialog.oncancel=e=>{e.preventDefault();close()};
 dialog.onkeydown=e=>e.stopPropagation();el('Close').onclick=close;sel.onchange=choose;
 for(const b of all('[data-angle]'))b.onclick=()=>{spin=false;yaw=-Number(b.dataset.angle)*Math.PI/2;refresh()};
 for(const b of all('[data-field]'))b.onclick=()=>edit({[b.dataset.field]:+b.dataset.value});
 for(const b of all('[data-toggle]'))b.onclick=()=>edit({[b.dataset.toggle]:1-drafts.get(sel.value)[b.dataset.toggle]});
 for(const slider of all('input')){
  let start=null;
  slider.oninput=()=>{start??=drafts.get(sel.value);edit({[slider.dataset.key]:+slider.value},false)};
  slider.onchange=()=>{if(start&&!eq(start,drafts.get(sel.value))){const u=history.get(sel.value);u.push(start);if(u.length>24)u.shift()}start=null;refresh()};
 }
 el('Default').onclick=()=>edit(clean());el('Undo').onclick=()=>{const prev=history.get(sel.value).pop();if(prev)edit(prev,false)};
 el('Spin').onclick=()=>{spin=!spin;refresh()};el('Run').onclick=()=>{run=!run;refresh()};
 el('Zoom').onclick=()=>{zoom=(zoom+1)%3;refresh()};el('Old').onclick=()=>{compare=!compare;refresh()};
 el('Save').onclick=()=>{
  const n=sel.value,v=drafts.get(n);
  try{saveStyle(n,v);if(current()?.name===n)current().setOutfit(v);refresh();note('บันทึก '+HERO[n].n+' แล้ว')}
  catch{note('บันทึกไม่ได้ โปรดตรวจพื้นที่จัดเก็บ')}
 };
 view.onpointerdown=e=>{view.setPointerCapture(e.pointerId);drag=e.clientX;spin=false;refresh()};
 view.onpointermove=e=>{if(drag!==null){yaw+=(e.clientX-drag)*.014;drag=e.clientX;markAngle()}};
 view.onlostpointercapture=()=>drag=null;
 const old=new T.Vector4();
 function loop(ms){
  if(closed)return;
  const dt=Math.min(.05,(ms-last)/1000);
  if(ms-last>=32&&!document.hidden){
   last=ms;
   if(actor){
    const r=view.getBoundingClientRect(),canvas=R.domElement.getBoundingClientRect();
    if(r.width>1&&r.height>1){
     if(spin)yaw+=dt*.64;
     const tall=actor.name==='vex'||actor.name==='krieng';
     const ratio=r.width/r.height,H=Math.max([tall?2.65:2.31,1.22,.64][zoom],[actor.name==='kael'?2.68:1.8,1.12,.61][zoom]/ratio),Y=[tall?1.18:1.01,1.34,1.61][zoom];
     Object.assign(cam,{left:-H*ratio/2,right:H*ratio/2,top:H/2,bottom:-H/2});
     cam.position.set(0,Y,5);cam.lookAt(0,Y,0);cam.updateProjectionMatrix();
     actor.g.rotation.y=yaw;stepActor(actor,mixer,run,dt);
     R.getViewport(old);
     try{R.setViewport(r.left-canvas.left,canvas.bottom-r.bottom,r.width,r.height);R.render(scene,cam)}
     catch(e){console.warn(e);release();el('Loading').textContent='แสดงโมเดลไม่ได้ ลองเลือกตัวอื่น';refresh()}
     finally{R.setViewport(old)}
    }
   }
  }
  raf=requestAnimationFrame(loop);
 }
 try{dialog.showModal();document.body.classList.add('awFitting');choose();raf=requestAnimationFrame(loop)}
 catch(e){dialog.remove();document.body.classList.remove('awFitting');throw e}
}
