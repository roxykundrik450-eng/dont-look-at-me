import * as THREE from 'three';

/**
 * Custom GLSL Shader for wall-occluded Red Gaze Floor Projection (D-015):
 * - High-contrast scorching crimson against monochrome graphite floor
 * - Crisp diagonal scanline stripe texture (colorblind dual-channel)
 * - Serrated micro-jitter outer arc & side edges (static when reduceFlash is on)
 */
export function createGazeConeMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.NormalBlending,
    uniforms: {
      uTime: { value: 0 },
      uOrigin: { value: new THREE.Vector2(0, 0) },
      uRange: { value: 4.0 },
      uSnapped: { value: 0.0 },
      uIndifferent: { value: 0.0 },
      uOpacity: { value: 1.0 },
      uColorblind: { value: 1.0 },
      uReduceFlash: { value: 0.0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec2 uOrigin;
      uniform float uRange;
      uniform float uSnapped;
      uniform float uIndifferent;
      uniform float uOpacity;
      uniform float uColorblind;
      uniform float uReduceFlash;

      varying vec3 vWorldPos;

      void main() {
        vec2 delta = vWorldPos.xz - uOrigin;
        float dist = length(delta);
        float normDist = clamp(dist / max(uRange, 0.001), 0.0, 1.0);
        float ang = atan(delta.y, delta.x);

        // Serrated micro-jitter outer edge (D-015) — static when reduceFlash is active
        float jitterSpeed = mix(uTime * 14.0, 0.0, uReduceFlash);
        float serration = sin(ang * 46.0 + jitterSpeed) * 0.018
                        + sin(ang * 92.0 - jitterSpeed * 1.35) * 0.011;
        float edgeMask = 1.0 - smoothstep(0.87 + serration, 0.995, normDist);

        // Crisp diagonal scanlines for instant dual-channel readability (D-015)
        float scanPhase = (vWorldPos.x - vWorldPos.z) * 11.5 - mix(uTime * 1.4, 0.0, uReduceFlash);
        float stripe = smoothstep(0.28, 0.68, 0.5 + 0.5 * sin(scanPhase));
        float scanMix = mix(1.0, 0.44 + 0.56 * stripe, uColorblind);

        // Stark crimson scrutiny against monochrome world
        vec3 vividRed = vec3(0.92, 0.11, 0.16);
        vec3 snapHot  = vec3(1.00, 0.22, 0.18);
        vec3 coldRed  = vec3(0.82, 0.20, 0.26);
        vec3 baseColor = mix(vividRed, snapHot, uSnapped * 0.75);
        baseColor = mix(baseColor, coldRed, uIndifferent * 0.65);

        float originHot = exp(-normDist * 2.6) * 0.26;
        float coreFalloff = pow(1.0 - normDist * 0.62, 1.15);
        // Razor-crisp serrated outer arc boundary so cover dead-zones read at a glance
        float outerRim = smoothstep(0.80 + serration, 0.90 + serration, normDist) * edgeMask * 0.62;
        float alpha = ((coreFalloff * 0.44 + originHot) * scanMix + outerRim) * edgeMask * uOpacity;

        vec3 finalColor = baseColor + vec3(0.16, 0.03, 0.04) * (stripe * uColorblind + outerRim);
        gl_FragColor = vec4(finalColor, clamp(alpha, 0.0, 0.78));
      }
    `,
  });
}

/**
 * 3D Volumetric Gaze Beam Curtain Shader:
 * Rises from the raycast-clipped floor polygon up toward the NPC's eye level,
 * slicing through the dark monochrome room as a crisp crimson light curtain.
 */
export function createVolumetricGazeMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uSnapped: { value: 0.0 },
      uIndifferent: { value: 0.0 },
      uOpacity: { value: 1.0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uSnapped;
      uniform float uIndifferent;
      uniform float uOpacity;
      varying vec2 vUv;
      varying vec3 vWorldPos;

      void main() {
        float distFade = pow(1.0 - vUv.y, 1.55);
        float heightFade = smoothstep(0.0, 0.14, vWorldPos.y) * (1.0 - smoothstep(1.05, 1.55, vWorldPos.y));
        float dustShimmer = 0.90 + 0.10 * sin(vWorldPos.x * 3.5 + vWorldPos.z * 2.8 - uTime * 1.3);

        vec3 hotCol = mix(vec3(0.90, 0.11, 0.16), vec3(1.0, 0.25, 0.20), uSnapped * 0.7);
        vec3 col = mix(hotCol, vec3(0.78, 0.22, 0.28), uIndifferent * 0.65);
        float alpha = distFade * (0.24 + 0.76 * heightFade) * dustShimmer * 0.14 * uOpacity;
        gl_FragColor = vec4(col * alpha, alpha);
      }
    `,
  });
}

