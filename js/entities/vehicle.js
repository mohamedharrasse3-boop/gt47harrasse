// =====================================================
// Vehicles — Dacia Logan, Mercedes 207, Petit Taxi, Peugeot
// All branded with HARRASSE on doors and sides.
// =====================================================
import * as THREE from 'three';
import { VEHICLES } from '../config.js';
import { makeHarrasseLogoTexture } from '../branding.js';

export function createVehicle(type) {
  const config = VEHICLES[type];
  if (!config) throw new Error('Unknown vehicle type: ' + type);

  const group = new THREE.Group();
  group.userData = {
    config,
    type,
    speed: 0,
    steerAngle: 0,
    wheels: [],
    frontWheels: [],
  };

  if (type === 'mercedes207') buildMercedes207(group, config);
  else if (type === 'taxi') buildTaxi(group, config);
  else if (type === 'renault') buildRenault(group, config);
  else buildSedan(group, config);

  group.name = `vehicle_${type}`;
  return group;
}

// ----- Helpers -----

function bodyMaterial(color) {
  return new THREE.MeshStandardMaterial({ color, metalness: 0.55, roughness: 0.35 });
}

function glassMaterial() {
  return new THREE.MeshStandardMaterial({
    color: 0x16202e, metalness: 0.85, roughness: 0.1,
    transparent: true, opacity: 0.78,
  });
}

function addHeadlights(group, c) {
  const lightGeo = new THREE.SphereGeometry(0.13, 10, 8);
  const lightMat = new THREE.MeshStandardMaterial({
    color: 0xffffcc, emissive: 0xffffaa, emissiveIntensity: 0.7,
  });
  for (const x of [-c.width * 0.35, c.width * 0.35]) {
    const m = new THREE.Mesh(lightGeo, lightMat);
    m.position.set(x, 0.55, c.length * 0.5);
    group.add(m);
  }
}

function addTaillights(group, c) {
  const geo = new THREE.BoxGeometry(0.25, 0.12, 0.06);
  const mat = new THREE.MeshStandardMaterial({
    color: 0xff2222, emissive: 0xff0000, emissiveIntensity: 0.6,
  });
  for (const x of [-c.width * 0.35, c.width * 0.35]) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, 0.65, -c.length * 0.5);
    group.add(m);
  }
}

function addWheels(group, c, wheelRadius = 0.34) {
  const wheelGeo = new THREE.CylinderGeometry(wheelRadius, wheelRadius, 0.22, 18);
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.95 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0x999999, metalness: 0.7, roughness: 0.3 });

  const positions = [
    { x: c.width * 0.45 + 0.05, z: c.length * 0.32, front: true },
    { x: -c.width * 0.45 - 0.05, z: c.length * 0.32, front: true },
    { x: c.width * 0.45 + 0.05, z: -c.length * 0.32, front: false },
    { x: -c.width * 0.45 - 0.05, z: -c.length * 0.32, front: false },
  ];
  for (const p of positions) {
    const wheelGroup = new THREE.Group();
    const tire = new THREE.Mesh(wheelGeo, tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    wheelGroup.add(tire);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(wheelRadius * 0.55, wheelRadius * 0.55, 0.23, 10), rimMat);
    rim.rotation.z = Math.PI / 2;
    wheelGroup.add(rim);

    wheelGroup.position.set(p.x, wheelRadius, p.z);
    group.add(wheelGroup);

    group.userData.wheels.push({ mesh: wheelGroup, tire });
    if (p.front) group.userData.frontWheels.push({ mesh: wheelGroup, tire });
  }
}

