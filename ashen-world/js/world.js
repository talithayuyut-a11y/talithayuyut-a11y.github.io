// โลก: ความสูง สี พื้นดิน หญ้า ต้นไม้ น้ำ ท้องฟ้า
import * as T from './three.module.min.js';
import {std,XL} from './pbr.js';
import {treeSet,treeMat} from './nature.js';
import {LITE,once} from './lite.js';
export const N=1025, CELL=3, HALF=(N-1)*CELL/2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, ss=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
export {clamp,lerp,ss};
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

// ---------- noise ----------
const P=new Uint8Array(512);{const r=rng(77),a=[...Array(256).keys()];for(let i=255;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}for(let i=0;i<512;i++)P[i]=a[i&255]}
const GX=[1,-1,1,-1,1.4,-1.4,0,0],GY=[1,1,-1,-1,0,0,1.4,-1.4];
export function noise(x,y){const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,X=xi&255,Y=yi&255,
  u=fx*fx*fx*(fx*(fx*6-15)+10),v=fy*fy*fy*(fy*(fy*6-15)+10);
  const a=P[P[X]+Y]&7,b=P[P[X+1]+Y]&7,c=P[P[X]+Y+1]&7,d=P[P[X+1]+Y+1]&7;
  const A=GX[a]*fx+GY[a]*fy,B=GX[b]*(fx-1)+GY[b]*fy,C=GX[c]*fx+GY[c]*(fy-1),D=GX[d]*(fx-1)+GY[d]*(fy-1);
  return lerp(lerp(A,B,u),lerp(C,D,u),v)}
function fbm(x,y,o){let s=0,a=.5;for(let i=0;i<o;i++){s+=a*noise(x,y);x=x*2.03+17.1;y=y*2.03-9.3;a*=.5}return s}

// ---------- layout ----------
export const REG={village:[0,540,520],jungle:[-760,120,480],bad:[760,-120,470],peak:[-60,-700,560]};
export const LAKE=[0,-40];
export const KARST=[[760,800,120,9,1],[620,690,34,74],[905,700,38,92],[700,960,36,82],[930,900,30,64],[560,860,28,58],[830,620,26,70],[1040,800,34,88],[1010,1000,28,60],[840,1050,30,72],[600,1010,26,50],[480,740,24,48],[1120,650,28,66],[1130,930,26,56],[720,560,24,52],[500,960,22,44],[980,560,22,58],[-1130,560,30,66],[-1040,680,26,50],[-1200,430,24,48],[1250,300,28,62],[1290,420,24,50],[-420,1130,26,52],[420,1160,28,60]];
// จุดปรับพื้นให้เรียบ [x,z,r,สูง,ช่วงไล่]
export const FLAT={village:[0,470,46,13,70],s1:[185,665,13,66,95],s2:[760,800,20,14,40],s3:[-800,250,18,16,40],s4:[930,-250,17,128,60],s4b:[430,-70,14,12,40],summit:[-60,-700,9,338,60],isle:[0,-40,24,4,16],camp:[-70,-395,18,40,50],sala:[-560,60,14,14,30],mesa:[560,-120,14,24,30],
 yao:[122,484,40,13,34],court:[-215,700,54,16,46],prang:[-262,440,36,22,34],moss:[-930,-40,32,26,40],snow:[-270,-650,32,118,54],lava:[800,40,34,30,44],cita:[20,-1070,58,9,46],br1:[142,222,9,10,26],br2:[213,139,9,10,26],lmSwing:[110,575,16,22,30],lmSanphet:[-50,790,48,22,40],lmLuang:[180,-520,48,78,50],lmPhimai:[680,-360,52,16,40],lmMahathat:[-700,-200,42,14,34]};
// [x,z,ครึ่งกว้าง,ครึ่งลึก] ทางเดินของโบราณสถาน
const LAWN=[[-637,-200,22,7],[-50,790,50,34],[-700,-200,40,36],[665,-420,16,16]];
// แม่น้ำจากทะเลสาบออกทะเล
const RIV=[[60,70],[105,120],[177,181],[255,280],[345,325],[500,330]];const rivD=(x,z)=>{let m=1e9;for(let i=1;i<RIV.length;i++)m=Math.min(m,segD(x,z,RIV[i-1],RIV[i]));return m};
export const PATHS=[[[0,470],[-30,340],[-60,215],[-190,120],[-330,70],[-560,60],[-690,170],[-800,250]],[[0,340],[120,250],[240,110],[330,0],[430,-70],[560,-120],[690,-190]],[[-190,120],[-225,-60],[-190,-240],[-70,-395],[-40,-520]],[[0,470],[80,560],[185,665]],[[0,470],[122,484]],[[-70,560],[-150,640],[-215,700]],[[0,470],[-130,430],[-262,440]],[[-60,-1000],[20,-1070]],[[690,-190],[760,-60],[800,40]],[[-800,250],[-900,90],[-930,-40]]];
// ลานไหม้ถ่านแดง [x,z,รัศมี,แรง]
export const BURN=[[800,40,78,1],[20,-1070,112,1],[-215,700,88,.8],[-262,440,66,.55],[560,-20,42,.9],[690,-120,46,1],[704,88,40,1],[594,-55,30,.8],[264,-1060,48,.9],[-70,-970,40,.8],[-160,625,30,.8],[-110,360,24,.75],[-320,560,28,.7],[110,300,24,.7],[286,210,26,.8],[240,-22,30,.8],[-242,-220,28,.8],[-352,430,30,.8],[-480,-30,30,.6],[-650,80,24,.6],[430,-190,34,.9],[374,-726,30,.8],[-286,352,26,.8],[160,-330,30,.7],[-120,-250,26,.7]];
export const burnV=(X,Z,x,z,R,p)=>{const t=Math.hypot(X-x,Z-z)/R+noise(X/17+x,Z/17)*.42+noise(X/6,Z/6+z)*.16;return clamp((1.15-t)/.65,0,1)*p};
function segD(x,z,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz),0,1);return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)}
export function pathD(x,z){let m=1e9;for(const p of PATHS)for(let i=1;i<p.length;i++)m=Math.min(m,segD(x,z,p[i-1],p[i]));return m}
export function biome(x,z){const w=[0,0,0,0];let s=1e-6,i=0;for(const k in REG){const r=REG[k],d=((x-r[0])**2+(z-r[1])**2)/(r[2]*r[2]*.42);w[i]=Math.exp(-d);s+=w[i++]}for(i=0;i<4;i++)w[i]/=s;return w}

function height(x,z){
  const wx=x+fbm(x/210,z/210,2)*70,wz=z+fbm(x/210+40,z/210-13,2)*70;
  let L=1-Math.hypot(wx,wz+40)/440;
  for(const k in REG){const r=REG[k];L=Math.max(L,1-Math.hypot(wx-r[0],wz-r[1])/r[2])}
  L+=fbm(x/240+9,z/240+3,3)*.26;
  const coast=ss(0,.17,L);let h=-24;
  if(coast>0){
    const w=biome(wx,wz),n=fbm(x/170,z/170,4);let r=0;
    if(w[0]>.01){let v=9+Math.max(0,n+.18)*78*ss(.05,.5,L);const st=4,q=Math.floor(v/st),f=v/st-q;v=(q+ss(.72,1,f))*st;r+=w[0]*v}
    if(w[1]>.01)r+=w[1]*(8+Math.max(0,n+.25)*46);
    if(w[2]>.01){const v=fbm(x/150+5,z/150+8,4)*1.5+.42;r+=w[2]*(9+ss(.36,.44,v)*32+ss(.52,.58,v)*30+ss(.68,.74,v)*34+n*9)}
    if(w[3]>.01){const d=Math.hypot(wx+60,wz+700),rg=1-Math.abs(fbm(x/150+3,z/150,4))*2.4;r+=w[3]*(10+n*12+345*Math.pow(Math.max(0,1-d/500),1.55)*(.72+.34*rg))}
    h=lerp(-24,3.2+r*ss(.06,.4,L),coast)}
  h+=fbm(x/26,z/26,2)*1.5;
  const ld=Math.hypot(x-LAKE[0],z-LAKE[1])+fbm(x/60,z/60,2)*34;h=lerp(-15,h,ss(150,225,ld));
  // บึงบัว
  const pd=Math.hypot(x+720,z-140)+fbm(x/40,z/40,2)*26;h=lerp(-2.6,h,ss(44,82,pd));
  for(const k of KARST){const dx=x-k[0],dz=z-k[1];if(Math.abs(dx)>k[2]*2||Math.abs(dz)>k[2]*2)continue;
    const d=(Math.hypot(dx,dz)+fbm(x/16,z/16,3)*k[2]*.42)/k[2];
    if(k[4])h=Math.max(h,lerp(k[3]+fbm(x/40,z/40,2)*8,-10,ss(.6,1.15,d)));
    else h=Math.max(h,lerp(k[3]*(.94+fbm(x/14,z/14,2)*.3),-14,ss(.62,1.12,d)))}
  if(x>20&&x<540&&z>40&&z<400){const d=rivD(x,z)+fbm(x/30,z/30,2)*9;h=Math.min(h,lerp(-7,h+3,ss(13,48,d)))}
  for(const k in FLAT){const f=FLAT[k],d=Math.hypot(x-f[0],z-f[1]);if(d<f[2]+f[4])h=lerp(f[3],h,ss(f[2],f[2]+f[4],d))}
  return h}

