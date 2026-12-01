import * as THREE from 'three';

/**
 * Injects subtle cinematic Fresnel rim-backlighting into any MeshStandardMaterial
 * so character silhouettes and sculpted architectural props separate softly from
 * atmospheric dark shadows (INSIDE / Kentucky Route Zero chiaroscuro feel).
 */
export function applyRimLighting(
  material: THREE.MeshStandardMaterial,
  options: { color?: number; power?: number; strength?: number } = {}
): THREE.MeshStandardMaterial {
  const rimColor = new THREE.Color(options.color ?? 0xc8d6e8);
  const rimPower = options.power ?? 3.1;
  const rimStrength = options.strength ?? 0.28;

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uRimColor = { value: rimColor };
    shader.uniforms.uRimPower = { value: rimPower };
    shader.uniforms.uRimStrength = { value: rimStrength };

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform vec3 uRimColor;
        uniform float uRimPower;
        uniform float uRimStrength;`
      )
      .replace(
        '#include <dithering_fragment>',
        `vec3 rimViewDir = normalize(vViewPosition);
        float rimNdotV = clamp(abs(dot(normalize(normal), rimViewDir)), 0.0, 1.0);
        float rimFactor = pow(1.0 - rimNdotV, uRimPower) * uRimStrength;
        gl_FragColor.rgb += uRimColor * rimFactor;
        #include <dithering_fragment>`
      );
  };
  // Share ONE compiled GLSL program across all rim-lit materials (parameters pass via uniforms!)
  material.customProgramCacheKey = () => 'cinematic_rim_v1';
  return material;
}

