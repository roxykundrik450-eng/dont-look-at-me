import * as THREE from 'three';
import type { LevelBlueprint } from '../core/levels';
import type { ArchProp, InteractNode, RequestBoxEntity } from '../core/types';

export interface ProceduralTextures {
  floorMap: THREE.CanvasTexture;
  floorColdMap: THREE.CanvasTexture;
  wallMap: THREE.CanvasTexture;
}

export function createProceduralTextures(): ProceduralTextures {
  const makeConcreteCanvas = (cold: boolean): THREE.CanvasTexture => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = cold ? '#cfd8e2' : '#404652';
      ctx.fillRect(0, 0, 512, 512);

      // Tactile matte concrete & drafting-paper grain
      for (let i = 0; i < 16000; i++) {
        const x = Math.random() * 512;
        const y = Math.random() * 512;
        const v = cold ? 194 + Math.floor(Math.random() * 38) : 52 + Math.floor(Math.random() * 34);
        ctx.fillStyle = `rgba(${v}, ${v + (cold ? 6 : 2)}, ${v + (cold ? 12 : 5)}, 0.36)`;
        ctx.fillRect(x, y, 2, 2);
      }

      // Subtle architectural concrete slab seams
      ctx.strokeStyle = cold ? 'rgba(130, 146, 165, 0.24)' : 'rgba(20, 23, 30, 0.45)';
      ctx.lineWidth = 1.6;
      for (let p = 0; p <= 512; p += 128) {
        ctx.beginPath();
        ctx.moveTo(p, 0);
        ctx.lineTo(p, 512);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, p);
        ctx.lineTo(512, p);
        ctx.stroke();
      }
      // Subtle micro highlight beside slab seam for depth
      ctx.strokeStyle = cold ? 'rgba(255, 255, 255, 0.22)' : 'rgba(128, 138, 156, 0.14)';
      ctx.lineWidth = 1;
      for (let p = 2; p <= 512; p += 128) {
        ctx.beginPath();
        ctx.moveTo(p, 0);
        ctx.lineTo(p, 512);
        ctx.stroke();
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const makeWallCanvas = (): THREE.CanvasTexture => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#565e6d';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 5500; i++) {
        const x = Math.random() * 256;
        const y = Math.random() * 256;
        const v = 72 + Math.floor(Math.random() * 34);
        ctx.fillStyle = `rgba(${v}, ${v + 3}, ${v + 6}, 0.34)`;
        ctx.fillRect(x, y, 2, 2);
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  return {
    floorMap: makeConcreteCanvas(false),
    floorColdMap: makeConcreteCanvas(true),
    wallMap: makeWallCanvas(),
  };
}

function createFeatheredSpillTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Horizontal linear falloff from right doorway edge (x=256) to left corridor (x=0)
    const gradX = ctx.createLinearGradient(256, 0, 0, 0);
    gradX.addColorStop(0.0, 'rgba(255, 214, 134, 0.92)');
    gradX.addColorStop(0.35, 'rgba(255, 206, 120, 0.45)');
    gradX.addColorStop(0.75, 'rgba(255, 198, 108, 0.12)');
    gradX.addColorStop(1.0, 'rgba(255, 198, 108, 0.0)');
    ctx.fillStyle = gradX;
    ctx.fillRect(0, 0, 256, 128);

    // Soft vertical edge feathering so the floor spill never looks like a hard rectangle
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
}

export interface NodeVisual {
  id: string;
  group: THREE.Group;
  ringMat: THREE.MeshBasicMaterial;
  coreMat: THREE.MeshStandardMaterial;
  pointLight?: THREE.PointLight;
}

export interface BuiltArchitecture {
  root: THREE.Group;
  dustPoints: THREE.Points;
  dynamicDoor: DynamicDoorHandles | null;
  boxVisuals: Map<string, RequestBoxVisual>;
  nodeVisuals: Map<string, NodeVisual>;
}

