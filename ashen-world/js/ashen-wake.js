// Ashen World r160 integration: lightweight analytic visual wake on the
// existing world water shader. No extra draw calls, no WebGPU dependency,
// and no change to collision, buoyancy physics, sea level or save data.
import * as T from './three.module.min.js';
export const WAKE_SLOTS=8;
const LIFE=3.4;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export class AshenWake {
  constructor(G){this.G=G;this.a=Array.from({length:WAKE_SLOTS},()=>new T.Vector4(0,0,-999,0));this.b=Array.from({length:WAKE_SLOTS},()=>new T.Vector4(0,1,1,1));this.anchor=new T.Vector2();this.cursor=0;this.last=-999;this.px=0;this.pz=0;this.kind='';this.has=false;G.uWakeA={value:this.a};G.uWakeB={value:this.b};G.uWakeAnchor={value:this.anchor};G.uWakeActive={value:0};}
  clear(){for(const a of this.a)a.w=0;this.cursor=0;this.last=-999;this.has=false;this.G.uWakeActive.value=0;}
  update(P,t,terrainH){
    if(!P||!Number.isFinite(t)||!P.pos)return this.clear();
    // Only real moving swimmers and boats emit wakes. Flying Naga, land
    // vehicles, and teleporting players must not leave phantom water trails.
    const boat=P.mode==='boat'&&P.ride?.g?.position;
    const swim=P.mode==='swim';
    if(boat||swim){
      const q=boat?P.ride.g.position:P.pos, speed=boat?Math.max(0,P.ride.v||0):Math.hypot(P.vel?.x||0,P.vel?.z||0);
      const yaw=boat?P.ride.a:P.yaw;
      const kind=boat?'boat':'swim';
      if(Number.isFinite(q.x)&&Number.isFinite(q.z)&&Number.isFinite(yaw)&&Number.isFinite(speed)){
        if(this.has&&(kind!==this.kind||Math.hypot(q.x-this.px,q.z-this.pz)>Math.max(12,speed*.6+4)))this.clear();
        this.kind=kind;this.has=true;this.px=q.x;this.pz=q.z;this.anchor.set(q.x,q.z);
        const dx=Math.sin(yaw),dz=Math.cos(yaw),stern=boat?4.45:.52,x=q.x-dx*stern,z=q.z-dz*stern;
        const interval=boat?clamp(3.6/Math.max(speed,1),.14,.32):.24;
        if(speed>(boat?.7:.42)&&t-this.last>=interval&&terrainH(x,z)<-.08){
          const i=this.cursor++%WAKE_SLOTS, strength=boat?clamp(speed/12,.15,1):clamp(speed/5,.12,.60);
          this.a[i].set(x,z,t,strength);
          this.b[i].set(dx,dz,boat?clamp(speed*interval*.95+1.3,2.1,5.3):1.35,boat?1:.46);this.last=t;
        }
      }
    }else if(this.has){this.has=false;this.kind='';}
    let active=0;for(const a of this.a){if(a.w>0&&t-a.z>=LIFE)a.w=0;if(a.w>0)active=1;}
    this.G.uWakeActive.value=active;
  }
}
// Eight bounded wake patches along the actual travelled path. Their froth
// expands laterally, fades with age and is modulated by native ocean textures.
// Branch is skipped for inactive wakes, far water or non-submerged terrain.
export const WAKE_GLSL=`
uniform vec4 uWakeA[8],uWakeB[8];
uniform vec2 uWakeAnchor;
uniform float uWakeActive;
vec3 ashWake(vec2 u,float D,float dep,float t){
  if(uWakeActive<.5||D>105.||dep<.05||distance(u,uWakeAnchor)>95.)return vec3(0.);
  float foam=0.;vec2 slope=vec2(0.);
  for(int i=0;i<8;i++){
    vec4 a=uWakeA[i],b=uWakeB[i];float age=t-a.z;
    if(a.w<.002||age<0.||age>3.4)continue;
    vec2 d=u-a.xy,perp=vec2(b.y,-b.x);float f=dot(d,b.xy),s=dot(d,perp);
    float spread=(.33+age*.74)*b.w;
    float along=1.-smoothstep(b.z*.55,b.z,abs(f));
    float fade=(1.-smoothstep(.38,3.4,age))*a.w*along;
    if(fade<.001||abs(s)>spread*3.4+1.4)continue;
    float center=1.-smoothstep(spread*.60+.12,spread*1.7+.20,abs(s));
    float edge=abs(abs(s)-(spread+.36*b.w+max(-f,0.)*.18));
    float crest=exp(-edge*edge/(.14+.19*age))*fade;
    foam=max(foam,fade*center*.95+crest*.57);
    slope+=perp*(sin((abs(s)-age*.85)*8.)*crest*.105*sign(s)+center*sin(s*5.-age*3.)*fade*.035);
  }
  float f=smoothstep(.05,.40,dep)*(1.-smoothstep(70.,105.,D));
  return vec3(clamp(foam*f,0.,1.),clamp(slope*f,vec2(-.16),vec2(.16)));
}`;
