import * as THREE from 'three';
import type { LevelBlueprint } from '../core/levels';
import type { ArchProp, InteractNode, RequestBoxEntity } from '../core/types';
import { applyRimLighting, createEmberHaloMaterial, createSunbeamMaterial } from './Shaders';

export interface SceneTexturePack {
  mistVista: THREE.CanvasTexture;
  terrazzoFloor: THREE.CanvasTexture;
  terrazzoRoughness: THREE.CanvasTexture;
  woodPlanks: THREE.CanvasTexture;
  woodRoughness: THREE.CanvasTexture;
  monolithSlate: THREE.CanvasTexture;
  coldTileFloor: THREE.CanvasTexture;
  coldRoughness: THREE.CanvasTexture;
  chalkboard: THREE.CanvasTexture;
  plasterWall: THREE.CanvasTexture;
  softAO: THREE.CanvasTexture;
  bokehDust: THREE.CanvasTexture;
}

/**
 * Generates high-craft procedural monochrome PBR texture maps (albedo + roughness + contact AO)
 * tailored for INSIDE / Kentucky Route Zero atmospheric chiaroscuro:
 * - Slightly damp / satin polished terrazzo & aged dark wood floors that softly reflect window light
 * - Subtle architectural plaster walls with bottom-to-top patina gradient
 * - Misty overcast campus dusk/dawn exterior horizon with distant rooflines & bare tree silhouettes
 * - Soft feathered contact AO decals that ground every desk, pillar, locker, and wall onto the floor
 */
export function loadSceneTexturePack(): SceneTexturePack {
  // 1. Satin-Polished Mineral Terrazzo Floor + Roughness Map
  const floorCanvas = document.createElement('canvas');
  floorCanvas.width = 512;
  floorCanvas.height = 512;
  const fCtx = floorCanvas.getContext('2d');

  const floorRoughCanvas = document.createElement('canvas');
  floorRoughCanvas.width = 512;
  floorRoughCanvas.height = 512;
  const frCtx = floorRoughCanvas.getContext('2d');

  if (fCtx && frCtx) {
    fCtx.fillStyle = '#566172';
    fCtx.fillRect(0, 0, 512, 512);
    frCtx.fillStyle = '#6c6c6c'; // ~0.42 satin polished terrazzo sheen
    frCtx.fillRect(0, 0, 512, 512);

    // Soft cloudy floor wear & damp-sheen variation patches
    for (let i = 0; i < 42; i++) {
      const rx = Math.random() * 512;
      const ry = Math.random() * 512;
      const rad = 45 + Math.random() * 110;
      const shade = Math.random() > 0.5 ? 'rgba(116, 128, 146, 0.16)' : 'rgba(42, 48, 60, 0.18)';
      const g = fCtx.createRadialGradient(rx, ry, 4, rx, ry, rad);
      g.addColorStop(0, shade);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      fCtx.fillStyle = g;
      fCtx.fillRect(rx - rad, ry - rad, rad * 2, rad * 2);

      // Corresponding glossy vs scuffed roughness patch
      const rg = frCtx.createRadialGradient(rx, ry, 4, rx, ry, rad);
      const rTone = Math.random() > 0.45 ? 'rgba(54, 54, 54, 0.45)' : 'rgba(166, 166, 166, 0.36)';
      rg.addColorStop(0, rTone);
      rg.addColorStop(1, 'rgba(110,110,110,0)');
      frCtx.fillStyle = rg;
      frCtx.fillRect(rx - rad, ry - rad, rad * 2, rad * 2);
    }

    // Fine mineral terrazzo aggregate chips
    for (let i = 0; i < 12000; i++) {
      const v = 64 + Math.floor(Math.random() * 68);
      fCtx.fillStyle = `rgba(${v}, ${v + 4}, ${v + 10}, 0.24)`;
      const s = Math.random() > 0.85 ? 3 : 1.5;
      fCtx.fillRect(Math.random() * 512, Math.random() * 512, s, s);
    }

    // Refined thin terrazzo dark expansion seams
    fCtx.strokeStyle = 'rgba(28, 34, 44, 0.48)';
    fCtx.lineWidth = 1.25;
    frCtx.strokeStyle = 'rgba(210, 210, 210, 0.85)';
    frCtx.lineWidth = 2.0;
    for (let p = 0; p <= 512; p += 128) {
      fCtx.beginPath();
      fCtx.moveTo(p, 0);
      fCtx.lineTo(p, 512);
      fCtx.stroke();
      fCtx.beginPath();
      fCtx.moveTo(0, p);
      fCtx.lineTo(512, p);
      fCtx.stroke();

      frCtx.beginPath();
      frCtx.moveTo(p, 0);
      frCtx.lineTo(p, 512);
      frCtx.stroke();
      frCtx.beginPath();
      frCtx.moveTo(0, p);
      frCtx.lineTo(512, p);
      frCtx.stroke();
    }
  }
  const terrazzoFloor = new THREE.CanvasTexture(floorCanvas);
  terrazzoFloor.wrapS = THREE.RepeatWrapping;
  terrazzoFloor.wrapT = THREE.RepeatWrapping;
  terrazzoFloor.colorSpace = THREE.SRGBColorSpace;

  const terrazzoRoughness = new THREE.CanvasTexture(floorRoughCanvas);
  terrazzoRoughness.wrapS = THREE.RepeatWrapping;
  terrazzoRoughness.wrapT = THREE.RepeatWrapping;

  // 2. Aged Monochrome Campus Wood Planks + Satin Roughness Map
  const woodCanvas = document.createElement('canvas');
  woodCanvas.width = 512;
  woodCanvas.height = 512;
  const wdCtx = woodCanvas.getContext('2d');

  const woodRoughCanvas = document.createElement('canvas');
  woodRoughCanvas.width = 512;
  woodRoughCanvas.height = 512;
  const wrCtx = woodRoughCanvas.getContext('2d');

  if (wdCtx && wrCtx) {
    wdCtx.fillStyle = '#5c6576';
    wdCtx.fillRect(0, 0, 512, 512);
    wrCtx.fillStyle = '#848484';
    wrCtx.fillRect(0, 0, 512, 512);

    const plankH = 64;
    for (let row = 0; row < 8; row++) {
      const y0 = row * plankH;
      const baseLum = 82 + ((row * 17) % 22);
      wdCtx.fillStyle = `rgb(${baseLum}, ${baseLum + 6}, ${baseLum + 14})`;
      wdCtx.fillRect(0, y0, 512, plankH);

      const roughLum = 96 + ((row * 29) % 48);
      wrCtx.fillStyle = `rgb(${roughLum}, ${roughLum}, ${roughLum})`;
      wrCtx.fillRect(0, y0, 512, plankH);

      // Staggered vertical plank end joint
      const jointX = ((row * 173 + 90) % 460) + 24;
      wdCtx.fillStyle = 'rgba(26, 31, 40, 0.56)';
      wdCtx.fillRect(jointX, y0, 1.5, plankH);
      wdCtx.fillStyle = `rgba(${baseLum + 12}, ${baseLum + 15}, ${baseLum + 20}, 0.24)`;
      wdCtx.fillRect(jointX + 2, y0, 512 - jointX, plankH);
    }

    // Subtle organic wood grain fibers
    for (let i = 0; i < 650; i++) {
      const y = Math.random() * 512;
      const v = 64 + Math.floor(Math.random() * 52);
      wdCtx.fillStyle = `rgba(${v}, ${v + 4}, ${v + 10}, 0.22)`;
      wdCtx.fillRect(0, y, 512, 1 + Math.random() * 1.8);
    }

    // Horizontal plank shadow grooves
    wdCtx.strokeStyle = 'rgba(24, 29, 38, 0.56)';
    wdCtx.lineWidth = 1.4;
    wrCtx.strokeStyle = 'rgba(212, 212, 212, 0.9)';
    wrCtx.lineWidth = 2.0;
    for (let y = 0; y <= 512; y += plankH) {
      wdCtx.beginPath();
      wdCtx.moveTo(0, y);
      wdCtx.lineTo(512, y);
      wdCtx.stroke();
      wrCtx.beginPath();
      wrCtx.moveTo(0, y);
      wrCtx.lineTo(512, y);
      wrCtx.stroke();
    }
  }
  const woodPlanks = new THREE.CanvasTexture(woodCanvas);
  woodPlanks.wrapS = THREE.RepeatWrapping;
  woodPlanks.wrapT = THREE.RepeatWrapping;
  woodPlanks.colorSpace = THREE.SRGBColorSpace;

  const woodRoughness = new THREE.CanvasTexture(woodRoughCanvas);
  woodRoughness.wrapS = THREE.RepeatWrapping;
  woodRoughness.wrapT = THREE.RepeatWrapping;

  // 3. Weathered Dark Basalt / Bronze-Slate Monolith Texture (Monumental Doors)
  const slateCanvas = document.createElement('canvas');
  slateCanvas.width = 512;
  slateCanvas.height = 512;
  const sCtx = slateCanvas.getContext('2d');
  if (sCtx) {
    const g = sCtx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0.0, '#4f5869');
    g.addColorStop(0.55, '#3b4352');
    g.addColorStop(1.0, '#2a303c');
    sCtx.fillStyle = g;
    sCtx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1200; i++) {
      const x = Math.random() * 512;
      const v = 50 + Math.floor(Math.random() * 44);
      sCtx.fillStyle = `rgba(${v}, ${v + 4}, ${v + 10}, 0.24)`;
      sCtx.fillRect(x, Math.random() * 512, 1.4, 20 + Math.random() * 56);
    }
  }
  const monolithSlate = new THREE.CanvasTexture(slateCanvas);
  monolithSlate.wrapS = THREE.RepeatWrapping;
  monolithSlate.wrapT = THREE.RepeatWrapping;
  monolithSlate.colorSpace = THREE.SRGBColorSpace;

  // 4. Pure Atmospheric Overcast Dusk / Dawn Exterior Horizon Mist (NO cartoon circles!)
  const mistCanvas = document.createElement('canvas');
  mistCanvas.width = 512;
  mistCanvas.height = 256;
  const mCtx = mistCanvas.getContext('2d');
  if (mCtx) {
    const grad = mCtx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0.0, '#5a6b82');
    grad.addColorStop(0.32, '#96a9c0');
    grad.addColorStop(0.64, '#cfdbe9');
    grad.addColorStop(0.84, '#e3ebf5');
    grad.addColorStop(1.0, '#9eb0c4');
    mCtx.fillStyle = grad;
    mCtx.fillRect(0, 0, 512, 256);

    // Subtle horizontal overcast cloud strata
    for (let c = 0; c < 14; c++) {
      const cy = 20 + c * 11;
      const cg = mCtx.createLinearGradient(0, cy - 8, 0, cy + 12);
      cg.addColorStop(0, 'rgba(225, 235, 248, 0.0)');
      cg.addColorStop(0.5, c % 2 === 0 ? 'rgba(235, 242, 252, 0.14)' : 'rgba(92, 108, 130, 0.10)');
      cg.addColorStop(1, 'rgba(225, 235, 248, 0.0)');
      mCtx.fillStyle = cg;
      mCtx.fillRect(0, cy - 8, 512, 20);
    }

    // Ultra-soft fog-veiled distant architectural horizon ridge (dissolves gently into mist)
    const ridgeGrad = mCtx.createLinearGradient(0, 178, 0, 256);
    ridgeGrad.addColorStop(0.0, 'rgba(82, 95, 114, 0.24)');
    ridgeGrad.addColorStop(0.55, 'rgba(66, 78, 96, 0.34)');
    ridgeGrad.addColorStop(1.0, 'rgba(54, 65, 82, 0.48)');
    mCtx.fillStyle = ridgeGrad;
    mCtx.beginPath();
    mCtx.moveTo(0, 256);
    mCtx.lineTo(0, 198);
    mCtx.lineTo(68, 198);
    mCtx.lineTo(68, 182);
    mCtx.lineTo(154, 182);
    mCtx.lineTo(154, 204);
    mCtx.lineTo(242, 204);
    mCtx.lineTo(242, 176);
    mCtx.lineTo(348, 176);
    mCtx.lineTo(348, 196);
    mCtx.lineTo(445, 196);
    mCtx.lineTo(445, 186);
    mCtx.lineTo(512, 186);
    mCtx.lineTo(512, 256);
    mCtx.closePath();
    mCtx.fill();

    // Soft silver low-lying mist veil dissolving the lower horizon
    const lowMist = mCtx.createLinearGradient(0, 165, 0, 256);
    lowMist.addColorStop(0.0, 'rgba(218, 228, 240, 0.0)');
    lowMist.addColorStop(0.52, 'rgba(218, 228, 240, 0.36)');
    lowMist.addColorStop(1.0, 'rgba(182, 196, 214, 0.42)');
    mCtx.fillStyle = lowMist;
    mCtx.fillRect(0, 165, 512, 91);
  }
  const mistVista = new THREE.CanvasTexture(mistCanvas);
  mistVista.colorSpace = THREE.SRGBColorSpace;

  // 5. Clinical Cold Pale-Slate Polished Stone Tile + Roughness (Act 3 Cold Room D-017, NO white blowout!)
  const coldCanvas = document.createElement('canvas');
  coldCanvas.width = 512;
  coldCanvas.height = 512;
  const cCtx = coldCanvas.getContext('2d');
  const coldRoughCanvas = document.createElement('canvas');
  coldRoughCanvas.width = 512;
  coldRoughCanvas.height = 512;
  const crCtx = coldRoughCanvas.getContext('2d');

  if (cCtx && crCtx) {
    cCtx.fillStyle = '#a4b5c8';
    cCtx.fillRect(0, 0, 512, 512);
    crCtx.fillStyle = '#686868'; // clinical glossy stone (~0.40)
    crCtx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 6000; i++) {
      const v = 152 + Math.floor(Math.random() * 28);
      cCtx.fillStyle = `rgba(${v}, ${v + 8}, ${v + 18}, 0.24)`;
      cCtx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
    }
    cCtx.strokeStyle = 'rgba(84, 102, 122, 0.42)';
    cCtx.lineWidth = 1.6;
    crCtx.strokeStyle = 'rgba(195, 195, 195, 0.85)';
    crCtx.lineWidth = 2.0;
    for (let p = 0; p <= 512; p += 128) {
      cCtx.beginPath();
      cCtx.moveTo(p, 0);
      cCtx.lineTo(p, 512);
      cCtx.stroke();
      cCtx.beginPath();
      cCtx.moveTo(0, p);
      cCtx.lineTo(512, p);
      cCtx.stroke();
      crCtx.beginPath();
      crCtx.moveTo(p, 0);
      crCtx.lineTo(p, 512);
      crCtx.stroke();
      crCtx.beginPath();
      crCtx.moveTo(0, p);
      crCtx.lineTo(512, p);
      crCtx.stroke();
    }
  }
  const coldTileFloor = new THREE.CanvasTexture(coldCanvas);
  coldTileFloor.wrapS = THREE.RepeatWrapping;
  coldTileFloor.wrapT = THREE.RepeatWrapping;
  coldTileFloor.colorSpace = THREE.SRGBColorSpace;

  const coldRoughness = new THREE.CanvasTexture(coldRoughCanvas);
  coldRoughness.wrapS = THREE.RepeatWrapping;
  coldRoughness.wrapT = THREE.RepeatWrapping;

  // 6. Matte Charcoal Classroom Chalkboard with dusty erasure marks & faint notes
  const boardCanvas = document.createElement('canvas');
  boardCanvas.width = 512;
  boardCanvas.height = 256;
  const bCtx = boardCanvas.getContext('2d');
  if (bCtx) {
    bCtx.fillStyle = '#242b35';
    bCtx.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 48; i++) {
      const rx = 36 + Math.random() * 440;
      const ry = 30 + Math.random() * 195;
      const grad = bCtx.createRadialGradient(rx, ry, 4, rx, ry, 42 + Math.random() * 52);
      grad.addColorStop(0, 'rgba(222, 232, 244, 0.085)');
      grad.addColorStop(1, 'rgba(222, 232, 244, 0)');
      bCtx.fillStyle = grad;
      bCtx.fillRect(rx - 96, ry - 96, 192, 192);
    }
    bCtx.strokeStyle = 'rgba(232, 238, 248, 0.44)';
    bCtx.lineWidth = 1.6;
    for (let row = 0; row < 4; row++) {
      let x = 48;
      const y = 56 + row * 40;
      bCtx.beginPath();
      bCtx.moveTo(x, y);
      while (x < 310 + (row % 2) * 110) {
        x += 10 + Math.random() * 18;
        bCtx.lineTo(x, y + (Math.random() - 0.5) * 6);
      }
      bCtx.stroke();
    }
    bCtx.strokeStyle = 'rgba(222, 230, 242, 0.34)';
    bCtx.strokeRect(365, 58, 92, 66);
    bCtx.beginPath();
    bCtx.moveTo(365, 124);
    bCtx.lineTo(457, 58);
    bCtx.stroke();
  }
  const chalkboard = new THREE.CanvasTexture(boardCanvas);
  chalkboard.colorSpace = THREE.SRGBColorSpace;

  // 7. Architectural Plaster Wall with Airy Slate-Silver Vertical Patina
  const wallCanvas = document.createElement('canvas');
  wallCanvas.width = 256;
  wallCanvas.height = 256;
  const wCtx = wallCanvas.getContext('2d');
  if (wCtx) {
    const wg = wCtx.createLinearGradient(0, 0, 0, 256);
    wg.addColorStop(0.0, '#96a1b2');
    wg.addColorStop(0.55, '#808b9d');
    wg.addColorStop(1.0, '#626d7f');
    wCtx.fillStyle = wg;
    wCtx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 6500; i++) {
      const v = 98 + Math.floor(Math.random() * 44);
      wCtx.fillStyle = `rgba(${v}, ${v + 4}, ${v + 10}, 0.18)`;
      wCtx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
    }
  }
  const plasterWall = new THREE.CanvasTexture(wallCanvas);
  plasterWall.wrapS = THREE.RepeatWrapping;
  plasterWall.wrapT = THREE.ClampToEdgeWrapping;
  plasterWall.colorSpace = THREE.SRGBColorSpace;

  // 8. Soft Feathered Contact Ambient Occlusion Texture (grounds furniture & walls onto floors!)
  const aoCanvas = document.createElement('canvas');
  aoCanvas.width = 128;
  aoCanvas.height = 128;
  const aoCtx = aoCanvas.getContext('2d');
  if (aoCtx) {
    const grad = aoCtx.createRadialGradient(64, 64, 14, 64, 64, 62);
    grad.addColorStop(0.0, 'rgba(6, 8, 12, 0.72)');
    grad.addColorStop(0.55, 'rgba(6, 8, 12, 0.34)');
    grad.addColorStop(0.84, 'rgba(6, 8, 12, 0.08)');
    grad.addColorStop(1.0, 'rgba(6, 8, 12, 0.0)');
    aoCtx.fillStyle = grad;
    aoCtx.fillRect(0, 0, 128, 128);
  }
  const softAO = new THREE.CanvasTexture(aoCanvas);
  softAO.colorSpace = THREE.SRGBColorSpace;

  // 9. Bokeh Floating Dust Mote Texture
  const dustCanvas = document.createElement('canvas');
  dustCanvas.width = 64;
  dustCanvas.height = 64;
  const dCtx = dustCanvas.getContext('2d');
  if (dCtx) {
    const grad = dCtx.createRadialGradient(32, 32, 1, 32, 32, 30);
    grad.addColorStop(0.0, 'rgba(244, 248, 255, 0.92)');
    grad.addColorStop(0.35, 'rgba(216, 226, 240, 0.42)');
    grad.addColorStop(0.75, 'rgba(196, 208, 224, 0.10)');
    grad.addColorStop(1.0, 'rgba(196, 208, 224, 0.0)');
    dCtx.fillStyle = grad;
    dCtx.fillRect(0, 0, 64, 64);
  }
  const bokehDust = new THREE.CanvasTexture(dustCanvas);
  bokehDust.colorSpace = THREE.SRGBColorSpace;

  return {
    mistVista,
    terrazzoFloor,
    terrazzoRoughness,
    woodPlanks,
    woodRoughness,
    monolithSlate,
    coldTileFloor,
    coldRoughness,
    chalkboard,
    plasterWall,
    softAO,
    bokehDust,
  };
}

function createFeatheredBottomGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const gradY = ctx.createLinearGradient(0, 0, 0, 128);
    gradY.addColorStop(0.0, 'rgba(255, 226, 156, 0.94)');
    gradY.addColorStop(0.28, 'rgba(255, 204, 118, 0.44)');
    gradY.addColorStop(0.70, 'rgba(255, 184, 92, 0.10)');
    gradY.addColorStop(1.0, 'rgba(255, 184, 92, 0.0)');
    ctx.fillStyle = gradY;
    ctx.fillRect(0, 0, 256, 128);

    ctx.globalCompositeOperation = 'destination-in';
    const gradX = ctx.createLinearGradient(0, 0, 256, 0);
    gradX.addColorStop(0.0, 'rgba(0,0,0,0)');
    gradX.addColorStop(0.18, 'rgba(0,0,0,1)');
    gradX.addColorStop(0.82, 'rgba(0,0,0,1)');
    gradX.addColorStop(1.0, 'rgba(0,0,0,0)');
    ctx.fillStyle = gradX;
    ctx.fillRect(0, 0, 256, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFloorWindowLightTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const gradX = ctx.createLinearGradient(0, 0, 256, 0);
    gradX.addColorStop(0.0, 'rgba(218, 230, 246, 0.42)');
    gradX.addColorStop(0.45, 'rgba(196, 210, 230, 0.20)');
    gradX.addColorStop(0.85, 'rgba(176, 192, 214, 0.04)');
    gradX.addColorStop(1.0, 'rgba(176, 192, 214, 0.0)');
    ctx.fillStyle = gradX;
    ctx.fillRect(0, 0, 256, 256);

    // Architectural window mullion shadow crossbars projected softly onto floorboards
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgba(0, 0, 0, 0.64)';
    ctx.fillRect(0, 120, 256, 12);
    ctx.fillRect(102, 0, 11, 256);

    ctx.globalCompositeOperation = 'destination-in';
    const gradY = ctx.createLinearGradient(0, 0, 0, 256);
    gradY.addColorStop(0.0, 'rgba(0,0,0,0)');
    gradY.addColorStop(0.14, 'rgba(0,0,0,1)');
    gradY.addColorStop(0.86, 'rgba(0,0,0,1)');
    gradY.addColorStop(1.0, 'rgba(0,0,0,0)');
    ctx.fillStyle = gradY;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFeatheredSpillTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const gradX = ctx.createLinearGradient(256, 0, 0, 0);
    gradX.addColorStop(0.0, 'rgba(255, 224, 148, 0.96)');
    gradX.addColorStop(0.32, 'rgba(255, 206, 118, 0.50)');
    gradX.addColorStop(0.72, 'rgba(255, 188, 96, 0.15)');
    gradX.addColorStop(1.0, 'rgba(255, 188, 96, 0.0)');
    ctx.fillStyle = gradX;
    ctx.fillRect(0, 0, 256, 128);

    ctx.globalCompositeOperation = 'destination-in';
    const gradY = ctx.createLinearGradient(0, 0, 0, 128);
    gradY.addColorStop(0.0, 'rgba(0,0,0,0)');
    gradY.addColorStop(0.20, 'rgba(0,0,0,1)');
    gradY.addColorStop(0.80, 'rgba(0,0,0,1)');
    gradY.addColorStop(1.0, 'rgba(0,0,0,0)');
    ctx.fillStyle = gradY;
    ctx.fillRect(0, 0, 256, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function addContactAO(
  parent: THREE.Object3D,
  aoTex: THREE.Texture,
  cx: number,
  cz: number,
  w: number,
  d: number,
  opacity = 0.65
): void {
  const decal = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    new THREE.MeshBasicMaterial({
      map: aoTex,
      transparent: true,
      opacity,
      depthWrite: false,
    })
  );
  decal.rotation.x = -Math.PI / 2;
  decal.position.set(cx, 0.008, cz);
  parent.add(decal);
}

/**
 * Builds a gracefully pleated translucent sheer curtain plane displaced with sinusoidal folds.
 */
function createPleatedCurtainGeometry(width: number, height: number): THREE.PlaneGeometry {
  const geo = new THREE.PlaneGeometry(width, height, 10, 6);
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const normY = (height * 0.5 - y) / height; // 0 at top rod, 1 at flowing bottom hem
    const pleatZ = Math.sin(x * 16.0) * (0.025 + normY * 0.045);
    const billow = Math.sin(normY * Math.PI) * 0.08;
    pos.setZ(i, pleatZ + billow);
  }
  geo.computeVertexNormals();
  return geo;
}

export interface DynamicDoorHandles {
  kind: 'narrowing_opportunity' | 'cold_closing' | 'finale_monument';
  group: THREE.Group;
  leafA: THREE.Object3D;
  leafB?: THREE.Object3D;
  slitGlow?: THREE.Mesh;
  slitBeam?: THREE.Mesh;
  slitLight?: THREE.PointLight;
  doorFrontLight?: THREE.PointLight;
  bottomCrackGlow?: THREE.MeshBasicMaterial;
  crackGroups?: Array<{
    group: THREE.Group;
    materials: THREE.MeshStandardMaterial[];
    isCrookedSlot: boolean;
  }>;
  baseWidthM: number;
}

export interface RequestBoxVisual {
  id: string;
  group: THREE.Group;
  dashedRing: THREE.LineLoop;
  wireMat: THREE.LineDashedMaterial;
  trailLine: THREE.Line;
  dropMarker: THREE.Group;
  dropBeaconMat: THREE.MeshBasicMaterial;
}

