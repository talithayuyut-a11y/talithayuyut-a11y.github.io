// เท้ากับพื้น: เงาสัมผัสใต้ฝ่าเท้า + รอยเท้าบนทราย หิมะ ดิน (อย่างละหนึ่งดรอว์คอลทั้งฉาก) และบอกจังหวะเท้าแตะพื้น
import * as T from './three.module.min.js';
const MAX=56,PM=80,LIFE=16,m=new T.Matrix4(),x=new T.Vector3(),y=new T.Vector3(),z=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),o=new T.Vector3(),q=new T.Quaternion();
// ชนิดรอย: 0 บูตมีส้น 1 พื้นเรียบ 2 เท้าเล็บ 3 อุ้งเท้า 4 หิน
const KIND={krieng:1,granny:1,mekha:1,somchai:1,brute:2,ogre:2,fiend:2,horn:2,wolf:3,golem:4,colossus:4};
const VS=v=>'attribute float k;varying vec2 u;varying float q;'+v[0]+'void main(){u=uv*2.-1.;q=k;'+v[1]+'gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}';
const inst=(scene,n,mat,ex)=>{const g=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),A={};for(const[k,s]of[['k',1],...ex]){A[k]=new T.InstancedBufferAttribute(new Float32Array(n*s),s);A[k].setUsage(T.DynamicDrawUsage);g.setAttribute(k,A[k])}const M=new T.InstancedMesh(g,mat,n);M.instanceMatrix.setUsage(T.DynamicDrawUsage);M.frustumCulled=false;M.count=0;M.visible=false;scene.add(M);M.A=A;return M};
const SM=o=>new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-6,...o});
export class Contact{
  constructor(scene,sun){
    this.m=inst(scene,MAX,SM({vertexShader:VS(['','']),fragmentShader:'varying vec2 u;varying float q;void main(){float d=length(u);float s=1.-smoothstep(.18,1.,d);gl_FragColor=vec4(.012,.012,.016,s*s*q);}'}),[]);this.m.renderOrder=2;
    this.p=inst(scene,PM,SM({uniforms:{sun},vertexShader:VS(['attribute vec4 c;varying vec4 vc;varying vec2 X,Z;','vc=c;X=normalize(instanceMatrix[0].xz);Z=normalize(instanceMatrix[2].xz);']),
      fragmentShader:`varying vec2 u;varying float q;varying vec4 vc;varying vec2 X,Z;uniform vec3 sun;
float E(vec2 p,vec2 c,vec2 r){vec2 v=(p-c)/r;return (length(v)-1.)*min(r.x,r.y);}
float D(vec2 p){float t=vc.w,d;if(t<1.5){d=min(E(p,vec2(.04,.36),vec2(.70,.56)),E(p,vec2(-.02,-.62),vec2(.52,.33)));vec2 w=vec2(max(abs(p.x)-.34,0.),max(abs(p.y+.15)-.32,0.));d=min(d,t<.5?9.:length(w)-.05);return d;}
 if(t<2.5){d=min(E(p,vec2(.02,.12),vec2(.62,.34)),E(p,vec2(0.,-.58),vec2(.44,.34)));for(int i=0;i<5;i++){float f=float(i)-2.;d=min(d,E(p,vec2(f*.27,.60-.035*f*f),vec2(.115,.19)));d=min(d,E(p,vec2(f*.31,.90-.05*f*f),vec2(.045,.10)));}return d;}
 if(t<3.5){d=E(p,vec2(0.,-.28),vec2(.55,.40));for(int i=0;i<4;i++){float f=float(i)-1.5,s=abs(f)>1.?.16:0.;d=min(d,E(p,vec2(f*.42,.40-s),vec2(.19,.25)));d=min(d,E(p,vec2(f*.46,.80-s),vec2(.05,.10)));}return d;}
 vec2 w=abs(p-vec2(0.,-.18))-vec2(.62,.52);d=length(max(w,0.))+min(max(w.x,w.y),0.)-.12;for(int i=0;i<3;i++){float f=float(i)-1.;vec2 v=abs(p-vec2(f*.46,.68))-vec2(.14,.16);d=min(d,length(max(v,0.))+min(max(v.x,v.y),0.)-.05);}return d;}
void main(){vec2 p=vec2(u.x,-u.y)*1.12;p+=.025*vec2(sin(p.y*9.+vc.r*40.),sin(p.x*11.+X.x*9.));float d=D(p);if(d>.24)discard;const float e=.03;vec2 g=vec2(D(p+vec2(e,0.))-d,D(p+vec2(0.,e))-d)/e;vec2 w=X*g.x+Z*g.y;float L=dot(w,normalize(sun.xz+1e-4));
 float in_=smoothstep(.03,-.05,d),wl=smoothstep(-.20,-.02,d)*in_,rm=smoothstep(.24,.05,d)*(1.-in_);
 float lug=vc.w<.5?.75+.25*step(0.,sin(p.y*24.+abs(p.x)*5.)):vc.w<1.5?.85+.15*step(0.,sin(p.y*34.)):1.;
 float br=smoothstep(.35,.8,dot(vc.rgb,vec3(.33)));vec3 sh=mix(vec3(.42),vec3(.60,.68,.80),br);
 vec3 c=vc.rgb*(in_>.5?sh*mix(1.,.62,wl*clamp(.55-L*1.1,0.,1.))*lug+wl*max(L,0.)*.6:vec3(mix(.7,.86,br)+.7*max(-L,0.)));
 gl_FragColor=vec4(c,(in_*.72+rm*(.16+.42*abs(L)))*q);}`}),[['c',4]]);this.p.renderOrder=1;this.born=new Float32Array(PM).fill(-99);this.str=new Float32Array(PM);this.w=0;this.n=0;this.t=0;this.on=null}
  begin(dt){this.n=0;this.t+=dt||0}
  spot(A,k,hx,hz,tx,tz,hy,ty,s,gr,W,kk){if(this.n>=MAX)return 0;const g0=gr(hx,hz,hy),g1=gr(tx,tz,hy),h=Math.max(0,Math.min(hy-g0,ty-g1)),f=1-h/(.17*s),st=(A._ps??={})[k]??={arm:0};if(f<.74)st.arm=1;if(f<=.03||Math.abs(g1-g0)>.35*s)return 0;
    z.set(tx-hx,g1-g0,tz-hz);const L=z.length();z.multiplyScalar(1/L);x.set(z.z,0,-z.x).normalize();y.crossVectors(z,x);m.makeBasis(x,y,z);const cx=(hx+tx)/2,cy=(g0+g1)/2,cz=(hz+tz)/2;
    if(f>.90&&st.arm){st.arm=0;this.on&&this.on(A,cx,cy,cz,s,m,W*s*.80,L+.10*s,this)}
    m.scale(a.set(W*s*(1+h*2),1,L+.17*s));m.setPosition(cx+y.x*.012,cy+y.y*.012,cz+y.z*.012);this.m.setMatrixAt(this.n,m);this.m.A.k.array[this.n++]=.85*f*f*kk;return 1}
  // A = ตัวละคร, gr(x,z,y) = ความสูงพื้น
  add(A,gr,k=1){const B=A.B;if(!A.g.visible)return;const s=A.sc*(A.k||1);if(B.ball_l){for(const e of['l','r']){a.setFromMatrixPosition(B['foot_'+e].matrixWorld);b.setFromMatrixPosition(B['ball_'+e].matrixWorld);z.subVectors(b,a);z.y=0;const l=z.length();if(l<.01)continue;z.multiplyScalar(1/l);
      this.spot(A,e,a.x-z.x*.05*s,a.z-z.z*.05*s,b.x+z.x*.07*s,b.z+z.z*.07*s,a.y-.085*s,b.y-.014*s,s,gr,.23,k)}}
    else if(B.f3_l){A.root.getWorldQuaternion(q);o.set(0,0,1).applyQuaternion(q);o.y=0;o.normalize();const S=A.sc;for(const n of['f3_l','f3_r','h3_l','h3_r']){a.setFromMatrixPosition(B[n].matrixWorld);this.spot(A,n,a.x-o.x*.03*S,a.z-o.z*.03*S,a.x+o.x*.15*S,a.z+o.z*.15*S,a.y-.1*S,a.y-.1*S,S,gr,.24,k)}}}
  // ประทับรอย: rgb สีพื้น, st ความลึก 0..1
  print(A,cx,cy,cz,m0,w,l,rgb,st){const i=this.w;this.w=(i+1)%PM;const M=this.p;m.copy(m0);y.setFromMatrixColumn(m,1);m.scale(a.set(w,1,l));m.setPosition(cx+y.x*.010,cy+y.y*.010,cz+y.z*.010);M.setMatrixAt(i,m);M.instanceMatrix.needsUpdate=true;const c=M.A.c;c.setXYZW(i,rgb[0]*rgb[0],rgb[1]*rgb[1],rgb[2]*rgb[2],KIND[A.name]??0);c.needsUpdate=true;this.born[i]=this.t;this.str[i]=st;M.count=Math.max(M.count,i+1)}
  end(){const M=this.m;M.count=this.n;M.visible=this.n>0;if(this.n){M.instanceMatrix.needsUpdate=true;M.A.k.needsUpdate=true}
    const P=this.p,K=P.A.k;let any=0;for(let i=0;i<P.count;i++){const g=(this.t-this.born[i])/LIFE,v=g<1?this.str[i]*Math.min(1,(1-g)*2.2):0;K.array[i]=v;if(v>0)any=1}P.visible=!!any;if(any)K.needsUpdate=true}
}
