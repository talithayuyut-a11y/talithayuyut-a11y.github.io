// วิญญาณประจำปีก: ร่างพลังงานที่พุ่งออกมารองรับผู้บิน (มังกรเถ้า เหยี่ยวอัสนี ครุฑ ผีเสื้อจันทร์ กระเบนนีออน)
// ลำตัวเลื้อยตามทางบินจริง ปีกกระพือในเชดเดอร์ ทั้งตัวใช้ 3 ครั้งวาด
import * as T from './three.module.min.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),{sin,cos,max,min,abs,PI}=Math,lp=(a,b,t)=>a+(b-a)*t,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,dm=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
const NB=26,NS=9; // จุดตามยาวของลำตัว, จุดรอบวง
// L ขอบหน้า E ขอบหลัง (x,z เมตร) dih ยกปีก amp แรงกระพือ r รัศมีลำตัวตามยาว len ระยะยาวตัว
const SP={
 kael:{L:[[.25,.9],[1.3,1.7],[2.35,2.5],[3.7,1.7],[5.1,-.1]],E:[[.25,-1.5],[1.3,-2.3],[2.35,-2.7],[3.7,-2.3],[5.1,-.5]],dih:.34,amp:.42,r:t=>(.34*Math.pow(1-t,.7)+.03)*(1-.30*Math.exp(-Math.pow((t-.10)/.07,2))),len:.42,und:.62,y:-.15,hs:1.55,up:1.0,inc:.92},
 mekha:{L:[[.22,.8],[1.4,1.7],[2.6,1.6],[4.0,.3],[5.3,-1.7]],E:[[.22,-1.1],[1.4,-1.7],[2.6,-2.0],[4.0,-2.3],[5.3,-2.3]],dih:.20,amp:.30,r:t=>t<.62?.36*Math.pow(sin(PI*cl(t/.62*.92+.08)),.6):.0,len:.17,und:0,y:-.1,tail:[1.15,2.1]},
 krieng:{L:[[.25,.9],[1.3,2.0],[2.5,2.7],[3.8,2.5],[4.9,1.5]],E:[[.25,-1.4],[1.3,-1.9],[2.5,-1.9],[3.8,-1.2],[4.9,-.1]],dih:.36,amp:.40,r:t=>t<.62?.40*Math.pow(sin(PI*cl(t/.62*.92+.08)),.6):.0,len:.17,und:0,y:-.15,tail:[1.0,3.3]},
 nyx:{L:[[.15,.5],[1.1,2.1],[2.5,3.3],[3.9,3.1],[4.7,1.7]],E:[[.15,-1.1],[1.1,-3.2],[2.4,-2.7],[3.6,-.7],[4.7,.7]],dih:.46,amp:.55,r:t=>t<.6?.20*Math.pow(sin(PI*cl(t/.6)),.6):.0,len:.15,und:0,y:-.05},
 vex:{L:[[.30,1.9],[1.5,1.25],[2.7,.55],[3.9,-.35],[5.1,-1.7]],E:[[.30,-1.2],[1.5,-1.7],[2.7,-1.5],[3.9,-1.9],[5.1,-2.1]],dih:.16,amp:.16,inc:.55,wy:.1,up:.05,hs:1,r:t=>t<.7?.24*(1-abs(t/.7*2-.75)*.72):.0,len:.17,und:0,y:-.05,lin:1}};
