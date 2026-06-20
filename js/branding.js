// =====================================================
// HARRASSE branding — generates textures via 2D canvas
// =====================================================
import * as THREE from 'three';

function newCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return { c, ctx: c.getContext('2d') };
}

function asTexture(canvas, { repeatX = 1, repeatY = 1 } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeatX !== 1 || repeatY !== 1) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeatX, repeatY);
  }
  return t;
}

// HARRASSE rectangular logo (used on car doors)
export function makeHarrasseLogoTexture({ bg = '#000', fg = '#FFD700', text = 'HARRASSE', accent = '#C1272D' } = {}) {
  const { c, ctx } = newCanvas(512, 256);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, c.width, c.height);

  // accent stripe at bottom
  ctx.fillStyle = accent;
  ctx.fillRect(0, c.height - 18, c.width, 18);

  // gold border
  ctx.strokeStyle = fg;
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, c.width - 16, c.height - 16);

  // text
  ctx.fillStyle = fg;
  ctx.font = `italic 900 92px Impact, "Arial Black", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, c.width / 2, c.height / 2 - 12);

  // sub
  ctx.fillStyle = '#fff';
  ctx.font = `bold 28px sans-serif`;
  ctx.fillText('★ GT47 ★', c.width / 2, c.height - 50);

  return asTexture(c);
}

// Big banner texture used on the plane fuselage
export function makePlaneBannerTexture() {
  const { c, ctx } = newCanvas(2048, 512);

  const grad = ctx.createLinearGradient(0, 0, c.width, 0);
  grad.addColorStop(0, '#C1272D');
  grad.addColorStop(0.5, '#FFD700');
  grad.addColorStop(1, '#006233');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, c.width, c.height);

  // dark band for text
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(0, c.height * 0.25, c.width, c.height * 0.5);

  ctx.fillStyle = 'white';
  ctx.strokeStyle = 'black';
  ctx.lineWidth = 8;
  ctx.font = 'italic 900 240px Impact, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.strokeText('HARRASSE', c.width / 2, c.height / 2);
  ctx.fillText('HARRASSE', c.width / 2, c.height / 2);

  // small subtitle
  ctx.fillStyle = '#FFD700';
  ctx.font = 'bold 60px sans-serif';
  ctx.fillText('★ GT47 AIRLINES ★', c.width / 2, c.height - 60);

  return asTexture(c);
}

// T-shirt / clothes texture (player + NPC body)
export function makeTshirtTexture(color = '#ffffff') {
  const { c, ctx } = newCanvas(256, 256);

  ctx.fillStyle = color;
  ctx.fillRect(0, 0, c.width, c.height);

  // subtle fabric noise
  for (let i = 0; i < 1500; i++) {
    ctx.fillStyle = `rgba(0,0,0,${Math.random() * 0.05})`;
    ctx.fillRect(Math.random() * c.width, Math.random() * c.height, 1, 1);
  }

  // HARRASSE chest print
  ctx.fillStyle = '#C1272D';
  ctx.font = 'italic 900 38px Impact, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HARRASSE', 128, 130);

  ctx.fillStyle = '#FFD700';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('★ GT47 ★', 128, 158);

  return asTexture(c);
}

// Building wall texture with HARRASSE sign
export function makeBuildingSignTexture(label = 'HARRASSE') {
  const { c, ctx } = newCanvas(1024, 256);

  // Sand-colored wall
  ctx.fillStyle = '#c8b89a';
  ctx.fillRect(0, 0, c.width, c.height);

  // brick lines
  ctx.strokeStyle = 'rgba(120,100,80,0.25)';
  ctx.lineWidth = 1;
  for (let y = 0; y < c.height; y += 28) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(c.width, y);
    ctx.stroke();
  }

  // weathering noise
  for (let i = 0; i < 600; i++) {
    ctx.fillStyle = `rgba(${100 + Math.random() * 60},${80 + Math.random() * 40},${60 + Math.random() * 30},${Math.random() * 0.3})`;
    ctx.fillRect(Math.random() * c.width, Math.random() * c.height, Math.random() * 6 + 1, Math.random() * 4 + 1);
  }

  // sign
  ctx.fillStyle = '#C1272D';
  ctx.fillRect(40, 40, c.width - 80, c.height - 80);
  ctx.strokeStyle = '#FFD700';
  ctx.lineWidth = 6;
  ctx.strokeRect(50, 50, c.width - 100, c.height - 100);

  ctx.fillStyle = '#FFD700';
  ctx.font = 'italic 900 90px Impact, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, c.width / 2, c.height / 2);

  // small star decorations
  ctx.font = '40px sans-serif';
  ctx.fillText('★', 110, c.height / 2);
  ctx.fillText('★', c.width - 110, c.height / 2);

  return asTexture(c);
}

// Striped parachute canopy (red/gold/green/white) with HARRASSE
export function makeParachuteTexture() {
  const { c, ctx } = newCanvas(1024, 512);

  const stripes = ['#C1272D', '#FFD700', '#006233', '#FFFFFF'];
  const w = c.width / 16;
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = stripes[i % stripes.length];
    ctx.fillRect(i * w, 0, w, c.height);
  }

  // central HARRASSE
  ctx.fillStyle = 'white';
  ctx.strokeStyle = 'black';
  ctx.lineWidth = 8;
  ctx.font = 'italic 900 130px Impact, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.strokeText('HARRASSE', c.width / 2, c.height / 2);
  ctx.fillText('HARRASSE', c.width / 2, c.height / 2);

  return asTexture(c);
}

// Billboard texture for in-world signs
export function makeBillboardTexture(text = 'HARRASSE · GT47') {
  const { c, ctx } = newCanvas(1024, 512);

  // background gradient
  const grad = ctx.createLinearGradient(0, 0, 0, c.height);
  grad.addColorStop(0, '#1a0a0a');
  grad.addColorStop(1, '#000');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, c.width, c.height);

  // gold frame
  ctx.strokeStyle = '#FFD700';
  ctx.lineWidth = 16;
  ctx.strokeRect(20, 20, c.width - 40, c.height - 40);

  // diagonal red strip
  ctx.fillStyle = '#C1272D';
  ctx.save();
  ctx.translate(c.width / 2, c.height / 2);
  ctx.rotate(-0.18);
  ctx.fillRect(-c.width, -50, c.width * 2, 100);
  ctx.restore();

  ctx.fillStyle = 'white';
  ctx.strokeStyle = 'black';
  ctx.lineWidth = 6;
  ctx.font = 'italic 900 140px Impact, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.strokeText(text, c.width / 2, c.height / 2 - 20);
  ctx.fillText(text, c.width / 2, c.height / 2 - 20);

  ctx.fillStyle = '#FFD700';
  ctx.font = 'bold 50px sans-serif';
  ctx.fillText('★ MOROCCO · MADE IN FES ★', c.width / 2, c.height - 80);

  return asTexture(c);
}

// Asphalt road texture with white dashed line
export function makeRoadTexture() {
  const { c, ctx } = newCanvas(256, 256);

  ctx.fillStyle = '#2a2a2e';
  ctx.fillRect(0, 0, c.width, c.height);

  // gravel noise
  for (let i = 0; i < 1500; i++) {
    const v = Math.random() * 30 + 30;
    ctx.fillStyle = `rgba(${v},${v},${v + 5},${Math.random()})`;
    ctx.fillRect(Math.random() * c.width, Math.random() * c.height, 2, 2);
  }

  // dashes
  ctx.fillStyle = '#fff';
  for (let y = 20; y < c.height; y += 60) {
    ctx.fillRect(124, y, 8, 30);
  }

  return asTexture(c, { repeatX: 1, repeatY: 1 });
}

// Grass texture with random tufts
export function makeGrassTexture() {
  const { c, ctx } = newCanvas(512, 512);

  ctx.fillStyle = '#4a6b3a';
  ctx.fillRect(0, 0, c.width, c.height);

  for (let i = 0; i < 30000; i++) {
    const r = Math.random();
    if (r < 0.3) ctx.fillStyle = '#3e5a30';
    else if (r < 0.6) ctx.fillStyle = '#5c7d4a';
    else if (r < 0.85) ctx.fillStyle = '#6b8a55';
    else ctx.fillStyle = '#3a5028';
    ctx.fillRect(Math.random() * c.width, Math.random() * c.height, 2, 2);
  }

  return asTexture(c);
}

// Water normal map (procedural ripples)
export function makeWaterNormalTexture() {
  const { c, ctx } = newCanvas(512, 512);

  // Base bluish normal
  ctx.fillStyle = '#7c7cff';
  ctx.fillRect(0, 0, c.width, c.height);

  // ripples
  for (let i = 0; i < 4000; i++) {
    const x = Math.random() * c.width;
    const y = Math.random() * c.height;
    const rx = 50 + Math.random() * 100;
    const ry = rx * (0.6 + Math.random() * 0.5);
    const grad = ctx.createRadialGradient(x, y, 0, x, y, rx);
    const r = 100 + Math.floor(Math.random() * 60);
    const g = 100 + Math.floor(Math.random() * 60);
    grad.addColorStop(0, `rgba(${r},${g},255,${0.05 + Math.random() * 0.1})`);
    grad.addColorStop(1, 'rgba(124,124,255,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, Math.random() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  const t = asTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
