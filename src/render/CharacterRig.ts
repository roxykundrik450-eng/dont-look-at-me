import * as THREE from 'three';
import type { NPCKind } from '../core/types';
import { createWarmRippleMaterial } from './Shaders';

/**
 * Minimalist sculpted faceless architectural character silhouette rig.
 * Expresses emotion strictly through posture, head tilt, shoulder tuck, tremor, and chest glow —
 * never cartoonish faces (GDD: 无名、不露正脸).
 */
export class CharacterRig {
  public readonly group = new THREE.Group();
  private readonly bodyGroup = new THREE.Group();
  private readonly headMesh: THREE.Mesh;
  private readonly torsoMesh: THREE.Mesh;
  private readonly shouldersMesh: THREE.Mesh;
  private readonly coatMat: THREE.MeshStandardMaterial;
  private readonly headMat: THREE.MeshStandardMaterial;
  private readonly chestOrb: THREE.Mesh | null = null;
  private readonly chestMat: THREE.MeshStandardMaterial | null = null;
  private readonly chestLight: THREE.PointLight | null = null;
  private readonly ripplePlane: THREE.Mesh | null = null;
  private readonly rippleMat: THREE.ShaderMaterial | null = null;
  private readonly phoneMesh: THREE.Mesh | null = null;
  private readonly carriedBoxMesh: THREE.Mesh | null = null;

  private walkCycle = 0;

