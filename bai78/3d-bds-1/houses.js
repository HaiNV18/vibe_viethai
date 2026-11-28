// ============================================================================
// Procedural Textures & Architectural 3D Builders for 4 House Types
// ============================================================================

const HouseMetadata = {
  'nha-1-tang': {
    badge: 'Nhà ở gia đình',
    title: 'Nhà 1 Tầng Hiện Đại',
    subtitle: 'Biệt thự vườn mái Nhật',
    description: 'Thiết kế không gian mở kết nối sân vườn xanh mát, hiên gỗ thư giãn, gara ô tô có mái che và hồ bơi mini ngoài trời.',
    area: '145 m²',
    floors: '1 Tầng + Áp mái',
    style: 'Hiện đại Sân vườn',
    price: '2.4 Tỷ VNĐ',
    defaultCam: { pos: [20, 13, 22], target: [0, 2.5, 0] }
  },
  'nha-2-tang': {
    badge: 'Biệt thự phố',
    title: 'Nhà 2 Tầng Sang Trọng',
    subtitle: 'Kiến trúc chữ L & Hồ bơi',
    description: 'Biệt thự 2 tầng phong cách đương đại với mặt dựng kính lớn, lam gỗ trang trí, ban công kính tràn viền và hồ bơi nghỉ dưỡng.',
    area: '260 m²',
    floors: '2 Tầng + Sân thượng',
    style: 'Modern Luxury',
    price: '5.8 Tỷ VNĐ',
    defaultCam: { pos: [22, 15, 24], target: [0, 3.8, 0] }
  },
  'nha-kieu-nhat': {
    badge: 'Kiến trúc Á Đông',
    title: 'Nhà Kiểu Nhật (Minka)',
    subtitle: 'Vườn Thiền Zen & Hồ Cá Koi',
    description: 'Kiến trúc gỗ truyền thống Nhật Bản với mái ngói Kawara uốn cong, cửa trượt Shoji phát sáng ấm áp, cầu gỗ đỏ, hồ cá Koi và hoa Anh Đào.',
    area: '190 m²',
    floors: '1 Tầng + Gác gỗ',
    style: 'Traditional Japanese',
    price: '4.6 Tỷ VNĐ',
    defaultCam: { pos: [21, 13, 23], target: [0, 2.8, 0] }
  },
  'nha-chung-cu': {
    badge: 'Đô thị cao tầng',
    title: 'Nhà Chung Cư Cao Cấp',
    subtitle: 'Tòa tháp 15 tầng & Shophouse',
    description: 'Tổ hợp chung cư thương mại hiện đại với khối đế Shophouse 2 tầng, hồ bơi tràn bờ tầng 3, ban công kính từng căn hộ và bãi đáp trực thăng sân thượng.',
    area: '12,500 m²',
    floors: '15 Tầng + Tum',
    style: 'High-Rise Urban',
    price: '3.2 Tỷ / Căn',
    defaultCam: { pos: [34, 26, 36], target: [0, 12, 0] }
  },
  'dh-khtn': {
    badge: 'Công trình Giáo dục - ĐHQG-HCM',
    title: 'Đại học Khoa học Tự nhiên TPHCM',
    subtitle: 'Tòa nhà I - Cơ sở 227 Nguyễn Văn Cừ',
    description: 'Mô phỏng 3D Tòa nhà I Trường Đại học Khoa học Tự nhiên (ĐHQG-HCM) với sảnh chính 4 trụ lớn màu cam đất, lam bê tông đan chéo hình thoi, khối tháp 11 tầng ban công màu vàng kem kèm lam chắn nắng và hàng rào đặc trưng.',
    area: '16,800 m²',
    floors: '11 Tầng + Khối đế',
    style: 'Kiến trúc Học thuật Hiện đại',
    price: 'Cơ sở 227 Nguyễn Văn Cừ, Q.5',
    refImage: 'img/dai-hoc-khoa-hoc-tu-nhien-dhqg-tphcm.jpg',
    defaultCam: { pos: [0, 7.5, 29], target: [0, 10.5, 0] }
  }
};

// Store dynamic emissive materials & point lights so Day/Night mode can update them smoothly
const DynamicLightingRegistry = {
  windowMaterials: [],
  pointLights: [],
  clear() {
    this.windowMaterials = [];
    this.pointLights = [];
  }
};

// Helper: Generate procedural CanvasTexture
function createCanvasTexture(width, height, drawFn) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

// Shared procedural textures
const ProceduralTextures = {
  shoji: null,
  roofTiles: null,
  woodPlanks: null,
  apartmentFacade: null,

  init() {
    if (this.shoji) return;

    // 1. Japanese Shoji screen grid texture
    this.shoji = createCanvasTexture(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#fff7e6';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#4a3219';
      ctx.lineWidth = 8;
      ctx.strokeRect(0, 0, w, h);
      ctx.lineWidth = 4;
      for (let x = 64; x < w; x += 64) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      for (let y = 42; y < h; y += 42) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
    });

    // 2. Roof tile texture
    this.roofTiles = createCanvasTexture(128, 128, (ctx, w, h) => {
      ctx.fillStyle = '#28313b';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#161b22';
      ctx.lineWidth = 3;
      for (let y = 0; y <= h; y += 32) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
      for (let x = 0; x <= w; x += 32) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
    });
    this.roofTiles.repeat.set(6, 6);

    // 3. Wood deck texture
    this.woodPlanks = createCanvasTexture(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#8c5832';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#5c361a';
      ctx.lineWidth = 3;
      for (let y = 0; y <= h; y += 32) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
    });
    this.woodPlanks.repeat.set(4, 4);
  }
};

// Helper primitive builder
function addMesh(parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  if (rx || ry || rz) m.rotation.set(rx, ry, rz);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function createGlowingWindowMaterial(color = 0xbae6fd, emissive = 0xffd27d, intensity = 0.25) {
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive,
    emissiveIntensity: intensity,
    roughness: 0.15,
    metalness: 0.7
  });
  DynamicLightingRegistry.windowMaterials.push(mat);
  return mat;
}

function addWarmLight(parent, x, y, z, color = 0xffb347, maxIntensity = 1.4, distance = 12) {
  const light = new THREE.PointLight(color, maxIntensity * 0.3, distance);
  light.position.set(x, y, z);
  light.userData.maxIntensity = maxIntensity;
  parent.add(light);
  DynamicLightingRegistry.pointLights.push(light);
  return light;
}

// Common decorative items
function createStylizedTree(parent, x, z, scale = 1, foliageColor = 0x2e7d32) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.scale.setScalar(scale);

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5d4037, roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: foliageColor, roughness: 0.75 });

  addMesh(g, new THREE.CylinderGeometry(0.18, 0.28, 1.8, 8), trunkMat, 0, 0.9, 0);
  addMesh(g, new THREE.DodecahedronGeometry(1.15, 1), leafMat, 0, 2.3, 0);
  addMesh(g, new THREE.DodecahedronGeometry(0.85, 1), leafMat, 0.6, 1.9, 0.4);
  addMesh(g, new THREE.DodecahedronGeometry(0.8, 1), leafMat, -0.5, 2.0, -0.4);
  parent.add(g);
}

function createSakuraTree(parent, x, z, scale = 1.1) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.scale.setScalar(scale);

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a2f27, roughness: 0.85 });
  const pink1 = new THREE.MeshStandardMaterial({ color: 0xffb7c5, roughness: 0.65 });
  const pink2 = new THREE.MeshStandardMaterial({ color: 0xff8da1, roughness: 0.65 });

  addMesh(g, new THREE.CylinderGeometry(0.2, 0.35, 2.2, 8), trunkMat, 0, 1.1, 0, 0, 0, 0.08);
  addMesh(g, new THREE.DodecahedronGeometry(1.3, 1), pink1, 0, 2.7, 0);
  addMesh(g, new THREE.DodecahedronGeometry(1.0, 1), pink2, 0.9, 2.3, 0.5);
  addMesh(g, new THREE.DodecahedronGeometry(0.95, 1), pink1, -0.85, 2.4, -0.4);
  addMesh(g, new THREE.DodecahedronGeometry(0.8, 1), pink2, 0.2, 3.3, -0.6);
  parent.add(g);
}

function createCar(parent, x, y, z, rotY = 0, bodyColor = 0xe11d48) {
  const car = new THREE.Group();
  car.position.set(x, y, z);
  car.rotation.y = rotY;

  const bodyMat = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.25, metalness: 0.6 });
  const cabinMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.1, metalness: 0.8 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.8 });
  const lightMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfef08a, emissiveIntensity: 0.8 });

  // Lower chassis
  addMesh(car, new THREE.BoxGeometry(3.4, 0.65, 1.65), bodyMat, 0, 0.55, 0);
  // Upper cabin
  addMesh(car, new THREE.BoxGeometry(1.85, 0.55, 1.45), cabinMat, -0.15, 1.1, 0);
  // Wheels
  const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.24, 16);
  [[-1.05, 0.82], [1.05, 0.82], [-1.05, -0.82], [1.05, -0.82]].forEach(([wx, wz]) => {
    addMesh(car, wheelGeo, wheelMat, wx, 0.32, wz, Math.PI / 2, 0, 0);
  });
  // Headlights
  addMesh(car, new THREE.BoxGeometry(0.08, 0.16, 0.32), lightMat, 1.71, 0.6, 0.55);
  addMesh(car, new THREE.BoxGeometry(0.08, 0.16, 0.32), lightMat, 1.71, 0.6, -0.55);

  parent.add(car);
}

