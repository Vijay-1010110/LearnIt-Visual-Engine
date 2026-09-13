import { Primitive } from './Primitive';
import { AABB } from '../math/AABB';
import { Vec2 } from '../math/Vec2';

export interface ArrowOptions {
  start?: Vec2 | [number, number];
  end?: Vec2 | [number, number];
  color?: string;
  width?: number;
  headLength?: number;
  headAngle?: number;
  doubleHeaded?: boolean;
}

export class Arrow extends Primitive {
  public readonly type = 'arrow';
  public start: Vec2;
  public end: Vec2;
  public headLength: number;
  public headAngle: number;
  public doubleHeaded: boolean;

  constructor(options: ArrowOptions = {}) {
    super();
    this.fill = null;

    if (Array.isArray(options.start)) {
      this.start = new Vec2(options.start[0], options.start[1]);
    } else if (options.start && typeof (options.start as any).clone === 'function') {
      this.start = (options.start as Vec2).clone();
    } else if (options.start && typeof options.start === 'object') {
      this.start = new Vec2((options.start as any).x ?? 0, (options.start as any).y ?? 0);
    } else {
      this.start = new Vec2(0, 0);
    }

    if (Array.isArray(options.end)) {
      this.end = new Vec2(options.end[0], options.end[1]);
    } else if (options.end && typeof (options.end as any).clone === 'function') {
      this.end = (options.end as Vec2).clone();
    } else if (options.end && typeof options.end === 'object') {
      this.end = new Vec2((options.end as any).x ?? 120, (options.end as any).y ?? 0);
    } else {
      this.end = new Vec2(120, 0);
    }

    this.headLength = options.headLength ?? 14;
    this.headAngle = options.headAngle ?? Math.PI / 6; // 30 degrees
    this.doubleHeaded = options.doubleHeaded ?? false;

    this.stroke = {
      color: options.color ?? '#f59e0b', // amber-500
      width: options.width ?? 3,
      cap: 'round',
      join: 'round'
    };
  }

  public getLocalBounds(out = new AABB()): AABB {
    const pad = Math.max(this.stroke?.width ?? 1, this.headLength);
    const minX = Math.min(this.start.x, this.end.x) - pad;
    const minY = Math.min(this.start.y, this.end.y) - pad;
    const maxX = Math.max(this.start.x, this.end.x) + pad;
    const maxY = Math.max(this.start.y, this.end.y) + pad;
    return out.set(minX, minY, maxX, maxY);
  }
}
