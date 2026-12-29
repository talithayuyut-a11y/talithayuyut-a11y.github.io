// แสงของโฮเวอร์เด็ค Vex: ขอบนีออนรอบบอร์ด แสงใต้ท้อง และไอพ่นสองท่อ ทั้งหมดวาดครั้งเดียว
import * as T from './three.module.min.js';
export class BoardFX{
  constructor(scene,G){const p=[],a=[],ix=[],q=(P,ty,u)=>{const k=p.length/3;P.forEach((v,i)=>{p.push(...v);a.push(ty,u[i][0],u[i][1])});ix.push(k,k+1,k+2,k,k+2,k+3)},UV=[[0,0],[1,0],[1,1],[0,1]];
    // แสงใต้ท้อง
    q([[-.85,-.46,-1.35],[.85,-.46,-1.35],[.85,-.46,1.35],[-.85,-.46,1.35]],0,UV);
    // เส้นขอบ: โค้งมนตามทรงบอร์ด
    const n=44,at=i=>{const t=i/n*Math.PI*2,c=Math.cos(t),s=Math.sin(t),f=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e);return[f(c,.62)*.168,f(s,.80)*.545]};
    for(let i=0;i<n;i++){const[x,z]=at(i),[X,Z]=at(i+1),u=i/n,w=(i+1)/n;q([[x*1.02,-.350,z*1.01],[X*1.02,-.350,Z*1.01],[X*1.02,-.318,Z*1.01],[x*1.02,-.318,z*1.01]],1,[[u,0],[w,0],[w,1],[u,1]]);q([[x*1.02,-.334,z*1.01],[X*1.02,-.334,Z*1.01],[X*1.55,-.342,Z*1.13],[x*1.55,-.342,z*1.13]],2,[[u,0],[w,0],[w,1],[u,1]])}
    // ไอพ่นท้ายบอร์ด สองท่อ ไขว้สามระนาบ
    for(const x of[-.075,.075])for(let k=0;k<3;k++){const r=k*Math.PI/3,c=Math.cos(r)*.115,s=Math.sin(r)*.115;q([[x-c,-.335-s,-.50],[x+c,-.335+s,-.50],[x+c*.8,-.335+s*.8,-2.0],[x-c*.8,-.335-s*.8,-2.0]],3,UV)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('a',new T.Float32BufferAttribute(a,3));g.setIndex(ix);
    this.U={uNoise:G.uNoise,t:G.uTime,k:{value:0},d:{value:0},f:{value:0}};
    this.m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:this.U,vertexShader:'attribute vec3 a;uniform float d,k;varying vec3 v;void main(){v=a;vec3 p=position;if(a.x>2.5)p.z=-.50+(p.z+.50)*(.35+.40*d)*k;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
      fragmentShader:`uniform sampler2D uNoise;uniform float t,k,d,f;varying vec3 v;void main(){vec3 A=vec3(.62,.10,1.),B=vec3(1.,.80,1.);float o=0.,h=0.;if(v.x<.5){vec2 q=v.yz*2.-1.;float r=length(q*vec2(1.,.92));float n=texture2D(uNoise,q*.3+vec2(0.,t*.35)).r;o=exp(-r*r*4.6)*(.45+.6*n)*smoothstep(1.,.7,r)*.62;h=.10;}
        else if(v.x<1.5){float s=fract(v.y*2.-t*1.3);o=1.5+smoothstep(.75,1.,s)*2.;h=.45+.55*smoothstep(.7,1.,s);}
        else if(v.x<2.5){o=pow(1.-v.z,2.4)*(.62+.25*sin(t*9.+v.y*40.));h=.1;}
        else{float x=abs(v.y*2.-1.),y=v.z,n=texture2D(uNoise,vec2(v.y*.6,y*.35+t*1.9)).g;o=smoothstep(1.-y*.75,.0,x+(n-.4)*.7*y)*pow(1.-y,1.25)*(.62+.10*d);h=smoothstep(.55,.0,x+y*.9);o*=1.+.35*step(.5,fract(y*9.-t*7.))*(1.-y);}
        gl_FragColor=vec4(mix(A,B,clamp(h+f*.8,0.,1.))*o*k*(1.+f*1.6),1.);}`}));this.m.frustumCulled=false;this.m.matrixAutoUpdate=false;this.m.visible=false;this.m.renderOrder=4;scene.add(this.m);this.o=new T.Matrix4().makeTranslation(0,.3004,0);this.warm=3}
  tick(dt,b,on,dash){const U=this.U;if(this.warm>0){this.warm--;this.m.visible=true;U.k.value=0;return}U.k.value+=((on?1:0)-U.k.value)*(1-Math.exp(-(on?9:14)*dt));U.d.value+=((dash?1:.25)-U.d.value)*(1-Math.exp(-5*dt));U.f.value*=Math.exp(-4*dt);this.m.visible=on&&U.k.value>.02;if(this.m.visible){this.m.matrix.multiplyMatrices(b.matrixWorld,this.o);this.m.matrixWorldNeedsUpdate=true}else if(!on)U.k.value=0}
  pop(){this.U.f.value=1}
}
