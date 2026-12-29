// วัสดุ PBR ร่วมของทั้งโลก: พื้นผิว 11 ชั้น แสงสะท้อนจากฟ้า โทนภาพ และโพสต์โปรเซส
import * as T from './three.module.min.js';
import {LMFN} from './light.js';
import {LITE,pic,drop,once} from './lite.js';
import {G} from './world.js';
// แสงจากสกิลและกองไฟ (พิกัดกล้อง) ส่องวัสดุทุกชนิด
export const XL=`{vec3 xd_=uXv.xyz+vViewPosition;float xl_=length(xd_),xa_=smoothstep(uXv.w*2.4,uXv.w*.7,xl_)/(1.+pow(xl_/max(uXv.w*.34,.1),2.));reflectedLight.directDiffuse+=uXk*xa_*(.25+.75*max(dot(normal,xd_/max(xl_,.01)),0.))*diffuseColor.rgb;}`;
const XL2=`for(int i_=0;i_<2;i_++){vec4 xv_=uXv2[i_];if(xv_.w<=0.)continue;vec3 xd_=xv_.xyz+vViewPosition;float xl_=length(xd_),xa_=smoothstep(xv_.w*2.4,xv_.w*.7,xl_)/(1.+pow(xl_/max(xv_.w*.34,.1),2.));reflectedLight.directDiffuse+=uXk2[i_]*xa_*(.25+.75*max(dot(normal,xd_/max(xl_,.01)),0.))*diffuseColor.rgb;}`;
export const LAY={none:0,grass:1,dirt:2,rock:3,sand:4,snow:5,wood:6,tile:7,plaster:8,stone:9,cloth:10,bark:11,metal:12,brick:13,sandstone:14,timber:15,barrel:16,corr:17,concrete:18,laterite:19,paver:20,steel:21,gilt:22,glass:30,hole:31,louvre:32,panel:33,vent:34};
const NL=23;let S=512;let QL=0; // QL = ระดับภาพ (Post ตั้งให้ตอนเริ่ม)
// แผ่นอาคาร 4x4 (ba/bn/bh.webp) → ชั้นในอาร์เรย์ (5..12 แทนของเดิม, 13+ ของใหม่)
const BT=[5,6,7,8,11,12,13,14,15,16,17,18,19,20,21,22];
// ---------- โทนภาพ (ทำในวัสดุเลย เพื่อให้หมอก/ฟ้า/น้ำ ใช้สีจอเดียวกัน) ----------
T.ShaderChunk.tonemapping_fragment=`{vec3 c_=max(gl_FragColor.rgb,0.)*1.75;
 c_=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c_;vec3 a_=c_*(c_+.0245786)-.000090537,b_=c_*(.983729*c_+.432951)+.238081;
 c_=clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a_/b_),0.,1.);gl_FragColor.rgb=mix(c_*12.92,1.055*pow(c_,vec3(1./2.4))-.055,step(.0031308,c_));}`;
T.ShaderChunk.colorspace_fragment='';
const img=pic;
export async function loadTex(prog){S=LITE?256:QL>1?512:384;const c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true});c.width=c.height=S;x.imageSmoothingQuality='high';
  // ทีละแผ่น ทีละช่อง: ภาพที่คลายแล้วค้างอยู่ในเครื่องครั้งละแผ่นเดียว
  const px=async([u,v])=>{const o=new Uint8Array(S*S*NL*4),N=S*S*4;let i=await img(u);for(let l=0;l<13;l++){x.clearRect(0,0,S,S);x.drawImage(i,0,l*512,512,512,0,0,S,S);o.set(x.getImageData(0,0,S,S).data,l*N)}drop(i);prog();await W_();
    i=await img(v);BT.forEach((l,k)=>{x.clearRect(0,0,S,S);x.drawImage(i,k%4*512,(k>>2)*512,512,512,0,0,S,S);o.set(x.getImageData(0,0,S,S).data,l*N)});drop(i);await W_();return o};
  const a=await px(['tex/a.webp','tex/ba.webp']);let h=await px(['tex/h.webp','tex/bh.webp']);const mean=[];
  for(let l=0;l<NL;l++){const m=[0,0,0];let c=0;for(let i=0;i<S*S;i+=13){const o=(l*S*S+i)*4;for(let q=0;q<3;q++)m[q]+=(a[o+q]/255)**2.2;c++}mean.push(new T.Vector3(m[0]/c,m[1]/c,m[2]/c))}
  for(let i=0;i<a.length;i+=4){a[i+3]=h[i]}h=null;const n=await px(['tex/n.webp','tex/bn.webp']);
  const mk=d=>{const t=once(new T.DataArrayTexture(d,S,S,NL),0);t.format=T.RGBAFormat;t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t};
  await hero(prog);G.uXv2={value:[new T.Vector4(0,-999,0,0),new T.Vector4(0,-999,0,0)]};G.uXk2={value:[new T.Color(0,0,0),new T.Color(0,0,0)]};G.uA={value:mk(a)};G.uB={value:mk(n)};G.uMean={value:mean};{const i=await img('tex/cd.webp');c.width=S;c.height=S*4;x.drawImage(i,0,0,512,2048,0,0,S,S*4);drop(i);const t=once(new T.DataArrayTexture(new Uint8Array(x.getImageData(0,0,S,S*4).data.buffer),S,S,4),0);c.width=c.height=0;t.format=T.RGBAFormat;t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;G.uCD={value:t}}}

// วัสดุสแกนจากของจริง (Poly Haven, CC0): 0 อิฐเก่า 1 ปูนตำขึ้นรา 2 หินก้อน 3 หินทราย 4 ศิลาแลง 5 ลานหิน 6 ปูนเมือง 7 ไม้ 8 มอส 9 เปลือกไม้ 10 ถนน
const HN=11;
async function hero(prog){const Z=LITE?320:QL>1?1024:512,sm=Z<=640,F=sm?640:1024,c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true});c.width=c.height=Z;x.imageSmoothingQuality='high';
  const a=new Uint8Array(Z*Z*4*HN),b=new Uint8Array(Z*Z*4*HN),mean=[],each=async(n,f)=>{const i=await img('tex/'+n+(sm?'s':'')+'.webp');for(let l=0;l<HN;l++){x.drawImage(i,l%4*F,(l>>2)*F,F,F,0,0,Z,Z);f(x.getImageData(0,0,Z,Z).data,l*Z*Z*4);await W_()}drop(i)};
  await each('ea',(d,o)=>{a.set(d,o);const m=[0,0,0];let n=0;for(let i=0;i<d.length;i+=52){for(let q=0;q<3;q++)m[q]+=(d[i+q]/255)**2.2;n++}mean.push(new T.Vector3(m[0]/n,m[1]/n,m[2]/n))});await each('eb',(d,o)=>b.set(d,o));await each('ec',(k,o)=>{for(let i=0;i<k.length;i+=4){a[o+i+3]=k[i];b[o+i+3]=k[i+1]}});c.width=c.height=0;prog();
  const mk=d=>{const t=once(new T.DataArrayTexture(d,Z,Z,HN),0);t.format=T.RGBAFormat;t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=QL>1?8:4;t.needsUpdate=true;return t};G.uE={value:mk(a)};G.uF={value:mk(b)};G.uME={value:mean}}