export interface NodeVisual {
  id: string;
  group: THREE.Group;
  ringMesh: THREE.Mesh;
  ringMat: THREE.MeshBasicMaterial;
  coreMat: THREE.MeshStandardMaterial;
  pointLight?: THREE.PointLight;
  doorPivot?: THREE.Group;
  doorSpillMat?: THREE.MeshBasicMaterial;
}

export interface BuiltArchitecture {
  root: THREE.Group;
  dustPoints: THREE.Points;
  curtains: THREE.Mesh[];
  sunbeamMats: THREE.ShaderMaterial[];
  animatedEmbers: THREE.ShaderMaterial[];
  guideMeshes: THREE.Object3D[];
  dynamicDoor: DynamicDoorHandles | null;
  boxVisuals: Map<string, RequestBoxVisual>;
  nodeVisuals: Map<string, NodeVisual>;
}

/**
 * Builds sculpted, atmospheric monochrome architectural spaces (INSIDE × Kentucky Route Zero):
 * - Grounded satin terrazzo & dark wood floors with contact AO decals under every wall, desk & pillar
 * - Recessed tall mullioned windows, pleated drifting sheer curtains & volumetric Tyndall dust shafts
 * - Sculpted tubular-leg desks with contoured chairs, fluted pillars, recessed school lockers,
 *   draped café string lights, silhouetted moonlit TA alcove, and towering double-leaf basalt gates
 * - Restrained cool-slate dashed-wireframe Request Boxes & gentle warm threshold light guides
 */
