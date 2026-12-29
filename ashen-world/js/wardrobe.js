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
 let old={};
 h.setOutfit=raw=>{
  const v=clean(raw);
  if(old.dye!==v.dye)garment.material.color.setHex(styles[v.dye][1]);
  if(old.metal!==v.metal){
   const C=m.color.clone().setHex(styles[v.metal][2]).toArray(),color=geo.attributes.color;
   for(let i=0;i<color.count;i++)for(let j=0;j<3;j++)color.array[3*i+j]=base[3*i+j]*(geo.attributes.shine.getX(i)>0?1:C[j]);
   color.needsUpdate=true;
  }
  if(old.shoulders!==v.shoulders){
   sides.forEach((ids,b)=>{for(const i of ids)for(let k=0;k<3;k++){
    const q=3*i+k;p.array[q]=source[q]+(source[q]-pivots[b][k])*(v.shoulders/100-1);
   }});
   p.needsUpdate=true;
  }
  glow.value=v.power/100;crest.value=v.crest;mesh.visible=!!v.gear;old=v;
 };
 h.setOutfit(readStyle(h.name));
}
