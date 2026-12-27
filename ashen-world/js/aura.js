// เอฟเฟกต์ประจำตัวปีศาจ: ประกายไฟ เปลวจากรอยคุ ควัน แสงตา ปล่อยจากผิวจริงของตัว (ตามกระดูก) รวมเป็นหนึ่งดรอว์คอลต่อตัว คำนวณในการ์ดจอทั้งหมด
import * as T from './three.module.min.js';
import {G} from './world.js';
// ชนิด: 0 ประกาย 1 ควัน 2 แสงฟุ้ง(ตา) 3 เปลวไฟ 4 หยด 5 เงาดำขอบเรือง
// รายการ: [ชนิด, แหล่ง(0 รอยคุ 1 ตา 2 หลัง 3 ช่วงล่าง), จำนวน, ขนาด, อายุ(วิ), ระยะลอย]
const ST={
 wolf:{c:[0xffd27a,0xff6a12,0x7a1602],s:[.17,.16,.16],k:[[6,0,16,.062,1,0],[3,0,34,.085,.80,.13],[0,0,26,.0085,1.7,.75],[0,2,14,.0075,2.2,.95],[1,2,14,.23,3.2,.66],[1,0,5,.15,2.4,.5],[2,1,2,.060,1,0]]},
 horn:{c:[0xffd890,0xff5a10,0x701002],s:[.13,.11,.11],k:[[6,0,12,.055,1,0],[3,0,26,.075,.8,.10],[0,0,24,.0105,1.8,.9],[0,3,12,.009,2.0,.7],[1,2,12,.26,3.0,.70],[2,1,2,.10,1,0]]},
 brute:{c:[0xffe09a,0xff6a18,0x7a1602],s:[.12,.11,.11],k:[[6,0,14,.060,1,0],[3,0,24,.075,.8,.10],[0,0,22,.011,1.7,.85],[4,0,8,.013,1.1,.8],[1,2,10,.27,2.8,.65],[2,1,2,.08,1,0]]},
 ogre:{c:[0xfff2a0,0xb8d028,0x3a5a08],s:[.30,.36,.12],k:[[4,0,16,.013,1.2,.8],[1,2,10,.26,3.2,.36],[1,3,8,.22,2.8,.22],[0,0,10,.008,2.4,.35],[2,1,2,.07,1,0]]},
 fiend:{c:[0xe0c0ff,0x8a30ff,0x240660],s:[.05,.03,.09],k:[[5,3,16,.21,1.9,-.34],[5,2,10,.22,2.3,.34],[0,0,16,.0085,2.0,.6],[2,1,2,.085,1,0]]},
 king:{c:[0xffe2a8,0x9a4ad0,0x2a1038],s:[.10,.05,.09],k:[[5,3,14,.22,2.3,-.26],[1,2,9,.24,3.0,.46],[0,2,14,.008,2.4,.7],[2,0,2,.024,1,0]]},
 guard:{c:[0xffd890,0xff8a2a,0x702002],s:[.17,.16,.15],k:[[2,1,2,.042,1,0],[0,2,8,.0075,2.2,.6],[1,3,6,.19,2.6,.30]]}};
