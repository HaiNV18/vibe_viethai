(async () => {
const THREE = await import('three');
const { OrbitControls } = await import('three/addons/controls/OrbitControls.js');

// ============================================================
// 1. DỮ LIỆU KIẾN TRÚC 5 MẪU CÔNG TRÌNH (BAO GỒM TRƯỜNG HOGWARTS)
// ============================================================
const HOUSE_DATA = {
  hogwarts: {
    title: 'Trường Hogwarts — Lâu Đài Phép Thuật',
    style: 'Kiến trúc Gothic Scotland Cổ điển',
    desc: 'Quần thể lâu đài Trường Phù thủy và Pháp sư Hogwarts tọa lạc trên vách núi đá dựng đứng bên bờ Hồ Đen (Black Lake), gồm Đại Sảnh Đường, Tháp Đại Cầu Thang, Cầu đá Viaduct, Tháp Thiên Văn và Tháp Đôi Chuông.',
    area: '12.000 m² (Toàn quần thể)',
    floors: 'Nhiều tầng tháp • Đỉnh cao 32m',
    rooms: 'Đại Sảnh Đường • 4 Nhà • Tháp Thiên Văn',
    size: '42m × 36m (Khuôn viên núi & hồ)',
    features: [
      'Đại Sảnh Đường (Great Hall) với nến bay lơ lửng & Tháp Đại Cầu Thang chóp nhọn',
      'Cầu cạn nhiều nhịp (Viaduct Bridge) bắc qua hẻm núi đá & Hồ Đen phản chiếu',
      'Tháp Thiên Văn cao nhất, Tháp Đôi Chuông, Nhà kính Thảo dược & Cổng tượng cánh chim'
    ],
    defaultCam: { pos: [3, 15, 34], target: [1, 8.5, 0] },
    gokuSpawnOutside: { pos: [-1.8, 6.35, 3.5], rotY: 0 },
    gokuSpawnInside: { pos: [-9.8, 6.4, 0.8], rotY: Math.PI / 2 },
    interiorBox: { minX: -13.2, maxX: -6.2, minZ: -1.6, maxZ: 3.2, floorY: 6.4 },
    hotspots: [
      { label: 'Đại Sảnh Đường (Great Hall)', pos: [-9.8, 12.2, 0.8], camPos: [-16, 15, 16] },
      { label: 'Tháp Đại Cầu Thang (Grand Tower)', pos: [-5.2, 18.5, -1.2], camPos: [-9, 19, 17] },
      { label: 'Cầu đá Viaduct & Vách núi', pos: [-2.0, 5.5, 3.6], camPos: [-3, 9, 18] },
      { label: 'Tháp Thiên Văn (Astronomy Tower)', pos: [3.2, 20.5, -2.0], camPos: [4, 21, 18] },
      { label: 'Tháp Đôi Chuông & Nhà kính', pos: [11.5, 15.0, 0.2], camPos: [18, 16, 20] },
      { label: 'Hồ Đen (Black Lake) & Rừng Thông', pos: [-6.0, 1.0, 10.5], camPos: [-10, 8, 25] }
    ]
  },
  house1: {
    title: 'Nhà 1 tầng — Garden Bungalow',
    style: 'Hiện đại nhiệt đới',
    desc: 'Thiết kế không gian mở kết nối trực tiếp với sân vườn và hồ bơi, tối ưu ánh sáng tự nhiên với hệ cửa kính lớn, mái dốc hiện đại và hiên gỗ thư giãn.',
    area: '140 m²',
    floors: '1 tầng + Mái thái hiện đại',
    rooms: '3 PN • 2 WC • Hồ bơi',
    size: '15m × 13m',
    features: [
      'Hồ bơi tràn viền kèm sàn gỗ & ghế tắm nắng',
      'Hiên gỗ ngoài trời kết nối phòng khách mở',
      'Gara ô tô có mái che & lối đi đá tự nhiên'
    ],
    defaultCam: { pos: [19, 13, 21], target: [0, 2, 0] },
    gokuSpawnOutside: { pos: [-0.6, 0.15, 8.2], rotY: Math.PI },
    gokuSpawnInside: { pos: [-0.8, 0.65, 1.2], rotY: 0 },
    interiorBox: { minX: -6.2, maxX: 4.2, minZ: -4.2, maxZ: 3.5, floorY: 0.65 },
    hotspots: [
      { label: 'Hồ bơi sân vườn', pos: [5.5, 0.8, 5.8], camPos: [12, 7, 14] },
      { label: 'Hiên gỗ & Phòng khách kính', pos: [-0.8, 2.2, 4.2], camPos: [0, 5, 13] },
      { label: 'Mái dốc Kép hiện đại', pos: [-1.0, 5.6, 0.0], camPos: [-12, 11, 12] },
      { label: 'Gara ô tô gia đình', pos: [-6.8, 1.8, 2.2], camPos: [-15, 6, 10] }
    ]
  },
  house2: {
    title: 'Nhà 2 tầng — Luxury L-Villa',
    style: 'Biệt thự đương đại',
    desc: 'Biệt thự 2 tầng bố cục chữ L sang trọng với ban công kính chạy dài ở tầng 2, lam gỗ chắn nắng mặt tiền, nội thất thông tầng và sân vườn tiểu cảnh.',
    area: '260 m²',
    floors: '2 tầng + Sân thượng',
    rooms: '4 PN • 4 WC • Gara đôi',
    size: '16m × 15m',
    features: [
      'Ban công kính cường lực chữ L tại tầng 2',
      'Hệ lam gỗ trang trí chống bức xạ nhiệt hướng Tây',
      'Phòng ngủ Master view toàn cảnh sân vườn & hồ nước'
    ],
    defaultCam: { pos: [21, 15, 22], target: [0, 3.2, 0] },
    gokuSpawnOutside: { pos: [0.5, 0.15, 8.0], rotY: Math.PI },
    gokuSpawnInside: { pos: [-1.5, 0.62, 0.8], rotY: 0 },
    interiorBox: { minX: -6.0, maxX: 6.0, minZ: -5.3, maxZ: 3.5, floorY: 0.62 },
    hotspots: [
      { label: 'Ban công kính tầng 2', pos: [2.5, 5.2, 3.5], camPos: [10, 9, 14] },
      { label: 'Hệ lam gỗ & Cửa kính lớn', pos: [-2.8, 6.2, 3.8], camPos: [-8, 8, 14] },
      { label: 'Tiểu cảnh hồ nước & Sân vườn', pos: [4.8, 0.9, 5.2], camPos: [14, 7, 13] },
      { label: 'Gara khép kín tích hợp', pos: [5.2, 2.2, -1.2], camPos: [16, 6, 4] }
    ]
  },
  japanese: {
    title: 'Nhà kiểu Nhật — Kominka Zen Villa',
    style: 'Kiến trúc Nhật Bản (Minka)',
    desc: 'Sự giao thoa tinh tế giữa kiến trúc truyền thống Nhật Bản với mái ngói Kawara cong nhẹ, hành lang gỗ Engawa, cửa trượt Shoji, hồ cá Koi, cầu gỗ đỏ và hoa Anh Đào.',
    area: '185 m²',
    floors: '1 tầng + Gác mái Irimoya',
    rooms: 'Phòng trà • 3 Phòng Tatami',
    size: '16m × 16m',
    features: [
      'Hành lang gỗ Engawa bao quanh & cửa giấy Shoji phát sáng',
      'Hồ cá Koi với cầu gỗ sơn đỏ, đèn đá Tōrō & cây Anh Đào',
      'Cổng gỗ Kabukimon & vườn khô Karesansui thanh tịnh'
    ],
    defaultCam: { pos: [20, 13, 21], target: [0, 2.5, 0] },
    gokuSpawnOutside: { pos: [-1.5, 0.15, 7.2], rotY: Math.PI },
    gokuSpawnInside: { pos: [-1.5, 0.9, -0.5], rotY: 0 },
    interiorBox: { minX: -7.5, maxX: 4.5, minZ: -6.2, maxZ: 3.9, floorY: 0.9 },
    hotspots: [
      { label: 'Mái ngói Kawara truyền thống', pos: [-1.5, 6.2, -1.0], camPos: [-10, 10, 12] },
      { label: 'Hiên gỗ Engawa & Cửa Shoji', pos: [-1.5, 2.1, 3.2], camPos: [-2, 4.5, 11] },
      { label: 'Hồ cá Koi & Cầu gỗ đỏ', pos: [5.2, 1.2, 4.2], camPos: [13, 6, 12] },
      { label: 'Cây hoa Anh Đào (Sakura)', pos: [-6.8, 4.8, 5.2], camPos: [-14, 8, 13] },
      { label: 'Cổng gỗ & Đèn đá Tōrō', pos: [0.5, 2.5, 8.8], camPos: [4, 5, 17] }
    ]
  },
  apartment: {
    title: 'Nhà chung cư — SkyLine Tower',
    style: 'Tổ hợp căn hộ cao cấp',
    desc: 'Tòa tháp căn hộ hiện đại 8 tầng kèm tầng Penthouse và vườn thượng uyển trên mái. Tích hợp sảnh đón Lobby kính cao tầng, hệ thống ban công từng căn hộ và khu đỗ xe.',
    area: '1.850 m² (Tổng sàn)',
    floors: '8 tầng + Penthouse + Mái',
    rooms: '28 Căn hộ • Shophouse • Sky Garden',
    size: '22m × 20m × Cao 24m',
    features: [
      'Tầng trệt Shophouse & Sảnh Lobby kính thông tầng',
      'Hệ thống ban công kính riêng biệt cho từng căn hộ',
      'Tầng thượng Penthouse kèm Sky Garden & Bể bơi vô cực'
    ],
    defaultCam: { pos: [28, 22, 30], target: [0, 9.5, 0] },
    gokuSpawnOutside: { pos: [-2.5, 0.25, 8.2], rotY: Math.PI },
    gokuSpawnInside: { pos: [-2.5, 19.35, -0.8], rotY: 0 },
    interiorBox: { minX: -9.2, maxX: 4.2, minZ: -6.5, maxZ: 3.8, floorY: 0.3 },
    hotspots: [
      { label: 'Vườn thượng uyển & Penthouse', pos: [0, 20.5, 0], camPos: [14, 25, 16] },
      { label: 'Khối ban công căn hộ điển hình', pos: [0, 12.0, 5.2], camPos: [12, 14, 18] },
      { label: 'Sảnh đón Lobby thông tầng', pos: [0, 2.2, 6.5], camPos: [0, 5, 17] },
      { label: 'Bãi đỗ xe & Công viên nội khu', pos: [8.5, 1.0, 4.5], camPos: [19, 8, 14] }
    ]
  }
};

// ============================================================
// 2. KHỞI TẠO THREE.JS SCENE, CAMERA, RENDERER, CONTROLS
// ============================================================
const canvas = document.getElementById('three-canvas');
const labelsContainer = document.getElementById('labels-container');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xdbeafe);
scene.fog = new THREE.FogExp2(0xdbeafe, 0.0075);

const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 300);
camera.position.set(3, 15, 34);

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance'
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.maxPolarAngle = Math.PI / 2 - 0.015;
controls.minDistance = 3;
controls.maxDistance = 90;
controls.target.set(1, 8.5, 0);

// ============================================================
// 3. HỆ THỐNG ÁNH SÁNG & MÔI TRƯỜNG
// ============================================================
const ambientLight = new THREE.AmbientLight(0xffffff, 0.65);
scene.add(ambientLight);

const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x3f6212, 0.55);
hemiLight.position.set(0, 50, 0);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfffbeb, 1.75);
sunLight.position.set(30, 42, 28);
sunLight.castShadow = true;
sunLight.shadow.mapSize.width = 2048;
sunLight.shadow.mapSize.height = 2048;
sunLight.shadow.camera.near = 1;
sunLight.shadow.camera.far = 140;
const d = 32;
sunLight.shadow.camera.left = -d;
sunLight.shadow.camera.right = d;
sunLight.shadow.camera.top = d;
sunLight.shadow.camera.bottom = -d;
sunLight.shadow.bias = -0.0005;
scene.add(sunLight);

const nightPointLights = [];

function createNightLight(x, y, z, color = 0xffb74d, intensity = 1.8, distance = 14) {
  const light = new THREE.PointLight(color, 0, distance);
  light.position.set(x, y, z);
  nightPointLights.push({ light, maxIntensity: intensity });
  return light;
}

// ============================================================
// 4. VẬT LIỆU DÙNG CHUNG & TEXTURE THỦ TỤC (PROCEDURAL)
// ============================================================
function createGridTexture(bgHex, lineHex, repeatX = 8, repeatY = 8) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = lineHex;
  ctx.lineWidth = 4;
  ctx.strokeRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

function createCastleStoneTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#d6cab8';
  ctx.fillRect(0, 0, 256, 256);

  const colors = ['#cfc2ae', '#dfd3c3', '#c4b59f', '#b8a68e', '#e5dacb'];
  const rows = 8;
  const rowH = 256 / rows;
  for (let r = 0; r < rows; r++) {
    const cols = 4;
    const colW = 256 / cols;
    const offset = (r % 2) * (colW / 2);
    for (let col = -1; col <= cols; col++) {
      ctx.fillStyle = colors[(r * 3 + col + 10) % colors.length];
      ctx.fillRect(col * colW + offset + 2, r * rowH + 2, colW - 4, rowH - 4);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

function createShojiTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 10;
  ctx.strokeRect(0, 0, 256, 256);
  ctx.lineWidth = 6;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo((256 / 4) * i, 0);
    ctx.lineTo((256 / 4) * i, 256);
    ctx.stroke();
  }
  for (let j = 1; j < 6; j++) {
    ctx.beginPath();
    ctx.moveTo(0, (256 / 6) * j);
    ctx.lineTo(256, (256 / 6) * j);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createKameEmblemTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(64, 64, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#111827';
  ctx.stroke();
  ctx.fillStyle = '#111827';
  ctx.font = 'bold 72px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('亀', 64, 68);
  return new THREE.CanvasTexture(c);
}

const MATERIALS = {
  whiteWall: new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.75 }),
  creamWall: new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.78 }),
  darkWall: new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65 }),
  stoneWall: new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 }),
  castleStone: new THREE.MeshStandardMaterial({
    map: createCastleStoneTexture(),
    roughness: 0.82
  }),
  castleTrim: new THREE.MeshStandardMaterial({ color: 0xbba992, roughness: 0.78 }),
  cliffRock: new THREE.MeshStandardMaterial({
    color: 0x786b5e,
    roughness: 0.92,
    flatShading: true
  }),
  cliffMoss: new THREE.MeshStandardMaterial({
    color: 0x6b7052,
    roughness: 0.9,
    flatShading: true
  }),
  hogwartsRoof: new THREE.MeshStandardMaterial({
    color: 0x465952,
    roughness: 0.55,
    metalness: 0.22
  }),
  hogwartsSlateDark: new THREE.MeshStandardMaterial({
    color: 0x334147,
    roughness: 0.5,
    metalness: 0.25
  }),
  pebbleShore: new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.9 }),
  wood: new THREE.MeshStandardMaterial({ color: 0x9a5b32, roughness: 0.6 }),
  darkWood: new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.65 }),
  redLacquer: new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.4 }),
  roofModern: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.2 }),
  roofTileJp: new THREE.MeshStandardMaterial({
    map: createGridTexture('#1e293b', '#0f172a', 14, 10),
    roughness: 0.45,
    metalness: 0.25
  }),
  deckWood: new THREE.MeshStandardMaterial({
    map: createGridTexture('#b45309', '#78350f', 12, 4),
    roughness: 0.7
  }),
  tatamiFloor: new THREE.MeshStandardMaterial({
    map: createGridTexture('#d9f99d', '#a3e635', 6, 3),
    roughness: 0.8
  }),
  interiorFloor: new THREE.MeshStandardMaterial({
    map: createGridTexture('#e2e8f0', '#cbd5e1', 10, 10),
    roughness: 0.5
  }),
  glass: new THREE.MeshPhysicalMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.45,
    roughness: 0.1,
    metalness: 0.1,
    transmission: 0.4
  }),
  windowLit: new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    emissive: 0xffb74d,
    emissiveIntensity: 0.22,
    roughness: 0.2
  }),
  hogwartsWindow: new THREE.MeshStandardMaterial({
    color: 0x475569,
    emissive: 0xfbbf24,
    emissiveIntensity: 0.35,
    roughness: 0.25
  }),
  shojiMat: new THREE.MeshStandardMaterial({
    map: createShojiTexture(),
    emissive: 0xffedd5,
    emissiveIntensity: 0.25,
    roughness: 0.6
  }),
  lanternGlow: new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.8
  }),
  water: new THREE.MeshStandardMaterial({
    color: 0x1d4ed8,
    roughness: 0.08,
    metalness: 0.35,
    transparent: true,
    opacity: 0.88
  }),
  grass: new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.9 }),
  pathway: new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.85 }),
  asphalt: new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 }),
  foliageGreen: new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8 }),
  pineFoliage: new THREE.MeshStandardMaterial({ color: 0x1e4620, roughness: 0.82 }),
  sakuraPink: new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.75 }),
  bambooGreen: new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.6 }),
  metal: new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3, metalness: 0.8 }),
  bronzeStatue: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.75 }),
  sofaColor: new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.7 }),
  bedColor: new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.7 })
};

// ============================================================
// 5. DỰNG NHÂN VẬT 3D SON GOKU (DỰA THEO HÌNH goku.jpg)
// ============================================================
function createGokuCharacter() {
  const gokuRoot = new THREE.Group();

  // Vật liệu Low-Poly Faceted chuẩn theo mẫu 3D trong goku.jpg
  const matGiOrange = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    roughness: 0.58,
    flatShading: true
  });
  const matNavyBlue = new THREE.MeshStandardMaterial({
    color: 0x1e3a8a,
    roughness: 0.55,
    flatShading: true
  });
  const matSkin = new THREE.MeshStandardMaterial({
    color: 0xfdba8c,
    roughness: 0.62,
    flatShading: true
  });
  const matHairBlack = new THREE.MeshStandardMaterial({
    color: 0x141418,
    roughness: 0.42,
    metalness: 0.15,
    flatShading: true
  });
  const matBootGold = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.45,
    flatShading: true
  });
  const matTieRed = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    roughness: 0.5
  });
  const matEyeWhite = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const matEyeBlack = new THREE.MeshBasicMaterial({ color: 0x090d16 });
  const matKameBadge = new THREE.MeshBasicMaterial({
    map: createKameEmblemTexture(),
    transparent: true
  });

  // Body container (có thể hạ trọng tâm khi đứng tấn võ thuật giống goku.jpg)
  const bodyGroup = new THREE.Group();
  bodyGroup.position.y = 0.85;
  gokuRoot.add(bodyGroup);

  // --- 5.1 THÂN TRÊN (TORSO: Áo lót xanh đậm + Võ phục cam chữ V + Logo Quy 亀) ---
  const torsoGroup = new THREE.Group();
  bodyGroup.add(torsoGroup);

  // Ngực cơ bắp & Áo lót xanh bên trong
  const chestSkin = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.25, 0.24), matSkin);
  chestSkin.position.set(0, 0.44, 0.04);
  torsoGroup.add(chestSkin);

  const blueUndershirt = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.48, 8), matNavyBlue);
  blueUndershirt.scale.set(1.15, 1, 0.78);
  blueUndershirt.position.set(0, 0.28, 0);
  blueUndershirt.castShadow = true;
  torsoGroup.add(blueUndershirt);

  // Vạt áo Gi màu cam đắp chéo chữ V trên ngực
  const giTorsoMain = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.21, 0.45, 8), matGiOrange);
  giTorsoMain.scale.set(1.2, 1, 0.82);
  giTorsoMain.position.set(0, 0.24, 0);
  giTorsoMain.castShadow = true;
  torsoGroup.add(giTorsoMain);

  const lapelL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 0.24), matGiOrange);
  lapelL.position.set(0.14, 0.3, 0.03);
  lapelL.rotation.z = 0.22;
  const lapelR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 0.24), matGiOrange);
  lapelR.position.set(-0.14, 0.3, 0.03);
  lapelR.rotation.z = -0.22;
  torsoGroup.add(lapelL, lapelR);

  // Logo chữ Quy (亀) bên ngực/eo trái giống goku.jpg
  const kamePatch = new THREE.Mesh(new THREE.CircleGeometry(0.068, 16), matKameBadge);
  kamePatch.position.set(-0.13, 0.12, 0.195);
  kamePatch.rotation.y = -0.18;
  torsoGroup.add(kamePatch);

  // Đai lưng xanh đậm (Obi Belt) & 2 dải đai rủ phía trước
  const beltRing = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.225, 0.1, 8), matNavyBlue);
  beltRing.scale.set(1.2, 1, 0.85);
  beltRing.position.set(0, 0.02, 0);
  torsoGroup.add(beltRing);

  const beltTails = new THREE.Group();
  beltTails.position.set(-0.04, 0.0, 0.19);
  const beltTailL = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.32, 0.025), matNavyBlue);
  beltTailL.position.set(0.04, -0.14, 0);
  beltTailL.rotation.z = 0.12;
  const beltTailR = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.3, 0.025), matNavyBlue);
  beltTailR.position.set(-0.04, -0.13, 0.01);
  beltTailR.rotation.z = -0.08;
  beltTails.add(beltTailL, beltTailR);
  torsoGroup.add(beltTails);

  // Vạt áo cam dưới thắt lưng
  const giSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.18, 8), matGiOrange);
  giSkirt.scale.set(1.22, 1, 0.88);
  giSkirt.position.set(0, -0.08, 0);
  torsoGroup.add(giSkirt);

  // --- 5.2 ĐẦU & MÁI TÓC ĐEN DỰNG NHỌN BIỂU TƯỢNG CỦA GOKU ---
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.56, 0.02);
  torsoGroup.add(headGroup);

  // Cổ cơ bắp
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.115, 0.14, 8), matSkin);
  neck.position.set(0, -0.03, 0);
  headGroup.add(neck);

  // Khuôn mặt góc cạnh
  const headMesh = new THREE.Mesh(new THREE.DodecahedronGeometry(0.19, 1), matSkin);
  headMesh.scale.set(0.95, 1.08, 0.95);
  headMesh.position.set(0, 0.14, 0);
  headMesh.castShadow = true;
  headGroup.add(headMesh);

  // Tai trái & phải
  [-0.18, 0.18].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.09, 0.05), matSkin);
    ear.position.set(ex, 0.13, 0);
    headGroup.add(ear);
  });

  // Đôi mắt quyết đoán + Lông mày đen sắc nét
  [-0.068, 0.068].forEach((ex, idx) => {
    const sclera = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.034, 0.02), matEyeWhite);
    sclera.position.set(ex, 0.145, 0.172);
    const pupil = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.028, 0.024), matEyeBlack);
    pupil.position.set(ex + (idx === 0 ? 0.006 : -0.006), 0.145, 0.176);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.018, 0.026), matHairBlack);
    brow.position.set(ex, 0.175, 0.178);
    brow.rotation.z = idx === 0 ? -0.24 : 0.24;
    headGroup.add(sclera, pupil, brow);
  });

  // Khối tóc nền ôm sọ
  const hairBase = new THREE.Mesh(new THREE.DodecahedronGeometry(0.205, 1), matHairBlack);
  hairBase.position.set(0, 0.19, -0.025);
  headGroup.add(hairBase);

  // Hàm tạo từng chỏm tóc nhọn đa giác của Goku (Spiky Hair Clusters giống goku.jpg)
  function addHairSpike(r, len, x, y, z, rx, ry, rz) {
    const spikeGeo = new THREE.ConeGeometry(r, len, 5);
    spikeGeo.translate(0, len / 2, 0);
    const spike = new THREE.Mesh(spikeGeo, matHairBlack);
    spike.position.set(x, y, z);
    spike.rotation.set(rx, ry, rz);
    spike.castShadow = true;
    headGroup.add(spike);
  }

  // 4 chỏm tóc lớn xòe sang bên phải (nhìn từ chính diện là bên trái của ảnh goku.jpg)
  addHairSpike(0.11, 0.44, 0.08, 0.28, -0.02, -0.1, 0.1, -0.82);
  addHairSpike(0.105, 0.48, 0.11, 0.21, -0.02, -0.08, 0.15, -1.18);
  addHairSpike(0.09, 0.4, 0.12, 0.13, -0.03, -0.12, 0.2, -1.48);
  addHairSpike(0.075, 0.32, 0.1, 0.06, -0.04, -0.15, 0.1, -1.75);

  // 3 chỏm tóc xòe sang bên trái
  addHairSpike(0.105, 0.42, -0.08, 0.26, -0.02, -0.1, -0.1, 0.92);
  addHairSpike(0.095, 0.39, -0.11, 0.18, -0.02, -0.12, -0.15, 1.28);
  addHairSpike(0.08, 0.32, -0.1, 0.1, -0.03, -0.15, -0.2, 1.62);

  // 2 chỏm tóc đỉnh đầu dựng cao vút
  addHairSpike(0.115, 0.46, 0.03, 0.3, -0.03, -0.22, 0, -0.32);
  addHairSpike(0.1, 0.4, -0.04, 0.3, -0.05, -0.35, 0, 0.28);

  // Chỏm tóc sau gáy & 3 lọn tóc mái rủ trước trán
  addHairSpike(0.09, 0.34, 0, 0.18, -0.12, -1.15, 0, 0);
  addHairSpike(0.048, 0.19, 0.0, 0.25, 0.15, 2.55, 0, 0.08);
  addHairSpike(0.045, 0.18, 0.07, 0.25, 0.14, 2.5, 0, -0.32);
  addHairSpike(0.045, 0.18, -0.07, 0.25, 0.14, 2.5, 0, 0.32);

  // --- 5.3 HAI CÁNH TAY CƠ BẮP + BĂNG CỔ TAY XANH (ARMS & FOREARMS) ---
  function createArmAssembly(isLeft) {
    const sign = isLeft ? 1 : -1;
    const shoulderPivot = new THREE.Group();
    shoulderPivot.position.set(sign * 0.32, 0.42, 0);

    // Đệm vai áo Gi cam & tay áo lót xanh đậm
    const giShoulder = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.16, 0.22), matGiOrange);
    giShoulder.position.set(sign * 0.02, 0.02, 0);
    const blueSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.088, 0.16, 8), matNavyBlue);
    blueSleeve.position.set(sign * 0.06, -0.06, 0);
    blueSleeve.rotation.z = sign * 0.25;
    shoulderPivot.add(giShoulder, blueSleeve);

    // Bắp tay trên (Bicep)
    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.072, 0.24, 8), matSkin);
    upperArm.position.set(sign * 0.09, -0.16, 0);
    upperArm.rotation.z = sign * 0.15;
    upperArm.castShadow = true;
    shoulderPivot.add(upperArm);

    // Khớp khuỷu tay & Cẳng tay (Forearm)
    const elbowPivot = new THREE.Group();
    elbowPivot.position.set(sign * 0.11, -0.26, 0);
    shoulderPivot.add(elbowPivot);

    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.062, 0.24, 8), matSkin);
    forearm.position.set(0, -0.11, 0);
    forearm.castShadow = true;
    elbowPivot.add(forearm);

    // Băng cổ tay màu xanh đậm (Blue Wristband)
    const wristband = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.066, 0.085, 8), matNavyBlue);
    wristband.position.set(0, -0.2, 0);
    elbowPivot.add(wristband);

    // Nắm đấm (Clenched Fist)
    const fist = new THREE.Mesh(new THREE.DodecahedronGeometry(0.072, 1), matSkin);
    fist.position.set(0, -0.27, 0);
    fist.castShadow = true;
    elbowPivot.add(fist);

    return { shoulderPivot, elbowPivot };
  }

  const leftArm = createArmAssembly(true);
  const rightArm = createArmAssembly(false);
  torsoGroup.add(leftArm.shoulderPivot, rightArm.shoulderPivot);

  // --- 5.4 QUẦN VÕ PHỤC CAM PHỒNG & GIÀY XANH VIỀN VÀNG (LEGS & BOOTS) ---
  function createLegAssembly(isLeft) {
    const sign = isLeft ? 1 : -1;
    const hipPivot = new THREE.Group();
    hipPivot.position.set(sign * 0.15, -0.1, 0);

    // Đùi quần cam xếp nếp phồng to (Baggy Orange Thigh)
    const thigh = new THREE.Mesh(new THREE.DodecahedronGeometry(0.19, 1), matGiOrange);
    thigh.scale.set(0.95, 1.35, 0.95);
    thigh.position.set(sign * 0.03, -0.18, 0);
    thigh.castShadow = true;
    hipPivot.add(thigh);

    // Khớp đầu gối & Ống quần cam phồng dưới gối
    const kneePivot = new THREE.Group();
    kneePivot.position.set(sign * 0.04, -0.35, 0);
    hipPivot.add(kneePivot);

    const calfPuff = new THREE.Mesh(new THREE.DodecahedronGeometry(0.165, 1), matGiOrange);
    calfPuff.scale.set(0.92, 1.15, 0.92);
    calfPuff.position.set(0, -0.12, 0);
    calfPuff.castShadow = true;
    kneePivot.add(calfPuff);

    // Cổ giày bốt xanh đậm + Dây buộc đỏ + Sọc vàng giữa mũi giày (Giống hệt goku.jpg)
    const bootShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.082, 0.22, 8), matNavyBlue);
    bootShaft.position.set(0, -0.28, 0);
    bootShaft.castShadow = true;
    kneePivot.add(bootShaft);

    const bootTopTrim = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.09, 0.03, 8), matBootGold);
    bootTopTrim.position.set(0, -0.18, 0);
    const redAnkleRibbon = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.025, 8), matTieRed);
    redAnkleRibbon.position.set(0, -0.33, 0);
    kneePivot.add(bootTopTrim, redAnkleRibbon);

    // Mũi giày nhọn hướng về phía trước (+Z)
    const footMesh = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.28, 4), matNavyBlue);
    footMesh.rotation.x = Math.PI / 2;
    footMesh.rotation.y = Math.PI / 4;
    footMesh.scale.set(1.0, 1.0, 0.55);
    footMesh.position.set(0, -0.37, 0.07);
    footMesh.castShadow = true;
    kneePivot.add(footMesh);

    const goldStripe = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.055, 0.26), matBootGold);
    goldStripe.position.set(0, -0.36, 0.06);
    kneePivot.add(goldStripe);

    return { hipPivot, kneePivot };
  }

  const leftLeg = createLegAssembly(true);
  const rightLeg = createLegAssembly(false);
  bodyGroup.add(leftLeg.hipPivot, rightLeg.hipPivot);

  // --- 5.5 HÀO QUANG KHÍ (KI AURA RING & GOLDEN FLAME) ---
  const kiAuraGroup = new THREE.Group();
  const auraRing = new THREE.Mesh(
    new THREE.RingGeometry(0.45, 0.85, 24),
    new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.75
    })
  );
  auraRing.rotation.x = -Math.PI / 2;
  auraRing.position.y = 0.04;

  const auraCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.75, 2.2, 16, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  auraCone.position.y = 1.05;
  kiAuraGroup.add(auraRing, auraCone);
  kiAuraGroup.visible = false;
  gokuRoot.add(kiAuraGroup);

  gokuRoot.userData = {
    bodyGroup,
    torsoGroup,
    headGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    beltTails,
    kiAuraGroup
  };

  return gokuRoot;
}

