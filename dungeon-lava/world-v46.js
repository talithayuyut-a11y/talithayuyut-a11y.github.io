/* Dungeon Lava V46 world module: NOMAD Citadel, town gates, dungeon gates, travel
   and city quests. `data` is the manifest: plain, serialisable, stable string IDs,
   so another game can read it later. Nothing here syncs saves between games.
   Existing town indexes, boss kinds and coordinates are referenced, never changed. */
window.NomadWorld=(()=>{
'use strict';
const data=Object.freeze({
 schema:'nomad.world/1',game:'dungeon-lava',world:'blognor',units:'world-xz',
 cities:[
  {id:'city.citadel',name:'NOMAD Citadel',th:'มหานครโนแมด',icon:'🏰',x:-7,z:8,r:12,safe:true,music:'citadel'},
  {id:'city.sakura',town:0,name:'เมืองซากุระ',icon:'🌸',x:-48,z:-48,safe:true,color:0xf46aab,theme:'ไม้แดง เจดีย์ กลีบซากุระ'},
  {id:'city.sunflower',town:1,name:'เมืองทานตะวัน',icon:'🌻',x:-30,z:-9,safe:true,color:0xffb548,theme:'กังหัน ทุ่งดอกไม้ แสงแดดเย็น'},
  {id:'city.pumpkin',town:2,name:'เมืองฟักทองแดง',icon:'🎃',x:4,z:-12,safe:true,color:0xff601b,theme:'ต้นโคมฟักทอง ใบไม้แดง'},
  {id:'city.crystal',town:3,name:'เมืองหิมะคริสตัล',icon:'❄️',x:14,z:10,safe:true,color:0x61e3ff,theme:'ยอดน้ำแข็ง วงแหวนออโรรา'}],
 // R7 frontier sites. Original city, gate, portal, NPC and quest IDs are retained.
 frontiers:[
  {id:'frontier.bloom',name:'ป่าวิญญาณบุปผา',short:'ป่าบุปผา',icon:'🌸',x:-80,z:-39,color:0xde83a3,entry:[-69,-39],camps:[
   {x:-83,z:-51,kinds:['frontier_bloomwraith','frontier_bloomwraith','goblin']},
   {x:-83,z:-27,kinds:['frontier_mossgoblin','frontier_bloomwraith']}]},
  {id:'frontier.hive',name:'หุบเขารวงทอง',short:'หุบเขารวงทอง',icon:'🌻',x:-42,z:-80,color:0xffc954,entry:[-42,-69],camps:[
   {x:-54,z:-84,kinds:['frontier_pollenmushroom','frontier_pollenmushroom','mushroom']},
   {x:-29,z:-84,kinds:['frontier_thornent','frontier_pollenmushroom']}]},
  {id:'frontier.dusk',name:'สันเขาเงาสนธยา',short:'เงาสนธยา',icon:'🍂',x:11,z:-80,color:0xe29567,entry:[11,-69],entryHeight:5,camps:[
   {x:-1,z:-84,kinds:['frontier_ashskeleton','frontier_ashskeleton','skeleton']},
   {x:23,z:-84,kinds:['frontier_rustbat','frontier_ashskeleton']}]},
  {id:'frontier.ice',name:'ช่องเขาออโรรา',short:'ออโรรา',icon:'❄️',x:56,z:-80,color:0x93e6f4,entry:[56,-69],entryHeight:5,camps:[
   {x:44,z:-84,kinds:['frontier_crystalram','frontier_crystalram','icegolem']},
   {x:67,z:-84,kinds:['frontier_aurorawitch','frontier_crystalram']}]},
  {id:'frontier.ash',name:'แอ่งอสูรเถ้าถ่าน',short:'เถ้าถ่าน',icon:'🌋',x:80,z:31,color:0xf69c4c,entry:[69,31],camps:[
   {x:83,z:18,kinds:['frontier_basalhound','frontier_basalhound','firewolf']},
   {x:83,z:44,kinds:['frontier_obsidianknight','frontier_basalhound']}]}
 ],
 districts:[
  {id:'district.keep',city:'city.citadel',name:'ปราสาทกลาง',icon:'👑',deg:270},{id:'district.guild',city:'city.citadel',name:'กิลด์นักผจญภัย',icon:'⚔️',deg:234},
  {id:'district.temple',city:'city.citadel',name:'วิหารแสง',icon:'✨',deg:207},{id:'district.inn',city:'city.citadel',name:'โรงเตี๊ยม',icon:'🍺',deg:306},
  {id:'district.smith',city:'city.citadel',name:'โรงตีเหล็ก',icon:'⚒️',deg:333},{id:'district.market',city:'city.citadel',name:'ย่านตลาด',icon:'🛒',deg:45},
  {id:'district.station',city:'city.citadel',name:'สถานีเดินทาง',icon:'🌀',deg:134},{id:'district.houses',city:'city.citadel',name:'ย่านบ้านพัก',icon:'🏠',deg:60}],
 dungeons:[
  {id:'dungeon.sakura_garden',name:'สวนซากุระต้องสาป',icon:'🌸',boss:'g_sakura',town:0,x:-27,z:-48},{id:'dungeon.sun_field',name:'ทุ่งสุริยะแผดเผา',icon:'☀️',boss:'g_sun',town:1,x:-48,z:1},
  {id:'dungeon.pumpkin_yard',name:'ลานหุ่นไล่กาเพลิง',icon:'🎃',boss:'g_pumpkin',town:2,x:23,z:-29},{id:'dungeon.frost_hall',name:'โถงเยติเยือกแข็ง',icon:'❄️',boss:'g_yeti',town:3,x:42,z:18},
  {id:'dungeon.lava_castle',name:'ปราสาทมัลกราธ',icon:'🌋',boss:'boss',town:null,x:51,z:53}],
 portals:[
  {id:'portal.hub.sakura',from:'city.citadel',to:'city.sakura',deg:164,chapter:0},{id:'portal.hub.sunflower',from:'city.citadel',to:'city.sunflower',deg:149,chapter:1},
  {id:'portal.hub.pumpkin',from:'city.citadel',to:'city.pumpkin',deg:134,chapter:2},{id:'portal.hub.crystal',from:'city.citadel',to:'city.crystal',deg:119,chapter:3},
  {id:'portal.hub.lava',from:'city.citadel',to:'dungeon.lava_castle',deg:104,chapter:4},
  {id:'portal.sakura.hub',from:'city.sakura',to:'city.citadel'},{id:'portal.sunflower.hub',from:'city.sunflower',to:'city.citadel'},{id:'portal.pumpkin.hub',from:'city.pumpkin',to:'city.citadel'},{id:'portal.crystal.hub',from:'city.crystal',to:'city.citadel'}],
 npcs:[
  {id:'npc.citadel.guildmaster',rig:'n_commander',name:'หัวหน้ากิลด์อาเรส',role:'กิลด์นักผจญภัย',act:'board46',deg:234,r:6.3,line:'ยินดีต้อนรับสู่มหานคร ดูงานบนกระดานได้เลย'},
  {id:'npc.citadel.smith',rig:'n_smith',name:'ช่างเหล็กโบรุน',role:'โรงตีเหล็ก',act:'craft',deg:333,r:6.4,line:'เอาเขาปีศาจกับหินรูนมา ข้าจะตีของดีให้'},
  {id:'npc.citadel.potion',rig:'n_alchemist',name:'แม่ค้ายามีร่า',role:'ร้านยา',act:'shop',deg:28,r:6.4,line:'ยาแดงยาฟ้าครบ ก่อนลงดันเจียนอย่าลืมพกไป'},
  {id:'npc.citadel.gear',rig:'n_guild',name:'พ่อค้าเกราะดอว์น',role:'ร้านอุปกรณ์',act:'storage',deg:48,r:6.6,line:'มาจัดอุปกรณ์ในคลังให้เข้ามือกันเถอะ'},
  {id:'npc.citadel.exchange',rig:'n_gem',name:'นายแลกแร่ซิลวา',role:'แลกเปลี่ยน',act:'exchange',deg:68,r:6.6,line:'เขาปีศาจหรือหินรูน ข้ารับแลกเป็นคริสตัล'},
  {id:'npc.citadel.innkeeper',rig:'n_healer',name:'เจ้าของโรงเตี๊ยมลูน่า',role:'โรงเตี๊ยม',act:'heal',deg:306,r:6.3,line:'พักให้หายเหนื่อยก่อนนะ คืนนี้ข้าเลี้ยง'},
  {id:'npc.citadel.priest',rig:'n_priestess',name:'นักบวชเอเดล',role:'วิหารแสง',act:'title',deg:207,r:6.4,line:'แสงจดจำทุกการเดินทางของพวกเจ้า'},
  {id:'npc.citadel.travel',rig:'n_portal',name:'นายสถานีเควิน',role:'สถานีเดินทาง',act:'map46',deg:134,r:6.2,line:'อยากไปไหน เลือกจุดหมายบนแผนที่ได้เลย'}],
 quests:[
  {id:'quest.citadel.arrival',name:'ประตูสู่มหานคร',giver:'npc.citadel.guildmaster',on:'talk:npc.citadel.guildmaster',need:1,text:'คุยกับหัวหน้ากิลด์อาเรส',gold:200,items:{gem:5}},
  {id:'quest.citadel.supplies',name:'เสบียงให้ยาม',giver:'npc.citadel.guildmaster',deliver:{horn:5},text:'ล่าอิมป์แล้วนำเขาปีศาจ 5 ชิ้นมาส่ง',gold:300,items:{red:3}},
  {id:'quest.citadel.forge',name:'ไฟในเตาไม่เคยดับ',giver:'npc.citadel.smith',on:'craft',need:1,text:'คราฟต์ของที่โรงตีเหล็ก 1 ชิ้น',gold:300,items:{gem:8}},
  {id:'quest.citadel.scout',name:'สำรวจปากทางดันเจียน',giver:'npc.citadel.travel',on:'gate',unique:true,need:3,text:'ไปถึงประตูดันเจียน 3 แห่ง',gold:500,items:{rune:5}},
  {id:'quest.citadel.guardian',name:'ผู้พิชิตดันเจียน',giver:'npc.citadel.guildmaster',on:'boss',need:1,text:'ล้มบอสดันเจียนตัวใดก็ได้ 1 ตัว',gold:900,items:{gem:15}}]
});
const hub=data.cities[0],RAD=Math.PI/180;
const polar=(d,r)=>[hub.x+Math.cos(d*RAD)*r,hub.z+Math.sin(d*RAD)*r];
const inHub=(x,z,pad=0)=>Math.hypot(x-hub.x,z-hub.z)<hub.r+pad;
const seg=(x,z,a,b)=>{const dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz)));return Math.hypot(x-a.x-dx*t,z-a.z-dz*t)};
const ends=[...data.cities.slice(1),data.dungeons[4]];
/* R7: outer plateaus and connected roads only beyond the old square. Each
   camp is a dry, walkable clearing with enough margin for the full spawn pack. */
