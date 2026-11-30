import { describe, expect, it } from 'vitest';
import { createConfig } from '../src/config';
import {
  applyAct3OnlyDownLightCap,
  attemptEnterAct3Door,
  createAct3State,
  markAct3Helped,
  markAct3Rejected,
  stepAct3,
} from '../src/core/act3';
import {
  createAct4FinaleState,
  formatArenaClock,
  handleFinalDoorAttempt,
  startFinaleReveal,
  stepAct4Finale,
} from '../src/core/act4';
import { EVENT_ECHO_MAP, HiddenCracksLedger } from '../src/core/cracks';
import { isPointInGazeCone } from '../src/core/gaze';
import { buildClippedConePolygon, rectToSegments } from '../src/core/geometry';
import { createInitialPlayerState, stepPlayerStealthLight } from '../src/core/stealthLight';
import type { GazeConeSpec, InputSnapshot } from '../src/core/types';
import { createDefaultKeyBindings, FORBIDDEN_DEFAULT_KEYS } from '../src/engine/InputManager';

const IDLE_INPUT: InputSnapshot = {
  moveX: 0,
  moveY: 0,
  stealthHeld: false,
  lightHeld: false,
  lightJustPressed: false,
  stealthJustPressed: false,
};

describe('HiddenCracksLedger: event_id dedup, 9-crack budget, door width & scene_echo_tag (D-005, D-010, D-018)', () => {
  it('deduplicates strictly by event_id and maps scene_echo_tag accurately', () => {
    const ledger = new HiddenCracksLedger();

    const first = ledger.commitAttempt('act1_call', 'success');
    const dup = ledger.commitAttempt('act1_call', 'success');
    const party = ledger.commitAttempt('act2_party', 'sputtered');

    expect(first.added).toBe(true);
    expect(dup.added).toBe(false);
    expect(ledger.count).toBe(2);

    expect(party.entry?.scene_echo_tag).toBe('act2_party');
    expect(party.entry?.isCrookedEmbarrassment).toBe(true);
    expect(first.entry?.scene_echo_tag).toBe('act1_classroom');
    expect(first.entry?.isCrookedEmbarrassment).toBe(false);

    // Verify all 9 canonical IDs map cleanly
    expect(Object.keys(EVENT_ECHO_MAP)).toHaveLength(9);
    expect(EVENT_ECHO_MAP.act3_reject).toBe('act3_corridor');
    expect(EVENT_ECHO_MAP.act3_door).toBe('act3_corridor');
    expect(EVENT_ECHO_MAP.act4_try_1).toBe('act4_arena');
    expect(EVENT_ECHO_MAP.act4_try_2).toBe('act4_arena');
  });

  it('resolves door opening width honestly for 4, 5, 6, and 9 cracks', () => {
    const config = createConfig();
    const ledger = new HiddenCracksLedger();

    ledger.seedForDebug(4);
    expect(ledger.count).toBe(4);
    expect(ledger.resolveFinaleDoorMode(config)).toBe('narrow');

    ledger.seedForDebug(5);
    expect(ledger.count).toBe(5);
    expect(ledger.resolveFinaleDoorMode(config)).toBe('narrow');

    ledger.seedForDebug(6);
    expect(ledger.count).toBe(6);
    expect(ledger.resolveFinaleDoorMode(config)).toBe('full');

    ledger.seedForDebug(9);
    expect(ledger.count).toBe(9);
    expect(ledger.resolveFinaleDoorMode(config)).toBe('full');

    const schedule = ledger.buildRevealSchedule(config);
    expect(schedule).toHaveLength(9);
    expect(schedule[schedule.length - 1].time).toBeLessThanOrEqual(config.FINAL_REVEAL_TOTAL_CHIME_SEC);
  });

  it('resets cleanly on new playthrough (no cross-run carry-over)', () => {
    const ledger = new HiddenCracksLedger();
    ledger.seedForDebug(7);
    expect(ledger.count).toBe(7);
    ledger.reset();
    expect(ledger.count).toBe(0);
    expect(ledger.log).toHaveLength(0);
  });
});

