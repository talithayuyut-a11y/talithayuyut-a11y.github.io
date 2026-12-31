// Static terrain fields only. Save data, quest flags and inventory stay separate.
import * as T from './three.module.min.js';
import {H,MW,COL,NRM,N,CELL,HALF,terrainH,buildData,ss} from './world.js';

export async function loadLand(progress) {
  let ready=false;
  if(typeof DecompressionStream==='function'){
    const abort=new AbortController();let timer;const arm=()=>{clearTimeout(timer);timer=setTimeout(()=>abort.abort(),30000)};arm();
    try{
      const response=await fetch('tex/land-3302.bin',{signal:abort.signal});
      if(!response.ok||!response.body)throw Error('Missing terrain');
      const reader=response.body.pipeThrough(new DecompressionStream('gzip')).getReader();
      const fields=[H,MW,COL,NRM].map(a=>new Uint8Array(a.buffer));
      let index=0,offset=0;
      while(true){
        const {value,done}=await reader.read();
        if(done)break;arm();
        let from=0;
        while(from<value.length){
          const field=fields[index];
          if(!field)throw Error('Unexpected terrain length');
          const size=Math.min(value.length-from,field.length-offset);
          field.set(value.subarray(from,from+size),offset);
          from+=size;offset+=size;
          if(offset===field.length){offset=0;progress(++index/4);}else progress((index+offset/field.length)/4);
        }
      }
      ready=index===4;
    }catch{abort.abort();}
    finally{clearTimeout(timer);}
  }
  if(!ready)await buildData(progress);
  // Grade the block after erosion, then match the visual surface to the collision plane.
  for(let j=592;j<615;j++)for(let i=464;i<514;i++){
    const k=j*N+i,x=i*CELL-HALF,z=j*CELL-HALF;
    const d=Math.max(Math.abs(x+70)-52,Math.abs(z-274)-15),w=1-ss(0,9,d);
    H[k]+=(11.5-H[k])*w;
    COL[4*k+3]*=ss(0,4,d);
  }
  for(let j=591;j<616;j++)for(let i=463;i<515;i++){
    const k=j*N+i,dx=(H[k-1]-H[k+1])/(2*CELL),dz=(H[k-N]-H[k+N])/(2*CELL);
    const a=127/Math.hypot(1,dx,dz);
    NRM[4*k]=a*dx;NRM[4*k+1]=a;NRM[4*k+2]=a*dz;
  }
}

// Preserve the procedural seed for every clump. Skip invisible geometry before
// it reaches the vertex shader. The wrap position matches nature.js.
const frustum=new T.Frustum(),matrix=new T.Matrix4(),dir=new T.Vector3();
const sphere=new T.Sphere(),last=new T.Vector3(Infinity,Infinity,Infinity),look=new T.Vector3();
let ratio=0,angle=0;
const fields=[];
export function groundCover(m,span,shift,grass=false) {
  if(!m)return;
  const attr=m.geometry.attributes.aO;
  if(!attr)return;
  attr.setUsage(T.DynamicDrawUsage);
  fields.push({m,attr,span,shift,grass,src:attr.array.slice()});
}
function density(x,z){
  const u=(x+HALF)/CELL,v=(z+HALF)/CELL;
  const i=Math.floor(u),j=Math.floor(v);
  if(i<0||j<0||i>=N-1||j>=N-1)return 1;
  const p=u-i,q=v-j,k=(j*N+i)*4+3,b=k+4*N;
  return ((1-q)*((1-p)*COL[k]+p*COL[k+4])+q*((1-p)*COL[b]+p*COL[b+4]))/255;
}
function clip({m,attr,span:S,shift,grass,src},p){
  const cx=p.x+dir.x*S*shift,cz=p.z+dir.z*S*shift;
  const r=grass?3.5:2.8,limit=(.5*S+1.5)**2,arr=attr.array;
  let n=0;
  for(let i=0;i<src.length;i+=4){
    const x=src[i]-S*(Math.floor((src[i]-cx)/S)+.5);
    const z=src[i+1]-S*(Math.floor((src[i+1]-cz)/S)+.5);
    if((x-cx)**2+(z-cz)**2>limit)continue;
    if(grass&&density(x,z)*1.05+.012<src[i+2])continue;
    const y=terrainH(x,z);
    sphere.center.set(x,y+.5,z);
    sphere.radius=r;
    if(!frustum.intersectsSphere(sphere))continue;
    arr[n++]=src[i];arr[n++]=src[i+1];arr[n++]=src[i+2];arr[n++]=src[i+3];
  }
  m.geometry.instanceCount=n/4;
  attr.clearUpdateRanges();
  if(n){attr.addUpdateRange(0,n);attr.needsUpdate=true;}
}
export function prepareCover(cam){
  cam.updateMatrixWorld();
  cam.getWorldDirection(dir);
  if(last.distanceToSquared(cam.position)<.09&&dir.dot(look)>.99989&&ratio===cam.aspect&&Math.abs(angle-cam.fov)<.2)return;
  last.copy(cam.position);look.copy(dir);angle=cam.fov;ratio=cam.aspect;
  matrix.copy(cam.projectionMatrix);
  matrix.elements[0]*=.89;matrix.elements[5]*=.89;
  frustum.setFromProjectionMatrix(matrix.multiply(cam.matrixWorldInverse));
  for(const field of fields)clip(field,cam.position);
}
