import type { GameConfig } from '../config';
import type {
  ActId,
  ArchProp,
  InteractNode,
  NPCEntity,
  Rect,
  RequestBoxEntity,
  RoommateBond,
  Vec2,
} from './types';

export interface FloorGuideSpec {
  from: Vec2;
  to: Vec2;
  color: 'warm' | 'cool';
  opacity?: number;
}

export interface WindowShaftSpec {
  x: number;
  y: number;
  w: number;
  h: number;
  angle: number;
}

export interface LevelBlueprint {
  actId: ActId;
  title: string;
  bounds: Rect;
  playerStart: Vec2;
  coldTint: number; // 0 = neutral dark monochrome, 1 = Act 3 cold sterile white
  ambientKind: 'empty_room' | 'lecture' | 'party' | 'corridor' | 'cold_room' | 'arena';
  stealthDisabledByDefault: boolean;
  props: ArchProp[];
  npcs: NPCEntity[];
  boxes: RequestBoxEntity[];
  nodes: InteractNode[];
  guides: FloorGuideSpec[];
  windowShafts: WindowShaftSpec[];
  cameraOffset: { y: number; z: number };
  // Special architectural door markers rendered dynamically
  dynamicDoor?: {
    kind: 'narrowing_opportunity' | 'cold_closing' | 'finale_monument';
    x: number;
    y: number;
    width: number;
    orientation: 'vertical' | 'horizontal'; // vertical = east/west wall, horizontal = north/south wall
  };
  // Far epilogue distant door + solitary sweeping red gaze in act4b
  epilogueFarDoor?: {
    x: number;
    y: number;
    width: number;
  };
}

function makeBoundsWalls(
  b: Rect,
  prefix: string,
  height = 2.6,
  openNorthGap?: { x: number; w: number },
  openSouthGap?: { x: number; w: number }
): ArchProp[] {
  const t = 28;
  const props: ArchProp[] = [
    // West wall
    {
      id: `${prefix}_west`,
      kind: 'window_wall',
      rect: { x: b.x - t, y: b.y - t, w: t, h: b.h + t * 2 },
      height,
      blocksMovement: true,
      blocksGaze: true,
    },
    // East wall
    {
      id: `${prefix}_east`,
      kind: 'wall',
      rect: { x: b.x + b.w, y: b.y - t, w: t, h: b.h + t * 2 },
      height,
      blocksMovement: true,
      blocksGaze: true,
    },
  ];

  if (openSouthGap) {
    const leftW = openSouthGap.x - openSouthGap.w / 2 - (b.x - t);
    const rightX = openSouthGap.x + openSouthGap.w / 2;
    const rightW = b.x + b.w + t - rightX;
    if (leftW > 2) {
      props.push({
        id: `${prefix}_south_l`,
        kind: 'wall',
        rect: { x: b.x - t, y: b.y + b.h, w: leftW, h: t },
        height,
        blocksMovement: true,
        blocksGaze: true,
      });
    }
    if (rightW > 2) {
      props.push({
        id: `${prefix}_south_r`,
        kind: 'wall',
        rect: { x: rightX, y: b.y + b.h, w: rightW, h: t },
        height,
        blocksMovement: true,
        blocksGaze: true,
      });
    }
  } else {
    props.push({
      id: `${prefix}_south`,
      kind: 'wall',
      rect: { x: b.x - t, y: b.y + b.h, w: b.w + t * 2, h: t },
      height,
      blocksMovement: true,
      blocksGaze: true,
    });
  }

  if (openNorthGap) {
    const leftW = openNorthGap.x - openNorthGap.w / 2 - (b.x - t);
    const rightX = openNorthGap.x + openNorthGap.w / 2;
    const rightW = b.x + b.w + t - rightX;
    if (leftW > 2) {
      props.push({
        id: `${prefix}_north_l`,
        kind: 'wall',
        rect: { x: b.x - t, y: b.y - t, w: leftW, h: t },
        height,
        blocksMovement: true,
        blocksGaze: true,
      });
    }
    if (rightW > 2) {
      props.push({
        id: `${prefix}_north_r`,
        kind: 'wall',
        rect: { x: rightX, y: b.y - t, w: rightW, h: t },
        height,
        blocksMovement: true,
        blocksGaze: true,
      });
    }
  } else {
    props.push({
      id: `${prefix}_north`,
      kind: 'wall',
      rect: { x: b.x - t, y: b.y - t, w: b.w + t * 2, h: t },
      height,
      blocksMovement: true,
      blocksGaze: true,
    });
  }
  return props;
}

