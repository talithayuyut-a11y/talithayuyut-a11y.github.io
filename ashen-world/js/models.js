// โมเดลทั้งหมด ปั้นด้วยโค้ด
import * as T from './three.module.min.js';
import {patch,rng,noise,FLAT} from './world.js';
import {propMat,LAY as Y} from './pbr.js';
const V=(x,y,z)=>new T.Vector3(x,y,z);
// ปรับพื้นรอบวัดให้เรียบ (เดิมอุโบสถครึ่งหลังจมในเนินสูง 8 ม.) ทำก่อนสร้างผืนดิน
FLAT.wat??=[-78,566,27,11.2,30];
export const MAT=propMat();
export const LAMP=patch(new T.MeshBasicMaterial({vertexColors:true}));
// สี → ชนิดพื้นผิว
const TY=new Map();const ty=(l,...c)=>c.forEach(x=>TY.set(x,l));
ty(Y.wood,0x8a5a36,0x9c6a3e,0x7c5438,0x5c3d28,0x7a5232,0x4a2e1c,0x5a3320,0xb8322a,0x7a1f1c,0x6a2a1e,0x8c4a2a,0x9a7350,0x8a6442,0x5c412c,0x9c3426,0x8a6a44,0x6d3f22,0x9a6a3c,0xc48a50,0x9a7440,0xd8c090);
ty(Y.tile,0xb4532e,0x8c4a34,0xa8683a,0xc4571f,0x1f7a56,0xd2651f,0xa8552c,0xc06a34);
ty(Y.metal,0xf0b63a,0xe9b04a,0xe9b040,0xe9a92c,0xb07a2a,0xffdc88,0x707880,0x40464e);
ty(Y.plaster,0xf6eedc,0xf4ead6,0xe8dcc4);ty(Y.stone,0xd8cdb8,0xcabfa6,0xb9b2a2,0x8e8879,0xd2cab6,0x9a9484);
ty(Y.rock,0x6f6a60,0x5e584f);ty(Y.grass,0x86b84c);
ty(Y.cloth,0x1f8f9c,0x34466e,0xd8402e,0xe2402c,0xffb52e,0x2a9db0,0xe8dcc0,0xb0486a,0x5a3a6a,0x4a7a4a,0x3a5aa0,0xf0a030,0x2f7a6a,0x6a4a3a,0x3a3a44,0x2a8a9a,0xd9b46a,0xa07c3e,0x9a6234,0xc8402e);
// ซ้ำกี่รอบต่อเมตร [u,v]
const RP={[Y.wood]:[.5,.5],[Y.tile]:[.5,.5],[Y.metal]:[.6,.6],[Y.plaster]:[.36,.36],[Y.stone]:[.42,.42],[Y.rock]:[.3,.3],[Y.grass]:[.42,.42],[Y.cloth]:[1.7,1.7],[Y.brick]:[.5,.5],[Y.sandstone]:[.32,.32],[Y.timber]:[1,.33],[Y.barrel]:[.5,.5],[Y.corr]:[.83,.4],[Y.concrete]:[.36,.36],[Y.laterite]:[.4,.4],[Y.paver]:[.6,.6],[Y.steel]:[.66,.66],[Y.gilt]:[1,1],[Y.louvre]:[1,.33],[Y.panel]:[1,.33],[Y.vent]:[.4,.4]};
// แถวหินที่สูงพอสำหรับชิ้นบาง (กลางแถว v, สูงสุด ม.) ไม่ให้รอยต่อผ่ากลางคิ้ว
const ROW={[Y.stone]:[.58,.46],[Y.sandstone]:[.52,.42],[Y.laterite]:[.51,.38]};
const isWood=l=>l==Y.wood||l==Y.timber||l==Y.louvre||l==Y.panel;
function realUV(g,o,l){const t=g.type,q=g.parameters||{},sx=o.sx||o.s||1,sy=o.sy||o.s||1,sz=o.sz||o.s||1,P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,out=[],r=RP[l]||[1,1];g.computeBoundingBox();const d=g.boundingBox.getSize(new T.Vector3());const D=[d.x*sx,d.y*sy,d.z*sz];
  const curved=/Cylinder|Cone|Sphere|Lathe|Torus|Tube|Icosahedron/.test(t)&&U;const circ=Math.PI*Math.max(D[0],D[2]);
  if(o.uv&&U)for(let i=0;i<P.count;i++)out.push(U.getX(i)*r[0],U.getY(i)*r[1]);
  else if(curved){let a=circ,b=D[1],sw=0;if(t=='TubeGeometry'){a=q.path.getLength()*Math.max(sx,sy,sz);b=6.283*q.radius*Math.max(sx,sy,sz);sw=1}else if(t=='SphereGeometry'||t=='IcosahedronGeometry')b=Math.max(D[0],D[1],D[2])*1.5;else if(t=='TorusGeometry'){a=6.283*q.radius*sx;b=6.283*q.tube*sx}else if(t=='LatheGeometry')b=Math.max(D[1],D[0]*.5);
    let LV=null;if(t=='LatheGeometry'&&q.points){const pt=q.points;LV=[0];for(let k=1;k<pt.length;k++)LV.push(LV[k-1]+Math.hypot((pt[k].x-pt[k-1].x)*sx,(pt[k].y-pt[k-1].y)*sy))}const ka=Math.max(1,Math.round(a*r[sw?1:0]))/1,kb=b*r[sw?0:1],k0=(o.x||0)*.31+(o.z||0)*.47;for(let i=0;i<P.count;i++){const u=U.getX(i)*ka,v=LV?LV[i%LV.length]*r[1]:U.getY(i)*kb;sw?out.push(v,u):out.push(u+k0,v+(o.y||0)*r[1])}}
  else{const lg=D[0]>D[1]*1.3&&D[0]>=D[2]?0:D[2]>D[1]*1.3?2:1,O=[o.x||0,o.y||0,o.z||0];for(let i=0;i<P.count;i++){const n=[Math.abs(N.getX(i)),Math.abs(N.getY(i)),Math.abs(N.getZ(i))],p=[P.getX(i)*sx+O[0],P.getY(i)*sy+O[1],P.getZ(i)*sz+O[2]],ax=n[0]>n[1]&&n[0]>n[2]?0:n[1]>n[2]?1:2,h=[0,1,2].filter(k=>k!=ax);let[a,b]=h;if(isWood(l)){if(b!=lg)[a,b]=[b,a]}else if(b!=1&&a==1)[a,b]=[b,a];out.push((p[a]+(ax*.37))*r[0],p[b]*r[1])}}return out}