export function buildArchitecture(
  level: LevelBlueprint,
  pxPerMeter: number,
  textures: SceneTexturePack
): BuiltArchitecture {
  const root = new THREE.Group();
  const s = 1 / pxPerMeter;
  const isCold = level.coldTint > 0.6;
  const isParty = level.actId === 'act2';

  const curtains: THREE.Mesh[] = [];
  const sunbeamMats: THREE.ShaderMaterial[] = [];
  const animatedEmbers: THREE.ShaderMaterial[] = [];
  const guideMeshes: THREE.Object3D[] = [];

  // 1. Satin-Sheen Textured Floor (reflects overcast window light, warm amber pools & crimson gazes!)
  const floorW = (level.bounds.w + 340) * s;
  const floorH = (level.bounds.h + 340) * s;
  const useWoodFloor = !isCold && (level.actId === 'act1a' || isParty);
  const baseFloorTex = isCold
    ? textures.coldTileFloor
    : useWoodFloor
      ? textures.woodPlanks
      : textures.terrazzoFloor;
  const baseRoughTex = isCold
    ? textures.coldRoughness
    : useWoodFloor
      ? textures.woodRoughness
      : textures.terrazzoRoughness;

  const floorTex = baseFloorTex.clone();
  floorTex.needsUpdate = true;
  floorTex.repeat.set(Math.max(3, floorW / 2.8), Math.max(3, floorH / 2.8));

  const roughTex = baseRoughTex.clone();
  roughTex.needsUpdate = true;
  roughTex.repeat.copy(floorTex.repeat);

  const floorGeo = new THREE.PlaneGeometry(floorW, floorH);
  floorGeo.rotateX(-Math.PI / 2);
  const floorMat = new THREE.MeshStandardMaterial({
    map: floorTex,
    roughnessMap: roughTex,
    color: isCold ? 0xc2d2e2 : 0xbec8d8,
    roughness: isCold ? 0.62 : 0.66,
    metalness: isCold ? 0.06 : 0.12,
    envMapIntensity: isCold ? 0.46 : 0.82,
  });
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.position.set(
    (level.bounds.x + level.bounds.w / 2) * s,
    0,
    (level.bounds.y + level.bounds.h / 2) * s
  );
  floorMesh.receiveShadow = true;
  root.add(floorMesh);

  // 2. Sculpted Architectural Material Palette (airy silver-slate midtones, NO crushed black or CAD caps!)
  const wallMat = new THREE.MeshStandardMaterial({
    map: isCold ? null : textures.plasterWall,
    color: isCold ? 0xb4c4d6 : 0x8692a4,
    roughness: isCold ? 0.62 : 0.80,
    metalness: 0.04,
    envMapIntensity: isCold ? 0.42 : 0.60,
  });
  const trimMat = applyRimLighting(
    new THREE.MeshStandardMaterial({
      color: isCold ? 0x9aaec2 : 0x4c5666,
      roughness: 0.56,
      metalness: 0.16,
      envMapIntensity: 0.72,
    }),
    { color: 0xc2d4ea, power: 3.1, strength: isCold ? 0.08 : 0.24 }
  );
  const woodMat = applyRimLighting(
    new THREE.MeshStandardMaterial({
      map: textures.woodPlanks,
      color: isCold ? 0xc4d4e4 : 0x8f9aad,
      roughness: 0.58,
      metalness: 0.06,
      envMapIntensity: 0.68,
    }),
    { color: 0xc6d6ec, power: 3.2, strength: isCold ? 0.08 : 0.22 }
  );
  const darkMetalMat = applyRimLighting(
    new THREE.MeshStandardMaterial({
      color: isCold ? 0x6f8196 : 0x242b36,
      roughness: 0.44,
      metalness: 0.42,
      envMapIntensity: 0.82,
    }),
    { color: 0xb8cae2, power: 3.0, strength: 0.20 }
  );
  const coverEdgeMat = new THREE.MeshStandardMaterial({
    color: isCold ? 0xd2e0ee : 0x8b98ab,
    roughness: 0.46,
    metalness: 0.18,
    envMapIntensity: 0.82,
  });

  // 3. Build Architectural Walls, Sculpted Cover Desks, Fluted Pillars & Deep Window Bays
  for (const prop of level.props) {
    const isCutawaySouth = prop.id.endsWith('_south') && level.actId !== 'act3_cold';

    if (prop.kind === 'window_wall' && !isCold) {
      buildWindowWallWithVista(
        prop,
        s,
        root,
        wallMat,
        trimMat,
        darkMetalMat,
        textures.mistVista,
        textures.softAO,
        curtains,
        sunbeamMats,
        level.actId === 'act4b' ? 0xd2e0f2 : 0xdbe7f6,
        level.actId === 'act1a' ? 0.34 : level.actId === 'act4b' ? 0.28 : 0.30
      );
    } else {
      buildPropMesh(prop, s, root, {
        wallMat,
        trimMat,
        coverEdgeMat,
        woodMat,
        darkMetalMat,
        aoTex: textures.softAO,
        isCold,
        isParty,
        cutawayHeight: isCutawaySouth ? 0.20 : undefined,
      });
    }
  }

  // 4. Scene-Specific Cinematic Architectural Storytelling
  if (level.actId === 'act1a' || level.actId === 'act1b') {
    const boardZ = (level.bounds.y + 4) * s;
    const boardFrame = new THREE.Mesh(new THREE.BoxGeometry(5.3, 1.62, 0.14), darkMetalMat);
    boardFrame.position.set(0, 2.02, boardZ);
    boardFrame.castShadow = true;
    root.add(boardFrame);

    const boardFace = new THREE.Mesh(
      new THREE.PlaneGeometry(5.02, 1.38),
      new THREE.MeshStandardMaterial({ map: textures.chalkboard, roughness: 0.86 })
    );
    boardFace.position.set(0, 2.02, boardZ + 0.08);
    root.add(boardFace);

    const tray = new THREE.Mesh(new THREE.BoxGeometry(5.04, 0.06, 0.20), trimMat);
    tray.position.set(0, 1.24, boardZ + 0.13);
    root.add(tray);

    // Tiny white chalk sticks & felt eraser resting on tray
    const chalk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, 0.11, 6),
      new THREE.MeshStandardMaterial({ color: 0xe6ecf4, roughness: 0.9 })
    );
    chalk.rotation.z = Math.PI / 2;
    chalk.position.set(-0.8, 1.285, boardZ + 0.16);
    const eraser = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.045, 0.06),
      new THREE.MeshStandardMaterial({ color: 0x383e4a, roughness: 0.85 })
    );
    eraser.position.set(1.1, 1.29, boardZ + 0.16);
    root.add(chalk, eraser);

    // Subtle school wall clock above the chalkboard
    const clockRim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.05, 24),
      darkMetalMat
    );
    clockRim.rotation.x = Math.PI / 2;
    clockRim.position.set(0, 3.12, boardZ + 0.04);
    const clockFace = new THREE.Mesh(
      new THREE.CircleGeometry(0.19, 24),
      new THREE.MeshStandardMaterial({ color: 0xcad3df, roughness: 0.6 })
    );
    clockFace.position.set(0, 3.12, boardZ + 0.07);
    root.add(clockRim, clockFace);

    // Cool evening skylight bounce entering from west windows
    const windowBounce = new THREE.PointLight(0xc8daf0, 1.5, 16, 1.5);
    windowBounce.position.set(-3.2, 2.8, 0.4);
    root.add(windowBounce);

    // Scattered lived-in notebooks & stacked textbooks on desks
    const paperMat = new THREE.MeshStandardMaterial({ color: 0xcfd7e3, roughness: 0.84 });
    const coverBookMat = new THREE.MeshStandardMaterial({ color: 0x454e5d, roughness: 0.78 });
    for (const p of level.props) {
      if (p.kind === 'desk' || p.kind === 'bench') {
        const cx = (p.rect.x + p.rect.w * 0.36) * s;
        const cz = (p.rect.y + p.rect.h * 0.48) * s;
        const book = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.022, 0.20), paperMat);
        book.position.set(cx, p.height + 0.012, cz);
        book.rotation.y = ((cx * 1.9) % 0.45) - 0.22;
        root.add(book);

        if (Math.abs(cx) > 1.2) {
          const stack = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.045, 0.18), coverBookMat);
          stack.position.set(cx + 0.42, p.height + 0.024, cz - 0.05);
          stack.rotation.y = 0.14;
          root.add(stack);
        }
      }
    }
  }

  // Act 2 Party Lounge: draped catenary string lights, stage mic stand & silver moonlight on TA
  if (isParty) {
    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0xf4efe4,
      emissive: new THREE.Color(0xdad4c8),
      emissiveIntensity: 1.55,
      roughness: 0.2,
    });
    const cordMat = new THREE.LineBasicMaterial({ color: 0x262c38 });
    const socketMat = new THREE.MeshStandardMaterial({ color: 0x1a1e26, roughness: 0.6 });

    const strands: Array<[THREE.Vector3, THREE.Vector3]> = [
      [new THREE.Vector3(-7.6, 3.65, -5.1), new THREE.Vector3(7.6, 3.65, -4.5)],
      [new THREE.Vector3(-7.6, 3.72, -2.2), new THREE.Vector3(7.6, 3.72, -1.7)],
      [new THREE.Vector3(-7.6, 3.68, 1.1), new THREE.Vector3(7.6, 3.68, 1.6)],
    ];
    for (const [start, end] of strands) {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 16; i++) {
        const t = i / 16;
        const p = new THREE.Vector3().lerpVectors(start, end, t);
        p.y -= Math.sin(t * Math.PI) * 0.44;
        pts.push(p);
        if (i > 1 && i < 15 && i % 2 === 0) {
          const socket = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 0.045, 6), socketMat);
          socket.position.copy(p).add(new THREE.Vector3(0, -0.025, 0));
          const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), bulbMat);
          bulb.position.copy(p).add(new THREE.Vector3(0, -0.068, 0));
          root.add(socket, bulb);
        }
      }
      root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), cordMat));
    }

    // Slender stage microphone stand at north platform
    const micBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.025, 16), darkMetalMat);
    micBase.position.set(0.45, 0.015, -3.55);
    const micPole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 1.48, 8), darkMetalMat);
    micPole.position.set(0.45, 0.75, -3.55);
    const micHead = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), coverEdgeMat);
    micHead.position.set(0.39, 1.50, -3.48);
    root.add(micBase, micPole, micHead);

    // Focused pale stage overhead pool + gentle overall lounge skylight bounce
    const stageSpot = new THREE.PointLight(0xd6e2f2, 2.2, 12.5, 1.5);
    stageSpot.position.set(0, 3.6, -2.9);
    root.add(stageSpot);

    const loungeFill = new THREE.PointLight(0x9fb2cc, 1.45, 16, 1.45);
    loungeFill.position.set(0.5, 3.3, 1.4);
    root.add(loungeFill);

    // Quiet moonlight shaft illuminating TA by the west window (gentle so her pale coat never clips white!)
    const taWindowLight = new THREE.PointLight(0xbcd2ee, 1.15, 8.5, 1.6);
    taWindowLight.position.set(-5.8, 2.5, -2.5);
    root.add(taWindowLight);
  }

  // Act 3 Long University Corridor: recessed steel lockers, clerestory transom shafts & pilasters
  if (level.actId === 'act3') {
    const lockerBodyMat = applyRimLighting(
      new THREE.MeshStandardMaterial({ color: 0x363e4c, roughness: 0.54, metalness: 0.30 }),
      { color: 0xb8cbe2, power: 3.0, strength: 0.25 }
    );
    const louverMat = new THREE.MeshStandardMaterial({ color: 0x161a22, roughness: 0.85 });

    for (let i = 0; i < 6; i++) {
      const lx = -8.6 + i * 0.82;
      const locker = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.94, 0.44), lockerBodyMat);
      locker.position.set(lx, 0.97, -3.20);
      locker.castShadow = true;
      locker.receiveShadow = true;
      root.add(locker);

      // Door recess seam, ventilation louvers & small handle
      for (let v = 0; v < 3; v++) {
        const vent = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.022, 0.02), louverMat);
        vent.position.set(lx, 1.68 - v * 0.065, -2.975);
        root.add(vent);
      }
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, 0.04), coverEdgeMat);
      handle.position.set(lx + 0.24, 1.05, -2.97);
      root.add(handle);
    }
    addContactAO(root, textures.softAO, -6.55, -3.10, 5.4, 1.15, 0.62);

    // High clerestory transom windows along north corridor wall
    const transomSky = new THREE.Mesh(
      new THREE.PlaneGeometry(22.0, 1.18),
      new THREE.MeshBasicMaterial({ map: textures.mistVista })
    );
    transomSky.position.set(-0.5, 2.92, -3.56);
    root.add(transomSky);

    const transomTop = new THREE.Mesh(new THREE.BoxGeometry(22.8, 0.14, 0.18), darkMetalMat);
    transomTop.position.set(-0.5, 3.52, -3.48);
    const transomBot = new THREE.Mesh(new THREE.BoxGeometry(22.8, 0.12, 0.18), darkMetalMat);
    transomBot.position.set(-0.5, 2.32, -3.48);
    root.add(transomTop, transomBot);

    const floorPatchTex = createFloorWindowLightTexture();
    const transomFloorMat = new THREE.MeshBasicMaterial({
      map: floorPatchTex,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    for (let mx = -10.5; mx <= 9.5; mx += 2.5) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.22, 0.16), darkMetalMat);
      bar.position.set(mx, 2.92, -3.47);
      root.add(bar);

      // Rhythmic corridor pilasters & slanting transom Tyndall light beams
      if (Math.abs(mx + 0.5) < 9.5 && Math.round(mx) % 5 === 0) {
        const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.55, 0.24), trimMat);
        pilaster.position.set(mx, 1.775, -3.42);
        pilaster.castShadow = true;
        root.add(pilaster);

        const shaftMat = createSunbeamMaterial(0xd4e2f4, 0.16);
        sunbeamMats.push(shaftMat);
        const shaft = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 5.2), shaftMat);
        shaft.position.set(mx + 1.2, 1.48, -1.6);
        shaft.rotation.x = -Math.PI * 0.32;
        root.add(shaft);

        const patch = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.6), transomFloorMat);
        patch.rotation.x = -Math.PI / 2;
        patch.rotation.z = -Math.PI / 2;
        patch.position.set(mx + 1.25, 0.015, -1.1);
        root.add(patch);
      }
    }

    const corridorCoolLight = new THREE.PointLight(0xcfe0f5, 1.55, 18, 1.45);
    corridorCoolLight.position.set(-2.0, 3.2, -0.4);
    root.add(corridorCoolLight);
  }

  // Act 3 Cold Room (D-017): surgical overhead fluorescent bars, clinical chairs & dark outside corridor
  if (isCold) {
    const housingMat = new THREE.MeshStandardMaterial({ color: 0x7e90a4, roughness: 0.42, metalness: 0.36 });
    const tubeMat = new THREE.MeshStandardMaterial({
      color: 0xe6f2ff,
      emissive: new THREE.Color(0xcce4fc),
      emissiveIntensity: 1.15,
    });
    for (const fz of [-2.4, -0.6]) {
      const housing = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.08, 0.28), housingMat);
      housing.position.set(0, 3.25, fz);
      const tube = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.045, 0.18), tubeMat);
      tube.position.set(0, 3.20, fz);
      root.add(housing, tube);
    }

    // Minimalist cold aluminum interviewer chairs behind conference table
    const chairMat = new THREE.MeshStandardMaterial({ color: 0x6f8296, roughness: 0.40, metalness: 0.42 });
    for (const cx of [-1.75, 0, 1.75]) {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.42), chairMat);
      seat.position.set(cx, 0.46, -2.62);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.04), chairMat);
      back.position.set(cx, 0.72, -2.82);
      root.add(seat, back);
    }

    // Dark hushed campus hallway outside the closing south frosted doors (contrasts stark clinical room!)
    const outsideFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 7),
      new THREE.MeshStandardMaterial({
        map: textures.terrazzoFloor,
        color: 0x262c38,
        roughness: 0.84,
      })
    );
    outsideFloor.rotation.x = -Math.PI / 2;
    outsideFloor.position.set(0, 0.008, 7.2);
    root.add(outsideFloor);
  }

  // Act 4A Graduation Corridor: soaring backlit misty archway & rhythmic corridor ribs framing TA!
  if (level.actId === 'act4a') {
    const archSky = new THREE.Mesh(
      new THREE.PlaneGeometry(11.5, 6.4),
      new THREE.MeshBasicMaterial({ map: textures.mistVista })
    );
    archSky.position.set(0, 2.55, -8.5);
    root.add(archSky);

    // Sculpted flanking archway piers & overhead lintel framing TA's silhouette
    const archPierMat = applyRimLighting(
      new THREE.MeshStandardMaterial({ color: 0x3d4656, roughness: 0.74, metalness: 0.08 }),
      { color: 0xd0e0f5, power: 2.6, strength: 0.35 }
    );
    for (const ax of [-1.35, 1.35]) {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(0.46, 3.85, 0.56), archPierMat);
      pier.position.set(ax, 1.925, -7.28);
      pier.castShadow = true;
      root.add(pier);
    }
    const archLintel = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.42, 0.62), archPierMat);
    archLintel.position.set(0, 3.65, -7.28);
    root.add(archLintel);

    // Rhythmic side corridor pilasters creating lyrical one-point perspective toward TA
    for (const pz of [-4.2, -1.2, 1.8]) {
      const pilR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.4, 0.28), trimMat);
      pilR.position.set(5.52, 1.7, pz);
      pilR.castShadow = true;
      root.add(pilR);
    }

    // Feathered silver-blue overcast light pouring down the corridor floor from behind TA
    const archFloorGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(4.2, 6.6),
      new THREE.MeshBasicMaterial({
        map: createFeatheredBottomGlowTexture(),
        color: 0xc2d4ea,
        transparent: true,
        opacity: 0.44,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    archFloorGlow.rotation.x = -Math.PI / 2;
    archFloorGlow.position.set(0, 0.016, -4.4);
    root.add(archFloorGlow);

    // Soft volumetric mist shaft pouring inward through the north archway
    const archBeamMat = createSunbeamMaterial(0xd8e6f8, 0.24);
    sunbeamMats.push(archBeamMat);
    const archBeam = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 5.8), archBeamMat);
    archBeam.position.set(0, 1.65, -5.2);
    archBeam.rotation.x = -Math.PI * 0.34;
    root.add(archBeam);

    const archBackLight = new THREE.PointLight(0xdce8f8, 3.4, 16, 1.35);
    archBackLight.position.set(0, 2.75, -5.8);
    root.add(archBackLight);
  }

  // Act 4B Monumental Arena & Seamless Extended Epilogue Corridor
  if (level.actId === 'act4b') {
    // Tall architectural ribs along Epilogue Corridor walls for deep receding perspective
    for (const ez of [-6.2, -8.5, -10.8, -13.0]) {
      const pilE = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.8, 0.32), trimMat);
      pilE.position.set(3.22, 1.9, ez);
      pilE.castShadow = true;
      root.add(pilE);
    }

    const arenaSkylight = new THREE.PointLight(0xcbd9ec, 2.0, 18, 1.45);
    arenaSkylight.position.set(-1.6, 4.4, 0.4);
    root.add(arenaSkylight);

    const epiMistLight = new THREE.PointLight(0xd6e4f6, 3.2, 18, 1.30);
    epiMistLight.position.set(-0.4, 3.6, -10.8);
    root.add(epiMistLight);
  }

  // 5. Restrained Architectural Floor Guidance Threads (Warm Amber = Protagonist's Door; Cool Silver = Request Path)
  for (const g of level.guides) {
    const dx = (g.to.x - g.from.x) * s;
    const dz = (g.to.y - g.from.y) * s;
    const len = Math.hypot(dx, dz);
    if (len < 0.05) continue;

    if (g.color === 'warm') {
      // Soft feathered amber floor light thread (never a harsh plastic UI tape line)
      const stripGeo = new THREE.PlaneGeometry(len, 0.09);
      stripGeo.rotateX(-Math.PI / 2);
      const stripMat = new THREE.MeshBasicMaterial({
        color: 0xf4cc7c,
        transparent: true,
        opacity: (g.opacity ?? 0.30) * 0.48,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const strip = new THREE.Mesh(stripGeo, stripMat);
      strip.position.set(((g.from.x + g.to.x) * 0.5) * s, 0.014, ((g.from.y + g.to.y) * 0.5) * s);
      strip.rotation.y = -Math.atan2(dz, dx);
      root.add(strip);
      guideMeshes.push(strip);
    } else {
      // Cool frosted-slate dashed floor trajectory for Request Box
      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(g.from.x * s, 0.016, g.from.y * s),
        new THREE.Vector3(g.to.x * s, 0.016, g.to.y * s),
      ]);
      const lineMat = new THREE.LineDashedMaterial({
        color: 0x9eb8d4,
        dashSize: 0.24,
        gapSize: 0.18,
        transparent: true,
        opacity: (g.opacity ?? 0.34) * 0.72,
      });
      const line = new THREE.Line(lineGeo, lineMat);
      line.computeLineDistances();
      root.add(line);
      guideMeshes.push(line);
    }
  }

  // 6. Dynamic Doors (Narrowing Opportunity Door / Frosted-Glass Cold Door / Towering Double-Leaf Basalt Gate)
  let dynamicDoor: DynamicDoorHandles | null = null;
  if (level.dynamicDoor) {
    dynamicDoor = buildDynamicDoor(level.dynamicDoor, s, textures, animatedEmbers);
    root.add(dynamicDoor.group);
  }

  // 7. Distant Towering Next Dark Gate at far end of Epilogue Corridor (D-013)
  if (level.epilogueFarDoor) {
    const fd = level.epilogueFarDoor;
    const farGroup = new THREE.Group();
    farGroup.position.set(fd.x * s, 0, fd.y * s);
    const w = fd.width * s;
    const h = 4.55;

    const frameMat = applyRimLighting(
      new THREE.MeshStandardMaterial({ color: 0x5c6678, roughness: 0.54, metalness: 0.22 }),
      { color: 0xd0e0f5, power: 2.8, strength: 0.36 }
    );
    const monolithMat = applyRimLighting(
      new THREE.MeshStandardMaterial({
        map: textures.monolithSlate,
        color: 0x303744,
        roughness: 0.68,
        metalness: 0.16,
      }),
      { color: 0xbed0e8, power: 3.0, strength: 0.26 }
    );

    // Heavy stepped architectural frame
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(w + 0.84, 0.48, 0.68), frameMat);
    lintel.position.set(0, h + 0.24, 0);
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(w + 1.02, 0.12, 0.78), frameMat);
    cornice.position.set(0, h + 0.52, 0);
    farGroup.add(lintel, cornice);

    for (const sx of [-1, 1]) {
      const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.42, h, 0.62), frameMat);
      jamb.position.set(sx * (w / 2 + 0.21), h / 2, 0);
      farGroup.add(jamb);
    }

    const monolith = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.30), monolithMat);
    monolith.position.set(0, h / 2, 0);
    monolith.castShadow = true;
    monolith.receiveShadow = true;
    farGroup.add(monolith);

    // Recessed architectural panels + slender vertical center double-leaf seam
    const cofferMat = new THREE.MeshStandardMaterial({ color: 0x20252f, roughness: 0.74 });
    for (const sx of [-w * 0.24, w * 0.24]) {
      for (const py of [1.25, 3.15]) {
        const panel = new THREE.Mesh(new THREE.BoxGeometry(w * 0.34, 1.35, 0.04), cofferMat);
        panel.position.set(sx, py, 0.155);
        farGroup.add(panel);
      }
    }
    const centerSeam = new THREE.Mesh(
      new THREE.BoxGeometry(0.045, h - 0.10, 0.34),
      new THREE.MeshBasicMaterial({ color: 0x0e1218 })
    );
    centerSeam.position.set(0, h / 2, 0.01);
    farGroup.add(centerSeam);

    // Soft luminous high skylight mist hovering behind the towering distant gate so its silhouette commands the corridor!
    const epiMistBackdrop = new THREE.Mesh(
      new THREE.PlaneGeometry(w + 3.2, 6.2),
      new THREE.MeshBasicMaterial({ map: textures.mistVista, transparent: true, opacity: 0.72 })
    );
    epiMistBackdrop.position.set(0, 3.1, -0.85);
    farGroup.add(epiMistBackdrop);

    // Subtle cool moonlight wash descending onto the towering distant gate
    const farDoorGlow = new THREE.PointLight(0xd8e6f8, 4.4, 17.5, 1.30);
    farDoorGlow.position.set(0, 3.8, 3.8);
    farGroup.add(farDoorGlow);

    addContactAO(farGroup, textures.softAO, 0, 0.4, w + 1.2, 1.6, 0.68);
    root.add(farGroup);
  }

  // 8. Restrained Cool-Slate Dashed Wireframe Request Boxes (D-015)
  const boxVisuals = new Map<string, RequestBoxVisual>();
  for (const box of level.boxes) {
    const bv = buildRequestBoxVisual(box, s, textures.softAO);
    root.add(bv.group);
    root.add(bv.trailLine);
    root.add(bv.dropMarker);
    boxVisuals.set(box.id, bv);
  }

  // 9. Sculpted Interactive Nodes (Standing Lamp, Optional Plinths, Swinging Exit Doors)
  const nodeVisuals = new Map<string, NodeVisual>();
  for (const node of level.nodes) {
    const nv = buildNodeVisual(node, s, textures.softAO, animatedEmbers);
    root.add(nv.group);
    nodeVisuals.set(node.id, nv);
  }

  // 10. Delicate Floating Air Dust Motes caught in twilight light shafts
  const dustCount = 155;
  const positions = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    positions[i * 3] = (level.bounds.x + Math.random() * level.bounds.w) * s;
    positions[i * 3 + 1] = 0.25 + Math.random() * 3.0;
    positions[i * 3 + 2] = (level.bounds.y + Math.random() * level.bounds.h) * s;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const dustMat = new THREE.PointsMaterial({
    color: 0xdce6f4,
    map: textures.bokehDust,
    size: 0.095,
    transparent: true,
    opacity: isCold ? 0.10 : 0.30,
    alphaTest: 0.01,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  root.add(dustPoints);

  return {
    root,
    dustPoints,
    curtains,
    sunbeamMats,
    animatedEmbers,
    guideMeshes,
    dynamicDoor,
    boxVisuals,
    nodeVisuals,
  };
}

/**
 * Builds tall recessed campus window bays with steel mullions, draped pleated translucent curtains,
 * misty exterior horizon vista, diagonal Tyndall dust shafts, and soft floor mullion shadow pools!
 */
function buildWindowWallWithVista(
  prop: ArchProp,
  s: number,
  root: THREE.Group,
  wallMat: THREE.MeshStandardMaterial,
  trimMat: THREE.MeshStandardMaterial,
  mullionMat: THREE.MeshStandardMaterial,
  skyTex: THREE.Texture,
  aoTex: THREE.Texture,
  curtains: THREE.Mesh[],
  sunbeamMats: THREE.ShaderMaterial[],
  beamColorHex: number,
  beamOpacity: number
): void {
  const w = prop.rect.w * s;
  const d = prop.rect.h * s;
  const h = Math.max(3.65, prop.height + 0.85);
  const cx = (prop.rect.x + prop.rect.w / 2) * s;
  const cz = (prop.rect.y + prop.rect.h / 2) * s;

  // Lower wall wainscot & skirting baseboard
  const lower = new THREE.Mesh(new THREE.BoxGeometry(w, 0.96, d), wallMat);
  lower.position.set(cx, 0.48, cz);
  lower.receiveShadow = true;
  root.add(lower);

  const baseboard = new THREE.Mesh(new THREE.BoxGeometry(w + 0.05, 0.14, d + 0.04), mullionMat);
  baseboard.position.set(cx, 0.07, cz);
  root.add(baseboard);

  // Grounding AO along window wall foot
  addContactAO(root, aoTex, cx + w * 0.65, cz, 0.95, d, 0.56);

  // Deep architectural stone window sill
  const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, 0.07, d + 0.06), trimMat);
  sill.position.set(cx + 0.04, 0.995, cz);
  sill.receiveShadow = true;
  root.add(sill);

  // Upper lintel beam above tall window glass
  const winTopY = 3.15;
  const upperH = Math.max(0.42, h - winTopY);
  const upper = new THREE.Mesh(new THREE.BoxGeometry(w, upperH, d), wallMat);
  upper.position.set(cx, winTopY + upperH / 2, cz);
  root.add(upper);

  // Horizontal upper transom bar across all panes
  const transomBar = new THREE.Mesh(new THREE.BoxGeometry(w * 0.58, 0.065, d), mullionMat);
  transomBar.position.set(cx, 2.52, cz);
  transomBar.castShadow = true;
  root.add(transomBar);

  const spanCount = Math.max(2, Math.floor(d / 2.45));
  const stepZ = d / spanCount;
  const zStart = prop.rect.y * s;

  // Gossamer sheer curtain texture: soft folds fading ethereally toward hem (ZERO stiff floating ribbon!)
  const gauzeCanvas = document.createElement('canvas');
  gauzeCanvas.width = 128;
  gauzeCanvas.height = 256;
  const gCtx = gauzeCanvas.getContext('2d');
  if (gCtx) {
    const vGrad = gCtx.createLinearGradient(0, 0, 0, 256);
    vGrad.addColorStop(0.0, 'rgba(220, 232, 246, 0.56)');
    vGrad.addColorStop(0.45, 'rgba(210, 224, 242, 0.30)');
    vGrad.addColorStop(0.85, 'rgba(196, 212, 234, 0.14)');
    vGrad.addColorStop(1.0, 'rgba(196, 212, 234, 0.0)');
    gCtx.fillStyle = vGrad;
    gCtx.fillRect(0, 0, 128, 256);

    gCtx.globalCompositeOperation = 'destination-in';
    const hGrad = gCtx.createLinearGradient(0, 0, 128, 0);
    hGrad.addColorStop(0.0, 'rgba(0,0,0,0.95)');
    hGrad.addColorStop(0.55, 'rgba(0,0,0,0.65)');
    hGrad.addColorStop(1.0, 'rgba(0,0,0,0.0)');
    gCtx.fillStyle = hGrad;
    gCtx.fillRect(0, 0, 128, 256);
  }
  const gauzeTex = new THREE.CanvasTexture(gauzeCanvas);
  gauzeTex.colorSpace = THREE.SRGBColorSpace;

  const curtainMat = new THREE.MeshBasicMaterial({
    map: gauzeTex,
    transparent: true,
    opacity: 0.46,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const curtainGeo = createPleatedCurtainGeometry(0.74, 2.15);

  const floorPatchTex = createFloorWindowLightTexture();
  const floorPatchMat = new THREE.MeshBasicMaterial({
    map: floorPatchTex,
    transparent: true,
    opacity: 0.52,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  for (let i = 0; i <= spanCount; i++) {
    const mz = zStart + i * stepZ;
    // Deep structural masonry pier between tall window bays (alternating wide piers & slim mullions)
    const isMajorPier = i === 0 || i === spanCount || i % 2 === 0;
    const mullion = new THREE.Mesh(
      new THREE.BoxGeometry(isMajorPier ? w * 0.92 : w * 0.56, winTopY - 0.96, isMajorPier ? 0.20 : 0.08),
      isMajorPier ? wallMat : mullionMat
    );
    mullion.position.set(cx, (winTopY + 0.96) * 0.5, mz);
    mullion.castShadow = true;
    root.add(mullion);

    if (i < spanCount) {
      // Gossamer sheer curtain tucked delicately inside window bay beside pier
      const curtain = new THREE.Mesh(curtainGeo, curtainMat);
      curtain.position.set(cx + w / 2 + 0.04, 2.08, mz + 0.36);
      curtain.rotation.y = Math.PI / 2;
      curtain.userData.phase = i * 1.35;
      root.add(curtain);
      curtains.push(curtain);

      // Slanting volumetric Tyndall skylight shafts + feathered floor light pools reaching deep into room
      if (i % 2 === 0 || spanCount <= 3) {
        const beamMat = createSunbeamMaterial(beamColorHex, beamOpacity);
        sunbeamMats.push(beamMat);

        const beamPlaneA = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 8.2), beamMat);
        beamPlaneA.position.set(cx + w / 2 + 3.1, 1.56, mz + stepZ * 0.5);
        beamPlaneA.rotation.order = 'YXZ';
        beamPlaneA.rotation.y = Math.PI / 2;
        beamPlaneA.rotation.x = -Math.PI * 0.36;
        root.add(beamPlaneA);

        const beamPlaneB = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 7.6), beamMat);
        beamPlaneB.position.set(cx + w / 2 + 2.95, 1.52, mz + stepZ * 0.5);
        beamPlaneB.rotation.order = 'YXZ';
        beamPlaneB.rotation.y = Math.PI * 0.43;
        beamPlaneB.rotation.x = -Math.PI * 0.36;
        root.add(beamPlaneB);

        const sunPatch = new THREE.Mesh(
          new THREE.PlaneGeometry(6.4, Math.min(2.85, stepZ * 0.94)),
          floorPatchMat
        );
        sunPatch.rotation.x = -Math.PI / 2;
        sunPatch.position.set(cx + w / 2 + 3.25, 0.015, mz + stepZ * 0.52);
        root.add(sunPatch);
      }
    }
  }

  // Luminous overcast twilight campus vista set outside the recessed window wall
  const skyPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(d + 2.0, 5.4),
    new THREE.MeshBasicMaterial({ map: skyTex })
  );
  skyPanel.position.set(cx - w / 2 - 1.4, 2.35, cz);
  skyPanel.rotation.y = Math.PI / 2;
  root.add(skyPanel);
}

