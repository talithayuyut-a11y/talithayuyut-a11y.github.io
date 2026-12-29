// Siam Arun is powered by the surviving rooftop solar bank. The shops
// share one sign atlas, one glass batch and the triangle collision system in solid.js.
import * as T from "./three.module.min.js";
import { B, MAT } from "./models.js";
import { LAY as Y } from "./pbr.js";
import { G, rng } from "./world.js";

export const district=[
  {id:"bkk-siam",name:"สยามอรุณ",sub:"SIAM  ARUN    /    BANGKOK",x:-43,z:270,w:34,d:14,h:9,base:"#142935",ink:"#ffd99c",trim:0xc59958},
  {id:"bkk-mart",name:"อิ่มดี  มาร์ท",sub:"IMDEE   •   24 HOURS",x:-106,z:271,w:15,d:12,h:4.6,base:"#07554e",ink:"#f6ffdf",trim:0xe69c42},
  {id:"bkk-cafe",name:"กาแฟริมทาง",sub:"RIM THANG    /    COFFEE ROASTERS",x:-87,z:271,w:14,d:12,h:4.8,base:"#42281d",ink:"#ffe7b5",trim:0x937254}
];
export const destination={
  n:'สยามอรุณ · กรุงเทพฯ',s:'สยามอรุณ',d:'ห้าง 2 ชั้น • ร้านสะดวกซื้อ • คาเฟ่ • ร้านข้าวแกง',
  A:[-65,282.4],T:[-43,270],c0:[-90,288,5.6],c1:[-43,290,3.2],l0:[-59,274,4.8],l1:[-43,273,4.5],t:18.4
};
const ink=0x293339,steel=0x525e60,stone=0x958c80,wood=0x945937,brass=0xbb8e54;
const X0=-70,Y0=11.5,Z0=270;
const planeVS='varying vec3 worldP;varying vec2 v;void main(){v=uv;worldP=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(worldP,1.);}';
function glassMaterial(){
  return new T.ShaderMaterial({
    transparent:true,side:T.DoubleSide,forceSinglePass:true,depthWrite:false,uniforms:G,vertexShader:planeVS,
    fragmentShader:`varying vec3 worldP;varying vec2 v;uniform vec3 uZen,uHor,uSunDir,uSunGlow;uniform float uNight;uniform sampler2D uNoise;
    void main(){
      vec3 V=normalize(worldP-cameraPosition),R=reflect(V,vec3(0.,0.,1.));
      float fres=pow(max(0.,1.-abs(V.z)),3.),streak=texture2D(uNoise,worldP.xy*vec2(.48,.028)).g;
      vec3 sky=mix(uHor,uZen,smoothstep(.0,.67,R.y));
      float sun=pow(max(dot(R,uSunDir),0.),98.);
      vec3 color=mix(vec3(.052,.145,.16),sky,.62)+uSunGlow*sun*.52;
      float grime=(1.-smoothstep(.0,.15,v.y))*streak;
      gl_FragColor=vec4(color+grime*.12,clamp(.22+.43*fres+.09*streak+.24*grime-.05*uNight,0.,.85));
    }`
  });
}
function signsMaterial(atlas){
  return new T.ShaderMaterial({uniforms:{atlas:{value:atlas},night:G.uNight},vertexShader:planeVS,
    fragmentShader:`varying vec2 v;varying vec3 worldP;uniform float night;uniform sampler2D atlas;
    void main(){vec3 col=texture2D(atlas,v).rgb;
      float a=1.-smoothstep(36.,155.,length(worldP-cameraPosition));
      col*=.9+.14*night;gl_FragColor=vec4(mix(vec3(.31,.35,.36),col,a),1.);}`});
}
function batch(){
  const positions=[],uv=[],ix=[];
  return {rect(x,y,z,w,h,u=0,v=0,du=1,dv=1,west=false){
    const i=positions.length/3,x0=x-w/2,x1=x+w/2,y0=y-h/2,y1=y+h/2;
    if(west)positions.push(x,y0,z-w/2,x,y0,z+w/2,x,y1,z+w/2,x,y1,z-w/2);
    else positions.push(x0,y0,z,x1,y0,z,x1,y1,z,x0,y1,z);
    uv.push(u,v,u+du,v,u+du,v+dv,u,v+dv);ix.push(i,i+1,i+2,i,i+2,i+3);
  },mesh(m){
    const g=new T.BufferGeometry();
    g.setAttribute("position",new T.Float32BufferAttribute(positions,3));
    g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(ix);
    return new T.Mesh(g,m);
  }};
}
function storefrontAtlas(group,Q) {
  const signs=[],sheets=batch(),glass=batch();
  function sign(x,y,z,w,h,title,sub,bg="#18363c",fg="#f1d3a2",west=false){
    const i=signs.push({title,sub,bg,fg})-1;
    sheets.rect(x,y,z,w,h,(i%2)*.5+.002,1-(1+(i>>1))/8+.002,.496,.121,west);
  }
  function finish(){
    const c=document.createElement("canvas");
    c.width=c.height=Q===2?2048:1024;
    const x=c.getContext("2d");
    const tx=new T.CanvasTexture(c);tx.anisotropy=Q===2?4:2;
    function paint(){
      x.save();x.scale(c.width/1024,c.height/1024);
      signs.forEach(({title,sub,bg,fg},i)=>{
        x.save();x.translate((i%2)*512,(i>>1)*128);
        x.fillStyle=bg;x.fillRect(0,0,512,128);
        x.fillStyle=fg;x.fillRect(12,9,488,2);x.fillRect(12,117,488,2);
        x.textAlign="center";x.textBaseline="middle";
        x.font='700 56px "Ash Serif","Ash Sans",sans-serif';
        x.shadowColor=fg;x.shadowBlur=3;x.fillText(title,256,53,450);
        x.shadowBlur=0;x.font='bold 17px Arial, DejaVu Sans, sans-serif';x.fillText(sub,256,97,450);
        x.restore();
      });x.restore();tx.needsUpdate=true;
    }
    paint();
    document.fonts?.ready.then(paint);
    const signage=sheets.mesh(signsMaterial(tx)),windows=glass.mesh(glassMaterial());
    signage.name="Bangkok lightboxes";windows.name="Storefront glazing";windows.renderOrder=1;
    group.add(signage,windows);
  }
  return {sign,glass,finish};
}
// Reflect the nearest row of backlit shop signs in broken, shallow puddles.
// The ray intersects the actual facade plane, so the highlights move with the camera.
function wetRoad(){
  const m=new T.Mesh(new T.PlaneGeometry(95,6.3).rotateX(-Math.PI/2),new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:G,vertexShader:planeVS,
    fragmentShader:`varying vec3 worldP;uniform float uNight,uTime;uniform vec3 uHor;uniform sampler2D uNoise;
    void main(){vec3 D=normalize(worldP-cameraPosition);float t=(277.49-worldP.z)/min(D.z,-.001);
    vec2 f=texture2D(uNoise,worldP.xz*vec2(.14,.26)).rg;
    vec2 r=worldP.xy+vec2(D.x,-D.y)*t+vec2(f.r-.5,f.g-.5)*.8;
    float a=1.-smoothstep(.3,1.4,abs(r.y-15.73));
    float b=1.-smoothstep(.4,2.,abs(r.y-18.54));
    vec3 lit=vec3(.1,.81,.66)*a*(1.-smoothstep(3.4,4.5,abs(r.x+106.)))+
    vec3(1.,.53,.18)*a*(1.-smoothstep(3.4,4.5,abs(r.x+87.)))+
    vec3(1.,.71,.31)*b*(1.-smoothstep(8.7,10.5,abs(r.x+43.)));
    float s=smoothstep(.41,.62,f.r+.22*(f.g-.5))*(1.-smoothstep(2.3,3.12,abs(worldP.z-281.75)));
    // Fine travelling disturbances from the wind on the standing water.
    float ripple=sin(worldP.z*61.+f.x*9.-uTime*2.4)*cos(worldP.x*14.+f.y*11.+uTime*.8);
    lit*=.96+.14*ripple;
    vec3 sky=mix(vec3(.04,.065,.081),uHor,.44);
    gl_FragColor=vec4(sky+lit*(.32+.57*uNight)*step(D.z,-.01),s*.66);}`
  }));
  m.position.set(X0,Y0+.065,281.75);m.renderOrder=2;return m;
}
// Rounded sections share the street mesh. The window pillars follow the same
// roof line as the glass so the silhouette still reads from a low camera.
function taxi(b,x,z,sign){
  const gold=0xf6ac20,rubber=0x16191b,chrome=0xbfc4bc;
  const opts=(a,y,d,o)=>({x:x+a,y,z:z+d,...o});
  const box=(w,h,l,c,a,y,d,o)=>b.box(w,h,l,c,opts(a,y,d,o));
  function panel(rows,c,c2){
    const points=[],indices=[],n=24;
    for(const [j,[y,lo,hi,half]] of rows.entries()){
      for(let i=0;i<n;i++){
        const a=2*Math.PI*i/n,f=v=>Math.sign(v)*Math.pow(Math.abs(v),.42);
        points.push((lo+hi)/2+(hi-lo)/2*f(Math.cos(a)),y,half*f(Math.sin(a)));
        if(!j)continue;
        const k=j*n+i,l=j*n+(i+1)%n;
        indices.push(k-n,k,l,l,l-n,k-n);
      }
    }
    const top=(rows.length-1)*n;
    for(let i=1;i<n-1;i++)indices.push(top,top+i+1,top+i);
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(indices);
    b.add(g,c,opts(0,0,0,{c2}));
  }
  panel([[.22,-2.02,2.06,.76],[.32,-2.19,2.24,.85],[.50,-2.23,2.25,.885],[.75,-2.19,2.19,.872],[.83,-2.16,2.12,.855]],0x09392d,0x008858);
  panel([[.81,-2.17,2.14,.86],[.91,-2.12,1.94,.846],[1.,-2.03,1.19,.82]],0xf6911c,gold);
  panel([[.99,-1.62,1.23,.813],[1.37,-1.09,.57,.708],[1.47,-.93,.38,.65]],0x132126,0x4b6166);
  panel([[1.46,-.97,.43,.67],[1.53,-.91,.36,.64],[1.55,-.66,.06,.45]],gold,0xffcb52);
  box(.82,.062,.31,rubber,-.23,1.55,0);
  box(.73,.215,.26,0xffefbd,-.23,1.68,0);
  sign(X0+x-.23,Y0+1.68,Z0+z+.135,.72,.20,"แท็กซี่","TAXI METER","#feeab4","#213032");
  box(.075,.30,1.05,rubber,2.2,.567,0);
  for(let i=0;i<5;i++)box(.024,.014,.97,chrome,2.244,.465+i*.052,0,{t:Y.steel});
  for(const e of [-1,1]){
    box(.04,.152,.45,0xe2ae3f,e*2.245,.426,0);
    box(.035,.034,1.08,chrome,e*2.215,.33,0,{t:Y.steel});
    box(.071,.465,.05,rubber,-.25,1.229,e*.76,{rx:-e*.292});
    box(2.52,.032,.032,chrome,-.20,.989,e*.816,{t:Y.steel});
    box(1.91,.056,.026,rubber,-.02,.311,e*.862);
    b.tube([[1.18,.965,e*.746],[.6,1.377,e*.648],[.3,1.49,e*.596],[-.84,1.49,e*.595],[-1.58,1,e*.692]],.044,gold,{},6,16);
    b.sph(.166,gold,opts(.85,1.057,e*.926,{sy:.48,sz:.72}),9);
    box(.075,.059,.24,rubber,.86,1.02,e*.838);
    for(const k of [-1,1]){
      box(.18,.034,.04,chrome,k*.516-.362,.851,e*.86,{t:Y.steel});
      const a=k*1.39;
      b.cyl(.367,.367,.226,rubber,opts(a,.409,e*.825,{rx:1.571}),22);
      b.cyl(.225,.225,.031,chrome,opts(a,.409,e*.942,{rx:1.571,t:Y.steel}),18);
      b.cyl(.166,.166,.012,ink,opts(a,.409,e*.962,{rx:1.571}),14);
      for(let j=0;j<3;j++)box(.391,.041,.021,chrome,a,.409,e*.97,{rz:j*Math.PI/3,t:Y.steel});
      box(.13,.138,.36,k>0?0xe6edd9:0xbc2720,k*2.092,.764,e*.607,{ry:-e*k*.38});
      box(.07,.037,.216,0xf79224,k*2.101,.71,e*.672,{ry:-e*k*.4});
    }
  }
}
export function buildSiam({scene,SM,Q,lampAt,interact,shop,P}){
  const root=new T.Group(),detail=new T.Group(),r=rng(7281);
  root.name="Bangkok • Siam Arun";root.add(detail);scene.add(root);
  // The same local dimensions feed the visible surface and a small solid mesh.
  // Leave decorative parts out of the collision mesh to keep navigation clear.
  const proxy=new B();
  function collider(w,h,d,x,y,z){
    proxy.box(w,h,d,0x888888,{x,y,z,t:Y.none});
  }
  function layout(b,x,z){
    const solid=(w,h,d,u,v,l)=>collider(w,h,d,x+u,Y0+v,z+l);
    const panel=(w,h,d,c,u,v,l,o)=>{box(b,w,h,d,c,u,v,l,o.t);solid(w,h,d,u,v,l)};
    return {
      solid,box:panel,
      floor(w,h,d,c,u,v,l,o){
        box(b,w,h,d,c,u,v,l,o.t);
        if(v<.1||d===.34)solid(w,h,d,u,v,l);
      },
      light:(u,v,l,c)=>lampAt(x+u,Y0+v,z+l,c)
    };
  }
  const atlas=storefrontAtlas(detail,Q),{glass,sign}=atlas;
  const box=(b,w,h,d,c,x,y,z,t=Y.none,o={})=>b.box(w,h,d,c,{t,x,y,z,...o});
  function add(g,x,y,z,fine=false){
    const m=new T.Mesh(g,MAT);m.position.set(x,y,z);
    m.castShadow=!fine;m.receiveShadow=true;(fine?detail:root).add(m);return m;
  }
  for(const [i,s] of district.entries()){
    const {x,z,w,d,h,name,sub,base,ink:fg,trim}=s,F=d/2,H=w/2,door=i?1.55:2.9;
    const b=new B(),parts=new B();
    const L=layout(b,x,z);
    const wall=(w,h,d,c,u,y,v,t=Y.concrete,role="wall")=>L.box(w,h,d,c,u,y,v,{t,role});
    const decor=(w,h,d,c,u,y,v,t=Y.none,o)=>box(parts,w,h,d,c,u,y,v,t,o);
    L.floor(w,.16,d,0xaeaca0,0,.08,0,{t:Y.paver});
    L.floor(w+.48,.28,d+.55,0x787675,0,h+.14,0,{t:Y.paver});
    L.solid(w+.48,.28,d+.55,0,h+.14,0,"roof");
    wall(w,h,.28,stone,0,h/2,-F+.14);
    for(const e of [-1,1]){
      wall(.26,h,d,0x89847e,e*(H-.13),h/2,0);
      const span=H-door,mid=e*(door+span*.5);
      wall(span,.37,.20,steel,mid,.185,F);
      L.solid(span,3.08,.10,mid,1.9,F,"glass");
      glass.rect(x+mid,Y0+1.85,z+F,span,3.05);
      for(let j=0;j<=Math.ceil(span/2.35);j++)
        box(b,.105,3.54,.19,ink,e*(door+span*j/Math.ceil(span/2.35)),1.78,F,Y.steel);
      box(b,span,.069,.19,brass,mid,1.42,F,Y.steel);
      box(b,.18,3.6,.48,trim,e*door,1.8,F+.1,Y.steel);
      for(let j=0;j<4;j++){
        const u=e*(H-1.45);
        decor(1.46,.055,d-2.1,0xb3a889,u,.2+j*.63,0,Y.wood);
        for(let n=0;n<9;n++){
          const ph=.18+r()*.28;
          decor(.48,ph,.29,[0xc5a454,0xc26438,0x307473,0xd6d5b4,0x688598][n%5],u,.23+j*.63+ph/2,-3.5+n*.88,Y.concrete);
        }
      }
      L.solid(1.52,2.42,d-2.1,e*(H-1.45),1.36,0,"shelves");
      L.light(e*H*.48,3.3,1,i===1?0xa1e5dc:0xffbe77);
    }
    wall(w,Math.min(h,4.65)-3.36,.30,ink,0,(Math.min(h,4.65)+3.36)/2,F);
    wall(w+.8,.22,2.08,trim,0,3.44,F+.85,Y.steel,"canopy");
    for(let j=-1;j<=1;j++)decor(w-.45,.055,.04,j===0?0xffe4ae:ink,0,3.316,F+.91+j*.33);
    for(let u=-H+3;u<H;u+=4){
      decor(2.3,.12,.41,0xf2deba,u,h-.11,1.5);
      decor(2.3,.12,.41,0xf2deba,u,h-.11,-3.5);
    }
    const desk=(u,v,baseY,tag,subtitle,key,label,color=0x885437)=>{
      wall(3.5,1.02,1.03,color,u,baseY+.51,v,Y.wood,"counter");
      decor(3.66,.10,1.15,0xc8bca4,u,baseY+1.07,v,Y.paver);
      decor(.64,.40,.12,ink,u+.95,baseY+1.34,v,Y.steel);
      decor(.53,.29,.025,0x528784,u+.95,baseY+1.34,v+.07);
      decor(3.91,1.02,.125,ink,u,baseY+2.07,v-.60,Y.steel);
      for (const e of [-1,1])decor(.065,1.14,.065,brass,u+e*1.59,baseY+1.51,v-.53,Y.steel);
      sign(x+u,Y0+baseY+2.07,z+v-.52,3.8,.91,tag,subtitle,base,fg);
      interact(x+u,Y0+baseY+.86,z+v+1.02,2.35,label,()=>shop(key,tag),()=>Math.abs(P.pos.y-Y0-baseY)<1.25);
    };
    if(i===0){
      // Open atrium, full-depth curtain wall and paired banks of stopped escalators.
      const top=4.36;
      // Clad the exposed side facing the arrival street, across two storeys.
      for(let j=0;j<16;j++)box(b,.32,9,.72,j%3?0x424548:0x575449,-H-.04,4.5,-6+j*.8,Y.steel);
      box(b,.3,3.42,11.3,ink,-H-.26,5.53,0,Y.steel);
      sign(x-H-.43,Y0+5.53,z,11.1,3.21,name,"SIAM  ARUN    /    BANGKOK",base,fg,true);
      box(b,.26,.12,11.3,brass,-H-.32,3.76,0,Y.steel);
      for(let j=0;j<7;j++)decor(.55,.088,.14,brass,-H-.43,7.42,-4.8+j*1.6,Y.steel);
      L.solid(.46,9,12.8,-H-.18,4.5,0,"side-sign");
      glass.rect(x,Y0+6.73,z+F,w,4.22);
      L.solid(w,4.35,.12,0,6.82,F,"glass");
      for(let u=-H;u<=H;u+=2)box(b,.11,4.6,.21,steel,u,6.73,F,Y.steel);
      for(const e of [-1,1]){
        for(let j=0;j<12;j++)box(b,.26,5.04,.87,j%4===0?brass:0x5e5242,e*(10+j*.58),6.84,F+.38,Y.steel,{ry:e*.4});
        box(b,2.4,9.7,.9,0x3a4243,e*(H-1.1),4.85,F-.24,Y.paver);
      }
      box(b,19.25,3.62,.4,ink,0,7.04,F+.32,Y.steel);
      sign(x,Y0+7.04,z+F+.54,18.9,3.41,name,sub,base,fg);
      sign(x,Y0+4.04,z+F+.18,7.8,.97,"ทางเข้า","G   /   FOOD  +  CARE      •      2   /   TECH",base,fg);
      L.floor(w-.6,.25,4.4,stone,0,top-.125,-4.5,{t:Y.paver});
      L.solid(w-.6,.25,4.4,0,top-.125,-4.5,"gallery-landing");
      for(const e of [-1,1]){
        const u=e*11.7;
        L.floor(9.9,.25,8.9,stone,u,top-.125,2.15,{t:Y.paver});
        L.solid(9.9,.25,8.9,u,top-.125,2.15,"gallery");
        wall(.09,1,.14+8.9,steel,e*6.78,top+.5,2.15,Y.steel,"guardrail");
        wall(4.4,.95,.09,steel,e*4.54,top+.475,-2.36,Y.steel,"guardrail");
        for(let j=0;j<20;j++){
          const y=.16+(j+1)*.21,v=4.5-(j+.5)*.34;
          if(e===1){
            L.floor(4.44,.22,.34,0x50585b,0,y-.11,v,{t:Y.steel});
            L.solid(4.44,.22,.34,0,y-.11,v,"escalator-step");
          }
          decor(2.04,.018,.038,0xe8b150,e*1.11,y+.008,v+.145);
          L.solid(.13,.84,.34,e*2.21,y+.42,v,"handrail");
        }
        decor(.16,.14,8.02,ink,e*2.21,3.16,1.1,Y.steel,{rx:.553});
        decor(.11,.78,8.01,0x687f80,e*2.21,2.78,1.1,Y.steel,{rx:.553});
        for(let j=0;j<3;j++)decor(.062,4.05,.04,brass,e*6.96+(j-1)*.18,2.17,-2.29,Y.steel);
        wall(.55,4,.55,0x826949,e*6.96,2.16,-2.58,Y.steel,"pillar");
      }
      desk(-9,-.7,.16,"ครัวอรุณ","THAI  KITCHEN","food","สั่งอาหาร",0x8d512f);
      desk(9,-.7,.16,"ร้านยา","FIRST  AID","med","ซื้อยา",0x36726f);
      desk(11.6,-1.2,top,"อรุณเทค","TECH  /  REPAIR","forge","ปรับแต่งอาวุธ",0x344357);
      desk(-11.6,-1.2,top,"ศิลาคราฟต์","LOCAL  CRAFT","craft","ซื้อเครื่องราง",0x6e5435);
      for(let j=0;j<8;j++){
        const u=-12.6+j*3.6;
        decor(2.12,.14,3.1,0x284454,u,h+.62,-2.2,Y.steel,{rx:-.16});
        for(const k of [-1,1]){
          const depth=.33+k*.18;
          decor(1.9,depth,.12,steel,u,h+.27+depth/2,-2.2+k*1.12,Y.steel);
        }
      }
      L.light(10,7.2,1,0xa1eaff);L.light(-10,7.2,1,0xffc78e);
    }else{
      box(b,w,1.72,.51,i===1?0x156554:0x452d23,0,4.24,F+.21,Y.concrete);
      sign(x,Y0+4.23,z+F+.49,7.8,1.56,name,sub,base,fg);
      for(const e of [-1,1])for(let j=0;j<3;j++)
        decor((w-8)/2,.12,.07,[trim,0xf1dbbb,trim][j],e*(w+8)/4,4.1+j*.19,F+.49);
      desk(0,-2.09,.16,i===1?"อิ่มดี มาร์ท":"กาแฟริมทาง",i===1?"24 HRS":"SLOW BAR",i===1?"store":"coffee",i===1?"ซื้อของ":"สั่งเครื่องดื่ม");
      for(const e of [-1,1])for(let t=0;t<2;t++){
        const u=e*3.84,v=1.45+t*2.54;
        if(i===1){
          wall(2.3,1.34,.87,0x556867,u,.83,v,Y.steel,"aisle");
          for(let j=0;j<7;j++)parts.cyl(.102,.12,.31,j%2?0x468d88:0xe2b873,{x:u-1+j*.32,y:1.66,z:v},7);
        }else{
          parts.cyl(.78,.78,.09,wood,{x:u,y:1,z:v,t:Y.wood},12);
          parts.cyl(.10,.17,.82,ink,{x:u,y:.57,z:v,t:Y.steel},8);
          L.solid(1.47,.94,1.47,u,.63,v,"table");
          for(const k of [-1,1]){
            parts.cyl(.32,.26,.46,0x885438,{x:u+k*1.1,y:.39,z:v,t:Y.wood},8);
            L.solid(.59,.46,.59,u+k*1.1,.39,v,"stool");
            parts.cyl(.085,.064,.16,0xe2cba2,{x:u+k*.35,y:1.13,z:v},9);
          }
        }
      }
    }
    add(b.geo(),x,Y0,z);add(parts.geo(),x,Y0,z,true);
  }
  const street=new B(),props=new B();
  const road=(w,h,d,c,x,y,z,t=Y.none,o)=>box(street,w,h,d,c,x,y,z,t,o);
  const prop=(w,h,d,c,x,y,z,t=Y.none,o)=>box(props,w,h,d,c,x,y,z,t,o);
  const solid=(x,z,w,d,h)=>collider(w,h,d,x+X0,Y0+h/2,z+Z0);
  road(96,.06,6.6,0x434448,0,.015,11.75,Y.concrete);
  road(96,.13,3.25,0x898782,0,.055,8.62,Y.paver);
  collider(96,.13,3.25,X0,Y0+.055,Z0+8.62);
  collider(96,.06,6.6,X0,Y0+.015,Z0+11.75);
  for(let j=-47;j<48;j++){
    if(Math.abs(j)>5)prop(.96,.024,.31,0xd3a03e,j,.13,9.26,Y.tile);
    if(j%3===0)prop(1.63,.011,.105,0xb3a178,j,.053,12.49);
  }
  for(const x of [-36,-17,27])for(let k=0;k<7;k++)prop(.39,.012,3.94,0xbab6a3,x-2.4+k*.8,.053,12.47);
  taxi(props,-6.6,11.69,sign);solid(-6.6,11.69,4.51,1.86,1.55);
  // Thai street food cart, alternating fabric awning, skewers and steam pots.
  const u=7.16,v=8.58;
  prop(2.16,.89,1.04,0x45646a,u,.62,v,Y.steel);solid(u,v,2.22,1.09,2.48);
  prop(2.3,.07,1.2,0xa49e88,u,1.1,v,Y.steel);
  for(const e of [-1,1]){
    props.cyl(.27,.27,.11,ink,{x:u+e*.77,y:.37,z:v+.54,rx:1.57},12);
    prop(.056,1.48,.056,steel,u+e*1.03,1.81,v,Y.steel);
    props.cyl(.22,.23,.28,0x847b6b,{x:u+e*.65,y:1.27,z:v,t:Y.steel},12);
  }
  for(let j=0;j<10;j++)prop(.27,.12,1.68,j%2?0xbb4f33:0xdcc594,u-1.21+j*.27,2.53,v,Y.cloth,{rx:.12});
  prop(2.07,.61,.06,ink,u,2.12,v+.46,Y.steel);
  sign(X0+u,Y0+2.12,Z0+v+.5,2,.52,"ข้าวแกง","THAI STREET FOOD","#752e22","#ffe9b1");
  interact(X0+u,Y0+1.1,Z0+v+1.12,2.3,"ซื้อข้าวแกง",()=>shop("food","ข้าวแกงป้าพร"));
  for(const a of [-44,-26,-9,10,45]){
    const lift=a>=10?2.52:0;
    road(.19,7.45+lift,.19,0x716b63,a,3.73+lift/2,9.92,Y.paver);solid(a,9.92,.2,.2,7.45+lift);
    road(.21,.16,1.6,steel,a,6.87+lift,9.91,Y.steel);
    prop(.43,.13,1.28,0xf4d4a1,a,5.42,10.56);
    lampAt(X0+a,Y0+5.3,Z0+10.9,0xffc979);
  }
  // Power runs sag between the concrete poles; some of the insulators survived.
  for(const [a,b] of [[-44,-26],[-26,-9],[-9,10],[10,45]])for(let j=0;j<3;j++){
    const h=7.1-j*.15,z=9.4+j*.44,ha=h+(a>=10?2.52:0),hb=h+(b>=10?2.52:0);
    props.tube([[a,ha,z],[(a+b)*.5,(ha+hb)*.5-.45-(b-a)*.011,z+.05],[b,hb,z]],.022,0x181b20,{t:Y.none},4,9);
  }
  // Integrated planters, raised kerbs and fan leaves.
  const leaf=new T.BufferGeometry();
  leaf.setAttribute("position",new T.Float32BufferAttribute([0,0,0,-.08,.45,.04,0,.51,.08,.08,.45,.04,0,1,.23],3));
  leaf.setIndex([0,2,1,0,3,2,1,2,4,2,3,4]);
  for(const u of [-42,-29,-22,-12,13,21,33,42]){
    const v=7.97;
    solid(u,v,1.9,.77,.67);
    prop(1.88,.55,.78,0x6c675e,u,.39,v,Y.paver);
    prop(1.92,.089,.826,0xc7b6a1,u,.668,v,Y.paver);
    prop(1.75,.05,.677,0x422e24,u,.714,v,Y.dirt);
    for(let j=0;j<31;j++){
      const height=.4+r()*.64;
      props.add(leaf,0x1a392a,{x:u+r()*1.48-.74,y:.73,z:v+r()*.37-.186,
        ry:r()*6.28,rz:r()*1.42-.71,sy:height,c2:j%3?0x66864d:0xa4ab61});
    }
  }
  add(street.geo(),X0,Y0,Z0);add(props.geo(),X0,Y0,Z0,true);
  const mesh=new T.Mesh(proxy.geo(),MAT);
  mesh.userData.solid=true;
  SM.push(mesh);
  atlas.finish();detail.add(wetRoad());
  scene.userData.siam=district;
  return p=>{
    const d2=(p.x-X0)**2+(p.z-Z0)**2;
    root.visible=d2<560**2;detail.visible=d2<(Q?170:119)**2;
  };
}