export const H=new Float32Array(N*N), MW=new Uint8Array(N*N*4), COL=new Uint8Array(N*N*4), NRM=new Int8Array(N*N*4);
// ร่องน้ำและสันเขาจากการจำลองน้ำกัดเซาะ (tex/dh.webp ส่วนต่างความสูง ±14 ม.)  tex/te.webp = แนวผิวละเอียด 1.5 ม. กับร่องน้ำ
const pic=f=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>{console.error(f);r(null)};i.src='tex/'+f+'.webp'});
const dhP=pic('dh');export const TE=new T.Texture();TE.flipY=false;TE.colorSpace=T.NoColorSpace;TE.magFilter=T.LinearFilter;TE.minFilter=T.LinearMipmapLinearFilter;TE.anisotropy=4;const teP=pic(LITE?'tes':'te').then(i=>{if(i){once(TE).image=i;TE.needsUpdate=true}});
async function erode(){const i=await dhP;await teP;if(!i)return;const c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);const d=x.getImageData(0,0,N,N).data,o=new Float32Array(N*N);for(let k=0;k<N*N;k++){const v=d[k*4]-128;o[k]=Math.abs(v)<1.5?0:v*14/127}
  for(let j=1;j<N-1;j++)for(let q=1;q<N-1;q++){const k=j*N+q,a=o[k];if(!a)continue;H[k]+=a*.4+(o[k-1]+o[k+1]+o[k-N]+o[k+N])*.1+(o[k-N-1]+o[k-N+1]+o[k+N-1]+o[k+N+1])*.05}}
// แป้นดินเรียบใต้หีบ กองไฟ เสา ป้าย [x,z,รัศมี]: ปรับพื้นให้พอดีฐาน ของจึงไม่ยื่นลอยจากไหล่เขา
// ปรางค์ใหญ่ที่อยู่ขอบลาน: ตัดไหล่เขาออก ไม่ให้เนินทับตัวอาคาร [.., สูง, ช่วงไล่]
export const PADS=[[262,512,25,null,16],[-235,650,10,16,16],[-193,647,9,16,16],[-173,656,7,16,16],[-263,658,8,16,16],[-22,-1106,9,9,18],[62,-1106,9,9,18],[-28,-1036,10,9,20],[68,-1036,10,9,20],[20,-1128,15,9,18]];
function pads(){for(const[x,z,r,h_,fo]of PADS){const h=h_??terrainH(x,z);if(h<.4)continue;const R=r+(fo||7),i0=(x+HALF)/CELL,j0=(z+HALF)/CELL,n=Math.ceil(R/CELL);for(let j=Math.max(0,Math.floor(j0)-n);j<=Math.min(N-1,j0+n+1);j++)for(let i=Math.max(0,Math.floor(i0)-n);i<=Math.min(N-1,i0+n+1);i++){const d=Math.hypot(i-i0,j-j0)*CELL;if(d<R)H[j*N+i]=lerp(h,H[j*N+i],ss(r+2.2,R,d))}}
  // สะพานเหล็ก: ดินสองฝั่งต้องอยู่ใต้พื้นสะพาน
  const a=Math.atan2(71,-83),s=Math.sin(a),c=Math.cos(a);for(let j=490;j<660;j++)for(let i=480;i<680;i++){const x=i*CELL-HALF-177.5,z=j*CELL-HALF-180.5,t=x*s+z*c,u=Math.abs(x*c-z*s);if(Math.abs(t)<50&&u<14){const k=j*N+i;H[k]=Math.min(H[k],lerp(9.95,H[k]+.01,ss(6.5,14,u)))}}}
