// โลกแข็ง: สามเหลี่ยมจริงของตึกและโขดหินทุกก้อน ใช้เดินบนหลังคา ปีนกำแพง และกันกล้องทะลุตึก
// อ่านรูปทรงจาก mesh จริงตอนโหลดครั้งเดียว ไม่ผูกกับรูปร่างตึกแบบใดแบบหนึ่ง และไม่สร้างขยะต่อเฟรม
import {terrainH,tick} from './world.js';
const {sqrt,abs,min,max,floor:fl,hypot,imul}=Math;
const CS=2,IS=1/CS,OX=1600,OY=64,CC=8,NC=400,NO=-1e9;            // ช่องตาราง 2 ม. / ตารางหยาบ 8 ม.
export const STEP=.5,RAD=.35,TALL=1.72,WALK=.62;                    // ก้าวขึ้นเองได้ รัศมีตัว ความสูงตัว ความชันที่ยืนได้ (ราว 52 องศา)
let N=0,A=new Float32Array(0),K=null,S=null,ST=null,RF=null,SH=0,MK=null,mk=0,CT=null,CB=null;
export const info={tris:0,cells:0,refs:0,mb:0,ms:0,meshes:0,drop:0,list:[]};

// ---------- สร้างโลก ----------
// แยกชิ้นส่วนที่ต่อกันจริงในเรขาคณิตหนึ่งก้อน เพื่อตัดของจิ๋ว ลวด ธง และเศษหินออก
function parts(g){const P=g.attributes.position.array,ix=g.index?g.index.array:null,nv=P.length/3,n=(ix?ix.length:nv)/3|0,L=g.attributes.aM?g.attributes.aM.array:null;
  let cap=1;while(cap<nv*2)cap<<=1;const tb=new Int32Array(cap).fill(-1),id=new Int32Array(nv),Q=new Int32Array(nv*3);for(let i=0;i<nv*3;i++)Q[i]=Math.round(P[i]*80);
  for(let v=0;v<nv;v++){const a=Q[v*3],b=Q[v*3+1],c=Q[v*3+2];let h=(imul(a,73856093)^imul(b,19349663)^imul(c,83492791))&cap-1;for(;;){const o=tb[h];if(o<0){tb[h]=v;id[v]=v;break}if(Q[o*3]==a&&Q[o*3+1]==b&&Q[o*3+2]==c){id[v]=o;break}h=h+1&cap-1}}
  const par=new Int32Array(nv);for(let i=0;i<nv;i++)par[i]=i;const root=i=>{while(par[i]!=i){par[i]=par[par[i]];i=par[i]}return i};
  const vi=k=>ix?ix[k]:k;for(let t=0;t<n;t++){const a=root(id[vi(t*3)]),b=root(id[vi(t*3+1)]);if(a!=b)par[b]=a;const c=root(id[vi(t*3+2)]);if(c!=a)par[c]=root(a)}
  const of=new Int32Array(n),mp=new Map(),C=[];
  for(let t=0;t<n;t++){const i0=vi(t*3),i1=vi(t*3+1),i2=vi(t*3+2),r=root(id[i0]);let c=mp.get(r);if(c===undefined){c=C.length;mp.set(r,c);C.push({x0:1e9,y0:1e9,z0:1e9,x1:-1e9,y1:-1e9,z1:-1e9,a:0,v:0,flat:0,gr:0,l:L?Math.round(L[i0]):0,n:0,ox:P[i0*3],oy:P[i0*3+1],oz:P[i0*3+2]})}of[t]=c;const q=C[c];q.n++;
    for(const i of[i0,i1,i2]){const x=P[i*3],y=P[i*3+1],z=P[i*3+2];if(x<q.x0)q.x0=x;if(x>q.x1)q.x1=x;if(y<q.y0)q.y0=y;if(y>q.y1)q.y1=y;if(z<q.z0)q.z0=z;if(z>q.z1)q.z1=z}
    const ax=P[i0*3]-q.ox,ay=P[i0*3+1]-q.oy,az=P[i0*3+2]-q.oz,bx=P[i1*3]-q.ox,by=P[i1*3+1]-q.oy,bz=P[i1*3+2]-q.oz,cx=P[i2*3]-q.ox,cy=P[i2*3+1]-q.oy,cz=P[i2*3+2]-q.oz;
    const ux=bx-ax,uy=by-ay,uz=bz-az,wx=cx-ax,wy=cy-ay,wz=cz-az,nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx,l=sqrt(nx*nx+ny*ny+nz*nz);q.a+=l/2;if(L&&(L[i0]+L[i1]+L[i2]>2.5&&L[i0]+L[i1]+L[i2]<3.5))q.gr+=l/2;q.v+=(ax*nx+ay*ny+az*nz)/6;if(l>1e-9&&abs(ny)/l>.997)q.flat+=l/2}
  return{of,C,n}}