const cr=(P,t,lin)=>{const n=P.length-1,f=cl(t)*n,i=min(n-1,f|0),u=f-i,a=P[max(0,i-1)],b=P[i],c=P[i+1],d=P[min(n,i+2)];return[0,1].map(k=>lin?lp(b[k],c[k],u):.5*(2*b[k]+(c[k]-a[k])*u+(2*a[k]-5*b[k]+4*c[k]-d[k])*u*u+(3*b[k]-a[k]-3*c[k]+d[k])*u*u*u))};
function wings(S){const ns=26,nc=9,p=[],w=[],ix=[];let b=0;
  for(const e of[-1,1]){for(let i=0;i<=ns;i++){const s=i/ns,l=cr(S.L,s,S.lin),t=cr(S.E,s,S.lin);for(let j=0;j<=nc;j++){const c=j/nc,x=lp(l[0],t[0],c)*e;p.push(x,.10*sin(PI*min(1,c*1.25))*(1-s*.5),lp(l[1],t[1],c));w.push(s,c,e);if(i<ns&&j<nc){const q=b+i*(nc+1)+j;ix.push(q,q+nc+1,q+1,q+1,q+nc+1,q+nc+2)}}}b+=(ns+1)*(nc+1)}
  // หางพัด: ใช้ลายขนเดียวกัน side=0
  if(S.tail){const[a,L]=S.tail,n=14;for(let i=0;i<=n;i++){const s=i/n,q=(s-.5)*2*.52*a;for(let j=0;j<=nc;j++){const c=j/nc,r=.25+L*c*(1-.10*abs(s-.5)*2);p.push(sin(q)*r,-.02-c*.12,-1.25-cos(q)*r);w.push(s,c,0);if(i<n&&j<nc){const k=b+i*(nc+1)+j;ix.push(k,k+nc+1,k+1,k+1,k+nc+1,k+nc+2)}}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('w',new T.Float32BufferAttribute(w,3));g.setIndex(ix);return g}
// หัว: รวมรูปทรงย่อยเป็นชิ้นเดียว g = ความสว่างในตัว (ตา)
function head(k){const P=[],N=[],GL=[],m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler();
  const add=(g,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0,gl=0)=>{if(g.index)g=g.toNonIndexed();m.compose(V(x,y,z),q.setFromEuler(e.set(rx,ry,rz)),V(sx,sy,sz));g.applyMatrix4(m);P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);for(let i=0;i<g.attributes.position.count;i++)GL.push(gl);g.dispose()};
  const S=(x,y,z,a,b,c,rx=0,ry=0,rz=0,gl=0)=>add(new T.SphereGeometry(1,12,8),x,y,z,a,b,c,rx,ry,rz,gl),C=(x,y,z,r,h,rx,ry=0,rz=0,n=6)=>add(new T.ConeGeometry(1,1,n,1),x,y,z,r,h,r,rx,ry,rz);
  if(k=='kael'){S(0,.05,.1,.34,.28,.50);S(0,.0,.72,.22,.16,.50,.10);S(0,.10,1.10,.15,.08,.12);S(0,-.20,.62,.17,.07,.48,.36);for(const s of[-1,1]){C(s*.20,.42,-.28,.085,.70,-1.05,0,-s*.30);C(s*.36,.72,-.76,.055,.62,-1.30,0,-s*.10);C(s*.33,.08,-.18,.07,.50,-1.5,0,-s*.7);C(s*.28,-.10,-.08,.05,.38,-1.6,0,-s*.9);S(s*.21,.17,.40,.055,.045,.09,0,0,0,1);C(s*.10,-.12,1.0,.025,.13,PI)}for(let i=0;i<4;i++)C(0,.36-i*.05,-.10-i*.28,.05,.34-i*.04,-.75)}
  else if(k=='mekha'||k=='krieng'){const K=k=='krieng';S(0,.05,.05,.27,.27,.36);C(0,.0,.52,.13,.44,PI/2);C(0,-.10,.70,.055,.22,PI-.35);for(const s of[-1,1]){S(s*.18,.12,.24,.05,.04,.07,0,0,0,1);C(s*.17,.20,-.36,.06,.56,-1.25,0,-s*.30);C(s*.10,.30,-.30,.05,.62,-1.05,0,-s*.12)}
    if(K){for(let i=0;i<4;i++)add(new T.CylinderGeometry(.55,1,1,10,1),0,.36+i*.17,-.04-i*.03,.24-i*.05,.15,.24-i*.05,-.15);C(0,1.18,-.18,.07,.46,-.15);for(const s of[-1,1])C(s*.30,.34,-.05,.07,.42,-.3,0,-s*.5)}else C(0,.34,-.36,.06,.80,-1.12)}
  else if(k=='nyx'){S(0,.02,0,.15,.15,.20);for(const s of[-1,1]){C(s*.14,.30,.34,.022,.62,.75,0,-s*.30,5);C(s*.27,.54,.66,.030,.34,1.1,0,-s*.5,5);S(s*.10,.06,.13,.045,.045,.05,0,0,0,1)}}
  else{add(new T.OctahedronGeometry(1,0),0,0,.15,.34,.16,.95);for(const s of[-1,1]){add(new T.OctahedronGeometry(1,0),s*.30,.02,.55,.07,.05,.55,0,s*.10);S(s*.14,.09,.42,.04,.03,.12,0,0,0,1)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('gl',new T.Float32BufferAttribute(GL,1));return g}
const HD='uniform sampler2D uNoise;uniform float t,k,fl;uniform vec3 ca,cb;uniform int sty;';
// ผสมแบบคูณอัลฟาไว้ก่อน: บังฉากหลังเล็กน้อยแล้วบวกแสง จึงเห็นชัดทั้งฟ้าสว่างและกลางคืน
const BL={transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation};
export class Spirit{
  constructor(scene,G,cols){this.U={uNoise:G.uNoise,t:G.uTime,k:{value:0},fl:{value:0},ca:cols.ca,cb:cols.cb,sty:cols.sty,dih:{value:.3},amp:{value:.4},ph:{value:0},rush:{value:0}};
    this.g=new T.Group();this.g.matrixAutoUpdate=false;this.g.visible=false;scene.add(this.g);this.cache={};this.k=0;this.ph=0;this.path=[];this.hot=0;
    this.wm=new T.ShaderMaterial({...BL,side:T.DoubleSide,uniforms:this.U,
      vertexShader:`attribute vec3 w;uniform float dih,amp,ph,k,rush;varying vec3 vw;varying vec3 vp;varying float fd;void main(){vw=w;vec3 p=position;float s=w.x*abs(w.z);
       float a=dih*(1.-rush*.55)+sin(ph-s*1.5)*amp*(.35+.65*s)*(1.-rush*.45);float x=abs(p.x);p.y+=x*sin(a)+sin(ph*.5+p.z*1.4)*.05*s;p.x*=cos(a);p.z-=rush*s*s*1.5+max(0.,-cos(ph-s*1.5))*.35*s*s;
       if(w.z==0.)p.y+=sin(ph-.8-w.y*1.6)*.16*w.y;p*=mix(.55,1.,k);vp=p;vec4 m=modelViewMatrix*vec4(p,1.);fd=smoothstep(2.2,5.0,-m.z);gl_Position=projectionMatrix*m;}`,
      fragmentShader:HD+`varying vec3 vw;varying vec3 vp;varying float fd;float n1(vec2 p){return texture2D(uNoise,p).r;}float n2(vec2 p){return texture2D(uNoise,p).g;}
      // ขนนกหนึ่งชั้น: x=ลำดับตามปีก y=ตามความยาว n=จำนวน a..b=ช่วงความยาว
      vec3 fe(float s,float c,float n,float a,float b){float q=s*n,i=floor(q),f=fract(q)-.5;float L=b-.05*fract(i*.618);float u=(c-a)/(L-a);float tip=sqrt(max(0.,1.-pow(abs(f)*2.,2.)))*.16;float in_=step(0.,u)*smoothstep(.02,-.02,u-(.86+tip));float sh=smoothstep(.055,.0,abs(f))*(1.-u*.6);float ed=smoothstep(.38,.5,abs(f))+smoothstep(.07,.0,abs(u-(.86+tip)));float bb=.5+.5*sin((u*34.+abs(f)*22.));return vec3(in_,sh+ed*.75,bb);}
      void main(){float s=vw.x,c=vw.y,e=abs(vw.z),a=0.,h=0.,al=.30;float fl_=n1(vec2(s*.8-t*.05,c*.6+t*.22));
       if(sty==0){ // หนังปีกมังกร: ก้านนิ้วแผ่จากข้อปีก ขอบหลังเว้าและไหม้เป็นเปลว
        float q=s*5.,f=fract(q),i=floor(q);float cut=1.-.30*sin(3.1416*f)*step(.5,q);float n=n1(vec2(s*1.6+.1,c*.9-t*.55)),m=n2(vec2(s*3.4,c*1.7-t*1.1));float bone=smoothstep(.075,.0,min(f,1.-f)*(1.+c*.8))+smoothstep(.07,.0,c)*1.2;
        float edge=cut-(n-.42)*.42*(.4+c);float in_=smoothstep(.0,.05,edge-c);float burn=smoothstep(.26,.0,edge-c)*in_;float vein=smoothstep(.05,.0,abs(n1(vec2(s*2.1,c*1.3+t*.04))-.5))*(.35+m);
        a=in_*(.10+.22*n+vein*.45)+bone*in_*.95+burn*(.55+.9*m);h=bone*.6+burn*m*1.1+vein*.25;al=.42*in_;}
       else if(sty==1){ // ปีกผีเสื้อจันทร์: เส้นปีกแตกแขนง จุดตาจันทร์เสี้ยว ผงดาว
        float lob=1.-.16*pow(abs(sin(s*9.4)),3.);float in_=smoothstep(.0,.03,lob-c);float r=smoothstep(.10,.0,abs(fract(s*7.+c*.7*sin(s*6.))-.5)*(.5+c))*.55;vec2 d=vec2((s-.62)*4.7,(c-.44)*4.4);float R=length(d),R2=length(d-vec2(.24,-.12));float moon=smoothstep(.80,.74,R)*smoothstep(.66,.72,R2),ring=smoothstep(.05,.0,abs(R-1.02))*.8;
        float bd=smoothstep(.12,.0,lob-c)*in_+smoothstep(.055,.0,c);float st=smoothstep(.79,.86,n2(vec2(s*3.2,c*2.4+t*.03)))*(.5+.5*sin(t*5.+s*40.));a=in_*(.13+.30*fl_*(1.-c*.5)+r*.6+moon*1.25+ring+st*1.2)+bd*.8;h=moon+ring*.6+st+bd*.35;al=.40*in_;}
       else if(sty==4){ // กระเบนนีออน: แผ่นเกราะโฮโลแกรม ช่องไฟคม แสงสแกน
        float q=s*6.,f=fract(q);float gap=step(.045,f)*step(f,.955);float dg=fract(c*3.+s*2.);float ln=smoothstep(.05,.0,abs(f-.5)-.43)*gap;float ed=smoothstep(.045,.0,c)+smoothstep(.05,.0,1.-c)+(step(f,.10)+step(.90,f))*.45*gap;float hex=smoothstep(.10,.0,abs(dg-.5)-.40)*.0+step(.93,dg)*.55+step(.95,fract(c*14.))*.22;float sc=smoothstep(.10,.0,abs(fract(s*.8+c*.25-t*.9)-.5));
        a=gap*(.13+hex*.8+sc*.85)+ed*1.0*gap;h=ed*.6+sc*.7;al=.34*gap;}
       else{ // ขนนก (เหยี่ยว/ครุฑ) สามชั้น
        float sw=e>.5?s+c*(sty==2?.10:.05):s;float n=e>.5?(sty==2?13.:15.):7.;vec3 A=fe(sw,c,n,.12,1.);vec3 B=fe(sw*.98+.03,c,n*1.35,.04,.60);vec3 D=fe(sw*.97+.06,c,n*1.8,.0,.33);float in_=A.x;float b=A.x*(.12+.15*A.z+A.y*.50);h=A.y*.35;if(e>.5){b=mix(b,.16+.20*B.z+B.y*.60,B.x);b=mix(b,.22+.22*D.z+D.y*.70,D.x);h=mix(h,B.y*.5,B.x);h=mix(h,D.y*.6+.15,D.x);in_=max(in_,max(B.x,D.x));b+=smoothstep(.05,.0,c)*1.1;h+=smoothstep(.05,.0,c)*.7;}
        if(sty==2){float g=smoothstep(.030,.0,abs(n2(vec2(s*.9+floor(t*16.)*.137,c*.6))-.5))*step(.45,fract(floor(t*16.)*.618));b+=g*1.5*in_;h+=g;}else{float w=fract(s*1.2+c*.3-t*.7);b+=in_*smoothstep(.0,.1,w)*smoothstep(.3,.1,w)*.55;if(e<.5){float R=length(vec2((fract(s*7.)-.5)*1.1,(c-.80)*4.));b+=smoothstep(.40,.30,R)*smoothstep(.16,.24,R)*1.1*in_+smoothstep(.13,.06,R)*1.2*in_;}}
        a=b;al=.40*in_;}
       float ds=smoothstep(0.,.35,k*1.35-n1(vec2(s*1.3+.4,c*.9))*.95-s*.12);a*=ds;al*=ds;float w=fd*min(1.,k*1.5);vec3 q=mix(cb,ca,clamp(h,0.,1.))*(1.+h*.8+fl*1.6);gl_FragColor=vec4(q*a*w*(.95+fl*.8),al*w*(1.-fl*.4));}`});
    this.bm=new T.ShaderMaterial({...BL,uniforms:this.U,defines:{},
      vertexShader:`attribute float gl;varying float e,g,z,fd;varying vec2 q;void main(){g=gl;vec4 m=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);e=1.-abs(dot(n,normalize(-m.xyz)));q=vec2(position.x+position.y*.7,position.z);fd=smoothstep(3.5,8.5,-m.z);gl_Position=projectionMatrix*m;}`,
      fragmentShader:HD+`varying float e,g,z,fd;varying vec2 q;void main(){float n=texture2D(uNoise,q*vec2(.5,.33)+vec2(0.,t*.35)).r,m=texture2D(uNoise,q*vec2(1.1,.6)+vec2(0.,t*.7)).g;float r=pow(e,2.1);float v=smoothstep(.06,.0,abs(n-.5))*(.3+m);float gg=max(g,0.);float a=.05+.16*n+r*.85+v*.55+gg*2.6;float ds=smoothstep(0.,.3,k*1.4-m*.8)*step(-.5,g)*(g<0.?1.+g:1.);float w=ds*fd;vec3 c=mix(cb,ca,clamp(r*.75+v*.3+gg,0.,1.))*(1.+r*.5+fl*1.4+gg);gl_FragColor=vec4(c*a*w,.50*w);}`});
    // ลำตัวเลื้อย
    const n=NB*NS,g=new T.BufferGeometry(),ix=[];this.bp=new Float32Array(n*3);this.bn=new Float32Array(n*3);this.bg=new Float32Array(n);for(let i=0;i<NB-1;i++)for(let j=0;j<NS-1;j++){const q=i*NS+j;ix.push(q,q+NS,q+1,q+1,q+NS,q+NS+1)}
    g.setAttribute('position',new T.BufferAttribute(this.bp,3).setUsage(T.DynamicDrawUsage));g.setAttribute('normal',new T.BufferAttribute(this.bn,3).setUsage(T.DynamicDrawUsage));g.setAttribute('gl',new T.BufferAttribute(this.bg,1).setUsage(T.DynamicDrawUsage));g.setIndex(ix);
    this.body=new T.Mesh(g,this.bm);this.body.frustumCulled=false;this.body.renderOrder=5;this.body.visible=false;scene.add(this.body);
    this.wing=new T.Mesh(new T.BufferGeometry(),this.wm);this.head=new T.Mesh(this.wing.geometry,this.bm);for(const m of[this.wing,this.head]){m.frustumCulled=false;m.renderOrder=5;this.g.add(m)}this.wing.renderOrder=4;
    this.X=V();this.Y=V();this.Z=V();this.c=V();this.a=V();this.b=V();this.M=new T.Matrix4();this.R=new T.Matrix4();this.fl=0;this.ru=0}
  set(h){this.h=h;const S=this.S=SP[h]||SP.kael,o=this.cache[h]??={w:wings(S),h:head(h)};this.wing.geometry=o.w;this.head.geometry=o.h;this.U.dih.value=S.dih;this.U.amp.value=S.amp;this.path.length=0}
  flash(v=1){this.fl=max(this.fl,v);this.ph=-.2}
  // s: want(ความเข้มที่ต้องการ 0-1) dash hero pos fwd bank size
  update(dt,s){if(s.hero!=this.h)this.set(s.hero);const U=this.U,S=this.S;this.k=dm(this.k,s.want,s.want>this.k?6.5:3.2,dt);this.fl=dm(this.fl,0,3.4,dt);this.ru=dm(this.ru,s.dash,3,dt);this.ph+=dt*(3.4+3.2*this.fl*2);const on=this.k>.03;this.g.visible=on;
    if(!on){this.body.visible=false;this.path.length=0;return}
    U.k.value=this.k;U.fl.value=this.fl;U.ph.value=this.ph;U.rush.value=this.ru;
    this.Z.copy(s.fwd).normalize();this.X.set(0,1,0).cross(this.Z).normalize();this.Y.copy(this.Z).cross(this.X);const lead=lp(-2.2,.9,cl(this.k*1.15)),K=s.size;this.c.copy(s.pos).addScaledVector(this.Z,lead).addScaledVector(this.Y,S.y);
    this.R.makeBasis(this.X,this.Y,this.Z).multiply(this.M.makeRotationZ(s.bank));this.X.setFromMatrixColumn(this.R,0);this.Y.setFromMatrixColumn(this.R,1);const bob=sin(this.ph-1.2)*.10*K;this.c.addScaledVector(this.Y,bob);
    this.g.matrix.copy(this.R).scale(this.a.setScalar(K)).setPosition(this.c);this.g.matrixWorldNeedsUpdate=true;const nk=1.6*K;const up=S.up??.9,inc=lp(S.inc??.95,.45,abs(s.bank)>1?0:0)*(1-.12*this.ru);this.wing.rotation.x=-inc;this.wing.position.set(0,S.wy??1.0,-.25);this.head.position.set(0,up+.10+sin(this.ph-.6)*.05,1.95);this.head.rotation.set(-s.fwd.y*.3+sin(this.ph-.3)*.06,0,0);this.head.scale.setScalar(S.hs||1.25);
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