const gokuCharacter = createGokuCharacter();
scene.add(gokuCharacter);

// Nhãn tên nổi trên đầu Goku
const gokuBadgeEl = document.createElement('div');
gokuBadgeEl.className = 'hotspot-label';
gokuBadgeEl.style.borderColor = '#f97316';
gokuBadgeEl.style.pointerEvents = 'none';
gokuBadgeEl.innerHTML = `<span class="hotspot-dot" style="background:#f97316;box-shadow:0 0 8px #f97316"></span><span>🐉 Goku (Bạn)</span>`;

// ============================================================
// 6. HỆ THỐNG HIỆU ỨNG THỜI TIẾT 3D (NẮNG, MƯA, TUYẾT)
// ============================================================
let currentWeatherMode = 'sunny';
let currentTimeMode = 'day';

const weatherGroup = new THREE.Group();
scene.add(weatherGroup);

const sunMotesCount = 320;
const sunMotesGeo = new THREE.BufferGeometry();
const sunMotesPos = new Float32Array(sunMotesCount * 3);
for (let i = 0; i < sunMotesCount; i++) {
  sunMotesPos[i * 3] = (Math.random() - 0.5) * 48;
  sunMotesPos[i * 3 + 1] = Math.random() * 26 + 1;
  sunMotesPos[i * 3 + 2] = (Math.random() - 0.5) * 44;
}
sunMotesGeo.setAttribute('position', new THREE.BufferAttribute(sunMotesPos, 3));

function createCircleParticleTexture(colorHex) {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, colorHex);
  grad.addColorStop(0.5, colorHex);
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

const sunMotesMat = new THREE.PointsMaterial({
  size: 0.48,
  map: createCircleParticleTexture('#fde047'),
  transparent: true,
  opacity: 0.75,
  depthWrite: false,
  blending: THREE.AdditiveBlending
});
const sunMotesSystem = new THREE.Points(sunMotesGeo, sunMotesMat);
weatherGroup.add(sunMotesSystem);

const sunSphere = new THREE.Mesh(
  new THREE.SphereGeometry(2.8, 24, 24),
  new THREE.MeshBasicMaterial({ color: 0xfef08a })
);
sunSphere.position.set(28, 34, -26);
weatherGroup.add(sunSphere);

const rainCount = 2000;
const rainGeo = new THREE.BufferGeometry();
const rainPositions = new Float32Array(rainCount * 6);
for (let i = 0; i < rainCount; i++) {
  const rx = (Math.random() - 0.5) * 56;
  const ry = Math.random() * 34;
  const rz = (Math.random() - 0.5) * 52;
  rainPositions[i * 6] = rx;
  rainPositions[i * 6 + 1] = ry;
  rainPositions[i * 6 + 2] = rz;
  rainPositions[i * 6 + 3] = rx - 0.12;
  rainPositions[i * 6 + 4] = ry - 1.05;
  rainPositions[i * 6 + 5] = rz;
}
rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
const rainMat = new THREE.LineBasicMaterial({
  color: 0xbae6fd,
  transparent: true,
  opacity: 0.55
});
const rainSystem = new THREE.LineSegments(rainGeo, rainMat);
rainSystem.visible = false;
weatherGroup.add(rainSystem);

const snowCount = 1800;
const snowGeo = new THREE.BufferGeometry();
const snowPositions = new Float32Array(snowCount * 3);
const snowSpeeds = new Float32Array(snowCount);
for (let i = 0; i < snowCount; i++) {
  snowPositions[i * 3] = (Math.random() - 0.5) * 56;
  snowPositions[i * 3 + 1] = Math.random() * 34;
  snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 52;
  snowSpeeds[i] = 0.04 + Math.random() * 0.06;
}
snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
const snowMat = new THREE.PointsMaterial({
  size: 0.45,
  map: createCircleParticleTexture('#ffffff'),
  transparent: true,
  opacity: 0.9,
  depthWrite: false
});
const snowSystem = new THREE.Points(snowGeo, snowMat);
snowSystem.visible = false;
weatherGroup.add(snowSystem);

function updateEnvironmentAndWeather() {
  sunMotesSystem.visible = currentWeatherMode === 'sunny';
  sunSphere.visible = currentWeatherMode === 'sunny' && currentTimeMode !== 'night';
  rainSystem.visible = currentWeatherMode === 'rainy';
  snowSystem.visible = currentWeatherMode === 'snowy';

  if (currentWeatherMode === 'snowy') {
    MATERIALS.grass.color.setHex(0xf1f5f9);
    MATERIALS.pineFoliage.color.setHex(0xcbd5e1);
    MATERIALS.foliageGreen.color.setHex(0xdbeafe);
    MATERIALS.cliffMoss.color.setHex(0xe2e8f0);
    MATERIALS.hogwartsRoof.color.setHex(0x94a3b8);
    MATERIALS.roofModern.color.setHex(0x64748b);
    MATERIALS.grass.roughness = 0.7;
  } else if (currentWeatherMode === 'rainy') {
    MATERIALS.grass.color.setHex(0x365314);
    MATERIALS.pineFoliage.color.setHex(0x143316);
    MATERIALS.foliageGreen.color.setHex(0x14532d);
    MATERIALS.cliffMoss.color.setHex(0x4d543d);
    MATERIALS.hogwartsRoof.color.setHex(0x2d3b36);
    MATERIALS.roofModern.color.setHex(0x0f172a);
    MATERIALS.grass.roughness = 0.35;
    MATERIALS.hogwartsRoof.roughness = 0.2;
  } else {
    MATERIALS.grass.color.setHex(0x4d7c0f);
    MATERIALS.pineFoliage.color.setHex(0x1e4620);
    MATERIALS.foliageGreen.color.setHex(0x15803d);
    MATERIALS.cliffMoss.color.setHex(0x6b7052);
    MATERIALS.hogwartsRoof.color.setHex(0x465952);
    MATERIALS.roofModern.color.setHex(0x1e293b);
    MATERIALS.grass.roughness = 0.9;
    MATERIALS.hogwartsRoof.roughness = 0.55;
  }

  if (currentTimeMode === 'day') {
    if (currentWeatherMode === 'sunny') {
      scene.background.setHex(0x60a5fa);
      scene.fog.color.setHex(0xbfdbfe);
      scene.fog.density = 0.0055;
      ambientLight.intensity = 0.75;
      hemiLight.intensity = 0.65;
      sunLight.color.setHex(0xfffbeb);
      sunLight.intensity = 1.95;
      sunLight.position.set(28, 38, 26);
      sunSphere.position.set(28, 34, -26);
      sunSphere.material.color.setHex(0xfef08a);
    } else if (currentWeatherMode === 'rainy') {
      scene.background.setHex(0x475569);
      scene.fog.color.setHex(0x475569);
      scene.fog.density = 0.014;
      ambientLight.intensity = 0.45;
      hemiLight.intensity = 0.4;
      sunLight.color.setHex(0x94a3b8);
      sunLight.intensity = 0.65;
      sunLight.position.set(15, 35, 15);
    } else if (currentWeatherMode === 'snowy') {
      scene.background.setHex(0xcbd5e1);
      scene.fog.color.setHex(0xe2e8f0);
      scene.fog.density = 0.013;
      ambientLight.intensity = 0.8;
      hemiLight.intensity = 0.7;
      sunLight.color.setHex(0xf8fafc);
      sunLight.intensity = 1.05;
      sunLight.position.set(20, 35, 22);
    }
    const isDarkWeather = currentWeatherMode !== 'sunny';
    MATERIALS.windowLit.emissiveIntensity = isDarkWeather ? 0.55 : 0.15;
    MATERIALS.hogwartsWindow.emissiveIntensity = isDarkWeather ? 0.85 : 0.25;
    MATERIALS.shojiMat.emissiveIntensity = isDarkWeather ? 0.55 : 0.2;
    MATERIALS.lanternGlow.emissiveIntensity = isDarkWeather ? 1.1 : 0.5;
    nightPointLights.forEach((n) => (n.light.intensity = isDarkWeather ? n.maxIntensity * 0.45 : 0));
  } else if (currentTimeMode === 'sunset') {
    const bgHex = currentWeatherMode === 'rainy' ? 0x4b5563 : currentWeatherMode === 'snowy' ? 0xc7d2fe : 0xfdba74;
    scene.background.setHex(bgHex);
    scene.fog.color.setHex(bgHex);
    scene.fog.density = currentWeatherMode === 'sunny' ? 0.0075 : 0.013;
    ambientLight.intensity = 0.5;
    hemiLight.intensity = 0.45;
    sunLight.color.setHex(0xf97316);
    sunLight.intensity = currentWeatherMode === 'sunny' ? 1.55 : 0.75;
    sunLight.position.set(-32, 15, 22);
    sunSphere.position.set(-32, 15, -22);
    sunSphere.material.color.setHex(0xfb923c);
    MATERIALS.windowLit.emissiveIntensity = 0.75;
    MATERIALS.hogwartsWindow.emissiveIntensity = 1.1;
    MATERIALS.shojiMat.emissiveIntensity = 0.8;
    MATERIALS.lanternGlow.emissiveIntensity = 1.3;
    nightPointLights.forEach((n) => (n.light.intensity = n.maxIntensity * 0.7));
  } else if (currentTimeMode === 'night') {
    const bgHex = currentWeatherMode === 'snowy' ? 0x1e293b : 0x090d16;
    scene.background.setHex(bgHex);
    scene.fog.color.setHex(bgHex);
    scene.fog.density = currentWeatherMode === 'sunny' ? 0.008 : 0.014;
    ambientLight.intensity = 0.24;
    hemiLight.intensity = 0.22;
    sunLight.color.setHex(0x818cf8);
    sunLight.intensity = 0.45;
    sunLight.position.set(-20, 28, -18);
    MATERIALS.windowLit.emissiveIntensity = 1.3;
    MATERIALS.hogwartsWindow.emissiveIntensity = 1.65;
    MATERIALS.shojiMat.emissiveIntensity = 1.4;
    MATERIALS.lanternGlow.emissiveIntensity = 2.0;
    nightPointLights.forEach((n) => (n.light.intensity = n.maxIntensity));
  }
}

// ============================================================
// 7. HÀM TIỆN ÍCH DỰNG KHỐI HÌNH HỌC & CẢNH QUAN
// ============================================================
function makeBox(w, h, d, mat, x = 0, y = 0, z = 0, castShadow = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  return mesh;
}

function makeCylinder(rTop, rBottom, h, segs, mat, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBottom, h, segs), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function makeCone(r, h, segs, mat, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(new THREE.ConeGeometry(r, h, segs), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function createBasePlot(width = 26, depth = 26) {
  const group = new THREE.Group();
  const soil = makeBox(width, 0.8, depth, MATERIALS.darkWood, 0, -0.4, 0, false);
  const lawn = makeBox(width - 0.3, 0.2, depth - 0.3, MATERIALS.grass, 0, 0.05, 0, false);
  group.add(soil, lawn);
  return group;
}

function createTree(x, z, scale = 1, isSakura = false) {
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18 * scale, 0.28 * scale, 1.8 * scale, 8),
    MATERIALS.darkWood
  );
  trunk.position.y = 0.9 * scale;
  trunk.castShadow = true;
  tree.add(trunk);

  const leafMat = isSakura ? MATERIALS.sakuraPink : MATERIALS.foliageGreen;
  const positions = [
    [0, 2.2, 0, 1.25],
    [0.6, 1.9, 0.4, 0.9],
    [-0.6, 2.0, -0.3, 0.95],
    [0.2, 2.6, -0.4, 0.85]
  ];
  positions.forEach(([px, py, pz, r]) => {
    const crown = new THREE.Mesh(
      new THREE.DodecahedronGeometry(r * scale, 1),
      leafMat
    );
    crown.position.set(px * scale, py * scale, pz * scale);
    crown.castShadow = true;
    crown.receiveShadow = true;
    tree.add(crown);
  });

  tree.position.set(x, 0.15, z);
  return tree;
}

