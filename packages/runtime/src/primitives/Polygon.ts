import { Primitive } from './Primitive';
import { AABB } from '../math/AABB';
import { Vec2 } from '../math/Vec2';

export interface PolygonOptions {
  points?: (Vec2 | [number, number])[];
  fill?: string | null;
  stroke?: string | null;
  strokeWidth?: number;
  opacity?: number;
}

/**
 * Arbitrary 2D polygon primitive defined by ordered vertices.
 * Supports filled surfaces, boundary outlines, and custom opacities.
 */
export class Polygon extends Primitive {
  public readonly type = 'polygon';
  public points: Vec2[] = [];

  constructor(options: PolygonOptions = {}) {
    super();

    if (options.points) {
      this.points = options.points.map((p) =>
        Array.isArray(p) ? new Vec2(p[0], p[1]) : p.clone()
      );
    }

    if (options.fill !== undefined) {
      this.fill = options.fill ? { color: options.fill } : null;
    }

    if (options.stroke) {
      this.stroke = {
        color: options.stroke,
        width: options.strokeWidth ?? 1
      };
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
        Array.isArray(p) ? new Vec2(p[0], p[1]) : p.clone()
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

    const pad = (this.stroke?.width ?? 0) * 0.5;
    return out.set(minX - pad, minY - pad, maxX + pad, maxY + pad);
  }
}