const _v=V(0,0,0),_n=V(0,0,0),_c1=new T.Color(),_c2=new T.Color(),MI=new T.Matrix4();
const MX=(x=0,y=0,z=0,ry=0,rx=0,rz=0)=>new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),V(1,1,1));
export {MX};
export class B{constructor(){this.p=[];this.n=[];this.c=[];this.i=[];this.u=[];this.t=[];this.a=[];this.f=[];this.th=[]}
  // เติมช่องที่ขาด (โค้ดเดิมที่ดันจุดเข้ามาเอง)
  pad(){const k=this.p.length/3;while(this.a.length<k*4)this.a.push(0,0,0,1);while(this.f.length<k*4)this.f.push(0,0,0,0)}
  // o: x y z rx ry rz s sx sy sz, c2=สีด้านบน, loss=ผิวหลุด, drip=คราบน้ำจากขอบบน, sd=รหัส, thin=ไม่ทอดเงาซอก
  add(g,col,o={}){this.pad();const m=new T.Matrix4().compose(V(o.x||0,o.y||0,o.z||0),new T.Quaternion().setFromEuler(new T.Euler(o.rx||0,o.ry||0,o.rz||0)),V(o.sx||o.s||1,o.sy||o.s||1,o.sz||o.s||1));if(o.m)m.premultiply(o.m);
    let lay=o.t??TY.get(typeof col=='number'?col:col.k)??0;if(lay==Y.wood&&!o.plank&&/Cylinder|Cone|Lathe|Tube|Torus|Sphere|Extrude/.test(g.type))lay=Y.timber;if(!g.attributes.normal)g.computeVertexNormals();const uvs=realUV(g,o,lay);for(const v of uvs)this.u.push(v);g=g.clone();for(let k=0;k<g.attributes.position.count;k++)this.t.push(lay);g.computeBoundingBox();const y0=g.boundingBox.min.y,y1=g.boundingBox.max.y,ys=[];const q=g.attributes.position;for(let k=0;k<q.count;k++)ys.push((q.getY(k)-y0)/(y1-y0||1));g.applyMatrix4(m);
    const a=new T.Color(col),b=o.c2!=null?new T.Color(o.c2):a,k0=this.p.length/3,p=g.attributes.position,n=g.attributes.normal,c=new T.Color(),i0=this.i.length;
    for(let k=0;k<p.count;k++){this.p.push(p.getX(k),p.getY(k),p.getZ(k));this.n.push(n.getX(k),n.getY(k),n.getZ(k));c.copy(a).lerp(b,ys[k]);this.c.push(c.r,c.g,c.b);this.a.push(o.ao||0,o.loss||0,(o.drip||0)*ys[k],o.sd??1);this.f.push(0,0,0,0)}
    if(g.index)for(const v of g.index.array)this.i.push(v+k0);else for(let k=0;k<p.count;k++)this.i.push(k0+k);if(o.thin)this.th.push([i0,this.i.length]);return this}
  // กล่อง: ทำตรงไม่ผ่าน BoxGeometry, ทุกหน้ารู้ระยะถึงขอบ (เชดเดอร์ลบคมให้), ลายต่อเนื่องตามตำแหน่ง; o.skip = บิตหน้าที่ไม่ต้องมี (+x -x +y -y +z -z)
  box(w,h,d,col,o={}){this.pad();const sc=o.s||1,D=[w*(o.sx||sc),h*(o.sy||sc),d*(o.sz||sc)],O=[o.x||0,o.y||0,o.z||0];const rot=o.rx||o.ry||o.rz,m=rot?MX(O[0],O[1],O[2],o.ry||0,o.rx||0,o.rz||0):MI.identity().setPosition(O[0],O[1],O[2]);if(o.m)m.premultiply(o.m);const e=m.elements;
    let l=o.t??TY.get(typeof col=='number'?col:col.k)??0;const S=[...D].sort((a,b)=>a-b);if(l==Y.wood&&!o.plank&&S[1]<.34)l=Y.timber;const r=RP[l]||[1,1],lg=D[0]>D[1]*1.3&&D[0]>=D[2]?0:D[2]>D[1]*1.3?2:1,wd=isWood(l),rw=ROW[l],i0=this.i.length;
    _c1.set(col);const g2=o.c2!=null;if(g2)_c2.set(o.c2);else _c2.copy(_c1);const ls=o.loss||0,dr=o.drip||0,sd=o.sd??1,sk=o.skip||0;
    for(let f=0;f<6;f++){if(sk>>f&1)continue;const ax=f>>1,s=f&1?-1:1;let a=ax==0?1:0,b=ax==2?1:2;if(wd){if(b!=lg)[a,b]=[b,a]}else if(b!=1&&a==1)[a,b]=[b,a];
      const cyc=(b-a+3)%3==1&&(ax-b+3)%3==1?1:-1,k0=this.p.length/3,nx=e[ax*4]*s,ny=e[ax*4+1]*s,nz=e[ax*4+2]*s,ha=D[a]/2,hb=D[b]/2;const uo=O[a]+ax*.37+(rot?O[0]*.7+O[2]*.4:0),vo=rw&&D[b]<rw[1]&&!wd?rw[0]/r[1]:O[b];
      for(let q=0;q<4;q++){const pa=(q==1||q==2?1:-1)*ha,pb=(q>1?1:-1)*hb,v=[0,0,0];v[ax]=s*D[ax]/2;v[a]=pa;v[b]=pb;const[x,y,z]=v,ty=y>0?1:0;this.p.push(e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]);this.n.push(nx,ny,nz);const C=ty?_c2:_c1;this.c.push(C.r,C.g,C.b);this.u.push((pa+uo)*r[0],(pb+vo)*r[1]);this.t.push(l);this.a.push(o.ao||0,ls,dr*ty,sd);this.f.push(pa,pb,ha,hb)}
      cyc*s>0?this.i.push(k0,k0+1,k0+2,k0,k0+2,k0+3):this.i.push(k0,k0+2,k0+1,k0,k0+3,k0+2)}
    if(o.thin)this.th.push([i0,this.i.length]);return this}
  cyl(a,b,h,c,o,s=10){return this.add(new T.CylinderGeometry(a,b,h,s),c,o)}
  sph(r,c,o,s=14){return this.add(new T.SphereGeometry(r,s,Math.max(6,s*.7|0)),c,o)}
  cone(r,h,c,o,s=8){return this.add(new T.ConeGeometry(r,h,s),c,o)}
  lathe(pts,c,o,s=16){return this.add(new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),s),c,o)}
  tube(pts,r,c,o={},s=6,n=14){const cv=new T.CatmullRomCurve3(pts.map(p=>V(...p))),g=new T.TubeGeometry(cv,n,r,s);if(o.taper){const p=g.attributes.position;for(let i=0;i<=n;i++){const q=cv.getPointAt(i/n),k=1-(1-o.taper)*i/n;for(let j=0;j<=s;j++){const v=i*(s+1)+j;p.setXYZ(v,q.x+(p.getX(v)-q.x)*k,q.y+(p.getY(v)-q.y)*k,q.z+(p.getZ(v)-q.z)*k)}}}return this.add(g,c,o)}
  // จุดเดียว (พิกัดในกรอบ m)
  vtx(m,x,y,z,nx,ny,nz,u,v,l,C,ao,ls,dr,sd,fx=0,fy=0,hx=0,hy=0){const e=m.elements;this.p.push(e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]);const X=e[0]*nx+e[4]*ny+e[8]*nz,Q=e[1]*nx+e[5]*ny+e[9]*nz,Z=e[2]*nx+e[6]*ny+e[10]*nz,k=1/(Math.hypot(X,Q,Z)||1);this.n.push(X*k,Q*k,Z*k);this.c.push(C.r,C.g,C.b);this.u.push(u,v);this.t.push(l);this.a.push(ao,ls,dr,sd);this.f.push(fx,fy,hx,hy);return this.p.length/3-1}
  // สี่เหลี่ยมใดๆ สี่มุมทวนเข็ม P=[[x,y,z]*4] uv เป็นเมตร (ยาวตามด้านล่าง, สูงตามด้านข้าง)
  quad(m,P,col,o={}){this.pad();const l=o.t??0,r=RP[l]||[1,1],[a,b,c,d]=P,sub=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]],e1=sub(b,a),e2=sub(d,a),L1=Math.hypot(...e1),L2=Math.hypot(...e2),L3=Math.hypot(...sub(c,d));let n=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]];const k=1/(Math.hypot(...n)||1);n=n.map(v=>v*k);const C=_c1.set(col),D=o.c2!=null?_c2.set(o.c2):C,u0=o.u0||0,v0=o.v0||0,F=o.nf?0:1,sw=o.rot;
    const w=Math.max(L1,L3)/2,ofs=[e2[0]*e1[0]+e2[1]*e1[1]+e2[2]*e1[2]].map(v=>v/(L1||1))[0],U=[0,L1,ofs+L3,ofs],W=[0,0,L2,L2],ds=o.drip||0,dT=o.dripB||0;const ix=P.map((p,q)=>this.vtx(m,p[0],p[1],p[2],n[0],n[1],n[2],(sw?W[q]+v0:U[q]+u0)*r[0],(sw?U[q]+u0:W[q]+v0)*r[1],l,q>1?D:C,(o.ao||0),o.loss||0,q>1?ds:dT,o.sd??1,F*(U[q]-Math.max(L1,ofs+L3)/2-Math.min(0,ofs)/2),F*(W[q]-L2/2),F*w,F*L2/2));this.i.push(ix[0],ix[1],ix[2],ix[0],ix[2],ix[3]);return this}
  // ผนังระนาบ xy หันหน้า +z กว้าง w (กลาง x=0) สูง h จาก y=0 เจาะช่อง holes=[{x กลาง,y ล่าง,w,h,a:โค้งบนสูง,d:ลึก}] พร้อมวงกบปูนข้างใน
  wall(m,w,h,holes,col,o={}){this.pad();const l=o.t??Y.plaster,r=RP[l]||[1,1],C=new T.Color(col),D=new T.Color(o.c2??col),u0=o.u0||0,v0=o.v0||0,st=o.st||1.35,sd=o.sd??1,ls=o.loss||0,K=new T.Color();
    const cut=(L,a,b)=>{const s=[a,b,...L.filter(v=>v>a+.02&&v<b-.02)].sort((p,q)=>p-q),out=[s[0]];for(let i=1;i<s.length;i++){if(s[i]-out[out.length-1]<.012&&i<s.length-1)continue;const g=s[i]-out[out.length-1],n=Math.ceil(g/st);const z=out[out.length-1];for(let k=1;k<=n;k++)out.push(z+g*k/n)}return out};
    const xs=cut(holes.flatMap(q=>[q.x-q.w/2,q.x+q.w/2]),-w/2,w/2),ys=cut([...holes.flatMap(q=>[q.y,q.y+q.h,...(q.y>.9?[q.y-.55]:[])]),h-.5],0,h);
    const dr=(x,y)=>{let v=(o.drip??.6)*Math.exp(-(h-y)/.7);for(const q of holes)if(q.y>.5&&y<=q.y+.01&&Math.abs(x-q.x)<q.w/2+.02)v=Math.max(v,.85*Math.exp(-(q.y-y)/.8));return v};
    const lf=o.lossF||(()=>ls),V_=(x,y)=>{K.copy(C).lerp(D,y/h);return this.vtx(m,x,y,0,0,0,1,(x+u0)*r[0],(y+v0)*r[1],l,K,0,lf(x,y),dr(x,y),sd,x,y-h/2,w/2,h/2)};
    const id=xs.map(x=>ys.map(y=>-1)),G_=(i,j)=>id[i][j]<0?id[i][j]=V_(xs[i],ys[j]):id[i][j],inH=(x,y)=>holes.find(q=>Math.abs(x-q.x)<q.w/2&&y>q.y&&y<q.y+q.h);
    for(let i=0;i<xs.length-1;i++)for(let j=0;j<ys.length-1;j++){if(inH((xs[i]+xs[i+1])/2,(ys[j]+ys[j+1])/2))continue;const a=G_(i,j),b=G_(i+1,j),c=G_(i+1,j+1),d=G_(i,j+1);this.i.push(a,b,c,a,c,d)}
    for(const q of holes){const x0=q.x-q.w/2,x1=q.x+q.w/2,y0=q.y,y1=q.y+q.h,z=-(q.d??o.d??.18),jc=o.jc??col,oo={t:l,sd,loss:ls*.5,ao:.12},ya=y1-(q.a||0);
      this.quad(m,[[x0,y0,0],[x0,y0,z],[x0,ya,z],[x0,ya,0]],jc,oo);this.quad(m,[[x1,y0,z],[x1,y0,0],[x1,ya,0],[x1,ya,z]],jc,oo);if(y0>.05)this.quad(m,[[x0,y0,0],[x1,y0,0],[x1,y0,z],[x0,y0,z]],jc,{...oo,drip:.6});
      if(!q.a)this.quad(m,[[x0,y1,z],[x1,y1,z],[x1,y1,0],[x0,y1,0]],jc,{...oo,ao:.35});
      else{const n=q.n||8,A=[];for(let i=0;i<=n;i++){const t=Math.PI*(1-i/n);A.push([q.x+Math.cos(t)*q.w/2,ya+Math.sin(t)*q.a])}for(let i=0;i<n;i++){const[a,b]=[A[i],A[i+1]],ix=[V_(...a),V_(...b),V_(b[0],y1),V_(a[0],y1)];this.i.push(ix[0],ix[1],ix[2],ix[0],ix[2],ix[3]);this.quad(m,[[a[0],a[1],z],[b[0],b[1],z],[b[0],b[1],0],[a[0],a[1],0]],jc,{...oo,ao:.3,nf:1})}}}
    return this}
  // คิ้ว/บัว: ลากหน้าตัด pts=[[z,y]..] (ล่าง→บน) ไปตามแกน x ยาว len
  prof(m,len,pts,col,o={}){let s0=0;const n=Math.max(1,Math.ceil(len/(o.st||6)));for(let i=0;i<pts.length-1;i++){const[a,b]=[pts[i],pts[i+1]],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1e-4)continue;for(let k=0;k<n;k++){const x0=-len/2+len*k/n,x1=-len/2+len*(k+1)/n;this.quad(m,[[x0,a[1],a[0]],[x1,a[1],a[0]],[x1,b[1],b[0]],[x0,b[1],b[0]]],col,{...o,u0:(o.u0||0)+x0,v0:(o.v0||0)+a[1]})}s0+=L}
    if(!o.open)for(const e of[-1,1]){const S=new T.Shape();S.moveTo(-e*pts[0][0],pts[0][1]);for(const q of pts.slice(1))S.lineTo(-e*q[0],q[1]);this.add(new T.ShapeGeometry(S),col,{t:o.t,loss:o.loss,m:m.clone().multiply(MX(e*len/2,0,0,e*Math.PI/2))})}return this}
  // บัวรอบผังสี่เหลี่ยม hx,hz: pts=[[ยื่น,y]..]
  ring(m,hx,hz,pts,col,o={}){for(let i=0;i<pts.length-1;i++){const[a,b]=[pts[i],pts[i+1]];if(Math.hypot(a[0]-b[0],a[1]-b[1])<1e-4)continue;for(let k=0;k<4;k++){const A=k%2?hz:hx,Z=k%2?hx:hz,mm=m.clone().multiply(MX(0,0,0,k*Math.PI/2)),n=Math.max(1,Math.ceil(2*A/(o.st||5)));for(let q=0;q<n;q++){const t0=-1+2*q/n,t1=-1+2*(q+1)/n;this.quad(mm,[[t0*(A+a[0]),a[1],Z+a[0]],[t1*(A+a[0]),a[1],Z+a[0]],[t1*(A+b[0]),b[1],Z+b[0]],[t0*(A+b[0]),b[1],Z+b[0]]],col,{...o,u0:k*1.7+t0*A,v0:a[1]})}}}
    if(o.top){const[e,y]=pts[pts.length-1];this.quad(m,[[-hx-e,y,hz+e],[hx+e,y,hz+e],[hx+e,y,-hz-e],[-hx-e,y,-hz-e]],o.topc??col,{...o,t:o.topt??o.t,drip:0})}return this}
  // อบเงาซอกลงจุด: ทำกริดทึบแล้วยิงรังสีสั้นๆ (c = ขนาดช่อง ม., gy = ระดับพื้น)
  bake(c=.3,o={}){this.pad();const P=this.p,N=this.n,A=this.a,I=this.i;let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<P.length;i++){const k=i%3;if(P[i]<lo[k])lo[k]=P[i];if(P[i]>hi[k])hi[k]=P[i]}
    while((hi[0]-lo[0])*(hi[1]-lo[1])*(hi[2]-lo[2])/c**3>2.4e6)c*=1.25;const X=Math.ceil((hi[0]-lo[0])/c)+3,H=Math.ceil((hi[1]-lo[1])/c)+3,Z=Math.ceil((hi[2]-lo[2])/c)+3,g=new Uint8Array(X*H*Z),ox=lo[0]-c,oy=lo[1]-c,oz=lo[2]-c;
    let ti=0;const th=this.th;for(let i=0;i<I.length;i+=3){while(ti<th.length&&i>=th[ti][1])ti++;if(ti<th.length&&i>=th[ti][0]){i=th[ti][1]-3;continue}const a=I[i]*3,b=I[i+1]*3,d=I[i+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],wx=P[d]-P[a],wy=P[d+1]-P[a+1],wz=P[d+2]-P[a+2],s=c*.55,nu=Math.max(1,Math.ceil(Math.hypot(ux,uy,uz)/s)),nw=Math.max(1,Math.ceil(Math.hypot(wx,wy,wz)/s));
      for(let j=0;j<=nu;j++){const p=j/nu;for(let k=0;k<=nw*(1-p)+.01;k++){const q=k/nw;g[((P[a]+ux*p+wx*q-ox)/c|0)+X*(((P[a+1]+uy*p+wy*q-oy)/c|0)+H*((P[a+2]+uz*p+wz*q-oz)/c|0))]=1}}}
    const DR=[];for(let i=0;i<34;i++){const y=1-2*(i+.5)/34,r=Math.sqrt(1-y*y),t=i*2.39996;DR.push([Math.cos(t)*r,y,Math.sin(t)*r])}const TS=[1.05,2.1,3.4,5.2,7.6],gy=o.gy??-1e9,M_=new Map(),str=o.k??1;
    for(let i=0;i<P.length;i+=3){const nx=N[i],ny=N[i+1],nz=N[i+2],x=P[i]+nx*c*1.15,y=P[i+1]+ny*c*1.15,z=P[i+2]+nz*c*1.15;const key=(((x-ox)/c*2|0)+((y-oy)/c*2|0)*4096+((z-oz)/c*2|0)*16777216)*27+(Math.round(nx)+1)*9+(Math.round(ny)+1)*3+Math.round(nz)+1;let v=M_.get(key);
      if(v===undefined){let s=0,w=0;for(const d of DR){const q=d[0]*nx+d[1]*ny+d[2]*nz;if(q<.12)continue;w+=q;for(let k=0;k<5;k++){const t=TS[k]*c,Yy=y+d[1]*t;if(Yy<gy){s+=q*(1-k*.13);break}const a=(x+d[0]*t-ox)/c|0,b=(Yy-oy)/c|0,e=(z+d[2]*t-oz)/c|0;if(a<0||b<0||e<0||a>=X||b>=H||e>=Z)break;if(g[a+X*(b+H*e)]){s+=q*(1-k*.15);break}}}v=Math.max(0,Math.min(1,(s/w-.10)*1.12))*str;M_.set(key,v)}
      const k=i/3*4;A[k]=Math.min(1,Math.max(A[k],v))}return this}
  // ข้อมูลจุดบีบ: นอร์มัล/ขอบเป็น int16 เงา-คราบเป็น uint8 (aF หน่วย = 64 ม.)
  geo(){this.pad();const g=new T.BufferGeometry(),n=this.p.length/3,F=(q,a,k)=>g.setAttribute(q,new T.Float32BufferAttribute(a,k)),N=new Int16Array(n*4),A=new Uint8Array(n*4),E=new Int16Array(n*4),M=new Float32Array(n*2),q16=v=>Math.max(-32767,Math.min(32767,Math.round(v*32767)));
    for(let i=0;i<n;i++){for(let k=0;k<3;k++){N[i*4+k]=q16(this.n[i*3+k]);A[i*4+k]=Math.max(0,Math.min(255,this.a[i*4+k]*255+.5))}for(let k=0;k<4;k++)E[i*4+k]=q16(this.f[i*4+k]/64);M[i*2]=this.t[i];M[i*2+1]=this.a[i*4+3]}
    F('position',this.p,3);g.setAttribute('normal',new T.BufferAttribute(N,4,true));F('color',this.c,3);F('aU',this.u,2);g.setAttribute('aM',new T.BufferAttribute(M,2));g.setAttribute('aB',new T.BufferAttribute(A,4,true));g.setAttribute('aF',new T.BufferAttribute(E,4,true));g.setIndex(this.i);g.computeBoundingSphere();return g}
  mesh(mat=MAT,sh=true){const m=new T.Mesh(this.geo(),mat);m.castShadow=sh;m.receiveShadow=sh;return m}}