/**
 * Custom GLSL Shader for Protagonist Warm Concentric Ripple Light (D-015):
 * - Soft concentric warm-ivory / candlelight rings (instantly distinct from diagonal red cones)
 * - Scales resting halo radius strictly by `light_power` (D-016 visual expression)
 * - Displays exact `LIGHT_BURST_RADIUS` reach boundary while charging so players see what their pulse will hit!
 */
export function createWarmRippleMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPower: { value: 0.8 },
      uCharge: { value: 0.0 },
      uBurst: { value: 0.0 },
      uLeak: { value: 0.0 },
      uStealthed: { value: 0.0 },
      uSputter: { value: 0.0 },
      uColorblind: { value: 1.0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uPower;
      uniform float uCharge;
      uniform float uBurst;
      uniform float uLeak;
      uniform float uStealthed;
      uniform float uSputter;
      uniform float uColorblind;

      varying vec2 vUv;

      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        if (r > 1.0) discard;

        // Organic breathing warm core scaled by light_power (D-016: pure visual expression)
        // Plane is 4.84m wide (radius 2.42m = 145px LIGHT_BURST_RADIUS at r = 1.0!)
        float breathe = 0.95 + 0.05 * sin(uTime * 2.2);
        float coreRadius = mix(0.11, 0.42, uPower) * breathe;
        float core = exp(-pow(r / max(coreRadius, 0.05), 1.95)) * (0.18 + 0.36 * uPower);
        // Subtle resting concentric ember rim so player always reads their current light_power on dark/cold floors
        float emberRim = exp(-pow((r - coreRadius * 0.92) / 0.026, 2.0)) * (0.08 + 0.22 * uPower);
        float baseGlow = (core + emberRim) * mix(1.0, 0.14, uStealthed);

        // Concentric delicate warm ripples expanding outward during charge (D-015 colorblind dual-channel)
        float ringFreq = mix(18.0, 26.0, uCharge);
        float ringWave = 0.5 + 0.5 * sin(r * ringFreq - uTime * (2.4 + uCharge * 5.0));
        float rings = smoothstep(0.68, 0.96, ringWave) * (1.0 - r) * (0.08 * uPower * (1.0 - uStealthed) + uCharge * 0.46);

        // Expanding charge wave front (0 -> r=0.96 exact LIGHT_BURST_RADIUS!)
        float chargeR = mix(0.14, 0.95, uCharge);
        float chargeEdge = exp(-pow((r - chargeR) / 0.032, 2.0)) * step(0.02, uCharge) * 0.78;
        // Faint dotted reach preview ring at r=0.95 while charging so player knows exact burst reach!
        float ang = atan(p.y, p.x);
        float reachDots = smoothstep(0.35, 0.75, 0.5 + 0.5 * sin(ang * 24.0));
        float reachPreview = exp(-pow((r - 0.95) / 0.016, 2.0)) * reachDots * step(0.03, uCharge) * 0.34;

        // Breakthrough outward warm ripple burst
        float burstR = mix(0.12, 0.98, 1.0 - uBurst);
        float burstWave = exp(-pow((r - burstR) / 0.052, 2.0)) * uBurst * 0.92;

        // TA involuntary warm micro-leak ripple (D-008: tender involuntarily escaping ring)
        float leakR = mix(0.12, 0.68, 1.0 - uLeak);
        float leakWave = exp(-pow((r - leakR) / 0.042, 2.0)) * uLeak * 0.68;

        // Act 2 sputter flicker modulation
        float sputterJitter = 1.0 - uSputter * (0.48 + 0.48 * sin(uTime * 54.0));

        float total = (baseGlow + rings * mix(0.45, 1.0, uColorblind) + chargeEdge + reachPreview + burstWave + leakWave) * sputterJitter;
        vec3 warmCore = vec3(1.0, 0.94, 0.76);
        vec3 warmOuter = vec3(0.97, 0.72, 0.32);
        vec3 col = mix(warmCore, warmOuter, clamp(r * 1.15, 0.0, 1.0));

        gl_FragColor = vec4(col * total, clamp(total * (1.0 - smoothstep(0.93, 1.0, r)), 0.0, 0.88));
      }
    `,
  });
}

/**
 * Diegetic 3D World-Space Gameplay Ring (ZERO numeric HUD!):
 * Immediately communicates all 3 tactile rules right around the protagonist's feet:
 * - Light Charge: smooth clockwise warm-ivory arc (0 -> 360 deg); shudders amber in 1 gaze;
 *   turns jagged crimson draining backward in >=2 gazes!
 * - Unstealthed Red Exposure: tightening jagged crimson pressure ring as 1.8s recoil nears!
 * - Stealth Shell: quiet ash-silver dashed cocoon ring that shimmers gently when red gaze glides harmlessly over!
 */
export function createDiegeticChargeArcMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uCharge: { value: 0 },
      uGazeCount: { value: 0 },
      uExposure: { value: 0 },
      uStealthed: { value: 0 },
      uStealthDeflect: { value: 0 },
      uSputter: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uCharge;
      uniform float uGazeCount;
      uniform float uExposure;
      uniform float uStealthed;
      uniform float uStealthDeflect;
      uniform float uSputter;
      varying vec2 vUv;

      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        if (r > 1.0 || r < 0.25) discard;

        float ang = atan(p.x, -p.y);
        float normAng = fract(ang / 6.2831853);

        vec3 outCol = vec3(0.0);
        float outAlpha = 0.0;

        // 1. Light Charge Radial Progress Arc (outer crisp ring r ~ 0.72)
        if (uCharge > 0.015) {
          float jitter = uGazeCount >= 1.5
            ? sin(ang * 24.0 + uTime * 42.0) * 0.028
            : uGazeCount >= 0.5
              ? sin(ang * 14.0 + uTime * 22.0) * 0.014
              : 0.0;
          float trackBand = exp(-pow((r - 0.72) / 0.030, 2.0));
          float fillMask = step(normAng, uCharge);
          float leadSpark = exp(-pow(abs(normAng - uCharge) / 0.028, 2.0)) * exp(-pow((r - 0.72) / 0.06, 2.0));

          vec3 cleanGold = vec3(1.0, 0.92, 0.68);
          vec3 gritAmber = vec3(1.0, 0.58, 0.22);
          vec3 lockRed   = vec3(1.0, 0.16, 0.20);
          vec3 arcCol = uGazeCount >= 1.5 ? lockRed : (uGazeCount >= 0.5 ? gritAmber : cleanGold);

          float sputterMod = 1.0 - uSputter * (0.48 + 0.48 * sin(uTime * 54.0));
          float arcBand = exp(-pow((r - (0.72 + jitter)) / 0.042, 2.0));

          outCol += arcCol * (trackBand * 0.18 + arcBand * fillMask * 0.95 + leadSpark * 1.15) * sputterMod;
          outAlpha += (trackBand * 0.18 + arcBand * fillMask * 0.88 + leadSpark * 0.96) * sputterMod;
        }

        // 2. Unstealthed Red Exposure Pressure Ring (tightens inward as 1.80s recoil nears!)
        if (uExposure > 0.02 && uStealthed < 0.5) {
          float targetR = mix(0.90, 0.42, uExposure);
          float teeth = sin(ang * 28.0 - uTime * 16.0) * 0.020 * uExposure;
          float ring = exp(-pow((r - (targetR + teeth)) / 0.036, 2.0));
          vec3 dangerCol = vec3(0.98, 0.15, 0.18);
          float pulse = 0.76 + 0.24 * sin(uTime * 18.0);
          outCol += dangerCol * ring * (0.38 + 0.62 * uExposure) * pulse;
          outAlpha += ring * (0.35 + 0.60 * uExposure) * pulse;
        }

        // 3. Monochrome Ash-Silver Stealth Shell + Gaze Deflection Shimmer
        if (uStealthed > 0.05) {
          float dash = smoothstep(0.28, 0.68, 0.5 + 0.5 * sin(ang * 12.0 + uTime * 1.8));
          float cloakR = 0.56 + 0.016 * sin(uTime * 2.6);
          float cloakRing = exp(-pow((r - cloakR) / 0.028, 2.0)) * (0.40 + 0.60 * dash);
          float deflectWave = exp(-pow((r - (0.64 + 0.14 * sin(uTime * 13.0))) / 0.046, 2.0)) * uStealthDeflect;
          vec3 ashShield = vec3(0.74, 0.78, 0.85);
          vec3 deflectCol = vec3(0.92, 0.95, 1.0);
          outCol += (ashShield * cloakRing * 0.42 + deflectCol * deflectWave * 0.85) * uStealthed;
          outAlpha += (cloakRing * 0.38 + deflectWave * 0.72) * uStealthed;
        }

        if (outAlpha < 0.005) discard;
        gl_FragColor = vec4(outCol, clamp(outAlpha, 0.0, 0.92));
      }
    `,
  });
}

