// เอฟเฟกต์ตอนบิน แยกตามธาตุฮีโร่: ริบบิ้นปลายปีก เส้นพลังวิ่งบนผืนผ้า วงคลื่นตอนกางและพุ่ง อนุภาคท้ายปีก
import * as T from './three.module.min.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,dm=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
const N=34,RB=4; // จุดต่อเส้น, จำนวนเส้น (ปลายปีกซ้ายขวา + เส้นในซ้ายขวา)
const EL={kael:{s:0,a:0xffd27a,b:0xff4a10,w:.34,p:{type:'FLAME',col:['#ffd080','#ff3a08'],size:[.34,.05],life:[.35,.8],up:[.4,1.4]},p2:{type:'SPARK',col:['#ffe0a0','#ff5a10'],size:[.07,.02],life:[.5,1.3],up:[-.2,1.2]}},
 vex:{s:4,a:0xf0c8ff,b:0x8a2cff,w:.20,p:{type:'GLOW',col:['#d8a8ff','#6a18ff'],size:[.30,.05],life:[.18,.4],up:[0,0]},p2:{type:'SPARK',col:['#f4dcff','#8a3cff'],size:[.06,.02],life:[.3,.7],up:[-.6,.3]}},
 nyx:{s:1,a:0xd8fffb,b:0x18b8c8,w:.42,p:{type:'GLOW',col:['#a8fff4','#1878a8'],size:[.22,.04],life:[.5,1.2],up:[-.1,.5]},p2:{type:'STAR',col:['#eaffff','#58f0ff'],size:[.16,.03],life:[.5,1.1],up:[-.2,.4]}},
 mekha:{s:2,a:0xf2fdff,b:0x38b4ff,w:.46,p:{type:'SPARK',col:['#ffffff','#3ab8ff'],size:[.08,.02],life:[.15,.45],up:[-1.4,1.4]},p2:{type:'GLOW',col:['#c8f4ff','#2a8aff'],size:[.24,.04],life:[.12,.28],up:[0,0]}},
 krieng:{s:3,a:0xfff2c0,b:0xf09a18,w:.38,p:{type:'PETAL',col:['#ffc860','#c06010'],size:[.075,.05],life:[.9,1.7],up:[-.7,.2],spin:4},p2:{type:'GLOW',col:['#fff0b8','#ffb030'],size:[.16,.03],life:[.4,.9],up:[-.1,.6]}}};