// ============================================================================
// 1. NHÀ 1 TẦNG (Modern Single-Story Garden Villa)
// ============================================================================
function buildSingleStoryHouse() {
  ProceduralTextures.init();
  const group = new THREE.Group();

  // Materials
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x3f7d4c, roughness: 0.9 });
  const stoneBaseMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });
  const accentWallMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.65 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.65, map: ProceduralTextures.woodPlanks });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x293548, roughness: 0.5, map: ProceduralTextures.roofTiles });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.5 });
  const winMat = createGlowingWindowMaterial(0x93c5fd, 0xffd27d, 0.3);
  const poolWaterMat = new THREE.MeshStandardMaterial({
    color: 0x06b6d4,
    emissive: 0x0891b2,
    emissiveIntensity: 0.35,
    roughness: 0.1,
    metalness: 0.2
  });

  // Plot Base (Lawn + Concrete curb)
  addMesh(group, new THREE.BoxGeometry(28, 0.4, 24), stoneBaseMat, 0, -0.2, 0);
  addMesh(group, new THREE.BoxGeometry(27.2, 0.12, 23.2), grassMat, 0, 0.05, 0);

  // Foundation platform
  addMesh(group, new THREE.BoxGeometry(13.5, 0.45, 10.5), stoneBaseMat, -1.5, 0.28, -1.5);
  // Porch wooden deck
  addMesh(group, new THREE.BoxGeometry(6.5, 0.42, 3.2), woodMat, -1.5, 0.26, 4.5);

  // Entry steps
  addMesh(group, new THREE.BoxGeometry(2.6, 0.25, 0.7), stoneBaseMat, -1.5, 0.15, 6.3);
  addMesh(group, new THREE.BoxGeometry(2.6, 0.12, 0.7), stoneBaseMat, -1.5, 0.08, 6.9);

  // Stone garden pathway
  for (let i = 0; i < 4; i++) {
    addMesh(group, new THREE.BoxGeometry(1.8, 0.06, 0.8), accentWallMat, -1.5, 0.12, 7.8 + i * 1.15);
  }

  // Main House Body (L-shape single story)
  const core1 = addMesh(group, new THREE.BoxGeometry(12.6, 3.6, 9.6), wallMat, -1.5, 2.3, -1.5);
  core1.userData.isSolidCore = true;
  // Front protruding bedroom wing
  const core2 = addMesh(group, new THREE.BoxGeometry(5.2, 3.6, 3.2), accentWallMat, -5.2, 2.3, 4.3);
  core2.userData.isSolidCore = true;

  // Decorative Stone Wainscoting at bottom of walls
  const wain1 = addMesh(group, new THREE.BoxGeometry(12.75, 0.7, 9.75), stoneBaseMat, -1.5, 0.85, -1.5);
  wain1.userData.isSolidCore = true;
  const wain2 = addMesh(group, new THREE.BoxGeometry(5.35, 0.7, 3.35), stoneBaseMat, -5.2, 0.85, 4.3);
  wain2.userData.isSolidCore = true;

  // Main Hip Roof (Mái Nhật dốc)
  const mainRoofGeo = new THREE.ConeGeometry(9.6, 2.8, 4);
  const roof1 = addMesh(group, mainRoofGeo, roofMat, -1.5, 5.5, -1.5, 0, Math.PI / 4, 0);
  roof1.scale.set(1.08, 1, 0.84);
  roof1.userData.isUpperRoof = true;

  // Secondary Roof over front wing & porch
  const subRoofGeo = new THREE.ConeGeometry(5.5, 2.1, 4);
  const roof2 = addMesh(group, subRoofGeo, roofMat, -3.2, 5.15, 3.8, 0, Math.PI / 4, 0);
  roof2.scale.set(1.2, 1, 0.78);
  roof2.userData.isUpperRoof = true;

  // Porch Pillars
  [0.2, 1.5].forEach((px) => {
    addMesh(group, new THREE.BoxGeometry(0.32, 3.5, 0.32), woodMat, px, 2.2, 5.7);
    addMesh(group, new THREE.BoxGeometry(0.44, 0.5, 0.44), stoneBaseMat, px, 0.7, 5.7);
  });

  // Main Entrance Wooden Door + Frame
  addMesh(group, new THREE.BoxGeometry(1.9, 2.55, 0.16), frameMat, -1.2, 1.8, 3.32).userData.isSolidCore = true;
  addMesh(group, new THREE.BoxGeometry(1.15, 2.4, 0.2), woodMat, -1.45, 1.75, 3.35).userData.isSolidCore = true;
  addMesh(group, new THREE.BoxGeometry(0.45, 2.2, 0.18), winMat, -0.6, 1.75, 3.35).userData.isSolidCore = true;

  // Windows around the house
  const addFramedWindow = (w, h, x, y, z, rotY = 0) => {
    const wg = new THREE.Group();
    wg.position.set(x, y, z);
    wg.rotation.y = rotY;
    addMesh(wg, new THREE.BoxGeometry(w + 0.2, h + 0.2, 0.16), frameMat, 0, 0, 0);
    addMesh(wg, new THREE.BoxGeometry(w, h, 0.2), winMat, 0, 0, 0);
    addMesh(wg, new THREE.BoxGeometry(0.06, h, 0.22), frameMat, 0, 0, 0);
    addMesh(wg, new THREE.BoxGeometry(w + 0.3, 0.1, 0.3), stoneBaseMat, 0, -h / 2 - 0.1, 0.05);
    group.add(wg);
  };

  addFramedWindow(2.6, 1.7, -5.2, 2.2, 5.92, 0); // Front bedroom window
  addFramedWindow(2.4, 1.7, 2.1, 2.2, 3.32, 0);  // Living room front window
  addFramedWindow(3.0, 1.8, 4.82, 2.2, -1.2, Math.PI / 2); // Right side window
  addFramedWindow(2.4, 1.6, -7.82, 2.2, -1.5, Math.PI / 2); // Left side window
  addFramedWindow(3.2, 1.8, -1.5, 2.2, -6.32, 0); // Back window

  // Carport Pergola on the right side + Driveway + Car
  addMesh(group, new THREE.BoxGeometry(5.2, 0.08, 12.5), accentWallMat, 7.5, 0.12, 4.8);
  addMesh(group, new THREE.BoxGeometry(5.0, 0.22, 6.2), frameMat, 7.3, 3.55, 0.2);
  for (let z = -2.4; z <= 2.8; z += 0.65) {
    addMesh(group, new THREE.BoxGeometry(4.8, 0.12, 0.18), woodMat, 7.3, 3.68, z);
  }
  addMesh(group, new THREE.BoxGeometry(0.25, 3.5, 0.25), frameMat, 9.5, 1.8, 3.0);
  addMesh(group, new THREE.BoxGeometry(0.25, 3.5, 0.25), frameMat, 9.5, 1.8, -2.6);
  createCar(group, 7.3, 0.15, 0.5, -Math.PI / 2, 0x2563eb);

  // Backyard Mini Pool & Sun Deck
  addMesh(group, new THREE.BoxGeometry(5.8, 0.22, 4.2), wallMat, 7.5, 0.16, -6.8);
  addMesh(group, new THREE.BoxGeometry(4.8, 0.26, 3.2), poolWaterMat, 7.5, 0.18, -6.8);

  // Perimeter Fence
  for (let x = -13; x <= 13; x += 2.6) {
    if (x > -3.5 && x < 10.2) continue; // Leave gate & driveway open
    addMesh(group, new THREE.BoxGeometry(0.35, 1.5, 0.35), wallMat, x, 0.8, 11.3);
    addMesh(group, new THREE.BoxGeometry(2.3, 0.5, 0.2), stoneBaseMat, x + 1.3, 0.35, 11.3);
    addMesh(group, new THREE.BoxGeometry(2.3, 0.75, 0.08), frameMat, x + 1.3, 0.95, 11.3);
  }

  // Trees & Landscaping
  createStylizedTree(group, -10.5, 7.5, 1.15, 0x2e7d32);
  createStylizedTree(group, -10.8, -7.2, 1.3, 0x1b5e20);
  createStylizedTree(group, 11.2, -8.5, 1.0, 0x388e3c);
  createStylizedTree(group, 2.8, 7.8, 0.75, 0x43a047);

  // Warm Porch & Garden Lights
  addWarmLight(group, -1.2, 3.4, 4.5, 0xffb347, 1.8, 14);
  addWarmLight(group, 7.5, 1.5, -6.8, 0x38bdf8, 1.2, 10);
  addWarmLight(group, 7.3, 3.2, 0.5, 0xffd27d, 1.2, 12);

  return group;
}