const W_=()=>new Promise(r=>setTimeout(r));

export const ENV=`uniform vec3 uZen,uHor;uniform highp sampler2DArray uE,uF;uniform vec3 uME[${HN}];uniform highp sampler2DArray uA,uB;uniform vec3 uMean[${NL}];uniform vec4 uXv;uniform vec3 uXk;uniform vec4 uXv2[2];uniform vec3 uXk2[2];
 vec3 envC(vec3 d,float r){vec3 c=mix(uHor,uZen,1.-exp(-max(d.y,0.)*3.4));c=mix(c,mix(uHor,uZen,.4),r*.7);float s=max(dot(d,uSunDir),0.);c+=uSunGlow*(pow(s,mix(60.,5.,r))*.6);c=mix(c,uHor*vec3(.42,.43,.36),smoothstep(.05+r*.4,-.12-r*.4,d.y));return pow(c,vec3(2.2));}
 vec3 tint_(vec4 a,int l){return pow(a.rgb,vec3(2.2))/uMean[l];}vec3 tinE_(vec4 a,int l){return pow(a.rgb,vec3(2.2))/uME[l];}`;
export const SPEC=`#include <lights_fragment_end>
${XL}
${XL2}
 {vec3 r_=inverseTransformDirection(reflect(-geometryViewDir,geometryNormal),viewMatrix);float nv_=saturate(dot(geometryNormal,geometryViewDir));vec3 F_=material.specularColor+(max(vec3(1.-material.roughness),material.specularColor)-material.specularColor)*pow(1.-nv_,5.);
 float so_=clamp(pow(nv_+AO_,exp2(-16.*material.roughness-1.))-1.+AO_,0.,1.);reflectedLight.indirectSpecular+=envC(r_,material.roughness)*F_*mix(1.,.45,material.roughness)*so_*mix(1.,lm_.y*(.45+.55*lm_.x),.85);reflectedLight.indirectDiffuse*=AO_;}`;
export function std(par,key,fn){const m=new T.MeshStandardMaterial({roughness:.9,metalness:0,...par});m.onBeforeCompile=s=>{Object.assign(s.uniforms,G);
  s.fragmentShader=s.fragmentShader.replace('#include <fog_pars_fragment>','#include <fog_pars_fragment>\n'+ENV+'\nfloat AO_=1.;').replace('#include <lights_fragment_end>',SPEC);fn&&fn(s)};m.customProgramCacheKey=()=>key;return m}

// ใส่แสงสะท้อนฟ้าให้วัสดุของโมเดลที่นำเข้า
export function addEnv(m){m.onBeforeCompile=s=>{Object.assign(s.uniforms,G);s.fragmentShader=s.fragmentShader.replace('#include <fog_pars_fragment>','#include <fog_pars_fragment>\n'+ENV+'\nfloat AO_=1.;').replace('#include <lights_fragment_end>',SPEC)};m.customProgramCacheKey=()=>'glb'}
// วัสดุสิ่งของ: ชั้นพื้นผิวเก็บใน aM, uv จริงเป็นเมตรใน aU
// aM = (ชั้น, รหัสสุ่ม/จำนวนช่อง) · aB = เงาซอก, ผิวหลุดร่อน, คราบน้ำไหล (0..1) · aF = พิกัดบนหน้า x,y กับครึ่งขนาด (หน่วย 64 ม., 0 = ไม่มีขอบ)
const PROPF=`
 vec3 pn_(vec3 N,vec2 uv,vec2 t){vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 s0=dFdx(uv),s1=dFdy(uv);vec3 q1p=cross(q1,N),q0p=cross(N,q0),tg=q1p*s0.x+q0p*s1.x,bt=q1p*s0.y+q0p*s1.y;float d=max(dot(tg,tg),dot(bt,bt));float k=d<=0.?0.:inversesqrt(d);return normalize(tg*k*t.x+bt*k*t.y+N);}
 const int EM_[21]=int[21](-1,-1,-1,-1,-1,-1,7,-1,1,2,-1,9,-1,0,3,-1,-1,-1,6,4,-1);
 float h1_(float n){return fract(sin(n*91.345+7.1)*47453.5);}
 // ห้องหลังหน้าต่าง: ยิงแสงเข้ากล่องห้องจริงในเชดเดอร์ (ไม่มีโพลิกอน)
 vec3 room_(vec2 p,vec2 h,vec3 v,float s,float shop,float night,float on){float hw=max(h.x+.35,1.5),y0=shop>.5?-h.y-.02:-h.y-.95,y1=h.y+(shop>.5?.25:.4),D=shop>.5?5.2:3.4;v.z=max(v.z,.02);v.x+=v.x<0.?-1e-4:1e-4;v.y+=v.y<0.?-1e-4:1e-4;
  float tx=((v.x>0.?hw:-hw)-p.x)/v.x,ty=((v.y>0.?y1:y0)-p.y)/v.y,tz=D/v.z,t=min(tx,min(ty,tz));vec3 q=vec3(p,0.)+v*t;float yy=q.y-y0,r1=h1_(s*13.),r2=h1_(s*29.+3.);
  vec3 wl=mix(mix(vec3(.46,.42,.30),vec3(.24,.36,.33),step(.4,r1)),vec3(.42,.30,.25),step(.75,r1)),c=wl;c*=mix(.62,1.,smoothstep(1.0,1.04,yy));
  if(t==ty)c=v.y>0.?vec3(.40,.38,.33):vec3(.16,.10,.07)*(.7+.5*step(.5,fract(q.x*1.6+floor(q.z*1.6)*.5)));
  else{vec2 g=t==tz?q.xy:vec2(q.z*1.1,q.y);
   if(shop>.5){vec2 k=vec2(g.x*(5.+3.*r1),yy*2.7);float ro=floor(k.y),hs=h1_(floor(k.x)+ro*7.3+s*31.),sh=step(1.,k.y)*step(k.y,6.);vec3 gd=mix(vec3(.30,.15,.10),mix(vec3(.36,.29,.17),vec3(.17,.21,.20),step(.6,hs)),step(.3,hs))*(.35+.75*h1_(hs*77.));{float jx=fract(k.x),jy=fract(k.y);gd*=step(jy,.40+hs*.42)*smoothstep(.04,.12,jx)*smoothstep(1.,.9,jx)*(.45+.75*sin(3.14*jx))*mix(1.,.35,smoothstep(.25,.85,jy));gd=mix(gd,vec3(.34,.31,.24)*(.5+.5*sin(3.14*jx)),step(.75,h1_(hs*9.))*step(.12,jy)*step(jy,.3)*step(.02,gd.r));}c=mix(c,mix(vec3(.105,.068,.045)*mix(1.,.4,smoothstep(.1,.5,fract(k.y))),gd,step(.10,fract(k.y))*step(.012,gd.r)),sh);}
   else{vec2 fr=abs(vec2(g.x-(r1-.5)*1.8,yy-1.75))-vec2(.34,.26);c=mix(c,vec3(.16,.09,.05),step(max(fr.x,fr.y),0.));c=mix(c,vec3(.45,.40,.30)*(.5+r2),step(max(fr.x,fr.y),-.045));vec2 cb=abs(vec2(g.x+(r2-.5)*2.6,yy-.95))-vec2(.48,.95);c=mix(c,vec3(.15,.085,.045)*(.8+.4*step(.02,abs(cb.x+.48))),step(max(cb.x,cb.y),0.));}}
  vec3 lp=vec3((r2-.5)*.8,y1-.28,D*.45),d=q-lp;float ld=1./(.55+dot(d,d)*.42);float lit=step(shop>.5?.36:.60,h1_(s*53.+.7));lit=max(lit,on)*night;
  vec3 lc=mix(vec3(1.,.62,.28),vec3(.78,.93,.86),step(.78,r2));float dy=exp(-q.z*(shop>.5?.42:.75))*(1.-night*.95)*(shop>.5?1.7:1.);vec3 o=c*(lc*ld*lit*3.1+dy*.34*(.35+uHor)+.012*(.3+uHor));
  if(shop<.5){float cu=h.x*(.35+.75*r1),ed=h.x-abs(p.x);float k=step(ed,h.x-cu*.9)*step(.25,r2);float fo=.72+.28*sin(p.x*62.+sin(p.y*3.+s*9.)*.8);vec3 cc=mix(vec3(.50,.45,.34),vec3(.34,.13,.10),step(.6,r1))*fo;o=mix(o,cc*(lc*lit*.62+(1.-night*.95)*.20*(.4+uHor)),k*.92);}
  return o;}`;