// ---------- หลังคาไทย: ผืนหนาจริง มีฝ้า จันทัน ปั้นลม ครอบสัน ----------
// o: x0 z0, l=ยาวตามสัน, P=[[ครึ่งกว้าง,y]..] จากชายคาถึงบน (จบที่ 0 = ถึงสัน), th หนา, col bord(ขอบกระเบื้องสีต่าง) sof edge(สีปั้นลม) raft=ระยะจันทัน w0=ครึ่งกว้างถึงผนัง
export function thaiRoof(b,o){const{l,P,col}=o,x0=o.x0||0,z0=o.z0||0,th=o.th||.11,t=o.t??Y.tile,sof=o.sof??0x5a4028,ed=o.edge??0x4a2e1c,et=o.et??Y.timber,m=MX(x0,0,z0),n=P.length-1,hl=l/2,bw=o.bw||0,bc=o.bord??col,ls=o.loss||0,nz=Math.max(2,Math.ceil(l/1.6)),sag=o.sag??.06;
  const nr=i=>{const[a,c]=[P[Math.max(0,i-1)],P[Math.min(n,i+1)]],L=Math.hypot(a[0]-c[0],c[1]-a[1]);return[(c[1]-a[1])/L,(a[0]-c[0])/L]},Up=P.map((p,i)=>{const q=nr(i);return[p[0]+(i==n&&p[0]<.01?0:q[0]*th*.5),p[1]+q[1]*th*.5]}),Dn=P.map((p,i)=>{const q=nr(i);return[Math.max(0,p[0]-q[0]*th*.5),p[1]-q[1]*th*.5]});
  const lift=(z,i)=>sag*Math.abs(z/hl)**3*(1-i/n*.5)*(o.lift||1);
  for(const s of[-1,1]){let v=0;const zs=[];if(bw)zs.push(-hl,-hl+bw);for(let k=bw?1:0;k<nz-(bw?1:0)+1;k++){const z=-hl+l*k/nz;if(!bw||Math.abs(z)<hl-bw-.2)zs.push(z)}if(bw)zs.push(hl-bw,hl);zs.sort((a,b)=>a-b);
    const seg=[];for(let i=0;i<n;i++){const L=Math.hypot(Up[i+1][0]-Up[i][0],Up[i+1][1]-Up[i][1]);if(bw&&i==0&&L>bw*1.3){const f=bw/L;seg.push([0,0,f,1],[0,f,1,0])}else if(bw&&i==n-1&&P[n][0]<.01&&L>bw*1.3){const f=1-bw*.7/L;seg.push([i,0,f,0],[i,f,1,1])}else seg.push([i,0,1,0])}
    for(const[i,f0,f1,bd]of seg){const[a,c]=[Up[i],Up[i+1]],L=Math.hypot(c[0]-a[0],c[1]-a[1]),p=[a[0]+(c[0]-a[0])*f0,a[1]+(c[1]-a[1])*f0],q=[a[0]+(c[0]-a[0])*f1,a[1]+(c[1]-a[1])*f1],vv=v+L*f0;if(f1==1)v+=L;
      for(let k=0;k<zs.length-1;k++){const A=zs[k],Z=zs[k+1],e=bd||(bw&&(Math.abs(A)>hl-.01||Math.abs(Z)>hl-.01));const Q=[[s*p[0],p[1]+lift(Z,i+f0),Z],[s*p[0],p[1]+lift(A,i+f0),A],[s*q[0],q[1]+lift(A,i+f1),A],[s*q[0],q[1]+lift(Z,i+f1),Z]];if(s<0)Q.splice(0,4,Q[1],Q[0],Q[3],Q[2]);
        b.quad(m,Q,e?bc:col,{t,nf:1,loss:ls,u0:s>0?-Z:A,v0:vv,drip:0})}}
    for(let i=0;i<n;i++){const[a,c]=[Dn[i],Dn[i+1]];for(let k=0;k<nz;k++){const A=-hl+l*k/nz,Z=-hl+l*(k+1)/nz;const Q=[[s*a[0],a[1]+lift(A,i),A],[s*a[0],a[1]+lift(Z,i),Z],[s*c[0],c[1]+lift(Z,i+1),Z],[s*c[0],c[1]+lift(A,i+1),A]];if(s<0)Q.splice(0,4,Q[1],Q[0],Q[3],Q[2]);b.quad(m,Q,sof,{t:Y.wood,nf:1,u0:A,v0:i*1.7,ao:.25,rot:1})}}
    // เชิงชาย
    for(let k=0;k<nz;k++){const A=-hl+l*k/nz,Z=-hl+l*(k+1)/nz;const Q=[[s*(Dn[0][0]+.02),Dn[0][1]-.05+lift(Z,0),Z],[s*(Dn[0][0]+.02),Dn[0][1]-.05+lift(A,0),A],[s*Up[0][0],Up[0][1]-.02+lift(A,0),A],[s*Up[0][0],Up[0][1]-.02+lift(Z,0),Z]];if(s<0)Q.splice(0,4,Q[1],Q[0],Q[3],Q[2]);b.quad(m,Q,ed,{t:et,u0:A,rot:1,drip:.5})}
    // จันทันโผล่ใต้ชายคา
    if(o.raft){const a=Dn[0],c=Dn[1],w0=o.w0||c[0],f=Math.min(1,(a[0]-w0)/(a[0]-c[0]||1)),L=Math.hypot(a[0]-c[0],c[1]-a[1])*f,cx=(a[0]+a[0]+(c[0]-a[0])*f)/2-.03,cy=(a[1]+a[1]+(c[1]-a[1])*f)/2-.055,an=Math.atan2(c[1]-a[1],a[0]-c[0]);const N=Math.round((l-.5)/o.raft);for(let k=0;k<=N;k++){const z=-hl+.25+(l-.5)*k/N;b.box(L,.09,.06,sof,{t:Y.timber,m,x:s*cx,y:cy+lift(z,.3)*.6,z,rz:-s*an,skip:o.rs??4})}b.box(.09,.11,l-.3,sof,{t:Y.timber,m,x:s*(a[0]-.42),y:a[1]+.42*Math.tan(an)-.10,z:0})}}
  // หน้าจั่วปลายแผ่น + ปั้นลม
  for(const e of[-1,1]){const Z=e*(hl+.035),bh=o.bh||.26,bt=o.bt||.07;for(const s of[-1,1])for(let i=0;i<n;i++){const p=[P[i][0],P[i][1]+lift(hl,i)],q=[P[i+1][0],P[i+1][1]+lift(hl,i+1)],na=nr(i),nb=nr(i+1),up=.10+th*.5,lo=bh-up;const A=[s*(p[0]+na[0]*up),p[1]+na[1]*up],D=[s*(p[0]-na[0]*lo),p[1]-na[1]*lo],B_=[s*(q[0]<.01?0:q[0]+nb[0]*up),q[1]+nb[1]*up+(q[0]<.01?.03:0)],C_=[s*(q[0]<.01?0:q[0]-nb[0]*lo),q[1]-nb[1]*lo];
      const F=(z,f)=>{const Q=[[...D,z],[...A,z],[...B_,z],[...C_,z]];if((s*f)<0)Q.reverse();b.quad(m,Q,ed,{t:et,drip:.2,loss:ls,nf:1})};F(Z+e*bt/2,e);F(Z-e*bt/2,-e);const T_=[[...A,Z+bt/2],[...A,Z-bt/2],[...B_,Z-bt/2],[...B_,Z+bt/2]];if(s<0)T_.reverse();b.quad(m,T_,ed,{t:et,rot:1});const U_=[[...D,Z-bt/2],[...D,Z+bt/2],[...C_,Z+bt/2],[...C_,Z-bt/2]];if(s<0)U_.reverse();b.quad(m,U_,ed,{t:et,rot:1})}}
  // ครอบสัน
  if(P[n][0]<.01){const y=Up[n][1],rc=o.ridge??0xb8ae9c;b.add(new T.CylinderGeometry(.13,.15,l+.1,7,Math.ceil(l/1.4),true,0,Math.PI).rotateZ(Math.PI/2).rotateY(Math.PI/2).rotateZ(0),rc,{t:Y.plaster,x:x0,y:y-.05,z:z0,loss:.1})}
  return{Up,Dn,lift}}
// เขาโค้งแบน (ช่อฟ้า หางหงส์ ตัวเหงา) อยู่ในระนาบ yz หรือ xy
export function horn(b,pts,r,col,o={}){const m=(o.m?o.m.clone():new T.Matrix4()).multiply(MX(o.x||0,o.y||0,o.z||0,o.ry||0));b.tube(pts,r,col,{t:o.t??Y.gilt,m,sx:o.fl??.5,taper:o.tp??.12},o.sg||6,o.n||10)}
// ใบระกาเรียงบนปั้นลม
function baiRaka(b,o,P,step,h,col,t){const x0=o.x0||0,z0=o.z0||0,hl=o.l/2;for(const e of[-1,1])for(const s of[-1,1])for(let i=0;i<P.length-1;i++){const[a,c]=[P[i],P[i+1]],L=Math.hypot(c[0]-a[0],c[1]-a[1]),n=Math.max(1,Math.round(L/step)),tx=(c[0]-a[0])/L,ty=(c[1]-a[1])/L,nx=ty,ny=-tx;for(let k=0;k<n;k++){const f=(k+.5)/n,X=a[0]+(c[0]-a[0])*f+nx*.13,Q=a[1]+(c[1]-a[1])*f+ny*.13+.05,w=step*.42;const p=[[X-tx*w,Q-ty*w],[X+tx*w,Q+ty*w],[X+tx*w*.55+nx*h*.55,Q+ty*w*.55+ny*h*.55],[X+tx*w*1.35+nx*h,Q+ty*w*1.35+ny*h],[X-tx*w*.5+nx*h*.5,Q-ty*w*.5+ny*h*.5]].map(q=>[s*q[0],q[1]]);const S=new T.Shape();S.moveTo(...p[0]);p.slice(1).forEach(q=>S.lineTo(...q));b.add(new T.ExtrudeGeometry(S,{depth:.06,bevelEnabled:false}),col,{t,x:x0,z:z0+e*(hl+.035)-.03,thin:1})}}}
// แผ่นหน้าจั่วเต็มใต้ปั้นลม (รูปตามแนวหลังคา)
function gablePanel(b,P,z,y0,col,o={}){const S=new T.Shape(),k=o.k??.95,L=P.map(p=>[p[0]*k,Math.max(y0,p[1]-(o.dn??.12))]);S.moveTo(-L[0][0],y0);S.lineTo(L[0][0],y0);for(const p of L)S.lineTo(p[0],p[1]);for(const p of L.slice().reverse())S.lineTo(-p[0],p[1]);S.closePath();b.lastK=b.p.length/3;b.add(new T.ExtrudeGeometry(S,{depth:o.d||.1,bevelEnabled:false}),col,{t:o.t??Y.wood,x:o.x0||0,z:z-(o.d||.1)/2,loss:o.loss||0,ao:o.ao||0,plank:1});if(o.uv){const n=b.p.length/3;for(let i=b.lastK;i<n;i++){b.u[i*2]*=o.uv;b.u[i*2+1]*=o.uv}}}
// หน้าต่าง/ประตูไม้: วงกบ บานเปิดคู่ ห้องข้างใน  (m = ผนัง, z=0 ผิวผนัง)
export function woodWin(b,m,x,y,w,h,o={}){const f=o.f??.07,d=o.d??.14,c=o.col??0x6a4c32,fr=o.fr??0x553a26,sd=o.sd??1.3,t=o.t??Y.panel,code=o.code??(2+3/32),op=o.open??1.9,lt=o.lt??Y.timber;
  b.box(f,h+f*2,d+.05,fr,{t:lt,m,x:x-w/2-f/2+.012,y:y+h/2,z:-d/2+.05});b.box(f,h+f*2,d+.05,fr,{t:lt,m,x:x+w/2+f/2-.012,y:y+h/2,z:-d/2+.05});b.box(w+f*2+.08,f,d+.08,fr,{t:lt,m,x,y:y+h+f/2-.012,z:-d/2+.06,drip:.4});b.box(w+f*2+.16,f*.9,d+.16,fr,{t:lt,m,x,y:y-f*.45+.012,z:-d/2+.10});
  b.quad(m,[[x-w/2,y,-d],[x+w/2,y,-d],[x+w/2,y+h,-d],[x-w/2,y+h,-d]],fr,{t:o.glass?Y.glass:Y.hole,sd});
  if(op!=null)for(const e of[-1,1]){const a=o.op2!=null&&e>0?o.op2:op;if(a==null)continue;const bw=w/2-.008;b.box(bw,h-.02,.035,c,{t,sd:code,m:m.clone().multiply(MX(x+e*w/2,y+h/2,.075,-e*a)),x:-e*bw/2,loss:o.loss||0,thin:a>.2?1:0})}}
