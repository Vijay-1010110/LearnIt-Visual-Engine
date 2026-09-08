import { Vec2 } from './Vec2';

/**
 * 3x3 Matrix for 2D Affine Transformations.
 * Stored in column-major order to interface directly with WebGL:
 * 
 * [ 0: a,  3: c,  6: tx ]
 * [ 1: b,  4: d,  7: ty ]
 * [ 2: 0,  5: 0,  8: 1  ]
 */
export class Mat3 {
  public readonly data: Float32Array;

  constructor() {
    this.data = new Float32Array(9);
    this.identity();
  }

  public identity(): this {
    const d = this.data;
    d[0] = 1; d[3] = 0; d[6] = 0;
    d[1] = 0; d[4] = 1; d[7] = 0;
    d[2] = 0; d[5] = 0; d[8] = 1;
    return this;
  }

  public set(a: number, b: number, c: number, d: number, tx: number, ty: number): this {
    const m = this.data;
    m[0] = a; m[3] = c; m[6] = tx;
    m[1] = b; m[4] = d; m[7] = ty;
    m[2] = 0; m[5] = 0; m[8] = 1;
    return this;
  }

  public copy(other: Mat3): this {
    this.data.set(other.data);
    return this;
  }

  public clone(): Mat3 {
    const m = new Mat3();
    m.data.set(this.data);
    return m;
  }

  /**
   * Constructs affine matrix from components: Translation, Rotation, Scale, and Pivot.
   * M = Translate(tx, ty) * Rotate(rad) * Scale(sx, sy) * Translate(-px, -py)
   */
  public fromTransform(
    tx: number,
    ty: number,
    rotation: number,
    sx: number,
    sy: number,
    px = 0,
    py = 0
  ): this {
    const cos = Math.cos(rotation);
    const sin = Math.sin(rotation);

    const a = cos * sx;
    const b = sin * sx;
    const c = -sin * sy;
    const d = cos * sy;

    const newTx = tx - (a * px + c * py);
    const newTy = ty - (b * px + d * py);

    return this.set(a, b, c, d, newTx, newTy);
  }

  /**
   * Multiplies this matrix by another: this = this * other
   */
  public multiply(other: Mat3): this {
    Mat3.multiply(this, other, this);
    return this;
  }

  /**
   * Computes out = a * b
   */
  public static multiply(a: Mat3, b: Mat3, out = new Mat3()): Mat3 {
    const aD = a.data;
    const bD = b.data;
    const oD = out.data;

    const a00 = aD[0], a10 = aD[1];
    const a01 = aD[3], a11 = aD[4];
    const a02 = aD[6], a12 = aD[7];

    const b00 = bD[0], b10 = bD[1];
    const b01 = bD[3], b11 = bD[4];
    const b02 = bD[6], b12 = bD[7];

    oD[0] = a00 * b00 + a01 * b10;
    oD[1] = a10 * b00 + a11 * b10;
    oD[2] = 0;

    oD[3] = a00 * b01 + a01 * b11;
    oD[4] = a10 * b01 + a11 * b11;
    oD[5] = 0;

    oD[6] = a00 * b02 + a01 * b12 + a02;
    oD[7] = a10 * b02 + a11 * b12 + a12;
    oD[8] = 1;

    return out;
  }

  /**
   * Inverts the affine 3x3 matrix in-place.
   */
  public invert(): this {
    const m = this.data;
    const a00 = m[0], a10 = m[1];
    const a01 = m[3], a11 = m[4];
    const a02 = m[6], a12 = m[7];

    const det = a00 * a11 - a10 * a01;
    if (Math.abs(det) < 1e-12) {
      this.identity();
      return this;
    }

    const invDet = 1.0 / det;

    const b00 = a11 * invDet;
    const b10 = -a10 * invDet;
    const b01 = -a01 * invDet;
    const b11 = a00 * invDet;

    const b02 = (a01 * a12 - a11 * a02) * invDet;
    const b12 = (a10 * a02 - a00 * a12) * invDet;

    m[0] = b00; m[3] = b01; m[6] = b02;
    m[1] = b10; m[4] = b11; m[7] = b12;
    m[2] = 0;   m[5] = 0;   m[8] = 1;

    return this;
  }

  /**
   * Transforms a 2D point (applies rotation, scale, and translation).
   */
  public transformPoint(p: Vec2, out = new Vec2()): Vec2 {
    const m = this.data;
    const x = p.x;
    const y = p.y;
    return out.set(
      m[0] * x + m[3] * y + m[6],
      m[1] * x + m[4] * y + m[7]
    );
  }

  /**
   * Transforms a 2D vector (direction/magnitude only, ignores translation).
   */
  public transformVector(v: Vec2, out = new Vec2()): Vec2 {
    const m = this.data;
    const x = v.x;
    const y = v.y;
    return out.set(
      m[0] * x + m[3] * y,
      m[1] * x + m[4] * y
    );
  }

  public getTranslation(out = new Vec2()): Vec2 {
    return out.set(this.data[6], this.data[7]);
  }

  public getScale(out = new Vec2()): Vec2 {
    const m = this.data;
    const sx = Math.hypot(m[0], m[1]);
    const sy = Math.hypot(m[3], m[4]);
    return out.set(sx, sy);
  }

  public getRotation(): number {
    return Math.atan2(this.data[1], this.data[0]);
  }
}