function createPineTree(x, y, z, scale = 1) {
  const pine = new THREE.Group();
  const trunk = makeCylinder(0.12 * scale, 0.2 * scale, 1.2 * scale, 7, MATERIALS.darkWood, 0, 0.6 * scale, 0);
  pine.add(trunk);

  const tiers = [
    [1.15 * scale, 1.8 * scale, 1.3 * scale],
    [0.92 * scale, 1.6 * scale, 2.1 * scale],
    [0.65 * scale, 1.4 * scale, 2.8 * scale]
  ];
  tiers.forEach(([r, h, ty]) => {
    const cone = makeCone(r, h, 7, MATERIALS.pineFoliage, 0, ty, 0);
    pine.add(cone);
  });

  pine.position.set(x, y, z);
  return pine;
}

function createCar(x, z, rotY = 0, bodyHex = 0xe11d48) {
  const car = new THREE.Group();
  const carMat = new THREE.MeshStandardMaterial({ color: bodyHex, roughness: 0.25, metalness: 0.6 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 });

  car.add(makeBox(1.8, 0.55, 3.6, carMat, 0, 0.5, 0));
  car.add(makeBox(1.5, 0.48, 1.9, MATERIALS.glass, 0, 0.98, -0.15));
  car.add(makeBox(1.48, 0.08, 1.8, carMat, 0, 1.22, -0.15));
  car.add(makeBox(0.3, 0.15, 0.08, MATERIALS.lanternGlow, -0.6, 0.55, 1.81, false));
  car.add(makeBox(0.3, 0.15, 0.08, MATERIALS.lanternGlow, 0.6, 0.55, 1.81, false));

  const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.22, 14);
  wheelGeo.rotateZ(Math.PI / 2);
  [
    [-0.9, 0.32, 1.1],
    [0.9, 0.32, 1.1],
    [-0.9, 0.32, -1.1],
    [0.9, 0.32, -1.1]
  ].forEach(([wx, wy, wz]) => {
    const w = new THREE.Mesh(wheelGeo, wheelMat);
    w.position.set(wx, wy, wz);
    w.castShadow = true;
    car.add(w);
  });

  car.position.set(x, 0.15, z);
  car.rotation.y = rotY;
  return car;
}

function createInteriorFurniture(x, y, z) {
  const interior = new THREE.Group();
  interior.position.set(x, y, z);

  interior.add(makeBox(2.4, 0.4, 0.9, MATERIALS.sofaColor, -1.8, 0.2, 0.8));
  interior.add(makeBox(2.4, 0.5, 0.2, MATERIALS.sofaColor, -1.8, 0.55, 0.45));
  interior.add(makeBox(1.3, 0.35, 0.7, MATERIALS.wood, -1.8, 0.2, 2.0));
  interior.add(makeBox(1.8, 0.7, 1.0, MATERIALS.wood, 2.0, 0.35, 1.2));
  interior.add(makeBox(2.2, 0.85, 0.8, MATERIALS.whiteWall, 2.0, 0.42, -1.2));
  interior.add(makeBox(1.8, 0.35, 2.1, MATERIALS.wood, -2.0, 0.18, -1.6));
  interior.add(makeBox(1.65, 0.25, 1.9, MATERIALS.whiteWall, -2.0, 0.4, -1.65));
  interior.add(makeBox(1.66, 0.26, 1.1, MATERIALS.bedColor, -2.0, 0.41, -1.25));

  return interior;
}

function createGableRoof(width, length, height, mat) {
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, 0);
  shape.lineTo(0, height);
  shape.lineTo(width / 2, 0);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    steps: 1,
    depth: length,
    bevelEnabled: false
  });
  geo.translate(0, 0, -length / 2);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

// ============================================================
// 8. XÂY DỰNG 5 MÔ HÌNH CÔNG TRÌNH 3D CHI TIẾT
// ============================================================
const animatedWaterMeshes = [];
const cutawayGroups = [];

// ------------------------------------------------------------
// MẪU ĐẶC BIỆT: TRƯỜNG HOGWARTS
// ------------------------------------------------------------
function buildHogwartsSchool() {
  const root = new THREE.Group();
  const roofCutawayGroup = new THREE.Group();
  roofCutawayGroup.userData.baseY = 0;

  const lakeBed = makeBox(46, 0.8, 38, MATERIALS.darkWall, 0, -0.5, 2, false);
  const blackLake = makeBox(45.6, 0.26, 37.6, MATERIALS.water, 0, 0.02, 2, false);
  animatedWaterMeshes.push(blackLake);
  root.add(lakeBed, blackLake);

  const pebbleBeach = makeBox(32, 0.35, 16, MATERIALS.pebbleShore, -1.0, 0.15, 1.5, false);
  root.add(pebbleBeach);

  const cliffGroup = new THREE.Group();
  const rockBlocks = [
    [-9.5, 3.0, 0.5, 10.5, 6.0, 11.5],
    [-12.2, 2.0, 4.2, 6.2, 4.0, 6.5],
    [-6.2, 3.2, 2.2, 6.5, 6.4, 8.2],
    [2.5, 3.1, 0.2, 11.5, 6.2, 12.5],
    [6.5, 2.6, 4.2, 9.5, 5.2, 7.5],
    [11.5, 2.8, 0.5, 10.2, 5.6, 11.5],
    [3.5, 1.4, 6.8, 12.0, 2.8, 5.2]
  ];
  rockBlocks.forEach(([rx, ry, rz, rw, rh, rd], idx) => {
    const mat = idx % 2 === 0 ? MATERIALS.cliffRock : MATERIALS.cliffMoss;
    cliffGroup.add(makeBox(rw, rh, rd, mat, rx, ry, rz));
  });

  const cragPositions = [
    [-13.5, 2.5, 3.5, 2.8], [-10.5, 3.6, 5.8, 2.6], [-7.5, 3.8, 5.5, 2.5],
    [-5.2, 2.4, 5.8, 2.2], [0.8, 2.8, 5.8, 2.7], [4.2, 3.2, 6.5, 3.1],
    [8.2, 2.6, 6.8, 2.9], [12.5, 2.5, 5.2, 2.8], [15.2, 2.0, 2.5, 2.5],
    [-14.2, 1.8, -1.5, 2.6], [2.5, 1.5, 8.5, 2.2], [6.8, 1.4, 8.2, 2.4]
  ];
  cragPositions.forEach(([cx, cy, cz, cr], idx) => {
    const rock = new THREE.Mesh(
      new THREE.DodecahedronGeometry(cr, 1),
      idx % 3 === 0 ? MATERIALS.cliffMoss : MATERIALS.cliffRock
    );
    rock.position.set(cx, cy, cz);
    rock.scale.set(1.2, 0.85, 1.0);
    rock.rotation.set(idx * 0.4, idx * 0.8, 0);
    rock.castShadow = true;
    rock.receiveShadow = true;
    cliffGroup.add(rock);
  });

  const ramp1 = makeBox(1.4, 1.2, 5.5, MATERIALS.castleTrim, -13.5, 2.4, 6.2);
  ramp1.rotation.x = 0.35;
  const rampWall = makeBox(4.2, 1.5, 3.2, MATERIALS.castleStone, -12.2, 1.2, 8.2);
  cliffGroup.add(ramp1, rampWall);
  root.add(cliffGroup);

  const ghX = -9.8;
  const ghY = 6.0;
  const ghZ = 0.8;

  const courtyardBase = makeBox(8.6, 1.4, 8.4, MATERIALS.castleTrim, ghX, ghY - 0.3, ghZ + 0.6);
  root.add(courtyardBase);
  for (let i = -3.8; i <= 3.8; i += 0.65) {
    root.add(makeBox(0.35, 1.6, 0.25, MATERIALS.castleStone, ghX + i, ghY + 0.1, ghZ + 4.85));
  }

  const cliffBastionTurret = makeCylinder(1.15, 1.25, 3.2, 16, MATERIALS.castleStone, ghX + 2.2, ghY + 0.6, ghZ + 4.8);
  const cliffBastionRoof = makeCone(1.3, 1.5, 16, MATERIALS.hogwartsRoof, ghX + 2.2, ghY + 2.95, ghZ + 4.8);
  root.add(cliffBastionTurret, cliffBastionRoof);

  // Sàn Đại Sảnh Đường + Tường bao có cổng mở để Goku đi vào bên trong
  root.add(makeBox(6.8, 0.2, 4.4, MATERIALS.interiorFloor, ghX, ghY + 0.45, ghZ));
  root.add(makeBox(6.8, 4.6, 0.28, MATERIALS.castleStone, ghX, ghY + 2.6, ghZ - 2.1));
  root.add(makeBox(6.8, 4.6, 0.28, MATERIALS.castleStone, ghX, ghY + 2.6, ghZ + 2.1));
  root.add(makeBox(0.28, 4.6, 4.4, MATERIALS.castleStone, ghX - 3.3, ghY + 2.6, ghZ));
  // Cổng vòm lối vào Đại Sảnh Đường từ phía sân / cầu Viaduct
  root.add(makeBox(0.28, 4.6, 1.3, MATERIALS.castleStone, ghX + 3.3, ghY + 2.6, ghZ - 1.5));
  root.add(makeBox(0.28, 4.6, 1.3, MATERIALS.castleStone, ghX + 3.3, ghY + 2.6, ghZ + 1.5));

  for (let b = -3.0; b <= 3.0; b += 0.75) {
    root.add(makeBox(0.24, 4.9, 4.75, MATERIALS.castleTrim, ghX + b, ghY + 2.7, ghZ));
    root.add(makeCone(0.18, 0.85, 4, MATERIALS.castleTrim, ghX + b, ghY + 5.5, ghZ + 2.3));
    if (b < 2.8) {
      root.add(makeBox(0.36, 2.8, 4.5, MATERIALS.hogwartsWindow, ghX + b + 0.37, ghY + 2.8, ghZ));
    }
  }

  root.add(makeCylinder(0.38, 0.42, 6.2, 12, MATERIALS.castleStone, ghX - 3.4, ghY + 3.6, ghZ + 2.1));
  root.add(makeCone(0.46, 1.8, 12, MATERIALS.hogwartsRoof, ghX - 3.4, ghY + 7.5, ghZ + 2.1));
  root.add(makeCylinder(0.38, 0.42, 6.2, 12, MATERIALS.castleStone, ghX - 3.4, ghY + 3.6, ghZ - 2.1));
  root.add(makeCone(0.46, 1.8, 12, MATERIALS.hogwartsRoof, ghX - 3.4, ghY + 7.5, ghZ - 2.1));

  // Nội thất Đại Sảnh Đường: 4 dãy bàn 4 Nhà & Nến bay
  for (let row = -1.35; row <= 1.35; row += 0.9) {
    root.add(makeBox(5.0, 0.35, 0.38, MATERIALS.wood, ghX, ghY + 0.65, ghZ + row));
  }
  for (let c = 0; c < 12; c++) {
    const candleX = ghX - 2.2 + (c % 6) * 0.9;
    const candleZ = ghZ + (c < 6 ? -0.6 : 0.6);
    const candleY = ghY + 3.6 + (c % 3) * 0.35;
    root.add(makeBox(0.08, 0.35, 0.08, MATERIALS.lanternGlow, candleX, candleY, candleZ, false));
  }

  const ghRoof = createGableRoof(4.7, 7.1, 2.8, MATERIALS.hogwartsRoof);
  ghRoof.rotation.y = Math.PI / 2;
  ghRoof.position.set(ghX, ghY + 4.9, ghZ);
  const ghFlecheBase = makeCylinder(0.36, 0.42, 2.2, 8, MATERIALS.castleStone, ghX + 0.4, ghY + 7.5, ghZ);
  const ghFlecheSpire = makeCone(0.45, 3.4, 8, MATERIALS.hogwartsSlateDark, ghX + 0.4, ghY + 10.2, ghZ);
  roofCutawayGroup.add(ghRoof, ghFlecheBase, ghFlecheSpire);

  const gtX = -5.0;
  const gtY = 6.0;
  const gtZ = -1.2;
  const grandTowerDrum = makeCylinder(2.55, 2.7, 8.6, 24, MATERIALS.castleStone, gtX, gtY + 4.3, gtZ);
  const grandTowerRim = makeCylinder(2.75, 2.6, 0.7, 24, MATERIALS.castleTrim, gtX, gtY + 8.6, gtZ);
  root.add(grandTowerDrum, grandTowerRim);

  for (let a = 0; a < 8; a++) {
    const angle = (a / 8) * Math.PI * 2;
    const wx = gtX + Math.cos(angle) * 2.58;
    const wz = gtZ + Math.sin(angle) * 2.58;
    root.add(makeBox(0.35, 1.1, 0.35, MATERIALS.hogwartsWindow, wx, gtY + 5.2, wz));
    root.add(makeBox(0.35, 0.9, 0.35, MATERIALS.hogwartsWindow, wx, gtY + 7.2, wz));
  }

  const grandConeRoof = makeCone(2.85, 7.2, 24, MATERIALS.hogwartsRoof, gtX, gtY + 12.5, gtZ);
  const sideCorbelTurret = makeCylinder(0.45, 0.2, 2.4, 12, MATERIALS.castleTrim, gtX - 1.55, gtY + 12.6, gtZ + 0.5);
  const sideCorbelSpire = makeCone(0.5, 2.1, 12, MATERIALS.hogwartsSlateDark, gtX - 1.55, gtY + 14.8, gtZ + 0.5);
  roofCutawayGroup.add(grandConeRoof, sideCorbelTurret, sideCorbelSpire);

  const viaX = -1.8;
  const viaZ = 3.5;
  root.add(makeBox(5.2, 0.9, 1.5, MATERIALS.castleStone, viaX, 5.9, viaZ));
  for (let p = -2.0; p <= 2.0; p += 0.8) {
    root.add(makeBox(0.32, 5.6, 1.2, MATERIALS.castleTrim, viaX + p, 2.9, viaZ));
  }

  const quadHall = makeBox(4.8, 5.2, 4.2, MATERIALS.castleStone, -1.6, 8.6, -1.0);
  const quadArchWindow = makeBox(1.2, 2.2, 4.4, MATERIALS.hogwartsWindow, -1.6, 8.8, -1.0);
  root.add(quadHall, quadArchWindow);
  const quadRoof = createGableRoof(4.5, 4.8, 2.2, MATERIALS.hogwartsRoof);
  quadRoof.rotation.y = Math.PI / 2;
  quadRoof.position.set(-1.6, 11.2, -1.0);
  roofCutawayGroup.add(quadRoof);

  const midTurret = makeCylinder(1.25, 1.38, 7.6, 18, MATERIALS.castleStone, 0.5, 7.2, 2.4);
  const midTurretRim = makeCylinder(1.42, 1.3, 0.55, 18, MATERIALS.castleTrim, 0.5, 10.9, 2.4);
  const midTurretRoof = makeCone(1.5, 3.6, 18, MATERIALS.hogwartsRoof, 0.5, 13.0, 2.4);
  root.add(midTurret, midTurretRim);
  roofCutawayGroup.add(midTurretRoof);

  [
    [-0.4, 9.5, 0.4, 0.65, 5.2, 3.8],
    [1.8, 9.8, 1.2, 0.52, 5.8, 3.6],
    [-0.9, 10.0, -2.5, 0.7, 5.5, 3.5]
  ].forEach(([tx, ty, tz, tr, th, ch]) => {
    root.add(makeCylinder(tr, tr * 1.05, th, 14, MATERIALS.castleStone, tx, ty, tz));
    roofCutawayGroup.add(makeCone(tr * 1.15, ch, 14, MATERIALS.hogwartsSlateDark, tx, ty + th / 2 + ch / 2, tz));
  });

  const astX = 3.4;
  const astY = 6.2;
  const astZ = -1.6;
  const astBase = makeBox(3.4, 9.6, 3.4, MATERIALS.castleStone, astX, astY + 4.8, astZ);
  const astUpper = makeBox(2.6, 3.6, 2.6, MATERIALS.castleTrim, astX, astY + 11.2, astZ);
  root.add(makeBox(1.4, 5.5, 3.55, MATERIALS.hogwartsWindow, astX, astY + 6.2, astZ));
  root.add(astBase, astUpper);

  const astMainSpire = makeCone(2.1, 5.8, 4, MATERIALS.hogwartsRoof, astX, astY + 15.8, astZ);
  astMainSpire.rotation.y = Math.PI / 4;
  const astBackTallSpire = makeCylinder(0.65, 0.7, 5.5, 12, MATERIALS.castleStone, astX + 0.9, astY + 12.8, astZ - 1.1);
  const astBackCone = makeCone(0.75, 4.2, 12, MATERIALS.hogwartsSlateDark, astX + 0.9, astY + 17.6, astZ - 1.1);
  roofCutawayGroup.add(astMainSpire, astBackTallSpire, astBackCone);

  const transept = makeBox(2.8, 5.6, 4.6, MATERIALS.castleStone, 4.6, 8.8, 1.4);
  const transeptWindow = makeBox(1.4, 2.4, 0.25, MATERIALS.hogwartsWindow, 4.6, 9.4, 3.72);
  const transeptRoof = createGableRoof(2.9, 4.8, 1.9, MATERIALS.hogwartsRoof);
  transeptRoof.position.set(4.6, 11.6, 1.4);
  root.add(transept, transeptWindow);
  roofCutawayGroup.add(transeptRoof);

  const eastNave = makeBox(5.8, 4.6, 3.6, MATERIALS.castleStone, 8.2, 8.2, 0.2);
  for (let w = -2.2; w <= 2.2; w += 0.9) {
    root.add(makeBox(0.45, 2.2, 3.75, MATERIALS.hogwartsWindow, 8.2 + w, 8.4, 0.2));
  }
  const eastNaveRoof = createGableRoof(3.8, 6.0, 2.0, MATERIALS.hogwartsRoof);
  eastNaveRoof.rotation.y = Math.PI / 2;
  eastNaveRoof.position.set(8.2, 10.5, 0.2);
  root.add(eastNave);
  roofCutawayGroup.add(eastNaveRoof);

  [11.2, 13.4].forEach((bx) => {
    const bellTower = makeBox(1.85, 8.8, 2.2, MATERIALS.castleStone, bx, 10.2, 0.2);
    const bellWindows = makeBox(1.1, 4.8, 2.32, MATERIALS.hogwartsWindow, bx, 11.2, 0.2);
    root.add(bellTower, bellWindows);

    const bellSpire = makeCone(1.5, 5.2, 4, MATERIALS.hogwartsRoof, bx, 17.2, 0.2);
    bellSpire.rotation.y = Math.PI / 4;
    roofCutawayGroup.add(bellSpire);
  });

  for (let g = 0; g < 2; g++) {
    const gx = 7.8 + g * 3.2;
    root.add(makeBox(2.8, 1.1, 2.0, MATERIALS.castleTrim, gx, 6.2, 3.8));
    const glassRoof = createGableRoof(2.1, 2.8, 0.85, MATERIALS.glass);
    glassRoof.rotation.y = Math.PI / 2;
    glassRoof.position.set(gx, 6.75, 3.8);
    root.add(glassRoof);
  }
  const whiteDomeBase = makeCylinder(0.85, 0.9, 1.4, 16, MATERIALS.whiteWall, 15.2, 6.4, 1.8);
  const whiteDome = new THREE.Mesh(new THREE.SphereGeometry(0.85, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), MATERIALS.whiteWall);
  whiteDome.position.set(15.2, 7.1, 1.8);
  root.add(whiteDomeBase, whiteDome);

  [7.2, 9.4].forEach((px) => {
    root.add(makeBox(0.95, 2.6, 0.95, MATERIALS.castleStone, px, 6.8, 5.8));
    const body = makeCylinder(0.22, 0.3, 0.9, 8, MATERIALS.bronzeStatue, px, 8.5, 5.8);
    const wingL = makeBox(0.12, 1.6, 0.55, MATERIALS.bronzeStatue, px - 0.3, 9.1, 5.8);
    wingL.rotation.z = 0.38;
    const wingR = makeBox(0.12, 1.6, 0.55, MATERIALS.bronzeStatue, px + 0.3, 9.1, 5.8);
    wingR.rotation.z = -0.38;
    root.add(body, wingL, wingR);
  });

  const pineCoords = [
    [-14.5, 0.3, 6.5, 1.2], [-12.8, 0.4, 7.5, 1.35], [-11.0, 0.3, 7.8, 1.15],
    [-9.2, 0.5, 7.2, 1.4], [-7.5, 0.4, 7.6, 1.3], [-5.8, 0.3, 7.4, 1.25],
    [-4.2, 0.3, 7.8, 1.15], [-2.5, 0.3, 7.5, 1.35], [-0.8, 0.4, 7.2, 1.45],
    [1.2, 0.3, 7.6, 1.25], [3.0, 0.3, 7.9, 1.15], [14.8, 4.8, -1.5, 1.3],
    [15.8, 4.5, 0.2, 1.15], [-15.2, 0.2, 4.2, 1.1]
  ];
  pineCoords.forEach(([px, py, pz, ps]) => {
    root.add(createPineTree(px, py, pz, ps));
  });

  root.add(createNightLight(-9.8, 10.5, 3.5, 0xffb74d, 3.0, 20));
  root.add(createNightLight(-5.0, 14.0, 2.5, 0xfbbf24, 2.6, 22));
  root.add(createNightLight(3.4, 15.0, 2.0, 0xffb74d, 3.0, 24));
  root.add(createNightLight(11.5, 13.0, 3.5, 0xffb74d, 2.6, 20));

  cutawayGroups.push(roofCutawayGroup);
  root.add(roofCutawayGroup);

  return root;
}

