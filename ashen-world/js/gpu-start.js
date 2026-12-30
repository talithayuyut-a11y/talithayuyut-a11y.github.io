// Ashen World: start the real WebGL 2 renderer without forcing one GPU preference.
// The game uses texture arrays and GLSL3, so a WebGL1 canvas is not a valid fallback.
export function startWebGL2(canvas,Renderer,{mobile=false,safe=false,onFailure=()=>{}}={}){
  if(!canvas||typeof canvas.getContext!=='function')throw new Error('WebGL2 canvas unavailable');
  const preferences=safe?['low-power','default','high-performance']:
    mobile?['default','low-power','high-performance']:['high-performance','default','low-power'];
  const attrs={alpha:true,depth:true,stencil:true,antialias:false,premultipliedAlpha:true,preserveDrawingBuffer:false,failIfMajorPerformanceCaveat:false};
  let last;
  for(const powerPreference of preferences){
    try{
      const context=canvas.getContext('webgl2',{...attrs,powerPreference});
      if(!context||context.isContextLost?.()){last=new Error('WebGL2 unavailable');continue}
      // Do not create a second context. Renderer owns the one obtained above.
      return new Renderer({canvas,context,antialias:false,powerPreference});
    }catch(error){last=error}
  }
  onFailure(last);throw last||new Error('WebGL2 unavailable');
}