// ============================================================================
// 2. NHÀ 2 TẦNG (Modern 2-Story Luxury Villa)
// ============================================================================
function buildTwoStoryHouse() {
  ProceduralTextures.init();
  const group = new THREE.Group();

  const grassMat = new THREE.MeshStandardMaterial({ color: 0x3b7a47, roughness: 0.9 });
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85 });
  const whiteStucco = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
  const darkCharcoal = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55 });
  const woodClad = new THREE.MeshStandardMaterial({ color: 0x9a5b2d, roughness: 0.6, map: ProceduralTextures.woodPlanks });
  const glassRailMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.42,
    roughness: 0.1,
    metalness: 0.8
  });
  const winMat = createGlowingWindowMaterial(0x7dd3fc, 0xffe099, 0.35);
  const poolMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    emissive: 0x0284c7,
    emissiveIntensity: 0.4,
    roughness: 0.08
  });

  // Ground Plot
  addMesh(group, new THREE.BoxGeometry(28, 0.4, 24), baseMat, 0, -0.2, 0);
  addMesh(group, new THREE.BoxGeometry(27.2, 0.12, 23.2), grassMat, 0, 0.05, 0);

  // Villa Platform & Pool Deck
  addMesh(group, new THREE.BoxGeometry(18, 0.35, 15), baseMat, 0, 0.22, -1);

  // ---- FIRST FLOOR (Ground Level) ----
  // Main Ground Core
  addMesh(group, new THREE.BoxGeometry(11.5, 3.6, 8.5), whiteStucco, -2.0, 2.1, -2.2).userData.isSolidCore = true;
  // Right Garage Volume
  addMesh(group, new THREE.BoxGeometry(5.6, 3.4, 7.2), darkCharcoal, 6.2, 2.0, -1.6);
  // Garage slatted roll door
  addMesh(group, new THREE.BoxGeometry(4.2, 2.5, 0.15), woodClad, 6.2, 1.6, 2.02);
  // Driveway in front of garage
  addMesh(group, new THREE.BoxGeometry(5.2, 0.08, 9.2), baseMat, 6.2, 0.12, 6.6);
  createCar(group, 6.2, 0.16, 6.2, Math.PI / 2, 0xf8fafc);

  // Ground Floor Panoramic Living Room Glass
  addMesh(group, new THREE.BoxGeometry(6.2, 2.9, 0.2), winMat, -3.5, 1.9, 2.06).userData.isSolidCore = true;
  // Entrance Door with wood cladding surround
  addMesh(group, new THREE.BoxGeometry(2.6, 3.4, 0.35), woodClad, 1.5, 2.0, 2.0).userData.isSolidCore = true;
  addMesh(group, new THREE.BoxGeometry(1.3, 2.6, 0.42), darkCharcoal, 1.5, 1.7, 2.02).userData.isSolidCore = true;

  // ---- SECOND FLOOR (Cantilevered Modern Volume) ----
  // Floor 2 Slab overhang
  addMesh(group, new THREE.BoxGeometry(13.6, 0.38, 10.4), whiteStucco, -1.4, 4.0, -1.5).userData.isUpperRoof = true;
  // Floor 2 Left Master Bedroom Wing (Cantilevered forward)
  addMesh(group, new THREE.BoxGeometry(6.8, 3.5, 9.6), whiteStucco, -4.6, 5.9, -1.0).userData.isUpperRoof = true;
  // Architectural dark accent frame around master wing
  addMesh(group, new THREE.BoxGeometry(7.1, 3.75, 2.4), darkCharcoal, -4.6, 5.9, 2.7).userData.isUpperRoof = true;
  addMesh(group, new THREE.BoxGeometry(5.4, 2.6, 0.2), winMat, -4.6, 5.9, 3.82).userData.isUpperRoof = true;

  // Floor 2 Right Wing (recessed behind balcony terrace)
  addMesh(group, new THREE.BoxGeometry(7.8, 3.4, 6.2), woodClad, 2.8, 5.85, -3.0).userData.isUpperRoof = true;
  addMesh(group, new THREE.BoxGeometry(5.2, 2.5, 0.2), winMat, 2.8, 5.75, 0.12).userData.isUpperRoof = true;

  // 2nd Floor Terrace over Garage + Glass Balcony Railing
  addMesh(group, new THREE.BoxGeometry(7.8, 0.3, 4.2), whiteStucco, 2.8, 4.0, 1.8).userData.isUpperRoof = true;
  addMesh(group, new THREE.BoxGeometry(7.6, 1.05, 0.12), glassRailMat, 2.8, 4.65, 3.8);
  addMesh(group, new THREE.BoxGeometry(0.12, 1.05, 4.0), glassRailMat, 6.6, 4.65, 1.8);

  // Flat Modern Roof Slab + Louver Pergola
  addMesh(group, new THREE.BoxGeometry(14.8, 0.45, 10.6), whiteStucco, -0.6, 7.75, -1.8).userData.isUpperRoof = true;
  for (let x = 0.5; x <= 5.5; x += 0.65) {
    addMesh(group, new THREE.BoxGeometry(0.18, 0.18, 3.6), woodClad, x, 7.75, 1.8);
  }

  // Front Luxury Swimming Pool + Stepping Stones
  addMesh(group, new THREE.BoxGeometry(9.2, 0.42, 4.6), whiteStucco, -3.2, 0.25, 6.2);
  addMesh(group, new THREE.BoxGeometry(8.4, 0.46, 3.8), poolMat, -3.2, 0.26, 6.2);

  // Trees & Shrubs
  createStylizedTree(group, -10.8, 6.5, 1.25, 0x2e7d32);
  createStylizedTree(group, -10.5, -6.8, 1.4, 0x1b5e20);
  createStylizedTree(group, 10.8, -6.5, 1.15, 0x2e7d32);

  // Architectural Night Lighting
  addWarmLight(group, -3.5, 3.5, 3.2, 0xffb347, 1.8, 15);
  addWarmLight(group, 2.8, 7.1, 1.8, 0xffd27d, 1.6, 14);
  addWarmLight(group, -3.2, 1.2, 6.2, 0x38bdf8, 1.5, 12);

  return group;
}

// ============================================================================
// 3. NHÀ KIỂU NHẬT (Traditional Japanese Minka + Zen Garden & Koi Pond)
// ============================================================================
function buildJapaneseHouse() {
  ProceduralTextures.init();
  const group = new THREE.Group();

  const mossGroundMat = new THREE.MeshStandardMaterial({ color: 0x4d6b45, roughness: 0.92 });
  const zenSandMat = new THREE.MeshStandardMaterial({ color: 0xd6d3c9, roughness: 0.95 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.85 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x3e2723, roughness: 0.65 });
  const cedarWoodMat = new THREE.MeshStandardMaterial({ color: 0x8d5524, roughness: 0.6, map: ProceduralTextures.woodPlanks });
  const plasterWallMat = new THREE.MeshStandardMaterial({ color: 0xf5f0e6, roughness: 0.7 });
  const kawaraRoofMat = new THREE.MeshStandardMaterial({ color: 0x22272e, roughness: 0.45, metalness: 0.25, map: ProceduralTextures.roofTiles });
  const toriiRedMat = new THREE.MeshStandardMaterial({ color: 0xc81e1e, roughness: 0.4 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.3, metalness: 0.8 });

  // Glowing Shoji Screen Material
  const shojiMat = new THREE.MeshStandardMaterial({
    color: 0xfff8e7,
    map: ProceduralTextures.shoji,
    emissive: 0xffb74d,
    emissiveMap: ProceduralTextures.shoji,
    emissiveIntensity: 0.45,
    roughness: 0.4
  });
  DynamicLightingRegistry.windowMaterials.push(shojiMat);

  // Plot Base
  addMesh(group, new THREE.BoxGeometry(28, 0.4, 24), stoneMat, 0, -0.2, 0);
  addMesh(group, new THREE.BoxGeometry(27.2, 0.12, 23.2), mossGroundMat, 0, 0.05, 0);

  // Zen Gravel Garden Zone (Karesansui) on left side
  addMesh(group, new THREE.BoxGeometry(8.5, 0.06, 9.5), zenSandMat, -7.8, 0.12, 4.5);
  addMesh(group, new THREE.DodecahedronGeometry(0.95, 1), stoneMat, -8.5, 0.4, 3.5);
  addMesh(group, new THREE.DodecahedronGeometry(0.65, 1), stoneMat, -7.2, 0.3, 4.2);
  addMesh(group, new THREE.DodecahedronGeometry(0.75, 1), stoneMat, -6.5, 0.35, 6.2);

  // Stone Foundation + Raised Wooden Engawa (Veranda)
  addMesh(group, new THREE.BoxGeometry(15.2, 0.55, 11.2), stoneMat, -0.5, 0.32, -2.5);
  addMesh(group, new THREE.BoxGeometry(16.4, 0.22, 12.4), cedarWoodMat, -0.5, 0.72, -2.5);

  // Wooden support posts under Engawa
  for (let x = -8.2; x <= 7.2; x += 2.5) {
    addMesh(group, new THREE.BoxGeometry(0.22, 0.65, 0.22), darkWoodMat, x, 0.38, 3.4);
  }

  // Stepping stone & Wooden Entrance Steps
  addMesh(group, new THREE.BoxGeometry(2.8, 0.25, 0.9), stoneMat, -0.5, 0.22, 4.1);
  addMesh(group, new THREE.BoxGeometry(2.2, 0.15, 0.8), stoneMat, -0.5, 0.12, 4.9);

  // Main Minka House Core (1st Floor)
  addMesh(group, new THREE.BoxGeometry(13.2, 3.4, 9.2), plasterWallMat, -0.5, 2.5, -2.5).userData.isSolidCore = true;

  // Exposed Dark Timber Framing & Columns
  for (let x = -7.0; x <= 6.0; x += 2.6) {
    addMesh(group, new THREE.BoxGeometry(0.24, 3.45, 0.24), darkWoodMat, x, 2.5, 2.12);
    addMesh(group, new THREE.BoxGeometry(0.24, 3.45, 0.24), darkWoodMat, x, 2.5, -7.12);
    // Outer Engawa overhang pillars
    addMesh(group, new THREE.BoxGeometry(0.2, 3.2, 0.2), cedarWoodMat, x, 2.4, 3.45);
  }

  // Glowing Shoji Sliding Doors across Front & Sides
  addMesh(group, new THREE.BoxGeometry(9.6, 2.6, 0.12), shojiMat, -0.5, 2.3, 2.12).userData.isSolidCore = true;
  addMesh(group, new THREE.BoxGeometry(0.12, 2.6, 6.2), shojiMat, 6.12, 2.3, -2.5);
  addMesh(group, new THREE.BoxGeometry(0.12, 2.6, 6.2), shojiMat, -7.12, 2.3, -2.5);

  // Helper to build layered Japanese Kawara Roof with upturned eaves
  const buildKawaraRoof = (w, d, h, yPos) => {
    const rg = new THREE.Group();
    rg.position.set(-0.5, yPos, -2.5);
    // Eave base plate
    addMesh(rg, new THREE.BoxGeometry(w + 1.8, 0.22, d + 1.8), darkWoodMat, 0, 0, 0).userData.isUpperRoof = true;
    // Main pitched pyramid/hipped body
    const cone = addMesh(rg, new THREE.ConeGeometry(1, h, 4), kawaraRoofMat, 0, h / 2 + 0.08, 0, 0, Math.PI / 4, 0);
    cone.scale.set((w + 2.2) * 0.72, 1, (d + 2.2) * 0.72);
    cone.userData.isUpperRoof = true;
    // Ridge beam (Munagi) + Gold end caps (Onigawara)
    addMesh(rg, new THREE.BoxGeometry(w * 0.58, 0.36, 0.42), kawaraRoofMat, 0, h - 0.15, 0).userData.isUpperRoof = true;
    addMesh(rg, new THREE.BoxGeometry(0.25, 0.5, 0.52), goldMat, -w * 0.29, h - 0.1, 0).userData.isUpperRoof = true;
    addMesh(rg, new THREE.BoxGeometry(0.25, 0.5, 0.52), goldMat, w * 0.29, h - 0.1, 0).userData.isUpperRoof = true;
    group.add(rg);
  };

  // Lower Eave Roof + Upper Attic Pavilion + Top Irimoya Roof
  buildKawaraRoof(15.6, 11.6, 2.2, 4.15);
  addMesh(group, new THREE.BoxGeometry(8.6, 2.0, 5.8), plasterWallMat, -0.5, 5.5, -2.5).userData.isUpperRoof = true;
  addMesh(group, new THREE.BoxGeometry(5.6, 1.4, 0.12), shojiMat, -0.5, 5.5, 0.42).userData.isUpperRoof = true;
  buildKawaraRoof(9.8, 7.0, 2.1, 6.45);

  // Koi Pond & Arched Red Bridge (Taiko-bashi) on Right Front
  const pondMat = new THREE.MeshStandardMaterial({
    color: 0x0d9488,
    emissive: 0x0f766e,
    emissiveIntensity: 0.25,
    roughness: 0.12
  });
  addMesh(group, new THREE.CylinderGeometry(4.2, 4.2, 0.14, 24), pondMat, 6.2, 0.12, 6.2).scale.set(1.25, 1, 0.85);
  // Koi fish specs
  const koiOrange = new THREE.MeshStandardMaterial({ color: 0xf97316 });
  addMesh(group, new THREE.ConeGeometry(0.14, 0.55, 6), koiOrange, 5.2, 0.2, 6.5, Math.PI / 2, 0, 0.6);
  addMesh(group, new THREE.ConeGeometry(0.14, 0.5, 6), koiOrange, 7.1, 0.2, 5.8, Math.PI / 2, 0, -0.8);

  // Red Arched Bridge over Koi Pond
  for (let i = -3; i <= 3; i++) {
    const bx = 6.2 + i * 0.55;
    const by = 0.35 + Math.cos(i * 0.42) * 0.55;
    addMesh(group, new THREE.BoxGeometry(0.5, 0.12, 1.5), toriiRedMat, bx, by, 6.2);
    addMesh(group, new THREE.BoxGeometry(0.1, 0.65, 0.1), toriiRedMat, bx, by + 0.32, 6.9);
    addMesh(group, new THREE.BoxGeometry(0.1, 0.65, 0.1), toriiRedMat, bx, by + 0.32, 5.5);
  }

  // Red Torii Gate at Front Entrance Path
  const torii = new THREE.Group();
  torii.position.set(-0.5, 0, 9.2);
  addMesh(torii, new THREE.CylinderGeometry(0.2, 0.24, 3.8, 12), toriiRedMat, -1.6, 1.9, 0);
  addMesh(torii, new THREE.CylinderGeometry(0.2, 0.24, 3.8, 12), toriiRedMat, 1.6, 1.9, 0);
  addMesh(torii, new THREE.BoxGeometry(4.6, 0.28, 0.36), toriiRedMat, 0, 3.75, 0);
  addMesh(torii, new THREE.BoxGeometry(4.8, 0.16, 0.44), darkWoodMat, 0, 3.95, 0);
  addMesh(torii, new THREE.BoxGeometry(3.8, 0.2, 0.24), toriiRedMat, 0, 3.1, 0);
  group.add(torii);

  // Stone Lanterns (Ishidoro / Toro) with warm light
  const createStoneLantern = (x, z) => {
    const lg = new THREE.Group();
    lg.position.set(x, 0, z);
    addMesh(lg, new THREE.CylinderGeometry(0.22, 0.32, 0.9, 6), stoneMat, 0, 0.45, 0);
    addMesh(lg, new THREE.BoxGeometry(0.55, 0.45, 0.55), shojiMat, 0, 1.1, 0);
    addMesh(lg, new THREE.ConeGeometry(0.65, 0.45, 6), stoneMat, 0, 1.5, 0);
    addWarmLight(lg, 0, 1.2, 0, 0xffa726, 1.5, 9);
    group.add(lg);
  };
  createStoneLantern(-2.6, 5.5);
  createStoneLantern(1.8, 5.5);
  createStoneLantern(9.2, 3.8);

  // Blooming Sakura Cherry Blossom Trees
  createSakuraTree(group, -10.2, -5.5, 1.35);
  createSakuraTree(group, 10.2, -4.5, 1.25);
  createSakuraTree(group, -4.8, 8.2, 1.05);

  // Interior warm lantern glow
  addWarmLight(group, -0.5, 2.8, 1.5, 0xffab40, 2.0, 16);

  return group;
}

