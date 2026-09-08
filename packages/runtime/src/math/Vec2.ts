/**
 * 2D Vector representation supporting both high-throughput mutating operations
 * and immutable static factory methods to eliminate garbage collection pressure.
 */
export class Vec2 {
  public x: number;
  public y: number;

  constructor(x = 0, y = 0) {
    this.x = x;
    this.y = y;
  }

  public set(x: number, y: number): this {
    this.x = x;
    this.y = y;
    return this;
  }

  public copy(v: Vec2): this {
    this.x = v.x;
    this.y = v.y;
    return this;
  }

  public clone(): Vec2 {
    return new Vec2(this.x, this.y);
  }

  public add(v: Vec2): this {
    this.x += v.x;
    this.y += v.y;
    return this;
  }

  public static add(a: Vec2, b: Vec2, out = new Vec2()): Vec2 {
    return out.set(a.x + b.x, a.y + b.y);
  }

  public sub(v: Vec2): this {
    this.x -= v.x;
    this.y -= v.y;
    return this;
  }

  public static sub(a: Vec2, b: Vec2, out = new Vec2()): Vec2 {
    return out.set(a.x - b.x, a.y - b.y);
  }

  public scale(s: number): this {
    this.x *= s;
    this.y *= s;
    return this;
  }

  public static scale(v: Vec2, s: number, out = new Vec2()): Vec2 {
    return out.set(v.x * s, v.y * s);
  }

  public dot(v: Vec2): number {
    return this.x * v.x + this.y * v.y;
  }

  /**
   * 2D scalar cross product (determinant): a.x * b.y - a.y * b.x
   */
  public cross(v: Vec2): number {
    return this.x * v.y - this.y * v.x;
  }

  public lengthSq(): number {
    return this.x * this.x + this.y * this.y;
  }

  public length(): number {
    return Math.hypot(this.x, this.y);
  }

  public normalize(): this {
    const len = this.length();
    if (len > 1e-9) {
      this.x /= len;
      this.y /= len;
    } else {
      this.x = 0;
      this.y = 0;
    }
    return this;
  }

  public distanceSq(v: Vec2): number {
    const dx = this.x - v.x;
    const dy = this.y - v.y;
    return dx * dx + dy * dy;
  }

  public distance(v: Vec2): number {
    return Math.hypot(this.x - v.x, this.y - v.y);
  }

  public lerp(target: Vec2, t: number): this {
    this.x += (target.x - this.x) * t;
    this.y += (target.y - this.y) * t;
    return this;
  }

  public static lerp(a: Vec2, b: Vec2, t: number, out = new Vec2()): Vec2 {
    return out.set(
      a.x + (b.x - a.x) * t,
      a.y + (b.y - a.y) * t
    );
  }

  public equals(v: Vec2, epsilon = 1e-6): boolean {
    return Math.abs(this.x - v.x) <= epsilon && Math.abs(this.y - v.y) <= epsilon;
  }

  public toArray(): [number, number] {
    return [this.x, this.y];
  }

  public static fromArray(arr: [number, number] | number[]): Vec2 {
    return new Vec2(arr[0] ?? 0, arr[1] ?? 0);
  }

  public static readonly ZERO = Object.freeze(new Vec2(0, 0));
  public static readonly ONE = Object.freeze(new Vec2(1, 1));
}
