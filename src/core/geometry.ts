import type { Rect, Vec2 } from './types';

export interface Segment {
  ax: number;
  ay: number;
  bx: number;
  by: number;
}

export function dist(a: Vec2, b: Vec2): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function normalizeAngle(a: number): number {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export function angleDiff(from: number, to: number): number {
  return normalizeAngle(to - from);
}

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp(t, 0, 1);
}

export function rectToSegments(r: Rect): Segment[] {
  const x1 = r.x;
  const y1 = r.y;
  const x2 = r.x + r.w;
  const y2 = r.y + r.h;
  return [
    { ax: x1, ay: y1, bx: x2, by: y1 },
    { ax: x2, ay: y1, bx: x2, by: y2 },
    { ax: x2, ay: y2, bx: x1, by: y2 },
    { ax: x1, ay: y2, bx: x1, by: y1 },
  ];
}

/**
 * Resolve circle vs AABB collision, pushing circle cleanly out of the rectangle.
 */
export function resolveCircleRect(pos: Vec2, radius: number, rect: Rect): Vec2 {
  const closestX = clamp(pos.x, rect.x, rect.x + rect.w);
  const closestY = clamp(pos.y, rect.y, rect.y + rect.h);
  const dx = pos.x - closestX;
  const dy = pos.y - closestY;
  const distSq = dx * dx + dy * dy;

  if (distSq >= radius * radius) {
    return pos;
  }

  if (distSq > 1e-8) {
    const d = Math.sqrt(distSq);
    const push = radius - d;
    return {
      x: pos.x + (dx / d) * push,
      y: pos.y + (dy / d) * push,
    };
  }

  // Circle center is inside the rectangle — push out along shallowest axis
  const leftPen = pos.x - rect.x;
  const rightPen = rect.x + rect.w - pos.x;
  const topPen = pos.y - rect.y;
  const bottomPen = rect.y + rect.h - pos.y;
  const minPen = Math.min(leftPen, rightPen, topPen, bottomPen);
  if (minPen === leftPen) return { x: rect.x - radius, y: pos.y };
  if (minPen === rightPen) return { x: rect.x + rect.w + radius, y: pos.y };
  if (minPen === topPen) return { x: pos.x, y: rect.y - radius };
  return { x: pos.x, y: rect.y + rect.h + radius };
}

export function resolveCircleRects(pos: Vec2, radius: number, rects: Rect[]): Vec2 {
  let current = { x: pos.x, y: pos.y };
  // Two passes stabilize corner collisions
  for (let pass = 0; pass < 2; pass++) {
    for (const r of rects) {
      current = resolveCircleRect(current, radius, r);
    }
  }
  return current;
}

/**
 * Ray vs line segment intersection.
 * Returns distance t along unit direction (dx, dy) in [0, maxDist], or null if no hit.
 */
export function raySegmentIntersect(
  ox: number,
  oy: number,
  dx: number,
  dy: number,
  maxDist: number,
  seg: Segment
): number | null {
  const sx = seg.bx - seg.ax;
  const sy = seg.by - seg.ay;
  const denom = dx * sy - dy * sx;
  if (Math.abs(denom) < 1e-9) return null;

  const qpx = seg.ax - ox;
  const qpy = seg.ay - oy;
  const t = (qpx * sy - qpy * sx) / denom;
  const u = (qpx * dy - qpy * dx) / denom;

  if (t >= 0 && t <= maxDist && u >= -1e-6 && u <= 1 + 1e-6) {
    return t;
  }
  return null;
}

/**
 * Cast a single 2D ray against all occluder segments and return shortest hit distance.
 */
export function castRay(
  origin: Vec2,
  angle: number,
  maxDist: number,
  segments: Segment[]
): number {
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  let best = maxDist;

  for (let i = 0; i < segments.length; i++) {
    const t = raySegmentIntersect(origin.x, origin.y, dx, dy, best, segments[i]);
    if (t !== null && t < best) {
      best = t;
    }
  }
  return best;
}

/**
 * Exact line-of-sight check between two points against wall segments.
 */
export function hasLineOfSight(a: Vec2, b: Vec2, segments: Segment[]): boolean {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const distance = Math.hypot(dx, dy);
  if (distance < 1e-4) return true;
  const ux = dx / distance;
  const uy = dy / distance;

  for (let i = 0; i < segments.length; i++) {
    const t = raySegmentIntersect(a.x, a.y, ux, uy, distance - 1.5, segments[i]);
    if (t !== null && t > 1.5) {
      return false;
    }
  }
  return true;
}

/**
 * Build a wall-occluded 2D visibility fan polygon for a gaze cone.
 * Casts dense angular samples + exact wall corner rays inside the cone FOV
 * so shadow edges hug architectural corners cleanly without wall bleeding!
 */
export function buildClippedConePolygon(
  origin: Vec2,
  centerAngle: number,
  fovRad: number,
  range: number,
  segments: Segment[],
  baseSamples = 36
): Vec2[] {
  const halfFov = fovRad * 0.5;
  const relAngles: number[] = [];

  // Uniform fan samples
  for (let i = 0; i <= baseSamples; i++) {
    relAngles.push(-halfFov + (fovRad * i) / baseSamples);
  }

  // Add exact corner rays for every occluder endpoint inside cone range & FOV
  const eps = 0.0018;
  const maxCheckSq = (range + 40) * (range + 40);
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    const pts: [number, number][] = [
      [seg.ax, seg.ay],
      [seg.bx, seg.by],
    ];
    for (const [px, py] of pts) {
      const dx = px - origin.x;
      const dy = py - origin.y;
      if (dx * dx + dy * dy > maxCheckSq) continue;
      const rel = angleDiff(centerAngle, Math.atan2(dy, dx));
      if (rel >= -halfFov && rel <= halfFov) {
        if (rel - eps >= -halfFov) relAngles.push(rel - eps);
        relAngles.push(rel);
        if (rel + eps <= halfFov) relAngles.push(rel + eps);
      }
    }
  }

  relAngles.sort((a, b) => a - b);

  // Deduplicate near-identical angles
  const deduped: number[] = [];
  for (const a of relAngles) {
    if (deduped.length === 0 || a - deduped[deduped.length - 1] > 0.0005) {
      deduped.push(a);
    }
  }

  const polygon: Vec2[] = [];
  for (const rel of deduped) {
    const worldAngle = centerAngle + rel;
    const hitDist = castRay(origin, worldAngle, range, segments);
    polygon.push({
      x: origin.x + Math.cos(worldAngle) * hitDist,
      y: origin.y + Math.sin(worldAngle) * hitDist,
    });
  }
  return polygon;
}
