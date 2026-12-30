// ประหยัดหน่วยความจำ + กันเด้งบนมือถือ
// 1) ถ้ารอบก่อนหน้าเบราว์เซอร์ปิดหน้าทิ้งกลางคัน (หน่วยความจำเต็ม) รอบนี้เปิดโหมดเบาให้เอง
// 2) ส่งขึ้นการ์ดจอแล้วทิ้งสำเนาในเครื่องทันที
import * as T from './three.module.min.js';
import {steps} from './lod.js';
const L=k=>{try{return localStorage.getItem(k)}catch{return null}},W=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{}};
const died=L('ashen-boot')==='1';let lv=+(L('ashen-lite')||0);
const down=()=>{lv=Math.min(2,lv+1);W('ashen-lite',lv);W('ashen-fell','1')};if(died)down();
const safeVisit=typeof location!=='undefined'&&new URLSearchParams(location.search).get('safe')==='1';
export const LITE=safeVisit?2:lv,FELL=L('ashen-fell')==='1';W('ashen-fell',null);            // 0 ปกติ · 1 เบา · 2 เบาที่สุด
// ธงขึ้นไว้เฉพาะตอนหน้านี้เปิดอยู่บนจอ ปิดเองหรือสลับแอปจะเอาธงลง ถ้าธงค้างแปลว่าเบราว์เซอร์ปิดทิ้ง
const flag=on=>W('ashen-boot',on?'1':null);flag(!document.hidden);
addEventListener('pagehide',()=>flag(0));addEventListener('pageshow',e=>{if(e.persisted)flag(1)});document.addEventListener('visibilitychange',()=>flag(!document.hidden));
export const lost=()=>{if(!document.hidden)down()};
export const reset=()=>{flag(0);W('ashen-lite',null)};
// โหลดภาพทีละแผ่น ใช้เสร็จสั่งคืนหน่วยความจำได้ทันที
export async function pic(u){if(window.createImageBitmap)try{const r=await fetch(u);if(r.ok)return await createImageBitmap(await r.blob(),{premultiplyAlpha:'none',colorSpaceConversion:'none'})}catch{}return new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=u})}
export const drop=i=>{if(!i)return;if(i.close)i.close();else if(i.getContext)i.width=i.height=0;else if(i.src){i.onerror=i.onload=null;i.src=''}};
// ขึ้นการ์ดจอแล้วเก็บไว้แค่ขนาด
export function once(t,own=1){t.onUpdate=()=>{const i=t.image;t.onUpdate=null;if(!i)return;t.image={width:i.width,height:i.height,depth:i.depth,data:null};if(own)drop(i)};return t}
// รูปทรงสิ่งก่อสร้าง: ส่งขึ้นการ์ดจอด้วยของจำลองที่มองไม่เห็น แล้วทิ้งสำเนาในเครื่อง (เก็บตำแหน่งจุดกับดัชนีไว้ให้ระบบชน)
const OK=/^(prop|ruin)/,HID=new T.MeshBasicMaterial();HID.visible=false;const S1=new T.Scene(),DONE=new WeakSet();S1.matrixWorldAutoUpdate=false;export const mb={n:0};
export function lean(scene,R,cam){const L=[],S=new Set();scene.traverse(o=>{const m=o.material,g=o.geometry;if(!o.isMesh||o.isSkinnedMesh||!g||S.has(g)||DONE.has(g)||g.userData.keep||!m||Array.isArray(m)||!m.customProgramCacheKey||!OK.test(m.customProgramCacheKey()))return;S.add(g);L.push(g);const n=(g.index?g.index.count:g.attributes.position.count)/3;if(n>=1400&&o.castShadow&&!o.isInstancedMesh&&!o.userData.sw&&!g.morphAttributes.position)for(const e of steps(g))if(!S.has(e)){S.add(e);L.push(e)}});if(!L.length)return;
  for(const g of L){const d=new T.Mesh(g,HID);d.frustumCulled=false;S1.children.push(d)}R.render(S1,cam);S1.children.length=0;
  for(const g of L){DONE.add(g);if(Object.keys(g.morphAttributes).length)continue;for(const k in g.attributes){const a=g.attributes[k];if(k=='position'||!a.array||a.version>0||a.isInterleavedBufferAttribute||a.isInstancedBufferAttribute||a.usage!==T.StaticDrawUsage)continue;mb.n+=a.array.byteLength/1048576;a.array=null}}}