function addDoorLogos(group, c, opts = {}) {
  const tex = makeHarrasseLogoTexture({ bg: opts.bg || '#000', fg: opts.fg || '#FFD700' });
  const mat = new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.6 });
  const w = (opts.w || c.length * 0.32);
  const h = (opts.h || c.height * 0.22);
  const geo = new THREE.PlaneGeometry(w, h);

  const left = new THREE.Mesh(geo, mat);
  left.position.set(c.width * 0.501, c.height * 0.5, 0);
  left.rotation.y = Math.PI / 2;
  group.add(left);

  const right = new THREE.Mesh(geo.clone(), mat);
  right.position.set(-c.width * 0.501, c.height * 0.5, 0);
  right.rotation.y = -Math.PI / 2;
  group.add(right);
}

// ----- Sedan (Dacia Logan, Peugeot) -----

function buildSedan(group, c) {
  const mat = bodyMaterial(c.bodyColor);

  // lower body
  const body = new THREE.Mesh(new THREE.BoxGeometry(c.width, 0.7, c.length), mat);
  body.position.y = 0.55;
  body.castShadow = true;
  group.add(body);

  // hood / trunk taper (bevel at front and rear)
  const hood = new THREE.Mesh(new THREE.BoxGeometry(c.width * 0.96, 0.35, c.length * 0.32), mat);
  hood.position.set(0, 0.78, c.length * 0.32);
  hood.castShadow = true;
  group.add(hood);

  const trunk = new THREE.Mesh(new THREE.BoxGeometry(c.width * 0.96, 0.32, c.length * 0.28), mat);
  trunk.position.set(0, 0.78, -c.length * 0.34);
  trunk.castShadow = true;
  group.add(trunk);

  // cabin
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(c.width * 0.92, 0.55, c.length * 0.5), mat);
  cabin.position.set(0, 1.2, -c.length * 0.05);
  cabin.castShadow = true;
  group.add(cabin);

  // windows
  const winMat = glassMaterial();
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(c.width * 0.85, 0.45, 0.05), winMat);
  windshield.position.set(0, 1.22, c.length * 0.18);
  windshield.rotation.x = -0.3;
  group.add(windshield);
  const rearWin = new THREE.Mesh(new THREE.BoxGeometry(c.width * 0.85, 0.4, 0.05), winMat);
  rearWin.position.set(0, 1.22, -c.length * 0.28);
  rearWin.rotation.x = 0.3;
  group.add(rearWin);
  const sideGeo = new THREE.BoxGeometry(0.05, 0.35, c.length * 0.4);
  const sideL = new THREE.Mesh(sideGeo, winMat);
  sideL.position.set(c.width * 0.46, 1.22, -c.length * 0.05);
  group.add(sideL);
  const sideR = new THREE.Mesh(sideGeo, winMat);
  sideR.position.set(-c.width * 0.46, 1.22, -c.length * 0.05);
  group.add(sideR);

  // bumpers
  const bumperMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.7 });
  const fb = new THREE.Mesh(new THREE.BoxGeometry(c.width * 0.95, 0.18, 0.18), bumperMat);
  fb.position.set(0, 0.42, c.length * 0.5);
  group.add(fb);
  const rb = new THREE.Mesh(new THREE.BoxGeometry(c.width * 0.95, 0.18, 0.18), bumperMat);
  rb.position.set(0, 0.42, -c.length * 0.5);
  group.add(rb);

  addHeadlights(group, c);
  addTaillights(group, c);
  addWheels(group, c);
  addDoorLogos(group, c);
}

// ----- Mercedes 207 van -----

