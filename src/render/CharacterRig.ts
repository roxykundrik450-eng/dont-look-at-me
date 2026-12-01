import * as THREE from 'three';
import type { NPCKind } from '../core/types';
import {
  createBurstWaveMaterial,
  createDiegeticChargeArcMaterial,
  createWarmRippleMaterial,
} from './Shaders';

/**
 * Articulated Stylized-Realistic 3D University Student Character Rig.
 * Replaces abstract chess-pawn cylinders with expressive human proportions:
 * - Articulated legs with smooth walk stride
 * - Autumn hoodie/jacket torso with collar, backpack/tote silhouette, and breathing
 * - Articulated arms that swing naturally, hug cardboard parcels, cradle chest light, or hold a glowing phone
 * - Sculpted head & stylized dark hair crown (anonymous/faceless per GDD, deeply human body language!)
 * - Diegetic 3D radial charge/exposure/stealth ground rings, converging charge motes, and expanding burst wave!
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

  private readonly fadeMaterials: THREE.MeshStandardMaterial[] = [];
  private readonly chestOrb: THREE.Mesh | null = null;
  private readonly chestMat: THREE.MeshStandardMaterial | null = null;
  private readonly chestLight: THREE.PointLight | null = null;
  private readonly ripplePlane: THREE.Mesh | null = null;
  private readonly rippleMat: THREE.ShaderMaterial | null = null;
  private readonly chargeArcMat: THREE.ShaderMaterial | null = null;
  private readonly burstWaveMat: THREE.ShaderMaterial | null = null;
  private readonly chargeMotes: THREE.Mesh[] = [];
  private readonly alertGlint: THREE.Mesh | null = null;
  private readonly carriedBoxGroup: THREE.Group | null = null;

  private walkCycle = 0;

  constructor(
    kind: 'player' | NPCKind,
    options: { holdingPhone?: boolean; cuppingLight?: boolean } = {}
  ) {
    this.group.add(this.bodyGroup);

    const palette: Record<
      'player' | NPCKind,
      {
        coat: number;
        pants: number;
        hair: number;
        skin: number;
        accent: number;
        height: number;
        hasBackpack?: boolean;
        hasTote?: boolean;
      }
    > = {
      player: {
        coat: 0x4e5b73, // muted slate-indigo university hoodie
        pants: 0x2b303d,
        hair: 0x1e1d24,
        skin: 0xe2c2a6,
        accent: 0x767c8a, // soft heather hood/backpack trim
        height: 1.0,
        hasBackpack: true,
      },
      ta: {
        coat: 0xc9beae, // warm cream-oatmeal autumn trench coat
        pants: 0x393d49,
        hair: 0x231e1f,
        skin: 0xe6c8ae,
        accent: 0x8f8273,
        height: 1.01,
        hasTote: true,
      },
      roommate: {
        coat: 0x526582, // soft dusty-denim hoodie
        pants: 0x2e3442,
        hair: 0x1f2026,
        skin: 0xdebc9f,
        accent: 0x3d4c63,
        height: 0.96,
      },
      captain: {
        coat: 0x4c5950, // structured muted olive-sage autumn jacket
        pants: 0x282c34,
        hair: 0x1b1c22,
        skin: 0xdab89b,
        accent: 0x67756a,
        height: 1.07,
      },
      teacher: {
        coat: 0x5e554e, // warm charcoal-tweed blazer
        pants: 0x2d2c32,
        hair: 0x38363a,
        skin: 0xdfc0a5,
        accent: 0x82766b,
        height: 1.06,
      },
      crowd: {
        coat: [0x6e605b, 0x556275, 0x706a5c, 0x56665f][Math.floor(Math.random() * 4)],
        pants: 0x2c303a,
        hair: 0x201f24,
        skin: 0xdfbe9f,
        accent: 0x454a54,
        height: 0.97 + (Math.random() - 0.5) * 0.05,
      },
    };

    const spec = palette[kind];
    const h = spec.height;

    const makeMat = (color: number, roughness = 0.82) => {
      const m = new THREE.MeshStandardMaterial({
        color,
        roughness,
        metalness: 0.04,
        transparent: true,
        opacity: 1.0,
      });
      this.fadeMaterials.push(m);
      return m;
    };

    const coatMat = makeMat(spec.coat, 0.84);
    const accentMat = makeMat(spec.accent, 0.88);
    const pantsMat = makeMat(spec.pants, 0.88);
    const shoeMat = makeMat(0x181a20, 0.72);
    const skinMat = makeMat(spec.skin, 0.68);
    const hairMat = makeMat(spec.hair, 0.78);

    // --- Articulated Legs ---
    const hipY = 0.76 * h;
    this.leftLegPivot.position.set(-0.095, hipY, 0);
    this.rightLegPivot.position.set(0.095, hipY, 0);
    this.bodyGroup.add(this.leftLegPivot, this.rightLegPivot);

    const legGeo = new THREE.CapsuleGeometry(0.068, 0.52 * h, 6, 10);
    const shoeGeo = new THREE.BoxGeometry(0.11, 0.08, 0.21);

    for (const pivot of [this.leftLegPivot, this.rightLegPivot]) {
      const leg = new THREE.Mesh(legGeo, pantsMat);
      leg.position.y = -0.34 * h;
      leg.castShadow = true;
      pivot.add(leg);

      const shoe = new THREE.Mesh(shoeGeo, shoeMat);
      shoe.position.set(0, -0.71 * h, 0.04);
      shoe.castShadow = true;
      pivot.add(shoe);
    }

    // --- Upper Body (hips -> torso -> shoulders -> collar/hood -> arms -> head) ---
    this.upperBody.position.set(0, hipY, 0);
    this.bodyGroup.add(this.upperBody);

    // Sculpted jacket torso
    const torsoGeo = new THREE.CylinderGeometry(0.175, 0.205, 0.62 * h, 14);
    const torso = new THREE.Mesh(torsoGeo, coatMat);
    torso.position.y = 0.31 * h;
    torso.castShadow = true;
    torso.receiveShadow = true;
    this.upperBody.add(torso);

    // Soft shoulder line
    const shoulderGeo = new THREE.CapsuleGeometry(0.105, 0.28, 6, 10);
    shoulderGeo.rotateZ(Math.PI / 2);
    const shoulders = new THREE.Mesh(shoulderGeo, coatMat);
    shoulders.position.y = 0.56 * h;
    shoulders.castShadow = true;
    this.upperBody.add(shoulders);

    // Hoodie fold / coat collar around neck
    const collarGeo = new THREE.TorusGeometry(0.125, 0.048, 8, 16);
    collarGeo.rotateX(Math.PI / 2);
    const collar = new THREE.Mesh(collarGeo, accentMat);
    collar.position.set(0, 0.63 * h, -0.02);
    collar.castShadow = true;
    this.upperBody.add(collar);

    // Subtle student backpack on protagonist (immediately evokes university student!)
    if (spec.hasBackpack) {
      const pack = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36 * h, 0.14), accentMat);
      pack.position.set(0, 0.34 * h, -0.2);
      pack.castShadow = true;
      this.upperBody.add(pack);
    }

    // Subtle canvas tote bag on TA's side
    if (spec.hasTote) {
      const tote = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.32 * h, 0.26), accentMat);
      tote.position.set(0.23, 0.14 * h, 0.02);
      tote.castShadow = true;
      this.upperBody.add(tote);
    }

    // --- Articulated Arms + Hands ---
    const armY = 0.56 * h;
    this.leftArmPivot.position.set(-0.23, armY, 0);
    this.rightArmPivot.position.set(0.23, armY, 0);
    this.upperBody.add(this.leftArmPivot, this.rightArmPivot);

    const sleeveGeo = new THREE.CapsuleGeometry(0.056, 0.42 * h, 6, 10);
    const handGeo = new THREE.SphereGeometry(0.048, 10, 8);
    for (const armPivot of [this.leftArmPivot, this.rightArmPivot]) {
      const sleeve = new THREE.Mesh(sleeveGeo, coatMat);
      sleeve.position.y = -0.24 * h;
      sleeve.castShadow = true;
      armPivot.add(sleeve);

      const hand = new THREE.Mesh(handGeo, skinMat);
      hand.position.y = -0.49 * h;
      armPivot.add(hand);
    }

    // --- Neck, Head & Stylized Hair Crown ---
    this.headGroup.position.set(0, 0.66 * h, 0);
    this.upperBody.add(this.headGroup);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.068, 0.11, 10), skinMat);
    neck.position.y = 0.05;
    this.headGroup.add(neck);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.145, 16, 14), skinMat);
    head.position.y = 0.2;
    head.scale.set(0.95, 1.06, 0.98);
    head.castShadow = true;
    this.headGroup.add(head);

    // Sculpted stylized hair helmet/bob silhouette (reads immediately as a real young person from behind & 3/4!)
    const hairCrown = new THREE.Mesh(
      new THREE.SphereGeometry(0.156, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.64),
      hairMat
    );
    hairCrown.position.set(0, 0.22, -0.015);
    hairCrown.rotation.x = -0.18;
    hairCrown.castShadow = true;
    this.headGroup.add(hairCrown);

    // Back hair drape for TA / female-coded classmates
    if (kind === 'ta') {
      const backHair = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.15, 0.19, 12, 1, false, Math.PI * 0.55, Math.PI * 0.9), hairMat);
      backHair.position.set(0, 0.12, -0.025);
      this.headGroup.add(backHair);
    }

    // Soft grounded contact shadow
    const shadowDisc = new THREE.Mesh(
      new THREE.CircleGeometry(0.35, 20),
      new THREE.MeshBasicMaterial({
        color: 0x050608,
        transparent: true,
        opacity: 0.36,
        depthWrite: false,
      })
    );
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = 0.015;
    this.group.add(shadowDisc);

    // --- Warm Cupped Chest Light (Protagonist & Captain Stairwell) ---
    if (kind === 'player' || options.cuppingLight) {
      this.chestMat = new THREE.MeshStandardMaterial({
        color: 0xfff0cc,
        emissive: new THREE.Color(0xffc966),
        emissiveIntensity: kind === 'player' ? 2.4 : 1.2,
        roughness: 0.2,
      });
      this.chestOrb = new THREE.Mesh(
        new THREE.SphereGeometry(kind === 'player' ? 0.078 : 0.055, 14, 12),
        this.chestMat
      );
      this.chestOrb.position.set(0, 0.34 * h, 0.24);
      this.upperBody.add(this.chestOrb);

      this.chestLight = new THREE.PointLight(0xffcf78, kind === 'player' ? 2.8 : 1.1, 7.2, 1.7);
      this.chestLight.position.set(0, 0.42 * h, 0.32);
      this.upperBody.add(this.chestLight);
    }

    if (kind === 'player') {
      // Floor concentric warm ripple aura (D-015 colorblind dual-channel)
      this.rippleMat = createWarmRippleMaterial();
      const planeGeo = new THREE.PlaneGeometry(5.2, 5.2);
      planeGeo.rotateX(-Math.PI / 2);
      this.ripplePlane = new THREE.Mesh(planeGeo, this.rippleMat);
      this.ripplePlane.position.y = 0.035;
      this.group.add(this.ripplePlane);

      // Diegetic 3D clockwise charge arc + tightening red exposure pressure + silky blue stealth cloak ring
      this.chargeArcMat = createDiegeticChargeArcMaterial();
      const arcGeo = new THREE.PlaneGeometry(1.75, 1.75);
      arcGeo.rotateX(-Math.PI / 2);
      const arcMesh = new THREE.Mesh(arcGeo, this.chargeArcMat);
      arcMesh.position.y = 0.05;
      this.group.add(arcMesh);

      // Expanding 3D warm golden shockwave sweeping across LIGHT_BURST_RADIUS (2.16m radius = 4.32m diameter)
      this.burstWaveMat = createBurstWaveMaterial();
      const burstGeo = new THREE.PlaneGeometry(4.5, 4.5);
      burstGeo.rotateX(-Math.PI / 2);
      const burstMesh = new THREE.Mesh(burstGeo, this.burstWaveMat);
      burstMesh.position.y = 0.062;
      this.group.add(burstMesh);

      // 18 floating warm golden motes that physically pull inward into protagonist's chest while charging Light!
      const moteGeo = new THREE.SphereGeometry(0.032, 6, 6);
      const moteMat = new THREE.MeshBasicMaterial({
        color: 0xffe7a8,
        transparent: true,
        opacity: 0.9,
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

    if (kind === 'crowd' || kind === 'teacher' || kind === 'roommate') {
      // Subtle floating crimson attention diamond above gaze NPC head (flashes ONLY when snapped to player!)
      const glintGeo = new THREE.OctahedronGeometry(0.095, 0);
      const glintMat = new THREE.MeshBasicMaterial({
        color: 0xff4448,
        transparent: true,
        opacity: 0.92,
      });
      this.alertGlint = new THREE.Mesh(glintGeo, glintMat);
      this.alertGlint.position.set(0, 1.98 * h, 0);
      this.alertGlint.scale.set(0.75, 1.45, 0.75);
      this.alertGlint.visible = false;
      this.group.add(this.alertGlint);
    }

    if (kind === 'player' || kind === 'roommate') {
      // Held cardboard parcel box with packing tape (hidden unless carrying)
      this.carriedBoxGroup = new THREE.Group();
      const cardboard = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.34, 0.36),
        new THREE.MeshStandardMaterial({ color: 0xa08463, roughness: 0.86 })
      );
      cardboard.castShadow = true;
      const tape = new THREE.Mesh(
        new THREE.BoxGeometry(0.43, 0.02, 0.06),
        new THREE.MeshStandardMaterial({ color: 0xc9b48e, roughness: 0.65 })
      );
      tape.position.y = 0.17;
      this.carriedBoxGroup.add(cardboard, tape);
      this.carriedBoxGroup.position.set(0, 0.28 * h, 0.39);
      this.carriedBoxGroup.visible = false;
      this.upperBody.add(this.carriedBoxGroup);
    }

    // TA softly glowing smartphone in Act 2 (D-008)
    if (options.holdingPhone) {
      const phone = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 0.018, 0.17),
        new THREE.MeshStandardMaterial({
          color: 0xdcebff,
          emissive: new THREE.Color(0x7cb0ff),
          emissiveIntensity: 1.45,
          roughness: 0.25,
        })
      );
      phone.position.set(0, 0.32 * h, 0.34);
      phone.rotation.x = 0.42;
      this.upperBody.add(phone);

      const phoneGlow = new THREE.PointLight(0x8cbaff, 0.85, 2.6, 1.8);
      phoneGlow.position.set(0, 0.48 * h, 0.38);
      this.upperBody.add(phoneGlow);

      // Arms raised slightly holding phone, head gently bowed toward screen
      this.leftArmPivot.rotation.set(-0.78, 0, 0.22);
      this.rightArmPivot.rotation.set(-0.78, 0, -0.22);
      this.headGroup.rotation.x = 0.38;
    }

    if (options.cuppingLight) {
      this.leftArmPivot.rotation.set(-0.85, 0, 0.32);
      this.rightArmPivot.rotation.set(-0.85, 0, -0.32);
      this.headGroup.rotation.x = 0.32;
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

    // Expressive walking leg & arm animation
    const moving = params.speed > 10;
    if (moving) {
      this.walkCycle +=
        params.dt * (params.squeezingGap ? 4.4 : Math.min(10.5, params.speed * 0.044));
    }
    const swing = moving ? Math.sin(this.walkCycle) * (params.squeezingGap ? 0.2 : 0.46) : 0;
    const strideBob = moving ? Math.abs(Math.sin(this.walkCycle)) * (params.stealthed ? 0.02 : 0.045) : 0;
    this.leftLegPivot.rotation.x = swing;
    this.rightLegPivot.rotation.x = -swing;

    // Stealth posture: head bows low, shoulders hunch inward, translucent shell
    const stealthBlend = params.stealthed && params.taStutterFlash < 0.4 ? 1 : 0;
    const targetOpacity = stealthBlend ? 0.52 : 1.0;
    for (const m of this.fadeMaterials) {
      m.opacity += (targetOpacity - m.opacity) * Math.min(1, params.dt * 12);
    }

    const targetTorsoPitch = stealthBlend
      ? 0.28
      : params.carryingBox
        ? params.carryingHeavy ? 0.14 : 0.06
        : params.lightCharge > 0.05
          ? -0.06 * params.lightCharge
          : 0.02 * Math.sin(params.time * 1.8);
    this.upperBody.rotation.x += (targetTorsoPitch - this.upperBody.rotation.x) * Math.min(1, params.dt * 10);

    const targetHeadPitch = stealthBlend
      ? 0.44
      : params.lightCharge > 0.08
        ? -0.14 * params.lightCharge
        : 0.04;
    this.headGroup.rotation.x += (targetHeadPitch - this.headGroup.rotation.x) * Math.min(1, params.dt * 10);

    // Arm expressiveness: carrying box vs cupping chest light vs tucking in stealth vs walking
    if (params.carryingBox) {
      this.leftArmPivot.rotation.set(-0.92, 0, 0.18);
      this.rightArmPivot.rotation.set(-0.92, 0, -0.18);
    } else if (params.lightCharge > 0.04 || params.sputterPhase === 'rising' || params.sputterPhase === 'crackling') {
      const lift = 0.55 + params.lightCharge * 0.42;
      this.leftArmPivot.rotation.set(-lift, 0, 0.34);
      this.rightArmPivot.rotation.set(-lift, 0, -0.34);
    } else if (stealthBlend) {
      this.leftArmPivot.rotation.set(-0.22 - swing * 0.25, 0, 0.2);
      this.rightArmPivot.rotation.set(-0.22 + swing * 0.25, 0, -0.2);
    } else {
      this.leftArmPivot.rotation.set(-swing * 0.65, 0, 0.06);
      this.rightArmPivot.rotation.set(swing * 0.65, 0, -0.06);
    }

    // Gaze pressure / charge micro-tremor
    const tremorMag =
      (params.gazeCount > 0 && !params.stealthed ? 0.012 : 0) +
      (params.lightCharge > 0.05 && params.gazeCount > 0 ? 0.02 * params.lightCharge : 0) +
      (params.sputterPhase === 'crackling' ? 0.028 : params.sputterPhase === 'rising' ? 0.015 : 0);
    const tremorX = tremorMag > 0 ? (Math.random() - 0.5) * tremorMag * 2 : 0;
    const tremorZ = tremorMag > 0 ? (Math.random() - 0.5) * tremorMag * 2 : 0;
    const squeezeSway = params.squeezingGap && moving ? Math.sin(this.walkCycle * 1.5) * 0.07 : 0;

    this.bodyGroup.rotation.z = squeezeSway;
    this.bodyGroup.position.set(tremorX, strideBob, tremorZ);

    if (this.carriedBoxGroup) {
      this.carriedBoxGroup.visible = params.carryingBox;
      const bs = params.carryingHeavy ? 1.24 : 0.82;
      this.carriedBoxGroup.scale.setScalar(bs);
    }

    // Warm chest orb & local point light (D-016: visual expression only!)
    if (this.chestOrb && this.chestMat && this.chestLight) {
      const sputterFlicker =
        params.sputterPhase === 'crackling'
          ? Math.sin(params.time * 58) > 0 ? 1.15 : 0.08
          : params.sputterPhase === 'extinguished'
            ? 0.1
            : 1.0;
      const effectiveGlow =
        (params.lightPower * (stealthBlend ? 0.2 : 1.0) +
          params.lightCharge * 1.05 +
          params.burstFlash * 1.45 +
          params.taLeakPulse * 0.6) *
        sputterFlicker;

      const orbScale = Math.max(0.28, 0.42 + params.lightPower * 0.52 + params.lightCharge * 0.65);
      this.chestOrb.scale.setScalar(orbScale);
      this.chestMat.emissiveIntensity = Math.max(0.16, effectiveGlow * 2.5);
      this.chestLight.intensity = Math.max(0.15, effectiveGlow * 3.0);
      this.chestLight.distance = 3.6 + params.lightPower * 3.8 + params.lightCharge * 3.2 + params.burstFlash * 4.2;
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

    // Inward-converging golden charge motes (design.md: "蓄力时角色周围微粒向内收束")
    const showMotes = params.lightCharge > 0.03;
    for (const m of this.chargeMotes) {
      m.visible = showMotes;
      if (!showMotes) continue;
      const baseAng = m.userData.angle as number;
      const phase = m.userData.phase as number;
      const heightOff = m.userData.heightOff as number;
      // Under >=2 red gazes, sparks scatter violently outward; otherwise pull tightly inward into chest!
      const scatter = params.gazeCount >= 2;
      const speedMul = scatter ? -2.4 : 1.35 + params.lightCharge * 1.4;
      const cycle = ((phase + params.time * speedMul) % 1 + 1) % 1;
      const r = scatter ? 0.25 + cycle * 1.35 : 1.45 * (1 - cycle) + 0.16;
      const ang = baseAng + params.time * (scatter ? 3.2 : 1.45) + cycle * 1.1;
      const y = 1.05 + (heightOff - 0.85) * (1 - cycle * 0.72);
      m.position.set(Math.cos(ang) * r, y, Math.sin(ang) * r);
      const sc = 0.5 + Math.sin(cycle * Math.PI) * (0.65 + params.lightCharge * 0.55);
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
        this.alertGlint.rotation.y = params.time * 5.2;
        const pulse = 0.92 + 0.22 * Math.sin(params.time * 16.0);
        this.alertGlint.scale.set(0.75 * pulse, 1.45 * pulse, 0.75 * pulse);
      }
    }

    if (params.walking) {
      this.walkCycle += (params.dt ?? 0.016) * 5.8;
      const swing = Math.sin(this.walkCycle) * 0.36;
      this.leftLegPivot.rotation.x = swing;
      this.rightLegPivot.rotation.x = -swing;
      this.bodyGroup.position.y = Math.abs(Math.sin(this.walkCycle)) * 0.032;
      if (!params.holdingBox) {
        this.leftArmPivot.rotation.set(-swing * 0.5, 0, 0.06);
        this.rightArmPivot.rotation.set(swing * 0.5, 0, -0.06);
      }
    } else {
      this.leftLegPivot.rotation.x *= 0.85;
      this.rightLegPivot.rotation.x *= 0.85;
      this.bodyGroup.position.y = 0;
    }

    if (params.holdingBox) {
      this.leftArmPivot.rotation.set(-0.92, 0, 0.18);
      this.rightArmPivot.rotation.set(-0.92, 0, -0.18);
      this.headGroup.rotation.x = 0.28;
      this.upperBody.rotation.x = 0.14;
      if (this.carriedBoxGroup) {
        this.carriedBoxGroup.visible = true;
        this.carriedBoxGroup.scale.setScalar(1.18);
      }
    } else if (this.carriedBoxGroup) {
      this.carriedBoxGroup.visible = false;
    }

    if (params.cuppingLight && this.chestMat && this.chestLight) {
      // Captain's <=3s stairwell trembling cupped light (D-006)
      const shiver = Math.sin(params.time * 28) * 0.015;
      this.bodyGroup.position.x = shiver;
      this.upperBody.rotation.x = 0.22;
      const flicker = 0.68 + 0.32 * Math.sin(params.time * 19);
      this.chestMat.emissiveIntensity = 1.2 * flicker;
      this.chestLight.intensity = 1.15 * flicker;
    }
  }
}