const legacy=(x,z)=>x>=-70&&x<70&&z>=-70&&z<70;
const frontierAt=(x,z)=>!legacy(x,z)?data.frontiers.find(f=>Math.hypot(x-f.x,z-f.z)<23)||null:null;
function frontierGround(x,z,h){
 if(legacy(x,z))return null;
 for(const f of data.frontiers){
  const e={x:f.entry[0],z:f.entry[1]},d=Math.hypot(x-f.x,z-f.z);
  let road=seg(x,z,e,f),near=Infinity;
  for(const p of f.camps){road=Math.min(road,seg(x,z,f,p));near=Math.min(near,Math.hypot(x-p.x,z-p.z))}
  const k=Math.max(Math.max(0,Math.min(1,(5.2-road)/3)),Math.max(0,Math.min(1,(10-near)/3.0)),Math.max(0,Math.min(1,(6.3-d)/2.3)));
  // Existing northern cliff entries were level 5. Descend one unit per
  // tile rather than cutting a two-block step into the old border.
  const rise=(f.entryHeight||3)-3,remaining=Math.max(0,rise-Math.max(1,Math.floor(Math.hypot(x-e.x,z-e.z))-1)),roadLevel=3+remaining;
  if(k>0)return{h:Math.round(h+(roadLevel-h)*k),kind:road<2.0?'path':null,safe:road<3.8||near<8.5||d<5,cleared:road<3.5||near<7.6||d<5.1}
 }
 return null;
}
/* ground(x,z,h): terrain the generator should use here, or null to leave it alone */
function ground(x,z,h){
 const frontier=frontierGround(x,z,h);if(frontier)return frontier;
 const d=Math.hypot(x-hub.x,z-hub.z);
 if(d<hub.r+1.5)return{h:2,kind:d<2.4?'inlay':d<5.2?(Math.abs(d-4.9)<.5?'inlay':'plaza'):(Math.min(Math.abs(x-hub.x),Math.abs(z-hub.z))<1.6||Math.abs(d-6.6)<.8)?'road':'paving'};
 const near=Math.min(h,2+Math.floor(d-hub.r-1));
 for(const e of ends)if(seg(x,z,hub,e)<1.05)return{h:near,kind:'path'};
 return near<h?{h:near,kind:null}:null;
}
/* ---------------- everything below runs once the game has built its scene ---------------- */
function install(G){
 const {THREE,scene,S,TOWNS,packs,gY}=G,groups=[],spots=[],labels=[];
 function batch(cx,cy,cz){
  const root=new THREE.Group(),lists=[[],[]],o=new THREE.Object3D();root.position.set(cx,cy,cz);
  const at=(px,pz,yaw)=>(x,y,z,w,h,d,col,lit,tilt=0,turn=0)=>{const c=Math.cos(yaw),s=Math.sin(yaw);o.position.set(px+x*c+z*s,y,pz-x*s+z*c);o.rotation.set(0,yaw+turn,tilt);o.scale.set(w,h,d);o.updateMatrix();lists[lit?1:0].push([o.matrix.clone(),col])};
  return{root,at,done(){lists.forEach((l,i)=>{if(!l.length)return;const m=new THREE.InstancedMesh(!i&&G.NR5?G.NR5.batch(G.BOX,l):G.BOX,i?new THREE.MeshBasicMaterial():G.NR5?G.NR5.material(new THREE.MeshLambertMaterial(),'instance',1.2):new THREE.MeshLambertMaterial({map:G.STONE}),l.length),c=new THREE.Color();l.forEach(([mx,col],k)=>{m.setMatrixAt(k,mx);m.setColorAt(k,c.setHex(col))});m.castShadow=!i;m.receiveShadow=!i;m.frustumCulled=false;root.add(m)});scene.add(root);groups.push({root,x:cx,z:cz})}};
 }
 function label(icon,text,sub,color,x,y,z,w=3.4){
  const c=document.createElement('canvas');c.width=512;c.height=150;const g=c.getContext('2d'),hex='#'+color.toString(16).padStart(6,'0');
  g.fillStyle='rgba(16,11,20,.88)';g.strokeStyle=hex;g.lineWidth=6;g.beginPath();if(g.roundRect)g.roundRect(5,5,502,140,22);else g.rect(5,5,502,140);g.fill();g.stroke();
  g.textBaseline='middle';g.font='64px system-ui';g.textAlign='center';g.fillText(icon,62,76);g.textAlign='left';g.fillStyle='#fff3dc';let fs=44;do{g.font='700 '+fs+'px "Noto Sans Thai",system-ui,sans-serif'}while(g.measureText(text).width>380&&--fs>22);g.fillText(text,114,sub?54:76);
  if(sub){g.fillStyle=hex;g.font='600 32px "Noto Sans Thai",system-ui,sans-serif';g.fillText(sub,114,106)}
  w*=1.18;const t=new THREE.CanvasTexture(c);t.minFilter=THREE.LinearMipmapNearestFilter;t.anisotropy=4;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,fog:false}));s.scale.set(w,w*150/512,1);s.position.set(x,y,z);s.renderOrder=5;scene.add(s);labels.push(s);return s;
 }
 const ROCK=0x776e84,DARK=0x4b4456,GOLD=0xe0ad4c,FIRE=0xff7a22,WOOD=0x7d5538,PALE=0xc9c0b4;
 // -------- the Citadel --------
 (()=>{
  const b=batch(hub.x,2,hub.z),P=(deg,r)=>{const a=deg*RAD;return b.at(Math.cos(a)*r,Math.sin(a)*r,Math.atan2(-Math.cos(a),-Math.sin(a)))},C=b.at(0,0,0);
  // curtain wall: tall behind, low on the camera side, open at three gates
  for(let i=0;i<72;i++){const d=i*5,open=[0,90,180].some(g=>Math.abs((d-g+540)%360-180)<9);if(open)continue;const south=d>12&&d<168,h=south?1.05:2.5,p=P(d,hub.r);p(0,h/2,0,1.12,h,.7,i%2?ROCK:DARK);if(i%2)p(0,h+.17,0,.5,.34,.74,ROCK);if(i%6===3)p(0,h*.6,.38,.16,.4,.06,FIRE,1)}
  for(const [g,h] of [[0,3.4],[90,2.1],[180,3.4]])for(const s of [-11,11]){const p=P(g+s,hub.r);for(let k=0;k<4;k++)p(0,h*(k+.5)/4,0,1.5-k*.08,h/4+.02,1.5-k*.08,k%2?DARK:ROCK);p(0,h+.12,0,1.7,.24,1.7,GOLD);p(0,h+.5,0,.5,.55,.5,FIRE,1);p(0,h*.55,.79,.55,1,.06,0xa3292c)}
  // keep: the landmark seen from every gate
  const k=P(270,8.9);k(0,1.9,-.6,5.6,3.8,2.6,ROCK);k(0,4.6,-.8,3.4,2.2,2.1,DARK);k(0,6.5,-.9,1.9,2,1.6,ROCK);
  for(let i=0;i<5;i++)k(0,7.6+i*.34,-.9,1.9-i*.38,.36,1.6-i*.32,0x8a2d2a);k(0,9.7,-.9,.1,1.1,.1,GOLD);k(.36,10,-.9,.7,.42,.05,FIRE,1);
  for(const s of [-1,1]){for(let i=0;i<6;i++)k(s*3,.5+i*.9,-.4,1.35-i*.05,.92,1.35-i*.05,i%2?DARK:ROCK);for(let i=0;i<4;i++)k(s*3,5.6+i*.32,-.4,1.3-i*.32,.34,1.3-i*.32,0x8a2d2a);k(s*3,3.4,.3,.3,.9,.06,FIRE,1);k(s*1.7,2.3,.74,.75,2.3,.05,0xa3292c);k(s*1.7,2.6,.78,.3,.3,.04,GOLD,1)}
  k(0,1.15,.72,1.5,2.3,.12,0x2a2027);k(0,1.1,.8,1.05,1.9,.05,FIRE,1);k(0,4.7,.28,.9,.9,.05,0xffc35c,1);for(let i=0;i<3;i++)k(0,.12+i*.1,1.5-i*.3,2.4-i*.3,.2,.4,PALE);
  // service buildings: same footprint, different silhouette, roof and sign
  const house=(p,w,h,wall,roof,win)=>{p(0,h/2,0,w,h,2,wall);for(const s of [-1,1])p(s*w*.5,h/2,1,.16,h,.16,WOOD);for(let i=0;i<4;i++)p(0,h+.15+i*.28,0,w+.5-i*(w+.3)/4,.3,2.5-i*.12,roof);p(0,.6,1.02,.7,1.2,.06,0x2c1d18);for(const s of [-1,1])p(s*w*.31,h*.58,1.02,.42,.5,.05,win,1)};
  const guild=P(234,8.9);house(guild,3.7,2.3,0x5d6b86,0x31507d,0xffcf70);guild(0,3.9,.9,.14,1.6,.14,GOLD,0,.785);guild(0,3.9,.95,.14,1.6,.14,GOLD,0,-.785);guild(-1.5,2.2,1.2,.6,1.5,.04,0x31507d);guild(1.5,2.2,1.2,.6,1.5,.04,0x31507d);
  const temple=P(207,9);temple(0,.15,0,3.8,.3,2.8,PALE);for(const x of [-1.5,-.5,.5,1.5])temple(x,1.45,1,.3,2.4,.3,PALE);temple(0,1.4,-.3,3.1,2.3,1.6,0xa59c94);for(let i=0;i<4;i++)temple(0,2.8+i*.26,0,3.9-i*.95,.28,2.7-i*.2,PALE);temple(0,4.3,0,.5,.5,.5,0x9fe8ff,1,.785,.785);temple(0,1.3,.55,.9,1.7,.05,0x9fe8ff,1);
  const inn=P(306,8.9);house(inn,3.7,2.6,0x9a7350,0x7b3d26,0xffb54a);inn(1.3,4,-.4,.5,1.2,.5,DARK);inn(1.3,4.7,-.4,.36,.2,.36,FIRE,1);inn(-1.6,2,1.4,.1,.1,.8,WOOD);inn(-1.6,1.6,1.7,.4,.5,.34,GOLD);for(const s of [-1,1])inn(s*1.2,.34,1.6,.5,.68,.5,WOOD);
  const smith=P(333,8.9);house(smith,3.4,1.9,DARK,0x3b343f,FIRE);smith(-1,3.3,-.3,.9,2.4,.9,ROCK);smith(-1,4.6,-.3,.6,.2,.6,FIRE,1);smith(.9,.45,1.7,.9,.3,.42,0x9aa2ad);smith(.9,.2,1.7,.4,.4,.3,DARK);smith(-.9,.4,1.6,.9,.8,.7,DARK);smith(-.9,.84,1.6,.66,.1,.5,FIRE,1);
  // market stalls and the housing lane behind them
  [[28,0xb8393c,0xff6f8d],[48,0x3d6fa8,0xcfd9e6],[68,0x7a4aa0,0xc58aff]].forEach(([d,c,goods])=>{const p=P(d,8);for(const x of [-1,1])for(const z of [-.6,.6])p(x,.9,z,.1,1.8,.1,WOOD);for(let i=0;i<6;i++)p(-1.05+i*.42,1.9-(i%2)*.02,.1,.42,.1,1.7,i%2?PALE:c,0,0);p(0,.45,.45,2.1,.9,.5,WOOD);for(let i=0;i<5;i++)p(-.8+i*.4,1.02,.45,.22,.24+i%2*.12,.22,goods,i%2)});
  [18,38,58,76].forEach((d,i)=>{const p=P(d,10.5);p(0,.7,0,1.8,1.4,1.3,[0x9a7f66,0x8a6e74,0x7d8a76,0x94856a][i]);for(let j=0;j<3;j++)p(0,1.5+j*.24,0,2-j*.6,.26,1.6-j*.1,[0x7b3d26,0x4b3f6a,0x3f5e4c,0x7a5a2c][i]);p(.4,.8,.67,.34,.4,.05,0xffc56a,1);p(-.4,.5,.67,.42,1,.05,0x3a251c)});
  // travel station: five coloured arches
  for(const q of data.portals.slice(0,5)){const e=ends.find(v=>v.id===q.to),col=e.color||0xff3a18,p=P(q.deg,9);for(const s of [-1,1]){p(s*.78,1.1,0,.32,2.2,.5,ROCK);p(s*.78,2.3,0,.42,.2,.6,GOLD)}p(0,2.5,0,2.1,.32,.55,DARK);p(0,1.12,0,1.22,2.1,.06,col,1);p(0,.08,.7,1.7,.12,.9,PALE)}
  // plaza: lava-crystal fountain, lamps, benches, quest board
  for(let i=0;i<16;i++){const a=i*Math.PI/8;C(Math.cos(a)*1.75,.24,Math.sin(a)*1.75,.62,.48,.36,PALE,0,0,-a+Math.PI/2)}for(let i=0;i<12;i++){const a=i*Math.PI/6;C(Math.cos(a)*1.05,.2,Math.sin(a)*1.05,.6,.1,.6,0x57c8e8,1,0,-a)}
  C(0,.9,0,.7,1.8,.7,DARK);C(0,2.3,0,.5,1.5,.5,FIRE,1,0,.785);C(0,3.2,0,.26,.6,.26,0xffd38a,1,0,.785);for(const s of [-1,1])C(s*.45,1.7,0,.2,.9,.2,FIRE,1,-s*.5,.785);
  for(let i=0;i<8;i++){const p=P(22.5+i*45,5.7);p(0,.95,0,.14,1.9,.14,DARK);p(0,2.02,0,.34,.42,.34,0xffc877,1);p(0,2.3,0,.5,.12,.5,DARK)}
  const q=b.at(2.9,-2.9,-.785);for(const s of [-1,1])q(s*.85,.8,0,.14,1.6,.14,WOOD);q(0,1.15,0,1.8,1,.1,0x5c3e2b);q(0,1.78,0,2.1,.16,.4,0x7b3d26);for(let i=0;i<6;i++)q(-.6+(i%3)*.58,1.35-(i>2)*.44,.07,.4,.32,.03,i===1?0xffd98a:PALE);
  b.done();
  const L=new THREE.PointLight(0xff8a3c,1.5,17,2);L.position.set(hub.x,5,hub.z);scene.add(L);
  for(const d of data.districts){if(d.id==='district.houses'||d.id==='district.station')continue;const [x,z]=polar(d.deg,d.id==='district.station'?10.3:d.id==='district.market'?9.6:8.6);label(d.icon,d.name,null,0xe0ad4c,x,2+({'district.keep':8.4,'district.guild':5.4,'district.temple':5.6,'district.inn':5.4,'district.smith':5.4}[d.id]||3.7),z,d.id==='district.keep'?4:3)}
  for(const [d,t] of [[0,'→ เมืองหิมะ · แดนลาวา'],[90,'↓ ทุ่งใบไม้ร่วง'],[180,'← เมืองทานตะวัน']]){const [x,z]=polar(d,hub.r);label('🏰','ประตู NOMAD Citadel',t,0xffc877,x,2+(d===90?3.2:4.5),z,3.2)}
  spots.push({id:'board.citadel',x:hub.x+2.9,z:hub.z-2.9,r:2.1,text:'📜 กระดานเควสต์',go:()=>board()});
 })();
 // -------- a themed gate, landmark and return portal for each existing town --------
 data.cities.slice(1).forEach(t=>{
  const T=TOWNS[t.town],col=t.color,lx=T.x+9.6,lz=T.z,ly=gY(lx,lz),b=batch(T.x,2,T.z),g=b.at(0,8.7,Math.PI),k=b.at(9.6,0,-Math.PI/2),u=ly-2;
  for(const s of [-1,1]){g(s*1,1.2,0,.36,2.4,.5,[0xa3293a,0x8a6a40,0x7a3524,0x8fb4cc][t.town]);g(s*1,2.5,0,.5,.2,.64,GOLD)}g(0,2.72,0,2.7,.3,.56,[0xa3293a,0x8a6a40,0x7a3524,0x8fb4cc][t.town]);g(0,1.2,0,1.6,2.3,.06,0xffa24a,1);g(0,.07,.7,2,.1,.9,PALE);
  if(t.town===0)for(let i=0;i<4;i++){k(0,u+.8+i*1.5,0,2.3-i*.38,1.2,2.3-i*.38,0x9d2b38);k(0,u+1.55+i*1.5,0,3.3-i*.5,.2,3.3-i*.5,0x3c3a4a);for(const s of [-1,1])k(s*(1.5-i*.24),u+1.36+i*1.5,1.5-i*.24,.2,.3,.2,0xffb0cf,1)}
  if(t.town===1){k(0,u+2.2,0,.4,4.4,.4,0x4f7a35);for(let i=0;i<14;i++){const a=i*Math.PI/7;k(Math.cos(a)*1.35,u+5+Math.sin(a)*1.35,0,.62,.5,.24,0xffb12c,1,a)}k(0,u+5,.05,1.5,1.5,.4,0x5a3416);k(0,u+5,.3,.7,.7,.1,0x8a5526);for(const s of [-1,1])k(s*.8,u+1.8,0,1.3,.2,.6,0x4f7a35,0,s*.5);k(0,u+.2,0,3,.4,3,0x8a6a40)}
  if(t.town===2){for(let i=0;i<5;i++)k(Math.sin(i)*.15,u+.6+i*1.1,0,.95-i*.13,1.2,.95-i*.13,0x5a3a30);for(let i=0;i<7;i++){const a=i*.9,x=Math.cos(a)*1.9,z=Math.sin(a)*1.9;k(x*.55,u+4.6+(i%2)*.5,z*.55,1.6,.16,.16,0x5a3a30,0,0,-a);k(x,u+3.9+(i%2)*.4,z,.06,.8,.06,0x2c1d18);k(x,u+3.3+(i%2)*.4,z,.72,.6,.72,0xe0581c);k(x,u+3.3+(i%2)*.4,z+.37,.4,.2,.04,0xffd040,1)}}
  if(t.town===3){for(let i=0;i<6;i++)k(0,u+.7+i*1.15,0,1.5-i*.22,1.3,1.5-i*.22,i%2?0x9fd8f2:0x6fb6e0,i%2,0,i*.26);for(let i=0;i<18;i++){const a=i*Math.PI/9;k(Math.cos(a)*2,u+4.2+Math.sin(a)*.5,Math.sin(a)*2,.5,.12,.3,i%2?0x8ffff0:0xc79dff,1,0,-a)}for(const s of [-1,1])k(s*1.6,u+.9,.6,.4,1.8,.4,0xbdeaff,1,-s*.25,.785)}
  b.done();
  label(t.icon,t.name,'พอร์ทัลสู่ NOMAD Citadel',col,T.x,5.9,T.z+8.7,3.3);
  spots.push({id:'portal.'+t.id.split('.')[1]+'.hub',x:T.x,z:T.z+8.7,r:2.3,text:'🌀 ไป NOMAD Citadel',go:()=>travel(hub.x,hub.z+3.4,'NOMAD Citadel')});
 });
 // -------- dungeon gates: where the safe road ends --------
 const gates=data.dungeons.map(d=>{
  const from=d.town==null?hub:TOWNS[d.town],a=Math.atan2(from.z-d.z,from.x-d.x),R=d.town==null?10.4:9.4,x=d.x+Math.cos(a)*R,z=d.z+Math.sin(a)*R,y=gY(x,z);
  const pack=packs.find(p=>d.boss==='boss'?p.boss:p.guard===d.town+1),b=batch(x,y,z),p=b.at(0,0,Math.atan2(Math.cos(a),Math.sin(a)));
  for(const s of [-1,1]){for(let i=0;i<4;i++)p(s*1.7,.5+i*.95,0,.95-i*.08,1,.95-i*.08,i%2?0x3c3444:0x5b4f66);p(s*1.7,4.2,0,.4,.6,.4,0xff3a18,1);for(let i=0;i<4;i++)p(s*(2.6+i*.8),.55+(i%2)*.15,-.2,.22,1.1+(i%2)*.3,.22,0x3c3444)}
  p(0,3.5,0,4.3,.55,.8,0x3c3444);p(0,4.05,0,1.1,.7,.5,0xd9d0c4);for(const s of [-1,1])p(s*.25,4.1,.27,.22,.2,.04,0xff3a18,1);for(let i=0;i<5;i++)p(-1+i*.5,3.05-(i%2)*.14,0,.16,.45,.16,0xd9d0c4);
  for(let i=0;i<4;i++)p(0,.05,1.2+i*.8,2.6,.05,.18,0xff3a18,1);b.done();
  const s=label(d.icon,'🌀 '+d.name,'วาร์ปส่วนตัว · Lv '+(pack.lvl+1),0xff6a4a,x,y+5.6,z,3.9),gate={d,x,z,a,pack,s,lv:pack.lvl};
  spots.push({id:d.id,x,z,r:2.6,text:'🌀 วาร์ป '+d.name,go:()=>enter(gate)});return gate;
 });
 // -------- R7 expedition road markers (not dungeons, no gate lock changes) --------
 for(const f of data.frontiers){
  const b=batch(f.x,gY(f.x,f.z),f.z),c=f.color,n=Math.atan2(f.entry[0]-f.x,f.entry[1]-f.z),p=b.at(0,0,n);
  // Paired broken stone beacons, open three-unit passage, colored upper crystal.
  // Each small piece is separate in the same optimised material batches as old city landmarks.
  for(const s of [-1,1]){
   const x=s*3.05;
   p(x,.16,0,1.6,.32,1.58,DARK);p(x,.43,0,1.32,.26,1.28,ROCK);p(x,.73,0,1.10,.34,1.04,DARK);
   for(let i=0;i<3;i++)p(x,1.08+i*.46,0,.78-.045*i,.49,.78-.045*i,i%2?DARK:ROCK);
   p(x,2.52,0,.96,.15,.96,GOLD);p(x,2.69,0,.76,.16,.76,DARK);
   // R7.11: five original silhouettes atop the existing beacons. Same route and post footprint.
   if(f.id==='frontier.bloom'){
    p(x,3.08,0,.33,.56,.33,0x9d6d87,1,0,.785);
    for(let j=0;j<4;j++){const a=j*Math.PI/2;p(x+Math.cos(a)*.27,3.25,Math.sin(a)*.27,.29,.15,.27,0xe6acc9,1,0,a);}
    p(x,3.43,0,.15,.15,.15,0xffdfcb,1,.785,.785);
   }else if(f.id==='frontier.hive'){
    p(x,3.03,0,.62,.23,.48,0x9c7338,0,0,.785);p(x,3.26,0,.48,.24,.43,c,1,0,.785);p(x,3.44,0,.30,.16,.29,0xfbf0ab,1,0,.785);
    for(const d of [-1,1])p(x+d*.21,3.27,.20,.13,.11,.11,0xffeba2,1,0,.785);
   }else if(f.id==='frontier.dusk'){
    p(x-.10,3.05,0,.37,.49,.39,0x9f654b,1,-.2,.785);p(x+.13,3.22,.06,.21,.49,.24,c,1,.42,.785);p(x,3.42,0,.19,.11,.19,0xffc294,1,.25,.785);
   }else if(f.id==='frontier.ice'){
    p(x,3.1,0,.38,.66,.35,0x93dbe9,1,0,.785);
    for(const d of [-1,1])p(x+d*.21,3.08,.13,.16,.46,.17,0xc1e8f1,1,d*.22,.785);
    p(x,3.48,0,.19,.15,.19,0xe2fff8,1,.785,.785);
   }else{
    p(x,2.97,0,.62,.22,.59,0x392b33,0,0,.785);p(x,3.20,0,.39,.34,.37,0xe3713c,1,0,.785);
    for(const d of [-1,1])p(x+d*.20,3.16,.11,.18,.28,.17,0x9f5040,1,d*.30,.785);
    p(x,3.44,0,.15,.15,.15,0xffd680,1,.785,.785);
   }
   // The ribbon stone is recessed into the post, visible from the approach.
   p(x,1.45,.405,.36,.73,.05,0x1e1a22);p(x,1.60,.44,.25,.27,.025,c,1,.785,.785);
   for(let i=0;i<3;i++)p(x,1.18+i*.17,.443,.15,.045,.022,GOLD);
   p(x+s*.68,.47,.56,.26,.94,.30,DARK);p(x+s*.68,1.00,.56,.17,.15,.17,c,1)
  }
  b.done();
  const wanderLv=Math.max(1,1+Math.floor((Math.hypot(f.x-TOWNS[0].x,f.z-TOWNS[0].z)-15)/7));
  label(f.icon,f.name,'เขตสำรวจ · Lv '+wanderLv,f.color,f.x,gY(f.x,f.z)+4.35,f.z,3.8);
 }
 // -------- panel, travel, quests --------
 const view=G.view,el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
 document.head.insertAdjacentHTML('beforeend',`<style>#spot46{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(var(--actions,150px) + 182px);z-index:6;min-height:46px;max-width:calc(100% - 24px);white-space:nowrap;padding:8px 16px;border-radius:12px;border:2px solid #ff9a4a;background:#24130ff0;color:#ffe9cf;font:700 14px "Noto Sans Thai",system-ui;box-shadow:0 0 14px #ff6a2266}#spot46[hidden]{display:none}#view.cine #spot46,#view:has(#sheet.on) #spot46,#view:has(#dlg:not([hidden])) #spot46{visibility:hidden}
 /* Both context buttons sit above the thumb stick, which they used to cover. */
 @media(orientation:portrait){#view #npcBtn{bottom:calc(var(--actions,150px) + 130px)!important;max-width:calc(100% - 24px)!important}}
 @media(orientation:landscape) and (max-height:500px){#spot46{bottom:calc(var(--deck,60px) + 112px);max-width:38%;font-size:13px}}
 #panel46{position:absolute;inset:0;z-index:48;display:grid;place-items:center;background:#08050cc7;padding:calc(12px + env(safe-area-inset-top)) 12px calc(12px + env(safe-area-inset-bottom))}#panel46[hidden]{display:none}#panel46>div{width:min(420px,100%);max-height:100%;overflow:auto;background:#1b141f;border:2px solid #a5713a;border-radius:14px;padding:16px;color:#f6e8d3;font:15px/1.5 "Noto Sans Thai",system-ui}#panel46 h3{margin:0 0 4px;font-size:19px;color:#ffc877}#panel46 p{margin:4px 0}#panel46 .q{border:1px solid #57425c;border-radius:10px;padding:10px;margin:8px 0}#panel46 .q.now{border-color:#ffb35c;background:#2a1c20}#panel46 .q.done{opacity:.6}#panel46 button{min-height:46px;padding:8px 14px;border-radius:10px;border:1px solid #a5713a;background:#3a2530;color:#ffe9cf;font:700 15px "Noto Sans Thai",system-ui;width:100%;margin-top:8px}#panel46 button.go{background:#a4470f}#panel46 button:disabled{opacity:.5}
 #way46{width:min(96vw,560px);display:flex;gap:6px;overflow-x:auto;padding:8px 0;flex:none}#way46 button{flex:none;min-height:44px;padding:0 12px;border-radius:10px;border:1px solid #a5713a;background:#2a2228;color:#ffe9cf;font:600 13px "Noto Sans Thai",system-ui}
/* R7: expanded maps on a landscape phone keep the route controls reachable.
   The map is square on the left; its independently scrollable destination pane
   and legend fit on the right. Portrait preserves the existing stacked layout. */
#mapM.on{overflow-y:auto}#way46{scrollbar-width:thin}
@media(orientation:landscape) and (max-height:500px){
 #mapM.on{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto;gap:7px;align-items:start;justify-items:center;overflow:hidden}
 #mapM header{grid-column:1/-1;grid-row:1;width:100%;margin-bottom:0}
 #mapM #mapC{grid-column:1;grid-row:2/4;width:min(100%,calc(100dvh - 88px));max-width:100%;align-self:center}
 #mapM #way46{grid-column:2;grid-row:2;width:100%;height:100%;min-height:0;max-height:100%;box-sizing:border-box;flex-wrap:wrap;align-content:flex-start;overflow-y:auto;overflow-x:hidden;touch-action:pan-y;padding:2px 4px 8px 2px}
 #mapM #way46 button{flex:1 1 calc(50% - 6px);white-space:normal;min-width:0;min-height:42px;font-size:12px}
 #mapM #mapL{grid-column:2;grid-row:3;width:100%;max-height:58px;overflow:auto;margin:0;padding:2px 3px;gap:4px 8px;font-size:11px;line-height:1.3}
}
</style>`);
 const btn=el('button');btn.id='spot46';btn.type='button';btn.hidden=true;view.append(btn);
 const panel=el('div'),box=el('div');panel.id='panel46';panel.hidden=true;panel.setAttribute('role','dialog');panel.append(box);view.append(panel);let unpause=null;
 const close=()=>{panel.hidden=true;box.replaceChildren();if(unpause){unpause();unpause=null}};
 function open(build){box.replaceChildren();build(box);const x=el('button',null,'ปิด');x.onclick=close;box.append(x);if(panel.hidden)unpause=G.hold();panel.hidden=false}
 panel.addEventListener('click',e=>{if(e.target===panel)close()});for(const t of ['pointerdown','pointerup'])panel.addEventListener(t,e=>e.stopPropagation());
 function travel(x,z,name){if(G.fighting()){G.banner('เดินทางระหว่างสู้ไม่ได้',1);return false}close();G.warp(x,z);G.banner('มาถึง '+name);G.save();return true}
 for(const q of data.portals.slice(0,5)){const e=ends.find(v=>v.id===q.to),[x,z]=polar(q.deg,9);label(e.icon,e.name,null,e.color||0xff3a18,x,5.6,z,2.1);spots.push({id:q.id,x,z,r:1.45,text:'🌀 ไป'+e.name,go(){if(S.q.ch<q.chapter){G.toast('rune','ปลดล็อกเมื่อผ่านบทที่ '+q.chapter);G.snd('error');return}if(e.town!=null)travel(TOWNS[e.town].x,TOWNS[e.town].z+3,e.name);else{const g=gates[4],p=G.solid({x:Math.round(g.x+Math.cos(g.a)*3),z:Math.round(g.z+Math.sin(g.a)*3)});travel(p.x,p.z,'หน้าปราสาทมัลกราธ')}}})}
 function enter(g){open(b=>{const d=G.dungeonInfo(g);if(!d)return b.append(el('p',null,'ไม่พบดันเจียน'));const lv=Math.round(G.level()),low=lv<d.lvl-2,locked=S.q.ch<d.chapter;b.append(el('h3',null,g.d.icon+' '+g.d.name),el('p',null,'🌀 วาร์ปเข้าสู่ดันเจียนส่วนตัว (แยกจากแมพโลก)'),el('p',null,'บอสเฉพาะดันเจียน: '+d.boss),el('p',null,'แนะนำ Lv '+d.lvl+' · ทีมของคุณ Lv '+lv),el('p',null,'ด่าน 1 กำจัดผู้พิทักษ์ · ด่าน 2 ล้มบอส · เวลา 4 นาที'),el('p',null,'ชนะได้รับทอง วัสดุ และคริสตัล กลับเมืองอัตโนมัติ · ฟื้นตัว 5 นาที'),el('p',null,'ปิดเกมหรือแพ้จะกลับเมือง · ห้องปาร์ตี้และเมืองกลางแยกจากดันเจียน'));if(low)b.append(el('p',null,'⚠ เลเวลยังต่ำ อาจแพ้ได้'));if(locked)b.append(el('p',null,'🔒 ปลดล็อกเมื่อถึงบทที่ '+(d.chapter+1)));if(d.cooldown)b.append(el('p',null,'⏳ รอฟื้นตัว '+d.cooldown+' วินาที'));const go=el('button','go','🌀 วาร์ปเข้าสู่ดันเจียน');go.dataset.dungeon71Enter='';go.disabled=locked||d.cooldown>0;go.onclick=()=>{close();G.startDungeon(g)};b.append(go)})}
 function exitDungeonConfirm(){if(!G.dungeonState())return;open(b=>{b.append(el('h3',null,'ออกจากดันเจียนส่วนตัว?'),el('p',null,'กลับเมืองทันที ละทิ้งรอบนี้และไม่ได้รับรางวัล'));const yes=el('button','go','ยืนยันออก · กลับเมือง');yes.dataset.dungeon71Exit='';yes.onclick=()=>{close();G.exitDungeon()};b.append(yes)})}
 const st=()=>{let c=S.city46;if(!c||typeof c!=='object')c=S.city46={v:1};if(!Number.isInteger(c.q)||c.q<0)c.q=0;if(!Number.isFinite(c.n))c.n=0;if(!Array.isArray(c.seen))c.seen=[];return c};
 const cur=()=>data.quests[st().q]||null,ready=q=>q.deliver?Object.entries(q.deliver).every(([k,n])=>(S.inv[k]||0)>=n):st().n>=q.need;
 function event(type,id){const c=st(),q=cur();if(!q||!q.on||ready(q))return;const [t,who]=q.on.split(':');if(t!==type||(who&&who!==id))return;if(q.unique){if(c.seen.includes(id))return;c.seen.push(id)}c.n++;G.toast('rune',q.name+' '+Math.min(c.n,q.need)+'/'+q.need);if(ready(q)){G.snd('quest');G.toast('gem','เควสต์มหานครสำเร็จ · รับรางวัลที่กระดานกิลด์')}G.save()}
 function claim(q){const c=st();if(cur()!==q||!ready(q))return;if(q.deliver)for(const k in q.deliver)S.inv[k]-=q.deliver[k];c.q++;c.n=0;c.seen=[];S.gold+=q.gold;for(const k in q.items)S.inv[k]=(S.inv[k]||0)+q.items[k];G.snd('quest_done');G.toast('gold','รางวัล +'+q.gold+' ทอง');G.refreshInv();G.save();board()}
 const reward=q=>'รางวัล '+q.gold+' ทอง, '+Object.entries(q.items).map(([k,n])=>G.itemName(k)+' ×'+n).join(', ');
 function board(){open(b=>{b.append(el('h3',null,'📜 กระดานเควสต์มหานคร'));const c=st();data.quests.forEach((q,i)=>{const d=el('div','q '+(i===c.q?'now':i<c.q?'done':''));d.append(el('b',null,(i<c.q?'✓ ':i>c.q?'🔒 ':'')+q.name));if(i<=c.q)d.append(el('p',null,q.text));if(i===c.q){const p=q.deliver?Object.entries(q.deliver).map(([k,n])=>G.itemName(k)+' '+Math.min(n,S.inv[k]||0)+'/'+n).join(', '):Math.min(c.n,q.need)+'/'+q.need;d.append(el('p',null,'ความคืบหน้า '+p),el('p',null,reward(q)));const r=el('button','go',ready(q)?(q.deliver?'ส่งของและรับรางวัล':'รับรางวัล'):'ยังไม่ครบ');r.disabled=!ready(q);r.onclick=()=>claim(q);d.append(r)}b.append(d)})})}
 // -------- waypoints --------
 let way=null;const places=[hub,...data.cities.slice(1),...data.dungeons,...data.frontiers];
 // Exploration journal for this running session only: no changes to the account, save or rewards.
 const visited11=new Set(),frontierButtons11=new Map();
 const strip=el('div');strip.id='way46';for(const p of places){const w=el('button',null,p.icon+' '+(p.th||p.name));if(p.id.startsWith('frontier.')){frontierButtons11.set(p.id,w);w.title='ยังไม่ถึงหมุดสำรวจในรอบนี้';}
 w.onclick=()=>{way={x:p.x,z:p.z,t:p.th||p.name,s:'จุดหมายที่ปักไว้'};G.closeMap();G.toast('rune','ปักหมุด '+way.t);G.snd('notify')};strip.append(w)}
 {const c=el('button',null,'✕ เลิกปักหมุด');c.onclick=()=>{way=null;G.closeMap()};strip.append(c)}G.mapBox.insertBefore(strip,G.mapBox.querySelector('#mapL'));
 // -------- per-frame-cheap tick, five times a second --------
 let active=null,inside=null,last='';
 function tick(){
  const L=G.L;if(G.dungeonState()){for(const g of groups)g.root.visible=false;for(const s of labels)s.visible=false;active=G.cine()||!panel.hidden?null:{id:'dungeon.exit71',text:'↩ ออกดันเจียน',go:exitDungeonConfirm};btn.hidden=!active;if(active&&btn.textContent!==active.text)btn.textContent=active.text;return}for(const g of groups)g.root.visible=Math.hypot(g.x-L.x,g.z-L.z)<44||G.cine();for(const s of labels)s.visible=!G.cine()&&Math.hypot(s.position.x-L.x,s.position.z-L.z)<19;
  for(const g of gates)if(g.pack.lvl!==g.lv){g.lv=g.pack.lvl;scene.remove(g.s);labels.splice(labels.indexOf(g.s),1);g.s.material.map.dispose();g.s.material.dispose();g.s=label(g.d.icon,'🌀 '+g.d.name,'วาร์ปส่วนตัว · Lv '+(g.lv+1),0xff6a4a,g.x,gY(g.x,g.z)+5.6,g.z,3.9)}
  if(way&&Math.hypot(way.x-L.x,way.z-L.z)<8){G.toast('rune','ถึง '+way.t+' แล้ว');way=null}
  let best=null,bd=9;for(const s of spots){const d=Math.hypot(s.x-L.x,s.z-L.z);if(d<s.r&&d<bd){bd=d;best=s}}
  for(const g of gates)if(Math.hypot(g.x-L.x,g.z-L.z)<4.5)event('gate',g.d.id);
  const now=gates.find(g=>Math.hypot(g.d.x-L.x,g.d.z-L.z)<8)||null;if(now!==inside){if(now)G.banner('⚠ เขตบอสโลก · '+G.foeName(now.d.boss)+' Lv '+now.pack.lvl,1);else if(inside)G.toast('rune','ออกจากเขตบอสโลกแล้ว');inside=now}
  const name=place(L.x,L.z);if(name!==last){if(last&&name===hub.name)G.banner('NOMAD Citadel · เขตปลอดภัย');else if(name&&data.frontiers.some(f=>f.name===name))G.banner(name+' · เขตสำรวจ');last=name}
  // Mark a destination only when physically at the same existing frontier waypoint, never by clicking.
  if(!G.cine()){const f=frontierAt(L.x,L.z);if(f&&Math.hypot(L.x-f.x,L.z-f.z)<7&&!visited11.has(f.id)){
   visited11.add(f.id);const marker=frontierButtons11.get(f.id);if(marker){marker.textContent='✓ '+f.icon+' '+f.name;marker.title='เคยถึงหมุดสำรวจในรอบนี้';}
  }}
  if(inside)best=home;if(G.fighting())best=null;active=G.cine()||!panel.hidden?null:best;btn.hidden=!active;if(active&&btn.textContent!==active.text)btn.textContent=active.text;
 }
 const home={id:'exit',text:'⌂ กลับเมือง',go(){const g=inside;if(g)travel(g.d.town==null?hub.x:TOWNS[g.d.town].x,g.d.town==null?hub.z+3.4:TOWNS[g.d.town].z+4,g.d.town==null?hub.name:TOWNS[g.d.town].name)}};
 btn.addEventListener('click',e=>{e.stopPropagation();if(active)active.go()});
 const place=(x,z)=>{const q=G.dungeonState();if(q&&Math.hypot(x-q.pack.home.x,z-q.pack.home.z)<30)return q.name+' · ดันเจียนส่วนตัว';if(inHub(x,z,1))return hub.name;const d=data.dungeons.find(d=>Math.hypot(x-d.x,z-d.z)<8.5);return d?'เขตบอสโลก · '+G.foeName(d.boss):frontierAt(x,z)?.name||null};
 setInterval(()=>{try{if(!document.hidden)tick()}catch(e){console.warn('world46',e)}},200);
 function drawMap(x,P,k,big){
  const [a,b]=P(hub.x,hub.z);x.strokeStyle='#ffb35c';x.lineWidth=big?3:1.5;x.beginPath();x.arc(a,b,hub.r*k,0,7);x.stroke();
  for(const g of gates){const [u,v]=P(g.x,g.z);x.fillStyle='#ff3a18';x.beginPath();x.moveTo(u,v-(big?7:3));x.lineTo(u+(big?6:2.5),v+(big?5:2));x.lineTo(u-(big?6:2.5),v+(big?5:2));x.fill()}
  if(big){x.fillStyle='#000a';x.fillRect(a-46,b-8,92,17);x.fillStyle='#ffd38a';x.fillText('NOMAD Citadel',a,b+5);x.font='600 10px system-ui';for(const g of gates){const [u,v]=P(g.d.x,g.d.z);x.fillStyle='#ffb8a6';x.fillText('Lv '+g.pack.lvl,u,v+22)}}
  for(const f of data.frontiers){
   const [u,v]=P(f.x,f.z),col='#'+f.color.toString(16).padStart(6,'0');
   // Display the existing road geometry as a route hint on the expanded map, not a new pathfinder.
   if(big){x.save();x.strokeStyle=col+'a8';x.lineWidth=1.5;x.setLineDash?.([3,3]);x.beginPath();
    const [ex,ez]=P(...f.entry);x.moveTo(ex,ez);x.lineTo(u,v);for(const p of f.camps){const [a,b]=P(p.x,p.z);x.moveTo(u,v);x.lineTo(a,b)}x.stroke();x.restore();}
   x.strokeStyle=col;x.lineWidth=big?2:1;x.beginPath();x.arc(u,v,4*k,0,Math.PI*2);x.stroke();
   for(const p of f.camps){const[a,b]=P(p.x,p.z);x.fillStyle=col;x.beginPath();x.moveTo(a,b-(big?5:2));x.lineTo(a+(big?4:1.7),b);x.lineTo(a,b+(big?5:2));x.lineTo(a-(big?4:1.7),b);x.closePath();x.fill()}
   if(big){x.save();x.font='700 10px system-ui';const name=(visited11.has(f.id)?'✓ ':'')+f.short,width=x.measureText(name).width+8,a=Math.max(width*.5+2,Math.min(x.canvas.width-width*.5-2,u)),textY=Math.min(x.canvas.height-6,v+17);x.fillStyle='#171021dc';x.fillRect(a-width*.5,textY-11,width,14);x.textAlign='center';x.fillStyle=col;x.fillText(name,a,textY);x.restore()}
  }
  if(!big&&way){const [u,v]=P(way.x,way.z);x.strokeStyle='#fff';x.lineWidth=1.5;x.beginPath();x.arc(u,v,4,0,7);x.stroke()}
 }
 return{event,board,openMap:G.openMap,waypoint:()=>way,setWaypoint:w=>{way=w},drawMap,place,spots,gates,groups,labels,state:st,enter,exitDungeonConfirm,close,tick,panel};
}
return{data,hub,polar,inHub,ground,frontierGround,frontierAt,install};
})();
