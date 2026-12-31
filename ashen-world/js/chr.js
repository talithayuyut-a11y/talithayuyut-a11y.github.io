import {polishHeavy} from './nomad-body-heavy.js?v=hero-polish-r1';
import {polishLight} from './nomad-body-light.js?v=hero-polish-r1';
import {portrait,faceDetail,sheet} from './portrait.js?v=faces38';
import {sculpt,fitFauna} from './fauna.js';
import {cut,fit,mirrorPistol} from './atelier.js?v=3602';
// ตัวละครปั้น: โหลดไฟล์แพ็ก สร้างโครงกระดูก แปลงท่าจากตารางข้อต่อของเกม ผ้าและโซ่ไหว
import * as T from './three.module.min.js';
import {G} from './world.js';
import {ENV,SPEC} from './pbr.js';
import {CH} from './motion.js';
import {Lod} from './lod.js';
import {once} from './lite.js';
import {HSF} from './hs.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Fw_=V(),QI=new T.Quaternion(),Dn=V(0,-1,0),XA=V(1,0,0),YA=new T.Vector3(0,1,0);

const b64=s=>{if(Uint8Array.fromBase64)return Uint8Array.fromBase64(s);const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a};
async function img(s){const bl=new Blob([b64(s)],{type:'image/webp'});try{return await createImageBitmap(bl,{premultiplyAlpha:'none',colorSpaceConversion:'none'})}catch{return await new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=URL.createObjectURL(bl)})}}
let LQ=0;export const setQ=q=>{LQ=q};
function tex(im,srgb,shrink){let s=im;if(shrink){const c=document.createElement('canvas'),w=shrink>1?512:shrink<1?1536:1024,k=Math.min(1,w/im.width);c.width=im.width*k|0;c.height=im.height*k|0;c.getContext('2d').drawImage(im,0,0,c.width,c.height);s=c;im.close&&im.close()}const t=new T.Texture(s);t.flipY=false;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=LQ>1?4:LQ?2:1;t.needsUpdate=true;return once(t)}
// ---------- วัสดุ ----------
const LYR={golem:[2,2,.9,.9],colossus:[2,2,.95,.95],horn:[9,7,.3,.35],nakha:[2,2,.4,.4],wolf:[10,10,.25,.25],kael:[9,7,.45,.35],king:[9,7,.2,.35],guard:[9,7,.2,.35],krieng:[9,7,.1,.35],det:[9,7,.1,.35],granny:[9,7,.18,.3],somchai:[9,7,.16,.3],mekha:[9,7,.12,.35],nyx:[9,7,.2,.3],brute:[2,7,.50,.35],ogre:[1,7,.30,.35],fiend:[1,7,.22,.35],nin:[2,7,.10,.35],ratcha:[10,7,.16,.35],kotcha:[2,7,.30,.35],hong:[10,7,.12,.35],hasadi:[10,7,.16,.35],kwai:[2,7,.22,.35]};
// ตอบสนองแสงต่อวัสดุ: [ผิวหยาบขึ้น, คูณความหยาบ(เปียก), ขนผ้า sheen, ชนิด 1=ผิวคน 2=ตา]
const BEA={golem:[.42,1,0,0],colossus:[.42,1,0,0],nakha:[0,.6,0,0],wolf:[.5,1,.08,0]};
// แสงส่องตัวละครจากกล้องซ้ายบน (โทนหน้าปก) ให้ชุดเข้มยังเห็นรายละเอียดในโลกแดง
const FILN={kael:.62,nyx:.56,vex:.58,mekha:.34,krieng:.26,det:.40,somchai:.26,granny:.24,king:.24};
const FLW=/^(wolf|horn|kael)$/;
const HSH=new Set(['fiend','nyx','ogre','nin','ratcha','kotcha']); // ผมก้อนใหญ่ที่ทอดเงา
const HNO=new Set(['granny']); // ตัวที่ยังใช้วิธีเดิม
const mtOf=o=>o.name=='wolf'&&o.pt=='eye'?[0,1,0,0]:o.name=='wolf'&&o.hr?[.25,1,.06,0]:BEA[o.name]||(o.pt=='eye'?[0,1,0,2]:o.hr?[.12,1,.22,0]:o.pt=='face'?[0,1,.05,1]:o.pt=='clo'||o.pt=='gar'?[.25,1,.5,0]:o.pt=='suit'?[.14,1,.25,o.name=='krieng'?1:0]:o.pt=='rf'?[.10,1,.32,0]:[.06,1,.1,0]);
// แสงจากสกิล (ดวงที่แรงที่สุดจาก NomadVFX) ส่องตัวละครโดยไม่ต้องมีไฟจริงในฉาก
const XP={value:new T.Vector4(0,0,0,1)},XC={value:V()};
// ชนิดผิวมอนสเตอร์: 1 หิน (ไลเคน) 2 หนังเปียก 3 ขน 4 ถ่านลาวา (ลาวาไหลในร่อง) 5 หนองเน่า (ฝีใสเต้น) 6 เงา (เส้นม่วงวิ่ง ผิวด้าน)
const KD={golem:1,colossus:1,brute:4,ogre:5,fiend:6,nakha:2,wolf:3,nin:7,ratcha:7,kotcha:7,hong:7,hasadi:7,kwai:7};
// รอบ 3: ผิวคน (รูขุมขน แสงลอดใต้ผิว สเปคสองชั้น) ตาเปียก กะพริบตา ผ้าทอ หนังมีรอยยับขอบสึก โลหะขอบถลอก ฝุ่นเถ้าตามซอกและขา
const CHV='#include <common>\nvarying vec3 vRp;',CHB='#include <begin_vertex>\nvRp=position;';
// ผ้าคลุมหัว ผม ลูกประคำ ไหวตามแรงเฉื่อย: น้ำหนักต่อจุดคิดในเชดเดอร์จากกระดูกที่ยึด (skinIndex) กับระยะจากจุดยึด ไม่เพิ่มดรอว์คอล
// b กระดูกยึด, a กระดูกขับ, o จุดยึด(ท่าพัก)เทียบกระดูก a, m 0=รัศมี 1=ห้อย, r [r0,r1] หรือ [-,ยาว,ขอบใน x,ขอบนอก x], f ความถี่ (Hz), z หน่วง, d ระยะไหวสูงสุด (ม.), tb แรงเหวี่ยงตอนหมุนตัว, fl สะบัดตอนวิ่ง
const SWC={kael:{hdc:{b:['head','neck_01'],a:'head',o:[0,0,-.02],m:0,r:[.11,.26],f:1.9,z:.42,d:.055,tb:.03,fl:.006},hair:{b:['head'],a:'head',o:[0,.08,.07],m:1,r:[0,.22,.3,.4],f:2.2,z:.4,d:.04,tb:-.01,fl:.004},chn:{b:['pelvis'],a:'pelvis',o:[0,.02,0],m:1,r:[0,.3,.5,.6],f:1.8,z:.35,d:.06,tb:.02,fl:.004}},
 vex:{hdc:{b:['head','neck_01'],a:'head',o:[0,.02,-.03],m:0,r:[.1,.24],f:1.9,z:.42,d:.05,tb:.03,fl:.005},chn:{b:['pelvis'],a:'pelvis',o:[.2,-.02,.07],m:1,r:[0,.1,.3,.4],f:2.2,z:.35,d:.04,tb:.01,fl:.003}},
 nyx:{hair:{b:['head'],a:'head',o:[0,.13,-.04],m:1,r:[0,.26,.3,.4],f:1.9,z:.4,d:.07,tb:.04,fl:.006}},
 mekha:{rfh:{b:['head'],a:'head',o:[0,.075,-.09],m:0,r:[.05,.21],f:2,z:.4,d:.055,tb:.03,fl:.005}},
 krieng:{chn:{b:['spine_03'],a:'spine_03',o:[0,.4,.05],m:1,r:[0,.56,.2,.3],f:1.6,z:.3,d:.08,tb:.02,fl:.003}}};
const YR=(p,f)=>Math.atan2(p.z*f.x-p.x*f.z,p.x*f.x+p.z*f.z),SWV='uniform vec3 uSw;uniform vec4 uSwA,uSwR,uSwB,uSwF;',SWB='float swW_=0.;{float mk_=0.;for(int j=0;j<4;j++){float bi_=skinIndex[j];if(abs(bi_-uSwB.x)<.5||abs(bi_-uSwB.y)<.5)mk_+=skinWeight[j];}vec3 d_=position-uSwA.xyz;float sh_=uSwA.w<.5?smoothstep(uSwR.x,uSwR.y,length(d_)):clamp(-d_.y/uSwR.y,0.,1.)*(1.-smoothstep(uSwR.z,uSwR.w,abs(d_.x)));swW_=mk_*sh_*sh_;}',
 SWS='#include <skinning_vertex>\ntransformed+=(uSw+uSwF.x*vec3(sin(uSwF.y+position.y*23.+position.z*11.),0.,.6*cos(uSwF.y*1.3+position.y*19.)))*swW_;';
