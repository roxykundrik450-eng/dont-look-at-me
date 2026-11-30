import type { GameConfig } from '../config';
import {
  angleDiff,
  buildClippedConePolygon,
  dist,
  hasLineOfSight,
  normalizeAngle,
  type Segment,
} from './geometry';
import type { GazeConeSpec, NPCEntity, PlayerState, Vec2 } from './types';

export interface GazeEvaluation {
  hitCount: number;
  hittingNpcIds: string[];
  averagePushDir: Vec2;
  closestIntensity: number; // 0..1 proximity intensity for audio/vignette
}

export function isPointInGazeCone(
  point: Vec2,
  cone: GazeConeSpec,
  occluders: Segment[]
): boolean {
  if (!cone.active) return false;
  const dx = point.x - cone.origin.x;
  const dy = point.y - cone.origin.y;
  const d = Math.hypot(dx, dy);
  if (d > cone.range) return false;
  if (d > 4) {
    const dirAngle = Math.atan2(dy, dx);
    const diff = Math.abs(angleDiff(cone.angle, dirAngle));
    if (diff > cone.fovRad * 0.5) return false;
  }
  return hasLineOfSight(cone.origin, point, occluders);
}

/**
 * Update NPC patrols, away-walking animations, ambient cone sweeps,
 * and dynamic snapping when the player is charging light nearby.
 */
export function updateNPCsAndGazes(
  npcs: NPCEntity[],
  player: PlayerState,
  dt: number,
  elapsedTime: number,
  config: GameConfig,
  occluders: Segment[]
): GazeEvaluation {
  const snapSpeedRad = (config.GAZE_SNAP_SPEED * Math.PI) / 180;
  let hitCount = 0;
  const hittingNpcIds: string[] = [];
  let pushX = 0;
  let pushY = 0;
  let closestIntensity = 0;

  for (const npc of npcs) {
    if (npc.hidden) continue;

    // 1. Walk-away scripted exit (e.g., rejected roommate or departing TA)
    if (npc.walkingAway && npc.walkTarget) {
      const dx = npc.walkTarget.x - npc.pos.x;
      const dy = npc.walkTarget.y - npc.pos.y;
      const d = Math.hypot(dx, dy);
      const speed = npc.walkSpeed ?? 78;
      if (d > 4) {
        npc.pos.x += (dx / d) * Math.min(d, speed * dt);
        npc.pos.y += (dy / d) * Math.min(d, speed * dt);
        npc.facing = Math.atan2(dy, dx);
      }
    } else if (npc.patrolPath && npc.patrolPath.length >= 2) {
      // 2. Routine everyday patrol (NPCs have their own lives, not hunting the player)
      const idx = npc.patrolIndex ?? 0;
      const target = npc.patrolPath[idx];
      const dx = target.x - npc.pos.x;
      const dy = target.y - npc.pos.y;
      const d = Math.hypot(dx, dy);
      const speed = npc.patrolSpeed ?? 56;
      if (d <= 6) {
        npc.patrolIndex = (idx + 1) % npc.patrolPath.length;
      } else {
        npc.pos.x += (dx / d) * Math.min(d, speed * dt);
        npc.pos.y += (dy / d) * Math.min(d, speed * dt);
        npc.facing = Math.atan2(dy, dx);
        if (npc.cone && !npc.snappedToPlayer) {
          npc.cone.baseAngle = npc.facing;
        }
      }
    }

    if (npc.bubbleTimer !== undefined && npc.bubbleTimer > 0) {
      npc.bubbleTimer = Math.max(0, npc.bubbleTimer - dt);
    }

    // 3. Update gaze cone orientation
    const cone = npc.cone;
    if (!cone) continue;
    cone.origin.x = npc.pos.x;
    cone.origin.y = npc.pos.y;

    if (!cone.active) continue;

    const distToPlayer = dist(npc.pos, player.pos);
    const shouldSnap =
      !cone.locked &&
      !player.stealthed &&
      (player.chargingLight || player.burstFlash > 0.35) &&
      distToPlayer <= config.GAZE_SNAP_RADIUS &&
      hasLineOfSight(npc.pos, player.pos, occluders);

    if (shouldSnap) {
      npc.snappedToPlayer = true;
      const desired = Math.atan2(player.pos.y - npc.pos.y, player.pos.x - npc.pos.x);
      const delta = angleDiff(cone.angle, desired);
      const maxStep = snapSpeedRad * dt;
      if (Math.abs(delta) <= maxStep) {
        cone.angle = desired;
      } else {
        cone.angle = normalizeAngle(cone.angle + Math.sign(delta) * maxStep);
      }
      npc.facing = cone.angle;
    } else {
      npc.snappedToPlayer = false;
      const targetSweep = normalizeAngle(
        cone.baseAngle +
          Math.sin(elapsedTime * cone.sweepSpeed + cone.sweepPhase) * cone.sweepAmplitude
      );
      const delta = angleDiff(cone.angle, targetSweep);
      const relaxStep = snapSpeedRad * 0.45 * dt;
      if (Math.abs(delta) <= relaxStep) {
        cone.angle = targetSweep;
      } else {
        cone.angle = normalizeAngle(cone.angle + Math.sign(delta) * relaxStep);
      }
      if (!npc.walkingAway) {
        npc.facing = cone.angle;
      }
    }

    // 4. Evaluate hit on player (wall-occluded)
    if (isPointInGazeCone(player.pos, cone, occluders)) {
      hitCount++;
      hittingNpcIds.push(npc.id);
      const dx = player.pos.x - cone.origin.x;
      const dy = player.pos.y - cone.origin.y;
      const d = Math.max(1, Math.hypot(dx, dy));
      pushX += dx / d;
      pushY += dy / d;
      const intensity = Math.max(0.25, 1 - d / cone.range);
      if (intensity > closestIntensity) closestIntensity = intensity;
    }
  }

  const pushMag = Math.hypot(pushX, pushY);
  const averagePushDir: Vec2 =
    pushMag > 1e-4 ? { x: pushX / pushMag, y: pushY / pushMag } : { x: 0, y: 1 };

  return {
    hitCount,
    hittingNpcIds,
    averagePushDir,
    closestIntensity,
  };
}

export function getClippedConeVertices(cone: GazeConeSpec, occluders: Segment[]): Vec2[] {
  return buildClippedConePolygon(cone.origin, cone.angle, cone.fovRad, cone.range, occluders, 40);
}
