import type { GameConfig } from '../config';
import { clamp, dist } from './geometry';
import type { InputSnapshot, PlayerState, Vec2 } from './types';

export interface StealthLightStepEvents {
  burstTriggered: boolean;
  multiGazeBroken: boolean;
  gazeStaggered: boolean;
  stealthDenied: boolean;
  sputterIgnited: boolean;
  sputterCrackled: boolean;
  sputterFinished: boolean;
  taStuttered: boolean;
  taLeaked: boolean;
  lightChargeDelta: number;
}

export function createInitialPlayerState(startPos: Vec2, lightPower = 0.82): PlayerState {
  return {
    pos: { x: startPos.x, y: startPos.y },
    vel: { x: 0, y: 0 },
    facing: -Math.PI / 2,
    stealthed: false,
    stealthDisabled: false,
    lightSputterOnly: false,
    chargingLight: false,
    lightCharge: 0,
    lightPower,
    burstFlash: 0,
    sputterPhase: 'idle',
    sputterTimer: 0,
    sputterCommitted: false,
    gazeCount: 0,
    exposureTimer: 0,
    multiGazeTimer: 0,
    staggerTimer: 0,
    staggerDir: { x: 0, y: 1 },
    rejectStaggerTimer: 0,
    carryingBoxId: null,
    nearTA: false,
    taStutterCooldown: 0.4,
    taStutterFlash: 0,
    taLeakCooldown: 0.7,
    taLeakPulse: 0,
    squeezingGap: false,
    act1CallMode: false,
  };
}

export interface StepContext {
  gazeHitCount: number;
  gazePushDir: Vec2;
  taPos: Vec2 | null;
  carryingLightBox: boolean;
  carryingHeavyBox: boolean;
  canMove: boolean;
  allowLightDecay: boolean;
  finalEmberEasyTrigger?: boolean; // Act 4 final window: even brief ember press triggers reveal
}

/**
 * Core M1a Dual-Key Feel Controller (v0.4, D-015, D-016, D-019):
 * Strictly enforces D-016 subtraction:
 * - NO hidden light_power scaling of burst radius or charge rate in Acts 1-3
 * - NO multi-box stacked weight multiplier
 * - Exactly 3 tactile rules:
 *   (1) Unstealthed in red gaze slows to 0.65x; continuous >=1.80s triggers recoil stagger
 *   (2) Charging in 1 gaze slows (0.45x) & trembles but can push through;
 *       in >=2 gazes drains (0.50/s) and breaks after 1.20s or empty -> failed attempt
 *   (3) Near TA: periodic stealth stutter + involuntary warm micro-leak (NEVER counts as crack!)
 */
