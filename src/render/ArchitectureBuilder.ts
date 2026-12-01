import * as THREE from 'three';
import type { LevelBlueprint } from '../core/levels';
import type { ArchProp, InteractNode, RequestBoxEntity } from '../core/types';
import { createSunbeamMaterial } from './Shaders';

export interface SceneTexturePack {
  sunsetSky: THREE.Texture;
  twilightSky: THREE.Texture;
  eveningWindow: THREE.Texture;
  schoolWood: THREE.Texture;
  terrazzoFloor: THREE.Texture;
  agedOak: THREE.Texture;
  coldTileFloor: THREE.CanvasTexture;
  chalkboard: THREE.CanvasTexture;
  plasterWall: THREE.CanvasTexture;
}

export function loadSceneTexturePack(): SceneTexturePack {
  const loader = new THREE.TextureLoader();
  const loadTiled = (url: string, wrap = true): THREE.Texture => {
    const tex = loader.load(url);
    tex.colorSpace = THREE.SRGBColorSpace;
    if (wrap) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
    }
    return tex;
  };

  // Sterile cold tile floor for Act 3 Cold Room (D-017)
  const coldCanvas = document.createElement('canvas');
  coldCanvas.width = 512;
  coldCanvas.height = 512;
  const cCtx = coldCanvas.getContext('2d');
  if (cCtx) {
    cCtx.fillStyle = '#d3dce6';
    cCtx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 8000; i++) {
      const v = 200 + Math.floor(Math.random() * 28);
      cCtx.fillStyle = `rgba(${v}, ${v + 5}, ${v + 12}, 0.25)`;
      cCtx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
    }
    cCtx.strokeStyle = 'rgba(130, 148, 168, 0.28)';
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

  // Chalk-dusted dark slate-green classroom blackboard
  const boardCanvas = document.createElement('canvas');
  boardCanvas.width = 512;
  boardCanvas.height = 256;
  const bCtx = boardCanvas.getContext('2d');
  if (bCtx) {
    bCtx.fillStyle = '#1f2e28';
    bCtx.fillRect(0, 0, 512, 256);
    // Faint erased chalk clouds
    for (let i = 0; i < 45; i++) {
      const rx = 40 + Math.random() * 432;
      const ry = 35 + Math.random() * 185;
      const grad = bCtx.createRadialGradient(rx, ry, 4, rx, ry, 45 + Math.random() * 45);
      grad.addColorStop(0, 'rgba(230, 236, 232, 0.06)');
      grad.addColorStop(1, 'rgba(230, 236, 232, 0)');
      bCtx.fillStyle = grad;
      bCtx.fillRect(rx - 90, ry - 90, 180, 180);
    }
    // Delicate unreadable abstract lecture chalk strokes
    bCtx.strokeStyle = 'rgba(236, 240, 235, 0.34)';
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

  // Matte architectural campus plaster wall (warm bright base so act tints & shadows sculpt cleanly)
  const wallCanvas = document.createElement('canvas');
  wallCanvas.width = 256;
  wallCanvas.height = 256;
  const wCtx = wallCanvas.getContext('2d');
  if (wCtx) {
    wCtx.fillStyle = '#d4cfc7';
    wCtx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 6500; i++) {
      const v = 192 + Math.floor(Math.random() * 34);
      wCtx.fillStyle = `rgba(${v}, ${v - 2}, ${v - 6}, 0.24)`;
      wCtx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
    }
  }
  const plasterWall = new THREE.CanvasTexture(wallCanvas);
  plasterWall.wrapS = THREE.RepeatWrapping;
  plasterWall.wrapT = THREE.RepeatWrapping;
  plasterWall.colorSpace = THREE.SRGBColorSpace;

  return {
    sunsetSky: loadTiled('./textures/sunset_sky.jpg', false),
    twilightSky: loadTiled('./textures/twilight_sky.jpg', false),
    eveningWindow: loadTiled('./textures/evening_window.jpg', false),
    schoolWood: loadTiled('./textures/school_wood.jpg', true),
    terrazzoFloor: loadTiled('./textures/terrazzo_floor.jpg', true),
    agedOak: loadTiled('./textures/aged_oak.jpg', true),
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
    grad.addColorStop(0.0, 'rgba(255, 252, 240, 1.0)');
    grad.addColorStop(0.35, 'rgba(255, 244, 218, 0.55)');
    grad.addColorStop(0.75, 'rgba(255, 232, 190, 0.14)');
    grad.addColorStop(1.0, 'rgba(255, 232, 190, 0.0)');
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
    gradY.addColorStop(0.0, 'rgba(255, 224, 150, 0.95)');
    gradY.addColorStop(0.28, 'rgba(255, 204, 118, 0.42)');
    gradY.addColorStop(0.7, 'rgba(255, 190, 96, 0.10)');
    gradY.addColorStop(1.0, 'rgba(255, 190, 96, 0.0)');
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

function createFloorSunPatchTexture(warm: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const gradX = ctx.createLinearGradient(0, 0, 256, 0);
    if (warm) {
      gradX.addColorStop(0.0, 'rgba(255, 196, 108, 0.62)');
      gradX.addColorStop(0.45, 'rgba(255, 178, 92, 0.34)');
      gradX.addColorStop(0.82, 'rgba(255, 160, 78, 0.10)');
      gradX.addColorStop(1.0, 'rgba(255, 160, 78, 0.0)');
    } else {
      gradX.addColorStop(0.0, 'rgba(136, 174, 232, 0.42)');
      gradX.addColorStop(0.5, 'rgba(116, 154, 214, 0.20)');
      gradX.addColorStop(1.0, 'rgba(104, 142, 204, 0.0)');
    }
    ctx.fillStyle = gradX;
    ctx.fillRect(0, 0, 256, 256);

    // Soft mullion bar shadows across the window floor patch
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fillRect(0, 120, 256, 14);
    ctx.fillRect(108, 0, 12, 256);

    ctx.globalCompositeOperation = 'destination-in';
    const gradY = ctx.createLinearGradient(0, 0, 0, 256);
    gradY.addColorStop(0.0, 'rgba(0,0,0,0)');
    gradY.addColorStop(0.16, 'rgba(0,0,0,1)');
    gradY.addColorStop(0.84, 'rgba(0,0,0,1)');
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
    gradX.addColorStop(0.0, 'rgba(255, 214, 134, 0.92)');
    gradX.addColorStop(0.35, 'rgba(255, 206, 120, 0.45)');
    gradX.addColorStop(0.75, 'rgba(255, 198, 108, 0.12)');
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
  dropMarker: THREE.Group;
  dropBeaconMat: THREE.MeshBasicMaterial;
}

export interface NodeVisual {
  id: string;
  group: THREE.Group;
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
 * Construct rich 3D cinematic campus environments using generated PBR textures,
 * tall windows looking onto painted sunset/evening/twilight skies, swaying curtains,
 * diagonal volumetric sunbeams, wooden desks/chairs/chalkboards, Edison string lights,
 * and towering aged-oak doors with hidden kintsugi fractures.
 */
export function buildArchitecture(
  level: LevelBlueprint,
  pxPerMeter: number,
  textures: SceneTexturePack
): BuiltArchitecture {
  const root = new THREE.Group();
  const s = 1 / pxPerMeter;
  const isCold = level.coldTint > 0.6;
  const isWarmSunset = level.actId === 'act1a' || level.actId === 'act1b' || level.actId === 'act3';
  const isParty = level.actId === 'act2';
  const isTwilight = level.actId === 'act4a' || level.actId === 'act4b';

  const curtains: THREE.Mesh[] = [];
  const sunbeamMats: THREE.ShaderMaterial[] = [];
  const guideMeshes: THREE.Mesh[] = [];

  // 1. Textured 3D Floor (Aged Wood in empty classroom/party, Campus Terrazzo in corridors/halls, Sterile Tile in Cold Room)
  const floorW = (level.bounds.w + 260) * s;
  const floorH = (level.bounds.h + 260) * s;
  const baseFloorTex = isCold
    ? textures.coldTileFloor
    : level.actId === 'act1a' || isParty
      ? textures.schoolWood
      : textures.terrazzoFloor;
  const floorTex = baseFloorTex.clone();
  floorTex.needsUpdate = true;
  floorTex.repeat.set(Math.max(3, floorW / 2.6), Math.max(3, floorH / 2.6));

  const floorGeo = new THREE.PlaneGeometry(floorW, floorH);
  floorGeo.rotateX(-Math.PI / 2);
  const floorTint = isCold
    ? 0xf0f6fc
    : level.actId === 'act1a'
      ? 0xd6b896
      : isParty
        ? 0xa8927f
        : isTwilight
          ? 0x8994a8
          : 0xbcb6ac;
  const floorMat = new THREE.MeshStandardMaterial({
    map: floorTex,
    color: floorTint,
    roughness: isCold ? 0.44 : 0.78,
    metalness: isCold ? 0.08 : 0.04,
  });
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.position.set(
    (level.bounds.x + level.bounds.w / 2) * s,
    0,
    (level.bounds.y + level.bounds.h / 2) * s
  );
  floorMesh.receiveShadow = true;
  root.add(floorMesh);

  // Shared tactile materials (brightened plaster base so golden sunset & twilight bounce cleanly off every wall!)
  const wallTint = isCold
    ? 0xdce6f2
    : isWarmSunset
      ? 0xcac0b3
      : isParty
        ? 0x8d8690
        : 0x8491a8;
  const wallMat = new THREE.MeshStandardMaterial({
    map: isCold ? null : textures.plasterWall,
    color: wallTint,
    emissive: isCold ? new THREE.Color(0xc8dcf0) : new THREE.Color(0x000000),
    emissiveIntensity: isCold ? 0.06 : 0,
    roughness: isCold ? 0.62 : 0.82,
    metalness: 0.03,
  });
  const wallCapMat = new THREE.MeshStandardMaterial({
    color: isCold ? 0xeaf2fa : isWarmSunset ? 0xd9cfc2 : 0x9aa6bc,
    roughness: 0.56,
    metalness: 0.06,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    map: textures.schoolWood,
    color: isCold ? 0xe5edf5 : 0xe4c29a,
    roughness: 0.66,
    metalness: 0.04,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: isCold ? 0x94a3b5 : 0x2e333d,
    roughness: 0.54,
    metalness: 0.28,
  });

  // Choose window sky backdrop per act
  const skyTex = isWarmSunset
    ? textures.sunsetSky
    : isParty
      ? textures.eveningWindow
      : textures.twilightSky;

  // 2. Sculpted 3D Architectural Props & Real Window Walls
  for (const prop of level.props) {
    // Cutaway low front/south wall (except Act 3 Cold Room where south doorway is focal!)
    // so low-angle 3D cinematic camera looks cleanly INTO every room without wall obstruction!
    const isCutawaySouth =
      prop.id.endsWith('_south') && level.actId !== 'act3_cold';

    if (prop.kind === 'window_wall' && !isCold) {
      buildWindowWallWithVista(
        prop,
        s,
        root,
        wallMat,
        darkMetalMat,
        skyTex,
        curtains,
        sunbeamMats,
        isWarmSunset ? 0xffbe6b : isParty ? 0x7a96d4 : 0x85a8e2,
        level.actId === 'act4b' ? 0.20 : isWarmSunset ? 0.34 : 0.22,
        isWarmSunset
      );
    } else {
      buildPropMesh(prop, s, root, {
        wallMat,
        wallCapMat,
        woodMat,
        darkMetalMat,
        isCold,
        cutawayHeight: isCutawaySouth ? 0.36 : undefined,
      });
    }
  }

  // 3. Scene-specific rich 3D storytelling architecture (Chalkboards, String Lights, Lockers, Arched Windows)
  if (level.actId === 'act1a' || level.actId === 'act1b') {
    const boardZ = (level.bounds.y + 4) * s;
    const boardFrame = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.55, 0.12), woodMat);
    boardFrame.position.set(0, 1.95, boardZ);
    root.add(boardFrame);

    const boardFace = new THREE.Mesh(
      new THREE.PlaneGeometry(4.92, 1.32),
      new THREE.MeshStandardMaterial({ map: textures.chalkboard, roughness: 0.88 })
    );
    boardFace.position.set(0, 1.95, boardZ + 0.07);
    root.add(boardFace);

    // Chalk tray shelf
    const tray = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.06, 0.18), woodMat);
    tray.position.set(0, 1.24, boardZ + 0.12);
    root.add(tray);

    // Warm sunset window bounce across classroom interior
    const classroomWarmFill = new THREE.PointLight(0xffcb88, 2.3, 15, 1.45);
    classroomWarmFill.position.set(-2.6, 2.3, 0.6);
    root.add(classroomWarmFill);

    // Subtle open notebooks on desks for human lived-in touch
    for (const p of level.props) {
      if (p.kind === 'desk' || p.kind === 'bench') {
        const cx = (p.rect.x + p.rect.w * 0.42) * s;
        const cz = (p.rect.y + p.rect.h * 0.5) * s;
        const book = new THREE.Mesh(
          new THREE.BoxGeometry(0.28, 0.025, 0.21),
          new THREE.MeshStandardMaterial({ color: 0xeee8da, roughness: 0.82 })
        );
        book.position.set(cx, p.height + 0.015, cz);
        book.rotation.y = ((cx * 1.7) % 0.4) - 0.2;
        root.add(book);
      }
    }
  }

  // Act 2 Evening Party Lounge: warm Edison string lights gracefully strung high along back wall & lounge canopy
  if (isParty) {
    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0xffe8b6,
      emissive: new THREE.Color(0xffb454),
      emissiveIntensity: 2.1,
    });
    const cordMat = new THREE.LineBasicMaterial({ color: 0x2c2a30 });

    const strands: Array<[THREE.Vector3, THREE.Vector3]> = [
      [new THREE.Vector3(-7.4, 3.55, -5.25), new THREE.Vector3(7.4, 3.55, -4.65)],
      [new THREE.Vector3(-7.4, 3.65, -2.55), new THREE.Vector3(7.4, 3.65, -2.15)],
    ];
    for (const [start, end] of strands) {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        const p = new THREE.Vector3().lerpVectors(start, end, t);
        p.y -= Math.sin(t * Math.PI) * 0.42; // graceful catenary droop
        pts.push(p);
        if (i > 0 && i < 14 && i % 2 === 0) {
          const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), bulbMat);
          bulb.position.copy(p).add(new THREE.Vector3(0, -0.055, 0));
          root.add(bulb);
        }
      }
      root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), cordMat));
    }

    // Warm lounge ambient tungsten pools illuminating wooden floor & guests
    const warmLoungeLight = new THREE.PointLight(0xffb868, 2.5, 16, 1.45);
    warmLoungeLight.position.set(0, 3.2, -2.0);
    root.add(warmLoungeLight);

    const sideLoungeLight = new THREE.PointLight(0xffbe74, 1.5, 12, 1.6);
    sideLoungeLight.position.set(3.5, 2.8, 1.6);
    root.add(sideLoungeLight);
  }

  // Act 3 Campus Corridor: wall lockers + warm dusk bulletin board + glowing golden sunset hallway spill
  if (level.actId === 'act3') {
    const lockerMat = new THREE.MeshStandardMaterial({ color: 0x6f7c8c, roughness: 0.58, metalness: 0.22 });
    for (let i = 0; i < 4; i++) {
      const locker = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.9, 0.42), lockerMat);
      locker.position.set(-5.8 + i * 0.82, 0.95, -3.22);
      locker.castShadow = true;
      locker.receiveShadow = true;
      root.add(locker);
    }
    // Warm wooden cork bulletin board on north-east wall
    const cork = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 1.05, 0.08),
      new THREE.MeshStandardMaterial({ color: 0xa67e56, roughness: 0.88 })
    );
    cork.position.set(4.1, 1.75, -3.4);
    root.add(cork);

    // Framed north transom glass windows revealing golden sunset clouds cleanly inside architectural mullions!
    const transomFrameMat = darkMetalMat;
    const transomSky = new THREE.Mesh(
      new THREE.PlaneGeometry(16.5, 1.05),
      new THREE.MeshBasicMaterial({ map: textures.sunsetSky })
    );
    transomSky.position.set(0, 2.75, -3.52);
    root.add(transomSky);

    const transomRailTop = new THREE.Mesh(new THREE.BoxGeometry(17.5, 0.14, 0.14), transomFrameMat);
    transomRailTop.position.set(0, 3.28, -3.48);
    const transomRailBot = new THREE.Mesh(new THREE.BoxGeometry(17.5, 0.12, 0.14), transomFrameMat);
    transomRailBot.position.set(0, 2.22, -3.48);
    root.add(transomRailTop, transomRailBot);
    for (let mx = -7.2; mx <= 7.2; mx += 2.4) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.08, 0.12), transomFrameMat);
      bar.position.set(mx, 2.75, -3.47);
      root.add(bar);
    }

    // Warm sunset corridor bounce light illuminating Roommate, box & terrazzo tiles
    const corridorWarm = new THREE.PointLight(0xffcb8c, 2.1, 16, 1.4);
    corridorWarm.position.set(-0.5, 2.4, 0.4);
    root.add(corridorWarm);
  }

  // Act 3 Cold Room (D-017): sterile fluorescent panel bar flush along back wall top + dim corridor outside south door!
  if (isCold) {
    const barMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: new THREE.Color(0xd8ecff),
      emissiveIntensity: 1.4,
    });
    const bar1 = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.06, 0.18), barMat);
    bar1.position.set(0, 2.32, -3.78);
    root.add(bar1);

    // Dimmer warm-gray campus corridor floor outside the closing south door for stark temperature contrast!
    const outsideFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(12, 6),
      new THREE.MeshStandardMaterial({
        map: textures.terrazzoFloor,
        color: 0x615d57,
        roughness: 0.88,
      })
    );
    outsideFloor.rotation.x = -Math.PI / 2;
    outsideFloor.position.set(0, 0.008, 6.8);
    root.add(outsideFloor);
  }

  // Act 4A Graduation Corridor: twilight archway backdrop at north exit where TA departs into the evening!
  if (level.actId === 'act4a') {
    const archSky = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 6.5),
      new THREE.MeshBasicMaterial({ map: textures.twilightSky })
    );
    archSky.position.set(0, 2.3, -8.8);
    root.add(archSky);

    const duskSpill = new THREE.PointLight(0x9ab8e8, 2.8, 14, 1.45);
    duskSpill.position.set(0, 2.6, -5.6);
    root.add(duskSpill);

    const midHallFill = new THREE.PointLight(0x88a4d4, 1.8, 12, 1.5);
    midHallFill.position.set(-1.5, 2.4, 0.5);
    root.add(midHallFill);
  }

  // Act 4B Arena & Epilogue twilight bounce so architecture & aged-oak doors have sculpted blue-hour depth!
  if (level.actId === 'act4b') {
    const arenaSkylight = new THREE.PointLight(0x98b4e2, 2.2, 16, 1.45);
    arenaSkylight.position.set(-2.5, 3.4, 0.2);
    root.add(arenaSkylight);
  }

  // 4. Subtle poetic floor threshold guides (whisper-soft, auto-hidden during Finale Reveal & Epilogue!)
  for (const g of level.guides) {
    const dx = (g.to.x - g.from.x) * s;
    const dz = (g.to.y - g.from.y) * s;
    const len = Math.hypot(dx, dz);
    if (len < 0.05) continue;
    const stripGeo = new THREE.PlaneGeometry(len, 0.042);
    stripGeo.rotateX(-Math.PI / 2);
    const stripMat = new THREE.MeshBasicMaterial({
      color: g.color === 'warm' ? 0xf5d493 : 0x98b4d0,
      transparent: true,
      opacity: (g.opacity ?? 0.24) * 0.52,
      depthWrite: false,
    });
    const strip = new THREE.Mesh(stripGeo, stripMat);
    strip.position.set(((g.from.x + g.to.x) * 0.5) * s, 0.014, ((g.from.y + g.to.y) * 0.5) * s);
    strip.rotation.y = -Math.atan2(dz, dx);
    root.add(strip);
    guideMeshes.push(strip);
  }

  // 5. Dynamic Doors (Narrowing Opportunity Door / Frosted-Glass Cold Door / Towering Aged-Oak Monumental Door)
  let dynamicDoor: DynamicDoorHandles | null = null;
  if (level.dynamicDoor) {
    dynamicDoor = buildDynamicDoor(level.dynamicDoor, s, textures);
    root.add(dynamicDoor.group);
  }

  // 6. Distant Next Larger Aged-Oak Door at far end of Epilogue Corridor (D-013)
  if (level.epilogueFarDoor) {
    const fd = level.epilogueFarDoor;
    const farGroup = new THREE.Group();
    farGroup.position.set(fd.x * s, 0, fd.y * s);
    const w = fd.width * s;
    const h = 4.15;

    const frameMat = new THREE.MeshStandardMaterial({ color: 0x6f7c94, roughness: 0.60 });
    const farOakTex = textures.agedOak.clone();
    farOakTex.needsUpdate = true;
    farOakTex.repeat.set(1.5, 2.0);
    const oakLeafMat = new THREE.MeshStandardMaterial({
      map: farOakTex,
      color: 0xbac4d6,
      roughness: 0.78,
    });

    const lintel = new THREE.Mesh(new THREE.BoxGeometry(w + 0.64, 0.4, 0.56), frameMat);
    lintel.position.set(0, h + 0.16, 0);
    farGroup.add(lintel);

    const jambL = new THREE.Mesh(new THREE.BoxGeometry(0.32, h, 0.52), frameMat);
    jambL.position.set(-w / 2 - 0.16, h / 2, 0);
    farGroup.add(jambL);

    const jambR = new THREE.Mesh(new THREE.BoxGeometry(0.32, h, 0.52), frameMat);
    jambR.position.set(w / 2 + 0.16, h / 2, 0);
    farGroup.add(jambR);

    const monolith = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.28), oakLeafMat);
    monolith.position.set(0, h / 2, 0);
    monolith.castShadow = true;
    monolith.receiveShadow = true;
    farGroup.add(monolith);

    const rim = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.68, 0.05, 0.58),
      new THREE.MeshBasicMaterial({ color: 0xaec2e0, transparent: true, opacity: 0.72 })
    );
    rim.position.set(0, h + 0.37, 0.04);
    farGroup.add(rim);

    // Sculpted blue-hour skylight illuminating the towering weathered oak door face!
    const farDoorGlow = new THREE.PointLight(0xa4c0eb, 3.2, 13.0, 1.4);
    farDoorGlow.position.set(-0.9, 2.8, 2.8);
    farGroup.add(farDoorGlow);

    root.add(farGroup);
  }

  // 7. Cardboard Request Boxes (corrugated parcel + packing tape + subtle D-015 dashed ring!)
  const boxVisuals = new Map<string, RequestBoxVisual>();
  for (const box of level.boxes) {
    const bv = buildRequestBoxVisual(box, s);
    root.add(bv.group);
    root.add(bv.dropMarker);
    boxVisuals.set(box.id, bv);
  }

  // 8. Interactive Nodes (warm brass desk lamp in Act 1A, subtle glowing floor threshold markers)
  const nodeVisuals = new Map<string, NodeVisual>();
  for (const node of level.nodes) {
    const nv = buildNodeVisual(node, s);
    root.add(nv.group);
    nodeVisuals.set(node.id, nv);
  }

  // 9. Ethereal Circular Bokeh Air Dust Motes (ZERO blocky square pixels!)
  const dustCount = 220;
  const positions = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    positions[i * 3] = (level.bounds.x + Math.random() * level.bounds.w) * s;
    positions[i * 3 + 1] = 0.25 + Math.random() * 2.8;
    positions[i * 3 + 2] = (level.bounds.y + Math.random() * level.bounds.h) * s;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const dustMat = new THREE.PointsMaterial({
    color: isCold ? 0xdff0ff : isWarmSunset ? 0xffe4b8 : 0xcbd9f2,
    map: createBokehDustTexture(),
    size: 0.115,
    transparent: true,
    opacity: isCold ? 0.20 : 0.44,
    alphaTest: 0.01,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  root.add(dustPoints);

  return { root, dustPoints, curtains, sunbeamMats, guideMeshes, dynamicDoor, boxVisuals, nodeVisuals };
}

/**
 * Builds a real 3D recessed campus window wall with lower wainscoting,
 * dark window mullions, painted sky backdrop visible outside, swaying sheer white curtains,
 * diagonal volumetric god-ray sunbeams, AND warm/cool floor light patches!
 */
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
  beamOpacity: number,
  isWarmSunset: boolean
): void {
  const w = prop.rect.w * s;
  const d = prop.rect.h * s;
  const h = Math.max(3.2, prop.height + 0.5);
  const cx = (prop.rect.x + prop.rect.w / 2) * s;
  const cz = (prop.rect.y + prop.rect.h / 2) * s;

  // Lower wainscoting wall (0 .. 0.95m) — castShadow=false so exterior sunlight floods cleanly INTO the room!
  const lower = new THREE.Mesh(new THREE.BoxGeometry(w, 0.95, d), wallMat);
  lower.position.set(cx, 0.475, cz);
  lower.castShadow = false;
  lower.receiveShadow = true;
  root.add(lower);

  // Wooden window sill ledge
  const sill = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.08, 0.06, d + 0.06),
    new THREE.MeshStandardMaterial({ color: 0xc8bcac, roughness: 0.62 })
  );
  sill.position.set(cx, 0.98, cz);
  root.add(sill);

  // Upper lintel beam (2.75m .. h)
  const upperH = Math.max(0.4, h - 2.75);
  const upper = new THREE.Mesh(new THREE.BoxGeometry(w, upperH, d), wallMat);
  upper.position.set(cx, 2.75 + upperH / 2, cz);
  upper.castShadow = false;
  root.add(upper);

  // Vertical mullions & translucent swaying curtains along the window span (Z axis)
  const spanCount = Math.max(2, Math.floor(d / 2.4));
  const stepZ = d / spanCount;
  const zStart = prop.rect.y * s;

  const curtainMat = new THREE.MeshStandardMaterial({
    color: 0xfaf3e8,
    roughness: 0.9,
    transparent: true,
    opacity: 0.52,
    side: THREE.DoubleSide,
  });

  const floorPatchTex = createFloorSunPatchTexture(isWarmSunset);
  const floorPatchMat = new THREE.MeshBasicMaterial({
    map: floorPatchTex,
    transparent: true,
    opacity: isWarmSunset ? 0.62 : 0.44,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  for (let i = 0; i <= spanCount; i++) {
    const mz = zStart + i * stepZ;
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, 1.82, 0.09), mullionMat);
    mullion.position.set(cx, 1.88, mz);
    mullion.castShadow = true;
    root.add(mullion);

    // Hang softly swaying sheer curtain panel beside every mullion
    if (i < spanCount) {
      const curtain = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 1.72, 2, 4), curtainMat);
      curtain.position.set(cx + w / 2 + 0.07, 1.86, mz + 0.32);
      curtain.rotation.y = Math.PI / 2;
      curtain.userData.phase = i * 1.3;
      root.add(curtain);
      curtains.push(curtain);

      // Slanted volumetric god-ray beam + Makoto Shinkai floor sun-patch rectangle streaming into the room!
      if (i % 2 === 0) {
        const beamMat = createSunbeamMaterial(beamColorHex, beamOpacity);
        sunbeamMats.push(beamMat);
        const beamLen = 5.4;
        const beamPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.9, beamLen), beamMat);
        beamPlane.position.set(cx + w / 2 + 2.2, 1.32, mz + stepZ * 0.5);
        beamPlane.rotation.order = 'YXZ';
        beamPlane.rotation.y = Math.PI / 2;
        beamPlane.rotation.x = -Math.PI * 0.34;
        root.add(beamPlane);

        // Warm golden or cool blue-hour floor window light patch!
        const sunPatch = new THREE.Mesh(new THREE.PlaneGeometry(4.6, Math.min(2.6, stepZ * 0.92)), floorPatchMat);
        sunPatch.rotation.x = -Math.PI / 2;
        sunPatch.position.set(cx + w / 2 + 2.45, 0.017, mz + stepZ * 0.52);
        root.add(sunPatch);
      }
    }
  }

  // Luminous painted sky/campus vista panel flush with window wall length (zero overshoot into adjacent rooms!)
  const skyPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(d, 4.6),
    new THREE.MeshBasicMaterial({ map: skyTex })
  );
  skyPanel.position.set(cx - w / 2 - 1.4, 2.25, cz);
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

    const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.03, 0.06, d + 0.03), mats.wallCapMat);
    cap.position.set(cx, h + 0.03, cz);
    cap.receiveShadow = true;
    root.add(cap);

    // Subtle dark wood baseboard molding at floor contact
    if (!mats.cutawayHeight && !mats.isCold) {
      const base = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.14, d + 0.04), mats.darkMetalMat);
      base.position.set(cx, 0.07, cz);
      root.add(base);
    }
  } else if (prop.kind === 'desk' || prop.kind === 'table' || prop.kind === 'bench') {
    const topThick = 0.075;
    const topMat =
      prop.accent === 'cold'
        ? new THREE.MeshStandardMaterial({ color: 0xeff5fc, roughness: 0.36, metalness: 0.1 })
        : mats.woodMat;
    const top = new THREE.Mesh(new THREE.BoxGeometry(w, topThick, d), topMat);
    top.position.set(cx, h - topThick / 2, cz);
    top.castShadow = true;
    top.receiveShadow = true;
    root.add(top);

    // Four crisp architectural steel legs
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

    // Add realistic tucked wooden student chairs behind classroom desks!
    if (prop.kind === 'desk' && !mats.isCold && w > 1.4) {
      const chairOffsets = [-w * 0.24, w * 0.24];
      for (const co of chairOffsets) {
        const seat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.4), mats.woodMat);
        seat.position.set(cx + co, 0.44, cz + d / 2 + 0.22);
        seat.castShadow = true;
        root.add(seat);

        const back = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.04), mats.woodMat);
        back.position.set(cx + co, 0.65, cz + d / 2 + 0.4);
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

    if (prop.accent === 'warm_trim') {
      const trim = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.92, 0.035, 0.06),
        new THREE.MeshStandardMaterial({
          color: 0xf2cf8a,
          emissive: new THREE.Color(0xd9a14a),
          emissiveIntensity: 0.75,
        })
      );
      trim.position.set(cx, h + 0.015, cz + d / 2 - 0.05);
      root.add(trim);
    }
  } else if (prop.kind === 'terminal') {
    const base = new THREE.Mesh(new THREE.BoxGeometry(w, h * 0.65, d), mats.darkMetalMat);
    base.position.set(cx, h * 0.325, cz);
    base.castShadow = true;
    root.add(base);

    const screenColor = prop.accent === 'cold' ? 0xc2e2ff : 0xffd796;
    const screen = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.84, h * 0.34, 0.06),
      new THREE.MeshStandardMaterial({
        color: screenColor,
        emissive: new THREE.Color(screenColor),
        emissiveIntensity: prop.accent === 'cold' ? 1.55 : 1.25,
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
        color: 0x99acc4,
        transparent: true,
        opacity: 0.26,
        roughness: 0.18,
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
  const hM = spec.kind === 'finale_monument' ? 3.85 : 2.7;

  const frameMat = new THREE.MeshStandardMaterial({
    color: spec.kind === 'cold_closing' ? 0xaab7c7 : 0x454a54,
    roughness: 0.62,
    metalness: 0.16,
  });

  if (spec.kind === 'narrowing_opportunity') {
    // Act 3 East Opportunity Door: wooden & frosted-glass lab doors narrowing a warm golden spill!
    const leafMat = new THREE.MeshStandardMaterial({
      map: textures.schoolWood,
      color: 0x7a6552,
      roughness: 0.7,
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

    const slitGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(7.6, wM * 1.6),
      new THREE.MeshBasicMaterial({
        map: createFeatheredSpillTexture(),
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    slitGlow.rotation.x = -Math.PI / 2;
    slitGlow.position.set(-3.8, 0.025, 0);
    group.add(slitGlow);

    const slitLight = new THREE.PointLight(0xffcf78, 3.5, 9.2, 1.6);
    slitLight.position.set(-0.6, 1.5, 0);
    group.add(slitLight);

    const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.3, wM + 0.4), frameMat);
    lintel.position.set(0, hM + 0.14, 0);
    group.add(lintel);

    return { kind: spec.kind, group, leafA, leafB, slitGlow, slitLight, baseWidthM: wM };
  }

  if (spec.kind === 'cold_closing') {
    // Act 3 Cold Room South Door (D-017): heavy painted steel leaves with frosted glass window panels!
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x7f8e9f, roughness: 0.48, metalness: 0.25 });
    const frostedMat = new THREE.MeshStandardMaterial({
      color: 0xd8e4f0,
      roughness: 0.35,
      transparent: true,
      opacity: 0.48,
    });
    const leafW = wM * 0.52;

    const makeLeaf = (xPos: number) => {
      const leafGrp = new THREE.Group();
      leafGrp.position.set(xPos, 0, 0);
      const lower = new THREE.Mesh(new THREE.BoxGeometry(leafW, 1.15, 0.2), steelMat);
      lower.position.y = 0.575;
      const top = new THREE.Mesh(new THREE.BoxGeometry(leafW, 0.35, 0.2), steelMat);
      top.position.y = hM - 0.175;
      const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.14, hM - 1.5, 0.2), steelMat);
      sideL.position.set(-leafW / 2 + 0.07, 1.15 + (hM - 1.5) / 2, 0);
      const sideR = new THREE.Mesh(new THREE.BoxGeometry(0.14, hM - 1.5, 0.2), steelMat);
      sideR.position.set(leafW / 2 - 0.07, 1.15 + (hM - 1.5) / 2, 0);
      const glass = new THREE.Mesh(new THREE.BoxGeometry(leafW - 0.28, hM - 1.5, 0.04), frostedMat);
      glass.position.y = 1.15 + (hM - 1.5) / 2;
      leafGrp.add(lower, top, sideL, sideR, glass);
      return leafGrp;
    };

    const leafA = makeLeaf(-wM * 0.4);
    const leafB = makeLeaf(wM * 0.4);
    group.add(leafA, leafB);

    return { kind: spec.kind, group, leafA, leafB, baseWidthM: wM };
  }

  // Towering 3.85m Act 4B Aged-Oak Monumental Final Door (D-004 / D-018)
  const portalMat = new THREE.MeshStandardMaterial({ color: 0x566074, roughness: 0.64, metalness: 0.14 });
  const jambL = new THREE.Mesh(new THREE.BoxGeometry(0.36, hM + 0.25, 0.62), portalMat);
  jambL.position.set(-wM / 2 - 0.18, (hM + 0.25) / 2, 0);
  jambL.castShadow = true;
  group.add(jambL);

  const jambR = new THREE.Mesh(new THREE.BoxGeometry(0.36, hM + 0.25, 0.62), portalMat);
  jambR.position.set(wM / 2 + 0.18, (hM + 0.25) / 2, 0);
  jambR.castShadow = true;
  group.add(jambR);

  const lintel = new THREE.Mesh(new THREE.BoxGeometry(wM + 0.76, 0.4, 0.68), portalMat);
  lintel.position.set(0, hM + 0.22, 0);
  lintel.castShadow = true;
  group.add(lintel);

  const hingePivot = new THREE.Group();
  hingePivot.position.set(-wM / 2, 0, 0);
  group.add(hingePivot);

  const agedOakCopy = textures.agedOak.clone();
  agedOakCopy.needsUpdate = true;
  agedOakCopy.repeat.set(1.2, 1.8);
  const doorLeafMat = new THREE.MeshStandardMaterial({
    map: agedOakCopy,
    color: 0xc4ccd9,
    roughness: 0.78,
    metalness: 0.08,
  });
  const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(wM, hM, 0.26), doorLeafMat);
  doorLeaf.position.set(wM / 2, hM / 2, 0);
  doorLeaf.castShadow = true;
  doorLeaf.receiveShadow = true;
  hingePivot.add(doorLeaf);

  // Subtle brass vertical door handle
  const handle = new THREE.Mesh(
    new THREE.BoxGeometry(0.055, 0.46, 0.11),
    new THREE.MeshStandardMaterial({ color: 0xc2b394, roughness: 0.36, metalness: 0.62 })
  );
  handle.position.set(wM - 0.22, 1.38, 0.17);
  hingePivot.add(handle);

  // Sculpted twilight chiaroscuro front light so aged-oak wood grain & portal frame glow subtly even in quiet darkness!
  const doorFrontLight = new THREE.PointLight(0x8faad6, 2.4, 9.0, 1.5);
  doorFrontLight.position.set(-0.6, 3.2, 2.3);
  group.add(doorFrontLight);

  // Delicate feathered warm light sliver seeping organically along the floor seam underneath the door!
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

  // Pre-build 9 organic jagged kintsugi-gold porcelain fractures (100% hidden until revealing_cracks!)
  const crackDefs: Array<{
    points: Array<[number, number]>;
    branch?: Array<[number, number]>;
    crooked?: boolean;
  }> = [
    {
      points: [[0.24, 0.28], [0.38, 0.64], [0.33, 0.98], [0.56, 1.38], [0.52, 1.66], [0.78, 1.98]],
      branch: [[0.33, 0.98], [0.58, 1.08], [0.72, 1.24]],
    },
    // Slot 1: Act 2 crooked, wider warmest-amber central embarrassment fracture!
    {
      points: [
        [0.94, 0.10],
        [1.18, 0.52],
        [1.02, 0.88],
        [0.86, 1.28],
        [1.36, 1.72],
        [1.14, 2.24],
        [1.05, 2.74],
        [1.42, 3.16],
        [1.34, 3.55],
      ],
      branch: [[1.36, 1.72], [1.68, 2.02], [1.94, 1.92], [2.10, 2.18]],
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

    const addCrack = (pts: Array<[number, number]>, radius: number) => {
      // Build crisp jagged piecewise porcelain fracture path (slightly sharp corners rather than rubber hoses!)
      const vecs = pts.map(([x, y]) => new THREE.Vector3(x * scaleX, y, 0.142));
      const path = new THREE.CurvePath<THREE.Vector3>();
      for (let i = 0; i < vecs.length - 1; i++) {
        path.add(new THREE.LineCurve3(vecs[i], vecs[i + 1]));
      }
      const geo = new THREE.TubeGeometry(path, Math.max(16, vecs.length * 5), radius, 6, false);
      const mat = new THREE.MeshStandardMaterial({
        color: 0xfff7e2,
        emissive: new THREE.Color(def.crooked ? 0xffb648 : 0xffe296),
        emissiveIntensity: 0,
        roughness: 0.22,
        transparent: true,
        opacity: 0,
      });
      materials.push(mat);
      cg.add(new THREE.Mesh(geo, mat));
    };

    const baseR = def.crooked ? 0.022 : 0.0105;
    addCrack(def.points, baseR);
    if (def.branch) addCrack(def.branch, baseR * 0.62);
    hingePivot.add(cg);
    return { group: cg, materials, isCrookedSlot: Boolean(def.crooked) };
  });

  const slitLight = new THREE.PointLight(0xffdc96, 0, 10.5, 1.5);
  slitLight.position.set(0, 1.8, -0.7);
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

