// ระดับรายละเอียดตามระยะ: ของไกลใช้โมเดลเบาที่ย่อจากโมเดลจริง (คลาดไม่เกินราวหนึ่งจุดจอ) ของที่เล็กกว่าจุดจอไม่ต้องวาด
// การชนใช้ข้อมูลจากโมเดลเต็มที่สร้างไว้ก่อนแล้ว จึงไม่เปลี่ยน
import * as T from './three.module.min.js';
const PX=528; // จุดจอต่อเรเดียนบนมือถือแนวนอน
export function shrink(g,cell){ // รวมจุดที่อยู่ช่องเดียวกันและหันทางเดียวกัน
  const P=g.attributes.position,N=g.attributes.normal,n=P.count,ix=g.index?g.index.array:null,m=ix?ix.length:n,re=new Int32Array(n).fill(-1),H=new Map(),keep=[],q=1/cell;
  g.boundingBox||g.computeBoundingBox();const b=g.boundingBox.min,ox=b.x-cell*.37,oy=b.y-cell*.37,oz=b.z-cell*.37;
  for(let i=0;i<n;i++){const x=(P.getX(i)-ox)*q|0,y=(P.getY(i)-oy)*q|0,z=(P.getZ(i)-oz)*q|0;let d=0;if(N){const a=N.getX(i),c=N.getY(i),e=N.getZ(i),A=Math.abs(a),B=Math.abs(c),C=Math.abs(e);d=A>B&&A>C?(a>0?0:1):B>C?(c>0?2:3):(e>0?4:5)}const k=((x*2048+y)*2048+z)*6+d;let v=H.get(k);if(v===undefined){v=keep.length;H.set(k,v);keep.push(i)}re[i]=v}
  // จุดเดียวกันคนละด้านต้องอยู่ที่เดียวกัน ไม่งั้นผิวแตก
  const C2=new Map(),px=new Float32Array(keep.length*3);keep.forEach((i,v)=>{const x=(P.getX(i)-ox)*q|0,y=(P.getY(i)-oy)*q|0,z=(P.getZ(i)-oz)*q|0,k=(x*2048+y)*2048+z;let r=C2.get(k);if(r===undefined)C2.set(k,r=i);px[v*3]=P.getX(r);px[v*3+1]=P.getY(r);px[v*3+2]=P.getZ(r)});
  // Canonical oriented triangle key: exact packing for normal-size meshes;
  // preserve the old large-mesh key and the original position/attribute remapping.
  const I=[],S=new Set(),base=keep.length,packed=base<=131072,same=(i,j)=>px[i*3]===px[j*3]&&px[i*3+1]===px[j*3+1]&&px[i*3+2]===px[j*3+2];
  for(let t=0;t<m;t+=3){const a=re[ix?ix[t]:t],c=re[ix?ix[t+1]:t+1],e=re[ix?ix[t+2]:t+2];if(a===c||c===e||a===e||same(a,c)||same(c,e)||same(a,e))continue;
    const lo=Math.min(a,c,e),k1=lo===a?c:lo===c?e:a,k2=lo===a?e:lo===c?a:c,h=packed?(lo*base+k1)*base+k2:(lo*2097152+k1)*1024+(k2%1024)+'_'+k2;
    if(S.has(h))continue;S.add(h);I.push(a,c,e)}
  const o=new T.BufferGeometry(),K=keep.length;for(const k in g.attributes){const A=g.attributes[k];if(k=='position'){o.setAttribute(k,new T.BufferAttribute(px,3));continue}const s=A.itemSize,R=new A.array.constructor(K*s);for(let v=0;v<K;v++)for(let j=0;j<s;j++)R[v*s+j]=A.array[keep[v]*s+j];o.setAttribute(k,new T.BufferAttribute(R,s,A.normalized))}
  o.setIndex(new T.BufferAttribute(K<65536?new Uint16Array(I):new Uint32Array(I),1));o.boundingSphere=g.boundingSphere?g.boundingSphere.clone():null;o.boundingBox=g.boundingBox.clone();return o}