// ชิ้นไหนไม่มีผลกับการเดินหรือปีน
function junk(q,s){const w=(q.x1-q.x0)*s,h=(q.y1-q.y0)*s,d=(q.z1-q.z0)*s,m=max(w,h,d),mid=w+h+d-m-min(w,h,d);if(m<.5||mid<.17)return 1;
  if(q.gr>q.a*.5&&m<14&&!(h<.3*max(w,d)&&max(w,d)>8))return 1;                 // พุ่มไม้ หญ้า
  if(q.l==10&&h>1.6)return 1;                                      // ผ้าแขวน ธง (กันสาดแบนยังยืนได้)
  const a=q.a*s*s,th=a>0?4*abs(q.v)*s*s*s/a:0;return a<4.5&&th<.15&&th>.004&&q.flat<q.a*.3?1:0}                                                            // ราวเหล็ก ลวด
export function solidMesh(m){const u=m.userData;if(u.solid===false)return 0;const g=m.geometry;if(!g||!g.attributes.position||g.attributes.position.isInterleavedBufferAttribute)return 0;if(u.solid===true)return 1;
  const t=m.material;return m.visible&&m.castShadow&&u.sw===undefined&&!Array.isArray(t)&&!t.transparent&&!t.isMeshBasicMaterial&&!t.isShaderMaterial?1:0}
export async function build(meshes){const t0=performance.now(),cache=new Map(),J=[];let ub=0;info.list=[];N=0;
  for(const m of meshes){if(!solidMesh(m))continue;await tick();const g=m.geometry;g.boundingBox||g.computeBoundingBox();m.updateMatrixWorld(true);const b=g.boundingBox,big=max(b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z),W=m.matrixWorld.elements,c=m.isInstancedMesh?m.count:1,ims=[];
    for(let i=0;i<c;i++){const I=m.isInstancedMesh?m.instanceMatrix.array:null,s=(I?hypot(I[i*16],I[i*16+1],I[i*16+2]):1)*hypot(W[0],W[1],W[2]);if(m.userData.solid===true||big*s>=(I?2.4:.9))ims.push(i,s)}
    if(!ims.length)continue;let q=cache.get(g);if(!q)cache.set(g,q=parts(g));ub+=q.n*ims.length/2;J.push(m,q,ims)}
  A=new Float32Array(ub*9);const M=new Float64Array(16);
  for(let j=0;j<J.length;j+=3){await tick();const m=J[j],q=J[j+1],ims=J[j+2],P=m.geometry.attributes.position.array,ix=m.geometry.index?m.geometry.index.array:null,W=m.matrixWorld.elements,keep=new Uint8Array(q.C.length);
    for(let k=0;k<ims.length;k+=2){const s=ims[k+1],n0=N;let ar=0;if(m.isInstancedMesh){const I=m.instanceMatrix.array,o=ims[k]*16;for(let c=0;c<4;c++)for(let r=0;r<4;r++)M[c*4+r]=W[r]*I[o+c*4]+W[4+r]*I[o+c*4+1]+W[8+r]*I[o+c*4+2]+W[12+r]*I[o+c*4+3]}else for(let i=0;i<16;i++)M[i]=W[i];
      q.C.forEach((c,i)=>{let d=m.userData.solid===true?0:junk(c,s);if(!d&&m.userData.solid!==true){const x=(c.x0+c.x1)/2,z=(c.z0+c.z1)/2,wx=M[0]*x+M[4]*c.y1+M[8]*z+M[12],wy=M[1]*x+M[5]*c.y1+M[9]*z+M[13],wz=M[2]*x+M[6]*c.y1+M[10]*z+M[14];
        // เศษหินล้มเอียงเตี้ยๆ เดินผ่านได้เหมือนเดิม ไม่ให้ขวางตอนสู้
        if(max(c.x1-c.x0,c.y1-c.y0,c.z1-c.z0)*s<2.6&&c.flat<c.a*.08&&wy-terrainH(wx,wz)<1.1)d=1}keep[i]=d?0:1;if(d)info.drop+=c.n;else ar+=c.a*s*s});if(ar<7.5&&m.userData.solid!==true)continue;
      let x0=1e9,y0=1e9,z0=1e9,x1=-1e9,y1=-1e9,z1=-1e9;
      for(let t=0;t<q.n;t++){if(!keep[q.of[t]])continue;const o=N*9;for(let v=0;v<3;v++){const i=(ix?ix[t*3+v]:t*3+v)*3,x=P[i],y=P[i+1],z=P[i+2];A[o+v*3]=M[0]*x+M[4]*y+M[8]*z+M[12];A[o+v*3+1]=M[1]*x+M[5]*y+M[9]*z+M[13];A[o+v*3+2]=M[2]*x+M[6]*y+M[10]*z+M[14]}
        const ty=max(A[o+1],A[o+4],A[o+7]);if(ty<-2.5||ty<terrainH((A[o]+A[o+3]+A[o+6])/3,(A[o+2]+A[o+5]+A[o+8])/3)-1.2)continue;
        for(let v=0;v<3;v++){const x=A[o+v*3],y=A[o+v*3+1],z=A[o+v*3+2];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z}
        A[o+3]-=A[o];A[o+4]-=A[o+1];A[o+5]-=A[o+2];A[o+6]-=A[o];A[o+7]-=A[o+1];A[o+8]-=A[o+2];
        const nx=A[o+4]*A[o+8]-A[o+5]*A[o+7],ny=A[o+5]*A[o+6]-A[o+3]*A[o+8],nz=A[o+3]*A[o+7]-A[o+4]*A[o+6];if(nx*nx+ny*ny+nz*nz<1e-9)continue;N++}
      if(N>n0)info.list.push({x0,y0,z0,x1,y1,z1,n:N-n0,i:n0,m})}}
  if(N*9<A.length*.8)A=A.slice(0,N*9);await grid();info.tris=N;info.meshes=info.list.length;info.ms=Math.round(performance.now()-t0);info.mb=+((A.byteLength+K.byteLength+S.byteLength+ST.byteLength+RF.byteLength+MK.byteLength+CT.byteLength*2)/1048576).toFixed(1);return info}
