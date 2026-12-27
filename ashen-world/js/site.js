// ชุดตกแต่งสถานที่จริง: พุ่มไม้เป็นชุด รั้วต้นเข็ม กำแพงอิฐพัง เสาวิหาร (เทียบสัดส่วนจากภาพถ่ายสถานที่จริง)
import * as T from './three.module.min.js';
import {LAY as Y} from './pbr.js';
import {noise,rng,terrainH,FAR,G} from './world.js';
import {shrubGeo,treeMat} from './nature.js';
const TAU=Math.PI*2,V=(x,y,z)=>new T.Vector3(x,y,z);
let MT=null;const GEO=[];
// วางพุ่มไม้ทั้งชุดเป็นการวาดครั้งเดียว list: [x,y,z,กว้าง,สูง,ลึก,หมุน,ความสว่าง]
export function shrubs(scene,q,kind,list,o={}){if(!list.length)return null;
  // แบ่งเป็นช่อง 90 ม. ให้ตัดชุดที่อยู่นอกจอหรือไกลออกได้
  if(!o.one){const C=new Map();for(const e of list){const k=Math.floor(e[0]/90)+','+Math.floor(e[2]/90);(C.get(k)||C.set(k,[]).get(k)).push(e)}if(C.size>1){for(const l of C.values())shrubs(scene,q,kind,l,{...o,one:1});return}}
  MT??=treeMat(q);const g=GEO[kind]??=shrubGeo(kind);let cx=0,cy=0,cz=0;for(const e of list){cx+=e[0];cy+=e[1];cz+=e[2]}cx/=list.length;cy/=list.length;cz/=list.length;
  const m=new T.InstancedMesh(g,MT,list.length),d=new T.Object3D(),c=new T.Color();let R=0;list.forEach((e,i)=>{d.position.set(e[0]-cx,e[1]-cy,e[2]-cz);d.rotation.set(0,e[6]||0,0);d.scale.set(e[3],e[4],e[5]);d.updateMatrix();m.setMatrixAt(i,d.matrix);const k=e[7]??1;c.setRGB(k*(o.r??1),k*(o.g??1),k*(o.b??1));m.setColorAt(i,c);R=Math.max(R,d.position.length()+Math.max(e[3],e[4])*1.3)});
  m.position.set(cx,cy,cz);m.castShadow=m.receiveShadow=true;m.computeBoundingSphere();m.userData.cr=(R+(o.far||[150,200,260,300][q]||200))**2;m.userData.site=1;FAR.push(m);scene.add(m);m.updateMatrixWorld(true);return m}
