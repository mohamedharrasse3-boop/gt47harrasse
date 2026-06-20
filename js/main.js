// =====================================================
// GT47HARRASSE0 — main orchestrator
// HARRASSE STUDIOS · Made in Morocco
// =====================================================
import * as THREE from 'three';
import { Sky } from 'three/addons/objects/Sky.js';

import { Input } from './input.js';
import { MAP } from './config.js';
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

// =====================================================
// Renderer
// =====================================================
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.75;
renderer.outputColorSpace = THREE.SRGBColorSpace;

// =====================================================
// Scene state
// =====================================================
const state = {
  phase: 'menu',          // menu | intro | world
  introPhase: 'plane',    // plane | falling | parachute | landed
  introTimer: 0,
  waitingJump: false,

  player: null,
  parachute: null,
  plane: null,
  vehicles: [],
  npcs: [],
  vehicle: null,           // current driven vehicle
  water: null,

  yaw: 0,
  pitch: -0.15,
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
// Build the world (used both during intro and gameplay)
// =====================================================
function buildWorld() {
  scene = new THREE.Scene();

  // ------- Sky -------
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

  // ------- Lights -------
  const ambient = new THREE.AmbientLight(0xffeedd, 0.4);
  scene.add(ambient);

  const dir = new THREE.DirectionalLight(0xfff2dd, 1.4);
  const sunPos3 = new THREE.Vector3().copy(sun).multiplyScalar(150);
  dir.position.copy(sunPos3);
  dir.target.position.set(0, 0, 0);
  dir.castShadow = true;
  dir.shadow.mapSize.set(2048, 2048);
  dir.shadow.camera.left = -160;
  dir.shadow.camera.right = 160;
  dir.shadow.camera.top = 160;
  dir.shadow.camera.bottom = -160;
  dir.shadow.camera.near = 0.5;
  dir.shadow.camera.far = 500;
  dir.shadow.bias = -0.0005;
  scene.add(dir);
  scene.add(dir.target);

  const hemi = new THREE.HemisphereLight(0x88bbee, 0x553322, 0.4);
  scene.add(hemi);

  // ------- Fog -------
  scene.fog = new THREE.Fog(0xc8d8e0, 220, 700);

  // ------- Ground & roads -------
  scene.add(createGround(600));
  scene.add(createRoads());

  // ------- Buildings -------
  scene.add(createBuildings());

  // ------- Water (fountain pool) -------
  state.water = createWater(scene, sun);
  scene.add(state.water);

  // ------- Palm trees -------
  scatterPalms(scene, 90, 230);

  // ------- NPCs -------
  state.npcs = spawnNPCs(scene, 30);

  // ------- Vehicles -------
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
// Intro skydive sequence
// =====================================================
function startIntro() {
  if (!scene) buildWorld();

  introCamera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 4000);
  gameCamera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 2000);
  currentCamera = introCamera;

  // Plane (high above the campus)
  state.plane = createPlane();
  state.plane.position.set(-200, 220, 30);
  scene.add(state.plane);

  // Player on the plane belly
  state.player = createPlayer();
  state.player.position.copy(state.plane.position);
  state.player.position.y -= 1.5;
  scene.add(state.player);

  // Parachute (initially hidden; attached to player)
  state.parachute = createParachute();
  state.parachute.visible = false;
  state.player.add(state.parachute);

  state.phase = 'intro';
  state.introPhase = 'plane';
  state.introTimer = 0;
  state.waitingJump = false;
  state.velocity.set(0, 0, 0);

  setSubtitle('فــــــاس · الحي الجامعي');
  setTimeout(() => {
    if (state.phase === 'intro' && state.introPhase === 'plane') {
      setSubtitle('فوق سماء فاس · على متن طائرة HARRASSE ✈');
    }
  }, 2400);
  setTimeout(() => {
    if (state.phase === 'intro' && state.introPhase === 'plane') {
      setSubtitle('اضغط <kbd>SPACE</kbd> للقفز من الطيارة!');
      state.waitingJump = true;
    }
  }, 5000);
}