async function grid(){let cap=1<<17,nc=0,np=0,pc=new Int32Array(N*2+64),pt=new Int32Array(N*2+64);K=new Int32Array(cap).fill(-1);S=new Int32Array(cap);SH=32-17;CT=new Float32Array(NC*NC).fill(NO);CB=new Float32Array(NC*NC).fill(1e9);
  const rehash=()=>{const k0=K,s0=S,c0=cap;cap*=2;SH--;K=new Int32Array(cap).fill(-1);S=new Int32Array(cap);for(let i=0;i<c0;i++)if(k0[i]>=0){let h=imul(k0[i],0x9E3779B1)>>>SH;while(K[h]>=0)h=h+1&cap-1;K[h]=k0[i];S[h]=s0[i]}};
  for(let t=0;t<N;t++){if(!(t&1023))await tick();const o=t*9,ax=A[o],ay=A[o+1],az=A[o+2],e1=A[o+3],e2=A[o+4],e3=A[o+5],f1=A[o+6],f2=A[o+7],f3=A[o+8];const x0=ax+min(0,e1,f1)-.01,x1=ax+max(0,e1,f1)+.01,y0=ay+min(0,e2,f2)-.01,y1=ay+max(0,e2,f2)+.01,z0=az+min(0,e3,f3)-.01,z1=az+max(0,e3,f3)+.01;
    for(let cz=(z0+OX)/CC|0;cz<=((z1+OX)/CC|0);cz++)for(let cx=(x0+OX)/CC|0;cx<=((x1+OX)/CC|0);cx++){const c=cz*NC+cx;if(y1>CT[c])CT[c]=y1;if(y0<CB[c])CB[c]=y0}
    const i0=(x0+OX)*IS|0,i1=(x1+OX)*IS|0,j0=(y0+OY)*IS|0,j1=(y1+OY)*IS|0,k0=(z0+OX)*IS|0,k1=(z1+OX)*IS|0,one=(i1-i0+1)*(j1-j0+1)*(k1-k0+1)<3,nx=e2*f3-e3*f2,ny=e3*f1-e1*f3,nz=e1*f2-e2*f1,R=(abs(nx)+abs(ny)+abs(nz))*(CS/2+.01),D=nx*ax+ny*ay+nz*az;
    for(let k=k0;k<=k1;k++)for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){if(!one&&abs(nx*((i+.5)*CS-OX)+ny*((j+.5)*CS-OY)+nz*((k+.5)*CS-OX)-D)>R)continue;
      const key=i|k<<11|j<<22;let h=imul(key,0x9E3779B1)>>>SH;while(K[h]>=0&&K[h]!=key)h=h+1&cap-1;if(K[h]<0){K[h]=key;S[h]=nc++;if(nc>cap*.55){rehash();h=imul(key,0x9E3779B1)>>>SH;while(K[h]!=key)h=h+1&cap-1}}
      if(np==pc.length){const a=new Int32Array(np*1.6|0),b=new Int32Array(np*1.6|0);a.set(pc);b.set(pt);pc=a;pt=b}pc[np]=S[h];pt[np++]=t}}
  ST=new Int32Array(nc+1);for(let i=0;i<np;i++)ST[pc[i]+1]++;for(let i=0;i<nc;i++)ST[i+1]+=ST[i];const w=ST.slice();RF=new Int32Array(np);for(let i=0;i<np;i++)RF[w[pc[i]]++]=pt[i];MK=new Int32Array(N);mk=0;info.cells=nc;info.refs=np}
const cell=(i,j,k)=>{if(i<0||j<0||k<0||i>2047||j>255||k>2047)return-1;const key=i|k<<11|j<<22,m=K.length-1;let h=imul(key,0x9E3779B1)>>>SH;while(K[h]>=0){if(K[h]==key)return S[h];h=h+1&m}return-1};

