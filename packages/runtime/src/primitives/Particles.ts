import { Primitive } from './Primitive';
import { AABB } from '../math/AABB';
import { Vec2 } from '../math/Vec2';

export interface ParticlesOptions {
  count: number;
  radius?: number;
  color?: string;
  bounds?: { width: number; height: number };
}

/**
 * High-performance batched particle buffer designed for gas molecules,
 * fluid markers, and acoustic pressure waves.
 */
export class Particles extends Primitive {
  public readonly type = 'particles';
  public readonly count: number;
  public readonly positions: Float32Array; // Interleaved [x0, y0, x1, y1, ...]
  public radius: number;
  public boundsWidth: number;
  public boundsHeight: number;

  constructor(options: ParticlesOptions) {
    super();
    this.count = options.count;
    this.positions = new Float32Array(this.count * 2);
    this.radius = options.radius ?? 2.5;
    this.boundsWidth = options.bounds?.width ?? 600;
    this.boundsHeight = options.bounds?.height ?? 200;

    this.fill = { color: options.color ?? '#38bdf8' };
    this.stroke = null;
  }

  public setParticle(index: number, x: number, y: number): void {
    const idx = index * 2;
    this.positions[idx] = x;
    this.positions[idx + 1] = y;
  }

  public getParticle(index: number, out = new Vec2()): Vec2 {
    const idx = index * 2;
    return out.set(this.positions[idx], this.positions[idx + 1]);
  }

  public getLocalBounds(out = new AABB()): AABB {
    return out.set(
      -this.radius,
      -this.radius,
      this.boundsWidth + this.radius,
      this.boundsHeight + this.radius
    );
  }
}
