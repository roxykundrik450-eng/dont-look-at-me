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
  ActId,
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

interface ActMoodProfile {
  bgHex: number;
  fogHex: number;
  fogDensity: number;
  ambientHex: number;
  ambientInt: number;
  hemiSkyHex: number;
  hemiGroundHex: number;
  hemiInt: number;
  keyHex: number;
  keyInt: number;
  keyOffset: [number, number, number];
  rimHex: number;
  rimInt: number;
  rimOffset: [number, number, number];
  bloomStrength: number;
  bloomRadius: number;
  bloomThreshold: number;
  exposure: number;
  coldEnv: boolean;
}

const ACT_MOODS: Record<ActId, ActMoodProfile> = {
  // Act 1A: Quiet dusk empty classroom — airy twilight slate, slanting skylight & serene wood sheen
  act1a: {
    bgHex: 0x1d2532,
    fogHex: 0x202a38,
    fogDensity: 0.020,
    ambientHex: 0x9eb2ca,
    ambientInt: 0.44,
    hemiSkyHex: 0xc2d4ea,
    hemiGroundHex: 0x26303f,
    hemiInt: 0.74,
    keyHex: 0xe2ecfa,
    keyInt: 2.55,
    keyOffset: [-12.5, 8.8, 3.8],
    rimHex: 0xaec6e2,
    rimInt: 0.72,
    rimOffset: [8.5, 6.8, -9.0],
    bloomStrength: 0.28,
    bloomRadius: 0.58,
    bloomThreshold: 0.74,
    exposure: 1.12,
    coldEnv: false,
  },
  // Act 1B: Dusk lecture hall & corridor — clear silver-blue skylight shafts vs sheltering dark cover pockets
  act1b: {
    bgHex: 0x1a222e,
    fogHex: 0x1e2736,
    fogDensity: 0.019,
    ambientHex: 0xa2b6ce,
    ambientInt: 0.46,
    hemiSkyHex: 0xc6d8ee,
    hemiGroundHex: 0x283242,
    hemiInt: 0.76,
    keyHex: 0xe4eefb,
    keyInt: 2.65,
    keyOffset: [-12.0, 9.6, 4.4],
    rimHex: 0xb0c8e4,
    rimInt: 0.74,
    rimOffset: [9.0, 7.2, -8.5],
    bloomStrength: 0.28,
    bloomRadius: 0.56,
    bloomThreshold: 0.74,
    exposure: 1.14,
    coldEnv: false,
  },
  // Act 2: Dim evening party lounge — intimate social chiaroscuro, moonlit window alcove for TA
  act2: {
    bgHex: 0x161d28,
    fogHex: 0x1a2230,
    fogDensity: 0.022,
    ambientHex: 0x92a6be,
    ambientInt: 0.40,
    hemiSkyHex: 0xb2c6de,
    hemiGroundHex: 0x222a38,
    hemiInt: 0.68,
    keyHex: 0xdce7f7,
    keyInt: 2.25,
    keyOffset: [-11.0, 9.4, 4.2],
    rimHex: 0xb0c6e2,
    rimInt: 0.72,
    rimOffset: [8.0, 6.5, -9.0],
    bloomStrength: 0.30,
    bloomRadius: 0.58,
    bloomThreshold: 0.74,
    exposure: 1.08,
    coldEnv: false,
  },
  // Act 3: Drafty long corridor — cool transom daylight pouring down terrazzo, narrowing East golden slit
  act3: {
    bgHex: 0x1c2432,
    fogHex: 0x202a3a,
    fogDensity: 0.018,
    ambientHex: 0xa4b8d0,
    ambientInt: 0.46,
    hemiSkyHex: 0xc8daf0,
    hemiGroundHex: 0x2a3444,
    hemiInt: 0.78,
    keyHex: 0xe6f0fc,
    keyInt: 2.60,
    keyOffset: [-7.5, 10.0, -6.2],
    rimHex: 0xb2c8e4,
    rimInt: 0.68,
    rimOffset: [9.0, 6.6, 7.0],
    bloomStrength: 0.30,
    bloomRadius: 0.58,
    bloomThreshold: 0.74,
    exposure: 1.14,
    coldEnv: false,
  },
  // Act 3 Cold Room (D-017): Haunting clinical pale-ice slate room (crisp contrast, NEVER blown out white!)
  act3_cold: {
    bgHex: 0x9aaec2,
    fogHex: 0xa4b8cc,
    fogDensity: 0.020,
    ambientHex: 0xbfd4ea,
    ambientInt: 0.44,
    hemiSkyHex: 0xdcebf8,
    hemiGroundHex: 0x6a7d92,
    hemiInt: 0.46,
    keyHex: 0xe2f0ff,
    keyInt: 0.88,
    keyOffset: [-3.2, 13.5, 3.6],
    rimHex: 0xc0daf4,
    rimInt: 0.28,
    rimOffset: [5.0, 7.0, -6.0],
    bloomStrength: 0.14,
    bloomRadius: 0.45,
    bloomThreshold: 0.88,
    exposure: 0.82,
    coldEnv: true,
  },
  // Act 4A: Graduation corridor — soaring backlit silver mist archway framing TA in poetic silhouette
  act4a: {
    bgHex: 0x1c2533,
    fogHex: 0x222d3e,
    fogDensity: 0.020,
    ambientHex: 0x9eb2ca,
    ambientInt: 0.42,
    hemiSkyHex: 0xc4d6ec,
    hemiGroundHex: 0x242e3d,
    hemiInt: 0.72,
    keyHex: 0xe6effa,
    keyInt: 2.45,
    keyOffset: [-7.0, 8.8, -8.5],
    rimHex: 0xc8daf0,
    rimInt: 0.82,
    rimOffset: [0.0, 5.4, -12.0],
    bloomStrength: 0.30,
    bloomRadius: 0.60,
    bloomThreshold: 0.74,
    exposure: 1.12,
    coldEnv: false,
  },
  // Act 4B: 05:00 Monumental Arena & Seamless Extended Epilogue Corridor
  act4b: {
    bgHex: 0x17202d,
    fogHex: 0x1c2636,
    fogDensity: 0.017,
    ambientHex: 0x98acc4,
    ambientInt: 0.42,
    hemiSkyHex: 0xbad0e8,
    hemiGroundHex: 0x232d3d,
    hemiInt: 0.72,
    keyHex: 0xe0ebf8,
    keyInt: 2.45,
    keyOffset: [-11.5, 10.6, 4.4],
    rimHex: 0xb4cae4,
    rimInt: 0.74,
    rimOffset: [9.0, 7.4, -9.5],
    bloomStrength: 0.34,
    bloomRadius: 0.62,
    bloomThreshold: 0.70,
    exposure: 1.12,
    coldEnv: false,
  },
};

