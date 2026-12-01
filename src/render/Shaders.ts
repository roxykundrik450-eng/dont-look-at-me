import * as THREE from 'three';

/**
 * Custom GLSL Shader for wall-occluded Red Gaze Floor Projection (D-015):
 * - Diagonal scanline stripe texture (colorblind dual-channel)
 * - Serrated jittering outer edge (disabled cleanly when reduceFlash is on)
 * - Cinema-integrated deep crimson palette (less arcade, more scorching scrutiny)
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
        float jitterSpeed = mix(uTime * 13.0, 0.0, uReduceFlash);
        float serration = sin(ang * 42.0 + jitterSpeed) * 0.017
                        + sin(ang * 86.0 - jitterSpeed * 1.35) * 0.010;
        float edgeMask = 1.0 - smoothstep(0.84 + serration, 1.0, normDist);

        // Diagonal scanlines for colorblind dual-channel readability
        float scanPhase = (vWorldPos.x + vWorldPos.z) * 9.5 - mix(uTime * 1.15, 0.0, uReduceFlash);
        float stripe = smoothstep(0.22, 0.72, 0.5 + 0.5 * sin(scanPhase));
        float scanMix = mix(1.0, 0.50 + 0.50 * stripe, uColorblind);

        // Cinema crimson scrutiny vs cold-room indifferent pale red
        vec3 vividRed = vec3(0.88, 0.14, 0.17);
        vec3 snapHot  = vec3(0.98, 0.24, 0.19);
        vec3 coldRed  = vec3(0.76, 0.24, 0.28);
        vec3 baseColor = mix(vividRed, snapHot, uSnapped * 0.65);
        baseColor = mix(baseColor, coldRed, uIndifferent * 0.7);

        float coreFalloff = pow(1.0 - normDist * 0.74, 1.3);
        float outerRim = smoothstep(0.74, 0.92, normDist) * edgeMask * 0.42;
        float alpha = (coreFalloff * 0.36 + outerRim) * edgeMask * scanMix * uOpacity;

        vec3 finalColor = baseColor + vec3(0.14, 0.02, 0.03) * stripe * uColorblind;
        gl_FragColor = vec4(finalColor, clamp(alpha, 0.0, 0.68));
      }
    `,
  });
}

/**
 * 3D Volumetric Gaze Beam Curtain Shader:
 * Rises from the raycast-clipped floor polygon up toward the NPC's eye level,
 * making crimson scrutiny feel like real hot volumetric air slicing through the 3D room!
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
        // vUv.y = 0 at origin eye height, 1 at far floor edge
        float distFade = pow(1.0 - vUv.y, 1.45);
        float heightFade = smoothstep(0.0, 0.16, vWorldPos.y) * (1.0 - smoothstep(1.15, 1.65, vWorldPos.y));
        float dustShimmer = 0.88 + 0.12 * sin(vWorldPos.x * 3.0 + vWorldPos.z * 2.5 - uTime * 1.4);

        vec3 hotCol = mix(vec3(0.85, 0.14, 0.18), vec3(1.0, 0.28, 0.22), uSnapped * 0.6);
        vec3 col = mix(hotCol, vec3(0.75, 0.28, 0.34), uIndifferent * 0.72);
        float alpha = distFade * (0.28 + 0.72 * heightFade) * dustShimmer * 0.16 * uOpacity;
        gl_FragColor = vec4(col * alpha, alpha);
      }
    `,
  });
}

/**
 * Custom GLSL Shader for Protagonist Warm Concentric Ripple Light (D-015):
 * - Soft concentric warm-amber / ivory rings (instantly distinct from diagonal red cones)
 * - Organic candlelight warmth rather than harsh neon ring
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
        float breathe = 0.94 + 0.06 * sin(uTime * 2.1);
        float coreRadius = mix(0.14, 0.34, uPower) * breathe;
        float core = exp(-pow(r / max(coreRadius, 0.06), 2.1)) * (0.16 + 0.26 * uPower);
        core *= mix(1.0, 0.22, uStealthed);

        // Concentric delicate warm ripples (D-015 colorblind dual-channel)
        float ringFreq = mix(17.0, 24.0, uCharge);
        float ringWave = 0.5 + 0.5 * sin(r * ringFreq - uTime * (2.3 + uCharge * 4.6));
        float rings = smoothstep(0.70, 0.96, ringWave) * (1.0 - r) * (0.10 + uCharge * 0.42);

        // Charge progress boundary ring
        float chargeR = mix(0.14, 0.84, uCharge);
        float chargeEdge = exp(-pow((r - chargeR) / 0.036, 2.0)) * step(0.02, uCharge) * 0.68;

        // Breakthrough outward warm ripple burst
        float burstR = mix(0.12, 0.98, 1.0 - uBurst);
        float burstWave = exp(-pow((r - burstR) / 0.055, 2.0)) * uBurst * 0.88;

        // TA involuntary warm micro-leak ripple (D-008)
        float leakR = mix(0.14, 0.72, 1.0 - uLeak);
        float leakWave = exp(-pow((r - leakR) / 0.048, 2.0)) * uLeak * 0.56;

        // Act 2 sputter flicker modulation
        float sputterJitter = 1.0 - uSputter * (0.45 + 0.45 * sin(uTime * 52.0));

        float total = (core + rings * mix(0.4, 1.0, uColorblind) + chargeEdge + burstWave + leakWave) * sputterJitter;
        vec3 warmCore = vec3(1.0, 0.89, 0.64);
        vec3 warmOuter = vec3(0.96, 0.65, 0.28);
        vec3 col = mix(warmCore, warmOuter, clamp(r * 1.25, 0.0, 1.0));

        gl_FragColor = vec4(col * total, clamp(total * (1.0 - smoothstep(0.86, 1.0, r)), 0.0, 0.82));
      }
    `,
  });
}

/**
 * Diegetic 3D World-Space Gameplay Ring (ZERO numeric HUD!):
 * Immediately communicates all 3 tactile rules right around the protagonist's feet:
 * - Light Charge: smooth clockwise golden arc (0 -> 360 deg); shudders orange in 1 gaze;
 *   turns jagged crimson draining backward in >=2 gazes!
 * - Unstealthed Red Exposure: tightening jagged crimson pressure ring as 1.8s recoil nears!
 * - Stealth Cloak: sleek cool translucent cocoon ring that shimmers gently when red gaze glides over you!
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

        // Angle clockwise starting from top (-Z / north in world space)
        float ang = atan(p.x, -p.y); // -PI..PI
        float normAng = fract(ang / 6.2831853);

        vec3 outCol = vec3(0.0);
        float outAlpha = 0.0;

        // 1. Light Charge Radial Progress Arc (outer crisp ring r ~ 0.72)
        if (uCharge > 0.015) {
          float jitter = uGazeCount >= 1.5
            ? sin(ang * 24.0 + uTime * 42.0) * 0.025
            : uGazeCount >= 0.5
              ? sin(ang * 14.0 + uTime * 22.0) * 0.012
              : 0.0;
          float trackBand = exp(-pow((r - 0.72) / 0.032, 2.0));
          float fillMask = step(normAng, uCharge);
          float leadSpark = exp(-pow(abs(normAng - uCharge) / 0.028, 2.0)) * exp(-pow((r - 0.72) / 0.06, 2.0));

          // Color clearly encodes Rule 2: calm gold (0 gaze) -> tense amber (1 gaze) -> fractured crimson (>=2 gazes)
          vec3 cleanGold = vec3(1.0, 0.90, 0.62);
          vec3 gritAmber = vec3(1.0, 0.56, 0.20);
          vec3 lockRed   = vec3(1.0, 0.20, 0.22);
          vec3 arcCol = uGazeCount >= 1.5 ? lockRed : (uGazeCount >= 0.5 ? gritAmber : cleanGold);

          float sputterMod = 1.0 - uSputter * (0.45 + 0.45 * sin(uTime * 54.0));
          float arcBand = exp(-pow((r - (0.72 + jitter)) / 0.042, 2.0));

          outCol += arcCol * (trackBand * 0.16 + arcBand * fillMask * 0.92 + leadSpark * 1.1) * sputterMod;
          outAlpha += (trackBand * 0.16 + arcBand * fillMask * 0.85 + leadSpark * 0.95) * sputterMod;
        }

        // 2. Unstealthed Red Exposure Pressure Ring (tightens inward as 1.80s recoil nears!)
        if (uExposure > 0.02 && uStealthed < 0.5) {
          float targetR = mix(0.88, 0.44, uExposure);
          float teeth = sin(ang * 28.0 - uTime * 16.0) * 0.018 * uExposure;
          float ring = exp(-pow((r - (targetR + teeth)) / 0.036, 2.0));
          vec3 dangerCol = vec3(0.98, 0.18, 0.20);
          float pulse = 0.75 + 0.25 * sin(uTime * 18.0);
          outCol += dangerCol * ring * (0.35 + 0.65 * uExposure) * pulse;
          outAlpha += ring * (0.32 + 0.58 * uExposure) * pulse;
        }

        // 3. Silky Stealth Cocoon Ring + Red Gaze Deflection Shimmer (immediately communicates "J hides me!")
        if (uStealthed > 0.05) {
          float dash = smoothstep(0.25, 0.65, 0.5 + 0.5 * sin(ang * 12.0 + uTime * 2.0));
          float cloakR = 0.58 + 0.02 * sin(uTime * 3.0);
          float cloakRing = exp(-pow((r - cloakR) / 0.032, 2.0)) * (0.45 + 0.55 * dash);
          float deflectWave = exp(-pow((r - (0.64 + 0.14 * sin(uTime * 14.0))) / 0.05, 2.0)) * uStealthDeflect;
          vec3 coolShield = vec3(0.56, 0.76, 0.98);
          vec3 deflectCol = vec3(0.82, 0.92, 1.0);
          outCol += (coolShield * cloakRing * 0.48 + deflectCol * deflectWave * 0.85) * uStealthed;
          outAlpha += (cloakRing * 0.42 + deflectWave * 0.72) * uStealthed;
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
      uBurst: { value: 0 }, // 1.0 right at burst -> decays smoothly to 0.0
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

        float progress = 1.0 - uBurst; // 0 -> 1 outward
        float waveR = mix(0.08, 0.96, pow(progress, 0.65));
        float mainRing = exp(-pow((r - waveR) / 0.065, 2.0));
        float innerGlow = exp(-pow((r - waveR * 0.82) / 0.16, 2.0)) * 0.32;
        float fade = pow(uBurst, 0.75) * (1.0 - smoothstep(0.88, 1.0, r));

        vec3 col = mix(vec3(1.0, 0.94, 0.74), vec3(1.0, 0.74, 0.36), r);
        float a = (mainRing + innerGlow) * fade * 0.92;
        gl_FragColor = vec4(col * a, a);
      }
    `,
  });
}

/**
 * Volumetric Window God-Ray Shader:
 * Soft diagonal golden-hour or blue-hour sunbeams slanting through 3D campus windows.
 */