function updateIntro(dt) {
  state.introTimer += dt;

  // Spin propeller
  if (state.plane?.userData?.propeller) {
    state.plane.userData.propeller.rotation.x += 30 * dt;
  }

  if (state.introPhase === 'plane') {
    state.plane.position.x += 28 * dt;
    state.player.position.copy(state.plane.position);
    state.player.position.y -= 1.5;
    state.player.rotation.set(0, Math.PI / 2, 0); // face along +X with plane

    // Cinematic side view
    const camOff = new THREE.Vector3(15, 6, 30);
    introCamera.position.copy(state.plane.position).add(camOff);
    introCamera.lookAt(state.plane.position);

    // Auto-jump after 12 seconds
    if (state.introTimer > 12 || (state.waitingJump && Input.wasPressed(' '))) {
      state.introPhase = 'falling';
      state.introTimer = 0;
      state.velocity.set(0, -2, 0);
      setSubtitle('AAAA! اضغط <kbd>SPACE</kbd> لفتح المظلة');
      setPlayerSkydivePose(state.player, true);
    }
  } else if (state.introPhase === 'falling') {
    state.velocity.y -= 18 * dt;
    state.velocity.y = Math.max(state.velocity.y, -55);
    state.player.position.x += state.velocity.x * dt;
    state.player.position.y += state.velocity.y * dt;
    state.player.position.z += state.velocity.z * dt;

    // Plane keeps cruising away
    state.plane.position.x += 28 * dt;

    // Camera follows player from above-behind
    const camOff = new THREE.Vector3(0, 5, -10);
    const camTarget = state.player.position.clone().add(camOff);
    introCamera.position.lerp(camTarget, 0.18);
    introCamera.lookAt(state.player.position);

    // Slight tumble / rotation
    state.player.rotation.y += dt * 0.6;

    // Open parachute
    if (Input.wasPressed(' ') && state.player.position.y > 25) {
      openParachute();
    } else if (state.player.position.y < 60) {
      // auto open
      openParachute();
    }
  } else if (state.introPhase === 'parachute') {
    // Steerable descent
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

    // Face direction of travel
    if (len > 0) {
      state.player.rotation.y = Math.atan2(state.velocity.x, state.velocity.z);
    }

    // Slight sway
    state.player.rotation.z = Math.sin(state.introTimer * 1.5) * 0.04;

    // Camera
    const camOff = new THREE.Vector3(
      Math.sin(state.player.rotation.y + Math.PI) * 12,
      8,
      Math.cos(state.player.rotation.y + Math.PI) * 12,
    );
    const camTarget = state.player.position.clone().add(camOff);
    introCamera.position.lerp(camTarget, 0.12);
    introCamera.lookAt(state.player.position);

    // Land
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
  setSubtitle('المظلة مفتوحة! تحكم بـ <kbd>WASD</kbd>');
}

function land() {
  state.player.position.y = 0;
  state.player.rotation.set(0, 0, 0);
  state.parachute.visible = false;
  state.introPhase = 'landed';
  setPlayerSkydivePose(state.player, false);

  setSubtitle('وصلت لفاس! استكشف الحي الجامعي');
  setTimeout(() => hideSubtitle(), 4500);

  // Switch to gameplay
  state.phase = 'world';
  currentCamera = gameCamera;
  hud.classList.remove('hidden');

  // Camera in place
  state.yaw = 0;
  state.pitch = -0.18;
  updateCamera(0);

  // Hint to click for mouselook
  setTimeout(() => {
    if (state.phase === 'world' && !Input.locked) {
      setSubtitle('اضغط على الشاشة لتحريك الكاميرا 🖱');
      setTimeout(() => hideSubtitle(), 4000);
    }
  }, 5000);
}

// =====================================================
// Gameplay (open world)
// =====================================================
function updateWorld(dt) {
  if (state.vehicle) updateDriving(dt);
  else updateOnFoot(dt);

  // Mouse camera control
  const m = Input.consumeMouse();
  state.yaw -= m.x * 0.0028;
  state.pitch -= m.y * 0.0028;
  state.pitch = Math.max(-1.2, Math.min(0.5, state.pitch));

  updateCamera(dt);
  updateNPCs(state.npcs, dt);
  drawMinimap();
}

function updateOnFoot(dt) {
  speedo.classList.add('hidden');

  // Movement input — relative to camera yaw
  let mx = 0, mz = 0;
  if (Input.isDown('w')) mz += 1;
  if (Input.isDown('s')) mz -= 1;
  if (Input.isDown('a')) mx -= 1;
  if (Input.isDown('d')) mx += 1;

  const running = Input.isDown('shift');
  const speed = running ? 7 : 3.2;

  const len = Math.hypot(mx, mz);
  let actualSpeed = 0;

  if (len > 0) {
    mx /= len; mz /= len;
    const fwd = new THREE.Vector3(Math.sin(state.yaw), 0, Math.cos(state.yaw));
    const right = new THREE.Vector3(Math.sin(state.yaw + Math.PI / 2), 0, Math.cos(state.yaw + Math.PI / 2));
    const move = new THREE.Vector3();
    move.addScaledVector(fwd, mz);
    move.addScaledVector(right, mx);
    move.normalize().multiplyScalar(speed * dt);
    state.player.position.add(move);
    state.player.rotation.y = Math.atan2(move.x, move.z);
    actualSpeed = speed;
  }

  state.player.position.y = 0;

  // Boundary
  state.player.position.x = Math.max(-MAP.walkableRadius, Math.min(MAP.walkableRadius, state.player.position.x));
  state.player.position.z = Math.max(-MAP.walkableRadius, Math.min(MAP.walkableRadius, state.player.position.z));

  animatePlayerWalk(state.player, actualSpeed, dt);

  // Nearest vehicle prompt
  const near = findNearestVehicle(state.player.position, 4);
  if (near) {
    promptEl.classList.remove('hidden');
    promptEl.innerHTML = `اضغط <kbd>E</kbd> للركوب · <strong style="color:#FFD700">${near.userData.config.name}</strong>`;
    if (Input.wasPressed('e')) enterVehicle(near);
  } else {
    promptEl.classList.add('hidden');
  }
}

function updateDriving(dt) {
  speedo.classList.remove('hidden');

  updateVehicle(state.vehicle, Input, dt);

  // boundary
  state.vehicle.position.x = Math.max(-MAP.driveableRadius, Math.min(MAP.driveableRadius, state.vehicle.position.x));
  state.vehicle.position.z = Math.max(-MAP.driveableRadius, Math.min(MAP.driveableRadius, state.vehicle.position.z));

  // Player sits in driver seat (hidden, but still moved with car)
  state.player.position.copy(state.vehicle.position);
  state.player.rotation.copy(state.vehicle.rotation);

  // Speed display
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
}

function exitVehicle() {
  if (!state.vehicle) return;
  // Place player to the side
  const exitOffset = new THREE.Vector3(2.2, 0, 0).applyQuaternion(state.vehicle.quaternion);
  state.player.position.copy(state.vehicle.position).add(exitOffset);
  state.player.position.y = 0;
  state.player.rotation.set(0, state.vehicle.rotation.y, 0);
  state.player.visible = true;
  state.vehicle = null;
}

function updateCamera() {
  const target = state.vehicle ? state.vehicle.position : state.player.position;

  let yaw = state.yaw;
  let dist = state.vehicle ? 10 : 5;
  let height = state.vehicle ? 4.5 : 3.0;

  // For driving, camera follows the car's heading mostly
  if (state.vehicle) {
    yaw = state.vehicle.rotation.y + state.yaw * 0.4;
  }

  const offset = new THREE.Vector3(
    Math.sin(yaw + Math.PI) * dist * Math.cos(state.pitch),
    height + Math.sin(state.pitch) * dist,
    Math.cos(yaw + Math.PI) * dist * Math.cos(state.pitch),
  );

  const desired = target.clone().add(offset);
  gameCamera.position.lerp(desired, 0.18);

  const lookAt = target.clone();
  lookAt.y += state.vehicle ? 1.0 : 1.5;
  gameCamera.lookAt(lookAt);
}

// =====================================================
// Minimap
// =====================================================
function drawMinimap() {
  const ctx = minimapCtx;
  const W = 160, H = 160;
  ctx.clearRect(0, 0, W, H);

  // Background (grass)
  ctx.fillStyle = '#3a5230';
  ctx.fillRect(0, 0, W, H);

  // World bounds: ~280 x 280 -> 160px diameter
  const scale = 160 / 280;
  const px = state.player.position.x;
  const pz = state.player.position.z;

  const cx = W / 2 - px * scale;
  const cz = H / 2 + pz * scale;

  // Roads
  ctx.fillStyle = '#3a3a3e';
  ctx.fillRect(cx - 140 * scale, cz - 4, 280 * scale, 8);
  ctx.fillRect(cx - 4, cz - 140 * scale, 8, 280 * scale);
  ctx.fillRect(cx - 140 * scale, cz + 60 * scale - 3, 280 * scale, 6);
  ctx.fillRect(cx - 140 * scale, cz - 60 * scale - 3, 280 * scale, 6);
  ctx.fillRect(cx + 60 * scale - 3, cz - 140 * scale, 6, 280 * scale);
  ctx.fillRect(cx - 60 * scale - 3, cz - 140 * scale, 6, 280 * scale);

  // Buildings
  const bld = [
    [30, 30, 18, 30], [-30, 30, 18, 30], [30, -30, 18, 30], [-30, -30, 18, 30],
    [95, 30, 24, 18], [-95, -30, 28, 18], [95, -90, 28, 28], [-95, 90, 22, 22],
    [0, -110, 36, 14], [0, 100, 20, 16],
  ];
  ctx.fillStyle = '#c8b89a';
  for (const [bx, bz, bw, bd] of bld) {
    ctx.fillRect(cx + bx * scale - bw * scale / 2, cz - bz * scale - bd * scale / 2, bw * scale, bd * scale);
  }

  // Pool
  ctx.fillStyle = '#1a4a6e';
  ctx.fillRect(cx - 12 * scale, cz - 12 * scale, 24 * scale, 24 * scale);

  // Vehicles (yellow dots)
  ctx.fillStyle = '#FFD700';
  for (const v of state.vehicles) {
    if (v === state.vehicle) continue;
    ctx.beginPath();
    ctx.arc(cx + v.position.x * scale, cz - v.position.z * scale, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Player (red triangle, always centered)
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
// Subtitle helpers
// =====================================================
function setSubtitle(html) {
  subtitle.innerHTML = html;
  subtitle.classList.remove('hidden');
}
function hideSubtitle() {
  subtitle.classList.add('hidden');
}

// =====================================================
// Main loop
// =====================================================
let last = performance.now();
function tick() {
  const now = performance.now();
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;

  if (state.phase === 'intro') updateIntro(dt);
  else if (state.phase === 'world') updateWorld(dt);

  if (state.water) updateWater(state.water, dt);

  if (currentCamera && scene) renderer.render(scene, currentCamera);

  Input.endFrame();
  requestAnimationFrame(tick);
}

// =====================================================
// Menu wiring
// =====================================================
document.getElementById('btn-start').addEventListener('click', () => {
  menu.classList.add('hidden');
  loading.classList.remove('hidden');
  // Build world during loading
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

// Click canvas to engage mouse-look during gameplay
canvas.addEventListener('click', () => {
  if (state.phase === 'world' && !Input.locked) {
    canvas.requestPointerLock();
  }
});

tick();