// โอ่งดิน
const jar=(b,x,z,s,c,o={})=>{b.lathe([[0,0],[.22,0],[.34,.16],[.40,.42],[.34,.66],[.24,.78],[.27,.84],[.27,.88],[.22,.88],[.20,.80]],c,{t:Y.tile,...o,t:o.t??Y.plaster,x,z,y:o.y||0,s,c2:o.c2},12);if(o.lid)b.cyl(.30*s,.31*s,.03,0x6a4c32,{t:Y.wood,plank:1,x,y:(o.y||0)+.90*s,z},12)};
// เรือนไทยภาคกลาง: ใต้ถุนสูง ฝาปะกน ชายคาสองชั้น ระเบียงหน้า (ฐานเท่าเดิม พื้นบน y=2.21)
export function house(k){const b=new B(),v=k%3,r=rng(k*31+5),W=[0xa07c58,0xa88862,0x8f6c4e][v],W2=[0x80624a,0x886c50,0x745640][v],R=[0x9c6a50,0x8c6a58,0xa27660][v],PO=0x7c654c,m0=new T.Matrix4(),dk=.05;
  for(const x of[-2.6,0,2.6])for(const z of[-2,2]){b.cyl(.135,.165,2.75,PO,{t:Y.timber,x,y:.72,z,loss:.1},9);b.cyl(.24,.29,.42,0x8c8474,{t:Y.concrete,x,y:.06,z},9)}
  for(const z of[-2,2])b.box(6.1,.2,.13,PO,{t:Y.timber,y:1.93,z});for(let i=0;i<9;i++)b.box(.09,.15,5.0,PO,{t:Y.timber,x:-2.95+i*.7375,y:2.045,z:0,skip:4});
  b.box(6.4,.055,5.2,0x7d6448,{t:Y.wood,plank:1,y:2.183,loss:.25});b.box(6.46,.2,.05,W2,{t:Y.timber,y:2.1,z:2.61});b.box(6.46,.2,.05,W2,{t:Y.timber,y:2.1,z:-2.61});for(const e of[-1,1])b.box(.05,.2,5.2,W2,{t:Y.timber,x:e*3.21,y:2.1});
  // ฝาเรือน 4.6x3.6 สอบเข้าบนเล็กน้อย ช่องเปิดจริง
  const y0=2.21,H=2.45,cx=.5,cz=-.4,sh=(ang,off)=>{const q=MX(cx,y0,cz,ang).multiply(MX(0,0,off)),s=new T.Matrix4().set(1,0,0,0,0,1,0,0,0,-.022,1,0,0,0,0,1);return q.multiply(s)};const lit=(k%3!=1?200:0)+3.1+k*1.7; // 200+ = จุดไฟแน่นอนตอนกลางคืน
  const F=sh(0,1.8),Bk=sh(Math.PI,1.8),Rt=sh(Math.PI/2,2.3),Lf=sh(-Math.PI/2,2.3),pw=(m,w,hs,n)=>b.wall(m,w,H,hs.map(q=>({...q,d:.09})),W,{t:Y.panel,sd:n+4/32,loss:.28,drip:.5,c2:W2,jc:W2});
  pw(F,4.6,[{x:-.62,y:0,w:.92,h:1.78},{x:1.15,y:.72,w:.82,h:1.05}],7);pw(Bk,4.6,[{x:-.9,y:.72,w:.82,h:1.05}],7);pw(Rt,3.6,[{x:0,y:.72,w:.9,h:1.05}],5);pw(Lf,3.6,[{x:.2,y:.72,w:.82,h:1.05}],5);
  const wn=(m,x,w,sd,a,a2)=>{woodWin(b,m,x,.72,w,1.05,{col:W,fr:W2,sd,open:a,op2:a2,loss:.3,code:1+3/32});b.box(w+.12,.26,.05,W2,{t:Y.gilt,m,x,y:.55,z:.04,skip:32})};wn(F,1.15,.82,lit,2.3,2.55);wn(Bk,-.9,.82,3.7,2.2);wn(Rt,0,.9,lit+.3,2.4,1.9);wn(Lf,.2,.82,5.1,.0,.0);
  woodWin(b,F,-.62,.02,.92,1.76,{col:W2,fr:W2,sd:lit+.6,open:2.35,op2:0,loss:.25,code:1+4/32});
  for(const x of[-1.8,2.8])for(const z of[-2.2,1.4])b.cyl(.085,.10,H+.35,W2,{t:Y.timber,x:x<0?x+.02:x-.02,y:y0+H/2+.1,z:z+(z<0?.02:-.02)},8);for(const z of[-2.14,1.34])b.box(4.9,.15,.1,W2,{t:Y.timber,x:cx,y:y0+H+.02,z});for(const x of[-1.74,2.74])b.box(.1,.15,3.9,W2,{t:Y.timber,x,y:y0+H-.08,z:cz});b.box(4.72,.13,3.72,W2,{t:Y.timber,x:cx,y:y0+.065,z:cz});
  // เสาระเบียงหน้า ลูกกรง
  for(const x of[-3.05,-1.72,3.05]){b.box(.1,1.0,.1,W2,{t:Y.timber,x,y:2.7,z:2.5});b.sph(.075,W2,{t:Y.timber,x,y:3.26,z:2.5},7)}for(const z of[.9,-.7])for(const x of[-3.05])b.box(.1,1.0,.1,W2,{t:Y.timber,x,y:2.7,z});
  const rail=(x0,z0,x1,z1)=>{const dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz),a=Math.atan2(-dz,dx),m=MX((x0+x1)/2,0,(z0+z1)/2,a),n=Math.round(L/.2);b.box(L,.06,.09,W2,{t:Y.timber,m,y:3.12});b.box(L,.05,.06,W2,{t:Y.timber,m,y:2.40});for(let i=1;i<n;i++)b.box(.035,.68,.035,W2,{t:Y.timber,m,x:-L/2+L*i/n,y:2.76,thin:1,skip:12})};rail(-1.72,2.5,3.05,2.5);rail(-3.05,2.5,-3.05,-.7);rail(3.05,2.5,3.05,1.6);
  // หลังคา: ผืนหลักชัน + กันสาดลาด
  const yr=7.55,main=[[2.35,4.95],[1.55,5.78],[.75,6.68],[0,yr]],sk=[[3.32,4.16],[2.55,4.58],[1.9,5.02]],L=5.6;
  thaiRoof(b,{l:L,P:sk,col:R,sof:0x5d4832,edge:W2,raft:.62,w0:2.3,bh:.2,loss:.2});const mr={l:L+.35,P:main,col:R,sof:0x5d4832,edge:W2,bh:.3,ridge:0xa39a88,loss:.2};thaiRoof(b,mr);
  for(const e of[-1,1]){const Z=e*((L+.35)/2+.035);gablePanel(b,main,e*(L/2-.42),4.72,W,{t:Y.wood,loss:.3,ao:.15});for(let i=0;i<5;i++)b.box(2*(2.05-i*.42),.05,.05,W2,{t:Y.timber,y:5.0+i*.45,z:e*(L/2-.35)});b.box(.12,yr-4.9,.06,W2,{t:Y.timber,y:(yr+4.5)/2,z:e*(L/2-.34)});
    for(const s of[-1,1]){horn(b,[[0,0,0],[0,.02,.30],[0,.20,.52],[0,.46,.56]],.085,W2,{t:Y.timber,x:s*2.35,y:4.98,z:Z,ry:s*Math.PI/2,fl:.5,tp:.25,n:6,sg:5});horn(b,[[0,0,0],[0,0,.24],[0,.14,.42],[0,.34,.44]],.07,W2,{t:Y.timber,x:s*3.32,y:4.2,z:e*(L/2+.035),ry:s*Math.PI/2,fl:.5,tp:.25,n:6,sg:5})}
    horn(b,[[0,-.1,0],[0,.3,0],[0,.62,e*.04],[0,.95,e*.0]],.07,W2,{t:Y.timber,y:yr,z:Z,fl:.7,tp:.2,n:5,sg:5})}
  // ฝ้าใต้ชายคากันสาดปิดช่องระหว่างผืน
  for(const s of[-1,1])b.box(.05,.5,L-.3,W2,{t:Y.wood,x:s*2.28,y:4.86});
  // บันได: แม่บันไดเอียงเข้าหาพื้น ลูกนอน 7 ขั้น
  {const x=-2.4,n=9,z0=2.62,z1=4.80,L2=Math.hypot(2.2,z1-z0),an=Math.atan2(2.2,z1-z0);for(const e of[-1,1]){b.box(.06,.2,L2+.15,W2,{t:Y.timber,x:x+e*.60,y:1.08,z:(z0+z1)/2,rx:an});b.box(.08,1.15,.08,W2,{t:Y.timber,x:x+e*.60,y:.55,z:z1-.1});b.box(.05,.06,L2*.95,W2,{t:Y.timber,x:x+e*.60,y:1.95,z:(z0+z1)/2+.02,rx:an})}for(let i=0;i<n-1;i++){const f=(i+1)/n;b.box(1.16,.05,.29,0x7d6448,{t:Y.timber,x,y:2.2*(1-f),z:z0+(z1-z0)*f})}b.box(1.5,.14,.8,0x8c8474,{t:Y.concrete,x,y:.03,z:z1+.35})}
  // ใต้ถุนและลาน: โอ่ง แคร่ ฟืน ตะกร้า ผ้าตาก
  jar(b,2.3,2.95,1,0x6e4a36,{lid:1});jar(b,1.45,3.05,.82,0x5a4236,{});b.box(1.9,.05,1.0,0x8a7250,{t:Y.wood,plank:1,x:1.2,y:.46,z:-.2});for(const x of[.35,2.05])for(const z of[-.6,.2])b.box(.07,.44,.07,PO,{t:Y.timber,x,y:.22,z});
  for(let i=0;i<14;i++)b.cyl(.055+r()*.02,.06,.95,[0x6a5440,0x7a6550,0x57432f][i%3],{t:Y.bark,x:-1.6+(i%5)*.13+(i/5|0)*.06,y:.07+(i/5|0)*.115,z:-1.0,rx:Math.PI/2},6);b.lathe([[0,0],[.22,.02],[.30,.26],[.32,.30],[.27,.29]],0x9a8456,{t:Y.cloth,x:.95,y:.49,z:-.25},10);
  if(v!=1){b.tube([[-3.05,3.3,2.45],[-3.03,3.22,.9],[-3.05,3.3,-.7]],.012,0x2a2622,{t:Y.none,thin:1},3,6);for(let i=0;i<3;i++)b.box(.02,.62+.1*(i%2),.5,[0x8a4a3e,0x5a6a72,0xa89a78][i],{t:Y.cloth,x:-3.05,y:2.95-.05*(i%2),z:.25+i*.62-.3,thin:1})}
  if(v==1)b.box(2.3,.03,1.7,0x8f8b84,{t:Y.corr,loss:.7,x:2.6,y:5.02,z:.9,rz:-.62,thin:1});
  return b.bake(.2,{gy:-.1}).geo()}
const FLIP=Math.PI,W3=0xddd4c0,GOL=0xd0a244;
// ซุ้มหน้าต่าง/ประตูปิดทอง ทรงบันแถลงซ้อน
function sum(b,m,x,y,w,h,s=1){const G=GOL,o={t:Y.gilt,m};for(const e of[-1,1]){b.box(.16*s,h+.1,.16*s,G,{...o,x:x+e*(w/2+.08*s),y:y+h/2,z:.07*s});b.box(.24*s,.16*s,.24*s,G,{...o,x:x+e*(w/2+.08*s),y:y+.02,z:.09*s});b.box(.24*s,.12*s,.24*s,G,{...o,x:x+e*(w/2+.08*s),y:y+h+.02,z:.09*s})}b.box(w+.62*s,.12*s,.30*s,G,{...o,x,y:y-.09*s,z:.11*s});b.box(w+.56*s,.13*s,.28*s,G,{...o,x,y:y+h+.12*s,z:.1*s});
  for(const[k,z,hh]of[[1,.03,1],[.68,.10,.78]]){const W=(w+.5*s)*k/2,Q=h*.40*hh+.25*s,S=new T.Shape(),y1=y+h+.18*s;S.moveTo(-W,0);S.lineTo(W,0);S.quadraticCurveTo(W*.98,Q*.30,W*.55,Q*.42);S.quadraticCurveTo(W*.18,Q*.56,W*.10,Q*.86);S.lineTo(0,Q*1.32);S.lineTo(-W*.10,Q*.86);S.quadraticCurveTo(-W*.18,Q*.56,-W*.55,Q*.42);S.quadraticCurveTo(-W*.98,Q*.30,-W,0);b.add(new T.ExtrudeGeometry(S,{depth:.10*s,bevelEnabled:true,bevelSize:.02,bevelThickness:.03,bevelSegments:1,curveSegments:5}),G,{...o,x,y:y1,z:z*s})}}
