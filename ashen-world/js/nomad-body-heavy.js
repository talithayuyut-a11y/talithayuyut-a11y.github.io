// NOMAD / Ashen World: load-time sculpture refinement for KAEL and VEX-09.
// Input is the original game's indexed, skinned, UV-mapped geometry AFTER atelier.cut.
// Changes are bound-space only: no topology, UV, weights, materials, head or weapon changes.
const CFG={
  kael:{waist:-.023,rib:.018,sternum:.012,dorsal:.009,deltoid:.049,biceps:.033,elbow:-.042,fore:.027,thigh:.025,knee:-.025,shin:.022,toe:.065,heel:.035,instep:.006,fold:.0046,relief:.0037},
  vex:{waist:-.031,rib:.009,sternum:.009,dorsal:.006,deltoid:.027,biceps:.020,elbow:-.036,fore:.024,thigh:.016,knee:-.018,shin:.015,toe:.054,heel:.042,instep:.005,fold:.0025,relief:.0028}
};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ease=(v,a,b)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
const bell=(v,c,r)=>{const t=(v-c)/r;return Math.pow(Math.max(0,1-t*t),2)};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const len=a=>Math.hypot(...a), sub=(a,b)=>a.map((x,i)=>x-b[i]);
const mul=(a,k)=>a.map(x=>x*k), add=(a,b)=>a.map((x,i)=>x+b[i]);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=a=>{const l=len(a);return l<1e-9?[0,0,0]:mul(a,1/l)};
const blocked=/^(head|neck|hand|thumb|index|middle|ring|pinky|sword|seg|deck)/;
const allowed=new Set(['gar','suit','rf','clo','foot']);
export function polishHeavy(name,geos,bones){
  const cfg=CFG[name];if(!cfg)return null;
  const bm=Object.fromEntries(bones.map(b=>[b.n,[b.m[3],b.m[7],b.m[11]]]));
  if(!bm.pelvis||!bm.neck_01||!bm.upperarm_l||!bm.upperarm_r)return null;
  const hip=bm.pelvis, shoulderY=(bm.upperarm_l[1]+bm.upperarm_r[1])/2,
    neckY=bm.neck_01[1], H=shoulderY-hip[1],cx=(bm.upperarm_l[0]+bm.upperarm_r[0])/2;
  const chains=['l','r'].map(s=>{
    const make=(j,k)=>{const a=bm[j+'_'+s],b=bm[k+'_'+s];if(!a||!b)return null;const v=sub(b,a),l=len(v);return {a,n:mul(v,1/l),l}};
    const a=make('upperarm','lowerarm'),f=make('lowerarm','hand'),th=make('thigh','calf'),sh=make('calf','foot');
    const foot=bm['foot_'+s],ball=bm['ball_'+s],
      fd=unit([ball[0]-foot[0],0,ball[2]-foot[2]]),side=[fd[2],0,-fd[0]];
    return {a,f,th,sh,foot,fd,side,s};
  });
  const excludes=bones.map(b=>blocked.test(b.n));
  const limb=(p,chain,rim,k,out)=>{
    if(!chain)return;
    const x=p[0]-chain.a[0],y=p[1]-chain.a[1],z=p[2]-chain.a[2],n=chain.n;
    const d=x*n[0]+y*n[1]+z*n[2],ratio=d/chain.l;
    if(ratio<-0.06||ratio>1.025)return;
    const rx=x-d*n[0],ry=y-d*n[1],rz=z-d*n[2],radius=Math.hypot(rx,ry,rz);
    if(radius>rim)return;
    const env=ease(ratio,-.04,.12)*(1-ease(ratio,.84,1.02))*(1-ease(radius,rim*.64,rim));
    const f=k(ratio)*env;
    out[0]+=f*rx;out[1]+=f*ry;out[2]+=f*rz;
  };
  function field(p,key){
    const [x,y,z]=p,r=x-cx,ar=Math.abs(r),t=(y-hip[1])/H;
    let dx=0,dy=0,dz=0;
    // Closed chest and back volumes: layered undercoat and armor use the same
    // smooth field, so adjoining parts stay together instead of expanding independently.
    if(key!=='foot'&&key!=='clo'){
      const atten=(1-ease(ar,.175,.325))*(1-ease(Math.abs(z),.13,.30))
                   *ease(y,hip[1]-.055,hip[1]+.06)*(1-ease(y,shoulderY-.025,neckY-.022));
      dx+=atten*r*(cfg.waist*bell(t,.29,.30)+cfg.rib*bell(t,.64,.38));
      // Breathing room in the sternum and anatomical shoulder-blade curvature,
      // with a small posterior lumbar recess.
      const front=ease(z,.008,.14),back=ease(-z,.008,.15);
      dz+=atten*(front*cfg.sternum*bell(t,.73,.38)*(.55+.45*bell(ar,.075,.11))
                -back*cfg.dorsal*bell(t,.70,.34)*bell(ar,.105,.105)
                +back*.004*bell(t,.21,.28));
      // Curved armor edge relief following layers in the front/back reference.
      // At under 4 mm this preserves original textures and existing rigged hardware.
      const upper=bell(t,.76,.26),flank=ease(ar,.026,.055)*(1-ease(ar,.175,.22));
      if(key==='suit'||key==='rf'||key==='gar'){
         const curve=name==='kael'?.68+.60*ar-.73*ar*ar:.54+.78*ar;
         const raised=bell(t,curve,.080)-.43*bell(t,curve-.112,.070);
         dz+=cfg.relief*upper*flank*raised*(front-.76*back);
      }
      // Slight rounded transition along the deltoid/clavicle, below scarf and hood.
      const cap=bell(t,.91,.22)*ease(ar,.09,.18)*(1-ease(ar,.23,.36))*(1-ease(Math.abs(z),.14,.28))
                *(1-ease(y,shoulderY-.02,neckY-.03));
      dy-=cap*(name==='kael'?.008:.006);
    }
    const out=[dx,dy,dz];
    for(const c of chains){
      // Keep elbow and shoulder shared with the existing skeleton; movement is
      // radial only, and fades to zero at bone endpoints (no change to joint centres).
      if(key!=='foot'&&key!=='clo'){
        limb(p,c.a,.173,u=>cfg.deltoid*bell(u,.20,.27)+cfg.biceps*bell(u,.44,.27)+cfg.elbow*bell(u,.76,.23),out);
        limb(p,c.f,.114,u=>cfg.fore*bell(u,.34,.31),out);
        limb(p,c.th,.152,u=>cfg.thigh*bell(u,.35,.32)+cfg.knee*bell(u,.76,.29),out);
        limb(p,c.sh,.125,u=>cfg.shin*bell(u,.44,.31),out);
      }
      // A single smooth boot/ankle profile, also touching the adjacent greave
      // where it overlaps. The actual floor-contact vertices stay unchanged.
      if(y<.26&&y>.015){
        const u=x-c.foot[0],w=z-c.foot[2],a=u*c.fd[0]+w*c.fd[2],b=u*c.side[0]+w*c.side[2];
        if(Math.abs(b)>.115||a<-.135||a>.29)continue;
        const mask=ease(y,.018,.065)*(1-ease(y,.175,.25))*(1-ease(Math.abs(b),.076,.115))
                   *ease(a,-.13,-.053)*(1-ease(a,.24,.29));
        const taper=cfg.toe*ease(a,.105,.218)+cfg.heel*(1-ease(a,-.074,.028))
                   +.036*bell(a,.015,.07);
        const side=-b*taper*mask;
        out[0]+=side*c.side[0];out[2]+=side*c.side[2];
        // Instep arch and shallow seam of leather/vamp (not a raised plank).
        if(key==='foot')out[1]+=mask*bell(b,0,.085)*
          (cfg.instep*bell(a,.078,.078)*bell(y,.104,.083)-.0027*bell(a,.164,.027)*bell(y,.066,.056));
      }
    }
    if(key==='clo'&&name==='kael'){
      // Soft, vertically stretched drapery rather than a rigid flared slab.
      // These folds are anchored spatially, with zero displacement by the hem
      // or near the belt; they do not edit the original coat bones.
      const fade=ease(y,.42,.57)*(1-ease(y,.85,1.04))*ease(ar,.065,.16);
      const amplitude=cfg.fold*fade;
      out[0]+=Math.sign(r)*amplitude*(.55*Math.sin(17*y+9*ar));
      out[2]+=Math.sign(z)*amplitude*(.75*Math.sin(22*ar+5*y)+.2*Math.sin(39*y-14*ar));
    }
    if(name==='vex'){
      // Preserve rigid harness panels: broad feathered boundaries keep the
      // chest plate, upper-leg fittings and the backpack flush with the cloth.
      const chestPlate=ease(z,.085,.151)*(1-ease(ar,.077,.135))*ease(y,1.25,1.325)*(1-ease(y,1.397,1.445));
      const upperLeg=ease(y,.66,.739)*(1-ease(y,.785,.84))*ease(z,.079,.115)*ease(ar,.06,.10);
      const pack=ease(-z,.055,.110)*ease(y,1.02,1.105)*(1-ease(y,1.435,1.49));
      const keep=1-Math.max(chestPlate,upperLeg,pack);
      for(let i=0;i<3;i++)out[i]*=keep;
    }
    const m=len(out);return m>.024?mul(out,.024/m):out;
  }
  const report={name,changed:0,maxDisplacement:0,parts:{}};
  for(const [key,g] of geos){
    if(!allowed.has(key)||g.userData.nomadHeavy)continue;
    const A=g.attributes,p=A.position,n=A.normal,j=A.skinIndex,w=A.skinWeight,t=A.tangent;
    if(!p||!n||!j||!w||!t)continue;
    const comp=['getX','getY','getZ','getW'];
    let moved=0,max=0;
    for(let i=0;i<p.count;i++){
      let exclusion=0;
      for(let k=0;k<4;k++)if(excludes[j[comp[k]](i)])exclusion+=w[comp[k]](i);
      if(exclusion>.001)continue; // Never move face, hood, scarf, hands or weapon influences.
      const n0=[n.getX(i),n.getY(i),n.getZ(i)];
      if(len(n0)<.3)continue; // preserve legacy zero normals on degenerate fittings
      const pos=[p.getX(i),p.getY(i),p.getZ(i)];
      if(pos[1]>neckY-.025||pos[1]<=.015||Math.abs(pos[0])>.47||Math.abs(pos[2])>.34)continue;
      const delta=field(pos,key),d=len(delta);
      if(d<.000025)continue;
      const mapped=add(pos,delta);
      // Transport split normals and tangent frames via the local deformation's
      // differential. Do not weld UV seams, smooth armor hard edges or change w.
      const normal=unit([n.getX(i),n.getY(i),n.getZ(i)]);
      let tan=[t.getX(i),t.getY(i),t.getZ(i)];
      tan=unit(sub(tan,mul(normal,dot(tan,normal))));
      if(len(tan)<1e-8)tan=unit(cross(Math.abs(normal[1])<.85?[0,1,0]:[0,0,1],normal));
      const bit=unit(cross(normal,tan)),eps=.00032;
      if(len(normal)>.5&&len(tan)>.5&&len(bit)>.5){
        const v1=add(pos,mul(tan,eps)),v2=add(pos,mul(bit,eps));
        const a=unit(sub(add(v1,field(v1,key)),mapped));
        const b=sub(add(v2,field(v2,key)),mapped);
        const nn=unit(cross(a,b));
        if(len(nn)>.5&&dot(nn,normal)>.34){
          n.setXYZ(i,...nn);t.setXYZ(i,...a);
        }
      }
      p.setXYZ(i,...mapped);moved++;max=Math.max(max,d);
    }
    if(moved){p.needsUpdate=n.needsUpdate=t.needsUpdate=true;
      g.userData.nomadHeavy=true;report.parts[key]={changed:moved,maxMm:+(max*1000).toFixed(2)};
      report.changed+=moved;report.maxDisplacement=Math.max(report.maxDisplacement,max);}
  }
  return report;
}