const VS=`#include <common>
#include <skinning_pars_vertex>
attribute vec3 aD;attribute vec4 aS;attribute vec4 aL;uniform float uT,uH,uK,uS;uniform vec3 uV;varying vec2 u;varying vec4 q;varying vec2 z;
void main(){vec3 transformed=position;vec3 objectNormal=aD;
#include <skinbase_vertex>
#include <skinning_vertex>
#include <skinnormal_vertex>
 vec4 w=modelMatrix*vec4(transformed,1.);vec3 n=normalize(mat3(modelMatrix)*objectNormal);float ty=aS.y,sd=aS.x,lf=aL.y*(ty<.5?1.:mix(1.,.8,uH)),t=ty>1.5&&ty<2.5||ty>5.5?0.:fract(uT/lf+sd*7.13),cy=floor(uT/lf+sd*7.13),h=fract(sin(sd*91.7+cy*13.1)*437.5);u=uv*2.-1.;z=vec2(sd*3.7+cy*.31,sd);
 float S=uS*aL.x,a=1.;vec3 up=vec3(0.,1.,0.),R=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),U=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]),F=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);
 vec3 c=vec3(sin(uT*1.9+sd*40.)+sin(uT*3.7+sd*17.),0.,cos(uT*2.3+sd*31.)+sin(uT*4.1+sd*9.))*.5;
 if(ty<.5){w.xyz+=n*uS*(.02+.10*t)+up*uS*aL.z*(t*.55+t*t*.45)*(.6+.8*h)+c*uS*.10*t-uV*t*lf*.55;S*=(1.-.65*t)*(.55+.9*h);a=smoothstep(0.,.06,t)*(1.-t)*(.55+.45*sin(uT*(17.+9.*h)+sd*50.));}
 else if(ty<1.5||(ty>4.5&&ty<5.5)){w.xyz+=n*uS*(.02+.05*t)+up*uS*aL.z*t*(.7+.6*h)+c*uS*.07*t-uV*t*lf*.60;S*=.35+1.05*pow(t,.6);a=smoothstep(0.,.22,t)*smoothstep(1.,.35,t);float r=sd*6.3+uT*(h-.5)*.6;u=mat2(cos(r),-sin(r),sin(r),cos(r))*u;}
 else if(ty>5.5){w.xyz+=n*uS*.030+F*uS*.02;S*=.9+.25*sin(uT*1.7+sd*30.);a=(.45+.55*sin(uT*2.3+sd*44.)*sin(uT*1.1+sd*13.))*(.6+.9*(uK-1.));}
 else if(ty<2.5){w.xyz+=F*uS*.03+n*uS*.012;S*=(.85+.15*sin(uT*5.+sd*9.)+.10*sin(uT*13.))*(.8+.45*uK);a=.75+.25*uK;}
 else if(ty<3.5){a=smoothstep(0.,.15,t)*smoothstep(1.,.45,t);w.xyz+=n*uS*.006+(up*(uv.y*aL.z*(.40+.5*h)*(1.+.9*(uK-1.))+t*.03)-uV*.05*uv.y*uv.y+c*.03*uv.y*uv.y)*uS;w.xyz+=R*(uv.x-.5)*S*(.62+.4*h)*(1.-.35*uv.y);u=vec2(uv.x*2.-1.,uv.y);S=0.;}
 else{w.xyz+=n*uS*.012;float f=max(0.,t-.35)/.65;w.y-=uS*aL.z*f*f;S*=(.5+.8*smoothstep(0.,.35,t))*(.7+.6*h);a=smoothstep(0.,.1,t)*smoothstep(1.,.9,t);}
 float yk=ty>3.5&&ty<4.5?1.35:1.;w.xyz+=R*(uv.x*2.-1.)*S+U*(uv.y*2.-1.)*S*yk;q=vec4(ty,t,a,h);gl_Position=projectionMatrix*viewMatrix*w;}`;
