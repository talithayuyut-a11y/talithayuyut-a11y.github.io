// NOMAD ASHEN WORLD | R3610 — bind-space finishing pass for the three agile heroes.
// Applies once after portrait()/cut() and before native LOD. Existing mesh topology,
// materials, UV and rig indices remain intact. Units: metres, +Z is forward.
import * as T from './three.module.min.js';
const PI=Math.PI, smooth=(x,a,b)=>{const d=Math.max(0,Math.min(1,(x-a)/(b-a)));return d*d*(3-2*d)};
const bell=(x,c,w)=>Math.max(0,1-((x-c)/w)**2)**2;
const cfg={
  nyx:   {chest:.033, waist:-.034,back:.014,deltoid:.050,arm:.025,elbow:.031,coat:.012,folds:7,hem:.016,toe:.075,boot:.0039,phase:.8},
  mekha: {chest:.043, waist:-.023,back:.022,deltoid:.067,arm:.045,elbow:.023,coat:.014,folds:8,hem:.008,toe:.060,boot:.0050,phase:1.55},
  krieng:{chest:.058, waist:-.017,back:.028,deltoid:.082,arm:.061,elbow:.035,coat:.021,folds:6,hem:.014,toe:.042,boot:.0041,phase:2.4}
};
const parts=new Set(['gar','suit','clo','rf','foot']);
const protectedBone=/^(?:head|neck|hand|thumb|index|middle|pinky|ring|sword|lantern|deck)/;
const tor=/^(?:pelvis|spine_|clavicle_)/,arm=/^(?:upperarm_|lowerarm_|clavicle_)/,leg=/^(?:thigh_|calf_)/;
const garment=/^(?:coat|sk[blr]|tab|front|ov[blr]|und[blr]|sasht)/;

