import { Primitive } from './Primitive';
import { AABB } from '../math/AABB';
import { Vec2 } from '../math/Vec2';

export interface PathOptions {
  points?: (Vec2 | [number, number])[];
  color?: string;
  stroke?: string | null;
  width?: number;
  strokeWidth?: number;
  dash?: number[];
  cap?: CanvasLineCap;
  join?: CanvasLineJoin;
  fill?: string | null;
  closed?: boolean;
  opacity?: number;
}

/**
 * First-class smooth path primitive for LearnIt Engine.
 * Renders smooth spline curves (or line segments) through sequential coordinate points,
 * supporting custom stroke styling, dash arrays, and fills.
 */
export class Path extends Primitive {
  public readonly type = 'path';
  public points: Vec2[] = [];
  public closed: boolean = false;

  constructor(options: PathOptions = {}) {
    super();

    if (options.points) {
      this.points = options.points.map((p) =>
        Array.isArray(p)
          ? new Vec2(p[0], p[1])
          : p && typeof (p as any).clone === 'function'
          ? (p as Vec2).clone()
          : p && typeof p === 'object'
          ? new Vec2((p as any).x ?? 0, (p as any).y ?? 0)
          : new Vec2(0, 0)
      );
    }

    this.closed = options.closed ?? false;

    const strokeColor = options.color ?? options.stroke ?? '#0ea5e9';
    const strokeWidth = options.width ?? options.strokeWidth ?? 3;

    this.stroke = {
      color: strokeColor,
      width: strokeWidth,
      dash: options.dash,
      cap: options.cap ?? 'round',
      join: options.join ?? 'round',
    };

    if (options.fill !== undefined) {
      this.fill = options.fill ? { color: options.fill } : null;
    }

    if (options.opacity !== undefined) {
      this.opacity = options.opacity;
    }
  }

  public setPoints(pts: (Vec2 | [number, number])[]): void {
    if (this.points.length === pts.length) {
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        if (Array.isArray(p)) {
          this.points[i].set(p[0], p[1]);
        } else {
          this.points[i].set(p.x, p.y);
        }
      }
    } else {
      this.points = pts.map((p) =>
        Array.isArray(p)
          ? new Vec2(p[0], p[1])
          : p && typeof (p as any).clone === 'function'
          ? (p as Vec2).clone()
          : p && typeof p === 'object'
          ? new Vec2((p as any).x ?? 0, (p as any).y ?? 0)
          : new Vec2(0, 0)
      );
    }
  }

  public getLocalBounds(out = new AABB()): AABB {
    if (this.points.length === 0) return out.set(0, 0, 0, 0);

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    for (const p of this.points) {
      if (p.x < minX) minX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.x > maxX) maxX = p.x;
      if (p.y > maxY) maxY = p.y;
    }

    const halfWidth = ((this.stroke?.width ?? 1) * 0.5);
    return out.set(minX - halfWidth, minY - halfWidth, maxX + halfWidth, maxY + halfWidth);
  }
}