// ---------- คำถามพื้นฐาน ----------
export const hit={t:0,nx:0,ny:1,nz:0,i:-1,back:0};
const nrm=(i,dx,dy,dz)=>{const o=i*9,x=A[o+4]*A[o+8]-A[o+5]*A[o+7],y=A[o+5]*A[o+6]-A[o+3]*A[o+8],z=A[o+3]*A[o+7]-A[o+4]*A[o+6],bk=x*dx+y*dy+z*dz>0,l=(bk?-1:1)/sqrt(x*x+y*y+z*z);hit.back=bk?1:0;hit.nx=x*l;hit.ny=y*l;hit.nz=z*l;hit.i=i};
// มีของแข็งในเสานี้ไหม (เร็วมาก ใช้คัดทิ้งก่อน)
export const near=(x,z,y0,y1)=>{if(!N)return 0;const c=((z+OX)/CC|0)*NC+((x+OX)/CC|0);return CT[c]>=y0&&CB[c]<=y1};
// ผิวบนสุดในช่วง y1 ลงมาถึง y0 คืน -1e9 ถ้าไม่มี
export function floor(x,z,y1,y0){if(!N)return NO;const c=((z+OX)/CC|0)*NC+((x+OX)/CC|0);if(!(CT[c]>=y0&&CB[c]<=y1))return NO;const i=(x+OX)*IS|0,k=(z+OX)*IS|0,e=(max(y0,CB[c])+OY)*IS|0;let b=NO,bi=-1;
  for(let j=(min(y1,CT[c])+OY)*IS|0;j>=e;j--){const q=cell(i,j,k);if(q>=0)for(let r=ST[q],r1=ST[q+1];r<r1;r++){const o=RF[r]*9,e1=A[o+3],e3=A[o+5],f1=A[o+6],f3=A[o+8],d=e1*f3-e3*f1;if(d<1e-7&&d>-1e-7)continue;const px=x-A[o],pz=z-A[o+2],u=(px*f3-pz*f1)/d;if(u<-1e-4||u>1.0001)continue;const v=(e1*pz-e3*px)/d;if(v<-1e-4||u+v>1.0001)continue;const y=A[o+1]+u*A[o+4]+v*A[o+7];if(y<=y1&&y>b&&y>=y0){b=y;bi=RF[r]}}
    if(bi>=0&&b>=j*CS-OY)break}
  if(bi>=0)nrm(bi,0,-1,0);return b}
// ยิงเส้นสั้น คืนระยะ (หรือ L ถ้าไม่ชน) และ hit.n* คือทิศตั้งฉากหันเข้าหาคนยิง
export function ray(x,y,z,dx,dy,dz,L){hit.i=-1;if(!N)return L;let i=fl((x+OX)*IS),j=fl((y+OY)*IS),k=fl((z+OX)*IS);const si=dx>0?1:-1,sj=dy>0?1:-1,sk=dz>0?1:-1,ti=abs(dx)>1e-9?CS/abs(dx):1e9,tj=abs(dy)>1e-9?CS/abs(dy):1e9,tk=abs(dz)>1e-9?CS/abs(dz):1e9;
  let a=ti<1e9?((i+(si>0?1:0))*CS-OX-x)/dx:1e9,b=tj<1e9?((j+(sj>0?1:0))*CS-OY-y)/dy:1e9,c=tk<1e9?((k+(sk>0?1:0))*CS-OX-z)/dz:1e9,best=L,bi=-1;
  for(let g=0;g<400;g++){const q=cell(i,j,k),ex=min(a,b,c);if(q>=0)for(let r=ST[q],r1=ST[q+1];r<r1;r++){const o=RF[r]*9,e1=A[o+3],e2=A[o+4],e3=A[o+5],f1=A[o+6],f2=A[o+7],f3=A[o+8],px=dy*f3-dz*f2,py=dz*f1-dx*f3,pz=dx*f2-dy*f1,d=e1*px+e2*py+e3*pz;if(d<1e-9&&d>-1e-9)continue;const v=1/d,tx=x-A[o],ty=y-A[o+1],tz=z-A[o+2],u=(tx*px+ty*py+tz*pz)*v;if(u<-1e-5||u>1.00001)continue;const qx=ty*e3-tz*e2,qy=tz*e1-tx*e3,qz=tx*e2-ty*e1,w=(dx*qx+dy*qy+dz*qz)*v;if(w<-1e-5||u+w>1.00001)continue;const t=(f1*qx+f2*qy+f3*qz)*v;if(t>1e-4&&t<best){best=t;bi=RF[r]}}
    if(best<=ex||ex>=L)break;if(a<=b&&a<=c){i+=si;a+=ti}else if(b<=c){j+=sj;b+=tj}else{k+=sk;c+=tk}}
  if(bi>=0)nrm(bi,dx,dy,dz);hit.t=best;return best}
