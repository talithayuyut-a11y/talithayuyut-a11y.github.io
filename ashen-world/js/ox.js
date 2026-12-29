// ควายน้ำรุ่นปั้นละเอียด (chr/kwai.json) ใช้โครงเดินเดียวกับสัตว์หิมพานต์ โหลดเมื่อผู้เล่นเข้าใกล้
import * as T from './three.module.min.js';
import {load,Actor} from './chr.js';
import {Quad} from './rig.js';
import {terrainH} from './world.js';
const LG=['fr','fl','hr','hl'];
export function buffalo(calf){const g=new T.Group();if(calf)g.scale.setScalar(.62);g.userData={head:new T.Object3D(),legs:LG,calf,by:0,a0:null,tn:0};return g}
function wake(g){const U=g.userData;if(U.ld)return;U.ld=1;load('kwai').then(a=>{const A=new Actor(a,{sim:0});if(U.calf){A.B.horn_l.scale.setScalar(.10);A.B.horn_r.scale.setScalar(.10);A.B.head.scale.setScalar(1.16);A.B.ear_l.scale.setScalar(1.15);A.B.ear_r.scale.setScalar(1.15)}g.add(A.g);U.A=A;U.rig=new Quad(A);U.rig.s=1;if(U.calf)U.rig.style=[.88,1.12,1.76]}).catch(e=>{U.ld=0;console.warn('kwai',e)})}
// คืน true เมื่อไกลจนไม่ต้องขยับ
export function oxFar(g,p,k){const U=g.userData,d=g.position.distanceTo(p);if(!U.A){if(d<150)wake(g);return true}const s=g.scale.x;U.A.g.visible=d/k<430*s;if(!U.A.g.visible)return true;U.A.lod(d/k/s);U.sk=((U.sk||0)+1)&3;return d/k>90*s&&U.sk!=0}
export function ox(g,v,dt,t,idle){const U=g.userData;if(!U.A||!(dt>0))return;const s=g.scale.x,p=g.position,a=g.rotation.y,cy=Math.cos(a),sy=Math.sin(a);let d=U.a0==null?0:a-U.a0;d=Math.atan2(Math.sin(d),Math.cos(d));U.a0=a;U.tn+=((dt>0?d/dt:0)-U.tn)*(1-Math.exp(-8*dt));const S=U.S??={shut:1};S.v=v/s;S.turn=U.tn;S.idle=idle||v<.2;S.graze=1;S.gr=(x,z)=>{const X=p.x+(x*cy+z*sy)*s,Z=p.z+(-x*sy+z*cy)*s;return(terrainH(X,Z)-p.y)/s+Math.sin(g.rotation.x)*z};U.rig.update(dt,S);
 if(U.calf){U.A.B.head.rotation.z+=.045*Math.sin(t*2.6);U.A.B.tail3.rotation.z+=.21*Math.sin(t*4)}U.by=U.rig.by*s}