/**
 * Generates a subtle procedural monochrome studio skylight PMREM environment texture
 * so MeshStandardMaterial surfaces (polished terrazzo, dark wood desks, basalt gate,
 * student overcoats) catch authentic grazing overcast skylight reflections instead of flat plastic!
 */
function createProceduralMonochromeEnv(
  renderer: THREE.WebGLRenderer,
  coldClinical: boolean
): THREE.Texture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 32;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 32);
    if (coldClinical) {
      grad.addColorStop(0.0, '#b8cce0');
      grad.addColorStop(0.48, '#9eb4ca');
      grad.addColorStop(1.0, '#627488');
    } else {
      grad.addColorStop(0.0, '#6a7e98');
      grad.addColorStop(0.42, '#c0d2e6');
      grad.addColorStop(0.65, '#465468');
      grad.addColorStop(1.0, '#1a212d');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 32);
    // Soft luminous overcast window band on the west-north horizon
    const glow = ctx.createRadialGradient(20, 12, 1, 20, 12, 16);
    glow.addColorStop(0, coldClinical ? 'rgba(255,255,255,0.45)' : 'rgba(220,234,250,0.52)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 64, 32);
  }
  const eqTex = new THREE.CanvasTexture(canvas);
  eqTex.mapping = THREE.EquirectangularReflectionMapping;
  eqTex.colorSpace = THREE.SRGBColorSpace;

  const pmrem = new THREE.PMREMGenerator(renderer);
  const rt = pmrem.fromEquirectangular(eqTex);
  eqTex.dispose();
  pmrem.dispose();
  return rt.texture;
}