/**
 * 3D Expanding Warm Light Burst Shockwave Ring:
 * Sweeps outward across exact LIGHT_BURST_RADIUS when a Light Charge breaks through at 100%!
 */
export function createBurstWaveMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uBurst: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uBurst;
      varying vec2 vUv;
      void main() {
        if (uBurst <= 0.005) discard;
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        if (r > 1.0) discard;

        float progress = 1.0 - uBurst;
        float waveR = mix(0.08, 0.96, pow(progress, 0.65));
        float mainRing = exp(-pow((r - waveR) / 0.062, 2.0));
        float innerGlow = exp(-pow((r - waveR * 0.82) / 0.16, 2.0)) * 0.30;
        float fade = pow(uBurst, 0.75) * (1.0 - smoothstep(0.88, 1.0, r));

        vec3 col = mix(vec3(1.0, 0.95, 0.78), vec3(0.98, 0.74, 0.35), r);
        float a = (mainRing + innerGlow) * fade * 0.94;
        gl_FragColor = vec4(col * a, a);
      }
    `,
  });
}

/**
 * Volumetric Window Light-Shaft Shader:
 * Crisp pale silver-ash architectural light beams slanting through monochrome campus windows.
 */
export function createSunbeamMaterial(colorHex: number, opacity = 0.16): THREE.ShaderMaterial {
  const c = new THREE.Color(colorHex);
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: c },
      uOpacity: { value: opacity },
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        float sideFade = smoothstep(0.0, 0.26, vUv.x) * (1.0 - smoothstep(0.74, 1.0, vUv.x));
        float lenFade = smoothstep(1.0, 0.82, vUv.y) * pow(vUv.y, 1.35);
        float mote = 0.92 + 0.08 * sin(vUv.x * 14.0 + uTime * 0.4) * cos(vUv.y * 10.0 - uTime * 0.28);
        float a = sideFade * lenFade * mote * uOpacity;
        gl_FragColor = vec4(uColor * a, a);
      }
    `,
  });
}

