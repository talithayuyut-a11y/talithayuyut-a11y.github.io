// ต้นไทรขึ้นบนซากกำแพง: รากไต่ลงตามผิวจริงของสิ่งก่อสร้าง (ถามความสูงจากรูปทรงจริงทุกก้าว) และเศษอิฐหินที่ร่วงกองโคนกำแพง
import * as T from './three.module.min.js';
import {B} from './models.js';
import {LAY as Y} from './pbr.js';
import {RUIN} from './places.js';
import {rng,noise,terrainH,tick} from './world.js';
const TAU=Math.PI*2,V=(x,y,z)=>new T.Vector3(x,y,z);
const _q=new T.Quaternion(),_m=new T.Matrix4(),_e=new T.Euler();
export async function build({scene,SW,cols,spots,ruins,q}){const out=[];
  const top=(x,z)=>{const t=terrainH(x,z),d=SW.ray(x,t+42,z,0,-1,0,44);return d<43.5?Math.max(t,t+42-d):t};
  const SEG=q>1?7:5,DN=q>1?1:.78;
  for(const s of spots){await tick();const r=rng(s[0]*7+s[1]*13|0),K=s[3]||1;
    // หายอดกำแพงที่สูงพอดีใกล้จุดที่ตั้งใจ
    let cx=s[0],cz=s[1],best=-1,R=s[2]||3;for(let i=-10;i<=10;i++)for(let j=-10;j<=10;j++){const x=s[0]+i*R/10,z=s[1]+j*R/10,h=top(x,z)-terrainH(x,z);if(h>12.5||h<1.6)continue;let f=0;for(const[a,b]of[[.35,0],[-.35,0],[0,.35],[0,-.35]])if(Math.abs(top(x+a,z+b)-terrainH(x,z)-h)<.3)f++;const v=Math.min(h,s[4]||7)-Math.hypot(i,j)*.05+f*.4;if(v>best){best=v;cx=x;cz=z}}
    if(best<0)continue;const y0=top(cx,cz),g=terrainH(cx,cz),b=new B(),bk=0x4a4036,b2=0x5d5145;
    // ราก
    const root=(x,z,y,a,rad,len,lv)=>{const P=[[x,y+rad*.3,z]];let L=0,w=(r()-.5)*.5,gnd=0,sd=r()*50;for(let i=0;i<90&&L<len;i++){const st=.24+rad*.3;a+=w*.12+noise(L*.8+sd,sd)*.30;const nx=x+Math.sin(a)*st,nz=z+Math.cos(a)*st,h=top(nx,nz);
        if(h>y+.75)  {a+=(r()<.5?1:-1)*(.7+r()*.6);w=-w;L+=.1;continue}
        if(h<y-.5){let yy=y,ox=nx+Math.sin(a)*rad*.35,oz=nz+Math.cos(a)*rad*.35;const tx=Math.cos(a),tz=-Math.sin(a);let dr=(r()-.5)*.55,cur=0;P.push([x+Math.sin(a)*st*.55,y+rad*.25,z+Math.cos(a)*st*.55]);
          while(yy-h>.5){const d=.42+r()*.3;yy-=d;L+=d;dr+=(r()-.5)*.42;dr*=.86;cur+=dr*d;const wob=noise(yy*1.1+sd,sd+3)*.10;P.push([ox+tx*(cur+wob),Math.max(yy,h),oz+tz*(cur+wob)]);
            if(lv<2&&r()<.20*DN&&yy-h>1.2)root2(ox+tx*cur,oz+tz*cur,yy,a,rad*(.42+r()*.2),h,dr>0?-1:1,sd+i)}
          x=ox+tx*cur;z=oz+tz*cur;y=top(x,z);if(y>yy+.6)y=h;continue}
        x=nx;z=nz;y=h;L+=st;P.push([x,y+rad*.22,z]);if(h-terrainH(x,z)<.12){gnd+=st;if(gnd>1.2+r()*2.6*K)break}}
      const e=P[P.length-1];P.push([e[0]+Math.sin(a)*.3,Math.min(e[1],terrainH(e[0],e[2]))-.12,e[2]+Math.cos(a)*.3]);
      if(P.length>3)b.tube(P,rad,bk,{t:Y.bark,taper:.22,c2:b2,sd:0,thin:0},SEG,Math.min(64,Math.round(P.length*(q>1?1.5:1.05))))};
    // รากแขนงบนหน้ากำแพง
    const root2=(x,z,y,a,rad,h,dir,sd)=>{const tx=Math.cos(a),tz=-Math.sin(a),P=[[x,y,z]];let c=0,v=dir*(.5+r()*.5);while(y>h+.1){const d=.35+r()*.25;y-=d;c+=v*d;v*=.82;v+=noise(y*1.4+sd,sd)*.18;P.push([x+tx*c,Math.max(y,h),z+tz*c])}P.push([x+tx*c+Math.sin(a)*.5,h-.08,z+tz*c+Math.cos(a)*.5]);if(P.length>3)b.tube(P,rad,bk,{t:Y.bark,taper:.3,c2:b2},4,Math.min(32,Math.round(P.length*1.3)))};
    const n=Math.round((13+r()*4)*K*DN);for(let k=0;k<n;k++){const a=k/n*TAU+(r()-.5)*.35,rd=(.13+r()*r()*.24)*K,o=.25*K;root(cx+Math.sin(a)*o,cz+Math.cos(a)*o,y0+.1,a,rd,9+r()*9,0);if(k%4==3)await tick()}
    // ลำต้นและกิ่งแห้ง
    const br=(p,d,rad,len,lv)=>{const P=[p.toArray()],c=p.clone(),dd=d.clone();const N=lv<2?5:4;for(let i=0;i<N;i++){dd.add(V((r()-.5)*.55,(r()-.25)*.34,(r()-.5)*.55)).normalize();c.addScaledVector(dd,len/N);P.push(c.toArray())}b.tube(P,rad,bk,{t:Y.bark,taper:lv?.35:.55,c2:b2},lv>2?3:lv>1?4:SEG+1,lv>2?2:N*(lv?1.5:3)|0);if(lv>=3)return;const m=lv==0?5:lv==1?4:3;for(let i=0;i<m;i++){const a=i/m*TAU+r(),up=.35+r()*.5,q0=V(...P[Math.max(2,N-(i%2))]);br(q0,V(Math.sin(a)*.9+dd.x*.5,up,Math.cos(a)*.9+dd.z*.5).normalize(),rad*(lv?.45:.42),len*(.62+r()*.25),lv+1)}};
    b.add(new T.SphereGeometry(.62*K,12,8),bk,{t:Y.bark,x:cx,y:y0+.12,z:cz,sy:.7});
    br(V(cx,y0-.2,cz),V((r()-.5)*.35,1,(r()-.5)*.35).normalize(),.46*K,3.6*K,0);
    const m=new T.Mesh(b.geo(),RUIN);m.castShadow=m.receiveShadow=true;scene.add(m);out.push(m);cols.push([cx,cz,.5*K,y0+3.4*K])}
  // เศษซากโคนกำแพง
  const kinds=[[0,.23,.07,.13],[0,.14,.07,.12],[1,.44,.24,.30],[1,.26,.17,.22]],MT=[Y.brick,Y.sandstone],col=[0x9a5a3c,0xa89878];
  const chunk=(w,h,d,t,c,sd)=>{const g=new T.IcosahedronGeometry(.62,1),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const e=3.6,l=Math.pow(Math.abs(x)**e+Math.abs(y)**e+Math.abs(z)**e,1/e),k=.5/l*(1+noise(x*5+sd,y*5+z*7)*.20);p.setXYZ(i,x*k*w,y*k*h,z*k*d)}g.computeVertexNormals();const b=new B();b.add(g,c,{t,loss:0});return b.geo()};
  const GG=kinds.map((k,i)=>chunk(k[1],k[2],k[3],MT[k[0]],col[k[0]],i*3.1)),LS=kinds.map(()=>[]);
  for(const[x0,z0,R,nn,kd]of ruins){await tick();const r=rng(x0*3+z0*5|0);let c=0;for(let i=0;i<nn*7&&c<nn*DN;i++){const a=r()*TAU,d=Math.sqrt(r())*R,x=x0+Math.sin(a)*d,z=z0+Math.cos(a)*d,g=terrainH(x,z);if(g<.8||top(x,z)>g+.25)continue;let w=9;const a0=r()*TAU;for(let k=0;k<6;k++){const e=a0+k/6*TAU,t=SW.ray(x,g+.5,z,Math.sin(e),0,Math.cos(e),2.6);if(t<w)w=t}if(w>2.4||r()>Math.exp(-w*1.1)*1.5)continue;c++;
      const m=1+(r()*4|0);for(let k=0;k<m;k++){const X=x+(r()-.5)*.9*(k?1:0),Z=z+(r()-.5)*.9*(k?1:0),u=kd+(r()<.55?0:1),s=.7+r()*.75;LS[Math.min(3,u)].push([X,Math.max(terrainH(X,Z),0)+kinds[Math.min(3,u)][2]*s*.28,Z,(r()-.5)*.9,r()*TAU,(r()-.5)*.9,s])}}}
  LS.forEach((L,i)=>{if(!L.length)return;const C=new Map();for(const e of L){const k=(e[0]/90|0)+','+(e[2]/90|0);(C.get(k)||C.set(k,[]).get(k)).push(e)}for(const l of C.values()){const m=new T.InstancedMesh(GG[i],RUIN,l.length);l.forEach((e,j)=>{_e.set(e[3],e[4],e[5]);m.setMatrixAt(j,_m.compose(V(e[0],e[1],e[2]),_q.setFromEuler(_e),V(e[6],e[6],e[6])))});m.computeBoundingSphere();m.castShadow=m.receiveShadow=true;scene.add(m);out.push(m)}});
  return{m:out,n:LS.map(l=>l.length)}}
