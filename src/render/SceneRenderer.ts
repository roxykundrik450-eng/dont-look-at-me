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
 * Three.js True 3D Cinematic WebGL Renderer for 《别看我》.
 * - Low-angle third-person cinema framing (46 deg lens) with dynamic stealth camera dip
 * - Act-specific golden-sunset / warm-party / sterile-cold / blue-hour twilight film lighting
 * - Real wall-occluded raycast red gaze cones: BOTH ground scanline projection (D-015) AND 3D volumetric air beams
 * - Gently swaying window curtains, slanted volumetric god-rays, articulated 3D student rigs
 * - Restrained ACES filmic tone mapping + UnrealBloomPass + custom Vignette/Warmth/Underwater/Grain post-pass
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

  private cameraTarget = new THREE.Vector3(0, 1.15, 0);
  private currentCamOffset = new THREE.Vector3(0, 3.6, 6.4);
  private stealthTintSmooth = 0;
  private redVignetteSmooth = 0;
  private coldGradeSmooth = 0;
  private warmGradeSmooth = 0.8;
  private hapticPulse = 0;
  private keyOffset = new THREE.Vector3(-11, 10, 4);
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
    this.renderer.toneMappingExposure = 1.06;
    container.appendChild(this.renderer.domElement);

    this.scene.background = new THREE.Color(0x1b1920);
    this.scene.fog = new THREE.FogExp2(0x1b1920, 0.013);

    const aspect = (container.clientWidth || 1280) / (container.clientHeight || 720);
    this.camera = new THREE.PerspectiveCamera(46, aspect, 0.18, 95);
    this.camera.position.set(0, 4.6, 6.6);
    this.camera.lookAt(0, 1.15, 0);

    // Three-point warm-vs-cool cinema lighting rig
    this.ambientLight = new THREE.AmbientLight(0xf0dcc6, 0.78);
    this.scene.add(this.ambientLight);

    this.fillLight = new THREE.HemisphereLight(0x8ca4c8, 0x3b3028, 0.76);
    this.scene.add(this.fillLight);

    this.keyLight = new THREE.DirectionalLight(0xffcf96, 1.95);
    this.keyLight.position.set(-11, 10, 4);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.set(2048, 2048);
    this.keyLight.shadow.camera.near = 2;
    this.keyLight.shadow.camera.far = 48;
    const sc = 16;
    this.keyLight.shadow.camera.left = -sc;
    this.keyLight.shadow.camera.right = sc;
    this.keyLight.shadow.camera.top = sc;
    this.keyLight.shadow.camera.bottom = -sc;
    this.keyLight.shadow.bias = -0.00045;
    this.keyLight.shadow.radius = 2.8;
    this.scene.add(this.keyLight);

    this.textures = loadSceneTexturePack();
    this.scene.add(this.worldGroup);

    // Post-processing composer: Render -> Restrained Film Bloom -> Film Grade / Vignette / Underwater Pass
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));

    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(container.clientWidth || 1280, container.clientHeight || 720),
      0.34,
      0.52,
      0.72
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

  public snapCamera(worldPos: Vec2, targetY = 1.15, offset?: { y: number; z: number }): void {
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
    const isWarmSunset =
      level.actId === 'act1a' || level.actId === 'act1b' || level.actId === 'act3';
    const isParty = level.actId === 'act2';

    if (isCold) {
      // Act 3 Cold Room (D-017): stark sterile pale-blue conference room with crisp unclipped contrast
      this.scene.background = new THREE.Color(0xcbd6e2);
      this.scene.fog = new THREE.FogExp2(0xced9e5, 0.012);
      this.ambientLight.color.setHex(0xe4f0fc);
      this.ambientLight.intensity = 1.12;
      this.fillLight.color.setHex(0xedf5fc);
      this.fillLight.groundColor.setHex(0xa3b3c4);
      this.fillLight.intensity = 0.78;
      this.keyLight.color.setHex(0xebf4ff);
      this.keyLight.intensity = 1.12;
      this.keyOffset.set(-4, 14, 5);
      this.bloomPass.strength = 0.14;
      this.bloomPass.threshold = 0.84;
      this.renderer.toneMappingExposure = 0.96;
    } else if (isWarmSunset) {
      // Acts 1 & 3: nostalgic Makoto Shinkai golden-hour campus sunset vs cool dusk shadows
      this.scene.background = new THREE.Color(0x231f2a);
      this.scene.fog = new THREE.FogExp2(0x24202b, 0.011);
      this.ambientLight.color.setHex(0xf5e2cc);
      this.ambientLight.intensity = 1.08;
      this.fillLight.color.setHex(0x9ab4d8);
      this.fillLight.groundColor.setHex(0x544234);
      this.fillLight.intensity = 1.05;
      this.keyLight.color.setHex(0xffcf94);
      this.keyLight.intensity = 2.25;
      this.keyOffset.set(-12, 9.5, 4.2);
      this.bloomPass.strength = 0.34;
      this.bloomPass.threshold = 0.72;
      this.renderer.toneMappingExposure = 1.18;
    } else if (isParty) {
      // Act 2: evening lounge warm Edison tungsten vs deep indigo window night
      this.scene.background = new THREE.Color(0x171b28);
      this.scene.fog = new THREE.FogExp2(0x181c2a, 0.012);
      this.ambientLight.color.setHex(0xc8cfe6);
      this.ambientLight.intensity = 0.92;
      this.fillLight.color.setHex(0x768ec0);
      this.fillLight.groundColor.setHex(0x47362e);
      this.fillLight.intensity = 0.92;
      this.keyLight.color.setHex(0xffc684);
      this.keyLight.intensity = 1.6;
      this.keyOffset.set(-8, 12, 5);
      this.bloomPass.strength = 0.36;
      this.bloomPass.threshold = 0.72;
      this.renderer.toneMappingExposure = 1.16;
    } else {
      // Act 4A & 4B: tender blue-hour twilight graduation & monumental aged-oak finale
      this.scene.background = new THREE.Color(0x151d30);
      this.scene.fog = new THREE.FogExp2(0x161f33, 0.0105);
      this.ambientLight.color.setHex(0xc2d4f2);
      this.ambientLight.intensity = 1.02;
      this.fillLight.color.setHex(0x8faee6);
      this.fillLight.groundColor.setHex(0x32394c);
      this.fillLight.intensity = 1.05;
      this.keyLight.color.setHex(0xb4cef5);
      this.keyLight.intensity = 1.78;
      this.keyOffset.set(-10, 11.5, 6.2);
      this.bloomPass.strength = 0.38;
      this.bloomPass.threshold = 0.70;
      this.renderer.toneMappingExposure = 1.18;
    }

    this.arch = buildArchitecture(level, this.config.PX_PER_METER, this.textures);
    this.worldGroup.add(this.arch.root);

    // Protagonist articulated 3D student rig
    this.playerRig = new CharacterRig('player');
    this.worldGroup.add(this.playerRig.group);

    // NPC rigs & wall-occluded gaze cone meshes (both floor scanlines + 3D volumetric air beams)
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

    // Snap camera immediately to new room
    const s = 1 / this.config.PX_PER_METER;
    this.cameraTarget.set(playerStart.x * s, 1.15, playerStart.y * s);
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

  /**
   * Project a 2D game world coordinate into screen pixels for diegetic micro-bubbles.
   */
  public projectWorldToScreen(worldPos: Vec2, heightM = 1.92): { x: number; y: number; visible: boolean } {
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

    // 1. Update protagonist articulated 3D rig + diegetic 3D charge/exposure/stealth ground signifiers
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
        colorblind: settings.colorblindDualChannel,
        time,
        dt,
      });
    }

    // 2. Update NPCs & wall-occluded raycast gaze cones (floor + 3D volumetric curtain)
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
            npc.invisibleBody ? 2.15 : 1.38
          );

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

    // 3. Update Request Boxes, Node Visuals, Swaying Curtains, Sunbeams & Dynamic Doors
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

      // Gently sway sheer curtains in the evening campus breeze
      for (const curtain of this.arch.curtains) {
        const phase = (curtain.userData.phase as number) || 0;
        curtain.rotation.z = Math.sin(time * 1.1 + phase) * 0.065;
        curtain.rotation.x = Math.cos(time * 0.78 + phase) * 0.045;
      }
      // Drift dust motes in volumetric window god-rays
      for (const sm of this.arch.sunbeamMats) {
        sm.uniforms.uTime.value = time;
      }

      for (const box of level.boxes) {
        const bv = this.arch.boxVisuals.get(box.id);
        if (!bv) continue;
        bv.group.visible = box.state === 'waiting';
        bv.group.position.set(box.pos.x * s, 0, box.pos.y * s);
        bv.dashedRing.rotation.y = time * 0.25;
        bv.dropMarker.visible = box.state === 'waiting' || box.state === 'carried';
        // Brightly pulse vertical cool delivery beacon while player is carrying the parcel!
        const targetBeacon =
          box.state === 'carried' ? 0.34 + 0.14 * Math.sin(time * 4.2) : 0.07;
        bv.dropBeaconMat.opacity += (targetBeacon - bv.dropBeaconMat.opacity) * Math.min(1, dt * 7);
      }

      for (const node of level.nodes) {
        const nv = this.arch.nodeVisuals.get(node.id);
        if (!nv) continue;
        const pulse = 0.78 + 0.22 * Math.sin(time * 2.6);
        nv.ringMat.opacity = node.active && !node.completed && !inFinaleCinema ? 0.42 * pulse : 0.0;
        if (node.kind === 'tutorial_lamp') {
          const targetEmissive = node.completed ? 2.9 : 0.55 + 0.22 * pulse;
          nv.coreMat.emissiveIntensity +=
            (targetEmissive - nv.coreMat.emissiveIntensity) * Math.min(1, dt * 6);
          if (nv.pointLight) {
            const targetInt = node.completed ? 4.4 : 0.85 * pulse;
            nv.pointLight.intensity += (targetInt - nv.pointLight.intensity) * Math.min(1, dt * 5);
          }
        } else if (node.kind === 'act_exit_door') {
          nv.coreMat.emissiveIntensity = node.active ? 2.1 * pulse : 0.0;
          if (nv.pointLight) nv.pointLight.intensity = node.active ? 3.2 : 0;
          // Physically swing the 3D wooden exit door open and pour golden floor light out!
          if (nv.doorPivot) {
            const targetRot = node.active ? -Math.PI * 0.48 : 0;
            nv.doorPivot.rotation.y += (targetRot - nv.doorPivot.rotation.y) * Math.min(1, dt * 4.5);
          }
          if (nv.doorSpillMat) {
            const targetSpill = node.active ? 0.78 * pulse : 0.0;
            nv.doorSpillMat.opacity += (targetSpill - nv.doorSpillMat.opacity) * Math.min(1, dt * 5.0);
          }
        } else if (
          node.kind === 'act4_final_door' &&
          act4.phase === 'final_window' &&
          act4.doorInhalePulse > 0
        ) {
          // Subtle expectant inhale ring at 00:01 without text
          nv.ringMat.opacity = 0.24 * act4.doorInhalePulse;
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
            0.08 + 0.78 * act3.doorOpenFraction;
          door.slitLight.intensity = 3.6 * act3.doorOpenFraction;
        } else if (door.kind === 'cold_closing' && door.leafB) {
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
              const targetEmissive = act4.phase === 'revealing_cracks' ? 3.0 : 1.85;
              for (const mat of cg.materials) {
                mat.opacity = Math.min(1, mat.opacity + dt * 9.0);
                mat.emissiveIntensity +=
                  (targetEmissive - mat.emissiveIntensity) * Math.min(1, dt * 8.0);
              }
            }
          });

          // Warm golden light spilling subtly beneath the threshold as cracks awaken!
          if (door.bottomCrackGlow) {
            const crackFrac = showCracks
              ? Math.min(1, act4.revealedCrackIndices.length / Math.max(1, params.crackLog.length))
              : 0;
            const targetGlow =
              act4.phase === 'revealing_cracks'
                ? 0.42 * crackFrac
                : act4.phase === 'opening_door' || act4.phase === 'walking_through'
                  ? 0.65 * Math.max(crackFrac, act4.doorOpenProgress)
                  : 0;
            door.bottomCrackGlow.opacity +=
              (targetGlow - door.bottomCrackGlow.opacity) * Math.min(1, dt * 6.0);
          }

          // Door hinge swing angle (narrow ~26 deg vs full ~95 deg)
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
                ? 0.85 * Math.min(1, act4.revealedCrackIndices.length / 5)
                : act4.phase === 'opening_door' ||
                    act4.phase === 'walking_through' ||
                    act4.phase === 'epilogue_corridor'
                  ? (act4.doorMode === 'full' ? 3.2 : 1.7) * act4.doorOpenProgress
                  : 0;
          }
        }
      }

      // 5. Gently drift atmospheric dust motes
      const posAttr = this.arch.dustPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < posAttr.count; i++) {
        const y = posAttr.getY(i) + Math.sin(time * 0.5 + i) * dt * 0.04;
        const x = posAttr.getX(i) + Math.cos(time * 0.35 + i * 0.7) * dt * 0.03;
        posAttr.setXYZ(i, x, y > 3.1 ? 0.25 : y, posAttr.getZ(i));
      }
      posAttr.needsUpdate = true;
    }

    // 6. Smooth Damped Low-Angle 3D Cinema Camera + Stealth Cocoon Dip + trauma^2 shake
    const inFreeFollow = !params.cameraFocusOverride && !params.cameraZoomOverride;
    const stealthDip = inFreeFollow && player.stealthed ? 1.0 : 0.0;

    const focusX = (params.cameraFocusOverride?.x ?? player.pos.x) * s;
    const focusZ = (params.cameraFocusOverride?.y ?? player.pos.y) * s;
    const baseTargetY = params.cameraTargetY ?? (1.15 - stealthDip * 0.32);
    const desiredTarget = new THREE.Vector3(focusX, baseTargetY, focusZ);
    this.cameraTarget.lerp(desiredTarget, Math.min(1, dt * 4.6));

    const offY = (params.cameraZoomOverride?.y ?? level.cameraOffset.y) - stealthDip * 0.72;
    const offZ = (params.cameraZoomOverride?.z ?? level.cameraOffset.z) - stealthDip * 0.82;
    this.currentCamOffset.lerp(new THREE.Vector3(0, offY, offZ), Math.min(1, dt * 3.4));

    const shake = params.trauma * params.trauma * 0.22 * settings.shakeScale;
    const shakeX = shake > 0.0005 ? (Math.random() - 0.5) * 2 * shake : 0;
    const shakeZ = shake > 0.0005 ? (Math.random() - 0.5) * 2 * shake : 0;

    this.camera.position.set(
      this.cameraTarget.x + this.currentCamOffset.x + shakeX,
      this.cameraTarget.y + this.currentCamOffset.y,
      this.cameraTarget.z + this.currentCamOffset.z + shakeZ
    );
    this.camera.lookAt(this.cameraTarget);

    // Keep shadow frustum gently centered around camera target for crisp shadows across large scenes
    this.keyLight.position.set(
      this.cameraTarget.x + this.keyOffset.x,
      this.keyOffset.y,
      this.cameraTarget.z + this.keyOffset.z
    );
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

    const targetWarm =
      level.actId === 'act1a' || level.actId === 'act1b' || level.actId === 'act3'
        ? 1.0
        : level.actId === 'act2'
          ? 0.48
          : 0.0;
    this.warmGradeSmooth += (targetWarm - this.warmGradeSmooth) * Math.min(1, dt * 3.2);
    this.coldGradeSmooth += (level.coldTint - this.coldGradeSmooth) * Math.min(1, dt * 3.5);
    this.hapticPulse = Math.max(0, this.hapticPulse - dt * 2.6);

    this.postPass.uniforms.uTime.value = time;
    this.postPass.uniforms.uRedVignette.value = this.redVignetteSmooth;
    this.postPass.uniforms.uStealthTint.value = this.stealthTintSmooth;
    this.postPass.uniforms.uColdGrade.value = this.coldGradeSmooth;
    this.postPass.uniforms.uWarmGrade.value = this.warmGradeSmooth;
    this.postPass.uniforms.uHapticPulse.value = settings.audioHapticPulse ? this.hapticPulse : 0;
    this.postPass.uniforms.uFadeBlack.value = params.fadeBlack;

    this.composer.render();
  }

  /**
   * Rebuild floor fan BufferGeometry directly from wall-occluded 2D visibility polygon (ZERO wall bleed!).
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

  /**
   * Build 3D wall-clipped volumetric crimson light beam sloping from NPC eye height
   * down to the exact raycast-occluded floor boundary (ZERO wall penetration!).
   */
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
    // Upper sloped air beam fan + two crisp outer boundary side sheets (first & last ray)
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

    // Two subtle vertical side fins along the left & right edges of the cone for 3D depth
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
