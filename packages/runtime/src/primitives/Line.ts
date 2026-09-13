import { Primitive } from './Primitive';
import { AABB } from '../math/AABB';
import { Vec2 } from '../math/Vec2';

export interface LineOptions {
  start?: Vec2 | [number, number];
  end?: Vec2 | [number, number];
  color?: string;
  width?: number;
  dash?: number[];
  cap?: 'butt' | 'round' | 'square';
}

export class Line extends Primitive {
  public readonly type = 'line';
  public start: Vec2;
  public end: Vec2;

  constructor(options: LineOptions = {}) {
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
      this.end = new Vec2((options.end as any).x ?? 100, (options.end as any).y ?? 0);
    } else {
      this.end = new Vec2(100, 0);
    }

    this.stroke = {
      color: options.color ?? '#38bdf8',
      width: options.width ?? 3,
      dash: options.dash,
      cap: options.cap ?? 'round'
    };
  }

  public getLocalBounds(out = new AABB()): AABB {
    const pad = (this.stroke?.width ?? 1) * 0.5;
    const minX = Math.min(this.start.x, this.end.x) - pad;
    const minY = Math.min(this.start.y, this.end.y) - pad;
    const maxX = Math.max(this.start.x, this.end.x) + pad;
    const maxY = Math.max(this.start.y, this.end.y) + pad;
    return out.set(minX, minY, maxX, maxY);
  }
}
