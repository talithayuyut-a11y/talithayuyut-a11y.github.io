/* โหลดไม่สำเร็จต้องบอกและให้กดโหลดใหม่ ไม่ค้างหน้าโหลดเงียบ ๆ (ใช้ได้แม้ตัวเกมยังไม่ทันเริ่มทำงาน) */
if(typeof document!=='undefined')(function(){let done=0;const $=i=>document.getElementById(i),ready=()=>{const g=$('go');return g&&!g.hidden};
  window.__stuck=m=>{if(done||ready())return;done=1;const t=$('lt'),g=$('go'),b=$('lb');if(t)t.textContent=m;if(b)b.style.width='0';if(g){const u=new URL(location.href),safe=u.searchParams.get('safe')==='1';g.textContent=safe?'โหลดใหม่':'ลองโหมดเบา';g.hidden=false;g.onclick=()=>{if(safe)location.reload();else{u.searchParams.set('safe','1');u.searchParams.set('v','3611');location.replace(u.href)}}}};
  const M3='เบราว์เซอร์นี้เปิดกราฟิก 3 มิติไม่ได้ ปิดแท็บอื่นแล้วโหลดใหม่ หรือเปิดลิงก์ใน Safari หรือ Chrome',MN='โหลดไฟล์เกมไม่ครบ เช็กอินเทอร์เน็ตแล้วโหลดใหม่';
  addEventListener('error',e=>{if(e.target&&e.target.tagName==='SCRIPT')__stuck(MN);else if(/WebGL/i.test(e.message||''))__stuck(M3);else if(/game\.js|three\.module|import/i.test((e.filename||'')+(e.message||'')))__stuck('เปิดเกมไม่สำเร็จ แตะโหลดใหม่')},true)})();
/* หน้าเปิดมีชีวิต: รูปเดียวแยกเป็นชั้น แล้วขยับจริงทุกส่วนด้วย WebGL2 เส้นเดียว (ไม่ใช้ไลบรารี)
   ทำงานใน worker ได้ ภาพจึงไม่ค้างตอนเกมกำลังโหลดโลก ถ้าเครื่องไม่รองรับจะทำงานในหน้าเว็บตามปกติ */