// รั้วต้นเข็มสองข้างทาง จาก (x0,z0) ถึง (x1,z1)
export function hedge(list,x0,z0,x1,z1,w=1.1,h=1,gap=0,seed=1){const r=rng(seed),L=Math.hypot(x1-x0,z1-z0),a=Math.atan2(-(z1-z0),x1-x0),n=Math.max(1,Math.round(L/1.8));for(let i=0;i<n;i++){const t=(i+.5)/n;if(gap&&i%gap==gap-1)continue;const x=x0+(x1-x0)*t,z=z0+(z1-z0)*t;list.push([x,terrainH(x,z)-.04,z,L/n/2*1.06,h*(.92+r()*.18),w*(.92+r()*.2),a+(r()<.5?Math.PI:0),.85+r()*.3])}}
// กำแพงอิฐพัง: ผืนเดียวต่อเนื่อง ขอบบนแตกเป็นขั้นตามก้อนอิฐ เจาะช่องหน้าต่างได้ (win: [u0,u1,ล่าง,บน] เป็นเมตร)
export function ruinWall(b,x0,z0,x1,z1,y0,H,d,col,o={}){const L=Math.hypot(x1-x0,z1-z0),st=o.st||.46,n=Math.max(2,Math.round(L/st)),ux=(x1-x0)/L,uz=(z1-z0)/L,nx=-uz,nz=ux,s=o.seed||0,p=[],W=o.win||[];
  const hs=[];for(let i=0;i<n;i++){const u=(i+.5)*L/n;let h=typeof H=='function'?H(u/L):H;h+=noise(u*.55+s,s*1.7)*(o.rag??1.1)+noise(u*1.9+s*3,7)*(o.rag??1.1)*.35;h=Math.max(.25,Math.round(h/.2)*.2);hs.push(h)}
  const solid=hs.map((h,i)=>{const u=(i+.5)*L/n;let S=[[0,h]];for(const w of W)if(u>w[0]&&u<w[1])S=S.flatMap(([a,c])=>{const o=[];if(w[2]>a)o.push([a,Math.min(c,w[2])]);if(w[3]<c)o.push([Math.max(a,w[3]),c]);return o});return S.filter(q=>q[1]-q[0]>.05)});
  const P=(u,y,e)=>{const k=.035*(noise(u*1.3+s,y*1.1)+noise(u*4.1,y*3.7+s)*.5),w=d/2*(1-(o.bat||0)*y)+k;return[x0+ux*u+nx*e*w,y0+y,z0+uz*u+nz*e*w]};
  const Q=(a,c,q,e)=>p.push(...a,...c,...q,...a,...q,...e);
  const sub=(A,B)=>{let R=A.map(q=>q.slice());for(const[b0,b1]of B)R=R.flatMap(([a,c])=>{if(b1<=a||b0>=c)return[[a,c]];const o=[];if(b0>a)o.push([a,b0]);if(b1<c)o.push([b1,c]);return o});return R};
  for(let i=0;i<n;i++){const u0=i*L/n,u1=(i+1)*L/n;for(const[a,c]of solid[i]){const m=Math.max(1,Math.ceil((c-a)/1.6));for(let k=0;k<m;k++){const y=a+(c-a)*k/m,Yy=a+(c-a)*(k+1)/m;Q(P(u0,y,1),P(u1,y,1),P(u1,Yy,1),P(u0,Yy,1));Q(P(u1,y,-1),P(u0,y,-1),P(u0,Yy,-1),P(u1,Yy,-1))}
      Q(P(u0,c,1),P(u1,c,1),P(u1,c,-1),P(u0,c,-1));if(a>0)Q(P(u0,a,-1),P(u1,a,-1),P(u1,a,1),P(u0,a,1))}
    for(const[a,c]of sub(solid[i],solid[i-1]||[]))Q(P(u0,a,-1),P(u0,a,1),P(u0,c,1),P(u0,c,-1));for(const[a,c]of sub(solid[i],solid[i+1]||[]))Q(P(u1,a,1),P(u1,a,-1),P(u1,c,-1),P(u1,c,1))}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();b.add(g,col,{t:o.t??Y.brick,keep:o.keep||0});return hs}
// เสาวิหารก่ออิฐฉาบปูน: โคนผาย ยอดแตก
export function pier(b,x,y,z,r,h,col,o={}){const s=o.seed||0,P=[[r*1.16,0],[r*1.16,.3],[r*1.02,.42],[r,1.1]];for(let q=2.3;q<h-.8;q+=1.4)P.push([r*(1-.03*q/h),q]);P.push([r*.95,h-.5],[r*(.93-.1*Math.abs(noise(s,3))),h-.22],[r*.72,h-.06],[0,h]);
  const g=new T.LatheGeometry(P.map(q=>new T.Vector2(q[0],q[1])),o.seg||10),q=g.attributes.position;for(let i=0;i<q.count;i++){const X=q.getX(i),Yy=q.getY(i),Z=q.getZ(i),k=1+.05*noise(X*3+s,Yy*1.2+Z*2);q.setXYZ(i,X*k,Yy-(Yy>h-.6?.35*Math.max(0,noise(X*2.2+s,Z*2.2)):0),Z*k)}g.computeVertexNormals();b.add(g,col,{t:o.t??Y.stone,x,y,z,ry:s,keep:o.keep||0})}