/**
 * Three.js Atmospheric Silver-Gelatin Monochrome Diorama Renderer for 《别看我》 (v0.4):
 * - Cinematic 3/4 elevated architectural perspective (35 deg telephoto FOV, ~33–38 deg pitch)
 *   showing tall mullioned windows, swaying sheer curtains, Tyndall dust shafts, sculpted furniture,
 *   and expressive silhouettes while keeping every red gaze dead-zone & box route crystal-clear
 * - Distinct per-act tonal moods inspired by INSIDE & Kentucky Route Zero (breathable slate darks,
 *   procedural overcast PMREM sheen, contact AO, soft volumetric rim backlighting)
 * - Three emotional semantic light channels (D-015):
 *   1) Warm shielded amber candlelight & concentric floor ripples
 *   2) Oppressive volumetric crimson spotlight fog cones + fine diagonal dual-channel hatching
 *   3) Restrained cool-slate dashed-wireframe Request Boxes & subtle floor path threads
 */
export class SceneRenderer {
  public readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera: THREE.PerspectiveCamera;
  private readonly composer: EffectComposer;
  private readonly bloomPass: UnrealBloomPass;
  private readonly postPass: ShaderPass;
  private readonly textures: SceneTexturePack;
  private readonly darkEnvTex: THREE.Texture;
  private readonly coldEnvTex: THREE.Texture;

  private readonly ambientLight: THREE.AmbientLight;
  private readonly keyLight: THREE.DirectionalLight;
  private readonly rimLight: THREE.DirectionalLight;
  private readonly fillLight: THREE.HemisphereLight;

  private worldGroup = new THREE.Group();
  private arch: BuiltArchitecture | null = null;
  private playerRig: CharacterRig | null = null;
  private npcRigs = new Map<string, CharacterRig>();
  private coneMeshes = new Map<string, ConeMeshEntry>();

  private cameraTarget = new THREE.Vector3(0, 0.9, 0);
  private currentCamOffset = new THREE.Vector3(0, 6.4, 8.0);
  private currentMood: ActMoodProfile = ACT_MOODS.act1a;
  private stealthTintSmooth = 0;
  private redVignetteSmooth = 0;
  private chargeTensionSmooth = 0;
  private coldGradeSmooth = 0;
  private hapticPulse = 0;
  private keyOffset = new THREE.Vector3(-12.0, 9.0, 4.0);
  private rimOffset = new THREE.Vector3(8.5, 6.5, -9.0);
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
    this.renderer.toneMappingExposure = 1.06;
    container.appendChild(this.renderer.domElement);

    this.darkEnvTex = createProceduralMonochromeEnv(this.renderer, false);
    this.coldEnvTex = createProceduralMonochromeEnv(this.renderer, true);
    this.scene.environment = this.darkEnvTex;

    this.scene.background = new THREE.Color(0x161c26);
    this.scene.fog = new THREE.FogExp2(0x18202c, 0.022);

    const aspect = (container.clientWidth || 1280) / (container.clientHeight || 720);
    // 35-deg cinema telephoto diorama lens: architectural dignity + zero distortion + full spatial clarity
    this.camera = new THREE.PerspectiveCamera(35, aspect, 0.2, 120);
    this.camera.position.set(0, 6.4, 8.0);
    this.camera.lookAt(0, 0.9, 0);

