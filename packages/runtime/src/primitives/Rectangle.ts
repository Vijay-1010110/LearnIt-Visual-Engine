import { Primitive } from './Primitive';
import { AABB } from '../math/AABB';
import { Vec2 } from '../math/Vec2';

export interface RectangleOptions {
  width?: number;
  height?: number;
  cornerRadius?: number;
  anchor?: Vec2 | [number, number];
  fill?: string | null;
  stroke?: string | null;
  strokeWidth?: number;
}

export class Rectangle extends Primitive {
  public readonly type = 'rectangle';
  public width: number;
  public height: number;
  public cornerRadius: number;
  public anchor: Vec2;

  constructor(options: RectangleOptions = {}) {
    super();
    this.width = options.width ?? 100;
    this.height = options.height ?? 60;
    this.cornerRadius = options.cornerRadius ?? 0;

    if (Array.isArray(options.anchor)) {
      this.anchor = new Vec2(options.anchor[0], options.anchor[1]);
    } else if (options.anchor && typeof (options.anchor as any).clone === 'function') {
      this.anchor = (options.anchor as Vec2).clone();
    } else if (options.anchor && typeof options.anchor === 'object') {
      this.anchor = new Vec2((options.anchor as any).x ?? 0.5, (options.anchor as any).y ?? 0.5);
    } else {
      this.anchor = new Vec2(0.5, 0.5); // Center origin by default
    }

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
    const pad = (this.stroke?.width ?? 0) * 0.5;
    const minX = -this.width * this.anchor.x - pad;
    const minY = -this.height * this.anchor.y - pad;
    const maxX = this.width * (1.0 - this.anchor.x) + pad;
    const maxY = this.height * (1.0 - this.anchor.y) + pad;
    return out.set(minX, minY, maxX, maxY);
  }
}
