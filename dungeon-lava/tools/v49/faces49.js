// V49: sharper resting and fighting faces. Same head, same eye spacing; heavier lids and brows.
 if(!enemy&&!mask&&['smile','focus','attack','cast'].includes(mood)){
  const furious=mood==='attack'||mood==='cast',ur=UR49.findIndex(r=>r&&r.tint===tint),steady=mood==='focus';
  const tilt=(furious?.3:steady?.24:.17)+(ur===2?-.05:0),tall=furious?.15:ur===1?.115:ur===2?.176:.158;
  for(const s of [-1,1]){
   const x=s*.322,in_=-s*.012;
   box(x,.02,.246,tall+.012,black,tilt*s);
   box(x,-.008,.25,tall,ur===1?0x3a1710:white,tilt*s);
   box(x+in_,-.002,.15,tall+.012,black);
   box(x+in_,-.004,.118,tall-.012,tint);
   box(x+in_,-.03,.116,tall*.32,ur===1?0xffd98a:new THREE.Color(tint).lerp(new THREE.Color(0xffffff),.42).getHex());
   box(x+in_,.006,.052,tall*.66,black);
   box(x+in_-.036,.036,.034,.034,white);
   box(x,.088,.325,.05,black,tilt*s);                       // upper lid
   box(s*.478,.128,.082,.034,black,s*(tilt+.5));            // outer corner
   box(x,.176+(ur===3&&s>0&&!furious?.035:0),ur===1?.35:.312,ur===1?.078:furious?.062:.05,ur===1?0xb9b0a4:black,s*(tilt+.12));
   if(ur===2)for(let j=0;j<3;j++)box(s*(.43+.05*j),.12-.028*j,.075,.024,black,s*(.95-.3*j));
   box(s*.33,-.112,.13,.014,ur===1?0x7d4a34:0xc0745f,s*.12)
  }
  if(furious){
   box(0,-.262,.29,.112,lip);box(0,-.228,.246,.036,white);box(0,-.297,.15,.028,coral)
  }else if(ur===1){box(0,-.262,.25,.036,lip);both49(s=>box(s*.13,-.276,.05,.03,lip,-s*.5))}
  else if(ur===2){box(0,-.262,.15,.046,0xb8315f);box(0,-.254,.1,.014,0xffa9c4);both49(s=>box(s*.092,-.245,.052,.022,0x8f2349,s*.5))}
  else{
   box(-.01,-.256,.19,.034,lip,.05);box(.112,-.236,.07,.03,lip,.5);
   if(steady)box(0,-.29,.09,.014,0xb97a5e)
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));faces47.set(key,g);return g
 }