// ปาดดินใต้แนวทางเดิน (ท่าเรือ) ให้ต่ำกว่าพื้นไม้เสมอ
export function carve(x,z,dx,dz,t0,t1,top,w,fo){const R=Math.max(Math.abs(t0),t1)+fo+w,i0=(x+HALF)/CELL,j0=(z+HALF)/CELL,n=Math.ceil(R/CELL);for(let j=Math.max(0,Math.floor(j0)-n);j<=Math.min(N-1,j0+n+1);j++)for(let i=Math.max(0,Math.floor(i0)-n);i<=Math.min(N-1,i0+n+1);i++){const X=i*CELL-HALF-x,Z=j*CELL-HALF-z,t=X*dx+Z*dz,u=Math.abs(X*dz-Z*dx),d=Math.max(u,t<t0?t0-t+w:0,t>t1?t-t1+w:0);if(d<w+fo){const k=j*N+i;H[k]=Math.min(H[k],lerp(top,H[k]+.01,ss(w,w+fo,d)))}}}
// จุดต่ำสุดของพื้นรอบฐานรัศมี r (วางของบนลาดให้ฐานถึงดินทุกด้าน)
export function lowH(x,z,r){let m=terrainH(x,z);for(let k=0;k<12;k++){const a=k*.5236;for(const q of[.55,1])m=Math.min(m,terrainH(x+Math.cos(a)*r*q,z+Math.sin(a)*r*q))}return m}
// คั่นงานหนักให้เบราว์เซอร์วาดภาพได้ทุก ๆ ไม่กี่มิลลิวินาที
const mc=new MessageChannel(),mq=[];mc.port1.onmessage=()=>mq.shift()();let yT=0;
export const tick=(ms=7)=>performance.now()-yT<ms?null:new Promise(r=>{mq.push(()=>{yT=performance.now();r()});mc.port2.postMessage(0)});
export async function buildData(prog){
  for(let j=0;j<N;j++){for(let i=0;i<N;i++)H[j*N+i]=height(i*CELL-HALF,j*CELL-HALF);if(j%16==0)prog(j/N*.6);await tick()}
  await erode();pads();
  const at=(i,j)=>H[clamp(j,0,N-1)*N+clamp(i,0,N-1)];
  const mix=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
  const GR=[[112,122,58],[74,96,46],[170,122,84],[104,114,70]],RK=[[116,108,84],[112,110,98],[160,92,62],[124,120,114]];
  for(let j=0;j<N;j++){const z=j*CELL-HALF;for(let i=0;i<N;i++){const x=i*CELL-HALF,k=j*N+i,h=H[k];
    const gx=(at(i+1,j)-at(i-1,j))/(2*CELL),gz=(at(i,j+1)-at(i,j-1))/(2*CELL),l=1/Math.hypot(gx,1,gz);
    NRM[k*4]=-gx*l*127;NRM[k*4+1]=l*127;NRM[k*4+2]=-gz*l*127;
    let c,den=0,mw=[0,0,1,0];
    if(h<-6)c=[120,116,96];else{
      const w=biome(x,z);let g=[0,0,0],r=[0,0,0];for(let b=0;b<4;b++)for(let q=0;q<3;q++){g[q]+=w[b]*GR[b][q];r[q]+=w[b]*RK[b][q]}
      const nn=noise(x/38,z/38),ny=l+noise(x/9,z/9)*.07;
      g=mix(g,[150,142,76],clamp(nn*.8,0,.45)*(w[0]+w[1]*.4));g=mix(g,[70,94,46],clamp(-nn,0,.5)*.7);
      // ขั้นนา: ระดับสลับสี
      if(w[0]>.5&&h>8){const q=Math.floor(h/4+.1)%3;g=mix(g,[[132,142,56],[92,118,48],[168,148,80]][q],.72)}
      den=(1-w[2]*.75)*ss(.74,.86,ny)*ss(1.6,3,h);
      const kd=(x>430&&z>480)||(x<-980&&z>380)?1:0;if(kd){r=[150,144,130];g=mix(g,[84,106,52],.6)}
      c=mix(r,g,ss(.66,.82,ny));
      if(w[2]>.35){const s=Math.sin(h*.42+noise(x/30,z/30)*2)*.5+.5;c=mix(c,mix([168,92,60],[204,146,102],s),.62*w[2]*(1-ss(.8,.95,ny)*.5))}
      const sand=1-ss(1.2,3.4,h+noise(x/14,z/14)*1.5);c=mix(c,[206,188,150],sand);
      const sn=ss(135,190,h+noise(x/30,z/30)*44)*ss(.30,.52,ny+noise(x/13,z/13)*.12)*ss(.3,.6,w[3]);c=mix(c,[226,232,242],sn);den*=1-sn;
      const pd=pathD(x+noise(x/22,z/22)*9,z+noise(x/22+9,z/22)*9),pp=(1-ss(2,5,pd))*ss(.6,.8,l)*ss(1,2,h);c=mix(c,[146,120,86],pp*.9);den*=1-pp;{const gw=ss(.62,.8,ny)*(1-w[2]*.8),dw=Math.max(pp,(1-gw)*.8,w[2]*.85);mw=[gw*(1-sand)*(1-sn)*(1-pp),dw*(1-sand)*(1-sn),sand,sn]}
      let ao=0;for(const o of[2,5])ao+=((at(i+o,j)+at(i-o,j)+at(i,j+o)+at(i,j-o))/4-h)/o;ao=clamp(1-ao*.12,.62+sn*.2,1.16);c=[c[0]*ao,c[1]*ao,c[2]*ao]}
    for(const f of[FLAT.village,FLAT.s1,FLAT.s3])if(Math.hypot(x-f[0],z-f[1])<f[2]*.45)den*=.25;
    // สนามตัดเรียบรอบโบราณสถาน และทางเดินอิฐที่หญ้าไม่ขึ้นทับ
    for(const n of['lmSanphet','lmMahathat','lmSwing']){const f=FLAT[n],d=Math.hypot(x-f[0],z-f[1])/(f[2]*1.18);if(d<1){const q=ss(1,.8,d)*(1-(mw?mw[2]:0)),v=noise(x/9,z/9)*.5+.5,u=noise(x/2.7+3,z/2.7)*.5+.5,L=n=='lmMahathat'?[96,112,48]:[126,124,60];c=c.map((a,i)=>lerp(a,L[i]*(.80+.30*v+.14*u)+(i<2?18:6)*v*v,q*.85))}}
    if(Math.hypot(x-262,z-512)<24)den=0;
    for(const q of LAWN)if(Math.abs(x-q[0])<q[2]&&Math.abs(z-q[1])<q[3])den=0;
    for(const n of['yao','court','prang','moss','snow','lava','cita','lmSwing','lmSanphet','lmLuang','lmPhimai','lmMahathat'])if(Math.hypot(x-FLAT[n][0],z-FLAT[n][1])<FLAT[n][2]*.95)den=0;
    {const l=c[0]*.3+c[1]*.59+c[2]*.11,s=mw[3]>.4?1.12:mw[2]>.5?.70:.60,k_=noise(x/46+7,z/46)*.5+.5,L=(l*s+(mw[2]>.5?0:16))*(.86+.3*k_);c=[lerp(L*1.06,c[0]*s,.20),lerp(L*.97,c[1]*s,.10),lerp(L*.95,c[2]*s,.12)];den*=.46}
    COL[k*4]=clamp(c[0],0,255);COL[k*4+1]=clamp(c[1],0,255);COL[k*4+2]=clamp(c[2],0,255);COL[k*4+3]=den*255;for(let q=0;q<4;q++)MW[k*4+q]=clamp(mw[q],0,1)*255}
    if(j%16==0)prog(.6+j/N*.3);await tick()}
  for(const[x,z,R,p]of BURN){const i0=(x+HALF)/CELL,j0=(z+HALF)/CELL,n=Math.ceil(R*1.5/CELL);for(let j=Math.max(0,Math.floor(j0-n));j<=Math.min(N-1,j0+n);j++)for(let i=Math.max(0,Math.floor(i0-n));i<=Math.min(N-1,i0+n);i++){const k=(j*N+i)*4+3;COL[k]*=1-ss(.12,.55,burnV(i*CELL-HALF,j*CELL-HALF,x,z,R,p))}}}
export function terrainH(x,z){const fx=clamp((x+HALF)/CELL,0,N-1.001),fz=clamp((z+HALF)/CELL,0,N-1.001),i=fx|0,j=fz|0,u=fx-i,v=fz-j,k=j*N+i;
  const a=H[k],b=H[k+1],c=H[k+N],d=H[k+N+1];return u+v<1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v)}
export function grad(x,z){const e=1.6;return[(terrainH(x+e,z)-terrainH(x-e,z))/(2*e),(terrainH(x,z+e)-terrainH(x,z-e))/(2*e)]}