describe('Stealth & Light (D-008, D-016, D-019)', () => {
  it('TA involuntary micro-leak & stealth stutter NEVER trigger a light burst or crack', () => {
    const config = createConfig();
    const player = createInitialPlayerState({ x: 0, y: 0 }, 0.8);
    const ledger = new HiddenCracksLedger();

    let leakedCount = 0;
    let stutterCount = 0;
    let burstCount = 0;

    for (let i = 0; i < 120; i++) {
      const ev = stepPlayerStealthLight(
        player,
        { ...IDLE_INPUT, stealthHeld: true },
        0.05,
        config,
        {
          gazeHitCount: 0,
          gazePushDir: { x: 0, y: 1 },
          taPos: { x: 60, y: 0 }, // within TA_AURA_RADIUS (140)
          carryingLightBox: false,
          carryingHeavyBox: false,
          canMove: true,
          allowLightDecay: true,
        }
      );
      if (ev.taLeaked) leakedCount++;
      if (ev.taStuttered) stutterCount++;
      if (ev.burstTriggered) burstCount++;
    }

    expect(leakedCount).toBeGreaterThan(0);
    expect(stutterCount).toBeGreaterThan(0);
    expect(burstCount).toBe(0);
    expect(ledger.count).toBe(0);
  });

  it('single red gaze slows charge (0.45x) but pushing through succeeds, while >=2 gazes drain and snap-break', () => {
    const config = createConfig();

    // Case A: Single red gaze — gritting teeth breaks through (~3.0s)
    const p1 = createInitialPlayerState({ x: 0, y: 0 }, 0.25); // even at low lightPower, D-016 does NOT scale charge!
    let bursted = false;
    let elapsed = 0;
    while (elapsed < 4.0 && !bursted) {
      const ev = stepPlayerStealthLight(
        p1,
        { ...IDLE_INPUT, lightHeld: true },
        0.05,
        config,
        {
          gazeHitCount: 1,
          gazePushDir: { x: 0, y: 1 },
          taPos: null,
          carryingLightBox: false,
          carryingHeavyBox: false,
          canMove: true,
          allowLightDecay: false,
        }
      );
      elapsed += 0.05;
      if (ev.burstTriggered) bursted = true;
    }
    expect(bursted).toBe(true);
    expect(elapsed).toBeGreaterThan(2.5);
    expect(elapsed).toBeLessThan(3.4);

    // Case B: >=2 red gazes cross-lock — charge drains and snaps broken
    const p2 = createInitialPlayerState({ x: 0, y: 0 }, 0.9);
    p2.lightCharge = 0.45;
    let broken = false;
    for (let i = 0; i < 40 && !broken; i++) {
      const ev = stepPlayerStealthLight(
        p2,
        { ...IDLE_INPUT, lightHeld: true },
        0.05,
        config,
        {
          gazeHitCount: 2,
          gazePushDir: { x: 0, y: 1 },
          taPos: null,
          carryingLightBox: false,
          carryingHeavyBox: false,
          canMove: true,
          allowLightDecay: false,
        }
      );
      if (ev.multiGazeBroken) broken = true;
    }
    expect(broken).toBe(true);
    expect(p2.lightCharge).toBe(0);
    expect(p2.staggerTimer).toBeGreaterThan(0);
  });

  it('unstealthed continuous exposure triggers recoil stagger around 1.80s (D-016)', () => {
    const config = createConfig();
    const player = createInitialPlayerState({ x: 0, y: 0 }, 0.8);
    let staggeredAt = -1;

    for (let step = 1; step <= 50; step++) {
      const ev = stepPlayerStealthLight(player, IDLE_INPUT, 0.05, config, {
        gazeHitCount: 1,
        gazePushDir: { x: 1, y: 0 },
        taPos: null,
        carryingLightBox: false,
        carryingHeavyBox: false,
        canMove: true,
        allowLightDecay: false,
      });
      if (ev.gazeStaggered) {
        staggeredAt = step * 0.05;
        break;
      }
    }

    expect(staggeredAt).toBeCloseTo(config.GAZE_EXPOSURE_STAGGER, 1);
  });

  it('Act 2 0.9s struggle-sputter state machine rises, crackles, commits >=0.6s, and finishes at 0.9s (D-019)', () => {
    const config = createConfig();
    const player = createInitialPlayerState({ x: 0, y: 0 }, 0.75);
    player.lightSputterOnly = true;
    player.stealthDisabled = true;

    let sawIgnite = false;
    let crackles = 0;
    let finished = false;
    let peakFlame = 0;

    // Hold for 0.65s (past 0.60s commit point), then RELEASE early -> must smoothly complete to 0.90s!
    for (let step = 0; step < 30; step++) {
      const t = step * 0.05;
      const held = t < 0.65;
      const ev = stepPlayerStealthLight(
        player,
        { ...IDLE_INPUT, lightHeld: held },
        0.05,
        config,
        {
          gazeHitCount: 2,
          gazePushDir: { x: 0, y: 1 },
          taPos: null,
          carryingLightBox: false,
          carryingHeavyBox: false,
          canMove: false,
          allowLightDecay: false,
        }
      );
      if (ev.sputterIgnited) sawIgnite = true;
      if (ev.sputterCrackled) crackles++;
      if (ev.sputterFinished) finished = true;
      if (player.lightCharge > peakFlame) peakFlame = player.lightCharge;
    }

    expect(sawIgnite).toBe(true);
    expect(peakFlame).toBeGreaterThan(0.35); // genuine hopeful trembling flame in first 0.4s
    expect(crackles).toBeGreaterThanOrEqual(1);
    expect(finished).toBe(true);
    expect(player.sputterPhase).toBe('extinguished');
    expect(player.sputterCommitted).toBe(true);
  });
});

