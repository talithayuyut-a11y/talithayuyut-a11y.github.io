// วิญญาณประจำปีก: ร่างพลังงานที่พุ่งออกมารองรับผู้บิน (มังกรเถ้า เหยี่ยวอัสนี ครุฑ ผีเสื้อจันทร์ กระเบนนีออน)
// ลำตัวเลื้อยตามทางบินจริง ปีกกระพือในเชดเดอร์ ทั้งตัวใช้ 3 ครั้งวาด
import * as T from './three.module.min.js';
import BE from './beasts.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),{sin,cos,max,min,abs,PI}=Math,lp=(a,b,t)=>a+(b-a)*t,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,dm=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
const NB=26,NS=9; // จุดตามยาวของลำตัว, จุดรอบวง
// L ขอบหน้า E ขอบหลัง (x,z เมตร) dih ยกปีก amp แรงกระพือ r รัศมีลำตัวตามยาว len ระยะยาวตัว
const SP={
 // มังกรเถ้า: ปีกหนังขาดวิ่น ลำตัวยาวเลื้อย กรงเล็บหน้า
 kael:{L:[[.25,.9],[1.3,2.0],[2.5,3.0],[3.7,2.2],[5.5,.5]],E:[[.25,-1.6],[1.3,-2.7],[2.6,-3.2],[4.2,-2.7],[5.6,-.6]],dih:.40,amp:.40,r:t=>(.36*Math.pow(1-t,.7)+.03)*(1-.30*Math.exp(-Math.pow((t-.10)/.07,2))),len:.42,und:.66,y:-.15,hs:1.45,up:1.25,inc:.92,jaw:.62,cl:['c0',1.05,-.55,1.5,1.0]},
 // เหยี่ยวอัสนี: ขนปีกเป็นใบดาบแยกเล่ม กางเป็นนิ้วมือ ลู่หลัง
 mekha:{L:[[.22,.9],[1.3,2.0],[2.3,1.9],[3.2,1.1],[3.9,.1]],E:[[.30,-1.3],[1.7,-2.5],[3.4,-3.2],[5.1,-2.8],[6.3,-1.5]],dih:.52,amp:.22,r:t=>t<.62?.32*Math.pow(sin(PI*cl(t/.62*.92+.08)),.6):0,len:.17,und:0,y:-.1,hs:1.35,up:1.05,inc:.80,jaw:.50,tail:[.8,2.6],cl:['c2',.55,-.80,1.15,.85]},
 // ครุฑ: ปีกสองคู่ลายเปลวกนก
 krieng:{L:[[.25,.8],[1.2,1.9],[2.4,2.7],[3.6,2.7],[4.6,1.9]],E:[[.25,-1.3],[1.4,-1.9],[2.9,-1.8],[4.4,-.9],[5.5,.4]],dih:.44,amp:.34,r:t=>t<.62?.38*Math.pow(sin(PI*cl(t/.62*.92+.08)),.6):0,len:.17,und:0,y:-.15,hs:1.25,up:.95,inc:1.0,jaw:.42,tail:[1.1,3.2],p2:[.74,-.62,-.35],cl:['c2',.62,-.85,1.1,1.0]},
 // มัจจุราชจันทรา: ปีกผีเสื้อกลางคืนลายหัวกะโหลก ชายปีกเป็นหางขาด มือกระดูกคว้า
 nyx:{L:[[.15,.6],[1.1,2.3],[2.5,3.5],[4.0,3.4],[5.0,2.1]],E:[[.15,-1.4],[1.0,-4.6],[2.2,-2.7],[3.5,-1.5],[5.1,.4]],dih:.40,amp:.48,r:t=>0,len:.15,und:0,y:-.05,hs:1.30,up:.85,inc:.95,jaw:.55,cl:['c1',1.45,.05,1.75,1.35]},
 // จักรกลนีออน: ใบมีดลอยแยกชิ้น กางเป็นกากบาทสองคู่
 vex:{L:[[.55,.7],[1.2,.7],[2.0,.45],[2.8,.05],[3.4,-.5]],E:[[.8,-2.3],[2.3,-3.0],[3.9,-2.9],[5.1,-2.1],[6.0,-1.0]],dih:.42,amp:.10,inc:.72,wy:.35,up:.15,hs:1.1,r:t=>0,len:.17,und:0,y:-.05,lin:1,jaw:.35,p2:[.80,-.55,-.25]}};
