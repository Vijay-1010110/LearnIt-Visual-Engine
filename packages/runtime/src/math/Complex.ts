/**
 * Complex Number representation: z = a + bi
 * Supports arithmetic, polar form conversions, exponential mapping,
 * roots of unity, and mathematical LaTeX formatting.
 */
export class Complex {
  public readonly re: number;
  public readonly im: number;

  constructor(re = 0, im = 0) {
    this.re = re;
    this.im = im;
  }

  public static from(re: number, im = 0): Complex {
    return new Complex(re, im);
  }

  public static fromPolar(r: number, theta: number): Complex {
    return new Complex(r * Math.cos(theta), r * Math.sin(theta));
  }

  public static i(): Complex {
    return new Complex(0, 1);
  }

  public static zero(): Complex {
    return new Complex(0, 0);
  }

  public static one(): Complex {
    return new Complex(1, 0);
  }

  /** Modulus / magnitude: |z| = sqrt(a² + b²) */
  public get modulus(): number {
    return Math.hypot(this.re, this.im);
  }

  /** Argument / phase angle in radians: θ = atan2(b, a) ∈ (-π, π] */
  public get argument(): number {
    return Math.atan2(this.im, this.re);
  }

  /** Conjugate: z* = a - bi */
  public conjugate(): Complex {
    return new Complex(this.re, -this.im);
  }

  /** Negation: -z = -a - bi */
  public negate(): Complex {
    return new Complex(-this.re, -this.im);
  }

  /** Addition: z1 + z2 */
  public add(other: Complex | number): Complex {
    if (typeof other === 'number') {
      return new Complex(this.re + other, this.im);
    }
    return new Complex(this.re + other.re, this.im + other.im);
  }

  /** Subtraction: z1 - z2 */
  public sub(other: Complex | number): Complex {
    if (typeof other === 'number') {
      return new Complex(this.re - other, this.im);
    }
    return new Complex(this.re - other.re, this.im - other.im);
  }

  /** Multiplication: (a + bi)(c + di) = (ac - bd) + (ad + bc)i */
  public multiply(other: Complex | number): Complex {
    if (typeof other === 'number') {
      return new Complex(this.re * other, this.im * other);
    }
    return new Complex(
      this.re * other.re - this.im * other.im,
      this.re * other.im + this.im * other.re
    );
  }

  /** Division: (a + bi) / (c + di) */
  public divide(other: Complex | number): Complex {
    if (typeof other === 'number') {
      return new Complex(this.re / other, this.im / other);
    }
    const denom = other.re * other.re + other.im * other.im;
    if (denom === 0) throw new Error('Division by zero in Complex.divide');
    return new Complex(
      (this.re * other.re + this.im * other.im) / denom,
      (this.im * other.re - this.re * other.im) / denom
    );
  }

  /** Exponential: e^z = e^a * (cos(b) + i sin(b)) */
  public exp(): Complex {
    const expA = Math.exp(this.re);
    return new Complex(expA * Math.cos(this.im), expA * Math.sin(this.im));
  }

  /** Integer power: z^n */
  public pow(n: number): Complex {
    if (n === 0) return Complex.one();
    const r = Math.pow(this.modulus, n);
    const theta = this.argument * n;
    return Complex.fromPolar(r, theta);
  }

  /** Square root: sqrt(z) (principal branch) */
  public sqrt(): Complex {
    const r = Math.sqrt(this.modulus);
    const theta = this.argument * 0.5;
    return Complex.fromPolar(r, theta);
  }

  /** Calculates the n-th roots of unity: e^(i * 2πk / n) for k = 0, ..., n-1 */
  public static rootsOfUnity(n: number): Complex[] {
    if (n <= 0) return [];
    const roots: Complex[] = [];
    for (let k = 0; k < n; k++) {
      const angle = (2 * Math.PI * k) / n;
      roots.push(Complex.fromPolar(1, angle));
    }
    return roots;
  }

  public toArray(): [number, number] {
    return [this.re, this.im];
  }

  public toString(precision = 2): string {
    const a = Math.abs(this.re) < 1e-10 ? 0 : Number(this.re.toFixed(precision));
    const b = Math.abs(this.im) < 1e-10 ? 0 : Number(this.im.toFixed(precision));

    if (b === 0) return `${a}`;
    if (a === 0) return b === 1 ? 'i' : b === -1 ? '-i' : `${b}i`;
    const sign = b > 0 ? '+' : '-';
    const bStr = Math.abs(b) === 1 ? '' : `${Math.abs(b)}`;
    return `${a} ${sign} ${bStr}i`;
  }

  public toLatex(precision = 2): string {
    const a = Math.abs(this.re) < 1e-10 ? 0 : Number(this.re.toFixed(precision));
    const b = Math.abs(this.im) < 1e-10 ? 0 : Number(this.im.toFixed(precision));

    if (b === 0) return `${a}`;
    if (a === 0) return b === 1 ? 'i' : b === -1 ? '-i' : `${b}i`;
    const sign = b > 0 ? '+' : '-';
    const bStr = Math.abs(b) === 1 ? '' : `${Math.abs(b)}`;
    return `${a} ${sign} ${bStr}i`;
  }

  public toPolarLatex(precision = 2): string {
    const r = Number(this.modulus.toFixed(precision));
    const theta = Number(this.argument.toFixed(precision));
    return `${r} e^{${theta}i}`;
  }
}