// ---------- แต่งฉากรอบลานและหมู่บ้าน: พุ่มไม้ ต้นไม้ สวนครัว รั้วไม้ไผ่ ----------
export function dress({scene,q,ex,F,cols,put,pathD,B,MAT,avoid=[],houses=[]}){const L=[[],[],[]],br=[],free=(x,z,p=4)=>pathD(x,z)>p&&!avoid.some(a=>Math.hypot(a[0]-x,a[1]-z)<a[2]),add=(x,z,s,k=1,l=L[2])=>{const y=terrainH(x,z);if(y<1.2)return;l.push([x,y-.12*s,z,s*(.85+.3*Math.abs(noise(x,z))),s*(.8+.35*Math.abs(noise(z,x))),s,x*7+z,k])};
  // ขอบลานปราสาท: ไม้พุ่มขึ้นตามซาก หนาแน่นไม่สม่ำเสมอ
  for(const[k,n,r0,r1,t,tn,l]of[['prang',46,24,36,0,7,2],['court',60,40,58,0,8,2],['moss',90,20,38,0,9,2],['cita',34,50,64,3,16,2],['snow',0,0,0,3,18,2],['lava',26,27,40,2,2,-1]]){const f=F[k],r=rng(k.length*31+n);for(let i=0;i<n;i++){const a=r()*TAU,Q=r0+r()*(r1-r0);if(noise(Math.cos(a)*2+n,Math.sin(a)*2)<-.12)continue;const x=f[0]+Math.cos(a)*Q,z=f[1]+Math.sin(a)*Q;if(!free(x,z))continue;l<0?add(x,z,.5+r()*.7,.8+r()*.3,br):add(x,z,(k=='moss'?.9:.6)+r()*(k=='moss'?1.2:.9),.68+r()*.45)}
    for(let i=0;i<tn;i++){const a=(i+r()*.6)/tn*TAU,Q=f[2]*1.05+5+r()*12,x=f[0]+Math.cos(a)*Q,z=f[1]+Math.sin(a)*Q;if(!free(x,z,7))continue;const y=terrainH(x,z);if(y>2)ex.push([x,y,z,t,(t==3?1.1:1.0)+r()*.7,r()*6])}}
  // หมู่บ้าน: สวนรอบเรือน แปลงผัก รั้วไม้ไผ่ มะพร้าวกับไม้ใหญ่ให้ร่ม
  const b=new B(),r=rng(88),bam={t:Y.timber,loss:.25};for(const[hx,hz,ry]of houses){const oa=Math.atan2(hz-470,hx),P=[];for(let i=0;i<=13;i++){const a=oa+(i/13-.5)*2.5,Q=9.6+.8*noise(i*.7,hx);P.push([hx+Math.cos(a)*Q,hz+Math.sin(a)*Q])}
    for(let i=0;i<13;i++){const[x0,z0]=P[i],[x1,z1]=P[i+1],mx=(x0+x1)/2,mz=(z0+z1)/2;if(!free(mx,mz,4.5)||i%13==6)continue;const y0=terrainH(x0,z0),y1=terrainH(x1,z1),l=Math.hypot(x1-x0,z1-z0),a=Math.atan2(-(z1-z0),x1-x0);b.cyl(.055,.065,1.5,0x9a8450,{...bam,x:x0,y:y0+.55,z:z0,rz:(r()-.5)*.1},7);for(const h of[.45,.9])b.cyl(.032,.036,Math.hypot(l,y1-y0)+.25,0xa89058,{...bam,x:mx,y:(y0+y1)/2+h+(r()-.5)*.06,z:mz,ry:a,rz:Math.PI/2+Math.atan2(y1-y0,l)},6);for(let k=1;k<7;k++){const t=k/7,X=x0+(x1-x0)*t,Z=z0+(z1-z0)*t;b.cyl(.018,.022,1.0+r()*.25,0xb09a62,{...bam,x:X,y:terrainH(X,Z)+.48,z:Z,rz:(r()-.5)*.12,thin:1},5)}cols.push([mx,mz,.55,(y0+y1)/2+1.05])}
    for(let i=0;i<9;i++){const a=oa+(r()-.5)*2.6,Q=6.6+r()*2.2,x=hx+Math.cos(a)*Q,z=hz+Math.sin(a)*Q;if(free(x,z,4))add(x,z,.5+r()*.7,.8+r()*.4,r()<.25?L[1]:L[2])}
    // แปลงผักเรียงแถว
    {const a=oa+1.5,cx=hx+Math.cos(a)*8.5,cz=hz+Math.sin(a)*8.5;for(let i=0;i<4;i++)for(let j=0;j<7;j++){const x=cx+(i-1.5)*.9*Math.cos(ry)+(j-3)*.55*Math.sin(ry),z=cz-(i-1.5)*.9*Math.sin(ry)+(j-3)*.55*Math.cos(ry);if(free(x,z,4))add(x,z,.26+r()*.06,1.1+r()*.3)}}
    for(let i=0;i<3;i++){const a=oa+(i-1)*.8+r()*.4,Q=13+r()*6,x=hx+Math.cos(a)*Q,z=hz+Math.sin(a)*Q;if(free(x,z,7))ex.push([x,terrainH(x,z),z,i==1?0:1,.95+r()*.45,r()*6])}}
  if(b.p.length){const m=put(b.geo(),0,0,0,0,1,MAT)}
  shrubs(scene,q,2,L[2]);shrubs(scene,q,1,L[1]);shrubs(scene,q,2,br,{r:1.25,g:.82,b:.5})}