// ---------- shared shader state ----------
export const G={uSunL:{value:new T.Color()},uTime:{value:0},uWind:{value:.35},uSunDir:{value:new T.Vector3(.5,.5,.5)},uSunGlow:{value:new T.Color()},uZen:{value:new T.Vector3()},uHor:{value:new T.Vector3()},uNight:{value:0},uPl:{value:new T.Vector3()},uPv:{value:new T.Vector3(0,0,9)},uNoise:{value:null},uFog:{value:1/1500},uXv:{value:new T.Vector4(0,-999,0,1)},uXk:{value:new T.Color(0,0,0)},uTe:{value:TE},uCv:{value:null},uBn:{value:null},uCk:{value:null},uLi:{value:null},uGd:{value:new T.Vector2(0,1)}};
// แสงจากสกิลและกองไฟ (ดวงที่แรงที่สุด) ส่องพื้น หญ้า และสิ่งของ ในพิกัดกล้อง
// สีฝุ่นตามพื้นที่เหยียบ
export function groundAt(x,z){const i=clamp(Math.round((x+HALF)/CELL),0,N-1),j=clamp(Math.round((z+HALF)/CELL),0,N-1),k=(j*N+i)*4,g=MW[k]/255,d=MW[k+1]/255,s=MW[k+2]/255,w=MW[k+3]/255,t=[.52,.45,.35],o=[];for(let q=0;q<3;q++){let c=COL[k+q]/255*(.55-.25*g)+t[q]*(.45+.25*g);c=c*(1-s*.5)+[.80,.70,.52][q]*s*.5;c=c*(1-w)+[.90,.93,.97][q]*w;o.push(Math.min(.95,c*1.18))}const h=m=>'#'+o.map(v=>Math.round(v*m*255).toString(16).padStart(2,'0')).join('');return{a:h(1),b:h(.6),g,d,s,w,rgb:o}}
T.ShaderChunk.fog_pars_vertex='#ifdef USE_FOG\nvarying float vFogDepth;varying vec3 vFogDir;\n#endif';
T.ShaderChunk.fog_vertex='#ifdef USE_FOG\nvFogDepth=-mvPosition.z;vFogDir=transpose(mat3(viewMatrix))*mvPosition.xyz;\n#endif';
T.ShaderChunk.fog_pars_fragment='#ifdef USE_FOG\nuniform vec3 fogColor;uniform float fogDensity;varying float vFogDepth;varying vec3 vFogDir;uniform vec3 uSunDir,uSunGlow;vec3 ashHz(vec3 h,float s,float y){float L=dot(h,vec3(.3,.59,.11));return mix(h,mix(h,vec3(L),.25)*1.1,exp(-y*22.)*.42)*(1.+.07*s*s);}\n#endif';
T.ShaderChunk.fog_fragment='#ifdef USE_FOG\n{vec3 fd_=normalize(vFogDir);float yv_=vFogDir.y/(1.+vFogDepth*.014),s_=dot(fd_,uSunDir),sp_=max(s_,0.);vec3 fc_=ashHz(fogColor,s_,max(fd_.y,0.))+uSunGlow*(pow(sp_,6.)*.30+sp_*sp_*.1);fc_=mix(fc_,vec3(dot(fc_,vec3(.3,.59,.11)))*vec3(1.30,1.08,.98),smoothstep(6.,-1.,yv_)*.60);float hz_=(1.-exp(-max(vFogDepth-5.,0.)*.024))*exp(-max(yv_+1.5,0.)*.13)*exp(-max(-yv_-9.,0.)*.035)*.66;float hy_=vFogDir.y*.0045,hf_=abs(hy_)<.002?1.:clamp((1.-exp(-hy_))/hy_,.3,1.7);float ed_=vFogDepth*fogDensity;vec3 f_=1.-exp(-(pow(ed_,1.45)+ed_*.35)*hf_*vec3(.84,1.,1.2))*(1.-hz_);vec3 c_=gl_FragColor.rgb;c_=mix(c_,vec3(dot(c_,vec3(.3,.59,.11))),f_.g*.3);gl_FragColor.rgb=mix(c_,fc_,f_);}\n#endif';
export function patch(m,fn,key){m.onBeforeCompile=s=>{Object.assign(s.uniforms,G);fn&&fn(s)};m.customProgramCacheKey=()=>key||'std';return m}
export const THRU=(s,k)=>{s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uSunL;').replace('#include <emissivemap_fragment>',`{vec3 L_=(viewMatrix*vec4(uSunDir,0.)).xyz,V_=normalize(vViewPosition);float b_=pow(max(dot(-V_,L_),0.),3.)*.8+.12;totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.25,1.2,.5)*uSunL*b_*lmF_().x*${k};}`)};

export function noiseTex(){const S=256,d=new Uint8Array(S*S*4);
  const pn=(x,y,p)=>{const X=x*p/S,Y=y*p/S,xi=X|0,yi=Y|0,fx=X-xi,fy=Y-yi,h=(a,b)=>P[P[(a%p)&255]+((b%p)&255)]/255,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);return lerp(lerp(h(xi,yi),h(xi+1,yi),u),lerp(h(xi,yi+1),h(xi+1,yi+1),u),v)};
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const k=(y*S+x)*4,a=pn(x,y,8)*.5+pn(x,y,16)*.26+pn(x,y,32)*.14+pn(x,y,64)*.1,b=pn(x,y,32)*.5+pn(x,y,64)*.3+pn(x,y,128)*.2;d[k]=a*255;d[k+1]=b*255;d[k+2]=pn(x,y,16)*255;d[k+3]=255}
  const t=new T.DataTexture(d,S,S);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}