/**
 * Builds sculpted architectural walls, fluted pillars, tubular-leg desks with contoured chairs,
 * draped café tables, wooden-slat partitions, podiums, terminals, and glass railings.
 */
function buildPropMesh(
  prop: ArchProp,
  s: number,
  root: THREE.Group,
  mats: {
    wallMat: THREE.MeshStandardMaterial;
    trimMat: THREE.MeshStandardMaterial;
    coverEdgeMat: THREE.MeshStandardMaterial;
    woodMat: THREE.MeshStandardMaterial;
    darkMetalMat: THREE.MeshStandardMaterial;
    aoTex: THREE.Texture;
    isCold: boolean;
    isParty: boolean;
    cutawayHeight?: number;
  }
): void {
  const w = prop.rect.w * s;
  const d = prop.rect.h * s;
  const baseH = prop.kind === 'wall' && !mats.cutawayHeight && prop.height >= 2.5 ? prop.height + 0.75 : prop.height;
  const h = mats.cutawayHeight ?? baseH;
  const cx = (prop.rect.x + prop.rect.w / 2) * s;
  const cz = (prop.rect.y + prop.rect.h / 2) * s;

  if (prop.kind === 'pillar') {
    // Sculpted Architectural Column: grounded plinth + recessed neck + chamfered shaft + capital collar
    const plinthH = 0.24;
    const shaftW = w * 0.84;
    const shaftD = d * 0.84;
    const shaftH = Math.max(0.5, h - plinthH - 0.16);

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(w, plinthH, d), mats.trimMat);
    plinth.position.set(cx, plinthH / 2, cz);
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    root.add(plinth);

    const shaft = new THREE.Mesh(new THREE.BoxGeometry(shaftW, shaftH, shaftD), mats.wallMat);
    shaft.position.set(cx, plinthH + shaftH / 2, cz);
    shaft.castShadow = true;
    shaft.receiveShadow = true;
    root.add(shaft);

    // Subtle fluted corner ribs along shaft for sculptural light catching
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const rib = new THREE.Mesh(
          new THREE.BoxGeometry(0.06, shaftH, 0.06),
          mats.coverEdgeMat
        );
        rib.position.set(cx + sx * (shaftW * 0.48), plinthH + shaftH / 2, cz + sz * (shaftD * 0.48));
        root.add(rib);
      }
    }

    const capital = new THREE.Mesh(new THREE.BoxGeometry(w * 0.98, 0.14, d * 0.98), mats.trimMat);
    capital.position.set(cx, h - 0.07, cz);
    capital.castShadow = true;
    root.add(capital);

    addContactAO(root, mats.aoTex, cx, cz, w + 0.65, d + 0.65, 0.68);
  } else if (prop.kind === 'wall' || prop.kind === 'window_wall') {
    // Special slatted wooden lounge partition in Act 2 instead of a plain brick wall!
    if (mats.isParty && prop.id === 'a2_part_l') {
      const frameBot = new THREE.Mesh(new THREE.BoxGeometry(w, 0.10, d * 0.85), mats.darkMetalMat);
      frameBot.position.set(cx, 0.05, cz);
      const frameTop = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, d * 0.85), mats.darkMetalMat);
      frameTop.position.set(cx, h - 0.04, cz);
      root.add(frameBot, frameTop);

      const slatCount = Math.max(5, Math.floor(w / 0.22));
      for (let i = 0; i <= slatCount; i++) {
        const sx = cx - w / 2 + 0.08 + (i / slatCount) * (w - 0.16);
        const slat = new THREE.Mesh(new THREE.BoxGeometry(0.075, h - 0.12, d * 0.65), mats.woodMat);
        slat.position.set(sx, h / 2, cz);
        slat.castShadow = true;
        slat.receiveShadow = true;
        root.add(slat);
      }
      addContactAO(root, mats.aoTex, cx, cz, w + 0.45, d + 0.55, 0.62);
      return;
    }

    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats.wallMat);
    body.position.set(cx, h / 2, cz);
    body.castShadow = !mats.cutawayHeight;
    body.receiveShadow = true;
    root.add(body);

    // Refined dark architectural coping & dado wainscoting rail (NO stark CAD white top caps!)
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.07, d + 0.04), mats.trimMat);
    cornice.position.set(cx, h + 0.035, cz);
    root.add(cornice);

    if (!mats.cutawayHeight && h > 1.3 && !mats.isCold) {
      const dado = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.055, d + 0.04), mats.trimMat);
      dado.position.set(cx, 1.12, cz);
      root.add(dado);
    }

    if (!mats.cutawayHeight && !mats.isCold) {
      const base = new THREE.Mesh(new THREE.BoxGeometry(w + 0.05, 0.14, d + 0.05), mats.darkMetalMat);
      base.position.set(cx, 0.07, cz);
      root.add(base);
      addContactAO(root, mats.aoTex, cx, cz, w + 0.55, d + 0.55, 0.54);
    }
  } else if (prop.kind === 'desk' || prop.kind === 'table' || prop.kind === 'bench') {
    const topThick = 0.055;
    const isColdTable = prop.accent === 'cold';
    const topMat = isColdTable
      ? new THREE.MeshStandardMaterial({
          color: 0xbcccd9,
          roughness: 0.30,
          metalness: 0.14,
          envMapIntensity: 0.65,
        })
      : mats.woodMat;

    // Sculpted overhanging slab
    const top = new THREE.Mesh(new THREE.BoxGeometry(w, topThick, d), topMat);
    top.position.set(cx, h - topThick / 2, cz);
    top.castShadow = true;
    top.receiveShadow = true;
    root.add(top);

    // Subtle recessed wooden book-cubby / apron skirt beneath desktop
    if (!isColdTable && h >= 0.72) {
      const apronH = prop.kind === 'table' && mats.isParty ? h * 0.42 : 0.14;
      const apronMat =
        prop.kind === 'table' && mats.isParty
          ? new THREE.MeshStandardMaterial({ color: 0x3b424f, roughness: 0.90 }) // draped dark café tablecloth!
          : mats.trimMat;
      const apron = new THREE.Mesh(new THREE.BoxGeometry(w * 0.90, apronH, d * 0.84), apronMat);
      apron.position.set(cx, h - topThick - apronH / 2, cz);
      apron.castShadow = true;
      apron.receiveShadow = true;
      root.add(apron);
    }

    // Whisper-subtle silver-slate catchlight rim along top perimeter of cover desks (readable yet poetic!)
    if (prop.blocksGaze && !mats.isCold) {
      const trim = new THREE.Mesh(
        new THREE.BoxGeometry(w + 0.015, 0.016, d + 0.015),
        mats.coverEdgeMat
      );
      trim.position.set(cx, h - 0.004, cz);
      root.add(trim);
    }

    // Slender brushed tubular steel legs + connecting stretchers
    const legH = h - topThick;
    const legGeo = new THREE.CylinderGeometry(0.024, 0.020, legH, 8);
    const ox = Math.max(0.08, w / 2 - 0.10);
    const oz = Math.max(0.08, d / 2 - 0.10);
    for (const [lx, lz] of [
      [-ox, -oz],
      [ox, -oz],
      [-ox, oz],
      [ox, oz],
    ]) {
      const leg = new THREE.Mesh(legGeo, mats.darkMetalMat);
      leg.position.set(cx + lx, legH / 2, cz + lz);
      leg.castShadow = true;
      root.add(leg);
    }
    // Side leg crossbars
    for (const sx of [-ox, ox]) {
      const bar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.014, 0.014, oz * 2, 6),
        mats.darkMetalMat
      );
      bar.rotation.x = Math.PI / 2;
      bar.position.set(cx + sx, 0.16, cz);
      root.add(bar);
    }

    // Sculpted student chairs with thin steel frames & angled curved backrests (subtly varied!)
    if ((prop.kind === 'desk' || prop.kind === 'bench') && !mats.isCold && w > 1.35) {
      const chairOffsets = w > 2.6 ? [-w * 0.30, 0, w * 0.30] : [-w * 0.24, w * 0.24];
      chairOffsets.forEach((co, idx) => {
        const chair = new THREE.Group();
        const jitterZ = ((idx * 17 + Math.round(cx * 10)) % 5) * 0.025;
        const jitterRot = (((idx * 23 + Math.round(cz * 10)) % 7) - 3) * 0.055;
        chair.position.set(cx + co, 0, cz + d / 2 + 0.22 + jitterZ);
        chair.rotation.y = jitterRot;

        const seat = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.032, 0.36), mats.woodMat);
        seat.position.y = 0.44;
        seat.castShadow = true;
        chair.add(seat);

        const back = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.28, 0.032), mats.woodMat);
        back.position.set(0, 0.68, 0.17);
        back.rotation.x = -0.14;
        back.castShadow = true;
        chair.add(back);

        // Slender tubular chair legs & back stays
        const cLegGeo = new THREE.CylinderGeometry(0.014, 0.012, 0.44, 6);
        for (const [clx, clz] of [
          [-0.16, -0.15],
          [0.16, -0.15],
          [-0.16, 0.15],
          [0.16, 0.15],
        ]) {
          const cl = new THREE.Mesh(cLegGeo, mats.darkMetalMat);
          cl.position.set(clx, 0.22, clz);
          chair.add(cl);
        }
        for (const bx of [-0.15, 0.15]) {
          const stay = new THREE.Mesh(
            new THREE.CylinderGeometry(0.012, 0.012, 0.34, 6),
            mats.darkMetalMat
          );
          stay.position.set(bx, 0.56, 0.16);
          stay.rotation.x = -0.10;
          chair.add(stay);
        }
        root.add(chair);
      });
    }

    // Quiet café glasses/cups on Act 2 lounge tables
    if (prop.kind === 'table' && mats.isParty) {
      const cupMat = new THREE.MeshStandardMaterial({ color: 0xb8c2d0, roughness: 0.3, metalness: 0.1 });
      const cupA = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.034, 0.09, 10), cupMat);
      cupA.position.set(cx - w * 0.22, h + 0.045, cz - 0.06);
      const cupB = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.03, 0.11, 10), cupMat);
      cupB.position.set(cx + w * 0.18, h + 0.055, cz + 0.08);
      root.add(cupA, cupB);
    }

    addContactAO(root, mats.aoTex, cx, cz + (prop.kind === 'desk' ? 0.12 : 0), w + 0.52, d + 0.65, 0.62);
  } else if (prop.kind === 'podium') {
    // Stepped wooden platform + lectern lip
    const basePlinth = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 0.14, d + 0.16), mats.trimMat);
    basePlinth.position.set(cx, 0.07, cz);
    basePlinth.receiveShadow = true;
    root.add(basePlinth);

    const bodyH = Math.max(0.25, h - 0.14);
    const pod = new THREE.Mesh(new THREE.BoxGeometry(w, bodyH, d), mats.woodMat);
    pod.position.set(cx, 0.14 + bodyH / 2, cz);
    pod.castShadow = true;
    pod.receiveShadow = true;
    root.add(pod);

    const lip = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.045, d + 0.06), mats.trimMat);
    lip.position.set(cx, h + 0.02, cz);
    root.add(lip);

    // Subtle sheet of lecture notes resting on podium
    if (h >= 0.85) {
      const sheet = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.015, 0.24),
        new THREE.MeshStandardMaterial({ color: 0xd0d8e4, roughness: 0.82 })
      );
      sheet.position.set(cx - 0.2, h + 0.05, cz);
      sheet.rotation.y = 0.12;
      root.add(sheet);
    }
    addContactAO(root, mats.aoTex, cx, cz, w + 0.65, d + 0.65, 0.64);
  } else if (prop.kind === 'terminal') {
    // Sculpted Competition / Interview Workstation Monitor + Stand
    const base = new THREE.Mesh(new THREE.BoxGeometry(w * 0.92, h * 0.56, d), mats.darkMetalMat);
    base.position.set(cx, h * 0.28, cz);
    base.castShadow = true;
    root.add(base);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.04, h * 0.24, 8), mats.darkMetalMat);
    neck.position.set(cx, h * 0.66, cz);
    root.add(neck);

    const bezel = new THREE.Mesh(new THREE.BoxGeometry(w * 0.88, h * 0.38, 0.055), mats.darkMetalMat);
    bezel.position.set(cx, h * 0.88, cz);
    bezel.castShadow = true;
    root.add(bezel);

    const screenColor = prop.accent === 'cold' ? 0xd2e9ff : 0xd8e4f5;
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(w * 0.80, h * 0.30),
      new THREE.MeshStandardMaterial({
        color: screenColor,
        emissive: new THREE.Color(screenColor),
        emissiveIntensity: prop.accent === 'cold' ? 1.65 : 1.25,
        side: THREE.DoubleSide,
      })
    );
    screen.position.set(cx, h * 0.88, cz + 0.032);
    root.add(screen);
  } else if (prop.kind === 'stair_railing') {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, w, 10), mats.coverEdgeMat);
    rail.rotation.z = Math.PI / 2;
    rail.position.set(cx, h, cz);
    rail.castShadow = true;
    root.add(rail);

    for (const px of [-w * 0.44, 0, w * 0.44]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, h, 8), mats.darkMetalMat);
      post.position.set(cx + px, h / 2, cz);
      root.add(post);
    }

    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(w, h - 0.14, 0.03),
      new THREE.MeshStandardMaterial({
        color: 0xaab8cc,
        transparent: true,
        opacity: 0.22,
        roughness: 0.18,
      })
    );
    glass.position.set(cx, h * 0.5, cz);
    root.add(glass);
  }
}