// ------------------------------------------------------------
// MẪU 1: NHÀ 1 TẦNG (GARDEN BUNGALOW)
// ------------------------------------------------------------
function buildSingleStoryHouse() {
  const root = new THREE.Group();
  root.add(createBasePlot(26, 24));

  const foundation = makeBox(11.5, 0.45, 8.5, MATERIALS.stoneWall, -1.0, 0.35, -0.5);
  const woodDeck = makeBox(7.5, 0.25, 4.2, MATERIALS.deckWood, -0.5, 0.28, 5.2);
  const interiorFloor = makeBox(10.8, 0.08, 7.8, MATERIALS.interiorFloor, -1.0, 0.6, -0.5);
  root.add(foundation, woodDeck, interiorFloor);

  const walls = new THREE.Group();
  walls.add(makeBox(11.0, 3.2, 0.3, MATERIALS.whiteWall, -1.0, 2.15, -4.4));
  walls.add(makeBox(0.3, 3.2, 8.0, MATERIALS.whiteWall, -6.35, 2.15, -0.5));
  walls.add(makeBox(0.3, 3.2, 8.0, MATERIALS.whiteWall, 4.35, 2.15, -0.5));
  walls.add(makeBox(3.4, 3.2, 0.3, MATERIALS.creamWall, -4.8, 2.15, 3.4));
  walls.add(makeBox(2.6, 3.2, 0.3, MATERIALS.stoneWall, 3.2, 2.15, 3.4));
  walls.add(makeBox(0.2, 3.0, 3.6, MATERIALS.whiteWall, -1.2, 2.05, -2.5));
  walls.add(makeBox(4.0, 3.0, 0.2, MATERIALS.whiteWall, 2.1, 2.05, -0.5));
  root.add(walls);

  // Cửa kính mở lối chính ở giữa để Goku đi thẳng từ hiên gỗ vào phòng khách
  const frontGlassLeft = makeBox(1.6, 2.7, 0.14, MATERIALS.windowLit, -2.2, 2.0, 3.4);
  const frontGlassRight = makeBox(1.6, 2.7, 0.14, MATERIALS.windowLit, 1.0, 2.0, 3.4);
  const frameTop = makeBox(5.0, 0.2, 0.36, MATERIALS.darkWood, -0.6, 3.45, 3.4);
  const sideWindow = makeBox(0.16, 1.8, 3.2, MATERIALS.windowLit, 4.36, 2.2, 0.2);
  const bedroomWindow = makeBox(2.0, 1.5, 0.16, MATERIALS.windowLit, -4.8, 2.2, 3.42);
  root.add(frontGlassLeft, frontGlassRight, frameTop, sideWindow, bedroomWindow);

  root.add(createInteriorFurniture(-1.0, 0.65, -0.5));

  [-3.2, 1.8].forEach((cx) => {
    root.add(makeBox(0.28, 3.1, 0.28, MATERIALS.wood, cx, 2.1, 5.2));
  });

  const carportFloor = makeBox(4.5, 0.12, 8.5, MATERIALS.pathway, -8.8, 0.2, 1.5);
  const carportPillar1 = makeBox(0.25, 2.8, 0.25, MATERIALS.darkWall, -10.6, 1.55, -1.5);
  const carportPillar2 = makeBox(0.25, 2.8, 0.25, MATERIALS.darkWall, -10.6, 1.55, 3.2);
  root.add(carportFloor, carportPillar1, carportPillar2);
  root.add(createCar(-8.8, 1.2, 0, 0x0284c7));

  const poolBorder = makeBox(6.2, 0.32, 4.4, MATERIALS.whiteWall, 6.2, 0.26, 5.4);
  const poolWater = makeBox(5.6, 0.22, 3.8, MATERIALS.water, 6.2, 0.36, 5.4, false);
  animatedWaterMeshes.push(poolWater);
  root.add(poolBorder, poolWater);

  root.add(makeBox(0.8, 0.25, 1.8, MATERIALS.whiteWall, 2.2, 0.5, 5.5));
  root.add(makeBox(0.8, 0.25, 1.8, MATERIALS.whiteWall, 1.0, 0.5, 5.5));

  for (let i = 0; i < 4; i++) {
    root.add(makeBox(1.5, 0.1, 0.8, MATERIALS.pathway, -0.6, 0.18, 7.8 + i * 1.1, false));
  }

  const roofGroup = new THREE.Group();
  const mainRoof = createGableRoof(12.2, 9.4, 2.4, MATERIALS.roofModern);
  mainRoof.rotation.y = Math.PI / 2;
  mainRoof.position.set(-1.0, 3.75, -0.5);
  roofGroup.add(mainRoof);

  const porchRoof = makeBox(6.2, 0.25, 2.8, MATERIALS.roofModern, -0.6, 3.65, 4.4);
  const carportRoof = makeBox(4.8, 0.22, 5.8, MATERIALS.roofModern, -8.7, 3.0, 0.8);
  roofGroup.add(porchRoof, carportRoof);

  roofGroup.userData.baseY = 0;
  cutawayGroups.push(roofGroup);
  root.add(roofGroup);

  root.add(createTree(9.5, -5.5, 1.2));
  root.add(createTree(-10.2, -6.5, 1.0));
  root.add(createTree(9.8, 1.0, 0.85));

  root.add(createNightLight(-0.6, 3.1, 4.5, 0xffb74d, 2.2, 14));
  root.add(createNightLight(6.2, 1.2, 5.4, 0x38bdf8, 1.6, 10));

  return root;
}

