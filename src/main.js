import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/* ============================================================
   Bomba centrífuga industrial 3D — funcional e interactiva
   Eje longitudinal = X · Succión a la izquierda · Motor a la derecha
   ============================================================ */

const CY = 1.6;                 // altura del eje del rotor
const container = document.getElementById('scene-container');

// ---------- Escena / cámara / renderer ----------
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0d1522);
scene.fog = new THREE.Fog(0x0d1522, 18, 42);

const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 100);
camera.position.set(8.0, 4.8, 9.2);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
container.appendChild(renderer.domElement);

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0.2, 1.5, 0);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.maxDistance = 26;
controls.minDistance = 2.2;
controls.maxPolarAngle = Math.PI * 0.55;
controls.autoRotateSpeed = 1.1;

// ---------- Luces ----------
scene.add(new THREE.HemisphereLight(0xbcd6ff, 0x1a2433, 0.7));
const key = new THREE.DirectionalLight(0xffffff, 2.2);
key.position.set(6, 10, 5);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.camera.left = -9; key.shadow.camera.right = 9;
key.shadow.camera.top = 9; key.shadow.camera.bottom = -9;
key.shadow.camera.far = 30;
key.shadow.bias = -0.0004;
scene.add(key);
const rim = new THREE.DirectionalLight(0x7dd3fc, 0.9);
rim.position.set(-7, 4, -6);
scene.add(rim);
const fill = new THREE.DirectionalLight(0xffe0b3, 0.45);
fill.position.set(-3, 3, 7);
scene.add(fill);

// ---------- Materiales ----------
const std = (color, roughness = 0.5, metalness = 0.55, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });

const MAT = {
  blue:      std(0x1f5fa8, 0.42, 0.35),
  blueDark:  std(0x174a82, 0.5, 0.35),
  casing:    std(0x2b6cb0, 0.38, 0.4),
  steel:     std(0x9fb0c0, 0.32, 0.9),
  steelDark: std(0x4b5a6a, 0.45, 0.8),
  castIron:  std(0x55626f, 0.65, 0.5),
  bronze:    std(0xc9973f, 0.3, 0.85),
  orange:    std(0xf97316, 0.55, 0.2),
  yellow:    std(0xeab308, 0.5, 0.15, { transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false }),
  black:     std(0x151a21, 0.6, 0.3),
  glass:     std(0x7dd3fc, 0.08, 0.0, { transparent: true, opacity: 0.26, side: THREE.DoubleSide, depthWrite: false }),
  amber:     std(0xf59e0b, 0.25, 0.1, { emissive: 0x92400e, emissiveIntensity: 0.7 }),
  darkHole:  std(0x05080c, 0.9, 0.1),
};

// ---------- Geometrías orientadas ----------
function cylX(r1, r2, len, seg = 36, open = false) {
  const g = new THREE.CylinderGeometry(r1, r2, len, seg, 1, open);
  g.rotateZ(Math.PI / 2);
  return g;
}
const cylY = (r1, r2, len, seg = 32, open = false) => new THREE.CylinderGeometry(r1, r2, len, seg, 1, open);
function cylZ(r1, r2, len, seg = 32) {
  const g = new THREE.CylinderGeometry(r1, r2, len, seg);
  g.rotateX(Math.PI / 2);
  return g;
}

// ---------- Texturas canvas ----------
function hazardTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64;
  const x = c.getContext('2d');
  x.fillStyle = '#eab308'; x.fillRect(0, 0, 256, 64);
  x.fillStyle = '#111827';
  for (let i = -64; i < 256; i += 64) {
    x.beginPath(); x.moveTo(i, 64); x.lineTo(i + 28, 0); x.lineTo(i + 56, 0); x.lineTo(i + 28, 64); x.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping; t.repeat.x = 6; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function nameplateTexture(title, line1, line2, line3) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256;
  const x = c.getContext('2d');
  x.fillStyle = '#0f172a'; x.fillRect(0, 0, 512, 256);
  x.strokeStyle = '#38bdf8'; x.lineWidth = 8; x.strokeRect(10, 10, 492, 236);
  x.textAlign = 'center';
  x.fillStyle = '#e2e8f0'; x.font = 'bold 46px system-ui, sans-serif';
  x.fillText(title, 256, 72);
  x.font = '32px system-ui, sans-serif'; x.fillStyle = '#7dd3fc';
  x.fillText(line1, 256, 128);
  x.fillStyle = '#cbd5e1'; x.font = '28px system-ui, sans-serif';
  x.fillText(line2, 256, 178);
  x.fillText(line3, 256, 222);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ---------- Helpers de construcción ----------
const pumpGroup = new THREE.Group();
scene.add(pumpGroup);
const explodables = [];   // {obj, base, dir}
const casingMeshes = [];  // para el modo rayos X
const ejeMeshes = [];
const acopleMeshes = [];
const baseSegmentMeshes = []; // segmentos de bancada por activo (pestañas)
const rotatingAssemblies = []; // wrappers que giran sobre el eje X

function makeAssembly(dir, atCenterline = false, assetMode = 'pump') {
  const g = new THREE.Group();
  g.userData.assetMode = assetMode; // 'pump' | 'motor' | 'both' — controla la visibilidad por pestaña
  g.position.set(0, atCenterline ? CY : 0, 0);
  explodables.push({ obj: g, base: g.position.clone(), dir: new THREE.Vector3(...dir) });
  pumpGroup.add(g);
  return g;
}
function addMesh(parent, geo, mat, x, y, z, partId) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  if (partId) m.userData.partId = partId;
  parent.add(m);
  return m;
}
function boltCircleX(parent, cx, radius, count, mat, partId, boltR = 0.045, boltLen = 0.2, cy = CY) {
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    addMesh(parent, cylX(boltR, boltR, boltLen, 10), mat,
      cx, cy + Math.cos(a) * radius, Math.sin(a) * radius, partId);
  }
}
function boltCircleY(parent, cx, cz, cyTop, radius, count, mat, partId) {
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    addMesh(parent, cylY(0.045, 0.045, 0.2, 10), mat,
      cx + Math.cos(a) * radius, cyTop, cz + Math.sin(a) * radius, partId);
  }
}

/* ================= SUCCIÓN (izquierda, axial en X) ================= */
const suctionGroup = makeAssembly([-2.0, 0, 0]);
{
  addMesh(suctionGroup, cylX(0.42, 0.42, 0.85), MAT.blue, -2.75, CY, 0, 'succion');
  addMesh(suctionGroup, cylX(0.64, 0.64, 0.12), MAT.steelDark, -3.2, CY, 0, 'succion');
  boltCircleX(suctionGroup, -3.28, 0.52, 8, MAT.steel, 'succion');
  // Spool transparente de demostración del flujo
  const spool = addMesh(suctionGroup, cylX(0.4, 0.4, 1.1, 36, true), MAT.glass, -3.85, CY, 0, 'succion');
  spool.castShadow = false;
  addMesh(suctionGroup, cylX(0.62, 0.62, 0.12), MAT.steelDark, -4.45, CY, 0, 'succion');
  addMesh(suctionGroup, cylX(0.34, 0.34, 0.04), MAT.darkHole, -4.52, CY, 0, 'succion');
  boltCircleX(suctionGroup, -4.53, 0.5, 8, MAT.steel, 'succion');
}

/* ================= CARCASA VOLUTA ================= */
const casingGroup = makeAssembly([-1.35, 0, 0]);
{
  const body = addMesh(casingGroup, cylX(1.05, 1.05, 0.95, 48), MAT.casing, -1.9, CY, 0, 'carcasa');
  casingMeshes.push(body);
  const ringGeo = new THREE.TorusGeometry(0.88, 0.13, 14, 48); ringGeo.rotateY(Math.PI / 2);
  const ring = addMesh(casingGroup, ringGeo, MAT.casing, -2.34, CY, 0, 'carcasa');
  casingMeshes.push(ring);
  const back = addMesh(casingGroup, cylX(0.82, 0.82, 0.1), MAT.casing, -1.4, CY, 0, 'carcasa');
  casingMeshes.push(back);
  // Patas de la carcasa
  for (const zs of [-1, 1]) {
    addMesh(casingGroup, new THREE.BoxGeometry(0.5, 0.8, 0.18), MAT.casing, -1.9, 0.72, zs * 0.55, 'carcasa');
    addMesh(casingGroup, new THREE.BoxGeometry(0.7, 0.12, 0.34), MAT.steelDark, -1.9, 0.4, zs * 0.55, 'carcasa');
    addMesh(casingGroup, cylY(0.05, 0.05, 0.14, 6), MAT.steel, -2.12, 0.5, zs * 0.55, 'carcasa');
    addMesh(casingGroup, cylY(0.05, 0.05, 0.14, 6), MAT.steel, -1.68, 0.5, zs * 0.55, 'carcasa');
  }
  // Tapón de cebado superior
  addMesh(casingGroup, cylY(0.07, 0.07, 0.16, 6), MAT.steel, -2.3, CY + 1.02, 0.3, 'carcasa');
  // Placa de características de la bomba ACT-014 sobre una base en el frente de la voluta
  addMesh(casingGroup, new THREE.BoxGeometry(1.02, 0.54, 0.05), MAT.steelDark, -1.9, CY - 0.28, 1.0, 'carcasa');
  const pumpPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.96, 0.48),
    new THREE.MeshStandardMaterial({ map: nameplateTexture('BOMBA ACT-014', 'Q 125 m³/h · H 45 m', 'DN80 × DN50 · PN16', 'COD. ACT-014'), roughness: 0.4, metalness: 0.5 })
  );
  pumpPlate.position.set(-1.9, CY - 0.28, 1.035);
  pumpPlate.userData.partId = 'carcasa';
  casingGroup.add(pumpPlate);
}

/* ================= DESCARGA (tangencial, vertical) ================= */
const dischargeGroup = makeAssembly([0, 1.0, 0]);
{
  addMesh(dischargeGroup, cylY(0.55, 0.42, 0.55), MAT.blue, -1.45, 2.55, 0, 'descarga'); // cono transición
  addMesh(dischargeGroup, cylY(0.38, 0.38, 0.7), MAT.blue, -1.45, 3.05, 0, 'descarga');
  addMesh(dischargeGroup, cylY(0.6, 0.6, 0.12), MAT.steelDark, -1.45, 3.45, 0, 'descarga');
  boltCircleY(dischargeGroup, -1.45, 0, 3.55, 0.48, 4, MAT.steel, 'descarga'); // DN50 PN16: 4 pernos (ref. EN 1092)
  const spool = addMesh(dischargeGroup, cylY(0.36, 0.36, 0.95, 36, true), MAT.glass, -1.45, 3.95, 0, 'descarga');
  spool.castShadow = false;
  addMesh(dischargeGroup, cylY(0.58, 0.58, 0.12), MAT.steelDark, -1.45, 4.48, 0, 'descarga');
  addMesh(dischargeGroup, cylY(0.3, 0.3, 0.04), MAT.darkHole, -1.45, 4.55, 0, 'descarga');
}