const CHF=`uniform highp sampler2DArray uCD;float dc_=.6;uniform float uTime;uniform float uFil;uniform vec3 uEmi,uFl;uniform float uEk,uDis,uDs,uSz,uBl,uMs,uHy,uKd;uniform vec4 uLy,uMt,uXp;uniform vec3 uXc,uLid;uniform sampler2D uNoise;varying vec3 vRp;
float sk_=0.,cv_=0.,cav_=0.,lid_=0.,eyr_=0.,mm_=0.,lm_=0.,cm_=0.,cr_=0.,oil_=.5,thin_=0.,wet_=0.;vec2 mu_=vec2(0.);float hy_=0.,fdv_=0.;`;
function mat(tx,cloth,u,o={}){const m=new T.MeshStandardMaterial({map:tx[0],normalMap:tx[1],roughnessMap:tx[2],aoMap:cloth?null:tx[2],metalnessMap:cloth?null:tx[2],metalness:cloth?0:.92,roughness:1,side:cloth||o.dbl?T.DoubleSide:T.FrontSide,alphaTest:cloth?.45:0});m.normalScale.set(1,-1);const Q=LQ,hrK=o.hr&&!HNO.has(o.name);if(hrK&&Q>0){m.alphaToCoverage=true;m.blending=T.CustomBlending;m.blendSrc=T.OneFactor;m.blendDst=T.ZeroFactor;m.blendSrcAlpha=T.ZeroFactor;m.blendDstAlpha=T.OneFactor}
  const detail=tx.sculpt?faceDetail(o.name,o.pt):'';
  m.onBeforeCompile=s=>{const L=LYR[o.name]||[9,7,.45,.35];Object.assign(s.uniforms,G,u,{uDs:{value:o.face?0:(o.ds||0)*(L[0]==2?1.6:2.6)},uMs:{value:o.ds||0},uSz:{value:o.sz||1},uLy:{value:new T.Vector4(L[0],L[1],L[2],L[3])},uMt:{value:new T.Vector4(...mtOf(o))},uXp:XP,uXc:XC,uFd:o.fd||{value:0},uHO:o.ho||{value:0},uPo:o.po||{value:1}});
    if(o.sw)Object.assign(s.uniforms,o.sw.u);s.vertexShader=s.vertexShader.replace('#include <common>',CHV+(o.sw?SWV:'')).replace('#include <begin_vertex>',CHB+(o.sw?SWB:''));if(o.sw)s.vertexShader=s.vertexShader.replace('#include <skinning_vertex>',SWS);
    if(hrK)s.vertexShader=s.vertexShader.replace('#include <common>','uniform float uTime;\n#include <common>').replace('#include <project_vertex>',`{float t_=uv.y*uv.y;transformed+=t_*${o.name=='fiend'?'.010':o.name=='wolf'?'.007':/^(nin|ratcha|kotcha)$/.test(o.name)?'.030':'.0035'}*vec3(sin(uTime*2.3+position.y*14.+position.z*9.)+.5*sin(uTime*5.1+position.x*31.),.35*sin(uTime*3.1+position.x*17.),cos(uTime*1.9+position.x*12.+position.y*7.));}\n#include <project_vertex>`);
    let f=s.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(uFd>.01&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))<uFd)discard;').replace('#include <fog_pars_fragment>','#include <fog_pars_fragment>\nuniform float uFd,uPo;\n'+ENV+'\n#define CQ '+Q+'\nfloat AO_=1.;'+CHF+HSF(Q)).replace('#include <lights_fragment_end>',SPEC+LGT+(hrK?`\n#define HK_ ${o.name=='wolf'?'.18':o.name=='granny'?'.40':/fiend|nyx/.test(o.name)?'.26':o.name=='kael'?'.45':'1.'}${/fiend|nyx|ogre|kael/.test(o.name)?'\n#define HF_':''}\n#define HD_ ${o.name=='wolf'?'1.85':o.name=='granny'?'1.15':o.name=='ogre'?'1.6':'1.'}\n`+HAR:''));f=f.replace('#include <lights_fragment_begin>',HSC);if(hrK)f=f.replace('#include <alphatest_fragment>',Q>0?HAC:HAL).replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>\nnormal*=faceDirection;nonPerturbedNormal=normal;`);
    f=f.replace('#include <normal_fragment_maps>',`{vec3 mN=texture2D(normalMap,vNormalMapUv).xyz*2.-1.;mN.xy*=normalScale;float mt0_=${cloth?'0.':'texelRoughness.b'},rg0_=texelRoughness.g;if(uDs>0.&&uKd>.5){vec2 du=vMapUv*uDs;float ml=${cloth?'0.':'texelRoughness.b'};float fd=smoothstep(9.,2.5,fdv_);if(fd>0.){vec4 d1=texture(uB,vec3(du,uLy.x)),d2=texture(uB,vec3(du*2.3+.37,uLy.y));vec2 dn=mix(d1.xy,d2.xy,step(.5,ml))*2.-1.;mN.xy+=vec2(dn.x,-dn.y)*mix(uLy.z,uLy.w,step(.5,ml))*fd*${o.pt=='foot'?'.3':'1.'};}}
 if(uMt.w<.5){mm_=step(.35,mt0_);cm_=${cloth?'1.':'(1.-mm_)*(1.-smoothstep(0.,.3,sk_))*smoothstep(.6,.8,rg0_)'};lm_=(1.-mm_)*(1.-cm_)*(1.-smoothstep(0.,.3,sk_));${o.pt=='foot'?'cm_=lm_=0.;':o.pt=='hd'?'lm_*=.12;':'lm_*=smoothstep(.17,.32,hy_);'}}
#if CQ>0
 float fd_=smoothstep(${Q>2?'4.5':'3.2'},.7,fdv_);if(uMs>0.){
  // รายละเอียดตามชนิดวัสดุจริง: 0 ผ้าทวิล 1 เม็ดหนัง 2 รูขุมขน 3 โลหะขัด (ไกลแล้วจางเองด้วยมิปแมป)
  if(uKd<.5){float L_=sk_>.4?2.:mm_>.5?3.:cm_>.5?0.:1.;float sc_=L_<.5?17.:L_<1.5?12.5:L_<2.5?30.:4.6,am_=L_<.5?.75:L_<1.5?.55:L_<2.5?.20:.30;vec3 c_=texture(uCD,vec3(mu_*sc_,L_)).xyz;float k_=smoothstep(7.,1.6,fdv_)*${o.pt=='foot'?'.4':o.pt=='gr'||o.pt=='hd'?'.6':'1.'};mN.xy+=(c_.xy*2.-1.)*vec2(1.,-1.)*am_*k_;dc_=mix(.6,c_.z,k_);}
  else mN.xy+=(texture2D(uNoise,mu_*(uKd<1.5?34.:48.)).rg-.5)*(uKd<1.5?.42:uKd<2.5?.3:.12)*fd_;}
#endif
 normal=normalize(tbn*normalize(mN));}`).replace('#include <map_fragment>','vec4 mt_=texture2D(map,vMapUv);diffuseColor.rgb*=mt_.rgb;'+(cloth?'diffuseColor.a=mt_.a;':'')+`float dn_=1.;if(uDis>0.){dn_=texture2D(uNoise,vMapUv*3.).r*.7+texture2D(uNoise,vMapUv*9.).g*.3-uDis*1.15;if(dn_<0.)discard;}
 mu_=vMapUv*uMs;hy_=vRp.y/uHy;fdv_=length(vViewPosition)/uSz;
 {vec3 a_=diffuseColor.rgb;if(uMt.w>1.5){vec2 e_=vMapUv-.25;float r_=length(e_);if(vMapUv.x<.5&&vMapUv.y<.5){float up_=-e_.y/.238;
   diffuseColor.rgb*=(1.-.62*smoothstep(.084,.114,r_)*smoothstep(.152,.12,r_))*mix(1.,.6,smoothstep(.14,.235,r_))*mix(1.,.4,smoothstep(.22,.92,up_))*mix(1.,.78,smoothstep(-.4,-.95,up_));
   float th_=1.-2.35*uBl;lid_=smoothstep(th_-.07,th_+.03,up_)*step(.002,uBl);diffuseColor.rgb=mix(diffuseColor.rgb,uLid*(.75+.25*smoothstep(th_,th_+.5,up_)),lid_);eyr_=1.-smoothstep(.125,.16,r_);}}
  ${(o.pt=='gar'||o.pt=='foot')&&!KD[o.name]?`else{float sb9_=texture2D(roughnessMap,vRoughnessMapUv).b;sk_=smoothstep(.07,.105,sb9_)*smoothstep(.20,.15,sb9_);}`:''}
  if(uMt.w>.5&&uMt.w<1.5){float d_=a_.r-a_.b;sk_=smoothstep(.03,.1,d_)*step(a_.b,a_.g)*smoothstep(.9,.6,(a_.g-a_.b)/(d_+.001))*smoothstep(.015,.06,a_.r)${o.pt=='face'?'*(1.-smoothstep(.80,.93,texture2D(roughnessMap,vRoughnessMapUv).g))':''};}}`)
     .replace('#include <emissivemap_fragment>',`{float e_=${hrK?'0.':cloth?'texelRoughness.b':'(1.-mt_.a)/.75'}${o.pt=='rf'?'*uPo':''};vec3 V_=normalize(vViewPosition),al_=diffuseColor.rgb,Lc_=vec3(0.),L_=vec3(0.,1.,0.);float lu_=dot(al_,vec3(.33)),nv_=${cloth?'abs(dot(normal,V_))':'saturate(dot(normal,V_))'},rm_=pow(1.-mix(${cloth?'abs(dot(nonPerturbedNormal,V_))':'saturate(dot(nonPerturbedNormal,V_))'},nv_,.3),3.)${o.pt=='foot'?'*.42':''};
#if NUM_DIR_LIGHTS>0
Lc_=directionalLights[0].color;L_=directionalLights[0].direction;
#endif
roughnessFactor=mix(roughnessFactor,1.,uMt.x*(1.-metalnessFactor))*uMt.y;float ao0_=texelRoughness.r;cav_=1.-ao0_;
 cv_=clamp(length(fwidth(nonPerturbedNormal))/max(length(fwidth(vViewPosition)),1e-5)*.011*uSz,0.,1.);
 vec3 upV_=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);float top_=smoothstep(.45,.95,dot(nonPerturbedNormal,upV_)),n1_=texture2D(uNoise,mu_*1.7+.13).r,n2_=texture2D(uNoise,mu_*7.3+.71).g;
 if(uMt.w>1.5){metalnessFactor=0.;roughnessFactor=mix(vMapUv.x<.5?.05:.62,.6,lid_);}
 else{diffuseColor.rgb*=1.-smoothstep(.03,.3,1.-dot(normal,nonPerturbedNormal))*(uKd<.5?.10:${Q>0?'.24':'.16'});float ed_=smoothstep(.16,.55,cv_)*ao0_*smoothstep(.3,.62,n2_+.12)${o.pt=='rf'?'*.12':''};
  if(sk_>0.){metalnessFactor*=1.-smoothstep(0.,.3,sk_);roughnessFactor=mix(roughnessFactor,.60,sk_*.85);oil_=.25+.75*smoothstep(.3,.75,n2_);thin_=smoothstep(.1,.45,cv_)*sk_;diffuseColor.rgb*=mix(vec3(1.),vec3(1.,.86,.81),cav_*sk_*.7);}
  if(uKd<.5){diffuseColor.rgb*=mix(1.,.72+.46*dc_,sk_>.4?.5:mm_>.5?.35:.8);roughnessFactor=clamp(roughnessFactor+(.6-dc_)*(mm_>.5?.25:.18),.05,1.);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.75+.05,ed_*mm_*.85);roughnessFactor=mix(roughnessFactor,roughnessFactor*.5,ed_*mm_);
   diffuseColor.rgb*=mix(1.,1.5,ed_*lm_)*mix(1.,.72,cr_);roughnessFactor=mix(roughnessFactor,min(1.,roughnessFactor*1.3),ed_*lm_);diffuseColor.rgb*=mix(1.,1.18,ed_*cm_);}
  else if(uKd<1.5){float lc_=smoothstep(.4,.62,n1_)*clamp(cav_*1.6+top_*1.1+.15,0.,1.);vec3 lk_=mix(vec3(.085,.12,.035),vec3(.26,.17,.045),smoothstep(.35,.7,n2_));diffuseColor.rgb=mix(diffuseColor.rgb*(1.+ed_*.9),lk_,lc_*.85);roughnessFactor=mix(roughnessFactor,1.,lc_);}
  else if(uKd<2.5){wet_=clamp(smoothstep(.35,.65,n1_)*.75+cav_*.6+.2,0.,1.)*.9*(.12+.88*smoothstep(.05,.24,hy_+(n1_-.5)*.06));diffuseColor.rgb*=1.-wet_*.35;roughnessFactor=mix(roughnessFactor,.14,wet_);metalnessFactor*=1.-wet_;thin_=smoothstep(.1,.45,cv_)*.5;}
  else if(uKd<3.5){${o.pt=='foot'||hrK?'':'diffuseColor.rgb*=mix(.42,1.25,smoothstep(.98,.5,mt_.a));'}}
  else if(uKd<4.5){float fl_=texture2D(uNoise,mu_*1.9+vec2(uTime*.013,uTime*-.021)).r*.65+texture2D(uNoise,mu_*5.1-vec2(uTime*.02,0.)).g*.35,hb_=.82+.18*sin(uTime*2.3+vRp.y*3.);e_*=(.25+1.5*smoothstep(.28,.72,fl_))*hb_;roughnessFactor=mix(roughnessFactor,.97,.45*(1.-metalnessFactor));diffuseColor.rgb*=(1.-.8*smoothstep(.05,.5,e_))*mix(1.,.62,cav_);totalEmissiveRadiance+=vec3(1.,.62,.16)*pow(min(e_,1.4),3.)*.55*uEk;rm_*=.5;}
  else if(uKd<5.5){float pu_=smoothstep(.12,.5,e_);wet_=clamp(pu_*.9+cav_*.5*smoothstep(.35,.65,n1_)+.10,0.,1.)*smoothstep(.05,.24,hy_);roughnessFactor=mix(roughnessFactor,.16,wet_*.8);metalnessFactor*=1.-wet_*.5;thin_=smoothstep(.1,.45,cv_)*.5+pu_*.5;e_*=.62+.38*sin(uTime*1.7+n1_*9.+vRp.y*5.);e_*=mix(.75,1.35,nv_);diffuseColor.rgb*=mix(1.,.72,cav_);rm_*=.6;}
  else if(uKd>6.5){e_*=.85;rm_*=.68;}else{float ph_=fract(vRp.y*.55-uTime*.22+n1_*.7),ru_=smoothstep(0.,.18,ph_)*smoothstep(.55,.18,ph_);e_*=.45+1.5*ru_;thin_=smoothstep(.1,.45,cv_)*.45;wet_=.18*smoothstep(.4,.7,n2_);diffuseColor.rgb*=.78;float dk_=smoothstep(.16,.03,lu_);diffuseColor.rgb*=mix(1.,.8,cav_);totalEmissiveRadiance+=vec3(.55,.42,1.)*pow(min(e_,1.4),3.)*.45*uEk+uEmi*pow(1.-nv_,3.5)*dk_*(.10+.14*ru_)*${cloth?'0.':'1.'};rm_*=.6;}
  ${FLW.test(o.name)&&o.pt!='eye'&&o.pt!='face'&&!hrK?`{float fl9_=texture2D(uNoise,mu_*2.1+vec2(uTime*.017,uTime*-.027)).r*.62+texture2D(uNoise,mu_*5.7-vec2(uTime*.024,0.)).g*.38;float h9_=(.30+1.55*smoothstep(.26,.70,fl9_))*(.86+.14*sin(uTime*2.6+vRp.y*4.));e_*=h9_;totalEmissiveRadiance+=vec3(1.,.66,.20)*pow(min(e_,1.4),3.)*.60*uEk;}`:''}float dl_=smoothstep(.36,.03,hy_)*(.5+.5*n1_)${o.pt=='foot'?'*.10':'*.75'},dirt_=clamp(cav_*.5*(.45+n1_)+dl_*.8,0.,1.)*(1.-sk_*.7);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.075,.064,.054),dirt_*.55);roughnessFactor=mix(roughnessFactor,.95,dirt_*.6);metalnessFactor*=1.-dirt_*.6;
  float ash_=top_*smoothstep(.45,.85,n1_*.55+texture2D(uNoise,mu_*23.).g*.55)*(1.-sk_)*${o.face?'0.':o.pt=='foot'?'.18':'1.'}*(uKd>.5&&uKd<1.5?.4:1.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.15,.145,.14)+diffuseColor.rgb*.25,ash_*(uKd<.5?.12:.32));roughnessFactor=mix(roughnessFactor,1.,ash_*(uKd<.5?.2:.5));metalnessFactor*=1.-ash_*.5;}
 float nl_=dot(normal,L_),gn_=dot(nonPerturbedNormal,L_);vec3 sky_=mix(uHor*uHor,uZen,.3);AO_=${cloth?'texelRoughness.r':'mix(1.,texelRoughness.r,.6)'};if(uMt.w>1.5)AO_=mix(1.,.6,lid_);rm_*=AO_${o.name=='wolf'&&o.pt!='foot'?'*.10':o.pt=='hd'||o.pt=='gr'?'*.45':hrK?'*.22':o.hr?'*.5':cloth?'*.55':''};al_=diffuseColor.rgb;if(uMt.w>1.5&&vMapUv.x>.5)rm_=0.;
totalEmissiveRadiance+=${o.pt=='rf'&&o.name!='kael'?'al_*2.':'uEmi'}*(uEk*e_)*(1.-lid_)+uFl*(.3+1.6*rm_+lu_)+(uDis>0.?uEmi*3.*smoothstep(.09,0.,dn_):vec3(0.));totalEmissiveRadiance+=(uKd<.5?.6:1.)*(sky_*rm_*.10+(vec3(.34,.38,.46)*(.35+.65*uHor.b)+uEmi*.10)*rm_*(.30+1.2*lu_)+Lc_*rm_*smoothstep(-.15,.6,gn_)*.12*(.35+lu_))+uMt.z*(1.-nv_)*(1.-nv_)*al_*(sky_*1.5+Lc_*.12*saturate(nl_+.5))+${FILN[o.name]?'mix(vec3(dot(diffuseColor.rgb,vec3(.33))),diffuseColor.rgb,1.3)*uFil*(1.25/(1.+5.*dot(diffuseColor.rgb,vec3(.33))))*clamp(dot(uHor,vec3(.55)),.35,1.)*AO_*(.38+.5*nv_+1.25*pow(saturate(dot(normal,vec3(-.45,.62,.64))),1.4))':'diffuseColor.rgb*uFil*AO_*(.45+.75*nv_)'};if(uXc.r+uXc.g+uXc.b>.001){vec3 d_=(viewMatrix*vec4(uXp.xyz,1.)).xyz+vViewPosition;float l_=length(d_),a_=saturate(1.-l_/uXp.w);totalEmissiveRadiance+=al_*uXc*a_*a_*(saturate(dot(normal,d_/l_))*.85+.15)*AO_;}}`);s.fragmentShader=f};
  if(detail){
    const compile=m.onBeforeCompile;
    m.onBeforeCompile=function(s,r){
      compile.call(this,s,r);
      s.uniforms.uSculpt={value:tx.sculpt};
      s.fragmentShader='uniform sampler2D uSculpt;\n'+s.fragmentShader.replace('diffuseColor.rgb*=mt_.rgb;','diffuseColor.rgb*=mt_.rgb;'+detail);
    }
  }
  m.customProgramCacheKey=()=>(detail?'sculpt37'+o.name+o.pt:'')+'chr22'+(/^(nin|ratcha|kotcha)$/.test(o.name)?'M':'')+(FILN[o.name]?'K':'')+(FLW.test(o.name)?'L'+(o.pt=='eye'||o.pt=='face'?0:1):'')+(o.pt=='foot'?'f':o.pt=='rf'?(o.name=='kael'?'R':'Q'):o.pt=='hd'?'h':o.pt=='gr'?'g':hrK?'k'+(o.name=='fiend'?1:o.name=='wolf'?2:o.name=='granny'?3:o.name=='ogre'?5:/nyx|kael/.test(o.name)?4:0):o.hr?'r':'')+(o.name=='wolf'?'w':'')+((o.pt=='gar'||o.pt=='foot')&&!KD[o.name]?'S':'')+(cloth?1:0)+Q+(o.face?1:0)+(o.sw?'s':'');return m}
// แสงตรงที่รู้เงา: เทียบแสงกระจายจริง (มีเงาแล้ว) กับแสงที่ควรได้ เพื่อให้แสงลอดผิวและสเปคมันวาวดับในเงา
const LGT=`
{vec3 N2_=geometryNormal,V2_=geometryViewDir;
#if NUM_DIR_LIGHTS>0
 vec3 Lc2_=directionalLights[0].color,L2_=directionalLights[0].direction;float nl2_=dot(N2_,L2_);vec3 ld_=material.diffuseColor*Lc2_*(saturate(nl2_)*RECIPROCAL_PI);float sh_=shH_*lm_.x;
 if(sk_>0.){float w_=saturate((nl2_+.55)/1.55)-saturate(nl2_),bt_=pow(saturate(dot(V2_,-L2_)),4.)*thin_;vec3 c_=material.diffuseColor*Lc2_*RECIPROCAL_PI;
  reflectedLight.directDiffuse+=c_*(w_*(.42+thin_*.5)*vec3(1.,.44,.32)+bt_*vec3(1.,.26,.14)*.9)*sk_*mix(.3,1.,sh_);
  float nh_=saturate(dot(N2_,normalize(L2_+V2_)));reflectedLight.directSpecular+=Lc2_*(sk_*sh_*saturate(nl2_)*(pow(nh_,190.)*.085*oil_+pow(nh_,26.)*.034));
  reflectedLight.indirectDiffuse*=1.+sk_*vec3(.22,.02,0.)*(.5+cav_);}
 if(wet_>0.){float nh_=saturate(dot(N2_,normalize(L2_+V2_)));reflectedLight.directSpecular+=Lc2_*(wet_*sh_*saturate(nl2_)*pow(nh_,260.)*.5);float bt_=pow(saturate(dot(V2_,-L2_)),4.)*thin_;reflectedLight.directDiffuse+=material.diffuseColor*Lc2_*RECIPROCAL_PI*(bt_*vec3(1.,.25,.12)+(saturate((nl2_+.5)/1.5)-saturate(nl2_))*vec3(.5,.12,.06))*mix(.3,1.,sh_);}
 if(uMt.w>1.5)reflectedLight.directSpecular+=Lc2_*pow(saturate(dot(reflect(-V2_,N2_),L2_)),900.)*2.2*sh_*eyr_*(1.-lid_);
#endif
 if(uMt.w>1.5){vec3 R_=reflect(-V2_,N2_);reflectedLight.directSpecular+=vec3(pow(saturate(dot(R_,normalize(vec3(-.35,.5,1.)))),650.)*2.6*(.3+dot(uHor,vec3(.4))))*eyr_*(1.-lid_);}}`;
