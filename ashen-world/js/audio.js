// เสียงสังเคราะห์ล้วน: ลม ทะเล ระนาด ระฆัง
let A,master,windG,windF,seaG,rainG,rainH,mus,on=true;const FQ=n=>261.6*2**(n/7); // เสียงไทย 7 ขั้นเท่า
function nb(){const b=A.createBuffer(1,A.sampleRate*3,A.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=l*.96+(Math.random()*2-1)*.2;d[i]=l}return b}
export function start(v){on=v;if(A){A.resume();return}try{A=new(window.AudioContext||window.webkitAudioContext)()}catch{return}
  master=A.createGain();master.gain.value=on?.8:0;
  // รวมเสียง: คอมเพรสเซอร์นุ่ม -> ลิมิตเตอร์ -> ตัดยอดนุ่ม (ศัตรูโดนพร้อมกันหลายตัวก็ไม่แตก)
  const c=A.createDynamicsCompressor();c.threshold.value=-20;c.knee.value=10;c.ratio.value=4;c.attack.value=.004;c.release.value=.25;const l=A.createDynamicsCompressor();l.threshold.value=-3;l.knee.value=0;l.ratio.value=20;l.attack.value=.001;l.release.value=.12;const sc=A.createWaveShaper(),cv=new Float32Array(1025);for(let i=0;i<1025;i++){const x=i/512-1,a=Math.abs(x);cv[i]=a<.7?x:Math.sign(x)*(.7+.3*Math.tanh((a-.7)/.3))}sc.curve=cv;master.connect(c);c.connect(l);l.connect(sc);sc.connect(A.destination);
  const buf=nb(),mk=(t,f)=>{const s=A.createBufferSource();s.buffer=buf;s.loop=true;const q=A.createBiquadFilter();q.type=t;q.frequency.value=f;const g=A.createGain();g.gain.value=0;s.connect(q);q.connect(g);g.connect(master);s.start(Math.random()*0);return[q,g]};
  [windF,windG]=mk('bandpass',420);seaG=mk('lowpass',300)[1];rainG=mk('highpass',2400)[1];rainH=mk('bandpass',900)[1];
  mus=A.createGain();mus.gain.value=.5;const d=A.createDelay(1);d.delayTime.value=.36;const fb=A.createGain();fb.gain.value=.36;mus.connect(master);mus.connect(d);d.connect(fb);fb.connect(d);fb.connect(master);step()}
