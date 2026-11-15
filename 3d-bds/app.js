// ============================================================================
// Main 3D Viewer Controller (Three.js + OrbitControls)
// ============================================================================

let scene, camera, renderer, controls;
let currentHouseGroup = null;
let currentHouseType = 'dh-khtn';
let currentTimeMode = 'day';
let currentWeatherMode = 'sunny';
let isWireframe = false;

// Lights & Environment Meshes
let ambientLight, hemiLight, sunLight;
let worldGroundMat, snowCapMesh;

// Weather 3D Particle Systems
const WeatherSystem = {
  group: null,
  sunGroup: null,
  sunnyMotes: null,
  rainLines: null,
  rainSplashes: null,
  snowPoints: null,

  init(scene) {
    this.group = new THREE.Group();
    scene.add(this.group);

    // Soft radial glow texture for snowflakes, sun motes, and sun halo
    const softDotTex = createCanvasTexture(64, 64, (ctx, w, h) => {
      const grad = ctx.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
      grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
      grad.addColorStop(0.4, 'rgba(255, 255, 255, 0.7)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    });

    const sunHaloTex = createCanvasTexture(256, 256, (ctx, w, h) => {
      const grad = ctx.createRadialGradient(w / 2, h / 2, 8, w / 2, h / 2, w / 2);
      grad.addColorStop(0, 'rgba(255, 253, 220, 1)');
      grad.addColorStop(0.25, 'rgba(253, 224, 71, 0.65)');
      grad.addColorStop(0.6, 'rgba(251, 146, 60, 0.2)');
      grad.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    });

    // ------------------------------------------------------------------------
    // 1. NẮNG (SUNNY): Glowing 3D Sun Halo + Floating Golden Sun-Motes
    // ------------------------------------------------------------------------
    this.sunGroup = new THREE.Group();
    const sunSpriteMat = new THREE.SpriteMaterial({
      map: sunHaloTex,
      color: 0xfef08a,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const sunSprite = new THREE.Sprite(sunSpriteMat);
    sunSprite.scale.set(28, 28, 1);
    this.sunGroup.add(sunSprite);
    this.group.add(this.sunGroup);

    // Floating warm golden dust/pollen particles in sunlight
    const moteCount = 450;
    const moteGeo = new THREE.BufferGeometry();
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3] = (Math.random() - 0.5) * 65;
      motePos[i * 3 + 1] = Math.random() * 28 + 0.5;
      motePos[i * 3 + 2] = (Math.random() - 0.5) * 65;
    }
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    const moteMat = new THREE.PointsMaterial({
      color: 0xfde047,
      map: softDotTex,
      size: 0.48,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.sunnyMotes = new THREE.Points(moteGeo, moteMat);
    this.group.add(this.sunnyMotes);

    // ------------------------------------------------------------------------
    // 2. MƯA (RAIN): High-Speed Falling Rain Streaks + Ground Splash Droplets
    // ------------------------------------------------------------------------
    const rainCount = 3200;
    const rainGeo = new THREE.BufferGeometry();
    const rainPositions = new Float32Array(rainCount * 6); // 2 vertices per rain streak
    const rainSpeeds = new Float32Array(rainCount);

    for (let i = 0; i < rainCount; i++) {
      const x = (Math.random() - 0.5) * 85;
      const y = Math.random() * 48;
      const z = (Math.random() - 0.5) * 85;
      const len = 1.1 + Math.random() * 0.7;

      rainPositions[i * 6] = x;
      rainPositions[i * 6 + 1] = y;
      rainPositions[i * 6 + 2] = z;
      rainPositions[i * 6 + 3] = x - 0.18; // Slight wind slant
      rainPositions[i * 6 + 4] = y - len;
      rainPositions[i * 6 + 5] = z;
      rainSpeeds[i] = 32 + Math.random() * 14;
    }
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
    rainGeo.userData.speeds = rainSpeeds;

    const rainMat = new THREE.LineBasicMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.55
    });
    this.rainLines = new THREE.LineSegments(rainGeo, rainMat);
    this.rainLines.visible = false;
    this.group.add(this.rainLines);

    // Ground splash mist points
    const splashCount = 550;
    const splashGeo = new THREE.BufferGeometry();
    const splashPos = new Float32Array(splashCount * 3);
    for (let i = 0; i < splashCount; i++) {
      splashPos[i * 3] = (Math.random() - 0.5) * 60;
      splashPos[i * 3 + 1] = Math.random() * 0.45;
      splashPos[i * 3 + 2] = (Math.random() - 0.5) * 60;
    }
    splashGeo.setAttribute('position', new THREE.BufferAttribute(splashPos, 3));
    const splashMat = new THREE.PointsMaterial({
      color: 0xe0f2fe,
      map: softDotTex,
      size: 0.35,
      transparent: true,
      opacity: 0.65,
      depthWrite: false
    });
    this.rainSplashes = new THREE.Points(splashGeo, splashMat);
    this.rainSplashes.visible = false;
    this.group.add(this.rainSplashes);

    // ------------------------------------------------------------------------
    // 3. TUYẾT (SNOW): Swirling 3D Snowflakes
    // ------------------------------------------------------------------------
    const snowCount = 2800;
    const snowGeo = new THREE.BufferGeometry();
    const snowPos = new Float32Array(snowCount * 3);
    const snowPhases = new Float32Array(snowCount);

    for (let i = 0; i < snowCount; i++) {
      snowPos[i * 3] = (Math.random() - 0.5) * 85;
      snowPos[i * 3 + 1] = Math.random() * 45;
      snowPos[i * 3 + 2] = (Math.random() - 0.5) * 85;
      snowPhases[i] = Math.random() * Math.PI * 2;
    }
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
    snowGeo.userData.phases = snowPhases;

    const snowMat = new THREE.PointsMaterial({
      color: 0xffffff,
      map: softDotTex,
      size: 0.62,
      transparent: true,
      opacity: 0.92,
      depthWrite: false
    });
    this.snowPoints = new THREE.Points(snowGeo, snowMat);
    this.snowPoints.visible = false;
    this.group.add(this.snowPoints);
  },

  update(dt, now) {
    if (!this.group) return;

    // 1. Update Sunny Motes
    if (currentWeatherMode === 'sunny' && this.sunnyMotes) {
      const pos = this.sunnyMotes.geometry.attributes.position.array;
      for (let i = 0; i < pos.length; i += 3) {
        pos[i + 1] += Math.sin(now * 0.0015 + i) * 0.008;
        pos[i] += Math.cos(now * 0.001 + i) * 0.006;
      }
      this.sunnyMotes.geometry.attributes.position.needsUpdate = true;
    }

    // 2. Update Rain Streaks & Ground Splashes
    if (currentWeatherMode === 'rain' && this.rainLines) {
      const pos = this.rainLines.geometry.attributes.position.array;
      const speeds = this.rainLines.geometry.userData.speeds;
      const count = speeds.length;

      for (let i = 0; i < count; i++) {
        const idx = i * 6;
        const dy = speeds[i] * dt;
        const dx = -3.8 * dt; // Wind slant

        pos[idx] += dx;
        pos[idx + 1] -= dy;
        pos[idx + 3] += dx;
        pos[idx + 4] -= dy;

        if (pos[idx + 4] < 0) {
          const newY = 42 + Math.random() * 6;
          const newX = (Math.random() - 0.5) * 85;
          const len = 1.25;
          pos[idx] = newX;
          pos[idx + 1] = newY;
          pos[idx + 3] = newX - 0.18;
          pos[idx + 4] = newY - len;
        }
      }
      this.rainLines.geometry.attributes.position.needsUpdate = true;

      // Animate ground splashes
      const sp = this.rainSplashes.geometry.attributes.position.array;
      for (let i = 0; i < sp.length; i += 3) {
        sp[i + 1] += dt * 1.8;
        if (sp[i + 1] > 0.45) {
          sp[i] = (Math.random() - 0.5) * 60;
          sp[i + 1] = 0.02;
          sp[i + 2] = (Math.random() - 0.5) * 60;
        }
      }
      this.rainSplashes.geometry.attributes.position.needsUpdate = true;
    }

    // 3. Update Snowflakes
    if (currentWeatherMode === 'snow' && this.snowPoints) {
      const pos = this.snowPoints.geometry.attributes.position.array;
      const phases = this.snowPoints.geometry.userData.phases;
      const count = phases.length;

      for (let i = 0; i < count; i++) {
        const idx = i * 3;
        const phase = phases[i];
        pos[idx + 1] -= (2.8 + (i % 3) * 0.7) * dt;
        pos[idx] += Math.sin(now * 0.0012 + phase) * 1.4 * dt;
        pos[idx + 2] += Math.cos(now * 0.001 + phase) * 1.1 * dt;

        if (pos[idx + 1] < 0) {
          pos[idx + 1] = 42 + Math.random() * 4;
          pos[idx] = (Math.random() - 0.5) * 85;
          pos[idx + 2] = (Math.random() - 0.5) * 85;
        }
      }
      this.snowPoints.geometry.attributes.position.needsUpdate = true;
    }
  }
};

// ============================================================================
// 3D Fire & Smoke System (Hiệu ứng Cháy nhà: Ngọn lửa, Khói đen, Tàn lửa & Ánh lửa)
// ============================================================================
let isOnFire = false;

const FireHotspotsByHouse = {
  'dh-khtn': [
    { pos: [0, 10.5, 3.5], radius: 2.2, height: 4.5 },
    { pos: [-3.6, 14.4, 3.5], radius: 1.8, height: 4.2 },
    { pos: [3.6, 16.3, 3.5], radius: 1.8, height: 4.2 },
    { pos: [0, 20.2, 3.5], radius: 2.4, height: 5.0 },
    { pos: [-5.2, 4.0, 4.4], radius: 1.8, height: 3.5 },
    { pos: [0, 24.5, -1.0], radius: 3.5, height: 6.5 }
  ],
  'nha-1-tang': [
    { pos: [2.1, 2.0, 3.4], radius: 1.5, height: 3.5 },
    { pos: [-5.2, 2.2, 5.8], radius: 1.4, height: 3.4 },
    { pos: [-1.5, 4.8, -1.2], radius: 2.8, height: 5.2 },
    { pos: [-3.2, 4.5, 3.6], radius: 1.8, height: 4.0 }
  ],
  'nha-2-tang': [
    { pos: [-3.5, 2.0, 2.2], radius: 2.0, height: 3.8 },
    { pos: [-4.6, 5.6, 3.9], radius: 1.9, height: 4.2 },
    { pos: [2.8, 5.5, 0.3], radius: 1.8, height: 4.0 },
    { pos: [-1.0, 7.8, -1.5], radius: 3.0, height: 5.5 }
  ],
  'nha-kieu-nhat': [
    { pos: [-0.5, 2.2, 2.2], radius: 2.4, height: 3.8 },
    { pos: [5.8, 2.3, -2.0], radius: 1.5, height: 3.6 },
    { pos: [-0.5, 5.4, 0.5], radius: 1.8, height: 4.0 },
    { pos: [-0.5, 7.2, -2.5], radius: 2.8, height: 5.5 }
  ],
  'nha-chung-cu': [
    { pos: [-3.2, 2.2, 5.8], radius: 1.8, height: 3.8 },
    { pos: [1.0, 11.4, 3.9], radius: 1.6, height: 4.2 },
    { pos: [-2.2, 18.0, 3.9], radius: 1.8, height: 4.5 },
    { pos: [-5.4, 22.9, 3.9], radius: 1.7, height: 4.5 },
    { pos: [-1.5, 26.5, -1.0], radius: 3.2, height: 6.5 }
  ]
};

const FireSystem = {
  group: null,
  corePoints: null,
  flamePoints: null,
  smokePoints: null,
  emberPoints: null,
  fireLights: [],

  init(scene) {
    this.group = new THREE.Group();
    this.group.visible = false;
    scene.add(this.group);

    // 1. Procedural Flame Particle Texture
    const flameTex = createCanvasTexture(128, 128, (ctx, w, h) => {
      const grad = ctx.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
      grad.addColorStop(0, 'rgba(255, 255, 220, 1)');
      grad.addColorStop(0.3, 'rgba(255, 165, 0, 0.85)');
      grad.addColorStop(0.65, 'rgba(239, 68, 68, 0.4)');
      grad.addColorStop(1, 'rgba(185, 28, 28, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    });

    // 2. Procedural Soft Smoke Cloud Texture
    const smokeTex = createCanvasTexture(128, 128, (ctx, w, h) => {
      const grad = ctx.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w / 2);
      grad.addColorStop(0, 'rgba(35, 35, 40, 0.85)');
      grad.addColorStop(0.5, 'rgba(45, 45, 52, 0.45)');
      grad.addColorStop(1, 'rgba(30, 30, 35, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    });

    // Helper to build particle buffer
    const createParticleLayer = (count, mat) => {
      const geo = new THREE.BufferGeometry();
      const pos = new Float32Array(count * 3);
      const life = new Float32Array(count);
      const speed = new Float32Array(count);
      const hotspotIdx = new Uint16Array(count);
      const offsetXZ = new Float32Array(count * 2);

      for (let i = 0; i < count; i++) {
        life[i] = Math.random();
        speed[i] = 0.65 + Math.random() * 0.75;
        hotspotIdx[i] = i;
        offsetXZ[i * 2] = (Math.random() - 0.5) * 2;
        offsetXZ[i * 2 + 1] = (Math.random() - 0.5) * 2;
      }

      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.userData = { life, speed, hotspotIdx, offsetXZ };
      const pts = new THREE.Points(geo, mat);
      this.group.add(pts);
      return pts;
    };

    // Layer A: Bright Yellow-Gold Core Flames
    const coreMat = new THREE.PointsMaterial({
      color: 0xfef08a,
      map: flameTex,
      size: 2.4,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.corePoints = createParticleLayer(750, coreMat);

    // Layer B: Outer Roaring Orange-Red Flames
    const flameMat = new THREE.PointsMaterial({
      color: 0xff4500,
      map: flameTex,
      size: 3.6,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.flamePoints = createParticleLayer(1100, flameMat);

    // Layer C: Thick Billowing Black/Dark-Grey Smoke
    const smokeMat = new THREE.PointsMaterial({
      color: 0x27272a,
      map: smokeTex,
      size: 6.2,
      transparent: true,
      opacity: 0.72,
      depthWrite: false
    });
    this.smokePoints = createParticleLayer(700, smokeMat);

    // Layer D: Flying Glowing Sparks / Embers
    const emberMat = new THREE.PointsMaterial({
      color: 0xfbbf24,
      map: flameTex,
      size: 0.68,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.emberPoints = createParticleLayer(450, emberMat);

    // 4 Flickering Fire PointLights
    for (let i = 0; i < 4; i++) {
      const fLight = new THREE.PointLight(0xff4500, 0, 26);
      this.group.add(fLight);
      this.fireLights.push(fLight);
    }
  },

  update(dt, now) {
    if (!isOnFire || !this.group) return;

    const hotspots = FireHotspotsByHouse[currentHouseType] || FireHotspotsByHouse['nha-1-tang'];
    const numHotspots = hotspots.length;

    // 1. Update Core Flames
    this.updateLayer(this.corePoints, hotspots, dt, now, 0.55, 0.6, 0.15);

    // 2. Update Outer Flames
    this.updateLayer(this.flamePoints, hotspots, dt, now, 0.95, 1.0, 0.35);

    // 3. Update Dark Smoke Plumes (starts higher, rises tall and drifts with wind)
    const smokeGeo = this.smokePoints.geometry;
    const sPos = smokeGeo.attributes.position.array;
    const { life: sLife, speed: sSpeed, hotspotIdx: sHIdx, offsetXZ: sOff } = smokeGeo.userData;
    for (let i = 0; i < sLife.length; i++) {
      sLife[i] += dt * 0.24 * sSpeed[i];
      if (sLife[i] >= 1) {
        sLife[i] = 0;
        sOff[i * 2] = (Math.random() - 0.5) * 2;
        sOff[i * 2 + 1] = (Math.random() - 0.5) * 2;
      }
      const p = sLife[i];
      const h = hotspots[sHIdx[i] % numHotspots];
      const spread = h.radius * (0.7 + p * 2.2);
      const windDriftX = p * 4.5 + Math.sin(now * 0.002 + i) * 0.8;
      const windDriftZ = p * 1.8 + Math.cos(now * 0.0018 + i) * 0.8;

      sPos[i * 3] = h.pos[0] + sOff[i * 2] * spread + windDriftX;
      sPos[i * 3 + 1] = h.pos[1] + h.height * 0.55 + p * 16.5;
      sPos[i * 3 + 2] = h.pos[2] + sOff[i * 2 + 1] * spread + windDriftZ;
    }
    smokeGeo.attributes.position.needsUpdate = true;

    // 4. Update Flying Embers / Sparks
    const emberGeo = this.emberPoints.geometry;
    const ePos = emberGeo.attributes.position.array;
    const { life: eLife, speed: eSpeed, hotspotIdx: eHIdx, offsetXZ: eOff } = emberGeo.userData;
    for (let i = 0; i < eLife.length; i++) {
      eLife[i] += dt * 0.55 * eSpeed[i];
      if (eLife[i] >= 1) {
        eLife[i] = 0;
      }
      const p = eLife[i];
      const h = hotspots[eHIdx[i] % numHotspots];
      const swirl = Math.sin(now * 0.008 + i * 2.1) * (1.2 + p * 2.5);

      ePos[i * 3] = h.pos[0] + eOff[i * 2] * h.radius + swirl + p * 2.5;
      ePos[i * 3 + 1] = h.pos[1] + p * (h.height * 2.6);
      ePos[i * 3 + 2] = h.pos[2] + eOff[i * 2 + 1] * h.radius + Math.cos(now * 0.007 + i) * 1.4;
    }
    emberGeo.attributes.position.needsUpdate = true;

    // 5. Flicker Dynamic Fire PointLights & Pulsing Fiery Windows
    for (let i = 0; i < this.fireLights.length; i++) {
      const light = this.fireLights[i];
      const h = hotspots[i % numHotspots];
      const flicker = 2.2 + Math.sin(now * 0.022 + i * 1.7) * 0.8 + (Math.random() - 0.5) * 0.7;
      light.intensity = flicker;
      light.position.set(
        h.pos[0] + Math.sin(now * 0.015 + i) * 0.5,
        h.pos[1] + 1.5,
        h.pos[2] + 1.8
      );
    }

    // Pulse building windows with blazing fiery orange-red glow
    const winPulse = 0.85 + Math.sin(now * 0.018) * 0.35;
    DynamicLightingRegistry.windowMaterials.forEach((mat) => {
      mat.emissiveIntensity = winPulse;
    });
  },

  updateLayer(pointsObj, hotspots, dt, now, radiusFactor, heightFactor, turbulence) {
    const geo = pointsObj.geometry;
    const pos = geo.attributes.position.array;
    const { life, speed, hotspotIdx, offsetXZ } = geo.userData;
    const numHotspots = hotspots.length;

    for (let i = 0; i < life.length; i++) {
      life[i] += dt * 1.35 * speed[i];
      if (life[i] >= 1) {
        life[i] = 0;
        offsetXZ[i * 2] = (Math.random() - 0.5) * 2;
        offsetXZ[i * 2 + 1] = (Math.random() - 0.5) * 2;
      }
      const p = life[i];
      const h = hotspots[hotspotIdx[i] % numHotspots];
      // Taper flame inward near top while swirling
      const taper = (1 - p * 0.55) * radiusFactor;
      const flickerX = Math.sin(now * 0.012 + i + p * 5) * turbulence;
      const flickerZ = Math.cos(now * 0.011 + i + p * 4) * turbulence;

      pos[i * 3] = h.pos[0] + offsetXZ[i * 2] * h.radius * taper + flickerX;
      pos[i * 3 + 1] = h.pos[1] + p * h.height * heightFactor;
      pos[i * 3 + 2] = h.pos[2] + offsetXZ[i * 2 + 1] * h.radius * 0.65 * taper + flickerZ;
    }
    geo.attributes.position.needsUpdate = true;
  }
};

function toggleFireMode(forceState) {
  isOnFire = typeof forceState === 'boolean' ? forceState : !isOnFire;
  if (FireSystem.group) {
    FireSystem.group.visible = isOnFire;
  }

  // Tint windows fiery red-orange when burning, or restore warm yellow glow when extinguished
  DynamicLightingRegistry.windowMaterials.forEach((mat) => {
    if (!mat.userData.origEmissive) {
      mat.userData.origEmissive = mat.emissive.getHex();
    }
    mat.emissive.setHex(isOnFire ? 0xff3b00 : mat.userData.origEmissive);
  });

  const btnFire = document.getElementById('btn-fire');
  if (btnFire) {
    btnFire.classList.toggle('active', isOnFire);
  }

  updateEnvironmentAndWeather();
}

// ============================================================================
// 3D Controllable Player Character & Interior Cutaway System
// ============================================================================
let manualInteriorOpen = false;
let isPlayerInside = false;

const PlayerSpawnByHouse = {
  'dh-khtn': [0, 0.16, 7.6],
  'nha-1-tang': [-1.5, 0.12, 8.5],
  'nha-2-tang': [1.5, 0.12, 7.8],
  'nha-kieu-nhat': [-0.5, 0.12, 6.8],
  'nha-chung-cu': [0, 0.2, 10.2]
};

const PlayerController = {
  enabled: true,
  firstPerson: false,
  group: null,
  bodyGroup: null,
  headMesh: null,
  leftArm: null,
  rightArm: null,
  leftLeg: null,
  rightLeg: null,
  markerRing: null,
  playerLight: null,

  pos: new THREE.Vector3(0, 0.16, 7.6),
  velY: 0,
  isGrounded: true,
  facingAngle: Math.PI, // Facing towards -Z (into the building)
  walkCycle: 0,

  keys: {
    forward: false,
    backward: false,
    left: false,
    right: false,
    shift: false
  },

  init(scene) {
    this.group = new THREE.Group();
    this.bodyGroup = new THREE.Group();
    this.group.add(this.bodyGroup);

    // Materials for the 3D human character
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xffd1b3, roughness: 0.6 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.5 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
    const bagMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.6 });

    // 1. Head & Hair
    this.headMesh = new THREE.Group();
    this.headMesh.position.set(0, 1.48, 0);
    addMesh(this.headMesh, new THREE.BoxGeometry(0.32, 0.32, 0.32), skinMat, 0, 0, 0);
    addMesh(this.headMesh, new THREE.BoxGeometry(0.35, 0.14, 0.35), hairMat, 0, 0.14, 0);
    addMesh(this.headMesh, new THREE.BoxGeometry(0.35, 0.24, 0.12), hairMat, 0, 0.04, -0.13);
    // Eyes (facing +Z in local body space)
    addMesh(this.headMesh, new THREE.BoxGeometry(0.05, 0.05, 0.03), hairMat, -0.07, 0.02, 0.16);
    addMesh(this.headMesh, new THREE.BoxGeometry(0.05, 0.05, 0.03), hairMat, 0.07, 0.02, 0.16);
    this.bodyGroup.add(this.headMesh);

    // 2. Torso & Backpack
    addMesh(this.bodyGroup, new THREE.BoxGeometry(0.42, 0.56, 0.24), shirtMat, 0, 1.02, 0);
    addMesh(this.bodyGroup, new THREE.BoxGeometry(0.32, 0.4, 0.14), bagMat, 0, 1.04, -0.18);

    // 3. Articulated Left & Right Arms
    this.leftArm = new THREE.Group();
    this.leftArm.position.set(-0.29, 1.26, 0);
    addMesh(this.leftArm, new THREE.BoxGeometry(0.14, 0.5, 0.14), shirtMat, 0, -0.2, 0);
    addMesh(this.leftArm, new THREE.BoxGeometry(0.12, 0.12, 0.12), skinMat, 0, -0.46, 0);
    this.bodyGroup.add(this.leftArm);

    this.rightArm = new THREE.Group();
    this.rightArm.position.set(0.29, 1.26, 0);
    addMesh(this.rightArm, new THREE.BoxGeometry(0.14, 0.5, 0.14), shirtMat, 0, -0.2, 0);
    addMesh(this.rightArm, new THREE.BoxGeometry(0.12, 0.12, 0.12), skinMat, 0, -0.46, 0);
    this.bodyGroup.add(this.rightArm);

    // 4. Articulated Left & Right Legs
    this.leftLeg = new THREE.Group();
    this.leftLeg.position.set(-0.11, 0.72, 0);
    addMesh(this.leftLeg, new THREE.BoxGeometry(0.16, 0.62, 0.16), pantsMat, 0, -0.3, 0);
    addMesh(this.leftLeg, new THREE.BoxGeometry(0.17, 0.1, 0.24), shoeMat, 0, -0.64, 0.04);
    this.bodyGroup.add(this.leftLeg);

    this.rightLeg = new THREE.Group();
    this.rightLeg.position.set(0.11, 0.72, 0);
    addMesh(this.rightLeg, new THREE.BoxGeometry(0.16, 0.62, 0.16), pantsMat, 0, -0.3, 0);
    addMesh(this.rightLeg, new THREE.BoxGeometry(0.17, 0.1, 0.24), shoeMat, 0, -0.64, 0.04);
    this.bodyGroup.add(this.rightLeg);

    // 5. Glowing Ground Ring Indicator under Character's Feet
    const ringGeo = new THREE.RingGeometry(0.36, 0.48, 24);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85
    });
    this.markerRing = new THREE.Mesh(ringGeo, ringMat);
    this.markerRing.rotation.x = -Math.PI / 2;
    this.markerRing.position.y = 0.03;
    this.group.add(this.markerRing);

    // 6. Personal Warm Lantern Light (illuminates interiors when walking inside)
    this.playerLight = new THREE.PointLight(0xfffbeb, 0.9, 12);
    this.playerLight.position.set(0, 1.8, 0);
    this.group.add(this.playerLight);

    scene.add(this.group);
    this.resetSpawn('dh-khtn');
    this.bindInputEvents();
  },

  resetSpawn(type) {
    const sp = PlayerSpawnByHouse[type] || [0, 0.15, 8.0];
    this.pos.set(sp[0], sp[1], sp[2]);
    this.velY = 0;
    this.facingAngle = Math.PI; // Face toward the house (-Z)
    this.bodyGroup.rotation.y = this.facingAngle;
    this.group.position.copy(this.pos);
    checkPlayerInteriorState(true);
  },

  bindInputEvents() {
    const onKey = (e, isDown) => {
      if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
      const code = e.code;
      if (code === 'KeyW' || code === 'ArrowUp') {
        this.keys.forward = isDown;
      } else if (code === 'KeyS' || code === 'ArrowDown') {
        this.keys.backward = isDown;
      } else if (code === 'KeyA' || code === 'ArrowLeft') {
        this.keys.left = isDown;
      } else if (code === 'KeyD' || code === 'ArrowRight') {
        this.keys.right = isDown;
      } else if (code === 'ShiftLeft' || code === 'ShiftRight') {
        this.keys.shift = isDown;
      } else if (code === 'Space' && isDown && this.isGrounded) {
        this.velY = 6.2;
        this.isGrounded = false;
      } else if (code === 'KeyV' && isDown && !e.repeat) {
        this.toggleCameraPerspective();
      }
    };

    window.addEventListener('keydown', (e) => onKey(e, true));
    window.addEventListener('keyup', (e) => onKey(e, false));

    // On-screen D-Pad mouse & touch support
    document.querySelectorAll('.dpad-btn').forEach((btn) => {
      const dir = btn.dataset.move;
      const setDir = (val) => {
        if (dir && dir in this.keys) this.keys[dir] = val;
      };
      btn.addEventListener('mousedown', () => setDir(true));
      btn.addEventListener('mouseup', () => setDir(false));
      btn.addEventListener('mouseleave', () => setDir(false));
      btn.addEventListener('touchstart', (e) => { e.preventDefault(); setDir(true); });
      btn.addEventListener('touchend', (e) => { e.preventDefault(); setDir(false); });
    });
  },

  toggleCameraPerspective() {
    this.firstPerson = !this.firstPerson;
    const btnCamView = document.getElementById('btn-cam-view');
    if (btnCamView) {
      btnCamView.textContent = this.firstPerson ? '👁️ Góc nhìn: Thứ 1' : '👁️ Góc nhìn: Thứ 3';
      btnCamView.classList.toggle('active', this.firstPerson);
    }

    if (this.firstPerson) {
      this.bodyGroup.visible = false;
      this.markerRing.visible = false;
      // Place camera at character's eye level looking forward
      const eyeY = this.pos.y + 1.62;
      const forwardX = Math.sin(this.facingAngle);
      const forwardZ = Math.cos(this.facingAngle);
      camera.position.set(this.pos.x, eyeY, this.pos.z);
      controls.target.set(this.pos.x + forwardX * 2.5, eyeY, this.pos.z + forwardZ * 2.5);
      controls.minDistance = 0.1;
      controls.maxDistance = 4.0;
    } else {
      this.bodyGroup.visible = true;
      this.markerRing.visible = true;
      controls.minDistance = 4;
      controls.maxDistance = 85;
      // Pull camera smoothly behind & above character
      const backX = -Math.sin(this.facingAngle) * 8.5;
      const backZ = -Math.cos(this.facingAngle) * 8.5;
      flyCameraTo(
        [this.pos.x + backX, this.pos.y + 5.2, this.pos.z + backZ],
        [this.pos.x, this.pos.y + 1.3, this.pos.z]
      );
    }
    applyInteriorCutawayVisuals();
  },

  update(dt, now) {
    if (!this.enabled || !this.group) return;

    const moveZ = (this.keys.forward ? 1 : 0) - (this.keys.backward ? 1 : 0);
    const moveX = (this.keys.right ? 1 : 0) - (this.keys.left ? 1 : 0);
    const isMoving = moveZ !== 0 || moveX !== 0;

    let dx = 0;
    let dz = 0;

    if (isMoving) {
      camAnim.active = false;

      // Movement direction relative to horizontal camera angle
      const camForward = new THREE.Vector3();
      camera.getWorldDirection(camForward);
      camForward.y = 0;
      if (camForward.lengthSq() < 0.0001) camForward.set(0, 0, -1);
      camForward.normalize();

      const camRight = new THREE.Vector3().crossVectors(camForward, new THREE.Vector3(0, 1, 0)).normalize();

      const moveDir = new THREE.Vector3()
        .addScaledVector(camForward, moveZ)
        .addScaledVector(camRight, moveX)
        .normalize();

      const speed = (this.keys.shift ? 8.5 : 4.8);
      dx = moveDir.x * speed * dt;
      dz = moveDir.z * speed * dt;

      // Keep within world plot bounds
      this.pos.x = THREE.MathUtils.clamp(this.pos.x + dx, -18, 18);
      this.pos.z = THREE.MathUtils.clamp(this.pos.z + dz, -13, 14);

      // Smoothly rotate character body toward movement vector
      const targetAngle = Math.atan2(moveDir.x, moveDir.z);
      let angleDiff = targetAngle - this.facingAngle;
      while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
      while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
      this.facingAngle += angleDiff * Math.min(1, dt * 12);
      this.bodyGroup.rotation.y = this.facingAngle;

      // Swing arms & legs in walking/running rhythm
      this.walkCycle += dt * (this.keys.shift ? 15 : 10);
      const swing = Math.sin(this.walkCycle) * 0.65;
      this.leftLeg.rotation.x = swing;
      this.rightLeg.rotation.x = -swing;
      this.leftArm.rotation.x = -swing * 0.8;
      this.rightArm.rotation.x = swing * 0.8;
    } else {
      // Return limbs smoothly to idle pose
      this.leftLeg.rotation.x *= 0.85;
      this.rightLeg.rotation.x *= 0.85;
      this.leftArm.rotation.x *= 0.85;
      this.rightArm.rotation.x *= 0.85;
    }

    // Vertical elevation (stairs, porch, interior floor) + Jump gravity
    const floorY = getBuildingFloorElevation(this.pos.x, this.pos.z, currentHouseType);
    if (!this.isGrounded || this.pos.y > floorY + 0.05) {
      this.velY -= 16.5 * dt;
      this.pos.y += this.velY * dt;
      if (this.pos.y <= floorY) {
        this.pos.y = floorY;
        this.velY = 0;
        this.isGrounded = true;
      }
    } else {
      // Smooth step-up / step-down on stairs
      const prevY = this.pos.y;
      this.pos.y = THREE.MathUtils.lerp(this.pos.y, floorY, Math.min(1, dt * 14));
      if (isMoving) {
        camera.position.y += (this.pos.y - prevY);
        controls.target.y += (this.pos.y - prevY);
      }
    }

    this.group.position.copy(this.pos);

    // Subtle pulse on ground marker ring
    if (this.markerRing) {
      const s = 1 + Math.sin(now * 0.005) * 0.08;
      this.markerRing.scale.set(s, s, 1);
    }

    // Move camera & OrbitControls target along with the character when walking
    if (isMoving) {
      if (this.firstPerson) {
        const eyeY = this.pos.y + 1.62;
        const lookDir = new THREE.Vector3().subVectors(controls.target, camera.position).normalize();
        camera.position.set(this.pos.x, eyeY, this.pos.z);
        controls.target.set(
          this.pos.x + lookDir.x * 2.5,
          eyeY + lookDir.y * 2.5,
          this.pos.z + lookDir.z * 2.5
        );
      } else {
        camera.position.x += dx;
        camera.position.z += dz;
        controls.target.set(this.pos.x, this.pos.y + 1.25, this.pos.z);
      }
    }

    // Check if character entered or exited the building to toggle Interior Cutaway
    checkPlayerInteriorState(false);
  }
};

function checkPlayerInteriorState(forceUpdate = false) {
  const insideNow = isPositionInsideBuilding(PlayerController.pos.x, PlayerController.pos.z, currentHouseType);
  if (insideNow !== isPlayerInside || forceUpdate) {
    isPlayerInside = insideNow;
    applyInteriorCutawayVisuals();

    const badge = document.getElementById('player-status-badge');
    if (badge) {
      if (isPlayerInside) {
        badge.textContent = '🏠 Đang ở: Bên trong nhà (Đã mở góc nhìn Nội thất 3D)';
        badge.classList.add('inside');
      } else {
        badge.textContent = '📍 Đang ở: Ngoài sân (Đi vào cửa chính để xem nội thất)';
        badge.classList.remove('inside');
      }
    }
  }
}

function applyInteriorCutawayVisuals() {
  if (!currentHouseGroup) return;
  const showInterior = isPlayerInside || manualInteriorOpen;

  currentHouseGroup.traverse((obj) => {
    if (!obj.isMesh) return;

    // 1. Hide solid exterior core block & closed entrance door so the hollow room & furniture inside are open
    if (obj.userData.isSolidCore) {
      obj.visible = !showInterior;
    }

    // 2. Make upper floors / roof semi-transparent in 3rd-person cutaway so camera isn't blocked
    if (obj.userData.isUpperRoof && obj.material) {
      const makeGhost = showInterior && !PlayerController.firstPerson;
      if (makeGhost) {
        if (!obj.userData.clonedMat) {
          obj.material = Array.isArray(obj.material)
            ? obj.material.map((m) => m.clone())
            : obj.material.clone();
          obj.userData.clonedMat = true;
        }
        const setGhost = (m) => {
          m.transparent = true;
          m.opacity = 0.14;
          m.depthWrite = false;
        };
        if (Array.isArray(obj.material)) obj.material.forEach(setGhost);
        else setGhost(obj.material);
      } else if (obj.userData.clonedMat) {
        const restore = (m) => {
          m.transparent = false;
          m.opacity = 1.0;
          m.depthWrite = true;
        };
        if (Array.isArray(obj.material)) obj.material.forEach(restore);
        else restore(obj.material);
      }
    }
  });

  const btnInterior = document.getElementById('btn-interior');
  if (btnInterior) {
    btnInterior.classList.toggle('active', showInterior);
  }
}

// Camera smooth lerp state
let camAnim = {
  active: false,
  startPos: new THREE.Vector3(),
  endPos: new THREE.Vector3(),
  startTarget: new THREE.Vector3(),
  endTarget: new THREE.Vector3(),
  progress: 0,
  duration: 0.75
};

const TimeModes = {
  day: {
    bg: 0xcce6ff,
    fog: 0xcce6ff,
    ambient: { color: 0xffffff, intensity: 0.65 },
    hemi: { sky: 0xdbeafe, ground: 0x334155, intensity: 0.55 },
    sun: { color: 0xfffbeb, intensity: 1.25, pos: [28, 38, 25] },
    windowGlow: 0.15,
    pointLightFactor: 0.15
  },
  sunset: {
    bg: 0x3b1d38,
    fog: 0x4a2545,
    ambient: { color: 0xfdba74, intensity: 0.45 },
    hemi: { sky: 0xf97316, ground: 0x1e1b4b, intensity: 0.5 },
    sun: { color: 0xfb923c, intensity: 1.15, pos: [-35, 14, 22] },
    windowGlow: 0.75,
    pointLightFactor: 0.85
  },
  night: {
    bg: 0x090d16,
    fog: 0x090d16,
    ambient: { color: 0x38bdf8, intensity: 0.22 },
    hemi: { sky: 0x1e293b, ground: 0x0f172a, intensity: 0.35 },
    sun: { color: 0x93c5fd, intensity: 0.35, pos: [-20, 32, -20] },
    windowGlow: 1.15,
    pointLightFactor: 1.35
  }
};

function initViewer() {
  const container = document.getElementById('canvas-container');

  // 1. Scene & Fog
  scene = new THREE.Scene();
  scene.background = new THREE.Color(TimeModes.day.bg);
  scene.fog = new THREE.FogExp2(TimeModes.day.fog, 0.0065);

  // 2. Camera
  camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.5, 300);
  camera.position.set(20, 13, 22);

  // 3. Renderer
  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding;
  container.appendChild(renderer.domElement);

  // 4. OrbitControls
  controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.maxPolarAngle = Math.PI / 2 - 0.03; // Prevent going underground
  controls.minDistance = 4;
  controls.maxDistance = 85;
  controls.target.set(0, 2.5, 0);

  // Stop camera transition if user manually drags
  controls.addEventListener('start', () => {
    camAnim.active = false;
  });

  // 5. Lights
  ambientLight = new THREE.AmbientLight(0xffffff, 0.65);
  scene.add(ambientLight);

  hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x334155, 0.55);
  hemiLight.position.set(0, 50, 0);
  scene.add(hemiLight);

  sunLight = new THREE.DirectionalLight(0xfffbeb, 1.25);
  sunLight.position.set(28, 38, 25);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 2048;
  sunLight.shadow.mapSize.height = 2048;
  sunLight.shadow.camera.near = 5;
  sunLight.shadow.camera.far = 120;
  const d = 28;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  // 6. Subtle Infinite Ground Plane + Snow Frost Blanket
  const worldGroundGeo = new THREE.CircleGeometry(140, 64);
  worldGroundMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.95 });
  const worldGround = new THREE.Mesh(worldGroundGeo, worldGroundMat);
  worldGround.rotation.x = -Math.PI / 2;
  worldGround.position.y = -0.42;
  worldGround.receiveShadow = true;
  scene.add(worldGround);

  // Snow blanket overlay on ground when Snow weather is active
  const snowCapMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    roughness: 0.85,
    transparent: true,
    opacity: 0.88
  });
  snowCapMesh = new THREE.Mesh(new THREE.CircleGeometry(45, 48), snowCapMat);
  snowCapMesh.rotation.x = -Math.PI / 2;
  snowCapMesh.position.y = 0.22;
  snowCapMesh.receiveShadow = true;
  snowCapMesh.visible = false;
  scene.add(snowCapMesh);

  // Subtle architectural grid around the plot
  const grid = new THREE.GridHelper(120, 60, 0x475569, 0x334155);
  grid.position.y = -0.4;
  grid.material.opacity = 0.25;
  grid.material.transparent = true;
  scene.add(grid);

  // 7. Initialize 3D Weather, Fire & Controllable Player Character
  WeatherSystem.init(scene);
  FireSystem.init(scene);
  PlayerController.init(scene);

  // 8. Load initial house (Đại học Khoa học Tự nhiên TPHCM)
  loadHouseModel('dh-khtn', false);

  // 9. Bind UI Events
  bindUIEvents();

  // 10. Start animation loop
  window.addEventListener('resize', onWindowResize);
  animate();
}

function loadHouseModel(type, animateCam = true) {
  currentHouseType = type;

  if (currentHouseGroup) {
    scene.remove(currentHouseGroup);
  }

  currentHouseGroup = createHouseByType(type);
  scene.add(currentHouseGroup);

  // Reset player position to front yard of the newly selected building
  if (PlayerController.group) {
    PlayerController.resetSpawn(type);
  }

  // Apply wireframe state if active
  if (isWireframe) {
    applyWireframe(currentHouseGroup, true);
  }

  // Re-apply fire window tint if fire mode is active
  if (isOnFire) {
    toggleFireMode(true);
  } else {
    updateEnvironmentAndWeather();
  }

  applyInteriorCutawayVisuals();

  // Update Right Info Panel
  const meta = HouseMetadata[type];
  if (meta) {
    document.getElementById('info-badge').textContent = meta.badge;
    document.getElementById('info-title').textContent = meta.title;
    document.getElementById('info-desc').textContent = meta.description;
    document.getElementById('spec-area').textContent = meta.area;
    document.getElementById('spec-floors').textContent = meta.floors;
    document.getElementById('spec-style').textContent = meta.style;
    document.getElementById('spec-price').textContent = meta.price;

    const refBox = document.getElementById('ref-image-box');
    const refImg = document.getElementById('ref-image');
    if (refBox && refImg) {
      if (meta.refImage) {
        refImg.src = meta.refImage;
        refBox.style.display = 'block';
      } else {
        refBox.style.display = 'none';
      }
    }

    if (animateCam) {
      flyCameraTo(meta.defaultCam.pos, meta.defaultCam.target);
    } else {
      camera.position.set(...meta.defaultCam.pos);
      controls.target.set(...meta.defaultCam.target);
      controls.update();
    }
  }

  // Update active card in bottom dock
  document.querySelectorAll('.house-card').forEach((card) => {
    card.classList.toggle('active', card.dataset.house === type);
  });
}

function applyTimeMode(modeName) {
  currentTimeMode = modeName;
  updateEnvironmentAndWeather();
}

function applyWeatherMode(weatherName) {
  currentWeatherMode = weatherName;
  updateEnvironmentAndWeather();
}

function updateEnvironmentAndWeather() {
  const cfg = TimeModes[currentTimeMode] || TimeModes.day;

  // Base colors & intensities from TimeMode
  let bgHex = cfg.bg;
  let fogHex = cfg.fog;
  let fogDensity = 0.0055;
  let sunIntensity = cfg.sun.intensity;
  let ambientIntensity = cfg.ambient.intensity;
  let windowGlow = cfg.windowGlow;
  let pointFactor = cfg.pointLightFactor;

  // Modulate atmosphere based on WeatherMode (sunny, rain, snow)
  if (currentWeatherMode === 'sunny') {
    fogDensity = 0.0045;
    sunIntensity = cfg.sun.intensity * 1.2;
    if (worldGroundMat) {
      worldGroundMat.color.setHex(0x1e293b);
      worldGroundMat.roughness = 0.92;
      worldGroundMat.metalness = 0.05;
    }
    if (snowCapMesh) snowCapMesh.visible = false;
  } else if (currentWeatherMode === 'rain') {
    fogDensity = 0.0115;
    sunIntensity = cfg.sun.intensity * 0.45; // Overcast clouds soften direct sunlight
    ambientIntensity = cfg.ambient.intensity * 0.85;
    windowGlow = Math.max(windowGlow, 0.65); // Windows glow cozy inside during rain
    pointFactor = Math.max(pointFactor, 0.75);

    if (currentTimeMode === 'day') {
      bgHex = 0x5b6b7c;
      fogHex = 0x5b6b7c;
    } else if (currentTimeMode === 'sunset') {
      bgHex = 0x2a1f33;
      fogHex = 0x2a1f33;
    }
    // Wet reflective ground during rain
    if (worldGroundMat) {
      worldGroundMat.color.setHex(0x0f172a);
      worldGroundMat.roughness = 0.2;
      worldGroundMat.metalness = 0.45;
    }
    if (snowCapMesh) snowCapMesh.visible = false;
  } else if (currentWeatherMode === 'snow') {
    fogDensity = 0.011;
    sunIntensity = cfg.sun.intensity * 0.65;
    windowGlow = Math.max(windowGlow, 0.7);
    pointFactor = Math.max(pointFactor, 0.8);

    if (currentTimeMode === 'day') {
      bgHex = 0xcbd5e1;
      fogHex = 0xcbd5e1;
    } else if (currentTimeMode === 'sunset') {
      bgHex = 0x47334f;
      fogHex = 0x47334f;
    }
    if (worldGroundMat) {
      worldGroundMat.color.setHex(0xdbeafe);
      worldGroundMat.roughness = 0.85;
      worldGroundMat.metalness = 0.05;
    }
    if (snowCapMesh) snowCapMesh.visible = true;
  }

  // Smoky orange-tinted haze when building is on fire
  if (isOnFire) {
    fogDensity = Math.max(fogDensity, 0.0095);
    windowGlow = 1.1;
    if (currentTimeMode === 'day') {
      fogHex = 0x7c6f64;
    }
  }

  scene.background.setHex(bgHex);
  scene.fog.color.setHex(fogHex);
  scene.fog.density = fogDensity;

  ambientLight.color.setHex(cfg.ambient.color);
  ambientLight.intensity = ambientIntensity;

  hemiLight.color.setHex(cfg.hemi.sky);
  hemiLight.groundColor.setHex(cfg.hemi.ground);
  hemiLight.intensity = cfg.hemi.intensity;

  sunLight.color.setHex(cfg.sun.color);
  sunLight.intensity = sunIntensity;
  sunLight.position.set(...cfg.sun.pos);

  // Position 3D Sun Halo at sunLight position
  if (WeatherSystem.sunGroup) {
    WeatherSystem.sunGroup.position.set(...cfg.sun.pos);
    WeatherSystem.sunGroup.visible = currentWeatherMode === 'sunny' && currentTimeMode !== 'night';
  }
  if (WeatherSystem.sunnyMotes) {
    WeatherSystem.sunnyMotes.visible = currentWeatherMode === 'sunny';
  }
  if (WeatherSystem.rainLines) {
    WeatherSystem.rainLines.visible = currentWeatherMode === 'rain';
  }
  if (WeatherSystem.rainSplashes) {
    WeatherSystem.rainSplashes.visible = currentWeatherMode === 'rain';
  }
  if (WeatherSystem.snowPoints) {
    WeatherSystem.snowPoints.visible = currentWeatherMode === 'snow';
  }

  // Update glowing windows & warm lights
  DynamicLightingRegistry.windowMaterials.forEach((mat) => {
    mat.emissiveIntensity = windowGlow;
  });
  DynamicLightingRegistry.pointLights.forEach((light) => {
    light.intensity = (light.userData.maxIntensity || 1.2) * pointFactor;
  });

  // Update UI active states
  document.querySelectorAll('[data-time]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.time === currentTimeMode);
  });
  document.querySelectorAll('[data-weather]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.weather === currentWeatherMode);
  });
}

function applyWireframe(root, enabled) {
  root.traverse((obj) => {
    if (obj.isMesh && obj.material) {
      if (Array.isArray(obj.material)) {
        obj.material.forEach((m) => (m.wireframe = enabled));
      } else {
        obj.material.wireframe = enabled;
      }
    }
  });
}

function flyCameraTo(posArr, targetArr) {
  camAnim.startPos.copy(camera.position);
  camAnim.endPos.set(...posArr);
  camAnim.startTarget.copy(controls.target);
  camAnim.endTarget.set(...targetArr);
  camAnim.progress = 0;
  camAnim.active = true;
}

function setCameraPreset(preset) {
  if (PlayerController.firstPerson) {
    PlayerController.toggleCameraPerspective();
  }
  const meta = HouseMetadata[currentHouseType];
  const baseTargetY = meta ? meta.defaultCam.target[1] : 3;
  const isTall = currentHouseType === 'nha-chung-cu' || currentHouseType === 'dh-khtn';
  const dist = isTall ? 34 : 22;

  switch (preset) {
    case 'default':
      flyCameraTo(meta.defaultCam.pos, meta.defaultCam.target);
      break;
    case 'front':
      if (currentHouseType === 'dh-khtn') {
        // Low-angle street view matching the reference photo
        flyCameraTo([-1.5, 4.2, 22.5], [0, 11.2, 0]);
      } else {
        flyCameraTo([0, baseTargetY + 3, dist * 1.15], [0, baseTargetY, 0]);
      }
      break;
    case 'side':
      flyCameraTo([dist * 1.15, baseTargetY + 4, 8], [0, baseTargetY, 0]);
      break;
    case 'top':
      flyCameraTo([0, dist * 1.45, dist * 0.45], [0, 4, 0]);
      break;
  }
}

function bindUIEvents() {
  // House selector cards
  document.querySelectorAll('.house-card').forEach((card) => {
    card.addEventListener('click', () => {
      const type = card.dataset.house;
      if (type) loadHouseModel(type, true);
    });
  });

  // Weather buttons (Nắng, Mưa, Tuyết)
  document.querySelectorAll('[data-weather]').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyWeatherMode(btn.dataset.weather);
    });
  });

  // Time of day buttons
  document.querySelectorAll('[data-time]').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyTimeMode(btn.dataset.time);
    });
  });

  // Character focus / follow button (🚶 Người đi bộ)
  const btnChar = document.getElementById('btn-character');
  if (btnChar) {
    btnChar.addEventListener('click', () => {
      const p = PlayerController.pos;
      const backX = -Math.sin(PlayerController.facingAngle) * 7.5;
      const backZ = -Math.cos(PlayerController.facingAngle) * 7.5;
      flyCameraTo([p.x + backX, p.y + 4.5, p.z + backZ], [p.x, p.y + 1.3, p.z]);
    });
  }

  // 1st / 3rd Person Camera toggle button (👁️ Góc nhìn)
  const btnCamView = document.getElementById('btn-cam-view');
  if (btnCamView) {
    btnCamView.addEventListener('click', () => {
      PlayerController.toggleCameraPerspective();
    });
  }

  // Interior cutaway manual toggle button (🚪 Xem nội thất)
  const btnInterior = document.getElementById('btn-interior');
  if (btnInterior) {
    btnInterior.addEventListener('click', () => {
      manualInteriorOpen = !manualInteriorOpen;
      applyInteriorCutawayVisuals();
    });
  }

  // Fire toggle button (🔥 Cháy nhà)
  const btnFire = document.getElementById('btn-fire');
  if (btnFire) {
    btnFire.addEventListener('click', () => {
      toggleFireMode();
    });
  }

  // Auto-rotate button
  const btnRotate = document.getElementById('btn-autorotate');
  btnRotate.addEventListener('click', () => {
    controls.autoRotate = !controls.autoRotate;
    controls.autoRotateSpeed = 1.6;
    btnRotate.classList.toggle('active', controls.autoRotate);
  });

  // Wireframe button
  const btnWire = document.getElementById('btn-wireframe');
  btnWire.addEventListener('click', () => {
    isWireframe = !isWireframe;
    if (currentHouseGroup) applyWireframe(currentHouseGroup, isWireframe);
    btnWire.classList.toggle('active', isWireframe);
  });

  // Camera presets
  document.querySelectorAll('[data-cam]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setCameraPreset(btn.dataset.cam);
    });
  });
}

function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

let lastTime = performance.now();
function animate(now = performance.now()) {
  requestAnimationFrame(animate);
  const dt = Math.min((now - lastTime) / 1000, 0.1);
  lastTime = now;

  if (camAnim.active) {
    camAnim.progress += dt / camAnim.duration;
    if (camAnim.progress >= 1) {
      camAnim.progress = 1;
      camAnim.active = false;
    }
    // Smooth cubic ease-out
    const t = 1 - Math.pow(1 - camAnim.progress, 3);
    camera.position.lerpVectors(camAnim.startPos, camAnim.endPos, t);
    controls.target.lerpVectors(camAnim.startTarget, camAnim.endTarget, t);
  }

  PlayerController.update(dt, now);
  WeatherSystem.update(dt, now);
  FireSystem.update(dt, now);
  controls.update();
  renderer.render(scene, camera);
}

window.addEventListener('DOMContentLoaded', initViewer);
