import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import type { GameConfig } from '../config';
import type { Act3State } from '../core/act3';
import type { Act4FinaleState } from '../core/act4';
import { getClippedConeVertices } from '../core/gaze';
import { dist, type Segment } from '../core/geometry';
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
  loadSceneTexturePack,
  type BuiltArchitecture,
  type SceneTexturePack,
} from './ArchitectureBuilder';
import { CharacterRig } from './CharacterRig';
import {
  CinematicPostShader,
  createGazeConeMaterial,
  createVolumetricGazeMaterial,
} from './Shaders';

interface ConeMeshEntry {
  mesh: THREE.Mesh;
  material: THREE.ShaderMaterial;
  geometry: THREE.BufferGeometry;
  volMesh: THREE.Mesh;
  volMaterial: THREE.ShaderMaterial;
  volGeometry: THREE.BufferGeometry;
}

/**
 * Three.js High-Angle Monochrome Chiaroscuro Diorama Renderer for 《别看我》 (v0.4):
 * - High-angle tactical diorama lens (37 deg FOV, ~57 deg pitch) so every gaze cone,
 *   desk/pillar shadow dead-zone, request box, and door guide is 100% readable at a glance
 * - Stark monochrome silver/graphite lighting where ONLY Crimson Gaze & Warm-Gold Light carry color
 * - Real wall & desk-occluded raycast red gaze cones (D-015 diagonal scanlines + volumetric sheet)
 * - Target resonance rings when charging Light within `LIGHT_BURST_RADIUS`
 */
export class SceneRenderer {
  public readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera: THREE.PerspectiveCamera;
  private readonly composer: EffectComposer;
  private readonly bloomPass: UnrealBloomPass;
  private readonly postPass: ShaderPass;
  private readonly textures: SceneTexturePack;

  private readonly ambientLight: THREE.AmbientLight;
  private readonly keyLight: THREE.DirectionalLight;
  private readonly fillLight: THREE.HemisphereLight;

  private worldGroup = new THREE.Group();
  private arch: BuiltArchitecture | null = null;
  private playerRig: CharacterRig | null = null;
  private npcRigs = new Map<string, CharacterRig>();
  private coneMeshes = new Map<string, ConeMeshEntry>();

  private cameraTarget = new THREE.Vector3(0, 0.85, 0);
  private currentCamOffset = new THREE.Vector3(0, 8.6, 5.6);
  private stealthTintSmooth = 0;
  private redVignetteSmooth = 0;
  private chargeTensionSmooth = 0;
  private coldGradeSmooth = 0;
  private hapticPulse = 0;
  private keyOffset = new THREE.Vector3(-11, 13, 5);
  private config: GameConfig;
  private container: HTMLElement;