/* ================= RODETE + EJE (rotan) ================= */
const impellerAssembly = makeAssembly([-0.55, 0, 0], true);
const impellerRot = new THREE.Group();
impellerAssembly.add(impellerRot);
rotatingAssemblies.push(impellerRot);
{
  addMesh(impellerRot, cylX(0.82, 0.82, 0.09), MAT.bronze, -1.68, 0, 0, 'rodete'); // disco posterior
  // Álabes curvos hacia atrás
  for (let i = 0; i < 6; i++) {
    const pivot = new THREE.Group();
    pivot.position.set(-1.92, 0, 0);
    pivot.rotation.x = (i / 6) * Math.PI * 2;
    impellerRot.add(pivot);
    const blade = addMesh(pivot, new THREE.BoxGeometry(0.32, 0.55, 0.07), MAT.bronze, 0, 0.52, 0, 'rodete');
    blade.rotation.y = -0.5;
  }
  addMesh(impellerRot, cylX(0.23, 0.23, 0.55), MAT.bronze, -1.9, 0, 0, 'rodete'); // cubo
  // Cubierta delantera anular (ojo amplio para ver los álabes en el modelo)
  const ringGeo = new THREE.RingGeometry(0.52, 0.82, 48); ringGeo.rotateY(Math.PI / 2);
  const front = new THREE.Mesh(ringGeo, std(0xc9973f, 0.3, 0.85, { side: THREE.DoubleSide }));
  front.position.set(-2.16, 0, 0); front.castShadow = true;
  front.userData.partId = 'rodete';
  impellerRot.add(front);
  addMesh(impellerRot, cylX(0.54, 0.54, 0.2, 36, true), std(0xc9973f, 0.3, 0.85, { side: THREE.DoubleSide }), -2.2, 0, 0, 'rodete');
  // Punta de eje hacia el sello
  ejeMeshes.push(addMesh(impellerRot, cylX(0.14, 0.14, 0.85), MAT.steel, -1.3, 0, 0, 'eje'));
}

/* ================= SELLO MECÁNICO ================= */
const sealGroup = makeAssembly([-0.1, 0, 0]);
{
  addMesh(sealGroup, cylX(0.4, 0.4, 0.22), MAT.steelDark, -1.28, CY, 0, 'sello');
  addMesh(sealGroup, cylX(0.29, 0.29, 0.3), MAT.castIron, -1.08, CY, 0, 'sello');
  boltCircleX(sealGroup, -1.36, 0.33, 4, MAT.steel, 'sello', 0.04, 0.16);
  addMesh(sealGroup, cylY(0.045, 0.045, 0.35, 10), MAT.steel, -1.15, CY + 0.42, 0, 'sello'); // línea de flush
}

/* ================= RODAMIENTO ================= */
const bearingGroup = makeAssembly([0.8, 0, 0]);
{
  addMesh(bearingGroup, cylX(0.48, 0.48, 1.05, 40), MAT.castIron, -0.32, CY, 0, 'rodamiento');
  addMesh(bearingGroup, cylX(0.53, 0.53, 0.08), MAT.steelDark, -0.82, CY, 0, 'rodamiento');
  addMesh(bearingGroup, cylX(0.53, 0.53, 0.08), MAT.steelDark, 0.18, CY, 0, 'rodamiento');
  for (const fx of [-0.66, -0.32, 0.02]) {
    const finGeo = new THREE.TorusGeometry(0.52, 0.045, 10, 40); finGeo.rotateY(Math.PI / 2);
    addMesh(bearingGroup, finGeo, MAT.castIron, fx, CY, 0, 'rodamiento');
  }
  addMesh(bearingGroup, new THREE.BoxGeometry(0.75, 0.95, 0.85), MAT.castIron, -0.32, 0.82, 0, 'rodamiento');
  addMesh(bearingGroup, new THREE.BoxGeometry(1.05, 0.12, 1.15), MAT.steelDark, -0.32, 0.4, 0, 'rodamiento');
  addMesh(bearingGroup, cylY(0.09, 0.09, 0.18, 12), MAT.steel, -0.32, CY + 0.55, 0, 'rodamiento'); // copilla de aceite
  const cup = addMesh(bearingGroup, new THREE.SphereGeometry(0.12, 18, 14), MAT.amber, -0.32, CY + 0.72, 0, 'rodamiento');
  cup.scale.y = 0.85;
  addMesh(bearingGroup, cylZ(0.13, 0.13, 0.07, 24), MAT.amber, -0.32, CY - 0.18, 0.47, 'rodamiento'); // visor de aceite
}

/* ================= EJE INTERMEDIO + ACOPLE (rotan) ================= */
const couplingAssembly = makeAssembly([1.35, 0, 0], true, 'both');
const couplingRot = new THREE.Group();
couplingAssembly.add(couplingRot);
rotatingAssemblies.push(couplingRot);
{
  ejeMeshes.push(addMesh(couplingRot, cylX(0.13, 0.13, 2.1), MAT.steel, 0.05, 0, 0, 'eje'));
  acopleMeshes.push(addMesh(couplingRot, cylX(0.34, 0.34, 0.18), MAT.steelDark, 0.58, 0, 0, 'acople'));
  acopleMeshes.push(addMesh(couplingRot, cylX(0.27, 0.27, 0.24), MAT.orange, 0.82, 0, 0, 'acople')); // estrella elastomérica
  acopleMeshes.push(addMesh(couplingRot, cylX(0.34, 0.34, 0.18), MAT.steelDark, 1.08, 0, 0, 'acople'));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    acopleMeshes.push(addMesh(couplingRot, cylX(0.04, 0.04, 0.72, 10), MAT.steel,
      0.83, Math.cos(a) * 0.24, Math.sin(a) * 0.24, 'acople'));
  }
}

/* ================= PROTECCIÓN DEL ACOPLE ================= */
const guardGroup = makeAssembly([0, 0.85, 0]);
{
  const shellGeo = new THREE.CylinderGeometry(0.52, 0.52, 1.3, 28, 1, true, 0, Math.PI);
  shellGeo.rotateZ(Math.PI / 2); // media carcasa superior sobre el eje X
  const shell = addMesh(guardGroup, shellGeo, MAT.yellow, 0.83, CY, 0, 'guardia');
  shell.castShadow = false;
  for (const lx of [0.32, 1.34]) for (const zs of [-1, 1]) {
    addMesh(guardGroup, new THREE.BoxGeometry(0.08, 1.25, 0.08), MAT.steelDark, lx, 0.98, zs * 0.52, 'guardia');
  }
}

/* ================= MOTOR ================= */
const motorGroup = makeAssembly([2.0, 0, 0], false, 'motor');
{
  addMesh(motorGroup, cylX(0.92, 0.92, 2.15, 48), MAT.blue, 2.55, CY, 0, 'motor');
  addMesh(motorGroup, cylX(0.78, 0.88, 0.35, 40), MAT.blueDark, 1.32, CY, 0, 'motor'); // tapa delantera
  addMesh(motorGroup, cylX(0.92, 0.72, 0.4, 40), MAT.blueDark, 3.72, CY, 0, 'motor');  // tapa trasera
  const flangeGeo = new THREE.TorusGeometry(0.86, 0.07, 12, 44); flangeGeo.rotateY(Math.PI / 2);
  addMesh(motorGroup, flangeGeo, MAT.blueDark, 1.48, CY, 0, 'motor');
  // Aletas de refrigeración longitudinales
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    const fin = addMesh(motorGroup, new THREE.BoxGeometry(2.0, 0.13, 0.05), MAT.blueDark,
      2.55, CY + Math.cos(a) * 0.97, Math.sin(a) * 0.97, 'motor');
    fin.rotation.x = a;
  }
  // Patas
  for (const fx of [1.95, 3.15]) for (const zs of [-1, 1]) {
    addMesh(motorGroup, new THREE.BoxGeometry(0.3, 0.85, 0.18), MAT.blueDark, fx, 0.78, zs * 0.58, 'motor');
    addMesh(motorGroup, new THREE.BoxGeometry(0.52, 0.12, 0.36), MAT.blueDark, fx, 0.4, zs * 0.58, 'motor');
  }
  // Tapa del rodamiento delantero del motor ACT-012 (donde entra el eje)
  addMesh(motorGroup, cylX(0.34, 0.34, 0.1, 32), MAT.steelDark, 1.13, CY, 0, 'motor');
  const bearingCoverGeo = new THREE.TorusGeometry(0.3, 0.045, 10, 36); bearingCoverGeo.rotateY(Math.PI / 2);
  addMesh(motorGroup, bearingCoverGeo, MAT.steel, 1.07, CY, 0, 'motor');
  addMesh(motorGroup, cylX(0.18, 0.18, 0.12, 24), MAT.black, 1.05, CY, 0, 'motor');
  // Cáncamo de izaje
  addMesh(motorGroup, cylY(0.05, 0.05, 0.2, 10), MAT.steelDark, 2.0, CY + 1.02, 0, 'motor');
  addMesh(motorGroup, new THREE.TorusGeometry(0.16, 0.045, 10, 24), MAT.steelDark, 2.0, CY + 1.24, 0, 'motor');
  // Placa de características
  const plate = new THREE.Mesh(
    new THREE.PlaneGeometry(1.15, 0.57),
    new THREE.MeshStandardMaterial({ map: nameplateTexture('MOTOR ACT-012', '18,5 kW · 3500 rpm', '400 V · IP55 · 60 Hz', 'COD. ACT-012'), roughness: 0.4, metalness: 0.5 })
  );
  plate.position.set(2.55, CY + 0.02, 1.07);
  plate.userData.partId = 'motor';
  motorGroup.add(plate);
}