// รวมสามเหลี่ยมในกล่อง
const CD=new Int32Array(6000);let nd=0,qx=0,qy=0,qz=0;
function gather(x0,y0,z0,x1,y1,z1){nd=0;if(!N)return 0;const a0=(z0+OX)/CC|0,a1=(z1+OX)/CC|0,b0=(x0+OX)/CC|0,b1=(x1+OX)/CC|0;let any=0;for(let a=a0;a<=a1&&!any;a++)for(let b=b0;b<=b1;b++){const c=a*NC+b;if(CT[c]>=y0&&CB[c]<=y1){any=1;break}}if(!any)return 0;if(++mk>2e9){MK.fill(0);mk=1}
  const i1=(x1+OX)*IS|0,j1=(y1+OY)*IS|0,k1=(z1+OX)*IS|0;for(let k=(z0+OX)*IS|0;k<=k1;k++)for(let j=(y0+OY)*IS|0;j<=j1;j++)for(let i=(x0+OX)*IS|0;i<=i1;i++){const q=cell(i,j,k);if(q<0)continue;for(let r=ST[q],r1=ST[q+1];r<r1;r++){const t=RF[r];if(MK[t]==mk)continue;MK[t]=mk;const o=t*9;let a=A[o],e=A[o+3],f=A[o+6];if(a+max(0,e,f)<x0||a+min(0,e,f)>x1)continue;a=A[o+1];e=A[o+4];f=A[o+7];if(a+max(0,e,f)<y0||a+min(0,e,f)>y1)continue;a=A[o+2];e=A[o+5];f=A[o+8];if(a+max(0,e,f)<z0||a+min(0,e,f)>z1)continue;if(nd<6000)CD[nd++]=t}}return nd}
// จุดบนสามเหลี่ยมที่ใกล้ที่สุด -> qx qy qz คืนระยะกำลังสอง
function cp(t,x,y,z){const o=t*9,ax=A[o],ay=A[o+1],az=A[o+2],a1=A[o+3],a2=A[o+4],a3=A[o+5],c1=A[o+6],c2=A[o+7],c3=A[o+8],p1=x-ax,p2=y-ay,p3=z-az,d1=a1*p1+a2*p2+a3*p3,d2=c1*p1+c2*p2+c3*p3;let v=0,w=0;
  if(!(d1<=0&&d2<=0)){const aa=a1*a1+a2*a2+a3*a3,ac=a1*c1+a2*c2+a3*c3,cc=c1*c1+c2*c2+c3*c3,d3=d1-aa,d4=d2-ac,d5=d1-ac,d6=d2-cc;if(d3>=0&&d4<=d3)v=1;else if(d6>=0&&d5<=d6)w=1;else{const vc=d1*d4-d3*d2,vb=d5*d2-d1*d6,va=d3*d6-d5*d4;if(vc<=0&&d1>=0&&d3<=0)v=d1/(d1-d3);else if(vb<=0&&d2>=0&&d6<=0)w=d2/(d2-d6);else if(va<=0&&d4-d3>=0&&d5-d6>=0){w=(d4-d3)/(d4-d3+(d5-d6));v=1-w}else{const m=1/(va+vb+vc);v=vb*m;w=vc*m}}}
  qx=ax+a1*v+c1*w;qy=ay+a2*v+c2*w;qz=az+a3*v+c3*w;const x_=x-qx,y_=y-qy,z_=z-qz;return x_*x_+y_*y_+z_*z_}
// ดันแคปซูลออกจากกำแพงในแนวราบ lo = ช่วงเท้าที่ปล่อยให้ก้าวข้ามได้
export const con={n:0,x:0,z:0,y:0,head:0,mv:0};
export function push(p,lo=STEP,r=RAD){con.n=con.head=con.x=con.z=con.mv=0;con.y=NO;if(!gather(p.x-r-.3,p.y+lo,p.z-r-.3,p.x+r+.3,p.y+TALL,p.z+r+.3))return 0;const x0=p.x,z0=p.z,h0=lo+r,h2=TALL-r,h1=(h0+h2)/2,mid=h2-h0>.62;
  for(let it=0;it<5;it++){let best=1e-3,bx=0,bz=0,by=0;for(let s=0;s<3;s++){if(s==1&&!mid)continue;const cy=p.y+(s==0?h0:s==1?h1:h2);for(let i=0;i<nd;i++){if(cp(CD[i],p.x,cy,p.z)>=r*r)continue;const hx=p.x-qx,hz=p.z-qz,hy=cy-qy,hd=sqrt(hx*hx+hz*hz);if(hd<.28*abs(hy)||hd<1e-4){if(hy<-.05)con.head=1;continue}const m=sqrt(r*r-hy*hy)-hd;if(m>best){best=m;bx=hx/hd;bz=hz/hd;by=qy}}}
    if(!bx&&!bz)break;p.x+=bx*best;p.z+=bz*best;con.x+=bx*best;con.z+=bz*best;con.n++;if(by>con.y)con.y=by}
  if(con.n){const l=hypot(con.x,con.z)||1;con.x/=l;con.z/=l;con.mv=hypot(p.x-x0,p.z-z0)}return con.n}