/**
 * Construct rich 2.5D high-overhead monochrome architectural geometry from a LevelBlueprint.
 */
export function buildArchitecture(
  level: LevelBlueprint,
  pxPerMeter: number,
  textures: ProceduralTextures
): BuiltArchitecture {
  const root = new THREE.Group();
  const s = 1 / pxPerMeter;
  const isCold = level.coldTint > 0.6;

  // 1. Textured architectural floor slab
  const floorW = (level.bounds.w + 180) * s;
  const floorH = (level.bounds.h + 180) * s;
  const floorTex = (isCold ? textures.floorColdMap : textures.floorMap).clone();
  floorTex.needsUpdate = true;
  floorTex.repeat.set(Math.max(2, floorW / 3.2), Math.max(2, floorH / 3.2));

  const floorGeo = new THREE.PlaneGeometry(floorW, floorH);
  floorGeo.rotateX(-Math.PI / 2);
  const floorMat = new THREE.MeshStandardMaterial({
    map: floorTex,
    roughness: isCold ? 0.56 : 0.84,
    metalness: 0.04,
  });
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.position.set(
    (level.bounds.x + level.bounds.w / 2) * s,
    0,
    (level.bounds.y + level.bounds.h / 2) * s
  );
  floorMesh.receiveShadow = true;
  root.add(floorMesh);

  // Subtle dark outer void skirt beyond walls
  const wallMatDark = new THREE.MeshStandardMaterial({
    map: textures.wallMap,
    color: isCold ? 0xdde5ef : 0x5d6575,
    roughness: 0.74,
    metalness: 0.06,
  });
  const wallCapMat = new THREE.MeshStandardMaterial({
    color: isCold ? 0xf5f8fc : 0x8c96a8,
    roughness: 0.5,
    metalness: 0.08,
  });
  const deskTopMat = new THREE.MeshStandardMaterial({
    color: isCold ? 0xeaf0f7 : 0x6b7382,
    roughness: 0.62,
    metalness: 0.06,
  });
  const deskLegMat = new THREE.MeshStandardMaterial({
    color: isCold ? 0x9aa6b5 : 0x262a33,
    roughness: 0.72,
    metalness: 0.2,
  });

  // 2. Sculpted architectural props (real thickness, cap trims, desk legs, terminal glows!)
  for (const prop of level.props) {
    buildPropMesh(prop, s, root, { wallMatDark, wallCapMat, deskTopMat, deskLegMat, isCold });
  }

  // 3. Soft architectural window light shafts across the floor
  for (const shaft of level.windowShafts) {
    const shaftGeo = new THREE.PlaneGeometry(shaft.w * s, shaft.h * s);
    shaftGeo.rotateX(-Math.PI / 2);
    const shaftMat = new THREE.MeshBasicMaterial({
      color: isCold ? 0xdff0ff : 0xd6d3cb,
      transparent: true,
      opacity: isCold ? 0.14 : 0.065,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const mesh = new THREE.Mesh(shaftGeo, shaftMat);
    mesh.position.set(shaft.x * s, 0.012, shaft.y * s);
    mesh.rotation.y = shaft.angle;
    root.add(mesh);
  }

  // 4. Recessed warm/cool floor guide inlays (anti-lost spatial sightlines)
  for (const g of level.guides) {
    const dx = (g.to.x - g.from.x) * s;
    const dz = (g.to.y - g.from.y) * s;
    const len = Math.hypot(dx, dz);
    if (len < 0.05) continue;
    const stripGeo = new THREE.PlaneGeometry(len, 0.065);
    stripGeo.rotateX(-Math.PI / 2);
    const stripMat = new THREE.MeshBasicMaterial({
      color: g.color === 'warm' ? 0xf3cc82 : 0x8ea6bf,
      transparent: true,
      opacity: g.opacity ?? 0.3,
      depthWrite: false,
    });
    const strip = new THREE.Mesh(stripGeo, stripMat);
    strip.position.set(((g.from.x + g.to.x) * 0.5) * s, 0.016, ((g.from.y + g.to.y) * 0.5) * s);
    strip.rotation.y = -Math.atan2(dz, dx);
    root.add(strip);
  }

  // 5. Cold Room sterile overhead fluorescent bar
  if (isCold) {
    const barGeo = new THREE.BoxGeometry(5.6, 0.07, 0.22);
    const barMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: new THREE.Color(0xdcf0ff),
      emissiveIntensity: 2.2,
    });
    const bar = new THREE.Mesh(barGeo, barMat);
    bar.position.set(0, 3.3, -1.2);
    root.add(bar);
  }

  // 6. Dynamic Doors (Opportunity Door / Cold Closing Door / Monumental Finale Door)
  let dynamicDoor: DynamicDoorHandles | null = null;
  if (level.dynamicDoor) {
    dynamicDoor = buildDynamicDoor(level.dynamicDoor, s);
    root.add(dynamicDoor.group);
  }

  // 7. Distant Larger Dark Door at far end of Epilogue Corridor (D-013)
  if (level.epilogueFarDoor) {
    const fd = level.epilogueFarDoor;
    const farGroup = new THREE.Group();
    farGroup.position.set(fd.x * s, 0, fd.y * s);
    const w = fd.width * s;
    const h = 3.55;

    // Monumental dark frame for the next larger door in the epilogue corridor
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x454c5a, roughness: 0.65 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x161920, roughness: 0.82 });

    const lintel = new THREE.Mesh(new THREE.BoxGeometry(w + 0.56, 0.36, 0.5), frameMat);
    lintel.position.set(0, h + 0.14, 0);
    farGroup.add(lintel);

    const jambL = new THREE.Mesh(new THREE.BoxGeometry(0.28, h, 0.46), frameMat);
    jambL.position.set(-w / 2 - 0.14, h / 2, 0);
    farGroup.add(jambL);

    const jambR = new THREE.Mesh(new THREE.BoxGeometry(0.28, h, 0.46), frameMat);
    jambR.position.set(w / 2 + 0.14, h / 2, 0);
    farGroup.add(jambR);

    const monolith = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.26), leafMat);
    monolith.position.set(0, h / 2, 0);
    monolith.castShadow = true;
    farGroup.add(monolith);

    // Subtle cool moonlight rim around the next larger door so its scale reads silently in the distance
    const rim = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.6, 0.05, 0.52),
      new THREE.MeshBasicMaterial({ color: 0x8b96ab, transparent: true, opacity: 0.72 })
    );
    rim.position.set(0, h + 0.34, 0.04);
    farGroup.add(rim);

    const farDoorGlow = new THREE.PointLight(0x9fb0cc, 0.9, 7.0, 1.8);
    farDoorGlow.position.set(0, 2.4, 1.4);
    farGroup.add(farDoorGlow);

    root.add(farGroup);
  }

  // 8. Request Boxes (cold-gray parcel + dashed outline ring D-015 + drop zone marker)
  const boxVisuals = new Map<string, RequestBoxVisual>();
  for (const box of level.boxes) {
    const bv = buildRequestBoxVisual(box, s);
    root.add(bv.group);
    root.add(bv.dropMarker);
    boxVisuals.set(box.id, bv);
  }

  // 9. Interactive Nodes (subtle warm architectural fixtures — never arcade icons!)
  const nodeVisuals = new Map<string, NodeVisual>();
  for (const node of level.nodes) {
    const nv = buildNodeVisual(node, s);
    root.add(nv.group);
    nodeVisuals.set(node.id, nv);
  }

  // 10. Floating air dust motes (gives every frame filmic depth and quiet life)
  const dustCount = 240;
  const positions = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    positions[i * 3] = (level.bounds.x + Math.random() * level.bounds.w) * s;
    positions[i * 3 + 1] = 0.25 + Math.random() * 2.6;
    positions[i * 3 + 2] = (level.bounds.y + Math.random() * level.bounds.h) * s;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const dustMat = new THREE.PointsMaterial({
    color: isCold ? 0xd9ecff : 0xe8e0cf,
    size: 0.045,
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
  });
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  root.add(dustPoints);

  return { root, dustPoints, dynamicDoor, boxVisuals, nodeVisuals };
}

