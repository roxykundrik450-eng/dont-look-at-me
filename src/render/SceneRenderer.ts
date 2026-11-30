import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import type { GameConfig } from '../config';
import type { Act3State } from '../core/act3';
import type { Act4FinaleState } from '../core/act4';
import { getClippedConeVertices } from '../core/gaze';
import type { Segment } from '../core/geometry';
import type { LevelBlueprint } from '../core/levels';
import type {
  AccessibilitySettings,
  CrackEntry,
  NPCEntity,
  PlayerState,
  Vec2,
} from '../core/types';
import {
  buildArchitecture,
  createProceduralTextures,
  type BuiltArchitecture,
  type ProceduralTextures,
} from './ArchitectureBuilder';
import { CharacterRig } from './CharacterRig';
import { CinematicPostShader, createGazeConeMaterial } from './Shaders';

interface ConeMeshEntry {
  mesh: THREE.Mesh;
  material: THREE.ShaderMaterial;
  geometry: THREE.BufferGeometry;
}

/**
 * Three.js 2.5D High-Overhead Cinematic WebGL Renderer.
 * - Soft architectural shadows (PCFSoftShadowMap)
 * - Real wall-occluded raycast red gaze cones with custom GLSL scanline/jitter shaders
 * - Subtle UnrealBloomPass + custom Vignette/Underwater/FilmGrain post-pass
 * - Smooth damped cinematic camera with trauma^2 screen shake & focus glides
 */
export class SceneRenderer {
  public readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera: THREE.PerspectiveCamera;
  private readonly composer: EffectComposer;
  private readonly bloomPass: UnrealBloomPass;
  private readonly postPass: ShaderPass;
  private readonly textures: ProceduralTextures;

  private readonly ambientLight: THREE.AmbientLight;
  private readonly keyLight: THREE.DirectionalLight;
  private readonly fillLight: THREE.HemisphereLight;

  private worldGroup = new THREE.Group();
  private arch: BuiltArchitecture | null = null;
  private playerRig: CharacterRig | null = null;
  private npcRigs = new Map<string, CharacterRig>();
  private coneMeshes = new Map<string, ConeMeshEntry>();

  private cameraTarget = new THREE.Vector3(0, 0, 0);
  private currentCamOffset = new THREE.Vector3(0, 10.5, 5.8);
  private stealthTintSmooth = 0;
  private redVignetteSmooth = 0;
  private coldGradeSmooth = 0;
  private hapticPulse = 0;
  private config: GameConfig;
  private container: HTMLElement;