(function(){
const W=2576,H=1449,SC=.9,AW=1600,AH=1360;
const SP={kael:[60,440,1125,1400,0,0,958,864],nyx:[1800,520,2485,1370,964,0,616,765],vex:[1045,415,1625,935,0,870,522,468],sw:[1365,50,1835,480,530,870,423,387],body:[1480,135,1715,515,960,870,212,342],flask:[1800,520,1915,675,1180,870,104,140]};
const VS=`#version 300 es
in vec2 p;uniform vec2 uV;uniform vec3 uC;uniform vec4 uQ,uU;uniform vec4 uP;uniform vec2 uO;out vec2 w,u;
void main(){vec2 q=mix(uQ.xy,uQ.zw,p);w=q;u=mix(uU.xy,uU.zw,p);vec2 d=q-uP.xy;float c=cos(uP.z),s=sin(uP.z);q=uP.xy+vec2(d.x*c-d.y*s,d.x*s+d.y*c)*uP.w+uO;
 vec2 e=(q-uC.xy)*uC.z;gl_Position=vec4(e.x/uV.x*2.,-e.y/uV.y*2.,0.,1.);}`;
const HD=`#version 300 es
precision highp float;in vec2 w,u;out vec4 o;uniform float t,uK;uniform vec2 uF;uniform sampler2D nz;
float ss(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}
float N(vec2 q){return texture(nz,q).r;}
float fk(float s){return ss(.22,.78,N(vec2(t*.21+s*.37,s*.61+t*.017)));}
vec3 pulse(vec3 c,float k,vec2 q){float l=ss(.16,.42,c.r-c.b)*ss(.38,.8,c.r),v=ss(.07,.24,min(c.r,c.b)-c.g)*ss(.38,.75,c.b),b=ss(.12,.34,c.b-c.r)*ss(.5,.85,c.b);
 float n=N(q*.0016+vec2(0.,-t*.035)),m=N(q*.0045+vec2(t*.05,t*.03));float a=.5+.5*sin(t*1.7+q.x*.004+n*7.);
 return c*(1.+k*(l*(-.20+.62*a*n*1.6+.22*m)+v*(-.16+.60*(.5+.5*sin(t*2.6+q.y*.012+m*6.)))+b*(-.15+.7*fk(1.))));}
`;
const FB=HD+`uniform sampler2D bg,m1,m2,em;uniform vec4 G[7];uniform vec2 D[7];
void main(){vec2 q=w;vec2 v=q/vec2(${W}.,${H}.);
 // ขยับเฉพาะจุดแบบนุ่ม: ปีศาจหายใจ แขนค้อน โดรน คน
 vec2 d=vec2(0.);for(int i=0;i<7;i++){vec2 e=(q-G[i].xy)/G[i].zw;d+=D[i]*exp(-dot(e,e));}
 vec4 a2=texture(m2,v);float dp=a2.r;q-=d;q-=uF*(dp-.30)*1.5;
 float sw=a2.g;q-=sw*vec2(9.*sin(t*1.5+q.x*.012+q.y*.008)+4.*sin(t*3.7+q.x*.03),3.5*sin(t*2.1+q.x*.02));
 vec3 E=texture(em,v+vec2(0.,.03)).rgb;q+=(vec2(N(q*.004+vec2(0.,t*.35)),N(q*.004+vec2(.4,t*.3)))-.5)*vec2(7.,5.)*E.b;
 v=q/vec2(${W}.,${H}.);
 vec4 m=texture(m1,v);vec2 f=(m.rg-.502)*2.;f*=ss(.012,.05,length(f));float sl=step(.5,m.b);
 float rn=N(v*3.1)*.7;float s=mix(.95,.085,sl),A=mix(62.,120.,sl);
 float p0=fract(t*s+rn),p1=fract(p0+.5),k=abs(p0*2.-1.);vec2 z=vec2(N(q*.006+t*.07)-.5,0.)*step(.4,-f.y)*22.*(1.-sl);
 vec2 g=f*A/vec2(${W}.,${H}.),zz=z/vec2(${W}.,${H}.);
 vec3 c=mix(texture(bg,v-g*(p0-.5)+zz*p0).rgb,texture(bg,v-g*(p1-.5)+zz*p1).rgb,k);
 c=pulse(c,a2.b*1.15,q);
 // แสงไฟวูบวาบอาบพื้น และแสงม่วงจากกระสุน
 float fl=.55+.45*fk(.3);vec2 e=(q-vec2(980.,1300.))/vec2(620.,250.);c*=1.+vec3(.85,.34,.08)*exp(-dot(e,e))*(fl-.45)*.75;
 e=(q-vec2(260.,1000.))/vec2(330.,300.);c*=1.+vec3(.9,.36,.1)*exp(-dot(e,e))*(fk(1.7)-.4)*.7;
 e=(q-vec2(1030.,1000.))/vec2(200.,170.);c*=1.+vec3(1.,.55,.2)*exp(-dot(e,e))*(uK<0.?0.:exp(-fract(t/1.5)*1.5*5.))*1.2;
 e=(q-vec2(2500.,600.))/vec2(330.,420.);c+=c*vec3(1.6,.9,2.3)*exp(-dot(e,e))*uK;
 // หมอกลอยเรี่ยพื้น
 float h=N(vec2(q.x*.00042-t*.0075,q.y*.0011+t*.003))*.6+N(vec2(q.x*.0011+t*.011,q.y*.0024))*.4;float hz=ss(520.,900.,q.y)*ss(1420.,1000.,q.y);c=mix(c,vec3(.56,.51,.46),ss(.42,.78,h)*hz*.34);
 o=vec4(c,1.);}`;
const FS=HD+`uniform sampler2D sp,al,sm;uniform vec4 uS;uniform vec3 uL;
void main(){vec3 m=texture(sm,u).rgb;vec2 q=w,px=1./vec2(${AW}.,${AH}.)*${SC};
 float ph=q.x*uS.z+q.y*uS.w;vec2 d=m.g*uS.xy*vec2(sin(ph-t*2.7)+.45*sin(ph*2.3-t*4.9),cos(ph*.9-t*2.3)+.4*sin(ph*2.1-t*4.1));
 vec2 v=u-d*px;float f=m.r;float rn=N(q*.0011)*.7,p0=fract(t*.95+rn),p1=fract(p0+.5),k=abs(p0*2.-1.);
 vec2 z=vec2((N(q*.007+t*.09)-.5)*26.,46.)*px*f;vec2 a=v+z*(p0-.5),b=v+z*(p1-.5);
 vec4 c=vec4(mix(texture(sp,a).rgb,texture(sp,b).rgb,k),mix(texture(al,a).r,texture(al,b).r,k));
 c.rgb=pulse(c.rgb,1.,q);c.rgb*=1.+uL;o=vec4(c.rgb*c.a,c.a);}`;
const FA=HD+`uniform sampler2D fx,em;uniform float uM;
vec3 ramp(float x){return mix(mix(vec3(.55,.07,.01),vec3(1.,.36,.05),ss(.15,.5,x)),vec3(1.,.82,.42),ss(.5,.95,x));}
void main(){vec2 v=w/vec2(${W}.,${H}.);
 // วงคมเคียว: พลังวิ่งวนตามวง
 vec2 c=(w-vec2(1400.,585.))/vec2(340.,222.);float an=atan(c.y,c.x),sp=fract((an+3.14159)/6.28318-t*.33);float R=ss(1760.,1740.,w.x)*ss(860.,800.,w.y+.0*w.x)*ss(.55,.75,length(c));
 vec2 j=vec2(N(w*.004+t*.1)-.5,N(w*.004+.5-t*.1)-.5)*6./vec2(${W}.,${H}.);vec3 a=texture(fx,v+j).rgb;
 float jet=1.-R;float I=R*(.62+2.1*exp(-sp*5.5)*ss(0.,.05,sp)+.25*N(w*.006-t*.2))+jet*step(w.x,1800.)*(.75+.7*N(vec2(w.x*.004-t*.9,w.y*.004-t*1.1)))+step(2300.,w.x)*uM;
 vec3 o3=a*I;
 // เปลวไฟเสริม เลียขึ้นจากจุดที่ไหม้จริงในรูป
 vec3 E=texture(em,v+vec2((N(w*.005+vec2(0.,t*.5))-.5)*.010,.012)).rgb;
 if(E.r+E.g>.01){float n=N(vec2(w.x*.0052,w.y*.0031+t*.62))*.62+N(vec2(w.x*.0125+.3,w.y*.0072+t*1.12))*.38;float s=ss(.50,.80,n+.16*(E.r+E.g));o3+=ramp(s)*s*E.r*.50+mix(vec3(.45,.10,.95),vec3(.92,.66,1.),s)*s*E.g*.7;}
 o3+=vec3(1.,.42,.12)*E.b*.055*(.6+.4*fk(.8))*step(w.x,1500.)+vec3(.5,.2,1.)*E.b*.05*step(1500.,w.x);
 o=vec4(o3,0.);}`;
// อนุภาค: ชนิด 0 สะเก็ดไฟลอย 1 ประกายทั่ง 2 ละอองม่วง 3 เถ้าลอย 4 ใบไม้ร่วง 5 ดวงเรือง 6 กระแสวน
const VP=`#version 300 es
in vec4 a,b;uniform vec2 uV;uniform vec3 uC;uniform vec2 uF;uniform float t,uD,uM;out vec4 c;out float r,kd;
float h(float x){return fract(sin(x*91.7)*43758.5);}
void main(){float k=a.w,q=b.w;vec2 p=a.xy;float s=b.x,L=1.;vec4 col=vec4(1.);r=0.;kd=k;
 if(k<.5){float l=b.y,f=fract(t/l+q);float n=floor(t/l+q);p+=vec2((h(n+q)-.5)*b.z,(h(n+q+3.)-.5)*b.z*.35);p+=vec2(f*l*(18.+40.*h(q+7.))+sin(t*2.2+q*50.)*14.*f,-f*l*(90.+110.*h(q+1.)));L=smoothstep(0.,.08,f)*pow(1.-f,1.2)*(.6+.4*sin(t*19.+q*80.));col=vec4(mix(vec3(1.,.30,.05),vec3(1.,.72,.30),1.-f),1.);}
 else if(k<1.5){float f=fract(t/1.5)*1.5,l=.35+.55*h(q*3.);float an=-2.9+2.7*h(q),v=260.+520.*h(q+2.);p+=vec2(cos(an),sin(an))*v*f*(1.-f*.35)+vec2(0.,430.*f*f);L=step(f,l)*(1.-f/l);col=vec4(1.,.78,.38,1.);r=atan(sin(an)*v+860.*f,cos(an)*v);}
 else if(k<2.5){float l=b.y,f=fract(t/l+q),n=floor(t/l+q);p+=vec2((h(n+q)-.5),(h(n+q+3.)-.5))*b.z+a.z*vec2(.72,.69)*f*170.+vec2(sin(t*3.+q*40.)*9.,-f*30.*(1.-a.z));L=smoothstep(0.,.1,f)*(1.-f);col=vec4(mix(vec3(.55,.20,1.),vec3(.95,.70,1.),h(q)),1.);}
 else if(k<3.5){p.x=mod(a.x+t*(16.+30.*q)+sin(t*.7+q*30.)*40.,${W+200}.)-100.;p.y=mod(a.y-t*(8.+16.*q)*(q>.5?1.:-1.),${H}.);p+=uF*b.y*2.;L=.55*b.z;col=vec4(vec3(.80,.74,.68),.0);if(q>.72)col=vec4(1.,.50,.18,1.);}
 else if(k<4.5){float l=b.y,f=fract(t/l+q);p+=vec2(f*330.+sin(t*1.6+q*30.)*46.,f*860.);L=smoothstep(0.,.05,f)*smoothstep(1.,.85,f);col=vec4(.30+.12*h(q),.34,.14,.0);r=t*2.+q*20.;}
 else if(k<5.5){L=b.y*(.70+.30*sin(t*b.z+q*9.));if(q>8.)L*=uM;col=vec4(a.z<.5?vec3(1.,.42,.10):a.z<1.5?vec3(.62,.25,1.):a.z<2.5?vec3(.35,.70,1.):a.z<3.5?vec3(1.,.16,.10):vec3(1.,.82,.45),1.);p+=uF*.6;}
 else{float l=b.y,f=fract(t/l+q);float R=mix(b.z,18.,pow(f,.8)),an=q*37.+f*(5.+3.*h(q));p+=vec2(cos(an),sin(an)*.92)*R;L=smoothstep(0.,.15,f)*smoothstep(1.,.8,f);col=vec4(h(q+5.)>.7?vec3(.25,1.,.75):vec3(.72,.42,1.),1.);}
 vec2 e=(p-uC.xy)*uC.z;gl_Position=vec4(e.x/uV.x*2.,-e.y/uV.y*2.,0.,1.);gl_PointSize=clamp(s*uC.z*uD,1.,900.);c=vec4(col.rgb*L,col.a>.5?0.:L);}`;
const FP=`#version 300 es
precision highp float;in vec4 c;in float r,kd;out vec4 o;void main(){vec2 q=gl_PointCoord-.5;float a;
 if(kd>.5&&kd<1.5){float C=cos(r),S=sin(r);q=vec2(q.x*C+q.y*S,-q.x*S+q.y*C);a=smoothstep(.09,.0,abs(q.y))*smoothstep(.5,.1,abs(q.x));}
 else if(kd>3.5&&kd<4.5){float C=cos(r),S=sin(r);q=vec2(q.x*C+q.y*S,-q.x*S+q.y*C);a=smoothstep(.5,.42,length(q*vec2(1.,2.6+1.4*sin(r*.7))));}
 else{float l=length(q)*2.;a=kd>4.5&&kd<5.5?pow(max(1.-l,0.),2.4):smoothstep(1.,.0,l);a=kd<5.5&&kd>4.5?a:a*a*1.3;}
 o=c*a;}`;
/* โลโก้ 3 มิติ: ตัวอักษรเหล็กหลอมแตกเป็นชิ้น บินมาประกอบกัน แล้วเอียงตามนิ้ว ลาวาไหลในรอยแตก ด้านหลังเป็นสุริยคราส */
const LGL=`#version 300 es
precision highp float;precision highp sampler2D;
uniform float T,H0;uniform vec2 uRot;uniform vec4 uL[4],uF;
mat3 rot(vec3 a,float t){float c=cos(t),s=sin(t),k=1.-c;return mat3(a.x*a.x*k+c,a.y*a.x*k+a.z*s,a.z*a.x*k-a.y*s,a.x*a.y*k-a.z*s,a.y*a.y*k+c,a.z*a.y*k+a.x*s,a.x*a.z*k+a.y*s,a.y*a.z*k-a.x*s,a.z*a.z*k+c);}
mat3 view(){float a=uRot.x,b=uRot.y;return mat3(cos(a),0.,-sin(a),0.,1.,0.,sin(a),0.,cos(a))*mat3(1.,0.,0.,0.,cos(b),sin(b),0.,-sin(b),cos(b));}
vec4 proj(vec3 p){float D=9.;return vec4((p.xy+uF.xy)*uF.zw*D,(-p.z*.08)*D/9.,D-p.z);}
`;
const LVS=LGL+`layout(location=0) in vec3 p;layout(location=1) in vec2 uv;layout(location=2) in vec4 n;layout(location=3) in uint id;uniform sampler2D uPc;
out vec2 u;out vec3 vN,vP,vL;out float hot,small,side;flat out mat3 M;
void main(){vec4 c=texelFetch(uPc,ivec2(int(id),0),0);int l=int(floor(c.w+.001));float o=fract(c.w)*2.;vec4 L=uL[l];small=l>1?1.:0.;
 float t0=L.w+o*.42+c.z*.16,dur=small>.5?.7:.62,k=clamp((T-t0)/dur,0.,1.),e=1.-pow(1.-k,3.6),q=1.-e;
 vec3 ax=normalize(vec3(sin(c.z*51.),cos(c.z*37.),sin(c.z*83.+1.)));mat3 R=rot(ax,q*(small>.5?0.:5.+3.*c.z));
 vec3 d=p-vec3(c.xy,0.);vec3 off=small>.5?vec3(0.,0.,q*1.2):vec3(c.xy*vec2(.9,1.6)+vec2(sin(c.z*71.),cos(c.z*97.)+.6)*2.2,3.+3.*c.z)*q;
 float br=(1.-small)*(.5+.5*sin(T*.9+c.z*20.));off+=vec3(normalize(c.xy+vec2(.001))*.003,.010)*br;
 float land=T-t0-dur*.55;hot=small>.5?0.:exp(-max(land,0.)*1.1)*step(.001,k)*.66;
 vec3 q3=(R*d+vec3(c.xy,0.)+off)*L.z+vec3(L.xy,0.);mat3 Vw=view();q3=Vw*q3;M=Vw*R;vN=n.xyz;side=n.w;vL=p;vP=q3;u=uv;gl_Position=k<=0.?vec4(2.,2.,2.,1.):proj(q3);}`;
const LFS=LGL+`in vec2 u;in vec3 vN,vP,vL;in float hot,small,side;flat in mat3 M;uniform sampler2D uA,nz;out vec4 o;
float ss(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}
vec3 bb(float h){return vec3(1.,.30,.045)*ss(0.,.55,h)*1.05+vec3(.35,.42,.10)*ss(.42,.95,h)+vec3(.10,.24,.42)*ss(.85,1.5,h);}
vec3 env(vec3 r,float g){float y=r.y;vec3 c=mix(vec3(.028,.022,.024),vec3(.17,.12,.115),ss(-.7,.8,y));
 c+=vec3(1.,.95,.90)*1.5*ss(.42-g*.3,.80+g*.2,y)*(1.-.5*ss(.2,.9,abs(r.x)));
 c+=vec3(1.,.34,.12)*.24*exp(-pow((y+.12)/(.20+g*.2),2.));
 c+=vec3(.45,.62,1.)*.35*ss(.45,.95,-r.x)*ss(-.4,.3,y);
 float sw=mod(T*.55,5.2)-2.2;c+=vec3(1.,.90,.74)*2.3*exp(-pow((r.x*.9+r.y*.55-sw)/(.10+g*.12),2.));return c;}
void main(){vec4 a=texture(uA,u);vec3 n;if(side<.5){vec2 q=(a.xy-.502)*2.;n=vec3(q,sqrt(max(.02,1.-dot(q,q))));}else n=normalize(vN+(texture(nz,vL.xy*1.3+vL.z*2.).r-.5)*.55);
 n=normalize(M*n);vec3 V=normalize(vec3(-vP.xy*.6,9.-vP.z));vec3 r=reflect(-V,n);float nv=max(dot(n,V),0.);
 float g1=texture(nz,vL.xy*.55).r,g2=texture(nz,vL.xy*2.3+.3).r,cav=side<.5?a.b:.42,wear=ss(.56,.80,cav),dirt=ss(.52,.28,cav);
 float ro=clamp(.30+.35*g2+dirt*.4-wear*.25,.08,1.);vec3 al=small>.5?mix(vec3(1.,.80,.50),vec3(.62,.38,.16),dirt):mix(mix(vec3(.66,.645,.63),vec3(.27,.245,.24),ss(.35,.72,g1*.6+g2*.4)),vec3(.05,.035,.03),dirt*.9);al=mix(al,small>.5?vec3(1.,.86,.60):vec3(.98,.95,.92),wear*.85);
 vec3 c=al*env(r,ro)*1.35;c+=al*(.10+.55*max(dot(n,normalize(vec3(-.35,.75,.6))),0.));c+=al*pow(max(dot(reflect(-normalize(vec3(-.35,.7,.75)),n),V),0.),mix(60.,12.,ro))*1.4;
 c+=vec3(1.,.36,.10)*pow(1.-nv,3.)*.42*(1.-small*.5);if(side>.5)c*=mix(.95,.30,ss(.02,-.13,vL.z));
 if(small<.5){float y=vL.y,f=texture(nz,vec2(vL.x*.42,vL.y*.5-T*.10)).r*.6+texture(nz,vec2(vL.x*1.1+.4,vL.y*1.2-T*.21)).r*.4;
  float h=ss(.16,-.62,y+(f-.5)*.75);float pu=.62+.38*sin(T*1.5+vL.x*2.2+f*8.),ck=side<.5?a.a:ss(.03,-.10,vL.z)*.45;
  float em=ck*(.80+.65*h)*pu+h*h*(.16+.78*ss(.40,.76,f))*(1.-wear*.4)+hot*(.35+.75*ck+.3*f);c=mix(c,c*.35,clamp(em*.9,0.,.85));c+=bb(em*1.05)*1.25;}
 c=c/(1.+c*.22);o=vec4(pow(clamp(c,0.,1.6),vec3(.92)),1.);}`;
const LVQ=LGL+`layout(location=0) in vec2 p;out vec2 q;uniform vec4 uB;void main(){q=p*2.-1.;vec3 w=view()*vec3(uB.xy+q*uB.z,uB.w);gl_Position=proj(w);}`;
const LFE=LGL+`in vec2 q;out vec4 o;uniform sampler2D nz;float ss(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}
void main(){float R=length(q)/.46,an=atan(q.y,q.x),I=ss(.15,1.5,T);float n=texture(nz,vec2(an*.4775,R*.22-T*.022)).r*.6+texture(nz,vec2(an*1.4324,R*.5-T*.05)).r*.4,n2=texture(nz,vec2(an*.9549+.3,R*.10-T*.012)).r;
 float px=fwidth(R),disc=ss(1.+px,1.-px,R),co=exp(-max(R-1.,0.)*(4.2-2.6*n2))*(.35+1.25*n)*ss(2.15,1.35,R),ri=exp(-abs(R-1.)*46.),w=ss(-1.,1.,sin(an-.7+.12*sin(T*.3)));
 vec3 c=vec3(1.,.27,.06)*co*.50+vec3(1.,.60,.28)*co*co*.22+vec3(1.,.90,.74)*ri*(.18+1.25*w);c*=(1.-disc*.985);float al=max(disc*.72,ss(2.15,.8,R)*.55)*I;
 o=vec4(c*I*(1.+.5*exp(-abs(T-1.55)*5.)),al);}`;
const LVP=LGL+`layout(location=0) in vec4 a;out float al;out vec3 cc;uniform float uS;float h(float x){return fract(sin(x*91.7)*43758.5);}
void main(){float l=1.4+2.2*a.w,f=fract(T/l+a.z*7.),n=floor(T/l+a.z*7.);vec3 p=vec3(a.x+(h(n+a.z)-.5)*.5,a.y,.12);p+=vec3(f*l*(.10+.35*h(a.w))+sin(T*2.+a.z*50.)*.05*f,f*l*(.25+.35*h(a.z)),f*.5);al=smoothstep(0.,.1,f)*pow(1.-f,1.4)*smoothstep(.8,2.,T);cc=mix(vec3(1.,.25,.04),vec3(1.,.72,.32),1.-f);gl_Position=proj(view()*p);gl_PointSize=clamp(uS*(.018+.030*a.w)*(1.-f*.5),1.,40.);}`;
const LFP=LGL+`in float al;in vec3 cc;out vec4 o;void main(){float d=length(gl_PointCoord-.5)*2.;float k=pow(max(1.-d,0.),1.8)*al;o=vec4(cc*k*1.6,0.);}`;
const LVC=`#version 300 es
layout(location=0) in vec2 p;uniform vec4 r;out vec2 u;void main(){u=p;gl_Position=vec4(mix(r.xy,r.zw,p),0.,1.);}`;
const LFC=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D c;uniform float g;void main(){vec4 a=textureLod(c,u,0.);vec3 b=vec3(0.);b+=max(textureLod(c,u,2.).rgb-.42,0.)*.30;b+=max(textureLod(c,u,3.5).rgb-.30,0.)*.55;b+=max(textureLod(c,u,5.).rgb-.16,0.)*.62;float sh=max(textureLod(c,u,4.).a*1.15,textureLod(c,u,5.2).a*.9);o=vec4(a.rgb+b*vec3(1.,.72,.5)*g,max(a.a,clamp(sh,0.,1.)*.74));}`;
const LFG=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform float por;float ss(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}void main(){float y=u.y,a=por>.5?max(ss(.545,.700,y),.95*(1.-ss(.0,.27,y))):max(.72*ss(.52,1.02,y),.80*(1.-ss(-.12,.33,y)));o=vec4(vec3(.043,.055,.067)*a,a);}`;
function mkLogo(gl,D,atlas,nzPx){// D: ข้อมูลโมเดล · atlas: ภาพผิว
  const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error('logo '+gl.getShaderInfoLog(x));return x};
  const pg=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i).name.replace('[0]','');u[a]=gl.getUniformLocation(p,a)}return{p,u}};
  const P1=pg(LVS,LFS),P2=pg(LVQ,LFE),P3=pg(LVP,LFP),P4=pg(LVC,LFC),P5=pg(LVC,LFG),bs=atob(D.b),by=new Uint8Array(bs.length);for(let i=0;i<bs.length;i++)by[i]=bs.charCodeAt(i);
  const n=D.n,al=x=>x+3&~3,o1=al(n*6),o2=o1+n*4,o3=o2+n*4,o4=o3+al(n*2),vb=gl.createBuffer(),ib=gl.createBuffer(),va=gl.createVertexArray();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,vb);
  {const f=new Float32Array(n*3),q=new Int16Array(by.buffer,0,n*3);for(let i=0;i<f.length;i++)f[i]=q[i]/32767*D.s;gl.bufferData(gl.ARRAY_BUFFER,f.byteLength+n*10,gl.STATIC_DRAW);gl.bufferSubData(gl.ARRAY_BUFFER,0,f);gl.bufferSubData(gl.ARRAY_BUFFER,f.byteLength,by.subarray(o1,o1+n*4));gl.bufferSubData(gl.ARRAY_BUFFER,f.byteLength+n*4,by.subarray(o2,o2+n*4));gl.bufferSubData(gl.ARRAY_BUFFER,f.byteLength+n*8,by.subarray(o3,o3+n*2));const b=f.byteLength;for(let i=0;i<4;i++)gl.enableVertexAttribArray(i);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);gl.vertexAttribPointer(1,2,gl.UNSIGNED_SHORT,true,0,b);gl.vertexAttribPointer(2,4,gl.BYTE,true,0,b+n*4);gl.vertexAttribIPointer(3,1,gl.UNSIGNED_SHORT,0,b+n*8)}
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,by.subarray(o4,o4+D.i*2),gl.STATIC_DRAW);
  const vq=gl.createVertexArray();gl.bindVertexArray(vq);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const NP=130,vp=gl.createVertexArray(),pb=gl.createBuffer();let land=null;
  const U=11,tx=(u,f)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t);f();return t},par=(m,M,w)=>{gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,m);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,M);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w)};
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
  const tA=tx(U,()=>{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,atlas);gl.generateMipmap(gl.TEXTURE_2D);par(gl.LINEAR_MIPMAP_LINEAR,gl.LINEAR,gl.CLAMP_TO_EDGE)});atlas.close&&atlas.close();
  const tP=tx(U+1,()=>{const f=new Float32Array(D.p.length*4);D.p.forEach((p,i)=>f.set([p[0],p[1],p[2],p[3]+Math.min(.49,p[4]*.5)],i*4));gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,D.p.length,1,0,gl.RGBA,gl.FLOAT,f);par(gl.NEAREST,gl.NEAREST,gl.CLAMP_TO_EDGE)});
  if(nzPx)tx(8,()=>{gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,128,128,0,gl.RED,gl.UNSIGNED_BYTE,nzPx);gl.generateMipmap(gl.TEXTURE_2D);par(gl.LINEAR_MIPMAP_LINEAR,gl.LINEAR,gl.REPEAT)});
  // ภาพพักแบบลบรอยหยัก 4 เท่า
  let F=null;const size=(w,h)=>{if(F&&F.w==w&&F.h==h)return;if(F){gl.deleteFramebuffer(F.a);gl.deleteFramebuffer(F.b);gl.deleteRenderbuffer(F.c);gl.deleteRenderbuffer(F.d);gl.deleteTexture(F.t)}
    const a=gl.createFramebuffer(),b=gl.createFramebuffer(),c=gl.createRenderbuffer(),d=gl.createRenderbuffer(),s=Math.min(4,gl.getParameter(gl.MAX_SAMPLES));gl.bindFramebuffer(gl.FRAMEBUFFER,a);gl.bindRenderbuffer(gl.RENDERBUFFER,c);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,s,gl.RGBA8,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,c);gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,s,gl.DEPTH_COMPONENT16,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);
    const t=tx(U+2,()=>{gl.texStorage2D(gl.TEXTURE_2D,Math.floor(Math.log2(Math.max(w,h)))+1,gl.RGBA8,w,h);par(gl.LINEAR_MIPMAP_LINEAR,gl.LINEAR,gl.CLAMP_TO_EDGE)});gl.bindFramebuffer(gl.FRAMEBUFFER,b);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);F={w,h,a,b,c,d,t}};
  // r: กรอบบนผืนภาพ (พิกเซลจริง นับจากมุมซ้ายบน) · PW PH ขนาดผืน
  const rot=[0,0];
  return{dur:3.4,shade(PW,PH){gl.viewport(0,0,PW,PH);gl.useProgram(P5.p);gl.uniform4f(P5.u.r,-1,-1,1,1);gl.uniform1f(P5.u.por,PH>PW?1:0);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.bindVertexArray(vq);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)},draw(T,r,PW,PH,o={}){const m=.10,x0=Math.floor(r.x-r.w*m),ld=r.w>r.h*2.6,kh=ld?1.9:1.72,y0=Math.floor(r.y-r.h*(kh-1)/2),w=Math.max(8,Math.ceil(r.w*(1+2*m))),h=Math.max(8,Math.ceil(r.h*kh));size(w,h);
    if(land!==ld){land=ld;const f=new Float32Array(NP*4);let sd=77;const R=()=>(sd=sd*48271%2147483647)/2147483647;for(let i=0;i<NP;i++)f.set(ld?[(R()-.5)*8,-.5+R()*.8,R(),R()]:[(R()-.5)*4,(R()<.5?.55:-.55)-.45+R()*.8,R(),R()],i*4);gl.bindVertexArray(vp);gl.bindBuffer(gl.ARRAY_BUFFER,pb);gl.bufferData(gl.ARRAY_BUFFER,f,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0)}
    // หน่วยของโลโก้ให้พอดีกรอบ: แนวตั้งซ้อนสองบรรทัด แนวนอนเรียงบรรทัดเดียว
    const cw=ld?8.7:4.5,ch=ld?2.15:3.35,u=Math.min(r.w/cw,r.h/ch),L=ld?[-2.12,0,1,.25, 2.14,0,1,.55, 0,.92,1,1.35, 0,-.86,1.15,1.5]:[0,.55,1,.25, 0,-.58,1,.6, 0,1.34,1.1,1.35, 0,-1.40,1.32,1.5],cy=ld?.02:.0;
    rot[0]+=((o.rx||0)*.38+.17*Math.sin(T*.55)-rot[0])*.08;rot[1]+=((o.ry||0)*.22+.055*Math.sin(T*.43+1)-rot[1])*.08;if(T<.1){rot[0]=-.5;rot[1]=.2}
    const Fv=[0,-cy,2*u/w,2*u/h],set=P=>{gl.useProgram(P.p);gl.uniform1f(P.u.T,T);P.u.uRot&&gl.uniform2f(P.u.uRot,rot[0],rot[1]);P.u.uF&&gl.uniform4f(P.u.uF,...Fv);P.u.uL&&gl.uniform4fv(P.u.uL,L);P.u.uA&&gl.uniform1i(P.u.uA,U);P.u.uPc&&gl.uniform1i(P.u.uPc,U+1);P.u.nz&&gl.uniform1i(P.u.nz,8)};
    gl.bindFramebuffer(gl.FRAMEBUFFER,F.a);gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    if(!o.noring){set(P2);gl.uniform4f(P2.u.uB,0,ld?.0:.02,ld?2.45:3.7,-.35);gl.bindVertexArray(vq);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.BLEND);set(P1);gl.bindVertexArray(va);gl.drawElements(gl.TRIANGLES,D.i,gl.UNSIGNED_SHORT,0);
    gl.depthMask(false);gl.enable(gl.BLEND);set(P3);gl.uniform1f(P3.u.uS,u*1.6);gl.bindVertexArray(vp);gl.drawArrays(gl.POINTS,0,NP);gl.depthMask(true);gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,F.a);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,F.b);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.invalidateFramebuffer&&0;
    gl.activeTexture(gl.TEXTURE0+U+2);gl.bindTexture(gl.TEXTURE_2D,F.t);gl.generateMipmap(gl.TEXTURE_2D);
    gl.viewport(0,0,PW,PH);gl.useProgram(P4.p);gl.uniform1i(P4.u.c,U+2);gl.uniform1f(P4.u.g,1);const X=v=>v/PW*2-1,Y=v=>1-v/PH*2;gl.uniform4f(P4.u.r,X(x0),Y(y0+h),X(x0+w),Y(y0));gl.bindVertexArray(vq);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.bindVertexArray(null)}}}

