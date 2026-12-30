// Anatomical ground locomotion carry. The existing mocap still drives
// torso and legs; both wrists get continuous, rig-scaled IK targets.
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=(x,a,b)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const mix=(a,b,t)=>a+(b-a)*t;
const mix3=(a,b,t)=>a&&a.length===3?a.map((v,i)=>mix(v,b[i],t)):b;
const names=new Set(['kael','vex','nyx','mekha','krieng']);
export function carryPose(h,g,speed){
  if(!names.has(h.name)||!h.B||!g.r)return g;
  const movement=smooth(speed,.12,.9),run=smooth(speed,2.1,5.1),leg=clamp(h.gw?.[1]||0,-1,1);
  const bodySide=s=>{
    const a=h.B['upperarm_'+s].userData.pos,b=h.B['lowerarm_'+s].userData.pos,c=h.B['hand_'+s].userData.pos;
    return {a,L:a.distanceTo(b)+b.distanceTo(c),sd:s==='l'?1:-1};
  };
  const target=(s,kind)=>{
    const{a,L,sd}=bodySide(s),swing=(s==='l'?-1:1)*leg;
    const free=kind==='free',pistol=kind==='pistol';
    const gap=free?.100:pistol?.125:.145;
    const drop=free?mix(.865,.54,run):pistol?mix(.78,.57,run):mix(.79,.59,run);
    const z=free?(.045+run*.11+swing*(.12+.075*run)*movement):pistol?(.13+run*.04+swing*.048*movement):(.12+run*.07+swing*.038*movement);
    return [a.x+sd*gap,a.y-L*drop,a.z+z];
  };
  const n=h.name,base={...g,rate:mix(7.5,10.5,run),pr:[.52,-1,-.27],pl:[.60,-1,-.20]};
  if(n==='mekha'){
    // Crossbow: solve both hands together along the original shaft.
    const r=[-.21,1.115+.035*run,.32+.025*leg*movement];
    base.r=mix3(g.r,r,movement);base.w=mix3(g.w,[.48,-.28+.08*run,.81],movement);base.l=.28;
    base.pr=[.56,-1,-.22];base.pl=[.72,-1,-.18];return base;
  }
  const gun=n==='nyx',r=target('r',gun?'pistol':'weapon');
  if(n==='kael'){r[1]+=.16+.25*run;r[2]+=.10;}
  if(n==='krieng'){r[1]+=.11+.14*run;r[2]+=.03;}
  base.r=mix3(g.r,r,movement);
  const w=n==='kael'?[-.23,.25+.12*run,.91]:
    n==='vex'?[-.25,.18+.2*run,-.93]:
    n==='krieng'?[-.08,1-.32*run,.10+.58*run]:
    [-.08,-.80+.38*run,.60+.16*run];
  base.w=mix3(g.w,w,movement);
  if(gun){
    base.l=mix3(Array.isArray(g.l)?g.l:null,target('l','pistol'),movement);
    base.lw=mix3(g.lw,[.08,-.80+.38*run,.60+.16*run],movement);
  }else{
    // Free arm swings from the contralateral foot, not a floating wrist.
    base.l=target('l','free');base.lh=undefined;
  }
  return base;
}
