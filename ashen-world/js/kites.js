// ว่าวและเครื่องร่อนประจำตัว จากเกม The Ashen World รุ่นที่เจ้าของพัฒนาไว้ (Ember Trail · โลกเดิม R1.20)
// ว่าวจุฬาสามระดับ (ถ่าน พายุ ทอง) และปีกร่อนเฉพาะฮีโร่ ปรับให้ใช้วัสดุและแสงของเกมนี้
import * as T from './three.module.min.js';
import {B} from './models.js';
import {propMat,LAY as Y} from './pbr.js';
import {patch} from './world.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
// ผ้าใบโค้งจริงจากผิวเดียวกันทั้งผืน แบ่งละเอียดทุกสามเหลี่ยม นอร์มัลคำนวณจากสูตร จึงไม่เห็นรอยต่อ
function surf(poly,d,detail,lift){const v=([x,y])=>[x,y,lift(x,y)+d],tri=T.ShapeUtils.triangulateShape(poly.map(a=>new T.Vector2(...a)),[]),pos=[],n=[],uv=[];
  const emit=(a,b,c,k)=>{if(k){const A=mix(a,b,.5),M=mix(b,c,.5),C=mix(c,a,.5);emit(a,A,C,k-1);emit(A,b,M,k-1);emit(C,M,c,k-1);emit(A,M,C,k-1);return}
    for(const u of[a,b,c]){pos.push(...v(u));uv.push(u[0],u[1]);const[x,y]=u,e=.001,nx=(lift(x+e,y)-lift(x-e,y))/(2*e),ny=(lift(x,y+e)-lift(x,y-e))/(2*e),N=V(-nx,-ny,1).normalize();n.push(N.x,N.y,N.z)}};
  for(const[a,b,c]of tri)emit(poly[a],poly[b],poly[c],detail);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return g}
function rodder(frame){return(a,b,r,col,lay=Y.wood)=>{const A=V(...a),E=V(...b),d=E.clone().sub(A),len=d.length();if(len<1e-6)return;const m=new T.Matrix4().compose(A.add(E).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()),V(1,1,1));frame.add(new T.CylinderGeometry(r,r,len,6),col,{m,t:lay,loss:0})}}
// ผืนปีกมีชีวิต: x พับ(1)-กาง(0) y แอ่นรับลม z แรงสะบัด ใช้สูตรเดียวกับแสงที่ทับบนผ้าและจุดปลายปีก
export const KU={value:new T.Vector4(1,0,0,0)};
export const KDEF='uniform vec4 uKw;vec3 kwing(vec3 p,float t){float s=abs(p.x)/2.2,g=sign(p.x);p.z+=(sin(t*12.+p.x*2.4-p.y*4.2)*.030*s+sin(t*21.-p.y*6.5+p.x)*.010*(.3+s))*(.6+uKw.z);p.z+=uKw.y*s*s*.62;p.y-=uKw.y*s*s*.10;float a=uKw.x*(.55+.85*s);float x=abs(p.x);p.x=g*x*cos(a);p.z-=x*sin(a);p.y-=x*uKw.x*.55;return p;}';
export const ktip3=(o,x,y,z)=>{const u=KU.value,s=Math.abs(x)/2.2,g=Math.sign(x),a=u.x*(.55+.85*s),X=Math.abs(x);z+=u.y*s*s*.62;y-=u.y*s*s*.10;return o.set(g*X*Math.cos(a),y-X*u.x*.55,z-X*Math.sin(a))};
const mats=new Map(),MT=(k,em)=>{let m=mats.get(k);if(!m){m=propMat({emissive:em,side:T.DoubleSide});const o=m.onBeforeCompile,c=m.customProgramCacheKey;m.onBeforeCompile=(s,r)=>{o.call(m,s,r);s.uniforms.uKw=KU;const ut=/uniform float uTime/.test(s.vertexShader)?'':'uniform float uTime;\n';s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+ut+KDEF).replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=kwing(transformed,uTime);')};m.customProgramCacheKey=()=>c.call(m)+'_kw';mats.set(k,m)}return m};
function streamers(g,anchor,len,hues,widths,sway){const tails=[];for(const e of[-1,1]){const seg=18,pos=[],col=[],ids=[],cs=hues.map(x=>new T.Color(x));
    for(let i=0;i<=seg;i++){const t=i/seg,w=widths(t),sw=e*sway*Math.sin(t*Math.PI)*(sway>.11?t:1);for(let j=0;j<5;j++){pos.push(sw+w*(j-2)/2,-len*t,0);const c=cs[j];col.push(c.r,c.g,c.b)}if(i<seg)for(let j=0;j<4;j++){const k=i*5+j;ids.push(k,k+5,k+1,k+1,k+5,k+6)}}
    const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(pos,3));ge.setAttribute('color',new T.Float32BufferAttribute(col,3));ge.setIndex(ids);ge.computeVertexNormals();
    const m=new T.Mesh(ge,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));patch(m.material);const[x,y,z]=anchor(e);m.position.set(x,z,-y);m.rotation.x=-1.35;m.frustumCulled=false;g.add(m);tails.push(m)}g.userData.tails=tails}