/**
 * Custom GLSL Shader for wall- & desk-occluded Red Gaze Floor Projection (D-015):
 * - Deep moody theatrical dark-crimson scrutiny pool (NEVER flat candy-cane red tape!)
 * - Ultra-fine architectural diagonal etching lines for refined dual-channel colorblind clarity
 * - Crisp, organically trembling outer arc boundary cleanly sheared by cover desks & pillars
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

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float valueNoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      void main() {
        vec2 delta = vWorldPos.xz - uOrigin;
        float dist = length(delta);
        float normDist = clamp(dist / max(uRange, 0.001), 0.0, 1.0);
        float ang = atan(delta.y, delta.x);

        float motionTime = mix(uTime, 0.0, uReduceFlash);
        float breath = 0.95 + 0.05 * sin(motionTime * 2.4 + dist * 0.6);

        // Crisp subtle micro-serrated outer arc boundary (D-015) — clean & taut, not blobby!
        float serration = sin(ang * 56.0 + motionTime * 9.0) * 0.007
                        + sin(ang * 112.0 - motionTime * 11.5) * 0.004;
        float edgeMask = 1.0 - smoothstep(0.935 + serration, 0.998, normDist);

        // Soft drifting spotlight mist texture inside cone
        float haze = 0.86 + 0.14 * valueNoise(vWorldPos.xz * 1.35 - vec2(motionTime * 0.18, motionTime * 0.12));

        // Refined hairline diagonal etching (fine editorial engraving, 100% readable D-015 dual-channel!)
        float diagCoord = (vWorldPos.x - vWorldPos.z) * 32.0 - motionTime * 1.1;
        float fineHatch = smoothstep(0.42, 0.84, 0.5 + 0.5 * sin(diagCoord));
        float hatchMod = mix(1.0, 0.74 + 0.26 * fineHatch, uColorblind);

        // Moody theatre crimson palette (vivid enough even against pale-blue Act 3 Cold Room!)
        vec3 deepCrimson = vec3(0.76, 0.09, 0.14);
        vec3 snapCrimson = vec3(0.96, 0.18, 0.18);
        vec3 coldCrimson = vec3(0.74, 0.14, 0.20);
        vec3 baseColor = mix(deepCrimson, snapCrimson, uSnapped * 0.78);
        baseColor = mix(baseColor, coldCrimson, uIndifferent * 0.65);

        // Soft luminous focal falloff from observer origin outward
        float originHot = exp(-normDist * 2.9) * 0.30;
        float poolFalloff = pow(1.0 - normDist * 0.52, 1.25) * 0.44;
        // Thin crisp etched outer rim so safe cover shadow edges read instantaneously
        float outerRim = smoothstep(0.905 + serration, 0.945 + serration, normDist) * edgeMask * 0.42;
        float hatchEtch = fineHatch * uColorblind * (0.09 + 0.08 * uSnapped);

        float alpha = ((poolFalloff + originHot) * hatchMod * haze + outerRim) * breath * edgeMask * uOpacity;
        vec3 finalColor = baseColor * (0.94 + 0.24 * originHot) + vec3(0.26, 0.04, 0.06) * (hatchEtch + outerRim * 0.9);

        gl_FragColor = vec4(finalColor, clamp(alpha, 0.0, 0.72));
      }
    `,
  });
}

/**
 * 3D Volumetric Crimson Gaze Fog Curtain Shader:
 * Atmospheric crimson theatrical spotlight cone cutting visibly through misty room air,
 * cleanly sheared by occluding desks & pillars into dark quiet safety pockets.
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
      uReduceFlash: { value: 0.0 },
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
      uniform float uReduceFlash;

      varying vec2 vUv;
      varying vec3 vWorldPos;

      float hash21(vec2 p) {
        p = fract(p * vec2(234.34, 435.345));
        p += dot(p, p + 34.23);
        return fract(p.x * p.y);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
          mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      void main() {
        float motionTime = mix(uTime, 0.0, uReduceFlash);
        float distFade = pow(1.0 - clamp(vUv.y, 0.0, 1.0), 1.18);
        float heightFade = smoothstep(0.02, 0.22, vWorldPos.y) * (1.0 - smoothstep(1.20, 1.95, vWorldPos.y));
        float wispA = noise(vec2(vWorldPos.x * 1.5 + motionTime * 0.14, vWorldPos.z * 1.5 - motionTime * 0.10));
        float wispB = noise(vec2(vWorldPos.y * 2.1 - motionTime * 0.18, (vWorldPos.x + vWorldPos.z) * 1.0));
        float mist = 0.72 + 0.42 * (wispA * 0.6 + wispB * 0.4);
        float rayRib = 0.88 + 0.12 * sin(vUv.x * 24.0 + motionTime * 0.5);

        vec3 baseRed = mix(vec3(0.86, 0.10, 0.16), vec3(1.0, 0.22, 0.18), uSnapped * 0.72);
        vec3 col = mix(baseRed, vec3(0.76, 0.16, 0.24), uIndifferent * 0.65);
        float intensity = mix(0.28, 0.38, uSnapped);
        float alpha = distFade * (0.30 + 0.70 * heightFade) * mist * rayRib * intensity * uOpacity;

        gl_FragColor = vec4(col * alpha, alpha);
      }
    `,
  });
}

/**
 * Custom GLSL Shader for Protagonist Warm Amber Candlelight Pool & Concentric Ripples (D-015):
 * - Restrained honey-amber candlelight pool that illuminates nearby floor grain WITHOUT clipping white
 * - Delicate hairline concentric water-like ripples (unmistakable D-015 dual-channel vs red etching)
 * - Exact `LIGHT_BURST_RADIUS` dotted boundary while charging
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

        float candleFlicker = 0.96 + 0.04 * sin(uTime * 2.1) + 0.014 * sin(uTime * 5.7);
        float coreRadius = mix(0.11, 0.44, uPower) * candleFlicker;

        // Soft velvety amber floor illumination pool (restrained brightness -> never clips to white!)
        float warmPool = exp(-pow(r / max(coreRadius, 0.05), 1.9)) * (0.12 + 0.24 * uPower);
        float softHalo = exp(-pow(r / max(coreRadius * 1.75, 0.14), 2.1)) * (0.05 + 0.12 * uPower);
        float emberRim = exp(-pow((r - coreRadius * 0.92) / 0.020, 2.0)) * (0.04 + 0.10 * uPower);
        float baseGlow = (warmPool + softHalo + emberRim) * mix(1.0, 0.10, uStealthed);

        // Delicate concentric candlelight ripples (D-015 colorblind dual-channel)
        float ringFreq = mix(18.0, 25.0, uCharge);
        float ringWave = 0.5 + 0.5 * sin(r * ringFreq - uTime * (1.7 + uCharge * 4.0));
        float rings = smoothstep(0.78, 0.98, ringWave) * pow(1.0 - r, 1.2)
                    * (0.05 * uPower * (1.0 - uStealthed) + uCharge * 0.30);

        // Expanding warm charge wave front (reaches exact LIGHT_BURST_RADIUS at r = 0.95)
        float chargeR = mix(0.14, 0.95, uCharge);
        float chargeWave = exp(-pow((r - chargeR) / 0.022, 2.0)) * step(0.02, uCharge) * 0.48;
        float chargeWash = exp(-pow((r - chargeR * 0.84) / 0.20, 2.0)) * step(0.02, uCharge) * 0.13 * uCharge;

        // Subtle dotted reach boundary at r=0.95 while charging
        float ang = atan(p.y, p.x);
        float reachDots = smoothstep(0.48, 0.84, 0.5 + 0.5 * sin(ang * 32.0));
        float reachPreview = exp(-pow((r - 0.95) / 0.011, 2.0)) * reachDots * step(0.03, uCharge) * 0.24;

        // Breakthrough warm light ripple
        float burstR = mix(0.10, 0.98, 1.0 - uBurst);
        float burstWave = exp(-pow((r - burstR) / 0.050, 2.0)) * uBurst * 0.72;

        // TA involuntary tender micro-leak ripple (D-008)
        float leakR = mix(0.10, 0.66, 1.0 - uLeak);
        float leakWave = exp(-pow((r - leakR) / 0.036, 2.0)) * uLeak * 0.52;

        float sputterJitter = 1.0 - uSputter * (0.48 + 0.48 * sin(uTime * 52.0));

        float total = (baseGlow + rings * mix(0.45, 1.0, uColorblind) + chargeWave + chargeWash + reachPreview + burstWave + leakWave) * sputterJitter;
        vec3 warmHoney = vec3(0.98, 0.80, 0.48);
        vec3 deepAmber = vec3(0.86, 0.48, 0.16);
        vec3 col = mix(warmHoney, deepAmber, clamp(r * 1.15, 0.0, 1.0));

        float mask = 1.0 - smoothstep(0.92, 1.0, r);
        gl_FragColor = vec4(col * total, clamp(total * mask, 0.0, 0.68));
      }
    `,
  });
}

/**
 * Refined Diegetic World-Space Gameplay Ring (ZERO numeric HUD):
 * Whisper-fine cinema light rings around protagonist's feet (never thick neon donuts!)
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

        // 1. Hairline Warm Amber Light Charge Progress Arc
        if (uCharge > 0.015) {
          float jitter = uGazeCount >= 1.5
            ? sin(ang * 24.0 + uTime * 38.0) * 0.022
            : uGazeCount >= 0.5
              ? sin(ang * 14.0 + uTime * 20.0) * 0.010
              : 0.0;
          float trackBand = exp(-pow((r - 0.72) / 0.014, 2.0));
          float fillMask = step(normAng, uCharge);
          float leadSpark = exp(-pow(abs(normAng - uCharge) / 0.022, 2.0)) * exp(-pow((r - 0.72) / 0.036, 2.0));

          vec3 cleanAmber = vec3(0.98, 0.80, 0.46);
          vec3 gritAmber  = vec3(0.96, 0.50, 0.18);
          vec3 lockRed    = vec3(0.94, 0.15, 0.18);
          vec3 arcCol = uGazeCount >= 1.5 ? lockRed : (uGazeCount >= 0.5 ? gritAmber : cleanAmber);

          float sputterMod = 1.0 - uSputter * (0.48 + 0.48 * sin(uTime * 52.0));
          float arcBand = exp(-pow((r - (0.72 + jitter)) / 0.022, 2.0));

          outCol += arcCol * (trackBand * 0.12 + arcBand * fillMask * 0.66 + leadSpark * 0.82) * sputterMod;
          outAlpha += (trackBand * 0.12 + arcBand * fillMask * 0.62 + leadSpark * 0.76) * sputterMod;
        }

        // 2. Unstealthed Red Exposure Pressure Ring
        if (uExposure > 0.02 && uStealthed < 0.5) {
          float targetR = mix(0.88, 0.42, uExposure);
          float teeth = sin(ang * 28.0 - uTime * 15.0) * 0.015 * uExposure;
          float ring = exp(-pow((r - (targetR + teeth)) / 0.024, 2.0));
          vec3 dangerCol = vec3(0.94, 0.14, 0.18);
          float pulse = 0.78 + 0.22 * sin(uTime * 16.0);
          outCol += dangerCol * ring * (0.32 + 0.54 * uExposure) * pulse;
          outAlpha += ring * (0.30 + 0.52 * uExposure) * pulse;
        }

        // 3. Hushed Silver-Ash Stealth Cocoon Contour
        if (uStealthed > 0.05) {
          float dash = smoothstep(0.32, 0.72, 0.5 + 0.5 * sin(ang * 14.0 + uTime * 1.4));
          float cloakR = 0.55 + 0.010 * sin(uTime * 2.2);
          float cloakRing = exp(-pow((r - cloakR) / 0.018, 2.0)) * (0.30 + 0.70 * dash);
          float deflectWave = exp(-pow((r - (0.63 + 0.12 * sin(uTime * 11.0))) / 0.032, 2.0)) * uStealthDeflect;
          vec3 ashShield = vec3(0.68, 0.76, 0.86);
          vec3 deflectCol = vec3(0.88, 0.94, 1.0);
          outCol += (ashShield * cloakRing * 0.34 + deflectCol * deflectWave * 0.72) * uStealthed;
          outAlpha += (cloakRing * 0.30 + deflectWave * 0.62) * uStealthed;
        }

        if (outAlpha < 0.004) discard;
        gl_FragColor = vec4(outCol, clamp(outAlpha, 0.0, 0.76));
      }
    `,
  });
}

/**
 * 3D Expanding Warm Candlelight Breakthrough Ripple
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
        float mainRing = exp(-pow((r - waveR) / 0.048, 2.0));
        float innerGlow = exp(-pow((r - waveR * 0.82) / 0.15, 2.0)) * 0.24;
        float fade = pow(uBurst, 0.78) * (1.0 - smoothstep(0.88, 1.0, r));

        vec3 col = mix(vec3(1.0, 0.88, 0.62), vec3(0.92, 0.56, 0.22), r);
        float a = (mainRing + innerGlow) * fade * 0.80;
        gl_FragColor = vec4(col * a, a);
      }
    `,
  });
}

/**
 * Volumetric Tyndall Window Light-Shaft Shader (INSIDE / Kentucky Route Zero airiness):
 * Soft luminous slanting shafts of overcast dusk/dawn skylight slicing across dusty room air,
 * feathered smoothly on all 4 edges with zero hard geometric borders!
 */