// Differentiable local deformation transports original split normal and tangent.
// Do not weld UV seams, reassign weights, alter indices, or run per-frame.
export function polishLight(name,geos,bones){
  const c=cfg[name]; if(!c)return;
  const boneNames=bones.map(b=>b.n);
  const point=n=>{const b=bones.find(b=>b.n===n);return b&&new T.Vector3(b.m[3],b.m[7],b.m[11])};
  const hip=point('pelvis'),L=point('upperarm_l'),R=point('upperarm_r');if(!hip||!L||!R)return;
  const shoulderY=(L.y+R.y)*.5,mid=(L.x+R.x)*.5,H=shoulderY-hip.y;
  const limbs={};
  for(const s of ['l','r']){
    const a=point('upperarm_'+s),b=point('lowerarm_'+s),d=point('hand_'+s),f=point('foot_'+s),ball=point('ball_'+s);
    if(!a||!b||!d||!f||!ball)return;
    const axis=b.clone().sub(a),l=axis.length();axis.multiplyScalar(1/l);
    const fore=d.clone().sub(b),fl=fore.length();fore.multiplyScalar(1/fl);
    const forward=ball.clone().sub(f);forward.y=0;forward.normalize();
    const cross=new T.Vector3(forward.z,0,-forward.x);
    limbs[s]={a,b,d,f,axis,l,fore,fl,forward,cross};
  }
  const p0=new T.Vector3(),v=new T.Vector3(),u=new T.Vector3(),w=new T.Vector3(),n=new T.Vector3(),t=new T.Vector3(),b=new T.Vector3(),a=new T.Vector3(),z=new T.Vector3();
  let changedCount=0;
  function applyWarp(p,k,M,s){
    const x=p.x-mid,y=p.y,Z=p.z,abs=Math.abs(x),sgn=x<0?-1:1;
    const T0=(y-hip.y)/H,theta=Math.atan2(x,Z-(hip.z||0));
    // Explicit no-op for vertices on heads, neck accessories, fingers, held gear.
    // Weight-blended masks provide soft transitions at seams.
    const body=M.body*M.safe;
    if(k!=='foot'){
      const core=(1-smooth(abs,.155,.28))*bell(T0,.58,.48)*(1-smooth(Math.abs(Z),.18,.25));
      const sternum=bell(T0,.73,.30)*bell(abs,.072,.12);
      const lumbar=bell(T0,.28,.29)*bell(abs,.092,.14);
      const scapula=bell(T0,.83,.29)*bell(abs,.105,.105);
      if(body>0){
        // Broad coherent sternum/rib/waist volume, different by character.
        p.x+=x*body*core*(c.chest*1.7*bell(T0,.69,.30)+c.waist*1.8*bell(T0,.28,.28));
        p.z+=body*core*((Z>0?c.chest*.38*sternum:-c.back*.40*scapula)+(Z<0?c.back*.33*lumbar:0));
        // Diagonal wrap relief worn under the shoulder mantle; no changes above shoulder.
        if(name==='krieng'&&k==='rf'){
          const diag=y-(1.33+.67*x);
          p.z+=body*(Z>.017?1:-1)*.0055*bell(diag,.0,.072)*bell(T0,.70,.30)*(1-smooth(abs,.12,.22));
        }
      }
      // Axial sleeve/arm volume follows the real rig rather than scaling the
      // entire hand. Fade to zero at the elbow and wrist anchors.
      if(M.arm>0&&s){
        const q=limbs[s],gain=M.arm*M.safe;
        const dsx=x+mid-q.a.x,dsy=y-q.a.y,dsz=Z-q.a.z;
        const aT=(dsx*q.axis.x+dsy*q.axis.y+dsz*q.axis.z)/q.l;
        const rx=dsx-q.axis.x*aT*q.l,ry=dsy-q.axis.y*aT*q.l,rz=dsz-q.axis.z*aT*q.l;
        const radius=Math.hypot(rx,ry,rz);
        const shoulder=bell(aT,.14,.34)*smooth(radius,.027,.070)*(1-smooth(radius,.135,.215));
        const bicep=bell(aT,.48,.37)*smooth(radius,.024,.055)*(1-smooth(radius,.095,.15));
        const shaping=(c.deltoid*shoulder+c.arm*bicep)*gain;
        p.x+=rx*shaping;p.y+=ry*shaping;p.z+=rz*shaping;
        // Wrinkle at the actual sleeve bend, without crossing fingers or hands.
        const ex=x+mid-q.b.x,ey=y-q.b.y,ez=Z-q.b.z;
        const fT=(ex*q.fore.x+ey*q.fore.y+ez*q.fore.z)/q.fl;
        const fx=ex-q.fore.x*fT*q.fl,fy=ey-q.fore.y*fT*q.fl,fz=ez-q.fore.z*fT*q.fl;
        const fr=Math.hypot(fx,fy,fz),band=bell(fT,.23,.33)*(1-smooth(fr,.086,.13));
        const fold=c.elbow*band*(.6+.4*Math.cos(22*fT+Math.atan2(fz,fx)+c.phase))*gain;
        p.x+=fx*fold;p.y+=fy*fold;p.z+=fz*fold;
      }
      if((k==='clo'||M.cloth>.03)&&M.cloth>0){
        const dr=1-smooth(y,hip.y-.16,hip.y+.01);
        const ang=theta+.25*Math.sin(7*y+c.phase);
        // Gravity-led broad pleats: scale varies from fitted belt to loose hem.
        // A secondary harmonic only accentuates existing fabric folds.
        const wrinkle=c.coat*dr*M.cloth*M.safe*(.64*Math.sin(c.folds*ang+c.phase)+.36*Math.sin((c.folds+3)*ang+5*y))*(.82+.18*Math.cos(10*y+ang));
        const radial=Math.hypot(x,Z-hip.z);
        if(radial>.045){p.x+=wrinkle*x/radial;p.z+=wrinkle*(Z-hip.z)/radial}
        const hem=bell(y,name==='nyx'?.32:name==='mekha'?.68:.64,name==='nyx'?.20:.19)*M.cloth*M.safe;
        p.y+=c.hem*hem*(.7*Math.sin(3*theta+c.phase)+.3*Math.sin(7*theta+1.7));
      }
      // Distinct underlying trousers: compression across knee joint and softer calf.
      if(k==='gar'||k==='suit'){
        const m=M.leg*M.safe;
        const knee=name==='nyx'?.496:.519;
        const compression=bell(y,knee+.05,.095)*m;
        p.z+=.0038*compression*Math.cos((y-knee)*53+sgn*.7)*(Z>.02?1:-1)*(1-smooth(Math.abs(Z),.10,.18));
      }
    }
    if(k==='foot'&&s&&M.foot>0){
      const q=limbs[s],offx=x+mid-q.f.x,offz=Z-q.f.z;
      const front=offx*q.forward.x+offz*q.forward.z,side=offx*q.cross.x+offz*q.cross.z;
      // Grounding unchanged: original sole contact ring at y≈0 stays fixed.
      // Heel cup tighter; toe box rounds toward the big toe; ankle cuff eases into calf.
      const free=smooth(y,.009,.035)*M.foot*M.safe;
      const toe=smooth(front,.065,.19)*(1-smooth(y,.09,.14));
      const heel=bell(front,-.045,.088)*(1-smooth(y,.08,.15));
      const encase=bell(y,.11,.083)*(1-smooth(Math.abs(front),.050,.125));
      const sideDelta=side*free*(-c.toe*.7*toe-.040*heel+.055*encase);
      const frontDelta=free*(-.008*toe+.003*heel);
      p.x+=sideDelta*q.cross.x+frontDelta*q.forward.x;
      p.z+=sideDelta*q.cross.z+frontDelta*q.forward.z;
      // Layered leather toe cap and ankle compression, not a synthetic separate shoe.
      const cap=bell(front,.105,.045)*bell(y,.06,.054)*free;
      const cuff=bell(y,.14,.045)*(1-smooth(Math.abs(front),.025,.075))*free;
      p.y+=c.boot*(.86*cap+.45*cuff*Math.cos((y-.10)*78));
    }
    return p;
  }
  for(const [k,g] of geos){
    if(!parts.has(k)||g.userData.nomadLight3610)continue;
    const {position,normal,skinIndex,skinWeight,tangent}=g.attributes;
    if(!position||!normal||!skinIndex||!skinWeight||!tangent)continue;
    // Desired displacement at each bind-space vertex. Coincident UV split
    // vertices share the same displacement group; one protected member locks
    // its whole group. The constraint projection below limits differential
    // displacement on short edges (prevents pinched folds or torn seams).
    let changed=false;
    const N=position.count,idx=g.index.array,group=new Int32Array(N),members=[],
      keyFor=new Map(),D=[],locked=[],count=[];
    const base=position.array;
    for(let i=0;i<N;i++){
      p0.fromBufferAttribute(position,i);
      const key=Math.round(p0.x*1e5)+','+Math.round(p0.y*1e5)+','+Math.round(p0.z*1e5);
      let id=keyFor.get(key);
      if(id===undefined){id=D.length;keyFor.set(key,id);D.push(new T.Vector3());locked.push(false);count.push(0);members.push(i)}
      group[i]=id;count[id]++;
      if(Number.isFinite(g.userData.leftStart)&&i>=g.userData.leftStart){locked[id]=true;continue}
      const M={safe:1,body:0,arm:0,cloth:0,leg:0,foot:0}; let SL=0,SR=0,protectedWeight=0;
      for(let q=0;q<4;q++){
        const f=skinWeight['get'+['X','Y','Z','W'][q]](i);if(f<=1e-5)continue;
        const j=skinIndex['get'+['X','Y','Z','W'][q]](i),bn=boneNames[j]||'';
        if(protectedBone.test(bn))protectedWeight+=f;
        if(tor.test(bn))M.body+=f;if(arm.test(bn))M.arm+=f;if(garment.test(bn))M.cloth+=f;
        if(leg.test(bn))M.leg+=f;
        if(/^(?:foot_|ball_|calf_)/.test(bn))M.foot+=f;
        if(bn.endsWith('_l'))SL+=f;if(bn.endsWith('_r'))SR+=f;
      }
      if(protectedWeight>1e-5||(k==='foot'&&p0.y<=.009)){locked[id]=true;continue}
      const side=SL>SR&&SL>0?'l':SR>0?'r':null;
      applyWarp(v.copy(p0),k,M,side).sub(p0);
      D[id].add(v);
    }
    D.forEach((v,i)=>{if(locked[i])v.set(0,0,0);else v.multiplyScalar(1/count[i]);});
    if(!D.some(v=>v.lengthSq()>1e-13))continue;
    // Store unique group adjacency for edge constraints, and vertex adjacency
    // for the local differential (retains authored normals, hard UV edges).
    const edges=[],uniq=new Set(),adj=Array.from({length:N},()=>new Set());
    for(let i=0;i<idx.length;i+=3)for(const [a0,b0] of [[idx[i],idx[i+1]],[idx[i+1],idx[i+2]],[idx[i+2],idx[i]]]){
      if(a0===b0)continue;adj[a0].add(b0);adj[b0].add(a0);
      let a1=group[a0],b1=group[b0];if(a1===b1)continue;
      const key=a1<b1?a1*D.length+b1:b1*D.length+a1;
      if(uniq.has(key))continue;uniq.add(key);
      const o=3*a0,q=3*b0,len=Math.hypot(base[o]-base[q],base[o+1]-base[q+1],base[o+2]-base[q+2]);
      edges.push([a1,b1,.32*len+.000015]);
    }
    const dv=new T.Vector3();
    for(let iter=0;iter<14;iter++){
      let nfix=0;
      for(const [a0,b0,lim] of edges){
        if(locked[a0]&&locked[b0])continue;
        dv.copy(D[a0]).sub(D[b0]);const dist=dv.length();
        if(dist<=lim)continue;
        dv.multiplyScalar((dist-lim)/dist);
        if(locked[a0])D[b0].add(dv);else if(locked[b0])D[a0].sub(dv);
        else{D[a0].addScaledVector(dv,-.5);D[b0].addScaledVector(dv,.5)}
        nfix++;
      }
      if(!nfix)break;
    }
    // An exact common attenuation handles any remaining small projection
    // residuals. Linearity guarantees every checked edge stays under bound.
    let factor=1;
    for(const [a0,b0,lim] of edges){const dist=D[a0].distanceTo(D[b0]);if(dist>lim)factor=Math.min(factor,lim/dist)}
    if(factor<1)D.forEach(v=>v.multiplyScalar(factor));
    // Estimate the displacement differential from neighboring bind positions.
    // New tangent plane = old tangent plane + differential; this avoids
    // smoothing hard edges, re-welding vertices, or discarding native normals.
    for(let i=0;i<N;i++){
      const delta=D[group[i]];if(locked[group[i]]||delta.lengthSq()<1e-13)continue;
      p0.fromBufferAttribute(position,i);
      n.fromBufferAttribute(normal,i).normalize();t.fromBufferAttribute(tangent,i);
      t.addScaledVector(n,-n.dot(t));
      if(t.lengthSq()<1e-10)t.set(0,Math.abs(n.y)<.9?1:0,Math.abs(n.y)<.9?0:1).cross(n);
      t.normalize();b.crossVectors(n,t);
      let aa=0,ab=0,bb=0;u.set(0,0,0);w.set(0,0,0);
      for(const j of adj[i]){
        const o=3*i,q=3*j;
        const ex=base[q]-base[o],ey=base[q+1]-base[o+1],ez=base[q+2]-base[o+2];
        // base remains unmodified until second loop below.
        const A=t.x*ex+t.y*ey+t.z*ez,B=b.x*ex+b.y*ey+b.z*ez,E=ex*ex+ey*ey+ez*ez;
        if(E<1e-12)continue;const W=1/E;
        aa+=A*A*W;ab+=A*B*W;bb+=B*B*W;
        dv.copy(D[group[j]]).sub(delta);u.addScaledVector(dv,A*W);w.addScaledVector(dv,B*W);
      }
      const det=aa*bb-ab*ab;
      if(det>1e-8){
        a.copy(u).multiplyScalar(bb/det).addScaledVector(w,-ab/det).add(t);
        z.copy(w).multiplyScalar(aa/det).addScaledVector(u,-ab/det).add(b);
        if(a.lengthSq()>1e-8&&z.lengthSq()>1e-8){
          n.crossVectors(a,z).normalize();t.copy(a).normalize();
          if(n.lengthSq()>.9){normal.setXYZ(i,n.x,n.y,n.z);tangent.setXYZ(i,t.x,t.y,t.z)}
        }
      }
    }
    for(let i=0;i<N;i++){
      const delta=D[group[i]];if(locked[group[i]]||delta.lengthSq()<1e-13)continue;
      p0.fromBufferAttribute(position,i).add(delta);
      position.setXYZ(i,p0.x,p0.y,p0.z);changed=true;changedCount++;
    }
    if(changed){position.needsUpdate=true;normal.needsUpdate=true;tangent.needsUpdate=true;g.userData.nomadLight3610=true;}
  }
  return changedCount;
}