function buildRequestBoxVisual(box: RequestBoxEntity, s: number): RequestBoxVisual {
  const group = new THREE.Group();
  group.position.set(box.pos.x * s, 0, box.pos.y * s);

  const sz = box.heavy ? 0.56 : 0.38;
  // Realistic corrugated cardboard shipping box with packing tape (tactile campus feel!)
  const parcel = new THREE.Mesh(
    new THREE.BoxGeometry(sz, sz * 0.82, sz * 0.92),
    new THREE.MeshStandardMaterial({ color: 0xa48867, roughness: 0.88, metalness: 0.02 })
  );
  parcel.position.y = (sz * 0.82) / 2;
  parcel.castShadow = true;
  parcel.receiveShadow = true;
  group.add(parcel);

  const tape = new THREE.Mesh(
    new THREE.BoxGeometry(sz + 0.015, 0.02, 0.065),
    new THREE.MeshStandardMaterial({ color: 0xd0bc96, roughness: 0.6 })
  );
  tape.position.y = sz * 0.82 + 0.008;
  group.add(tape);

  // Subtle dashed floor outline ring (D-015 dual-channel semantics!)
  const ringPts: THREE.Vector3[] = [];
  const r = box.heavy ? 0.62 : 0.46;
  for (let i = 0; i <= 32; i++) {
    const a = (i / 32) * Math.PI * 2;
    ringPts.push(new THREE.Vector3(Math.cos(a) * r, 0.024, Math.sin(a) * r));
  }
  const ringGeo = new THREE.BufferGeometry().setFromPoints(ringPts);
  const ringMat = new THREE.LineDashedMaterial({
    color: 0xc2ccd8,
    dashSize: 0.14,
    gapSize: 0.1,
    transparent: true,
    opacity: 0.75,
  });
  const dashedRing = new THREE.LineLoop(ringGeo, ringMat);
  dashedRing.computeLineDistances();
  group.add(dashedRing);

  const dropMarker = new THREE.Group();
  dropMarker.position.set(box.dropTarget.x * s, 0.02, box.dropTarget.y * s);
  const dropPlate = new THREE.Mesh(
    new THREE.RingGeometry(0.42, 0.56, 24),
    new THREE.MeshBasicMaterial({
      color: 0x9fc4e8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    })
  );
  dropPlate.rotation.x = -Math.PI / 2;
  dropMarker.add(dropPlate);

  // Translucent cool vertical beacon column that lights up smoothly while carrying the box!
  const dropBeaconMat = new THREE.MeshBasicMaterial({
    color: 0x8cb8e8,
    transparent: true,
    opacity: 0.08,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const dropBeacon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.48, 1.85, 20, 1, true),
    dropBeaconMat
  );
  dropBeacon.position.y = 0.92;
  dropMarker.add(dropBeacon);

  return { id: box.id, group, dashedRing, dropMarker, dropBeaconMat };
}