  constructor(container: HTMLElement, config: GameConfig) {
    this.container = container;
    this.config = config;

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true, // ensures clean automated screenshot verification
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(container.clientWidth || 1280, container.clientHeight || 720);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    container.appendChild(this.renderer.domElement);

    this.scene.background = new THREE.Color(0x0b0d11);
    this.scene.fog = new THREE.FogExp2(0x0b0d11, 0.028);

    const aspect = (container.clientWidth || 1280) / (container.clientHeight || 720);
    this.camera = new THREE.PerspectiveCamera(38, aspect, 0.2, 80);
    this.camera.position.set(0, 10.5, 5.8);
    this.camera.lookAt(0, 0, 0);

    // Three-point architectural lighting rig (high-contrast monochrome noir — readable, never crushed pitch black)
    this.ambientLight = new THREE.AmbientLight(0xdce2ee, 0.94);
    this.scene.add(this.ambientLight);

    this.fillLight = new THREE.HemisphereLight(0xd4ddec, 0x262a34, 0.72);
    this.scene.add(this.fillLight);

    this.keyLight = new THREE.DirectionalLight(0xf6f2e8, 1.5);
    this.keyLight.position.set(-7, 15, 6);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.set(2048, 2048);
    this.keyLight.shadow.camera.near = 2;
    this.keyLight.shadow.camera.far = 42;
    const sc = 15;
    this.keyLight.shadow.camera.left = -sc;
    this.keyLight.shadow.camera.right = sc;
    this.keyLight.shadow.camera.top = sc;
    this.keyLight.shadow.camera.bottom = -sc;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.radius = 2.6;
    this.scene.add(this.keyLight);

    this.textures = createProceduralTextures();
    this.scene.add(this.worldGroup);

    // Post-processing composer: Render -> Restrained Warm Bloom -> Film Grain / Vignette / Underwater Pass
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));

    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(container.clientWidth || 1280, container.clientHeight || 720),
      0.34,
      0.5,
      0.74
    );
    this.composer.addPass(this.bloomPass);

    this.postPass = new ShaderPass(CinematicPostShader);
    this.composer.addPass(this.postPass);
  }

  public resize(): void {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / Math.max(1, h);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.composer.setSize(w, h);
    this.bloomPass.setSize(w, h);
  }

  public triggerHapticCornerPulse(strength = 1.0): void {
    this.hapticPulse = Math.max(this.hapticPulse, strength);
  }

  public snapCamera(worldPos: Vec2, targetY = 0.55, offset?: { y: number; z: number }): void {
    const s = 1 / this.config.PX_PER_METER;
    this.cameraTarget.set(worldPos.x * s, targetY, worldPos.y * s);
    if (offset) {
      this.currentCamOffset.set(0, offset.y, offset.z);
    }
    this.camera.position.copy(this.cameraTarget).add(this.currentCamOffset);
    this.camera.lookAt(this.cameraTarget);
  }

  public loadLevel(level: LevelBlueprint, playerStart: Vec2): void {
    this.clearLevel();

    const isCold = level.coldTint > 0.6;
    this.scene.background = new THREE.Color(isCold ? 0xc2ccd8 : 0x12151c);
    this.scene.fog = new THREE.FogExp2(isCold ? 0xc5cfd9 : 0x12151c, isCold ? 0.016 : 0.015);
    this.ambientLight.intensity = isCold ? 1.18 : 0.94;
    this.keyLight.color.setHex(isCold ? 0xecf5ff : 0xf6f1e6);
    this.keyLight.intensity = isCold ? 1.32 : 1.52;
    this.bloomPass.strength = isCold ? 0.22 : 0.36;

    this.arch = buildArchitecture(level, this.config.PX_PER_METER, this.textures);
    this.worldGroup.add(this.arch.root);

    // Protagonist rig
    this.playerRig = new CharacterRig('player');
    this.worldGroup.add(this.playerRig.group);

    // NPC rigs & wall-occluded gaze cone meshes
    for (const npc of level.npcs) {
      if (!npc.invisibleBody) {
        const rig = new CharacterRig(npc.kind, {
          holdingPhone: npc.holdingPhone,
          cuppingLight: npc.cuppingLight,
        });
        this.worldGroup.add(rig.group);
        this.npcRigs.set(npc.id, rig);
      }

      if (npc.cone) {
        const mat = createGazeConeMaterial();
        const geo = new THREE.BufferGeometry();
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.y = 0.032;
        mesh.frustumCulled = false;
        this.worldGroup.add(mesh);
        this.coneMeshes.set(npc.id, { mesh, material: mat, geometry: geo });
      }
    }

    // Snap camera immediately to new room
    const s = 1 / this.config.PX_PER_METER;
    this.cameraTarget.set(playerStart.x * s, 0.6, playerStart.y * s);
    this.currentCamOffset.set(0, level.cameraOffset.y, level.cameraOffset.z);
    this.camera.position.copy(this.cameraTarget).add(this.currentCamOffset);
    this.camera.lookAt(this.cameraTarget);
  }

  private clearLevel(): void {
    for (const c of this.coneMeshes.values()) {
      c.geometry.dispose();
      c.material.dispose();
    }
    this.coneMeshes.clear();
    this.npcRigs.clear();
    this.playerRig = null;
    this.arch = null;
    this.scene.remove(this.worldGroup);
    this.worldGroup = new THREE.Group();
    this.scene.add(this.worldGroup);
  }

  /**
   * Project a 2D game world coordinate into screen pixels for diegetic micro-bubbles.
   */
  public projectWorldToScreen(worldPos: Vec2, heightM = 1.65): { x: number; y: number; visible: boolean } {
    const s = 1 / this.config.PX_PER_METER;
    const v = new THREE.Vector3(worldPos.x * s, heightM, worldPos.y * s);
    v.project(this.camera);
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    return {
      x: (v.x * 0.5 + 0.5) * w,
      y: (-v.y * 0.5 + 0.5) * h,
      visible: v.z < 1 && v.x >= -1.15 && v.x <= 1.15 && v.y >= -1.15 && v.y <= 1.15,
    };
  }

  public renderFrame(params: {
    level: LevelBlueprint;
    player: PlayerState;
    npcs: NPCEntity[];
    occluders: Segment[];
    act3: Act3State;
    act4: Act4FinaleState;
    crackLog: readonly CrackEntry[];
    settings: AccessibilitySettings;
    cameraFocusOverride: Vec2 | null;
    cameraTargetY?: number;
    cameraZoomOverride: { y: number; z: number } | null;
    trauma: number;
    fadeBlack: number;
    time: number;
    dt: number;
  }): void {
    const s = 1 / this.config.PX_PER_METER;
    const { level, player, npcs, occluders, act3, act4, settings, time, dt } = params;

    // 1. Update protagonist rig
    if (this.playerRig) {
      const box = level.boxes.find((b) => b.id === player.carryingBoxId);
      this.playerRig.updatePlayer({
        x: player.pos.x * s,
        z: player.pos.y * s,
        facing: player.facing,
        speed: Math.hypot(player.vel.x, player.vel.y),
        stealthed: player.stealthed,
        lightPower: player.lightPower,
        lightCharge: player.lightCharge,
        burstFlash: player.burstFlash,
        taLeakPulse: player.taLeakPulse,
        taStutterFlash: player.taStutterFlash,
        gazeCount: player.gazeCount,
        sputterPhase: player.sputterPhase,
        carryingBox: Boolean(box),
        carryingHeavy: Boolean(box?.heavy),
        squeezingGap: player.squeezingGap,
        colorblind: settings.colorblindDualChannel,
        time,
        dt,
      });
    }

    // 2. Update NPCs & wall-occluded raycast gaze cones
    for (const npc of npcs) {
      const rig = this.npcRigs.get(npc.id);
      if (rig) {
        rig.updateNPC({
          x: npc.pos.x * s,
          z: npc.pos.y * s,
          facing: npc.facing,
          cuppingLight: npc.cuppingLight,
          time,
          hidden: npc.hidden,
        });
      }

      const coneEntry = this.coneMeshes.get(npc.id);
      if (coneEntry && npc.cone) {
        const showCone = npc.cone.active && !npc.hidden;
        coneEntry.mesh.visible = showCone;
        if (showCone) {
          const verts = getClippedConeVertices(npc.cone, occluders);
          this.updateConeGeometry(coneEntry.geometry, npc.cone.origin, verts, s);

          const u = coneEntry.material.uniforms;
          u.uTime.value = time;
          u.uOrigin.value.set(npc.cone.origin.x * s, npc.cone.origin.y * s);
          u.uRange.value = npc.cone.range * s;
          u.uSnapped.value = npc.snappedToPlayer ? 1.0 : 0.0;
          u.uIndifferent.value = npc.cone.indifferent ? 1.0 : 0.0;
          u.uColorblind.value = settings.colorblindDualChannel ? 1.0 : 0.0;
          u.uReduceFlash.value = settings.reduceFlash ? 1.0 : 0.0;

          // Fade arena cones softly during final window exhaustion / reveal
          let op = 1.0;
          if (level.actId === 'act4b' && npc.id !== 'epilogue_far_gaze') {
            if (act4.phase === 'final_window') op = 0.28;
            else if (
              act4.phase === 'revealing_cracks' ||
              act4.phase === 'opening_door' ||
              act4.phase === 'walking_through' ||
              act4.phase === 'epilogue_corridor'
            ) {
              op = 0.0;
            }
          }
          u.uOpacity.value = op;
        }
      }
    }

    // 3. Update Request Boxes & Node Visuals
    if (this.arch) {
      for (const box of level.boxes) {
        const bv = this.arch.boxVisuals.get(box.id);
        if (!bv) continue;
        bv.group.visible = box.state === 'waiting';
        bv.group.position.set(box.pos.x * s, 0, box.pos.y * s);
        bv.dashedRing.rotation.y = time * 0.25;
        bv.dropMarker.visible = box.state === 'waiting' || box.state === 'carried';
      }

      for (const node of level.nodes) {
        const nv = this.arch.nodeVisuals.get(node.id);
        if (!nv) continue;
        const pulse = 0.78 + 0.22 * Math.sin(time * 2.6);
        nv.ringMat.opacity = node.active && !node.completed ? 0.42 * pulse : 0.0;
        if (node.kind === 'tutorial_lamp' && node.completed) {
          nv.coreMat.emissiveIntensity = 2.6;
          if (nv.pointLight) nv.pointLight.intensity = 3.2;
        } else if (node.kind === 'act_exit_door') {
          nv.coreMat.emissiveIntensity = node.active ? 1.7 * pulse : 0.0;
          if (nv.pointLight) nv.pointLight.intensity = node.active ? 2.1 : 0;
        } else if (node.kind === 'act4_final_door' && act4.phase === 'final_window' && act4.doorInhalePulse > 0) {
          // Subtle expectant inhale ring at 00:01 without text
          nv.ringMat.opacity = 0.24 * act4.doorInhalePulse;
        }
      }

      // 4. Update Dynamic Doors
      const door = this.arch.dynamicDoor;
      if (door) {
        if (door.kind === 'narrowing_opportunity' && door.leafB && door.slitGlow && door.slitLight) {
          // Act 3 opportunity door physically narrows slit with doorOpenFraction (1 -> 0)
          const halfGap = (door.baseWidthM * 0.46) * act3.doorOpenFraction;
          const leafHalfW = door.baseWidthM * 0.25;
          door.leafA.position.z = -(halfGap + leafHalfW);
          door.leafB.position.z = halfGap + leafHalfW;
          door.slitGlow.scale.y = Math.max(0.01, act3.doorOpenFraction);
          (door.slitGlow.material as THREE.MeshBasicMaterial).opacity =
            0.08 + 0.42 * act3.doorOpenFraction;
          door.slitLight.intensity = 3.2 * act3.doorOpenFraction;
        } else if (door.kind === 'cold_closing' && door.leafB) {
          // Act 3 Cold Room door slides smoothly shut across first 0.55s
          const halfGap = door.baseWidthM * 0.46 * act3.coldRoomDoorSlitFraction;
          const leafHalfW = door.baseWidthM * 0.26;
          door.leafA.position.x = -(halfGap + leafHalfW);
          door.leafB.position.x = halfGap + leafHalfW;
        } else if (door.kind === 'finale_monument' && door.crackGroups) {
          // D-004: 100% hidden until revealing_cracks!
          const showCracks =
            act4.phase === 'revealing_cracks' ||
            act4.phase === 'opening_door' ||
            act4.phase === 'walking_through' ||
            act4.phase === 'epilogue_corridor' ||
            act4.phase === 'credits';

          // Map revealed crackLog indices to door crack slots (putting Act 2's crooked crack on slot 1!)
          const litSlotIndices = new Set<number>();
          if (showCracks) {
            const nonCrookedSlots = [0, 2, 3, 4, 5, 6, 7, 8];
            let ncCursor = 0;
            for (const logIdx of act4.revealedCrackIndices) {
              const entry = params.crackLog[logIdx];
              if (entry?.isCrookedEmbarrassment) {
                litSlotIndices.add(1);
              } else if (ncCursor < nonCrookedSlots.length) {
                litSlotIndices.add(nonCrookedSlots[ncCursor++]);
              }
            }
          }

          door.crackGroups.forEach((cg, slotIdx) => {
            const lit = litSlotIndices.has(slotIdx);
            cg.group.visible = lit;
            if (lit) {
              const targetEmissive = act4.phase === 'revealing_cracks' ? 2.8 : 1.75;
              for (const mat of cg.materials) {
                mat.opacity = Math.min(1, mat.opacity + dt * 9.0);
                mat.emissiveIntensity += (targetEmissive - mat.emissiveIntensity) * Math.min(1, dt * 8.0);
              }
            }
          });

          // Door hinge swing angle (narrow ~22 deg vs full ~95 deg)
          const targetAngle =
            act4.doorMode === 'full'
              ? -Math.PI * 0.53 * act4.doorOpenProgress
              : act4.doorMode === 'narrow'
                ? -Math.PI * 0.145 * act4.doorOpenProgress
                : 0;
          door.leafA.rotation.y = targetAngle;

          if (door.slitLight) {
            door.slitLight.intensity =
              act4.phase === 'opening_door' ||
              act4.phase === 'walking_through' ||
              act4.phase === 'epilogue_corridor'
                ? (act4.doorMode === 'full' ? 2.6 : 1.4) * act4.doorOpenProgress
                : 0;
          }
        }
      }

      // 5. Gently drift atmospheric dust motes
      const posAttr = this.arch.dustPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < posAttr.count; i++) {
        const y = posAttr.getY(i) + Math.sin(time * 0.5 + i) * dt * 0.04;
        const x = posAttr.getX(i) + Math.cos(time * 0.35 + i * 0.7) * dt * 0.03;
        posAttr.setXYZ(i, x, y > 2.9 ? 0.3 : y, posAttr.getZ(i));
      }
      posAttr.needsUpdate = true;
    }

    // 6. Smooth Damped Cinematic Camera + trauma^2 shake (scaled by Accessibility shakeScale!)
    const focusX = (params.cameraFocusOverride?.x ?? player.pos.x) * s;
    const focusZ = (params.cameraFocusOverride?.y ?? player.pos.y) * s;
    const desiredTarget = new THREE.Vector3(focusX, params.cameraTargetY ?? 0.55, focusZ);
    this.cameraTarget.lerp(desiredTarget, Math.min(1, dt * 4.5));

    const offY = params.cameraZoomOverride?.y ?? level.cameraOffset.y;
    const offZ = params.cameraZoomOverride?.z ?? level.cameraOffset.z;
    this.currentCamOffset.lerp(new THREE.Vector3(0, offY, offZ), Math.min(1, dt * 3.2));

    const shake = params.trauma * params.trauma * 0.24 * settings.shakeScale;
    const shakeX = shake > 0.0005 ? (Math.random() - 0.5) * 2 * shake : 0;
    const shakeZ = shake > 0.0005 ? (Math.random() - 0.5) * 2 * shake : 0;

    this.camera.position.set(
      this.cameraTarget.x + this.currentCamOffset.x + shakeX,
      this.cameraTarget.y + this.currentCamOffset.y,
      this.cameraTarget.z + this.currentCamOffset.z + shakeZ
    );
    this.camera.lookAt(this.cameraTarget);

    // Keep shadow camera gently centered around player for crisp shadows in large levels (act4b!)
    this.keyLight.position.set(this.cameraTarget.x - 6, 15, this.cameraTarget.z + 5.5);
    this.keyLight.target.position.copy(this.cameraTarget);
    this.keyLight.target.updateMatrixWorld();

    // 7. Update Cinematic Post-Processing uniforms
    const targetStealth = player.stealthed ? 1 : 0;
    this.stealthTintSmooth += (targetStealth - this.stealthTintSmooth) * Math.min(1, dt * 11);

    const targetRed =
      !player.stealthed && player.gazeCount > 0
        ? Math.min(1, 0.42 + player.gazeCount * 0.24 + player.lightCharge * 0.25)
        : player.rejectStaggerTimer > 0
          ? 0.85
          : 0;
    this.redVignetteSmooth += (targetRed - this.redVignetteSmooth) * Math.min(1, dt * 8);

    this.coldGradeSmooth += (level.coldTint - this.coldGradeSmooth) * Math.min(1, dt * 3.5);
    this.hapticPulse = Math.max(0, this.hapticPulse - dt * 2.6);

    this.postPass.uniforms.uTime.value = time;
    this.postPass.uniforms.uRedVignette.value = this.redVignetteSmooth;
    this.postPass.uniforms.uStealthTint.value = this.stealthTintSmooth;
    this.postPass.uniforms.uColdGrade.value = this.coldGradeSmooth;
    this.postPass.uniforms.uHapticPulse.value = settings.audioHapticPulse ? this.hapticPulse : 0;
    this.postPass.uniforms.uFadeBlack.value = params.fadeBlack;

    this.composer.render();
  }

  /**
   * Rebuild fan BufferGeometry directly from wall-occluded 2D visibility polygon (ZERO wall bleed!).
   */
  private updateConeGeometry(
    geo: THREE.BufferGeometry,
    origin: Vec2,
    polygon: Vec2[],
    s: number
  ): void {
    const count = polygon.length;
    if (count < 2) return;

    const triCount = count - 1;
    const positions = new Float32Array(triCount * 9);
    const ox = origin.x * s;
    const oz = origin.y * s;

    for (let i = 0; i < triCount; i++) {
      const a = polygon[i];
      const b = polygon[i + 1];
      const base = i * 9;
      positions[base] = ox;
      positions[base + 1] = 0;
      positions[base + 2] = oz;

      positions[base + 3] = a.x * s;
      positions[base + 4] = 0;
      positions[base + 5] = a.y * s;

      positions[base + 6] = b.x * s;
      positions[base + 7] = 0;
      positions[base + 8] = b.y * s;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.computeVertexNormals();
  }
}