// ------------------------------------------------------------
// MẪU 2: NHÀ 2 TẦNG (LUXURY L-SHAPED MODERN VILLA)
// ------------------------------------------------------------
function buildTwoStoryHouse() {
  const root = new THREE.Group();
  root.add(createBasePlot(28, 26));

  const f1Floor = makeBox(13.0, 0.4, 9.5, MATERIALS.stoneWall, 0, 0.35, -1.0);
  const f1Interior = makeBox(12.4, 0.08, 8.8, MATERIALS.interiorFloor, 0, 0.58, -1.0);
  root.add(f1Floor, f1Interior);

  root.add(makeBox(12.6, 3.4, 0.3, MATERIALS.whiteWall, 0, 2.25, -5.5));
  root.add(makeBox(0.3, 3.4, 9.0, MATERIALS.whiteWall, -6.15, 2.25, -1.0));
  root.add(makeBox(0.3, 3.4, 9.0, MATERIALS.whiteWall, 6.15, 2.25, -1.0));
  root.add(makeBox(4.8, 3.4, 0.3, MATERIALS.darkWall, 3.8, 2.25, 3.4));
  const garageDoor = makeBox(3.6, 2.6, 0.36, MATERIALS.metal, 3.8, 1.85, 3.42);
  // Cửa kính tầng 1 chừa lối cửa mở ở giữa để Goku đi vào
  const f1GlassL = makeBox(2.6, 3.0, 0.18, MATERIALS.windowLit, -4.5, 2.05, 3.4);
  const f1GlassR = makeBox(2.2, 3.0, 0.18, MATERIALS.windowLit, 0.1, 2.05, 3.4);
  root.add(garageDoor, f1GlassL, f1GlassR);

  root.add(createInteriorFurniture(-1.5, 0.62, -1.2));

  const floor2Group = new THREE.Group();
  const f2Slab = makeBox(13.4, 0.35, 10.2, MATERIALS.whiteWall, 0, 4.0, -0.6);
  const f2Interior = makeBox(8.6, 0.08, 7.6, MATERIALS.interiorFloor, -1.5, 4.2, -1.4);
  floor2Group.add(f2Slab, f2Interior);

  floor2Group.add(makeBox(9.2, 3.3, 0.3, MATERIALS.whiteWall, -1.5, 5.8, -5.2));
  floor2Group.add(makeBox(0.3, 3.3, 7.8, MATERIALS.whiteWall, -5.95, 5.8, -1.4));
  floor2Group.add(makeBox(0.3, 3.3, 7.8, MATERIALS.creamWall, 2.95, 5.8, -1.4));
  const f2Glass = makeBox(8.4, 2.9, 0.18, MATERIALS.windowLit, -1.5, 5.65, 2.4);
  floor2Group.add(f2Glass);

  for (let i = 0; i < 12; i++) {
    const slat = makeBox(0.12, 3.2, 0.45, MATERIALS.wood, -5.4 + i * 0.32, 5.8, 2.65);
    floor2Group.add(slat);
  }

  const balconyFrontRail = makeBox(12.8, 1.05, 0.1, MATERIALS.glass, 0, 4.7, 4.35);
  const balconyRightRail = makeBox(0.1, 1.05, 9.6, MATERIALS.glass, 6.45, 4.7, -0.4);
  const handrailTop = makeBox(12.9, 0.08, 0.16, MATERIALS.darkWall, 0, 5.25, 4.35);
  floor2Group.add(balconyFrontRail, balconyRightRail, handrailTop);

  floor2Group.add(createInteriorFurniture(-1.5, 4.25, -1.4));
  root.add(floor2Group);

  const roofGroup = new THREE.Group();
  const topRoofSlab = makeBox(10.6, 0.45, 9.2, MATERIALS.roofModern, -1.2, 7.65, -1.1);
  const roofTrim = makeBox(11.0, 0.25, 9.6, MATERIALS.whiteWall, -1.2, 7.9, -1.1);
  const skylight = makeBox(3.2, 0.25, 2.2, MATERIALS.glass, -1.2, 8.05, -1.1);
  roofGroup.add(topRoofSlab, roofTrim, skylight);
  roofGroup.userData.baseY = 0;
  cutawayGroups.push(roofGroup);
  root.add(roofGroup);

  const driveway = makeBox(4.2, 0.1, 8.2, MATERIALS.pathway, 3.8, 0.18, 7.8, false);
  root.add(driveway);
  root.add(createCar(3.8, 7.5, 0, 0xf59e0b));

  const pondBorder = makeBox(6.5, 0.3, 3.8, MATERIALS.deckWood, -2.5, 0.25, 6.8);
  const pondWater = makeBox(5.8, 0.22, 3.2, MATERIALS.water, -2.5, 0.34, 6.8, false);
  animatedWaterMeshes.push(pondWater);
  root.add(pondBorder, pondWater);

  root.add(createTree(-10.2, 5.2, 1.25));
  root.add(createTree(-10.5, -5.5, 1.1));
  root.add(createTree(10.2, -4.5, 1.2));

  root.add(createNightLight(-1.5, 6.8, 3.6, 0xffb74d, 2.4, 16));
  root.add(createNightLight(-2.2, 3.2, 4.5, 0xffb74d, 2.0, 14));

  return root;
}

// ------------------------------------------------------------
// MẪU 3: NHÀ KIỂU NHẬT (TRADITIONAL & MODERN JAPANESE MINKA)
// ------------------------------------------------------------
function buildJapaneseHouse() {
  const root = new THREE.Group();
  root.add(createBasePlot(28, 28));

  const stonePlinth = makeBox(11.4, 0.5, 9.4, MATERIALS.stoneWall, -1.5, 0.35, -1.2);
  const engawaDeck = makeBox(12.6, 0.22, 10.6, MATERIALS.deckWood, -1.5, 0.72, -1.2);
  const tatami = makeBox(9.6, 0.08, 7.6, MATERIALS.tatamiFloor, -1.5, 0.86, -1.2);
  root.add(stonePlinth, engawaDeck, tatami);

  // Vách cửa trượt Shoji mở ở mặt trước để Goku bước vào phòng Tatami
  root.add(makeBox(9.6, 3.1, 0.2, MATERIALS.shojiMat, -1.5, 2.38, -4.9));
  root.add(makeBox(0.2, 3.1, 7.6, MATERIALS.shojiMat, -6.2, 2.38, -1.2));
  root.add(makeBox(0.2, 3.1, 7.6, MATERIALS.shojiMat, 3.2, 2.38, -1.2));
  root.add(makeBox(3.2, 3.1, 0.2, MATERIALS.shojiMat, -4.7, 2.38, 2.5));
  root.add(makeBox(3.2, 3.1, 0.2, MATERIALS.shojiMat, 1.7, 2.38, 2.5));
  // Bàn trà thấp kiểu Nhật (Chabudai) giữa phòng Tatami
  root.add(makeBox(2.2, 0.35, 1.4, MATERIALS.darkWood, -1.5, 1.08, -1.2));

  const pillarCoords = [
    [-7.4, 3.8], [-3.5, 3.8], [0.5, 3.8], [4.4, 3.8],
    [-7.4, -6.2], [4.4, -6.2], [-7.4, -1.2], [4.4, -1.2]
  ];
  pillarCoords.forEach(([px, pz]) => {
    root.add(makeBox(0.24, 3.2, 0.24, MATERIALS.darkWood, px, 2.4, pz));
  });

  root.add(makeBox(2.4, 0.25, 0.6, MATERIALS.wood, -1.5, 0.3, 4.3));
  root.add(makeBox(2.4, 0.48, 0.6, MATERIALS.wood, -1.5, 0.42, 3.9));

  const roofGroup = new THREE.Group();
  const lowerEave = new THREE.Mesh(
    new THREE.ConeGeometry(9.4, 1.8, 4),
    MATERIALS.roofTileJp
  );
  lowerEave.rotation.y = Math.PI / 4;
  lowerEave.scale.set(1.18, 1, 0.98);
  lowerEave.position.set(-1.5, 4.6, -1.2);
  lowerEave.castShadow = true;
  roofGroup.add(lowerEave);

  const upperGable = createGableRoof(7.2, 10.2, 2.1, MATERIALS.roofTileJp);
  upperGable.rotation.y = Math.PI / 2;
  upperGable.position.set(-1.5, 4.65, -1.2);
  roofGroup.add(upperGable);

  const ridgeBeam = makeBox(10.8, 0.28, 0.32, MATERIALS.darkWood, -1.5, 6.75, -1.2);
  roofGroup.add(ridgeBeam);

  roofGroup.userData.baseY = 0;
  cutawayGroups.push(roofGroup);
  root.add(roofGroup);

  const koiPondBase = makeBox(6.8, 0.25, 7.6, MATERIALS.stoneWall, 6.5, 0.2, 3.2);
  const koiWater = makeBox(6.0, 0.2, 6.8, MATERIALS.water, 6.5, 0.28, 3.2, false);
  animatedWaterMeshes.push(koiWater);
  root.add(koiPondBase, koiWater);

  const bridgeGroup = new THREE.Group();
  for (let i = -4; i <= 4; i++) {
    const t = i / 4;
    const archY = Math.cos(t * 1.1) * 0.55;
    const plank = makeBox(2.8, 0.12, 0.36, MATERIALS.redLacquer, 6.5, 0.35 + archY, 3.2 + i * 0.42);
    bridgeGroup.add(plank);
  }
  const railL = makeBox(0.12, 0.65, 3.6, MATERIALS.redLacquer, 5.2, 1.05, 3.2);
  const railR = makeBox(0.12, 0.65, 3.6, MATERIALS.redLacquer, 7.8, 1.05, 3.2);
  bridgeGroup.add(railL, railR);
  root.add(bridgeGroup);

  function createStoneLantern(lx, lz) {
    const t = new THREE.Group();
    t.add(makeBox(0.6, 0.2, 0.6, MATERIALS.stoneWall, 0, 0.2, 0));
    t.add(makeBox(0.28, 0.9, 0.28, MATERIALS.stoneWall, 0, 0.75, 0));
    t.add(makeBox(0.5, 0.42, 0.5, MATERIALS.lanternGlow, 0, 1.35, 0, false));
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.65, 0.45, 4), MATERIALS.stoneWall);
    cap.rotation.y = Math.PI / 4;
    cap.position.y = 1.75;
    t.add(cap);
    t.position.set(lx, 0.15, lz);
    return t;
  }
  root.add(createStoneLantern(1.8, 6.2));
  root.add(createStoneLantern(-4.2, 6.2));

  const gateGroup = new THREE.Group();
  gateGroup.add(makeBox(0.32, 3.2, 0.32, MATERIALS.darkWood, -3.2, 1.7, 9.5));
  gateGroup.add(makeBox(0.32, 3.2, 0.32, MATERIALS.darkWood, 0.2, 1.7, 9.5));
  gateGroup.add(makeBox(4.6, 0.35, 0.65, MATERIALS.roofTileJp, -1.5, 3.35, 9.5));
  root.add(gateGroup);

  root.add(createTree(-8.2, 5.5, 1.45, true));
  root.add(createTree(9.2, -5.2, 1.25, true));

  for (let b = 0; b < 9; b++) {
    const bx = -9.5 + (b % 3) * 0.7;
    const bz = -6.5 + Math.floor(b / 3) * 0.7;
    const stalk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.1, 4.8, 8),
      MATERIALS.bambooGreen
    );
    stalk.position.set(bx, 2.5, bz);
    stalk.castShadow = true;
    root.add(stalk);
  }

  root.add(createNightLight(-1.5, 2.4, 3.6, 0xffedd5, 2.4, 15));
  root.add(createNightLight(1.8, 1.8, 6.2, 0xf59e0b, 1.8, 10));

  return root;
}

// ------------------------------------------------------------
// MẪU 4: NHÀ CHUNG CƯ (8-STORY HIGH-RISE APARTMENT TOWER)
// ------------------------------------------------------------
function buildApartmentComplex() {
  const root = new THREE.Group();
  root.add(createBasePlot(34, 32));

  const plaza = makeBox(24, 0.15, 22, MATERIALS.pathway, -2.0, 0.18, 0, false);
  const parkingLot = makeBox(7.5, 0.16, 16, MATERIALS.asphalt, 10.5, 0.19, 1.5, false);
  root.add(plaza, parkingLot);

  root.add(createCar(10.5, -3.5, Math.PI / 2, 0xef4444));
  root.add(createCar(10.5, 0.5, Math.PI / 2, 0x3b82f6));
  root.add(createCar(10.5, 4.5, Math.PI / 2, 0x10b981));

  const towerX = -2.5;
  const towerZ = -1.5;

  const podium = makeBox(13.6, 3.2, 10.4, MATERIALS.darkWall, towerX, 1.75, towerZ);
  const lobbyGlass = makeBox(12.8, 2.8, 10.6, MATERIALS.windowLit, towerX, 1.65, towerZ);
  const canopy = makeBox(5.6, 0.28, 3.2, MATERIALS.roofModern, towerX, 3.2, towerZ + 5.8);
  root.add(podium, lobbyGlass, canopy);

  const numFloors = 7;
  const floorHeight = 2.25;
  const startY = 3.4;

  for (let f = 0; f < numFloors; f++) {
    const fy = startY + f * floorHeight;
    root.add(makeBox(13.4, 0.25, 10.2, MATERIALS.whiteWall, towerX, fy, towerZ));
    root.add(makeBox(12.8, floorHeight - 0.25, 9.6, MATERIALS.whiteWall, towerX, fy + floorHeight / 2, towerZ));

    for (let col = -2; col <= 2; col++) {
      const wx = towerX + col * 2.3;
      const isWarmLit = (f + col) % 2 === 0;
      const winMat = isWarmLit ? MATERIALS.windowLit : MATERIALS.glass;
      root.add(makeBox(1.6, 1.5, 9.8, winMat, wx, fy + 1.1, towerZ));

      if (col !== 0) {
        const balSlab = makeBox(1.9, 0.16, 1.2, MATERIALS.whiteWall, wx, fy + 0.1, towerZ + 5.1);
        const balGlass = makeBox(1.85, 0.75, 0.08, MATERIALS.glass, wx, fy + 0.55, towerZ + 5.65);
        root.add(balSlab, balGlass);
      }
    }
  }

  const topY = startY + numFloors * floorHeight;
  const roofDeck = makeBox(13.8, 0.35, 10.6, MATERIALS.whiteWall, towerX, topY, towerZ);
  const penthouseCore = makeBox(8.4, 2.4, 6.2, MATERIALS.darkWall, towerX - 1.2, topY + 1.35, towerZ - 0.8);
  const penthouseGlass = makeBox(8.0, 1.9, 6.4, MATERIALS.windowLit, towerX - 1.2, topY + 1.3, towerZ - 0.8);
  const skyPool = makeBox(3.4, 0.3, 6.4, MATERIALS.water, towerX + 4.4, topY + 0.28, towerZ, false);
  animatedWaterMeshes.push(skyPool);
  // Nội thất tầng Penthouse để Goku đi vào khám phá
  root.add(createInteriorFurniture(towerX - 1.2, topY + 0.25, towerZ - 0.8));
  root.add(roofDeck, penthouseCore, penthouseGlass, skyPool);

  const roofGroup = new THREE.Group();
  const penthouseRoof = makeBox(9.2, 0.3, 7.0, MATERIALS.roofModern, towerX - 1.2, topY + 2.65, towerZ - 0.8);
  roofGroup.add(penthouseRoof);
  roofGroup.userData.baseY = 0;
  cutawayGroups.push(roofGroup);
  root.add(roofGroup);

  root.add(createTree(-11.5, 7.5, 1.2));
  root.add(createTree(5.2, 8.2, 1.15));
  root.add(createTree(-11.5, -7.5, 1.3));
  root.add(createTree(11.5, -7.8, 1.1));

  root.add(createNightLight(towerX, 3.0, towerZ + 6.5, 0xffb74d, 2.6, 18));
  root.add(createNightLight(towerX, 14.0, towerZ + 6.5, 0x38bdf8, 2.2, 22));

  return root;
}