// เสียงสกิล (nomad-sfx) ใช้บริบทเดียวกันและผ่านสายรวมเดียวกัน: ปิดเสียงพร้อมกันและไม่ดังทับจนแตก
export const ctx=()=>A,bus=()=>master;
// พักเสียงตอนสลับแอป และปลุกกลับตอนแตะจอ (iPhone หยุดเสียงเองหลังมีสายเข้า)
export function vis(h){if(!A)return;if(h){if(A.state=='running')A.suspend().catch(()=>{})}else if(A.state!='running'&&A.state!='closed')A.resume().catch(()=>{})}
export function mute(v){on=!v;if(master)master.gain.linearRampToValueAtTime(on?.8:0,A.currentTime+.2)}
export function ambient(speed,sea,t){if(!A)return;const n=A.currentTime;windG.gain.setTargetAtTime(Math.min(.03+speed*.016,.6),n,.2);windF.frequency.setTargetAtTime(300+speed*30,n,.2);seaG.gain.setTargetAtTime(sea*(.3+.16*Math.sin(t*.7)),n,.3)}
// ฝนและฟ้าร้อง
let rw=-1;export function rain(w){if(!A||Math.abs(w-rw)<.01&&w>0||w===rw)return;rw=w;const n=A.currentTime;rainG.gain.setTargetAtTime(w*1.5,n,.6);rainH.gain.setTargetAtTime(w*.16,n,.6)}
export function thunder(){if(!A||!on)return;const t=A.currentTime+.5+Math.random()*1.6;thump(70,24,2.6,.42,'sine',t);hiss(420,60,2.8,2.2,.5,'lowpass',t);hiss(900,90,1.1,1.1,.6,'lowpass',t+.15)}
function wood(n,v,t=A.currentTime){const f=FQ(n);for(const[m,a,d]of[[1,1,.55],[3.9,.24,.12],[9.2,.08,.05]]){const o=A.createOscillator(),g=A.createGain();o.frequency.value=f*m;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*a,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(mus);o.start(t);o.stop(t+d+.05)}}
export function gong(n=-7,v=.3){if(!A)return;const t=A.currentTime;for(const[m,a,d]of[[1,1,4],[2.01,.5,3],[2.76,.35,2.2],[5.4,.16,1.2]]){const o=A.createOscillator(),g=A.createGain();o.frequency.value=FQ(n)*m;g.gain.setValueAtTime(v*a,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(mus);o.start(t);o.stop(t+d)}}
export function sfx(k){if(!A)return;const t=A.currentTime;if(k=='pick')[4,7,9,11].forEach((n,i)=>wood(n,.11,t+i*.07));else if(k=='ok')[0,2,4,7,9].forEach((n,i)=>wood(n,.11,t+i*.1));else if(k=='bad')[-3,-6].forEach((n,i)=>wood(n,.12,t+i*.14));else if(k=='ring')[7,11].forEach((n,i)=>wood(n,.16,t+i*.05));else if(k=='tap')wood(4,.1);
  else if(k=='open'||k=='jump'){const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=nb();f.type='bandpass';f.frequency.setValueAtTime(k=='open'?300:700,t);f.frequency.exponentialRampToValueAtTime(k=='open'?1600:300,t+.25);g.gain.setValueAtTime(k=='open'?.9:.25,t);g.gain.exponentialRampToValueAtTime(.001,t+.32);s.connect(f);f.connect(g);g.connect(master);s.start(t);s.stop(t+.35)}}
let last=4,mood=0;export function setMood(m){mood=m}
function step(){const S=[0,1,2,4,5,7,8,9,11];const go=()=>{if(A.state=='running'&&!document.hidden){if(Math.random()<.62+mood*.2){last=Math.max(0,Math.min(8,last+(Math.random()*5|0)-2));wood(S[last]-(Math.random()<.25?7:0),.07+Math.random()*.05);if(Math.random()<.22)wood(S[last]+7,.04,A.currentTime+.12)}if(Math.random()<.05)gong([-14,-10,-7][Math.random()*3|0],.05)}setTimeout(go,[300,300,600,900][Math.random()*4|0]*(1-mood*.25))};go()}

// ---------- เสียงต่อสู้ ----------
let nz;const N=()=>nz??=nb();
function thump(f0,f1,d,v,type='sine',t=A.currentTime){const o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.02)}
function hiss(f0,f1,d,v,q=1,type='bandpass',t=A.currentTime){const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=N();f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+d*.25);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(g);g.connect(master);s.start(t,Math.random()*2);s.stop(t+d+.05)}
// เสียงชนิดเดียวกันที่ซ้อนกันใน 50 มิลลิวินาที: ดังได้ 4 เสียง ค่อยๆ เบาลง ที่เหลือข้าม
const VC={};
export function hit(k,v=1){if(!A||!on||!(v>.004))return;{const n=A.currentTime,c=VC[k]??={t:-1,n:0};if(n-c.t<.05){if(++c.n>=4)return;v*=[1,.7,.5,.38][c.n]}else{c.t=n;c.n=0}}const rp=.9+Math.random()*.2;if(k=='swing')hiss(500*rp,2600*rp,.2,1.2*v,1.4);
else if(k=='hit'){thump(190*rp,46,.16,1*v);hiss(3800*rp,500,.12,2.6*v,.7);thump(1400+Math.random()*500,700,.09,.10*v,'triangle')}else if(k=='big'){thump(110*rp,28,.6,.62*v);hiss(6000,1800,.06,1.2*v,.8);hiss(1800,90,.55,1.8*v,.5,'lowpass')}else if(k=='shot'){thump(320,60,.12,.5*v,'square');hiss(5200,700,.16,1.6*v,.6)}else if(k=='bolt'){hiss(1500,5200,.13,2.4*v,2);thump(520,180,.09,.32*v,'triangle')}else if(k=='hurt'){thump(150,60,.22,.6*v,'sawtooth');hiss(900,200,.2,1.8*v,.8)}else if(k=='roar'){for(const m of[1,1.5,.51])thump(118*m*v,52*m*v,1.25,.26,'sawtooth');hiss(620,140,1.2,3,1.1)}else if(k=='die'){thump(90,24,1.1,.7*v);hiss(1200,70,1.2,2.4*v,.6)}else if(k=='dodge')hiss(380,1700,.22,.75,1.1);else if(k=='drink')[0,1,2].forEach(i=>thump(300+i*90,480+i*90,.12,.1,'sine',A.currentTime+i*.11))}
// เสียงเท้าเบาๆ (ตึบ + ครืดเล็กน้อย) v 0..1 ตามความเร็ว
export function foot(v=.5){if(!A||!on)return;const rp=.85+Math.random()*.3;hiss(420*rp,110,.08,.2*v,.7,'lowpass');hiss(2400*rp,1300,.05,.055*v,1.2)}
let boss=0,bt=0;export function setBoss(v){if(v&&!boss&&A){boss=v;const go=()=>{if(!boss)return;if(A.state=='running'&&on&&!document.hidden){const b=bt++%16;if([0,3,6,8,10,14].includes(b))thump(b%8?92:74,30,.32,b%8?.32:.55);if(b%4==2)hiss(7000,4200,.05,.5,.6,'highpass');if(b==0||b==8){const f=[55,51.9,46.2,49][(bt/16|0)%4];for(const m of[1,1.498,2.01])thump(f*m,f*m*.992,2.1,.075,'sawtooth')}if(b%2==0&&Math.random()<.5)wood([0,1,4,5,7][Math.random()*5|0]-7,.10)}setTimeout(go,150)};go()}else boss=v}

