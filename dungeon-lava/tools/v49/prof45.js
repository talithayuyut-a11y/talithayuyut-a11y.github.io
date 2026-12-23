window.testWeapons45=()=>{
 const stats={},u=heroes[0],old=S.heroes[u.i].ew,q=S.gfx.q,fx=S.gfx.fx;
 S.gfx.q=2;S.gfx.fx=1;
 try{
 let sig=new Set(),p=u.pos.clone();p.x+=2;
 const test=(mob,mode)=>{
   update45(9);cast45(mob,p,mode);
   let f=pool45.find(x=>x.obj.visible);
   if(!f)throw Error('No effect '+mob.kind+' '+mode);
   let snap=[];
   for(let j=0;j<9;j++){
    update45(f.dur*.1);
    let a=f.a.array.slice(0,f.obj.geometry.drawRange.count*3);
    if(!a.length||!a.every(Number.isFinite))throw Error('Broken effect '+f.id);
    if(j===3)snap.push(...a)
   }
   sig.add(snap.join(','))
 };
 for(let key of blades45){
  let g=weaponGeo29(key);
  if(!g.attributes.position.array.every(Number.isFinite))throw Error(key);
  S.heroes[u.i].ew=key;weaponVisual29(u);
  if(!u.vm.bound39?.length)throw Error('not attached '+key);
  test(u,0)
 }
 stats.weapons=sig.size;
 for(let kind of HIDS){test({...u,kind},1);test({...u,kind},2)}
 stats.heroes=HIDS.length;stats.total=sig.size;
 const bosses=Object.keys(ULT).filter(BIG);
 for(let kind of bosses)test({...u,kind,side:'m'},2);
 stats.boss= bosses.length;stats.all=sig.size;
 for(let j=0;j<50;j++)cast45(u,p,2);stats.limit=pool45.length;
 S.gfx.fx=0;update45(.05);if(pool45.some(f=>f.obj.visible))throw Error('cleanup');
 return stats
 }finally{S.gfx.fx=fx;S.gfx.q=q;S.heroes[u.i].ew=old;weaponVisual29(u)}
};