describe('Wall-Occluded Gaze Raycast Geometry (ZERO wall bleed)', () => {
  it('blocks gaze line-of-sight and clips visibility cone cleanly behind solid walls', () => {
    const wall = rectToSegments({ x: 80, y: -100, w: 30, h: 200 });
    const cone: GazeConeSpec = {
      origin: { x: 0, y: 0 },
      baseAngle: 0,
      angle: 0,
      fovRad: (60 * Math.PI) / 180,
      range: 240,
      sweepAmplitude: 0,
      sweepSpeed: 0,
      sweepPhase: 0,
      locked: true,
      active: true,
    };

    // In front of wall -> hit
    expect(isPointInGazeCone({ x: 50, y: 0 }, cone, wall)).toBe(true);
    // Behind wall -> strictly occluded!
    expect(isPointInGazeCone({ x: 160, y: 0 }, cone, wall)).toBe(false);

    // Every clipped polygon vertex must stop at or before the wall front x = 80
    const poly = buildClippedConePolygon(cone.origin, cone.angle, cone.fovRad, cone.range, wall);
    expect(poly.length).toBeGreaterThan(10);
    for (const pt of poly) {
      expect(pt.x).toBeLessThanOrEqual(80.5);
    }
  });
});

describe('Act 3 Three Outcomes, 4s Cold White Room Self-Shrink & Only-Down Cap (D-011, D-012, D-017)', () => {
  it('Outcome 1: Helping roommate misses door -> "你没有得罪任何人。平安通过。" + bond_warm', () => {
    const config = createConfig();
    const s = createAct3State();
    markAct3Helped(s);
    s.doorElapsed = config.ACT3_DOOR_WINDOW + 1.0;

    let settlement: string | null = null;
    let cappedPower: number | null = null;
    let ready = false;

    for (let i = 0; i < 60; i++) {
      const res = stepAct3(s, 0.1, 0.72, true, config);
      if (res.showSettlementText) settlement = res.showSettlementText;
      if (res.updatedLightPower !== null) cappedPower = res.updatedLightPower;
      if (res.transitionToAct4) ready = true;
    }

    expect(s.bond).toBe('bond_warm');
    expect(s.outcome).toBe('helped_missed');
    expect(settlement).toBe('你没有得罪任何人。平安通过。');
    expect(cappedPower).toBe(config.ACT3_LOSS_TARGET_POWER);
    expect(ready).toBe(true);
  });

  it('Outcome 2: Rejecting roommate & entering door runs 4s cold room self-shrink with only-down rule (D-017)', () => {
    const config = createConfig();
    const s = createAct3State();
    markAct3Rejected(s);
    s.doorElapsed = 25;

    const enter = attemptEnterAct3Door(s, 0.76, config);
    expect(enter.entered).toBe(true);
    expect(s.bond).toBe('bond_cooled');
    expect(s.coldRoomActive).toBe(true);

    // Mid-sequence at 0.3s: roommate still glimpsed through closing door slit
    stepAct3(s, 0.3, 0.76, false, config);
    expect(s.coldRoomRoommateVisible).toBe(true);
    expect(s.coldRoomDoorSlitFraction).toBeGreaterThan(0);

    // Run remaining 3.8s -> light shrinks inch-by-inch down to 0.20, then transitions to Act 4
    let finalPower = 0.76;
    let transitioned = false;
    for (let i = 0; i < 40; i++) {
      const res = stepAct3(s, 0.1, finalPower, false, config);
      if (res.updatedLightPower !== null) finalPower = res.updatedLightPower;
      if (res.transitionToAct4) transitioned = true;
    }
    expect(s.coldRoomRoommateVisible).toBe(false);
    expect(finalPower).toBeCloseTo(config.ACT3_LOSS_TARGET_POWER, 3);
    expect(transitioned).toBe(true);

    // Only-down check: if already at 0.16 (< 0.20), must stay 0.16 and NEVER bounce up to 0.20!
    expect(applyAct3OnlyDownLightCap(0.16, config)).toBe(0.16);
    expect(applyAct3OnlyDownLightCap(0.85, config)).toBe(0.20);
  });

  it('Outcome 3: Rejecting roommate & missing door triggers dual-loss line (D-011)', () => {
    const config = createConfig();
    const s = createAct3State();
    markAct3Rejected(s);
    s.doorElapsed = config.ACT3_DOOR_WINDOW + 2.0;

    let settlement: string | null = null;
    for (let i = 0; i < 30; i++) {
      const res = stepAct3(s, 0.1, 0.7, true, config);
      if (res.showSettlementText) settlement = res.showSettlementText;
    }
    expect(s.bond).toBe('bond_cooled');
    expect(s.outcome).toBe('rejected_missed');
    expect(settlement).toBe('你推开了他，也没赶上门。');
  });
});