function buildNodeVisual(node: InteractNode, s: number): NodeVisual {
  const group = new THREE.Group();
  group.position.set(node.pos.x * s, 0, node.pos.y * s);

  const isExit = node.kind === 'act_exit_door';
  const isStage = node.kind === 'act2_stage_zone' || node.kind === 'act1_call_zone';
  const isTutorial = node.kind === 'tutorial_lamp';

  const ringRadius = isStage ? 0.96 : isExit ? 0.68 : 0.62;
  const ringMat = new THREE.MeshBasicMaterial({
    color: isStage ? 0xe0484e : 0xf4cf84,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: node.active ? 0.42 : 0.0,
    depthWrite: false,
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(ringRadius - 0.045, ringRadius, 32), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.022;
  group.add(ring);

  const coreMat = new THREE.MeshStandardMaterial({
    color: isTutorial ? 0xffe8ba : 0xe4dfd4,
    emissive: new THREE.Color(isStage ? 0xc2383e : 0xf5c86e),
    emissiveIntensity: node.active ? (isTutorial ? 0.55 : 0.75) : 0,
    roughness: 0.35,
  });

  let pointLight: THREE.PointLight | undefined;
  let doorPivot: THREE.Group | undefined;
  let doorSpillMat: THREE.MeshBasicMaterial | undefined;

  if (isTutorial) {
    // Iconic 1.52m tall vintage brass campus standing floor lamp (unmistakably visible over protagonist's shoulder!)
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0x6b5c42,
      roughness: 0.42,
      metalness: 0.55,
    });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.06, 16), brassMat);
    base.position.y = 0.03;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 1.32, 10), brassMat);
    pole.position.y = 0.70;
    pole.castShadow = true;
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.32, 0.34, 16), coreMat);
    shade.position.y = 1.44;
    shade.castShadow = true;
    group.add(base, pole, shade);

    pointLight = new THREE.PointLight(0xffcf7a, 0.75, 9.5, 1.5);
    pointLight.position.set(0, 1.55, 0);
    group.add(pointLight);
  } else if (node.kind === 'act1_opt' || node.kind === 'act2_opt') {
    // Warm folded paper note / glowing campus marker on subtle plinth
    const note = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 0.22), coreMat);
    note.position.y = 0.06;
    group.add(note);
  } else if (isExit) {
    // REAL 3D SWINGING ARCHITECTURAL EXIT DOORWAY! Starts closed -> swings open bathing floor in warm golden light!
    const doorRoot = new THREE.Group();
    const isEastWallDoor = node.id === 'act4a_exit';
    if (isEastWallDoor) {
      doorRoot.rotation.y = -Math.PI / 2;
      doorRoot.position.x = 0.55;
    } else {
      doorRoot.position.z = -0.22;
    }

    const dW = 1.28;
    const dH = 2.38;
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x4b4642, roughness: 0.62 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x6e5946, roughness: 0.72 });

    const jambL = new THREE.Mesh(new THREE.BoxGeometry(0.14, dH + 0.14, 0.28), frameMat);
    jambL.position.set(-dW / 2 - 0.07, (dH + 0.14) / 2, 0);
    const jambR = new THREE.Mesh(new THREE.BoxGeometry(0.14, dH + 0.14, 0.28), frameMat);
    jambR.position.set(dW / 2 + 0.07, (dH + 0.14) / 2, 0);
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(dW + 0.28, 0.16, 0.30), frameMat);
    lintel.position.set(0, dH + 0.08, 0);
    doorRoot.add(jambL, jambR, lintel);

    // Warm backlit doorway backdrop (shines brightly when door leaf swings open!)
    const backing = new THREE.Mesh(new THREE.PlaneGeometry(dW, dH), coreMat);
    backing.position.set(0, dH / 2, -0.06);
    doorRoot.add(backing);

    // Hinged swinging wooden door leaf + brass handle
    doorPivot = new THREE.Group();
    doorPivot.position.set(-dW / 2, 0, 0.04);
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(dW, dH, 0.09), leafMat);
    leaf.position.set(dW / 2, dH / 2, 0);
    leaf.castShadow = true;
    const knob = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0xd8bf86, roughness: 0.35, metalness: 0.65 })
    );
    knob.position.set(dW - 0.14, 1.05, 0.07);
    doorPivot.add(leaf, knob);
    doorRoot.add(doorPivot);

    // Feathered golden floor spill pouring out from the open doorway!
    doorSpillMat = new THREE.MeshBasicMaterial({
      map: createFeatheredBottomGlowTexture(),
      color: 0xffdf96,
      transparent: true,
      opacity: node.active ? 0.72 : 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const spill = new THREE.Mesh(new THREE.PlaneGeometry(dW * 1.45, 2.6), doorSpillMat);
    spill.rotation.x = -Math.PI / 2;
    spill.position.set(0, 0.026, 1.35);
    doorRoot.add(spill);

    group.add(doorRoot);

    pointLight = new THREE.PointLight(0xffd788, node.active ? 2.6 : 0, 7.5, 1.5);
    pointLight.position.set(0, 1.4, isEastWallDoor ? 0 : 0.65);
    group.add(pointLight);
  }

  return { id: node.id, group, ringMat, coreMat, pointLight, doorPivot, doorSpillMat };
}