  constructor(container: HTMLElement, config: GameConfig) {
    this.container = container;
    this.config = config;

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(container.clientWidth || 1280, container.clientHeight || 720);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    container.appendChild(this.renderer.domElement);

    this.scene.background = new THREE.Color(0x0d0f14);
    this.scene.fog = new THREE.FogExp2(0x0e1015, 0.009);

    const aspect = (container.clientWidth || 1280) / (container.clientHeight || 720);
    // Crisp 37-deg diorama telephoto lens minimizes perspective distortion and keeps spatial stealth clear
    this.camera = new THREE.PerspectiveCamera(37, aspect, 0.2, 110);
    this.camera.position.set(0, 9.4, 5.6);
    this.camera.lookAt(0, 0.85, 0);

    this.ambientLight = new THREE.AmbientLight(0xd2d8e2, 0.88);
    this.scene.add(this.ambientLight);

    this.fillLight = new THREE.HemisphereLight(0xc4ccd8, 0x1d2028, 0.84);
    this.scene.add(this.fillLight);

    this.keyLight = new THREE.DirectionalLight(0xe8eef7, 1.95);
    this.keyLight.position.set(-11, 13, 5);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.set(2048, 2048);
    this.keyLight.shadow.camera.near = 2;
    this.keyLight.shadow.camera.far = 52;
    const sc = 18;
    this.keyLight.shadow.camera.left = -sc;
    this.keyLight.shadow.camera.right = sc;
    this.keyLight.shadow.camera.top = sc;
    this.keyLight.shadow.camera.bottom = -sc;
    this.keyLight.shadow.bias = -0.00045;
    this.keyLight.shadow.radius = 2.4;
    this.scene.add(this.keyLight);

    this.textures = loadSceneTexturePack();
    this.scene.add(this.worldGroup);

    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));

    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(container.clientWidth || 1280, container.clientHeight || 720),
      0.32,
      0.48,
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

  public snapCamera(worldPos: Vec2, targetY = 0.85, offset?: { y: number; z: number }): void {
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

    if (isCold) {
      // Act 3 Cold Room (D-017): stark sterile pale-ice fluorescent room
      this.scene.background = new THREE.Color(0xcdd8e4);
      this.scene.fog = new THREE.FogExp2(0xd0dbe7, 0.010);
      this.ambientLight.color.setHex(0xe8f2fc);
      this.ambientLight.intensity = 1.10;
      this.fillLight.color.setHex(0xf0f6fc);
      this.fillLight.groundColor.setHex(0xa6b4c4);
      this.fillLight.intensity = 0.78;
      this.keyLight.color.setHex(0xedf5ff);
      this.keyLight.intensity = 1.15;
      this.keyOffset.set(-4, 15, 5);
      this.bloomPass.strength = 0.16;
      this.bloomPass.threshold = 0.82;
      this.renderer.toneMappingExposure = 0.96;
    } else {
      // Unified Stark Monochrome Chiaroscuro across Acts 1–4 (GDD Art Direction)
      const isArena = level.actId === 'act4b';
      this.scene.background = new THREE.Color(0x0c0e13);
      this.scene.fog = new THREE.FogExp2(0x0d0f14, isArena ? 0.008 : 0.0095);
      this.ambientLight.color.setHex(0xd8dfe9);
      this.ambientLight.intensity = isArena ? 1.06 : 1.18;
      this.fillLight.color.setHex(0xcfd7e4);
      this.fillLight.groundColor.setHex(0x2f3440);
      this.fillLight.intensity = 1.02;
      this.keyLight.color.setHex(0xeaf0f8);
      this.keyLight.intensity = isArena ? 1.92 : 2.12;
      this.keyOffset.set(-11, 13.5, 5.2);
      this.bloomPass.strength = 0.34;
      this.bloomPass.threshold = 0.72;
      this.renderer.toneMappingExposure = 1.14;
    }

    this.arch = buildArchitecture(level, this.config.PX_PER_METER, this.textures);
    this.worldGroup.add(this.arch.root);

    this.playerRig = new CharacterRig('player');
    this.worldGroup.add(this.playerRig.group);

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

        const volMat = createVolumetricGazeMaterial();
        const volGeo = new THREE.BufferGeometry();
        const volMesh = new THREE.Mesh(volGeo, volMat);
        volMesh.frustumCulled = false;
        this.worldGroup.add(volMesh);

        this.coneMeshes.set(npc.id, {
          mesh,
          material: mat,
          geometry: geo,
          volMesh,
          volMaterial: volMat,
          volGeometry: volGeo,
        });
      }
    }

    const s = 1 / this.config.PX_PER_METER;
    this.cameraTarget.set(playerStart.x * s, 0.85, playerStart.y * s);
    this.currentCamOffset.set(0, level.cameraOffset.y, level.cameraOffset.z);
    this.camera.position.copy(this.cameraTarget).add(this.currentCamOffset);
    this.camera.lookAt(this.cameraTarget);
  }

  private clearLevel(): void {
    for (const c of this.coneMeshes.values()) {
      c.geometry.dispose();
      c.material.dispose();
      c.volGeometry.dispose();
      c.volMaterial.dispose();
    }
    this.coneMeshes.clear();
    this.npcRigs.clear();
    this.playerRig = null;
    this.arch = null;
    this.scene.remove(this.worldGroup);
    this.worldGroup = new THREE.Group();
    this.scene.add(this.worldGroup);
  }

  public projectWorldToScreen(worldPos: Vec2, heightM = 1.96): { x: number; y: number; visible: boolean } {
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
    glanceWorldAngle?: number | null;
    trauma: number;
    fadeBlack: number;
    time: number;
    dt: number;
  }): void {
    const s = 1 / this.config.PX_PER_METER;
    const { level, player, npcs, occluders, act3, act4, settings, time, dt } = params;

    // 1. Update protagonist monochrome silhouette + diegetic world-space gameplay rings
    if (this.playerRig) {
      const box = level.boxes.find((b) => b.id === player.carryingBoxId);
      const exposureFrac = Math.min(
        1,
        player.exposureTimer / Math.max(0.1, this.config.GAZE_EXPOSURE_STAGGER)
      );
      const stealthDeflect = player.stealthed && player.gazeCount > 0 ? 1.0 : 0.0;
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
        exposureFrac,
        stealthDeflect,
        sputterPhase: player.sputterPhase,
        carryingBox: Boolean(box),
        carryingHeavy: Boolean(box?.heavy),
        squeezingGap: player.squeezingGap,
        glanceWorldAngle: params.glanceWorldAngle,
        colorblind: settings.colorblindDualChannel,
        time,
        dt,
      });
    }

    // 2. Update NPCs & wall/desk-occluded crimson gaze cones
    for (const npc of npcs) {
      const rig = this.npcRigs.get(npc.id);
      if (rig) {
        const isWalking = Boolean(
          npc.walkingAway || (npc.patrolPath && npc.patrolPath.length >= 2)
        );
        const holdingBox =
          npc.id === 'a3c_roommate_outside' ||
          (npc.id === 'roommate_npc' &&
            Boolean(level.boxes[0] && level.boxes[0].state === 'rejected'));
        rig.updateNPC({
          x: npc.pos.x * s,
          z: npc.pos.y * s,
          facing: npc.facing,
          cuppingLight: npc.cuppingLight,
          walking: isWalking,
          holdingBox,
          snappedToPlayer: Boolean(npc.snappedToPlayer),
          time,
          dt,
          hidden: npc.hidden,
        });
      }

      const coneEntry = this.coneMeshes.get(npc.id);
      if (coneEntry && npc.cone) {
        const showCone = npc.cone.active && !npc.hidden;
        coneEntry.mesh.visible = showCone;
        coneEntry.volMesh.visible = showCone;
        if (showCone) {
          const verts = getClippedConeVertices(npc.cone, occluders);
          this.updateConeGeometry(coneEntry.geometry, npc.cone.origin, verts, s);
          this.updateVolumetricConeGeometry(
            coneEntry.volGeometry,
            npc.cone.origin,
            verts,
            s,
            npc.invisibleBody ? 2.15 : 1.36
          );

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

          const u = coneEntry.material.uniforms;
          u.uTime.value = time;
          u.uOrigin.value.set(npc.cone.origin.x * s, npc.cone.origin.y * s);
          u.uRange.value = npc.cone.range * s;
          u.uSnapped.value = npc.snappedToPlayer ? 1.0 : 0.0;
          u.uIndifferent.value = npc.cone.indifferent ? 1.0 : 0.0;
          u.uColorblind.value = settings.colorblindDualChannel ? 1.0 : 0.0;
          u.uReduceFlash.value = settings.reduceFlash ? 1.0 : 0.0;
          u.uOpacity.value = op;

          const vu = coneEntry.volMaterial.uniforms;
          vu.uTime.value = time;
          vu.uSnapped.value = npc.snappedToPlayer ? 1.0 : 0.0;
          vu.uIndifferent.value = npc.cone.indifferent ? 1.0 : 0.0;
          vu.uOpacity.value = op;
        }
      }
    }

    // 3. Update Request Boxes, Target Resonance, Swaying Curtains, Window Shafts & Dynamic Doors
    if (this.arch) {
      const inFinaleCinema =
        level.actId === 'act4b' &&
        (act4.phase === 'revealing_cracks' ||
          act4.phase === 'opening_door' ||
          act4.phase === 'walking_through' ||
          act4.phase === 'epilogue_corridor' ||
          act4.phase === 'credits');

      for (const gm of this.arch.guideMeshes) {
        gm.visible = !inFinaleCinema;
      }

      for (const curtain of this.arch.curtains) {
        const phase = (curtain.userData.phase as number) || 0;
        curtain.rotation.z = Math.sin(time * 0.95 + phase) * 0.055;
        curtain.rotation.x = Math.cos(time * 0.7 + phase) * 0.04;
      }
      for (const sm of this.arch.sunbeamMats) {
        sm.uniforms.uTime.value = time;
      }

      const burstR = this.config.LIGHT_BURST_RADIUS;

      for (const box of level.boxes) {
        const bv = this.arch.boxVisuals.get(box.id);
        if (!bv) continue;
        const waiting = box.state === 'waiting';
        bv.group.visible = waiting;
        bv.trailLine.visible = waiting || box.state === 'carried';
        bv.group.position.set(box.pos.x * s, 0, box.pos.y * s);
        bv.dashedRing.rotation.y = time * 0.28;

        // Resonate dashed wireframe if player is charging Light within push/reject reach!
        const inPushReach = waiting && dist(player.pos, box.pos) <= burstR;
        const chargeRes = inPushReach ? player.lightCharge : 0;
        bv.dashedRing.scale.setScalar(1 + chargeRes * 0.14);
        bv.wireMat.color.setHex(chargeRes > 0.05 ? 0xffe4a8 : 0xe6f0fc);

        bv.dropMarker.visible = waiting || box.state === 'carried';
        const targetBeacon =
          box.state === 'carried' ? 0.38 + 0.14 * Math.sin(time * 4.2) : 0.10;
        bv.dropBeaconMat.opacity += (targetBeacon - bv.dropBeaconMat.opacity) * Math.min(1, dt * 7);
      }

      for (const node of level.nodes) {
        const nv = this.arch.nodeVisuals.get(node.id);
        if (!nv) continue;
        const pulse = 0.80 + 0.20 * Math.sin(time * 2.6);
        const inReach = dist(player.pos, node.pos) <= Math.max(node.radius, burstR);
        const resonance = inReach && player.lightCharge > 0.02 ? player.lightCharge : 0;

        nv.ringMesh.scale.setScalar(1 + resonance * 0.18);
        nv.ringMat.opacity =
          node.active && !node.completed && !inFinaleCinema
            ? Math.min(0.95, 0.48 * pulse + resonance * 0.45)
            : 0.0;

        if (node.kind === 'tutorial_lamp') {
          const targetEmissive = node.completed
            ? 3.1
            : 0.68 + 0.22 * pulse + resonance * 1.4;
          nv.coreMat.emissiveIntensity +=
            (targetEmissive - nv.coreMat.emissiveIntensity) * Math.min(1, dt * 6);
          if (nv.pointLight) {
            const targetInt = node.completed ? 4.8 : 1.05 * pulse + resonance * 1.8;
            nv.pointLight.intensity += (targetInt - nv.pointLight.intensity) * Math.min(1, dt * 5);
          }
        } else if (node.kind === 'act_exit_door') {
          nv.coreMat.emissiveIntensity = node.active ? 2.2 * pulse : 0.0;
          if (nv.pointLight) nv.pointLight.intensity = node.active ? 3.4 : 0;
          if (nv.doorPivot) {
            const targetRot = node.active ? -Math.PI * 0.48 : 0;
            nv.doorPivot.rotation.y += (targetRot - nv.doorPivot.rotation.y) * Math.min(1, dt * 4.5);
          }
          if (nv.doorSpillMat) {
            const targetSpill = node.active ? 0.82 * pulse : 0.0;
            nv.doorSpillMat.opacity += (targetSpill - nv.doorSpillMat.opacity) * Math.min(1, dt * 5.0);
          }
        } else if (
          node.kind === 'act4_final_door' &&
          act4.phase === 'final_window' &&
          act4.doorInhalePulse > 0
        ) {
          nv.ringMat.opacity = 0.28 * act4.doorInhalePulse + resonance * 0.45;
        }
      }

      // 4. Update Dynamic Doors
      const door = this.arch.dynamicDoor;
      if (door) {
        if (door.kind === 'narrowing_opportunity' && door.leafB && door.slitGlow && door.slitLight) {
          const halfGap = door.baseWidthM * 0.46 * act3.doorOpenFraction;
          const leafHalfW = door.baseWidthM * 0.25;
          door.leafA.position.z = -(halfGap + leafHalfW);
          door.leafB.position.z = halfGap + leafHalfW;
          door.slitGlow.scale.y = Math.max(0.01, act3.doorOpenFraction);
          (door.slitGlow.material as THREE.MeshBasicMaterial).opacity =
            act3.doorOpenFraction <= 0.005 ? 0 : 0.12 + 0.82 * act3.doorOpenFraction;
          door.slitLight.intensity = 4.2 * act3.doorOpenFraction;
        } else if (door.kind === 'cold_closing' && door.leafB) {
          const halfGap = door.baseWidthM * 0.46 * act3.coldRoomDoorSlitFraction;
          const leafHalfW = door.baseWidthM * 0.26;
          door.leafA.position.x = -(halfGap + leafHalfW);
          door.leafB.position.x = halfGap + leafHalfW;
        } else if (door.kind === 'finale_monument' && door.crackGroups) {
          const showCracks =
            act4.phase === 'revealing_cracks' ||
            act4.phase === 'opening_door' ||
            act4.phase === 'walking_through' ||
            act4.phase === 'epilogue_corridor' ||
            act4.phase === 'credits';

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
              const targetEmissive = act4.phase === 'revealing_cracks' ? 3.2 : 1.95;
              for (const mat of cg.materials) {
                mat.opacity = Math.min(1, mat.opacity + dt * 9.0);
                mat.emissiveIntensity +=
                  (targetEmissive - mat.emissiveIntensity) * Math.min(1, dt * 8.0);
              }
            }
          });

          if (door.bottomCrackGlow) {
            const crackFrac = showCracks
              ? Math.min(1, act4.revealedCrackIndices.length / Math.max(1, params.crackLog.length))
              : 0;
            const targetGlow =
              act4.phase === 'revealing_cracks'
                ? 0.48 * crackFrac
                : act4.phase === 'opening_door' || act4.phase === 'walking_through'
                  ? 0.68 * Math.max(crackFrac, act4.doorOpenProgress)
                  : 0;
            door.bottomCrackGlow.opacity +=
              (targetGlow - door.bottomCrackGlow.opacity) * Math.min(1, dt * 6.0);
          }

          const targetAngle =
            act4.doorMode === 'full'
              ? -Math.PI * 0.53 * act4.doorOpenProgress
              : act4.doorMode === 'narrow'
                ? -Math.PI * 0.145 * act4.doorOpenProgress
                : 0;
          door.leafA.rotation.y = targetAngle;

          if (door.slitLight) {
            door.slitLight.intensity =
              act4.phase === 'revealing_cracks'
                ? 0.95 * Math.min(1, act4.revealedCrackIndices.length / 5)
                : act4.phase === 'opening_door' ||
                    act4.phase === 'walking_through' ||
                    act4.phase === 'epilogue_corridor'
                  ? (act4.doorMode === 'full' ? 3.5 : 1.8) * act4.doorOpenProgress
                  : 0;
          }
        }
      }

      const posAttr = this.arch.dustPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < posAttr.count; i++) {
        const y = posAttr.getY(i) + Math.sin(time * 0.45 + i) * dt * 0.035;
        const x = posAttr.getX(i) + Math.cos(time * 0.3 + i * 0.7) * dt * 0.025;
        posAttr.setXYZ(i, x, y > 3.0 ? 0.25 : y, posAttr.getZ(i));
      }
      posAttr.needsUpdate = true;
    }

    // 5. High-Angle Diorama Camera + Stealth Cocoon Dip + trauma^2 Shake
    const inFreeFollow = !params.cameraFocusOverride && !params.cameraZoomOverride;
    const stealthDip = inFreeFollow && player.stealthed ? 1.0 : 0.0;

    const focusX = (params.cameraFocusOverride?.x ?? player.pos.x) * s;
    const focusZ = (params.cameraFocusOverride?.y ?? player.pos.y) * s;
    const baseTargetY = params.cameraTargetY ?? (0.85 - stealthDip * 0.22);
    const desiredTarget = new THREE.Vector3(focusX, baseTargetY, focusZ);
    this.cameraTarget.lerp(desiredTarget, Math.min(1, dt * 4.8));

    const offY = (params.cameraZoomOverride?.y ?? level.cameraOffset.y) - stealthDip * 0.65;
    const offZ = (params.cameraZoomOverride?.z ?? level.cameraOffset.z) - stealthDip * 0.48;
    this.currentCamOffset.lerp(new THREE.Vector3(0, offY, offZ), Math.min(1, dt * 3.6));

    const shake = params.trauma * params.trauma * 0.22 * settings.shakeScale;
    const shakeX = shake > 0.0005 ? (Math.random() - 0.5) * 2 * shake : 0;
    const shakeZ = shake > 0.0005 ? (Math.random() - 0.5) * 2 * shake : 0;

    this.camera.position.set(
      this.cameraTarget.x + this.currentCamOffset.x + shakeX,
      this.cameraTarget.y + this.currentCamOffset.y,
      this.cameraTarget.z + this.currentCamOffset.z + shakeZ
    );
    this.camera.lookAt(this.cameraTarget);

    this.keyLight.position.set(
      this.cameraTarget.x + this.keyOffset.x,
      this.keyOffset.y,
      this.cameraTarget.z + this.keyOffset.z
    );
    this.keyLight.target.position.copy(this.cameraTarget);
    this.keyLight.target.updateMatrixWorld();

    // 6. Update Selective Noir Post-Processing Uniforms
    const targetStealth = player.stealthed ? 1 : 0;
    this.stealthTintSmooth += (targetStealth - this.stealthTintSmooth) * Math.min(1, dt * 11);

    const targetChargeTension =
      player.chargingLight || player.sputterPhase === 'rising' || player.sputterPhase === 'crackling'
        ? Math.min(1, 0.35 + player.lightCharge * 0.65)
        : 0;
    this.chargeTensionSmooth +=
      (targetChargeTension - this.chargeTensionSmooth) * Math.min(1, dt * 9);

    const targetRed =
      !player.stealthed && player.gazeCount > 0
        ? Math.min(1, 0.44 + player.gazeCount * 0.24 + player.lightCharge * 0.25)
        : player.rejectStaggerTimer > 0
          ? 0.85
          : 0;
    this.redVignetteSmooth += (targetRed - this.redVignetteSmooth) * Math.min(1, dt * 8);

    this.coldGradeSmooth += (level.coldTint - this.coldGradeSmooth) * Math.min(1, dt * 3.5);
    this.hapticPulse = Math.max(0, this.hapticPulse - dt * 2.6);

    this.postPass.uniforms.uTime.value = time;
    this.postPass.uniforms.uRedVignette.value = this.redVignetteSmooth;
    this.postPass.uniforms.uChargeTension.value = this.chargeTensionSmooth;
    this.postPass.uniforms.uStealthTint.value = this.stealthTintSmooth;
    this.postPass.uniforms.uColdGrade.value = this.coldGradeSmooth;
    this.postPass.uniforms.uHapticPulse.value = settings.audioHapticPulse ? this.hapticPulse : 0;
    this.postPass.uniforms.uFadeBlack.value = params.fadeBlack;

    this.composer.render();
  }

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

  private updateVolumetricConeGeometry(
    geo: THREE.BufferGeometry,
    origin: Vec2,
    polygon: Vec2[],
    s: number,
    eyeY: number
  ): void {
    const count = polygon.length;
    if (count < 2) return;

    const triCount = count - 1;
    const totalTris = triCount + 2;
    const positions = new Float32Array(totalTris * 9);
    const uvs = new Float32Array(totalTris * 6);

    const ox = origin.x * s;
    const oz = origin.y * s;

    for (let i = 0; i < triCount; i++) {
      const a = polygon[i];
      const b = polygon[i + 1];
      const pBase = i * 9;
      const uBase = i * 6;

      positions[pBase] = ox;
      positions[pBase + 1] = eyeY;
      positions[pBase + 2] = oz;

      positions[pBase + 3] = a.x * s;
      positions[pBase + 4] = 0.05;
      positions[pBase + 5] = a.y * s;

      positions[pBase + 6] = b.x * s;
      positions[pBase + 7] = 0.05;
      positions[pBase + 8] = b.y * s;

      uvs[uBase] = 0.5;
      uvs[uBase + 1] = 0.0;
      uvs[uBase + 2] = i / triCount;
      uvs[uBase + 3] = 1.0;
      uvs[uBase + 4] = (i + 1) / triCount;
      uvs[uBase + 5] = 1.0;
    }

    const edgeVerts = [polygon[0], polygon[count - 1]];
    for (let k = 0; k < 2; k++) {
      const v = edgeVerts[k];
      const ti = triCount + k;
      const pBase = ti * 9;
      const uBase = ti * 6;

      positions[pBase] = ox;
      positions[pBase + 1] = eyeY;
      positions[pBase + 2] = oz;

      positions[pBase + 3] = ox;
      positions[pBase + 4] = 0.05;
      positions[pBase + 5] = oz;

      positions[pBase + 6] = v.x * s;
      positions[pBase + 7] = 0.05;
      positions[pBase + 8] = v.y * s;

      uvs[uBase] = 0.0;
      uvs[uBase + 1] = 0.0;
      uvs[uBase + 2] = 0.0;
      uvs[uBase + 3] = 0.25;
      uvs[uBase + 4] = 1.0;
      uvs[uBase + 5] = 1.0;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  }
}