function buildMercedes207(group, c) {
  const mat = bodyMaterial(c.bodyColor);

  // main box body
  const body = new THREE.Mesh(new THREE.BoxGeometry(c.width, c.height * 0.85, c.length * 0.78), mat);
  body.position.set(0, c.height * 0.45, -c.length * 0.08);
  body.castShadow = true;
  group.add(body);

  // hood
  const hood = new THREE.Mesh(new THREE.BoxGeometry(c.width * 0.95, 0.7, c.length * 0.22), mat);
  hood.position.set(0, 0.55, c.length * 0.42);
  hood.castShadow = true;
  group.add(hood);

  // cabin (slightly raised)
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(c.width, 0.4, c.length * 0.2), mat);
  cabin.position.set(0, 1.05, c.length * 0.32);
  group.add(cabin);

  // roof
  const roof = new THREE.Mesh(new THREE.BoxGeometry(c.width * 0.98, 0.05, c.length * 0.85), mat);
  roof.position.set(0, c.height * 0.86 + 0.05, -c.length * 0.05);
  group.add(roof);

  // windshield
  const winMat = glassMaterial();
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(c.width * 0.93, 0.7, 0.05), winMat);
  windshield.position.set(0, 1.4, c.length * 0.32);
  windshield.rotation.x = -0.18;
  group.add(windshield);

  // side door windows
  const sideWinGeo = new THREE.BoxGeometry(0.05, 0.5, c.length * 0.16);
  const swL1 = new THREE.Mesh(sideWinGeo, winMat);
  swL1.position.set(c.width * 0.51, 1.4, c.length * 0.18);
  group.add(swL1);
  const swR1 = new THREE.Mesh(sideWinGeo, winMat);
  swR1.position.set(-c.width * 0.51, 1.4, c.length * 0.18);
  group.add(swR1);

  // back doors window
  const backWinGeo = new THREE.BoxGeometry(c.width * 0.7, 0.5, 0.05);
  const backWin = new THREE.Mesh(backWinGeo, winMat);
  backWin.position.set(0, 1.6, -c.length * 0.5);
  group.add(backWin);

  // bumpers
  const bumperMat = new THREE.MeshStandardMaterial({ color: 0x222222 });
  const fb = new THREE.Mesh(new THREE.BoxGeometry(c.width, 0.2, 0.2), bumperMat);
  fb.position.set(0, 0.35, c.length * 0.5);
  group.add(fb);
  const rb = new THREE.Mesh(new THREE.BoxGeometry(c.width, 0.2, 0.2), bumperMat);
  rb.position.set(0, 0.35, -c.length * 0.5);
  group.add(rb);

  addHeadlights(group, c);
  addTaillights(group, c);
  addWheels(group, c, 0.42);

  // Big HARRASSE side advertising
  const tex = makeHarrasseLogoTexture({ bg: '#C1272D', fg: '#FFD700', text: 'HARRASSE' });
  const sideMat = new THREE.MeshStandardMaterial({ map: tex, transparent: true });
  const sideGeo = new THREE.PlaneGeometry(c.length * 0.7, c.height * 0.5);
  const sideL = new THREE.Mesh(sideGeo, sideMat);
  sideL.position.set(c.width * 0.501, c.height * 0.55, -c.length * 0.08);
  sideL.rotation.y = Math.PI / 2;
  group.add(sideL);
  const sideR = new THREE.Mesh(sideGeo, sideMat);
  sideR.position.set(-c.width * 0.501, c.height * 0.55, -c.length * 0.08);
  sideR.rotation.y = -Math.PI / 2;
  group.add(sideR);
}

// ----- Petit Taxi (red Dacia with sign) -----

function buildTaxi(group, c) {
  buildSedan(group, c);

  // taxi sign on roof
  const signMat = new THREE.MeshStandardMaterial({
    color: 0xFFD700, emissive: 0xFFD700, emissiveIntensity: 0.5,
  });
  const sign = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.18, 0.28), signMat);
  sign.position.set(0, 1.6, 0);
  group.add(sign);

  // "TAXI" text plate
  const plateCv = document.createElement('canvas');
  plateCv.width = 256; plateCv.height = 64;
  const ctx = plateCv.getContext('2d');
  ctx.fillStyle = '#FFD700';
  ctx.fillRect(0, 0, 256, 64);
  ctx.fillStyle = '#000';
  ctx.font = 'bold 44px Impact, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('TAXI', 128, 32);
  const plateTex = new THREE.CanvasTexture(plateCv);
  plateTex.colorSpace = THREE.SRGBColorSpace;

  const plateMat = new THREE.MeshStandardMaterial({
    map: plateTex, emissive: 0xFFD700, emissiveMap: plateTex, emissiveIntensity: 0.4,
  });
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.16), plateMat);
  plate.position.set(0, 1.6, 0.141);
  group.add(plate);
  const plate2 = plate.clone();
  plate2.position.z = -0.141;
  plate2.rotation.y = Math.PI;
  group.add(plate2);
}

