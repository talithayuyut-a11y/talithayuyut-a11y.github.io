// V56 original-roster fit pass. Runs after hero55Assemble on the same named parts.
// Joints, pivots, scale box, IDs and colours stay as V55; only geometry is moved or added.
const GRIP56=new Map();
const HAIR56={
 knight:[[[.03,2.80,.10],[.10,3.02,.16],[.27,3.09,.34],.10],[[-.05,2.80,.02],[-.11,2.98,.0],[-.29,3.02,.10],.08]],
 berserker:[-2,-1,0,1,2].map(j=>[[j*.27,1.95,-.80],[j*.33,1.52,-1.0],[j*.43,1.10-.08*(j%2),-1.08],.17]),
 rogue:[[[0,1.86,-.80],[.06,1.46,-1.08],[.24,.78,-1.10],.17],[[-.02,1.84,-.82],[-.08,1.42,-1.02],[-.02,.94,-1.14],.13],'tie:0,1.72,-.93,.21'],
 hx_spear:[-1,1].map(s=>[[s*.77,2.05,.36],[s*.86,1.62,.46],[s*.83,1.27,.50],.085]).concat(['tie:-.84,1.42,.49,.13','tie:.84,1.42,.49,.13']),
 hx_thief:[[[0,2.52,-.74],[0,2.80,-1.13],[.16,2.08,-1.42],.17],[[-.06,2.52,-.74],[-.12,2.68,-1.10],[-.20,2.22,-1.30],.12],'tie:0,2.62,-.88,.23'],
 hx_hunter:[[[0,1.72,-.84],[.03,1.42,-1.03],[-.10,1.02,-1.08],.13],'tie:0,1.60,-.95,.17'],
 hx_samurai:[[[0,2.78,-.36],[0,3.10,-.58],[.04,2.78,-1.10],.15],[[.05,2.78,-.40],[.11,2.98,-.66],[.22,2.60,-1.02],.10],[[-.05,2.78,-.40],[-.11,2.98,-.66],[-.20,2.52,-1.04],.10],'tie:0,2.86,-.40,.24'],
 hx_paladin:[-1,1].flatMap(s=>[0,1,2].map(j=>[[s*.80,2.56-j*.27,-.02-j*.10],[s*.96,2.42-j*.27,-.22-j*.10],[s*(1.07-j*.03),2.50-j*.29,-.46-j*.09],.125])),
 hx_valkyrie:[-2,-1,0,1,2].map(j=>[[j*.26,1.80,-.80],[j*.30,1.30,-.98],[j*.27,.80+.07*Math.abs(j),-1.04],.145]),
 hy_lancer:[[[0,2.56,-.74],[0,2.82,-1.18],[.05,1.98,-1.50],[.20,1.16,-1.32],.18],[[-.07,2.54,-.74],[-.15,2.68,-1.16],[-.22,1.90,-1.40],[-.15,1.36,-1.32],.13],'tie:0,2.66,-.90,.25'],
 hy_berserker:[-1,1].flatMap(s=>[0,1,2].map(j=>[[s*(.62-.17*j),2.55-.20*j,-.55-.12*j],[s*(.88-.18*j),2.68-.24*j,-.84-.12*j],[s*(1.13-.22*j),2.60-.34*j,-1.12-.10*j],.17])).concat([[[0,1.95,-.82],[0,1.5,-1.06],[0,1.04,-1.02],.18]]),
 hy_shadow:[-1,1].flatMap(s=>[[[s*.46,1.92,-.80],[s*.66,1.40,-1.05],[s*.96,.86,-1.20],.14],[[s*.20,1.88,-.82],[s*.28,1.36,-1.05],[s*.44,.98,-1.18],.11]]),
 hy_archangel:[-2,-1,0,1,2].map(j=>[[j*.27,1.84,-.80],[j*.34,1.40,-1.02],[j*.25,1.02,-.94],[j*.33,.74+.05*Math.abs(j),-1.04],.145])
};
function hero56Refine(obj,id,h,k,A){
 if(!obj||obj.userData.refine56)return obj;
 const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z),bone=s=>'sh'+(s*A>0?'A':'B'),trim=dye49(HIDS.indexOf(id),k)[2],gem=dye49(HIDS.indexOf(id),k)[3];
 obj.updateMatrixWorld(true);const box=o=>new T.Box3().setFromObject(o),info={moved:0,added:0,contact:{}};let serial=0;
 function moveWorld(o,M){const inv=o.parent.matrixWorld.clone().invert();o.updateMatrix();const m=inv.multiply(M).multiply(o.parent.matrixWorld).multiply(o.matrix);m.decompose(o.position,o.quaternion,o.scale);o.updateMatrixWorld(true);if(o.userData.hairOriginalCenter53)o.userData.hairOriginalCenter53=box(o).getCenter(V(0,0,0)).toArray();info.moved++}
 function mat(c,metal=0){return new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear(),roughness:metal?.38:.66,metalness:metal?.32:.02})}
 function add(name,geo,m,b,weapon){const o=new T.Mesh(geo,m);o.name=id+'-s'+k+'-v56-'+name+'-'+String(++serial).padStart(3,'0');o.userData={partId56:o.name,sculpt55:true,component49:weapon?'weapon':name,bone47:b};if(weapon)o.userData.arm38=true;obj.add(o);info.added++;return o}
 // Eight-sided bevelled sleeve along a segment.
 function rod(a,b,r0,r1,m,name,bn,weapon=true,sides=8){const d=b.clone().sub(a),g=new T.CylinderGeometry(r1,r0,d.length(),sides,1).toNonIndexed();g.computeVertexNormals();const o=add(name,g,m,bn,weapon);o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());o.updateMatrixWorld(true);return o}

 // 1. Palms, measured from the real glove envelopes.
 const palm={};
 obj.traverse(o=>{if(!o.isMesh||o.userData.arm38||o.userData.art51Part||o.parent!==obj||/finger|thumb|knuckle/.test(o.name))return;const b=box(o),c=b.getCenter(V(0,0,0)),s=b.getSize(V(0,0,0));if(Math.abs(c.x)>.48&&c.y>.56&&c.y<.79&&c.z>.06&&c.z<.26&&s.x>.26&&s.x<.43&&s.y>.21&&s.y<.37&&s.z>.29&&s.z<.52)palm[c.x<0?-1:1]=c});
 const weapons={'-1':[],1:[]};obj.traverse(o=>{if(o.isMesh&&o.userData.arm38)weapons[(o.userData.bone47||'')===bone(-1)?-1:1].push(o)});
 const daggers=['rogue','hx_thief','hy_shadow'].includes(id),staff=['mage','cleric','hx_apprentice','hx_nun','hx_druid','hx_archmage','hy_healer','hy_icemage','hy_holypriest'].includes(id),hammer=id==='hy_engineer',flask=id==='hy_alchemist',spear=id==='hx_spear',gauntlet=id==='hx_brawler';
 const hold={};
 for(const s of [-1,1]){
  if(!palm[s])continue;const main=s*A>0,own=daggers||(weapons[s].length&&(staff||hammer||flask||spear));
  let W=new T.Matrix4();
  if((main||own)&&!gauntlet){ // Raise the forearm so the fist meets the weapon in front of the coat.
   const px=palm[s].x*.92;W=new T.Matrix4().makeTranslation(px,1.27,0).multiply(new T.Matrix4().makeRotationX(-.40)).multiply(new T.Matrix4().makeTranslation(-px,-1.27,0));
   const list=[];obj.traverse(o=>{if(o.isMesh&&!o.userData.arm38&&o.userData.bone47===bone(s)&&box(o).getCenter(V(0,0,0)).y<1.13)list.push(o)});list.forEach(o=>moveWorld(o,W));
  }
  hold[s]=V(palm[s].x,.722,.315).applyMatrix4(W);
 }
 // 2. Weapons sculpted into the original body: the handle now runs through the fist.
 for(const s of [-1,1]){
  const list=weapons[s],G=hold[s];if(!list.length||!G)continue;const bn=bone(s);
  if(gauntlet){let u=new T.Box3();list.forEach(o=>u.union(box(o)));const c=u.getCenter(V(0,0,0)),M=new T.Matrix4().makeTranslation(palm[s].x+s*.02-c.x,0,-.14);list.forEach(o=>moveWorld(o,M));
   const cuff=mat(trim,1);rod(V(palm[s].x+s*.01,1.035,.17),V(palm[s].x+s*.03,1.12,.15),.27,.235,cuff,'gauntlet-cuff',bn);info.contact[bn]=0;continue}
  let shaft=null,len=0;for(const o of list){const b=box(o).getSize(V(0,0,0)).length();if(o.parent===obj&&b>len&&!o.userData.art51Part){len=b;shaft=o}}
  const group=list.find(o=>o.parent!==obj)?.parent;let anchor,axis;
  if(daggers&&group){anchor=group.position.clone();axis=V(0,1,0).applyQuaternion(group.quaternion)}
  else if(flask){anchor=V(s*1.126,.937,.568);axis=V(0,1,0)}
  else if((staff||hammer||spear)&&shaft){axis=V(0,1,0).applyQuaternion(shaft.quaternion);if(axis.y<0)axis.negate();const c=box(shaft).getCenter(V(0,0,0)),y=hammer?.44:G.y-.02;anchor=c.addScaledVector(axis,(y-c.y)/axis.y)}
  else continue; // Hidden default props of heroes whose visible weapon is equipment.
  const turn=new T.Matrix4().makeRotationZ(staff?-s*.075:0),to=flask?V(G.x+s*.60,G.y+.05,G.z):G,M=new T.Matrix4().makeTranslation(to.x,to.y,to.z).multiply(turn).multiply(new T.Matrix4().makeTranslation(-anchor.x,-anchor.y,-anchor.z));
  list.forEach(o=>moveWorld(o,M));axis.transformDirection(turn);const at=t=>G.clone().addScaledVector(axis,t),metal=mat(trim,1),hide=mat(0x7a4630),dark=mat(0x3a241d),stone=new T.MeshBasicMaterial({color:new T.Color(gem).convertSRGBToLinear()});
  if(staff){
   shaft.material=mat(id==='hx_nun'||id==='hx_archmage'?0x5a3a2c:0x7d4b2e);
   const foot=(box(shaft).min.y-G.y)/axis.y,head=(box(shaft).max.y-G.y)/axis.y;
   for(let j=0;j<6;j++)rod(at(-.21+j*.075),at(-.165+j*.075),.079,.079,j%2?dark:hide,'staff-wrap',bn);
   for(const t of [-.245,.245])rod(at(t-.022),at(t+.022),.098,.098,metal,'staff-collar',bn);
   rod(at(foot+.02),at(foot+.17),.045,.088,metal,'staff-ferrule',bn);
   rod(at(head-.36),at(head-.16),.074,.122,metal,'staff-socket',bn);
   rod(at(.60),at(.635),.086,.086,metal,'staff-ring',bn);rod(at(.70),at(.735),.086,.086,metal,'staff-ring',bn);
   const side=V(axis.y,-axis.x,0).normalize();for(const q of [-1,1]){const b=at(head-.17);rod(b.clone().addScaledVector(side,q*.09),b.clone().addScaledVector(side,q*.17).addScaledVector(axis,.19),.045,.012,metal,'staff-prong',bn,true,5)}
  }else if(spear){
   for(const o of list)if(o.parent===obj&&o.material.color.getHex()===0x61321e)o.material=mat(0x7d4b2e);
   for(let j=0;j<6;j++)rod(at(-.21+j*.075),at(-.165+j*.075),.084,.084,j%2?dark:hide,'spear-wrap',bn);for(const t of [-.245,.245])rod(at(t-.022),at(t+.022),.102,.102,metal,'spear-collar',bn);
  }else if(hammer){
   shaft.material=mat(0x7d4b2e);for(let j=0;j<6;j++)rod(at(-.20+j*.07),at(-.155+j*.07),.088,.088,j%2?dark:hide,'hammer-wrap',bn);
   rod(at(.235),at(.30),.125,.145,metal,'hammer-collar',bn);rod(at(-.31),at(-.25),.06,.10,metal,'hammer-pommel',bn);
  }else if(flask){
   const top=V(G.x+s*.40,G.y+.27,G.z),low=V(G.x+s*.30,G.y-.12,G.z);
   rod(V(G.x,G.y-.17,G.z),V(G.x,G.y+.24,G.z),.052,.052,metal,'flask-handle',bn);rod(V(G.x-s*.03,G.y+.235,G.z),top,.05,.042,metal,'flask-handle',bn);rod(V(G.x-s*.03,G.y-.165,G.z),low,.05,.042,metal,'flask-handle',bn);
   rod(V(to.x,to.y+.255,to.z),V(to.x,to.y+.305,to.z),.19,.19,metal,'flask-neck-ring',bn);
  }else if(daggers){
   for(let j=0;j<4;j++)rod(at(-.17+j*.085),at(-.125+j*.085),.066,.066,j%2?dark:hide,'dagger-wrap',bn);rod(at(-.36),at(-.29),.035,.075,metal,'dagger-pommel',bn);
  }
  info.contact[bn]=0;
 }
 // A V51 cape seam was left hanging in the air on the two heroes with short cloaks.
 if(id==='rogue'||id==='hx_thief')for(const o of [...obj.children])if(o.userData.art51Part&&Math.abs(o.position.y-.43)<.003&&Math.abs(o.position.z+.737)<.003)obj.remove(o);
 // 3. The two loose bars above the eyes become one fitted headband.
 if(id==='hx_thief'||id==='hx_gunner')for(const o of obj.children)if(o.isMesh&&!o.userData.arm38&&Math.abs(Math.abs(o.position.x)-.39)<.012&&Math.abs(o.position.y-2.208)<.012&&o.position.z>.78){
  const s=Math.sign(o.position.x),thief=id==='hx_thief';o.position.set(s*.375,thief?2.375:2.352,.775);o.scale.set(1.60,.62,.8);o.material=mat(thief?0x2b2436:0x5a3a28);o.geometry=o.geometry.clone();o.geometry.deleteAttribute('color');o.userData.skinTone51=o.userData.hairTone53=false;o.updateMatrixWorld(true);
  const g=new T.OctahedronGeometry(.5);if(s>0){const c=add('headband-crest',g,mat(trim,1),'head');c.position.set(0,thief?2.385:2.352,.845);c.scale.set(.20,.17,.09);const d=add('headband-stone',new T.OctahedronGeometry(.5),new T.MeshBasicMaterial({color:new T.Color(gem).convertSRGBToLinear()}),'head');d.position.set(0,thief?2.385:2.352,.89);d.scale.set(.10,.09,.05)}
  const side=add('headband-side',new T.BoxGeometry(.07,.075,1.02),mat(thief?0x2b2436:0x5a3a28),'head');side.position.set(s*.795,thief?2.375:2.352,.27);info.moved++
 }
 // 4. Hair volumes that give heroes with the same base cut their own silhouette from side and back.
 const locks=HAIR56[id];
 if(locks){
  const tone=new T.Color(0,0,0);let n=0;for(const o of obj.children)if(o.userData.component49==='hair'&&o.geometry?.attributes.color){const c=o.geometry.attributes.color;for(let j=0;j<c.count;j+=7){tone.r+=c.getX(j);tone.g+=c.getY(j);tone.b+=c.getZ(j);n++}}
  if(n)tone.multiplyScalar(1/n);else tone.set(obj.userData.hair49?.[0]||0x76301d).convertSRGBToLinear();
  for(const l of locks){
   if(typeof l==='string'){const [x,y,z,r]=l.slice(4).split(',').map(Number),o=add('hair-tie',new T.BoxGeometry(r*1.5,r*.5,r*1.5),mat(trim,1),'head');o.position.set(x,y,z);continue}
   const w=l[l.length-1],pts=l.slice(0,-1).map(p=>V(...p)),curve=new T.CatmullRomCurve3(pts),N=7,ring=[],pos=[],col=[];
   for(let j=0;j<=N;j++){const t=j/N,c=curve.getPoint(t),d=curve.getTangent(t),x=V(1,0,0).addScaledVector(d,-d.x).normalize(),y=d.clone().cross(x),r=w*(j===N?.03:(.72+.55*Math.sin(Math.PI*Math.min(1,t*1.15)))*(1-t*.42));
    ring.push([[1,0],[.55,.62],[-.55,.62],[-1,0],[-.55,-.62],[.55,-.62]].map(([a,b])=>c.clone().addScaledVector(x,a*r).addScaledVector(y,b*r*.85)))}
   const put=(p,f)=>{pos.push(p.x,p.y,p.z);col.push(Math.min(1,tone.r*f),Math.min(1,tone.g*f),Math.min(1,tone.b*f))};
   for(let j=0;j<N;j++)for(let q=0;q<6;q++){const r=(q+1)%6,f=(j?.86+.26*Math.sin(Math.PI*j/N):.74)*(q%2?.90:1.04);for(const p of [ring[j][q],ring[j][r],ring[j+1][r],ring[j][q],ring[j+1][r],ring[j+1][q]])put(p,f)}
   for(let q=1;q<5;q++)for(const p of [ring[0][0],ring[0][q+1],ring[0][q]])put(p,.7);
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();
   const o=add('hair-lock',g,mat(0xffffff),'head');o.userData.hairTone53=true;o.userData.component49='hair'
  }
 }
 obj.userData.grip56=hold[A]?hold[A].toArray():null;obj.userData.refine56=info;obj.updateMatrixWorld(true);return obj
}
// Equipment keeps its own swing from the rig, while its wrapped grip stays inside the fist.
const HOLD56_M=new THREE.Matrix4(),HOLD56_S=new THREE.Matrix4();
function cast56(v,s){ // During a cast the equipped weapon points at the sky instead of hanging behind the back.
 if(!v?.grip56||!(s?.skill>=0))return;const k=s.skill,e=x=>x*x*(3-2*x),c=k<.25?e(k/.25):k<.8?1:Math.max(0,1-e((k-.8)/.2));v.J.wrA.rotation.x+=2.45*c
}
function hold56(v){
 const q=v?.grip56;if(!q||!q.blade.parent)return;let n=q.blade.parent;HOLD56_M.identity();
 while(n&&n!==v.J.shA){n.updateMatrix();HOLD56_M.premultiply(n.matrix);n=n.parent}
 if(!n)return;HOLD56_S.copy(HOLD56_M).invert();q.blade.position.copy(q.local).applyMatrix4(HOLD56_S)
}
// Size of each equipped weapon against body height. Guns were scaled by their short side.
const LENGTH56={pistol:.44,rifle:.66};
// Portrait camera: step back or recentre only as far as wings, hats and weapons need.
function portraitFit56(v,H){
 const b=new THREE.Box3(),one=new THREE.Box3();v.t.updateMatrixWorld(true);
 v.g.traverse(o=>{if(!o.isMesh||!o.visible||!(o.userData.body38||o.userData.equipment55))return;one.setFromObject(o);if(!one.isEmpty()&&Number.isFinite(one.max.y))b.union(one)});
 let dist=2.51,cx=0,look=.52;
 if(!b.isEmpty()){
  cx=THREE.MathUtils.clamp((b.min.x+b.max.x)/2,-.09*H,.09*H);
  for(let j=0;j<4;j++){PCAM.position.set(cx,H*(look+.26),H*dist);PCAM.lookAt(cx,H*look,0);PCAM.updateMatrixWorld(true);let x=0,t=-9,l=9;for(let c=0;c<8;c++){const p=new THREE.Vector3(c&1?b.max.x:b.min.x,c&2?b.max.y:b.min.y,c&4?b.max.z:b.min.z).project(PCAM);x=Math.max(x,Math.abs(p.x));t=Math.max(t,p.y);l=Math.min(l,p.y)}
   look+=(t+l)/2*dist*.268;const need=Math.max(x,(t-l)/2)/.985;dist=THREE.MathUtils.clamp(dist*need,2.3,3.25)}
 }
 PCAM.position.set(cx,H*(look+.26),H*dist);PCAM.lookAt(cx,H*look,0)
}
