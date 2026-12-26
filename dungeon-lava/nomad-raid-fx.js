/* NOMAD RAID FX — skill-action template for Three.js r128+ (isometric ARPG / MMO style)
   Built on top of nomad-vfx.js (the effect engine). Adds custom GLSL raid telegraphs (circle, donut, cone, line),
   a hex shield dome, ten ready-made job actions, and an optional bloom (UnrealBloomPass) helper.

   Load order:  three.min.js  ->  nomad-vfx.js  ->  nomad-raid-fx.js  (nomad-sfx.js optional, for sounds)

   const raid = NomadRaidFX(THREE, scene, { quality: 2, onShake: v => {}, onFlash: (css, k) => {}, onCue: (name, data) => {} });
   raid.warm(renderer, camera);                                   // on the loading screen
   const r = raid.playSkill('verdict', heroPos, bossPos, { onHit: (i, n) => dealDamage() });
   raid.tick(dt, camera);                                         // every frame
   r = { hits: [seconds after the call], dur, lead }             // lead = seconds until the first hit

   Options for playSkill: el (element), colors [dark, body, bright, core], scale, hostile (red raid telegraphs),
   onHit(i, count), onEnd(), seed.  Add your own with raid.define('id', { name, el, run(c) { ... return { hits, dur }; } }).
   Original effects; no image files. */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.NomadRaidFX = make(); })(typeof self !== 'undefined' ? self : this, function () {
'use strict';

/* hit times of every engine skill (seconds after cast), measured from nomad-vfx.js, so the template can delay a cast behind a telegraph and still report exact hits */
const BASE = { slash: [[.42, .88], 2.2], dash: [[.32, .53, .72, 1.18], 2.3], nova: [[.52], 2.2], nova3: [[.52, .86, 1.2], 3], quake: [[.46, .8], 3], rain: [[.85, 1.15, 1.45, 1.92], 3.1], storm: [[.6, 1.05, 1.5, 1.95, 2.4], 3.7], meteor: [[1.17], 3.77], meteor3: [[.91, 1.15, 1.39, 1.95], 4.75], beam: [[.72, 1.02, 1.32, 1.67], 3.27], pillar: [[.7, .95], 2.7], holy: [[.6, 1, 1.5], 3], poison: [[.46, 1.1, 1.7, 2.3], 3.6], lightning: [[.62, .8, .95, 1.08, 1.18, 1.52], 3], vortex: [[.6, 1, 1.4, 2.03], 3.5], blizzard: [[.6, .95, 1.3, 2.02], 3.5] };
const SHAPES = { circle: 0, donut: 1, cone: 2, line: 3 };
const HOSTILE = ['#ff3a24', '#6e0904'];

/* ---------- raid telegraph: one plane, the shape is drawn in the fragment shader ---------- */
const TVS = `uniform vec4 xf; varying vec2 vP; void main(){ vec2 q=position.xz*xf.xy+xf.zw; vP=q; gl_Position=projectionMatrix*modelViewMatrix*vec4(q.x,0.,q.y,1.); }`;
const TFS = `precision highp float; uniform float shape,R,R0,ang,len,wid,E,prog,snap,fade,time; uniform vec3 cE,cB; varying vec2 vP;
void main(){ vec2 p=vP; float r=length(p), d, f;
  if(shape<.5){ d=r-R; f=r/R; }
  else if(shape<1.5){ d=max(r-R,R0-r); f=1.-(r-R0)/max(.01,R-R0); }
  else if(shape<2.5){ float a=abs(atan(p.x,p.y)); d=max(r-R,(a-ang)*max(r,.2)); f=r/R; }
  else { d=max(abs(p.x)-wid,max(-p.y,p.y-len)); f=p.y/len; }
  float inside=1.-smoothstep(-.035,.035,d);
  float edge=exp(-abs(d)*15.)*(.78+.22*sin(time*11.));
  float filled=step(f,prog)*inside;
  float front=exp(-abs(f-prog)*E*5.)*inside*step(.001,prog)*(1.-step(.995,prog));
  float st=smoothstep(.6,.98,sin((f*E*2.6-time*3.2)*3.14159))*.11*inside*(1.-filled*.6);
  float a=inside*(.07+.17*filled)+edge*.95+front*.9+st+inside*snap*1.35;
  vec3 c=mix(cB,cE,clamp(edge+front+filled*.35,0.,1.)); c=mix(c,vec3(1.,.97,.9),clamp(front*.55+edge*.2+snap*.7,0.,1.));
  a*=fade; if(a<.003) discard;
  gl_FragColor=vec4(c*a,min(1.,inside*.42*fade+a*.25)); }`;

/* ---------- hex shield dome ---------- */
const SVS = `varying vec3 vN,vV,vW; varying vec2 vUv; void main(){ vUv=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vec4 mv=viewMatrix*w; vV=-mv.xyz; vN=normalize(normalMatrix*normal); gl_Position=projectionMatrix*mv; }`;
const SFS = `precision highp float; uniform float k,fade,time; uniform vec3 c1,c2,c3; uniform vec4 rp[4]; varying vec3 vN,vV,vW; varying vec2 vUv;
float hexd(vec2 p){ p.x*=1.1547; p.y+=mod(floor(p.x),2.)*.5; p=abs(fract(p)-.5); return abs(max(p.x*1.5+p.y,p.y*2.)-1.); }
void main(){ float fr=pow(1.-abs(dot(normalize(vN),normalize(vV))),2.1); vec2 g=vUv*vec2(30.,8.);
  float grid=smoothstep(.16,.0,hexd(g)); float n=fract(sin(dot(floor(g*vec2(1.1547,1.)),vec2(12.9898,78.233)))*43758.5453);
  float app=smoothstep(n-.08,n+.08,k*1.25-.1); float scan=exp(-abs(vUv.y-fract(time*.55))*16.);
  float rip=0.; for(int i=0;i<4;i++){ float tt=time-rp[i].w; if(tt>0.&&tt<.9){ float dd=distance(vW,rp[i].xyz); rip+=exp(-abs(dd-tt*3.4)*5.)*(1.-tt/.9)+exp(-dd*2.6)*max(0.,1.-tt*5.)*1.6; } }
  float edgeIn=smoothstep(.0,.15,k*1.25-.1-n)*(1.-smoothstep(.15,.3,k*1.25-.1-n));
  float a=(fr*.85+grid*(.18+fr*.55)+scan*grid*.35+.035+rip*1.3+edgeIn*1.5)*app*fade;
  vec3 c=mix(c1,c2,fr); c=mix(c,c3,clamp(rip+scan*grid*.5+edgeIn,0.,1.));
  if(a<.003) discard; gl_FragColor=vec4(c*a,a*.3); }`;

/* ---------- scorched ground: ragged burn mark, glowing veins that cool, fades after a few seconds ---------- */
const NOISE = `float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7))+seed)*43758.5453);} float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);} float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n2(p);p=p*2.03+17.;a*=.5;}return s;}`;
const BFS = `precision highp float; uniform float R,age,life,seed,heat; uniform vec3 cH,cB; varying vec2 vP; ${NOISE}
void main(){ vec2 p=vP/R; float r=length(p), ang=atan(p.y,p.x);
  float e=fbm(p*2.6+seed)*.5, mask=1.-smoothstep(.42+e,.72+e,r);
  float burn=mask*(.5+.5*fbm(p*6.5+3.));
  float rays=smoothstep(.55,1.,n2(vec2(ang*5.5+seed,seed)))*smoothstep(1.25,.35,r)*(1.-mask*.5)*.55;
  float veins=smoothstep(.07,.0,abs(fbm(p*4.2+9.)-.5))*mask;
  float cool=clamp(age/(1.2+heat),0.,1.), hot=veins*(1.-cool)*(1.-cool)+smoothstep(.45,0.,r)*(1.-cool)*(1.-cool)*.6;
  float fo=1.-smoothstep(life-1.4,life,age), fi=smoothstep(0.,.06,age);
  vec3 c=mix(cB,cH,clamp(hot*1.4,0.,1.))*hot*1.8;
  float a=clamp(burn+rays,0.,1.)*.8*fo*fi; if(a<.003&&hot<.003) discard;
  gl_FragColor=vec4(c*fo*fi,a); }`;

/* ---------- screen pass: shockwave refraction rings, heat shimmer, slight colour split, vignette.
   The render target already holds display colours, so this pass writes them straight out. ---------- */
const WaveShader = T => ({ uniforms: { tDiffuse: { value: null }, w: { value: [0, 1, 2, 3].map(() => new T.Vector4()) }, hz: { value: new T.Vector4() }, aspect: { value: 1 }, time: { value: 0 }, vig: { value: .32 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `precision highp float; uniform sampler2D tDiffuse; uniform vec4 w[4]; uniform vec4 hz; uniform float aspect,time,vig; varying vec2 vUv;
  void main(){ vec2 uv=vUv, off=vec2(0.); float gl=0.;
    for(int i=0;i<4;i++){ if(w[i].w>0.){ vec2 d=uv-w[i].xy; d.x*=aspect; float dist=length(d), rad=w[i].z*.42, k=1.-w[i].z, ring=exp(-pow((dist-rad)/(.03+.05*w[i].z),2.)); vec2 dir=dist>1e-4?d/dist:vec2(0.); dir.x/=aspect; off+=dir*ring*w[i].w*k*k*.03; gl+=ring*w[i].w*k*k; } }
    if(hz.w>0.){ vec2 d=uv-hz.xy; d.x*=aspect; float m=smoothstep(hz.z,hz.z*.25,length(d))*hz.w; off+=vec2(sin(uv.y*90.+time*9.)+sin(uv.x*60.-time*7.),cos(uv.x*80.+time*8.))*.0016*m; }
    float ca=min(length(off)*1.6,.025);
    vec3 col=vec3(texture2D(tDiffuse,uv-off*(1.+ca*6.)).r,texture2D(tDiffuse,uv-off).g,texture2D(tDiffuse,uv-off*(1.-ca*6.)).b);
    vec2 v=vUv-.5; col*=1.-dot(v,v)*vig; col+=gl*.035;
    gl_FragColor=vec4(col,1.); }` });

function NomadRaidFX(T, scene, opt = {}) {
  if (typeof NomadVFX === 'undefined' && !opt.engine) throw new Error('NomadRaidFX needs nomad-vfx.js loaded first');
  const fx = opt.engine || NomadVFX(T, scene, { quality: opt.quality == null ? 2 : opt.quality, solid: opt.solid || 0, onShake: opt.onShake, onFlash: opt.onFlash, onStop: opt.onStop, lights: opt.lights, rocks: opt.rocks, smoke: opt.smoke == null ? .55 : opt.smoke });
  const P = fx.prim, V3 = T.Vector3, v3 = (x, y, z) => new V3(x, y, z), add = (p, x, y, z) => v3(p.x + x, p.y + y, p.z + z);
  const time = { value: 0 }, group = new T.Group(); group.name = 'NomadRaidFX'; scene.add(group);
  const BLEND = { transparent: true, depthWrite: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, toneMapped: false };
  const cue = (name, data) => opt.onCue && opt.onCue(name, data);
  const col = h => new T.Color(h);

  /* ----- telegraphs ----- */
  const TG = new T.PlaneGeometry(2, 2, 1, 1); TG.rotateX(-Math.PI / 2); const tpool = [], tlive = [];
  function telegraph(o) {
    let x = tpool.find(q => !q.on);
    if (!x) { const m = new T.Mesh(TG, new T.ShaderMaterial({ ...BLEND, side: T.DoubleSide, uniforms: { xf: { value: new T.Vector4() }, shape: { value: 0 }, R: { value: 1 }, R0: { value: 0 }, ang: { value: .5 }, len: { value: 1 }, wid: { value: .5 }, E: { value: 1 }, prog: { value: 0 }, snap: { value: 0 }, fade: { value: 0 }, time, cE: { value: col('#fff') }, cB: { value: col('#fff') } }, vertexShader: TVS, fragmentShader: TFS })); m.frustumCulled = false; m.renderOrder = 3; group.add(m); x = { m }; tpool.push(x); }
    const u = x.m.material.uniforms, s = SHAPES[o.shape] != null ? SHAPES[o.shape] : 0, R = o.r || 3, c = o.hostile ? HOSTILE : (o.col || ['#ffd27a', '#7a4a10']);
    u.shape.value = s; u.R.value = R; u.R0.value = o.r0 || R * .35; u.ang.value = o.angle || .55; u.len.value = o.len || R; u.wid.value = o.wid || .6; u.cE.value.set(c[0]); u.cB.value.set(c[1]);
    if (s === 3) { u.xf.value.set(u.wid.value + .3, u.len.value / 2 + .3, 0, u.len.value / 2); u.E.value = u.len.value; } else { u.xf.value.set(R + .3, R + .3, 0, 0); u.E.value = R; }
    x.m.position.set(o.at.x, (o.at.y || 0) + (o.y == null ? .035 : o.y), o.at.z); x.m.rotation.y = o.yaw || 0; x.m.visible = true;
    Object.assign(x, { on: true, t0: time.value, d: o.time == null ? 1 : o.time, hold: o.hold || 0, follow: o.follow || null }); tlive.push(x); return x;
  }
  function tickTele() { const now = time.value; for (let i = tlive.length - 1; i >= 0; i--) { const x = tlive[i], u = x.m.material.uniforms, a = now - x.t0, e = a - x.d;
    if (x.follow) x.m.position.set(x.follow.position.x, x.m.position.y, x.follow.position.z);
    u.prog.value = Math.min(1, a / x.d); u.fade.value = Math.min(1, a * 8) * (e > 0 ? Math.max(0, 1 - (e - x.hold) / .32) : 1); u.snap.value = e > 0 ? Math.max(0, 1 - e / .22) : 0;
    if (e > x.hold + .32) { x.on = false; x.m.visible = false; tlive.splice(i, 1); } } }

  /* ----- shield dome ----- */
  const SG = new T.SphereGeometry(1, 48, 20, 0, Math.PI * 2, 0, Math.PI / 2), spool = [], slive = [];
  function shield(o) {
    let x = spool.find(q => !q.on);
    if (!x) { const rp = []; for (let i = 0; i < 4; i++) rp.push(new T.Vector4(0, -99, 0, -99)); const m = new T.Mesh(SG, new T.ShaderMaterial({ ...BLEND, side: T.DoubleSide, uniforms: { k: { value: 0 }, fade: { value: 1 }, time, c1: { value: col('#fff') }, c2: { value: col('#fff') }, c3: { value: col('#fff') }, rp: { value: rp } }, vertexShader: SVS, fragmentShader: SFS })); m.frustumCulled = false; m.renderOrder = 18; group.add(m); x = { m, ri: 0 }; spool.push(x); }
    const u = x.m.material.uniforms, pal = fx.palette[o.el] || fx.palette.water, r = o.r || 1.8; u.c1.value.set(pal[1]); u.c2.value.set(pal[2]); u.c3.value.set(pal[3]); u.rp.value.forEach(v => v.set(0, -99, 0, -99));
    x.m.position.set(o.at.x, o.at.y || 0, o.at.z); x.m.scale.set(r, r * (o.h || .92), r); x.m.visible = true;
    Object.assign(x, { on: true, t0: time.value, d: o.time || 3, follow: o.follow || null, r }); x.ripple = p => { u.rp.value[x.ri++ % 4].set(p.x, p.y, p.z, time.value); }; slive.push(x); return x;
  }
  function tickShield() { const now = time.value; for (let i = slive.length - 1; i >= 0; i--) { const x = slive[i], u = x.m.material.uniforms, a = now - x.t0;
    if (x.follow) x.m.position.set(x.follow.position.x, x.m.position.y, x.follow.position.z);
    u.k.value = Math.min(1, a / .42); u.fade.value = Math.min(1, (x.d - a) / .35); if (a >= x.d) { x.on = false; x.m.visible = false; slive.splice(i, 1); } } }

  /* ----- scorch marks ----- */
  let Qr = opt.engine ? 2 : opt.quality == null ? 2 : opt.quality;
  const bpool = [], blive = [], SCORCH = { fire: 1, dark: 1, light: 1, lightning: 1, arcane: 1, poison: 1 };
  function scorch(p, r, el, life) {
    const cap = [3, 5, 8][Qr | 0]; while (blive.length >= cap) { const o = blive.shift(); o.on = false; o.m.visible = false; } /* burn marks are a draw call each: fewer at low quality */
    let x = bpool.find(q => !q.on) || (bpool.length > 7 ? blive.shift() : null);
    if (!x) { const m = new T.Mesh(TG, new T.ShaderMaterial({ ...BLEND, uniforms: { xf: { value: new T.Vector4() }, R: { value: 1 }, age: { value: 0 }, life: { value: 5 }, seed: { value: 0 }, heat: { value: 1 }, cH: { value: col('#fff') }, cB: { value: col('#fff') } }, vertexShader: TVS, fragmentShader: BFS })); m.frustumCulled = false; m.renderOrder = 2; group.add(m); x = { m }; bpool.push(x); }
    const u = x.m.material.uniforms, pal = fx.palette[el] || fx.palette.fire; u.xf.value.set(r * 1.3, r * 1.3, 0, 0); u.R.value = r; u.life.value = life || 5; u.seed.value = Math.random() * 50; u.age.value = 0; u.heat.value = el === 'fire' ? 1.2 : .6; u.cH.value.set(pal[3]); u.cB.value.set(pal[1]);
    x.m.position.set(p.x, (p.y || 0) + .02, p.z); x.m.rotation.y = Math.random() * 6.28; x.m.visible = true; x.on = true; x.t0 = time.value; if (!blive.includes(x)) blive.push(x); return x;
  }
  function tickScorch() { for (let i = blive.length - 1; i >= 0; i--) { const x = blive[i], a = time.value - x.t0, u = x.m.material.uniforms; u.age.value = a; if (a > u.life.value) { x.on = false; x.m.visible = false; blive.splice(i, 1); } } }

  /* ----- screen post (shockwave / heat) is optional: raid.setPost(NomadRaidFX.bloom(...)) ----- */
  let post = null;
  const wave = (p, k, d) => post && post.wave && post.wave(p, k, d), heatAt = (p, r, d) => post && post.heat && post.heat(p, r, d);
  /* every landed hit: sparks, a small ring; the last hit also scorches the floor, shimmers and kicks the camera */
  function impact(p, el, base, last, R) { const h = add(p, 0, 1, 0), lk = base === 'light' ? .7 : 1; fx.hit(h, el, (last ? 1.05 : .5) * lk); /* light gets smaller sparks: its core is the brightest colour, so stacked sparks burn to white */ wave(add(p, 0, .6, 0), last ? 1 : .32, last ? .75 : .42); cue('kick', last ? 1 : .35);
    if (last) { if (SCORCH[base]) scorch(p, Math.max(1.4, R * .62), el, base === 'fire' ? 6 : 4.5); if (base === 'fire' || base === 'light' || base === 'lightning') heatAt(add(p, 0, 1, 0), R * .9, 2.4); } }

  /* ----- small travelling orb: projectile used by skills ----- */
  function orb(a, b, T0, el, s = 1) { const dir = b.clone().sub(a), L = dir.length(); dir.normalize(); const pal = fx.palette[el] || fx.palette.fire;
    P.spr({ type: P.S.GLOW, p: a, n: 1, keep: 1, dir, spread: 0, spd: [L / T0, L / T0], life: [T0, T0], size: [.9 * s, .7 * s], add: 1, col: [pal[2], pal[1]], g: -99 });
    P.spr({ type: P.S.STAR, p: a, n: 1, keep: 1, dir, spread: 0, spd: [L / T0, L / T0], life: [T0, T0], size: [.8 * s, .6 * s], add: 1, col: [pal[3], pal[2]], g: -99 });
    for (let i = 0; i < 6; i++) P.at(T0 * i / 6, () => P.spr({ type: P.S.STREAK, p: a.clone().lerp(b, i / 6), n: 3, dir: dir.clone().negate(), spread: .25, spd: [1, 3], life: [.15, .3], size: [.12 * s, .03], add: 1, col: [pal[3], pal[1]], stretch: .2, g: -99 })); }

  /* ----- the ten job actions. c = { F, D, el, R, dir, yaw, dist, o, cast(skill, extra, delay), tele(o), at(d, f) } ----- */
  const DEF = {
    crescent: { name: 'Crescent Rend', th: 'ฟันจันทร์เสี้ยว', tag: 'คอมโบ 3 จังหวะ', el: 'wind', R: 3, run(c) { c.tele({ shape: 'cone', at: c.F, yaw: c.yaw, r: Math.min(4.5, c.dist + .8), angle: .5, time: .42 }); return c.cast('slash', {}, 0); } },
    riftstep: { name: 'Riftstep Flurry', th: 'ก้าวมิติพายุดาบ', tag: 'พุ่งฟันรัว', el: 'arcane', R: 2.6, run(c) { c.tele({ shape: 'line', at: c.F, yaw: c.yaw, len: c.dist, wid: .55, time: .32 }); return c.cast('dash', {}, 0); } },
    verdict: { name: 'Sunfall Verdict', th: 'คำพิพากษาตะวัน', tag: 'วงเตือนเรด → เสาแสง', el: 'light', R: 3.2, run(c) { const d = .55; c.tele({ shape: 'circle', at: c.D, r: c.R * .82, time: d + BASE.pillar[0][0] }); return c.cast('pillar', {}, d); } },
    prism: { name: 'Prism Lance', th: 'หอกปริซึม', tag: 'ลำแสงทะลุแนว', el: 'arcane', R: 3, run(c) { c.tele({ shape: 'line', at: c.F, yaw: c.yaw, len: c.dist + 1.6, wid: .7, time: BASE.beam[0][0] }); return c.cast('beam', {}, 0); } },
    starfall: { name: 'Starfall Barrage', th: 'ฝนดาวตก', tag: 'อุกกาบาต 4 ลูก', el: 'fire', R: 3.6, run(c) { c.tele({ shape: 'circle', at: c.D, r: c.R * 1.05, time: BASE.meteor3[0][3], hold: .1 }); return c.cast('meteor3', {}, 0); } },
    aegis: { name: 'Aegis Bastion', th: 'ปราการเอจิส', tag: 'โล่เฮ็กซ์สะท้อนกระสุน', el: 'water', R: 2.4, noImpact: true, own: true, run(c) {
      const F = c.F, sh = shield({ at: F, r: c.R * .85, el: c.el, time: 3.4, follow: c.o.follow }); P.decal(P.D.RUNE, F, c.R * 1.1, 3.4, c.el); P.decal(P.D.SHOCK, F, c.R * 1.3, .6, c.el); P.gather(add(F, 0, 1.2), 18, c.el, { d: .35 }); P.pop(add(F, 0, 1.2), c.el, 1.1); cue('shake', .25);
      const foe = c.o.hostileEl || 'dark', H = [];
      [1.0, 1.45, 1.8, 2.15].forEach((t, i) => { const sp = add(c.D, (i - 1.5) * .7, 1.3, 0), hitP = F.clone().add(sp.clone().sub(F).setY(0).normalize().multiplyScalar(sh.r)); hitP.y = F.y + 1.1; const T0 = .42; c.at(t - T0, () => orb(sp, hitP, T0, foe, .8)); H.push(t);
        c.at(t, () => { sh.ripple(hitP); P.pop(hitP, c.el, .7); P.streaks(hitP, 10, c.el, { spd: [3, 8], lo: .1 }); cue('shake', .18); }); });
      c.at(2.9, () => { P.decal(P.D.SHOCK, F, c.R * 1.5, .5, c.el); P.streaks(add(F, 0, 1), 22, c.el, { spd: [6, 12] }); });
      return { hits: H, dur: 3.6 }; } },
    tempest: { name: 'Tempest Chain', th: 'โซ่อัสนี', tag: 'สายฟ้าโซ่ + พายุ', el: 'lightning', R: 3, run(c) { const h = add(c.F, 0, 1.3), t = add(c.D, 0, 1.1); [.05, .16, .27].forEach(d => c.at(d, () => { P.bolt(h, t, c.el, { w: .34, d: .16, jag: .3 }); P.pop(t, c.el, .5); })); c.tele({ shape: 'circle', at: c.D, r: c.R, time: .62 }); return c.cast('lightning', { topdown: true }, 0); } },
    requiem: { name: 'Glacial Requiem', th: 'บทเพลงธารน้ำแข็ง', tag: 'วงโดนัท (ยืนกลางรอด)', el: 'ice', R: 3.6, run(c) { const d = .45; c.tele({ shape: 'donut', at: c.D, r: c.R, r0: 1.1, time: d + .6 }); return c.cast('blizzard', {}, d); } },
    cleave: { name: 'Tectonic Cleave', th: 'ผ่าแผ่นดิน', tag: 'กรวยเตือน → แผ่นดินแยก', el: 'fire', R: 3, run(c) { const d = .25; c.tele({ shape: 'cone', at: c.F, yaw: c.yaw, r: c.dist + 1.8, angle: .32, time: d + BASE.quake[0][0] }); return c.cast('quake', {}, d); } },
    horizon: { name: 'Event Horizon', th: 'ขอบฟ้าเหตุการณ์', tag: 'ท่าไม้ตาย', el: 'dark', R: 3.6, ult: true, own: true, run(c) {
      cue('dim', { k: .72, dur: 4.6 }); cue('zoom', { k: 1.16, dur: 4.6 }); P.gather(add(c.F, 0, 1.3), 30, c.el, { r: 2.6, d: .6, s: 1.6 }); P.decal(P.D.RUNE, c.F, 2.2, 1.4, c.el);
      c.tele({ shape: 'circle', at: c.D, r: c.R * 1.45, time: 2.75, hold: .1 }); const a = c.cast('vortex', {}, .7), b = c.cast('nova3', { from: c.D }, 2.4);
      c.at(.7 + 2.03, () => { wave(add(c.D, 0, 1.5, 0), 1.6, 1.1); cue('stop', 140); }); c.at(3.55, () => cue('flash', 1)); return { hits: a.hits.concat(b.hits), dur: 5.4 }; } }
  };
  const ORDER = Object.keys(DEF);

  /* custom colours: one tint per skill, rebuilt only when the colours change */
  const tints = {};
  function elFor(id, o) { const d = DEF[id], base = o.el || d.el; if (!o.colors) return base; const key = id + ':' + o.colors.join(','); if (!tints[key]) tints[key] = fx.tint('t_' + id + '_' + Object.keys(tints).length, base, o.colors); return tints[key]; }

  function playSkill(id, from, to, o = {}) {
    const d = DEF[id]; if (!d) throw new Error('unknown skill ' + id);
    const F = from.clone(), D = (to || from).clone(), dir = D.clone().sub(F); dir.y = 0; const dist = Math.max(.5, dir.length()); if (dir.lengthSq() < 1e-4) dir.set(0, 0, 1); dir.normalize();
    const el = elFor(id, o), R = (o.R || d.R) * (o.scale || 1), pal = fx.palette[el] || fx.palette.fire, teleCol = o.hostile ? HOSTILE : [pal[2], pal[0]];
    const c = { F, D, el, R, dir, dist, yaw: Math.atan2(dir.x, dir.z), o,
      at: (t, f) => P.at(t, f),
      tele: x => telegraph({ col: teleCol, hostile: o.hostile, ...x }),
      cast: (k, extra, delay) => { const go = () => fx.cast(k, { from: F, to: D, el, R, ground: o.ground == null ? D.y : o.ground, seed: o.seed, ...extra }); if (delay > 0) P.at(delay, go); else go(); const b = BASE[k] || [[.5], 2]; return { hits: b[0].map(h => h + delay), dur: b[1] + delay }; } };
    /* anticipation: a rune under the caster and energy pulled in, so everyone sees who is casting */
    if (!d.own && o.charge !== false) { P.decal(P.D.RUNE, F, 1.3, .7, el); P.gather(add(F, 0, 1.1, 0), 10, el, { r: 1.3, d: .32 }); }
    const r = d.run(c); r.lead = r.hits[0]; r.id = id; const base = o.el || d.base || d.el, imp = o.impact !== false && !d.noImpact, hp = d.hitAt ? d.hitAt(c) : D;
    r.hits.forEach((h, i) => P.at(h, () => { const last = i === r.hits.length - 1; if (imp) impact(hp, el, base, last, R); if (o.onHit) o.onHit(i, r.hits.length, r); }));
    if (o.onEnd) P.at(r.dur, () => o.onEnd(r));
    return r;
  }

  function tick(dt, cam) { time.value += dt; fx.tick(dt, cam); tickTele(); tickShield(); tickScorch(); if (post && post.tick) post.tick(dt, cam); }
  function warm(renderer, cam) { telegraph({ at: v3(0, -50, 0), time: .01 }); const s = shield({ at: v3(0, -50, 0), time: .01 }); scorch(v3(0, -50, 0), 1, 'fire', .01); fx.warm(renderer, cam); renderer.compile(scene, cam); tick(.02, cam); }
  function clear() { fx.clear(); tlive.concat(slive).forEach(x => { x.on = false; x.m.visible = false; }); tlive.length = slive.length = 0; if (post && post.clear) post.clear(); }
  function define(id, def) { DEF[id] = def; if (!ORDER.includes(id)) ORDER.push(id); }

  return { playSkill, telegraph, shield, orb, scorch, cue, heat: heatAt, def: id => DEF[id], impact: (p, el, last, R) => impact(p, el, el, last, R || 3), wave, setPost: p => { post = p; }, tick, warm, clear, define, fx, group,
    get skills() { return ORDER.map(id => { const d = DEF[id]; return { id, name: d.name, th: d.th, tag: d.tag, el: d.el, ult: !!d.ult, group: d.group || 'raid', hero: d.hero || '', foe: !!d.foe, pat: d.pat || null }; }); },
    elements: fx.elements, palette: fx.palette, setQuality: q => { Qr = q; fx.setQuality(q); }, setSolid: v => fx.setSolid(v), get active() { return fx.active + tlive.length + slive.length; } };
}

/* Optional HDR glow. Needs EffectComposer, RenderPass, UnrealBloomPass (+ CopyShader, LuminosityHighPassShader) from three/examples/js.
   Everything renders into one sRGB half-float target, so the engine's colours and the scene's lit materials match with or without bloom. */
NomadRaidFX.bloom = function (T, renderer, scene, camera, o = {}) {
  if (!T.EffectComposer || !T.UnrealBloomPass || !T.ShaderPass) return null;
  const sz = renderer.getDrawingBufferSize(new T.Vector2());
  const hf = renderer.capabilities.isWebGL2 || renderer.extensions.has('OES_texture_half_float'); /* WebGL1 without half floats falls back to 8-bit */
  const rt = new T.WebGLRenderTarget(sz.x, sz.y, { type: hf ? T.HalfFloatType : T.UnsignedByteType, format: T.RGBAFormat, encoding: T.sRGBEncoding, minFilter: T.LinearFilter, magFilter: T.LinearFilter });
  const comp = new T.EffectComposer(renderer, rt), rp = new T.RenderPass(scene, camera), scale = o.scale || .5;
  const bp = new T.UnrealBloomPass(new T.Vector2(sz.x * scale, sz.y * scale), o.strength == null ? .2 : o.strength, o.radius == null ? .28 : o.radius, o.threshold == null ? .9 : o.threshold);
  const wp = new T.ShaderPass(WaveShader(T)); comp.addPass(rp); comp.addPass(bp); comp.addPass(wp); /* last pass: waves + heat + vignette, writes display colours as they are */
  const W = [], U = wp.uniforms, pv = new T.Vector3(); let H = null, clock = 0;
  const toUV = (p, c) => { pv.copy(p).project(c || camera); return [pv.x * .5 + .5, pv.y * .5 + .5]; };
  const self = { comp, pass: bp, waves: wp, enabled: true, scale, camera,
    setSize(w, h) { comp.setPixelRatio(renderer.getPixelRatio()); comp.setSize(w, h); const s = renderer.getDrawingBufferSize(new T.Vector2()); bp.setSize(Math.max(64, s.x * self.scale | 0), Math.max(64, s.y * self.scale | 0)); U.aspect.value = w / h; },
    /* ring of refraction from a world point; k = strength (1 = big hit), d = seconds */
    wave(p, k = 1, d = .6) { if (W.length > 3) W.shift(); W.push({ p: p.clone(), k, d, t: clock }); },
    /* shimmering hot air over a world point for d seconds; r = world radius */
    heat(p, r = 2, d = 2) { H = { p: p.clone(), r, d, t: clock }; },
    tick(dt, cam) { clock += dt; U.time.value = clock; const c = cam || camera;
      for (let i = W.length - 1; i >= 0; i--) if (clock - W[i].t > W[i].d) W.splice(i, 1);
      for (let i = 0; i < 4; i++) { const w = W[i], u = U.w.value[i]; if (!w) { u.w = 0; continue; } const q = toUV(w.p, c); u.x = q[0]; u.y = q[1]; u.z = (clock - w.t) / w.d; u.w = w.k; }
      if (H && clock - H.t < H.d) { const q = toUV(H.p, c), e = toUV(pv.copy(H.p).addScaledVector(new T.Vector3().setFromMatrixColumn(c.matrixWorld, 0), H.r), c); const k = (clock - H.t) / H.d; U.hz.value.set(q[0], q[1], Math.abs(e[0] - q[0]) * U.aspect.value + .02, Math.min(1, k * 6) * (1 - k)); } else U.hz.value.w = 0; },
    clear() { W.length = 0; H = null; },
    render(dt) { comp.render(dt); } };
  return self;
};
return NomadRaidFX;
});