// ----- Renault Express (small van) -----

function buildRenault(group, c) {
  const mat = bodyMaterial(c.bodyColor);

  const body = new THREE.Mesh(new THREE.BoxGeometry(c.width, 0.8, c.length), mat);
  body.position.y = 0.55;
  body.castShadow = true;
  group.add(body);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(c.width * 0.95, 0.7, c.length * 0.7), mat);
  cabin.position.set(0, 1.3, -c.length * 0.1);
  cabin.castShadow = true;
  group.add(cabin);

  const winMat = glassMaterial();
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(c.width * 0.9, 0.55, 0.05), winMat);
  windshield.position.set(0, 1.3, c.length * 0.25);
  windshield.rotation.x = -0.25;
  group.add(windshield);

  const sideGeo = new THREE.BoxGeometry(0.05, 0.45, c.length * 0.55);
  const sideL = new THREE.Mesh(sideGeo, winMat);
  sideL.position.set(c.width * 0.47, 1.35, -c.length * 0.1);
  group.add(sideL);
  const sideR = new THREE.Mesh(sideGeo, winMat);
  sideR.position.set(-c.width * 0.47, 1.35, -c.length * 0.1);
  group.add(sideR);

  addHeadlights(group, c);
  addTaillights(group, c);
  addWheels(group, c);
  addDoorLogos(group, c, { w: c.length * 0.4, h: c.height * 0.3 });
}

// =====================================================
// Vehicle physics update — basic arcade-style steering
// =====================================================
const _forward = new THREE.Vector3();

export function updateVehicle(vehicle, input, dt) {
  const c = vehicle.userData.config;

  let throttle = 0;
  if (input.isDown('w') || input.isDown('arrowup')) throttle = 1;
  if (input.isDown('s') || input.isDown('arrowdown')) throttle = -1;

  let steer = 0;
  if (input.isDown('a') || input.isDown('arrowleft')) steer = 1;
  if (input.isDown('d') || input.isDown('arrowright')) steer = -1;

  const handbrake = input.isDown(' ');

  const maxSpeed = c.maxSpeed / 3.6;
  let speed = vehicle.userData.speed;

  if (throttle !== 0) {
    speed += throttle * c.accel * dt;
  } else {
    // engine drag
    speed *= Math.pow(0.45, dt);
  }
  if (handbrake) {
    speed *= Math.pow(0.04, dt);
  }
  speed = Math.max(-maxSpeed * 0.45, Math.min(maxSpeed, speed));
  vehicle.userData.speed = speed;

  // steering effective only when moving
  const steerStrength = Math.min(1, Math.abs(speed) / 4);
  const dir = Math.sign(speed) || 1;
  vehicle.rotation.y += steer * 1.6 * steerStrength * dir * dt;

  // visually steer front wheels
  const targetSteer = steer * 0.45;
  for (const w of vehicle.userData.frontWheels) {
    w.mesh.rotation.y = THREE.MathUtils.lerp(w.mesh.rotation.y, targetSteer, Math.min(1, dt * 8));
  }

  // move forward (using Three.js convention; +Z is "forward" for our cars)
  _forward.set(0, 0, 1).applyQuaternion(vehicle.quaternion);
  vehicle.position.addScaledVector(_forward, speed * dt);

  // rotate wheels to roll
  const rollSpeed = speed * dt / 0.34;
  for (const w of vehicle.userData.wheels) {
    w.tire.rotation.x += rollSpeed;
  }
}
