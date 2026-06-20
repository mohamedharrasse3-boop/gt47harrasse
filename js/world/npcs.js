// =====================================================
// NPCs — simple humanoids walking around the campus
// =====================================================
import * as THREE from 'three';
import { makeTshirtTexture } from '../branding.js';

const SHIRT_COLORS = ['#ffffff', '#222222', '#aabbee', '#ddccaa', '#88aa88', '#ee8888', '#ffd700', '#a0c8ff'];
const SKIN_COLORS  = [0xc8a080, 0xb08866, 0xa07050, 0xd4b48a];
const PANTS_COLORS = [0x223344, 0x3a3a3a, 0x442222, 0x222230, 0x4a3020];

export function createNPC(idx = 0) {
  const group = new THREE.Group();

  const shirtColor = SHIRT_COLORS[idx % SHIRT_COLORS.length];
  const shirtMat = new THREE.MeshStandardMaterial({ map: makeTshirtTexture(shirtColor), roughness: 0.9 });
  const skinMat = new THREE.MeshStandardMaterial({ color: SKIN_COLORS[idx % SKIN_COLORS.length], roughness: 0.85 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: PANTS_COLORS[idx % PANTS_COLORS.length], roughness: 0.9 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 0.3), shirtMat);
  torso.position.y = 1.15;
  torso.castShadow = true;
  group.add(torso);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.3), skinMat);
  head.position.y = 1.65;
  head.castShadow = true;
  group.add(head);

  // hair
  const hair = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.1, 0.32),
    new THREE.MeshStandardMaterial({ color: 0x1a1208 })
  );
  hair.position.y = 1.83;
  group.add(hair);

  function makeLeg(side) {
    const leg = new THREE.Group();
    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.7, 0.18), pantsMat);
    upper.position.y = -0.35;
    upper.castShadow = true;
    leg.add(upper);
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.08, 0.28), shoeMat);
    shoe.position.set(0, -0.74, 0.04);
    leg.add(shoe);
    leg.position.set(side * 0.13, 0.85, 0);
    return leg;
  }
  const ll = makeLeg(-1);
  const rl = makeLeg(1);
  group.add(ll, rl);

  function makeArm(side) {
    const arm = new THREE.Group();
    const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.6, 0.14), shirtMat);
    sleeve.position.y = -0.3;
    sleeve.castShadow = true;
    arm.add(sleeve);
    arm.position.set(side * 0.33, 1.45, 0);
    return arm;
  }
  const la = makeArm(-1);
  const ra = makeArm(1);
  group.add(la, ra);

  group.userData = {
    parts: { ll, rl, la, ra },
    targetAngle: Math.random() * Math.PI * 2,
    changeIn: 3 + Math.random() * 5,
    phase: Math.random() * Math.PI * 2,
    speed: 1.0 + Math.random() * 0.6,
  };

  return group;
}

export function spawnNPCs(scene, count = 30) {
  const npcs = [];
  for (let i = 0; i < count; i++) {
    const npc = createNPC(i);
    let x, z, tries = 0;
    do {
      x = (Math.random() - 0.5) * 220;
      z = (Math.random() - 0.5) * 220;
      tries++;
      if (tries > 8) break;
    } while (Math.abs(x) < 14 && Math.abs(z) < 14);
    npc.position.set(x, 0, z);
    npc.rotation.y = Math.random() * Math.PI * 2;
    scene.add(npc);
    npcs.push(npc);
  }
  return npcs;
}

export function updateNPCs(npcs, dt) {
  for (const npc of npcs) {
    const u = npc.userData;
    u.changeIn -= dt;
    if (u.changeIn <= 0) {
      u.targetAngle = Math.random() * Math.PI * 2;
      u.changeIn = 4 + Math.random() * 6;
    }

    // turn toward target
    let diff = u.targetAngle - npc.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    npc.rotation.y += Math.sign(diff) * Math.min(Math.abs(diff), 1.6 * dt);

    // walk forward
    const fx = Math.sin(npc.rotation.y) * u.speed * dt;
    const fz = Math.cos(npc.rotation.y) * u.speed * dt;
    npc.position.x += fx;
    npc.position.z += fz;

    // bounce off boundary
    if (Math.abs(npc.position.x) > 125 || Math.abs(npc.position.z) > 125) {
      u.targetAngle = Math.atan2(-npc.position.x, -npc.position.z);
      npc.position.x = Math.max(-125, Math.min(125, npc.position.x));
      npc.position.z = Math.max(-125, Math.min(125, npc.position.z));
    }

    // animate legs/arms
    u.phase += dt * u.speed * 4;
    const p = u.phase;
    if (u.parts) {
      u.parts.ll.rotation.x = Math.sin(p) * 0.7;
      u.parts.rl.rotation.x = -Math.sin(p) * 0.7;
      u.parts.la.rotation.x = -Math.sin(p) * 0.5;
      u.parts.ra.rotation.x = Math.sin(p) * 0.5;
    }
  }
}