// ---------- เสียงคัทซีน ----------
function brass(f,t,d,v){for(const[m,a]of[[1,1],[1.003,.8],[2.005,.45],[3.01,.2],[.5,.7]]){const o=A.createOscillator(),g=A.createGain(),q=A.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(f*m*.985,t);o.frequency.linearRampToValueAtTime(f*m,t+.12);q.type='lowpass';q.frequency.setValueAtTime(120,t);q.frequency.exponentialRampToValueAtTime(1500,t+.16);q.frequency.exponentialRampToValueAtTime(160,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v*a,t+.05);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(q);q.connect(g);g.connect(master);o.start(t);o.stop(t+d+.05)}}
export function cue(k){if(!A||!on||A.state!='running')return;const t=A.currentTime;
  if(k=='sting'){hiss(180,5200,.95,1.3,1.2,'bandpass',t);for(const m of[1,1.06,1.5])thump(210*m,640*m,.95,.05,'sawtooth',t);thump(60,30,.5,.5,'sine',t)}
  else if(k=='ult'){thump(74,22,1.6,.85,'sine',t);brass(49,t,1.7,.17);brass(73.4,t+.02,1.5,.09);hiss(3200,70,1.5,2.2,.5,'lowpass',t);gong(-14,.3)}
  else if(k=='drop'){thump(120,26,.7,.6,'sine',t);hiss(5200,300,.4,1.2,.7,'bandpass',t)}
  else if(k=='page'){gong(-14,.16);wood(0,.12);wood(4,.10,t+.16);wood(7,.09,t+.34)}
  else if(k=='logo'){thump(58,20,2.6,.9,'sine',t);brass(43.65,t,3.2,.16);brass(65.4,t+.04,3,.1);brass(87.3,t+.08,2.8,.07);gong(-14,.35);gong(-7,.2);hiss(7000,140,2.6,1.6,.5,'lowpass',t)}}
// ดนตรีเล่าเรื่อง: เสียงทุ้มยืนพื้น + ระนาดห่าง ๆ · m 0 สงบ 1 มืด 2 ศึก
let sco=null;
export function score(m){if(m==null){if(sco){const s=sco;sco=null;s.g.gain.setTargetAtTime(.0001,A.currentTime,.8);setTimeout(()=>{s.o.forEach(o=>{try{o.stop()}catch{}});s.g.disconnect()},4000);clearTimeout(s.t)}return}if(!A||!on)return;
  if(!sco){const g=A.createGain(),q=A.createBiquadFilter();g.gain.value=.0001;q.type='lowpass';q.frequency.value=240;q.connect(g);g.connect(master);const o=[55,55.3,82.4,110.2,27.5].map((f,i)=>{const x=A.createOscillator(),k=A.createGain();x.type=i==4?'sine':'sawtooth';x.frequency.value=f;k.gain.value=[.10,.10,.06,.045,.22][i];x.connect(k);k.connect(q);x.start();return x});sco={g,q,o,m,n:0};
    const go=()=>{const s=sco;if(!s)return;if(A.state=='running'){const n=s.n++,M=s.m,S=M?[0,1,3,4,7,8]:[0,2,4,5,7,9,11];if(M<2&&n%3==0)wood(S[Math.random()*S.length|0]-(M?7:0),.10);if(M<2&&n%12==0)gong(M?-14:-7,.10);if(M==2){thump(n%4?78:96,28,.4,n%4?.28:.5);if(n%8==0)brass([49,46.2,55,41.2][(n/8|0)%4],A.currentTime,2.2,.06)}}s.t=setTimeout(go,sco.m==2?330:420)};go()}
  sco.m=m;sco.g.gain.setTargetAtTime([.5,.8,.95][m],A.currentTime,.9);sco.q.frequency.setTargetAtTime([210,300,520][m],A.currentTime,.8);[[55,55.3,82.4,110.2],[55,55.5,77.8,103.8],[49,49.4,73.4,98]][m].forEach((f,i)=>sco.o[i].frequency.setTargetAtTime(f,A.currentTime,.6))}