function start(cv,o){// o:{w,h,dpr,img(name)->Promise,raf,now,ready}
  const gl=cv.getContext('webgl2',{alpha:false,antialias:false,depth:false,powerPreference:'high-performance'});if(!gl)throw Error('gl');
  cv.addEventListener('webglcontextlost',()=>{if(st.run){st.run=0;o.lost&&o.lost()}});
  const st={w:o.w,h:o.h,dpr:o.dpr,drag:0,vx:0,cam:0,pan:0,run:1,hold:0,slow:1,lg:o.lgr||null,rx:0,ry:0};
  const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x};
  const pg=(v,f,at)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));at.forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i).name.replace('[0]','');u[a]=gl.getUniformLocation(p,a)}return{p,u}};
  const PB=pg(VS,FB,['p']),PS=pg(VS,FS,['p']),PA=pg(VS,FA,['p']),PP=pg(VP,FP,['a','b']);
  const TX={bg:0,m1:1,m2:2,em:3,sp:4,al:5,sm:6,fx:7,nz:8};
  const tex=(i,src,mip,rep)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
    if(src.px)gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,src.n,src.n,0,gl.RED,gl.UNSIGNED_BYTE,src.px);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB8,gl.RGB,gl.UNSIGNED_BYTE,src);
    if(mip)gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);const r=rep?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,r);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,r);src.close&&src.close()};
  // ลายสุ่มนุ่มแบบต่อขอบ
  {const n=128,px=new Uint8Array(n*n);let sd=7;const rd=()=>(sd=(sd*16807)%2147483647)/2147483647;const f=new Float32Array(n*n);for(const[c,a]of[[4,.42],[8,.28],[16,.18],[32,.12]]){const g=Array.from({length:c*c},rd);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n*c,v=y/n*c,i=u|0,j=v|0,s=q=>q*q*(3-2*q),fu=s(u-i),fv=s(v-j),G=(a,b)=>g[(b%c)*c+a%c];f[y*n+x]+=a*((G(i,j)*(1-fu)+G(i+1,j)*fu)*(1-fv)+(G(i,j+1)*(1-fu)+G(i+1,j+1)*fu)*fv)}}let lo=9,hi=-9;for(const v of f){lo=Math.min(lo,v);hi=Math.max(hi,v)}for(let i=0;i<n*n;i++)px[i]=(f[i]-lo)/(hi-lo)*255;gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);tex(8,{px,n},1,1)}
  const va=gl.createVertexArray();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  let NP=0;const vp=gl.createVertexArray();{const P=[];let sd=11;const R=()=>(sd=(sd*48271)%2147483647)/2147483647,add=(...v)=>P.push(...v);
    const CH=[[150,700],[125,810],[170,920],[270,1010],[390,1080],[520,1140],[680,1205],[840,1275]];
    // a: x y z ชนิด · b: ขนาด อายุ ช่วงกระจาย สุ่ม
    for(let i=0;i<96;i++){const c=CH[i%8];add(c[0],c[1],0,0, 5+7*R(),1.3+1.8*R(),110,R())}
    for(let i=0;i<120;i++)add(780+R()*460,1330+R()*70,0,0, 5+9*R(),1.4+2.2*R(),200,R());
    for(let i=0;i<46;i++)add(805,500,0,0, 4+7*R(),1.2+1.6*R(),130,R());
    for(let i=0;i<90;i++)add(1030,1000,0,1, 16+22*R(),0,0,R());
    for(let i=0;i<46;i++)add(1325,925,1,2, 5+9*R(),.6+.8*R(),40,R());for(let i=0;i<26;i++)add(1165,800,.6,2, 4+7*R(),.6+.7*R(),30,R());for(let i=0;i<26;i++)add(2300,900,0,2, 4+7*R(),1+1.2*R(),80,R());for(let i=0;i<40;i++)add(1690,300,0,2, 3+6*R(),1+1.4*R(),420,R());
    for(let i=0;i<150;i++)add(R()*W,R()*H,0,3, 3+7*R()*R(),R(),.35+.65*R(),R());
    for(let i=0;i<16;i++)add(60+R()*640,120+R()*90,0,4, 9+9*R(),9+7*R(),0,R());for(let i=0;i<6;i++)add(2130+R()*200,60+R()*60,0,4, 8+8*R(),10+6*R(),0,R());
    for(let i=0;i<90;i++)add(1862,620,0,6, 5+9*R(),1.6+2.4*R(),150+90*R(),R());
    // ดวงเรือง: สี 0 ส้ม 1 ม่วง 2 ฟ้า 3 แดง 4 ทอง · b: ขนาด แรง จังหวะ สุ่ม(>8 = ประกายปืน)
    [[1066,228,0,90,.55,2.1],[1108,222,0,90,.55,2.1],[1085,265,0,250,.50,2.1],[1090,350,0,240,.28,2.1],[656,552,3,70,.60,2.7],[690,550,3,56,.45,2.7],[1398,488,1,105,.60,3.1],[1440,487,1,105,.60,3.1],[830,475,0,430,.34,6.3],[1000,1290,0,820,.34,7.1],[250,960,0,620,.20,6.7],[1030,995,4,330,.34,9],[1717,772,4,230,.42,2.3],[1862,615,1,560,.30,2.2],[1862,615,4,170,.34,3.3],[2305,955,1,300,.42,5.2],[1497,308,3,150,.50,4.1],[1688,245,3,170,.50,3.7],[1165,790,1,150,.40,9],[1315,915,1,230,.50,8],[1438,850,2,90,.5,12],[1600,800,2,90,.5,13],[1762,1048,2,150,.6,17],[740,850,0,150,.4,9],[1105,600,1,300,.22,2.6]].forEach(([x,y,c,s,l,f])=>add(x,y,c,5, s,l,f,R()));
    add(2482,592,1,5, 760,1.15,0,9);add(2484,592,4,5, 210,1.0,0,9);
    NP=P.length/8;gl.bindVertexArray(vp);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(P),gl.STATIC_DRAW);for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,i*16)}}
  const use=P=>{gl.useProgram(P.p);for(const k in TX)if(P.u[k])gl.uniform1i(P.u[k],TX[k])};
  let T=0,last=0,vx=0,cv_=0,LG=null,LT=-1;const ease=x=>x*x*x*(x*(x*6-15)+10);
  // กล้องแนวตั้ง: ไล่ดูทีละตัว แตะลากเองได้
  const SH=[[575,4.6],[1345,4.8],[2090,4.6],[1345,3.8]],MV=3.6;
  function auto(t){let L=0;for(const s of SH)L+=s[1]+MV;let q=t%L;for(let i=0;i<SH.length;i++){const s=SH[i],n=SH[(i+1)%SH.length];if(q<s[1])return s[0];q-=s[1];if(q<MV)return s[0]+(n[0]-s[0])*ease(q/MV);q-=MV}return SH[0][0]}
  let camx=null,tauto=0;
  function draw(now){let raw=now-last;last=now;{const k=Math.round(raw/16.6667);if(k>0&&k<5&&Math.abs(raw-k*16.6667)<4.5)raw=k*16.6667}const dt=Math.min(.12,Math.max(0,raw/1000));T+=dt;const t=T;
    const w=st.w,h=st.h,por=h>w,D=st.dpr,PWR=w*D|0,PHR=h*D|0;if(cv.width!=PWR||cv.height!=PHR){cv.width=PWR;cv.height=PHR}
    let z,cx,cy;if(por){z=Math.max(h*.70/H,w/W);const half=w/2/z;if(st.hold>0)st.hold-=dt;else tauto+=dt;const want=auto(tauto);if(camx==null){camx=want;cv_=0}if(st.drag){const m=-st.drag/z;camx+=m;cv_=cv_*.6+.4*m/Math.max(dt,.008);st.drag=0;st.hold=3.5}else if(st.hold>0){camx+=cv_*dt;cv_*=Math.exp(-dt*3.2)}else{const w=2.6,n=Math.max(1,Math.ceil(dt/.017)),h=dt/n;for(let i=0;i<n;i++){cv_+=((want-camx)*w*w-2*w*cv_)*h;camx+=cv_*h}}z*=1.012+.012*Math.sin(t*.35);camx=Math.min(W-half-6,Math.max(half+6,camx));cx=camx;cy=(h*.5-h*.29)/z+6*(1+Math.sin(t*.3))*.5}
    else{z=Math.max(w/W,h/H)*(1.035+.014*Math.sin(t*.28));camx=null;st.pan+=st.drag/z;st.drag=0;st.pan*=Math.exp(-dt*1.2);const mx=Math.max(0,W/2-w/2/z-4);cx=W/2+Math.min(mx,Math.max(-mx,14*Math.sin(t*.21)-st.pan));const my=Math.max(0,H/2-h/2/z-3);cy=H/2+Math.min(my,Math.max(-my,8*Math.sin(t*.27)-my))}
    vx+=((por?cv_:0)-vx)*(1-Math.exp(-dt*4));
    const F=[Math.max(-26,Math.min(26,vx*.045))+7*Math.sin(t*.5),4*Math.sin(t*.37)];
    // ปืนของ NYX ลั่นเป็นจังหวะ
    const sc=t%3.4,kick=sc<1.2?Math.min(1,sc/.05)*Math.exp(-sc*5):0,uK=kick*.55,uM=.20+.07*Math.sin(t*3.1)+1.6*Math.exp(-sc*11)*(sc<1.2?1:0)+(sc>.16&&sc<.8?1.0*Math.exp(-(sc-.16)*13):0);
    const C=[cx,cy,z*D];
    gl.viewport(0,0,PWR,PHR);gl.bindVertexArray(va);
    const com=P=>{use(P);gl.uniform2f(P.u.uV,PWR,PHR);gl.uniform3f(P.u.uC,...C);gl.uniform1f(P.u.t,t);P.u.uF&&gl.uniform2f(P.u.uF,...F);P.u.uK&&gl.uniform1f(P.u.uK,uK);P.u.uM&&gl.uniform1f(P.u.uM,uM)};
    gl.disable(gl.BLEND);com(PB);gl.uniform4f(PB.u.uQ,0,0,W,H);gl.uniform4f(PB.u.uU,0,0,1,1);gl.uniform4f(PB.u.uP,0,0,0,1);gl.uniform2f(PB.u.uO,0,0);
    const br=Math.sin(t*1.15),hm=Math.sin(t*.8-.6);
    gl.uniform4fv(PB.u.G,[1085,300,210,170, 1085,190,120,110, 850,500,130,120, 1330,380,80,110, 1445,830,48,44, 1613,792,48,44, 880,900,95,110]);
    gl.uniform2fv(PB.u.D,[0,-5*br, 3*Math.sin(t*.7),-4*br+2*Math.sin(t*.9), 5*hm,-9*hm-3, 2*br,4*Math.sin(t*.9+1), 5*Math.sin(t*1.3),6*Math.sin(t*2.1), 5*Math.sin(t*1.1+2),6*Math.sin(t*1.8+1), 1.5*Math.sin(t*1.4),2.4*Math.sin(t*1.4)]);
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);com(PS);
    const spr=(k,ox,oy,pvx,pvy,rot,sc,dp,sw,L)=>{const s=SP[k];gl.uniform4f(PS.u.uQ,s[0],s[1],s[0]+s[6]/SC,s[1]+s[7]/SC);gl.uniform4f(PS.u.uU,(s[4]+.5)/AW,(s[5]+.5)/AH,(s[4]+s[6]-.5)/AW,(s[5]+s[7]-.5)/AH);gl.uniform4f(PS.u.uP,pvx,pvy,rot,sc);gl.uniform2f(PS.u.uO,ox+F[0]*dp,oy+F[1]*dp);gl.uniform4f(PS.u.uS,...sw);gl.uniform3f(PS.u.uL,...(L||[0,0,0]));gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
    const kb=11*Math.sin(t*.95);spr('sw',0,kb*.6,1597,262,t*.42,1+.02*Math.sin(t*1.3),.05,[0,0,0,0],[.10+.12*Math.sin(t*3),0,0]);spr('body',0,kb,1597,300,.02*Math.sin(t*.7),1,.08,[8,4,.03,.02]);
    const fb=9*Math.sin(t*1.25+1);spr('flask',3*Math.sin(t*.9),fb*.7,1862,610,.09*Math.sin(t*1.1),1,.30,[0,0,0,0]);
    // แสงและวงคมเคียวอยู่หลัง VEX
    gl.blendFunc(gl.ONE,gl.ONE);com(PA);gl.uniform4f(PA.u.uU,0,0,1,1);gl.uniform4f(PA.u.uP,0,0,0,1);gl.uniform2f(PA.u.uO,F[0]*.3,F[1]*.3+5*Math.sin(t*1.5));for(const q of[[40,380,1000,H],[1000,320,1800,H],[1800,430,W,1060]]){gl.uniform4f(PA.u.uQ,...q);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
    gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);com(PS);
    spr('vex',9*Math.sin(t*.75),13*Math.sin(t*1.5),1350,760,.026*Math.sin(t*.75+.6),1+.006*Math.sin(t*1.5),.45,[9,6,.02,.03]);
    spr('nyx',-kick*7,-kick*3,1900,1335,.0065*Math.sin(t*1.05)-kick*.010,1+.0035*Math.sin(t*1.6),.80,[15,9,.011,.017],[kick*.5,kick*.25,kick*.8]);
    spr('kael',0,0,250,1265,.0075*Math.sin(t*.9),1+.0035*Math.sin(t*1.5+1),.80,[12,10,.014,.013],[.05+.05*Math.sin(t*2.3)*Math.sin(t*3.7+1),.02*Math.sin(t*2.3),0]);
    gl.bindVertexArray(vp);com(PP);gl.uniform1f(PP.u.uD,1);gl.drawArrays(gl.POINTS,0,NP);
    if(LG&&st.lg){const q=st.lg;if(LT<0){LT=T;o.lg&&o.lg()}LG.shade(PWR,PHR);LG.draw(T-LT,{x:q[0]*D,y:q[1]*D,w:q[2]*D,h:q[3]*D},PWR,PHR,{rx:st.rx,ry:st.ry})}
    if(!st.ok){st.ok=1;o.ready&&o.ready()}}
  const api={st,draw,end(){st.run=0;const e=gl.getExtension('WEBGL_lose_context');e&&e.loseContext()}};
  Promise.all(['m1','m2','em','sm','fx','al','sp','bg'].map(n=>o.img(n).then(i=>[n,i]))).then(L=>{if(!st.run)return;for(const[n,i]of L)tex(TX[n],i,n=='bg'||n=='sp'||n=='al');last=o.now();api.loaded=1;o.json&&Promise.all([o.json('lg'),o.img('lg')]).then(([d,i])=>{if(st.run)LG=mkLogo(gl,d,i)}).catch(e=>o.nolg&&o.nolg(String(e)));if(!o.manual){// เครื่องไม่ไหว: ลดความละเอียดสองขั้น ถ้ายังไม่พอล็อก 30 เฟรมนิ่ง ๆ แล้วไม่สลับไปมา
    let ln=0,fc=0,lt=0,half=0,cut=0;const lp=n=>{if(!st.run)return;o.raf(lp);const r=n-ln;if(half&&r<26)return;ln=n;if(st.hid)return;draw(n);if(!st.slow&&r<250){if(r>(half?44:26))lt++;if(++fc>=90){if(lt>12){if(cut<2){cut++;st.dpr=Math.max(1,st.dpr*.8)}else half=1}fc=lt=0}}};o.raf(lp)}}).catch(e=>o.fail&&o.fail(e));
  return api}
