// แผนที่เงาเฉพาะตัวผู้เล่น: กล่อง 2.6 ม. รอบตัว ละเอียดระดับมิลลิเมตร ปีกหมวก ฮู้ด คาง แขน จึงทอดเงาลงบนตัวเองคมและนุ่มตามจริง
import * as T from './three.module.min.js';
import {G} from './world.js';
G.uHT={value:null};G.uHM={value:new T.Matrix4()};G.uHD={value:new T.Vector4(0,0,0,0)};
const V=()=>new T.Vector3();
export const HSF=q=>`uniform highp sampler2D uHT;uniform highp mat4 uHM;uniform highp vec4 uHD;uniform float uHO;
float chS_(vec3 n_){if(uHO*uHD.x<.5)return 1.;highp vec3 w_=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz;vec3 N_=(vec4(n_,0.)*viewMatrix).xyz;highp vec3 c_=(uHM*vec4(w_+N_*uHD.y,1.)).xyz;if(any(lessThan(c_,vec3(.01)))||any(greaterThan(c_,vec3(.99))))return 1.;
 float a_=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),bl_=0.,nb_=0.;vec2 r_=vec2(cos(a_),sin(a_));
 ${q>1?`for(int i=0;i<5;i++){float t_=sqrt((float(i)+.5)/5.),g_=float(i)*2.39996;vec2 o_=t_*vec2(cos(g_),sin(g_));o_=vec2(o_.x*r_.x-o_.y*r_.y,o_.x*r_.y+o_.y*r_.x);float d_=texture2D(uHT,c_.xy+o_*.0085).r;if(d_<c_.z-uHD.z){bl_+=c_.z-d_;nb_+=1.;}}
 float R_=nb_<.5?.0022:clamp(bl_/nb_*.055,.0020,.0085);`:'float R_=.0040;'}float s_=0.;
 for(int i=0;i<${q>1?11:7};i++){float t_=sqrt((float(i)+.5)/${q>1?'11.':'7.'}),g_=float(i)*2.39996;vec2 o_=t_*vec2(cos(g_),sin(g_));o_=vec2(o_.x*r_.x-o_.y*r_.y,o_.x*r_.y+o_.y*r_.x);float d_=texture2D(uHT,c_.xy+o_*R_).r;s_+=smoothstep(-uHD.z*2.2,-uHD.z*.6,d_-c_.z);}
 return s_/${q>1?'11.':'7.'};}`;
export class HeroShadow{
  constructor(R,q){this.R=R;const n=q>1?1024:768;this.S=1.55;const dt=new T.DepthTexture(n,n);dt.type=T.UnsignedIntType;dt.minFilter=dt.magFilter=T.NearestFilter;this.rt=new T.WebGLRenderTarget(n,n,{depthTexture:dt,minFilter:T.NearestFilter,magFilter:T.NearestFilter,generateMipmaps:false});G.uHT.value=dt;
    const s=this.S;this.cam=new T.OrthographicCamera(-s,s,s,-s,.1,8);this.sc=new T.Scene();this.sc.matrixWorldAutoUpdate=false;this.d=V();this.M=new Map();this.b=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);this.L=[]}
  mat(m){let d=this.M.get(m);if(!d){d=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false,map:m.alphaTest>0||m.alphaToCoverage?m.map:null,alphaTest:m.alphaTest>0||m.alphaToCoverage?.45:0,fog:false});d.toneMapped=false;this.M.set(m,d)}return d}
  // a = ตัวละคร (Actor)  p = ตำแหน่ง  l = ทิศแสง
  render(a,p,l){if(!a||!a.vis&&a.vis!==undefined||!a.g.visible){G.uHD.value.x=0;return}if(this.a!==a){this.a=a;this.M.forEach(m=>m.dispose());this.M.clear()}const R=this.R,c=this.cam,L=this.L;L.length=0;
    a.g.updateMatrixWorld(true);c.position.copy(p).addScaledVector(l,4);c.position.y+=1.05*a.sc;c.up.set(Math.abs(l.y)>.98?1:0,Math.abs(l.y)>.98?0:1,0);this.d.copy(p);this.d.y+=1.05*a.sc;c.lookAt(this.d);c.updateMatrixWorld(true);
    a.g.traverse(o=>{if(o.isMesh&&o.visible&&o.castShadow!==false&&!o.material.transparent){const m=o.material;o.userData.hm=m;L.push(o)}});if(a.parts.hair&&!L.includes(a.parts.hair)){a.parts.hair.userData.hm=a.parts.hair.material;L.push(a.parts.hair)}
    const fl=L.map(o=>{const f=[o.frustumCulled,o.layers.mask,o.children];o.material=this.mat(o.userData.hm);o.frustumCulled=false;o.layers.mask=1;o.children=[];return f});this.sc.children=L;
    const o0=R.getRenderTarget(),ac=R.autoClear,su=R.shadowMap.needsUpdate,ar=R.info.autoReset;R.shadowMap.needsUpdate=false;R.autoClear=true;R.setRenderTarget(this.rt);R.render(this.sc,c);R.setRenderTarget(o0);R.autoClear=ac;R.shadowMap.needsUpdate=su;
    L.forEach((o,i)=>{o.material=o.userData.hm;[o.frustumCulled,o.layers.mask,o.children]=fl[i]});this.sc.children=[];
    G.uHM.value.copy(this.b).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);G.uHD.value.set(1,.0045*a.sc,.0045/7.9,0)}
}