// ---------- terrain ----------
// เว้า/นูนของพื้น (เก็บในอัลฟาสี): แอ่งชื้นมืด สันแห้งสว่าง
const CI=(i)=>i<0?0:i>N-1?N-1:i,CAV=(i,j)=>{const h=H[j*N+i],a=(H[j*N+CI(i-2)]+H[j*N+CI(i+2)]+H[CI(j-2)*N+i]+H[CI(j+2)*N+i])*.25-h,b=(H[j*N+CI(i-6)]+H[j*N+CI(i+6)]+H[CI(j-6)*N+i]+H[CI(j+6)*N+i])*.25-h;return clamp(128+a*40+b*14,0,255)|0};
export class Terrain{
  constructor(scene,q=2){const FD=q>1?330:190,FA=q>1?50:42;this.C=64;this.n=(N-1)/64;this.idx={};this.list=[];
    this.mat=std({vertexColors:true},'ter2',s=>{
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aT;varying vec4 vT;varying vec3 vWP,vWN;').replace('#include <color_vertex>','vColor=vec4(pow(color.rgb,vec3(2.2)),color.a);vT=aT;').replace('#include <begin_vertex>','vec3 transformed=position;vWP=position;vWN=normal;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vT;varying vec3 vWP,vWN;uniform sampler2D uNoise,uWf,uTe,uCv,uLi,uBn,uCk;uniform float uTime,uWind,uRain,uNight,uCalm;vec3 bem_=vec3(0.);').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=bem_;').replace('#include <color_fragment>',`
        vec4 te_=texture2D(uTe,vWP.xz*.00032552083+.50024414);vec3 N0;N0.xz=te_.rg*2.-1.004;N0.y=sqrt(max(1.-dot(N0.xz,N0.xz),.02));N0=normalize(mix(normalize(vWN),N0,.92));float gu_=te_.b-.31,Dv=length(vViewPosition),fN=smoothstep(34.,9.,Dv),fF=smoothstep(45.,190.,Dv);vec3 dn=vec3(0.),al=vec3(0.);float st=1.-N0.y,tot=0.,ro_=0.,hh=0.;vec2 P=vWP.xz,dX=dFdx(P),dY=dFdy(P);float yX=dFdx(vWP.y),yY=dFdy(vWP.y);
        float m1=texture2D(uNoise,P*.013).r,m2=texture2D(uNoise,P*.11).g,m3=texture2D(uNoise,P*.0037).r,mh=texture2D(uNoise,P*.41+.17).g;
        vec4 w=vT;vec4 cv4_=texture2D(uCv,P*.00032520325+.5);float can_=smoothstep(.06,.62,cv4_.r+(m2-.5)*.42)*(1.-w.z)*(1.-w.w);w.xy*=vec2(.7+m2*.6,.5+m1);{float so_=smoothstep(.56,.70,mh*.42+texture2D(uNoise,P*.047+.23).r*.62)*w.x*smoothstep(90.,30.,Dv);w.y+=so_*.95+can_*.8;w.x*=1.-so_*.45-can_*.5;}float rk=smoothstep(.155,.245,st+(m2-.5)*.20+(mh-.5)*.17*smoothstep(.04,.12,st)+((m1-.5)*.34-clamp(gu_,-.3,.3)*.30)*smoothstep(.05,.14,st));w.xyz*=1.-rk;w.w*=1.-rk*.75;
        #define LY(I,W,C,K,CT) if(W>.02){vec3 u_=vec3(P*C,float(I));vec4 a=textureGrad(uA,u_,dX*C,dY*C);vec4 a2=a;if(fz_>.01){vec2 p2=mat2(.8,-.6,.6,.8)*P*C*.37;a2=textureGrad(uA,vec3(p2,float(I)),mat2(.8,-.6,.6,.8)*dX*C*.37,mat2(.8,-.6,.6,.8)*dY*C*.37);}vec4 b=textureGrad(uB,u_,dX*C,dY*C);float q=W*(.12+mix(a.a,a2.a,fz_));q=q*q*q;tot+=q;hh+=q*a.a;al+=q*mix(vec3(1.),mix(tint_(a,I),tint_(a2,I),fz_),CT);dn+=q*vec3(b.x*2.-1.,0.,b.y*2.-1.)*K;ro_+=q*b.z;}
        float fz_=.5*smoothstep(22.,60.,Dv);
        if(Dv<${FD}.){
        LY(0,w.x,.42,.38,.74*(1.-smoothstep(.05,.24,st)*.45)) LY(1,w.y,.30,.72,.88) LY(3,w.z,.22,.6,.92) LY(4,w.w,.16,.38,.8)
        }else{vec4 q=w*w*w*.32;float q_=q.x+q.y+q.z+q.w;tot+=q_;al+=vec3(q_);hh+=q_*.55;ro_+=q_*.9;}
        if(rk>.02){vec3 tw=abs(mix(N0,normalize(cross(dFdx(vWP),dFdy(vWP))),.75));tw=pow(tw,vec3(6.));tw/=tw.x+tw.y+tw.z;const float C=.125;float q=0.;vec4 a=vec4(0.),b=vec4(0.),am=vec4(0.);vec3 d=vec3(0.);
          #define TP(W,UV,DX,DY,E) if(W>.06){vec2 g=UV*C;vec4 aa=textureGrad(uA,vec3(g,2.),(DX)*C,(DY)*C),bb=textureGrad(uB,vec3(g,2.),(DX)*C,(DY)*C);vec4 a3=textureGrad(uA,vec3(g*.23+.37,2.),(DX)*C*.23,(DY)*C*.23),b3=textureGrad(uB,vec3(g*.23+.37,2.),(DX)*C*.23,(DY)*C*.23);a+=aa*W;am+=a3*W;b+=bb*W;vec2 nn=(bb.xy*2.-1.)*(1.-fF*.6)+(b3.xy*2.-1.)*(.7+fF*.5);if(fF>.02){vec3 g5=vec3(g*.055+.71,2.);vec4 a5=textureGrad(uA,g5,(DX)*C*.055,(DY)*C*.055),b5=textureGrad(uB,g5,(DX)*C*.055,(DY)*C*.055);am+=(a5-a3)*W*.6*fF;nn+=(b5.xy*2.-1.)*1.5*fF;}if(fN>.02){vec3 g6=vec3(g*4.7+.19,2.);vec4 a6=textureGrad(uA,g6,(DX)*C*4.7,(DY)*C*4.7),b6=textureGrad(uB,g6,(DX)*C*4.7,(DY)*C*4.7);a.rgb+=(a6.rgb/max(dot(a6.rgb,vec3(.333)),.15)*dot(aa.rgb,vec3(.333))*(.35+1.4*a6.a)-aa.rgb)*W*.55*fN;a.a+=(a6.a-.5)*W*.35*fN;nn+=(b6.xy*2.-1.)*.75*fN;}d+=W*(E);q+=W;}
          TP(tw.x,vWP.zy,vec2(dX.y,yX),vec2(dY.y,yY),vec3(0.,nn.y,nn.x)) TP(tw.z,vWP.xy,vec2(dX.x,yX),vec2(dY.x,yY),vec3(nn.x,nn.y,0.)) TP(tw.y,P,dX,dY,vec3(nn.x,0.,nn.y))
          a/=q;am/=q;b/=q;d/=q;float z=rk*(.12+a.a*.5+am.a*.5);z=z*z*z*1.6;tot+=z;hh+=z*a.a;vec3 rc=mix(tint_(a,2),vec3(1.),.10)*mix(vec3(1.),tint_(am,2),.85);rc*=mix(.55,1.1,smoothstep(.2,.7,a.a*.45+am.a*.55));
          // ชั้นหิน: แผ่นหินวางซ้อนกันแนวนอน หนาบางไม่เท่ากัน ขอบบนยื่นรับแสง ใต้ขอบมืด แตกเป็นช่วง ไม่ลากยาวเท่ากันทั้งเขา
          float vs=texture2D(uNoise,vec2((vWP.x*.7+vWP.z*.72)*.05,vWP.y*.006)).g,al_=(vWP.x*.7+vWP.z*.72),wy_=vWP.y+(m1-.5)*5.+(m3-.5)*12.+vWP.x*.05-vWP.z*.035+gu_*2.;
          float s1_=wy_*.17,i1_=floor(s1_),f1_=s1_-i1_,n1_=texture2D(uNoise,vec2(i1_*.137+.11,al_*.0021+i1_*.31)).r,k1_=smoothstep(.36,.60,n1_),s2_=wy_*.71+n1_*3.,i2_=floor(s2_),f2_=s2_-i2_,n2_=texture2D(uNoise,vec2(i2_*.071+.4,al_*.011+i2_*.173)).g,k2_=smoothstep(.38,.62,n2_)*smoothstep(420.,120.,Dv);
          float st_=smoothstep(.10,.30,st)*rk,u1_=smoothstep(.80,.97,f1_)*(1.-smoothstep(.97,1.,f1_)),d1_=smoothstep(.20,.0,f1_),u2_=smoothstep(.70,.95,f2_)*(1.-smoothstep(.95,1.,f2_)),d2_=smoothstep(.26,.0,f2_);
          rc*=(.93+.14*vs)*mix(1.,(.78+.46*n1_)*(1.+.24*u1_*k1_)*(1.-.50*d1_*k1_)*(1.+.13*u2_*k2_)*(1.-.34*d2_*k2_),st_);d.y+=st_*((u1_*1.1-d1_*1.0)*k1_+(u2_*.55-d2_*.6)*k2_);rc*=mix(vec3(1.),vec3(1.08,.99,.84),smoothstep(.35,.7,m3));
          float gr=step(vColor.r,vColor.g*1.32)*step(vColor.g,.45),ms=smoothstep(.52,.66,texture2D(uNoise,vWP.xy*.03+vWP.z*.021).r+(1.-st)*.14+a.a*.1-.05)*gr;rc=mix(rc,vec3(.42,.62,.24),ms*.75);rc=pow(max(rc,vec3(.02)),vec3(.68));
          al+=z*rc;dn+=z*d*1.25;ro_+=z*b.z;}
        tot=max(tot,1e-5);al/=tot;dn/=tot;ro_/=tot;hh/=tot;{float D_=length(vViewPosition),f_=smoothstep(${FA}.,${FD+10}.,D_)*(1.-rk*.3);al=mix(al,vec3(1.),f_*.92);dn*=1.-f_*.8;hh=mix(hh,.7,f_);float e1=texture2D(uNoise,P*.013+vec2(.012,0.)).r,e2=texture2D(uNoise,P*.013+vec2(0.,.012)).r;dn+=vec3(m1-e1,0.,m1-e2)*2.6*smoothstep(12.,70.,D_);}AO_=.62+.46*hh;
        diffuseColor.rgb*=vColor.rgb*al*(.74+.36*m1+.2*m3)*mix(vec3(.95,1.02,.93),vec3(1.05,.99,.87),m3);
        // ใบไม้ทับถมใต้ร่ม และดินใต้กอหญ้าที่มืดกว่า
        if(can_>.03&&rk<.95){vec3 lc_=vec3(.062,.040,.022);float lm_c=can_*.62;if(Dv<120.){vec2 lu_=P*.40,l2_=mat2(.8,-.6,.6,.8)*P*.40*.83+.37;vec4 la_=textureGrad(uLi,lu_,dX*.40,dY*.40),lb_=textureGrad(uLi,l2_,mat2(.8,-.6,.6,.8)*dX*.332,mat2(.8,-.6,.6,.8)*dY*.332);float sw_=step(.5,texture2D(uNoise,P*.09).g+(la_.a-lb_.a)*.35);vec4 li_=mix(lb_,la_,sw_);vec3 c_=pow(li_.rgb,vec3(2.2));c_=mix(vec3(dot(c_,vec3(.3,.59,.11))),c_,.74)*.70;float cvr_=smoothstep(.04,.24,can_*1.15*(1.-rk)-(1.-li_.a)*.55),nr_=smoothstep(120.,60.,Dv);lc_=mix(lc_,c_,nr_);lm_c=mix(lm_c,cvr_,nr_);
          if(Dv<34.){vec2 e_=vec2(.0022,0.);vec2 q_=mix(l2_,lu_,sw_);float h0_=li_.a,hx_=textureLod(uLi,q_+e_,1.).a,hy_=textureLod(uLi,q_+e_.yx,1.).a;dn=mix(dn,vec3(h0_-hx_,0.,h0_-hy_)*1.5*smoothstep(34.,16.,Dv),cvr_);}ro_=mix(ro_,.78,cvr_);AO_=mix(AO_,.55+.5*li_.a,cvr_);}
          diffuseColor.rgb=mix(diffuseColor.rgb,lc_*(.75+.5*m1),lm_c);}
        diffuseColor.rgb*=1.-.30*w.x*smoothstep(34.,8.,Dv)*(1.-can_)*step(.001,1.-rk);
        {float D2_=length(vViewPosition);if(D2_>22.){float fd_=smoothstep(22.,140.,D2_)*(1.-rk),c1_=texture2D(uNoise,P*.057).g,c2_=texture2D(uNoise,P*.23+.31).r;diffuseColor.rgb*=mix(vec3(1.),(.72+.5*c1_)*(.82+.36*c2_)*mix(vec3(1.),vec3(1.1,.94,.74),smoothstep(.5,.78,c1_*.6+m2*.4)),fd_*.85);}}
        if(rk>.02){vec3 nP=normalize(N0+dn);float sz_=smoothstep(640.,430.,length(P-vec2(-60.,-700.))),sl_=vWP.y+(m1-.5)*50.+gu_*70.+(m2-.5)*22.,sc=rk*sz_*smoothstep(128.,168.,sl_)*smoothstep(.50,.66,nP.y+(m2-.5)*.22+hh*.12+gu_*.35);{float bare_=sz_*(1.-rk)*vT.w*smoothstep(-.06,-.22,gu_)*smoothstep(.10,.20,st)*.6;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.105,.10,.10)*(.6+.8*m2),bare_);}diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.59,.66),sc);ro_=mix(ro_,.62,sc);dn*=1.-sc*.6;AO_=mix(AO_,1.,sc*.5);}
        {float gd_=smoothstep(.03,.34,gu_+(mh-.5)*.30*step(.03,gu_)),ri_=smoothstep(-.02,-.24,gu_),gs_=(1.-rk)*(1.-vT.w)*(1.-vT.z);diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.66,.64,.62),vec3(.50,.70,.46),gs_),gd_*(.45+.55*smoothstep(.02,.12,st)))*mix(vec3(1.),mix(vec3(1.14,1.11,1.06),vec3(1.10,1.05,.88),gs_),ri_);
          // พุ่มไม้ไกล: กลุ่มเข้มบนเนินเขียว หนาในร่องน้ำ
          float bf_=smoothstep(70.,240.,Dv)*vT.x*(1.-smoothstep(.30,.42,st))*(1.-vT.z)*smoothstep(1.02,1.22,vColor.g/max(vColor.r,.01));if(bf_>.01){vec2 q_=P*.031;float b1_=texture2D(uNoise,q_).g,b2_=texture2D(uNoise,q_+vec2(.012,.014)).g,cl_=texture2D(uNoise,P*.0045+.2).r,bm_=smoothstep(.60,.70,b1_+(cl_-.5)*.55+gu_*.35);diffuseColor.rgb*=mix(vec3(1.),vec3(.42,.60,.36)*(.75+.5*m2),bm_*bf_*.85);dn+=vec3(b1_-b2_,0.,b1_-b2_)*3.2*bf_*smoothstep(.45,.65,b1_+(cl_-.5)*.55);}}
        {float cv_=vColor.a*2.-1.,ho_=smoothstep(.03,.45,cv_+(m2-.5)*.12)*(1.-rk*.5),rd_=smoothstep(-.04,-.4,cv_);diffuseColor.rgb*=(1.-ho_*.3)*(1.+rd_*.07);ro_=mix(ro_,ro_*.7,ho_*.65);AO_*=1.-ho_*.22;}
        // หิมะปนเถ้า: ลอนลมพัดกับริ้วเขม่า
        {float sn_=vT.w*(1.-rk)*(1.-uCalm*.6);if(sn_>.02){vec2 q_=mat2(.86,.5,-.5,.86)*P,k1=vec2(.011,.062),k2=vec2(.052,.29);float r1=texture2D(uNoise,q_*k1).r,r2=texture2D(uNoise,q_*k2+.2).g,e1=texture2D(uNoise,(q_+vec2(0.,1.1))*k1).r,e2=texture2D(uNoise,(q_+vec2(0.,.28))*k2+.2).g;float nr_=smoothstep(150.,30.,Dv);vec2 sl2=vec2(-.5,.86)*((r1-e1)*5.5+(r2-e2)*1.5*nr_);dn+=vec3(sl2.x,0.,sl2.y)*sn_;float so2=smoothstep(.50,.72,r1*.62+r2*.38+gu_*.25);diffuseColor.rgb*=mix(vec3(1.),vec3(.70,.74,.80)*(.80+.36*r1),sn_);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.135,.122,.122)*(.7+.6*m2),so2*sn_*.62);}}
        // ลานไหม้: ดินเป็นถ่าน รอยแยกเรืองแดงหายใจช้าๆ
        float bn_=texture2D(uBn,P*.00032552083+.5).r;if(bn_>.01){float bk_=smoothstep(.10,.55,bn_+(m2-.5)*.34)*(1.-rk*.35);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.036,.031,.031)*(.55+.9*m2+.5*mh),bk_*.90);ro_=mix(ro_,.86,bk_);if(Dv<230.){vec2 ck_=texture2D(uCk,P*.043).rg;ck_+=(mh-.5)*vec2(.13,.10)+(m2-.5)*.06;float aa_=clamp(Dv*.0022,0.,.13),hot_=smoothstep(.50,.66,texture2D(uNoise,P*.021+.7).r*.72+m1*.28+(bn_-.75)*.22),w1_=smoothstep(.875-aa_,1.005,ck_.r)*hot_,w2_=smoothstep(.90-aa_,1.01,ck_.g)*.42*hot_*hot_,cr_=max(w1_,w2_)*smoothstep(.30,.80,bn_)*(1.-rk*.75)*mix(1.,.45,smoothstep(25.,120.,Dv)),glw_=pow(clamp(ck_.r,0.,1.),4.)*hot_*smoothstep(.35,.9,bn_);float dk_=max(smoothstep(.74,.96,ck_.r),smoothstep(.82,.98,ck_.g)*.6)*smoothstep(.25,.6,bn_)*smoothstep(70.,25.,Dv);diffuseColor.rgb*=1.-dk_*.72;float pu_=.45+.75*texture2D(uNoise,P*.011+vec2(uTime*.006,-uTime*.004)).r+.12*sin(uTime*1.1+m1*30.);
          bem_=(vec3(.95,.13,.018)*cr_+vec3(1.1,.52,.13)*cr_*cr_*cr_*.75+vec3(.105,.010,.002)*glw_)*pu_*smoothstep(230.,120.,Dv)*(1.-uCalm)*(1.-uRain*.6);dn*=1.-cr_*.5;AO_*=1.-glw_*.25;}}
        // แอ่งน้ำขังสะท้อนฟ้า
        {float pw_=smoothstep(.10,.34,(vColor.a*2.-1.)+(m2-.5)*.34+(mh-.5)*.16-st*7.)*(1.-rk)*(1.-vT.w)*(1.-vT.z)*smoothstep(1.6,3.2,vWP.y)*smoothstep(170.,70.,Dv)*(1.-smoothstep(.05,.3,bn_));diffuseColor.rgb*=1.-pw_*.58;ro_=mix(ro_,.17,pw_);dn*=1.-pw_*.96;AO_=mix(AO_,1.,pw_*.6);}
        if(uRain>.01){float pd_=smoothstep(.02,.30,(vColor.a*2.-1.)+(m2-.5)*.22+(1.-hh)*.25-st*2.5),rw_=uRain*(1.-rk*.45);diffuseColor.rgb*=1.-rw_*(.30+pd_*.22);ro_=mix(ro_,mix(.50,.07,pd_),rw_*.85);dn*=1.-rw_*pd_*.85;}
        if(vWP.y<.1){float dw_=-vWP.y;vec2 cs_=vWP.xz;float c1=texture2D(uWf,cs_*.135+vec2(uTime*.021,uTime*.013)).g,c2=texture2D(uWf,mat2(.8,.6,-.6,.8)*cs_*.115-vec2(uTime*.017,-uTime*.019)).g;diffuseColor.rgb*=1.+(min(c1,c2)*3.4+c1*c2*3.-.10)*smoothstep(-.1,.7,dw_)*smoothstep(11.,1.5,dw_)*(1.-uNight*.8)*(1.-uRain*.8);}
        float wet=smoothstep(1.3,.1,vWP.y+m2*.5);diffuseColor.rgb*=1.-wet*.45;{float L_=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(vec3(L_)*vec3(.98,.93,.95),diffuseColor.rgb*mix(vec3(1.),vec3(.92,1.22,.72),uCalm),mix(.30,1.,uCalm));}ro_=mix(ro_,.28,wet*.8);
        `)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(ro_,.2,1.);').replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(normalize(N0+dn),0.)).xyz);')});;
    for(let j=0;j<this.n;j++)for(let i=0;i<this.n;i++){const m=new T.Mesh(new T.BufferGeometry(),this.mat);m.receiveShadow=true;m.matrixAutoUpdate=false;m.userData={i,j,lod:-1,g:{},cx:(i+.5)*192-HALF,cz:(j+.5)*192-HALF};scene.add(m);this.list.push(m)}}
  index(s){if(this.idx[s])return this.idx[s];const n=this.C/s+1,a=[];for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){const k=j*n+i;a.push(k,k+n,k+1,k+1,k+n,k+n+1)}
    const b=n*n,E=[];for(let i=0;i<n;i++)E.push(i);for(let j=1;j<n;j++)E.push(j*n+n-1);for(let i=n-2;i>=0;i--)E.push((n-1)*n+i);for(let j=n-2;j>=0;j--)E.push(j*n);
    for(let q=0;q<E.length-1;q++){a.push(E[q],E[q+1],b+q,E[q+1],b+q+1,b+q)}
    return this.idx[s]={ix:new T.BufferAttribute(new Uint16Array(a),1),E}}
  geo(u,s){const g=this.gen(u,s);let r;do r=g.next();while(!r.done);return r.value}
  *gen(u,s){if(u.g[s])return u.g[s];const{ix,E}=this.index(s),n=this.C/s+1,tot=n*n+E.length,p=new Float32Array(tot*3),nr=new Int8Array(tot*4),c=new Uint8Array(tot*4),tw=new Uint8Array(tot*4);
    const put=(v,gi,gj,dy)=>{const k=gj*N+gi;p[v*3]=gi*CELL-HALF;p[v*3+1]=H[k]-dy;p[v*3+2]=gj*CELL-HALF;for(let q=0;q<3;q++){nr[v*4+q]=NRM[k*4+q];c[v*4+q]=COL[k*4+q]}c[v*4+3]=CAV(gi,gj);for(let q=0;q<4;q++)tw[v*4+q]=MW[k*4+q]};let w=0;
    for(let j=0;j<n;j++){for(let i=0;i<n;i++)put(j*n+i,u.i*this.C+i*s,u.j*this.C+j*s,0);if((w+=n)>520){w=0;yield 0}}
    for(let q=0;q<E.length;q++){const e=E[q];put(n*n+q,u.i*this.C+(e%n)*s,u.j*this.C+((e/n)|0)*s,3+s*3)}yield 0;
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(nr,4,true));g.setAttribute('color',new T.BufferAttribute(c,4,true));g.setAttribute('aT',new T.BufferAttribute(tw,4,true));
    g.setIndex(ix);g.computeBoundingSphere();return u.g[s]=g}
  // ความสูงของพื้นตามความละเอียดที่กำลังวาดอยู่จริง (ไกล = หยาบ) ใช้วางต้นไม้ไกลให้ติดพื้นที่ตาเห็น
  drawnH(x,z){const i=clamp((x+HALF)/192|0,0,this.n-1),j=clamp((z+HALF)/192|0,0,this.n-1),s=this.list[j*this.n+i].userData.lod;if(!(s>1))return terrainH(x,z);const c=CELL*s,f=clamp((x+HALF)/c,0,(N-1)/s-1e-3),g=clamp((z+HALF)/c,0,(N-1)/s-1e-3),a=f|0,b=g|0,u=f-a,v=g-b,o=(b*N+a)*s,A=H[o],B=H[o+s],C=H[o+N*s],D=H[o+N*s+s];return u+v<1?A+(B-A)*u+(C-A)*v:D+(C-D)*(1-u)+(B-D)*(1-v)}
  // max=1 คือระหว่างเล่น: ปั้นแผ่นพื้นใหม่ทีละเสี้ยวต่อเฟรม เฟรมจึงไม่สะดุดตอนวิ่งเข้าเขตใหม่
  update(x,z,max){const J=this.job;if(J){if(max>1){let r;do r=J.g.next();while(!r.done);this.job=null}else{if(J.g.next().done)this.job=null;return}}
    if(max==1&&(this.tk=(this.tk|0)+1)%4)return;
    for(const m of this.list){const u=m.userData,d=Math.max(Math.abs(x-u.cx),Math.abs(z-u.cz));m.renderOrder=1+d*1e-4;
      let s=d<190?1:d<420?2:d<800?4:8;if(u.lod>0&&s>u.lod&&d<({1:215,2:450,4:840})[u.lod])s=u.lod;
      if(s!==u.lod){if(!u.g[s]){if(max==1){if(!this.job)this.job={g:this.gen(u,s)};continue}this.geo(u,s)}m.geometry=u.g[s];u.lod=s;this.ch=1}}}}

// หญ้าและต้นไม้อยู่ใน nature.js
// สิ่งของกระจายทั้งแผนที่ (หิน กอหญ้า ดอกไม้ เสาไฟ): ส่งให้การ์ดจอเฉพาะชิ้นที่อยู่ใกล้ ไกลกว่านั้นจมหมอกอยู่แล้ว
const IC={list:[],n:-1,q:1};
// ซากอาคารจาก places.js: ซ่อนเมื่อไกลเกินระยะที่มองเห็นในหมอก
export const FAR=[];
function icScan(scene){if(scene.children.length===IC.n)return;IC.n=scene.children.length;
  for(const m of scene.children){if(!m.isInstancedMesh||m.userData.ic||m.userData.forest||m.count<12)continue;const mt=m.material,k=mt&&mt.customProgramCacheKey&&mt.customProgramCacheKey();if(k!=='prop'&&k!=='ruin')continue;
    if(!m.boundingSphere)m.computeBoundingSphere();if(m.boundingSphere.radius<220)continue;const ge=m.geometry;if(!ge.boundingSphere)ge.computeBoundingSphere();
    const n=m.count,src=m.instanceMatrix.array.slice(0,n*16),cs=m.instanceColor?m.instanceColor.array.slice(0,n*3):null,R=new Float32Array(n),gr=ge.boundingSphere.radius;
    for(let i=0;i<n;i++){const o=i*16,sc=Math.hypot(src[o],src[o+1],src[o+2]),r=(70+55*sc*gr)*IC.q;R[i]=r*r}
    m.userData.ic={src,cs,R,n};IC.list.push(m)}}
const up=(A,n)=>{A.clearUpdateRanges();if(n){A.addUpdateRange(0,n);A.needsUpdate=true}};
function icOne(m,x,z){const {src,cs,R,n}=m.userData.ic,a=m.instanceMatrix.array,c=cs&&m.instanceColor.array;let k=0;
  for(let i=0;i<n;i++){const o=i*16,dx=src[o+12]-x,dz=src[o+14]-z;if(dx*dx+dz*dz<R[i]){const w=k*16;for(let q=0;q<16;q++)a[w+q]=src[o+q];if(c){c[k*3]=cs[i*3];c[k*3+1]=cs[i*3+1];c[k*3+2]=cs[i*3+2]}k++}}
  m.count=k;up(m.instanceMatrix,k*16);if(c)up(m.instanceColor,k*3);if(k)m.computeBoundingSphere();return n}
export const CAN=new Uint8Array(N*N*4);
export class Forest{
  constructor(scene,q,extra,avoid){this.all=[];this.hash=new Map();const r=rng(42),st=13;
    for(let z=-HALF+40;z<HALF-40;z+=st)for(let x=-HALF+40;x<HALF-40;x+=st){const X=x+(r()-.5)*st,Z=z+(r()-.5)*st,a=r(),b=r(),c=r(),h=terrainH(X,Z);if(h<1.5||h>215)continue;
      const g=grad(X,Z);const kd=(X>430&&Z>480)||(X<-980&&Z>380);if(Math.hypot(g[0],g[1])>(kd?1.3:.75))continue;const w=biome(X,Z),cl=noise(X/90+4,Z/90)+.12;
      let p=kd?.85:w[0]*(cl>.10?.40:.045)+w[1]*(.60+cl*.9)+w[2]*.035+w[3]*(h<190?.20+cl*.5:0);if(h<5)p=Math.max(p,.24);
      if(a>p||pathD(X,Z)<8||avoid.some(v=>Math.hypot(X-v[0],Z-v[1])<v[2]))continue;
      let t=h<6||kd?1:w[3]>.5?3:w[2]>.5?2:b<.09*w[0]+.04?2:b>.88?1:0;this.add(X,h,Z,t,.75+c*.65+(t==0?w[1]*.55:0),b*6.28)}
    for(const e of extra)this.add(...e);
    for(const e of this.all){if(e.y-terrainH(e.x,e.z)>2)continue;const R=(e.t==1?2.6:e.t==3?2.6:4)*e.s/CELL,i0=(e.x+HALF)/CELL,j0=(e.z+HALF)/CELL;for(let j=Math.ceil(j0-R);j<=j0+R;j++)for(let i=Math.ceil(i0-R);i<=i0+R;i++){if(i<0||j<0||i>=N||j>=N)continue;const d=Math.hypot(i-i0,j-j0)/R;if(d<1){const k=(j*N+i)*4,f=1-.16*(1-d*d);COL[k]*=f;COL[k+1]*=f;COL[k+2]*=f;MW[k+1]=Math.max(MW[k+1],90*(1-d))}}}
    // แผนที่ร่มไม้ ใช้โปรยใบไม้ร่วง เฟิร์น และดินใต้ต้น
    for(let k=0;k<N*N;k++){CAN[k*4+2]=MW[k*4+1];CAN[k*4+3]=Math.max(MW[k*4+2],MW[k*4+3])}
    for(const e of this.all){if(e.y-terrainH(e.x,e.z)>2)continue;const pw=e.t==1?.35:e.t==3?.75:1,R=(e.t==1?3:e.t==3?3.4:5.4)*e.s/CELL,i0=(e.x+HALF)/CELL,j0=(e.z+HALF)/CELL;for(let j=Math.max(0,Math.ceil(j0-R));j<=Math.min(N-1,j0+R);j++)for(let i=Math.max(0,Math.ceil(i0-R));i<=Math.min(N-1,i0+R);i++){const d=Math.hypot(i-i0,j-j0)/R;if(d<1){const k=(j*N+i)*4,v=pw*(1-d*d)*255;CAN[k]=Math.min(255,CAN[k]*.7+v);if(e.t==2)CAN[k+1]=Math.max(CAN[k+1],v)}}}
    const G2=treeSet(),mat=treeMat(q);this.top=q>1?56:q>0?40:24;this.near=q>1?135:q>0?95:65;this.far=q>1?950:q>0?700:480;this.scene=scene;IC.q=q>1?1.35:q>0?1:.7;this.im=G2.map((g,t)=>g.map((ge,f)=>{const m=new T.InstancedMesh(ge,mat,f>1?2400:f?(q>1?620:330):140);m.userData.forest=1;m.renderOrder=.6;m.count=0;m.frustumCulled=false;m.castShadow=f<2;m.receiveShadow=f<2;m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(m.instanceMatrix.count*3),3);scene.add(m);return m}));this.lx=this.lz=1e9}
  add(x,y,z,t,s,r){const g0=terrainH(x,z),g=Math.abs(y-g0)<.6;if(g)y=lerp(g0,lowH(x,z,.62*s),.8);const e={x,y,z,t,s,r,g,c:.82+Math.sin(x*12.9+z*7.3)*.18};this.all.push(e);const k=(x/20|0)+','+(z/20|0);(this.hash.get(k)||this.hash.set(k,[]).get(k)).push(e)}
  around(x,z,fn){const i=x/20|0,j=z/20|0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const l=this.hash.get((i+a)+','+(j+b));if(l)l.forEach(fn)}}
  // จัดต้นไม้รอบตัวใหม่ทุก 9 เมตร: ย้ายไกล (วาร์ป เริ่มเกม) ทำทีเดียว ระหว่างเดินทำทีละเสี้ยวต่อเฟรม แล้วส่งการ์ดจอเฉพาะช่วงที่ใช้
  update(x,z,terr){const far=Math.hypot(x-this.lx,z-this.lz);if(far>60){this.job=null;this.go(x,z);if(terr)terr.ch=0;const g=this.run(x,z,terr,1e9);while(!g.next().done);return}
    if(this.job){if(this.job.next().done)this.job=null;return}
    if(far>9||(terr&&terr.ch&&far>2)){if(terr)terr.ch=0;this.go(x,z);this.job=this.run(x,z,terr,420)}}
  go(x,z){this.lx=x;this.lz=z}
  *run(x,z,terr,lim){icScan(this.scene);let w=0;const k0=IC.q*IC.q;for(const m of FAR){const dx=m.position.x-x,dz=m.position.z-z;m.visible=dx*dx+dz*dz<m.userData.cr*k0}yield 0;
    for(const m of IC.list){w+=icOne(m,x,z);if(w>lim*3){w=0;yield 0}}yield 0;
    if(!this.byT){this.byT=this.im.map(()=>[]);for(const e of this.all)this.byT[e.t].push(e)}
    for(let t=0;t<this.im.length;t++){const im=this.im[t],n=[0,0,0];w=0;
      for(const e of this.byT[t]){const dx=e.x-x,dz=e.z-z,d2=dx*dx+dz*dz;if(d2>this.far*this.far)continue;const d=Math.sqrt(d2);let f=d<this.top?0:d<this.near?1:2;while(f<2&&n[f]>=im[f].instanceMatrix.count)f++;const m=im[f],k=n[f];if(k>=m.instanceMatrix.count)continue;n[f]++;
        const a=m.instanceMatrix.array,o=k*16,c=Math.cos(e.r)*e.s,s=Math.sin(e.r)*e.s;a[o]=c;a[o+1]=0;a[o+2]=-s;a[o+3]=0;a[o+4]=0;a[o+5]=e.s;a[o+6]=0;a[o+7]=0;a[o+8]=s;a[o+9]=0;a[o+10]=c;a[o+11]=0;a[o+12]=e.x;a[o+13]=e.g&&terr&&d>150?terr.drawnH(e.x,e.z)-.12*e.s:e.y;a[o+14]=e.z;a[o+15]=1;
        const q=m.instanceColor.array;q[k*3]=e.c*1.04;q[k*3+1]=e.c;q[k*3+2]=e.c*.92;if(++w>lim){w=0;yield 0}}
      im.forEach((m,f)=>{m.count=n[f];up(m.instanceMatrix,n[f]*16);up(m.instanceColor,n[f]*3)});yield 0}}}

// ท้องฟ้า ทะเล ฝน อยู่ใน sky.js
// เวลา 0..24
const K=[[0,[22,9,13],[66,30,29],[60,16,8],1.9,1.35,[206,150,138]],[4.8,[30,11,14],[82,36,31],[70,20,9],1.9,1.35,[214,156,138]],[6.4,[74,24,18],[172,88,60],[120,44,18],3.2,1.45,[255,214,188]],[9,[86,28,20],[186,104,74],[118,46,20],3.9,1.3,[255,222,200]],[12,[92,31,22],[190,112,82],[110,44,20],4.1,1.3,[255,226,206]],[16,[88,28,19],[190,102,68],[126,48,20],3.9,1.3,[255,220,196]],[18,[78,22,15],[184,82,46],[140,50,18],3.5,1.5,[255,204,170]],[19.4,[42,14,14],[112,46,33],[96,28,10],2.2,1.5,[230,160,136]],[20.8,[22,9,13],[66,30,29],[60,16,8],1.9,1.35,[206,150,138]],[24,[22,9,13],[66,30,29],[60,16,8],1.9,1.35,[206,150,138]]];
export function dayColors(h){let i=0;while(K[i+1][0]<h)i++;const a=K[i],b=K[i+1],t=ss(0,1,(h-a[0])/(b[0]-a[0])),m=k=>a[k].map((v,q)=>lerp(v,b[k][q],t)/255);
  return{zen:m(1),hor:m(2),glow:m(3),sun:lerp(a[4],b[4],t),amb:lerp(a[5],b[5],t),col:m(6),night:h<12?1-ss(4.8,6.2,h):ss(18.3,20,h)}}