export function createSunbeamMaterial(colorHex: number, opacity = 0.28): THREE.ShaderMaterial {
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

      float hash21(vec2 p) {
        p = fract(p * vec2(127.1, 311.7));
        p += dot(p, p + 19.19);
        return fract(p.x * p.y);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
          mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      void main() {
        float sideFade = smoothstep(0.0, 0.30, vUv.x) * (1.0 - smoothstep(0.70, 1.0, vUv.x));
        float lenFade = smoothstep(1.0, 0.80, vUv.y) * pow(vUv.y, 1.25);
        float paneRays = 0.80 + 0.20 * smoothstep(0.15, 0.85, sin(vUv.x * 9.4247));
        float dust = 0.80 + 0.32 * noise(vec2(vUv.x * 4.2 + uTime * 0.06, vUv.y * 4.8 - uTime * 0.09));
        float a = sideFade * lenFade * paneRays * dust * uOpacity;
        gl_FragColor = vec4(uColor * a, a);
      }
    `,
  });
}

/**
 * Soft Volumetric Translucent Glow Aura Shader for Chest Ember & Floor Lamp
 */
export function createEmberHaloMaterial(colorHex = 0xffbe5c, opacity = 0.42): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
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
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        if (r > 1.0) discard;
        float core = exp(-r * r * 6.5);
        float halo = exp(-r * r * 2.1) * 0.42;
        float breathe = 0.94 + 0.06 * sin(uTime * 2.6);
        float a = (core + halo) * (1.0 - smoothstep(0.76, 1.0, r)) * breathe * uOpacity;
        gl_FragColor = vec4(uColor * a, a);
      }
    `,
  });
}

