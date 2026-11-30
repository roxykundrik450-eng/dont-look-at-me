import * as THREE from 'three';

/**
 * Custom GLSL Shader for wall-occluded Red Gaze Cones (D-015):
 * - Diagonal scanline stripe texture (colorblind dual-channel)
 * - Serrated jittering outer edge (disabled cleanly when reduceFlash is on)
 * - Volumetric radial attenuation + crisp snapping highlight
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
      varying vec2 vUv;
      void main() {
        vUv = uv;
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
      varying vec2 vUv;

      float hash(float n) {
        return fract(sin(n) * 43758.5453123);
      }

      void main() {
        vec2 delta = vWorldPos.xz - uOrigin;
        float dist = length(delta);
        float normDist = clamp(dist / max(uRange, 0.001), 0.0, 1.0);
        float ang = atan(delta.y, delta.x);

        // Serrated micro-jitter edge (D-015) — static when reduceFlash is active
        float jitterSpeed = mix(uTime * 14.0, 0.0, uReduceFlash);
        float serration = sin(ang * 44.0 + jitterSpeed) * 0.018
                        + sin(ang * 89.0 - jitterSpeed * 1.4) * 0.011;
        float edgeMask = 1.0 - smoothstep(0.86 + serration, 1.0, normDist);

        // Diagonal scanlines for colorblind dual-channel readability
        float scanPhase = (vWorldPos.x + vWorldPos.z) * 10.5 - mix(uTime * 1.3, 0.0, uReduceFlash);
        float stripe = smoothstep(0.18, 0.72, 0.5 + 0.5 * sin(scanPhase));
        float scanMix = mix(1.0, 0.55 + 0.45 * stripe, uColorblind);

        // Vivid scorching crimson vs Act 3 cold-room pale indifferent red
        vec3 vividRed = vec3(0.95, 0.14, 0.18);
        vec3 snapHot  = vec3(1.00, 0.25, 0.20);
        vec3 coldRed  = vec3(0.82, 0.26, 0.30);
        vec3 baseColor = mix(vividRed, snapHot, uSnapped * 0.65);
        baseColor = mix(baseColor, coldRed, uIndifferent * 0.7);

        // Soft glowing rim near outer edge + brighter hot core near speaker
        float coreFalloff = pow(1.0 - normDist * 0.72, 1.35);
        float outerRim = smoothstep(0.76, 0.94, normDist) * edgeMask * 0.45;
        float alpha = (coreFalloff * 0.42 + outerRim) * edgeMask * scanMix * uOpacity;

        // Slight crisp scanline highlight on stripes
        vec3 finalColor = baseColor + vec3(0.16, 0.03, 0.04) * stripe * uColorblind;
        gl_FragColor = vec4(finalColor, clamp(alpha, 0.0, 0.78));
      }
    `,
  });
}

/**
 * Custom GLSL Shader for Protagonist Warm Concentric Ripple Light (D-015):
 * - Soft concentric warm-amber / ivory rings (instantly distinct from diagonal red cones)
 * - Responds to chest lightPower, charging expansion, burst ripple, TA involuntary leak, and Act 2 sputter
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

        // Breathing warm center core scaled by light_power (D-016: visual expression!)
        float breathe = 0.94 + 0.06 * sin(uTime * 2.2);
        float coreRadius = mix(0.16, 0.36, uPower) * breathe;
        float core = exp(-pow(r / max(coreRadius, 0.06), 2.2)) * (0.18 + 0.28 * uPower);
        core *= mix(1.0, 0.25, uStealthed);

        // Concentric gentle ripples (D-015 colorblind dual-channel)
        float ringFreq = mix(18.0, 26.0, uCharge);
        float ringWave = 0.5 + 0.5 * sin(r * ringFreq - uTime * (2.6 + uCharge * 5.0));
        float rings = smoothstep(0.68, 0.96, ringWave) * (1.0 - r) * (0.12 + uCharge * 0.44);

        // Charge progress boundary ring
        float chargeR = mix(0.15, 0.86, uCharge);
        float chargeEdge = exp(-pow((r - chargeR) / 0.036, 2.0)) * step(0.02, uCharge) * 0.72;

        // Breakthrough outward warm ripple burst
        float burstR = mix(0.12, 0.98, 1.0 - uBurst);
        float burstWave = exp(-pow((r - burstR) / 0.055, 2.0)) * uBurst * 0.92;

        // TA involuntary warm micro-leak ripple (D-008)
        float leakR = mix(0.14, 0.72, 1.0 - uLeak);
        float leakWave = exp(-pow((r - leakR) / 0.045, 2.0)) * uLeak * 0.55;

        // Act 2 sputter flicker modulation
        float sputterJitter = 1.0 - uSputter * (0.45 + 0.45 * sin(uTime * 52.0));

        float total = (core + rings * mix(0.4, 1.0, uColorblind) + chargeEdge + burstWave + leakWave) * sputterJitter;
        vec3 warmCore = vec3(1.0, 0.88, 0.62);
        vec3 warmOuter = vec3(0.96, 0.68, 0.30);
        vec3 col = mix(warmCore, warmOuter, clamp(r * 1.25, 0.0, 1.0));

        gl_FragColor = vec4(col * total, clamp(total * (1.0 - smoothstep(0.88, 1.0, r)), 0.0, 0.85));
      }
    `,
  });
}

/**
 * Custom Post-Processing ShaderPass:
 * - Breathing red-edge oppression vignette
 * - Subtle cool underwater desaturation during stealth
 * - Tactile analog film grain
 * - Optional soft corner pulse for deaf/muted accessibility (never spoils cracks)
 */
