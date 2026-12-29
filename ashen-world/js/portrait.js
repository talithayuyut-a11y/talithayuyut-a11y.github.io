// Bind-space landmarks in metres. Jaw width, cheek projection, chin and bridge in mm.
const presets={
 kael:[.003,1.664,.095,5,2,4,2],
 vex:[-.016,1.596,.055,-5,2,3,4],
 nyx:[-.006,1.576,.088,-3.8,2.6,1.6,-1],
 mekha:[-.010,1.665,.098,-2,3.2,2.4,2],
 krieng:[.001,1.643,.088,4,1.4,3.5,1.8]
};
export function portrait(name,geos,bones,strength=1,override){
 const cfg=presets[name];if(!Array.isArray(cfg))return;
 let [cx,cy,front,jaw,cheek,chin,nose]=cfg;let v=override; if(v===undefined)try{v=JSON.parse(localStorage.getItem("ashenFace2."+name))}catch{}
 if(!Array.isArray(v)||![4,12].includes(v.length)||!v.every(x=>Number.isFinite(x)&&Math.abs(x)<=6)||!v.some(Boolean))return;
 [jaw,cheek,chin,nose]=v;
 const [width=0,length=0,wing=0,tip=0,mouth=0,level=0,lip=0,taper=0]=v.slice(4);
 const mask=name==='kael'||name==='vex',head=bones.findIndex(b=>b.n==='head');
 const bell=t=>Math.exp(-t*t),fade=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
 for(const [part,g] of geos){
 if(part!==(mask?'rf':'face')||g.userData.portrait)continue;
 const {position:p,skinIndex:j,skinWeight:w}=g.attributes;
 for(let i=0;i<p.count;i++){
 if(mask&&(head<0||j.getX(i)!==head))continue;
 const x=p.getX(i)-cx,y=p.getY(i)-cy,z=p.getZ(i),a=Math.abs(x);
 const k=.001*strength*fade((z-front)/.044)*fade((.099-a)/.033)*fade((y+.126)/.032)*fade((.048-y)/.025)*(mask?fade((w.getX(i)*255-100)/145):1);
 if(!k)continue;
 const lower=bell((y+.064)/.038),side=bell((a-.052)/.027),mid=bell(x/.032);
 const sign=Math.tanh(x/.012),malar=side*bell(y/.032),oral=bell((y+.036)/.019),center=bell(x/.036),end=bell((y+.082)/.024);
 const dx=jaw*lower*Math.tanh(x/.036)+sign*(width*malar*.72+wing*.58*bell((a-.016)/.011)*bell((y+.004)/.013)+mouth*.62*oral*bell((a-.024)/.018)+taper*.78*end*bell((a-.029)/.021));
 const dy=-.38*chin*mid*lower-length*end*center*.75+tip*.52*bell(y/.017)*bell(x/.019)+level*.55*oral*center;
 const dz=lip*.64*oral*center+cheek*side*bell((y-.002)/.022)+chin*mid*bell((y+.084)/.024)+nose*bell(x/.014)*bell((y-.008)/.031);
 p.setXYZ(i,cx+x+k*dx,p.getY(i)+k*dy,z+k*dz);
 }
 p.needsUpdate=true;g.computeTangents();g.userData.portrait=true;
 }
}
