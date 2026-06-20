// =====================================================
// Buildings — University dorms (Hay Jami3i), mosque, walls
// =====================================================
import * as THREE from 'three';
import { makeBuildingSignTexture, makeHarrasseLogoTexture, makeBillboardTexture } from '../branding.js';

export function createBuildings() {
  const group = new THREE.Group();

  // University buildings (Cite Universitaire / Hay Jami3i style)
  const dorms = [
    { x: 30,  z: 30,  w: 18, d: 30, h: 14, label: 'BLOC A' },
    { x: -30, z: 30,  w: 18, d: 30, h: 14, label: 'BLOC B' },
    { x: 30,  z: -30, w: 18, d: 30, h: 14, label: 'BLOC C' },
    { x: -30, z: -30, w: 18, d: 30, h: 14, label: 'BLOC D' },
    { x: 95,  z: 30,  w: 24, d: 18, h: 9,  label: 'CAFETERIA' },
    { x: -95, z: -30, w: 28, d: 18, h: 8,  label: 'BIBLIO' },
    { x: 95,  z: -90, w: 28, d: 28, h: 22, label: 'TOWER' },
    { x: -95, z: 90,  w: 22, d: 22, h: 12, label: 'ADMIN' },
    { x: 0,   z: -110, w: 36, d: 14, h: 10, label: 'RESTO U' },
  ];

  for (const d of dorms) {
    const b = createDorm(d.w, d.d, d.h, d.label);
    b.position.set(d.x, 0, d.z);
    group.add(b);
  }

  // Mosque
  const mosque = createMosque();
  mosque.position.set(0, 0, 100);
  group.add(mosque);

  // Perimeter walls
  group.add(createPerimeterWall());

  // Billboards inside the campus
  for (const spot of [
    { x: -40, z: 0, ry: 0 },
    { x: 40, z: 0, ry: Math.PI },
    { x: 0, z: 90, ry: -Math.PI / 2 },
  ]) {
    const bb = createBillboard();
    bb.position.set(spot.x, 0, spot.z);
    bb.rotation.y = spot.ry;
    group.add(bb);
  }

  // Pool (fountain) borders — separate from water surface
  group.add(createPoolBorders());

  // Streetlights
  for (let i = -100; i <= 100; i += 25) {
    if (Math.abs(i) < 12) continue;
    group.add(makeStreetlight(i, 4.5));
    group.add(makeStreetlight(i, -4.5));
    group.add(makeStreetlight(4.5, i));
    group.add(makeStreetlight(-4.5, i));
  }

  return group;
}

// ----- Dorm (rectangular concrete block with HARRASSE sign on top) -----