// อุโบสถ: ฐานบัว ผนังปูนจริงมีช่องหน้าต่าง เสาหัวบัว หลังคาซ้อนสามชั้น
export function temple(){const b=new B(),m0=new T.Matrix4(),W=W3,Go=GOL,RD=0x7a3830,GN=0x3f6a50,OR=0x9c5c34,pl={t:Y.plaster};
  b.ring(m0,8.5,11.5,[[.0,-2.6],[.0,.12],[-.10,.16],[-.16,.30],[-.30,.42],[-.30,.60],[-.16,.72],[-.10,.80],[0,.84],[0,1]],0xb8ae9a,{t:Y.stone,top:1,topt:Y.paver,topc:0x9a8f7e,drip:.3,st:3});
  b.ring(m0,7.5,10.5,[[.06,.98],[.06,1.10],[-.06,1.2],[-.12,1.34],[-.12,1.46],[-.02,1.56],[.04,1.62],[.04,1.75]],W,{...pl,loss:.16,top:1,topt:Y.paver,topc:0x8f7a68,drip:.4,st:3});
  // ผนัง
  const y0=1.75,H=5.95,side=[],q=[];for(let z=-5;z<=5;z+=2.5)side.push({x:z,y:1.35,w:1,h:2.4,d:.32});const ws={...pl,loss:.13,drip:.75,jc:W};
  for(const s of[-1,1])b.wall(MX(s*4.2,y0,0,s*Math.PI/2),14,H,side,W,ws);b.wall(MX(0,y0,7),8.4,H,[{x:0,y:.72,w:1.9,h:3.0,d:.4}],W,ws);b.wall(MX(0,y0,-7,FLIP),8.4,H,[{x:-2.2,y:.72,w:1.2,h:2.4,d:.4},{x:2.2,y:.72,w:1.2,h:2.4,d:.4}],W,ws);
  b.ring(MX(0,y0,0),4.2,7,[[.22,0],[.22,.16],[.12,.26],[.08,.44],[.15,.54],[.15,.62],[0,.70]],W,{...pl,loss:.18,drip:.3,st:3});b.ring(MX(0,y0,0),4.2,7,[[0,H-.62],[.10,H-.54],[.10,H-.40],[.22,H-.22],[.22,H]],0xbfae92,{...pl,drip:.5,st:3});
  for(const s of[-1,1]){const M=MX(s*4.2,y0,0,s*Math.PI/2);for(const z of[-6.62,-3.75,-1.25,1.25,3.75,6.62])b.box(.42,H-1.2,.12,W,{...pl,m:M,x:z,y:H/2+.02,z:.05,drip:.6,skip:32,loss:.1});for(const w of side){sum(b,M,w.x,w.y,w.w,w.h,1);for(const e of[-1,1])b.box(.47,2.36,.05,0x9a7a38,{t:Y.gilt,m:M,x:w.x+e*.245,y:w.y+1.2,z:-.18,ao:.2,skip:32});b.box(.05,2.4,.07,0x3a1712,{t:Y.timber,m:M,x:w.x,y:w.y+1.2,z:-.15})}}
  for(const[z,f,L]of[[7,0,[[0,.72,1.9,3.0,1.3]]],[-7,FLIP,[[-2.2,.72,1.2,2.4,1.0],[2.2,.72,1.2,2.4,1.0]]]]){const M=MX(0,y0,z,f);for(const[x,y,w,h,s]of L){sum(b,M,x,y,w,h,s);for(const e of[-1,1]){b.box(w/2-.03,h-.04,.07,0xa07e3a,{t:Y.gilt,m:M,x:x+e*w/4,y:y+h/2,z:-.22,ao:.15});b.cyl(.05,.05,.06,GOL,{m:M,x:x+e*.12,y:y+h*.45,z:-.16,rx:Math.PI/2},8)}b.box(.06,h,.09,0x3a1712,{t:Y.timber,m:M,x,y:y+h/2,z:-.2});for(let k=0;k<3;k++)b.box(w+.5,.72-k*.24,.34,0xb8ae9a,{t:Y.stone,m:M,x,y:(.72-k*.24)/2,z:.36+k*.32,skip:40})}}
  // เสาพาไล หัวบัวแวง
  const cols=[];for(const x of[-5.6,5.6])for(let z=-8.6;z<=8.7;z+=2.88)cols.push([x,z]);for(const z of[-8.6,8.6])for(const x of[-2,2])cols.push([x,z]);
  for(const[x,z]of cols){b.box(1.02,.16,1.02,0xb8ae9a,{t:Y.stone,x,y:1.80,z,skip:8});b.lathe([[.50,0],[.52,.08],[.46,.16],[.42,.2],[.45,.28],[.39,.36]],W,{...pl,x,y:1.87,z},14);b.lathe([[.375,.3],[.37,1.6],[.36,3.2],[.335,4.62]],RD,{t:Y.plaster,loss:.10,drip:.25,x,y:1.87,z,c2:0x7a3026},14);
    b.lathe([[.345,4.55],[.38,4.60],[.345,4.66],[.33,4.74],[.40,4.96],[.50,5.16],[.52,5.22],[.44,5.24]],Go,{t:Y.metal,x,y:1.87,z},12);b.box(.86,.12,.86,Go,{t:Y.gilt,x,y:7.13,z})}
  for(const x of[-5.6,5.6])b.box(.34,.36,18.2,RD,{t:Y.timber,x,y:7.36,z:0});for(const z of[-8.6,8.6])b.box(11.6,.36,.34,RD,{t:Y.timber,y:7.36,z});for(let z=-8.6;z<=8.7;z+=2.88)for(const s of[-1,1])b.box(1.6,.22,.18,RD,{t:Y.timber,x:s*4.9,y:7.32,z});
  // หลังคาสามซ้อน: กระเบื้องขอบเขียว ผืนส้มหม่น
  const e0={edge:Go,et:Y.gilt,bw:.55,bh:.36,bt:.12,sof:0x5a221c,th:.14},roofs=[{l:21.5,P:[[7.75,7.0],[6.7,7.62],[5.6,8.42],[4.55,9.32]],col:OR,bord:GN,raft:.8,w0:5.8,...e0},{l:18.6,P:[[5.75,8.95],[4.7,9.95],[3.7,11.12],[2.8,12.35]],col:OR,bord:GN,raft:.9,w0:4.6,...e0},{l:15.4,P:[[4.05,11.0],[2.9,12.35],[1.7,14.1],[.72,15.75],[0,17.0]],col:OR,bord:GN,...e0,ridge:W}];
  roofs.forEach((o,i)=>{thaiRoof(b,o);baiRaka(b,o,o.P,.42,.34,Go,Y.gilt);const hl=o.l/2;for(const e of[-1,1]){for(const s of[-1,1])horn(b,[[0,-.1,-.2],[0,.02,.22],[0,.30,.52],[0,.74,.60],[0,1.05,.44]],.15,Go,{x:s*o.P[0][0],y:o.P[0][1]+.12,z:e*(hl+.035),ry:s*Math.PI/2,fl:.45,tp:.15});
    if(i==2)horn(b,[[0,-.3,-.1],[0,.45,.12],[0,1.05,.46],[0,1.35,.80],[0,1.62,.62],[0,2.25,.42],[0,2.9,.56]].map(p=>[p[0],p[1],p[2]]),.17,Go,{y:17.0,z:e*(hl+.02),ry:e<0?Math.PI:0,fl:.5,tp:.1,n:14})}
    // ช่องระหว่างชั้น: คอสองปูน / หน้าบัน
    if(i<2){const p=o.P[o.P.length-1],nx=roofs[i+1].P;for(const s of[-1,1])b.box(.12,.9,o.l-1.4,0x5a221c,{t:Y.timber,x:s*(p[0]+.02),y:p[1]-.22,z:0})}});
  for(const e of[-1,1]){gablePanel(b,roofs[2].P,e*(7.7-.55),10.6,0xe0b050,{t:Y.gilt,d:.16,uv:.42});{const zz=e*7.26,m=MX(0,12.55,zz,e<0?Math.PI:0),G=0xd8aa4a,o={t:Y.metal,m};b.cyl(.62,.70,.16,G,{...o,rx:Math.PI/2},20);b.cyl(.40,.46,.26,0x7a2c26,{t:Y.plaster,m,rx:Math.PI/2},16);b.sph(.26,G,{...o,z:.12,sz:.6},12);for(let k=0;k<12;k++){const a=k*Math.PI/6,L=k==3?1.9:k%3==0?1.15:.92;b.cone(.17,L,G,{...o,x:Math.cos(a)*(.62+L/2),y:Math.sin(a)*(.62+L/2),z:.02,rz:a-Math.PI/2,sz:.35},5)}}b.box(8.0,.30,.42,Go,{t:Y.metal,y:10.66,z:e*7.2});b.box(8.2,.10,.54,0x6e2a22,{t:Y.timber,y:10.46,z:e*7.2});gablePanel(b,roofs[1].P,e*(9.3-.6),8.8,0x44705a,{t:Y.plaster,d:.16,k:.95,loss:.05});for(let k=0;k<9;k++){const x=(k-4)*.98;b.cyl(.30,.34,.12,GOL,{t:Y.metal,m:MX(x,9.75,e*8.80,e<0?Math.PI:0),rx:Math.PI/2},8);for(let q=0;q<4;q++)b.cone(.10,.42,GOL,{t:Y.metal,m:MX(x,9.75,e*8.82,e<0?Math.PI:0),x:Math.cos(q*1.571)*.42,y:Math.sin(q*1.571)*.42,rz:q*1.571-1.571,sz:.4},4)};b.box(11.2,.3,.40,Go,{t:Y.metal,y:8.78,z:e*8.75});b.box(11.4,.10,.52,0x6e2a22,{t:Y.timber,y:8.58,z:e*8.75});gablePanel(b,roofs[0].P,e*(10.75-.7),7.2,0x8a3c30,{t:Y.timber,d:.12,k:.92});b.box(14.2,.24,.34,Go,{t:Y.metal,y:7.24,z:e*10.1});b.box(14.4,.10,.46,0x6e2a22,{t:Y.timber,y:7.07,z:e*10.1});for(let k=0;k<9;k++)b.box(.12,k==4?2.0:Math.max(.3,2.0-Math.abs(k-4)*.42),.16,Go,{t:Y.metal,x:(k-4)*1.35,y:7.36+(k==4?1.0:Math.max(.15,1.0-Math.abs(k-4)*.21)),z:e*10.14});for(let k=0;k<10;k++)b.box(.07,1.62,.12,Go,{t:Y.metal,x:(k-4.5)*.98,y:9.74,z:e*8.80});b.box(9.2,.10,.16,Go,{t:Y.metal,y:10.58,z:e*8.80})}
  // บันไดหน้า + ราวนาค
  for(let i=0;i<5;i++)b.box(4,.36+i*.36+1.2,.7,0xb8ae9a,{t:Y.stone,y:(i+1)*.18-.6,z:13.6-i*.62});for(const s of[-1,1]){b.box(.5,1.5,3.4,W,{...pl,loss:.2,x:s*2.4,y:.35,z:12.3,rx:0});nagaRail(b,s*2.4,13.8)}
  return b.bake(.36,{gy:-.2}).geo()}
// ลำตัวจากหน้าตัดหลายขนาด: S=[[y,z,กว้าง,สูง],...] ในระนาบ yz แล้วหมุนด้วย m; rg = สันเกล็ดท้อง
export function loftYZ(b,S,col,o={},n=14,rg=0){const p=[],uv=[],ix=[],K=S.length,sub=o.sub||3,Q=[],cr=(a,b,c,d,t)=>.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
  for(let k=0;k<K-1;k++)for(let s=0;s<sub+(k==K-2?1:0);s++){const t=s/sub,A=S[Math.max(0,k-1)],B1=S[k],C=S[k+1],D=S[Math.min(K-1,k+2)];Q.push([0,1,2,3].map(q=>cr(A[q],B1[q],C[q],D[q],t)))}
  let L=0;const M=Q.length;for(let k=0;k<M;k++){const a=Q[Math.max(0,k-1)],c=Q[Math.min(M-1,k+1)],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1,ty=(c[0]-a[0])/l,tz=(c[1]-a[1])/l;if(k)L+=Math.hypot(Q[k][0]-Q[k-1][0],Q[k][1]-Q[k-1][1]);
    for(let i=0;i<=n;i++){const an=i/n*6.2832,s=Math.sin(an),e=Math.cos(an),kx=Math.sign(s)*Math.abs(s)**.86,ky=Math.sign(e)*Math.abs(e)**.86;const rb=rg&&e<-.25?1+.07*Math.abs(Math.sin(L*rg)):1+(rg?.022*Math.sin(L*9+i*2.2):0);const W=Math.max(Q[k][2],.004)*rb,H=Math.max(Q[k][3],.004)*rb;p.push(kx*W,Q[k][0]+ky*H*tz,Q[k][1]-ky*H*ty);uv.push(i/n,L)}}
  for(let k=0;k<M-1;k++)for(let i=0;i<n;i++){const a=k*(n+1)+i,c=a+n+1;ix.push(a,a+1,c,a+1,c+1,c)}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('uv',new T.Float32BufferAttribute(uv,2));q.setIndex(ix);q.computeVertexNormals();b.add(q,col,{...o,uv:1});return b}
// เศียรนาค: หน้ายาว สันคิ้ว ปากอ้าเห็นเขี้ยว เครา และหงอนเปลว
// หัวนาคหินแบบเบา: กะโหลก ปากอ้า ตา หงอนสามชั้น และครีบแก้ม (ใช้ซ้ำหลายสิบหัวตามราวสะพานและซุ้ม)
export function nagaHeadL(b,m,k,G,E){const o={t:Y.stone,m,loss:0},z=a=>a.map(q=>q.map(v=>v*k));
  loftYZ(b,z([[0,-.30,.18,.18],[.10,.08,.21,.19],[.17,.34,.185,.145],[.16,.62,.125,.09],[.23,.82,.07,.06],[.26,.88,.02,.02]]),G,{...o,sub:2},9);loftYZ(b,z([[-.06,.04,.13,.09],[-.14,.34,.13,.05],[-.21,.64,.06,.025]]),G,{...o,sub:2},7);
  for(const s of[-1,1]){b.sph(.055*k,0x2c241c,{...o,x:s*.17*k,y:.24*k,z:.32*k},5);horn(b,z([[0,0,0],[s*.12,.04,-.12],[s*.24,.22,-.30]]),.07*k,E,{t:Y.stone,m,x:s*.14*k,y:.06*k,z:.04*k,fl:.4,tp:.1,n:4,sg:4});for(let i=0;i<3;i++)b.cone(.02*k,.10*k,0xb8aa94,{...o,x:s*(.13-.018*i)*k,y:(.04-.004*i)*k,z:(.34+i*.13)*k,rx:Math.PI},3)}
  horn(b,z([[0,0,0],[0,.24,-.03],[0,.50,-.13],[0,.78,-.16]]),.11*k,E,{t:Y.stone,m,y:.27*k,z:.16*k,fl:.42,tp:.08,n:5,sg:5});horn(b,z([[0,0,0],[0,.18,-.06],[0,.34,-.18]]),.07*k,E,{t:Y.stone,m,y:.18*k,z:-.08*k,fl:.45,tp:.12,n:3,sg:4})}
export function nagaHeadS(b,m,k,G){const o={t:Y.stone,m,loss:0},g={t:Y.gilt,m};const z=a=>a.map(q=>q.map(v=>v*k));
  loftYZ(b,z([[0,-.30,.17,.17],[.06,-.05,.19,.18],[.13,.16,.20,.17],[.17,.34,.185,.145],[.15,.52,.145,.10],[.16,.68,.115,.085],[.22,.80,.085,.07],[.25,.86,.02,.02]]),G,o,14);
  loftYZ(b,z([[-.06,.04,.13,.09],[-.10,.24,.14,.06],[-.16,.44,.115,.042],[-.20,.60,.08,.034],[-.19,.68,.02,.012]]),G,o,10);loftYZ(b,z([[-.03,.18,.09,.02],[-.07,.40,.07,.016],[-.09,.58,.03,.01]]),0x7a2c22,{...o,t:Y.plaster},8);
  for(const s of[-1,1]){b.sph(.050*k,0x120d0a,{t:Y.none,m,x:s*.165*k,y:.235*k,z:.33*k},8);horn(b,[[0,0,0],[0,.05,-.10],[0,.11,-.20],[0,.10,-.30]].map(q=>q.map(v=>v*k)),.055*k,G,{t:Y.stone,m,x:s*.14*k,y:.27*k,z:.38*k,fl:.7,tp:.2,n:5,sg:5});
    for(let i=0;i<5;i++)b.cone(.017*k,(i==3?.12:.06)*k,0xd8ccb0,{t:Y.plaster,m,x:s*(.135-.012*i)*k,y:(.045-.004*i)*k,z:(.30+i*.085)*k,rx:Math.PI},4);for(let i=0;i<4;i++)b.cone(.015*k,.05*k,0xd8ccb0,{t:Y.plaster,m,x:s*(.115-.014*i)*k,y:(-.075-.022*i)*k,z:(.26+i*.09)*k},4);
    horn(b,[[0,0,0],[s*.10,.02,-.12],[s*.20,.10,-.26],[s*.22,.24,-.36]].map(q=>q.map(v=>v*k)),.05*k,GOL,{...g,x:s*.14*k,y:.05*k,z:.02*k,fl:.4,tp:.1,n:6,sg:4})}
  horn(b,[[0,0,0],[0,.22,-.02],[0,.46,-.12],[0,.70,-.08],[0,.95,-.20]].map(q=>q.map(v=>v*k)),.105*k,GOL,{...g,y:.27*k,z:.16*k,fl:.38,tp:.06,n:9});
  for(let i=0;i<3;i++)horn(b,[[0,0,0],[0,.15,-.04],[0,.29,-.15]].map(q=>q.map(v=>v*k)),.06*k,GOL,{...g,y:(.20-i*.05)*k,z:(-.02-i*.15)*k,fl:.4,tp:.15,n:4,sg:4})}
function nagaRail(b,x,z){const G=0x74776a,m=MX(x,0,z),o={t:Y.stone,m,loss:0};b.box(.66,.94,1.3,W3,{t:Y.plaster,loss:.3,drip:.5,x,y:.44,z:z+.25});b.box(.78,.12,1.42,W3,{t:Y.stone,x,y:.94,z:z+.25,drip:.4});
  loftYZ(b,[[2.05,-3.7,.17,.17],[1.86,-2.9,.24,.24],[1.58,-2.0,.27,.27],[1.46,-1.4,.29,.30],[1.30,-.7,.30,.31],[1.28,-.1,.31,.31],[1.42,.32,.32,.30],[1.80,.52,.33,.27],[2.25,.48,.36,.25],[2.62,.42,.40,.22],[2.90,.50,.36,.18]],G,o,16,16);
  // แผ่นพังพานรูปใบโพธิ์
  {const s=new T.Shape();s.moveTo(-.26,0);s.bezierCurveTo(-.78,.5,-.80,1.15,-.42,1.42);s.quadraticCurveTo(-.20,1.60,0,2.0);s.quadraticCurveTo(.20,1.60,.42,1.42);s.bezierCurveTo(.80,1.15,.78,.5,.26,0);b.add(new T.ExtrudeGeometry(s,{depth:.09,bevelEnabled:true,bevelSize:.045,bevelThickness:.045,bevelSegments:2,curveSegments:9}),G,{t:Y.stone,m,y:1.72,z:.16,rx:-.06});for(const e of[-1,1])for(let i=0;i<5;i++)horn(b,[[0,0,0],[e*.10,.09,0],[e*.13,.24,-.02]],.06,GOL,{t:Y.gilt,m,x:e*(.62+.10*Math.sin(i*.8)-.05*i),y:2.15+i*.24,z:.22,fl:.4,tp:.15,n:3,sg:4})}
  for(const[dx,dy,ry,k,dz]of[[0,0,0,1,0],[-.36,-.26,-.42,.74,-.04],[.36,-.26,.42,.74,-.04]]){const M=MX(x+dx,2.86+dy,z+.62+dz,ry,.10);nagaHeadS(b,M,k,G)}
  for(let i=0;i<8;i++)horn(b,[[0,0,0],[0,.16,-.04],[0,.32,-.16]],.075,GOL,{t:Y.gilt,x,y:1.55+i*.075,z:z-.2-i*.43,fl:.4,tp:.2,n:3,sg:4})}
