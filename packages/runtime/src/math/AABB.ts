import { Vec2 } from './Vec2';
import { Mat3 } from './Mat3';

/**
 * Axis-Aligned Bounding Box (AABB) in 2D space.
 * Used for fast collision detection, spatial indexing, visibility culling,
 * and layout constraint verification.
 */
export class AABB {
  public min: Vec2;
  public max: Vec2;

  constructor(
    minX = Number.POSITIVE_INFINITY,
    minY = Number.POSITIVE_INFINITY,
    maxX = Number.NEGATIVE_INFINITY,
    maxY = Number.NEGATIVE_INFINITY
  ) {
    this.min = new Vec2(minX, minY);
    this.max = new Vec2(maxX, maxY);
  }

  public reset(): this {
    this.min.set(Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY);
    this.max.set(Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY);
    return this;
  }

  public set(minX: number, minY: number, maxX: number, maxY: number): this {
    this.min.set(minX, minY);
    this.max.set(maxX, maxY);
    return this;
  }

  public copy(other: AABB): this {
    this.min.copy(other.min);
    this.max.copy(other.max);
    return this;
  }

  public clone(): AABB {
    return new AABB(this.min.x, this.min.y, this.max.x, this.max.y);
  }

  public get width(): number {
    return Math.max(0, this.max.x - this.min.x);
  }

  public get height(): number {
    return Math.max(0, this.max.y - this.min.y);
  }

  public center(out = new Vec2()): Vec2 {
    return out.set((this.min.x + this.max.x) * 0.5, (this.min.y + this.max.y) * 0.5);
  }

  public expandToIncludePoint(p: Vec2): this {
    if (p.x < this.min.x) this.min.x = p.x;
    if (p.y < this.min.y) this.min.y = p.y;
    if (p.x > this.max.x) this.max.x = p.x;
    if (p.y > this.max.y) this.max.y = p.y;
    return this;
  }

  public expandToIncludeAABB(other: AABB): this {
    if (other.min.x < this.min.x) this.min.x = other.min.x;
    if (other.min.y < this.min.y) this.min.y = other.min.y;
    if (other.max.x > this.max.x) this.max.x = other.max.x;
    if (other.max.y > this.max.y) this.max.y = other.max.y;
    return this;
  }

  public containsPoint(p: Vec2): boolean {
    return p.x >= this.min.x && p.x <= this.max.x && p.y >= this.min.y && p.y <= this.max.y;
  }

  public intersects(other: AABB): boolean {
    return !(
      this.max.x < other.min.x ||
      this.min.x > other.max.x ||
      this.max.y < other.min.y ||
      this.min.y > other.max.y
    );
  }

  /**
   * Transforms the 4 corners of this AABB by a matrix and calculates the new bounding box.
   */
  public transform(matrix: Mat3, out = new AABB()): AABB {
    const minX = this.min.x;
    const minY = this.min.y;
    const maxX = this.max.x;
    const maxY = this.max.y;

    out.reset();
    const corner = new Vec2();

    matrix.transformPoint(corner.set(minX, minY), corner);
    out.expandToIncludePoint(corner);

    matrix.transformPoint(corner.set(maxX, minY), corner);
    out.expandToIncludePoint(corner);

    matrix.transformPoint(corner.set(maxX, maxY), corner);
    out.expandToIncludePoint(corner);

    matrix.transformPoint(corner.set(minX, maxY), corner);
    out.expandToIncludePoint(corner);

    return out;
  }

  public isValid(): boolean {
    return this.min.x <= this.max.x && this.min.y <= this.max.y;
  }
}