// ============================================================================
// 4. NHÀ CHUNG CƯ (15-Story High-Rise Luxury Apartment Tower)
// ============================================================================
function buildApartmentBuilding() {
  ProceduralTextures.init();
  const group = new THREE.Group();

  const asphaltMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 });
  const plazaMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.75 });
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x3f7d4c, roughness: 0.9 });
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 });
  const darkColumnMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.3 });
  const podiumGlassMat = createGlowingWindowMaterial(0x38bdf8, 0xfde68a, 0.45);
  const aptWinLit = createGlowingWindowMaterial(0x93c5fd, 0xffd27d, 0.5);
  const aptWinCool = createGlowingWindowMaterial(0x60a5fa, 0xbae6fd, 0.25);
  const balconyGlass = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.45,
    roughness: 0.1
  });

  // Urban Block Plot & Plaza
  addMesh(group, new THREE.BoxGeometry(36, 0.5, 32), asphaltMat, 0, -0.25, 0);
  addMesh(group, new THREE.BoxGeometry(28, 0.2, 24), plazaMat, 0, 0.1, 0);

  // Green landscaping belts around plaza
  addMesh(group, new THREE.BoxGeometry(5, 0.28, 18), grassMat, -10.5, 0.18, 0);
  addMesh(group, new THREE.BoxGeometry(5, 0.28, 18), grassMat, 10.5, 0.18, 0);

  // ---- 2-STORY COMMERCIAL & SHOPHOUSE PODIUM ----
  const podiumH = 4.2;
  addMesh(group, new THREE.BoxGeometry(17.5, podiumH, 13.5), darkColumnMat, 0, podiumH / 2 + 0.2, -1).userData.isSolidCore = true;
  // Shophouse glowing glass bays
  for (let x = -6.5; x <= 6.5; x += 3.25) {
    addMesh(group, new THREE.BoxGeometry(2.6, 3.4, 0.2), podiumGlassMat, x, 2.1, 5.76).userData.isSolidCore = true;
    addMesh(group, new THREE.BoxGeometry(2.6, 3.4, 0.2), podiumGlassMat, x, 2.1, -7.76);
  }
  // Grand Lobby Canopy at Front Center
  addMesh(group, new THREE.BoxGeometry(6.2, 0.35, 3.2), concreteMat, 0, 3.6, 7.1);
  addMesh(group, new THREE.CylinderGeometry(0.2, 0.2, 3.5, 12), darkColumnMat, -2.6, 1.8, 8.3);
  addMesh(group, new THREE.CylinderGeometry(0.2, 0.2, 3.5, 12), darkColumnMat, 2.6, 1.8, 8.3);

  // Podium Roof Deck (Floor 3 Amenity Terrace + Infinity Pool)
  addMesh(group, new THREE.BoxGeometry(18.2, 0.45, 14.2), concreteMat, 0, 4.5, -1).userData.isUpperRoof = true;
  const poolMat = new THREE.MeshStandardMaterial({
    color: 0x06b6d4,
    emissive: 0x0891b2,
    emissiveIntensity: 0.45,
    roughness: 0.1
  });
  addMesh(group, new THREE.BoxGeometry(6.5, 0.3, 3.2), poolMat, 4.8, 4.72, 3.5).userData.isUpperRoof = true;

  // ---- 13 RESIDENTIAL TOWER FLOORS (Total 15 Stories) ----
  const numFloors = 13;
  const floorH = 1.65;
  const towerStartY = 4.75;
  const towerW = 13.6;
  const towerD = 9.2;

  // Main Tower Core
  const totalTowerH = numFloors * floorH;
  addMesh(group, new THREE.BoxGeometry(towerW, totalTowerH, towerD), concreteMat, -0.8, towerStartY + totalTowerH / 2, -1.5).userData.isUpperRoof = true;

  // Vertical architectural dark pilasters
  [-7.6, -3.2, 1.2, 6.0].forEach((px) => {
    addMesh(group, new THREE.BoxGeometry(0.45, totalTowerH + 0.8, towerD + 0.3), darkColumnMat, px, towerStartY + totalTowerH / 2, -1.5).userData.isUpperRoof = true;
  });

  // Floor slabs, apartment windows & protruding glass balconies per floor
  for (let f = 0; f < numFloors; f++) {
    const fy = towerStartY + f * floorH;
    // Horizontal floor slab band
    addMesh(group, new THREE.BoxGeometry(towerW + 0.4, 0.18, towerD + 0.4), concreteMat, -0.8, fy + floorH, -1.5).userData.isUpperRoof = true;

    // 4 Apartment columns across front & back
    const colPositions = [-5.4, -2.2, 1.0, 4.0];
    colPositions.forEach((cx, idx) => {
      const isWarmLit = (f * 3 + idx) % 2 === 0;
      const wMat = isWarmLit ? aptWinLit : aptWinCool;

      // Front & Back Windows
      addMesh(group, new THREE.BoxGeometry(2.1, 1.25, 0.15), wMat, cx, fy + 0.82, 3.12).userData.isUpperRoof = true;
      addMesh(group, new THREE.BoxGeometry(2.1, 1.25, 0.15), wMat, cx, fy + 0.82, -6.12).userData.isUpperRoof = true;

      // Protruding Balcony Slabs + Glass Railings on Front
      addMesh(group, new THREE.BoxGeometry(2.3, 0.14, 1.1), concreteMat, cx, fy + 0.1, 3.6).userData.isUpperRoof = true;
      addMesh(group, new THREE.BoxGeometry(2.25, 0.58, 0.08), balconyGlass, cx, fy + 0.45, 4.1).userData.isUpperRoof = true;
    });

    // Side Windows (Left & Right ends of tower)
    [-3.5, 0.5].forEach((sz, sIdx) => {
      const wMat = (f + sIdx) % 2 === 0 ? aptWinLit : aptWinCool;
      addMesh(group, new THREE.BoxGeometry(0.15, 1.2, 2.4), wMat, -7.62, fy + 0.82, sz).userData.isUpperRoof = true;
      addMesh(group, new THREE.BoxGeometry(0.15, 1.2, 2.4), wMat, 6.02, fy + 0.82, sz).userData.isUpperRoof = true;
    });
  }

  // ---- ROOFTOP CROWN & HELIPAD ----
  const roofY = towerStartY + totalTowerH;
  addMesh(group, new THREE.BoxGeometry(towerW + 0.8, 0.5, towerD + 0.8), darkColumnMat, -0.8, roofY + 0.25, -1.5).userData.isUpperRoof = true;
  // Mechanical Penthouse / Sky Lounge
  addMesh(group, new THREE.BoxGeometry(5.5, 2.2, 4.8), darkColumnMat, -3.5, roofY + 1.5, -1.5).userData.isUpperRoof = true;
  addMesh(group, new THREE.BoxGeometry(4.8, 1.6, 0.18), podiumGlassMat, -3.5, roofY + 1.4, 0.92).userData.isUpperRoof = true;

  // Helipad Circle + 'H' Marking on Right Roof
  const heliMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 });
  const yellowMark = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xfacc15, emissiveIntensity: 0.4 });
  addMesh(group, new THREE.CylinderGeometry(2.8, 3.0, 0.25, 24), heliMat, 2.5, roofY + 0.6, -1.5).userData.isUpperRoof = true;
  addMesh(group, new THREE.BoxGeometry(0.28, 0.06, 1.8), yellowMark, 1.9, roofY + 0.75, -1.5).userData.isUpperRoof = true;
  addMesh(group, new THREE.BoxGeometry(0.28, 0.06, 1.8), yellowMark, 3.1, roofY + 0.75, -1.5).userData.isUpperRoof = true;
  addMesh(group, new THREE.BoxGeometry(1.2, 0.06, 0.28), yellowMark, 2.5, roofY + 0.75, -1.5).userData.isUpperRoof = true;

  // Urban Trees & Cars on Plaza
  [-7.5, -2.5, 2.5, 7.5].forEach((tz) => {
    createStylizedTree(group, -10.5, tz, 0.95, 0x2e7d32);
    createStylizedTree(group, 10.5, tz, 0.95, 0x388e3c);
  });
  createCar(group, -5.5, 0.22, 9.5, 0, 0xef4444);
  createCar(group, 4.8, 0.22, 9.5, Math.PI, 0x38bdf8);

  // Lobby & Rooftop Lights
  addWarmLight(group, 0, 3.2, 7.5, 0xffb347, 2.2, 18);
  addWarmLight(group, 4.8, 5.8, 3.5, 0x38bdf8, 1.6, 14);
  addWarmLight(group, 2.5, roofY + 2.2, -1.5, 0xfef08a, 1.5, 16);

  return group;
}