/* ================= VENTILADOR + CUBIERTA (rotan / explotan) ================= */
const fanAssembly = makeAssembly([2.0, 0, 0], true, 'motor'); // se mueve con el motor
const fanRot = new THREE.Group();
fanAssembly.add(fanRot);
rotatingAssemblies.push(fanRot);
{
  ejeMeshes.push(addMesh(fanRot, cylX(0.16, 0.16, 1.1), MAT.steel, 1.25, 0, 0, 'eje'));
  addMesh(fanRot, new THREE.BoxGeometry(0.55, 0.07, 0.16), MAT.steelDark, 0.88, 0.17, 0, 'eje'); // chaveta del eje del motor
  addMesh(fanRot, cylX(0.22, 0.22, 0.28), MAT.steelDark, 3.82, 0, 0, 'ventilador');
  for (let i = 0; i < 7; i++) {
    const pivot = new THREE.Group();
    pivot.position.set(3.82, 0, 0);
    pivot.rotation.x = (i / 7) * Math.PI * 2;
    fanRot.add(pivot);
    const blade = addMesh(pivot, new THREE.BoxGeometry(0.07, 0.62, 0.3), MAT.steelDark, 0, 0.5, 0, 'ventilador');
    blade.rotation.y = 0.55;
  }
}
const fanCoverGroup = makeAssembly([2.95, 0, 0], false, 'motor');
{
  addMesh(fanCoverGroup, cylX(0.99, 0.99, 0.62, 44, true), std(0x174a82, 0.5, 0.35, { side: THREE.DoubleSide }), 4.0, CY, 0, 'ventilador');
  addMesh(fanCoverGroup, cylX(0.99, 0.99, 0.08), MAT.blueDark, 4.33, CY, 0, 'ventilador');
  boltCircleX(fanCoverGroup, 3.72, 0.9, 6, MAT.steel, 'ventilador', 0.04, 0.14);
  // Rejilla trasera
  for (const r of [0.3, 0.55, 0.8]) {
    const g = new THREE.TorusGeometry(r, 0.035, 8, 40); g.rotateY(Math.PI / 2);
    addMesh(fanCoverGroup, g, MAT.steelDark, 4.39, CY, 0, 'ventilador');
  }
  for (let i = 0; i < 3; i++) {
    const bar = addMesh(fanCoverGroup, new THREE.BoxGeometry(0.045, 1.78, 0.07), MAT.steelDark, 4.39, CY, 0, 'ventilador');
    bar.rotation.x = (i / 3) * Math.PI;
  }
  addMesh(fanCoverGroup, cylX(0.17, 0.17, 0.1, 20), MAT.steelDark, 4.4, CY, 0, 'ventilador');
}

/* ================= CAJA DE TERMINALES ================= */
const terminalGroup = makeAssembly([2.0, 0.75, 0], false, 'motor');
{
  addMesh(terminalGroup, new THREE.BoxGeometry(1.15, 0.5, 0.85), MAT.blueDark, 2.45, CY + 1.18, 0, 'terminal');
  addMesh(terminalGroup, new THREE.BoxGeometry(1.27, 0.1, 0.97), MAT.steelDark, 2.45, CY + 1.48, 0, 'terminal');
  for (const dx of [-0.5, 0.5]) for (const dz of [-0.38, 0.38]) {
    addMesh(terminalGroup, cylY(0.04, 0.04, 0.1, 6), MAT.steel, 2.45 + dx, CY + 1.56, dz, 'terminal');
  }
  addMesh(terminalGroup, cylZ(0.11, 0.11, 0.28, 16), MAT.black, 2.45, CY + 1.05, 0.55, 'terminal'); // prensaestopa
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(2.45, CY + 1.0, 0.68),
    new THREE.Vector3(2.45, 2.15, 0.9),
    new THREE.Vector3(2.45, 1.0, 0.95),
    new THREE.Vector3(2.45, 0.45, 0.72),
  ]);
  addMesh(terminalGroup, new THREE.TubeGeometry(curve, 24, 0.05, 10), MAT.black, 0, 0, 0, 'terminal');
}

/* ================= BANCADA / BASE (un segmento por activo) ================= */
const baseGroup = makeAssembly([0, 0, 0], false, 'both');
{
  const seg = (asset, cx, len, padXs) => {
    const plate = addMesh(baseGroup, new THREE.BoxGeometry(len, 0.22, 2.3), MAT.steelDark, cx, 0.24, 0, 'base');
    const top = addMesh(baseGroup, new THREE.BoxGeometry(len - 0.3, 0.06, 2.0), MAT.castIron, cx, 0.38, 0, 'base');
    const hazard = new THREE.MeshStandardMaterial({ map: hazardTexture(), roughness: 0.6, metalness: 0.2 });
    const stripe = addMesh(baseGroup, new THREE.BoxGeometry(len, 0.16, 0.03), hazard, cx, 0.24, 1.16, 'base');
    const parts = [plate, top, stripe];
    for (const px of padXs) for (const pz of [-0.95, 0.95]) {
      parts.push(addMesh(baseGroup, cylY(0.22, 0.26, 0.14, 20), MAT.black, px, 0.07, pz, 'base'));
    }
    for (const m of parts) { m.userData.assetSeg = asset; baseSegmentMeshes.push(m); }
  };
  seg('pump', -1.55, 5.3, [-3.9, 0.7]);   // bancada de la bomba ACT-014
  seg('motor', 2.75, 3.5, [1.3, 4.2]);    // bancada del motor ACT-012
}

/* ================= SUELO Y ENTORNO ================= */
{
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), std(0x111a29, 0.95, 0.05));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  const grid = new THREE.GridHelper(44, 44, 0x2b3b52, 0x1b283c);
  grid.position.y = 0.012;
  grid.material.transparent = true; grid.material.opacity = 0.5;
  scene.add(grid);
  // Línea de seguridad amarilla en el suelo alrededor de la bancada
  const lineMat = std(0xeab308, 0.8, 0.1);
  const mkLine = (w, d, x, z) => {
    const l = new THREE.Mesh(new THREE.BoxGeometry(w, 0.02, d), lineMat);
    l.position.set(x, 0.015, z); l.receiveShadow = true; scene.add(l);
  };
  mkLine(10.4, 0.14, 0.3, 1.95); mkLine(10.4, 0.14, 0.3, -1.95);
  mkLine(0.14, 4.04, -4.9, 0); mkLine(0.14, 4.04, 5.5, 0);
  // Rack de tuberías al fondo (contexto industrial)
  const rack = new THREE.Group(); scene.add(rack);
  for (let i = 0; i < 3; i++) {
    const p = new THREE.Mesh(cylX(0.16, 0.16, 16, 20), MAT.steelDark);
    p.position.set(0, 1.1 + i * 0.5, -6.5); p.castShadow = true; rack.add(p);
  }
  for (const px of [-6, 0, 6]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.3, 0.18), MAT.steelDark);
    post.position.set(px, 1.15, -6.5); rack.add(post);
  }
}

/* ================= PARTÍCULAS DE FLUJO ================= */
const N_FLOW = 340;
const flowPos = new Float32Array(N_FLOW * 3);
const flowParticles = [];
for (let i = 0; i < N_FLOW; i++) {
  flowParticles.push({
    p: Math.random(),
    r: Math.sqrt(Math.random()) * 0.3,
    a: Math.random() * Math.PI * 2,
    jitter: 0.8 + Math.random() * 0.45,
  });
}
const flowGeo = new THREE.BufferGeometry();
flowGeo.setAttribute('position', new THREE.BufferAttribute(flowPos, 3));
const flowMat = new THREE.PointsMaterial({
  color: 0x38bdf8, size: 0.075, transparent: true, opacity: 0.9,
  depthWrite: false, sizeAttenuation: true,
});
const flowPoints = new THREE.Points(flowGeo, flowMat);
flowPoints.raycast = () => {};
flowPoints.frustumCulled = false;
scene.add(flowPoints);

function flowPosition(pt, out) {
  const { p, r, a } = pt;
  if (p < 0.45) {           // succión axial
    const t = p / 0.45;
    out.set(-4.7 + t * 2.55, CY + Math.cos(a) * r, Math.sin(a) * r);
  } else if (p < 0.75) {    // espiral en el rodete
    const t = (p - 0.45) / 0.3;
    const th = a + t * 5.2;
    const rad = 0.3 + t * 0.62;
    out.set(-2.15 + t * 0.3, CY + Math.cos(th) * rad, Math.sin(th) * rad);
  } else {                  // descarga vertical
    const t = (p - 0.75) / 0.25;
    const rr = r * 0.55 * (1 - t * 0.6);
    out.set(
      -1.8 + Math.min(1, t * 3) * 0.35 + Math.cos(a) * rr * 0.4,
      CY + 0.92 + t * 1.85,
      Math.sin(a) * rr
    );
  }
  return out;
}

