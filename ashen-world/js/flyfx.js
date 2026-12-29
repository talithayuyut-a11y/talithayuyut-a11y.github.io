// เอฟเฟกต์ตอนบิน แยกตามธาตุฮีโร่
// กางว่าว ลอยขึ้น ร่อน: มีแค่หางจากปลายปีก · กดพุ่ง: วิญญาณพุ่งออกจากตัว หันหน้าไปทางที่บิน แล้วสลายไปข้างหน้า ไม่ค้างบังทาง
// (เจ้าของเกมขอไว้: ตอนขึ้นห้ามมีวิญญาณ และหน้าวิญญาณต้องหันไปข้างหน้า ไม่หันเข้าหาจอ)
import * as T from './three.module.min.js';
import {KU,KDEF} from './kites.js';import {Spirit} from './spirit.js';import {terrainH} from './world.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,dm=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
const N=34,RN=67,RB=4; // จุดต่อเส้น, จำนวนเส้น (ปลายปีกซ้ายขวา + เส้นในซ้ายขวา)
const EL={kael:{s:0,a:0xffc04a,b:0xff2604,dk:0x1c0503,w:.25,p:{type:'GLOW',col:['#ffc868','#ff4a10'],size:[.17,.03],life:[.25,.6],up:[.2,1.2]},p2:{type:'SPARK',col:['#ffe0a0','#ff5a10'],size:[.07,.02],life:[.5,1.3],up:[-.2,1.2]}},
 vex:{s:4,a:0xf6b8ff,b:0x9a10ff,dk:0x0b0320,w:.20,p:{type:'GLOW',col:['#d8a8ff','#6a18ff'],size:[.30,.05],life:[.18,.4],up:[0,0]},p2:{type:'SPARK',col:['#f4dcff','#8a3cff'],size:[.06,.02],life:[.3,.7],up:[-.6,.3]}},
 nyx:{s:1,a:0xc8fff0,b:0x06b8a4,dk:0x021614,w:.42,p:{type:'GLOW',col:['#a8fff4','#1878a8'],size:[.22,.04],life:[.5,1.2],up:[-.1,.5]},p2:{type:'STAR',col:['#eaffff','#58f0ff'],size:[.16,.03],life:[.5,1.1],up:[-.2,.4]}},
 mekha:{s:2,a:0xe4f8ff,b:0x1a78ff,dk:0x040c24,w:.33,p:{type:'SPARK',col:['#ffffff','#3ab8ff'],size:[.08,.02],life:[.15,.45],up:[-1.4,1.4]},p2:{type:'GLOW',col:['#c8f4ff','#2a8aff'],size:[.24,.04],life:[.12,.28],up:[0,0]}},
 krieng:{s:3,a:0xffe69a,b:0xf07800,dk:0x260c02,w:.38,p:{type:'PETAL',col:['#ffc860','#c06010'],size:[.075,.05],life:[.9,1.7],up:[-.7,.2],spin:4},p2:{type:'GLOW',col:['#fff0b8','#ffb030'],size:[.16,.03],life:[.4,.9],up:[-.1,.6]}}};
// เนื้อวิญญาณแต่ละตัว: w โอกาสใช้แบบแรก · c ปล่อยจากส่วนไหนของปีก (1=ชายปีก) · v สัดส่วนความเร็วที่ติดไปกับตัว
const FX={kael:[{w:.22,type:'GLOW',c:.6,col:['#ffd080','#ff5a10'],size:[.13,.03],life:[.4,.9],v:[.5,.78],d:.5,up:[.4,2.2]},{type:'SPARK',c:.7,col:['#ffe0a0','#ff5a10'],size:[.05,.012],life:[.35,.9],v:[.35,.78],d:.7,st:.05,gr:1.5,up:[-.5,2.5]}],
 krieng:[{w:.45,type:'GLOW',c:.6,col:['#ffe8a0','#f09a18'],size:[.10,.02],life:[.4,.9],v:[.5,.78],d:.5,up:[.3,1.8]},{type:'PETAL',c:.7,col:['#ffd070','#c86a14'],size:[.09,.05],life:[.6,1.3],v:[.35,.75],d:.8,spin:5,gr:1.2}],
 nyx:[{w:.30,type:'SMOKE',c:.75,col:['#7fd8cc','#1d5a5c'],size:[.30,1.1],life:[.4,.8],v:[.55,.75],d:.5,add:.80,up:[-.1,.5]},{type:'GLOW',c:.6,col:['#c8fff0','#18a898'],size:[.10,.02],life:[.4,1.0],v:[.4,.75],d:.7}],
 mekha:[{w:.85,type:'SPARK',c:.7,col:['#ffffff','#4ab0ff'],size:[.045,.012],life:[.2,.5],v:[.35,.8],d:.8,st:.06,gr:5,up:[-1,2]},{type:'SMOKE',c:.7,col:['#8fa8c8','#3c4c66'],size:[.25,.9],life:[.25,.5],v:[.6,.78],d:.5,add:.72}],
 vex:[{w:.88,type:'SPARK',c:.6,col:['#ffffff','#b060ff'],size:[.04,.012],life:[.25,.6],v:[.35,.8],d:.8,st:.07,gr:3,up:[-1,1.5]},{type:'SMOKE',c:.75,col:['#9c80c8','#3a2458'],size:[.25,.9],life:[.25,.5],v:[.6,.78],d:.5,add:.74}]};
