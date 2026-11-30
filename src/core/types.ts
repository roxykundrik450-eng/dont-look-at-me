export interface Vec2 {
  x: number;
  y: number;
}

export interface Rect {
  x: number; // left
  y: number; // top (2D plane, maps to +Z in 3D)
  w: number;
  h: number;
}

export type ActId = 'act1a' | 'act1b' | 'act2' | 'act3' | 'act3_cold' | 'act4a' | 'act4b';

export type CrackEventId =
  | 'act1_opt'
  | 'act1_call'
  | 'act2_opt'
  | 'act2_party'
  | 'act3_reject'
  | 'act3_door'
  | 'act4_ta'
  | 'act4_try_1'
  | 'act4_try_2';

export type SceneEchoTag =
  | 'act1_classroom'
  | 'act2_party'
  | 'act3_corridor'
  | 'act4_arena';

export interface CrackEntry {
  event_id: CrackEventId;
  scene_echo_tag: SceneEchoTag;
  outcome: 'success' | 'failed' | 'sputtered';
  isCrookedEmbarrassment: boolean; // true specifically for act2_party
  timestamp: number;
}

export type RoommateBond = 'bond_warm' | 'bond_cooled';

export type Act3Outcome =
  | 'pending'
  | 'helped_missed'
  | 'rejected_entered'
  | 'rejected_missed';

export type FinaleDoorMode = 'closed' | 'narrow' | 'full';

export type FinalePhase =
  | 'stage1' // 05:00 -> 03:20 (first try)
  | 'stage2' // 03:20 -> 01:40 (second try)
  | 'final_window' // 00:20 -> 00:00 (unlocked ONLY after 2 fails)
  | 'revealing_cracks' // 0.0 -> 2.0s sequential 'ka' + echo + crack glow
  | 'opening_door' // 2.0 -> 3.8s latch pop + hinge swing
  | 'walking_through' // player steers through narrow gap or full door
  | 'epilogue_corridor' // promptless extended corridor (15s idle OR spontaneous light -> crisp 'ka' cut)
  | 'stopped_outside' // rare edge case if player never pressed at 00:01 for 15s
  | 'credits';

export type NPCKind = 'crowd' | 'teacher' | 'roommate' | 'captain' | 'ta';

export interface GazeConeSpec {
  origin: Vec2;
  baseAngle: number; // radians
  angle: number; // current facing angle in radians
  fovRad: number; // full opening angle in radians
  range: number; // px
  sweepAmplitude: number; // radians
  sweepSpeed: number; // rad/s
  sweepPhase: number;
  locked: boolean; // locked cones do NOT snap to player's light
  active: boolean;
  indifferent?: boolean; // Act 3 cold room sweeping beam
}

export interface NPCEntity {
  id: string;
  kind: NPCKind;
  pos: Vec2;
  homePos: Vec2;
  facing: number;
  cone: GazeConeSpec | null;
  patrolPath?: Vec2[];
  patrolSpeed?: number;
  patrolIndex?: number;
  bubbleText?: string;
  bubbleTimer?: number;
  snappedToPlayer?: boolean;
  cuppingLight?: boolean; // Captain stairwell <=3s subtle silhouette
  holdingPhone?: boolean; // TA during Act 2 applause
  walkingAway?: boolean;
  walkTarget?: Vec2;
  walkSpeed?: number;
  hidden?: boolean;
  invisibleBody?: boolean;
}

export type PropKind =
  | 'wall'
  | 'desk'
  | 'podium'
  | 'pillar'
  | 'table'
  | 'bench'
  | 'terminal'
  | 'door_frame'
  | 'window_wall'
  | 'stair_railing';

export interface ArchProp {
  id: string;
  kind: PropKind;
  rect: Rect;
  height: number; // in world meters
  blocksMovement: boolean;
  blocksGaze: boolean;
  accent?: 'cold' | 'dark' | 'warm_trim';
}

export interface RequestBoxEntity {
  id: string;
  ownerId: string;
  pos: Vec2;
  homePos: Vec2;
  dropTarget: Vec2;
  heavy: boolean; // false = Act 1 light classmate box (0.85x), true = Act 3 roommate heavy box (0.72x)
  state: 'waiting' | 'carried' | 'delivered' | 'rejected';
  promptBubble: string;
  thanksBubble: string;
  rejectBubble: string;
}

export interface InteractNode {
  id: string;
  crackEventId?: CrackEventId;
  sceneEchoTag?: SceneEchoTag;
  pos: Vec2;
  radius: number;
  kind:
    | 'tutorial_lamp'
    | 'act1_opt'
    | 'act1_call_zone'
    | 'act2_opt'
    | 'act2_stage_zone'
    | 'act3_opportunity_door'
    | 'act4_ta_window'
    | 'act4_final_door'
    | 'act_exit_door';
  active: boolean;
  completed: boolean;
  label?: string; // ONLY diegetic short whisper, never numeric HUD
}

export interface AccessibilitySettings {
  shakeScale: number; // 0..1 (0% - 100%)
  reduceFlash: boolean; // static scanline texture on gaze cones, no edge jitter/flash
  colorblindDualChannel: boolean; // default true: diagonal scanlines + concentric ripples
  audioHapticPulse: boolean; // subtle corner pulse on crack/rhythm cues for deaf/muted play
  masterVolume: number; // 0..1
}

export interface KeyBindings {
  stealth: string; // KeyboardEvent.code, default 'KeyJ' (NEVER Shift/Ctrl!)
  light: string; // KeyboardEvent.code, default 'KeyK' (Space also works!)
}

export interface PlayerState {
  pos: Vec2;
  vel: Vec2;
  facing: number;
  stealthed: boolean;
  stealthDisabled: boolean;
  lightSputterOnly: boolean;
  chargingLight: boolean;
  lightCharge: number; // 0..1
  lightPower: number; // 0.15..1.0 (visual only in Acts 1-3 per D-016!)
  burstFlash: number; // 0..1 decaying pulse animation
  sputterPhase: 'idle' | 'rising' | 'crackling' | 'extinguished';
  sputterTimer: number;
  sputterCommitted: boolean;
  gazeCount: number;
  exposureTimer: number;
  multiGazeTimer: number;
  staggerTimer: number;
  staggerDir: Vec2;
  rejectStaggerTimer: number;
  carryingBoxId: string | null;
  nearTA: boolean;
  taStutterCooldown: number;
  taStutterFlash: number;
  taLeakCooldown: number;
  taLeakPulse: number; // 0..1 involuntary warm micro-leak
  squeezingGap: boolean;
  act1CallMode: boolean; // Act 1 roll-call stutter -> smooth surge curve
}

export interface InputSnapshot {
  moveX: number;
  moveY: number;
  stealthHeld: boolean;
  lightHeld: boolean;
  lightJustPressed: boolean;
  stealthJustPressed: boolean;
}