// กำแพงที่ใกล้ตัวที่สุด: ระยะและทิศตั้งฉาก ให้น้ำหนักด้านที่เกาะอยู่ก่อน กันสลับไปมา
export const wal={d:9,x:0,y:0,z:0,py:0,l:0};
export function wall(p,nx,nz,R=1.25){wal.d=9;if(!gather(p.x-R,p.y+.1,p.z-R,p.x+R,p.y+1.7,p.z+R))return 0;let b=R,bi=-1;for(let s=0;s<3;s++){const cy=p.y+(s==0?.4:s==1?.95:1.45);for(let i=0;i<nd;i++){const d2=cp(CD[i],p.x,cy,p.z);if(d2>R*R)continue;const hx=p.x-qx,hy=cy-qy,hz=p.z-qz,d=sqrt(d2),hd=sqrt(hx*hx+hz*hz);if(d<1e-3||hd<.5*d)continue;const w=d-.22*(hx*nx+hz*nz)/hd+(s==1?0:.03);if(w<b){b=w;bi=CD[i];wal.d=d;wal.x=hx/hd;wal.z=hz/hd;wal.py=qy;wal.l=hd}}}
  if(bi<0)return 0;nrm(bi,-wal.x,0,-wal.z);wal.y=hit.ny*(hit.nx*wal.x+hit.nz*wal.z>.2?1:0);return 1}
// อยู่ข้างในก้อนทึบหรือไม่: ยิงรอบตัว ต้องเห็นแต่ด้านหลังของผิว (ห้องที่เดินเข้าได้จะเห็นด้านหน้า)
export function inside(x,y,z){if(!near(x,z,y-.5,y+40))return 0;let b=0;for(let a=0;a<6;a++){if(ray(x,y,z,Math.cos(a*1.047+.2),0,Math.sin(a*1.047+.2),24)>=24)return 0;b+=hit.back}if(b<5||ray(x,y,z,0,1,0,80)>=80||!hit.back)return 0;return ray(x,y,z,0,-1,0,40)<40&&!hit.back?0:1}
// พาออกจากก้อนทึบ: ขึ้นไปยืนชั้นที่ใกล้ที่สุดเหนือหัวก่อน ไม่มีที่ค่อยหาพื้นรอบตึก
export function free(p,known){if(!N)return 0;if(!known&&!inside(p.x,p.y+1,p.z)){push(p);return 0}const x=p.x,z=p.z;info.freed=(info.freed||0)+1;info.at=[p.x,p.y,p.z];
  for(let r=.5;r<3.1;r+=.5)for(let a=0;a<12;a++){const X=x+Math.cos(a*.5236)*r,Z=z+Math.sin(a*.5236)*r;if(terrainH(X,Z)>p.y+.3)continue;P0.x=X;P0.y=p.y;P0.z=Z;push(P0,.2);if(con.mv<.05&&!con.head&&!inside(X,p.y+1,Z)){p.x=X;p.z=Z;return 1}}
  let y=CT[((z+OX)/CC|0)*NC+((x+OX)/CC|0)]+1,b=NO,bx=0,bz=0;for(let n=0;n<60;n++){const h=floor(x,z,y,p.y-.3);if(h<-1e8)break;if(hit.ny>WALK&&fit(x,h,z)){b=spot.y;bx=spot.x;bz=spot.z}y=h-.25}
  if(b>-1e8){p.x=bx;p.y=b;p.z=bz;return 1}
  for(let r=1;r<40;r+=1)for(let a=0;a<12;a++){const X=x+Math.cos(a*.5236)*r,Z=z+Math.sin(a*.5236)*r,Y=max(terrainH(X,Z),-.9);P0.x=X;P0.y=Y;P0.z=Z;push(P0);if(con.mv<.05&&!inside(X,Y+1,Z)){p.x=X;p.y=Y;p.z=Z;return 1}}return 0}
// วงกลมนี้มีของแข็งจริงคลุมอยู่แล้วหรือไม่
export function covers(x,z,r,y0,y1){const R=max(.25,r*.75);for(let y=y0+.7;y<max(y1,y0+1);y+=1.1){if(inside(x,y,z))return 1;if(!gather(x-R,y-.5,z-R,x+R,y+.5,z+R))continue;for(let i=0;i<nd;i++)if(cp(CD[i],x,y,z)<R*R)return 1}return 0}

// ---------- ที่ยืน ----------
const P0={x:0,y:0,z:0};export const spot={x:0,y:0,z:0,perch:0,stand:1};
// ยืนตรงนี้ได้ไหม มีที่พอสำหรับตัวและไม่ติดเพดาน ขยับหลบกำแพงให้เล็กน้อย
export function fit(x,y,z,slack=.3){P0.x=x;P0.y=y;P0.z=z;push(P0);if(con.mv>slack)return 0;let g=floor(P0.x,P0.z,y+.45,y-.45);if(g<-1e8||hit.ny<WALK)return 0;if(ray(P0.x,g+.25,P0.z,0,1,0,TALL-.2)<TALL-.2)return 0;spot.x=P0.x;spot.y=g;spot.z=P0.z;spot.perch=0;spot.stand=1;return 1}
// ยอดหรือสันแคบใกล้จุดนี้: ไต่หาจุดสูงสุด แล้วดูว่าสองข้างต่ำกว่า
export function peak(x,z,y1,y0,lim=.5){let h=floor(x,z,y1,y0);if(h<-1e8)return 0;let X=x,Z=z;for(let s=.16;s>.012;){let bh=h+1e-4,bx=0,bz=0;for(let a=0;a<8;a++){const u=X+Math.cos(a*.7854)*s,v=Z+Math.sin(a*.7854)*s;if(hypot(u-x,v-z)>lim)continue;const q=floor(u,v,y1,y0);if(q>bh){bh=q;bx=u;bz=v}}if(bh>h+1e-4){h=bh;X=bx;Z=bz}else s*=.5}
  let lo=0,hi=0;for(let a=0;a<8;a++){const q=floor(X+Math.cos(a*.7854)*.32,Z+Math.sin(a*.7854)*.32,y1+.3,y0-3);if(q>h+.2)hi=1;if(q<h-.05)lo|=1<<a}if(hi||!((lo&15)&(lo>>4)))return 0;
  if(ray(X,h+.12,Z,0,1,0,TALL)<TALL)return 0;spot.x=X;spot.y=h;spot.z=Z;spot.perch=spot.stand=1;return 1}
