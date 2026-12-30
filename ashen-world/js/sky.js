// ท้องฟ้า ทะเล ฝน — เมฆปริมาตรจริงฉายไว้ใน tex/sky.webp (แดง=แสงจากตะวันออก เขียว=แสงจากบน น้ำเงิน=แสงจากตะวันตก อัลฟา=ความทึบ)
// tex/wn คลื่นมหาสมุทร (ความชัน x y, ความสูง) · tex/wf ฟอง แสงใต้น้ำ ยอดคลื่น · tex/mw ทางช้างเผือก (เก็บแบบราก)
import * as T from './three.module.min.js';
import {G,N,CELL,HALF,ss,rng} from './world.js';
import {LMFN} from './light.js';
import {once} from './lite.js';
import {AshenWake,WAKE_GLSL} from './ashen-wake.js?v=3614';
import {SWELL_GLSL} from './ashen-swell.js?v=3614';
export const ashenWake=new AshenWake(G);
const jobs=[];
const load=(f,rep)=>{const t=new T.Texture();t.flipY=false;t.wrapS=T.RepeatWrapping;t.wrapT=rep?T.RepeatWrapping:T.ClampToEdgeWrapping;t.colorSpace=T.NoColorSpace;t.magFilter=T.LinearFilter;t.minFilter=rep?T.LinearMipmapLinearFilter:T.LinearFilter;t.generateMipmaps=!!rep;t.anisotropy=rep?8:1;t.premultiplyAlpha=false;
  jobs.push(new Promise(r=>{const i=new Image();i.onload=()=>{const go=b=>{once(t).image=b;if(b!==i){i.onerror=null;i.src=''};t.needsUpdate=true;r()};if(window.createImageBitmap)createImageBitmap(i,{premultiplyAlpha:'none',colorSpaceConversion:'none'}).then(go,()=>go(i));else go(i)};i.onerror=()=>{console.error(f);r()};i.src='tex/'+f+'.webp'}));return t};
G.uSky={value:load('sky')};G.uMw={value:load('mw')};G.uWn={value:load('wn',1)};G.uWf={value:load('wf',1)};G.uRain={value:0};G.uFlash={value:0};G.uCalm={value:0};
export const skyReady=Promise.all(jobs);
const SKYFN=`uniform sampler2D uSky;uniform float uRain,uFlash,uCalm;uniform vec3 uSunL;vec3 ashHz(vec3 h,float s,float y){float L=dot(h,vec3(.3,.59,.11));return mix(h,mix(h,vec3(L),.25)*1.1,exp(-y*22.)*.42)*(1.+.07*s*s);}vec3 skyC(vec3 d){float y=max(d.y,0.),s=dot(d,uSunDir),sp=max(s,0.);vec3 c=ashHz(mix(uHor,uZen,1.-exp(-y*3.4)),s,y);c*=1.-.1*smoothstep(.15,.9,y)*(1.-sp);return c+uSunGlow*(pow(sp,6.)*.55*(1.-y*.6)+pow(sp,48.)*.4+sp*sp*.1*(1.-y));}
  // เมฆ: คืนสีและความทึบ  er = ลายละเอียดกัดขอบ
  vec4 cloudC(vec3 d,vec3 sky,float er){float el=asin(clamp(d.y,0.,1.)),az=atan(d.z,d.x)*.1591549+.035*sin(uTime*.0016);vec4 t=textureLod(uSky,vec2(az,1.-pow(el*.6366198,.625)*.998),0.);
    float a=t.a;a=clamp(a+er*a*(1.-a)*3.,0.,1.);a=1.-pow(1.-a*.985,1.+uRain*3.);vec3 L=t.rgb*t.rgb;L=1.-exp(-L*2.2);
    vec3 ld=uNight>.5?vec3(-.42,.62,-.5):uSunDir;float wt=clamp(ld.y*1.35,0.,1.),we=max(ld.x,0.)*(1.-wt*.6),ww=max(-ld.x,0.)*(1.-wt*.6),sm=wt+we+ww+1e-3;float l=(L.r*we+L.g*wt+L.b*ww)/sm;
    float s=max(dot(d,uSunDir),0.);vec3 sc=pow(clamp(uSunL*.36,0.,1.),vec3(.4545))*.80+uSunGlow*.42;sc=mix(sc,vec3(.22,.09,.08),uNight);vec3 am=mix(uHor,uZen,.50)*mix(.70,.55,uNight)+.05*(1.-uNight);
    vec3 c=am*(.55+.55*L.g)+sc*l*(1.-uRain*.62);c+=(uSunGlow*1.1+sc*.18)*pow(s,8.)*(1.-a*.75)*(1.-uNight)*(1.-uRain);c+=uFlash*vec3(.8,.85,1.)*(.35+.65*(1.-L.g));
    c=mix(c,sky,clamp(exp(-d.y*10.)*.74,0.,1.));return vec4(c,a*smoothstep(.0,.05,d.y));}`;