export const CinematicPostShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uRedVignette: { value: 0 },
    uStealthTint: { value: 0 },
    uColdGrade: { value: 0 },
    uHapticPulse: { value: 0 },
    uFadeBlack: { value: 0 },
    uGrainStrength: { value: 0.032 },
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

      // Subtle monochrome architectural polish + underwater cool stealth desaturation
      float luma = dot(col, vec3(0.299, 0.587, 0.114));
      vec3 underwater = mix(vec3(luma), vec3(luma * 0.84, luma * 0.90, luma * 1.02), 0.72);
      col = mix(col, underwater * 0.88, uStealthTint * 0.78);

      // Act 3 cold-room icy white-blue grade
      vec3 coldShift = col * vec3(0.92, 0.97, 1.06);
      col = mix(col, coldShift, uColdGrade * 0.55);

        // Radial vignette
      vec2 centered = vUv - 0.5;
      float dist = length(centered) * 1.414;
      float darkVig = smoothstep(0.66, 1.32, dist);
      col *= 1.0 - darkVig * (0.24 + uStealthTint * 0.18);

      // Breathing crimson pressure vignette when exposed to red gaze
      float breath = 0.88 + 0.12 * sin(uTime * 5.2);
      float redEdge = smoothstep(0.45, 1.15, dist) * uRedVignette * breath;
      col = mix(col, vec3(0.55, 0.05, 0.08), clamp(redEdge * 0.65, 0.0, 0.62));

      // Subtle accessibility corner haptic ripple (warm ivory corners, non-spoiler)
      if (uHapticPulse > 0.001) {
        float corner = smoothstep(0.78, 1.18, dist) * uHapticPulse * 0.24;
        col += vec3(0.95, 0.88, 0.72) * corner;
      }

      // Delicate film grain
      float grain = (rand(vUv * vec2(800.0, 600.0) + fract(uTime)) - 0.5) * uGrainStrength;
      col += grain;

      // Fade to absolute black (transitions / epilogue crisp cut)
      col *= (1.0 - clamp(uFadeBlack, 0.0, 1.0));

      gl_FragColor = vec4(max(col, 0.0), 1.0);
    }
  `,
};
