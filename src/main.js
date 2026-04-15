// ═══════════════════════════════════════════════════════
// SIMP CHONG — Main Controller
// A romantic 3D love experience, not a game.
// ═══════════════════════════════════════════════════════
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { DATE_IDEAS, LOADING_QUOTES } from './data.js';
import { loveState } from './state.js';
import { LandingScene } from './landing.js';
import { GalaxyScene } from './galaxy.js';
import { buildMiniScene } from './miniScenes.js';
import { HeartBurst, FloatingHearts, SparkleParticles, StarField } from './effects.js';

// ─── DOM ───
const canvas = document.getElementById('game-canvas');
const loadingScreen = document.getElementById('loading-screen');
const loaderBar = document.getElementById('loader-bar');
const loaderTip = document.getElementById('loader-tip');
const hud = document.getElementById('hud');
const hudLevel = document.getElementById('hud-level');
const hudTitle = document.getElementById('hud-title');
const hudProgress = document.getElementById('hud-progress');
const hudHearts = document.getElementById('hud-hearts');
const progressRingFill = document.getElementById('progress-ring-fill');
const btnHome = document.getElementById('btn-home');
const btnBack = document.getElementById('btn-back');
const dateCard = document.getElementById('date-card');
const cardNumber = document.getElementById('card-number');
const cardTitle = document.getElementById('card-title');
const cardDesc = document.getElementById('card-desc');
const cardInstruction = document.getElementById('card-instruction');
const btnWeDidThis = document.getElementById('btn-we-did-this');
const cardCompletedText = document.getElementById('card-completed-text');
const heartExplosionDiv = document.getElementById('heart-explosion');

