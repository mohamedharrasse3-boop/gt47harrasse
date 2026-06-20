// =====================================================
// GT47HARRASSE0 — main orchestrator
// HARRASSE STUDIOS · Made in Morocco
// =====================================================
import * as THREE from 'three';
import { Sky } from 'three/addons/objects/Sky.js';

import { Input, IS_TOUCH } from './input.js';
import { setupTouchControls, showTouchUI } from './touch.js';
import { tryMove, BOUNDS } from './collision.js';
import { createPlayer, animatePlayerWalk, setPlayerSkydivePose } from './entities/player.js';
import { createVehicle, updateVehicle } from './entities/vehicle.js';
import { createPlane, createParachute } from './entities/plane.js';
import { createGround, createRoads } from './world/terrain.js';
import { createBuildings } from './world/buildings.js';
import { createWater, updateWater } from './world/water.js';
import { scatterPalms } from './world/trees.js';
import { spawnNPCs, updateNPCs } from './world/npcs.js';

// =====================================================
// DOM elements
// =====================================================
const canvas = document.getElementById('game-canvas');
const menu = document.getElementById('menu');
const loading = document.getElementById('loading');
const hud = document.getElementById('hud');
const subtitle = document.getElementById('subtitle');
const speedo = document.getElementById('speedo');
const speedValue = document.getElementById('speed-value');
const carName = document.getElementById('car-name');
const promptEl = document.getElementById('prompt');
const minimapCv = document.getElementById('minimap-canvas');
const minimapCtx = minimapCv.getContext('2d');
const pauseMenu = document.getElementById('pause-menu');

// =====================================================
// Renderer
// =====================================================
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, IS_TOUCH ? 1.5 : 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = !IS_TOUCH; // disable shadows on mobile for perf
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.75;
renderer.outputColorSpace = THREE.SRGBColorSpace;

// =====================================================
// State
// =====================================================
const state = {
  phase: 'menu',          // menu | intro | world
  paused: false,
  introPhase: 'plane',    // plane | falling | parachute | landed
  introTimer: 0,
  waitingJump: false,

  player: null,
  parachute: null,
  plane: null,
  vehicles: [],
  npcs: [],
  vehicle: null,
  water: null,

  yaw: 0,
  pitch: -0.18,
  velocity: new THREE.Vector3(),
};

let scene, sun;
let introCamera, gameCamera, currentCamera;

window.addEventListener('resize', () => {
  renderer.setSize(window.innerWidth, window.innerHeight);
  if (introCamera) {
    introCamera.aspect = window.innerWidth / window.innerHeight;
    introCamera.updateProjectionMatrix();
  }
  if (gameCamera) {
    gameCamera.aspect = window.innerWidth / window.innerHeight;
    gameCamera.updateProjectionMatrix();
  }
});