// เจดีย์ทรงระฆัง: ฐานเขียงปูน มาลัยเถา บัวปากระฆัง บัลลังก์ เสาหาน ปล้องไฉน ปลียอด
export function chedi(h=16){const s=h/16,b=new B(),G=0xc0923a,W=W3,q=a=>a.map(p=>[p[0]*s,p[1]*s]),m0=new T.Matrix4(),pl={t:Y.plaster,loss:.2,drip:.5};
  b.ring(m0,4.5*s,4.5*s,q([[0,-1.6],[0,.16],[-.08,.22],[-.18,.38],[-.18,.62],[-.06,.78],[.02,.84],[.02,1.2]]),0xb0a692,{t:Y.stone,top:1,topt:Y.paver,topc:0x968b78,drip:.4,st:2.4});b.ring(m0,3.7*s,3.7*s,q([[.06,1.2],[.06,1.34],[-.10,1.46],[-.16,1.66],[-.16,1.86],[-.02,2.02],[.05,2.08],[.05,2.2]]),W,{...pl,top:1,st:2});
  // ซุ้มจระนำตื้นบนฐาน
  for(let k=0;k<4;k++){const m=MX(0,0,0,k*Math.PI/2);for(const x of[-2.1,0,2.1]){b.box(.9*s,.42*s,.08,0x9a8f7c,{...pl,m,x:x*s,y:1.72*s,z:3.56*s})}}
  const body=q([[3.42,2.2],[3.42,2.44],[3.30,2.5],[3.22,2.62],[3.30,2.74],[3.36,2.86],[3.24,2.98],[3.08,3.02],[3.02,3.14],[3.12,3.28],[3.16,3.40],[3.02,3.52],[2.88,3.56],[2.82,3.68],[2.92,3.82],[2.96,3.94],[2.84,4.06],[2.80,4.10],[2.92,4.20],[2.98,4.32],[2.94,4.42],[2.84,4.62],[2.72,5.0],[2.60,5.5],[2.44,6.05],[2.20,6.6],[1.86,7.1],[1.52,7.42],[1.28,7.56],[0,7.56]]);b.lathe(body,G,{t:Y.metal,c2:0xcaa04a},28);
  b.ring(m0,.98*s,.98*s,q([[0,7.5],[0,7.66],[-.08,7.72],[-.08,8.16],[.04,8.24],[.04,8.42],[-.06,8.46]]),G,{t:Y.metal,top:1});b.cyl(.50*s,.50*s,.5*s,G,{t:Y.metal,y:8.7*s},12);for(let i=0;i<10;i++){const a=i*.6283;b.cyl(.06*s,.06*s,.46*s,G,{t:Y.metal,x:Math.cos(a)*.64*s,y:8.69*s,z:Math.sin(a)*.64*s,thin:1},5)}
  const S=[[.86,8.92],[.88,9.02]];let y=9.02;for(let i=0;i<12;i++){const t=i/12,rr=.78-.50*t,hh=.31-.09*t;S.push([rr*.86,y],[rr,y+hh*.28],[rr,y+hh*.62],[rr*.86,y+hh]);y+=hh}S.push([.24,y],[.23,y+.2],[.17,y+1.2],[.11,y+2.1],[.055,y+2.9],[.09,y+2.96],[.12,y+3.08],[.085,y+3.2],[.02,y+3.45],[0,y+3.5]);b.lathe(q(S),0xc89c44,{t:Y.metal},14);
  for(const x of[-1,1])for(const z of[-1,1]){const X=x*3.98*s,Z=z*3.98*s;b.lathe(q([[.52,1.2],[.52,1.34],[.44,1.42],[.47,1.55],[.42,1.62],[.46,1.72],[.45,1.86],[.40,2.1],[.32,2.36],[.22,2.52],[.19,2.56],[.22,2.60],[.22,2.70],[.15,2.74],[.14,2.94],[.10,3.2],[.06,3.6],[.02,4.05],[0,4.1]]),G,{t:Y.metal,x:X,z:Z},10)}
  return b.bake(.3*s,{gy:-.1}).geo()}
// ศาลา: เสาไม้บนฐานหิน หลังคาสองชั้นมีจันทันเปลือย ม้านั่งรอบ
export function sala(){const b=new B(),m0=new T.Matrix4(),W=0x92704f,W2=0x7c6046,R=0x9c6a50,E_=0x74523c;b.ring(m0,3.2,3.2,[[0,-.6],[0,.12],[-.07,.18],[-.07,.34],[0,.40],[0,.5]],0xa89e8a,{t:Y.stone,top:1,topt:Y.paver,topc:0x9a8c78,drip:.2});
  for(const x of[-2.5,2.5])for(const z of[-2.5,2.5]){b.box(.5,.22,.5,0x9a917f,{t:Y.stone,x,y:.6,z,skip:8});b.box(.22,3.2,.22,W,{t:Y.timber,x,y:2.2,z,loss:.2});for(const[dx,dz]of[[1,0],[0,1]]){const sx=x>0?-1:1,sz=z>0?-1:1;b.box(dx?.8:.08,.08,dz?.8:.08,W2,{t:Y.timber,x:x+dx*sx*.33,y:3.42,z:z+dz*sz*.33,rz:dx*sx*.78,rx:-dz*sz*.78})}}
  for(const e of[-2.5,2.5]){b.box(.16,.22,5.9,W2,{t:Y.timber,x:e,y:3.75});b.box(5.9,.2,.16,W2,{t:Y.timber,z:e,y:3.86})}for(const z of[-1.25,0,1.25])b.box(5.1,.16,.12,W2,{t:Y.timber,z,y:3.86});b.box(.12,1.7,.12,W2,{t:Y.timber,y:4.7,z:2.4});b.box(.12,1.7,.12,W2,{t:Y.timber,y:4.7,z:-2.4});
  // ม้านั่งสามด้าน พนักลูกกรง
  for(const[ry,x,z]of[[Math.PI/2,-2.42,0],[Math.PI/2,2.42,0],[0,0,-2.42]]){const m=MX(x,0,z,ry),sg=x>0?-1:x<0?1:1;b.box(4.7,.06,.46,W,{t:Y.wood,plank:1,m,y:.96,z:sg*(ry?1:1)*.10});b.box(4.7,.07,.08,W2,{t:Y.timber,m,y:1.44,z:-sg*.10});for(let i=0;i<19;i++)b.box(.04,.42,.04,W2,{t:Y.timber,m,x:-2.3+i*.2556,y:1.2,z:-sg*.10,skip:12,thin:1});for(const q of[-2.1,0,2.1])b.box(.08,.46,.38,W2,{t:Y.timber,m,x:q,y:.72,z:sg*.08})}
  const r1={l:7.2,P:[[3.7,3.55],[2.9,4.0],[2.1,4.62]],col:R,sof:0x5d4832,edge:E_,raft:.6,w0:2.4,bh:.24,loss:.15},r2={l:5.4,P:[[2.45,4.62],[1.55,5.45],[.75,6.35],[0,7.25]],col:R,sof:0x5d4832,edge:E_,raft:.6,w0:1.6,bh:.28,loss:.15,ridge:0xa39a88};thaiRoof(b,r1);thaiRoof(b,r2);
  for(const e of[-1,1]){gablePanel(b,r2.P,e*2.3,4.6,W,{t:Y.wood,d:.08,loss:.2});b.box(4.4,.14,.1,W2,{t:Y.timber,y:4.62,z:e*2.36});b.box(.12,2.5,.06,W2,{t:Y.timber,y:5.8,z:e*2.36});for(const s of[-1,1]){horn(b,[[0,0,0],[0,.04,.28],[0,.22,.46],[0,.5,.48]],.08,E_,{t:Y.timber,x:s*2.45,y:4.66,z:e*2.735,ry:s*Math.PI/2,fl:.5,tp:.2,n:6,sg:5});horn(b,[[0,0,0],[0,.02,.26],[0,.18,.44],[0,.42,.46]],.075,E_,{t:Y.timber,x:s*3.7,y:3.6,z:e*3.635,ry:s*Math.PI/2,fl:.5,tp:.2,n:6,sg:5})}horn(b,[[0,-.1,0],[0,.35,e*.02],[0,.7,e*.14],[0,1.15,e*.05]],.08,E_,{t:Y.timber,y:7.25,z:e*2.735,fl:.6,tp:.15,n:7,sg:5});gablePanel(b,r1.P,e*3.05,3.72,W2,{t:Y.timber,d:.06,k:.9})}
  return b.bake(.24,{gy:-.05}).geo()}
export function pier(l=16){const b=new B(),r=rng(l*7);for(const x of[-.95,.95])b.box(.14,.2,l,0x4c3c2c,{t:Y.timber,x,y:.86,z:l/2});const n=Math.round(l/.24);for(let i=0;i<n;i++){const g=r();if(g>.985&&i>4)continue;b.box(2.6+(g-.5)*.12,.055,.215,[0x8a7458,0x7a664c,0x968369,0x6e5a44][i%4],{t:Y.timber,x:(r()-.5)*.05,y:1.035+(r()-.5)*.012,z:(i+.5)*l/n,ry:(r()-.5)*.03,skip:8})}
  for(let i=0;i<=l;i+=4){b.box(2.7,.16,.16,0x4c3c2c,{t:Y.timber,y:.70,z:i});for(const x of[-1.2,1.2]){const up=i%8==0?.75:.0;b.cyl(.12,.145,5.4+up,0x55432f,{t:Y.timber,x,y:-.9+up/2,z:i,loss:.2},8);if(up){b.cyl(.135,.135,.05,0x7a7266,{t:Y.steel,loss:.5,x,y:2.18,z:i},8)}}if(i<l)b.box(.07,.07,2.9,0x4c3c2c,{t:Y.timber,x:0,y:.1,z:i+2,rx:.0,ry:.74})}
  return b.geo()}
export function shrine(){const b=new B(),S=0xa39b88,D=0x857d6d,G=0xb8923c,oc=pts=>pts.map(p=>[p[0]/Math.cos(Math.PI/8)*.985,p[1]]);b.lathe(oc([[8.4,-.6],[8.4,.12],[8.25,.2],[8.0,.34],[8.0,.44],[7.9,.55],[6.9,.55]]),D,{t:Y.stone,ry:Math.PI/8,drip:.2},8);b.lathe(oc([[6.95,.5],[6.95,.7],[6.75,.78],[6.62,.9],[6.62,.98],[6.5,1.05],[5.2,1.05]]),S,{t:Y.stone,ry:Math.PI/8},8);b.lathe(oc([[5.25,1.0],[5.25,1.16],[5.05,1.26],[5.05,1.38],[4.95,1.45],[0,1.45]]),0xb2a996,{t:Y.stone,ry:Math.PI/8},8);
  for(let i=0;i<4;i++){const a=i*Math.PI/2+.785,x=Math.cos(a)*5.6,z=Math.sin(a)*5.6,m=MX(x,0,z,-a);b.ring(m,.5,.5,[[.14,.98],[.14,1.2],[.06,1.28],[.06,1.44],[.16,1.52],[.16,1.62],[0,1.72]],D,{t:Y.stone,top:1});b.ring(m,.40,.40,[[0,1.7],[-.05,5.6]],S,{t:Y.stone,drip:.6,loss:.0,st:3});b.ring(m,.40,.40,[[-.05,5.5],[.06,5.6],[.06,5.74],[.14,5.86],[.14,6.05],[.02,6.12]],D,{t:Y.stone,top:1,drip:.4});b.lathe([[.46,0],[.48,.14],[.38,.22],[.42,.34],[.36,.5],[.40,.66],[.36,.92],[.24,1.12],[.27,1.2],[.18,1.3],[.10,1.8],[.03,2.45],[0,2.5]],G,{t:Y.metal,x,y:6.08,z},10)}
  const RW=0x7c3428;for(const z of[-1.7,1.7]){b.cyl(.23,.27,4.9,RW,{t:Y.timber,loss:.35,x:0,y:3.9,z},12);b.lathe([[.42,0],[.44,.14],[.34,.26],[.36,.38],[.27,.44]],D,{t:Y.stone,y:1.42,z},12);b.cyl(.29,.29,.12,G,{t:Y.metal,y:5.7,z},12)}b.box(.36,.4,5,RW,{t:Y.timber,loss:.35,y:6.3});b.box(.26,.24,4.2,RW,{t:Y.timber,loss:.35,y:5.45});b.box(.5,.1,5.7,0x6a5a42,{t:Y.timber,y:6.55});
  for(const s of[-1,1]){const P=[[-.02,6.62],[.62,6.95]];b.quad(new T.Matrix4(),s>0?[[.95,6.62,3.1],[.95,6.62,-3.1],[0,7.12,-3.1],[0,7.12,3.1]]:[[-.95,6.62,-3.1],[-.95,6.62,3.1],[0,7.12,3.1],[0,7.12,-3.1]],0x7c5040,{t:Y.tile,nf:1});b.quad(new T.Matrix4(),s>0?[[.95,6.56,-3.1],[.95,6.56,3.1],[0,7.02,3.1],[0,7.02,-3.1]]:[[-.95,6.56,3.1],[-.95,6.56,-3.1],[0,7.02,-3.1],[0,7.02,3.1]],0x5a4028,{t:Y.timber});b.box(1.08,.08,.08,RW,{t:Y.timber,x:s*.47,y:6.86,z:3.12,rz:-s*.485});b.box(1.08,.08,.08,RW,{t:Y.timber,x:s*.47,y:6.86,z:-3.12,rz:-s*.485});b.box(.06,.12,6.2,RW,{t:Y.timber,x:s*.96,y:6.6});horn(b,[[0,0,0],[0,.22,s*.14],[0,.55,s*.16],[0,.85,s*.02]],.09,G,{t:Y.metal,y:7.08,z:s*3.1,fl:.5,tp:.15,n:6})}b.cyl(.09,.09,6.2,0xa39a88,{t:Y.plaster,y:7.12,rx:Math.PI/2},7);
  return b.bake(.3,{gy:-.2}).geo()}