// ============================================================
// 9. ĐIỀU KHIỂN DI CHUYỂN GOKU & PHÁT HIỆN ĐI VÀO TRONG NHÀ
// ============================================================
let currentHouseKey = 'hogwarts';
let currentHouseGroup = null;
let currentHotspotElements = [];
let isCutawayActive = false;
let isAutoCutawayInside = false;
let isWireframeActive = false;
let areLabelsVisible = true;
let cameraTransition = null;

// Trạng thái điều khiển Goku
let isCameraFollowingGoku = true;
let isMartialArtsPose = false;
let gokuFlightOffset = 0; // Cho phép Goku bay lên cao bằng Space
const moveKeys = {
  forward: false,
  backward: false,
  left: false,
  right: false,
  up: false,
  down: false
};

// Tính độ cao sàn (Floor Y) tại vị trí (x, z) của từng ngôi nhà để Goku bước lên bậc thềm / vào trong nhà mượt mà
function getSurfaceHeightAt(x, z, key) {
  const data = HOUSE_DATA[key];
  const box = data.interiorBox;
  const isInside = x >= box.minX && x <= box.maxX && z >= box.minZ && z <= box.maxZ;

  if (key === 'hogwarts') {
    // Trên khu vực vách núi lâu đài hoặc cầu đá Viaduct
    if (z >= -6 && z <= 6.2 && x >= -14.5 && x <= 15.5) {
      return 6.35;
    }
    return 0.35; // Bờ Hồ Đen
  }
  if (key === 'apartment') {
    if (isInside && gokuFlightOffset > 10) {
      return 19.35; // Sàn Penthouse tầng thượng
    }
    return isInside ? 0.3 : 0.22;
  }
  if (isInside) {
    return box.floorY;
  }
  // Hiên nhà (Deck / Porch)
  if (key === 'house1' && x >= -4.2 && x <= 3.2 && z >= 3.2 && z <= 7.2) {
    return 0.42;
  }
  if (key === 'japanese' && x >= -7.8 && x <= 4.8 && z >= -6.5 && z <= 4.2) {
    return 0.85;
  }
  return 0.16;
}

function checkGokuInsideStatus() {
  const pos = gokuCharacter.position;
  const box = HOUSE_DATA[currentHouseKey].interiorBox;
  const isInsideHoriz =
    pos.x >= box.minX && pos.x <= box.maxX && pos.z >= box.minZ && pos.z <= box.maxZ;

  const statusEl = document.getElementById('goku-status-text');
  if (isInsideHoriz) {
    isAutoCutawayInside = true;
    if (statusEl) {
      statusEl.textContent = '🏠 Đang ở: Bên trong nhà (Tự mở mái)';
    }
  } else {
    isAutoCutawayInside = false;
    if (statusEl) {
      statusEl.textContent = gokuFlightOffset > 0.5 ? '☁️ Đang bay trên không trung' : '📍 Đang ở: Xung quanh nhà';
    }
  }
}

function teleportGoku(mode) {
  const data = HOUSE_DATA[currentHouseKey];
  const spawn = mode === 'inside' ? data.gokuSpawnInside : data.gokuSpawnOutside;
  const [sx, sy, sz] = spawn.pos;

  if (currentHouseKey === 'apartment' && mode === 'inside') {
    gokuFlightOffset = 19.05;
  } else {
    gokuFlightOffset = 0;
  }

  gokuCharacter.position.set(sx, sy, sz);
  gokuCharacter.rotation.y = spawn.rotY;
  checkGokuInsideStatus();

  // Di chuyển camera đến góc nhìn theo sát Goku
  const camOffset = mode === 'inside' ? [sx + 3.5, sy + 5.5, sz + 6.5] : [sx + 4.5, sy + 4.5, sz + 8.5];
  animateCameraTo(camOffset, [sx, sy + 1.1, sz]);
}

// Cập nhật chuyển động & hoạt ảnh khớp xương của Goku mỗi khung hình
const forwardVec = new THREE.Vector3();
const rightVec = new THREE.Vector3();
const moveVec = new THREE.Vector3();

function updateGokuMovementAndAnimation(elapsed) {
  const parts = gokuCharacter.userData;
  const isMovingHoriz = moveKeys.forward || moveKeys.backward || moveKeys.left || moveKeys.right;

  // 1. Di chuyển theo hướng góc nhìn hiện tại của Camera
  if (isMovingHoriz || moveKeys.up || moveKeys.down) {
    cameraTransition = null; // Hủy chuyển động camera tự động nếu người dùng điều khiển Goku

    camera.getWorldDirection(forwardVec);
    forwardVec.y = 0;
    forwardVec.normalize();
    rightVec.crossVectors(forwardVec, camera.up).normalize();

    moveVec.set(0, 0, 0);
    if (moveKeys.forward) moveVec.add(forwardVec);
    if (moveKeys.backward) moveVec.sub(forwardVec);
    if (moveKeys.right) moveVec.add(rightVec);
    if (moveKeys.left) moveVec.sub(rightVec);

    const oldPos = gokuCharacter.position.clone();
    const speed = gokuFlightOffset > 0.5 ? 0.19 : 0.13;

    if (moveVec.lengthSq() > 0) {
      moveVec.normalize().multiplyScalar(speed);
      gokuCharacter.position.x = THREE.MathUtils.clamp(gokuCharacter.position.x + moveVec.x, -21, 21);
      gokuCharacter.position.z = THREE.MathUtils.clamp(gokuCharacter.position.z + moveVec.z, -16, 18);

      // Xoay mặt Goku theo hướng di chuyển
      const targetAngle = Math.atan2(moveVec.x, moveVec.z);
      let diff = targetAngle - gokuCharacter.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      gokuCharacter.rotation.y += diff * 0.22;
    }

    // Bay lên (Space) / Hạ xuống (C)
    if (moveKeys.up) {
      gokuFlightOffset = Math.min(gokuFlightOffset + 0.14, 24);
    }
    if (moveKeys.down) {
      gokuFlightOffset = Math.max(gokuFlightOffset - 0.14, 0);
    }

    const baseFloorY = getSurfaceHeightAt(gokuCharacter.position.x, gokuCharacter.position.z, currentHouseKey);
    const targetY = baseFloorY + gokuFlightOffset;
    gokuCharacter.position.y += (targetY - gokuCharacter.position.y) * 0.25;

    // Nếu bật chế độ Camera theo Goku, dịch chuyển tâm OrbitControls đi cùng Goku
    if (isCameraFollowingGoku) {
      const delta = gokuCharacter.position.clone().sub(oldPos);
      camera.position.add(delta);
      controls.target.lerp(
        new THREE.Vector3(
          gokuCharacter.position.x,
          gokuCharacter.position.y + 1.1,
          gokuCharacter.position.z
        ),
        0.2
      );
    }

    checkGokuInsideStatus();
  } else {
    // Giữ Goku đứng êm trên mặt sàn hiện tại
    const baseFloorY = getSurfaceHeightAt(gokuCharacter.position.x, gokuCharacter.position.z, currentHouseKey);
    const targetY = baseFloorY + gokuFlightOffset;
    gokuCharacter.position.y += (targetY - gokuCharacter.position.y) * 0.18;
  }

  // 2. Hoạt ảnh khớp xương (Walking / Flying / Martial Arts Pose giống goku.jpg)
  const isFlying = gokuFlightOffset > 0.6;
  parts.kiAuraGroup.visible = isMartialArtsPose || isFlying;
  if (parts.kiAuraGroup.visible) {
    parts.kiAuraGroup.rotation.y = elapsed * 4.5;
    parts.kiAuraGroup.scale.setScalar(0.92 + Math.sin(elapsed * 8) * 0.08);
  }

  if (isMovingHoriz && !isFlying) {
    // Hoạt ảnh chạy bộ năng động của Goku
    const walkCycle = elapsed * 11;
    parts.bodyGroup.position.y = 0.84 + Math.abs(Math.sin(walkCycle)) * 0.06;
    parts.torsoGroup.rotation.x = 0.16;
    parts.torsoGroup.rotation.y = Math.sin(walkCycle) * 0.12;

    parts.leftLeg.hipPivot.rotation.x = Math.sin(walkCycle) * 0.65;
    parts.leftLeg.hipPivot.rotation.z = 0;
    parts.leftLeg.kneePivot.rotation.x = Math.max(0, -Math.sin(walkCycle) * 0.55);

    parts.rightLeg.hipPivot.rotation.x = -Math.sin(walkCycle) * 0.65;
    parts.rightLeg.hipPivot.rotation.z = 0;
    parts.rightLeg.kneePivot.rotation.x = Math.max(0, Math.sin(walkCycle) * 0.55);

    parts.leftArm.shoulderPivot.rotation.x = -Math.sin(walkCycle) * 0.6;
    parts.leftArm.shoulderPivot.rotation.z = 0.2;
    parts.leftArm.elbowPivot.rotation.x = -0.65;

    parts.rightArm.shoulderPivot.rotation.x = Math.sin(walkCycle) * 0.6;
    parts.rightArm.shoulderPivot.rotation.z = -0.2;
    parts.rightArm.elbowPivot.rotation.x = -0.65;

    parts.beltTails.rotation.z = Math.sin(walkCycle) * 0.25;
  } else if (isFlying) {
    // Tư thế Vũ Không Thuật (Bay lơ lửng trên không)
    parts.bodyGroup.position.y = 0.88 + Math.sin(elapsed * 4) * 0.06;
    parts.torsoGroup.rotation.x = isMovingHoriz ? 0.38 : 0.1;
    parts.torsoGroup.rotation.y = 0;

    parts.leftLeg.hipPivot.rotation.set(-0.25, 0, 0.12);
    parts.leftLeg.kneePivot.rotation.x = 0.45;
    parts.rightLeg.hipPivot.rotation.set(0.15, 0, -0.12);
    parts.rightLeg.kneePivot.rotation.x = 0.25;

    parts.leftArm.shoulderPivot.rotation.set(-0.35, 0, 0.35);
    parts.leftArm.elbowPivot.rotation.x = -0.85;
    parts.rightArm.shoulderPivot.rotation.set(-0.35, 0, -0.35);
    parts.rightArm.elbowPivot.rotation.x = -0.85;
  } else if (isMartialArtsPose) {
    // TƯ THẾ ĐỨNG TẤN VÕ THUẬT GIỐNG HỆT HÌNH goku.jpg
    parts.bodyGroup.position.y = 0.72 + Math.sin(elapsed * 3.5) * 0.018;
    parts.torsoGroup.rotation.set(0.12, -0.28, 0);
    parts.headGroup.rotation.y = 0.24;

    // Hai chân mở rộng đứng tấn (Horse Stance)
    parts.leftLeg.hipPivot.rotation.set(-0.42, 0.2, 0.48);
    parts.leftLeg.kneePivot.rotation.x = 0.52;
    parts.rightLeg.hipPivot.rotation.set(-0.38, -0.2, -0.48);
    parts.rightLeg.kneePivot.rotation.x = 0.48;

    // Tay trái thủ trước ngực, tay phải đưa sang ngang giống goku.jpg
    parts.leftArm.shoulderPivot.rotation.set(-0.55, 0.35, 0.55);
    parts.leftArm.elbowPivot.rotation.x = -0.75;
    parts.rightArm.shoulderPivot.rotation.set(-0.75, -0.25, -0.35);
    parts.rightArm.elbowPivot.rotation.x = -1.15;

    parts.beltTails.rotation.z = Math.sin(elapsed * 5) * 0.12;
  } else {
    // Tư thế đứng nghỉ tự nhiên (Idle)
    parts.bodyGroup.position.y = 0.85 + Math.sin(elapsed * 2.5) * 0.015;
    parts.torsoGroup.rotation.set(0, 0, 0);
    parts.headGroup.rotation.y = Math.sin(elapsed * 0.8) * 0.08;

    parts.leftLeg.hipPivot.rotation.set(0, 0, 0.06);
    parts.leftLeg.kneePivot.rotation.x = 0;
    parts.rightLeg.hipPivot.rotation.set(0, 0, -0.06);
    parts.rightLeg.kneePivot.rotation.x = 0;

    parts.leftArm.shoulderPivot.rotation.set(0.05, 0, 0.18);
    parts.leftArm.elbowPivot.rotation.x = -0.35;
    parts.rightArm.shoulderPivot.rotation.set(0.05, 0, -0.18);
    parts.rightArm.elbowPivot.rotation.x = -0.35;

    parts.beltTails.rotation.z = Math.sin(elapsed * 2) * 0.05;
  }
}

// ============================================================
// 10. QUẢN LÝ CHUYỂN ĐỔI MÔ HÌNH, CAMERA & NHÃN HOTSPOT 3D
// ============================================================
function applyWireframeState(rootGroup, wireframe) {
  rootGroup.traverse((child) => {
    if (child.isMesh && child.material) {
      if (Array.isArray(child.material)) {
        child.material.forEach((m) => (m.wireframe = wireframe));
      } else {
        child.material.wireframe = wireframe;
      }
    }
  });
}

function animateCameraTo(targetPosArray, lookAtArray) {
  cameraTransition = {
    startPos: camera.position.clone(),
    endPos: new THREE.Vector3(...targetPosArray),
    startTarget: controls.target.clone(),
    endTarget: new THREE.Vector3(...lookAtArray),
    progress: 0
  };
}