// ขอบที่ปีนขึ้นไปยืนได้ มองจากตัวเข้าไปในกำแพง: up = เอื้อมสูงสุดจากเท้า · 1 ยืนได้ 2 ชั้นแคบมีกำแพงต่อ ให้โหนข้ามไปเกาะกำแพงถัดไป
const HS=new Float32Array(12),NY=new Float32Array(12);
const on=(x,y,z,p,s)=>{spot.x=x;spot.y=y;spot.z=z;spot.perch=p;spot.stand=s;return s?1:2};
// มีกำแพงสูงต่อด้านหลังในระยะ L ไหม คืนระยะที่ตัวเข้าไปเกาะได้ (0 = ไม่มี)
const beyond=(x,y,z,nx,nz,L)=>{const a=ray(x,y+1,z,-nx,0,-nz,L);if(a>=L||ray(x,y+2.3,z,-nx,0,-nz,L+.7)>=L+.7)return 0;return max(.05,min(a,ray(x,y+.2,z,-nx,0,-nz,L),ray(x,y+1.55,z,-nx,0,-nz,L)))};
// โหนข้ามไปเกาะกำแพงถัดไป ต้องมีที่ว่างพอทั้งตัว
const hang=(x,y,z)=>{P0.x=x;P0.y=y;P0.z=z;push(P0,.05);return con.mv<.3&&!con.head?on(P0.x,y,P0.z,0,0):0};
export function ledge(p,nx,nz,up,lo=.3,far=1.7){const n=12,d0=.3,ds=(far-d0)/11;let hi=NO,hk=-1;for(let k=0;k<n;k++){const d=d0+k*ds,h=floor(p.x-nx*d,p.z-nz*d,p.y+up,p.y+lo);HS[k]=h;NY[k]=h>-1e8?hit.ny:0;if(h>hi+.01){hi=h;hk=k}}
  if(hk<0)return 0;const clear=(X,Y,Z)=>{const d=hypot(X-p.x,Z-p.z)||1e-3,ux=(X-p.x)/d,uz=(Z-p.z)/d,H=max(.3,Y-p.y+.75);return ray(p.x,p.y+1,p.z,0,1,0,H)>=H&&ray(p.x,Y+.75,p.z,ux,0,uz,d)>=d};
  for(let k=0;k<n;k++){if(HS[k]<-1e8||NY[k]<WALK)continue;let d=d0+k*ds+.12,X=p.x-nx*d,Z=p.z-nz*d,f=fit(X,HS[k],Z,.34);if(!f){d-=.12;X=p.x-nx*d;Z=p.z-nz*d;f=fit(X,HS[k],Z,.34)}if(!f){
      // แคบเกินยืน แต่มีกำแพงต่อ
      const Y=HS[k],w=beyond(p.x,Y,p.z,nx,nz,1.9);if(w>.5&&clear(X,Y,Z)&&hang(p.x-nx*(w-.4),Y+.1,p.z-nz*(w-.4)))return 2;continue}
    const sx=spot.x,sy=spot.y,sz=spot.z;if(sy<p.y+lo-.1||!clear(sx,sy,sz))continue;const w=beyond(sx,sy,sz,nx,nz,.85);if(!w)return on(sx,sy,sz,0,1);if(hang(sx-nx*(w-.4),sy+.1,sz-nz*(w-.4)))return 2;return on(sx,sy,sz,0,1)}
  // หลังคาชันต่อเนื่องไม่ใช่ยอด
  if(hk>=n-1)return 0;const d=d0+hk*ds;if(!peak(p.x-nx*d,p.z-nz*d,p.y+up,p.y+lo,.55))return 0;const X=spot.x,Y=spot.y,Z=spot.z;if(!clear(X,Y,Z))return 0;
  const w=beyond(X,Y,Z,nx,nz,2.2);return w&&hang(X-nx*(w-.4),Y+.1,Z-nz*(w-.4))?2:on(X,Y,Z,1,1)}