export function bell(s=1){const b=new B();b.lathe([[0,0],[.25,-.02],[.5,-.2],[.58,-.6],[.62,-1.2],[.8,-1.55],[.78,-1.62],[.55,-1.3]],0xb07a2a,{c2:0xe8bc5a,s},18);b.add(new T.TorusGeometry(.2,.06,6,12),0xb07a2a,{y:.18*s,s});for(const y of[-.35,-1.1])b.add(new T.TorusGeometry(.6,.035,5,20),0xffdc88,{y:y*s,rx:Math.PI/2,s});b.sph(.14,0x5a3a18,{y:-1.6*s,s},8);return b.geo()}
export function lampPost(){const b=new B();b.cyl(.07,.1,3,0x5c3d28,{y:1.5},6);b.box(.9,.07,.07,0x5c3d28,{x:.35,y:2.95});return b.geo()}
export function lantern(c=0xffb45a){const b=new B();b.lathe([[.09,-.35],[.13,-.34],[.20,-.29],[.215,-.27],[.265,-.18],[.262,-.16],[.295,-.05],[.288,-.03],[.300,.06],[.290,.08],[.275,.17],[.262,.19],[.215,.28],[.19,.29],[.12,.34],[.09,.35]],c,{c2:0xffe6b0},18);return b.geo()}
export function rock(k,det=4){const b=new B(),g=new T.IcosahedronGeometry(1,det),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=.92+noise(x*1.3+k*7,y*1.3+z*1.1)*.7-Math.abs(noise(x*2.7+z,y*2.9+k*3))*.42+noise(x*6+k,z*6+y*5)*.09;p.setXYZ(i,x*r,Math.max(y*r*.8,-.5),z*r)}{const q=p.array,m=new Map(),n=[];g.computeVertexNormals();const a=g.attributes.normal;for(let i=0;i<p.count;i++){const key=[0,1,2].map(j=>Math.round(q[i*3+j]*200)).join();n.push(key);const v=m.get(key)||m.set(key,V(0,0,0)).get(key);v.x+=a.getX(i);v.y+=a.getY(i);v.z+=a.getZ(i)}n.forEach((key,i)=>{const v=m.get(key).clone().normalize();a.setXYZ(i,v.x,v.y,v.z)})}g.scale(1,1,1);b.add(g,0x6f6a60,{c2:0x9a958a});return b.geo()}
export function skyIsle(r,k){const b=new B(),A=64,R=16,rim=a=>1+noise(Math.cos(a)*1.8+k*5,Math.sin(a)*1.8+2.4)*.42+noise(Math.cos(a)*6+k,Math.sin(a)*6)*.10,p=[],ix=[];
  for(let j=0;j<=R;j++)for(let i=0;i<=A;i++){const t=j/R,a=i/A*Math.PI*2,c=Math.cos(a),s=Math.sin(a),y=1-t,ro=1+(noise(c*3+k*2,s*3+t*5)*.30+noise(c*8+k,s*8+t*11)*.13)*Math.min(1,t*3.5),q=rim(a)*r*(t<.06?1:Math.pow(y,.74)*(1.02-.10*t))*ro,h=-t*r*1.25*(1+noise(c*2.4+k*3,s*2.4)*.55*t)-(t>0?.25:0);p.push(c*q,h,s*q)}
  for(let j=0;j<R;j++)for(let i=0;i<A;i++){const a=j*(A+1)+i,c=a+A+1;ix.push(a,a+1,c,a+1,c+1,c)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(p.flatMap((v,i)=>i%3?[]:[Math.atan2(p[i+2],p[i])*r*.5,p[i+1]*.5]),2));g.setIndex(ix);g.computeVertexNormals();b.add(g,0x6e6659,{t:Y.rock,c2:0xa39884});
  const t=new T.CircleGeometry(1,A,0).rotateX(-Math.PI/2),q=t.attributes.position;for(let i=1;i<q.count;i++){const a=Math.atan2(q.getZ(i),q.getX(i)),n=rim(a)*r*1.004;q.setXYZ(i,Math.cos(a)*n,0,Math.sin(a)*n)}b.add(t,new T.Color(0x707a3a),{y:.06,t:Y.grass});
  for(let i=0;i<22;i++){const a=i*.2856,n=rim(a)*r*.985,l=1.6+3*((i*7)%5)/5;b.cone(.24,l,0x46582a,{x:Math.cos(a)*n,z:Math.sin(a)*n,y:.02-l/2,rx:Math.PI},5)}return b.geo()}
export function feather(){const b=new B(),s=new T.Shape();s.moveTo(0,-.6);s.bezierCurveTo(.34,-.2,.3,.4,.04,.75);s.bezierCurveTo(-.2,.4,-.3,-.1,0,-.6);b.add(new T.ShapeGeometry(s,8),0xffa820,{c2:0xfff0a0});b.tube([[0,-.95,0],[0,-.3,.03],[.03,.7,0]],.025,0xfff6d8);return b.geo()}
export function lotus(){const b=new B();for(let r=0;r<2;r++)for(let i=0;i<8;i++){const a=i*.785+r*.39,o=.95-r*.4;b.sph(.3,0xf07aa6,{x:Math.cos(a)*(.3-r*.1),z:Math.sin(a)*(.3-r*.1),y:.36+r*.06,rz:-Math.cos(a)*o,rx:Math.sin(a)*o,sx:.5,sz:.5,sy:1.25,c2:0xffe0ec},7)}b.sph(.13,0xffd24a,{y:.38},7);return b.geo()}
export function lotusPad(){const b=new B();const g=new T.CircleGeometry(1,20,.2,5.9).rotateX(-Math.PI/2);b.add(g,0x4c9a4a);b.add(new T.TorusGeometry(1,.05,5,20,5.9),0x7ab85a,{rx:Math.PI/2,rz:.2});return b.geo()}
export function flagPole(c){const b=new B();b.tube([[0,-.3,0],[.03,2,.01],[-.02,4.2,0],[.05,6.1,0]],.075,0x7a5c3a,{t:Y.wood,taper:.6},6,5);for(const y of[1.1,2.3,3.4,4.5])b.cyl(.078,.078,.035,0x4a3520,{t:Y.wood,y,x:.01,skip:0},6);
  // ตุงผ้า: ห้อยจากคานขวาง มีรอยจีบ ลมดันชายผ้า แถบเย็บ พู่ปลาย
  b.tube([[-.08,5.62,0],[.5,5.68,0],[1.12,5.62,0]],.028,0x6a4c2c,{t:Y.wood},5,5);const W=(u,v)=>{const s=1-v;return[.10+u*.92+Math.sin(v*5+.6)*.05*v,5.58-v*4.3-Math.abs(Math.sin(u*9.4))*.05*v,Math.sin(u*12+v*3)*.035*(.35+v)+Math.sin(v*6.5)*.20*v+Math.cos(u*3+v*2)*.06*v]};
  const strip=(v0,v1,col,c2,m=8,off=0)=>{const g=new T.PlaneGeometry(1,1,6,m),p=g.attributes.position;for(let k=0;k<p.count;k++){const q=W(p.getX(k)+.5,v0+(.5-p.getY(k))*(v1-v0));p.setXYZ(k,q[0],q[1],q[2]+off)}g.computeVertexNormals();b.add(g,col,{t:Y.cloth,c2})};
  strip(0,.10,0xd8a848,0xe8c070,1);strip(.10,.80,c,0xfff0d0,8);strip(.80,.86,0xd8a848,0xe8c070,1);strip(.86,1,c,c,2);for(let k=0;k<6;k++){const q=W((k+.5)/6,1);b.cyl(.018,.030,.26,0xd8a848,{t:Y.cloth,x:q[0],y:q[1]-.12,z:q[2]},3)}
  b.lathe([[.0,.34],[.05,.22],[.11,.12],[.06,.04],[.09,0],[.05,-.05]],0xe0a838,{x:.05,y:6.14,t:Y.gilt},6);return b.geo()}

// ---------- ว่าวจุฬา ----------
export function kite(c1=0xe2402c,c2=0xfff1d6){const g=new T.Group(),b=new B();const half=[[0,1.55],[.22,.95],[.55,.62],[1.95,.66],[2.15,.42],[1.2,-.12],[.62,-.35],[.78,-.85],[.98,-1.45],[.8,-1.5],[.32,-.95],[0,-.8]];
  const s=new T.Shape();s.moveTo(half[0][0],half[0][1]);s.splineThru(half.slice(1).map(p=>new T.Vector2(...p)));s.splineThru(half.slice(0,-1).reverse().map(p=>new T.Vector2(-p[0],p[1])));
  const sag=ge=>{const p=ge.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,-.09*p.getX(i)**2);ge.computeVertexNormals();return ge};
  b.add(sag(new T.ShapeGeometry(s,10)),c1);const pts=s.getPoints(8).map(p=>[p.x,p.y,-.09*p.x*p.x]);b.tube([...pts,pts[0]],.03,0xf0b63a,{},5,90);
  const c=new T.Shape();c.absellipse(0,.12,.42,.62,0,6.283);b.add(new T.ShapeGeometry(c,16),c2,{z:.012});b.add(new T.ShapeGeometry(c,16),c2,{z:-.014});
  for(const e of[-1,1]){const d=new T.Shape();d.absellipse(e*1.35,.36,.4,.17,0,6.283);for(const z of[.012,-.014])b.add(sag(new T.ShapeGeometry(d,12)),c2,{z})}
  b.tube([[0,1.6,.03],[0,0,.05],[0,-.85,.03]],.025,0x9a7440);b.tube([[-2.1,.45,-.38],[0,.5,.03],[2.1,.45,-.38]],.025,0x9a7440);b.tube([[-.85,-1.4,-.05],[0,.1,.04],[.85,-1.4,-.05]],.02,0x9a7440);
  const m=b.mesh(propMat({emissive:0x200c06}));m.receiveShadow=false;m.rotation.x=-Math.PI/2;g.add(m);g.userData.m=m;
  const t=[];for(const e of[-1,1]){const pg=new T.PlaneGeometry(.12,3,1,14).translate(0,-1.5,0),me=new T.Mesh(pg,new T.MeshLambertMaterial({color:e>0?c1:0xffd36a,side:T.DoubleSide}));patch(me.material);me.position.set(e*.9,0,1.45);me.rotation.x=-1.35;g.add(me);t.push(me)}g.userData.tails=t;return g}

// ---------- คน ----------
export function human(o={}){const c={skin:0xe2a878,shirt:0x1f8f9c,trim:0xffc24a,pants:0x34466e,hair:0x2a1c18,hat:1,sash:0xd8402e,...o};
  const root=new T.Group(),J={};const part=(par,x,y,z,f)=>{const g=new T.Group();g.position.set(x,y,z);par.add(g);if(f){const b=new B();f(b);g.add(b.mesh())}return g};
  J.hip=part(root,0,.82,0,b=>{b.lathe([[.0,-.2],[.17,-.18],[.21,-.02],[.19,.1],[0,.12]],c.pants,{sz:.8})});
  J.body=part(J.hip,0,.06,0,b=>{b.lathe([[.27,-.16],[.215,-.02],[.185,.12],[.215,.3],[.2,.42],[.09,.5],[0,.51]],c.shirt,{sz:.76},18);b.lathe([[.275,-.165],[.28,-.12],[.265,-.11]],c.trim,{sz:.76},18);b.add(new T.TorusGeometry(.2,.045,6,20),c.sash,{y:.06,rx:Math.PI/2,sy:.8});b.box(.09,.3,.04,c.sash,{x:.14,y:-.08,z:.15,rz:.2});b.cyl(.07,.08,.14,c.skin,{y:.53});
    if(c.pack){b.sph(.17,0x9a6234,{y:.22,z:-.24,sy:1.25,sz:.75},10);b.cyl(.055,.055,.72,0xe2402c,{y:.43,z:-.27,rz:Math.PI/2},8);for(const x of[-.3,.3])b.cyl(.065,.065,.05,c.trim,{x,y:.43,z:-.27,rz:Math.PI/2},8);for(const x of[-.12,.12])b.tube([[x,.44,-.15],[x*1.1,.47,.02],[x*1.1,.3,.17],[x,.1,.13]],.022,0x6b4326)}});
  J.head=part(J.body,0,.6,0,b=>{b.sph(.21,c.skin,{y:.17,sy:1.06,sz:.97},20);b.sph(.222,c.hair,{y:.2,z:-.035,sy:1.02},18);b.sph(.2,c.skin,{y:.145,z:.035,sx:.98,sy:.98},18);
    for(const s of[-1,1]){b.sph(.036,0xffffff,{x:s*.082,y:.165,z:.205,sz:.5,sy:1.2},10);b.sph(.027,0x2a1810,{x:s*.08,y:.163,z:.222,sz:.4,sy:1.25},10);b.sph(.008,0xffffff,{x:s*.08+.01,y:.18,z:.235},6);b.box(.075,.014,.02,c.hair,{x:s*.083,y:.228,z:.213,rz:-s*.12});b.sph(.05,c.skin,{x:s*.205,y:.15,sx:.5},8);b.sph(.03,0xf08a70,{x:s*.125,y:.1,z:.188,sz:.3},8)}
    b.sph(.022,c.skin,{y:.12,z:.236},8);b.tube([[-.035,.075,.222],[0,.064,.228],[.035,.075,.222]],.008,0x9a4438,{},4,6);
    if(c.hat){b.lathe([[.43,.235],[.44,.25],[.27,.36],[.12,.47],[.0,.5]],0xd9b46a,{c2:0xf4dc9a},22);b.lathe([[.43,.232],[.2,.3],[0,.33]],0xa07c3e,{},18);b.add(new T.TorusGeometry(.435,.014,5,28),0xa8823e,{y:.24,rx:Math.PI/2});b.add(new T.TorusGeometry(.2,.018,5,20),c.sash,{y:.41,rx:Math.PI/2})}else{b.sph(.1,c.hair,{y:.44,z:-.06},10)}});
  for(const s of[-1,1]){const k=s>0?'R':'L';J['arm'+k]=part(J.body,s*.225,.4,0,b=>{b.sph(.078,c.shirt,{},10);b.cyl(.078,.068,.24,c.shirt,{y:-.13},9);b.cyl(.075,.075,.03,c.trim,{y:-.25},9)});
    J['fore'+k]=part(J['arm'+k],0,-.26,0,b=>{b.cyl(.052,.042,.24,c.skin,{y:-.11},8);b.sph(.056,c.skin,{y:-.26,sy:1.15},8)});
    J['leg'+k]=part(J.hip,s*.1,-.08,0,b=>{b.sph(.105,c.pants,{},9);b.cyl(.105,.085,.36,c.pants,{y:-.18},9)});
    J['shin'+k]=part(J['leg'+k],0,-.36,0,b=>{b.sph(.084,c.pants,{},8);b.cyl(.083,.075,.2,c.pants,{y:-.1},9);b.cyl(.08,.08,.03,c.trim,{y:-.2},9);b.cyl(.05,.045,.16,c.skin,{y:-.28},8);b.sph(.075,0x6b3f26,{y:-.35,z:.045,sy:.6,sz:1.55},9)})}
  root.userData.J=J;return root}

