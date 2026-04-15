// ═══════════════════════════════════════════════════════
// Mini 3D scenes for date card backgrounds — simple,
// beautiful, illustrative scenes per category
// ═══════════════════════════════════════════════════════
import * as THREE from 'three';

const CATEGORY_BUILDERS = {
  nature: buildNatureScene,
  food: buildFoodScene,
  creative: buildCreativeScene,
  social: buildSocialScene,
  explore: buildExploreScene,
  chill: buildChillScene,
};

export function buildMiniScene(scene, dateData) {
  const builder = CATEGORY_BUILDERS[dateData.category] || buildChillScene;
  return builder(scene, dateData);
}

function buildNatureScene(scene, dateData) {
  const objs = [];

  // Soft ground
  const groundGeo = new THREE.CircleGeometry(8, 32);
  const groundMat = new THREE.MeshStandardMaterial({ color: 0x0d1210, roughness: 0.95 });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.3;
  scene.add(ground);
  objs.push(ground);

  // Warm horizon glow
  const skyCanvas = document.createElement('canvas');
  skyCanvas.width = 256;
  skyCanvas.height = 256;
  const ctx = skyCanvas.getContext('2d');
  const gradient = ctx.createRadialGradient(128, 200, 10, 128, 128, 180);
  gradient.addColorStop(0, '#e8439330');
  gradient.addColorStop(0.4, '#c4456920');
  gradient.addColorStop(1, '#00000000');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);
  const skyTex = new THREE.CanvasTexture(skyCanvas);
  const skyGeo = new THREE.PlaneGeometry(16, 10);
  const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, transparent: true, depthWrite: false });
  const sky = new THREE.Mesh(skyGeo, skyMat);
  sky.position.set(0, 3, -6);
  scene.add(sky);
  objs.push(sky);

  // Sun/Moon
  const sunGeo = new THREE.SphereGeometry(0.8, 20, 20);
  const sunMat = new THREE.MeshBasicMaterial({ color: dateData.id === 18 ? 0xddeeff : 0xffaa44 });
  const sun = new THREE.Mesh(sunGeo, sunMat);
  sun.position.set(0, 3, -5);
  scene.add(sun);
  objs.push(sun);

  // Warm light
  const warmLight = new THREE.PointLight(dateData.id === 18 ? 0x8888ff : 0xffaa44, 2, 15);
  warmLight.position.copy(sun.position);
  scene.add(warmLight);
  objs.push(warmLight);

  // Ambient
  const amb = new THREE.AmbientLight(0x221133, 0.6);
  scene.add(amb);
  objs.push(amb);

  return objs;
}

function buildFoodScene(scene) {
  const objs = [];

  // Kitchen counter
  const counterGeo = new THREE.BoxGeometry(4, 0.8, 2);
  const counterMat = new THREE.MeshStandardMaterial({ color: 0x2a1a35, roughness: 0.4 });
  const counter = new THREE.Mesh(counterGeo, counterMat);
  counter.position.set(0, 0.2, -1);
  scene.add(counter);
  objs.push(counter);

  // Warm light
  const light = new THREE.PointLight(0xffaa66, 2, 10);
  light.position.set(0, 4, 0);
  scene.add(light);
  objs.push(light);

  const amb = new THREE.AmbientLight(0x221133, 0.6);
  scene.add(amb);
  objs.push(amb);

  // Cute items
  const colors = [0xff4444, 0x44ff44, 0xffaa22, 0xff69b4, 0xffff44];
  colors.forEach((color, i) => {
    const geo = new THREE.SphereGeometry(0.12, 10, 10);
    const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.5 });
    const item = new THREE.Mesh(geo, mat);
    item.position.set(-1.2 + i * 0.6, 0.74, -0.8);
    scene.add(item);
    objs.push(item);
  });

  return objs;
}

function buildCreativeScene(scene) {
  const objs = [];

  // Soft light
  const light = new THREE.PointLight(0xff69b4, 2, 12);
  light.position.set(0, 4, 2);
  scene.add(light);
  objs.push(light);

  const amb = new THREE.AmbientLight(0x221133, 0.6);
  scene.add(amb);
  objs.push(amb);

  // Easel / canvas
  const canvasGeo = new THREE.PlaneGeometry(2.2, 1.8);
  const canvasCanvas = document.createElement('canvas');
  canvasCanvas.width = 256;
  canvasCanvas.height = 200;
  const ctx = canvasCanvas.getContext('2d');
  ctx.fillStyle = '#f8f0ff';
  ctx.fillRect(0, 0, 256, 200);

  // Cute watercolor splotches
  const colors = ['#e84393', '#fd79a8', '#f9ca24', '#74b9ff', '#a29bfe'];
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)] + '60';
    ctx.beginPath();
    ctx.arc(30 + Math.random() * 196, 30 + Math.random() * 140, 15 + Math.random() * 25, 0, Math.PI * 2);
    ctx.fill();
  }

  const canvasTex = new THREE.CanvasTexture(canvasCanvas);
  const canvasMat = new THREE.MeshBasicMaterial({ map: canvasTex });
  const c = new THREE.Mesh(canvasGeo, canvasMat);
  c.position.set(0, 1.5, -1.5);
  scene.add(c);
  objs.push(c);

  return objs;
}