if(typeof document==='undefined'){let A=null;self.onmessage=e=>{const m=e.data;if(m.ping){postMessage({pong:typeof OffscreenCanvas!='undefined'&&typeof requestAnimationFrame=='function'});return}
  if(m.cv){const base=m.base;const img=n=>fetch(base+n+'.webp').then(r=>{if(!r.ok)throw Error(n);return r.blob()}).then(b=>createImageBitmap(b,{colorSpaceConversion:'none',premultiplyAlpha:'none'}));try{A=start(m.cv,{w:m.w,h:m.h,dpr:m.dpr,img,raf:f=>requestAnimationFrame(f),now:()=>performance.now(),ready:()=>postMessage({ready:1}),lgr:m.lg,json:n=>fetch(base+n+'.json').then(r=>r.json()),lg:()=>postMessage({lg:1}),lost:()=>postMessage({lost:1}),nolg:e=>postMessage({nolg:e}),fail:x=>postMessage({fail:String(x)})})}catch(x){postMessage({fail:String(x)})}return}
  if(!A)return;if(m.size){A.st.w=m.size[0];A.st.h=m.size[1]}if(m.drag)A.st.drag+=m.drag;if(m.lg)A.st.lg=m.lg;if(m.tilt){A.st.rx=m.tilt[0];A.st.ry=m.tilt[1]}if('hid' in m)A.st.hid=m.hid;if('slow' in m)A.st.slow=m.slow;if(m.end){A.end();A=null;close()}}}
