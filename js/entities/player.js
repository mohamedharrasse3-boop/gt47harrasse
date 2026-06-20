// =====================================================
// Player character — boxy humanoid wearing HARRASSE shirt
// =====================================================
import * as THREE from 'three';
import { makeTshirtTexture } from '../branding.js';

export function createPlayer() {
  const group = new THREE.Group();
  group.name = 'player';

  const skinColor = 0xc8a080;
  const pantsColor = 0x223344;
  const shoeColor = 0x1a1a1a;
  const hairColor = 0x1a1208;

  const shirtMat = new THREE.MeshStandardMaterial({ map: makeTshirtTexture('#ffffff'), roughness: 0.85 });
  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.85 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.9 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: shoeColor, roughness: 0.7 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.8 });

  // Torso (with HARRASSE shirt)
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.7, 0.32), shirtMat);
  torso.position.y = 1.15;
  torso.castShadow = true;
  group.add(torso);

  // Head
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.32), skinMat);
  head.position.y = 1.66;
  head.castShadow = true;
  group.add(head);

  // Hair / cap
  const hair = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.12, 0.34), hairMat);
  hair.position.y = 1.85;
  hair.castShadow = true;
  group.add(hair);

  // Arms — sleeve (white) + forearm (skin), grouped so we can rotate at shoulder
  function makeArm(side) {
    const arm = new THREE.Group();
    const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.32, 0.16), shirtMat);
    sleeve.position.y = -0.16;
    sleeve.castShadow = true;
    arm.add(sleeve);
    const fore = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.32, 0.14), skinMat);
    fore.position.y = -0.48;
    fore.castShadow = true;
    arm.add(fore);
    arm.position.set(side * 0.36, 1.45, 0);
    return arm;
  }
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  group.add(leftArm, rightArm);

  // Legs
  function makeLeg(side) {
    const leg = new THREE.Group();
    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.45, 0.2), pantsMat);
    upper.position.y = -0.22;
    upper.castShadow = true;
    leg.add(upper);
    const lower = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.4, 0.18), pantsMat);
    lower.position.y = -0.65;
    lower.castShadow = true;
    leg.add(lower);
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.1, 0.32), shoeMat);
    shoe.position.set(0, -0.86, 0.05);
    leg.add(shoe);
    leg.position.set(side * 0.14, 0.85, 0);
    return leg;
  }
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);
  group.add(leftLeg, rightLeg);

  group.userData = {
    parts: { head, torso, leftArm, rightArm, leftLeg, rightLeg },
    walkPhase: 0,
  };

  return group;
}

export function animatePlayerWalk(player, speed, dt) {
  const u = player.userData;
  if (!u || !u.parts) return;
  const parts = u.parts;

  if (speed > 0.1) {
    u.walkPhase += dt * speed * 1.4;
    const p = u.walkPhase;
    const swing = Math.min(1, speed / 5);
    parts.leftLeg.rotation.x = Math.sin(p) * 0.7 * swing;
    parts.rightLeg.rotation.x = -Math.sin(p) * 0.7 * swing;
    parts.leftArm.rotation.x = -Math.sin(p) * 0.5 * swing;
    parts.rightArm.rotation.x = Math.sin(p) * 0.5 * swing;
  } else {
    // ease back to idle
    parts.leftLeg.rotation.x *= 0.85;
    parts.rightLeg.rotation.x *= 0.85;
    parts.leftArm.rotation.x *= 0.85;
    parts.rightArm.rotation.x *= 0.85;
  }
}

// Used during the skydive: arms outstretched
export function setPlayerSkydivePose(player, on) {
  const parts = player.userData?.parts;
  if (!parts) return;
  if (on) {
    parts.leftArm.rotation.z = 1.2;
    parts.rightArm.rotation.z = -1.2;
    parts.leftLeg.rotation.x = -0.3;
    parts.rightLeg.rotation.x = -0.3;
    parts.leftLeg.rotation.z = 0.3;
    parts.rightLeg.rotation.z = -0.3;
  } else {
    parts.leftArm.rotation.set(0, 0, 0);
    parts.rightArm.rotation.set(0, 0, 0);
    parts.leftLeg.rotation.set(0, 0, 0);
    parts.rightLeg.rotation.set(0, 0, 0);
  }
}