function createDorm(w, d, h, label) {
  const group = new THREE.Group();

  const wallMat = new THREE.MeshStandardMaterial({ color: 0xc8b89a, roughness: 0.92 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0xa89878, roughness: 0.95 });

  // Body
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
  body.position.y = h / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Base (slightly darker)
  const base = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, 0.6, d + 0.2), accentMat);
  base.position.y = 0.3;
  group.add(base);

  // Top trim
  const top = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.4, d + 0.3), accentMat);
  top.position.y = h - 0.2;
  group.add(top);

  // Windows on all four faces
  const winMat = new THREE.MeshStandardMaterial({
    color: 0x162236, emissive: 0x223a55, emissiveIntensity: 0.2, metalness: 0.5, roughness: 0.3,
  });
  const winGeo = new THREE.PlaneGeometry(1.2, 1.6);
  const sillMat = new THREE.MeshStandardMaterial({ color: 0xddccaa, roughness: 0.8 });
  const sillGeo = new THREE.BoxGeometry(1.4, 0.1, 0.15);

  const floors = Math.max(2, Math.floor((h - 1.5) / 3.2));
  const colsW = Math.max(3, Math.floor(w / 3));
  const colsD = Math.max(3, Math.floor(d / 3));

  for (let f = 0; f < floors; f++) {
    const y = 1.6 + f * 3.0;

    // front (z = +d/2) and back
    for (let i = 0; i < colsW; i++) {
      const x = -w / 2 + (i + 0.5) * (w / colsW);
      const wf = new THREE.Mesh(winGeo, winMat);
      wf.position.set(x, y, d / 2 + 0.01);
      group.add(wf);
      const sf = new THREE.Mesh(sillGeo, sillMat);
      sf.position.set(x, y - 0.85, d / 2 + 0.08);
      group.add(sf);

      const wb = new THREE.Mesh(winGeo, winMat);
      wb.position.set(x, y, -d / 2 - 0.01);
      wb.rotation.y = Math.PI;
      group.add(wb);
      const sb = sf.clone();
      sb.position.z = -d / 2 - 0.08;
      group.add(sb);
    }

    // left (x = +w/2) and right
    for (let i = 0; i < colsD; i++) {
      const z = -d / 2 + (i + 0.5) * (d / colsD);
      const wl = new THREE.Mesh(winGeo, winMat);
      wl.position.set(w / 2 + 0.01, y, z);
      wl.rotation.y = Math.PI / 2;
      group.add(wl);
      const wr = new THREE.Mesh(winGeo, winMat);
      wr.position.set(-w / 2 - 0.01, y, z);
      wr.rotation.y = -Math.PI / 2;
      group.add(wr);
    }
  }

  // HARRASSE sign on top — front
  const signTex = makeHarrasseLogoTexture({ bg: '#C1272D', fg: '#FFD700', text: 'HARRASSE · ' + label });
  const signMat = new THREE.MeshStandardMaterial({
    map: signTex, transparent: true,
    emissive: 0x551111, emissiveMap: signTex, emissiveIntensity: 0.35,
  });
  const signFront = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.8, 2.5), signMat);
  signFront.position.set(0, h - 1.5, d / 2 + 0.06);
  group.add(signFront);

  const signBack = signFront.clone();
  signBack.position.z = -d / 2 - 0.06;
  signBack.rotation.y = Math.PI;
  group.add(signBack);

  // Sign on side
  const signSide = signFront.clone();
  signSide.scale.x = (d * 0.8) / (w * 0.8);
  signSide.position.set(w / 2 + 0.06, h - 1.5, 0);
  signSide.rotation.y = Math.PI / 2;
  group.add(signSide);

  const signSide2 = signSide.clone();
  signSide2.position.x = -w / 2 - 0.06;
  signSide2.rotation.y = -Math.PI / 2;
  group.add(signSide2);

  // Door (front center, ground floor)
  const doorMat = new THREE.MeshStandardMaterial({ color: 0x4a3020, roughness: 0.7 });
  const door = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 3.6), doorMat);
  door.position.set(0, 1.8, d / 2 + 0.02);
  group.add(door);

  // Door arch (Moroccan style — green)
  const archMat = new THREE.MeshStandardMaterial({ color: 0x006233, roughness: 0.8 });
  const arch = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.3, 0.2), archMat);
  arch.position.set(0, 3.7, d / 2 + 0.05);
  group.add(arch);

  return group;
}

// ----- Mosque -----

function createMosque() {
  const group = new THREE.Group();

  const mat = new THREE.MeshStandardMaterial({ color: 0xeae8d8, roughness: 0.9 });
  const greenMat = new THREE.MeshStandardMaterial({ color: 0x006233, roughness: 0.5, metalness: 0.3 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xFFD700, metalness: 0.9, roughness: 0.2 });

  // Body
  const body = new THREE.Mesh(new THREE.BoxGeometry(20, 10, 16), mat);
  body.position.y = 5;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Domes
  const bigDome = new THREE.Mesh(
    new THREE.SphereGeometry(5, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2),
    greenMat
  );
  bigDome.position.y = 10;
  bigDome.castShadow = true;
  group.add(bigDome);

  // Small domes on corners
  for (const [x, z] of [[-7, -5], [7, -5], [-7, 5], [7, 5]]) {
    const sd = new THREE.Mesh(
      new THREE.SphereGeometry(1.4, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2),
      greenMat
    );
    sd.position.set(x, 10, z);
    group.add(sd);
  }

  // Crescent on top of big dome
  const crescentBase = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.5, 8), goldMat);
  crescentBase.position.y = 16;
  group.add(crescentBase);
  const crescent = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.08, 8, 16, Math.PI), goldMat);
  crescent.position.y = 17.5;
  crescent.rotation.x = -Math.PI / 2;
  group.add(crescent);

  // Minaret
  const minaret = new THREE.Mesh(new THREE.BoxGeometry(3, 25, 3), mat);
  minaret.position.set(11, 12.5, 0);
  minaret.castShadow = true;
  group.add(minaret);

  // Minaret cap
  const cap = new THREE.Mesh(new THREE.BoxGeometry(2, 3, 2), greenMat);
  cap.position.set(11, 26.5, 0);
  group.add(cap);

  // Minaret spire
  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.8, 2.5, 8), greenMat);
  spire.position.set(11, 29.3, 0);
  group.add(spire);

  // Minaret ball
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 8), goldMat);
  ball.position.set(11, 31.0, 0);
  group.add(ball);

  // Arched entry
  const entry = new THREE.Mesh(
    new THREE.BoxGeometry(4, 5, 0.4),
    new THREE.MeshStandardMaterial({ color: 0x4a3020 })
  );
  entry.position.set(0, 2.5, 8.1);
  group.add(entry);

  return group;
}

// ----- Perimeter wall -----