// เส้นผม: ขอบเส้นคมไม่เป็นจุดเมื่อไกล (ชดเชยความทึบตามมิปแมป + ลายกระจายขอบ)
const HAL=`{float ml_=max(0.,log2(max(length(dFdx(vMapUv)),length(dFdy(vMapUv)))*float(textureSize(map,0).x)));float a_=mt_.a*(1.+ml_*.28),ig_=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));if(a_<mix(.32,.52,ig_))discard;diffuseColor.a=1.;}`;
// จอที่ลบรอยหยักได้ (MSAA): ใช้ความทึบคุมจุดย่อย ปลายเส้นจึงเรียวเนียนแทนจุดกระ
const HAC=HAL.replace(/ig_=[^;]*;/,'fw_=max(fwidth(a_),.06);a_=clamp((a_-.40)/fw_+.5,0.,1.);').replace(/if\(a_<[^;]*;/,'if(a_<.04)discard;').replace('diffuseColor.a=1.','diffuseColor.a=a_');
// แสงบนเส้นผม: เงาวาวสองชั้นวิ่งขวางเส้น (ชั้นแรกขาวจากผิวเส้น ชั้นสองติดสีผม) เลื่อนตามรหัสรายเส้น แสงฟุ้งรอบเส้น และแสงลอดปลายผมเมื่อย้อนแสง
// เก็บค่าเงาจริงของดวงอาทิตย์ไว้ใช้กับแสงบนผม (ไม่เดาจากความสว่าง จึงไม่เป็นด่าง)
export const HSC='float shH_=1.;\n'+T.ShaderChunk.lights_fragment_begin.replace(/directLight\.color \*= \( directLight\.visible && receiveShadow \) \? getShadow\( directionalShadowMap[^;]*;/,m=>m.replace('directLight.color *=','shH_=').replace('directionalLightShadow.shadowBias','directionalLightShadow.shadowBias-uHO*uHD.x*.0042')+'if(uHO*uHD.x>.5&&shH_>.01)shH_*=chS_(nonPerturbedNormal);\ndirectLight.color*=shH_;');
const HAR=`
{vec3 hN=nonPerturbedNormal,hV=geometryViewDir,hT=normalize(cross(hN,cross(normalize(vBitangent),hN)));
#ifdef HF_
 {vec3 dn_v=-normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);if(dot(hT,dn_v)<0.)hT=-hT;hT=normalize(mix(hT,normalize(dn_v-hN*dot(dn_v,hN)+hT*.15),.72));}
#endif
 float id_=texelRoughness.g,dp_=mix(.42,1.,texelRoughness.r),vv_=vMapUv.y;
 reflectedLight.indirectSpecular*=.20*dp_;reflectedLight.directSpecular*=.12;reflectedLight.indirectDiffuse*=mix(.35,1.15,dp_);
#if NUM_DIR_LIGHTS>0
 vec3 hC=directionalLights[0].color,hL=directionalLights[0].direction;float nl_=dot(hN,hL);float hs_=shH_;hs_=mix(.30,1.,hs_);
 float tl_=dot(hT,hL),wr_=saturate((nl_+.35)/1.35);reflectedLight.directDiffuse=material.diffuseColor*hC*RECIPROCAL_PI*(wr_*HD_*mix(.55,1.,sqrt(max(0.,1.-tl_*tl_))))*hs_*mix(.45,1.1,dp_);
 vec3 hH=normalize(hL+hV),t1_=normalize(hT+hN*(.10+(id_-.5)*.10)),t2_=normalize(hT-hN*(.16-(id_-.5)*.13));float a1_=dot(t1_,hH),a2_=dot(t2_,hH);
 float s1_=pow(max(0.,1.-a1_*a1_),48.)*smoothstep(-1.,0.,a1_),s2_=pow(max(0.,1.-a2_*a2_),9.)*smoothstep(-1.,0.,a2_);vec3 ti_=material.diffuseColor/max(max(material.diffuseColor.r,max(material.diffuseColor.g,material.diffuseColor.b)),.02);
 float ok_=hs_*saturate(nl_*2.+.45)*dp_*HK_;reflectedLight.directSpecular+=hC*(vec3(.075,.078,.085)*s1_*(.35+.9*id_)+(material.diffuseColor*1.1+ti_*.028)*s2_*(.65+.6*id_))*ok_;
 float bk_=pow(saturate(dot(hV,-normalize(hL+hN*.35))),5.);reflectedLight.directDiffuse+=hC*(material.diffuseColor*1.6+ti_*.012)*RECIPROCAL_PI*bk_*mix(.15,1.,vv_)*mix(.4,1.,hs_)*1.4;
#endif
}`;
// สีหนังตา: ค่าเฉลี่ยสีผิวบนแผนที่หน้า (ข้ามพื้นดำ)
function avgC(im){try{const c=document.createElement('canvas');c.width=c.height=16;const x=c.getContext('2d');x.drawImage(im,0,0,16,16);const p=x.getImageData(0,0,16,16).data;let r=0,g=0,b=0,n=0;for(let i=0;i<p.length;i+=4){if(p[i]+p[i+1]+p[i+2]<45)continue;r+=p[i];g+=p[i+1];b+=p[i+2];n++}if(!n)return null;const f=v=>Math.pow(v/n/255,2.2)*.8;return new T.Color(f(r),f(g),f(b))}catch{return null}}
// ผมและขน: ใกล้มากแบ่งแผ่นให้โค้งเนียน (Catmull-Rom) ห่างออกไปใช้โครงเดิม ไกลใช้ครึ่งหนึ่ง ทุกระดับใช้จุดชุดเดียวกัน
const HLD=[6,16,34];
function hairG(g,hs){const A=g.attributes,P=A.position.array,N=A.normal.array,U=A.uv.array,J=A.skinIndex.array,W=A.skinWeight.array;let nv=0;for(const[n,R,c]of hs)nv+=n*(R*2-1)*c;
  const p=new Float32Array(nv*3),q=new Int8Array(nv*4),u=new Float32Array(nv*2),j=new Uint8Array(nv*4),w=new Uint8Array(nv*4),I=[[],[],[],[]],js=new Map(),fur=hs.reduce((a,h)=>a+h[0],0)>3000;let a=0,o=0;
  for(const[n,R,c]of hs){const S=R*2-1;for(let i=0;i<n;i++,a+=R*c,o+=S*c){
    for(let r=0;r<S;r++)for(let k=0;k<c;k++){const d=o+r*c+k,h=r>>1,x=a+h*c+k;if(!(r&1)){for(let m=0;m<3;m++)p[d*3+m]=P[x*3+m];for(let m=0;m<4;m++){q[d*4+m]=N[x*4+m];j[d*4+m]=J[x*4+m];w[d*4+m]=W[x*4+m]}u[d*2]=U[x*2];u[d*2+1]=U[x*2+1];continue}
      const y=x+c,x0=h?x-c:x,y1=h<R-2?y+c:y;for(let m=0;m<3;m++)p[d*3+m]=(9*(P[x*3+m]+P[y*3+m])-P[x0*3+m]-P[y1*3+m])/16;for(let m=0;m<3;m++)q[d*4+m]=(N[x*4+m]+N[y*4+m])>>1;u[d*2]=(U[x*2]+U[y*2])/2;u[d*2+1]=(U[x*2+1]+U[y*2+1])/2;
      js.clear();for(const v of[x,y])for(let m=0;m<4;m++){const e=W[v*4+m];if(e)js.set(J[v*4+m],(js.get(J[v*4+m])||0)+e)}const L=[...js].sort((a,b)=>b[1]-a[1]).slice(0,4);let t=0;for(const e of L)t+=e[1];let s=255;for(let m=L.length-1;m>=0;m--){const e=m?Math.round(L[m][1]/t*255):s;j[d*4+m]=L[m][0];w[d*4+m]=e;s-=e}}
    for(let l=0;l<4;l++){if(fur?l>1&&i%6>=(l==2?4:2):l==3&&i%2)continue;const st=l||fur?l==3&&R>4?4:2:1,X=I[l],E=l>1&&c>2?2:1;for(let r=0;r<S-1;r+=st){const r2=Math.min(S-1,r+st);for(let k=0;k<c-1;k+=E){const e=o+r*c+k,f=o+r2*c+k;X.push(e,f,e+E,e+E,f,f+E)}}}}}
  const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(p,3));G.setAttribute('normal',new T.BufferAttribute(q,4,true));G.setAttribute('uv',new T.BufferAttribute(u,2));G.setAttribute('skinIndex',new T.BufferAttribute(j,4));G.setAttribute('skinWeight',new T.BufferAttribute(w,4,true));const ix=x=>new T.BufferAttribute(nv<65536?new Uint16Array(x):new Uint32Array(x),1);G.setIndex(ix(I[0]));G.computeTangents();G.boundingSphere=g.boundingSphere;
  G.userData.hl=I.map((x,l)=>{if(!l)return G;const e=new T.BufferGeometry();for(const k in G.attributes)e.setAttribute(k,G.attributes[k]);e.setIndex(ix(x));e.boundingSphere=G.boundingSphere;return e});return G}
async function fetchCharacter(name){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),35000);
  try{
    const response=await fetch('chr/'+name+'.json?v=2990',{signal:controller.signal});
    if(!response.ok)throw Error('Character load failed: '+name);
    return await response.json();
  }finally{clearTimeout(timer);}
}
// Fetch the selected hero while the deterministic world is being built.
let pendingHero=null;
export function preloadCharacter(name){if(window.__chr?.[name]||CACHE.has(name)||pendingHero?.name===name)return;const promise=fetchCharacter(name).catch(()=>null);pendingHero={name,promise}}
async function characterData(name){if(pendingHero?.name===name){const p=pendingHero.promise;pendingHero=null;const d=await p;if(d)return d}return fetchCharacter(name)}
const CACHE=new Map(),gap=()=>new Promise(r=>setTimeout(r));
export async function load(name,prog){let e=CACHE.get(name);if(e)return e;e=(async()=>{const d=window.__chr?.[name]?JSON.parse(await window.__chr[name]()):await characterData(name);
  let hy=.5,lid=new T.Color(.32,.2,.16);const buf=b64(d.geo).buffer,mkG=m=>{const g=new T.BufferGeometry(),P=new Uint16Array(buf,m.P,m.v*3),p=new Float32Array(m.v*3);for(let i=0;i<p.length;i++)p[i]=P[i]*m.s[i%3]+m.lo[i%3];const U=new Uint16Array(buf,m.U,m.v*2),u=new Float32Array(m.v*2);for(let i=0;i<u.length;i++)u[i]=U[i]*m.us[i%2]+m.uo[i%2];
    g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(buf,m.N,m.v*4),4,true));g.setAttribute('uv',new T.BufferAttribute(u,2));g.setAttribute('skinIndex',new T.BufferAttribute(new Uint8Array(buf,m.J,m.v*4),4));g.setAttribute('skinWeight',new T.BufferAttribute(new Uint8Array(buf,m.W,m.v*4),4,true));g.setIndex(new T.BufferAttribute(m.q==2?new Uint16Array(buf,m.I,m.i):new Uint32Array(buf,m.I,m.i),1));g.computeTangents();g.boundingSphere=new T.Sphere(V(0,1,0),4);for(let i=1;i<p.length;i+=3)if(p[i]>hy)hy=p[i];return[m.t,m.hs?hairG(g,m.hs):g]},geos=[];d.geo=null;
  // แบ่งงานเป็นช่วงสั้นๆ ให้เกมวาดเฟรมคั่นได้ ภาพจึงไม่ค้างตอนศัตรูหรือชาวบ้านโผล่
  for(const m of d.meshes){geos.push(mkG(m));await gap()}
  delete d.geo;portrait(name,geos,d.bones);cut(name,geos,d.bones);
  // Bind-space mesh finishing: budget one original mesh per task; preserve native LOD and rig.
  if(['kael','vex','nyx','mekha','krieng'].includes(name))for(const part of geos){polishHeavy(name,[part],d.bones);polishLight(name,[part],d.bones);await gap()}
  sculpt(name,geos,d.bones);
  const tx={};for(const k in d.tex){const ims=await Promise.all(d.tex[k].map(img));if(k=='face')lid=avgC(ims[0])||lid;await gap();d.tex[k]=null;tx[k]=ims.map((i,q)=>tex(i,q==0,LQ==0&&i.width>512?2:LQ==1&&i.width>1024?(k=='suit'&&KD[name]>3||k=='rf'&&q==0?.5:1):0))}
  for(const k in tx){await gap();let A=0,U=0;for(let i=0;i<geos.length;i++){const t=geos[i][0];if(({wpn:'arm',deck:'arm',chn:'arm',hdc:'hd',rfw:'rf',rfh:'rf',hair:'-'}[t]||t)!=k)continue;const g=geos[i][1],p=g.attributes.position.array,u=g.attributes.uv.array,I=g.index.array;for(let j=0;j<I.length;j+=9){const a=I[j]*3,b=I[j+1]*3,c=I[j+2]*3,x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2],X=p[c]-p[a],Y=p[c+1]-p[a+1],Z=p[c+2]-p[a+2];A+=Math.hypot(y*Z-z*Y,z*X-x*Z,x*Y-y*X);const d=a/3*2,e=b/3*2,f=c/3*2;U+=Math.abs((u[e]-u[d])*(u[f+1]-u[d+1])-(u[f]-u[d])*(u[e+1]-u[d+1]))}}tx[k].ds=U>0?Math.sqrt(A/U):0}
  const paper=sheet(name);
  if(paper)try{
    const detail=tex(await img(paper),true,0);
    tx.sculpt=[detail];
    for(const part of ['face','rf','eye','hair'])if(tx[part])tx[part].sculpt=detail;
  }catch(err){console.warn('Face detail fallback',name,err)}
  // โมเดลเบาสำหรับตัวที่อยู่ไกล (ไม่ทำกับผมและผ้าที่เป็นแผ่นโปร่ง)
  for(const[t,g]of geos)if(!/hair|clo|hdc|eye|deck/.test(t)){g.userData.lod=Lod.skin(g,[15,42]);await gap()}
  const bones=d.bones.map(b=>{const m=new T.Matrix4().set(...b.m.slice(0,4),...b.m.slice(4,8),...b.m.slice(8,12),0,0,0,1),p=V(),q=new T.Quaternion(),s=V();m.decompose(p,q,s);return{n:b.n,p:b.p,m,pos:p,q}});return{d,geos,tx,bones,meta:d.meta,name,hy,lid}})();CACHE.set(name,e);try{return await e}catch(error){if(CACHE.get(name)===e)CACHE.delete(name);throw error}}
// นับจำนวนตัวที่ใช้ไฟล์นี้อยู่ ยังมีคนใช้ห้ามคืนหน่วยความจำ (ไม่งั้นตัวที่กำลังเกิดจะผิวดำ)
const USE=new Map(),use=(n,d)=>USE.set(n,(USE.get(n)||0)+d);
export function unload(name){const e=CACHE.get(name);if(!e||USE.get(name)>0)return;CACHE.delete(name);e.then(a=>{if(USE.get(name)>0){CACHE.has(name)||CACHE.set(name,e);return}a.geos.forEach(g=>{g[1].dispose();g[1].userData.lod?.forEach(e=>e.dispose());g[1].userData.hl?.forEach(e=>e.dispose())});for(const k in a.tx)a.tx[k].forEach(t=>{t.dispose();t.image?.close?.()})}).catch(()=>{})}

