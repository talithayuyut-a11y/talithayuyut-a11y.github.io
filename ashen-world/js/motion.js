// คลังท่าจากโมแคปคนจริง (CMU mocap, mocap.cs.cmu.edu) และตัวผสมท่า
// แต่ละช่องเก็บมุมหมุนในพิกัดตัวละคร: มุมศูนย์ = ยืนตรง แขนขาชี้ลง หันหน้า +z
import * as T from './three.module.min.js';
export const CH={hip:0,sp1:1,sp2:2,sp3:3,nk:4,hd:5,cl:6,al:7,fl:8,hl:9,cr:10,ar:11,fr:12,hr:13,tl:14,sl:15,ol:16,bl:17,tr:18,sr:19,or:20,br:21},NC=22;
const MIR=[0,1,2,3,4,5,10,11,12,13,6,7,8,9,18,19,20,21,14,15,16,17];
let LIB=null,PR=null;
export const lib=()=>LIB;
export function loadMot(){return PR??=(async()=>{const d=window.__chr?.mot?JSON.parse(await window.__chr.mot()):await(await fetch('chr/mot.json')).json(),s=atob(d.b),u=new Uint8Array(s.length);for(let i=0;i<u.length;i++)u[i]=s.charCodeAt(i);const L={};
  for(const n in d.clips){const c=d.clips[n],a=new Int16Array(u.buffer,c.o,c.n*NC*4),b=new Int16Array(u.buffer,c.o+c.n*NC*8,c.n*4);L[n]={name:n,n:c.n,d:c.d,loop:!!c.l,v:c.v,e:c.e,q:a,p:b,m:0};L['~'+n]={...L[n],name:'~'+n,m:1}}return LIB=L})()}
// อ่านท่าที่เวลา u (0..1) ลงบัฟเฟอร์ แล้วบวกเข้า acc ตามน้ำหนัก w
export function add(acc,c,u,w){const N=c.n;let f=c.loop?(u-Math.floor(u))*N:Math.min(1,Math.max(0,u))*(N-1);let i=f|0;if(i>=N)i=N-1;const t=f-i,j=c.loop?(i+1)%N:Math.min(N-1,i+1),q=c.q,A=acc.q,a0=i*NC*4,b0=j*NC*4,sy=c.m?-1:1;
  for(let k=0;k<NC;k++){const s=(c.m?MIR[k]:k)*4,a=a0+s,b=b0+s;let sg=q[a]*q[b]+q[a+1]*q[b+1]+q[a+2]*q[b+2]+q[a+3]*q[b+3]<0?-1:1;const x=q[a]+(q[b]*sg-q[a])*t,y=(q[a+1]+(q[b+1]*sg-q[a+1])*t)*sy,z=(q[a+2]+(q[b+2]*sg-q[a+2])*t)*sy,ww=q[a+3]+(q[b+3]*sg-q[a+3])*t,o=k*4;let l=w/(Math.sqrt(x*x+y*y+z*z+ww*ww)||1);if(A[o]*x+A[o+1]*y+A[o+2]*z+A[o+3]*ww<0)l=-l;A[o]+=x*l;A[o+1]+=y*l;A[o+2]+=z*l;A[o+3]+=ww*l}
  const p=c.p,pa=i*4,pb=j*4,P=acc.p;for(let k=0;k<4;k++)P[k]+=(p[pa+k]+(p[pb+k]-p[pa+k])*t)/8192*w*(k==0?sy:1)}
const zero=a=>{a.q.fill(0);a.p.fill(0)},norm=a=>{const q=a.q;for(let i=0;i<NC*4;i+=4){const l=1/(Math.hypot(q[i],q[i+1],q[i+2],q[i+3])||1);q[i]*=l;q[i+1]*=l;q[i+2]*=l;q[i+3]*=l}};
export const buf=()=>({q:new Float32Array(NC*4),p:new Float32Array(4)});
function mix(a,b,w){const A=a.q,B=b.q;for(let i=0;i<NC*4;i+=4){let s=A[i]*B[i]+A[i+1]*B[i+1]+A[i+2]*B[i+2]+A[i+3]*B[i+3]<0?-w:w;A[i]=A[i]*(1-w)+B[i]*s;A[i+1]=A[i+1]*(1-w)+B[i+1]*s;A[i+2]=A[i+2]*(1-w)+B[i+2]*s;A[i+3]=A[i+3]*(1-w)+B[i+3]*s}for(let k=0;k<4;k++)a.p[k]+=(b.p[k]-a.p[k])*w;norm(a)}
// ชุดเดินของแต่ละแบบตัว: เรียงจากช้าไปเร็ว ความเร็วอ่านจากโมแคปจริง (ม./วิ ที่สะโพกสูง .82)
export const GAIT={
  hero:['walkR','walk','jog','run','sprint'],lady:['walkL','walk','jog','run','sprint'],
  soldier:['walkR','walk','jog','run'],heavy:['walkH','walk','jog','run'],knight:['walkS','walk','jog','run'],
  beast:['walkB','run2','run'],dead:['walkZ','walkH','walk','jog'],old:['walkO','walkR','walk']};