/* ================= INFORMACIÓN DE PIEZAS ================= */
const PART_INFO = {
  succion: {
    title: 'Boca de succión (DN80)',
    desc: 'Tubería de entrada axial. El líquido entra al centro del rodete a baja presión y es lanzado hacia afuera por la fuerza centrífuga.',
    specs: [['Diámetro', 'DN80'], ['Conexión', 'Brida PN16'], ['Brida (ref. EN 1092-2)', 'Ø200 mm · 8 × Ø19'], ['Tipo', 'Axial (end-suction)'], ['Sentido', 'Al centro del rodete']],
  },
  carcasa: {
    title: 'Carcasa voluta — Bomba ACT-014',
    desc: 'Envuelve al rodete con una cámara en forma de espiral (voluta): a medida que el líquido avanza, el área crece y la velocidad se convierte en presión.',
    specs: [['Material', 'Fundición de hierro'], ['Tipo', 'Voluta simple, patas integrales'], ['Presión máx. (ref.)', '16 bar'], ['Norma (ref.)', 'EN 733 / ISO 2858'], ['Punto nominal (sim.)', 'Q 125 m³/h · H 45 m']],
    docs: [
      { titulo: 'Libro de tipo Etanorm — KSB (datos de operación, bridas EN 1092)', tipo: 'Fabricante/referencia · PDF', url: 'https://techworks.ro/wp-content/uploads/2024/01/Etanorm-EU-ME-NA-2.pdf' },
      { titulo: 'Etanorm — KSB (página del producto)', tipo: 'Fabricante · ksb.com', url: 'https://www.ksb.com/es-es/lc/productos/bomba/bomba-instalada-en-seco/etanorm-etanorm-myflow-etanorm-pro/e04b' },
    ],
  },
  descarga: {
    title: 'Boca de descarga (DN50)',
    desc: 'Salida tangencial superior. Entrega el líquido a alta presión hacia la línea de impulsión del proceso.',
    specs: [['Diámetro', 'DN50'], ['Conexión', 'Brida PN16'], ['Brida (ref. EN 1092-2)', 'Ø165 mm · 4 × Ø19'], ['Orientación', 'Vertical ascendente'], ['Presión descarga', 'Hasta ~7 bar']],
  },
  rodete: {
    title: 'Rodete (impulsor)',
    desc: 'Única pieza hidráulica activa: sus álabes curvados hacia atrás empujan el líquido radialmente hacia afuera aportando energía cinética y presión.',
    specs: [['Tipo', 'Cerrado, 6 álabes'], ['Material', 'Bronce'], ['Diámetro exterior (sim.)', '≈200 mm'], ['Diámetro ojo (sim.)', '≈68 mm']],
  },
  eje: {
    title: 'Eje del rotor',
    desc: 'Transmite el par del motor al rodete a través del sello, el rodamiento y el acople. Gira solidario con el conjunto rotativo.',
    specs: [['Material', 'Acero inoxidable'], ['Diámetros', 'Ø25–30 mm'], ['Apoyo', 'Rodamiento rígido'], ['Velocidad', '1450–3600 rpm']],
  },
  sello: {
    title: 'Sello mecánico',
    desc: 'Evita fugas del líquido a lo largo del eje donde este atraviesa la carcasa. Dos caras de fricción (una rotativa y una fija) sellan el paso.',
    specs: [['Tipo', 'Simple, cartucho'], ['Caras', 'Carbón / cerámica'], ['Flush', 'Línea de lavado'], ['Fuga típica', '≈ gotas/min']],
  },
  rodamiento: {
    title: 'Rodamiento del eje — Bomba ACT-014',
    desc: 'Rodamiento rígido de bolas de una hilera de la bomba ACT-014 que soporta el eje entre la bomba y el acople, absorbiendo cargas radiales y axiales; el alojamiento tiene visor y copilla de aceite. En esta demo tiene asignada la falla simulada activa (resaltado rojo intermitente).',
    fault: 'FALLA SIMULADA ACTIVA en la bomba ACT-014 — desgaste de la pista interior con pérdida de lubricación (escenario ficticio de capacitación). Síntomas simulados: vibración ≈ 7,6 mm/s y temperatura del alojamiento ≈ 80 °C. No es un diagnóstico de un equipo real; la intervención corresponde a personal autorizado.',
    specs: [
      ['Referencia', 'SKF 6206-2RS1 (6206-2RS)'],
      ['Medidas d × D × B', '30 × 62 × 16 mm'],
      ['Carga dinámica C', '20,3 kN'],
      ['Carga estática C0', '11,2 kN'],
      ['Velocidad límite', '8.000 rpm (sellado)'],
      ['Juego radial', 'CN'],
      ['Sellos', 'Contacto, ambos lados (2RS1)'],
      ['Jaula / peso neto', 'Chapa metálica · 0,20 kg'],
    ],
    docs: [
      { titulo: 'Ficha técnica oficial SKF 6206-2RS1', tipo: 'Fabricante · skf.com', url: 'https://www.skf.com/group/products/rolling-bearings/ball-bearings/deep-groove-ball-bearings/productid-6206-2RS1' },
      { titulo: 'Catálogo de rodamientos SKF (PDF)', tipo: 'Fabricante · skfmediahub', url: 'https://cdn.skfmediahub.skf.com/api/public/09468794f5d8f85a/pdf_preview_medium/09468794f5d8f85a_pdf_preview_medium.pdf' },
      { titulo: 'Distribuidores autorizados SKF en Colombia', tipo: 'Fabricante · skf.com/co', url: 'https://www.skf.com/co/organisation/skf-en-colombia/distribuidores-autorizados-skf-en-colombia' },
      { titulo: 'Manual interno de mantenimiento del alojamiento', tipo: 'SIMULADO · documento ficticio, sin archivo en esta demo', url: null },
    ],
    commerce: [
      {
        nombre: 'ABC Rodamientos (Bogotá)',
        ref: 'Rodamiento 6206 — marca no especificada en la publicación · Puente Aranda, Bogotá',
        precio: '$42.200 COP',
        precioNota: 'Precio publicado en la página del producto (consulta web).',
        disponibilidad: 'Publicación vigente con compra en línea; confirmar stock y marca al cotizar.',
        url: 'https://abcrodamientos.co/product-page/rodamiento-6206',
      },
      {
        nombre: 'Universal de Partes (Bogotá)',
        ref: 'SKF 6206-2RS1/GJN · 30×62×16 mm, sellos de caucho en ambos lados, grasa GJN',
        precio: 'No publicado',
        precioNota: 'La publicación muestra precio $0: cotizar antes de comprar.',
        disponibilidad: 'Consultar disponibilidad por los canales de la página (Bogotá).',
        url: 'https://www.universaldepartes.co/product-page/skf-311',
      },
      {
        nombre: 'Industrial de Rodillos Ltda. (Bogotá / Barranquilla)',
        ref: 'SKF 6206-2RS1 — solicitud de cotización',
        precio: 'No publicado',
        precioNota: 'Cotización en línea; la empresa indica SKF como marca principal y despachos a nivel nacional.',
        disponibilidad: 'Confirmar stock y tiempos de entrega al cotizar.',
        url: 'https://www.industrialderodillos.com/',
      },
    ],
    history: [
      { fecha: '2026-12-10', evento: 'Reporte F-2026-0001 creado (simulado)', detalle: '«Vibración anómala» en el alojamiento del rodamiento; estado actual: En revisión.' },
      { fecha: '2026-11-18', evento: 'Inspección documental (simulada)', detalle: 'Se registró nivel de aceite en el visor y novedades de vibración en el expediente del equipo.' },
      { fecha: '2026-09-02', evento: 'Revisión de condición (simulada)', detalle: 'Tendencia al alza de vibración anotada para seguimiento administrativo.' },
      { fecha: '2025-12-05', evento: 'Reemplazo preventivo anterior (simulado)', detalle: 'Cierre documental del cambio de rodamiento y registro de la referencia instalada.' },
    ],
  },
  acople: {
    title: 'Acople elástico',
    desc: 'Une el eje de la bomba con el del motor y compensa pequeñas desalineaciones mediante su estrella elastomérica naranja.',
    specs: [['Tipo', 'De mordazas + estrella'], ['Elemento', 'Poliuretano 92 Shore'], ['Par nominal', '60 Nm'], ['Alineación', 'Laser < 0,05 mm']],
  },
  guardia: {
    title: 'Protección del acople',
    desc: 'Cubierta de seguridad (amarilla) que impide el contacto con el conjunto rotativo. Debe estar siempre instalada con la bomba en marcha.',
    specs: [['Material', 'Acero / policarbonato'], ['Norma', 'ISO 14120'], ['Color', 'Amarillo seguridad'], ['Retirada', 'Solo con equipo parado']],
  },
  motor: {
    title: 'Motor eléctrico ACT-012',
    desc: 'Motor trifásico de inducción con carcasa aleteada que acciona la bomba ACT-014 a través del acople elástico. Su ventilador trasero y las aletas disipan el calor de las pérdidas eléctricas. Los datos de placa son supuestos declarados de esta demo (sin ficha de fabricante del código ACT-012).',
    fault: 'Sin falla simulada asignada al motor ACT-012 en este escenario. La falla activa está en el rodamiento de la bomba ACT-014.',
    specs: [
      ['Código / activo', 'ACT-012'],
      ['Tipo', 'Trifásico TEFC (simulado)'],
      ['Potencia', '18,5 kW · 25 HP (simulado)'],
      ['Velocidad', '≈ 3.500 rpm · 2 polos (simulado)'],
      ['Alimentación', '400 V · 60 Hz (simulado)'],
      ['Protección', 'IP55 (simulado)'],
      ['Acciona a', 'Bomba ACT-014 vía acople'],
      ['Carcasa (ref. W21)', '160M/L · eje Ø42 mm'],
      ['Rodamientos (ref. W21)', '6309 lado mando / 6209 lado libre'],
    ],
    docs: [
      { titulo: 'Catálogo WEG W21 (PDF) — frames, dimensiones y rodamientos 160M/L', tipo: 'Fabricante · weg.net', url: 'https://static.weg.net/medias/downloadcenter/h68/h5f/WEG-WMO-W21-aluminium-multimounting-50096575-english-web.pdf' },
      { titulo: 'Ficha técnica de motores WEG W21 (referencia comparable)', tipo: 'Comercial · exhibirequipos.com', url: 'https://exhibirequipos.com/wp-content/uploads/2022/08/Ficha-tecnica-Motores-WEG-W21.pdf' },
      { titulo: 'Motor WEG W21 25 HP 3600 rpm — publicación comercial', tipo: 'Comercial · transformotor.com.co', url: 'https://www.transformotor.com.co/product-page/motor-el%C3%A9ctrico-weg-25-hp-3600-rpm-trif%C3%A1sico' },
      { titulo: 'Manual interno del activo ACT-012', tipo: 'SIMULADO · documento ficticio, sin archivo en esta demo', url: null },
    ],
    commerce: [
      {
        nombre: 'Transformotor (Bogotá)',
        ref: 'Referencia comparable de mercado — WEG W21 PG025363AQA, 25 HP, 3600 rpm, IE3 (no es el activo ACT-012)',
        precio: '$8.553.582 COP',
        precioNota: 'Precio publicado en la página del producto (consulta web, 12 dic 2026); precio sujeto a cambios.',
        disponibilidad: 'La publicación indica consultar disponibilidad antes de comprar.',
        url: 'https://www.transformotor.com.co/product-page/motor-el%C3%A9ctrico-weg-25-hp-3600-rpm-trif%C3%A1sico',
      },
      {
        nombre: 'Exhibir Equipos (Bogotá)',
        ref: 'Referencia comparable de mercado — WEG W21 PG025363AQA, 25 HP, 3600 rpm, IP55 (no es el activo ACT-012)',
        precio: '$8.910.700 COP',
        precioNota: 'Precio publicado con IVA incluido en la página del producto (consulta web, 12 dic 2026).',
        disponibilidad: 'La publicación muestra «In Stock» al momento de la consulta; confirmar antes de comprar.',
        url: 'https://exhibirequipos.com/producto/motor-trifasico-25hp-3600rpm-weg-w21-carcasa-aluminio',
      },
    ],
    history: [
      { fecha: '2026-11-24', evento: 'Inspección documental (simulada)', detalle: 'Se verificó en el expediente el registro del activo ACT-012 como accionamiento de la bomba ACT-014.' },
      { fecha: '2026-08-15', evento: 'Revisión de terminales (simulada)', detalle: 'Apriete y estado de la caja de terminales registrados documentalmente, sin novedad simulada.' },
    ],
  },
  ventilador: {
    title: 'Ventilador y cubierta — Motor ACT-012',
    desc: 'El ventilador, solidario al eje del motor ACT-012, impulsa aire a través de las aletas del motor. La cubierta con rejilla protege y ordena el flujo de aire.',
    specs: [['Tipo', 'Axial, 7 álabes'], ['Cubierta', 'Acero con rejilla'], ['Flujo', 'Externo forzado'], ['Ruido típico', '72 dB(A)']],
  },
  terminal: {
    title: 'Caja de terminales',
    desc: 'Aloja las conexiones eléctricas del bobinado. El cable de alimentación entra por el prensaestopa inferior sellado a la carcasa.',
    specs: [['Ubicación', 'Superior del motor'], ['Entrada', 'Prensaestopa M25'], ['Conexión', 'Estrella / triángulo'], ['Protección', 'IP55']],
  },
  base: {
    title: 'Bancada / bastidor',
    desc: 'Placa base común que mantiene la alineación bomba–motor y absorbe vibraciones. Nivelable con apoyos y pernos de anclaje.',
    specs: [['Material', 'Perfil acero soldado'], ['Apoyos', '4 niveladores'], ['Señalización', 'Frangeado de seguridad'], ['Anclaje', 'Pernos M16']],
  },
};