export function createSunbeamMaterial(colorHex: number, opacity = 0.22): THREE.ShaderMaterial {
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
        // Soft edge feather across width (u) and gradual decay from window (v=1) toward floor (v=0)
        float sideFade = smoothstep(0.0, 0.28, vUv.x) * (1.0 - smoothstep(0.72, 1.0, vUv.x));
        float lenFade = smoothstep(1.0, 0.84, vUv.y) * pow(vUv.y, 1.3);
        float mote = 0.90 + 0.10 * sin(vUv.x * 16.0 + uTime * 0.45) * cos(vUv.y * 12.0 - uTime * 0.3);
        float a = sideFade * lenFade * mote * uOpacity;
        gl_FragColor = vec4(uColor * a, a);
      }
    `,
  });
}

/**
 * Custom Post-Processing ShaderPass:
 * - Warm-vs-cool filmic color grading (golden sunset / tender blue hour / stark cold fluorescent)
 * - Breathing red-edge scrutiny vignette
 * - Underwater cool desaturation & gentle tunnel focus during stealth
 * - Tactile 35mm film grain & optional deaf/muted corner haptic pulse
 */
export const CinematicPostShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uRedVignette: { value: 0 },
    uStealthTint: { value: 0 },
    uColdGrade: { value: 0 },
    uWarmGrade: { value: 0 },
    uHapticPulse: { value: 0 },
    uFadeBlack: { value: 0 },
    uGrainStrength: { value: 0.028 },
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
    uniform float uStealthTint;
    uniform float uColdGrade;
    uniform float uWarmGrade;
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

      // Subtle nostalgic golden-hour film warmth (Acts 1, 2, 3)
      vec3 warmFilm = col * vec3(1.05, 1.01, 0.93) + vec3(0.012, 0.006, 0.0);
      col = mix(col, warmFilm, uWarmGrade * 0.65);

      // Underwater cool muffled desaturation during stealth
      float luma = dot(col, vec3(0.299, 0.587, 0.114));
      vec3 underwater = mix(vec3(luma), vec3(luma * 0.80, luma * 0.89, luma * 1.04), 0.72);
      col = mix(col, underwater * 0.86, uStealthTint * 0.82);

      // Act 3 cold-room icy fluorescent grade
      vec3 coldShift = col * vec3(0.91, 0.97, 1.08);
      col = mix(col, coldShift, uColdGrade * 0.6);

      // Subtle cinematic vignette (tightens gently when curling into stealth)
      vec2 centered = vUv - 0.5;
      float dist = length(centered) * 1.414;
      float darkVig = smoothstep(0.62, 1.32, dist);
      col *= 1.0 - darkVig * (0.22 + uStealthTint * 0.24);

      // Breathing crimson pressure vignette when exposed to red gaze
      float breath = 0.88 + 0.12 * sin(uTime * 5.2);
      float redEdge = smoothstep(0.42, 1.14, dist) * uRedVignette * breath;
      col = mix(col, vec3(0.56, 0.05, 0.08), clamp(redEdge * 0.62, 0.0, 0.58));

      // Subtle accessibility corner haptic ripple (warm ivory corners, non-spoiler)
      if (uHapticPulse > 0.001) {
        float corner = smoothstep(0.78, 1.18, dist) * uHapticPulse * 0.24;
        col += vec3(0.95, 0.88, 0.72) * corner;
      }

      // Delicate 35mm analog film grain
      float grain = (rand(vUv * vec2(800.0, 600.0) + fract(uTime)) - 0.5) * uGrainStrength;
      col += grain;

      // Fade to absolute black (transitions / epilogue crisp cut)
      col *= (1.0 - clamp(uFadeBlack, 0.0, 1.0));

      gl_FragColor = vec4(max(col, 0.0), 1.0);
    }
  `,
};