// มุมก้ม มุมหัน และขนาดของหน้าคำราม
const FP={kael:[.16,.46,1.16],mekha:[.06,.50,1.30],vex:[.14,.46,1.12],krieng:[.08,.14,.95],nyx:[.06,.10,.92]};
const cr=(P,t,lin)=>{const n=P.length-1,f=cl(t)*n,i=min(n-1,f|0),u=f-i,a=P[max(0,i-1)],b=P[i],c=P[i+1],d=P[min(n,i+2)];return[0,1].map(k=>lin?lp(b[k],c[k],u):.5*(2*b[k]+(c[k]-a[k])*u+(2*a[k]-5*b[k]+4*c[k]-d[k])*u*u+(3*b[k]-a[k]-3*c[k]+d[k])*u*u*u))};
function wings(S){const ns=26,nc=9,p=[],w=[],ix=[];let b=0;
  for(const[K,oz,oy]of S.p2?[[1,0,0],S.p2]:[[1,0,0]])for(const e0 of[-1,1]){const e=e0,m=K==1?e:e*2;for(let i=0;i<=ns;i++){const s=i/ns,l=cr(S.L,s,S.lin),t=cr(S.E,s,S.lin);for(let j=0;j<=nc;j++){const c=j/nc,x=lp(l[0],t[0],c)*e;p.push(x*K,.10*sin(PI*min(1,c*1.25))*(1-s*.5)+oy,lp(l[1],t[1],c)*K+oz);w.push(s,c,m);if(i<ns&&j<nc){const q=b+i*(nc+1)+j;ix.push(q,q+nc+1,q+1,q+1,q+nc+1,q+nc+2)}}}b+=(ns+1)*(nc+1)}
  // หางพัด: ใช้ลายขนเดียวกัน side=0
  if(S.tail){const[a,L]=S.tail,n=14;for(let i=0;i<=n;i++){const s=i/n,q=(s-.5)*2*.52*a;for(let j=0;j<=nc;j++){const c=j/nc,r=.25+L*c*(1-.10*abs(s-.5)*2);p.push(sin(q)*r,-.02-c*.12,-1.25-cos(q)*r);w.push(s,c,0);if(i<n&&j<nc){const k=b+i*(nc+1)+j;ix.push(k,k+nc+1,k+1,k+1,k+nc+1,k+nc+2)}}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('w',new T.Float32BufferAttribute(w,3));g.setIndex(ix);return g}
// หัวและกรงเล็บที่ปั้นไว้ (js/beasts.js): a = ขากรรไกร, แสงในตัว, ร่องลึก
const GC={};export function beast(k){if(GC[k])return GC[k];const o=BE[k],d=(b,t)=>new t(Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer),g=new T.BufferGeometry(),p=d(o.p,Int16Array),P=new Float32Array(p.length),f=o.s/32767;for(let i=0;i<p.length;i++)P[i]=p[i]*f;
  g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(d(o.q,Int8Array),3,true));g.setAttribute('a',new T.BufferAttribute(d(o.a,Uint8Array),3,true));g.setIndex(new T.BufferAttribute(d(o.i,Uint16Array),1));return GC[k]=g}
const HD='uniform sampler2D uNoise;uniform float t,k,fl;uniform vec3 ca,cb,dk;uniform int sty;';
// ผสมแบบคูณอัลฟาไว้ก่อน: บังฉากหลังเล็กน้อยแล้วบวกแสง จึงเห็นชัดทั้งฟ้าสว่างและกลางคืน
const BL={transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation};
export class Spirit{
  constructor(scene,G,cols){this.U={uNoise:G.uNoise,t:G.uTime,k:{value:0},fl:{value:0},ca:cols.ca,cb:cols.cb,dk:cols.dk,sty:cols.sty,jaw:{value:0},dih:{value:.3},amp:{value:.4},ph:{value:0},rush:{value:0}};
    this.g=new T.Group();this.g.matrixAutoUpdate=false;this.g.visible=false;scene.add(this.g);this.cache={};this.k=0;this.ph=0;this.path=[];this.hot=0;
    this.wm=new T.ShaderMaterial({...BL,side:T.DoubleSide,uniforms:this.U,
      vertexShader:`attribute vec3 w;uniform float dih,amp,ph,k,rush;varying vec3 vw;varying vec3 vp;varying float fd;void main(){vw=w;vec3 p=position;float w2=step(1.5,abs(w.z)),s=w.x*step(.5,abs(w.z));
       float a=mix(dih,-dih*1.15,w2)*(1.-rush*.45)+sin(ph-s*1.5-w2*.9)*amp*(1.-w2*.45)*(.35+.65*s)*(1.-rush*.45);float x=abs(p.x);p.y+=x*sin(a)+sin(ph*.5+p.z*1.4)*.05*s;p.x*=cos(a);p.z-=rush*s*s*1.5+max(0.,-cos(ph-s*1.5))*.35*s*s;
       if(w.z==0.)p.y+=sin(ph-.8-w.y*1.6)*.16*w.y;p*=mix(.55,1.,k);vp=p;vec4 m=modelViewMatrix*vec4(p,1.);fd=smoothstep(2.2,5.0,-m.z);gl_Position=projectionMatrix*m;}`,
      fragmentShader:HD+`varying vec3 vw;varying vec3 vp;varying float fd;float n1(vec2 p){return texture2D(uNoise,p).r;}float n2(vec2 p){return texture2D(uNoise,p).g;}
      // ใบดาบหนึ่งเล่มต่อช่อง: q=ตำแหน่งตามปีก คืนค่า x อยู่ในใบ y ขอบคม z ร่องกลาง
      vec3 bl(float q,float c,float a,float b,float g){float i=floor(q),f=fract(q)-.5,L=b-.10*fract(i*.618),u=(c-a)/(L-a),W=g*min(1.,max(0.,1.-u)*2.4)*smoothstep(-.02,.10,u);float in_=smoothstep(.0,.03,W-abs(f))*step(0.,u)*step(u,1.);return vec3(in_,in_*smoothstep(.10,.0,W-abs(f)),in_*smoothstep(.05,.0,abs(f))*(1.-u));}
      // เปลวกนก: โคนม้วนเป็นขมวด ปลายสะบัดแหลม
      vec3 kn(float q,float c,float a,float b){float i=floor(q),L=b-.14*fract(i*.618),u=(c-a)/(L-a),f=fract(q-.28*u*u)-.5,W=.50*pow(max(0.,1.-u),.62);float in_=smoothstep(.0,.04,W-abs(f))*step(0.,u);vec2 d=vec2(f*1.15,(u-.22)*1.5);float R=length(d),sp=smoothstep(.16,.02,abs(fract(R*4.6-atan(d.y,d.x)*.1592)-.5))*smoothstep(.34,.26,R);float vn=smoothstep(.05,.0,abs(f+.10*sin(u*5.)))*smoothstep(.30,.5,u);return vec3(in_,in_*smoothstep(.12,.0,W-abs(f)),in_*max(sp,vn));}
      void main(){float s=vw.x,c=vw.y,e=abs(vw.z),a=0.,h=0.,al=.30;float fl_=n1(vec2(s*.8-t*.05,c*.6+t*.22));
       if(sty==0){ // หนังปีกมังกร: กระดูกนิ้วยื่นเป็นหนาม หนังขาดเป็นรู ขอบลุกไหม้
        float q=s*5.,f=fract(q);float cut=1.-.46*pow(sin(3.1416*f),.8)*step(.35,q);float n=n1(vec2(s*1.6+.1,c*.9-t*.45)),m=n2(vec2(s*3.4,c*1.7-t*1.0));float ho=n1(vec2(s*1.9+.37,c*1.05+.21))+n2(vec2(s*1.3,c*.9))*.25;float hole=ho-.40-.20*(1.-c);float bone=smoothstep(.085,.0,min(f,1.-f)*(1.+c*1.4))+smoothstep(.08,.0,c)*1.3;
        float ed=min(cut-(n-.42)*.34*(.4+c)-c,hole*.9+.03);float in_=max(smoothstep(.0,.04,ed),smoothstep(.55,.9,bone)*step(c,1.));float burn=smoothstep(.16,.0,ed)*step(-.01,ed);float vein=smoothstep(.045,.0,abs(n1(vec2(s*2.1,c*1.3+t*.03))-.5))*(.3+m);
        a=in_*(.02+.10*n*n+vein*.55)+bone*in_*.75+burn*(.7+1.1*m);h=bone*.35+burn*m*1.3+vein*.3;al=.80*in_;}
       else if(sty==1){ // ผีเสื้อมัจจุราช: ขอบวิ่น เส้นปีกซีด ลายหัวกะโหลก
        float n=n1(vec2(s*2.4,.3+c*.4)),m=n2(vec2(s*5.,c*.6));float ed=1.-.22*pow(abs(sin(s*9.4)),2.)-(n-.3)*.30-(m-.4)*.16-c;float ho=n1(vec2(s*2.7+.6,c*1.6+.1))-.29;ed=min(ed,ho+.02);float in_=smoothstep(.0,.025,ed),bd=smoothstep(.07,.0,ed)*in_+smoothstep(.05,.0,c)*1.1;
        float r=smoothstep(.09,.0,abs(fract(s*8.+c*.8*sin(s*6.))-.5)*(.45+c))*.5;vec2 d=vec2((s-.60)*5.6,(.40-c)*5.0);d.x*=sign(vw.z);d*=1.12;d.x+=(n2(vec2(d.y*.35,t*.05))-.5)*.16;float cr=length(d*vec2(1.+.18*max(0.,-d.y),1.04)-vec2(0.,.14)),sk=smoothstep(.80,.74,cr);float jw=step(abs(d.x),.36+.05*d.y)*step(-1.06,d.y)*step(d.y,-.40);sk=max(sk,jw);vec2 o=vec2(abs(d.x)-.33,d.y+.02-.42*(abs(d.x)-.33));float so=smoothstep(.29,.22,length(o*vec2(1.,1.55))),no=smoothstep(.13,.08,length(vec2(d.x*1.6,d.y+.36)));float te=jw*smoothstep(.030,.012,abs(fract(d.x*5.5+.5)-.5)*.18)*step(d.y,-.62);float eye=smoothstep(.10,.02,length(o))*(.7+.3*sin(t*9.));
        float sm=n1(vec2(s*1.2-t*.06,c*.8+t*.16));sk*=1.-max(max(so,no),te);sk*=1.-smoothstep(.035,.0,abs(n1(d*.45+.3)-.5))*.8;float sr=sk*(.10+.30*smoothstep(.35,.78,cr)+.35*m*m);a=in_*(.07+.30*sm*sm+r*.75+sr*1.25+eye*2.2)+bd*1.35*in_;h=sr*.55+eye+bd*.35+r*.1;al=.80*in_;}
       else if(sty==4){ // ใบมีดลอย: แต่ละเล่มขอบเลเซอร์ ร่องวงจรวิ่ง
        vec3 B=bl(s*5.,c,.02+.10*step(.5,fract(floor(s*5.)*.5)),1.,.38);float f=fract(s*5.)-.5;float ln=step(.90,fract(c*9.-t*1.2+floor(s*5.)*.37))*B.x*step(abs(f),.20);float rn=smoothstep(.12,.0,abs(fract(c*.7+floor(s*5.)*.21-t*1.1)-.5));a=B.x*.05+B.y*1.35+B.z*1.0+ln*.7+rn*B.x*.55;h=B.y*.5+B.z*.8+rn*.6;al=.86*B.x;}
       else if(sty==2){ // เหยี่ยว: ใบดาบยาวแยกเล่ม + ขนปีกในซ้อน สายฟ้าแล่น
        float n=e>.5?9.:5.;vec3 A=bl(s*n+.0,c,.10,1.,.42),B=bl(s*n*1.5+.3,c,.03,.60,.50),D=bl(s*n*2.1+.1,c,.0,.34,.50);float b=A.x*(.10+.22*c)+A.y*1.7+A.z*1.2;h=A.y*.55+A.z*.5;float in_=A.x;if(e>.5){b=mix(b,.12+B.y*1.2+B.z*.7,B.x);h=mix(h,B.y*.4,B.x);b=mix(b,.16+D.y*1.2+D.z*.5,D.x);h=mix(h,D.y*.5,D.x);in_=max(in_,max(B.x,D.x));b+=smoothstep(.05,.0,c)*1.2;h+=smoothstep(.05,.0,c)*.7;}
        float T_=floor(t*15.);float g=smoothstep(.030,.0,abs(n2(vec2(s*.7+T_*.137,c*.5+T_*.31))-.5))*step(.42,fract(T_*.618));b+=g*2.0*in_;h+=g;a=b;al=.84*in_;}
       else{ // ครุฑ: เปลวกนกสามชั้น
        float n=e>.5?(e>1.5?7.:9.):7.;vec3 A=kn(s*n+c*.35,c,.10,1.);vec3 B=kn(s*n*1.4+.3+c*.3,c,.03,.60),D=kn(s*n*1.9+.6,c,.0,.34);float b=A.x*.10+A.y*.95+A.z*.85;h=A.y*.35+A.z*.35;float in_=A.x;if(e>.5){b=mix(b,.14+B.y*.85+B.z*.8,B.x);h=mix(h,B.z*.5+.1,B.x);b=mix(b,.20+D.y*.9+D.z*.8,D.x);h=mix(h,D.z*.6+.15,D.x);in_=max(in_,max(B.x,D.x));b+=smoothstep(.05,.0,c)*1.1;h+=smoothstep(.05,.0,c)*.7;}
        float w=fract(s*1.1+c*.35-t*.8);b+=in_*smoothstep(.0,.1,w)*smoothstep(.3,.1,w)*.7;a=b;al=.78*in_;}
       float ds=smoothstep(0.,.35,k*1.35-n1(vec2(s*1.3+.4,c*.9))*.95-s*.12);a*=ds;al*=ds;float w=fd*min(1.,k*1.5);vec3 q=mix(cb,ca,clamp(h,0.,1.))*(1.+h*.8+fl*1.6);gl_FragColor=vec4((q*a*(1.05+fl*.7)+dk*al)*w,al*w);}`});
    this.bm=new T.ShaderMaterial({...BL,uniforms:this.U,defines:{},
      vertexShader:`attribute float gl;varying float e,g,z,fd;varying vec2 q;void main(){g=gl;vec4 m=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);e=1.-abs(dot(n,normalize(-m.xyz)));q=vec2(position.x+position.y*.7,position.z);fd=smoothstep(3.5,8.5,-m.z);gl_Position=projectionMatrix*m;}`,
      fragmentShader:HD+`varying float e,g,z,fd;varying vec2 q;void main(){float n=texture2D(uNoise,q*vec2(.5,.33)+vec2(0.,t*.35)).r,m=texture2D(uNoise,q*vec2(1.1,.6)+vec2(0.,t*.7)).g;float r=pow(e,2.1);float v=smoothstep(.06,.0,abs(n-.5))*(.3+m);float gg=max(g,0.);float a=.05+.16*n+r*.85+v*.55+gg*2.6;float ds=smoothstep(0.,.3,k*1.4-m*.8)*step(-.5,g)*(g<0.?1.+g:1.);float w=ds*fd;vec3 c=mix(cb,ca,clamp(r*.6+v*.4+gg,0.,1.))*(1.+r*.4+fl*1.2+gg);gl_FragColor=vec4((c*a+dk*.8)*w,.78*w);}`});
    // หัว/กรงเล็บ: เนื้อมืดทึบ ขอบไฟ รอยแยกเรืองแสง ตาลุก
    const BM=(U)=>new T.ShaderMaterial({...BL,depthWrite:true,uniforms:U,
      vertexShader:`attribute vec3 a;uniform float jaw,k;varying vec3 va,vn,vp;varying float e,fd;void main(){va=a;vec3 p=position,n=normal;float J=jaw*step(.5,a.x),C=cos(J),S=sin(J);vec2 y=p.yz-vec2(-.10,.02);p.yz=mix(p.yz,vec2(-.10,.02)+vec2(y.x*C-y.y*S,y.x*S+y.y*C),step(.5,a.x));n.yz=mix(n.yz,vec2(n.y*C-n.z*S,n.y*S+n.z*C),step(.5,a.x));p+=n*.006*step(.7,a.y);vp=p;vec4 m=modelViewMatrix*vec4(p,1.);vn=normalize(normalMatrix*n);e=1.-abs(dot(vn,normalize(-m.xyz)));fd=smoothstep(1.6,4.6,-m.z);gl_Position=projectionMatrix*m;}`,
      fragmentShader:HD+`varying vec3 va,vn,vp;varying float e,fd;void main(){vec2 q=vec2(vp.x+vp.y*.8,vp.z+vp.y*.35);float n=texture2D(uNoise,q*.55+vec2(0.,t*.10)).r,m=texture2D(uNoise,q*1.3-vec2(0.,t*.45)).g;float ds=k*1.45-n*.95-m*.25;if(ds<.02)discard;float bu=smoothstep(.22,.0,ds)*step(k,.985);float w=fd;float r=pow(e,2.6),cr=smoothstep(.040,.0,abs(n-.5))*(.25+m),cv=va.z*va.z;float g=step(.7,va.y),tk=smoothstep(.05,.40,va.y)*(1.-g);vec3 N=normalize(vn);{vec2 bq=sty==0?q*vec2(3.4,2.2):sty==1?q*2.0:sty==4?q*.2:vec2(atan(vp.y-.1,abs(vp.x))*2.2,vp.z*.30);float b0=texture2D(uNoise,bq).g,b1=texture2D(uNoise,bq+vec2(.012,0.)).g,b2=texture2D(uNoise,bq+vec2(0.,.012)).g;N=normalize(N+vec3(b0-b1,b0-b2,0.)*(sty==4?0.:sty==1?2.2:4.2));}float ky=max(dot(N,normalize(vec3(-.42,.78,.46))),0.),bk=max(dot(N,normalize(vec3(.75,-.25,.35))),0.);float cr2=smoothstep(.022,.0,abs(n-.5))*smoothstep(.30,.65,m);vec3 hot=mix(cb,ca,.30+.6*r);float pu=.75+.25*sin(t*8.+vp.z*3.+n*9.),dp=smoothstep(.12,.62,va.z);
       vec3 c=dk*(.7+1.3*ky)+cb*(ky*ky*ky*(sty==0?.34:.46)+bk*.08)*(1.-dp)+mix(cb,ca,.6)*pow(ky,7.)*.5*(1.-dp)+hot*r*1.9+hot*cr2*1.1+mix(cb,ca,dp*.35)*dp*(.55+.6*m)*pu;c+=ca*bu*1.5;c=mix(c,ca*(.30+.95*ky+.35*bk)+.06,tk);c=mix(c,ca*(2.4+fl*2.2)+.35,g);gl_FragColor=vec4(c*w,.95*w);}`});this.hm=BM(this.U);this.FU={...this.U,k:{value:0},jaw:{value:0},fl:{value:0}};this.fm=BM(this.FU);this.fm.vertexShader=this.fm.vertexShader.replace('smoothstep(1.6,4.6,-m.z)','smoothstep(4.,9.,-m.z)');
    // ลำตัวเลื้อย
    const n=NB*NS,g=new T.BufferGeometry(),ix=[];this.bp=new Float32Array(n*3);this.bn=new Float32Array(n*3);this.bg=new Float32Array(n);for(let i=0;i<NB-1;i++)for(let j=0;j<NS-1;j++){const q=i*NS+j;ix.push(q,q+NS,q+1,q+1,q+NS,q+NS+1)}
    g.setAttribute('position',new T.BufferAttribute(this.bp,3).setUsage(T.DynamicDrawUsage));g.setAttribute('normal',new T.BufferAttribute(this.bn,3).setUsage(T.DynamicDrawUsage));g.setAttribute('gl',new T.BufferAttribute(this.bg,1).setUsage(T.DynamicDrawUsage));g.setIndex(ix);
    this.body=new T.Mesh(g,this.bm);this.body.frustumCulled=false;this.body.renderOrder=5;this.body.visible=false;scene.add(this.body);
    this.wing=new T.Mesh(new T.BufferGeometry(),this.wm);this.head=new T.Mesh(this.wing.geometry,this.hm);this.cw=[1,-1].map(()=>new T.Mesh(this.wing.geometry,this.hm));this.face=new T.Mesh(this.wing.geometry,this.fm);this.face.frustumCulled=false;this.face.renderOrder=7;this.face.visible=false;scene.add(this.face);this.ft=9;this.fc=0;for(const m of[this.wing,this.head,...this.cw]){m.frustumCulled=false;m.renderOrder=5;this.g.add(m)}this.wing.renderOrder=4;
    this.X=V();this.Y=V();this.Z=V();this.c=V();this.a=V();this.b=V();this.M=new T.Matrix4();this.R=new T.Matrix4();this.fl=0;this.ru=0}
  set(h){this.h=h;this.fc=0;const S=this.S=SP[h]||SP.kael,o=this.cache[h]??={w:wings(S)};this.wing.geometry=o.w;this.head.geometry=this.face.geometry=beast(h);for(const c of this.cw){c.visible=!!S.cl;if(S.cl)c.geometry=beast(S.cl[0])}this.U.dih.value=S.dih;this.U.amp.value=S.amp;this.path.length=0}
  // เตรียมเชดเดอร์ไว้ก่อนเริ่มเล่น
  warm(on){this.face.visible=on;this.face.scale.setScalar(.001)}
  // หน้าคำรามโผล่ขวางทาง แล้วผู้เล่นพุ่งทะลุปาก
  roar(force){if(this.fc>0&&!force)return false;this.fc=5.5;this.sd=-(this.sd||-1);this.ft=0;this.hit=0;return true}
  faceUp(dt,s){this.fc-=dt;this.ft+=dt;const D=1.0,z=this.ft/D,f=this.face,U=this.FU;if(z>=1||!this.S){f.visible=false;return}f.visible=true;const q=cl((z-.52)/.36),ld=lp(lp(9.2,7.0,cl(z/.52)),-1.5,q*q),K=(s.asp<1?3.6:5.4)*(.62+.38*(1-Math.pow(1-cl(z*5),3))+q*.22);U.k.value=cl(z*6)*(1-cl((z-.56)/.30));U.jaw.value=(this.S.jaw||.5)*1.5*cl((z-.10)*5)*(1+.10*sin(this.ft*70)*(1-q));U.fl.value=.5+q;
    f.position.copy(s.pos).addScaledVector(s.fwd,ld);f.position.y+=lp(.42,.12,q*q)*K+.9;this.b.copy(f.position).addScaledVector(s.fwd,-1);f.up.set(0,1,0);s.cam&&this.b.lerp(s.cam,1-q*.5);f.lookAt(this.b);const[fx,fy,fs]=FP[this.h]||FP.kael;f.rotateY(fy*(this.sd=this.sd||1)*(1-q));f.rotateX(fx*(1-q*.6)+.05*sin(this.ft*46)*(1-q));f.rotateZ(sin(this.ft*53)*.03*(1-q));f.scale.setScalar(K*fs);if(q>.75&&!this.hit){this.hit=1;s.pop&&s.pop(f.position)}}
  flash(v=1){this.fl=max(this.fl,v);this.ph=-.2}
  // s: want(ความเข้มที่ต้องการ 0-1) dash hero pos fwd bank size
  update(dt,s){if(s.hero!=this.h)this.set(s.hero);this.faceUp(dt,s);const U=this.U,S=this.S;this.k=dm(this.k,s.want,s.want>this.k?6.5:3.2,dt);this.fl=dm(this.fl,0,3.4,dt);this.ru=dm(this.ru,s.dash,3,dt);this.ph+=dt*(3.4+3.2*this.fl*2);const on=this.k>.03;this.g.visible=on;
    if(!on){this.body.visible=false;this.path.length=0;return}
    U.k.value=this.k;U.fl.value=this.fl;U.ph.value=this.ph;U.rush.value=this.ru;
    this.Z.copy(s.fwd).normalize();this.X.set(0,1,0).cross(this.Z).normalize();this.Y.copy(this.Z).cross(this.X);const lead=lp(-2.2,.9,cl(this.k*1.15)),K=s.size;this.c.copy(s.pos).addScaledVector(this.Z,lead).addScaledVector(this.Y,S.y);
    this.R.makeBasis(this.X,this.Y,this.Z).multiply(this.M.makeRotationZ(s.bank));this.X.setFromMatrixColumn(this.R,0);this.Y.setFromMatrixColumn(this.R,1);const bob=sin(this.ph-1.2)*.10*K;this.c.addScaledVector(this.Y,bob);
    this.g.matrix.copy(this.R).scale(this.a.setScalar(K)).setPosition(this.c);this.g.matrixWorldNeedsUpdate=true;const nk=1.6*K;const up=S.up??.9,inc=lp(S.inc??.95,.45,abs(s.bank)>1?0:0)*(1-.12*this.ru);this.wing.rotation.x=-inc;this.wing.position.set(0,S.wy??1.0,-.25);this.head.position.set(0,up+.10+sin(this.ph-.6)*.05,1.95);this.head.rotation.set(-s.fwd.y*.3+sin(this.ph-.3)*.06,0,0);this.head.scale.setScalar(S.hs||1.25);U.jaw.value=S.jaw*(.35+.65*max(this.fl,.5+.5*sin(this.ph*.7)));if(S.cl){const[,x,y,z0,q]=S.cl,gr=sin(this.ph*.9);this.cw.forEach((c,i)=>{const e=i?-1:1;c.position.set(e*(x+.10*gr),y+.10*sin(this.ph-.8+i),z0+.28*this.ru+.14*sin(this.ph*.9+i*1.4));c.rotation.set(-.30+.28*sin(this.ph*.9+i*1.4)+.25*this.fl,e*-.18,e*.25);c.scale.set(e*q,q,q)})}
    // ทางบินจริงของจุดกลาง
    const h=this.path;if(!h.length||h[0].distanceTo(this.c)>6*K+4){h.length=0;for(let i=0;i<NB;i++)h.push(this.c.clone().addScaledVector(this.Z,-i*.36))}h[0].copy(this.c);if(h[1].distanceTo(this.c)>.36){const o=h.pop();o.copy(this.c);h.splice(1,0,o)}
    const vis=1;this.body.visible=!!vis;const nose=5,P=this.bp,N=this.bn,G=this.bg,sp=S.len*K;let acc=0;
    for(let i=0;i<NB;i++){const t=i/(NB-1);let r=S.r(t)*K;const c=this.a;
      if(i<nose){const u=1-i/nose;c.copy(this.c).addScaledVector(this.Z,nk*u).addScaledVector(this.Y,(S.up??.9)*(u*u*(3-2*u))*K)}
      else{ // เดินย้อนตามเส้นทางเป็นระยะเท่าๆ กัน
        const d=(i-nose)*sp,f=min(NB-1.001,d/.36+h[0].distanceTo(h[1])*0),j=f|0;c.copy(h[j]).lerp(h[min(NB-1,j+1)],f-j);if(S.und){const w=S.und*min(1,(i-nose)/8)*K;c.addScaledVector(this.X,sin(i*.55-this.ph*1.25)*w).addScaledVector(this.Y,cos(i*.42-this.ph)*w*.35-.012*(i-nose)*K)}}
      if(i==NB-1&&S.und)r=.01;const spn=S.und&&i>nose-3?.16*K*(i%2)*(1-t*.6):0;
      for(let j=0;j<NS;j++){const q=j/(NS-1)*PI*2,x=sin(q),y=cos(q),o=(i*NS+j)*3,rr=j==0||j==NS-1?r+spn:r;P[o]=c.x+(this.X.x*x+this.Y.x*y)*rr;P[o+1]=c.y+(this.X.y*x+this.Y.y*y)*rr;P[o+2]=c.z+(this.X.z*x+this.Y.z*y)*rr;N[o]=this.X.x*x+this.Y.x*y;N[o+1]=this.X.y*x+this.Y.y*y;N[o+2]=this.X.z*x+this.Y.z*y;G[i*NS+j]=r>0?-.55*t*t:-1}}
    if(s.cam){const L=this.b;for(let i=0;i<NB;i++){const a=i*NS*3,b=min(NB-1,i+1)*NS*3-(i==NB-1?0:0),z=(i==NB-1?i-1:i)*NS*3,y=z+NS*3;let dx=0,dy=0,dz=0,x=0,Y=0,Z=0;for(const o of[0,12]){dx+=P[y+o]-P[z+o];dy+=P[y+o+1]-P[z+o+1];dz+=P[y+o+2]-P[z+o+2];x+=P[a+o];Y+=P[a+o+1];Z+=P[a+o+2]}L.set(x/2,Y/2,Z/2).sub(s.cam);const e=abs(L.x*dx+L.y*dy+L.z*dz)/(L.length()*Math.hypot(dx,dy,dz)+1e-5),f=cl((e-.72)/.26)*.80;if(G[i*NS]>-1)for(let j=0;j<NS;j++)G[i*NS+j]=-1+(1+G[i*NS+j])*(1-f)}}
    const g=this.body.geometry;g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=g.attributes.gl.needsUpdate=true}
}