// ============================================================================
// 5. ĐẠI HỌC KHOA HỌC TỰ NHIÊN TPHCM (Tòa nhà I - 227 Nguyễn Văn Cừ)
// ============================================================================
function buildHCMUSBuilding() {
  ProceduralTextures.init();
  const group = new THREE.Group();

  // --- Custom Procedural Textures for HCMUS Building ---
  // 1. Main Fascia Sign: "TRƯỜNG ĐẠI HỌC KHOA HỌC TỰ NHIÊN" on Terracotta background
  const mainSignTex = createCanvasTexture(2048, 256, (ctx, w, h) => {
    // Terracotta-orange background matching the reference photo
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#c56b45');
    grad.addColorStop(1, '#a95332');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle concrete panel vertical joints
    ctx.strokeStyle = 'rgba(70, 30, 15, 0.25)';
    ctx.lineWidth = 3;
    for (let x = 128; x < w; x += 128) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }

    // 3D drop shadow for gold text
    ctx.font = 'bold 78px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(40, 18, 8, 0.65)';
    ctx.fillText('TRƯỜNG ĐẠI HỌC KHOA HỌC TỰ NHIÊN', w / 2 + 4, h / 2 + 10);

    // Metallic Gold Text
    const textGrad = ctx.createLinearGradient(0, h * 0.25, 0, h * 0.75);
    textGrad.addColorStop(0, '#fff3b0');
    textGrad.addColorStop(0.5, '#eab308');
    textGrad.addColorStop(1, '#ca8a04');
    ctx.fillStyle = textGrad;
    ctx.fillText('TRƯỜNG ĐẠI HỌC KHOA HỌC TỰ NHIÊN', w / 2, h / 2 + 6);
  });
  mainSignTex.wrapS = THREE.ClampToEdgeWrapping;
  mainSignTex.wrapT = THREE.ClampToEdgeWrapping;

  // 2. Inner Mezzanine Balcony Sign: "UNIVERSITY OF SCIENCE"
  const subSignTex = createCanvasTexture(1024, 160, (ctx, w, h) => {
    ctx.fillStyle = '#e5e0d5';
    ctx.fillRect(0, 0, w, h);
    ctx.font = 'bold 46px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#d97706';
    ctx.fillText('UNIVERSITY OF SCIENCE', w / 2, h * 0.45);
    ctx.font = 'bold 28px "Segoe UI", Arial, sans-serif';
    ctx.fillStyle = '#92400e';
    ctx.fillText('VNU - HCM', w / 2, h * 0.78);
  });
  subSignTex.wrapS = THREE.ClampToEdgeWrapping;
  subSignTex.wrapT = THREE.ClampToEdgeWrapping;

  // 3. Silver Horizontal Sun-Louvers Texture (Lam nhôm chắn nắng hai bên hành lang)
  const louverTex = createCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#64748b';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) {
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(0, y, w, 9);
      ctx.fillStyle = '#334155';
      ctx.fillRect(0, y + 9, w, 7);
    }
    // Vertical support mullions
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(0, 0, 8, h);
    ctx.fillRect(w / 2 - 4, 0, 8, h);
    ctx.fillRect(w - 8, 0, 8, h);
  });

  // 4. Cream Flanking Tower Wall with Horizontal Score Lines
  const creamWallTex = createCanvasTexture(256, 512, (ctx, w, h) => {
    ctx.fillStyle = '#e6dfd1';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#cfc6b4';
    ctx.lineWidth = 3;
    for (let y = 0; y < h; y += 32) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
  });
  creamWallTex.repeat.set(1, 6);

  // --- Materials ---
  const asphaltMat = new THREE.MeshStandardMaterial({ color: 0x64686e, roughness: 0.9 });
  const courtyardMat = new THREE.MeshStandardMaterial({ color: 0x9499a1, roughness: 0.85 });
  const terracottaMat = new THREE.MeshStandardMaterial({ color: 0xb65c39, roughness: 0.65 });
  const signFrontMat = new THREE.MeshStandardMaterial({ map: mainSignTex, roughness: 0.5 });
  const subSignMat = new THREE.MeshStandardMaterial({ map: subSignTex, roughness: 0.5 });
  const creamWallMat = new THREE.MeshStandardMaterial({ map: creamWallTex, roughness: 0.7 });
  const whiteConcreteMat = new THREE.MeshStandardMaterial({ color: 0xf1efe9, roughness: 0.6 });
  const peachSpandrelMat = new THREE.MeshStandardMaterial({ color: 0xd9b38c, roughness: 0.6 });
  const louverMat = new THREE.MeshStandardMaterial({ map: louverTex, roughness: 0.4, metalness: 0.45 });
  const darkIronMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.5, metalness: 0.6 });
  const stairStoneMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.8 });
  const doorWoodMat = new THREE.MeshStandardMaterial({ color: 0x5c2d16, roughness: 0.5 });
  const blueBoothMat = new THREE.MeshStandardMaterial({ color: 0x0d47a1, roughness: 0.5 });
  const foliageDark = new THREE.MeshStandardMaterial({ color: 0x1b4d20, roughness: 0.8 });
  const foliageMid = new THREE.MeshStandardMaterial({ color: 0x2e6f34, roughness: 0.75 });
  const glassWinMat = createGlowingWindowMaterial(0x93c5fd, 0xffe4a0, 0.35);

  // ==========================================================================
  // A. GROUND, STREET SIDEWALK & CAMPUS COURTYARD
  // ==========================================================================
  addMesh(group, new THREE.BoxGeometry(42, 0.5, 34), asphaltMat, 0, -0.25, 0);
  addMesh(group, new THREE.BoxGeometry(38, 0.16, 25), courtyardMat, 0, 0.08, -2.5);

  // ==========================================================================
  // B. GRAND PODIUM / PORTICO (Khối đế cam đất 4 trụ lớn & Lam bê tông hình thoi)
  // ==========================================================================
  const podiumZ = 4.5;
  const colPositionsX = [-7.8, -2.55, 2.55, 7.8];
  const colHeight = 5.2;

  // 4 Iconic Large Terracotta-Orange Pillars at the front portico
  colPositionsX.forEach((cx) => {
    // Slightly wider base plinth
    addMesh(group, new THREE.BoxGeometry(1.25, 1.1, 1.35), terracottaMat, cx, 0.65, podiumZ);
    // Main column shaft
    addMesh(group, new THREE.BoxGeometry(1.12, colHeight, 1.2), terracottaMat, cx, colHeight / 2 + 0.15, podiumZ);
  });

  // Top Terracotta Fascia Beam with "TRƯỜNG ĐẠI HỌC KHOA HỌC TỰ NHIÊN"
  const fasciaMaterials = [
    terracottaMat, // right
    terracottaMat, // left
    terracottaMat, // top
    terracottaMat, // bottom
    signFrontMat,  // front (with Gold Vietnamese Text)
    terracottaMat  // back
  ];
  const fasciaMesh = new THREE.Mesh(new THREE.BoxGeometry(17.6, 1.35, 3.6), fasciaMaterials);
  fasciaMesh.position.set(0, 5.85, podiumZ - 0.9);
  fasciaMesh.castShadow = true;
  fasciaMesh.receiveShadow = true;
  group.add(fasciaMesh);

  // White Concrete Diamond / Criss-Cross Brise-Soleil Lattice (Lam bê tông đan chéo hình thoi)
  const buildDiamondLattice = (centerX, spanW) => {
    const lg = new THREE.Group();
    lg.position.set(centerX, 4.45, podiumZ + 0.15);
    // Top, middle, and bottom horizontal white rails
    addMesh(lg, new THREE.BoxGeometry(spanW, 0.12, 0.28), whiteConcreteMat, 0, 0.58, 0);
    addMesh(lg, new THREE.BoxGeometry(spanW, 0.1, 0.26), whiteConcreteMat, 0, 0, 0);
    addMesh(lg, new THREE.BoxGeometry(spanW, 0.14, 0.3), whiteConcreteMat, 0, -0.58, 0);

    // Diagonal criss-cross bars forming 2 rows of diamonds
    const numDiamonds = 7;
    const cellW = spanW / numDiamonds;
    const barGeo = new THREE.BoxGeometry(0.1, 0.82, 0.22);
    for (let i = 0; i < numDiamonds; i++) {
      const x = -spanW / 2 + cellW * (i + 0.5);
      // Upper row X
      addMesh(lg, barGeo, whiteConcreteMat, x, 0.28, 0, 0, 0, Math.PI / 4);
      addMesh(lg, barGeo, whiteConcreteMat, x, 0.28, 0, 0, 0, -Math.PI / 4);
      // Lower row X
      addMesh(lg, barGeo, whiteConcreteMat, x, -0.28, 0, 0, 0, Math.PI / 4);
      addMesh(lg, barGeo, whiteConcreteMat, x, -0.28, 0, 0, 0, -Math.PI / 4);
    }
    group.add(lg);
  };
  // Left bay lattice (between column 1 & 2) and Right bay lattice (between column 3 & 4)
  buildDiamondLattice(-5.18, 4.15);
  buildDiamondLattice(5.18, 4.15);

  // Center Entrance Staircase (Bậc tam cấp đá xám + bồn cây chính giữa)
  const numSteps = 7;
  for (let s = 0; s < numSteps; s++) {
    const stepH = 0.16;
    const stepD = 2.4 - s * 0.28;
    addMesh(group, new THREE.BoxGeometry(4.2, stepH, stepD), stairStoneMat, 0, 0.2 + s * stepH, podiumZ + 1.0 - s * 0.14);
  }
  // Planter box in the front center of the stairs
  addMesh(group, new THREE.BoxGeometry(1.7, 0.45, 0.95), terracottaMat, 0, 0.35, podiumZ + 2.1);
  addMesh(group, new THREE.BoxGeometry(1.5, 0.35, 0.75), foliageMid, 0, 0.65, podiumZ + 2.1);

  // Mezzanine Balcony in Center Bay ("UNIVERSITY OF SCIENCE")
  const subFasciaMats = [
    whiteConcreteMat, whiteConcreteMat, whiteConcreteMat, whiteConcreteMat,
    subSignMat, whiteConcreteMat
  ];
  const subBalcony = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.62, 1.2), subFasciaMats);
  subBalcony.position.set(0, 3.05, podiumZ - 0.3);
  group.add(subBalcony);
  // Balcony metal handrail
  addMesh(group, new THREE.BoxGeometry(4.0, 0.06, 0.06), darkIronMat, 0, 3.58, podiumZ + 0.25);

  // Recessed Lobby & Podium Building Core behind the 4 columns
  addMesh(group, new THREE.BoxGeometry(16.6, 5.4, 11.5), whiteConcreteMat, 0, 2.85, -2.5).userData.isSolidCore = true;
  // Main Wooden/Glass Entrance Doors inside center bay
  addMesh(group, new THREE.BoxGeometry(3.4, 2.3, 0.25), doorWoodMat, 0, 1.9, 3.25).userData.isSolidCore = true;
  addMesh(group, new THREE.BoxGeometry(1.8, 2.0, 0.3), glassWinMat, 0, 1.85, 3.26).userData.isSolidCore = true;
  // Left & Right Podium Ground Floor Large Multi-pane Windows
  addMesh(group, new THREE.BoxGeometry(3.6, 2.2, 0.2), glassWinMat, -5.2, 2.0, 3.26).userData.isSolidCore = true;
  addMesh(group, new THREE.BoxGeometry(3.6, 2.2, 0.2), glassWinMat, 5.2, 2.0, 3.26).userData.isSolidCore = true;

  // ==========================================================================
  // C. MAIN 11-STORY TOWER (Khối tháp cao tầng với ban công cong nhẹ & lam nhôm)
  // ==========================================================================
  const towerStartY = 6.52;
  const numTowerFloors = 9; // Floor 3 up to Floor 11
  const floorH = 1.95;
  const totalTowerH = numTowerFloors * floorH;
  const towerW = 14.6;
  const towerD = 10.6;
  const towerCenterZ = -2.2;

  // Main Tower Recessed Core (Contains classroom walls & windows behind corridors)
  addMesh(group, new THREE.BoxGeometry(towerW - 0.6, totalTowerH, towerD), whiteConcreteMat, 0, towerStartY + totalTowerH / 2, towerCenterZ).userData.isUpperRoof = true;

  // Left & Right Flanking Cream Vertical Wall Shafts (Tường biên màu kem có kẻ chỉ ngang)
  const sideShaftW = 2.45;
  const sideShaftD = 10.9;
  addMesh(group, new THREE.BoxGeometry(sideShaftW, totalTowerH + 0.6, sideShaftD), creamWallMat, -towerW / 2 + sideShaftW / 2, towerStartY + totalTowerH / 2, towerCenterZ + 0.15).userData.isUpperRoof = true;
  addMesh(group, new THREE.BoxGeometry(sideShaftW, totalTowerH + 0.6, sideShaftD), creamWallMat, towerW / 2 - sideShaftW / 2, towerStartY + totalTowerH / 2, towerCenterZ + 0.15).userData.isUpperRoof = true;

  // Transitional Floor right above Podium Fascia (4 windows visible right above the sign)
  const transY = towerStartY + 0.55;
  [-3.4, -1.15, 1.15, 3.4].forEach((wx) => {
    addMesh(group, new THREE.BoxGeometry(1.45, 0.9, 0.2), glassWinMat, wx, transY, 3.15).userData.isUpperRoof = true;
  });

  // 8 Stacked Curved/Projecting Peach-Tan Balcony Tiers + Silver Louver Panels
  const centralSpanW = towerW - sideShaftW * 2 + 0.1; // ~9.8 units wide
  const frontFaceZ = 3.25;

  for (let f = 1; f < numTowerFloors; f++) {
    const fy = towerStartY + f * floorH;

    // Floor slab ceiling/walkway
    addMesh(group, new THREE.BoxGeometry(centralSpanW, 0.2, 1.8), whiteConcreteMat, 0, fy, frontFaceZ - 0.3).userData.isUpperRoof = true;

    // Slightly bowed/curved Peach-Tan Parapet Band (3 faceted segments to create gentle outward curve)
    const parapetH = 0.82;
    const parapetY = fy + parapetH / 2 + 0.05;
    // Left segment (under left louver)
    addMesh(group, new THREE.BoxGeometry(2.45, parapetH, 0.35), peachSpandrelMat, -3.65, parapetY, frontFaceZ + 0.15, 0, 0.04, 0).userData.isUpperRoof = true;
    // Center projecting bowed segment
    addMesh(group, new THREE.BoxGeometry(5.0, parapetH, 0.42), peachSpandrelMat, 0, parapetY, frontFaceZ + 0.26).userData.isUpperRoof = true;
    // Right segment (under right louver)
    addMesh(group, new THREE.BoxGeometry(2.45, parapetH, 0.35), peachSpandrelMat, 3.65, parapetY, frontFaceZ + 0.15, 0, -0.04, 0).userData.isUpperRoof = true;

    // Thin top & bottom white trim lines on the peach parapet
    addMesh(group, new THREE.BoxGeometry(centralSpanW, 0.07, 0.46), whiteConcreteMat, 0, fy + 0.06, frontFaceZ + 0.24).userData.isUpperRoof = true;
    addMesh(group, new THREE.BoxGeometry(5.0, 0.06, 0.46), darkIronMat, 0, fy + parapetH + 0.1, frontFaceZ + 0.26).userData.isUpperRoof = true;

    // Left & Right Silver Horizontal Sun-Louver Panels (Lam nhôm chắn nắng hai bên)
    const louverH = floorH - parapetH - 0.12;
    const louverY = fy + parapetH + louverH / 2 + 0.06;
    addMesh(group, new THREE.BoxGeometry(2.38, louverH, 0.18), louverMat, -3.65, louverY, frontFaceZ + 0.16, 0, 0.04, 0).userData.isUpperRoof = true;
    addMesh(group, new THREE.BoxGeometry(2.38, louverH, 0.18), louverMat, 3.65, louverY, frontFaceZ + 0.16, 0, -0.04, 0).userData.isUpperRoof = true;

    // Recessed corridor columns & inner classroom windows on Front & Back
    [-2.45, -0.82, 0.82, 2.45].forEach((colX) => {
      addMesh(group, new THREE.BoxGeometry(0.28, floorH, 0.35), whiteConcreteMat, colX, fy + floorH / 2, frontFaceZ - 0.05).userData.isUpperRoof = true;
    });
    [-1.65, 0, 1.65].forEach((winX) => {
      addMesh(group, new THREE.BoxGeometry(1.25, 1.1, 0.15), glassWinMat, winX, fy + 1.05, frontFaceZ - 0.85).userData.isUpperRoof = true;
      // Back facade windows
      addMesh(group, new THREE.BoxGeometry(1.8, 1.1, 0.15), glassWinMat, winX * 1.8, fy + 1.05, towerCenterZ - towerD / 2 - 0.05).userData.isUpperRoof = true;
    });
  }

  // Top Crown Floor & Overhanging Roof Slab
  const topRoofY = towerStartY + totalTowerH;
  addMesh(group, new THREE.BoxGeometry(towerW + 0.6, 0.45, towerD + 1.2), whiteConcreteMat, 0, topRoofY + 0.22, towerCenterZ + 0.2).userData.isUpperRoof = true;
  addMesh(group, new THREE.BoxGeometry(centralSpanW, 0.55, 0.45), peachSpandrelMat, 0, topRoofY - 0.1, frontFaceZ + 0.22).userData.isUpperRoof = true;

  // ==========================================================================
  // D. ICONIC PERIMETER FENCE (Trụ trắng đèn cầu, tường lửng cam uốn cong, song sắt)
  // ==========================================================================
  const fenceZ = 10.6;
  const globeMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfff3c4,
    emissiveIntensity: 0.7,
    roughness: 0.2
  });
  DynamicLightingRegistry.windowMaterials.push(globeMat);

  const numBays = 10;
  const bayWidth = 3.2;
  const startFenceX = -(numBays * bayWidth) / 2;

  for (let i = 0; i <= numBays; i++) {
    const px = startFenceX + i * bayWidth;

    // Cream-white fence pillar with vertical recessed groove
    addMesh(group, new THREE.BoxGeometry(0.46, 2.15, 0.46), whiteConcreteMat, px, 1.08, fenceZ);
    addMesh(group, new THREE.BoxGeometry(0.54, 0.14, 0.54), whiteConcreteMat, px, 2.18, fenceZ);
    // Spherical lamp on top of every pillar
    addMesh(group, new THREE.SphereGeometry(0.18, 12, 12), globeMat, px, 2.4, fenceZ);

    if (i < numBays) {
      const midX = px + bayWidth / 2;
      // Swooping / Curved Terracotta-Orange Low Base Wall (5 stepped segments forming a curve)
      for (let s = -2; s <= 2; s++) {
        const segW = (bayWidth - 0.44) / 5;
        const segH = 0.34 + Math.abs(s) * 0.09; // Higher near pillars, dips in center
        addMesh(group, new THREE.BoxGeometry(segW + 0.02, segH, 0.24), terracottaMat, midX + s * segW, segH / 2, fenceZ);
      }

      // Top & bottom horizontal iron fence rails
      addMesh(group, new THREE.BoxGeometry(bayWidth - 0.44, 0.05, 0.05), darkIronMat, midX, 1.92, fenceZ);
      addMesh(group, new THREE.BoxGeometry(bayWidth - 0.44, 0.05, 0.05), darkIronMat, midX, 0.62, fenceZ);

      // Vertical dark iron bars
      for (let bx = -1.2; bx <= 1.2; bx += 0.3) {
        addMesh(group, new THREE.CylinderGeometry(0.02, 0.02, 1.45, 6), darkIronMat, midX + bx, 1.25, fenceZ);
      }
    }
  }

  // ==========================================================================
  // E. LEFT ADJACENT CAMPUS BUILDING, BLUE GUARD BOOTH & LARGE TREES
  // ==========================================================================
  // Small Blue Utility / Guard Booth on Front Left (as seen in left corner of photo)
  addMesh(group, new THREE.BoxGeometry(3.8, 2.8, 3.4), blueBoothMat, -14.2, 1.4, 8.2);
  addMesh(group, new THREE.BoxGeometry(4.1, 0.18, 3.7), darkIronMat, -14.2, 2.85, 8.2);

  // Left 2-Story Cream Campus Annex Building
  addMesh(group, new THREE.BoxGeometry(8.5, 6.2, 11.0), whiteConcreteMat, -13.5, 3.1, 0.5);
  addMesh(group, new THREE.BoxGeometry(1.6, 1.2, 0.2), glassWinMat, -12.2, 4.5, 6.02);
  addMesh(group, new THREE.BoxGeometry(1.6, 1.2, 0.2), glassWinMat, -15.0, 4.5, 6.02);

  // Cycad / Sago Palm Bushes behind the front fence
  [-6.5, -3.5, 3.5, 6.5, 9.5].forEach((cx) => {
    addMesh(group, new THREE.DodecahedronGeometry(0.65, 1), foliageDark, cx, 0.6, fenceZ - 1.1);
  });

  // Large Spreading Campus Trees on Left & Right Foreground (framing the view like the photo)
  const createSpreadingCampusTree = (x, z, heightScale = 1) => {
    const tg = new THREE.Group();
    tg.position.set(x, 0, z);
    tg.scale.setScalar(heightScale);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x3e2c23, roughness: 0.9 });

    // Main trunk & angled branches
    addMesh(tg, new THREE.CylinderGeometry(0.32, 0.5, 4.2, 8), trunkMat, 0, 2.1, 0, 0, 0, -0.08);
    addMesh(tg, new THREE.CylinderGeometry(0.18, 0.28, 3.6, 8), trunkMat, 1.1, 4.8, 0.4, 0.2, 0, -0.45);
    addMesh(tg, new THREE.CylinderGeometry(0.16, 0.25, 3.2, 8), trunkMat, -1.0, 4.6, -0.3, -0.15, 0, 0.4);

    // Wide layered green canopy clusters
    const clusters = [
      [0, 6.8, 0, 2.4],
      [2.1, 6.4, 0.8, 2.0],
      [-1.8, 6.2, -0.5, 1.9],
      [0.8, 7.6, -1.0, 1.8],
      [2.8, 5.6, 1.4, 1.5]
    ];
    clusters.forEach(([cx, cy, cz, r], idx) => {
      const m = idx % 2 === 0 ? foliageMid : foliageDark;
      const mesh = addMesh(tg, new THREE.DodecahedronGeometry(r, 1), m, cx, cy, cz);
      mesh.scale.set(1.25, 0.72, 1.15);
    });
    group.add(tg);
  };

  createSpreadingCampusTree(-11.2, 8.2, 1.25);
  createSpreadingCampusTree(-8.8, 4.2, 0.95);
  createSpreadingCampusTree(12.2, 7.5, 1.3);
  createSpreadingCampusTree(11.5, 1.5, 1.05);

  // Night architectural lighting for HCMUS
  addWarmLight(group, 0, 5.2, 6.2, 0xffb347, 2.4, 22);
  addWarmLight(group, -5.2, 4.2, 5.5, 0xffd27d, 1.6, 16);
  addWarmLight(group, 5.2, 4.2, 5.5, 0xffd27d, 1.6, 16);
  addWarmLight(group, 0, 15.0, 6.0, 0xffe4a0, 1.8, 24);

  return group;
}