function buildPropMesh(
  prop: ArchProp,
  s: number,
  root: THREE.Group,
  mats: {
    wallMatDark: THREE.MeshStandardMaterial;
    wallCapMat: THREE.MeshStandardMaterial;
    deskTopMat: THREE.MeshStandardMaterial;
    deskLegMat: THREE.MeshStandardMaterial;
    isCold: boolean;
  }
): void {
  const w = prop.rect.w * s;
  const d = prop.rect.h * s;
  const h = prop.height;
  const cx = (prop.rect.x + prop.rect.w / 2) * s;
  const cz = (prop.rect.y + prop.rect.h / 2) * s;

  if (prop.kind === 'wall' || prop.kind === 'window_wall' || prop.kind === 'pillar') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats.wallMatDark);
    body.position.set(cx, h / 2, cz);
    body.castShadow = true;
    body.receiveShadow = true;
    root.add(body);

    // Crisp architectural top cap trim so silhouette edges pop under overhead lighting
    const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.03, 0.06, d + 0.03), mats.wallCapMat);
    cap.position.set(cx, h + 0.03, cz);
    cap.receiveShadow = true;
    root.add(cap);
  } else if (prop.kind === 'desk' || prop.kind === 'table' || prop.kind === 'bench') {
    // Tabletop slab + architectural side legs (reads unmistakably as real furniture!)
    const topThick = 0.09;
    const topMat =
      prop.accent === 'cold'
        ? new THREE.MeshStandardMaterial({ color: 0xeff4fa, roughness: 0.42, metalness: 0.08 })
        : mats.deskTopMat;
    const top = new THREE.Mesh(new THREE.BoxGeometry(w, topThick, d), topMat);
    top.position.set(cx, h - topThick / 2, cz);
    top.castShadow = true;
    top.receiveShadow = true;
    root.add(top);

    const legH = h - topThick;
    const legGeo = new THREE.BoxGeometry(0.08, legH, d * 0.78);
    const legL = new THREE.Mesh(legGeo, mats.deskLegMat);
    legL.position.set(cx - w / 2 + 0.1, legH / 2, cz);
    legL.castShadow = true;
    root.add(legL);

    const legR = new THREE.Mesh(legGeo, mats.deskLegMat);
    legR.position.set(cx + w / 2 - 0.1, legH / 2, cz);
    legR.castShadow = true;
    root.add(legR);
  } else if (prop.kind === 'podium') {
    const pod = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats.deskTopMat);
    pod.position.set(cx, h / 2, cz);
    pod.castShadow = true;
    pod.receiveShadow = true;
    root.add(pod);

    if (prop.accent === 'warm_trim') {
      const trim = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.92, 0.035, 0.06),
        new THREE.MeshStandardMaterial({
          color: 0xe6c78d,
          emissive: new THREE.Color(0xc99c4c),
          emissiveIntensity: 0.65,
        })
      );
      trim.position.set(cx, h + 0.015, cz + d / 2 - 0.05);
      root.add(trim);
    }
  } else if (prop.kind === 'terminal') {
    const base = new THREE.Mesh(new THREE.BoxGeometry(w, h * 0.65, d), mats.deskLegMat);
    base.position.set(cx, h * 0.325, cz);
    base.castShadow = true;
    root.add(base);

    const screenColor = prop.accent === 'cold' ? 0xb8dcff : 0xf2d194;
    const screen = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.82, h * 0.32, 0.06),
      new THREE.MeshStandardMaterial({
        color: screenColor,
        emissive: new THREE.Color(screenColor),
        emissiveIntensity: prop.accent === 'cold' ? 1.55 : 1.15,
      })
    );
    screen.position.set(cx, h * 0.82, cz);
    root.add(screen);
  } else if (prop.kind === 'stair_railing') {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, d), mats.wallCapMat);
    rail.position.set(cx, h, cz);
    rail.castShadow = true;
    root.add(rail);

    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(w, h - 0.08, 0.04),
      new THREE.MeshStandardMaterial({
        color: 0x7b8698,
        transparent: true,
        opacity: 0.25,
        roughness: 0.2,
      })
    );
    glass.position.set(cx, (h - 0.08) / 2, cz);
    root.add(glass);
  }
}

