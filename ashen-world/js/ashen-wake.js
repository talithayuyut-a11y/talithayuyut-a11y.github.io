// Ashen World r160 integration: lightweight analytic visual wake on the
// existing world water shader. No extra draw calls, no WebGPU dependency,
// and no change to collision, buoyancy physics, sea level or save data.
import * as T from './three.module.min.js';
export const WAKE_SLOTS=12;
const LIFE=4.8;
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
        const dx=Math.sin(yaw),dz=Math.cos(yaw),stern=boat?6.7:.52,x=q.x-dx*stern,z=q.z-dz*stern;
        const interval=boat?clamp(4.0/Math.max(speed,1),.16,.38):.24;
        if(speed>(boat?.7:.42)&&t-this.last>=interval&&terrainH(x,z)<-.08){
          const i=this.cursor++%WAKE_SLOTS, strength=boat?clamp(speed/12,.15,1):clamp(speed/5,.12,.60);
          this.a[i].set(x,z,t,strength);
          this.b[i].set(dx,dz,boat?clamp(speed*interval*1.04+1.3,2.4,5.7):1.35,boat?1:.46);this.last=t;
        }
      }
    }else if(this.has){this.has=false;this.kind='';}
    let active=0;for(const a of this.a){if(a.w>0&&t-a.z>=LIFE)a.w=0;if(a.w>0)active=1;}
    this.G.uWakeActive.value=active;
  }
}
// Twelve bounded wake patches along the actual travelled path. Their froth
// expands laterally, fades with age and is modulated by native ocean textures.
// Branch is skipped for inactive wakes, far water or non-submerged terrain.
export const WAKE_GLSL=`
uniform vec4 uWakeA[12],uWakeB[12];
uniform vec2 uWakeAnchor;
uniform float uWakeActive;
vec3 ashWake(vec2 u,float D,float dep,float t){
 if(uWakeActive<.5||D>115.||dep<.055||distance(u,uWakeAnchor)>120.)return vec3(0.);
 float foam=0.;vec2 slope=vec2(0.);
 for(int i=0;i<12;i++){
  vec4 a=uWakeA[i],b=uWakeB[i];float age=t-a.z;
  if(a.w<.002||age<0.||age>4.8)continue;
  vec2 d=u-a.xy,perp=vec2(b.y,-b.x);
  float f=dot(d,b.xy),s=dot(d,perp);
  float along=1.-smoothstep(b.z*.50,b.z,abs(f));
  float life=1.-smoothstep(.42,4.8,age);
  float energy=a.w*along*life*life;
  if(energy<.001)continue;
  // A boat's transverse wave forks at the Kelvin angle ~19.5 degrees.
  // Older sample locations keep the two arms behind a turning vessel.
  float kelvin=(.32+age*(.58+1.35*a.w)+max(0.,-f)*.3536)*b.w;
  float w=(.27+.10*age+.25*a.w)*b.w+.14;
  if(abs(s)>kelvin+w*3.+1.2)continue;
  float core=1.-smoothstep(w*.40,w*1.65+.27*age,abs(s));
  // Positive crest rings follow a curved V, with successive wavelets.
  float edge=abs(s)-kelvin;
  float envelope=exp(-edge*edge/(.19+.12*age));
  float osc=sin(edge*8.-age*4.6+f*.77);
  float crest=smoothstep(.05,.92,osc)*envelope*energy;
  float wash=core*energy*(.85-.38*smoothstep(.6,3.5,age));
  foam=max(foam,wash+crest*.64);
  slope+=perp*sign(s)*(osc*envelope*.13+core*sin(s*6.2-age*3.6)*.045)*energy;
  slope+=b.xy*sin(f*2.4-age*5.5)*core*energy*.026;
 }
 float mask=smoothstep(.055,.40,dep)*(1.-smoothstep(75.,115.,D));
 return vec3(clamp(foam*mask,0.,1.),clamp(slope*mask,vec2(-.19),vec2(.19)));
}`;
