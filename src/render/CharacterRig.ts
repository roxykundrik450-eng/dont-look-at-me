import * as THREE from 'three';
import type { NPCKind } from '../core/types';
import {
  createBurstWaveMaterial,
  createDiegeticChargeArcMaterial,
  createWarmRippleMaterial,
} from './Shaders';

/**
 * Articulated Monochrome Chiaroscuro 3D Student Silhouette Rig (GDD Direction):
 * - Anonymous, faceless monochrome silhouettes (graphite, charcoal, ash, and pale silver-ivory for TA)
 * - Expressive body language: stealth crouch-shrink ("角色略微缩小融入灰阶"), box carrying,
 *   cupped chest ember, involuntary head-glance toward TA, and Captain's <=3s stairwell shiver
 * - World-space diegetic rings sized 1:1 to `LIGHT_BURST_RADIUS` (2.42m radius = 4.84m plane)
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
  private currentScale = 1.0;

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
        coat: 0x343944, // deep graphite hoodie
        pants: 0x191c22,
        hair: 0x14161b,
        skin: 0xbcc2cc, // faceless matte porcelain-ash
        accent: 0x565d6b,
        height: 1.0,
        hasBackpack: true,
      },
      ta: {
        coat: 0xdadfe8, // crisp pale silver-ivory coat (unmistakable monochrome silhouette!)
        pants: 0x2a2e38,
        hair: 0x181a20,
        skin: 0xcfd5df,
        accent: 0x8e96a4,
        height: 1.01,
        hasTote: true,
      },
      roommate: {
        coat: 0x4c5362, // soft ash-slate hoodie
        pants: 0x20242c,
        hair: 0x17191f,
        skin: 0xb6bcc6,
        accent: 0x687080,
        height: 0.97,
      },
      captain: {
        coat: 0x3c424e, // structured dark slate jacket
        pants: 0x1c2027,
        hair: 0x15171c,
        skin: 0xb4bac4,
        accent: 0x5c6472,
        height: 1.07,
      },
      teacher: {
        coat: 0x444954,
        pants: 0x1f2229,
        hair: 0x2e323a,
        skin: 0xb8bec8,
        accent: 0x6e7582,
        height: 1.06,
      },
      crowd: {
        coat: [0x2d313b, 0x383d48, 0x434956, 0x323742][Math.floor(Math.random() * 4)],
        pants: 0x1b1e25,
        hair: 0x16181e,
        skin: 0xb2b8c2,
        accent: 0x4a505e,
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

    const coatMat = makeMat(spec.coat, 0.82);
    const accentMat = makeMat(spec.accent, 0.86);
    const pantsMat = makeMat(spec.pants, 0.88);
    const shoeMat = makeMat(0x111318, 0.72);
    const skinMat = makeMat(spec.skin, 0.72);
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

    // --- Upper Body ---
    this.upperBody.position.set(0, hipY, 0);
    this.bodyGroup.add(this.upperBody);

    const torsoGeo = new THREE.CylinderGeometry(0.175, 0.205, 0.62 * h, 14);
    const torso = new THREE.Mesh(torsoGeo, coatMat);
    torso.position.y = 0.31 * h;
    torso.castShadow = true;
    torso.receiveShadow = true;
    this.upperBody.add(torso);

    const shoulderGeo = new THREE.CapsuleGeometry(0.105, 0.28, 6, 10);
    shoulderGeo.rotateZ(Math.PI / 2);
    const shoulders = new THREE.Mesh(shoulderGeo, coatMat);
    shoulders.position.y = 0.56 * h;
    shoulders.castShadow = true;
    this.upperBody.add(shoulders);

    const collarGeo = new THREE.TorusGeometry(0.125, 0.048, 8, 16);
    collarGeo.rotateX(Math.PI / 2);
    const collar = new THREE.Mesh(collarGeo, accentMat);
    collar.position.set(0, 0.63 * h, -0.02);
    collar.castShadow = true;
    this.upperBody.add(collar);

    if (spec.hasBackpack) {
      const pack = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36 * h, 0.14), accentMat);
      pack.position.set(0, 0.34 * h, -0.2);
      pack.castShadow = true;
      this.upperBody.add(pack);
    }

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

    // --- Neck, Faceless Head & Hair Silhouette ---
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

    const hairCrown = new THREE.Mesh(
      new THREE.SphereGeometry(0.156, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.64),
      hairMat
    );
    hairCrown.position.set(0, 0.22, -0.015);
    hairCrown.rotation.x = -0.18;
    hairCrown.castShadow = true;
    this.headGroup.add(hairCrown);

    if (kind === 'ta') {
      const backHair = new THREE.Mesh(
        new THREE.CylinderGeometry(0.135, 0.15, 0.19, 12, 1, false, Math.PI * 0.55, Math.PI * 0.9),
        hairMat
      );
      backHair.position.set(0, 0.12, -0.025);
      this.headGroup.add(backHair);
    }

    const shadowDisc = new THREE.Mesh(
      new THREE.CircleGeometry(0.36, 20),
      new THREE.MeshBasicMaterial({
        color: 0x050608,
        transparent: true,
        opacity: 0.44,
        depthWrite: false,
      })
    );
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = 0.015;
    this.group.add(shadowDisc);

    // --- Warm Cupped Chest Ember (Protagonist & Captain Stairwell) ---
    if (kind === 'player' || options.cuppingLight) {
      this.chestMat = new THREE.MeshStandardMaterial({
        color: 0xfff4d4,
        emissive: new THREE.Color(0xffca64),
        emissiveIntensity: kind === 'player' ? 2.8 : 1.35,
        roughness: 0.18,
      });
      this.chestOrb = new THREE.Mesh(
        new THREE.SphereGeometry(kind === 'player' ? 0.092 : 0.062, 14, 12),
        this.chestMat
      );
      this.chestOrb.position.set(0, 0.38 * h, 0.24);
      this.upperBody.add(this.chestOrb);

      this.chestLight = new THREE.PointLight(0xffd27a, kind === 'player' ? 3.2 : 1.25, 7.6, 1.65);
      this.chestLight.position.set(0, 0.52 * h, 0.22);
      this.upperBody.add(this.chestLight);
    }

    if (kind === 'player') {
      // Exact 4.84m diameter = 2 * LIGHT_BURST_RADIUS (145px / 60 = 2.417m)
      this.rippleMat = createWarmRippleMaterial();
      const planeGeo = new THREE.PlaneGeometry(4.84, 4.84);
      planeGeo.rotateX(-Math.PI / 2);
      this.ripplePlane = new THREE.Mesh(planeGeo, this.rippleMat);
      this.ripplePlane.position.y = 0.036;
      this.group.add(this.ripplePlane);

      this.chargeArcMat = createDiegeticChargeArcMaterial();
      const arcGeo = new THREE.PlaneGeometry(1.85, 1.85);
      arcGeo.rotateX(-Math.PI / 2);
      const arcMesh = new THREE.Mesh(arcGeo, this.chargeArcMat);
      arcMesh.position.y = 0.052;
      this.group.add(arcMesh);

      this.burstWaveMat = createBurstWaveMaterial();
      const burstGeo = new THREE.PlaneGeometry(4.84, 4.84);
      burstGeo.rotateX(-Math.PI / 2);
      const burstMesh = new THREE.Mesh(burstGeo, this.burstWaveMat);
      burstMesh.position.y = 0.064;
      this.group.add(burstMesh);

      const moteGeo = new THREE.SphereGeometry(0.034, 6, 6);
      const moteMat = new THREE.MeshBasicMaterial({
        color: 0xffebb4,
        transparent: true,
        opacity: 0.92,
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
      const glintGeo = new THREE.OctahedronGeometry(0.105, 0);
      const glintMat = new THREE.MeshBasicMaterial({
        color: 0xff2e38,
        transparent: true,
        opacity: 0.95,
      });
      this.alertGlint = new THREE.Mesh(glintGeo, glintMat);
      this.alertGlint.position.set(0, 2.02 * h, 0);
      this.alertGlint.scale.set(0.8, 1.5, 0.8);
      this.alertGlint.visible = false;
      this.group.add(this.alertGlint);
    }

    if (kind === 'player' || kind === 'roommate') {
      // Cool-gray dashed parcel matching D-015 Request Box!
      this.carriedBoxGroup = new THREE.Group();
      const parcel = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.34, 0.36),
        new THREE.MeshStandardMaterial({ color: 0x9aaac0, roughness: 0.72 })
      );
      parcel.castShadow = true;
      const wire = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(0.44, 0.36, 0.38)),
        new THREE.LineDashedMaterial({ color: 0xe6f0fc, dashSize: 0.07, gapSize: 0.05 })
      );
      wire.computeLineDistances();
      this.carriedBoxGroup.add(parcel, wire);
      this.carriedBoxGroup.position.set(0, 0.28 * h, 0.39);
      this.carriedBoxGroup.visible = false;
      this.upperBody.add(this.carriedBoxGroup);
    }

    // TA softly glowing monochrome-cool smartphone in Act 2 (D-008)
    if (options.holdingPhone) {
      const phone = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.02, 0.18),
        new THREE.MeshStandardMaterial({
          color: 0xe8f0fc,
          emissive: new THREE.Color(0xb8d0f5),
          emissiveIntensity: 1.65,
          roughness: 0.22,
        })
      );
      phone.position.set(0, 0.32 * h, 0.34);
      phone.rotation.x = 0.42;
      this.upperBody.add(phone);

      const phoneGlow = new THREE.PointLight(0xc8dcf8, 1.05, 2.8, 1.8);
      phoneGlow.position.set(0, 0.48 * h, 0.38);
      this.upperBody.add(phoneGlow);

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
        params.dt * (params.squeezingGap ? 4.4 : Math.min(10.5, params.speed * 0.044));
    }
    const swing = moving ? Math.sin(this.walkCycle) * (params.squeezingGap ? 0.2 : 0.46) : 0;
    const strideBob = moving ? Math.abs(Math.sin(this.walkCycle)) * (params.stealthed ? 0.018 : 0.045) : 0;
    this.leftLegPivot.rotation.x = swing;
    this.rightLegPivot.rotation.x = -swing;

    // Stealth posture: head bows low, subtle crouch-shrink ("角色略微缩小融入灰阶"), translucent shell
    const stealthBlend = params.stealthed && params.taStutterFlash < 0.4 ? 1 : 0;
    const targetOpacity = stealthBlend ? 0.48 : 1.0;
    for (const m of this.fadeMaterials) {
      m.opacity += (targetOpacity - m.opacity) * Math.min(1, params.dt * 12);
    }

    const targetScale = stealthBlend ? 0.92 : 1.0;
    this.currentScale += (targetScale - this.currentScale) * Math.min(1, params.dt * 10);
    this.bodyGroup.scale.set(this.currentScale, stealthBlend ? 0.90 : 1.0, this.currentScale);

    const targetTorsoPitch = stealthBlend
      ? 0.30
      : params.carryingBox
        ? params.carryingHeavy ? 0.15 : 0.07
        : params.lightCharge > 0.05
          ? -0.07 * params.lightCharge
          : 0.02 * Math.sin(params.time * 1.8);
    this.upperBody.rotation.x += (targetTorsoPitch - this.upperBody.rotation.x) * Math.min(1, params.dt * 10);

    const targetHeadPitch = stealthBlend
      ? 0.46
      : params.lightCharge > 0.08
        ? -0.15 * params.lightCharge
        : 0.04;
    this.headGroup.rotation.x += (targetHeadPitch - this.headGroup.rotation.x) * Math.min(1, params.dt * 10);

    // Involuntary head glance toward TA during Act 2 post-sputter silence (D-008)
    let targetHeadYaw = 0;
    if (params.glanceWorldAngle !== undefined && params.glanceWorldAngle !== null) {
      const desiredY = Math.PI / 2 - params.glanceWorldAngle;
      let diff = desiredY - targetRotY;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      targetHeadYaw = Math.max(-0.85, Math.min(0.85, diff * 0.75));
    }
    this.headGroup.rotation.y += (targetHeadYaw - this.headGroup.rotation.y) * Math.min(1, params.dt * 6);

    if (params.carryingBox) {
      this.leftArmPivot.rotation.set(-0.92, 0, 0.18);
      this.rightArmPivot.rotation.set(-0.92, 0, -0.18);
    } else if (params.lightCharge > 0.04 || params.sputterPhase === 'rising' || params.sputterPhase === 'crackling') {
      const lift = 0.56 + params.lightCharge * 0.42;
      this.leftArmPivot.rotation.set(-lift, 0, 0.34);
      this.rightArmPivot.rotation.set(-lift, 0, -0.34);
    } else if (stealthBlend) {
      this.leftArmPivot.rotation.set(-0.24 - swing * 0.22, 0, 0.22);
      this.rightArmPivot.rotation.set(-0.24 + swing * 0.22, 0, -0.22);
    } else {
      this.leftArmPivot.rotation.set(-swing * 0.65, 0, 0.06);
      this.rightArmPivot.rotation.set(swing * 0.65, 0, -0.06);
    }

    const tremorMag =
      (params.gazeCount > 0 && !params.stealthed ? 0.013 : 0) +
      (params.lightCharge > 0.05 && params.gazeCount > 0 ? 0.022 * params.lightCharge : 0) +
      (params.sputterPhase === 'crackling' ? 0.030 : params.sputterPhase === 'rising' ? 0.016 : 0);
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
          ? Math.sin(params.time * 58) > 0 ? 1.15 : 0.08
          : params.sputterPhase === 'extinguished'
            ? 0.10
            : 1.0;
      const effectiveGlow =
        (params.lightPower * (stealthBlend ? 0.18 : 1.0) +
          params.lightCharge * 1.1 +
          params.burstFlash * 1.5 +
          params.taLeakPulse * 0.65) *
        sputterFlicker;

      const orbScale = Math.max(0.26, 0.38 + params.lightPower * 0.58 + params.lightCharge * 0.68);
      this.chestOrb.scale.setScalar(orbScale);
      this.chestMat.emissiveIntensity = Math.max(0.18, effectiveGlow * 2.8);
      this.chestLight.intensity = Math.max(0.18, effectiveGlow * 3.4);
      this.chestLight.distance = 3.8 + params.lightPower * 4.2 + params.lightCharge * 3.4 + params.burstFlash * 4.4;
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
        this.alertGlint.rotation.y = params.time * 5.4;
        const pulse = 0.92 + 0.24 * Math.sin(params.time * 16.0);
        this.alertGlint.scale.set(0.8 * pulse, 1.5 * pulse, 0.8 * pulse);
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
      const shiver = Math.sin(params.time * 28) * 0.016;
      this.bodyGroup.position.x = shiver;
      this.upperBody.rotation.x = 0.22;
      const flicker = 0.65 + 0.35 * Math.sin(params.time * 19);
      this.chestMat.emissiveIntensity = 1.35 * flicker;
      this.chestLight.intensity = 1.25 * flicker;
    }
  }
}