function finish(g,shell,orn,frame,em){for(const[b,k]of[[shell,'sail'],[orn,'orn'],[frame,'rib']]){const part=b.mesh(MT(k+em,k=='rib'?0:em));part.rotation.x=-Math.PI/2;part.receiveShadow=false;g.add(part);if(k=='sail')g.userData.m=part}g.userData.grip={center:[0,-.19,-.06],half:.62};return g}
// ---------- ว่าวจุฬา ----------
export function chula(tier=0){const g=new T.Group(),c1=[0xe2402c,0x2a4fae,0xf0a81e][tier],c2=[0xfff1d6,0xe8f2ff,0xfff8d8][tier];
  const pal=[{sail:0x6b2023,shade:0x331e2a,trim:0xc68b47,spar:0x70452d,edge:0x351d26,silk:0xe5ac65},{sail:0x203f83,shade:0x172846,trim:0xa7c1dd,spar:0x4a5368,edge:0x142137,silk:0x77ccd8},{sail:0xbb751c,shade:0x603517,trim:0xf5ca71,spar:0x79502e,edge:0x472824,silk:0xffd589}][tier];
  const half=[[0,1.55],[.18,1.14],[.39,.78],[.79,.75+tier*.015],[1.52,.70],[2.16,.45],[1.94,.27],[1.38,.04],[.80,-.19],[.57,-.38],[.73,-.81],[.99,-1.43],[.80,-1.51],[.38,-1.03],[.17,-.86],[0,-.81]];
  const contour=[...half,...half.slice(1,-1).reverse().map(([x,y])=>[-x,y])],lift=(x,y)=>-.084*x*x+.105*Math.exp(-1.5*y*y)*(1-Math.min(1,x*x/4.7))+.025*y,v=([x,y],d=0)=>[x,y,lift(x,y)+d];
  const shell=new B(),frame=new B(),marks=new B(),cloth=(b,p,col,d,top=col)=>b.add(surf(p,d,b===shell?3:2,lift),col,{t:Y.cloth,c2:top,loss:0});
  cloth(shell,contour,pal.edge,0,pal.trim);const inn=contour.map(([x,y])=>[x*.958,y*.954]);cloth(shell,inn,pal.sail,.014,c1);cloth(shell,inn,pal.sail,-.014,c1);
  let layer=0;const two=(p,col,top=col,d=.030+.004*layer++)=>{cloth(marks,p,col,d,top);cloth(marks,p,col,-d,top)};
  const bi=(pts,col,top=col)=>{const d=.030+.004*layer++;for(const e of[-1,1])two(pts.map(([x,y])=>[x*e,y]),col,top,d)};
  bi([[.59,.55],[1.97,.45],[1.64,.30],[.92,.16],[.57,-.05]],pal.shade,pal.sail);bi([[.68,.49],[1.84,.43],[1.51,.28],[.86,.20]],pal.trim,pal.silk);bi([[.74,.39],[1.54,.36],[1.23,.28],[.89,.25]],pal.sail,pal.shade);bi([[.42,-.39],[.61,-.60],[.80,-1.17],[.55,-.93]],pal.trim,pal.silk);
  two([[0,1.23],[.16,.83],[.39,.43],[.31,.02],[.14,-.47],[0,-.66],[-.14,-.47],[-.31,.02],[-.39,.43],[-.16,.83]],pal.shade,pal.trim);
  two([[0,1.05],[.10,.69],[.27,.35],[.20,.02],[0,-.46],[-.20,.02],[-.27,.35],[-.10,.69]],pal.trim,pal.silk);
  two([[0,.78],[.10,.42],[.16,.25],[.08,-.06],[0,-.24],[-.08,-.06],[-.16,.25],[-.10,.42]],pal.sail,c1);
  if(tier==1)bi([[.42,.53],[.69,.44],[.56,.36],[.70,.14],[.43,.25],[.32,.10],[.37,.35]],pal.silk,c2);
  else if(tier==2){bi([[.39,.59],[.56,.44],[.48,.30],[.69,.42],[.62,.25],[.38,.09],[.29,.17]],pal.silk,c2);bi([[.31,-.11],[.56,-.18],[.49,-.36],[.32,-.45],[.24,-.33]],pal.trim,pal.silk)}
  else bi([[.39,.56],[.55,.37],[.39,.18],[.31,.32]],pal.silk,c2);
  const rod=rodder(frame);for(let i=0;i<contour.length;i++)rod(v(contour[i]),v(contour[(i+1)%contour.length]),.032,pal.trim,Y.metal);
  for(const path of[[[0,1.52],[0,.82],[0,.15],[0,-.78]],[[-2.12,.45],[-1.25,.49],[0,.49],[1.25,.49],[2.12,.45]],[[-.93,-1.40],[-.52,-.60],[0,.20],[.52,-.60],[.93,-1.40]]]){const q=path.map(p=>v(p,-.048));for(let i=1;i<q.length;i++)rod(q[i-1],q[i],.027,pal.spar)}
  const hub=[0,.06,-.16];for(const p of[[0,.82],[-.82,.48],[.82,.48],[0,-.61]])rod(v(p,-.045),hub,.012,pal.trim,Y.cloth);grip(rod,v,pal);
  for(const p of[[0,.49],[0,.20],[-.93,-1.40],[.93,-1.40],[-2.12,.45],[2.12,.45]]){const[x,y,z]=v(p,-.038);frame.sph(.052,pal.trim,{x,y,z,t:Y.metal},7)}
  const W=[.10,.13,.17,.19,.18,.16,.14,.10,.085,.035];streamers(g,e=>v([e*.93,-1.43]),2.55+tier*.15,[pal.trim,pal.sail,pal.silk,c1,pal.trim],t=>{const s=t*9,l=Math.min(8,Math.floor(s));return W[l]+(W[l+1]-W[l])*(s-l)},.12);
  g.userData.tips=[[2.16,.45],[.93,-1.43]].map(q=>v(q));return finish(g,shell,marks,frame,0x2c1416)}