// ─── Three.js ───
const renderer = new THREE.WebGLRenderer({
  canvas, antialias: true, alpha: false, powerPreference: 'high-performance',
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 200);
camera.position.set(0, 2.8, 9);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.maxDistance = 35;
controls.minDistance = 2;
controls.maxPolarAngle = Math.PI * 0.85;
controls.enablePan = true;
controls.panSpeed = 0.5;

// ─── State ───
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
const pointerPos = new THREE.Vector2();

let currentView = 'loading';
let currentScene = null;
let currentDateData = null;
let miniSceneObjects = [];
let explosions = [];
let clock = new THREE.Clock();
let cameraTarget = { position: new THREE.Vector3(0, 2.8, 9), lookAt: new THREE.Vector3(0, 1.8, 0) };
let cameraLookAt = new THREE.Vector3(0, 1.8, 0);

// Date card sub-scene effects
let cardStars = null;
let cardSparkles = null;
let cardHearts = null;

// ─── Loading ───
function startLoading() {
  loaderTip.textContent = LOADING_QUOTES[Math.floor(Math.random() * LOADING_QUOTES.length)];
  let progress = 0;
  const tipInterval = setInterval(() => {
    loaderTip.textContent = LOADING_QUOTES[Math.floor(Math.random() * LOADING_QUOTES.length)];
  }, 2500);

  const loadInterval = setInterval(() => {
    progress += Math.random() * 12 + 4;
    if (progress >= 100) {
      progress = 100;
      clearInterval(loadInterval);
      clearInterval(tipInterval);
      setTimeout(() => {
        loadingScreen.style.opacity = '0';
        loadingScreen.style.transition = 'opacity 0.7s ease';
        setTimeout(() => {
          loadingScreen.classList.add('hidden');
          switchToLanding();
        }, 700);
      }, 400);
    }
    loaderBar.style.width = `${progress}%`;
  }, 220);
}

// ─── View Switching ───
function clearScene() {
  if (currentScene) { currentScene.dispose(); currentScene = null; }
  clearMiniScene();
  for (const e of explosions) { if (e.alive) e.dispose(); }
  explosions = [];
}

function clearMiniScene() {
  for (const obj of miniSceneObjects) scene.remove(obj);
  miniSceneObjects = [];
  if (cardStars) { cardStars.dispose(); cardStars = null; }
  if (cardSparkles) { cardSparkles.dispose(); cardSparkles = null; }
  if (cardHearts) { cardHearts.dispose(); cardHearts = null; }
}

function switchToLanding() {
  clearScene();
  currentView = 'landing';
  currentDateData = null;
  hud.classList.add('hidden');
  btnBack.classList.add('hidden');
  dateCard.classList.add('hidden');

  currentScene = new LandingScene();
  currentScene.build(scene);
  const cam = currentScene.getCameraPosition();
  cameraTarget = cam;
  controls.target.copy(cam.lookAt);
  controls.enablePan = false;
  controls.maxDistance = 15;
  updateHUD();
}

function switchToGalaxy() {
  clearScene();
  currentView = 'galaxy';
  currentDateData = null;
  hud.classList.remove('hidden');
  btnBack.classList.remove('hidden');
  dateCard.classList.add('hidden');

  currentScene = new GalaxyScene();
  currentScene.build(scene);
  const cam = currentScene.getCameraPosition();
  cameraTarget = cam;
  controls.target.copy(cam.lookAt);
  controls.enablePan = true;
  controls.maxDistance = 40;
  updateHUD();
}

function showDateCard(dateData) {
  currentDateData = dateData;
  currentView = 'card';

  // Populate card text
  cardNumber.textContent = String(dateData.id).padStart(2, '0');
  cardTitle.textContent = dateData.title;
  cardDesc.textContent = dateData.desc;

  const completed = loveState.isCompleted(dateData.id);
  if (completed) {
    btnWeDidThis.classList.add('completed');
    btnWeDidThis.innerHTML = '<span class="heart-btn-icon">💖</span> Already a beautiful memory';
    btnWeDidThis.disabled = true;
    cardCompletedText.classList.remove('hidden');
    cardInstruction.textContent = 'This one is part of your love story now ✨';
  } else {
    btnWeDidThis.classList.remove('completed');
    btnWeDidThis.innerHTML = '<span class="heart-btn-icon">❤️</span> We Did This!';
    btnWeDidThis.disabled = false;
    cardCompletedText.classList.add('hidden');
    cardInstruction.textContent = 'Have you done this beautiful date?';
  }

  // Build mini 3D scene behind the card
  clearMiniScene();
  miniSceneObjects = buildMiniScene(scene, dateData);
  cardStars = new StarField(scene, 250);
  cardSparkles = new SparkleParticles(scene, 60, 15);
  cardHearts = new FloatingHearts(scene, 8, 12);

  dateCard.classList.remove('hidden');
}

function closeDateCard() {
  dateCard.classList.add('hidden');
  clearMiniScene();
  currentDateData = null;
  currentView = 'galaxy';
}

// ─── HUD ───
function updateHUD() {
  const count = loveState.completedCount;
  const hearts = loveState.hearts;
  const pct = loveState.percentage;

  hudLevel.textContent = count;
  hudTitle.textContent = count === 0 ? 'Start Your Journey' :
                         count < 10 ? 'New Lovers' :
                         count < 25 ? 'Growing Together' :
                         count < 40 ? 'Deeply Connected' :
                         count < 50 ? 'Almost There' : 'Forever in Love';
  hudProgress.textContent = `${count} / 50 dates completed (${pct}%)`;
  hudHearts.textContent = hearts;

  const circumference = 2 * Math.PI * 26;
  const offset = circumference - (pct / 100) * circumference;
  progressRingFill.style.strokeDashoffset = offset;
}

// ─── Heart Explosion (CSS) ───
function triggerHeartExplosion() {
  heartExplosionDiv.classList.remove('hidden');
  heartExplosionDiv.innerHTML = '';
  const emojis = ['❤️', '💖', '💕', '💗', '💘', '💝', '🌸', '✨'];
  for (let i = 0; i < 25; i++) {
    const h = document.createElement('span');
    h.className = 'floating-heart';
    h.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    h.style.left = `${20 + Math.random() * 60}%`;
    h.style.top = `${40 + Math.random() * 30}%`;
    h.style.animationDelay = `${Math.random() * 0.6}s`;
    h.style.fontSize = `${1.2 + Math.random() * 1.5}rem`;
    heartExplosionDiv.appendChild(h);
  }
  setTimeout(() => { heartExplosionDiv.classList.add('hidden'); }, 3000);
}

// ─── We Did This ───
function handleWeDidThis() {
  if (!currentDateData || loveState.isCompleted(currentDateData.id)) return;

  loveState.markCompleted(currentDateData.id);

  // 3D heart burst
  const burst = new HeartBurst(scene, new THREE.Vector3(0, 2, 0));
  explosions.push(burst);

  // CSS heart explosion
  triggerHeartExplosion();

  // Update card UI
  btnWeDidThis.classList.add('completed');
  btnWeDidThis.innerHTML = '<span class="heart-btn-icon">💖</span> Already a beautiful memory';
  btnWeDidThis.disabled = true;
  cardCompletedText.classList.remove('hidden');
  cardInstruction.textContent = 'This one is part of your love story now ✨';

  updateHUD();
}

// ─── Interactions ───
function onPointerDown(event) {
  if (currentView === 'card') return; // card is an overlay, handled by HTML

  const rect = canvas.getBoundingClientRect();
  const cx = (event.clientX ?? event.touches?.[0]?.clientX) ?? 0;
  const cy = (event.clientY ?? event.touches?.[0]?.clientY) ?? 0;
  mouse.set(((cx - rect.left) / rect.width) * 2 - 1, -((cy - rect.top) / rect.height) * 2 + 1);

  raycaster.setFromCamera(mouse, camera);
  if (!currentScene) return;

  const interactables = currentScene.getInteractables();
  const allMeshes = [];

  for (const obj of interactables) {
    if (obj.isMesh) allMeshes.push(obj);
    else if (obj.isGroup || obj.isObject3D) {
      obj.traverse(child => { if (child.isMesh) allMeshes.push(child); });
    }
  }

  const intersects = raycaster.intersectObjects(allMeshes, false);
  if (intersects.length === 0) return;

  if (currentView === 'landing') {
    let obj = intersects[0].object;
    while (obj && !obj.userData.action) obj = obj.parent;
    if (obj?.userData.action === 'start') switchToGalaxy();
  } else if (currentView === 'galaxy') {
    let obj = intersects[0].object;
    while (obj && obj.userData.dateId === undefined) obj = obj.parent;
    if (obj?.userData.dateId !== undefined) {
      const dateData = DATE_IDEAS.find(d => d.id === obj.userData.dateId);
      if (dateData) {
        // Smooth zoom toward the orb
        const pos = obj.position.clone();
        cameraTarget = {
          position: pos.clone().add(new THREE.Vector3(0, 1.5, 4)),
          lookAt: pos.clone(),
        };
        setTimeout(() => showDateCard(dateData), 500);
      }
    }
  }
}

function onPointerMove(event) {
  const rect = canvas.getBoundingClientRect();
  const cx = (event.clientX ?? event.touches?.[0]?.clientX ?? 0);
  const cy = (event.clientY ?? event.touches?.[0]?.clientY ?? 0);
  pointerPos.set(((cx - rect.left) / rect.width) * 2 - 1, -((cy - rect.top) / rect.height) * 2 + 1);

  canvas.style.cursor = 'default';
  if (!currentScene || currentView === 'card') return;

  raycaster.setFromCamera(pointerPos, camera);
  const interactables = currentScene.getInteractables();
  const allMeshes = [];
  for (const obj of interactables) {
    if (obj.isMesh) allMeshes.push(obj);
    else if (obj.isGroup || obj.isObject3D) {
      obj.traverse(child => { if (child.isMesh) allMeshes.push(child); });
    }
  }
  const intersects = raycaster.intersectObjects(allMeshes, false);
  if (intersects.length > 0) canvas.style.cursor = 'pointer';
}

// ─── Camera Animation ───
function updateCamera(dt) {
  const lerpSpeed = 1.8 * dt;
  camera.position.lerp(cameraTarget.position, Math.min(lerpSpeed, 1));
  cameraLookAt.lerp(cameraTarget.lookAt, Math.min(lerpSpeed, 1));

  // Subtle parallax on landing
  if (currentView === 'landing') {
    const px = pointerPos.x * 0.25;
    const py = pointerPos.y * 0.12;
    camera.position.x += (cameraTarget.position.x + px - camera.position.x) * 0.015;
    camera.position.y += (cameraTarget.position.y + py - camera.position.y) * 0.015;
  }
}

// ─── Render Loop ───
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const time = clock.getElapsedTime();

  controls.update();
  updateCamera(dt);

  if (currentScene) currentScene.update(time);

  // Card sub-scene effects
  if (cardStars) cardStars.update(time);
  if (cardSparkles) cardSparkles.update(time);
  if (cardHearts) cardHearts.update(time);

  // Explosions
  for (let i = explosions.length - 1; i >= 0; i--) {
    explosions[i].update(dt);
    if (!explosions[i].alive) explosions.splice(i, 1);
  }

  renderer.render(scene, camera);
}

// ─── Event Listeners ───
canvas.addEventListener('pointerdown', onPointerDown);
canvas.addEventListener('pointermove', onPointerMove);
canvas.addEventListener('touchstart', e => { e.preventDefault(); onPointerDown(e); }, { passive: false });

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

btnHome.addEventListener('click', switchToLanding);
btnBack.addEventListener('click', () => {
  if (currentView === 'card') {
    closeDateCard();
  } else if (currentView === 'galaxy') {
    switchToLanding();
  }
});

btnWeDidThis.addEventListener('click', handleWeDidThis);

// Close date card when clicking outside the card
dateCard.addEventListener('click', (e) => {
  if (e.target === dateCard) closeDateCard();
});

// ─── Start ───
startLoading();
animate();
