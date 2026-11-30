/**
 * Centralized tunable gameplay, visual, and audio constants for 《别看我》 (v0.4).
 * Names and defaults mirror docs/features/ design documents so playtest calibration
 * and ?debug=1 tuning stay 1:1 traceable.
 */

export interface GameConfig {
  // World scale: design coordinates in px -> Three.js meters
  PX_PER_METER: number;

  // --- Stealth & Light (stealth-and-light/design.md, D-015, D-016, D-019) ---
  BASE_MOVE_SPEED: number; // px/s
  STEALTH_SPEED_MULT: number; // ratio
  GAZE_WALK_MOVE_MULT: number; // ratio when unstealthed inside red gaze (0.65x)
  LIGHT_CHARGE_TIME: number; // s (no interference)
  LIGHT_CHARGE_UNDER_GAZE_MULT: number; // ratio (1 red cone -> ~3.0s)
  LIGHT_DRAIN_MULTI_GAZE: number; // /s (>=2 red cones drain charge)
  MULTI_GAZE_BREAK_TIME: number; // s (max endurance under >=2 cones before snap-break)
  LIGHT_UNDER_GAZE_MOVE_MULT: number; // ratio while charging under gaze
  LIGHT_IDLE_DECAY_RATE: number; // /s visual chest light decay while stealthed/idle
  LIGHT_SUCCESS_RECOVERY: number; // visual chest light recovery on successful burst
  LIGHT_MIN_POWER: number; // floor visual ember (never 0)
  ACT3_LOSS_TARGET_POWER: number; // cap after Act 3 loss (only-down min rule)
  TA_AURA_RADIUS: number; // px
  TA_STUTTER_INTERVAL: number; // s between involuntary stealth stutters near TA
  TA_LEAK_INTERVAL: number; // s between involuntary warm light leaks near TA
  LIGHT_BURST_RADIUS: number; // px constant radius (D-016: NOT scaled by light_power!)
  LIGHT_BURST_HITSTOP: number; // s unscaled real-time hitstop on breakthrough
  SPUTTER_STRUGGLE_TIME: number; // s (D-019: 0.90s Act 2 struggle-sputter)
  SPUTTER_COMMIT_THRESHOLD: number; // s (releasing >=0.60s smoothly completes final 0.3s fizzle)
  SPUTTER_FLAME_PEAK_TIME: number; // s (first 0.40s trembling hopeful flame)
  PLAYER_RADIUS: number; // px collision radius

  // --- Gaze & Requests (gaze-and-requests/design.md, D-011, D-012, D-016, D-017) ---
  CONE_DEFAULT_ANGLE: number; // deg
  CONE_DEFAULT_RANGE: number; // px
  GAZE_EXPOSURE_STAGGER: number; // s continuous unstealthed exposure -> recoil stagger
  GAZE_STAGGER_DURATION: number; // s recoil lock
  GAZE_STAGGER_PUSHBACK: number; // px half-step recoil distance
  GAZE_SNAP_RADIUS: number; // px radius of nearby NPCs turning toward light charge
  GAZE_SNAP_SPEED: number; // deg/s turn rate when snapping
  CARRY_MOVE_MULT: number; // ratio Act 1 light classmate box (carry-only, no stacking)
  CARRY_HEAVY_MOVE_MULT: number; // ratio Act 3 roommate heavy box
  REJECT_STAGGER_DURATION: number; // s sting stagger when rejecting roommate
  ACT3_DOOR_WINDOW: number; // s Act 3 opportunity door narrowing duration
  ACT3_DOOR_GRACE_WINDOW: number; // s player-favoring threshold grace window
  ACT3_COLD_ROOM_DURATION: number; // s D-017 4.0s cold white room light-shrink sequence
  ACT3_MISS_PAUSE_DURATION: number; // s 1.5s pause standing before closed door