const PART_OBJECTS = {
  succion: [suctionGroup], carcasa: [casingGroup], descarga: [dischargeGroup],
  rodete: [impellerRot], eje: [ejeMeshes], sello: [sealGroup], rodamiento: [bearingGroup],
  acople: [acopleMeshes], guardia: [guardGroup], motor: [motorGroup],
  ventilador: [fanRot, fanCoverGroup], terminal: [terminalGroup], base: [baseGroup],
};

// ---------- Activos del conjunto (códigos de la demo) ----------
const ASSET_BY_PART = {
  succion: 'ACT-014', carcasa: 'ACT-014', descarga: 'ACT-014', rodete: 'ACT-014',
  sello: 'ACT-014', rodamiento: 'ACT-014',
  motor: 'ACT-012', ventilador: 'ACT-012', terminal: 'ACT-012',
  eje: 'SET', acople: 'SET', guardia: 'SET', base: 'SET',
};
const ASSET_LABEL = {
  'ACT-014': 'ACT-014 · Bomba',
  'ACT-012': 'ACT-012 · Motor',
  'SET': 'Conjunto ACT-014 + ACT-012',
};

// ---------- Falla simulada: resaltado rojo intermitente en el rodamiento ----------
// Se clona el material de cada malla del alojamiento para no afectar materiales
// compartidos con otras piezas. El pulso se aplica en cada frame (ver animate).
const FAULT_PART = 'rodamiento';
const faultMeshes = [];
bearingGroup.traverse((m) => {
  if (m.isMesh) {
    m.material = m.material.clone();
    faultMeshes.push(m);
  }
});

// ---------- Etiquetas ----------
const LABELS = [
  { id: 'succion', text: 'Succión', obj: suctionGroup, off: new THREE.Vector3(-4.45, CY + 0.55, 0) },
  { id: 'carcasa', text: 'Bomba ACT-014', obj: casingGroup, off: new THREE.Vector3(-1.9, CY + 1.2, 0.2) },
  { id: 'descarga', text: 'Descarga', obj: dischargeGroup, off: new THREE.Vector3(-1.45, 4.6, 0) },
  { id: 'rodete', text: 'Rodete', obj: impellerAssembly, off: new THREE.Vector3(-1.9, 0.95, 0.35) },
  { id: 'rodamiento', text: 'Rodamiento · FALLA', obj: bearingGroup, off: new THREE.Vector3(-0.32, CY + 0.85, 0.2) },
  { id: 'acople', text: 'Acople', obj: couplingAssembly, off: new THREE.Vector3(0.83, 0.62, 0.3) },
  { id: 'motor', text: 'Motor ACT-012', obj: motorGroup, off: new THREE.Vector3(2.55, CY + 0.4, 1.02) },
  { id: 'terminal', text: 'Caja de terminales', obj: terminalGroup, off: new THREE.Vector3(2.45, CY + 1.62, 0) },
  { id: 'ventilador', text: 'Ventilador', obj: fanCoverGroup, off: new THREE.Vector3(4.3, CY + 0.95, 0) },
  { id: 'base', text: 'Bancada', obj: baseGroup, off: new THREE.Vector3(3.9, 0.35, 1.15) },
];
const labelsRoot = document.getElementById('labels');
for (const l of LABELS) {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = 'part-label';
  if (l.id === FAULT_PART) el.classList.add('fault');
  el.textContent = l.text;
  el.addEventListener('click', () => selectPart(l.id, { focus: true }));
  labelsRoot.appendChild(el);
  l.el = el;
}
const _v = new THREE.Vector3();
function updateLabels(show) {
  labelsRoot.style.display = show ? 'block' : 'none';
  if (!show) return;
  const activeKey = state.activeAsset === 'pump' ? 'ACT-014' : 'ACT-012';
  for (const l of LABELS) {
    const assetKey = ASSET_BY_PART[l.id];
    if (assetKey !== 'SET' && assetKey !== activeKey) { l.el.style.display = 'none'; continue; }
    if (l.id === 'base') _v.set(state.activeAsset === 'pump' ? -3.6 : 4.2, 0.35, 1.15);
    else _v.copy(l.off);
    l.obj.localToWorld(_v);
    _v.project(camera);
    if (_v.z > 1 || _v.x < -1.05 || _v.x > 1.05 || _v.y < -1.05 || _v.y > 1.05) {
      l.el.style.display = 'none';
      continue;
    }
    l.el.style.display = 'block';
    l.el.style.left = ((_v.x * 0.5 + 0.5) * innerWidth) + 'px';
    l.el.style.top = ((-_v.y * 0.5 + 0.5) * innerHeight) + 'px';
  }
}

/* ================= ESTADO Y SIMULACIÓN ================= */
const NOMINAL = {
  rpm: 3500, flow: 125, head: 45, power: 18.5,
};
const state = {
  on: true,              // conjunto ACT-014 + ACT-012 en marcha (control en la barra inferior)
  rpmTargetManual: 3500,
  rpmActual: 0,
  explode: 0,
  explodeTarget: 0,
  xray: true,
  showFlow: true,
  showLabels: true,
  faultLevel: 1,         // 0..1 — falla simulada del rodamiento siempre activa
  activeAsset: 'pump',   // pestaña visible: 'pump' (ACT-014) | 'motor' (ACT-012)
  vib: 0, vibMotor: 0, tempMotor: 24, tempBearing: 24,
  angle: 0,
};

// ---------- Selección de piezas ----------
let selectedId = null;
let selectionHelper = null; // marco ámbar alrededor de la pieza seleccionada
const partSelect = document.getElementById('partSelect');
const optNone = document.createElement('option');
optNone.value = ''; optNone.textContent = '— Selecciona una pieza —';
partSelect.appendChild(optNone);
for (const [id, info] of Object.entries(PART_INFO)) {
  const o = document.createElement('option');
  o.value = id; o.textContent = info.title;
  partSelect.appendChild(o);
}

function partBox(id) {
  if (id === 'base') {
    const box = new THREE.Box3();
    let empty = true;
    for (const m of baseSegmentMeshes) {
      if (!m.visible) continue;
      m.geometry.computeBoundingBox();
      const b = m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld);
      if (empty) box.copy(b); else box.union(b);
      empty = false;
    }
    return empty ? null : box;
  }
  const objs = PART_OBJECTS[id] || [];
  const box = new THREE.Box3();
  let empty = true;
  const addObj = (o) => {
    const b = new THREE.Box3().setFromObject(o);
    if (!b.isEmpty()) { if (empty) box.copy(b); else box.union(b); empty = false; }
  };
  for (const o of objs) { if (Array.isArray(o)) o.forEach(addObj); else addObj(o); }
  return empty ? null : box;
}
function restoreHighlight() {
  if (selectionHelper) {
    scene.remove(selectionHelper);
    selectionHelper.geometry.dispose();
    selectionHelper.material.dispose();
    selectionHelper = null;
  }
}
function applyHighlight() {
  restoreHighlight();
  if (!selectedId) return;
  const box = partBox(selectedId);
  if (!box) return;
  selectionHelper = new THREE.Box3Helper(box, 0xffa028);
  selectionHelper.material.depthTest = false;
  selectionHelper.renderOrder = 999;
  scene.add(selectionHelper);
}
function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function focusPart(id) {
  const box = partBox(id);
  if (!box) return;
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const radius = Math.max(size.length() / 2, 0.4);
  const dir = camera.position.clone().sub(controls.target);
  if (dir.lengthSq() < 1e-4) dir.set(1, 0.6, 1);
  dir.normalize();
  const dist = THREE.MathUtils.clamp(radius * 3.2, 2.6, 11);
  const pos = center.clone().addScaledVector(dir, dist);
  flyTo([pos.x, pos.y, pos.z], [center.x, center.y, center.z]);
}

function syncTabs(key) {
  const active = key === 'ACT-014' ? 'pump' : key === 'ACT-012' ? 'motor' : state.activeAsset;
  document.querySelectorAll('[data-asset-tab]').forEach((b) => {
    b.setAttribute('aria-selected', String(b.dataset.assetTab === active));
  });
}

function applyAssetVisibility() {
  const a = state.activeAsset;
  pumpGroup.children.forEach((g) => {
    const m = g.userData.assetMode;
    if (m) g.visible = (m === 'both' || m === a);
  });
  // Acople: en la bomba se ven el cubo de la bomba y la estrella;
  // en el motor, la estrella y el cubo del motor (el resto queda oculto por pestaña).
  acopleMeshes.forEach((m, i) => { m.visible = a === 'pump' ? i <= 1 : i >= 1; });
  baseSegmentMeshes.forEach((m) => { m.visible = m.userData.assetSeg === a; });
}

function setActiveAsset(asset, opts = {}) {
  if (asset !== 'pump' && asset !== 'motor') return;
  state.activeAsset = asset;
  applyAssetVisibility();
  syncTabs(asset === 'pump' ? 'ACT-014' : 'ACT-012');
  const isPump = asset === 'pump';
  const card = document.getElementById('detailPanel');
  card.querySelector('.alert-card').classList.toggle('ok', !isPump);
  document.getElementById('alertTitle').textContent = isPump ? 'Falla simulada activa' : 'Sin falla simulada activa';
  document.getElementById('alertSub').textContent = isPump
    ? 'Rodamiento de la bomba ACT-014 · Escenario ficticio de capacitación'
    : 'Motor ACT-012 · Operación simulada normal';
  document.getElementById('alertDesc').textContent = isPump
    ? 'Síntomas simulados (vibración y temperatura elevadas). No es un diagnóstico de un equipo real; toda intervención corresponde a personal autorizado.'
    : 'El ACT-012 no tiene falla asignada en este escenario; la falla activa está en el rodamiento de la bomba ACT-014 (pestaña ACT-014).';
  document.getElementById('vibLabel').textContent = isPump ? 'Vibración del rodamiento (sim.)' : 'Vibración del motor (sim.)';
  document.getElementById('tempLabel').textContent = isPump ? 'Temp. del alojamiento (sim.)' : 'Temp. del motor (sim.)';
  document.getElementById('btnFocusBearing').textContent = isPump ? 'Enfocar rodamiento' : 'Enfocar motor';
  document.getElementById('btnReportBearing').textContent = isPump ? 'Reportar esta falla' : 'Reportar falla del motor';
  document.getElementById('btnViewBearing').style.display = isPump ? '' : 'none';
  if (opts.fly && VIEWS[asset]) flyTo(VIEWS[asset][0], VIEWS[asset][1]);
  if (opts.select !== false) selectPart(isPump ? 'rodamiento' : 'motor', { focus: false });
}