    this.ambientLight = new THREE.AmbientLight(0x8ea2bc, 0.24);
    this.scene.add(this.ambientLight);

    this.fillLight = new THREE.HemisphereLight(0xaec2dc, 0x191f2a, 0.56);
    this.scene.add(this.fillLight);

    this.keyLight = new THREE.DirectionalLight(0xdce7f7, 2.35);
    this.keyLight.position.set(-12.5, 8.6, 3.6);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.near = 2;
    this.keyLight.shadow.camera.far = 54;
    const sc = 19;
    this.keyLight.shadow.camera.left = -sc;
    this.keyLight.shadow.camera.right = sc;
    this.keyLight.shadow.camera.top = sc;
    this.keyLight.shadow.camera.bottom = -sc;
    this.keyLight.shadow.bias = -0.0004;
    this.keyLight.shadow.normalBias = 0.025;
    this.keyLight.shadow.radius = 2.8;
    this.scene.add(this.keyLight);
    this.scene.add(this.keyLight.target);

    this.rimLight = new THREE.DirectionalLight(0x9eb6d4, 0.62);
    this.rimLight.position.set(8.5, 6.5, -9.0);
    this.scene.add(this.rimLight);
    this.scene.add(this.rimLight.target);

    this.textures = loadSceneTexturePack();
    this.scene.add(this.worldGroup);

    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));

    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(
        Math.max(256, Math.floor((container.clientWidth || 1280) * 0.5)),
        Math.max(144, Math.floor((container.clientHeight || 720) * 0.5))
      ),
      0.32,
      0.60,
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
    this.bloomPass.setSize(Math.max(256, Math.floor(w * 0.5)), Math.max(144, Math.floor(h * 0.5)));
  }

  public triggerHapticCornerPulse(strength = 1.0): void {
    this.hapticPulse = Math.max(this.hapticPulse, strength);
  }

  public snapCamera(worldPos: Vec2, targetY = 0.9, offset?: { y: number; z: number }): void {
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

    const mood = ACT_MOODS[level.actId] ?? ACT_MOODS.act1a;
    this.currentMood = mood;

    this.scene.environment = mood.coldEnv ? this.coldEnvTex : this.darkEnvTex;
    this.scene.background = new THREE.Color(mood.bgHex);
    this.scene.fog = new THREE.FogExp2(mood.fogHex, mood.fogDensity);

    this.ambientLight.color.setHex(mood.ambientHex);
    this.ambientLight.intensity = mood.ambientInt;
    this.fillLight.color.setHex(mood.hemiSkyHex);
    this.fillLight.groundColor.setHex(mood.hemiGroundHex);
    this.fillLight.intensity = mood.hemiInt;
    this.keyLight.color.setHex(mood.keyHex);
    this.keyLight.intensity = mood.keyInt;
    this.keyOffset.set(...mood.keyOffset);
    this.rimLight.color.setHex(mood.rimHex);
    this.rimLight.intensity = mood.rimInt;
    this.rimOffset.set(...mood.rimOffset);

    this.bloomPass.strength = mood.bloomStrength;
    this.bloomPass.radius = mood.bloomRadius;
    this.bloomPass.threshold = mood.bloomThreshold;
    this.renderer.toneMappingExposure = mood.exposure;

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
        mesh.position.y = 0.028;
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
    this.cameraTarget.set(playerStart.x * s, 0.9, playerStart.y * s);
    this.currentCamOffset.set(0, level.cameraOffset.y, level.cameraOffset.z);
    this.camera.position.copy(this.cameraTarget).add(this.currentCamOffset);
    this.camera.lookAt(this.cameraTarget);
  }

  private clearLevel(): void {
    const sharedTextures = new Set<THREE.Texture>(Object.values(this.textures));

    // Dispose all per-level geometries, materials & non-shared CanvasTextures so multi-act runs
    // and reloads never leak WebGL GPU memory!
    this.worldGroup.traverse((obj) => {
      const anyObj = obj as THREE.Mesh | THREE.Line | THREE.Points;
      if (anyObj.geometry) {
        anyObj.geometry.dispose();
      }
      const matField = anyObj.material;
      if (matField) {
        const mats = Array.isArray(matField) ? matField : [matField];
        for (const m of mats) {
          const std = m as THREE.MeshStandardMaterial;
          if (std.map && !sharedTextures.has(std.map) && !std.map.userData?.shared) {
            std.map.dispose();
          }
          if (std.roughnessMap && !sharedTextures.has(std.roughnessMap) && !std.roughnessMap.userData?.shared) {
            std.roughnessMap.dispose();
          }
          m.dispose();
        }
      }
    });

    this.coneMeshes.clear();
    this.npcRigs.clear();
    this.playerRig = null;
    this.arch = null;
    this.scene.remove(this.worldGroup);
    this.worldGroup = new THREE.Group();
    this.scene.add(this.worldGroup);
  }

  public dispose(): void {
    this.clearLevel();
    for (const tex of Object.values(this.textures)) {
      tex.dispose();
    }
    this.darkEnvTex.dispose();
    this.coldEnvTex.dispose();
    this.composer.dispose();
    this.renderer.dispose();
  }

  public projectWorldToScreen(worldPos: Vec2, heightM = 1.98): { x: number; y: number; visible: boolean } {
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

    // 1. Update protagonist sculpted silhouette + candlelight ember & diegetic rings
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

    // 2. Update NPCs & wall/desk-occluded volumetric crimson gaze fog cones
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
            npc.invisibleBody ? 2.45 : 1.46
          );

          let op = 1.0;
          if (level.actId === 'act4b' && npc.id !== 'epilogue_far_gaze') {
            if (act4.phase === 'final_window') op = 0.24;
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
          vu.uReduceFlash.value = settings.reduceFlash ? 1.0 : 0.0;
          vu.uOpacity.value = op;
        }
      }
    }

    // 3. Dynamic atmosphere shift for Finale Reveal & Epilogue Corridor (D-013, D-018)
    const inFinaleReveal =
      level.actId === 'act4b' &&
      (act4.phase === 'revealing_cracks' || act4.phase === 'opening_door');
    const inEpilogue =
      level.actId === 'act4b' &&
      (act4.phase === 'walking_through' || act4.phase === 'epilogue_corridor');

    if (level.actId === 'act4b') {
      const targetKeyInt = inFinaleReveal
        ? this.currentMood.keyInt * 0.45
        : inEpilogue
          ? this.currentMood.keyInt * 0.88
          : this.currentMood.keyInt;
      this.keyLight.intensity += (targetKeyInt - this.keyLight.intensity) * Math.min(1, dt * 3.5);

      const targetFogDensity = inEpilogue ? 0.024 : this.currentMood.fogDensity;
      if (this.scene.fog instanceof THREE.FogExp2) {
        this.scene.fog.density += (targetFogDensity - this.scene.fog.density) * Math.min(1, dt * 2.5);
      }
    }

    // 4. Update Request Boxes, Target Resonance, Swaying Curtains, Tyndall Shafts & Dynamic Doors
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
        curtain.rotation.z = Math.sin(time * 0.85 + phase) * 0.065;
        curtain.rotation.x = Math.cos(time * 0.62 + phase * 1.15) * 0.048;
      }
      for (const sm of this.arch.sunbeamMats) {
        sm.uniforms.uTime.value = time;
      }
      for (const em of this.arch.animatedEmbers) {
        em.uniforms.uTime.value = time;
      }

      const burstR = this.config.LIGHT_BURST_RADIUS;

      for (const box of level.boxes) {
        const bv = this.arch.boxVisuals.get(box.id);
        if (!bv) continue;
        const waiting = box.state === 'waiting';
        bv.group.visible = waiting;
        bv.trailLine.visible = waiting || box.state === 'carried';
        bv.group.position.set(box.pos.x * s, 0, box.pos.y * s);
        bv.dashedRing.rotation.y = time * 0.22;

        // Resonate cool dashed wireframe gently warm if player charges Light within push/reject reach
        const inPushReach = waiting && dist(player.pos, box.pos) <= burstR;
        const chargeRes = inPushReach ? player.lightCharge : 0;
        bv.dashedRing.scale.setScalar(1 + chargeRes * 0.14);
        bv.wireMat.color.setHex(chargeRes > 0.05 ? 0xffe0a0 : 0xd4e2f2);

        bv.dropMarker.visible = waiting || box.state === 'carried';
        const targetBeacon =
          box.state === 'carried' ? 0.28 + 0.10 * Math.sin(time * 3.4) : 0.06;
        bv.dropBeaconMat.opacity += (targetBeacon - bv.dropBeaconMat.opacity) * Math.min(1, dt * 6);
      }

      for (const node of level.nodes) {
        const nv = this.arch.nodeVisuals.get(node.id);
        if (!nv) continue;
        const pulse = 0.84 + 0.16 * Math.sin(time * 2.2);
        const inReach = dist(player.pos, node.pos) <= Math.max(node.radius, burstR);
        const resonance = inReach && player.lightCharge > 0.02 ? player.lightCharge : 0;

        nv.ringMesh.scale.setScalar(1 + resonance * 0.16);
        nv.ringMat.opacity =
          node.active && !node.completed && !inFinaleCinema
            ? Math.min(0.88, 0.36 * pulse + resonance * 0.44)
            : 0.0;

        if (node.kind === 'tutorial_lamp') {
          const targetEmissive = node.completed
            ? 2.85
            : 0.72 + 0.20 * pulse + resonance * 1.35;
          nv.coreMat.emissiveIntensity +=
            (targetEmissive - nv.coreMat.emissiveIntensity) * Math.min(1, dt * 5.5);
          if (nv.pointLight) {
            const targetInt = node.completed ? 5.2 : 1.45 * pulse + resonance * 2.1;
            nv.pointLight.intensity += (targetInt - nv.pointLight.intensity) * Math.min(1, dt * 5);
          }
        } else if (node.kind === 'act_exit_door') {
          nv.coreMat.emissiveIntensity = node.active ? 2.1 * pulse : 0.0;
          if (nv.pointLight) nv.pointLight.intensity = node.active ? 3.8 : 0;
          if (nv.doorPivot) {
            const targetRot = node.active ? -Math.PI * 0.46 : 0;
            nv.doorPivot.rotation.y += (targetRot - nv.doorPivot.rotation.y) * Math.min(1, dt * 4.5);
          }
          if (nv.doorSpillMat) {
            const targetSpill = node.active ? 0.76 * pulse : 0.0;
            nv.doorSpillMat.opacity += (targetSpill - nv.doorSpillMat.opacity) * Math.min(1, dt * 5.0);
          }
        } else if (
          node.kind === 'act4_final_door' &&
          act4.phase === 'final_window' &&
          act4.doorInhalePulse > 0
        ) {
          nv.ringMat.opacity = 0.26 * act4.doorInhalePulse + resonance * 0.45;
        }
      }

      // 5. Update Dynamic Doors
      const door = this.arch.dynamicDoor;
      if (door) {
        if (door.kind === 'narrowing_opportunity' && door.leafB && door.slitGlow && door.slitLight) {
          const halfGap = door.baseWidthM * 0.46 * act3.doorOpenFraction;
          const leafHalfW = door.baseWidthM * 0.25;
          door.leafA.position.z = -(halfGap + leafHalfW);
          door.leafB.position.z = halfGap + leafHalfW;
          door.slitGlow.scale.y = Math.max(0.01, act3.doorOpenFraction);
          (door.slitGlow.material as THREE.MeshBasicMaterial).opacity =
            act3.doorOpenFraction <= 0.005 ? 0 : 0.14 + 0.80 * act3.doorOpenFraction;
          if (door.slitBeam) {
            door.slitBeam.visible = act3.doorOpenFraction > 0.02;
            door.slitBeam.scale.x = Math.max(0.05, act3.doorOpenFraction);
          }
          door.slitLight.intensity = 5.4 * act3.doorOpenFraction;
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
              const targetEmissive = act4.phase === 'revealing_cracks' ? 3.5 : 2.1;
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
                ? 0.56 * crackFrac
                : act4.phase === 'opening_door' || act4.phase === 'walking_through'
                  ? 0.78 * Math.max(crackFrac, act4.doorOpenProgress)
                  : 0;
            door.bottomCrackGlow.opacity +=
              (targetGlow - door.bottomCrackGlow.opacity) * Math.min(1, dt * 6.0);
          }

          // Double-leaf monumental gate parts symmetrically outward (narrow sliver vs wide majestic opening!)
          const targetAngle =
            act4.doorMode === 'full'
              ? Math.PI * 0.48 * act4.doorOpenProgress
              : act4.doorMode === 'narrow'
                ? Math.PI * 0.125 * act4.doorOpenProgress
                : 0;
          door.leafA.rotation.y = -targetAngle;
          if (door.leafB) {
            door.leafB.rotation.y = targetAngle;
          }

          if (door.doorFrontLight) {
            const targetFront = act4.phase === 'revealing_cracks' ? 2.15 : 2.65;
            door.doorFrontLight.intensity +=
              (targetFront - door.doorFrontLight.intensity) * Math.min(1, dt * 4.0);
          }

          if (door.slitLight) {
            door.slitLight.intensity =
              act4.phase === 'revealing_cracks'
                ? 1.5 * Math.min(1, act4.revealedCrackIndices.length / 4)
                : act4.phase === 'opening_door' ||
                    act4.phase === 'walking_through' ||
                    act4.phase === 'epilogue_corridor'
                  ? (act4.doorMode === 'full' ? 4.4 : 2.1) * act4.doorOpenProgress
                  : 0;
          }
        }
      }

      // Gently drifting dust motes caught in twilight light shafts
      const posAttr = this.arch.dustPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < posAttr.count; i++) {
        const y = posAttr.getY(i) + Math.sin(time * 0.38 + i * 1.1) * dt * 0.028;
        const x = posAttr.getX(i) + Math.cos(time * 0.26 + i * 0.7) * dt * 0.022;
        posAttr.setXYZ(i, x, y > 3.4 ? 0.28 : y < 0.15 ? 3.1 : y, posAttr.getZ(i));
      }
      posAttr.needsUpdate = true;
    }

    // 6. Cinematic 3/4 Elevated Architectural Camera + Stealth Cocoon Dip + trauma^2 Shake
    const inFreeFollow = !params.cameraFocusOverride && !params.cameraZoomOverride;
    const stealthDip = inFreeFollow && player.stealthed ? 1.0 : 0.0;

    // Gentle forward velocity look-ahead in free follow so paths ahead read effortlessly
    const leadX = inFreeFollow ? THREE.MathUtils.clamp(player.vel.x * 0.0014, -0.35, 0.35) : 0;
    const leadZ = inFreeFollow ? THREE.MathUtils.clamp(player.vel.y * 0.0014, -0.35, 0.35) : 0;

    const focusX = (params.cameraFocusOverride?.x ?? player.pos.x) * s + leadX;
    const focusZ = (params.cameraFocusOverride?.y ?? player.pos.y) * s + leadZ;
    const baseTargetY = params.cameraTargetY ?? (0.92 - stealthDip * 0.18);
    const desiredTarget = new THREE.Vector3(focusX, baseTargetY, focusZ);
    this.cameraTarget.lerp(desiredTarget, Math.min(1, dt * 4.6));

    const offY = (params.cameraZoomOverride?.y ?? level.cameraOffset.y) - stealthDip * 0.50;
    const offZ = (params.cameraZoomOverride?.z ?? level.cameraOffset.z) - stealthDip * 0.44;
    this.currentCamOffset.lerp(new THREE.Vector3(0, offY, offZ), Math.min(1, dt * 3.4));

    const shake = params.trauma * params.trauma * 0.20 * settings.shakeScale;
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

    this.rimLight.position.set(
      this.cameraTarget.x + this.rimOffset.x,
      this.rimOffset.y,
      this.cameraTarget.z + this.rimOffset.z
    );
    this.rimLight.target.position.copy(this.cameraTarget);
    this.rimLight.target.updateMatrixWorld();

    // 7. Update Silver-Gelatin Post-Processing Uniforms
    const targetStealth = player.stealthed ? 1 : 0;
    this.stealthTintSmooth += (targetStealth - this.stealthTintSmooth) * Math.min(1, dt * 10);

    const targetChargeTension =
      player.chargingLight || player.sputterPhase === 'rising' || player.sputterPhase === 'crackling'
        ? Math.min(1, 0.32 + player.lightCharge * 0.68)
        : 0;
    this.chargeTensionSmooth +=
      (targetChargeTension - this.chargeTensionSmooth) * Math.min(1, dt * 8.5);

    const targetRed =
      !player.stealthed && player.gazeCount > 0
        ? Math.min(1, 0.42 + player.gazeCount * 0.24 + player.lightCharge * 0.24)
        : player.rejectStaggerTimer > 0
          ? 0.82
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

  /**
   * Builds a multi-layered 3D volumetric crimson spotlight fog geometry:
   * 1) Upper slanted spotlight canopy fanning from observer eye height to clipped ground perimeter
   * 2) Left & right vertical theatrical side curtains
   * 3) Two internal volumetric mid-air haze fins so the cone feels truly three-dimensional from 3/4 view!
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
    const finIndices = [Math.floor(count * 0.34), Math.floor(count * 0.66)];
    const totalTris = triCount + 2 + finIndices.length;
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
      positions[pBase + 4] = 0.04;
      positions[pBase + 5] = a.y * s;

      positions[pBase + 6] = b.x * s;
      positions[pBase + 7] = 0.04;
      positions[pBase + 8] = b.y * s;

      uvs[uBase] = 0.5;
      uvs[uBase + 1] = 0.0;
      uvs[uBase + 2] = i / triCount;
      uvs[uBase + 3] = 1.0;
      uvs[uBase + 4] = (i + 1) / triCount;
      uvs[uBase + 5] = 1.0;
    }

    const curtainVerts = [
      polygon[0],
      polygon[count - 1],
      ...finIndices.map((idx) => polygon[Math.max(0, Math.min(count - 1, idx))]),
    ];
    for (let k = 0; k < curtainVerts.length; k++) {
      const v = curtainVerts[k];
      const ti = triCount + k;
      const pBase = ti * 9;
      const uBase = ti * 6;

      positions[pBase] = ox;
      positions[pBase + 1] = eyeY;
      positions[pBase + 2] = oz;

      positions[pBase + 3] = ox;
      positions[pBase + 4] = 0.04;
      positions[pBase + 5] = oz;

      positions[pBase + 6] = v.x * s;
      positions[pBase + 7] = 0.04;
      positions[pBase + 8] = v.y * s;

      uvs[uBase] = 0.25 + k * 0.15;
      uvs[uBase + 1] = 0.0;
      uvs[uBase + 2] = 0.25 + k * 0.15;
      uvs[uBase + 3] = 0.30;
      uvs[uBase + 4] = 0.85;
      uvs[uBase + 5] = 1.0;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  }
}