function buildSocialScene(scene) {
  const objs = [];

  // Neon lights
  const pinkLight = new THREE.PointLight(0xe84393, 2, 12);
  pinkLight.position.set(-2, 3, 1);
  scene.add(pinkLight);
  objs.push(pinkLight);

  const blueLight = new THREE.PointLight(0x74b9ff, 2, 12);
  blueLight.position.set(2, 3, 1);
  scene.add(blueLight);
  objs.push(blueLight);

  const amb = new THREE.AmbientLight(0x150a22, 0.5);
  scene.add(amb);
  objs.push(amb);

  // Music notes or floating shapes
  for (let i = 0; i < 6; i++) {
    const geo = new THREE.OctahedronGeometry(0.15 + Math.random() * 0.15);
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color().setHSL(0.85 + Math.random() * 0.15, 0.7, 0.5),
      emissive: new THREE.Color().setHSL(0.85 + Math.random() * 0.15, 0.5, 0.2),
      emissiveIntensity: 0.3,
    });
    const shape = new THREE.Mesh(geo, mat);
    shape.position.set(
      (Math.random() - 0.5) * 4,
      1 + Math.random() * 3,
      (Math.random() - 0.5) * 3
    );
    scene.add(shape);
    objs.push(shape);
  }

  return objs;
}

function buildExploreScene(scene) {
  const objs = [];

  // Path with lanterns
  const amb = new THREE.AmbientLight(0x1a0e28, 0.5);
  scene.add(amb);
  objs.push(amb);

  // Ground path
  const groundGeo = new THREE.PlaneGeometry(10, 10);
  const groundMat = new THREE.MeshStandardMaterial({ color: 0x0d0d18, roughness: 0.9 });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);
  objs.push(ground);

  // Glowing path markers
  for (let i = 0; i < 5; i++) {
    const markerGeo = new THREE.SphereGeometry(0.15, 12, 12);
    const markerMat = new THREE.MeshStandardMaterial({
      color: 0xf9ca24,
      emissive: 0xf9ca24,
      emissiveIntensity: 0.4,
    });
    const marker = new THREE.Mesh(markerGeo, markerMat);
    marker.position.set(-2 + i * 1, 0.3, -2 + i * 0.5);
    scene.add(marker);
    objs.push(marker);

    const light = new THREE.PointLight(0xf9ca24, 0.3, 3);
    light.position.copy(marker.position);
    scene.add(light);
    objs.push(light);
  }

  return objs;
}

function buildChillScene(scene) {
  const objs = [];

  // Soft cozy light
  const warmLight = new THREE.PointLight(0xffaa66, 1.8, 12);
  warmLight.position.set(0, 4, 2);
  scene.add(warmLight);
  objs.push(warmLight);

  const amb = new THREE.AmbientLight(0x1a0e28, 0.5);
  scene.add(amb);
  objs.push(amb);

  // Floating candles
  for (let i = 0; i < 5; i++) {
    const candleGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.25, 8);
    const candleMat = new THREE.MeshStandardMaterial({ color: 0xffeedd });
    const candle = new THREE.Mesh(candleGeo, candleMat);
    const angle = (i / 5) * Math.PI * 2;
    candle.position.set(Math.cos(angle) * 2, 0.5, Math.sin(angle) * 2);
    scene.add(candle);
    objs.push(candle);

    const flameGeo = new THREE.SphereGeometry(0.035, 6, 6);
    const flameMat = new THREE.MeshBasicMaterial({ color: 0xffaa22 });
    const flame = new THREE.Mesh(flameGeo, flameMat);
    flame.position.set(Math.cos(angle) * 2, 0.66, Math.sin(angle) * 2);
    scene.add(flame);
    objs.push(flame);

    const cLight = new THREE.PointLight(0xffaa22, 0.2, 3);
    cLight.position.copy(flame.position);
    scene.add(cLight);
    objs.push(cLight);
  }

  return objs;
}