const tri=g=>(g.index?g.index.count:g.attributes.position.count)/3;
const PRE=new WeakMap();
// สองขั้นเบาของทรงหนึ่ง (ต้องทำก่อนทิ้งสำเนาข้อมูลจุด)
export function steps(g){let e=PRE.get(g);if(e)return e;g.boundingSphere||g.computeBoundingSphere();const r=g.boundingSphere.radius;e=[g];for(const f of[6,18]){const l=shrink(g,r*f/PX);e.push(tri(l)<.75*tri(e.at(-1))?l:e.at(-1))}PRE.set(g,e);return e}
export class Lod{
  constructor(){this.L=[];this.S=[];this.t=0;this.c=new T.Vector3();this.on=true;this.st={n:0,hi:0,lo:0,ms:0}}
  // ของนิ่งในฉาก: สร้างสองขั้น ใช้ร่วมกันถ้าใช้ทรงเดียวกัน
  scan(scene,min=1400){const t0=performance.now(),C=new Map();scene.updateMatrixWorld(true);
    // ของชิ้นเล็ก: เล็กกว่าสองจุดจอแล้วไม่วาด (ใช้ layers จึงไม่ชนกับโค้ดที่สั่ง visible) ยกเว้นของเรืองแสงที่ใช้นำทาง
    scene.traverse(o=>{const M=o.material;if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||Array.isArray(M)||M.isShaderMaterial||M.isMeshBasicMaterial||!o.frustumCulled||!o.geometry.attributes.position||o.userData.lod!==undefined)return;const g=o.geometry;g.boundingSphere||g.computeBoundingSphere();const r=g.boundingSphere.radius;if(r>0&&r<16)this.S.push({o,r,m:o.layers.mask,h:0})});
    scene.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||!o.castShadow||o.userData.sw||Array.isArray(o.material)||o.material.transparent||o.material.isShaderMaterial||o.geometry.morphAttributes.position)return;const g=o.geometry,A=g.attributes;if(!A.position||Object.values(A).some(a=>a.isInterleavedBufferAttribute))return;const n=tri(g);if(n<min)return;let e=C.get(g);if(!e){e=steps(g);C.set(g,e);this.st.hi+=n;this.st.lo+=tri(e[2])}this.L.push({o,e,r:g.boundingSphere.radius,d:[6,18],l:0});this.st.n++});this.st.ms=Math.round(performance.now()-t0)}
  // ตัวละครและสัตว์ (มีกระดูก): เรียกเองตอนสร้าง d = ระยะเปลี่ยน (เมตร)
  static skin(g,ds){const e=[g];for(const d of ds){const l=shrink(g,d/PX);e.push(tri(l)<.8*tri(e.at(-1))?l:e.at(-1))}return e}
  update(cam,dt,px=1){this.t-=dt;const z=cam.projectionMatrix.elements[5]/1.804*px;if(this.t>0&&Math.abs(z-(this.z||z))<.05)return;this.t=.22;this.z=z;const p=cam.position;for(const q of this.L){const m=q.o,b=q.e[0].boundingSphere.center,d=this.c.copy(b).applyMatrix4(m.matrixWorld).distanceTo(p)/z,s=m.matrixWorld.elements,k=Math.hypot(s[0],s[1],s[2])*q.r,h=q.l;let l=d>k*q.d[1]*(h>1?.92:1)?2:d>k*q.d[0]*(h>0?.92:1)?1:0;if(!this.on)l=0;if(l!=h){q.l=l;m.geometry=q.e[l]}}
    const e=cam.position;for(const q of this.S){const s=q.o.matrixWorld.elements,x=s[12]-e.x,y=s[13]-e.y,w=s[14]-e.z,R=q.r*Math.hypot(s[0],s[1],s[2])*z*(q.h?320:352),h=this.on&&x*x+y*y+w*w>R*R?1:0;if(h!=q.h){q.h=h;q.o.layers.mask=h?0:q.m}}}
}
