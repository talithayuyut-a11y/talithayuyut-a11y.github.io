// แผนที่แสงทั้งโลก: เงาภูเขา ต้นไม้ อาคาร และเมฆ ไกลสุดสายตา คำนวณบนการ์ดจอทีละแถบ
// uLM: R เพดานเงาของพื้น · G เพดานเงารวมต้นไม้และอาคาร · B ฟ้าที่มองเห็น · A เงาเมฆ   uLP: ผู้เล่น x z · ระยะแผนที่เงาละเอียด · เปิดใช้
import * as T from './three.module.min.js';
const K='.00032552083';
export const LMFN=`uniform highp sampler2D uLM;uniform highp vec4 uLP;
vec3 lmW_(vec3 w){vec4 m=texture2D(uLM,w.xz*${K}+.5);float f=smoothstep(uLP.z*.70,uLP.z*.96,length(w.xz-uLP.xy));return vec3(min(smoothstep(-1.9,1.9,w.y+.7-m.r),mix(1.,smoothstep(-1.7,1.7,w.y+.4-m.g),f))*m.a,m.b,m.a);}`;
const FN='\n'+LMFN+'\nvec3 lmF_(){return uLP.w<.5?vec3(1.):lmW_(cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz);}\n';
for(const k of['lights_lambert_pars_fragment','lights_phong_pars_fragment','lights_physical_pars_fragment','lights_toon_pars_fragment'])T.ShaderChunk[k]+=FN;
{let s=T.ShaderChunk.lights_fragment_begin;s='vec3 lm_=lmF_();\n'+s.replace(/directLight\.color \*= \( directLight\.visible && receiveShadow \) \? getShadow\( directionalShadowMap[^;]*;\s*#endif/,m=>m+'\ndirectLight.color*=lm_.x;').replace(/(irradiance \+= getHemisphereLightIrradiance[^;]*;\s*\}\s*#pragma unroll_loop_end\s*#endif)/,m=>m+'\n{float sl_=lm_.x;\n#if NUM_DIR_LIGHTS > 0\nsl_*=mix(.45,1.,smoothstep(-.05,.40,dot(geometryNormal,directionalLights[0].direction)));\n#endif\nirradiance*=mix(.86,1.,lm_.y)*mix(vec3(2.90,2.96,3.02),vec3(1.),sl_);}');T.ShaderChunk.lights_fragment_begin=s}

const VS='varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
const tgt=(S)=>{const t=new T.WebGLRenderTarget(S,S,{type:T.HalfFloatType,format:T.RGBAFormat,depthBuffer:false,magFilter:T.LinearFilter,minFilter:T.LinearFilter,generateMipmaps:false});return t};
export class Light{
  constructor(R,G,SB,q){this.R=R;this.G=G;this.res=q===0?512:q===1?768:1024;this.n=q>1?20:q>0?28:36;this.i=0;this.cy=0;G.uLP={value:new T.Vector4(0,0,SB,0)};G.uLM={value:null};
    this.ok=!!(R.extensions.get('EXT_color_buffer_float')||R.extensions.get('EXT_color_buffer_half_float'));if(!this.ok){const d=new T.DataTexture(new Uint8Array([0,0,255,255]),1,1);d.needsUpdate=true;G.uLM.value=d;return}
    this.cam=new T.OrthographicCamera(-1,1,1,-1,0,1);this.sc=new T.Scene();const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));this.m=new T.Mesh(g);this.m.frustumCulled=false;this.sc.add(this.m);
    this.h=tgt(this.res);this.lm=tgt(this.res);G.uLM.value=this.lm.texture;
    this.U={h:{value:this.h.texture},D:{value:new T.Vector3()},j:{value:0},ck:{value:.5},ct:{value:new T.Vector2()},nz:G.uNoise};
    this.mL=new T.ShaderMaterial({depthTest:false,depthWrite:false,transparent:true,uniforms:this.U,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.ConstantAlphaFactor,blendDst:T.OneMinusConstantAlphaFactor,blendSrcAlpha:T.ConstantAlphaFactor,blendDstAlpha:T.OneMinusConstantAlphaFactor,blendAlpha:1,vertexShader:VS,
      fragmentShader:`varying vec2 u;uniform highp sampler2D h;uniform sampler2D nz;uniform vec3 D;uniform vec2 ct;uniform float j,ck;void main(){vec4 s0=texture2D(h,u);float c=-60.,g=-60.,r=fract(52.98*fract(dot(gl_FragCoord.xy+j*5.7,vec2(.0671,.00584)))),t=4.+r*2.;
        for(int i=0;i<78;i++){vec2 q=u+D.xy*t*${K};if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)break;vec4 s=texture2D(h,q);c=max(c,s.r-t*D.z);if(t>6.)g=max(g,s.g-t*D.z);t+=max(3.,t*.052);}
        vec2 w=u*3072.;float n=texture2D(nz,w*.0009+ct).r*.72+texture2D(nz,w*.0031+ct*2.3).r*.28,a=1.-ck*smoothstep(.47,.66,n);gl_FragColor=vec4(c,max(c,g),s0.b,a);}`})}
  pass(m,t){this.m.material=m;this.R.setRenderTarget(t);this.R.render(this.sc,this.cam)}
  // ถ่ายความสูงของสิ่งปลูกสร้างและต้นไม้จากด้านบนครั้งเดียว
  bake(scene,trees){if(!this.ok)return;const R=this.R,G=this.G,ac=R.autoClear,o0=R.getRenderTarget(),ob=tgt(this.res),h0=tgt(this.res);R.autoClear=false;
    const HT='uniform highp sampler2D uH;float ht(vec2 q){vec2 f=clamp(q*1024.,vec2(0.),vec2(1023.));ivec2 i=ivec2(floor(f));f=fract(f);return mix(mix(texelFetch(uH,i,0).r,texelFetch(uH,i+ivec2(1,0),0).r,f.x),mix(texelFetch(uH,i+ivec2(0,1),0).r,texelFetch(uH,i+ivec2(1,1),0).r,f.x),f.y);}';
    const mk=(f,x)=>new T.ShaderMaterial({depthTest:false,depthWrite:false,vertexShader:VS,fragmentShader:'varying vec2 u;'+f,uniforms:x});
    this.pass(mk(HT+'void main(){float a=max(ht(u),0.);gl_FragColor=vec4(a,a,1.,1.);}',{uH:G.uH}),h0);
    const mo=new T.ShaderMaterial({depthTest:false,depthWrite:false,transparent:true,side:T.DoubleSide,blending:T.CustomBlending,blendEquation:T.MaxEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor,uniforms:{h:{value:h0.texture}},vertexShader:`varying float y;varying vec2 q;void main(){vec4 w=vec4(position,1.);
      #ifdef USE_INSTANCING
      w=instanceMatrix*w;
      #endif
      w=modelMatrix*w;y=w.y;q=w.xz*${K}+.5;gl_Position=vec4(q*2.-1.,0.,1.);}`,fragmentShader:'varying float y;varying vec2 q;uniform highp sampler2D h;void main(){float g=texture2D(h,q).r;if(y>g+48.||y<g+.6)discard;gl_FragColor=vec4(y);}'});
    const L=[];scene.updateMatrixWorld(true);scene.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||o.userData.forest||!o.material||!o.castShadow)return;const k=o.material.customProgramCacheKey&&o.material.customProgramCacheKey();if(/^(prop|ruin)/.test(k||''))L.push(o)});
    // พุ่มไม้: จานโค้ง [รัศมี, ยอด, ขอบ]
    const KD=[[3.5,8.1,.62],[2.9,7.5,.80],[3.7,5.9,.80],[2.3,8.6,.14]],im=KD.map(([r,t,e],k)=>{const p=[0,t,0],ix=[];for(let i=0;i<8;i++){p.push(Math.cos(i*.7854)*r,t*e,Math.sin(i*.7854)*r);ix.push(0,i+1,(i+1)%8+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);const l=trees.filter(e=>e.t==k),m=new T.InstancedMesh(g,mo,Math.max(1,l.length)),M=new T.Matrix4();m.count=l.length;l.forEach((e,i)=>{M.makeScale(e.s,e.s,e.s).setPosition(e.x+(k==1?1.7*Math.cos(e.r)*e.s:0),e.y,e.z-(k==1?1.7*Math.sin(e.r)*e.s:0));m.setMatrixAt(i,M)});m.updateMatrixWorld(true);return m});
    const s=new T.Scene();s.matrixWorldAutoUpdate=false;s.overrideMaterial=mo;s.children=[...L,...im];const fc=s.children.map(o=>[o.frustumCulled,o.visible,o.layers.mask]);s.children.forEach(o=>{o.frustumCulled=false;o.visible=true;o.layers.mask=1});const ch=L.map(o=>{const c=o.children;o.children=[];return c});
    const cc=new T.Color(),ca=R.getClearAlpha();R.getClearColor(cc);R.setClearColor(0,0);R.setRenderTarget(ob);R.clear(true,false,false);R.render(s,this.cam);R.setClearColor(cc,ca);s.children.forEach((o,i)=>{[o.frustumCulled,o.visible,o.layers.mask]=fc[i]});L.forEach((o,i)=>{o.children=ch[i]});s.children=[];
    this.pass(mk(`uniform highp sampler2D a,b;void main(){float y=texture2D(a,u).r,o=texture2D(b,u).r,v=0.;for(int i=0;i<12;i++){float an=(float(i)+fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))))*.5236,m=0.;vec2 d=vec2(cos(an),sin(an));float t=8.;for(int k=0;k<11;k++){float e=(texture2D(a,u+d*t*${K}).r-y-1.)/t;m=max(m,e);t*=1.42;}v+=1.-m/sqrt(1.+m*m);}v/=12.;gl_FragColor=vec4(y,max(y,o),mix(.34,1.,clamp(v*v*1.08,0.,1.)),1.);}`,{a:{value:h0.texture},b:{value:ob.texture}}),this.h);
    this.nb=L.length;R.autoClear=ac;R.setRenderTarget(o0);ob.dispose();h0.dispose();im.forEach(m=>{m.geometry.dispose();m.dispose()});this.on=1}
  // ตาปรับแสง: ผู้เล่นอยู่ในเงาไหม (0..1) เดินบนตารางความสูงเป็นช่วง ๆ
  eye(d,P,h,dt,C){if((this.ec=(this.ec|0)+1)%8==1){const l=Math.hypot(d.x,d.z)||1,s=d.y/l;let t=5,m=-9;for(let i=0;i<46;i++){const v=h(P.x+d.x/l*t,P.z+d.z/l*t)-P.y-1.4-t*s;if(v>m)m=v;t+=Math.max(3,t*.09)}this.et=Math.max(0,Math.min(1,m/5+.3));if(C){let c=0;for(const[a,b]of[[0,0],[2,0],[-2,0],[0,2],[0,-2]]){const i=Math.round((P.x+1536)/3)+a,j=Math.round((P.z+1536)/3)+b;if(i>=0&&j>=0&&i<1025&&j<1025)c+=C[(j*1025+i)*4]/255}this.et=Math.max(this.et,Math.min(1.25,c*.36))}}this.ev=(this.ev||0)+((this.et||0)-(this.ev||0))*Math.min(1,dt*.9);return this.ev}
  // d = ทิศแสง  full = คำนวณทั้งแผ่นทันที
  step(d,t,rain,P,full){if(!this.on)return;const R=this.R,U=this.U,l=Math.hypot(d.x,d.z)||1;this.G.uLP.value.x=P.x;this.G.uLP.value.y=P.z;
    if(this.i==0){U.D.value.set(d.x/l,d.z/l,d.y/l);U.ct.value.set(t*.0034%1,t*.0015%1);U.ck.value=.62*(1-rain);U.j.value=this.cy%8}
    const jump=!this.last||this.last.angleTo(d)>.12;if(this.i==0){this.last=(this.last||new T.Vector3()).copy(d)}
    if(full||(jump&&this.i==0)){this.mL.blendAlpha=1;this.lm.scissorTest=false;this.i=0;const ac=R.autoClear,o=R.getRenderTarget();R.autoClear=false;this.pass(this.mL,this.lm);R.autoClear=ac;R.setRenderTarget(o);this.cy++;this.G.uLP.value.w=1;return}
    const S=this.res,h=Math.ceil(S/this.n),ac=R.autoClear,o=R.getRenderTarget();this.mL.blendAlpha=.34;this.lm.scissorTest=true;this.lm.scissor.set(0,this.i*h,S,h);R.autoClear=false;this.pass(this.mL,this.lm);R.autoClear=ac;R.setRenderTarget(o);if(++this.i>=this.n){this.i=0;this.cy++}}}