// ============================================================================
// 6. NỘI THẤT 3D BÊN TRONG CÁC CĂN NHÀ (Furnished 3D Interiors)
// ============================================================================
function buildInteriorForHouse(type) {
  const interior = new THREE.Group();
  interior.name = 'InteriorGroup';

  const wallMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.55, map: ProceduralTextures.woodPlanks });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x3e2723, roughness: 0.6 });
  const sofaBlueMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.7 });
  const sofaCreamMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.65 });
  const rugMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.9 });
  const tvMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x1e40af, emissiveIntensity: 0.45, roughness: 0.15 });
  const marbleTileMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.35, metalness: 0.1 });
  const boardGreenMat = new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.65 });

  // Helper to build a 3-sided hollow room (Back, Left, Right walls + Interior Floor)
  const buildHollowRoomShell = (cx, yFloor, cz, w, h, d, floorMaterial) => {
    // Interior Floor
    addMesh(interior, new THREE.BoxGeometry(w - 0.2, 0.1, d - 0.2), floorMaterial, cx, yFloor + 0.05, cz);
    // Back wall
    addMesh(interior, new THREE.BoxGeometry(w, h, 0.22), wallMat, cx, yFloor + h / 2, cz - d / 2);
    // Left wall
    addMesh(interior, new THREE.BoxGeometry(0.22, h, d), wallMat, cx - w / 2, yFloor + h / 2, cz);
    // Right wall
    addMesh(interior, new THREE.BoxGeometry(0.22, h, d), wallMat, cx + w / 2, yFloor + h / 2, cz);
  };

  if (type === 'dh-khtn') {
    // Sảnh Chính & Giảng Đường Tòa Nhà I - ĐH Khoa học Tự nhiên TPHCM
    const yF = 1.15;
    buildHollowRoomShell(0, yF, -2.5, 16.4, 4.2, 11.4, marbleTileMat);

    // Giảng đường Bục giảng & Bảng phấn xanh phía sau
    addMesh(interior, new THREE.BoxGeometry(9.5, 0.3, 2.2), woodMat, 0, yF + 0.2, -6.8);
    addMesh(interior, new THREE.BoxGeometry(7.2, 2.1, 0.12), boardGreenMat, 0, yF + 2.2, -7.95);
    // Bục phát biểu của Giảng viên
    addMesh(interior, new THREE.BoxGeometry(1.1, 1.15, 0.7), darkWoodMat, -3.2, yF + 0.85, -6.2);

    // 2 Dãy bàn ghế giảng đường sinh viên (chừa lối đi chính giữa cho nhân vật đi bộ)
    [-3.6, 3.6].forEach((colX) => {
      [-1.0, -2.8, -4.6].forEach((rowZ) => {
        // Bàn dài sinh viên
        addMesh(interior, new THREE.BoxGeometry(3.8, 0.75, 0.65), woodMat, colX, yF + 0.42, rowZ);
        // Ghế băng dài
        addMesh(interior, new THREE.BoxGeometry(3.8, 0.45, 0.45), darkWoodMat, colX, yF + 0.27, rowZ + 0.65);
      });
    });

    // Quầy lễ tân / trực sảnh bên phải cửa ra vào
    addMesh(interior, new THREE.BoxGeometry(2.8, 1.0, 0.9), darkWoodMat, 5.4, yF + 0.55, 1.5);
    addWarmLight(interior, 0, yF + 3.6, -2.5, 0xfffbeb, 1.8, 18);

  } else if (type === 'nha-1-tang') {
    // Nội thất Nhà 1 tầng: Phòng khách + Bàn ăn + Phòng ngủ
    const yF = 0.52;
    buildHollowRoomShell(-1.5, yF, -1.5, 12.4, 3.2, 9.4, woodMat);

    // Vách ngăn phòng ngủ bên trái
    addMesh(interior, new THREE.BoxGeometry(0.18, 2.8, 6.2), wallMat, -3.2, yF + 1.4, -3.0);

    // Phòng khách (Sofa chữ L, bàn trà, thảm, Tivi)
    addMesh(interior, new THREE.BoxGeometry(4.2, 0.04, 3.2), rugMat, 1.5, yF + 0.11, -1.2);
    addMesh(interior, new THREE.BoxGeometry(2.8, 0.65, 0.9), sofaBlueMat, 1.5, yF + 0.42, -2.6);
    addMesh(interior, new THREE.BoxGeometry(0.9, 0.65, 2.0), sofaBlueMat, 0.4, yF + 0.42, -1.6);
    addMesh(interior, new THREE.BoxGeometry(1.4, 0.42, 0.8), darkWoodMat, 1.7, yF + 0.3, -1.2);
    // Kệ TV & Màn hình TV sát tường phải
    addMesh(interior, new THREE.BoxGeometry(0.5, 0.55, 2.6), darkWoodMat, 4.2, yF + 0.35, -1.2);
    addMesh(interior, new THREE.BoxGeometry(0.12, 1.2, 2.1), tvMat, 4.45, yF + 1.5, -1.2);

    // Giường ngủ đôi bên phòng trái
    addMesh(interior, new THREE.BoxGeometry(2.4, 0.45, 2.8), sofaCreamMat, -5.6, yF + 0.32, -3.8);
    addMesh(interior, new THREE.BoxGeometry(2.4, 1.1, 0.25), darkWoodMat, -5.6, yF + 0.65, -5.1);
    addMesh(interior, new THREE.BoxGeometry(2.3, 0.48, 1.6), sofaBlueMat, -5.6, yF + 0.35, -3.2);
    addWarmLight(interior, 0, yF + 2.9, -1.5, 0xffd27d, 1.6, 15);

  } else if (type === 'nha-2-tang') {
    // Nội thất Biệt thự 2 tầng: Phòng khách sang trọng, đảo bếp & cầu thang lên tầng 2
    const yF = 0.42;
    buildHollowRoomShell(-2.0, yF, -2.2, 11.3, 3.3, 8.3, marbleTileMat);

    // Sofa da kem & bàn trà
    addMesh(interior, new THREE.BoxGeometry(4.5, 0.04, 3.4), rugMat, -3.5, yF + 0.11, -1.8);
    addMesh(interior, new THREE.BoxGeometry(3.2, 0.7, 1.0), sofaCreamMat, -3.5, yF + 0.45, -3.4);
    addMesh(interior, new THREE.BoxGeometry(1.6, 0.42, 0.95), darkWoodMat, -3.5, yF + 0.3, -1.8);
    addMesh(interior, new THREE.BoxGeometry(0.12, 1.4, 2.5), tvMat, -7.4, yF + 1.7, -1.8);

    // Đảo bếp & Quầy Bar bên phải
    addMesh(interior, new THREE.BoxGeometry(2.8, 0.95, 1.1), darkWoodMat, 1.4, yF + 0.55, -3.2);
    addMesh(interior, new THREE.BoxGeometry(2.9, 0.08, 1.2), marbleTileMat, 1.4, yF + 1.05, -3.2);

    // Cầu thang gỗ dẫn lên tầng 2 ở góc sau
    for (let s = 0; s < 10; s++) {
      addMesh(interior, new THREE.BoxGeometry(1.3, 0.15, 0.35), woodMat, -0.5, yF + 0.3 + s * 0.32, -5.8 + s * 0.32);
    }
    addWarmLight(interior, -2.0, yF + 3.1, -2.0, 0xffe099, 1.8, 16);

  } else if (type === 'nha-kieu-nhat') {
    // Nội thất Nhà kiểu Nhật: Chiếu Tatami, Bàn trà thấp Chabudai & Đèn lồng Andon
    const yF = 0.84;
    const tatamiMat = new THREE.MeshStandardMaterial({ color: 0x849b62, roughness: 0.85 });
    buildHollowRoomShell(-0.5, yF, -2.5, 13.0, 3.1, 9.0, tatamiMat);

    // Bàn trà gỗ thấp Chabudai ở trung tâm + 4 đệm ngồi Zabuton
    addMesh(interior, new THREE.BoxGeometry(2.2, 0.35, 1.6), darkWoodMat, -0.5, yF + 0.25, -2.5);
    const cushionMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.75 });
    [[-2.0, -2.5], [1.0, -2.5], [-0.5, -1.2], [-0.5, -3.8]].forEach(([zx, zz]) => {
      addMesh(interior, new THREE.BoxGeometry(0.75, 0.1, 0.75), cushionMat, zx, yF + 0.14, zz);
    });

    // Vách bình phong Shoji bên trong & Đèn lồng giấy đặt sàn
    addMesh(interior, new THREE.BoxGeometry(0.45, 1.1, 0.45), sofaCreamMat, -5.2, yF + 0.6, -5.5);
    addMesh(interior, new THREE.BoxGeometry(0.45, 1.1, 0.45), sofaCreamMat, 4.2, yF + 0.6, -5.5);
    addWarmLight(interior, -0.5, yF + 2.6, -2.5, 0xffb74d, 1.8, 16);

  } else if (type === 'nha-chung-cu') {
    // Nội thất Sảnh Tòa Chung Cư Cao Cấp: Quầy Lễ Tân, Sofa Chờ & Thang Máy
    const yF = 0.3;
    buildHollowRoomShell(0, yF, -1.0, 17.2, 3.9, 13.2, marbleTileMat);

    // Quầy lễ tân trung tâm
    addMesh(interior, new THREE.BoxGeometry(4.2, 1.05, 1.1), darkWoodMat, 0, yF + 0.58, -2.5);
    addMesh(interior, new THREE.BoxGeometry(4.4, 0.1, 1.25), marbleTileMat, 0, yF + 1.12, -2.5);

    // 3 Cửa Thang Máy ở tường hậu
    const elevMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.25, metalness: 0.8 });
    [-3.2, 0, 3.2].forEach((ex) => {
      addMesh(interior, new THREE.BoxGeometry(1.6, 2.4, 0.18), elevMat, ex, yF + 1.25, -7.45);
    });

    // Khu vực Sofa Lounge hai bên sảnh
    addMesh(interior, new THREE.BoxGeometry(3.2, 0.65, 1.0), sofaBlueMat, -5.2, yF + 0.4, 1.2);
    addMesh(interior, new THREE.BoxGeometry(3.2, 0.65, 1.0), sofaBlueMat, 5.2, yF + 0.4, 1.2);
    addWarmLight(interior, 0, yF + 3.4, 0, 0xffe4a0, 2.0, 18);
  }

  return interior;
}