function grip(rod,v,p){for(const x of[-.27,.27])rod(v([x,.14],-.05),[x,.06,-.19],.024,p.spar);rod([-.62,.06,-.19],[.62,.06,-.19],.034,p.trim);for(const x of[-.46,.46])rod([x-.11,.06,-.19],[x+.11,.06,-.19],.039,p.spar)}
// ---------- ปีกร่อนประจำตัวฮีโร่ ----------
const SPEC={
 kael:{n:'ปีกมังกรเถ้า',sail:0x4b191a,shade:0x241719,trim:0xbd6f39,silk:0xff9b46,spar:0x3a3031,edge:0x1c1213,half:[[0,1.52],[.28,.93],[.70,.70],[1.24,.61],[1.92,.85],[2.15,.62],[1.85,.34],[2.04,-.20],[1.56,-.09],[1.50,-.69],[1.05,-.47],[.80,-1.10],[.57,-.76],[.22,-.73],[0,-.78]],tail:[.80,-1.10],rib:[[.35,.52],[1.24,.61],[1.92,.85]],len:2.2,em:0x2e1708},
 nyx:{n:'จันทร์เสี้ยววิญญาณ',sail:0x173b51,shade:0x081f33,trim:0x8ebbc8,silk:0x7bf4ed,spar:0x2a515f,edge:0x102936,half:[[0,1.00],[.35,.83],[.77,.86],[1.22,1.17],[1.83,1.30],[2.21,1.00],[2.16,.60],[1.84,.07],[1.35,-.35],[.92,-.55],[.60,-.30],[.44,-.03],[.32,-.47],[.15,-.76],[0,-.77]],tail:[.92,-.55],rib:[[.35,.45],[1.10,.60],[1.83,1.30]],len:1.45,em:0x123a40},
 mekha:{n:'เหยี่ยวอัสนี',sail:0x294a57,shade:0x182b3a,trim:0x8eb8b8,silk:0x9befff,spar:0x3e5454,edge:0x1d2e36,half:[[0,1.26],[.22,.87],[.56,.65],[1.10,.79],[1.70,.84],[2.23,.58],[2.15,.25],[1.89,-.06],[1.96,-.45],[1.64,-.30],[1.52,-.83],[1.23,-.55],[1.02,-1.02],[.82,-.61],[.51,-.67],[.35,-.92],[0,-.79]],tail:[1.02,-1.02],rib:[[.36,.40],[1.10,.79],[2.23,.58]],len:1.12,em:0x122a36},
 krieng:{n:'ครุฑปทุม',sail:0x8c4b16,shade:0x573119,trim:0xe9b64e,silk:0xffe8a0,spar:0x714321,edge:0x42291b,half:[[0,1.52],[.16,1.15],[.43,1.09],[.63,.72],[.92,.99],[1.14,.86],[1.22,.50],[1.60,.76],[1.85,.66],[1.98,.36],[2.17,.22],[2.13,-.11],[1.85,-.43],[1.52,-.47],[1.18,-.72],[.85,-.62],[.58,-.84],[.28,-.64],[0,-.78]],tail:[1.18,-.72],rib:[[.35,.42],[.92,.99],[1.60,.76]],len:1.85,em:0x2e1708}};