function selectPart(id, opts = {}) {
  selectedId = id || null;
  partSelect.value = selectedId || '';
  if (selectedId) {
    const k = ASSET_BY_PART[selectedId];
    const want = k === 'ACT-014' ? 'pump' : k === 'ACT-012' ? 'motor' : null;
    if (want && want !== state.activeAsset) setActiveAsset(want, { select: false });
  }
  applyHighlight();
  for (const l of LABELS) l.el.classList.toggle('active', l.id === selectedId);
  const title = document.getElementById('partTitle');
  const desc = document.getElementById('partDesc');
  const specs = document.getElementById('partSpecs');
  const faultEl = document.getElementById('partFault');
  const statusEl = document.getElementById('partStatus');
  const docsEl = document.getElementById('partDocs');
  const commerceEl = document.getElementById('partCommerce');
  const historyEl = document.getElementById('partHistory');
  const reportPieza = document.getElementById('reportPieza');
  const assetEl = document.getElementById('partAsset');

  if (!selectedId) {
    title.textContent = 'Conjunto completo';
    if (assetEl) assetEl.textContent = 'Activo: ' + ASSET_LABEL.SET;
    syncTabs(state.activeAsset);
    desc.textContent = 'Haz clic en cualquier pieza del modelo 3D para enfocarla y ver su ficha técnica, documentación y antecedentes.';
    specs.innerHTML = '';
    faultEl.textContent = 'Selecciona una pieza del modelo 3D.';
    faultEl.classList.remove('is-fault');
    statusEl.textContent = 'Sin selección';
    statusEl.className = 'status-badge st-ok';
    docsEl.innerHTML = '<li class="muted-li">Selecciona una pieza para ver su documentación.</li>';
    commerceEl.innerHTML = '<p class="hint">Selecciona una pieza para ver precio, proveedores y disponibilidad verificados.</p>';
    historyEl.innerHTML = '<li class="muted-li">Selecciona una pieza para ver su historial de mantenimiento simulado.</li>';
    return;
  }

  const info = PART_INFO[selectedId];
  const isFault = selectedId === FAULT_PART;
  const assetKey = ASSET_BY_PART[selectedId] || 'SET';
  if (assetEl) assetEl.textContent = 'Activo: ' + ASSET_LABEL[assetKey];
  syncTabs(assetKey);
  title.textContent = info.title;
  desc.textContent = info.desc;
  statusEl.textContent = isFault ? 'FALLA SIMULADA ACTIVA' : 'Sin falla simulada';
  statusEl.className = 'status-badge ' + (isFault ? 'st-fault' : 'st-ok');
  faultEl.textContent = info.fault || 'Sin falla simulada asignada en este escenario de capacitación.';
  faultEl.classList.toggle('is-fault', isFault);
  specs.innerHTML = info.specs.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');

  docsEl.innerHTML = (info.docs && info.docs.length)
    ? info.docs.map((d) => `<li>${d.url
        ? `<a href="${esc(d.url)}" target="_blank" rel="noopener noreferrer">${esc(d.titulo)} ↗</a>`
        : `<span>${esc(d.titulo)}</span>`}<span class="doc-meta">${esc(d.tipo)}</span></li>`).join('')
    : '<li class="muted-li">Sin documentación externa cargada. Documento interno: manual de la pieza (SIMULADO, sin archivo en esta demo).</li>';

  commerceEl.innerHTML = (info.commerce && info.commerce.length)
    ? info.commerce.map((c) => `
      <div class="supplier">
        <div class="supplier-top"><strong>${esc(c.nombre)}</strong><span class="price">${esc(c.precio)}</span></div>
        <div class="supplier-ref">${esc(c.ref)}</div>
        <div class="supplier-meta">${esc(c.precioNota)}</div>
        <div class="supplier-meta"><b>Disponibilidad:</b> ${esc(c.disponibilidad)}</div>
        <a href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">Ver fuente verificable ↗</a>
      </div>`).join('')
      + '<p class="hint">Consulta web: 12 dic 2026. Precios públicos en COP, sujetos a cambio; confirmar precio, marca y stock con el proveedor antes de comprar.</p>'
    : '<p class="hint">Sin información comercial verificada cargada para esta pieza. En esta demo, los precios respaldados con fuente pública son los del rodamiento 6206 de la bomba ACT-014 y los motores comparables WEG 25 HP del motor ACT-012 (ver esas piezas).</p>';

  historyEl.innerHTML = (info.history && info.history.length)
    ? info.history.map((h) => `<li><span class="h-date">${esc(h.fecha)}</span><strong>${esc(h.evento)}</strong> — ${esc(h.detalle)}</li>`).join('')
    : '<li class="muted-li">Sin historial de mantenimiento simulado cargado para esta pieza.</li>';

  if (reportPieza && PART_INFO[selectedId]) reportPieza.value = selectedId;
  if (opts.focus) focusPart(selectedId);
}
partSelect.addEventListener('change', () => selectPart(partSelect.value || null, { focus: true }));

function isEffectivelyVisible(obj) {
  let n = obj;
  while (n) { if (!n.visible) return false; n = n.parent; }
  return true;
}

// Raycast: clic (no arrastre) sobre una pieza
const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();
let downX = 0, downY = 0;
renderer.domElement.addEventListener('pointerdown', (e) => { downX = e.clientX; downY = e.clientY; });
renderer.domElement.addEventListener('pointerup', (e) => {
  if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
  pointerNDC.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  raycaster.setFromCamera(pointerNDC, camera);
  const hits = raycaster.intersectObject(pumpGroup, true);
  for (const hit of hits) {
    if (!isEffectivelyVisible(hit.object)) continue; // pieza de la otra pestaña (oculta)
    let node = hit.object;
    while (node && !node.userData.partId) node = node.parent;
    if (node) { selectPart(node.userData.partId, { focus: true }); return; }
  }
  selectPart(null);
});

// ---------- Vista explotada ----------
function setExplode(f) {
  state.explode = f;
  for (const e of explodables) {
    e.obj.position.copy(e.base).addScaledVector(e.dir, f);
  }
}

// ---------- Rayos X (carcasa transparente) ----------
function setXray(on) {
  state.xray = on;
  restoreHighlight();
  for (const m of casingMeshes) {
    const mat = m.material;
    mat.transparent = on;
    mat.opacity = on ? 0.28 : 1;
    mat.depthWrite = !on;
    mat.needsUpdate = true;
  }
  applyHighlight();
}

// ---------- Cámaras ----------
let camAnim = null;
function flyTo(pos, tgt) {
  camAnim = {
    t: 0, dur: 1.1,
    fromPos: camera.position.clone(), toPos: new THREE.Vector3(...pos),
    fromTgt: controls.target.clone(), toTgt: new THREE.Vector3(...tgt),
  };
}
controls.addEventListener('start', () => { camAnim = null; });
const VIEWS = {
  general:   [[8.0, 4.8, 9.2], [0.2, 1.5, 0]],
  pump:      [[-0.8, 3.4, 8.4], [-1.35, 1.55, 0]],
  motor:     [[2.5, 3.1, 7.6], [2.45, 1.5, 0]],
  lateral:   [[0.2, 2.0, 11.5], [0.2, 1.5, 0]],
  succion:   [[-8.6, 2.0, 2.6], [-1.9, 1.6, 0]],
  superior:  [[0.4, 10.5, 2.8], [0.2, 1.0, 0]],
  explosion: [[12.0, 6.8, 15.5], [1.2, 1.6, 0]],
  pumpExplosion:  [[-1.4, 4.8, 10.5], [-1.7, 1.6, 0]],
  motorExplosion: [[3.4, 5.0, 12.5], [3.4, 1.6, 0]],
};
document.querySelectorAll('[data-view]').forEach((b) => {
  b.addEventListener('click', () => {
    if (b.dataset.view === 'rodamiento') { selectPart('rodamiento', { focus: true }); return; }
    if (b.dataset.view === 'general') {
      const v = VIEWS[state.activeAsset];
      if (v) flyTo(v[0], v[1]);
      return;
    }
    const v = VIEWS[b.dataset.view];
    if (v) flyTo(v[0], v[1]);
  });
});

// ---------- Controles UI (barra inferior + cabecera) ----------
const $ = (id) => document.getElementById(id);
$('togglePanels').addEventListener('click', () => document.body.classList.toggle('panels-hidden'));

// Pestañas de modelo: ACT-014 Bomba | ACT-012 Motor (modelos 3D separados)
document.querySelectorAll('[data-asset-tab]').forEach((b) => {
  b.addEventListener('click', () => setActiveAsset(b.dataset.assetTab, { fly: true }));
});

// Marcha/parada y velocidad del conjunto (controles compactos en la barra inferior)
function syncPowerButton() {
  const btn = $('btnPower');
  btn.setAttribute('aria-pressed', String(state.on));
  btn.textContent = state.on ? '⏻ En marcha' : '⏻ Apagado';
}
$('btnPower').addEventListener('click', () => {
  state.on = !state.on;
  if (state.on && state.rpmTargetManual === 0) {
    state.rpmTargetManual = 3500;
    $('rpmRange').value = 3500;
    $('rpmValue').textContent = '3500 rpm';
  }
  syncPowerButton();
});
$('rpmRange').addEventListener('input', (e) => {
  state.rpmTargetManual = Number(e.target.value);
  $('rpmValue').textContent = `${state.rpmTargetManual} rpm`;
  if (state.rpmTargetManual > 0 && !state.on) { state.on = true; syncPowerButton(); }
});

$('btnExplode').addEventListener('click', (e) => {
  state.explodeTarget = state.explodeTarget ? 0 : 1;
  e.currentTarget.setAttribute('aria-pressed', String(state.explodeTarget === 1));
  if (state.explodeTarget === 1) {
    const v = state.activeAsset === 'pump' ? VIEWS.pumpExplosion : VIEWS.motorExplosion;
    flyTo(v[0], v[1]);
  }
});
$('btnXray').addEventListener('click', (e) => {
  setXray(!state.xray);
  e.currentTarget.setAttribute('aria-pressed', String(state.xray));
});
$('btnLabels').addEventListener('click', (e) => {
  state.showLabels = !state.showLabels;
  e.currentTarget.setAttribute('aria-pressed', String(state.showLabels));
  updateLabels(state.showLabels); // aplicación inmediata, sin esperar al siguiente frame
});
$('btnFocusBearing').addEventListener('click', () => selectPart(state.activeAsset === 'pump' ? 'rodamiento' : 'motor', { focus: true }));
$('btnFocusPart').addEventListener('click', () => { if (selectedId) focusPart(selectedId); });
$('btnReportBearing').addEventListener('click', () => openReportModal(state.activeAsset === 'pump' ? 'rodamiento' : 'motor'));
$('btnOpenReportTop').addEventListener('click', () => openReportModal(selectedId || 'rodamiento'));
$('btnOpenReports').addEventListener('click', () => openReportsModal());

/* ================= REPORTES DE FALLA (persistencia local) =================
   Los reportes se guardan en localStorage (este navegador). No hay servidor:
   es gestión administrativa local de la demo. Los reportes semilla están
   marcados como simulados. */
