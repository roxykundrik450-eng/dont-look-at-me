import * as THREE from 'three';
import type { NPCKind } from '../core/types';
import {
  applyRimLighting,
  createBurstWaveMaterial,
  createDiegeticChargeArcMaterial,
  createEmberHaloMaterial,
  createWarmRippleMaterial,
} from './Shaders';

let cachedSoftShadowTex: THREE.CanvasTexture | null = null;
function getSoftShadowTexture(): THREE.CanvasTexture {
  if (cachedSoftShadowTex) return cachedSoftShadowTex;
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
    grad.addColorStop(0.0, 'rgba(6, 8, 12, 0.72)');
    grad.addColorStop(0.45, 'rgba(6, 8, 12, 0.36)');
    grad.addColorStop(0.78, 'rgba(6, 8, 12, 0.08)');
    grad.addColorStop(1.0, 'rgba(6, 8, 12, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  cachedSoftShadowTex = new THREE.CanvasTexture(canvas);
  cachedSoftShadowTex.colorSpace = THREE.SRGBColorSpace;
  cachedSoftShadowTex.userData = { shared: true };
  return cachedSoftShadowTex;
}

/**
 * Builds a gracefully tapered overcoat / hoodie torso silhouette using LatheGeometry
 * instead of a stiff cylinder — gives INSIDE / Kentucky Route Zero sculptural flow.
 */
function createDrapedCoatGeometry(heightM: number, longCoat: boolean): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = longCoat
    ? [
        new THREE.Vector2(0.0, -0.14 * heightM),
        new THREE.Vector2(0.225, -0.14 * heightM), // flared midi overcoat hem
        new THREE.Vector2(0.205, 0.08 * heightM),
        new THREE.Vector2(0.168, 0.28 * heightM), // tapered waist
        new THREE.Vector2(0.185, 0.46 * heightM), // chest
        new THREE.Vector2(0.165, 0.58 * heightM), // sloping shoulders
        new THREE.Vector2(0.082, 0.63 * heightM), // tailored collar base
        new THREE.Vector2(0.0, 0.63 * heightM),
      ]
    : [
        new THREE.Vector2(0.0, -0.02 * heightM),
        new THREE.Vector2(0.202, -0.02 * heightM), // relaxed hoodie/jacket hem
        new THREE.Vector2(0.194, 0.14 * heightM),
        new THREE.Vector2(0.178, 0.34 * heightM),
        new THREE.Vector2(0.192, 0.50 * heightM), // upper chest
        new THREE.Vector2(0.168, 0.59 * heightM), // natural shoulder slope
        new THREE.Vector2(0.088, 0.63 * heightM),
        new THREE.Vector2(0.0, 0.63 * heightM),
      ];
  return new THREE.LatheGeometry(pts, 18);
}

/**
 * Sculpted Monochrome Chiaroscuro 3D Student Silhouette Rig (INSIDE × Kentucky Route Zero):
 * - Slender poetic proportions, LatheGeometry draped coats/hoodies, subtle Fresnel silver rim-light
 * - Anonymous faceless heads with expressive hair silhouettes (swaying bob for TA)
 * - Tactile posture language: hunched stealth cocoon shrinking into shadow, tenderly cupped candle-ember
 *   with lifted chin during Light Charge, heavy box lean, involuntary glance toward TA, Captain's shiver
 */
export class CharacterRig {
  public readonly group = new THREE.Group();
  private readonly bodyGroup = new THREE.Group();
  private readonly upperBody = new THREE.Group();
  private readonly headGroup = new THREE.Group();
  private readonly leftLegPivot = new THREE.Group();
  private readonly rightLegPivot = new THREE.Group();
  private readonly leftArmPivot = new THREE.Group();
  private readonly rightArmPivot = new THREE.Group();
  private readonly taHairPivot: THREE.Group | null = null;

  private readonly fadeMaterials: THREE.MeshStandardMaterial[] = [];
  private readonly chestOrb: THREE.Mesh | null = null;
  private readonly chestMat: THREE.MeshStandardMaterial | null = null;
  private readonly chestHalo: THREE.Mesh | null = null;
  private readonly chestHaloMat: THREE.ShaderMaterial | null = null;
  private readonly chestLight: THREE.PointLight | null = null;
  private readonly ripplePlane: THREE.Mesh | null = null;
  private readonly rippleMat: THREE.ShaderMaterial | null = null;
  private readonly chargeArcMat: THREE.ShaderMaterial | null = null;
  private readonly burstWaveMat: THREE.ShaderMaterial | null = null;
  private readonly chargeMotes: THREE.Mesh[] = [];
  private readonly alertGlint: THREE.Mesh | null = null;
  private readonly carriedBoxGroup: THREE.Group | null = null;

