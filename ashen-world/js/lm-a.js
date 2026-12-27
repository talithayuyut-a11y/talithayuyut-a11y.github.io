// Real Thai landmarks A (central + west): Giant Swing, Wat Phra Si Sanphet, Wat Mahathat Sukhothai
// Each landmark is built 1:1 in metres (distances between places are compressed, the places are not).
// Architecture only: no Buddha images or other figures (empty niches / bare pedestals where they stood).
// Every landmark is one merged mesh (one draw call) using the shared RUIN material.
import * as T from './three.module.min.js';
import {B} from './models.js';
import {LAY as Y} from './pbr.js';
import {RUIN} from './places.js';
import {noise,rng,terrainH,tick} from './world.js';
import {floor,floorMat} from './places.js';
import {shrubs,hedge,ruinWall,pier} from './site.js';

// Surface layers. The lead adds LAY.brick / LAY.sandstone; until then brick falls back to stone
// (RUIN then adds moss/soot on it) and sandstone to stone. Stucco-over-brick is one plaster surface: weather() writes
// a smooth loss value (aB.y) and the shader opens the brick underneath, so there are no triangle-shaped patches.
const BR=Y.brick??Y.stone,SA=Y.laterite??Y.stone,ST=Y.stone,WD=Y.wood,MT=Y.metal,TL=Y.tile,PL=Y.plaster;
const PI=Math.PI,TAU=PI*2,V=(x,y,z)=>new T.Vector3(x,y,z);
const UP=V(0,1,0);

// ---------- plans for lofted (faceted) masonry ----------
// plain square with a tiny chamfer, half-width 1
const SQ=[[1,-.97],[1,.97],[.97,1],[-.97,1],[-1,.97],[-1,-.97],[-.97,-1],[.97,-1]];
// redented square (ย่อมุมไม้สิบสอง), half-width 1, used by Sukhothai masonry
const RD=(()=>{const L=[[1,.56],[.86,.56],[.86,.72],[.72,.72],[.72,.86],[.56,.86],[.56,1]],o=[];for(let k=0;k<4;k++)for(const[x,z]of L){let a=x,b=z;for(let r=0;r<k;r++)[a,b]=[-b,a];o.push([a,b])}return o})();
// loft a plan along a profile [[halfWidth,y],...]; flat-shaded, closed at the top when the profile ends at 0
function loft(b,plan,prof,col,o={}){const p=[],n=plan.length,ox=o.x||0,oy=o.y||0,oz=o.z||0,j=o.j||0;
  const P=(i,l)=>{const q=plan[i%n],[r,y]=prof[l];let w=1;if(j)w+=noise(q[0]*5+y*1.3+ox,q[1]*5+y*.7+oz)*j;return[q[0]*r*w+ox,y+oy,q[1]*r*w+oz]};
  for(let l=0;l<prof.length-1;l++){if(prof[l][0]==prof[l+1][0]&&prof[l][1]==prof[l+1][1])continue;for(let i=0;i<n;i++){const a=P(i,l),c=P(i+1,l),d=P(i+1,l+1),e=P(i,l+1);p.push(...a,...e,...c,...c,...e,...d)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();b.add(g,col,{t:o.t??ST,c2:o.c2})}
// cylinder from p0 to p1 (strut, pole, beam)
function rod(b,p0,p1,r0,r1,col,o={},seg=10,hs=1){const d=p1.clone().sub(p0),L=d.length(),m=new T.Matrix4().compose(p0.clone().add(p1).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(UP,d.normalize()),V(1,1,1));
  b.add(new T.CylinderGeometry(r1,r0,L,seg,hs),col,{...o,m:o.m?o.m.clone().multiply(m):m})}
// extruded flat shape (pediments, carved panels, leaves) in its XY plane
function plate(b,shape,depth,col,o){const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:5});g.translate(0,0,-depth/2);b.add(g,col,o)}
const tri=(w,h)=>{const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);s.closePath();return s};

// ---------- weathering: stucco lost to brick, soot streaks, ash on ledges, grime at the foot ----------
const fb=(x,y,z,f)=>noise(x*f+z*f*.71+3.1,y*f*1.13-z*f*.37)*.62+noise(x*f*2.3-z*f*1.9+11,y*f*2.1+x*f*.4+7)*.28+noise(x*f*5.3+z*f*4.1,y*f*4.7-5)*.14;
const _a=new T.Color(),_b=new T.Color(),_c=new T.Color(),ASH=new T.Color(0x9d9890),SOOT=new T.Color(0x2e2b27),GRM=new T.Color(0x4a443a),MOSS=new T.Color(0x39442a);
// o: st (surface colour), br (colour under it), loss 0..1, sl/bl layers, soot, ash, g0 (local ground y), f (patch size), jit (m along normal)
function weather(b,k0,o){b.pad();_a.set(o.st);_b.set(o.br??o.st);const th=.42-(o.loss||0)*.95,sl=o.sl??ST,bl=o.bl??BR,f=o.f||.3,so=o.soot??.5,as=o.ash??.6,g0=o.g0??0;
  for(let i=k0,N=b.p.length/3;i<N;i++){if(b.c[i*3]<.031&&b.c[i*3]>.01){b.t[i]=0;continue} /* ช่องมืด ประตู ซุ้ม */const x=b.p[i*3],y=b.p[i*3+1],z=b.p[i*3+2],ny=b.n[i*3+1];const n=fb(x,y,z,f),v=noise(x*.9+z*.8+40,y*.31)*.5+.5;
    if(o.jit){const d=o.jit*noise(x*2.1+z*1.7,y*2.3);b.p[i*3]+=b.n[i*3]*d;b.p[i*3+1]+=b.n[i*3+1]*d;b.p[i*3+2]+=b.n[i*3+2]*d}
    if(bl==BR&&sl==ST){_c.copy(_a).multiplyScalar(1.02+.22*v);b.t[i]=PL;const g1=y-g0,ft=o.foot?Math.max(0,(o.foot-g1)/o.foot)*(.35+.5*(noise(x*.7+z*.6,3)*.5+.5)):0,tp=o.top&&y>o.top?Math.min(.5,(y-o.top)*.3):0;b.a[i*4+1]=Math.max(.04,Math.min(.97,.40+(n-th)*1.05+ft+tp))}
    else if(bl==WD&&o.loss){_c.copy(_a).multiplyScalar(.95+.22*v);b.t[i]=b.t[i]==MT||b.t[i]==Y.gilt?b.t[i]:Y.timber;b.a[i*4+1]=Math.max(0,Math.min(.8,.24+(n-th)*.8))}
    else if(n>th&&o.loss&&bl!=BR){_c.copy(_b).multiplyScalar(.86+.42*(noise(x*3.1,y*2.7+z*3.3)*.5+.5));b.t[i]=bl}
    else{_c.copy(_a).multiplyScalar(.95+.22*v);b.t[i]=sl}
    b.a[i*4+2]=Math.max(b.a[i*4+2],Math.max(0,noise(x*.23+z*.31,y*.11+3)*.8)*(1-Math.abs(ny)));
    // vertical rain/soot streaks, stronger below ledges and on the shaded side
    const s=Math.max(0,noise(x*1.6+z*1.4+7,y*.09)*.9+.2)*so;_c.lerp(SOOT,Math.min(.6,s*(.35+.35*(1-v))));
    if(ny>.5)_c.lerp(ASH,Math.min(.5,as*(ny-.5)*1.2));
    const gh=y-g0;if(gh<1.4)_c.lerp(GRM,(1.4-gh)/1.4*.45);
    // moss and lichen: on ledges, in the damp foot of walls and in the streaks' paths
    if(o.moss!==0){const mo=(o.moss??.5)*Math.max(0,noise(x*.37+z*.29+9,y*.21)*.8+.22)*(ny>.4?ny:gh<2.6?(2.6-gh)/2.6*.55:s*.25);_c.lerp(MOSS,Math.min(.72,mo))}
    b.c[i*3]=_c.r;b.c[i*3+1]=_c.g;b.c[i*3+2]=_c.b}}
const W0=b=>b.p.length/3;
// rubble: broken blocks scattered in a ring/area
// พื้นจริงรอบซาก (เทียบกับกลางลาน): ก้อนอิฐนอกลานเรียบวางตามเนิน ไม่ลอย
let GY=()=>0;
function rubble(b,r,cx,cz,R,n,cols,o={}){for(let i=0;i<n;i++){const a=r()*TAU,q=(o.r0||0)+Math.sqrt(r())*(R-(o.r0||0)),s=.18+r()**2*(o.s||.9);const k0=W0(b);
  b.box(s*(1+r()*1.6),s*.7,s*(1+r()),r()<.5?(o.c1??0x8a4a32):(o.c2??0x8e8a80),{t:r()<.6?(o.t1??BR):(o.t2??ST),x:cx+Math.cos(a)*q,y:s*.16+(o.y||GY(cx+Math.cos(a)*q,cz+Math.sin(a)*q)),z:cz+Math.sin(a)*q,rx:(r()-.5)*.9,ry:r()*6,rz:(r()-.5)*.9});
  weather(b,k0,{st:o.c2??0x8e8a80,br:o.c1??0x8a4a32,loss:.5,soot:.4,g0:-9})}}