function buildDynamicDoor(
  spec: NonNullable<LevelBlueprint['dynamicDoor']>,
  s: number
): DynamicDoorHandles {
  const group = new THREE.Group();
  group.position.set(spec.x * s, 0, spec.y * s);
  const wM = spec.width * s;
  const hM = spec.kind === 'finale_monument' ? 3.15 : 2.65;

  const frameMat = new THREE.MeshStandardMaterial({
    color: spec.kind === 'cold_closing' ? 0xbac5d2 : 0x262930,
    roughness: 0.68,
    metalness: 0.14,
  });

  if (spec.kind === 'narrowing_opportunity') {
    // Act 3 East Opportunity Door: vertical orientation along X = +558, double sliding leaves narrowing a warm golden slit!
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x30343d, roughness: 0.72 });
    const leafH = wM * 0.5;
    const leafA = new THREE.Mesh(new THREE.BoxGeometry(0.24, hM, leafH), leafMat);
    leafA.position.set(0, hM / 2, -wM * 0.5);
    leafA.castShadow = true;
    group.add(leafA);

    const leafB = new THREE.Mesh(new THREE.BoxGeometry(0.24, hM, leafH), leafMat);
    leafB.position.set(0, hM / 2, wM * 0.5);
    leafB.castShadow = true;
    group.add(leafB);

    // Feathered warm golden floor light wedge pouring softly out of the narrowing slit
    const slitGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8, wM * 1.4),
      new THREE.MeshBasicMaterial({
        map: createFeatheredSpillTexture(),
        transparent: true,
        opacity: 0.75,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    slitGlow.rotation.x = -Math.PI / 2;
    slitGlow.position.set(-1.9, 0.025, 0);
    group.add(slitGlow);

    const slitLight = new THREE.PointLight(0xffcf78, 3.0, 8.2, 1.7);
    slitLight.position.set(-0.6, 1.4, 0);
    group.add(slitLight);

    // Door header frame
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, wM + 0.4), frameMat);
    lintel.position.set(0, hM + 0.14, 0);
    group.add(lintel);

    return { kind: spec.kind, group, leafA, leafB, slitGlow, slitLight, baseWidthM: wM };
  }

  if (spec.kind === 'cold_closing') {
    // Act 3 Cold Room South Door: slides shut over first 0.55s while glimpsing Roommate leaving outside!
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x8f9dad, roughness: 0.52 });
    const leafW = wM * 0.52;
    const leafA = new THREE.Mesh(new THREE.BoxGeometry(leafW, hM, 0.24), leafMat);
    leafA.position.set(-wM * 0.4, hM / 2, 0);
    group.add(leafA);

    const leafB = new THREE.Mesh(new THREE.BoxGeometry(leafW, hM, 0.24), leafMat);
    leafB.position.set(wM * 0.4, hM / 2, 0);
    group.add(leafB);

    return { kind: spec.kind, group, leafA, leafB, baseWidthM: wM };
  }

  // Monumental Act 4B Final Door (hinged on left jamb, 100% smooth until finale reveal!)
  const monumentFrameMat = new THREE.MeshStandardMaterial({
    color: 0x4b5260,
    roughness: 0.6,
    metalness: 0.16,
  });
  const jambL = new THREE.Mesh(new THREE.BoxGeometry(0.28, hM + 0.2, 0.52), monumentFrameMat);
  jambL.position.set(-wM / 2 - 0.14, (hM + 0.2) / 2, 0);
  jambL.castShadow = true;
  group.add(jambL);

  const jambR = new THREE.Mesh(new THREE.BoxGeometry(0.28, hM + 0.2, 0.52), monumentFrameMat);
  jambR.position.set(wM / 2 + 0.14, (hM + 0.2) / 2, 0);
  jambR.castShadow = true;
  group.add(jambR);

  const lintel = new THREE.Mesh(new THREE.BoxGeometry(wM + 0.62, 0.34, 0.58), monumentFrameMat);
  lintel.position.set(0, hM + 0.18, 0);
  lintel.castShadow = true;
  group.add(lintel);

  // Subtle architectural stone lintel cap highlight
  const capHighlight = new THREE.Mesh(
    new THREE.BoxGeometry(wM + 0.66, 0.05, 0.6),
    new THREE.MeshStandardMaterial({ color: 0x8994a8, roughness: 0.45 })
  );
  capHighlight.position.set(0, hM + 0.36, 0);
  group.add(capHighlight);

  // Hinge pivot on the left jamb so door swings outward into the extended corridor (-Z)
  const hingePivot = new THREE.Group();
  hingePivot.position.set(-wM / 2, 0, 0);
  group.add(hingePivot);

  const doorLeafMat = new THREE.MeshStandardMaterial({
    color: 0x22262f,
    roughness: 0.78,
    metalness: 0.14,
  });
  const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(wM, hM, 0.24), doorLeafMat);
  doorLeaf.position.set(wM / 2, hM / 2, 0);
  doorLeaf.castShadow = true;
  doorLeaf.receiveShadow = true;
  hingePivot.add(doorLeaf);

  // Subtle vertical seam moldings so the unmarked dark monolith reads with architectural weight
  const insetMat = new THREE.MeshStandardMaterial({ color: 0x2c313c, roughness: 0.72 });
  const panelTrim = new THREE.Mesh(new THREE.BoxGeometry(wM * 0.84, hM * 0.84, 0.03), insetMat);
  panelTrim.position.set(wM / 2, hM / 2, 0.125);
  hingePivot.add(panelTrim);

  // Brass-muted vertical door handle on right edge of leaf
  const handle = new THREE.Mesh(
    new THREE.BoxGeometry(0.055, 0.38, 0.09),
    new THREE.MeshStandardMaterial({ color: 0x8e95a3, roughness: 0.4, metalness: 0.55 })
  );
  handle.position.set(wM - 0.18, 1.25, 0.16);
  hingePivot.add(handle);

  // Pre-build 9 distinct branching porcelain hairline crack meshes on the front door face (100% hidden until reveal!)
  const crackDefs: Array<{
    points: Array<[number, number]>;
    branch?: Array<[number, number]>;
    crooked?: boolean;
  }> = [
    // 0: subtle lower-left hairline
    { points: [[0.18, 0.45], [0.34, 0.88], [0.46, 1.28], [0.62, 1.62]], branch: [[0.34, 0.88], [0.56, 0.98]] },
    // 1: Act 2 crooked & slightly wider embarrassment fracture! (distinct silhouette)
    {
      points: [[0.82, 0.32], [0.64, 0.78], [0.96, 1.18], [0.58, 1.66], [0.86, 2.24]],
      branch: [[0.96, 1.18], [1.34, 1.38], [1.54, 1.16]],
      crooked: true,
    },
    // 2: clean diagonal mid-right fracture
    { points: [[1.75, 0.55], [1.52, 1.05], [1.32, 1.48], [1.14, 1.98]], branch: [[1.52, 1.05], [1.85, 1.28]] },
    // 3: upper-left fine spider crack
    { points: [[0.24, 2.45], [0.56, 2.12], [0.88, 1.88], [1.15, 1.62]], branch: [[0.56, 2.12], [0.42, 1.72]] },
    // 4: center-vertical fissure reaching down
    { points: [[1.18, 2.86], [1.06, 2.34], [1.22, 1.85], [1.08, 1.32], [1.18, 0.72]] },
    // 5: right-edge stress crack
    { points: [[2.16, 1.92], [1.86, 1.72], [1.62, 1.98], [1.38, 2.35]], branch: [[1.86, 1.72], [1.96, 1.34]] },
    // 6: bottom-center root crack
    { points: [[1.35, 0.14], [1.24, 0.58], [1.46, 0.94], [1.28, 1.32]] },
    // 7: upper-right porcelain seam
    { points: [[2.05, 2.75], [1.72, 2.48], [1.48, 2.22], [1.24, 2.02]] },
    // 8: delicate left-mid bridge crack
    { points: [[0.14, 1.48], [0.48, 1.42], [0.76, 1.56], [1.02, 1.44]] },
  ];

  const scaleX = wM / 2.33;
  const crackGroups = crackDefs.map((def) => {
    const cg = new THREE.Group();
    cg.visible = false;
    const materials: THREE.MeshStandardMaterial[] = [];

    const addCurve = (pts: Array<[number, number]>, radius: number) => {
      const vecs = pts.map(([x, y]) => new THREE.Vector3(x * scaleX, y, 0.155));
      const curve = new THREE.CatmullRomCurve3(vecs);
      const geo = new THREE.TubeGeometry(curve, 18, radius, 6, false);
      const mat = new THREE.MeshStandardMaterial({
        color: 0xfff4d6,
        emissive: new THREE.Color(def.crooked ? 0xffd07a : 0xffe9b0),
        emissiveIntensity: 0,
        roughness: 0.2,
        transparent: true,
        opacity: 0,
      });
      materials.push(mat);
      const mesh = new THREE.Mesh(geo, mat);
      cg.add(mesh);
    };

    const baseR = def.crooked ? 0.024 : 0.014;
    addCurve(def.points, baseR);
    if (def.branch) {
      addCurve(def.branch, baseR * 0.72);
    }

    hingePivot.add(cg);
    return { group: cg, materials, isCrookedSlot: Boolean(def.crooked) };
  });

  // Soft warm light behind the door that spills through once opened
  const slitLight = new THREE.PointLight(0xffe6b8, 0, 8.5, 1.6);
  slitLight.position.set(0, 1.6, -0.8);
  group.add(slitLight);

  return {
    kind: spec.kind,
    group,
    leafA: hingePivot,
    slitLight,
    crackGroups,
    baseWidthM: wM,
  };
}

