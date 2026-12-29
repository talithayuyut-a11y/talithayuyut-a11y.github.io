// นกยางและเหยี่ยวดำ: ลำตัว คอ ปาก ขา ขนปีกเป็นซี่จริง ปีกกระพือสองท่อนในเชดเดอร์ ฝูงบิน และตัวที่เดินหากินริมน้ำบินหนีเมื่อเข้าใกล้
import * as T from './three.module.min.js';
import {G,terrainH} from './world.js';
const {sin,cos,abs,min,max,PI,random,hypot,atan2}=Math,TAU=PI*2;
function geo(fly,hawk=false){const p=[],n=[],c=[],w=[],I=[];const vt=(P,N,C,W=0)=>{p.push(...P);n.push(...N);c.push(...C);w.push(W);return p.length/3-1};
  const tube=(L,m=8)=>{const r=[];L.forEach(([x,y,z,R,C,ry=1],i)=>{const a=L[max(0,i-1)],b=L[min(L.length-1,i+1)],d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=hypot(...d)||1,t=d.map(v=>v/l),s=[1,0,0],u=[t[1]*s[2]-t[2]*s[1],t[2]*s[0]-t[0]*s[2],t[0]*s[1]-t[1]*s[0]],q=hypot(...u)||1;u[0]/=q;u[1]/=q;u[2]/=q;const o=[];for(let j=0;j<=m;j++){const h=j/m*TAU,A=cos(h),B=sin(h),N=[s[0]*A+u[0]*B,s[1]*A+u[1]*B,s[2]*A+u[2]*B];o.push(vt([x+N[0]*R,y+N[1]*R*ry,z+N[2]*R*ry],N,C))}r.push(o)});for(let i=0;i<r.length-1;i++)for(let j=0;j<m;j++)I.push(r[i][j],r[i+1][j],r[i][j+1],r[i][j+1],r[i+1][j],r[i+1][j+1])};
  const W=hawk?[.121,.077,.05]:[.86,.85,.79],S=hawk?[.032,.022,.019]:[.48,.52,.55],Y=[.75,.42,.06],K=[.025,.018,.012];
  // Narrow eye ring with a dark cornea on each side.
  const eye=(x,y,z)=>{
   const a=vt([x*1.07,y,z],[Math.sign(x),0,0],K);
   for(let i=0;i<=8;i++){
    const h=i*PI/4,q=vt([x,y+.009*sin(h),z+.009*cos(h)],[Math.sign(x),0,0],i===2?W:Y);
    if(i)I.push(a,q-1,q)
   }
  };
  if(hawk)tube([[0,0,-.35,.031,S],[0,.02,-.20,.078,W],[0,0,.03,.128,W],[0,.03,.18,.104,W],[0,.065,.25,.069,W],[0,.071,.31,.055,S],[0,.056,.35,.032,Y],[0,.046,.395,.017,K],[0,.018,.39,.002,K]],10);
  else if(fly)tube([[0,0,-.36,.012,S],[0,.01,-.24,.075,S],[0,.0,-.05,.115,W],[0,-.01,.12,.105,W],[0,.03,.24,.062,W],[0,.085,.27,.042,W],[0,.12,.20,.036,W],[0,.14,.24,.036,W],[0,.135,.31,.042,W],[0,.125,.36,.026,W],[0,.115,.39,.014,Y],[0,.10,.52,.003,Y]]);
  else tube([[0,.34,-.30,.012,S],[0,.39,-.20,.070,S],[0,.45,-.02,.110,W],[0,.52,.13,.085,W],[0,.60,.20,.046,W],[0,.70,.17,.032,W],[0,.82,.12,.027,W],[0,.90,.15,.030,W],[0,.915,.20,.036,W],[0,.905,.25,.022,W],[0,.90,.28,.012,Y],[0,.875,.41,.003,Y]]);
  for(const s of[-1,1]){
   if(hawk){
    eye(s*.060,.081,.302);
    tube([[s*.046,.081,.324,.009,S],[s*.062,.093,.298,.011,W],[s*.049,.089,.234,.002,S]],5);
    tube([[s*.037,-.06,-.024,.015,S],[s*.033,-.079,-.132,.011,Y],[s*.041,-.069,-.174,.005,K]],5);
    continue
   }
   // Paired nape filaments and narrow lores.
   if(fly)tube([[s*.016,.155,.293,.009,W],[s*.015,.18,.21,.006,W],[s*.024,.149,.112,.001,S]],4);
   else tube([[s*.013,.942,.203,.008,W],[s*.018,.963,.142,.006,W],[s*.019,.912,.055,.001,W]],4);
   if(fly)eye(s*.042,.139,.319);
   else{
    eye(s*.036,.92,.21);
    for(let i=-1;i<=1;i+=2)tube([[s*.045,.019,-.009,.006,K],[s*.045+i*.04,.008,.064,.002,K]],4);
    tube([[s*.045,.024,-.01,.006,K],[s*.048,.009,-.056,.003,K]],4);
   }
   if(fly)tube([[s*.03,-.05,-.20,.012,K],[s*.03,-.05,-.55,.008,K],[s*.03,-.06,-.66,.004,K]],5);else tube([[s*.04,.37,-.02,.020,K],[s*.045,.20,.02,.010,K],[s*.045,.02,-.01,.009,K],[s*.045,.012,.10,.004,K]],5)}
  // ปีก: ขนเป็นซี่ ขอบหลังหยัก
  for(const s of[-1,1]){if(fly){
    const N=14;
    for(let i=0;i<N;i++){
     const a=i/N,primary=Math.max(0,(a-.59)/.41);
     const x=.065+.87*a,z=.13+.11*sin(PI*a)-.14*a*a;
     const end=z-.32-.095*sin(a*3.2)-primary*.085;
     const y=.032+.04*sin(PI*a),drift=.032+.145*primary;
     const shade=hawk?(i>8?S:[.185,.117,.081]):[.73,.76,.76];
     const v=(X,Y,Z,col,tilt)=>vt([s*X,Y,Z],[0,1,tilt],col,X);
     const A=v(x,y,z,W,-.2),B=v(x+.078,y-.003,z-.015,shade,-.2);
     const C=v(x+drift*.55,y+.013,end+.125,shade,.1);
     const D=v(x+drift*.55+.076,y+.009,end+.134,shade,.1);
     const E=v(x+drift+.032,y-.026,end+(i%2)*.01,S,.26);
     I.push(A,C,B,B,C,D,C,E,D);
     // Layer of shorter coverts conceals gaps at the leading edge.
     const H=v(x+.048,y+.036,z-.145,shade,.05);
     I.push(A,H,B);
     const K=v(x+.036,y+.016,z-.029,hawk?[.23,.17,.12]:W,-.08);
     const L=v(x+drift*.59+.04,y+.015,end+.126,shade,.16);
     I.push(A,K,H,H,K,B,C,H,L,L,H,D);
    }
   }else for(let i=0;i<5;i++){const z=.10-i*.05,L=.34-i*.02,A=vt([s*(.085+.006*i),.50-.012*i,z],[s,.4,0],W),B=vt([s*(.112),.43-.01*i,z-.02],[s,.1,0],W),C=vt([s*.05,.40-.01*i,z-L],[s,.4,0],S),D=vt([s*.065,.36-.01*i,z-L+.03],[s,.1,0],S);I.push(A,B,C,B,D,C)}}
  for(let i=-2;i<=2;i++){const y=fly?.01:.35,z=fly?-.30:-.26,A=vt([i*.012,y,z],[0,1,0],W),B=vt([i*.030-.016,y-.01,z-.17-(hawk?.055*abs(i):0)],[0,1,0],S),C=vt([i*.030+.016,y-.01,z-.17-(hawk?.055*abs(i):0)],[0,1,0],S);I.push(A,B,C)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('aw',new T.Float32BufferAttribute(w,1));g.setIndex(I);return g}
const mat=()=>new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...G},vertexShader:`attribute vec3 color;attribute float aw;attribute vec4 ib;varying vec3 vC,vN,vV;varying float d;uniform float uTime;
 void main(){vec3 p=position,n=normal;float ph=uTime*ib.x+ib.y,s=sign(p.x),w=aw;
 float bob=ib.x>0.?-sin(ph-.4)*.046*ib.z:0.;
 p.y+=bob;
 if(w>.0){float a=(sin(ph)*.62+.12)*ib.z+(1.-ib.z)*.12+.43*ib.w,b=(sin(ph-.9)*.75-.10)*ib.z-(1.-ib.z)*.10;float x1=min(w,.48),x2=max(w-.48,0.);float k=abs(p.x)-w;p.x=s*(cos(a)*x1+cos(a+b)*x2+k);p.y+=sin(a)*x1+sin(a+b)*x2;p.z+=-max(0.,-cos(ph))*ib.z*x2*.35;float t=w>.48?a+b:a;n=normalize(vec3(-s*sin(t)*n.y,cos(t)*n.y,n.z));}
 else if(ib.x>0.){
   // Legs trail in flight and swing down before the egret touches water.
   if(position.z<-.35&&position.y<-.03){
     float q=ib.w*1.22;
     p.yz=mat2(cos(q),-sin(q),sin(q),cos(q))*(p.yz-vec2(-.05,-.2))+vec2(-.05,-.2);
   }
 }else{
   // Hinge the neck at the shoulder, leaving wading feet on the bed.
   float bend=ib.w*smoothstep(.48,.84,p.y);
   float sn=sin(bend),cs=cos(bend);
   p.yz=mat2(cs,sn,-sn,cs)*(p.yz-vec2(.52,.13))+vec2(.52,.13);
   n.yz=mat2(cs,sn,-sn,cs)*n.yz;
   if(position.y<.385){
    float gait=ib.z*sign(position.x),phase=ib.y;
    p.z+=sin(phase)*.094*gait*(1.-smoothstep(.025,.38,position.y));
    p.y+=max(0.,cos(phase)*gait)*.057*(1.-smoothstep(.04,.32,position.y));
   }
 }
 vC=color;vN=normalize(mat3(instanceMatrix)*n);vec4 W=instanceMatrix*vec4(p,1.);vec4 q=viewMatrix*W;vV=normalize(cameraPosition-W.xyz);d=-q.z;gl_Position=projectionMatrix*q;}`,
 fragmentShader:`uniform vec3 uHor,uZen,uSunDir,uSunGlow;uniform float uNight,uFog;varying vec3 vC,vN,vV;varying float d;void main(){vec3 n=normalize(vN);if(dot(n,vV)<0.)n=-n;float l=max(dot(n,uSunDir),0.),b=pow(max(dot(-vV,uSunDir),0.),3.)*.6;vec3 a=mix(uHor,uZen,.35+.35*n.y);vec3 c=vC*(a*.62+vec3(1.,.72,.52)*(l*.52+b*.8)*(1.-uNight*.85)+.02);float f=1.-exp(-d*d*uFog*uFog);gl_FragColor=vec4(mix(c,uHor,clamp(f,0.,1.)),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
const O=new T.Object3D();O.rotation.order='YXZ';
export class Fowl{
  constructor(scene,Q){const m=mat();this.N=28+14;const mk=(g,n)=>{const e=new T.InstancedMesh(g,m,n);e.geometry.setAttribute('ib',new T.InstancedBufferAttribute(new Float32Array(n*4),4));e.frustumCulled=false;scene.add(e);return e};this.F=mk(geo(1),this.N);this.H=mk(geo(1,true),14);this.S=mk(geo(0),14);this.g=[];this.t=0;
    for(const[cx,cz,k]of[[-20,205,5],[-665,120,5],[60,470,4]])for(let i=0;i<k;i++){let x=cx,z=cz;for(let j=0;j<24;j++){x=cx+(random()-.5)*46;z=cz+(random()-.5)*46;const h=terrainH(x,z);if(h>-.16&&h<3.5)break}this.g.push({x,z,hx:x,hz:z,a:random()*TAU,st:0,t:random()*9,s:.95+random()*.25,ph:random()*9})}}
  put(M,i,x,y,z,yaw,pit,rol,s,a,b,c,bend=0){O.position.set(x,y,z);O.rotation.set(pit,yaw,rol);O.scale.setScalar(s);O.updateMatrix();M.setMatrixAt(i,O.matrix);M.geometry.attributes.ib.setXYZW(i,a,b,c,bend)}
  update(dt,tm,P){this.t+=dt;const F=this.F,S=this.S;
    for(let i=0;i<42;i++){const g=i/14|0,k=i%14,cx=[-60,500,-640][g],cz=[330,500,60][g],sg=g%2?-1:1,an=tm*.055*sg+g*2-k*.028*sg,rr=130+g*30,s=k%2?1:-1,f=(k+1>>1)*2.6,gl=.5+.5*sin(tm*.33+k*.35+g*2);this.put(g===1?this.H:F,g===1?k:g===2?14+k:k,cx+cos(an)*(rr+s*f),58+g*16+sin(tm*.3+g)*8+sin(k*3)*1.2+sin(tm*.7+k)*.6,cz+sin(an)*(rr+s*f),-an+(sg<0?PI:0),-.03,sg*.16+sin(tm*.6+k)*.05,g===1?1.74:1.27,g===1?4.1:5.2+(k%3)*.4,k*.8,.09+.91*min(1,max(0,(gl-(g===1?.68:.22))/.24)))}
    this.g.forEach((b,i)=>{b.t+=dt;const d=hypot(P.x-b.x,P.z-b.z);let vis=1;if(b.st==0){const h=max(terrainH(b.x,b.z),-.16);if(d<13&&abs(P.y-h)<9){b.st=1;b.t=0;b.a=atan2(b.x-P.x,b.z-P.z)+(random()-.5);b.y=h+.4}else{if(b.t>b.w||!b.w){b.w=2+random()*5;b.t=0;b.k=random()<.45;b.a+=(random()-.5)*2}if(b.k){const nx=b.x+sin(b.a)*.32*dt,nz=b.z+cos(b.a)*.32*dt,q=terrainH(nx,nz);if(q>-.16&&q<4&&hypot(nx-b.hx,nz-b.hz)<16){b.x=nx;b.z=nz}else b.a+=2.2*dt}const pk=b.k?0:max(0,sin(b.t*1.7+b.ph))**6*.55;b.walk=(b.walk||0)+(b.k?dt*5.35:0);b.stride=(b.stride||0)+((b.k?1:0)-(b.stride||0))*min(1,dt*7);this.put(S,i,b.x,h,b.z,b.a,0,0,b.s,0,b.walk,b.stride,pk*1.95);vis=0}}
      if(b.st==1){const u=b.t;b.a+=sin(u*.5+b.ph)*.35*dt;const v=min(11,3+u*4);b.x+=sin(b.a)*v*dt;b.z+=cos(b.a)*v*dt;b.y+=(u<6?4.2:u<16?.3:-1)*dt*min(1,u*2);b.y=max(b.y,terrainH(b.x,b.z)+.48,.24);if(hypot(b.x-b.hx,b.z-b.hz)>150)b.a+=atan2(sin(atan2(b.hx-b.x,b.hz-b.z)-b.a),cos(atan2(b.hx-b.x,b.hz-b.z)-b.a))*1.5*dt;if(u>20&&hypot(P.x-b.hx,P.z-b.hz)>34){b.st=2;b.t=0;b.x0=b.x;b.y0=b.y;b.z0=b.z}}
      if(b.st==2){const D=hypot(b.hx-b.x,b.hz-b.z),h=max(terrainH(b.hx,b.hz),-.16)+.4;b.a+=atan2(sin(atan2(b.hx-b.x,b.hz-b.z)-b.a),cos(atan2(b.hx-b.x,b.hz-b.z)-b.a))*min(1,3*dt);// Ease into the landing and break off if a player crosses the approach.
        if(hypot(P.x-b.hx,P.z-b.hz)<12&&abs(P.y-h)<8&&D<11){b.st=1;b.t=0;b.a=atan2(b.x-P.x,b.z-P.z)}
        const v=min(10,.85+D*.68);b.x+=sin(b.a)*v*dt;b.z+=cos(b.a)*v*dt;b.y+=(h+min(D*.35,20)-b.y)*min(1,1.6*dt);b.y=max(b.y,terrainH(b.x,b.z)+.40);if(b.st===2&&D<.36&&abs(b.y-h)<.6){b.x=b.hx;b.z=b.hz;b.st=0;b.t=0;b.w=3;b.k=0}}
      if(vis){b.beat=(b.beat??b.ph)+dt*(b.st===1&&b.t<4?13:8);this.put(F,28+i,b.x,b.y,b.z,b.a,b.st==1?-.32*max(0,1-b.t/5):-.15*max(0,1-hypot(b.hx-b.x,b.hz-b.z)/4),sin(b.t*.5+b.ph)*.2*(b.st===2?min(1,hypot(b.hx-b.x,b.hz-b.z)/6):1),b.s*(1+.13*min(1,b.st===2?hypot(b.hx-b.x,b.hz-b.z)*.19:b.t)),8,b.beat-8*G.uTime.value,1,b.st===2?max(0,1-hypot(b.hx-b.x,b.hz-b.z)/6):b.st===1?max(0,1-b.t*1.7):0);this.put(S,i,0,-99,0,0,0,0,.001,0,0,0)}else this.put(F,28+i,0,-99,0,0,0,0,.001,0,0,0)});
    for(const M of[F,S,this.H]){M.instanceMatrix.needsUpdate=true;M.geometry.attributes.ib.needsUpdate=true}}
}
