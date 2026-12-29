// Cosmetics never touch progression or the shared character geometry.
export const styles=[
 ['เดิม',0xffffff,0xffffff],['เถ้าดำ',0x8993a6,0xcbd2e8],['ทับทิม',0xff6572,0xffbc90],
 ['คราม',0x789dff,0x9ee7ff],['หยก',0x7cdeb0,0xc7ffe6],['อำพัน',0xffbd62,0xffd581],
 ['ม่วง',0xc18aff,0xe4b4ff]
];
export const roster=['kael','vex','nyx','mekha','krieng'];
const slot=n=>'ashen.outfit.v1.'+n;
const ranges={dye:[0,6,0],metal:[0,6,0],power:[0,200,100],shoulders:[80,120,100],gear:[0,1,1],crest:[0,1,1]};
export function clean(raw){
 const out={};
 for(const [k,[min,max,v]] of Object.entries(ranges)){
  const x=raw?.[k];out[k]=Number.isInteger(x)&&x>=min&&x<=max?x:v;
 }
 return out;
}
export function readStyle(n){
 try{return clean(JSON.parse(localStorage.getItem(slot(n))))}catch{return clean()}
}
export function saveStyle(n,v){
 if(!roster.includes(n))throw Error('unknown hero');
 localStorage.setItem(slot(n),JSON.stringify(clean(v)));
}
export function wireStyle(h,mesh,groups){
 const m=mesh.material,geo=mesh.geometry,p=geo.attributes.position;
 const source=new Float32Array(p.array),base=new Float32Array(geo.attributes.color.array);
 const garment=h.parts.clo||h.parts.gar;
 const glow={value:1},crest={value:1};
 h.outfitUniforms={glow,crest};
 // Separate vertices are used for each plate. Scale each shoulder assembly
 // around its own centre, preserving the arm sockets and joint transforms.
 const sides=[[],[]];
 for(const [first,end,b] of groups)if(/^(upperarm|clavicle)_/.test(b)){
  const dst=sides[+b.endsWith('_l')];for(let i=first;i<end;i++)dst.push(i);
 }
 const pivots=sides.map(ids=>{
  const sum=[0,0,0];for(const i of ids)for(let k=0;k<3;k++)sum[k]+=source[i*3+k]/ids.length;
  return sum;
 });
 // Baked shoulder pieces and weapons live in the hero file. They follow the same sliders.
 const forged=[];
 for(const k of['rf','rfw']){
  const g=h.parts[k]?.geometry;if(!g||!g.attributes.color)continue;
  const A=g.attributes,src=g.userData.src??=new Float32Array(A.position.array),on=[[],[]],all=[];
  for(let i=0;i<A.position.count;i++){
   if(k==='rfw'){all.push(i);continue}
   const w=A.skinWeight,b=A.skinIndex;let q=0;for(let j=1;j<4;j++)if(w.getComponent(i,j)>w.getComponent(i,q))q=j;
   const n=h.list[b.getComponent(i,q)].name;if(/^(upperarm|clavicle)_/.test(n)){on[+n.endsWith('_l')].push(i);all.push(i)}
  }
  const mid=on.map(ids=>{const c=[0,0,0];for(const i of ids)for(let j=0;j<3;j++)c[j]+=src[i*3+j]/ids.length;return c});
  forged.push({finish:g.userData.finish,A,src,on,all,mid});
 }
 let old={};
 h.setOutfit=raw=>{
  const v=clean(raw);
  if(old.dye!==v.dye)garment.material.color.setHex(styles[v.dye][1]);
  if(old.metal!==v.metal){
   const C=m.color.clone().setHex(styles[v.metal][2]).toArray(),color=geo.attributes.color;
   for(let i=0;i<color.count;i++)for(let j=0;j<3;j++)color.array[3*i+j]=base[3*i+j]*(geo.attributes.shine.getX(i)>0?1:C[j]);
   color.needsUpdate=true;
   for(const f of forged){const c=f.A.color;for(const i of f.all)for(let j=0;j<3;j++)c.array[i*3+j]=C[j]*(f.finish?.[i*3+j]??1);c.needsUpdate=true}
  }
  if(old.shoulders!==v.shoulders){
   sides.forEach((ids,b)=>{for(const i of ids)for(let k=0;k<3;k++){
    const q=3*i+k;p.array[q]=source[q]+(source[q]-pivots[b][k])*(v.shoulders/100-1);
   }});
   p.needsUpdate=true;
   for(const f of forged){const q=f.A.position;f.on.forEach((ids,b)=>{for(const i of ids)for(let k=0;k<3;k++)q.array[3*i+k]=f.src[3*i+k]+(f.src[3*i+k]-f.mid[b][k])*(v.shoulders/100-1)});q.needsUpdate=true}
  }
  glow.value=v.power/100;if(h.uP)h.uP.value=glow.value;crest.value=v.crest;mesh.visible=!!v.gear;old=v;
 };
 h.setOutfit(readStyle(h.name));
}