const GS={},gait=n=>GS[n]??=(GAIT[n]||GAIT.hero).map(k=>[LIB[k].v,k]);
const TA=buf(),lerp=(a,b,t)=>a+(b-a)*t;
export class Mixer{constructor(o={}){this.o=buf();this.ph=Math.random();this.it=Math.random();this.w0=1;this.rd=0;this.acts=[];this.set=o.set||'hero';this.alt=o.alt===undefined?'idleN':o.alt;this.idle=o.idle||'idle';this.ready=o.ready||'ready';this.ok=!!LIB;this.sp=0;this.var=0;this.S=1;this.vt=4+Math.random()*6;this.abs=0}
  // เล่นท่าครั้งเดียว: map = [[เวลาเกม, วินาทีในคลิป],...]
  play(name,map,o={}){if(!LIB||!LIB[name])return null;const c=LIB[name],a={c,map,t:0,w:0,fi:o.in??.08,fo:o.out??.2,end:map.at(-1)[0],leg:o.leg??1,tor:o.tor??1,arm:o.arm??1,abs:o.abs||0,k:o.k??1,hold:o.hold,tag:o.tag||name};this.stop(a.tag);this.acts.push(a);return a}
  stop(tag,out=.12){for(const a of this.acts)if((!tag||a.tag==tag)&&!a.off){a.off=1;a.fo=out}}
  playing(tag){return this.acts.some(a=>a.tag==tag&&!a.off)}
  step(dt,o){if(!LIB)return null;const A=this.o;zero(A);const sp=this.sp=o.groundSmooth?lerp(this.sp,o.sp,1-Math.exp(-11*dt)):o.sp,S=gait(this.set);
    // ยืน: สลับท่าพร้อมสู้ และท่าขยับตัวเป็นระยะ
    const rt=o.ready||0;this.rd+=(rt-this.rd)*(1-Math.exp(-5*dt));const mv=Math.min(1,Math.max(0,(sp-.10)/Math.min(.45,S[0][0]*.6)));this.w0+=((1-mv)-this.w0)*(1-Math.exp(-(sp<.2?7:12)*dt));const w0=this.w0;
    if(w0>.002){const c=LIB[this.idle],r=LIB[this.ready];this.it+=dt/c.d*(o.irate||1);if(this.rd<.998){const k=w0*(1-this.rd);if((this.vt-=dt)<0){this.vt=this.vo?7+Math.random()*9:LIB[this.alt||this.idle].d*(.9+Math.random()*.5);this.vo=!this.vo}this.var+=((this.vo?1:0)-this.var)*(1-Math.exp(-1.6*dt));const v=this.alt?this.var:0;if(v<.998)add(A,c,this.it,k*(1-v));if(v>.002){const a=LIB[this.alt];add(A,a,this.it*c.d/a.d,k*v)}}if(this.rd>.002)add(A,r,this.it*c.d/r.d,w0*this.rd)}
    if(w0<.998){let i=0;while(i<S.length-1&&sp>S[i+1][0])i++;const a=S[i],b=S[Math.min(S.length-1,i+1)],ca=LIB[a[1]],cb=LIB[b[1]];let t=a===b?0:Math.min(1,Math.max(0,(sp-a[0])/(b[0]-a[0])));t=t*t*(3-2*t);// จังหวะก้าวและช่วงก้าวตามความเร็วจริง เท้าจึงไม่ไถลพื้น
      const cy=lerp(ca.d,cb.d,t),R=sp*cy/lerp(ca.v*ca.d,cb.v*cb.d,t),cad=Math.max(.62,Math.min(cy/(o.cyc||.40),R<1?R**.5:R**.6))*(o.cad||1);this.S+=(Math.max(.5,Math.min(1.2,R/cad))-this.S)*(1-Math.exp(-10*dt));this.ph+=dt*cad/cy*(o.air?.12:1);if(t<.998)add(A,ca,this.ph,(1-w0)*(1-t));if(t>.002)add(A,cb,this.ph,(1-w0)*t)}
    norm(A);this.leg=this.tor=this.arm=1;let ab=0;
    for(const a of this.acts){a.t+=dt;if(!a.off&&!a.hold&&a.t>=a.end)a.off=1;a.w+=((a.off?0:1)>a.w?dt/a.fi:a.off?-dt/a.fo:0);a.w=Math.min(1,Math.max(0,a.w));const w=a.w*a.w*(3-2*a.w)*a.k;if(w<.002)continue;let i=0,M=a.map;while(i<M.length-2&&a.t>M[i+1][0])i++;const x=Math.min(1,Math.max(0,(a.t-M[i][0])/((M[i+1][0]-M[i][0])||1)));zero(TA);add(TA,a.c,(M[i][1]+(M[i+1][1]-M[i][1])*x)/a.c.d,1);norm(TA);mixPart(A,TA,w*a.leg,w*a.tor,w*a.arm);if(a.abs)ab=Math.max(ab,w)}
    this.acts=this.acts.filter(a=>!(a.off&&a.w<=0));this.abs=ab;A.S=1+(this.S-1)*(1-this.w0);return A}}
function mixPart(a,b,wl,wt,wa){const A=a.q,B=b.q;for(let c=0;c<NC;c++){const w=c>=14?wl:c>=6?wa:c==0?Math.max(wl*.5,wt):wt,i=c*4;let s=A[i]*B[i]+A[i+1]*B[i+1]+A[i+2]*B[i+2]+A[i+3]*B[i+3]<0?-w:w;for(let k=0;k<4;k++)A[i+k]=A[i+k]*(1-w)+B[i+k]*s}for(let k=0;k<4;k++)a.p[k]+=(b.p[k]-a.p[k])*wl;norm(a)}