export function stepPlayerStealthLight(
  player: PlayerState,
  input: InputSnapshot,
  dt: number,
  config: GameConfig,
  ctx: StepContext
): StealthLightStepEvents {
  const events: StealthLightStepEvents = {
    burstTriggered: false,
    multiGazeBroken: false,
    gazeStaggered: false,
    stealthDenied: false,
    sputterIgnited: false,
    sputterCrackled: false,
    sputterFinished: false,
    taStuttered: false,
    taLeaked: false,
    lightChargeDelta: 0,
  };

  player.gazeCount = ctx.gazeHitCount;
  player.burstFlash = Math.max(0, player.burstFlash - dt * 2.4);
  player.taStutterFlash = Math.max(0, player.taStutterFlash - dt * 3.8);
  player.taLeakPulse = Math.max(0, player.taLeakPulse - dt * 1.35);

  // 1. Stealth vs Light input priority (Light takes priority to avoid stuck feeling)
  const wantsLight = input.lightHeld;
  const wantsStealth = input.stealthHeld && !wantsLight;

  if (input.stealthJustPressed && player.stealthDisabled) {
    events.stealthDenied = true;
  }

  if (player.stealthDisabled || wantsLight) {
    player.stealthed = false;
  } else {
    player.stealthed = wantsStealth;
  }

  // 2. TA Aura involuntary micro-mechanics (D-008: NEVER emits crack events!)
  const isNearTA = ctx.taPos !== null && dist(player.pos, ctx.taPos) <= config.TA_AURA_RADIUS;
  player.nearTA = isNearTA;
  if (isNearTA) {
    if (player.stealthed) {
      player.taStutterCooldown -= dt;
      if (player.taStutterCooldown <= 0) {
        player.taStutterCooldown = config.TA_STUTTER_INTERVAL;
        player.taStutterFlash = 1.0;
        events.taStuttered = true;
      }
    }
    player.taLeakCooldown -= dt;
    if (player.taLeakCooldown <= 0) {
      player.taLeakCooldown = config.TA_LEAK_INTERVAL;
      player.taLeakPulse = 1.0;
      events.taLeaked = true;
    }
  } else {
    player.taStutterCooldown = Math.min(player.taStutterCooldown, 0.35);
    player.taLeakCooldown = Math.min(player.taLeakCooldown, 0.55);
  }

  // 3. Stagger timers (gaze recoil & roommate reject sting)
  if (player.staggerTimer > 0) {
    player.staggerTimer = Math.max(0, player.staggerTimer - dt);
  }
  if (player.rejectStaggerTimer > 0) {
    player.rejectStaggerTimer = Math.max(0, player.rejectStaggerTimer - dt);
  }
  const isStaggered = player.staggerTimer > 0 || player.rejectStaggerTimer > 0;

  // 4. Act 2 0.9s Struggle-Sputter state machine (D-007, D-019)
  if (player.lightSputterOnly) {
    player.chargingLight = false;
    const prevTimer = player.sputterTimer;

    if (player.sputterPhase !== 'extinguished') {
      if (wantsLight || player.sputterCommitted) {
        if (prevTimer === 0 && wantsLight) {
          events.sputterIgnited = true;
        }
        player.sputterTimer += dt;

        // First 0.40s: genuinely tries to lift a trembling little flame
        if (player.sputterTimer < config.SPUTTER_FLAME_PEAK_TIME) {
          player.sputterPhase = 'rising';
          const p = player.sputterTimer / config.SPUTTER_FLAME_PEAK_TIME;
          player.lightCharge = clamp(0.12 + p * 0.32, 0, 0.45);
        } else if (player.sputterTimer < config.SPUTTER_COMMIT_THRESHOLD) {
          // 0.40 -> 0.60s: strains and shivers near peak
          player.sputterPhase = 'rising';
          player.lightCharge = 0.42 - ((player.sputterTimer - 0.4) / 0.2) * 0.08;
        } else if (player.sputterTimer < config.SPUTTER_STRUGGLE_TIME) {
          // >=0.60s committed: crackles and flashes out twice even if released early
          player.sputterCommitted = true;
          player.sputterPhase = 'crackling';
          if (prevTimer < 0.62 && player.sputterTimer >= 0.62) {
            events.sputterCrackled = true;
          }
          if (prevTimer < 0.78 && player.sputterTimer >= 0.78) {
            events.sputterCrackled = true;
          }
          const t =
            (player.sputterTimer - config.SPUTTER_COMMIT_THRESHOLD) /
            Math.max(0.05, config.SPUTTER_STRUGGLE_TIME - config.SPUTTER_COMMIT_THRESHOLD);
          // Two stuttering spark pulses collapsing to 0
          const flicker = Math.sin(t * Math.PI * 4) > 0 ? 0.26 * (1 - t) : 0.04;
          player.lightCharge = clamp(flicker, 0, 0.35);
        } else {
          // >=0.90s completely extinguished -> awkward applause beat
          player.sputterCommitted = true;
          player.sputterPhase = 'extinguished';
          player.lightCharge = 0;
          events.sputterFinished = true;
        }
      } else {
        // Released before 0.60s commit point: smoothly shrinks back without locking
        player.sputterTimer = Math.max(0, player.sputterTimer - dt * 2.2);
        player.lightCharge = Math.max(0, player.lightCharge - dt * 1.8);
        if (player.sputterTimer <= 0.001) {
          player.sputterPhase = 'idle';
        }
      }
    }
  } else {
    // 5. Normal / Act 1 Call / Act 4 Final Window Light Charging
    const prevCharge = player.lightCharge;

    if (wantsLight && !isStaggered) {
      player.chargingLight = true;

      if (ctx.finalEmberEasyTrigger) {
        // Act 4 last 20 seconds: helpless little press immediately sparks the reveal
        player.lightCharge = Math.min(1, player.lightCharge + dt * 3.8);
      } else if (player.act1CallMode) {
        // Act 1 roll-call special curve: first 50% stutters/trembles, past 50% surges smoothly!
        const rate =
          player.lightCharge < 0.5
            ? (1 / config.LIGHT_CHARGE_TIME) * 0.44
            : (1 / config.LIGHT_CHARGE_TIME) * 1.25;
        player.lightCharge = Math.min(1, player.lightCharge + rate * dt);
        player.multiGazeTimer = 0;
      } else if (ctx.gazeHitCount >= 2) {
        // Rule (2): >=2 red cones cross-lock -> charge stops & drains until snap-break
        player.lightCharge = Math.max(0, player.lightCharge - config.LIGHT_DRAIN_MULTI_GAZE * dt);
        player.multiGazeTimer += dt;
        const drainedOut = prevCharge > 0.06 && player.lightCharge <= 0.001;
        if (player.multiGazeTimer >= config.MULTI_GAZE_BREAK_TIME || drainedOut) {
          events.multiGazeBroken = true;
          player.chargingLight = false;
          player.lightCharge = 0;
          player.multiGazeTimer = 0;
          player.staggerTimer = config.GAZE_STAGGER_DURATION;
          player.staggerDir = { x: ctx.gazePushDir.x, y: ctx.gazePushDir.y };
        }
      } else if (ctx.gazeHitCount === 1) {
        // Rule (2): 1 red cone -> slow trembling charge (0.45x), gritting teeth breaks through
        player.multiGazeTimer = Math.max(0, player.multiGazeTimer - dt * 1.5);
        const rate = (1 / config.LIGHT_CHARGE_TIME) * config.LIGHT_CHARGE_UNDER_GAZE_MULT;
        player.lightCharge = Math.min(1, player.lightCharge + rate * dt);
      } else {
        // Uncontested light charge
        player.multiGazeTimer = 0;
        const rate = 1 / config.LIGHT_CHARGE_TIME;
        player.lightCharge = Math.min(1, player.lightCharge + rate * dt);
      }

      if (player.lightCharge >= 1.0) {
        events.burstTriggered = true;
        player.chargingLight = false;
        player.lightCharge = 0;
        player.multiGazeTimer = 0;
        player.burstFlash = 1.0;
        player.exposureTimer = 0;
        if (!ctx.finalEmberEasyTrigger) {
          player.lightPower = clamp(
            player.lightPower + config.LIGHT_SUCCESS_RECOVERY,
            config.LIGHT_MIN_POWER,
            1.0
          );
        }
      }
    } else {
      player.chargingLight = false;
      player.lightCharge = Math.max(0, player.lightCharge - dt * 2.4);
      player.multiGazeTimer = Math.max(0, player.multiGazeTimer - dt * 2.0);
    }

    events.lightChargeDelta = player.lightCharge - prevCharge;
  }

  // 6. Rule (1): Continuous unstealthed red-gaze exposure -> recoil stagger at 1.80s (D-016)
  if (
    !player.stealthed &&
    !player.chargingLight &&
    !player.lightSputterOnly &&
    !player.act1CallMode &&
    ctx.gazeHitCount > 0 &&
    !isStaggered
  ) {
    player.exposureTimer += dt;
    if (player.exposureTimer >= config.GAZE_EXPOSURE_STAGGER) {
      player.exposureTimer = 0;
      player.staggerTimer = config.GAZE_STAGGER_DURATION;
      player.staggerDir = { x: ctx.gazePushDir.x, y: ctx.gazePushDir.y };
      events.gazeStaggered = true;
    }
  } else if (player.stealthed || ctx.gazeHitCount === 0) {
    player.exposureTimer = 0;
  }

  // 7. Visual idle light decay (D-003, D-016: visual chest glow only in Acts 1-3!)
  if (ctx.allowLightDecay && (player.stealthed || !player.chargingLight)) {
    const decayMult = player.stealthed ? 1.0 : 0.35;
    player.lightPower = clamp(
      player.lightPower - config.LIGHT_IDLE_DECAY_RATE * decayMult * dt,
      config.LIGHT_MIN_POWER,
      1.0
    );
  }

  // 8. Compute movement velocity (D-016: NO multi-box stacking, crisp intuitive multipliers)
  if (!ctx.canMove) {
    player.vel.x = 0;
    player.vel.y = 0;
  } else if (player.staggerTimer > 0) {
    const pushSpeed = config.GAZE_STAGGER_PUSHBACK / Math.max(0.05, config.GAZE_STAGGER_DURATION);
    const decay = player.staggerTimer / config.GAZE_STAGGER_DURATION;
    player.vel.x = player.staggerDir.x * pushSpeed * decay;
    player.vel.y = player.staggerDir.y * pushSpeed * decay;
  } else if (player.rejectStaggerTimer > 0) {
    const decay = player.rejectStaggerTimer / config.REJECT_STAGGER_DURATION;
    player.vel.x = player.staggerDir.x * 55 * decay;
    player.vel.y = player.staggerDir.y * 55 * decay;
  } else {
    let mx = input.moveX;
    let my = input.moveY;
    const mag = Math.hypot(mx, my);
    if (mag > 1) {
      mx /= mag;
      my /= mag;
    }

    let speedMult = 1.0;
    if (player.squeezingGap) {
      speedMult = config.NARROW_SQUEEZE_MOVE_MULT;
    } else if (player.stealthed) {
      if (ctx.carryingHeavyBox) {
        speedMult = config.CARRY_HEAVY_MOVE_MULT;
      } else if (ctx.carryingLightBox) {
        speedMult = config.CARRY_MOVE_MULT;
      } else {
        speedMult = config.STEALTH_SPEED_MULT;
      }
      if (player.taStutterFlash > 0.35) {
        speedMult *= 0.42;
      }
    } else if (player.chargingLight && ctx.gazeHitCount > 0) {
      speedMult = config.LIGHT_UNDER_GAZE_MOVE_MULT;
    } else if (player.chargingLight) {
      speedMult = 0.72;
    } else if (ctx.gazeHitCount > 0) {
      speedMult = config.GAZE_WALK_MOVE_MULT;
    }

    player.vel.x = mx * config.BASE_MOVE_SPEED * speedMult;
    player.vel.y = my * config.BASE_MOVE_SPEED * speedMult;

    if (mag > 0.05) {
      player.facing = Math.atan2(my, mx);
    }
  }

  return events;
}
