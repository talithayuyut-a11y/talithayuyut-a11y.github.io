/* Dungeon Lava V30 visual quality controller.
   Opt-in: call window.NomadVisualV30.attach(renderer, resize) after renderer creation.
   Designed for Three.js r128; never mutates game/save state. */
(function(){
  'use strict';
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  function attach(renderer,onResize){
    if(!renderer||typeof renderer.setPixelRatio!=='function')return ()=>{};
    const mobile=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches;
    const cap=mobile?1:1.25;
    const floor=mobile?.8:1;
    const native=typeof devicePixelRatio==='number'?devicePixelRatio:1;
    let dpr=Math.min(native,cap),frames=0,last=0,active=true,raf=0;
    renderer.setPixelRatio(dpr);
    if(mobile && renderer.shadowMap)renderer.shadowMap.enabled=false;
    // Limit expensive 3D draws without changing the game clock or save timers.
    const interval=1000/(mobile?30:60);
    let nextDraw=0;
    // Dark fantasy grade. Apply to the actual scene every frame, without
    // permanently modifying the game's dynamic daylight, fog or light values.
    const originalRender=renderer.render;
    const darkRender=function(scene,camera){
      if(document.hidden)return;
      const now=performance.now();
      if(now+0.6<nextDraw)return;
      nextDraw=Math.max(nextDraw+interval,now+interval*.5);
      const oldExposure=renderer.toneMappingExposure;
      const bg=scene&&scene.background&&scene.background.isColor?scene.background:null;
      const fog=scene&&scene.fog&&scene.fog.color?scene.fog.color:null;
      const bgOld=bg?bg.clone():null,fogOld=fog?fog.clone():null;
      const lights=[];
      if(scene&&scene.children)scene.children.forEach(o=>{
        if(o.isHemisphereLight||o.isAmbientLight||o.isDirectionalLight){
          lights.push([o,o.intensity]);o.intensity*=o.isDirectionalLight?.65:.54;
        }
      });
      try{
        renderer.toneMappingExposure=oldExposure*.77;
        if(bg)bg.multiplyScalar(.42);
        if(fog)fog.multiplyScalar(.52);
        return originalRender.call(renderer,scene,camera);
      }finally{
        renderer.toneMappingExposure=oldExposure;
        if(bg)bg.copy(bgOld);
        if(fog)fog.copy(fogOld);
        for(const [o,v] of lights)o.intensity=v;
      }
    };
    renderer.render=darkRender;
    if(typeof THREE!=='undefined'&&THREE.sRGBEncoding!==undefined)renderer.outputEncoding=THREE.sRGBEncoding;
    const tick=(time)=>{
      if(!active)return;
      if(document.hidden){last=0;frames=0;}
      else if(!last)last=time;
      frames++;
      const elapsed=time-last;
      if(last && elapsed>=4500){
        const fps=frames*1000/elapsed;
        const next=clamp(dpr+(fps<28?-.15:fps>52?.1:0),floor,Math.min(native,cap));
        if(Math.abs(next-dpr)>.04){
          dpr=next;renderer.setPixelRatio(dpr);
          if(typeof onResize==='function')onResize();
        }
        last=time;frames=0;
      }
      raf=requestAnimationFrame(tick);
    };
    raf=requestAnimationFrame(tick);
    return ()=>{active=false;cancelAnimationFrame(raf);renderer.render=originalRender;};
  }
  window.NomadVisualV30={attach};
})();