import * as THREE from 'three';
import type { LevelBlueprint } from '../core/levels';
import type { ArchProp, InteractNode, RequestBoxEntity } from '../core/types';
import { createSunbeamMaterial } from './Shaders';

export interface SceneTexturePack {
  mistVista: THREE.CanvasTexture;
  graphiteFloor: THREE.CanvasTexture;
  woodGrainMono: THREE.CanvasTexture;
  monolithSlate: THREE.CanvasTexture;
  coldTileFloor: THREE.CanvasTexture;
  chalkboard: THREE.CanvasTexture;
  plasterWall: THREE.CanvasTexture;
}

/**
 * Generates crisp, high-contrast monochrome architectural textures (GDD Direction:
 * "极简黑白灰高对比建筑剪影 + 鲜红视线光锥 + 暖黄/微白主角微光").
 * Zero muddy brown/orange color noise — every surface serves spatial silhouette clarity.
 */
export function loadSceneTexturePack(): SceneTexturePack {
  // 1. Dark Graphite Architectural Terrazzo Floor (#21252c with fine mineral grain & subtle grid seams)
  const floorCanvas = document.createElement('canvas');
  floorCanvas.width = 512;
  floorCanvas.height = 512;
  const fCtx = floorCanvas.getContext('2d');
  if (fCtx) {
    fCtx.fillStyle = '#2d323c';
    fCtx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 11000; i++) {
      const v = 34 + Math.floor(Math.random() * 28);
      fCtx.fillStyle = `rgba(${v}, ${v + 2}, ${v + 5}, 0.30)`;
      fCtx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
    }
    fCtx.strokeStyle = 'rgba(14, 16, 21, 0.55)';
    fCtx.lineWidth = 1.5;
    for (let p = 0; p <= 512; p += 128) {
      fCtx.beginPath();
      fCtx.moveTo(p, 0);
      fCtx.lineTo(p, 512);
      fCtx.stroke();
      fCtx.beginPath();
      fCtx.moveTo(0, p);
      fCtx.lineTo(512, p);
      fCtx.stroke();
    }
  }
  const graphiteFloor = new THREE.CanvasTexture(floorCanvas);
  graphiteFloor.wrapS = THREE.RepeatWrapping;
  graphiteFloor.wrapT = THREE.RepeatWrapping;
  graphiteFloor.colorSpace = THREE.SRGBColorSpace;

  // 2. Brushed Dark Charcoal-Ash Wood Grain (for monochrome desks, benches, classroom floors)
  const woodCanvas = document.createElement('canvas');
  woodCanvas.width = 512;
  woodCanvas.height = 512;
  const wdCtx = woodCanvas.getContext('2d');
  if (wdCtx) {
    wdCtx.fillStyle = '#343944';
    wdCtx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 420; i++) {
      const y = Math.random() * 512;
      const v = 44 + Math.floor(Math.random() * 24);
      wdCtx.fillStyle = `rgba(${v}, ${v + 2}, ${v + 5}, 0.22)`;
      wdCtx.fillRect(0, y, 512, 1 + Math.random() * 2.5);
    }
    wdCtx.strokeStyle = 'rgba(15, 17, 22, 0.42)';
    wdCtx.lineWidth = 1;
    for (let y = 0; y <= 512; y += 64) {
      wdCtx.beginPath();
      wdCtx.moveTo(0, y);
      wdCtx.lineTo(512, y);
      wdCtx.stroke();
    }
  }
  const woodGrainMono = new THREE.CanvasTexture(woodCanvas);
  woodGrainMono.wrapS = THREE.RepeatWrapping;
  woodGrainMono.wrapT = THREE.RepeatWrapping;
  woodGrainMono.colorSpace = THREE.SRGBColorSpace;

  // 3. Weathered Dark Basalt / Slate Monolith Texture (for Act 4B Final Door & Epilogue Door)
  const slateCanvas = document.createElement('canvas');
  slateCanvas.width = 512;
  slateCanvas.height = 512;
  const sCtx = slateCanvas.getContext('2d');
  if (sCtx) {
    sCtx.fillStyle = '#252932';
    sCtx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 900; i++) {
      const x = Math.random() * 512;
      const v = 32 + Math.floor(Math.random() * 28);
      sCtx.fillStyle = `rgba(${v}, ${v + 3}, ${v + 8}, 0.24)`;
      sCtx.fillRect(x, Math.random() * 512, 1.5, 18 + Math.random() * 44);
    }
  }
  const monolithSlate = new THREE.CanvasTexture(slateCanvas);
  monolithSlate.wrapS = THREE.RepeatWrapping;
  monolithSlate.wrapT = THREE.RepeatWrapping;
  monolithSlate.colorSpace = THREE.SRGBColorSpace;

  // 4. Misty Silver-Gray Overcast Exterior Vista (poetic monochrome silhouette outside windows & archways)
  const mistCanvas = document.createElement('canvas');
  mistCanvas.width = 512;
  mistCanvas.height = 256;
  const mCtx = mistCanvas.getContext('2d');
  if (mCtx) {
    const grad = mCtx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0.0, '#78808d');
    grad.addColorStop(0.55, '#b8c0cc');
    grad.addColorStop(0.82, '#d8dee8');
    grad.addColorStop(1.0, '#6e7682');
    mCtx.fillStyle = grad;
    mCtx.fillRect(0, 0, 512, 256);

    // Subtle distant campus roofline silhouette in soft mist
    mCtx.fillStyle = 'rgba(42, 47, 56, 0.55)';
    mCtx.fillRect(0, 188, 512, 68);
    mCtx.fillRect(42, 162, 88, 30);
    mCtx.fillRect(195, 154, 118, 38);
    mCtx.fillRect(368, 168, 96, 24);
  }
  const mistVista = new THREE.CanvasTexture(mistCanvas);
  mistVista.colorSpace = THREE.SRGBColorSpace;

  // 5. Sterile Cold-White Tile Floor for Act 3 Cold Room (D-017)
  const coldCanvas = document.createElement('canvas');
  coldCanvas.width = 512;
  coldCanvas.height = 512;
  const cCtx = coldCanvas.getContext('2d');
  if (cCtx) {
    cCtx.fillStyle = '#d7e0ea';
    cCtx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 6500; i++) {
      const v = 204 + Math.floor(Math.random() * 26);
      cCtx.fillStyle = `rgba(${v}, ${v + 4}, ${v + 10}, 0.25)`;
      cCtx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
    }
    cCtx.strokeStyle = 'rgba(132, 148, 166, 0.30)';
    cCtx.lineWidth = 1.5;
    for (let p = 0; p <= 512; p += 128) {
      cCtx.beginPath();
      cCtx.moveTo(p, 0);
      cCtx.lineTo(p, 512);
      cCtx.stroke();
      cCtx.beginPath();
      cCtx.moveTo(0, p);
      cCtx.lineTo(512, p);
      cCtx.stroke();
    }
  }
  const coldTileFloor = new THREE.CanvasTexture(coldCanvas);
  coldTileFloor.wrapS = THREE.RepeatWrapping;
  coldTileFloor.wrapT = THREE.RepeatWrapping;
  coldTileFloor.colorSpace = THREE.SRGBColorSpace;

  // 6. Monochrome Charcoal Classroom Chalkboard with faint chalk strokes
  const boardCanvas = document.createElement('canvas');
  boardCanvas.width = 512;
  boardCanvas.height = 256;
  const bCtx = boardCanvas.getContext('2d');
  if (bCtx) {
    bCtx.fillStyle = '#181b20';
    bCtx.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 40; i++) {
      const rx = 40 + Math.random() * 432;
      const ry = 35 + Math.random() * 185;
      const grad = bCtx.createRadialGradient(rx, ry, 4, rx, ry, 45 + Math.random() * 45);
      grad.addColorStop(0, 'rgba(226, 230, 236, 0.06)');
      grad.addColorStop(1, 'rgba(226, 230, 236, 0)');
      bCtx.fillStyle = grad;
      bCtx.fillRect(rx - 90, ry - 90, 180, 180);
    }
    bCtx.strokeStyle = 'rgba(228, 232, 238, 0.32)';
    bCtx.lineWidth = 1.6;
    for (let row = 0; row < 4; row++) {
      let x = 55;
      const y = 62 + row * 38;
      bCtx.beginPath();
      bCtx.moveTo(x, y);
      while (x < 340 + (row % 2) * 80) {
        x += 12 + Math.random() * 18;
        bCtx.lineTo(x, y + (Math.random() - 0.5) * 6);
      }
      bCtx.stroke();
    }
  }
  const chalkboard = new THREE.CanvasTexture(boardCanvas);
  chalkboard.colorSpace = THREE.SRGBColorSpace;

  // 7. Matte Architectural Charcoal-Slate Wall Plaster
  const wallCanvas = document.createElement('canvas');
  wallCanvas.width = 256;
  wallCanvas.height = 256;
  const wCtx = wallCanvas.getContext('2d');
  if (wCtx) {
    wCtx.fillStyle = '#4a505c';
    wCtx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 6000; i++) {
      const v = 64 + Math.floor(Math.random() * 28);
      wCtx.fillStyle = `rgba(${v}, ${v + 2}, ${v + 5}, 0.24)`;
      wCtx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
    }
  }
  const plasterWall = new THREE.CanvasTexture(wallCanvas);
  plasterWall.wrapS = THREE.RepeatWrapping;
  plasterWall.wrapT = THREE.RepeatWrapping;
  plasterWall.colorSpace = THREE.SRGBColorSpace;

  return {
    mistVista,
    graphiteFloor,
    woodGrainMono,
    monolithSlate,
    coldTileFloor,
    chalkboard,
    plasterWall,
  };
}

function createBokehDustTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
    grad.addColorStop(0.0, 'rgba(244, 246, 250, 0.95)');
    grad.addColorStop(0.35, 'rgba(220, 226, 236, 0.45)');
    grad.addColorStop(0.75, 'rgba(200, 208, 220, 0.12)');
    grad.addColorStop(1.0, 'rgba(200, 208, 220, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFeatheredBottomGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const gradY = ctx.createLinearGradient(0, 0, 0, 128);
    gradY.addColorStop(0.0, 'rgba(255, 228, 160, 0.95)');
    gradY.addColorStop(0.28, 'rgba(255, 208, 122, 0.44)');
    gradY.addColorStop(0.7, 'rgba(255, 192, 98, 0.10)');
    gradY.addColorStop(1.0, 'rgba(255, 192, 98, 0.0)');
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
    gradX.addColorStop(0.0, 'rgba(218, 226, 238, 0.36)');
    gradX.addColorStop(0.48, 'rgba(196, 206, 222, 0.16)');
    gradX.addColorStop(0.85, 'rgba(180, 190, 208, 0.04)');
    gradX.addColorStop(1.0, 'rgba(180, 190, 208, 0.0)');
    ctx.fillStyle = gradX;
    ctx.fillRect(0, 0, 256, 256);

    // Crisp monochrome window mullion shadow crossbars on floor!
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgba(0, 0, 0, 0.68)';
    ctx.fillRect(0, 120, 256, 14);
    ctx.fillRect(108, 0, 12, 256);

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
    gradX.addColorStop(0.0, 'rgba(255, 222, 146, 0.94)');
    gradX.addColorStop(0.35, 'rgba(255, 210, 124, 0.48)');
    gradX.addColorStop(0.75, 'rgba(255, 198, 108, 0.14)');
    gradX.addColorStop(1.0, 'rgba(255, 198, 108, 0.0)');
    ctx.fillStyle = gradX;
    ctx.fillRect(0, 0, 256, 128);

    ctx.globalCompositeOperation = 'destination-in';
    const gradY = ctx.createLinearGradient(0, 0, 0, 128);
    gradY.addColorStop(0.0, 'rgba(0,0,0,0)');
    gradY.addColorStop(0.22, 'rgba(0,0,0,1)');
    gradY.addColorStop(0.78, 'rgba(0,0,0,1)');
    gradY.addColorStop(1.0, 'rgba(0,0,0,0)');
    ctx.fillStyle = gradY;
    ctx.fillRect(0, 0, 256, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export interface DynamicDoorHandles {
  kind: 'narrowing_opportunity' | 'cold_closing' | 'finale_monument';
  group: THREE.Group;
  leafA: THREE.Object3D;
  leafB?: THREE.Object3D;
  slitGlow?: THREE.Mesh;
  slitLight?: THREE.PointLight;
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
  guideMeshes: THREE.Mesh[];
  dynamicDoor: DynamicDoorHandles | null;
  boxVisuals: Map<string, RequestBoxVisual>;
  nodeVisuals: Map<string, NodeVisual>;
}

/**
 * Builds high-contrast monochrome architectural spaces (GDD Direction):
 * - Dark graphite floors + charcoal walls + crisp pale-ash architectural cap silhouettes
 * - Pale silver-white window shafts & mullion floor shadows (never competing with red/gold!)
 * - Cool-gray dashed-wireframe Request Boxes (D-015: "冷灰带虚线框小箱 = 求助请求")
 * - Warm-gold threshold guides & narrowing Opportunity Door slit
 * - Sculpted dark basalt Monumental Door with 9 tapered kintsugi porcelain fissures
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
  const guideMeshes: THREE.Mesh[] = [];

  // 1. Monochrome High-Contrast Floor
  const floorW = (level.bounds.w + 260) * s;
  const floorH = (level.bounds.h + 260) * s;
  const baseFloorTex = isCold
    ? textures.coldTileFloor
    : level.actId === 'act1a' || isParty
      ? textures.woodGrainMono
      : textures.graphiteFloor;
  const floorTex = baseFloorTex.clone();
  floorTex.needsUpdate = true;
  floorTex.repeat.set(Math.max(3, floorW / 2.6), Math.max(3, floorH / 2.6));

  const floorGeo = new THREE.PlaneGeometry(floorW, floorH);
  floorGeo.rotateX(-Math.PI / 2);
  const floorMat = new THREE.MeshStandardMaterial({
    map: floorTex,
    color: isCold ? 0xeef4fa : 0xb8bec8,
    roughness: isCold ? 0.44 : 0.80,
    metalness: isCold ? 0.08 : 0.05,
  });
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.position.set(
    (level.bounds.x + level.bounds.w / 2) * s,
    0,
    (level.bounds.y + level.bounds.h / 2) * s
  );
  floorMesh.receiveShadow = true;
  root.add(floorMesh);

  // 2. Sculpted Monochrome Architectural Materials (crisp top silhouette caps!)
  const wallMat = new THREE.MeshStandardMaterial({
    map: isCold ? null : textures.plasterWall,
    color: isCold ? 0xd8e2ee : 0x6e7582,
    emissive: isCold ? new THREE.Color(0xc8dcf0) : new THREE.Color(0x000000),
    emissiveIntensity: isCold ? 0.05 : 0,
    roughness: isCold ? 0.60 : 0.84,
    metalness: 0.04,
  });
  // High-contrast pale-ash architectural top cap so every wall & cover pillar reads like a crisp blueprint!
  const wallCapMat = new THREE.MeshStandardMaterial({
    color: isCold ? 0xf2f7fc : 0xb2bac6,
    roughness: 0.52,
    metalness: 0.08,
  });
  // Monochrome charcoal-slate desk/furniture surface with subtle silver rim
  const woodMat = new THREE.MeshStandardMaterial({
    map: textures.woodGrainMono,
    color: isCold ? 0xe5edf5 : 0x7c8492,
    roughness: 0.68,
    metalness: 0.06,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: isCold ? 0x8d9cad : 0x1c2028,
    roughness: 0.54,
    metalness: 0.26,
  });

  // 3. Build Architectural Walls, Cover Desks, Pillars & Monochrome Window Vistas
  for (const prop of level.props) {
    const isCutawaySouth = prop.id.endsWith('_south') && level.actId !== 'act3_cold';

    if (prop.kind === 'window_wall' && !isCold) {
      buildWindowWallWithVista(
        prop,
        s,
        root,
        wallMat,
        darkMetalMat,
        textures.mistVista,
        curtains,
        sunbeamMats,
        0xd6dde8,
        level.actId === 'act4b' ? 0.14 : 0.18
      );
    } else {
      buildPropMesh(prop, s, root, {
        wallMat,
        wallCapMat,
        woodMat,
        darkMetalMat,
        isCold,
        cutawayHeight: isCutawaySouth ? 0.28 : undefined,
      });
    }
  }

  // 4. Scene-Specific Monochrome Architectural Storytelling Details
  if (level.actId === 'act1a' || level.actId === 'act1b') {
    const boardZ = (level.bounds.y + 4) * s;
    const boardFrame = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.55, 0.12), darkMetalMat);
    boardFrame.position.set(0, 1.95, boardZ);
    root.add(boardFrame);

    const boardFace = new THREE.Mesh(
      new THREE.PlaneGeometry(4.92, 1.32),
      new THREE.MeshStandardMaterial({ map: textures.chalkboard, roughness: 0.88 })
    );
    boardFace.position.set(0, 1.95, boardZ + 0.07);
    root.add(boardFace);

    const tray = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.06, 0.18), wallCapMat);
    tray.position.set(0, 1.24, boardZ + 0.12);
    root.add(tray);

    // Pale silver-white window fill across classroom
    const classroomFill = new THREE.PointLight(0xdce3ee, 1.8, 16, 1.45);
    classroomFill.position.set(-2.6, 3.0, 0.6);
    root.add(classroomFill);

    // Pale monochrome notebooks on desks
    for (const p of level.props) {
      if (p.kind === 'desk' || p.kind === 'bench') {
        const cx = (p.rect.x + p.rect.w * 0.42) * s;
        const cz = (p.rect.y + p.rect.h * 0.5) * s;
        const book = new THREE.Mesh(
          new THREE.BoxGeometry(0.28, 0.025, 0.21),
          new THREE.MeshStandardMaterial({ color: 0xcfd4dc, roughness: 0.82 })
        );
        book.position.set(cx, p.height + 0.015, cz);
        book.rotation.y = ((cx * 1.7) % 0.4) - 0.2;
        root.add(book);
      }
    }
  }

  // Act 2 Party Lounge: tiny monochrome silver-white fairy bulbs overhead + cool window rim on TA
  if (isParty) {
    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0xe6ebf2,
      emissive: new THREE.Color(0xcad2e0),
      emissiveIntensity: 1.45,
    });
    const cordMat = new THREE.LineBasicMaterial({ color: 0x242830 });

    const strands: Array<[THREE.Vector3, THREE.Vector3]> = [
      [new THREE.Vector3(-7.4, 3.55, -5.25), new THREE.Vector3(7.4, 3.55, -4.65)],
      [new THREE.Vector3(-7.4, 3.65, -2.55), new THREE.Vector3(7.4, 3.65, -2.15)],
    ];
    for (const [start, end] of strands) {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        const p = new THREE.Vector3().lerpVectors(start, end, t);
        p.y -= Math.sin(t * Math.PI) * 0.38;
        pts.push(p);
        if (i > 0 && i < 14 && i % 2 === 0) {
          const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), bulbMat);
          bulb.position.copy(p).add(new THREE.Vector3(0, -0.05, 0));
          root.add(bulb);
        }
      }
      root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), cordMat));
    }

    const loungeFill = new THREE.PointLight(0xd4dce8, 1.9, 16, 1.45);
    loungeFill.position.set(0, 3.6, -1.8);
    root.add(loungeFill);

    // Subtle pale moonlight shaft illuminating TA by the west window so the Act 2 glance reads crystal-clear!
    const taWindowLight = new THREE.PointLight(0xd8e2f0, 1.65, 8.5, 1.5);
    taWindowLight.position.set(-5.6, 2.4, -2.4);
    root.add(taWindowLight);
  }

  // Act 3 Campus Corridor: monochrome steel lockers + framed misty transom windows
  if (level.actId === 'act3') {
    const lockerMat = new THREE.MeshStandardMaterial({ color: 0x3b414d, roughness: 0.58, metalness: 0.25 });
    for (let i = 0; i < 5; i++) {
      const locker = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.9, 0.42), lockerMat);
      locker.position.set(-8.2 + i * 0.84, 0.95, -3.22);
      locker.castShadow = true;
      locker.receiveShadow = true;
      root.add(locker);
    }

    const transomSky = new THREE.Mesh(
      new THREE.PlaneGeometry(21.5, 1.05),
      new THREE.MeshBasicMaterial({ map: textures.mistVista })
    );
    transomSky.position.set(-0.5, 2.75, -3.52);
    root.add(transomSky);

    const transomRailTop = new THREE.Mesh(new THREE.BoxGeometry(22.5, 0.14, 0.14), darkMetalMat);
    transomRailTop.position.set(-0.5, 3.28, -3.48);
    const transomRailBot = new THREE.Mesh(new THREE.BoxGeometry(22.5, 0.12, 0.14), darkMetalMat);
    transomRailBot.position.set(-0.5, 2.22, -3.48);
    root.add(transomRailTop, transomRailBot);
    for (let mx = -10.5; mx <= 9.5; mx += 2.5) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.08, 0.12), darkMetalMat);
      bar.position.set(mx, 2.75, -3.47);
      root.add(bar);
    }

    const corridorFill = new THREE.PointLight(0xd8dfe9, 1.95, 18, 1.4);
    corridorFill.position.set(-0.2, 3.2, 0.5);
    root.add(corridorFill);
  }

  // Act 3 Cold Room (D-017): stark cold fluorescent tube + dark monochrome corridor outside south door!
  if (isCold) {
    const barMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: new THREE.Color(0xdcf0ff),
      emissiveIntensity: 1.5,
    });
    const bar1 = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.06, 0.18), barMat);
    bar1.position.set(0, 2.32, -3.78);
    root.add(bar1);

    const outsideFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(12, 6),
      new THREE.MeshStandardMaterial({
        map: textures.graphiteFloor,
        color: 0x484e58,
        roughness: 0.88,
      })
    );
    outsideFloor.rotation.x = -Math.PI / 2;
    outsideFloor.position.set(0, 0.008, 6.8);
    root.add(outsideFloor);
  }

  // Act 4A Graduation Corridor: luminous silver-mist archway framing TA in crisp silhouette!
  if (level.actId === 'act4a') {
    const archSky = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 5.8),
      new THREE.MeshBasicMaterial({ map: textures.mistVista })
    );
    archSky.position.set(0, 2.2, -8.2);
    root.add(archSky);

    // Feathered silver mist floor backlight pouring organically from the north archway behind TA!
    const archFloorGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8, 5.6),
      new THREE.MeshBasicMaterial({
        map: createFeatheredBottomGlowTexture(),
        color: 0xbac6d8,
        transparent: true,
        opacity: 0.36,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    archFloorGlow.rotation.x = -Math.PI / 2;
    archFloorGlow.position.set(0, 0.018, -4.6);
    root.add(archFloorGlow);

    const duskSpill = new THREE.PointLight(0xdce4f0, 2.8, 15, 1.4);
    duskSpill.position.set(0, 2.8, -5.4);
    root.add(duskSpill);

    const midHallFill = new THREE.PointLight(0xc8d0dc, 1.85, 14, 1.45);
    midHallFill.position.set(-1.5, 2.8, 1.0);
    root.add(midHallFill);
  }

  // Act 4B Arena & Epilogue silver-ash architectural skylight
  if (level.actId === 'act4b') {
    const arenaSkylight = new THREE.PointLight(0xd2dae6, 2.2, 18, 1.4);
    arenaSkylight.position.set(-2.0, 4.2, 0.2);
    root.add(arenaSkylight);

    const epiMistLight = new THREE.PointLight(0xdce4f0, 3.0, 17, 1.3);
    epiMistLight.position.set(-0.6, 3.4, -10.5);
    root.add(epiMistLight);
  }

  // 5. Crisp Threshold Floor Guides (Warm Gold = Protagonist's Door; Cool Frosted Silver = Request Box Path)
  for (const g of level.guides) {
    const dx = (g.to.x - g.from.x) * s;
    const dz = (g.to.y - g.from.y) * s;
    const len = Math.hypot(dx, dz);
    if (len < 0.05) continue;
    const stripGeo = new THREE.PlaneGeometry(len, g.color === 'warm' ? 0.055 : 0.045);
    stripGeo.rotateX(-Math.PI / 2);
    const stripMat = new THREE.MeshBasicMaterial({
      color: g.color === 'warm' ? 0xf7d588 : 0xb4c6dc,
      transparent: true,
      opacity: (g.opacity ?? 0.30) * 0.72,
      depthWrite: false,
    });
    const strip = new THREE.Mesh(stripGeo, stripMat);
    strip.position.set(((g.from.x + g.to.x) * 0.5) * s, 0.015, ((g.from.y + g.to.y) * 0.5) * s);
    strip.rotation.y = -Math.atan2(dz, dx);
    root.add(strip);
    guideMeshes.push(strip);
  }

  // 6. Dynamic Doors (Narrowing Opportunity Door / Frosted-Glass Cold Door / Sculpted Basalt Monumental Door)
  let dynamicDoor: DynamicDoorHandles | null = null;
  if (level.dynamicDoor) {
    dynamicDoor = buildDynamicDoor(level.dynamicDoor, s, textures);
    root.add(dynamicDoor.group);
  }

  // 7. Distant Next Larger Dark Door at far end of Epilogue Corridor (D-013)
  if (level.epilogueFarDoor) {
    const fd = level.epilogueFarDoor;
    const farGroup = new THREE.Group();
    farGroup.position.set(fd.x * s, 0, fd.y * s);
    const w = fd.width * s;
    const h = 4.25;

    const frameMat = new THREE.MeshStandardMaterial({ color: 0x8a93a4, roughness: 0.52 });
    const monolithMat = new THREE.MeshStandardMaterial({
      map: textures.plasterWall,
      color: 0x363d48,
      roughness: 0.64,
      metalness: 0.16,
    });

    const lintel = new THREE.Mesh(new THREE.BoxGeometry(w + 0.68, 0.42, 0.58), frameMat);
    lintel.position.set(0, h + 0.18, 0);
    farGroup.add(lintel);

    const jambL = new THREE.Mesh(new THREE.BoxGeometry(0.34, h, 0.54), frameMat);
    jambL.position.set(-w / 2 - 0.17, h / 2, 0);
    farGroup.add(jambL);

    const jambR = new THREE.Mesh(new THREE.BoxGeometry(0.34, h, 0.54), frameMat);
    jambR.position.set(w / 2 + 0.17, h / 2, 0);
    farGroup.add(jambR);

    const monolith = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.28), monolithMat);
    monolith.position.set(0, h / 2, 0);
    monolith.castShadow = true;
    monolith.receiveShadow = true;
    farGroup.add(monolith);

    const centerSeam = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, h - 0.14, 0.33),
      new THREE.MeshBasicMaterial({ color: 0x768092, transparent: true, opacity: 0.55 })
    );
    centerSeam.position.set(0, h / 2, 0.01);
    farGroup.add(centerSeam);

    const rim = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.72, 0.07, 0.60),
      new THREE.MeshBasicMaterial({ color: 0xdce4f0, transparent: true, opacity: 0.88 })
    );
    rim.position.set(0, h + 0.40, 0.04);
    farGroup.add(rim);

    const farDoorGlow = new THREE.PointLight(0xdce4f0, 3.8, 14.5, 1.35);
    farDoorGlow.position.set(0, 2.8, 3.4);
    farGroup.add(farDoorGlow);

    root.add(farGroup);
  }

  // 8. Cool-Gray Dashed Wireframe Request Boxes ("冷灰带虚线框小箱 = 求助请求", D-015)
  const boxVisuals = new Map<string, RequestBoxVisual>();
  for (const box of level.boxes) {
    const bv = buildRequestBoxVisual(box, s);
    root.add(bv.group);
    root.add(bv.trailLine);
    root.add(bv.dropMarker);
    boxVisuals.set(box.id, bv);
  }

  // 9. Interactive Nodes
  const nodeVisuals = new Map<string, NodeVisual>();
  for (const node of level.nodes) {
    const nv = buildNodeVisual(node, s);
    root.add(nv.group);
    nodeVisuals.set(node.id, nv);
  }

  // 10. Subtle Monochrome Bokeh Air Motes (delicate & restrained so screen never looks noisy)
  const dustCount = 130;
  const positions = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    positions[i * 3] = (level.bounds.x + Math.random() * level.bounds.w) * s;
    positions[i * 3 + 1] = 0.25 + Math.random() * 2.6;
    positions[i * 3 + 2] = (level.bounds.y + Math.random() * level.bounds.h) * s;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const dustMat = new THREE.PointsMaterial({
    color: 0xdde3ec,
    map: createBokehDustTexture(),
    size: 0.085,
    transparent: true,
    opacity: isCold ? 0.14 : 0.26,
    alphaTest: 0.01,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  root.add(dustPoints);

  return { root, dustPoints, curtains, sunbeamMats, guideMeshes, dynamicDoor, boxVisuals, nodeVisuals };
}

function buildWindowWallWithVista(
  prop: ArchProp,
  s: number,
  root: THREE.Group,
  wallMat: THREE.MeshStandardMaterial,
  mullionMat: THREE.MeshStandardMaterial,
  skyTex: THREE.Texture,
  curtains: THREE.Mesh[],
  sunbeamMats: THREE.ShaderMaterial[],
  beamColorHex: number,
  beamOpacity: number
): void {
  const w = prop.rect.w * s;
  const d = prop.rect.h * s;
  const h = Math.max(3.1, prop.height + 0.4);
  const cx = (prop.rect.x + prop.rect.w / 2) * s;
  const cz = (prop.rect.y + prop.rect.h / 2) * s;

  const lower = new THREE.Mesh(new THREE.BoxGeometry(w, 0.95, d), wallMat);
  lower.position.set(cx, 0.475, cz);
  lower.castShadow = false;
  lower.receiveShadow = true;
  root.add(lower);

  const sill = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.08, 0.06, d + 0.06),
    new THREE.MeshStandardMaterial({ color: 0xa6aebc, roughness: 0.56 })
  );
  sill.position.set(cx, 0.98, cz);
  root.add(sill);

  const upperH = Math.max(0.35, h - 2.75);
  const upper = new THREE.Mesh(new THREE.BoxGeometry(w, upperH, d), wallMat);
  upper.position.set(cx, 2.75 + upperH / 2, cz);
  upper.castShadow = false;
  root.add(upper);

  const spanCount = Math.max(2, Math.floor(d / 2.4));
  const stepZ = d / spanCount;
  const zStart = prop.rect.y * s;

  const curtainMat = new THREE.MeshStandardMaterial({
    color: 0xdce2ec,
    roughness: 0.9,
    transparent: true,
    opacity: 0.44,
    side: THREE.DoubleSide,
  });

  const floorPatchTex = createFloorWindowLightTexture();
  const floorPatchMat = new THREE.MeshBasicMaterial({
    map: floorPatchTex,
    transparent: true,
    opacity: 0.48,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  for (let i = 0; i <= spanCount; i++) {
    const mz = zStart + i * stepZ;
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, 1.82, 0.09), mullionMat);
    mullion.position.set(cx, 1.88, mz);
    mullion.castShadow = true;
    root.add(mullion);

    if (i < spanCount) {
      const curtain = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 1.72, 2, 4), curtainMat);
      curtain.position.set(cx + w / 2 + 0.07, 1.86, mz + 0.30);
      curtain.rotation.y = Math.PI / 2;
      curtain.userData.phase = i * 1.3;
      root.add(curtain);
      curtains.push(curtain);

      if (i % 2 === 0) {
        const beamMat = createSunbeamMaterial(beamColorHex, beamOpacity);
        sunbeamMats.push(beamMat);
        const beamPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 5.2), beamMat);
        beamPlane.position.set(cx + w / 2 + 2.1, 1.32, mz + stepZ * 0.5);
        beamPlane.rotation.order = 'YXZ';
        beamPlane.rotation.y = Math.PI / 2;
        beamPlane.rotation.x = -Math.PI * 0.34;
        root.add(beamPlane);

        const sunPatch = new THREE.Mesh(
          new THREE.PlaneGeometry(4.4, Math.min(2.5, stepZ * 0.9)),
          floorPatchMat
        );
        sunPatch.rotation.x = -Math.PI / 2;
        sunPatch.position.set(cx + w / 2 + 2.35, 0.016, mz + stepZ * 0.52);
        root.add(sunPatch);
      }
    }
  }

  const skyPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(d, 4.4),
    new THREE.MeshBasicMaterial({ map: skyTex })
  );
  skyPanel.position.set(cx - w / 2 - 1.3, 2.2, cz);
  skyPanel.rotation.y = Math.PI / 2;
  root.add(skyPanel);
}

function buildPropMesh(
  prop: ArchProp,
  s: number,
  root: THREE.Group,
  mats: {
    wallMat: THREE.MeshStandardMaterial;
    wallCapMat: THREE.MeshStandardMaterial;
    woodMat: THREE.MeshStandardMaterial;
    darkMetalMat: THREE.MeshStandardMaterial;
    isCold: boolean;
    cutawayHeight?: number;
  }
): void {
  const w = prop.rect.w * s;
  const d = prop.rect.h * s;
  const h = mats.cutawayHeight ?? prop.height;
  const cx = (prop.rect.x + prop.rect.w / 2) * s;
  const cz = (prop.rect.y + prop.rect.h / 2) * s;

  if (prop.kind === 'wall' || prop.kind === 'window_wall' || prop.kind === 'pillar') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats.wallMat);
    body.position.set(cx, h / 2, cz);
    body.castShadow = !mats.cutawayHeight;
    body.receiveShadow = true;
    root.add(body);

    const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.035, 0.065, d + 0.035), mats.wallCapMat);
    cap.position.set(cx, h + 0.032, cz);
    cap.receiveShadow = true;
    root.add(cap);

    if (!mats.cutawayHeight && !mats.isCold) {
      const base = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.13, d + 0.04), mats.darkMetalMat);
      base.position.set(cx, 0.065, cz);
      root.add(base);
    }
  } else if (prop.kind === 'desk' || prop.kind === 'table' || prop.kind === 'bench') {
    const topThick = 0.075;
    const topMat =
      prop.accent === 'cold'
        ? new THREE.MeshStandardMaterial({ color: 0xf0f6fc, roughness: 0.36, metalness: 0.1 })
        : mats.woodMat;
    const top = new THREE.Mesh(new THREE.BoxGeometry(w, topThick, d), topMat);
    top.position.set(cx, h - topThick / 2, cz);
    top.castShadow = true;
    top.receiveShadow = true;
    root.add(top);

    // Crisp pale-ash edge outline on cover desks/tables so players read gaze cover blocks immediately!
    if (prop.blocksGaze && !mats.isCold) {
      const rim = new THREE.Mesh(
        new THREE.BoxGeometry(w + 0.025, 0.02, d + 0.025),
        mats.wallCapMat
      );
      rim.position.set(cx, h + 0.008, cz);
      root.add(rim);
    }

    const legH = h - topThick;
    const legGeo = new THREE.BoxGeometry(0.055, legH, 0.055);
    const ox = w / 2 - 0.09;
    const oz = d / 2 - 0.09;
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

    if (prop.kind === 'desk' && !mats.isCold && w > 1.4) {
      const chairOffsets = [-w * 0.24, w * 0.24];
      for (const co of chairOffsets) {
        const seat = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.04, 0.38), mats.woodMat);
        seat.position.set(cx + co, 0.44, cz + d / 2 + 0.20);
        seat.castShadow = true;
        root.add(seat);

        const back = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.36, 0.04), mats.woodMat);
        back.position.set(cx + co, 0.64, cz + d / 2 + 0.37);
        back.castShadow = true;
        root.add(back);
      }
    }
  } else if (prop.kind === 'podium') {
    const pod = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats.woodMat);
    pod.position.set(cx, h / 2, cz);
    pod.castShadow = true;
    pod.receiveShadow = true;
    root.add(pod);

    const capRim = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.02, 0.03, d + 0.02),
      mats.wallCapMat
    );
    capRim.position.set(cx, h + 0.015, cz);
    root.add(capRim);
  } else if (prop.kind === 'terminal') {
    const base = new THREE.Mesh(new THREE.BoxGeometry(w, h * 0.65, d), mats.darkMetalMat);
    base.position.set(cx, h * 0.325, cz);
    base.castShadow = true;
    root.add(base);

    // Captain's terminal uses crisp cool monochrome silver-white screen glow (not distracting gold!)
    const screenColor = prop.accent === 'cold' ? 0xd6ebff : 0xdde5f2;
    const screen = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.84, h * 0.34, 0.06),
      new THREE.MeshStandardMaterial({
        color: screenColor,
        emissive: new THREE.Color(screenColor),
        emissiveIntensity: prop.accent === 'cold' ? 1.55 : 1.15,
      })
    );
    screen.position.set(cx, h * 0.84, cz);
    root.add(screen);
  } else if (prop.kind === 'stair_railing') {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(w, 0.07, d), mats.wallCapMat);
    rail.position.set(cx, h, cz);
    rail.castShadow = true;
    root.add(rail);

    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(w, h - 0.07, 0.04),
      new THREE.MeshStandardMaterial({
        color: 0xaab4c4,
        transparent: true,
        opacity: 0.28,
        roughness: 0.2,
      })
    );
    glass.position.set(cx, (h - 0.07) / 2, cz);
    root.add(glass);
  }
}

function buildDynamicDoor(
  spec: NonNullable<LevelBlueprint['dynamicDoor']>,
  s: number,
  textures: SceneTexturePack
): DynamicDoorHandles {
  const group = new THREE.Group();
  group.position.set(spec.x * s, 0, spec.y * s);
  const wM = spec.width * s;
  const hM = spec.kind === 'finale_monument' ? 3.85 : spec.kind === 'cold_closing' ? 2.22 : 2.7;

  const frameMat = new THREE.MeshStandardMaterial({
    color: spec.kind === 'cold_closing' ? 0x9aa8b8 : 0x6e7684,
    roughness: 0.58,
    metalness: 0.18,
  });

  if (spec.kind === 'narrowing_opportunity') {
    // Act 3 East Opportunity Door: dark slate leaves narrowing a warm golden opportunity spill!
    const leafMat = new THREE.MeshStandardMaterial({
      map: textures.monolithSlate,
      color: 0x3e4450,
      roughness: 0.68,
    });
    const leafH = wM * 0.5;
    const leafA = new THREE.Mesh(new THREE.BoxGeometry(0.24, hM, leafH), leafMat);
    leafA.position.set(0, hM / 2, -wM * 0.5);
    leafA.castShadow = true;
    group.add(leafA);

    const leafB = new THREE.Mesh(new THREE.BoxGeometry(0.24, hM, leafH), leafMat);
    leafB.position.set(0, hM / 2, wM * 0.5);
    leafB.castShadow = true;
    group.add(leafB);

    // Bright warm-gold backlit interior plane between the narrowing leaves
    const warmPortal = new THREE.Mesh(
      new THREE.PlaneGeometry(wM * 0.96, hM * 0.96),
      new THREE.MeshBasicMaterial({ color: 0xffdf94 })
    );
    warmPortal.rotation.y = -Math.PI / 2;
    warmPortal.position.set(0.08, hM * 0.48, 0);
    group.add(warmPortal);

    const slitGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(9.2, wM * 1.75),
      new THREE.MeshBasicMaterial({
        map: createFeatheredSpillTexture(),
        transparent: true,
        opacity: 0.94,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    slitGlow.rotation.x = -Math.PI / 2;
    slitGlow.position.set(-4.6, 0.025, 0);
    group.add(slitGlow);

    const slitLight = new THREE.PointLight(0xffd27d, 4.2, 11.5, 1.5);
    slitLight.position.set(-0.7, 1.6, 0);
    group.add(slitLight);

    const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.32, wM + 0.44), frameMat);
    lintel.position.set(0, hM + 0.15, 0);
    group.add(lintel);

    return { kind: spec.kind, group, leafA, leafB, slitGlow, slitLight, baseWidthM: wM };
  }

  if (spec.kind === 'cold_closing') {
    // Act 3 Cold Room South Door (D-017): clean symmetric brushed-steel & frosted-glass double sliding doors!
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x7b8898, roughness: 0.46, metalness: 0.30 });
    const frostedMat = new THREE.MeshStandardMaterial({
      color: 0xcbe0f5,
      emissive: new THREE.Color(0x9cb4cc),
      emissiveIntensity: 0.16,
      roughness: 0.25,
      transparent: true,
      opacity: 0.62,
    });
    const leafW = wM * 0.52;

    const makeLeaf = (xPos: number) => {
      const leafGrp = new THREE.Group();
      leafGrp.position.set(xPos, 0, 0);
      const lower = new THREE.Mesh(new THREE.BoxGeometry(leafW, 0.95, 0.16), steelMat);
      lower.position.y = 0.475;
      const top = new THREE.Mesh(new THREE.BoxGeometry(leafW, 0.22, 0.16), steelMat);
      top.position.y = hM - 0.11;
      const midH = hM - 1.17;
      const midY = 0.95 + midH / 2;
      const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.12, midH, 0.16), steelMat);
      sideL.position.set(-leafW / 2 + 0.06, midY, 0);
      const sideR = new THREE.Mesh(new THREE.BoxGeometry(0.12, midH, 0.16), steelMat);
      sideR.position.set(leafW / 2 - 0.06, midY, 0);
      const glass = new THREE.Mesh(new THREE.BoxGeometry(leafW - 0.24, midH, 0.05), frostedMat);
      glass.position.y = midY;
      leafGrp.add(lower, top, sideL, sideR, glass);
      return leafGrp;
    };

    const leafA = makeLeaf(-wM * 0.4);
    const leafB = makeLeaf(wM * 0.4);
    group.add(leafA, leafB);

    return { kind: spec.kind, group, leafA, leafB, baseWidthM: wM };
  }

  // Towering 3.85m Act 4B Sculpted Dark Basalt Monumental Final Door (D-004 / D-018)
  const portalMat = new THREE.MeshStandardMaterial({ color: 0x727a88, roughness: 0.56, metalness: 0.16 });
  const jambL = new THREE.Mesh(new THREE.BoxGeometry(0.36, hM + 0.25, 0.62), portalMat);
  jambL.position.set(-wM / 2 - 0.18, (hM + 0.25) / 2, 0);
  jambL.castShadow = true;
  group.add(jambL);

  const jambR = new THREE.Mesh(new THREE.BoxGeometry(0.36, hM + 0.25, 0.62), portalMat);
  jambR.position.set(wM / 2 + 0.18, (hM + 0.25) / 2, 0);
  jambR.castShadow = true;
  group.add(jambR);

  const lintel = new THREE.Mesh(new THREE.BoxGeometry(wM + 0.76, 0.42, 0.68), portalMat);
  lintel.position.set(0, hM + 0.22, 0);
  lintel.castShadow = true;
  group.add(lintel);

  // Crisp pale-silver architectural lintel crown so the door silhouette commands the room
  const lintelCrown = new THREE.Mesh(
    new THREE.BoxGeometry(wM + 0.82, 0.06, 0.72),
    new THREE.MeshStandardMaterial({ color: 0xbcc4d2, roughness: 0.48 })
  );
  lintelCrown.position.set(0, hM + 0.45, 0);
  group.add(lintelCrown);

  const hingePivot = new THREE.Group();
  hingePivot.position.set(-wM / 2, 0, 0);
  group.add(hingePivot);

  const slateCopy = textures.monolithSlate.clone();
  slateCopy.needsUpdate = true;
  slateCopy.repeat.set(1.2, 1.8);
  const doorLeafMat = new THREE.MeshStandardMaterial({
    map: slateCopy,
    color: 0x464d5a,
    roughness: 0.72,
    metalness: 0.12,
  });
  const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(wM, hM, 0.26), doorLeafMat);
  doorLeaf.position.set(wM / 2, hM / 2, 0);
  doorLeaf.castShadow = true;
  doorLeaf.receiveShadow = true;
  hingePivot.add(doorLeaf);

  // Subtle recessed architectural coffer frames on door face (pure dark slate, zero crack spoiler!)
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x2c313b, roughness: 0.66, metalness: 0.18 });
  for (const py of [1.05, 2.72]) {
    const panelBorder = new THREE.Mesh(new THREE.BoxGeometry(wM * 0.76, 1.28, 0.03), trimMat);
    panelBorder.position.set(wM / 2, py, 0.13);
    hingePivot.add(panelBorder);
  }

  const handle = new THREE.Mesh(
    new THREE.BoxGeometry(0.055, 0.48, 0.11),
    new THREE.MeshStandardMaterial({ color: 0x9aa2b0, roughness: 0.36, metalness: 0.65 })
  );
  handle.position.set(wM - 0.22, 1.38, 0.17);
  hingePivot.add(handle);

  const doorFrontLight = new THREE.PointLight(0xd0d8e6, 2.5, 9.5, 1.45);
  doorFrontLight.position.set(0, 3.3, 2.5);
  group.add(doorFrontLight);

  const bottomCrackGlow = new THREE.MeshBasicMaterial({
    map: createFeatheredBottomGlowTexture(),
    color: 0xffe4a8,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const bottomSlit = new THREE.Mesh(new THREE.PlaneGeometry(wM * 1.18, 1.15), bottomCrackGlow);
  bottomSlit.rotation.x = -Math.PI / 2;
  bottomSlit.position.set(0, 0.024, 0.56);
  group.add(bottomSlit);

  // 9 Tapered Razor-Sharp Kintsugi-Gold Porcelain Fractures (100% hidden until revealing_cracks!)
  const crackDefs: Array<{
    points: Array<[number, number]>;
    branch?: Array<[number, number]>;
    crooked?: boolean;
  }> = [
    {
      points: [[0.24, 0.28], [0.38, 0.64], [0.33, 0.98], [0.56, 1.38], [0.52, 1.66], [0.78, 1.98]],
      branch: [[0.33, 0.98], [0.58, 1.08], [0.72, 1.24]],
    },
    // Slot 1: Act 2 crooked, wider warmest-amber embarrassment fracture!
    {
      points: [
        [0.94, 0.12],
        [1.20, 0.54],
        [0.98, 0.92],
        [0.82, 1.32],
        [1.38, 1.76],
        [1.12, 2.26],
        [1.02, 2.76],
        [1.44, 3.18],
        [1.32, 3.58],
      ],
      branch: [[1.38, 1.76], [1.70, 2.04], [1.96, 1.92], [2.12, 2.18]],
      crooked: true,
    },
    {
      points: [[1.98, 0.36], [1.74, 0.78], [1.80, 1.08], [1.54, 1.48], [1.46, 1.88], [1.18, 2.26]],
      branch: [[1.80, 1.08], [2.04, 1.32], [2.12, 1.54]],
    },
    {
      points: [[0.22, 3.22], [0.50, 2.94], [0.46, 2.66], [0.84, 2.42], [1.02, 2.22], [1.20, 2.02]],
      branch: [[0.46, 2.66], [0.36, 2.34], [0.52, 2.08]],
    },
    {
      points: [[1.20, 3.70], [1.06, 3.28], [1.18, 2.86], [1.04, 2.42], [1.24, 1.96], [1.08, 1.38], [1.20, 0.84]],
    },
    {
      points: [[2.16, 2.54], [1.94, 2.36], [1.84, 2.16], [1.62, 2.44], [1.54, 2.72], [1.34, 3.02]],
      branch: [[1.84, 2.16], [2.02, 1.86], [1.96, 1.62]],
    },
    {
      points: [[1.52, 0.14], [1.36, 0.54], [1.48, 0.88], [1.60, 1.18], [1.34, 1.58]],
    },
    {
      points: [[2.14, 3.52], [1.86, 3.28], [1.76, 3.02], [1.50, 2.78], [1.24, 2.48]],
    },
    {
      points: [[0.14, 1.92], [0.42, 1.78], [0.64, 1.94], [0.84, 1.82], [1.08, 1.86]],
    },
  ];

  const scaleX = wM / 2.33;
  const crackGroups = crackDefs.map((def) => {
    const cg = new THREE.Group();
    cg.visible = false;
    const materials: THREE.MeshStandardMaterial[] = [];

    const mat = new THREE.MeshStandardMaterial({
      color: 0xfff8e6,
      emissive: new THREE.Color(def.crooked ? 0xffae38 : 0xffe49c),
      emissiveIntensity: 0,
      roughness: 0.18,
      transparent: true,
      opacity: 0,
    });
    materials.push(mat);

    const addTaperedCrack = (pts: Array<[number, number]>, maxRadius: number) => {
      const segCount = pts.length - 1;
      for (let i = 0; i < segCount; i++) {
        const p0 = new THREE.Vector3(pts[i][0] * scaleX, pts[i][1], 0.148);
        const p1 = new THREE.Vector3(pts[i + 1][0] * scaleX, pts[i + 1][1], 0.148);
        // Taper sharply toward both ends like a real porcelain kintsugi fracture!
        const t0 = i / segCount;
        const t1 = (i + 1) / segCount;
        const w0 = Math.max(0.28, Math.sin(t0 * Math.PI)) * maxRadius;
        const w1 = Math.max(0.24, Math.sin(t1 * Math.PI)) * maxRadius;

        const dir = new THREE.Vector3().subVectors(p1, p0);
        const len = dir.length();
        const mid = new THREE.Vector3().addVectors(p0, p1).multiplyScalar(0.5);
        const cyl = new THREE.Mesh(new THREE.CylinderGeometry(w1, w0, len + 0.012, 6, 1), mat);
        cyl.position.copy(mid);
        cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
        cg.add(cyl);
      }
    };

    const baseR = def.crooked ? 0.024 : 0.0115;
    addTaperedCrack(def.points, baseR);
    if (def.branch) addTaperedCrack(def.branch, baseR * 0.58);
    hingePivot.add(cg);
    return { group: cg, materials, isCrookedSlot: Boolean(def.crooked) };
  });

  const slitLight = new THREE.PointLight(0xffdc96, 0, 11.5, 1.5);
  slitLight.position.set(0, 1.9, -0.6);
  group.add(slitLight);

  return {
    kind: spec.kind,
    group,
    leafA: hingePivot,
    slitLight,
    bottomCrackGlow,
    crackGroups,
    baseWidthM: wM,
  };
}

/**
 * Builds the exact D-015 Request Box visual ("冷灰带虚线框小箱 = 求助请求"):
 * - Cool frosted ash-silver parcel (#a6b6c8) that contrasts crisply against dark graphite floors
 * - 3D dashed wireframe outline cage around the box + rotating floor dashed ring
 * - Dashed floor trail connecting the box to its delivery target beacon!
 */
function buildRequestBoxVisual(box: RequestBoxEntity, s: number): RequestBoxVisual {
  const group = new THREE.Group();
  group.position.set(box.pos.x * s, 0, box.pos.y * s);

  const sz = box.heavy ? 0.62 : 0.44;
  const boxH = sz * 0.84;
  const boxD = sz * 0.92;

  const parcel = new THREE.Mesh(
    new THREE.BoxGeometry(sz, boxH, boxD),
    new THREE.MeshStandardMaterial({
      color: 0x9aaac0,
      emissive: new THREE.Color(0x586b82),
      emissiveIntensity: 0.22,
      roughness: 0.68,
      metalness: 0.08,
    })
  );
  parcel.position.y = boxH / 2;
  parcel.castShadow = true;
  parcel.receiveShadow = true;
  group.add(parcel);

  // High-contrast 3D dashed wireframe frame around the cool-gray box (D-015)
  const edgesGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(sz + 0.04, boxH + 0.04, boxD + 0.04));
  const wireMat = new THREE.LineDashedMaterial({
    color: 0xe6f0fc,
    dashSize: 0.09,
    gapSize: 0.06,
    transparent: true,
    opacity: 0.92,
  });
  const wireCage = new THREE.LineSegments(edgesGeo, wireMat);
  wireCage.position.y = boxH / 2;
  wireCage.computeLineDistances();
  group.add(wireCage);

  // Dashed floor ring around the box
  const ringPts: THREE.Vector3[] = [];
  const r = box.heavy ? 0.72 : 0.54;
  for (let i = 0; i <= 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    ringPts.push(new THREE.Vector3(Math.cos(a) * r, 0.026, Math.sin(a) * r));
  }
  const ringGeo = new THREE.BufferGeometry().setFromPoints(ringPts);
  const ringMat = new THREE.LineDashedMaterial({
    color: 0xd4e4f7,
    dashSize: 0.14,
    gapSize: 0.09,
    transparent: true,
    opacity: 0.88,
  });
  const dashedRing = new THREE.LineLoop(ringGeo, ringMat);
  dashedRing.computeLineDistances();
  group.add(dashedRing);

  // Clear dashed floor tether line from box homePos to dropTarget so player immediately sees destination!
  const trailPts = [
    new THREE.Vector3(box.homePos.x * s, 0.022, box.homePos.y * s),
    new THREE.Vector3(box.dropTarget.x * s, 0.022, box.dropTarget.y * s),
  ];
  const trailGeo = new THREE.BufferGeometry().setFromPoints(trailPts);
  const trailMat = new THREE.LineDashedMaterial({
    color: 0xa8c2de,
    dashSize: 0.22,
    gapSize: 0.16,
    transparent: true,
    opacity: 0.62,
  });
  const trailLine = new THREE.Line(trailGeo, trailMat);
  trailLine.computeLineDistances();

  const dropMarker = new THREE.Group();
  dropMarker.position.set(box.dropTarget.x * s, 0.02, box.dropTarget.y * s);
  const dropPlate = new THREE.Mesh(
    new THREE.RingGeometry(0.46, 0.62, 28),
    new THREE.MeshBasicMaterial({
      color: 0xb8d2ec,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
    })
  );
  dropPlate.rotation.x = -Math.PI / 2;
  dropMarker.add(dropPlate);

  const dropBeaconMat = new THREE.MeshBasicMaterial({
    color: 0xa4c4e8,
    transparent: true,
    opacity: 0.10,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const dropBeacon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.52, 1.95, 20, 1, true),
    dropBeaconMat
  );
  dropBeacon.position.y = 0.96;
  dropMarker.add(dropBeacon);

  return { id: box.id, group, dashedRing, wireMat, trailLine, dropMarker, dropBeaconMat };
}

function buildNodeVisual(node: InteractNode, s: number): NodeVisual {
  const group = new THREE.Group();
  group.position.set(node.pos.x * s, 0, node.pos.y * s);

  const isExit = node.kind === 'act_exit_door';
  const isStage = node.kind === 'act2_stage_zone' || node.kind === 'act1_call_zone';
  const isTutorial = node.kind === 'tutorial_lamp';

  const ringRadius = isStage ? 1.02 : isExit ? 0.72 : 0.68;
  const ringMat = new THREE.MeshBasicMaterial({
    color: isStage ? 0xeb343c : 0xf7d486,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: node.active ? 0.52 : 0.0,
    depthWrite: false,
  });
  const ringMesh = new THREE.Mesh(new THREE.RingGeometry(ringRadius - 0.055, ringRadius, 36), ringMat);
  ringMesh.rotation.x = -Math.PI / 2;
  ringMesh.position.y = 0.024;
  group.add(ringMesh);

  const coreMat = new THREE.MeshStandardMaterial({
    color: isTutorial ? 0xffecc2 : 0xebe6da,
    emissive: new THREE.Color(isStage ? 0xd42c34 : 0xf7ca70),
    emissiveIntensity: node.active ? (isTutorial ? 0.68 : 0.85) : 0,
    roughness: 0.32,
  });

  let pointLight: THREE.PointLight | undefined;
  let doorPivot: THREE.Group | undefined;
  let doorSpillMat: THREE.MeshBasicMaterial | undefined;

  if (isTutorial) {
    const standMat = new THREE.MeshStandardMaterial({
      color: 0x525864,
      roughness: 0.46,
      metalness: 0.45,
    });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.26, 0.06, 16), standMat);
    base.position.y = 0.03;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.034, 1.32, 10), standMat);
    pole.position.y = 0.70;
    pole.castShadow = true;
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.35, 0.36, 16), coreMat);
    shade.position.y = 1.45;
    shade.castShadow = true;
    group.add(base, pole, shade);

    pointLight = new THREE.PointLight(0xffd27d, 1.1, 10.0, 1.5);
    pointLight.position.set(0, 1.55, 0);
    group.add(pointLight);
  } else if (node.kind === 'act1_opt' || node.kind === 'act2_opt') {
    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.28, 0.72, 14),
      new THREE.MeshStandardMaterial({ color: 0x3b404c, roughness: 0.7 })
    );
    plinth.position.y = 0.36;
    plinth.castShadow = true;
    const note = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.045, 0.24), coreMat);
    note.position.y = 0.745;
    group.add(plinth, note);
  } else if (isExit) {
    const doorRoot = new THREE.Group();
    const isEastWallDoor = node.id === 'act4a_exit';
    if (isEastWallDoor) {
      doorRoot.rotation.y = -Math.PI / 2;
      doorRoot.position.x = 0.55;
    } else {
      doorRoot.position.z = -0.22;
    }

    const dW = 1.32;
    const dH = 2.42;
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x747c8a, roughness: 0.58 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x393f4b, roughness: 0.70 });

    const jambL = new THREE.Mesh(new THREE.BoxGeometry(0.14, dH + 0.14, 0.28), frameMat);
    jambL.position.set(-dW / 2 - 0.07, (dH + 0.14) / 2, 0);
    const jambR = new THREE.Mesh(new THREE.BoxGeometry(0.14, dH + 0.14, 0.28), frameMat);
    jambR.position.set(dW / 2 + 0.07, (dH + 0.14) / 2, 0);
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(dW + 0.28, 0.16, 0.30), frameMat);
    lintel.position.set(0, dH + 0.08, 0);
    doorRoot.add(jambL, jambR, lintel);

    const backing = new THREE.Mesh(new THREE.PlaneGeometry(dW, dH), coreMat);
    backing.position.set(0, dH / 2, -0.06);
    doorRoot.add(backing);

    doorPivot = new THREE.Group();
    doorPivot.position.set(-dW / 2, 0, 0.04);
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(dW, dH, 0.09), leafMat);
    leaf.position.set(dW / 2, dH / 2, 0);
    leaf.castShadow = true;
    const knob = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0xc2c8d4, roughness: 0.35, metalness: 0.65 })
    );
    knob.position.set(dW - 0.14, 1.05, 0.07);
    doorPivot.add(leaf, knob);
    doorRoot.add(doorPivot);

    doorSpillMat = new THREE.MeshBasicMaterial({
      map: createFeatheredBottomGlowTexture(),
      color: 0xffe29c,
      transparent: true,
      opacity: node.active ? 0.78 : 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const spill = new THREE.Mesh(new THREE.PlaneGeometry(dW * 1.5, 2.8), doorSpillMat);
    spill.rotation.x = -Math.PI / 2;
    spill.position.set(0, 0.026, 1.40);
    doorRoot.add(spill);

    group.add(doorRoot);

    pointLight = new THREE.PointLight(0xffda8c, node.active ? 2.8 : 0, 8.0, 1.5);
    pointLight.position.set(0, 1.4, isEastWallDoor ? 0 : 0.65);
    group.add(pointLight);
  }

  return { id: node.id, group, ringMesh, ringMat, coreMat, pointLight, doorPivot, doorSpillMat };
}