/**
 * Custom Post-Processing ShaderPass (GDD Direction: Stark Monochrome Chiaroscuro + Crimson + Warm Ember):
 * - Enforces pure silver-halide monochrome architectural contrast while selectively preserving
 *   100% of Crimson Gaze scrutiny and Warm-Gold Protagonist/Door Light!
 * - Subtle dark-red edge resistance while charging Light (`stealth-and-light/design.md` L62)
 * - Breathing crimson scrutiny vignette when exposed to red gaze
 * - Underwater muffled charcoal-ash sink during Stealth
 * - Tactile 35mm analog grain & optional deaf/muted corner haptic pulse
 */
export const CinematicPostShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uRedVignette: { value: 0 },
    uChargeTension: { value: 0 },
    uStealthTint: { value: 0 },
    uColdGrade: { value: 0 },
    uHapticPulse: { value: 0 },
    uFadeBlack: { value: 0 },
    uGrainStrength: { value: 0.026 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uRedVignette;
    uniform float uChargeTension;
    uniform float uStealthTint;
    uniform float uColdGrade;
    uniform float uHapticPulse;
    uniform float uFadeBlack;
    uniform float uGrainStrength;

    varying vec2 vUv;

    float rand(vec2 co) {
      return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453);
    }

    void main() {
      vec4 tex = texture2D(tDiffuse, vUv);
      vec3 col = tex.rgb;

      // Selective Noir Chiaroscuro: keep architecture crisp monochrome charcoal/ash,
      // while preserving pure Crimson Gaze & Warm Candlelight Gold!
      float luma = dot(col, vec3(0.299, 0.587, 0.114));
      float redness = max(0.0, col.r - max(col.g, col.b) * 1.18);
      float warmth  = max(0.0, min(col.r, col.g * 1.08) - col.b * 1.12);
      float coolBox = max(0.0, col.b - col.r * 1.10);
      float semanticKeep = clamp(redness * 3.2 + warmth * 2.6 + coolBox * 1.4, 0.0, 1.0);

      // Crisp silver-graphite monochrome curve on non-semantic surfaces
      vec3 mono = vec3(pow(max(luma, 0.0), 1.04)) * vec3(0.97, 0.98, 1.01);
      col = mix(mono, col, mix(0.18, 1.0, semanticKeep));

      // Underwater muffled charcoal-slate sink during Stealth ("角色略微缩小融入灰阶")
      float sLuma = dot(col, vec3(0.299, 0.587, 0.114));
      vec3 underwater = vec3(sLuma * 0.84, sLuma * 0.88, sLuma * 0.95);
      col = mix(col, underwater, uStealthTint * 0.72);

      // Act 3 Cold Room sterile fluorescent ice-white shift (keep chest ember & crimson beam vivid!)
      vec3 coldShift = mix(vec3(luma), col, max(0.55, semanticKeep)) * vec3(0.94, 0.98, 1.05);
      col = mix(col, coldShift, uColdGrade * (1.0 - semanticKeep * 0.75) * 0.65);

      // Subtle architectural vignette (tightens gently when curling into stealth shell)
      vec2 centered = vUv - 0.5;
      float dist = length(centered) * 1.414;
      float darkVig = smoothstep(0.64, 1.34, dist);
      col *= 1.0 - darkVig * (0.24 + uStealthTint * 0.22);

      // Psychological dark-crimson edge resistance while holding Light Charge (design.md L62)
      float chargeEdge = smoothstep(0.56, 1.24, dist) * uChargeTension;
      col = mix(col, vec3(0.36, 0.04, 0.06), clamp(chargeEdge * 0.42, 0.0, 0.36));

      // Breathing scorching crimson pressure vignette when exposed to red gaze
      float breath = 0.88 + 0.12 * sin(uTime * 5.6);
      float redEdge = smoothstep(0.42, 1.14, dist) * uRedVignette * breath;
      col = mix(col, vec3(0.58, 0.05, 0.08), clamp(redEdge * 0.64, 0.0, 0.60));

      // Accessibility corner haptic ripple (warm ivory corners, non-spoiler)
      if (uHapticPulse > 0.001) {
        float corner = smoothstep(0.78, 1.18, dist) * uHapticPulse * 0.26;
        col += vec3(0.96, 0.90, 0.74) * corner;
      }

      // Delicate 35mm analog film grain
      float grain = (rand(vUv * vec2(800.0, 600.0) + fract(uTime)) - 0.5) * uGrainStrength;
      col += grain;

      // Fade to absolute black (transitions / epilogue crisp 'ka' cut)
      col *= (1.0 - clamp(uFadeBlack, 0.0, 1.0));

      gl_FragColor = vec4(max(col, 0.0), 1.0);
    }
  `,
};