// Check if (x, z) is inside the building's main ground-floor footprint (triggers interior cutaway view)
function isPositionInsideBuilding(x, z, type) {
  switch (type) {
    case 'dh-khtn':
      return x >= -8.3 && x <= 8.3 && z >= -8.3 && z <= 3.6;
    case 'nha-1-tang':
      return (x >= -7.9 && x <= 4.9 && z >= -6.4 && z <= 3.5) ||
             (x >= -7.9 && x <= -2.5 && z >= 3.0 && z <= 5.9);
    case 'nha-2-tang':
      return x >= -7.9 && x <= 3.9 && z >= -6.5 && z <= 2.3;
    case 'nha-kieu-nhat':
      return x >= -7.3 && x <= 6.3 && z >= -7.3 && z <= 2.4;
    case 'nha-chung-cu':
      return x >= -8.8 && x <= 8.8 && z >= -7.8 && z <= 5.9;
    default:
      return false;
  }
}

// Compute the walkable floor/step elevation Y at (x, z) for the character
function getBuildingFloorElevation(x, z, type) {
  switch (type) {
    case 'dh-khtn':
      // Inside main hall
      if (x >= -8.3 && x <= 8.3 && z >= -8.3 && z <= 3.5) return 1.25;
      // Climbing front grand staircase (z from 6.6 down to 3.5)
      if (x >= -2.5 && x <= 2.5 && z > 3.5 && z <= 6.7) {
        const t = 1 - (z - 3.5) / (6.7 - 3.5);
        return 0.16 + t * 1.09;
      }
      return 0.16;

    case 'nha-1-tang':
      if (isPositionInsideBuilding(x, z, type)) return 0.62;
      // Front porch
      if (x >= -4.8 && x <= 1.8 && z > 3.4 && z <= 6.2) return 0.48;
      // Porch steps
      if (x >= -2.8 && x <= -0.2 && z > 6.2 && z <= 7.3) return 0.25;
      return 0.12;

    case 'nha-2-tang':
      if (isPositionInsideBuilding(x, z, type)) return 0.52;
      if (x >= -9.0 && x <= 9.0 && z >= -8.5 && z <= 6.5) return 0.4;
      return 0.12;

    case 'nha-kieu-nhat':
      if (isPositionInsideBuilding(x, z, type)) return 0.94;
      // Wooden Engawa veranda
      if (x >= -8.7 && x <= 7.7 && z >= -8.7 && z <= 3.7) return 0.84;
      // Entrance steps
      if (x >= -2.0 && x <= 1.0 && z > 3.7 && z <= 5.3) return 0.45;
      return 0.12;

    case 'nha-chung-cu':
      if (isPositionInsideBuilding(x, z, type)) return 0.4;
      if (x >= -14 && x <= 14 && z >= -12 && z <= 12) return 0.2;
      return 0.05;

    default:
      return 0.15;
  }
}

// Dispatcher
function createHouseByType(type) {
  DynamicLightingRegistry.clear();
  let houseGroup;
  switch (type) {
    case 'nha-1-tang':
      houseGroup = buildSingleStoryHouse();
      break;
    case 'nha-2-tang':
      houseGroup = buildTwoStoryHouse();
      break;
    case 'nha-kieu-nhat':
      houseGroup = buildJapaneseHouse();
      break;
    case 'nha-chung-cu':
      houseGroup = buildApartmentBuilding();
      break;
    case 'dh-khtn':
    default:
      houseGroup = buildHCMUSBuilding();
      break;
  }
  // Attach furnished 3D interior room
  houseGroup.add(buildInteriorForHouse(type));
  return houseGroup;
}