function buildDynamicDoor(
  spec: NonNullable<LevelBlueprint['dynamicDoor']>,
  s: number,
  textures: SceneTexturePack,
  animatedEmbers: THREE.ShaderMaterial[]
): DynamicDoorHandles {
  const group = new THREE.Group();
  group.position.set(spec.x * s, 0, spec.y * s);
  const wM = spec.width * s;
  const hM = spec.kind === 'finale_monument' ? 4.15 : spec.kind === 'cold_closing' ? 2.38 : 2.95;

  const frameMat = applyRimLighting(
    new THREE.MeshStandardMaterial({
      color: spec.kind === 'cold_closing' ? 0x9aa8b8 : 0x4f5868,
      roughness: 0.54,
      metalness: 0.22,
    }),
    { color: 0xc8d8ee, power: 2.8, strength: 0.32 }
  );

  if (spec.kind === 'narrowing_opportunity') {
    // Act 3 East Opportunity Door: dark basalt sliding leaves framing a luminous warm amber threshold!
    const leafMat = applyRimLighting(
      new THREE.MeshStandardMaterial({
        map: textures.monolithSlate,
        color: 0x353c4a,
        roughness: 0.62,
        metalness: 0.18,
      }),
      { color: 0xffd280, power: 2.6, strength: 0.28 }
    );
    const leafH = wM * 0.5;
    const leafA = new THREE.Mesh(new THREE.BoxGeometry(0.26, hM, leafH), leafMat);
    leafA.position.set(0, hM / 2, -wM * 0.5);
    leafA.castShadow = true;
    group.add(leafA);

    const leafB = new THREE.Mesh(new THREE.BoxGeometry(0.26, hM, leafH), leafMat);
    leafB.position.set(0, hM / 2, wM * 0.5);
    leafB.castShadow = true;
    group.add(leafB);

    // Warm golden glowing backlit threshold interior visible through the narrowing slit
    const warmPortal = new THREE.Mesh(
      new THREE.PlaneGeometry(wM * 0.96, hM * 0.96),
      new THREE.MeshBasicMaterial({ color: 0xffdf94 })
    );
    warmPortal.rotation.y = -Math.PI / 2;
    warmPortal.position.set(0.09, hM * 0.48, 0);
    group.add(warmPortal);

    // Volumetric golden mist light beam pouring outward into the dark terrazzo corridor
    const beamMat = createSunbeamMaterial(0xffcf78, 0.32);
    animatedEmbers.push(beamMat);
    const slitBeam = new THREE.Mesh(new THREE.PlaneGeometry(wM * 0.9, 5.4), beamMat);
    slitBeam.position.set(-2.35, hM * 0.44, 0);
    slitBeam.rotation.order = 'YXZ';
    slitBeam.rotation.y = Math.PI / 2;
    slitBeam.rotation.x = Math.PI * 0.42;
    group.add(slitBeam);

    // Long feathered golden spill gliding across the polished terrazzo corridor (visible right from choke-point!)
    const slitGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(14.5, wM * 2.25),
      new THREE.MeshBasicMaterial({
        map: createFeatheredSpillTexture(),
        transparent: true,
        opacity: 0.94,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    slitGlow.rotation.x = -Math.PI / 2;
    slitGlow.position.set(-7.25, 0.022, 0);
    group.add(slitGlow);

    const slitLight = new THREE.PointLight(0xffcb70, 5.8, 16.5, 1.38);
    slitLight.position.set(-1.1, 1.75, 0);
    group.add(slitLight);

    const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.36, wM + 0.56), frameMat);
    lintel.position.set(0, hM + 0.18, 0);
    group.add(lintel);

    return { kind: spec.kind, group, leafA, leafB, slitGlow, slitBeam, slitLight, baseWidthM: wM };
  }

  if (spec.kind === 'cold_closing') {
    // Act 3 Cold Room South Door (D-017): sleek brushed-aluminum & frosted-glass double sliding doors!
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x7b899a, roughness: 0.40, metalness: 0.38 });
    const frostedMat = new THREE.MeshStandardMaterial({
      color: 0xcbe0f5,
      emissive: new THREE.Color(0x9bb5cf),
      emissiveIntensity: 0.14,
      roughness: 0.22,
      transparent: true,
      opacity: 0.58,
    });
    const leafW = wM * 0.52;

    const makeLeaf = (xPos: number) => {
      const leafGrp = new THREE.Group();
      leafGrp.position.set(xPos, 0, 0);
      const lower = new THREE.Mesh(new THREE.BoxGeometry(leafW, 0.92, 0.16), steelMat);
      lower.position.y = 0.46;
      const top = new THREE.Mesh(new THREE.BoxGeometry(leafW, 0.20, 0.16), steelMat);
      top.position.y = hM - 0.10;
      const midH = hM - 1.12;
      const midY = 0.92 + midH / 2;
      const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.11, midH, 0.16), steelMat);
      sideL.position.set(-leafW / 2 + 0.055, midY, 0);
      const sideR = new THREE.Mesh(new THREE.BoxGeometry(0.11, midH, 0.16), steelMat);
      sideR.position.set(leafW / 2 - 0.055, midY, 0);
      const glass = new THREE.Mesh(new THREE.BoxGeometry(leafW - 0.22, midH, 0.05), frostedMat);
      glass.position.y = midY;
      leafGrp.add(lower, top, sideL, sideR, glass);
      return leafGrp;
    };

    const leafA = makeLeaf(-wM * 0.4);
    const leafB = makeLeaf(wM * 0.4);
    group.add(leafA, leafB);

    return { kind: spec.kind, group, leafA, leafB, baseWidthM: wM };
  }

  // Towering 4.15m Act 4B Sculpted Double-Leaf Dark Basalt Monumental Gate (D-004 / D-018)
  const portalMat = applyRimLighting(
    new THREE.MeshStandardMaterial({ color: 0x525b6c, roughness: 0.54, metalness: 0.20 }),
    { color: 0xd0e0f5, power: 2.7, strength: 0.36 }
  );
  const jambL = new THREE.Mesh(new THREE.BoxGeometry(0.42, hM + 0.28, 0.68), portalMat);
  jambL.position.set(-wM / 2 - 0.21, (hM + 0.28) / 2, 0);
  jambL.castShadow = true;
  group.add(jambL);

  const jambR = new THREE.Mesh(new THREE.BoxGeometry(0.42, hM + 0.28, 0.68), portalMat);
  jambR.position.set(wM / 2 + 0.21, (hM + 0.28) / 2, 0);
  jambR.castShadow = true;
  group.add(jambR);

  const lintel = new THREE.Mesh(new THREE.BoxGeometry(wM + 0.88, 0.46, 0.74), portalMat);
  lintel.position.set(0, hM + 0.24, 0);
  lintel.castShadow = true;
  group.add(lintel);

  const cornice = new THREE.Mesh(new THREE.BoxGeometry(wM + 1.06, 0.11, 0.82), portalMat);
  cornice.position.set(0, hM + 0.52, 0);
  group.add(cornice);

  // Double-leaf symmetrical hinges: left leaf pivots at -wM/2, right leaf pivots at +wM/2!
  const halfW = wM * 0.5;
  const hingeL = new THREE.Group();
  hingeL.position.set(-halfW, 0, 0);
  group.add(hingeL);

  const hingeR = new THREE.Group();
  hingeR.position.set(halfW, 0, 0);
  group.add(hingeR);

  const slateCopy = textures.monolithSlate.clone();
  slateCopy.needsUpdate = true;
  slateCopy.repeat.set(0.8, 1.8);
  const doorLeafMat = applyRimLighting(
    new THREE.MeshStandardMaterial({
      map: slateCopy,
      color: 0x3a414f,
      roughness: 0.66,
      metalness: 0.16,
      envMapIntensity: 0.75,
    }),
    { color: 0xc2d4eb, power: 3.0, strength: 0.28 }
  );
  const cofferMat = new THREE.MeshStandardMaterial({ color: 0x242934, roughness: 0.70, metalness: 0.20 });
  const handleMat = new THREE.MeshStandardMaterial({ color: 0x8e99aa, roughness: 0.34, metalness: 0.68 });

  // Build left leaf
  const leafMeshL = new THREE.Mesh(new THREE.BoxGeometry(halfW - 0.008, hM, 0.26), doorLeafMat);
  leafMeshL.position.set(halfW / 2, hM / 2, 0);
  leafMeshL.castShadow = true;
  leafMeshL.receiveShadow = true;
  hingeL.add(leafMeshL);

  // Build right leaf
  const leafMeshR = new THREE.Mesh(new THREE.BoxGeometry(halfW - 0.008, hM, 0.26), doorLeafMat);
  leafMeshR.position.set(-halfW / 2, hM / 2, 0);
  leafMeshR.castShadow = true;
  leafMeshR.receiveShadow = true;
  hingeR.add(leafMeshR);

  // Sculpted recessed architectural coffer frames & tall dark bronze-silver pull handles (ZERO crack spoiler!)
  for (const py of [1.10, 2.95]) {
    const pL = new THREE.Mesh(new THREE.BoxGeometry(halfW * 0.68, 1.38, 0.03), cofferMat);
    pL.position.set(halfW * 0.5, py, 0.135);
    hingeL.add(pL);

    const pR = new THREE.Mesh(new THREE.BoxGeometry(halfW * 0.68, 1.38, 0.03), cofferMat);
    pR.position.set(-halfW * 0.5, py, 0.135);
    hingeR.add(pR);
  }

  const handleL = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.64, 10), handleMat);
  handleL.position.set(halfW - 0.14, 1.48, 0.19);
  hingeL.add(handleL);

  const handleR = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.64, 10), handleMat);
  handleR.position.set(-halfW + 0.14, 1.48, 0.19);
  hingeR.add(handleR);

  const doorFrontLight = new THREE.PointLight(0xc8d8ee, 2.4, 10.5, 1.45);
  doorFrontLight.position.set(0, 3.6, 2.7);
  group.add(doorFrontLight);

  addContactAO(group, textures.softAO, 0, 0.35, wM + 1.1, 1.4, 0.66);

  const bottomCrackGlow = new THREE.MeshBasicMaterial({
    map: createFeatheredBottomGlowTexture(),
    color: 0xffe2a2,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const bottomSlit = new THREE.Mesh(new THREE.PlaneGeometry(wM * 1.28, 1.45), bottomCrackGlow);
  bottomSlit.rotation.x = -Math.PI / 2;
  bottomSlit.position.set(0, 0.022, 0.72);
  group.add(bottomSlit);

  // 9 Tapered Razor-Sharp Kintsugi-Gold Porcelain Fractures (100% hidden until revealing_cracks!)
  // Automatically anchored to Left Leaf or Right Leaf so glowing fissures stay etched into the doors as they part!
  const crackDefs: Array<{
    points: Array<[number, number]>;
    branch?: Array<[number, number]>;
    crooked?: boolean;
    side: 'L' | 'R';
  }> = [
    {
      side: 'L',
      points: [[0.20, 0.32], [0.36, 0.72], [0.32, 1.08], [0.58, 1.52], [0.54, 1.84], [0.84, 2.18]],
      branch: [[0.32, 1.08], [0.62, 1.20], [0.80, 1.38]],
    },
    // Slot 1: Act 2 crooked, wider warmest-amber embarrassment fracture!
    {
      side: 'L',
      points: [
        [0.86, 0.14],
        [1.06, 0.58],
        [0.82, 1.02],
        [0.68, 1.48],
        [1.12, 1.98],
        [0.92, 2.52],
        [0.84, 3.04],
        [1.10, 3.52],
        [1.00, 3.92],
      ],
      branch: [[1.12, 1.98], [0.76, 2.26], [0.52, 2.18], [0.38, 2.44]],
      crooked: true,
    },
    {
      side: 'R',
      points: [[2.08, 0.38], [1.82, 0.84], [1.88, 1.18], [1.58, 1.64], [1.50, 2.08], [1.26, 2.48]],
      branch: [[1.88, 1.18], [2.10, 1.46], [2.18, 1.72]],
    },
    {
      side: 'L',
      points: [[0.18, 3.52], [0.48, 3.18], [0.44, 2.86], [0.78, 2.60], [0.96, 2.38], [1.10, 2.16]],
      branch: [[0.44, 2.86], [0.32, 2.50], [0.48, 2.22]],
    },
    {
      side: 'R',
      points: [[1.32, 3.98], [1.24, 3.52], [1.40, 3.06], [1.26, 2.58], [1.46, 2.10], [1.30, 1.48], [1.42, 0.90]],
    },
    {
      side: 'R',
      points: [[2.18, 2.74], [1.96, 2.54], [1.86, 2.32], [1.62, 2.62], [1.52, 2.94], [1.34, 3.26]],
      branch: [[1.86, 2.32], [2.04, 1.98], [1.98, 1.72]],
    },
    {
      side: 'R',
      points: [[1.62, 0.16], [1.46, 0.60], [1.60, 0.98], [1.74, 1.32], [1.46, 1.76]],
    },
    {
      side: 'R',
      points: [[2.16, 3.78], [1.88, 3.52], [1.78, 3.22], [1.52, 2.96], [1.28, 2.66]],
    },
    {
      side: 'L',
      points: [[0.14, 2.08], [0.42, 1.92], [0.64, 2.10], [0.84, 1.96], [1.08, 2.02]],
    },
  ];

  const scaleX = wM / 2.33;
  const crackGroups = crackDefs.map((def) => {
    const cg = new THREE.Group();
    cg.visible = false;
    const materials: THREE.MeshStandardMaterial[] = [];

    const mat = new THREE.MeshStandardMaterial({
      color: 0xfff8e6,
      emissive: new THREE.Color(def.crooked ? 0xffa832 : 0xffe49a),
      emissiveIntensity: 0,
      roughness: 0.16,
      transparent: true,
      opacity: 0,
    });
    materials.push(mat);

    // Local X coordinate relative to the anchor hinge (left hinge is at 0, right hinge is at wM)
    const xOrigin = def.side === 'L' ? 0 : wM;

    const addTaperedCrack = (pts: Array<[number, number]>, maxRadius: number) => {
      const segCount = pts.length - 1;
      for (let i = 0; i < segCount; i++) {
        const p0 = new THREE.Vector3(pts[i][0] * scaleX - xOrigin, pts[i][1], 0.152);
        const p1 = new THREE.Vector3(pts[i + 1][0] * scaleX - xOrigin, pts[i + 1][1], 0.152);
        const t0 = i / segCount;
        const t1 = (i + 1) / segCount;
        const w0 = Math.max(0.26, Math.sin(t0 * Math.PI)) * maxRadius;
        const w1 = Math.max(0.22, Math.sin(t1 * Math.PI)) * maxRadius;

        const dir = new THREE.Vector3().subVectors(p1, p0);
        const len = dir.length();
        const mid = new THREE.Vector3().addVectors(p0, p1).multiplyScalar(0.5);
        const cyl = new THREE.Mesh(new THREE.CylinderGeometry(w1, w0, len + 0.012, 6, 1), mat);
        cyl.position.copy(mid);
        cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
        cg.add(cyl);

        // Tiny glowing joint sphere fuses kintsugi crack vertices seamlessly!
        const joint = new THREE.Mesh(new THREE.SphereGeometry(w1 * 1.04, 6, 6), mat);
        joint.position.copy(p1);
        cg.add(joint);
      }
    };

    const baseR = def.crooked ? 0.025 : 0.012;
    addTaperedCrack(def.points, baseR);
    if (def.branch) addTaperedCrack(def.branch, baseR * 0.56);

    if (def.side === 'L') {
      hingeL.add(cg);
    } else {
      hingeR.add(cg);
    }
    return { group: cg, materials, isCrookedSlot: Boolean(def.crooked) };
  });

  const slitLight = new THREE.PointLight(0xffd88c, 0, 12.5, 1.45);
  slitLight.position.set(0, 2.0, -0.5);
  group.add(slitLight);

  return {
    kind: spec.kind,
    group,
    leafA: hingeL,
    leafB: hingeR,
    slitLight,
    doorFrontLight,
    bottomCrackGlow,
    crackGroups,
    baseWidthM: wM,
  };
}

/**
 * Builds the restrained D-015 Cool-Gray Dashed Wireframe Request Box:
 * - Sculpted slate-gray parcel with crossed tape strip & contact AO (blends into cool monochrome yet unmistakable!)
 * - Crisp frosted-silver dashed 3D outline frame + subtle rotating floor dash ring
 * - Clean understated floor trajectory dashes to a restrained corner-bracket drop zone
 */
function buildRequestBoxVisual(
  box: RequestBoxEntity,
  s: number,
  aoTex: THREE.Texture
): RequestBoxVisual {
  const group = new THREE.Group();
  group.position.set(box.pos.x * s, 0, box.pos.y * s);

  const sz = box.heavy ? 0.60 : 0.44;
  const boxH = sz * 0.82;
  const boxD = sz * 0.90;

  const parcelMat = applyRimLighting(
    new THREE.MeshStandardMaterial({
      color: 0x7e8ea2,
      emissive: new THREE.Color(0x3e4d60),
      emissiveIntensity: 0.16,
      roughness: 0.72,
      metalness: 0.06,
    }),
    { color: 0xc8dcf2, power: 2.6, strength: 0.34 }
  );
  const parcel = new THREE.Mesh(new THREE.BoxGeometry(sz, boxH, boxD), parcelMat);
  parcel.position.y = boxH / 2;
  parcel.castShadow = true;
  parcel.receiveShadow = true;
  group.add(parcel);

  // Subtle crossed binding tape strips for tactile parcel realism
  const tapeMat = new THREE.MeshStandardMaterial({ color: 0x5c6a7c, roughness: 0.80 });
  const tapeA = new THREE.Mesh(new THREE.BoxGeometry(sz + 0.008, boxH + 0.008, 0.065), tapeMat);
  tapeA.position.y = boxH / 2;
  const tapeB = new THREE.Mesh(new THREE.BoxGeometry(0.065, boxH + 0.008, boxD + 0.008), tapeMat);
  tapeB.position.y = boxH / 2;
  group.add(tapeA, tapeB);

  addContactAO(group, aoTex, 0, 0, sz + 0.45, boxD + 0.45, 0.62);

  // Crisp frosted-silver 3D dashed wireframe outline (D-015: "冷灰带虚线框小箱")
  const edgesGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(sz + 0.05, boxH + 0.05, boxD + 0.05));
  const wireMat = new THREE.LineDashedMaterial({
    color: 0xd4e2f2,
    dashSize: 0.085,
    gapSize: 0.055,
    transparent: true,
    opacity: 0.88,
  });
  const wireCage = new THREE.LineSegments(edgesGeo, wireMat);
  wireCage.position.y = boxH / 2;
  wireCage.computeLineDistances();
  group.add(wireCage);

  // Subtle rotating dashed floor contour ring
  const ringPts: THREE.Vector3[] = [];
  const r = box.heavy ? 0.72 : 0.54;
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    ringPts.push(new THREE.Vector3(Math.cos(a) * r, 0.022, Math.sin(a) * r));
  }
  const ringGeo = new THREE.BufferGeometry().setFromPoints(ringPts);
  const ringMat = new THREE.LineDashedMaterial({
    color: 0xc2d4e8,
    dashSize: 0.13,
    gapSize: 0.09,
    transparent: true,
    opacity: 0.78,
  });
  const dashedRing = new THREE.LineLoop(ringGeo, ringMat);
  dashedRing.computeLineDistances();
  group.add(dashedRing);

  // Restrained dashed floor trajectory line connecting box to destination
  const trailPts = [
    new THREE.Vector3(box.homePos.x * s, 0.018, box.homePos.y * s),
    new THREE.Vector3(box.dropTarget.x * s, 0.018, box.dropTarget.y * s),
  ];
  const trailGeo = new THREE.BufferGeometry().setFromPoints(trailPts);
  const trailMat = new THREE.LineDashedMaterial({
    color: 0x9bb4cf,
    dashSize: 0.22,
    gapSize: 0.16,
    transparent: true,
    opacity: 0.55,
  });
  const trailLine = new THREE.Line(trailGeo, trailMat);
  trailLine.computeLineDistances();

  const dropMarker = new THREE.Group();
  dropMarker.position.set(box.dropTarget.x * s, 0.02, box.dropTarget.y * s);
  const dropPlate = new THREE.Mesh(
    new THREE.RingGeometry(0.48, 0.56, 32),
    new THREE.MeshBasicMaterial({
      color: 0xb2cae2,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
    })
  );
  dropPlate.rotation.x = -Math.PI / 2;
  dropMarker.add(dropPlate);

  // Whisper-soft low rising silver mist column when box is being carried
  const dropBeaconMat = new THREE.MeshBasicMaterial({
    color: 0x9ab8d8,
    transparent: true,
    opacity: 0.06,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const dropBeacon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.52, 1.15, 20, 1, true),
    dropBeaconMat
  );
  dropBeacon.position.y = 0.58;
  dropMarker.add(dropBeacon);

  return { id: box.id, group, dashedRing, wireMat, trailLine, dropMarker, dropBeaconMat };
}