function buildRequestBoxVisual(box: RequestBoxEntity, s: number): RequestBoxVisual {
  const group = new THREE.Group();
  group.position.set(box.pos.x * s, 0, box.pos.y * s);

  const sz = box.heavy ? 0.56 : 0.38;
  const parcel = new THREE.Mesh(
    new THREE.BoxGeometry(sz, sz * 0.82, sz * 0.92),
    new THREE.MeshStandardMaterial({
      color: 0x8e96a3,
      roughness: 0.72,
      metalness: 0.06,
    })
  );
  parcel.position.y = (sz * 0.82) / 2;
  parcel.castShadow = true;
  parcel.receiveShadow = true;
  group.add(parcel);

  // Subtle twine strap across top of parcel
  const strap = new THREE.Mesh(
    new THREE.BoxGeometry(sz + 0.02, 0.025, 0.05),
    new THREE.MeshStandardMaterial({ color: 0xbac2cf, roughness: 0.6 })
  );
  strap.position.y = sz * 0.82 + 0.01;
  group.add(strap);

  // Dashed cold-gray outline ring on floor (D-015 dual-channel semantics!)
  const ringPts: THREE.Vector3[] = [];
  const r = box.heavy ? 0.62 : 0.46;
  for (let i = 0; i <= 32; i++) {
    const a = (i / 32) * Math.PI * 2;
    ringPts.push(new THREE.Vector3(Math.cos(a) * r, 0.025, Math.sin(a) * r));
  }
  const ringGeo = new THREE.BufferGeometry().setFromPoints(ringPts);
  const ringMat = new THREE.LineDashedMaterial({
    color: 0xaab4c2,
    dashSize: 0.14,
    gapSize: 0.1,
    transparent: true,
    opacity: 0.78,
  });
  const dashedRing = new THREE.LineLoop(ringGeo, ringMat);
  dashedRing.computeLineDistances();
  group.add(dashedRing);

  // Drop-off target floor rectangle (subtle cool beacon at destination)
  const dropMarker = new THREE.Group();
  dropMarker.position.set(box.dropTarget.x * s, 0.02, box.dropTarget.y * s);
  const dropPlate = new THREE.Mesh(
    new THREE.RingGeometry(0.42, 0.56, 24),
    new THREE.MeshBasicMaterial({
      color: 0x9cb3cc,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    })
  );
  dropPlate.rotation.x = -Math.PI / 2;
  dropMarker.add(dropPlate);

  return { id: box.id, group, dashedRing, dropMarker };
}