export function makeSky(){const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:G,
  vertexShader:'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
  fragmentShader:`varying vec3 vD;uniform vec3 uZen,uHor,uSunDir,uSunGlow;uniform float uTime,uNight;uniform sampler2D uNoise,uMw;${SKYFN}
  float L_(vec3 a){return dot(a,vec3(.3,.59,.11));}
  // สุริยคราส: จานมืด ขอบซีดบาง แสงรอบวงสีส้ม
  vec3 ecl(vec3 c,vec3 d,vec3 e,float k){float m=dot(d,e);if(m<.75||k<.01)return c;vec3 mx=normalize(cross(e,vec3(0.,1.,0.))),my=cross(mx,e);vec2 q=vec2(dot(d,mx),dot(d,my))/.082;float r=length(q),an=atan(q.y,q.x),px=fwidth(r);
    float rag=texture2D(uNoise,vec2(an*.4775,.13+uTime*.0009)).r*.6+texture2D(uNoise,vec2(an*1.4324,.61-uTime*.0016)).g*.4;
    c+=vec3(.95,.34,.12)*k*(exp(-max(r-1.,0.)*3.2)*.42*(.55+.9*rag)+exp(-max(r-1.,0.)*.85)*.20)*step(.0,r);
    vec3 di=mix(vec3(.105,.030,.030),vec3(.235,.070,.050),smoothstep(.2,1.,r)*.7+(texture2D(uNoise,q*.11+.3).r-.5)*.5);c=mix(c,di*(.55+.45*k),smoothstep(1.+px,1.-px,r)*min(k*1.4,1.)*.96);
    float w=mix(.020,.060,smoothstep(-.4,1.,sin(an-.7)));float rim=smoothstep(w+px*1.2,w*.25,abs(r-1.));c=mix(c,vec3(1.,.90,.74),rim*k);c+=vec3(1.,.62,.34)*exp(-abs(r-1.)*16.)*.42*k;return c;}
  void main(){vec3 d=normalize(vD);vec3 c=skyC(d);float s=dot(d,uSunDir);
   if(uNight>.02&&d.y>0.){vec2 u=vec2(atan(d.z,d.x)*.1591549+uTime*.00004,1.-asin(clamp(d.y,0.,1.))*.6366198);vec3 st=textureLod(uMw,u,0.).rgb;st*=st;float br=max(st.r,max(st.g,st.b));
     st*=1.+smoothstep(.42,.75,br)*(1.7+1.2*sin(uTime*2.7+texture2D(uNoise,u*vec2(7.,3.)).g*60.));c+=st*vec3(1.,.66,.52)*uNight*(.55)*smoothstep(0.,.22,d.y)*(1.-uRain);
     vec3 md=normalize(vec3(-.42,.62,-.5));float mm=dot(d,md);c+=vec3(.40,.12,.06)*pow(max(mm,0.),40.)*.35*uNight*(1.-uRain*.8);}
   if(d.y>.004){vec2 u=d.xz/(d.y+.14);
     // เมฆบางชั้นสูง
     vec2 w=u*.05+vec2(uTime*.0002,0.);float n1=texture2D(uNoise,w*vec2(.75,1.1)+.2).r,n2=texture2D(uNoise,(w+n1*.16)*vec2(2.2,4.2)).r,n3=texture2D(uNoise,(w+n1*.12+n2*.03)*vec2(7.,13.)).g;float ci=smoothstep(.42,.75,n1)*smoothstep(.30,.72,n2*.72+n3*.34);
     c=mix(c,mix(uHor,vec3(1.),.45)*(1.-uNight*.86)+uSunGlow*.35*pow(max(s,0.),4.),ci*.34*smoothstep(.08,.55,d.y)*(1.-uRain));
     float er=(texture2D(uNoise,u*.9+uTime*.0011).g-.5)*1.1+(texture2D(uNoise,u*2.3-uTime*.0017).g-.5)*.8;vec4 k=cloudC(d,c,er*smoothstep(.02,.25,d.y));
     {// ควันไฟม้วนตัวเต็มฟ้า: ส่วนสว่างเรืองแดงส้ม ส่วนทึบเป็นเขม่า
      float el_=asin(clamp(d.y,0.,1.)),az_=atan(d.z,d.x)*.1591549;vec2 q=vec2(az_,el_*.40),dr=vec2(uTime*.0006,-uTime*.0010);
      vec2 wq=q+(vec2(texture2D(uNoise,q*vec2(4.,4.6)+dr).r,texture2D(uNoise,q*vec2(4.,4.6)+vec2(.37,.11)-dr).r)-.5)*.045;
      // ก้อนควันจากเมฆปริมาตรจริงสองชั้นคนละขนาด
      vec4 s1=textureLod(uSky,vec2(wq.x+.21+uTime*.00035,1.-pow(clamp(wq.y*1.45+.10,0.,1.),.625)*.998),0.),s2=textureLod(uSky,vec2(wq.x*2.+.63-uTime*.0005,1.-pow(clamp(wq.y*1.9+.05,0.,1.),.625)*.998),0.);
      float b1=texture2D(uNoise,wq*vec2(3.,3.8)+dr).r,b2=texture2D(uNoise,wq*vec2(8.,10.)-dr*1.6).r,b3=texture2D(uNoise,wq*vec2(21.,25.)+dr*2.2).r;
      float pf=s1.g*s1.a*.55+s2.g*s2.a*.45,fb=b1*.50+b2*.32+b3*.18,hot=smoothstep(.34,.58,fb*.72+pf*.42),drk=smoothstep(.53,.36,b1*.55+b2*.33+b3*.12)*.95;float dm=1.-uNight*.70;
      vec3 fc=mix(vec3(.42,.105,.060),vec3(.92,.33,.155),hot);fc=mix(fc,vec3(1.,.56,.30),smoothstep(.48,.78,fb*.6+pf*.62)*.75);fc=mix(fc,vec3(.120,.046,.045),drk*(.62+.38*(1.-pf)));
      float lo_=smoothstep(.0,.16,d.y);fc=mix(fc,mix(vec3(.40,.55,.70),vec3(1.,.95,.87),smoothstep(.30,.75,fb*.62+pf*.5)),uCalm);fc=mix(fc,uHor/max(dm,.01),(1.-lo_)*.6);
      k.rgb=mix(k.rgb,fc*dm*(.80+.35*L_(k.rgb)),.82);c=mix(c,fc*dm,.80*lo_*(1.-uRain*.7)*(1.-uCalm*.45));}
     c=mix(c,k.rgb,k.a*.55);
     // เมฆฝนปิดฟ้า
     if(uRain>.01){float o1=texture2D(uNoise,u*.045+uTime*.0012).r,o2=texture2D(uNoise,u*.16-uTime*.0018).r;float o=o1*.65+o2*.35;vec3 oc=mix(uHor,uZen,.4)*(.42+.62*smoothstep(.3,.72,o))+uFlash*vec3(.5,.55,.7);c=mix(c,mix(oc,uHor*.86,exp(-d.y*7.)*.85),smoothstep(.0,.75,uRain+(o-.5)*.5)*.96);}}
   c=ecl(c,d,uSunDir,(1.-uNight)*(1.-uRain*.85)*(1.-uCalm));c=ecl(c,d,normalize(vec3(-.42,.62,-.5)),uNight*(1.-uRain*.85)*.9);gl_FragColor=vec4(c,1.);}`});const s=new T.Mesh(new T.SphereGeometry(1,24,16),m);s.frustumCulled=false;s.renderOrder=2;return s}
