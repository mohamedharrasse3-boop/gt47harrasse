// =====================================================
// Palm trees scattered across the campus
// =====================================================
import * as THREE from 'three';

export function createPalmTree() {
  const group = new THREE.Group();

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6a4a30, roughness: 0.95 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x3a7a30, roughness: 0.7, side: THREE.DoubleSide });
  const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x2e6228, roughness: 0.75, side: THREE.DoubleSide });

  // Trunk segments (rings give it texture)
  const segments = 6;
  for (let i = 0; i < segments; i++) {
    const r1 = 0.4 - i * 0.025;
    const r2 = 0.38 - i * 0.025;
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(r2, r1, 1.0, 10),
      trunkMat
    );
    seg.position.y = 0.5 + i * 1.0;
    seg.rotation.y = Math.random() * Math.PI;
    seg.castShadow = true;
    group.add(seg);
  }

  // Crown
  const crown = new THREE.Mesh(
    new THREE.SphereGeometry(0.5, 10, 8),
    trunkMat
  );
  crown.position.y = segments + 0.2;
  group.add(crown);

  // Leaves — radial
  const leafCount = 9;
  const leafLen = 3.5;
  for (let i = 0; i < leafCount; i++) {
    const a = (i / leafCount) * Math.PI * 2;
    const tilt = -0.3 + Math.random() * 0.2;

    const leaf = new THREE.Mesh(
      new THREE.PlaneGeometry(0.7, leafLen),
      i % 2 === 0 ? leafMat : leafMat2
    );
    // origin at base; place at trunk top
    leaf.geometry.translate(0, leafLen / 2, 0);
    leaf.position.set(0, segments + 0.1, 0);
    leaf.rotation.y = a;
    leaf.rotation.x = tilt;
    leaf.castShadow = true;
    group.add(leaf);

    // a perpendicular twin to fake 3D
    const leaf2 = leaf.clone();
    leaf2.rotation.z = Math.PI / 2;
    group.add(leaf2);
  }

  return group;
}

export function scatterPalms(scene, count = 80, area = 230) {
  for (let i = 0; i < count; i++) {
    const palm = createPalmTree();
    let x = 0, z = 0, tries = 0;
    while (tries < 12) {
      x = (Math.random() - 0.5) * area * 2;
      z = (Math.random() - 0.5) * area * 2;
      // avoid building zones (rough)
      const tooClose = (
        (Math.abs(x - 30) < 12 && Math.abs(z - 30) < 18) ||
        (Math.abs(x + 30) < 12 && Math.abs(z - 30) < 18) ||
        (Math.abs(x - 30) < 12 && Math.abs(z + 30) < 18) ||
        (Math.abs(x + 30) < 12 && Math.abs(z + 30) < 18) ||
        (Math.abs(x) < 14 && Math.abs(z) < 14) ||             // pool
        (Math.abs(x) < 6 || Math.abs(z) < 6) ||               // main road
        (Math.abs(x) > 130 || Math.abs(z) > 130)              // outside
      );
      if (!tooClose) break;
      tries++;
    }
    palm.position.set(x, 0, z);
    palm.rotation.y = Math.random() * Math.PI * 2;
    palm.scale.setScalar(0.8 + Math.random() * 0.6);
    scene.add(palm);
  }
}