// =====================================================
// Build the world
// =====================================================
function buildWorld() {
  scene = new THREE.Scene();

  // Sky
  const sky = new Sky();
  sky.scale.setScalar(10000);
  scene.add(sky);
  const skyU = sky.material.uniforms;
  skyU['turbidity'].value = 8;
  skyU['rayleigh'].value = 1.4;
  skyU['mieCoefficient'].value = 0.005;
  skyU['mieDirectionalG'].value = 0.8;

  const phi = THREE.MathUtils.degToRad(90 - 38);
  const theta = THREE.MathUtils.degToRad(170);
  sun = new THREE.Vector3();
  sun.setFromSphericalCoords(1, phi, theta);
  skyU['sunPosition'].value.copy(sun);

  // Lights
  scene.add(new THREE.AmbientLight(0xffeedd, 0.5));

  const dir = new THREE.DirectionalLight(0xfff2dd, 1.3);
  dir.position.copy(sun).multiplyScalar(150);
  dir.target.position.set(0, 0, 0);
  if (!IS_TOUCH) {
    dir.castShadow = true;
    dir.shadow.mapSize.set(2048, 2048);
    dir.shadow.camera.left = -160;
    dir.shadow.camera.right = 160;
    dir.shadow.camera.top = 160;
    dir.shadow.camera.bottom = -160;
    dir.shadow.camera.near = 0.5;
    dir.shadow.camera.far = 500;
    dir.shadow.bias = -0.0005;
  }
  scene.add(dir);
  scene.add(dir.target);

  scene.add(new THREE.HemisphereLight(0x88bbee, 0x553322, 0.4));

  scene.fog = new THREE.Fog(0xc8d8e0, 220, 700);

  scene.add(createGround(600));
  scene.add(createRoads());
  scene.add(createBuildings());

  state.water = createWater(scene, sun);
  scene.add(state.water);

  scatterPalms(scene, IS_TOUCH ? 50 : 90, 230);

  state.npcs = spawnNPCs(scene, IS_TOUCH ? 18 : 30);

  const spawns = [
    { type: 'dacia',        x: 14,  z: 0,   r: 0 },
    { type: 'dacia',        x: -16, z: 22,  r: Math.PI / 6 },
    { type: 'mercedes207',  x: 38,  z: 50,  r: 0.5 },
    { type: 'taxi',         x: -42, z: -8,  r: -0.4 },
    { type: 'taxi',         x: 64,  z: 14,  r: 0.2 },
    { type: 'peugeot',      x: -25, z: -52, r: Math.PI / 2 },
    { type: 'peugeot',      x: 72,  z: -32, r: -1.2 },
    { type: 'mercedes207',  x: -82, z: 42,  r: 1.0 },
    { type: 'renault',      x: 22,  z: -78, r: -0.3 },
    { type: 'renault',      x: -58, z: 78,  r: 0.8 },
    { type: 'taxi',         x: 95,  z: 110, r: 0 },
  ];
  for (const s of spawns) {
    const v = createVehicle(s.type);
    v.position.set(s.x, 0, s.z);
    v.rotation.y = s.r;
    scene.add(v);
    state.vehicles.push(v);
  }
}

// =====================================================
// Intro: skydive
// =====================================================
function startIntro() {
  if (!scene) buildWorld();

  introCamera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 4000);
  gameCamera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 2000);
  currentCamera = introCamera;

  state.plane = createPlane();
  state.plane.position.set(-200, 220, 30);
  scene.add(state.plane);

  state.player = createPlayer();
  state.player.position.copy(state.plane.position);
  state.player.position.y -= 1.5;
  scene.add(state.player);

  state.parachute = createParachute();
  state.parachute.visible = false;
  state.player.add(state.parachute);

  state.phase = 'intro';
  state.introPhase = 'plane';
  state.introTimer = 0;
  state.waitingJump = false;
  state.velocity.set(0, 0, 0);

  // Show touch UI for intro (so they can jump on mobile)
  if (IS_TOUCH) showTouchUI(true);

  setSubtitle('فــــــاس · الحي الجامعي');
  setTimeout(() => {
    if (state.phase === 'intro' && state.introPhase === 'plane') {
      setSubtitle('فوق سماء فاس · على متن طائرة HARRASSE ✈');
    }
  }, 2400);
  setTimeout(() => {
    if (state.phase === 'intro' && state.introPhase === 'plane') {
      const hint = IS_TOUCH ? 'اضغط زر <span class="kbd">↑</span> للقفز!' : 'اضغط <kbd>SPACE</kbd> للقفز!';
      setSubtitle(hint);
      state.waitingJump = true;
    }
  }, 5000);
}