const FS=`uniform vec3 c0,c1,c2,cs,uL;uniform float uT,uK,uA;uniform sampler2D uN;varying vec2 u;varying vec4 q;varying vec2 z;
void main(){float ty=q.x,d=length(u);vec4 o=vec4(0.);
 if(ty<.5){if(d>1.)discard;float k=exp(-d*d*4.);o.rgb=(mix(c1,c0,smoothstep(.25,.9,k))*k*3.4+c1*.10*(1.-d))*q.z*(1.-.55*q.y);}
 else if(ty<1.5||(ty>4.5&&ty<5.5)){if(d>1.)discard;vec2 wv=(texture2D(uN,u*.05+z*2.3+uT*.012).rg-.5)*.55;vec2 uu=u+wv;float dd=length(uu*vec2(1.15,.9)),n=texture2D(uN,uu*.085+z*.7+vec2(0.,-uT*.018)).r*.68+texture2D(uN,uu*.19+z*1.9-vec2(uT*.015,uT*.03)).g*.32,m=smoothstep(1.,.05,dd)*smoothstep(1.,.75,d),e=smoothstep(.16+.30*q.y,.95,m*(.35+1.25*n));
  if(ty<2.){float a=e*q.z*.30;vec3 l=cs*(.22+uL*.85);l+=c1*.16*pow(1.-q.y,4.)*m;o=vec4(l*a,a);}
  else{float a=e*q.z*.70,r=n*n*m*(1.-.6*e);o=vec4(cs*.30*a+c1*(e*.05+r*.17)*q.z*(1.-.5*q.y),a);}}
 else if(ty>5.5){if(d>1.)discard;o.rgb=c1*pow(1.-d,2.4)*q.z*.55;}
 else if(ty<2.5){if(d>1.)discard;float k=pow(1.-d,3.2);float st=exp(-abs(u.y)*17.)*pow(1.-abs(u.x),3.)*.42;o.rgb=(c1*k*.30+c1*st*.55)*q.z*(.35+.65*(uK-1.)+.25);}
 else if(ty<3.5){float n=texture2D(uN,vec2(u.x*.045+z.x,u.y*.085-uT*.20+z.y*3.)).r*.62+texture2D(uN,vec2(u.x*.11+z.y*5.,u.y*.17-uT*.36)).g*.38;float x=abs(u.x+(n-.5)*1.5*u.y+.16*sin(u.y*5.-uT*7.+z.x*20.)*u.y),w_=mix(.50,.72,smoothstep(0.,.25,u.y))*(1.-pow(u.y,1.4)*.92),b=smoothstep(w_,w_*.05,x)*smoothstep(0.,.14,u.y)*smoothstep(1.,.55,u.y),f=smoothstep(.10,.85,b*(.40+1.15*n));o.rgb=(c2*smoothstep(0.,.4,f)*.8+c1*f*f*1.15+c0*pow(f,5.)*.55)*q.z*(.16+.62*(uK-1.));o.a=f*q.z*.10*uK;}
 else{vec2 p=vec2(u.x,u.y);p.x/=mix(1.,.35,smoothstep(-.2,1.,u.y));float r=length(p);if(r>1.)discard;float g=sqrt(1.-r*r);vec3 c=mix(c1,c0,pow(g,3.)*.5)*(.35+.75*g)+pow(max(0.,dot(normalize(vec3(u,g+.2)),normalize(vec3(-.4,.6,.7)))),40.)*1.2;float a=smoothstep(1.,.8,r)*q.z;o=vec4(c*a*(.5+.5*uL),a*.9);}
 o*=uA;gl_FragColor=o;
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
const lin=h=>{const c=new T.Color(h);return new T.Vector3(c.r,c.g,c.b)},v=new T.Vector3();
export class Aura{
  // a = Actor, Q = ระดับภาพ
  constructor(a,Q=2){const f=a.a.d.fx,S=ST[a.name];this.a=a;if(!f||!S)return;const of=[0,f.n[0],f.n[0]+f.n[1],f.n[0]+f.n[1]+f.n[2]],L=[];const m=Q>1?1:Q>0?.7:.45;
    for(const[ty,sr,n,sz,li,up]of S.k){const N=f.n[sr];if(!N)continue;const k=ty==2?Math.min(n,N):Math.max(1,Math.round(n*m));for(let i=0;i<k;i++)L.push([of[sr]+i%N,ty,sz,li*(.8+.4*Math.random()),up])}
    const n=L.length,A=(s,C=Float32Array)=>new C(n*4*s),P=A(3),D=A(3),J=A(4,Uint8Array),W=A(4,Uint8Array),U=A(2),s=A(4),l=A(4),I=new Uint16Array(n*6);
    L.sort((x,y)=>(y[1]==1||y[1]==5)-(x[1]==1||x[1]==5));
    L.forEach(([i,ty,sz,li,up],e)=>{const sd=Math.random();for(let c=0;c<4;c++){const o=e*4+c;for(let k=0;k<3;k++){P[o*3+k]=f.p[i*3+k];D[o*3+k]=f.d[i*3+k]}for(let k=0;k<4;k++){J[o*4+k]=f.j[i*4+k];W[o*4+k]=f.w[i*4+k]}U[o*2]=c&1;U[o*2+1]=c>>1;s.set([sd,ty,0,0],o*4);l.set([sz,li,up,0],o*4)}const b=e*4;I.set([b,b+1,b+2,b+2,b+1,b+3],e*6)});
    const g=new T.BufferGeometry(),B=(k,x,s,z)=>g.setAttribute(k,new T.BufferAttribute(x,s,z));B('position',P,3);B('aD',D,3);B('uv',U,2);B('skinIndex',J,4);B('skinWeight',W,4,true);B('aS',s,4);B('aL',l,4);g.setIndex(new T.BufferAttribute(I,1));
    this.u={uT:G.uTime,uN:G.uNoise,uL:{value:new T.Vector3(.5,.5,.5)},uH:{value:0},uK:{value:1},uA:{value:1},uS:{value:a.sc},uV:{value:new T.Vector3()},c0:{value:lin(S.c[0])},c1:{value:lin(S.c[1])},c2:{value:lin(S.c[2])},cs:{value:new T.Vector3(...S.s)}};
    const M=new T.ShaderMaterial({uniforms:this.u,vertexShader:VS,fragmentShader:FS,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation});
    const o=this.m=new T.SkinnedMesh(g,M);o.bind(a.sk,new T.Matrix4());o.frustumCulled=true;o.boundingSphere=new T.Sphere(new T.Vector3(0,1.1,0),3.6);o.castShadow=o.receiveShadow=false;o.renderOrder=6;a.root.add(o);this.p=new T.Vector3();this.i=0}
  // on = มองเห็นและใกล้พอ, hot 0..1 = กำลังง้างหรือโจมตี
  tick(dt,on,hot=0,dead=0,sun){const m=this.m;if(!m)return;m.visible=on&&dead<.98;if(!m.visible){this.i=0;return}this.a.g.getWorldPosition(v);if(!this.i||this.p.distanceToSquared(v)>9){this.i=1;this.p.copy(v)}
    const V=this.u.uV.value,k=Math.min(1,dt*7);V.x+=((v.x-this.p.x)/Math.max(dt,.004)-V.x)*k;V.z+=((v.z-this.p.z)/Math.max(dt,.004)-V.z)*k;this.p.copy(v);this.u.uH.value+=(hot-this.u.uH.value)*Math.min(1,dt*5);this.u.uK.value=1+this.u.uH.value*1.1;this.u.uA.value=1-dead;if(sun){const E=G.fxE;this.u.uL.value.set(E.amb[0]+E.sun[0]*.35,E.amb[1]+E.sun[1]*.35,E.amb[2]+E.sun[2]*.35)}}
  dispose(){const m=this.m;if(m){m.removeFromParent();m.geometry.dispose();m.material.dispose()}}
}
