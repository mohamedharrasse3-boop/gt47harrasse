// =====================================================
// HARRASSE plane (intro scene) + parachute
// =====================================================
import * as THREE from 'three';
import { makePlaneBannerTexture, makeHarrasseLogoTexture, makeParachuteTexture } from '../branding.js';

export function createPlane() {
  const group = new THREE.Group();

  const fuselageMat = new THREE.MeshStandardMaterial({
    color: 0xeeeeee, metalness: 0.85, roughness: 0.25,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0xC1272D, metalness: 0.7, roughness: 0.3,
  });

  // Fuselage (cylinder along X axis)
  const fuselage = new THREE.Mesh(
    new THREE.CylinderGeometry(1.3, 1.3, 14, 20),
    fuselageMat
  );
  fuselage.rotation.z = Math.PI / 2;
  fuselage.castShadow = true;
  group.add(fuselage);

  // Accent stripe (red band)
  const stripe = new THREE.Mesh(
    new THREE.CylinderGeometry(1.31, 1.31, 0.4, 20),
    accentMat
  );
  stripe.rotation.z = Math.PI / 2;
  stripe.position.y = 0.5;
  group.add(stripe);

  // Nose cone
  const nose = new THREE.Mesh(
    new THREE.ConeGeometry(1.3, 2.5, 20),
    fuselageMat
  );
  nose.rotation.z = -Math.PI / 2;
  nose.position.x = 8.2;
  nose.castShadow = true;
  group.add(nose);

  // Tail cone
  const tail = new THREE.Mesh(
    new THREE.ConeGeometry(1.3, 2, 20),
    fuselageMat
  );
  tail.rotation.z = Math.PI / 2;
  tail.position.x = -8;
  group.add(tail);

  // Wings (top wings)
  const wingMat = fuselageMat;
  const wings = new THREE.Mesh(new THREE.BoxGeometry(3, 0.25, 16), wingMat);
  wings.position.y = 0.4;
  wings.castShadow = true;
  group.add(wings);

  // Wing tips with HARRASSE color
  const tipL = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.3, 1.6), accentMat);
  tipL.position.set(0, 0.4, 8);
  group.add(tipL);
  const tipR = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.3, 1.6), accentMat);
  tipR.position.set(0, 0.4, -8);
  group.add(tipR);

  // Vertical stabilizer
  const vTail = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.5, 0.25), accentMat);
  vTail.position.set(-7.2, 1.6, 0);
  group.add(vTail);

  // Horizontal stabilizer
  const hTail = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.18, 4.5), fuselageMat);
  hTail.position.set(-7.2, 0.5, 0);
  group.add(hTail);

  // Cockpit windows
  const cockpitMat = new THREE.MeshStandardMaterial({
    color: 0x223344, metalness: 0.9, roughness: 0.05,
    transparent: true, opacity: 0.7,
  });
  const cockpit = new THREE.Mesh(new THREE.SphereGeometry(1.1, 16, 12, 0, Math.PI), cockpitMat);
  cockpit.rotation.y = Math.PI / 2;
  cockpit.rotation.z = Math.PI / 2;
  cockpit.position.set(6.8, 0.5, 0);
  cockpit.scale.set(1.4, 0.7, 1);
  group.add(cockpit);

  // HARRASSE banner on the side fuselage
  const bannerTex = makePlaneBannerTexture();
  const bannerMat = new THREE.MeshStandardMaterial({ map: bannerTex, transparent: true });
  const bannerGeo = new THREE.PlaneGeometry(11, 2.2);

  const bannerL = new THREE.Mesh(bannerGeo, bannerMat);
  bannerL.position.set(0, 0, 1.32);
  group.add(bannerL);
  const bannerR = new THREE.Mesh(bannerGeo, bannerMat);
  bannerR.position.set(0, 0, -1.32);
  bannerR.rotation.y = Math.PI;
  group.add(bannerR);

  // Logo on tail
  const tailLogoTex = makeHarrasseLogoTexture({ bg: '#FFD700', fg: '#C1272D' });
  const tailLogoMat = new THREE.MeshStandardMaterial({ map: tailLogoTex, transparent: true });
  const tailLogo = new THREE.Mesh(new THREE.PlaneGeometry(2, 1), tailLogoMat);
  tailLogo.position.set(-7.2, 1.8, 0.13);
  group.add(tailLogo);
  const tailLogo2 = tailLogo.clone();
  tailLogo2.position.z = -0.13;
  tailLogo2.rotation.y = Math.PI;
  group.add(tailLogo2);

  // Propeller
  const propGroup = new THREE.Group();
  propGroup.position.x = 9.5;
  const propMat = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.5 });
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.1, 3.4, 0.25), propMat);
  propGroup.add(blade);
  const blade2 = blade.clone();
  blade2.rotation.x = Math.PI / 2;
  propGroup.add(blade2);
  // hub
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.3, 0.3, 0.4, 12),
    new THREE.MeshStandardMaterial({ color: 0xC1272D, metalness: 0.6 })
  );
  hub.rotation.z = Math.PI / 2;
  propGroup.add(hub);
  group.add(propGroup);

  group.userData.propeller = propGroup;

  return group;
}

export function createParachute() {
  const group = new THREE.Group();

  const canopyGeo = new THREE.SphereGeometry(2.4, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2);
  const canopyMat = new THREE.MeshStandardMaterial({
    map: makeParachuteTexture(),
    side: THREE.DoubleSide,
    roughness: 0.8,
  });
  const canopy = new THREE.Mesh(canopyGeo, canopyMat);
  canopy.position.y = 2.8;
  canopy.castShadow = true;
  group.add(canopy);

  // Strings from canopy edge to player
  const lineMat = new THREE.LineBasicMaterial({ color: 0xeeeeee });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const ex = Math.cos(a) * 2.2;
    const ez = Math.sin(a) * 2.2;
    const points = [
      new THREE.Vector3(ex, 2.8, ez),
      new THREE.Vector3(0, 0.5, 0),
    ];
    const geo = new THREE.BufferGeometry().setFromPoints(points);
    group.add(new THREE.Line(geo, lineMat));
  }

  return group;
}
