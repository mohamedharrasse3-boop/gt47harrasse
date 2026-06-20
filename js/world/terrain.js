// =====================================================
// Terrain — ground (grass) and roads
// =====================================================
import * as THREE from 'three';
import { makeGrassTexture, makeRoadTexture } from '../branding.js';

export function createGround(size = 600) {
  const tex = makeGrassTexture();
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(60, 60);

  const geo = new THREE.PlaneGeometry(size * 2, size * 2, 80, 80);
  // gentle hills outside the playable area
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const dist = Math.sqrt(x * x + y * y);
    if (dist > 140) {
      const fade = Math.min(1, (dist - 140) / 200);
      const h = (Math.sin(x * 0.012) * Math.cos(y * 0.012) * 5
              + Math.sin(x * 0.005 + 2) * 2.5
              + Math.cos(y * 0.008 - 1) * 1.5) * fade;
      pos.setZ(i, h);
    }
  }
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.receiveShadow = true;
  mesh.name = 'ground';
  return mesh;
}

export function createRoads() {
  const group = new THREE.Group();
  const baseTex = makeRoadTexture();

  // Define road segments. Each has center (x,z), width, length (in z), direction
  const segments = [
    // main avenues (horizontal = along X)
    { x: 0, z: 0,   w: 280, h: 9, dir: 'h' },
    { x: 0, z: 60,  w: 280, h: 7, dir: 'h' },
    { x: 0, z: -60, w: 280, h: 7, dir: 'h' },
    // vertical (along Z)
    { x: 0,   z: 0, w: 9, h: 280, dir: 'v' },
    { x: 60,  z: 0, w: 7, h: 280, dir: 'v' },
    { x: -60, z: 0, w: 7, h: 280, dir: 'v' },
  ];

  for (const r of segments) {
    const tex = baseTex.clone();
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    if (r.dir === 'h') tex.repeat.set(r.w / 8, 1);
    else tex.repeat.set(1, r.h / 8);
    tex.needsUpdate = true;

    const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 });
    const road = new THREE.Mesh(new THREE.PlaneGeometry(r.w, r.h), mat);
    road.rotation.x = -Math.PI / 2;
    road.position.set(r.x, 0.04, r.z);
    road.receiveShadow = true;
    group.add(road);
  }

  // Sidewalk borders along main road
  const sidewalkMat = new THREE.MeshStandardMaterial({ color: 0xb0b0a8, roughness: 0.95 });
  const swGeo1 = new THREE.BoxGeometry(280, 0.15, 1);
  for (const z of [-4.5, 4.5, -64.5, -55.5, 55.5, 64.5]) {
    const sw = new THREE.Mesh(swGeo1, sidewalkMat);
    sw.position.set(0, 0.08, z);
    sw.receiveShadow = true;
    group.add(sw);
  }

  return group;
}
