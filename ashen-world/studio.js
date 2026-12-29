import {portrait} from './js/portrait.js?v=3604';
import * as T from './js/three.module.min.js';
const $=id=>document.getElementById(id),msg=$('msg'),r=new T.WebGLRenderer({antialias:true}),s=new T.Scene(),cam=new T.OrthographicCamera(-.32,.32,.18,-.18,.01,5);
cam.position.z=1;r.setSize(1100,619,false);r.setClearColor(0x1a2128);$('view').append(r.domElement);
s.add(new T.HemisphereLight(0xfff4ed,0x8f98ab,1.4));const light=new T.DirectionalLight(0xffe2bb,2);light.position.set(-2,3,3);s.add(light);
const mat=new T.MeshStandardMaterial({color:0xb6a899,roughness:.78,side:T.DoubleSide});
let name,d,g,base,angle=0,seq=0;
const sliders=['กราม','ความนูนแก้ม','คางยื่น','สันจมูก','โหนกแก้มกว้าง','ความยาวคาง','ปีกจมูก','ระดับปลายจมูก','ความกว้างปาก','ระดับปาก','ริมฝีปากนูน','ความกว้างคาง'].map(t=>{let row=document.createElement('div');row.innerHTML=t+'<output>0</output> <input type=range min=-6 max=6 step=.1 value=0>';$('controls').append(row);let x=row.querySelector('input');x.oninput=()=>{compare=false;draw()};return x});
const vals=()=>sliders.map(x=>+x.value);
let compare=false;
$('front').onclick=()=>{angle=0;render()};$('side').onclick=()=>{angle=.785;render()};
$('compare').onclick=()=>{compare=!compare;draw()};
function draw(){if(!g)return;$('compare').textContent=compare?'แสดงหน้าที่ปรับ':'สลับดูหน้าเดิม';sliders.forEach(x=>x.previousElementSibling.value=x.value);g.attributes.position.array.set(base);g.attributes.position.needsUpdate=true;g.userData.portrait=false;if(!compare)portrait(name,[[d.part,g]],d.bones,1,vals());g.computeVertexNormals();render()}
function render(){for(let o of s.children)if(o.isMesh)o.rotation.y=angle;r.render(s,cam)}
r.domElement.onpointermove=e=>{if(e.buttons){angle=Math.max(-1.1,Math.min(1.1,angle+e.movementX*.012));render()}};
function set(v){compare=false;sliders.forEach((x,i)=>x.value=v?.[i]??0);draw()}
async function load(){
const id=++seq;$('ref').hidden=true;$('ref').removeAttribute('src');name=$('hero').value.toLowerCase();g=null;$('save').disabled=true;
msg.textContent="กำลังโหลดโมเดล…";const res=await fetch('chr/'+name+'.json?v=2990'),data=await res.json();if(id!==seq)return;
d=data;const buf=Uint8Array.from(atob(d.geo),c=>c.charCodeAt(0)).buffer;
let hy=0;const mkG=m=>{const g=new T.BufferGeometry(),P=new Uint16Array(buf,m.P,m.v*3),p=new Float32Array(m.v*3);for(let i=0;i<p.length;i++)p[i]=P[i]*m.s[i%3]+m.lo[i%3];const U=new Uint16Array(buf,m.U,m.v*2),u=new Float32Array(m.v*2);for(let i=0;i<u.length;i++)u[i]=U[i]*m.us[i%2]+m.uo[i%2];
    g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(buf,m.N,m.v*4),4,true));g.setAttribute('uv',new T.BufferAttribute(u,2));g.setAttribute('skinIndex',new T.BufferAttribute(new Uint8Array(buf,m.J,m.v*4),4));g.setAttribute('skinWeight',new T.BufferAttribute(new Uint8Array(buf,m.W,m.v*4),4,true));g.setIndex(new T.BufferAttribute(m.q==2?new Uint16Array(buf,m.I,m.i):new Uint32Array(buf,m.I,m.i),1));g.computeTangents();g.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),4);for(let i=1;i<p.length;i+=3)if(p[i]>hy)hy=p[i];return[m.t,g]};d.geo=null;