const REPORT_KEY = 'bs2950-reportes-v1';
const REPORT_FLOW = ['Recibido', 'En revisión', 'En atención', 'Cerrado'];
let reports = [];
let selectedReportFolio = null;
let pendingEvidence = [];
let evidenceReading = false;

function seedReports() {
  return [
    {
      folio: 'F-2026-0001', fecha: '2026-12-10T08:30:00', pieza: 'rodamiento',
      tipo: 'Vibración anómala', prioridad: 'Alta', autor: 'Rol técnico (simulado)',
      descripcion: 'Escenario simulado de capacitación (bomba ACT-014): vibración y temperatura elevadas en el alojamiento del rodamiento, resaltado en rojo intermitente en el modelo 3D.',
      estado: 'En revisión', origen: 'Simulado (demo)',
      evidencias: [{ nombre: 'informe-vibracion-sim.pdf', tipo: 'application/pdf', tamano: 482000, dataUrl: null }],
      historial: [
        { estado: 'Recibido', fecha: '2026-12-10T08:30:00', nota: 'Reporte creado (simulado)' },
        { estado: 'En revisión', fecha: '2026-12-10T10:15:00', nota: 'Asignado para revisión administrativa (simulado)' },
      ],
    },
    {
      folio: 'F-2026-0002', fecha: '2026-10-03T14:20:00', pieza: 'sello',
      tipo: 'Fuga', prioridad: 'Media', autor: 'Rol técnico (simulado)',
      descripcion: 'Ejemplo simulado y ya cerrado (bomba ACT-014): goteo intermitente en el sello mecánico registrado y cerrado documentalmente.',
      estado: 'Cerrado', origen: 'Simulado (demo)',
      evidencias: [],
      historial: [
        { estado: 'Recibido', fecha: '2026-10-03T14:20:00', nota: 'Reporte creado (simulado)' },
        { estado: 'En revisión', fecha: '2026-10-03T16:40:00', nota: 'Revisado (simulado)' },
        { estado: 'En atención', fecha: '2026-10-04T09:10:00', nota: 'En gestión administrativa (simulado)' },
        { estado: 'Cerrado', fecha: '2026-10-05T11:00:00', nota: 'Cierre documental (simulado)' },
      ],
    },
  ];
}
function loadReports() {
  try {
    const raw = localStorage.getItem(REPORT_KEY);
    if (raw) {
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) { reports = arr; return; }
    }
  } catch (e) { /* almacenamiento no disponible: se trabaja en memoria */ }
  reports = seedReports();
  saveReports();
}
function saveReports() {
  try { localStorage.setItem(REPORT_KEY, JSON.stringify(reports)); }
  catch (e) { console.warn('No se pudo persistir los reportes (cuota de almacenamiento).', e); }
}
function nextFolio() {
  const y = new Date().getFullYear();
  let n = reports.length + 1;
  let f = '';
  do { f = `F-${y}-${String(n).padStart(4, '0')}`; n++; } while (reports.some((r) => r.folio === f));
  return f;
}
function fmtDate(iso) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? String(iso) : d.toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' });
}
function fmtSize(n) {
  if (n < 1024) return n + ' B';
  if (n < 1048576) return Math.round(n / 1024) + ' KB';
  return (n / 1048576).toFixed(1) + ' MB';
}
function estadoBadge(est) {
  const cls = { 'Recibido': 'st-recibido', 'En revisión': 'st-revision', 'En atención': 'st-atencion', 'Cerrado': 'st-cerrado' }[est] || 'st-ok';
  return `<span class="status-badge ${cls}">${esc(est)}</span>`;
}
let toastTimer = null;
function showToast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 4200);
}
function updateReportsBadge() {
  const open = reports.filter((r) => r.estado !== 'Cerrado').length;
  $('reportsBadge').textContent = String(open);
}
function populateReportPiezas() {
  const groups = [['ACT-014', ASSET_LABEL['ACT-014']], ['ACT-012', ASSET_LABEL['ACT-012']], ['SET', ASSET_LABEL.SET]];
  $('reportPieza').innerHTML = groups.map(([key, label]) => {
    const opts = Object.entries(PART_INFO)
      .filter(([id]) => ASSET_BY_PART[id] === key)
      .map(([id, info]) => `<option value="${esc(id)}">${esc(info.title)}</option>`).join('');
    return opts ? `<optgroup label="${esc(label)}">${opts}</optgroup>` : '';
  }).join('');
}

function closeModal(id) { $(id).hidden = true; }
function openReportModal(piezaId) {
  const sel = $('reportPieza');
  if (piezaId && PART_INFO[piezaId]) sel.value = piezaId;
  else if (selectedId) sel.value = selectedId;
  pendingEvidence = [];
  renderEvidenceList();
  $('evidenceMsg').textContent = '';
  $('reportModal').hidden = false;
  setTimeout(() => $('reportDesc').focus(), 30);
}
function openReportsModal() {
  $('reportsModal').hidden = false;
  renderReports();
  const target = selectedReportFolio || (reports[0] && reports[0].folio);
  if (target) renderReportDetail(target);
}
document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => closeModal(b.dataset.close)));
for (const mid of ['reportModal', 'reportsModal']) {
  $(mid).addEventListener('click', (e) => { if (e.target === $(mid)) closeModal(mid); });
}
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { closeModal('reportModal'); closeModal('reportsModal'); }
});

function renderEvidenceList() {
  const box = $('evidenceList');
  box.innerHTML = pendingEvidence.length
    ? pendingEvidence.map((ev, i) => `<span class="evidence-chip">${ev.dataUrl && ev.tipo.startsWith('image/') ? `<img src="${ev.dataUrl}" alt="">` : ''}<span>${esc(ev.nombre)} <small>(${fmtSize(ev.tamano)})</small></span><button type="button" class="chip-remove" data-ev="${i}" title="Quitar evidencia" aria-label="Quitar evidencia">×</button></span>`).join('')
    : '<span class="hint">Sin evidencias adjuntas.</span>';
  box.querySelectorAll('[data-ev]').forEach((b) => b.addEventListener('click', () => {
    pendingEvidence.splice(Number(b.dataset.ev), 1);
    renderEvidenceList();
  }));
}
function readAsDataURL(file) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result);
    r.onerror = rej;
    r.readAsDataURL(file);
  });
}
$('reportFiles').addEventListener('change', async (e) => {
  const files = [...e.target.files];
  if (!files.length) return;
  evidenceReading = true;
  $('evidenceMsg').textContent = 'Leyendo archivos adjuntos…';
  for (const f of files) {
    if (f.size > 5 * 1024 * 1024) {
      $('evidenceMsg').textContent = `«${f.name}» supera los 5 MB y no se adjuntó.`;
      continue;
    }
    let dataUrl = null;
    if (f.size <= 1.5 * 1024 * 1024) {
      try { dataUrl = await readAsDataURL(f); } catch (err) { dataUrl = null; }
    }
    pendingEvidence.push({ nombre: f.name, tipo: f.type || 'archivo', tamano: f.size, dataUrl });
  }
  e.target.value = '';
  evidenceReading = false;
  $('evidenceMsg').textContent = pendingEvidence.some((ev) => !ev.dataUrl)
    ? 'Nota: los archivos grandes se registran solo con sus metadatos (nombre/tamaño); las imágenes y PDF de hasta 1,5 MB se conservan para abrirlos desde el reporte.'
    : '';
  renderEvidenceList();
});

$('reportForm').addEventListener('submit', (e) => {
  e.preventDefault();
  if (evidenceReading) return;
  const desc = $('reportDesc').value.trim();
  if (desc.length < 10) { $('evidenceMsg').textContent = 'Describe la falla con al menos 10 caracteres.'; return; }
  const now = new Date().toISOString();
  const rep = {
    folio: nextFolio(),
    fecha: now,
    pieza: $('reportPieza').value,
    tipo: $('reportTipo').value,
    prioridad: $('reportPrioridad').value,
    autor: $('reportAutor').value.trim(),
    descripcion: desc,
    estado: 'Recibido',
    origen: 'Registrado en el navegador',
    evidencias: pendingEvidence,
    historial: [{ estado: 'Recibido', fecha: now, nota: 'Reporte creado' }],
  };
  reports.unshift(rep);
  saveReports();
  updateReportsBadge();
  e.target.reset();
  pendingEvidence = [];
  renderEvidenceList();
  closeModal('reportModal');
  selectedReportFolio = rep.folio;
  openReportsModal();
  showToast(`Reporte ${rep.folio} creado en estado «Recibido».`);
});

function renderReports() {
  const q = ($('reportSearch').value || '').trim().toLowerCase();
  const few = $('reportFilterEstado').value;
  const list = reports.filter((r) => (few === 'Todos' || r.estado === few)
    && (!q || `${r.folio} ${PART_INFO[r.pieza] ? PART_INFO[r.pieza].title : r.pieza} ${r.descripcion} ${r.tipo}`.toLowerCase().includes(q)));
  const box = $('reportsList');
  if (!list.length) {
    box.innerHTML = '<p class="hint">No hay reportes con ese criterio.</p>';
    $('reportDetail').innerHTML = '<p class="hint">Sin resultados para el filtro aplicado.</p>';
    return;
  }
  box.innerHTML = list.map((r) => `
    <button type="button" class="report-item ${r.folio === selectedReportFolio ? 'active' : ''}" data-folio="${esc(r.folio)}">
      <span class="ri-top"><strong>${esc(r.folio)}</strong>${estadoBadge(r.estado)}</span>
      <span class="ri-title">${esc(PART_INFO[r.pieza] ? PART_INFO[r.pieza].title : r.pieza)}</span>
      <span class="ri-sub">${esc(r.tipo)} · Prioridad ${esc(r.prioridad)} · ${esc(fmtDate(r.fecha))}</span>
    </button>`).join('');
  box.querySelectorAll('[data-folio]').forEach((b) => b.addEventListener('click', () => renderReportDetail(b.dataset.folio)));
}

function evidenceHtml(ev) {
  if (ev.dataUrl && ev.tipo.startsWith('image/')) {
    return `<span class="evidence-chip"><a href="${ev.dataUrl}" target="_blank" rel="noopener"><img class="ev-thumb" src="${ev.dataUrl}" alt=""></a><span>${esc(ev.nombre)} <small>(${fmtSize(ev.tamano)})</small></span></span>`;
  }
  if (ev.dataUrl) {
    return `<span class="evidence-chip"><a class="evidence-link" href="${ev.dataUrl}" target="_blank" rel="noopener">Abrir evidencia</a><span>${esc(ev.nombre)} <small>(${fmtSize(ev.tamano)})</small></span></span>`;
  }
  return `<span class="evidence-chip"><span>${esc(ev.nombre)} <small>(${fmtSize(ev.tamano)} · metadato; archivo no conservado en esta demo)</small></span></span>`;
}

