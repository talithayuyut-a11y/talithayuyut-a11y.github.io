/**
 * Dungeon Lava - Dark Fantasy & v2.1 Three.js Bridge
 * Non-destructive module: รองรับการเชื่อมเข้ากับ Scene/Renderer เดิม และคุม FPS บนมือถือ
 */
(function (global) {
  'use strict';

  const ENHANCE_TIERS = [
    { min: 0,  color: 0x000000, intensity: 0.0,  name: 'Normal' },
    { min: 4,  color: 0xff6a00, intensity: 0.65, name: 'Ember (+4)' },
    { min: 7,  color: 0x9b5cff, intensity: 1.15, name: 'Soul Violet (+7)' },
    { min: 10, color: 0x00f0ff, intensity: 1.55, name: 'Abyssal Cyan (+10)' },
    { min: 13, color: 0xff2244, intensity: 2.1,  name: 'Lava Crimson (+13)' },
    { min: 15, color: 0xffd700, intensity: 2.6,  name: 'Mythic Obsidian (+15)' }
  ];

  const Bridge = {
    THREE: null,
    scene: null,
    camera: null,
    renderer: null,
    isInitialized: false,
    isMobile: /iPhone|iPad|iPod|Android/i.test(navigator.userAgent),

    rig: {
      hemiLight: null,
      lavaPointLight: null,
      emberPoints: null,
      baseLavaIntensity: 2.4
    },

    cutscene: {
      active: false,
      elapsed: 0,
      duration: 2.5,
      startPos: null,
      targetPos: null,
      lookAt: null,
      savedPos: null,
      onComplete: null
    },
    shakeTime: 0,
    shakeIntensity: 0,

    fps: {
      frames: 0,
      lastTime: performance.now(),
      current: 60,
      lowFpsStreak: 0,
      onUpdate: null
    },

    init(opts = {}) {
      this.THREE = opts.THREE || global.THREE;
      this.scene = opts.scene || global.scene;
      this.camera = opts.camera || global.camera;
      this.renderer = opts.renderer || global.renderer;
      this.fps.onUpdate = opts.onFpsUpdate || null;

      if (!this.THREE || !this.scene || !this.renderer) {
        console.warn('[DungeonLavaBridge] ไม่พบ THREE, scene หรือ renderer — กรุณาส่งผ่าน init({...})');
        return false;
      }

      this.applyDarkFantasyAtmosphere();
      this.createLavaEmbers();
      this.bindV21Events();

      this.isInitialized = true;
      console.log('[DungeonLavaBridge] เชื่อมระบบ Dark Fantasy & v2.1 สำเร็จ');
      return true;
    },

    applyDarkFantasyAtmosphere() {
      const { THREE, scene, renderer } = this;
      const maxDpr = this.isMobile ? 1.75 : 2;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));

      if ('ACESFilmicToneMapping' in THREE) {
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.08;
      }

      scene.fog = new THREE.FogExp2(0x12090d, 0.018);
      if (!scene.background) {
        scene.background = new THREE.Color(0x0b0609);
      }

      const hemi = new THREE.HemisphereLight(0x4a3b6b, 0xff4500, 0.75);
      hemi.name = 'DF_HemiLight';
      scene.add(hemi);
      this.rig.hemiLight = hemi;

      const lavaLight = new THREE.PointLight(0xff4d1a, this.rig.baseLavaIntensity, 45, 1.8);
      lavaLight.position.set(0, 4, 0);
      lavaLight.name = 'DF_LavaLight';
      scene.add(lavaLight);
      this.rig.lavaPointLight = lavaLight;
    },

    createLavaEmbers() {
      const { THREE, scene } = this;
      const count = this.isMobile ? 70 : 160;
      const positions = new Float32Array(count * 3);
      const speeds = new Float32Array(count);

      for (let i = 0; i < count; i++) {
        positions[i * 3]     = (Math.random() - 0.5) * 40;
        positions[i * 3 + 1] = Math.random() * 14;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 40;
        speeds[i] = 0.6 + Math.random() * 1.4;
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geo.userData.speeds = speeds;

      const mat = new THREE.PointsMaterial({
        color: 0xff7b29,
        size: this.isMobile ? 0.16 : 0.12,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });

      const points = new THREE.Points(geo, mat);
      points.name = 'DF_LavaEmbers';
      scene.add(points);
      this.rig.emberPoints = points;
    },

    applyEnhancementTier(targetMesh, level = 0) {
      if (!targetMesh || !this.THREE) return;
      const tier = [...ENHANCE_TIERS].reverse().find(t => level >= t.min) || ENHANCE_TIERS[0];

      targetMesh.traverse((child) => {
        if (child.isMesh && child.material) {
          const mats = Array.isArray(child.material) ? child.material : [child.material];
          mats.forEach((m) => {
            if ('emissive' in m) {
              m.emissive.setHex(tier.color);
              m.emissiveIntensity = tier.intensity;
              m.needsUpdate = true;
            }
          });
        }
      });

      let aura = targetMesh.getObjectByName('V21_EnhanceAura');
      if (level >= 7) {
        if (!aura) {
          const ringGeo = new this.THREE.RingGeometry(0.9, 1.15, 24);
          const ringMat = new this.THREE.MeshBasicMaterial({
            color: tier.color,
            side: this.THREE.DoubleSide,
            transparent: true,
            opacity: 0.55,
            blending: THREE.AdditiveBlending,
            depthWrite: false
          });
          aura = new this.THREE.Mesh(ringGeo, ringMat);
          aura.rotation.x = -Math.PI / 2;
          aura.position.y = 0.08;
          aura.name = 'V21_EnhanceAura';
          targetMesh.add(aura);
        } else {
          aura.material.color.setHex(tier.color);
          aura.visible = true;
        }
      } else if (aura) {
        aura.visible = false;
      }
    },

    setBossPhase(phase = 1) {
      if (!this.scene) return;
      if (phase === 1) {
        this.scene.fog.color.setHex(0x12090d);
        this.rig.baseLavaIntensity = 2.4;
      } else if (phase === 2) {
        this.scene.fog.color.setHex(0x26080c);
        this.rig.baseLavaIntensity = 3.6;
        this.triggerShake(0.45, 0.35);
      } else if (phase >= 3) {
        this.scene.fog.color.setHex(0x3a0508);
        this.rig.baseLavaIntensity = 4.8;
        this.triggerShake(0.8, 0.55);
      }
    },

    playCutsceneCamera({ targetVec3, offsetVec3, duration = 2.5, onComplete } = {}) {
      if (!this.camera || !this.THREE || !targetVec3) return;
      const offset = offsetVec3 || new this.THREE.Vector3(0, 3.5, 7);

      this.cutscene.active = true;
      this.cutscene.elapsed = 0;
      this.cutscene.duration = duration;
      this.cutscene.savedPos = this.camera.position.clone();
      this.cutscene.startPos = this.camera.position.clone();
      this.cutscene.targetPos = targetVec3.clone().add(offset);
      this.cutscene.lookAt = targetVec3.clone();
      this.cutscene.onComplete = onComplete || null;
    },

    skipCutscene() {
      if (!this.cutscene.active) return;
      this.cutscene.active = false;
      if (this.cutscene.savedPos && this.camera) {
        this.camera.position.copy(this.cutscene.savedPos);
      }
      if (typeof this.cutscene.onComplete === 'function') {
        this.cutscene.onComplete();
      }
    },

    triggerShake(duration = 0.3, intensity = 0.25) {
      this.shakeTime = Math.max(this.shakeTime, duration);
      this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    },

    bindV21Events() {
      window.addEventListener('dl:enhance-updated', (e) => {
        const { mesh, level } = e.detail || {};
        if (mesh) this.applyEnhancementTier(mesh, level);
      });
      window.addEventListener('dl:boss-phase', (e) => {
        this.setBossPhase(e.detail?.phase || 1);
      });
      window.addEventListener('dl:cutscene-skip', () => {
        this.skipCutscene();
      });
    },

    update(dt = 0.016) {
      if (!this.isInitialized) return;
      const now = performance.now();

      if (this.rig.lavaPointLight) {
        const flicker = Math.sin(now * 0.008) * 0.25 + Math.cos(now * 0.019) * 0.15;
        this.rig.lavaPointLight.intensity = this.rig.baseLavaIntensity + flicker;
      }

      if (this.rig.emberPoints && this.rig.emberPoints.visible) {
        const pos = this.rig.emberPoints.geometry.attributes.position;
        const speeds = this.rig.emberPoints.geometry.userData.speeds;
        for (let i = 0; i < speeds.length; i++) {
          let y = pos.getY(i) + speeds[i] * dt;
          if (y > 14) y = 0.2;
          pos.setY(i, y);
        }
        pos.needsUpdate = true;
      }

      if (this.cutscene.active && this.camera) {
        this.cutscene.elapsed += dt;
        const t = Math.min(this.cutscene.elapsed / this.cutscene.duration, 1);
        const ease = 1 - Math.pow(1 - t, 3);
        this.camera.position.lerpVectors(this.cutscene.startPos, this.cutscene.targetPos, ease);
        this.camera.lookAt(this.cutscene.lookAt);

        if (t >= 1) {
          this.skipCutscene();
        }
      }

      if (this.shakeTime > 0 && this.camera) {
        this.shakeTime -= dt;
        this.camera.position.x += (Math.random() - 0.5) * this.shakeIntensity;
        this.camera.position.y += (Math.random() - 0.5) * this.shakeIntensity;
      }

      this.fps.frames++;
      if (now - this.fps.lastTime >= 1000) {
        this.fps.current = this.fps.frames;
        this.fps.frames = 0;
        this.fps.lastTime = now;

        if (this.fps.onUpdate) this.fps.onUpdate(this.fps.current);

        if (this.isMobile && this.fps.current < 38) {
          this.fps.lowFpsStreak++;
          if (this.fps.lowFpsStreak >= 3) {
            this.renderer.setPixelRatio(1);
            if (this.rig.emberPoints) this.rig.emberPoints.visible = false;
          }
        } else {
          this.fps.lowFpsStreak = 0;
        }
      }
    }
  };

  global.DungeonLavaBridge = Bridge;
})(window);