// ผืนน้ำเป็นวงซ้อนรอบกล้อง ถี่ตรงใกล้ ยกตัวตามลายคลื่นเดียวกับที่ใช้คิดแสง
function waterGeo(q){const A=q>1?160:q>0?108:80,B0=q>1?84:q>0?60:44,B=B0+7,k=Math.pow(790,1/B0),p=[0,0,0],ix=[];for(let j=0;j<=B;j++){const r=j<=B0?.55*Math.pow(k,j):434*Math.pow(1.45,j-B0);for(let i=0;i<A;i++){const a=(i+(j&1)*.5)/A*6.2831853;p.push(Math.cos(a)*r,0,Math.sin(a)*r)}}for(let i=0;i<A;i++)ix.push(0,1+(i+1)%A,1+i);for(let j=0;j<B;j++)for(let i=0;i<A;i++){const a=1+j*A+i,b=1+j*A+(i+1)%A,c=a+A,d=b+A;j&1?ix.push(a,b,d,a,d,c):ix.push(a,b,c,b,d,c)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);return g}
export function makeWater(q=1){const m=new T.ShaderMaterial({transparent:true,uniforms:G,
  vertexShader:`varying vec3 vW;uniform highp sampler2D uH;uniform sampler2D uWn;uniform vec3 uPl;uniform float uTime,uWind,uRain;${SWELL_GLSL}void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;float r=length(position.xz);if(r<420.){vec2 u=w.xz,f=(u+${HALF.toFixed(1)})/${CELL.toFixed(1)};float dep=24.;if(f.x>0.&&f.y>0.&&f.x<${N-1}.&&f.y<${N-1}.){ivec2 i=ivec2(floor(f));f=fract(f);dep=-mix(mix(texelFetch(uH,i,0).r,texelFetch(uH,i+ivec2(1,0),0).r,f.x),mix(texelFetch(uH,i+ivec2(0,1),0).r,texelFetch(uH,i+ivec2(1,1),0).r,f.x),f.y);}
    float l=log2(max(r*.06*19.7,1.))-1.;vec2 ua=u/52.+vec2(-uTime*.011,-uTime*.004),ub=mat2(.8,.6,-.6,.8)*u/19.+vec2(-uTime*.020,uTime*.006);float h=(textureLod(uWn,ua,max(l-1.5,0.)).b-.5)*1.35+(textureLod(uWn,ub,max(l,0.)).b-.5)*.55;w.y+=(h*.78*(.75+uWind*1.1+uRain*.9)*smoothstep(.5,9.,dep)*mix(.24,1.,smoothstep(1.5,10.,distance(u,uPl.xz)))+ashSwell(u,uTime,uWind,uRain,dep).x)*(1.-smoothstep(120.,420.,r));}gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`varying vec3 vW;uniform vec3 uZen,uHor,uSunDir,uSunGlow;uniform float uTime,uNight,uWind,uFog;uniform sampler2D uNoise,uWn,uWf;uniform highp sampler2D uH;${SKYFN}${LMFN}${SWELL_GLSL}${WAKE_GLSL}
  float hT(ivec2 i){return texelFetch(uH,clamp(i,ivec2(0),ivec2(${N-1})),0).r;}
  float hAt(vec2 w){vec2 f=(w+${HALF.toFixed(1)})/${CELL.toFixed(1)};if(f.x<0.||f.y<0.||f.x>${N}.||f.y>${N}.)return -24.;ivec2 i=ivec2(floor(f));f=fract(f);return mix(mix(hT(i),hT(i+ivec2(1,0)),f.x),mix(hT(i+ivec2(0,1)),hT(i+ivec2(1,1)),f.x),f.y);}
  void main(){vec3 V=vW-cameraPosition;float D=length(V);V/=D;vec2 u=vW.xz;float t=uTime,dep=max(-hAt(u),0.),calm=smoothstep(.2,4.5,dep);
   // คลื่น 3 ขนาด วิ่งคนละทิศ
   vec2 ua=u/52.+vec2(-t*.011,-t*.004),ub=mat2(.8,.6,-.6,.8)*u/19.+vec2(-t*.020,t*.006),uc=mat2(.36,-.93,.93,.36)*u/6.1+vec2(t*.034,-t*.028);
   vec3 na=texture2D(uWn,ua).rgb*2.-1.,nb=texture2D(uWn,ub).rgb*2.-1.,nc=texture2D(uWn,uc).rgb*2.-1.;
   float am=(.55+uWind*.65+uRain*.3)*(.35+.65*calm);vec2 sl=(na.xy*.30+vec2(nb.x*.8-nb.y*.6,nb.x*.6+nb.y*.8)*.20+vec2(nc.x*.36+nc.y*.93,-nc.x*.93+nc.y*.36)*.16*smoothstep(160.,10.,D))*am;
   if(uRain>.02&&D<45.){vec2 q=u*1.7;for(int i=0;i<2;i++){vec2 c=floor(q),f=fract(q)-.5;float r=fract(sin(dot(c,vec2(41.3,289.1)))*43758.5),p=fract(t*1.3+r),l=length(f-vec2(r-.5,fract(r*17.)-.5)*.5);sl+=normalize(f+.001)*sin((l-p*.45)*42.)*smoothstep(.10,.0,abs(l-p*.45))*(1.-p)*.35*uRain*smoothstep(45.,8.,D);q=q*1.37+7.3;}}
   vec3 wake=ashWake(u,D,dep,t);sl+=wake.yz+ashSwell(u,t,uWind,uRain,dep).yz*(1.-smoothstep(75.,200.,D));
   float far=smoothstep(40.,900.,D);vec3 n=normalize(vec3(-sl.x*(1.-far*.72),1.,-sl.y*(1.-far*.72)));float hgt=na.z*.6+nb.z*.4;
   float dl=1.-uNight*.86;vec3 lm_=uLP.w<.5?vec3(1.):lmW_(vW);vec3 sun=pow(clamp(uSunL*.36,0.,1.),vec3(.4545))*(.25+.75*lm_.x);
   // สีน้ำตามความลึก: น้ำกินแสงแดงก่อน
   vec3 ex=exp(-dep*vec3(.62,.115,.085));vec3 b=(vec3(.040,.026,.028)+vec3(.30,.17,.13)*ex*.85)*(.42+.62*dot(uHor,vec3(.33)))*mix(vec3(1.),sun,.35)*dl*(1.-uRain*.35);{float ja=smoothstep(560.,260.,length((u-vec2(740.,960.))*vec2(1.,.9)));b=mix(b,(vec3(.075,.040,.038)+vec3(.26,.15,.11)*ex*.8)*(.42+.62*dot(uHor,vec3(.33)))*mix(vec3(1.),sun,.35)*dl*(1.-uRain*.35),ja*.85);} // น้ำเขียวหยกแบบอ่าวพังงา
   // Cooler absorption body colour; warm hues remain in the reflected sky.
   vec3 bodyWater=mix(vec3(.021,.047,.060),vec3(.097,.182,.165),exp(-dep*.21))*dl*(.48+.58*dot(uHor,vec3(.333)))*(1.-uRain*.28);b=mix(b,bodyWater,.53);
   b+=vec3(.16,.045,.02)*max(hgt+.15,0.)*pow(max(dot(V,normalize(vec3(uSunDir.x,.05,uSunDir.z))),0.)*.75+.25,2.)*sun*dl*am*(1.-far*.6);
   vec3 R=reflect(V,n);R.y=abs(R.y)+.01;R=normalize(R);float nv=max(dot(-V,n),0.),fr=.022+.978*pow(1.-nv,5.);fr*=1.-far*.18;vec3 rs=skyC(R);vec4 ck=cloudC(R,rs,0.);rs=mix(rs,ck.rgb,ck.a*.9);if(uRain>.01)rs=mix(rs,uHor*.8,uRain*.8);vec3 c=mix(b,rs,fr);
   // แดดระยิบ และแสงจันทร์
   vec3 ld=uNight>.5?normalize(vec3(-.42,.62,-.5)):uSunDir;vec3 n2=normalize(vec3(-sl.x*1.25,1.,-sl.y*1.25));float rs2=max(dot(reflect(V,n2),ld),0.);c+=mix((uSunGlow*2.2+sun*.55),vec3(.62,.34,.26),uNight)*(pow(rs2,420.)*2.6+pow(rs2,60.)*.10)*(1.-uRain)*lm_.x;
   // ฟอง: แนวคลื่นซัดฝั่ง ขอบน้ำ และยอดคลื่น
   float fw=texture2D(uNoise,u*.021).r;if(dep<5.){float f1=texture2D(uWf,u*.13+vec2(t*.010,-t*.007)).r,f2=texture2D(uWf,u*.31-vec2(t*.016,t*.004)).r,ft=f1*.6+f2*.55;
     float ph=dep*.62+t*.115+fw*2.4,fp=fract(ph),bd=smoothstep(.45,.93,fp)*smoothstep(1.,.965,fp)*smoothstep(3.6,.35,dep)*smoothstep(.02,.18,dep);bd*=.45+.9*smoothstep(.30,.62,fw+sin(ph*.9)*.06);
     float tr=smoothstep(.0,.5,fp)*smoothstep(2.6,.2,dep)*.42;float ed=smoothstep(.42+.16*sin(t*.72+fw*22.),.0,dep);float k=max(max(bd,tr),ed*1.05);float fo=smoothstep(1.02-k*1.05,1.32-k*.95,ft)*smoothstep(.0,.12,k)+bd*bd*.35*ft;c=mix(c,vec3(.93,.97,.97)*(mix(uHor,vec3(1.),.62)*(.60+.40*sun))*dl,clamp(fo,0.,1.)*.92);}
   {float cp=texture2D(uWf,ua).b;float wc=smoothstep(.62,1.,cp)*smoothstep(.45,.85,texture2D(uNoise,u*.006+t*.003).r+uWind*.35+uRain*.15)*smoothstep(1.2,5.,dep)*smoothstep(700.,60.,D);if(wc>.01)c=mix(c,vec3(.93,.97,1.)*mix(uHor,vec3(1.),.5)*dl,wc*smoothstep(.25,.9,texture2D(uWf,u*.17).r+wc*.35)*.75);}
   if(wake.x>.005){vec2 q=u*.39+vec2(-t*.10,t*.048);float broad=texture2D(uWf,q*.76).r,detail=texture2D(uWf,mat2(.8,.6,-.6,.8)*q*2.8+vec2(t*.14,-t*.09)).r;float lace=smoothstep(.39,.71,broad*.62+detail*.38+wake.x*.26);float bubbles=smoothstep(.52,.85,detail)*smoothstep(.16,.48,wake.x);float op=clamp(wake.x*(.15+lace*.76+bubbles*.15),0.,.93);vec3 aerated=mix(b,vec3(.052,.151,.155)*dl,wake.x*.58);c=mix(c,aerated,wake.x*.27);vec3 froth=vec3(.87,.94,.96)*mix(uHor,vec3(1.),.68)*dl*(.7+.30*sun);c=mix(c,froth,op);}
   float hy=V.y*D*.0045,hf=abs(hy)<.002?1.:clamp((1.-exp(-hy))/hy,.3,1.7);float ff=1.-exp(-(pow(D*uFog,1.45)+D*uFog*.35)*hf)*(1.-(1.-exp(-D*uFog*1.4))*.22);float sw=dot(V,uSunDir),sw2=max(sw,0.);c=mix(c,ashHz(uHor,sw,0.)+uSunGlow*(pow(sw2,6.)*.55+sw2*sw2*.1),ff);
   float al=1.-exp(-dep*.42)*.94;gl_FragColor=vec4(c,mix(clamp(al,smoothstep(.0,.10,dep)*.12,.985),1.,max(ff,fr)));}`});
  const w=new T.Mesh(waterGeo(q),m);w.frustumCulled=false;w.renderOrder=1;return w}

// ---------- ฝน: เส้นฝนรอบกล้อง + วงน้ำกระเซ็นบนพื้น วาด 2 ครั้ง ไม่ฝนไม่วาด ----------
export function makeRain(q){const n=[420,760,1300][q>1?2:q>0?1:0],r=rng(77),p=[],k=[];for(let i=0;i<n;i++){const a=r(),b=r(),c=r(),d=r();for(const e of[0,1,2,3]){p.push(a,b,c);k.push(e&1?1:-1,e>>1,d)}}
  const ix=[];for(let i=0;i<n;i++){const o=i*4;ix.push(o,o+1,o+2,o+1,o+3,o+2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('k',new T.Float32BufferAttribute(k,3));g.setIndex(ix);
  const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:G,vertexShader:`attribute vec3 k;uniform float uTime,uWind,uRain;varying vec2 q;varying float f;void main(){const vec3 B=vec3(26.,18.,26.);vec3 v=vec3(1.6+uWind*3.,-(15.+k.z*5.),.8);vec3 w=cameraPosition+mod(position*B+v*uTime-cameraPosition,B)-B*.5;vec3 d=normalize(v),e=normalize(cross(d,w-cameraPosition));float D=distance(w,cameraPosition);w+=d*(k.y-.5)*(.6+.55*k.z)+e*k.x*(.0075+D*.0009);q=vec2(k.x,k.y);f=smoothstep(.7,2.5,D)*smoothstep(14.,8.,D)*step(k.z,uRain*1.15);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader:'uniform vec3 uHor;uniform float uRain,uFlash,uCalm;varying vec2 q;varying float f;void main(){float a=(1.-abs(q.x))*smoothstep(0.,.35,q.y)*smoothstep(1.,.7,q.y)*f*.58;if(a<.004)discard;gl_FragColor=vec4(mix(uHor,vec3(1.),.42)+uFlash*.4,a);}'}));m.frustumCulled=false;m.renderOrder=6;
  const ns=[110,220,360][q>1?2:q>0?1:0],p2=[],k2=[],i2=[];for(let i=0;i<ns;i++){const a=r(),b=r(),c=r();for(const e of[0,1,2,3]){p2.push(a,b,c);k2.push(e&1?1:-1,e>>1?1:-1)}const o=i*4;i2.push(o,o+2,o+1,o+1,o+2,o+3)}const g2=new T.BufferGeometry();g2.setAttribute('position',new T.Float32BufferAttribute(p2,3));g2.setAttribute('k',new T.Float32BufferAttribute(k2,2));g2.setIndex(i2);
  const s=new T.Mesh(g2,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:G,vertexShader:`attribute vec2 k;uniform float uTime,uRain;uniform vec3 uPl;uniform highp sampler2D uH;varying vec2 q;varying float f;void main(){float ph=fract(uTime*(1.9+position.y)+position.z*7.),c=floor(uTime*(1.9+position.y)+position.z*7.);vec2 h=fract(sin(vec2(c*12.9+position.x*311.7,c*7.7+position.y*183.3))*43758.5);vec2 w=uPl.xz+(h-.5)*22.;vec2 g=(w+${HALF.toFixed(1)})/${CELL.toFixed(1)};ivec2 i=ivec2(floor(g));g=fract(g);float a=texelFetch(uH,i,0).r,b=texelFetch(uH,i+ivec2(1,0),0).r,e=texelFetch(uH,i+ivec2(0,1),0).r,d=texelFetch(uH,i+ivec2(1,1),0).r,y=g.x+g.y<1.?a+(b-a)*g.x+(e-a)*g.y:d+(e-d)*(1.-g.x)+(b-d)*(1.-g.y);y=max(y,0.);float r=.05+.17*sqrt(ph);q=k;f=(1.-ph)*step(position.z,uRain*1.1)*step(abs(y-uPl.y),5.);gl_Position=projectionMatrix*viewMatrix*vec4(w.x+k.x*r,y+.035,w.y+k.y*r,1.);}`,
    fragmentShader:'uniform vec3 uHor;varying vec2 q;varying float f;void main(){float l=length(q),a=smoothstep(.62,.86,l)*smoothstep(1.,.88,l)*f*.5;if(a<.01)discard;gl_FragColor=vec4(mix(uHor,vec3(1.),.4),a);}'}));s.frustumCulled=false;s.renderOrder=3;
  const o=new T.Group();o.add(m,s);o.visible=false;
  // รอบอากาศ: ฝนไล่ช้าง ตกราวหนึ่งนาทีครึ่ง เว้นหลายนาที
  o.userData={t:0,next:300+Math.random()*260,len:0,f:0,force:0};
  o.step=(dt,snow)=>{const u=o.userData;u.t+=dt;if(!u.len&&u.t>u.next){u.len=75+Math.random()*50;u.t=0}let w=0;if(u.len){w=ss(0,16,u.t)*ss(u.len,u.len-18,u.t);if(u.t>u.len){u.len=0;u.t=0;u.next=330+Math.random()*330}}if(u.force)w=u.force;w*=1-snow;G.uRain.value=w;o.visible=w>.02;u.f=Math.max(0,u.f-dt*3.2);let th=0;if(w>.75&&Math.random()<dt*.055){u.f=1;th=1}G.uFlash.value=u.f>.55||u.f<.4?u.f*w:.12*w;return th};return o}