function renderReportDetail(folio) {
  const r = reports.find((x) => x.folio === folio);
  if (!r) return;
  selectedReportFolio = folio;
  renderReports();
  const idx = REPORT_FLOW.indexOf(r.estado);
  const next = idx >= 0 && idx < REPORT_FLOW.length - 1 ? REPORT_FLOW[idx + 1] : null;
  const titulo = PART_INFO[r.pieza] ? PART_INFO[r.pieza].title : r.pieza;
  $('reportDetail').innerHTML = `
    <h4>${esc(r.folio)} — ${esc(titulo)}</h4>
    <div style="display:flex;gap:0.45rem;flex-wrap:wrap;align-items:center;margin-bottom:0.5rem">
      ${estadoBadge(r.estado)}
      <span class="status-badge ${r.origen.startsWith('Simulado') ? 'st-revision' : 'st-recibido'}">${esc(r.origen)}</span>
      <span class="hint" style="margin:0">Prioridad: <strong style="color:var(--text)">${esc(r.prioridad)}</strong></span>
    </div>
    <dl class="specs">
      <div><dt>Tipo de falla</dt><dd>${esc(r.tipo)}</dd></div>
      <div><dt>Fecha de reporte</dt><dd>${esc(fmtDate(r.fecha))}</dd></div>
      <div><dt>Reportado por</dt><dd>${esc(r.autor)}</dd></div>
    </dl>
    <p>${esc(r.descripcion)}</p>
    <h5>Historial del reporte</h5>
    <ul class="timeline">${r.historial.map((h) => `<li><span class="h-date">${esc(fmtDate(h.fecha))}</span><strong>${esc(h.estado)}</strong> — ${esc(h.nota)}</li>`).join('')}</ul>
    <h5>Evidencias (${r.evidencias.length})</h5>
    ${r.evidencias.length ? `<div class="evidence-list">${r.evidencias.map(evidenceHtml).join('')}</div>` : '<p class="hint">Sin evidencias adjuntas.</p>'}
    <div class="report-actions">
      <button id="btnFocusReportPart" class="btn btn-ghost" type="button">Enfocar pieza</button>
      ${next ? `<button id="btnAdvanceReport" class="btn btn-report" type="button">Marcar: ${esc(next)}</button>` : ''}
      <button id="btnDeleteReport" class="btn btn-ghost btn-danger-ghost" type="button">Eliminar reporte</button>
    </div>`;
  $('btnFocusReportPart').addEventListener('click', () => {
    closeModal('reportsModal');
    selectPart(r.pieza, { focus: true });
  });
  const adv = $('btnAdvanceReport');
  if (adv) adv.addEventListener('click', () => {
    r.estado = next;
    r.historial.push({ estado: next, fecha: new Date().toISOString(), nota: 'Estado actualizado desde el panel de consulta' });
    saveReports();
    updateReportsBadge();
    renderReportDetail(r.folio);
    showToast(`Reporte ${r.folio} ahora está «${next}».`);
  });
  $('btnDeleteReport').addEventListener('click', () => {
    if (!confirm(`¿Eliminar el reporte ${r.folio}? Esta acción solo afecta esta copia local.`)) return;
    reports = reports.filter((x) => x.folio !== r.folio);
    selectedReportFolio = null;
    saveReports();
    updateReportsBadge();
    renderReports();
    $('reportDetail').innerHTML = '<p class="hint">Reporte eliminado. Selecciona otro reporte de la lista.</p>';
    showToast(`Reporte ${r.folio} eliminado.`);
  });
}
$('reportSearch').addEventListener('input', renderReports);
$('reportFilterEstado').addEventListener('change', renderReports);

function initReports() {
  populateReportPiezas();
  loadReports();
  updateReportsBadge();
  renderEvidenceList();
}

/* ================= CONDICIÓN SIMULADA (vibración / temperatura) ================= */
const fmt = (n, d = 0) => n.toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d });
function updateCondition(dt) {
  const r = state.rpmActual / NOMINAL.rpm;
  const fault = state.faultLevel; // falla simulada del rodamiento (escenario ficticio)
  const flicker = fault * Math.abs(Math.sin(performance.now() * 0.02)) * 1.3;
  state.vib = 0.4 + 1.7 * r * r + fault * 5.4 + flicker + (state.rpmActual > 50 ? Math.random() * 0.15 : 0);
  if (state.rpmActual < 60) state.vib *= state.rpmActual / 60;
  const tempTargetM = 24 + 58 * Math.min(1.25, Math.pow(r, 3));
  const tempTargetB = 24 + 26 * r * r + fault * 30 * Math.min(1, r * 2);
  state.tempMotor += (tempTargetM - state.tempMotor) * Math.min(1, dt * 0.06);
  state.tempBearing += (tempTargetB - state.tempBearing) * Math.min(1, dt * 0.08);
  // Vibración sana simulada del motor ACT-012 (sin falla asignada)
  state.vibMotor = 0.5 + 1.2 * r * r + (state.rpmActual > 50 ? Math.random() * 0.12 : 0);
  if (state.rpmActual < 60) state.vibMotor *= Math.max(0, state.rpmActual / 60);

  // DOM: la tarjeta muestra la condición del modelo de la pestaña activa
  const isPump = state.activeAsset === 'pump';
  const showVib = isPump ? state.vib : state.vibMotor;
  const showTemp = isPump ? state.tempBearing : state.tempMotor;
  $('valVib').textContent = `${fmt(showVib, 1)} mm/s`;
  $('barVib').style.width = `${Math.min(100, (showVib / 12) * 100)}%`;
  $('valTempB').textContent = `${fmt(showTemp, 0)} °C`;
  $('barTempB').style.width = `${Math.min(100, ((showTemp - 20) / 80) * 100)}%`;

  const pill = $('statusPill');
  if (state.rpmActual < 50) {
    pill.className = 'status-pill stopped';
    pill.innerHTML = `<span class="dot"></span>DETENIDO · ${isPump ? 'FALLA EN ACT-014' : 'MOTOR ACT-012'}`;
  } else if (isPump) {
    pill.className = 'status-pill fault-pill';
    pill.innerHTML = '<span class="dot"></span>FALLA SIMULADA · RODAMIENTO ACT-014';
  } else {
    pill.className = 'status-pill running';
    pill.innerHTML = '<span class="dot"></span>EN MARCHA · MOTOR ACT-012';
  }
}

/* ================= BUCLE PRINCIPAL ================= */
const clock = new THREE.Clock();
const _fp = new THREE.Vector3();
let teleAcc = 0;
let firstFrame = true;

function animate() {
  requestAnimationFrame(animate);
  // dt acotado (sin slow-motion en equipos lentos, sin saltos tras una pausa)
  const dt = Math.min(clock.getDelta(), 0.1);
  const t = clock.elapsedTime;

  // RPM reales con inercia (arranque/parada suaves)
  const target = state.on ? state.rpmTargetManual : 0;
  state.rpmActual += (target - state.rpmActual) * (1 - Math.exp(-dt / 0.75));
  if (Math.abs(target - state.rpmActual) < 0.5) state.rpmActual = target;

  // Giro del rotor (velocidad visual reducida para apreciar el giro)
  const r = state.rpmActual / NOMINAL.rpm;
  state.angle += r * 15 * dt;
  for (const g of rotatingAssemblies) g.rotation.x = state.angle;

  // Vibración del conjunto
  const v = state.vib || 0;
  pumpGroup.position.y = Math.sin(t * 68) * 0.0028 * v;
  pumpGroup.position.x = Math.cos(t * 54) * 0.0018 * v;
  pumpGroup.rotation.z = Math.sin(t * 61) * 0.0007 * v;

  // Partículas de flujo
  const flowSpeed = r;
  const explodeFade = Math.max(0, 1 - state.explode * 2.2);
  flowMat.opacity = state.showFlow ? 0.92 * Math.min(1, r * 1.6) * explodeFade : 0;
  flowPoints.visible = flowMat.opacity > 0.02 && state.activeAsset === 'pump';
  if (flowPoints.visible) {
    for (let i = 0; i < N_FLOW; i++) {
      const pt = flowParticles[i];
      pt.p += dt * 0.16 * flowSpeed * pt.jitter;
      if (pt.p > 1) { pt.p -= 1; pt.a = Math.random() * Math.PI * 2; pt.r = Math.sqrt(Math.random()) * 0.3; }
      flowPosition(pt, _fp);
      flowPos[i * 3] = _fp.x; flowPos[i * 3 + 1] = _fp.y; flowPos[i * 3 + 2] = _fp.z;
    }
    flowGeo.attributes.position.needsUpdate = true;
  }

  // Falla simulada: pulso rojo intermitente sobre el rodamiento
  const pulse = (Math.sin(t * 4.2) + 1) / 2;
  for (const m of faultMeshes) {
    const mt = m.material;
    if (mt && mt.emissive) {
      mt.emissive.setHex(0xff2a00);
      mt.emissiveIntensity = (0.12 + pulse * 1.5) * (0.35 + 0.65 * Math.min(1, r));
    }
  }

  // El marco de selección sigue a la pieza (rotación / vista explotada)
  if (selectionHelper && selectedId) {
    const b = partBox(selectedId);
    if (b) selectionHelper.box.copy(b);
  }

  // Vista explotada: transición suave hacia el objetivo (0/1)
  if (Math.abs(state.explode - state.explodeTarget) > 0.0005) {
    setExplode(state.explode + (state.explodeTarget - state.explode) * Math.min(1, dt * 3));
  }

  // Indicadores de condición a ~10 Hz
  teleAcc += dt;
  if (teleAcc > 0.09) { updateCondition(teleAcc); teleAcc = 0; }

  // Animación de cámara
  if (camAnim) {
    camAnim.t += dt / camAnim.dur;
    const k = Math.min(1, camAnim.t);
    const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    camera.position.lerpVectors(camAnim.fromPos, camAnim.toPos, e);
    controls.target.lerpVectors(camAnim.fromTgt, camAnim.toTgt, e);
    if (k >= 1) camAnim = null;
  }
  controls.update();
  renderer.render(scene, camera);
  updateLabels(state.showLabels);

  if (firstFrame) {
    firstFrame = false;
    window.__pumpReady = true;
    document.getElementById('loadingOverlay').classList.add('done');
  }
}

// ---------- Arranque ----------
window.__pumpState = state; // gancho de depuración/verificación
document.body.classList.add('running');
setXray(true);
setExplode(0);
initReports();
camera.position.set(...VIEWS.pump[0]);
controls.target.set(...VIEWS.pump[1]);
setActiveAsset('pump', { fly: false }); // abre en la pestaña ACT-014, ficha en el rodamiento con falla
updateCondition(0.1);
animate();

// ---------- Resize ----------
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