  constructor(kind: 'player' | NPCKind, options: { holdingPhone?: boolean; cuppingLight?: boolean } = {}) {
    this.group.add(this.bodyGroup);

    const palette: Record<'player' | NPCKind, { coat: number; head: number; height: number }> = {
      player: { coat: 0x2c2f36, head: 0x454952, height: 1.0 },
      ta: { coat: 0x5c626e, head: 0x7e8592, height: 1.02 },
      roommate: { coat: 0x3b4049, head: 0x565c66, height: 0.96 },
      captain: { coat: 0x25282f, head: 0x444954, height: 1.08 },
      teacher: { coat: 0x202228, head: 0x3c4049, height: 1.07 },
      crowd: { coat: 0x32353d, head: 0x4b4f58, height: 0.98 },
    };

    const spec = palette[kind];
    this.coatMat = new THREE.MeshStandardMaterial({
      color: spec.coat,
      roughness: 0.82,
      metalness: 0.05,
      transparent: true,
      opacity: 1.0,
    });
    this.headMat = new THREE.MeshStandardMaterial({
      color: spec.head,
      roughness: 0.72,
      metalness: 0.04,
      transparent: true,
      opacity: 1.0,
    });

    // Sculpted long coat silhouette (tapered cylinder)
    const torsoGeo = new THREE.CylinderGeometry(0.18, 0.27, 0.95 * spec.height, 14);
    this.torsoMesh = new THREE.Mesh(torsoGeo, this.coatMat);
    this.torsoMesh.position.y = 0.5 * spec.height;
    this.torsoMesh.castShadow = true;
    this.torsoMesh.receiveShadow = true;
    this.bodyGroup.add(this.torsoMesh);

    // Expressive shoulders capsule (reads clearly from 2.5D high-overhead camera!)
    const shoulderGeo = new THREE.CapsuleGeometry(0.11, 0.28, 6, 10);
    shoulderGeo.rotateZ(Math.PI / 2);
    this.shouldersMesh = new THREE.Mesh(shoulderGeo, this.coatMat);
    this.shouldersMesh.position.y = 0.92 * spec.height;
    this.shouldersMesh.castShadow = true;
    this.bodyGroup.add(this.shouldersMesh);

    // Faceless minimalist head sphere
    const headGeo = new THREE.SphereGeometry(0.165, 16, 14);
    this.headMesh = new THREE.Mesh(headGeo, this.headMat);
    this.headMesh.position.y = 1.18 * spec.height;
    this.headMesh.castShadow = true;
    this.bodyGroup.add(this.headMesh);

    // Subtle soft contact shadow disc beneath feet
    const footShadowGeo = new THREE.CircleGeometry(0.34, 20);
    footShadowGeo.rotateX(-Math.PI / 2);
    const footShadowMat = new THREE.MeshBasicMaterial({
      color: 0x050608,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    const footShadow = new THREE.Mesh(footShadowGeo, footShadowMat);
    footShadow.position.y = 0.015;
    this.group.add(footShadow);

    if (kind === 'player' || options.cuppingLight) {
      this.chestMat = new THREE.MeshStandardMaterial({
        color: 0xffe9b5,
        emissive: new THREE.Color(0xffca6b),
        emissiveIntensity: kind === 'player' ? 2.2 : 1.1,
        roughness: 0.2,
      });
      const orbGeo = new THREE.SphereGeometry(kind === 'player' ? 0.095 : 0.065, 14, 12);
      this.chestOrb = new THREE.Mesh(orbGeo, this.chestMat);
      this.chestOrb.position.set(0, 0.82 * spec.height, 0.17);
      this.bodyGroup.add(this.chestOrb);

      this.chestLight = new THREE.PointLight(0xffcf7a, kind === 'player' ? 2.6 : 0.9, 6.2, 1.8);
      this.chestLight.position.set(0, 0.9, 0.2);
      this.bodyGroup.add(this.chestLight);
    }

    if (kind === 'player') {
      // Floor concentric warm ripple aura shader (D-015 colorblind dual-channel)
      this.rippleMat = createWarmRippleMaterial();
      const planeGeo = new THREE.PlaneGeometry(5.2, 5.2);
      planeGeo.rotateX(-Math.PI / 2);
      this.ripplePlane = new THREE.Mesh(planeGeo, this.rippleMat);
      this.ripplePlane.position.y = 0.04;
      this.group.add(this.ripplePlane);

      // Held request box visual (hidden unless carrying)
      const boxGeo = new THREE.BoxGeometry(0.42, 0.34, 0.38);
      const boxMat = new THREE.MeshStandardMaterial({
        color: 0x8a919c,
        roughness: 0.78,
        metalness: 0.05,
      });
      this.carriedBoxMesh = new THREE.Mesh(boxGeo, boxMat);
      this.carriedBoxMesh.position.set(0, 0.72, 0.34);
      this.carriedBoxMesh.castShadow = true;
      this.carriedBoxMesh.visible = false;
      this.bodyGroup.add(this.carriedBoxMesh);
    }

    // TA softly lit phone screen during Act 2 applause (D-008)
    if (options.holdingPhone) {
      const phoneGeo = new THREE.BoxGeometry(0.11, 0.02, 0.18);
      const phoneMat = new THREE.MeshStandardMaterial({
        color: 0xdce8ff,
        emissive: new THREE.Color(0x9fc2ff),
        emissiveIntensity: 1.8,
        roughness: 0.2,
      });
      this.phoneMesh = new THREE.Mesh(phoneGeo, phoneMat);
      this.phoneMesh.position.set(0, 0.86, 0.28);
      this.phoneMesh.rotation.x = 0.35;
      this.bodyGroup.add(this.phoneMesh);

      const phoneGlow = new THREE.PointLight(0xaac8ff, 0.65, 2.2, 2.0);
      phoneGlow.position.set(0, 0.94, 0.32);
      this.bodyGroup.add(phoneGlow);
      // Slight head-down glance toward phone
      this.headMesh.position.z = 0.06;
      this.headMesh.position.y -= 0.05;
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
    sputterPhase: 'idle' | 'rising' | 'crackling' | 'extinguished';
    carryingBox: boolean;
    carryingHeavy: boolean;
    squeezingGap: boolean;
    colorblind: boolean;
    time: number;
    dt: number;
  }): void {
    this.group.position.set(params.x, 0, params.z);

    // Facing in 3D: 2D angle 0 (+X), PI/2 (+Z) -> Three.js Y rotation atan2(dx, dz) = PI/2 - facing
    let targetRotY = Math.PI / 2 - params.facing;
    if (params.squeezingGap) {
      // Sideways squeeze posture through narrow finale gap!
      targetRotY += Math.PI * 0.42;
    }
    this.bodyGroup.rotation.y = targetRotY;

    // Expressive stride bob
    if (params.speed > 10) {
      this.walkCycle += params.dt * (params.squeezingGap ? 4.2 : Math.min(11, params.speed * 0.045));
    }
    const strideBob = params.speed > 10 ? Math.abs(Math.sin(this.walkCycle)) * (params.stealthed ? 0.025 : 0.055) : 0;
    const squeezeFrictionSway = params.squeezingGap && params.speed > 5 ? Math.sin(this.walkCycle * 1.5) * 0.08 : 0;

    // Stealth posture: bowed head, tucked shoulders, translucent gray fade
    const stealthBlend = params.stealthed && params.taStutterFlash < 0.4 ? 1 : 0;
    const targetOpacity = stealthBlend ? 0.46 : 1.0;
    this.coatMat.opacity += (targetOpacity - this.coatMat.opacity) * Math.min(1, params.dt * 14);
    this.headMat.opacity = this.coatMat.opacity;

    const targetPitch = stealthBlend
      ? 0.24
      : params.carryingBox
        ? params.carryingHeavy ? 0.16 : 0.08
        : params.lightCharge > 0.05
          ? -0.08 * params.lightCharge
          : 0;
    this.bodyGroup.rotation.x += (targetPitch - this.bodyGroup.rotation.x) * Math.min(1, params.dt * 10);
    this.bodyGroup.rotation.z = squeezeFrictionSway;

    // Gaze pressure / charge micro-tremor
    const tremorMag =
      (params.gazeCount > 0 && !params.stealthed ? 0.014 : 0) +
      (params.lightCharge > 0.05 && params.gazeCount > 0 ? 0.022 * params.lightCharge : 0) +
      (params.sputterPhase === 'crackling' ? 0.032 : params.sputterPhase === 'rising' ? 0.018 : 0);
    const tremorX = tremorMag > 0 ? (Math.random() - 0.5) * tremorMag * 2 : 0;
    const tremorZ = tremorMag > 0 ? (Math.random() - 0.5) * tremorMag * 2 : 0;

    const targetScaleY = stealthBlend ? 0.89 : 1.0;
    this.bodyGroup.scale.y += (targetScaleY - this.bodyGroup.scale.y) * Math.min(1, params.dt * 12);
    this.bodyGroup.position.set(tremorX, strideBob, tremorZ);

    // Carried box visual
    if (this.carriedBoxMesh) {
      this.carriedBoxMesh.visible = params.carryingBox;
      const boxScale = params.carryingHeavy ? 1.32 : 0.88;
      this.carriedBoxMesh.scale.set(boxScale, boxScale, boxScale);
    }

    // Chest warm orb & dynamic local point light (D-016: pure visual expression of light_power!)
    if (this.chestOrb && this.chestMat && this.chestLight) {
      const sputterFlicker =
        params.sputterPhase === 'crackling'
          ? Math.sin(params.time * 58) > 0 ? 1.1 : 0.1
          : params.sputterPhase === 'extinguished'
            ? 0.12
            : 1.0;
      const effectiveGlow =
        (params.lightPower * (stealthBlend ? 0.22 : 1.0) +
          params.lightCharge * 0.95 +
          params.burstFlash * 1.4 +
          params.taLeakPulse * 0.55) *
        sputterFlicker;

      const orbScale = Math.max(0.32, 0.45 + params.lightPower * 0.55 + params.lightCharge * 0.65);
      this.chestOrb.scale.setScalar(orbScale);
      this.chestMat.emissiveIntensity = Math.max(0.18, effectiveGlow * 2.4);
      this.chestLight.intensity = Math.max(0.18, effectiveGlow * 3.1);
      this.chestLight.distance = 3.2 + params.lightPower * 3.4 + params.lightCharge * 3.0 + params.burstFlash * 4.0;
    }

    // Concentric warm floor ripple shader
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
  }

  public updateNPC(params: {
    x: number;
    z: number;
    facing: number;
    cuppingLight?: boolean;
    time: number;
    hidden?: boolean;
  }): void {
    this.group.visible = !params.hidden;
    if (params.hidden) return;
    this.group.position.set(params.x, 0, params.z);
    this.bodyGroup.rotation.y = Math.PI / 2 - params.facing;

    if (params.cuppingLight && this.chestMat && this.chestLight) {
      // Captain's <=3s stairwell trembling cupped light (D-006: quiet unspoken vulnerability)
      const shiver = Math.sin(params.time * 28) * 0.014;
      this.bodyGroup.position.x = shiver;
      this.bodyGroup.rotation.x = 0.2;
      const flicker = 0.7 + 0.3 * Math.sin(params.time * 19);
      this.chestMat.emissiveIntensity = 1.1 * flicker;
      this.chestLight.intensity = 0.9 * flicker;
    }
  }
}