// ---------- ตัวแสดง ----------
const q1=new T.Quaternion(),q2=new T.Quaternion(),q3=new T.Quaternion(),e1=new T.Euler(),v1=V(),v2=V(),v3=V(),v4=V(),m1=new T.Matrix4();
// กำมือต่อตัว: r รัศมีด้าม · rl รัศมีที่มือซ้ายจับ · g ปืน/หน้าไม้ D เลื่อนด้ามเข้าฝ่ามือ [แนวนิ้ว, แนวชี้-ก้อย, ออกจากฝ่ามือ] gr รัศมีด้ามปืน sl ความเฉียงของด้าม
const HGR={kael:{r:.0185},vex:{r:.0165},krieng:{r:.0170},nyx:{g:1,g2:1,r:.017,D:[.058,.016,-.004],gr:.021,sl:.55,cu:-.026},mekha:{g:1,r:.034,rl:.034,D:[.066,.020,.020],gr:.017,sl:.35,cu:-.016}};
const EMI={kael:0xff4a10,vex:0x9a3cff,nyx:0xa050ff,mekha:0x6ad0ff,krieng:0xff8a2a,king:0xb0202a,guard:0xff8a2a,colossus:0xff6a14,golem:0x2affe0,horn:0xff5010,wolf:0xff7a10,nakha:0xff8a1c,det:0xffa040,granny:0xffb050,somchai:0x50c0ff,brute:0xff5a14,ogre:0xffb41e,fiend:0xa040ff,nin:0x20b8e8,ratcha:0xff9a2a,kotcha:0xffa030,hong:0xffc45a,hasadi:0xff7030,kwai:0xff8a2a};
export const FIL={value:.10};
export class Actor{
  constructor(a,o={}){this.a=a;this.name=a.name;this.meta=a.meta;use(a.name,1);this.g=new T.Group();this.sc=o.scale||1;this.root=new T.Group();this.root.scale.setScalar(this.sc);this.g.add(this.root);const em=new T.Color(EMI[a.name]??0xff7a1c);
    this.u={uFil:FILN[a.name]?{value:FILN[a.name]}:FIL,uEmi:{value:em},uEk:{value:1},uFl:{value:V()},uDis:{value:0},uBl:{value:0},uLid:{value:a.lid||new T.Color(.3,.2,.16)},uHy:{value:a.hy||1.8},uKd:{value:KD[a.name]||0}};this.uw={...this.u,uEk:{value:1}};
    this.B={};this.list=a.bones.map(b=>{const n=new T.Bone();n.name=b.n;n.userData=b;this.B[b.n]=n;return n});a.bones.forEach((b,i)=>{const n=this.list[i];if(b.p<0){n.position.copy(b.pos);n.quaternion.copy(b.q);this.root.add(n)}else{const P=a.bones[b.p];m1.copy(P.m).invert().multiply(b.m).decompose(n.position,n.quaternion,v1);this.list[b.p].add(n)}n.userData.lp??=n.position.clone();n.userData.lq??=n.quaternion.clone()});
    this.sk=new T.Skeleton(this.list,a.bones.map(b=>b.m.clone().invert()));const M={};const SC=SWC[a.name]||{};this.sws=[];this.uF={value:0};this.uO={value:0};this.uP={value:1};const mk=(k,w,t)=>{const c=t&&SC[t],y=k+w+(c?t:'');return M[y]||(M[y]=mat(a.tx[k],k=='clo'||k=='hair',w=='w'||w===1||w===true?this.uw:this.u,{dbl:k=='rf'||k=='gar'||k=='suit'||k=='arm'&&a.name=='wolf',name:a.name,ds:w=='h'?0:a.tx[k].ds,sz:this.sc,face:k=='face'||k=='eye',fd:this.uF,ho:this.uO,po:this.uP,pt:k,hr:w=='h',sw:c&&this.swU(c)}))};this.M=M;this.parts={};
    // ตัดทิ้งเมื่ออยู่นอกจอ: ทรงกลมครอบท่าใหญ่สุด (หน่วยโมเดล) ประหยัดดรอว์คอลและเงา; นาคตัวยาวไม่ตัด
    const cull=o.cull??a.name!='nakha',bs=new T.Sphere(V(0,1.1,0),a.meta.bird?5.6:3.6);for(const[t,g]of a.geos){const k={wpn:'arm',deck:'arm',chn:'arm',hdc:'hd',rfw:'rf',rfh:'rf',hair:a.tx.hair?'hair':a.tx.clo?'clo':'arm'}[t]||t;const m=new T.SkinnedMesh(g,mk(k,t=='wpn'||t=='rfw'?1:t=='hair'?'h':0,t));m.bind(this.sk,new T.Matrix4());m.frustumCulled=cull;if(cull)m.boundingSphere=bs;m.castShadow=t!='hair'||HSH.has(a.name)&&(LQ>1||!/^(nin|ratcha|kotcha)$/.test(a.name));m.receiveShadow=true;this.root.add(m);this.parts[t]=m}
    this.lq=LQ;fit(this);fitFauna(this,G);
    const R=n=>this.B[n]?.userData;this.hum=!!R('thigh_l');this.chains=[];this.up=0;this.shift=0;
    if(this.hum){this.AL={};this.AF={};this.IR={};for(const b of this.list)this.IR[b.name]=b.userData.q.clone().invert();for(const s of['l','r'])for(const[a_,b_,k]of[['upperarm','lowerarm',.8],['lowerarm','hand',.8],['thigh','calf',.55],['calf','foot',.55]]){const d=v1.copy(R(b_+'_'+s).pos).sub(R(a_+'_'+s).pos).normalize();this.AL[a_+'_'+s]=new T.Quaternion().slerp(q1.setFromUnitVectors(d,Dn),k);this.AF[a_+'_'+s]=new T.Quaternion().slerp(q1,k==.8?.90:.86)}
      this.k=R('pelvis').pos.y/.82;for(const n in this.meta.chains||{}){const L=this.meta.chains[n].filter(x=>this.B[x]);if(L.length>1)this.chains.push(this.mkChain(n,L))}}
    this.hands0();this.W={};this.Ws={};this.Cw={};this.Cs={};this.fr=0;this.t={};this.wq={};this.fs=o.fs??1;this.sim=o.sim??1;this.vis=true}
  // กลุ่มไหว: ยูนิฟอร์มของวัสดุ + สปริงหนึ่งจุด
  swU(c){const ix=n=>{const b=this.B[n];return b?this.list.indexOf(b):-1},A=this.B[c.a],p=A?A.userData.pos:V(0,1.6,0);if(!A)return null;const s={c,u:{uSw:{value:V()},uSwA:{value:new T.Vector4(p.x+c.o[0],p.y+c.o[1],p.z+c.o[2],c.m)},uSwR:{value:new T.Vector4(...c.r)},uSwB:{value:new T.Vector4(ix(c.b[0]),c.b[1]?ix(c.b[1]):-9,0,0)},uSwF:{value:new T.Vector4()}},p:V(),v:V(),pa:V(),init:0};this.sws.push(s);return s}
  // ขับสปริง: จุดยึดตามกระดูก a ล้าหลังตามแรงเฉื่อย + เหวี่ยงตอนหมุนลำตัว ไม่สร้างวัตถุใหม่ต่อเฟรม
  swing(dt){const S=this.sws;if(!S||!S.length||!this.vis||!this.IR)return;dt=Math.min(dt,.05);if(dt<=0)return;const Z=this._sz??={a:V(),f:V(),pf:V(),g:V(),pg:V(),d:V(),q:new T.Quaternion(),t:0,ok:0},sb=this.B.spine_03||this.B.pelvis;
    // หมุนตัวจริง (ทิศหน้าตัวละคร) เต็มแรง + บิดลำตัวตอนฟัน/ก้าวแค่บางส่วน
    sb.getWorldQuaternion(Z.q).multiply(this.IR[sb.name]);Z.f.set(0,0,1).applyQuaternion(Z.q);Z.f.y=0;Z.f.normalize();this.root.getWorldQuaternion(Z.q);Z.g.set(0,0,1).applyQuaternion(Z.q);Z.g.y=0;Z.g.normalize();let yr=0;if(Z.ok){const r=YR(Z.pg,Z.g)/dt;yr=r+.3*(YR(Z.pf,Z.f)/dt-r)}yr=Math.max(-9,Math.min(9,yr));Z.pf.copy(Z.f);Z.pg.copy(Z.g);Z.ok=1;Z.t+=dt;
    Z.q.invert();const ws=this.root.matrixWorld.elements,sc=Math.hypot(ws[0],ws[1],ws[2])||1;
    for(const s of S){const c=s.c,a=this.B[c.a].getWorldPosition(Z.a);if(!s.init||s.p.distanceToSquared(a)>4){s.init=1;s.p.copy(a);s.pa.copy(a);s.v.set(0,0,0)}
      const w=6.283*c.f,k=w*w,dm=2*c.z*w,tx=a.x+yr*c.tb*Z.f.z,tz=a.z-yr*c.tb*Z.f.x,sp=s.pa.distanceTo(a)/dt;s.pa.copy(a);
      s.v.x+=(k*(tx-s.p.x)-dm*s.v.x)*dt;s.v.y+=(k*(a.y-s.p.y)-dm*s.v.y)*dt;s.v.z+=(k*(tz-s.p.z)-dm*s.v.z)*dt;s.p.addScaledVector(s.v,dt);
      // ไหวได้ไม่เกิน d แบบนุ่ม (ไม่ชนเพดานแข็ง)
      const D=Z.d.copy(s.p).sub(a),h=Math.hypot(D.x,D.z),hk=h>1e-5?c.d*Math.tanh(h/c.d)/h:1;D.x*=hk;D.z*=hk;D.y=c.d*.8*Math.tanh(D.y/(c.d*.8));
      D.applyQuaternion(Z.q).multiplyScalar(1/sc);s.u.uSw.value.copy(D);s.u.uSwF.value.set(c.fl*Math.min(1,sp/7),Z.t*11,0,0)}}
  mkChain(n,L){const B=L.map(x=>this.B[x]),D=B.map(b=>b.userData),last=D.at(-1),prev=D.at(-2),end=last.pos.clone().multiplyScalar(2).sub(prev.pos);const rest=[...D.map(d=>d.pos),end];let p=B[0].parent;while(p&&/cape|coat|tab|ov|und|sk|front|sash|loin|panel|side|ivy/.test(p.name))p=p.parent;return{n,B,rest,len:rest.slice(1).map((q,i)=>q.distanceTo(rest[i])),P:rest.map(()=>V()),O:rest.map(()=>V()),par:p||this.B.pelvis,init:0,back:/cape|b\d?$|bl|br|loinb/.test(n),fr:/f|tab|loin|front|sash/.test(n)}}
  // t: ตารางข้อต่อ hip body head arm fore leg shin (L = ขวาของตัว ถืออาวุธ) + handL handR
  // o.m: ท่าจากโมแคป (ดู motion.js) o.mw: น้ำหนัก {leg,tor,arm:[ขวา,ซ้าย]} o.look: [หันหน้า,ก้มเงย] o.gr: ความสูงพื้นใต้เท้า
  pose(t,o={}){const pe=o.pe,ad=pe?pe.ad:null,PS=pe&&o.m&&!o.air?pe.ps:null;const wq=this.wq,B=this.B,al=this.AL,AF=this.AF,m=o.m,mw=o.mw||MW1,E=(a,q)=>a?q.setFromEuler(e1.set(a[0],a[1],a[2])):q.identity();const Rh=E(t.hip,wq.h??=new T.Quaternion()),Rb=(wq.b??=new T.Quaternion()).copy(Rh).multiply(E(t.body,q1));const br_=Math.sin(G.uTime.value*1.75+(this.ph??=Math.random()*6.28));Rb.multiply(q2.setFromAxisAngle(XA,br_*.018));this.blink();
    // R มุมจากตารางเดิม, c ช่องโมแคป, w น้ำหนักโมแคป, a ตัวชดเชยท่าพัก
    const set=(n,R,c,w,a)=>{const b=B[n];if(!b)return;const W=this.wset(n);W.copy(R);if(m&&w>.002){const i=c*4,q=m.q;qm.set(q[i],q[i+1],q[i+2],q[i+3]);if(a)qm.multiply(a);W.slerp(qm,w)}if(ad&&ad[n])W.premultiply(ad[n]);W.multiply(b.userData.q);const p=b.parent;const pw=p&&p.isBone?this.world(p):QI;b.quaternion.copy(q3.copy(pw).invert().multiply(W))};
    const w1=m?mw.tor:0,wl=m?mw.leg:0;const sw=this.sway||(this.sway={x:0,z:0,vx:0,vz:0,y:0,vy:0});
    this.fr=(this.fr|0)+1;set('pelvis',Rh,CH.hip,m?Math.max(w1,wl*.6):0);
    // แรงกระแทกและความเฉื่อยของลำตัว บวกทับท่า
    const im=this.imp,lean=(k,R)=>{if(!im)return R;return R.premultiply(qi.setFromEuler(e1.set(im.x*k,im.y*k,im.z*k)))};
    const sp=(n,R,c,k)=>{const b=B[n];if(!b)return;const W=this.wset(n).copy(R);if(m&&w1>.002){const i=c*4,q=m.q;W.slerp(qm.set(q[i],q[i+1],q[i+2],q[i+3]),w1)}if(ad&&ad[n])W.premultiply(ad[n]);lean(k,W);W.multiply(b.userData.q);b.quaternion.copy(q3.copy(this.world(b.parent)).invert().multiply(W))};
    sp('spine_01',q2.copy(Rh).slerp(Rb,.35),CH.sp1,.35);sp('spine_02',q2.copy(Rh).slerp(Rb,.72),CH.sp2,.7);sp('spine_03',Rb,CH.sp3,1);this.dl('spine_03',Rb);this.Rb=Rb;
    const Rd=(wq.d??=new T.Quaternion()).copy(Rb).multiply(E(t.head,q1));
    {// คอและหัว: โมแคป + มองเป้าหมาย หัวนิ่งกว่าลำตัว
      const L=o.look,hw=w1*(L?.6:1);const hq=(wq.H??=new T.Quaternion()).copy(Rd);if(m&&hw>.002){const i=CH.hd*4,q=m.q;hq.slerp(qm.set(q[i],q[i+1],q[i+2],q[i+3]),hw)}if(L)hq.slerp(qm.setFromEuler(e1.set(L[1],L[0],0,'YXZ')),L[2]??.7);e1.order='XYZ';if(im)hq.premultiply(qi.setFromEuler(e1.set(im.x*.5,im.y*.4,im.z*.5)));{const tt=G.uTime.value+this.ph*3;hq.multiply(qi.setFromEuler(e1.set(Math.sin(tt*.37)*.022+Math.sin(tt*1.13)*.007,Math.sin(tt*.29+1)*.03+Math.sin(tt*.93)*.009,0)))}set('neck_01',q2.copy(Rb).slerp(hq,.5));set('head',hq)}
    // ปลายอาวุธไม่จมดิน: เงยใบมีดขึ้นเท่าที่ต้องใช้ (tu คิดจากเฟรมก่อน)
    const Kr=o.ik?.r,q0=Kr&&this.tu>.002&&this.meta.sword?Kr.q:null;if(q0){const g=this.meta.sword;ia.set(g[3],g[5],-g[4]).applyQuaternion(q0).applyQuaternion(Rb).normalize();ib.set(0,1,0);ic.crossVectors(ia,ib);const sn=ic.length();if(sn>.05){q1.setFromAxisAngle(ic.multiplyScalar(1/sn),this.tu*Math.min(1,sn*1.9));(this._kq??=new T.Quaternion()).copy(Rb).invert().multiply(q1).multiply(Rb).multiply(q0);Kr.q=this._kq}}
    for(const[S,s,cc,ca,cf,ch,ai]of ARMS){const wa=m?(mw.arm[ai]):0;const ra=(wq['a'+s]??=new T.Quaternion()).copy(Rb).multiply(E(t['arm'+S],q1));set('clavicle_'+s,q2.copy(Rb).slerp(ra,.13),cc,wa*.7);{const c=B['clavicle_'+s];if(c&&this.W.spine_03){c.position.copy(c.userData.lp).add(v1.set(0,(br_*.5+.5)*.011,0).applyQuaternion(q3.copy(this.W.spine_03).invert()))}}set('upperarm_'+s,q2.copy(ra).multiply(al['upperarm_'+s]),ca,wa,AF['upperarm_'+s]);
const rf=(wq['f'+s]??=new T.Quaternion()).copy(ra).multiply(E(t['fore'+S],q1));set('lowerarm_'+s,q2.copy(rf).multiply(al['lowerarm_'+s]),cf,wa,AF['lowerarm_'+s]);set('hand_'+s,q2.copy(rf).multiply(E(t['hand'+S],q1)).multiply(al['lowerarm_'+s]),ch,wa*.85,AF['lowerarm_'+s]);
      const K=o.ik?.[s];if(K&&K.k>.01){const h=this.ik(s,K,o.ik);const W=this.W;const mixw=(n,q)=>{W[n].slerp(q,K.k);const b=B[n],pw=this.world(b.parent);b.quaternion.copy(q3.copy(pw).invert().multiply(W[n]))};q1.copy(Rb).multiply(h[0]).multiply(B['upperarm_'+s].userData.q);mixw('upperarm_'+s,q1);q1.copy(Rb).multiply(h[1]).multiply(B['lowerarm_'+s].userData.q);mixw('lowerarm_'+s,q1);q1.copy(Rb).multiply(h[2]).multiply(B['hand_'+s].userData.q);mixw('hand_'+s,q1)}}
    if(q0)Kr.q=q0;
    for(const[S,s,ct,cs,co,cb]of LEGS){const rl=(wq['l'+s]??=new T.Quaternion()).copy(Rh).multiply(E(t['leg'+S],q1));set('thigh_'+s,q2.copy(rl).multiply(al['thigh_'+s]),ct,wl,AF['thigh_'+s]);const rs=(wq['s'+s]??=new T.Quaternion()).copy(rl).multiply(E(t['shin'+S],q1));set('calf_'+s,q2.copy(rs).multiply(al['calf_'+s]),cs,wl,AF['calf_'+s]);const fk=(wq['k'+s]??=new T.Quaternion()).copy(Rh).slerp(rs,o.air?.85:.42);if(t['foot'+S])fk.multiply(E(t['foot'+S],q1));set('foot_'+s,fk,co,wl);if(wl>.002)set('ball_'+s,fk,cb,wl);else if(B['ball_'+s])B['ball_'+s].quaternion.copy(B['ball_'+s].userData.lq)}
    // วางเท้าติดพื้น: เท้าที่ต่ำสุดแตะพื้น ยกเว้นจังหวะลอยตัวที่มากับโมแคป
    const pr=B.pelvis.userData.pos,D=this._D??={r:mkF(),l:mkF()};this.dl('pelvis',qh);let lo=1e9;for(const s of['l','r']){const F=D[s],T0=B['thigh_'+s].userData.pos,C0=B['calf_'+s].userData.pos,F0=B['foot_'+s].userData.pos,L0=B['ball_'+s].userData.pos;this.dl('thigh_'+s,F.qt);this.dl('calf_'+s,F.qc);if(PS&&PS.st>.01)this.toeIn(s,L0,F0,PS.st*wl);this.dl('foot_'+s,F.qf);F.h.copy(T0).sub(pr).applyQuaternion(qh).add(pr);F.k.copy(C0).sub(T0).applyQuaternion(F.qt).add(F.h);F.a.copy(F0).sub(C0).applyQuaternion(F.qc).add(F.k);
        v2.set(L0.x-F0.x,-F0.y,L0.z-F0.z).applyQuaternion(F.qf);F.bx=v2.x;F.bz=v2.z;F.lo=F.a.y+v2.y;v2.set(0,-F0.y,-.04).applyQuaternion(F.qf);F.lo=Math.min(F.lo,F.a.y+v2.y);if(PS){v2.copy(T0).sub(pr);v3.copy(v2).applyQuaternion(qh);v2.applyQuaternion(qi.copy(ad.pelvis).invert().multiply(qh));F.c.copy(v2).sub(v3);F.lo+=F.c.y}else F.c.set(0,0,0);lo=Math.min(lo,F.lo)}
    if(m){const a=this.gw??=[0,0],kk=1-Math.exp(-20*(o.dt||.016)),x=v=>Math.max(-1,Math.min(1,v));a[0]+=(x((D.r.lo-D.l.lo)/(.09*this.k))-a[0])*kk;a[1]+=(x((D.l.a.z-D.r.a.z)/(.5*this.k))-a[1])*kk}
    const fly=m?m.p[3]*wl*(o.fly??1)*this.k:0;let want=o.air?(o.y||0)*this.k:-lo+fly+(o.y||0)*this.k;const S=m&&!o.air?1+((m.S||1)-1)*wl*(1-(o.abs||0)):1,drop=(S>1?(S-1)*.06*this.k:0)+(PS?PS.dy*this.k*(1-(o.abs||0)):0);want-=drop;const lf=PS?this.lf||0:0;want+=lf;let lx=1e9;if(o.gr&&o.tilt&&!o.air)want+=.007*this.k;if(this.dip>.001){want-=this.dip*this.k;this.dip*=Math.exp(-7*(o.dt||.016))}if(m&&o.abs>0){const py=m.p[1]*this.k-pr.y;want+=(py-want)*o.abs}
    let gl=0,gr_=0;const G_=o.gr&&!o.air&&!(o.abs>.5);if(G_){gl=this.gnd(o,D.l);gr_=this.gnd(o,D.r);const dn=Math.min(gl,gr_);this.gd=(this.gd||0)+(Math.max(-.32,Math.min(.12,dn))-(this.gd||0))*Math.min(1,(o.dt||.016)*12);want+=this.gd;if(o.tilt){/* ขาที่เหยียดสุดแล้วยังไม่ถึงพื้น: ย่อสะโพกลงให้ทั้งสองเท้าเหยียบเต็ม */const x_=Math.min(.07*this.k,.75*Math.max((D.l.lo-lo)*(D.l.sn||0),(D.r.lo-lo)*(D.r.sn||0)));this.xd=(this.xd||0)+(x_-(this.xd||0))*Math.min(1,(o.dt||.016)*9);want-=this.xd}else this.xd=0}else this.gd=this.xd=0;
    this.shift+=o.loco?Math.max(-2.8*(o.dt||.016),Math.min(2.8*(o.dt||.016),(want-this.shift)*(1-Math.exp(-25*(o.dt||.016))))):(want-this.shift)*Math.min(1,m?Math.max(o.k??1,.75):o.k??1);
    if(G_)for(const[s,g]of[['l',gl],['r',gr_]]){const F=D[s];F.g=(F.g||0)+(Math.max(-.34,Math.min(.38,g))-(F.g||0))*Math.min(1,(o.dt||.016)*14);F.dy=F.g-this.gd}else D.l.dy=D.r.dy=0;
    // ยืดช่วงก้าวและตรึงเท้าที่เหยียบอยู่กับพื้นโลก (o.mv = [ขยับ x, z, หัน] ของตัวในเฟรมนี้ พิกัดตัว)
    if(m)for(const s of['l','r']){const F=D[s],hz=(F.a.z-F.h.z)*(S-1),up=F.lo-lo+fly;let ox=F.ox||0,oz=F.oz||0;const X=F.a.x+F.c.x,Z=F.a.z+F.c.z+hz,M=o.mv;if(M&&!o.air&&wl>.5&&!(o.abs>.3)){const rx=X-(F.nx??X)+M[0],rz=Z-(F.nz??Z)+M[1],st=Math.hypot(rx,rz)<.95*Math.hypot(M[0],M[1])+.25*(o.dt||.016);F.nx=X;F.nz=Z;const pl=st&&up<.06*this.k;F.sn=(F.sn||0)+((pl?1:0)-(F.sn||0))*(1-Math.exp(-(pl?12:26)*(o.dt||.016)));if(F.px!==undefined&&pl){const x=F.px-M[0],z=F.pz-M[1],c=Math.cos(M[2]),n=Math.sin(M[2]);ox=x*c-z*n-X;oz=x*n+z*c-Z;const l=Math.hypot(ox,oz),mx=.24*this.k;if(l>mx){ox*=mx/l;oz*=mx/l}}else{const e=Math.exp(-13*(o.dt||.016));ox*=e;oz*=e}F.px=X+ox;F.pz=Z+oz}else{F.px=undefined;F.sn=0;const e=Math.exp(-13*(o.dt||.016));ox*=e;oz*=e}F.ox=ox;F.oz=oz;{const f=PS&&PS.f[s],q=PS?this.k*(1-(o.abs||0))*wl:0;F.ix=ox+F.c.x+(f?f.x*q:0);F.iz=hz+oz+F.c.z+(f?f.z*q:0)}const dy=F.dy+drop-lf+(S>1?Math.min(.12,up*(S-1)*.35):0)-(o.tilt?(F.lo-lo)*F.sn-(this.xd||0):0);if(PS){const f=PS.f[s],q=this.k*(1-(o.abs||0))*wl;const Y=dy+F.c.y,Z_=hz+oz+F.c.z+(f.z-PS.sz)*q;let X_=ox+F.c.x+(f.x-PS.sx)*q;if(o.loco){const sd=s==='l'?1:-1,half=this.name==='nyx'?.076:.088,x=F.a.x+X_+PS.sx*q;X_+=sd*Math.min(.16,Math.max(0,half-sd*x))}const l_=(F.k.distanceTo(F.h)+F.a.distanceTo(F.k))*(.988-.026*PS.cb),hx=F.a.x+X_-F.h.x,hz_=F.a.z+Z_-F.h.z;lx=Math.min(lx,Math.sqrt(Math.max(.01,l_*l_-hx*hx-hz_*hz_))-(F.h.y-F.a.y-Y));this.legIK(s,F,Y+f.y*q,X_,Z_,PS.st*wl*(1-(o.abs||0)))}else if(Math.abs(dy)+Math.abs(ox)+Math.abs(hz+oz)>.004)this.legIK(s,F,dy,ox,hz+oz)}
    if(PS&&lx<1e8){const g=PS.st*wl*(1-(o.abs||0)),t=Math.max(0,Math.min(.2*this.k,lf+lx-PS.cr*this.k))*g;this.lf=lf+(t-lf)*(1-Math.exp(-(t<lf?14:7)*(o.dt||.016)))}else if(this.lf)this.lf*=.8;
    if(!m)for(const s of['l','r']){const F=D[s];F.ix=F.iz=0;if(Math.abs(F.dy)>.004)this.legIK(s,F,F.dy)}
    B.pelvis.position.copy(B.pelvis.userData.lp);const up=B.pelvis.parent;v1.set(0,this.shift,0);if(m&&o.xz){v1.x+=m.p[0]*this.k*o.xz;v1.z+=m.p[2]*this.k*o.xz}if(PS){const q=this.k*(1-(o.abs||0))*wl;v1.x+=PS.sx*q;v1.z+=PS.sz*q}if(up&&up.isBone)v1.applyQuaternion(q1.copy(up.userData.q).invert());B.pelvis.position.add(v1);
    if(G_&&o.tilt&&!(o.hold&&o.hold.k>.5))this.sole(o,lo);
    if(o.hold&&o.hold.k>.01)this.holds(o.hold);
    if(this.jaw&&B.jaw)B.jaw.quaternion.copy(B.jaw.userData.lq).multiply(q1.setFromEuler(e1.set(this.jaw,0,0)));this.fingers(o.grip??pe?.gr);this.gripF(o.dt||.016);
    if(!o.loco&&this.IR&&/^(kael|vex|nyx|mekha|krieng)$/.test(this.name))this.clearArms();}
  // พื้นใต้เท้า: ถ้าฝ่าเท้าหน้าอยู่บนขั้นหรือขอบทางที่สูงกว่าส้น ให้ยกทั้งเท้าขึ้นไปวางบนขั้น
  gnd(o,F){const X=F.a.x+(F.ix||0),Z=F.a.z+(F.iz||0),g0=o.gr(X,Z);if(!o.tilt)return g0;const g1=o.gr(X+F.bx,Z+F.bz),l=Math.hypot(F.bx,F.bz)||1,q=Math.max(0,Math.min(1,((g1-g0)/l-.38)/.24));return g0+(g1-g0)*q}
  // ฝ่าเท้าแนบพื้น: เอียงข้อเท้าตามความลาด (หน้า-หลัง ซ้าย-ขวา) แล้วงอปลายเท้าให้แตะพื้นพอดีตอนยกส้น ไม่ทะลุพื้น
  sole(o,lo){const B=this.B,k=this.k,D=this._D,dt=o.dt||.016,e=1-Math.exp(-15*dt),e2=1-Math.exp(-34*dt),X=this._so??={A:V(),P:V(),f:V(),n:V(),t:V(),u:V(),q:new T.Quaternion()},put=(n,Q)=>{const b=B[n],W=this.wset(n);W.copy(Q);b.quaternion.copy(q3.copy(this.world(b.parent)).invert().multiply(W))};
    for(const s of['l','r']){const F=D[s],fb=B['foot_'+s],bb=B['ball_'+s];if(!bb)continue;const F0=fb.userData.pos,L0=bb.userData.pos,rl=Math.hypot(L0.x-F0.x,L0.z-F0.z);F.nm??=V(0,1,0);F.tb??=0;
      const wf=X.q.copy(this.world(fb)),wb=(F.wb??=new T.Quaternion()).copy(this.world(bb));this.at('foot_'+s,X.A);this.at('ball_'+s,X.P);X.f.subVectors(X.P,X.A);X.f.y=0;const L=X.f.length();if(L<.01)continue;X.f.multiplyScalar(1/L);const fx=X.f.x,fz=X.f.z,w=.05*k,bk=.05*k;
      const up=Math.max(0,F.lo-lo),c=1-Math.min(1,up/(.13*k)),mx=X.A.x+fx*L*.5,mz=X.A.z+fz*L*.5,h0=o.gr(X.A.x-fx*bk,X.A.z-fz*bk),h1=o.gr(X.A.x+fx*L,X.A.z+fz*L),hl=o.gr(mx+fz*w,mz-fx*w),hr=o.gr(mx-fz*w,mz+fx*w);
      let sp=(h1-h0)/(L+bk),sl=(hl-hr)/(2*w);sp*=1-Math.max(0,Math.min(1,(Math.abs(sp)-.42)/.3));if(Math.abs(sl)>.75)sl=0;sp=Math.max(-.62,Math.min(.62,sp));sl=Math.max(-.42,Math.min(.42,sl));X.n.set(-fx*sp-fz*sl,1,-fz*sp+fx*sl).normalize();F.nm.lerp(X.n,e).normalize();
      if(F.nm.y<.9995){q1.setFromUnitVectors(X.t.set(0,1,0),F.nm);if(c<1)q1.slerp(QI,1-c);wf.premultiply(q1);wb.premultiply(q1);X.P.sub(X.A).applyQuaternion(q1).add(X.A)}
      // ปลายเท้า: จุดปลายจากท่าพัก หมุนตามกระดูกโคนนิ้ว
      const tl=rl*.60;q2.copy(wb).multiply(this.IR['ball_'+s]);X.t.set((L0.x-F0.x)/rl*tl,-L0.y,(L0.z-F0.z)/rl*tl).applyQuaternion(q2);const tx=X.t.x,ty=X.t.y,tz=X.t.z;X.u.set(0,-L0.y,0).applyQuaternion(q2).add(X.P);
      const ht=o.gr(X.P.x+tx,X.P.z+tz),gap=X.P.y+ty-ht,bg=X.u.y-o.gr(X.u.x,X.u.z);const t2=rl*.74;X.t.set((L0.x-F0.x)/rl*t2,.014*k-L0.y,(L0.z-F0.z)/rl*t2).applyQuaternion(q2);const g2=X.P.y+X.t.y-ht;let r=0;if(gap<.004||g2<.004)r=Math.asin(Math.min(.95,Math.max((.004-gap)/tl,(.004-g2)/t2)));else if(bg<.05*k&&gap>.012*k)r=-Math.min(.42,(gap-.008*k)/tl)*(1-Math.max(0,bg)/(.05*k))*c;
      F.tb+=(r-F.tb)*(r>F.tb?1:e2);if(Math.abs(F.tb)>.004){q1.setFromAxisAngle(X.t.set(-fz,0,fx),F.tb);wb.premultiply(q1)}
      if(F.nm.y<.9995)put('foot_'+s,wf);put('ball_'+s,wb)}}
  // ตำแหน่งกระดูกในพิกัดตัว (หลังวางท่าแล้ว)
  at(n,o){const b=this.B[n];let p=b;o.set(0,0,0);while(p&&p.isBone){const q=p.parent;v2.copy(p.position);if(q&&q.isBone)v2.applyQuaternion(this.world(q));o.add(v2);p=q}return o}
  // จับจุด: H={k,hl,hr,fl,fr (พิกัดตัว หน่วยเมตรของโมเดล), palm:ทิศฝ่ามือ, up:ทิศนิ้ว, el:ทิศศอก}
  // Resolve in the animated rib frame, after mocap, grips and contact IK.
  clearArms(){
    const X=this._clear??={o:V(),p:V(),w:V(),e:V(),f:V(),tip:V(),shift:V(),q:new T.Quaternion(),inv:new T.Quaternion(),h:{k:1,el:[.85,-.65,-.24]}};
    this.at('spine_03',X.o);this.dl('spine_03',X.q);X.inv.copy(X.q).invert();
    const width=this.name==='nyx'?.211:this.name==='krieng'?.246:.235;
    const local=(bone,v)=>this.at(bone,v).sub(X.o).applyQuaternion(X.inv);
    for(const s of ['r','l']){
      const sd=s==='l'?1:-1,w=local('hand_'+s,X.w),e=local('lowerarm_'+s,X.e);
      const f=this.B['middle_01_'+s]?local('middle_01_'+s,X.f):X.f.copy(w);
      const p=X.p.copy(w);
      const tip=this.B['middle_03_'+s]?local('middle_03_'+s,X.tip):X.tip.copy(f);
      for(const m of [w,f,tip]){
        if(m!==w)m.add(X.shift.subVectors(w,p));
        if(m.y<-.38||m.y>.39)continue;
        const x=m.x/width,z=(m.z-.035)/.219;
        if(x*x+z*z>=1)continue;
        // Keep crossed hands in front, and rear swings behind the back.
        if(sd*x>.54&&Math.abs(z)<.76)
          w.x+=sd*width*(Math.sqrt(1-z*z)-sd*x);
        else w.z+=.219*((z<-.44?-1:1)*Math.sqrt(1-x*x)-z);
      }
      if(sd*w.x<.215&&w.y>-.32&&w.y<.34&&w.z>-.13)w.z+=Math.max(0,.30+.16*Math.min(1,(.10-sd*w.x)/.30)-w.z)*(1-T.MathUtils.smoothstep(sd*w.x,.10,.215))*T.MathUtils.smoothstep(w.z,-.13,.015);
      const elbow=e.y>-.29&&e.y<.27&&(e.x/.224)**2+((e.z-.02)/.197)**2<1;
      if(w.distanceToSquared(p)<1e-8&&!elbow)continue;
      X.h.el[0]=1;X.h.el[1]=-.54;X.h.el[2]=.42;
      X.h.hr=X.h.hl=null;X.h['h'+s]=w.applyQuaternion(X.q).add(X.o);
      this.holds(X.h);
      this.Cs['middle_01_'+s]=this.Cs['middle_02_'+s]=-1;
    }
  }
  holds(H){const B=this.B,W=this.W,X=this._hx??={S:V(),E:V(),T:V(),d:V(),c:V(),a:V(),b:V(),n:V(),t1:V(),q:new T.Quaternion(),q2:new T.Quaternion(),qU:new T.Quaternion(),qL:new T.Quaternion(),hq:new T.Quaternion()};const put=(n,q)=>{const b=B[n];W[n].copy(q);b.quaternion.copy(q3.copy(this.world(b.parent)).invert().multiply(q))};
    for(const s of['l','r']){const t=H['h'+s];if(!t)continue;const sd=s=='l'?1:-1,U='upperarm_'+s,L='lowerarm_'+s,N='hand_'+s;this.at(U,X.S);const u0=X.q.copy(W[U]),a=X.a.copy(B[L].position).applyQuaternion(u0),l1=a.length(),b0=X.b.copy(B[N].position).applyQuaternion(W[L]),l2=b0.length();
      const nat=X.n.copy(X.S).add(a).add(b0);X.T.copy(nat).lerp(t,H.k);X.d.copy(X.T).sub(X.S);let D=X.d.length();const mx=(l1+l2)*.985;if(D>mx)D=mx;if(D<Math.abs(l1-l2)+.05)D=Math.abs(l1-l2)+.05;X.d.normalize();const x=(l1*l1-l2*l2+D*D)/(2*D),h=Math.sqrt(Math.max(0,l1*l1-x*x));const e=H.el||[.75,-.75,-.25];X.c.set(e[0]*sd,e[1],e[2]).addScaledVector(X.d,-X.c.dot(X.d)).normalize();
      X.E.copy(X.S).addScaledVector(X.d,x).addScaledVector(X.c,h);X.T.copy(X.S).addScaledVector(X.d,D);const qU=X.qU.setFromUnitVectors(a.normalize(),X.t1.copy(X.E).sub(X.S).normalize()).multiply(W[U]);const qL=X.qL.setFromUnitVectors(b0.normalize(),X.t1.copy(X.T).sub(X.E).normalize()).multiply(W[L]);const hq=X.hq.copy(W[N]);
      put(U,qU);put(L,qL);if(H.palm){const R=n=>B[n+'_'+s]?.userData.pos,m=R('middle_01'),i=R('index_01'),p=R('pinky_01'),w=R('hand');if(m&&i&&p){ia.copy(m).sub(w).normalize();ib.copy(i).sub(p).normalize();bas(ia,ib,m1);ic.fromArray(H.up||[0,1,.15]).normalize();id.set(-sd,0,0);const pq=ie.fromArray(H.palm);id.crossVectors(ic,pq).multiplyScalar(1);if(id.x*-sd<0)id.multiplyScalar(-1);bas(ic,id,m3);X.q2.setFromRotationMatrix(m3.multiply(m1.transpose())).multiply(B[N].userData.q);hq.slerp(X.q2,H.k)}}put(N,hq)}
    const D=this._D;for(const s of['l','r']){const t=H['f'+s];if(!t)continue;const F=D[s];v3.copy(t);v3.y-=this.shift;v3.sub(F.a).multiplyScalar(H.k);this.legIK(s,F,v3.y,v3.x,v3.z);if(H.foot!=null){const b=B['foot_'+s],w=W['foot_'+s];q1.setFromEuler(e1.set(H.foot,(s=='l'?1:-1)*.22,0)).multiply(b.userData.q);w.slerp(q1,H.k);b.quaternion.copy(q3.copy(this.world(b.parent)).invert().multiply(w))}}}
  // กะพริบตา ~0.17 วิ ทุก 2-7 วิ บางครั้งกะพริบสองที (ตัดหนังตาในเชดเดอร์ตา ไม่มีกระดูกเพิ่ม)
  blink(){if(!this.parts.eye)return;const tn=G.uTime.value,d=Math.min(.1,Math.max(0,tn-(this.blT??tn)));this.blT=tn;this.bn=(this.bn??1+Math.random()*3)-d;let b=0;if(this.bn<0){const x=-this.bn/.17;if(x>=1){this.bn=Math.random()<.18?.25:2.2+Math.random()*4.6}else b=Math.sin(x*Math.PI)**.7}this.u.uBl.value=b}
  dl(n,o){return o.copy(this.W[n]).multiply(this.IR[n])}
  // ยกหรือลดข้อเท้าตามพื้น โดยงอเข่าเพิ่มหรือลด (สองข้อ)
  toeIn(s,L,A,w){const W=this.W['foot_'+s],sd=s=='l'?1:-1;this.dl('foot_'+s,q1);v2.set(L.x-A.x,0,L.z-A.z).applyQuaternion(q1);const h=Math.hypot(v2.x,v2.z);if(h<.04)return;const y=Math.atan2(v2.x*sd,v2.z),t=Math.max(.05,Math.min(.40,y)),d=(t-y)*w*sd;if(Math.abs(d)<.004||Math.abs(y)>1.9)return;W.premultiply(q1.setFromAxisAngle(YA,d));const b=this.B['foot_'+s];b.quaternion.copy(q3.copy(this.world(b.parent)).invert().multiply(W))}
  // st: 1 ยืนนิ่ง (เข่าตรงปลายเท้า) · ไม่ส่งมา = คงแนวเข่าตามท่าเดิม
  legIK(s,F,dy,dx=0,dz=0,st=-1){const l1=F.k.distanceTo(F.h),l2=F.a.distanceTo(F.k);ia.copy(F.a);ia.x+=dx;ia.y+=dy;ia.z+=dz;ib.copy(ia).sub(F.h);let d=ib.length();const mx=(l1+l2)*.995;if(d>mx){const hh=Math.hypot(ib.x,ib.z),r=Math.sqrt(Math.max(0,mx*mx-ib.y*ib.y));if(r>.05&&hh>r){ib.x*=r/hh;ib.z*=r/hh}else ib.multiplyScalar(mx/d);d=ib.length()}if(d<Math.abs(l1-l2)+.05)return;ia.copy(F.h).add(ib);ib.normalize();ic.copy(F.k).sub(F.h);ic.addScaledVector(ib,-ic.dot(ib));if(ic.lengthSq()<1e-5)ic.set(0,0,1).addScaledVector(ib,-ib.z);ic.normalize();
    if(st>=0){ie.set(F.bx,0,F.bz);const fl=ie.length(),w=Math.min(1,Math.max(0,(fl/(.11*this.k)-.45)*3));ie.addScaledVector(ib,-ie.dot(ib));if(w>0&&ie.lengthSq()>1e-5){ie.normalize();v1.crossVectors(ie,ic);const a=Math.atan2(v1.dot(ib),ie.dot(ic)),mx=.45-.37*st,t=Math.max(-mx,Math.min(mx,a));v1.copy(ie).applyQuaternion(q1.setFromAxisAngle(ib,t));ic.lerp(v1,w);if(ic.lengthSq()<1e-4)ic.copy(v1);ic.normalize()}}
    const x=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-x*x));id.copy(F.h).addScaledVector(ib,x).addScaledVector(ic,h);
    const fix=(n,a0,a1,b0,b1)=>{q1.setFromUnitVectors(v1.copy(a1).sub(a0).normalize(),v2.copy(b1).sub(b0).normalize());this.W[n].premultiply(q1)};fix('thigh_'+s,F.h,F.k,F.h,id);fix('calf_'+s,F.k,F.a,id,ia);
    if(st>=0)for(const[n,a,b]of[['thigh_'+s,F.h,id],['calf_'+s,id,ia]]){v1.copy(b).sub(a).normalize();this.dl(n,q1);v2.set(0,0,1).applyQuaternion(q1);v2.addScaledVector(v1,-v2.dot(v1));v3.copy(ic).addScaledVector(v1,-ic.dot(v1));if(v2.lengthSq()<.02||v3.lengthSq()<.02)continue;ie.crossVectors(v2,v3);const t=Math.atan2(ie.dot(v1),v2.dot(v3));this.W[n].premultiply(q1.setFromAxisAngle(v1,Math.max(-1.2,Math.min(1.2,t))))}for(const n of['thigh_'+s,'calf_'+s,'foot_'+s]){const b=this.B[n];b.quaternion.copy(q3.copy(this.world(b.parent)).invert().multiply(this.W[n]))}}
  // เตรียมมือกำอาวุธ: เลื่อนด้ามเข้ากลางฝ่ามือ แล้วคำนวณมุมงอทุกข้อนิ้วให้พันรอบด้ามพอดี (คิดครั้งเดียวตอนสร้างตัว)
  hands0(){this.HG=null;const S=this.meta.sword;if(!S||!this.hum||this.name=='colossus')return;const R=n=>this.B[n]?.userData.pos,c=HGR[this.name]||{},H=this.HG={};
    for(const s of['l','r']){const w=R('hand_'+s),m=R('middle_01_'+s),i=R('index_01_'+s),p=R('pinky_01_'+s);if(!w||!m||!i||!p){this.HG=null;return}const up=V().subVectors(m,w),hs=up.length();up.normalize();const sd=V().subVectors(i,p);sd.addScaledVector(up,-sd.dot(up)).normalize();const pm=V().crossVectors(up,sd).multiplyScalar(s=='l'?1:-1),gun=c.g&&(s=='r'||c.g2),r=(gun?c.gr:s=='l'?c.rl||c.r:c.r)||.0175,C=V().copy(m).addScaledVector(up,gun?c.cu:-.085*hs).addScaledVector(pm,.125*hs+r);
      const h=H[s]={up,sd,pm,C,w,hs,r,q:{}},ax=V().copy(sd).multiplyScalar(s=='l'?-1:1);
      for(const[f,k]of[['index',0],['middle',1],['ring',2],['pinky',3]]){const P=['01','02','03'].map(j=>R(f+'_'+j+'_'+s));if(P.some(x=>!x))continue;P.push(V().copy(P[2]).multiplyScalar(1.9).addScaledVector(P[1],-.9));const o=P[0],off=V().subVectors(o,C).dot(sd),sl=gun?(c.sl||0):0,cu=V().subVectors(C,o).dot(up)+off*sl,cn=V().subVectors(C,o).dot(pm);let x=0,y=0,T0=0;const th=.0085*hs/.115;
        for(let j=0;j<3;j++){const e=V().subVectors(P[j+1],P[j]),L=Math.hypot(e.dot(up),e.dot(pm)),a0=Math.atan2(e.dot(pm),e.dot(up)),dx=cu-x,dy=cn-y,D=Math.hypot(dx,dy),ro=r+th;let a=Math.atan2(dy,dx);if(a<-1)a+=6.2832;a-=D>ro?Math.asin(ro/D):1.45;a=Math.max(a0+T0-.05,Math.min(a0+T0+[1.5,1.8,1.25][j],a));if(gun&&!k)a=a0+[.20,.62,.95][j];const t=a-a0;x+=Math.cos(a)*L;y+=Math.sin(a)*L;const b=this.B[f+'_0'+(j+1)+'_'+s];h.q[f+j]=[b,b.userData.lq.clone().multiply(new T.Quaternion().setFromAxisAngle(V().copy(ax).applyQuaternion(b.userData.q.clone().invert()),t-T0)),b.userData.lq.clone()];T0=t}}
      // นิ้วโป้งพันทับปลายนิ้วจากอีกฝั่ง
      const Tn=[1,2,3].map(j=>this.B['thumb_0'+j+'_'+s]);if(Tn.every(Boolean)){const P=Tn.map(b=>b.userData.pos.clone()),Q=Tn.map(()=>new T.Quaternion());P.push(V().copy(P[2]).multiplyScalar(1.95).addScaledVector(P[1],-.95));const g=V().copy(C).addScaledVector(sd,gun?.030:.024).addScaledVector(up,(gun?.35:.30)*(r+.016)).addScaledVector(pm,(gun?.6:.95)*(r+.016));if(gun)g.copy(C).addScaledVector(up,.020).addScaledVector(sd,.046).addScaledVector(pm,r*.9);
        const a=V(),b=V(),q=new T.Quaternion();for(let n=0;n<14;n++)for(let j=2;j>=0;j--){a.subVectors(P[3],P[j]).normalize();b.subVectors(g,P[j]).normalize();q.setFromUnitVectors(a,b).slerp(QI,j?.55:.72);const t=Q[j].clone().premultiply(q);if(2*Math.acos(Math.min(1,Math.abs(t.w)))>[.75,.7,1.0][j])continue;for(let k=j;k<3;k++)Q[k].premultiply(q);for(let k=j+1;k<4;k++)P[k].sub(P[j]).applyQuaternion(q).add(P[j])}
        for(let j=0;j<3;j++){const b=Tn[j],pq=j?Q[j-1].clone().multiply(Tn[j-1].userData.q):b.parent.userData.q.clone();h.q['thumb'+j]=[b,pq.invert().multiply(Q[j]).multiply(b.userData.q),b.userData.lq.clone()]}}
      h.k=0}
    if(this.name==='nyx'&&this.meta.muzzle){
      const {up,sd,pm}=H.l,O=up.clone().multiplyScalar(.058).addScaledVector(sd,.016).addScaledVector(pm,.004);
      const mirror=a=>mirrorPistol(V(a[0],a[2],-a[1]),O);
      this.leftTip=mirror(this.meta.muzzle).applyMatrix4(m2.copy(this.B.hand_l.userData.m).invert());
      this.leftGrip=mirror(S).sub(H.l.w);
    }
    const h=H.r,p=V(S[0],S[2],-S[1]),d=V(S[3],S[5],-S[4]).normalize(),D=V();if(c.g)D.copy(h.up).multiplyScalar(c.D[0]).addScaledVector(h.sd,c.D[1]).addScaledVector(h.pm,-c.D[2]);else D.copy(h.C).sub(p).addScaledVector(d,-V().copy(h.C).sub(p).dot(d));p.add(D);this.G0=[p.x,-p.z,p.y,...S.slice(3)];const b=this.B.sword;if(b){b.userData.bindLP??=b.userData.lp.clone();b.userData.lp=b.userData.bindLP.clone().add(D.applyQuaternion(b.parent.userData.q.clone().invert()));b.position.copy(b.userData.lp)}}
  // น้ำหนักการกำ: ขวากำเมื่อถืออาวุธ (คลายตอนสะพายหลัง) ซ้ายกำเมื่อจับด้ามร่วม
  gripF(dt){const H=this.HG;if(!H)return;for(const s of['l','r']){const h=H[s],I=this.I,w=s=='r'||this.name=='nyx'?(this.stow||this.noW?0:1):I&&I.l.grip!=null&&!this.stow?Math.min(1,I.l.k*1.15)*(I.l.gb??1):0;h.k+=(w-h.k)*(1-Math.exp(-13*dt));if(Math.abs(w-h.k)<.004)h.k=w;if(h.k<.004&&s=='l')continue;for(const n in h.q){const e=h.q[n];if(s=='r'||this.name==='nyx')e[0].quaternion.copy(e[2]);e[0].quaternion.slerp(e[1],h.k)}}}
  // นิ้วมืองอพักตามธรรมชาติ มือที่จับอาวุธคงท่าเดิม
  fingers(g){if(this.fg===undefined){this.fg=[];const has=!!this.meta.sword;for(const s of['l','r'])for(const[f,k]of[['index',.55],['middle',.75],['ring',.9],['pinky',1]])for(const j of['01','02','03']){const b=this.B[f+'_'+j+'_'+s];if(b)this.fg.push([b,s,k*(j=='02'?.62:j=='01'?.42:.36),has&&s=='r',b.userData.lq.clone(),this.B['hand_'+s]])}for(const e of this.fg){const s=e[1],i=this.B['index_01_'+s]?.userData.pos,p=this.B['pinky_01_'+s]?.userData.pos,b=e[0];if(!i||!p){e[5]=null;continue}// แกนงอนิ้ว = แนวโคนนิ้วก้อยไปนิ้วชี้
          const ax=V().copy(i).sub(p).normalize().multiplyScalar(s=='l'?-1:1);e[6]=ax.applyQuaternion(b.userData.q.clone().invert())}this.fv=-1}
    const v=(g??(HGR[this.name] ? .64 : 1))+Math.sin(G.uTime.value*.7+(this.ph||0))*.06;if(Math.abs(v-this.fv)<.012&&!(this.HG&&this.HG.l.k>.003))return;this.fv=v;for(const e of this.fg)if(!e[3]&&e[6])e[0].quaternion.copy(e[4]).multiply(q1.setFromAxisAngle(e[6],e[2]*v*this.fs))}
  // แขนสองข้อ: ปลายมืออยู่ที่ K.p (พิกัดอกท่าพัก หน่วยเมตรของโมเดล) มือขวาหันอาวุธตาม K.q
  ik(s,K,all){const B=this.B,S=B['upperarm_'+s].userData.pos,L=B['lowerarm_'+s].userData.pos,H=B['hand_'+s].userData.pos,l1=S.distanceTo(L),l2=L.distanceTo(H),r=(this._ik??={l:[new T.Quaternion(),new T.Quaternion(),new T.Quaternion()],r:[new T.Quaternion(),new T.Quaternion(),new T.Quaternion()]})[s];
    const G0=this.G0||this.meta.sword,t=ia.copy(K.p);let lq=null;
    if(s==='l'&&K.pistol&&this.leftGrip){
      lq=K.pistol;t.sub(ib.copy(this.leftGrip).applyQuaternion(lq))
    }else if(s=='r'&&G0&&K.q){ib.set(G0[0],G0[2],-G0[1]).sub(H).applyQuaternion(K.q);t.sub(ib)}else if(s=='l'&&K.grip!=null&&all.r&&G0){ib.set(G0[3],G0[5],-G0[4]).applyQuaternion(all.r.q);t.copy(all.r.p).addScaledVector(ib,K.grip);const h=this.HG&&this.HG.l;if(h){/* ฝ่ามือหันเข้าหาด้าม นิ้วโป้งชี้ไปทางปลายอาวุธ ข้อมือตรงกับแขน */const A=ib.normalize(),f=(this._lf??=V());if(!this._lo)f.copy(t).sub(S);else f.copy(this._lo);f.addScaledVector(A,-f.dot(A));if(f.lengthSq()<1e-4)f.set(0,.3,1);f.normalize();if(this.palm('l',[f.x,f.y,f.z],[A.x,A.y,A.z],q2)){lq=(this._lq??=new T.Quaternion()).copy(q2);ic.copy(h.C).sub(h.w).applyQuaternion(lq);t.copy(all.r.p).addScaledVector(ie.set(G0[3],G0[5],-G0[4]).applyQuaternion(all.r.q),K.grip).sub(ic)}}else{ic.copy(t).sub(S).normalize();t.addScaledVector(ic,-.085)}if(K.gb<.985)t.lerpVectors(K.p,t,K.gb*K.gb*(3-2*K.gb));else K.p.copy(t);K.v.set(0,0,0)}
    const d=ib.copy(t).sub(S);let D=d.length();const mx=(l1+l2)*.985;if(D>mx){D=mx}if(D<Math.abs(l1-l2)+.04)D=Math.abs(l1-l2)+.04;d.normalize();const x=(l1*l1-l2*l2+D*D)/(2*D),h=Math.sqrt(Math.max(0,l1*l1-x*x));const sd=s=='l'?1:-1;ic.set(sd*.55,-1,-.35);if(K.pole)ic.set(K.pole[0]*sd,K.pole[1],K.pole[2]);ic.addScaledVector(d,-ic.dot(d)).normalize();
    const E=id.copy(S).addScaledVector(d,x).addScaledVector(ic,h),T1=ie.copy(S).addScaledVector(d,D);r[0].setFromUnitVectors(ic.copy(L).sub(S).normalize(),ib.copy(E).sub(S).normalize());r[1].setFromUnitVectors(ic.copy(H).sub(L).normalize().applyQuaternion(r[0]),ib.copy(T1).sub(E).normalize()).multiply(r[0]);if(s=='r'&&K.q&&G0)r[2].copy(K.q);else if(lq)r[2].copy(r[1]).slerp(lq,K.pistol?1:Math.min(1,K.gb??1));else r[2].copy(r[1]);if(s=='l'&&lq){(this._lo??=V()).copy(T1).sub(E).normalize().lerp(ic.copy(T1).sub(S).normalize(),.35)}if(K.hq&&K.hk>.01)r[2].slerp(K.hq,K.hk);
    // Limit palm bend independently of forearm roll. Keep both contact points on long handles.
    if(this.HG&&HGR[this.name]&&all.l?.grip==null&&!(K.hq&&K.hk>.01)&&(K.gait||!K.pistol&&!this.leftGrip)){
      const a=ic.copy(T1).sub(E).normalize(),b=ib.copy(this.HG[s].up).applyQuaternion(r[2]);
      const angle=a.angleTo(b),limit=K.gait?(s==='l'&&!K.pistol?.48:.64):s==='l'?.49:.72;
      if(angle>limit)r[2].premultiply(q2.setFromAxisAngle(ia.crossVectors(b,a).normalize(),angle-limit));
    }
    return r}
  // ทิศฝ่ามือ (พิกัดอก): up แนวนิ้ว, side จากนิ้วก้อยไปนิ้วชี้
  palm(s,up,side,o){const R=n=>this.B[n+'_'+s]?.userData.pos,m=R('middle_01'),i=R('index_01'),p=R('pinky_01'),w=R('hand');if(!m||!i||!p)return 0;ia.copy(m).sub(w).normalize();ib.copy(i).sub(p).normalize();bas(ia,ib,m1);ic.fromArray(up).normalize();bas(ic,id.fromArray(side),m3);o.setFromRotationMatrix(m3.multiply(m1.transpose()));return 1}
  // หมุนอาวุธให้ชี้ w หันคม e (พิกัดอก)
  aim(w,e,o){const s=this.meta.sword;if(!s)return o.identity();ia.set(s[3],s[5],-s[4]).normalize();ib.set(s[6],s[8],-s[7]);bas(ia,ib,m1);ic.fromArray(w).normalize();id.fromArray(e||[0,1,0]);if(Math.abs(ic.dot(id))>.97*id.length())id.set(0,.3,1);bas(ic,id,m3);return o.setFromRotationMatrix(m3.multiply(m1.transpose()))}
  // เดินค่าท่าเข้าหาเป้าหมาย แล้ววางท่า: tb ตารางข้อต่อ, r/w/e มือขวาและทิศอาวุธ, l มือซ้าย [x,y,z] หรือระยะจับบนด้าม
  drive(dt,tb,g={},o={}){
    const twin=this.leftGrip&&g.r&&!g.stow&&!g.n;
    if(twin)g={...g,l:Array.isArray(g.l)?g.l:[.345,1.01,.16],lh:null};
    const c=this.c??={},cv=this.cv??={},rate=g.rate||14,zz=1.5,lr=o.legs||14;for(const n in tb)c[n]??=[0,0,0];for(const n in c){const q=c[n],v=cv[n]??=[0,0,0],k=/leg|shin|foot/.test(n)?lr:rate,a=tb[n];for(let i=0;i<3;i++){const x=q[i],gt=a?a[i]||0:0,w=k*zz,h=dt*w*w,d=1/(1+2*dt*w+dt*h);q[i]=((1+2*dt*w)*x+dt*v[i]+dt*h*gt)*d;v[i]=(v[i]+h*(gt-x))*d}}
    const I=this.I??={r:{k:0,p:V(-.3,1.1,.2),q:new T.Quaternion(),v:V(),w:V()},l:{k:0,p:V(.3,1.1,.2),grip:null,v:V(),gv:0}};const f=1-Math.exp(-rate*dt),kk=(a,b)=>a+(b-a)*(1-Math.exp(-10*dt)),kl=(a,b)=>{if(rate>=9)return I.l.kt=kk(a,b);I.l.kt=(I.l.kt??a)+(b-(I.l.kt??a))*(1-Math.exp(-7*dt));return a+(I.l.kt-a)*(1-Math.exp(-9*dt))};
    const nz=(v,sd)=>{ia.fromArray(v);if(g.n){const S=this.B['upperarm_'+sd].userData.pos,L=this.AR??=S.distanceTo(this.B['lowerarm_'+sd].userData.pos)+this.B['lowerarm_'+sd].userData.pos.distanceTo(this.B['hand_'+sd].userData.pos);ia.multiplyScalar(L).add(S)}return ia};
    // มือเคลื่อนเป็นเส้นโค้งรอบหัวไหล่ มีออกตัวและส่งแรงต่อ
    const hand=(K,sd,gp)=>{if(K.k<.02){K.p.copy(gp);K.v.set(0,0,0);return}const S=this.B['upperarm_'+sd].userData.pos,w=rate*zz,h=dt*w*w,d=1/(1+2*dt*w+dt*h);const l0=ib.copy(K.p).sub(S).length(),l1=ic.copy(gp).sub(S).length();ib.copy(K.p);K.p.multiplyScalar(1+2*dt*w).addScaledVector(K.v,dt).addScaledVector(gp,dt*h).multiplyScalar(d);K.v.addScaledVector(gp,h).addScaledVector(ib,-h).multiplyScalar(d);ib.copy(K.p).sub(S);const l=ib.length()||1,wt=l0+(l1-l0)*Math.min(1,dt*w*.6);if(l<wt)K.p.copy(S).addScaledVector(ib,(l+(wt-l)*.75)/l)};
    if(g.r){hand(I.r,'r',nz(g.r,'r'));this.aim(g.w||[0,0,1],g.e,q2);if(I.r.k<.02){I.r.q.copy(q2);I.r.w.set(0,0,0)}else{// หมุนอาวุธด้วยสปริงหน่วงน้อยนิด ปลายจึงเลยเป้าเล็กน้อยแล้วกลับ
        q1.copy(q2).multiply(q3.copy(I.r.q).invert());if(q1.w<0)q1.set(-q1.x,-q1.y,-q1.z,-q1.w);const sn=Math.hypot(q1.x,q1.y,q1.z),an=2*Math.atan2(sn,q1.w),w=rate*zz,z=.82,h=dt*w*w,d=1/(1+2*dt*z*w+dt*h);ib.set(q1.x,q1.y,q1.z).multiplyScalar(sn>1e-6?an/sn:0);I.r.w.addScaledVector(ib,h).multiplyScalar(d);const L=I.r.w.length();if(L>1e-5){q3.setFromAxisAngle(ic.copy(I.r.w).multiplyScalar(1/L),L*dt);I.r.q.premultiply(q3).normalize()}}I.r.k=kk(I.r.k,1)}else I.r.k=kk(I.r.k,0);I.r.pole=g.pr;
    if(typeof g.l=='number'){if(I.l.grip==null)I.l.gb=I.l.k<.05?1:0;{const q=I.l.gb??1;I.l.gb=q+(1-q)*(1-Math.exp(-(rate<9?4.5:12)*dt))}I.l.grip=I.l.grip==null?g.l:I.l.grip+(g.l-I.l.grip)*f;I.l.k=kl(I.l.k,1)}else if(g.l){I.l.grip=null;hand(I.l,'l',nz(g.l,'l'));I.l.k=kl(I.l.k,1)}else I.l.k=kl(I.l.k,0);if(g.l!=null||I.l.k<.03)I.l.pole=g.pl;{const K=I.l,H=g.l&&g.lh;if(H&&this.palm('l',H.up,H.side,q2)){if(!K.hq){K.hq=q2.clone();K.hk=0}else if(K.hk<.02)K.hq.copy(q2);else K.hq.slerp(q2,1-Math.exp(-rate*1.1*dt));K.hk=kk(K.hk,1)}else if(K.hk)K.hk=kk(K.hk,0)}
    if(twin){
      const [x,y,z]=g.lw||[.12,-.75,.63];
      this.aim([-x,y,z],null,q2);
      q2.set(q2.x,-q2.y,-q2.z,q2.w);
      (I.l.pistol??=q2.clone()).slerp(q2,1-Math.exp(-rate*1.65*dt));
    }else I.l.pistol=null;
    // มือที่ถืออาวุธแกว่งตามแขนจริงในโมแคป
    I.r.gait=I.l.gait=!!o.loco;let ik=I;const m=o.m;if(m&&g.r&&(o.sway??.5)>0){const q=m.q,a=CH.ar*4,b=CH.fr*4,e=CH.sp3*4;q1.set(q[e],q[e+1],q[e+2],q[e+3]).invert();ia.copy(Dn).applyQuaternion(q2.set(q[a],q[a+1],q[a+2],q[a+3])).multiplyScalar(.27);ib.copy(Dn).applyQuaternion(q2.set(q[b],q[b+1],q[b+2],q[b+3])).multiplyScalar(.25);ia.add(ib).applyQuaternion(q1);const M=this.hm??=ia.clone();M.lerp(ia,1-Math.exp(-1.4*dt));ia.sub(M).multiplyScalar((o.sway??.5)*this.k);if(ia.length()>.22)ia.setLength(.22);const K=this.Is??={r:{p:V(),q:new T.Quaternion()},l:null};K.r.k=I.r.k;K.r.pole=I.r.pole;K.r.p.copy(I.r.p).add(ia);K.r.q.copy(I.r.q).premultiply(q1.setFromEuler(e1.set(-ia.z*.8,0,ia.x*.6)));K.l=I.l;ik=K}
    // สปริงแรงกระแทกบนลำตัว
    const p=this.imp;if(p){const w=15,z=.42,n=Math.max(1,Math.ceil(dt/.008)),h=dt/n;for(let i=0;i<n;i++)for(const a of['x','y','z']){p['v'+a]+=(-w*w*p[a]-2*z*w*p['v'+a]+(p['f'+a]||0)*w*w)*h;p[a]+=p['v'+a]*h;p[a]=Math.max(-.7,Math.min(.7,p[a]))}}
    // Move both contacts together when the shared grip crosses the breastplate.
    if(ik.r.k>.02&&ik.l.grip!=null&&ik.l.k>.02&&this.meta.sword){
      const a=this.G0||this.meta.sword,u=(this._shaft??=V()).set(a[3],a[5],-a[4]).applyQuaternion(ik.r.q);
      const p=ik.r.p;let dz=0;
      for(let i=0;i<=4;i++){
        const t=ik.l.grip*i/4,x=(p.x+t*u.x)/.242,y=p.y+t*u.y,z=p.z+t*u.z;
        if(Math.abs(x)<1&&y>.86&&y<1.59&&z>-.06)dz=Math.max(dz,.036+.228*Math.sqrt(1-x*x)-z);
      }
      p.z+=dz;
    }
    this.pose(c,{...o,dt,ik,k:o.k??f*1.3});this.stow=g.stow}
  // แรงกระแทกจากทิศ (พิกัดตัว x,z) แรง k
  hit(x,z,k){const p=this.imp??={x:0,y:0,z:0,vx:0,vy:0,vz:0,fx:0,fy:0,fz:0};p.vx+=z*k*7;p.vz+=-x*k*7;p.vy+=(x*.55+(Math.random()-.5)*.45)*k*7;this.dip=Math.min(.1,(this.dip||0)+.055*k)}
  // เอนตัวตามแรงเร่งและการเลี้ยว
  lean(x,z){const p=this.imp??={x:0,y:0,z:0,vx:0,vy:0,vz:0,fx:0,fy:0,fz:0};p.fx=x;p.fz=z}
  // อาวุธสะพายหลัง
  back(){const s=this.meta.sword,b=this.B.sword;if(!s||!b)return;const u=b.userData;if(!this.stow){if(this.st){b.position.copy(u.lp);b.quaternion.copy(u.lq);this.st=0;b.updateMatrixWorld(true)}return}this.st=1;const L=this.stow;this.aim(L[1],[0,0,-1],q1);m1.makeRotationFromQuaternion(q1);ib.set(s[0],s[2],-s[1]);ia.fromArray(L[0]).sub(ib.applyQuaternion(q1));m1.setPosition(ia);const S=this.B.spine_03;m3.copy(b.parent.matrixWorld).invert().multiply(S.matrixWorld).multiply(m2.copy(S.userData.m).invert()).multiply(m1).multiply(u.m);m3.decompose(b.position,b.quaternion,ia);b.updateMatrixWorld(true)}
  // ค่าหมุนโลกของกระดูก: ใช้ซ้ำทุกเฟรม ไม่สร้างวัตถุใหม่ (มือถือไม่ต้องเก็บขยะ)
  wset(n){this.Ws[n]=this.fr;return this.W[n]??=new T.Quaternion()}
  world(b){const n=b.name;if(this.Ws[n]===this.fr)return this.W[n];if(this.Cs[n]===this.fr)return this.Cw[n];const q=this.Cw[n]??=new T.Quaternion(),p=b.parent;if(p&&p.isBone)q.copy(this.world(p));else q.identity();q.multiply(b.quaternion);this.Cs[n]=this.fr;return q}
  beast(dt,rot,rate=12,y=0){const c=this.c??={},f=1-Math.exp(-rate*dt);this.fr=(this.fr|0)+1;for(const b of this.list){const n=b.name,q=c[n]??=[0,0,0],t=rot[n];for(let i=0;i<3;i++)q[i]+=((t?t[i]:0)-q[i])*f;const p=b.parent.isBone?b.parent:null,D=b.userData.D??=new T.Quaternion();D.setFromEuler(e1.set(q[0],q[1],q[2]));if(p)D.premultiply(p.userData.D);q2.copy(D).multiply(b.userData.q);if(p){q3.copy(p.userData.D).multiply(p.userData.q).invert();b.quaternion.copy(q3).multiply(q2)}else b.quaternion.copy(q2)}this.root.position.y+=(y-this.root.position.y)*f}
  // ผ้า/โซ่
  cloth(dt,vel){this.g.updateMatrixWorld(true);this.back();this.swing(dt);if(this.B.lantern){const b=this.B.lantern;b.parent.getWorldQuaternion(q1);this.g.getWorldQuaternion(q2);e1.set(Math.sin(G.uTime.value*2.1)*.12,0,Math.sin(G.uTime.value*1.7)*.1);b.quaternion.copy(q1.invert().multiply(q2).multiply(q3.setFromEuler(e1)).multiply(b.userData.q))}if(!this.chains.length||!this.sim)return;const k=this.sc,CP=this._cp??={v:[V(),V(),V(),V(),V(),V(),V(),V()],caps:[[0,0,0],[0,0,0],[0,0,0],[0,0,0]],pq:new T.Quaternion(),pa:new T.Quaternion()},caps=CP.caps,cv=CP.v;for(let j=0;j<2;j++){const s=j?'r':'l',a=this.B['thigh_'+s].getWorldPosition(cv[j*3]),b=this.B['calf_'+s].getWorldPosition(cv[j*3+1]),c=this.B['foot_'+s].getWorldPosition(cv[j*3+2]);const A=caps[j*2],C=caps[j*2+1];A[0]=a;A[1]=b;A[2]=.105*k;C[0]=b;C[1]=c;C[2]=.085*k}const sp=this.B.spine_01.getWorldPosition(cv[6]),ch=this.B.neck_01.getWorldPosition(cv[7]);
    const n=Math.min(3,Math.max(1,Math.round(dt/.012))),h=Math.min(dt,.05)/n,wd=G.uWind.value,tm=G.uTime.value;
    for(const c of this.chains){const M=c.par.matrixWorld;m1.copy(M).multiply(m2.copy(c.par.userData.m).invert());c.T??=c.rest.map(()=>V());for(let i=0;i<c.rest.length;i++)c.T[i].copy(c.rest[i]).applyMatrix4(m1);if(!c.init||c.P[0].distanceTo(c.T[0])>3*k){c.init=1;c.T.forEach((r,i)=>{c.P[i].copy(r);c.O[i].copy(r)});(c.R0??=V()).copy(c.T[0])}
      // ฐานผ้าขยับทีละช่วงย่อยเท่ากัน (เดิมกระชากครั้งเดียว ผ้าเลยถูกเหวี่ยงไปข้างหน้าจนท่วมหัว) และให้ผ้าตามตัวไปส่วนใหญ่ ที่เหลือเป็นแรงลมปะทะ
      v4.copy(c.T[0]).sub(c.R0);const mvL=v4.length();if(c.back)Fw_.set(0,0,1).applyQuaternion(this.root.getWorldQuaternion(q1));v4.multiplyScalar(1/n);
      const lim=this.sim>1?0:1;const dr=c.back?.90:.86;for(let q=0;q<n;q++){c.R0.add(v4);c.P[0].copy(c.R0);for(let i=1;i<c.P.length;i++){const p=c.P[i],o=c.O[i];p.addScaledVector(v4,dr);o.addScaledVector(v4,dr);v1.copy(p).sub(o).multiplyScalar(.945);const L=.10*k;if(v1.length()>L)v1.setLength(L);o.copy(p);p.add(v1);p.y-=10.5*k*h*h*lim;const w=(.6+wd)*(.5+.5*Math.sin(tm*2.3+i*.7+c.rest[0].x*9));p.x+=w*.9*h*h*k;p.z+=w*.6*h*h*k;v3.copy(c.T[i]).sub(c.T[0]).add(c.R0);p.lerp(v3,(c.back?.05:.09)*(1-i/c.P.length*.6));
          v2.copy(p).sub(c.P[i-1]);{const u=c.len[i-1]*k*(c.back?.12:.30);if(v2.y>u)v2.y=u;if(c.back){const f=v2.dot(Fw_);if(f>u*.6)v2.addScaledVector(Fw_,u*.6-f)}}p.copy(c.P[i-1]).addScaledVector(v2,c.len[i-1]*k/(v2.length()||1));
          for(const[a,b,r]of caps){v2.copy(b).sub(a);v3.copy(p).sub(a);const t=Math.min(1,Math.max(0,v3.dot(v2)/v2.lengthSq()));v3.sub(v2.multiplyScalar(t));const d=v3.length();if(d<r&&d>1e-4)p.addScaledVector(v3,(r-d)/d)}
          if(c.back){v2.copy(ch).sub(sp);v3.copy(p).sub(sp);const t=Math.min(1,Math.max(-.6,v3.dot(v2)/v2.lengthSq()));v3.sub(v2.multiplyScalar(t));const d=v3.length(),r=.15*k;if(d<r&&d>1e-4)p.addScaledVector(v3,(r-d)/d)}}}
      // หมุนกระดูกตามเส้น
      this.g.getWorldQuaternion(q3);const pq=c.B[0].parent.getWorldQuaternion(CP.pq);const pa=CP.pa.setFromRotationMatrix(m1.extractRotation(m1));
      for(let i=0;i<c.B.length;i++){v1.copy(c.T[i+1]).sub(c.T[i]).normalize();v2.copy(c.P[i+1]).sub(c.P[i]).normalize();q2.setFromUnitVectors(v1,v2).multiply(pa).multiply(c.B[i].userData.q);c.B[i].quaternion.copy(q1.copy(pq).invert().multiply(q2));pq.copy(q2)}}}
  bonePos(n,o=V()){const b=this.B[n];return b?b.getWorldPosition(o):o.copy(this.g.position)}
  // วัดปลายอาวุธเทียบพื้น gy(x,z,y) แล้วปรับมุมเงยสำหรับเฟรมถัดไป
  tipFix(dt,gy,on,fast){let u=this.tu||0;const L=(this.meta.blade?.[1]||0)*this.sc;if(!on||!L){this.tu=u*Math.exp(-10*dt);return}const p=this.weapon(this.meta.blade[1]*1.02,this._tp??=V()),d=(gy(p.x,p.z,p.y+.7)+.025-p.y)/L;u=d>0?u+Math.min(.5,d):u+Math.max(-u,d)*(1-Math.exp(-(fast?26:9)*dt));this.tu=Math.min(1.1,Math.max(0,u))}
  // จุดบนอาวุธ: ระยะตามด้าม (หน่วยโมเดล)
  weapon(a,o=V()){const s=this.meta.sword;if(!s)return this.bonePos('hand_r',o);const b=this.B.sword||this.B.hand_r;o.set(s[0]+s[3]*a,s[2]+s[5]*a,-(s[1]+s[4]*a));o.applyMatrix4(m2.copy(b.userData.m).invert());return o.applyMatrix4(b.matrixWorld)}
  muzzle(o=V(),side='r'){
    if(side==='l'&&this.leftTip)return o.copy(this.leftTip).applyMatrix4(this.B.hand_l.matrixWorld);
    const s=this.meta.muzzle;if(!s)return this.weapon(this.meta.blade?.[1]||.8,o);const b=this.B.sword||this.B.hand_r;return o.set(s[0],s[2],-s[1]).applyMatrix4(m2.copy(b.userData.m).invert()).applyMatrix4(b.matrixWorld)}
  // เงา: ปิดเมื่อร่างสลายไปแล้ว (เงาไม่สลายตาม จึงเหลือเงาลอยบนพื้น)
  // ระยะจากกล้อง (เมตร) หารด้วยขนาดตัว
  lod(d){d/=this.sc;if(this.fauna)this.fauna.visible=d<(this.lq?24:13)&&this.u.uDis.value<.02;const H=this.parts.hair,hl=H&&(H.userData.g1??=H.geometry).userData.hl;if(hl){const p=this.hv??3;let n=0;for(let i=0;i<3;i++)if(d>HLD[i]*(p>i?.92:1))n=i+1;if(n!=p||!this.hv){this.hv=n;H.geometry=hl[n]}}const h=this.lv||0,l=d>42*(h>1?.9:1)?2:d>15*(h>0?.9:1)?1:0;if(l==h)return;this.lv=l;for(const t in this.parts){const m=this.parts[t],e=(m.userData.g0??=m.geometry).userData.lod;if(e)m.geometry=e[l]}}
  shadow(on){if(this.shw===on)return;this.shw=on;for(const t in this.parts)this.parts[t].castShadow=on&&t!='hair'}
  flash(r,g,b){this.fl=1;this.fc=[r,g,b]}
  tick(dt){const L=globalThis.__nfxL;if(L){const k=Math.min(3,L.k)*.3;XC.value.set(L.c.r*k,L.c.g*k,L.c.b*k);XP.value.set(L.p.x,L.p.y,L.p.z,L.r)}if(this.fl>0){this.fl=Math.max(0,this.fl-dt*7);const k=this.fl**2;this.u.uFl.value.set(this.fc[0]*k,this.fc[1]*k,this.fc[2]*k)}}
  dispose(){if(!this.off){this.off=1;use(this.name,-1)}const d=this.g.userData;d.off=1;this.g.removeFromParent();const go=()=>{this.atelier?.();if(this.fauna){this.fauna.userData.release?.()}for(const k in this.M)this.M[k].dispose();this.sk.dispose()};d.prep?setTimeout(go,15000):go()}
}
const MW1={leg:1,tor:1,arm:[1,1]},ARMS=[['L','r',CH.cr,CH.ar,CH.fr,CH.hr,0],['R','l',CH.cl,CH.al,CH.fl,CH.hl,1]],LEGS=[['L','r',CH.tr,CH.sr,CH.or,CH.br],['R','l',CH.tl,CH.sl,CH.ol,CH.bl]],mkF=()=>({qt:new T.Quaternion(),qc:new T.Quaternion(),qf:new T.Quaternion(),h:V(),k:V(),a:V(),c:V(),lo:0,g:0}),qm=new T.Quaternion(),qi=new T.Quaternion(),qh=new T.Quaternion();
const m2=new T.Matrix4(),m3=new T.Matrix4(),ia=V(),ib=V(),ic=V(),id=V(),ie=V(),bx=V(),by=V(),bz=V();
function bas(d,e,m){bx.copy(d);bz.copy(e).addScaledVector(d,-e.dot(d)).normalize();by.crossVectors(bz,bx);return m.makeBasis(bx,by,bz)}
// ---------- เส้นฟัน ----------
export class Trail{constructor(scene,col,n=16){this.n=n;const g=new T.BufferGeometry(),ix=[];this.p=new Float32Array(n*6);g.setAttribute('position',new T.BufferAttribute(this.p,3));const u=new Float32Array(n*4);for(let i=0;i<n;i++){u.set([i/(n-1),0,i/(n-1),1],i*4);if(i<n-1){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}}g.setAttribute('uv',new T.BufferAttribute(u,2));g.setIndex(ix);
    this.m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{c:{value:new T.Color(col)},k:{value:0},uNoise:G.uNoise,t:G.uTime},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 c;uniform float k,t;uniform sampler2D uNoise;varying vec2 u;void main(){float f=1.-u.x,st=texture2D(uNoise,vec2(u.x*.10+t*.05,u.y*1.9+t*.9)).g,s2=texture2D(uNoise,vec2(u.x*.16,u.y*4.7+t*1.7)).r;float a=f*f*pow(u.y,1.7)*(.10+1.15*smoothstep(.34,.80,st*.75+s2*.35))*.62;float e=smoothstep(.90,.99,u.y)*pow(f,1.4)*(.45+.6*st);a+=e*.75;a*=smoothstep(1.,.6,u.x)*smoothstep(0.,.05,u.x+.03);gl_FragColor=vec4(mix(c*.85,vec3(1.,.97,.92),clamp(e*.75+f*f*u.y*.22,0.,1.))*a*k,1.);}'}));this.m.frustumCulled=false;this.m.renderOrder=5;this.m.visible=false;scene.add(this.m);this.on=0;this.h=[]}
  // เก็บจุดตามเวลา แล้วลากเส้นโค้งผ่าน รอยฟันจึงโค้งเรียบทุกเฟรมเรต
  tick(dt,a,b,on){const u=this.m.material.uniforms.k,L=.135;u.value+=((on?1:0)-u.value)*Math.min(1,dt*(on?30:9));this.m.visible=u.value>.02;const H=this.h;if(!this.m.visible){H.length=0;return}for(const q of H)q[6]+=dt;if(!H.length||dt>0)H.unshift([a.x,a.y,a.z,b.x,b.y,b.z,0]);while(H.length>2&&H.at(-1)[6]>L)H.pop();if(H.length>40)H.pop();const n=this.n,m=H.length-1,U=this.m.geometry.attributes.uv;for(let i=0;i<n;i++){const f=m*i/(n-1),k=Math.min(m-1,f|0),t=f-k,p0=H[Math.max(0,k-1)],p1=H[Math.max(0,k)],p2=H[Math.min(m,k+1)],p3=H[Math.min(m,k+2)];const c=q=>.5*((2*p1[q])+(-p0[q]+p2[q])*t+(2*p0[q]-5*p1[q]+4*p2[q]-p3[q])*t*t+(-p0[q]+3*p1[q]-3*p2[q]+p3[q])*t*t*t);const A=[c(0),c(1),c(2)],B=[c(3),c(4),c(5)];
      // รักษาความยาวใบมีดไม่ให้หดตอนเหวี่ยงแรง
      const lr=Math.hypot(H[0][3]-H[0][0],H[0][4]-H[0][1],H[0][5]-H[0][2]),l=Math.hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2])||1;for(let q=0;q<3;q++)B[q]=A[q]+(B[q]-A[q])*Math.min(2.5,lr/l);this.p.set([...A,...B],i*6);const x=Math.min(1,(p1[6]+(p2[6]-p1[6])*t)/L);U.setX(i*2,x);U.setX(i*2+1,x)}U.needsUpdate=true;this.m.geometry.attributes.position.needsUpdate=true}}
// ---------- โซ่ ----------
export class Links{constructor(scene,n=54,col=0xff7a20){const g=new T.TorusGeometry(.085,.026,6,12);g.scale(1,1.55,1);this.m=new T.InstancedMesh(g,new T.MeshStandardMaterial({color:0x2a2320,metalness:.7,roughness:.5,emissive:col,emissiveIntensity:.55}),n);this.m.frustumCulled=false;this.m.visible=false;scene.add(this.m);this.n=n;this.o=new T.Object3D()}
  set(a,b,sag=0){this.m.visible=true;const L=a.distanceTo(b),n=Math.min(this.n,Math.max(2,Math.round(L/.2)));for(let i=0;i<n;i++){const k=(i+.5)/n;this.o.position.lerpVectors(a,b,k);this.o.position.y-=Math.sin(k*3.14)*sag;this.o.lookAt(b);this.o.rotateX(Math.PI/2);if(i%2)this.o.rotateY(Math.PI/2);this.o.updateMatrix();this.m.setMatrixAt(i,this.o.matrix)}this.m.count=n;this.m.instanceMatrix.needsUpdate=true}
  hide(){this.m.visible=false}}