  // --- Hidden Cracks & Finale (hidden-cracks/design.md, D-004, D-005, D-010, D-013, D-018) ---
  CRACK_MIN_GUARANTEED: number; // 4 guaranteed cracks
  CRACK_MAX_TOTAL: number; // 9 total cracks (4 guaranteed + 5 optional)
  FULL_OPEN_THRESHOLD: number; // >=6 full open, 4-5 narrow gap
  CRACK_SEED_DB_OFFSET: number; // -16 dB buried beneath ambient/gaze noise
  FINAL_STAGE_REAL_SEC: number; // 110 s target compressed duration
  FINAL_FAIL_ATTEMPTS: number; // 2 required failed attempts before unlocking finale gate
  FINAL_REVEAL_TOTAL_CHIME_SEC: number; // 2.0 s total sequential crack+echo reveal (1.8-2.2s)
  REVEAL_ECHO_FRAGMENT_SEC: number; // 0.18 s distant reverberant scene echo tail (0.15-0.20s)
  DOOR_OPEN_AUDIO_SEC: number; // 1.8 s latch + hinge opening beat
  EPILOGUE_IDLE_FADE_SEC: number; // 15 s promptless epilogue idle fade
  NARROW_SQUEEZE_MOVE_MULT: number; // ratio sideways friction squeeze through narrow gap

  // --- Audio ---
  STEALTH_LOWPASS_RAMP_SEC: number; // 0.08 s smooth underwater transition
  STEALTH_LOWPASS_HZ: number; // underwater muffled cutoff
  NORMAL_LOWPASS_HZ: number; // open clarity cutoff
}

export const DEFAULT_CONFIG: Readonly<GameConfig> = Object.freeze({
  PX_PER_METER: 60,

  BASE_MOVE_SPEED: 210,
  STEALTH_SPEED_MULT: 1.05,
  GAZE_WALK_MOVE_MULT: 0.65,
  LIGHT_CHARGE_TIME: 1.35,
  LIGHT_CHARGE_UNDER_GAZE_MULT: 0.45,
  LIGHT_DRAIN_MULTI_GAZE: 0.50,
  MULTI_GAZE_BREAK_TIME: 1.20,
  LIGHT_UNDER_GAZE_MOVE_MULT: 0.55,
  LIGHT_IDLE_DECAY_RATE: 0.004,
  LIGHT_SUCCESS_RECOVERY: 0.12,
  LIGHT_MIN_POWER: 0.15,
  ACT3_LOSS_TARGET_POWER: 0.20,
  TA_AURA_RADIUS: 140,
  TA_STUTTER_INTERVAL: 1.15,
  TA_LEAK_INTERVAL: 1.55,
  LIGHT_BURST_RADIUS: 145,
  LIGHT_BURST_HITSTOP: 0.06,
  SPUTTER_STRUGGLE_TIME: 0.90,
  SPUTTER_COMMIT_THRESHOLD: 0.60,
  SPUTTER_FLAME_PEAK_TIME: 0.40,
  PLAYER_RADIUS: 18,

  CONE_DEFAULT_ANGLE: 55,
  CONE_DEFAULT_RANGE: 240,
  GAZE_EXPOSURE_STAGGER: 1.80,
  GAZE_STAGGER_DURATION: 0.35,
  GAZE_STAGGER_PUSHBACK: 34,
  GAZE_SNAP_RADIUS: 300,
  GAZE_SNAP_SPEED: 260,
  CARRY_MOVE_MULT: 0.85,
  CARRY_HEAVY_MOVE_MULT: 0.72,
  REJECT_STAGGER_DURATION: 0.40,
  ACT3_DOOR_WINDOW: 48,
  ACT3_DOOR_GRACE_WINDOW: 0.15,
  ACT3_COLD_ROOM_DURATION: 4.0,
  ACT3_MISS_PAUSE_DURATION: 1.5,

  CRACK_MIN_GUARANTEED: 4,
  CRACK_MAX_TOTAL: 9,
  FULL_OPEN_THRESHOLD: 6,
  CRACK_SEED_DB_OFFSET: -16,
  FINAL_STAGE_REAL_SEC: 110,
  FINAL_FAIL_ATTEMPTS: 2,
  FINAL_REVEAL_TOTAL_CHIME_SEC: 2.0,
  REVEAL_ECHO_FRAGMENT_SEC: 0.18,
  DOOR_OPEN_AUDIO_SEC: 1.8,
  EPILOGUE_IDLE_FADE_SEC: 15,
  NARROW_SQUEEZE_MOVE_MULT: 0.46,

  STEALTH_LOWPASS_RAMP_SEC: 0.08,
  STEALTH_LOWPASS_HZ: 420,
  NORMAL_LOWPASS_HZ: 16500,
});

export function createConfig(overrides: Partial<GameConfig> = {}): GameConfig {
  return { ...DEFAULT_CONFIG, ...overrides };
}