function updateIntro(dt) {
  state.introTimer += dt;

  if (state.plane?.userData?.propeller) {
    state.plane.userData.propeller.rotation.x += 30 * dt;
  }

  if (state.introPhase === 'plane') {
    state.plane.position.x += 28 * dt;
    state.player.position.copy(state.plane.position);
    state.player.position.y -= 1.5;
    state.player.rotation.set(0, Math.PI / 2, 0);

    const camOff = new THREE.Vector3(15, 6, 30);
    introCamera.position.copy(state.plane.position).add(camOff);
    introCamera.lookAt(state.plane.position);

    if (state.introTimer > 12 || (state.waitingJump && Input.wasPressed(' '))) {
      state.introPhase = 'falling';
      state.introTimer = 0;
      state.velocity.set(0, -2, 0);
      const hint = IS_TOUCH ? 'اضغط <span class="kbd">↑</span> لفتح المظلة' : 'اضغط <kbd>SPACE</kbd> لفتح المظلة';
      setSubtitle('AAAA! ' + hint);
      setPlayerSkydivePose(state.player, true);
    }
  } else if (state.introPhase === 'falling') {
    state.velocity.y -= 18 * dt;
    state.velocity.y = Math.max(state.velocity.y, -55);
    state.player.position.x += state.velocity.x * dt;
    state.player.position.y += state.velocity.y * dt;
    state.player.position.z += state.velocity.z * dt;

    state.plane.position.x += 28 * dt;

    const camOff = new THREE.Vector3(0, 5, -10);
    const camTarget = state.player.position.clone().add(camOff);
    introCamera.position.lerp(camTarget, 0.18);
    introCamera.lookAt(state.player.position);

    state.player.rotation.y += dt * 0.6;

    if (Input.wasPressed(' ') && state.player.position.y > 25) {
      openParachute();
    } else if (state.player.position.y < 60) {
      openParachute();
    }
  } else if (state.introPhase === 'parachute') {
    let dx = 0, dz = 0;
    if (Input.isDown('w')) dz += 1;
    if (Input.isDown('s')) dz -= 1;
    if (Input.isDown('a')) dx -= 1;
    if (Input.isDown('d')) dx += 1;
    const len = Math.hypot(dx, dz);
    if (len > 0) { dx /= len; dz /= len; }

    state.velocity.x = dx * 7;
    state.velocity.z = dz * 7;
    state.velocity.y = -5.5;

    state.player.position.x += state.velocity.x * dt;
    state.player.position.y += state.velocity.y * dt;
    state.player.position.z += state.velocity.z * dt;

    if (len > 0) {
      state.player.rotation.y = Math.atan2(state.velocity.x, state.velocity.z);
    }
    state.player.rotation.z = Math.sin(state.introTimer * 1.5) * 0.04;

    const camOff = new THREE.Vector3(
      Math.sin(state.player.rotation.y + Math.PI) * 12,
      8,
      Math.cos(state.player.rotation.y + Math.PI) * 12,
    );
    const camTarget = state.player.position.clone().add(camOff);
    introCamera.position.lerp(camTarget, 0.12);
    introCamera.lookAt(state.player.position);

    if (state.player.position.y <= 0.05) {
      land();
    }
  }
}

function openParachute() {
  state.introPhase = 'parachute';
  state.parachute.visible = true;
  state.velocity.y = -5.5;
  state.player.rotation.set(0, state.player.rotation.y, 0);
  setPlayerSkydivePose(state.player, false);
  const hint = IS_TOUCH ? 'تحكم بالعصا اليسرى' : 'تحكم بـ <kbd>WASD</kbd>';
  setSubtitle('المظلة مفتوحة! ' + hint);
}

function land() {
  state.player.position.y = 0;
  state.player.rotation.set(0, 0, 0);
  state.parachute.visible = false;
  state.introPhase = 'landed';
  setPlayerSkydivePose(state.player, false);

  state.phase = 'world';
  currentCamera = gameCamera;
  hud.classList.remove('hidden');
  if (IS_TOUCH) showTouchUI(true);

  // Camera: behind player
  state.yaw = 0;
  state.pitch = -0.18;
  updateCamera(0);

  setSubtitle('وصلت لفاس! استكشف الحي الجامعي 🇲🇦');
  setTimeout(() => hideSubtitle(), 4500);

  setTimeout(() => {
    if (state.phase === 'world' && !state.paused) {
      const hint = IS_TOUCH
        ? 'العصا للحركة · اسحب الشاشة للكاميرا'
        : 'انقر على الشاشة لتفعيل الفأرة';
      setSubtitle(hint);
      setTimeout(() => hideSubtitle(), 5000);
    }
  }, 5000);
}