  private walkCycle = 0;
  private currentScale = 1.0;

  constructor(
    kind: 'player' | NPCKind,
    options: { holdingPhone?: boolean; cuppingLight?: boolean } = {}
  ) {
    this.group.add(this.bodyGroup);

    const crowdVariant = Math.floor(Math.random() * 4);
    const palette: Record<
      'player' | NPCKind,
      {
        coat: number;
        pants: number;
        hair: number;
        skin: number;
        accent: number;
        rimColor: number;
        rimStrength: number;
        height: number;
        longCoat?: boolean;
        hasHood?: boolean;
        hasBackpack?: boolean;
        hasTote?: boolean;
      }
    > = {
      player: {
        coat: 0x2c3340, // deep charcoal-slate campus hoodie-coat
        pants: 0x171b24,
        hair: 0x13161d,
        skin: 0x9ca5b4, // understated matte porcelain-ash (never stark white peg!)
        accent: 0x454f62,
        rimColor: 0xd0e2f6,
        rimStrength: 0.34,
        height: 1.0,
        hasHood: true,
        hasBackpack: true,
      },
      ta: {
        coat: 0xaeb8c8, // luminous dove-silver tailored long wool coat (stands out crisply without clipping white!)
        pants: 0x282f3b,
        hair: 0x171a22,
        skin: 0xbac3d2,
        accent: 0x7c879a,
        rimColor: 0xe2eefc,
        rimStrength: 0.28,
        height: 1.02,
        longCoat: true,
        hasTote: true,
      },
      roommate: {
        coat: 0x4a5364, // approachable soft ash-slate hoodie
        pants: 0x1e232d,
        hair: 0x161922,
        skin: 0x9aa3b2,
        accent: 0x626d82,
        rimColor: 0xc2d4ea,
        rimStrength: 0.30,
        height: 0.98,
        hasHood: true,
      },
      captain: {
        coat: 0x353d4c, // structured dark slate jacket
        pants: 0x191e27,
        hair: 0x14171f,
        skin: 0x98a2b0,
        accent: 0x556074,
        rimColor: 0xc4d6ec,
        rimStrength: 0.32,
        height: 1.08,
      },
      teacher: {
        coat: 0x3f4756,
        pants: 0x1b2029,
        hair: 0x2c323d,
        skin: 0x9ca6b4,
        accent: 0x646f82,
        rimColor: 0xc4d6ea,
        rimStrength: 0.30,
        height: 1.06,
        longCoat: true,
      },
      crowd: {
        coat: [0x2a303c, 0x353c4b, 0x404859, 0x303745][crowdVariant],
        pants: 0x181c25,
        hair: 0x151820,
        skin: 0x96a0ae,
        accent: 0x4b5466,
        rimColor: 0xb6c8de,
        rimStrength: 0.26,
        height: 0.96 + (crowdVariant - 1.5) * 0.03,
        longCoat: crowdVariant === 2,
      },
    };

    const spec = palette[kind];
    const h = spec.height;

    const makeMat = (color: number, roughness = 0.78, rimBoost = 1.0) => {
      const m = new THREE.MeshStandardMaterial({
        color,
        roughness,
        metalness: 0.04,
        envMapIntensity: 0.7,
        transparent: true,
        opacity: 1.0,
      });
      applyRimLighting(m, {
        color: spec.rimColor,
        power: 2.8,
        strength: spec.rimStrength * rimBoost,
      });
      this.fadeMaterials.push(m);
      return m;
    };

    const coatMat = makeMat(spec.coat, 0.76, 1.0);
    const accentMat = makeMat(spec.accent, 0.80, 0.85);
    const pantsMat = makeMat(spec.pants, 0.86, 0.65);
    const shoeMat = makeMat(0x11141a, 0.64, 0.5);
    const skinMat = makeMat(spec.skin, 0.68, 0.75);
    const hairMat = makeMat(spec.hair, 0.72, 1.1);

    // --- Slender Articulated Legs ---
    const hipY = 0.80 * h;
    this.leftLegPivot.position.set(-0.088, hipY, 0);
    this.rightLegPivot.position.set(0.088, hipY, 0);
    this.bodyGroup.add(this.leftLegPivot, this.rightLegPivot);

    const legGeo = new THREE.CylinderGeometry(0.066, 0.048, 0.72 * h, 10);
    const shoeGeo = new THREE.CapsuleGeometry(0.042, 0.115, 5, 8);
    shoeGeo.rotateX(Math.PI / 2);

    for (const pivot of [this.leftLegPivot, this.rightLegPivot]) {
      const leg = new THREE.Mesh(legGeo, pantsMat);
      leg.position.y = -0.37 * h;
      leg.castShadow = true;
      leg.receiveShadow = true;
      pivot.add(leg);

      const shoe = new THREE.Mesh(shoeGeo, shoeMat);
      shoe.position.set(0, -0.755 * h, 0.036);
      shoe.scale.set(1.05, 0.76, 1.0);
      shoe.castShadow = true;
      pivot.add(shoe);
    }

    // --- Draped Upper Body (LatheGeometry Coat / Hoodie) ---
    this.upperBody.position.set(0, hipY, 0);
    this.bodyGroup.add(this.upperBody);

    const torsoGeo = createDrapedCoatGeometry(h, Boolean(spec.longCoat));
    const torso = new THREE.Mesh(torsoGeo, coatMat);
    torso.scale.set(1.06, 1.0, 0.84); // subtle human oval torso cross-section!
    torso.castShadow = true;
    torso.receiveShadow = true;
    this.upperBody.add(torso);

    // Natural sloping shoulder yoke
    const shoulderGeo = new THREE.CapsuleGeometry(0.084, 0.25, 6, 12);
    shoulderGeo.rotateZ(Math.PI / 2);
    const shoulders = new THREE.Mesh(shoulderGeo, coatMat);
    shoulders.position.set(0, 0.565 * h, 0);
    shoulders.scale.set(1.0, 0.86, 0.88);
    shoulders.castShadow = true;
    this.upperBody.add(shoulders);

    // Sculpted collar or resting hoodie fold behind neck
    if (spec.hasHood) {
      const hoodFold = new THREE.Mesh(
        new THREE.TorusGeometry(0.112, 0.042, 8, 18, Math.PI * 1.45),
        accentMat
      );
      hoodFold.rotation.x = Math.PI * 0.56;
      hoodFold.rotation.z = Math.PI * 0.78;
      hoodFold.position.set(0, 0.615 * h, -0.045);
      hoodFold.castShadow = true;
      this.upperBody.add(hoodFold);
    } else {
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.118, 0.085, 14), accentMat);
      collar.position.set(0, 0.625 * h, -0.01);
      collar.castShadow = true;
      this.upperBody.add(collar);
    }

    // Subtle contoured daypack for Protagonist
    if (spec.hasBackpack) {
      const pack = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.18 * h, 6, 12), accentMat);
      pack.scale.set(1.12, 1.0, 0.62);
      pack.position.set(0, 0.36 * h, -0.175);
      pack.rotation.x = 0.06;
      pack.castShadow = true;
      this.upperBody.add(pack);
    }

    // Subtle draped canvas tote bag for TA
    if (spec.hasTote) {
      const toteBody = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.30 * h, 0.25), accentMat);
      toteBody.position.set(0.225, 0.12 * h, 0.01);
      toteBody.rotation.z = -0.06;
      toteBody.castShadow = true;
      const strap = new THREE.Mesh(
        new THREE.TorusGeometry(0.11, 0.012, 6, 14, Math.PI),
        accentMat
      );
      strap.position.set(0.21, 0.31 * h, 0.01);
      strap.rotation.y = Math.PI / 2;
      this.upperBody.add(toteBody, strap);
    }

    // --- Tapered Slender Arms + Refined Hand Silhouettes ---
    const armY = 0.56 * h;
    this.leftArmPivot.position.set(-0.21, armY, 0);
    this.rightArmPivot.position.set(0.21, armY, 0);
    this.upperBody.add(this.leftArmPivot, this.rightArmPivot);

    const sleeveGeo = new THREE.CylinderGeometry(0.056, 0.042, 0.48 * h, 10);
    const handGeo = new THREE.CapsuleGeometry(0.030, 0.055, 5, 8);
    for (const armPivot of [this.leftArmPivot, this.rightArmPivot]) {
      const sleeve = new THREE.Mesh(sleeveGeo, coatMat);
      sleeve.position.y = -0.24 * h;
      sleeve.castShadow = true;
      armPivot.add(sleeve);

      const hand = new THREE.Mesh(handGeo, skinMat);
      hand.position.y = -0.50 * h;
      hand.scale.set(0.85, 1.0, 1.15);
      armPivot.add(hand);
    }

    // --- Seamless Nestled Neck, Anonymous Ovoid Head & Sculpted Hair ---
    this.headGroup.position.set(0, 0.625 * h, 0.012);
    this.upperBody.add(this.headGroup);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.050, 0.064, 0.095, 10), coatMat);
    neck.position.y = 0.035;
    this.headGroup.add(neck);

    const upperNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.050, 0.055, 10), skinMat);
    upperNeck.position.y = 0.085;
    this.headGroup.add(upperNeck);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.130, 18, 16), skinMat);
    head.position.set(0, 0.185, 0.01);
    head.scale.set(0.88, 1.08, 0.94); // slender refined head proportions
    head.castShadow = true;
    this.headGroup.add(head);

    const hairCrown = new THREE.Mesh(
      new THREE.SphereGeometry(0.141, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.68),
      hairMat
    );
    hairCrown.position.set(0, 0.200, -0.008);
    hairCrown.scale.set(0.92, 1.08, 0.98);
    hairCrown.rotation.x = -0.26;
    hairCrown.castShadow = true;
    this.headGroup.add(hairCrown);

    if (kind === 'ta') {
      // Graceful shoulder-length bob hair silhouette that subtly sways as TA walks
      this.taHairPivot = new THREE.Group();
      this.taHairPivot.position.set(0, 0.20, -0.02);
      const bobShell = new THREE.Mesh(
        new THREE.CylinderGeometry(0.125, 0.148, 0.24, 14, 1, false, Math.PI * 0.42, Math.PI * 1.16),
        hairMat
      );
      bobShell.position.set(0, -0.09, -0.015);
      bobShell.castShadow = true;
      this.taHairPivot.add(bobShell);
      this.headGroup.add(this.taHairPivot);
    }

    // Grounded soft radial AO contact shadow decal under feet
    const shadowDisc = new THREE.Mesh(
      new THREE.PlaneGeometry(0.92, 0.92),
      new THREE.MeshBasicMaterial({
        map: getSoftShadowTexture(),
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
      })
    );
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = 0.012;
    this.group.add(shadowDisc);

    // --- Shielded Warm Amber Candle-Ember (Protagonist & Captain Stairwell) ---
    if (kind === 'player' || options.cuppingLight) {
      this.chestMat = new THREE.MeshStandardMaterial({
        color: 0xfff5db,
        emissive: new THREE.Color(0xffbe54),
        emissiveIntensity: kind === 'player' ? 2.6 : 1.3,
        roughness: 0.16,
      });
      this.chestOrb = new THREE.Mesh(
        new THREE.SphereGeometry(kind === 'player' ? 0.068 : 0.048, 14, 12),
        this.chestMat
      );
      this.chestOrb.scale.set(0.92, 1.14, 0.92); // subtle teardrop candle-flame silhouette
      this.chestOrb.position.set(0, 0.37 * h, 0.21);
      this.upperBody.add(this.chestOrb);

      // Soft volumetric halo aura surrounding the candle-ember
      this.chestHaloMat = createEmberHaloMaterial(0xffc264, kind === 'player' ? 0.56 : 0.32);
      this.chestHalo = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.76), this.chestHaloMat);
      this.chestHalo.position.set(0, 0.37 * h, 0.23);
      this.upperBody.add(this.chestHalo);

      this.chestLight = new THREE.PointLight(0xffcb72, kind === 'player' ? 3.8 : 1.4, 8.2, 1.55);
      this.chestLight.position.set(0, 0.48 * h, 0.28);
      this.upperBody.add(this.chestLight);
    }

    if (kind === 'player') {
      // Exact 4.84m diameter = 2 * LIGHT_BURST_RADIUS (145px / 60 = 2.417m)
      this.rippleMat = createWarmRippleMaterial();
      const planeGeo = new THREE.PlaneGeometry(4.84, 4.84);
      planeGeo.rotateX(-Math.PI / 2);
      this.ripplePlane = new THREE.Mesh(planeGeo, this.rippleMat);
      this.ripplePlane.position.y = 0.032;
      this.group.add(this.ripplePlane);

      this.chargeArcMat = createDiegeticChargeArcMaterial();
      const arcGeo = new THREE.PlaneGeometry(1.85, 1.85);
      arcGeo.rotateX(-Math.PI / 2);
      const arcMesh = new THREE.Mesh(arcGeo, this.chargeArcMat);
      arcMesh.position.y = 0.046;
      this.group.add(arcMesh);

      this.burstWaveMat = createBurstWaveMaterial();
      const burstGeo = new THREE.PlaneGeometry(4.84, 4.84);
      burstGeo.rotateX(-Math.PI / 2);
      const burstMesh = new THREE.Mesh(burstGeo, this.burstWaveMat);
      burstMesh.position.y = 0.056;
      this.group.add(burstMesh);

      const moteGeo = new THREE.SphereGeometry(0.026, 6, 6);
      const moteMat = new THREE.MeshBasicMaterial({
        color: 0xffe6aa,
        transparent: true,
        opacity: 0.88,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      for (let i = 0; i < 18; i++) {
        const m = new THREE.Mesh(moteGeo, moteMat);
        m.visible = false;
        m.userData = {
          angle: (i / 18) * Math.PI * 2,
          phase: (i * 0.37) % 1,
          heightOff: 0.35 + (i % 5) * 0.24,
        };
        this.group.add(m);
        this.chargeMotes.push(m);
      }
    }

    // Restrained, tense crimson eye-glint slit when an NPC snaps gaze onto protagonist
    if (kind === 'crowd' || kind === 'teacher' || kind === 'roommate') {
      const glintGeo = new THREE.PlaneGeometry(0.085, 0.28);
      const glintMat = new THREE.MeshBasicMaterial({
        color: 0xff2c38,
        transparent: true,
        opacity: 0.88,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      this.alertGlint = new THREE.Mesh(glintGeo, glintMat);
      this.alertGlint.position.set(0, 2.02 * h, 0);
      this.alertGlint.visible = false;
      this.group.add(this.alertGlint);
    }

    if (kind === 'player' || kind === 'roommate') {
      // Cool-slate dashed archive parcel matching D-015 Request Box
      this.carriedBoxGroup = new THREE.Group();
      const parcel = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.33, 0.36),
        new THREE.MeshStandardMaterial({ color: 0x8090a4, roughness: 0.74 })
      );
      parcel.castShadow = true;
      const tape = new THREE.Mesh(
        new THREE.BoxGeometry(0.425, 0.05, 0.365),
        new THREE.MeshStandardMaterial({ color: 0x5c6878, roughness: 0.82 })
      );
      const wire = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(0.44, 0.35, 0.38)),
        new THREE.LineDashedMaterial({ color: 0xd4e2f2, dashSize: 0.06, gapSize: 0.045 })
      );
      wire.computeLineDistances();
      this.carriedBoxGroup.add(parcel, tape, wire);
      this.carriedBoxGroup.position.set(0, 0.26 * h, 0.36);
      this.carriedBoxGroup.visible = false;
      this.upperBody.add(this.carriedBoxGroup);
    }

    // TA quietly looking down at softly glowing monochrome-cool smartphone in Act 2 (D-008)
    if (options.holdingPhone) {
      const phone = new THREE.Mesh(
        new THREE.BoxGeometry(0.095, 0.016, 0.165),
        new THREE.MeshStandardMaterial({
          color: 0xdbe7f8,
          emissive: new THREE.Color(0x9ab8e4),
          emissiveIntensity: 1.05,
          roughness: 0.24,
        })
      );
      phone.position.set(0, 0.31 * h, 0.32);
      phone.rotation.x = 0.44;
      this.upperBody.add(phone);

      const phoneGlow = new THREE.PointLight(0xb2ccf0, 0.62, 2.6, 1.8);
      phoneGlow.position.set(0, 0.45 * h, 0.35);
      this.upperBody.add(phoneGlow);

      this.leftArmPivot.rotation.set(-0.78, 0, 0.22);
      this.rightArmPivot.rotation.set(-0.78, 0, -0.22);
      this.headGroup.rotation.x = 0.42;
      this.upperBody.rotation.x = 0.08;
    }

    if (options.cuppingLight) {
      this.leftArmPivot.rotation.set(-0.88, 0, 0.34);
      this.rightArmPivot.rotation.set(-0.88, 0, -0.34);
      this.headGroup.rotation.x = 0.38;
      this.upperBody.rotation.x = 0.24;
    }
  }

  public updatePlayer(params: {
    x: number;
    z: number;
    facing: number;
    speed: number;
    stealthed: boolean;
    lightPower: number;
    lightCharge: number;
    burstFlash: number;
    taLeakPulse: number;
    taStutterFlash: number;
    gazeCount: number;
    exposureFrac: number;
    stealthDeflect: number;
    sputterPhase: 'idle' | 'rising' | 'crackling' | 'extinguished';
    carryingBox: boolean;
    carryingHeavy: boolean;
    squeezingGap: boolean;
    glanceWorldAngle?: number | null;
    colorblind: boolean;
    time: number;
    dt: number;
  }): void {
    this.group.position.set(params.x, 0, params.z);

    let targetRotY = Math.PI / 2 - params.facing;
    if (params.squeezingGap) {
      targetRotY += Math.PI * 0.42;
    }
    this.bodyGroup.rotation.y = targetRotY;

    const moving = params.speed > 10;
    if (moving) {
      this.walkCycle +=
        params.dt * (params.squeezingGap ? 4.2 : Math.min(10.2, params.speed * 0.043));
    }
    const swing = moving ? Math.sin(this.walkCycle) * (params.squeezingGap ? 0.18 : 0.44) : 0;
    const strideBob = moving
      ? Math.abs(Math.sin(this.walkCycle)) * (params.stealthed ? 0.015 : 0.040)
      : Math.sin(params.time * 1.9) * 0.008; // delicate living idle breath
    this.leftLegPivot.rotation.x = swing;
    this.rightLegPivot.rotation.x = -swing;

    // Expressive Stealth cocoon: hunches shoulders, bows head deeply into collar, melts into translucent gray shadow
    const stealthBlend = params.stealthed && params.taStutterFlash < 0.4 ? 1 : 0;
    const targetOpacity = stealthBlend ? 0.42 : 1.0;
    for (const m of this.fadeMaterials) {
      m.opacity += (targetOpacity - m.opacity) * Math.min(1, params.dt * 12);
    }

    const targetScale = stealthBlend ? 0.91 : 1.0;
    this.currentScale += (targetScale - this.currentScale) * Math.min(1, params.dt * 10);
    this.bodyGroup.scale.set(this.currentScale, stealthBlend ? 0.89 : 1.0, this.currentScale);

    const isCharging =
      params.lightCharge > 0.04 ||
      params.sputterPhase === 'rising' ||
      params.sputterPhase === 'crackling';

    const targetTorsoPitch = stealthBlend
      ? 0.34
      : params.carryingBox
        ? params.carryingHeavy
          ? 0.18
          : 0.09
        : isCharging
          ? -0.07 * Math.max(0.35, params.lightCharge)
          : 0.03 + 0.016 * Math.sin(params.time * 1.7);
    this.upperBody.rotation.x += (targetTorsoPitch - this.upperBody.rotation.x) * Math.min(1, params.dt * 9.5);

    // Expressive chin pitch: bowed shyly in stealth, subtly lifted with fragile resolve when raising Light
    const targetHeadPitch = stealthBlend
      ? 0.52
      : isCharging
        ? -0.18 * Math.max(0.35, params.lightCharge)
        : params.gazeCount > 0 && !params.stealthed
          ? 0.24
          : 0.06;
    this.headGroup.rotation.x += (targetHeadPitch - this.headGroup.rotation.x) * Math.min(1, params.dt * 9.5);

    // Involuntary head glance toward TA during Act 2 post-sputter silence (D-008)
    let targetHeadYaw = 0;
    if (params.glanceWorldAngle !== undefined && params.glanceWorldAngle !== null) {
      const desiredY = Math.PI / 2 - params.glanceWorldAngle;
      let diff = desiredY - targetRotY;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      targetHeadYaw = Math.max(-0.88, Math.min(0.88, diff * 0.78));
    }
    this.headGroup.rotation.y += (targetHeadYaw - this.headGroup.rotation.y) * Math.min(1, params.dt * 6);

    if (params.carryingBox) {
      this.leftArmPivot.rotation.set(-0.92, 0, 0.20);
      this.rightArmPivot.rotation.set(-0.92, 0, -0.20);
    } else if (isCharging) {
      // Tenderly cups hands around chest candle-ember
      const lift = 0.62 + params.lightCharge * 0.38;
      this.leftArmPivot.rotation.set(-lift, 0, 0.38);
      this.rightArmPivot.rotation.set(-lift, 0, -0.38);
    } else if (stealthBlend) {
      // Arms hug torso tightly in protective inward stance
      this.leftArmPivot.rotation.set(-0.28 - swing * 0.18, 0, 0.26);
      this.rightArmPivot.rotation.set(-0.28 + swing * 0.18, 0, -0.26);
    } else {
      this.leftArmPivot.rotation.set(-swing * 0.62, 0, 0.06);
      this.rightArmPivot.rotation.set(swing * 0.62, 0, -0.06);
    }

    const tremorMag =
      (params.gazeCount > 0 && !params.stealthed ? 0.013 : 0) +
      (params.lightCharge > 0.05 && params.gazeCount > 0 ? 0.022 * params.lightCharge : 0) +
      (params.sputterPhase === 'crackling' ? 0.032 : params.sputterPhase === 'rising' ? 0.015 : 0);
    const tremorX = tremorMag > 0 ? (Math.random() - 0.5) * tremorMag * 2 : 0;
    const tremorZ = tremorMag > 0 ? (Math.random() - 0.5) * tremorMag * 2 : 0;
    const squeezeSway = params.squeezingGap && moving ? Math.sin(this.walkCycle * 1.5) * 0.07 : 0;

    this.bodyGroup.rotation.z = squeezeSway;
    this.bodyGroup.position.set(tremorX, strideBob, tremorZ);

    if (this.carriedBoxGroup) {
      this.carriedBoxGroup.visible = params.carryingBox;
      const bs = params.carryingHeavy ? 1.24 : 0.84;
      this.carriedBoxGroup.scale.setScalar(bs);
    }

    if (this.chestOrb && this.chestMat && this.chestLight) {
      const sputterFlicker =
        params.sputterPhase === 'crackling'
          ? Math.sin(params.time * 58) > 0
            ? 1.15
            : 0.06
          : params.sputterPhase === 'extinguished'
            ? 0.08
            : 1.0;
      const candlePulse = 0.94 + 0.06 * Math.sin(params.time * 3.1) + 0.02 * Math.sin(params.time * 7.3);
      const effectiveGlow =
        (params.lightPower * (stealthBlend ? 0.16 : 1.0) +
          params.lightCharge * 1.05 +
          params.burstFlash * 1.45 +
          params.taLeakPulse * 0.62) *
        sputterFlicker *
        candlePulse;

      const orbScale = Math.max(0.24, 0.36 + params.lightPower * 0.54 + params.lightCharge * 0.58);
      this.chestOrb.scale.set(orbScale * 0.92, orbScale * 1.16, orbScale * 0.92);
      this.chestMat.emissiveIntensity = Math.max(0.16, effectiveGlow * 2.6);
      this.chestLight.intensity = Math.max(0.18, effectiveGlow * 3.8);
      this.chestLight.distance = 4.2 + params.lightPower * 4.6 + params.lightCharge * 3.5 + params.burstFlash * 4.5;

      if (this.chestHalo && this.chestHaloMat) {
        this.chestHaloMat.uniforms.uTime.value = params.time;
        this.chestHaloMat.uniforms.uOpacity.value = Math.min(0.75, Math.max(0.06, effectiveGlow * 0.48));
        const hs = Math.max(0.35, 0.55 + params.lightPower * 0.65 + params.lightCharge * 0.72);
        this.chestHalo.scale.setScalar(hs);
      }
    }

    if (this.rippleMat) {
      this.rippleMat.uniforms.uTime.value = params.time;
      this.rippleMat.uniforms.uPower.value = params.lightPower;
      this.rippleMat.uniforms.uCharge.value = params.lightCharge;
      this.rippleMat.uniforms.uBurst.value = params.burstFlash;
      this.rippleMat.uniforms.uLeak.value = params.taLeakPulse;
      this.rippleMat.uniforms.uStealthed.value = stealthBlend;
      this.rippleMat.uniforms.uSputter.value = params.sputterPhase === 'crackling' ? 1.0 : 0.0;
      this.rippleMat.uniforms.uColorblind.value = params.colorblind ? 1.0 : 0.0;
    }

    if (this.chargeArcMat) {
      this.chargeArcMat.uniforms.uTime.value = params.time;
      this.chargeArcMat.uniforms.uCharge.value = params.lightCharge;
      this.chargeArcMat.uniforms.uGazeCount.value = params.gazeCount;
      this.chargeArcMat.uniforms.uExposure.value = params.exposureFrac;
      this.chargeArcMat.uniforms.uStealthed.value = stealthBlend;
      this.chargeArcMat.uniforms.uStealthDeflect.value = params.stealthDeflect;
      this.chargeArcMat.uniforms.uSputter.value = params.sputterPhase === 'crackling' ? 1.0 : 0.0;
    }

    if (this.burstWaveMat) {
      this.burstWaveMat.uniforms.uBurst.value = params.burstFlash;
    }

    const showMotes = params.lightCharge > 0.03;
    for (const m of this.chargeMotes) {
      m.visible = showMotes;
      if (!showMotes) continue;
      const baseAng = m.userData.angle as number;
      const phase = m.userData.phase as number;
      const heightOff = m.userData.heightOff as number;
      const scatter = params.gazeCount >= 2;
      const speedMul = scatter ? -2.4 : 1.35 + params.lightCharge * 1.4;
      const cycle = (((phase + params.time * speedMul) % 1) + 1) % 1;
      const r = scatter ? 0.25 + cycle * 1.35 : 1.42 * (1 - cycle) + 0.14;
      const ang = baseAng + params.time * (scatter ? 3.2 : 1.35) + cycle * 1.1;
      const y = 1.08 + (heightOff - 0.85) * (1 - cycle * 0.72);
      m.position.set(Math.cos(ang) * r, y, Math.sin(ang) * r);
      const sc = 0.45 + Math.sin(cycle * Math.PI) * (0.62 + params.lightCharge * 0.55);
      m.scale.setScalar(sc);
    }
  }

  public updateNPC(params: {
    x: number;
    z: number;
    facing: number;
    cuppingLight?: boolean;
    walking?: boolean;
    holdingBox?: boolean;
    snappedToPlayer?: boolean;
    time: number;
    dt?: number;
    hidden?: boolean;
  }): void {
    this.group.visible = !params.hidden;
    if (params.hidden) return;
    this.group.position.set(params.x, 0, params.z);
    this.bodyGroup.rotation.y = Math.PI / 2 - params.facing;

    if (this.alertGlint) {
      this.alertGlint.visible = Boolean(params.snappedToPlayer);
      if (params.snappedToPlayer) {
        const pulse = 0.86 + 0.24 * Math.sin(params.time * 14.0);
        this.alertGlint.scale.set(pulse, 0.9 + 0.3 * pulse, 1);
      }
    }

    if (params.walking) {
      this.walkCycle += (params.dt ?? 0.016) * 5.6;
      const swing = Math.sin(this.walkCycle) * 0.34;
      this.leftLegPivot.rotation.x = swing;
      this.rightLegPivot.rotation.x = -swing;
      this.bodyGroup.position.y = Math.abs(Math.sin(this.walkCycle)) * 0.028;
      if (!params.holdingBox) {
        this.leftArmPivot.rotation.set(-swing * 0.46, 0, 0.06);
        this.rightArmPivot.rotation.set(swing * 0.46, 0, -0.06);
      }
      if (this.taHairPivot) {
        this.taHairPivot.rotation.z = Math.sin(this.walkCycle) * 0.06;
        this.taHairPivot.rotation.x = 0.06 + Math.abs(Math.sin(this.walkCycle)) * 0.05;
      }
    } else {
      this.leftLegPivot.rotation.x *= 0.85;
      this.rightLegPivot.rotation.x *= 0.85;
      this.bodyGroup.position.y = Math.sin(params.time * 1.6 + params.x) * 0.006;
      if (this.taHairPivot) {
        this.taHairPivot.rotation.z = Math.sin(params.time * 0.9) * 0.025;
      }
    }

    if (params.holdingBox) {
      this.leftArmPivot.rotation.set(-0.92, 0, 0.20);
      this.rightArmPivot.rotation.set(-0.92, 0, -0.20);
      this.headGroup.rotation.x = 0.32;
      this.upperBody.rotation.x = 0.16;
      if (this.carriedBoxGroup) {
        this.carriedBoxGroup.visible = true;
        this.carriedBoxGroup.scale.setScalar(1.18);
      }
    } else if (this.carriedBoxGroup) {
      this.carriedBoxGroup.visible = false;
    }

    if (params.cuppingLight && this.chestMat && this.chestLight) {
      const shiver = Math.sin(params.time * 26) * 0.015;
      this.bodyGroup.position.x = shiver;
      this.upperBody.rotation.x = 0.24;
      const flicker = 0.62 + 0.38 * Math.sin(params.time * 18);
      this.chestMat.emissiveIntensity = 1.4 * flicker;
      this.chestLight.intensity = 1.45 * flicker;
      if (this.chestHaloMat) {
        this.chestHaloMat.uniforms.uTime.value = params.time;
        this.chestHaloMat.uniforms.uOpacity.value = 0.28 * flicker;
      }
    }
  }
}