export function propMat(par={},key='prop'){const gr=!par.emissive,ru=key=='ruin';return std({vertexColors:true,side:T.DoubleSide,...par},gr?key:key+'_ng',s=>{
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aM,aU;attribute vec4 aB,aF;flat varying vec2 vM;varying vec2 vU;varying vec3 vWP;varying vec3 vB;varying vec4 vF;').replace('#include <begin_vertex>',`#include <begin_vertex>
   vM=aM;vU=aU;vB=aB.xyz;vF=aF*64.;{vec4 w_=vec4(transformed,1.);
   #ifdef USE_INSTANCING
   w_=instanceMatrix*w_;
   #endif
   vWP=(modelMatrix*w_).xyz;}`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nflat varying vec2 vM;varying vec2 vU;varying vec3 vWP;varying vec3 vB;varying vec4 vF;uniform sampler2D uNoise;uniform float uNight;'+(gr?'uniform highp sampler2D uH;\n#define GRIME_':'')+(ru?'\n#define RUIN_':'')+(QL?'\n#define FINE_\n#define PARA_':''))
  .replace('float AO_=1.;','float AO_=1.;'+PROPF)
  .replace('#include <color_fragment>',`vec3 vc=vColor.rgb,em_=vec3(0.);float mt_=0.,ro_=.62;vec2 tn_=vec2(0.),en_=vec2(0.);int L_=int(vM.x+.5);
   int l_=L_>=30?(L_<32?21:L_==34?16:13):L_==12?7:L_>12?L_-2:max(L_-1,0);vec4 a_=texture(uA,vec3(vU,float(l_))),b_=texture(uB,vec3(vU,float(l_)));
   vec3 nw_=inverseTransformDirection(normalize(vNormal),viewMatrix);float fw_=length(fwidth(vWP)),box_=step(.0001,vF.z);
   vec2 wu_=vec2(box_>.5?(abs(nw_.x)>abs(nw_.z)?vWP.z:vWP.x):vWP.x*.8+vWP.z*.77,abs(nw_.y)>.75?vWP.z*.9:vWP.y);int E_=L_<21?EM_[L_]:-1;vec3 alb_=vec3(0.);
   vec2 vE=vU;if((E_>=0&&E_<5)&&nw_.y>.8){E_=5;vE=vWP.xz*.42;}if(E_>=0){vec2 hx=dFdx(vE),hy=dFdy(vE),uu=vE;float near_=clamp(1.7-length(vViewPosition)*.11,0.,1.);
    #ifdef PARA_
    if(near_>.01){vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition),N=normalize(vNormal),c1=cross(q1,N),c0=cross(N,q0);vec3 tg=c1*hx.x+c0*hy.x,bt=c1*hx.y+c0*hy.y;float iv=1./max(sqrt(max(dot(tg,tg),dot(bt,bt))),1e-6);vec3 V=normalize(vViewPosition);vec2 vt=vec2(dot(tg,V),dot(bt,V))*iv/max(abs(dot(N,V)),.38);float sc=(E_==0?.017:E_==1?.007:.013)*near_;for(int k=0;k<3;k++){float hh=textureGrad(uE,vec3(uu,float(E_)),hx,hy).a;uu=vE+vt*(hh-.72)*sc;}}
    #endif
    a_=textureGrad(uE,vec3(uu,float(E_)),hx,hy);b_=textureGrad(uF,vec3(uu,float(E_)),hx,hy);
    float m_=texture2D(uNoise,vU*.09+.2).r+(texture2D(uNoise,vU*.31).g-.5)*.3;if(m_>.42&&E_!=7){vec2 u2=uu+vec2(.391,E_==0?.5:E_==2?.2:E_==3?.25:.37);vec4 a2=textureGrad(uE,vec3(u2,float(E_)),hx,hy),b2=textureGrad(uF,vec3(u2,float(E_)),hx,hy);float k=smoothstep(-.10,.10,(m_-.55)*1.6+(a2.a-a_.a)*.30);a_=mix(a_,a2,k);b_=mix(b_,b2,k);}
    alb_=pow(a_.rgb,vec3(2.2));}


   if(box_<.5&&L_<30)wu_=vU*(L_==9?2.38:L_==13||L_==6?2.:2.77);
   if(L_>0){float w1=texture2D(uNoise,vWP.xz*.031+vWP.y*.043).r,w2=texture2D(uNoise,vWP.xz*.17+vWP.y*.21).g;vec4 gr_=texture(uA,vec3(wu_*vec2(.23,.16)+.13,21.));vec2 bu=wu_*vec2(.5,.5),bx=dFdx(bu),by=dFdy(bu);float up_=smoothstep(.45,.85,nw_.y),vt_=1.-abs(nw_.y),q_=mix(gr_.g,w2,.35);
    #ifdef FINE_
    {vec2 u4=wu_*vec2(1.13,.97)+.37;q_+=(textureGrad(uA,vec3(u4,21.),dFdx(u4),dFdy(u4)).g-.5)*.20;}
    #endif
    // ขอบคมถูกลบมุมและบิ่น
    float wr_=0.;if(box_>.5&&L_<30&&L_!=10){vec2 d=vF.zw-abs(vF.xy),w=fwidth(vF.xy);float R=L_==12||L_==21||L_==17?.012:.026;vec2 r=max(vec2(R),w*1.3),e=clamp(1.-d/r,0.,1.);en_=sign(vF.xy)*e*e*(R/r)*1.1;wr_=smoothstep(.55,1.1,1.-min(d.x,d.y)/(R*2.2)+(gr_.b-.5)*1.7+(w2-.5)*.8)*clamp(1.4-fw_*40.,0.,1.);}
    if(L_>=30){float sd=vM.y;
     if(L_<32){vec3 V=normalize(vWP-cameraPosition),p0=dFdx(vWP),p1=dFdy(vWP);vec2 s0=dFdx(vF.xy),s1=dFdy(vF.xy);vec3 T_=normalize(p0*s1.y-p1*s0.y),B_=normalize(p1*s0.x-p0*s1.x);float sg=sign(s0.x*s1.y-s0.y*s1.x);T_*=sg;B_*=sg;vec3 N_=normalize(cross(T_,B_));if(dot(N_,V)>0.)N_=-N_;vec3 v=vec3(dot(V,T_),dot(V,B_),-dot(V,N_));
      float shop=step(100.,sd)*step(sd,199.);em_=room_(vF.xy,vF.zw,v,fract(sd*.731)+.001,shop,uNight,step(200.,sd));vec3 fc=vc;vc=vec3(0.);ro_=1.;
      if(L_==30){vec2 n=max(floor(vF.zw*2./vec2(.46,.62)+.5),1.),c=(vF.xy/vF.zw*.5+.5)*n,sz=vF.zw*2./n,f=abs(fract(c)-.5);vec2 dd=(.5-f)*sz;float dm=min(dd.x,dd.y),pid=h1_(floor(c.x)*3.1+floor(c.y)*7.7+sd*17.),brk=step(.93,pid);
       float fl=smoothstep(.45,.95,gr_.g+gr_.b*.4-.2)*.55+smoothstep(.09,.0,dm)*.35+gr_.r*.3;fl=clamp(fl+.07,0.,1.)*(1.-brk);vc=vec3(.20,.18,.145)*fl;ro_=mix(.05+fl*.35,1.,brk);em_*=1.-fl*.55;tn_=(texture2D(uNoise,wu_*.35+pid).rg-.5)*.10*(1.-brk);
       {vec3 r_=reflect(V,N_);r_.xz+=(tn_.xy)*.8;float hz=smoothstep(.10,.34,r_.y+(texture2D(uNoise,r_.xz*.9+pid*.03).r-.5)*.30);vec3 rf=mix(uHor*vec3(.20,.19,.17),mix(envC(r_,.1),pow(uHor,vec3(2.2))*1.15,texture2D(uNoise,r_.xz*.55).r*.7),hz);float nv=max(dot(-V,N_),0.);em_+=rf*(.085+.75*pow(1.-nv,4.))*(1.-brk)*(1.-fl*.5);}
       float ba=smoothstep(.017+fw_*.6,.013-fw_*.3,dm);vc=mix(vc,fc*(.62+.5*w1),ba);em_*=1.-ba;ro_=mix(ro_,.75,ba);}}
     else{vec3 t_=tint_(a_,l_);ro_=b_.z;tn_=(b_.xy*2.-1.)*.6;AO_=.7+.4*a_.a;vec2 d=vF.zw-abs(vF.xy);float k=clamp(1.5-fw_*45.,0.,1.);
      float pe=smoothstep(1.-vB.y,1.03-vB.y,q_+(gr_.b-.5)*.3)*step(.01,vB.y);vc=mix(vc,vec3(.20,.155,.115),pe*.85)*mix(vec3(1.),t_,.35+.65*pe);
      if(L_==32){float fr=min(d.x,d.y),md=abs(vF.y+vF.w*.12)-.045,s=fract(vF.y/.058+.25);bool in_=fr>.07&&md>0.;float gv=smoothstep(.0,.012,abs(fr-.07))*smoothstep(.0,.012,abs(md));if(in_){float sh=mix(.62,mix(.18,1.,smoothstep(.02,.30,s))*mix(.75,1.,smoothstep(1.,.82,s)),k);vc*=sh;AO_*=mix(.8,sh,.5);en_.y=.55*k;}vc*=mix(1.,gv,.55*k);en_+=sign(vF.xy)*(1.-smoothstep(0.,.012,min(d.x,d.y)))*k*step(d.yx,d.xy)*.6;}
      else if(L_==33){vec2 n=vec2(floor(sd),floor(fract(sd)*32.+.5)),sz=vF.zw*2./n,c=(vF.xy/vF.zw*.5+.5)*n,f=fract(c)-.5,dd=(.5-abs(f))*sz;float m=min(dd.x,dd.y),rw=min(.055,min(sz.x,sz.y)*.16);float bv=smoothstep(rw,rw+.004,m)*(1.-smoothstep(rw+.012,rw+.03,m));vec2 ax=dd.x<dd.y?vec2(sign(f.x),0.):vec2(0.,sign(f.y));en_-=ax*bv*.75*k;float in_=smoothstep(rw,rw+.01,m);vc*=1.-in_*.16*(1.+.6*(h1_(floor(c.x)+floor(c.y)*5.+3.)-.5));vc*=1.-.62*k*smoothstep(.013,.0,abs(m-rw-.004));AO_*=1.-.25*in_*(1.-smoothstep(rw,rw+.10,m));}
      else{vec3 V=normalize(vWP-cameraPosition),p0=dFdx(vWP),p1=dFdy(vWP);vec2 s0=dFdx(vF.xy),s1=dFdy(vF.xy);vec3 T_=normalize(p0*s1.y-p1*s0.y),B_=normalize(p1*s0.x-p0*s1.x);float sg=sign(s0.x*s1.y-s0.y*s1.x);vec3 N_=normalize(cross(T_,B_));vec2 v=vec2(dot(V,T_),dot(V,B_))*sg/max(abs(dot(V,N_)),.2);vec2 c=vF.xy/.2,f=fract(c)-.5;
       #define VH(q) (min(max(abs(q.x),abs(q.y))-.36,abs(abs(q.x)-abs(q.y))*-.7+.045)*-1.)
       vec2 f2=f+v*.45;float h0=VH(f),h2=min(max(abs(f2.x),abs(f2.y))-.36,9.);float in_=smoothstep(-.02,.02,h0)*k+.45*(1.-k);vc=mix(vc,mix(vec3(.012),vc*.32,smoothstep(-.02,.02,max(h2,-VH(f2)))),in_);vc*=1.-.4*k*smoothstep(.03,.0,.5-max(abs(f.x),abs(f.y)));}}}
    else if(L_==12){float gd=step(vColor.b*1.6,vColor.r);mt_=mix(.35,.62,gd);tn_=(b_.xy*2.-1.)*.3;vec3 t_=tint_(a_,l_);ro_=mix(.30,.46,b_.z)+.16*(1.-a_.a);float pa=smoothstep(.62,.95,q_+gr_.r*.35);vc*=mix(vec3(1.),t_,.35)*mix(vec3(1.),mix(vec3(.34,.30,.26),vec3(.42,.27,.13),gd),pa*.65);ro_+=pa*.25;mt_*=1.-pa*.5;AO_=.7+.4*a_.a;}
    else{tn_=(b_.xy*2.-1.)*(L_==10?.5:1.);ro_=b_.z;AO_=E_>=0?mix(.30,1.,b_.w)*(.78+.26*a_.a):.60+.52*a_.a;
     if(L_==17||L_==21){float rs=smoothstep(.045,.13,a_.r-a_.b)*smoothstep(-.05,.45,vB.y+(gr_.g-.5)*.5);rs=max(rs,wr_*.8);vec3 rc=mix(vec3(.075,.038,.024),vec3(.185,.088,.042),gr_.b)*(.65+.8*a_.g);vc=mix(vc*(.45+.85*a_.g)*(.8+.35*w1),rc,rs);ro_=mix(.5,.95,rs);vc=mix(vc,rc*1.1,gr_.r*.35*vB.y);}
     else if(L_==22){float gm=smoothstep(.34,.52,a_.g);vc=mix(mix(vec3(.15,.036,.022),vColor.rgb*.42,.5)*(.8+.5*w1),vc*(.75+1.15*a_.g),gm);mt_=gm*.42;ro_=mix(.8,ro_,gm);}
     else{vec3 t_=E_>=0?tinE_(a_,E_):tint_(a_,l_);
      #ifdef FINE_
      if(L_==8||L_==18){vec2 u2=mat2(.8,.6,-.6,.8)*vU*.37+.41;t_=mix(t_,tinE_(texture(uE,vec3(u2,float(E_))),E_),.40);}
      #endif
      vc*=mix(vec3(1.),t_,L_==10?.55:1.);if(E_>=0)vc=mix(vc,alb_*(E_==0?1.25:1.1),(E_==0||E_==5?.60:E_==6?.15:E_==7?.35:E_==9?.7:.42)*(E_==0?1.:1.-.9*smoothstep(.35,.65,(max(vColor.r,max(vColor.g,vColor.b))-min(vColor.r,min(vColor.g,vColor.b)))/max(max(vColor.r,max(vColor.g,vColor.b)),.01))));if(E_==9)vc*=mix(.35,1.1,smoothstep(.1,.75,b_.w));if(E_==3||E_==4||E_==2)vc*=mix(.42,1.06,smoothstep(.10,.55,b_.w));if(L_==6||L_==15){float pe=smoothstep(1.-vB.y,1.04-vB.y,q_+(gr_.b-.5)*.3)*step(.01,vB.y);pe=max(pe,wr_*step(.01,vB.y));vc=mix(vc,vec3(.21,.165,.125)*t_,pe*.85);}else vc*=1.+wr_*.28;}
     // ปูนหลุดเห็นอิฐ
     if(vB.y>.01&&nw_.y<.8&&(L_==8||L_==18||L_==9)){float th=1.02-vB.y,pe=smoothstep(th,th+.018,q_);if(q_>th-.05){vec4 ba=textureGrad(uE,vec3(bu,0.),bx,by),bb=textureGrad(uF,vec3(bu,0.),bx,by);vec3 bc=pow(ba.rgb,vec3(2.2))*(.95+.55*w1);bc=mix(bc,vec3(dot(bc,vec3(.33)))*vec3(1.1,1.,.88),.04+.26*gr_.b);vc*=1.+.22*smoothstep(th-.035,th,q_)*(1.-pe);vc=mix(vc,bc,pe);vc*=1.-.5*pe*(1.-smoothstep(th+.01,th+.075,q_));tn_=mix(tn_,bb.xy*2.-1.,pe);ro_=mix(ro_,.95,pe);AO_=mix(AO_,mix(.30,1.,bb.w),pe);}}
     if(L_!=10&&L_!=17&&L_!=21)vc*=.74+.36*w1+.22*w2;
     #ifdef FINE_
     {float k=clamp(1.6-fw_*170.,0.,1.);if(k>0.&&L_!=17){vec2 g=vU*4.3;vec4 gb=textureGrad(uB,vec3(g,22.),dFdx(g),dFdy(g)),ga=textureGrad(uA,vec3(g,22.),dFdx(g),dFdy(g));tn_+=(gb.xy*2.-1.)*.55*k;vc*=1.+(ga.g-.6)*1.5*k;}}
     #endif
    }
    // ฝุ่น คราบน้ำไหล ตะไคร่บนขอบบน เงาซอกที่อบไว้
    #ifdef GRIME_
    if(L_<30||L_>31){float dr=clamp(gr_.r*(.22+.95*vB.z)+vB.z*.26*(.3+gr_.g),0.,.80)*vt_;vc*=mix(vec3(1.),vec3(.34,.315,.27),dr);ro_=mix(ro_,.95,dr*.6);
     float ms_=up_*(L_==8||L_==9||L_==13||L_==14||L_==18||L_==19?1.:.45);vc*=1.-ms_*.30*gr_.g;vc=mix(vc,vec3(.062,.074,.028)*(.6+.9*gr_.b),ms_*smoothstep(.50,.78,w2*.55+gr_.g*.45)*.55);
     float gh_=vWP.y-texelFetch(uH,clamp(ivec2((vWP.xz+1536.)/3.+.5),ivec2(0),ivec2(1024)),0).r,g_=1.-smoothstep(-.1,1.5,gh_+(gr_.g-.5)*1.3+(w2-.5)*.6);g_*=step(-1.5,gh_);vc*=mix(vec3(1.),vec3(.40,.37,.29),g_*.78*(.35+.65*vt_));vc=mix(vc,vec3(.055,.066,.030),g_*g_*.35*gr_.g*vt_);ro_=mix(ro_,1.,g_*.3);}
    #endif
    #ifdef RUIN_
    if(L_==9||L_==14||L_==19||L_==13||L_==8||L_==18){float m1=texture2D(uNoise,vWP.xz*.09+vWP.y*.07).r,m3=texture2D(uNoise,vec2(vWP.x+vWP.z,vWP.y*.16)*.21).g;if(L_==13)vc*=vec3(1.06,1.02,.94);vc*=.76+.48*m1;vc*=mix(vec3(1.),vec3(.42,.38,.33),smoothstep(.50,.72,m3)*.62*vt_);vec4 ms=textureGrad(uE,vec3(wu_*.7,8.),dFdx(wu_)*.7,dFdy(wu_)*.7);float gm=smoothstep(.52,.80,m1*.55+gr_.g*.28+max(nw_.y,0.)*.34+(ms.a-.5)*.16+(1.-AO_)*.22);vec3 mc=pow(ms.rgb,vec3(2.2));mc=mix(vec3(dot(mc,vec3(.33))),mc,.62)*1.05;vc=mix(vc,mc,gm*.72);tn_=mix(tn_,tn_*.55,gm*.7);
     float as_=smoothstep(.35,.92,nw_.y+(gr_.g-.5)*.5+(m1-.5)*.4);vc=mix(vc,vec3(.175,.163,.155)*(.7+.5*gr_.g),as_*.62*(1.-gm*.5));
     float hd_=smoothstep(.55,.80,texture2D(uNoise,vec2((vWP.x+vWP.z)*.23,vWP.y*.022)).g+vB.z*.12)*vt_;vc*=1.-hd_*.26;float lc=smoothstep(.80,.90,gr_.g)*smoothstep(.45,.65,w2);vc=mix(vc,vec3(.30,.30,.24),lc*.45);ro_=mix(ro_,.98,.5);}
    #endif
    // Recover fine surface relief close to the camera, using the packed height.
    if(L_==6||L_==8||L_==9||L_==13||L_==15||L_==18||L_==20||L_==21){
      float closeUp=1.-smoothstep(3.,22.,length(vViewPosition));
      float relief=(.54-a_.a)*closeUp;
      AO_*=1.-.32*max(relief,0.);
      ro_=clamp(ro_+.24*relief-.048*closeUp,.19,1.);
      tn_*=1.+.21*closeUp;
      vc*=1.-.17*relief;
    }
    AO_*=1.-vB.x*.85;vc*=1.-vB.x*.22;}
   vc=mix(vec3(dot(vc,vec3(.3,.59,.11))),vc,.98);diffuseColor.rgb*=vc;`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(roughness*ro_/.9,.04,1.);').replace('#include <metalnessmap_fragment>','float metalnessFactor=mt_;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=em_;')
  .replace('#include <normal_fragment_maps>',`if(L_>0){normal=pn_(normal,vU,tn_);if(en_!=vec2(0.))normal=pn_(normal,vF.xy,en_);}`)})}

// ---------- ภาพหลังเรนเดอร์: AO, แสงฟุ้ง, ลำแสง, เกรดสี ----------
// เอฟเฟกต์วาดแยกลงภาพครึ่งความละเอียด: จางเข้ากับพื้น/ผนังตามความลึก (soft particles) เก็บช่วงสว่างเกิน 1 ไว้ให้ bloom เฉพาะเอฟเฟกต์
const SOFT=`
uniform highp sampler2D uSD;uniform vec4 uSP;uniform float uSF;
float lz_sf(float z){return 2.*uSP.x*uSP.y/(uSP.y+uSP.x-(z*2.-1.)*(uSP.y-uSP.x));}
void main(){main_sf();if(uSF>.5){float zs=lz_sf(texture2D(uSD,gl_FragCoord.xy*uSP.zw).r),zf=lz_sf(gl_FragCoord.z);gl_FragColor*=clamp((zs-zf)*SK,0.,1.);gl_FragColor.rgb*=.5;}}`;
export class Post{
  constructor(R,q){QL=q;this.R=R;this.q=q;this.cam=new T.OrthographicCamera(-1,1,1,-1,0,1);this.sc=new T.Scene();const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));this.m=new T.Mesh(g);this.m.frustumCulled=false;this.sc.add(this.m);
    const mk=(f,u)=>new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:u,vertexShader:'varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;'+f});const v=x=>({value:x});
    this.rt=new T.WebGLRenderTarget(4,4,{samples:q>1?4:2,depthBuffer:true});this.rt.depthTexture=new T.DepthTexture(4,4,T.UnsignedIntType);this.ao=new T.WebGLRenderTarget(4,4,{depthBuffer:false});this.b1=new T.WebGLRenderTarget(4,4,{depthBuffer:false});this.b2=this.b1.clone();this.fxT=new T.WebGLRenderTarget(4,4,{depthBuffer:false});this.fxR=[];this.lv=3;this.fq=q>1?1:.5;this.cc=new T.Color();{const dd=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);dd.needsUpdate=true;this.dd=dd}
    this.U={c:v(this.rt.texture),d:v(this.rt.depthTexture),a:v(this.ao.texture),b:v(this.b1.texture),px:v(new T.Vector2()),p:v(new T.Vector4()),sun:v(new T.Vector3()),t:v(0),dir:v(new T.Vector2()),night:G.uNight,calm:G.uCalm,glow:G.uSunGlow,aoK:v(q>1?1:0),shK:v(0),ex:v(1),cP:v(new T.Vector3()),cF:v(new T.Vector3()),cR:v(new T.Vector3()),cU:v(new T.Vector3()),uSunDir:G.uSunDir,uLM:v(null),wn:v(0),wv:v([0,1,2,3].map(()=>new T.Vector4())),hn:v(0),hv:v([0,1,2].map(()=>new T.Vector4())),f:v(this.fxT.texture),fk:v(0),nz:G.uNoise};this.SU={uSD:v(this.dd),uSP:v(new T.Vector4(.1,1e3,1,1)),uSF:v(0)};this.W=[];this.Hz=[];this.now=0;
    const LZ='uniform highp sampler2D d;uniform vec4 p;float lz(vec2 q){float z=texture2D(d,q).r*2.-1.;return 2.*p.x*p.y/(p.y+p.x-z*(p.y-p.x));}vec3 vp(vec2 q){float z=lz(q);return vec3((q*2.-1.)*p.zw*z,-z);}';
    this.mAO=mk(LZ+`uniform vec2 px;void main(){vec2 u=(floor(gl_FragCoord.xy)*2.+.5)*px;vec3 P=vp(u);if(-P.z>160.){gl_FragColor=vec4(1.);return;}vec3 dx=vp(u+vec2(px.x,0.))-P,dx2=P-vp(u-vec2(px.x,0.)),dy=vp(u+vec2(0.,px.y))-P,dy2=P-vp(u-vec2(0.,px.y));dx=abs(dx.z)<abs(dx2.z)?dx:dx2;dy=abs(dy.z)<abs(dy2.z)?dy:dy2;vec3 n=normalize(cross(dx,dy));
      vec2 g=floor(gl_FragCoord.xy);vec2 g2=mod(g,2.),g4=floor(mod(g,4.)*.5);float r=(mod(g2.x*2.+g2.y*3.,4.)*4.+mod(g4.x*2.+g4.y*3.,4.))/16.*6.283,rad=min(.95/(-P.z*p.w)*.5,.09),o=0.;for(int i=0;i<${q>2?16:10};i++){float f=(float(i)+.5)/${q>2?'16.':'10.'};float an=r+f*17.;vec2 q=u+vec2(cos(an)*p.w/p.z,sin(an))*rad*f;vec3 v=vp(q)-P;float l=dot(v,v);o+=max(dot(n,v)-.02-.0025*-P.z,0.)/(l+.06)*step(l,2.6);}
      gl_FragColor=vec4(vec3(mix(clamp(1.-o*${q>2?'.135':'.21'},0.,1.),1.,smoothstep(70.,160.,-P.z))),1.);}`,this.U);
    this.mB=mk(LZ+`uniform sampler2D c,f;uniform highp sampler2D uLM;uniform vec2 px;uniform vec3 sun,glow,cP,cF,cR,cU,uSunDir;uniform float shK;uniform float night,fk;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(float(i&1),float(i>>1))*2.-1.;vec3 k=texture2D(c,u+o*px).rgb;float m=max(k.r,max(k.g,k.b));s+=k*smoothstep(.80,1.,m)*.25;if(fk>.5){vec3 h=texture2D(f,u+o*px*2.).rgb*2.;float me=max(h.r,max(h.g,h.b));s+=h*smoothstep(.32,1.6,me)*.42;}}
      float ry=0.;if(sun.z>0.){vec2 q=u,dl=(sun.xy-u)/18.;for(int i=0;i<18;i++){q+=dl*.92;ry+=step(.99999,texture2D(d,q).r)*(1.-float(i)/24.);}ry/=18.;ry*=smoothstep(.95,.0,length((sun.xy-u)*vec2(px.y/px.x,1.)));ry*=sun.z;}
      // ลำแสงในหมอก: เดินตามสายตาแล้วถามแผนที่แสงว่าจุดนั้นโดนแดดไหม
      if(shK>.01){float z=min(lz(u),420.),j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))),o=0.;vec3 rd=cF+cR*(u.x*2.-1.)*p.z+cU*(u.y*2.-1.)*p.w;for(int i=0;i<14;i++){float t=(float(i)+j)/14.;vec3 q=cP+rd*(z*t*t);vec4 m=texture2D(uLM,q.xz*.00032552083+.5);o+=smoothstep(-2.,2.,q.y+.5-m.g)*m.a*exp(-max(q.y-cP.y+8.,0.)*.02)*t*z*.142857;}
       float ph=max(dot(normalize(rd),uSunDir),0.);ry+=(1.-exp(-o*.013))*(.10+.90*ph*ph*ph)*shK;}
      gl_FragColor=vec4(s,min(ry,1.));}`,this.U);
    this.mG=mk(`uniform sampler2D c;uniform vec2 dir;void main(){vec4 s=texture2D(c,u)*.227;for(int i=1;i<5;i++){float w=i==1?.195:i==2?.122:i==3?.054:.016;vec2 o=dir*float(i)*1.6;s+=(texture2D(c,u+o)+texture2D(c,u-o))*w;}gl_FragColor=s;}`,{c:v(null),dir:v(new T.Vector2())});
    this.mC=mk(LZ+`uniform sampler2D c,a,b,f,nz;uniform vec2 px;uniform float t,night,aoK,fk,ex,calm;uniform vec3 glow;uniform int wn,hn;uniform vec4 wv[4],hv[3];void main(){vec2 w_=u,of_=vec2(0.);float as_=px.y/px.x;vec4 fx_=fk>.5?texture2D(f,u):vec4(0.);
      for(int i=0;i<4;i++){if(i>=wn)break;vec4 w=wv[i];vec2 q=(u-w.xy)*vec2(as_,1.);float l=length(q),r=(l-w.z)/(.012+w.z*.16);of_+=q/max(l,.001)*vec2(1./as_,1.)*exp(-r*r)*w.w*(r<0.?1.:.6);}
      for(int i=0;i<3;i++){if(i>=hn)break;vec4 h=hv[i];vec2 q=(u-h.xy)*vec2(as_,.62);float m=smoothstep(h.z,h.z*.2,length(q))*h.w;m=min(m,1.);if(m>0.){vec2 nq=vec2(u.x/as_,u.y)*2.4;vec2 n=texture2D(nz,nq+vec2(0.,-t*.55)).rg+texture2D(nz,nq*2.3+vec2(.37,-t*1.1)).gr*.5-.75;of_+=n*.0042*m;}}
      w_=clamp(u-of_,.001,.999);
      #define u w_
      vec3 k=texture2D(c,u).rgb;{float ca_=dot(of_,of_);if(ca_>1e-6){k.r=texture2D(c,u-of_*.35).r;k.b=texture2D(c,u+of_*.35).b;}}
      vec3 bl=(texture2D(c,u+vec2(px.x,0.)).rgb+texture2D(c,u-vec2(px.x,0.)).rgb+texture2D(c,u+vec2(0.,px.y)).rgb+texture2D(c,u-vec2(0.,px.y)).rgb)*.25;k=max(k+(k-bl)*.16,0.);
      if(aoK>.5){float o=0.;vec2 q=px*2.;o=texture2D(a,u+vec2(-1.,-1.)*q).r+texture2D(a,u+vec2(1.,-1.)*q).r+texture2D(a,u+vec2(-1.,1.)*q).r+texture2D(a,u+vec2(1.,1.)*q).r;k*=mix(vec3(.22,.25,.28),vec3(1.),o*.25);}else{float z0=lz(u);if(z0<55.){float R_=clamp(.16/(z0*p.w*px.y),2.,9.);vec2 o1=vec2(R_,R_*.4)*px,o2=vec2(-R_*.4,R_)*px;vec4 dz=z0-vec4(lz(u+o1),lz(u-o1),lz(u+o2),lz(u-o2));dz*=smoothstep(.7,.35,dz);k*=1.-clamp(dot(dz,vec4(.25))/(.12+z0*.012)-.1,0.,1.)*smoothstep(55.,25.,z0)*.28;}}
      {float L_=dot(k,vec3(.3,.59,.11)),mx=max(k.r,max(k.g,k.b)),wm=smoothstep(.03,.25,k.r-max(k.g,k.b*1.02)),kp=max(wm*.92,smoothstep(.62,.95,mx)*.8);k=mix(mix(vec3(L_),k,mix(.50,1.25,calm))*mix(vec3(1.035,.985,.965),vec3(1.10,1.05,.88),calm),k,kp);}
      if(fk>.5){k=k*(1.-clamp(fx_.a,0.,1.))+fx_.rgb*1.83;k=mix(k,.8+.2*(1.-exp(-(k-.8)*5.)),step(.8,k));}
      vec4 h=texture2D(b,u);k+=h.rgb*(.25+night*.29);k*=ex/(1.+k*(ex-1.));k+=(glow*1.0+.10)*h.a*.85*(1.-night)*(1.-k*.5);
      float l=dot(k,vec3(.3,.59,.11));{float vg_=smoothstep(.04,.3,k.g-max(k.b,k.r*.75));k=mix(k,vec3(l),vg_*.38*(1.-calm))*(1.-vg_*.1*(1.-calm));float mx_=max(k.r,max(k.g,k.b));k=mix(k,vec3(l),smoothstep(.72,1.,mx_)*.22);}k=mix(vec3(l),k,.97);k=mix(k,k*k*(3.-2.*k),.20);{float lo2=1.-smoothstep(.0,.30,l);k+=k*lo2*.34+vec3(.010,.013,.017)*lo2;}k*=mix(mix(vec3(.965,1.,1.035),vec3(1.045,.997,.945),smoothstep(.10,.62,l)),mix(vec3(1.,.985,1.01),vec3(1.03,.995,.95),smoothstep(.15,.8,l)),calm);
      vec2 e=u-.5;k*=(1.-dot(e,e)*.50)*1.10;k+=(fract(sin(dot(gl_FragCoord.xy+fract(t)*91.,vec2(12.98,78.23)))*43758.5)-.5)*.007;gl_FragColor=vec4(k,1.);
      #undef u
      }`,this.U);this.pv=new T.Vector3()}
  // แรงอัดอากาศและไอร้อน: บิดภาพตรงจุดระเบิด
  wave(p,k,d=.5){if(this.W.length>3)this.W.shift();this.W.push({p:p.clone(),k,d,t:this.now})}
  heat(p,r,d=1.5,k=1){if(this.Hz.length>2)this.Hz.shift();this.Hz.push({p:p.clone(),r,k,d,t:this.now})}
  proj(cam,t){this.now=t;const U=this.U,v=this.pv,f=1/Math.tan(cam.fov*Math.PI/360)*.5;let n=0;for(const L of[this.W,this.Hz])for(let i=L.length-1;i>=0;i--)if(t-L[i].t>L[i].d||t<L[i].t-1)L.splice(i,1);
    for(const w of this.W){const D=v.copy(w.p).applyMatrix4(cam.matrixWorldInverse).z;if(D>-1)continue;v.copy(w.p).project(cam);const q=(t-w.t)/w.d,r=(1-(1-q)**2.2)*(2.2+5.5*w.k)*f/-D;U.wv.value[n++].set(v.x*.5+.5,v.y*.5+.5,r,.030*w.k*(1-q)**1.6*Math.min(1,14/-D))}U.wn.value=n;n=0;
    for(const h of this.Hz){const D=v.copy(h.p).applyMatrix4(cam.matrixWorldInverse).z;if(D>-1)continue;v.copy(h.p).project(cam);const q=(t-h.t)/h.d;U.hv.value[n++].set(v.x*.5+.5,v.y*.5+.5,h.r*f/-D*1.5,h.k*Math.min(1,q*8)*(1-q)*Math.min(1.6,12/-D))}U.hn.value=n}
  size(w,h){w=Math.max(2,w|0);h=Math.max(2,h|0);this.w=w;this.h=h;this.rt.setSize(w,h);this.ao.setSize(w>>1,h>>1);this.b1.setSize(w>>2,h>>2);this.b2.setSize(w>>2,h>>2);this.fq=this.fxq();this.fw=Math.max(2,w*this.fq|0);this.fh=Math.max(2,h*this.fq|0);this.fxT.setSize(this.fw,this.fh);this.U.px.value.set(1/w,1/h)}
  // ระดับโพสต์ 0..3 (ตัวคุมเฟรมเรตปรับ): 3 เต็ม · 2 เอฟเฟกต์ครึ่งความละเอียด · 1 ปิด AO แยกกับแสงลอดเมฆ · 0 เอฟเฟกต์กลับไปวาดรวมฉาก
  fxq(){return this.lv>=3?(this.q>1?1:Math.max(.5,Math.min(1,1.15/this.R.getPixelRatio()))):.5}
  setLevel(l){l=Math.max(0,Math.min(3,l|0));if(l==this.lv)return;this.lv=l;const fq=this.fxq();if(fq!=this.fq){this.fq=fq;this.w&&this.size(this.w,this.h)}this.U.aoK.value=this.q>1&&l>=2?1:0}
  addFX(o){if(!this.fxR.includes(o))this.fxR.push(o);this.soft(o,1)}
  soft(o,f){const n=o.children.length;if(!f&&o.__sn===n)return;o.__sn=n;const U=this.SU;o.traverse(m=>{const M=m.material;if(!M||M.__sf||!(m.layers.mask&8))return;M.__sf=1;const k=(M.userData.soft||3).toFixed(2),ob=M.onBeforeCompile,ck=M.customProgramCacheKey;
    M.onBeforeCompile=function(s,r){ob.call(this,s,r);Object.assign(s.uniforms,U);s.fragmentShader=s.fragmentShader.replace(/void\s+main\s*\(\s*(void)?\s*\)/,'void main_sf()')+SOFT.replace('SK',k)};M.customProgramCacheKey=function(){return ck.call(this)+'sf'+k};M.needsUpdate=true})}
  pass(m,t){this.m.material=m;this.R.setRenderTarget(t);this.R.render(this.sc,this.cam)}
  render(scene,cam,t){const R=this.R,sh=R.shadowMap,SU=this.SU,fo=this.lv>=1&&this.fxR.length>0,cm=cam.layers.mask;SU.uSF.value=0;SU.uSD.value=this.dd;if(fo)cam.layers.mask=cm&~8;R.setRenderTarget(this.rt);R.render(scene,cam);cam.layers.mask=cm;const info=[R.info.render.calls,R.info.render.triangles];this.proj(cam,t);const ty=Math.tan(cam.fov*Math.PI/360);this.U.p.value.set(cam.near,cam.far,ty*cam.aspect,ty);{const e=cam.matrixWorld.elements,U=this.U;U.cR.value.set(e[0],e[1],e[2]);U.cU.value.set(e[4],e[5],e[6]);U.cF.value.set(-e[8],-e[9],-e[10]);U.cP.value.copy(cam.position);U.uLM.value=G.uLM?G.uLM.value:null;U.shK.value=G.uLP&&G.uLP.value.w&&this.lv>=1?(1-G.uNight.value)*(1-G.uRain.value*.8)*Math.min(1,Math.max(0,G.uSunDir.value.y*8+.4)):0}this.U.t.value=t;
    const s=(this.s1||(this.s1=new T.Vector3())).copy(G.uSunDir.value).multiplyScalar(1000).add(cam.position),fw=this.s2||(this.s2=new T.Vector3());cam.getWorldDirection(fw);const vis=fw.dot(G.uSunDir.value);s.project(cam);this.U.sun.value.set(s.x*.5+.5,s.y*.5+.5,vis>0&&this.lv>=2?Math.min(1,vis*2)*Math.max(0,Math.min(1,G.uSunDir.value.y*8+.6)):0);
    const au=sh.autoUpdate;sh.autoUpdate=false;this.U.fk.value=fo?1:0;if(fo){SU.uSD.value=this.rt.depthTexture;SU.uSF.value=1;SU.uSP.value.set(cam.near,cam.far,1/this.fw,1/this.fh);R.setRenderTarget(this.fxT);const ca=R.getClearAlpha(),ac=R.autoClear;R.getClearColor(this.cc);R.setClearColor(0,0);R.clear(true,false,false);R.autoClear=false;cam.layers.mask=8;for(const o of this.fxR){if(!o.visible||!o.parent)continue;this.soft(o);R.render(o,cam);info[0]+=R.info.render.calls;info[1]+=R.info.render.triangles}cam.layers.mask=cm;R.autoClear=ac;R.setClearColor(this.cc,ca);SU.uSF.value=0;SU.uSD.value=this.dd}if(this.q>1&&this.lv>=2)this.pass(this.mAO,this.ao);this.pass(this.mB,this.b1);const g=this.mG.uniforms;g.c.value=this.b1.texture;g.dir.value.set(4/this.w,0);this.pass(this.mG,this.b2);g.c.value=this.b2.texture;g.dir.value.set(0,4/this.h);this.pass(this.mG,this.b1);if(this.q>2){g.c.value=this.b1.texture;g.dir.value.set(9/this.w,0);this.pass(this.mG,this.b2);g.c.value=this.b2.texture;g.dir.value.set(0,9/this.h);this.pass(this.mG,this.b1)}this.pass(this.mC,null);sh.autoUpdate=au;this.info=info}}
