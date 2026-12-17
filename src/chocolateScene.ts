import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a), 0, 1);
const eio = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const eo3 = (t: number) => 1 - Math.pow(1 - t, 3);

function seededRand(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// High-Resolution Procedural Textures
function createChocolateTextures(maxAniso: number) {
  const size = 512;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const ctx = albedoCanvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#5B2E17');
  grad.addColorStop(0.5, '#4B2310');
  grad.addColorStop(1, '#582B15');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const rand = seededRand(101);
  // Subtle cocoa butter swirl veins
  for (let i = 0; i < 40; i++) {
    ctx.strokeStyle = rand() > 0.5 ? 'rgba(112, 62, 34, 0.08)' : 'rgba(32, 14, 6, 0.08)';
    ctx.lineWidth = 6 + rand() * 18;
    ctx.beginPath();
    const y0 = rand() * size;
    ctx.moveTo(0, y0);
    ctx.bezierCurveTo(size * 0.33, y0 + (rand() - 0.5) * 90, size * 0.66, y0 + (rand() - 0.5) * 90, size, y0 + (rand() - 0.5) * 50);
    ctx.stroke();
  }

  for (let i = 0; i < 2800; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.8 + rand() * 3.5;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(104, 56, 30, 0.06)' : 'rgba(30, 12, 5, 0.07)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d')!;
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 3600; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.8 + rand() * 2.5;
    const v = Math.floor(114 + rand() * 28);
    bctx.fillStyle = `rgb(${v},${v},${v})`;
    bctx.beginPath();
    bctx.arc(x, y, r, 0, Math.PI * 2);
    bctx.fill();
  }

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = maxAniso;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = maxAniso;

  return { map, bumpMap };
}

function createHazelnutTexture(maxAniso: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#4E2611');
  grad.addColorStop(0.55, '#7A4320');
  grad.addColorStop(0.72, '#C79B6B');
  grad.addColorStop(1, '#E2C39C');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const rand = seededRand(202);
  for (let i = 0; i < 110; i++) {
    const x = rand() * 256;
    ctx.strokeStyle = rand() > 0.3 ? 'rgba(42, 18, 6, 0.28)' : 'rgba(210, 160, 110, 0.16)';
    ctx.lineWidth = 0.7 + rand() * 1.6;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + (rand() - 0.5) * 16, 188);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createAlmondTexture(maxAniso: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#7F4420');
  grad.addColorStop(0.5, '#AA6735');
  grad.addColorStop(1, '#753B19');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const rand = seededRand(303);
  for (let i = 0; i < 220; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    ctx.strokeStyle = rand() > 0.4 ? 'rgba(56, 24, 9, 0.32)' : 'rgba(232, 178, 122, 0.18)';
    ctx.lineWidth = 0.8 + rand() * 1.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (rand() - 0.5) * 6, y + 18 + rand() * 32);
    ctx.stroke();
  }
  // Natural almond skin pores
  for (let i = 0; i < 160; i++) {
    ctx.fillStyle = 'rgba(48, 20, 8, 0.25)';
    ctx.beginPath();
    ctx.ellipse(rand() * 256, rand() * 256, 1.2 + rand() * 2.5, 0.7 + rand() * 1.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createPistachioTexture(maxAniso: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, '#9EC34B');
  grad.addColorStop(0.55, '#82A638');
  grad.addColorStop(1, '#BDD062');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const rand = seededRand(404);
  for (let i = 0; i < 36; i++) {
    ctx.fillStyle = rand() > 0.3 ? 'rgba(122, 48, 72, 0.28)' : 'rgba(218, 224, 130, 0.25)';
    ctx.beginPath();
    ctx.ellipse(rand() * 256, rand() * 256, 6 + rand() * 20, 4 + rand() * 11, rand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createStrawberryTexture(maxAniso: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#D92232');
  grad.addColorStop(0.55, '#B11222');
  grad.addColorStop(1, '#6E0713');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Golden achenes (strawberry seeds)
  for (let y = 18; y < 245; y += 22) {
    const offset = (Math.floor(y / 22) % 2) * 12;
    for (let x = 10 + offset; x < 250; x += 24) {
      ctx.fillStyle = 'rgba(56, 4, 10, 0.5)';
      ctx.beginPath();
      ctx.ellipse(x, y + 1, 2.5, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#E8BE5E';
      ctx.beginPath();
      ctx.ellipse(x, y, 1.4, 2.6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createWalnutTexture(maxAniso: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#9C6434';
  ctx.fillRect(0, 0, 256, 256);

  const rand = seededRand(606);
  for (let i = 0; i < 140; i++) {
    ctx.strokeStyle = rand() > 0.45 ? 'rgba(64, 34, 14, 0.35)' : 'rgba(222, 174, 118, 0.25)';
    ctx.lineWidth = 2 + rand() * 3;
    ctx.beginPath();
    const x = rand() * 256;
    const y = rand() * 256;
    ctx.arc(x, y, 6 + rand() * 14, 0, Math.PI * 1.4);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createSlateTextures(maxAniso: number) {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#242120';
  ctx.fillRect(0, 0, size, size);

  const rand = seededRand(505);
  for (let i = 0; i < 2000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const w = 8 + rand() * 52;
    const h = 2 + rand() * 7;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(58, 52, 50, 0.16)' : 'rgba(15, 12, 12, 0.22)';
    ctx.fillRect(x, y, w, h);
  }
  for (let i = 0; i < 24; i++) {
    ctx.strokeStyle = 'rgba(128, 118, 112, 0.09)';
    ctx.lineWidth = 1 + rand() * 2.2;
    ctx.beginPath();
    ctx.moveTo(0, rand() * size);
    ctx.bezierCurveTo(size * 0.3, rand() * size, size * 0.7, rand() * size, size, rand() * size);
    ctx.stroke();
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAniso;
  return { map };
}

// Sculpted Organic Geometries
function buildHazelnutGeometry() {
  const pts: THREE.Vector2[] = [];
  const steps = 18;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const y = (t - 0.45) * 0.35;
    let r = Math.sin(t * Math.PI) * 0.165;
    if (t > 0.5) {
      r *= Math.pow(1 - (t - 0.5) * 1.4, 0.42);
    } else {
      r *= 0.85 + 0.25 * Math.sin(t * Math.PI);
    }
    pts.push(new THREE.Vector2(Math.max(0.001, r), y));
  }
  const geo = new THREE.LatheGeometry(pts, 22);
  geo.computeVertexNormals();
  return geo;
}

function buildAlmondGeometry() {
  const geo = new THREE.SphereGeometry(0.165, 22, 18);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const ny = y / 0.165;
    const taper = ny > 0 ? 1 - ny * 0.6 : 1 - Math.abs(ny) * 0.14;
    x *= 0.9 * taper;
    z *= 0.5 * taper;
    y *= 1.48;
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

function buildPistachioGeometry() {
  const geo = new THREE.SphereGeometry(0.145, 20, 16);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const ny = y / 0.145;
    x = x * 0.72 + Math.sin(ny * 1.5) * 0.028;
    z *= 0.56;
    y *= 1.38;
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

function buildCashewGeometry() {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.11, -0.09, 0),
    new THREE.Vector3(-0.12, 0.02, 0),
    new THREE.Vector3(0.0, 0.11, 0),
    new THREE.Vector3(0.11, 0.05, 0),
    new THREE.Vector3(0.08, -0.04, 0),
  ]);
  const geo = new THREE.TubeGeometry(curve, 18, 0.068, 12, false);
  // Taper tip slightly and round ends
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const s = x > 0.04 ? 0.78 : 1.05;
    pos.setXYZ(i, x, y, z * s * 0.8);
  }
  geo.computeVertexNormals();
  return geo;
}

function buildRaspberryGeometry() {
  const drupelets: THREE.BufferGeometry[] = [];
  const rows = [
    { y: -0.095, r: 0.084, n: 6 },
    { y: 0.0, r: 0.102, n: 7 },
    { y: 0.095, r: 0.075, n: 5 },
  ];
  for (const row of rows) {
    for (let k = 0; k < row.n; k++) {
      const ang = (k / row.n) * Math.PI * 2 + row.y * 5;
      const g = new THREE.SphereGeometry(0.054, 10, 8);
      g.translate(Math.cos(ang) * row.r, row.y, Math.sin(ang) * row.r);
      drupelets.push(g);
    }
  }
  const top = new THREE.SphereGeometry(0.054, 10, 8);
  top.translate(0, 0.135, 0);
  drupelets.push(top);

  const merged = mergeGeometries(drupelets, false);
  drupelets.forEach((g) => g.dispose());
  merged.computeVertexNormals();
  return merged;
}

function buildStrawberryGeometry() {
  const pts: THREE.Vector2[] = [];
  const steps = 16;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const y = (t - 0.5) * 0.36;
    const r = Math.pow(Math.sin(t * Math.PI), 0.78) * (0.16 - t * 0.07);
    pts.push(new THREE.Vector2(Math.max(0.001, r), y));
  }
  const geo = new THREE.LatheGeometry(pts, 20);
  geo.computeVertexNormals();
  return geo;
}

function buildCranberryGeometry() {
  const geo = new THREE.SphereGeometry(0.125, 16, 12);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const fold = Math.sin(x * 16 + z * 10) * 0.015;
    x *= 1.15;
    y = y * 0.74 + fold;
    z *= 0.92;
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

function buildWalnutHalfGeometry() {
  const geo = new THREE.SphereGeometry(0.16, 20, 14);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const brain = Math.sin(x * 26) * Math.cos(y * 26) * 0.024;
    x = x * 1.05 + brain;
    y = y * 1.2 + brain;
    z = z * 0.52;
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

function buildOrangeCurlGeometry() {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.15, -0.05, -0.05),
    new THREE.Vector3(-0.04, 0.06, 0.07),
    new THREE.Vector3(0.06, -0.04, 0.05),
    new THREE.Vector3(0.15, 0.05, -0.05),
  ]);
  return new THREE.TubeGeometry(curve, 16, 0.03, 8, false);
}

function buildChocolateCurlGeometry() {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.17, 0.02, -0.06),
    new THREE.Vector3(-0.05, 0.1, 0.05),
    new THREE.Vector3(0.07, 0.01, 0.08),
    new THREE.Vector3(0.16, -0.06, -0.03),
  ]);
  const g = new THREE.TubeGeometry(curve, 14, 0.034, 6, false);
  g.scale(1, 0.55, 1.35);
  g.computeVertexNormals();
  return g;
}

function buildRoundedRectShape(w: number, h: number, r: number) {
  const shape = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return shape;
}

function buildBarHalfShell(side: -1 | 1, mat: THREE.Material) {
  const group = new THREE.Group();
  const halfLen = 1.76;
  const barWidth = 1.66;
  const wallH = 0.44;
  const wallT = 0.11;
  const floorT = 0.1;

  const baseShape = new THREE.Shape();
  const xStart = side === -1 ? -halfLen : 0;
  const xEnd = side === -1 ? 0 : halfLen;
  const hw = barWidth / 2;
  const r = 0.08;

  if (side === -1) {
    baseShape.moveTo(xStart + r, -hw);
    baseShape.lineTo(xEnd, -hw);
    baseShape.lineTo(xEnd, hw);
    baseShape.lineTo(xStart + r, hw);
    baseShape.quadraticCurveTo(xStart, hw, xStart, hw - r);
    baseShape.lineTo(xStart, -hw + r);
    baseShape.quadraticCurveTo(xStart, -hw, xStart + r, -hw);
  } else {
    baseShape.moveTo(xStart, -hw);
    baseShape.lineTo(xEnd - r, -hw);
    baseShape.quadraticCurveTo(xEnd, -hw, xEnd, -hw + r);
    baseShape.lineTo(xEnd, hw - r);
    baseShape.quadraticCurveTo(xEnd, hw, xEnd - r, hw);
    baseShape.lineTo(xStart, hw);
    baseShape.lineTo(xStart, -hw);
  }

  const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
    depth: floorT,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.025,
    bevelSegments: 2,
  });
  baseGeo.rotateX(-Math.PI / 2);
  baseGeo.translate(0, -wallH / 2, 0);
  const baseMesh = new THREE.Mesh(baseGeo, mat);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  group.add(baseMesh);

  const longWallGeo = new THREE.BoxGeometry(halfLen, wallH, wallT);
  const frontWall = new THREE.Mesh(longWallGeo, mat);
  frontWall.position.set(side * (halfLen / 2), 0, hw - wallT / 2);
  frontWall.castShadow = true;
  frontWall.receiveShadow = true;
  group.add(frontWall);

  const backWall = new THREE.Mesh(longWallGeo, mat);
  backWall.position.set(side * (halfLen / 2), 0, -hw + wallT / 2);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  group.add(backWall);

  const endWallGeo = new THREE.BoxGeometry(wallT, wallH, barWidth - wallT * 0.6);
  const endWall = new THREE.Mesh(endWallGeo, mat);
  endWall.position.set(side * (halfLen - wallT / 2), 0, 0);
  endWall.castShadow = true;
  endWall.receiveShadow = true;
  group.add(endWall);

  return group;
}

function buildBarHalfLid(side: -1 | 1, mat: THREE.Material) {
  const group = new THREE.Group();
  const halfLen = 1.76;
  const barWidth = 1.66;

  const plateGeo = new THREE.BoxGeometry(halfLen, 0.06, barWidth);
  const plate = new THREE.Mesh(plateGeo, mat);
  plate.position.set(side * (halfLen / 2), 0.23, 0);
  plate.castShadow = true;
  plate.receiveShadow = true;
  group.add(plate);

  const sqW = 0.74;
  const sqH = 0.68;
  const sqShape = buildRoundedRectShape(sqW, sqH, 0.06);
  const sqGeo = new THREE.ExtrudeGeometry(sqShape, {
    depth: 0.13,
    bevelEnabled: true,
    bevelThickness: 0.055,
    bevelSize: 0.055,
    bevelSegments: 3,
  });
  sqGeo.rotateX(-Math.PI / 2);

  const xPositions = side === -1 ? [-1.31, -0.45] : [0.45, 1.31];
  const zPositions = [-0.41, 0.41];

  for (const x of xPositions) {
    for (const z of zPositions) {
      const sq = new THREE.Mesh(sqGeo, mat);
      sq.position.set(x, 0.26, z);
      sq.castShadow = true;
      sq.receiveShadow = true;
      group.add(sq);
    }
  }

  return group;
}

function buildSlatePlate(mat: THREE.Material) {
  const pts = [
    new THREE.Vector2(0, -0.16),
    new THREE.Vector2(1.98, -0.16),
    new THREE.Vector2(2.22, -0.09),
    new THREE.Vector2(2.28, 0.0),
    new THREE.Vector2(2.18, 0.08),
    new THREE.Vector2(1.9, 0.05),
    new THREE.Vector2(0, 0.05),
  ];
  const geo = new THREE.LatheGeometry(pts, 48);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const ang = Math.atan2(z, x);
    const r = Math.hypot(x, z);
    if (r > 1.7) {
      const chiseled = Math.sin(ang * 7) * 0.032 + Math.cos(ang * 13) * 0.016;
      pos.setX(i, x + Math.cos(ang) * chiseled);
      pos.setZ(i, z + Math.sin(ang) * chiseled);
    }
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  mesh.castShadow = true;
  return mesh;
}

export interface IngredientItem {
  mesh: THREE.Object3D;
  side: -1 | 1;
  startDelay: number;
  duration: number;
  swirlPhase: number;
  swirlAmp: number;
  startPos: THREE.Vector3;
  endPos: THREE.Vector3;
  startRot: THREE.Euler;
  endRot: THREE.Euler;
}

export interface CurlItem {
  mesh: THREE.Mesh;
  side: -1 | 1;
  delay: number;
  startPos: THREE.Vector3;
  endPos: THREE.Vector3;
  startRot: THREE.Euler;
  endRot: THREE.Euler;
}

export interface CrumbItem {
  mesh: THREE.Mesh;
  startPos: THREE.Vector3;
  endPos: THREE.Vector3;
  rot: THREE.Euler;
}

export interface ChocolateSceneController {
  renderFrame: (params: {
    W: number;
    H: number;
    isMobile: boolean;
    ct: number;
    P3: number;
    P4: number;
    c: number;
  }) => void;
  dispose: () => void;
}

export function createChocolateScene(canvas: HTMLCanvasElement): ChocolateSceneController {
  const isSoftwareGl = (() => {
    const probe = document.createElement('canvas').getContext('webgl2');
    if (!probe) return true;
    const ext = probe.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
    const gpu = String(probe.getParameter(param));
    probe.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  })();

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !isSoftwareGl,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.16;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();

  // Studio Environment Map (RoomEnvironment)
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(32, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 12);

  // Studio 3-point Lighting + Softbox RectAreaLight for mouthwatering glossy speculars
  const keyLight = new THREE.DirectionalLight(0xfff2de, 2.35);
  keyLight.position.set(4.5, 7.8, 5.5);
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 20;
  keyLight.shadow.camera.left = -4;
  keyLight.shadow.camera.right = 4;
  keyLight.shadow.camera.top = 4;
  keyLight.shadow.camera.bottom = -4;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.02;
  scene.add(keyLight);

  const hemiLight = new THREE.HemisphereLight(0xeaf0ff, 0x3b1f12, 0.92);
  scene.add(hemiLight);

  const rimLight = new THREE.DirectionalLight(0xffdcb2, 1.35);
  rimLight.position.set(-5.0, 4.5, -4.0);
  scene.add(rimLight);

  let softboxLight: THREE.RectAreaLight | null = null;
  if (!isSoftwareGl) {
    RectAreaLightUniformsLib.init();
    softboxLight = new THREE.RectAreaLight(0xfff5e6, 3.6, 5.5, 2.8);
    softboxLight.position.set(-1.5, 5.2, 4.2);
    softboxLight.lookAt(0, 0, 0);
    scene.add(softboxLight);
  }

  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const chocTex = createChocolateTextures(maxAniso);
  const hazelnutTex = createHazelnutTexture(maxAniso);
  const almondTex = createAlmondTexture(maxAniso);
  const pistachioTex = createPistachioTexture(maxAniso);
  const strawberryTex = createStrawberryTexture(maxAniso);
  const walnutTex = createWalnutTexture(maxAniso);
  const slateTex = createSlateTextures(maxAniso);

  // Rich Mouthwatering PBR Materials
  const milkChocMat = new THREE.MeshPhysicalMaterial({
    color: 0x67361b,
    map: chocTex.map,
    bumpMap: chocTex.bumpMap,
    bumpScale: 0.007,
    roughness: 0.28,
    metalness: 0.03,
    clearcoat: 0.35,
    clearcoatRoughness: 0.22,
    envMapIntensity: 1.05,
  });

  const moltenChocMat = new THREE.MeshPhysicalMaterial({
    color: 0x361608,
    roughness: 0.09,
    metalness: 0.02,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.35,
  });

  const honeyGlazeMat = new THREE.MeshPhysicalMaterial({
    color: 0xb86218,
    roughness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.3,
  });

  const darkChocMat = new THREE.MeshPhysicalMaterial({
    color: 0x261007,
    roughness: 0.32,
    clearcoat: 0.25,
    clearcoatRoughness: 0.25,
  });

  const hazelnutMat = new THREE.MeshPhysicalMaterial({
    map: hazelnutTex,
    roughness: 0.42,
    clearcoat: 0.22,
    clearcoatRoughness: 0.35,
  });

  const almondMat = new THREE.MeshStandardMaterial({
    map: almondTex,
    roughness: 0.52,
    metalness: 0.01,
  });

  const pistachioMat = new THREE.MeshStandardMaterial({
    map: pistachioTex,
    roughness: 0.48,
    metalness: 0.01,
  });

  const cashewMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6c89a,
    roughness: 0.42,
    clearcoat: 0.15,
    clearcoatRoughness: 0.38,
  });

  const walnutMat = new THREE.MeshStandardMaterial({
    map: walnutTex,
    roughness: 0.52,
    metalness: 0.01,
  });

  const raspberryMat = new THREE.MeshPhysicalMaterial({
    color: 0xb2142d,
    roughness: 0.2,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
    sheen: 0.35,
    sheenColor: new THREE.Color(0xff7a8e),
  });

  const strawberryMat = new THREE.MeshPhysicalMaterial({
    map: strawberryTex,
    roughness: 0.18,
    clearcoat: 0.9,
    clearcoatRoughness: 0.1,
  });

  const cranberryMat = new THREE.MeshPhysicalMaterial({
    color: 0x7c0b1b,
    roughness: 0.16,
    clearcoat: 0.95,
    clearcoatRoughness: 0.08,
  });

  const orangeZestMat = new THREE.MeshPhysicalMaterial({
    color: 0xe67217,
    roughness: 0.24,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
  });

  const slateMat = new THREE.MeshStandardMaterial({
    map: slateTex.map,
    roughness: 0.78,
    metalness: 0.06,
  });

  // Geometries
  const hazelnutGeo = buildHazelnutGeometry();
  const almondGeo = buildAlmondGeometry();
  const pistachioGeo = buildPistachioGeometry();
  const cashewGeo = buildCashewGeometry();
  const walnutGeo = buildWalnutHalfGeometry();
  const raspberryGeo = buildRaspberryGeometry();
  const strawberryGeo = buildStrawberryGeometry();
  const cranberryGeo = buildCranberryGeometry();
  const orangeCurlGeo = buildOrangeCurlGeometry();
  const chocCurlGeo = buildChocolateCurlGeometry();
  const dropletGeo = new THREE.SphereGeometry(0.055, 10, 8);
  const crumbGeo = new THREE.DodecahedronGeometry(0.055, 0);

  // Stage Root Group
  const stageGroup = new THREE.Group();
  scene.add(stageGroup);

  const barTiltGroup = new THREE.Group();
  barTiltGroup.rotation.set(0.68, -0.34, -0.32);
  stageGroup.add(barTiltGroup);

  const leftHalf = new THREE.Group();
  const rightHalf = new THREE.Group();
  barTiltGroup.add(leftHalf);
  barTiltGroup.add(rightHalf);

  const shellLeft = buildBarHalfShell(-1, milkChocMat);
  const shellRight = buildBarHalfShell(1, milkChocMat);
  leftHalf.add(shellLeft);
  rightHalf.add(shellRight);

  const lidLeft = buildBarHalfLid(-1, milkChocMat);
  const lidRight = buildBarHalfLid(1, milkChocMat);
  leftHalf.add(lidLeft);
  rightHalf.add(lidRight);

  // Glossy molten chocolate pool inside the shell (rises gently as fruits/nuts & ribbons pour in)
  const fillLeftGeo = new THREE.BoxGeometry(1.62, 0.24, 1.42);
  const fillRightGeo = new THREE.BoxGeometry(1.62, 0.24, 1.42);
  const fillLeft = new THREE.Mesh(fillLeftGeo, moltenChocMat);
  fillLeft.position.set(-0.91, -0.05, 0);
  fillLeft.receiveShadow = true;
  leftHalf.add(fillLeft);

  const fillRight = new THREE.Mesh(fillRightGeo, moltenChocMat);
  fillRight.position.set(0.91, -0.05, 0);
  fillRight.receiveShadow = true;
  rightHalf.add(fillRight);

  // Twin Helical Liquid Chocolate & Honey-Glaze Ribbons pouring from high above!
  const ribbonCurveA = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.35, 8.2, -0.45),
    new THREE.Vector3(0.22, 5.6, -0.15),
    new THREE.Vector3(-0.24, 3.2, 0.12),
    new THREE.Vector3(0.14, 1.3, -0.05),
    new THREE.Vector3(0.0, 0.02, 0.0),
  ]);
  const ribbonMeshA = new THREE.Mesh(
    new THREE.TubeGeometry(ribbonCurveA, 48, 0.088, 12, false),
    moltenChocMat
  );
  barTiltGroup.add(ribbonMeshA);

  const ribbonCurveB = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.45, 8.4, -0.25),
    new THREE.Vector3(-0.18, 5.9, 0.18),
    new THREE.Vector3(0.28, 3.4, -0.14),
    new THREE.Vector3(-0.1, 1.4, 0.08),
    new THREE.Vector3(0.18, 0.02, 0.05),
  ]);
  const ribbonMeshB = new THREE.Mesh(
    new THREE.TubeGeometry(ribbonCurveB, 48, 0.052, 10, false),
    honeyGlazeMat
  );
  barTiltGroup.add(ribbonMeshB);

  // 54 Richly Sculpted Fruits & Roasted Nuts pouring from above!
  const rand = seededRand(808);
  const ingredients: IngredientItem[] = [];

  const kinds = [
    { geo: hazelnutGeo, mat: hazelnutMat, scale: 1.06 },
    { geo: strawberryGeo, mat: strawberryMat, scale: 1.12 },
    { geo: almondGeo, mat: almondMat, scale: 1.08 },
    { geo: pistachioGeo, mat: pistachioMat, scale: 1.06 },
    { geo: raspberryGeo, mat: raspberryMat, scale: 1.12 },
    { geo: cashewGeo, mat: cashewMat, scale: 1.05 },
    { geo: walnutGeo, mat: walnutMat, scale: 1.06 },
    { geo: cranberryGeo, mat: cranberryMat, scale: 1.08 },
    { geo: orangeCurlGeo, mat: orangeZestMat, scale: 1.04 },
  ];

  // 44 packed grid slots + 10 seam-hugging cross-section pieces
  const cols = 11;
  const rows = 4;
  let idx = 0;
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const tx = lerp(-1.5, 1.5, c / (cols - 1)) + (rand() - 0.5) * 0.11;
      const tz = lerp(-0.54, 0.54, r / (rows - 1)) + (rand() - 0.5) * 0.11;
      const ty = -0.04 + rand() * 0.16;
      const side: -1 | 1 = tx < 0 ? -1 : 1;

      const kind = kinds[(idx * 3 + Math.floor(rand() * 3)) % kinds.length];
      const mesh = new THREE.Mesh(kind.geo, kind.mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      const baseScale = kind.scale * (0.85 + rand() * 0.3);
      mesh.scale.setScalar(baseScale);

      // Start high above the top edge (behind the nav bar) with organic cascade spread
      const startPos = new THREE.Vector3(
        tx * 0.72 + (rand() - 0.5) * 1.1,
        5.8 + rand() * 4.2,
        tz * 0.85 + (rand() - 0.5) * 0.8
      );
      const endPos = new THREE.Vector3(tx, ty, tz);
      const startRot = new THREE.Euler(rand() * 8, rand() * 8, rand() * 8);
      const endRot = new THREE.Euler(
        (rand() - 0.5) * 1.3,
        rand() * Math.PI * 2,
        (rand() - 0.5) * 1.3
      );

      if (side === -1) leftHalf.add(mesh);
      else rightHalf.add(mesh);

      // Randomized wave stagger for a hypnotic cascading pour
      const waveOrder = ((idx * 7) % (cols * rows)) / (cols * rows);
      ingredients.push({
        mesh,
        side,
        startDelay: waveOrder * 0.56,
        duration: 0.36 + rand() * 0.12,
        swirlPhase: rand() * Math.PI * 2,
        swirlAmp: 0.14 + rand() * 0.22,
        startPos,
        endPos,
        startRot,
        endRot,
      });
      idx++;
    }
  }

  // Seam-hugging berries & nuts so snapped faces gleam with embedded whole ingredients
  for (let s = 0; s < 10; s++) {
    const side: -1 | 1 = s % 2 === 0 ? -1 : 1;
    const tx = side * (0.04 + rand() * 0.08);
    const tz = lerp(-0.54, 0.54, s / 9);
    const ty = -0.02 + rand() * 0.16;
    const kind = kinds[s % 6];
    const mesh = new THREE.Mesh(kind.geo, kind.mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.scale.setScalar(kind.scale * (0.98 + rand() * 0.22));
    if (side === -1) leftHalf.add(mesh);
    else rightHalf.add(mesh);

    ingredients.push({
      mesh,
      side,
      startDelay: 0.12 + rand() * 0.42,
      duration: 0.38,
      swirlPhase: rand() * Math.PI * 2,
      swirlAmp: 0.18,
      startPos: new THREE.Vector3(tx + (rand() - 0.5) * 0.7, 6.2 + rand() * 3.0, tz),
      endPos: new THREE.Vector3(tx, ty, tz),
      startRot: new THREE.Euler(rand() * 7, rand() * 7, rand() * 7),
      endRot: new THREE.Euler((rand() - 0.5) * 0.8, rand() * Math.PI * 2, (rand() - 0.5) * 0.8),
    });
  }

  // Glistening Chocolate & Caramel Droplets raining alongside the fruit/nut cascade
  for (let d = 0; d < 18; d++) {
    const tx = lerp(-1.4, 1.4, rand());
    const tz = lerp(-0.5, 0.5, rand());
    const side: -1 | 1 = tx < 0 ? -1 : 1;
    const mesh = new THREE.Mesh(dropletGeo, d % 3 === 0 ? honeyGlazeMat : moltenChocMat);
    mesh.scale.set(0.6 + rand() * 0.7, 0.9 + rand() * 0.8, 0.6 + rand() * 0.7);
    if (side === -1) leftHalf.add(mesh);
    else rightHalf.add(mesh);

    ingredients.push({
      mesh,
      side,
      startDelay: rand() * 0.55,
      duration: 0.34,
      swirlPhase: rand() * Math.PI * 2,
      swirlAmp: 0.24,
      startPos: new THREE.Vector3(tx * 0.6, 6.8 + rand() * 3.5, tz),
      endPos: new THREE.Vector3(tx, -0.04, tz),
      startRot: new THREE.Euler(0, 0, 0),
      endRot: new THREE.Euler(0, 0, 0),
    });
  }

  // Dark Chocolate Curls & Shavings raining on top (Section 3: 4.4 -> 5.9s)
  const curls: CurlItem[] = [];
  for (let i = 0; i < 28; i++) {
    const tx = lerp(-1.48, 1.48, rand());
    const tz = lerp(-0.56, 0.56, rand());
    const side: -1 | 1 = tx < 0 ? -1 : 1;
    const mesh = new THREE.Mesh(chocCurlGeo, i % 4 === 0 ? milkChocMat : darkChocMat);
    mesh.castShadow = true;
    mesh.scale.setScalar(0.82 + rand() * 0.58);
    if (side === -1) leftHalf.add(mesh);
    else rightHalf.add(mesh);

    curls.push({
      mesh,
      side,
      delay: (i / 28) * 0.45,
      startPos: new THREE.Vector3(tx + (rand() - 0.5) * 0.8, 5.4 + rand() * 3.2, tz),
      endPos: new THREE.Vector3(tx, 0.1 + rand() * 0.11, tz),
      startRot: new THREE.Euler(rand() * 7, rand() * 7, rand() * 7),
      endRot: new THREE.Euler((rand() - 0.5) * 0.6, rand() * Math.PI * 2, (rand() - 0.5) * 0.6),
    });
  }

  // Dark Slate Stone Plate & Crumbs
  const plateMesh = buildSlatePlate(slateMat);
  barTiltGroup.add(plateMesh);

  const crumbs: CrumbItem[] = [];
  for (let i = 0; i < 18; i++) {
    const mat = i % 3 === 0 ? hazelnutMat : i % 3 === 1 ? almondMat : milkChocMat;
    const mesh = new THREE.Mesh(crumbGeo, mat);
    mesh.scale.set(0.5 + rand() * 0.7, 0.4 + rand() * 0.5, 0.5 + rand() * 0.7);
    mesh.castShadow = true;
    barTiltGroup.add(mesh);
    const angle = rand() * Math.PI * 2;
    const dist = 0.25 + rand() * 1.5;
    crumbs.push({
      mesh,
      startPos: new THREE.Vector3((rand() - 0.5) * 0.2, -0.05, (rand() - 0.5) * 0.6),
      endPos: new THREE.Vector3(Math.cos(angle) * dist * 0.55, -0.22, Math.sin(angle) * dist * 0.9),
      rot: new THREE.Euler(rand() * 6, rand() * 6, rand() * 6),
    });
  }

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  const _pos = new THREE.Vector3();

  const renderFrame: ChocolateSceneController['renderFrame'] = ({
    W,
    H,
    isMobile,
    ct,
    P4,
    c,
  }) => {
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();

    const barCx = isMobile ? 0.5 * W : 0.4 * W;
    const barCy = isMobile ? 0.47 * H : 0.53 * H;
    const barTw = isMobile ? Math.min(0.78 * W, 0.34 * H) : Math.min(0.39 * W, 0.65 * H);

    const plateCx = isMobile ? 0.5 * W : 0.37 * W;
    const plateCy = isMobile ? 0.55 * H : 0.585 * H;
    const plateTw = isMobile ? Math.min(0.96 * W, 0.5 * H) : Math.min(0.6 * W, 0.99 * H);

    const m = eio(seg(P4, 0.2, 0.58));
    const cx = lerp(barCx, plateCx, m);
    const cy = lerp(barCy, plateCy, m);
    const targetSpanPx = lerp(barTw, plateTw * 0.82, m);

    const visH = 2 * camera.position.z * Math.tan((camera.fov * Math.PI) / 360);
    const visW = visH * (W / H);
    const pxPerUnit = H / visH;

    stageGroup.position.set(((cx / W) - 0.5) * visW, (0.5 - cy / H) * visH, 0);
    const worldScale = targetSpanPx / pxPerUnit / 3.7;
    stageGroup.scale.setScalar(worldScale);

    const dim = lerp(1.0, 0.88, c);
    keyLight.intensity = 2.35 * dim;
    hemiLight.intensity = 0.92 * dim;
    if (softboxLight) softboxLight.intensity = 3.6 * dim;

    // 1. Intro (0 -> 2.04s) & Lid Seal (5.9 -> 7.6s)
    let lidOffsetY = 0;
    let lidRotZ = 0;
    let lidVisible = true;
    let lidScale = 1;

    if (ct < 2.04) {
      const openT = eio(seg(ct, 0.08, 1.75));
      lidOffsetY = openT * 5.2;
      lidRotZ = openT * 0.35;
      lidScale = 1 - openT * 0.35;
      lidVisible = openT < 0.98;
    } else if (ct < 5.9) {
      lidVisible = false;
    } else {
      const sealT = eio(seg(ct, 5.9, 7.55));
      lidOffsetY = (1 - sealT) * 5.4;
      lidRotZ = (1 - sealT) * -0.18;
      lidScale = 1;
      lidVisible = sealT > 0.01;
    }

    lidLeft.visible = lidVisible;
    lidRight.visible = lidVisible;
    lidLeft.position.set(0, lidOffsetY, 0);
    lidRight.position.set(0, lidOffsetY, 0);
    lidLeft.rotation.set(0, 0, lidRotZ);
    lidRight.rotation.set(0, 0, -lidRotZ);
    lidLeft.scale.setScalar(lidScale);
    lidRight.scale.setScalar(lidScale);

    // 2. Mesmerizing Cascade of Natural Fruits, Roasted Nuts & Chocolate Ribbons (2.04 -> 4.4s)
    const pourP = seg(ct, 2.04, 4.4);
    for (let i = 0; i < ingredients.length; i++) {
      const item = ingredients[i];
      const t = clamp((pourP - item.startDelay) / item.duration, 0, 1);
      if (t <= 0) {
        item.mesh.visible = false;
      } else {
        item.mesh.visible = true;
        // Gravity-like acceleration into a soft cushioned settle
        const drop = t < 0.78 ? eio(t / 0.78) : 1;
        const swirl = Math.sin(t * Math.PI * 2 + item.swirlPhase) * item.swirlAmp * (1 - drop);
        const bounce = t > 0.78 ? Math.sin(((t - 0.78) / 0.22) * Math.PI) * 0.075 : 0;

        _pos.lerpVectors(item.startPos, item.endPos, drop);
        _pos.x += swirl;
        _pos.z += Math.cos(t * Math.PI * 2 + item.swirlPhase) * item.swirlAmp * 0.5 * (1 - drop);
        _pos.y += bounce;
        item.mesh.position.copy(_pos);

        item.mesh.rotation.set(
          lerp(item.startRot.x, item.endRot.x, drop),
          lerp(item.startRot.y, item.endRot.y, drop),
          lerp(item.startRot.z, item.endRot.z, drop)
        );
      }
    }

    // Molten chocolate pool rises smoothly during 2.6 -> 5.5s to cradle the nuts and berries
    const poolP = eo3(seg(ct, 2.6, 5.4));
    fillLeft.visible = poolP > 0.01;
    fillRight.visible = poolP > 0.01;
    fillLeft.scale.set(1, Math.max(0.01, poolP), 1);
    fillRight.scale.set(1, Math.max(0.01, poolP), 1);
    fillLeft.position.y = lerp(-0.18, -0.02, poolP);
    fillRight.position.y = lerp(-0.18, -0.02, poolP);

    // Twin swirling ribbons pour during 2.1 -> 5.65s
    const streamP = seg(ct, 2.08, 5.65);
    const streamIn = seg(streamP, 0.0, 0.14);
    const streamOut = seg(streamP, 0.82, 1.0);
    const streamActive = streamIn > 0 && streamOut < 1;
    ribbonMeshA.visible = streamActive;
    ribbonMeshB.visible = streamActive;
    if (streamActive) {
      const yShift = lerp(5.8, 0, streamIn) + streamOut * 5.6;
      const pinch = Math.max(0.05, 1 - streamOut * 0.88);
      ribbonMeshA.position.y = yShift;
      ribbonMeshA.scale.set(pinch, 1, pinch);
      ribbonMeshA.rotation.y = streamP * 9.0;

      ribbonMeshB.position.y = yShift + 0.35;
      ribbonMeshB.scale.set(pinch, 1, pinch);
      ribbonMeshB.rotation.y = -streamP * 7.5;
    }

    // 3. Dark Chocolate Curls raining on top (4.4 -> 5.9s)
    const curlsP = seg(ct, 4.4, 5.9);
    for (let i = 0; i < curls.length; i++) {
      const curl = curls[i];
      const t = clamp((curlsP - curl.delay) / 0.52, 0, 1);
      if (t <= 0) {
        curl.mesh.visible = false;
      } else {
        curl.mesh.visible = true;
        const drop = eo3(t);
        _pos.lerpVectors(curl.startPos, curl.endPos, drop);
        curl.mesh.position.copy(_pos);
        curl.mesh.rotation.set(
          lerp(curl.startRot.x, curl.endRot.x, drop),
          lerp(curl.startRot.y, curl.endRot.y, drop),
          lerp(curl.startRot.z, curl.endRot.z, drop)
        );
      }
    }

    // 4. Slate plate rise (7.6 -> 9.85s) & Snap open (9.85 -> 11.8s)
    const plateP = eio(seg(ct, 7.6, 9.85));
    plateMesh.visible = plateP > 0.01;
    plateMesh.position.set(0, lerp(-5.5, -0.32, plateP), 0);

    const snapP = eo3(seg(ct, 9.85, 11.65));
    const popArc = Math.sin(clamp(snapP * 1.4, 0, 1) * Math.PI) * 0.24;
    leftHalf.position.set(-snapP * 0.42, popArc, snapP * 0.08);
    leftHalf.rotation.set(0, snapP * 0.28, snapP * 0.24);

    rightHalf.position.set(snapP * 0.42, popArc, -snapP * 0.08);
    rightHalf.rotation.set(0, -snapP * 0.28, -snapP * 0.24);

    for (let i = 0; i < crumbs.length; i++) {
      const cr = crumbs[i];
      if (snapP <= 0.05) {
        cr.mesh.visible = false;
      } else {
        cr.mesh.visible = true;
        const ctP = clamp((snapP - 0.05) / 0.75, 0, 1);
        _pos.lerpVectors(cr.startPos, cr.endPos, eo3(ctP));
        _pos.y += Math.sin(ctP * Math.PI) * 0.35;
        cr.mesh.position.copy(_pos);
        cr.mesh.rotation.set(cr.rot.x + ctP * 3, cr.rot.y + ctP * 2, cr.rot.z + ctP * 4);
      }
    }

    const floatAmp = 1 - plateP;
    barTiltGroup.position.y = Math.sin(performance.now() * 0.0014) * 0.035 * floatAmp;

    renderer.render(scene, camera);
  };

  const dispose = () => {
    chocTex.map.dispose();
    chocTex.bumpMap.dispose();
    hazelnutTex.dispose();
    almondTex.dispose();
    pistachioTex.dispose();
    strawberryTex.dispose();
    walnutTex.dispose();
    slateTex.map.dispose();

    scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.geometry.dispose();
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((m) => m.dispose());
        } else {
          mesh.material.dispose();
        }
      }
    });

    if (scene.environment) scene.environment.dispose();
    renderer.dispose();
  };

  return {
    renderFrame,
    dispose,
  };
}
