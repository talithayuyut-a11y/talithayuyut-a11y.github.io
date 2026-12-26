/* Dungeon Lava R8 realism layer (Claude build, frontend only).
   Three.js r128. Never reads or writes save data, accounts or the server.
   attach(renderer, scene, camera) is called once by game39.html after the
   V46/V54 visual controller. hit()/kill() are called from hurt().

   What it adds, cheapest first:
   - Terrain: smooths the two-tone checker between neighbouring ground blocks and
     adds world-space macro/micro variation plus soft block-edge and base
     occlusion, so fields read as worn earth instead of a board game grid.
   - Lava: slow moving crust and hot veins in the emissive, instead of one flat orange.
   - Air: drifting ash and embers around the camera (one Points draw call).
   - Impact: dark blood/ichor shards and ground splats that fade, and a little
     camera kick on heavy hits, through the game's own `shake` value.
   - Film grain overlay (CSS, no extra render pass).
   Everything scales down on slow frames and can be switched off with
   localStorage 'dlRealismR8' = 'off'. Heroes' faces and models are never touched. */
(function () {
  'use strict';
  if (typeof THREE === 'undefined') return;
  const OFF = (() => { try { return localStorage.getItem('dlRealismR8') === 'off'; } catch (e) { return false; } })();
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = typeof matchMedia === 'function' && matchMedia('(pointer:coarse)').matches;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const state = { attached: false, tier: mobile ? 1 : 2, patched: 0, smoothed: 0, lava: 0, slowFrames: 0, frames: 0, last: 0 };
  const time = { value: 0 };
  let renderer = null, scene = null, cam = null, origRender = null, grainEl = null;

  // ---------- shared noise texture (tileable value noise, 128px) ----------
  let noiseTex = null;
  function noise() {
    if (noiseTex) return noiseTex;
    const n = 128, c = document.createElement('canvas'); c.width = c.height = n;
    const x = c.getContext('2d'), img = x.createImageData(n, n);
    let seed = 8086; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
    const layer = (cells) => { const g = []; for (let i = 0; i < cells * cells; i++) g.push(rnd()); return (u, v) => {
      const fx = u * cells, fy = v * cells, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0;
      const s = t => t * t * (3 - 2 * t), at = (i, j) => g[((j % cells + cells) % cells) * cells + ((i % cells + cells) % cells)];
      const a = at(x0, y0), b = at(x0 + 1, y0), c2 = at(x0, y0 + 1), d = at(x0 + 1, y0 + 1);
      return (a + (b - a) * s(tx)) + ((c2 + (d - c2) * s(tx)) - (a + (b - a) * s(tx))) * s(ty); }; };
    const L = [layer(4), layer(8), layer(16), layer(32)], G = [layer(6), layer(24)], B = [layer(64)];
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const u = i / n, v = j / n, k = (j * n + i) * 4;
      img.data[k] = 255 * clamp(L[0](u, v) * .45 + L[1](u, v) * .28 + L[2](u, v) * .17 + L[3](u, v) * .10, 0, 1);
      img.data[k + 1] = 255 * clamp(G[0](u, v) * .6 + G[1](u, v) * .4, 0, 1);
      img.data[k + 2] = 255 * B[0](u, v);
      img.data[k + 3] = 255;
    }
    x.putImageData(img, 0, 0);
    noiseTex = new THREE.CanvasTexture(c);
    noiseTex.wrapS = noiseTex.wrapT = THREE.RepeatWrapping;
    noiseTex.minFilter = THREE.LinearMipmapLinearFilter; noiseTex.magFilter = THREE.LinearFilter;
    return noiseTex;
  }

  // ---------- terrain shader patch ----------
  const VERT_DECL = '\nvarying vec3 vR8W;\nvarying vec3 vR8L;\nvarying vec3 vR8N;';
  const VERT_BODY = '\nvR8L=position;vR8N=normal;{vec4 r8w=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nr8w=instanceMatrix*r8w;\n#endif\nvR8W=(modelMatrix*r8w).xyz;}';
  const FRAG_DECL = '\nuniform sampler2D r8Noise;uniform float r8Time;uniform float r8Amt;varying vec3 vR8W;varying vec3 vR8L;varying vec3 vR8N;';
  const GROUND = `
{float r8top=step(.5,vR8N.y);vec4 r8a=texture2D(r8Noise,vR8W.xz*.021);vec4 r8b=texture2D(r8Noise,vR8W.xz*.17+.37);
 float r8macro=mix(.76,1.15,r8a.r);float r8micro=mix(.90,1.07,r8b.b);
 vec2 r8e=abs(vR8L.xz);float r8edge=1.-smoothstep(.43,.5,max(r8e.x,r8e.y))*.09;
 vec3 r8hue=mix(vec3(1.04,1.0,.93),vec3(.94,1.0,1.05),r8a.g);
 vec3 r8t=r8hue*r8macro*r8micro*r8edge;
 float r8s=texture2D(r8Noise,vec2(vR8W.x+vR8W.z,vR8W.y)*.23).r;
 float r8ao=mix(.70,1.0,smoothstep(-.5,.45,vR8L.y));
 vec3 r8side=vec3(mix(.86,1.08,r8s)*r8ao);
 diffuseColor.rgb*=mix(vec3(1.),mix(r8side,r8t,r8top),r8Amt);}`;
  const LAVA = `
{vec2 r8p=vR8W.xz*.11;float r8n=texture2D(r8Noise,r8p+vec2(r8Time*.011,r8Time*.007)).r;float r8m=texture2D(r8Noise,r8p*2.7-vec2(r8Time*.017,-r8Time*.013)).r;
 float r8v=smoothstep(.36,.72,r8n*.62+r8m*.48);float r8crust=1.-smoothstep(.18,.42,r8n*.7+r8m*.3);
 totalEmissiveRadiance*=mix(1.,(.42+1.15*r8v)*(1.-r8crust*.55)*(.93+.07*sin(r8Time*1.7+vR8W.x*.9)),r8Amt);
 diffuseColor.rgb*=mix(1.,.55+.45*r8v,r8Amt);}`;

  function patchMaterial(mat, kind) {
    if (!mat || mat.userData.r8) return;
    mat.userData.r8 = kind;
    const prev = mat.onBeforeCompile, prevKey = mat.customProgramCacheKey.bind(mat);
    const amt = { value: 1 };
    mat.userData.r8Amt = amt;
    mat.onBeforeCompile = function (sh, r) {
      prev.call(this, sh, r);
      sh.uniforms.r8Noise = { value: noise() }; sh.uniforms.r8Time = time; sh.uniforms.r8Amt = amt;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>' + VERT_DECL)
        .replace('#include <begin_vertex>', '#include <begin_vertex>' + VERT_BODY);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>' + FRAG_DECL);
      if (kind === 'lava') sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>' + LAVA);
      else sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>' + GROUND);
    };
    mat.customProgramCacheKey = () => prevKey() + '|r8:' + kind;
    mat.needsUpdate = true;
    state.patched++;
    if (kind === 'lava') state.lava++;
  }

  // Pull each ground block's colour toward its 3x3 neighbourhood so the
  // alternating palette reads as soft patches; biome borders keep their shape
  // because neighbours across a border are already different colours.
  function smoothColours(im) {
    if (!im.instanceColor || im.userData.r8Smoothed) return;
    const n = im.count, A = im.instanceMatrix.array, C = im.instanceColor.array;
    const cells = new Map();
    for (let i = 0; i < n; i++) {
      const sx = Math.hypot(A[i * 16], A[i * 16 + 1], A[i * 16 + 2]);
      if (sx < .7 || sx > 1.4) continue; // only unit ground blocks
      const k = Math.round(A[i * 16 + 12]) + ',' + Math.round(A[i * 16 + 14]);
      const y = A[i * 16 + 13], prev = cells.get(k);
      if (!prev || y > prev.y) cells.set(k, { i, y });
    }
    if (cells.size < n * .35) return; // mostly stacks or props, leave alone
    im.userData.r8Smoothed = 1;
    const src = C.slice(), w = .62;
    for (const [k, c] of cells) {
      const [x, z] = k.split(',').map(Number); let r = 0, g = 0, b = 0, m = 0;
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
        const q = cells.get((x + dx) + ',' + (z + dz)); if (!q || Math.abs(q.y - c.y) > 1.1) continue;
        r += src[q.i * 3]; g += src[q.i * 3 + 1]; b += src[q.i * 3 + 2]; m++;
      }
      if (m < 3) continue;
      const i3 = c.i * 3;
      C[i3] = src[i3] * (1 - w) + r / m * w; C[i3 + 1] = src[i3 + 1] * (1 - w) + g / m * w; C[i3 + 2] = src[i3 + 2] * (1 - w) + b / m * w;
    }
    im.instanceColor.needsUpdate = true; state.smoothed++;
  }

  // allowSmooth: only from prepareWorld(), which game39.html calls once, right
  // before the V46 culler snapshots the instance colours. Later colour writes
  // would be overwritten by that culler.
  function scanWorld(allowSmooth) {
    if (!scene || OFF) return;
    scene.traverse(o => {
      // instanceMatrix.count is the batch size; o.count is what the culler shows now.
      const cap = o.isInstancedMesh ? o.instanceMatrix.count : 0;
      if (!o.isInstancedMesh || cap < 120) return;
      for (const m of [].concat(o.material)) {
        if (!m || !m.isMeshLambertMaterial) continue;
        const hot = m.emissive && m.emissive.getHex() !== 0;
        if (hot && m.emissive.r > .6 && m.emissive.g > .3) { patchMaterial(m, 'lava'); continue; }
        if (hot || cap < 600) continue;
        patchMaterial(m, 'ground');
        if (allowSmooth === true) smoothColours(o);
      }
    });
  }

  // ---------- ash and embers ----------
  let air = null;
  function makeAir() {
    const N = mobile ? 170 : 260, g = new THREE.BufferGeometry(), P = new Float32Array(N * 3), Cc = new Float32Array(N * 3), seed = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      P[i * 3] = (Math.random() - .5) * 34; P[i * 3 + 1] = Math.random() * 12; P[i * 3 + 2] = (Math.random() - .5) * 34; seed[i] = Math.random();
      const ember = Math.random() < .38, c = new THREE.Color(ember ? 0xff7a2a : 0x9c938f);
      if (ember) c.offsetHSL(Math.random() * .05 - .02, 0, Math.random() * .12);
      Cc[i * 3] = c.r; Cc[i * 3 + 1] = c.g; Cc[i * 3 + 2] = c.b;
    }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(Cc, 3));
    const dot = document.createElement('canvas'); dot.width = dot.height = 32;
    const d = dot.getContext('2d'), gr = d.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.35, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    d.fillStyle = gr; d.fillRect(0, 0, 32, 32);
    const m = new THREE.PointsMaterial({ size: .16, map: new THREE.CanvasTexture(dot), vertexColors: true, transparent: true, opacity: .75, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true, fog: true });
    air = new THREE.Points(g, m); air.name = 'R8 ash and embers'; air.frustumCulled = false; air.renderOrder = 3; air.userData.seed = seed; air.userData.N = N;
    scene.add(air);
  }
  function stepAir(dt) {
    if (!air || !cam) return;
    const P = air.geometry.attributes.position, A = P.array, s = air.userData.seed, N = air.userData.N;
    // Centre the volume on the point the camera looks at, on the ground.
    const dir = new THREE.Vector3(); cam.getWorldDirection(dir);
    const t = dir.y < -.05 ? -cam.position.y / dir.y * .8 : 14;
    const cx = cam.position.x + dir.x * t, cz = cam.position.z + dir.z * t, cy = Math.max(0, cam.position.y + dir.y * t);
    const live = state.tier === 0 ? Math.floor(N * .45) : N;
    air.geometry.setDrawRange(0, live);
    for (let i = 0; i < live; i++) {
      const k = i * 3, sp = .25 + s[i] * .7;
      A[k] += Math.sin(time.value * .6 + s[i] * 40) * dt * .35 + dt * .18;
      A[k + 1] += dt * sp * (s[i] > .62 ? 1.1 : .35);
      A[k + 2] += Math.cos(time.value * .5 + s[i] * 23) * dt * .3;
      let dx = A[k] - cx, dz = A[k + 2] - cz;
      if (dx > 17) A[k] -= 34; else if (dx < -17) A[k] += 34;
      if (dz > 17) A[k + 2] -= 34; else if (dz < -17) A[k + 2] += 34;
      if (A[k + 1] > cy + 11 || A[k + 1] < cy - 1) A[k + 1] = cy - .5 + Math.random() * .8;
    }
    P.needsUpdate = true;
  }

  // ---------- impact: shards + ground splats ----------
  let shards = null, splats = [], splatTex = null;
  const SHARDS = 120, sh = [];
  const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpE = new THREE.Euler(), tmpS = new THREE.Vector3(), tmpP = new THREE.Vector3();
  function makeImpact() {
    const g = new THREE.TetrahedronGeometry(.07, 0);
    shards = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: 0xffffff, fog: true }), SHARDS);
    shards.name = 'R8 impact shards'; shards.frustumCulled = false; shards.count = 0;
    shards.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    shards.setColorAt(0, new THREE.Color(0)); shards.instanceColor.setUsage(THREE.DynamicDrawUsage);
    scene.add(shards);
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
    for (let i = 0; i < 9; i++) { const r = i ? 3 + Math.random() * 8 : 17, a = Math.random() * 6.28, d = i ? 12 + Math.random() * 15 : 0;
      x.fillStyle = 'rgba(255,255,255,' + (i ? .8 : .95) + ')'; x.beginPath(); x.arc(32 + Math.cos(a) * d, 32 + Math.sin(a) * d, r, 0, 6.28); x.fill(); }
    splatTex = new THREE.CanvasTexture(c);
  }
  function splat(p, color, size) {
    if (!splatTex) return;
    let s = splats.find(q => q.life <= 0);
    if (!s) {
      if (splats.length >= 28) s = splats.reduce((a, b) => a.life < b.life ? a : b);
      else {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: splatTex, transparent: true, depthWrite: false, opacity: .8, fog: true, polygonOffset: true, polygonOffsetFactor: -2 }));
        m.rotation.x = -Math.PI / 2; m.renderOrder = 1; m.name = 'R8 ground splat'; scene.add(m);
        s = { m, life: 0 }; splats.push(s);
      }
    }
    s.m.position.set(p.x + (Math.random() - .5) * .4, p.y + .035, p.z + (Math.random() - .5) * .4);
    s.m.rotation.z = Math.random() * 6.28; s.m.scale.setScalar(size); s.m.material.color.setHex(color); s.m.visible = true; s.life = s.max = 7;
  }
  function spray(p, color, n, power) {
    if (!shards) return;
    for (let i = 0; i < n; i++) {
      let q = sh.find(x => x.l <= 0); if (!q) { if (sh.length >= SHARDS) break; q = {}; sh.push(q); }
      const a = Math.random() * 6.283, sp = (1.2 + Math.random() * 2.4) * power;
      q.p = new THREE.Vector3(p.x, p.y + .9 + Math.random() * .5, p.z); q.v = new THREE.Vector3(Math.cos(a) * sp, 1.6 + Math.random() * 2.6 * power, Math.sin(a) * sp);
      q.r = new THREE.Vector3(Math.random() * 6, Math.random() * 6, Math.random() * 6); q.l = q.max = .45 + Math.random() * .4; q.c = new THREE.Color(color).offsetHSL(0, 0, (Math.random() - .5) * .12); q.s = .6 + Math.random() * .9;
    }
  }
  function stepImpact(dt) {
    if (shards) {
      let k = 0;
      for (const q of sh) {
        if (q.l <= 0) continue; q.l -= dt; q.v.y -= 9.8 * dt; q.p.addScaledVector(q.v, dt);
        if (q.ground !== undefined && q.p.y < q.ground) { q.p.y = q.ground; q.v.multiplyScalar(.3); }
        const f = clamp(q.l / q.max, 0, 1);
        tmpE.set(q.r.x * (1 - f) * 3, q.r.y * (1 - f) * 3, q.r.z); tmpQ.setFromEuler(tmpE); tmpS.setScalar(q.s * (.4 + .6 * f));
        tmpM.compose(q.p, tmpQ, tmpS); shards.setMatrixAt(k, tmpM); shards.setColorAt(k, q.c); k++;
      }
      shards.count = k; if (k) { shards.instanceMatrix.needsUpdate = true; shards.instanceColor.needsUpdate = true; }
    }
    for (const s of splats) {
      if (s.life <= 0) continue; s.life -= dt;
      s.m.material.opacity = .78 * clamp(s.life / 2.2, 0, 1); if (s.life <= 0) s.m.visible = false;
    }
  }
  // Blood for flesh, ichor for undead/spirits, rock chips for golems and constructs.
  function bodyColour(u) {
    const k = String(u.kind || '');
    if (/golem|rock|stone|crys|ice|yeti|snow|guardian|g_/.test(k)) return 0x5e5652;
    if (/skel|wraith|ghost|spirit|bloom|sin|shadow|bat/.test(k)) return 0x2a1630;
    return 0x5a0b0b;
  }
  let hitCount = 0;
  function hit(u, d, kind, atk, gfx) {
    if (OFF || !state.attached || !u || !u.root) return 0;
    hitCount++;
    if (gfx && gfx.fx === false) return 0;
    const p = u.root.position, big = u.max ? d / u.max : .1;
    const col = u.side === 'h' ? 0x6a0d0d : bodyColour(u);
    const n = state.tier === 0 ? 3 : Math.round(clamp(4 + big * 30, 4, 12));
    spray(p, col, n, clamp(.8 + big * 3, .8, 1.8));
    for (const q of sh) if (q.l > 0 && q.ground === undefined) q.ground = p.y + .04;
    if (big > .06 && Math.random() < .55) splat(p, col, clamp(.5 + big * 4, .5, 1.3));
    // Camera kick only for hits that matter to the player: heroes taking a
    // heavy blow, or a crit/skill landing on a boss.
    if (reduced) return 0;
    if (u.side === 'h' && big > .12) return clamp(big * .9, .08, .28);
    if (u.side === 'e' && u.pack && (u.pack.boss || u.pack.guard) && (kind === 'c' || big > .05)) return .12;
    return 0;
  }
  function kill(u, gfx) {
    if (OFF || !state.attached || !u || !u.root || (gfx && gfx.fx === false)) return;
    const col = u.side === 'h' ? 0x6a0d0d : bodyColour(u);
    spray(u.root.position, col, state.tier === 0 ? 5 : 14, 1.5);
    splat(u.root.position, col, (u.pack && u.pack.boss) ? 2.2 : 1.25);
  }

  // ---------- film grain ----------
  function makeGrain(view) {
    if (!view || grainEl) return;
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), img = x.createImageData(128, 128);
    for (let i = 0; i < img.data.length; i += 4) { const v = 128 + (Math.random() - .5) * 190; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
    x.putImageData(img, 0, 0);
    grainEl = document.createElement('div'); grainEl.id = 'r8grain'; grainEl.setAttribute('aria-hidden', 'true');
    const st = document.createElement('style');
    st.textContent = '#r8grain{position:absolute;inset:-64px;pointer-events:none;z-index:2;opacity:.06;mix-blend-mode:overlay;background:url(' + c.toDataURL() + ');animation:r8g .6s steps(5) infinite}' +
      '@keyframes r8g{0%{transform:translate(0,0)}20%{transform:translate(-37px,21px)}40%{transform:translate(19px,-44px)}60%{transform:translate(-11px,33px)}80%{transform:translate(42px,8px)}100%{transform:translate(0,0)}}' +
      '@media (prefers-reduced-motion:reduce){#r8grain{animation:none}}';
    document.head.appendChild(st);
    const canvas = renderer.domElement; canvas.insertAdjacentElement('afterend', grainEl);
  }

  // ---------- frame hook ----------
  function frame(now) {
    const dt = state.last ? clamp((now - state.last) / 1000, 0, .05) : .016; state.last = now;
    time.value += dt;
    // Slow frames for ~3 s drop to the light tier; it stays there.
    state.frames++; if (dt > .045) state.slowFrames++;
    if (state.frames >= 90) {
      if (state.tier > 0 && state.slowFrames > 60) { state.tier = 0; if (grainEl) grainEl.style.display = 'none'; for (const s of splats) s.m.visible = false; }
      state.frames = 0; state.slowFrames = 0;
    }
    stepAir(dt); stepImpact(dt);
  }

  function attach(r, s, c) {
    if (OFF || state.attached || !r || !s || !c) return;
    renderer = r; scene = s; cam = c; state.attached = true;
    makeAir(); makeImpact();
    try { makeGrain(r.domElement.parentElement); } catch (e) { /* cosmetic */ }
    // The world is built after attach; scan when terrain exists, then again
    // after late frontier batches.
    [800, 2500, 6000, 12000].forEach(ms => setTimeout(() => scanWorld(false), ms));
    origRender = r.render;
    r.render = function (sc, ca) { if (ca === cam) frame(performance.now()); return origRender.apply(this, arguments); };
  }

  function detach() {
    if (!state.attached) return;
    if (renderer && origRender) renderer.render = origRender;
    scene && scene.traverse(o => { for (const m of [].concat(o.material || [])) if (m && m.userData && m.userData.r8Amt) m.userData.r8Amt.value = 0; });
    for (const o of [air, shards]) if (o) scene.remove(o);
    for (const s2 of splats) scene.remove(s2.m);
    if (grainEl) grainEl.remove();
    state.attached = false;
  }

  function prepareWorld(s) { if (s && !scene) scene = s; scanWorld(true); }
  window.NomadRealismR8 = Object.freeze({ attach, detach, hit, kill, prepareWorld, scan: () => scanWorld(false), get state() { return Object.assign({ shards: shards ? shards.count : 0, splats: splats.filter(q => q.life > 0).length, hits: hitCount }, state); } });
})();