function buildHotspotDOM(houseData) {
  labelsContainer.innerHTML = '';
  currentHotspotElements = [];

  houseData.hotspots.forEach((h) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'hotspot-label';
    el.innerHTML = `<span class="hotspot-dot"></span><span>${h.label}</span>`;
    el.addEventListener('click', () => {
      animateCameraTo(h.camPos, h.pos);
    });
    labelsContainer.appendChild(el);
    currentHotspotElements.push({
      el,
      worldPos: new THREE.Vector3(...h.pos)
    });
  });

  // Thêm nhãn tên trên đầu Goku
  labelsContainer.appendChild(gokuBadgeEl);
}

function updateSidebarDetails(key) {
  const data = HOUSE_DATA[key];
  document.getElementById('detail-title').textContent = data.title;
  document.getElementById('detail-style').textContent = data.style;
  document.getElementById('detail-desc').textContent = data.desc;
  document.getElementById('spec-area').textContent = data.area;
  document.getElementById('spec-floors').textContent = data.floors;
  document.getElementById('spec-rooms').textContent = data.rooms;
  document.getElementById('spec-size').textContent = data.size;

  const featureUl = document.getElementById('detail-features');
  featureUl.innerHTML = data.features.map((f) => `<li>${f}</li>`).join('');

  const refGallery = document.getElementById('ref-gallery');
  if (refGallery) {
    refGallery.style.display = key === 'hogwarts' ? 'flex' : 'none';
  }
}

function loadHouseModel(key) {
  currentHouseKey = key;

  if (currentHouseGroup) {
    scene.remove(currentHouseGroup);
  }
  nightPointLights.length = 0;
  animatedWaterMeshes.length = 0;
  cutawayGroups.length = 0;

  if (key === 'hogwarts') currentHouseGroup = buildHogwartsSchool();
  else if (key === 'house1') currentHouseGroup = buildSingleStoryHouse();
  else if (key === 'house2') currentHouseGroup = buildTwoStoryHouse();
  else if (key === 'japanese') currentHouseGroup = buildJapaneseHouse();
  else if (key === 'apartment') currentHouseGroup = buildApartmentComplex();

  scene.add(currentHouseGroup);

  applyWireframeState(currentHouseGroup, isWireframeActive);
  updateEnvironmentAndWeather();

  updateSidebarDetails(key);
  buildHotspotDOM(HOUSE_DATA[key]);

  // Đặt Goku ở sân trước của ngôi nhà vừa chọn
  gokuFlightOffset = 0;
  const spawn = HOUSE_DATA[key].gokuSpawnOutside;
  gokuCharacter.position.set(...spawn.pos);
  gokuCharacter.rotation.y = spawn.rotY;
  checkGokuInsideStatus();

  const { pos, target } = HOUSE_DATA[key].defaultCam;
  animateCameraTo(pos, target);
}

// ============================================================
// 11. SỰ KIỆN BÀN PHÍM, D-PAD & GIAO DIỆN NGƯỜI DÙNG
// ============================================================
const KEY_MAP = {
  KeyW: 'forward',
  ArrowUp: 'forward',
  KeyS: 'backward',
  ArrowDown: 'backward',
  KeyA: 'left',
  ArrowLeft: 'left',
  KeyD: 'right',
  ArrowRight: 'right',
  Space: 'up',
  KeyC: 'down'
};

window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyF') {
    document.getElementById('btn-goku-pose')?.click();
    return;
  }
  const action = KEY_MAP[e.code];
  if (action) {
    e.preventDefault();
    moveKeys[action] = true;
    const btn = document.querySelector(`.dpad-btn[data-move="${action}"]`);
    if (btn) btn.classList.add('pressed');
  }
});

window.addEventListener('keyup', (e) => {
  const action = KEY_MAP[e.code];
  if (action) {
    moveKeys[action] = false;
    const btn = document.querySelector(`.dpad-btn[data-move="${action}"]`);
    if (btn) btn.classList.remove('pressed');
  }
});

// Điều khiển bằng chuột / cảm ứng trên cụm D-Pad
document.querySelectorAll('.dpad-btn').forEach((btn) => {
  const dir = btn.dataset.move;
  const startMove = (e) => {
    e.preventDefault();
    moveKeys[dir] = true;
    btn.classList.add('pressed');
  };
  const stopMove = () => {
    moveKeys[dir] = false;
    btn.classList.remove('pressed');
  };
  btn.addEventListener('pointerdown', startMove);
  btn.addEventListener('pointerup', stopMove);
  btn.addEventListener('pointerleave', stopMove);
  btn.addEventListener('pointercancel', stopMove);
});

// Các nút chức năng Goku trên Sidebar
const btnFollowGoku = document.getElementById('btn-follow-goku');
btnFollowGoku.addEventListener('click', () => {
  isCameraFollowingGoku = !isCameraFollowingGoku;
  btnFollowGoku.classList.toggle('active', isCameraFollowingGoku);
  btnFollowGoku.setAttribute('aria-pressed', String(isCameraFollowingGoku));
  if (isCameraFollowingGoku) {
    const p = gokuCharacter.position;
    animateCameraTo([p.x + 4, p.y + 4.5, p.z + 8], [p.x, p.y + 1.1, p.z]);
  }
});

document.getElementById('btn-goku-inside').addEventListener('click', () => {
  teleportGoku('inside');
});

document.getElementById('btn-goku-outside').addEventListener('click', () => {
  teleportGoku('outside');
});

const btnGokuPose = document.getElementById('btn-goku-pose');
btnGokuPose.addEventListener('click', () => {
  isMartialArtsPose = !isMartialArtsPose;
  btnGokuPose.classList.toggle('active', isMartialArtsPose);
  btnGokuPose.setAttribute('aria-pressed', String(isMartialArtsPose));
});

// Chọn loại công trình
document.querySelectorAll('.house-card').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.house-card').forEach((b) => {
      b.classList.remove('active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');
    loadHouseModel(btn.dataset.house);
  });
});

// Chọn Hiệu ứng Thời tiết: Nắng / Mưa / Tuyết
document.querySelectorAll('.weather-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.weather-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    currentWeatherMode = btn.dataset.weather;
    updateEnvironmentAndWeather();
  });
});

// Chọn Thời gian: Ban ngày / Hoàng hôn / Ban đêm
document.querySelectorAll('.time-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.time-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    currentTimeMode = btn.dataset.time;
    updateEnvironmentAndWeather();
  });
});

// Mở mái xem nội thất (Cutaway)
const btnCutaway = document.getElementById('btn-cutaway');
btnCutaway.addEventListener('click', () => {
  isCutawayActive = !isCutawayActive;
  btnCutaway.classList.toggle('active', isCutawayActive);
  btnCutaway.setAttribute('aria-pressed', String(isCutawayActive));
});

// Tự động xoay 360°
const btnAutoRotate = document.getElementById('btn-autorotate');
btnAutoRotate.addEventListener('click', () => {
  controls.autoRotate = !controls.autoRotate;
  controls.autoRotateSpeed = 1.4;
  btnAutoRotate.classList.toggle('active', controls.autoRotate);
  btnAutoRotate.setAttribute('aria-pressed', String(controls.autoRotate));
});

// Ẩn / Hiện nhãn chú thích 3D
const btnLabels = document.getElementById('btn-labels');
btnLabels.addEventListener('click', () => {
  areLabelsVisible = !areLabelsVisible;
  btnLabels.classList.toggle('active', areLabelsVisible);
  btnLabels.setAttribute('aria-pressed', String(areLabelsVisible));
  labelsContainer.style.display = areLabelsVisible ? 'block' : 'none';
});

// Khung dây kỹ thuật (Wireframe)
const btnWireframe = document.getElementById('btn-wireframe');
btnWireframe.addEventListener('click', () => {
  isWireframeActive = !isWireframeActive;
  btnWireframe.classList.toggle('active', isWireframeActive);
  btnWireframe.setAttribute('aria-pressed', String(isWireframeActive));
  if (currentHouseGroup) {
    applyWireframeState(currentHouseGroup, isWireframeActive);
  }
  applyWireframeState(gokuCharacter, isWireframeActive);
});

// Góc nhìn Camera nhanh (Presets)
document.querySelectorAll('.cam-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.cam-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');

    const preset = btn.dataset.cam;
    const baseTarget = HOUSE_DATA[currentHouseKey].defaultCam.target;
    const isLarge = currentHouseKey === 'apartment' || currentHouseKey === 'hogwarts';
    const dist = isLarge ? 32 : 21;
    const height = isLarge ? 18 : 11;

    if (preset === 'iso' || preset === 'Reset') {
      const def = HOUSE_DATA[currentHouseKey].defaultCam;
      animateCameraTo(def.pos, def.target);
    } else if (preset === 'front') {
      animateCameraTo([0, height * 0.72, dist * 1.15], baseTarget);
    } else if (preset === 'side') {
      animateCameraTo([dist * 1.15, height * 0.72, 0], baseTarget);
    } else if (preset === 'top') {
      animateCameraTo([0, dist * 1.4, 4], baseTarget);
    }
  });
});

controls.addEventListener('start', () => {
  cameraTransition = null;
});

// ============================================================
// 12. RESIZE & VÒNG LẶP RENDER (ANIMATION LOOP)
// ============================================================
function handleResize() {
  const rect = canvas.parentElement.getBoundingClientRect();
  camera.aspect = rect.width / rect.height;
  camera.updateProjectionMatrix();
  renderer.setSize(rect.width, rect.height, false);
}

window.addEventListener('resize', handleResize);
handleResize();

loadHouseModel('hogwarts');

const clock = new THREE.Clock();
const tempVec = new THREE.Vector3();

function animate() {
  requestAnimationFrame(animate);

  const elapsed = clock.getElapsedTime();

  // Cập nhật nhân vật Goku di chuyển & hoạt ảnh khớp
  updateGokuMovementAndAnimation(elapsed);

  // Chuyển động camera mượt
  if (cameraTransition) {
    cameraTransition.progress += 0.045;
    const t = Math.min(cameraTransition.progress, 1);
    const ease = 1 - Math.pow(1 - t, 3);
    camera.position.lerpVectors(cameraTransition.startPos, cameraTransition.endPos, ease);
    controls.target.lerpVectors(cameraTransition.startTarget, cameraTransition.endTarget, ease);
    if (t >= 1) cameraTransition = null;
  }

  // Hiệu ứng nâng mái (Cutaway: Mở khi bấm nút HOẶC tự động mở khi Goku bước vào trong nhà)
  const shouldOpenRoof = isCutawayActive || isAutoCutawayInside;
  cutawayGroups.forEach((grp) => {
    const targetOffset = shouldOpenRoof ? 7.0 : 0;
    grp.position.y += (grp.userData.baseY + targetOffset - grp.position.y) * 0.08;
  });

  // Hiệu ứng mặt nước gợn sóng
  const waveSpeed = currentWeatherMode === 'rainy' ? 6.0 : 2.5;
  animatedWaterMeshes.forEach((waterMesh, idx) => {
    waterMesh.position.y += Math.sin(elapsed * waveSpeed + idx) * 0.0007;
  });

  // Cập nhật hạt thời tiết (Nắng / Mưa / Tuyết)
  if (currentWeatherMode === 'sunny') {
    const posArr = sunMotesGeo.attributes.position.array;
    for (let i = 0; i < sunMotesCount; i++) {
      posArr[i * 3 + 1] += Math.sin(elapsed * 1.5 + i) * 0.006;
      posArr[i * 3] += Math.cos(elapsed * 0.8 + i) * 0.004;
    }
    sunMotesGeo.attributes.position.needsUpdate = true;
  } else if (currentWeatherMode === 'rainy') {
    const posArr = rainGeo.attributes.position.array;
    for (let i = 0; i < rainCount; i++) {
      const idx = i * 6;
      posArr[idx + 1] -= 0.72;
      posArr[idx + 4] -= 0.72;
      posArr[idx] -= 0.06;
      posArr[idx + 3] -= 0.06;

      if (posArr[idx + 1] < 0) {
        const newY = 34;
        const newX = (Math.random() - 0.5) * 56;
        posArr[idx] = newX;
        posArr[idx + 1] = newY;
        posArr[idx + 3] = newX - 0.12;
        posArr[idx + 4] = newY - 1.05;
      }
    }
    rainGeo.attributes.position.needsUpdate = true;
  } else if (currentWeatherMode === 'snowy') {
    const posArr = snowGeo.attributes.position.array;
    for (let i = 0; i < snowCount; i++) {
      const idx = i * 3;
      posArr[idx + 1] -= snowSpeeds[i];
      posArr[idx] += Math.sin(elapsed * 1.2 + i) * 0.025;
      posArr[idx + 2] += Math.cos(elapsed * 1.0 + i) * 0.02;

      if (posArr[idx + 1] < 0) {
        posArr[idx + 1] = 34;
        posArr[idx] = (Math.random() - 0.5) * 56;
        posArr[idx + 2] = (Math.random() - 0.5) * 52;
      }
    }
    snowGeo.attributes.position.needsUpdate = true;
  }

  controls.update();

  // Chiếu tọa độ 3D của các Hotspot và nhãn tên Goku sang 2D
  if (areLabelsVisible) {
    const widthHalf = canvas.clientWidth / 2;
    const heightHalf = canvas.clientHeight / 2;

    currentHotspotElements.forEach(({ el, worldPos }) => {
      tempVec.copy(worldPos);
      tempVec.project(camera);

      if (tempVec.z < 1) {
        const x = tempVec.x * widthHalf + widthHalf;
        const y = -(tempVec.y * heightHalf) + heightHalf;
        el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -100%)`;
        el.style.opacity = '1';
        el.style.pointerEvents = 'auto';
      } else {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
      }
    });

    // Cập nhật vị trí nhãn trên đầu Goku
    tempVec.set(
      gokuCharacter.position.x,
      gokuCharacter.position.y + 2.15,
      gokuCharacter.position.z
    );
    tempVec.project(camera);
    if (tempVec.z < 1) {
      const gx = tempVec.x * widthHalf + widthHalf;
      const gy = -(tempVec.y * heightHalf) + heightHalf;
      gokuBadgeEl.style.transform = `translate3d(${gx}px, ${gy}px, 0) translate(-50%, -100%)`;
      gokuBadgeEl.style.opacity = '1';
    } else {
      gokuBadgeEl.style.opacity = '0';
    }
  }

  renderer.render(scene, camera);
}

animate();
})();
