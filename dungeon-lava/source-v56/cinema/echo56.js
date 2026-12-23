// V56 cinema: element colours in the right colour space, and an echo of the caster's own weapon.
const lin56=c=>new THREE.Color(c).convertSRGBToLinear();
function weaponGeo56(u){ // The weapon actually on screen: equipment first, then the sculpted original.
 const eq=u.vm?.grip56?.blade;let g=null;
 if(eq)g=eq.geometry.clone();
 else{let best=null;u.vm?.g.traverse(o=>{if(o.isMesh&&o.visible&&o.userData.arm38&&o.userData.body38&&(!best||o.geometry.attributes.position.count>best.geometry.attributes.position.count))best=o});if(best)g=best.geometry.clone()}
 if(!g)return null;
 const p=g.attributes.position;let mx=0,my=0;for(let i=0;i<p.count;i++){mx+=p.getX(i);my+=p.getY(i)}mx/=p.count;my/=p.count;
 let xx=0,xy=0,yy=0;for(let i=0;i<p.count;i++){const x=p.getX(i)-mx,y=p.getY(i)-my;xx+=x*x;xy+=x*y;yy+=y*y}
 g.rotateZ(Math.PI/2-.5*Math.atan2(2*xy,xx-yy));g.computeBoundingBox();const c=g.boundingBox.getCenter(new THREE.Vector3()),s=g.boundingBox.getSize(new THREE.Vector3());
 g.translate(-c.x,-c.y,-c.z);g.scale(1/Math.max(s.x,s.y,s.z),1/Math.max(s.x,s.y,s.z),1/Math.max(s.x,s.y,s.z));
 // Heavy end up, so a raised weapon reads the right way round.
 let up=0;const q=g.attributes.position;for(let i=0;i<q.count;i++)up+=q.getY(i)>0?1:-1;if(up<0)g.rotateZ(Math.PI);
 for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k);return g
}
function echoStart56(r){
 if(!r.hero||r.ur||!S.gfx.fx||!r.stage)return;const g=weaponGeo56(r.u);if(!g)return;
 g.computeBoundingBox();const z=g.boundingBox.getSize(new THREE.Vector3()),bulk=z.x*z.z>.12,n=bulk?3:(r.mode==='skill'?3:7)-(S.gfx.q===0&&r.mode!=='skill'?2:0),m=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({color:lin56(r.C[0]),transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}),n);
 m.name='V56 weapon echo';m.frustumCulled=false;for(let i=0;i<n;i++)m.setColorAt(i,new THREE.Color(1,1,1).lerp(new THREE.Color(.45,.45,.45),Math.abs(i-(n-1)/2)/n));
 r.stage.add(m);r.echo56={m,n,bulk,o:new THREE.Object3D(),support:r.support54||(r.pat==='holy')}
}
function echoStep56(r){
 const e=r.echo56;if(!e)return;const {m,n,o}=e,a=r.age,stage=r.stage.position,H=Math.max(1.3,r.u.vm?.h||1.9),size=H*(r.mode==='skill'?.62:.88)*(e.bulk?.55:1),rise=cineSmooth53(a/(r.launch*.75)),fade=1-cineSmooth53((a-r.impact-.30)/.55);
 const p=r.u.root.position.clone().sub(stage),q=r.target.clone().sub(stage),side=new THREE.Vector3(-r.dir.z,0,r.dir.x),mid=(n-1)/2,up=new THREE.Vector3(0,1,0),v=new THREE.Vector3();
 for(let i=0;i<n;i++){
  const f=i-mid,spread=mid?f/mid:0,home=p.clone().addScaledVector(r.dir,-.55*H).addScaledVector(side,f*H*(r.mode==='skill'?.62:.40));home.y+=H*(1.12-.26*spread*spread)+.06*Math.sin(a*4+i);
  const lean=v.copy(up).addScaledVector(side,spread*.62).normalize().clone();
  if(e.support){const w=a*1.5+i*Math.PI*2/n;o.position.set(p.x+Math.cos(w)*H*.85,p.y+H*(.55+.12*Math.sin(a*3+i)),p.z+Math.sin(w)*H*.85);o.quaternion.setFromUnitVectors(up,up)}
  else{
   const lead=Math.min(.09,(r.impact-r.launch)*.35),k=cineSmooth53((a-r.launch-lead*(i/Math.max(1,n-1)))/Math.max(.08,r.impact-r.launch-lead)),w=i*2.399963,end=q.clone();end.x+=Math.cos(w)*H*.24;end.z+=Math.sin(w)*H*.24;end.y+=H*.30;
   o.position.lerpVectors(home,end,k);o.position.y+=Math.sin(Math.PI*k)*H*.45;
   const aim=end.clone().sub(home).normalize().lerp(new THREE.Vector3(Math.cos(w)*-.35,-1,Math.sin(w)*-.35).normalize(),k).normalize();
   o.quaternion.setFromUnitVectors(up,lean).slerp(new THREE.Quaternion().setFromUnitVectors(up,aim),cineSmooth53((a-r.launch+.12)/.2))
  }
  o.scale.setScalar(size*(.35+.65*rise));o.updateMatrix();m.setMatrixAt(i,o.matrix)
 }
 m.instanceMatrix.needsUpdate=true;m.material.opacity=(e.bulk?.2:.62)*rise*Math.max(0,fade);m.visible=m.material.opacity>.01
}
