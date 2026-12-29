// Inspect the binary envelope before parsing or exchanging the active avatar.
export const limit=32*1024*1024;
export function inspect(buf){
 if(!(buf instanceof ArrayBuffer)||buf.byteLength<24)throw Error('ไฟล์ GLB ไม่สมบูรณ์');
 if(buf.byteLength>limit)throw Error('ขนาดไฟล์เกิน 32 MB');
 const dv=new DataView(buf),u=i=>dv.getUint32(i,true);
 if(u(0)!==0x46546c67||u(4)!==2||u(8)!==buf.byteLength||u(16)!==0x4e4f534a||u(12)>buf.byteLength-20)throw Error('ใช้ไฟล์ GLB 2.0 ที่สมบูรณ์');
 const data=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,u(12))));
 if(!data.meshes?.length)throw Error('ไม่พบโมเดลในไฟล์');
 if(data.extensionsRequired?.some(k=>['KHR_draco_mesh_compression','EXT_meshopt_compression','KHR_texture_basisu'].includes(k)))throw Error('กรุณาส่งออก GLB โดยปิดการบีบอัด Draco, Meshopt และ KTX2');
 if([...(data.buffers||[]),...(data.images||[])].some(v=>v.uri&&!/^data:/i.test(v.uri)))throw Error('รวมไฟล์ภาพกับโมเดลไว้ใน GLB เดียวกัน');
 return data;
}
export function releaseAvatar(root){
 if(!root)return;
 const jobs=new Set();
 root.traverse(o=>{
  if(o.geometry)jobs.add(o.geometry);
  if(o.skeleton)jobs.add(o.skeleton);
  for(const m of [].concat(o.material||[])){
   jobs.add(m);
   for(const x of Object.values(m))if(x?.isTexture)jobs.add(x);
  }
 });
 for(const x of jobs){x.dispose?.();if(x.isTexture)x.image?.close?.()}
}