// ---------- pass 2 kit (shared with lm-b.js): part tracking, real-scale masonry UVs, distance levels, mouldings, crack plants ----------
// realUV() in models.js repeats per metre: stone .36, plaster .28, tile .5, wood .55/.32, metal .6, rock .3, grass .42; brick/sandstone 1 (not in its table).
const RPO={[Y.wood]:[.55,.32],[Y.tile]:[.5,.5],[Y.metal]:[.6,.6],[Y.plaster]:[.28,.28],[Y.stone]:[.36,.36],[Y.rock]:[.3,.3],[Y.grass]:[.42,.42],[Y.cloth]:[1.7,1.7]};
// one scale for stone/brick/sandstone so a triangle that mixes them keeps one mapping. The brick layer has 16 courses × ~5.5 bricks per tile,
// sandstone 4 courses × ~2.5 blocks: at .62 tiles/m a course is 10 cm (9 cm brick + joint) and a brick 29 cm; ashlar 40 cm × 65 cm.
export const MSC=.62;const MSET=new Set([ST,BR,SA]);
export function track(b){b.t0=[];b.parts=[];const add0=b.add.bind(b);
  b.add=(g,c,o={})=>{const k=b.p.length/3,i0=b.i.length;add0(g,c,o);for(let j=k,N=b.p.length/3;j<N;j++)b.t0[j]=b.t[j];b.parts.push([i0,b.i.length,o.keep||0]);return b};return b}
export function part(b,i0,keep=0){if(b.parts)b.parts.push([i0,b.i.length,keep])}
// up-facing masonry (lathe tops, terrace floors) gets a plain top-down mapping, so round platforms don't show radial streaks
export function fixUV(b){if(!b.t0||b.uvDone)return;b.uvDone=1;for(let i=0;i<b.t.length;i++){const t=b.t[i];if(!MSET.has(t))continue;if(b.n[i*3+1]>.8){b.u[i*2]=b.p[i*3]*MSC;b.u[i*2+1]=b.p[i*3+2]*MSC;continue}const r=RPO[b.t0[i]??t]||[1,1];b.u[i*2]*=MSC/r[0];b.u[i*2+1]*=MSC/r[1]}}
// far index: drops every part whose bounding box is smaller than `min` metres (rubble, plants, beads, small carvings)
function farIdx(b,min){const I=b.i,P=b.p,drop=new Uint8Array(I.length);for(const[i0,i1,keep]of b.parts||[]){if(keep<0){drop.fill(1,i0,i1);continue}if(keep||i1<=i0)continue;let a=1e9,c=1e9,e=1e9,A=-1e9,C=-1e9,E=-1e9;
    for(let j=i0;j<i1;j++){const v=I[j]*3,x=P[v],y=P[v+1],z=P[v+2];if(x<a)a=x;if(x>A)A=x;if(y<c)c=y;if(y>C)C=y;if(z<e)e=z;if(z>E)E=z}
    if(Math.hypot(A-a,C-c,E-e)<min)drop.fill(1,i0,i1)}
  const o=[];for(let j=0;j<I.length;j++)if(!drop[j])o.push(I[j]);return o}
// near + far geometries sharing one set of vertex buffers
// break the brick/ashlar texture repeat on big surfaces: masonry triangles are grouped into ~3 m cells in space, each cell gets its own
// texture phase (whole courses in v, so bed joints stay level); shared vertices on cell borders are split. Reads as patched masonry.
function cellUV(b,cs=3.1){const I=b.i,P=b.p,own=new Int32Array(P.length/3).fill(-1),h=(a,c,d)=>{let x=Math.imul(a,73856093)^Math.imul(c,19349663)^Math.imul(d,83492791);x=Math.imul(x^(x>>>13),1274126177);return(x>>>0)/4294967296};
  const dup=v=>{const n=b.p.length/3;b.p.push(P[v*3],P[v*3+1],P[v*3+2]);b.n.push(b.n[v*3],b.n[v*3+1],b.n[v*3+2]);b.c.push(b.c[v*3],b.c[v*3+1],b.c[v*3+2]);b.u.push(b.u[v*2],b.u[v*2+1]);b.t.push(b.t[v]);b.t0.push(b.t0[v]);return n};
  const L=I.length;for(let j=0;j<L;j+=3){const A=I[j],B_=I[j+1],C=I[j+2];if(!MSET.has(b.t[A])||!MSET.has(b.t[B_])||!MSET.has(b.t[C]))continue;
    const key=Math.floor((P[A*3]+P[B_*3]+P[C*3])/3/cs)*7919+Math.floor((P[A*3+1]+P[B_*3+1]+P[C*3+1])/3/cs)*104729+Math.floor((P[A*3+2]+P[B_*3+2]+P[C*3+2])/3/cs)*1299709;
    for(let q=0;q<3;q++){let v=I[j+q];if(own[v]==-1)own[v]=key;else if(own[v]!=key){v=dup(v);I[j+q]=v}}}
  const N=b.p.length/3;
  // apply: a vertex's key is the cell of the triangles that use it
  const key=new Float64Array(N).fill(NaN);for(let j=0;j<I.length;j+=3){if(!MSET.has(b.t[I[j]]))continue;const A=I[j],B_=I[j+1],C=I[j+2];const kk=Math.floor((P[A*3]+P[B_*3]+P[C*3])/3/cs)*7919+Math.floor((P[A*3+1]+P[B_*3+1]+P[C*3+1])/3/cs)*104729+Math.floor((P[A*3+2]+P[B_*3+2]+P[C*3+2])/3/cs)*1299709;key[A]=key[B_]=key[C]=kk}
  for(let v=0;v<N;v++){const k=key[v];if(k!==k)continue;b.u[v*2]+=h(k|0,(k/65536)|0,1);b.u[v*2+1]+=(h(k|0,(k/65536)|0,2)*16|0)/16}}
export function lodGeo(b,min=2.6,cells=1){fixUV(b);if(cells&&b.t0)cellUV(b);const g=b.geo(),f=new T.BufferGeometry();for(const k in g.attributes)f.setAttribute(k,g.attributes[k]);f.setIndex(farIdx(b,min));f.boundingSphere=g.boundingSphere.clone();return{g,f,near:b.i.length/3,far:f.index.count/3}}
// turn a placed mesh into a two-level LOD (same draw call count; the far level is chosen by the renderer from the camera distance)
export function toLOD(m,f,dist=130){const sc=m.parent,lod=new T.LOD();lod.position.copy(m.position);lod.rotation.copy(m.rotation);lod.scale.copy(m.scale);
  sc.remove(m);m.position.set(0,0,0);m.rotation.set(0,0,0);m.scale.set(1,1,1);const fm=new T.Mesh(f,m.material);fm.castShadow=fm.receiveShadow=true;
  m.userData.lm2='near';fm.userData.lm2='far';lod.addLevel(m,0);lod.addLevel(fm,dist);lod.userData.lm2='lod';sc.add(lod);lod.updateMatrixWorld(true);return lod}