const TY={GLOW:0,SPARK:0,SMOKE:1,FLAME:2,STAR:3,PETAL:6}; // รหัสอนุภาคใน nomad-vfx
const NZ='uniform sampler2D uNoise;uniform float t,k,dash;uniform vec3 ca,cb;uniform int sty;';
export class FlyFX{
  constructor(scene,G,q,fx){this.fx=fx;this.q=q;this.k=0;this.d=0;this.hist=[];this.hero='';this.on=0;this.U={uNoise:G.uNoise,t:G.uTime,k:{value:0},dash:{value:0},ca:{value:new T.Color()},cb:{value:new T.Color()},sty:{value:0},wd:{value:.3}};
    const n=N*2*RB,g=new T.BufferGeometry();this.P=new Float32Array(n*3);this.D=new Float32Array(n*3);const u=new Float32Array(n*3),ix=[];
    for(let r=0;r<RB;r++)for(let i=0;i<N;i++)for(let s=0;s<2;s++){const j=(r*N+i)*2+s;u[j*3]=i/(N-1);u[j*3+1]=s*2-1;u[j*3+2]=r;if(i<N-1&&!s)ix.push(j,j+1,j+2,j+1,j+3,j+2)}
    g.setAttribute('position',new T.BufferAttribute(this.P,3).setUsage(T.DynamicDrawUsage));g.setAttribute('dr',new T.BufferAttribute(this.D,3).setUsage(T.DynamicDrawUsage));g.setAttribute('u',new T.BufferAttribute(u,3));g.setIndex(ix);
    this.rb=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:this.U,
      vertexShader:`attribute vec3 dr,u;uniform float wd,dash;varying vec3 vu;varying float fd;void main(){vu=u;vec3 e=normalize(cameraPosition-position),s=normalize(cross(dr,e)+1e-5);float in_=step(1.5,u.z);float w=wd*mix(1.,.42,in_)*(.35+1.1*u.x)*(1.+dash*.55);vec4 m=viewMatrix*vec4(position+s*u.y*w,1.);fd=smoothstep(.8,2.6,-m.z);gl_Position=projectionMatrix*m;}`,
      fragmentShader:NZ+`varying vec3 vu;varying float fd;float n(vec2 p){return texture2D(uNoise,p).r;}float n2(vec2 p){return texture2D(uNoise,p).g;}
      void main(){float x=vu.x,y=vu.y,r=vu.z,ay=abs(y),in_=step(1.5,r),a=0.,h=0.;float life=smoothstep(0.,.05,x)*pow(1.-x,1.55);
       if(sty==0){float f=n(vec2(x*1.5-t*.95+r*.31,y*.20+r*.27)),g=n2(vec2(x*3.6-t*2.1,y*.45+r*.4));float e=1.-ay*(.75+.5*x)-(f-.30)*(1.1+2.4*x)-(g-.45)*(.5+1.1*x);a=smoothstep(.05,.60,e)*(.35+1.1*g);h=smoothstep(.45,1.15,e)*(1.-x);a+=exp(-ay*16.)*(1.-x)*.5*step(x,.5);}
       else if(sty==1){float s1=sin(x*11.-t*4.+r*1.7)*(.10+.62*x),s2=-s1;float br=.35+.9*smoothstep(.35,.7,n(vec2(x*1.3-t*.5+r*.37,.21)));float l=(exp(-pow((y-s1)*17.,2.))+exp(-pow((y-s2)*17.,2.)))*br;float m=smoothstep(.42,.80,n(vec2(x*1.1-t*.38+r*.2,y*.30+.3)))*pow(1.-ay,1.3);float st=smoothstep(.80,.86,n2(vec2(x*5.-t*.3,y*.7+r)));a=l*.75+m*.55+st*1.3*(1.-ay);h=l*.5+st;}
       else if(sty==2){float q=floor(t*22.+r*3.),j=(n2(vec2(x*1.7+q*.173,r*.31+q*.07))-.5)*1.5*smoothstep(0.,.15,x),j2=(n2(vec2(x*3.9+q*.377,r*.71))-.5)*1.7*smoothstep(0.,.1,x);float c=exp(-abs(y-j)*15.),c2=exp(-abs(y-j2)*22.);a=(c*1.5+c2*.8+exp(-ay*3.4)*.22)*(.65+.35*step(.35,fract(q*.618)));h=smoothstep(.45,1.,c)+c2*.4;}
       else if(sty==3){float s=x*13.-t*2.6,p=pow(abs(sin(s*1.5708)),.62),p2=pow(abs(cos(s*1.5708)),.62);float g=smoothstep(.35,.75,n(vec2(x*1.4-t*.5,y*.3+r*.3)));float sc=smoothstep(.085,.0,abs(ay-p*.86))*(.45+.8*g)+smoothstep(.06,.0,abs(ay-p2*.46))*.55*g+smoothstep(.0,.5,p*.86-ay)*.16;float core=exp(-ay*15.);a=sc*(1.-x*.4)+core*.75;h=core*.6+sc*.4;}
       else{float b=smoothstep(.12,.0,abs(ay-.62)),c=exp(-ay*9.);float ds=step(.30,fract(x*13.-t*5.));a=b*ds*1.1+c*1.2+(1.-ay)*.16;h=c;}
       a*=life*k*fd*mix(1.,.6,in_);vec3 c=mix(cb,ca,clamp(h,0.,1.))*(1.+h*.9);gl_FragColor=vec4(c*a*(1.05+dash*.6),1.);}`}));
    this.rb.frustumCulled=false;this.rb.renderOrder=6;this.rb.visible=false;scene.add(this.rb);
    // เส้นพลังบนผืนปีก (ใช้รูปทรงผ้าใบเดิม)
    this.sm=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:this.U,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-12,
      vertexShader:'varying vec3 q;varying float e;void main(){q=position;vec4 m=modelViewMatrix*vec4(position,1.);vec3 v=normalize(-m.xyz),n=normalize(normalMatrix*normal);e=1.-abs(dot(n,v));m.xyz+=v*.05;gl_Position=projectionMatrix*m;}',
      fragmentShader:NZ+`varying vec3 q;varying float e;void main(){float x=abs(q.x)/2.2,y=q.y;float n=texture2D(uNoise,vec2(x*.42-t*.10,y*.23+.2)).r,m=texture2D(uNoise,vec2(x*.9-t*.22,y*.55)).g;
       float vein=smoothstep(.045,.0,abs(n-.5))*(.5+.9*m);if(sty==2)vein=smoothstep(.035,.0,abs(texture2D(uNoise,vec2(x*.6+floor(t*14.)*.137,y*.5)).g-.5))*step(.35,fract(floor(t*14.)*.618))*1.3;if(sty==3)vein=smoothstep(.10,.0,abs(fract(x*4.-t*.7+abs(y)*.8)-.5)-.02)*.7;if(sty==1)vein+=smoothstep(.72,.80,m)*.8;
       float w=fract(x*.8-t*(.55+dash*.8)),pul=smoothstep(.0,.12,w)*smoothstep(.34,.12,w);float rim=pow(e,3.)*.35;float a=(vein*(.28+1.15*pul+dash*.6)+pul*.09+rim)*k*(.75+.25*x);gl_FragColor=vec4(mix(cb,ca,clamp(vein*pul*1.2,0.,1.))*a*1.25,1.);}`});
    // วงคลื่นตอนกางปีกและตอนพุ่ง
    this.rg=[0,1,2,3].map(()=>{const m=new T.Mesh(FlyFX.pl??=new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{uNoise:G.uNoise,z:{value:0},a:{value:0},ca:this.U.ca,cb:this.U.cb,sd:{value:0}},
      vertexShader:'varying vec2 u;void main(){u=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'uniform sampler2D uNoise;uniform float z,a,sd;uniform vec3 ca,cb;varying vec2 u;void main(){float r=length(u),q=atan(u.y,u.x)/6.2832;float n=texture2D(uNoise,vec2(q*2.+sd,r*.4-z*.5)).r,m=texture2D(uNoise,vec2(q*6.+sd,z*.3)).g;float R=.42+.5*z+(n-.5)*.10,w=mix(.17,.045,z);float b=exp(-pow((r-R)/w,2.)),l=exp(-pow((r-R+.02)/.014,2.));float s=smoothstep(.62,.8,m)*smoothstep(R+.02,R-.32,r)*smoothstep(.12,.4,r)*.5;float o=(b*(.10+.42*n)+l*.75+s*.8)*a*smoothstep(1.,.93,r);gl_FragColor=vec4(mix(cb,ca,l)*o*mix(.75,1.15,l),1.);}'}));m.visible=false;m.renderOrder=6;m.frustumCulled=false;scene.add(m);return{m,t:9,d:1,v:V(),s:1}});this.ri=0;
    this.v=V();this.w=V();this.pv=V();this.tp=[V(),V(),V(),V()];this.e=0;this.e2=0}
  ring(p,dir,s=3,d=.55,del=0){const r=this.rg[this.ri++%4];r.m.position.copy(p);this.w.copy(p).add(dir);r.m.lookAt(this.w);r.t=-del;r.d=d;r.s=s;r.v.copy(dir);r.m.material.uniforms.sd.value=Math.random()}
  spr(o,p,n,vel,r=.1){const f=this.fx;if(!f||!f.prim)return;const c={type:TY[o.type],p:p.clone(),n,shape:'ball',r,spd:[.1,.9],life:o.life,size:o.size,add:1,col:o.col,up:o.up,g:-999};if(o.spin)c.spin=o.spin;if(vel){c.dir=vel;c.spread=.16;c.spd=[.5,2.6]}f.prim.spr(c)}
  // s: on hero kite(กลุ่มว่าวหรือ null) tips(ฟังก์ชันคืนพิกัดปลาย 4 จุด) run spd pos fwd
  update(dt,s){const U=this.U,E=EL[s.hero]||EL.kael;if(s.hero!=this.hero){this.hero=s.hero;U.ca.value.set(E.a);U.cb.value.set(E.b);U.sty.value=E.s;U.wd.value=E.w;this.hist.length=0}
    const op=s.on&&!this.on,da=s.on&&s.run&&!this.run;if(op){this.hist.length=0;this.k=0}this.on=s.on;this.run=s.on&&s.run;
    this.k=dm(this.k,s.on?cl((s.spd-6)/12,.35,1):0,s.on?3.2:5,dt);this.d=dm(this.d,this.run?1:0,this.run?7:2.5,dt);U.k.value=this.k;U.dash.value=this.d;
    if(op){this.ring(s.pos,s.fwd,4.4,.7);for(let i=0;i<4;i++){s.tip(i,this.v);this.spr(E.p,this.v,this.q?7:4,null,.5);this.spr(E.p2,this.v,this.q?6:3,null,.4)}}
    if(da){this.v.copy(s.fwd).multiplyScalar(2.2).add(s.pos);this.ring(this.v,s.fwd,3.4,.42);this.v.addScaledVector(s.fwd,-1.6);this.ring(this.v,s.fwd,4.6,.55,.07);this.v.addScaledVector(s.fwd,-1.4);this.ring(this.v,s.fwd,5.6,.7,.15);for(let i=0;i<2;i++){s.tip(i,this.v);this.spr(E.p,this.v,this.q?14:7,null,.7)}}
    for(const r of this.rg){r.t+=dt;const z=cl(r.t/r.d),on=r.t>=0&&z<1;r.m.visible=on;if(on){const u=r.m.material.uniforms;u.z.value=1-(1-z)*(1-z);u.a.value=(1-z)*(1-z)*cl(r.t*18);r.m.scale.setScalar(r.s*(.75+.55*u.z.value))}}
    // เส้นปลายปีก: เก็บตำแหน่งตามระยะทางจริง เส้นจึงยาวเท่ากันทุกอัตราเฟรม
    if(s.on){const h=this.hist,c=[0,1,2,3].map(i=>s.tip(i,V()));const L=h[0];if(!L)h.unshift(c.map(v=>v.clone()));else{h[0]=c;const st=.30+.10*this.d;if(!h[1]||c[0].distanceTo(h[1][0])>st&&c[1].distanceTo(h[1][1])>st*.4||c[1].distanceTo(h[1][1])>st)h.splice(1,0,c.map(v=>v.clone()));if(h.length>N)h.length=N}}
    const h=this.hist,vis=this.k>.02&&h.length>2;this.rb.visible=vis;if(!vis&&!s.on)h.length=0;
    if(vis){const P=this.P,D=this.D,m=h.length-1;for(let r=0;r<RB;r++)for(let i=0;i<N;i++){const q=Math.min(i,m),a=h[q][r],b=h[Math.max(0,q-1)][r],c=h[Math.min(m,q+1)][r],j=(r*N+i)*6;let dx=b.x-c.x,dy=b.y-c.y,dz=b.z-c.z;if(!(dx||dy||dz))dz=1;for(let z=0;z<2;z++){const o=j+z*3;P[o]=a.x;P[o+1]=a.y;P[o+2]=a.z;D[o]=dx;D[o+1]=dy;D[o+2]=dz}}
      const g=this.rb.geometry;g.attributes.position.needsUpdate=g.attributes.dr.needsUpdate=true}
    // ผืนปีกเรืองพลัง
    const sail=s.kite&&s.kite.userData.m;if(sail&&!sail.userData.ov){const o=new T.Mesh(sail.geometry,this.sm);o.renderOrder=5;o.userData.ov=1;sail.add(o);sail.userData.ov=o}if(sail)sail.userData.ov.visible=this.k>.03;
    // อนุภาคท้ายปีก
    if(s.on&&this.q>=0){const rt=(this.q>1?44:this.q?26:12)*(.45+.8*this.d)*this.k;this.pv.copy(s.fwd).negate();this.e+=dt*rt;while(this.e>1){this.e-=1;const i=Math.random()*4|0;s.tip(i,this.v);this.spr(E.p,this.v,1,this.pv,.10)}this.e2+=dt*rt*.55;while(this.e2>1){this.e2-=1;s.tip(Math.random()*4|0,this.v);this.w.copy(s.pos).lerp(this.v,Math.random());this.w.y=this.v.y;this.spr(E.p2,this.w,1,this.pv,.25)}}}
}