export const KNAME=(h,t)=>h=='vex'?'บอร์ดบินนีออน':(SPEC[h]?.n||'ว่าวจุฬา')+[' ',' ระดับ 2',' ระดับ 3'][t||0].trimEnd();
export function glider(hero,tier=0){const S=SPEC[hero];if(!S)return chula(tier);const p={...S};
  if(tier==1)p.trim=new T.Color(p.trim).lerp(new T.Color(0xc0d5e6),.55).getHex();if(tier==2){p.trim=new T.Color(p.trim).lerp(new T.Color(0xffd56d),.75).getHex();p.silk=new T.Color(p.silk).lerp(new T.Color(0xffeba8),.35).getHex()}
  const g=new T.Group(),shell=new B(),orn=new B(),frame=new B(),lift=(x,y)=>-.084*x*x+.105*Math.exp(-1.5*y*y)*(1-Math.min(1,x*x/4.7))+.025*y+(hero=='krieng'?.15*Math.exp(-(((Math.abs(x)-.82)/.35)**2+((y+.37)/.43)**2)):0),v=([x,y],d=0)=>[x,y,lift(x,y)+d];
  const half=p.half,contour=[...half,...half.slice(1,-1).reverse().map(([x,y])=>[-x,y])],cloth=(b,poly,col,d,top=col,q=2)=>b.add(surf(poly,d,q,lift),col,{t:Y.cloth,c2:top,loss:0});
  cloth(shell,contour,p.edge,0,p.trim,3);const inn=contour.map(([x,y])=>[x*.955,y*.95]);for(const e of[-1,1])cloth(shell,inn,p.sail,e*.014,p.sail,3);
  let layer=0;const panel=(poly,col,top=col)=>{const d=.028+.003*layer++;cloth(orn,poly,col,d,top);cloth(orn,poly,col,-d,top)};
  const pair=(poly,col,top=col)=>{if(hero=='mekha'){const cx=poly.reduce((s,a)=>s+a[0],0)/poly.length,cy=poly.reduce((s,a)=>s+a[1],0)/poly.length;poly=poly.map(([x,y])=>[cx+(x-cx)*.87,cy+(y-cy)*.87])}for(const e of[-1,1])panel(poly.map(([x,y])=>[x*e,y]),col,top)};
  if(hero=='kael'){pair([[.38,.58],[1.18,.57],[1.87,.65],[1.54,.28],[1.76,-.13],[1.28,-.04],[.94,-.41],[.58,-.34]],p.shade,p.sail);pair([[.50,.52],[1.22,.50],[1.80,.64],[1.42,.32],[.77,.14]],p.trim,p.silk);pair([[.70,.20],[1.34,.15],[1.42,-.23],[1.06,-.18],[.80,-.38]],p.sail,p.trim);
    panel([[0,1.25],[.16,.80],[.12,.35],[.28,.08],[0,-.61],[-.28,.08],[-.12,.35],[-.16,.80]],p.trim,p.silk);panel([[0,.90],[.07,.48],[.12,.07],[0,-.36],[-.12,.07],[-.07,.48]],p.sail,p.shade)}
  else if(hero=='nyx'){pair([[.43,.72],[.88,.82],[1.35,1.08],[1.83,1.18],[2.07,.92],[1.96,.51],[1.59,.14],[1.13,-.31],[.85,-.38],[1.21,.09],[1.59,.50],[1.67,.78],[1.40,.89],[.91,.64]],p.trim,p.silk);pair([[.51,.56],[.96,.52],[1.42,.79],[1.48,.57],[.98,.22],[.65,.16]],p.shade,p.sail);
    panel([[0,.73],[.28,.45],[.25,.04],[0,-.42],[-.25,.04],[-.28,.45]],p.trim,p.silk);panel([[0,.60],[.18,.36],[.14,.07],[0,-.24],[-.14,.07],[-.18,.36]],0x265b73,p.silk)}
  else if(hero=='mekha'){for(const[a,b,c,d]of[[[.44,.42],[1.10,.69],[2.08,.53],[1.48,.17]],[[.39,.31],[1.48,.34],[1.83,-.32],[1.20,-.10]],[[.35,.20],[1.16,.05],[1.47,-.65],[.88,-.39]],[[.30,.06],[.87,-.13],[.99,-.85],[.61,-.48]],[[.22,-.09],[.58,-.35],[.51,-.66],[.32,-.48]]]){pair([a,b,c,d],p.shade,p.sail);pair([mix(a,b,.24),mix(b,c,.23),mix(c,d,.13),mix(d,a,.44)],p.trim,p.silk)}
    panel([[0,1.05],[.16,.68],[.24,.32],[0,-.32],[-.24,.32],[-.16,.68]],p.trim,p.silk);panel([[0,.88],[.10,.54],[.16,.30],[0,-.10],[-.16,.30],[-.10,.54]],p.sail,p.shade)}
  else{for(const q of[[[.24,.18],[.43,.94],[.56,.76],[.55,.39],[.39,.17]],[[.35,.14],[.93,.87],[1.08,.75],[.97,.37],[.68,-.03]],[[.45,.06],[1.55,.64],[1.72,.48],[1.47,.15],[.93,-.19]],[[.55,-.11],[1.99,.19],[1.92,-.11],[1.52,-.36],[.94,-.41]]])pair(q,p.trim,p.silk);
    panel([[0,1.30],[.12,.81],[.31,.42],[.21,.14],[.28,-.15],[0,-.59],[-.28,-.15],[-.21,.14],[-.31,.42],[-.12,.81]],p.trim,p.silk);panel([[0,.97],[.11,.54],[.18,.36],[.08,.10],[0,-.29],[-.08,.10],[-.18,.36],[-.11,.54]],p.shade,p.sail)}
  if(tier>=1)pair([[.23,.48],[.37,.40],[.30,.17],[.17,.22]],p.silk,p.trim);if(tier>=2)pair([[.15,-.14],[.31,-.22],[.23,-.40],[.09,-.32]],p.silk,p.trim);
  const rod=rodder(frame);for(let i=0;i<contour.length;i++)rod(v(contour[i]),v(contour[(i+1)%contour.length]),.028+tier*.003,p.trim,Y.metal);
  for(const e of[-1,1]){const path=[[0,.25],...p.rib.map(([x,y])=>[x*e,y])];for(let j=1;j<path.length;j++)rod(v(path[j-1],-.035),v(path[j],-.035),.026,p.spar);rod(v([e*.40,.18],-.035),v([e*p.tail[0],p.tail[1]],-.035),.023,p.spar)}
  rod(v([0,half[0][1]],-.035),v([0,-.74],-.035),.030,p.spar);const hub=[0,.06,-.16];for(const x of[-.82,.82])rod(v([x,.42],-.045),hub,.012,p.trim,Y.cloth);for(const y of[.73,-.55])rod(v([0,y],-.045),hub,.012,p.trim,Y.cloth);grip(rod,v,p);
  if(tier>=1)for(const e of[-1,1]){const[x,y]=p.rib[2],a=v([e*x,y],-.038);frame.sph(.055+tier*.012,p.silk,{x:a[0],y:a[1],z:a[2],t:Y.metal},8)}
  streamers(g,e=>v([e*p.tail[0],p.tail[1]]),p.len+tier*.12,[p.trim,p.sail,p.silk,p.sail,p.trim],t=>(.055+.105*Math.sin(Math.PI*t))*(1-.9*t),.10);
  {const o=half.reduce((a,b)=>b[0]>a[0]?b:a);g.userData.tips=[o,p.tail].map(q=>v(q))}return finish(g,shell,orn,frame,p.em)}