describe('Act 4 Finale Gate, D-018 Progressive Reveal & D-013 Promptless Epilogue', () => {
  it('requires 2 failed knocks before unlocking finale gate, then lights cracks 1-by-1 and handles epilogue', () => {
    const config = createConfig();
    const ledger = new HiddenCracksLedger();
    ledger.commitAttempt('act1_call', 'success');
    ledger.commitAttempt('act2_party', 'sputtered');

    const f = createAct4FinaleState();
    expect(formatArenaClock(f.displayClockSec)).toBe('05:00');
    expect(f.gateUnlocked).toBe(false);

    // Knock 1 -> stage2, clock compressed <= 03:20
    const a1 = handleFinalDoorAttempt(f, ledger, config);
    expect(a1.action).toBe('fail_knock_1');
    expect(f.phase).toBe('stage2');
    expect(f.displayClockSec).toBeLessThanOrEqual(200);
    expect(f.gateUnlocked).toBe(false);

    // Knock 2 -> final_window (00:20), gate unlocked!
    const a2 = handleFinalDoorAttempt(f, ledger, config);
    expect(a2.action).toBe('fail_knock_2');
    expect(f.phase).toBe('final_window');
    expect(f.displayClockSec).toBe(20);
    expect(f.gateUnlocked).toBe(true);
    expect(ledger.count).toBe(4);

    // Final hopeless press -> triggers reveal!
    const a3 = handleFinalDoorAttempt(f, ledger, config);
    expect(a3.action).toBe('trigger_reveal');
    expect(f.phase).toBe('revealing_cracks');
    expect(f.doorMode).toBe('narrow');

    // Step through 2.0s reveal -> every crack lights up with scene_echo_tag
    const litEchoTags: string[] = [];
    let doorOpened: string | null = null;
    for (let i = 0; i < 25; i++) {
      const ev = stepAct4Finale(f, 0.1, false, false, config);
      for (const c of ev.newlyLitCracks) litEchoTags.push(c.entry.scene_echo_tag);
      if (ev.doorOpenStarted) doorOpened = ev.doorOpenStarted;
    }
    expect(litEchoTags).toEqual(['act1_classroom', 'act2_party', 'act4_arena', 'act4_arena']);
    expect(doorOpened).toBe('narrow');
    expect(f.phase).toBe('opening_door');

    // Finish door opening -> walking_through -> cross doorway -> epilogue_corridor
    for (let i = 0; i < 20; i++) stepAct4Finale(f, 0.1, false, false, config);
    expect(f.phase).toBe('walking_through');

    stepAct4Finale(f, 0.1, true, false, config);
    expect(f.phase).toBe('epilogue_corridor');

    // Spontaneous Light press in epilogue -> instant crisp 'ka' cut to black!
    const cut = stepAct4Finale(f, 0.1, false, true, config);
    expect(cut.epilogueCrispCrackCut).toBe(true);
    expect(cut.enterCredits).toBe(true);
    expect(f.epilogueCutBlack).toBe(true);

    // Also test 15s idle fade branch
    const fIdle = createAct4FinaleState();
    startFinaleReveal(fIdle, ledger, config);
    fIdle.phase = 'epilogue_corridor';
    let idleFinished = false;
    for (let i = 0; i < 160; i++) {
      const ev = stepAct4Finale(fIdle, 0.1, false, false, config);
      if (ev.enterCredits) idleFinished = true;
    }
    expect(idleFinished).toBe(true);
    expect(fIdle.epilogueCutBlack).toBe(false);
  });

  it('default keybindings strictly forbid Shift and Ctrl (D-015)', () => {
    const keys = createDefaultKeyBindings();
    expect(FORBIDDEN_DEFAULT_KEYS.has(keys.stealth)).toBe(false);
    expect(FORBIDDEN_DEFAULT_KEYS.has(keys.light)).toBe(false);
    expect(keys.stealth).toBe('KeyJ');
    expect(keys.light).toBe('KeyK');
  });

  it('simultaneous Stealth + Light prioritizes Light and Act 1 roll-call surges past 50%', () => {
    const config = createConfig();
    const p = createInitialPlayerState({ x: 0, y: 0 }, 0.8);
    p.act1CallMode = true;
    p.stealthDisabled = true;

    // Holding both stealth and light -> Light wins, stealthed stays false
    const ev1 = stepPlayerStealthLight(
      p,
      { ...IDLE_INPUT, stealthHeld: true, lightHeld: true },
      0.1,
      config,
      {
        gazeHitCount: 2,
        gazePushDir: { x: 0, y: 1 },
        taPos: null,
        carryingLightBox: false,
        carryingHeavyBox: false,
        canMove: true,
        allowLightDecay: false,
      }
    );
    expect(p.stealthed).toBe(false);
    expect(p.chargingLight).toBe(true);
    const earlyRate = ev1.lightChargeDelta;

    // Past 50%, Act 1 call surges significantly faster and guarantees breakthrough!
    p.lightCharge = 0.55;
    const ev2 = stepPlayerStealthLight(
      p,
      { ...IDLE_INPUT, lightHeld: true },
      0.1,
      config,
      {
        gazeHitCount: 2,
        gazePushDir: { x: 0, y: 1 },
        taPos: null,
        carryingLightBox: false,
        carryingHeavyBox: false,
        canMove: true,
        allowLightDecay: false,
      }
    );
    expect(ev2.lightChargeDelta).toBeGreaterThan(earlyRate * 2.2);
  });

  it('enforces D-016 simplified single-box carry speeds (0.85x light, 0.72x heavy) without multi-box stacking', () => {
    const config = createConfig();
    const p = createInitialPlayerState({ x: 0, y: 0 }, 0.8);

    // Light box carry (Act 1)
    stepPlayerStealthLight(p, { ...IDLE_INPUT, moveX: 1, stealthHeld: true }, 0.05, config, {
      gazeHitCount: 0,
      gazePushDir: { x: 0, y: 1 },
      taPos: null,
      carryingLightBox: true,
      carryingHeavyBox: false,
      canMove: true,
      allowLightDecay: false,
    });
    expect(p.vel.x).toBeCloseTo(config.BASE_MOVE_SPEED * config.CARRY_MOVE_MULT, 2);

    // Heavy box carry (Act 3)
    stepPlayerStealthLight(p, { ...IDLE_INPUT, moveX: 1, stealthHeld: true }, 0.05, config, {
      gazeHitCount: 0,
      gazePushDir: { x: 0, y: 1 },
      taPos: null,
      carryingLightBox: false,
      carryingHeavyBox: true,
      canMove: true,
      allowLightDecay: false,
    });
    expect(p.vel.x).toBeCloseTo(config.BASE_MOVE_SPEED * config.CARRY_HEAVY_MOVE_MULT, 2);
  });
});

