import { Primitive } from './Primitive';
import { AABB } from '../math/AABB';

export interface CircleOptions {
  radius?: number;
  startAngle?: number;
  endAngle?: number;
  fill?: string | null;
  stroke?: string | null;
  strokeWidth?: number;
}

export class Circle extends Primitive {
  public readonly type = 'circle';
  public radius: number;
  public startAngle: number;
  public endAngle: number;

  constructor(options: CircleOptions = {}) {
    super();
    this.radius = options.radius ?? 20;
    this.startAngle = options.startAngle ?? 0;
    this.endAngle = options.endAngle ?? Math.PI * 2;

    if (options.fill !== undefined) {
      this.fill = options.fill ? { color: options.fill } : null;
    }
    if (options.stroke) {
      this.stroke = {
        color: options.stroke,
        width: options.strokeWidth ?? 2
      };
    }
  }

  public getLocalBounds(out = new AABB()): AABB {
    const r = this.radius;
    const padding = (this.stroke?.width ?? 0) * 0.5;
    const bound = r + padding;
    return out.set(-bound, -bound, bound, bound);
  }
}