export function buffalo(calf){const g=new T.Group(),b=new B(),C=calf?0xb08a78:0x4c474c,D=calf?0x94705f:0x38343a;b.sph(.62,D,{y:1.25,sz:1.85,sy:1.02,c2:C},18);b.sph(.55,D,{y:1.36,z:.75,c2:C},14);b.sph(.52,D,{y:1.25,z:-.8,c2:C},14);b.tube([[0,1.5,-1.25],[0,1.2,-1.48],[0,.6,-1.42]],.045,D);b.sph(.08,0x1f1c20,{y:.55,z:-1.42},6);
  if(!calf){b.box(.95,.08,.8,0xc8402e,{y:1.92,z:.05});b.box(1.2,.5,.7,0xc8402e,{y:1.68,z:.05});b.box(1.22,.08,.72,0xf0b63a,{y:1.45,z:.05})}g.add(b.mesh());
  const hd=new T.Group();hd.position.set(0,1.45,1.2);const h=new B();h.sph(.34,D,{z:.12,sy:.95,sz:1.2,c2:C},12);h.sph(.24,C,{y:-.14,z:.5,sz:1.25},12);h.sph(.17,0x2c282c,{y:-.16,z:.74,sx:1.15,sy:.8},10);for(const s of[-1,1]){h.sph(.045,0x120e10,{x:s*.26,y:.06,z:.36},8);h.sph(.13,C,{x:s*.42,y:.02,z:.05,sy:.5,sx:1.4},8);if(!calf)h.tube([[s*.2,.22,.02],[s*.62,.26,-.12],[s*.88,.5,-.4],[s*.72,.72,-.66]],.085,0x9a9286,{taper:.18},7,14);else h.cone(.05,.14,0x9a9286,{x:s*.2,y:.33})}hd.add(h.mesh());g.add(hd);
  const L=[];for(const[x,z]of[[-.32,.75],[.32,.75],[-.32,-.8],[.32,-.8]]){const l=new T.Group();l.position.set(x,1,z);const q=new B();q.cyl(.19,.12,.6,D,{y:-.25},8);q.cyl(.11,.1,.45,D,{y:-.7},8);q.cyl(.13,.15,.14,0x201c20,{y:-.93},8);l.add(q.mesh());g.add(l);L.push(l)}g.userData={head:hd,legs:L};if(calf)g.scale.setScalar(.6);return g}

export function boat(quality=1){
  // Traditional Thai long-tail: same footprint, seat and shaft as the original,
  // with a denser continuous hull, actual thickness and fitted ribs/planks.
  const low=quality<1,g=new T.Group(),b=new B(),n=low?28:42,m=low?12:18,red=0x79382b,red2=0xad6240,wood=0x8f623d,trim=0x326e68,iron=0x475056,brass=0x9e8354;
  const shape=(t,a,inset=0)=>{const z=t*4.6+(t>0?t**4*.8:0),w=.85*Math.pow(Math.max(0,1-Math.abs(t)**2.6),.8)+.05,up=t>0?1.75*t**3.2:.55*Math.abs(t)**3;return [Math.sin(a)*Math.max(.009,w-inset),-Math.cos(a)*(.62-inset)+.42+up,z]};
  const skin=(inside)=>{const p=[],ix=[];for(let i=0;i<=n;i++){const t=i/n*2-1;for(let j=0;j<=m;j++)p.push(...shape(t,(j/m-.5)*Math.PI,inside?.065:0))}
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,d=a+m+1;inside?ix.push(a,d,a+1,a+1,d,d+1):ix.push(a,a+1,d,a+1,d+1,d)}
    const h=new T.BufferGeometry();h.setAttribute('position',new T.Float32BufferAttribute(p,3));h.setIndex(ix);h.computeVertexNormals();return h};
  b.add(skin(false),red,{c2:red2,t:Y.wood,plank:1,loss:.34,drip:.45});b.add(skin(true),wood,{c2:0xc09562,t:Y.wood,plank:1,loss:.18,ao:.20});
  for(const sign of [-1,1]){
    // Continuous painted gunwale, inner timber edge, plank seams and pale inlay.
    const path=(a,inset=0)=>{const N=low?25:37;return Array.from({length:N},(_,i)=>shape(i/(N-1)*2-1,a,inset))};
    b.tube(path(sign*Math.PI/2),.055,trim,{t:Y.wood,loss:.22},low?5:7,low?26:44);
    b.tube(path(sign*Math.PI/2,.055),.031,0xc19866,{t:Y.timber,loss:.2},low?4:6,low?24:42);
    b.tube(path(sign*1.39),.017,0xe0b26e,{t:Y.wood,loss:.34},low?4:5,low?24:40);
    for(const q of [.37,.74,1.08])b.tube(path(sign*q),.009,0x4b2c23,{t:Y.timber,thin:1},4,low?22:40);
    // Fitted ribs inside hull, small hand-made fasteners near the gunwale.
    for(let t=-.76;t<=.77;t+=low?.30:.22){
      const N=low?9:15,pts=Array.from({length:N},(_,i)=>shape(t,sign*(i/(N-1)*1.44),.088));b.tube(pts,.022,0x654a34,{t:Y.timber},low?4:5,low?8:14);
      const q=shape(t,sign*1.46);b.sph(.022,brass,{x:q[0],y:q[1],z:q[2],sx:.55,sy:1,sz:1,t:Y.metal},6);
    }
  }
  // The plank floor narrows naturally at the fore and aft stations.
  for(let i=0;i<18;i++){const z=-2.82+i*.31,t=z/4.6,w=(.85*Math.pow(1-Math.abs(t)**2.6,.8)+.05)*.73;for(let j=-2;j<=2;j++){const c=[0x9f7146,0xae7e50,0x987049,0xb48958,0x99714a][j+2];b.box(w*.386,.055,.298,c,{x:j*w*.385,y:.102,z,t:Y.wood,plank:1,loss:.15,drip:.25})}}
  for(const z of[-2.2,-.40,1.40]){b.box(1.50,.09,.38,0xb98c57,{y:.42,z,t:Y.wood,plank:1,loss:.24});for(const x of[-.56,.56])b.box(.10,.28,.20,0x5d4935,{x,y:.24,z,t:Y.timber})}
  // Bow ornament: subdued saffron and teal cloth rather than floating blocks.
  for(let i=0;i<3;i++){const col=[0xad4834,0xdbb45c,0x438d6e][i];b.add(new T.TorusGeometry(.115,.034,7,16),col,{y:1.76+i*.115,z:4.94+i*.09,rx:1,t:Y.cloth});for(const sign of[-1,1]){const p=[];for(let j=0;j<6;j++)p.push([sign*(.10+i*.045+Math.sin(j*.65+i)*.045),1.75+i*.12-j*.15,5.02+i*.045-Math.sin(j*.48)*.05]);b.tube(p,.027,col,{t:Y.cloth,taper:.26,thin:1},5,11)}}
  // Arched fabric over four bent stainless supports, seams and tension ties.
  const canopy=(side)=>{const p=[],ix=[],zz=low?14:26,xx=low?10:18;for(let j=0;j<=zz;j++){const z=-1.85+j/zz*3.50;for(let i=0;i<=xx;i++){const u=(i/xx*2-1),x=u*.82,y=1.80+.22*Math.cos(u*Math.PI*.5)-.045*Math.cos(z*.8)+side*.009;p.push(x,y,z)}}for(let j=0;j<zz;j++)for(let i=0;i<xx;i++){const a=j*(xx+1)+i,d=a+xx+1;side>0?ix.push(a,d,a+1,a+1,d,d+1):ix.push(a,a+1,d,a+1,d+1,d)}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setIndex(ix);q.computeVertexNormals();return q};
  b.add(canopy(1),0xd2bc89,{c2:0xe6d4a5,t:Y.cloth,loss:.16,drip:.16});b.add(canopy(-1),0xab946d,{t:Y.cloth,ao:.22});
  for(const z of[-1.83,-.45,1.60]){const pts=Array.from({length:13},(_,i)=>{const u=i/6-1;return [u*.81,1.804+.22*Math.cos(u*Math.PI*.5)-.045*Math.cos(z*.8),z]});b.tube(pts,.023,iron,{t:Y.metal},6,14);for(const x of[-.71,.71])b.tube([[x,.52,z],[x,1.55,z],[x*1.08,1.82,z]],.027,iron,{t:Y.metal,loss:.23},7,12)}
  for(const x of[-.815,.815])b.tube(Array.from({length:12},(_,j)=>[x,1.81-.045*Math.cos((-1.85+j*3.5/11)*.8),-1.85+j*3.5/11]),.027,0x8b6b44,{t:Y.cloth,thin:1},6,20);
  // Rear long-tail motor: mount, block, cooling fins, fuel cover, exhaust,
  // belt housing, real shaft and small propeller in the water.
  b.box(.54,.10,.69,iron,{y:.72,z:-3.68,t:Y.metal,loss:.48});b.box(.42,.40,.56,0x454b4c,{y:.99,z:-3.68,t:Y.metal,loss:.39,drip:.32});
  for(let i=0;i<5;i++)b.box(.48,.055,.43,0x777e7b,{y:.86+i*.072,z:-3.68,t:Y.metal,loss:.36});
  b.box(.49,.13,.48,0x9f4331,{y:1.26,z:-3.68,t:Y.metal,loss:.28,drip:.5});b.cyl(.077,.077,.044,iron,{x:.11,y:1.35,z:-3.59,t:Y.metal},10);
  b.cyl(.14,.14,.09,iron,{x:0,y:.89,z:-3.99,rx:Math.PI/2,t:Y.metal},14);
  b.tube([[.19,.96,-3.59],[.33,1.04,-3.56],[.33,1.33,-3.83],[.28,1.43,-3.94]],.038,iron,{t:Y.metal},7,18);
  b.tube([[0,.95,-4],[0,.3,-6],[0,-.2,-7.2]],.041,0x707880,{t:Y.metal,loss:.22},8,24);
  for(const k of [-1,1])b.box(.22,.052,.095,0xa8a28c,{x:k*.105,y:-.19,z:-7.15,rz:k*.61,t:Y.metal});
  // Stowed rope, fuel tank and bumpers. Nothing changes the interaction bounds.
  for(let i=0;i<3;i++)b.add(new T.TorusGeometry(.14-i*.018,.017,7,20),0xc7ac79,{x:.34,y:.20+i*.015,z:2.15,rx:Math.PI/2,t:Y.timber});
  b.box(.31,.25,.40,0x737157,{x:-.37,y:.27,z:-1.45,t:Y.metal,loss:.32});b.cyl(.055,.055,.035,iron,{x:-.37,y:.42,z:-1.52},8);
  for(const x of[-.83,.83])for(const z of[-1.26,1.13]){b.add(new T.TorusGeometry(.14,.039,7,15),0x292a29,{x,y:.30,z,ry:Math.PI/2,t:Y.wood});b.tube([[x*.92,.52,z],[x,.44,z]],.013,0xc7ac79,{t:Y.timber},5,5)}
  g.add(b.mesh());return g;
}

// ---------- พญานาค ----------
export function naga(n){const g=new T.Group(),s=new B();const G1=0x0c5a44,G2=0x3aa87c,Go=0xe0a83a;ty(Y.metal,Go);ty(Y.tile,G1);
  s.add(new T.CylinderGeometry(1,1,1.5,12,1).rotateX(Math.PI/2),G1);s.sph(1,G1,{sz:.95,c2:G2},12);s.sph(.8,Go,{y:-.32,sz:.9,sx:.95},10);s.cone(.34,1.5,Go,{y:1.35,rx:-.55,sx:.35},5);for(const e of[-1,1])s.sph(.16,G2,{x:e*.95,z:.1},6);
  const im=new T.InstancedMesh(s.geo(),propMat({emissive:0x03120c,roughness:.5}),n);im.frustumCulled=false;im.castShadow=true;g.add(im);
  const h=new B();h.sph(1.5,G1,{sz:1.25,c2:G2},18);h.sph(1.05,G1,{y:-.1,z:1.9,sz:1.6,sy:.68,c2:G2},16);h.sph(.95,Go,{y:-.75,z:1.55,sz:1.6,sy:.35,rx:.22},12);h.sph(.7,0xb83040,{y:-.48,z:1.6,sz:1.6,sy:.3},10);
  for(const e of[-1,1]){h.sph(.36,0xffe890,{x:e*1.05,y:.55,z:.95},12);h.sph(.19,0x201008,{x:e*1.22,y:.58,z:1.16,sy:1.5},8);h.tube([[e*.7,1.1,.3],[e*1.5,2,-.8],[e*1.3,3.1,-1.9]],.24,Go,{taper:.1},6,12);h.tube([[e*.5,-.2,3.3],[e*1.7,-.7,3.7],[e*2.9,-.9,2.2],[e*3.6,-1.3,0]],.08,Go,{taper:.15},5,16);h.sph(.1,0x0a3a2a,{x:e*.36,y:.2,z:3.42,sy:.6},8);h.tube([[e*1.0,.95,1.5],[e*1.25,1.12,.9],[e*1.15,1.1,.2]],.13,Go,{taper:.4},6,8);for(let i=0;i<5;i++)h.sph(.2,i%2?G2:Go,{x:e*(.32+.05*i),y:.72-.1*i+(i<2?.12:0),z:1.6+i*.36,sy:.5},6);for(let i=0;i<4;i++)h.cone(.09,.42,0xfff8e8,{x:e*(.72-.1*i),y:-.55,z:1.8+i*.42,rx:Math.PI},5);for(let i=0;i<3;i++)h.cone(.3,1.7,i%2?G2:Go,{x:e*1.35,y:-.3+i*.55,z:-.7,rz:-e*1.15,rx:-.5,sz:.35},5)}
  for(let i=0;i<5;i++)h.cone(.36,2.5-.32*i,i%2?G2:Go,{y:1.9-.1*i,z:.5-.62*i,rx:-.5-.1*i,sx:.4},6);h.sph(.32,0xff5a4a,{y:1.35,z:1.2},10);
  const hm=h.mesh(propMat({emissive:0x03120c,roughness:.5}));hm.scale.setScalar(1.7);g.add(hm);g.userData={im,head:hm};return g}