function buildNodeVisual(node: InteractNode, s: number): NodeVisual {
  const group = new THREE.Group();
  group.position.set(node.pos.x * s, 0, node.pos.y * s);

  const isExit = node.kind === 'act_exit_door';
  const isStage = node.kind === 'act2_stage_zone' || node.kind === 'act1_call_zone';
  const isTutorial = node.kind === 'tutorial_lamp';

  const ringRadius = isStage ? 0.95 : isExit ? 0.65 : 0.58;
  const ringMat = new THREE.MeshBasicMaterial({
    color: isStage ? 0xd9454b : 0xf4cf84,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: node.active ? 0.42 : 0.0,
    depthWrite: false,
  });
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(ringRadius - 0.05, ringRadius, 32),
    ringMat
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.022;
  group.add(ring);

  const coreMat = new THREE.MeshStandardMaterial({
    color: isTutorial ? 0xffe4ad : 0xd8d3c8,
    emissive: new THREE.Color(isStage ? 0xc2383e : 0xf2c872),
    emissiveIntensity: node.active ? (isTutorial ? 1.5 : 0.7) : 0,
    roughness: 0.35,
  });

  let pointLight: THREE.PointLight | undefined;
  if (isTutorial || node.kind === 'act1_opt' || node.kind === 'act2_opt') {
    const fixture = new THREE.Mesh(
      isTutorial ? new THREE.CylinderGeometry(0.11, 0.16, 0.42, 12) : new THREE.BoxGeometry(0.24, 0.08, 0.18),
      coreMat
    );
    fixture.position.y = isTutorial ? 0.21 : 0.06;
    fixture.castShadow = true;
    group.add(fixture);

    if (isTutorial) {
      pointLight = new THREE.PointLight(0xffd382, 1.4, 5.5, 1.8);
      pointLight.position.set(0, 0.75, 0);
      group.add(pointLight);
    }
  } else if (isExit) {
    // Subtle glowing floor threshold bar for act exit doors
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.05, 0.22), coreMat);
    bar.position.y = 0.03;
    group.add(bar);
    pointLight = new THREE.PointLight(0xffd788, 0, 5.0, 1.8);
    pointLight.position.set(0, 0.9, 0);
    group.add(pointLight);
  }

  return { id: node.id, group, ringMat, coreMat, pointLight };
}