const AX=[['x',0],['y',1],['z',2]];
const TY={GLOW:0,SPARK:0,SMOKE:1,FLAME:2,STAR:3,PETAL:6,BOOM:9,BURST:10}; // รหัสอนุภาคใน nomad-vfx
const NZ='uniform sampler2D uNoise;uniform float t,k,dash;uniform vec3 ca,cb,dk;uniform int sty;vec3 rp(float h){vec3 c=mix(dk*1.2,cb*.50,smoothstep(.02,.34,h));c=mix(c,cb*1.10,smoothstep(.28,.60,h));c=mix(c,ca*1.15,smoothstep(.55,.95,h));return mix(c,vec3(1.35,1.30,1.22),smoothstep(1.05,1.7,h));}';
// ระยะแบบมีทรง: 2 ดาวแหลม 3 กลีบบัว 4 หกเหลี่ยม
const SHP='float shp(vec2 u,int s,float t){float r=length(u),q=atan(u.y,u.x)/6.2832;if(s==2)return r/(.66+.34*pow(abs(fract(q*9.+floor(t*20.)*.13)-.5)*2.,2.2));if(s==3)return r/(.84+.16*pow(abs(sin(q*25.133)),.6));if(s==4){vec2 a=abs(u);return max(a.x*.866+a.y*.5,a.y);}if(s==1)return length(u-vec2(.10,.0));return r;}';
export class FlyFX{
  constructor(scene,G,q,fx){this.fx=fx;this.q=q;this.k=0;this.d=0;this.hist=[];this.hero='';this.on=0;this.U={uNoise:G.uNoise,t:G.uTime,k:{value:0},dash:{value:0},ca:{value:new T.Color()},cb:{value:new T.Color()},dk:{value:new T.Color()},sty:{value:0},wd:{value:.3},uKw:KU,vap:{value:0}};
    const n=RN*2*RB,g=new T.BufferGeometry();this.P=new Float32Array(n*3);this.D=new Float32Array(n*3);const u=new Float32Array(n*3),ix=[];
    for(let r=0;r<RB;r++)for(let i=0;i<RN;i++)for(let s=0;s<2;s++){const j=(r*RN+i)*2+s;u[j*3]=i/(RN-1);u[j*3+1]=s*2-1;u[j*3+2]=r;if(i<RN-1&&!s)ix.push(j,j+1,j+2,j+1,j+3,j+2)}
    g.setAttribute('position',new T.BufferAttribute(this.P,3).setUsage(T.DynamicDrawUsage));g.setAttribute('dr',new T.BufferAttribute(this.D,3).setUsage(T.DynamicDrawUsage));g.setAttribute('u',new T.BufferAttribute(u,3));g.setIndex(ix);
    this.rb=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:this.U,
      vertexShader:`attribute vec3 dr,u;uniform float wd,dash,t;varying vec3 vu;varying float fd;void main(){vu=u;vec3 e=normalize(cameraPosition-position),s=normalize(cross(dr,e)+1e-5);float in_=step(1.5,u.z);float w=wd*mix(1.,.42,in_)*(.35+1.1*u.x)*(1.+dash*.15);float tb=u.x*u.x;vec3 wb=vec3(sin(position.y*2.1+t*3.1+u.z*2.),sin(position.x*1.7+position.z*1.3-t*2.6),sin(position.x*2.3-t*2.2+u.z))*tb*.26;vec4 m=viewMatrix*vec4(position+wb+s*u.y*w,1.);fd=smoothstep(3.2,7.2,-m.z);gl_Position=projectionMatrix*m;}`,
      fragmentShader:NZ+`varying vec3 vu;varying float fd;float n(vec2 p){return texture2D(uNoise,p).r;}float n2(vec2 p){return texture2D(uNoise,p).g;}
      void main(){float x=vu.x,y=vu.y,r=vu.z,ay=abs(y),in_=step(1.5,r),a=0.,h=0.;float life=smoothstep(0.,.05,x)*pow(1.-x,1.55);
       if(sty==0){float f=n(vec2(x*1.5-t*.95+r*.31,y*.20+r*.27)),g=n2(vec2(x*3.6-t*2.1,y*.45+r*.4));float e=1.-ay*(.75+.5*x)-(f-.30)*(1.1+2.4*x)-(g-.45)*(.5+1.1*x);a=smoothstep(.05,.60,e)*(.35+1.1*g);h=smoothstep(.45,1.15,e)*(1.-x);a+=exp(-ay*16.)*(1.-x)*.5*step(x,.5);}
       else if(sty==1){float s1=sin(x*11.-t*4.+r*1.7)*(.10+.62*x),s2=-s1;float br=.35+.9*smoothstep(.35,.7,n(vec2(x*1.3-t*.5+r*.37,.21)));float l=(exp(-pow((y-s1)*17.,2.))+exp(-pow((y-s2)*17.,2.)))*br;float m=smoothstep(.42,.80,n(vec2(x*1.1-t*.38+r*.2,y*.30+.3)))*pow(1.-ay,1.3);float st=smoothstep(.80,.86,n2(vec2(x*5.-t*.3,y*.7+r)));a=l*.75+m*.55+st*1.3*(1.-ay);h=l*.5+st;}
       else if(sty==2){float q=floor(t*22.+r*3.),j=(n2(vec2(x*1.7+q*.173,r*.31+q*.07))-.5)*1.5*smoothstep(0.,.15,x),j2=(n2(vec2(x*3.9+q*.377,r*.71))-.5)*1.7*smoothstep(0.,.1,x);float c=exp(-abs(y-j)*15.),c2=exp(-abs(y-j2)*22.);a=(c*1.5+c2*.8+exp(-ay*3.4)*.22)*(.65+.35*step(.35,fract(q*.618)));h=smoothstep(.45,1.,c)+c2*.4;}
       else if(sty==3){float s=x*13.-t*2.6,p=pow(abs(sin(s*1.5708)),.62),p2=pow(abs(cos(s*1.5708)),.62);float g=smoothstep(.35,.75,n(vec2(x*1.4-t*.5,y*.3+r*.3)));float sc=smoothstep(.085,.0,abs(ay-p*.86))*(.45+.8*g)+smoothstep(.06,.0,abs(ay-p2*.46))*.55*g+smoothstep(.0,.5,p*.86-ay)*.16;float core=exp(-ay*15.);a=sc*(1.-x*.4)+core*.75;h=core*.6+sc*.4;}
       else{float b=smoothstep(.12,.0,abs(ay-.62)),c=exp(-ay*9.);float ds=step(.30,fract(x*13.-t*5.));a=b*ds*1.1+c*1.2+(1.-ay)*.16;h=c;}
       a*=life*k*fd*mix(.85,.28,in_);float sm=0.;if(sty==0||sty==3){float q=n(vec2(x*2.2-t*.7+r*.4,y*.35+r*.2));sm=smoothstep(.30,.75,q+.25-ay*.55)*smoothstep(.12,.40,x)*(1.-x)*k*fd*(sty==0?.62:.30)*(1.-in_);}float g=a*(1.+dash*.45);vec3 c=rp(g*.55+h*.55)*smoothstep(.0,.35,g)*(1.+.5*min(g,1.6));gl_FragColor=vec4(c*min(1.,g*1.6)+vec3(.060,.052,.050)*sm,min(.92,sm+min(g,1.)*.38));}`}));
    this.rb.frustumCulled=false;this.rb.renderOrder=6;this.rb.visible=false;scene.add(this.rb);
    // เส้นพลังบนผืนปีก (ใช้รูปทรงผ้าใบเดิม)
    this.sm=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:this.U,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-12,
      vertexShader:'uniform float t;'+KDEF+'varying vec3 q;varying float e;void main(){q=position;vec4 m=modelViewMatrix*vec4(kwing(position,t),1.);vec3 v=normalize(-m.xyz),n=normalize(normalMatrix*normal);e=1.-abs(dot(n,v));m.xyz+=v*.05;gl_Position=projectionMatrix*m;}',
      fragmentShader:NZ+`varying vec3 q;varying float e;void main(){float x=abs(q.x)/2.2,y=q.y;float n=texture2D(uNoise,vec2(x*.42-t*.10,y*.23+.2)).r,m=texture2D(uNoise,vec2(x*.9-t*.22,y*.55)).g;
       float vein=smoothstep(.045,.0,abs(n-.5))*(.5+.9*m);if(sty==2)vein=smoothstep(.035,.0,abs(texture2D(uNoise,vec2(x*.6+floor(t*14.)*.137,y*.5)).g-.5))*step(.35,fract(floor(t*14.)*.618))*1.3;if(sty==3)vein=smoothstep(.10,.0,abs(fract(x*4.-t*.7+abs(y)*.8)-.5)-.02)*.7;if(sty==1)vein+=smoothstep(.72,.80,m)*.8;
       float w=fract(x*.8-t*(.55+dash*.8)),pul=smoothstep(.0,.12,w)*smoothstep(.34,.12,w);float rim=pow(e,3.)*.35;float a=(vein*(.24+.75*pul+dash*.12)+pul*.06+rim*.7)*k*(.75+.25*x);gl_FragColor=vec4(mix(cb,ca,clamp(vein*pul*1.2,0.,1.))*a*1.25,1.);}`});
    // วงคลื่นตอนกางปีกและตอนพุ่ง
    this.rg=[0,1,2,3].map(()=>{const m=new T.Mesh(FlyFX.pl??=new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{uNoise:G.uNoise,z:{value:0},a:{value:0},ca:this.U.ca,cb:this.U.cb,sty:this.U.sty,t:G.uTime,sd:{value:0}},
      vertexShader:'varying vec2 u;void main(){u=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:SHP+`uniform sampler2D uNoise;uniform float z,a,sd,t;uniform int sty;uniform vec3 ca,cb;varying vec2 u;void main(){float r0=length(u),q=atan(u.y,u.x)/6.2832,o=0.,h=0.;float n=texture2D(uNoise,vec2(q*2.+sd,r0*.4-z*.5)).r,m=texture2D(uNoise,vec2(q*6.+sd,z*.3)).g;
       if(sty==0){ // รอยกรงเล็บมังกรฉีกอากาศสี่แผล
        float g=sd<.5?1.:-1.;vec2 p=vec2(u.x*g+u.y*.32,u.y);float nn=texture2D(uNoise,p*vec2(1.4,.5)+vec2(sd,t*.6)).r,mm=texture2D(uNoise,p*3.+vec2(0.,t*1.2)).g;for(int i=0;i<4;i++){float k=float(i)-1.5,yy=p.y+.10*abs(k),tp=1.-pow(abs(yy)/(.92-.10*abs(k)),2.);if(tp<=0.)continue;float d=abs(p.x-k*.33-.16*yy*yy+(nn-.45)*.10),w=(.018+.085*tp)*(1.-z*.35);float rv=smoothstep(0.,.18,z*3.4-(1.-yy)*.8);o+=(smoothstep(w,w*.35,d)*(.35+1.2*mm)+exp(-d*13.)*.30*tp+smoothstep(.018,.0,abs(d-w*.8))*1.1*tp)*rv;h+=smoothstep(w,.0,d)*.6;}}
       else if(sty==1){ // เคียวจันทร์เสี้ยวหมุนสามเล่ม
        for(int i=0;i<3;i++){float an=float(i)*2.0944+sd*6.28+z*3.2,cs=cos(an),sn=sin(an);vec2 p=mat2(cs,sn,-sn,cs)*u;float R1=length(p-vec2(.0,.10+.10*z)),R2=length(p-vec2(.10,.30+.06*z));float R=.56+.18*z;float in_=smoothstep(.012,-.012,R1-R)*smoothstep(-.012,.012,R2-R*.98);float ed=smoothstep(.030,.0,abs(R1-R))*step(R*.98,R2);o+=in_*(.12+.5*n)+ed*1.4;h+=ed*.8;}}
       else if(sty==2){ // ดาวสายฟ้าแตกกิ่ง
        float ff=floor(t*24.);float jg=texture2D(uNoise,vec2(r0*1.6+sd,ff*.173)).g-.5;float an=fract((q+jg*.10)*7.+sd)-.5;float d=abs(an)*r0*.9;float L=.5+.5*texture2D(uNoise,vec2(floor((q+jg*.10)*7.+sd)*.37,sd)).r;float ry=smoothstep(.030,.0,d)*smoothstep(L*(.35+.9*z)+.12,L*(.35+.9*z)-.12,r0)*smoothstep(z*.75-.30,z*.75,r0+.10);float g2=smoothstep(.05,.0,abs(texture2D(uNoise,u*.8+ff*.21).g-.5)*r0)*smoothstep(.9,.2,r0)*.5*step(.4,fract(ff*.618));float rr=shp(u,2,t),l=exp(-pow((rr-(.34+.42*z))/.018,2.));o=ry*1.7+g2+l*1.1+exp(-r0*7.)*(1.-z)*1.5;h=ry+l*.6;}
       else if(sty==3){ // จักรทอง: ซี่ใบมีดหมุน วงใน และเปลวกนก
        float a2=q+z*.32+sd,R=.40+.42*z;float th=fract(a2*16.),bl=smoothstep(.018,-.010,r0-(R+.17*(1.-th)))*step(R-.02,r0);float be=smoothstep(.020,.0,abs(r0-(R+.17*(1.-th))))*step(R-.02,r0);float l=smoothstep(.016,.0,abs(r0-R))+smoothstep(.010,.0,abs(r0-R*.80))*.8+smoothstep(.010,.0,abs(r0-R*.42))*.7;float pt=smoothstep(.030,.0,abs(r0-R*(.60+.19*abs(sin(a2*25.133)))))*.8;o=bl*(.16+.4*n)+be*1.1+l*1.15+pt;h=be*.5+l*.6;}
       else{ // อุโมงค์หกเหลี่ยมนีออน
        float r=shp(u,4,t),R=.45+.42*z,sg=step(.10,fract(q*6.+.05))*step(.25,fract(sin(floor(q*18.)*12.9+floor(t*18.)+sd)*43.7)+.45);float l=smoothstep(.022,.0,abs(r-R))*sg,l2=smoothstep(.012,.0,abs(r-R*.86))*.7,b=smoothstep(R-.16,R,r)*step(r,R);o=l*1.6+l2+b*(.16+.25*step(.5,fract(r*46.-t*3.)));h=l*.7+l2*.4;}
       o*=a*smoothstep(1.,.90,r0);gl_FragColor=vec4(mix(cb,ca,clamp(h,0.,1.))*o,1.);}`}));m.visible=false;m.renderOrder=6;m.frustumCulled=false;scene.add(m);return{m,t:9,d:1,v:V(),s:1}});this.ri=0;
    // ไอน้ำควบแน่นปลายปีก: เส้นขาวนุ่มใต้ริบบิ้นพลัง ใช้รูปทรงเดียวกัน เห็นตอนเลี้ยวแรง ดิ่ง และพุ่ง
    this.vp=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:this.U,
      vertexShader:`attribute vec3 dr,u;varying vec3 vu;varying float fd;void main(){vu=u;vec3 e=normalize(cameraPosition-position),s=normalize(cross(dr,e)+1e-5);float w=(.10+.62*u.x)*step(u.z,1.5);vec4 m=viewMatrix*vec4(position+s*u.y*w,1.);fd=smoothstep(3.2,7.,-m.z);gl_Position=projectionMatrix*m;}`,
      fragmentShader:NZ+`uniform float vap;varying vec3 vu;varying float fd;void main(){float x=vu.x,y=vu.y;float n=texture2D(uNoise,vec2(x*1.9-t*.8+vu.z*.4,y*.24+vu.z*.3)).r,m=texture2D(uNoise,vec2(x*4.-t*1.3,y*.6)).g;float a=smoothstep(1.,.0,abs(y)+(n-.42)*1.5)*smoothstep(0.,.04,x)*pow(1.-x,1.3)*(.55+.7*m);gl_FragColor=vec4(mix(vec3(.93,.95,.98),ca,.18),a*vap*fd*.34);}`}));this.vp.frustumCulled=false;this.vp.renderOrder=3;this.vp.visible=false;scene.add(this.vp);
    // แสงธาตุอาบพื้นและผิวน้ำข้างใต้ + คลื่นกระแทกตอนลงพื้น: แผ่นตาข่ายวางแนบพื้นจริง
    {const n=this.gn=q>1?13:q?11:8,gg=new T.PlaneGeometry(2,2,n-1,n-1);gg.rotateX(-Math.PI/2);this.gb=gg.attributes.position.array.slice();this.gu={...this.U,z:{value:1},ga:{value:0},gi:{value:0},gw:{value:0},gs:{value:new T.Vector2(0,1)}};gg.attributes.position.setUsage(T.DynamicDrawUsage);const uv=gg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,this.gb[i*3],this.gb[i*3+2]);
     this.gd=new T.Mesh(gg,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8,uniforms:this.gu,vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
      fragmentShader:NZ+SHP+`uniform float z,ga,gi,gw;uniform vec2 gs;varying vec2 q;void main(){float r=length(q),an=atan(q.y,q.x)/6.2832;float n=texture2D(uNoise,q*.55+vec2(t*.05,-t*.09)).r,m=texture2D(uNoise,q*1.6-vec2(t*.13,0.)).g;float gl=exp(-r*r*5.5)*(.55+.9*n)*ga;
       float al=dot(q,gs),ac=abs(dot(q,vec2(-gs.y,gs.x)));float wk=smoothstep(.055,.0,abs(ac+al*.42-.02)-.012)*step(al,.02)*smoothstep(-.95,-.1,al)*(.5+m)*gw;
       float R=.10+.86*z,w=mix(.16,.04,z);float r1=r;r=shp(q,sty,t);float cr=smoothstep(.055,.0,abs(texture2D(uNoise,vec2(an*3.,r*.7)).r-.5))*smoothstep(R+.02,R-.5,r);float im=(exp(-pow((r-R+(n-.5)*.10)/w,2.))*(.35+m)+exp(-pow((r-R)/.018,2.))*.9+cr*(1.-z)*1.5*step(r,R)+exp(-r1*r1*9.)*(1.-z)*(1.-z)*.55)*gi*(.45+.55*smoothstep(0.,.25,z));
       float o=(gl*.62+wk*.8+im)*smoothstep(1.,.86,r1);gl_FragColor=vec4(mix(cb,ca,clamp(im*.7+wk*.6+gl*.25,0.,1.))*o,1.);}`}));this.gd.frustumCulled=false;this.gd.renderOrder=3;this.gd.visible=false;scene.add(this.gd);this.it=9;this.ip=V()}
    // กรวยไอน้ำตอนอากาศถูกแหวก: ขาวนุ่มแบบเครื่องบินทะลุความเร็วเสียง
    {const p=[],w=[],ix=[],n=30,m=9;for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const a=i/n*Math.PI*2,q=j/m,r=2.7*Math.pow(q,.60);p.push(Math.sin(a)*r,Math.cos(a)*r,3.6-4.6*q);w.push(i/n,q);if(i<n&&j<m){const k=i*(m+1)+j;ix.push(k,k+m+1,k+1,k+1,k+m+1,k+m+2)}}const cg=new T.BufferGeometry();cg.setAttribute('position',new T.Float32BufferAttribute(p,3));cg.setAttribute('uv',new T.Float32BufferAttribute(w,2));cg.setIndex(ix);
     this.cu={...this.U,cv:{value:0}};this.cn=new T.Mesh(cg,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:this.cu,vertexShader:'varying vec2 q;varying float fd,e;void main(){q=uv;vec4 m=modelViewMatrix*vec4(position,1.);fd=smoothstep(3.5,7.5,-m.z);gl_Position=projectionMatrix*m;}',
      fragmentShader:NZ+`uniform float cv;varying vec2 q;varying float fd;void main(){float s=texture2D(uNoise,vec2(q.x*2.,q.y*.30-t*1.1)).g,s2=texture2D(uNoise,vec2(q.x*5.,q.y*.22-t*1.9)).r;float a=smoothstep(.38,.85,s*.65+s2*.5)*smoothstep(.02,.45,q.y)*smoothstep(1.,.62,q.y);gl_FragColor=vec4(mix(vec3(.90,.93,.97),ca,.22),a*cv*fd*.55);}`}));this.cn.frustumCulled=false;this.cn.renderOrder=6;this.cn.visible=false;scene.add(this.cn)}
    this.sp=new Spirit(scene,G,this.U);this.dq=9;this.cd=0;this.rc=0;this.sd=1;this.lt={position:V()};this.sv=V();this.sx=V();this.sf=V();this.e4=0;this.e5=0;this.e6=0;this.hz=0;
    this.e3=0;this.M=new T.Matrix4();this.vy=0;
    this.v=V();this.w=V();this.pv=V();this.tp=[V(),V(),V(),V()];this.e=0;this.e2=0}
  ring(p,dir,s=3,d=.55,del=0,al=1){const r=this.rg[this.ri++%4];r.m.position.copy(p);this.w.copy(p).add(dir);r.m.lookAt(this.w);r.t=-del;r.d=d;r.s=s;r.v.copy(dir);r.al=al;r.m.material.uniforms.sd.value=Math.random()}
  spr(o,p,n,vel,r=.1,add=1){const f=this.fx;if(!f||!f.prim)return;const c={type:TY[o.type],p:p.clone(),n,shape:'ball',r,spd:[.1,.9],life:o.life,size:o.size,add,col:o.col,up:o.up,g:-999};if(o.spin)c.spin=o.spin;if(vel){c.dir=vel;c.spread=.16;c.spd=[.5,2.6]}f.prim.spr(c)}
  // กระโดดซ้ำ: วงประจำธาตุใต้เท้า + อนุภาคพุ่งลง
  djump(p,hero){const E=EL[hero]||EL.kael,U=this.U;if(hero!=this.hero){this.hero=hero;U.ca.value.set(E.a);U.cb.value.set(E.b);U.dk.value.set(E.dk);U.sty.value=E.s;U.wd.value=E.w;this.hist.length=0}this.v.set(.001,1,.001);this.ring(p,this.v,.95,.30,0);this.w.set(0,-1,0);this.spr(E.p,p,this.q?6:3,this.w,.25);this.spr(E.p2,p,this.q?8:4,this.w,.3)}
  // กดพุ่ง: คลื่นอากาศ ลูกไฟธาตุ แล้ววิญญาณทะยานออกไปข้างหน้า
  dash(s){const E=EL[s.hero]||EL.kael,f=this.fx,P=f.prim,q=this.q,h=s.hero;this.dq=0;this.cd=2.4;this.sd=-this.sd;this.sp.set(h);this.sp.k=0;this.sp.flash(1);this.v.copy(s.fwd).multiplyScalar(1.6).add(s.pos);
    s.wave&&s.wave(this.v,.75,.5);this.lt.position.copy(this.v);P.glow(this.v,s.el,3.2,16,1.5,1,this.lt);
    const at=(d,sz,du,de,al)=>{this.v.copy(s.fwd).multiplyScalar(d+31*(de+du*.4)).add(s.pos);this.ring(this.v,s.fwd,sz,du,de,al)};
    if(h=='mekha'){at(1,4.6,.30,0,.55)}else if(h=='vex'){at(1,3.4,.34,0,.6);at(4,4.4,.36,.10,.5)}else at(1.2,h=='krieng'?5.4:4.6,.50,0,h=='kael'?.45:.5);
    if(q>=0)this.emit(s,q?9:5,1)}
  // เนื้อไฟ ควัน ประกาย ที่ไหลออกจากปีกและตัววิญญาณ
  emit(s,n,b){const P=this.fx.prim,E=EL[s.hero]||EL.kael,F=FX[s.hero]||FX.kael,R=Math.random,v=this.sv.length(),D=this.pv.copy(this.sv).normalize();
    for(let i=0;i<n;i++){const o=F[R()<F[0].w?0:1],e=R()<.5?-1:1;if(R()<.24)this.sp.nose(this.v).addScaledVector(D,-R()*3.2);else this.sp.probe(e,.15+.85*R(),o.c+(1-o.c)*R(),this.v);P.spr({type:TY[o.type],puff:1,p:this.v,n:1,keep:1,shape:'ball',r:.12,dir:D,spread:.07,spd:[v*o.v[0],v*o.v[1]],drag:o.d||1.6,life:o.life,size:[o.size[0]*this.sz,o.size[1]*this.sz],add:o.add==null?1:o.add,col:o.col,up:o.up||[0,.6],stretch:o.st||0,spin:o.spin||0,grav:o.gr||0,g:-999})}}
  // วิญญาณบินนำหน้าเป็นเส้นโค้ง เห็นหน้าด้านข้างแวบหนึ่งแล้วทะยานหายไปในอากาศ
  beast(dt,s){this.dq+=dt;const D=1.60,z=this.dq/D,por=s.asp<1,sp=this.sp;this.sz=(por?.82:1.18)*(s.hero=='vex'?.9:1)*(.50+.50*Math.pow(cl(z*2.2),.8));const live=z<1.6&&(s.on||z>.35);if(!live){if(sp.g.visible)sp.update(dt,{hero:s.hero,want:0,dash:0,pos:this.v.copy(this.sf),fwd:s.fwd,bank:0,cam:s.cam,size:this.sz});return}
    const q=cl((z-.10)/.90),e=q*q*(3-2*q),L=-.6+17*Math.pow(q,1.25)+Math.max(0,z-1)*16,U=(por?1.1:.9)+(por?4.1:2.5)*Math.pow(cl(z*1.6),.8),S=this.sd*(por?.8:1.5)*Math.sin(Math.PI*cl(z*1.05)),tn=this.sd*Math.cos(Math.PI*cl(z*1.05));
    this.sx.set(s.fwd.z,0,-s.fwd.x).normalize();this.w.copy(s.pos).addScaledVector(s.fwd,L).addScaledVector(this.sx,S);this.w.y+=U-1.35;const F=V().copy(s.fwd).addScaledVector(this.sx,tn*(por?.42:.60));F.y+=.16*(1-e);F.normalize();
    if(dt>0){this.sv.copy(this.w).sub(this.sf).divideScalar(dt);if(this.dq<=dt*1.5||this.sv.length()>90)this.sv.copy(s.fwd).multiplyScalar(s.spd+10)}this.sf.copy(this.w);
    sp.update(dt,{hero:s.hero,want:z<.84?1:0,dash:.35+.65*e,pos:this.w,fwd:F,bank:-tn*.55,cam:s.cam,size:this.sz});this.lt.position.copy(this.w);
    if(sp.k>.12&&z<1.25){const r=(this.q>1?110:this.q?80:34)*Math.min(1,sp.k*1.4)*(z>.75?.7:1);this.e4+=dt*r;const n=this.e4|0;this.e4-=n;this.emit(s,Math.min(n,9));
      if((s.hero=='kael'||s.hero=='krieng'||s.hero=='vex')&&(this.hz-=dt)<0){this.hz=.22;s.heat&&s.heat(this.w,3.2*this.sz,.6,.8)}
      if(s.hero=='mekha'&&(this.e6-=dt)<0){this.e6=.055+Math.random()*.06;const e=Math.random()<.5?-1:1,a=V(),b=V();if(Math.random()<.55){sp.probe(-e,.85,.5,a);sp.probe(e,.35+.6*Math.random(),.9,b)}else{sp.nose(a);sp.probe(e,.9,.6,b)}this.fx.prim.bolt(a,b,'bolt',{w:.13*this.sz,d:.12})}}}
  // ลงพื้น: ยิ่งดิ่งแรงยิ่งแตกกว้าง
  land(s){const k=cl((-this.vy-1.5)/11,.25,1),E=EL[s.hero]||EL.kael;this.it=0;this.ik=k;this.iR=3.2+5*k;this.ip.copy(s.pos);this.ig=s.pos.y-1.5>Math.max(terrainH(s.pos.x,s.pos.z),0)+.4?s.pos.y-1.42:null;this.w.copy(s.pos);this.w.y-=1.3;this.spr(E.p,this.w,Math.round((this.q?26:12)*k),null,.9);this.spr(E.p2,this.w,Math.round((this.q?20:9)*k),null,1.1);
    this.spr({type:'SMOKE',col:['#c8b898','#8f8068'],size:[.35,1.0*k+.5],life:[.3,.75],up:[.2,.9]},this.w,Math.round((this.q?8:4)*k),null,2.4,0);if(k>.7&&s.slam)s.slam()}
  // s: on hero kite(กลุ่มว่าวหรือ null) tips(ฟังก์ชันคืนพิกัดปลาย 4 จุด) run spd pos fwd
  update(dt,s){const U=this.U,E=EL[s.hero]||EL.kael;if(s.hero!=this.hero){this.hero=s.hero;U.ca.value.set(E.a);U.cb.value.set(E.b);U.dk.value.set(E.dk);U.sty.value=E.s;U.wd.value=E.w;this.hist.length=0}
    const op=s.on&&!this.on;const da=s.on&&s.run&&!this.run&&!s.ride;if(op){this.hist.length=0;this.k=0}this.on=s.on;this.run=s.on&&s.run;
    this.k=dm(this.k,s.on?cl((s.spd-6)/12,.35,1):0,s.on?3.2:5,dt);this.d=dm(this.d,this.run?1:0,this.run?7:2.5,dt);this.rl=dm(this.rl??1,s.roll?({kael:.35,mekha:.25})[s.hero]||.85:1,s.roll?14:4,dt);U.k.value=this.k*this.rl;U.dash.value=this.d;
    if(this.wm==null){this.wm=3;this.sp.set(s.hero)}if(this.wm>0){this.wm--; // วาดเปล่าๆ สองสามเฟรมแรกให้การ์ดจอเตรียมเชดเดอร์ไว้ก่อน จะได้ไม่สะดุดตอนพุ่งครั้งแรก
      const on=this.wm>0;for(const m of[this.rb,this.vp,this.gd,this.cn,this.sp.g,this.sp.body,...this.rg.map(r=>r.m)])m.visible=on;U.k.value=0;if(on)return}
    const off=!s.on&&this.was;this.was=s.on;if(s.on)this.vy=s.vy;
    if(op)for(let i=0;i<2;i++){s.tip(i,this.v);this.spr(E.p2,this.v,this.q?4:2,null,.25)}
    for(const r of this.rg){r.t+=dt;const z=cl(r.t/r.d),on=r.t>=0&&z<1;r.m.visible=on;if(on){const u=r.m.material.uniforms;u.z.value=1-(1-z)*(1-z);u.a.value=(1-z)*(1-z)*cl(r.t*18)*r.al;r.m.scale.setScalar(r.s*(.75+.55*u.z.value))}}
    this.cd-=dt;if(da&&this.cd<=0&&!s.quiet&&s.vy<1.5){this.dash(s);s.roar&&s.roar()}this.beast(dt,s);
    // ไอปลายปีก
    {const c=cl(1-this.dq/.62);this.cu.cv.value=c*cl(this.dq*14)*this.k;this.cn.visible=this.cu.cv.value>.02;if(this.cn.visible){this.cn.position.copy(s.pos);this.cn.lookAt(this.w.copy(s.pos).add(s.fwd))}}
    U.vap.value=dm(U.vap.value,s.on?cl(Math.abs(s.bank)*1.5+Math.max(0,-s.vy-5)*.10+this.d*.30,0,1)*(s.roll?.15:1):0,4,dt);
    // พื้นและน้ำข้างใต้
    {const gu=this.gu;this.it+=dt;const px=s.pos.x,pz=s.pos.z;if(off&&s.gnd){this.land(s)}const gy=Math.max(terrainH(px,pz),-.02),hh=s.pos.y-1.5-gy,hz=this.it<.9,low=s.on?cl(1-hh/15):0,wet=terrainH(px,pz)<-.05;
     gu.ga.value=dm(gu.ga.value,low*low*this.k*.38,6,dt);gu.gw.value=dm(gu.gw.value,wet&&s.on?cl(1-hh/7)*cl((s.spd-9)/12):0,5,dt);const z=cl(this.it/.85);gu.z.value=1-(1-z)*(1-z);gu.gi.value=hz?(1-z)*(1-z)*1.5*this.ik:0;
     const vis=gu.ga.value>.015||gu.gi.value>.01||gu.gw.value>.02;this.gd.visible=vis;if(vis){const c=hz?this.ip:this.w.set(px,0,pz),R=hz?this.iR:7.5,a=this.gd.geometry.attributes.position,A=a.array,b=this.gb,base=hz&&this.ig!=null?this.ig:null;for(let i=0;i<a.count;i++){const x=c.x+b[i*3]*R,y=c.z+b[i*3+2]*R;A[i*3]=x;A[i*3+2]=y;const h=Math.max(terrainH(x,y),.0)+.10;A[i*3+1]=base==null?h:Math.max(h,base)}a.needsUpdate=true;const l=Math.hypot(s.fwd.x,s.fwd.z)||1;gu.gs.value.set(s.fwd.x/l,s.fwd.z/l)}
     // ละอองน้ำ/ฝุ่นที่ปีกกวาดขึ้นมาตอนบินเฉียดพื้น
     if(s.on&&hh<5.5&&s.spd>9){this.e3+=dt*(1-hh/5.5)*(this.q?18:9);const c=wet?{type:'SMOKE',col:['#e8f6fb','#b8dbe6'],size:[.35,1.1],life:[.35,.8],up:[1.6,4.6]}:{type:'SMOKE',col:['#c8b898','#8f8068'],size:[.4,1.5],life:[.5,1.1],up:[.5,1.8]};while(this.e3>1){this.e3-=1;const i=Math.random()*2|0;s.tip(i,this.w);this.w.lerp(s.pos,Math.random()*.8);this.w.y=Math.max(terrainH(this.w.x,this.w.z),0)+.12;this.spr(c,this.w,1,this.pv.copy(s.fwd).multiplyScalar(.5),.2,0)}}}
    // เส้นปลายปีก: เก็บตำแหน่งตามระยะทางจริง เส้นจึงยาวเท่ากันทุกอัตราเฟรม
    if(s.on){const h=this.hist,c=[0,1,2,3].map(i=>s.tip(i,V()));const L=h[0];if(!L)h.unshift(c.map(v=>v.clone()));else{h[0]=c;const st=.30+.10*this.d;if(!h[1]||c[0].distanceTo(h[1][0])>st&&c[1].distanceTo(h[1][1])>st*.4||c[1].distanceTo(h[1][1])>st)h.splice(1,0,c.map(v=>v.clone()));if(h.length>N)h.length=N}}
    const h=this.hist,vis=this.k>.02&&h.length>2;this.rb.visible=vis;this.vp.visible=vis&&U.vap.value>.03;if(!vis&&!s.on)h.length=0;
    if(vis){const P=this.P,D=this.D,m=h.length-1;for(let r=0;r<RB;r++)for(let i=0;i<RN;i++){const f=Math.min(i*.5,m),q=Math.min(f|0,m-1),w=f-q,p0=h[Math.max(0,q-1)][r],p1=h[q][r],p2=h[q+1][r],p3=h[Math.min(m,q+2)][r],o=(r*RN+i)*6;let l=0;
        for(const[k,z]of AX){const A=p0[k],b=p1[k],c=p2[k],d=p3[k],x1=(c-A)*.5,x2=A-2.5*b+2*c-.5*d,x3=(d-A)*.5+1.5*(b-c),v=b+w*(x1+w*(x2+w*x3)),t=-(x1+w*(2*x2+w*3*x3));P[o+z]=P[o+3+z]=v;D[o+z]=D[o+3+z]=t;l+=Math.abs(t)}if(l<1e-6)D[o+2]=D[o+5]=1}
      const g=this.rb.geometry;g.attributes.position.needsUpdate=g.attributes.dr.needsUpdate=true}
    // ผืนปีกเรืองพลัง
    const sail=s.kite&&s.kite.userData.m;if(sail&&!sail.userData.ov){const o=new T.Mesh(sail.geometry,this.sm);o.renderOrder=5;o.userData.ov=1;sail.add(o);sail.userData.ov=o}if(sail)sail.userData.ov.visible=this.k>.03;
    // อนุภาคท้ายปีก
    if(s.on&&this.q>=0){const rt=(this.q>1?16:this.q?11:6)*(.6+.4*this.d)*this.k;this.pv.copy(s.fwd).negate();this.e+=dt*rt;while(this.e>1){this.e-=1;const i=Math.random()*2|0;s.tip(i,this.v);this.spr(E.p,this.v,1,this.pv,.08)}this.e2+=dt*rt*.55;while(this.e2>1){this.e2-=1;s.tip(Math.random()*2|0,this.v);this.spr(E.p2,this.v,1,this.pv,.12)}}}
}