/**
 * Custom Silver-Gelatin Chiaroscuro Post-Processing ShaderPass (INSIDE × Kentucky Route Zero):
 * - Preserves full airy midtone silver-gray richness (NO luma squaring / crushed darks!)
 * - Breathable lifted charcoal-slate shadows + soft misty blue-silver split-tone highlights
 * - Selectively preserves 100% pure emotional Amber Candlelight & Deep Crimson Gaze
 * - Controlled pale slate-ice grading for Act 3 Cold Room (never clips to nuclear white!)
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
    uGrainStrength: { value: 0.020 },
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

      // Selective Semantic Color Preservation:
      // Architecture lives in poetic cool silver-slate monochrome,
      // while Crimson Gaze, Warm Candlelight Amber, and Cool-Frost Request Box carry pure emotional hue!
      float luma = dot(col, vec3(0.299, 0.587, 0.114));
      float redness = max(0.0, col.r - max(col.g, col.b) * 1.15);
      float warmth  = max(0.0, min(col.r, col.g * 1.12) - col.b * 1.08);
      float coolBox = max(0.0, col.b - col.r * 1.08);
      float semanticKeep = clamp(redness * 3.6 + warmth * 2.9 + coolBox * 1.25, 0.0, 1.0);

      // Airy Silver-Gelatin Tonal Curve (INSIDE look):
      // Lift dark shadows slightly & open midtones so wood grain, terrazzo, desks & silhouettes breathe!
      float liftedLuma = pow(clamp(luma, 0.0, 1.0), 0.90) * 0.95 + 0.036;
      vec3 shadowColor = vec3(0.085, 0.105, 0.138); // cool airy charcoal-slate, NEVER dead black
      vec3 midColor    = vec3(0.91, 0.95, 1.02);    // cool overcast silver
      vec3 hiColor     = vec3(0.99, 0.99, 0.98);
      vec3 mono = mix(shadowColor, vec3(liftedLuma) * midColor, smoothstep(0.03, 0.52, liftedLuma));
      mono = mix(mono, vec3(liftedLuma) * hiColor, smoothstep(0.58, 1.0, liftedLuma));

      // Lock architectural unity while keeping 100% pure emotional warmth/crimson
      col = mix(mono, col, mix(0.24, 1.0, semanticKeep));

      // Underwater hushed indigo-slate immersion during Stealth
      float sLuma = dot(col, vec3(0.299, 0.587, 0.114));
      vec3 underwater = vec3(sLuma * 0.78, sLuma * 0.86, sLuma * 0.98) + vec3(0.016, 0.025, 0.042);
      col = mix(col, underwater, uStealthTint * 0.66);

      // Act 3 Cold Room: restrained pale slate-ice clinical atmosphere (never overexposed white!)
      vec3 coldCol = mix(vec3(luma * 0.92), col, max(0.52, semanticKeep)) * vec3(0.88, 0.94, 1.03);
      col = mix(col, coldCol, uColdGrade * (1.0 - semanticKeep * 0.78) * 0.72);

      // Subtle optical cinema framing vignette (tightens softly into stealth cocoon)
      vec2 centered = vUv - 0.5;
      float dist = length(centered * vec2(1.04, 1.0)) * 1.414;
      float softVig = smoothstep(0.64, 1.42, dist);
      vec3 vigTarget = mix(vec3(0.048, 0.060, 0.082), vec3(0.56, 0.64, 0.74), uColdGrade * 0.75);
      col = mix(col, col * 0.62 + vigTarget * 0.14, softVig * (0.28 + uStealthTint * 0.24));

      // Subtle psychological crimson periphery when charging Light
      float chargeEdge = smoothstep(0.56, 1.28, dist) * uChargeTension;
      col = mix(col, vec3(0.32, 0.04, 0.06), clamp(chargeEdge * 0.34, 0.0, 0.30));

      // Breathing oppressive crimson vignette when caught in red gaze
      float breath = 0.88 + 0.12 * sin(uTime * 5.2);
      float redEdge = smoothstep(0.44, 1.18, dist) * uRedVignette * breath;
      col = mix(col, vec3(0.52, 0.05, 0.08), clamp(redEdge * 0.56, 0.0, 0.52));

      // Accessibility corner haptic pulse (non-spoiler warm ivory glow)
      if (uHapticPulse > 0.001) {
        float corner = smoothstep(0.78, 1.18, dist) * uHapticPulse * 0.24;
        col += vec3(0.96, 0.88, 0.70) * corner;
      }

      // Fine organic 35mm silver-halide film grain
      float grain = (rand(vUv * vec2(960.0, 540.0) + fract(uTime * 0.83)) - 0.5) * uGrainStrength;
      col += grain;

      // Fade to absolute black (transitions / epilogue crisp 'ka' cut)
      col *= (1.0 - clamp(uFadeBlack, 0.0, 1.0));

      gl_FragColor = vec4(max(col, 0.0), 1.0);
    }
  `,
};
