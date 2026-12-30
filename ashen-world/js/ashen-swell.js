// Shared, deterministic metre-scale gravity/capillary swell. The same phase,
// attenuation and amplitude are used by the native r160 vertex shader and the
// CPU hull sampling. No changes to sea level, land collisions or save format.
const cl=(x,a,b)=>Math.min(b,Math.max(a,x));
const smooth=(a,b,x)=>{const q=cl((x-a)/(b-a),0,1);return q*q*(3-2*q)};
const WAVES=[
  [.92,.39,.32,1.76,1.0],
  [-.47,.883,.56,2.34,.58],
  [.19,-.982,.91,2.99,.31]
];
export function swellHeight(x,z,t,wind,rain,dep){
  const amp=(.072+.062*cl(wind,0,1.4)+.045*cl(rain,0,1))*smooth(.18,3.8,dep);
  let h=0;for(let i=0;i<WAVES.length;i++){const [dx,dz,k,w,a]=WAVES[i];h+=Math.sin((x*dx+z*dz)*k-t*w)*a;}return amp*h;
}
export const SWELL_GLSL=`
vec3 ashSwell(vec2 p,float t,float wind,float rain,float dep){
 float amp=(.072+.062*clamp(wind,0.,1.4)+.045*clamp(rain,0.,1.))*smoothstep(.18,3.8,dep);
 vec2 d1=vec2(.92,.39),d2=vec2(-.47,.883),d3=vec2(.19,-.982);
 float p1=dot(p,d1)*.32-t*1.76,p2=dot(p,d2)*.56-t*2.34,p3=dot(p,d3)*.91-t*2.99;
 float h=sin(p1)+sin(p2)*.58+sin(p3)*.31;
 vec2 grad=d1*.32*cos(p1)+d2*.56*.58*cos(p2)+d3*.91*.31*cos(p3);
 return vec3(h,grad)*amp;
}`;
const D=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
export function hullSurface(x,z,yaw,t,wind,rain,terrain,out={}){
  const fx=Math.sin(yaw),fz=Math.cos(yaw),rx=fz,rz=-fx;
  const sample=(dx,dz)=>{const X=x+dx,Z=z+dz;return swellHeight(X,Z,t,wind,rain,Math.max(0,-terrain(X,Z)))};
  const front=sample(fx*3.4,fz*3.4),back=sample(-fx*3.4,-fz*3.4),right=sample(rx*.72,rz*.72),left=sample(-rx*.72,-rz*.72);
  out.h=cl((front+back+right+left)*.25,-.29,.29);out.pitch=cl(-Math.atan2(front-back,6.8),-.08,.08);out.roll=cl(Math.atan2(right-left,1.44),-.12,.12);return out;
}
// Render-only orientation. Actual travel speed, steering, collision checks,
// player attachment and save position remain under the original game logic.
export function applyBoatSurface(v,t,wind,rain,terrain,dt,active){
  const pos=v.g.position,yaw=v.a,speed=active?cl(v.v||0,0,25):0,step=cl(dt,0,.08),o=v.wSurf??={};
  hullSurface(pos.x,pos.z,yaw,t,wind,rain,terrain,o);
  const prev=v.wYaw??yaw,turn=step>.0001?cl(Math.atan2(Math.sin(yaw-prev),Math.cos(yaw-prev))/step,-1.4,1.4):0;v.wYaw=yaw;
  const yTarget=o.h+speed*.009,pitchTarget=cl(o.pitch-speed*.004,-.17,.085),rollTarget=cl(o.roll-turn*cl(speed*.005,0,.09),-.15,.15);
  pos.y=D(pos.y,yTarget,5,step);
  const p=D(v.g.rotation.x,pitchTarget,5,step),r=D(v.g.rotation.z,rollTarget,4.5,step);
  v.g.rotation.set(p,yaw,r,'YXZ');
}