export function buildLevel(
  actId: ActId,
  config: GameConfig,
  roommateBond: RoommateBond = 'bond_warm'
): LevelBlueprint {
  const fov = (config.CONE_DEFAULT_ANGLE * Math.PI) / 180;
  const range = config.CONE_DEFAULT_RANGE;

  switch (actId) {
    case 'act1a': {
      // Act 1A: Empty Classroom — zero-pressure Light tutorial (D-014)
      const bounds: Rect = { x: -360, y: -250, w: 720, h: 500 };
      const props: ArchProp[] = [
        ...makeBoundsWalls(bounds, 'a1a', 2.7),
        // Blackboard podium
        {
          id: 'a1a_podium',
          kind: 'podium',
          rect: { x: -110, y: -210, w: 220, h: 48 },
          height: 0.95,
          blocksMovement: true,
          blocksGaze: false,
          accent: 'warm_trim',
        },
        // Two calm rows of empty student desks
        { id: 'a1a_d1', kind: 'desk', rect: { x: -240, y: -55, w: 130, h: 44 }, height: 0.78, blocksMovement: true, blocksGaze: false },
        { id: 'a1a_d2', kind: 'desk', rect: { x: 110, y: -55, w: 130, h: 44 }, height: 0.78, blocksMovement: true, blocksGaze: false },
        { id: 'a1a_d3', kind: 'desk', rect: { x: -240, y: 65, w: 130, h: 44 }, height: 0.78, blocksMovement: true, blocksGaze: false },
        { id: 'a1a_d4', kind: 'desk', rect: { x: 110, y: 65, w: 130, h: 44 }, height: 0.78, blocksMovement: true, blocksGaze: false },
      ];

      return {
        actId: 'act1a',
        title: '第一幕 · 空教室',
        bounds,
        playerStart: { x: 0, y: 175 },
        coldTint: 0.04,
        ambientKind: 'empty_room',
        stealthDisabledByDefault: false,
        props,
        npcs: [],
        boxes: [],
        nodes: [
          {
            id: 'act1_tutorial_lamp',
            pos: { x: 0, y: -120 },
            radius: 75,
            kind: 'tutorial_lamp',
            active: true,
            completed: false,
            label: '长按 K / 空格 / 左键',
          },
          {
            id: 'act1a_exit',
            pos: { x: 280, y: -232 },
            radius: 56,
            kind: 'act_exit_door',
            active: false,
            completed: false,
          },
        ],
        guides: [
          { from: { x: 0, y: 150 }, to: { x: 0, y: -115 }, color: 'warm', opacity: 0.35 },
          { from: { x: 15, y: -125 }, to: { x: 280, y: -232 }, color: 'warm', opacity: 0.22 },
        ],
        windowShafts: [
          { x: -210, y: -90, w: 280, h: 95, angle: 0.16 },
          { x: -210, y: 70, w: 280, h: 95, angle: 0.16 },
        ],
        cameraOffset: { y: 3.35, z: 6.6 },
      };
    }

    case 'act1b': {
      // Act 1B: Lecture Hall & Corridor — Stealth + small classmate box (0.85x) + TA brush + opt + Teacher roll call
      const bounds: Rect = { x: -490, y: -380, w: 980, h: 720 };
      const props: ArchProp[] = [
        ...makeBoundsWalls(bounds, 'a1b', 2.8),
        // Corridor-to-lecture waist-high divider wall with wide middle passage (blocks gaze, preserves low-angle 3D sightline!)
        { id: 'a1b_div_l', kind: 'wall', rect: { x: -490, y: -20, w: 340, h: 26 }, height: 1.45, blocksMovement: true, blocksGaze: true },
        { id: 'a1b_div_r', kind: 'wall', rect: { x: 150, y: -20, w: 340, h: 26 }, height: 1.45, blocksMovement: true, blocksGaze: true },
        // Architectural pillars in corridor (real gaze cover!)
        { id: 'a1b_pil_1', kind: 'pillar', rect: { x: -165, y: 145, w: 54, h: 54 }, height: 2.6, blocksMovement: true, blocksGaze: true },
        { id: 'a1b_pil_2', kind: 'pillar', rect: { x: 135, y: 145, w: 54, h: 54 }, height: 2.6, blocksMovement: true, blocksGaze: true },
        // Drop-off desk for classmate small request box
        { id: 'a1b_drop_desk', kind: 'desk', rect: { x: -445, y: 40, w: 92, h: 48 }, height: 0.85, blocksMovement: true, blocksGaze: false },
        // Lecture hall tiered desks
        { id: 'a1b_lec_1', kind: 'bench', rect: { x: -340, y: -120, w: 220, h: 36 }, height: 0.82, blocksMovement: true, blocksGaze: false },
        { id: 'a1b_lec_2', kind: 'bench', rect: { x: 120, y: -120, w: 220, h: 36 }, height: 0.82, blocksMovement: true, blocksGaze: false },
        { id: 'a1b_lec_3', kind: 'bench', rect: { x: -340, y: -220, w: 220, h: 36 }, height: 0.82, blocksMovement: true, blocksGaze: false },
        { id: 'a1b_lec_4', kind: 'bench', rect: { x: 120, y: -220, w: 220, h: 36 }, height: 0.82, blocksMovement: true, blocksGaze: false },
        // Front lecturer podium
        { id: 'a1b_podium', kind: 'podium', rect: { x: -120, y: -345, w: 240, h: 46 }, height: 1.0, blocksMovement: true, blocksGaze: false, accent: 'warm_trim' },
      ];

      const npcs: NPCEntity[] = [
        // Sweeping corridor students (teach silky stealth + cover)
        {
          id: 'a1b_crowd_1',
          kind: 'crowd',
          pos: { x: -45, y: 245 },
          homePos: { x: -45, y: 245 },
          facing: Math.PI,
          cone: {
            origin: { x: -45, y: 245 },
            baseAngle: Math.PI * 0.92,
            angle: Math.PI * 0.92,
            fovRad: fov,
            range: range * 0.95,
            sweepAmplitude: 0.65,
            sweepSpeed: 0.95,
            sweepPhase: 0,
            locked: false,
            active: true,
          },
        },
        {
          id: 'a1b_crowd_2',
          kind: 'crowd',
          pos: { x: 260, y: 215 },
          homePos: { x: 260, y: 215 },
          facing: Math.PI * 1.15,
          cone: {
            origin: { x: 260, y: 215 },
            baseAngle: Math.PI * 1.12,
            angle: Math.PI * 1.12,
            fovRad: fov,
            range: range * 0.92,
            sweepAmplitude: 0.55,
            sweepSpeed: 0.82,
            sweepPhase: 1.7,
            locked: false,
            active: true,
          },
        },
        // Classmate with small request box (light D-016 foreshadow)
        {
          id: 'a1b_classmate',
          kind: 'crowd',
          pos: { x: -255, y: 120 },
          homePos: { x: -255, y: 120 },
          facing: Math.PI * 0.35,
          cone: null,
          bubbleText: '顺手帮我递一下？',
          bubbleTimer: 99,
        },
        // TA calmly brushing past along corridor (D-008: zero gaze, triggers stealth stutter + involuntary warm leak)
        {
          id: 'ta_npc',
          kind: 'ta',
          pos: { x: -120, y: 65 },
          homePos: { x: -120, y: 65 },
          facing: 0,
          cone: null,
          patrolPath: [
            { x: -120, y: 65 },
            { x: 185, y: 65 },
          ],
          patrolSpeed: 54,
          patrolIndex: 1,
        },
        // Student near optional node (1 red cone — push-through feel!)
        {
          id: 'a1b_opt_watcher',
          kind: 'crowd',
          pos: { x: 405, y: 95 },
          homePos: { x: 405, y: 95 },
          facing: Math.PI * 0.82,
          cone: {
            origin: { x: 405, y: 95 },
            baseAngle: Math.PI * 0.85,
            angle: Math.PI * 0.85,
            fovRad: fov * 0.9,
            range: range * 0.88,
            sweepAmplitude: 0.4,
            sweepSpeed: 0.75,
            sweepPhase: 0.4,
            locked: false,
            active: true,
          },
        },
        // Teacher at podium — calm sweep until roll-call triggers
        {
          id: 'a1b_teacher',
          kind: 'teacher',
          pos: { x: 0, y: -285 },
          homePos: { x: 0, y: -285 },
          facing: Math.PI / 2,
          cone: {
            origin: { x: 0, y: -285 },
            baseAngle: Math.PI / 2,
            angle: Math.PI / 2,
            fovRad: fov * 1.15,
            range: 310,
            sweepAmplitude: 0.52,
            sweepSpeed: 0.65,
            sweepPhase: 0,
            locked: true,
            active: true,
          },
        },
      ];

      const boxes: RequestBoxEntity[] = [
        {
          id: 'act1_small_box',
          ownerId: 'a1b_classmate',
          pos: { x: -245, y: 162 },
          homePos: { x: -245, y: 162 },
          dropTarget: { x: -395, y: 105 },
          heavy: false,
          state: 'waiting',
          promptBubble: '顺手帮我递一下？',
          thanksBubble: '谢了',
          rejectBubble: '我自己拿吧',
        },
      ];

      return {
        actId: 'act1b',
        title: '第一幕 · 阶梯教室',
        bounds,
        playerStart: { x: -380, y: 265 },
        coldTint: 0.08,
        ambientKind: 'lecture',
        stealthDisabledByDefault: false,
        props,
        npcs,
        boxes,
        nodes: [
          {
            id: 'act1_opt',
            crackEventId: 'act1_opt',
            sceneEchoTag: 'act1_classroom',
            pos: { x: 315, y: 65 },
            radius: 68,
            kind: 'act1_opt',
            active: true,
            completed: false,
            label: '递出纸条',
          },
          {
            id: 'act1_call',
            crackEventId: 'act1_call',
            sceneEchoTag: 'act1_classroom',
            pos: { x: 0, y: -145 },
            radius: 74,
            kind: 'act1_call_zone',
            active: true,
            completed: false,
          },
          {
            id: 'act1b_exit',
            pos: { x: 345, y: -362 },
            radius: 56,
            kind: 'act_exit_door',
            active: false,
            completed: false,
          },
        ],
        guides: [
          { from: { x: -360, y: 265 }, to: { x: 0, y: 265 }, color: 'warm', opacity: 0.24 },
          { from: { x: 0, y: 265 }, to: { x: 0, y: -145 }, color: 'warm', opacity: 0.34 },
          { from: { x: 0, y: -145 }, to: { x: 345, y: -362 }, color: 'warm', opacity: 0.18 },
          { from: { x: -245, y: 162 }, to: { x: -395, y: 105 }, color: 'cool', opacity: 0.3 },
        ],
        windowShafts: [
          { x: -330, y: -165, w: 320, h: 110, angle: 0.14 },
          { x: -330, y: 195, w: 320, h: 110, angle: 0.14 },
        ],
        cameraOffset: { y: 4.1, z: 7.0 },
      };
    }

    case 'act2': {
      // Act 2: Icebreaker Party — act2_opt safely teaches >=2 red cones breaking charge; then Stage 0.9s sputter (D-019)
      const bounds: Rect = { x: -480, y: -350, w: 960, h: 680 };
      const props: ArchProp[] = [
        ...makeBoundsWalls(bounds, 'a2', 2.7),
        // Lounge divider & snack tables (real cover!)
        { id: 'a2_part_l', kind: 'wall', rect: { x: -260, y: 40, w: 120, h: 24 }, height: 1.9, blocksMovement: true, blocksGaze: true },
        { id: 'a2_tab_1', kind: 'table', rect: { x: -120, y: 160, w: 115, h: 52 }, height: 0.82, blocksMovement: true, blocksGaze: false },
        { id: 'a2_tab_2', kind: 'table', rect: { x: 185, y: -35, w: 100, h: 52 }, height: 0.82, blocksMovement: true, blocksGaze: false },
        { id: 'a2_pillar_r', kind: 'pillar', rect: { x: 95, y: 135, w: 48, h: 48 }, height: 2.5, blocksMovement: true, blocksGaze: true },
        // Raised stage rim at top-center
        { id: 'a2_stage_back', kind: 'podium', rect: { x: -160, y: -315, w: 320, h: 36 }, height: 0.65, blocksMovement: true, blocksGaze: false, accent: 'warm_trim' },
      ];

      const npcs: NPCEntity[] = [
        // Two nearby guests around act2_opt (x: 300, y: 175) — safely teach >=2 cones cross-locking & breaking charge (D-014)
        {
          id: 'a2_opt_g1',
          kind: 'crowd',
          pos: { x: 215, y: 95 },
          homePos: { x: 215, y: 95 },
          facing: 0.9,
          cone: {
            origin: { x: 215, y: 95 },
            baseAngle: 1.15,
            angle: 1.15,
            fovRad: fov,
            range: range * 0.96,
            sweepAmplitude: 0.35,
            sweepSpeed: 0.72,
            sweepPhase: 0.2,
            locked: false,
            active: true,
          },
        },
        {
          id: 'a2_opt_g2',
          kind: 'crowd',
          pos: { x: 395, y: 110 },
          homePos: { x: 395, y: 110 },
          facing: 2.1,
          cone: {
            origin: { x: 395, y: 110 },
            baseAngle: 2.05,
            angle: 2.05,
            fovRad: fov,
            range: range * 0.96,
            sweepAmplitude: 0.35,
            sweepSpeed: 0.86,
            sweepPhase: 2.1,
            locked: false,
            active: true,
          },
        },
        // Stage audience members (snap inward during lottery humiliation)
        {
          id: 'a2_aud_1',
          kind: 'crowd',
          pos: { x: -140, y: -55 },
          homePos: { x: -140, y: -55 },
          facing: -Math.PI * 0.35,
          cone: {
            origin: { x: -140, y: -55 },
            baseAngle: -Math.PI * 0.35,
            angle: -Math.PI * 0.35,
            fovRad: fov,
            range: 250,
            sweepAmplitude: 0.42,
            sweepSpeed: 0.8,
            sweepPhase: 0.5,
            locked: false,
            active: true,
          },
        },
        {
          id: 'a2_aud_2',
          kind: 'crowd',
          pos: { x: 135, y: -60 },
          homePos: { x: 135, y: -60 },
          facing: -Math.PI * 0.65,
          cone: {
            origin: { x: 135, y: -60 },
            baseAngle: -Math.PI * 0.65,
            angle: -Math.PI * 0.65,
            fovRad: fov,
            range: 250,
            sweepAmplitude: 0.42,
            sweepSpeed: 0.9,
            sweepPhase: 2.4,
            locked: false,
            active: true,
          },
        },
        {
          id: 'a2_host',
          kind: 'crowd',
          pos: { x: 120, y: -235 },
          homePos: { x: 120, y: -235 },
          facing: Math.PI * 0.92,
          cone: {
            origin: { x: 120, y: -235 },
            baseAngle: Math.PI * 0.9,
            angle: Math.PI * 0.9,
            fovRad: fov * 0.95,
            range: 230,
            sweepAmplitude: 0.3,
            sweepSpeed: 0.65,
            sweepPhase: 1.0,
            locked: true,
            active: true,
          },
        },
        // TA sitting quietly by the window looking down at phone (D-008)
        {
          id: 'ta_npc',
          kind: 'ta',
          pos: { x: -355, y: -145 },
          homePos: { x: -355, y: -145 },
          facing: 0.35,
          cone: null,
          holdingPhone: true,
        },
      ];

      return {
        actId: 'act2',
        title: '第二幕 · 破冰聚会',
        bounds,
        playerStart: { x: -350, y: 235 },
        coldTint: 0.06,
        ambientKind: 'party',
        stealthDisabledByDefault: false,
        props,
        npcs,
        boxes: [],
        nodes: [
          {
            id: 'act2_opt',
            crackEventId: 'act2_opt',
            sceneEchoTag: 'act2_party',
            pos: { x: 300, y: 195 },
            radius: 68,
            kind: 'act2_opt',
            active: true,
            completed: false,
            label: '打断冷笑话',
          },
          {
            id: 'act2_party',
            crackEventId: 'act2_party',
            sceneEchoTag: 'act2_party',
            pos: { x: 0, y: -185 },
            radius: 78,
            kind: 'act2_stage_zone',
            active: true,
            completed: false,
          },
          {
            id: 'act2_exit',
            pos: { x: 0, y: -332 },
            radius: 56,
            kind: 'act_exit_door',
            active: false,
            completed: false,
          },
        ],
        guides: [
          { from: { x: -320, y: 235 }, to: { x: 0, y: 80 }, color: 'warm', opacity: 0.22 },
          { from: { x: 0, y: 80 }, to: { x: 0, y: -185 }, color: 'warm', opacity: 0.32 },
        ],
        windowShafts: [
          { x: -340, y: -145, w: 220, h: 120, angle: 0.1 },
        ],
        cameraOffset: { y: 4.0, z: 7.0 },
      };
    }

    case 'act3': {
      // Act 3: "你人真好" — Horizontal corridor: Opportunity Door narrowing on far EAST,
      // unavoidable choke-point mid-corridor with Roommate + 1 heavy request pointing STRICTLY WEST (D-012, D-016)
      const bounds: Rect = { x: -560, y: -210, w: 1120, h: 420 };
      const props: ArchProp[] = [
        ...makeBoundsWalls(bounds, 'a3', 2.8),
        // Physical choke-point pillars at x = +10 (impossible to bypass Roommate without choosing Help or Reject!)
        { id: 'a3_choke_top', kind: 'wall', rect: { x: -16, y: -210, w: 46, h: 156 }, height: 2.5, blocksMovement: true, blocksGaze: true },
        { id: 'a3_choke_bot', kind: 'wall', rect: { x: -16, y: 54, w: 46, h: 156 }, height: 1.05, blocksMovement: true, blocksGaze: true },
        // Small cover alcoves along right sprint lane toward Opportunity Door
        { id: 'a3_cov_1', kind: 'pillar', rect: { x: 205, y: -105, w: 44, h: 44 }, height: 2.5, blocksMovement: true, blocksGaze: true },
        { id: 'a3_cov_2', kind: 'pillar', rect: { x: 355, y: 65, w: 44, h: 44 }, height: 2.5, blocksMovement: true, blocksGaze: true },
        // Downstairs office counter on far WEST (roommate drop-off)
        { id: 'a3_office', kind: 'desk', rect: { x: -535, y: -60, w: 56, h: 120 }, height: 0.95, blocksMovement: true, blocksGaze: false },
      ];

      const npcs: NPCEntity[] = [
        // Roommate at unavoidable choke-point
        {
          id: 'roommate_npc',
          kind: 'roommate',
          pos: { x: 52, y: -22 },
          homePos: { x: 52, y: -22 },
          facing: Math.PI,
          cone: {
            origin: { x: 52, y: -22 },
            baseAngle: Math.PI,
            angle: Math.PI,
            fovRad: (42 * Math.PI) / 180,
            range: 145,
            sweepAmplitude: 0.08,
            sweepSpeed: 0.6,
            sweepPhase: 0,
            locked: true,
            active: false, // activates sharply as sting when rejected!
          },
          bubbleText: '能帮我搬到楼下吗？',
          bubbleTimer: 99,
        },
        // Sweeping corridor gazes along the sprint to Opportunity Door (makes D-011 dual-loss genuinely possible if careless!)
        {
          id: 'a3_gaze_1',
          kind: 'crowd',
          pos: { x: 255, y: 150 },
          homePos: { x: 255, y: 150 },
          facing: -Math.PI / 2,
          cone: {
            origin: { x: 255, y: 150 },
            baseAngle: -Math.PI / 2,
            angle: -Math.PI / 2,
            fovRad: fov,
            range: 250,
            sweepAmplitude: 0.68,
            sweepSpeed: 1.05,
            sweepPhase: 0,
            locked: false,
            active: true,
          },
        },
        {
          id: 'a3_gaze_2',
          kind: 'crowd',
          pos: { x: 385, y: -150 },
          homePos: { x: 385, y: -150 },
          facing: Math.PI / 2,
          cone: {
            origin: { x: 385, y: -150 },
            baseAngle: Math.PI / 2,
            angle: Math.PI / 2,
            fovRad: fov,
            range: 255,
            sweepAmplitude: 0.62,
            sweepSpeed: 1.15,
            sweepPhase: 1.9,
            locked: false,
            active: true,
          },
        },
        // Corridor student on west return path (stealth-friendly while carrying roommate's box)
        {
          id: 'a3_gaze_west',
          kind: 'crowd',
          pos: { x: -290, y: -135 },
          homePos: { x: -290, y: -135 },
          facing: Math.PI / 2,
          cone: {
            origin: { x: -290, y: -135 },
            baseAngle: Math.PI / 2,
            angle: Math.PI / 2,
            fovRad: fov,
            range: 230,
            sweepAmplitude: 0.55,
            sweepSpeed: 0.85,
            sweepPhase: 0.7,
            locked: false,
            active: true,
          },
        },
      ];

      const boxes: RequestBoxEntity[] = [
        {
          id: 'act3_roommate_box',
          ownerId: 'roommate_npc',
          pos: { x: 18, y: 6 },
          homePos: { x: 18, y: 6 },
          dropTarget: { x: -455, y: 0 }, // STRICTLY OPPOSITE to the East Opportunity Door!
          heavy: true,
          state: 'waiting',
          promptBubble: '帮我搬去楼下吧？',
          thanksBubble: '谢了，还好有你',
          rejectBubble: '哦，那算了',
        },
      ];

      return {
        actId: 'act3',
        title: '第三幕 · “你人真好”',
        bounds,
        playerStart: { x: -135, y: 0 },
        coldTint: 0.14,
        ambientKind: 'corridor',
        stealthDisabledByDefault: false,
        props,
        npcs,
        boxes,
        nodes: [
          {
            id: 'act3_door',
            crackEventId: 'act3_door',
            sceneEchoTag: 'act3_corridor',
            pos: { x: 525, y: 0 },
            radius: 72,
            kind: 'act3_opportunity_door',
            active: true,
            completed: false,
          },
        ],
        guides: [
          // Clear warm floor guide pointing EAST to narrowing Opportunity Door
          { from: { x: -115, y: 0 }, to: { x: 525, y: 0 }, color: 'warm', opacity: 0.42 },
          // Clear cool floor guide pointing WEST (strictly opposite!) to Roommate's downstairs office
          { from: { x: 15, y: 18 }, to: { x: -455, y: 18 }, color: 'cool', opacity: 0.36 },
        ],
        windowShafts: [
          { x: -240, y: 0, w: 120, h: 360, angle: 0.08 },
          { x: 260, y: 0, w: 120, h: 360, angle: 0.08 },
        ],
        cameraOffset: { y: 3.9, z: 7.0 },
        dynamicDoor: {
          kind: 'narrowing_opportunity',
          x: 558,
          y: 0,
          width: 96,
          orientation: 'vertical',
        },
      };
    }

    case 'act3_cold': {
      // Act 3 Cold Room (D-017): 4-second sterile cold-white interior after rejecting roommate & entering door
      const bounds: Rect = { x: -320, y: -230, w: 640, h: 460 };
      const props: ArchProp[] = [
        ...makeBoundsWalls(bounds, 'a3c', 2.25, undefined, { x: 0, w: 112 }),
        // Long stark cold-white conference / interview table
        {
          id: 'a3c_table',
          kind: 'table',
          rect: { x: -175, y: -115, w: 350, h: 78 },
          height: 0.85,
          blocksMovement: true,
          blocksGaze: false,
          accent: 'cold',
        },
        // Cold monitors along table
        { id: 'a3c_mon1', kind: 'terminal', rect: { x: -120, y: -96, w: 46, h: 18 }, height: 1.25, blocksMovement: false, blocksGaze: false, accent: 'cold' },
        { id: 'a3c_mon2', kind: 'terminal', rect: { x: 0, y: -96, w: 46, h: 18 }, height: 1.25, blocksMovement: false, blocksGaze: false, accent: 'cold' },
        { id: 'a3c_mon3', kind: 'terminal', rect: { x: 96, y: -96, w: 46, h: 18 }, height: 1.25, blocksMovement: false, blocksGaze: false, accent: 'cold' },
      ];

      const npcs: NPCEntity[] = [
        // Indifferent interviewer casting a slow cold sweeping red gaze (zero welcome)
        {
          id: 'a3c_interviewer',
          kind: 'crowd',
          pos: { x: 0, y: -155 },
          homePos: { x: 0, y: -155 },
          facing: Math.PI / 2,
          cone: {
            origin: { x: 0, y: -155 },
            baseAngle: Math.PI / 2,
            angle: Math.PI * 0.25,
            fovRad: (44 * Math.PI) / 180,
            range: 360,
            sweepAmplitude: 0,
            sweepSpeed: 0,
            sweepPhase: 0,
            locked: true,
            active: true,
            indifferent: true,
          },
        },
        // Roommate glimpsed walking away outside the closing south door slit during the first 0.55s!
        {
          id: 'a3c_roommate_outside',
          kind: 'roommate',
          pos: { x: -10, y: 278 },
          homePos: { x: -10, y: 278 },
          facing: Math.PI * 0.85,
          cone: null,
          walkingAway: true,
          walkTarget: { x: -240, y: 315 },
          walkSpeed: 64,
        },
      ];

      return {
        actId: 'act3_cold',
        title: '门内',
        bounds,
        playerStart: { x: 0, y: 125 },
        coldTint: 0.92,
        ambientKind: 'cold_room',
        stealthDisabledByDefault: true,
        props,
        npcs,
        boxes: [],
        nodes: [],
        guides: [],
        windowShafts: [],
        cameraOffset: { y: 5.0, z: 6.4 },
        dynamicDoor: {
          kind: 'cold_closing',
          x: 0,
          y: 230,
          width: 104,
          orientation: 'horizontal',
        },
      };
    }

    case 'act4a': {
      // Act 4A: Graduation Corridor — Captain's <=3s stairwell trembling glimpse + Roommate bond + TA departure window
      const bounds: Rect = { x: -340, y: -440, w: 680, h: 780 };
      const props: ArchProp[] = [
        ...makeBoundsWalls(bounds, 'a4a', 2.8, { x: 0, w: 120 }),
        // Side stairwell railing alcove on bottom-left (Captain <=3s silhouette)
        { id: 'a4a_stair_wall', kind: 'stair_railing', rect: { x: -340, y: 80, w: 135, h: 18 }, height: 1.15, blocksMovement: true, blocksGaze: false },
        { id: 'a4a_stair_pillar', kind: 'pillar', rect: { x: -205, y: 80, w: 28, h: 125 }, height: 2.6, blocksMovement: true, blocksGaze: false },
        // Quiet hallway benches
        { id: 'a4a_bench_r', kind: 'bench', rect: { x: 245, y: -40, w: 58, h: 125 }, height: 0.65, blocksMovement: true, blocksGaze: false },
        { id: 'a4a_bench_l', kind: 'bench', rect: { x: -295, y: -210, w: 58, h: 125 }, height: 0.65, blocksMovement: true, blocksGaze: false },
      ];

      const isCooled = roommateBond === 'bond_cooled';
      const npcs: NPCEntity[] = [
        // Captain's <=3s trembling cupped-light silhouette in stairwell (zero dialogue!)
        {
          id: 'captain_stairwell',
          kind: 'captain',
          pos: { x: -275, y: 155 },
          homePos: { x: -275, y: 155 },
          facing: Math.PI * 1.15, // turned away
          cone: null,
          cuppingLight: true,
        },
        // Roommate cross-act bond state (D-006): keeps noticeable distance & averted gaze if cooled
        {
          id: 'roommate_act4',
          kind: 'roommate',
          pos: isCooled ? { x: 265, y: 35 } : { x: 145, y: 35 },
          homePos: isCooled ? { x: 265, y: 35 } : { x: 145, y: 35 },
          facing: isCooled ? 0.2 : Math.PI,
          cone: isCooled
            ? {
                origin: { x: 265, y: 35 },
                baseAngle: -0.35, // deliberately turned away
                angle: -0.35,
                fovRad: (38 * Math.PI) / 180,
                range: 130,
                sweepAmplitude: 0.04,
                sweepSpeed: 0.4,
                sweepPhase: 0,
                locked: true,
                active: true,
              }
            : null,
          bubbleText: isCooled ? undefined : '决赛加油',
          bubbleTimer: isCooled ? 0 : 99,
        },
        // TA at corridor far north end, about to depart (D-008: leaves on their own schedule regardless!)
        {
          id: 'ta_npc',
          kind: 'ta',
          pos: { x: 0, y: -270 },
          homePos: { x: 0, y: -270 },
          facing: -Math.PI / 2,
          cone: null,
          bubbleText: '正在输入中…',
          bubbleTimer: 5.5,
        },
        // Captain by east arena entrance
        {
          id: 'captain_door',
          kind: 'captain',
          pos: { x: 255, y: -335 },
          homePos: { x: 255, y: -335 },
          facing: Math.PI,
          cone: null,
          bubbleText: '最后五分钟了',
          bubbleTimer: 99,
        },
      ];

      return {
        actId: 'act4a',
        title: '第四幕 · 走廊尽头',
        bounds,
        playerStart: { x: 0, y: 270 },
        coldTint: 0.24,
        ambientKind: 'corridor',
        stealthDisabledByDefault: false,
        props,
        npcs,
        boxes: [],
        nodes: [
          {
            id: 'act4_ta',
            crackEventId: 'act4_ta',
            sceneEchoTag: 'act3_corridor',
            pos: { x: 0, y: -220 },
            radius: 120,
            kind: 'act4_ta_window',
            active: true,
            completed: false,
          },
          {
            id: 'act4a_exit',
            pos: { x: 295, y: -335 },
            radius: 65,
            kind: 'act_exit_door',
            active: true,
            completed: false,
          },
        ],
        guides: [
          { from: { x: 0, y: 250 }, to: { x: 0, y: -255 }, color: 'warm', opacity: 0.22 },
          { from: { x: 20, y: -335 }, to: { x: 295, y: -335 }, color: 'warm', opacity: 0.34 },
        ],
        windowShafts: [
          { x: -160, y: -120, w: 300, h: 110, angle: 0.12 },
          { x: -160, y: -310, w: 300, h: 110, angle: 0.12 },
        ],
        cameraOffset: { y: 3.6, z: 6.6 },
      };
    }

    case 'act4b': {
      // Act 4B: 05:00 Arena Finale + Seamless Extended Epilogue Corridor (D-013, D-018)
      // Arena occupies y: [-240, 320]; Monumental Final Door at y = -240;
      // Seamless Extended Corridor runs y: [-1020, -240] right behind the door!
      const bounds: Rect = { x: -460, y: -860, w: 920, h: 1180 };
      const props: ArchProp[] = [
        // Outer south wall
        { id: 'a4b_south', kind: 'wall', rect: { x: -488, y: 320, w: 976, h: 28 }, height: 2.9, blocksMovement: true, blocksGaze: true },
        // Arena west/east walls (y: -268 .. 320 — flush with monumental door divider!)
        { id: 'a4b_west', kind: 'window_wall', rect: { x: -488, y: -268, w: 28, h: 588 }, height: 2.9, blocksMovement: true, blocksGaze: true },
        { id: 'a4b_east', kind: 'wall', rect: { x: 460, y: -268, w: 28, h: 588 }, height: 2.9, blocksMovement: true, blocksGaze: true },
        // Monumental Final Door Divider Wall at y = -240 (door opening x: [-70, +70])
        { id: 'a4b_door_wall_l', kind: 'wall', rect: { x: -488, y: -268, w: 418, h: 28 }, height: 3.2, blocksMovement: true, blocksGaze: true },
        { id: 'a4b_door_wall_r', kind: 'wall', rect: { x: 70, y: -268, w: 418, h: 28 }, height: 3.2, blocksMovement: true, blocksGaze: true },
        // Extended Epilogue Corridor Walls (seamless single-shot behind final door, y: -860 .. -268)
        { id: 'a4b_epi_west', kind: 'window_wall', rect: { x: -230, y: -860, w: 28, h: 592 }, height: 3.2, blocksMovement: true, blocksGaze: true },
        { id: 'a4b_epi_east', kind: 'wall', rect: { x: 202, y: -860, w: 28, h: 592 }, height: 3.2, blocksMovement: true, blocksGaze: true },
        { id: 'a4b_epi_north', kind: 'wall', rect: { x: -230, y: -888, w: 460, h: 28 }, height: 3.6, blocksMovement: true, blocksGaze: true },
        // Arena cover desks & side pillars (leaves central sightline straight to the monumental door!)
        { id: 'a4b_desk_l', kind: 'desk', rect: { x: -255, y: 55, w: 120, h: 46 }, height: 0.9, blocksMovement: true, blocksGaze: true },
        { id: 'a4b_desk_r', kind: 'desk', rect: { x: 135, y: 55, w: 120, h: 46 }, height: 0.9, blocksMovement: true, blocksGaze: true },
        { id: 'a4b_pil_l', kind: 'pillar', rect: { x: -135, y: -65, w: 50, h: 50 }, height: 2.35, blocksMovement: true, blocksGaze: true },
        { id: 'a4b_pil_r', kind: 'pillar', rect: { x: 85, y: -65, w: 50, h: 50 }, height: 2.35, blocksMovement: true, blocksGaze: true },
        // Captain's own competition terminal on east flank (pushing his own door!)
        { id: 'a4b_cap_term', kind: 'terminal', rect: { x: 350, y: -115, w: 72, h: 44 }, height: 1.15, blocksMovement: true, blocksGaze: false, accent: 'warm_trim' },
      ];

      const npcs: NPCEntity[] = [
        // Captain intensely focused on his own terminal (not babysitting player!)
        {
          id: 'captain_arena',
          kind: 'captain',
          pos: { x: 345, y: -50 },
          homePos: { x: 345, y: -50 },
          facing: -Math.PI / 2,
          cone: null,
        },
        // Arena judges / spectators sweeping gazes across approach to Final Door
        {
          id: 'a4b_judge_l',
          kind: 'crowd',
          pos: { x: -335, y: -110 },
          homePos: { x: -335, y: -110 },
          facing: 0.15,
          cone: {
            origin: { x: -335, y: -110 },
            baseAngle: 0.18,
            angle: 0.18,
            fovRad: fov,
            range: 340,
            sweepAmplitude: 0.55,
            sweepSpeed: 1.05,
            sweepPhase: 0.3,
            locked: false,
            active: true,
          },
        },
        {
          id: 'a4b_judge_r',
          kind: 'crowd',
          pos: { x: 255, y: -170 },
          homePos: { x: 255, y: -170 },
          facing: Math.PI * 0.85,
          cone: {
            origin: { x: 255, y: -170 },
            baseAngle: Math.PI * 0.85,
            angle: Math.PI * 0.85,
            fovRad: fov,
            range: 320,
            sweepAmplitude: 0.52,
            sweepSpeed: 0.95,
            sweepPhase: 2.2,
            locked: false,
            active: true,
          },
        },
        {
          id: 'a4b_judge_mid',
          kind: 'crowd',
          pos: { x: -120, y: 175 },
          homePos: { x: -120, y: 175 },
          facing: -Math.PI / 2,
          cone: {
            origin: { x: -120, y: 175 },
            baseAngle: -Math.PI * 0.42,
            angle: -Math.PI * 0.42,
            fovRad: fov * 0.92,
            range: 270,
            sweepAmplitude: 0.58,
            sweepSpeed: 0.88,
            sweepPhase: 1.4,
            locked: false,
            active: true,
          },
        },
        // Solitary distant sweeping red beam in front of the next larger dark door in Epilogue Corridor (D-013)
        {
          id: 'epilogue_far_gaze',
          kind: 'crowd',
          pos: { x: 168, y: -690 },
          homePos: { x: 168, y: -690 },
          facing: Math.PI * 0.85,
          invisibleBody: true, // pure architectural unseen gaze beam from distant door
          cone: {
            origin: { x: 168, y: -690 },
            baseAngle: Math.PI * 0.82,
            angle: Math.PI * 0.82,
            fovRad: (42 * Math.PI) / 180,
            range: 370,
            sweepAmplitude: 0.34,
            sweepSpeed: 0.38,
            sweepPhase: 0,
            locked: true,
            active: true,
            indifferent: true,
          },
        },
      ];

      return {
        actId: 'act4b',
        title: '第四幕 · 最后五分钟',
        bounds,
        playerStart: { x: 0, y: 235 },
        coldTint: 0.20,
        ambientKind: 'arena',
        stealthDisabledByDefault: true, // Arena forces facing red light directly!
        props,
        npcs,
        boxes: [],
        nodes: [
          {
            id: 'act4_final_door',
            pos: { x: 0, y: -200 },
            radius: 92,
            kind: 'act4_final_door',
            active: true,
            completed: false,
          },
        ],
        guides: [
          { from: { x: 0, y: 225 }, to: { x: 0, y: -225 }, color: 'warm', opacity: 0.28 },
        ],
        windowShafts: [
          { x: -280, y: -60, w: 280, h: 120, angle: 0.14 },
          { x: -70, y: -475, w: 250, h: 125, angle: 0.1 },
          { x: -70, y: -690, w: 250, h: 125, angle: 0.1 },
        ],
        cameraOffset: { y: 4.1, z: 7.2 },
        dynamicDoor: {
          kind: 'finale_monument',
          x: 0,
          y: -254,
          width: 140,
          orientation: 'horizontal',
        },
        epilogueFarDoor: {
          x: 0,
          y: -854,
          width: 220,
        },
      };
    }
  }
}