// =====================================================
// Gameplay
// =====================================================
function updateWorld(dt) {
  if (state.paused) return;

  if (state.vehicle) updateDriving(dt);
  else updateOnFoot(dt);

  // Camera rotation
  const m = Input.consumeMouse();
  if (state.vehicle) {
    // While driving, only allow pitch adjustment (no yaw)
    state.pitch -= m.y * 0.0028;
  } else {
    state.yaw -= m.x * 0.0028;
    state.pitch -= m.y * 0.0028;
  }
  state.pitch = Math.max(-1.2, Math.min(0.5, state.pitch));

  updateCamera(dt);
  updateNPCs(state.npcs, dt);
  drawMinimap();
}

function updateOnFoot(dt) {
  speedo.classList.add('hidden');

  // Read movement (keyboard OR joystick)
  let mx = 0, mz = 0;
  if (Input.isDown('w')) mz += 1;
  if (Input.isDown('s')) mz -= 1;
  if (Input.isDown('a')) mx -= 1;
  if (Input.isDown('d')) mx += 1;

  // Joystick analog (overrides if larger)
  const ax = Input.touchAxis.x;
  const ay = Input.touchAxis.y;
  const aLen = Math.hypot(ax, ay);
  if (aLen > 0.15) {
    mx = ax;
    mz = -ay;  // joystick Y up = forward
  }

  const len = Math.hypot(mx, mz);
  let actualSpeed = 0;
  const intensity = Math.min(1, len);
  const running = Input.isDown('shift');
  const baseSpeed = running ? 7 : 3.2;
  const speed = baseSpeed * intensity;

  if (len > 0.05) {
    const inv = 1 / Math.max(len, 0.0001);
    const nx = mx * inv;
    const nz = mz * inv;
    const fwd = new THREE.Vector3(Math.sin(state.yaw), 0, Math.cos(state.yaw));
    const right = new THREE.Vector3(Math.sin(state.yaw + Math.PI / 2), 0, Math.cos(state.yaw + Math.PI / 2));
    const move = new THREE.Vector3();
    move.addScaledVector(fwd, nz);
    move.addScaledVector(right, nx);
    move.normalize().multiplyScalar(speed * dt);

    // Apply collision-aware movement
    const result = tryMove(
      state.player.position.x, state.player.position.z,
      state.player.position.x + move.x, state.player.position.z + move.z,
      0.55, BOUNDS.walk
    );
    state.player.position.x = result.x;
    state.player.position.z = result.z;
    state.player.rotation.y = Math.atan2(move.x, move.z);
    actualSpeed = speed;
  }

  state.player.position.y = 0;
  animatePlayerWalk(state.player, actualSpeed, dt);

  // Vehicle prompt
  const near = findNearestVehicle(state.player.position, 4);
  if (near) {
    promptEl.classList.remove('hidden');
    const tag = IS_TOUCH ? '<span class="kbd">E</span>' : '<kbd>E</kbd>';
    promptEl.innerHTML = `اضغط ${tag} للركوب · <strong style="color:#FFD700">${near.userData.config.name}</strong>`;
    if (Input.wasPressed('e')) enterVehicle(near);
  } else {
    promptEl.classList.add('hidden');
  }
}

function updateDriving(dt) {
  speedo.classList.remove('hidden');

  // Save current pos for collision rollback
  const prevX = state.vehicle.position.x;
  const prevZ = state.vehicle.position.z;

  updateVehicle(state.vehicle, Input, dt);

  // Collision check on new position
  const c = state.vehicle.userData.config;
  const carRadius = Math.max(c.width, c.length) * 0.45;

  const result = tryMove(
    prevX, prevZ,
    state.vehicle.position.x, state.vehicle.position.z,
    carRadius, BOUNDS.drive
  );
  state.vehicle.position.x = result.x;
  state.vehicle.position.z = result.z;

  // If we hit something, kill the speed (so user has to back up)
  if (result.blocked) {
    state.vehicle.userData.speed *= 0.2;
  }

  // Player follows the car (hidden)
  state.player.position.copy(state.vehicle.position);
  state.player.rotation.copy(state.vehicle.rotation);

  const kmh = Math.round(Math.abs(state.vehicle.userData.speed) * 3.6);
  speedValue.textContent = kmh;
  carName.textContent = state.vehicle.userData.config.name;

  if (Input.wasPressed('e')) exitVehicle();
}

