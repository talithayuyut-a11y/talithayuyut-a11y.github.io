// ลำตัวพญานาคตามแนวโค้ง: เกล็ดหินชนวน ท้องครีมเป็นปล้อง ครีบเปลวไฟ
import * as T from './three.module.min.js';
import {std} from './pbr.js';
import {G} from './world.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export class Serpent{constructor(scene,n=84,sd=14){this.n=n;this.sd=sd;const m=(n+1)*(sd+1),ix=[];this.p=new Float32Array(m*3);this.q=new Float32Array(m*3);const uv=this.uv=new Float32Array(m*2);for(let i=0;i<n;i++)for(let j=0;j<sd;j++){const a=i*(sd+1)+j;ix.push(a,a+1,a+sd+1,a+1,a+sd+2,a+sd+1)}const g=this.geo=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(this.p,3));g.setAttribute('normal',new T.BufferAttribute(this.q,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(ix);
    this.u={uFl:{value:V()},uDis:{value:0}};const mt=std({side:T.DoubleSide},'serp5',s=>{Object.assign(s.uniforms,this.u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vS;').replace('#include <begin_vertex>','#include <begin_vertex>\nvS=uv;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
       varying vec2 vS;uniform sampler2D uNoise;uniform float uTime,uDis;uniform vec3 uFl;
       // เกล็ดปลายแหลมซ้อนกันสองแถว: x=ความสูง y=ระยะถึงขอบ z=รหัสเกล็ด w=ร่องใต้เกล็ดบน
       vec4 scl(vec2 u){vec2 p=vec2(u.x*20.,u.y*1.9);float r=floor(p.y),f=p.y-r;float x1=p.x+mod(r-1.,2.)*.5,c1=floor(x1);x1=fract(x1)-.5;float v1=(f+1.)*.5,h1=.52*(1.-pow(max(0.,(v1-.42)/.58),1.45)),e1=h1-abs(x1);
        if(e1>0.)return vec4((.42+.58*v1)*(1.-.55*abs(x1)*2.)*smoothstep(0.,.05,e1)+.25*smoothstep(0.,.03,e1),e1,c1*7.+r-1.,0.);
        float x2=p.x+mod(r,2.)*.5,c2=floor(x2);x2=fract(x2)-.5;float v2=f*.5;return vec4((.42+.58*v2)*(1.-.55*abs(x2)*2.)*.55*smoothstep(0.,.16,-e1),.5-abs(x2),c2*7.+r,(1.-smoothstep(.0,.13,-e1)));}
       float bly(vec2 u){float s=fract(u.y*1.25+abs(u.x-.5)*1.1);return smoothstep(0.,.10,s)*(1.-.45*s);}
       float Hf(vec2 u){float b=1.-smoothstep(.170,.185,abs(u.x-.5));return mix(scl(u).x,bly(u)*.9,b)+texture2D(uNoise,vec2(u.x*60.+u.y*2.,u.y*4.)).g*.16+texture2D(uNoise,u*vec2(26.,2.6)).r*.14;}`)
      .replace('#include <color_fragment>',`float bl=1.-smoothstep(.170,.185,abs(vS.x-.5));vec4 S_=scl(vS);float H_=Hf(vS),bh=bly(vS);float nn=texture2D(uNoise,vS*vec2(2.,.07)).r,n2_=texture2D(uNoise,vS*vec2(9.,.5)).g,id_=fract(sin(S_.z*12.9898)*43758.5);float far_=smoothstep(.9,.25,max(fwidth(vS.x*20.),fwidth(vS.y*1.9)));
       vec3 sk=mix(vec3(.020,.022,.026),vec3(.135,.140,.150),S_.x*S_.x)*(.62+.55*nn+.35*id_);sk=mix(sk,vec3(.24,.22,.20),smoothstep(.75,1.15,S_.x)*.35*n2_);float mg=texture2D(uNoise,vS*vec2(26.,2.6)).r,mk=texture2D(uNoise,vec2(vS.x*60.+vS.y*2.,vS.y*4.)).g;sk*=.50+.62*mg+.42*mk;sk+=vec3(.05,.047,.042)*smoothstep(.56,.72,mk)*S_.x;// Burnished scale lips and a restrained jade grazing reflection.
       float lip=(1.-smoothstep(.0,.062,abs(S_.y)))*far_*(1.-bl);
       sk+=vec3(.19,.117,.044)*lip*(.34+.66*id_);
       sk*=1.-.75*S_.w;sk=mix(vec3(.062,.065,.071)*(.6+.8*nn),sk,far_);vec3 be=mix(vec3(.085,.060,.036),vec3(.50,.41,.28),bh)*(.62+.55*n2_)*(.75+.5*nn);float edge=1.-smoothstep(.185,.215,abs(vS.x-.5))-bl;diffuseColor.rgb=mix(sk,be,bl)*(1.-edge*.45);float cr=S_.w*smoothstep(.50,.66,nn)*(1.-bl)*far_;if(uDis>0.&&nn*.6+n2_*.4<uDis*1.1)discard;`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(mix(.26,.45,id_)-.06*lip+S_.w*.3,.62,bl);').replace('#include <normal_fragment_maps>',`{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);float hx=(Hf(vS+dFdx(vS))-H_)*.13*far_,hy=(Hf(vS+dFdy(vS))-H_)*.13*far_;vec3 r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec3 gr=sign(dt)*(hx*r1+hy*r2);normal=normalize(abs(dt)*normal-gr);}`)
      .replace('#include <emissivemap_fragment>','{float rm_=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);totalEmissiveRadiance+=vec3(2.1,.55,.05)*cr*(.6+.4*sin(uTime*2.+vS.y))+uFl*(.3+1.6*rm_)+mix(uHor*uHor,uZen,.3)*rm_*.12*(1.-bl);}').replace('#include <opaque_fragment>','{vec3 e_=totalEmissiveRadiance;vec3 o_=max(outgoingLight-e_,vec3(0.));float l_=dot(o_,vec3(.30,.50,.20));outgoingLight=mix(o_,l_*vec3(.84,1.03,1.09),.34*(1.-bl))*mix(vec3(1.18),vec3(1.12,1.0,.80),bl)+e_;}\n#include <opaque_fragment>')});
    this.m=new T.Mesh(g,mt);this.m.frustumCulled=false;this.m.castShadow=this.m.receiveShadow=true;this.g=new T.Group();this.g.add(this.m);scene.add(this.g);
    // ครีบ
    const mk=()=>{const k=n+1,fg=new T.BufferGeometry(),p=new Float32Array(k*6),u=new Float32Array(k*4),I=[];for(let i=0;i<k;i++){u.set([0,0,0,1],i*4);if(i<n){const a=i*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}}fg.setAttribute('position',new T.BufferAttribute(p,3));fg.setAttribute('uv',new T.BufferAttribute(u,2));fg.setIndex(I);const me=new T.Mesh(fg,this.fm??=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...G,uDis:this.u.uDis},vertexShader:'varying vec2 u;varying float d;void main(){u=uv;vec4 m=viewMatrix*vec4(position,1.);d=-m.z;gl_Position=projectionMatrix*m;}',fragmentShader:`uniform sampler2D uNoise;uniform float uTime,uNight,uDis;varying vec2 u;varying float d;void main(){float x=u.x*.62;float w=texture2D(uNoise,vec2(x*.12,u.y*.10-uTime*.05)).r-.5;float f=fract(x+u.y*.55+w*.5);float t=1.-abs(f*2.-1.);float e=t*1.15-u.y+(texture2D(uNoise,vec2(x*.6,u.y*.4-uTime*.12)).g-.5)*.35;if(e<.02||uDis>.6)discard;float r=smoothstep(.0,.65,e);vec3 c=mix(vec3(1.,.72,.20),mix(vec3(.92,.26,.03),vec3(.28,.045,.02),smoothstep(.25,.95,r)),smoothstep(.02,.35,e));c*=.75+.5*smoothstep(.35,.5,abs(fract(x*5.+u.y*1.4)-.5));gl_FragColor=vec4(c*(1.-uNight*.25),1.);}`}));me.frustumCulled=false;me.castShadow=false;this.g.add(me);return me};this.top=mk();this.bot=mk();{// Swept central spine with a paired lateral barb and amber edge.
      // Keep all three ridges in the same instanced draw.
      const p=[],ix=[],c=[];
      for(const side of [0,-1,1]){
        const k=side?6:11,m=side?6:10,start=p.length/3;
        for(let i=0;i<=k;i++){
          const t=i/k,r=((1-t)**.8*.30+.004)*(side?.56:1);
          for(let j=0;j<m;j++){
            const a=j/m*2*Math.PI;
            p.push(Math.cos(a)*r*.56+side*(.08+t*.33),(side?.68:1.27)*t-.12,Math.sin(a)*r-t*t*(side?.71:.64)+.073*Math.sin(2*Math.PI*t));
            const q=(.3+.7*t)*(.86+.14*Math.cos(j*Math.PI));
            if(i===2||i===k-1||j===1)c.push(.76*q,.414*q,.102*q);
            else c.push(.40*q,.365*q,.31*q)
          }
          if(i<k)for(let j=0;j<m;j++){
            const a=start+i*m+j,b=start+i*m+(j+1)%m;ix.push(a,a+m,b,b,a+m,b+m)
          }
        }
      }const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();this.sp=new T.InstancedMesh(g,new T.MeshLambertMaterial({vertexColors:true}),46);this.sp.frustumCulled=false;this.sp.castShadow=true;this.g.add(this.sp);this.M4=new T.Matrix4();this.seat=V();this.seatN=V()}this.N=V();this.t=V();this.b=V();this.up=V()}
  // pts จากหัวไปหาง, rad(k) รัศมีที่ k 0..1, fin(k) สูงครีบ
  // nk={sc,prof}: วงแรกอยู่ในกะโหลก ขยายตามขอบท้ายทอยแล้วกลืนเป็นลำตัว
  set(pts,rad,fin,tail,nk=null,seat=0){const n=this.n,sd=this.sd;let lastL=0,lastR=0,L=0,ns=0,nx_=nk?nk.sc*1.15:4;const{N,t,b,up}=this;N.set(0,1,0);for(let i=0;i<=n;i++){const k=i/n,c=pts[i],a=pts[Math.max(0,i-1)],d=pts[Math.min(n,i+1)];if(i)L+=c.distanceTo(a);// Project the last normal onto the next cross-section. Near vertical
      // climbs and coincident trail samples must not collapse the tube.
      up.copy(a).sub(d);
      if(up.lengthSq()>1e-9)t.copy(up).normalize();
      else if(!i)t.set(0,0,1);
      N.addScaledVector(t,-N.dot(t));
      if(N.lengthSq()<1e-6){
        N.set(0,0,1);if(Math.abs(t.z)>.9)N.set(1,0,0);
        N.addScaledVector(t,-N.dot(t));
      }
      N.normalize();
      up.set(0,1,0).addScaledVector(t,-t.y);
      const strength=up.lengthSq();
      if(strength>1e-5)N.lerp(up.normalize(),.35*strength).normalize();
      b.crossVectors(t,N);let r=rad(k),nb=0,pk=0;if(nk){const z=L/nk.sc,sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};r=nk.sc*(.150+.058*sm(0,.16,z))*(1-sm(.5,2.2,z))+r*sm(.5,2.2,z);pk=sm(.0,.09,z)*(1-sm(.20,.62,z))}for(let j=0;j<=sd;j++){const u=j/sd,rj=pk?r+(nk.sc*nk.prof(u)-r)*pk:r,A=u*Math.PI*2,x=Math.cos(A),y=Math.sin(A),o=(i*(sd+1)+j),nx=N.x*x+b.x*y,ny=N.y*x+b.y*y,nz=N.z*x+b.z*y;this.p[o*3]=c.x+nx*rj;this.p[o*3+1]=c.y+ny*rj;this.p[o*3+2]=c.z+nz*rj;this.q[o*3]=nx;this.q[o*3+1]=ny;this.q[o*3+2]=nz;this.uv[o*2]=u;this.uv[o*2+1]=L/1.1}
      if(seat&&!this._s){
        if(L>=seat||i===n){
          this._s=1;
          const f=Math.min(1,Math.max(0,(seat-lastL)/Math.max(1e-6,L-lastL)));
          this.seat.lerp(c,f);this.seatN.lerp(N,f).normalize();
          this.seat.addScaledVector(this.seatN,lastR+(r-lastR)*f);
        }else{this.seat.copy(c);this.seatN.copy(N);lastL=L;lastR=r}
      }const q0=nk?Math.min(1,Math.max(0,(L/nk.sc-(seat?.95:.28))/.35)):1;const wave=Math.sin(G.uTime.value*2.6-k*24);const h=fin(k)*q0*(1+.065*wave),h2=tail(k)*(1+.10*wave);if(L>=nx_&&ns<46&&k<.86&&(!seat||Math.abs(L-seat)>Math.max(.94,r*.73))){const H=(seat?1.35:1.5)*(r/1.5)*(ns%2?.8:1),e=this.M4.elements;e[0]=b.x*H;e[1]=b.y*H;e[2]=b.z*H;e[4]=N.x*H;e[5]=N.y*H;e[6]=N.z*H;e[8]=t.x*H;e[9]=t.y*H;e[10]=t.z*H;e[12]=c.x+N.x*r*.97;e[13]=c.y+N.y*r*.97;e[14]=c.z+N.z*r*.97;this.sp.setMatrixAt(ns++,this.M4);nx_=L+2.1*Math.max(.55,r/1.5)}for(const[me,s,H]of[[this.top,1,h],[this.bot,-1,h2]]){const p=me.geometry.attributes.position.array,U=me.geometry.attributes.uv.array;p[i*6]=c.x+N.x*s*r*.9;p[i*6+1]=c.y+N.y*s*r*.9;p[i*6+2]=c.z+N.z*s*r*.9;p[i*6+3]=c.x+N.x*s*(r*.9+H)+t.x*-H*.45;p[i*6+4]=c.y+N.y*s*(r*.9+H)+t.y*-H*.45;p[i*6+5]=c.z+N.z*s*(r*.9+H)+t.z*-H*.45;U[i*4]=U[i*4+2]=L*.75/Math.max(.6,rad(.2))}}
    this._s=0;this.sp.count=ns;this.sp.instanceMatrix.needsUpdate=true;
    for(const g of[this.geo,this.top.geometry,this.bot.geometry]){g.attributes.position.needsUpdate=true;g.attributes.uv.needsUpdate=true}this.geo.attributes.normal.needsUpdate=true}
  get visible(){return this.g.visible}set visible(v){this.g.visible=v}
  dispose(){this.g.removeFromParent();this.geo.dispose();this.m.material.dispose();this.top.geometry.dispose();this.bot.geometry.dispose();this.fm.dispose();this.sp.geometry.dispose();this.sp.material.dispose();this.sp.dispose()}}
// อ่านรูปทรงท้ายทอยจากโมเดลหัว: รัศมีรอบวงเทียบจุดกึ่งกลางคอ
export function napeOf(root){const N=24,B=[...Array(N)].map(()=>[]);root.traverse(o=>{const P=o.isMesh&&o.name!=='Animal facial detail'&&o.geometry.attributes.position;if(P)for(let i=0;i<P.count;i++){const z=P.getZ(i);if(z<.03||z>.12)continue;const x=P.getX(i),y=P.getY(i)-CY,r=Math.hypot(x,y);if(r<.12)continue;let a=Math.atan2(Math.abs(x),y)/6.28318;B[Math.round(a*N)].push(r)}});const R=[];for(let i=0;i<=N/2;i++){const b=B[i].sort((a,c)=>a-c);R.push(b.length?Math.min(.30,b[b.length*(i>N/3?.86:.66)|0]):.21)}const S=R.map((v,i)=>(R[Math.max(0,i-1)]+2*v+R[Math.min(N/2,i+1)])/4*(i>N/3?1.02:.97));return u=>{u=u>.5?1-u:u;const f=u*N,i=Math.min(N/2-1,f|0);return S[i]+(S[i+1]-S[i])*(f-i)}}
export const CY=.10;
export const NR=(k,r)=>r*(1+.28*Math.sin(Math.min(1,k*3.2)*1.57))*Math.pow(Math.max(0,1-Math.pow(k,2.4)*.97),.9);