else{
  // พลิกจอ: ซ่อนภาพเก่าทันที รอจอนิ่งและวาดเฟรมขนาดใหม่เสร็จ แล้วค่อยเผยขึ้นมา จะได้ไม่เห็นภาพยืดหรือบีบ
  {const H=document.documentElement,L=()=>innerWidth>innerHeight;let p=L(),t=0,t0=0;const f=e=>{const l=L();if(l!=p||e.type=='orientationchange'){p=l;if(!H.classList.contains('rot'))t0=performance.now();H.classList.add('rot')}if(H.classList.contains('rot')){clearTimeout(t);t=setTimeout(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>H.classList.remove('rot')))),performance.now()-t0>1500?0:300);scrollTo(0,0)}};addEventListener('resize',f,true);addEventListener('orientationchange',f,true)}
  const nz1=()=>{const n=128,px=new Uint8Array(n*n);let sd=7;const rd=()=>(sd=(sd*16807)%2147483647)/2147483647,f=new Float32Array(n*n);for(const[c,a]of[[4,.42],[8,.28],[16,.18],[32,.12]]){const g=Array.from({length:c*c},rd);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n*c,v=y/n*c,i=u|0,j=v|0,s=q=>q*q*(3-2*q),fu=s(u-i),fv=s(v-j),G=(a,b)=>g[(b%c)*c+a%c];f[y*n+x]+=a*((G(i,j)*(1-fu)+G(i+1,j)*fu)*(1-fv)+(G(i,j+1)*(1-fu)+G(i+1,j+1)*fu)*fv)}}let lo=9,hi=-9;for(const v of f){lo=Math.min(lo,v);hi=Math.max(hi,v)}for(let i=0;i<n*n;i++)px[i]=(f[i]-lo)/(hi-lo)*255;return px};
  // โลโก้ 3 มิติในคัทซีน: เปิดผืนใหม่ชั่วคราว จบแล้วคืนหน่วยความจำ
  window.__logo=async cv=>{const b=new URL('ti/',location.href).href,gl=cv.getContext('webgl2',{alpha:false,antialias:false,depth:false,preserveDrawingBuffer:!!window.__tman});if(!gl)throw Error('gl');const[d,i]=await Promise.all([fetch(b+'lg.json').then(r=>r.json()),fetch(b+'lg.webp').then(r=>r.blob()).then(x=>createImageBitmap(x,{colorSpaceConversion:'none',premultiplyAlpha:'none'}))]),L=mkLogo(gl,d,i,nz1());
    return{draw(T){const D=Math.min(2,devicePixelRatio||1),w=innerWidth*D|0,h=innerHeight*D|0,por=h>w;if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h}gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.clearColor(.012,.010,.012,1);gl.clear(gl.COLOR_BUFFER_BIT);const W=por?w*.96:Math.min(w*.92,h*2.6),H=por?W*.82:W*.25;L.draw(T,{x:(w-W)/2,y:(h-H)/2,w:W,h:H},w,h)},end(){const e=gl.getExtension('WEBGL_lose_context');e&&e.loseContext()}}};
  const h1=document.querySelector('#tx0 h1'),// ตำแหน่งโลโก้: กลางบนเสมอ คำนวณจากขนาดจอตรงๆ พลิกจอจังหวะไหนก็ไม่หลุด
  lgR=()=>{const w=innerWidth,h=innerHeight,sa=parseFloat(getComputedStyle(h1).paddingTop)||0,st=h1.className=='st';let W,H,y;if(h>=w){W=Math.min(w*.88,h*.335/.789,640);H=W*.789;y=sa+h*.016}else{W=Math.min(w*.56,h*1.22,980);H=W/4.15;y=sa+Math.max(14,h*.045);if(st){const c=y+H/2;W*=1.1;H=W*.35;y=c-H/2}}const r=[(w-W)/2,y,W,H];h1.style.cssText=`left:${r[0]}px;top:${y}px;width:${W}px;height:${H}px`;return r},lgOn=()=>{h1.className='lg'},lgNo=()=>{if(h1.className!='lg'){h1.className='st';lgR()}};if(h1){h1.className='wait';lgR();setTimeout(lgNo,9000)}addEventListener('resize',()=>h1&&lgR());
  const box=document.getElementById('tpic');if(!box)return;const Q=new URLSearchParams(location.search),dpr=()=>Math.min(1.8,devicePixelRatio||1),base=new URL('ti/',location.href).href;let api=null,wk=null,cv=null,dead=0;
  // เครื่องที่เคยหน่วยความจำเต็ม: ใช้ภาพนิ่ง เก็บหน่วยความจำไว้ให้ตัวเกม
  // iOS: keep the loading screen on the existing static art. Reserve the GPU for the world.
  const appleMobile=/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
  if(!window.__tman&&(appleMobile||Q.get('safe')==='1')){lgNo();return}
  try{if(!window.__tman&&(+(localStorage.getItem('ashen-lite')||0)||localStorage.getItem('ashen-boot')==='1')){lgNo();return}}catch(e){}

  const mk=()=>{cv&&cv.remove();cv=document.createElement('canvas');box.append(cv);return cv},on=()=>box.classList.add('on');
  const im0=n=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>j(Error(n));i.src=base+n+'.webp'}),img=n=>window.createImageBitmap?fetch(base+n+'.webp').then(r=>r.ok?r.blob():Promise.reject()).then(b=>createImageBitmap(b,{colorSpaceConversion:'none',premultiplyAlpha:'none'})).catch(()=>im0(n)):im0(n);
  // การ์ดจอถูกดึงคืนกลางทาง: ใช้ภาพนิ่งพร้อมโลโก้นิ่งแทน จะได้ไม่เหลือจอที่ไม่มีโลโก้
  const lost=()=>{if(dead)return;h1.className='st';lgR();box.classList.remove('on');if(wk){wk.terminate();wk=null}api=null;cv&&cv.remove()};
  const main=()=>{if(dead)return;try{api=start(mk(),{w:innerWidth,h:innerHeight,dpr:dpr(),img,manual:window.__tman,raf:f=>requestAnimationFrame(f),now:()=>performance.now(),ready:on,lost,lgr:lgR(),json:n=>fetch(base+n+'.json').then(r=>r.json()),lg:lgOn,nolg:e=>{console.warn(e);lgNo()},fail:e=>{console.warn('title',e);lgNo()}});window.__title=api}catch(e){console.warn('title',e);lgNo()}};
  const tryW=u=>new Promise((ok,no)=>{let w;try{w=new Worker(u)}catch(e){return no()}const to=setTimeout(()=>{w.terminate();no()},1500);w.onerror=()=>{clearTimeout(to);w.terminate();no()};w.onmessage=e=>{clearTimeout(to);if(e.data.pong)ok(w);else{w.terminate();no()}};w.postMessage({ping:1})});
  const viaWorker=()=>window.__tman||!HTMLCanvasElement.prototype.transferControlToOffscreen||!window.Worker?Promise.reject():tryW((document.querySelector('script[src*="title.js"]')||{}).src||'js/title.js').catch(()=>fetch('js/title.js').then(r=>r.blob()).then(b=>tryW(URL.createObjectURL(new Blob([b],{type:'text/javascript'})))));
  viaWorker().then(w=>{if(dead){w.terminate();return}wk=w;w.onerror=null;w.onmessage=e=>{if(e.data.ready){on();if(!document.getElementById('go').hidden)put({slow:0})}if(e.data.lg)lgOn();if(e.data.nolg)lgNo();if(e.data.lost)lost();if(e.data.fail){wk=null;w.terminate();main()}};const c=mk().transferControlToOffscreen();w.postMessage({cv:c,base,w:innerWidth,h:innerHeight,dpr:dpr(),lg:lgR()},[c])},main);
  const put=m=>{if(wk)wk.postMessage(m);else if(api){if(m.size){api.st.w=m.size[0];api.st.h=m.size[1]}if(m.drag)api.st.drag+=m.drag;if(m.lg)api.st.lg=m.lg;if(m.tilt){api.st.rx=m.tilt[0];api.st.ry=m.tilt[1]}if('hid' in m)api.st.hid=m.hid;if('slow' in m)api.st.slow=m.slow}};
  window.__titleGo=()=>put({slow:0});
  // ขนาดจอกับตำแหน่งโลโก้ส่งไปพร้อมกันเสมอ และเช็กซ้ำเองทุก 0.3 วินาที เผื่อเครื่องไม่แจ้งตอนพลิก
  let sk='';const sync=()=>{if(dead)return;const r=lgR(),k=innerWidth+'x'+innerHeight+'x'+r.map(Math.round);if(k==sk)return;sk=k;put({size:[innerWidth,innerHeight],lg:r})};addEventListener('resize',sync);addEventListener('orientationchange',sync);const si=setInterval(()=>dead?clearInterval(si):sync(),300);document.addEventListener('visibilitychange',()=>put({hid:document.hidden}));
  let lx=null;const T=document.getElementById('title');T.addEventListener('pointerdown',e=>{lx=e.clientX});addEventListener('pointermove',e=>{if(!dead)put({tilt:[e.clientX/innerWidth*2-1,e.clientY/innerHeight*2-1]});if(lx!=null&&!dead){put({drag:e.clientX-lx});lx=e.clientX}});addEventListener('pointerup',()=>lx=null);addEventListener('pointercancel',()=>lx=null);
  // เริ่มเล่นแล้ว: คืนหน่วยความจำกราฟิกให้เกมทั้งหมด
  window.__titleEnd=()=>{if(dead)return;dead=1;setTimeout(()=>{if(wk){wk.postMessage({end:1})}if(api)api.end();box.remove()},900)}}
})();