for(let o of [...s.children])if(o.isMesh){o.geometry.dispose();s.remove(o)}
d.part=d.meshes.some(m=>m.t==='face')?'face':'rf';
const cy={nyx:1.59,mekha:1.68,krieng:1.66,vex:1.62,kael:1.68}[name];
for(let m of d.meshes.filter(m=>[d.part,'eye'].includes(m.t))){
const geo=mkG(m)[1];geo.deleteAttribute('normal');geo.computeVertexNormals();
for(let side of [-1,1]){let a=side===1?geo.clone():geo;if(side===1&&m.t===d.part){g=a;base=g.attributes.position.array.slice()}
let o=new T.Mesh(a,mat);o.position.set(side*.155,-cy,0);s.add(o)}}
set(JSON.parse(localStorage.getItem('ashenFace2.'+name)));$('save').disabled=false;msg.textContent='พร้อมปรับ '+name.toUpperCase()}
function start(){load().catch(()=>msg.textContent='โหลดโมเดลไม่ได้ ลองเปลี่ยนตัวละครหรือรีเฟรช')} $('hero').onchange=start;start();
$('save').onclick=()=>{localStorage.setItem('ashenFace2.'+name,JSON.stringify(vals()));msg.textContent='บันทึกแล้ว กดกลับเข้าเกมเพื่อใช้ใบหน้าใหม่'};
$('reset').onclick=()=>{set();msg.textContent='คืนรูปทรงต้นฉบับในภาพตัวอย่าง กดบันทึกเพื่อยืนยัน'};
let ai;
$('photo').onchange=async e=>{
const file=e.target.files[0];if(!file||!g)return;e.target.value='';$('save').disabled=$('hero').disabled=$('photo').disabled=true;
try{msg.textContent='กำลังอ่านใบหน้า…';let im=await createImageBitmap(file),c=document.createElement('canvas'),k=Math.min(1,1024/Math.max(im.width,im.height));c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);im.close();
if(!ai){ai=new FaceMesh({locateFile:f=>new URL('ai/'+f,location.href).href});ai.setOptions({maxNumFaces:2,minDetectionConfidence:.55})}
let faces;ai.onResults(a=>faces=a.multiFaceLandmarks);await ai.send({image:c});
if(faces?.length!==1){msg.textContent='ตรวจไม่พบใบหน้าเดียว ลองรูปหน้าตรงที่ชัดขึ้น';return}
const p=faces[0],dist=(i,j)=>Math.hypot((p[i].x-p[j].x)*c.width,(p[i].y-p[j].y)*c.height),w=dist(234,454);
if(Math.abs(dist(1,234)-dist(1,454))>.18*w){msg.textContent='กรุณาใช้ภาพที่หันหน้าตรง';return}
const ctx=c.getContext('2d');ctx.fillStyle='#5bffdc';for(const point of p)ctx.fillRect(point.x*c.width,point.y*c.height,Math.max(1,w/100),Math.max(1,w/100));
$('ref').src=c.toDataURL('image/jpeg',.82);$('ref').hidden=false;
set([(dist(172,397)/w-.77)*44,(dist(123,352)/w-.89)*50,(dist(17,152)/w-.22)*55,(dist(168,2)/w-.31)*44,
(dist(116,345)/w-.91)*55,(dist(0,152)/w-.34)*48,
(dist(98,327)/w-.24)*68,(.13-dist(1,0)/w)*54,
(dist(61,291)/w-.36)*54,(.15-dist(2,13)/w)*52,
(dist(0,17)/w-.116)*51,(dist(148,377)/w-.31)*44].map(x=>Math.max(-5,Math.min(5,x)).toFixed(1)));
msg.textContent='อ่านได้ '+p.length+' จุด • แปลงเป็น 12 ค่าประมาณ ปรับเพิ่มได้ก่อนบันทึก'
}catch(err){console.error(err);msg.textContent='อ่านภาพไม่ได้ ลองใช้ JPG หรือ PNG'}finally{$('save').disabled=$('hero').disabled=$('photo').disabled=false}}