// หัวชนชายคาหรือระเบียง: หาทางออกพ้นขอบ แล้วโหนขึ้นด้านบน (ox,oz) = จุดกลางอากาศพ้นขอบ dr = ต้องไต่ลงก่อนเท่าไร
export const over={ox:0,oz:0,dr:0,x:0,y:0,z:0,nx:0,nz:0,stand:0,perch:0};const DA=[0,.6,-.6,1.2,-1.2,1.57,-1.57];
const CN={x:0,y:0,z:0};
export function escape(p,nx,nz,reach=4.4,rise=3.4){let best=1e9;for(let dr=0;dr<3.8&&best>1e8;dr+=.9){if(dr&&ray(p.x,p.y+.6,p.z,0,-1,0,dr+.5)<dr+.5)break;const y=p.y+1-dr,R=rise+dr;for(const a of DA){const c=Math.cos(a),s=Math.sin(a),dx=nx*c-nz*s,dz=nx*s+nz*c,fr=min(ray(p.x,y,p.z,dx,0,dz,reach+.5),ray(p.x,y-.7,p.z,dx,0,dz,reach+.5))-.35;let was=1;
    for(let o=.15;o<=min(fr,reach);o+=.15){const X=p.x+dx*o,Z=p.z+dz*o;if(ray(X,y,Z,0,1,0,R)<R){was=1;continue}if(!was)continue;was=0;
      // ขอบอยู่ระหว่าง o-.15 กับ o
      const q=min(o+.36,fr);if(q<o+.1)break;const ex=p.x+dx*q,ez=p.z+dz*q;if(ray(ex,y,ez,0,1,0,R)<R)continue;let cost=q+abs(a)*.5+dr*.5,ok=0,pk=0;if(cost>=best)break;
      for(let k=.2;k<=1.4;k+=.2){const x=p.x+dx*(o-k),z=p.z+dz*(o-k),h=floor(x,z,y+R-.3,p.y+.6);if(h<-1e8)continue;if((hit.ny>=WALK&&fit(x,h,z,.35)||peak(x,z,y+R-.3,p.y+.6,.3))&&ray(ex,spot.y+.9,ez,-dx,0,-dz,q-o+k)>=q-o+k-.02){ok=1;break}}
      if(ok){CN.x=spot.x;CN.y=spot.y;CN.z=spot.z;pk=spot.perch}else{ // ผนังหรือหลังคาชันต่อด้านนอก: เกาะต่อตรงนั้น
        let f=9,Y=0;for(let h=1.4;h<=R+.6&&f>=2;h+=.5){f=ray(ex,p.y+h,ez,-dx,0,-dz,2);Y=p.y+h-.7}if(f>=2)continue;CN.x=ex-dx*(f-.42);CN.z=ez-dz*(f-.42);CN.y=Y}
      // ยังอยู่ใต้หลังคา: ใช้ได้ต่อเมื่อไม่มีทางออกสู่ฟ้าโล่ง
      const rf=roofed(CN);if(rf)cost+=6;if(cost<best){best=cost;over.x=CN.x;over.y=CN.y;over.z=CN.z;over.perch=pk;over.ox=ex;over.oz=ez;over.nx=dx;over.nz=dz;over.dr=dr;over.stand=ok}if(!rf)break}}}
  return best<1e8}
// จุดยืนนี้มีหลังคาคลุมอยู่ไหม
export const roofed=q=>ray(q.x,q.y+1.5,q.z,0,1,0,14)<14;
// ติดใต้แผ่นหลังคาบางๆ ไม่มีทางออก: มุดกระเบื้องขึ้นไปได้ (ทางเลือกสุดท้าย)
export function pierce(p){const a=ray(p.x,p.y+1,p.z,0,1,0,3);if(a>=3)return 0;const y0=p.y+1+a;for(let k=0;k<9;k++){const x=p.x+(k%3-1)*.35,z=p.z+((k/3|0)-1)*.35,h=floor(x,z,y0+.9,y0-.6);if(h>-1e8&&hit.ny>.4&&ray(x,h+.1,z,0,1,0,TALL)>=TALL&&(fit(x,h,z,.35)||peak(x,z,h+.3,h-.3,.4)))return 1}return 0}
// กล้อง: ระยะที่ไปได้โดยไม่ทะลุตึก ยิงสามเส้นกันขอบภาพ
// w: also two wide rays and a longer reach; bm.s is then the soft distance (wall still a little behind or beside the camera)
// so the camera can start easing in before it would touch the wall. The return value stays the hard limit.
export const bm={s:1};const BO=[0,-1,1,-5,5];
export function boom(x,y,z,tx,ty,tz,sx,sz,w){let dx=tx-x,dy=ty-y,dz=tz-z;const L=hypot(dx,dy,dz)||1;bm.s=1;if(L<.1)return 1;const X=w?1.8:.3,n=w?5:3;let m=L+.3,s=L+X;for(let i=0;i<n;i++){const o=BO[i],ex=dx+sx*o,ey=dy,ez=dz+sz*o;const l=hypot(ex,ey,ez);const t=ray(x,y,z,ex/l,ey/l,ez/l,l+X)*L/l,b=i<3?1.4:1;if(i<3&&t<m)m=t;if(t-b<s)s=t-b}const h=max(.05,(m-.28)/L);if(w)bm.s=max(.05,min(h,s/L));return h}