function buildNodeVisual(
  node: InteractNode,
  s: number,
  aoTex: THREE.Texture,
  animatedEmbers: THREE.ShaderMaterial[]
): NodeVisual {
  const group = new THREE.Group();
  group.position.set(node.pos.x * s, 0, node.pos.y * s);

  const isExit = node.kind === 'act_exit_door';
  const isStage = node.kind === 'act2_stage_zone' || node.kind === 'act1_call_zone';
  const isTutorial = node.kind === 'tutorial_lamp';

  const ringRadius = isStage ? 1.02 : isExit ? 0.72 : 0.68;
  const ringMat = new THREE.MeshBasicMaterial({
    color: isStage ? 0xd92832 : 0xf4cb7c,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: node.active ? 0.42 : 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const ringMesh = new THREE.Mesh(new THREE.RingGeometry(ringRadius - 0.036, ringRadius, 40), ringMat);
  ringMesh.rotation.x = -Math.PI / 2;
  ringMesh.position.y = 0.022;
  group.add(ringMesh);

  const coreMat = new THREE.MeshStandardMaterial({
    color: isTutorial ? 0xffe8ba : 0xeae4d8,
    emissive: new THREE.Color(isStage ? 0xc4222c : 0xf4be60),
    emissiveIntensity: node.active ? (isTutorial ? 0.78 : 0.85) : 0,
    roughness: 0.34,
    side: isTutorial ? THREE.DoubleSide : THREE.FrontSide,
  });

  let pointLight: THREE.PointLight | undefined;
  let doorPivot: THREE.Group | undefined;
  let doorSpillMat: THREE.MeshBasicMaterial | undefined;

  if (isTutorial) {
    // Sculpted Mid-Century Campus Floor Lamp with translucent parchment shade & inner warm filament
    const standMat = applyRimLighting(
      new THREE.MeshStandardMaterial({
        color: 0x383f4c,
        roughness: 0.42,
        metalness: 0.55,
      }),
      { color: 0xffd280, power: 2.8, strength: 0.28 }
    );
    const baseLower = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.045, 24), standMat);
    baseLower.position.y = 0.022;
    const baseUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.05, 20), standMat);
    baseUpper.position.y = 0.065;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.026, 1.38, 12), standMat);
    pole.position.y = 0.76;
    pole.castShadow = true;

    // Tapered open-ended translucent linen drum shade
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.33, 0.38, 24, 1, true), coreMat);
    shade.position.y = 1.48;
    shade.castShadow = true;
    const shadeRingTop = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.012, 8, 24), standMat);
    shadeRingTop.rotation.x = Math.PI / 2;
    shadeRingTop.position.y = 1.67;
    const shadeRingBot = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.012, 8, 24), standMat);
    shadeRingBot.rotation.x = Math.PI / 2;
    shadeRingBot.position.y = 1.29;

    // Glowing inner bulb filament + soft volumetric halo
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 12, 10),
      new THREE.MeshBasicMaterial({ color: 0xfff4d6 })
    );
    bulb.position.y = 1.46;

    const lampHaloMat = createEmberHaloMaterial(0xffc970, 0.44);
    animatedEmbers.push(lampHaloMat);
    const lampHalo = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 1.55), lampHaloMat);
    lampHalo.position.set(0, 1.46, 0.05);

    group.add(baseLower, baseUpper, pole, shade, shadeRingTop, shadeRingBot, bulb, lampHalo);
    addContactAO(group, aoTex, 0, 0, 0.85, 0.85, 0.62);

    pointLight = new THREE.PointLight(0xffcb74, 1.5, 10.5, 1.5);
    pointLight.position.set(0, 1.42, 0);
    group.add(pointLight);
  } else if (node.kind === 'act1_opt' || node.kind === 'act2_opt') {
    // Small sculpted café/classroom side stool with folded note paper
    const stoolTop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.04, 18),
      new THREE.MeshStandardMaterial({ color: 0x454e5d, roughness: 0.68 })
    );
    stoolTop.position.y = 0.72;
    stoolTop.castShadow = true;
    const stoolStem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.045, 0.70, 10),
      new THREE.MeshStandardMaterial({ color: 0x242934, roughness: 0.5, metalness: 0.45 })
    );
    stoolStem.position.y = 0.35;
    const stoolBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.21, 0.035, 16),
      new THREE.MeshStandardMaterial({ color: 0x242934, roughness: 0.5, metalness: 0.45 })
    );
    stoolBase.position.y = 0.018;
    const note = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.025, 0.20), coreMat);
    note.position.y = 0.755;
    note.rotation.y = 0.22;
    group.add(stoolTop, stoolStem, stoolBase, note);
    addContactAO(group, aoTex, 0, 0, 0.72, 0.72, 0.58);
  } else if (isExit) {
    const doorRoot = new THREE.Group();
    const isEastWallDoor = node.id === 'act4a_exit';
    if (isEastWallDoor) {
      doorRoot.rotation.y = -Math.PI / 2;
      doorRoot.position.x = 0.55;
    } else {
      doorRoot.position.z = -0.22;
    }

    const dW = 1.38;
    const dH = 2.62;
    const frameMat = applyRimLighting(
      new THREE.MeshStandardMaterial({ color: 0x566070, roughness: 0.54, metalness: 0.18 }),
      { color: 0xcad9ee, power: 2.8, strength: 0.28 }
    );
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x323946, roughness: 0.68 });

    const jambL = new THREE.Mesh(new THREE.BoxGeometry(0.16, dH + 0.16, 0.32), frameMat);
    jambL.position.set(-dW / 2 - 0.08, (dH + 0.16) / 2, 0);
    const jambR = new THREE.Mesh(new THREE.BoxGeometry(0.16, dH + 0.16, 0.32), frameMat);
    jambR.position.set(dW / 2 + 0.08, (dH + 0.16) / 2, 0);
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(dW + 0.34, 0.18, 0.34), frameMat);
    lintel.position.set(0, dH + 0.09, 0);
    doorRoot.add(jambL, jambR, lintel);

    const backing = new THREE.Mesh(new THREE.PlaneGeometry(dW, dH), coreMat);
    backing.position.set(0, dH / 2, -0.06);
    doorRoot.add(backing);

    doorPivot = new THREE.Group();
    doorPivot.position.set(-dW / 2, 0, 0.04);
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(dW, dH, 0.09), leafMat);
    leaf.position.set(dW / 2, dH / 2, 0);
    leaf.castShadow = true;
    // Recessed wooden door panel detail
    const leafPanel = new THREE.Mesh(
      new THREE.BoxGeometry(dW * 0.72, dH * 0.74, 0.02),
      new THREE.MeshStandardMaterial({ color: 0x242a34, roughness: 0.76 })
    );
    leafPanel.position.set(dW / 2, dH * 0.52, 0.048);
    const knob = new THREE.Mesh(
      new THREE.SphereGeometry(0.042, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0xbac4d4, roughness: 0.32, metalness: 0.68 })
    );
    knob.position.set(dW - 0.15, 1.08, 0.075);
    doorPivot.add(leaf, leafPanel, knob);
    doorRoot.add(doorPivot);

    doorSpillMat = new THREE.MeshBasicMaterial({
      map: createFeatheredBottomGlowTexture(),
      color: 0xffdf96,
      transparent: true,
      opacity: node.active ? 0.74 : 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const spill = new THREE.Mesh(new THREE.PlaneGeometry(dW * 1.6, 3.2), doorSpillMat);
    spill.rotation.x = -Math.PI / 2;
    spill.position.set(0, 0.022, 1.60);
    doorRoot.add(spill);

    group.add(doorRoot);

    pointLight = new THREE.PointLight(0xffd280, node.active ? 3.2 : 0, 8.8, 1.5);
    pointLight.position.set(0, 1.45, isEastWallDoor ? 0 : 0.72);
    group.add(pointLight);
  }

  return { id: node.id, group, ringMesh, ringMat, coreMat, pointLight, doorPivot, doorSpillMat };
}