function findNearestVehicle(pos, maxDist) {
  let best = null, bestD = Infinity;
  for (const v of state.vehicles) {
    const d = pos.distanceTo(v.position);
    if (d < maxDist && d < bestD) {
      best = v;
      bestD = d;
    }
  }
  return best;
}

function enterVehicle(v) {
  state.vehicle = v;
  state.player.visible = false;
  promptEl.classList.add('hidden');
  // Reset yaw so camera goes behind car immediately
  state.yaw = 0;
  state.pitch = -0.2;
}

function exitVehicle() {
  if (!state.vehicle) return;
  const exitOffset = new THREE.Vector3(2.4, 0, 0).applyQuaternion(state.vehicle.quaternion);
  let ex = state.vehicle.position.x + exitOffset.x;
  let ez = state.vehicle.position.z + exitOffset.z;
  // Make sure exit point is clear
  const test = tryMove(state.vehicle.position.x, state.vehicle.position.z, ex, ez, 0.6, BOUNDS.walk);
  state.player.position.set(test.x, 0, test.z);
  state.player.rotation.set(0, state.vehicle.rotation.y, 0);
  state.player.visible = true;
  state.vehicle = null;
}

function updateCamera() {
  const target = state.vehicle ? state.vehicle.position : state.player.position;

  let yaw, dist, height;
  if (state.vehicle) {
    // ALWAYS behind the car
    yaw = state.vehicle.rotation.y;
    dist = 10;
    height = 4.5;
  } else {
    yaw = state.yaw;
    dist = 5;
    height = 3.0;
  }

  const offset = new THREE.Vector3(
    Math.sin(yaw + Math.PI) * dist * Math.cos(state.pitch),
    height + Math.sin(state.pitch) * dist,
    Math.cos(yaw + Math.PI) * dist * Math.cos(state.pitch),
  );

  const desired = target.clone().add(offset);
  gameCamera.position.lerp(desired, state.vehicle ? 0.12 : 0.2);

  const lookAt = target.clone();
  lookAt.y += state.vehicle ? 1.2 : 1.5;
  gameCamera.lookAt(lookAt);
}