function createPerimeterWall() {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0xb0a080, roughness: 0.92 });
  const accent = new THREE.MeshStandardMaterial({ color: 0xC1272D, roughness: 0.7 });

  const size = 280;
  const wallH = 2.8;
  const wallT = 0.5;

  const segments = [
    { x: 0, z: size / 2, w: size, d: wallT },
    { x: 0, z: -size / 2, w: size, d: wallT },
    { x: size / 2, z: 0, w: wallT, d: size },
    { x: -size / 2, z: 0, w: wallT, d: size },
  ];
  for (const s of segments) {
    const w = new THREE.Mesh(new THREE.BoxGeometry(s.w, wallH, s.d), mat);
    w.position.set(s.x, wallH / 2, s.z);
    w.castShadow = true;
    w.receiveShadow = true;
    group.add(w);

    // top accent stripe
    const top = new THREE.Mesh(new THREE.BoxGeometry(s.w + 0.1, 0.3, s.d + 0.1), accent);
    top.position.set(s.x, wallH + 0.15, s.z);
    group.add(top);
  }

  // Pillars at corners
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0xa89878 });
  for (const [px, pz] of [
    [-size / 2, -size / 2], [size / 2, -size / 2],
    [-size / 2, size / 2],  [size / 2, size / 2],
  ]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.2, 4, 1.2), pillarMat);
    pillar.position.set(px, 2, pz);
    pillar.castShadow = true;
    group.add(pillar);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.5, 1.5), accent);
    cap.position.set(px, 4.25, pz);
    group.add(cap);
  }

  return group;
}

// ----- Billboard with HARRASSE ad -----

function createBillboard() {
  const group = new THREE.Group();

  const postMat = new THREE.MeshStandardMaterial({ color: 0x444444, roughness: 0.7 });

  const post1 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 6, 12), postMat);
  post1.position.set(-3, 3, 0);
  post1.castShadow = true;
  group.add(post1);
  const post2 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 6, 12), postMat);
  post2.position.set(3, 3, 0);
  post2.castShadow = true;
  group.add(post2);

  const tex = makeBillboardTexture('HARRASSE GT47');
  const adMat = new THREE.MeshStandardMaterial({
    map: tex, side: THREE.DoubleSide,
    emissive: 0x331111, emissiveMap: tex, emissiveIntensity: 0.3,
  });
  const board = new THREE.Mesh(new THREE.PlaneGeometry(8, 4), adMat);
  board.position.set(0, 6, 0);
  board.castShadow = true;
  group.add(board);

  return group;
}

// ----- Pool borders -----

function createPoolBorders() {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0xddccaa, roughness: 0.85 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0xC1272D, roughness: 0.5 });

  // Square pool ~22m wide centered on origin (matching water in main.js)
  const size = 12;  // half-extent of inner pool
  const thickness = 1.5;

  const sides = [
    { p: [0, 0.3, size + thickness / 2], rot: 0, w: (size + thickness) * 2, d: thickness },
    { p: [0, 0.3, -size - thickness / 2], rot: 0, w: (size + thickness) * 2, d: thickness },
    { p: [size + thickness / 2, 0.3, 0], rot: Math.PI / 2, w: (size + thickness) * 2, d: thickness },
    { p: [-size - thickness / 2, 0.3, 0], rot: Math.PI / 2, w: (size + thickness) * 2, d: thickness },
  ];
  for (const s of sides) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(s.w, 0.6, s.d), mat);
    m.position.set(...s.p);
    m.rotation.y = s.rot;
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);

    const top = new THREE.Mesh(new THREE.BoxGeometry(s.w, 0.1, s.d * 0.7), accentMat);
    top.position.set(s.p[0], 0.65, s.p[2]);
    top.rotation.y = s.rot;
    group.add(top);
  }

  // Center fountain pillar (small)
  const pillar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.5, 0.7, 1.5, 16),
    new THREE.MeshStandardMaterial({ color: 0xddccaa })
  );
  pillar.position.y = 0.75;
  group.add(pillar);

  const pillarTop = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0xFFD700, metalness: 0.8, roughness: 0.2 })
  );
  pillarTop.position.y = 1.7;
  group.add(pillarTop);

  return group;
}

// ----- Streetlight -----

function makeStreetlight(x, z) {
  const group = new THREE.Group();
  const postMat = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.6 });
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 4.5, 8), postMat);
  post.position.y = 2.25;
  post.castShadow = true;
  group.add(post);

  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 1.2), postMat);
  arm.position.set(0, 4.5, 0.55);
  group.add(arm);

  const lampMat = new THREE.MeshStandardMaterial({
    color: 0xfff5cc, emissive: 0xfff5cc, emissiveIntensity: 0.4,
  });
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), lampMat);
  lamp.position.set(0, 4.4, 1.1);
  group.add(lamp);

  group.position.set(x, 0, z);
  return group;
}
