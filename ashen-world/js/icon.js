// ไอคอนปั้น 3 มิติทั้งชุด รวมอยู่ในแผ่นเดียว ui/ic.webp (8 x 6 ช่อง)
export const IK='a_kael a_vex a_nyx a_mekha a_krieng s_kael s_vex s_nyx s_mekha s_krieng u_kael u_vex u_nyx u_mekha u_krieng dge jump kite run pot soul feather sun gear scroll skull bell fire chedi hammer amulet flask r_flag r_lamp r_fang r_stone r_pearl r_bag r_coal r_lantern r_ore naga oath close done hand'.split(' '),IX={};IK.forEach((k,i)=>IX[k]=i);
const C=8,R=6;
export function ico(e,k){if(!e||e._k===k||IX[k]==null)return;e._k=k;const i=IX[k];e.style.backgroundPosition=`${i%C/(C-1)*100}% ${(i/C|0)/(R-1)*100}%`}
export const mk=(k,c)=>{const e=document.createElement('i');e.className='ico'+(c?' '+c:'');e.setAttribute('aria-hidden','true');ico(e,k);return e};
export const dress=r=>r.querySelectorAll('.ico[data-i]').forEach(e=>ico(e,e.dataset.i));
const im=new Image();im.src='ui/ic.webp';
// วาดลงแผนที่: จานเข้มขอบสี แล้ววางไอคอน (rot = มุมที่แผนที่หมุนอยู่)
export function pin(x,X,Y,r,k,col,rot=0){x.save();x.translate(X,Y);if(rot)x.rotate(rot);x.beginPath();x.arc(0,0,r,0,6.2832);x.fillStyle='#0d0a0ae0';x.fill();x.lineWidth=Math.max(.5,r*.13);x.strokeStyle=col;x.stroke();if(im.complete&&im.naturalWidth){const i=IX[k],s=im.naturalWidth/C,q=r*.94;x.drawImage(im,i%C*s,(i/C|0)*s,s,s,-q,-q,q*2,q*2)}x.restore()}