// moulding band around a closed plan (unit half-size polygon) of half-size hs from y0, height h, relief d:
// kind 'bead' = bead-and-reel; 'petal' = lotus petals (o.up 1 tips up / -1 tips down); 'tooth' = small cut teeth (Lanna)
export const CIRC=n=>[...Array(n)].map((_,i)=>[Math.cos(i/n*TAU),-Math.sin(i/n*TAU)]);
export function band(b,plan,hs,y0,h,d,pitch,col,o={}){const n=plan.length,L=[];let tot=0;for(let i=0;i<n;i++){const a=plan[i],c=plan[(i+1)%n],l=Math.hypot(c[0]-a[0],c[1]-a[1])*hs;L.push(l);tot+=l}
  const cnt=Math.max(6,Math.round(tot/pitch)),sp=o.sp||(o.kind=='petal'?4:2),N=cnt*sp,R=o.rows||(o.kind=='petal'?3:2),pp=tot/cnt,p=[],ix=[],up=o.up||1;
  for(let k=0;k<=N;k++){let s=(k%N)/N*tot,i=0;while(i<n-1&&s>L[i]){s-=L[i];i++}const a=plan[i],c=plan[(i+1)%n],t=Math.min(1,s/(L[i]||1)),x=(a[0]+(c[0]-a[0])*t)*hs,z=(a[1]+(c[1]-a[1])*t)*hs;
    let nx=c[1]-a[1],nz=-(c[0]-a[0]);if(nx*x+nz*z<0){nx=-nx;nz=-nz}const nl=Math.hypot(nx,nz)||1;nx/=nl;nz/=nl;
    const u=((k%N)/N*tot%pp)/pp;
    for(let r=0;r<=R;r++){const v=r/R,hk=1+(o.tp||0)*v;let f;
      if(o.kind=='petal'){const vv=up>0?v:1-v,w=.5*Math.pow(Math.max(0,1-vv),.55)+.02,du=Math.abs(u-.5);f=(du<w?Math.pow(Math.cos(du/w*PI/2),.5):0)*(.35+.65*Math.sin(PI*Math.min(1,vv*1.15+.05)))+.18*Math.sin(PI*v)}
      else if(o.kind=='tooth'){f=(u<.5?1:.15)*(r>0&&r<R?1:.2)}
      else{f=(u<.62?Math.sin(PI*u/.62):.42*Math.sin(PI*(u-.62)/.38))*Math.pow(Math.sin(PI*v),.7)}
      p.push(x*hk+nx*d*f,y0+v*h,z*hk+nz*d*f)}}
  for(let k=0;k<N;k++)for(let r=0;r<R;r++){const a=k*(R+1)+r,c=a+R+1;ix.push(a,c,a+1,a+1,c,c+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();
  // one face winding test: outward normals expected
  const q=g.attributes.normal,P0=g.attributes.position;if(q.getX(1)*P0.getX(1)+q.getZ(1)*P0.getZ(1)<0){for(let j=0;j<ix.length;j+=3){const t=ix[j+1];ix[j+1]=ix[j+2];ix[j+2]=t}g.setIndex(ix);g.computeVertexNormals()}
  b.add(g,col,{t:o.t??ST,x:o.x||0,y:o.y||0,z:o.z||0,m:o.m,c2:o.c2,keep:o.keep??-1})}
// crack plants: grass clumps and small ferns on upward ledges of masonry (between index i0 and now), placed by area; near level only
const PG=[0x3c4a22,0x55612c,0x6b6a3a,0x4a5230,0x7a7448],PGL=Y.grass;
export function tufts(b,i0,n,seed,o={}){const r=rng(seed),I=b.i,P=b.p,N=b.n,c=[],ar=[];let tot=0;const y0=o.y0??-1e9,ny0=o.ny??.72,lay=o.lay||MSET;
  for(let j=i0;j+2<I.length;j+=3){const A=I[j],Bv=I[j+1],C=I[j+2];if(!lay.has(b.t[A]))continue;const ax=P[A*3],ay=P[A*3+1],az=P[A*3+2],ux=P[Bv*3]-ax,uy=P[Bv*3+1]-ay,uz=P[Bv*3+2]-az,vx=P[C*3]-ax,vy=P[C*3+1]-ay,vz=P[C*3+2]-az;
    const cx=uy*vz-uz*vy,cy=uz*vx-ux*vz,cz=ux*vy-uy*vx,l=Math.hypot(cx,cy,cz);if(l<.02||ay<y0)continue;const fy=Math.abs(cy)/l;if(fy<ny0)continue;if(o.box&&!o.box(ax,ay,az))continue;tot+=l;c.push(j);ar.push(tot)}
  if(!c.length)return;const col=new T.Color(),ash=new T.Color(0x8a867c);
  for(let q=0;q<n;q++){const w=r()*tot;let lo=0,hi=ar.length-1;while(lo<hi){const m=(lo+hi)>>1;ar[m]<w?lo=m+1:hi=m}const j=c[lo];let s1=r(),s2=r();if(s1+s2>1){s1=1-s1;s2=1-s2}
    const A=I[j]*3,Bv=I[j+1]*3,C=I[j+2]*3,px=P[A]+(P[Bv]-P[A])*s1+(P[C]-P[A])*s2,py=P[A+1]+(P[Bv+1]-P[A+1])*s1+(P[C+1]-P[A+1])*s2,pz=P[A+2]+(P[Bv+2]-P[A+2])*s1+(P[C+2]-P[A+2])*s2;
    const k0=b.p.length/3,ii=b.i.length,sz=(o.s||.5)*(.5+r()*.9),fern=r()<(o.fern??.2),bl=fern?4:4+(r()*3|0),a0=r()*TAU;col.set(PG[r()*PG.length|0]).lerp(ash,(o.ash??.3)*r());
    for(let e=0;e<bl;e++){const a=a0+e/bl*TAU+r()*.5,lean=fern?.9+r()*.4:.25+r()*.5,hh=sz*(fern?.6:1)*(.6+r()*.6),wd=sz*(fern?.22:.07),dx=Math.cos(a),dz=Math.sin(a),tx=-dz*wd,tz=dx*wd,ex=dx*hh*lean,ez=dz*hh*lean;
      const v=b.p.length/3;b.p.push(px-tx,py,pz-tz,px+tx,py,pz+tz,px+ex,py+hh,pz+ez);if(fern)b.p.push(px+ex*.55-tx*1.4,py+hh*.75,pz+ez*.55-tz*1.4,px+ex*.55+tx*1.4,py+hh*.75,pz+ez*.55+tz*1.4);
      const cnt=fern?5:3;for(let z=0;z<cnt;z++){b.n.push(dx*.35,.9,dz*.35);const kk=z==2?1.25:.8;b.c.push(col.r*kk,col.g*kk,col.b*kk);b.u.push(z*.3,z==2?1:0);b.t.push(PGL);if(b.t0)b.t0.push(PGL)}
      b.i.push(v,v+1,v+2,v,v+2,v+1);if(fern)b.i.push(v,v+3,v+2,v,v+2,v+3,v+1,v+2,v+4,v+1,v+4,v+2)}
    part(b,ii)}}
// ===================================================================================
// 1. GIANT SWING (เสาชิงช้า), Bangkok
// Measurements (2515 restoration table, https://www.gotoknow.org/posts/323554):
//   total 21.15 m road→top; lotus stone base 0.75 m (raised to ~0.90 m in 2537); base→crossbeam 18.70 m;
//   crossbeam→top of kranjang 1.70 m; pole spacing 4.05 m at the top, 5.70 m at the foot.
//   Source logs 2548: 100–114 cm diameter (same page); Wikipedia https://en.wikipedia.org/wiki/Giant_Swing :
//   main pillars >3.5 m circumference (raw logs), 4 support posts (เสาตะเกียบ, Thairath
//   https://www.thairath.co.th/lifestyle/culture/2407661 : vermilion-red flanking posts, carved fretwork panels at the foot,
//   round raised base). Finished pole modelled at 1.0 m → 0.76 m diameter; support posts meet the pole at ~6.5 m (photo estimate).
//   Terracotta 8"×8" paving and four corner lamp posts (gotoknow).
// ===================================================================================
function swing(){const b=track(new B()),RED=0x8a3a2c,BARE=0x5a4434,GOLD=0xb88f48,STN=0xb8b09c,TILE=0x9a6048,r=rng(77);
let k;
  // terracotta paving disc and the lotus base (ฐานปัทม์)
  k=W0(b);b.add(new T.CylinderGeometry(8.4,8.5,.14,44,1),TILE,{t:TL,y:0});weather(b,k,{st:TILE,sl:TL,soot:.35,ash:.9,g0:-3,moss:.3});
  k=W0(b);b.lathe([[6.05,.04],[6.05,.17],[5.8,.23],[5.72,.33],[5.48,.42],[5.36,.5],[5.36,.62],[5.52,.7],[5.64,.78],[5.64,.88],[5.42,.92],[0,.92]],STN,{t:ST},52);weather(b,k,{st:STN,br:0x8a8478,loss:.15,soot:.55,ash:.9,g0:-1});
  // lotus petals on the stone base: down-turned (บัวคว่ำ) above the plinth, up-turned (บัวหงาย) under the top rim
  k=W0(b);band(b,CIRC(64),5.4,.5,.17,.07,.9,STN,{kind:'petal',up:1});
  weather(b,k,{st:STN,br:0x8a8478,loss:.15,soot:.6,ash:.9,g0:-1});
  // two lines of square stone curbs on the base (pole sockets)
  for(const e of[-1,1]){k=W0(b);b.box(2.1,.3,2.1,0x9a9484,{t:ST,x:e*2.85,y:1.05});b.box(1.5,.25,1.5,RED,{t:WD,x:e*2.85,y:1.3});weather(b,k,{st:0x9a9484,soot:.6,g0:.9})}
  const yb=19.45,yt=21.15,xb=2.85,xt=2.025,lean=Math.atan((xb-xt)/(yb-.92));
  const px=(e,y)=>e*(xb-(xb-xt)*(y-.92)/(yb-.92));
  for(const e of[-1,1]){
    // main pole (teak, vermilion paint peeling to grey wood)
    k=W0(b);rod(b,V(px(e,.92),.92,0),V(px(e,20.2),20.2,0),.5,.38,RED,{t:WD},14,14);weather(b,k,{st:RED,br:BARE,loss:.22,sl:WD,bl:WD,soot:.55,ash:.3,f:.55,g0:.9});
    k=W0(b);b.add(new T.CylinderGeometry(.6,.64,.7,14),RED,{t:WD,x:px(e,1.6),y:1.62,rz:e*lean});b.add(new T.CylinderGeometry(.66,.66,.12,14),GOLD,{t:MT,x:px(e,2.0),y:2.0,rz:e*lean});
    b.add(new T.CylinderGeometry(.44,.44,.14,14),GOLD,{t:MT,x:px(e,20.25),y:20.25,rz:e*lean});b.lathe([[.4,0],[.34,.25],[.2,.5],[.02,.75]],GOLD,{t:MT,x:px(e,20.3),y:20.3},10);
    band(b,CIRC(16),.62,1.86,.1,.05,.13,GOLD,{kind:'bead',t:MT,x:px(e,1.9)});
    weather(b,k,{st:RED,br:BARE,loss:.1,sl:WD,bl:WD,soot:.5,g0:.9});
    // support posts (เสาตะเกียบ) front and back, with fretwork panels at the foot
    for(const s of[-1,1]){k=W0(b);const foot=V(e*3.15,.92,s*2.45),top=V(px(e,6.5),6.5,s*.34);if(e>0&&s>0){const mid=foot.clone().lerp(top,.55);rod(b,foot,mid,.25,.22,RED,{t:WD},9,4);rod(b,V(e*3.9,1.1,s*4.6),V(e*4.4,.35,s*7.4),.22,.2,RED,{t:WD},9,3)}else rod(b,foot,top,.25,.2,RED,{t:WD},9,6);
      b.add(new T.CylinderGeometry(.34,.36,.3,10),0x9a9484,{t:ST,x:foot.x,y:1.05,z:foot.z});weather(b,k,{st:RED,br:BARE,loss:.25,sl:WD,bl:WD,soot:.5,f:.6,g0:.9});
      const sh=new T.Shape();sh.moveTo(0,0);sh.lineTo(2.0,0);sh.quadraticCurveTo(.9,.7,0,3.1);sh.closePath();for(const[hx,hy,hr]of[[.55,.55,.26],[.42,1.35,.2],[1.1,.4,.18]]){const h=new T.Path();h.absarc(hx,hy,hr,0,TAU,false);sh.holes.push(h)}
      k=W0(b);plate(b,sh,.08,GOLD,{t:WD,x:px(e,1),y:.95,z:s*.42,ry:-s*PI/2});weather(b,k,{st:GOLD,br:BARE,loss:.3,sl:WD,bl:WD,soot:.6})}}
  // crossbeam, top plate, kranjang crest, elephant-ear brackets
  k=W0(b);b.box(6.9,.56,.62,RED,{t:WD,y:yb});b.box(7.5,.2,.82,RED,{t:WD,y:yb+.38});b.box(7.62,.09,.88,GOLD,{t:MT,y:yb+.52});b.box(4.3,.3,.36,RED,{t:WD,y:yb-1.15});
  for(const e of[-1,1]){b.box(.3,.5,.9,GOLD,{t:MT,x:e*3.85,y:yb+.38});
    const br=new T.Shape();br.moveTo(0,0);br.lineTo(1.25,0);br.quadraticCurveTo(.5,-.25,0,-1.5);br.closePath();plate(b,br,.12,GOLD,{t:WD,x:e*(xt-.38),y:yb-.28,ry:e>0?PI:0});
    plate(b,br,.12,GOLD,{t:WD,x:e*(xt+.38),y:yb-.28,ry:e>0?0:PI})}
  weather(b,k,{st:RED,br:BARE,loss:.18,sl:WD,bl:WD,soot:.6,ash:.6,f:.7});
  k=W0(b);const leaf=(h,w)=>{const s=new T.Shape();s.moveTo(-w/2,0);s.quadraticCurveTo(-w*.62,h*.45,-w*.12,h*.72);s.quadraticCurveTo(-w*.02,h*.86,0,h);s.quadraticCurveTo(w*.02,h*.86,w*.12,h*.72);s.quadraticCurveTo(w*.62,h*.45,w/2,0);s.closePath();return s};
  const top=yb+.57,n=11;for(let i=0;i<n;i++){const t=(i-(n-1)/2)/((n-1)/2),h=(yt-top)*(1-.52*t*t)*(i==5?1:.86),w=.68-.12*Math.abs(t);if(i==2)continue;const sh=leaf(h,w);
    // pierced fretwork: a teardrop and two side eyes cut through each leaf (ลายฉลุ)
    {const d=new T.Path();d.moveTo(0,h*.2);d.quadraticCurveTo(w*.2,h*.36,0,h*.58);d.quadraticCurveTo(-w*.2,h*.36,0,h*.2);sh.holes.push(d);}
    plate(b,sh,.1,GOLD,{t:MT,x:t*3.3,y:top});b.box(w*.9,.07,.14,GOLD,{t:MT,x:t*3.3,y:top+.04})}
  // kranok flame tongues on the middle leaf and the beam ends
  for(const e of[-1,1])for(let j=0;j<2;j++){const f=new T.Shape();f.moveTo(0,0);f.quadraticCurveTo(e*.22,.18,e*.05,.42+j*.05);f.quadraticCurveTo(e*.3,.25,e*.34,0);f.closePath();plate(b,f,.06,GOLD,{t:MT,x:e*(.18+j*.24),y:top+.25+j*.32,z:.07})}
  weather(b,k,{st:GOLD,br:0x6a5a3a,loss:.25,sl:MT,bl:WD,soot:.7,ash:.5,f:.9});
  // corner lamp posts (one toppled)
  const lamps=[];for(let i=0;i<4;i++){const a=PI/4+i*PI/2,x=Math.cos(a)*7.7,z=Math.sin(a)*7.7;k=W0(b);b.box(.6,.4,.6,0x8e8879,{t:ST,x,y:.2,z});
    if(i==2){rod(b,V(x,.4,z),V(x+3.6,.25,z-.9),.12,.09,0x3a3a3a,{t:MT},8);b.box(.5,.6,.5,0x3a3a3a,{t:MT,x:x+3.9,y:.3,z:z-1,rz:1.3})}
    else{b.cyl(.12,.15,4.1,0x3a3a3a,{t:MT,x,y:2.45,z},8);b.box(.5,.65,.5,0x40464e,{t:MT,x,y:4.8,z});b.cone(.42,.4,0x40464e,{t:MT,x,y:5.3,z},4);lamps.push([x,4.8,z])}
    weather(b,k,{st:0x40464e,br:0x6a3a24,loss:.3,soot:.6,bl:MT,sl:MT,g0:0})}
  // ash, fallen fretwork and tile shards
  rubble(b,r,0,0,8,22,null,{r0:6.2,s:.45,c1:TILE,c2:0x8e8a80,t1:TL});
  // grass in the paving joints and on the base; ash-dusted
  tufts(b,0,7,6,{y0:.5,s:.32,ash:.5});
  return{...lodGeo(b.bake(.3,{gy:0}),2.2),lamps}
}

// ===================================================================================
// 2. WAT PHRA SI SANPHET (วัดพระศรีสรรเพชญ์), Ayutthaya
// Layout (https://ayutthaya-history.com/Temples_Ruins_PhraSisanphet_Architecture.html,
//   https://www.ancient-history-sites.com/?p=133400 , https://seaarts.sac.or.th/artwork/30?lang=en):
//   three Sri Lankan bell chedis in an east–west row on one raised terrace (ฐานไพที), separated by mondops; each chedi has
//   porticoes on four sides reached by steep stairs, with miniature chedis on the portico roofs; parts bottom→top: plain square
//   base, triple ring moulding (มาลัยเถา), lotus base, bell, harmika (บัลลังก์), column ring (เสาหาน), ringed spire (ปล้องไฉน),
//   top spire, dew-drop finial. Wihan Luang east of the chedis: 11 bays × 4.6 m ≈ 50 m long (only its west end fits the pad).
//   No published chedi height was found; ~30.7 m above the terrace (≈32 m above ground) and 13.6 m square bases are estimated
//   from photographs against the 4.6 m wihan bays and 1.6 m stair width. Whole compound ≈260 × 120 m (compressed here).
// ===================================================================================
const STU=0xb8ad98,BRK=0xb67450,LAT=0x9c6e52,LAT2=0x7e5640,COLM=0x9a9080;
function sanChedi(b,cx,cz,stairs,r,gy){const k0=W0(b),H=gy;
  // square base, triple rings, lotus, bell
  loft(b,SQ,[[6.8,0],[6.8,.85],[6.55,.95],[6.55,1.25],[6.32,1.36],[6.32,2.55],[6.08,2.66],[6.08,2.95],[5.84,3.06],[5.84,5.35],[6.02,5.45],[6.02,5.78],[5.55,5.98],[0,5.98]],STU,{x:cx,z:cz,y:H,j:.012});
  // bell section scaled from the photo proportions: radii ×BX, heights ×BY above the square base (5.98 m)
  const BX=1.1,BY=1.12,Q=(r,y)=>[r*BX,5.98+(y-5.98)*BY],R=[],ring=(rr,y)=>R.push(Q(rr-.12,y),Q(rr+.07,y+.16),Q(rr+.07,y+.42),Q(rr-.12,y+.6));ring(4.55,5.98);ring(4.25,6.58);ring(3.95,7.18);
  R.push(...[[3.72,7.78],[3.92,8.02],[4.06,8.28],[4.12,8.5],[4.22,8.56],[4.42,8.9],[4.44,9.4],[4.36,10.2],[4.27,11],[4.17,11.8],[4.05,12.6],[3.88,13.4],[3.6,14.1],[3.16,14.7],[2.62,15.12],[2.2,15.45]].map(p=>Q(...p)),[0,Q(0,15.45)[1]]);
  b.lathe(R,STU,{t:ST,x:cx,y:H,z:cz},34);
  const dy=(15.45-5.98)*(BY-1),Hs=H+dy;
  // harmika, column ring, ringed spire, top spire, finial
  loft(b,SQ,[[2.62,15.2],[2.62,15.6],[2.3,15.72],[2.3,16.7],[2.55,16.8],[2.55,17.1],[2.0,17.25],[0,17.25]],STU,{x:cx,z:cz,y:Hs});
  b.cyl(1.25,1.25,1.25,0x5a554c,{t:ST,x:cx,y:Hs+17.85,z:cz},12);for(let i=0;i<16;i++){const a=i/16*TAU;b.cyl(.12,.13,1.2,STU,{t:ST,x:cx+Math.cos(a)*1.52,y:Hs+17.85,z:cz+Math.sin(a)*1.52},5)}
  // ปล้องไฉนทรงกรวย 21 ปล้องเหมือนองค์จริง โคนกว้าง สอบขึ้นตรง
  const S=[[1.82,18.45],[1.86,18.7]];let y=18.7;for(let i=0;i<21;i++){const t=i/21,rr=1.72-(1.72-.36)*t,h=.475-.10*t;S.push([rr*.90,y],[rr*1.05,y+h*.30],[rr*1.05,y+h*.66],[rr*.88,y+h]);y+=h}
  S.push([.34,y],[.30,y+.8],[.2,y+1.7],[.11,y+2.3],[.06,y+2.6],[.12,y+2.65],[.16,y+2.8],[.11,y+2.95],[0,y+3.02]);b.lathe(S,STU,{t:ST,x:cx,y:Hs,z:cz},16);
  // lotus petals (บัวหงาย) at the foot of the bell, following its flare; bead-and-reel on the base cornice; down-turned petals on the plinth
  band(b,CIRC(40),4.1,H+7.98,.86,.2,.95,STU,{kind:'petal',up:1,tp:.11,x:cx,z:cz});
  band(b,SQ,6.04,H+5.46,.3,.07,.42,STU,{kind:'bead',x:cx,z:cz});band(b,SQ,6.57,H+.96,.28,.12,1.05,STU,{kind:'petal',up:-1,x:cx,z:cz});
  weather(b,k0,{st:STU,br:BRK,loss:.24,soot:1.05,ash:.5,f:.38,g0:H,jit:.035,foot:1.2});
  // porticoes on four sides (มุขทิศ) with mini-chedi crowns, stairs where asked
  for(let s=0;s<4;s++){const a=s*PI/2,m=new T.Matrix4().makeTranslation(cx,H,cz).multiply(new T.Matrix4().makeRotationY(a)),k=W0(b),o={t:ST,m};
    b.box(4.7,.42,3.6,STU,{...o,y:5.8,z:5.9});for(const e of[-1,1]){b.box(.62,3.7,3.2,STU,{...o,x:e*1.86,y:7.82,z:5.95});b.box(.75,.35,.7,STU,{...o,x:e*1.86,y:9.7,z:7.45})}
    b.box(3.2,3.3,.25,0x24211d,{...o,y:7.7,z:4.65});b.box(4.5,.72,.66,STU,{...o,y:9.4,z:7.25});b.box(4.9,.24,4.2,STU,{...o,y:9.9,z:5.8});
    for(const e of[-1,1])b.box(2.85,.26,4.1,0x6a5e50,{t:TL,m,x:e*1.05,y:10.85,z:5.8,rz:-e*.72});plate(b,tri(4.3,1.5),.3,STU,{...o,y:10.02,z:7.62});plate(b,tri(2.6,.9),.2,STU,{...o,y:10.02,z:7.8});
    b.lathe([[.62,0],[.62,.3],[.5,.42],[.56,.62],[.6,.8],[.55,1.15],[.36,1.55],[.22,1.72],[.3,1.75],[.3,2],[.16,2.1],[.14,2.5],[.07,3],[0,3.3]],STU,{...o,y:11.45,z:5.8},10);
    if(stairs[s]){const n=12;for(let i=0;i<n;i++){const top=5.98-i*.5;b.box(2.6,top,.54,i%2?STU:0x9a9484,{...o,y:top/2,z:7.85+i*.53})}
      for(const e of[-1,1]){const p0=V(e*1.5,6.5,7.6),p1=V(e*1.5,.75,14.05);const d=p1.clone().sub(p0);b.box(.42,.95,d.length(),STU,{...o,x:e*1.5,y:(p0.y+p1.y)/2,z:(p0.z+p1.z)/2,rx:Math.atan2(-d.y,d.z)});b.box(.6,1.3,.6,STU,{...o,x:e*1.5,y:.65,z:14.1})}}
    weather(b,k,{st:STU,br:BRK,loss:.42,soot:.8,ash:.75,f:.5,g0:H})}}
function sanphet(){const b=track(new B()),r=rng(11),gy=1.2,xs=[-28,-6,16];let k;
  // terrace (ฐานไพที) with a 0.6 m ledge, brick showing through
  k=W0(b);b.box(74.4,.6,32.4,STU,{t:ST,x:-6,y:.3});b.box(72.4,.62,30.4,STU,{t:ST,x:-6,y:.9});b.box(72.8,.1,30.8,0xa8a296,{t:ST,x:-6,y:1.22});
  weather(b,k,{st:STU,br:BRK,loss:.45,soot:.6,ash:.8,f:.25,g0:0});
  // the three chedis: N/S stairs on all, E stair on the east one, W stair on the west one (mondops between)
  // stairs flags per side s: 0=+z (south) 1=+x (east) 2=-z (north) 3=-x (west)
  sanChedi(b,xs[0],0,[1,0,1,1],r,gy);sanChedi(b,xs[1],0,[1,0,1,0],r,gy);sanChedi(b,xs[2],0,[1,1,1,0],r,gy);
  // mondops between the chedis: ruined brick cubes, walls broken at uneven heights
  for(const mx of[-17,5]){k=W0(b);loft(b,SQ,[[4.3,0],[4.3,.5],[4.05,.62],[4.05,4.2],[4.3,4.35],[4.3,4.7],[3.9,4.8],[0,4.8]],STU,{x:mx,y:gy,j:.02});
    for(const e of[-1,1]){ruinWall(b,mx-4,e*3.6,mx+4,e*3.6,gy+4.8,u=>3.4+2.6*Math.sin(u*5+mx),.85,BRK,{seed:mx+e,win:[[3.1,4.9,0,2.7]]});ruinWall(b,mx+e*3.6,-3.2,mx+e*3.6,3.2,gy+4.8,u=>2.6+2.2*Math.cos(u*4+mx+e),.85,BRK,{seed:mx*2+e})}
    weather(b,k,{st:STU,br:BRK,loss:.55,soot:.7,ash:.8,f:.45,g0:gy})}
  // gallery (พระระเบียง) remains north and south: broken brick walls and pillar stubs
  for(const z of[-18.5,18.5]){k=W0(b);b.box(72,.5,3.2,0x9a9484,{t:ST,x:-6,y:.25,z});{const zz=z+Math.sign(z)*1.1,wn=[];for(let i=0;i<14;i++)wn.push([3+i*5,3.4+i*5,1.3,3.1]);ruinWall(b,-42,zz,30,zz,.5,u=>1.5+2.6*Math.max(0,noise(u*9+z,2)+.25),.8,BRK,{seed:z,win:wn,rag:1.3});for(let i=0;i<15;i++){const x=-40+i*4.8,ph=1.2+Math.abs(noise(i*.7+3,z))*4.2;pier(b,x,.5,z-Math.sign(z)*.9,.36,ph,STU,{seed:i+z,seg:8})}}
    weather(b,k,{st:STU,br:BRK,loss:.6,soot:.6,ash:.5,f:.4,g0:0,foot:1.4});
    for(const x of[-40,28]){k=W0(b);loft(b,SQ,[[1.6,0],[1.6,1.6],[1.35,1.7],[0,1.7]],STU,{x,z});b.lathe([[1.15,1.7],[1.2,2],[1.05,2.15],[1.12,2.5],[1.15,2.8],[1.05,3.4],[.75,4],[.45,4.3],[.5,4.35],[.5,4.75],[.28,4.85],[.22,5.4],[.1,6.4],[0,6.6]],STU,{t:ST,x,z},14);weather(b,k,{st:STU,br:BRK,loss:.5,soot:.8,f:.6})}}
  // west end of the Wihan Luang: raised base, slit-window side walls, gable wall, octagonal brick piers
  k=W0(b);b.box(17,1.1,21,STU,{t:ST,x:39.5,y:.55});
  for(const z of[-9.6,9.6])ruinWall(b,31.4,z,47.6,z,1.1,u=>6.6-4.6*u+1.4*Math.sin(u*11+z),.95,BRK,{seed:z*.7,win:[[2.6,3.1,1.6,4.2],[5.4,5.9,1.6,4.2],[8.2,8.7,1.6,3.8]],rag:1.6});
  // ผนังหุ้มกลอง: สูง ปลายแตก มีประตูกลาง
  ruinWall(b,31.6,-9.7,31.6,9.7,1.1,u=>4.4+6.6*Math.pow(Math.sin(Math.PI*Math.min(1,Math.max(0,u))),.8)-(u>.42&&u<.6?3.2:0),1.05,BRK,{seed:5,win:[[8.3,11.1,0,5.2],[3.4,3.9,2,5],[15.5,16,2,5]],rag:1.5});
  for(const e of[-1,1])for(const yy of[3.2,6])b.box(1.2,.28,6.4,BRK,{t:BR,x:31.6,y:1.1+yy,z:e*6});
  // เสาร่วมในสองแถว สูงชะลูด ฉาบปูนหลุดเห็นอิฐ
  for(const z of[-6.6,-3.4,3.4,6.6])for(let i=0;i<4;i++){const x=34.6+i*3.9,h=(Math.abs(z)<4?8.6:6.6)-Math.abs(noise(i*1.3+2,z))*4.4;pier(b,x,1.1,z,Math.abs(z)<4?.62:.52,h,STU,{seed:i*3+z,seg:10})}
  weather(b,k,{st:STU,br:BRK,loss:.5,soot:.75,ash:.5,f:.35,g0:1.1,foot:2.6});
  // ใบเสมาหินรอบวิหาร
  k=W0(b);for(const[x,z,ry]of[[33,12.6,0],[38,12.8,.2],[43,12.6,-.1],[33,-12.6,.1],[38,-12.8,-.2],[43,-12.5,.1]]){const S=new T.Shape();S.moveTo(-.42,0);S.lineTo(-.5,.75);S.quadraticCurveTo(-.55,1.25,0,1.62);S.quadraticCurveTo(.55,1.25,.5,.75);S.lineTo(.42,0);S.closePath();const g=new T.ExtrudeGeometry(S,{depth:.2,bevelEnabled:true,bevelSize:.04,bevelThickness:.04,bevelSegments:1,curveSegments:5});g.translate(0,0,-.1);b.add(g,0xa8a294,{t:Y.concrete??ST,x,y:GY(x,z)-.12,z,ry:ry+(x%5?0:.1),rz:(x%3-1)*.05})}
  rubble(b,r,40,0,9,40,null,{s:.8});rubble(b,r,-6,0,34,60,null,{r0:9,s:.6,y:0});
  // spire rings fallen from the west chedi, lying on the terrace (ปล้องไฉน fragments)
  k=W0(b);for(const[x,z,ry,rr,l]of[[-38.5,-9,.4,.95,1.9],[-36.8,-11.6,1.9,.8,1.4],[-33.6,9.8,2.6,.62,1.2]]){const P=[];for(let i=0;i<=Math.round(l/.5);i++){const y=i*.5;P.push([rr*.97,y],[rr*1.06,y+.15],[rr*1.06,y+.32],[rr*.95,y+.5])}P.push([0,P[P.length-1][1]]);P.unshift([0,0]);b.lathe(P.filter(q=>q[1]<=l+.01),STU,{t:ST,x,y:gy+rr*.92,z,rz:PI/2,ry,keep:1},14)}
  weather(b,k,{st:STU,br:BRK,loss:.5,soot:.7,ash:.8,f:.6,g0:gy});
  tufts(b,0,50,12,{y0:.4,s:.45});
  return lodGeo(b.bake(.5,{gy:0}),2.6)}

// ===================================================================================
// 3. WAT MAHATHAT (วัดมหาธาตุ), Sukhothai
// https://en.wikipedia.org/wiki/Sukhothai_Historical_Park : lotus-bud principal stupa (c.1345) ringed by eight smaller stupas
//   (four corner ones Mon-Haripunchai-Lanna style, four between them Khmer-influenced prasat), ~200 subordinate stupas,
//   two ~9 m standing images in tall brick mondops N and S (images NOT modelled), base frieze of 168 walking disciples
//   (modelled as empty stucco bays), wihan with laterite pillars east of the stupa.
// https://www.muangboranmuseum.com/en/?p=1800 : square base about 20 m a side, laterite pedestals/plinths, brick tower.
// No published total height found; ~26 m above its terrace (≈27.6 m above ground) estimated from photos vs the 20 m base.
// ===================================================================================
function mahathat(){const b=track(new B()),r=rng(31),cx=-14,tr=1.6;let k;
  // laterite terrace carrying the stupa group (two 0.8 m steps)
  k=W0(b);loft(b,SQ,[[15.6,0],[15.6,.8],[15,.8],[15,1.6],[0,1.6]],LAT,{x:cx,t:SA,j:.006});weather(b,k,{st:LAT,br:LAT2,loss:.4,sl:SA,bl:SA,soot:.4,ash:.8,f:.5});
  // principal lotus-bud chedi
  k=W0(b);loft(b,SQ,[[10.2,0],[10.2,.45],[9.95,.55],[9.95,1.2],[9.7,1.2],[9.7,2.6],[10.1,2.65],[10.1,3],[8,3]],LAT,{x:cx,y:tr,t:SA});
  for(let s=0;s<4;s++){const m=new T.Matrix4().makeTranslation(cx,tr,0).multiply(new T.Matrix4().makeRotationY(s*PI/2));for(let i=-7;i<=7;i++){if(s==1&&Math.abs(i)<2)continue;b.box(.28,1.4,.16,0xa49e90,{t:PL,m,x:i*1.25,y:1.9,z:9.75});b.box(.9,.5,.08,0x2e2a25,{t:ST,m,x:i*1.25+.62,y:2.25,z:9.72})}}
  weather(b,k,{st:LAT,br:LAT2,loss:.35,sl:SA,bl:SA,soot:.5,ash:.8,f:.6,g0:tr});
  // ทรงพุ่มข้าวบิณฑ์จริง: ฐานซ้อนกว้าง เรือนธาตุสอบเป็นชั้น คอผอม ดอกบัวตูมเพรียว ยอดแหลม
  k=W0(b);loft(b,RD,[[8,3],[8,3.5],[7.8,3.6],[7.8,4.2],[8,4.3],[8,4.45],[6.7,4.45],[6.7,4.6],[6.55,4.7],[6.55,5.5],[6.7,5.65],[5.7,5.65],[5.7,5.8],[5.55,5.9],[5.55,6.5],[5.7,6.6],[3.75,6.6],[3.75,7],[3.45,7.1],[3.45,8.6],[3.45,10.6],[3.8,10.8],[3.8,11.3],[3.15,11.45],[3.15,11.9],[2.85,12],[2.85,13.5],[3.15,13.65],[3.15,14.05],[2.5,14.2],[2.5,14.55],[2.25,14.65],[2.25,15.9],[2.5,16.05],[2.5,16.4],[1.85,16.55],[1.85,17.5],[2.05,17.65],[2.05,17.95],[1.45,18.1],[1.3,18.5],[1.3,19],[1.55,19.15],[1.72,19.7],[1.78,20.5],[1.68,21.4],[1.42,22.3],[1.1,23.1],[.78,23.8],[.56,24.2],[0,24.2]],0xa09684,{x:cx,y:tr,j:.012});
  const S=[[.6,24.2]];let y=24.2;for(let i=0;i<10;i++){const t=i/10,rr=.56-.38*t,h=.36-.07*t;S.push([rr*.92,y],[rr*1.1,y+h*.3],[rr*1.1,y+h*.6],[rr*.9,y+h]);y+=h}S.push([.17,y],[.13,y+.7],[.06,y+1.3],[0,y+1.5]);b.lathe(S,0xa09684,{t:ST,x:cx,y:tr,z:0},12);
  // empty niches on the body (images not modelled) and the east stair to the upper base
  for(let s=0;s<4;s++){const m=new T.Matrix4().makeTranslation(cx,tr,0).multiply(new T.Matrix4().makeRotationY(s*PI/2));b.box(1.8,2.7,.5,0x24201b,{t:ST,m,y:8.6,z:3.26});for(const e of[-1,1])b.box(.4,3.1,.75,0xa09684,{t:ST,m,x:e*1.12,y:8.7,z:3.42});b.box(2.9,.3,.85,0xa09684,{t:ST,m,y:10.3,z:3.45});plate(b,tri(2.8,1.7),.5,0xa09684,{t:ST,m,y:10.4,z:3.5});plate(b,tri(1.9,1.15),.4,0xa09684,{t:ST,m,y:13.6,z:2.95});plate(b,tri(1.5,.95),.35,0xa09684,{t:ST,m,y:16,z:2.35})}
  for(let i=0;i<6;i++){const top=3-i*.5;b.box(.55,top,3.2,LAT,{t:SA,x:cx+10.4+i*.55,y:tr+top/2})}
  // lotus bud: down-turned petal skirt under the bud neck, up-turned petals cupping the bud (บัวคว่ำ–บัวหงาย), beads between
  band(b,RD,3.82,tr+10.84,.44,.13,.5,0x8e877a,{kind:'petal',up:-1,x:cx});band(b,RD,1.56,tr+18.95,.42,.12,.36,0x8e877a,{kind:'petal',up:1,x:cx});band(b,RD,2.06,tr+17.62,.32,.09,.34,0x8e877a,{kind:'petal',up:-1,x:cx});
  band(b,RD,3.17,tr+13.68,.34,.06,.3,0x8e877a,{kind:'bead',x:cx});band(b,RD,2.52,tr+16.08,.3,.05,.28,0x8e877a,{kind:'bead',x:cx});
  weather(b,k,{st:0xa89c88,br:BRK,loss:.34,soot:1.0,ash:.5,f:.42,g0:tr+3,jit:.02,foot:4});
  k=W0(b);band(b,SQ,10.12,tr+2.66,.3,.08,.45,LAT,{kind:'bead',x:cx,t:SA});weather(b,k,{st:LAT,br:LAT2,loss:.35,sl:SA,bl:SA,soot:.5,ash:.8,f:.6,g0:tr});
  // eight satellites: corners Lanna-style stepped towers, cardinals Khmer-type prasat (east one stands aside for the stair)
  const lanna=(x,z,cut)=>{const kk=W0(b);const P=[[1.75,0],[1.75,.6],[1.55,.7],[1.55,1.3],[1.34,1.4],[1.34,1.9],[1.18,2],[1.06,2],[1.06,4.4],[1.32,4.5],[1.32,4.8],[1.06,4.9],[1.06,5.4],[1.16,5.5],[.86,5.6],[.86,6],[.96,6.1],[.68,6.2],[.68,6.6],[.76,6.7],[.5,6.8],[.42,7.3],[.3,7.6],[.18,8.3],[.06,9],[0,9.1]];loft(b,RD,cut?P.filter(p=>p[1]<=cut).concat([[0,cut]]):P,0xa09a8a,{x,y:tr,z,j:.03});
    for(let s=0;s<4;s++){const m=new T.Matrix4().makeTranslation(x,tr,z).multiply(new T.Matrix4().makeRotationY(s*PI/2));b.box(.8,1.5,.2,0x24201b,{t:ST,m,y:3.1,z:1.02})}weather(b,kk,{st:0xa09a8a,br:BRK,loss:.36,soot:.9,ash:.8,f:.8,g0:tr})};
  const khmer=(x,z,cut)=>{const kk=W0(b),P=[[2,0],[2,.5],[1.8,.6],[1.8,1.1],[1.6,1.2],[1.4,1.2],[1.4,4],[1.62,4.15],[1.62,4.5]];let yy=4.5,rr=1.45;for(let i=0;i<5;i++){const h=1.05-i*.1;P.push([rr,yy],[rr*1.1,yy+h*.35],[rr*.98,yy+h*.8],[rr*.86,yy+h]);yy+=h;rr*=.8}P.push([rr*.7,yy],[.2,yy+.9],[0,yy+1.1]);
    loft(b,RD,cut?P.filter(p=>p[1]<=cut).concat([[0,cut]]):P,0xa09a8a,{x,y:tr,z,j:.03});for(let s=0;s<4;s++){const m=new T.Matrix4().makeTranslation(x,tr,z).multiply(new T.Matrix4().makeRotationY(s*PI/2));b.box(.9,1.9,.3,0x24201b,{t:ST,m,y:2.4,z:1.35});plate(b,tri(1.6,.9),.35,0xa09a8a,{t:ST,m,y:3.4,z:1.45})}
    weather(b,kk,{st:0xa09a8a,br:BRK,loss:.45,soot:.9,ash:.8,f:.8,g0:tr})};
  for(const[x,z,c]of[[-12.2,-12.2,0],[12.2,-12.2,6],[-12.2,12.2,4.2],[12.2,12.2,0]])lanna(cx+x,z,c);
  for(const[x,z,c]of[[-12.8,0,0],[0,-12.8,7],[0,12.8,0]])khmer(cx+x,z,c);
  // tall brick mondops north and south (for the standing images, left empty), roofs fallen
  for(const e of[-1,1]){k=W0(b);const m=new T.Matrix4().makeTranslation(cx,0,e*19.5).multiply(new T.Matrix4().makeRotationY(e>0?0:PI));b.box(6.4,1,5.4,LAT,{t:SA,m,y:.5});
    for(const sx of[-1,1])b.box(1.1,10.5-(sx*e>0?2.2:0),4.4,BRK,{t:BR,m,x:sx*2.45,y:1+(10.5-(sx*e>0?2.2:0))/2,z:-.2});b.box(3.8,11.2,1.1,BRK,{t:BR,m,y:1+5.6,z:2.05});b.box(3.0,1.6,1.1,BRK,{t:BR,m,y:9,z:-1.9});for(const sx of[-1,1]){for(const zz of[-2.2,1.9])b.box(.3,9.6,.4,0xa09a8a,{t:ST,m,x:sx*3.05,y:5.6-(sx*e>0?1:0),z:zz});b.box(.6,.35,4.8,0xa09a8a,{t:ST,m,x:sx*2.55,y:7.4,z:-.2})}b.box(4.4,.4,.6,0xa09a8a,{t:ST,m,y:10.2,z:-1.9});b.box(2.6,.6,2,LAT,{t:SA,m,y:1.3,z:.6});
    weather(b,k,{st:0xa09a8a,br:BRK,loss:.65,soot:.7,ash:.7,f:.5,g0:1})}
  // wihan luang east: laterite platform, low walls, pedestal, 4×8 laterite drum pillars (many broken)
  k=W0(b);b.box(38,.45,22,LAT,{t:SA,x:22,y:.225});b.box(37,.45,21,LAT,{t:SA,x:22,y:.675});for(let i=0;i<4;i++)b.box(.6,.9-i*.22,6,LAT,{t:SA,x:41.3+i*.6,y:(.9-i*.22)/2});
  for(const z of[-10.2,10.2])for(let i=0;i<16;i++){const h=.3+Math.max(0,noise(i*.6,z*.1))*1.3;b.box(2.1,h,.6,LAT,{t:SA,x:4.6+i*2.3,y:.9+h/2,z})}
  loft(b,SQ,[[4.8,0],[4.8,.4],[4.5,.5],[4.5,1.5],[4.8,1.6],[4.8,2],[4.2,2.1],[0,2.1]],LAT,{x:8.6,y:.9,t:SA,j:.02});
  weather(b,k,{st:LAT,br:LAT2,loss:.35,sl:SA,bl:SA,soot:.45,ash:.6,f:.55,g0:0});
  // เสาวิหาร: กลม สูงชะลูด เรียงถี่ ปูนดำคร่ำเห็นศิลาแลงข้างใน
  k=W0(b);for(const z of[-7.6,-2.8,2.8,7.6])for(let i=0;i<8;i++){const x=14.2+i*3.6,q=noise(i*.77+z,z*.3),h=(r()<.16?1+r()*1.6:(Math.abs(z)<4?6.4:5.2)-Math.abs(q)*2.2);pier(b,x+(r()-.5)*.08,.9,z+(r()-.5)*.08,Math.abs(z)<4?.46:.41,h,COLM,{seed:i*2+z,seg:10});if(h<2.7)for(let d=0;d<2;d++)b.cyl(.44,.44,.9,COLM,{t:ST,x:x+1.2+d*1.0,y:1.32,z:z+.6,rz:PI/2,ry:r()*6},9)}
  weather(b,k,{st:COLM,br:BRK,loss:.30,soot:1.15,ash:.4,f:.7,g0:.9,foot:1.8});
  // ฐานวิหารรายก่ออิฐบนสนาม
  k=W0(b);for(const[x,z,w,d]of[[10,-23.5,15,8.5],[14,24,17,9]]){const y=Math.min(GY(x-w/2,z),GY(x+w/2,z),0);ruinWall(b,x-w/2,z-d/2,x+w/2,z-d/2,y-.3,1.0-y,.5,BRK,{seed:x,rag:.12});ruinWall(b,x-w/2,z+d/2,x+w/2,z+d/2,y-.3,1.0-y,.5,BRK,{seed:x+2,rag:.12});for(const e of[-1,1])ruinWall(b,x+e*w/2,z-d/2,x+e*w/2,z+d/2,y-.3,1.0-y,.5,BRK,{seed:x+e,rag:.12});b.box(w,1.1-y,d,BRK,{t:BR,x,y:.10+y/2,z});for(let i=0;i<5;i++)for(const e of[-1,1])pier(b,x-w/2+1.4+i*(w-2.8)/4,.65,z+e*d*.3,.42,.5+r()*r()*3.4,BRK,{t:BR,seed:i+e+x,seg:8})}
  weather(b,k,{st:STU,br:BRK,loss:.7,soot:.5,ash:.6,f:.5,g0:0});
  // subordinate stupa stumps and rubble
  for(let i=0;i<9;i++){const a=PI*.55+i*.12*TAU/1.3,q=27+r()*5,x=cx+Math.cos(a)*q,z=Math.sin(a)*q*.9,s=.7+r()*.6,gz=GY(x,z);k=W0(b);loft(b,SQ,[[1.6*s,0],[1.6*s,.6*s],[1.35*s,.7*s],[1.35*s,1.3*s],[1.1*s,1.4*s],[0,1.4*s]].map((p,i)=>i?[p[0],p[1]+gz]:[p[0],gz-.8]),LAT,{x,z,t:SA,j:.03});if(r()<.6)b.lathe([[.95*s,1.4*s],[1*s,1.8*s],[.9*s,2.4*s],[.6*s,(2.8+r()*.8)*s],[0,(2.9+r()*.8)*s]],BRK,{t:BR,x,y:gz,z},10);weather(b,k,{st:0xa09a8a,br:BRK,loss:.6,sl:SA,soot:.7,f:.9})}
  rubble(b,r,cx,0,26,50,null,{r0:15,s:.6,c1:LAT2,c2:0xa09a8a,t1:SA});rubble(b,r,24,0,16,30,null,{s:.5,c1:LAT,c2:LAT2,t1:SA,t2:SA,y:.9});
  tufts(b,0,150,32,{y0:.3,s:.45});
  return lodGeo(b.bake(.5,{gy:0}),2.6)}

// ===================================================================================
export async function build(c){const{put,plats,cols,lampAt,F,scene,ex,q:QQ=1}=c,spots=[],meshes=[];
  const place=(G,cx,cz,ry,far=130)=>{const y=terrainH(cx,cz),m=put(G.g,cx,y-.02,cz,ry,1,RUIN);m.userData.lmA=1;toLOD(m,G.f,far);meshes.push(m);const cs=Math.cos(ry),sn=Math.sin(ry);
    const W=(x,z)=>[cx+x*cs+z*sn,cz-x*sn+z*cs];return{y,W,col:(x,z,r,top)=>{const[a,b]=W(x,z);cols.push([a,b,r,y+top])},plat:(x,z,r,top)=>{const[a,b]=W(x,z);plats.push({x:a,z:b,r,top:y+top})},lamp:(x,yy,z,k=0xff9a4a)=>{const[a,b]=W(x,z);lampAt(a,y+yy,b,k)}}};
  // 1. Giant Swing: crossbeam parallel to the village→north path (direction (1,1) in x/z)
  await tick();{const[cx,cz]=F.lmSwing,G=swing(),lamps=G.lamps,L=place(G,cx,cz,-PI/4,110);
    L.plat(0,0,5.45,.92);for(const e of[-1,1]){L.col(e*2.85,0,.6,22);L.col(e*3.15,2.45,.3,4);L.col(e*3.15,-2.45,.3,4)}for(let i=0;i<4;i++){const a=PI/4+i*PI/2;L.col(Math.cos(a)*7.7,Math.sin(a)*7.7,.4,5)}
    lamps.slice(0,2).forEach(p=>L.lamp(p[0],p[1],p[2],0xffa24a));L.lamp(0,1.6,0,0xff8a3a);
    spots.push({n:'เสาชิงช้า',en:'Giant Swing (Sao Chingcha)',x:cx,z:cz,fact:'เสาชิงช้าสูง 21.15 เมตร สร้างครั้งแรกปี พ.ศ. 2327 สมัยรัชกาลที่ 1 ใช้ในพิธีตรียัมปวาย'})}
  // 2. Wat Phra Si Sanphet: east = +x
  await tick();{const[cx,cz]=F.lmSanphet,h0=terrainH(cx,cz);GY=(x,z)=>terrainH(cx+x,cz+z)-h0;const L=place(sanphet(),cx,cz,0),gy=1.2,xs=[-28,-6,16];
    // terrace: 0.6 m ledge + 1.2 m top (auto-step), as overlapping circles
    for(let i=0;i<9;i++)for(const z of[-7,7]){const x=-35+i*7.3;L.plat(x,z*1.05,8.2,.6);L.plat(x,z*1.05,7.4,gy)}
    const floorP=(cxx,a)=>L.plat(cxx+Math.sin(a)*6.1,Math.cos(a)*6.1,1.5,gy+5.98);
    const stair=(cxx,a)=>{for(let i=0;i<12;i++){const d=7.85+i*.53,top=5.98-i*.5;L.plat(cxx+Math.sin(a)*d,Math.cos(a)*d,.95,gy+top)}};
    xs.forEach((x,j)=>{L.col(x,0,4.75,40);for(const ex of[-1,1])for(const ez of[-1,1])L.col(x+ex*5.1,ez*5.1,2.1,gy+5.9);L.plat(x,0,5.55,gy+5.98);
for(let q=0;q<4;q++)floorP(x,q*PI/2);      stair(x,0);stair(x,PI);if(j==2)stair(x,PI/2);if(j==0)stair(x,-PI/2)});
    for(const mx of[-17,5])L.col(mx,0,4.5,gy+9);
    for(const z of[-19.6,19.6])for(let x=-41;x<=31;x+=1.8)L.col(x,z,.75,3.5);for(const x of[-40,28])for(const z of[-18.5,18.5])L.col(x,z,1.7,8);
    for(const z of[-9.6,9.6])for(let x=32;x<=47;x+=1.6)L.col(x,z,.8,8);L.col(31.6,-6.1,.8,10);L.col(31.6,6.1,.8,10);for(let z=-9;z<=9;z+=1.6)L.col(31.6,z,.6,4);
    for(let i=0;i<3;i++)L.plat(33+i*5.4,0,6.6,1.1);for(let i=0;i<3;i++)for(const z of[-5.5,5.5])L.plat(33.5+i*5,z,4.4,1.1);
    for(const z of[-6.6,-3.4,3.4,6.6])for(let i=0;i<4;i++)L.col(34.6+i*3.9,z,.65,8);
    // สวนรอบวัด: ต้นใหญ่ พุ่มไม้ ทางอิฐ
    {const f=floor(cx-6,cz+25.5,84,3.4,0,floorMat('pave'));scene.add(f);const f2=floor(cx-6,cz-25.5,84,3.4,0,floorMat('pave'));scene.add(f2);const sh=[],r=rng(5);for(const[a,q,s]of[[2.2,56,1.4],[2.9,56,1.2],[3.5,58,1.5],[4.1,56,1.25],[4.75,55,1.4],[5.4,58,1.2],[.7,60,1.3]]){const x=cx+Math.cos(a)*q,z=cz+Math.sin(a)*q*.86;ex.push([x,terrainH(x,z),z,0,s,a*7])}
      for(let i=0;i<34;i++){const e=r()<.5?-1:1,x=cx-46+r()*84,z=cz+e*(28.5+r()*4);sh.push([x,terrainH(x,z)-.1,z,.7+r()*.8,.6+r()*.7,.7+r()*.8,r()*6,.8+r()*.4])}shrubs(scene,QQ,2,sh)}
    L.lamp(30,1.8,-4);L.lamp(-6,gy+1.2,-14.5);L.lamp(-6,gy+1.2,14.5);L.lamp(16,gy+7.2,7);
    spots.push({n:'วัดพระศรีสรรเพชญ์',en:'Wat Phra Si Sanphet',x:cx,z:cz,fact:'เจดีย์ทรงลังกา 3 องค์เรียงตะวันออก–ตะวันตก สร้าง พ.ศ. 2035 และ 2072 บรรจุพระบรมอัฐิกษัตริย์อยุธยา สูงราว 30 เมตร'})}
  // 3. Wat Mahathat Sukhothai: east = +x
  await tick();{const[cx,cz]=F.lmMahathat,h0=terrainH(cx,cz);GY=(x,z)=>terrainH(cx+x,cz+z)-h0;const L=place(mahathat(),cx,cz,0),x0=-14,tr=1.6;
    L.plat(x0,0,15.5,.8);L.plat(x0,0,14.9,tr);for(const ex of[-1,1])for(const ez of[-1,1]){L.plat(x0+ex*11.5,ez*11.5,4.9,.8);L.plat(x0+ex*11.2,ez*11.2,4.4,tr)}
    L.col(x0,0,9.3,tr+2.95);for(const ex of[-1,1])for(const ez of[-1,1])L.col(x0+ex*8.6,ez*8.6,2.2,tr+2.95);
    for(let i=0;i<6;i++)L.plat(x0+10.4+i*.55,0,.75,tr+3-i*.5);
    L.plat(x0,0,9.9,tr+3);L.plat(x0,0,7.9,tr+4.45);L.plat(x0,0,6.6,tr+5.65);L.plat(x0,0,5.6,tr+6.6);L.col(x0,0,3.85,40);
    for(const[x,z]of[[-12.2,-12.2],[12.2,-12.2],[-12.2,12.2],[12.2,12.2]])L.col(x0+x,z,1.75,tr+8);for(const[x,z]of[[-12.8,0],[0,-12.8],[0,12.8]])L.col(x0+x,z,2,tr+9);
    for(const e of[-1,1]){L.col(x0-2.45,e*19.5,.9,12);L.col(x0+2.45,e*19.5,.9,12);L.col(x0,e*21.6,1.6,12);L.col(x0-1.3,e*21.6,.9,12);L.col(x0+1.3,e*21.6,.9,12)}
    for(let i=0;i<8;i++)for(const z of[-5.2,5.2])L.plat(6.5+i*4.6,z,5.9,.9);
    for(const z of[-7.6,-2.8,2.8,7.6])for(let i=0;i<8;i++)L.col(14.2+i*3.6,z,.55,8);L.col(8.6,0,4.6,3);
    for(const[x,z,w,d]of[[10,-23.5,15,8.5],[14,24,17,9]])for(let i=0;i<4;i++)for(const e of[-1,1])L.plat(x-w/2+w*(i+.5)/4,z+e*d*.22,w/8+.6,.66);
    // สวนสุโขทัย: ทางอิฐขนาบรั้วต้นเข็มออกดอก สนามตัดเรียบ จามจุรีใหญ่รอบลาน
    {const f=floor(cx+53,cz,22,4,0,floorMat('pave'));scene.add(f);const hd=[];for(const e of[-1,1]){hedge(hd,cx+45.5,cz+e*3.0,cx+63.5,cz+e*3.0,1.0,1.0,5,3+e);hedge(hd,cx+44.5,cz+e*5,cx+44.5,cz+e*22,1.0,.85,0,8+e);hedge(hd,cx+2,cz+e*30.5,cx+38,cz+e*30.5,1.0,.85,6,12+e)}shrubs(scene,QQ,1,hd);
      for(const[a,q,s,t]of[[.62,49,1.9,0],[-.62,50,1.75,0],[1.25,47,1.6,0],[-1.2,48,1.85,0],[1.9,46,1.7,0],[-1.85,47,1.5,0],[2.6,47,1.8,0],[-2.5,46,1.6,0],[3.14,49,1.7,0],[.95,58,1.3,1],[-.95,57,1.2,1]]){const x=cx+Math.cos(a)*q,z=cz+Math.sin(a)*q;ex.push([x,terrainH(x,z),z,t,s,a*5])}}
    L.lamp(x0+12,tr+.8,-3);L.lamp(x0,1,-17);L.lamp(20,1.6,0,0xffa050);
    spots.push({n:'วัดมหาธาตุ สุโขทัย',en:'Wat Mahathat (Sukhothai)',x:cx,z:cz,fact:'เจดีย์ประธานทรงดอกบัวตูม ฐานกว้างราว 20 เมตร ล้อมด้วยเจดีย์บริวาร 8 องค์ สร้างราว พ.ศ. 1888'})}
  return{spots,meshes}}