// =====================================================
// Minimap
// =====================================================
function drawMinimap() {
  const ctx = minimapCtx;
  const W = 160, H = 160;
  ctx.clearRect(0, 0, W, H);

  ctx.fillStyle = '#3a5230';
  ctx.fillRect(0, 0, W, H);

  const scale = 160 / 280;
  const px = state.player.position.x;
  const pz = state.player.position.z;
  const cx = W / 2 - px * scale;
  const cz = H / 2 + pz * scale;

  ctx.fillStyle = '#3a3a3e';
  ctx.fillRect(cx - 140 * scale, cz - 4, 280 * scale, 8);
  ctx.fillRect(cx - 4, cz - 140 * scale, 8, 280 * scale);
  ctx.fillRect(cx - 140 * scale, cz + 60 * scale - 3, 280 * scale, 6);
  ctx.fillRect(cx - 140 * scale, cz - 60 * scale - 3, 280 * scale, 6);
  ctx.fillRect(cx + 60 * scale - 3, cz - 140 * scale, 6, 280 * scale);
  ctx.fillRect(cx - 60 * scale - 3, cz - 140 * scale, 6, 280 * scale);

  const bld = [
    [30, 30, 18, 30], [-30, 30, 18, 30], [30, -30, 18, 30], [-30, -30, 18, 30],
    [95, 30, 24, 18], [-95, -30, 28, 18], [95, -90, 28, 28], [-95, 90, 22, 22],
    [0, -110, 36, 14], [0, 100, 22, 18],
  ];
  ctx.fillStyle = '#c8b89a';
  for (const [bx, bz, bw, bd] of bld) {
    ctx.fillRect(cx + bx * scale - bw * scale / 2, cz - bz * scale - bd * scale / 2, bw * scale, bd * scale);
  }

  ctx.fillStyle = '#1a4a6e';
  ctx.fillRect(cx - 12 * scale, cz - 12 * scale, 24 * scale, 24 * scale);

  ctx.fillStyle = '#FFD700';
  for (const v of state.vehicles) {
    if (v === state.vehicle) continue;
    ctx.beginPath();
    ctx.arc(cx + v.position.x * scale, cz - v.position.z * scale, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  ctx.translate(W / 2, H / 2);
  const heading = state.vehicle ? state.vehicle.rotation.y : state.player.rotation.y;
  ctx.rotate(-heading);
  ctx.fillStyle = '#C1272D';
  ctx.beginPath();
  ctx.moveTo(0, -7);
  ctx.lineTo(5, 5);
  ctx.lineTo(-5, 5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

// =====================================================
// Subtitles
// =====================================================
function setSubtitle(html) {
  subtitle.innerHTML = html;
  subtitle.classList.remove('hidden');
}
function hideSubtitle() {
  subtitle.classList.add('hidden');
}

// =====================================================
// Pause / Exit
// =====================================================
function pauseGame() {
  if (state.phase !== 'world') return;
  state.paused = true;
  pauseMenu.classList.remove('hidden');
  if (document.pointerLockElement) document.exitPointerLock();
}

function resumeGame() {
  state.paused = false;
  pauseMenu.classList.add('hidden');
}

function exitToMenu() {
  // Simplest reliable reset: full reload
  window.location.reload();
}

// =====================================================
// Main loop
// =====================================================
let last = performance.now();
function tick() {
  const now = performance.now();
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;

  // ESC toggles pause during gameplay
  if (state.phase === 'world' && Input.wasPressed('escape')) {
    if (state.paused) resumeGame();
    else pauseGame();
  }

  if (state.phase === 'intro') updateIntro(dt);
  else if (state.phase === 'world') updateWorld(dt);

  if (state.water) updateWater(state.water, dt);

  if (currentCamera && scene) renderer.render(scene, currentCamera);

  Input.endFrame();
  requestAnimationFrame(tick);
}

// =====================================================
// Wiring
// =====================================================
document.getElementById('btn-start').addEventListener('click', () => {
  menu.classList.add('hidden');
  loading.classList.remove('hidden');
  setTimeout(() => {
    if (!scene) buildWorld();
    setTimeout(() => {
      loading.classList.add('hidden');
      startIntro();
    }, 600);
  }, 100);
});

document.getElementById('btn-controls').addEventListener('click', () => {
  document.getElementById('controls-panel').classList.remove('hidden');
});
document.getElementById('btn-credits').addEventListener('click', () => {
  document.getElementById('credits-panel').classList.remove('hidden');
});
document.querySelectorAll('.close-panel').forEach(btn => {
  btn.addEventListener('click', () => {
    btn.closest('.overlay').classList.add('hidden');
  });
});

// Pause / exit wiring
document.getElementById('btn-pause').addEventListener('click', pauseGame);
document.getElementById('btn-resume').addEventListener('click', resumeGame);
document.getElementById('btn-exit').addEventListener('click', exitToMenu);

// Click canvas to engage mouse-look (PC only)
canvas.addEventListener('click', () => {
  if (!IS_TOUCH && state.phase === 'world' && !state.paused && !Input.locked) {
    canvas.requestPointerLock();
  }
});

// Wire up touch controls (no-op if not on touch device)
setupTouchControls(canvas);

// Hide touch UI on desktop
if (!IS_TOUCH) showTouchUI(false);

tick();
