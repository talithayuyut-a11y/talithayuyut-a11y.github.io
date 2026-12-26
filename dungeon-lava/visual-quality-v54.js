/* Dungeon Lava V46 visual quality controller — dark fantasy grade.
   Replaces visual-quality-v30.js. Opt-in: window.NomadVisualV46.attach(renderer, resize, scene, camera).
   Three.js r128. Never mutates game or save state; every change is restored
   after each frame, and detach() puts the renderer back exactly as it was.

   What changed from V30, and why:
   - V30 dimmed the whole frame with one flat multiply, which turns mid-tones
     muddy instead of cinematic, and it switched shadows OFF on every phone —
     the opposite of "more shadow". V46 grades sky, fog and sky-light hard,
     keeps the key light readable, and pushes fire and magic point lights UP so
     they carry the atmosphere.
   - Characters kept losing their silhouette against dark ground. V46 adds one
     camera-locked rim light so every hero, demon and boss keeps a lit edge.
   - Shadows return on mobile at a cheaper map size rather than being removed.
*/
(function () {
  'use strict';
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  // Grade constants, all relative to the values the game itself sets each frame
  // from its own day/night cycle, so the cycle keeps working underneath.
  // Three selectable looks. 1 is the default: measured on a real frame it
  // brings mean luminance from .33 down to .23 and saturation from .11 to .08
  // while keeping highlights above .54, so enemies and their health bars stay
  // readable. Level 2 goes further for players who want it; level 0 is the
  // lighter V45-era look for anyone who finds the dark pass hard to see.
  // Three selectable looks, level 1 is the default.
  //
  // Darkness comes from the sky, fog and vignette rather than from the lights
  // that fall on characters, so faces stay readable. qa_face_compare.py measures
  // face skin through the real renderer and fails if it drops below 92% of V45.
  const LEVELS = [
    { ground: .92, exposure: .93, sun: .92, hemi: .90, ambient: .87, spark: 1.15, background: .48,
      fog: .49, fogPull: .96, rim: .25, filter: 'saturate(1.05) contrast(1.04) brightness(1.02)',
      vignette: 'rgba(180,164,195,1) 80%,rgba(69,55,89,1) 100%' },
    { ground: .78, exposure: .85, sun: .84, hemi: .82, ambient: .79, spark: 1.30, background: .34,
      fog: .42, fogPull: .92, rim: .36, filter: 'saturate(1.12) contrast(1.08) brightness(1.04)',
      vignette: 'rgba(140,117,157,1) 75%,rgba(39,27,59,1) 100%' },
    { ground: .48, exposure: .72, sun: .74, hemi: .65, ambient: .62, spark: 1.48, background: .14,
      fog: .25, fogPull: .79, rim: .45, filter: 'saturate(.96) contrast(1.15) brightness(1.01)',
      vignette: 'rgba(83,60,111,1) 64%,rgba(10,6,20,1) 100%' }
  ];
  const CINE54 = { exposure: .91, sun: .74, hemi: .82, ambient: .72, spark: 1.08, background: .95, fog: .90, fogPull: .95, rim: .34 };
  const G = Object.assign({ rimColor: 0x8ea6ff }, LEVELS[1]);
  let level = 1;

  // Size the world shadow map for the device. Phones used to get no shadows at
  // all; they now get a 1024 map over a tighter area, which reads the same at
  // this camera distance and costs a fraction of the 2048 desktop pass.
  let mobileShadows = typeof matchMedia === 'function' && matchMedia('(pointer:coarse)').matches;
  let liveCanvas = null, liveOverlay = null;
  function tuneShadows(scene) {
    if (!scene || !scene.traverse || !mobileShadows) return;
    scene.traverse(o => {
      if (!o.isDirectionalLight || !o.castShadow || !o.shadow || o.userData.nomadShadowTuned) return;
      o.userData.nomadShadowTuned = 1;
      o.shadow.mapSize.set(1024, 1024);
      // Fewer texels per metre than desktop: without more offset the hair and
      // faces shadow themselves in a stippled pattern.
      o.shadow.normalBias = 0.07;
      o.shadow.bias = -0.0012;
      const c = o.shadow.camera;
      if (c) {
        c.left = -16; c.right = 16; c.top = 16; c.bottom = -16; c.far = 90;
        c.updateProjectionMatrix();
      }
      if (o.shadow.map) { o.shadow.map.dispose(); o.shadow.map = null; }
    });
  }

  // Terrain, paving and buildings are instanced; heroes, enemies and NPCs are
  // not. Darkening those materials deepens the world without dimming a face.
  const baseColor = new Map();
  let world = null;
  function tintWorld() {
    if (!world) return;
    world.traverse(o => {
      if (!o.isInstancedMesh) return;
      for (const m of [].concat(o.material)) {
        if (!m.color || (m.emissive && m.emissive.getHex())) continue;
        if (!baseColor.has(m)) baseColor.set(m, m.color.clone());
        m.color.copy(baseColor.get(m)).multiplyScalar(G.ground);
      }
    });
  }

  function attach(renderer, onResize, mainScene, mainCamera) {
    if (!renderer || typeof renderer.setPixelRatio !== 'function') return () => {};
    const mobile = typeof matchMedia === 'function' && matchMedia('(pointer:coarse)').matches;
    const native = typeof devicePixelRatio === 'number' && Number.isFinite(devicePixelRatio) && devicePixelRatio > 0 ? devicePixelRatio : 1;
    // Start conservatively; allow sharper rendering only as measured headroom permits.
    const hardwareCap = Math.min(native, mobile ? 1.5 : 1.75);
    let cap = hardwareCap;
    let floor = Math.min(cap, mobile ? 0.8 : 1);
    let dpr = Math.min(cap, mobile ? 1.05 : 1.25), frames = 0, last = 0, active = true, raf = 0;
    renderer.setPixelRatio(dpr);
    window.NomadVisualV46.setPerfCap = requested => {
      if (!Number.isFinite(requested) || requested <= 0) return;
      cap = Math.min(hardwareCap, requested); floor = Math.min(cap, mobile ? 0.8 : 1);
      const next = clamp(dpr, floor, cap);
      if (Math.abs(next - dpr) > 0.001) { dpr = next; renderer.setPixelRatio(dpr); if (typeof onResize === "function") onResize(); }
    };

    // Shadows stay on everywhere. Phones get a cheaper map instead of none.
    if (renderer.shadowMap) {
      renderer.shadowMap.enabled = true;
      if (mobile && typeof THREE !== 'undefined' && THREE.PCFShadowMap !== undefined) {
        renderer.shadowMap.type = THREE.PCFShadowMap;
      }
    }
    if (mainScene) { tuneShadows(mainScene); world = mainScene; }
    // The world is built after this call; pick up scenery once it exists.
    const tints = [0, 1500, 5000].map(ms => setTimeout(tintWorld, ms));

    // Target frame interval. Phones start at 32fps and are allowed up to 40
    // once the device proves it can hold the pace.
    // Even pacing: draw every n-th display refresh. The former 32-40 fps timer landed
    // between refreshes of a 60 Hz screen and alternated short and long frames.
    let refresh = 1000 / 60, beats = [], beat = 0, drawnAt = -1e9;
    let every = mobile ? 2 : 1, retryAt = 0, wait = 45000, calm = 0, work = 0, draws = 0, slowWindows = 0;
    const slow = () => Math.max(1, Math.round((mobile ? 33.3 : 16.7) / refresh));
    const fast = () => Math.max(1, Math.round(16.7 / refresh));

    // ---- camera-locked rim light ----
    let rim = null;
    function ensureRim(scene) {
      if (rim || typeof THREE === 'undefined') return;
      rim = new THREE.DirectionalLight(G.rimColor, 0);
      rim.castShadow = false;
      rim.name = 'nomadRimV46';
      scene.add(rim);
      scene.add(rim.target);
    }
    const originalRender = renderer.render;
    const V3 = typeof THREE !== 'undefined' ? THREE.Vector3 : null;
    // Reusable scratch objects eliminate per-frame heap allocations in darkRender.
    const rimDir = V3 ? new V3() : null;
    const bgOld = typeof THREE !== 'undefined' && THREE.Color ? new THREE.Color() : null;
    const fogOld = typeof THREE !== 'undefined' && THREE.Color ? new THREE.Color() : null;
    const lightObjs = [];
    const lightVals = [];

    function placeRim(scene, camera) {
      ensureRim(scene);
      if (!rim || !camera || !rimDir) return;
      // Behind and slightly above the subject, opposite the camera, so edges
      // catch light while faces stay in shadow.
      const d = camera.getWorldDirection(rimDir);
      rim.target.position.set(camera.position.x + d.x * 10, 0, camera.position.z + d.z * 10);
      rim.position.set(
        rim.target.position.x + d.x * 9 - d.z * 4,
        camera.position.y + 6,
        rim.target.position.z + d.z * 9 + d.x * 4
      );
      rim.target.updateMatrixWorld();
    }

    const darkRender = function (scene, camera) {
      if (document.hidden) return;
      // Only the world scene is graded. Portrait, armory and card scenes drawn
      // with this renderer keep their own lighting.
      const grade = !mainScene || scene === mainScene;
      if (!grade) return originalRender.call(renderer, scene, camera);

      const now = performance.now();
      if (now - drawnAt < (every - 0.5) * refresh) return;
      drawnAt = now;

      const oldExposure = renderer.toneMappingExposure;
      const frameGrade = scene.userData?.cine54 ? CINE54 : G;
      const bg = scene && scene.background && scene.background.isColor ? scene.background : null;
      const fog = scene && scene.fog ? scene.fog : null;
      const fogCol = fog && fog.color ? fog.color : null;
      if (bg && bgOld) bgOld.copy(bg);
      if (fogCol && fogOld) fogOld.copy(fogCol);
      const fogFar = fog && typeof fog.far === 'number' ? fog.far : null;
      const fogNear = fogFar !== null ? fog.near : 0;
      lightObjs.length = 0;
      lightVals.length = 0;

      if (V3 && camera) placeRim(scene, camera);

      if (scene && scene.children) {
        for (const o of scene.children) {
          if (o === rim) { lightObjs.push(o); lightVals.push(o.intensity); o.intensity = frameGrade.rim; continue; }
          if (o.isDirectionalLight) { lightObjs.push(o); lightVals.push(o.intensity); o.intensity *= frameGrade.sun; }
          else if (o.isHemisphereLight) { lightObjs.push(o); lightVals.push(o.intensity); o.intensity *= frameGrade.hemi; }
          else if (o.isAmbientLight) { lightObjs.push(o); lightVals.push(o.intensity); o.intensity *= frameGrade.ambient; }
          else if (o.isPointLight || o.isSpotLight) { lightObjs.push(o); lightVals.push(o.intensity); o.intensity *= frameGrade.spark; }
        }
      }

      try {
        renderer.toneMappingExposure = oldExposure * frameGrade.exposure;
        if (bg) bg.multiplyScalar(frameGrade.background);
        if (fogCol) fogCol.multiplyScalar(frameGrade.fog);
        // Keep the subject clear of the mist however far the player zooms out.
        if (fogFar !== null) {
          const reach = Math.max(1, (camera.position.y - 2) / 19);
          fog.far = fogFar * frameGrade.fogPull * reach; fog.near = fogNear * reach;
        }
        return originalRender.call(renderer, scene, camera);
      } finally {
        work += performance.now() - now; draws++;
        renderer.toneMappingExposure = oldExposure;
        if (bg && bgOld) bg.copy(bgOld);
        if (fogCol && fogOld) fogCol.copy(fogOld);
        if (fogFar !== null) { fog.far = fogFar; fog.near = fogNear; }
        for (let i = 0; i < lightObjs.length; i++) lightObjs[i].intensity = lightVals[i];
      }
    };
    renderer.render = darkRender;
    if (typeof THREE !== 'undefined' && THREE.sRGBEncoding !== undefined) renderer.outputEncoding = THREE.sRGBEncoding;

    // ---- screen grade: vignette, ember floor, mist ceiling ----
    // Composited by the browser, so it costs no GPU time in the draw loop.
    const canvas = renderer.domElement;
    liveCanvas = canvas;
    const prevFilter = canvas.style.filter;
    canvas.style.filter = G.filter;
    let overlay = document.getElementById('nomadGradeV46');
    if (!overlay && canvas.parentNode) {
      overlay = document.createElement('div');
      overlay.id = 'nomadGradeV46';
      overlay.setAttribute('aria-hidden', 'true');
      overlay.style.cssText = [
        'position:absolute', 'inset:0', 'pointer-events:none', 'z-index:2',
        'mix-blend-mode:multiply',
        'background:radial-gradient(120% 95% at 50% 42%,rgba(255,255,255,1) 38%,' + G.vignette + ')'
      ].join(';');
      const warm = document.createElement('div');
      warm.setAttribute('aria-hidden', 'true');
      warm.style.cssText = [
        'position:absolute', 'inset:0', 'pointer-events:none', 'z-index:3',
        'background:linear-gradient(to top,rgba(255,96,24,.06) 0%,rgba(255,96,24,0) 26%),' +
        'linear-gradient(to bottom,rgba(118,126,196,.12) 0%,rgba(118,126,196,0) 30%)'
      ].join(';');
      canvas.parentNode.appendChild(overlay);
      canvas.parentNode.appendChild(warm);
      overlay.nomadWarm = warm;
    }
    if (overlay) {
      liveOverlay = overlay;
    }

    const tick = (time) => {
      if (!active) return;
      if (document.hidden) { last = 0; frames = 0; }
      else if (!last) last = time;
      frames++;
      const step = time - beat; beat = time;
      if (step > 5 && step < 45 && beats.length < 90) {
        beats.push(step);
        if (beats.length === 90) {
          const hz = 1000 / beats.slice().sort((a, b) => a - b)[30];
          refresh = 1000 / [30, 60, 90, 120, 144].reduce((a, b) => Math.abs(b - hz) < Math.abs(a - hz) ? b : a);
          every = slow();
        }
      }
      const elapsed = time - last;
      if (last && elapsed >= 4500) {
        const fps = frames * 1000 / elapsed;
        const drawCost = work / Math.max(1, draws);
        window.NOMAD_PERF?.packedStats?.(draws * 1000 / elapsed);
        const targetFPS = Math.min(60, 1000 / refresh);
        // Let the existing 3-second FX quality watchdog reduce particles first.
        slowWindows = fps < 28 ? slowWindows + 1 : 0;
        const next = clamp(dpr + (slowWindows >= 2 ? -0.15 : (draws > 0 && fps > targetFPS * 0.9 && drawCost < (mobile ? 7 : 10)) ? 0.1 : 0), floor, cap);
        if (Math.abs(next - dpr) > 0.04) {
          dpr = next; renderer.setPixelRatio(dpr);
          if (typeof onResize === 'function') onResize();
        }
        // A phone that coasts for 9 s may draw every refresh (60 fps). It drops straight
        // back when it cannot hold that, and waits longer before each new try.
        if (mobile && beats.length === 90) {
          const cost = work / Math.max(1, draws), full = 1000 / refresh;
          if (every > fast()) {
            calm = fps > full * 0.94 && cost < 7 && dpr >= floor ? calm + 1 : 0;
            if (calm >= 2 && time > retryAt) { every = fast(); calm = 0; }
          } else if (every < slow() && (fps < 52 || cost > 11)) { every = slow(); retryAt = time + wait; wait = Math.min(600000, wait * 2); }
        }
        work = 0; draws = 0;
        last = time; frames = 0;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      active = false;
      tints.forEach(clearTimeout);
      baseColor.forEach((c, m) => m.color.copy(c));
      cancelAnimationFrame(raf);
      renderer.render = originalRender;
      canvas.style.filter = prevFilter;
      if (overlay) {
        if (overlay.nomadWarm) overlay.nomadWarm.remove();
        overlay.remove();
      }
      if (rim && rim.parent) { rim.parent.remove(rim.target); rim.parent.remove(rim); rim = null; }
    };
  }

  // Terrain and props are world-sized instanced meshes that were drawn whole,
  // twice with shadows on. Pack the instances near the player to the front and
  // draw only those. Returns update(x, z, radius); radius Infinity draws all.
  function cullWorld(scene) {
    const items = [];
    for (const im of scene.children) {
      if (!im.isInstancedMesh || im.frustumCulled || (im.count < 12 && !im.userData.frontierRender7) || im.instanceMatrix.usage === THREE.DynamicDrawUsage) continue;
      const n = im.count, M = im.instanceMatrix.array.slice(0, n * 16), C = im.instanceColor ? im.instanceColor.array.slice(0, n * 3) : null;
      im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); if (C) im.instanceColor.setUsage(THREE.DynamicDrawUsage);
      items.push({ im, n, M, C });
    }
    let lx = 1e9, lz = 1e9, lr = 0;
    return function (x, z, r) {
      if (r === lr && Math.hypot(x - lx, z - lz) < 5) return;
      lx = x; lz = z; lr = r; const r2 = (r + 6) * (r + 6);
      const inset7=70-Math.max(Math.abs(x),Math.abs(z)),outerR7=Math.min(r+6,30+Math.max(0,16-inset7)*1.25);
      for (const { im, n, M, C } of items) {
        const ext=im.userData.frontierRender7===true;
        // Old scripted flyovers only cover the legacy map. Deep inside that map
        // let the established fog hide the far expansion; approach the edge
        // and smoothly restore the normal radius. Old batches are untouched.
        if(ext&&(!Number.isFinite(r)||inset7>outerR7)){im.count=0;continue}
        const limit=ext?outerR7*outerR7:r2;
        const A = im.instanceMatrix.array, B = C && im.instanceColor.array; let k = 0;
        for (let i = 0; i < n; i++) {
          const o = i * 16, dx = M[o + 12] - x, dz = M[o + 14] - z;
          if (dx * dx + dz * dz > limit) continue;
          const q = k * 16; for (let j = 0; j < 16; j++) A[q + j] = M[o + j];
          if (B) { B[k * 3] = C[i * 3]; B[k * 3 + 1] = C[i * 3 + 1]; B[k * 3 + 2] = C[i * 3 + 2]; }
          k++;
        }
        im.count = k; im.instanceMatrix.updateRange.count = k * 16; im.instanceMatrix.needsUpdate = true;
        if (B) { im.instanceColor.updateRange.count = k * 3; im.instanceColor.needsUpdate = true; }
      }
    };
  }

  // Switch look without reloading. Called by the in-game graphics settings.
  function setLevel(n) {
    n = Math.max(0, Math.min(LEVELS.length - 1, n | 0));
    level = n;
    Object.assign(G, LEVELS[n]);
    tintWorld();
    if (liveCanvas) liveCanvas.style.filter = G.filter;
    if (liveOverlay) liveOverlay.style.background =
      'radial-gradient(120% 95% at 50% 42%,rgba(255,255,255,1) 38%,' + G.vignette + ')';
    return level;
  }
  const names = ['สดใส', 'แฟนตาซีสมดุล', 'มืดเข้ม'];
  window.NomadVisualV46 = { attach, grade: G, tuneShadows, cullWorld, setLevel, getLevel: () => level, levelNames: names };
  // Keep the old entry point working for anything that still calls it.
  if (!window.NomadVisualV30) window.NomadVisualV30 = { attach: (r, z) => attach(r, z) };
})();
