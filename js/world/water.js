// =====================================================
// Water — uses Three.js Water shader for realistic look
// =====================================================
import * as THREE from 'three';
import { Water } from 'three/addons/objects/Water.js';
import { makeWaterNormalTexture } from '../branding.js';

export function createWater(scene, sunDirection) {
  const waterGeo = new THREE.PlaneGeometry(24, 24);

  const normals = makeWaterNormalTexture();

  const water = new Water(waterGeo, {
    textureWidth: 512,
    textureHeight: 512,
    waterNormals: normals,
    sunDirection: sunDirection.clone().normalize(),
    sunColor: 0xffffff,
    waterColor: 0x002a4a,
    distortionScale: 2.5,
    fog: scene.fog !== undefined,
  });

  water.rotation.x = -Math.PI / 2;
  water.position.set(0, 0.25, 0);
  return water;
}

export function updateWater(water, dt) {
  if (water?.material?.uniforms?.['time']) {
    water.material.uniforms['time'].value += dt;
  }
}
