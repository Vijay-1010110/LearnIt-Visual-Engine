var A0 = Object.defineProperty;
var I0 = (e, t, r) => t in e ? A0(e, t, { enumerable: !0, configurable: !0, writable: !0, value: r }) : e[t] = r;
var b = (e, t, r) => I0(e, typeof t != "symbol" ? t + "" : t, r);
const Ne = class Ne {
  constructor(t = 0, r = 0) {
    b(this, "x");
    b(this, "y");
    this.x = t, this.y = r;
  }
  set(t, r) {
    return this.x = t, this.y = r, this;
  }
  copy(t) {
    return this.x = t.x, this.y = t.y, this;
  }
  clone() {
    return new Ne(this.x, this.y);
  }
  add(t) {
    return this.x += t.x, this.y += t.y, this;
  }
  static add(t, r, i = new Ne()) {
    return i.set(t.x + r.x, t.y + r.y);
  }
  sub(t) {
    return this.x -= t.x, this.y -= t.y, this;
  }
  static sub(t, r, i = new Ne()) {
    return i.set(t.x - r.x, t.y - r.y);
  }
  scale(t) {
    return this.x *= t, this.y *= t, this;
  }
  static scale(t, r, i = new Ne()) {
    return i.set(t.x * r, t.y * r);
  }
  dot(t) {
    return this.x * t.x + this.y * t.y;
  }
  /**
   * 2D scalar cross product (determinant): a.x * b.y - a.y * b.x
   */
  cross(t) {
    return this.x * t.y - this.y * t.x;
  }
  lengthSq() {
    return this.x * this.x + this.y * this.y;
  }
  length() {
    return Math.hypot(this.x, this.y);
  }
  normalize() {
    const t = this.length();
    return t > 1e-9 ? (this.x /= t, this.y /= t) : (this.x = 0, this.y = 0), this;
  }
  distanceSq(t) {
    const r = this.x - t.x, i = this.y - t.y;
    return r * r + i * i;
  }
  distance(t) {
    return Math.hypot(this.x - t.x, this.y - t.y);
  }
  lerp(t, r) {
    return this.x += (t.x - this.x) * r, this.y += (t.y - this.y) * r, this;
  }
  static lerp(t, r, i, a = new Ne()) {
    return a.set(
      t.x + (r.x - t.x) * i,
      t.y + (r.y - t.y) * i
    );
  }
  equals(t, r = 1e-6) {
    return Math.abs(this.x - t.x) <= r && Math.abs(this.y - t.y) <= r;
  }
  toArray() {
    return [this.x, this.y];
  }
  static fromArray(t) {
    return new Ne(t[0] ?? 0, t[1] ?? 0);
  }
};
b(Ne, "ZERO", Object.freeze(new Ne(0, 0))), b(Ne, "ONE", Object.freeze(new Ne(1, 1)));
let V = Ne;
class vt {
  constructor() {
    b(this, "data");
    this.data = new Float32Array(9), this.identity();
  }
  identity() {
    const t = this.data;
    return t[0] = 1, t[3] = 0, t[6] = 0, t[1] = 0, t[4] = 1, t[7] = 0, t[2] = 0, t[5] = 0, t[8] = 1, this;
  }
  set(t, r, i, a, n, o) {
    const s = this.data;
    return s[0] = t, s[3] = i, s[6] = n, s[1] = r, s[4] = a, s[7] = o, s[2] = 0, s[5] = 0, s[8] = 1, this;
  }
  copy(t) {
    return this.data.set(t.data), this;
  }
  clone() {
    const t = new vt();
    return t.data.set(this.data), t;
  }
  /**
   * Constructs affine matrix from components: Translation, Rotation, Scale, and Pivot.
   * M = Translate(tx, ty) * Rotate(rad) * Scale(sx, sy) * Translate(-px, -py)
   */
  fromTransform(t, r, i, a, n, o = 0, s = 0) {
    const l = Math.cos(i), d = Math.sin(i), c = l * a, f = d * a, g = -d * n, m = l * n, w = t - (c * o + g * s), k = r - (f * o + m * s);
    return this.set(c, f, g, m, w, k);
  }
  /**
   * Multiplies this matrix by another: this = this * other
   */
  multiply(t) {
    return vt.multiply(this, t, this), this;
  }
  /**
   * Computes out = a * b
   */
  static multiply(t, r, i = new vt()) {
    const a = t.data, n = r.data, o = i.data, s = a[0], l = a[1], d = a[3], c = a[4], f = a[6], g = a[7], m = n[0], w = n[1], k = n[3], v = n[4], M = n[6], C = n[7];
    return o[0] = s * m + d * w, o[1] = l * m + c * w, o[2] = 0, o[3] = s * k + d * v, o[4] = l * k + c * v, o[5] = 0, o[6] = s * M + d * C + f, o[7] = l * M + c * C + g, o[8] = 1, i;
  }
  /**
   * Inverts the affine 3x3 matrix in-place.
   */
  invert() {
    const t = this.data, r = t[0], i = t[1], a = t[3], n = t[4], o = t[6], s = t[7], l = r * n - i * a;
    if (Math.abs(l) < 1e-12)
      return this.identity(), this;
    const d = 1 / l, c = n * d, f = -i * d, g = -a * d, m = r * d, w = (a * s - n * o) * d, k = (i * o - r * s) * d;
    return t[0] = c, t[3] = g, t[6] = w, t[1] = f, t[4] = m, t[7] = k, t[2] = 0, t[5] = 0, t[8] = 1, this;
  }
  /**
   * Transforms a 2D point (applies rotation, scale, and translation).
   */
  transformPoint(t, r = new V()) {
    const i = this.data, a = t.x, n = t.y;
    return r.set(
      i[0] * a + i[3] * n + i[6],
      i[1] * a + i[4] * n + i[7]
    );
  }
  /**
   * Transforms a 2D vector (direction/magnitude only, ignores translation).
   */
  transformVector(t, r = new V()) {
    const i = this.data, a = t.x, n = t.y;
    return r.set(
      i[0] * a + i[3] * n,
      i[1] * a + i[4] * n
    );
  }
  getTranslation(t = new V()) {
    return t.set(this.data[6], this.data[7]);
  }
  getScale(t = new V()) {
    const r = this.data, i = Math.hypot(r[0], r[1]), a = Math.hypot(r[3], r[4]);
    return t.set(i, a);
  }
  getRotation() {
    return Math.atan2(this.data[1], this.data[0]);
  }
}
class Ae {
  constructor(t = Number.POSITIVE_INFINITY, r = Number.POSITIVE_INFINITY, i = Number.NEGATIVE_INFINITY, a = Number.NEGATIVE_INFINITY) {
    b(this, "min");
    b(this, "max");
    this.min = new V(t, r), this.max = new V(i, a);
  }
  reset() {
    return this.min.set(Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY), this.max.set(Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY), this;
  }
  set(t, r, i, a) {
    return this.min.set(t, r), this.max.set(i, a), this;
  }
  copy(t) {
    return this.min.copy(t.min), this.max.copy(t.max), this;
  }
  clone() {
    return new Ae(this.min.x, this.min.y, this.max.x, this.max.y);
  }
  get width() {
    return Math.max(0, this.max.x - this.min.x);
  }
  get height() {
    return Math.max(0, this.max.y - this.min.y);
  }
  center(t = new V()) {
    return t.set((this.min.x + this.max.x) * 0.5, (this.min.y + this.max.y) * 0.5);
  }
  expandToIncludePoint(t) {
    return t.x < this.min.x && (this.min.x = t.x), t.y < this.min.y && (this.min.y = t.y), t.x > this.max.x && (this.max.x = t.x), t.y > this.max.y && (this.max.y = t.y), this;
  }
  expandToIncludeAABB(t) {
    return t.min.x < this.min.x && (this.min.x = t.min.x), t.min.y < this.min.y && (this.min.y = t.min.y), t.max.x > this.max.x && (this.max.x = t.max.x), t.max.y > this.max.y && (this.max.y = t.max.y), this;
  }
  containsPoint(t) {
    return t.x >= this.min.x && t.x <= this.max.x && t.y >= this.min.y && t.y <= this.max.y;
  }
  intersects(t) {
    return !(this.max.x < t.min.x || this.min.x > t.max.x || this.max.y < t.min.y || this.min.y > t.max.y);
  }
  /**
   * Transforms the 4 corners of this AABB by a matrix and calculates the new bounding box.
   */
  transform(t, r = new Ae()) {
    const i = this.min.x, a = this.min.y, n = this.max.x, o = this.max.y;
    r.reset();
    const s = new V();
    return t.transformPoint(s.set(i, a), s), r.expandToIncludePoint(s), t.transformPoint(s.set(n, a), s), r.expandToIncludePoint(s), t.transformPoint(s.set(n, o), s), r.expandToIncludePoint(s), t.transformPoint(s.set(i, o), s), r.expandToIncludePoint(s), r;
  }
  isValid() {
    return this.min.x <= this.max.x && this.min.y <= this.max.y;
  }
}
const oe = class oe {
  static initBuiltIns() {
    oe.initialized || (oe.initialized = !0, oe.register("spectrum", [
      { t: 0, color: [239, 68, 68] },
      // Red
      { t: 0.2, color: [249, 115, 22] },
      // Orange
      { t: 0.4, color: [234, 179, 8] },
      // Yellow
      { t: 0.6, color: [34, 197, 94] },
      // Green
      { t: 0.8, color: [6, 182, 212] },
      // Cyan
      { t: 1, color: [168, 85, 247] }
      // Purple
    ]), oe.register("viridis", [
      { t: 0, color: [68, 1, 84] },
      { t: 0.25, color: [59, 82, 139] },
      { t: 0.5, color: [33, 145, 140] },
      { t: 0.75, color: [94, 201, 98] },
      { t: 1, color: [253, 231, 37] }
    ]), oe.register("plasma", [
      { t: 0, color: [13, 8, 135] },
      { t: 0.25, color: [126, 3, 168] },
      { t: 0.5, color: [204, 71, 120] },
      { t: 0.75, color: [248, 149, 64] },
      { t: 1, color: [240, 249, 33] }
    ]), oe.register("ocean", [
      { t: 0, color: [15, 23, 42] },
      { t: 0.25, color: [14, 116, 144] },
      { t: 0.5, color: [6, 182, 212] },
      { t: 0.75, color: [52, 211, 153] },
      { t: 1, color: [224, 242, 254] }
    ]), oe.register("sunset", [
      { t: 0, color: [49, 10, 82] },
      { t: 0.3, color: [180, 24, 80] },
      { t: 0.65, color: [249, 115, 22] },
      { t: 1, color: [250, 204, 21] }
    ]), oe.register("turbo", [
      { t: 0, color: [48, 18, 59] },
      { t: 0.2, color: [70, 134, 251] },
      { t: 0.4, color: [27, 229, 181] },
      { t: 0.6, color: [164, 252, 60] },
      { t: 0.8, color: [251, 155, 38] },
      { t: 1, color: [122, 4, 3] }
    ]), oe.register("coolwarm", [
      { t: 0, color: [59, 76, 192] },
      { t: 0.5, color: [221, 221, 221] },
      { t: 1, color: [180, 4, 38] }
    ]));
  }
  /**
   * Register a custom colormap palette.
   */
  static register(t, r) {
    const i = [...r].sort((a, n) => a.t - n.t);
    oe.maps.set(t.toLowerCase(), i);
  }
  static listNames() {
    return oe.initialized || oe.initBuiltIns(), Array.from(oe.maps.keys());
  }
  /**
   * Sample the colormap at normalized value t in [0, 1], returning [R, G, B].
   */
  static sampleRgb(t, r) {
    oe.initialized || oe.initBuiltIns();
    const i = oe.maps.get(t.toLowerCase()) ?? oe.maps.get("spectrum"), a = Math.max(0, Math.min(1, r));
    if (a <= i[0].t) return [...i[0].color];
    if (a >= i[i.length - 1].t) return [...i[i.length - 1].color];
    for (let n = 0; n < i.length - 1; n++) {
      const o = i[n], s = i[n + 1];
      if (a >= o.t && a <= s.t) {
        const l = s.t - o.t, d = l > 0 ? (a - o.t) / l : 0, c = Math.round(o.color[0] + (s.color[0] - o.color[0]) * d), f = Math.round(o.color[1] + (s.color[1] - o.color[1]) * d), g = Math.round(o.color[2] + (s.color[2] - o.color[2]) * d);
        return [c, f, g];
      }
    }
    return [255, 255, 255];
  }
  /**
   * Sample the colormap at normalized value t, returning a CSS rgb() string.
   */
  static sample(t, r) {
    const [i, a, n] = oe.sampleRgb(t, r);
    return `rgb(${i}, ${a}, ${n})`;
  }
  /**
   * Sample the colormap at normalized value t, returning a hex color string (#rrggbb).
   */
  static sampleHex(t, r) {
    const [i, a, n] = oe.sampleRgb(t, r);
    return `#${((1 << 24) + (i << 16) + (a << 8) + n).toString(16).slice(1)}`;
  }
  /**
   * Sample the colormap with 3D diffuse hillshade normal lighting.
   *
   * @param name Palette name
   * @param t Normalized value [0, 1]
   * @param normal Surface normal vector [nx, ny, nz]
   * @param lightDir Normalized light vector [lx, ly, lz] (defaults to [0.42, -0.56, 0.71])
   * @param ambient Ambient light factor (default: 0.38)
   * @param diffuse Diffuse light factor (default: 0.62)
   */
  static sampleWithLighting(t, r, i, a = [0.42, -0.56, 0.71], n = 0.38, o = 0.62) {
    const [s, l, d] = oe.sampleRgb(t, r);
    if (!i) return `rgb(${s}, ${l}, ${d})`;
    const c = i[0] * a[0] + i[1] * a[1] + i[2] * a[2], f = Math.max(0, Math.min(1.4, n + o * Math.max(0, c))), g = Math.min(255, Math.round(s * f)), m = Math.min(255, Math.round(l * f)), w = Math.min(255, Math.round(d * f));
    return `rgb(${g}, ${m}, ${w})`;
  }
  /**
   * Returns a CSS linear-gradient representation of the palette.
   */
  static toCssGradient(t, r = "to right") {
    oe.initialized || oe.initBuiltIns();
    const a = (oe.maps.get(t.toLowerCase()) ?? oe.maps.get("spectrum")).map((n) => `rgb(${n.color[0]}, ${n.color[1]}, ${n.color[2]}) ${Math.round(n.t * 100)}%`);
    return `linear-gradient(${r}, ${a.join(", ")})`;
  }
};
b(oe, "maps", /* @__PURE__ */ new Map()), b(oe, "initialized", !1);
let Rr = oe;
Rr.initBuiltIns();
class de {
  constructor(t = 0, r = 0) {
    b(this, "re");
    b(this, "im");
    this.re = t, this.im = r;
  }
  static from(t, r = 0) {
    return new de(t, r);
  }
  static fromPolar(t, r) {
    return new de(t * Math.cos(r), t * Math.sin(r));
  }
  static i() {
    return new de(0, 1);
  }
  static zero() {
    return new de(0, 0);
  }
  static one() {
    return new de(1, 0);
  }
  /** Modulus / magnitude: |z| = sqrt(a² + b²) */
  get modulus() {
    return Math.hypot(this.re, this.im);
  }
  /** Argument / phase angle in radians: θ = atan2(b, a) ∈ (-π, π] */
  get argument() {
    return Math.atan2(this.im, this.re);
  }
  /** Conjugate: z* = a - bi */
  conjugate() {
    return new de(this.re, -this.im);
  }
  /** Negation: -z = -a - bi */
  negate() {
    return new de(-this.re, -this.im);
  }
  /** Addition: z1 + z2 */
  add(t) {
    return typeof t == "number" ? new de(this.re + t, this.im) : new de(this.re + t.re, this.im + t.im);
  }
  /** Subtraction: z1 - z2 */
  sub(t) {
    return typeof t == "number" ? new de(this.re - t, this.im) : new de(this.re - t.re, this.im - t.im);
  }
  /** Multiplication: (a + bi)(c + di) = (ac - bd) + (ad + bc)i */
  multiply(t) {
    return typeof t == "number" ? new de(this.re * t, this.im * t) : new de(
      this.re * t.re - this.im * t.im,
      this.re * t.im + this.im * t.re
    );
  }
  /** Division: (a + bi) / (c + di) */
  divide(t) {
    if (typeof t == "number")
      return new de(this.re / t, this.im / t);
    const r = t.re * t.re + t.im * t.im;
    if (r === 0) throw new Error("Division by zero in Complex.divide");
    return new de(
      (this.re * t.re + this.im * t.im) / r,
      (this.im * t.re - this.re * t.im) / r
    );
  }
  /** Exponential: e^z = e^a * (cos(b) + i sin(b)) */
  exp() {
    const t = Math.exp(this.re);
    return new de(t * Math.cos(this.im), t * Math.sin(this.im));
  }
  /** Integer power: z^n */
  pow(t) {
    if (t === 0) return de.one();
    const r = Math.pow(this.modulus, t), i = this.argument * t;
    return de.fromPolar(r, i);
  }
  /** Square root: sqrt(z) (principal branch) */
  sqrt() {
    const t = Math.sqrt(this.modulus), r = this.argument * 0.5;
    return de.fromPolar(t, r);
  }
  /** Calculates the n-th roots of unity: e^(i * 2πk / n) for k = 0, ..., n-1 */
  static rootsOfUnity(t) {
    if (t <= 0) return [];
    const r = [];
    for (let i = 0; i < t; i++) {
      const a = 2 * Math.PI * i / t;
      r.push(de.fromPolar(1, a));
    }
    return r;
  }
  toArray() {
    return [this.re, this.im];
  }
  toString(t = 2) {
    const r = Math.abs(this.re) < 1e-10 ? 0 : Number(this.re.toFixed(t)), i = Math.abs(this.im) < 1e-10 ? 0 : Number(this.im.toFixed(t));
    if (i === 0) return `${r}`;
    if (r === 0) return i === 1 ? "i" : i === -1 ? "-i" : `${i}i`;
    const a = i > 0 ? "+" : "-", n = Math.abs(i) === 1 ? "" : `${Math.abs(i)}`;
    return `${r} ${a} ${n}i`;
  }
  toLatex(t = 2) {
    const r = Math.abs(this.re) < 1e-10 ? 0 : Number(this.re.toFixed(t)), i = Math.abs(this.im) < 1e-10 ? 0 : Number(this.im.toFixed(t));
    if (i === 0) return `${r}`;
    if (r === 0) return i === 1 ? "i" : i === -1 ? "-i" : `${i}i`;
    const a = i > 0 ? "+" : "-", n = Math.abs(i) === 1 ? "" : `${Math.abs(i)}`;
    return `${r} ${a} ${n}i`;
  }
  toPolarLatex(t = 2) {
    const r = Number(this.modulus.toFixed(t)), i = Number(this.argument.toFixed(t));
    return `${r} e^{${i}i}`;
  }
}
class z0 {
  constructor() {
    b(this, "position", new V(0, 0));
    b(this, "scale", new V(1, 1));
    b(this, "rotation", 0);
    // in radians
    b(this, "pivot", new V(0, 0));
    b(this, "localMatrix", new vt());
    b(this, "worldMatrix", new vt());
    b(this, "isLocalDirty", !0);
    b(this, "isWorldDirty", !0);
  }
  setPosition(t, r) {
    return (this.position.x !== t || this.position.y !== r) && (this.position.set(t, r), this.markDirty()), this;
  }
  setScale(t, r = t) {
    return (this.scale.x !== t || this.scale.y !== r) && (this.scale.set(t, r), this.markDirty()), this;
  }
  setRotation(t) {
    return this.rotation !== t && (this.rotation = t, this.markDirty()), this;
  }
  setPivot(t, r) {
    return (this.pivot.x !== t || this.pivot.y !== r) && (this.pivot.set(t, r), this.markDirty()), this;
  }
  markDirty() {
    this.isLocalDirty = !0, this.isWorldDirty = !0;
  }
  updateLocalMatrix() {
    this.isLocalDirty && (this.localMatrix.fromTransform(
      this.position.x,
      this.position.y,
      this.rotation,
      this.scale.x,
      this.scale.y,
      this.pivot.x,
      this.pivot.y
    ), this.isLocalDirty = !1);
  }
  updateWorldMatrix(t) {
    const r = this.isWorldDirty;
    return this.isLocalDirty && this.updateLocalMatrix(), this.isWorldDirty ? (t ? vt.multiply(t, this.localMatrix, this.worldMatrix) : this.worldMatrix.copy(this.localMatrix), this.isWorldDirty = !1, !0) : r;
  }
}
let B0 = 1;
class ee {
  constructor(t = "") {
    b(this, "id");
    b(this, "name");
    b(this, "transform");
    b(this, "parent", null);
    b(this, "children", []);
    b(this, "visible", !0);
    b(this, "opacity", 1);
    b(this, "computedOpacity", 1);
    b(this, "primitives", []);
    this.id = B0++, this.name = t || `Entity_${this.id}`, this.transform = new z0();
  }
  addChild(t) {
    if (t === this)
      throw new Error("Cannot add an entity as a child of itself.");
    return t.parent && t.parent.removeChild(t), t.parent = this, t.transform.markDirty(), this.children.push(t), this;
  }
  removeChild(t) {
    const r = this.children.indexOf(t);
    return r !== -1 ? (t.parent = null, t.transform.markDirty(), this.children.splice(r, 1), !0) : !1;
  }
  removeFromParent() {
    return this.parent ? this.parent.removeChild(this) : !1;
  }
  addPrimitive(t) {
    return this.primitives.push(t), this;
  }
  removePrimitive(t) {
    const r = this.primitives.indexOf(t);
    return r !== -1 ? (this.primitives.splice(r, 1), !0) : !1;
  }
  findByName(t) {
    if (this.name === t) return this;
    for (const r of this.children) {
      const i = r.findByName(t);
      if (i) return i;
    }
    return null;
  }
  markTransformDirty() {
    this.transform.markDirty();
    for (const t of this.children)
      t.transform.isWorldDirty = !0, t.markTransformDirty();
  }
  /**
   * Propagates world transform matrices and hierarchical opacity.
   * Only recomputes matrices if an ancestor or this entity is dirty.
   */
  updateTransform(t, r = 1) {
    this.computedOpacity = this.opacity * r;
    const i = this.transform.updateWorldMatrix(t);
    for (const a of this.children)
      i && (a.transform.isWorldDirty = !0), a.updateTransform(this.transform.worldMatrix, this.computedOpacity);
  }
  /**
   * Calculates the combined world-space AABB bounding box of this entity
   * and all its children.
   */
  getWorldBounds(t = new Ae()) {
    t.reset();
    const r = new Ae();
    for (const a of this.primitives)
      a.visible && (a.getLocalBounds(r), r.isValid() && (r.transform(this.transform.worldMatrix, r), t.expandToIncludeAABB(r)));
    const i = new Ae();
    for (const a of this.children)
      a.visible && (a.getWorldBounds(i), i.isValid() && t.expandToIncludeAABB(i));
    return t;
  }
}
class ti {
  constructor(t = {}) {
    b(this, "root");
    b(this, "width");
    b(this, "height");
    b(this, "backgroundColor");
    this.root = new ee("Root"), this.width = t.width ?? 1280, this.height = t.height ?? 720, this.backgroundColor = t.backgroundColor ?? "#0f172a";
  }
  createEntity(t) {
    const r = new ee(t);
    return this.root.addChild(r), r;
  }
  addEntity(t) {
    this.root.addChild(t);
  }
  findByName(t) {
    return this.root.findByName(t);
  }
  /**
   * Advances animations and computes all hierarchical transforms.
   */
  update(t) {
    this.root.updateTransform();
  }
}
class He {
  constructor() {
    b(this, "visible", !0);
    b(this, "opacity", 1);
    b(this, "fill", { color: "#3b82f6" });
    b(this, "stroke", null);
  }
}
class Re extends He {
  constructor(r = {}) {
    super();
    b(this, "type", "circle");
    b(this, "radius");
    b(this, "startAngle");
    b(this, "endAngle");
    this.radius = r.radius ?? 20, this.startAngle = r.startAngle ?? 0, this.endAngle = r.endAngle ?? Math.PI * 2, r.fill !== void 0 && (this.fill = r.fill ? { color: r.fill } : null), r.stroke && (this.stroke = {
      color: r.stroke,
      width: r.strokeWidth ?? 2
    });
  }
  getLocalBounds(r = new Ae()) {
    var o;
    const i = this.radius, a = (((o = this.stroke) == null ? void 0 : o.width) ?? 0) * 0.5, n = i + a;
    return r.set(-n, -n, n, n);
  }
}
class ba extends He {
  constructor(r = {}) {
    super();
    b(this, "type", "rectangle");
    b(this, "width");
    b(this, "height");
    b(this, "cornerRadius");
    b(this, "anchor");
    this.width = r.width ?? 100, this.height = r.height ?? 60, this.cornerRadius = r.cornerRadius ?? 0, Array.isArray(r.anchor) ? this.anchor = new V(r.anchor[0], r.anchor[1]) : r.anchor && typeof r.anchor.clone == "function" ? this.anchor = r.anchor.clone() : r.anchor && typeof r.anchor == "object" ? this.anchor = new V(r.anchor.x ?? 0.5, r.anchor.y ?? 0.5) : this.anchor = new V(0.5, 0.5), r.fill !== void 0 && (this.fill = r.fill ? { color: r.fill } : null), r.stroke && (this.stroke = {
      color: r.stroke,
      width: r.strokeWidth ?? 2
    });
  }
  getLocalBounds(r = new Ae()) {
    var l;
    const i = (((l = this.stroke) == null ? void 0 : l.width) ?? 0) * 0.5, a = -this.width * this.anchor.x - i, n = -this.height * this.anchor.y - i, o = this.width * (1 - this.anchor.x) + i, s = this.height * (1 - this.anchor.y) + i;
    return r.set(a, n, o, s);
  }
}
class ye extends He {
  constructor(r = {}) {
    super();
    b(this, "type", "line");
    b(this, "start");
    b(this, "end");
    this.fill = null, Array.isArray(r.start) ? this.start = new V(r.start[0], r.start[1]) : r.start && typeof r.start.clone == "function" ? this.start = r.start.clone() : r.start && typeof r.start == "object" ? this.start = new V(r.start.x ?? 0, r.start.y ?? 0) : this.start = new V(0, 0), Array.isArray(r.end) ? this.end = new V(r.end[0], r.end[1]) : r.end && typeof r.end.clone == "function" ? this.end = r.end.clone() : r.end && typeof r.end == "object" ? this.end = new V(r.end.x ?? 100, r.end.y ?? 0) : this.end = new V(100, 0), this.stroke = {
      color: r.color ?? "#38bdf8",
      width: r.width ?? 3,
      dash: r.dash,
      cap: r.cap ?? "round"
    };
  }
  getLocalBounds(r = new Ae()) {
    var l;
    const i = (((l = this.stroke) == null ? void 0 : l.width) ?? 1) * 0.5, a = Math.min(this.start.x, this.end.x) - i, n = Math.min(this.start.y, this.end.y) - i, o = Math.max(this.start.x, this.end.x) + i, s = Math.max(this.start.y, this.end.y) + i;
    return r.set(a, n, o, s);
  }
}
class bt extends He {
  constructor(r = {}) {
    super();
    b(this, "type", "arrow");
    b(this, "start");
    b(this, "end");
    b(this, "headLength");
    b(this, "headAngle");
    b(this, "doubleHeaded");
    this.fill = null, Array.isArray(r.start) ? this.start = new V(r.start[0], r.start[1]) : r.start && typeof r.start.clone == "function" ? this.start = r.start.clone() : r.start && typeof r.start == "object" ? this.start = new V(r.start.x ?? 0, r.start.y ?? 0) : this.start = new V(0, 0), Array.isArray(r.end) ? this.end = new V(r.end[0], r.end[1]) : r.end && typeof r.end.clone == "function" ? this.end = r.end.clone() : r.end && typeof r.end == "object" ? this.end = new V(r.end.x ?? 120, r.end.y ?? 0) : this.end = new V(120, 0), this.headLength = r.headLength ?? 14, this.headAngle = r.headAngle ?? Math.PI / 6, this.doubleHeaded = r.doubleHeaded ?? !1, this.stroke = {
      color: r.color ?? "#f59e0b",
      // amber-500
      width: r.width ?? 3,
      cap: "round",
      join: "round"
    };
  }
  getLocalBounds(r = new Ae()) {
    var l;
    const i = Math.max(((l = this.stroke) == null ? void 0 : l.width) ?? 1, this.headLength), a = Math.min(this.start.x, this.end.x) - i, n = Math.min(this.start.y, this.end.y) - i, o = Math.max(this.start.x, this.end.x) + i, s = Math.max(this.start.y, this.end.y) + i;
    return r.set(a, n, o, s);
  }
}
class qe extends He {
  constructor(r = {}) {
    super();
    b(this, "type", "text");
    b(this, "text");
    b(this, "fontSize");
    b(this, "fontFamily");
    b(this, "fontWeight");
    b(this, "align");
    b(this, "baseline");
    b(this, "background");
    b(this, "padding");
    b(this, "cornerRadius");
    b(this, "responsive");
    b(this, "minScreenFontSize");
    this.text = r.text ?? "", this.fontSize = r.fontSize ?? 16, this.fontFamily = r.fontFamily ?? "system-ui, -apple-system, sans-serif", this.fontWeight = r.fontWeight ?? "600", this.align = r.align ?? "center", this.baseline = r.baseline ?? "middle", this.background = r.background ?? null, this.padding = r.padding ?? 4, this.cornerRadius = r.cornerRadius ?? 4, this.responsive = r.responsive !== !1, this.minScreenFontSize = r.minScreenFontSize, this.fill = { color: r.color ?? "#f8fafc" }, this.stroke = null;
  }
  get font() {
    return `${this.fontWeight} ${this.fontSize}px ${this.fontFamily}`;
  }
  getLocalBounds(r = new Ae()) {
    const i = this.text.length * this.fontSize * 0.6 + this.padding * 2, a = this.fontSize + this.padding * 2;
    let n = 0, o = i;
    this.align === "center" ? (n = -i * 0.5, o = i * 0.5) : this.align === "right" && (n = -i, o = 0);
    let s = 0, l = a;
    return this.baseline === "middle" ? (s = -a * 0.5, l = a * 0.5) : (this.baseline === "bottom" || this.baseline === "alphabetic") && (s = -a, l = 0), r.set(n, s, o, l);
  }
}
class wa extends He {
  constructor(r = {}) {
    super();
    b(this, "type", "polygon");
    b(this, "points", []);
    r.points && (this.points = r.points.map(
      (i) => Array.isArray(i) ? new V(i[0], i[1]) : i.clone()
    )), r.fill !== void 0 && (this.fill = r.fill ? { color: r.fill } : null), r.stroke && (this.stroke = {
      color: r.stroke,
      width: r.strokeWidth ?? 1
    }), r.opacity !== void 0 && (this.opacity = r.opacity);
  }
  setPoints(r) {
    if (this.points.length === r.length)
      for (let i = 0; i < r.length; i++) {
        const a = r[i];
        Array.isArray(a) ? this.points[i].set(a[0], a[1]) : this.points[i].set(a.x, a.y);
      }
    else
      this.points = r.map(
        (i) => Array.isArray(i) ? new V(i[0], i[1]) : i.clone()
      );
  }
  getLocalBounds(r = new Ae()) {
    var l;
    if (this.points.length === 0) return r.set(0, 0, 0, 0);
    let i = 1 / 0, a = 1 / 0, n = -1 / 0, o = -1 / 0;
    for (const d of this.points)
      d.x < i && (i = d.x), d.y < a && (a = d.y), d.x > n && (n = d.x), d.y > o && (o = d.y);
    const s = (((l = this.stroke) == null ? void 0 : l.width) ?? 0) * 0.5;
    return r.set(i - s, a - s, n + s, o + s);
  }
}
class $0 extends He {
  constructor(r = {}) {
    super();
    b(this, "type", "path");
    b(this, "points", []);
    b(this, "closed", !1);
    r.points && (this.points = r.points.map(
      (n) => Array.isArray(n) ? new V(n[0], n[1]) : n && typeof n.clone == "function" ? n.clone() : n && typeof n == "object" ? new V(n.x ?? 0, n.y ?? 0) : new V(0, 0)
    )), this.closed = r.closed ?? !1;
    const i = r.color ?? r.stroke ?? "#0ea5e9", a = r.width ?? r.strokeWidth ?? 3;
    this.stroke = {
      color: i,
      width: a,
      dash: r.dash,
      cap: r.cap ?? "round",
      join: r.join ?? "round"
    }, r.fill !== void 0 && (this.fill = r.fill ? { color: r.fill } : null), r.opacity !== void 0 && (this.opacity = r.opacity);
  }
  setPoints(r) {
    if (this.points.length === r.length)
      for (let i = 0; i < r.length; i++) {
        const a = r[i];
        Array.isArray(a) ? this.points[i].set(a[0], a[1]) : this.points[i].set(a.x, a.y);
      }
    else
      this.points = r.map(
        (i) => Array.isArray(i) ? new V(i[0], i[1]) : i && typeof i.clone == "function" ? i.clone() : i && typeof i == "object" ? new V(i.x ?? 0, i.y ?? 0) : new V(0, 0)
      );
  }
  getLocalBounds(r = new Ae()) {
    var l;
    if (this.points.length === 0) return r.set(0, 0, 0, 0);
    let i = 1 / 0, a = 1 / 0, n = -1 / 0, o = -1 / 0;
    for (const d of this.points)
      d.x < i && (i = d.x), d.y < a && (a = d.y), d.x > n && (n = d.x), d.y > o && (o = d.y);
    const s = (((l = this.stroke) == null ? void 0 : l.width) ?? 1) * 0.5;
    return r.set(i - s, a - s, n + s, o + s);
  }
}
class L extends Error {
  // The underlying error message without any context added.
  constructor(t, r) {
    var i = "KaTeX parse error: " + t, a, n, o = r && r.loc;
    if (o && o.start <= o.end) {
      var s = o.lexer.input;
      a = o.start, n = o.end, a === s.length ? i += " at end of input: " : i += " at position " + (a + 1) + ": ";
      var l = s.slice(a, n).replace(/[^]/g, "$&̲"), d;
      a > 15 ? d = "…" + s.slice(a - 15, a) : d = s.slice(0, a);
      var c;
      n + 15 < s.length ? c = s.slice(n, n + 15) + "…" : c = s.slice(n), i += d + l + c;
    }
    super(i), this.name = "ParseError", this.position = void 0, this.length = void 0, this.rawMessage = void 0, Object.setPrototypeOf(this, L.prototype), this.position = a, a != null && n != null && (this.length = n - a), this.rawMessage = t;
  }
}
var E0 = /([A-Z])/g, _0 = (e) => e.replace(E0, "-$1").toLowerCase(), R0 = {
  "&": "&amp;",
  ">": "&gt;",
  "<": "&lt;",
  '"': "&quot;",
  "'": "&#x27;"
}, L0 = /[&><"']/g, Ie = (e) => String(e).replace(L0, (t) => R0[t]), xt = (e) => e.type === "ordgroup" || e.type === "color" ? e.body.length === 1 ? xt(e.body[0]) : e : e.type === "font" ? xt(e.body) : e, D0 = /* @__PURE__ */ new Set(["mathord", "textord", "atom"]), tt = (e) => D0.has(xt(e).type), W0 = (e) => {
  var t = /^[\x00-\x20]*([^\\/#?]*?)(:|&#0*58|&#x0*3a|&colon)/i.exec(e);
  return t ? t[2] !== ":" || !/^[a-zA-Z][a-zA-Z0-9+\-.]*$/.test(t[1]) ? null : t[1].toLowerCase() : "_relative";
}, Lr = {
  displayMode: {
    type: "boolean",
    description: "Render math in display mode, which puts the math in display style (so \\int and \\sum are large, for example), and centers the math on the page on its own line.",
    cli: "-d, --display-mode"
  },
  output: {
    type: {
      enum: ["htmlAndMathml", "html", "mathml"]
    },
    description: "Determines the markup language of the output.",
    cli: "-F, --format <type>"
  },
  leqno: {
    type: "boolean",
    description: "Render display math in leqno style (left-justified tags)."
  },
  fleqn: {
    type: "boolean",
    description: "Render display math flush left."
  },
  throwOnError: {
    type: "boolean",
    default: !0,
    cli: "-t, --no-throw-on-error",
    cliDescription: "Render errors (in the color given by --error-color) instead of throwing a ParseError exception when encountering an error."
  },
  errorColor: {
    type: "string",
    default: "#cc0000",
    cli: "-c, --error-color <color>",
    cliDescription: "A color string given in the format 'rgb' or 'rrggbb' (no #). This option determines the color of errors rendered by the -t option.",
    cliProcessor: (e) => "#" + e
  },
  macros: {
    type: "object",
    cli: "-m, --macro <def>",
    cliDescription: "Define custom macro of the form '\\foo:expansion' (use multiple -m arguments for multiple macros).",
    cliDefault: [],
    cliProcessor: (e, t) => (t.push(e), t)
  },
  minRuleThickness: {
    type: "number",
    description: "Specifies a minimum thickness, in ems, for fraction lines, `\\sqrt` top lines, `{array}` vertical lines, `\\hline`, `\\hdashline`, `\\underline`, `\\overline`, and the borders of `\\fbox`, `\\boxed`, and `\\fcolorbox`.",
    processor: (e) => Math.max(0, e),
    cli: "--min-rule-thickness <size>",
    cliProcessor: parseFloat
  },
  colorIsTextColor: {
    type: "boolean",
    description: "Makes \\color behave like LaTeX's 2-argument \\textcolor, instead of LaTeX's one-argument \\color mode change.",
    cli: "-b, --color-is-text-color"
  },
  strict: {
    type: [{
      enum: ["warn", "ignore", "error"]
    }, "boolean", "function"],
    description: "Turn on strict / LaTeX faithfulness mode, which throws an error if the input uses features that are not supported by LaTeX.",
    cli: "-S, --strict",
    cliDefault: !1
  },
  trust: {
    type: ["boolean", "function"],
    description: "Trust the input, enabling all HTML features such as \\url.",
    cli: "-T, --trust"
  },
  maxSize: {
    type: "number",
    default: 1 / 0,
    description: "If non-zero, all user-specified sizes, e.g. in \\rule{500em}{500em}, will be capped to maxSize ems. Otherwise, elements and spaces can be arbitrarily large",
    processor: (e) => Math.max(0, e),
    cli: "-s, --max-size <n>",
    cliProcessor: parseInt
  },
  maxExpand: {
    type: "number",
    default: 1e3,
    description: "Limit the number of macro expansions to the specified number, to prevent e.g. infinite macro loops. If set to Infinity, the macro expander will try to fully expand as in LaTeX.",
    processor: (e) => Math.max(0, e),
    cli: "-e, --max-expand <n>",
    cliProcessor: (e) => e === "Infinity" ? 1 / 0 : parseInt(e)
  },
  globalGroup: {
    type: "boolean",
    cli: !1
  }
};
function Y0(e) {
  if (typeof e != "string")
    return e.enum[0];
  switch (e) {
    case "boolean":
      return !1;
    case "string":
      return "";
    case "number":
      return 0;
    case "object":
      return {};
    default:
      throw new Error("Unexpected schema type; settings must declare an explicit default.");
  }
}
function X0(e) {
  if (Object.prototype.hasOwnProperty.call(e, "default") && e.default !== void 0)
    return e.default;
  var t = Array.isArray(e.type) ? e.type[0] : e.type;
  return Y0(t);
}
function N0(e, t, r, i) {
  var a = Object.prototype.hasOwnProperty.call(r, t) ? r[t] : void 0, n = Object.prototype.hasOwnProperty.call(i, "processor") ? i.processor : void 0;
  e[t] = a !== void 0 ? n ? n(a) : a : X0(i);
}
class ri {
  constructor(t) {
    t === void 0 && (t = {}), this.displayMode = void 0, this.output = void 0, this.leqno = void 0, this.fleqn = void 0, this.throwOnError = void 0, this.errorColor = void 0, this.macros = void 0, this.minRuleThickness = void 0, this.colorIsTextColor = void 0, this.strict = void 0, this.trust = void 0, this.maxSize = void 0, this.maxExpand = void 0, this.globalGroup = void 0, t = t || {};
    for (var r of Object.keys(Lr)) {
      var i = Lr[r];
      i && N0(this, r, t, i);
    }
  }
  /**
   * Report nonstrict (non-LaTeX-compatible) input.
   * Can safely not be called if `this.strict` is false in JavaScript.
   */
  reportNonstrict(t, r, i) {
    var a = this.strict;
    if (typeof a == "function" && (a = a(t, r, i)), !(!a || a === "ignore")) {
      if (a === !0 || a === "error")
        throw new L("LaTeX-incompatible input and strict mode is set to 'error': " + (r + " [" + t + "]"), i);
      a === "warn" ? typeof console < "u" && console.warn("LaTeX-incompatible input and strict mode is set to 'warn': " + (r + " [" + t + "]")) : typeof console < "u" && console.warn("LaTeX-incompatible input and strict mode is set to " + ("unrecognized '" + a + "': " + r + " [" + t + "]"));
    }
  }
  /**
   * Check whether to apply strict (LaTeX-adhering) behavior for unusual
   * input (like `\\`).  Unlike `nonstrict`, will not throw an error;
   * instead, "error" translates to a return value of `true`, while "ignore"
   * translates to a return value of `false`.  May still print a warning:
   * "warn" prints a warning and returns `false`.
   * This is for the second category of `errorCode`s listed in the README.
   */
  useStrictBehavior(t, r, i) {
    var a = this.strict;
    if (typeof a == "function")
      try {
        a = a(t, r, i);
      } catch {
        a = "error";
      }
    return !a || a === "ignore" ? !1 : a === !0 || a === "error" ? !0 : a === "warn" ? (typeof console < "u" && console.warn("LaTeX-incompatible input and strict mode is set to 'warn': " + (r + " [" + t + "]")), !1) : (typeof console < "u" && console.warn("LaTeX-incompatible input and strict mode is set to " + ("unrecognized '" + a + "': " + r + " [" + t + "]")), !1);
  }
  /**
   * Check whether to test potentially dangerous input, and return
   * `true` (trusted) or `false` (untrusted).  The sole argument `context`
   * should be an object with `command` field specifying the relevant LaTeX
   * command (as a string starting with `\`), and any other arguments, etc.
   * If `context` has a `url` field, a `protocol` field will automatically
   * get added by this function (changing the specified object).
   */
  isTrusted(t) {
    if ("url" in t && t.url && !t.protocol) {
      var r = W0(t.url);
      if (r == null)
        return !1;
      t.protocol = r;
    }
    var i = typeof this.trust == "function" ? this.trust(t) : this.trust;
    return !!i;
  }
}
class at {
  constructor(t, r, i) {
    this.id = void 0, this.size = void 0, this.cramped = void 0, this.id = t, this.size = r, this.cramped = i;
  }
  /**
   * Get the style of a superscript given a base in the current style.
   */
  sup() {
    return Ue[q0[this.id]];
  }
  /**
   * Get the style of a subscript given a base in the current style.
   */
  sub() {
    return Ue[O0[this.id]];
  }
  /**
   * Get the style of a fraction numerator given the fraction in the current
   * style.
   */
  fracNum() {
    return Ue[F0[this.id]];
  }
  /**
   * Get the style of a fraction denominator given the fraction in the current
   * style.
   */
  fracDen() {
    return Ue[H0[this.id]];
  }
  /**
   * Get the cramped version of a style (in particular, cramping a cramped style
   * doesn't change the style).
   */
  cramp() {
    return Ue[G0[this.id]];
  }
  /**
   * Get a text or display version of this style.
   */
  text() {
    return Ue[U0[this.id]];
  }
  /**
   * Return true if this style is tightly spaced (scriptstyle/scriptscriptstyle)
   */
  isTight() {
    return this.size >= 2;
  }
}
var ii = 0, tr = 1, Mt = 2, xe = 3, Lt = 4, Oe = 5, Pt = 6, $e = 7, Ue = [new at(ii, 0, !1), new at(tr, 0, !0), new at(Mt, 1, !1), new at(xe, 1, !0), new at(Lt, 2, !1), new at(Oe, 2, !0), new at(Pt, 3, !1), new at($e, 3, !0)], q0 = [Lt, Oe, Lt, Oe, Pt, $e, Pt, $e], O0 = [Oe, Oe, Oe, Oe, $e, $e, $e, $e], F0 = [Mt, xe, Lt, Oe, Pt, $e, Pt, $e], H0 = [xe, xe, Oe, Oe, $e, $e, $e, $e], G0 = [tr, tr, xe, xe, Oe, Oe, $e, $e], U0 = [ii, tr, Mt, xe, Mt, xe, Mt, xe], U = {
  DISPLAY: Ue[ii],
  TEXT: Ue[Mt],
  SCRIPT: Ue[Lt],
  SCRIPTSCRIPT: Ue[Pt]
}, Dr = [{
  // Latin characters beyond the Latin-1 characters we have metrics for.
  // Needed for Czech, Hungarian and Turkish text, for example.
  name: "latin",
  blocks: [
    [256, 591],
    // Latin Extended-A and Latin Extended-B
    [768, 879]
    // Combining Diacritical marks
  ]
}, {
  // The Cyrillic script used by Russian and related languages.
  // A Cyrillic subset used to be supported as explicitly defined
  // symbols in symbols.js
  name: "cyrillic",
  blocks: [[1024, 1279]]
}, {
  // Armenian
  name: "armenian",
  blocks: [[1328, 1423]]
}, {
  // The Brahmic scripts of South and Southeast Asia
  // Devanagari (0900–097F)
  // Bengali (0980–09FF)
  // Gurmukhi (0A00–0A7F)
  // Gujarati (0A80–0AFF)
  // Oriya (0B00–0B7F)
  // Tamil (0B80–0BFF)
  // Telugu (0C00–0C7F)
  // Kannada (0C80–0CFF)
  // Malayalam (0D00–0D7F)
  // Sinhala (0D80–0DFF)
  // Thai (0E00–0E7F)
  // Lao (0E80–0EFF)
  // Tibetan (0F00–0FFF)
  // Myanmar (1000–109F)
  name: "brahmic",
  blocks: [[2304, 4255]]
}, {
  name: "georgian",
  blocks: [[4256, 4351]]
}, {
  // Chinese and Japanese.
  // The "k" in cjk is for Korean, but we've separated Korean out
  name: "cjk",
  blocks: [
    [12288, 12543],
    // CJK symbols and punctuation, Hiragana, Katakana
    [19968, 40879],
    // CJK ideograms
    [65280, 65376]
    // Fullwidth punctuation
    // TODO: add halfwidth Katakana and Romanji glyphs
  ]
}, {
  // Korean
  name: "hangul",
  blocks: [[44032, 55215]]
}];
function V0(e) {
  for (var t = 0; t < Dr.length; t++)
    for (var r = Dr[t], i = 0; i < r.blocks.length; i++) {
      var a = r.blocks[i];
      if (e >= a[0] && e <= a[1])
        return r.name;
    }
  return null;
}
var er = [];
Dr.forEach((e) => e.blocks.forEach((t) => er.push(...t)));
function ka(e) {
  for (var t = 0; t < er.length; t += 2)
    if (e >= er[t] && e <= er[t + 1])
      return !0;
  return !1;
}
var Ce = (e) => e + " " + e, Ct = 80, j0 = function(t, r) {
  return "M95," + (622 + t + r) + `
c-2.7,0,-7.17,-2.7,-13.5,-8c-5.8,-5.3,-9.5,-10,-9.5,-14
c0,-2,0.3,-3.3,1,-4c1.3,-2.7,23.83,-20.7,67.5,-54
c44.2,-33.3,65.8,-50.3,66.5,-51c1.3,-1.3,3,-2,5,-2c4.7,0,8.7,3.3,12,10
s173,378,173,378c0.7,0,35.3,-71,104,-213c68.7,-142,137.5,-285,206.5,-429
c69,-144,104.5,-217.7,106.5,-221
l` + t / 2.075 + " -" + t + `
c5.3,-9.3,12,-14,20,-14
H400000v` + (40 + t) + `H845.2724
s-225.272,467,-225.272,467s-235,486,-235,486c-2.7,4.7,-9,7,-19,7
c-6,0,-10,-1,-12,-3s-194,-422,-194,-422s-65,47,-65,47z
M` + (834 + t) + " " + r + "h400000v" + (40 + t) + "h-400000z";
}, K0 = function(t, r) {
  return "M263," + (601 + t + r) + `c0.7,0,18,39.7,52,119
c34,79.3,68.167,158.7,102.5,238c34.3,79.3,51.8,119.3,52.5,120
c340,-704.7,510.7,-1060.3,512,-1067
l` + t / 2.084 + " -" + t + `
c4.7,-7.3,11,-11,19,-11
H40000v` + (40 + t) + `H1012.3
s-271.3,567,-271.3,567c-38.7,80.7,-84,175,-136,283c-52,108,-89.167,185.3,-111.5,232
c-22.3,46.7,-33.8,70.3,-34.5,71c-4.7,4.7,-12.3,7,-23,7s-12,-1,-12,-1
s-109,-253,-109,-253c-72.7,-168,-109.3,-252,-110,-252c-10.7,8,-22,16.7,-34,26
c-22,17.3,-33.3,26,-34,26s-26,-26,-26,-26s76,-59,76,-59s76,-60,76,-60z
M` + (1001 + t) + " " + r + "h400000v" + (40 + t) + "h-400000z";
}, Z0 = function(t, r) {
  return "M983 " + (10 + t + r) + `
l` + t / 3.13 + " -" + t + `
c4,-6.7,10,-10,18,-10 H400000v` + (40 + t) + `
H1013.1s-83.4,268,-264.1,840c-180.7,572,-277,876.3,-289,913c-4.7,4.7,-12.7,7,-24,7
s-12,0,-12,0c-1.3,-3.3,-3.7,-11.7,-7,-25c-35.3,-125.3,-106.7,-373.3,-214,-744
c-10,12,-21,25,-33,39s-32,39,-32,39c-6,-5.3,-15,-14,-27,-26s25,-30,25,-30
c26.7,-32.7,52,-63,76,-91s52,-60,52,-60s208,722,208,722
c56,-175.3,126.3,-397.3,211,-666c84.7,-268.7,153.8,-488.2,207.5,-658.5
c53.7,-170.3,84.5,-266.8,92.5,-289.5z
M` + (1001 + t) + " " + r + "h400000v" + (40 + t) + "h-400000z";
}, J0 = function(t, r) {
  return "M424," + (2398 + t + r) + `
c-1.3,-0.7,-38.5,-172,-111.5,-514c-73,-342,-109.8,-513.3,-110.5,-514
c0,-2,-10.7,14.3,-32,49c-4.7,7.3,-9.8,15.7,-15.5,25c-5.7,9.3,-9.8,16,-12.5,20
s-5,7,-5,7c-4,-3.3,-8.3,-7.7,-13,-13s-13,-13,-13,-13s76,-122,76,-122s77,-121,77,-121
s209,968,209,968c0,-2,84.7,-361.7,254,-1079c169.3,-717.3,254.7,-1077.7,256,-1081
l` + t / 4.223 + " -" + t + `c4,-6.7,10,-10,18,-10 H400000
v` + (40 + t) + `H1014.6
s-87.3,378.7,-272.6,1166c-185.3,787.3,-279.3,1182.3,-282,1185
c-2,6,-10,9,-24,9
c-8,0,-12,-0.7,-12,-2z M` + (1001 + t) + " " + r + `
h400000v` + (40 + t) + "h-400000z";
}, Q0 = function(t, r) {
  return "M473," + (2713 + t + r) + `
c339.3,-1799.3,509.3,-2700,510,-2702 l` + t / 5.298 + " -" + t + `
c3.3,-7.3,9.3,-11,18,-11 H400000v` + (40 + t) + `H1017.7
s-90.5,478,-276.2,1466c-185.7,988,-279.5,1483,-281.5,1485c-2,6,-10,9,-24,9
c-8,0,-12,-0.7,-12,-2c0,-1.3,-5.3,-32,-16,-92c-50.7,-293.3,-119.7,-693.3,-207,-1200
c0,-1.3,-5.3,8.7,-16,30c-10.7,21.3,-21.3,42.7,-32,64s-16,33,-16,33s-26,-26,-26,-26
s76,-153,76,-153s77,-151,77,-151c0.7,0.7,35.7,202,105,604c67.3,400.7,102,602.7,104,
606zM` + (1001 + t) + " " + r + "h400000v" + (40 + t) + "H1017.7z";
}, x0 = function(t) {
  var r = t / 2;
  return "M400000 " + t + " H0 L" + r + " 0 l65 45 L145 " + (t - 80) + " H400000z";
}, en = function(t, r, i) {
  var a = i - 54 - r - t;
  return "M702 " + (t + r) + "H400000" + (40 + t) + `
H742v` + a + `l-4 4-4 4c-.667.7 -2 1.5-4 2.5s-4.167 1.833-6.5 2.5-5.5 1-9.5 1
h-12l-28-84c-16.667-52-96.667 -294.333-240-727l-212 -643 -85 170
c-4-3.333-8.333-7.667-13 -13l-13-13l77-155 77-156c66 199.333 139 419.667
219 661 l218 661zM702 ` + r + "H400000v" + (40 + t) + "H742z";
}, tn = function(t, r, i) {
  r = 1e3 * r;
  var a = "";
  switch (t) {
    case "sqrtMain":
      a = j0(r, Ct);
      break;
    case "sqrtSize1":
      a = K0(r, Ct);
      break;
    case "sqrtSize2":
      a = Z0(r, Ct);
      break;
    case "sqrtSize3":
      a = J0(r, Ct);
      break;
    case "sqrtSize4":
      a = Q0(r, Ct);
      break;
    case "sqrtTall":
      a = en(r, Ct, i);
  }
  return a;
}, rn = function(t, r) {
  switch (t) {
    case "⎜":
      return Ce("M291 0 H417 V" + r + " H291z");
    case "∣":
      return Ce("M145 0 H188 V" + r + " H145z");
    case "∥":
      return Ce("M145 0 H188 V" + r + " H145z") + Ce("M367 0 H410 V" + r + " H367z");
    case "⎟":
      return Ce("M457 0 H583 V" + r + " H457z");
    case "⎢":
      return Ce("M319 0 H403 V" + r + " H319z");
    case "⎥":
      return Ce("M263 0 H347 V" + r + " H263z");
    case "⎪":
      return Ce("M384 0 H504 V" + r + " H384z");
    case "⏐":
      return Ce("M312 0 H355 V" + r + " H312z");
    case "‖":
      return Ce("M257 0 H300 V" + r + " H257z") + Ce("M478 0 H521 V" + r + " H478z");
    default:
      return "";
  }
}, Bi = {
  // The doubleleftarrow geometry is from glyph U+21D0 in the font KaTeX Main
  doubleleftarrow: `M262 157
l10-10c34-36 62.7-77 86-123 3.3-8 5-13.3 5-16 0-5.3-6.7-8-20-8-7.3
 0-12.2.5-14.5 1.5-2.3 1-4.8 4.5-7.5 10.5-49.3 97.3-121.7 169.3-217 216-28
 14-57.3 25-88 33-6.7 2-11 3.8-13 5.5-2 1.7-3 4.2-3 7.5s1 5.8 3 7.5
c2 1.7 6.3 3.5 13 5.5 68 17.3 128.2 47.8 180.5 91.5 52.3 43.7 93.8 96.2 124.5
 157.5 9.3 8 15.3 12.3 18 13h6c12-.7 18-4 18-10 0-2-1.7-7-5-15-23.3-46-52-87
-86-123l-10-10h399738v-40H218c328 0 0 0 0 0l-10-8c-26.7-20-65.7-43-117-69 2.7
-2 6-3.7 10-5 36.7-16 72.3-37.3 107-64l10-8h399782v-40z
m8 0v40h399730v-40zm0 194v40h399730v-40z`,
  // doublerightarrow is from glyph U+21D2 in font KaTeX Main
  doublerightarrow: `M399738 392l
-10 10c-34 36-62.7 77-86 123-3.3 8-5 13.3-5 16 0 5.3 6.7 8 20 8 7.3 0 12.2-.5
 14.5-1.5 2.3-1 4.8-4.5 7.5-10.5 49.3-97.3 121.7-169.3 217-216 28-14 57.3-25 88
-33 6.7-2 11-3.8 13-5.5 2-1.7 3-4.2 3-7.5s-1-5.8-3-7.5c-2-1.7-6.3-3.5-13-5.5-68
-17.3-128.2-47.8-180.5-91.5-52.3-43.7-93.8-96.2-124.5-157.5-9.3-8-15.3-12.3-18
-13h-6c-12 .7-18 4-18 10 0 2 1.7 7 5 15 23.3 46 52 87 86 123l10 10H0v40h399782
c-328 0 0 0 0 0l10 8c26.7 20 65.7 43 117 69-2.7 2-6 3.7-10 5-36.7 16-72.3 37.3
-107 64l-10 8H0v40zM0 157v40h399730v-40zm0 194v40h399730v-40z`,
  // leftarrow is from glyph U+2190 in font KaTeX Main
  leftarrow: `M400000 241H110l3-3c68.7-52.7 113.7-120
 135-202 4-14.7 6-23 6-25 0-7.3-7-11-21-11-8 0-13.2.8-15.5 2.5-2.3 1.7-4.2 5.8
-5.5 12.5-1.3 4.7-2.7 10.3-4 17-12 48.7-34.8 92-68.5 130S65.3 228.3 18 247
c-10 4-16 7.7-18 11 0 8.7 6 14.3 18 17 47.3 18.7 87.8 47 121.5 85S196 441.3 208
 490c.7 2 1.3 5 2 9s1.2 6.7 1.5 8c.3 1.3 1 3.3 2 6s2.2 4.5 3.5 5.5c1.3 1 3.3
 1.8 6 2.5s6 1 10 1c14 0 21-3.7 21-11 0-2-2-10.3-6-25-20-79.3-65-146.7-135-202
 l-3-3h399890zM100 241v40h399900v-40z`,
  // overbrace is from glyphs U+23A9/23A8/23A7 in font KaTeX_Size4-Regular
  leftbrace: `M6 548l-6-6v-35l6-11c56-104 135.3-181.3 238-232 57.3-28.7 117
-45 179-50h399577v120H403c-43.3 7-81 15-113 26-100.7 33-179.7 91-237 174-2.7
 5-6 9-10 13-.7 1-7.3 1-20 1H6z`,
  leftbraceunder: `M0 6l6-6h17c12.688 0 19.313.3 20 1 4 4 7.313 8.3 10 13
 35.313 51.3 80.813 93.8 136.5 127.5 55.688 33.7 117.188 55.8 184.5 66.5.688
 0 2 .3 4 1 18.688 2.7 76 4.3 172 5h399450v120H429l-6-1c-124.688-8-235-61.7
-331-161C60.687 138.7 32.312 99.3 7 54L0 41V6z`,
  // overgroup is from the MnSymbol package (public domain)
  leftgroup: `M400000 80
H435C64 80 168.3 229.4 21 260c-5.9 1.2-18 0-18 0-2 0-3-1-3-3v-38C76 61 257 0
 435 0h399565z`,
  leftgroupunder: `M400000 262
H435C64 262 168.3 112.6 21 82c-5.9-1.2-18 0-18 0-2 0-3 1-3 3v38c76 158 257 219
 435 219h399565z`,
  // Harpoons are from glyph U+21BD in font KaTeX Main
  leftharpoon: `M0 267c.7 5.3 3 10 7 14h399993v-40H93c3.3
-3.3 10.2-9.5 20.5-18.5s17.8-15.8 22.5-20.5c50.7-52 88-110.3 112-175 4-11.3 5
-18.3 3-21-1.3-4-7.3-6-18-6-8 0-13 .7-15 2s-4.7 6.7-8 16c-42 98.7-107.3 174.7
-196 228-6.7 4.7-10.7 8-12 10-1.3 2-2 5.7-2 11zm100-26v40h399900v-40z`,
  leftharpoonplus: `M0 267c.7 5.3 3 10 7 14h399993v-40H93c3.3-3.3 10.2-9.5
 20.5-18.5s17.8-15.8 22.5-20.5c50.7-52 88-110.3 112-175 4-11.3 5-18.3 3-21-1.3
-4-7.3-6-18-6-8 0-13 .7-15 2s-4.7 6.7-8 16c-42 98.7-107.3 174.7-196 228-6.7 4.7
-10.7 8-12 10-1.3 2-2 5.7-2 11zm100-26v40h399900v-40zM0 435v40h400000v-40z
m0 0v40h400000v-40z`,
  leftharpoondown: `M7 241c-4 4-6.333 8.667-7 14 0 5.333.667 9 2 11s5.333
 5.333 12 10c90.667 54 156 130 196 228 3.333 10.667 6.333 16.333 9 17 2 .667 5
 1 9 1h5c10.667 0 16.667-2 18-6 2-2.667 1-9.667-3-21-32-87.333-82.667-157.667
-152-211l-3-3h399907v-40zM93 281 H400000 v-40L7 241z`,
  leftharpoondownplus: `M7 435c-4 4-6.3 8.7-7 14 0 5.3.7 9 2 11s5.3 5.3 12
 10c90.7 54 156 130 196 228 3.3 10.7 6.3 16.3 9 17 2 .7 5 1 9 1h5c10.7 0 16.7
-2 18-6 2-2.7 1-9.7-3-21-32-87.3-82.7-157.7-152-211l-3-3h399907v-40H7zm93 0
v40h399900v-40zM0 241v40h399900v-40zm0 0v40h399900v-40z`,
  // hook is from glyph U+21A9 in font KaTeX Main
  lefthook: `M400000 281 H103s-33-11.2-61-33.5S0 197.3 0 164s14.2-61.2 42.5
-83.5C70.8 58.2 104 47 142 47 c16.7 0 25 6.7 25 20 0 12-8.7 18.7-26 20-40 3.3
-68.7 15.7-86 37-10 12-15 25.3-15 40 0 22.7 9.8 40.7 29.5 54 19.7 13.3 43.5 21
 71.5 23h399859zM103 281v-40h399897v40z`,
  leftlinesegment: Ce("M40 281 V428 H0 V94 H40 V241 H400000 v40z"),
  leftbracketunder: Ce("M0 0 h120 V290 H399995 v120 H0z"),
  leftbracketover: Ce("M0 440 h120 V150 H399995 v-120 H0z"),
  leftmapsto: Ce("M40 281 V448H0V74H40V241H400000v40z"),
  // tofrom is from glyph U+21C4 in font KaTeX AMS Regular
  leftToFrom: `M0 147h400000v40H0zm0 214c68 40 115.7 95.7 143 167h22c15.3 0 23
-.3 23-1 0-1.3-5.3-13.7-16-37-18-35.3-41.3-69-70-101l-7-8h399905v-40H95l7-8
c28.7-32 52-65.7 70-101 10.7-23.3 16-35.7 16-37 0-.7-7.7-1-23-1h-22C115.7 265.3
 68 321 0 361zm0-174v-40h399900v40zm100 154v40h399900v-40z`,
  longequal: Ce("M0 50 h400000 v40H0z m0 194h40000v40H0z"),
  midbrace: `M200428 334
c-100.7-8.3-195.3-44-280-108-55.3-42-101.7-93-139-153l-9-14c-2.7 4-5.7 8.7-9 14
-53.3 86.7-123.7 153-211 199-66.7 36-137.3 56.3-212 62H0V214h199568c178.3-11.7
 311.7-78.3 403-201 6-8 9.7-12 11-12 .7-.7 6.7-1 18-1s17.3.3 18 1c1.3 0 5 4 11
 12 44.7 59.3 101.3 106.3 170 141s145.3 54.3 229 60h199572v120z`,
  midbraceunder: `M199572 214
c100.7 8.3 195.3 44 280 108 55.3 42 101.7 93 139 153l9 14c2.7-4 5.7-8.7 9-14
 53.3-86.7 123.7-153 211-199 66.7-36 137.3-56.3 212-62h199568v120H200432c-178.3
 11.7-311.7 78.3-403 201-6 8-9.7 12-11 12-.7.7-6.7 1-18 1s-17.3-.3-18-1c-1.3 0
-5-4-11-12-44.7-59.3-101.3-106.3-170-141s-145.3-54.3-229-60H0V214z`,
  oiintSize1: `M512.6 71.6c272.6 0 320.3 106.8 320.3 178.2 0 70.8-47.7 177.6
-320.3 177.6S193.1 320.6 193.1 249.8c0-71.4 46.9-178.2 319.5-178.2z
m368.1 178.2c0-86.4-60.9-215.4-368.1-215.4-306.4 0-367.3 129-367.3 215.4 0 85.8
60.9 214.8 367.3 214.8 307.2 0 368.1-129 368.1-214.8z`,
  oiintSize2: `M757.8 100.1c384.7 0 451.1 137.6 451.1 230 0 91.3-66.4 228.8
-451.1 228.8-386.3 0-452.7-137.5-452.7-228.8 0-92.4 66.4-230 452.7-230z
m502.4 230c0-111.2-82.4-277.2-502.4-277.2s-504 166-504 277.2
c0 110 84 276 504 276s502.4-166 502.4-276z`,
  oiiintSize1: `M681.4 71.6c408.9 0 480.5 106.8 480.5 178.2 0 70.8-71.6 177.6
-480.5 177.6S202.1 320.6 202.1 249.8c0-71.4 70.5-178.2 479.3-178.2z
m525.8 178.2c0-86.4-86.8-215.4-525.7-215.4-437.9 0-524.7 129-524.7 215.4 0
85.8 86.8 214.8 524.7 214.8 438.9 0 525.7-129 525.7-214.8z`,
  oiiintSize2: `M1021.2 53c603.6 0 707.8 165.8 707.8 277.2 0 110-104.2 275.8
-707.8 275.8-606 0-710.2-165.8-710.2-275.8C311 218.8 415.2 53 1021.2 53z
m770.4 277.1c0-131.2-126.4-327.6-770.5-327.6S248.4 198.9 248.4 330.1
c0 130 128.8 326.4 772.7 326.4s770.5-196.4 770.5-326.4z`,
  rightarrow: `M0 241v40h399891c-47.3 35.3-84 78-110 128
-16.7 32-27.7 63.7-33 95 0 1.3-.2 2.7-.5 4-.3 1.3-.5 2.3-.5 3 0 7.3 6.7 11 20
 11 8 0 13.2-.8 15.5-2.5 2.3-1.7 4.2-5.5 5.5-11.5 2-13.3 5.7-27 11-41 14.7-44.7
 39-84.5 73-119.5s73.7-60.2 119-75.5c6-2 9-5.7 9-11s-3-9-9-11c-45.3-15.3-85
-40.5-119-75.5s-58.3-74.8-73-119.5c-4.7-14-8.3-27.3-11-40-1.3-6.7-3.2-10.8-5.5
-12.5-2.3-1.7-7.5-2.5-15.5-2.5-14 0-21 3.7-21 11 0 2 2 10.3 6 25 20.7 83.3 67
 151.7 139 205zm0 0v40h399900v-40z`,
  rightbrace: `M400000 542l
-6 6h-17c-12.7 0-19.3-.3-20-1-4-4-7.3-8.3-10-13-35.3-51.3-80.8-93.8-136.5-127.5
s-117.2-55.8-184.5-66.5c-.7 0-2-.3-4-1-18.7-2.7-76-4.3-172-5H0V214h399571l6 1
c124.7 8 235 61.7 331 161 31.3 33.3 59.7 72.7 85 118l7 13v35z`,
  rightbraceunder: `M399994 0l6 6v35l-6 11c-56 104-135.3 181.3-238 232-57.3
 28.7-117 45-179 50H-300V214h399897c43.3-7 81-15 113-26 100.7-33 179.7-91 237
-174 2.7-5 6-9 10-13 .7-1 7.3-1 20-1h17z`,
  rightgroup: `M0 80h399565c371 0 266.7 149.4 414 180 5.9 1.2 18 0 18 0 2 0
 3-1 3-3v-38c-76-158-257-219-435-219H0z`,
  rightgroupunder: `M0 262h399565c371 0 266.7-149.4 414-180 5.9-1.2 18 0 18
 0 2 0 3 1 3 3v38c-76 158-257 219-435 219H0z`,
  rightharpoon: `M0 241v40h399993c4.7-4.7 7-9.3 7-14 0-9.3
-3.7-15.3-11-18-92.7-56.7-159-133.7-199-231-3.3-9.3-6-14.7-8-16-2-1.3-7-2-15-2
-10.7 0-16.7 2-18 6-2 2.7-1 9.7 3 21 15.3 42 36.7 81.8 64 119.5 27.3 37.7 58
 69.2 92 94.5zm0 0v40h399900v-40z`,
  rightharpoonplus: `M0 241v40h399993c4.7-4.7 7-9.3 7-14 0-9.3-3.7-15.3-11
-18-92.7-56.7-159-133.7-199-231-3.3-9.3-6-14.7-8-16-2-1.3-7-2-15-2-10.7 0-16.7
 2-18 6-2 2.7-1 9.7 3 21 15.3 42 36.7 81.8 64 119.5 27.3 37.7 58 69.2 92 94.5z
m0 0v40h399900v-40z m100 194v40h399900v-40zm0 0v40h399900v-40z`,
  rightharpoondown: `M399747 511c0 7.3 6.7 11 20 11 8 0 13-.8 15-2.5s4.7-6.8
 8-15.5c40-94 99.3-166.3 178-217 13.3-8 20.3-12.3 21-13 5.3-3.3 8.5-5.8 9.5
-7.5 1-1.7 1.5-5.2 1.5-10.5s-2.3-10.3-7-15H0v40h399908c-34 25.3-64.7 57-92 95
-27.3 38-48.7 77.7-64 119-3.3 8.7-5 14-5 16zM0 241v40h399900v-40z`,
  rightharpoondownplus: `M399747 705c0 7.3 6.7 11 20 11 8 0 13-.8
 15-2.5s4.7-6.8 8-15.5c40-94 99.3-166.3 178-217 13.3-8 20.3-12.3 21-13 5.3-3.3
 8.5-5.8 9.5-7.5 1-1.7 1.5-5.2 1.5-10.5s-2.3-10.3-7-15H0v40h399908c-34 25.3
-64.7 57-92 95-27.3 38-48.7 77.7-64 119-3.3 8.7-5 14-5 16zM0 435v40h399900v-40z
m0-194v40h400000v-40zm0 0v40h400000v-40z`,
  righthook: `M399859 241c-764 0 0 0 0 0 40-3.3 68.7-15.7 86-37 10-12 15-25.3
 15-40 0-22.7-9.8-40.7-29.5-54-19.7-13.3-43.5-21-71.5-23-17.3-1.3-26-8-26-20 0
-13.3 8.7-20 26-20 38 0 71 11.2 99 33.5 0 0 7 5.6 21 16.7 14 11.2 21 33.5 21
 66.8s-14 61.2-42 83.5c-28 22.3-61 33.5-99 33.5L0 241z M0 281v-40h399859v40z`,
  rightlinesegment: Ce("M399960 241 V94 h40 V428 h-40 V281 H0 v-40z"),
  rightbracketunder: Ce("M399995 0 h-120 V290 H0 v120 H400000z"),
  rightbracketover: Ce("M399995 440 h-120 V150 H0 v-120 H399995z"),
  rightToFrom: `M400000 167c-70.7-42-118-97.7-142-167h-23c-15.3 0-23 .3-23
 1 0 1.3 5.3 13.7 16 37 18 35.3 41.3 69 70 101l7 8H0v40h399905l-7 8c-28.7 32
-52 65.7-70 101-10.7 23.3-16 35.7-16 37 0 .7 7.7 1 23 1h23c24-69.3 71.3-125 142
-167z M100 147v40h399900v-40zM0 341v40h399900v-40z`,
  // twoheadleftarrow is from glyph U+219E in font KaTeX AMS Regular
  twoheadleftarrow: `M0 167c68 40
 115.7 95.7 143 167h22c15.3 0 23-.3 23-1 0-1.3-5.3-13.7-16-37-18-35.3-41.3-69
-70-101l-7-8h125l9 7c50.7 39.3 85 86 103 140h46c0-4.7-6.3-18.7-19-42-18-35.3
-40-67.3-66-96l-9-9h399716v-40H284l9-9c26-28.7 48-60.7 66-96 12.7-23.333 19
-37.333 19-42h-46c-18 54-52.3 100.7-103 140l-9 7H95l7-8c28.7-32 52-65.7 70-101
 10.7-23.333 16-35.7 16-37 0-.7-7.7-1-23-1h-22C115.7 71.3 68 127 0 167z`,
  twoheadrightarrow: `M400000 167
c-68-40-115.7-95.7-143-167h-22c-15.3 0-23 .3-23 1 0 1.3 5.3 13.7 16 37 18 35.3
 41.3 69 70 101l7 8h-125l-9-7c-50.7-39.3-85-86-103-140h-46c0 4.7 6.3 18.7 19 42
 18 35.3 40 67.3 66 96l9 9H0v40h399716l-9 9c-26 28.7-48 60.7-66 96-12.7 23.333
-19 37.333-19 42h46c18-54 52.3-100.7 103-140l9-7h125l-7 8c-28.7 32-52 65.7-70
 101-10.7 23.333-16 35.7-16 37 0 .7 7.7 1 23 1h22c27.3-71.3 75-127 143-167z`,
  // tilde1 is a modified version of a glyph from the MnSymbol package
  tilde1: `M200 55.538c-77 0-168 73.953-177 73.953-3 0-7
-2.175-9-5.437L2 97c-1-2-2-4-2-6 0-4 2-7 5-9l20-12C116 12 171 0 207 0c86 0
 114 68 191 68 78 0 168-68 177-68 4 0 7 2 9 5l12 19c1 2.175 2 4.35 2 6.525 0
 4.35-2 7.613-5 9.788l-19 13.05c-92 63.077-116.937 75.308-183 76.128
-68.267.847-113-73.952-191-73.952z`,
  // ditto tilde2, tilde3, & tilde4
  tilde2: `M344 55.266c-142 0-300.638 81.316-311.5 86.418
-8.01 3.762-22.5 10.91-23.5 5.562L1 120c-1-2-1-3-1-4 0-5 3-9 8-10l18.4-9C160.9
 31.9 283 0 358 0c148 0 188 122 331 122s314-97 326-97c4 0 8 2 10 7l7 21.114
c1 2.14 1 3.21 1 4.28 0 5.347-3 9.626-7 10.696l-22.3 12.622C852.6 158.372 751
 181.476 676 181.476c-149 0-189-126.21-332-126.21z`,
  tilde3: `M786 59C457 59 32 175.242 13 175.242c-6 0-10-3.457
-11-10.37L.15 138c-1-7 3-12 10-13l19.2-6.4C378.4 40.7 634.3 0 804.3 0c337 0
 411.8 157 746.8 157 328 0 754-112 773-112 5 0 10 3 11 9l1 14.075c1 8.066-.697
 16.595-6.697 17.492l-21.052 7.31c-367.9 98.146-609.15 122.696-778.15 122.696
 -338 0-409-156.573-744-156.573z`,
  tilde4: `M786 58C457 58 32 177.487 13 177.487c-6 0-10-3.345
-11-10.035L.15 143c-1-7 3-12 10-13l22-6.7C381.2 35 637.15 0 807.15 0c337 0 409
 177 744 177 328 0 754-127 773-127 5 0 10 3 11 9l1 14.794c1 7.805-3 13.38-9
 14.495l-20.7 5.574c-366.85 99.79-607.3 139.372-776.3 139.372-338 0-409
 -175.236-744-175.236z`,
  // vec is from glyph U+20D7 in font KaTeX Main
  vec: `M377 20c0-5.333 1.833-10 5.5-14S391 0 397 0c4.667 0 8.667 1.667 12 5
3.333 2.667 6.667 9 10 19 6.667 24.667 20.333 43.667 41 57 7.333 4.667 11
10.667 11 18 0 6-1 10-3 12s-6.667 5-14 9c-28.667 14.667-53.667 35.667-75 63
-1.333 1.333-3.167 3.5-5.5 6.5s-4 4.833-5 5.5c-1 .667-2.5 1.333-4.5 2s-4.333 1
-7 1c-4.667 0-9.167-1.833-13.5-5.5S337 184 337 178c0-12.667 15.667-32.333 47-59
H213l-171-1c-8.667-6-13-12.333-13-19 0-4.667 4.333-11.333 13-20h359
c-16-25.333-24-45-24-59z`,
  // widehat1 is a modified version of a glyph from the MnSymbol package
  widehat1: `M529 0h5l519 115c5 1 9 5 9 10 0 1-1 2-1 3l-4 22
c-1 5-5 9-11 9h-2L532 67 19 159h-2c-5 0-9-4-11-9l-5-22c-1-6 2-12 8-13z`,
  // ditto widehat2, widehat3, & widehat4
  widehat2: `M1181 0h2l1171 176c6 0 10 5 10 11l-2 23c-1 6-5 10
-11 10h-1L1182 67 15 220h-1c-6 0-10-4-11-10l-2-23c-1-6 4-11 10-11z`,
  widehat3: `M1181 0h2l1171 236c6 0 10 5 10 11l-2 23c-1 6-5 10
-11 10h-1L1182 67 15 280h-1c-6 0-10-4-11-10l-2-23c-1-6 4-11 10-11z`,
  widehat4: `M1181 0h2l1171 296c6 0 10 5 10 11l-2 23c-1 6-5 10
-11 10h-1L1182 67 15 340h-1c-6 0-10-4-11-10l-2-23c-1-6 4-11 10-11z`,
  // widecheck paths are all inverted versions of widehat
  widecheck1: `M529,159h5l519,-115c5,-1,9,-5,9,-10c0,-1,-1,-2,-1,-3l-4,-22c-1,
-5,-5,-9,-11,-9h-2l-512,92l-513,-92h-2c-5,0,-9,4,-11,9l-5,22c-1,6,2,12,8,13z`,
  widecheck2: `M1181,220h2l1171,-176c6,0,10,-5,10,-11l-2,-23c-1,-6,-5,-10,
-11,-10h-1l-1168,153l-1167,-153h-1c-6,0,-10,4,-11,10l-2,23c-1,6,4,11,10,11z`,
  widecheck3: `M1181,280h2l1171,-236c6,0,10,-5,10,-11l-2,-23c-1,-6,-5,-10,
-11,-10h-1l-1168,213l-1167,-213h-1c-6,0,-10,4,-11,10l-2,23c-1,6,4,11,10,11z`,
  widecheck4: `M1181,340h2l1171,-296c6,0,10,-5,10,-11l-2,-23c-1,-6,-5,-10,
-11,-10h-1l-1168,273l-1167,-273h-1c-6,0,-10,4,-11,10l-2,23c-1,6,4,11,10,11z`,
  // The next ten paths support reaction arrows from the mhchem package.
  // Arrows for \ce{<-->} are offset from xAxis by 0.22ex, per mhchem in LaTeX
  // baraboveleftarrow is mostly from glyph U+2190 in font KaTeX Main
  baraboveleftarrow: `M400000 620h-399890l3 -3c68.7 -52.7 113.7 -120 135 -202
c4 -14.7 6 -23 6 -25c0 -7.3 -7 -11 -21 -11c-8 0 -13.2 0.8 -15.5 2.5
c-2.3 1.7 -4.2 5.8 -5.5 12.5c-1.3 4.7 -2.7 10.3 -4 17c-12 48.7 -34.8 92 -68.5 130
s-74.2 66.3 -121.5 85c-10 4 -16 7.7 -18 11c0 8.7 6 14.3 18 17c47.3 18.7 87.8 47
121.5 85s56.5 81.3 68.5 130c0.7 2 1.3 5 2 9s1.2 6.7 1.5 8c0.3 1.3 1 3.3 2 6
s2.2 4.5 3.5 5.5c1.3 1 3.3 1.8 6 2.5s6 1 10 1c14 0 21 -3.7 21 -11
c0 -2 -2 -10.3 -6 -25c-20 -79.3 -65 -146.7 -135 -202l-3 -3h399890z
M100 620v40h399900v-40z M0 241v40h399900v-40zM0 241v40h399900v-40z`,
  // rightarrowabovebar is mostly from glyph U+2192, KaTeX Main
  rightarrowabovebar: `M0 241v40h399891c-47.3 35.3-84 78-110 128-16.7 32
-27.7 63.7-33 95 0 1.3-.2 2.7-.5 4-.3 1.3-.5 2.3-.5 3 0 7.3 6.7 11 20 11 8 0
13.2-.8 15.5-2.5 2.3-1.7 4.2-5.5 5.5-11.5 2-13.3 5.7-27 11-41 14.7-44.7 39
-84.5 73-119.5s73.7-60.2 119-75.5c6-2 9-5.7 9-11s-3-9-9-11c-45.3-15.3-85-40.5
-119-75.5s-58.3-74.8-73-119.5c-4.7-14-8.3-27.3-11-40-1.3-6.7-3.2-10.8-5.5
-12.5-2.3-1.7-7.5-2.5-15.5-2.5-14 0-21 3.7-21 11 0 2 2 10.3 6 25 20.7 83.3 67
151.7 139 205zm96 379h399894v40H0zm0 0h399904v40H0z`,
  // The short left harpoon has 0.5em (i.e. 500 units) kern on the left end.
  // Ref from mhchem.sty: \rlap{\raisebox{-.22ex}{$\kern0.5em
  baraboveshortleftharpoon: `M507,435c-4,4,-6.3,8.7,-7,14c0,5.3,0.7,9,2,11
c1.3,2,5.3,5.3,12,10c90.7,54,156,130,196,228c3.3,10.7,6.3,16.3,9,17
c2,0.7,5,1,9,1c0,0,5,0,5,0c10.7,0,16.7,-2,18,-6c2,-2.7,1,-9.7,-3,-21
c-32,-87.3,-82.7,-157.7,-152,-211c0,0,-3,-3,-3,-3l399351,0l0,-40
c-398570,0,-399437,0,-399437,0z M593 435 v40 H399500 v-40z
M0 281 v-40 H399908 v40z M0 281 v-40 H399908 v40z`,
  rightharpoonaboveshortbar: `M0,241 l0,40c399126,0,399993,0,399993,0
c4.7,-4.7,7,-9.3,7,-14c0,-9.3,-3.7,-15.3,-11,-18c-92.7,-56.7,-159,-133.7,-199,
-231c-3.3,-9.3,-6,-14.7,-8,-16c-2,-1.3,-7,-2,-15,-2c-10.7,0,-16.7,2,-18,6
c-2,2.7,-1,9.7,3,21c15.3,42,36.7,81.8,64,119.5c27.3,37.7,58,69.2,92,94.5z
M0 241 v40 H399908 v-40z M0 475 v-40 H399500 v40z M0 475 v-40 H399500 v40z`,
  shortbaraboveleftharpoon: `M7,435c-4,4,-6.3,8.7,-7,14c0,5.3,0.7,9,2,11
c1.3,2,5.3,5.3,12,10c90.7,54,156,130,196,228c3.3,10.7,6.3,16.3,9,17c2,0.7,5,1,9,
1c0,0,5,0,5,0c10.7,0,16.7,-2,18,-6c2,-2.7,1,-9.7,-3,-21c-32,-87.3,-82.7,-157.7,
-152,-211c0,0,-3,-3,-3,-3l399907,0l0,-40c-399126,0,-399993,0,-399993,0z
M93 435 v40 H400000 v-40z M500 241 v40 H400000 v-40z M500 241 v40 H400000 v-40z`,
  shortrightharpoonabovebar: `M53,241l0,40c398570,0,399437,0,399437,0
c4.7,-4.7,7,-9.3,7,-14c0,-9.3,-3.7,-15.3,-11,-18c-92.7,-56.7,-159,-133.7,-199,
-231c-3.3,-9.3,-6,-14.7,-8,-16c-2,-1.3,-7,-2,-15,-2c-10.7,0,-16.7,2,-18,6
c-2,2.7,-1,9.7,3,21c15.3,42,36.7,81.8,64,119.5c27.3,37.7,58,69.2,92,94.5z
M500 241 v40 H399408 v-40z M500 435 v40 H400000 v-40z`
}, an = function(t, r) {
  switch (t) {
    case "lbrack":
      return "M403 1759 V84 H666 V0 H319 V1759 v" + r + ` v1759 v84 h347 v-84
H403z M403 1759 V0 H319 V1759 v` + r + " v1759 v84 h84z";
    case "rbrack":
      return "M347 1759 V0 H0 V84 H263 V1759 v" + r + ` v1759 H0 v84 H347z
M347 1759 V0 H263 V1759 v` + r + " v1759 h84z";
    case "vert":
      return "M145 15 v585 v" + r + ` v585 c2.667,10,9.667,15,21,15
c10,0,16.667,-5,20,-15 v-585 v` + -r + ` v-585 c-2.667,-10,-9.667,-15,-21,-15
c-10,0,-16.667,5,-20,15z M188 15 H145 v585 v` + r + " v585 h43z";
    case "doublevert":
      return "M145 15 v585 v" + r + ` v585 c2.667,10,9.667,15,21,15
c10,0,16.667,-5,20,-15 v-585 v` + -r + ` v-585 c-2.667,-10,-9.667,-15,-21,-15
c-10,0,-16.667,5,-20,15z M188 15 H145 v585 v` + r + ` v585 h43z
M367 15 v585 v` + r + ` v585 c2.667,10,9.667,15,21,15
c10,0,16.667,-5,20,-15 v-585 v` + -r + ` v-585 c-2.667,-10,-9.667,-15,-21,-15
c-10,0,-16.667,5,-20,15z M410 15 H367 v585 v` + r + " v585 h43z";
    case "lfloor":
      return "M319 602 V0 H403 V602 v" + r + ` v1715 h263 v84 H319z
MM319 602 V0 H403 V602 v` + r + " v1715 H319z";
    case "rfloor":
      return "M319 602 V0 H403 V602 v" + r + ` v1799 H0 v-84 H319z
MM319 602 V0 H403 V602 v` + r + " v1715 H319z";
    case "lceil":
      return "M403 1759 V84 H666 V0 H319 V1759 v" + r + ` v602 h84z
M403 1759 V0 H319 V1759 v` + r + " v602 h84z";
    case "rceil":
      return "M347 1759 V0 H0 V84 H263 V1759 v" + r + ` v602 h84z
M347 1759 V0 h-84 V1759 v` + r + " v602 h84z";
    case "lparen":
      return `M863,9c0,-2,-2,-5,-6,-9c0,0,-17,0,-17,0c-12.7,0,-19.3,0.3,-20,1
c-5.3,5.3,-10.3,11,-15,17c-242.7,294.7,-395.3,682,-458,1162c-21.3,163.3,-33.3,349,
-36,557 l0,` + (r + 84) + `c0.2,6,0,26,0,60c2,159.3,10,310.7,24,454c53.3,528,210,
949.7,470,1265c4.7,6,9.7,11.7,15,17c0.7,0.7,7,1,19,1c0,0,18,0,18,0c4,-4,6,-7,6,-9
c0,-2.7,-3.3,-8.7,-10,-18c-135.3,-192.7,-235.5,-414.3,-300.5,-665c-65,-250.7,-102.5,
-544.7,-112.5,-882c-2,-104,-3,-167,-3,-189
l0,-` + (r + 92) + `c0,-162.7,5.7,-314,17,-454c20.7,-272,63.7,-513,129,-723c65.3,
-210,155.3,-396.3,270,-559c6.7,-9.3,10,-15.3,10,-18z`;
    case "rparen":
      return `M76,0c-16.7,0,-25,3,-25,9c0,2,2,6.3,6,13c21.3,28.7,42.3,60.3,
63,95c96.7,156.7,172.8,332.5,228.5,527.5c55.7,195,92.8,416.5,111.5,664.5
c11.3,139.3,17,290.7,17,454c0,28,1.7,43,3.3,45l0,` + (r + 9) + `
c-3,4,-3.3,16.7,-3.3,38c0,162,-5.7,313.7,-17,455c-18.7,248,-55.8,469.3,-111.5,664
c-55.7,194.7,-131.8,370.3,-228.5,527c-20.7,34.7,-41.7,66.3,-63,95c-2,3.3,-4,7,-6,11
c0,7.3,5.7,11,17,11c0,0,11,0,11,0c9.3,0,14.3,-0.3,15,-1c5.3,-5.3,10.3,-11,15,-17
c242.7,-294.7,395.3,-681.7,458,-1161c21.3,-164.7,33.3,-350.7,36,-558
l0,-` + (r + 144) + `c-2,-159.3,-10,-310.7,-24,-454c-53.3,-528,-210,-949.7,
-470,-1265c-4.7,-6,-9.7,-11.7,-15,-17c-0.7,-0.7,-6.7,-1,-18,-1z`;
    default:
      throw new Error("Unknown stretchy delimiter.");
  }
};
function nn(e) {
  return "toText" in e;
}
class Bt {
  // Never used; needed for satisfying interface.
  constructor(t) {
    this.children = void 0, this.classes = void 0, this.height = void 0, this.depth = void 0, this.maxFontSize = void 0, this.style = void 0, this.children = t, this.classes = [], this.height = 0, this.depth = 0, this.maxFontSize = 0, this.style = {};
  }
  hasClass(t) {
    return this.classes.includes(t);
  }
  /** Convert the fragment into a node. */
  toNode() {
    for (var t = document.createDocumentFragment(), r = 0; r < this.children.length; r++)
      t.appendChild(this.children[r].toNode());
    return t;
  }
  /** Convert the fragment into HTML markup. */
  toMarkup() {
    for (var t = "", r = 0; r < this.children.length; r++)
      t += this.children[r].toMarkup();
    return t;
  }
  /**
   * Converts the math node into a string, similar to innerText. Applies to
   * MathDomNode's only.
   */
  toText() {
    return this.children.map((t) => {
      if (nn(t))
        return t.toText();
      throw new Error("Expected MathDomNode with toText, got " + t.constructor.name);
    }).join("");
  }
}
var Wr = {
  // https://en.wikibooks.org/wiki/LaTeX/Lengths and
  // https://tex.stackexchange.com/a/8263
  pt: 1,
  // TeX point
  mm: 7227 / 2540,
  // millimeter
  cm: 7227 / 254,
  // centimeter
  in: 72.27,
  // inch
  bp: 803 / 800,
  // big (PostScript) points
  pc: 12,
  // pica
  dd: 1238 / 1157,
  // didot
  cc: 14856 / 1157,
  // cicero (12 didot)
  nd: 685 / 642,
  // new didot
  nc: 1370 / 107,
  // new cicero (12 new didot)
  sp: 1 / 65536,
  // scaled point (TeX's internal smallest unit)
  // https://tex.stackexchange.com/a/41371
  px: 803 / 800
  // \pdfpxdimen defaults to 1 bp in pdfTeX and LuaTeX
}, on = {
  ex: !0,
  em: !0,
  mu: !0
}, Sa = function(t) {
  return typeof t != "string" && (t = t.unit), t in Wr || t in on || t === "ex";
}, ve = function(t, r) {
  var i;
  if (t.unit in Wr)
    i = Wr[t.unit] / r.fontMetrics().ptPerEm / r.sizeMultiplier;
  else if (t.unit === "mu")
    i = r.fontMetrics().cssEmPerMu;
  else {
    var a;
    if (r.style.isTight() ? a = r.havingStyle(r.style.text()) : a = r, t.unit === "ex")
      i = a.fontMetrics().xHeight;
    else if (t.unit === "em")
      i = a.fontMetrics().quad;
    else
      throw new L("Invalid unit: '" + t.unit + "'");
    a !== r && (i *= a.sizeMultiplier / r.sizeMultiplier);
  }
  return Math.min(t.number * i, r.maxSize);
}, W = function(t) {
  return +t.toFixed(4) + "em";
}, lt = function(t) {
  return t.filter((r) => r).join(" ");
}, ai = function(t) {
  var r = "";
  for (var i of Object.keys(t)) {
    var a = t[i];
    a !== void 0 && (r += _0(i) + ":" + a + ";");
  }
  return r;
}, Ta = function(t, r, i) {
  if (this.classes = t || [], this.attributes = {}, this.height = 0, this.depth = 0, this.maxFontSize = 0, this.style = i || {}, r) {
    r.style.isTight() && this.classes.push("mtight");
    var a = r.getColor();
    a && (this.style.color = a);
  }
}, Ca = function(t) {
  var r = document.createElement(t);
  r.className = lt(this.classes), Object.assign(r.style, this.style);
  for (var i of Object.keys(this.attributes))
    r.setAttribute(i, this.attributes[i]);
  for (var a = 0; a < this.children.length; a++)
    r.appendChild(this.children[a].toNode());
  return r;
}, sn = /[\s"'>/=\x00-\x1f]/, Ma = function(t) {
  var r = "<" + t;
  this.classes.length && (r += ' class="' + Ie(lt(this.classes)) + '"');
  var i = ai(this.style);
  i && (r += ' style="' + Ie(i) + '"');
  for (var a of Object.keys(this.attributes)) {
    if (sn.test(a))
      throw new L("Invalid attribute name '" + a + "'");
    r += " " + a + '="' + Ie(this.attributes[a]) + '"';
  }
  r += ">";
  for (var n = 0; n < this.children.length; n++)
    r += this.children[n].toMarkup();
  return r += "</" + t + ">", r;
};
class $t {
  constructor(t, r, i, a) {
    this.children = void 0, this.attributes = void 0, this.classes = void 0, this.height = void 0, this.depth = void 0, this.width = void 0, this.maxFontSize = void 0, this.style = void 0, this.italic = void 0, Ta.call(this, t, i, a), this.children = r || [];
  }
  /**
   * Sets an arbitrary attribute on the span. Warning: use this wisely. Not
   * all browsers support attributes the same, and having too many custom
   * attributes is probably bad.
   */
  setAttribute(t, r) {
    this.attributes[t] = r;
  }
  hasClass(t) {
    return this.classes.includes(t);
  }
  toNode() {
    return Ca.call(this, "span");
  }
  toMarkup() {
    return Ma.call(this, "span");
  }
}
class ar {
  constructor(t, r, i, a) {
    this.children = void 0, this.attributes = void 0, this.classes = void 0, this.height = void 0, this.depth = void 0, this.maxFontSize = void 0, this.style = void 0, Ta.call(this, r, a), this.children = i || [], this.setAttribute("href", t);
  }
  setAttribute(t, r) {
    this.attributes[t] = r;
  }
  hasClass(t) {
    return this.classes.includes(t);
  }
  toNode() {
    return Ca.call(this, "a");
  }
  toMarkup() {
    return Ma.call(this, "a");
  }
}
class ln {
  constructor(t, r, i) {
    this.src = void 0, this.alt = void 0, this.classes = void 0, this.height = void 0, this.depth = void 0, this.maxFontSize = void 0, this.style = void 0, this.alt = r, this.src = t, this.classes = ["mord"], this.height = 0, this.depth = 0, this.maxFontSize = 0, this.style = i;
  }
  hasClass(t) {
    return this.classes.includes(t);
  }
  toNode() {
    var t = document.createElement("img");
    return t.src = this.src, t.alt = this.alt, t.className = "mord", Object.assign(t.style, this.style), t;
  }
  toMarkup() {
    var t = '<img src="' + Ie(this.src) + '"' + (' alt="' + Ie(this.alt) + '"'), r = ai(this.style);
    return r && (t += ' style="' + Ie(r) + '"'), t += "'/>", t;
  }
}
var hn = {
  î: "ı̂",
  ï: "ı̈",
  í: "ı́",
  // 'ī': '\u0131\u0304', // enable when we add Extended Latin
  ì: "ı̀"
};
class De {
  constructor(t, r, i, a, n, o, s, l) {
    this.text = void 0, this.height = void 0, this.depth = void 0, this.italic = void 0, this.skew = void 0, this.width = void 0, this.maxFontSize = void 0, this.classes = void 0, this.style = void 0, this.text = t, this.height = r || 0, this.depth = i || 0, this.italic = a || 0, this.skew = n || 0, this.width = o || 0, this.classes = s || [], this.style = l || {}, this.maxFontSize = 0;
    var d = V0(this.text.charCodeAt(0));
    d && this.classes.push(d + "_fallback"), /[îïíì]/.test(this.text) && (this.text = hn[this.text]);
  }
  hasClass(t) {
    return this.classes.includes(t);
  }
  /**
   * Creates a text node or span from a symbol node. Note that a span is only
   * created if it is needed.
   */
  toNode() {
    var t = document.createTextNode(this.text), r = null;
    return this.italic > 0 && (r = document.createElement("span"), r.style.marginRight = W(this.italic)), this.classes.length > 0 && (r = r || document.createElement("span"), r.className = lt(this.classes)), Object.keys(this.style).length > 0 && (r = r || document.createElement("span"), Object.assign(r.style, this.style)), r ? (r.appendChild(t), r) : t;
  }
  /**
   * Creates markup for a symbol node.
   */
  toMarkup() {
    var t = !1, r = "<span";
    this.classes.length && (t = !0, r += ' class="', r += Ie(lt(this.classes)), r += '"');
    var i = "";
    this.italic > 0 && (i += "margin-right:" + W(this.italic) + ";"), i += ai(this.style), i && (t = !0, r += ' style="' + Ie(i) + '"');
    var a = Ie(this.text);
    return t ? (r += ">", r += a, r += "</span>", r) : a;
  }
}
class et {
  constructor(t, r) {
    this.children = void 0, this.attributes = void 0, this.children = t || [], this.attributes = r || {};
  }
  toNode() {
    var t = "http://www.w3.org/2000/svg", r = document.createElementNS(t, "svg");
    for (var i of Object.keys(this.attributes))
      r.setAttribute(i, this.attributes[i]);
    for (var a = 0; a < this.children.length; a++)
      r.appendChild(this.children[a].toNode());
    return r;
  }
  toMarkup() {
    var t = '<svg xmlns="http://www.w3.org/2000/svg"';
    for (var r of Object.keys(this.attributes))
      t += " " + r + '="' + Ie(this.attributes[r]) + '"';
    t += ">";
    for (var i = 0; i < this.children.length; i++)
      t += this.children[i].toMarkup();
    return t += "</svg>", t;
  }
}
class ht {
  constructor(t, r) {
    this.pathName = void 0, this.alternate = void 0, this.pathName = t, this.alternate = r;
  }
  toNode() {
    var t = "http://www.w3.org/2000/svg", r = document.createElementNS(t, "path");
    return this.alternate ? r.setAttribute("d", this.alternate) : r.setAttribute("d", Bi[this.pathName]), r;
  }
  toMarkup() {
    return this.alternate ? '<path d="' + Ie(this.alternate) + '"/>' : '<path d="' + Ie(Bi[this.pathName]) + '"/>';
  }
}
class Yr {
  constructor(t) {
    this.attributes = void 0, this.attributes = t || {};
  }
  toNode() {
    var t = "http://www.w3.org/2000/svg", r = document.createElementNS(t, "line");
    for (var i of Object.keys(this.attributes))
      r.setAttribute(i, this.attributes[i]);
    return r;
  }
  toMarkup() {
    var t = "<line";
    for (var r of Object.keys(this.attributes))
      t += " " + r + '="' + Ie(this.attributes[r]) + '"';
    return t += "/>", t;
  }
}
function dn(e) {
  if (e instanceof De)
    return e;
  throw new Error("Expected symbolNode but got " + String(e) + ".");
}
function un(e) {
  if (e instanceof $t)
    return e;
  throw new Error("Expected span<HtmlDomNode> but got " + String(e) + ".");
}
var mn = (e) => e instanceof $t || e instanceof ar || e instanceof Bt, Ve = {
  "AMS-Regular": {
    32: [0, 0, 0, 0, 0.25],
    65: [0, 0.68889, 0, 0, 0.72222],
    66: [0, 0.68889, 0, 0, 0.66667],
    67: [0, 0.68889, 0, 0, 0.72222],
    68: [0, 0.68889, 0, 0, 0.72222],
    69: [0, 0.68889, 0, 0, 0.66667],
    70: [0, 0.68889, 0, 0, 0.61111],
    71: [0, 0.68889, 0, 0, 0.77778],
    72: [0, 0.68889, 0, 0, 0.77778],
    73: [0, 0.68889, 0, 0, 0.38889],
    74: [0.16667, 0.68889, 0, 0, 0.5],
    75: [0, 0.68889, 0, 0, 0.77778],
    76: [0, 0.68889, 0, 0, 0.66667],
    77: [0, 0.68889, 0, 0, 0.94445],
    78: [0, 0.68889, 0, 0, 0.72222],
    79: [0.16667, 0.68889, 0, 0, 0.77778],
    80: [0, 0.68889, 0, 0, 0.61111],
    81: [0.16667, 0.68889, 0, 0, 0.77778],
    82: [0, 0.68889, 0, 0, 0.72222],
    83: [0, 0.68889, 0, 0, 0.55556],
    84: [0, 0.68889, 0, 0, 0.66667],
    85: [0, 0.68889, 0, 0, 0.72222],
    86: [0, 0.68889, 0, 0, 0.72222],
    87: [0, 0.68889, 0, 0, 1],
    88: [0, 0.68889, 0, 0, 0.72222],
    89: [0, 0.68889, 0, 0, 0.72222],
    90: [0, 0.68889, 0, 0, 0.66667],
    107: [0, 0.68889, 0, 0, 0.55556],
    160: [0, 0, 0, 0, 0.25],
    165: [0, 0.675, 0.025, 0, 0.75],
    174: [0.15559, 0.69224, 0, 0, 0.94666],
    240: [0, 0.68889, 0, 0, 0.55556],
    295: [0, 0.68889, 0, 0, 0.54028],
    710: [0, 0.825, 0, 0, 2.33334],
    732: [0, 0.9, 0, 0, 2.33334],
    770: [0, 0.825, 0, 0, 2.33334],
    771: [0, 0.9, 0, 0, 2.33334],
    989: [0.08167, 0.58167, 0, 0, 0.77778],
    1008: [0, 0.43056, 0.04028, 0, 0.66667],
    8245: [0, 0.54986, 0, 0, 0.275],
    8463: [0, 0.68889, 0, 0, 0.54028],
    8487: [0, 0.68889, 0, 0, 0.72222],
    8498: [0, 0.68889, 0, 0, 0.55556],
    8502: [0, 0.68889, 0, 0, 0.66667],
    8503: [0, 0.68889, 0, 0, 0.44445],
    8504: [0, 0.68889, 0, 0, 0.66667],
    8513: [0, 0.68889, 0, 0, 0.63889],
    8592: [-0.03598, 0.46402, 0, 0, 0.5],
    8594: [-0.03598, 0.46402, 0, 0, 0.5],
    8602: [-0.13313, 0.36687, 0, 0, 1],
    8603: [-0.13313, 0.36687, 0, 0, 1],
    8606: [0.01354, 0.52239, 0, 0, 1],
    8608: [0.01354, 0.52239, 0, 0, 1],
    8610: [0.01354, 0.52239, 0, 0, 1.11111],
    8611: [0.01354, 0.52239, 0, 0, 1.11111],
    8619: [0, 0.54986, 0, 0, 1],
    8620: [0, 0.54986, 0, 0, 1],
    8621: [-0.13313, 0.37788, 0, 0, 1.38889],
    8622: [-0.13313, 0.36687, 0, 0, 1],
    8624: [0, 0.69224, 0, 0, 0.5],
    8625: [0, 0.69224, 0, 0, 0.5],
    8630: [0, 0.43056, 0, 0, 1],
    8631: [0, 0.43056, 0, 0, 1],
    8634: [0.08198, 0.58198, 0, 0, 0.77778],
    8635: [0.08198, 0.58198, 0, 0, 0.77778],
    8638: [0.19444, 0.69224, 0, 0, 0.41667],
    8639: [0.19444, 0.69224, 0, 0, 0.41667],
    8642: [0.19444, 0.69224, 0, 0, 0.41667],
    8643: [0.19444, 0.69224, 0, 0, 0.41667],
    8644: [0.1808, 0.675, 0, 0, 1],
    8646: [0.1808, 0.675, 0, 0, 1],
    8647: [0.1808, 0.675, 0, 0, 1],
    8648: [0.19444, 0.69224, 0, 0, 0.83334],
    8649: [0.1808, 0.675, 0, 0, 1],
    8650: [0.19444, 0.69224, 0, 0, 0.83334],
    8651: [0.01354, 0.52239, 0, 0, 1],
    8652: [0.01354, 0.52239, 0, 0, 1],
    8653: [-0.13313, 0.36687, 0, 0, 1],
    8654: [-0.13313, 0.36687, 0, 0, 1],
    8655: [-0.13313, 0.36687, 0, 0, 1],
    8666: [0.13667, 0.63667, 0, 0, 1],
    8667: [0.13667, 0.63667, 0, 0, 1],
    8669: [-0.13313, 0.37788, 0, 0, 1],
    8672: [-0.064, 0.437, 0, 0, 1.334],
    8674: [-0.064, 0.437, 0, 0, 1.334],
    8705: [0, 0.825, 0, 0, 0.5],
    8708: [0, 0.68889, 0, 0, 0.55556],
    8709: [0.08167, 0.58167, 0, 0, 0.77778],
    8717: [0, 0.43056, 0, 0, 0.42917],
    8722: [-0.03598, 0.46402, 0, 0, 0.5],
    8724: [0.08198, 0.69224, 0, 0, 0.77778],
    8726: [0.08167, 0.58167, 0, 0, 0.77778],
    8733: [0, 0.69224, 0, 0, 0.77778],
    8736: [0, 0.69224, 0, 0, 0.72222],
    8737: [0, 0.69224, 0, 0, 0.72222],
    8738: [0.03517, 0.52239, 0, 0, 0.72222],
    8739: [0.08167, 0.58167, 0, 0, 0.22222],
    8740: [0.25142, 0.74111, 0, 0, 0.27778],
    8741: [0.08167, 0.58167, 0, 0, 0.38889],
    8742: [0.25142, 0.74111, 0, 0, 0.5],
    8756: [0, 0.69224, 0, 0, 0.66667],
    8757: [0, 0.69224, 0, 0, 0.66667],
    8764: [-0.13313, 0.36687, 0, 0, 0.77778],
    8765: [-0.13313, 0.37788, 0, 0, 0.77778],
    8769: [-0.13313, 0.36687, 0, 0, 0.77778],
    8770: [-0.03625, 0.46375, 0, 0, 0.77778],
    8774: [0.30274, 0.79383, 0, 0, 0.77778],
    8776: [-0.01688, 0.48312, 0, 0, 0.77778],
    8778: [0.08167, 0.58167, 0, 0, 0.77778],
    8782: [0.06062, 0.54986, 0, 0, 0.77778],
    8783: [0.06062, 0.54986, 0, 0, 0.77778],
    8785: [0.08198, 0.58198, 0, 0, 0.77778],
    8786: [0.08198, 0.58198, 0, 0, 0.77778],
    8787: [0.08198, 0.58198, 0, 0, 0.77778],
    8790: [0, 0.69224, 0, 0, 0.77778],
    8791: [0.22958, 0.72958, 0, 0, 0.77778],
    8796: [0.08198, 0.91667, 0, 0, 0.77778],
    8806: [0.25583, 0.75583, 0, 0, 0.77778],
    8807: [0.25583, 0.75583, 0, 0, 0.77778],
    8808: [0.25142, 0.75726, 0, 0, 0.77778],
    8809: [0.25142, 0.75726, 0, 0, 0.77778],
    8812: [0.25583, 0.75583, 0, 0, 0.5],
    8814: [0.20576, 0.70576, 0, 0, 0.77778],
    8815: [0.20576, 0.70576, 0, 0, 0.77778],
    8816: [0.30274, 0.79383, 0, 0, 0.77778],
    8817: [0.30274, 0.79383, 0, 0, 0.77778],
    8818: [0.22958, 0.72958, 0, 0, 0.77778],
    8819: [0.22958, 0.72958, 0, 0, 0.77778],
    8822: [0.1808, 0.675, 0, 0, 0.77778],
    8823: [0.1808, 0.675, 0, 0, 0.77778],
    8828: [0.13667, 0.63667, 0, 0, 0.77778],
    8829: [0.13667, 0.63667, 0, 0, 0.77778],
    8830: [0.22958, 0.72958, 0, 0, 0.77778],
    8831: [0.22958, 0.72958, 0, 0, 0.77778],
    8832: [0.20576, 0.70576, 0, 0, 0.77778],
    8833: [0.20576, 0.70576, 0, 0, 0.77778],
    8840: [0.30274, 0.79383, 0, 0, 0.77778],
    8841: [0.30274, 0.79383, 0, 0, 0.77778],
    8842: [0.13597, 0.63597, 0, 0, 0.77778],
    8843: [0.13597, 0.63597, 0, 0, 0.77778],
    8847: [0.03517, 0.54986, 0, 0, 0.77778],
    8848: [0.03517, 0.54986, 0, 0, 0.77778],
    8858: [0.08198, 0.58198, 0, 0, 0.77778],
    8859: [0.08198, 0.58198, 0, 0, 0.77778],
    8861: [0.08198, 0.58198, 0, 0, 0.77778],
    8862: [0, 0.675, 0, 0, 0.77778],
    8863: [0, 0.675, 0, 0, 0.77778],
    8864: [0, 0.675, 0, 0, 0.77778],
    8865: [0, 0.675, 0, 0, 0.77778],
    8872: [0, 0.69224, 0, 0, 0.61111],
    8873: [0, 0.69224, 0, 0, 0.72222],
    8874: [0, 0.69224, 0, 0, 0.88889],
    8876: [0, 0.68889, 0, 0, 0.61111],
    8877: [0, 0.68889, 0, 0, 0.61111],
    8878: [0, 0.68889, 0, 0, 0.72222],
    8879: [0, 0.68889, 0, 0, 0.72222],
    8882: [0.03517, 0.54986, 0, 0, 0.77778],
    8883: [0.03517, 0.54986, 0, 0, 0.77778],
    8884: [0.13667, 0.63667, 0, 0, 0.77778],
    8885: [0.13667, 0.63667, 0, 0, 0.77778],
    8888: [0, 0.54986, 0, 0, 1.11111],
    8890: [0.19444, 0.43056, 0, 0, 0.55556],
    8891: [0.19444, 0.69224, 0, 0, 0.61111],
    8892: [0.19444, 0.69224, 0, 0, 0.61111],
    8901: [0, 0.54986, 0, 0, 0.27778],
    8903: [0.08167, 0.58167, 0, 0, 0.77778],
    8905: [0.08167, 0.58167, 0, 0, 0.77778],
    8906: [0.08167, 0.58167, 0, 0, 0.77778],
    8907: [0, 0.69224, 0, 0, 0.77778],
    8908: [0, 0.69224, 0, 0, 0.77778],
    8909: [-0.03598, 0.46402, 0, 0, 0.77778],
    8910: [0, 0.54986, 0, 0, 0.76042],
    8911: [0, 0.54986, 0, 0, 0.76042],
    8912: [0.03517, 0.54986, 0, 0, 0.77778],
    8913: [0.03517, 0.54986, 0, 0, 0.77778],
    8914: [0, 0.54986, 0, 0, 0.66667],
    8915: [0, 0.54986, 0, 0, 0.66667],
    8916: [0, 0.69224, 0, 0, 0.66667],
    8918: [0.0391, 0.5391, 0, 0, 0.77778],
    8919: [0.0391, 0.5391, 0, 0, 0.77778],
    8920: [0.03517, 0.54986, 0, 0, 1.33334],
    8921: [0.03517, 0.54986, 0, 0, 1.33334],
    8922: [0.38569, 0.88569, 0, 0, 0.77778],
    8923: [0.38569, 0.88569, 0, 0, 0.77778],
    8926: [0.13667, 0.63667, 0, 0, 0.77778],
    8927: [0.13667, 0.63667, 0, 0, 0.77778],
    8928: [0.30274, 0.79383, 0, 0, 0.77778],
    8929: [0.30274, 0.79383, 0, 0, 0.77778],
    8934: [0.23222, 0.74111, 0, 0, 0.77778],
    8935: [0.23222, 0.74111, 0, 0, 0.77778],
    8936: [0.23222, 0.74111, 0, 0, 0.77778],
    8937: [0.23222, 0.74111, 0, 0, 0.77778],
    8938: [0.20576, 0.70576, 0, 0, 0.77778],
    8939: [0.20576, 0.70576, 0, 0, 0.77778],
    8940: [0.30274, 0.79383, 0, 0, 0.77778],
    8941: [0.30274, 0.79383, 0, 0, 0.77778],
    8994: [0.19444, 0.69224, 0, 0, 0.77778],
    8995: [0.19444, 0.69224, 0, 0, 0.77778],
    9416: [0.15559, 0.69224, 0, 0, 0.90222],
    9484: [0, 0.69224, 0, 0, 0.5],
    9488: [0, 0.69224, 0, 0, 0.5],
    9492: [0, 0.37788, 0, 0, 0.5],
    9496: [0, 0.37788, 0, 0, 0.5],
    9585: [0.19444, 0.68889, 0, 0, 0.88889],
    9586: [0.19444, 0.74111, 0, 0, 0.88889],
    9632: [0, 0.675, 0, 0, 0.77778],
    9633: [0, 0.675, 0, 0, 0.77778],
    9650: [0, 0.54986, 0, 0, 0.72222],
    9651: [0, 0.54986, 0, 0, 0.72222],
    9654: [0.03517, 0.54986, 0, 0, 0.77778],
    9660: [0, 0.54986, 0, 0, 0.72222],
    9661: [0, 0.54986, 0, 0, 0.72222],
    9664: [0.03517, 0.54986, 0, 0, 0.77778],
    9674: [0.11111, 0.69224, 0, 0, 0.66667],
    9733: [0.19444, 0.69224, 0, 0, 0.94445],
    10003: [0, 0.69224, 0, 0, 0.83334],
    10016: [0, 0.69224, 0, 0, 0.83334],
    10731: [0.11111, 0.69224, 0, 0, 0.66667],
    10846: [0.19444, 0.75583, 0, 0, 0.61111],
    10877: [0.13667, 0.63667, 0, 0, 0.77778],
    10878: [0.13667, 0.63667, 0, 0, 0.77778],
    10885: [0.25583, 0.75583, 0, 0, 0.77778],
    10886: [0.25583, 0.75583, 0, 0, 0.77778],
    10887: [0.13597, 0.63597, 0, 0, 0.77778],
    10888: [0.13597, 0.63597, 0, 0, 0.77778],
    10889: [0.26167, 0.75726, 0, 0, 0.77778],
    10890: [0.26167, 0.75726, 0, 0, 0.77778],
    10891: [0.48256, 0.98256, 0, 0, 0.77778],
    10892: [0.48256, 0.98256, 0, 0, 0.77778],
    10901: [0.13667, 0.63667, 0, 0, 0.77778],
    10902: [0.13667, 0.63667, 0, 0, 0.77778],
    10933: [0.25142, 0.75726, 0, 0, 0.77778],
    10934: [0.25142, 0.75726, 0, 0, 0.77778],
    10935: [0.26167, 0.75726, 0, 0, 0.77778],
    10936: [0.26167, 0.75726, 0, 0, 0.77778],
    10937: [0.26167, 0.75726, 0, 0, 0.77778],
    10938: [0.26167, 0.75726, 0, 0, 0.77778],
    10949: [0.25583, 0.75583, 0, 0, 0.77778],
    10950: [0.25583, 0.75583, 0, 0, 0.77778],
    10955: [0.28481, 0.79383, 0, 0, 0.77778],
    10956: [0.28481, 0.79383, 0, 0, 0.77778],
    57350: [0.08167, 0.58167, 0, 0, 0.22222],
    57351: [0.08167, 0.58167, 0, 0, 0.38889],
    57352: [0.08167, 0.58167, 0, 0, 0.77778],
    57353: [0, 0.43056, 0.04028, 0, 0.66667],
    57356: [0.25142, 0.75726, 0, 0, 0.77778],
    57357: [0.25142, 0.75726, 0, 0, 0.77778],
    57358: [0.41951, 0.91951, 0, 0, 0.77778],
    57359: [0.30274, 0.79383, 0, 0, 0.77778],
    57360: [0.30274, 0.79383, 0, 0, 0.77778],
    57361: [0.41951, 0.91951, 0, 0, 0.77778],
    57366: [0.25142, 0.75726, 0, 0, 0.77778],
    57367: [0.25142, 0.75726, 0, 0, 0.77778],
    57368: [0.25142, 0.75726, 0, 0, 0.77778],
    57369: [0.25142, 0.75726, 0, 0, 0.77778],
    57370: [0.13597, 0.63597, 0, 0, 0.77778],
    57371: [0.13597, 0.63597, 0, 0, 0.77778]
  },
  "Caligraphic-Regular": {
    32: [0, 0, 0, 0, 0.25],
    65: [0, 0.68333, 0, 0.19445, 0.79847],
    66: [0, 0.68333, 0.03041, 0.13889, 0.65681],
    67: [0, 0.68333, 0.05834, 0.13889, 0.52653],
    68: [0, 0.68333, 0.02778, 0.08334, 0.77139],
    69: [0, 0.68333, 0.08944, 0.11111, 0.52778],
    70: [0, 0.68333, 0.09931, 0.11111, 0.71875],
    71: [0.09722, 0.68333, 0.0593, 0.11111, 0.59487],
    72: [0, 0.68333, 965e-5, 0.11111, 0.84452],
    73: [0, 0.68333, 0.07382, 0, 0.54452],
    74: [0.09722, 0.68333, 0.18472, 0.16667, 0.67778],
    75: [0, 0.68333, 0.01445, 0.05556, 0.76195],
    76: [0, 0.68333, 0, 0.13889, 0.68972],
    77: [0, 0.68333, 0, 0.13889, 1.2009],
    78: [0, 0.68333, 0.14736, 0.08334, 0.82049],
    79: [0, 0.68333, 0.02778, 0.11111, 0.79611],
    80: [0, 0.68333, 0.08222, 0.08334, 0.69556],
    81: [0.09722, 0.68333, 0, 0.11111, 0.81667],
    82: [0, 0.68333, 0, 0.08334, 0.8475],
    83: [0, 0.68333, 0.075, 0.13889, 0.60556],
    84: [0, 0.68333, 0.25417, 0, 0.54464],
    85: [0, 0.68333, 0.09931, 0.08334, 0.62583],
    86: [0, 0.68333, 0.08222, 0, 0.61278],
    87: [0, 0.68333, 0.08222, 0.08334, 0.98778],
    88: [0, 0.68333, 0.14643, 0.13889, 0.7133],
    89: [0.09722, 0.68333, 0.08222, 0.08334, 0.66834],
    90: [0, 0.68333, 0.07944, 0.13889, 0.72473],
    160: [0, 0, 0, 0, 0.25]
  },
  "Fraktur-Regular": {
    32: [0, 0, 0, 0, 0.25],
    33: [0, 0.69141, 0, 0, 0.29574],
    34: [0, 0.69141, 0, 0, 0.21471],
    38: [0, 0.69141, 0, 0, 0.73786],
    39: [0, 0.69141, 0, 0, 0.21201],
    40: [0.24982, 0.74947, 0, 0, 0.38865],
    41: [0.24982, 0.74947, 0, 0, 0.38865],
    42: [0, 0.62119, 0, 0, 0.27764],
    43: [0.08319, 0.58283, 0, 0, 0.75623],
    44: [0, 0.10803, 0, 0, 0.27764],
    45: [0.08319, 0.58283, 0, 0, 0.75623],
    46: [0, 0.10803, 0, 0, 0.27764],
    47: [0.24982, 0.74947, 0, 0, 0.50181],
    48: [0, 0.47534, 0, 0, 0.50181],
    49: [0, 0.47534, 0, 0, 0.50181],
    50: [0, 0.47534, 0, 0, 0.50181],
    51: [0.18906, 0.47534, 0, 0, 0.50181],
    52: [0.18906, 0.47534, 0, 0, 0.50181],
    53: [0.18906, 0.47534, 0, 0, 0.50181],
    54: [0, 0.69141, 0, 0, 0.50181],
    55: [0.18906, 0.47534, 0, 0, 0.50181],
    56: [0, 0.69141, 0, 0, 0.50181],
    57: [0.18906, 0.47534, 0, 0, 0.50181],
    58: [0, 0.47534, 0, 0, 0.21606],
    59: [0.12604, 0.47534, 0, 0, 0.21606],
    61: [-0.13099, 0.36866, 0, 0, 0.75623],
    63: [0, 0.69141, 0, 0, 0.36245],
    65: [0, 0.69141, 0, 0, 0.7176],
    66: [0, 0.69141, 0, 0, 0.88397],
    67: [0, 0.69141, 0, 0, 0.61254],
    68: [0, 0.69141, 0, 0, 0.83158],
    69: [0, 0.69141, 0, 0, 0.66278],
    70: [0.12604, 0.69141, 0, 0, 0.61119],
    71: [0, 0.69141, 0, 0, 0.78539],
    72: [0.06302, 0.69141, 0, 0, 0.7203],
    73: [0, 0.69141, 0, 0, 0.55448],
    74: [0.12604, 0.69141, 0, 0, 0.55231],
    75: [0, 0.69141, 0, 0, 0.66845],
    76: [0, 0.69141, 0, 0, 0.66602],
    77: [0, 0.69141, 0, 0, 1.04953],
    78: [0, 0.69141, 0, 0, 0.83212],
    79: [0, 0.69141, 0, 0, 0.82699],
    80: [0.18906, 0.69141, 0, 0, 0.82753],
    81: [0.03781, 0.69141, 0, 0, 0.82699],
    82: [0, 0.69141, 0, 0, 0.82807],
    83: [0, 0.69141, 0, 0, 0.82861],
    84: [0, 0.69141, 0, 0, 0.66899],
    85: [0, 0.69141, 0, 0, 0.64576],
    86: [0, 0.69141, 0, 0, 0.83131],
    87: [0, 0.69141, 0, 0, 1.04602],
    88: [0, 0.69141, 0, 0, 0.71922],
    89: [0.18906, 0.69141, 0, 0, 0.83293],
    90: [0.12604, 0.69141, 0, 0, 0.60201],
    91: [0.24982, 0.74947, 0, 0, 0.27764],
    93: [0.24982, 0.74947, 0, 0, 0.27764],
    94: [0, 0.69141, 0, 0, 0.49965],
    97: [0, 0.47534, 0, 0, 0.50046],
    98: [0, 0.69141, 0, 0, 0.51315],
    99: [0, 0.47534, 0, 0, 0.38946],
    100: [0, 0.62119, 0, 0, 0.49857],
    101: [0, 0.47534, 0, 0, 0.40053],
    102: [0.18906, 0.69141, 0, 0, 0.32626],
    103: [0.18906, 0.47534, 0, 0, 0.5037],
    104: [0.18906, 0.69141, 0, 0, 0.52126],
    105: [0, 0.69141, 0, 0, 0.27899],
    106: [0, 0.69141, 0, 0, 0.28088],
    107: [0, 0.69141, 0, 0, 0.38946],
    108: [0, 0.69141, 0, 0, 0.27953],
    109: [0, 0.47534, 0, 0, 0.76676],
    110: [0, 0.47534, 0, 0, 0.52666],
    111: [0, 0.47534, 0, 0, 0.48885],
    112: [0.18906, 0.52396, 0, 0, 0.50046],
    113: [0.18906, 0.47534, 0, 0, 0.48912],
    114: [0, 0.47534, 0, 0, 0.38919],
    115: [0, 0.47534, 0, 0, 0.44266],
    116: [0, 0.62119, 0, 0, 0.33301],
    117: [0, 0.47534, 0, 0, 0.5172],
    118: [0, 0.52396, 0, 0, 0.5118],
    119: [0, 0.52396, 0, 0, 0.77351],
    120: [0.18906, 0.47534, 0, 0, 0.38865],
    121: [0.18906, 0.47534, 0, 0, 0.49884],
    122: [0.18906, 0.47534, 0, 0, 0.39054],
    160: [0, 0, 0, 0, 0.25],
    8216: [0, 0.69141, 0, 0, 0.21471],
    8217: [0, 0.69141, 0, 0, 0.21471],
    58112: [0, 0.62119, 0, 0, 0.49749],
    58113: [0, 0.62119, 0, 0, 0.4983],
    58114: [0.18906, 0.69141, 0, 0, 0.33328],
    58115: [0.18906, 0.69141, 0, 0, 0.32923],
    58116: [0.18906, 0.47534, 0, 0, 0.50343],
    58117: [0, 0.69141, 0, 0, 0.33301],
    58118: [0, 0.62119, 0, 0, 0.33409],
    58119: [0, 0.47534, 0, 0, 0.50073]
  },
  "Main-Bold": {
    32: [0, 0, 0, 0, 0.25],
    33: [0, 0.69444, 0, 0, 0.35],
    34: [0, 0.69444, 0, 0, 0.60278],
    35: [0.19444, 0.69444, 0, 0, 0.95833],
    36: [0.05556, 0.75, 0, 0, 0.575],
    37: [0.05556, 0.75, 0, 0, 0.95833],
    38: [0, 0.69444, 0, 0, 0.89444],
    39: [0, 0.69444, 0, 0, 0.31944],
    40: [0.25, 0.75, 0, 0, 0.44722],
    41: [0.25, 0.75, 0, 0, 0.44722],
    42: [0, 0.75, 0, 0, 0.575],
    43: [0.13333, 0.63333, 0, 0, 0.89444],
    44: [0.19444, 0.15556, 0, 0, 0.31944],
    45: [0, 0.44444, 0, 0, 0.38333],
    46: [0, 0.15556, 0, 0, 0.31944],
    47: [0.25, 0.75, 0, 0, 0.575],
    48: [0, 0.64444, 0, 0, 0.575],
    49: [0, 0.64444, 0, 0, 0.575],
    50: [0, 0.64444, 0, 0, 0.575],
    51: [0, 0.64444, 0, 0, 0.575],
    52: [0, 0.64444, 0, 0, 0.575],
    53: [0, 0.64444, 0, 0, 0.575],
    54: [0, 0.64444, 0, 0, 0.575],
    55: [0, 0.64444, 0, 0, 0.575],
    56: [0, 0.64444, 0, 0, 0.575],
    57: [0, 0.64444, 0, 0, 0.575],
    58: [0, 0.44444, 0, 0, 0.31944],
    59: [0.19444, 0.44444, 0, 0, 0.31944],
    60: [0.08556, 0.58556, 0, 0, 0.89444],
    61: [-0.10889, 0.39111, 0, 0, 0.89444],
    62: [0.08556, 0.58556, 0, 0, 0.89444],
    63: [0, 0.69444, 0, 0, 0.54305],
    64: [0, 0.69444, 0, 0, 0.89444],
    65: [0, 0.68611, 0, 0, 0.86944],
    66: [0, 0.68611, 0, 0, 0.81805],
    67: [0, 0.68611, 0, 0, 0.83055],
    68: [0, 0.68611, 0, 0, 0.88194],
    69: [0, 0.68611, 0, 0, 0.75555],
    70: [0, 0.68611, 0, 0, 0.72361],
    71: [0, 0.68611, 0, 0, 0.90416],
    72: [0, 0.68611, 0, 0, 0.9],
    73: [0, 0.68611, 0, 0, 0.43611],
    74: [0, 0.68611, 0, 0, 0.59444],
    75: [0, 0.68611, 0, 0, 0.90138],
    76: [0, 0.68611, 0, 0, 0.69166],
    77: [0, 0.68611, 0, 0, 1.09166],
    78: [0, 0.68611, 0, 0, 0.9],
    79: [0, 0.68611, 0, 0, 0.86388],
    80: [0, 0.68611, 0, 0, 0.78611],
    81: [0.19444, 0.68611, 0, 0, 0.86388],
    82: [0, 0.68611, 0, 0, 0.8625],
    83: [0, 0.68611, 0, 0, 0.63889],
    84: [0, 0.68611, 0, 0, 0.8],
    85: [0, 0.68611, 0, 0, 0.88472],
    86: [0, 0.68611, 0.01597, 0, 0.86944],
    87: [0, 0.68611, 0.01597, 0, 1.18888],
    88: [0, 0.68611, 0, 0, 0.86944],
    89: [0, 0.68611, 0.02875, 0, 0.86944],
    90: [0, 0.68611, 0, 0, 0.70277],
    91: [0.25, 0.75, 0, 0, 0.31944],
    92: [0.25, 0.75, 0, 0, 0.575],
    93: [0.25, 0.75, 0, 0, 0.31944],
    94: [0, 0.69444, 0, 0, 0.575],
    95: [0.31, 0.13444, 0.03194, 0, 0.575],
    97: [0, 0.44444, 0, 0, 0.55902],
    98: [0, 0.69444, 0, 0, 0.63889],
    99: [0, 0.44444, 0, 0, 0.51111],
    100: [0, 0.69444, 0, 0, 0.63889],
    101: [0, 0.44444, 0, 0, 0.52708],
    102: [0, 0.69444, 0.10903, 0, 0.35139],
    103: [0.19444, 0.44444, 0.01597, 0, 0.575],
    104: [0, 0.69444, 0, 0, 0.63889],
    105: [0, 0.69444, 0, 0, 0.31944],
    106: [0.19444, 0.69444, 0, 0, 0.35139],
    107: [0, 0.69444, 0, 0, 0.60694],
    108: [0, 0.69444, 0, 0, 0.31944],
    109: [0, 0.44444, 0, 0, 0.95833],
    110: [0, 0.44444, 0, 0, 0.63889],
    111: [0, 0.44444, 0, 0, 0.575],
    112: [0.19444, 0.44444, 0, 0, 0.63889],
    113: [0.19444, 0.44444, 0, 0, 0.60694],
    114: [0, 0.44444, 0, 0, 0.47361],
    115: [0, 0.44444, 0, 0, 0.45361],
    116: [0, 0.63492, 0, 0, 0.44722],
    117: [0, 0.44444, 0, 0, 0.63889],
    118: [0, 0.44444, 0.01597, 0, 0.60694],
    119: [0, 0.44444, 0.01597, 0, 0.83055],
    120: [0, 0.44444, 0, 0, 0.60694],
    121: [0.19444, 0.44444, 0.01597, 0, 0.60694],
    122: [0, 0.44444, 0, 0, 0.51111],
    123: [0.25, 0.75, 0, 0, 0.575],
    124: [0.25, 0.75, 0, 0, 0.31944],
    125: [0.25, 0.75, 0, 0, 0.575],
    126: [0.35, 0.34444, 0, 0, 0.575],
    160: [0, 0, 0, 0, 0.25],
    163: [0, 0.69444, 0, 0, 0.86853],
    168: [0, 0.69444, 0, 0, 0.575],
    172: [0, 0.44444, 0, 0, 0.76666],
    176: [0, 0.69444, 0, 0, 0.86944],
    177: [0.13333, 0.63333, 0, 0, 0.89444],
    184: [0.17014, 0, 0, 0, 0.51111],
    198: [0, 0.68611, 0, 0, 1.04166],
    215: [0.13333, 0.63333, 0, 0, 0.89444],
    216: [0.04861, 0.73472, 0, 0, 0.89444],
    223: [0, 0.69444, 0, 0, 0.59722],
    230: [0, 0.44444, 0, 0, 0.83055],
    247: [0.13333, 0.63333, 0, 0, 0.89444],
    248: [0.09722, 0.54167, 0, 0, 0.575],
    305: [0, 0.44444, 0, 0, 0.31944],
    338: [0, 0.68611, 0, 0, 1.16944],
    339: [0, 0.44444, 0, 0, 0.89444],
    567: [0.19444, 0.44444, 0, 0, 0.35139],
    710: [0, 0.69444, 0, 0, 0.575],
    711: [0, 0.63194, 0, 0, 0.575],
    713: [0, 0.59611, 0, 0, 0.575],
    714: [0, 0.69444, 0, 0, 0.575],
    715: [0, 0.69444, 0, 0, 0.575],
    728: [0, 0.69444, 0, 0, 0.575],
    729: [0, 0.69444, 0, 0, 0.31944],
    730: [0, 0.69444, 0, 0, 0.86944],
    732: [0, 0.69444, 0, 0, 0.575],
    733: [0, 0.69444, 0, 0, 0.575],
    915: [0, 0.68611, 0, 0, 0.69166],
    916: [0, 0.68611, 0, 0, 0.95833],
    920: [0, 0.68611, 0, 0, 0.89444],
    923: [0, 0.68611, 0, 0, 0.80555],
    926: [0, 0.68611, 0, 0, 0.76666],
    928: [0, 0.68611, 0, 0, 0.9],
    931: [0, 0.68611, 0, 0, 0.83055],
    933: [0, 0.68611, 0, 0, 0.89444],
    934: [0, 0.68611, 0, 0, 0.83055],
    936: [0, 0.68611, 0, 0, 0.89444],
    937: [0, 0.68611, 0, 0, 0.83055],
    8211: [0, 0.44444, 0.03194, 0, 0.575],
    8212: [0, 0.44444, 0.03194, 0, 1.14999],
    8216: [0, 0.69444, 0, 0, 0.31944],
    8217: [0, 0.69444, 0, 0, 0.31944],
    8220: [0, 0.69444, 0, 0, 0.60278],
    8221: [0, 0.69444, 0, 0, 0.60278],
    8224: [0.19444, 0.69444, 0, 0, 0.51111],
    8225: [0.19444, 0.69444, 0, 0, 0.51111],
    8242: [0, 0.55556, 0, 0, 0.34444],
    8407: [0, 0.72444, 0.15486, 0, 0.575],
    8463: [0, 0.69444, 0, 0, 0.66759],
    8465: [0, 0.69444, 0, 0, 0.83055],
    8467: [0, 0.69444, 0, 0, 0.47361],
    8472: [0.19444, 0.44444, 0, 0, 0.74027],
    8476: [0, 0.69444, 0, 0, 0.83055],
    8501: [0, 0.69444, 0, 0, 0.70277],
    8592: [-0.10889, 0.39111, 0, 0, 1.14999],
    8593: [0.19444, 0.69444, 0, 0, 0.575],
    8594: [-0.10889, 0.39111, 0, 0, 1.14999],
    8595: [0.19444, 0.69444, 0, 0, 0.575],
    8596: [-0.10889, 0.39111, 0, 0, 1.14999],
    8597: [0.25, 0.75, 0, 0, 0.575],
    8598: [0.19444, 0.69444, 0, 0, 1.14999],
    8599: [0.19444, 0.69444, 0, 0, 1.14999],
    8600: [0.19444, 0.69444, 0, 0, 1.14999],
    8601: [0.19444, 0.69444, 0, 0, 1.14999],
    8636: [-0.10889, 0.39111, 0, 0, 1.14999],
    8637: [-0.10889, 0.39111, 0, 0, 1.14999],
    8640: [-0.10889, 0.39111, 0, 0, 1.14999],
    8641: [-0.10889, 0.39111, 0, 0, 1.14999],
    8656: [-0.10889, 0.39111, 0, 0, 1.14999],
    8657: [0.19444, 0.69444, 0, 0, 0.70277],
    8658: [-0.10889, 0.39111, 0, 0, 1.14999],
    8659: [0.19444, 0.69444, 0, 0, 0.70277],
    8660: [-0.10889, 0.39111, 0, 0, 1.14999],
    8661: [0.25, 0.75, 0, 0, 0.70277],
    8704: [0, 0.69444, 0, 0, 0.63889],
    8706: [0, 0.69444, 0.06389, 0, 0.62847],
    8707: [0, 0.69444, 0, 0, 0.63889],
    8709: [0.05556, 0.75, 0, 0, 0.575],
    8711: [0, 0.68611, 0, 0, 0.95833],
    8712: [0.08556, 0.58556, 0, 0, 0.76666],
    8715: [0.08556, 0.58556, 0, 0, 0.76666],
    8722: [0.13333, 0.63333, 0, 0, 0.89444],
    8723: [0.13333, 0.63333, 0, 0, 0.89444],
    8725: [0.25, 0.75, 0, 0, 0.575],
    8726: [0.25, 0.75, 0, 0, 0.575],
    8727: [-0.02778, 0.47222, 0, 0, 0.575],
    8728: [-0.02639, 0.47361, 0, 0, 0.575],
    8729: [-0.02639, 0.47361, 0, 0, 0.575],
    8730: [0.18, 0.82, 0, 0, 0.95833],
    8733: [0, 0.44444, 0, 0, 0.89444],
    8734: [0, 0.44444, 0, 0, 1.14999],
    8736: [0, 0.69224, 0, 0, 0.72222],
    8739: [0.25, 0.75, 0, 0, 0.31944],
    8741: [0.25, 0.75, 0, 0, 0.575],
    8743: [0, 0.55556, 0, 0, 0.76666],
    8744: [0, 0.55556, 0, 0, 0.76666],
    8745: [0, 0.55556, 0, 0, 0.76666],
    8746: [0, 0.55556, 0, 0, 0.76666],
    8747: [0.19444, 0.69444, 0.12778, 0, 0.56875],
    8764: [-0.10889, 0.39111, 0, 0, 0.89444],
    8768: [0.19444, 0.69444, 0, 0, 0.31944],
    8771: [222e-5, 0.50222, 0, 0, 0.89444],
    8773: [0.027, 0.638, 0, 0, 0.894],
    8776: [0.02444, 0.52444, 0, 0, 0.89444],
    8781: [222e-5, 0.50222, 0, 0, 0.89444],
    8801: [222e-5, 0.50222, 0, 0, 0.89444],
    8804: [0.19667, 0.69667, 0, 0, 0.89444],
    8805: [0.19667, 0.69667, 0, 0, 0.89444],
    8810: [0.08556, 0.58556, 0, 0, 1.14999],
    8811: [0.08556, 0.58556, 0, 0, 1.14999],
    8826: [0.08556, 0.58556, 0, 0, 0.89444],
    8827: [0.08556, 0.58556, 0, 0, 0.89444],
    8834: [0.08556, 0.58556, 0, 0, 0.89444],
    8835: [0.08556, 0.58556, 0, 0, 0.89444],
    8838: [0.19667, 0.69667, 0, 0, 0.89444],
    8839: [0.19667, 0.69667, 0, 0, 0.89444],
    8846: [0, 0.55556, 0, 0, 0.76666],
    8849: [0.19667, 0.69667, 0, 0, 0.89444],
    8850: [0.19667, 0.69667, 0, 0, 0.89444],
    8851: [0, 0.55556, 0, 0, 0.76666],
    8852: [0, 0.55556, 0, 0, 0.76666],
    8853: [0.13333, 0.63333, 0, 0, 0.89444],
    8854: [0.13333, 0.63333, 0, 0, 0.89444],
    8855: [0.13333, 0.63333, 0, 0, 0.89444],
    8856: [0.13333, 0.63333, 0, 0, 0.89444],
    8857: [0.13333, 0.63333, 0, 0, 0.89444],
    8866: [0, 0.69444, 0, 0, 0.70277],
    8867: [0, 0.69444, 0, 0, 0.70277],
    8868: [0, 0.69444, 0, 0, 0.89444],
    8869: [0, 0.69444, 0, 0, 0.89444],
    8900: [-0.02639, 0.47361, 0, 0, 0.575],
    8901: [-0.02639, 0.47361, 0, 0, 0.31944],
    8902: [-0.02778, 0.47222, 0, 0, 0.575],
    8968: [0.25, 0.75, 0, 0, 0.51111],
    8969: [0.25, 0.75, 0, 0, 0.51111],
    8970: [0.25, 0.75, 0, 0, 0.51111],
    8971: [0.25, 0.75, 0, 0, 0.51111],
    8994: [-0.13889, 0.36111, 0, 0, 1.14999],
    8995: [-0.13889, 0.36111, 0, 0, 1.14999],
    9651: [0.19444, 0.69444, 0, 0, 1.02222],
    9657: [-0.02778, 0.47222, 0, 0, 0.575],
    9661: [0.19444, 0.69444, 0, 0, 1.02222],
    9667: [-0.02778, 0.47222, 0, 0, 0.575],
    9711: [0.19444, 0.69444, 0, 0, 1.14999],
    9824: [0.12963, 0.69444, 0, 0, 0.89444],
    9825: [0.12963, 0.69444, 0, 0, 0.89444],
    9826: [0.12963, 0.69444, 0, 0, 0.89444],
    9827: [0.12963, 0.69444, 0, 0, 0.89444],
    9837: [0, 0.75, 0, 0, 0.44722],
    9838: [0.19444, 0.69444, 0, 0, 0.44722],
    9839: [0.19444, 0.69444, 0, 0, 0.44722],
    10216: [0.25, 0.75, 0, 0, 0.44722],
    10217: [0.25, 0.75, 0, 0, 0.44722],
    10815: [0, 0.68611, 0, 0, 0.9],
    10927: [0.19667, 0.69667, 0, 0, 0.89444],
    10928: [0.19667, 0.69667, 0, 0, 0.89444],
    57376: [0.19444, 0.69444, 0, 0, 0]
  },
  "Main-BoldItalic": {
    32: [0, 0, 0, 0, 0.25],
    33: [0, 0.69444, 0.11417, 0, 0.38611],
    34: [0, 0.69444, 0.07939, 0, 0.62055],
    35: [0.19444, 0.69444, 0.06833, 0, 0.94444],
    37: [0.05556, 0.75, 0.12861, 0, 0.94444],
    38: [0, 0.69444, 0.08528, 0, 0.88555],
    39: [0, 0.69444, 0.12945, 0, 0.35555],
    40: [0.25, 0.75, 0.15806, 0, 0.47333],
    41: [0.25, 0.75, 0.03306, 0, 0.47333],
    42: [0, 0.75, 0.14333, 0, 0.59111],
    43: [0.10333, 0.60333, 0.03306, 0, 0.88555],
    44: [0.19444, 0.14722, 0, 0, 0.35555],
    45: [0, 0.44444, 0.02611, 0, 0.41444],
    46: [0, 0.14722, 0, 0, 0.35555],
    47: [0.25, 0.75, 0.15806, 0, 0.59111],
    48: [0, 0.64444, 0.13167, 0, 0.59111],
    49: [0, 0.64444, 0.13167, 0, 0.59111],
    50: [0, 0.64444, 0.13167, 0, 0.59111],
    51: [0, 0.64444, 0.13167, 0, 0.59111],
    52: [0.19444, 0.64444, 0.13167, 0, 0.59111],
    53: [0, 0.64444, 0.13167, 0, 0.59111],
    54: [0, 0.64444, 0.13167, 0, 0.59111],
    55: [0.19444, 0.64444, 0.13167, 0, 0.59111],
    56: [0, 0.64444, 0.13167, 0, 0.59111],
    57: [0, 0.64444, 0.13167, 0, 0.59111],
    58: [0, 0.44444, 0.06695, 0, 0.35555],
    59: [0.19444, 0.44444, 0.06695, 0, 0.35555],
    61: [-0.10889, 0.39111, 0.06833, 0, 0.88555],
    63: [0, 0.69444, 0.11472, 0, 0.59111],
    64: [0, 0.69444, 0.09208, 0, 0.88555],
    65: [0, 0.68611, 0, 0, 0.86555],
    66: [0, 0.68611, 0.0992, 0, 0.81666],
    67: [0, 0.68611, 0.14208, 0, 0.82666],
    68: [0, 0.68611, 0.09062, 0, 0.87555],
    69: [0, 0.68611, 0.11431, 0, 0.75666],
    70: [0, 0.68611, 0.12903, 0, 0.72722],
    71: [0, 0.68611, 0.07347, 0, 0.89527],
    72: [0, 0.68611, 0.17208, 0, 0.8961],
    73: [0, 0.68611, 0.15681, 0, 0.47166],
    74: [0, 0.68611, 0.145, 0, 0.61055],
    75: [0, 0.68611, 0.14208, 0, 0.89499],
    76: [0, 0.68611, 0, 0, 0.69777],
    77: [0, 0.68611, 0.17208, 0, 1.07277],
    78: [0, 0.68611, 0.17208, 0, 0.8961],
    79: [0, 0.68611, 0.09062, 0, 0.85499],
    80: [0, 0.68611, 0.0992, 0, 0.78721],
    81: [0.19444, 0.68611, 0.09062, 0, 0.85499],
    82: [0, 0.68611, 0.02559, 0, 0.85944],
    83: [0, 0.68611, 0.11264, 0, 0.64999],
    84: [0, 0.68611, 0.12903, 0, 0.7961],
    85: [0, 0.68611, 0.17208, 0, 0.88083],
    86: [0, 0.68611, 0.18625, 0, 0.86555],
    87: [0, 0.68611, 0.18625, 0, 1.15999],
    88: [0, 0.68611, 0.15681, 0, 0.86555],
    89: [0, 0.68611, 0.19803, 0, 0.86555],
    90: [0, 0.68611, 0.14208, 0, 0.70888],
    91: [0.25, 0.75, 0.1875, 0, 0.35611],
    93: [0.25, 0.75, 0.09972, 0, 0.35611],
    94: [0, 0.69444, 0.06709, 0, 0.59111],
    95: [0.31, 0.13444, 0.09811, 0, 0.59111],
    97: [0, 0.44444, 0.09426, 0, 0.59111],
    98: [0, 0.69444, 0.07861, 0, 0.53222],
    99: [0, 0.44444, 0.05222, 0, 0.53222],
    100: [0, 0.69444, 0.10861, 0, 0.59111],
    101: [0, 0.44444, 0.085, 0, 0.53222],
    102: [0.19444, 0.69444, 0.21778, 0, 0.4],
    103: [0.19444, 0.44444, 0.105, 0, 0.53222],
    104: [0, 0.69444, 0.09426, 0, 0.59111],
    105: [0, 0.69326, 0.11387, 0, 0.35555],
    106: [0.19444, 0.69326, 0.1672, 0, 0.35555],
    107: [0, 0.69444, 0.11111, 0, 0.53222],
    108: [0, 0.69444, 0.10861, 0, 0.29666],
    109: [0, 0.44444, 0.09426, 0, 0.94444],
    110: [0, 0.44444, 0.09426, 0, 0.64999],
    111: [0, 0.44444, 0.07861, 0, 0.59111],
    112: [0.19444, 0.44444, 0.07861, 0, 0.59111],
    113: [0.19444, 0.44444, 0.105, 0, 0.53222],
    114: [0, 0.44444, 0.11111, 0, 0.50167],
    115: [0, 0.44444, 0.08167, 0, 0.48694],
    116: [0, 0.63492, 0.09639, 0, 0.385],
    117: [0, 0.44444, 0.09426, 0, 0.62055],
    118: [0, 0.44444, 0.11111, 0, 0.53222],
    119: [0, 0.44444, 0.11111, 0, 0.76777],
    120: [0, 0.44444, 0.12583, 0, 0.56055],
    121: [0.19444, 0.44444, 0.105, 0, 0.56166],
    122: [0, 0.44444, 0.13889, 0, 0.49055],
    126: [0.35, 0.34444, 0.11472, 0, 0.59111],
    160: [0, 0, 0, 0, 0.25],
    168: [0, 0.69444, 0.11473, 0, 0.59111],
    176: [0, 0.69444, 0, 0, 0.94888],
    184: [0.17014, 0, 0, 0, 0.53222],
    198: [0, 0.68611, 0.11431, 0, 1.02277],
    216: [0.04861, 0.73472, 0.09062, 0, 0.88555],
    223: [0.19444, 0.69444, 0.09736, 0, 0.665],
    230: [0, 0.44444, 0.085, 0, 0.82666],
    248: [0.09722, 0.54167, 0.09458, 0, 0.59111],
    305: [0, 0.44444, 0.09426, 0, 0.35555],
    338: [0, 0.68611, 0.11431, 0, 1.14054],
    339: [0, 0.44444, 0.085, 0, 0.82666],
    567: [0.19444, 0.44444, 0.04611, 0, 0.385],
    710: [0, 0.69444, 0.06709, 0, 0.59111],
    711: [0, 0.63194, 0.08271, 0, 0.59111],
    713: [0, 0.59444, 0.10444, 0, 0.59111],
    714: [0, 0.69444, 0.08528, 0, 0.59111],
    715: [0, 0.69444, 0, 0, 0.59111],
    728: [0, 0.69444, 0.10333, 0, 0.59111],
    729: [0, 0.69444, 0.12945, 0, 0.35555],
    730: [0, 0.69444, 0, 0, 0.94888],
    732: [0, 0.69444, 0.11472, 0, 0.59111],
    733: [0, 0.69444, 0.11472, 0, 0.59111],
    915: [0, 0.68611, 0.12903, 0, 0.69777],
    916: [0, 0.68611, 0, 0, 0.94444],
    920: [0, 0.68611, 0.09062, 0, 0.88555],
    923: [0, 0.68611, 0, 0, 0.80666],
    926: [0, 0.68611, 0.15092, 0, 0.76777],
    928: [0, 0.68611, 0.17208, 0, 0.8961],
    931: [0, 0.68611, 0.11431, 0, 0.82666],
    933: [0, 0.68611, 0.10778, 0, 0.88555],
    934: [0, 0.68611, 0.05632, 0, 0.82666],
    936: [0, 0.68611, 0.10778, 0, 0.88555],
    937: [0, 0.68611, 0.0992, 0, 0.82666],
    8211: [0, 0.44444, 0.09811, 0, 0.59111],
    8212: [0, 0.44444, 0.09811, 0, 1.18221],
    8216: [0, 0.69444, 0.12945, 0, 0.35555],
    8217: [0, 0.69444, 0.12945, 0, 0.35555],
    8220: [0, 0.69444, 0.16772, 0, 0.62055],
    8221: [0, 0.69444, 0.07939, 0, 0.62055]
  },
  "Main-Italic": {
    32: [0, 0, 0, 0, 0.25],
    33: [0, 0.69444, 0.12417, 0, 0.30667],
    34: [0, 0.69444, 0.06961, 0, 0.51444],
    35: [0.19444, 0.69444, 0.06616, 0, 0.81777],
    37: [0.05556, 0.75, 0.13639, 0, 0.81777],
    38: [0, 0.69444, 0.09694, 0, 0.76666],
    39: [0, 0.69444, 0.12417, 0, 0.30667],
    40: [0.25, 0.75, 0.16194, 0, 0.40889],
    41: [0.25, 0.75, 0.03694, 0, 0.40889],
    42: [0, 0.75, 0.14917, 0, 0.51111],
    43: [0.05667, 0.56167, 0.03694, 0, 0.76666],
    44: [0.19444, 0.10556, 0, 0, 0.30667],
    45: [0, 0.43056, 0.02826, 0, 0.35778],
    46: [0, 0.10556, 0, 0, 0.30667],
    47: [0.25, 0.75, 0.16194, 0, 0.51111],
    48: [0, 0.64444, 0.13556, 0, 0.51111],
    49: [0, 0.64444, 0.13556, 0, 0.51111],
    50: [0, 0.64444, 0.13556, 0, 0.51111],
    51: [0, 0.64444, 0.13556, 0, 0.51111],
    52: [0.19444, 0.64444, 0.13556, 0, 0.51111],
    53: [0, 0.64444, 0.13556, 0, 0.51111],
    54: [0, 0.64444, 0.13556, 0, 0.51111],
    55: [0.19444, 0.64444, 0.13556, 0, 0.51111],
    56: [0, 0.64444, 0.13556, 0, 0.51111],
    57: [0, 0.64444, 0.13556, 0, 0.51111],
    58: [0, 0.43056, 0.0582, 0, 0.30667],
    59: [0.19444, 0.43056, 0.0582, 0, 0.30667],
    61: [-0.13313, 0.36687, 0.06616, 0, 0.76666],
    63: [0, 0.69444, 0.1225, 0, 0.51111],
    64: [0, 0.69444, 0.09597, 0, 0.76666],
    65: [0, 0.68333, 0, 0, 0.74333],
    66: [0, 0.68333, 0.10257, 0, 0.70389],
    67: [0, 0.68333, 0.14528, 0, 0.71555],
    68: [0, 0.68333, 0.09403, 0, 0.755],
    69: [0, 0.68333, 0.12028, 0, 0.67833],
    70: [0, 0.68333, 0.13305, 0, 0.65277],
    71: [0, 0.68333, 0.08722, 0, 0.77361],
    72: [0, 0.68333, 0.16389, 0, 0.74333],
    73: [0, 0.68333, 0.15806, 0, 0.38555],
    74: [0, 0.68333, 0.14028, 0, 0.525],
    75: [0, 0.68333, 0.14528, 0, 0.76888],
    76: [0, 0.68333, 0, 0, 0.62722],
    77: [0, 0.68333, 0.16389, 0, 0.89666],
    78: [0, 0.68333, 0.16389, 0, 0.74333],
    79: [0, 0.68333, 0.09403, 0, 0.76666],
    80: [0, 0.68333, 0.10257, 0, 0.67833],
    81: [0.19444, 0.68333, 0.09403, 0, 0.76666],
    82: [0, 0.68333, 0.03868, 0, 0.72944],
    83: [0, 0.68333, 0.11972, 0, 0.56222],
    84: [0, 0.68333, 0.13305, 0, 0.71555],
    85: [0, 0.68333, 0.16389, 0, 0.74333],
    86: [0, 0.68333, 0.18361, 0, 0.74333],
    87: [0, 0.68333, 0.18361, 0, 0.99888],
    88: [0, 0.68333, 0.15806, 0, 0.74333],
    89: [0, 0.68333, 0.19383, 0, 0.74333],
    90: [0, 0.68333, 0.14528, 0, 0.61333],
    91: [0.25, 0.75, 0.1875, 0, 0.30667],
    93: [0.25, 0.75, 0.10528, 0, 0.30667],
    94: [0, 0.69444, 0.06646, 0, 0.51111],
    95: [0.31, 0.12056, 0.09208, 0, 0.51111],
    97: [0, 0.43056, 0.07671, 0, 0.51111],
    98: [0, 0.69444, 0.06312, 0, 0.46],
    99: [0, 0.43056, 0.05653, 0, 0.46],
    100: [0, 0.69444, 0.10333, 0, 0.51111],
    101: [0, 0.43056, 0.07514, 0, 0.46],
    102: [0.19444, 0.69444, 0.21194, 0, 0.30667],
    103: [0.19444, 0.43056, 0.08847, 0, 0.46],
    104: [0, 0.69444, 0.07671, 0, 0.51111],
    105: [0, 0.65536, 0.1019, 0, 0.30667],
    106: [0.19444, 0.65536, 0.14467, 0, 0.30667],
    107: [0, 0.69444, 0.10764, 0, 0.46],
    108: [0, 0.69444, 0.10333, 0, 0.25555],
    109: [0, 0.43056, 0.07671, 0, 0.81777],
    110: [0, 0.43056, 0.07671, 0, 0.56222],
    111: [0, 0.43056, 0.06312, 0, 0.51111],
    112: [0.19444, 0.43056, 0.06312, 0, 0.51111],
    113: [0.19444, 0.43056, 0.08847, 0, 0.46],
    114: [0, 0.43056, 0.10764, 0, 0.42166],
    115: [0, 0.43056, 0.08208, 0, 0.40889],
    116: [0, 0.61508, 0.09486, 0, 0.33222],
    117: [0, 0.43056, 0.07671, 0, 0.53666],
    118: [0, 0.43056, 0.10764, 0, 0.46],
    119: [0, 0.43056, 0.10764, 0, 0.66444],
    120: [0, 0.43056, 0.12042, 0, 0.46389],
    121: [0.19444, 0.43056, 0.08847, 0, 0.48555],
    122: [0, 0.43056, 0.12292, 0, 0.40889],
    126: [0.35, 0.31786, 0.11585, 0, 0.51111],
    160: [0, 0, 0, 0, 0.25],
    168: [0, 0.66786, 0.10474, 0, 0.51111],
    176: [0, 0.69444, 0, 0, 0.83129],
    184: [0.17014, 0, 0, 0, 0.46],
    198: [0, 0.68333, 0.12028, 0, 0.88277],
    216: [0.04861, 0.73194, 0.09403, 0, 0.76666],
    223: [0.19444, 0.69444, 0.10514, 0, 0.53666],
    230: [0, 0.43056, 0.07514, 0, 0.71555],
    248: [0.09722, 0.52778, 0.09194, 0, 0.51111],
    338: [0, 0.68333, 0.12028, 0, 0.98499],
    339: [0, 0.43056, 0.07514, 0, 0.71555],
    710: [0, 0.69444, 0.06646, 0, 0.51111],
    711: [0, 0.62847, 0.08295, 0, 0.51111],
    713: [0, 0.56167, 0.10333, 0, 0.51111],
    714: [0, 0.69444, 0.09694, 0, 0.51111],
    715: [0, 0.69444, 0, 0, 0.51111],
    728: [0, 0.69444, 0.10806, 0, 0.51111],
    729: [0, 0.66786, 0.11752, 0, 0.30667],
    730: [0, 0.69444, 0, 0, 0.83129],
    732: [0, 0.66786, 0.11585, 0, 0.51111],
    733: [0, 0.69444, 0.1225, 0, 0.51111],
    915: [0, 0.68333, 0.13305, 0, 0.62722],
    916: [0, 0.68333, 0, 0, 0.81777],
    920: [0, 0.68333, 0.09403, 0, 0.76666],
    923: [0, 0.68333, 0, 0, 0.69222],
    926: [0, 0.68333, 0.15294, 0, 0.66444],
    928: [0, 0.68333, 0.16389, 0, 0.74333],
    931: [0, 0.68333, 0.12028, 0, 0.71555],
    933: [0, 0.68333, 0.11111, 0, 0.76666],
    934: [0, 0.68333, 0.05986, 0, 0.71555],
    936: [0, 0.68333, 0.11111, 0, 0.76666],
    937: [0, 0.68333, 0.10257, 0, 0.71555],
    8211: [0, 0.43056, 0.09208, 0, 0.51111],
    8212: [0, 0.43056, 0.09208, 0, 1.02222],
    8216: [0, 0.69444, 0.12417, 0, 0.30667],
    8217: [0, 0.69444, 0.12417, 0, 0.30667],
    8220: [0, 0.69444, 0.1685, 0, 0.51444],
    8221: [0, 0.69444, 0.06961, 0, 0.51444],
    8463: [0, 0.68889, 0, 0, 0.54028]
  },
  "Main-Regular": {
    32: [0, 0, 0, 0, 0.25],
    33: [0, 0.69444, 0, 0, 0.27778],
    34: [0, 0.69444, 0, 0, 0.5],
    35: [0.19444, 0.69444, 0, 0, 0.83334],
    36: [0.05556, 0.75, 0, 0, 0.5],
    37: [0.05556, 0.75, 0, 0, 0.83334],
    38: [0, 0.69444, 0, 0, 0.77778],
    39: [0, 0.69444, 0, 0, 0.27778],
    40: [0.25, 0.75, 0, 0, 0.38889],
    41: [0.25, 0.75, 0, 0, 0.38889],
    42: [0, 0.75, 0, 0, 0.5],
    43: [0.08333, 0.58333, 0, 0, 0.77778],
    44: [0.19444, 0.10556, 0, 0, 0.27778],
    45: [0, 0.43056, 0, 0, 0.33333],
    46: [0, 0.10556, 0, 0, 0.27778],
    47: [0.25, 0.75, 0, 0, 0.5],
    48: [0, 0.64444, 0, 0, 0.5],
    49: [0, 0.64444, 0, 0, 0.5],
    50: [0, 0.64444, 0, 0, 0.5],
    51: [0, 0.64444, 0, 0, 0.5],
    52: [0, 0.64444, 0, 0, 0.5],
    53: [0, 0.64444, 0, 0, 0.5],
    54: [0, 0.64444, 0, 0, 0.5],
    55: [0, 0.64444, 0, 0, 0.5],
    56: [0, 0.64444, 0, 0, 0.5],
    57: [0, 0.64444, 0, 0, 0.5],
    58: [0, 0.43056, 0, 0, 0.27778],
    59: [0.19444, 0.43056, 0, 0, 0.27778],
    60: [0.0391, 0.5391, 0, 0, 0.77778],
    61: [-0.13313, 0.36687, 0, 0, 0.77778],
    62: [0.0391, 0.5391, 0, 0, 0.77778],
    63: [0, 0.69444, 0, 0, 0.47222],
    64: [0, 0.69444, 0, 0, 0.77778],
    65: [0, 0.68333, 0, 0, 0.75],
    66: [0, 0.68333, 0, 0, 0.70834],
    67: [0, 0.68333, 0, 0, 0.72222],
    68: [0, 0.68333, 0, 0, 0.76389],
    69: [0, 0.68333, 0, 0, 0.68056],
    70: [0, 0.68333, 0, 0, 0.65278],
    71: [0, 0.68333, 0, 0, 0.78472],
    72: [0, 0.68333, 0, 0, 0.75],
    73: [0, 0.68333, 0, 0, 0.36111],
    74: [0, 0.68333, 0, 0, 0.51389],
    75: [0, 0.68333, 0, 0, 0.77778],
    76: [0, 0.68333, 0, 0, 0.625],
    77: [0, 0.68333, 0, 0, 0.91667],
    78: [0, 0.68333, 0, 0, 0.75],
    79: [0, 0.68333, 0, 0, 0.77778],
    80: [0, 0.68333, 0, 0, 0.68056],
    81: [0.19444, 0.68333, 0, 0, 0.77778],
    82: [0, 0.68333, 0, 0, 0.73611],
    83: [0, 0.68333, 0, 0, 0.55556],
    84: [0, 0.68333, 0, 0, 0.72222],
    85: [0, 0.68333, 0, 0, 0.75],
    86: [0, 0.68333, 0.01389, 0, 0.75],
    87: [0, 0.68333, 0.01389, 0, 1.02778],
    88: [0, 0.68333, 0, 0, 0.75],
    89: [0, 0.68333, 0.025, 0, 0.75],
    90: [0, 0.68333, 0, 0, 0.61111],
    91: [0.25, 0.75, 0, 0, 0.27778],
    92: [0.25, 0.75, 0, 0, 0.5],
    93: [0.25, 0.75, 0, 0, 0.27778],
    94: [0, 0.69444, 0, 0, 0.5],
    95: [0.31, 0.12056, 0.02778, 0, 0.5],
    97: [0, 0.43056, 0, 0, 0.5],
    98: [0, 0.69444, 0, 0, 0.55556],
    99: [0, 0.43056, 0, 0, 0.44445],
    100: [0, 0.69444, 0, 0, 0.55556],
    101: [0, 0.43056, 0, 0, 0.44445],
    102: [0, 0.69444, 0.07778, 0, 0.30556],
    103: [0.19444, 0.43056, 0.01389, 0, 0.5],
    104: [0, 0.69444, 0, 0, 0.55556],
    105: [0, 0.66786, 0, 0, 0.27778],
    106: [0.19444, 0.66786, 0, 0, 0.30556],
    107: [0, 0.69444, 0, 0, 0.52778],
    108: [0, 0.69444, 0, 0, 0.27778],
    109: [0, 0.43056, 0, 0, 0.83334],
    110: [0, 0.43056, 0, 0, 0.55556],
    111: [0, 0.43056, 0, 0, 0.5],
    112: [0.19444, 0.43056, 0, 0, 0.55556],
    113: [0.19444, 0.43056, 0, 0, 0.52778],
    114: [0, 0.43056, 0, 0, 0.39167],
    115: [0, 0.43056, 0, 0, 0.39445],
    116: [0, 0.61508, 0, 0, 0.38889],
    117: [0, 0.43056, 0, 0, 0.55556],
    118: [0, 0.43056, 0.01389, 0, 0.52778],
    119: [0, 0.43056, 0.01389, 0, 0.72222],
    120: [0, 0.43056, 0, 0, 0.52778],
    121: [0.19444, 0.43056, 0.01389, 0, 0.52778],
    122: [0, 0.43056, 0, 0, 0.44445],
    123: [0.25, 0.75, 0, 0, 0.5],
    124: [0.25, 0.75, 0, 0, 0.27778],
    125: [0.25, 0.75, 0, 0, 0.5],
    126: [0.35, 0.31786, 0, 0, 0.5],
    160: [0, 0, 0, 0, 0.25],
    163: [0, 0.69444, 0, 0, 0.76909],
    167: [0.19444, 0.69444, 0, 0, 0.44445],
    168: [0, 0.66786, 0, 0, 0.5],
    172: [0, 0.43056, 0, 0, 0.66667],
    176: [0, 0.69444, 0, 0, 0.75],
    177: [0.08333, 0.58333, 0, 0, 0.77778],
    182: [0.19444, 0.69444, 0, 0, 0.61111],
    184: [0.17014, 0, 0, 0, 0.44445],
    198: [0, 0.68333, 0, 0, 0.90278],
    215: [0.08333, 0.58333, 0, 0, 0.77778],
    216: [0.04861, 0.73194, 0, 0, 0.77778],
    223: [0, 0.69444, 0, 0, 0.5],
    230: [0, 0.43056, 0, 0, 0.72222],
    247: [0.08333, 0.58333, 0, 0, 0.77778],
    248: [0.09722, 0.52778, 0, 0, 0.5],
    305: [0, 0.43056, 0, 0, 0.27778],
    338: [0, 0.68333, 0, 0, 1.01389],
    339: [0, 0.43056, 0, 0, 0.77778],
    567: [0.19444, 0.43056, 0, 0, 0.30556],
    710: [0, 0.69444, 0, 0, 0.5],
    711: [0, 0.62847, 0, 0, 0.5],
    713: [0, 0.56778, 0, 0, 0.5],
    714: [0, 0.69444, 0, 0, 0.5],
    715: [0, 0.69444, 0, 0, 0.5],
    728: [0, 0.69444, 0, 0, 0.5],
    729: [0, 0.66786, 0, 0, 0.27778],
    730: [0, 0.69444, 0, 0, 0.75],
    732: [0, 0.66786, 0, 0, 0.5],
    733: [0, 0.69444, 0, 0, 0.5],
    915: [0, 0.68333, 0, 0, 0.625],
    916: [0, 0.68333, 0, 0, 0.83334],
    920: [0, 0.68333, 0, 0, 0.77778],
    923: [0, 0.68333, 0, 0, 0.69445],
    926: [0, 0.68333, 0, 0, 0.66667],
    928: [0, 0.68333, 0, 0, 0.75],
    931: [0, 0.68333, 0, 0, 0.72222],
    933: [0, 0.68333, 0, 0, 0.77778],
    934: [0, 0.68333, 0, 0, 0.72222],
    936: [0, 0.68333, 0, 0, 0.77778],
    937: [0, 0.68333, 0, 0, 0.72222],
    8211: [0, 0.43056, 0.02778, 0, 0.5],
    8212: [0, 0.43056, 0.02778, 0, 1],
    8216: [0, 0.69444, 0, 0, 0.27778],
    8217: [0, 0.69444, 0, 0, 0.27778],
    8220: [0, 0.69444, 0, 0, 0.5],
    8221: [0, 0.69444, 0, 0, 0.5],
    8224: [0.19444, 0.69444, 0, 0, 0.44445],
    8225: [0.19444, 0.69444, 0, 0, 0.44445],
    8230: [0, 0.123, 0, 0, 1.172],
    8242: [0, 0.55556, 0, 0, 0.275],
    8407: [0, 0.71444, 0.15382, 0, 0.5],
    8463: [0, 0.68889, 0, 0, 0.54028],
    8465: [0, 0.69444, 0, 0, 0.72222],
    8467: [0, 0.69444, 0, 0.11111, 0.41667],
    8472: [0.19444, 0.43056, 0, 0.11111, 0.63646],
    8476: [0, 0.69444, 0, 0, 0.72222],
    8501: [0, 0.69444, 0, 0, 0.61111],
    8592: [-0.13313, 0.36687, 0, 0, 1],
    8593: [0.19444, 0.69444, 0, 0, 0.5],
    8594: [-0.13313, 0.36687, 0, 0, 1],
    8595: [0.19444, 0.69444, 0, 0, 0.5],
    8596: [-0.13313, 0.36687, 0, 0, 1],
    8597: [0.25, 0.75, 0, 0, 0.5],
    8598: [0.19444, 0.69444, 0, 0, 1],
    8599: [0.19444, 0.69444, 0, 0, 1],
    8600: [0.19444, 0.69444, 0, 0, 1],
    8601: [0.19444, 0.69444, 0, 0, 1],
    8614: [0.011, 0.511, 0, 0, 1],
    8617: [0.011, 0.511, 0, 0, 1.126],
    8618: [0.011, 0.511, 0, 0, 1.126],
    8636: [-0.13313, 0.36687, 0, 0, 1],
    8637: [-0.13313, 0.36687, 0, 0, 1],
    8640: [-0.13313, 0.36687, 0, 0, 1],
    8641: [-0.13313, 0.36687, 0, 0, 1],
    8652: [0.011, 0.671, 0, 0, 1],
    8656: [-0.13313, 0.36687, 0, 0, 1],
    8657: [0.19444, 0.69444, 0, 0, 0.61111],
    8658: [-0.13313, 0.36687, 0, 0, 1],
    8659: [0.19444, 0.69444, 0, 0, 0.61111],
    8660: [-0.13313, 0.36687, 0, 0, 1],
    8661: [0.25, 0.75, 0, 0, 0.61111],
    8704: [0, 0.69444, 0, 0, 0.55556],
    8706: [0, 0.69444, 0.05556, 0.08334, 0.5309],
    8707: [0, 0.69444, 0, 0, 0.55556],
    8709: [0.05556, 0.75, 0, 0, 0.5],
    8711: [0, 0.68333, 0, 0, 0.83334],
    8712: [0.0391, 0.5391, 0, 0, 0.66667],
    8715: [0.0391, 0.5391, 0, 0, 0.66667],
    8722: [0.08333, 0.58333, 0, 0, 0.77778],
    8723: [0.08333, 0.58333, 0, 0, 0.77778],
    8725: [0.25, 0.75, 0, 0, 0.5],
    8726: [0.25, 0.75, 0, 0, 0.5],
    8727: [-0.03472, 0.46528, 0, 0, 0.5],
    8728: [-0.05555, 0.44445, 0, 0, 0.5],
    8729: [-0.05555, 0.44445, 0, 0, 0.5],
    8730: [0.2, 0.8, 0, 0, 0.83334],
    8733: [0, 0.43056, 0, 0, 0.77778],
    8734: [0, 0.43056, 0, 0, 1],
    8736: [0, 0.69224, 0, 0, 0.72222],
    8739: [0.25, 0.75, 0, 0, 0.27778],
    8741: [0.25, 0.75, 0, 0, 0.5],
    8743: [0, 0.55556, 0, 0, 0.66667],
    8744: [0, 0.55556, 0, 0, 0.66667],
    8745: [0, 0.55556, 0, 0, 0.66667],
    8746: [0, 0.55556, 0, 0, 0.66667],
    8747: [0.19444, 0.69444, 0.11111, 0, 0.41667],
    8764: [-0.13313, 0.36687, 0, 0, 0.77778],
    8768: [0.19444, 0.69444, 0, 0, 0.27778],
    8771: [-0.03625, 0.46375, 0, 0, 0.77778],
    8773: [-0.022, 0.589, 0, 0, 0.778],
    8776: [-0.01688, 0.48312, 0, 0, 0.77778],
    8781: [-0.03625, 0.46375, 0, 0, 0.77778],
    8784: [-0.133, 0.673, 0, 0, 0.778],
    8801: [-0.03625, 0.46375, 0, 0, 0.77778],
    8804: [0.13597, 0.63597, 0, 0, 0.77778],
    8805: [0.13597, 0.63597, 0, 0, 0.77778],
    8810: [0.0391, 0.5391, 0, 0, 1],
    8811: [0.0391, 0.5391, 0, 0, 1],
    8826: [0.0391, 0.5391, 0, 0, 0.77778],
    8827: [0.0391, 0.5391, 0, 0, 0.77778],
    8834: [0.0391, 0.5391, 0, 0, 0.77778],
    8835: [0.0391, 0.5391, 0, 0, 0.77778],
    8838: [0.13597, 0.63597, 0, 0, 0.77778],
    8839: [0.13597, 0.63597, 0, 0, 0.77778],
    8846: [0, 0.55556, 0, 0, 0.66667],
    8849: [0.13597, 0.63597, 0, 0, 0.77778],
    8850: [0.13597, 0.63597, 0, 0, 0.77778],
    8851: [0, 0.55556, 0, 0, 0.66667],
    8852: [0, 0.55556, 0, 0, 0.66667],
    8853: [0.08333, 0.58333, 0, 0, 0.77778],
    8854: [0.08333, 0.58333, 0, 0, 0.77778],
    8855: [0.08333, 0.58333, 0, 0, 0.77778],
    8856: [0.08333, 0.58333, 0, 0, 0.77778],
    8857: [0.08333, 0.58333, 0, 0, 0.77778],
    8866: [0, 0.69444, 0, 0, 0.61111],
    8867: [0, 0.69444, 0, 0, 0.61111],
    8868: [0, 0.69444, 0, 0, 0.77778],
    8869: [0, 0.69444, 0, 0, 0.77778],
    8872: [0.249, 0.75, 0, 0, 0.867],
    8900: [-0.05555, 0.44445, 0, 0, 0.5],
    8901: [-0.05555, 0.44445, 0, 0, 0.27778],
    8902: [-0.03472, 0.46528, 0, 0, 0.5],
    8904: [5e-3, 0.505, 0, 0, 0.9],
    8942: [0.03, 0.903, 0, 0, 0.278],
    8943: [-0.19, 0.313, 0, 0, 1.172],
    8945: [-0.1, 0.823, 0, 0, 1.282],
    8968: [0.25, 0.75, 0, 0, 0.44445],
    8969: [0.25, 0.75, 0, 0, 0.44445],
    8970: [0.25, 0.75, 0, 0, 0.44445],
    8971: [0.25, 0.75, 0, 0, 0.44445],
    8994: [-0.14236, 0.35764, 0, 0, 1],
    8995: [-0.14236, 0.35764, 0, 0, 1],
    9136: [0.244, 0.744, 0, 0, 0.412],
    9137: [0.244, 0.745, 0, 0, 0.412],
    9651: [0.19444, 0.69444, 0, 0, 0.88889],
    9657: [-0.03472, 0.46528, 0, 0, 0.5],
    9661: [0.19444, 0.69444, 0, 0, 0.88889],
    9667: [-0.03472, 0.46528, 0, 0, 0.5],
    9711: [0.19444, 0.69444, 0, 0, 1],
    9824: [0.12963, 0.69444, 0, 0, 0.77778],
    9825: [0.12963, 0.69444, 0, 0, 0.77778],
    9826: [0.12963, 0.69444, 0, 0, 0.77778],
    9827: [0.12963, 0.69444, 0, 0, 0.77778],
    9837: [0, 0.75, 0, 0, 0.38889],
    9838: [0.19444, 0.69444, 0, 0, 0.38889],
    9839: [0.19444, 0.69444, 0, 0, 0.38889],
    10216: [0.25, 0.75, 0, 0, 0.38889],
    10217: [0.25, 0.75, 0, 0, 0.38889],
    10222: [0.244, 0.744, 0, 0, 0.412],
    10223: [0.244, 0.745, 0, 0, 0.412],
    10229: [0.011, 0.511, 0, 0, 1.609],
    10230: [0.011, 0.511, 0, 0, 1.638],
    10231: [0.011, 0.511, 0, 0, 1.859],
    10232: [0.024, 0.525, 0, 0, 1.609],
    10233: [0.024, 0.525, 0, 0, 1.638],
    10234: [0.024, 0.525, 0, 0, 1.858],
    10236: [0.011, 0.511, 0, 0, 1.638],
    10815: [0, 0.68333, 0, 0, 0.75],
    10927: [0.13597, 0.63597, 0, 0, 0.77778],
    10928: [0.13597, 0.63597, 0, 0, 0.77778],
    57376: [0.19444, 0.69444, 0, 0, 0]
  },
  "Math-BoldItalic": {
    32: [0, 0, 0, 0, 0.25],
    48: [0, 0.44444, 0, 0, 0.575],
    49: [0, 0.44444, 0, 0, 0.575],
    50: [0, 0.44444, 0, 0, 0.575],
    51: [0.19444, 0.44444, 0, 0, 0.575],
    52: [0.19444, 0.44444, 0, 0, 0.575],
    53: [0.19444, 0.44444, 0, 0, 0.575],
    54: [0, 0.64444, 0, 0, 0.575],
    55: [0.19444, 0.44444, 0, 0, 0.575],
    56: [0, 0.64444, 0, 0, 0.575],
    57: [0.19444, 0.44444, 0, 0, 0.575],
    65: [0, 0.68611, 0, 0, 0.86944],
    66: [0, 0.68611, 0.04835, 0, 0.8664],
    67: [0, 0.68611, 0.06979, 0, 0.81694],
    68: [0, 0.68611, 0.03194, 0, 0.93812],
    69: [0, 0.68611, 0.05451, 0, 0.81007],
    70: [0, 0.68611, 0.15972, 0, 0.68889],
    71: [0, 0.68611, 0, 0, 0.88673],
    72: [0, 0.68611, 0.08229, 0, 0.98229],
    73: [0, 0.68611, 0.07778, 0, 0.51111],
    74: [0, 0.68611, 0.10069, 0, 0.63125],
    75: [0, 0.68611, 0.06979, 0, 0.97118],
    76: [0, 0.68611, 0, 0, 0.75555],
    77: [0, 0.68611, 0.11424, 0, 1.14201],
    78: [0, 0.68611, 0.11424, 0, 0.95034],
    79: [0, 0.68611, 0.03194, 0, 0.83666],
    80: [0, 0.68611, 0.15972, 0, 0.72309],
    81: [0.19444, 0.68611, 0, 0, 0.86861],
    82: [0, 0.68611, 421e-5, 0, 0.87235],
    83: [0, 0.68611, 0.05382, 0, 0.69271],
    84: [0, 0.68611, 0.15972, 0, 0.63663],
    85: [0, 0.68611, 0.11424, 0, 0.80027],
    86: [0, 0.68611, 0.25555, 0, 0.67778],
    87: [0, 0.68611, 0.15972, 0, 1.09305],
    88: [0, 0.68611, 0.07778, 0, 0.94722],
    89: [0, 0.68611, 0.25555, 0, 0.67458],
    90: [0, 0.68611, 0.06979, 0, 0.77257],
    97: [0, 0.44444, 0, 0, 0.63287],
    98: [0, 0.69444, 0, 0, 0.52083],
    99: [0, 0.44444, 0, 0, 0.51342],
    100: [0, 0.69444, 0, 0, 0.60972],
    101: [0, 0.44444, 0, 0, 0.55361],
    102: [0.19444, 0.69444, 0.11042, 0, 0.56806],
    103: [0.19444, 0.44444, 0.03704, 0, 0.5449],
    104: [0, 0.69444, 0, 0, 0.66759],
    105: [0, 0.69326, 0, 0, 0.4048],
    106: [0.19444, 0.69326, 0.0622, 0, 0.47083],
    107: [0, 0.69444, 0.01852, 0, 0.6037],
    108: [0, 0.69444, 88e-4, 0, 0.34815],
    109: [0, 0.44444, 0, 0, 1.0324],
    110: [0, 0.44444, 0, 0, 0.71296],
    111: [0, 0.44444, 0, 0, 0.58472],
    112: [0.19444, 0.44444, 0, 0, 0.60092],
    113: [0.19444, 0.44444, 0.03704, 0, 0.54213],
    114: [0, 0.44444, 0.03194, 0, 0.5287],
    115: [0, 0.44444, 0, 0, 0.53125],
    116: [0, 0.63492, 0, 0, 0.41528],
    117: [0, 0.44444, 0, 0, 0.68102],
    118: [0, 0.44444, 0.03704, 0, 0.56666],
    119: [0, 0.44444, 0.02778, 0, 0.83148],
    120: [0, 0.44444, 0, 0, 0.65903],
    121: [0.19444, 0.44444, 0.03704, 0, 0.59028],
    122: [0, 0.44444, 0.04213, 0, 0.55509],
    160: [0, 0, 0, 0, 0.25],
    915: [0, 0.68611, 0.15972, 0, 0.65694],
    916: [0, 0.68611, 0, 0, 0.95833],
    920: [0, 0.68611, 0.03194, 0, 0.86722],
    923: [0, 0.68611, 0, 0, 0.80555],
    926: [0, 0.68611, 0.07458, 0, 0.84125],
    928: [0, 0.68611, 0.08229, 0, 0.98229],
    931: [0, 0.68611, 0.05451, 0, 0.88507],
    933: [0, 0.68611, 0.15972, 0, 0.67083],
    934: [0, 0.68611, 0, 0, 0.76666],
    936: [0, 0.68611, 0.11653, 0, 0.71402],
    937: [0, 0.68611, 0.04835, 0, 0.8789],
    945: [0, 0.44444, 0, 0, 0.76064],
    946: [0.19444, 0.69444, 0.03403, 0, 0.65972],
    947: [0.19444, 0.44444, 0.06389, 0, 0.59003],
    948: [0, 0.69444, 0.03819, 0, 0.52222],
    949: [0, 0.44444, 0, 0, 0.52882],
    950: [0.19444, 0.69444, 0.06215, 0, 0.50833],
    951: [0.19444, 0.44444, 0.03704, 0, 0.6],
    952: [0, 0.69444, 0.03194, 0, 0.5618],
    953: [0, 0.44444, 0, 0, 0.41204],
    954: [0, 0.44444, 0, 0, 0.66759],
    955: [0, 0.69444, 0, 0, 0.67083],
    956: [0.19444, 0.44444, 0, 0, 0.70787],
    957: [0, 0.44444, 0.06898, 0, 0.57685],
    958: [0.19444, 0.69444, 0.03021, 0, 0.50833],
    959: [0, 0.44444, 0, 0, 0.58472],
    960: [0, 0.44444, 0.03704, 0, 0.68241],
    961: [0.19444, 0.44444, 0, 0, 0.6118],
    962: [0.09722, 0.44444, 0.07917, 0, 0.42361],
    963: [0, 0.44444, 0.03704, 0, 0.68588],
    964: [0, 0.44444, 0.13472, 0, 0.52083],
    965: [0, 0.44444, 0.03704, 0, 0.63055],
    966: [0.19444, 0.44444, 0, 0, 0.74722],
    967: [0.19444, 0.44444, 0, 0, 0.71805],
    968: [0.19444, 0.69444, 0.03704, 0, 0.75833],
    969: [0, 0.44444, 0.03704, 0, 0.71782],
    977: [0, 0.69444, 0, 0, 0.69155],
    981: [0.19444, 0.69444, 0, 0, 0.7125],
    982: [0, 0.44444, 0.03194, 0, 0.975],
    1009: [0.19444, 0.44444, 0, 0, 0.6118],
    1013: [0, 0.44444, 0, 0, 0.48333],
    57649: [0, 0.44444, 0, 0, 0.39352],
    57911: [0.19444, 0.44444, 0, 0, 0.43889]
  },
  "Math-Italic": {
    32: [0, 0, 0, 0, 0.25],
    48: [0, 0.43056, 0, 0, 0.5],
    49: [0, 0.43056, 0, 0, 0.5],
    50: [0, 0.43056, 0, 0, 0.5],
    51: [0.19444, 0.43056, 0, 0, 0.5],
    52: [0.19444, 0.43056, 0, 0, 0.5],
    53: [0.19444, 0.43056, 0, 0, 0.5],
    54: [0, 0.64444, 0, 0, 0.5],
    55: [0.19444, 0.43056, 0, 0, 0.5],
    56: [0, 0.64444, 0, 0, 0.5],
    57: [0.19444, 0.43056, 0, 0, 0.5],
    65: [0, 0.68333, 0, 0.13889, 0.75],
    66: [0, 0.68333, 0.05017, 0.08334, 0.75851],
    67: [0, 0.68333, 0.07153, 0.08334, 0.71472],
    68: [0, 0.68333, 0.02778, 0.05556, 0.82792],
    69: [0, 0.68333, 0.05764, 0.08334, 0.7382],
    70: [0, 0.68333, 0.13889, 0.08334, 0.64306],
    71: [0, 0.68333, 0, 0.08334, 0.78625],
    72: [0, 0.68333, 0.08125, 0.05556, 0.83125],
    73: [0, 0.68333, 0.07847, 0.11111, 0.43958],
    74: [0, 0.68333, 0.09618, 0.16667, 0.55451],
    75: [0, 0.68333, 0.07153, 0.05556, 0.84931],
    76: [0, 0.68333, 0, 0.02778, 0.68056],
    77: [0, 0.68333, 0.10903, 0.08334, 0.97014],
    78: [0, 0.68333, 0.10903, 0.08334, 0.80347],
    79: [0, 0.68333, 0.02778, 0.08334, 0.76278],
    80: [0, 0.68333, 0.13889, 0.08334, 0.64201],
    81: [0.19444, 0.68333, 0, 0.08334, 0.79056],
    82: [0, 0.68333, 773e-5, 0.08334, 0.75929],
    83: [0, 0.68333, 0.05764, 0.08334, 0.6132],
    84: [0, 0.68333, 0.13889, 0.08334, 0.58438],
    85: [0, 0.68333, 0.10903, 0.02778, 0.68278],
    86: [0, 0.68333, 0.22222, 0, 0.58333],
    87: [0, 0.68333, 0.13889, 0, 0.94445],
    88: [0, 0.68333, 0.07847, 0.08334, 0.82847],
    89: [0, 0.68333, 0.22222, 0, 0.58056],
    90: [0, 0.68333, 0.07153, 0.08334, 0.68264],
    97: [0, 0.43056, 0, 0, 0.52859],
    98: [0, 0.69444, 0, 0, 0.42917],
    99: [0, 0.43056, 0, 0.05556, 0.43276],
    100: [0, 0.69444, 0, 0.16667, 0.52049],
    101: [0, 0.43056, 0, 0.05556, 0.46563],
    102: [0.19444, 0.69444, 0.10764, 0.16667, 0.48959],
    103: [0.19444, 0.43056, 0.03588, 0.02778, 0.47697],
    104: [0, 0.69444, 0, 0, 0.57616],
    105: [0, 0.65952, 0, 0, 0.34451],
    106: [0.19444, 0.65952, 0.05724, 0, 0.41181],
    107: [0, 0.69444, 0.03148, 0, 0.5206],
    108: [0, 0.69444, 0.01968, 0.08334, 0.29838],
    109: [0, 0.43056, 0, 0, 0.87801],
    110: [0, 0.43056, 0, 0, 0.60023],
    111: [0, 0.43056, 0, 0.05556, 0.48472],
    112: [0.19444, 0.43056, 0, 0.08334, 0.50313],
    113: [0.19444, 0.43056, 0.03588, 0.08334, 0.44641],
    114: [0, 0.43056, 0.02778, 0.05556, 0.45116],
    115: [0, 0.43056, 0, 0.05556, 0.46875],
    116: [0, 0.61508, 0, 0.08334, 0.36111],
    117: [0, 0.43056, 0, 0.02778, 0.57246],
    118: [0, 0.43056, 0.03588, 0.02778, 0.48472],
    119: [0, 0.43056, 0.02691, 0.08334, 0.71592],
    120: [0, 0.43056, 0, 0.02778, 0.57153],
    121: [0.19444, 0.43056, 0.03588, 0.05556, 0.49028],
    122: [0, 0.43056, 0.04398, 0.05556, 0.46505],
    160: [0, 0, 0, 0, 0.25],
    915: [0, 0.68333, 0.13889, 0.08334, 0.61528],
    916: [0, 0.68333, 0, 0.16667, 0.83334],
    920: [0, 0.68333, 0.02778, 0.08334, 0.76278],
    923: [0, 0.68333, 0, 0.16667, 0.69445],
    926: [0, 0.68333, 0.07569, 0.08334, 0.74236],
    928: [0, 0.68333, 0.08125, 0.05556, 0.83125],
    931: [0, 0.68333, 0.05764, 0.08334, 0.77986],
    933: [0, 0.68333, 0.13889, 0.05556, 0.58333],
    934: [0, 0.68333, 0, 0.08334, 0.66667],
    936: [0, 0.68333, 0.11, 0.05556, 0.61222],
    937: [0, 0.68333, 0.05017, 0.08334, 0.7724],
    945: [0, 0.43056, 37e-4, 0.02778, 0.6397],
    946: [0.19444, 0.69444, 0.05278, 0.08334, 0.56563],
    947: [0.19444, 0.43056, 0.05556, 0, 0.51773],
    948: [0, 0.69444, 0.03785, 0.05556, 0.44444],
    949: [0, 0.43056, 0, 0.08334, 0.46632],
    950: [0.19444, 0.69444, 0.07378, 0.08334, 0.4375],
    951: [0.19444, 0.43056, 0.03588, 0.05556, 0.49653],
    952: [0, 0.69444, 0.02778, 0.08334, 0.46944],
    953: [0, 0.43056, 0, 0.05556, 0.35394],
    954: [0, 0.43056, 0, 0, 0.57616],
    955: [0, 0.69444, 0, 0, 0.58334],
    956: [0.19444, 0.43056, 0, 0.02778, 0.60255],
    957: [0, 0.43056, 0.06366, 0.02778, 0.49398],
    958: [0.19444, 0.69444, 0.04601, 0.11111, 0.4375],
    959: [0, 0.43056, 0, 0.05556, 0.48472],
    960: [0, 0.43056, 0.03588, 0, 0.57003],
    961: [0.19444, 0.43056, 0, 0.08334, 0.51702],
    962: [0.09722, 0.43056, 0.07986, 0.08334, 0.36285],
    963: [0, 0.43056, 0.03588, 0, 0.57141],
    964: [0, 0.43056, 0.1132, 0.02778, 0.43715],
    965: [0, 0.43056, 0.03588, 0.02778, 0.54028],
    966: [0.19444, 0.43056, 0, 0.08334, 0.65417],
    967: [0.19444, 0.43056, 0, 0.05556, 0.62569],
    968: [0.19444, 0.69444, 0.03588, 0.11111, 0.65139],
    969: [0, 0.43056, 0.03588, 0, 0.62245],
    977: [0, 0.69444, 0, 0.08334, 0.59144],
    981: [0.19444, 0.69444, 0, 0.08334, 0.59583],
    982: [0, 0.43056, 0.02778, 0, 0.82813],
    1009: [0.19444, 0.43056, 0, 0.08334, 0.51702],
    1013: [0, 0.43056, 0, 0.05556, 0.4059],
    57649: [0, 0.43056, 0, 0.02778, 0.32246],
    57911: [0.19444, 0.43056, 0, 0.08334, 0.38403]
  },
  "SansSerif-Bold": {
    32: [0, 0, 0, 0, 0.25],
    33: [0, 0.69444, 0, 0, 0.36667],
    34: [0, 0.69444, 0, 0, 0.55834],
    35: [0.19444, 0.69444, 0, 0, 0.91667],
    36: [0.05556, 0.75, 0, 0, 0.55],
    37: [0.05556, 0.75, 0, 0, 1.02912],
    38: [0, 0.69444, 0, 0, 0.83056],
    39: [0, 0.69444, 0, 0, 0.30556],
    40: [0.25, 0.75, 0, 0, 0.42778],
    41: [0.25, 0.75, 0, 0, 0.42778],
    42: [0, 0.75, 0, 0, 0.55],
    43: [0.11667, 0.61667, 0, 0, 0.85556],
    44: [0.10556, 0.13056, 0, 0, 0.30556],
    45: [0, 0.45833, 0, 0, 0.36667],
    46: [0, 0.13056, 0, 0, 0.30556],
    47: [0.25, 0.75, 0, 0, 0.55],
    48: [0, 0.69444, 0, 0, 0.55],
    49: [0, 0.69444, 0, 0, 0.55],
    50: [0, 0.69444, 0, 0, 0.55],
    51: [0, 0.69444, 0, 0, 0.55],
    52: [0, 0.69444, 0, 0, 0.55],
    53: [0, 0.69444, 0, 0, 0.55],
    54: [0, 0.69444, 0, 0, 0.55],
    55: [0, 0.69444, 0, 0, 0.55],
    56: [0, 0.69444, 0, 0, 0.55],
    57: [0, 0.69444, 0, 0, 0.55],
    58: [0, 0.45833, 0, 0, 0.30556],
    59: [0.10556, 0.45833, 0, 0, 0.30556],
    61: [-0.09375, 0.40625, 0, 0, 0.85556],
    63: [0, 0.69444, 0, 0, 0.51945],
    64: [0, 0.69444, 0, 0, 0.73334],
    65: [0, 0.69444, 0, 0, 0.73334],
    66: [0, 0.69444, 0, 0, 0.73334],
    67: [0, 0.69444, 0, 0, 0.70278],
    68: [0, 0.69444, 0, 0, 0.79445],
    69: [0, 0.69444, 0, 0, 0.64167],
    70: [0, 0.69444, 0, 0, 0.61111],
    71: [0, 0.69444, 0, 0, 0.73334],
    72: [0, 0.69444, 0, 0, 0.79445],
    73: [0, 0.69444, 0, 0, 0.33056],
    74: [0, 0.69444, 0, 0, 0.51945],
    75: [0, 0.69444, 0, 0, 0.76389],
    76: [0, 0.69444, 0, 0, 0.58056],
    77: [0, 0.69444, 0, 0, 0.97778],
    78: [0, 0.69444, 0, 0, 0.79445],
    79: [0, 0.69444, 0, 0, 0.79445],
    80: [0, 0.69444, 0, 0, 0.70278],
    81: [0.10556, 0.69444, 0, 0, 0.79445],
    82: [0, 0.69444, 0, 0, 0.70278],
    83: [0, 0.69444, 0, 0, 0.61111],
    84: [0, 0.69444, 0, 0, 0.73334],
    85: [0, 0.69444, 0, 0, 0.76389],
    86: [0, 0.69444, 0.01528, 0, 0.73334],
    87: [0, 0.69444, 0.01528, 0, 1.03889],
    88: [0, 0.69444, 0, 0, 0.73334],
    89: [0, 0.69444, 0.0275, 0, 0.73334],
    90: [0, 0.69444, 0, 0, 0.67223],
    91: [0.25, 0.75, 0, 0, 0.34306],
    93: [0.25, 0.75, 0, 0, 0.34306],
    94: [0, 0.69444, 0, 0, 0.55],
    95: [0.35, 0.10833, 0.03056, 0, 0.55],
    97: [0, 0.45833, 0, 0, 0.525],
    98: [0, 0.69444, 0, 0, 0.56111],
    99: [0, 0.45833, 0, 0, 0.48889],
    100: [0, 0.69444, 0, 0, 0.56111],
    101: [0, 0.45833, 0, 0, 0.51111],
    102: [0, 0.69444, 0.07639, 0, 0.33611],
    103: [0.19444, 0.45833, 0.01528, 0, 0.55],
    104: [0, 0.69444, 0, 0, 0.56111],
    105: [0, 0.69444, 0, 0, 0.25556],
    106: [0.19444, 0.69444, 0, 0, 0.28611],
    107: [0, 0.69444, 0, 0, 0.53056],
    108: [0, 0.69444, 0, 0, 0.25556],
    109: [0, 0.45833, 0, 0, 0.86667],
    110: [0, 0.45833, 0, 0, 0.56111],
    111: [0, 0.45833, 0, 0, 0.55],
    112: [0.19444, 0.45833, 0, 0, 0.56111],
    113: [0.19444, 0.45833, 0, 0, 0.56111],
    114: [0, 0.45833, 0.01528, 0, 0.37222],
    115: [0, 0.45833, 0, 0, 0.42167],
    116: [0, 0.58929, 0, 0, 0.40417],
    117: [0, 0.45833, 0, 0, 0.56111],
    118: [0, 0.45833, 0.01528, 0, 0.5],
    119: [0, 0.45833, 0.01528, 0, 0.74445],
    120: [0, 0.45833, 0, 0, 0.5],
    121: [0.19444, 0.45833, 0.01528, 0, 0.5],
    122: [0, 0.45833, 0, 0, 0.47639],
    126: [0.35, 0.34444, 0, 0, 0.55],
    160: [0, 0, 0, 0, 0.25],
    168: [0, 0.69444, 0, 0, 0.55],
    176: [0, 0.69444, 0, 0, 0.73334],
    180: [0, 0.69444, 0, 0, 0.55],
    184: [0.17014, 0, 0, 0, 0.48889],
    305: [0, 0.45833, 0, 0, 0.25556],
    567: [0.19444, 0.45833, 0, 0, 0.28611],
    710: [0, 0.69444, 0, 0, 0.55],
    711: [0, 0.63542, 0, 0, 0.55],
    713: [0, 0.63778, 0, 0, 0.55],
    728: [0, 0.69444, 0, 0, 0.55],
    729: [0, 0.69444, 0, 0, 0.30556],
    730: [0, 0.69444, 0, 0, 0.73334],
    732: [0, 0.69444, 0, 0, 0.55],
    733: [0, 0.69444, 0, 0, 0.55],
    915: [0, 0.69444, 0, 0, 0.58056],
    916: [0, 0.69444, 0, 0, 0.91667],
    920: [0, 0.69444, 0, 0, 0.85556],
    923: [0, 0.69444, 0, 0, 0.67223],
    926: [0, 0.69444, 0, 0, 0.73334],
    928: [0, 0.69444, 0, 0, 0.79445],
    931: [0, 0.69444, 0, 0, 0.79445],
    933: [0, 0.69444, 0, 0, 0.85556],
    934: [0, 0.69444, 0, 0, 0.79445],
    936: [0, 0.69444, 0, 0, 0.85556],
    937: [0, 0.69444, 0, 0, 0.79445],
    8211: [0, 0.45833, 0.03056, 0, 0.55],
    8212: [0, 0.45833, 0.03056, 0, 1.10001],
    8216: [0, 0.69444, 0, 0, 0.30556],
    8217: [0, 0.69444, 0, 0, 0.30556],
    8220: [0, 0.69444, 0, 0, 0.55834],
    8221: [0, 0.69444, 0, 0, 0.55834]
  },
  "SansSerif-Italic": {
    32: [0, 0, 0, 0, 0.25],
    33: [0, 0.69444, 0.05733, 0, 0.31945],
    34: [0, 0.69444, 316e-5, 0, 0.5],
    35: [0.19444, 0.69444, 0.05087, 0, 0.83334],
    36: [0.05556, 0.75, 0.11156, 0, 0.5],
    37: [0.05556, 0.75, 0.03126, 0, 0.83334],
    38: [0, 0.69444, 0.03058, 0, 0.75834],
    39: [0, 0.69444, 0.07816, 0, 0.27778],
    40: [0.25, 0.75, 0.13164, 0, 0.38889],
    41: [0.25, 0.75, 0.02536, 0, 0.38889],
    42: [0, 0.75, 0.11775, 0, 0.5],
    43: [0.08333, 0.58333, 0.02536, 0, 0.77778],
    44: [0.125, 0.08333, 0, 0, 0.27778],
    45: [0, 0.44444, 0.01946, 0, 0.33333],
    46: [0, 0.08333, 0, 0, 0.27778],
    47: [0.25, 0.75, 0.13164, 0, 0.5],
    48: [0, 0.65556, 0.11156, 0, 0.5],
    49: [0, 0.65556, 0.11156, 0, 0.5],
    50: [0, 0.65556, 0.11156, 0, 0.5],
    51: [0, 0.65556, 0.11156, 0, 0.5],
    52: [0, 0.65556, 0.11156, 0, 0.5],
    53: [0, 0.65556, 0.11156, 0, 0.5],
    54: [0, 0.65556, 0.11156, 0, 0.5],
    55: [0, 0.65556, 0.11156, 0, 0.5],
    56: [0, 0.65556, 0.11156, 0, 0.5],
    57: [0, 0.65556, 0.11156, 0, 0.5],
    58: [0, 0.44444, 0.02502, 0, 0.27778],
    59: [0.125, 0.44444, 0.02502, 0, 0.27778],
    61: [-0.13, 0.37, 0.05087, 0, 0.77778],
    63: [0, 0.69444, 0.11809, 0, 0.47222],
    64: [0, 0.69444, 0.07555, 0, 0.66667],
    65: [0, 0.69444, 0, 0, 0.66667],
    66: [0, 0.69444, 0.08293, 0, 0.66667],
    67: [0, 0.69444, 0.11983, 0, 0.63889],
    68: [0, 0.69444, 0.07555, 0, 0.72223],
    69: [0, 0.69444, 0.11983, 0, 0.59722],
    70: [0, 0.69444, 0.13372, 0, 0.56945],
    71: [0, 0.69444, 0.11983, 0, 0.66667],
    72: [0, 0.69444, 0.08094, 0, 0.70834],
    73: [0, 0.69444, 0.13372, 0, 0.27778],
    74: [0, 0.69444, 0.08094, 0, 0.47222],
    75: [0, 0.69444, 0.11983, 0, 0.69445],
    76: [0, 0.69444, 0, 0, 0.54167],
    77: [0, 0.69444, 0.08094, 0, 0.875],
    78: [0, 0.69444, 0.08094, 0, 0.70834],
    79: [0, 0.69444, 0.07555, 0, 0.73611],
    80: [0, 0.69444, 0.08293, 0, 0.63889],
    81: [0.125, 0.69444, 0.07555, 0, 0.73611],
    82: [0, 0.69444, 0.08293, 0, 0.64584],
    83: [0, 0.69444, 0.09205, 0, 0.55556],
    84: [0, 0.69444, 0.13372, 0, 0.68056],
    85: [0, 0.69444, 0.08094, 0, 0.6875],
    86: [0, 0.69444, 0.1615, 0, 0.66667],
    87: [0, 0.69444, 0.1615, 0, 0.94445],
    88: [0, 0.69444, 0.13372, 0, 0.66667],
    89: [0, 0.69444, 0.17261, 0, 0.66667],
    90: [0, 0.69444, 0.11983, 0, 0.61111],
    91: [0.25, 0.75, 0.15942, 0, 0.28889],
    93: [0.25, 0.75, 0.08719, 0, 0.28889],
    94: [0, 0.69444, 0.0799, 0, 0.5],
    95: [0.35, 0.09444, 0.08616, 0, 0.5],
    97: [0, 0.44444, 981e-5, 0, 0.48056],
    98: [0, 0.69444, 0.03057, 0, 0.51667],
    99: [0, 0.44444, 0.08336, 0, 0.44445],
    100: [0, 0.69444, 0.09483, 0, 0.51667],
    101: [0, 0.44444, 0.06778, 0, 0.44445],
    102: [0, 0.69444, 0.21705, 0, 0.30556],
    103: [0.19444, 0.44444, 0.10836, 0, 0.5],
    104: [0, 0.69444, 0.01778, 0, 0.51667],
    105: [0, 0.67937, 0.09718, 0, 0.23889],
    106: [0.19444, 0.67937, 0.09162, 0, 0.26667],
    107: [0, 0.69444, 0.08336, 0, 0.48889],
    108: [0, 0.69444, 0.09483, 0, 0.23889],
    109: [0, 0.44444, 0.01778, 0, 0.79445],
    110: [0, 0.44444, 0.01778, 0, 0.51667],
    111: [0, 0.44444, 0.06613, 0, 0.5],
    112: [0.19444, 0.44444, 0.0389, 0, 0.51667],
    113: [0.19444, 0.44444, 0.04169, 0, 0.51667],
    114: [0, 0.44444, 0.10836, 0, 0.34167],
    115: [0, 0.44444, 0.0778, 0, 0.38333],
    116: [0, 0.57143, 0.07225, 0, 0.36111],
    117: [0, 0.44444, 0.04169, 0, 0.51667],
    118: [0, 0.44444, 0.10836, 0, 0.46111],
    119: [0, 0.44444, 0.10836, 0, 0.68334],
    120: [0, 0.44444, 0.09169, 0, 0.46111],
    121: [0.19444, 0.44444, 0.10836, 0, 0.46111],
    122: [0, 0.44444, 0.08752, 0, 0.43472],
    126: [0.35, 0.32659, 0.08826, 0, 0.5],
    160: [0, 0, 0, 0, 0.25],
    168: [0, 0.67937, 0.06385, 0, 0.5],
    176: [0, 0.69444, 0, 0, 0.73752],
    184: [0.17014, 0, 0, 0, 0.44445],
    305: [0, 0.44444, 0.04169, 0, 0.23889],
    567: [0.19444, 0.44444, 0.04169, 0, 0.26667],
    710: [0, 0.69444, 0.0799, 0, 0.5],
    711: [0, 0.63194, 0.08432, 0, 0.5],
    713: [0, 0.60889, 0.08776, 0, 0.5],
    714: [0, 0.69444, 0.09205, 0, 0.5],
    715: [0, 0.69444, 0, 0, 0.5],
    728: [0, 0.69444, 0.09483, 0, 0.5],
    729: [0, 0.67937, 0.07774, 0, 0.27778],
    730: [0, 0.69444, 0, 0, 0.73752],
    732: [0, 0.67659, 0.08826, 0, 0.5],
    733: [0, 0.69444, 0.09205, 0, 0.5],
    915: [0, 0.69444, 0.13372, 0, 0.54167],
    916: [0, 0.69444, 0, 0, 0.83334],
    920: [0, 0.69444, 0.07555, 0, 0.77778],
    923: [0, 0.69444, 0, 0, 0.61111],
    926: [0, 0.69444, 0.12816, 0, 0.66667],
    928: [0, 0.69444, 0.08094, 0, 0.70834],
    931: [0, 0.69444, 0.11983, 0, 0.72222],
    933: [0, 0.69444, 0.09031, 0, 0.77778],
    934: [0, 0.69444, 0.04603, 0, 0.72222],
    936: [0, 0.69444, 0.09031, 0, 0.77778],
    937: [0, 0.69444, 0.08293, 0, 0.72222],
    8211: [0, 0.44444, 0.08616, 0, 0.5],
    8212: [0, 0.44444, 0.08616, 0, 1],
    8216: [0, 0.69444, 0.07816, 0, 0.27778],
    8217: [0, 0.69444, 0.07816, 0, 0.27778],
    8220: [0, 0.69444, 0.14205, 0, 0.5],
    8221: [0, 0.69444, 316e-5, 0, 0.5]
  },
  "SansSerif-Regular": {
    32: [0, 0, 0, 0, 0.25],
    33: [0, 0.69444, 0, 0, 0.31945],
    34: [0, 0.69444, 0, 0, 0.5],
    35: [0.19444, 0.69444, 0, 0, 0.83334],
    36: [0.05556, 0.75, 0, 0, 0.5],
    37: [0.05556, 0.75, 0, 0, 0.83334],
    38: [0, 0.69444, 0, 0, 0.75834],
    39: [0, 0.69444, 0, 0, 0.27778],
    40: [0.25, 0.75, 0, 0, 0.38889],
    41: [0.25, 0.75, 0, 0, 0.38889],
    42: [0, 0.75, 0, 0, 0.5],
    43: [0.08333, 0.58333, 0, 0, 0.77778],
    44: [0.125, 0.08333, 0, 0, 0.27778],
    45: [0, 0.44444, 0, 0, 0.33333],
    46: [0, 0.08333, 0, 0, 0.27778],
    47: [0.25, 0.75, 0, 0, 0.5],
    48: [0, 0.65556, 0, 0, 0.5],
    49: [0, 0.65556, 0, 0, 0.5],
    50: [0, 0.65556, 0, 0, 0.5],
    51: [0, 0.65556, 0, 0, 0.5],
    52: [0, 0.65556, 0, 0, 0.5],
    53: [0, 0.65556, 0, 0, 0.5],
    54: [0, 0.65556, 0, 0, 0.5],
    55: [0, 0.65556, 0, 0, 0.5],
    56: [0, 0.65556, 0, 0, 0.5],
    57: [0, 0.65556, 0, 0, 0.5],
    58: [0, 0.44444, 0, 0, 0.27778],
    59: [0.125, 0.44444, 0, 0, 0.27778],
    61: [-0.13, 0.37, 0, 0, 0.77778],
    63: [0, 0.69444, 0, 0, 0.47222],
    64: [0, 0.69444, 0, 0, 0.66667],
    65: [0, 0.69444, 0, 0, 0.66667],
    66: [0, 0.69444, 0, 0, 0.66667],
    67: [0, 0.69444, 0, 0, 0.63889],
    68: [0, 0.69444, 0, 0, 0.72223],
    69: [0, 0.69444, 0, 0, 0.59722],
    70: [0, 0.69444, 0, 0, 0.56945],
    71: [0, 0.69444, 0, 0, 0.66667],
    72: [0, 0.69444, 0, 0, 0.70834],
    73: [0, 0.69444, 0, 0, 0.27778],
    74: [0, 0.69444, 0, 0, 0.47222],
    75: [0, 0.69444, 0, 0, 0.69445],
    76: [0, 0.69444, 0, 0, 0.54167],
    77: [0, 0.69444, 0, 0, 0.875],
    78: [0, 0.69444, 0, 0, 0.70834],
    79: [0, 0.69444, 0, 0, 0.73611],
    80: [0, 0.69444, 0, 0, 0.63889],
    81: [0.125, 0.69444, 0, 0, 0.73611],
    82: [0, 0.69444, 0, 0, 0.64584],
    83: [0, 0.69444, 0, 0, 0.55556],
    84: [0, 0.69444, 0, 0, 0.68056],
    85: [0, 0.69444, 0, 0, 0.6875],
    86: [0, 0.69444, 0.01389, 0, 0.66667],
    87: [0, 0.69444, 0.01389, 0, 0.94445],
    88: [0, 0.69444, 0, 0, 0.66667],
    89: [0, 0.69444, 0.025, 0, 0.66667],
    90: [0, 0.69444, 0, 0, 0.61111],
    91: [0.25, 0.75, 0, 0, 0.28889],
    93: [0.25, 0.75, 0, 0, 0.28889],
    94: [0, 0.69444, 0, 0, 0.5],
    95: [0.35, 0.09444, 0.02778, 0, 0.5],
    97: [0, 0.44444, 0, 0, 0.48056],
    98: [0, 0.69444, 0, 0, 0.51667],
    99: [0, 0.44444, 0, 0, 0.44445],
    100: [0, 0.69444, 0, 0, 0.51667],
    101: [0, 0.44444, 0, 0, 0.44445],
    102: [0, 0.69444, 0.06944, 0, 0.30556],
    103: [0.19444, 0.44444, 0.01389, 0, 0.5],
    104: [0, 0.69444, 0, 0, 0.51667],
    105: [0, 0.67937, 0, 0, 0.23889],
    106: [0.19444, 0.67937, 0, 0, 0.26667],
    107: [0, 0.69444, 0, 0, 0.48889],
    108: [0, 0.69444, 0, 0, 0.23889],
    109: [0, 0.44444, 0, 0, 0.79445],
    110: [0, 0.44444, 0, 0, 0.51667],
    111: [0, 0.44444, 0, 0, 0.5],
    112: [0.19444, 0.44444, 0, 0, 0.51667],
    113: [0.19444, 0.44444, 0, 0, 0.51667],
    114: [0, 0.44444, 0.01389, 0, 0.34167],
    115: [0, 0.44444, 0, 0, 0.38333],
    116: [0, 0.57143, 0, 0, 0.36111],
    117: [0, 0.44444, 0, 0, 0.51667],
    118: [0, 0.44444, 0.01389, 0, 0.46111],
    119: [0, 0.44444, 0.01389, 0, 0.68334],
    120: [0, 0.44444, 0, 0, 0.46111],
    121: [0.19444, 0.44444, 0.01389, 0, 0.46111],
    122: [0, 0.44444, 0, 0, 0.43472],
    126: [0.35, 0.32659, 0, 0, 0.5],
    160: [0, 0, 0, 0, 0.25],
    168: [0, 0.67937, 0, 0, 0.5],
    176: [0, 0.69444, 0, 0, 0.66667],
    184: [0.17014, 0, 0, 0, 0.44445],
    305: [0, 0.44444, 0, 0, 0.23889],
    567: [0.19444, 0.44444, 0, 0, 0.26667],
    710: [0, 0.69444, 0, 0, 0.5],
    711: [0, 0.63194, 0, 0, 0.5],
    713: [0, 0.60889, 0, 0, 0.5],
    714: [0, 0.69444, 0, 0, 0.5],
    715: [0, 0.69444, 0, 0, 0.5],
    728: [0, 0.69444, 0, 0, 0.5],
    729: [0, 0.67937, 0, 0, 0.27778],
    730: [0, 0.69444, 0, 0, 0.66667],
    732: [0, 0.67659, 0, 0, 0.5],
    733: [0, 0.69444, 0, 0, 0.5],
    915: [0, 0.69444, 0, 0, 0.54167],
    916: [0, 0.69444, 0, 0, 0.83334],
    920: [0, 0.69444, 0, 0, 0.77778],
    923: [0, 0.69444, 0, 0, 0.61111],
    926: [0, 0.69444, 0, 0, 0.66667],
    928: [0, 0.69444, 0, 0, 0.70834],
    931: [0, 0.69444, 0, 0, 0.72222],
    933: [0, 0.69444, 0, 0, 0.77778],
    934: [0, 0.69444, 0, 0, 0.72222],
    936: [0, 0.69444, 0, 0, 0.77778],
    937: [0, 0.69444, 0, 0, 0.72222],
    8211: [0, 0.44444, 0.02778, 0, 0.5],
    8212: [0, 0.44444, 0.02778, 0, 1],
    8216: [0, 0.69444, 0, 0, 0.27778],
    8217: [0, 0.69444, 0, 0, 0.27778],
    8220: [0, 0.69444, 0, 0, 0.5],
    8221: [0, 0.69444, 0, 0, 0.5]
  },
  "Script-Regular": {
    32: [0, 0, 0, 0, 0.25],
    65: [0, 0.7, 0.22925, 0, 0.80253],
    66: [0, 0.7, 0.04087, 0, 0.90757],
    67: [0, 0.7, 0.1689, 0, 0.66619],
    68: [0, 0.7, 0.09371, 0, 0.77443],
    69: [0, 0.7, 0.18583, 0, 0.56162],
    70: [0, 0.7, 0.13634, 0, 0.89544],
    71: [0, 0.7, 0.17322, 0, 0.60961],
    72: [0, 0.7, 0.29694, 0, 0.96919],
    73: [0, 0.7, 0.19189, 0, 0.80907],
    74: [0.27778, 0.7, 0.19189, 0, 1.05159],
    75: [0, 0.7, 0.31259, 0, 0.91364],
    76: [0, 0.7, 0.19189, 0, 0.87373],
    77: [0, 0.7, 0.15981, 0, 1.08031],
    78: [0, 0.7, 0.3525, 0, 0.9015],
    79: [0, 0.7, 0.08078, 0, 0.73787],
    80: [0, 0.7, 0.08078, 0, 1.01262],
    81: [0, 0.7, 0.03305, 0, 0.88282],
    82: [0, 0.7, 0.06259, 0, 0.85],
    83: [0, 0.7, 0.19189, 0, 0.86767],
    84: [0, 0.7, 0.29087, 0, 0.74697],
    85: [0, 0.7, 0.25815, 0, 0.79996],
    86: [0, 0.7, 0.27523, 0, 0.62204],
    87: [0, 0.7, 0.27523, 0, 0.80532],
    88: [0, 0.7, 0.26006, 0, 0.94445],
    89: [0, 0.7, 0.2939, 0, 0.70961],
    90: [0, 0.7, 0.24037, 0, 0.8212],
    160: [0, 0, 0, 0, 0.25]
  },
  "Size1-Regular": {
    32: [0, 0, 0, 0, 0.25],
    40: [0.35001, 0.85, 0, 0, 0.45834],
    41: [0.35001, 0.85, 0, 0, 0.45834],
    47: [0.35001, 0.85, 0, 0, 0.57778],
    91: [0.35001, 0.85, 0, 0, 0.41667],
    92: [0.35001, 0.85, 0, 0, 0.57778],
    93: [0.35001, 0.85, 0, 0, 0.41667],
    123: [0.35001, 0.85, 0, 0, 0.58334],
    125: [0.35001, 0.85, 0, 0, 0.58334],
    160: [0, 0, 0, 0, 0.25],
    710: [0, 0.72222, 0, 0, 0.55556],
    732: [0, 0.72222, 0, 0, 0.55556],
    770: [0, 0.72222, 0, 0, 0.55556],
    771: [0, 0.72222, 0, 0, 0.55556],
    8214: [-99e-5, 0.601, 0, 0, 0.77778],
    8593: [1e-5, 0.6, 0, 0, 0.66667],
    8595: [1e-5, 0.6, 0, 0, 0.66667],
    8657: [1e-5, 0.6, 0, 0, 0.77778],
    8659: [1e-5, 0.6, 0, 0, 0.77778],
    8719: [0.25001, 0.75, 0, 0, 0.94445],
    8720: [0.25001, 0.75, 0, 0, 0.94445],
    8721: [0.25001, 0.75, 0, 0, 1.05556],
    8730: [0.35001, 0.85, 0, 0, 1],
    8739: [-599e-5, 0.606, 0, 0, 0.33333],
    8741: [-599e-5, 0.606, 0, 0, 0.55556],
    8747: [0.30612, 0.805, 0.19445, 0, 0.47222],
    8748: [0.306, 0.805, 0.19445, 0, 0.47222],
    8749: [0.306, 0.805, 0.19445, 0, 0.47222],
    8750: [0.30612, 0.805, 0.19445, 0, 0.47222],
    8896: [0.25001, 0.75, 0, 0, 0.83334],
    8897: [0.25001, 0.75, 0, 0, 0.83334],
    8898: [0.25001, 0.75, 0, 0, 0.83334],
    8899: [0.25001, 0.75, 0, 0, 0.83334],
    8968: [0.35001, 0.85, 0, 0, 0.47222],
    8969: [0.35001, 0.85, 0, 0, 0.47222],
    8970: [0.35001, 0.85, 0, 0, 0.47222],
    8971: [0.35001, 0.85, 0, 0, 0.47222],
    9168: [-99e-5, 0.601, 0, 0, 0.66667],
    10216: [0.35001, 0.85, 0, 0, 0.47222],
    10217: [0.35001, 0.85, 0, 0, 0.47222],
    10752: [0.25001, 0.75, 0, 0, 1.11111],
    10753: [0.25001, 0.75, 0, 0, 1.11111],
    10754: [0.25001, 0.75, 0, 0, 1.11111],
    10756: [0.25001, 0.75, 0, 0, 0.83334],
    10758: [0.25001, 0.75, 0, 0, 0.83334]
  },
  "Size2-Regular": {
    32: [0, 0, 0, 0, 0.25],
    40: [0.65002, 1.15, 0, 0, 0.59722],
    41: [0.65002, 1.15, 0, 0, 0.59722],
    47: [0.65002, 1.15, 0, 0, 0.81111],
    91: [0.65002, 1.15, 0, 0, 0.47222],
    92: [0.65002, 1.15, 0, 0, 0.81111],
    93: [0.65002, 1.15, 0, 0, 0.47222],
    123: [0.65002, 1.15, 0, 0, 0.66667],
    125: [0.65002, 1.15, 0, 0, 0.66667],
    160: [0, 0, 0, 0, 0.25],
    710: [0, 0.75, 0, 0, 1],
    732: [0, 0.75, 0, 0, 1],
    770: [0, 0.75, 0, 0, 1],
    771: [0, 0.75, 0, 0, 1],
    8719: [0.55001, 1.05, 0, 0, 1.27778],
    8720: [0.55001, 1.05, 0, 0, 1.27778],
    8721: [0.55001, 1.05, 0, 0, 1.44445],
    8730: [0.65002, 1.15, 0, 0, 1],
    8747: [0.86225, 1.36, 0.44445, 0, 0.55556],
    8748: [0.862, 1.36, 0.44445, 0, 0.55556],
    8749: [0.862, 1.36, 0.44445, 0, 0.55556],
    8750: [0.86225, 1.36, 0.44445, 0, 0.55556],
    8896: [0.55001, 1.05, 0, 0, 1.11111],
    8897: [0.55001, 1.05, 0, 0, 1.11111],
    8898: [0.55001, 1.05, 0, 0, 1.11111],
    8899: [0.55001, 1.05, 0, 0, 1.11111],
    8968: [0.65002, 1.15, 0, 0, 0.52778],
    8969: [0.65002, 1.15, 0, 0, 0.52778],
    8970: [0.65002, 1.15, 0, 0, 0.52778],
    8971: [0.65002, 1.15, 0, 0, 0.52778],
    10216: [0.65002, 1.15, 0, 0, 0.61111],
    10217: [0.65002, 1.15, 0, 0, 0.61111],
    10752: [0.55001, 1.05, 0, 0, 1.51112],
    10753: [0.55001, 1.05, 0, 0, 1.51112],
    10754: [0.55001, 1.05, 0, 0, 1.51112],
    10756: [0.55001, 1.05, 0, 0, 1.11111],
    10758: [0.55001, 1.05, 0, 0, 1.11111]
  },
  "Size3-Regular": {
    32: [0, 0, 0, 0, 0.25],
    40: [0.95003, 1.45, 0, 0, 0.73611],
    41: [0.95003, 1.45, 0, 0, 0.73611],
    47: [0.95003, 1.45, 0, 0, 1.04445],
    91: [0.95003, 1.45, 0, 0, 0.52778],
    92: [0.95003, 1.45, 0, 0, 1.04445],
    93: [0.95003, 1.45, 0, 0, 0.52778],
    123: [0.95003, 1.45, 0, 0, 0.75],
    125: [0.95003, 1.45, 0, 0, 0.75],
    160: [0, 0, 0, 0, 0.25],
    710: [0, 0.75, 0, 0, 1.44445],
    732: [0, 0.75, 0, 0, 1.44445],
    770: [0, 0.75, 0, 0, 1.44445],
    771: [0, 0.75, 0, 0, 1.44445],
    8730: [0.95003, 1.45, 0, 0, 1],
    8968: [0.95003, 1.45, 0, 0, 0.58334],
    8969: [0.95003, 1.45, 0, 0, 0.58334],
    8970: [0.95003, 1.45, 0, 0, 0.58334],
    8971: [0.95003, 1.45, 0, 0, 0.58334],
    10216: [0.95003, 1.45, 0, 0, 0.75],
    10217: [0.95003, 1.45, 0, 0, 0.75]
  },
  "Size4-Regular": {
    32: [0, 0, 0, 0, 0.25],
    40: [1.25003, 1.75, 0, 0, 0.79167],
    41: [1.25003, 1.75, 0, 0, 0.79167],
    47: [1.25003, 1.75, 0, 0, 1.27778],
    91: [1.25003, 1.75, 0, 0, 0.58334],
    92: [1.25003, 1.75, 0, 0, 1.27778],
    93: [1.25003, 1.75, 0, 0, 0.58334],
    123: [1.25003, 1.75, 0, 0, 0.80556],
    125: [1.25003, 1.75, 0, 0, 0.80556],
    160: [0, 0, 0, 0, 0.25],
    710: [0, 0.825, 0, 0, 1.8889],
    732: [0, 0.825, 0, 0, 1.8889],
    770: [0, 0.825, 0, 0, 1.8889],
    771: [0, 0.825, 0, 0, 1.8889],
    8730: [1.25003, 1.75, 0, 0, 1],
    8968: [1.25003, 1.75, 0, 0, 0.63889],
    8969: [1.25003, 1.75, 0, 0, 0.63889],
    8970: [1.25003, 1.75, 0, 0, 0.63889],
    8971: [1.25003, 1.75, 0, 0, 0.63889],
    9115: [0.64502, 1.155, 0, 0, 0.875],
    9116: [1e-5, 0.6, 0, 0, 0.875],
    9117: [0.64502, 1.155, 0, 0, 0.875],
    9118: [0.64502, 1.155, 0, 0, 0.875],
    9119: [1e-5, 0.6, 0, 0, 0.875],
    9120: [0.64502, 1.155, 0, 0, 0.875],
    9121: [0.64502, 1.155, 0, 0, 0.66667],
    9122: [-99e-5, 0.601, 0, 0, 0.66667],
    9123: [0.64502, 1.155, 0, 0, 0.66667],
    9124: [0.64502, 1.155, 0, 0, 0.66667],
    9125: [-99e-5, 0.601, 0, 0, 0.66667],
    9126: [0.64502, 1.155, 0, 0, 0.66667],
    9127: [1e-5, 0.9, 0, 0, 0.88889],
    9128: [0.65002, 1.15, 0, 0, 0.88889],
    9129: [0.90001, 0, 0, 0, 0.88889],
    9130: [0, 0.3, 0, 0, 0.88889],
    9131: [1e-5, 0.9, 0, 0, 0.88889],
    9132: [0.65002, 1.15, 0, 0, 0.88889],
    9133: [0.90001, 0, 0, 0, 0.88889],
    9143: [0.88502, 0.915, 0, 0, 1.05556],
    10216: [1.25003, 1.75, 0, 0, 0.80556],
    10217: [1.25003, 1.75, 0, 0, 0.80556],
    57344: [-499e-5, 0.605, 0, 0, 1.05556],
    57345: [-499e-5, 0.605, 0, 0, 1.05556],
    57680: [0, 0.12, 0, 0, 0.45],
    57681: [0, 0.12, 0, 0, 0.45],
    57682: [0, 0.12, 0, 0, 0.45],
    57683: [0, 0.12, 0, 0, 0.45]
  },
  "Typewriter-Regular": {
    32: [0, 0, 0, 0, 0.525],
    33: [0, 0.61111, 0, 0, 0.525],
    34: [0, 0.61111, 0, 0, 0.525],
    35: [0, 0.61111, 0, 0, 0.525],
    36: [0.08333, 0.69444, 0, 0, 0.525],
    37: [0.08333, 0.69444, 0, 0, 0.525],
    38: [0, 0.61111, 0, 0, 0.525],
    39: [0, 0.61111, 0, 0, 0.525],
    40: [0.08333, 0.69444, 0, 0, 0.525],
    41: [0.08333, 0.69444, 0, 0, 0.525],
    42: [0, 0.52083, 0, 0, 0.525],
    43: [-0.08056, 0.53055, 0, 0, 0.525],
    44: [0.13889, 0.125, 0, 0, 0.525],
    45: [-0.08056, 0.53055, 0, 0, 0.525],
    46: [0, 0.125, 0, 0, 0.525],
    47: [0.08333, 0.69444, 0, 0, 0.525],
    48: [0, 0.61111, 0, 0, 0.525],
    49: [0, 0.61111, 0, 0, 0.525],
    50: [0, 0.61111, 0, 0, 0.525],
    51: [0, 0.61111, 0, 0, 0.525],
    52: [0, 0.61111, 0, 0, 0.525],
    53: [0, 0.61111, 0, 0, 0.525],
    54: [0, 0.61111, 0, 0, 0.525],
    55: [0, 0.61111, 0, 0, 0.525],
    56: [0, 0.61111, 0, 0, 0.525],
    57: [0, 0.61111, 0, 0, 0.525],
    58: [0, 0.43056, 0, 0, 0.525],
    59: [0.13889, 0.43056, 0, 0, 0.525],
    60: [-0.05556, 0.55556, 0, 0, 0.525],
    61: [-0.19549, 0.41562, 0, 0, 0.525],
    62: [-0.05556, 0.55556, 0, 0, 0.525],
    63: [0, 0.61111, 0, 0, 0.525],
    64: [0, 0.61111, 0, 0, 0.525],
    65: [0, 0.61111, 0, 0, 0.525],
    66: [0, 0.61111, 0, 0, 0.525],
    67: [0, 0.61111, 0, 0, 0.525],
    68: [0, 0.61111, 0, 0, 0.525],
    69: [0, 0.61111, 0, 0, 0.525],
    70: [0, 0.61111, 0, 0, 0.525],
    71: [0, 0.61111, 0, 0, 0.525],
    72: [0, 0.61111, 0, 0, 0.525],
    73: [0, 0.61111, 0, 0, 0.525],
    74: [0, 0.61111, 0, 0, 0.525],
    75: [0, 0.61111, 0, 0, 0.525],
    76: [0, 0.61111, 0, 0, 0.525],
    77: [0, 0.61111, 0, 0, 0.525],
    78: [0, 0.61111, 0, 0, 0.525],
    79: [0, 0.61111, 0, 0, 0.525],
    80: [0, 0.61111, 0, 0, 0.525],
    81: [0.13889, 0.61111, 0, 0, 0.525],
    82: [0, 0.61111, 0, 0, 0.525],
    83: [0, 0.61111, 0, 0, 0.525],
    84: [0, 0.61111, 0, 0, 0.525],
    85: [0, 0.61111, 0, 0, 0.525],
    86: [0, 0.61111, 0, 0, 0.525],
    87: [0, 0.61111, 0, 0, 0.525],
    88: [0, 0.61111, 0, 0, 0.525],
    89: [0, 0.61111, 0, 0, 0.525],
    90: [0, 0.61111, 0, 0, 0.525],
    91: [0.08333, 0.69444, 0, 0, 0.525],
    92: [0.08333, 0.69444, 0, 0, 0.525],
    93: [0.08333, 0.69444, 0, 0, 0.525],
    94: [0, 0.61111, 0, 0, 0.525],
    95: [0.09514, 0, 0, 0, 0.525],
    96: [0, 0.61111, 0, 0, 0.525],
    97: [0, 0.43056, 0, 0, 0.525],
    98: [0, 0.61111, 0, 0, 0.525],
    99: [0, 0.43056, 0, 0, 0.525],
    100: [0, 0.61111, 0, 0, 0.525],
    101: [0, 0.43056, 0, 0, 0.525],
    102: [0, 0.61111, 0, 0, 0.525],
    103: [0.22222, 0.43056, 0, 0, 0.525],
    104: [0, 0.61111, 0, 0, 0.525],
    105: [0, 0.61111, 0, 0, 0.525],
    106: [0.22222, 0.61111, 0, 0, 0.525],
    107: [0, 0.61111, 0, 0, 0.525],
    108: [0, 0.61111, 0, 0, 0.525],
    109: [0, 0.43056, 0, 0, 0.525],
    110: [0, 0.43056, 0, 0, 0.525],
    111: [0, 0.43056, 0, 0, 0.525],
    112: [0.22222, 0.43056, 0, 0, 0.525],
    113: [0.22222, 0.43056, 0, 0, 0.525],
    114: [0, 0.43056, 0, 0, 0.525],
    115: [0, 0.43056, 0, 0, 0.525],
    116: [0, 0.55358, 0, 0, 0.525],
    117: [0, 0.43056, 0, 0, 0.525],
    118: [0, 0.43056, 0, 0, 0.525],
    119: [0, 0.43056, 0, 0, 0.525],
    120: [0, 0.43056, 0, 0, 0.525],
    121: [0.22222, 0.43056, 0, 0, 0.525],
    122: [0, 0.43056, 0, 0, 0.525],
    123: [0.08333, 0.69444, 0, 0, 0.525],
    124: [0.08333, 0.69444, 0, 0, 0.525],
    125: [0.08333, 0.69444, 0, 0, 0.525],
    126: [0, 0.61111, 0, 0, 0.525],
    127: [0, 0.61111, 0, 0, 0.525],
    160: [0, 0, 0, 0, 0.525],
    176: [0, 0.61111, 0, 0, 0.525],
    184: [0.19445, 0, 0, 0, 0.525],
    305: [0, 0.43056, 0, 0, 0.525],
    567: [0.22222, 0.43056, 0, 0, 0.525],
    711: [0, 0.56597, 0, 0, 0.525],
    713: [0, 0.56555, 0, 0, 0.525],
    714: [0, 0.61111, 0, 0, 0.525],
    715: [0, 0.61111, 0, 0, 0.525],
    728: [0, 0.61111, 0, 0, 0.525],
    730: [0, 0.61111, 0, 0, 0.525],
    770: [0, 0.61111, 0, 0, 0.525],
    771: [0, 0.61111, 0, 0, 0.525],
    776: [0, 0.61111, 0, 0, 0.525],
    915: [0, 0.61111, 0, 0, 0.525],
    916: [0, 0.61111, 0, 0, 0.525],
    920: [0, 0.61111, 0, 0, 0.525],
    923: [0, 0.61111, 0, 0, 0.525],
    926: [0, 0.61111, 0, 0, 0.525],
    928: [0, 0.61111, 0, 0, 0.525],
    931: [0, 0.61111, 0, 0, 0.525],
    933: [0, 0.61111, 0, 0, 0.525],
    934: [0, 0.61111, 0, 0, 0.525],
    936: [0, 0.61111, 0, 0, 0.525],
    937: [0, 0.61111, 0, 0, 0.525],
    8216: [0, 0.61111, 0, 0, 0.525],
    8217: [0, 0.61111, 0, 0, 0.525],
    8242: [0, 0.61111, 0, 0, 0.525],
    9251: [0.11111, 0.21944, 0, 0, 0.525]
  }
}, vr = {
  slant: [0.25, 0.25, 0.25],
  // sigma1
  space: [0, 0, 0],
  // sigma2
  stretch: [0, 0, 0],
  // sigma3
  shrink: [0, 0, 0],
  // sigma4
  xHeight: [0.431, 0.431, 0.431],
  // sigma5
  quad: [1, 1.171, 1.472],
  // sigma6
  extraSpace: [0, 0, 0],
  // sigma7
  num1: [0.677, 0.732, 0.925],
  // sigma8
  num2: [0.394, 0.384, 0.387],
  // sigma9
  num3: [0.444, 0.471, 0.504],
  // sigma10
  denom1: [0.686, 0.752, 1.025],
  // sigma11
  denom2: [0.345, 0.344, 0.532],
  // sigma12
  sup1: [0.413, 0.503, 0.504],
  // sigma13
  sup2: [0.363, 0.431, 0.404],
  // sigma14
  sup3: [0.289, 0.286, 0.294],
  // sigma15
  sub1: [0.15, 0.143, 0.2],
  // sigma16
  sub2: [0.247, 0.286, 0.4],
  // sigma17
  supDrop: [0.386, 0.353, 0.494],
  // sigma18
  subDrop: [0.05, 0.071, 0.1],
  // sigma19
  delim1: [2.39, 1.7, 1.98],
  // sigma20
  delim2: [1.01, 1.157, 1.42],
  // sigma21
  axisHeight: [0.25, 0.25, 0.25],
  // sigma22
  // These font metrics are extracted from TeX by using tftopl on cmex10.tfm;
  // they correspond to the font parameters of the extension fonts (family 3).
  // See the TeXbook, page 441. In AMSTeX, the extension fonts scale; to
  // match cmex7, we'd use cmex7.tfm values for script and scriptscript
  // values.
  defaultRuleThickness: [0.04, 0.049, 0.049],
  // xi8; cmex7: 0.049
  bigOpSpacing1: [0.111, 0.111, 0.111],
  // xi9
  bigOpSpacing2: [0.166, 0.166, 0.166],
  // xi10
  bigOpSpacing3: [0.2, 0.2, 0.2],
  // xi11
  bigOpSpacing4: [0.6, 0.611, 0.611],
  // xi12; cmex7: 0.611
  bigOpSpacing5: [0.1, 0.143, 0.143],
  // xi13; cmex7: 0.143
  // The \sqrt rule width is taken from the height of the surd character.
  // Since we use the same font at all sizes, this thickness doesn't scale.
  sqrtRuleThickness: [0.04, 0.04, 0.04],
  // This value determines how large a pt is, for metrics which are defined
  // in terms of pts.
  // This value is also used in katex.scss; if you change it make sure the
  // values match.
  ptPerEm: [10, 10, 10],
  // The space between adjacent `|` columns in an array definition. From
  // `\showthe\doublerulesep` in LaTeX. Equals 2.0 / ptPerEm.
  doubleRuleSep: [0.2, 0.2, 0.2],
  // The width of separator lines in {array} environments. From
  // `\showthe\arrayrulewidth` in LaTeX. Equals 0.4 / ptPerEm.
  arrayRuleWidth: [0.04, 0.04, 0.04],
  // Two values from LaTeX source2e:
  fboxsep: [0.3, 0.3, 0.3],
  //        3 pt / ptPerEm
  fboxrule: [0.04, 0.04, 0.04]
  // 0.4 pt / ptPerEm
}, $i = {
  // Latin-1
  Å: "A",
  Ð: "D",
  Þ: "o",
  å: "a",
  ð: "d",
  þ: "o",
  // Cyrillic
  А: "A",
  Б: "B",
  В: "B",
  Г: "F",
  Д: "A",
  Е: "E",
  Ж: "K",
  З: "3",
  И: "N",
  Й: "N",
  К: "K",
  Л: "N",
  М: "M",
  Н: "H",
  О: "O",
  П: "N",
  Р: "P",
  С: "C",
  Т: "T",
  У: "y",
  Ф: "O",
  Х: "X",
  Ц: "U",
  Ч: "h",
  Ш: "W",
  Щ: "W",
  Ъ: "B",
  Ы: "X",
  Ь: "B",
  Э: "3",
  Ю: "X",
  Я: "R",
  а: "a",
  б: "b",
  в: "a",
  г: "r",
  д: "y",
  е: "e",
  ж: "m",
  з: "e",
  и: "n",
  й: "n",
  к: "n",
  л: "n",
  м: "m",
  н: "n",
  о: "o",
  п: "n",
  р: "p",
  с: "c",
  т: "o",
  у: "y",
  ф: "b",
  х: "x",
  ц: "n",
  ч: "n",
  ш: "w",
  щ: "w",
  ъ: "a",
  ы: "m",
  ь: "a",
  э: "e",
  ю: "m",
  я: "r"
};
function cn(e, t) {
  Ve[e] = t;
}
function ni(e, t, r) {
  if (!Ve[t])
    throw new Error("Font metrics not found for font: " + t + ".");
  var i = e.charCodeAt(0), a = Ve[t][i];
  if (!a && e[0] in $i && (i = $i[e[0]].charCodeAt(0), a = Ve[t][i]), !a && r === "text" && ka(i) && (a = Ve[t][77]), a)
    return {
      depth: a[0],
      height: a[1],
      italic: a[2],
      skew: a[3],
      width: a[4]
    };
}
var br = {};
function fn(e) {
  var t;
  if (e >= 5 ? t = 0 : e >= 3 ? t = 1 : t = 2, !br[t]) {
    var r = br[t] = {
      cssEmPerMu: vr.quad[t] / 18
    };
    for (var i of Object.keys(vr))
      r[i] = vr[i][t];
  }
  return br[t];
}
var fe = {
  math: {},
  text: {}
};
function h(e, t, r, i, a, n) {
  fe[e][a] = {
    font: t,
    group: r,
    replace: i
  }, n && i && (fe[e][i] = fe[e][a]);
}
var u = "math", E = "text", p = "main", S = "ams", pe = "accent-token", N = "bin", Ee = "close", Et = "inner", F = "mathord", Te = "op-token", We = "open", Nt = "punct", T = "rel", rt = "spacing", P = "textord";
h(u, p, T, "≡", "\\equiv", !0);
h(u, p, T, "≺", "\\prec", !0);
h(u, p, T, "≻", "\\succ", !0);
h(u, p, T, "∼", "\\sim", !0);
h(u, p, T, "⊥", "\\perp");
h(u, p, T, "⪯", "\\preceq", !0);
h(u, p, T, "⪰", "\\succeq", !0);
h(u, p, T, "≃", "\\simeq", !0);
h(u, p, T, "∣", "\\mid", !0);
h(u, p, T, "≪", "\\ll", !0);
h(u, p, T, "≫", "\\gg", !0);
h(u, p, T, "≍", "\\asymp", !0);
h(u, p, T, "∥", "\\parallel");
h(u, p, T, "⋈", "\\bowtie", !0);
h(u, p, T, "⌣", "\\smile", !0);
h(u, p, T, "⊑", "\\sqsubseteq", !0);
h(u, p, T, "⊒", "\\sqsupseteq", !0);
h(u, p, T, "≐", "\\doteq", !0);
h(u, p, T, "⌢", "\\frown", !0);
h(u, p, T, "∋", "\\ni", !0);
h(u, p, T, "∝", "\\propto", !0);
h(u, p, T, "⊢", "\\vdash", !0);
h(u, p, T, "⊣", "\\dashv", !0);
h(u, p, T, "∋", "\\owns");
h(u, p, Nt, ".", "\\ldotp");
h(u, p, Nt, "⋅", "\\cdotp");
h(u, p, Nt, "⋅", "·");
h(E, p, P, "⋅", "·");
h(u, p, P, "#", "\\#");
h(E, p, P, "#", "\\#");
h(u, p, P, "&", "\\&");
h(E, p, P, "&", "\\&");
h(u, p, P, "ℵ", "\\aleph", !0);
h(u, p, P, "∀", "\\forall", !0);
h(u, p, P, "ℏ", "\\hbar", !0);
h(u, p, P, "∃", "\\exists", !0);
h(u, p, P, "∇", "\\nabla", !0);
h(u, p, P, "♭", "\\flat", !0);
h(u, p, P, "ℓ", "\\ell", !0);
h(u, p, P, "♮", "\\natural", !0);
h(u, p, P, "♣", "\\clubsuit", !0);
h(u, p, P, "℘", "\\wp", !0);
h(u, p, P, "♯", "\\sharp", !0);
h(u, p, P, "♢", "\\diamondsuit", !0);
h(u, p, P, "ℜ", "\\Re", !0);
h(u, p, P, "♡", "\\heartsuit", !0);
h(u, p, P, "ℑ", "\\Im", !0);
h(u, p, P, "♠", "\\spadesuit", !0);
h(u, p, P, "§", "\\S", !0);
h(E, p, P, "§", "\\S");
h(u, p, P, "¶", "\\P", !0);
h(E, p, P, "¶", "\\P");
h(u, p, P, "†", "\\dag");
h(E, p, P, "†", "\\dag");
h(E, p, P, "†", "\\textdagger");
h(u, p, P, "‡", "\\ddag");
h(E, p, P, "‡", "\\ddag");
h(E, p, P, "‡", "\\textdaggerdbl");
h(u, p, Ee, "⎱", "\\rmoustache", !0);
h(u, p, We, "⎰", "\\lmoustache", !0);
h(u, p, Ee, "⟯", "\\rgroup", !0);
h(u, p, We, "⟮", "\\lgroup", !0);
h(u, p, N, "∓", "\\mp", !0);
h(u, p, N, "⊖", "\\ominus", !0);
h(u, p, N, "⊎", "\\uplus", !0);
h(u, p, N, "⊓", "\\sqcap", !0);
h(u, p, N, "∗", "\\ast");
h(u, p, N, "⊔", "\\sqcup", !0);
h(u, p, N, "◯", "\\bigcirc", !0);
h(u, p, N, "∙", "\\bullet", !0);
h(u, p, N, "‡", "\\ddagger");
h(u, p, N, "≀", "\\wr", !0);
h(u, p, N, "⨿", "\\amalg");
h(u, p, N, "&", "\\And");
h(u, p, T, "⟵", "\\longleftarrow", !0);
h(u, p, T, "⇐", "\\Leftarrow", !0);
h(u, p, T, "⟸", "\\Longleftarrow", !0);
h(u, p, T, "⟶", "\\longrightarrow", !0);
h(u, p, T, "⇒", "\\Rightarrow", !0);
h(u, p, T, "⟹", "\\Longrightarrow", !0);
h(u, p, T, "↔", "\\leftrightarrow", !0);
h(u, p, T, "⟷", "\\longleftrightarrow", !0);
h(u, p, T, "⇔", "\\Leftrightarrow", !0);
h(u, p, T, "⟺", "\\Longleftrightarrow", !0);
h(u, p, T, "↦", "\\mapsto", !0);
h(u, p, T, "⟼", "\\longmapsto", !0);
h(u, p, T, "↗", "\\nearrow", !0);
h(u, p, T, "↩", "\\hookleftarrow", !0);
h(u, p, T, "↪", "\\hookrightarrow", !0);
h(u, p, T, "↘", "\\searrow", !0);
h(u, p, T, "↼", "\\leftharpoonup", !0);
h(u, p, T, "⇀", "\\rightharpoonup", !0);
h(u, p, T, "↙", "\\swarrow", !0);
h(u, p, T, "↽", "\\leftharpoondown", !0);
h(u, p, T, "⇁", "\\rightharpoondown", !0);
h(u, p, T, "↖", "\\nwarrow", !0);
h(u, p, T, "⇌", "\\rightleftharpoons", !0);
h(u, S, T, "≮", "\\nless", !0);
h(u, S, T, "", "\\@nleqslant");
h(u, S, T, "", "\\@nleqq");
h(u, S, T, "⪇", "\\lneq", !0);
h(u, S, T, "≨", "\\lneqq", !0);
h(u, S, T, "", "\\@lvertneqq");
h(u, S, T, "⋦", "\\lnsim", !0);
h(u, S, T, "⪉", "\\lnapprox", !0);
h(u, S, T, "⊀", "\\nprec", !0);
h(u, S, T, "⋠", "\\npreceq", !0);
h(u, S, T, "⋨", "\\precnsim", !0);
h(u, S, T, "⪹", "\\precnapprox", !0);
h(u, S, T, "≁", "\\nsim", !0);
h(u, S, T, "", "\\@nshortmid");
h(u, S, T, "∤", "\\nmid", !0);
h(u, S, T, "⊬", "\\nvdash", !0);
h(u, S, T, "⊭", "\\nvDash", !0);
h(u, S, T, "⋪", "\\ntriangleleft");
h(u, S, T, "⋬", "\\ntrianglelefteq", !0);
h(u, S, T, "⊊", "\\subsetneq", !0);
h(u, S, T, "", "\\@varsubsetneq");
h(u, S, T, "⫋", "\\subsetneqq", !0);
h(u, S, T, "", "\\@varsubsetneqq");
h(u, S, T, "≯", "\\ngtr", !0);
h(u, S, T, "", "\\@ngeqslant");
h(u, S, T, "", "\\@ngeqq");
h(u, S, T, "⪈", "\\gneq", !0);
h(u, S, T, "≩", "\\gneqq", !0);
h(u, S, T, "", "\\@gvertneqq");
h(u, S, T, "⋧", "\\gnsim", !0);
h(u, S, T, "⪊", "\\gnapprox", !0);
h(u, S, T, "⊁", "\\nsucc", !0);
h(u, S, T, "⋡", "\\nsucceq", !0);
h(u, S, T, "⋩", "\\succnsim", !0);
h(u, S, T, "⪺", "\\succnapprox", !0);
h(u, S, T, "≆", "\\ncong", !0);
h(u, S, T, "", "\\@nshortparallel");
h(u, S, T, "∦", "\\nparallel", !0);
h(u, S, T, "⊯", "\\nVDash", !0);
h(u, S, T, "⋫", "\\ntriangleright");
h(u, S, T, "⋭", "\\ntrianglerighteq", !0);
h(u, S, T, "", "\\@nsupseteqq");
h(u, S, T, "⊋", "\\supsetneq", !0);
h(u, S, T, "", "\\@varsupsetneq");
h(u, S, T, "⫌", "\\supsetneqq", !0);
h(u, S, T, "", "\\@varsupsetneqq");
h(u, S, T, "⊮", "\\nVdash", !0);
h(u, S, T, "⪵", "\\precneqq", !0);
h(u, S, T, "⪶", "\\succneqq", !0);
h(u, S, T, "", "\\@nsubseteqq");
h(u, S, N, "⊴", "\\unlhd");
h(u, S, N, "⊵", "\\unrhd");
h(u, S, T, "↚", "\\nleftarrow", !0);
h(u, S, T, "↛", "\\nrightarrow", !0);
h(u, S, T, "⇍", "\\nLeftarrow", !0);
h(u, S, T, "⇏", "\\nRightarrow", !0);
h(u, S, T, "↮", "\\nleftrightarrow", !0);
h(u, S, T, "⇎", "\\nLeftrightarrow", !0);
h(u, S, T, "△", "\\vartriangle");
h(u, S, P, "ℏ", "\\hslash");
h(u, S, P, "▽", "\\triangledown");
h(u, S, P, "◊", "\\lozenge");
h(u, S, P, "Ⓢ", "\\circledS");
h(u, S, P, "®", "\\circledR");
h(E, S, P, "®", "\\circledR");
h(u, S, P, "∡", "\\measuredangle", !0);
h(u, S, P, "∄", "\\nexists");
h(u, S, P, "℧", "\\mho");
h(u, S, P, "Ⅎ", "\\Finv", !0);
h(u, S, P, "⅁", "\\Game", !0);
h(u, S, P, "‵", "\\backprime");
h(u, S, P, "▲", "\\blacktriangle");
h(u, S, P, "▼", "\\blacktriangledown");
h(u, S, P, "■", "\\blacksquare");
h(u, S, P, "⧫", "\\blacklozenge");
h(u, S, P, "★", "\\bigstar");
h(u, S, P, "∢", "\\sphericalangle", !0);
h(u, S, P, "∁", "\\complement", !0);
h(u, S, P, "ð", "\\eth", !0);
h(E, p, P, "ð", "ð");
h(u, S, P, "╱", "\\diagup");
h(u, S, P, "╲", "\\diagdown");
h(u, S, P, "□", "\\square");
h(u, S, P, "□", "\\Box");
h(u, S, P, "◊", "\\Diamond");
h(u, S, P, "¥", "\\yen", !0);
h(E, S, P, "¥", "\\yen", !0);
h(u, S, P, "✓", "\\checkmark", !0);
h(E, S, P, "✓", "\\checkmark");
h(u, S, P, "ℶ", "\\beth", !0);
h(u, S, P, "ℸ", "\\daleth", !0);
h(u, S, P, "ℷ", "\\gimel", !0);
h(u, S, P, "ϝ", "\\digamma", !0);
h(u, S, P, "ϰ", "\\varkappa");
h(u, S, We, "┌", "\\@ulcorner", !0);
h(u, S, Ee, "┐", "\\@urcorner", !0);
h(u, S, We, "└", "\\@llcorner", !0);
h(u, S, Ee, "┘", "\\@lrcorner", !0);
h(u, S, T, "≦", "\\leqq", !0);
h(u, S, T, "⩽", "\\leqslant", !0);
h(u, S, T, "⪕", "\\eqslantless", !0);
h(u, S, T, "≲", "\\lesssim", !0);
h(u, S, T, "⪅", "\\lessapprox", !0);
h(u, S, T, "≊", "\\approxeq", !0);
h(u, S, N, "⋖", "\\lessdot");
h(u, S, T, "⋘", "\\lll", !0);
h(u, S, T, "≶", "\\lessgtr", !0);
h(u, S, T, "⋚", "\\lesseqgtr", !0);
h(u, S, T, "⪋", "\\lesseqqgtr", !0);
h(u, S, T, "≑", "\\doteqdot");
h(u, S, T, "≓", "\\risingdotseq", !0);
h(u, S, T, "≒", "\\fallingdotseq", !0);
h(u, S, T, "∽", "\\backsim", !0);
h(u, S, T, "⋍", "\\backsimeq", !0);
h(u, S, T, "⫅", "\\subseteqq", !0);
h(u, S, T, "⋐", "\\Subset", !0);
h(u, S, T, "⊏", "\\sqsubset", !0);
h(u, S, T, "≼", "\\preccurlyeq", !0);
h(u, S, T, "⋞", "\\curlyeqprec", !0);
h(u, S, T, "≾", "\\precsim", !0);
h(u, S, T, "⪷", "\\precapprox", !0);
h(u, S, T, "⊲", "\\vartriangleleft");
h(u, S, T, "⊴", "\\trianglelefteq");
h(u, S, T, "⊨", "\\vDash", !0);
h(u, S, T, "⊪", "\\Vvdash", !0);
h(u, S, T, "⌣", "\\smallsmile");
h(u, S, T, "⌢", "\\smallfrown");
h(u, S, T, "≏", "\\bumpeq", !0);
h(u, S, T, "≎", "\\Bumpeq", !0);
h(u, S, T, "≧", "\\geqq", !0);
h(u, S, T, "⩾", "\\geqslant", !0);
h(u, S, T, "⪖", "\\eqslantgtr", !0);
h(u, S, T, "≳", "\\gtrsim", !0);
h(u, S, T, "⪆", "\\gtrapprox", !0);
h(u, S, N, "⋗", "\\gtrdot");
h(u, S, T, "⋙", "\\ggg", !0);
h(u, S, T, "≷", "\\gtrless", !0);
h(u, S, T, "⋛", "\\gtreqless", !0);
h(u, S, T, "⪌", "\\gtreqqless", !0);
h(u, S, T, "≖", "\\eqcirc", !0);
h(u, S, T, "≗", "\\circeq", !0);
h(u, S, T, "≜", "\\triangleq", !0);
h(u, S, T, "∼", "\\thicksim");
h(u, S, T, "≈", "\\thickapprox");
h(u, S, T, "⫆", "\\supseteqq", !0);
h(u, S, T, "⋑", "\\Supset", !0);
h(u, S, T, "⊐", "\\sqsupset", !0);
h(u, S, T, "≽", "\\succcurlyeq", !0);
h(u, S, T, "⋟", "\\curlyeqsucc", !0);
h(u, S, T, "≿", "\\succsim", !0);
h(u, S, T, "⪸", "\\succapprox", !0);
h(u, S, T, "⊳", "\\vartriangleright");
h(u, S, T, "⊵", "\\trianglerighteq");
h(u, S, T, "⊩", "\\Vdash", !0);
h(u, S, T, "∣", "\\shortmid");
h(u, S, T, "∥", "\\shortparallel");
h(u, S, T, "≬", "\\between", !0);
h(u, S, T, "⋔", "\\pitchfork", !0);
h(u, S, T, "∝", "\\varpropto");
h(u, S, T, "◀", "\\blacktriangleleft");
h(u, S, T, "∴", "\\therefore", !0);
h(u, S, T, "∍", "\\backepsilon");
h(u, S, T, "▶", "\\blacktriangleright");
h(u, S, T, "∵", "\\because", !0);
h(u, S, T, "⋘", "\\llless");
h(u, S, T, "⋙", "\\gggtr");
h(u, S, N, "⊲", "\\lhd");
h(u, S, N, "⊳", "\\rhd");
h(u, S, T, "≂", "\\eqsim", !0);
h(u, p, T, "⋈", "\\Join");
h(u, S, T, "≑", "\\Doteq", !0);
h(u, S, N, "∔", "\\dotplus", !0);
h(u, S, N, "∖", "\\smallsetminus");
h(u, S, N, "⋒", "\\Cap", !0);
h(u, S, N, "⋓", "\\Cup", !0);
h(u, S, N, "⩞", "\\doublebarwedge", !0);
h(u, S, N, "⊟", "\\boxminus", !0);
h(u, S, N, "⊞", "\\boxplus", !0);
h(u, S, N, "⋇", "\\divideontimes", !0);
h(u, S, N, "⋉", "\\ltimes", !0);
h(u, S, N, "⋊", "\\rtimes", !0);
h(u, S, N, "⋋", "\\leftthreetimes", !0);
h(u, S, N, "⋌", "\\rightthreetimes", !0);
h(u, S, N, "⋏", "\\curlywedge", !0);
h(u, S, N, "⋎", "\\curlyvee", !0);
h(u, S, N, "⊝", "\\circleddash", !0);
h(u, S, N, "⊛", "\\circledast", !0);
h(u, S, N, "⋅", "\\centerdot");
h(u, S, N, "⊺", "\\intercal", !0);
h(u, S, N, "⋒", "\\doublecap");
h(u, S, N, "⋓", "\\doublecup");
h(u, S, N, "⊠", "\\boxtimes", !0);
h(u, S, T, "⇢", "\\dashrightarrow", !0);
h(u, S, T, "⇠", "\\dashleftarrow", !0);
h(u, S, T, "⇇", "\\leftleftarrows", !0);
h(u, S, T, "⇆", "\\leftrightarrows", !0);
h(u, S, T, "⇚", "\\Lleftarrow", !0);
h(u, S, T, "↞", "\\twoheadleftarrow", !0);
h(u, S, T, "↢", "\\leftarrowtail", !0);
h(u, S, T, "↫", "\\looparrowleft", !0);
h(u, S, T, "⇋", "\\leftrightharpoons", !0);
h(u, S, T, "↶", "\\curvearrowleft", !0);
h(u, S, T, "↺", "\\circlearrowleft", !0);
h(u, S, T, "↰", "\\Lsh", !0);
h(u, S, T, "⇈", "\\upuparrows", !0);
h(u, S, T, "↿", "\\upharpoonleft", !0);
h(u, S, T, "⇃", "\\downharpoonleft", !0);
h(u, p, T, "⊶", "\\origof", !0);
h(u, p, T, "⊷", "\\imageof", !0);
h(u, S, T, "⊸", "\\multimap", !0);
h(u, S, T, "↭", "\\leftrightsquigarrow", !0);
h(u, S, T, "⇉", "\\rightrightarrows", !0);
h(u, S, T, "⇄", "\\rightleftarrows", !0);
h(u, S, T, "↠", "\\twoheadrightarrow", !0);
h(u, S, T, "↣", "\\rightarrowtail", !0);
h(u, S, T, "↬", "\\looparrowright", !0);
h(u, S, T, "↷", "\\curvearrowright", !0);
h(u, S, T, "↻", "\\circlearrowright", !0);
h(u, S, T, "↱", "\\Rsh", !0);
h(u, S, T, "⇊", "\\downdownarrows", !0);
h(u, S, T, "↾", "\\upharpoonright", !0);
h(u, S, T, "⇂", "\\downharpoonright", !0);
h(u, S, T, "⇝", "\\rightsquigarrow", !0);
h(u, S, T, "⇝", "\\leadsto");
h(u, S, T, "⇛", "\\Rrightarrow", !0);
h(u, S, T, "↾", "\\restriction");
h(u, p, P, "‘", "`");
h(u, p, P, "$", "\\$");
h(E, p, P, "$", "\\$");
h(E, p, P, "$", "\\textdollar");
h(u, p, P, "%", "\\%");
h(E, p, P, "%", "\\%");
h(u, p, P, "_", "\\_");
h(E, p, P, "_", "\\_");
h(E, p, P, "_", "\\textunderscore");
h(u, p, P, "∠", "\\angle", !0);
h(u, p, P, "∞", "\\infty", !0);
h(u, p, P, "′", "\\prime");
h(u, p, P, "△", "\\triangle");
h(u, p, P, "Γ", "\\Gamma", !0);
h(u, p, P, "Δ", "\\Delta", !0);
h(u, p, P, "Θ", "\\Theta", !0);
h(u, p, P, "Λ", "\\Lambda", !0);
h(u, p, P, "Ξ", "\\Xi", !0);
h(u, p, P, "Π", "\\Pi", !0);
h(u, p, P, "Σ", "\\Sigma", !0);
h(u, p, P, "Υ", "\\Upsilon", !0);
h(u, p, P, "Φ", "\\Phi", !0);
h(u, p, P, "Ψ", "\\Psi", !0);
h(u, p, P, "Ω", "\\Omega", !0);
h(u, p, P, "A", "Α");
h(u, p, P, "B", "Β");
h(u, p, P, "E", "Ε");
h(u, p, P, "Z", "Ζ");
h(u, p, P, "H", "Η");
h(u, p, P, "I", "Ι");
h(u, p, P, "K", "Κ");
h(u, p, P, "M", "Μ");
h(u, p, P, "N", "Ν");
h(u, p, P, "O", "Ο");
h(u, p, P, "P", "Ρ");
h(u, p, P, "T", "Τ");
h(u, p, P, "X", "Χ");
h(u, p, P, "¬", "\\neg", !0);
h(u, p, P, "¬", "\\lnot");
h(u, p, P, "⊤", "\\top");
h(u, p, P, "⊥", "\\bot");
h(u, p, P, "∅", "\\emptyset");
h(u, S, P, "∅", "\\varnothing");
h(u, p, F, "α", "\\alpha", !0);
h(u, p, F, "β", "\\beta", !0);
h(u, p, F, "γ", "\\gamma", !0);
h(u, p, F, "δ", "\\delta", !0);
h(u, p, F, "ϵ", "\\epsilon", !0);
h(u, p, F, "ζ", "\\zeta", !0);
h(u, p, F, "η", "\\eta", !0);
h(u, p, F, "θ", "\\theta", !0);
h(u, p, F, "ι", "\\iota", !0);
h(u, p, F, "κ", "\\kappa", !0);
h(u, p, F, "λ", "\\lambda", !0);
h(u, p, F, "μ", "\\mu", !0);
h(u, p, F, "ν", "\\nu", !0);
h(u, p, F, "ξ", "\\xi", !0);
h(u, p, F, "ο", "\\omicron", !0);
h(u, p, F, "π", "\\pi", !0);
h(u, p, F, "ρ", "\\rho", !0);
h(u, p, F, "σ", "\\sigma", !0);
h(u, p, F, "τ", "\\tau", !0);
h(u, p, F, "υ", "\\upsilon", !0);
h(u, p, F, "ϕ", "\\phi", !0);
h(u, p, F, "χ", "\\chi", !0);
h(u, p, F, "ψ", "\\psi", !0);
h(u, p, F, "ω", "\\omega", !0);
h(u, p, F, "ε", "\\varepsilon", !0);
h(u, p, F, "ϑ", "\\vartheta", !0);
h(u, p, F, "ϖ", "\\varpi", !0);
h(u, p, F, "ϱ", "\\varrho", !0);
h(u, p, F, "ς", "\\varsigma", !0);
h(u, p, F, "φ", "\\varphi", !0);
h(u, p, N, "∗", "*", !0);
h(u, p, N, "+", "+");
h(u, p, N, "−", "-", !0);
h(u, p, N, "⋅", "\\cdot", !0);
h(u, p, N, "∘", "\\circ", !0);
h(u, p, N, "÷", "\\div", !0);
h(u, p, N, "±", "\\pm", !0);
h(u, p, N, "×", "\\times", !0);
h(u, p, N, "∩", "\\cap", !0);
h(u, p, N, "∪", "\\cup", !0);
h(u, p, N, "∖", "\\setminus", !0);
h(u, p, N, "∧", "\\land");
h(u, p, N, "∨", "\\lor");
h(u, p, N, "∧", "\\wedge", !0);
h(u, p, N, "∨", "\\vee", !0);
h(u, p, P, "√", "\\surd");
h(u, p, We, "⟨", "\\langle", !0);
h(u, p, We, "∣", "\\lvert");
h(u, p, We, "∥", "\\lVert");
h(u, p, Ee, "?", "?");
h(u, p, Ee, "!", "!");
h(u, p, Ee, "⟩", "\\rangle", !0);
h(u, p, Ee, "∣", "\\rvert");
h(u, p, Ee, "∥", "\\rVert");
h(u, p, T, "=", "=");
h(u, p, T, ":", ":");
h(u, p, T, "≈", "\\approx", !0);
h(u, p, T, "≅", "\\cong", !0);
h(u, p, T, "≥", "\\ge");
h(u, p, T, "≥", "\\geq", !0);
h(u, p, T, "←", "\\gets");
h(u, p, T, ">", "\\gt", !0);
h(u, p, T, "∈", "\\in", !0);
h(u, p, T, "", "\\@not");
h(u, p, T, "⊂", "\\subset", !0);
h(u, p, T, "⊃", "\\supset", !0);
h(u, p, T, "⊆", "\\subseteq", !0);
h(u, p, T, "⊇", "\\supseteq", !0);
h(u, S, T, "⊈", "\\nsubseteq", !0);
h(u, S, T, "⊉", "\\nsupseteq", !0);
h(u, p, T, "⊨", "\\models");
h(u, p, T, "←", "\\leftarrow", !0);
h(u, p, T, "≤", "\\le");
h(u, p, T, "≤", "\\leq", !0);
h(u, p, T, "<", "\\lt", !0);
h(u, p, T, "→", "\\rightarrow", !0);
h(u, p, T, "→", "\\to");
h(u, S, T, "≱", "\\ngeq", !0);
h(u, S, T, "≰", "\\nleq", !0);
h(u, p, rt, " ", "\\ ");
h(u, p, rt, " ", "\\space");
h(u, p, rt, " ", "\\nobreakspace");
h(E, p, rt, " ", "\\ ");
h(E, p, rt, " ", " ");
h(E, p, rt, " ", "\\space");
h(E, p, rt, " ", "\\nobreakspace");
h(u, p, rt, "", "\\nobreak");
h(u, p, rt, "", "\\allowbreak");
h(u, p, Nt, ",", ",");
h(u, p, Nt, ";", ";");
h(u, S, N, "⊼", "\\barwedge", !0);
h(u, S, N, "⊻", "\\veebar", !0);
h(u, p, N, "⊙", "\\odot", !0);
h(u, p, N, "⊕", "\\oplus", !0);
h(u, p, N, "⊗", "\\otimes", !0);
h(u, p, P, "∂", "\\partial", !0);
h(u, p, N, "⊘", "\\oslash", !0);
h(u, S, N, "⊚", "\\circledcirc", !0);
h(u, S, N, "⊡", "\\boxdot", !0);
h(u, p, N, "△", "\\bigtriangleup");
h(u, p, N, "▽", "\\bigtriangledown");
h(u, p, N, "†", "\\dagger");
h(u, p, N, "⋄", "\\diamond");
h(u, p, N, "⋆", "\\star");
h(u, p, N, "◃", "\\triangleleft");
h(u, p, N, "▹", "\\triangleright");
h(u, p, We, "{", "\\{");
h(E, p, P, "{", "\\{");
h(E, p, P, "{", "\\textbraceleft");
h(u, p, Ee, "}", "\\}");
h(E, p, P, "}", "\\}");
h(E, p, P, "}", "\\textbraceright");
h(u, p, We, "{", "\\lbrace");
h(u, p, Ee, "}", "\\rbrace");
h(u, p, We, "[", "\\lbrack", !0);
h(E, p, P, "[", "\\lbrack", !0);
h(u, p, Ee, "]", "\\rbrack", !0);
h(E, p, P, "]", "\\rbrack", !0);
h(u, p, We, "(", "\\lparen", !0);
h(u, p, Ee, ")", "\\rparen", !0);
h(E, p, P, "<", "\\textless", !0);
h(E, p, P, ">", "\\textgreater", !0);
h(u, p, We, "⌊", "\\lfloor", !0);
h(u, p, Ee, "⌋", "\\rfloor", !0);
h(u, p, We, "⌈", "\\lceil", !0);
h(u, p, Ee, "⌉", "\\rceil", !0);
h(u, p, P, "\\", "\\backslash");
h(u, p, P, "∣", "|");
h(u, p, P, "∣", "\\vert");
h(E, p, P, "|", "\\textbar", !0);
h(u, p, P, "∥", "\\|");
h(u, p, P, "∥", "\\Vert");
h(E, p, P, "∥", "\\textbardbl");
h(E, p, P, "~", "\\textasciitilde");
h(E, p, P, "\\", "\\textbackslash");
h(E, p, P, "^", "\\textasciicircum");
h(u, p, T, "↑", "\\uparrow", !0);
h(u, p, T, "⇑", "\\Uparrow", !0);
h(u, p, T, "↓", "\\downarrow", !0);
h(u, p, T, "⇓", "\\Downarrow", !0);
h(u, p, T, "↕", "\\updownarrow", !0);
h(u, p, T, "⇕", "\\Updownarrow", !0);
h(u, p, Te, "∐", "\\coprod");
h(u, p, Te, "⋁", "\\bigvee");
h(u, p, Te, "⋀", "\\bigwedge");
h(u, p, Te, "⨄", "\\biguplus");
h(u, p, Te, "⋂", "\\bigcap");
h(u, p, Te, "⋃", "\\bigcup");
h(u, p, Te, "∫", "\\int");
h(u, p, Te, "∫", "\\intop");
h(u, p, Te, "∬", "\\iint");
h(u, p, Te, "∭", "\\iiint");
h(u, p, Te, "∏", "\\prod");
h(u, p, Te, "∑", "\\sum");
h(u, p, Te, "⨂", "\\bigotimes");
h(u, p, Te, "⨁", "\\bigoplus");
h(u, p, Te, "⨀", "\\bigodot");
h(u, p, Te, "∮", "\\oint");
h(u, p, Te, "∯", "\\oiint");
h(u, p, Te, "∰", "\\oiiint");
h(u, p, Te, "⨆", "\\bigsqcup");
h(u, p, Te, "∫", "\\smallint");
h(E, p, Et, "…", "\\textellipsis");
h(u, p, Et, "…", "\\mathellipsis");
h(E, p, Et, "…", "\\ldots", !0);
h(u, p, Et, "…", "\\ldots", !0);
h(u, p, Et, "⋯", "\\@cdots", !0);
h(u, p, Et, "⋱", "\\ddots", !0);
h(u, p, P, "⋮", "\\varvdots");
h(E, p, P, "⋮", "\\varvdots");
h(u, p, pe, "ˊ", "\\acute");
h(u, p, pe, "ˋ", "\\grave");
h(u, p, pe, "¨", "\\ddot");
h(u, p, pe, "~", "\\tilde");
h(u, p, pe, "ˉ", "\\bar");
h(u, p, pe, "˘", "\\breve");
h(u, p, pe, "ˇ", "\\check");
h(u, p, pe, "^", "\\hat");
h(u, p, pe, "⃗", "\\vec");
h(u, p, pe, "˙", "\\dot");
h(u, p, pe, "˚", "\\mathring");
h(u, p, F, "", "\\@imath");
h(u, p, F, "", "\\@jmath");
h(u, p, P, "ı", "ı");
h(u, p, P, "ȷ", "ȷ");
h(E, p, P, "ı", "\\i", !0);
h(E, p, P, "ȷ", "\\j", !0);
h(E, p, P, "ß", "\\ss", !0);
h(E, p, P, "æ", "\\ae", !0);
h(E, p, P, "œ", "\\oe", !0);
h(E, p, P, "ø", "\\o", !0);
h(E, p, P, "Æ", "\\AE", !0);
h(E, p, P, "Œ", "\\OE", !0);
h(E, p, P, "Ø", "\\O", !0);
h(E, p, pe, "ˊ", "\\'");
h(E, p, pe, "ˋ", "\\`");
h(E, p, pe, "ˆ", "\\^");
h(E, p, pe, "˜", "\\~");
h(E, p, pe, "ˉ", "\\=");
h(E, p, pe, "˘", "\\u");
h(E, p, pe, "˙", "\\.");
h(E, p, pe, "¸", "\\c");
h(E, p, pe, "˚", "\\r");
h(E, p, pe, "ˇ", "\\v");
h(E, p, pe, "¨", '\\"');
h(E, p, pe, "˝", "\\H");
h(E, p, pe, "◯", "\\textcircled");
var Pa = {
  "--": !0,
  "---": !0,
  "``": !0,
  "''": !0
};
h(E, p, P, "–", "--", !0);
h(E, p, P, "–", "\\textendash");
h(E, p, P, "—", "---", !0);
h(E, p, P, "—", "\\textemdash");
h(E, p, P, "‘", "`", !0);
h(E, p, P, "‘", "\\textquoteleft");
h(E, p, P, "’", "'", !0);
h(E, p, P, "’", "\\textquoteright");
h(E, p, P, "“", "``", !0);
h(E, p, P, "“", "\\textquotedblleft");
h(E, p, P, "”", "''", !0);
h(E, p, P, "”", "\\textquotedblright");
h(u, p, P, "°", "\\degree", !0);
h(E, p, P, "°", "\\degree");
h(E, p, P, "°", "\\textdegree", !0);
h(u, p, P, "£", "\\pounds");
h(u, p, P, "£", "\\mathsterling", !0);
h(E, p, P, "£", "\\pounds");
h(E, p, P, "£", "\\textsterling", !0);
h(u, S, P, "✠", "\\maltese");
h(E, S, P, "✠", "\\maltese");
var Ei = '0123456789/@."';
for (var wr = 0; wr < Ei.length; wr++) {
  var _i = Ei.charAt(wr);
  h(u, p, P, _i, _i);
}
var Ri = '0123456789!@*()-=+";:?/.,';
for (var kr = 0; kr < Ri.length; kr++) {
  var Li = Ri.charAt(kr);
  h(E, p, P, Li, Li);
}
var rr = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
for (var Sr = 0; Sr < rr.length; Sr++) {
  var Ut = rr.charAt(Sr);
  h(u, p, F, Ut, Ut), h(E, p, P, Ut, Ut);
}
h(u, S, P, "C", "ℂ");
h(E, S, P, "C", "ℂ");
h(u, S, P, "H", "ℍ");
h(E, S, P, "H", "ℍ");
h(u, S, P, "N", "ℕ");
h(E, S, P, "N", "ℕ");
h(u, S, P, "P", "ℙ");
h(E, S, P, "P", "ℙ");
h(u, S, P, "Q", "ℚ");
h(E, S, P, "Q", "ℚ");
h(u, S, P, "R", "ℝ");
h(E, S, P, "R", "ℝ");
h(u, S, P, "Z", "ℤ");
h(E, S, P, "Z", "ℤ");
h(u, p, F, "h", "ℎ");
h(E, p, F, "h", "ℎ");
var H;
for (var ze = 0; ze < rr.length; ze++) {
  var be = rr.charAt(ze);
  H = String.fromCharCode(55349, 56320 + ze), h(u, p, F, be, H), h(E, p, P, be, H), H = String.fromCharCode(55349, 56372 + ze), h(u, p, F, be, H), h(E, p, P, be, H), H = String.fromCharCode(55349, 56424 + ze), h(u, p, F, be, H), h(E, p, P, be, H), H = String.fromCharCode(55349, 56580 + ze), h(u, p, F, be, H), h(E, p, P, be, H), H = String.fromCharCode(55349, 56684 + ze), h(u, p, F, be, H), h(E, p, P, be, H), H = String.fromCharCode(55349, 56736 + ze), h(u, p, F, be, H), h(E, p, P, be, H), H = String.fromCharCode(55349, 56788 + ze), h(u, p, F, be, H), h(E, p, P, be, H), H = String.fromCharCode(55349, 56840 + ze), h(u, p, F, be, H), h(E, p, P, be, H), H = String.fromCharCode(55349, 56944 + ze), h(u, p, F, be, H), h(E, p, P, be, H), ze < 26 && (H = String.fromCharCode(55349, 56632 + ze), h(u, p, F, be, H), h(E, p, P, be, H), H = String.fromCharCode(55349, 56476 + ze), h(u, p, F, be, H), h(E, p, P, be, H));
}
H = "𝕜";
h(u, p, F, "k", H);
h(E, p, P, "k", H);
for (var pt = 0; pt < 10; pt++) {
  var nt = pt.toString();
  H = String.fromCharCode(55349, 57294 + pt), h(u, p, F, nt, H), h(E, p, P, nt, H), H = String.fromCharCode(55349, 57314 + pt), h(u, p, F, nt, H), h(E, p, P, nt, H), H = String.fromCharCode(55349, 57324 + pt), h(u, p, F, nt, H), h(E, p, P, nt, H), H = String.fromCharCode(55349, 57334 + pt), h(u, p, F, nt, H), h(E, p, P, nt, H);
}
var Xr = "ÐÞþ";
for (var Tr = 0; Tr < Xr.length; Tr++) {
  var Vt = Xr.charAt(Tr);
  h(u, p, F, Vt, Vt), h(E, p, P, Vt, Vt);
}
var Nr = {
  mathClass: "mathbf",
  textClass: "textbf",
  font: "Main-Bold"
}, Di = {
  mathClass: "mathnormal",
  textClass: "textit",
  font: "Math-Italic"
}, Wi = {
  mathClass: "boldsymbol",
  textClass: "boldsymbol",
  font: "Main-BoldItalic"
}, pn = {
  mathClass: "mathscr",
  textClass: "textscr",
  font: "Script-Regular"
}, yt = {
  mathClass: "",
  textClass: "",
  font: ""
}, Yi = {
  mathClass: "mathfrak",
  textClass: "textfrak",
  font: "Fraktur-Regular"
}, Xi = {
  mathClass: "mathbb",
  textClass: "textbb",
  font: "AMS-Regular"
}, Ni = {
  mathClass: "mathboldfrak",
  textClass: "textboldfrak",
  font: "Fraktur-Regular"
}, qr = {
  mathClass: "mathsf",
  textClass: "textsf",
  font: "SansSerif-Regular"
}, Or = {
  mathClass: "mathboldsf",
  textClass: "textboldsf",
  font: "SansSerif-Bold"
}, qi = {
  mathClass: "mathitsf",
  textClass: "textitsf",
  font: "SansSerif-Italic"
}, Fr = {
  mathClass: "mathtt",
  textClass: "texttt",
  font: "Typewriter-Regular"
}, Oi = [
  Nr,
  Nr,
  // A-Z, a-z
  Di,
  Di,
  // A-Z, a-z
  Wi,
  Wi,
  // A-Z, a-z
  // Map fancy A-Z letters to script, not calligraphic.
  // This aligns with unicode-math and math fonts (except Cambria Math).
  pn,
  yt,
  // A-Z script, a-z — no font
  yt,
  yt,
  // A-Z bold script, a-z bold script — no font
  Yi,
  Yi,
  // A-Z, a-z
  Xi,
  Xi,
  // A-Z double-struck, k double-struck
  // Note that we are using a bold font, but font metrics for regular Fraktur.
  Ni,
  Ni,
  // A-Z, a-z
  qr,
  qr,
  // A-Z, a-z
  Or,
  Or,
  // A-Z, a-z
  qi,
  qi,
  // A-Z, a-z
  yt,
  yt,
  // A-Z bold italic sans, a-z bold italic sans - no font
  Fr,
  Fr
  // A-Z, a-z
], gn = [
  Nr,
  // 0-9
  yt,
  // 0-9 double-struck. No KaTeX font.
  qr,
  // 0-9
  Or,
  // 0-9
  Fr
  // 0-9
], yn = (e) => {
  var t = e.charCodeAt(0), r = e.charCodeAt(1), i = (t - 55296) * 1024 + (r - 56320) + 65536;
  if (119808 <= i && i < 120484) {
    var a = Math.floor((i - 119808) / 26);
    return Oi[a];
  } else if (120782 <= i && i <= 120831) {
    var n = Math.floor((i - 120782) / 10);
    return gn[n];
  } else {
    if (i === 120485 || i === 120486)
      return Oi[0];
    if (120486 < i && i < 120782)
      return yt;
    throw new L("Unsupported character: " + e);
  }
}, nr = function(t, r, i) {
  if (fe[i][t]) {
    var a = fe[i][t].replace;
    a && (t = a);
  }
  return {
    value: t,
    metrics: ni(t, r, i)
  };
}, Be = function(t, r, i, a, n) {
  var o = nr(t, r, i), s = o.metrics;
  t = o.value;
  var l;
  if (s) {
    var d = s.italic;
    (i === "text" || a && a.font === "mathit") && (d = 0), l = new De(t, s.height, s.depth, d, s.skew, s.width, n);
  } else
    typeof console < "u" && console.warn("No character metrics " + ("for '" + t + "' in style '" + r + "' and mode '" + i + "'")), l = new De(t, 0, 0, 0, 0, 0, n);
  if (a) {
    l.maxFontSize = a.sizeMultiplier, a.style.isTight() && l.classes.push("mtight");
    var c = a.getColor();
    c && (l.style.color = c);
  }
  return l;
}, oi = function(t, r, i, a) {
  return a === void 0 && (a = []), i.font === "boldsymbol" && nr(t, "Main-Bold", r).metrics ? Be(t, "Main-Bold", r, i, a.concat(["mathbf"])) : t === "\\" || fe[r][t].font === "main" ? Be(t, "Main-Regular", r, i, a) : Be(t, "AMS-Regular", r, i, a.concat(["amsrm"]));
}, vn = function(t, r, i) {
  return i !== "textord" && nr(t, "Math-BoldItalic", r).metrics ? {
    fontName: "Math-BoldItalic",
    fontClass: "boldsymbol"
  } : {
    fontName: "Main-Bold",
    fontClass: "mathbf"
  };
}, or = function(t, r) {
  var i = t.type === "mathord" ? "mathord" : "textord", a = t.mode, n = t.text, o = ["mord"], s = r.font, l = r.fontFamily, d = r.fontWeight, c = r.fontShape, f = a === "math" || a === "text" && !!s, g = f ? s : l, m = "", w = "";
  if (n.charCodeAt(0) === 55349) {
    var k = yn(n);
    m = k.font, w = k[a + "Class"];
  }
  if (m)
    return Be(n, m, a, r, o.concat(w));
  if (g) {
    var v, M;
    if (g === "boldsymbol") {
      var C = vn(n, a, i);
      v = C.fontName, M = [C.fontClass];
    } else f ? (v = Hr[s].fontName, M = [s]) : (v = jt(l, d, c), M = [l, d, c]);
    if (nr(n, v, a).metrics)
      return Be(n, v, a, r, o.concat(M));
    if (Object.prototype.hasOwnProperty.call(Pa, n) && v.slice(0, 10) === "Typewriter") {
      for (var A = [], z = 0; z < n.length; z++)
        A.push(Be(n[z], v, a, r, o.concat(M)));
      return it(A);
    }
  }
  if (i === "mathord")
    return Be(n, "Math-Italic", a, r, o.concat(["mathnormal"]));
  if (i === "textord") {
    var I = fe[a][n] && fe[a][n].font;
    if (I === "ams") {
      var B = jt("amsrm", d, c);
      return Be(n, B, a, r, o.concat("amsrm", d, c));
    } else if (I === "main" || !I) {
      var $ = jt("textrm", d, c);
      return Be(n, $, a, r, o.concat(d, c));
    } else {
      var R = jt(I, d, c);
      return Be(n, R, a, r, o.concat(R, d, c));
    }
  } else
    throw new Error("unexpected type: " + i + " in makeOrd");
}, bn = (e, t) => {
  if (lt(e.classes) !== lt(t.classes) || e.skew !== t.skew || e.maxFontSize !== t.maxFontSize || e.italic !== 0 && e.hasClass("mathnormal"))
    return !1;
  if (e.classes.length === 1) {
    var r = e.classes[0];
    if (r === "mbin" || r === "mord")
      return !1;
  }
  for (var i of Object.keys(e.style))
    if (e.style[i] !== t.style[i])
      return !1;
  for (var a of Object.keys(t.style))
    if (e.style[a] !== t.style[a])
      return !1;
  return !0;
}, Aa = (e) => {
  for (var t = 0; t < e.length - 1; t++) {
    var r = e[t], i = e[t + 1];
    r instanceof De && i instanceof De && bn(r, i) && (r.text += i.text, r.height = Math.max(r.height, i.height), r.depth = Math.max(r.depth, i.depth), r.italic = i.italic, e.splice(t + 1, 1), t--);
  }
  return e;
}, si = function(t) {
  for (var r = 0, i = 0, a = 0, n = 0; n < t.children.length; n++) {
    var o = t.children[n];
    o.height > r && (r = o.height), o.depth > i && (i = o.depth), o.maxFontSize > a && (a = o.maxFontSize);
  }
  t.height = r, t.depth = i, t.maxFontSize = a;
}, _ = function(t, r, i, a) {
  var n = new $t(t, r, i, a);
  return si(n), n;
}, dt = (e, t, r, i) => new $t(e, t, r, i), At = function(t, r, i) {
  var a = _([t], [], r);
  return a.height = Math.max(i || r.fontMetrics().defaultRuleThickness, r.minRuleThickness), a.style.borderBottomWidth = W(a.height), a.maxFontSize = 1, a;
}, wn = function(t, r, i, a) {
  var n = new ar(t, r, i, a);
  return si(n), n;
}, it = function(t) {
  var r = new Bt(t);
  return si(r), r;
}, It = function(t, r) {
  return t instanceof Bt ? _([], [t], r) : t;
}, kn = function(t) {
  if (t.positionType === "individualShift") {
    for (var r = t.children, i = [r[0]], a = -r[0].shift - r[0].elem.depth, n = a, o = 1; o < r.length; o++) {
      var s = -r[o].shift - n - r[o].elem.depth, l = s - (r[o - 1].elem.height + r[o - 1].elem.depth);
      n = n + s, i.push({
        type: "kern",
        size: l
      }), i.push(r[o]);
    }
    return {
      children: i,
      depth: a
    };
  }
  var d;
  if (t.positionType === "top") {
    for (var c = t.positionData, f = 0; f < t.children.length; f++) {
      var g = t.children[f];
      c -= g.type === "kern" ? g.size : g.elem.height + g.elem.depth;
    }
    d = c;
  } else if (t.positionType === "bottom")
    d = -t.positionData;
  else {
    var m = t.children[0];
    if (m.type !== "elem")
      throw new Error('First child must have type "elem".');
    if (t.positionType === "shift")
      d = -m.elem.depth - t.positionData;
    else if (t.positionType === "firstBaseline")
      d = -m.elem.depth;
    else
      throw new Error("Invalid positionType " + t.positionType + ".");
  }
  return {
    children: t.children,
    depth: d
  };
}, re = function(t, r) {
  for (var i = kn(t), a = i.children, n = i.depth, o = 0, s = 0; s < a.length; s++) {
    var l = a[s];
    if (l.type === "elem") {
      var d = l.elem;
      o = Math.max(o, d.maxFontSize, d.height);
    }
  }
  o += 2;
  var c = _(["pstrut"], []);
  c.style.height = W(o);
  for (var f = [], g = n, m = n, w = n, k = 0; k < a.length; k++) {
    var v = a[k];
    if (v.type === "kern")
      w += v.size;
    else {
      var M = v.elem, C = v.wrapperClasses || [], A = v.wrapperStyle || {}, z = _(C, [c, M], void 0, A);
      z.style.top = W(-o - w - M.depth), v.marginLeft && (z.style.marginLeft = v.marginLeft), v.marginRight && (z.style.marginRight = v.marginRight), f.push(z), w += M.height + M.depth;
    }
    g = Math.min(g, w), m = Math.max(m, w);
  }
  var I = _(["vlist"], f);
  I.style.height = W(m);
  var B;
  if (g < 0) {
    var $ = _([], []), R = _(["vlist"], [$]);
    R.style.height = W(-g);
    var Y = _(["vlist-s"], [new De("​")]);
    B = [_(["vlist-r"], [I, Y]), _(["vlist-r"], [R])];
  } else
    B = [_(["vlist-r"], [I])];
  var q = _(["vlist-t"], B);
  return B.length === 2 && q.classes.push("vlist-t2"), q.height = m, q.depth = -g, q;
}, Ia = (e, t) => {
  var r = _(["mspace"], [], t), i = ve(e, t);
  return r.style.marginRight = W(i), r;
}, jt = (e, t, r) => {
  var i, a;
  switch (e) {
    case "amsrm":
      i = "AMS";
      break;
    case "textrm":
      i = "Main";
      break;
    case "textsf":
      i = "SansSerif";
      break;
    case "texttt":
      i = "Typewriter";
      break;
    default:
      i = e;
  }
  return t === "textbf" && r === "textit" ? a = "BoldItalic" : t === "textbf" ? a = "Bold" : r === "textit" ? a = "Italic" : a = "Regular", i + "-" + a;
}, Hr = {
  // styles
  mathbf: {
    variant: "bold",
    fontName: "Main-Bold"
  },
  mathrm: {
    variant: "normal",
    fontName: "Main-Regular"
  },
  textit: {
    variant: "italic",
    fontName: "Main-Italic"
  },
  mathit: {
    variant: "italic",
    fontName: "Main-Italic"
  },
  mathnormal: {
    variant: "italic",
    fontName: "Math-Italic"
  },
  mathsfit: {
    variant: "sans-serif-italic",
    fontName: "SansSerif-Italic"
  },
  // "boldsymbol" is missing because they require the use of multiple fonts:
  // Math-BoldItalic and Main-Bold.  This is handled by a special case in
  // makeOrd which ends up calling boldsymbol.
  // families
  mathbb: {
    variant: "double-struck",
    fontName: "AMS-Regular"
  },
  mathcal: {
    variant: "script",
    fontName: "Caligraphic-Regular"
  },
  mathfrak: {
    variant: "fraktur",
    fontName: "Fraktur-Regular"
  },
  mathscr: {
    variant: "script",
    fontName: "Script-Regular"
  },
  mathsf: {
    variant: "sans-serif",
    fontName: "SansSerif-Regular"
  },
  mathtt: {
    variant: "monospace",
    fontName: "Typewriter-Regular"
  }
}, za = {
  //   path, width, height
  vec: ["vec", 0.471, 0.714],
  // values from the font glyph
  oiintSize1: ["oiintSize1", 0.957, 0.499],
  // oval to overlay the integrand
  oiintSize2: ["oiintSize2", 1.472, 0.659],
  oiiintSize1: ["oiiintSize1", 1.304, 0.499],
  oiiintSize2: ["oiiintSize2", 1.98, 0.659]
}, Ba = function(t, r) {
  var i = za[t], a = i[0], n = i[1], o = i[2], s = new ht(a), l = new et([s], {
    width: W(n),
    height: W(o),
    // Override CSS rule `.katex svg { width: 100% }`
    style: "width:" + W(n),
    viewBox: "0 0 " + 1e3 * n + " " + 1e3 * o,
    preserveAspectRatio: "xMinYMin"
  }), d = dt(["katex-overlay"], [l], r);
  return d.height = o, d.style.height = W(o), d.style.width = W(n), d;
}, ge = {
  number: 3,
  unit: "mu"
}, gt = {
  number: 4,
  unit: "mu"
}, Je = {
  number: 5,
  unit: "mu"
}, Sn = {
  mord: {
    mop: ge,
    mbin: gt,
    mrel: Je,
    minner: ge
  },
  mop: {
    mord: ge,
    mop: ge,
    mrel: Je,
    minner: ge
  },
  mbin: {
    mord: gt,
    mop: gt,
    mopen: gt,
    minner: gt
  },
  mrel: {
    mord: Je,
    mop: Je,
    mopen: Je,
    minner: Je
  },
  mopen: {},
  mclose: {
    mop: ge,
    mbin: gt,
    mrel: Je,
    minner: ge
  },
  mpunct: {
    mord: ge,
    mop: ge,
    mrel: Je,
    mopen: ge,
    mclose: ge,
    mpunct: ge,
    minner: ge
  },
  minner: {
    mord: ge,
    mop: ge,
    mbin: gt,
    mrel: Je,
    mopen: ge,
    mpunct: ge,
    minner: ge
  }
}, Tn = {
  mord: {
    mop: ge
  },
  mop: {
    mord: ge,
    mop: ge
  },
  mbin: {},
  mrel: {},
  mopen: {},
  mclose: {
    mop: ge
  },
  mpunct: {},
  minner: {
    mop: ge
  }
}, $a = {}, Dt = {}, Wt = {};
function X(e) {
  for (var t = e.type, r = e.names, i = e.htmlBuilder, a = e.mathmlBuilder, n = 0; n < r.length; ++n)
    $a[r[n]] = e;
  t && (i && (Dt[t] = i), a && (Wt[t] = a));
}
function wt(e) {
  var t = e.type, r = e.htmlBuilder, i = e.mathmlBuilder;
  r && (Dt[t] = r), i && (Wt[t] = i);
}
var Yt = function(t) {
  return t.type === "ordgroup" && t.body.length === 1 ? t.body[0] : t;
}, ke = function(t) {
  return t.type === "ordgroup" ? t.body : [t];
}, Cn = /* @__PURE__ */ new Set(["leftmost", "mbin", "mopen", "mrel", "mop", "mpunct"]), Mn = /* @__PURE__ */ new Set(["rightmost", "mrel", "mclose", "mpunct"]), Pn = {
  display: U.DISPLAY,
  text: U.TEXT,
  script: U.SCRIPT,
  scriptscript: U.SCRIPTSCRIPT
}, An = {
  mord: "mord",
  mop: "mop",
  mbin: "mbin",
  mrel: "mrel",
  mopen: "mopen",
  mclose: "mclose",
  mpunct: "mpunct",
  minner: "minner"
}, Me = function(t, r, i, a) {
  a === void 0 && (a = [null, null]);
  for (var n = [], o = 0; o < t.length; o++) {
    var s = te(t[o], r);
    if (s instanceof Bt) {
      var l = s.children;
      n.push(...l);
    } else
      n.push(s);
  }
  if (Aa(n), !i)
    return n;
  var d = r;
  if (t.length === 1) {
    var c = t[0];
    c.type === "sizing" ? d = r.havingSize(c.size) : c.type === "styling" && (d = r.havingStyle(Pn[c.style]));
  }
  var f = _([a[0] || "leftmost"], [], r), g = _([a[1] || "rightmost"], [], r), m = i === "root";
  return Gr(n, (w, k) => {
    var v = k.classes[0], M = w.classes[0];
    v === "mbin" && Mn.has(M) ? k.classes[0] = "mord" : M === "mbin" && Cn.has(v) && (w.classes[0] = "mord");
  }, {
    node: f
  }, g, m), Gr(n, (w, k) => {
    var v, M, C = Vr(k), A = Vr(w), z = C && A ? w.hasClass("mtight") ? (v = Tn[C]) == null ? void 0 : v[A] : (M = Sn[C]) == null ? void 0 : M[A] : null;
    if (z)
      return Ia(z, d);
  }, {
    node: f
  }, g, m), n;
}, Gr = function(t, r, i, a, n) {
  a && t.push(a);
  for (var o = 0; o < t.length; o++) {
    var s = t[o], l = Ea(s);
    if (l) {
      Gr(l.children, r, i, null, n);
      continue;
    }
    var d = !s.hasClass("mspace");
    if (d) {
      var c = r(s, i.node);
      c && (i.insertAfter ? i.insertAfter(c) : (t.unshift(c), o++));
    }
    d ? i.node = s : n && s.hasClass("katex-newline") && (i.node = _(["leftmost"])), i.insertAfter = /* @__PURE__ */ ((f) => (g) => {
      t.splice(f + 1, 0, g), o++;
    })(o);
  }
  a && t.pop();
}, Ea = function(t) {
  return t instanceof Bt || t instanceof ar || t instanceof $t && t.hasClass("enclosing") ? t : null;
}, Ur = function(t, r) {
  var i = Ea(t);
  if (i) {
    var a = i.children;
    if (a.length) {
      if (r === "right")
        return Ur(a[a.length - 1], "right");
      if (r === "left")
        return Ur(a[0], "left");
    }
  }
  return t;
}, Vr = function(t, r) {
  if (!t)
    return null;
  r && (t = Ur(t, r));
  var i = t.classes[0];
  return An[i] || null;
}, Xt = function(t, r) {
  var i = ["nulldelimiter"].concat(t.baseSizingClasses());
  return _(r.concat(i));
}, te = function(t, r, i) {
  if (!t)
    return _();
  if (Dt[t.type]) {
    var a = Dt[t.type](t, r);
    if (i && r.size !== i.size) {
      a = _(r.sizingClasses(i), [a], r);
      var n = r.sizeMultiplier / i.sizeMultiplier;
      a.height *= n, a.depth *= n;
    }
    return a;
  } else
    throw new L("Got group of unknown type: '" + t.type + "'");
};
function Kt(e, t) {
  var r = _(["katex-base"], e, t), i = _(["katex-strut"]);
  return i.style.height = W(r.height + r.depth), r.depth && (i.style.verticalAlign = W(-r.depth)), r.children.unshift(i), r;
}
function jr(e, t) {
  var r = null;
  e.length === 1 && e[0].type === "tag" && (r = e[0].tag, e = e[0].body);
  var i = Me(e, t, "root"), a;
  i.length === 2 && i[1].hasClass("katex-tag") && (a = i.pop());
  for (var n = [], o = [], s = 0; s < i.length; s++)
    if (o.push(i[s]), i[s].hasClass("mbin") || i[s].hasClass("mrel") || i[s].hasClass("allowbreak")) {
      for (var l = !1; s < i.length - 1 && i[s + 1].hasClass("mspace") && !i[s + 1].hasClass("katex-newline"); )
        s++, o.push(i[s]), i[s].hasClass("nobreak") && (l = !0);
      l || (n.push(Kt(o, t)), o = []);
    } else i[s].hasClass("katex-newline") && (o.pop(), o.length > 0 && (n.push(Kt(o, t)), o = []), n.push(i[s]));
  o.length > 0 && n.push(Kt(o, t));
  var d;
  r ? (d = Kt(Me(r, t, !0), t), d.classes = ["katex-tag"], n.push(d)) : a && n.push(a);
  var c = _(["katex-html"], n);
  if (c.setAttribute("aria-hidden", "true"), d) {
    var f = d.children[0];
    f.style.height = W(c.height + c.depth), c.depth && (f.style.verticalAlign = W(-c.depth));
  }
  return c;
}
function _a(e) {
  return new Bt(e);
}
class D {
  constructor(t, r, i) {
    this.type = void 0, this.attributes = void 0, this.children = void 0, this.classes = void 0, this.type = t, this.attributes = {}, this.children = r || [], this.classes = i || [];
  }
  /**
   * Sets an attribute on a MathML node. MathML depends on attributes to convey a
   * semantic content, so this is used heavily.
   */
  setAttribute(t, r) {
    this.attributes[t] = r;
  }
  /**
   * Gets an attribute on a MathML node.
   */
  getAttribute(t) {
    return this.attributes[t];
  }
  /**
   * Converts the math node into a MathML-namespaced DOM element.
   */
  toNode() {
    var t = document.createElementNS("http://www.w3.org/1998/Math/MathML", this.type);
    for (var r of Object.entries(this.attributes)) {
      var i = r[0], a = r[1];
      t.setAttribute(i, a);
    }
    this.classes.length > 0 && (t.className = lt(this.classes));
    for (var n = 0; n < this.children.length; n++)
      if (this.children[n] instanceof Se && this.children[n + 1] instanceof Se) {
        for (var o = this.children[n].toText() + this.children[++n].toText(); this.children[n + 1] instanceof Se; )
          o += this.children[++n].toText();
        t.appendChild(new Se(o).toNode());
      } else
        t.appendChild(this.children[n].toNode());
    return t;
  }
  /**
   * Converts the math node into an HTML markup string.
   */
  toMarkup() {
    var t = "<" + this.type;
    for (var r of Object.entries(this.attributes)) {
      var i = r[0], a = r[1];
      t += " " + i + '="', t += Ie(a), t += '"';
    }
    this.classes.length > 0 && (t += ' class ="' + Ie(lt(this.classes)) + '"'), t += ">";
    for (var n = 0; n < this.children.length; n++)
      t += this.children[n].toMarkup();
    return t += "</" + this.type + ">", t;
  }
  /**
   * Converts the math node into a string, similar to innerText, but escaped.
   */
  toText() {
    return this.children.map((t) => t.toText()).join("");
  }
}
class Se {
  constructor(t) {
    this.text = void 0, this.text = t;
  }
  /**
   * Converts the text node into a DOM text node.
   */
  toNode() {
    return document.createTextNode(this.text);
  }
  /**
   * Converts the text node into escaped HTML markup
   * (representing the text itself).
   */
  toMarkup() {
    return Ie(this.toText());
  }
  /**
   * Converts the text node into a string
   * (representing the text itself).
   */
  toText() {
    return this.text;
  }
}
class Ra {
  /**
   * Create a Space node with width given in CSS ems.
   */
  constructor(t) {
    this.width = void 0, this.character = void 0, this.width = t, t >= 0.05555 && t <= 0.05556 ? this.character = " " : t >= 0.1666 && t <= 0.1667 ? this.character = " " : t >= 0.2222 && t <= 0.2223 ? this.character = " " : t >= 0.2777 && t <= 0.2778 ? this.character = "  " : t >= -0.05556 && t <= -0.05555 ? this.character = " ⁣" : t >= -0.1667 && t <= -0.1666 ? this.character = " ⁣" : t >= -0.2223 && t <= -0.2222 ? this.character = " ⁣" : t >= -0.2778 && t <= -0.2777 ? this.character = " ⁣" : this.character = null;
  }
  /**
   * Converts the math node into a MathML-namespaced DOM element.
   */
  toNode() {
    if (this.character)
      return document.createTextNode(this.character);
    var t = document.createElementNS("http://www.w3.org/1998/Math/MathML", "mspace");
    return t.setAttribute("width", W(this.width)), t;
  }
  /**
   * Converts the math node into an HTML markup string.
   */
  toMarkup() {
    return this.character ? "<mtext>" + this.character + "</mtext>" : '<mspace width="' + W(this.width) + '"/>';
  }
  /**
   * Converts the math node into a string, similar to innerText.
   */
  toText() {
    return this.character ? this.character : " ";
  }
}
var In = /* @__PURE__ */ new Set(["\\imath", "\\jmath"]), zn = /* @__PURE__ */ new Set(["mrow", "mtable"]), Fe = function(t, r, i) {
  var a, n;
  return fe[r][t] && fe[r][t].replace && t.charCodeAt(0) !== 55349 && !(Object.prototype.hasOwnProperty.call(Pa, t) && ((i == null || (a = i.fontFamily) == null ? void 0 : a.slice(4, 6)) === "tt" || (i == null || (n = i.font) == null ? void 0 : n.slice(4, 6)) === "tt")) && (t = fe[r][t].replace), new Se(t);
}, li = function(t) {
  return t.length === 1 ? t[0] : new D("mrow", t);
}, Bn = {
  mathit: "italic",
  boldsymbol: (e) => e.type === "textord" ? "bold" : "bold-italic",
  mathbf: "bold",
  mathbb: "double-struck",
  mathsfit: "sans-serif-italic",
  mathfrak: "fraktur",
  mathscr: "script",
  mathcal: "script",
  mathsf: "sans-serif",
  mathtt: "monospace"
}, hi = (e, t) => {
  if (e.mode === "text") {
    if (t.fontFamily === "texttt")
      return "monospace";
    if (t.fontFamily === "textsf")
      return t.fontShape === "textit" && t.fontWeight === "textbf" ? "sans-serif-bold-italic" : t.fontShape === "textit" ? "sans-serif-italic" : t.fontWeight === "textbf" ? "bold-sans-serif" : "sans-serif";
    if (t.fontShape === "textit" && t.fontWeight === "textbf")
      return "bold-italic";
    if (t.fontShape === "textit")
      return "italic";
    if (t.fontWeight === "textbf")
      return "bold";
  }
  var r = t.font;
  if (!r || r === "mathnormal")
    return null;
  var i = e.mode, a = Bn[r];
  if (a)
    return typeof a == "function" ? a(e) : a;
  var n = e.text;
  if (In.has(n))
    return null;
  if (fe[i][n]) {
    var o = fe[i][n].replace;
    o && (n = o);
  }
  var s = Hr[r].fontName;
  return ni(n, s, i) ? Hr[r].variant : null;
};
function Cr(e) {
  if (!e)
    return !1;
  if (e.type === "mi" && e.children.length === 1) {
    var t = e.children[0];
    return t instanceof Se && t.text === ".";
  } else if (e.type === "mo" && e.children.length === 1 && e.getAttribute("separator") === "true" && e.getAttribute("lspace") === "0em" && e.getAttribute("rspace") === "0em") {
    var r = e.children[0];
    return r instanceof Se && r.text === ",";
  } else
    return !1;
}
var Ye = function(t, r, i) {
  if (t.length === 1) {
    var a = se(t[0], r);
    return i && a instanceof D && a.type === "mo" && (a.setAttribute("lspace", "0em"), a.setAttribute("rspace", "0em")), [a];
  }
  for (var n = [], o, s = 0; s < t.length; s++) {
    var l = se(t[s], r);
    if (l instanceof D && o instanceof D) {
      if (l.type === "mtext" && o.type === "mtext" && l.getAttribute("mathvariant") === o.getAttribute("mathvariant")) {
        o.children.push(...l.children);
        continue;
      } else if (l.type === "mn" && o.type === "mn") {
        o.children.push(...l.children);
        continue;
      } else if (Cr(l) && o.type === "mn") {
        o.children.push(...l.children);
        continue;
      } else if (l.type === "mn" && Cr(o))
        l.children = [...o.children, ...l.children], n.pop();
      else if ((l.type === "msup" || l.type === "msub") && l.children.length >= 1 && (o.type === "mn" || Cr(o))) {
        var d = l.children[0];
        d instanceof D && d.type === "mn" && (d.children = [...o.children, ...d.children], n.pop());
      } else if (o.type === "mi" && o.children.length === 1) {
        var c = o.children[0];
        if (c instanceof Se && c.text === "̸" && (l.type === "mo" || l.type === "mi" || l.type === "mn")) {
          var f = l.children[0];
          f instanceof Se && f.text.length > 0 && (f.text = f.text.slice(0, 1) + "̸" + f.text.slice(1), n.pop());
        }
      }
    }
    n.push(l), o = l;
  }
  return n;
}, ut = function(t, r, i) {
  return li(Ye(t, r, i));
}, se = function(t, r) {
  if (!t)
    return new D("mrow");
  if (Wt[t.type])
    return Wt[t.type](t, r);
  throw new L("Got group of unknown type: '" + t.type + "'");
};
function Fi(e, t, r, i, a) {
  var n = Ye(e, r), o;
  n.length === 1 && n[0] instanceof D && zn.has(n[0].type) ? o = n[0] : o = new D("mrow", n);
  var s = new D("annotation", [new Se(t)]);
  s.setAttribute("encoding", "application/x-tex");
  var l = new D("semantics", [o, s]), d = new D("math", [l]);
  d.setAttribute("xmlns", "http://www.w3.org/1998/Math/MathML"), i && d.setAttribute("display", "block");
  var c = a ? "katex" : "katex-mathml";
  return _([c], [d]);
}
var $n = [
  // Each element contains [textsize, scriptsize, scriptscriptsize].
  // The size mappings are taken from TeX with \normalsize=10pt.
  [1, 1, 1],
  // size1: [5, 5, 5]              \tiny
  [2, 1, 1],
  // size2: [6, 5, 5]
  [3, 1, 1],
  // size3: [7, 5, 5]              \scriptsize
  [4, 2, 1],
  // size4: [8, 6, 5]              \footnotesize
  [5, 2, 1],
  // size5: [9, 6, 5]              \small
  [6, 3, 1],
  // size6: [10, 7, 5]             \normalsize
  [7, 4, 2],
  // size7: [12, 8, 6]             \large
  [8, 6, 3],
  // size8: [14.4, 10, 7]          \Large
  [9, 7, 6],
  // size9: [17.28, 12, 10]        \LARGE
  [10, 8, 7],
  // size10: [20.74, 14.4, 12]     \huge
  [11, 10, 9]
  // size11: [24.88, 20.74, 17.28] \HUGE
], Hi = [
  // fontMetrics.js:getGlobalMetrics also uses size indexes, so if
  // you change size indexes, change that function.
  0.5,
  0.6,
  0.7,
  0.8,
  0.9,
  1,
  1.2,
  1.44,
  1.728,
  2.074,
  2.488
], Gi = function(t, r) {
  return r.size < 2 ? t : $n[t - 1][r.size - 1];
};
class Qe {
  constructor(t) {
    this.style = void 0, this.color = void 0, this.size = void 0, this.textSize = void 0, this.phantom = void 0, this.font = void 0, this.fontFamily = void 0, this.fontWeight = void 0, this.fontShape = void 0, this.sizeMultiplier = void 0, this.maxSize = void 0, this.minRuleThickness = void 0, this._fontMetrics = void 0, this.style = t.style, this.color = t.color, this.size = t.size || Qe.BASESIZE, this.textSize = t.textSize || this.size, this.phantom = !!t.phantom, this.font = t.font || "", this.fontFamily = t.fontFamily || "", this.fontWeight = t.fontWeight || "", this.fontShape = t.fontShape || "", this.sizeMultiplier = Hi[this.size - 1], this.maxSize = t.maxSize, this.minRuleThickness = t.minRuleThickness, this._fontMetrics = void 0;
  }
  /**
   * Returns a new options object with the same properties as "this".  Properties
   * from "extension" will be copied to the new options object.
   */
  extend(t) {
    var r = {
      style: this.style,
      size: this.size,
      textSize: this.textSize,
      color: this.color,
      phantom: this.phantom,
      font: this.font,
      fontFamily: this.fontFamily,
      fontWeight: this.fontWeight,
      fontShape: this.fontShape,
      maxSize: this.maxSize,
      minRuleThickness: this.minRuleThickness
    };
    return Object.assign(r, t), new Qe(r);
  }
  /**
   * Return an options object with the given style. If `this.style === style`,
   * returns `this`.
   */
  havingStyle(t) {
    return this.style === t ? this : this.extend({
      style: t,
      size: Gi(this.textSize, t)
    });
  }
  /**
   * Return an options object with a cramped version of the current style. If
   * the current style is cramped, returns `this`.
   */
  havingCrampedStyle() {
    return this.havingStyle(this.style.cramp());
  }
  /**
   * Return an options object with the given size and in at least `\textstyle`.
   * Returns `this` if appropriate.
   */
  havingSize(t) {
    return this.size === t && this.textSize === t ? this : this.extend({
      style: this.style.text(),
      size: t,
      textSize: t,
      sizeMultiplier: Hi[t - 1]
    });
  }
  /**
   * Like `this.havingSize(BASESIZE).havingStyle(style)`. If `style` is omitted,
   * changes to at least `\textstyle`.
   */
  havingBaseStyle(t) {
    t = t || this.style.text();
    var r = Gi(Qe.BASESIZE, t);
    return this.size === r && this.textSize === Qe.BASESIZE && this.style === t ? this : this.extend({
      style: t,
      size: r
    });
  }
  /**
   * Remove the effect of sizing changes such as \Huge.
   * Keep the effect of the current style, such as \scriptstyle.
   */
  havingBaseSizing() {
    var t;
    switch (this.style.id) {
      case 4:
      case 5:
        t = 3;
        break;
      case 6:
      case 7:
        t = 1;
        break;
      default:
        t = 6;
    }
    return this.extend({
      style: this.style.text(),
      size: t
    });
  }
  /**
   * Create a new options object with the given color.
   */
  withColor(t) {
    return this.extend({
      color: t
    });
  }
  /**
   * Create a new options object with "phantom" set to true.
   */
  withPhantom() {
    return this.extend({
      phantom: !0
    });
  }
  /**
   * Creates a new options object with the given math font or old text font.
   * @type {[type]}
   */
  withFont(t) {
    return this.extend({
      font: t
    });
  }
  /**
   * Create a new options objects with the given fontFamily.
   */
  withTextFontFamily(t) {
    return this.extend({
      fontFamily: t,
      font: ""
    });
  }
  /**
   * Creates a new options object with the given font weight
   */
  withTextFontWeight(t) {
    return this.extend({
      fontWeight: t,
      font: ""
    });
  }
  /**
   * Creates a new options object with the given font weight
   */
  withTextFontShape(t) {
    return this.extend({
      fontShape: t,
      font: ""
    });
  }
  /**
   * Return the CSS sizing classes required to switch from enclosing options
   * `oldOptions` to `this`. Returns an array of classes.
   */
  sizingClasses(t) {
    return t.size !== this.size ? ["katex-sizing", "reset-size" + t.size, "size" + this.size] : [];
  }
  /**
   * Return the CSS sizing classes required to switch to the base size. Like
   * `this.havingSize(BASESIZE).sizingClasses(this)`.
   */
  baseSizingClasses() {
    return this.size !== Qe.BASESIZE ? ["katex-sizing", "reset-size" + this.size, "size" + Qe.BASESIZE] : [];
  }
  /**
   * Return the font metrics for this size.
   */
  fontMetrics() {
    return this._fontMetrics || (this._fontMetrics = fn(this.size)), this._fontMetrics;
  }
  /**
   * Gets the CSS color of the current options object
   */
  getColor() {
    return this.phantom ? "transparent" : this.color;
  }
}
Qe.BASESIZE = 6;
var La = function(t) {
  return new Qe({
    style: t.displayMode ? U.DISPLAY : U.TEXT,
    maxSize: t.maxSize,
    minRuleThickness: t.minRuleThickness
  });
}, Da = function(t, r) {
  if (r.displayMode) {
    var i = ["katex-display"];
    r.leqno && i.push("leqno"), r.fleqn && i.push("fleqn"), t = _(i, [t]);
  }
  return t;
}, En = function(t, r, i) {
  var a = La(i), n;
  if (i.output === "mathml")
    return Fi(t, r, a, i.displayMode, !0);
  if (i.output === "html") {
    var o = jr(t, a);
    n = _(["katex"], [o]);
  } else {
    var s = Fi(t, r, a, i.displayMode, !1), l = jr(t, a);
    n = _(["katex"], [s, l]);
  }
  return Da(n, i);
}, _n = function(t, r, i) {
  var a = La(i), n = jr(t, a), o = _(["katex"], [n]);
  return Da(o, i);
}, Rn = {
  widehat: "^",
  widecheck: "ˇ",
  widetilde: "~",
  utilde: "~",
  overleftarrow: "←",
  underleftarrow: "←",
  xleftarrow: "←",
  overrightarrow: "→",
  underrightarrow: "→",
  xrightarrow: "→",
  underbrace: "⏟",
  overbrace: "⏞",
  underbracket: "⎵",
  overbracket: "⎴",
  overgroup: "⏠",
  undergroup: "⏡",
  overleftrightarrow: "↔",
  underleftrightarrow: "↔",
  xleftrightarrow: "↔",
  Overrightarrow: "⇒",
  xRightarrow: "⇒",
  overleftharpoon: "↼",
  xleftharpoonup: "↼",
  overrightharpoon: "⇀",
  xrightharpoonup: "⇀",
  xLeftarrow: "⇐",
  xLeftrightarrow: "⇔",
  xhookleftarrow: "↩",
  xhookrightarrow: "↪",
  xmapsto: "↦",
  xrightharpoondown: "⇁",
  xleftharpoondown: "↽",
  xrightleftharpoons: "⇌",
  xleftrightharpoons: "⇋",
  xtwoheadleftarrow: "↞",
  xtwoheadrightarrow: "↠",
  xlongequal: "=",
  xtofrom: "⇄",
  xrightleftarrows: "⇄",
  xrightequilibrium: "⇌",
  // Not a perfect match.
  xleftequilibrium: "⇋",
  // None better available.
  "\\cdrightarrow": "→",
  "\\cdleftarrow": "←",
  "\\cdlongequal": "="
}, sr = function(t) {
  var r = new D("mo", [new Se(Rn[t.replace(/^\\/, "")])]);
  return r.setAttribute("stretchy", "true"), r;
}, Ln = {
  //   path(s), minWidth, height, align
  overrightarrow: [["rightarrow"], 0.888, 522, "xMaxYMin"],
  overleftarrow: [["leftarrow"], 0.888, 522, "xMinYMin"],
  underrightarrow: [["rightarrow"], 0.888, 522, "xMaxYMin"],
  underleftarrow: [["leftarrow"], 0.888, 522, "xMinYMin"],
  xrightarrow: [["rightarrow"], 1.469, 522, "xMaxYMin"],
  "\\cdrightarrow": [["rightarrow"], 3, 522, "xMaxYMin"],
  // CD minwwidth2.5pc
  xleftarrow: [["leftarrow"], 1.469, 522, "xMinYMin"],
  "\\cdleftarrow": [["leftarrow"], 3, 522, "xMinYMin"],
  Overrightarrow: [["doublerightarrow"], 0.888, 560, "xMaxYMin"],
  xRightarrow: [["doublerightarrow"], 1.526, 560, "xMaxYMin"],
  xLeftarrow: [["doubleleftarrow"], 1.526, 560, "xMinYMin"],
  overleftharpoon: [["leftharpoon"], 0.888, 522, "xMinYMin"],
  xleftharpoonup: [["leftharpoon"], 0.888, 522, "xMinYMin"],
  xleftharpoondown: [["leftharpoondown"], 0.888, 522, "xMinYMin"],
  overrightharpoon: [["rightharpoon"], 0.888, 522, "xMaxYMin"],
  xrightharpoonup: [["rightharpoon"], 0.888, 522, "xMaxYMin"],
  xrightharpoondown: [["rightharpoondown"], 0.888, 522, "xMaxYMin"],
  xlongequal: [["longequal"], 0.888, 334, "xMinYMin"],
  "\\cdlongequal": [["longequal"], 3, 334, "xMinYMin"],
  xtwoheadleftarrow: [["twoheadleftarrow"], 0.888, 334, "xMinYMin"],
  xtwoheadrightarrow: [["twoheadrightarrow"], 0.888, 334, "xMaxYMin"],
  overleftrightarrow: [["leftarrow", "rightarrow"], 0.888, 522],
  overbrace: [["leftbrace", "midbrace", "rightbrace"], 1.6, 548],
  underbrace: [["leftbraceunder", "midbraceunder", "rightbraceunder"], 1.6, 548],
  underleftrightarrow: [["leftarrow", "rightarrow"], 0.888, 522],
  xleftrightarrow: [["leftarrow", "rightarrow"], 1.75, 522],
  xLeftrightarrow: [["doubleleftarrow", "doublerightarrow"], 1.75, 560],
  xrightleftharpoons: [["leftharpoondownplus", "rightharpoonplus"], 1.75, 716],
  xleftrightharpoons: [["leftharpoonplus", "rightharpoondownplus"], 1.75, 716],
  xhookleftarrow: [["leftarrow", "righthook"], 1.08, 522],
  xhookrightarrow: [["lefthook", "rightarrow"], 1.08, 522],
  overlinesegment: [["leftlinesegment", "rightlinesegment"], 0.888, 522],
  underlinesegment: [["leftlinesegment", "rightlinesegment"], 0.888, 522],
  overbracket: [["leftbracketover", "rightbracketover"], 1.6, 440],
  underbracket: [["leftbracketunder", "rightbracketunder"], 1.6, 410],
  overgroup: [["leftgroup", "rightgroup"], 0.888, 342],
  undergroup: [["leftgroupunder", "rightgroupunder"], 0.888, 342],
  xmapsto: [["leftmapsto", "rightarrow"], 1.5, 522],
  xtofrom: [["leftToFrom", "rightToFrom"], 1.75, 528],
  // The next three arrows are from the mhchem package.
  // In mhchem.sty, min-length is 2.0em. But these arrows might appear in the
  // document as \xrightarrow or \xrightleftharpoons. Those have
  // min-length = 1.75em, so we set min-length on these next three to match.
  xrightleftarrows: [["baraboveleftarrow", "rightarrowabovebar"], 1.75, 901],
  xrightequilibrium: [["baraboveshortleftharpoon", "rightharpoonaboveshortbar"], 1.75, 716],
  xleftequilibrium: [["shortbaraboveleftharpoon", "shortrightharpoonabovebar"], 1.75, 716]
}, Dn = /* @__PURE__ */ new Set(["widehat", "widecheck", "widetilde", "utilde"]), lr = function(t, r) {
  function i() {
    var l = 4e5, d = t.label.slice(1);
    if (Dn.has(d) && "base" in t) {
      var c = t.base.type === "ordgroup" ? t.base.body.length : 1, f, g, m;
      if (c > 5)
        d === "widehat" || d === "widecheck" ? (f = 420, l = 2364, m = 0.42, g = d + "4") : (f = 312, l = 2340, m = 0.34, g = "tilde4");
      else {
        var w = [1, 1, 2, 2, 3, 3][c];
        d === "widehat" || d === "widecheck" ? (l = [0, 1062, 2364, 2364, 2364][w], f = [0, 239, 300, 360, 420][w], m = [0, 0.24, 0.3, 0.3, 0.36, 0.42][w], g = d + w) : (l = [0, 600, 1033, 2339, 2340][w], f = [0, 260, 286, 306, 312][w], m = [0, 0.26, 0.286, 0.3, 0.306, 0.34][w], g = "tilde" + w);
      }
      var k = new ht(g), v = new et([k], {
        width: "100%",
        height: W(m),
        viewBox: "0 0 " + l + " " + f,
        preserveAspectRatio: "none"
      });
      return {
        span: dt([], [v], r),
        minWidth: 0,
        height: m
      };
    } else {
      var M = [], C = Ln[d];
      if (!C)
        throw new Error('No SVG data for "' + d + '".');
      var A = C[0], z = C[1], I = C[2], B = I / 1e3, $ = A.length, R, Y;
      if ($ === 1) {
        if (C.length !== 4)
          throw new Error('Expected 4-tuple for single-path SVG data "' + d + '".');
        R = ["hide-tail"], Y = [C[3]];
      } else if ($ === 2)
        R = ["halfarrow-left", "halfarrow-right"], Y = ["xMinYMin", "xMaxYMin"];
      else if ($ === 3)
        R = ["brace-left", "brace-center", "brace-right"], Y = ["xMinYMin", "xMidYMin", "xMaxYMin"];
      else
        throw new Error(`Correct katexImagesData or update code here to support
                    ` + $ + " children.");
      for (var q = 0; q < $; q++) {
        var K = new ht(A[q]), O = new et([K], {
          width: "400em",
          height: W(B),
          viewBox: "0 0 " + l + " " + I,
          preserveAspectRatio: Y[q] + " slice"
        }), Q = dt([R[q]], [O], r);
        if ($ === 1)
          return {
            span: Q,
            minWidth: z,
            height: B
          };
        Q.style.height = W(B), M.push(Q);
      }
      return {
        span: _(["katex-stretchy"], M, r),
        minWidth: z,
        height: B
      };
    }
  }
  var a = i(), n = a.span, o = a.minWidth, s = a.height;
  return n.height = s, n.style.height = W(s), o > 0 && (n.style.minWidth = W(o)), n;
}, Wn = function(t, r, i, a, n) {
  var o, s = t.height + t.depth + i + a;
  if (/fbox|color|angl/.test(r)) {
    if (o = _(["katex-stretchy", r], [], n), r === "fbox") {
      var l = n.color && n.getColor();
      l && (o.style.borderColor = l);
    }
  } else {
    var d = [];
    /^[bx]cancel$/.test(r) && d.push(new Yr({
      x1: "0",
      y1: "0",
      x2: "100%",
      y2: "100%",
      "stroke-width": "0.046em"
    })), /^x?cancel$/.test(r) && d.push(new Yr({
      x1: "0",
      y1: "100%",
      x2: "100%",
      y2: "0",
      "stroke-width": "0.046em"
    }));
    var c = new et(d, {
      width: "100%",
      height: W(s)
    });
    o = dt([], [c], n);
  }
  return o.height = s, o.style.height = W(s), o;
}, Yn = ["bin", "close", "inner", "open", "punct", "rel"], Xn = ["accent-token", "mathord", "op-token", "spacing", "textord"], Nn = new Set(Yn), qn = new Set(Xn);
function On(e) {
  return Nn.has(e);
}
function x(e, t) {
  if (!e || e.type !== t)
    throw new Error("Expected node of type " + t + ", but got " + (e ? "node of type " + e.type : String(e)));
  return e;
}
function hr(e) {
  var t = dr(e);
  if (!t)
    throw new Error("Expected node of symbol group type, but got " + (e ? "node of type " + e.type : String(e)));
  return t;
}
function dr(e) {
  return e.type === "atom" || qn.has(e.type) ? e : null;
}
function di(e, t, r) {
  var i = "";
  for (var a of e.body)
    if (a.type === "textord")
      i += a.text;
    else if (r && a.type === "spacing" && a.text === " ")
      i += " ";
    else
      throw new L(t, e);
  return i;
}
var Wa = (e) => {
  if (e instanceof De)
    return e;
  if (mn(e) && e.children.length === 1)
    return Wa(e.children[0]);
}, Ya = (e, t) => {
  var r, i, a;
  e && e.type === "supsub" ? (i = x(e.base, "accent"), r = i.base, e.base = r, a = un(te(e, t)), e.base = i) : (i = x(e, "accent"), r = i.base);
  var n = te(r, t.havingCrampedStyle()), o = i.isShifty && tt(r), s = 0;
  if (o) {
    var l, d;
    s = (l = (d = Wa(n)) == null ? void 0 : d.skew) != null ? l : 0;
  }
  var c = i.label === "\\c", f = c ? n.height + n.depth : Math.min(n.height, t.fontMetrics().xHeight), g;
  if (i.isStretchy)
    g = lr(i, t), g = re({
      positionType: "firstBaseline",
      children: [{
        type: "elem",
        elem: n
      }, {
        type: "elem",
        elem: g,
        wrapperClasses: ["svg-align"],
        wrapperStyle: s > 0 ? {
          width: "calc(100% - " + W(2 * s) + ")",
          marginLeft: W(2 * s)
        } : void 0
      }]
    });
  else {
    var m, w;
    i.label === "\\vec" ? (m = Ba("vec", t), w = za.vec[1]) : (m = or({
      type: "textord",
      mode: i.mode,
      text: i.label
    }, t), m = dn(m), m.italic = 0, w = m.width, c && (f += m.depth)), g = _(["accent-body"], [m]);
    var k = i.label === "\\textcircled";
    k && (g.classes.push("accent-full"), f = n.height);
    var v = s;
    k || (v -= w / 2), g.style.left = W(v), i.label === "\\textcircled" && (g.style.top = ".2em"), g = re({
      positionType: "firstBaseline",
      children: [{
        type: "elem",
        elem: n
      }, {
        type: "kern",
        size: -f
      }, {
        type: "elem",
        elem: g
      }]
    });
  }
  var M = _(["mord", "katex-accent"], [g], t);
  return a ? (a.children[0] = M, a.height = Math.max(M.height, a.height), a.classes[0] = "mord", a) : M;
}, Fn = (e, t) => {
  var r = e.isStretchy ? sr(e.label) : new D("mo", [Fe(e.label, e.mode)]), i = new D("mover", [se(e.base, t), r]);
  return i.setAttribute("accent", "true"), i;
}, Hn = new RegExp(["\\acute", "\\grave", "\\ddot", "\\tilde", "\\bar", "\\breve", "\\check", "\\hat", "\\vec", "\\dot", "\\mathring"].map((e) => "\\" + e).join("|"));
X({
  type: "accent",
  names: ["\\acute", "\\grave", "\\ddot", "\\tilde", "\\bar", "\\breve", "\\check", "\\hat", "\\vec", "\\dot", "\\mathring", "\\widecheck", "\\widehat", "\\widetilde", "\\overrightarrow", "\\overleftarrow", "\\Overrightarrow", "\\overleftrightarrow", "\\overgroup", "\\overlinesegment", "\\overleftharpoon", "\\overrightharpoon"],
  numArgs: 1,
  handler: (e, t) => {
    var r = Yt(t[0]), i = !Hn.test(e.funcName), a = !i || e.funcName === "\\widehat" || e.funcName === "\\widetilde" || e.funcName === "\\widecheck";
    return {
      type: "accent",
      mode: e.parser.mode,
      label: e.funcName,
      isStretchy: i,
      isShifty: a,
      base: r
    };
  },
  htmlBuilder: Ya,
  mathmlBuilder: Fn
});
X({
  type: "accent",
  names: ["\\'", "\\`", "\\^", "\\~", "\\=", "\\u", "\\.", '\\"', "\\c", "\\r", "\\H", "\\v", "\\textcircled"],
  numArgs: 1,
  allowedInText: !0,
  allowedInMath: !0,
  // unless in strict mode
  argTypes: ["primitive"],
  handler: (e, t) => {
    var r = t[0], i = e.parser.mode;
    return i === "math" && (e.parser.settings.reportNonstrict("mathVsTextAccents", "LaTeX's accent " + e.funcName + " works only in text mode"), i = "text"), {
      type: "accent",
      mode: i,
      label: e.funcName,
      isStretchy: !1,
      isShifty: !0,
      base: r
    };
  }
});
X({
  type: "accentUnder",
  names: ["\\underleftarrow", "\\underrightarrow", "\\underleftrightarrow", "\\undergroup", "\\underlinesegment", "\\utilde"],
  numArgs: 1,
  handler: (e, t) => {
    var r = e.parser, i = e.funcName, a = t[0];
    return {
      type: "accentUnder",
      mode: r.mode,
      label: i,
      base: a
    };
  },
  htmlBuilder: (e, t) => {
    var r = te(e.base, t), i = lr(e, t), a = e.label === "\\utilde" ? 0.12 : 0, n = re({
      positionType: "top",
      positionData: r.height,
      children: [{
        type: "elem",
        elem: i,
        wrapperClasses: ["svg-align"]
      }, {
        type: "kern",
        size: a
      }, {
        type: "elem",
        elem: r
      }]
    });
    return _(["mord", "accentunder"], [n], t);
  },
  mathmlBuilder: (e, t) => {
    var r = sr(e.label), i = new D("munder", [se(e.base, t), r]);
    return i.setAttribute("accentunder", "true"), i;
  }
});
var Zt = (e) => {
  var t = new D("mpadded", e ? [e] : []);
  return t.setAttribute("width", "+0.6em"), t.setAttribute("lspace", "0.3em"), t;
};
X({
  type: "xArrow",
  names: [
    "\\xleftarrow",
    "\\xrightarrow",
    "\\xLeftarrow",
    "\\xRightarrow",
    "\\xleftrightarrow",
    "\\xLeftrightarrow",
    "\\xhookleftarrow",
    "\\xhookrightarrow",
    "\\xmapsto",
    "\\xrightharpoondown",
    "\\xrightharpoonup",
    "\\xleftharpoondown",
    "\\xleftharpoonup",
    "\\xrightleftharpoons",
    "\\xleftrightharpoons",
    "\\xlongequal",
    "\\xtwoheadrightarrow",
    "\\xtwoheadleftarrow",
    "\\xtofrom",
    // The next 3 functions are here to support the mhchem extension.
    // Direct use of these functions is discouraged and may break someday.
    "\\xrightleftarrows",
    "\\xrightequilibrium",
    "\\xleftequilibrium",
    // The next 3 functions are here only to support the {CD} environment.
    "\\\\cdrightarrow",
    "\\\\cdleftarrow",
    "\\\\cdlongequal"
  ],
  numArgs: 1,
  numOptionalArgs: 1,
  handler(e, t, r) {
    var i = e.parser, a = e.funcName;
    return {
      type: "xArrow",
      mode: i.mode,
      label: a,
      body: t[0],
      below: r[0]
    };
  },
  htmlBuilder(e, t) {
    var r = t.style, i = t.havingStyle(r.sup()), a = It(te(e.body, i, t), t), n = e.label.slice(0, 2) === "\\x" ? "x" : "cd";
    a.classes.push(n + "-arrow-pad");
    var o;
    e.below && (i = t.havingStyle(r.sub()), o = It(te(e.below, i, t), t), o.classes.push(n + "-arrow-pad"));
    var s = lr(e, t), l = -t.fontMetrics().axisHeight + 0.5 * s.height, d = -t.fontMetrics().axisHeight - 0.5 * s.height - 0.111;
    (a.depth > 0.25 || e.label === "\\xleftequilibrium") && (d -= a.depth);
    var c;
    if (o) {
      var f = -t.fontMetrics().axisHeight + o.height + 0.5 * s.height + 0.111;
      c = re({
        positionType: "individualShift",
        children: [{
          type: "elem",
          elem: a,
          shift: d
        }, {
          type: "elem",
          elem: s,
          shift: l,
          wrapperClasses: ["svg-align"]
        }, {
          type: "elem",
          elem: o,
          shift: f
        }]
      });
    } else
      c = re({
        positionType: "individualShift",
        children: [{
          type: "elem",
          elem: a,
          shift: d
        }, {
          type: "elem",
          elem: s,
          shift: l,
          wrapperClasses: ["svg-align"]
        }]
      });
    return _(["mrel", "x-arrow"], [c], t);
  },
  mathmlBuilder(e, t) {
    var r = sr(e.label);
    r.setAttribute("minsize", e.label.charAt(0) === "x" ? "1.75em" : "3.0em");
    var i;
    if (e.body) {
      var a = Zt(se(e.body, t));
      if (e.below) {
        var n = Zt(se(e.below, t));
        i = new D("munderover", [r, n, a]);
      } else
        i = new D("mover", [r, a]);
    } else if (e.below) {
      var o = Zt(se(e.below, t));
      i = new D("munder", [r, o]);
    } else
      i = Zt(), i = new D("mover", [r, i]);
    return i;
  }
});
function Gn(e, t) {
  var r = Me(e.body, t, !0);
  return _([e.mclass], r, t);
}
function Un(e, t) {
  var r, i = Ye(e.body, t);
  return e.mclass === "minner" ? r = new D("mpadded", i) : e.mclass === "mord" ? e.isCharacterBox ? (r = i[0], r.type = "mi") : r = new D("mi", i) : (e.isCharacterBox ? (r = i[0], r.type = "mo") : r = new D("mo", i), e.mclass === "mbin" ? (r.attributes.lspace = "0.22em", r.attributes.rspace = "0.22em") : e.mclass === "mpunct" ? (r.attributes.lspace = "0em", r.attributes.rspace = "0.17em") : (e.mclass === "mopen" || e.mclass === "mclose") && (r.attributes.lspace = "0em", r.attributes.rspace = "0em")), r;
}
X({
  type: "mclass",
  names: ["\\mathord", "\\mathbin", "\\mathrel", "\\mathopen", "\\mathclose", "\\mathpunct", "\\mathinner"],
  numArgs: 1,
  primitive: !0,
  handler(e, t) {
    var r = e.parser, i = e.funcName, a = t[0];
    return {
      type: "mclass",
      mode: r.mode,
      mclass: "m" + i.slice(5),
      body: ke(a),
      isCharacterBox: tt(a)
    };
  },
  htmlBuilder: Gn,
  mathmlBuilder: Un
});
var ur = (e) => {
  var t = e.type === "ordgroup" && e.body.length ? e.body[0] : e;
  return t.type === "atom" && (t.family === "bin" || t.family === "rel") ? "m" + t.family : "mord";
};
X({
  type: "mclass",
  names: ["\\@binrel"],
  numArgs: 2,
  handler(e, t) {
    var r = e.parser;
    return {
      type: "mclass",
      mode: r.mode,
      mclass: ur(t[0]),
      body: ke(t[1]),
      isCharacterBox: tt(t[1])
    };
  }
});
X({
  type: "mclass",
  names: ["\\stackrel", "\\overset", "\\underset"],
  numArgs: 2,
  handler(e, t) {
    var r = e.parser, i = e.funcName, a = t[1], n = t[0], o;
    i !== "\\stackrel" ? o = ur(a) : o = "mrel";
    var s = {
      type: "op",
      mode: a.mode,
      limits: !0,
      alwaysHandleSupSub: !0,
      parentIsSupSub: !1,
      symbol: !1,
      suppressBaseShift: i !== "\\stackrel",
      body: ke(a)
    }, l = i === "\\underset" ? {
      type: "supsub",
      mode: n.mode,
      base: s,
      sub: n
    } : {
      type: "supsub",
      mode: n.mode,
      base: s,
      sup: n
    };
    return {
      type: "mclass",
      mode: r.mode,
      mclass: o,
      body: [l],
      isCharacterBox: tt(l)
    };
  }
});
X({
  type: "pmb",
  names: ["\\pmb"],
  numArgs: 1,
  allowedInText: !0,
  handler(e, t) {
    var r = e.parser;
    return {
      type: "pmb",
      mode: r.mode,
      mclass: ur(t[0]),
      body: ke(t[0])
    };
  },
  htmlBuilder(e, t) {
    var r = Me(e.body, t, !0), i = _([e.mclass], r, t);
    return i.style.textShadow = "0.02em 0.01em 0.04px", i;
  },
  mathmlBuilder(e, t) {
    var r = Ye(e.body, t), i = new D("mstyle", r);
    return i.setAttribute("style", "text-shadow: 0.02em 0.01em 0.04px"), i;
  }
});
var Vn = {
  ">": "\\\\cdrightarrow",
  "<": "\\\\cdleftarrow",
  "=": "\\\\cdlongequal",
  A: "\\uparrow",
  V: "\\downarrow",
  "|": "\\Vert",
  ".": "no arrow"
}, Ui = () => ({
  type: "styling",
  body: [],
  mode: "math",
  style: "display",
  resetFont: !0
}), Vi = (e) => e.type === "textord" && e.text === "@", jn = (e, t) => (e.type === "mathord" || e.type === "atom") && e.text === t;
function Kn(e, t, r) {
  var i = Vn[e];
  switch (i) {
    case "\\\\cdrightarrow":
    case "\\\\cdleftarrow":
      return r.callFunction(i, [t[0]], [t[1]]);
    case "\\uparrow":
    case "\\downarrow": {
      var a = r.callFunction("\\\\cdleft", [t[0]], []), n = {
        type: "atom",
        text: i,
        mode: "math",
        family: "rel"
      }, o = r.callFunction("\\Big", [n], []), s = r.callFunction("\\\\cdright", [t[1]], []), l = {
        type: "ordgroup",
        mode: "math",
        body: [a, o, s]
      };
      return r.callFunction("\\\\cdparent", [l], []);
    }
    case "\\\\cdlongequal":
      return r.callFunction("\\\\cdlongequal", [], []);
    case "\\Vert": {
      var d = {
        type: "textord",
        text: "\\Vert",
        mode: "math"
      };
      return r.callFunction("\\Big", [d], []);
    }
    default:
      return {
        type: "textord",
        text: " ",
        mode: "math"
      };
  }
}
function Zn(e) {
  var t = [];
  for (e.gullet.beginGroup(), e.gullet.macros.set("\\cr", "\\\\\\relax"), e.gullet.beginGroup(); ; ) {
    t.push(e.parseExpression(!1, "\\\\")), e.gullet.endGroup(), e.gullet.beginGroup();
    var r = e.fetch().text;
    if (r === "&" || r === "\\\\")
      e.consume();
    else if (r === "\\end") {
      t[t.length - 1].length === 0 && t.pop();
      break;
    } else
      throw new L("Expected \\\\ or \\cr or \\end", e.nextToken);
  }
  for (var i = [], a = [i], n = 0; n < t.length; n++) {
    for (var o = t[n], s = Ui(), l = 0; l < o.length; l++)
      if (!Vi(o[l]))
        s.body.push(o[l]);
      else {
        i.push(s), l += 1;
        var d = hr(o[l]).text, c = new Array(2);
        if (c[0] = {
          type: "ordgroup",
          mode: "math",
          body: []
        }, c[1] = {
          type: "ordgroup",
          mode: "math",
          body: []
        }, !"=|.".includes(d)) if ("<>AV".includes(d))
          for (var f = 0; f < 2; f++) {
            for (var g = !0, m = l + 1; m < o.length; m++) {
              if (jn(o[m], d)) {
                g = !1, l = m;
                break;
              }
              if (Vi(o[m]))
                throw new L("Missing a " + d + " character to complete a CD arrow.", o[m]);
              c[f].body.push(o[m]);
            }
            if (g)
              throw new L("Missing a " + d + " character to complete a CD arrow.", o[l]);
          }
        else
          throw new L('Expected one of "<>AV=|." after @', o[l]);
        var w = Kn(d, c, e), k = {
          type: "styling",
          body: [w],
          mode: "math",
          style: "display",
          // CD is always displaystyle.
          resetFont: !0
        };
        i.push(k), s = Ui();
      }
    n % 2 === 0 ? i.push(s) : i.shift(), i = [], a.push(i);
  }
  e.gullet.endGroup(), e.gullet.endGroup();
  var v = new Array(a[0].length).fill({
    type: "align",
    align: "c",
    pregap: 0.25,
    // CD package sets \enskip between columns.
    postgap: 0.25
    // So pre and post each get half an \enskip, i.e. 0.25em.
  });
  return {
    type: "array",
    mode: "math",
    body: a,
    arraystretch: 1,
    addJot: !0,
    rowGaps: [null],
    cols: v,
    colSeparationType: "CD",
    hLinesBeforeRow: new Array(a.length + 1).fill([])
  };
}
X({
  type: "cdlabel",
  names: ["\\\\cdleft", "\\\\cdright"],
  numArgs: 1,
  handler(e, t) {
    var r = e.parser, i = e.funcName;
    return {
      type: "cdlabel",
      mode: r.mode,
      side: i.slice(4),
      label: t[0]
    };
  },
  htmlBuilder(e, t) {
    var r = t.havingStyle(t.style.sup()), i = It(te(e.label, r, t), t);
    return i.classes.push("cd-label-" + e.side), i.style.bottom = W(0.8 - i.depth), i.height = 0, i.depth = 0, i;
  },
  mathmlBuilder(e, t) {
    var r = new D("mrow", [se(e.label, t)]);
    return r = new D("mpadded", [r]), r.setAttribute("width", "0"), e.side === "left" && r.setAttribute("lspace", "-1width"), r.setAttribute("voffset", "0.7em"), r = new D("mstyle", [r]), r.setAttribute("displaystyle", "false"), r.setAttribute("scriptlevel", "1"), r;
  }
});
X({
  type: "cdlabelparent",
  names: ["\\\\cdparent"],
  numArgs: 1,
  handler(e, t) {
    var r = e.parser;
    return {
      type: "cdlabelparent",
      mode: r.mode,
      fragment: t[0]
    };
  },
  htmlBuilder(e, t) {
    var r = It(te(e.fragment, t), t);
    return r.classes.push("cd-vert-arrow"), r;
  },
  mathmlBuilder(e, t) {
    return new D("mrow", [se(e.fragment, t)]);
  }
});
X({
  type: "textord",
  names: ["\\@char"],
  numArgs: 1,
  allowedInText: !0,
  handler(e, t) {
    var r = e.parser, i = x(t[0], "ordgroup"), a = di(i, "\\@char has non-numeric argument"), n = parseInt(a), o;
    if (isNaN(n))
      throw new L("\\@char has non-numeric argument " + a);
    if (n < 0 || n > 1114111)
      throw new L("\\@char with invalid code point " + a);
    return n <= 65535 ? o = String.fromCharCode(n) : (n -= 65536, o = String.fromCharCode((n >> 10) + 55296, (n & 1023) + 56320)), {
      type: "textord",
      mode: r.mode,
      text: o
    };
  }
});
var Jn = (e, t) => {
  var r = Me(e.body, t.withColor(e.color), !1);
  return it(r);
}, Qn = (e, t) => {
  var r = Ye(e.body, t.withColor(e.color)), i = new D("mstyle", r);
  return i.setAttribute("mathcolor", e.color), i;
};
X({
  type: "color",
  names: ["\\textcolor"],
  numArgs: 2,
  allowedInText: !0,
  argTypes: ["color", "original"],
  handler(e, t) {
    var r = e.parser, i = x(t[0], "color-token").color, a = t[1];
    return {
      type: "color",
      mode: r.mode,
      color: i,
      body: ke(a)
    };
  },
  htmlBuilder: Jn,
  mathmlBuilder: Qn
});
X({
  type: "color",
  names: ["\\color"],
  numArgs: 1,
  allowedInText: !0,
  argTypes: ["color"],
  handler(e, t) {
    var r = e.parser, i = e.breakOnTokenText, a = x(t[0], "color-token").color;
    r.gullet.macros.set("\\current@color", a);
    var n = r.parseExpression(!0, i);
    return {
      type: "color",
      mode: r.mode,
      color: a,
      body: n
    };
  }
});
X({
  type: "cr",
  names: ["\\\\"],
  numArgs: 0,
  numOptionalArgs: 0,
  allowedInText: !0,
  handler(e, t, r) {
    var i = e.parser, a = i.gullet.future().text === "[" ? i.parseSizeGroup(!0) : null, n = !i.settings.displayMode || !i.settings.useStrictBehavior("newLineInDisplayMode", "In LaTeX, \\\\ or \\newline does nothing in display mode");
    return {
      type: "cr",
      mode: i.mode,
      newLine: n,
      size: a && x(a, "size").value
    };
  },
  // The following builders are called only at the top level,
  // not within tabular/array environments.
  htmlBuilder(e, t) {
    var r = _(["mspace"], [], t);
    return e.newLine && (r.classes.push("katex-newline"), e.size && (r.style.marginTop = W(ve(e.size, t)))), r;
  },
  mathmlBuilder(e, t) {
    var r = new D("mspace");
    return e.newLine && (r.setAttribute("linebreak", "newline"), e.size && r.setAttribute("height", W(ve(e.size, t)))), r;
  }
});
var Kr = {
  "\\global": "\\global",
  "\\long": "\\\\globallong",
  "\\\\globallong": "\\\\globallong",
  "\\def": "\\gdef",
  "\\gdef": "\\gdef",
  "\\edef": "\\xdef",
  "\\xdef": "\\xdef",
  "\\let": "\\\\globallet",
  "\\futurelet": "\\\\globalfuture"
}, Xa = (e) => {
  var t = e.text;
  if (/^(?:[\\{}$&#^_]|EOF)$/.test(t))
    throw new L("Expected a control sequence", e);
  return t;
}, xn = (e) => {
  var t = e.gullet.popToken();
  return t.text === "=" && (t = e.gullet.popToken(), t.text === " " && (t = e.gullet.popToken())), t;
}, Na = (e, t, r, i) => {
  var a = e.gullet.macros.get(r.text);
  a == null && (r.noexpand = !0, a = {
    tokens: [r],
    numArgs: 0,
    // reproduce the same behavior in expansion
    unexpandable: !e.gullet.isExpandable(r.text)
  }), e.gullet.macros.set(t, a, i);
};
X({
  type: "internal",
  names: [
    "\\global",
    "\\long",
    "\\\\globallong"
    // can’t be entered directly
  ],
  numArgs: 0,
  allowedInText: !0,
  handler(e) {
    var t = e.parser, r = e.funcName;
    t.consumeSpaces();
    var i = t.fetch();
    if (Kr[i.text])
      return (r === "\\global" || r === "\\\\globallong") && (i.text = Kr[i.text]), x(t.parseFunction(), "internal");
    throw new L("Invalid token after macro prefix", i);
  }
});
X({
  type: "internal",
  names: ["\\def", "\\gdef", "\\edef", "\\xdef"],
  numArgs: 0,
  allowedInText: !0,
  primitive: !0,
  handler(e) {
    var t = e.parser, r = e.funcName, i = t.gullet.popToken(), a = i.text;
    if (/^(?:[\\{}$&#^_]|EOF)$/.test(a))
      throw new L("Expected a control sequence", i);
    for (var n = 0, o, s = [[]]; t.gullet.future().text !== "{"; )
      if (i = t.gullet.popToken(), i.text === "#") {
        if (t.gullet.future().text === "{") {
          o = t.gullet.future(), s[n].push("{");
          break;
        }
        if (i = t.gullet.popToken(), !/^[1-9]$/.test(i.text))
          throw new L('Invalid argument number "' + i.text + '"');
        if (parseInt(i.text) !== n + 1)
          throw new L('Argument number "' + i.text + '" out of order');
        n++, s.push([]);
      } else {
        if (i.text === "EOF")
          throw new L("Expected a macro definition");
        s[n].push(i.text);
      }
    var l = t.gullet.consumeArg(), d = l.tokens;
    return o && d.unshift(o), (r === "\\edef" || r === "\\xdef") && (d = t.gullet.expandTokens(d), d.reverse()), t.gullet.macros.set(a, {
      tokens: d,
      numArgs: n,
      delimiters: s
    }, r === Kr[r]), {
      type: "internal",
      mode: t.mode
    };
  }
});
X({
  type: "internal",
  names: [
    "\\let",
    "\\\\globallet"
    // can’t be entered directly
  ],
  numArgs: 0,
  allowedInText: !0,
  primitive: !0,
  handler(e) {
    var t = e.parser, r = e.funcName, i = Xa(t.gullet.popToken());
    t.gullet.consumeSpaces();
    var a = xn(t);
    return Na(t, i, a, r === "\\\\globallet"), {
      type: "internal",
      mode: t.mode
    };
  }
});
X({
  type: "internal",
  names: [
    "\\futurelet",
    "\\\\globalfuture"
    // can’t be entered directly
  ],
  numArgs: 0,
  allowedInText: !0,
  primitive: !0,
  handler(e) {
    var t = e.parser, r = e.funcName, i = Xa(t.gullet.popToken()), a = t.gullet.popToken(), n = t.gullet.popToken();
    return Na(t, i, n, r === "\\\\globalfuture"), t.gullet.pushToken(n), t.gullet.pushToken(a), {
      type: "internal",
      mode: t.mode
    };
  }
});
var _t = function(t, r, i) {
  var a = fe.math[t] && fe.math[t].replace, n = ni(a || t, r, i);
  if (!n)
    throw new Error("Unsupported symbol " + t + " and font size " + r + ".");
  return n;
}, ui = function(t, r, i, a) {
  var n = i.havingBaseStyle(r), o = _(a.concat(n.sizingClasses(i)), [t], i), s = n.sizeMultiplier / i.sizeMultiplier;
  return o.height *= s, o.depth *= s, o.maxFontSize = n.sizeMultiplier, o;
}, qa = function(t, r, i) {
  var a = r.havingBaseStyle(i), n = (1 - r.sizeMultiplier / a.sizeMultiplier) * r.fontMetrics().axisHeight;
  t.classes.push("delimcenter"), t.style.top = W(n), t.height -= n, t.depth += n;
}, eo = function(t, r, i, a, n, o) {
  var s = Be(t, "Main-Regular", n, a), l = ui(s, r, a, o);
  return qa(l, a, r), l;
}, to = function(t, r, i, a) {
  return Be(t, "Size" + r + "-Regular", i, a);
}, Oa = function(t, r, i, a, n, o) {
  var s = to(t, r, n, a), l = ui(_(["delimsizing", "size" + r], [s], a), U.TEXT, a, o);
  return i && qa(l, a, U.TEXT), l;
}, Mr = function(t, r, i) {
  var a;
  r === "Size1-Regular" ? a = "delim-size1" : a = "delim-size4";
  var n = _(["delimsizinginner", a], [_([], [Be(t, r, i)])]);
  return {
    type: "elem",
    elem: n
  };
}, Pr = function(t, r, i) {
  var a = Ve["Size4-Regular"][t.charCodeAt(0)] ? Ve["Size4-Regular"][t.charCodeAt(0)][4] : Ve["Size1-Regular"][t.charCodeAt(0)][4], n = new ht("inner", rn(t, Math.round(1e3 * r))), o = new et([n], {
    width: W(a),
    height: W(r),
    // Override CSS rule `.katex svg { width: 100% }`
    style: "width:" + W(a),
    viewBox: "0 0 " + 1e3 * a + " " + Math.round(1e3 * r),
    preserveAspectRatio: "xMinYMin"
  }), s = dt([], [o], i);
  return s.height = r, s.style.height = W(r), s.style.width = W(a), {
    type: "elem",
    elem: s
  };
}, Zr = 8e-3, Jt = {
  type: "kern",
  size: -1 * Zr
}, ro = /* @__PURE__ */ new Set(["|", "\\lvert", "\\rvert", "\\vert"]), io = /* @__PURE__ */ new Set(["\\|", "\\lVert", "\\rVert", "\\Vert"]), Fa = function(t, r, i, a, n, o) {
  var s, l, d, c, f = "", g = 0;
  s = d = c = t, l = null;
  var m = "Size1-Regular";
  t === "\\uparrow" ? d = c = "⏐" : t === "\\Uparrow" ? d = c = "‖" : t === "\\downarrow" ? s = d = "⏐" : t === "\\Downarrow" ? s = d = "‖" : t === "\\updownarrow" ? (s = "\\uparrow", d = "⏐", c = "\\downarrow") : t === "\\Updownarrow" ? (s = "\\Uparrow", d = "‖", c = "\\Downarrow") : ro.has(t) ? (d = "∣", f = "vert", g = 333) : io.has(t) ? (d = "∥", f = "doublevert", g = 556) : t === "[" || t === "\\lbrack" ? (s = "⎡", d = "⎢", c = "⎣", m = "Size4-Regular", f = "lbrack", g = 667) : t === "]" || t === "\\rbrack" ? (s = "⎤", d = "⎥", c = "⎦", m = "Size4-Regular", f = "rbrack", g = 667) : t === "\\lfloor" || t === "⌊" ? (d = s = "⎢", c = "⎣", m = "Size4-Regular", f = "lfloor", g = 667) : t === "\\lceil" || t === "⌈" ? (s = "⎡", d = c = "⎢", m = "Size4-Regular", f = "lceil", g = 667) : t === "\\rfloor" || t === "⌋" ? (d = s = "⎥", c = "⎦", m = "Size4-Regular", f = "rfloor", g = 667) : t === "\\rceil" || t === "⌉" ? (s = "⎤", d = c = "⎥", m = "Size4-Regular", f = "rceil", g = 667) : t === "(" || t === "\\lparen" ? (s = "⎛", d = "⎜", c = "⎝", m = "Size4-Regular", f = "lparen", g = 875) : t === ")" || t === "\\rparen" ? (s = "⎞", d = "⎟", c = "⎠", m = "Size4-Regular", f = "rparen", g = 875) : t === "\\{" || t === "\\lbrace" ? (s = "⎧", l = "⎨", c = "⎩", d = "⎪", m = "Size4-Regular") : t === "\\}" || t === "\\rbrace" ? (s = "⎫", l = "⎬", c = "⎭", d = "⎪", m = "Size4-Regular") : t === "\\lgroup" || t === "⟮" ? (s = "⎧", c = "⎩", d = "⎪", m = "Size4-Regular") : t === "\\rgroup" || t === "⟯" ? (s = "⎫", c = "⎭", d = "⎪", m = "Size4-Regular") : t === "\\lmoustache" || t === "⎰" ? (s = "⎧", c = "⎭", d = "⎪", m = "Size4-Regular") : (t === "\\rmoustache" || t === "⎱") && (s = "⎫", c = "⎩", d = "⎪", m = "Size4-Regular");
  var w = _t(s, m, n), k = w.height + w.depth, v = _t(d, m, n), M = v.height + v.depth, C = _t(c, m, n), A = C.height + C.depth, z = 0, I = 1;
  if (l !== null) {
    var B = _t(l, m, n);
    z = B.height + B.depth, I = 2;
  }
  var $ = k + A + z, R = Math.max(0, Math.ceil((r - $) / (I * M))), Y = $ + R * I * M, q = a.fontMetrics().axisHeight;
  i && (q *= a.sizeMultiplier);
  var K = Y / 2 - q, O = [];
  if (f.length > 0) {
    var Q = Y - k - A, G = Math.round(Y * 1e3), le = an(f, Math.round(Q * 1e3)), ue = new ht(f, le), J = W(g / 1e3), Z = W(G / 1e3), j = new et([ue], {
      width: J,
      height: Z,
      viewBox: "0 0 " + g + " " + G
    }), me = dt([], [j], a);
    me.height = G / 1e3, me.style.width = J, me.style.height = Z, O.push({
      type: "elem",
      elem: me
    });
  } else {
    if (O.push(Mr(c, m, n)), O.push(Jt), l === null) {
      var ae = Y - k - A + 2 * Zr;
      O.push(Pr(d, ae, a));
    } else {
      var Xe = (Y - k - A - z) / 2 + 2 * Zr;
      O.push(Pr(d, Xe, a)), O.push(Jt), O.push(Mr(l, m, n)), O.push(Jt), O.push(Pr(d, Xe, a));
    }
    O.push(Jt), O.push(Mr(s, m, n));
  }
  var ne = a.havingBaseStyle(U.TEXT), kt = re({
    positionType: "bottom",
    positionData: K,
    children: O
  });
  return ui(_(["delimsizing", "mult"], [kt], ne), U.TEXT, a, o);
}, Ar = 80, Ir = 0.08, zr = function(t, r, i, a, n) {
  var o = tn(t, a, i), s = new ht(t, o), l = new et([s], {
    // Note: 1000:1 ratio of viewBox to document em width.
    width: "400em",
    height: W(r),
    viewBox: "0 0 400000 " + i,
    preserveAspectRatio: "xMinYMin slice"
  });
  return dt(["hide-tail"], [l], n);
}, ao = function(t, r) {
  var i = r.havingBaseSizing(), a = ja("\\surd", t * i.sizeMultiplier, Va, i), n = i.sizeMultiplier, o = Math.max(0, r.minRuleThickness - r.fontMetrics().sqrtRuleThickness), s, l, d, c, f;
  return a.type === "small" ? (c = 1e3 + 1e3 * o + Ar, t < 1 ? n = 1 : t < 1.4 && (n = 0.7), l = (1 + o + Ir) / n, d = (1 + o) / n, s = zr("sqrtMain", l, c, o, r), s.style.minWidth = "0.853em", f = 0.833 / n) : a.type === "large" ? (c = (1e3 + Ar) * Rt[a.size], d = (Rt[a.size] + o) / n, l = (Rt[a.size] + o + Ir) / n, s = zr("sqrtSize" + a.size, l, c, o, r), s.style.minWidth = "1.02em", f = 1 / n) : (l = t + o + Ir, d = t + o, c = Math.floor(1e3 * t + o) + Ar, s = zr("sqrtTall", l, c, o, r), s.style.minWidth = "0.742em", f = 1.056), s.height = d, s.style.height = W(l), {
    span: s,
    advanceWidth: f,
    // Calculate the actual line width.
    // This actually should depend on the chosen font -- e.g. \boldmath
    // should use the thicker surd symbols from e.g. KaTeX_Main-Bold, and
    // have thicker rules.
    ruleWidth: (r.fontMetrics().sqrtRuleThickness + o) * n
  };
}, Ha = /* @__PURE__ */ new Set(["(", "\\lparen", ")", "\\rparen", "[", "\\lbrack", "]", "\\rbrack", "\\{", "\\lbrace", "\\}", "\\rbrace", "\\lfloor", "\\rfloor", "⌊", "⌋", "\\lceil", "\\rceil", "⌈", "⌉", "\\surd"]), no = /* @__PURE__ */ new Set(["\\uparrow", "\\downarrow", "\\updownarrow", "\\Uparrow", "\\Downarrow", "\\Updownarrow", "|", "\\|", "\\vert", "\\Vert", "\\lvert", "\\rvert", "\\lVert", "\\rVert", "\\lgroup", "\\rgroup", "⟮", "⟯", "\\lmoustache", "\\rmoustache", "⎰", "⎱"]), Ga = /* @__PURE__ */ new Set(["<", ">", "\\langle", "\\rangle", "/", "\\backslash", "\\lt", "\\gt"]), Rt = [0, 1.2, 1.8, 2.4, 3], Ua = function(t, r, i, a, n) {
  if (t === "<" || t === "\\lt" || t === "⟨" ? t = "\\langle" : (t === ">" || t === "\\gt" || t === "⟩") && (t = "\\rangle"), Ha.has(t) || Ga.has(t))
    return Oa(t, r, !1, i, a, n);
  if (no.has(t))
    return Fa(t, Rt[r], !1, i, a, n);
  throw new L("Illegal delimiter: '" + t + "'");
}, oo = [{
  type: "small",
  style: U.SCRIPTSCRIPT
}, {
  type: "small",
  style: U.SCRIPT
}, {
  type: "small",
  style: U.TEXT
}, {
  type: "large",
  size: 1
}, {
  type: "large",
  size: 2
}, {
  type: "large",
  size: 3
}, {
  type: "large",
  size: 4
}], so = [{
  type: "small",
  style: U.SCRIPTSCRIPT
}, {
  type: "small",
  style: U.SCRIPT
}, {
  type: "small",
  style: U.TEXT
}, {
  type: "stack"
}], Va = [{
  type: "small",
  style: U.SCRIPTSCRIPT
}, {
  type: "small",
  style: U.SCRIPT
}, {
  type: "small",
  style: U.TEXT
}, {
  type: "large",
  size: 1
}, {
  type: "large",
  size: 2
}, {
  type: "large",
  size: 3
}, {
  type: "large",
  size: 4
}, {
  type: "stack"
}], lo = function(t) {
  if (t.type === "small")
    return "Main-Regular";
  if (t.type === "large")
    return "Size" + t.size + "-Regular";
  if (t.type === "stack")
    return "Size4-Regular";
  var r = t.type;
  throw new Error("Add support for delim type '" + r + "' here.");
}, ja = function(t, r, i, a) {
  for (var n = Math.min(2, 3 - a.style.size), o = n; o < i.length; o++) {
    var s = i[o];
    if (s.type === "stack")
      break;
    var l = _t(t, lo(s), "math"), d = l.height + l.depth;
    if (s.type === "small") {
      var c = a.havingBaseStyle(s.style);
      d *= c.sizeMultiplier;
    }
    if (d > r)
      return s;
  }
  return i[i.length - 1];
}, Jr = function(t, r, i, a, n, o) {
  t === "<" || t === "\\lt" || t === "⟨" ? t = "\\langle" : (t === ">" || t === "\\gt" || t === "⟩") && (t = "\\rangle");
  var s;
  Ga.has(t) ? s = oo : Ha.has(t) ? s = Va : s = so;
  var l = ja(t, r, s, a);
  return l.type === "small" ? eo(t, l.style, i, a, n, o) : l.type === "large" ? Oa(t, l.size, i, a, n, o) : Fa(t, r, i, a, n, o);
}, Br = function(t, r, i, a, n, o) {
  var s = a.fontMetrics().axisHeight * a.sizeMultiplier, l = 901, d = 5 / a.fontMetrics().ptPerEm, c = Math.max(r - s, i + s), f = Math.max(
    // In real TeX, calculations are done using integral values which are
    // 65536 per pt, or 655360 per em. So, the division here truncates in
    // TeX but doesn't here, producing different results. If we wanted to
    // exactly match TeX's calculation, we could do
    //   Math.floor(655360 * maxDistFromAxis / 500) *
    //    delimiterFactor / 655360
    // (To see the difference, compare
    //    x^{x^{\left(\rule{0.1em}{0.68em}\right)}}
    // in TeX and KaTeX)
    c / 500 * l,
    2 * c - d
  );
  return Jr(t, f, !0, a, n, o);
}, ji = {
  "\\bigl": {
    mclass: "mopen",
    size: 1
  },
  "\\Bigl": {
    mclass: "mopen",
    size: 2
  },
  "\\biggl": {
    mclass: "mopen",
    size: 3
  },
  "\\Biggl": {
    mclass: "mopen",
    size: 4
  },
  "\\bigr": {
    mclass: "mclose",
    size: 1
  },
  "\\Bigr": {
    mclass: "mclose",
    size: 2
  },
  "\\biggr": {
    mclass: "mclose",
    size: 3
  },
  "\\Biggr": {
    mclass: "mclose",
    size: 4
  },
  "\\bigm": {
    mclass: "mrel",
    size: 1
  },
  "\\Bigm": {
    mclass: "mrel",
    size: 2
  },
  "\\biggm": {
    mclass: "mrel",
    size: 3
  },
  "\\Biggm": {
    mclass: "mrel",
    size: 4
  },
  "\\big": {
    mclass: "mord",
    size: 1
  },
  "\\Big": {
    mclass: "mord",
    size: 2
  },
  "\\bigg": {
    mclass: "mord",
    size: 3
  },
  "\\Bigg": {
    mclass: "mord",
    size: 4
  }
}, ho = /* @__PURE__ */ new Set(["(", "\\lparen", ")", "\\rparen", "[", "\\lbrack", "]", "\\rbrack", "\\{", "\\lbrace", "\\}", "\\rbrace", "\\lfloor", "\\rfloor", "⌊", "⌋", "\\lceil", "\\rceil", "⌈", "⌉", "<", ">", "\\langle", "⟨", "\\rangle", "⟩", "\\lt", "\\gt", "\\lvert", "\\rvert", "\\lVert", "\\rVert", "\\lgroup", "\\rgroup", "⟮", "⟯", "\\lmoustache", "\\rmoustache", "⎰", "⎱", "/", "\\backslash", "|", "\\vert", "\\|", "\\Vert", "\\uparrow", "\\Uparrow", "\\downarrow", "\\Downarrow", "\\updownarrow", "\\Updownarrow", "."]);
function Ki(e) {
  return "isMiddle" in e;
}
function mr(e, t) {
  var r = dr(e);
  if (r && ho.has(r.text))
    return r;
  throw r ? new L("Invalid delimiter '" + r.text + "' after '" + t.funcName + "'", e) : new L("Invalid delimiter type '" + e.type + "'", e);
}
X({
  type: "delimsizing",
  names: ["\\bigl", "\\Bigl", "\\biggl", "\\Biggl", "\\bigr", "\\Bigr", "\\biggr", "\\Biggr", "\\bigm", "\\Bigm", "\\biggm", "\\Biggm", "\\big", "\\Big", "\\bigg", "\\Bigg"],
  numArgs: 1,
  argTypes: ["primitive"],
  handler: (e, t) => {
    var r = mr(Yt(t[0]), e);
    return {
      type: "delimsizing",
      mode: e.parser.mode,
      size: ji[e.funcName].size,
      mclass: ji[e.funcName].mclass,
      delim: r.text
    };
  },
  htmlBuilder: (e, t) => e.delim === "." ? _([e.mclass]) : Ua(e.delim, e.size, t, e.mode, [e.mclass]),
  mathmlBuilder: (e) => {
    var t = [];
    e.delim !== "." && t.push(Fe(e.delim, e.mode));
    var r = new D("mo", t);
    e.mclass === "mopen" || e.mclass === "mclose" ? r.setAttribute("fence", "true") : r.setAttribute("fence", "false"), r.setAttribute("stretchy", "true");
    var i = W(Rt[e.size]);
    return r.setAttribute("minsize", i), r.setAttribute("maxsize", i), r;
  }
});
function Zi(e) {
  if (!e.body)
    throw new Error("Bug: The leftright ParseNode wasn't fully parsed.");
}
X({
  type: "leftright-right",
  names: ["\\right"],
  numArgs: 1,
  primitive: !0,
  handler: (e, t) => {
    var r = e.parser.gullet.macros.get("\\current@color");
    if (r && typeof r != "string")
      throw new L("\\current@color set to non-string in \\right");
    return {
      type: "leftright-right",
      mode: e.parser.mode,
      delim: mr(t[0], e).text,
      color: r
      // undefined if not set via \color
    };
  }
});
X({
  type: "leftright",
  names: ["\\left"],
  numArgs: 1,
  primitive: !0,
  handler: (e, t) => {
    var r = mr(t[0], e), i = e.parser;
    ++i.leftrightDepth;
    var a = i.parseExpression(!1);
    --i.leftrightDepth, i.expect("\\right", !1);
    var n = x(i.parseFunction(), "leftright-right");
    return {
      type: "leftright",
      mode: i.mode,
      body: a,
      left: r.text,
      right: n.delim,
      rightColor: n.color
    };
  },
  htmlBuilder: (e, t) => {
    Zi(e);
    for (var r = Me(e.body, t, !0, ["mopen", "mclose"]), i = 0, a = 0, n = !1, o = 0; o < r.length; o++) {
      var s = r[o];
      Ki(s) ? n = !0 : (i = Math.max(r[o].height, i), a = Math.max(r[o].depth, a));
    }
    i *= t.sizeMultiplier, a *= t.sizeMultiplier;
    var l;
    if (e.left === "." ? l = Xt(t, ["mopen"]) : l = Br(e.left, i, a, t, e.mode, ["mopen"]), r.unshift(l), n)
      for (var d = 1; d < r.length; d++) {
        var c = r[d];
        if (Ki(c)) {
          var f = c.isMiddle;
          r[d] = Br(f.delim, i, a, f.options, e.mode, []);
        }
      }
    var g;
    if (e.right === ".")
      g = Xt(t, ["mclose"]);
    else {
      var m = e.rightColor ? t.withColor(e.rightColor) : t;
      g = Br(e.right, i, a, m, e.mode, ["mclose"]);
    }
    return r.push(g), _(["minner"], r, t);
  },
  mathmlBuilder: (e, t) => {
    Zi(e);
    var r = Ye(e.body, t);
    if (e.left !== ".") {
      var i = new D("mo", [Fe(e.left, e.mode)]);
      i.setAttribute("fence", "true"), r.unshift(i);
    }
    if (e.right !== ".") {
      var a = new D("mo", [Fe(e.right, e.mode)]);
      a.setAttribute("fence", "true"), e.rightColor && a.setAttribute("mathcolor", e.rightColor), r.push(a);
    }
    return li(r);
  }
});
X({
  type: "middle",
  names: ["\\middle"],
  numArgs: 1,
  primitive: !0,
  handler: (e, t) => {
    var r = mr(t[0], e);
    if (!e.parser.leftrightDepth)
      throw new L("\\middle without preceding \\left", r);
    return {
      type: "middle",
      mode: e.parser.mode,
      delim: r.text
    };
  },
  htmlBuilder: (e, t) => {
    var r;
    return e.delim === "." ? r = Xt(t, []) : (r = Ua(e.delim, 1, t, e.mode, []), r.isMiddle = {
      delim: e.delim,
      options: t
    }), r;
  },
  mathmlBuilder: (e, t) => {
    var r = e.delim === "\\vert" || e.delim === "|" ? Fe("|", "text") : Fe(e.delim, e.mode), i = new D("mo", [r]);
    return i.setAttribute("fence", "true"), i.setAttribute("lspace", "0.05em"), i.setAttribute("rspace", "0.05em"), i;
  }
});
var uo = (e, t) => {
  var r = It(te(e.body, t), t), i = e.label.slice(1), a = t.sizeMultiplier, n, o, s = tt(e.body);
  if (i === "sout")
    n = _(["katex-stretchy", "katex-sout"]), n.height = t.fontMetrics().defaultRuleThickness / a, o = -0.5 * t.fontMetrics().xHeight;
  else if (i === "phase") {
    var l = ve({
      number: 0.6,
      unit: "pt"
    }, t), d = ve({
      number: 0.35,
      unit: "ex"
    }, t), c = t.havingBaseSizing();
    a = a / c.sizeMultiplier;
    var f = r.height + r.depth + l + d;
    r.style.paddingLeft = W(f / 2 + l);
    var g = Math.floor(1e3 * f * a), m = x0(g), w = new et([new ht("phase", m)], {
      width: "400em",
      height: W(g / 1e3),
      viewBox: "0 0 400000 " + g,
      preserveAspectRatio: "xMinYMin slice"
    });
    n = dt(["hide-tail"], [w], t), n.style.height = W(f), o = r.depth + l + d;
  } else {
    /cancel/.test(i) ? s || r.classes.push("cancel-pad") : i === "angl" ? r.classes.push("anglpad") : r.classes.push("boxpad");
    var k, v, M = 0;
    /box/.test(i) ? (M = Math.max(
      t.fontMetrics().fboxrule,
      // default
      t.minRuleThickness
    ), k = t.fontMetrics().fboxsep + (i === "colorbox" ? 0 : M), v = k) : i === "angl" ? (M = Math.max(t.fontMetrics().defaultRuleThickness, t.minRuleThickness), k = 4 * M, v = Math.max(0, 0.25 - r.depth)) : (k = s ? 0.2 : 0, v = k), n = Wn(r, i, k, v, t), /fbox|boxed|fcolorbox/.test(i) ? (n.style.borderStyle = "solid", n.style.borderWidth = W(M)) : i === "angl" && M !== 0.049 && (n.style.borderTopWidth = W(M), n.style.borderRightWidth = W(M)), o = r.depth + v, e.backgroundColor && (n.style.backgroundColor = e.backgroundColor, e.borderColor && (n.style.borderColor = e.borderColor));
  }
  var C;
  if (e.backgroundColor)
    C = re({
      positionType: "individualShift",
      children: [
        // Put the color background behind inner;
        {
          type: "elem",
          elem: n,
          shift: o
        },
        {
          type: "elem",
          elem: r,
          shift: 0
        }
      ]
    });
  else {
    var A = /cancel|phase/.test(i) ? ["svg-align"] : [];
    C = re({
      positionType: "individualShift",
      children: [
        // Write the \cancel stroke on top of inner.
        {
          type: "elem",
          elem: r,
          shift: 0
        },
        {
          type: "elem",
          elem: n,
          shift: o,
          wrapperClasses: A
        }
      ]
    });
  }
  return /cancel/.test(i) && (C.height = r.height, C.depth = r.depth), /cancel/.test(i) && !s ? _(["mord", "cancel-lap"], [C], t) : _(["mord"], [C], t);
}, mo = (e, t) => {
  var r, i = new D(e.label.includes("colorbox") ? "mpadded" : "menclose", [se(e.body, t)]);
  switch (e.label) {
    case "\\cancel":
      i.setAttribute("notation", "updiagonalstrike");
      break;
    case "\\bcancel":
      i.setAttribute("notation", "downdiagonalstrike");
      break;
    case "\\phase":
      i.setAttribute("notation", "phasorangle");
      break;
    case "\\sout":
      i.setAttribute("notation", "horizontalstrike");
      break;
    case "\\fbox":
      i.setAttribute("notation", "box");
      break;
    case "\\angl":
      i.setAttribute("notation", "actuarial");
      break;
    case "\\fcolorbox":
    case "\\colorbox":
      if (r = t.fontMetrics().fboxsep * t.fontMetrics().ptPerEm, i.setAttribute("width", "+" + 2 * r + "pt"), i.setAttribute("height", "+" + 2 * r + "pt"), i.setAttribute("lspace", r + "pt"), i.setAttribute("voffset", r + "pt"), e.label === "\\fcolorbox") {
        var a = Math.max(
          t.fontMetrics().fboxrule,
          // default
          t.minRuleThickness
        );
        i.setAttribute("style", "border: " + W(a) + " solid " + e.borderColor);
      }
      break;
    case "\\xcancel":
      i.setAttribute("notation", "updiagonalstrike downdiagonalstrike");
      break;
  }
  return e.backgroundColor && i.setAttribute("mathbackground", e.backgroundColor), i;
};
X({
  type: "enclose",
  names: ["\\colorbox"],
  numArgs: 2,
  allowedInText: !0,
  argTypes: ["color", "hbox"],
  handler(e, t, r) {
    var i = e.parser, a = e.funcName, n = x(t[0], "color-token").color, o = t[1];
    return {
      type: "enclose",
      mode: i.mode,
      label: a,
      backgroundColor: n,
      body: o
    };
  },
  htmlBuilder: uo,
  mathmlBuilder: mo
});
X({
  type: "enclose",
  names: ["\\fcolorbox"],
  numArgs: 3,
  allowedInText: !0,
  argTypes: ["color", "color", "hbox"],
  handler(e, t, r) {
    var i = e.parser, a = e.funcName, n = x(t[0], "color-token").color, o = x(t[1], "color-token").color, s = t[2];
    return {
      type: "enclose",
      mode: i.mode,
      label: a,
      backgroundColor: o,
      borderColor: n,
      body: s
    };
  }
});
X({
  type: "enclose",
  names: ["\\fbox"],
  numArgs: 1,
  argTypes: ["hbox"],
  allowedInText: !0,
  handler(e, t) {
    var r = e.parser;
    return {
      type: "enclose",
      mode: r.mode,
      label: "\\fbox",
      body: t[0]
    };
  }
});
X({
  type: "enclose",
  names: ["\\cancel", "\\bcancel", "\\xcancel", "\\phase"],
  numArgs: 1,
  handler(e, t) {
    var r = e.parser, i = e.funcName, a = t[0];
    return {
      type: "enclose",
      mode: r.mode,
      label: i,
      body: a
    };
  }
});
X({
  type: "enclose",
  names: ["\\sout"],
  numArgs: 1,
  allowedInText: !0,
  handler(e, t) {
    var r = e.parser, i = e.funcName;
    r.mode === "math" && r.settings.reportNonstrict("mathVsSout", "LaTeX's \\sout works only in text mode");
    var a = t[0];
    return {
      type: "enclose",
      mode: r.mode,
      label: i,
      body: a
    };
  }
});
X({
  type: "enclose",
  names: ["\\angl"],
  numArgs: 1,
  argTypes: ["hbox"],
  allowedInText: !1,
  handler(e, t) {
    var r = e.parser;
    return {
      type: "enclose",
      mode: r.mode,
      label: "\\angl",
      body: t[0]
    };
  }
});
var Ka = {};
function je(e) {
  for (var t = e.type, r = e.names, i = e.props, a = e.handler, n = e.htmlBuilder, o = e.mathmlBuilder, s = {
    type: t,
    numArgs: i.numArgs || 0,
    allowedInText: !1,
    numOptionalArgs: 0,
    handler: a
  }, l = 0; l < r.length; ++l)
    Ka[r[l]] = s;
  n && (Dt[t] = n), o && (Wt[t] = o);
}
var Za = {};
function y(e, t) {
  Za[e] = t;
}
class _e {
  // End offset, zero-based exclusive.
  constructor(t, r, i) {
    this.lexer = void 0, this.start = void 0, this.end = void 0, this.lexer = t, this.start = r, this.end = i;
  }
  /**
   * Merges two `SourceLocation`s from location providers, given they are
   * provided in order of appearance.
   * - Returns the first one's location if only the first is provided.
   * - Returns a merged range of the first and the last if both are provided
   *   and their lexers match.
   * - Otherwise, returns null.
   */
  static range(t, r) {
    return r ? !t || !t.loc || !r.loc || t.loc.lexer !== r.loc.lexer ? null : new _e(t.loc.lexer, t.loc.start, r.loc.end) : t && t.loc;
  }
}
class Le {
  // used in \noexpand
  constructor(t, r) {
    this.text = void 0, this.loc = void 0, this.noexpand = void 0, this.treatAsRelax = void 0, this.text = t, this.loc = r;
  }
  /**
   * Given a pair of tokens (this and endToken), compute a `Token` encompassing
   * the whole input range enclosed by these two.
   */
  range(t, r) {
    return new Le(r, _e.range(this, t));
  }
}
function Ji(e) {
  var t = [];
  e.consumeSpaces();
  var r = e.fetch().text;
  for (r === "\\relax" && (e.consume(), e.consumeSpaces(), r = e.fetch().text); r === "\\hline" || r === "\\hdashline"; )
    e.consume(), t.push(r === "\\hdashline"), e.consumeSpaces(), r = e.fetch().text;
  return t;
}
var cr = (e) => {
  var t = e.parser.settings;
  if (!t.displayMode)
    throw new L("{" + e.envName + "} can be used only in display mode.");
}, co = /* @__PURE__ */ new Set(["gather", "gather*"]);
function mi(e) {
  if (!e.includes("ed"))
    return !e.includes("*");
}
function ct(e, t, r) {
  var i = t.hskipBeforeAndAfter, a = t.addJot, n = t.cols, o = t.arraystretch, s = t.colSeparationType, l = t.autoTag, d = t.singleRow, c = t.emptySingleRow, f = t.maxNumCols, g = t.leqno;
  if (e.gullet.beginGroup(), d || e.gullet.macros.set("\\cr", "\\\\\\relax"), !o) {
    var m = e.gullet.expandMacroAsText("\\arraystretch");
    if (m == null)
      o = 1;
    else if (o = parseFloat(m), !o || o < 0)
      throw new L("Invalid \\arraystretch: " + m);
  }
  e.gullet.beginGroup();
  var w = [], k = [w], v = [], M = [], C = l != null ? [] : void 0;
  function A() {
    l && e.gullet.macros.set("\\@eqnsw", "1", !0);
  }
  function z() {
    C && (e.gullet.macros.get("\\df@tag") ? (C.push(e.subparse([new Le("\\df@tag")])), e.gullet.macros.set("\\df@tag", void 0, !0)) : C.push(!!l && e.gullet.macros.get("\\@eqnsw") === "1"));
  }
  for (A(), M.push(Ji(e)); ; ) {
    var I = e.parseExpression(!1, d ? "\\end" : "\\\\");
    e.gullet.endGroup(), e.gullet.beginGroup();
    var B = {
      type: "ordgroup",
      mode: e.mode,
      body: I
    };
    r && (B = {
      type: "styling",
      mode: e.mode,
      style: r,
      resetFont: !0,
      body: [B]
    }), w.push(B);
    var $ = e.fetch().text;
    if ($ === "&") {
      if (f && w.length === f) {
        if (d || s)
          throw new L("Too many tab characters: &", e.nextToken);
        e.settings.reportNonstrict("textEnv", "Too few columns specified in the {array} column argument.");
      }
      e.consume();
    } else if ($ === "\\end") {
      z(), w.length === 1 && B.type === "styling" && B.body.length === 1 && B.body[0].type === "ordgroup" && B.body[0].body.length === 0 && (k.length > 1 || !c) && !Array.isArray(C == null ? void 0 : C[C.length - 1]) && k.pop(), M.length < k.length + 1 && M.push([]);
      break;
    } else if ($ === "\\\\") {
      e.consume();
      var R = void 0;
      e.gullet.future().text !== " " && (R = e.parseSizeGroup(!0)), v.push(R ? R.value : null), z(), M.push(Ji(e)), w = [], k.push(w), A();
    } else
      throw new L("Expected & or \\\\ or \\cr or \\end", e.nextToken);
  }
  return e.gullet.endGroup(), e.gullet.endGroup(), {
    type: "array",
    mode: e.mode,
    addJot: a,
    arraystretch: o,
    body: k,
    cols: n,
    rowGaps: v,
    hskipBeforeAndAfter: i,
    hLinesBeforeRow: M,
    colSeparationType: s,
    tags: C,
    leqno: g
  };
}
function ci(e) {
  return e.slice(0, 1) === "d" ? "display" : "text";
}
var Ke = function(t, r) {
  var i, a, n = t.body.length, o = t.hLinesBeforeRow, s = 0, l = new Array(n), d = [], c = Math.max(
    // From LaTeX \showthe\arrayrulewidth. Equals 0.04 em.
    r.fontMetrics().arrayRuleWidth,
    r.minRuleThickness
  ), f = 1 / r.fontMetrics().ptPerEm, g = 5 * f;
  if (t.colSeparationType && t.colSeparationType === "small") {
    var m = r.havingStyle(U.SCRIPT).sizeMultiplier;
    g = 0.2778 * (m / r.sizeMultiplier);
  }
  var w = t.colSeparationType === "CD" ? ve({
    number: 3,
    unit: "ex"
  }, r) : 12 * f, k = 3 * f, v = t.arraystretch * w, M = 0.7 * v, C = 0.3 * v, A = 0;
  function z(Ht) {
    for (var Gt = 0; Gt < Ht.length; ++Gt)
      Gt > 0 && (A += 0.25), d.push({
        pos: A,
        isDashed: Ht[Gt]
      });
  }
  for (z(o[0]), i = 0; i < t.body.length; ++i) {
    var I = t.body[i], B = M, $ = C;
    s < I.length && (s = I.length);
    var R = {
      cells: new Array(I.length),
      height: 0,
      depth: 0,
      pos: 0
    };
    for (a = 0; a < I.length; ++a) {
      var Y = te(I[a], r);
      $ < Y.depth && ($ = Y.depth), B < Y.height && (B = Y.height), R.cells[a] = Y;
    }
    var q = t.rowGaps[i], K = 0;
    q && (K = ve(q, r), K > 0 && (K += C, $ < K && ($ = K), K = 0)), t.addJot && i < t.body.length - 1 && ($ += k), R.height = B, R.depth = $, A += B, R.pos = A, A += $ + K, l[i] = R, z(o[i + 1]);
  }
  var O = A / 2 + r.fontMetrics().axisHeight, Q = t.cols || [], G = [], le, ue, J = [];
  if (t.tags && t.tags.some((Ht) => Ht))
    for (i = 0; i < n; ++i) {
      var Z = l[i], j = Z.pos - O, me = t.tags[i], ae = void 0;
      me === !0 ? ae = _(["eqn-num"], [], r) : me === !1 ? ae = _([], [], r) : ae = _([], Me(me, r, !0), r), ae.depth = Z.depth, ae.height = Z.height, J.push({
        type: "elem",
        elem: ae,
        shift: j
      });
    }
  for (
    a = 0, ue = 0;
    // Continue while either there are more columns or more column
    // descriptions, so trailing separators don't get lost.
    a < s || ue < Q.length;
    ++a, ++ue
  ) {
    for (var Xe, ne = Q[ue], kt = !0; ((ki = ne) == null ? void 0 : ki.type) === "separator"; ) {
      var ki;
      if (kt || (le = _(["arraycolsep"], []), le.style.width = W(r.fontMetrics().doubleRuleSep), G.push(le)), ne.separator === "|" || ne.separator === ":") {
        var b0 = ne.separator === "|" ? "solid" : "dashed", St = _(["vertical-separator"], [], r);
        St.style.height = W(A), St.style.borderRightWidth = W(c), St.style.borderRightStyle = b0, St.style.margin = "0 " + W(-c / 2);
        var Si = A - O;
        Si && (St.style.verticalAlign = W(-Si)), G.push(St);
      } else
        throw new L("Invalid separator type: " + ne.separator);
      ue++, ne = Q[ue], kt = !1;
    }
    if (!(a >= s)) {
      var Tt = void 0;
      if (a > 0 || t.hskipBeforeAndAfter) {
        var Ti, Ci;
        Tt = (Ti = (Ci = ne) == null ? void 0 : Ci.pregap) != null ? Ti : g, Tt !== 0 && (le = _(["arraycolsep"], []), le.style.width = W(Tt), G.push(le));
      }
      var Mi = [];
      for (i = 0; i < n; ++i) {
        var qt = l[i], Ot = qt.cells[a];
        if (Ot) {
          var w0 = qt.pos - O;
          Ot.depth = qt.depth, Ot.height = qt.height, Mi.push({
            type: "elem",
            elem: Ot,
            shift: w0
          });
        }
      }
      var k0 = re({
        positionType: "individualShift",
        children: Mi
      }), S0 = _(["col-align-" + (((Xe = ne) == null ? void 0 : Xe.align) || "c")], [k0]);
      if (G.push(S0), a < s - 1 || t.hskipBeforeAndAfter) {
        var Pi, Ai;
        Tt = (Pi = (Ai = ne) == null ? void 0 : Ai.postgap) != null ? Pi : g, Tt !== 0 && (le = _(["arraycolsep"], []), le.style.width = W(Tt), G.push(le));
      }
    }
  }
  var Ft = _(["mtable"], G);
  if (d.length > 0) {
    for (var T0 = At("katex-hline", r, c), C0 = At("katex-hdashline", r, c), yr = [{
      type: "elem",
      elem: Ft,
      shift: 0
    }]; d.length > 0; ) {
      var Ii = d.pop(), zi = Ii.pos - O;
      Ii.isDashed ? yr.push({
        type: "elem",
        elem: C0,
        shift: zi
      }) : yr.push({
        type: "elem",
        elem: T0,
        shift: zi
      });
    }
    Ft = re({
      positionType: "individualShift",
      children: yr
    });
  }
  if (J.length === 0)
    return _(["mord"], [Ft], r);
  var M0 = re({
    positionType: "individualShift",
    children: J
  }), P0 = _(["katex-tag"], [M0], r);
  return it([Ft, P0]);
}, fo = {
  c: "center ",
  l: "left ",
  r: "right "
}, Ze = function(t, r) {
  for (var i = [], a = new D("mtd", [], ["mtr-glue"]), n = new D("mtd", [], ["mml-eqn-num"]), o = 0; o < t.body.length; o++) {
    for (var s = t.body[o], l = [], d = 0; d < s.length; d++)
      l.push(new D("mtd", [se(s[d], r)]));
    t.tags && t.tags[o] && (l.unshift(a), l.push(a), t.leqno ? l.unshift(n) : l.push(n)), i.push(new D("mtr", l));
  }
  var c = new D("mtable", i), f = t.arraystretch === 0.5 ? 0.1 : 0.16 + t.arraystretch - 1 + (t.addJot ? 0.09 : 0);
  c.setAttribute("rowspacing", W(f));
  var g = "", m = "";
  if (t.cols && t.cols.length > 0) {
    var w = t.cols, k = "", v = !1, M = 0, C = w.length;
    w[0].type === "separator" && (g += "top ", M = 1), w[w.length - 1].type === "separator" && (g += "bottom ", C -= 1);
    for (var A = M; A < C; A++) {
      var z = w[A];
      z.type === "align" ? (m += fo[z.align], v && (k += "none "), v = !0) : z.type === "separator" && v && (k += z.separator === "|" ? "solid " : "dashed ", v = !1);
    }
    c.setAttribute("columnalign", m.trim()), /[sd]/.test(k) && c.setAttribute("columnlines", k.trim());
  }
  if (t.colSeparationType === "align") {
    for (var I = t.cols || [], B = "", $ = 1; $ < I.length; $++)
      B += $ % 2 ? "0em " : "1em ";
    c.setAttribute("columnspacing", B.trim());
  } else t.colSeparationType === "alignat" || t.colSeparationType === "gather" ? c.setAttribute("columnspacing", "0em") : t.colSeparationType === "small" ? c.setAttribute("columnspacing", "0.2778em") : t.colSeparationType === "CD" ? c.setAttribute("columnspacing", "0.5em") : c.setAttribute("columnspacing", "1em");
  var R = "", Y = t.hLinesBeforeRow;
  g += Y[0].length > 0 ? "left " : "", g += Y[Y.length - 1].length > 0 ? "right " : "";
  for (var q = 1; q < Y.length - 1; q++)
    R += Y[q].length === 0 ? "none " : Y[q][0] ? "dashed " : "solid ";
  return /[sd]/.test(R) && c.setAttribute("rowlines", R.trim()), g !== "" && (c = new D("menclose", [c]), c.setAttribute("notation", g.trim())), t.arraystretch && t.arraystretch < 1 && (c = new D("mstyle", [c]), c.setAttribute("scriptlevel", "1")), c;
}, Ja = function(t, r) {
  t.envName.includes("ed") || cr(t);
  var i = [], a = t.envName === "split", n = ct(t.parser, {
    cols: i,
    addJot: !0,
    autoTag: a ? void 0 : mi(t.envName),
    emptySingleRow: !0,
    colSeparationType: t.envName.includes("at") ? "alignat" : "align",
    maxNumCols: a ? 2 : void 0,
    leqno: t.parser.settings.leqno
  }, "display"), o = 0, s = 0, l = {
    type: "ordgroup",
    mode: t.mode,
    body: []
  };
  if (r[0] && r[0].type === "ordgroup") {
    var d = "Number of columns should be a positive integer", c = di(r[0], d);
    if (!/^[0-9]+$/.test(c) || Number(c) < 1)
      throw new L(d, r[0]);
    o = Number(c), s = o * 2;
  }
  var f = !s;
  n.body.forEach(function(k) {
    for (var v = 1; v < k.length; v += 2) {
      var M = x(k[v], "styling"), C = x(M.body[0], "ordgroup");
      C.body.unshift(l);
    }
    if (f)
      s < k.length && (s = k.length);
    else {
      var A = k.length / 2;
      if (o < A)
        throw new L("Too many math in a row: " + ("expected " + o + ", but got " + A), k[0]);
    }
  });
  for (var g = 0; g < s; ++g) {
    var m = "r", w = 0;
    g % 2 === 1 ? m = "l" : g > 0 && f && (w = 1), i[g] = {
      type: "align",
      align: m,
      pregap: w,
      postgap: 0
    };
  }
  return n.colSeparationType = f ? "align" : "alignat", n;
};
je({
  type: "array",
  names: ["array", "darray"],
  props: {
    numArgs: 1
  },
  handler(e, t) {
    var r = dr(t[0]), i = r ? [t[0]] : x(t[0], "ordgroup").body, a = i.map(function(o) {
      var s = hr(o), l = s.text;
      if ("lcr".includes(l))
        return {
          type: "align",
          align: l
        };
      if (l === "|")
        return {
          type: "separator",
          separator: "|"
        };
      if (l === ":")
        return {
          type: "separator",
          separator: ":"
        };
      throw new L("Unknown column alignment: " + l, o);
    }), n = {
      cols: a,
      hskipBeforeAndAfter: !0,
      // \@preamble in lttab.dtx
      maxNumCols: a.length
    };
    return ct(e.parser, n, ci(e.envName));
  },
  htmlBuilder: Ke,
  mathmlBuilder: Ze
});
je({
  type: "array",
  names: ["matrix", "pmatrix", "bmatrix", "Bmatrix", "vmatrix", "Vmatrix", "matrix*", "pmatrix*", "bmatrix*", "Bmatrix*", "vmatrix*", "Vmatrix*"],
  props: {
    numArgs: 0
  },
  handler(e) {
    var t = {
      matrix: null,
      pmatrix: ["(", ")"],
      bmatrix: ["[", "]"],
      Bmatrix: ["\\{", "\\}"],
      vmatrix: ["|", "|"],
      Vmatrix: ["\\Vert", "\\Vert"]
    }[e.envName.replace("*", "")], r = "c", i = {
      hskipBeforeAndAfter: !1,
      cols: [{
        type: "align",
        align: r
      }]
    };
    if (e.envName.charAt(e.envName.length - 1) === "*") {
      var a = e.parser;
      if (a.consumeSpaces(), a.fetch().text === "[") {
        if (a.consume(), a.consumeSpaces(), r = a.fetch().text, !"lcr".includes(r))
          throw new L("Expected l or c or r", a.nextToken);
        a.consume(), a.consumeSpaces(), a.expect("]"), a.consume(), i.cols = [{
          type: "align",
          align: r
        }];
      }
    }
    var n = ct(e.parser, i, ci(e.envName)), o = Math.max(0, ...n.body.map((s) => s.length));
    return n.cols = new Array(o).fill({
      type: "align",
      align: r
    }), t ? {
      type: "leftright",
      mode: e.mode,
      body: [n],
      left: t[0],
      right: t[1],
      rightColor: void 0
      // \right uninfluenced by \color in array
    } : n;
  },
  htmlBuilder: Ke,
  mathmlBuilder: Ze
});
je({
  type: "array",
  names: ["smallmatrix"],
  props: {
    numArgs: 0
  },
  handler(e) {
    var t = {
      arraystretch: 0.5
    }, r = ct(e.parser, t, "script");
    return r.colSeparationType = "small", r;
  },
  htmlBuilder: Ke,
  mathmlBuilder: Ze
});
je({
  type: "array",
  names: ["subarray"],
  props: {
    numArgs: 1
  },
  handler(e, t) {
    var r = dr(t[0]), i = r ? [t[0]] : x(t[0], "ordgroup").body, a = i.map(function(s) {
      var l = hr(s), d = l.text;
      if ("lc".includes(d))
        return {
          type: "align",
          align: d
        };
      throw new L("Unknown column alignment: " + d, s);
    });
    if (a.length > 1)
      throw new L("{subarray} can contain only one column");
    var n = {
      cols: a,
      hskipBeforeAndAfter: !1,
      arraystretch: 0.5
    }, o = ct(e.parser, n, "script");
    if (o.body.length > 0 && o.body[0].length > 1)
      throw new L("{subarray} can contain only one column");
    return o;
  },
  htmlBuilder: Ke,
  mathmlBuilder: Ze
});
je({
  type: "array",
  names: ["cases", "dcases", "rcases", "drcases"],
  props: {
    numArgs: 0
  },
  handler(e) {
    var t = {
      arraystretch: 1.2,
      cols: [{
        type: "align",
        align: "l",
        pregap: 0,
        // TODO(kevinb) get the current style.
        // For now we use the metrics for TEXT style which is what we were
        // doing before.  Before attempting to get the current style we
        // should look at TeX's behavior especially for \over and matrices.
        postgap: 1
        /* 1em quad */
      }, {
        type: "align",
        align: "l",
        pregap: 0,
        postgap: 0
      }]
    }, r = ct(e.parser, t, ci(e.envName));
    return {
      type: "leftright",
      mode: e.mode,
      body: [r],
      left: e.envName.includes("r") ? "." : "\\{",
      right: e.envName.includes("r") ? "\\}" : ".",
      rightColor: void 0
    };
  },
  htmlBuilder: Ke,
  mathmlBuilder: Ze
});
je({
  type: "array",
  names: ["align", "align*", "aligned", "split"],
  props: {
    numArgs: 0
  },
  handler: Ja,
  htmlBuilder: Ke,
  mathmlBuilder: Ze
});
je({
  type: "array",
  names: ["gathered", "gather", "gather*"],
  props: {
    numArgs: 0
  },
  handler(e) {
    co.has(e.envName) && cr(e);
    var t = {
      cols: [{
        type: "align",
        align: "c"
      }],
      addJot: !0,
      colSeparationType: "gather",
      autoTag: mi(e.envName),
      emptySingleRow: !0,
      leqno: e.parser.settings.leqno
    };
    return ct(e.parser, t, "display");
  },
  htmlBuilder: Ke,
  mathmlBuilder: Ze
});
je({
  type: "array",
  names: ["alignat", "alignat*", "alignedat"],
  props: {
    numArgs: 1
  },
  handler: Ja,
  htmlBuilder: Ke,
  mathmlBuilder: Ze
});
je({
  type: "array",
  names: ["equation", "equation*"],
  props: {
    numArgs: 0
  },
  handler(e) {
    cr(e);
    var t = {
      autoTag: mi(e.envName),
      emptySingleRow: !0,
      singleRow: !0,
      maxNumCols: 1,
      leqno: e.parser.settings.leqno
    };
    return ct(e.parser, t, "display");
  },
  htmlBuilder: Ke,
  mathmlBuilder: Ze
});
je({
  type: "array",
  names: ["CD"],
  props: {
    numArgs: 0
  },
  handler(e) {
    return cr(e), Zn(e.parser);
  },
  htmlBuilder: Ke,
  mathmlBuilder: Ze
});
y("\\nonumber", "\\gdef\\@eqnsw{0}");
y("\\notag", "\\nonumber");
X({
  type: "text",
  // Doesn't matter what this is.
  names: ["\\hline", "\\hdashline"],
  numArgs: 0,
  allowedInText: !0,
  allowedInMath: !0,
  handler(e, t) {
    throw new L(e.funcName + " valid only within array environment");
  }
});
var Qi = Ka;
X({
  type: "environment",
  names: ["\\begin", "\\end"],
  numArgs: 1,
  argTypes: ["text"],
  handler(e, t) {
    var r = e.parser, i = e.funcName, a = t[0];
    if (a.type !== "ordgroup")
      throw new L("Invalid environment name", a);
    var n = di(a, "Environment name should contain only text characters and spaces", !0);
    if (i === "\\begin") {
      if (!Object.prototype.hasOwnProperty.call(Qi, n))
        throw new L("No such environment: " + n, a);
      var o = Qi[n], s = r.parseArguments("\\begin{" + n + "}", o), l = s.args, d = s.optArgs, c = {
        mode: r.mode,
        envName: n,
        parser: r
      }, f = o.handler(c, l, d);
      r.expect("\\end", !1);
      var g = r.nextToken, m = x(r.parseFunction(), "environment");
      if (m.name !== n)
        throw new L("Mismatch: \\begin{" + n + "} matched by \\end{" + m.name + "}", g);
      return f;
    }
    return {
      type: "environment",
      mode: r.mode,
      name: n,
      nameGroup: a
    };
  }
});
var po = (e, t) => {
  var r = e.font, i = t.withFont(r);
  return te(e.body, i);
}, go = (e, t) => {
  var r = e.font, i = t.withFont(r);
  return se(e.body, i);
}, xi = {
  "\\Bbb": "\\mathbb",
  "\\bold": "\\mathbf",
  "\\frak": "\\mathfrak"
};
X({
  type: "font",
  names: [
    // styles, except \boldsymbol defined below
    "\\mathrm",
    "\\mathit",
    "\\mathbf",
    "\\mathnormal",
    "\\mathsfit",
    // families
    "\\mathbb",
    "\\mathcal",
    "\\mathfrak",
    "\\mathscr",
    "\\mathsf",
    "\\mathtt",
    // aliases, except \bm defined below
    "\\Bbb",
    "\\bold",
    "\\frak"
  ],
  numArgs: 1,
  allowedInArgument: !0,
  handler: (e, t) => {
    var r = e.parser, i = e.funcName, a = Yt(t[0]), n = i in xi ? xi[i] : i;
    return {
      type: "font",
      mode: r.mode,
      font: n.slice(1),
      body: a
    };
  },
  htmlBuilder: po,
  mathmlBuilder: go
});
X({
  type: "mclass",
  names: ["\\boldsymbol", "\\bm"],
  numArgs: 1,
  handler: (e, t) => {
    var r = e.parser, i = t[0];
    return {
      type: "mclass",
      mode: r.mode,
      mclass: ur(i),
      body: [{
        type: "font",
        mode: r.mode,
        font: "boldsymbol",
        body: i
      }],
      isCharacterBox: tt(i)
    };
  }
});
X({
  type: "font",
  names: ["\\rm", "\\sf", "\\tt", "\\bf", "\\it", "\\cal"],
  numArgs: 0,
  allowedInText: !0,
  handler: (e, t) => {
    var r = e.parser, i = e.funcName, a = e.breakOnTokenText, n = r.mode, o = r.parseExpression(!0, a);
    return {
      type: "font",
      mode: n,
      font: "math" + i.slice(1),
      body: {
        type: "ordgroup",
        mode: r.mode,
        body: o
      }
    };
  }
});
var yo = (e, t) => {
  var r = t.style, i = r.fracNum(), a = r.fracDen(), n;
  n = t.havingStyle(i);
  var o = te(e.numer, n, t);
  if (e.continued) {
    var s = 8.5 / t.fontMetrics().ptPerEm, l = 3.5 / t.fontMetrics().ptPerEm;
    o.height = o.height < s ? s : o.height, o.depth = o.depth < l ? l : o.depth;
  }
  n = t.havingStyle(a);
  var d = te(e.denom, n, t), c, f, g;
  e.hasBarLine ? (e.barSize ? (f = ve(e.barSize, t), c = At("frac-line", t, f)) : c = At("frac-line", t), f = c.height, g = c.height) : (c = null, f = 0, g = t.fontMetrics().defaultRuleThickness);
  var m, w, k;
  r.size === U.DISPLAY.size ? (m = t.fontMetrics().num1, f > 0 ? w = 3 * g : w = 7 * g, k = t.fontMetrics().denom1) : (f > 0 ? (m = t.fontMetrics().num2, w = g) : (m = t.fontMetrics().num3, w = 3 * g), k = t.fontMetrics().denom2);
  var v;
  if (c) {
    var C = t.fontMetrics().axisHeight;
    m - o.depth - (C + 0.5 * f) < w && (m += w - (m - o.depth - (C + 0.5 * f))), C - 0.5 * f - (d.height - k) < w && (k += w - (C - 0.5 * f - (d.height - k)));
    var A = -(C - 0.5 * f);
    v = re({
      positionType: "individualShift",
      children: [{
        type: "elem",
        elem: d,
        shift: k
      }, {
        type: "elem",
        elem: c,
        shift: A
      }, {
        type: "elem",
        elem: o,
        shift: -m
      }]
    });
  } else {
    var M = m - o.depth - (d.height - k);
    M < w && (m += 0.5 * (w - M), k += 0.5 * (w - M)), v = re({
      positionType: "individualShift",
      children: [{
        type: "elem",
        elem: d,
        shift: k
      }, {
        type: "elem",
        elem: o,
        shift: -m
      }]
    });
  }
  n = t.havingStyle(r), v.height *= n.sizeMultiplier / t.sizeMultiplier, v.depth *= n.sizeMultiplier / t.sizeMultiplier;
  var z;
  r.size === U.DISPLAY.size ? z = t.fontMetrics().delim1 : r.size === U.SCRIPTSCRIPT.size ? z = t.havingStyle(U.SCRIPT).fontMetrics().delim2 : z = t.fontMetrics().delim2;
  var I, B;
  return e.leftDelim == null ? I = Xt(t, ["mopen"]) : I = Jr(e.leftDelim, z, !0, t.havingStyle(r), e.mode, ["mopen"]), e.continued ? B = _([]) : e.rightDelim == null ? B = Xt(t, ["mclose"]) : B = Jr(e.rightDelim, z, !0, t.havingStyle(r), e.mode, ["mclose"]), _(["mord"].concat(n.sizingClasses(t)), [I, _(["mfrac"], [v]), B], t);
}, vo = (e, t) => {
  var r = new D("mfrac", [se(e.numer, t), se(e.denom, t)]);
  if (!e.hasBarLine)
    r.setAttribute("linethickness", "0px");
  else if (e.barSize) {
    var i = ve(e.barSize, t);
    r.setAttribute("linethickness", W(i));
  }
  if (e.leftDelim != null || e.rightDelim != null) {
    var a = [];
    if (e.leftDelim != null) {
      var n = new D("mo", [new Se(e.leftDelim.replace("\\", ""))]);
      n.setAttribute("fence", "true"), a.push(n);
    }
    if (a.push(r), e.rightDelim != null) {
      var o = new D("mo", [new Se(e.rightDelim.replace("\\", ""))]);
      o.setAttribute("fence", "true"), a.push(o);
    }
    return li(a);
  }
  return r;
}, Qa = (e, t) => {
  if (!t)
    return e;
  var r = {
    type: "styling",
    mode: e.mode,
    style: t,
    body: [e]
  };
  return r;
};
X({
  type: "genfrac",
  names: [
    "\\cfrac",
    "\\dfrac",
    "\\frac",
    "\\tfrac",
    "\\dbinom",
    "\\binom",
    "\\tbinom",
    "\\\\atopfrac",
    // can’t be entered directly
    "\\\\bracefrac",
    "\\\\brackfrac"
    // ditto
  ],
  numArgs: 2,
  allowedInArgument: !0,
  handler: (e, t) => {
    var r = e.parser, i = e.funcName, a = t[0], n = t[1], o, s = null, l = null;
    switch (i) {
      case "\\cfrac":
      case "\\dfrac":
      case "\\frac":
      case "\\tfrac":
        o = !0;
        break;
      case "\\\\atopfrac":
        o = !1;
        break;
      case "\\dbinom":
      case "\\binom":
      case "\\tbinom":
        o = !1, s = "(", l = ")";
        break;
      case "\\\\bracefrac":
        o = !1, s = "\\{", l = "\\}";
        break;
      case "\\\\brackfrac":
        o = !1, s = "[", l = "]";
        break;
      default:
        throw new Error("Unrecognized genfrac command");
    }
    var d = i === "\\cfrac", c = null;
    return d || i.startsWith("\\d") ? c = "display" : i.startsWith("\\t") && (c = "text"), Qa({
      type: "genfrac",
      mode: r.mode,
      numer: a,
      denom: n,
      continued: d,
      hasBarLine: o,
      leftDelim: s,
      rightDelim: l,
      barSize: null
    }, c);
  },
  htmlBuilder: yo,
  mathmlBuilder: vo
});
X({
  type: "infix",
  names: ["\\over", "\\choose", "\\atop", "\\brace", "\\brack"],
  numArgs: 0,
  infix: !0,
  handler(e) {
    var t = e.parser, r = e.funcName, i = e.token, a;
    switch (r) {
      case "\\over":
        a = "\\frac";
        break;
      case "\\choose":
        a = "\\binom";
        break;
      case "\\atop":
        a = "\\\\atopfrac";
        break;
      case "\\brace":
        a = "\\\\bracefrac";
        break;
      case "\\brack":
        a = "\\\\brackfrac";
        break;
      default:
        throw new Error("Unrecognized infix genfrac command");
    }
    return {
      type: "infix",
      mode: t.mode,
      replaceWith: a,
      token: i
    };
  }
});
var ea = ["display", "text", "script", "scriptscript"], ta = function(t) {
  var r = null;
  return t.length > 0 && (r = t, r = r === "." ? null : r), r;
};
X({
  type: "genfrac",
  names: ["\\genfrac"],
  numArgs: 6,
  allowedInArgument: !0,
  argTypes: ["math", "math", "size", "text", "math", "math"],
  handler(e, t) {
    var r = e.parser, i = t[4], a = t[5], n = Yt(t[0]), o = n.type === "atom" && n.family === "open" ? ta(n.text) : null, s = Yt(t[1]), l = s.type === "atom" && s.family === "close" ? ta(s.text) : null, d = x(t[2], "size"), c, f = null;
    d.isBlank ? c = !0 : (f = d.value, c = f.number > 0);
    var g = null, m = t[3];
    if (m.type === "ordgroup") {
      if (m.body.length > 0) {
        var w = x(m.body[0], "textord");
        g = ea[Number(w.text)];
      }
    } else
      m = x(m, "textord"), g = ea[Number(m.text)];
    return Qa({
      type: "genfrac",
      mode: r.mode,
      numer: i,
      denom: a,
      continued: !1,
      hasBarLine: c,
      barSize: f,
      leftDelim: o,
      rightDelim: l
    }, g);
  }
});
X({
  type: "infix",
  names: ["\\above"],
  numArgs: 1,
  argTypes: ["size"],
  infix: !0,
  handler(e, t) {
    var r = e.parser;
    e.funcName;
    var i = e.token;
    return {
      type: "infix",
      mode: r.mode,
      replaceWith: "\\\\abovefrac",
      size: x(t[0], "size").value,
      token: i
    };
  }
});
X({
  type: "genfrac",
  names: ["\\\\abovefrac"],
  numArgs: 3,
  argTypes: ["math", "size", "math"],
  handler: (e, t) => {
    var r = e.parser;
    e.funcName;
    var i = t[0], a = x(t[1], "infix").size;
    if (!a)
      throw new Error("\\\\abovefrac expected size, but got " + String(a));
    var n = t[2], o = a.number > 0;
    return {
      type: "genfrac",
      mode: r.mode,
      numer: i,
      denom: n,
      continued: !1,
      hasBarLine: o,
      barSize: a,
      leftDelim: null,
      rightDelim: null
    };
  }
});
var xa = (e, t) => {
  var r = t.style, i, a;
  e.type === "supsub" ? (i = e.sup ? te(e.sup, t.havingStyle(r.sup()), t) : te(e.sub, t.havingStyle(r.sub()), t), a = x(e.base, "horizBrace")) : a = x(e, "horizBrace");
  var n = te(a.base, t.havingBaseStyle(U.DISPLAY)), o = lr(a, t), s;
  if (a.isOver ? s = re({
    positionType: "firstBaseline",
    children: [{
      type: "elem",
      elem: n
    }, {
      type: "kern",
      size: 0.1
    }, {
      type: "elem",
      elem: o,
      wrapperClasses: ["svg-align"]
    }]
  }) : s = re({
    positionType: "bottom",
    positionData: n.depth + 0.1 + o.height,
    children: [{
      type: "elem",
      elem: o,
      wrapperClasses: ["svg-align"]
    }, {
      type: "kern",
      size: 0.1
    }, {
      type: "elem",
      elem: n
    }]
  }), i) {
    var l = _(["minner", a.isOver ? "mover" : "munder"], [s], t);
    a.isOver ? s = re({
      positionType: "firstBaseline",
      children: [{
        type: "elem",
        elem: l
      }, {
        type: "kern",
        size: 0.2
      }, {
        type: "elem",
        elem: i
      }]
    }) : s = re({
      positionType: "bottom",
      positionData: l.depth + 0.2 + i.height + i.depth,
      children: [{
        type: "elem",
        elem: i
      }, {
        type: "kern",
        size: 0.2
      }, {
        type: "elem",
        elem: l
      }]
    });
  }
  return _(["minner", a.isOver ? "mover" : "munder"], [s], t);
}, bo = (e, t) => {
  var r = sr(e.label);
  return new D(e.isOver ? "mover" : "munder", [se(e.base, t), r]);
};
X({
  type: "horizBrace",
  names: ["\\overbrace", "\\underbrace", "\\overbracket", "\\underbracket"],
  numArgs: 1,
  handler(e, t) {
    var r = e.parser, i = e.funcName;
    return {
      type: "horizBrace",
      mode: r.mode,
      label: i,
      isOver: i.includes("\\over"),
      base: t[0]
    };
  },
  htmlBuilder: xa,
  mathmlBuilder: bo
});
X({
  type: "href",
  names: ["\\href"],
  numArgs: 2,
  argTypes: ["url", "original"],
  allowedInText: !0,
  handler: (e, t) => {
    var r = e.parser, i = t[1], a = x(t[0], "url").url;
    return r.settings.isTrusted({
      command: "\\href",
      url: a
    }) ? {
      type: "href",
      mode: r.mode,
      href: a,
      body: ke(i)
    } : r.formatUnsupportedCmd("\\href");
  },
  htmlBuilder: (e, t) => {
    var r = Me(e.body, t, !1);
    return wn(e.href, [], r, t);
  },
  mathmlBuilder: (e, t) => {
    var r = ut(e.body, t);
    return r instanceof D || (r = new D("mrow", [r])), r.setAttribute("href", e.href), r;
  }
});
X({
  type: "href",
  names: ["\\url"],
  numArgs: 1,
  argTypes: ["url"],
  allowedInText: !0,
  handler: (e, t) => {
    var r = e.parser, i = x(t[0], "url").url;
    if (!r.settings.isTrusted({
      command: "\\url",
      url: i
    }))
      return r.formatUnsupportedCmd("\\url");
    for (var a = [], n = 0; n < i.length; n++) {
      var o = i[n];
      o === "~" && (o = "\\textasciitilde"), a.push({
        type: "textord",
        mode: "text",
        text: o
      });
    }
    var s = {
      type: "text",
      mode: r.mode,
      font: "\\texttt",
      body: a
    };
    return {
      type: "href",
      mode: r.mode,
      href: i,
      body: ke(s)
    };
  }
});
X({
  type: "hbox",
  names: ["\\hbox"],
  numArgs: 1,
  argTypes: ["text"],
  allowedInText: !0,
  primitive: !0,
  handler(e, t) {
    var r = e.parser;
    return {
      type: "hbox",
      mode: r.mode,
      body: ke(t[0])
    };
  },
  htmlBuilder(e, t) {
    var r = Me(e.body, t.withFont(""), !1);
    return it(r);
  },
  mathmlBuilder(e, t) {
    return new D("mrow", Ye(e.body, t.withFont("")));
  }
});
X({
  type: "html",
  names: ["\\htmlClass", "\\htmlId", "\\htmlStyle", "\\htmlData"],
  numArgs: 2,
  argTypes: ["raw", "original"],
  allowedInText: !0,
  handler: (e, t) => {
    var r = e.parser, i = e.funcName;
    e.token;
    var a = x(t[0], "raw").string, n = t[1];
    r.settings.strict && r.settings.reportNonstrict("htmlExtension", "HTML extension is disabled on strict mode");
    var o, s = {};
    switch (i) {
      case "\\htmlClass":
        s.class = a, o = {
          command: "\\htmlClass",
          class: a
        };
        break;
      case "\\htmlId":
        s.id = a, o = {
          command: "\\htmlId",
          id: a
        };
        break;
      case "\\htmlStyle":
        s.style = a, o = {
          command: "\\htmlStyle",
          style: a
        };
        break;
      case "\\htmlData": {
        for (var l = "{,}", d = [], c = "", f = 0; f < a.length; f++)
          a.startsWith(l, f) ? (c += ",", f += l.length - 1) : a[f] === "," ? (d.push(c), c = "") : c += a[f];
        d.push(c);
        for (var g = 0; g < d.length; g++) {
          var m = d[g], w = m.indexOf("=");
          if (w < 0)
            throw new L("\\htmlData key/value '" + m + "' missing equals sign");
          var k = m.slice(0, w), v = m.slice(w + 1);
          s["data-" + k.trim()] = v;
        }
        o = {
          command: "\\htmlData",
          attributes: s
        };
        break;
      }
      default:
        throw new Error("Unrecognized html command");
    }
    return r.settings.isTrusted(o) ? {
      type: "html",
      mode: r.mode,
      attributes: s,
      body: ke(n)
    } : r.formatUnsupportedCmd(i);
  },
  htmlBuilder: (e, t) => {
    var r = Me(e.body, t, !1), i = ["enclosing"];
    e.attributes.class && i.push(...e.attributes.class.trim().split(/\s+/));
    var a = _(i, r, t);
    for (var n of Object.entries(e.attributes)) {
      var o = n[0], s = n[1];
      o !== "class" && a.setAttribute(o, s);
    }
    return a;
  },
  mathmlBuilder: (e, t) => ut(e.body, t)
});
X({
  type: "htmlmathml",
  names: ["\\html@mathml"],
  numArgs: 2,
  allowedInArgument: !0,
  allowedInText: !0,
  handler: (e, t) => {
    var r = e.parser;
    return {
      type: "htmlmathml",
      mode: r.mode,
      html: ke(t[0]),
      mathml: ke(t[1])
    };
  },
  htmlBuilder: (e, t) => {
    var r = Me(e.html, t, !1);
    return it(r);
  },
  mathmlBuilder: (e, t) => ut(e.mathml, t)
});
var $r = function(t) {
  if (/^[-+]? *(\d+(\.\d*)?|\.\d+)$/.test(t))
    return {
      number: +t,
      unit: "bp"
    };
  var r = /([-+]?) *(\d+(?:\.\d*)?|\.\d+) *([a-z]{2})/.exec(t);
  if (!r)
    throw new L("Invalid size: '" + t + "' in \\includegraphics");
  var i = {
    number: +(r[1] + r[2]),
    // sign + magnitude, cast to number
    unit: r[3]
  };
  if (!Sa(i))
    throw new L("Invalid unit: '" + i.unit + "' in \\includegraphics.");
  return i;
};
X({
  type: "includegraphics",
  names: ["\\includegraphics"],
  numArgs: 1,
  numOptionalArgs: 1,
  argTypes: ["raw", "url"],
  allowedInText: !1,
  handler: (e, t, r) => {
    var i = e.parser, a = {
      number: 0,
      unit: "em"
    }, n = {
      number: 0.9,
      unit: "em"
    }, o = {
      number: 0,
      unit: "em"
    }, s = "";
    if (r[0])
      for (var l = x(r[0], "raw").string, d = l.split(","), c = 0; c < d.length; c++) {
        var f = d[c].split("=");
        if (f.length === 2) {
          var g = f[1].trim();
          switch (f[0].trim()) {
            case "alt":
              s = g;
              break;
            case "width":
              a = $r(g);
              break;
            case "height":
              n = $r(g);
              break;
            case "totalheight":
              o = $r(g);
              break;
            default:
              throw new L("Invalid key: '" + f[0] + "' in \\includegraphics.");
          }
        }
      }
    var m = x(t[0], "url").url;
    return s === "" && (s = m, s = s.replace(/^.*[\\/]/, ""), s = s.substring(0, s.lastIndexOf("."))), i.settings.isTrusted({
      command: "\\includegraphics",
      url: m
    }) ? {
      type: "includegraphics",
      mode: i.mode,
      alt: s,
      width: a,
      height: n,
      totalheight: o,
      src: m
    } : i.formatUnsupportedCmd("\\includegraphics");
  },
  htmlBuilder: (e, t) => {
    var r = ve(e.height, t), i = 0;
    e.totalheight.number > 0 && (i = ve(e.totalheight, t) - r);
    var a = 0;
    e.width.number > 0 && (a = ve(e.width, t));
    var n = {
      height: W(r + i)
    };
    a > 0 && (n.width = W(a)), i > 0 && (n.verticalAlign = W(-i));
    var o = new ln(e.src, e.alt, n);
    return o.height = r, o.depth = i, o;
  },
  mathmlBuilder: (e, t) => {
    var r = new D("mglyph", []);
    r.setAttribute("alt", e.alt);
    var i = ve(e.height, t), a = 0;
    if (e.totalheight.number > 0 && (a = ve(e.totalheight, t) - i, r.setAttribute("valign", W(-a))), r.setAttribute("height", W(i + a)), e.width.number > 0) {
      var n = ve(e.width, t);
      r.setAttribute("width", W(n));
    }
    return r.setAttribute("src", e.src), r;
  }
});
X({
  type: "kern",
  names: ["\\kern", "\\mkern", "\\hskip", "\\mskip"],
  numArgs: 1,
  argTypes: ["size"],
  primitive: !0,
  allowedInText: !0,
  handler(e, t) {
    var r = e.parser, i = e.funcName, a = x(t[0], "size");
    if (r.settings.strict) {
      var n = i[1] === "m", o = a.value.unit === "mu";
      n ? (o || r.settings.reportNonstrict("mathVsTextUnits", "LaTeX's " + i + " supports only mu units, " + ("not " + a.value.unit + " units")), r.mode !== "math" && r.settings.reportNonstrict("mathVsTextUnits", "LaTeX's " + i + " works only in math mode")) : o && r.settings.reportNonstrict("mathVsTextUnits", "LaTeX's " + i + " doesn't support mu units");
    }
    return {
      type: "kern",
      mode: r.mode,
      dimension: a.value
    };
  },
  htmlBuilder(e, t) {
    return Ia(e.dimension, t);
  },
  mathmlBuilder(e, t) {
    var r = ve(e.dimension, t);
    return new Ra(r);
  }
});
X({
  type: "lap",
  names: ["\\mathllap", "\\mathrlap", "\\mathclap"],
  numArgs: 1,
  allowedInText: !0,
  handler: (e, t) => {
    var r = e.parser, i = e.funcName, a = t[0];
    return {
      type: "lap",
      mode: r.mode,
      alignment: i.slice(5),
      body: a
    };
  },
  htmlBuilder: (e, t) => {
    var r;
    e.alignment === "clap" ? (r = _([], [te(e.body, t)]), r = _(["katex-inner"], [r], t)) : r = _(["katex-inner"], [te(e.body, t)]);
    var i = _(["katex-fix"], []), a = _([e.alignment], [r, i], t), n = _(["katex-strut"]);
    return n.style.height = W(a.height + a.depth), a.depth && (n.style.verticalAlign = W(-a.depth)), a.children.unshift(n), a = _(["katex-thinbox"], [a], t), _(["mord", "katex-vbox"], [a], t);
  },
  mathmlBuilder: (e, t) => {
    var r = new D("mpadded", [se(e.body, t)]);
    if (e.alignment !== "rlap") {
      var i = e.alignment === "llap" ? "-1" : "-0.5";
      r.setAttribute("lspace", i + "width");
    }
    return r.setAttribute("width", "0px"), r;
  }
});
X({
  type: "styling",
  names: ["\\(", "$"],
  numArgs: 0,
  allowedInText: !0,
  allowedInMath: !1,
  handler(e, t) {
    var r = e.funcName, i = e.parser, a = i.mode;
    i.switchMode("math");
    var n = r === "\\(" ? "\\)" : "$", o = i.parseExpression(!1, n);
    return i.expect(n), i.switchMode(a), {
      type: "styling",
      mode: i.mode,
      style: "text",
      resetFont: !0,
      body: o
    };
  }
});
X({
  type: "text",
  // Doesn't matter what this is.
  names: ["\\)", "\\]"],
  numArgs: 0,
  allowedInText: !0,
  allowedInMath: !1,
  handler(e, t) {
    throw new L("Mismatched " + e.funcName);
  }
});
var ra = (e, t) => {
  switch (t.style.size) {
    case U.DISPLAY.size:
      return e.display;
    case U.TEXT.size:
      return e.text;
    case U.SCRIPT.size:
      return e.script;
    case U.SCRIPTSCRIPT.size:
      return e.scriptscript;
    default:
      return e.text;
  }
};
X({
  type: "mathchoice",
  names: ["\\mathchoice"],
  numArgs: 4,
  primitive: !0,
  handler: (e, t) => {
    var r = e.parser;
    return {
      type: "mathchoice",
      mode: r.mode,
      display: ke(t[0]),
      text: ke(t[1]),
      script: ke(t[2]),
      scriptscript: ke(t[3])
    };
  },
  htmlBuilder: (e, t) => {
    var r = ra(e, t), i = Me(r, t, !1);
    return it(i);
  },
  mathmlBuilder: (e, t) => {
    var r = ra(e, t);
    return ut(r, t);
  }
});
var e0 = (e, t, r, i, a, n, o) => {
  e = _([], [e]);
  var s = r && tt(r), l, d;
  if (t) {
    var c = te(t, i.havingStyle(a.sup()), i);
    d = {
      elem: c,
      kern: Math.max(i.fontMetrics().bigOpSpacing1, i.fontMetrics().bigOpSpacing3 - c.depth)
    };
  }
  if (r) {
    var f = te(r, i.havingStyle(a.sub()), i);
    l = {
      elem: f,
      kern: Math.max(i.fontMetrics().bigOpSpacing2, i.fontMetrics().bigOpSpacing4 - f.height)
    };
  }
  var g;
  if (d && l) {
    var m = i.fontMetrics().bigOpSpacing5 + l.elem.height + l.elem.depth + l.kern + e.depth + o;
    g = re({
      positionType: "bottom",
      positionData: m,
      children: [{
        type: "kern",
        size: i.fontMetrics().bigOpSpacing5
      }, {
        type: "elem",
        elem: l.elem,
        marginLeft: W(-n)
      }, {
        type: "kern",
        size: l.kern
      }, {
        type: "elem",
        elem: e
      }, {
        type: "kern",
        size: d.kern
      }, {
        type: "elem",
        elem: d.elem,
        marginLeft: W(n)
      }, {
        type: "kern",
        size: i.fontMetrics().bigOpSpacing5
      }]
    });
  } else if (l) {
    var w = e.height - o;
    g = re({
      positionType: "top",
      positionData: w,
      children: [{
        type: "kern",
        size: i.fontMetrics().bigOpSpacing5
      }, {
        type: "elem",
        elem: l.elem,
        marginLeft: W(-n)
      }, {
        type: "kern",
        size: l.kern
      }, {
        type: "elem",
        elem: e
      }]
    });
  } else if (d) {
    var k = e.depth + o;
    g = re({
      positionType: "bottom",
      positionData: k,
      children: [{
        type: "elem",
        elem: e
      }, {
        type: "kern",
        size: d.kern
      }, {
        type: "elem",
        elem: d.elem,
        marginLeft: W(n)
      }, {
        type: "kern",
        size: i.fontMetrics().bigOpSpacing5
      }]
    });
  } else
    return e;
  var v = [g];
  if (l && n !== 0 && !s) {
    var M = _(["mspace"], [], i);
    M.style.marginRight = W(n), v.unshift(M);
  }
  return _(["mop", "op-limits"], v, i);
}, t0 = /* @__PURE__ */ new Set(["\\smallint"]), r0 = (e, t) => {
  var r, i, a = !1, n;
  e.type === "supsub" ? (r = e.sup, i = e.sub, n = x(e.base, "op"), a = !0) : n = x(e, "op");
  var o = t.style, s = !1;
  o.size === U.DISPLAY.size && n.symbol && !t0.has(n.name) && (s = !0);
  var l, d;
  if (n.symbol) {
    var c = s ? "Size2-Regular" : "Size1-Regular", f = "";
    if ((n.name === "\\oiint" || n.name === "\\oiiint") && (f = n.name.slice(1), n.name = f === "oiint" ? "\\iint" : "\\iiint"), l = Be(n.name, c, "math", t, ["mop", "op-symbol", s ? "large-op" : "small-op"]), d = l.italic, f.length > 0) {
      var g = Ba(f + "Size" + (s ? "2" : "1"), t);
      l = re({
        positionType: "individualShift",
        children: [{
          type: "elem",
          elem: l,
          shift: 0
        }, {
          type: "elem",
          elem: g,
          shift: s ? 0.08 : 0
        }]
      }), n.name = "\\" + f, l.classes.unshift("mop"), l.italic = d;
    }
  } else if (n.body) {
    var m = Me(n.body, t, !0);
    m.length === 1 && m[0] instanceof De ? (l = m[0], l.classes[0] = "mop") : l = _(["mop"], m, t);
  } else {
    for (var w = [], k = 1; k < n.name.length; k++)
      w.push(oi(n.name[k], n.mode, t));
    l = _(["mop"], w, t);
  }
  var v = 0, M = 0;
  if ((l instanceof De || n.name === "\\oiint" || n.name === "\\oiiint") && !n.suppressBaseShift) {
    var C;
    v = (l.height - l.depth) / 2 - t.fontMetrics().axisHeight, M = (C = l.italic) != null ? C : 0;
  }
  return a ? e0(l, r, i, t, o, M, v) : (v && (l.style.position = "relative", l.style.top = W(v)), l);
}, wo = (e, t) => {
  var r;
  if (e.symbol)
    r = new D("mo", [Fe(e.name, e.mode)]), t0.has(e.name) && r.setAttribute("largeop", "false");
  else if (e.body)
    r = new D("mo", Ye(e.body, t));
  else {
    r = new D("mi", [new Se(e.name.slice(1))]);
    var i = new D("mo", [Fe("⁡", "text")]);
    e.parentIsSupSub ? r = new D("mrow", [r, i]) : r = _a([r, i]);
  }
  return r;
}, ko = {
  "∏": "\\prod",
  "∐": "\\coprod",
  "∑": "\\sum",
  "⋀": "\\bigwedge",
  "⋁": "\\bigvee",
  "⋂": "\\bigcap",
  "⋃": "\\bigcup",
  "⨀": "\\bigodot",
  "⨁": "\\bigoplus",
  "⨂": "\\bigotimes",
  "⨄": "\\biguplus",
  "⨆": "\\bigsqcup"
};
X({
  type: "op",
  names: ["\\coprod", "\\bigvee", "\\bigwedge", "\\biguplus", "\\bigcap", "\\bigcup", "\\intop", "\\prod", "\\sum", "\\bigotimes", "\\bigoplus", "\\bigodot", "\\bigsqcup", "\\smallint", "∏", "∐", "∑", "⋀", "⋁", "⋂", "⋃", "⨀", "⨁", "⨂", "⨄", "⨆"],
  numArgs: 0,
  handler: (e, t) => {
    var r = e.parser, i = e.funcName, a = i;
    return a.length === 1 && (a = ko[a]), {
      type: "op",
      mode: r.mode,
      limits: !0,
      parentIsSupSub: !1,
      symbol: !0,
      name: a
    };
  },
  htmlBuilder: r0,
  mathmlBuilder: wo
});
X({
  type: "op",
  names: ["\\mathop"],
  numArgs: 1,
  primitive: !0,
  handler: (e, t) => {
    var r = e.parser, i = t[0];
    return {
      type: "op",
      mode: r.mode,
      limits: !1,
      parentIsSupSub: !1,
      symbol: !1,
      body: ke(i)
    };
  }
});
var So = {
  "∫": "\\int",
  "∬": "\\iint",
  "∭": "\\iiint",
  "∮": "\\oint",
  "∯": "\\oiint",
  "∰": "\\oiiint"
};
X({
  type: "op",
  names: ["\\arcsin", "\\arccos", "\\arctan", "\\arctg", "\\arcctg", "\\arg", "\\ch", "\\cos", "\\cosec", "\\cosh", "\\cot", "\\cotg", "\\coth", "\\csc", "\\ctg", "\\cth", "\\deg", "\\dim", "\\exp", "\\hom", "\\ker", "\\lg", "\\ln", "\\log", "\\sec", "\\sin", "\\sinh", "\\sh", "\\tan", "\\tanh", "\\tg", "\\th"],
  numArgs: 0,
  handler(e) {
    var t = e.parser, r = e.funcName;
    return {
      type: "op",
      mode: t.mode,
      limits: !1,
      parentIsSupSub: !1,
      symbol: !1,
      name: r
    };
  }
});
X({
  type: "op",
  names: ["\\det", "\\gcd", "\\inf", "\\lim", "\\max", "\\min", "\\Pr", "\\sup"],
  numArgs: 0,
  handler(e) {
    var t = e.parser, r = e.funcName;
    return {
      type: "op",
      mode: t.mode,
      limits: !0,
      parentIsSupSub: !1,
      symbol: !1,
      name: r
    };
  }
});
X({
  type: "op",
  names: ["\\int", "\\iint", "\\iiint", "\\oint", "\\oiint", "\\oiiint", "∫", "∬", "∭", "∮", "∯", "∰"],
  numArgs: 0,
  allowedInArgument: !0,
  handler(e) {
    var t = e.parser, r = e.funcName, i = r;
    return i.length === 1 && (i = So[i]), {
      type: "op",
      mode: t.mode,
      limits: !1,
      parentIsSupSub: !1,
      symbol: !0,
      name: i
    };
  }
});
var i0 = (e, t) => {
  var r, i, a = !1, n;
  e.type === "supsub" ? (r = e.sup, i = e.sub, n = x(e.base, "operatorname"), a = !0) : n = x(e, "operatorname");
  var o;
  if (n.body.length > 0) {
    for (var s = n.body.map((f) => {
      var g = "text" in f ? f.text : void 0;
      return typeof g == "string" ? {
        type: "textord",
        mode: f.mode,
        text: g
      } : f;
    }), l = Me(s, t.withFont("mathrm"), !0), d = 0; d < l.length; d++) {
      var c = l[d];
      c instanceof De && (c.text = c.text.replace(/\u2212/, "-").replace(/\u2217/, "*"));
    }
    o = _(["mop"], l, t);
  } else
    o = _(["mop"], [], t);
  return a ? e0(o, r, i, t, t.style, 0, 0) : o;
}, To = (e, t) => {
  for (var r = Ye(e.body, t.withFont("mathrm")), i = !0, a = 0; a < r.length; a++) {
    var n = r[a];
    if (!(n instanceof Ra)) if (n instanceof D)
      switch (n.type) {
        case "mi":
        case "mn":
        case "mspace":
        case "mtext":
          break;
        // Do nothing yet.
        case "mo": {
          var o = n.children[0];
          n.children.length === 1 && o instanceof Se ? o.text = o.text.replace(/\u2212/, "-").replace(/\u2217/, "*") : i = !1;
          break;
        }
        default:
          i = !1;
      }
    else
      i = !1;
  }
  if (i) {
    var s = r.map((c) => c.toText()).join("");
    r = [new Se(s)];
  }
  var l = new D("mi", r);
  l.setAttribute("mathvariant", "normal");
  var d = new D("mo", [Fe("⁡", "text")]);
  return e.parentIsSupSub ? new D("mrow", [l, d]) : _a([l, d]);
};
X({
  type: "operatorname",
  names: ["\\operatorname@", "\\operatornamewithlimits"],
  numArgs: 1,
  handler: (e, t) => {
    var r = e.parser, i = e.funcName, a = t[0];
    return {
      type: "operatorname",
      mode: r.mode,
      body: ke(a),
      alwaysHandleSupSub: i === "\\operatornamewithlimits",
      limits: !1,
      parentIsSupSub: !1
    };
  },
  htmlBuilder: i0,
  mathmlBuilder: To
});
y("\\operatorname", "\\@ifstar\\operatornamewithlimits\\operatorname@");
wt({
  type: "ordgroup",
  htmlBuilder(e, t) {
    return e.semisimple ? it(Me(e.body, t, !1)) : _(["mord"], Me(e.body, t, !0), t);
  },
  mathmlBuilder(e, t) {
    return ut(e.body, t, !0);
  }
});
X({
  type: "overline",
  names: ["\\overline"],
  numArgs: 1,
  handler(e, t) {
    var r = e.parser, i = t[0];
    return {
      type: "overline",
      mode: r.mode,
      body: i
    };
  },
  htmlBuilder(e, t) {
    var r = te(e.body, t.havingCrampedStyle()), i = At("overline-line", t), a = t.fontMetrics().defaultRuleThickness, n = re({
      positionType: "firstBaseline",
      children: [{
        type: "elem",
        elem: r
      }, {
        type: "kern",
        size: 3 * a
      }, {
        type: "elem",
        elem: i
      }, {
        type: "kern",
        size: a
      }]
    });
    return _(["mord", "katex-overline"], [n], t);
  },
  mathmlBuilder(e, t) {
    var r = new D("mo", [new Se("‾")]);
    r.setAttribute("stretchy", "true");
    var i = new D("mover", [se(e.body, t), r]);
    return i.setAttribute("accent", "true"), i;
  }
});
X({
  type: "phantom",
  names: ["\\phantom"],
  numArgs: 1,
  allowedInText: !0,
  handler: (e, t) => {
    var r = e.parser, i = t[0];
    return {
      type: "phantom",
      mode: r.mode,
      body: ke(i)
    };
  },
  htmlBuilder: (e, t) => {
    var r = Me(e.body, t.withPhantom(), !1);
    return it(r);
  },
  mathmlBuilder: (e, t) => {
    var r = Ye(e.body, t);
    return new D("mphantom", r);
  }
});
y("\\hphantom", "\\smash{\\phantom{#1}}");
X({
  type: "vphantom",
  names: ["\\vphantom"],
  numArgs: 1,
  allowedInText: !0,
  handler: (e, t) => {
    var r = e.parser, i = t[0];
    return {
      type: "vphantom",
      mode: r.mode,
      body: i
    };
  },
  htmlBuilder: (e, t) => {
    var r = _(["katex-inner"], [te(e.body, t.withPhantom())]), i = _(["katex-fix"], []);
    return _(["mord", "rlap"], [r, i], t);
  },
  mathmlBuilder: (e, t) => {
    var r = Ye(ke(e.body), t), i = new D("mphantom", r), a = new D("mpadded", [i]);
    return a.setAttribute("width", "0px"), a;
  }
});
X({
  type: "raisebox",
  names: ["\\raisebox"],
  numArgs: 2,
  argTypes: ["size", "hbox"],
  allowedInText: !0,
  handler(e, t) {
    var r = e.parser, i = x(t[0], "size").value, a = t[1];
    return {
      type: "raisebox",
      mode: r.mode,
      dy: i,
      body: a
    };
  },
  htmlBuilder(e, t) {
    var r = te(e.body, t), i = ve(e.dy, t);
    return re({
      positionType: "shift",
      positionData: -i,
      children: [{
        type: "elem",
        elem: r
      }]
    });
  },
  mathmlBuilder(e, t) {
    var r = new D("mpadded", [se(e.body, t)]), i = e.dy.number + e.dy.unit;
    return r.setAttribute("voffset", i), r;
  }
});
var a0 = (e, t) => {
  var r = e.parser;
  return {
    type: "reflectbox",
    mode: r.mode,
    body: t[0]
  };
};
X({
  type: "reflectbox",
  names: ["\\reflectbox"],
  numArgs: 1,
  argTypes: ["hbox"],
  allowedInText: !0,
  handler: a0,
  htmlBuilder(e, t) {
    return _(["mord", "reflectbox"], [te(e.body, t)], t);
  },
  mathmlBuilder(e, t) {
    return se(e.body, t);
  }
});
X({
  type: "reflectbox",
  names: ["\\mathreflectbox"],
  numArgs: 1,
  argTypes: ["math"],
  handler: a0
});
X({
  type: "internal",
  names: ["\\relax"],
  numArgs: 0,
  allowedInText: !0,
  allowedInArgument: !0,
  handler(e) {
    var t = e.parser;
    return {
      type: "internal",
      mode: t.mode
    };
  }
});
X({
  type: "rule",
  names: ["\\rule"],
  numArgs: 2,
  numOptionalArgs: 1,
  allowedInText: !0,
  allowedInMath: !0,
  argTypes: ["size", "size", "size"],
  handler(e, t, r) {
    var i = e.parser, a = r[0], n = x(t[0], "size"), o = x(t[1], "size");
    return {
      type: "rule",
      mode: i.mode,
      shift: a && x(a, "size").value,
      width: n.value,
      height: o.value
    };
  },
  htmlBuilder(e, t) {
    var r = _(["mord", "katex-rule"], [], t), i = ve(e.width, t), a = ve(e.height, t), n = e.shift ? ve(e.shift, t) : 0;
    return r.style.borderRightWidth = W(i), r.style.borderTopWidth = W(a), r.style.bottom = W(n), r.width = i, r.height = a + n, r.depth = -n, r.maxFontSize = a * 1.125 * t.sizeMultiplier, r;
  },
  mathmlBuilder(e, t) {
    var r = ve(e.width, t), i = ve(e.height, t), a = e.shift ? ve(e.shift, t) : 0, n = t.color && t.getColor() || "black", o = new D("mspace");
    o.setAttribute("mathbackground", n), o.setAttribute("width", W(r)), o.setAttribute("height", W(i));
    var s = new D("mpadded", [o]);
    return a >= 0 ? s.setAttribute("height", W(a)) : (s.setAttribute("height", W(a)), s.setAttribute("depth", W(-a))), s.setAttribute("voffset", W(a)), s;
  }
});
function n0(e, t, r) {
  for (var i = Me(e, t, !1), a = t.sizeMultiplier / r.sizeMultiplier, n = 0; n < i.length; n++) {
    var o = i[n].classes.indexOf("katex-sizing");
    o < 0 ? Array.prototype.push.apply(i[n].classes, t.sizingClasses(r)) : i[n].classes[o + 1] === "reset-size" + t.size && (i[n].classes[o + 1] = "reset-size" + r.size), i[n].height *= a, i[n].depth *= a;
  }
  return it(i);
}
var ia = ["\\tiny", "\\sixptsize", "\\scriptsize", "\\footnotesize", "\\small", "\\normalsize", "\\large", "\\Large", "\\LARGE", "\\huge", "\\Huge"], Co = (e, t) => {
  var r = t.havingSize(e.size);
  return n0(e.body, r, t);
};
X({
  type: "sizing",
  names: ia,
  numArgs: 0,
  allowedInText: !0,
  handler: (e, t) => {
    var r = e.breakOnTokenText, i = e.funcName, a = e.parser, n = a.parseExpression(!1, r);
    return {
      type: "sizing",
      mode: a.mode,
      // Figure out what size to use based on the list of functions above
      size: ia.indexOf(i) + 1,
      body: n
    };
  },
  htmlBuilder: Co,
  mathmlBuilder: (e, t) => {
    var r = t.havingSize(e.size), i = Ye(e.body, r), a = new D("mstyle", i);
    return a.setAttribute("mathsize", W(r.sizeMultiplier)), a;
  }
});
X({
  type: "smash",
  names: ["\\smash"],
  numArgs: 1,
  numOptionalArgs: 1,
  allowedInText: !0,
  handler: (e, t, r) => {
    var i = e.parser, a = !1, n = !1, o = r[0] && x(r[0], "ordgroup");
    if (o)
      for (var s, l = 0; l < o.body.length; ++l) {
        var d = o.body[l];
        if (s = hr(d).text, s === "t")
          a = !0;
        else if (s === "b")
          n = !0;
        else {
          a = !1, n = !1;
          break;
        }
      }
    else
      a = !0, n = !0;
    var c = t[0];
    return {
      type: "smash",
      mode: i.mode,
      body: c,
      smashHeight: a,
      smashDepth: n
    };
  },
  htmlBuilder: (e, t) => {
    var r = _([], [te(e.body, t)]);
    if (!e.smashHeight && !e.smashDepth)
      return r;
    if (e.smashHeight && (r.height = 0), e.smashDepth && (r.depth = 0), e.smashHeight && e.smashDepth)
      return _(["mord", "katex-smash"], [r], t);
    if (r.children)
      for (var i = 0; i < r.children.length; i++)
        e.smashHeight && (r.children[i].height = 0), e.smashDepth && (r.children[i].depth = 0);
    var a = re({
      positionType: "firstBaseline",
      children: [{
        type: "elem",
        elem: r
      }]
    });
    return _(["mord"], [a], t);
  },
  mathmlBuilder: (e, t) => {
    var r = new D("mpadded", [se(e.body, t)]);
    return e.smashHeight && r.setAttribute("height", "0px"), e.smashDepth && r.setAttribute("depth", "0px"), r;
  }
});
X({
  type: "sqrt",
  names: ["\\sqrt"],
  numArgs: 1,
  numOptionalArgs: 1,
  handler(e, t, r) {
    var i = e.parser, a = r[0], n = t[0];
    return {
      type: "sqrt",
      mode: i.mode,
      body: n,
      index: a
    };
  },
  htmlBuilder(e, t) {
    var r = te(e.body, t.havingCrampedStyle());
    r.height === 0 && (r.height = t.fontMetrics().xHeight), r = It(r, t);
    var i = t.fontMetrics(), a = i.defaultRuleThickness, n = a;
    t.style.id < U.TEXT.id && (n = t.fontMetrics().xHeight);
    var o = a + n / 4, s = r.height + r.depth + o + a, l = ao(s, t), d = l.span, c = l.ruleWidth, f = l.advanceWidth, g = d.height - c;
    g > r.height + r.depth + o && (o = (o + g - r.height - r.depth) / 2);
    var m = d.height - r.height - o - c;
    r.style.paddingLeft = W(f);
    var w = re({
      positionType: "firstBaseline",
      children: [{
        type: "elem",
        elem: r,
        wrapperClasses: ["svg-align"]
      }, {
        type: "kern",
        size: -(r.height + m)
      }, {
        type: "elem",
        elem: d
      }, {
        type: "kern",
        size: c
      }]
    });
    if (e.index) {
      var k = t.havingStyle(U.SCRIPTSCRIPT), v = te(e.index, k, t), M = 0.6 * (w.height - w.depth), C = re({
        positionType: "shift",
        positionData: -M,
        children: [{
          type: "elem",
          elem: v
        }]
      }), A = _(["katex-root"], [C]);
      return _(["mord", "sqrt"], [A, w], t);
    } else
      return _(["mord", "sqrt"], [w], t);
  },
  mathmlBuilder(e, t) {
    var r = e.body, i = e.index;
    return i ? new D("mroot", [se(r, t), se(i, t)]) : new D("msqrt", [se(r, t)]);
  }
});
var Qr = {
  display: U.DISPLAY,
  text: U.TEXT,
  script: U.SCRIPT,
  scriptscript: U.SCRIPTSCRIPT
};
function Mo(e) {
  return e in Qr;
}
X({
  type: "styling",
  names: ["\\displaystyle", "\\textstyle", "\\scriptstyle", "\\scriptscriptstyle"],
  numArgs: 0,
  allowedInText: !0,
  primitive: !0,
  handler(e, t) {
    var r = e.breakOnTokenText, i = e.funcName, a = e.parser, n = a.parseExpression(!0, r), o = i.slice(1, i.length - 5);
    if (!Mo(o))
      throw new Error("Unknown style: " + o);
    return {
      type: "styling",
      mode: a.mode,
      // Figure out what style to use by pulling out the style from
      // the function name
      style: o,
      body: n
    };
  },
  htmlBuilder(e, t) {
    var r = Qr[e.style], i = t.havingStyle(r);
    return e.resetFont && (i = i.withFont("")), n0(e.body, i, t);
  },
  mathmlBuilder(e, t) {
    var r = Qr[e.style], i = t.havingStyle(r);
    e.resetFont && (i = i.withFont(""));
    var a = Ye(e.body, i), n = new D("mstyle", a), o = {
      display: ["0", "true"],
      text: ["0", "false"],
      script: ["1", "false"],
      scriptscript: ["2", "false"]
    }, s = o[e.style];
    return n.setAttribute("scriptlevel", s[0]), n.setAttribute("displaystyle", s[1]), n;
  }
});
var Po = function(t, r) {
  var i = t.base;
  if (i)
    if (i.type === "op") {
      var a = i.limits && (r.style.size === U.DISPLAY.size || i.alwaysHandleSupSub);
      return a ? r0 : null;
    } else if (i.type === "operatorname") {
      var n = i.alwaysHandleSupSub && (r.style.size === U.DISPLAY.size || i.limits);
      return n ? i0 : null;
    } else {
      if (i.type === "accent")
        return tt(i.base) ? Ya : null;
      if (i.type === "horizBrace") {
        var o = !t.sub;
        return o === i.isOver ? xa : null;
      } else
        return null;
    }
  else return null;
};
wt({
  type: "supsub",
  htmlBuilder(e, t) {
    var r = Po(e, t);
    if (r)
      return r(e, t);
    var i = e.base, a = e.sup, n = e.sub, o = te(i, t), s, l, d = t.fontMetrics(), c = 0, f = 0, g = i && tt(i);
    if (a) {
      var m = t.havingStyle(t.style.sup());
      s = te(a, m, t), g || (c = o.height - m.fontMetrics().supDrop * m.sizeMultiplier / t.sizeMultiplier);
    }
    if (n) {
      var w = t.havingStyle(t.style.sub());
      l = te(n, w, t), g || (f = o.depth + w.fontMetrics().subDrop * w.sizeMultiplier / t.sizeMultiplier);
    }
    var k;
    t.style === U.DISPLAY ? k = d.sup1 : t.style.cramped ? k = d.sup3 : k = d.sup2;
    var v = t.sizeMultiplier, M = W(0.5 / d.ptPerEm / v), C = null;
    if (l) {
      var A = e.base && e.base.type === "op" && e.base.name && (e.base.name === "\\oiint" || e.base.name === "\\oiiint");
      if (o instanceof De || A) {
        var z;
        C = W(-((z = o.italic) != null ? z : 0));
      }
    }
    var I;
    if (s && l) {
      c = Math.max(c, k, s.depth + 0.25 * d.xHeight), f = Math.max(f, d.sub2);
      var B = d.defaultRuleThickness, $ = 4 * B;
      if (c - s.depth - (l.height - f) < $) {
        f = $ - (c - s.depth) + l.height;
        var R = 0.8 * d.xHeight - (c - s.depth);
        R > 0 && (c += R, f -= R);
      }
      var Y = [{
        type: "elem",
        elem: l,
        shift: f,
        marginRight: M,
        marginLeft: C
      }, {
        type: "elem",
        elem: s,
        shift: -c,
        marginRight: M
      }];
      I = re({
        positionType: "individualShift",
        children: Y
      });
    } else if (l) {
      f = Math.max(f, d.sub1, l.height - 0.8 * d.xHeight);
      var q = [{
        type: "elem",
        elem: l,
        marginLeft: C,
        marginRight: M
      }];
      I = re({
        positionType: "shift",
        positionData: f,
        children: q
      });
    } else if (s)
      c = Math.max(c, k, s.depth + 0.25 * d.xHeight), I = re({
        positionType: "shift",
        positionData: -c,
        children: [{
          type: "elem",
          elem: s,
          marginRight: M
        }]
      });
    else
      throw new Error("supsub must have either sup or sub.");
    var K = Vr(o, "right") || "mord";
    return _([K], [o, _(["msupsub"], [I])], t);
  },
  mathmlBuilder(e, t) {
    var r = !1, i, a;
    e.base && e.base.type === "horizBrace" && (a = !!e.sup, a === e.base.isOver && (r = !0, i = e.base.isOver)), e.base && (e.base.type === "op" || e.base.type === "operatorname") && (e.base.parentIsSupSub = !0);
    var n = [se(e.base, t)];
    e.sub && n.push(se(e.sub, t)), e.sup && n.push(se(e.sup, t));
    var o;
    if (r)
      o = i ? "mover" : "munder";
    else if (e.sub)
      if (e.sup) {
        var d = e.base;
        d && d.type === "op" && d.limits && t.style === U.DISPLAY || d && d.type === "operatorname" && d.alwaysHandleSupSub && (t.style === U.DISPLAY || d.limits) ? o = "munderover" : o = "msubsup";
      } else {
        var l = e.base;
        l && l.type === "op" && l.limits && (t.style === U.DISPLAY || l.alwaysHandleSupSub) || l && l.type === "operatorname" && l.alwaysHandleSupSub && (l.limits || t.style === U.DISPLAY) ? o = "munder" : o = "msub";
      }
    else {
      var s = e.base;
      s && s.type === "op" && s.limits && (t.style === U.DISPLAY || s.alwaysHandleSupSub) || s && s.type === "operatorname" && s.alwaysHandleSupSub && (s.limits || t.style === U.DISPLAY) ? o = "mover" : o = "msup";
    }
    return new D(o, n);
  }
});
wt({
  type: "atom",
  htmlBuilder(e, t) {
    return oi(e.text, e.mode, t, ["m" + e.family]);
  },
  mathmlBuilder(e, t) {
    var r = new D("mo", [Fe(e.text, e.mode)]);
    if (e.family === "bin") {
      var i = hi(e, t);
      i === "bold-italic" && r.setAttribute("mathvariant", i);
    } else e.family === "punct" ? r.setAttribute("separator", "true") : (e.family === "open" || e.family === "close") && r.setAttribute("stretchy", "false");
    return r;
  }
});
var o0 = {
  mi: "italic",
  mn: "normal",
  mtext: "normal"
};
wt({
  type: "mathord",
  htmlBuilder(e, t) {
    return or(e, t);
  },
  mathmlBuilder(e, t) {
    var r = new D("mi", [Fe(e.text, e.mode, t)]), i = hi(e, t) || "italic";
    return i !== o0[r.type] && r.setAttribute("mathvariant", i), r;
  }
});
wt({
  type: "textord",
  htmlBuilder(e, t) {
    return or(e, t);
  },
  mathmlBuilder(e, t) {
    var r = Fe(e.text, e.mode, t), i = hi(e, t) || "normal", a;
    return e.mode === "text" ? a = new D("mtext", [r]) : /[0-9]/.test(e.text) ? a = new D("mn", [r]) : e.text === "\\prime" ? a = new D("mo", [r]) : a = new D("mi", [r]), i !== o0[a.type] && a.setAttribute("mathvariant", i), a;
  }
});
var aa = /* @__PURE__ */ new Map([["\\nobreak", "nobreak"], ["\\allowbreak", "allowbreak"]]), na = /* @__PURE__ */ new Map([[" ", {}], ["\\ ", {}], ["~", {
  className: "nobreak"
}], ["\\space", {}], ["\\nobreakspace", {
  className: "nobreak"
}]]);
wt({
  type: "spacing",
  htmlBuilder(e, t) {
    var r = na.get(e.text), i = aa.get(e.text);
    if (r) {
      var a = r.className || "";
      if (e.mode === "text") {
        var n = or(e, t);
        return n.classes.push(a), n;
      } else
        return _(["mspace", a], [oi(e.text, e.mode, t)], t);
    } else {
      if (i)
        return _(["mspace", i], [], t);
      throw new L('Unknown type of space "' + e.text + '"');
    }
  },
  mathmlBuilder(e, t) {
    var r;
    if (na.has(e.text))
      r = new D("mtext", [new Se(" ")]);
    else {
      if (aa.has(e.text))
        return new D("mspace");
      throw new L('Unknown type of space "' + e.text + '"');
    }
    return r;
  }
});
var oa = () => {
  var e = new D("mtd", []);
  return e.setAttribute("width", "50%"), e;
};
wt({
  type: "tag",
  mathmlBuilder(e, t) {
    var r = new D("mtable", [new D("mtr", [oa(), new D("mtd", [ut(e.body, t)]), oa(), new D("mtd", [ut(e.tag, t)])])]);
    return r.setAttribute("width", "100%"), r;
  }
});
var sa = {
  "\\text": void 0,
  "\\textrm": "textrm",
  "\\textsf": "textsf",
  "\\texttt": "texttt",
  "\\textnormal": "textrm"
}, la = {
  "\\textbf": "textbf",
  "\\textmd": "textmd"
}, Ao = {
  "\\textit": "textit",
  "\\textup": "textup"
}, ha = (e, t) => {
  var r = e.font;
  if (r) {
    if (sa[r])
      return t.withTextFontFamily(sa[r]);
    if (la[r])
      return t.withTextFontWeight(la[r]);
    if (r === "\\emph")
      return t.fontShape === "textit" ? t.withTextFontShape("textup") : t.withTextFontShape("textit");
  } else return t;
  return t.withTextFontShape(Ao[r]);
};
X({
  type: "text",
  names: [
    // Font families
    "\\text",
    "\\textrm",
    "\\textsf",
    "\\texttt",
    "\\textnormal",
    // Font weights
    "\\textbf",
    "\\textmd",
    // Font Shapes
    "\\textit",
    "\\textup",
    "\\emph"
  ],
  numArgs: 1,
  argTypes: ["text"],
  allowedInArgument: !0,
  allowedInText: !0,
  handler(e, t) {
    var r = e.parser, i = e.funcName, a = t[0];
    return {
      type: "text",
      mode: r.mode,
      body: ke(a),
      font: i
    };
  },
  htmlBuilder(e, t) {
    var r = ha(e, t), i = Me(e.body, r, !0);
    return _(["mord", "text"], i, r);
  },
  mathmlBuilder(e, t) {
    var r = ha(e, t);
    return ut(e.body, r);
  }
});
X({
  type: "underline",
  names: ["\\underline"],
  numArgs: 1,
  allowedInText: !0,
  handler(e, t) {
    var r = e.parser;
    return {
      type: "underline",
      mode: r.mode,
      body: t[0]
    };
  },
  htmlBuilder(e, t) {
    var r = te(e.body, t), i = At("underline-line", t), a = t.fontMetrics().defaultRuleThickness, n = re({
      positionType: "top",
      positionData: r.height,
      children: [{
        type: "kern",
        size: a
      }, {
        type: "elem",
        elem: i
      }, {
        type: "kern",
        size: 3 * a
      }, {
        type: "elem",
        elem: r
      }]
    });
    return _(["mord", "katex-underline"], [n], t);
  },
  mathmlBuilder(e, t) {
    var r = new D("mo", [new Se("‾")]);
    r.setAttribute("stretchy", "true");
    var i = new D("munder", [se(e.body, t), r]);
    return i.setAttribute("accentunder", "true"), i;
  }
});
X({
  type: "vcenter",
  names: ["\\vcenter"],
  numArgs: 1,
  argTypes: ["original"],
  // In LaTeX, \vcenter can act only on a box.
  allowedInText: !1,
  handler(e, t) {
    var r = e.parser;
    return {
      type: "vcenter",
      mode: r.mode,
      body: t[0]
    };
  },
  htmlBuilder(e, t) {
    var r = te(e.body, t), i = t.fontMetrics().axisHeight, a = 0.5 * (r.height - i - (r.depth + i));
    return re({
      positionType: "shift",
      positionData: a,
      children: [{
        type: "elem",
        elem: r
      }]
    });
  },
  mathmlBuilder(e, t) {
    var r = new D("mpadded", [se(e.body, t)], ["vcenter"]);
    return new D("mrow", [r]);
  }
});
X({
  type: "verb",
  names: ["\\verb"],
  numArgs: 0,
  allowedInText: !0,
  handler(e, t, r) {
    throw new L("\\verb ended by end of line instead of matching delimiter");
  },
  htmlBuilder(e, t) {
    for (var r = da(e), i = [], a = t.havingStyle(t.style.text()), n = 0; n < r.length; n++) {
      var o = r[n];
      o === "~" && (o = "\\textasciitilde"), i.push(Be(o, "Typewriter-Regular", e.mode, a, ["mord", "texttt"]));
    }
    return _(["mord", "text"].concat(a.sizingClasses(t)), Aa(i), a);
  },
  mathmlBuilder(e, t) {
    var r = new Se(da(e)), i = new D("mtext", [r]);
    return i.setAttribute("mathvariant", "monospace"), i;
  }
});
var da = (e) => e.body.replace(/ /g, e.star ? "␣" : " "), ot = $a, s0 = `[ \r
	]`, Io = "\\\\[a-zA-Z@]+", zo = "\\\\[^\uD800-\uDFFF]", Bo = "(" + Io + ")" + s0 + "*", $o = `\\\\(
|[ \r	]+
?)[ \r	]*`, xr = "[̀-ͯ]", Eo = new RegExp(xr + "+$"), _o = "(" + s0 + "+)|" + // whitespace
($o + "|") + // \whitespace
"([!-\\[\\]-‧‪-퟿豈-￿]" + // single codepoint
(xr + "*") + // ...plus accents
"|[\uD800-\uDBFF][\uDC00-\uDFFF]" + // surrogate pair
(xr + "*") + // ...plus accents
"|\\\\verb\\*([^]).*?\\4|\\\\verb([^*a-zA-Z]).*?\\5" + // \verb unstarred
("|" + Bo) + // \macroName + spaces
("|" + zo + ")");
class ua {
  constructor(t, r) {
    this.input = void 0, this.settings = void 0, this.tokenRegex = void 0, this.catcodes = void 0, this.input = t, this.settings = r, this.tokenRegex = new RegExp(_o, "g"), this.catcodes = {
      "%": 14,
      // comment character
      "~": 13
      // active character
    };
  }
  setCatcode(t, r) {
    this.catcodes[t] = r;
  }
  /**
   * This function lexes a single token.
   */
  lex() {
    var t = this.input, r = this.tokenRegex.lastIndex;
    if (r === t.length)
      return new Le("EOF", new _e(this, r, r));
    var i = this.tokenRegex.exec(t);
    if (i === null || i.index !== r)
      throw new L("Unexpected character: '" + t[r] + "'", new Le(t[r], new _e(this, r, r + 1)));
    var a = i[6] || i[3] || (i[2] ? "\\ " : " ");
    if (this.catcodes[a] === 14) {
      var n = t.indexOf(`
`, this.tokenRegex.lastIndex);
      return n === -1 ? (this.tokenRegex.lastIndex = t.length, this.settings.reportNonstrict("commentAtEnd", "% comment has no terminating newline; LaTeX would fail because of commenting the end of math mode (e.g. $)")) : this.tokenRegex.lastIndex = n + 1, this.lex();
    }
    return new Le(a, new _e(this, r, this.tokenRegex.lastIndex));
  }
}
class Ro {
  /**
   * Both arguments are optional.  The first argument is an object of
   * built-in mappings which never change.  The second argument is an object
   * of initial (global-level) mappings, which will constantly change
   * according to any global/top-level `set`s done.
   */
  constructor(t, r) {
    t === void 0 && (t = {}), r === void 0 && (r = {}), this.current = void 0, this.builtins = void 0, this.undefStack = void 0, this.current = r, this.builtins = t, this.undefStack = [];
  }
  /**
   * Start a new nested group, affecting future local `set`s.
   */
  beginGroup() {
    this.undefStack.push({});
  }
  /**
   * End current nested group, restoring values before the group began.
   */
  endGroup() {
    if (this.undefStack.length === 0)
      throw new L("Unbalanced namespace destruction: attempt to pop global namespace; please report this as a bug");
    var t = this.undefStack.pop();
    for (var r of Object.keys(t))
      t[r] === void 0 ? delete this.current[r] : this.current[r] = t[r];
  }
  /**
   * Ends all currently nested groups (if any), restoring values before the
   * groups began.  Useful in case of an error in the middle of parsing.
   */
  endGroups() {
    for (; this.undefStack.length > 0; )
      this.endGroup();
  }
  /**
   * Detect whether `name` has a definition.  Equivalent to
   * `get(name) != null`.
   */
  has(t) {
    return Object.prototype.hasOwnProperty.call(this.current, t) || Object.prototype.hasOwnProperty.call(this.builtins, t);
  }
  /**
   * Get the current value of a name, or `undefined` if there is no value.
   *
   * Note: Do not use `if (namespace.get(...))` to detect whether a macro
   * is defined, as the definition may be the empty string which evaluates
   * to `false` in JavaScript.  Use `if (namespace.get(...) != null)` or
   * `if (namespace.has(...))`.
   */
  get(t) {
    return Object.prototype.hasOwnProperty.call(this.current, t) ? this.current[t] : Object.prototype.hasOwnProperty.call(this.builtins, t) ? this.builtins[t] : void 0;
  }
  /**
   * Set the current value of a name, and optionally set it globally too.
   * Local set() sets the current value and (when appropriate) adds an undo
   * operation to the undo stack.  Global set() may change the undo
   * operation at every level, so takes time linear in their number.
   * A value of undefined means to delete existing definitions.
   */
  set(t, r, i) {
    if (i === void 0 && (i = !1), i) {
      for (var a = 0; a < this.undefStack.length; a++)
        delete this.undefStack[a][t];
      this.undefStack.length > 0 && (this.undefStack[this.undefStack.length - 1][t] = r);
    } else {
      var n = this.undefStack[this.undefStack.length - 1];
      n && !Object.prototype.hasOwnProperty.call(n, t) && (n[t] = Object.prototype.hasOwnProperty.call(this.current, t) ? this.current[t] : void 0);
    }
    r == null ? delete this.current[t] : this.current[t] = r;
  }
}
var Lo = Za;
y("\\noexpand", function(e) {
  var t = e.popToken();
  return e.isExpandable(t.text) && (t.noexpand = !0, t.treatAsRelax = !0), {
    tokens: [t],
    numArgs: 0
  };
});
y("\\expandafter", function(e) {
  var t = e.popToken();
  return e.expandOnce(!0), {
    tokens: [t],
    numArgs: 0
  };
});
y("\\@firstoftwo", function(e) {
  var t = e.consumeArgs(2);
  return {
    tokens: t[0],
    numArgs: 0
  };
});
y("\\@secondoftwo", function(e) {
  var t = e.consumeArgs(2);
  return {
    tokens: t[1],
    numArgs: 0
  };
});
y("\\@ifnextchar", function(e) {
  var t = e.consumeArgs(3);
  e.consumeSpaces();
  var r = e.future();
  return t[0].length === 1 && t[0][0].text === r.text ? {
    tokens: t[1],
    numArgs: 0
  } : {
    tokens: t[2],
    numArgs: 0
  };
});
y("\\@ifstar", "\\@ifnextchar *{\\@firstoftwo{#1}}");
y("\\TextOrMath", function(e) {
  var t = e.consumeArgs(2);
  return e.mode === "text" ? {
    tokens: t[0],
    numArgs: 0
  } : {
    tokens: t[1],
    numArgs: 0
  };
});
var ma = {
  0: 0,
  1: 1,
  2: 2,
  3: 3,
  4: 4,
  5: 5,
  6: 6,
  7: 7,
  8: 8,
  9: 9,
  a: 10,
  A: 10,
  b: 11,
  B: 11,
  c: 12,
  C: 12,
  d: 13,
  D: 13,
  e: 14,
  E: 14,
  f: 15,
  F: 15
};
y("\\char", function(e) {
  var t = e.popToken(), r, i = 0;
  if (t.text === "'")
    r = 8, t = e.popToken();
  else if (t.text === '"')
    r = 16, t = e.popToken();
  else if (t.text === "`")
    if (t = e.popToken(), t.text[0] === "\\")
      i = t.text.charCodeAt(1);
    else {
      if (t.text === "EOF")
        throw new L("\\char` missing argument");
      i = t.text.charCodeAt(0);
    }
  else
    r = 10;
  if (r) {
    if (i = ma[t.text], i == null || i >= r)
      throw new L("Invalid base-" + r + " digit " + t.text);
    for (var a; (a = ma[e.future().text]) != null && a < r; )
      i *= r, i += a, e.popToken();
  }
  return "\\@char{" + i + "}";
});
var fi = (e, t, r, i) => {
  var a = e.consumeArg().tokens;
  if (a.length !== 1)
    throw new L("\\newcommand's first argument must be a macro name");
  var n = a[0].text, o = e.isDefined(n);
  if (o && !t)
    throw new L("\\newcommand{" + n + "} attempting to redefine " + (n + "; use \\renewcommand"));
  if (!o && !r)
    throw new L("\\renewcommand{" + n + "} when command " + n + " does not yet exist; use \\newcommand");
  var s = 0;
  if (a = e.consumeArg().tokens, a.length === 1 && a[0].text === "[") {
    for (var l = "", d = e.expandNextToken(); d.text !== "]" && d.text !== "EOF"; )
      l += d.text, d = e.expandNextToken();
    if (!l.match(/^\s*[0-9]+\s*$/))
      throw new L("Invalid number of arguments: " + l);
    s = parseInt(l), a = e.consumeArg().tokens;
  }
  return o && i || e.macros.set(n, {
    tokens: a,
    numArgs: s
  }), "";
};
y("\\newcommand", (e) => fi(e, !1, !0, !1));
y("\\renewcommand", (e) => fi(e, !0, !1, !1));
y("\\providecommand", (e) => fi(e, !0, !0, !0));
y("\\message", (e) => {
  var t = e.consumeArgs(1)[0];
  return console.log(t.reverse().map((r) => r.text).join("")), "";
});
y("\\errmessage", (e) => {
  var t = e.consumeArgs(1)[0];
  return console.error(t.reverse().map((r) => r.text).join("")), "";
});
y("\\show", (e) => {
  var t = e.popToken(), r = t.text;
  return console.log(t, e.macros.get(r), ot[r], fe.math[r], fe.text[r]), "";
});
y("\\bgroup", "{");
y("\\egroup", "}");
y("~", "\\nobreakspace");
y("\\lq", "`");
y("\\rq", "'");
y("\\aa", "\\r a");
y("\\AA", "\\r A");
y("\\textcopyright", "\\html@mathml{\\textcircled{c}}{\\char`©}");
y("\\copyright", "\\TextOrMath{\\textcopyright}{\\text{\\textcopyright}}");
y("\\textregistered", "\\html@mathml{\\textcircled{\\scriptsize R}}{\\char`®}");
y("ℬ", "\\mathscr{B}");
y("ℰ", "\\mathscr{E}");
y("ℱ", "\\mathscr{F}");
y("ℋ", "\\mathscr{H}");
y("ℐ", "\\mathscr{I}");
y("ℒ", "\\mathscr{L}");
y("ℳ", "\\mathscr{M}");
y("ℛ", "\\mathscr{R}");
y("ℭ", "\\mathfrak{C}");
y("ℌ", "\\mathfrak{H}");
y("ℨ", "\\mathfrak{Z}");
y("\\Bbbk", "\\Bbb{k}");
y("\\llap", "\\mathllap{\\textrm{#1}}");
y("\\rlap", "\\mathrlap{\\textrm{#1}}");
y("\\clap", "\\mathclap{\\textrm{#1}}");
y("\\mathstrut", "\\vphantom{(}");
y("\\underbar", "\\underline{\\text{#1}}");
y("\\not", '\\html@mathml{\\mathrel{\\mathrlap\\@not}\\nobreak}{\\char"338}');
y("\\neq", "\\html@mathml{\\mathrel{\\not=}}{\\mathrel{\\char`≠}}");
y("\\ne", "\\neq");
y("≠", "\\neq");
y("\\notin", "\\html@mathml{\\mathrel{{\\in}\\mathllap{/\\mskip1mu}}}{\\mathrel{\\char`∉}}");
y("∉", "\\notin");
y("≘", "\\html@mathml{\\mathrel{=\\kern{-1em}\\raisebox{0.4em}{$\\scriptsize\\frown$}}}{\\mathrel{\\char`≘}}");
y("≙", "\\html@mathml{\\stackrel{\\tiny\\wedge}{=}}{\\mathrel{\\char`≘}}");
y("≚", "\\html@mathml{\\stackrel{\\tiny\\vee}{=}}{\\mathrel{\\char`≚}}");
y("≛", "\\html@mathml{\\stackrel{\\scriptsize\\star}{=}}{\\mathrel{\\char`≛}}");
y("≝", "\\html@mathml{\\stackrel{\\tiny\\mathrm{def}}{=}}{\\mathrel{\\char`≝}}");
y("≞", "\\html@mathml{\\stackrel{\\tiny\\mathrm{m}}{=}}{\\mathrel{\\char`≞}}");
y("≟", "\\html@mathml{\\stackrel{\\tiny?}{=}}{\\mathrel{\\char`≟}}");
y("⟂", "\\perp");
y("‼", "\\mathclose{!\\mkern-0.8mu!}");
y("∌", "\\notni");
y("⌜", "\\ulcorner");
y("⌝", "\\urcorner");
y("⌞", "\\llcorner");
y("⌟", "\\lrcorner");
y("©", "\\copyright");
y("®", "\\textregistered");
y("\\ulcorner", '\\html@mathml{\\@ulcorner}{\\mathop{\\char"231c}}');
y("\\urcorner", '\\html@mathml{\\@urcorner}{\\mathop{\\char"231d}}');
y("\\llcorner", '\\html@mathml{\\@llcorner}{\\mathop{\\char"231e}}');
y("\\lrcorner", '\\html@mathml{\\@lrcorner}{\\mathop{\\char"231f}}');
y("\\vdots", "{\\varvdots\\rule{0pt}{15pt}}");
y("⋮", "\\vdots");
y("\\varGamma", "\\mathit{\\Gamma}");
y("\\varDelta", "\\mathit{\\Delta}");
y("\\varTheta", "\\mathit{\\Theta}");
y("\\varLambda", "\\mathit{\\Lambda}");
y("\\varXi", "\\mathit{\\Xi}");
y("\\varPi", "\\mathit{\\Pi}");
y("\\varSigma", "\\mathit{\\Sigma}");
y("\\varUpsilon", "\\mathit{\\Upsilon}");
y("\\varPhi", "\\mathit{\\Phi}");
y("\\varPsi", "\\mathit{\\Psi}");
y("\\varOmega", "\\mathit{\\Omega}");
y("\\substack", "\\begin{subarray}{c}#1\\end{subarray}");
y("\\colon", "\\nobreak\\mskip2mu\\mathpunct{}\\mathchoice{\\mkern-3mu}{\\mkern-3mu}{}{}{:}\\mskip6mu\\relax");
y("\\boxed", "\\fbox{$\\displaystyle{#1}$}");
y("\\iff", "\\DOTSB\\;\\Longleftrightarrow\\;");
y("\\implies", "\\DOTSB\\;\\Longrightarrow\\;");
y("\\impliedby", "\\DOTSB\\;\\Longleftarrow\\;");
y("\\dddot", "{\\overset{\\raisebox{-0.1ex}{\\normalsize ...}}{#1}}");
y("\\ddddot", "{\\overset{\\raisebox{-0.1ex}{\\normalsize ....}}{#1}}");
var ca = {
  ",": "\\dotsc",
  "\\not": "\\dotsb",
  // \keybin@ checks for the following:
  "+": "\\dotsb",
  "=": "\\dotsb",
  "<": "\\dotsb",
  ">": "\\dotsb",
  "-": "\\dotsb",
  "*": "\\dotsb",
  ":": "\\dotsb",
  // Symbols whose definition starts with \DOTSB:
  "\\DOTSB": "\\dotsb",
  "\\coprod": "\\dotsb",
  "\\bigvee": "\\dotsb",
  "\\bigwedge": "\\dotsb",
  "\\biguplus": "\\dotsb",
  "\\bigcap": "\\dotsb",
  "\\bigcup": "\\dotsb",
  "\\prod": "\\dotsb",
  "\\sum": "\\dotsb",
  "\\bigotimes": "\\dotsb",
  "\\bigoplus": "\\dotsb",
  "\\bigodot": "\\dotsb",
  "\\bigsqcup": "\\dotsb",
  "\\And": "\\dotsb",
  "\\longrightarrow": "\\dotsb",
  "\\Longrightarrow": "\\dotsb",
  "\\longleftarrow": "\\dotsb",
  "\\Longleftarrow": "\\dotsb",
  "\\longleftrightarrow": "\\dotsb",
  "\\Longleftrightarrow": "\\dotsb",
  "\\mapsto": "\\dotsb",
  "\\longmapsto": "\\dotsb",
  "\\hookrightarrow": "\\dotsb",
  "\\doteq": "\\dotsb",
  // Symbols whose definition starts with \mathbin:
  "\\mathbin": "\\dotsb",
  // Symbols whose definition starts with \mathrel:
  "\\mathrel": "\\dotsb",
  "\\relbar": "\\dotsb",
  "\\Relbar": "\\dotsb",
  "\\xrightarrow": "\\dotsb",
  "\\xleftarrow": "\\dotsb",
  // Symbols whose definition starts with \DOTSI:
  "\\DOTSI": "\\dotsi",
  "\\int": "\\dotsi",
  "\\oint": "\\dotsi",
  "\\iint": "\\dotsi",
  "\\iiint": "\\dotsi",
  "\\iiiint": "\\dotsi",
  "\\idotsint": "\\dotsi",
  // Symbols whose definition starts with \DOTSX:
  "\\DOTSX": "\\dotsx"
}, Do = /* @__PURE__ */ new Set(["bin", "rel"]);
y("\\dots", function(e) {
  var t = "\\dotso", r = e.expandAfterFuture().text;
  return r in ca ? t = ca[r] : (r.slice(0, 4) === "\\not" || r in fe.math && Do.has(fe.math[r].group)) && (t = "\\dotsb"), t;
});
var pi = {
  // \rightdelim@ checks for the following:
  ")": !0,
  "]": !0,
  "\\rbrack": !0,
  "\\}": !0,
  "\\rbrace": !0,
  "\\rangle": !0,
  "\\rceil": !0,
  "\\rfloor": !0,
  "\\rgroup": !0,
  "\\rmoustache": !0,
  "\\right": !0,
  "\\bigr": !0,
  "\\biggr": !0,
  "\\Bigr": !0,
  "\\Biggr": !0,
  // \extra@ also tests for the following:
  $: !0,
  // \extrap@ checks for the following:
  ";": !0,
  ".": !0,
  ",": !0
};
y("\\dotso", function(e) {
  var t = e.future().text;
  return t in pi ? "\\ldots\\," : "\\ldots";
});
y("\\dotsc", function(e) {
  var t = e.future().text;
  return t in pi && t !== "," ? "\\ldots\\," : "\\ldots";
});
y("\\cdots", function(e) {
  var t = e.future().text;
  return t in pi ? "\\@cdots\\," : "\\@cdots";
});
y("\\dotsb", "\\cdots");
y("\\dotsm", "\\cdots");
y("\\dotsi", "\\!\\cdots");
y("\\dotsx", "\\ldots\\,");
y("\\DOTSI", "\\relax");
y("\\DOTSB", "\\relax");
y("\\DOTSX", "\\relax");
y("\\tmspace", "\\TextOrMath{\\kern#1#3}{\\mskip#1#2}\\relax");
y("\\,", "\\tmspace+{3mu}{.1667em}");
y("\\thinspace", "\\,");
y("\\>", "\\mskip{4mu}");
y("\\:", "\\tmspace+{4mu}{.2222em}");
y("\\medspace", "\\:");
y("\\;", "\\tmspace+{5mu}{.2777em}");
y("\\thickspace", "\\;");
y("\\!", "\\tmspace-{3mu}{.1667em}");
y("\\negthinspace", "\\!");
y("\\negmedspace", "\\tmspace-{4mu}{.2222em}");
y("\\negthickspace", "\\tmspace-{5mu}{.277em}");
y("\\enspace", "\\kern.5em ");
y("\\enskip", "\\hskip.5em\\relax");
y("\\quad", "\\hskip1em\\relax");
y("\\qquad", "\\hskip2em\\relax");
y("\\tag", "\\@ifstar\\tag@literal\\tag@paren");
y("\\tag@paren", "\\tag@literal{({#1})}");
y("\\tag@literal", (e) => {
  if (e.macros.get("\\df@tag"))
    throw new L("Multiple \\tag");
  return "\\gdef\\df@tag{\\text{#1}}";
});
y("\\bmod", "\\mathchoice{\\mskip1mu}{\\mskip1mu}{\\mskip5mu}{\\mskip5mu}\\mathbin{\\rm mod}\\mathchoice{\\mskip1mu}{\\mskip1mu}{\\mskip5mu}{\\mskip5mu}");
y("\\pod", "\\allowbreak\\mathchoice{\\mkern18mu}{\\mkern8mu}{\\mkern8mu}{\\mkern8mu}(#1)");
y("\\pmod", "\\pod{{\\rm mod}\\mkern6mu#1}");
y("\\mod", "\\allowbreak\\mathchoice{\\mkern18mu}{\\mkern12mu}{\\mkern12mu}{\\mkern12mu}{\\rm mod}\\,\\,#1");
y("\\newline", "\\\\\\relax");
y("\\TeX", "\\textrm{\\html@mathml{T\\kern-.1667em\\raisebox{-.5ex}{E}\\kern-.125emX}{TeX}}");
var l0 = W(Ve["Main-Regular"][84][1] - 0.7 * Ve["Main-Regular"][65][1]);
y("\\LaTeX", "\\textrm{\\html@mathml{" + ("L\\kern-.36em\\raisebox{" + l0 + "}{\\scriptstyle A}") + "\\kern-.15em\\TeX}{LaTeX}}");
y("\\KaTeX", "\\textrm{\\html@mathml{" + ("K\\kern-.17em\\raisebox{" + l0 + "}{\\scriptstyle A}") + "\\kern-.15em\\TeX}{KaTeX}}");
y("\\hspace", "\\@ifstar\\@hspacer\\@hspace");
y("\\@hspace", "\\hskip #1\\relax");
y("\\@hspacer", "\\rule{0pt}{0pt}\\hskip #1\\relax");
y("\\ordinarycolon", ":");
y("\\vcentcolon", "\\mathrel{\\mathop\\ordinarycolon}");
y("\\dblcolon", '\\html@mathml{\\mathrel{\\vcentcolon\\mathrel{\\mkern-.9mu}\\vcentcolon}}{\\mathop{\\char"2237}}');
y("\\coloneqq", '\\html@mathml{\\mathrel{\\vcentcolon\\mathrel{\\mkern-1.2mu}=}}{\\mathop{\\char"2254}}');
y("\\Coloneqq", '\\html@mathml{\\mathrel{\\dblcolon\\mathrel{\\mkern-1.2mu}=}}{\\mathop{\\char"2237\\char"3d}}');
y("\\coloneq", '\\html@mathml{\\mathrel{\\vcentcolon\\mathrel{\\mkern-1.2mu}\\mathrel{-}}}{\\mathop{\\char"3a\\char"2212}}');
y("\\Coloneq", '\\html@mathml{\\mathrel{\\dblcolon\\mathrel{\\mkern-1.2mu}\\mathrel{-}}}{\\mathop{\\char"2237\\char"2212}}');
y("\\eqqcolon", '\\html@mathml{\\mathrel{=\\mathrel{\\mkern-1.2mu}\\vcentcolon}}{\\mathop{\\char"2255}}');
y("\\Eqqcolon", '\\html@mathml{\\mathrel{=\\mathrel{\\mkern-1.2mu}\\dblcolon}}{\\mathop{\\char"3d\\char"2237}}');
y("\\eqcolon", '\\html@mathml{\\mathrel{\\mathrel{-}\\mathrel{\\mkern-1.2mu}\\vcentcolon}}{\\mathop{\\char"2239}}');
y("\\Eqcolon", '\\html@mathml{\\mathrel{\\mathrel{-}\\mathrel{\\mkern-1.2mu}\\dblcolon}}{\\mathop{\\char"2212\\char"2237}}');
y("\\colonapprox", '\\html@mathml{\\mathrel{\\vcentcolon\\mathrel{\\mkern-1.2mu}\\approx}}{\\mathop{\\char"3a\\char"2248}}');
y("\\Colonapprox", '\\html@mathml{\\mathrel{\\dblcolon\\mathrel{\\mkern-1.2mu}\\approx}}{\\mathop{\\char"2237\\char"2248}}');
y("\\colonsim", '\\html@mathml{\\mathrel{\\vcentcolon\\mathrel{\\mkern-1.2mu}\\sim}}{\\mathop{\\char"3a\\char"223c}}');
y("\\Colonsim", '\\html@mathml{\\mathrel{\\dblcolon\\mathrel{\\mkern-1.2mu}\\sim}}{\\mathop{\\char"2237\\char"223c}}');
y("∷", "\\dblcolon");
y("∹", "\\eqcolon");
y("≔", "\\coloneqq");
y("≕", "\\eqqcolon");
y("⩴", "\\Coloneqq");
y("\\ratio", "\\vcentcolon");
y("\\coloncolon", "\\dblcolon");
y("\\colonequals", "\\coloneqq");
y("\\coloncolonequals", "\\Coloneqq");
y("\\equalscolon", "\\eqqcolon");
y("\\equalscoloncolon", "\\Eqqcolon");
y("\\colonminus", "\\coloneq");
y("\\coloncolonminus", "\\Coloneq");
y("\\minuscolon", "\\eqcolon");
y("\\minuscoloncolon", "\\Eqcolon");
y("\\coloncolonapprox", "\\Colonapprox");
y("\\coloncolonsim", "\\Colonsim");
y("\\simcolon", "\\mathrel{\\sim\\mathrel{\\mkern-1.2mu}\\vcentcolon}");
y("\\simcoloncolon", "\\mathrel{\\sim\\mathrel{\\mkern-1.2mu}\\dblcolon}");
y("\\approxcolon", "\\mathrel{\\approx\\mathrel{\\mkern-1.2mu}\\vcentcolon}");
y("\\approxcoloncolon", "\\mathrel{\\approx\\mathrel{\\mkern-1.2mu}\\dblcolon}");
y("\\notni", "\\html@mathml{\\not\\ni}{\\mathrel{\\char`∌}}");
y("\\limsup", "\\DOTSB\\operatorname*{lim\\,sup}");
y("\\liminf", "\\DOTSB\\operatorname*{lim\\,inf}");
y("\\injlim", "\\DOTSB\\operatorname*{inj\\,lim}");
y("\\projlim", "\\DOTSB\\operatorname*{proj\\,lim}");
y("\\varlimsup", "\\DOTSB\\operatorname*{\\overline{lim}}");
y("\\varliminf", "\\DOTSB\\operatorname*{\\underline{lim}}");
y("\\varinjlim", "\\DOTSB\\operatorname*{\\underrightarrow{lim}}");
y("\\varprojlim", "\\DOTSB\\operatorname*{\\underleftarrow{lim}}");
y("\\gvertneqq", "\\html@mathml{\\@gvertneqq}{≩}");
y("\\lvertneqq", "\\html@mathml{\\@lvertneqq}{≨}");
y("\\ngeqq", "\\html@mathml{\\@ngeqq}{≱}");
y("\\ngeqslant", "\\html@mathml{\\@ngeqslant}{≱}");
y("\\nleqq", "\\html@mathml{\\@nleqq}{≰}");
y("\\nleqslant", "\\html@mathml{\\@nleqslant}{≰}");
y("\\nshortmid", "\\html@mathml{\\@nshortmid}{∤}");
y("\\nshortparallel", "\\html@mathml{\\@nshortparallel}{∦}");
y("\\nsubseteqq", "\\html@mathml{\\@nsubseteqq}{⊈}");
y("\\nsupseteqq", "\\html@mathml{\\@nsupseteqq}{⊉}");
y("\\varsubsetneq", "\\html@mathml{\\@varsubsetneq}{⊊}");
y("\\varsubsetneqq", "\\html@mathml{\\@varsubsetneqq}{⫋}");
y("\\varsupsetneq", "\\html@mathml{\\@varsupsetneq}{⊋}");
y("\\varsupsetneqq", "\\html@mathml{\\@varsupsetneqq}{⫌}");
y("\\imath", "\\html@mathml{\\@imath}{ı}");
y("\\jmath", "\\html@mathml{\\@jmath}{ȷ}");
y("\\llbracket", "\\html@mathml{\\mathopen{[\\mkern-3.2mu[}}{\\mathopen{\\char`⟦}}");
y("\\rrbracket", "\\html@mathml{\\mathclose{]\\mkern-3.2mu]}}{\\mathclose{\\char`⟧}}");
y("⟦", "\\llbracket");
y("⟧", "\\rrbracket");
y("\\lBrace", "\\html@mathml{\\mathopen{\\{\\mkern-3.2mu[}}{\\mathopen{\\char`⦃}}");
y("\\rBrace", "\\html@mathml{\\mathclose{]\\mkern-3.2mu\\}}}{\\mathclose{\\char`⦄}}");
y("↤", "\\mapsfrom");
y("\\mapsfrom", "\\html@mathml{\\mathrel{\\mathreflectbox{\\mapsto}}}{\\mathrel{\\char`↤}}");
y("⦃", "\\lBrace");
y("⦄", "\\rBrace");
y("\\minuso", "\\mathbin{\\html@mathml{{\\mathrlap{\\mathchoice{\\kern{0.145em}}{\\kern{0.145em}}{\\kern{0.1015em}}{\\kern{0.0725em}}\\circ}{-}}}{\\char`⦵}}");
y("⦵", "\\minuso");
y("\\darr", "\\downarrow");
y("\\dArr", "\\Downarrow");
y("\\Darr", "\\Downarrow");
y("\\lang", "\\langle");
y("\\rang", "\\rangle");
y("\\uarr", "\\uparrow");
y("\\uArr", "\\Uparrow");
y("\\Uarr", "\\Uparrow");
y("\\N", "\\mathbb{N}");
y("\\R", "\\mathbb{R}");
y("\\Z", "\\mathbb{Z}");
y("\\alef", "\\aleph");
y("\\alefsym", "\\aleph");
y("\\Alpha", "\\mathrm{A}");
y("\\Beta", "\\mathrm{B}");
y("\\bull", "\\bullet");
y("\\Chi", "\\mathrm{X}");
y("\\clubs", "\\clubsuit");
y("\\cnums", "\\mathbb{C}");
y("\\Complex", "\\mathbb{C}");
y("\\Dagger", "\\ddagger");
y("\\diamonds", "\\diamondsuit");
y("\\empty", "\\emptyset");
y("\\Epsilon", "\\mathrm{E}");
y("\\Eta", "\\mathrm{H}");
y("\\exist", "\\exists");
y("\\harr", "\\leftrightarrow");
y("\\hArr", "\\Leftrightarrow");
y("\\Harr", "\\Leftrightarrow");
y("\\hearts", "\\heartsuit");
y("\\image", "\\Im");
y("\\infin", "\\infty");
y("\\Iota", "\\mathrm{I}");
y("\\isin", "\\in");
y("\\Kappa", "\\mathrm{K}");
y("\\larr", "\\leftarrow");
y("\\lArr", "\\Leftarrow");
y("\\Larr", "\\Leftarrow");
y("\\lrarr", "\\leftrightarrow");
y("\\lrArr", "\\Leftrightarrow");
y("\\Lrarr", "\\Leftrightarrow");
y("\\Mu", "\\mathrm{M}");
y("\\natnums", "\\mathbb{N}");
y("\\Nu", "\\mathrm{N}");
y("\\Omicron", "\\mathrm{O}");
y("\\plusmn", "\\pm");
y("\\rarr", "\\rightarrow");
y("\\rArr", "\\Rightarrow");
y("\\Rarr", "\\Rightarrow");
y("\\real", "\\Re");
y("\\reals", "\\mathbb{R}");
y("\\Reals", "\\mathbb{R}");
y("\\Rho", "\\mathrm{P}");
y("\\sdot", "\\cdot");
y("\\sect", "\\S");
y("\\spades", "\\spadesuit");
y("\\sub", "\\subset");
y("\\sube", "\\subseteq");
y("\\supe", "\\supseteq");
y("\\Tau", "\\mathrm{T}");
y("\\thetasym", "\\vartheta");
y("\\weierp", "\\wp");
y("\\Zeta", "\\mathrm{Z}");
y("\\argmin", "\\DOTSB\\operatorname*{arg\\,min}");
y("\\argmax", "\\DOTSB\\operatorname*{arg\\,max}");
y("\\plim", "\\DOTSB\\mathop{\\operatorname{plim}}\\limits");
y("\\bra", "\\mathinner{\\langle{#1}|}");
y("\\ket", "\\mathinner{|{#1}\\rangle}");
y("\\braket", "\\mathinner{\\langle{#1}\\rangle}");
y("\\Bra", "\\left\\langle#1\\right|");
y("\\Ket", "\\left|#1\\right\\rangle");
var h0 = (e) => (t) => {
  var r = t.consumeArg().tokens, i = t.consumeArg().tokens, a = t.consumeArg().tokens, n = t.consumeArg().tokens, o = t.macros.get("|"), s = t.macros.get("\\|");
  t.macros.beginGroup();
  var l = (f) => (g) => {
    e && (g.macros.set("|", o), a.length && g.macros.set("\\|", s));
    var m = f;
    if (!f && a.length) {
      var w = g.future();
      w.text === "|" && (g.popToken(), m = !0);
    }
    return {
      tokens: m ? a : i,
      numArgs: 0
    };
  };
  t.macros.set("|", l(!1)), a.length && t.macros.set("\\|", l(!0));
  var d = t.consumeArg().tokens, c = t.expandTokens([
    ...n,
    ...d,
    ...r
    // reversed
  ]);
  return t.macros.endGroup(), {
    tokens: c.reverse(),
    numArgs: 0
  };
};
y("\\bra@ket", h0(!1));
y("\\bra@set", h0(!0));
y("\\Braket", "\\bra@ket{\\left\\langle}{\\,\\middle\\vert\\,}{\\,\\middle\\vert\\,}{\\right\\rangle}");
y("\\Set", "\\bra@set{\\left\\{\\:}{\\;\\middle\\vert\\;}{\\;\\middle\\Vert\\;}{\\:\\right\\}}");
y("\\set", "\\bra@set{\\{\\,}{\\mid}{}{\\,\\}}");
y("\\angln", "{\\angl n}");
y("\\blue", "\\textcolor{##6495ed}{#1}");
y("\\orange", "\\textcolor{##ffa500}{#1}");
y("\\pink", "\\textcolor{##ff00af}{#1}");
y("\\red", "\\textcolor{##df0030}{#1}");
y("\\green", "\\textcolor{##28ae7b}{#1}");
y("\\gray", "\\textcolor{gray}{#1}");
y("\\purple", "\\textcolor{##9d38bd}{#1}");
y("\\blueA", "\\textcolor{##ccfaff}{#1}");
y("\\blueB", "\\textcolor{##80f6ff}{#1}");
y("\\blueC", "\\textcolor{##63d9ea}{#1}");
y("\\blueD", "\\textcolor{##11accd}{#1}");
y("\\blueE", "\\textcolor{##0c7f99}{#1}");
y("\\tealA", "\\textcolor{##94fff5}{#1}");
y("\\tealB", "\\textcolor{##26edd5}{#1}");
y("\\tealC", "\\textcolor{##01d1c1}{#1}");
y("\\tealD", "\\textcolor{##01a995}{#1}");
y("\\tealE", "\\textcolor{##208170}{#1}");
y("\\greenA", "\\textcolor{##b6ffb0}{#1}");
y("\\greenB", "\\textcolor{##8af281}{#1}");
y("\\greenC", "\\textcolor{##74cf70}{#1}");
y("\\greenD", "\\textcolor{##1fab54}{#1}");
y("\\greenE", "\\textcolor{##0d923f}{#1}");
y("\\goldA", "\\textcolor{##ffd0a9}{#1}");
y("\\goldB", "\\textcolor{##ffbb71}{#1}");
y("\\goldC", "\\textcolor{##ff9c39}{#1}");
y("\\goldD", "\\textcolor{##e07d10}{#1}");
y("\\goldE", "\\textcolor{##a75a05}{#1}");
y("\\redA", "\\textcolor{##fca9a9}{#1}");
y("\\redB", "\\textcolor{##ff8482}{#1}");
y("\\redC", "\\textcolor{##f9685d}{#1}");
y("\\redD", "\\textcolor{##e84d39}{#1}");
y("\\redE", "\\textcolor{##bc2612}{#1}");
y("\\maroonA", "\\textcolor{##ffbde0}{#1}");
y("\\maroonB", "\\textcolor{##ff92c6}{#1}");
y("\\maroonC", "\\textcolor{##ed5fa6}{#1}");
y("\\maroonD", "\\textcolor{##ca337c}{#1}");
y("\\maroonE", "\\textcolor{##9e034e}{#1}");
y("\\purpleA", "\\textcolor{##ddd7ff}{#1}");
y("\\purpleB", "\\textcolor{##c6b9fc}{#1}");
y("\\purpleC", "\\textcolor{##aa87ff}{#1}");
y("\\purpleD", "\\textcolor{##7854ab}{#1}");
y("\\purpleE", "\\textcolor{##543b78}{#1}");
y("\\mintA", "\\textcolor{##f5f9e8}{#1}");
y("\\mintB", "\\textcolor{##edf2df}{#1}");
y("\\mintC", "\\textcolor{##e0e5cc}{#1}");
y("\\grayA", "\\textcolor{##f6f7f7}{#1}");
y("\\grayB", "\\textcolor{##f0f1f2}{#1}");
y("\\grayC", "\\textcolor{##e3e5e6}{#1}");
y("\\grayD", "\\textcolor{##d6d8da}{#1}");
y("\\grayE", "\\textcolor{##babec2}{#1}");
y("\\grayF", "\\textcolor{##888d93}{#1}");
y("\\grayG", "\\textcolor{##626569}{#1}");
y("\\grayH", "\\textcolor{##3b3e40}{#1}");
y("\\grayI", "\\textcolor{##21242c}{#1}");
y("\\kaBlue", "\\textcolor{##314453}{#1}");
y("\\kaGreen", "\\textcolor{##71B307}{#1}");
var d0 = {
  "^": !0,
  // Parser.js
  _: !0,
  // Parser.js
  "\\limits": !0,
  // Parser.js
  "\\nolimits": !0
  // Parser.js
};
class Wo {
  constructor(t, r, i) {
    this.settings = void 0, this.expansionCount = void 0, this.lexer = void 0, this.macros = void 0, this.stack = void 0, this.mode = void 0, this.settings = r, this.expansionCount = 0, this.feed(t), this.macros = new Ro(Lo, r.macros), this.mode = i, this.stack = [];
  }
  /**
   * Feed a new input string to the same MacroExpander
   * (with existing macros etc.).
   */
  feed(t) {
    this.lexer = new ua(t, this.settings);
  }
  /**
   * Switches between "text" and "math" modes.
   */
  switchMode(t) {
    this.mode = t;
  }
  /**
   * Start a new group nesting within all namespaces.
   */
  beginGroup() {
    this.macros.beginGroup();
  }
  /**
   * End current group nesting within all namespaces.
   */
  endGroup() {
    this.macros.endGroup();
  }
  /**
   * Ends all currently nested groups (if any), restoring values before the
   * groups began.  Useful in case of an error in the middle of parsing.
   */
  endGroups() {
    this.macros.endGroups();
  }
  /**
   * Returns the topmost token on the stack, without expanding it.
   * Similar in behavior to TeX's `\futurelet`.
   */
  future() {
    return this.stack.length === 0 && this.pushToken(this.lexer.lex()), this.stack[this.stack.length - 1];
  }
  /**
   * Remove and return the next unexpanded token.
   */
  popToken() {
    return this.future(), this.stack.pop();
  }
  /**
   * Add a given token to the token stack.  In particular, this get be used
   * to put back a token returned from one of the other methods.
   */
  pushToken(t) {
    this.stack.push(t);
  }
  /**
   * Append an array of tokens to the token stack.
   */
  pushTokens(t) {
    this.stack.push(...t);
  }
  /**
   * Find an macro argument without expanding tokens and append the array of
   * tokens to the token stack. Uses Token as a container for the result.
   */
  scanArgument(t) {
    var r, i, a;
    if (t) {
      if (this.consumeSpaces(), this.future().text !== "[")
        return null;
      r = this.popToken();
      var n = this.consumeArg(["]"]);
      a = n.tokens, i = n.end;
    } else {
      var o = this.consumeArg();
      a = o.tokens, r = o.start, i = o.end;
    }
    return this.pushToken(new Le("EOF", i.loc)), this.pushTokens(a), new Le("", _e.range(r, i));
  }
  /**
   * Consume all following space tokens, without expansion.
   */
  consumeSpaces() {
    for (; ; ) {
      var t = this.future();
      if (t.text === " ")
        this.stack.pop();
      else
        break;
    }
  }
  /**
   * Consume an argument from the token stream, and return the resulting array
   * of tokens and start/end token.
   */
  consumeArg(t) {
    var r = [], i = t && t.length > 0;
    i || this.consumeSpaces();
    var a = this.future(), n, o = 0, s = 0;
    do {
      if (n = this.popToken(), r.push(n), n.text === "{")
        ++o;
      else if (n.text === "}") {
        if (--o, o === -1)
          throw new L("Extra }", n);
      } else if (n.text === "EOF")
        throw new L("Unexpected end of input in a macro argument, expected '" + (t && i ? t[s] : "}") + "'", n);
      if (t && i)
        if ((o === 0 || o === 1 && t[s] === "{") && n.text === t[s]) {
          if (++s, s === t.length) {
            r.splice(-s, s);
            break;
          }
        } else
          s = 0;
    } while (o !== 0 || i);
    return a.text === "{" && r[r.length - 1].text === "}" && (r.pop(), r.shift()), r.reverse(), {
      tokens: r,
      start: a,
      end: n
    };
  }
  /**
   * Consume the specified number of (delimited) arguments from the token
   * stream and return the resulting array of arguments.
   */
  consumeArgs(t, r) {
    if (r) {
      if (r.length !== t + 1)
        throw new L("The length of delimiters doesn't match the number of args!");
      for (var i = r[0], a = 0; a < i.length; a++) {
        var n = this.popToken();
        if (i[a] !== n.text)
          throw new L("Use of the macro doesn't match its definition", n);
      }
    }
    for (var o = [], s = 0; s < t; s++)
      o.push(this.consumeArg(r && r[s + 1]).tokens);
    return o;
  }
  /**
   * Increment `expansionCount` by the specified amount.
   * Throw an error if it exceeds `maxExpand`.
   */
  countExpansion(t) {
    if (this.expansionCount += t, this.expansionCount > this.settings.maxExpand)
      throw new L("Too many expansions: infinite loop or need to increase maxExpand setting");
  }
  /**
   * Expand the next token only once if possible.
   *
   * If the token is expanded, the resulting tokens will be pushed onto
   * the stack in reverse order, and the number of such tokens will be
   * returned.  This number might be zero or positive.
   *
   * If not, the return value is `false`, and the next token remains at the
   * top of the stack.
   *
   * In either case, the next token will be on the top of the stack,
   * or the stack will be empty (in case of empty expansion
   * and no other tokens).
   *
   * Used to implement `expandAfterFuture` and `expandNextToken`.
   *
   * If expandableOnly, only expandable tokens are expanded and
   * an undefined control sequence results in an error.
   */
  expandOnce(t) {
    var r = this.popToken(), i = r.text, a = r.noexpand ? null : this._getExpansion(i);
    if (a == null || t && a.unexpandable) {
      if (t && a == null && i[0] === "\\" && !this.isDefined(i))
        throw new L("Undefined control sequence: " + i);
      return this.pushToken(r), !1;
    }
    this.countExpansion(1);
    var n = a.tokens, o = this.consumeArgs(a.numArgs, a.delimiters);
    if (a.numArgs) {
      n = n.slice();
      for (var s = n.length - 1; s >= 0; --s) {
        var l = n[s];
        if (l.text === "#") {
          if (s === 0)
            throw new L("Incomplete placeholder at end of macro body", l);
          if (l = n[--s], l.text === "#")
            n.splice(s + 1, 1);
          else if (/^[1-9]$/.test(l.text))
            n.splice(s, 2, ...o[+l.text - 1]);
          else
            throw new L("Not a valid argument number", l);
        }
      }
    }
    return this.pushTokens(n), n.length;
  }
  /**
   * Expand the next token only once (if possible), and return the resulting
   * top token on the stack (without removing anything from the stack).
   * Similar in behavior to TeX's `\expandafter\futurelet`.
   * Equivalent to expandOnce() followed by future().
   */
  expandAfterFuture() {
    return this.expandOnce(), this.future();
  }
  /**
   * Recursively expand first token, then return first non-expandable token.
   */
  expandNextToken() {
    for (; ; )
      if (this.expandOnce() === !1) {
        var t = this.stack.pop();
        return t.treatAsRelax && (t.text = "\\relax"), t;
      }
  }
  /**
   * Fully expand the given macro name and return the resulting list of
   * tokens, or return `undefined` if no such macro is defined.
   */
  expandMacro(t) {
    return this.macros.has(t) ? this.expandTokens([new Le(t)]) : void 0;
  }
  /**
   * Fully expand the given token stream and return the resulting list of
   * tokens.  Note that the input tokens are in reverse order, but the
   * output tokens are in forward order.
   */
  expandTokens(t) {
    var r = [], i = this.stack.length;
    for (this.pushTokens(t); this.stack.length > i; )
      if (this.expandOnce(!0) === !1) {
        var a = this.stack.pop();
        a.treatAsRelax && (a.noexpand = !1, a.treatAsRelax = !1), r.push(a);
      }
    return this.countExpansion(r.length), r;
  }
  /**
   * Fully expand the given macro name and return the result as a string,
   * or return `undefined` if no such macro is defined.
   */
  expandMacroAsText(t) {
    var r = this.expandMacro(t);
    return r && r.map((i) => i.text).join("");
  }
  /**
   * Returns the expanded macro as a reversed array of tokens and a macro
   * argument count.  Or returns `null` if no such macro.
   */
  _getExpansion(t) {
    var r = this.macros.get(t);
    if (r == null)
      return r;
    if (t.length === 1) {
      var i = this.lexer.catcodes[t];
      if (i != null && i !== 13)
        return;
    }
    var a = typeof r == "function" ? r(this) : r;
    if (typeof a == "string") {
      var n = 0;
      if (a.includes("#"))
        for (var o = a.replace(/##/g, ""); o.includes("#" + (n + 1)); )
          ++n;
      for (var s = new ua(a, this.settings), l = [], d = s.lex(); d.text !== "EOF"; )
        l.push(d), d = s.lex();
      l.reverse();
      var c = {
        tokens: l,
        numArgs: n
      };
      return c;
    }
    return a;
  }
  /**
   * Determine whether a command is currently "defined" (has some
   * functionality), meaning that it's a macro (in the current group),
   * a function, a symbol, or one of the special commands listed in
   * `implicitCommands`.
   */
  isDefined(t) {
    return this.macros.has(t) || Object.prototype.hasOwnProperty.call(ot, t) || Object.prototype.hasOwnProperty.call(fe.math, t) || Object.prototype.hasOwnProperty.call(fe.text, t) || Object.prototype.hasOwnProperty.call(d0, t);
  }
  /**
   * Determine whether a command is expandable.
   */
  isExpandable(t) {
    var r = this.macros.get(t);
    return r != null ? typeof r == "string" || typeof r == "function" || !r.unexpandable : Object.prototype.hasOwnProperty.call(ot, t) && !ot[t].primitive;
  }
}
var fa = /^[₊₋₌₍₎₀₁₂₃₄₅₆₇₈₉ₐₑₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓᵦᵧᵨᵩᵪ]/, Qt = Object.freeze({
  "₊": "+",
  "₋": "-",
  "₌": "=",
  "₍": "(",
  "₎": ")",
  "₀": "0",
  "₁": "1",
  "₂": "2",
  "₃": "3",
  "₄": "4",
  "₅": "5",
  "₆": "6",
  "₇": "7",
  "₈": "8",
  "₉": "9",
  "ₐ": "a",
  "ₑ": "e",
  "ₕ": "h",
  "ᵢ": "i",
  "ⱼ": "j",
  "ₖ": "k",
  "ₗ": "l",
  "ₘ": "m",
  "ₙ": "n",
  "ₒ": "o",
  "ₚ": "p",
  "ᵣ": "r",
  "ₛ": "s",
  "ₜ": "t",
  "ᵤ": "u",
  "ᵥ": "v",
  "ₓ": "x",
  "ᵦ": "β",
  "ᵧ": "γ",
  "ᵨ": "ρ",
  "ᵩ": "ϕ",
  "ᵪ": "χ",
  "⁺": "+",
  "⁻": "-",
  "⁼": "=",
  "⁽": "(",
  "⁾": ")",
  "⁰": "0",
  "¹": "1",
  "²": "2",
  "³": "3",
  "⁴": "4",
  "⁵": "5",
  "⁶": "6",
  "⁷": "7",
  "⁸": "8",
  "⁹": "9",
  "ᴬ": "A",
  "ᴮ": "B",
  "ᴰ": "D",
  "ᴱ": "E",
  "ᴳ": "G",
  "ᴴ": "H",
  "ᴵ": "I",
  "ᴶ": "J",
  "ᴷ": "K",
  "ᴸ": "L",
  "ᴹ": "M",
  "ᴺ": "N",
  "ᴼ": "O",
  "ᴾ": "P",
  "ᴿ": "R",
  "ᵀ": "T",
  "ᵁ": "U",
  "ⱽ": "V",
  "ᵂ": "W",
  "ᵃ": "a",
  "ᵇ": "b",
  "ᶜ": "c",
  "ᵈ": "d",
  "ᵉ": "e",
  "ᶠ": "f",
  "ᵍ": "g",
  ʰ: "h",
  "ⁱ": "i",
  ʲ: "j",
  "ᵏ": "k",
  ˡ: "l",
  "ᵐ": "m",
  ⁿ: "n",
  "ᵒ": "o",
  "ᵖ": "p",
  ʳ: "r",
  ˢ: "s",
  "ᵗ": "t",
  "ᵘ": "u",
  "ᵛ": "v",
  ʷ: "w",
  ˣ: "x",
  ʸ: "y",
  "ᶻ": "z",
  "ᵝ": "β",
  "ᵞ": "γ",
  "ᵟ": "δ",
  "ᵠ": "ϕ",
  "ᵡ": "χ",
  "ᶿ": "θ"
}), Er = {
  "́": {
    text: "\\'",
    math: "\\acute"
  },
  "̀": {
    text: "\\`",
    math: "\\grave"
  },
  "̈": {
    text: '\\"',
    math: "\\ddot"
  },
  "̃": {
    text: "\\~",
    math: "\\tilde"
  },
  "̄": {
    text: "\\=",
    math: "\\bar"
  },
  "̆": {
    text: "\\u",
    math: "\\breve"
  },
  "̌": {
    text: "\\v",
    math: "\\check"
  },
  "̂": {
    text: "\\^",
    math: "\\hat"
  },
  "̇": {
    text: "\\.",
    math: "\\dot"
  },
  "̊": {
    text: "\\r",
    math: "\\mathring"
  },
  "̋": {
    text: "\\H"
  },
  "̧": {
    text: "\\c"
  }
}, pa = {
  á: "á",
  à: "à",
  ä: "ä",
  ǟ: "ǟ",
  ã: "ã",
  ā: "ā",
  ă: "ă",
  ắ: "ắ",
  ằ: "ằ",
  ẵ: "ẵ",
  ǎ: "ǎ",
  â: "â",
  ấ: "ấ",
  ầ: "ầ",
  ẫ: "ẫ",
  ȧ: "ȧ",
  ǡ: "ǡ",
  å: "å",
  ǻ: "ǻ",
  ḃ: "ḃ",
  ć: "ć",
  ḉ: "ḉ",
  č: "č",
  ĉ: "ĉ",
  ċ: "ċ",
  ç: "ç",
  ď: "ď",
  ḋ: "ḋ",
  ḑ: "ḑ",
  é: "é",
  è: "è",
  ë: "ë",
  ẽ: "ẽ",
  ē: "ē",
  ḗ: "ḗ",
  ḕ: "ḕ",
  ĕ: "ĕ",
  ḝ: "ḝ",
  ě: "ě",
  ê: "ê",
  ế: "ế",
  ề: "ề",
  ễ: "ễ",
  ė: "ė",
  ȩ: "ȩ",
  ḟ: "ḟ",
  ǵ: "ǵ",
  ḡ: "ḡ",
  ğ: "ğ",
  ǧ: "ǧ",
  ĝ: "ĝ",
  ġ: "ġ",
  ģ: "ģ",
  ḧ: "ḧ",
  ȟ: "ȟ",
  ĥ: "ĥ",
  ḣ: "ḣ",
  ḩ: "ḩ",
  í: "í",
  ì: "ì",
  ï: "ï",
  ḯ: "ḯ",
  ĩ: "ĩ",
  ī: "ī",
  ĭ: "ĭ",
  ǐ: "ǐ",
  î: "î",
  ǰ: "ǰ",
  ĵ: "ĵ",
  ḱ: "ḱ",
  ǩ: "ǩ",
  ķ: "ķ",
  ĺ: "ĺ",
  ľ: "ľ",
  ļ: "ļ",
  ḿ: "ḿ",
  ṁ: "ṁ",
  ń: "ń",
  ǹ: "ǹ",
  ñ: "ñ",
  ň: "ň",
  ṅ: "ṅ",
  ņ: "ņ",
  ó: "ó",
  ò: "ò",
  ö: "ö",
  ȫ: "ȫ",
  õ: "õ",
  ṍ: "ṍ",
  ṏ: "ṏ",
  ȭ: "ȭ",
  ō: "ō",
  ṓ: "ṓ",
  ṑ: "ṑ",
  ŏ: "ŏ",
  ǒ: "ǒ",
  ô: "ô",
  ố: "ố",
  ồ: "ồ",
  ỗ: "ỗ",
  ȯ: "ȯ",
  ȱ: "ȱ",
  ő: "ő",
  ṕ: "ṕ",
  ṗ: "ṗ",
  ŕ: "ŕ",
  ř: "ř",
  ṙ: "ṙ",
  ŗ: "ŗ",
  ś: "ś",
  ṥ: "ṥ",
  š: "š",
  ṧ: "ṧ",
  ŝ: "ŝ",
  ṡ: "ṡ",
  ş: "ş",
  ẗ: "ẗ",
  ť: "ť",
  ṫ: "ṫ",
  ţ: "ţ",
  ú: "ú",
  ù: "ù",
  ü: "ü",
  ǘ: "ǘ",
  ǜ: "ǜ",
  ǖ: "ǖ",
  ǚ: "ǚ",
  ũ: "ũ",
  ṹ: "ṹ",
  ū: "ū",
  ṻ: "ṻ",
  ŭ: "ŭ",
  ǔ: "ǔ",
  û: "û",
  ů: "ů",
  ű: "ű",
  ṽ: "ṽ",
  ẃ: "ẃ",
  ẁ: "ẁ",
  ẅ: "ẅ",
  ŵ: "ŵ",
  ẇ: "ẇ",
  ẘ: "ẘ",
  ẍ: "ẍ",
  ẋ: "ẋ",
  ý: "ý",
  ỳ: "ỳ",
  ÿ: "ÿ",
  ỹ: "ỹ",
  ȳ: "ȳ",
  ŷ: "ŷ",
  ẏ: "ẏ",
  ẙ: "ẙ",
  ź: "ź",
  ž: "ž",
  ẑ: "ẑ",
  ż: "ż",
  Á: "Á",
  À: "À",
  Ä: "Ä",
  Ǟ: "Ǟ",
  Ã: "Ã",
  Ā: "Ā",
  Ă: "Ă",
  Ắ: "Ắ",
  Ằ: "Ằ",
  Ẵ: "Ẵ",
  Ǎ: "Ǎ",
  Â: "Â",
  Ấ: "Ấ",
  Ầ: "Ầ",
  Ẫ: "Ẫ",
  Ȧ: "Ȧ",
  Ǡ: "Ǡ",
  Å: "Å",
  Ǻ: "Ǻ",
  Ḃ: "Ḃ",
  Ć: "Ć",
  Ḉ: "Ḉ",
  Č: "Č",
  Ĉ: "Ĉ",
  Ċ: "Ċ",
  Ç: "Ç",
  Ď: "Ď",
  Ḋ: "Ḋ",
  Ḑ: "Ḑ",
  É: "É",
  È: "È",
  Ë: "Ë",
  Ẽ: "Ẽ",
  Ē: "Ē",
  Ḗ: "Ḗ",
  Ḕ: "Ḕ",
  Ĕ: "Ĕ",
  Ḝ: "Ḝ",
  Ě: "Ě",
  Ê: "Ê",
  Ế: "Ế",
  Ề: "Ề",
  Ễ: "Ễ",
  Ė: "Ė",
  Ȩ: "Ȩ",
  Ḟ: "Ḟ",
  Ǵ: "Ǵ",
  Ḡ: "Ḡ",
  Ğ: "Ğ",
  Ǧ: "Ǧ",
  Ĝ: "Ĝ",
  Ġ: "Ġ",
  Ģ: "Ģ",
  Ḧ: "Ḧ",
  Ȟ: "Ȟ",
  Ĥ: "Ĥ",
  Ḣ: "Ḣ",
  Ḩ: "Ḩ",
  Í: "Í",
  Ì: "Ì",
  Ï: "Ï",
  Ḯ: "Ḯ",
  Ĩ: "Ĩ",
  Ī: "Ī",
  Ĭ: "Ĭ",
  Ǐ: "Ǐ",
  Î: "Î",
  İ: "İ",
  Ĵ: "Ĵ",
  Ḱ: "Ḱ",
  Ǩ: "Ǩ",
  Ķ: "Ķ",
  Ĺ: "Ĺ",
  Ľ: "Ľ",
  Ļ: "Ļ",
  Ḿ: "Ḿ",
  Ṁ: "Ṁ",
  Ń: "Ń",
  Ǹ: "Ǹ",
  Ñ: "Ñ",
  Ň: "Ň",
  Ṅ: "Ṅ",
  Ņ: "Ņ",
  Ó: "Ó",
  Ò: "Ò",
  Ö: "Ö",
  Ȫ: "Ȫ",
  Õ: "Õ",
  Ṍ: "Ṍ",
  Ṏ: "Ṏ",
  Ȭ: "Ȭ",
  Ō: "Ō",
  Ṓ: "Ṓ",
  Ṑ: "Ṑ",
  Ŏ: "Ŏ",
  Ǒ: "Ǒ",
  Ô: "Ô",
  Ố: "Ố",
  Ồ: "Ồ",
  Ỗ: "Ỗ",
  Ȯ: "Ȯ",
  Ȱ: "Ȱ",
  Ő: "Ő",
  Ṕ: "Ṕ",
  Ṗ: "Ṗ",
  Ŕ: "Ŕ",
  Ř: "Ř",
  Ṙ: "Ṙ",
  Ŗ: "Ŗ",
  Ś: "Ś",
  Ṥ: "Ṥ",
  Š: "Š",
  Ṧ: "Ṧ",
  Ŝ: "Ŝ",
  Ṡ: "Ṡ",
  Ş: "Ş",
  Ť: "Ť",
  Ṫ: "Ṫ",
  Ţ: "Ţ",
  Ú: "Ú",
  Ù: "Ù",
  Ü: "Ü",
  Ǘ: "Ǘ",
  Ǜ: "Ǜ",
  Ǖ: "Ǖ",
  Ǚ: "Ǚ",
  Ũ: "Ũ",
  Ṹ: "Ṹ",
  Ū: "Ū",
  Ṻ: "Ṻ",
  Ŭ: "Ŭ",
  Ǔ: "Ǔ",
  Û: "Û",
  Ů: "Ů",
  Ű: "Ű",
  Ṽ: "Ṽ",
  Ẃ: "Ẃ",
  Ẁ: "Ẁ",
  Ẅ: "Ẅ",
  Ŵ: "Ŵ",
  Ẇ: "Ẇ",
  Ẍ: "Ẍ",
  Ẋ: "Ẋ",
  Ý: "Ý",
  Ỳ: "Ỳ",
  Ÿ: "Ÿ",
  Ỹ: "Ỹ",
  Ȳ: "Ȳ",
  Ŷ: "Ŷ",
  Ẏ: "Ẏ",
  Ź: "Ź",
  Ž: "Ž",
  Ẑ: "Ẑ",
  Ż: "Ż",
  ά: "ά",
  ὰ: "ὰ",
  ᾱ: "ᾱ",
  ᾰ: "ᾰ",
  έ: "έ",
  ὲ: "ὲ",
  ή: "ή",
  ὴ: "ὴ",
  ί: "ί",
  ὶ: "ὶ",
  ϊ: "ϊ",
  ΐ: "ΐ",
  ῒ: "ῒ",
  ῑ: "ῑ",
  ῐ: "ῐ",
  ό: "ό",
  ὸ: "ὸ",
  ύ: "ύ",
  ὺ: "ὺ",
  ϋ: "ϋ",
  ΰ: "ΰ",
  ῢ: "ῢ",
  ῡ: "ῡ",
  ῠ: "ῠ",
  ώ: "ώ",
  ὼ: "ὼ",
  Ύ: "Ύ",
  Ὺ: "Ὺ",
  Ϋ: "Ϋ",
  Ῡ: "Ῡ",
  Ῠ: "Ῠ",
  Ώ: "Ώ",
  Ὼ: "Ὼ"
};
class fr {
  constructor(t, r) {
    this.mode = void 0, this.gullet = void 0, this.settings = void 0, this.leftrightDepth = void 0, this.nextToken = void 0, this.mode = "math", this.gullet = new Wo(t, r, this.mode), this.settings = r, this.leftrightDepth = 0, this.nextToken = null;
  }
  /**
   * Checks a result to make sure it has the right type, and throws an
   * appropriate error otherwise.
   */
  expect(t, r) {
    if (r === void 0 && (r = !0), this.fetch().text !== t)
      throw new L("Expected '" + t + "', got '" + this.fetch().text + "'", this.fetch());
    r && this.consume();
  }
  /**
   * Discards the current lookahead token, considering it consumed.
   */
  consume() {
    this.nextToken = null;
  }
  /**
   * Return the current lookahead token, or if there isn't one (at the
   * beginning, or if the previous lookahead token was consume()d),
   * fetch the next token as the new lookahead token and return it.
   */
  fetch() {
    return this.nextToken == null && (this.nextToken = this.gullet.expandNextToken()), this.nextToken;
  }
  /**
   * Switches between "text" and "math" modes.
   */
  switchMode(t) {
    this.mode = t, this.gullet.switchMode(t);
  }
  /**
   * Main parsing function, which parses an entire input.
   */
  parse() {
    this.settings.globalGroup || this.gullet.beginGroup(), this.settings.colorIsTextColor && this.gullet.macros.set("\\color", "\\textcolor");
    try {
      var t = this.parseExpression(!1);
      return this.expect("EOF"), this.settings.globalGroup || this.gullet.endGroup(), t;
    } finally {
      this.gullet.endGroups();
    }
  }
  /**
   * Fully parse a separate sequence of tokens as a separate job.
   * Tokens should be specified in reverse order, as in a MacroDefinition.
   */
  subparse(t) {
    var r = this.nextToken;
    this.consume(), this.gullet.pushToken(new Le("}")), this.gullet.pushTokens(t);
    var i = this.parseExpression(!1);
    return this.expect("}"), this.nextToken = r, i;
  }
  /**
   * Parses an "expression", which is a list of atoms.
   *
   * `breakOnInfix`: Should the parsing stop when we hit infix nodes? This
   *                 happens when functions have higher precedence than infix
   *                 nodes in implicit parses.
   *
   * `breakOnTokenText`: The text of the token that the expression should end
   *                     with, or `null` if something else should end the
   *                     expression.
   */
  parseExpression(t, r) {
    for (var i = []; ; ) {
      this.mode === "math" && this.consumeSpaces();
      var a = this.fetch();
      if (fr.endOfExpression.has(a.text) || r && a.text === r || t && ot[a.text] && ot[a.text].infix)
        break;
      var n = this.parseAtom(r);
      if (n) {
        if (n.type === "internal")
          continue;
      } else break;
      i.push(n);
    }
    return this.mode === "text" && this.formLigatures(i), this.handleInfixNodes(i);
  }
  /**
   * Rewrites infix operators such as \over with corresponding commands such
   * as \frac.
   *
   * There can only be one infix operator per group.  If there's more than one
   * then the expression is ambiguous.  This can be resolved by adding {}.
   */
  handleInfixNodes(t) {
    for (var r = -1, i, a = 0; a < t.length; a++) {
      var n = t[a];
      if (n.type === "infix") {
        if (r !== -1)
          throw new L("only one infix operator per group", n.token);
        r = a, i = n.replaceWith;
      }
    }
    if (r !== -1 && i) {
      var o, s, l = t.slice(0, r), d = t.slice(r + 1);
      l.length === 1 && l[0].type === "ordgroup" ? o = l[0] : o = {
        type: "ordgroup",
        mode: this.mode,
        body: l
      }, d.length === 1 && d[0].type === "ordgroup" ? s = d[0] : s = {
        type: "ordgroup",
        mode: this.mode,
        body: d
      };
      var c;
      return i === "\\\\abovefrac" ? c = this.callFunction(i, [o, t[r], s], []) : c = this.callFunction(i, [o, s], []), [c];
    } else
      return t;
  }
  /**
   * Handle a subscript or superscript with nice errors.
   */
  handleSupSubscript(t) {
    var r = this.fetch(), i = r.text;
    this.consume(), this.consumeSpaces();
    var a;
    do {
      var n;
      a = this.parseGroup(t);
    } while (((n = a) == null ? void 0 : n.type) === "internal");
    if (!a)
      throw new L("Expected group after '" + i + "'", r);
    return a;
  }
  /**
   * Converts the textual input of an unsupported command into a text node
   * contained within a color node whose color is determined by errorColor
   */
  formatUnsupportedCmd(t) {
    for (var r = [], i = 0; i < t.length; i++)
      r.push({
        type: "textord",
        mode: "text",
        text: t[i]
      });
    var a = {
      type: "text",
      mode: this.mode,
      body: r
    }, n = {
      type: "color",
      mode: this.mode,
      color: this.settings.errorColor,
      body: [a]
    };
    return n;
  }
  /**
   * Parses a group with optional super/subscripts.
   */
  parseAtom(t) {
    var r = this.parseGroup("atom", t);
    if ((r == null ? void 0 : r.type) === "internal" || this.mode === "text")
      return r;
    for (var i, a; ; ) {
      this.consumeSpaces();
      var n = this.fetch();
      if (n.text === "\\limits" || n.text === "\\nolimits") {
        if (r && r.type === "op")
          r.limits = n.text === "\\limits", r.alwaysHandleSupSub = !0;
        else if (r && r.type === "operatorname")
          r.alwaysHandleSupSub && (r.limits = n.text === "\\limits");
        else
          throw new L("Limit controls must follow a math operator", n);
        this.consume();
      } else if (n.text === "^") {
        if (i)
          throw new L("Double superscript", n);
        i = this.handleSupSubscript("superscript");
      } else if (n.text === "_") {
        if (a)
          throw new L("Double subscript", n);
        a = this.handleSupSubscript("subscript");
      } else if (n.text === "'") {
        if (i)
          throw new L("Double superscript", n);
        var o = {
          type: "textord",
          mode: this.mode,
          text: "\\prime"
        }, s = [o];
        for (this.consume(); this.fetch().text === "'"; )
          s.push(o), this.consume();
        this.fetch().text === "^" && s.push(this.handleSupSubscript("superscript")), i = {
          type: "ordgroup",
          mode: this.mode,
          body: s
        };
      } else if (Qt[n.text]) {
        var l = fa.test(n.text), d = [];
        for (d.push(new Le(Qt[n.text])), this.consume(); ; ) {
          var c = this.fetch().text;
          if (!Qt[c] || fa.test(c) !== l)
            break;
          d.unshift(new Le(Qt[c])), this.consume();
        }
        var f = this.subparse(d);
        l ? a = {
          type: "ordgroup",
          mode: "math",
          body: f
        } : i = {
          type: "ordgroup",
          mode: "math",
          body: f
        };
      } else
        break;
    }
    return i && a ? {
      type: "supsub",
      mode: this.mode,
      base: r,
      sup: i,
      sub: a
    } : i ? {
      type: "supsub",
      mode: this.mode,
      base: r,
      sup: i
    } : a ? {
      type: "supsub",
      mode: this.mode,
      base: r,
      sub: a
    } : r;
  }
  /**
   * Parses an entire function, including its base and all of its arguments.
   */
  parseFunction(t, r) {
    var i = this.fetch(), a = i.text, n = ot[a];
    if (!n)
      return null;
    if (this.consume(), r && r !== "atom" && !n.allowedInArgument)
      throw new L("Got function '" + a + "' with no arguments" + (r ? " as " + r : ""), i);
    if (this.mode === "text" && !n.allowedInText)
      throw new L("Can't use function '" + a + "' in text mode", i);
    if (this.mode === "math" && n.allowedInMath === !1)
      throw new L("Can't use function '" + a + "' in math mode", i);
    var o = this.parseArguments(a, n), s = o.args, l = o.optArgs;
    return this.callFunction(a, s, l, i, t);
  }
  /**
   * Call a function handler with a suitable context and arguments.
   */
  callFunction(t, r, i, a, n) {
    var o = {
      funcName: t,
      parser: this,
      token: a,
      breakOnTokenText: n
    }, s = ot[t];
    if (s && s.handler)
      return s.handler(o, r, i);
    throw new L("No function handler for " + t);
  }
  /**
   * Parses the arguments of a function or environment
   */
  parseArguments(t, r) {
    var i, a = (i = r.numOptionalArgs) != null ? i : 0, n = r.numArgs + a;
    if (n === 0)
      return {
        args: [],
        optArgs: []
      };
    for (var o = [], s = [], l = 0; l < n; l++) {
      var d, c = (d = r.argTypes) == null ? void 0 : d[l], f = l < a;
      ("primitive" in r && r.primitive && c == null || // \sqrt expands into primitive if optional argument doesn't exist
      r.type === "sqrt" && l === 1 && s[0] == null) && (c = "primitive");
      var g = this.parseGroupOfType("argument to '" + t + "'", c, f);
      if (f)
        s.push(g);
      else if (g != null)
        o.push(g);
      else
        throw new L("Null argument, please report this as a bug");
    }
    return {
      args: o,
      optArgs: s
    };
  }
  /**
   * Parses a group when the mode is changing.
   */
  parseGroupOfType(t, r, i) {
    switch (r) {
      case "color":
        return this.parseColorGroup(i);
      case "size":
        return this.parseSizeGroup(i);
      case "url":
        return this.parseUrlGroup(i);
      case "math":
      case "text":
        return this.parseArgumentGroup(i, r);
      case "hbox": {
        var a = this.parseArgumentGroup(i, "text");
        return a != null ? {
          type: "styling",
          mode: a.mode,
          body: [a],
          style: "text",
          // simulate \textstyle
          resetFont: !0
        } : null;
      }
      case "raw": {
        var n = this.parseStringGroup(i);
        return n != null ? {
          type: "raw",
          mode: "text",
          string: n.text
        } : null;
      }
      case "primitive": {
        if (i)
          throw new L("A primitive argument cannot be optional");
        var o = this.parseGroup(t);
        if (o == null)
          throw new L("Expected group as " + t, this.fetch());
        return o;
      }
      case "original":
      case void 0:
        return this.parseArgumentGroup(i);
      default:
        throw new L("Unknown group type as " + t, this.fetch());
    }
  }
  /**
   * Discard any space tokens, fetching the next non-space token.
   */
  consumeSpaces() {
    for (; this.fetch().text === " "; )
      this.consume();
  }
  /**
   * Parses a group, essentially returning the string formed by the
   * brace-enclosed tokens plus some position information.
   */
  parseStringGroup(t) {
    var r = this.gullet.scanArgument(t);
    if (r == null)
      return null;
    for (var i = "", a; (a = this.fetch()).text !== "EOF"; )
      i += a.text, this.consume();
    return this.consume(), r.text = i, r;
  }
  /**
   * Parses a regex-delimited group: the largest sequence of tokens
   * whose concatenated strings match `regex`. Returns the string
   * formed by the tokens plus some position information.
   */
  parseRegexGroup(t, r) {
    for (var i = this.fetch(), a = i, n = "", o; (o = this.fetch()).text !== "EOF" && t.test(n + o.text); )
      a = o, n += a.text, this.consume();
    if (n === "")
      throw new L("Invalid " + r + ": '" + i.text + "'", i);
    return i.range(a, n);
  }
  /**
   * Parses a color description.
   */
  parseColorGroup(t) {
    var r = this.parseStringGroup(t);
    if (r == null)
      return null;
    var i = /^(#[a-f0-9]{3,4}|#[a-f0-9]{6}|#[a-f0-9]{8}|[a-f0-9]{6}|[a-z]+)$/i.exec(r.text);
    if (!i)
      throw new L("Invalid color: '" + r.text + "'", r);
    var a = i[0];
    return /^[0-9a-f]{6}$/i.test(a) && (a = "#" + a), {
      type: "color-token",
      mode: this.mode,
      color: a
    };
  }
  /**
   * Parses a size specification, consisting of magnitude and unit.
   */
  parseSizeGroup(t) {
    var r, i = !1;
    if (this.gullet.consumeSpaces(), !t && this.gullet.future().text !== "{" ? r = this.parseRegexGroup(/^[-+]? *(?:$|\d+|\d+\.\d*|\.\d*) *[a-z]{0,2} *$/, "size") : r = this.parseStringGroup(t), !r)
      return null;
    !t && r.text.length === 0 && (r.text = "0pt", i = !0);
    var a = /([-+]?) *(\d+(?:\.\d*)?|\.\d+) *([a-z]{2})/.exec(r.text);
    if (!a)
      throw new L("Invalid size: '" + r.text + "'", r);
    var n = {
      number: +(a[1] + a[2]),
      // sign + magnitude, cast to number
      unit: a[3]
    };
    if (!Sa(n))
      throw new L("Invalid unit: '" + n.unit + "'", r);
    return {
      type: "size",
      mode: this.mode,
      value: n,
      isBlank: i
    };
  }
  /**
   * Parses an URL, checking escaped letters and allowed protocols,
   * and setting the catcode of % as an active character (as in \hyperref).
   */
  parseUrlGroup(t) {
    this.gullet.lexer.setCatcode("%", 13), this.gullet.lexer.setCatcode("~", 12);
    var r = this.parseStringGroup(t);
    if (this.gullet.lexer.setCatcode("%", 14), this.gullet.lexer.setCatcode("~", 13), r == null)
      return null;
    var i = r.text.replace(/\\([#$%&~_^{}])/g, "$1");
    return {
      type: "url",
      mode: this.mode,
      url: i
    };
  }
  /**
   * Parses an argument with the mode specified.
   */
  parseArgumentGroup(t, r) {
    var i = this.gullet.scanArgument(t);
    if (i == null)
      return null;
    var a = this.mode;
    r && this.switchMode(r), this.gullet.beginGroup();
    var n = this.parseExpression(!1, "EOF");
    this.expect("EOF"), this.gullet.endGroup();
    var o = {
      type: "ordgroup",
      mode: this.mode,
      loc: i.loc,
      body: n
    };
    return r && this.switchMode(a), o;
  }
  /**
   * Parses an ordinary group, which is either a single nucleus (like "x")
   * or an expression in braces (like "{x+y}") or an implicit group, a group
   * that starts at the current position, and ends right before a higher explicit
   * group ends, or at EOF.
   */
  parseGroup(t, r) {
    var i = this.fetch(), a = i.text, n;
    if (a === "{" || a === "\\begingroup") {
      this.consume();
      var o = a === "{" ? "}" : "\\endgroup";
      this.gullet.beginGroup();
      var s = this.parseExpression(!1, o), l = this.fetch();
      this.expect(o), this.gullet.endGroup(), n = {
        type: "ordgroup",
        mode: this.mode,
        loc: _e.range(i, l),
        body: s,
        // A group formed by \begingroup...\endgroup is a semi-simple group
        // which doesn't affect spacing in math mode, i.e., is transparent.
        // https://tex.stackexchange.com/questions/1930/when-should-one-
        // use-begingroup-instead-of-bgroup
        semisimple: a === "\\begingroup" || void 0
      };
    } else if (n = this.parseFunction(r, t) || this.parseSymbol(), n == null && a[0] === "\\" && !Object.prototype.hasOwnProperty.call(d0, a)) {
      if (this.settings.throwOnError)
        throw new L("Undefined control sequence: " + a, i);
      n = this.formatUnsupportedCmd(a), this.consume();
    }
    return n;
  }
  /**
   * Form ligature-like combinations of characters for text mode.
   * This includes inputs like "--", "---", "``" and "''".
   * The result will simply replace multiple textord nodes with a single
   * character in each value by a single textord node having multiple
   * characters in its value.  The representation is still ASCII source.
   * The group will be modified in place.
   */
  formLigatures(t) {
    for (var r = t.length - 1, i = 0; i < r; ++i) {
      var a = t[i];
      if (a.type === "textord") {
        var n = a.text, o = t[i + 1];
        if (!(!o || o.type !== "textord")) {
          if (n === "-" && o.text === "-") {
            var s = t[i + 2];
            i + 1 < r && s && s.type === "textord" && s.text === "-" ? (t.splice(i, 3, {
              type: "textord",
              mode: "text",
              loc: _e.range(a, s),
              text: "---"
            }), r -= 2) : (t.splice(i, 2, {
              type: "textord",
              mode: "text",
              loc: _e.range(a, o),
              text: "--"
            }), r -= 1);
          }
          (n === "'" || n === "`") && o.text === n && (t.splice(i, 2, {
            type: "textord",
            mode: "text",
            loc: _e.range(a, o),
            text: n + n
          }), r -= 1);
        }
      }
    }
  }
  /**
   * Parse a single symbol out of the string. Here, we handle single character
   * symbols and special functions like \verb.
   */
  parseSymbol() {
    var t = this.fetch(), r = t.text;
    if (/^\\verb[^a-zA-Z]/.test(r)) {
      this.consume();
      var i = r.slice(5), a = i.charAt(0) === "*";
      if (a && (i = i.slice(1)), i.length < 2 || i.charAt(0) !== i.slice(-1))
        throw new L(`\\verb assertion failed --
                    please report what input caused this bug`);
      return i = i.slice(1, -1), {
        type: "verb",
        mode: "text",
        body: i,
        star: a
      };
    }
    Object.prototype.hasOwnProperty.call(pa, r[0]) && !fe[this.mode][r[0]] && (this.settings.strict && this.mode === "math" && this.settings.reportNonstrict("unicodeTextInMathMode", 'Accented Unicode text character "' + r[0] + '" used in math mode', t), r = pa[r[0]] + r.slice(1));
    var n = Eo.exec(r);
    n && (r = r.substring(0, n.index), r === "i" ? r = "ı" : r === "j" && (r = "ȷ"));
    var o;
    if (fe[this.mode][r]) {
      this.settings.strict && this.mode === "math" && Xr.includes(r) && this.settings.reportNonstrict("unicodeTextInMathMode", 'Latin-1/Unicode text character "' + r[0] + '" used in math mode', t);
      var s = fe[this.mode][r].group, l = _e.range(t), d;
      On(s) ? d = {
        type: "atom",
        mode: this.mode,
        family: s,
        loc: l,
        text: r
      } : d = {
        type: s,
        mode: this.mode,
        loc: l,
        text: r
      }, o = d;
    } else if (r.charCodeAt(0) >= 128)
      this.settings.strict && (ka(r.charCodeAt(0)) ? this.mode === "math" && this.settings.reportNonstrict("unicodeTextInMathMode", 'Unicode text character "' + r[0] + '" used in math mode', t) : this.settings.reportNonstrict("unknownSymbol", 'Unrecognized Unicode character "' + r[0] + '"' + (" (" + r.charCodeAt(0) + ")"), t)), o = {
        type: "textord",
        mode: "text",
        loc: _e.range(t),
        text: r
      };
    else
      return null;
    if (this.consume(), n)
      for (var c = 0; c < n[0].length; c++) {
        var f = n[0][c];
        if (!Er[f])
          throw new L("Unknown accent ' " + f + "'", t);
        var g = Er[f][this.mode] || Er[f].text;
        if (!g)
          throw new L("Accent " + f + " unsupported in " + this.mode + " mode", t);
        o = {
          type: "accent",
          mode: this.mode,
          loc: _e.range(t),
          label: g,
          isStretchy: !1,
          isShifty: !0,
          base: o
        };
      }
    return o;
  }
}
fr.endOfExpression = /* @__PURE__ */ new Set(["}", "\\endgroup", "\\end", "\\right", "&"]);
var gi = function(t, r) {
  if (!(typeof t == "string" || t instanceof String))
    throw new TypeError("KaTeX can only parse string typed expression");
  var i = new fr(t, r);
  delete i.gullet.macros.current["\\df@tag"];
  var a = i.parse();
  if (delete i.gullet.macros.current["\\current@color"], delete i.gullet.macros.current["\\color"], i.gullet.macros.get("\\df@tag")) {
    if (!r.displayMode)
      throw new L("\\tag works only in display equations");
    a = [{
      type: "tag",
      mode: "text",
      body: a,
      tag: i.subparse([new Le("\\df@tag")])
    }];
  }
  return a;
}, u0 = function(t, r, i) {
  r.textContent = "";
  var a = yi(t, i).toNode();
  r.appendChild(a);
};
typeof document < "u" && document.compatMode !== "CSS1Compat" && (typeof console < "u" && console.warn("Warning: KaTeX doesn't work in quirks mode. Make sure your website has a suitable doctype."), u0 = function() {
  throw new L("KaTeX doesn't work in quirks mode.");
});
var Yo = function(t, r) {
  var i = yi(t, r).toMarkup();
  return i;
}, Xo = function(t, r) {
  var i = new ri(r);
  return gi(t, i);
}, m0 = function(t, r, i) {
  if (i.throwOnError || !(t instanceof L))
    throw t;
  var a = _(["katex-error"], [new De(r)]);
  return a.setAttribute("title", t.toString()), a.setAttribute("style", "color:" + i.errorColor), a;
}, yi = function(t, r) {
  var i = new ri(r);
  try {
    var a = gi(t, i);
    return En(a, t, i);
  } catch (n) {
    return m0(n, t, i);
  }
}, No = function(t, r) {
  var i = new ri(r);
  try {
    var a = gi(t, i);
    return _n(a, t, i);
  } catch (n) {
    return m0(n, t, i);
  }
}, qo = "0.18.7", Oo = {
  Span: $t,
  Anchor: ar,
  SymbolNode: De,
  SvgNode: et,
  PathNode: ht,
  LineNode: Yr
}, ei = {
  /**
   * Current KaTeX version
   */
  version: qo,
  /**
   * Renders the given LaTeX into an HTML+MathML combination, and adds
   * it as a child to the specified DOM node.
   */
  render: u0,
  /**
   * Renders the given LaTeX into an HTML+MathML combination string,
   * for sending to the client.
   */
  renderToString: Yo,
  /**
   * KaTeX error, usually during parsing.
   */
  ParseError: L,
  /**
   * The schema of Settings
   */
  SETTINGS_SCHEMA: Lr,
  /**
   * Parses the given LaTeX into KaTeX's internal parse tree structure,
   * without rendering to HTML or MathML.
   *
   * NOTE: This method is not currently recommended for public use.
   * The internal tree representation is unstable and is very likely
   * to change. Use at your own risk.
   */
  __parse: Xo,
  /**
   * Renders the given LaTeX into an HTML+MathML internal DOM tree
   * representation, without flattening that representation to a string.
   *
   * NOTE: This method is not currently recommended for public use.
   * The internal tree representation is unstable and is very likely
   * to change. Use at your own risk.
   */
  __renderToDomTree: yi,
  /**
   * Renders the given LaTeX into an HTML internal DOM tree representation,
   * without MathML and without flattening that representation to a string.
   *
   * NOTE: This method is not currently recommended for public use.
   * The internal tree representation is unstable and is very likely
   * to change. Use at your own risk.
   */
  __renderToHTMLTree: No,
  /**
   * extends internal font metrics object with a new object
   * each key in the new object represents a font name
  */
  __setFontMetrics: cn,
  /**
   * adds a new symbol to builtin symbols table
   */
  __defineSymbol: h,
  /**
   * adds a new function to builtin function list,
   * which directly produce parse tree elements
   * and have their own html/mathml builders
   */
  __defineFunction: X,
  /**
   * adds a new macro to builtin macro list
   */
  __defineMacro: y,
  /**
   * Expose the dom tree node types, which can be useful for type checking nodes.
   *
   * NOTE: These methods are not currently recommended for public use.
   * The internal tree representation is unstable and is very likely
   * to change. Use at your own risk.
   */
  __domTree: Oo
};
function Fo() {
  if (typeof document > "u" || document.getElementById("learnit-katex-style")) return;
  const t = document.createElement("link");
  t.id = "learnit-katex-style", t.rel = "stylesheet", t.href = "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css", t.crossOrigin = "anonymous", document.head.appendChild(t);
}
class Ho {
  constructor() {
    b(this, "container", null);
    b(this, "activeElements", /* @__PURE__ */ new Map());
    Fo();
  }
  attach(t) {
    const r = t.parentElement;
    if (!r) return;
    window.getComputedStyle(r).position === "static" && (r.style.position = "relative"), this.container || (this.container = document.createElement("div"), this.container.className = "learnit-latex-overlay", this.container.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        overflow: hidden;
        z-index: 10;
      `, r.appendChild(this.container));
  }
  updateElement(t, r, i, a, n) {
    if (!this.container) return;
    const o = String(t);
    let s = this.activeElements.get(o);
    s || (s = document.createElement("div"), s.id = `latex_${o}`, this.container.appendChild(s), this.activeElements.set(o, s)), s.innerHTML = r;
    const l = n.align ?? "center";
    let d = "-50%";
    l === "left" ? d = "0%" : l === "right" && (d = "-100%");
    const c = n.background ? `background: ${n.background};` : "", f = n.border ? `border: ${n.border};` : "", g = n.padding ?? 4, m = n.borderRadius ?? 6, w = n.fontSize ?? 18, k = n.color ?? "#f8fafc", v = n.opacity ?? 1;
    s.style.cssText = `
      position: absolute;
      left: ${i}px;
      top: ${a}px;
      transform: translate(${d}, -50%);
      font-size: ${w}px;
      color: ${k};
      ${c}
      ${f}
      padding: ${g}px ${g * 1.5}px;
      border-radius: ${m}px;
      opacity: ${v};
      line-height: 1.2;
      user-select: text;
      white-space: nowrap;
      box-shadow: ${n.background ? "0 4px 12px rgba(0,0,0,0.3)" : "none"};
      transition: opacity 0.15s ease;
    `;
  }
  removeElement(t) {
    const r = String(t), i = this.activeElements.get(r);
    i && i.parentElement && i.parentElement.removeChild(i), this.activeElements.delete(r);
  }
  clear() {
    for (const t of this.activeElements.values())
      t.parentElement && t.parentElement.removeChild(t);
    this.activeElements.clear();
  }
  dispose() {
    this.clear(), this.container && this.container.parentElement && (this.container.parentElement.removeChild(this.container), this.container = null);
  }
}
class c0 extends He {
  constructor(r = "", i = {}) {
    super();
    b(this, "type", "mathtex");
    b(this, "tex");
    b(this, "fontSize");
    b(this, "color");
    b(this, "displayMode");
    b(this, "background");
    b(this, "padding");
    b(this, "border");
    b(this, "borderRadius");
    b(this, "align");
    b(this, "renderedHtml", "");
    this.tex = r, this.fontSize = i.fontSize ?? 18, this.color = i.color ?? "#f8fafc", this.displayMode = i.displayMode ?? !1, this.background = i.background, this.padding = i.padding ?? 4, this.border = i.border, this.borderRadius = i.borderRadius ?? 6, this.align = i.align ?? "center", this.fill = { color: this.color }, this.compile();
  }
  /**
   * Compiles LaTeX string into HTML via KaTeX.
   */
  compile() {
    if (!this.tex) {
      this.renderedHtml = "";
      return;
    }
    try {
      this.renderedHtml = ei.renderToString(this.tex, {
        displayMode: this.displayMode,
        throwOnError: !1,
        output: "htmlAndMathml"
      });
    } catch {
      this.renderedHtml = `<span style="color: #ef4444; font-family: monospace;">[LaTeX Error: ${this.tex}]</span>`;
    }
  }
  setTex(r) {
    this.tex !== r && (this.tex = r, this.compile());
  }
  getLocalBounds(r = new Ae()) {
    const i = this.tex.length * (this.fontSize * 0.7) + this.padding * 2, a = this.fontSize * 1.5 + this.padding * 2;
    let n = -i * 0.5, o = i * 0.5;
    return this.align === "left" ? (n = 0, o = i) : this.align === "right" && (n = -i, o = 0), r.set(n, -a * 0.5, o, a * 0.5);
  }
}
function Go(e, t, r, i = "#ffffff") {
  r ? (e.strokeStyle = t || i, e.stroke()) : (e.fillStyle = t, e.fill());
}
const Uo = [
  // 1. COORDINATE_GRID
  {
    name: "coordinate_grid",
    aliases: ["cartesian_grid", "grid_axes"],
    description: "Cartesian coordinate grid with X/Y axes, arrows, and minor ticks.",
    defaultBounds: { minX: -45, minY: -45, maxX: 45, maxY: 45 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#64748b",
    draw: (e, t) => {
      const { color: r, secondaryColor: i, wireframe: a } = t;
      e.save(), e.strokeStyle = "rgba(100, 116, 139, 0.25)", e.lineWidth = 1;
      for (let n = -40; n <= 40; n += 10)
        e.beginPath(), e.moveTo(n, -40), e.lineTo(n, 40), e.stroke(), e.beginPath(), e.moveTo(-40, n), e.lineTo(40, n), e.stroke();
      e.strokeStyle = r, e.lineWidth = 2, e.beginPath(), e.moveTo(-44, 0), e.lineTo(44, 0), e.stroke(), e.beginPath(), e.moveTo(40, -4), e.lineTo(46, 0), e.lineTo(40, 4), e.stroke(), e.beginPath(), e.moveTo(0, 44), e.lineTo(0, -44), e.stroke(), e.beginPath(), e.moveTo(-4, -40), e.lineTo(0, -46), e.lineTo(4, -40), e.stroke(), e.restore();
    }
  },
  // 2. UNIT_CIRCLE
  {
    name: "unit_circle",
    aliases: ["trig_circle", "circle_radians"],
    description: "Unit circle with radius vector, angle theta arc, and cosine/sine projections.",
    defaultBounds: { minX: -40, minY: -40, maxX: 40, maxY: 40 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#fbbf24",
    draw: (e, t) => {
      const { color: r, secondaryColor: i, wireframe: a, props: n } = t, o = n.angle ?? 0.785, s = 32;
      e.save(), e.beginPath(), e.arc(0, 0, s, 0, Math.PI * 2), e.strokeStyle = "rgba(148, 163, 184, 0.4)", e.lineWidth = 1.5, e.stroke(), e.beginPath(), e.moveTo(-36, 0), e.lineTo(36, 0), e.moveTo(0, -36), e.lineTo(0, 36), e.strokeStyle = "rgba(148, 163, 184, 0.25)", e.stroke();
      const l = Math.cos(o) * s, d = -Math.sin(o) * s;
      e.beginPath(), e.moveTo(0, 0), e.lineTo(l, d), e.strokeStyle = r, e.lineWidth = 2.5, e.stroke(), e.beginPath(), e.setLineDash([3, 3]), e.moveTo(l, 0), e.lineTo(l, d), e.strokeStyle = "#4ade80", e.stroke(), e.setLineDash([]), e.beginPath(), e.arc(0, 0, 10, 0, -o, !0), e.strokeStyle = i, e.lineWidth = 1.5, e.stroke(), e.beginPath(), e.arc(l, d, 3.5, 0, Math.PI * 2), e.fillStyle = "#f8fafc", e.fill(), e.restore();
    }
  },
  // 3. BALANCE_SCALE
  {
    name: "balance_scale",
    aliases: ["equality_scale", "weigh_scale"],
    description: "Two-pan balance scale representing algebraic equations and equilibrium.",
    defaultBounds: { minX: -45, minY: -35, maxX: 45, maxY: 30 },
    defaultColor: "#94a3b8",
    defaultSecondaryColor: "#38bdf8",
    draw: (e, t) => {
      const { color: r, secondaryColor: i, wireframe: a } = t;
      e.save(), e.beginPath(), e.moveTo(-20, 26), e.lineTo(20, 26), e.stroke(), e.beginPath(), e.moveTo(0, 26), e.lineTo(0, -18), e.strokeStyle = r, e.lineWidth = 3, e.stroke(), e.beginPath(), e.arc(0, -18, 4, 0, Math.PI * 2), e.fillStyle = "#f8fafc", e.fill(), e.beginPath(), e.moveTo(-36, -18), e.lineTo(36, -18), e.strokeStyle = i, e.lineWidth = 2.5, e.stroke(), e.beginPath(), e.moveTo(-36, -18), e.lineTo(-44, 4), e.moveTo(-36, -18), e.lineTo(-28, 4), e.strokeStyle = "rgba(148, 163, 184, 0.5)", e.lineWidth = 1, e.stroke(), e.beginPath(), e.arc(-36, 4, 10, 0, Math.PI), e.fillStyle = r, e.fill(), e.beginPath(), e.moveTo(36, -18), e.lineTo(28, 4), e.moveTo(36, -18), e.lineTo(44, 4), e.stroke(), e.beginPath(), e.arc(36, 4, 10, 0, Math.PI), e.fill(), e.restore();
    }
  },
  // 4. FUNCTION_MACHINE
  {
    name: "function_machine",
    aliases: ["transfer_box", "black_box"],
    description: "Mathematical function input-output processing machine.",
    defaultBounds: { minX: -40, minY: -25, maxX: 40, maxY: 25 },
    defaultColor: "#1e293b",
    defaultSecondaryColor: "#38bdf8",
    draw: (e, t) => {
      const { color: r, secondaryColor: i, wireframe: a } = t;
      e.save(), e.beginPath(), e.roundRect(-25, -20, 50, 40, 6), Go(e, r, a), e.strokeStyle = i, e.lineWidth = 2, e.stroke(), e.beginPath(), e.moveTo(-36, -10), e.lineTo(-25, -6), e.lineTo(-25, 6), e.lineTo(-36, 10), e.closePath(), e.fillStyle = "#0284c7", e.fill(), e.beginPath(), e.moveTo(25, -6), e.lineTo(36, -10), e.lineTo(36, 10), e.lineTo(25, 6), e.closePath(), e.fillStyle = "#0284c7", e.fill(), e.font = "bold 13px sans-serif", e.fillStyle = "#f8fafc", e.textAlign = "center", e.textBaseline = "middle", e.fillText("f(x)", 0, 0), e.restore();
    }
  },
  // 5. NUMBER_LINE
  {
    name: "number_line",
    aliases: ["axis_slider", "metric_line"],
    description: "Horizontal number line with origin zero, negative/positive tick marks.",
    defaultBounds: { minX: -50, minY: -15, maxX: 50, maxY: 15 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#fbbf24",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(-46, 0), e.lineTo(46, 0), e.strokeStyle = r, e.lineWidth = 2.5, e.stroke(), e.beginPath(), e.moveTo(-42, -4), e.lineTo(-48, 0), e.lineTo(-42, 4), e.moveTo(42, -4), e.lineTo(48, 0), e.lineTo(42, 4), e.stroke();
      for (let a = -36; a <= 36; a += 12)
        e.beginPath(), e.moveTo(a, -5), e.lineTo(a, 5), e.strokeStyle = a === 0 ? i : "rgba(203, 213, 225, 0.6)", e.lineWidth = a === 0 ? 2.5 : 1.5, e.stroke();
      e.restore();
    }
  },
  // 6. MATRIX_BRACKET
  {
    name: "matrix_bracket",
    aliases: ["matrix_2x2", "tensor_bracket"],
    description: "2x2 square matrix with square enclosing brackets.",
    defaultBounds: { minX: -30, minY: -25, maxX: 30, maxY: 25 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#f8fafc",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(-22, -20), e.lineTo(-26, -20), e.lineTo(-26, 20), e.lineTo(-22, 20), e.strokeStyle = r, e.lineWidth = 2.5, e.stroke(), e.beginPath(), e.moveTo(22, -20), e.lineTo(26, -20), e.lineTo(26, 20), e.lineTo(22, 20), e.stroke(), e.font = "bold 11px sans-serif", e.fillStyle = i, e.textAlign = "center", e.textBaseline = "middle", e.fillText("a", -12, -9), e.fillText("b", 12, -9), e.fillText("c", -12, 9), e.fillText("d", 12, 9), e.restore();
    }
  },
  // 7. POLYNOMIAL_CURVE
  {
    name: "polynomial_curve",
    aliases: ["parabola", "quadratic_curve"],
    description: "Smooth quadratic polynomial curve with vertex and roots.",
    defaultBounds: { minX: -40, minY: -30, maxX: 40, maxY: 30 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#f43f5e",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath();
      for (let a = -32; a <= 32; a += 2) {
        const n = 20 - 0.045 * a * a;
        a === -32 ? e.moveTo(a, n) : e.lineTo(a, n);
      }
      e.strokeStyle = r, e.lineWidth = 2.5, e.stroke(), e.beginPath(), e.arc(0, 20, 3.5, 0, Math.PI * 2), e.fillStyle = i, e.fill(), e.restore();
    }
  },
  // 8. VENN_DIAGRAM
  {
    name: "venn_diagram",
    aliases: ["set_intersection", "set_union"],
    description: "Intersecting dual-circle Venn diagram with shaded overlap region.",
    defaultBounds: { minX: -45, minY: -25, maxX: 45, maxY: 25 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#a855f7",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.arc(-14, 0, 22, 0, Math.PI * 2), e.fillStyle = "rgba(56, 189, 248, 0.25)", e.fill(), e.strokeStyle = r, e.lineWidth = 2, e.stroke(), e.beginPath(), e.arc(14, 0, 22, 0, Math.PI * 2), e.fillStyle = "rgba(168, 85, 247, 0.25)", e.fill(), e.strokeStyle = i, e.lineWidth = 2, e.stroke(), e.restore();
    }
  },
  // 9. GEOMETRIC_COMPASS
  {
    name: "geometric_compass",
    aliases: ["divider_tool", "drawing_compass"],
    description: "V-shaped drafting compass with pivot hinge and pencil lead.",
    defaultBounds: { minX: -25, minY: -35, maxX: 25, maxY: 35 },
    defaultColor: "#cbd5e1",
    defaultSecondaryColor: "#38bdf8",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.arc(0, -28, 4, 0, Math.PI * 2), e.fillStyle = i, e.fill(), e.beginPath(), e.moveTo(0, -28), e.lineTo(-18, 28), e.strokeStyle = r, e.lineWidth = 2.5, e.stroke(), e.beginPath(), e.moveTo(0, -28), e.lineTo(18, 28), e.stroke(), e.beginPath(), e.arc(18, 28, 2, 0, Math.PI * 2), e.fillStyle = "#0f172a", e.fill(), e.restore();
    }
  },
  // 10. PROTRACTOR
  {
    name: "protractor",
    aliases: ["angle_measurer", "degree_ruler"],
    description: "Semicircular angle protractor with degree graduation marks.",
    defaultBounds: { minX: -40, minY: -25, maxX: 40, maxY: 10 },
    defaultColor: "#94a3b8",
    defaultSecondaryColor: "#38bdf8",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.arc(0, 0, 34, Math.PI, 0, !1), e.closePath(), e.fillStyle = "rgba(30, 41, 59, 0.4)", e.fill(), e.strokeStyle = r, e.lineWidth = 2, e.stroke();
      for (let a = 0; a <= 180; a += 30) {
        const n = a * Math.PI / 180;
        e.beginPath(), e.moveTo(Math.cos(n) * 34, -Math.sin(n) * 34), e.lineTo(Math.cos(n) * 26, -Math.sin(n) * 26), e.strokeStyle = i, e.lineWidth = 1.2, e.stroke();
      }
      e.restore();
    }
  },
  // 11. TANGENT_SECANT
  {
    name: "tangent_secant",
    aliases: ["circle_tangent"],
    description: "Circle intersected by a secant and tangent line.",
    defaultBounds: { minX: -35, minY: -35, maxX: 35, maxY: 35 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#fbbf24",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.arc(0, 0, 24, 0, Math.PI * 2), e.strokeStyle = r, e.lineWidth = 2, e.stroke(), e.beginPath(), e.moveTo(-32, -24), e.lineTo(32, -24), e.strokeStyle = i, e.lineWidth = 2, e.stroke(), e.beginPath(), e.moveTo(-32, 10), e.lineTo(32, -10), e.strokeStyle = "#4ade80", e.lineWidth = 1.5, e.stroke(), e.restore();
    }
  },
  // 12. ANGLE_ARC
  {
    name: "angle_arc",
    aliases: ["theta_angle", "geometric_angle"],
    description: "Geometric angle rays with labeled theta arc.",
    defaultBounds: { minX: -30, minY: -30, maxX: 30, maxY: 10 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#fbbf24",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save();
      const a = { x: -20, y: 5 };
      e.beginPath(), e.moveTo(a.x, a.y), e.lineTo(25, 5), e.moveTo(a.x, a.y), e.lineTo(15, -25), e.strokeStyle = r, e.lineWidth = 2.5, e.stroke(), e.beginPath(), e.arc(a.x, a.y, 16, 0, -0.7, !0), e.strokeStyle = i, e.lineWidth = 2, e.stroke(), e.restore();
    }
  },
  // 13. PARALLEL_TRANSVERSAL
  {
    name: "parallel_transversal",
    aliases: ["alternate_angles", "parallel_lines"],
    description: "Pair of parallel lines intersected by an angled transversal.",
    defaultBounds: { minX: -35, minY: -30, maxX: 35, maxY: 30 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#ef4444",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(-32, -12), e.lineTo(32, -12), e.moveTo(-32, 12), e.lineTo(32, 12), e.strokeStyle = r, e.lineWidth = 2, e.stroke(), e.beginPath(), e.moveTo(-18, -26), e.lineTo(18, 26), e.strokeStyle = i, e.lineWidth = 2, e.stroke(), e.restore();
    }
  },
  // 14. PYTHAGOREAN_TRIANGLE
  {
    name: "pythagorean_triangle",
    aliases: ["right_triangle", "pythagoras"],
    description: "Right-angled triangle with square boxes on legs and hypotenuse.",
    defaultBounds: { minX: -30, minY: -30, maxX: 30, maxY: 25 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#4ade80",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(-20, 18), e.lineTo(20, 18), e.lineTo(-20, -18), e.closePath(), e.fillStyle = "rgba(56, 189, 248, 0.2)", e.fill(), e.strokeStyle = r, e.lineWidth = 2.5, e.stroke(), e.beginPath(), e.rect(-20, 10, 8, 8), e.strokeStyle = i, e.lineWidth = 1.5, e.stroke(), e.restore();
    }
  },
  // 15. FRACTION_CIRCLE
  {
    name: "fraction_circle",
    aliases: ["pie_fraction", "fraction_wheel"],
    description: "Fractional circle divided into equal sectors with highlighted segment.",
    defaultBounds: { minX: -30, minY: -30, maxX: 30, maxY: 30 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#fbbf24",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.arc(0, 0, 24, 0, Math.PI * 2), e.fillStyle = "rgba(30, 41, 59, 0.5)", e.fill(), e.strokeStyle = r, e.lineWidth = 2, e.stroke(), e.beginPath(), e.moveTo(0, 0), e.arc(0, 0, 24, -Math.PI / 2, 0), e.closePath(), e.fillStyle = i, e.fill(), e.restore();
    }
  },
  // 16. CLOCK_FACE
  {
    name: "clock_face",
    aliases: ["modular_clock", "radian_clock"],
    description: "Clock face representing modular arithmetic and angular cycles.",
    defaultBounds: { minX: -30, minY: -30, maxX: 30, maxY: 30 },
    defaultColor: "#cbd5e1",
    defaultSecondaryColor: "#38bdf8",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.arc(0, 0, 26, 0, Math.PI * 2), e.strokeStyle = r, e.lineWidth = 2, e.stroke(), e.beginPath(), e.moveTo(0, 0), e.lineTo(10, -8), e.strokeStyle = i, e.lineWidth = 2.5, e.stroke(), e.beginPath(), e.moveTo(0, 0), e.lineTo(0, -18), e.strokeStyle = "#f8fafc", e.lineWidth = 1.8, e.stroke(), e.restore();
    }
  },
  // 17. ABACUS
  {
    name: "abacus",
    aliases: ["soroban", "counting_frame"],
    description: "Classical counting abacus with wooden frame, rods, and beads.",
    defaultBounds: { minX: -35, minY: -25, maxX: 35, maxY: 25 },
    defaultColor: "#94a3b8",
    defaultSecondaryColor: "#fbbf24",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.rect(-30, -20, 60, 40), e.strokeStyle = r, e.lineWidth = 2.5, e.stroke(), e.beginPath(), e.moveTo(-30, -5), e.lineTo(30, -5), e.stroke(), [-18, -6, 6, 18].forEach((a) => {
        e.beginPath(), e.moveTo(a, -20), e.lineTo(a, 20), e.strokeStyle = "rgba(148, 163, 184, 0.4)", e.lineWidth = 1.2, e.stroke(), e.beginPath(), e.arc(a, -12, 3.5, 0, Math.PI * 2), e.arc(a, 8, 3.5, 0, Math.PI * 2), e.fillStyle = i, e.fill();
      }), e.restore();
    }
  },
  // 18. NORMAL_DISTRIBUTION
  {
    name: "normal_distribution",
    aliases: ["gaussian_curve", "bell_curve"],
    description: "Gaussian probability density bell curve with standard deviation markings.",
    defaultBounds: { minX: -45, minY: -25, maxX: 45, maxY: 15 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#4ade80",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath();
      for (let a = -40; a <= 40; a += 2) {
        const n = 12 - 32 * Math.exp(-0.5 * (a / 14) ** 2);
        a === -40 ? e.moveTo(a, n) : e.lineTo(a, n);
      }
      e.strokeStyle = r, e.lineWidth = 2.5, e.stroke(), e.beginPath(), e.moveTo(-44, 12), e.lineTo(44, 12), e.strokeStyle = "rgba(148, 163, 184, 0.5)", e.lineWidth = 1.5, e.stroke(), e.restore();
    }
  },
  // 19. DICE_CUBE
  {
    name: "dice_cube",
    aliases: ["probability_die", "cube_die"],
    description: "Isometric 3D probability die showing pips.",
    defaultBounds: { minX: -25, minY: -25, maxX: 25, maxY: 25 },
    defaultColor: "#f8fafc",
    defaultSecondaryColor: "#ef4444",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(0, -20), e.lineTo(18, -10), e.lineTo(0, 0), e.lineTo(-18, -10), e.closePath(), e.fillStyle = r, e.fill(), e.strokeStyle = "#94a3b8", e.lineWidth = 1.5, e.stroke(), e.beginPath(), e.moveTo(-18, -10), e.lineTo(0, 0), e.lineTo(0, 20), e.lineTo(-18, 10), e.closePath(), e.fillStyle = "#cbd5e1", e.fill(), e.stroke(), e.beginPath(), e.moveTo(0, 0), e.lineTo(18, -10), e.lineTo(18, 10), e.lineTo(0, 20), e.closePath(), e.fillStyle = "#94a3b8", e.fill(), e.stroke(), e.beginPath(), e.arc(0, -10, 2.5, 0, Math.PI * 2), e.fillStyle = i, e.fill(), e.restore();
    }
  },
  // 20. FIBONACCI_SPIRAL
  {
    name: "fibonacci_spiral",
    aliases: ["golden_spiral", "golden_ratio"],
    description: "Logarithmic golden spiral expanding through Fibonacci rectangles.",
    defaultBounds: { minX: -35, minY: -25, maxX: 35, maxY: 25 },
    defaultColor: "#fbbf24",
    defaultSecondaryColor: "#64748b",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.rect(-30, -20, 60, 40), e.strokeStyle = i, e.lineWidth = 1, e.stroke(), e.beginPath();
      for (let a = 0; a <= 12; a += 0.2) {
        const n = 2 * Math.exp(0.18 * a), o = n * Math.cos(a), s = n * Math.sin(a);
        a === 0 ? e.moveTo(o, s) : e.lineTo(o, s);
      }
      e.strokeStyle = r, e.lineWidth = 2.5, e.stroke(), e.restore();
    }
  },
  // 21. FROG — Mascot for Zeno's Paradox and Discrete Step Convergence
  {
    name: "frog",
    aliases: ["zeno_frog", "amphibian", "jumping_frog"],
    description: "Charming STEM mascot frog with big cute eyes, rounded body, and jumping posture.",
    defaultBounds: { minX: -24, minY: -22, maxX: 24, maxY: 18 },
    defaultColor: "#22c55e",
    defaultSecondaryColor: "#15803d",
    draw: (e, t) => {
      const { color: r, secondaryColor: i, wireframe: a } = t;
      e.save(), e.fillStyle = i || "#15803d", e.beginPath(), e.ellipse(-14, 12, 6, 4, -0.3, 0, Math.PI * 2), e.ellipse(14, 12, 6, 4, 0.3, 0, Math.PI * 2), e.fill(), e.fillStyle = r || "#22c55e", e.strokeStyle = i || "#15803d", e.lineWidth = 1.5, e.beginPath(), e.ellipse(0, 4, 16, 12, 0, 0, Math.PI * 2), e.fill(), e.stroke(), e.fillStyle = "rgba(220, 252, 231, 0.85)", e.beginPath(), e.ellipse(0, 7, 10, 7, 0, 0, Math.PI * 2), e.fill(), e.fillStyle = r || "#22c55e", e.beginPath(), e.ellipse(-7, 13, 3.5, 2.5, 0, 0, Math.PI * 2), e.ellipse(7, 13, 3.5, 2.5, 0, 0, Math.PI * 2), e.fill(), e.fillStyle = r || "#22c55e", e.beginPath(), e.arc(-8, -6, 6.5, 0, Math.PI * 2), e.arc(8, -6, 6.5, 0, Math.PI * 2), e.fill(), e.stroke(), e.fillStyle = "#ffffff", e.beginPath(), e.arc(-8, -6, 4.5, 0, Math.PI * 2), e.arc(8, -6, 4.5, 0, Math.PI * 2), e.fill(), e.fillStyle = "#0f172a", e.beginPath(), e.arc(-7, -6, 2.2, 0, Math.PI * 2), e.arc(9, -6, 2.2, 0, Math.PI * 2), e.fill(), e.fillStyle = "#ffffff", e.beginPath(), e.arc(-8, -7, 1, 0, Math.PI * 2), e.arc(8, -7, 1, 0, Math.PI * 2), e.fill(), e.fillStyle = "rgba(244, 114, 182, 0.4)", e.beginPath(), e.arc(-11, 4, 2.5, 0, Math.PI * 2), e.arc(11, 4, 2.5, 0, Math.PI * 2), e.fill(), e.strokeStyle = "#14532d", e.lineWidth = 1.5, e.beginPath(), e.arc(0, 3, 4.5, 0.2, Math.PI - 0.2), e.stroke(), e.restore();
    }
  }
], Vo = [
  // 1. TANGENT_SECANT
  {
    name: "tangent_secant",
    aliases: ["derivative_tangent", "tangent_line"],
    description: "Smooth curve with tangent line at point P and secant line through Q.",
    defaultBounds: { minX: -40, minY: -30, maxX: 40, maxY: 30 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#fbbf24",
    draw: (e, t) => {
      const { color: r, secondaryColor: i, wireframe: a } = t;
      e.save(), e.beginPath(), e.moveTo(-35, 20), e.quadraticCurveTo(0, -25, 35, 20), e.strokeStyle = "rgba(148, 163, 184, 0.4)", e.lineWidth = 2, e.stroke(), e.beginPath(), e.moveTo(-35, -2.5), e.lineTo(35, -2.5), e.strokeStyle = r, e.lineWidth = 2.5, e.stroke(), e.beginPath(), e.arc(0, -2.5, 4, 0, Math.PI * 2), e.fillStyle = i, e.fill(), e.beginPath(), e.moveTo(-32, 7), e.lineTo(32, 7), e.strokeStyle = "#ec4899", e.setLineDash([4, 3]), e.lineWidth = 1.5, e.stroke(), e.setLineDash([]), e.restore();
    }
  },
  // 2. RIEMANN_STRIP
  {
    name: "riemann_strip",
    aliases: ["riemann_sum", "integral_rectangles"],
    description: "Approximating Riemann rectangles under a continuous function curve.",
    defaultBounds: { minX: -40, minY: -30, maxX: 40, maxY: 25 },
    defaultColor: "#22c55e",
    defaultSecondaryColor: "#38bdf8",
    draw: (e, t) => {
      const { color: r, secondaryColor: i, wireframe: a } = t;
      e.save(), e.beginPath(), e.moveTo(-38, 20), e.lineTo(38, 20), e.strokeStyle = "#64748b", e.lineWidth = 1.5, e.stroke(), [
        { x: -30, w: 12, h: 22 },
        { x: -18, w: 12, h: 36 },
        { x: -6, w: 12, h: 44 },
        { x: 6, w: 12, h: 38 },
        { x: 18, w: 12, h: 26 }
      ].forEach((o) => {
        e.beginPath(), e.rect(o.x, 20 - o.h, o.w, o.h), a ? (e.strokeStyle = r, e.stroke()) : (e.fillStyle = "rgba(34, 197, 94, 0.25)", e.fill(), e.strokeStyle = r, e.lineWidth = 1.5, e.stroke());
      }), e.beginPath(), e.moveTo(-36, 12), e.bezierCurveTo(-20, -28, 5, -28, 36, 14), e.strokeStyle = i, e.lineWidth = 2.5, e.stroke(), e.restore();
    }
  },
  // 3. DIFFERENTIAL_TRIANGLE
  {
    name: "differential_triangle",
    aliases: ["dx_dy_triangle", "leibniz_triangle"],
    description: "Infinitesimal dx dy right triangle illustrating slope ratio dy/dx.",
    defaultBounds: { minX: -35, minY: -30, maxX: 35, maxY: 30 },
    defaultColor: "#f59e0b",
    defaultSecondaryColor: "#38bdf8",
    draw: (e, t) => {
      const { color: r, secondaryColor: i, wireframe: a } = t;
      e.save(), e.beginPath(), e.moveTo(-20, 18), e.lineTo(20, 18), e.lineTo(20, -18), e.closePath(), a ? (e.strokeStyle = r, e.stroke()) : (e.fillStyle = "rgba(245, 158, 11, 0.2)", e.fill(), e.strokeStyle = r, e.lineWidth = 2, e.stroke()), e.beginPath(), e.rect(13, 11, 7, 7), e.strokeStyle = "rgba(245, 158, 11, 0.7)", e.stroke(), e.beginPath(), e.moveTo(-30, 27), e.lineTo(30, -27), e.strokeStyle = i, e.lineWidth = 2, e.stroke(), e.restore();
    }
  },
  // 4. INFLECTION_MARKER
  {
    name: "inflection_marker",
    aliases: ["inflection_point", "concavity_change"],
    description: "Cubic inflection curve marking concavity transition from concave-down to concave-up.",
    defaultBounds: { minX: -35, minY: -30, maxX: 35, maxY: 30 },
    defaultColor: "#a855f7",
    defaultSecondaryColor: "#38bdf8",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(-30, 24), e.bezierCurveTo(-15, 24, -10, 0, 0, 0), e.bezierCurveTo(10, 0, 15, -24, 30, -24), e.strokeStyle = i, e.lineWidth = 2.5, e.stroke(), e.beginPath(), e.moveTo(-22, 14), e.lineTo(22, -14), e.strokeStyle = r, e.lineWidth = 1.5, e.setLineDash([4, 3]), e.stroke(), e.setLineDash([]), e.beginPath(), e.arc(0, 0, 4.5, 0, Math.PI * 2), e.fillStyle = r, e.fill(), e.restore();
    }
  },
  // 5. INTEGRAL_AREA
  {
    name: "integral_area",
    aliases: ["area_under_curve", "definite_integral"],
    description: "Continuous curve with shaded integral region under curve from x = a to x = b.",
    defaultBounds: { minX: -40, minY: -30, maxX: 40, maxY: 25 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#10b981",
    draw: (e, t) => {
      const { color: r, secondaryColor: i, wireframe: a } = t;
      e.save(), e.beginPath(), e.moveTo(-38, 20), e.lineTo(38, 20), e.strokeStyle = "#64748b", e.lineWidth = 1.5, e.stroke(), e.beginPath(), e.moveTo(-24, 20), e.lineTo(-24, 0), e.bezierCurveTo(-10, -24, 10, -24, 24, 4), e.lineTo(24, 20), e.closePath(), a || (e.fillStyle = "rgba(56, 189, 248, 0.22)", e.fill()), e.strokeStyle = i, e.lineWidth = 1.5, e.stroke(), e.beginPath(), e.moveTo(-24, 20), e.lineTo(-24, 0), e.moveTo(24, 20), e.lineTo(24, 4), e.strokeStyle = r, e.lineWidth = 2, e.stroke(), e.beginPath(), e.moveTo(-34, 14), e.bezierCurveTo(-20, -22, 10, -24, 34, 16), e.strokeStyle = r, e.lineWidth = 2.5, e.stroke(), e.restore();
    }
  },
  // 6. GRADIENT_ARROW
  {
    name: "gradient_arrow",
    aliases: ["del_operator", "nabla_gradient"],
    description: "Multivariable contour elevation rings with gradient vector arrow pointing uphill.",
    defaultBounds: { minX: -35, minY: -35, maxX: 35, maxY: 35 },
    defaultColor: "#ef4444",
    defaultSecondaryColor: "#38bdf8",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), [12, 22, 32].forEach((a, n) => {
        e.beginPath(), e.ellipse(0, 4, a, a * 0.6, 0, 0, Math.PI * 2), e.strokeStyle = `rgba(56, 189, 248, ${0.3 + n * 0.25})`, e.lineWidth = 1.5, e.stroke();
      }), e.beginPath(), e.moveTo(0, 16), e.lineTo(0, -26), e.strokeStyle = r, e.lineWidth = 3, e.stroke(), e.beginPath(), e.moveTo(-6, -20), e.lineTo(0, -30), e.lineTo(6, -20), e.fillStyle = r, e.fill(), e.restore();
    }
  },
  // 7. SADDLE_SURFACE
  {
    name: "saddle_surface",
    aliases: ["hyperbolic_paraboloid", "saddle_point"],
    description: "Isometric wireframe saddle surface featuring a minimax saddle equilibrium point.",
    defaultBounds: { minX: -36, minY: -30, maxX: 36, maxY: 30 },
    defaultColor: "#f43f5e",
    defaultSecondaryColor: "#38bdf8",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(-30, -10), e.quadraticCurveTo(0, 15, 30, -10), e.moveTo(-30, 0), e.quadraticCurveTo(0, 25, 30, 0), e.strokeStyle = "rgba(56, 189, 248, 0.4)", e.lineWidth = 1.5, e.stroke(), e.beginPath(), e.moveTo(-20, 20), e.quadraticCurveTo(0, -15, 20, 20), e.strokeStyle = i, e.lineWidth = 2, e.stroke(), e.beginPath(), e.arc(0, 4, 4, 0, Math.PI * 2), e.fillStyle = r, e.fill(), e.restore();
    }
  },
  // 8. ASYMPTOTE_LINE
  {
    name: "asymptote_line",
    aliases: ["hyperbolic_asymptote", "limit_infinity"],
    description: "Rational hyperbola curving towards vertical and horizontal dashed asymptotes.",
    defaultBounds: { minX: -35, minY: -35, maxX: 35, maxY: 35 },
    defaultColor: "#fbbf24",
    defaultSecondaryColor: "#38bdf8",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(-32, 0), e.lineTo(32, 0), e.moveTo(0, -32), e.lineTo(0, 32), e.strokeStyle = r, e.lineWidth = 1.5, e.setLineDash([4, 4]), e.stroke(), e.setLineDash([]), e.beginPath(), e.moveTo(3, -30), e.quadraticCurveTo(5, -5, 30, -3), e.strokeStyle = i, e.lineWidth = 2.5, e.stroke(), e.beginPath(), e.moveTo(-3, 30), e.quadraticCurveTo(-5, 5, -30, 3), e.stroke(), e.restore();
    }
  },
  // 9. VECTOR_CURL
  {
    name: "vector_curl",
    aliases: ["curl_operator", "rotational_field"],
    description: "Concentric circular vector field streamlines depicting non-zero mathematical curl.",
    defaultBounds: { minX: -35, minY: -35, maxX: 35, maxY: 35 },
    defaultColor: "#06b6d4",
    defaultSecondaryColor: "#ec4899",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), [14, 26].forEach((a) => {
        e.beginPath(), e.arc(0, 0, a, 0.3, Math.PI * 1.8), e.strokeStyle = r, e.lineWidth = 2, e.stroke();
        const n = Math.PI * 1.8, o = Math.cos(n) * a, s = Math.sin(n) * a;
        e.beginPath(), e.moveTo(o - 5, s - 2), e.lineTo(o, s), e.lineTo(o - 1, s + 5), e.strokeStyle = r, e.stroke();
      }), e.beginPath(), e.arc(0, 0, 3.5, 0, Math.PI * 2), e.fillStyle = i, e.fill(), e.restore();
    }
  },
  // 10. SECANT_LINE
  {
    name: "secant_line",
    aliases: ["average_rate_of_change", "secant_slope"],
    description: "Secant line intersecting a curve at two points with delta X and delta Y steps.",
    defaultBounds: { minX: -40, minY: -30, maxX: 40, maxY: 30 },
    defaultColor: "#f97316",
    defaultSecondaryColor: "#38bdf8",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(-35, 22), e.quadraticCurveTo(-5, -20, 35, -22), e.strokeStyle = "rgba(148, 163, 184, 0.4)", e.lineWidth = 2, e.stroke(), e.beginPath(), e.moveTo(-32, 22), e.lineTo(32, -28), e.strokeStyle = r, e.lineWidth = 2.5, e.stroke(), [[-18, 10], [18, -16]].forEach(([a, n]) => {
        e.beginPath(), e.arc(a, n, 4, 0, Math.PI * 2), e.fillStyle = i, e.fill();
      }), e.beginPath(), e.moveTo(-18, 10), e.lineTo(18, 10), e.lineTo(18, -16), e.strokeStyle = "rgba(249, 115, 22, 0.6)", e.setLineDash([3, 3]), e.lineWidth = 1.5, e.stroke(), e.setLineDash([]), e.restore();
    }
  },
  // 11. CURVATURE_CIRCLE
  {
    name: "curvature_circle",
    aliases: ["osculating_circle", "radius_of_curvature"],
    description: "Osculating circle nestled against the apex of a curve showing instantaneous radius.",
    defaultBounds: { minX: -35, minY: -35, maxX: 35, maxY: 35 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#fbbf24",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(-32, 20), e.quadraticCurveTo(0, -25, 32, 20), e.strokeStyle = "rgba(148, 163, 184, 0.5)", e.lineWidth = 2, e.stroke(), e.beginPath(), e.arc(0, 0, 18, 0, Math.PI * 2), e.strokeStyle = r, e.lineWidth = 2, e.stroke(), e.beginPath(), e.moveTo(0, 0), e.lineTo(0, -18), e.strokeStyle = i, e.lineWidth = 2, e.stroke(), e.beginPath(), e.arc(0, 0, 3, 0, Math.PI * 2), e.fillStyle = i, e.fill(), e.restore();
    }
  },
  // 12. TAYLOR_POLYNOMIAL
  {
    name: "taylor_polynomial",
    aliases: ["taylor_series", "polynomial_approximation"],
    description: "Base function curve with linear and quadratic Taylor polynomial approximations.",
    defaultBounds: { minX: -35, minY: -30, maxX: 35, maxY: 30 },
    defaultColor: "#10b981",
    defaultSecondaryColor: "#ec4899",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(-32, 16), e.bezierCurveTo(-15, -28, 15, 28, 32, -16), e.strokeStyle = "#94a3b8", e.lineWidth = 2, e.stroke(), e.beginPath(), e.moveTo(-20, 20), e.lineTo(20, -20), e.strokeStyle = i, e.lineWidth = 1.5, e.setLineDash([4, 3]), e.stroke(), e.setLineDash([]), e.beginPath(), e.moveTo(-25, 22), e.bezierCurveTo(-10, -18, 10, 18, 25, -22), e.strokeStyle = r, e.lineWidth = 2, e.stroke(), e.beginPath(), e.arc(0, 0, 4, 0, Math.PI * 2), e.fillStyle = "#fbbf24", e.fill(), e.restore();
    }
  },
  // 13. CONTOUR_LOOP
  {
    name: "contour_loop",
    aliases: ["level_curves", "topographic_contours"],
    description: "Nested concentric level curves depicting scalar field elevation contours.",
    defaultBounds: { minX: -35, minY: -30, maxX: 35, maxY: 30 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#22c55e",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), [
        { rx: 32, ry: 22, alpha: 0.3 },
        { rx: 22, ry: 15, alpha: 0.5 },
        { rx: 12, ry: 8, alpha: 0.8 }
      ].forEach((n) => {
        e.beginPath(), e.ellipse(0, 0, n.rx, n.ry, 0, 0, Math.PI * 2), e.strokeStyle = r, e.globalAlpha = n.alpha, e.lineWidth = 1.8, e.stroke();
      }), e.globalAlpha = 1, e.beginPath(), e.arc(0, 0, 3, 0, Math.PI * 2), e.fillStyle = i, e.fill(), e.restore();
    }
  },
  // 14. STEP_FUNCTION
  {
    name: "step_function",
    aliases: ["heaviside_step", "floor_function", "staircase_graph"],
    description: "Piecewise step function with jump discontinuities and open/closed circle terminals.",
    defaultBounds: { minX: -35, minY: -25, maxX: 35, maxY: 25 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#cbd5e1",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(-32, 0), e.lineTo(32, 0), e.strokeStyle = "rgba(148, 163, 184, 0.3)", e.lineWidth = 1, e.stroke(), e.beginPath(), e.moveTo(-30, 12), e.lineTo(-6, 12), e.strokeStyle = r, e.lineWidth = 2.5, e.stroke(), e.beginPath(), e.arc(-6, 12, 3, 0, Math.PI * 2), e.fillStyle = "#080c14", e.fill(), e.strokeStyle = r, e.lineWidth = 1.5, e.stroke(), e.beginPath(), e.arc(-6, 0, 3, 0, Math.PI * 2), e.fillStyle = r, e.fill(), e.beginPath(), e.moveTo(-3, 0), e.lineTo(14, 0), e.strokeStyle = r, e.lineWidth = 2.5, e.stroke(), e.beginPath(), e.arc(14, 0, 3, 0, Math.PI * 2), e.fillStyle = "#080c14", e.fill(), e.strokeStyle = r, e.lineWidth = 1.5, e.stroke(), e.beginPath(), e.arc(14, -12, 3, 0, Math.PI * 2), e.fillStyle = r, e.fill(), e.beginPath(), e.moveTo(17, -12), e.lineTo(30, -12), e.strokeStyle = r, e.lineWidth = 2.5, e.stroke(), e.restore();
    }
  },
  // 15. LIMIT_BRACKET
  {
    name: "limit_bracket",
    aliases: ["epsilon_delta", "limit_definition"],
    description: "Epsilon-delta limit interval surrounding point L on function curve.",
    defaultBounds: { minX: -35, minY: -30, maxX: 35, maxY: 30 },
    defaultColor: "#eab308",
    defaultSecondaryColor: "#38bdf8",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(-30, 20), e.lineTo(30, -20), e.strokeStyle = i, e.lineWidth = 2, e.stroke(), e.beginPath(), e.rect(-14, -12, 28, 24), e.fillStyle = "rgba(234, 179, 8, 0.15)", e.fill(), e.strokeStyle = r, e.lineWidth = 1.5, e.setLineDash([3, 3]), e.stroke(), e.setLineDash([]), e.beginPath(), e.arc(0, 0, 4, 0, Math.PI * 2), e.fillStyle = r, e.fill(), e.restore();
    }
  }
];
function he(e, t, r, i, a, n, o = 2.5) {
  const l = Math.atan2(a - r, i - t);
  e.beginPath(), e.moveTo(t, r), e.lineTo(i, a), e.strokeStyle = n, e.lineWidth = o, e.stroke(), e.beginPath(), e.moveTo(i, a), e.lineTo(i - 7 * Math.cos(l - Math.PI / 6), a - 7 * Math.sin(l - Math.PI / 6)), e.lineTo(i - 7 * Math.cos(l + Math.PI / 6), a - 7 * Math.sin(l + Math.PI / 6)), e.closePath(), e.fillStyle = n, e.fill();
}
const jo = [
  // 1. BASIS_2D
  {
    name: "basis_2d",
    aliases: ["standard_basis", "unit_vectors_2d", "i_hat_j_hat"],
    description: "Orthogonal 2D standard basis vectors (i-hat and j-hat) from origin.",
    defaultBounds: { minX: -10, minY: -35, maxX: 35, maxY: 10 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#f43f5e",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(-8, 0), e.lineTo(32, 0), e.moveTo(0, 8), e.lineTo(0, -32), e.strokeStyle = "rgba(148, 163, 184, 0.3)", e.lineWidth = 1, e.stroke(), he(e, 0, 0, 24, 0, r, 3), he(e, 0, 0, 0, -24, i, 3), e.beginPath(), e.arc(0, 0, 3, 0, Math.PI * 2), e.fillStyle = "#ffffff", e.fill(), e.restore();
    }
  },
  // 2. BASIS_3D
  {
    name: "basis_3d",
    aliases: ["unit_vectors_3d", "xyz_frame"],
    description: "Isometric 3D coordinate basis vectors for X, Y, and Z axes.",
    defaultBounds: { minX: -30, minY: -35, maxX: 30, maxY: 25 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#22c55e",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), he(e, 0, 0, 0, -30, "#ef4444", 2.5), he(e, 0, 0, -24, 16, r, 2.5), he(e, 0, 0, 24, 16, i, 2.5), e.beginPath(), e.arc(0, 0, 3, 0, Math.PI * 2), e.fillStyle = "#ffffff", e.fill(), e.restore();
    }
  },
  // 3. VECTOR_PROJECTION
  {
    name: "vector_projection",
    aliases: ["proj_u_v", "orthogonal_projection"],
    description: "Vector u projected orthogonally onto vector v with perpendicular drop line.",
    defaultBounds: { minX: -15, minY: -30, maxX: 40, maxY: 15 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#eab308",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), he(e, 0, 0, 36, 0, "#94a3b8", 2), he(e, 0, 0, 22, -22, r, 2.5), e.beginPath(), e.moveTo(22, -22), e.lineTo(22, 0), e.strokeStyle = "#f43f5e", e.lineWidth = 1.5, e.setLineDash([3, 3]), e.stroke(), e.setLineDash([]), he(e, 0, 0, 22, 0, i, 3.5), e.restore();
    }
  },
  // 4. CROSS_PRODUCT_RH
  {
    name: "cross_product_rh",
    aliases: ["vector_cross_product", "right_hand_rule"],
    description: "Vectors A and B spanning a base plane with perpendicular cross product vector A x B.",
    defaultBounds: { minX: -30, minY: -35, maxX: 35, maxY: 25 },
    defaultColor: "#a855f7",
    defaultSecondaryColor: "#38bdf8",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(0, 0), e.lineTo(26, 6), e.lineTo(6, 20), e.lineTo(-20, 14), e.closePath(), e.fillStyle = "rgba(56, 189, 248, 0.15)", e.fill(), e.strokeStyle = "rgba(56, 189, 248, 0.4)", e.lineWidth = 1, e.stroke(), he(e, 0, 0, 26, 6, i, 2.5), he(e, 0, 0, -18, 13, "#10b981", 2.5), he(e, 0, 0, 0, -32, r, 3), e.restore();
    }
  },
  // 5. DOT_PRODUCT_ARC
  {
    name: "dot_product_arc",
    aliases: ["vector_angle", "inner_product"],
    description: "Two vectors originating from origin with an angular sweep arc theta.",
    defaultBounds: { minX: -10, minY: -30, maxX: 35, maxY: 15 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#fbbf24",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), he(e, 0, 0, 32, 0, r, 2.5), he(e, 0, 0, 24, -22, r, 2.5), e.beginPath(), e.arc(0, 0, 14, -0.74, 0), e.strokeStyle = i, e.lineWidth = 2, e.stroke(), e.restore();
    }
  },
  // 6. VECTOR_PARALLELOGRAM
  {
    name: "vector_parallelogram",
    aliases: ["parallelogram_law", "vector_sum_area"],
    description: "Parallelogram law of vector addition showing diagonal resultant vector R = A + B.",
    defaultBounds: { minX: -10, minY: -30, maxX: 40, maxY: 10 },
    defaultColor: "#10b981",
    defaultSecondaryColor: "#38bdf8",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), he(e, 0, 0, 24, 0, i, 2), he(e, 0, 0, 10, -22, i, 2), e.beginPath(), e.moveTo(24, 0), e.lineTo(34, -22), e.lineTo(10, -22), e.strokeStyle = "rgba(148, 163, 184, 0.5)", e.setLineDash([3, 3]), e.stroke(), e.setLineDash([]), he(e, 0, 0, 34, -22, r, 3), e.restore();
    }
  },
  // 7. SHEAR_GRID
  {
    name: "shear_grid",
    aliases: ["linear_transform_grid", "matrix_shear"],
    description: "Sheared affine coordinate grid showing non-orthogonal transformed basis.",
    defaultBounds: { minX: -35, minY: -30, maxX: 35, maxY: 30 },
    defaultColor: "#f59e0b",
    defaultSecondaryColor: "#38bdf8",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.strokeStyle = "rgba(56, 189, 248, 0.35)", e.lineWidth = 1;
      for (let a = -20; a <= 20; a += 10)
        e.beginPath(), e.moveTo(a - 10, 20), e.lineTo(a + 10, -20), e.stroke();
      for (let a = -20; a <= 20; a += 10)
        e.beginPath(), e.moveTo(-28, a), e.lineTo(28, a), e.stroke();
      he(e, 0, 0, 15, -15, r, 2.5), e.restore();
    }
  },
  // 8. EIGENVECTOR_AXIS
  {
    name: "eigenvector_axis",
    aliases: ["eigen_axis", "eigenvalue_vector"],
    description: "Invariant span line where vector v scales purely by eigenvalue lambda without rotation.",
    defaultBounds: { minX: -35, minY: -30, maxX: 35, maxY: 30 },
    defaultColor: "#ec4899",
    defaultSecondaryColor: "#38bdf8",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(-32, 24), e.lineTo(32, -24), e.strokeStyle = "rgba(236, 72, 153, 0.4)", e.lineWidth = 1.5, e.setLineDash([4, 4]), e.stroke(), e.setLineDash([]), he(e, 0, 0, 14, -10.5, i, 2.5), he(e, 0, 0, 26, -19.5, r, 2.5), e.restore();
    }
  },
  // 9. NULL_SPACE_PLANE
  {
    name: "null_space_plane",
    aliases: ["kernel_projection", "null_vector"],
    description: "Geometric kernel null space where non-zero vectors collapse directly to origin.",
    defaultBounds: { minX: -30, minY: -30, maxX: 30, maxY: 25 },
    defaultColor: "#64748b",
    defaultSecondaryColor: "#f43f5e",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(-24, 18), e.lineTo(24, -18), e.strokeStyle = r, e.lineWidth = 2, e.stroke(), he(e, -18, -18, 0, 0, i, 2), e.beginPath(), e.arc(0, 0, 4, 0, Math.PI * 2), e.fillStyle = "#ffffff", e.fill(), e.restore();
    }
  },
  // 10. LINEAR_COMBINATION
  {
    name: "linear_combination",
    aliases: ["vector_span", "linear_sum"],
    description: "Tip-to-tail linear combination of vectors c1*u and c2*v reaching target vector.",
    defaultBounds: { minX: -10, minY: -30, maxX: 35, maxY: 10 },
    defaultColor: "#22c55e",
    defaultSecondaryColor: "#38bdf8",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), he(e, 0, 0, 18, 0, i, 2), he(e, 18, 0, 28, -20, "#fbbf24", 2), he(e, 0, 0, 28, -20, r, 3), e.restore();
    }
  },
  // 11. VECTOR_FIELD_GRID
  {
    name: "vector_field_grid",
    aliases: ["direction_field", "vector_arrows"],
    description: "3x3 grid of uniform vector field arrows demonstrating flow direction.",
    defaultBounds: { minX: -30, minY: -30, maxX: 30, maxY: 30 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#0ea5e9",
    draw: (e, t) => {
      const { color: r } = t;
      e.save();
      const i = [-18, 0, 18];
      i.forEach((a) => {
        i.forEach((n) => {
          he(e, a - 5, n + 5, a + 5, n - 5, r, 1.5);
        });
      }), e.restore();
    }
  },
  // 12. ROTATION_MATRIX_ARC
  {
    name: "rotation_matrix_arc",
    aliases: ["frame_rotation", "so2_rotation"],
    description: "Coordinate frame rotated by angle theta with circular sweep indicator.",
    defaultBounds: { minX: -25, minY: -30, maxX: 30, maxY: 15 },
    defaultColor: "#06b6d4",
    defaultSecondaryColor: "#fbbf24",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(0, 0), e.lineTo(24, 0), e.moveTo(0, 0), e.lineTo(0, -24), e.strokeStyle = "rgba(148, 163, 184, 0.4)", e.lineWidth = 1.5, e.stroke();
      const a = Math.cos(-0.52), n = Math.sin(-0.52);
      he(e, 0, 0, 24 * a, 24 * n, r, 2.5), he(e, 0, 0, -24 * n, 24 * a, r, 2.5), e.beginPath(), e.arc(0, 0, 16, -0.52, 0), e.strokeStyle = i, e.lineWidth = 2, e.stroke(), e.restore();
    }
  }
], Ko = [
  // 1. LEVER_FULCRUM
  {
    name: "lever_fulcrum",
    aliases: ["seesaw", "first_class_lever"],
    description: "First-class lever balance beam resting on a central triangular fulcrum with load masses.",
    defaultBounds: { minX: -40, minY: -25, maxX: 40, maxY: 25 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#fbbf24",
    draw: (e, t) => {
      const { color: r, secondaryColor: i, wireframe: a } = t;
      e.save(), e.beginPath(), e.moveTo(0, 0), e.lineTo(-12, 20), e.lineTo(12, 20), e.closePath(), a ? (e.strokeStyle = "#94a3b8", e.stroke()) : (e.fillStyle = "#475569", e.fill(), e.strokeStyle = "#94a3b8", e.lineWidth = 1.5, e.stroke()), e.beginPath(), e.moveTo(-35, 20), e.lineTo(35, 20), e.strokeStyle = "#334155", e.lineWidth = 2, e.stroke(), e.beginPath(), e.rect(-36, -5, 72, 6), a ? (e.strokeStyle = r, e.stroke()) : (e.fillStyle = r, e.fill()), e.beginPath(), e.arc(0, 0, 3, 0, Math.PI * 2), e.fillStyle = "#ffffff", e.fill(), e.beginPath(), e.rect(-34, -18, 12, 13), e.fillStyle = i, e.fill(), e.beginPath(), e.rect(24, -13, 8, 8), e.fillStyle = i, e.fill(), e.restore();
    }
  },
  // 2. INCLINED_PLANE
  {
    name: "inclined_plane",
    aliases: ["ramp", "wedge_slope"],
    description: "Incline ramp triangle with sliding block mass and normal/friction force indicators.",
    defaultBounds: { minX: -35, minY: -25, maxX: 35, maxY: 25 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#f97316",
    draw: (e, t) => {
      const { color: r, secondaryColor: i, wireframe: a } = t;
      e.save(), e.beginPath(), e.moveTo(-30, 20), e.lineTo(30, 20), e.lineTo(30, -10), e.closePath(), a ? (e.strokeStyle = r, e.stroke()) : (e.fillStyle = "rgba(56, 189, 248, 0.15)", e.fill(), e.strokeStyle = r, e.lineWidth = 2, e.stroke()), e.save(), e.translate(6, 2), e.rotate(Math.atan2(-30, 60)), e.beginPath(), e.rect(-8, -12, 16, 12), e.fillStyle = i, e.fill(), e.strokeStyle = "#ffffff", e.lineWidth = 1, e.stroke(), e.restore(), e.restore();
    }
  },
  // 3. WEDGE_BLOCK
  {
    name: "wedge_block",
    aliases: ["chock", "splitter_wedge"],
    description: "Mechanical wedge demonstrating splitting mechanical advantage.",
    defaultBounds: { minX: -25, minY: -30, maxX: 25, maxY: 30 },
    defaultColor: "#94a3b8",
    defaultSecondaryColor: "#38bdf8",
    draw: (e, t) => {
      const { color: r, secondaryColor: i, wireframe: a } = t;
      e.save(), e.beginPath(), e.moveTo(-16, -24), e.lineTo(16, -24), e.lineTo(0, 24), e.closePath(), a ? (e.strokeStyle = r, e.stroke()) : (e.fillStyle = "rgba(148, 163, 184, 0.25)", e.fill(), e.strokeStyle = r, e.lineWidth = 2, e.stroke()), e.beginPath(), e.moveTo(0, -28), e.lineTo(0, -12), e.strokeStyle = i, e.lineWidth = 2.5, e.stroke(), e.restore();
    }
  },
  // 4. SCREW_THREAD
  {
    name: "screw_thread",
    aliases: ["lead_screw", "helical_fastener"],
    description: "Machined helical screw thread showcasing pitch distance and inclined-plane cylinder wrapping.",
    defaultBounds: { minX: -20, minY: -35, maxX: 20, maxY: 35 },
    defaultColor: "#cbd5e1",
    defaultSecondaryColor: "#38bdf8",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.rect(-10, -25, 20, 52), e.fillStyle = "rgba(100, 116, 139, 0.3)", e.fill(), e.strokeStyle = r, e.lineWidth = 1.5, e.stroke(), e.beginPath(), e.rect(-15, -30, 30, 7), e.fillStyle = "#64748b", e.fill(), e.stroke();
      for (let a = -20; a <= 20; a += 8)
        e.beginPath(), e.moveTo(-10, a), e.lineTo(10, a + 4), e.strokeStyle = i, e.lineWidth = 2, e.stroke();
      e.restore();
    }
  },
  // 5. GEARS
  {
    name: "gears",
    aliases: ["spur_gears", "cogwheels", "gear_train"],
    description: "Pair of meshed spur cogwheels transferring torque with opposite rotational directions.",
    defaultBounds: { minX: -40, minY: -25, maxX: 40, maxY: 25 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#f59e0b",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.save(), e.translate(-18, 0), e.beginPath(), e.arc(0, 0, 14, 0, Math.PI * 2), e.fillStyle = "rgba(56, 189, 248, 0.2)", e.fill(), e.strokeStyle = r, e.lineWidth = 2, e.stroke();
      for (let a = 0; a < 8; a++) {
        const n = a * Math.PI / 4;
        e.beginPath(), e.arc(Math.cos(n) * 16, Math.sin(n) * 16, 3, 0, Math.PI * 2), e.fillStyle = r, e.fill();
      }
      e.beginPath(), e.arc(0, 0, 4, 0, Math.PI * 2), e.fillStyle = "#ffffff", e.fill(), e.restore(), e.save(), e.translate(16, 0), e.beginPath(), e.arc(0, 0, 11, 0, Math.PI * 2), e.fillStyle = "rgba(245, 158, 11, 0.2)", e.fill(), e.strokeStyle = i, e.lineWidth = 2, e.stroke();
      for (let a = 0; a < 6; a++) {
        const n = a * Math.PI / 3 + 0.25;
        e.beginPath(), e.arc(Math.cos(n) * 13, Math.sin(n) * 13, 2.5, 0, Math.PI * 2), e.fillStyle = i, e.fill();
      }
      e.beginPath(), e.arc(0, 0, 3.5, 0, Math.PI * 2), e.fillStyle = "#ffffff", e.fill(), e.restore(), e.restore();
    }
  },
  // 6. WHEEL_AXLE
  {
    name: "wheel_axle",
    aliases: ["windlass", "concentric_wheel_axle"],
    description: "Concentric large wheel and smaller drum axle for mechanical torque amplification.",
    defaultBounds: { minX: -30, minY: -30, maxX: 30, maxY: 30 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#eab308",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.arc(0, 0, 26, 0, Math.PI * 2), e.strokeStyle = r, e.lineWidth = 2.5, e.stroke(), e.beginPath(), e.arc(0, 0, 10, 0, Math.PI * 2), e.fillStyle = "rgba(234, 179, 8, 0.2)", e.fill(), e.strokeStyle = i, e.lineWidth = 2, e.stroke();
      for (let a = 0; a < 4; a++) {
        const n = a * Math.PI / 2;
        e.beginPath(), e.moveTo(Math.cos(n) * 10, Math.sin(n) * 10), e.lineTo(Math.cos(n) * 26, Math.sin(n) * 26), e.strokeStyle = "rgba(148, 163, 184, 0.5)", e.lineWidth = 1.5, e.stroke();
      }
      e.beginPath(), e.arc(0, 0, 3, 0, Math.PI * 2), e.fillStyle = "#ffffff", e.fill(), e.restore();
    }
  },
  // 7. BLOCK_TACKLE
  {
    name: "block_tackle",
    aliases: ["compound_pulley", "crane_sheave"],
    description: "Compound pulley block and tackle system with multi-strand mechanical advantage.",
    defaultBounds: { minX: -25, minY: -35, maxX: 25, maxY: 35 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#fbbf24",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(-18, -32), e.lineTo(18, -32), e.strokeStyle = "#64748b", e.lineWidth = 3, e.stroke(), e.beginPath(), e.arc(0, -18, 9, 0, Math.PI * 2), e.fillStyle = "rgba(56, 189, 248, 0.2)", e.fill(), e.strokeStyle = r, e.lineWidth = 2, e.stroke(), e.beginPath(), e.arc(0, 10, 9, 0, Math.PI * 2), e.fillStyle = "rgba(56, 189, 248, 0.2)", e.fill(), e.strokeStyle = r, e.lineWidth = 2, e.stroke(), e.beginPath(), e.moveTo(-9, -18), e.lineTo(-9, 10), e.moveTo(9, -18), e.lineTo(9, 10), e.strokeStyle = "#f8fafc", e.lineWidth = 1.5, e.stroke(), e.beginPath(), e.rect(-8, 22, 16, 12), e.fillStyle = i, e.fill(), e.restore();
    }
  },
  // 8. FLYWHEEL
  {
    name: "flywheel",
    aliases: ["rotary_flywheel", "rotational_inertia"],
    description: "Heavy perimeter rim flywheel with curved rotation velocity indicator.",
    defaultBounds: { minX: -30, minY: -30, maxX: 30, maxY: 30 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#06b6d4",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.arc(0, 0, 26, 0, Math.PI * 2), e.strokeStyle = r, e.lineWidth = 5, e.stroke(), e.beginPath(), e.arc(0, 0, 8, 0, Math.PI * 2), e.fillStyle = "#334155", e.fill(), e.strokeStyle = r, e.lineWidth = 2, e.stroke();
      for (let a = 0; a < 6; a++) {
        const n = a * Math.PI / 3;
        e.beginPath(), e.moveTo(Math.cos(n) * 8, Math.sin(n) * 8), e.lineTo(Math.cos(n) * 23, Math.sin(n) * 23), e.strokeStyle = "#94a3b8", e.lineWidth = 2, e.stroke();
      }
      e.beginPath(), e.arc(0, 0, 16, -1.2, 0.8), e.strokeStyle = i, e.lineWidth = 2, e.stroke(), e.restore();
    }
  },
  // 9. AIR_PUCK
  {
    name: "air_puck",
    aliases: ["hockey_puck", "frictionless_disk"],
    description: "Frictionless air hockey puck with velocity vector and cushion bumper.",
    defaultBounds: { minX: -30, minY: -25, maxX: 35, maxY: 25 },
    defaultColor: "#ef4444",
    defaultSecondaryColor: "#38bdf8",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.ellipse(0, 4, 18, 10, 0, 0, Math.PI * 2), e.fillStyle = r, e.fill(), e.strokeStyle = "#ffffff", e.lineWidth = 1.5, e.stroke(), e.beginPath(), e.arc(0, 0, 6, 0, Math.PI * 2), e.fillStyle = "#b91c1c", e.fill(), e.beginPath(), e.moveTo(18, 0), e.lineTo(34, 0), e.strokeStyle = i, e.lineWidth = 2.5, e.stroke(), e.beginPath(), e.moveTo(30, -4), e.lineTo(36, 0), e.lineTo(30, 4), e.fillStyle = i, e.fill(), e.restore();
    }
  },
  // 10. CONICAL_PENDULUM
  {
    name: "conical_pendulum",
    aliases: ["circular_pendulum", "centripetal_pendulum"],
    description: "Conical pendulum swinging along horizontal circular trajectory with centripetal tension.",
    defaultBounds: { minX: -30, minY: -35, maxX: 30, maxY: 25 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#fbbf24",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.arc(0, -28, 3, 0, Math.PI * 2), e.fillStyle = "#ffffff", e.fill(), e.beginPath(), e.ellipse(0, 14, 22, 7, 0, 0, Math.PI * 2), e.strokeStyle = "rgba(148, 163, 184, 0.4)", e.lineWidth = 1.5, e.setLineDash([3, 3]), e.stroke(), e.setLineDash([]), e.beginPath(), e.moveTo(0, -28), e.lineTo(18, 14), e.strokeStyle = r, e.lineWidth = 1.5, e.stroke(), e.beginPath(), e.arc(18, 14, 6, 0, Math.PI * 2), e.fillStyle = i, e.fill(), e.restore();
    }
  },
  // 11. DOUBLE_PENDULUM
  {
    name: "double_pendulum",
    aliases: ["chaotic_pendulum", "two_link_pendulum"],
    description: "Two-link jointed chaotic double pendulum with two articulated bobs.",
    defaultBounds: { minX: -25, minY: -35, maxX: 35, maxY: 35 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#ec4899",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.arc(0, -28, 3, 0, Math.PI * 2), e.fillStyle = "#ffffff", e.fill(), e.beginPath(), e.moveTo(0, -28), e.lineTo(14, -6), e.strokeStyle = r, e.lineWidth = 2, e.stroke(), e.beginPath(), e.arc(14, -6, 5, 0, Math.PI * 2), e.fillStyle = r, e.fill(), e.beginPath(), e.moveTo(14, -6), e.lineTo(26, 22), e.strokeStyle = i, e.lineWidth = 2, e.stroke(), e.beginPath(), e.arc(26, 22, 6, 0, Math.PI * 2), e.fillStyle = i, e.fill(), e.restore();
    }
  },
  // 12. CENTRIFUGAL_GOVERNOR
  {
    name: "centrifugal_governor",
    aliases: ["watt_governor", "flyball_governor"],
    description: "Rotational speed centrifugal governor with articulated flyballs and central collar.",
    defaultBounds: { minX: -30, minY: -30, maxX: 30, maxY: 30 },
    defaultColor: "#94a3b8",
    defaultSecondaryColor: "#38bdf8",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(0, -28), e.lineTo(0, 28), e.strokeStyle = r, e.lineWidth = 3, e.stroke(), e.beginPath(), e.moveTo(0, -20), e.lineTo(-20, 0), e.lineTo(0, 16), e.strokeStyle = i, e.lineWidth = 1.8, e.stroke(), e.beginPath(), e.arc(-20, 0, 5, 0, Math.PI * 2), e.fillStyle = i, e.fill(), e.beginPath(), e.moveTo(0, -20), e.lineTo(20, 0), e.lineTo(0, 16), e.strokeStyle = i, e.lineWidth = 1.8, e.stroke(), e.beginPath(), e.arc(20, 0, 5, 0, Math.PI * 2), e.fillStyle = i, e.fill(), e.restore();
    }
  },
  // 13. CANNON
  {
    name: "cannon",
    aliases: ["artillery_barrel", "projectile_launcher"],
    description: "Angled artillery barrel with wheels for projectile kinematics trajectory demonstrations.",
    defaultBounds: { minX: -30, minY: -25, maxX: 30, maxY: 25 },
    defaultColor: "#475569",
    defaultSecondaryColor: "#38bdf8",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.arc(-6, 12, 10, 0, Math.PI * 2), e.fillStyle = "#1e293b", e.fill(), e.strokeStyle = "#94a3b8", e.lineWidth = 2, e.stroke(), e.save(), e.translate(-6, 6), e.rotate(-0.55), e.beginPath(), e.rect(-6, -7, 34, 14), e.fillStyle = r, e.fill(), e.strokeStyle = i, e.lineWidth = 1.5, e.stroke(), e.beginPath(), e.rect(26, -9, 4, 18), e.fillStyle = "#64748b", e.fill(), e.restore(), e.restore();
    }
  },
  // 14. DYNAMOMETER
  {
    name: "dynamometer",
    aliases: ["spring_scale", "force_meter", "newton_meter"],
    description: "Cylindrical spring dynamometer with calibrated newton scale and bottom load hook.",
    defaultBounds: { minX: -15, minY: -35, maxX: 15, maxY: 35 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#fbbf24",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.arc(0, -28, 4, 0, Math.PI * 2), e.strokeStyle = "#94a3b8", e.lineWidth = 2, e.stroke(), e.beginPath(), e.rect(-8, -22, 16, 42), e.fillStyle = "rgba(15, 23, 42, 0.8)", e.fill(), e.strokeStyle = r, e.lineWidth = 1.5, e.stroke(), e.beginPath(), e.moveTo(0, -18);
      for (let a = -15; a <= 8; a += 4)
        e.lineTo(a % 8 === 0 ? 4 : -4, a);
      e.lineTo(0, 12), e.strokeStyle = i, e.lineWidth = 1.5, e.stroke(), e.beginPath(), e.arc(0, 26, 5, 0, Math.PI), e.strokeStyle = "#cbd5e1", e.lineWidth = 2, e.stroke(), e.restore();
    }
  },
  // 15. BALLISTIC_PENDULUM
  {
    name: "ballistic_pendulum",
    aliases: ["bullet_block", "momentum_pendulum"],
    description: "Suspended wooden block for measuring bullet speed via inelastic collision recoil height.",
    defaultBounds: { minX: -30, minY: -35, maxX: 30, maxY: 30 },
    defaultColor: "#d97706",
    defaultSecondaryColor: "#ef4444",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(-20, -28), e.lineTo(20, -28), e.strokeStyle = "#64748b", e.lineWidth = 2, e.stroke(), e.beginPath(), e.moveTo(-10, -28), e.lineTo(-10, 6), e.moveTo(10, -28), e.lineTo(10, 6), e.strokeStyle = "#94a3b8", e.lineWidth = 1.2, e.stroke(), e.beginPath(), e.rect(-14, 6, 28, 16), e.fillStyle = r, e.fill(), e.strokeStyle = "#ffffff", e.lineWidth = 1, e.stroke(), e.beginPath(), e.rect(-28, 12, 8, 4), e.fillStyle = i, e.fill(), e.restore();
    }
  },
  // 16. GYROSCOPE
  {
    name: "gyroscope",
    aliases: ["gimbal_gyro", "precession_rotor"],
    description: "Precision spinning rotor flywheel on gimbal ring with needle pivot support.",
    defaultBounds: { minX: -25, minY: -30, maxX: 25, maxY: 30 },
    defaultColor: "#fbbf24",
    defaultSecondaryColor: "#38bdf8",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.ellipse(0, 0, 22, 22, 0, 0, Math.PI * 2), e.strokeStyle = i, e.lineWidth = 2, e.stroke(), e.beginPath(), e.ellipse(0, 0, 18, 6, 0, 0, Math.PI * 2), e.fillStyle = r, e.fill(), e.strokeStyle = "#ffffff", e.lineWidth = 1, e.stroke(), e.beginPath(), e.moveTo(0, -26), e.lineTo(0, 26), e.strokeStyle = "#cbd5e1", e.lineWidth = 2.5, e.stroke(), e.beginPath(), e.moveTo(0, 26), e.lineTo(-12, 29), e.lineTo(12, 29), e.closePath(), e.fillStyle = "#475569", e.fill(), e.restore();
    }
  }
], Zo = [
  // 1. SUN_STAR
  {
    name: "sun_star",
    aliases: ["star_core", "solar_sphere"],
    description: "Blazing stellar sun with glowing photosphere core and radial coronal flare rays.",
    defaultBounds: { minX: -35, minY: -35, maxX: 35, maxY: 35 },
    defaultColor: "#f59e0b",
    defaultSecondaryColor: "#fef08a",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save();
      for (let a = 0; a < 12; a++) {
        const n = a * Math.PI / 6, o = a % 2 === 0 ? 30 : 24;
        e.beginPath(), e.moveTo(Math.cos(n) * 16, Math.sin(n) * 16), e.lineTo(Math.cos(n) * o, Math.sin(n) * o), e.strokeStyle = r, e.lineWidth = 2, e.stroke();
      }
      e.beginPath(), e.arc(0, 0, 16, 0, Math.PI * 2), e.fillStyle = r, e.fill(), e.beginPath(), e.arc(0, 0, 10, 0, Math.PI * 2), e.fillStyle = i, e.fill(), e.restore();
    }
  },
  // 2. ROCKY_PLANET
  {
    name: "rocky_planet",
    aliases: ["terrestrial_planet", "earth_globe"],
    description: "Terrestrial rocky planet with continent landmasses and atmospheric limb glow.",
    defaultBounds: { minX: -25, minY: -25, maxX: 25, maxY: 25 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#10b981",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.arc(0, 0, 20, 0, Math.PI * 2), e.fillStyle = r, e.fill(), e.beginPath(), e.arc(-5, -4, 9, 0.4, Math.PI * 1.5), e.fillStyle = i, e.fill(), e.beginPath(), e.arc(8, 8, 6, 0, Math.PI * 2), e.fillStyle = i, e.fill(), e.beginPath(), e.arc(0, 0, 21, 0, Math.PI * 2), e.strokeStyle = "rgba(255, 255, 255, 0.4)", e.lineWidth = 1.5, e.stroke(), e.restore();
    }
  },
  // 3. GAS_GIANT
  {
    name: "gas_giant",
    aliases: ["saturn_planet", "ringed_planet"],
    description: "Banded giant gas planet encircled by an elliptical planetary ring system.",
    defaultBounds: { minX: -38, minY: -25, maxX: 38, maxY: 25 },
    defaultColor: "#fbbf24",
    defaultSecondaryColor: "#f97316",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.save(), e.beginPath(), e.ellipse(0, 0, 36, 10, -0.3, Math.PI, 0), e.strokeStyle = "rgba(251, 191, 36, 0.6)", e.lineWidth = 3, e.stroke(), e.restore(), e.beginPath(), e.arc(0, 0, 16, 0, Math.PI * 2), e.fillStyle = r, e.fill(), e.beginPath(), e.rect(-15, -4, 30, 4), e.fillStyle = i, e.fill(), e.beginPath(), e.rect(-14, 4, 28, 3), e.fillStyle = i, e.fill(), e.beginPath(), e.ellipse(0, 0, 36, 10, -0.3, 0, Math.PI), e.strokeStyle = "rgba(251, 191, 36, 0.9)", e.lineWidth = 3.5, e.stroke(), e.restore();
    }
  },
  // 4. MOON_CRATER
  {
    name: "moon_crater",
    aliases: ["lunar_crescent", "cratered_moon"],
    description: "Crescent moon surface peppered with circular meteorite impact craters.",
    defaultBounds: { minX: -25, minY: -25, maxX: 25, maxY: 25 },
    defaultColor: "#e2e8f0",
    defaultSecondaryColor: "#94a3b8",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.arc(0, 0, 20, 0, Math.PI * 2), e.fillStyle = r, e.fill(), [
        { x: -6, y: -6, r: 4.5 },
        { x: 5, y: 7, r: 3.5 },
        { x: 8, y: -8, r: 2.5 },
        { x: -4, y: 8, r: 3 }
      ].forEach((n) => {
        e.beginPath(), e.arc(n.x, n.y, n.r, 0, Math.PI * 2), e.fillStyle = i, e.fill(), e.strokeStyle = "#64748b", e.lineWidth = 1, e.stroke();
      }), e.restore();
    }
  },
  // 5. ORBIT_ELLIPSE
  {
    name: "orbit_ellipse",
    aliases: ["kepler_orbit", "planetary_orbit"],
    description: "Keplerian elliptical orbit with primary focal star and orbiting planet.",
    defaultBounds: { minX: -40, minY: -25, maxX: 40, maxY: 25 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#fbbf24",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.ellipse(4, 0, 32, 18, 0, 0, Math.PI * 2), e.strokeStyle = r, e.lineWidth = 1.8, e.setLineDash([4, 3]), e.stroke(), e.setLineDash([]), e.beginPath(), e.arc(-12, 0, 7, 0, Math.PI * 2), e.fillStyle = i, e.fill(), e.beginPath(), e.arc(36, 0, 4, 0, Math.PI * 2), e.fillStyle = "#38bdf8", e.fill(), e.restore();
    }
  },
  // 6. SATELLITE_DISH
  {
    name: "satellite_dish",
    aliases: ["parabolic_antenna", "deep_space_dish"],
    description: "Parabolic communications reflector dish focused toward satellite signals.",
    defaultBounds: { minX: -25, minY: -30, maxX: 25, maxY: 30 },
    defaultColor: "#94a3b8",
    defaultSecondaryColor: "#38bdf8",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(-16, 24), e.lineTo(0, 10), e.lineTo(16, 24), e.strokeStyle = "#475569", e.lineWidth = 2.5, e.stroke(), e.beginPath(), e.ellipse(0, 2, 22, 10, -0.4, Math.PI * 0.1, Math.PI * 1.1), e.strokeStyle = r, e.lineWidth = 3, e.stroke(), e.beginPath(), e.moveTo(0, 2), e.lineTo(-8, -14), e.strokeStyle = i, e.lineWidth = 1.5, e.stroke(), e.beginPath(), e.arc(-8, -14, 3, 0, Math.PI * 2), e.fillStyle = i, e.fill(), e.restore();
    }
  },
  // 7. SPACE_TELESCOPE
  {
    name: "space_telescope",
    aliases: ["orbital_observatory", "jwst_hubble"],
    description: "Orbital space observatory tube with wide solar array wings and sunshield.",
    defaultBounds: { minX: -40, minY: -25, maxX: 40, maxY: 25 },
    defaultColor: "#cbd5e1",
    defaultSecondaryColor: "#38bdf8",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.rect(-10, -8, 20, 16), e.fillStyle = r, e.fill(), e.strokeStyle = "#64748b", e.lineWidth = 1.5, e.stroke(), e.beginPath(), e.arc(10, 0, 8, -Math.PI / 2, Math.PI / 2), e.fillStyle = "#0f172a", e.fill(), [[-36, -6, 24, 12], [12, -6, 24, 12]].forEach(([a, n, o, s]) => {
        e.beginPath(), e.rect(a, n, o, s), e.fillStyle = "rgba(56, 189, 248, 0.35)", e.fill(), e.strokeStyle = i, e.lineWidth = 1.5, e.stroke(), e.beginPath(), e.moveTo(a + o / 2, n), e.lineTo(a + o / 2, n + s), e.stroke();
      }), e.restore();
    }
  },
  // 8. LUNAR_LANDER
  {
    name: "lunar_lander",
    aliases: ["apollo_lem", "moon_lander"],
    description: "Apollo lunar module descent stage with landing pads and ascent cabin.",
    defaultBounds: { minX: -30, minY: -30, maxX: 30, maxY: 25 },
    defaultColor: "#fbbf24",
    defaultSecondaryColor: "#94a3b8",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.rect(-14, -6, 28, 14), e.fillStyle = r, e.fill(), e.strokeStyle = "#d97706", e.lineWidth = 1.5, e.stroke(), e.beginPath(), e.arc(0, -12, 10, Math.PI, 0), e.fillStyle = i, e.fill(), e.beginPath(), e.moveTo(-12, 8), e.lineTo(-24, 22), e.moveTo(12, 8), e.lineTo(24, 22), e.strokeStyle = "#cbd5e1", e.lineWidth = 2, e.stroke(), e.beginPath(), e.moveTo(-28, 22), e.lineTo(-20, 22), e.moveTo(20, 22), e.lineTo(28, 22), e.strokeStyle = "#ffffff", e.lineWidth = 3, e.stroke(), e.restore();
    }
  },
  // 9. COMET
  {
    name: "comet",
    aliases: ["dirty_snowball", "comet_tail"],
    description: "Streaking icy comet with luminous dust coma and sweeping glowing ion tail.",
    defaultBounds: { minX: -35, minY: -20, maxX: 35, maxY: 20 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#ffffff",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(12, -4), e.lineTo(-32, -14), e.lineTo(-24, 0), e.lineTo(-32, 14), e.lineTo(12, 4), e.closePath(), e.fillStyle = "rgba(56, 189, 248, 0.25)", e.fill(), e.beginPath(), e.arc(14, 0, 8, 0, Math.PI * 2), e.fillStyle = r, e.fill(), e.beginPath(), e.arc(16, 0, 4, 0, Math.PI * 2), e.fillStyle = i, e.fill(), e.restore();
    }
  },
  // 10. BLACK_HOLE
  {
    name: "black_hole",
    aliases: ["singularity", "event_horizon", "schwarzschild"],
    description: "Relativistic Schwarzschild event horizon warped inside a glowing accretion disk.",
    defaultBounds: { minX: -35, minY: -25, maxX: 35, maxY: 25 },
    defaultColor: "#f97316",
    defaultSecondaryColor: "#000000",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.ellipse(0, 0, 32, 12, -0.2, 0, Math.PI * 2), e.strokeStyle = r, e.lineWidth = 4, e.stroke(), e.beginPath(), e.arc(0, 0, 14, 0, Math.PI * 2), e.fillStyle = i, e.fill(), e.strokeStyle = "#ffffff", e.lineWidth = 1, e.stroke(), e.beginPath(), e.arc(0, 0, 15, 0, Math.PI * 2), e.strokeStyle = "#fef08a", e.lineWidth = 1.5, e.stroke(), e.restore();
    }
  },
  // 11. SPACE_STATION
  {
    name: "space_station",
    aliases: ["iss_module", "orbital_habitat"],
    description: "Modular space station featuring pressurized nodes and four flanking solar arrays.",
    defaultBounds: { minX: -38, minY: -25, maxX: 38, maxY: 25 },
    defaultColor: "#cbd5e1",
    defaultSecondaryColor: "#38bdf8",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(-34, 0), e.lineTo(34, 0), e.strokeStyle = "#94a3b8", e.lineWidth = 2.5, e.stroke(), e.beginPath(), e.rect(-6, -12, 12, 24), e.fillStyle = r, e.fill(), e.strokeStyle = "#475569", e.lineWidth = 1.5, e.stroke(), [[-32, -14], [-32, 4], [22, -14], [22, 4]].forEach(([a, n]) => {
        e.beginPath(), e.rect(a, n, 10, 10), e.fillStyle = "rgba(56, 189, 248, 0.4)", e.fill(), e.strokeStyle = i, e.lineWidth = 1, e.stroke();
      }), e.restore();
    }
  },
  // 12. RADIO_TELESCOPE
  {
    name: "radio_telescope",
    aliases: ["dish_array", "vla_antenna"],
    description: "Steerable parabolic radio astronomy antenna on azimuth-elevation turntable mount.",
    defaultBounds: { minX: -28, minY: -30, maxX: 28, maxY: 30 },
    defaultColor: "#cbd5e1",
    defaultSecondaryColor: "#38bdf8",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.rect(-5, 8, 10, 18), e.fillStyle = "#475569", e.fill(), e.beginPath(), e.moveTo(-15, 26), e.lineTo(15, 26), e.strokeStyle = "#334155", e.lineWidth = 3, e.stroke(), e.beginPath(), e.ellipse(0, 0, 24, 12, 0, Math.PI, 0), e.strokeStyle = r, e.lineWidth = 3, e.stroke(), e.beginPath(), e.moveTo(-16, 0), e.lineTo(0, -18), e.lineTo(16, 0), e.strokeStyle = i, e.lineWidth = 1.2, e.stroke(), e.beginPath(), e.arc(0, -18, 3, 0, Math.PI * 2), e.fillStyle = i, e.fill(), e.restore();
    }
  },
  // 13. SOLAR_FLARE
  {
    name: "solar_flare",
    aliases: ["coronal_mass_ejection", "prominence_loop"],
    description: "Magnetic coronal prominence loop erupting plasma from stellar limb.",
    defaultBounds: { minX: -30, minY: -30, maxX: 30, maxY: 25 },
    defaultColor: "#ef4444",
    defaultSecondaryColor: "#fbbf24",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.arc(0, 30, 26, Math.PI, 0), e.fillStyle = i, e.fill(), e.beginPath(), e.moveTo(-12, 6), e.bezierCurveTo(-18, -25, 18, -25, 12, 6), e.strokeStyle = r, e.lineWidth = 4.5, e.stroke(), e.beginPath(), e.moveTo(-10, 6), e.bezierCurveTo(-14, -20, 14, -20, 10, 6), e.strokeStyle = "#fef08a", e.lineWidth = 2, e.stroke(), e.restore();
    }
  },
  // 14. ASTEROID
  {
    name: "asteroid",
    aliases: ["meteoroid", "space_rock"],
    description: "Tumbling irregular low-gravity asteroid boulder with impact pits.",
    defaultBounds: { minX: -25, minY: -25, maxX: 25, maxY: 25 },
    defaultColor: "#64748b",
    defaultSecondaryColor: "#475569",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(-18, -8), e.lineTo(-12, -18), e.lineTo(8, -19), e.lineTo(19, -9), e.lineTo(21, 6), e.lineTo(10, 18), e.lineTo(-8, 19), e.lineTo(-20, 8), e.closePath(), e.fillStyle = r, e.fill(), e.strokeStyle = "#94a3b8", e.lineWidth = 1.5, e.stroke(), [[-6, -4, 3], [6, 4, 4], [-2, 8, 2]].forEach(([a, n, o]) => {
        e.beginPath(), e.arc(a, n, o, 0, Math.PI * 2), e.fillStyle = i, e.fill();
      }), e.restore();
    }
  }
], Jo = [
  // 1. WATER_WAVE
  {
    name: "water_wave",
    aliases: ["ocean_swell", "fluid_wave"],
    description: "Sinusoidal water surface wave with transparent depth gradient and floating crest highlights.",
    defaultBounds: { minX: -40, minY: -25, maxX: 40, maxY: 25 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#0284c7",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(-36, 20);
      for (let a = -36; a <= 36; a += 2) {
        const n = Math.sin(a / 36 * Math.PI * 2) * 8;
        e.lineTo(a, n);
      }
      e.lineTo(36, 20), e.closePath(), e.fillStyle = "rgba(14, 165, 233, 0.25)", e.fill(), e.beginPath();
      for (let a = -36; a <= 36; a += 2) {
        const n = Math.sin(a / 36 * Math.PI * 2) * 8;
        a === -36 ? e.moveTo(a, n) : e.lineTo(a, n);
      }
      e.strokeStyle = r, e.lineWidth = 2.5, e.stroke(), e.restore();
    }
  },
  // 2. SINE_WAVE
  {
    name: "sine_wave",
    aliases: ["harmonic_wave", "sine_function"],
    description: "Pure harmonic mathematical sine curve showing crests, troughs, and baseline.",
    defaultBounds: { minX: -40, minY: -25, maxX: 40, maxY: 25 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#64748b",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(-36, 0), e.lineTo(36, 0), e.strokeStyle = i, e.lineWidth = 1, e.setLineDash([3, 3]), e.stroke(), e.setLineDash([]), e.beginPath();
      for (let a = -36; a <= 36; a += 2) {
        const n = Math.sin(a / 36 * Math.PI * 3) * 16;
        a === -36 ? e.moveTo(a, n) : e.lineTo(a, n);
      }
      e.strokeStyle = r, e.lineWidth = 2.5, e.stroke(), e.restore();
    }
  },
  // 3. STANDING_WAVE
  {
    name: "standing_wave",
    aliases: ["nodes_antinodes", "resonant_mode"],
    description: "Standing wave envelope with stationary nodes and oscillating antinode loops.",
    defaultBounds: { minX: -40, minY: -25, maxX: 40, maxY: 25 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#fbbf24",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath();
      for (let a = -36; a <= 36; a += 2) {
        const n = Math.sin(a / 36 * Math.PI * 2) * 16;
        a === -36 ? e.moveTo(a, n) : e.lineTo(a, n);
      }
      e.strokeStyle = r, e.lineWidth = 2, e.stroke(), e.beginPath();
      for (let a = -36; a <= 36; a += 2) {
        const n = -Math.sin(a / 36 * Math.PI * 2) * 16;
        a === -36 ? e.moveTo(a, n) : e.lineTo(a, n);
      }
      e.strokeStyle = r, e.lineWidth = 2, e.stroke(), [-36, 0, 36].forEach((a) => {
        e.beginPath(), e.arc(a, 0, 3.5, 0, Math.PI * 2), e.fillStyle = i, e.fill();
      }), e.restore();
    }
  },
  // 4. CIRCULAR_RIPPLE
  {
    name: "circular_ripple",
    aliases: ["huygens_wavefront", "water_droplet_rings"],
    description: "Concentric circular wavefront ripples emanating outward from central disturbance.",
    defaultBounds: { minX: -30, minY: -30, maxX: 30, maxY: 30 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#0ea5e9",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), [8, 16, 25].forEach((a, n) => {
        e.beginPath(), e.arc(0, 0, a, 0, Math.PI * 2), e.strokeStyle = r, e.globalAlpha = 1 - n * 0.3, e.lineWidth = 2, e.stroke();
      }), e.globalAlpha = 1, e.beginPath(), e.arc(0, 0, 3, 0, Math.PI * 2), e.fillStyle = i, e.fill(), e.restore();
    }
  },
  // 5. CONVEX_LENS
  {
    name: "convex_lens",
    aliases: ["converging_lens", "biconvex_lens"],
    description: "Biconvex optical converging glass lens with refraction center axis.",
    defaultBounds: { minX: -16, minY: -32, maxX: 16, maxY: 32 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#e0f2fe",
    draw: (e, t) => {
      const { color: r, secondaryColor: i, wireframe: a } = t;
      e.save(), e.beginPath(), e.moveTo(0, -28), e.quadraticCurveTo(14, 0, 0, 28), e.quadraticCurveTo(-14, 0, 0, -28), e.closePath(), a ? (e.strokeStyle = r, e.stroke()) : (e.fillStyle = "rgba(56, 189, 248, 0.25)", e.fill(), e.strokeStyle = r, e.lineWidth = 2, e.stroke()), e.beginPath(), e.moveTo(-16, 0), e.lineTo(16, 0), e.strokeStyle = "rgba(255, 255, 255, 0.4)", e.lineWidth = 1, e.setLineDash([2, 2]), e.stroke(), e.restore();
    }
  },
  // 6. CONCAVE_LENS
  {
    name: "concave_lens",
    aliases: ["diverging_lens", "biconcave_lens"],
    description: "Biconcave optical diverging glass lens narrower at center than edges.",
    defaultBounds: { minX: -16, minY: -32, maxX: 16, maxY: 32 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#e0f2fe",
    draw: (e, t) => {
      const { color: r, secondaryColor: i, wireframe: a } = t;
      e.save(), e.beginPath(), e.moveTo(-12, -28), e.lineTo(12, -28), e.quadraticCurveTo(4, 0, 12, 28), e.lineTo(-12, 28), e.quadraticCurveTo(-4, 0, -12, -28), e.closePath(), a ? (e.strokeStyle = r, e.stroke()) : (e.fillStyle = "rgba(56, 189, 248, 0.25)", e.fill(), e.strokeStyle = r, e.lineWidth = 2, e.stroke()), e.restore();
    }
  },
  // 7. PLANE_MIRROR
  {
    name: "plane_mirror",
    aliases: ["flat_mirror", "reflector"],
    description: "Flat front-surface optical mirror with rear diagonal hatching.",
    defaultBounds: { minX: -10, minY: -32, maxX: 15, maxY: 32 },
    defaultColor: "#cbd5e1",
    defaultSecondaryColor: "#64748b",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(0, -28), e.lineTo(0, 28), e.strokeStyle = "#ffffff", e.lineWidth = 3, e.stroke(), e.strokeStyle = i, e.lineWidth = 1.2;
      for (let a = -24; a <= 24; a += 8)
        e.beginPath(), e.moveTo(0, a), e.lineTo(8, a + 6), e.stroke();
      e.restore();
    }
  },
  // 8. CONCAVE_MIRROR
  {
    name: "concave_mirror",
    aliases: ["converging_mirror", "parabolic_mirror"],
    description: "Curved converging concave spherical reflector focusing rays to real focal point.",
    defaultBounds: { minX: -15, minY: -32, maxX: 15, maxY: 32 },
    defaultColor: "#cbd5e1",
    defaultSecondaryColor: "#64748b",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.arc(15, 0, 32, Math.PI * 0.75, Math.PI * 1.25), e.strokeStyle = "#ffffff", e.lineWidth = 3, e.stroke(), e.strokeStyle = i, e.lineWidth = 1;
      for (let a = Math.PI * 0.78; a <= Math.PI * 1.22; a += 0.1) {
        const n = 15 + Math.cos(a) * 32, o = Math.sin(a) * 32;
        e.beginPath(), e.moveTo(n, o), e.lineTo(n - 5, o - 3), e.stroke();
      }
      e.restore();
    }
  },
  // 9. CONVEX_MIRROR
  {
    name: "convex_mirror",
    aliases: ["diverging_mirror", "security_mirror"],
    description: "Curved diverging convex spherical reflector with virtual focus behind mirror.",
    defaultBounds: { minX: -15, minY: -32, maxX: 15, maxY: 32 },
    defaultColor: "#cbd5e1",
    defaultSecondaryColor: "#64748b",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.arc(-15, 0, 32, -Math.PI * 0.25, Math.PI * 0.25), e.strokeStyle = "#ffffff", e.lineWidth = 3, e.stroke(), e.strokeStyle = i, e.lineWidth = 1;
      for (let a = -Math.PI * 0.22; a <= Math.PI * 0.22; a += 0.1) {
        const n = -15 + Math.cos(a) * 32, o = Math.sin(a) * 32;
        e.beginPath(), e.moveTo(n, o), e.lineTo(n - 5, o + 3), e.stroke();
      }
      e.restore();
    }
  },
  // 10. OPTICAL_PRISM
  {
    name: "optical_prism",
    aliases: ["dispersion_prism", "triangular_prism"],
    description: "Equilateral glass prism displaying chromatic dispersion from white light into spectrum.",
    defaultBounds: { minX: -30, minY: -25, maxX: 30, maxY: 25 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#ef4444",
    draw: (e, t) => {
      const { color: r, secondaryColor: i, wireframe: a } = t;
      e.save(), e.beginPath(), e.moveTo(0, -22), e.lineTo(24, 20), e.lineTo(-24, 20), e.closePath(), a ? (e.strokeStyle = r, e.stroke()) : (e.fillStyle = "rgba(56, 189, 248, 0.2)", e.fill(), e.strokeStyle = r, e.lineWidth = 2, e.stroke()), e.beginPath(), e.moveTo(-32, 4), e.lineTo(-12, 0), e.strokeStyle = "#ffffff", e.lineWidth = 2, e.stroke(), ["#ef4444", "#f59e0b", "#22c55e", "#38bdf8", "#a855f7"].forEach((o, s) => {
        e.beginPath(), e.moveTo(12, -2 + s * 2), e.lineTo(32, 6 + s * 3), e.strokeStyle = o, e.lineWidth = 1.5, e.stroke();
      }), e.restore();
    }
  },
  // 11. BEAM_SPLITTER
  {
    name: "beam_splitter",
    aliases: ["semi_transparent_mirror", "cube_splitter"],
    description: "Optical cube beam splitter dividing incoming ray into transmitted and reflected paths.",
    defaultBounds: { minX: -25, minY: -25, maxX: 25, maxY: 25 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#fbbf24",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.rect(-16, -16, 32, 32), e.fillStyle = "rgba(56, 189, 248, 0.15)", e.fill(), e.strokeStyle = r, e.lineWidth = 2, e.stroke(), e.beginPath(), e.moveTo(-16, 16), e.lineTo(16, -16), e.strokeStyle = i, e.lineWidth = 2, e.stroke(), e.beginPath(), e.moveTo(-28, 0), e.lineTo(0, 0), e.strokeStyle = "#ef4444", e.lineWidth = 2, e.stroke(), e.beginPath(), e.moveTo(0, 0), e.lineTo(26, 0), e.strokeStyle = "rgba(239, 68, 68, 0.6)", e.lineWidth = 1.5, e.stroke(), e.beginPath(), e.moveTo(0, 0), e.lineTo(0, -26), e.strokeStyle = "rgba(239, 68, 68, 0.6)", e.lineWidth = 1.5, e.stroke(), e.restore();
    }
  },
  // 12. LASER_DIODE
  {
    name: "laser_diode",
    aliases: ["laser_pointer", "coherent_source"],
    description: "Collimated laser module emitting high-intensity coherent monochromatic beam.",
    defaultBounds: { minX: -30, minY: -15, maxX: 35, maxY: 15 },
    defaultColor: "#ef4444",
    defaultSecondaryColor: "#64748b",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.rect(-26, -8, 26, 16), e.fillStyle = i, e.fill(), e.strokeStyle = "#94a3b8", e.lineWidth = 1.5, e.stroke(), e.beginPath(), e.rect(0, -5, 6, 10), e.fillStyle = "#1e293b", e.fill(), e.beginPath(), e.moveTo(6, 0), e.lineTo(34, 0), e.strokeStyle = r, e.lineWidth = 3, e.stroke(), e.beginPath(), e.moveTo(6, 0), e.lineTo(34, 0), e.strokeStyle = "#ffffff", e.lineWidth = 1, e.stroke(), e.restore();
    }
  },
  // 13. DIFFRACTION_SLIT
  {
    name: "diffraction_slit",
    aliases: ["double_slit", "young_slits", "aperture_mask"],
    description: "Aperture barrier mask with twin slits generating interference pattern.",
    defaultBounds: { minX: -25, minY: -30, maxX: 25, maxY: 30 },
    defaultColor: "#64748b",
    defaultSecondaryColor: "#38bdf8",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.fillStyle = r, e.fillRect(-2, -26, 4, 18), e.fillRect(-2, -4, 4, 8), e.fillRect(-2, 8, 4, 18), [-6, 6].forEach((a) => {
        [8, 16].forEach((n) => {
          e.beginPath(), e.arc(2, a, n, -Math.PI / 3, Math.PI / 3), e.strokeStyle = i, e.lineWidth = 1.2, e.stroke();
        });
      }), e.restore();
    }
  },
  // 14. POLARIZER
  {
    name: "polarizer",
    aliases: ["polaroid_filter", "transmission_axis"],
    description: "Linear polarizing optical filter plate with parallel transmission grid axis.",
    defaultBounds: { minX: -25, minY: -30, maxX: 25, maxY: 30 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#94a3b8",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.arc(0, 0, 24, 0, Math.PI * 2), e.fillStyle = "rgba(15, 23, 42, 0.6)", e.fill(), e.strokeStyle = i, e.lineWidth = 2.5, e.stroke(), e.strokeStyle = r, e.lineWidth = 1.5;
      for (let a = -16; a <= 16; a += 6) {
        const n = Math.sqrt(Math.max(0, 400 - a * a));
        e.beginPath(), e.moveTo(a, -n), e.lineTo(a, n), e.stroke();
      }
      e.restore();
    }
  },
  // 15. FIBER_OPTIC
  {
    name: "fiber_optic",
    aliases: ["light_pipe", "total_internal_reflection", "tir"],
    description: "Curving dielectric optical fiber demonstrating total internal reflection along core.",
    defaultBounds: { minX: -35, minY: -25, maxX: 35, maxY: 25 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#ef4444",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(-32, -10), e.bezierCurveTo(-10, -20, 10, 0, 32, -10), e.moveTo(-32, 10), e.bezierCurveTo(-10, 0, 10, 20, 32, 10), e.strokeStyle = r, e.lineWidth = 2, e.stroke(), e.beginPath(), e.moveTo(-30, 0), e.lineTo(-20, -12), e.lineTo(-4, 6), e.lineTo(12, -8), e.lineTo(26, 8), e.lineTo(32, 0), e.strokeStyle = i, e.lineWidth = 2, e.stroke(), e.restore();
    }
  },
  // 16. INTERFEROMETER
  {
    name: "interferometer",
    aliases: ["michelson_interferometer", "fringe_detector"],
    description: "Michelson optical interferometer layout with beam splitter, two orthogonal mirrors, and detector.",
    defaultBounds: { minX: -30, minY: -30, maxX: 30, maxY: 30 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#ef4444",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.rect(-8, -8, 16, 16), e.fillStyle = "rgba(56, 189, 248, 0.2)", e.fill(), e.strokeStyle = r, e.lineWidth = 1.5, e.stroke(), e.beginPath(), e.moveTo(-8, 8), e.lineTo(8, -8), e.stroke(), e.beginPath(), e.moveTo(-12, -26), e.lineTo(12, -26), e.strokeStyle = "#ffffff", e.lineWidth = 2.5, e.stroke(), e.beginPath(), e.moveTo(26, -12), e.lineTo(26, 12), e.stroke(), e.beginPath(), e.rect(-8, 22, 16, 6), e.fillStyle = "#64748b", e.fill(), e.beginPath(), e.moveTo(-28, 0), e.lineTo(0, 0), e.moveTo(0, 0), e.lineTo(0, -26), e.moveTo(0, 0), e.lineTo(26, 0), e.moveTo(0, 0), e.lineTo(0, 22), e.strokeStyle = i, e.lineWidth = 1.5, e.stroke(), e.restore();
    }
  }
], Qo = [
  // 1. RESISTOR
  {
    name: "resistor",
    aliases: ["resistor_symbol", "circuit_resistor"],
    description: "Standard zigzag electronic schematic resistor with lead terminals.",
    defaultBounds: { minX: -30, minY: -15, maxX: 30, maxY: 15 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#94a3b8",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(-28, 0), e.lineTo(-16, 0), e.lineTo(-12, -8), e.lineTo(-6, 8), e.lineTo(0, -8), e.lineTo(6, 8), e.lineTo(12, -8), e.lineTo(16, 0), e.lineTo(28, 0), e.strokeStyle = r, e.lineWidth = 2.5, e.stroke(), e.restore();
    }
  },
  // 2. CAPACITOR
  {
    name: "capacitor",
    aliases: ["parallel_plate_capacitor", "circuit_capacitor"],
    description: "Parallel plate dielectric capacitor schematic with electric charge terminals.",
    defaultBounds: { minX: -25, minY: -20, maxX: 25, maxY: 20 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#64748b",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(-24, 0), e.lineTo(-5, 0), e.moveTo(-5, -16), e.lineTo(-5, 16), e.strokeStyle = r, e.lineWidth = 2.5, e.stroke(), e.beginPath(), e.moveTo(5, -16), e.lineTo(5, 16), e.moveTo(5, 0), e.lineTo(24, 0), e.strokeStyle = r, e.lineWidth = 2.5, e.stroke(), e.restore();
    }
  },
  // 3. INDUCTOR
  {
    name: "inductor",
    aliases: ["choke_coil", "circuit_inductor"],
    description: "Coiled inductor schematic symbol with four magnetic wire loops.",
    defaultBounds: { minX: -30, minY: -15, maxX: 30, maxY: 15 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#94a3b8",
    draw: (e, t) => {
      const { color: r } = t;
      e.save(), e.beginPath(), e.moveTo(-28, 0), e.lineTo(-18, 0), e.strokeStyle = r, e.lineWidth = 2.5, e.stroke();
      for (let i = 0; i < 4; i++) {
        const a = -13.5 + i * 9;
        e.beginPath(), e.arc(a, 0, 4.5, Math.PI, 0), e.strokeStyle = r, e.lineWidth = 2.5, e.stroke();
      }
      e.beginPath(), e.moveTo(18, 0), e.lineTo(28, 0), e.strokeStyle = r, e.lineWidth = 2.5, e.stroke(), e.restore();
    }
  },
  // 4. DC_BATTERY
  {
    name: "dc_battery",
    aliases: ["dc_source", "voltage_cell"],
    description: "Direct current DC voltage cell symbol with long positive and short negative plates.",
    defaultBounds: { minX: -25, minY: -20, maxX: 25, maxY: 20 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#fbbf24",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(-24, 0), e.lineTo(-6, 0), e.moveTo(-6, -8), e.lineTo(-6, 8), e.strokeStyle = r, e.lineWidth = 3.5, e.stroke(), e.beginPath(), e.moveTo(6, -18), e.lineTo(6, 18), e.moveTo(6, 0), e.lineTo(24, 0), e.strokeStyle = r, e.lineWidth = 2, e.stroke(), e.beginPath(), e.moveTo(14, -14), e.lineTo(20, -14), e.moveTo(17, -17), e.lineTo(17, -11), e.strokeStyle = i, e.lineWidth = 1.5, e.stroke(), e.restore();
    }
  },
  // 5. AC_SOURCE
  {
    name: "ac_source",
    aliases: ["alternator_symbol", "ac_voltage"],
    description: "Alternating current AC generator schematic circle containing harmonic wave.",
    defaultBounds: { minX: -25, minY: -20, maxX: 25, maxY: 20 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#cbd5e1",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(-24, 0), e.lineTo(-14, 0), e.moveTo(14, 0), e.lineTo(24, 0), e.strokeStyle = i, e.lineWidth = 2, e.stroke(), e.beginPath(), e.arc(0, 0, 14, 0, Math.PI * 2), e.strokeStyle = r, e.lineWidth = 2, e.stroke(), e.beginPath(), e.moveTo(-8, 0), e.quadraticCurveTo(-4, -7, 0, 0), e.quadraticCurveTo(4, 7, 8, 0), e.strokeStyle = r, e.lineWidth = 2, e.stroke(), e.restore();
    }
  },
  // 6. SWITCH_SPST
  {
    name: "switch_spst",
    aliases: ["knife_switch", "circuit_breaker"],
    description: "Single pole single throw SPST open electrical switch with contact terminals.",
    defaultBounds: { minX: -25, minY: -20, maxX: 25, maxY: 15 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#94a3b8",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(-24, 0), e.lineTo(-12, 0), e.strokeStyle = i, e.lineWidth = 2, e.stroke(), e.beginPath(), e.arc(-12, 0, 3, 0, Math.PI * 2), e.strokeStyle = r, e.lineWidth = 1.5, e.stroke(), e.beginPath(), e.moveTo(-10, -2), e.lineTo(10, -14), e.strokeStyle = r, e.lineWidth = 2.5, e.stroke(), e.beginPath(), e.arc(12, 0, 3, 0, Math.PI * 2), e.strokeStyle = r, e.lineWidth = 1.5, e.stroke(), e.beginPath(), e.moveTo(15, 0), e.lineTo(24, 0), e.strokeStyle = i, e.lineWidth = 2, e.stroke(), e.restore();
    }
  },
  // 7. LIGHT_BULB
  {
    name: "light_bulb",
    aliases: ["incandescent_lamp", "filament_bulb"],
    description: "Incandescent lamp globe with tungsten filament crossed loops and emission glow.",
    defaultBounds: { minX: -25, minY: -25, maxX: 25, maxY: 25 },
    defaultColor: "#fbbf24",
    defaultSecondaryColor: "#38bdf8",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.arc(0, -4, 16, 0, Math.PI * 2), e.fillStyle = "rgba(251, 191, 36, 0.15)", e.fill(), e.strokeStyle = r, e.lineWidth = 2, e.stroke(), e.beginPath(), e.moveTo(-7, 3), e.lineTo(7, -11), e.moveTo(7, 3), e.lineTo(-7, -11), e.strokeStyle = r, e.lineWidth = 2, e.stroke(), e.beginPath(), e.rect(-7, 12, 14, 8), e.fillStyle = "#64748b", e.fill(), e.restore();
    }
  },
  // 8. VOLTMETER
  {
    name: "voltmeter",
    aliases: ["voltage_meter", "potential_meter"],
    description: "Schematic voltmeter circle with central V badge and high-impedance parallel leads.",
    defaultBounds: { minX: -25, minY: -20, maxX: 25, maxY: 20 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#ffffff",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(-24, 0), e.lineTo(-14, 0), e.moveTo(14, 0), e.lineTo(24, 0), e.strokeStyle = "#94a3b8", e.lineWidth = 2, e.stroke(), e.beginPath(), e.arc(0, 0, 14, 0, Math.PI * 2), e.fillStyle = "rgba(15, 23, 42, 0.8)", e.fill(), e.strokeStyle = r, e.lineWidth = 2, e.stroke(), e.beginPath(), e.moveTo(-6, -6), e.lineTo(0, 7), e.lineTo(6, -6), e.strokeStyle = i, e.lineWidth = 2.5, e.stroke(), e.restore();
    }
  },
  // 9. AMMETER
  {
    name: "ammeter",
    aliases: ["current_meter", "amp_meter"],
    description: "Schematic ammeter circle with central A badge and low-impedance series leads.",
    defaultBounds: { minX: -25, minY: -20, maxX: 25, maxY: 20 },
    defaultColor: "#10b981",
    defaultSecondaryColor: "#ffffff",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(-24, 0), e.lineTo(-14, 0), e.moveTo(14, 0), e.lineTo(24, 0), e.strokeStyle = "#94a3b8", e.lineWidth = 2, e.stroke(), e.beginPath(), e.arc(0, 0, 14, 0, Math.PI * 2), e.fillStyle = "rgba(15, 23, 42, 0.8)", e.fill(), e.strokeStyle = r, e.lineWidth = 2, e.stroke(), e.beginPath(), e.moveTo(-5, 7), e.lineTo(0, -6), e.lineTo(5, 7), e.moveTo(-3, 2), e.lineTo(3, 2), e.strokeStyle = i, e.lineWidth = 2, e.stroke(), e.restore();
    }
  },
  // 10. GROUND_EARTH
  {
    name: "ground_earth",
    aliases: ["chassis_ground", "zero_potential"],
    description: "Standard electrical earth ground symbol with descending parallel bars.",
    defaultBounds: { minX: -20, minY: -20, maxX: 20, maxY: 20 },
    defaultColor: "#94a3b8",
    defaultSecondaryColor: "#64748b",
    draw: (e, t) => {
      const { color: r } = t;
      e.save(), e.beginPath(), e.moveTo(0, -18), e.lineTo(0, 0), e.strokeStyle = r, e.lineWidth = 2.5, e.stroke(), e.beginPath(), e.moveTo(-16, 0), e.lineTo(16, 0), e.moveTo(-10, 6), e.lineTo(10, 6), e.moveTo(-4, 12), e.lineTo(4, 12), e.strokeStyle = r, e.lineWidth = 2.5, e.stroke(), e.restore();
    }
  },
  // 11. BAR_MAGNET
  {
    name: "bar_magnet",
    aliases: ["dipole_magnet", "north_south_magnet"],
    description: "Dipolar permanent bar magnet with red North pole and blue South pole.",
    defaultBounds: { minX: -30, minY: -15, maxX: 30, maxY: 15 },
    defaultColor: "#ef4444",
    defaultSecondaryColor: "#3b82f6",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.rect(-26, -10, 26, 20), e.fillStyle = r, e.fill(), e.strokeStyle = "#ffffff", e.lineWidth = 1, e.stroke(), e.beginPath(), e.rect(0, -10, 26, 20), e.fillStyle = i, e.fill(), e.strokeStyle = "#ffffff", e.lineWidth = 1, e.stroke(), e.beginPath(), e.moveTo(-17, 5), e.lineTo(-17, -5), e.lineTo(-9, 5), e.lineTo(-9, -5), e.strokeStyle = "#ffffff", e.lineWidth = 2, e.stroke(), e.beginPath(), e.arc(13, -2.5, 2.5, Math.PI, 0), e.arc(13, 2.5, 2.5, 0, Math.PI), e.strokeStyle = "#ffffff", e.lineWidth = 2, e.stroke(), e.restore();
    }
  },
  // 12. MAGNETIC_COMPASS
  {
    name: "magnetic_compass",
    aliases: ["direction_compass", "compass_needle"],
    description: "Pivoting magnetic compass needle with cardinal dial markings.",
    defaultBounds: { minX: -25, minY: -25, maxX: 25, maxY: 25 },
    defaultColor: "#ef4444",
    defaultSecondaryColor: "#cbd5e1",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.arc(0, 0, 22, 0, Math.PI * 2), e.fillStyle = "rgba(15, 23, 42, 0.8)", e.fill(), e.strokeStyle = i, e.lineWidth = 2, e.stroke(), e.beginPath(), e.moveTo(0, 0), e.lineTo(-4, 0), e.lineTo(0, -18), e.lineTo(4, 0), e.fillStyle = r, e.fill(), e.beginPath(), e.moveTo(0, 0), e.lineTo(-4, 0), e.lineTo(0, 18), e.lineTo(4, 0), e.fillStyle = "#94a3b8", e.fill(), e.beginPath(), e.arc(0, 0, 3, 0, Math.PI * 2), e.fillStyle = "#fbbf24", e.fill(), e.restore();
    }
  },
  // 13. SOLENOID
  {
    name: "solenoid",
    aliases: ["electromagnet_coil", "cylindrical_solenoid"],
    description: "Electromagnetic helical coil wound tightly around central magnetic core axis.",
    defaultBounds: { minX: -30, minY: -20, maxX: 30, maxY: 20 },
    defaultColor: "#f59e0b",
    defaultSecondaryColor: "#64748b",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.rect(-26, -6, 52, 12), e.fillStyle = i, e.fill();
      for (let a = -22; a <= 22; a += 9)
        e.beginPath(), e.ellipse(a, 0, 4, 14, 0, 0, Math.PI * 2), e.strokeStyle = r, e.lineWidth = 2.5, e.stroke();
      e.restore();
    }
  },
  // 14. LORENTZ_WIRE
  {
    name: "lorentz_wire",
    aliases: ["magnetic_force_wire", "f_ilb"],
    description: "Current carrying conductor perpendicular to magnetic field showing Lorentz deflection force.",
    defaultBounds: { minX: -25, minY: -25, maxX: 25, maxY: 25 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#22c55e",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.arc(0, 0, 12, 0, Math.PI * 2), e.fillStyle = "#334155", e.fill(), e.strokeStyle = r, e.lineWidth = 2, e.stroke(), e.beginPath(), e.arc(0, 0, 4, 0, Math.PI * 2), e.fillStyle = r, e.fill(), e.beginPath(), e.arc(0, 0, 20, 0, Math.PI * 2), e.strokeStyle = "rgba(56, 189, 248, 0.4)", e.lineWidth = 1.5, e.setLineDash([3, 3]), e.stroke(), e.setLineDash([]), e.beginPath(), e.moveTo(0, -12), e.lineTo(0, -26), e.strokeStyle = i, e.lineWidth = 3, e.stroke(), e.beginPath(), e.moveTo(-5, -20), e.lineTo(0, -28), e.lineTo(5, -20), e.fillStyle = i, e.fill(), e.restore();
    }
  },
  // 15. TRANSFORMER
  {
    name: "transformer",
    aliases: ["mutual_induction", "transformer_core"],
    description: "Magnetic iron laminated core transformer with primary and secondary voltage coils.",
    defaultBounds: { minX: -30, minY: -25, maxX: 30, maxY: 25 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#fbbf24",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(-3, -22), e.lineTo(-3, 22), e.moveTo(3, -22), e.lineTo(3, 22), e.strokeStyle = "#94a3b8", e.lineWidth = 2, e.stroke();
      for (let a = 0; a < 3; a++)
        e.beginPath(), e.arc(-10, -12 + a * 12, 6, Math.PI * 0.5, Math.PI * 1.5), e.strokeStyle = r, e.lineWidth = 2.5, e.stroke();
      for (let a = 0; a < 4; a++)
        e.beginPath(), e.arc(10, -15 + a * 10, 5, -Math.PI * 0.5, Math.PI * 0.5), e.strokeStyle = i, e.lineWidth = 2.5, e.stroke();
      e.restore();
    }
  },
  // 16. GALVANOMETER
  {
    name: "galvanometer",
    aliases: ["d_arsonval_meter", "current_detector"],
    description: "Center-zero sensitive galvanometer with bi-directional deflection needle.",
    defaultBounds: { minX: -25, minY: -25, maxX: 25, maxY: 25 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#ef4444",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.arc(0, 0, 22, 0, Math.PI * 2), e.fillStyle = "rgba(15, 23, 42, 0.8)", e.fill(), e.strokeStyle = r, e.lineWidth = 2, e.stroke(), e.beginPath(), e.arc(0, 4, 15, Math.PI * 1.25, Math.PI * 1.75), e.strokeStyle = "#94a3b8", e.lineWidth = 1.5, e.stroke(), e.beginPath(), e.moveTo(0, -11), e.lineTo(0, -8), e.strokeStyle = "#ffffff", e.lineWidth = 2, e.stroke(), e.beginPath(), e.moveTo(0, 8), e.lineTo(9, -8), e.strokeStyle = i, e.lineWidth = 2, e.stroke(), e.beginPath(), e.arc(0, 8, 3, 0, Math.PI * 2), e.fillStyle = "#ffffff", e.fill(), e.restore();
    }
  }
], xo = [
  // 1. PISTON_CHAMBER
  {
    name: "piston_chamber",
    aliases: ["gas_cylinder", "expansion_piston"],
    description: "Gas expansion cylinder fitted with a movable compression piston head.",
    defaultBounds: { minX: -25, minY: -30, maxX: 25, maxY: 30 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#f97316",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(-18, -26), e.lineTo(-18, 24), e.lineTo(18, 24), e.lineTo(18, -26), e.strokeStyle = "#94a3b8", e.lineWidth = 3, e.stroke(), e.beginPath(), e.rect(-16, 2, 32, 21), e.fillStyle = "rgba(249, 115, 22, 0.2)", e.fill(), e.beginPath(), e.rect(-16, -6, 32, 8), e.fillStyle = r, e.fill(), e.strokeStyle = "#ffffff", e.lineWidth = 1, e.stroke(), e.beginPath(), e.moveTo(0, -6), e.lineTo(0, -28), e.strokeStyle = "#cbd5e1", e.lineWidth = 3.5, e.stroke(), e.restore();
    }
  },
  // 2. THERMOMETER
  {
    name: "thermometer",
    aliases: ["temperature_gauge", "mercury_thermometer"],
    description: "Capillary glass thermometer with fluid reservoir bulb and graduated temperature marks.",
    defaultBounds: { minX: -15, minY: -35, maxX: 15, maxY: 35 },
    defaultColor: "#ef4444",
    defaultSecondaryColor: "#cbd5e1",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(-4, -28), e.lineTo(-4, 16), e.moveTo(4, -28), e.lineTo(4, 16), e.strokeStyle = i, e.lineWidth = 2, e.stroke(), e.beginPath(), e.arc(0, 20, 9, 0, Math.PI * 2), e.fillStyle = r, e.fill(), e.beginPath(), e.rect(-2, -6, 4, 24), e.fillStyle = r, e.fill();
      for (let a = -22; a <= 10; a += 6)
        e.beginPath(), e.moveTo(4, a), e.lineTo(9, a), e.strokeStyle = "#94a3b8", e.lineWidth = 1.2, e.stroke();
      e.restore();
    }
  },
  // 3. CARNOT_ENGINE
  {
    name: "carnot_engine",
    aliases: ["heat_engine", "thermo_cycle"],
    description: "Heat engine diagram transferring heat Qh from hot reservoir to cold reservoir Qc doing work W.",
    defaultBounds: { minX: -30, minY: -30, maxX: 30, maxY: 30 },
    defaultColor: "#ef4444",
    defaultSecondaryColor: "#38bdf8",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.rect(-22, -28, 44, 10), e.fillStyle = r, e.fill(), e.beginPath(), e.arc(0, 0, 11, 0, Math.PI * 2), e.fillStyle = "#334155", e.fill(), e.strokeStyle = "#ffffff", e.lineWidth = 1.5, e.stroke(), e.beginPath(), e.rect(-22, 18, 44, 10), e.fillStyle = i, e.fill(), e.beginPath(), e.moveTo(0, -18), e.lineTo(0, -11), e.strokeStyle = r, e.lineWidth = 2.5, e.stroke(), e.beginPath(), e.moveTo(0, 11), e.lineTo(0, 18), e.strokeStyle = i, e.lineWidth = 2.5, e.stroke(), e.beginPath(), e.moveTo(11, 0), e.lineTo(24, 0), e.strokeStyle = "#fbbf24", e.lineWidth = 2.5, e.stroke(), e.restore();
    }
  },
  // 4. HEAT_SINK
  {
    name: "heat_sink",
    aliases: ["radiator_fins", "thermal_sink"],
    description: "Aluminum cooling heat sink with multiple vertical thermal dissipation fins.",
    defaultBounds: { minX: -25, minY: -25, maxX: 25, maxY: 25 },
    defaultColor: "#94a3b8",
    defaultSecondaryColor: "#ef4444",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.rect(-22, 14, 44, 8), e.fillStyle = r, e.fill(), e.strokeStyle = "#cbd5e1", e.lineWidth = 1, e.stroke(), [-18, -9, 0, 9, 18].forEach((a) => {
        e.beginPath(), e.rect(a - 2, -18, 4, 32), e.fillStyle = r, e.fill(), e.strokeStyle = "#cbd5e1", e.lineWidth = 1, e.stroke();
      }), [-13, 5].forEach((a) => {
        e.beginPath(), e.moveTo(a, 10), e.lineTo(a, -6), e.strokeStyle = i, e.lineWidth = 1.5, e.stroke();
      }), e.restore();
    }
  },
  // 5. VENTURI_TUBE
  {
    name: "venturi_tube",
    aliases: ["bernoulli_tube", "constriction_flow"],
    description: "Bernoulli constriction pipe demonstrating velocity increase and static pressure reduction.",
    defaultBounds: { minX: -35, minY: -20, maxX: 35, maxY: 20 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#64748b",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(-32, -16), e.lineTo(-12, -16), e.quadraticCurveTo(0, -6, 12, -16), e.lineTo(32, -16), e.moveTo(-32, 16), e.lineTo(-12, 16), e.quadraticCurveTo(0, 6, 12, 16), e.lineTo(32, 16), e.strokeStyle = i, e.lineWidth = 2.5, e.stroke(), [-2, 2].forEach((a) => {
        e.beginPath(), e.moveTo(-28, a * 3), e.quadraticCurveTo(0, a, 28, a * 3), e.strokeStyle = r, e.lineWidth = 1.8, e.stroke();
      }), e.restore();
    }
  },
  // 6. FLUID_STREAMLINE
  {
    name: "fluid_streamline",
    aliases: ["aerodynamic_flow", "laminar_lines"],
    description: "Smooth laminar fluid streamlines curving cleanly around an obstacle.",
    defaultBounds: { minX: -35, minY: -25, maxX: 35, maxY: 25 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#94a3b8",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.arc(0, 0, 10, 0, Math.PI * 2), e.fillStyle = i, e.fill(), [-18, -9, 9, 18].forEach((a) => {
        e.beginPath(), e.moveTo(-32, a), e.quadraticCurveTo(0, a > 0 ? a + 6 : a - 6, 32, a), e.strokeStyle = r, e.lineWidth = 1.8, e.stroke();
      }), e.restore();
    }
  },
  // 7. BUOYANCY_BLOCK
  {
    name: "buoyancy_block",
    aliases: ["archimedes_principle", "floating_body"],
    description: "Buoyant solid block partially immersed in fluid with upward Archimedes buoyant force.",
    defaultBounds: { minX: -25, minY: -25, maxX: 25, maxY: 25 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#fbbf24",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(-24, 0), e.lineTo(24, 0), e.strokeStyle = r, e.lineWidth = 2, e.stroke(), e.beginPath(), e.rect(-24, 0, 48, 22), e.fillStyle = "rgba(56, 189, 248, 0.2)", e.fill(), e.beginPath(), e.rect(-12, -10, 24, 20), e.fillStyle = i, e.fill(), e.strokeStyle = "#ffffff", e.lineWidth = 1.5, e.stroke(), e.beginPath(), e.moveTo(0, 10), e.lineTo(0, -18), e.strokeStyle = "#22c55e", e.lineWidth = 2.5, e.stroke(), e.beginPath(), e.moveTo(-4, -14), e.lineTo(0, -20), e.lineTo(4, -14), e.fillStyle = "#22c55e", e.fill(), e.restore();
    }
  },
  // 8. PRESSURE_DIAL
  {
    name: "pressure_dial",
    aliases: ["bourdon_gauge", "manometer_dial"],
    description: "Circular pressure meter dial with pointer needle and high-pressure warning zone.",
    defaultBounds: { minX: -25, minY: -25, maxX: 25, maxY: 25 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#ef4444",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.arc(0, 0, 22, 0, Math.PI * 2), e.fillStyle = "#0f172a", e.fill(), e.strokeStyle = r, e.lineWidth = 2, e.stroke(), e.beginPath(), e.arc(0, 0, 16, Math.PI * 0.75, Math.PI * 2.25), e.strokeStyle = "#94a3b8", e.lineWidth = 2, e.stroke(), e.beginPath(), e.arc(0, 0, 16, Math.PI * 1.85, Math.PI * 2.25), e.strokeStyle = i, e.lineWidth = 3, e.stroke(), e.beginPath(), e.moveTo(0, 0), e.lineTo(10, -10), e.strokeStyle = "#ffffff", e.lineWidth = 2, e.stroke(), e.beginPath(), e.arc(0, 0, 3, 0, Math.PI * 2), e.fillStyle = "#ffffff", e.fill(), e.restore();
    }
  },
  // 9. BUNSEN_FLAME
  {
    name: "bunsen_flame",
    aliases: ["gas_flame", "combustion_cone"],
    description: "Hot thermal flame showing luminous outer combustion envelope and blue inner reducing cone.",
    defaultBounds: { minX: -15, minY: -30, maxX: 15, maxY: 25 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#fbbf24",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(-10, 16), e.bezierCurveTo(-14, 0, -8, -18, 0, -26), e.bezierCurveTo(8, -18, 14, 0, 10, 16), e.closePath(), e.fillStyle = i, e.fill(), e.beginPath(), e.moveTo(-6, 16), e.bezierCurveTo(-8, 6, -4, -6, 0, -12), e.bezierCurveTo(4, -6, 8, 6, 6, 16), e.closePath(), e.fillStyle = r, e.fill(), e.restore();
    }
  },
  // 10. STIRLING_CYLINDER
  {
    name: "stirling_cylinder",
    aliases: ["stirling_engine", "regenerator_cylinder"],
    description: "External heat Stirling engine cylinder with hot and cold expansion zones.",
    defaultBounds: { minX: -30, minY: -20, maxX: 30, maxY: 20 },
    defaultColor: "#ef4444",
    defaultSecondaryColor: "#38bdf8",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.rect(-26, -14, 52, 28), e.strokeStyle = "#94a3b8", e.lineWidth = 2, e.stroke(), e.beginPath(), e.rect(-25, -13, 20, 26), e.fillStyle = "rgba(239, 68, 68, 0.3)", e.fill(), e.beginPath(), e.rect(5, -13, 20, 26), e.fillStyle = "rgba(56, 189, 248, 0.3)", e.fill(), e.beginPath(), e.rect(-5, -12, 10, 24), e.fillStyle = "#64748b", e.fill(), e.restore();
    }
  },
  // 11. U_TUBE_MANOMETER
  {
    name: "u_tube_manometer",
    aliases: ["differential_manometer", "u_tube"],
    description: "Glass U-tube liquid manometer column indicating differential fluid head pressure.",
    defaultBounds: { minX: -25, minY: -30, maxX: 25, maxY: 30 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#cbd5e1",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(-18, -24), e.lineTo(-18, 14), e.arc(0, 14, 18, Math.PI, 0, !0), e.lineTo(18, -24), e.strokeStyle = i, e.lineWidth = 2.5, e.stroke(), e.beginPath(), e.moveTo(-16, -6), e.lineTo(-16, 14), e.arc(0, 14, 16, Math.PI, 0, !0), e.lineTo(16, 6), e.strokeStyle = r, e.lineWidth = 6, e.stroke(), e.restore();
    }
  },
  // 12. HYDRAULIC_PRESS
  {
    name: "hydraulic_press",
    aliases: ["pascal_press", "hydraulic_jack"],
    description: "Pascal law hydraulic jack with narrow master piston and broad slave piston.",
    defaultBounds: { minX: -30, minY: -25, maxX: 30, maxY: 25 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#fbbf24",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(-24, 0), e.lineTo(-24, 20), e.lineTo(24, 20), e.lineTo(24, -10), e.strokeStyle = "#64748b", e.lineWidth = 2.5, e.stroke(), e.beginPath(), e.rect(-22, 6, 44, 12), e.fillStyle = "rgba(56, 189, 248, 0.3)", e.fill(), e.beginPath(), e.rect(-22, 0, 10, 6), e.fillStyle = i, e.fill(), e.beginPath(), e.rect(4, -10, 20, 8), e.fillStyle = i, e.fill(), e.restore();
    }
  },
  // 13. CALORIMETER
  {
    name: "calorimeter",
    aliases: ["bomb_calorimeter", "dewar_vessel"],
    description: "Double-walled insulated calorimeter vessel with internal stirrer and thermometer.",
    defaultBounds: { minX: -25, minY: -30, maxX: 25, maxY: 30 },
    defaultColor: "#cbd5e1",
    defaultSecondaryColor: "#38bdf8",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.rect(-18, -16, 36, 40), e.fillStyle = "rgba(100, 116, 139, 0.3)", e.fill(), e.strokeStyle = r, e.lineWidth = 2, e.stroke(), e.beginPath(), e.rect(-15, -4, 30, 26), e.fillStyle = "rgba(56, 189, 248, 0.3)", e.fill(), e.beginPath(), e.moveTo(-6, -24), e.lineTo(-6, 18), e.lineTo(2, 18), e.strokeStyle = "#94a3b8", e.lineWidth = 1.8, e.stroke(), e.beginPath(), e.moveTo(6, -24), e.lineTo(6, 14), e.strokeStyle = "#ef4444", e.lineWidth = 2, e.stroke(), e.restore();
    }
  },
  // 14. HEAT_EXCHANGER
  {
    name: "heat_exchanger",
    aliases: ["shell_tube", "counterflow_exchanger"],
    description: "Concentric counterflow heat exchange pipe with thermal gradient arrows.",
    defaultBounds: { minX: -30, minY: -20, maxX: 30, maxY: 20 },
    defaultColor: "#ef4444",
    defaultSecondaryColor: "#38bdf8",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.rect(-26, -14, 52, 28), e.strokeStyle = "#94a3b8", e.lineWidth = 2, e.stroke(), e.beginPath(), e.moveTo(-26, -4), e.lineTo(26, -4), e.strokeStyle = r, e.lineWidth = 3, e.stroke(), e.beginPath(), e.moveTo(26, 4), e.lineTo(-26, 4), e.strokeStyle = i, e.lineWidth = 3, e.stroke(), e.restore();
    }
  }
], es = [
  // 1. ERLENMEYER_FLASK
  {
    name: "erlenmeyer_flask",
    aliases: ["conical_flask", "titration_flask"],
    description: "Conical Erlenmeyer laboratory glass flask with narrow neck and colored solution.",
    defaultBounds: { minX: -25, minY: -30, maxX: 25, maxY: 30 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#10b981",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(-6, -24), e.lineTo(-6, -12), e.lineTo(-20, 24), e.lineTo(20, 24), e.lineTo(6, -12), e.lineTo(6, -24), e.closePath(), e.strokeStyle = r, e.lineWidth = 2, e.stroke(), e.beginPath(), e.moveTo(-16, 12), e.lineTo(-20, 24), e.lineTo(20, 24), e.lineTo(16, 12), e.closePath(), e.fillStyle = "rgba(16, 185, 129, 0.4)", e.fill(), e.restore();
    }
  },
  // 2. TEST_TUBE
  {
    name: "test_tube",
    aliases: ["reaction_tube", "boiling_tube"],
    description: "Glass test tube with rounded hemispherical bottom and liquid meniscus.",
    defaultBounds: { minX: -15, minY: -30, maxX: 15, maxY: 30 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#ec4899",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(-7, -24), e.lineTo(-7, 18), e.arc(0, 18, 7, Math.PI, 0, !0), e.lineTo(7, -24), e.strokeStyle = r, e.lineWidth = 2, e.stroke(), e.beginPath(), e.moveTo(-6, 2), e.lineTo(-6, 18), e.arc(0, 18, 6, Math.PI, 0, !0), e.lineTo(6, 2), e.closePath(), e.fillStyle = "rgba(236, 72, 153, 0.45)", e.fill(), e.restore();
    }
  },
  // 3. BURETTE
  {
    name: "burette",
    aliases: ["titration_burette", "volumetric_tube"],
    description: "Graduated titration burette column with stopcock valve and dispensing tip.",
    defaultBounds: { minX: -15, minY: -35, maxX: 15, maxY: 35 },
    defaultColor: "#cbd5e1",
    defaultSecondaryColor: "#38bdf8",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(-5, -30), e.lineTo(-5, 14), e.lineTo(-2, 22), e.lineTo(-2, 28), e.moveTo(5, -30), e.lineTo(5, 14), e.lineTo(2, 22), e.lineTo(2, 28), e.strokeStyle = r, e.lineWidth = 1.8, e.stroke(), e.beginPath(), e.rect(-8, 16, 16, 4), e.fillStyle = "#ef4444", e.fill(), e.beginPath(), e.arc(0, 32, 2, 0, Math.PI * 2), e.fillStyle = i, e.fill(), e.restore();
    }
  },
  // 4. PIPETTE
  {
    name: "pipette",
    aliases: ["dropper", "volumetric_pipette"],
    description: "Suction laboratory transfer pipette with flexible rubber bulb head.",
    defaultBounds: { minX: -15, minY: -35, maxX: 15, maxY: 35 },
    defaultColor: "#cbd5e1",
    defaultSecondaryColor: "#f43f5e",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.arc(0, -22, 9, 0, Math.PI * 2), e.fillStyle = i, e.fill(), e.beginPath(), e.moveTo(-4, -13), e.lineTo(-4, 16), e.lineTo(-1, 28), e.moveTo(4, -13), e.lineTo(4, 16), e.lineTo(1, 28), e.strokeStyle = r, e.lineWidth = 1.5, e.stroke(), e.restore();
    }
  },
  // 5. REAGENT_BOTTLE
  {
    name: "reagent_bottle",
    aliases: ["chemical_jar", "media_bottle"],
    description: "Glass chemical storage bottle with ground stopper cap and label panel.",
    defaultBounds: { minX: -20, minY: -30, maxX: 20, maxY: 30 },
    defaultColor: "#d97706",
    defaultSecondaryColor: "#f8fafc",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.rect(-5, -26, 10, 8), e.fillStyle = "#92400e", e.fill(), e.beginPath(), e.moveTo(-6, -18), e.lineTo(-16, -8), e.lineTo(-16, 24), e.lineTo(16, 24), e.lineTo(16, -8), e.lineTo(6, -18), e.closePath(), e.fillStyle = "rgba(217, 119, 6, 0.4)", e.fill(), e.strokeStyle = r, e.lineWidth = 2, e.stroke(), e.beginPath(), e.rect(-10, 0, 20, 14), e.fillStyle = i, e.fill(), e.restore();
    }
  },
  // 6. WATER_MOLECULE
  {
    name: "water_molecule",
    aliases: ["h2o_molecule", "dihydrogen_monoxide"],
    description: "Bent H2O molecule showing oxygen atom bonded to two hydrogens at 104.5 degrees.",
    defaultBounds: { minX: -30, minY: -25, maxX: 30, maxY: 25 },
    defaultColor: "#ef4444",
    defaultSecondaryColor: "#f8fafc",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(0, -6), e.lineTo(-18, 14), e.moveTo(0, -6), e.lineTo(18, 14), e.strokeStyle = "#94a3b8", e.lineWidth = 3, e.stroke(), e.beginPath(), e.arc(0, -6, 12, 0, Math.PI * 2), e.fillStyle = r, e.fill(), e.strokeStyle = "#ffffff", e.lineWidth = 1, e.stroke(), [[-18, 14], [18, 14]].forEach(([a, n]) => {
        e.beginPath(), e.arc(a, n, 7, 0, Math.PI * 2), e.fillStyle = i, e.fill(), e.strokeStyle = "#cbd5e1", e.lineWidth = 1, e.stroke();
      }), e.restore();
    }
  },
  // 7. BENZENE_RING
  {
    name: "benzene_ring",
    aliases: ["aromatic_ring", "c6h6_ring"],
    description: "Hexagonal Kekule aromatic benzene ring with alternating conjugated double bonds.",
    defaultBounds: { minX: -25, minY: -28, maxX: 25, maxY: 28 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#fbbf24",
    draw: (e, t) => {
      const { color: r } = t;
      e.save();
      const i = 22;
      e.beginPath();
      for (let a = 0; a < 6; a++) {
        const n = a * Math.PI / 3, o = Math.cos(n) * i, s = Math.sin(n) * i;
        a === 0 ? e.moveTo(o, s) : e.lineTo(o, s);
      }
      e.closePath(), e.strokeStyle = r, e.lineWidth = 2.5, e.stroke(), e.beginPath(), e.arc(0, 0, 13, 0, Math.PI * 2), e.strokeStyle = r, e.lineWidth = 1.8, e.stroke(), e.restore();
    }
  },
  // 8. GAUZE_STAND
  {
    name: "gauze_stand",
    aliases: ["tripod_gauze", "ceramic_gauze"],
    description: "Ceramic wire gauze mesh supported on a three-legged laboratory iron tripod.",
    defaultBounds: { minX: -25, minY: -25, maxX: 25, maxY: 25 },
    defaultColor: "#94a3b8",
    defaultSecondaryColor: "#475569",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(-18, -2), e.lineTo(-24, 24), e.moveTo(0, -2), e.lineTo(0, 24), e.moveTo(18, -2), e.lineTo(24, 24), e.strokeStyle = i, e.lineWidth = 2.5, e.stroke(), e.beginPath(), e.rect(-22, -8, 44, 6), e.fillStyle = r, e.fill(), e.strokeStyle = "#cbd5e1", e.lineWidth = 1, e.stroke(), e.beginPath(), e.rect(-10, -8, 20, 6), e.fillStyle = "#ffffff", e.fill(), e.restore();
    }
  },
  // 9. PETRI_DISH
  {
    name: "petri_dish",
    aliases: ["culture_plate", "agar_dish"],
    description: "Shallow circular transparent agar culture plate with bacterial colony dots.",
    defaultBounds: { minX: -28, minY: -18, maxX: 28, maxY: 18 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#22c55e",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.ellipse(0, 0, 26, 14, 0, 0, Math.PI * 2), e.fillStyle = "rgba(56, 189, 248, 0.15)", e.fill(), e.strokeStyle = r, e.lineWidth = 2, e.stroke(), [[-8, -3], [5, 4], [-2, 2], [10, -4]].forEach(([n, o]) => {
        e.beginPath(), e.arc(n, o, 3, 0, Math.PI * 2), e.fillStyle = i, e.fill();
      }), e.restore();
    }
  },
  // 10. MICROSCOPE
  {
    name: "microscope",
    aliases: ["optical_microscope", "lab_microscope"],
    description: "Laboratory optical compound microscope with eyepiece tube, nosepiece, and stage.",
    defaultBounds: { minX: -25, minY: -30, maxX: 25, maxY: 30 },
    defaultColor: "#cbd5e1",
    defaultSecondaryColor: "#38bdf8",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.rect(-18, 22, 36, 6), e.fillStyle = "#334155", e.fill(), e.beginPath(), e.moveTo(8, 22), e.lineTo(14, 0), e.lineTo(4, -14), e.strokeStyle = r, e.lineWidth = 4, e.stroke(), e.save(), e.translate(-4, -14), e.rotate(-0.4), e.beginPath(), e.rect(-4, -14, 8, 24), e.fillStyle = i, e.fill(), e.restore(), e.beginPath(), e.rect(-14, 6, 22, 4), e.fillStyle = "#64748b", e.fill(), e.restore();
    }
  },
  // 11. SPECTROMETER
  {
    name: "spectrometer",
    aliases: ["spectrophotometer", "optical_spectrometer"],
    description: "Spectrophotometer instrument housing with cuvette slot and spectral readout.",
    defaultBounds: { minX: -30, minY: -20, maxX: 30, maxY: 20 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#fbbf24",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.rect(-26, -14, 52, 28), e.fillStyle = "#1e293b", e.fill(), e.strokeStyle = r, e.lineWidth = 2, e.stroke(), e.beginPath(), e.rect(-18, -10, 14, 18), e.fillStyle = "#334155", e.fill(), e.beginPath(), e.rect(4, -8, 18, 12), e.fillStyle = "rgba(56, 189, 248, 0.2)", e.fill(), e.strokeStyle = r, e.lineWidth = 1, e.stroke(), e.restore();
    }
  },
  // 12. DISTILLATION_FLASK
  {
    name: "distillation_flask",
    aliases: ["fractionating_flask", "still_pot"],
    description: "Round-bottom distillation boiling flask with lateral condenser sidearm neck.",
    defaultBounds: { minX: -25, minY: -30, maxX: 25, maxY: 30 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#f97316",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.arc(0, 10, 16, 0, Math.PI * 2), e.fillStyle = "rgba(249, 115, 22, 0.25)", e.fill(), e.strokeStyle = r, e.lineWidth = 2, e.stroke(), e.beginPath(), e.moveTo(-5, -6), e.lineTo(-5, -24), e.moveTo(5, -6), e.lineTo(5, -24), e.strokeStyle = r, e.lineWidth = 2, e.stroke(), e.beginPath(), e.moveTo(5, -16), e.lineTo(24, -4), e.strokeStyle = r, e.lineWidth = 2.5, e.stroke(), e.restore();
    }
  },
  // 13. GRADUATED_CYLINDER
  {
    name: "graduated_cylinder",
    aliases: ["measuring_cylinder", "volume_cylinder"],
    description: "Tall cylindrical glass measuring cylinder with volume calibration tick marks.",
    defaultBounds: { minX: -16, minY: -35, maxX: 16, maxY: 35 },
    defaultColor: "#cbd5e1",
    defaultSecondaryColor: "#38bdf8",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.rect(-14, 26, 28, 5), e.fillStyle = "#64748b", e.fill(), e.beginPath(), e.moveTo(-8, -28), e.lineTo(-8, 26), e.moveTo(8, -28), e.lineTo(8, 26), e.strokeStyle = r, e.lineWidth = 2, e.stroke(), e.beginPath(), e.rect(-6, 2, 12, 24), e.fillStyle = "rgba(56, 189, 248, 0.35)", e.fill();
      for (let a = -20; a <= 16; a += 6)
        e.beginPath(), e.moveTo(2, a), e.lineTo(7, a), e.strokeStyle = "#94a3b8", e.lineWidth = 1.2, e.stroke();
      e.restore();
    }
  },
  // 14. BUNSEN_BURNER
  {
    name: "bunsen_burner",
    aliases: ["lab_burner", "gas_burner"],
    description: "Laboratory gas burner with heavy base, air collar, and vertical mixing chimney barrel.",
    defaultBounds: { minX: -20, minY: -30, maxX: 20, maxY: 30 },
    defaultColor: "#94a3b8",
    defaultSecondaryColor: "#38bdf8",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.rect(-16, 20, 32, 6), e.fillStyle = "#334155", e.fill(), e.beginPath(), e.rect(-8, 12, 16, 8), e.fillStyle = "#64748b", e.fill(), e.beginPath(), e.rect(-5, -16, 10, 28), e.fillStyle = r, e.fill(), e.strokeStyle = "#cbd5e1", e.lineWidth = 1.5, e.stroke(), e.beginPath(), e.moveTo(-4, -16), e.bezierCurveTo(-6, -24, 0, -30, 0, -30), e.bezierCurveTo(0, -30, 6, -24, 4, -16), e.fillStyle = i, e.fill(), e.restore();
    }
  }
], ts = [
  // 1. BOHR_ATOM
  {
    name: "bohr_atom",
    aliases: ["bohr_model", "atomic_orbitals", "rutherford_atom"],
    description: "Bohr planetary atomic model with nucleus and concentric quantized electron shells.",
    defaultBounds: { minX: -32, minY: -32, maxX: 32, maxY: 32 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#ef4444",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), [14, 24, 30].forEach((o, s) => {
        e.beginPath(), e.arc(0, 0, o, 0, Math.PI * 2), e.strokeStyle = "rgba(56, 189, 248, 0.35)", e.lineWidth = 1.2, e.setLineDash([3, 3]), e.stroke();
      }), e.setLineDash([]), e.beginPath(), e.arc(0, 0, 6, 0, Math.PI * 2), e.fillStyle = i, e.fill();
      const a = Math.cos(1.2) * 24, n = Math.sin(1.2) * 24;
      e.beginPath(), e.arc(a, n, 3.5, 0, Math.PI * 2), e.fillStyle = r, e.fill(), e.restore();
    }
  },
  // 2. WAVE_PACKET
  {
    name: "wave_packet",
    aliases: ["gaussian_packet", "de_broglie_packet"],
    description: "Localized quantum matter wave packet bounded inside a Gaussian probability envelope.",
    defaultBounds: { minX: -40, minY: -25, maxX: 40, maxY: 25 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#ec4899",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath();
      for (let a = -36; a <= 36; a += 2) {
        const n = Math.exp(-Math.pow(a / 14, 2)) * 18;
        a === -36 ? e.moveTo(a, -n) : e.lineTo(a, -n);
      }
      e.strokeStyle = "rgba(236, 72, 153, 0.4)", e.lineWidth = 1, e.setLineDash([2, 2]), e.stroke(), e.beginPath();
      for (let a = -36; a <= 36; a += 2) {
        const n = Math.exp(-Math.pow(a / 14, 2)) * 18;
        a === -36 ? e.moveTo(a, n) : e.lineTo(a, n);
      }
      e.stroke(), e.setLineDash([]), e.beginPath();
      for (let a = -36; a <= 36; a += 1) {
        const n = Math.exp(-Math.pow(a / 14, 2)), o = Math.cos(a * 0.45) * n * 18;
        a === -36 ? e.moveTo(a, o) : e.lineTo(a, o);
      }
      e.strokeStyle = r, e.lineWidth = 2.2, e.stroke(), e.restore();
    }
  },
  // 3. DOUBLE_SLIT_DETECTOR
  {
    name: "double_slit_detector",
    aliases: ["which_way_detector", "wavefunction_collapse"],
    description: "Double-slit aperture with quantum observer sensor collapsing interference into particle hits.",
    defaultBounds: { minX: -30, minY: -25, maxX: 30, maxY: 25 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#fbbf24",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.fillStyle = "#64748b", e.fillRect(-12, -22, 4, 12), e.fillRect(-12, -6, 4, 12), e.fillRect(-12, 10, 4, 12), e.beginPath(), e.arc(-10, -10, 5, 0, Math.PI * 2), e.fillStyle = i, e.fill(), e.beginPath(), e.moveTo(22, -22), e.lineTo(22, 22), e.strokeStyle = "#94a3b8", e.lineWidth = 2, e.stroke(), [-10, 6].forEach((a) => {
        e.beginPath(), e.arc(22, a, 3, 0, Math.PI * 2), e.fillStyle = r, e.fill();
      }), e.restore();
    }
  },
  // 4. PHOTON_PACKET
  {
    name: "photon_packet",
    aliases: ["light_quantum", "gamma_ray"],
    description: "Oscillating transverse electromagnetic photon packet wave with direction arrow.",
    defaultBounds: { minX: -35, minY: -20, maxX: 35, maxY: 20 },
    defaultColor: "#fbbf24",
    defaultSecondaryColor: "#ef4444",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath();
      for (let a = -28; a <= 22; a += 1) {
        const n = Math.sin((a + 28) / 50 * Math.PI), o = Math.sin(a * 0.5) * n * 14;
        a === -28 ? e.moveTo(a, o) : e.lineTo(a, o);
      }
      e.strokeStyle = r, e.lineWidth = 2.5, e.stroke(), e.beginPath(), e.moveTo(22, 0), e.lineTo(32, 0), e.lineTo(26, -4), e.moveTo(32, 0), e.lineTo(26, 4), e.strokeStyle = i, e.lineWidth = 2, e.stroke(), e.restore();
    }
  },
  // 5. POTENTIAL_BARRIER
  {
    name: "potential_barrier",
    aliases: ["quantum_tunneling", "tunnel_barrier"],
    description: "Finite potential energy barrier step with quantum wave tunneling exponentially through.",
    defaultBounds: { minX: -35, minY: -25, maxX: 35, maxY: 25 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#64748b",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.rect(-8, -18, 16, 36), e.fillStyle = "rgba(100, 116, 139, 0.4)", e.fill(), e.strokeStyle = i, e.lineWidth = 1.5, e.stroke(), e.beginPath();
      for (let a = -32; a <= -8; a += 1) {
        const n = Math.sin(a * 0.6) * 12;
        a === -32 ? e.moveTo(a, n) : e.lineTo(a, n);
      }
      for (let a = -8; a <= 8; a += 1) {
        const n = Math.sin(-4.8) * 12 * Math.exp(-(a + 8) * 0.12);
        e.lineTo(a, n);
      }
      for (let a = 8; a <= 32; a += 1) {
        const n = Math.sin(a * 0.6) * 4;
        e.lineTo(a, n);
      }
      e.strokeStyle = r, e.lineWidth = 2.2, e.stroke(), e.restore();
    }
  },
  // 6. BLOCH_SPHERE
  {
    name: "bloch_sphere",
    aliases: ["qubit_sphere", "quantum_state_vector"],
    description: "Bloch sphere geometry representing single-qubit quantum state vector superposition.",
    defaultBounds: { minX: -30, minY: -30, maxX: 30, maxY: 30 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#ec4899",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.arc(0, 0, 24, 0, Math.PI * 2), e.strokeStyle = "rgba(148, 163, 184, 0.4)", e.lineWidth = 1.5, e.stroke(), e.beginPath(), e.ellipse(0, 0, 24, 8, 0, 0, Math.PI * 2), e.strokeStyle = "rgba(148, 163, 184, 0.3)", e.lineWidth = 1, e.setLineDash([3, 3]), e.stroke(), e.setLineDash([]), e.beginPath(), e.moveTo(0, -28), e.lineTo(0, 28), e.strokeStyle = "#94a3b8", e.lineWidth = 1.5, e.stroke(), e.beginPath(), e.moveTo(0, 0), e.lineTo(14, -14), e.strokeStyle = i, e.lineWidth = 2.5, e.stroke(), e.beginPath(), e.arc(14, -14, 3.5, 0, Math.PI * 2), e.fillStyle = i, e.fill(), e.restore();
    }
  },
  // 7. STERN_GERLACH
  {
    name: "stern_gerlach",
    aliases: ["spin_quantization", "magnetic_splitting"],
    description: "Stern-Gerlach apparatus with shaped magnetic poles deflecting atoms by discrete spin.",
    defaultBounds: { minX: -30, minY: -25, maxX: 30, maxY: 25 },
    defaultColor: "#ef4444",
    defaultSecondaryColor: "#38bdf8",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(-14, -20), e.lineTo(14, -20), e.lineTo(0, -8), e.closePath(), e.fillStyle = r, e.fill(), e.beginPath(), e.moveTo(-14, 20), e.lineTo(14, 20), e.lineTo(14, 12), e.quadraticCurveTo(0, 6, -14, 12), e.closePath(), e.fillStyle = "#3b82f6", e.fill(), e.beginPath(), e.moveTo(-26, 0), e.lineTo(-4, 0), e.moveTo(-4, 0), e.lineTo(24, -12), e.moveTo(-4, 0), e.lineTo(24, 12), e.strokeStyle = i, e.lineWidth = 1.8, e.stroke(), e.restore();
    }
  },
  // 8. ALPHA_DECAY
  {
    name: "alpha_decay",
    aliases: ["nuclear_decay", "alpha_particle"],
    description: "Heavy radioactive parent nucleus undergoing alpha decay, ejecting a helium-4 nucleus.",
    defaultBounds: { minX: -30, minY: -25, maxX: 35, maxY: 25 },
    defaultColor: "#f59e0b",
    defaultSecondaryColor: "#ef4444",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.arc(-10, 0, 14, 0, Math.PI * 2), e.fillStyle = r, e.fill(), e.strokeStyle = "#ffffff", e.lineWidth = 1, e.stroke(), e.beginPath(), e.arc(22, -6, 6, 0, Math.PI * 2), e.fillStyle = i, e.fill(), e.beginPath(), e.moveTo(4, -2), e.lineTo(16, -5), e.strokeStyle = "#cbd5e1", e.lineWidth = 1.5, e.setLineDash([2, 2]), e.stroke(), e.restore();
    }
  },
  // 9. FEYNMAN_VERTEX
  {
    name: "feynman_vertex",
    aliases: ["qed_vertex", "feynman_diagram"],
    description: "Quantum electrodynamics QED interaction vertex with electron lines and virtual wavy photon.",
    defaultBounds: { minX: -30, minY: -25, maxX: 30, maxY: 25 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#fbbf24",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(-24, 18), e.lineTo(0, 0), e.strokeStyle = r, e.lineWidth = 2.5, e.stroke(), e.beginPath(), e.moveTo(0, 0), e.lineTo(-24, -18), e.strokeStyle = r, e.lineWidth = 2.5, e.stroke(), e.beginPath();
      for (let a = 0; a <= 26; a += 1) {
        const n = Math.sin(a * 0.8) * 4;
        a === 0 ? e.moveTo(a, n) : e.lineTo(a, n);
      }
      e.strokeStyle = i, e.lineWidth = 2, e.stroke(), e.beginPath(), e.arc(0, 0, 3.5, 0, Math.PI * 2), e.fillStyle = "#ffffff", e.fill(), e.restore();
    }
  },
  // 10. QUANTUM_OSCILLATOR
  {
    name: "quantum_oscillator",
    aliases: ["harmonic_well", "sho_levels"],
    description: "Parabolic harmonic oscillator potential well with equi-spaced discrete energy tiers.",
    defaultBounds: { minX: -30, minY: -30, maxX: 30, maxY: 25 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#10b981",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.moveTo(-26, -24), e.quadraticCurveTo(0, 24, 26, -24), e.strokeStyle = "rgba(148, 163, 184, 0.6)", e.lineWidth = 2, e.stroke(), [
        { y: 14, w: 10 },
        { y: 4, w: 16 },
        { y: -6, w: 22 },
        { y: -16, w: 25 }
      ].forEach((n) => {
        e.beginPath(), e.moveTo(-n.w, n.y), e.lineTo(n.w, n.y), e.strokeStyle = i, e.lineWidth = 2, e.stroke();
      }), e.restore();
    }
  },
  // 11. CLOUD_CHAMBER
  {
    name: "cloud_chamber",
    aliases: ["wilson_chamber", "particle_tracks"],
    description: "Subatomic particle ionization condensation tracks curling under perpendicular magnetic field.",
    defaultBounds: { minX: -25, minY: -25, maxX: 25, maxY: 25 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#ffffff",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.arc(0, 0, 22, 0, Math.PI * 2), e.fillStyle = "#0f172a", e.fill(), e.strokeStyle = r, e.lineWidth = 2, e.stroke(), e.beginPath(), e.arc(4, 0, 12, 0.4, Math.PI * 1.6), e.strokeStyle = i, e.lineWidth = 1.5, e.stroke(), e.beginPath(), e.arc(-6, -2, 7, -1, Math.PI), e.strokeStyle = "#fbbf24", e.lineWidth = 1.2, e.stroke(), e.restore();
    }
  },
  // 12. MASS_SPECTROMETER
  {
    name: "mass_spectrometer",
    aliases: ["isotope_separator", "lorentz_deflector"],
    description: "Magnetic sector analyzer separating charged isotopes into circular arcs by mass-to-charge ratio.",
    defaultBounds: { minX: -30, minY: -25, maxX: 30, maxY: 25 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#f97316",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.rect(-26, 8, 12, 12), e.fillStyle = "#475569", e.fill(), e.beginPath(), e.arc(-14, 0, 22, Math.PI * 0.5, 0, !0), e.strokeStyle = r, e.lineWidth = 2, e.stroke(), e.beginPath(), e.arc(-14, 0, 16, Math.PI * 0.5, 0, !0), e.strokeStyle = i, e.lineWidth = 1.5, e.stroke(), e.restore();
    }
  },
  // 13. ELECTRON_SPIN
  {
    name: "electron_spin",
    aliases: ["spin_half", "intrinsic_angular_momentum"],
    description: "Fermion electron sphere rotating around spin vector S with intrinsic magnetic dipole moment.",
    defaultBounds: { minX: -25, minY: -30, maxX: 25, maxY: 30 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#fbbf24",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), e.beginPath(), e.arc(0, 4, 14, 0, Math.PI * 2), e.fillStyle = r, e.fill(), e.strokeStyle = "#ffffff", e.lineWidth = 1, e.stroke(), e.beginPath(), e.arc(0, 4, 18, 0.2, Math.PI * 0.9), e.strokeStyle = i, e.lineWidth = 2, e.stroke(), e.beginPath(), e.moveTo(0, 18), e.lineTo(0, -24), e.strokeStyle = "#ffffff", e.lineWidth = 2.5, e.stroke(), e.beginPath(), e.moveTo(-4, -18), e.lineTo(0, -26), e.lineTo(4, -18), e.fillStyle = "#ffffff", e.fill(), e.restore();
    }
  },
  // 14. ENERGY_LEVELS
  {
    name: "energy_levels",
    aliases: ["quantum_ladder", "state_transitions"],
    description: "Quantized energy eigenstate ladder with upward absorption or downward photon emission arrow.",
    defaultBounds: { minX: -25, minY: -30, maxX: 25, maxY: 30 },
    defaultColor: "#38bdf8",
    defaultSecondaryColor: "#ef4444",
    draw: (e, t) => {
      const { color: r, secondaryColor: i } = t;
      e.save(), [22, 6, -8, -20].forEach((n) => {
        e.beginPath(), e.moveTo(-20, n), e.lineTo(20, n), e.strokeStyle = r, e.lineWidth = 2, e.stroke();
      }), e.beginPath(), e.moveTo(6, 22), e.lineTo(6, -8), e.strokeStyle = i, e.lineWidth = 2.5, e.stroke(), e.beginPath(), e.moveTo(3, -2), e.lineTo(6, -9), e.lineTo(9, -2), e.fillStyle = i, e.fill(), e.restore();
    }
  }
];
function Pe(e, t, r, i = "#ffffff") {
  r ? (e.strokeStyle = t || i, e.stroke()) : (e.fillStyle = t, e.fill());
}
const rs = [
  // =========================================================================
  // 1. CAR — Aerodynamic vehicle with wheels, cabin, headlights & taillights
  // =========================================================================
  {
    name: "car",
    aliases: ["automobile", "sedan", "vehicle"],
    description: "Sleek aerodynamic car with wheels, windows, headlights, and chassis.",
    defaultBounds: { minX: -55, minY: -28, maxX: 55, maxY: 18 },
    defaultColor: "#38bdf8",
    // Vibrant cyan paint
    defaultSecondaryColor: "#1e293b",
    // Dark chassis / wheels
    draw: (e, t) => {
      const { color: r, secondaryColor: i, wireframe: a, props: n } = t, o = n.wheelColor ?? (a ? r : "#0f172a"), s = n.hubColor ?? "#94a3b8", l = n.windowColor ?? (a ? r : "rgba(186, 230, 253, 0.4)"), d = n.headlights !== !1;
      e.beginPath(), e.moveTo(-50, 4), e.lineTo(-50, -4), e.quadraticCurveTo(-46, -10, -32, -10), e.lineTo(-18, -24), e.lineTo(15, -24), e.lineTo(32, -8), e.lineTo(48, -4), e.quadraticCurveTo(52, 0, 52, 6), e.lineTo(42, 6), e.arc(30, 6, 12, 0, Math.PI, !0), e.lineTo(-18, 6), e.arc(-30, 6, 12, 0, Math.PI, !0), e.lineTo(-50, 6), e.closePath(), Pe(e, r, a), e.strokeStyle = a ? r : "#0284c7", e.lineWidth = 2, e.stroke(), a || (e.beginPath(), e.moveTo(-15, -22), e.lineTo(-3, -22), e.lineTo(-3, -9), e.lineTo(-14, -9), e.closePath(), e.fillStyle = l, e.fill(), e.strokeStyle = "rgba(255, 255, 255, 0.3)", e.lineWidth = 1.5, e.stroke(), e.beginPath(), e.moveTo(1, -22), e.lineTo(13, -22), e.lineTo(28, -9), e.lineTo(1, -9), e.closePath(), e.fillStyle = l, e.fill(), e.strokeStyle = "rgba(255, 255, 255, 0.3)", e.lineWidth = 1.5, e.stroke());
      const c = 10, f = (g, m) => {
        e.beginPath(), e.arc(g, m, c, 0, Math.PI * 2), Pe(e, o, a), e.strokeStyle = a ? r : "#334155", e.lineWidth = 2, e.stroke(), a || (e.beginPath(), e.arc(g, m, c * 0.55, 0, Math.PI * 2), e.fillStyle = s, e.fill(), e.beginPath(), e.arc(g, m, c * 0.25, 0, Math.PI * 2), e.fillStyle = "#0f172a", e.fill());
      };
      if (f(-30, 8), f(30, 8), d && (e.beginPath(), e.arc(-49, -2, 3, 0, Math.PI * 2), e.fillStyle = "#ef4444", e.fill(), e.beginPath(), e.arc(50, 0, 3.5, 0, Math.PI * 2), e.fillStyle = "#fbbf24", e.fill(), !a)) {
        e.save();
        const g = e.createRadialGradient(50, 0, 2, 75, 4, 30);
        g.addColorStop(0, "rgba(251, 191, 36, 0.35)"), g.addColorStop(1, "rgba(251, 191, 36, 0)"), e.fillStyle = g, e.beginPath(), e.moveTo(50, -2), e.lineTo(85, -12), e.lineTo(85, 16), e.lineTo(50, 4), e.closePath(), e.fill(), e.restore();
      }
    }
  },
  // =========================================================================
  // 2. BICYCLE — Complete frame, wheels with spokes, handlebars, saddle
  // =========================================================================
  {
    name: "bicycle",
    aliases: ["cycle", "bike"],
    description: "Road/track bicycle with diamond frame, spoked wheels, handlebars, and pedals.",
    defaultBounds: { minX: -48, minY: -36, maxX: 48, maxY: 24 },
    defaultColor: "#38bdf8",
    // Frame color
    defaultSecondaryColor: "#94a3b8",
    // Components / spokes
    draw: (e, t) => {
      const { color: r, secondaryColor: i, wireframe: a } = t, n = 18, o = { x: -28, y: 4 }, s = { x: 28, y: 4 }, l = { x: -2, y: 4 }, d = { x: -12, y: -18 }, c = { x: 18, y: -20 }, f = { x: 17, y: -28 }, g = { x: -15, y: -24 }, m = (w) => {
        if (e.beginPath(), e.arc(w.x, w.y, n, 0, Math.PI * 2), e.strokeStyle = i, e.lineWidth = 2.5, e.stroke(), !a) {
          e.strokeStyle = "rgba(148, 163, 184, 0.4)", e.lineWidth = 1;
          for (let k = 0; k < 8; k++) {
            const v = k * Math.PI / 4;
            e.beginPath(), e.moveTo(w.x, w.y), e.lineTo(w.x + Math.cos(v) * n, w.y + Math.sin(v) * n), e.stroke();
          }
          e.beginPath(), e.arc(w.x, w.y, 3, 0, Math.PI * 2), e.fillStyle = i, e.fill();
        }
      };
      m(o), m(s), e.beginPath(), e.strokeStyle = r, e.lineWidth = 3, e.lineCap = "round", e.lineJoin = "round", e.moveTo(l.x, l.y), e.lineTo(o.x, o.y), e.lineTo(d.x, d.y), e.lineTo(l.x, l.y), e.lineTo(c.x, c.y), e.moveTo(d.x, d.y), e.lineTo(c.x, c.y), e.stroke(), e.beginPath(), e.moveTo(c.x, c.y), e.lineTo(l.x, l.y), e.stroke(), e.beginPath(), e.strokeStyle = i, e.lineWidth = 2.5, e.moveTo(c.x, c.y), e.lineTo(s.x, s.y), e.stroke(), e.beginPath(), e.strokeStyle = "#f8fafc", e.lineWidth = 2.5, e.moveTo(c.x, c.y), e.lineTo(f.x, f.y), e.lineTo(f.x + 8, f.y), e.stroke(), e.beginPath(), e.strokeStyle = i, e.lineWidth = 2.5, e.moveTo(d.x, d.y), e.lineTo(g.x, g.y), e.stroke(), e.beginPath(), e.fillStyle = "#0f172a", e.strokeStyle = "#f8fafc", e.lineWidth = 1.5, e.ellipse(g.x, g.y, 8, 3, -0.1, 0, Math.PI * 2), e.fill(), e.stroke(), e.beginPath(), e.arc(l.x, l.y, 4, 0, Math.PI * 2), e.fillStyle = "#fbbf24", e.fill(), e.beginPath(), e.moveTo(l.x, l.y), e.lineTo(l.x + 6, l.y + 7), e.strokeStyle = i, e.lineWidth = 2, e.stroke();
    }
  },
  // =========================================================================
  // 3. CART — Physics lab / dynamics cart with wheels and collision bumper
  // =========================================================================
  {
    name: "cart",
    aliases: ["toy", "lab_cart", "dynamics_cart"],
    description: "Low-friction dynamics lab cart with bumper, wheels, and payload bed.",
    defaultBounds: { minX: -42, minY: -20, maxX: 42, maxY: 16 },
    defaultColor: "#2563eb",
    // Blue cart body
    defaultSecondaryColor: "#f59e0b",
    // Amber bumper / accent
    draw: (e, t) => {
      const { color: r, secondaryColor: i, wireframe: a, props: n } = t, o = n.mass ?? n.label ?? "M";
      e.beginPath(), e.roundRect(-36, -14, 72, 18, [4, 4, 2, 2]), Pe(e, r, a), e.strokeStyle = a ? r : "#38bdf8", e.lineWidth = 2, e.stroke(), e.beginPath(), e.strokeStyle = i, e.lineWidth = 3, e.lineCap = "round", e.moveTo(36, -5), e.lineTo(41, -5), e.stroke(), e.beginPath(), e.arc(41, -5, 3.5, 0, Math.PI * 2), e.fillStyle = i, e.fill(), e.beginPath(), e.moveTo(-36, -5), e.lineTo(-41, -5), e.stroke(), e.beginPath(), e.arc(-41, -5, 3.5, 0, Math.PI * 2), e.fillStyle = i, e.fill();
      const s = (l) => {
        e.beginPath(), e.arc(l, 8, 7, 0, Math.PI * 2), Pe(e, a ? r : "#0f172a", a), e.strokeStyle = "#94a3b8", e.lineWidth = 2, e.stroke(), a || (e.beginPath(), e.arc(l, 8, 2.5, 0, Math.PI * 2), e.fillStyle = "#f8fafc", e.fill());
      };
      s(-22), s(22), o && !a && (e.font = "bold 12px sans-serif", e.textAlign = "center", e.textBaseline = "middle", e.fillStyle = "#f8fafc", e.fillText(String(o), 0, -5));
    }
  },
  // =========================================================================
  // 4. ROCKET — Spacecraft fuselage, nose cone, stabilizing fins, thruster plume
  // =========================================================================
  {
    name: "rocket",
    aliases: ["spacecraft", "missile"],
    description: "Aerodynamic rocket with fuselage, nose cone, fins, and toggleable exhaust thrust.",
    defaultBounds: { minX: -26, minY: -50, maxX: 26, maxY: 48 },
    defaultColor: "#f1f5f9",
    // Hull white/silver
    defaultSecondaryColor: "#ef4444",
    // Red fins & nose
    draw: (e, t) => {
      const { color: r, secondaryColor: i, wireframe: a, props: n } = t;
      if (n.thrust !== !1 && !a) {
        e.save();
        const s = e.createLinearGradient(0, 22, 0, 48);
        s.addColorStop(0, "#fef08a"), s.addColorStop(0.4, "#f97316"), s.addColorStop(1, "rgba(239, 68, 68, 0)"), e.beginPath(), e.moveTo(-7, 22), e.quadraticCurveTo(-14, 34, 0, 48), e.quadraticCurveTo(14, 34, 7, 22), e.closePath(), e.fillStyle = s, e.fill(), e.restore();
      }
      e.beginPath(), e.moveTo(-8, 16), e.lineTo(-10, 22), e.lineTo(10, 22), e.lineTo(8, 16), e.closePath(), Pe(e, a ? r : "#334155", a), e.strokeStyle = "#94a3b8", e.lineWidth = 1.5, e.stroke(), e.beginPath(), e.moveTo(-12, 6), e.lineTo(-24, 20), e.lineTo(-12, 18), e.closePath(), e.moveTo(12, 6), e.lineTo(24, 20), e.lineTo(12, 18), e.closePath(), Pe(e, i, a), e.strokeStyle = a ? r : "#b91c1c", e.lineWidth = 1.5, e.stroke(), e.beginPath(), e.moveTo(-12, -22), e.lineTo(-12, 16), e.lineTo(12, 16), e.lineTo(12, -22), e.closePath(), Pe(e, r, a), e.strokeStyle = a ? r : "#cbd5e1", e.lineWidth = 2, e.stroke(), e.beginPath(), e.moveTo(-12, -22), e.quadraticCurveTo(-8, -40, 0, -48), e.quadraticCurveTo(8, -40, 12, -22), e.closePath(), Pe(e, i, a), e.strokeStyle = a ? r : "#b91c1c", e.lineWidth = 2, e.stroke(), a || (e.beginPath(), e.arc(0, -6, 5.5, 0, Math.PI * 2), e.fillStyle = "#0284c7", e.fill(), e.strokeStyle = "#38bdf8", e.lineWidth = 2, e.stroke(), e.beginPath(), e.arc(-1.5, -7.5, 2, 0, Math.PI * 2), e.fillStyle = "rgba(255, 255, 255, 0.7)", e.fill());
    }
  },
  // =========================================================================
  // 5. PENDULUM — Ceiling mount, suspension cord/rod, reflective weighted bob
  // =========================================================================
  {
    name: "pendulum",
    aliases: ["simple_pendulum", "oscillator"],
    description: "Suspended pendulum with mount pivot, suspension rod, and weighted bob.",
    defaultBounds: { minX: -35, minY: -45, maxX: 35, maxY: 45 },
    defaultColor: "#94a3b8",
    // Rod & mount
    defaultSecondaryColor: "#f59e0b",
    // Amber bob
    draw: (e, t) => {
      const { color: r, secondaryColor: i, wireframe: a, props: n } = t, o = n.angle ?? 0.25, s = n.length ?? 65, l = n.bobRadius ?? 12, d = -40, c = Math.sin(o) * s, f = d + Math.cos(o) * s;
      if (e.beginPath(), e.moveTo(-24, d), e.lineTo(24, d), e.strokeStyle = r, e.lineWidth = 3, e.stroke(), !a) {
        e.strokeStyle = "rgba(148, 163, 184, 0.5)", e.lineWidth = 1.5;
        for (let g = -20; g <= 20; g += 8)
          e.beginPath(), e.moveTo(g, d), e.lineTo(g + 5, d - 7), e.stroke();
      }
      e.beginPath(), e.arc(0, d, 3.5, 0, Math.PI * 2), e.fillStyle = "#f8fafc", e.fill(), !a && Math.abs(o) > 0.05 && (e.save(), e.beginPath(), e.setLineDash([4, 4]), e.moveTo(0, d), e.lineTo(0, d + s + 5), e.strokeStyle = "rgba(148, 163, 184, 0.35)", e.lineWidth = 1, e.stroke(), e.restore()), e.beginPath(), e.moveTo(0, d), e.lineTo(c, f), e.strokeStyle = r, e.lineWidth = 2, e.stroke(), e.beginPath(), e.arc(c, f, l, 0, Math.PI * 2), Pe(e, i, a), e.strokeStyle = a ? r : "#d97706", e.lineWidth = 2, e.stroke(), a || (e.beginPath(), e.arc(c - l * 0.35, f - l * 0.35, l * 0.35, 0, Math.PI * 2), e.fillStyle = "rgba(255, 255, 255, 0.55)", e.fill());
    }
  },
  // =========================================================================
  // 6. PULLEY — Bracket, grooved sheave wheel, hanging cables & masses
  // =========================================================================
  {
    name: "pulley",
    aliases: ["sheave", "atwood_pulley"],
    description: "Grooved pulley wheel on axle bracket with hanging cables and weights.",
    defaultBounds: { minX: -35, minY: -40, maxX: 35, maxY: 45 },
    defaultColor: "#94a3b8",
    // Wheel rim & bracket
    defaultSecondaryColor: "#38bdf8",
    // Hanging weights
    draw: (e, t) => {
      const { color: r, secondaryColor: i, wireframe: a, props: n } = t, o = n.radius ?? 18, s = -12, l = n.leftHeight ?? 38, d = n.rightHeight ?? 24;
      e.beginPath(), e.moveTo(0, -38), e.lineTo(0, s), e.strokeStyle = r, e.lineWidth = 3.5, e.stroke(), e.beginPath(), e.moveTo(-16, -38), e.lineTo(16, -38), e.strokeStyle = r, e.lineWidth = 3, e.stroke(), e.beginPath(), e.strokeStyle = "#f8fafc", e.lineWidth = 2, e.arc(0, s, o, Math.PI, 0, !1), e.stroke(), e.beginPath(), e.moveTo(-o, s), e.lineTo(-o, s + l), e.stroke(), e.beginPath(), e.moveTo(o, s), e.lineTo(o, s + d), e.stroke();
      const c = (f, g, m) => {
        e.beginPath(), e.roundRect(f - 18 / 2, g, 18, 16, 3), Pe(e, i, a), e.strokeStyle = "#0284c7", e.lineWidth = 1.5, e.stroke(), a || (e.font = "bold 10px sans-serif", e.fillStyle = "#f8fafc", e.textAlign = "center", e.textBaseline = "middle", e.fillText(m, f, g + 16 / 2));
      };
      c(-o, s + l, n.m1Label ?? "m₁"), c(o, s + d, n.m2Label ?? "m₂"), e.beginPath(), e.arc(0, s, o, 0, Math.PI * 2), Pe(e, a ? r : "#1e293b", a), e.strokeStyle = r, e.lineWidth = 2.5, e.stroke(), a || (e.beginPath(), e.arc(0, s, o * 0.65, 0, Math.PI * 2), e.strokeStyle = "rgba(255, 255, 255, 0.2)", e.lineWidth = 1.5, e.stroke(), e.beginPath(), e.arc(0, s, 3.5, 0, Math.PI * 2), e.fillStyle = "#f8fafc", e.fill());
    }
  },
  // =========================================================================
  // 7. SPRING_MASS — Helical coiled spring, anchor wall, attached mass block
  // =========================================================================
  {
    name: "spring_mass",
    aliases: ["spring", "harmonic_oscillator", "mass_spring"],
    description: "Helical coiled spring connected to an anchor wall and inertial mass block.",
    defaultBounds: { minX: -60, minY: -25, maxX: 60, maxY: 25 },
    defaultColor: "#94a3b8",
    // Spring coil
    defaultSecondaryColor: "#38bdf8",
    // Mass block
    draw: (e, t) => {
      const { color: r, secondaryColor: i, wireframe: a, props: n } = t, o = n.coils ?? 6, s = n.compression ?? 1, l = n.label ?? n.mass ?? "m", d = -52, c = 18 * s, f = 28, g = 28;
      if (e.beginPath(), e.moveTo(d, -22), e.lineTo(d, 22), e.strokeStyle = "#64748b", e.lineWidth = 3, e.stroke(), !a) {
        e.strokeStyle = "rgba(100, 116, 139, 0.4)", e.lineWidth = 1.5;
        for (let z = -18; z <= 18; z += 7)
          e.beginPath(), e.moveTo(d, z), e.lineTo(d - 6, z + 6), e.stroke();
      }
      const m = d, w = c, k = w - m, v = 10, C = (k - v * 2) / (o * 2), A = 12;
      e.beginPath(), e.moveTo(m, 0), e.lineTo(m + v, 0);
      for (let z = 0; z < o * 2; z++) {
        const I = m + v + C * (z + 0.5), B = z % 2 === 0 ? -A : A;
        e.lineTo(I, B);
      }
      e.lineTo(w - v, 0), e.lineTo(w, 0), e.strokeStyle = r, e.lineWidth = 2.5, e.lineCap = "round", e.lineJoin = "round", e.stroke(), e.beginPath(), e.roundRect(w, -g / 2, f, g, 4), Pe(e, i, a), e.strokeStyle = a ? r : "#0284c7", e.lineWidth = 2, e.stroke(), !a && l && (e.font = "bold 13px sans-serif", e.fillStyle = "#f8fafc", e.textAlign = "center", e.textBaseline = "middle", e.fillText(String(l), w + f / 2, 0));
    }
  },
  // =========================================================================
  // 8. BEAKER — Laboratory glass beaker with graduations and fluid fill
  // =========================================================================
  {
    name: "beaker",
    aliases: ["glassware", "flask", "fluid_container"],
    description: "Graduated laboratory beaker with measurement marks and configurable fluid fill.",
    defaultBounds: { minX: -28, minY: -36, maxX: 28, maxY: 34 },
    defaultColor: "#94a3b8",
    // Glass outline
    defaultSecondaryColor: "#38bdf8",
    // Liquid fill
    draw: (e, t) => {
      const { color: r, secondaryColor: i, wireframe: a, props: n } = t, o = Math.max(0, Math.min(1, n.fillLevel ?? 0.65)), s = 22, l = -30, d = 28, c = 5;
      if (o > 0.02 && !a) {
        const f = d - (d - l - 6) * o;
        e.save(), e.beginPath(), e.moveTo(-s + c, d), e.quadraticCurveTo(s - c, d, s - c, d), e.lineTo(s - 2, f), e.quadraticCurveTo(0, f + 3, -s + 2, f), e.closePath(), e.fillStyle = i, e.globalAlpha = t.opacity * (n.liquidOpacity ?? 0.7), e.fill(), e.beginPath(), e.ellipse(0, f, s - 2, 3, 0, 0, Math.PI * 2), e.strokeStyle = "rgba(255, 255, 255, 0.4)", e.lineWidth = 1.5, e.stroke(), e.restore();
      }
      if (e.beginPath(), e.moveTo(-s - 4, l - 2), e.lineTo(-s, l + 2), e.lineTo(-s, d - c), e.quadraticCurveTo(-s, d, -s + c, d), e.lineTo(s - c, d), e.quadraticCurveTo(s, d, s, d - c), e.lineTo(s, l), e.lineTo(s + 2, l - 2), e.strokeStyle = r, e.lineWidth = 2.5, e.lineCap = "round", e.stroke(), e.beginPath(), e.ellipse(0, l, s, 3, 0, 0, Math.PI * 2), e.strokeStyle = "rgba(255, 255, 255, 0.35)", e.lineWidth = 1.5, e.stroke(), !a) {
        e.strokeStyle = "rgba(255, 255, 255, 0.6)", e.lineWidth = 1.5;
        const f = d - l - 10;
        for (let g = 1; g <= 3; g++) {
          const m = d - f / 4 * g;
          e.beginPath(), e.moveTo(-s + 2, m), e.lineTo(-s + 8, m), e.stroke();
        }
      }
    }
  },
  // =========================================================================
  // 9. BATTERY — DC voltage cell with positive/negative poles & charge bar
  // =========================================================================
  {
    name: "battery",
    aliases: ["dc_source", "cell", "power_cell"],
    description: "DC electrical cell with positive/negative terminals and charge level.",
    defaultBounds: { minX: -36, minY: -18, maxX: 38, maxY: 18 },
    defaultColor: "#334155",
    // Casing
    defaultSecondaryColor: "#10b981",
    // Emerald charge level
    draw: (e, t) => {
      const { color: r, secondaryColor: i, wireframe: a, props: n } = t, o = Math.max(0, Math.min(1, n.chargeLevel ?? 0.75));
      if (e.beginPath(), e.roundRect(28, -7, 6, 14, [0, 2, 2, 0]), Pe(e, a ? r : "#94a3b8", a), e.strokeStyle = "#cbd5e1", e.lineWidth = 1.5, e.stroke(), e.beginPath(), e.roundRect(-30, -15, 58, 30, 4), Pe(e, r, a), e.strokeStyle = a ? r : "#64748b", e.lineWidth = 2, e.stroke(), o > 0.05 && !a) {
        const l = 44 * o;
        e.beginPath(), e.roundRect(-24, -9, l, 18, 2), e.fillStyle = i, e.fill();
      }
      a || (e.font = "bold 12px sans-serif", e.textAlign = "center", e.textBaseline = "middle", e.fillStyle = "#f8fafc", e.fillText("+", 20, 0), e.fillText("−", -20, 0));
    }
  },
  // =========================================================================
  // 10. TELESCOPE — Refractor optical barrel on tripod stand
  // =========================================================================
  {
    name: "telescope",
    aliases: ["refractor", "optics_tube"],
    description: "Astronomical refractor telescope on tripod mount with objective hood.",
    defaultBounds: { minX: -42, minY: -32, maxX: 42, maxY: 38 },
    defaultColor: "#e2e8f0",
    // Optical tube
    defaultSecondaryColor: "#0284c7",
    // Tripod & mount
    draw: (e, t) => {
      const { color: r, secondaryColor: i, wireframe: a } = t, n = { x: 0, y: 0 };
      e.beginPath(), e.strokeStyle = i, e.lineWidth = 2.5, e.lineCap = "round", e.moveTo(n.x, n.y), e.lineTo(-26, 35), e.moveTo(n.x, n.y), e.lineTo(0, 36), e.moveTo(n.x, n.y), e.lineTo(26, 35), e.stroke(), e.beginPath(), e.moveTo(-16, 20), e.lineTo(16, 20), e.strokeStyle = "rgba(255, 255, 255, 0.4)", e.lineWidth = 1.5, e.stroke(), e.beginPath(), e.arc(n.x, n.y, 4.5, 0, Math.PI * 2), e.fillStyle = "#0f172a", e.strokeStyle = i, e.lineWidth = 2, e.fill(), e.stroke(), e.save(), e.translate(n.x, n.y), e.rotate(-0.38), e.beginPath(), e.moveTo(-26, -6), e.lineTo(28, -8), e.lineTo(28, 8), e.lineTo(-26, 6), e.closePath(), Pe(e, r, a), e.strokeStyle = a ? r : "#38bdf8", e.lineWidth = 2, e.stroke(), e.beginPath(), e.roundRect(28, -10, 8, 20, 2), Pe(e, i, a), e.strokeStyle = "#f8fafc", e.lineWidth = 1.5, e.stroke(), e.beginPath(), e.rect(-32, -4, 6, 8), Pe(e, a ? r : "#334155", a), e.stroke(), e.beginPath(), e.rect(-36, -3, 4, 6), Pe(e, a ? r : "#0f172a", a), e.stroke(), e.restore();
    }
  }
], is = [
  ...rs,
  ...Uo,
  ...Vo,
  ...jo,
  ...Ko,
  ...Zo,
  ...Jo,
  ...Qo,
  ...xo,
  ...es,
  ...ts
], we = class we {
  static initBuiltIns() {
    if (!we.initialized) {
      we.initialized = !0;
      for (const t of is)
        we.register(t);
    }
  }
  /**
   * Register an asset model definition.
   */
  static register(t) {
    const r = t.name.toLowerCase();
    if (we.models.set(r, t), t.aliases)
      for (const i of t.aliases)
        we.models.set(i.toLowerCase(), t);
  }
  /**
   * Get an asset model definition by name or alias.
   */
  static get(t) {
    if (we.initialized || we.initBuiltIns(), !!t)
      return we.models.get(t.toLowerCase());
  }
  /**
   * Check if an asset model exists by name or alias.
   */
  static has(t) {
    return we.initialized || we.initBuiltIns(), t ? we.models.has(t.toLowerCase()) : !1;
  }
  /**
   * List all unique primary registered model names.
   */
  static list() {
    we.initialized || we.initBuiltIns();
    const t = /* @__PURE__ */ new Set();
    for (const r of we.models.values())
      t.add(r.name);
    return Array.from(t);
  }
  /**
   * Reset or clear custom models (primarily for test isolation).
   */
  static reset() {
    we.models.clear(), we.initialized = !1, we.initBuiltIns();
  }
};
b(we, "models", /* @__PURE__ */ new Map()), b(we, "initialized", !1);
let st = we;
st.initBuiltIns();
class ir extends He {
  constructor(r = {}) {
    super();
    b(this, "type", "asset");
    b(this, "model");
    b(this, "scaleX", 1);
    b(this, "scaleY", 1);
    b(this, "color", "#38bdf8");
    b(this, "secondaryColor", "#94a3b8");
    b(this, "flipX", !1);
    b(this, "flipY", !1);
    b(this, "wireframe", !1);
    b(this, "props", {});
    this.model = r.model ?? "car";
    const i = st.get(this.model);
    this.color = r.color ?? (i == null ? void 0 : i.defaultColor) ?? "#38bdf8", this.secondaryColor = r.secondaryColor ?? (i == null ? void 0 : i.defaultSecondaryColor) ?? "#94a3b8", r.scale !== void 0 && (Array.isArray(r.scale) ? (this.scaleX = r.scale[0], this.scaleY = r.scale[1]) : (this.scaleX = r.scale, this.scaleY = r.scale)), r.scaleX !== void 0 && (this.scaleX = r.scaleX), r.scaleY !== void 0 && (this.scaleY = r.scaleY), r.flipX !== void 0 && (this.flipX = r.flipX), r.flipY !== void 0 && (this.flipY = r.flipY), r.wireframe !== void 0 && (this.wireframe = r.wireframe), r.opacity !== void 0 && (this.opacity = r.opacity), r.props && typeof r.props == "object" && Object.assign(this.props, r.props);
    const a = /* @__PURE__ */ new Set([
      "model",
      "scale",
      "scaleX",
      "scaleY",
      "color",
      "secondaryColor",
      "strokeColor",
      "strokeWidth",
      "flipX",
      "flipY",
      "wireframe",
      "opacity",
      "visible",
      "props"
    ]);
    for (const [n, o] of Object.entries(r))
      a.has(n) || (this.props[n] = o);
  }
  getLocalBounds(r) {
    const i = r ?? new Ae(), a = st.get(this.model), n = (a == null ? void 0 : a.defaultBounds) ?? { minX: -25, minY: -25, maxX: 25, maxY: 25 }, o = Math.abs(this.scaleX), s = Math.abs(this.scaleY);
    let l = n.minX * o, d = n.maxX * o, c = n.minY * s, f = n.maxY * s;
    if (this.flipX) {
      const g = l;
      l = -d, d = -g;
    }
    if (this.flipY) {
      const g = c;
      c = -f, f = -g;
    }
    return i.min.set(l, c), i.max.set(d, f), i;
  }
  draw(r, i) {
    var s, l;
    if (!this.visible || this.opacity <= 0) return;
    const a = st.get(this.model);
    r.save(), this.opacity < 1 && (r.globalAlpha *= this.opacity);
    const n = (this.flipX ? -1 : 1) * this.scaleX, o = (this.flipY ? -1 : 1) * this.scaleY;
    if ((n !== 1 || o !== 1) && r.scale(n, o), a) {
      const d = {
        scaleX: this.scaleX,
        scaleY: this.scaleY,
        color: this.color,
        secondaryColor: this.secondaryColor,
        strokeColor: ((s = this.stroke) == null ? void 0 : s.color) ?? "#ffffff",
        strokeWidth: ((l = this.stroke) == null ? void 0 : l.width) ?? 2,
        wireframe: this.wireframe,
        opacity: this.opacity,
        props: this.props
      };
      a.draw(r, d, i);
    } else
      r.strokeStyle = "#ef4444", r.lineWidth = 2, r.strokeRect(-25, -25, 50, 50), r.font = "bold 10px sans-serif", r.fillStyle = "#ef4444", r.textAlign = "center", r.textBaseline = "middle", r.fillText(`? ${this.model}`, 0, 0);
    r.restore();
  }
}
class as extends He {
  constructor(r = {}) {
    super();
    b(this, "type", "parabolic_arc");
    b(this, "start");
    b(this, "end");
    b(this, "height");
    b(this, "label");
    b(this, "labelColor");
    b(this, "labelBackground");
    b(this, "labelFontSize");
    b(this, "showBadge");
    this.fill = null, Array.isArray(r.start) ? this.start = new V(r.start[0], r.start[1]) : r.start && typeof r.start.clone == "function" ? this.start = r.start.clone() : r.start && typeof r.start == "object" ? this.start = new V(r.start.x ?? 0, r.start.y ?? 0) : this.start = new V(0, 0), Array.isArray(r.end) ? this.end = new V(r.end[0], r.end[1]) : r.end && typeof r.end.clone == "function" ? this.end = r.end.clone() : r.end && typeof r.end == "object" ? this.end = new V(r.end.x ?? 100, r.end.y ?? 0) : this.end = new V(100, 0), this.height = r.height ?? 40, this.label = r.label, this.labelColor = r.labelColor ?? "#ffffff", this.labelBackground = r.labelBackground ?? "rgba(15, 23, 42, 0.9)", this.labelFontSize = r.labelFontSize ?? 11, this.showBadge = r.showBadge ?? !!r.label, this.stroke = {
      color: r.color ?? "#38bdf8",
      width: r.width ?? 2.5,
      dash: r.dash,
      cap: r.cap ?? "round"
    };
  }
  getLocalBounds(r = new Ae()) {
    var m;
    const i = (((m = this.stroke) == null ? void 0 : m.width) ?? 1) * 0.5, a = Math.min(this.start.x, this.end.x) - i, n = Math.max(this.start.x, this.end.x) + i, o = Math.min(this.start.y, this.end.y), s = Math.max(this.start.y, this.end.y), l = (this.start.y + this.end.y) * 0.5 - this.height, d = Math.abs(this.end.x - this.start.x), c = this.showBadge && !!this.label && d >= 30, f = Math.min(o, l) - i - (c ? 16 : 0), g = s + i;
    return r.set(a, f, n, g);
  }
  draw(r, i, a = 1) {
    if (!this.visible || this.opacity <= 0) return;
    r.save(), this.opacity < 1 && (r.globalAlpha *= this.opacity);
    const n = this.stroke;
    n && (r.strokeStyle = n.color ?? "#38bdf8", r.lineWidth = n.width ?? 2.5, r.lineCap = n.cap ?? "round", n.dash && n.dash.length > 0 ? r.setLineDash(n.dash) : r.setLineDash([]));
    const o = (this.start.x + this.end.x) * 0.5, s = (this.start.y + this.end.y) * 0.5, l = s - this.height * 2;
    r.beginPath(), r.moveTo(this.start.x, this.start.y), r.quadraticCurveTo(o, l, this.end.x, this.end.y), r.stroke();
    const d = Math.abs(this.end.x - this.start.x);
    if (this.showBadge && this.label && d >= 30) {
      r.setLineDash([]);
      const c = s - this.height;
      let f = this.labelFontSize;
      a > 0 && a < 1 && (f = Math.max(11, this.labelFontSize * Math.pow(a, 0.25)) / a);
      const g = f / this.labelFontSize;
      r.font = `bold ${f}px system-ui, sans-serif`;
      const w = r.measureText(this.label).width, k = 7 * g, v = w + k * 2, M = f + 6 * g, C = o - v * 0.5, A = c - M - 3 * g;
      r.fillStyle = this.labelBackground, r.strokeStyle = (n == null ? void 0 : n.color) ?? "#38bdf8", r.lineWidth = 1;
      const z = 6 * g;
      typeof r.roundRect == "function" ? (r.beginPath(), r.roundRect(C, A, v, M, z), r.fill(), r.stroke()) : (r.fillRect(C, A, v, M), r.strokeRect(C, A, v, M)), r.fillStyle = this.labelColor, r.textAlign = "center", r.textBaseline = "middle", r.fillText(this.label, o, A + M * 0.5);
    }
    r.restore();
  }
}
const ie = class ie {
  static initBuiltIns() {
    ie.initialized || (ie.initialized = !0, ie.register("circle", (t) => new Re({
      radius: t.radius,
      fill: t.fill,
      stroke: t.stroke,
      strokeWidth: t.strokeWidth
    })), ie.register("rectangle", (t) => new ba({
      width: t.width,
      height: t.height,
      cornerRadius: t.cornerRadius,
      anchor: t.anchor,
      fill: t.fill,
      stroke: t.stroke,
      strokeWidth: t.strokeWidth
    })), ie.register("line", (t) => new ye({
      start: t.start,
      end: t.end,
      color: t.color,
      width: t.width,
      dash: t.dash,
      cap: t.cap
    })), ie.register("arrow", (t) => new bt({
      start: t.start,
      end: t.end,
      color: t.color,
      width: t.width,
      headLength: t.headLength,
      doubleHeaded: t.doubleHeaded
    })), ie.register("text", (t) => new qe({
      text: t.text,
      fontSize: t.fontSize,
      fontFamily: t.fontFamily,
      fontWeight: t.fontWeight,
      color: t.color,
      background: t.background,
      padding: t.padding,
      cornerRadius: t.cornerRadius,
      align: t.align,
      baseline: t.baseline,
      responsive: t.responsive,
      minScreenFontSize: t.minScreenFontSize
    })), ie.register("polygon", (t) => new wa({
      points: t.points,
      fill: t.fill,
      stroke: t.stroke,
      strokeWidth: t.strokeWidth,
      opacity: t.opacity
    })), ie.register("path", (t) => new $0({
      points: t.points,
      color: t.color,
      stroke: t.stroke,
      width: t.width,
      strokeWidth: t.strokeWidth,
      dash: t.dash,
      cap: t.cap,
      join: t.join,
      fill: t.fill,
      closed: t.closed,
      opacity: t.opacity
    })), ie.register("mathtex", (t) => new c0(t.tex, {
      fontSize: t.fontSize,
      color: t.color,
      displayMode: t.displayMode,
      background: t.background,
      padding: t.padding,
      border: t.border,
      borderRadius: t.borderRadius,
      align: t.align,
      opacity: t.opacity
    })), ie.register("asset", (t) => new ir(t)), ie.register("parabolic_arc", (t) => new as(t)));
  }
  static register(t, r) {
    const i = t.toLowerCase();
    typeof r == "function" ? ie.registrations.set(i, { factory: r }) : ie.registrations.set(i, r);
  }
  static create(t) {
    if (ie.initialized || ie.initBuiltIns(), !t || !t.type) return null;
    const r = ie.registrations.get(t.type.toLowerCase());
    return r ? r.factory(t) : null;
  }
  static getDrawHandler(t) {
    var r;
    return ie.initialized || ie.initBuiltIns(), (r = ie.registrations.get(t.toLowerCase())) == null ? void 0 : r.drawHandler;
  }
  static has(t) {
    return ie.initialized || ie.initBuiltIns(), ie.registrations.has(t.toLowerCase());
  }
  static listRegisteredTypes() {
    return ie.initialized || ie.initBuiltIns(), Array.from(ie.registrations.keys());
  }
};
b(ie, "registrations", /* @__PURE__ */ new Map()), b(ie, "initialized", !1);
let mt = ie;
mt.initBuiltIns();
class pr {
  constructor() {
    b(this, "name", "canvas2d");
    b(this, "stats", {
      drawCalls: 0,
      primitiveCount: 0,
      frameTimeMs: 0
    });
    b(this, "canvas", null);
    b(this, "ctx", null);
    b(this, "dpr", 1);
    b(this, "width", 0);
    b(this, "height", 0);
    b(this, "startTime", 0);
    b(this, "fitScale", 1);
    b(this, "fitOffsetX", 0);
    b(this, "fitOffsetY", 0);
  }
  get viewportWidth() {
    return this.width;
  }
  get viewportHeight() {
    return this.height;
  }
  init(t) {
    this.canvas = t;
    const r = t.getContext("2d", { alpha: !0 });
    if (!r)
      throw new Error("Unable to obtain Canvas2D context.");
    this.ctx = r;
  }
  resize(t, r, i = window.devicePixelRatio || 1) {
    this.width = t, this.height = r, this.dpr = i, this.canvas && (this.canvas.width = Math.round(t * i), this.canvas.height = Math.round(r * i), this.canvas.style.position !== "absolute" && (this.canvas.style.width = `${t}px`, this.canvas.style.height = `${r}px`));
  }
  beginFrame(t) {
    this.startTime = performance.now(), this.stats.drawCalls = 0, this.stats.primitiveCount = 0, !(!this.ctx || !this.canvas) && (this.ctx.setTransform(1, 0, 0, 1, 0, 0), t && t !== "transparent" && t !== "none" ? (this.ctx.fillStyle = t, this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height), this.stats.drawCalls++) : this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height));
  }
  renderScene(t) {
    if (this.ctx) {
      if (t.width > 0 && t.height > 0 && this.width > 0 && this.height > 0) {
        const r = this.width / t.width, i = this.height / t.height;
        this.fitScale = Math.min(r, i), this.fitOffsetX = (this.width - t.width * this.fitScale) / 2, this.fitOffsetY = (this.height - t.height * this.fitScale) / 2;
      } else
        this.fitScale = 1, this.fitOffsetX = 0, this.fitOffsetY = 0;
      t.update(0), this.renderEntity(t.root);
    }
  }
  renderEntity(t) {
    if (!t.visible || t.computedOpacity <= 0) return;
    const r = this.ctx;
    if (!r) return;
    const i = t.transform.worldMatrix.data, a = this.dpr, n = this.fitScale, o = n * a, s = i[0] * o, l = i[1] * o, d = i[3] * o, c = i[4] * o, f = (i[6] * n + this.fitOffsetX) * a, g = (i[7] * n + this.fitOffsetY) * a;
    r.save(), r.setTransform(s, l, d, c, f, g), r.globalAlpha = t.computedOpacity;
    for (const m of t.primitives)
      m.visible && (this.drawPrimitive(m, t), this.stats.primitiveCount++);
    r.restore();
    for (const m of t.children)
      this.renderEntity(m);
  }
  drawPrimitive(t, r) {
    var a, n, o, s, l, d, c, f, g;
    const i = this.ctx;
    if (i)
      switch (t.type) {
        case "circle": {
          const m = t;
          i.beginPath(), i.arc(0, 0, m.radius, m.startAngle, m.endAngle), m.fill && (i.fillStyle = m.fill.color, i.fill(), this.stats.drawCalls++), m.stroke && (i.strokeStyle = m.stroke.color, i.lineWidth = m.stroke.width, i.stroke(), this.stats.drawCalls++);
          break;
        }
        case "rectangle": {
          const m = t, w = -m.width * m.anchor.x, k = -m.height * m.anchor.y, v = m.width, M = m.height;
          i.beginPath(), m.cornerRadius > 0 && typeof i.roundRect == "function" ? i.roundRect(w, k, v, M, m.cornerRadius) : i.rect(w, k, v, M), m.fill && (i.fillStyle = m.fill.color, i.fill(), this.stats.drawCalls++), m.stroke && (i.strokeStyle = m.stroke.color, i.lineWidth = m.stroke.width, i.stroke(), this.stats.drawCalls++);
          break;
        }
        case "line": {
          const m = t;
          i.beginPath(), (a = m.stroke) != null && a.dash ? i.setLineDash(m.stroke.dash) : i.setLineDash([]), i.lineCap = ((n = m.stroke) == null ? void 0 : n.cap) ?? "round", i.strokeStyle = ((o = m.stroke) == null ? void 0 : o.color) ?? "#38bdf8", i.lineWidth = ((s = m.stroke) == null ? void 0 : s.width) ?? 2, i.moveTo(m.start.x, m.start.y), i.lineTo(m.end.x, m.end.y), i.stroke(), this.stats.drawCalls++;
          break;
        }
        case "arrow": {
          const m = t, w = m.end.x - m.start.x, k = m.end.y - m.start.y, v = Math.atan2(k, w), M = Math.hypot(w, k);
          if (i.save(), i.beginPath(), i.strokeStyle = ((l = m.stroke) == null ? void 0 : l.color) ?? "#f59e0b", i.fillStyle = ((d = m.stroke) == null ? void 0 : d.color) ?? "#f59e0b", i.lineWidth = ((c = m.stroke) == null ? void 0 : c.width) ?? 3, i.lineCap = "round", i.lineJoin = "round", i.moveTo(m.start.x, m.start.y), i.lineTo(m.end.x, m.end.y), i.stroke(), this.stats.drawCalls++, M > 5) {
            const C = m.headLength, A = m.headAngle, z = m.end.x - C * Math.cos(v - A), I = m.end.y - C * Math.sin(v - A), B = m.end.x - C * Math.cos(v + A), $ = m.end.y - C * Math.sin(v + A);
            if (i.beginPath(), i.moveTo(m.end.x, m.end.y), i.lineTo(z, I), i.lineTo(B, $), i.closePath(), i.fill(), this.stats.drawCalls++, m.doubleHeaded) {
              const R = m.start.x + C * Math.cos(v - A), Y = m.start.y + C * Math.sin(v - A), q = m.start.x + C * Math.cos(v + A), K = m.start.y + C * Math.sin(v + A);
              i.beginPath(), i.moveTo(m.start.x, m.start.y), i.lineTo(R, Y), i.lineTo(q, K), i.closePath(), i.fill(), this.stats.drawCalls++;
            }
          }
          i.restore();
          break;
        }
        case "text": {
          const m = t;
          let w = 1;
          if (r) {
            const C = r.transform.worldMatrix.data;
            w = Math.hypot(C[0], C[1]) || 1;
          }
          const k = (this.fitScale || 1) * w;
          let v = m.fontSize;
          if (m.responsive !== !1 && k > 0 && k < 1) {
            const C = m.minScreenFontSize ?? Math.max(11, Math.min(12.5, m.fontSize * 0.85));
            v = Math.max(C, m.fontSize * Math.pow(k, 0.25)) / k;
          }
          i.font = `${m.fontWeight} ${v}px ${m.fontFamily}`, i.textAlign = m.align, i.textBaseline = m.baseline;
          const M = v / m.fontSize;
          if (m.background) {
            const C = i.measureText(m.text), A = m.padding * M, z = C.width, I = v;
            let B = 0;
            m.align === "center" ? B = -z * 0.5 - A : m.align === "right" ? B = -z - A : B = -A;
            let $ = 0;
            m.baseline === "middle" ? $ = -I * 0.5 - A : m.baseline === "bottom" || m.baseline === "alphabetic" ? $ = -I - A : $ = -A;
            const R = m.cornerRadius * M;
            i.fillStyle = m.background, R > 0 && typeof i.roundRect == "function" ? (i.beginPath(), i.roundRect(B, $, z + A * 2, I + A * 2, R), i.fill()) : i.fillRect(B, $, z + A * 2, I + A * 2), this.stats.drawCalls++;
          }
          i.fillStyle = ((f = m.fill) == null ? void 0 : f.color) ?? "#f8fafc", i.fillText(m.text, 0, 0), this.stats.drawCalls++;
          break;
        }
        case "particles": {
          const m = t, w = m.count, k = m.positions, v = m.radius, M = ((g = m.fill) == null ? void 0 : g.color) ?? "#38bdf8";
          i.fillStyle = M, i.beginPath();
          for (let C = 0; C < w; C++) {
            const A = C * 2, z = k[A], I = k[A + 1];
            i.moveTo(z + v, I), i.arc(z, I, v, 0, Math.PI * 2);
          }
          i.fill(), this.stats.drawCalls++;
          break;
        }
        case "polygon": {
          const m = t;
          if (m.points.length < 3) break;
          i.save(), m.opacity !== void 0 && m.opacity !== 1 && (i.globalAlpha *= m.opacity), i.beginPath(), i.moveTo(m.points[0].x, m.points[0].y);
          for (let w = 1; w < m.points.length; w++)
            i.lineTo(m.points[w].x, m.points[w].y);
          i.closePath(), m.fill && (i.fillStyle = m.fill.color, i.fill(), this.stats.drawCalls++), m.stroke && (i.strokeStyle = m.stroke.color, i.lineWidth = m.stroke.width, i.lineCap = m.stroke.cap ?? "round", i.lineJoin = m.stroke.join ?? "round", i.stroke(), this.stats.drawCalls++), i.restore();
          break;
        }
        case "path": {
          const m = t;
          if (m.points.length < 2) break;
          i.save(), m.opacity !== void 0 && m.opacity !== 1 && (i.globalAlpha *= m.opacity);
          const w = m.stroke;
          if (w != null && w.dash && w.dash.length > 0 ? i.setLineDash(w.dash) : i.setLineDash([]), i.strokeStyle = (w == null ? void 0 : w.color) ?? "#0ea5e9", i.lineWidth = (w == null ? void 0 : w.width) ?? 3, i.lineCap = (w == null ? void 0 : w.cap) ?? "round", i.lineJoin = (w == null ? void 0 : w.join) ?? "round", i.beginPath(), i.moveTo(m.points[0].x, m.points[0].y), m.points.length === 2)
            i.lineTo(m.points[1].x, m.points[1].y);
          else {
            const k = m.points, v = k.length;
            for (let M = 0; M < v - 1; M++) {
              const C = k[M === 0 ? 0 : M - 1], A = k[M], z = k[M + 1], I = k[M + 2 < v ? M + 2 : v - 1], B = A.x + (z.x - C.x) / 6, $ = A.y + (z.y - C.y) / 6, R = z.x - (I.x - A.x) / 6, Y = z.y - (I.y - A.y) / 6;
              i.bezierCurveTo(B, $, R, Y, z.x, z.y);
            }
          }
          m.closed && i.closePath(), m.fill && (i.fillStyle = m.fill.color, i.fill(), this.stats.drawCalls++), i.stroke(), this.stats.drawCalls++, i.restore();
          break;
        }
        default: {
          const m = mt.getDrawHandler(t.type);
          m ? (m(i, t, this.dpr, this.fitScale), this.stats.drawCalls++) : typeof t.draw == "function" && (t.draw(i, this.dpr, this.fitScale), this.stats.drawCalls++);
          break;
        }
      }
  }
  endFrame() {
    this.stats.frameTimeMs = performance.now() - this.startTime;
  }
  dispose() {
    this.ctx = null, this.canvas = null;
  }
}
class vi {
  constructor(t) {
    b(this, "scene");
    b(this, "renderer");
    b(this, "canvas");
    b(this, "isRunning", !1);
    b(this, "rafId", null);
    b(this, "lastTime", 0);
    b(this, "resizeObserver", null);
    b(this, "resizeTarget", null);
    b(this, "tickCallbacks", []);
    b(this, "canvasReplacedCallbacks", []);
    b(this, "loop", (t) => {
      if (!this.isRunning) return;
      const r = Math.min((t - this.lastTime) / 1e3, 0.1);
      this.lastTime = t;
      for (const i of this.tickCallbacks)
        i(r);
      this.scene.update(r), this.render(), typeof requestAnimationFrame < "u" && (this.rafId = requestAnimationFrame(this.loop));
    });
    b(this, "handleResize", () => {
      const t = this.resizeTarget || typeof document < "u" && this.canvas.parentElement || this.canvas, r = typeof t.getBoundingClientRect == "function" ? t.getBoundingClientRect() : { width: this.canvas.width, height: this.canvas.height }, i = Math.floor(r.width) || this.scene.width, a = Math.floor(r.height) || this.scene.height, n = typeof window < "u" && window.devicePixelRatio || 1;
      this.renderer.resize(i, a, n), this.isRunning || this.render();
    });
    this.canvas = t.canvas, this.scene = t.scene ?? new ti(), this.renderer = t.renderer ?? new pr(), this.renderer.init(this.canvas), t.autoResize !== !1 && this.setupAutoResize();
  }
  onCanvasReplaced(t) {
    return this.canvasReplacedCallbacks.push(t), () => {
      const r = this.canvasReplacedCallbacks.indexOf(t);
      r !== -1 && this.canvasReplacedCallbacks.splice(r, 1);
    };
  }
  setRenderer(t) {
    if (this.renderer !== t) {
      if (this.renderer.dispose(), typeof document < "u" && this.canvas && this.canvas.parentElement) {
        this.resizeObserver && this.resizeTarget && this.resizeObserver.unobserve(this.resizeTarget);
        const r = this.canvas, i = r.parentElement;
        if (i) {
          const a = document.createElement("canvas");
          a.id = r.id, a.className = r.className, a.style.cssText = r.style.cssText, a.width = r.width, a.height = r.height, i.replaceChild(a, r), this.canvas = a, this.resizeTarget = i || this.canvas, this.resizeObserver && this.resizeObserver.observe(this.resizeTarget);
          for (const n of this.canvasReplacedCallbacks)
            n(a);
        }
      }
      this.renderer = t, this.renderer.init(this.canvas), this.handleResize();
    }
  }
  onTick(t) {
    return this.tickCallbacks.push(t), () => {
      const r = this.tickCallbacks.indexOf(t);
      r !== -1 && this.tickCallbacks.splice(r, 1);
    };
  }
  start() {
    this.isRunning || (this.isRunning = !0, this.lastTime = performance.now(), this.loop(this.lastTime));
  }
  stop() {
    this.isRunning = !1, this.rafId !== null && (typeof cancelAnimationFrame < "u" && cancelAnimationFrame(this.rafId), this.rafId = null);
  }
  step(t) {
    for (const r of this.tickCallbacks)
      r(t);
    this.scene.update(t), this.render();
  }
  render() {
    this.renderer.beginFrame(this.scene.backgroundColor), this.renderer.renderScene(this.scene), this.renderer.endFrame();
  }
  resize() {
    this.handleResize();
  }
  setupAutoResize() {
    this.resizeTarget = typeof document < "u" && this.canvas.parentElement || this.canvas, typeof ResizeObserver < "u" ? (this.resizeObserver = new ResizeObserver(() => {
      this.handleResize();
    }), this.resizeObserver.observe(this.resizeTarget)) : typeof window < "u" && window.addEventListener("resize", this.handleResize), this.handleResize();
  }
  dispose() {
    this.stop(), this.resizeObserver ? (this.resizeObserver.disconnect(), this.resizeObserver = null, this.resizeTarget = null) : typeof window < "u" && window.removeEventListener("resize", this.handleResize), this.renderer.dispose();
  }
}
const Ge = class Ge {
  static register(t) {
    Ge.modules.set(t.id.toLowerCase(), t);
  }
  static unregister(t) {
    return Ge.modules.delete(t.toLowerCase());
  }
  static get(t) {
    return Ge.modules.get(t.toLowerCase());
  }
  static has(t) {
    return Ge.modules.has(t.toLowerCase());
  }
  static list() {
    return Array.from(Ge.modules.values());
  }
  static listIds() {
    return Array.from(Ge.modules.keys());
  }
  static getByCategory(t) {
    return Ge.list().filter((r) => {
      var i;
      return ((i = r.category) == null ? void 0 : i.toLowerCase()) === t.toLowerCase();
    });
  }
};
b(Ge, "modules", /* @__PURE__ */ new Map());
let ga = Ge;
class ns extends He {
  constructor(r) {
    var i, a;
    super();
    b(this, "type", "particles");
    b(this, "count");
    b(this, "positions");
    // Interleaved [x0, y0, x1, y1, ...]
    b(this, "radius");
    b(this, "boundsWidth");
    b(this, "boundsHeight");
    this.count = r.count, this.positions = new Float32Array(this.count * 2), this.radius = r.radius ?? 2.5, this.boundsWidth = ((i = r.bounds) == null ? void 0 : i.width) ?? 600, this.boundsHeight = ((a = r.bounds) == null ? void 0 : a.height) ?? 200, this.fill = { color: r.color ?? "#38bdf8" }, this.stroke = null;
  }
  setParticle(r, i, a) {
    const n = r * 2;
    this.positions[n] = i, this.positions[n + 1] = a;
  }
  getParticle(r, i = new V()) {
    const a = r * 2;
    return i.set(this.positions[a], this.positions[a + 1]);
  }
  getLocalBounds(r = new Ae()) {
    return r.set(
      -this.radius,
      -this.radius,
      this.boundsWidth + this.radius,
      this.boundsHeight + this.radius
    );
  }
}
class f0 {
  constructor(t = {}) {
    b(this, "id");
    b(this, "root");
    b(this, "origin");
    b(this, "unitX");
    b(this, "unitY");
    b(this, "xRange");
    b(this, "yRange");
    b(this, "xStep");
    b(this, "yStep");
    b(this, "subdivisions");
    b(this, "gridStyle");
    b(this, "dotRadius");
    b(this, "dotColor");
    b(this, "gridColor");
    b(this, "subdivisionColor");
    b(this, "axisColor");
    b(this, "axisWidth");
    b(this, "showArrows");
    b(this, "showNumbers");
    b(this, "labelColor");
    b(this, "fontSize");
    b(this, "xAxisLabel");
    b(this, "yAxisLabel");
    b(this, "gridGroup");
    b(this, "axesGroup");
    b(this, "labelsGroup");
    b(this, "plotsGroup");
    this.id = t.id ?? `CoordinatePlane_${Math.random().toString(36).slice(2, 8)}`, this.root = new ee(this.id), this.origin = t.origin ?? [640, 360];
    const r = t.unitSize ?? 60;
    this.unitX = Array.isArray(r) ? r[0] : r, this.unitY = Array.isArray(r) ? r[1] : r, this.xRange = t.xRange ?? [-5, 5], this.yRange = t.yRange ?? [-4, 4], this.xStep = t.xStep ?? 1, this.yStep = t.yStep ?? 1, this.subdivisions = t.subdivisions ?? 0, this.gridStyle = t.gridStyle ?? "lines", this.dotRadius = t.dotRadius ?? 2.5, this.dotColor = t.dotColor ?? "rgba(148, 163, 184, 0.45)", this.gridColor = t.gridColor ?? "rgba(51, 65, 85, 0.35)", this.subdivisionColor = t.subdivisionColor ?? "rgba(30, 41, 59, 0.2)", this.axisColor = t.axisColor ?? "#94a3b8", this.axisWidth = t.axisWidth ?? 2, this.showArrows = t.showArrows ?? !0, this.showNumbers = t.showNumbers ?? !0, this.labelColor = t.labelColor ?? "#64748b", this.fontSize = t.fontSize ?? 11, this.xAxisLabel = t.xAxisLabel ?? "x", this.yAxisLabel = t.yAxisLabel ?? "y", this.gridGroup = new ee(`${this.id}_Grid`), this.axesGroup = new ee(`${this.id}_Axes`), this.labelsGroup = new ee(`${this.id}_Labels`), this.plotsGroup = new ee(`${this.id}_Plots`), this.root.addChild(this.gridGroup), this.root.addChild(this.axesGroup), this.root.addChild(this.labelsGroup), this.root.addChild(this.plotsGroup), this.rebuild();
  }
  /**
   * Converts mathematical coordinate (x, y) to canvas screen pixel coordinate (sx, sy).
   */
  coordsToPoint(t, r) {
    const i = this.origin[0] + t * this.unitX, a = this.origin[1] - r * this.unitY;
    return [i, a];
  }
  /**
   * Converts canvas screen pixel coordinate (sx, sy) to mathematical coordinate (x, y).
   */
  pointToCoords(t, r) {
    const i = (t - this.origin[0]) / this.unitX, a = (this.origin[1] - r) / this.unitY;
    return [i, a];
  }
  /**
   * Finds the closest discrete grid lattice point to a screen pixel coordinate.
   * Useful for interactive snapping, vertex placement, and dot clicking.
   */
  getNearestGridPoint(t, r, i = 28) {
    const [a, n] = this.pointToCoords(t, r), o = Math.round(a / this.xStep) * this.xStep, s = Math.round(n / this.yStep) * this.yStep, [l, d] = this.xRange, [c, f] = this.yRange;
    if (o < l - 1e-4 || o > d + 1e-4 || s < c - 1e-4 || s > f + 1e-4)
      return null;
    const [g, m] = this.coordsToPoint(o, s), w = t - g, k = r - m, v = Math.sqrt(w * w + k * k);
    return v <= i ? {
      x: o,
      y: s,
      screenX: g,
      screenY: m,
      distance: v
    } : null;
  }
  /**
   * Clears and redraws grid lines, axes, and number labels.
   */
  rebuild() {
    this.gridGroup.children.length = 0, this.gridGroup.primitives.length = 0, this.axesGroup.children.length = 0, this.axesGroup.primitives.length = 0, this.labelsGroup.children.length = 0, this.labelsGroup.primitives.length = 0, this.buildGrid(), this.buildAxes(), this.showNumbers && this.buildNumbers();
  }
  buildGrid() {
    const [t, r] = this.xRange, [i, a] = this.yRange;
    if (this.gridStyle === "dots" || this.gridStyle === "both")
      for (let n = Math.ceil(t / this.xStep) * this.xStep; n <= r + 1e-6; n += this.xStep)
        for (let o = Math.ceil(i / this.yStep) * this.yStep; o <= a + 1e-6; o += this.yStep) {
          const [s, l] = this.coordsToPoint(n, o), d = new ee(`${this.id}_Dot_${n.toFixed(1)}_${o.toFixed(1)}`);
          d.transform.setPosition(s, l), d.addPrimitive(
            new Re({
              radius: this.dotRadius,
              fill: this.dotColor,
              stroke: null
            })
          ), this.gridGroup.addChild(d);
        }
    if (this.gridStyle === "lines" || this.gridStyle === "both") {
      if (this.subdivisions > 1) {
        const n = this.xStep / this.subdivisions, o = this.yStep / this.subdivisions;
        for (let s = Math.ceil(t / n) * n; s <= r + 1e-6; s += n)
          if (Math.abs(s % this.xStep) > 1e-5) {
            const [l, d] = this.coordsToPoint(s, i), [c, f] = this.coordsToPoint(s, a);
            this.gridGroup.addPrimitive(new ye({
              start: [l, d],
              end: [c, f],
              color: this.subdivisionColor,
              width: 1
            }));
          }
        for (let s = Math.ceil(i / o) * o; s <= a + 1e-6; s += o)
          if (Math.abs(s % this.yStep) > 1e-5) {
            const [l, d] = this.coordsToPoint(t, s), [c, f] = this.coordsToPoint(r, s);
            this.gridGroup.addPrimitive(new ye({
              start: [l, d],
              end: [c, f],
              color: this.subdivisionColor,
              width: 1
            }));
          }
      }
      for (let n = Math.ceil(t / this.xStep) * this.xStep; n <= r + 1e-6; n += this.xStep) {
        if (Math.abs(n) < 1e-6) continue;
        const [o, s] = this.coordsToPoint(n, i), [l, d] = this.coordsToPoint(n, a);
        this.gridGroup.addPrimitive(new ye({
          start: [o, s],
          end: [l, d],
          color: this.gridColor,
          width: 1
        }));
      }
      for (let n = Math.ceil(i / this.yStep) * this.yStep; n <= a + 1e-6; n += this.yStep) {
        if (Math.abs(n) < 1e-6) continue;
        const [o, s] = this.coordsToPoint(t, n), [l, d] = this.coordsToPoint(r, n);
        this.gridGroup.addPrimitive(new ye({
          start: [o, s],
          end: [l, d],
          color: this.gridColor,
          width: 1
        }));
      }
    }
  }
  buildAxes() {
    const [t, r] = this.xRange, [i, a] = this.yRange, [n, o] = this.coordsToPoint(t, 0), [s, l] = this.coordsToPoint(r, 0);
    this.showArrows ? this.axesGroup.addPrimitive(new bt({
      start: [n, o],
      end: [s, l],
      color: this.axisColor,
      width: this.axisWidth,
      headLength: 12
    })) : this.axesGroup.addPrimitive(new ye({
      start: [n, o],
      end: [s, l],
      color: this.axisColor,
      width: this.axisWidth
    }));
    const [d, c] = this.coordsToPoint(0, i), [f, g] = this.coordsToPoint(0, a);
    if (this.showArrows ? this.axesGroup.addPrimitive(new bt({
      start: [d, c],
      end: [f, g],
      color: this.axisColor,
      width: this.axisWidth,
      headLength: 12
    })) : this.axesGroup.addPrimitive(new ye({
      start: [d, c],
      end: [f, g],
      color: this.axisColor,
      width: this.axisWidth
    })), this.xAxisLabel) {
      const [m, w] = this.coordsToPoint(r, 0), k = new ee(`${this.id}_XLabel`);
      k.transform.setPosition(m + 16, w), k.addPrimitive(new qe({
        text: this.xAxisLabel,
        color: this.axisColor,
        fontSize: this.fontSize + 2,
        fontWeight: "700",
        align: "left",
        baseline: "middle"
      })), this.labelsGroup.addChild(k);
    }
    if (this.yAxisLabel) {
      const [m, w] = this.coordsToPoint(0, a), k = new ee(`${this.id}_YLabel`);
      k.transform.setPosition(m, w - 18), k.addPrimitive(new qe({
        text: this.yAxisLabel,
        color: this.axisColor,
        fontSize: this.fontSize + 2,
        fontWeight: "700",
        align: "center",
        baseline: "bottom"
      })), this.labelsGroup.addChild(k);
    }
  }
  buildNumbers() {
    const [t, r] = this.xRange, [i, a] = this.yRange, n = 4;
    for (let o = Math.ceil(t / this.xStep) * this.xStep; o <= r + 1e-6; o += this.xStep) {
      if (Math.abs(o) < 1e-6) continue;
      const [s, l] = this.coordsToPoint(o, 0);
      this.axesGroup.addPrimitive(new ye({
        start: [s, l - n],
        end: [s, l + n],
        color: this.axisColor,
        width: 1.5
      }));
      const d = new ee(`${this.id}_NumX_${o.toFixed(1)}`);
      d.transform.setPosition(s, l + 14), d.addPrimitive(new qe({
        text: Number(o.toFixed(2)).toString(),
        color: this.labelColor,
        fontSize: this.fontSize,
        align: "center",
        baseline: "top"
      })), this.labelsGroup.addChild(d);
    }
    for (let o = Math.ceil(i / this.yStep) * this.yStep; o <= a + 1e-6; o += this.yStep) {
      if (Math.abs(o) < 1e-6) continue;
      const [s, l] = this.coordsToPoint(0, o);
      this.axesGroup.addPrimitive(new ye({
        start: [s - n, l],
        end: [s + n, l],
        color: this.axisColor,
        width: 1.5
      }));
      const d = new ee(`${this.id}_NumY_${o.toFixed(1)}`);
      d.transform.setPosition(s - 10, l), d.addPrimitive(new qe({
        text: Number(o.toFixed(2)).toString(),
        color: this.labelColor,
        fontSize: this.fontSize,
        align: "right",
        baseline: "middle"
      })), this.labelsGroup.addChild(d);
    }
  }
  /**
   * Plots a mathematical function y = f(x) across the plane.
   */
  plot(t, r = {}) {
    const i = r.xRange ?? this.xRange, a = r.samples ?? 200, n = r.color ?? "#38bdf8", o = r.width ?? 2.5, s = new ee(`${this.id}_Plot_${Math.random().toString(36).slice(2, 6)}`), l = (i[1] - i[0]) / a;
    let d = null;
    for (let c = 0; c <= a; c++) {
      const f = i[0] + c * l, g = t(f);
      if (!Number.isFinite(g) || Math.abs(g) > 1e4) {
        d = null;
        continue;
      }
      const m = this.coordsToPoint(f, g);
      d && s.addPrimitive(new ye({
        start: d,
        end: m,
        color: n,
        width: o
      })), d = m;
    }
    return this.plotsGroup.addChild(s), s;
  }
  /**
   * Plots a parametric curve [x(t), y(t)] for t in [tMin, tMax].
   */
  plotParametric(t, r, i = {}) {
    const a = i.samples ?? 200, n = i.color ?? "#f59e0b", o = i.width ?? 2.5, s = new ee(`${this.id}_Parametric_${Math.random().toString(36).slice(2, 6)}`), l = (r[1] - r[0]) / a;
    let d = null;
    for (let c = 0; c <= a; c++) {
      const f = r[0] + c * l, [g, m] = t(f);
      if (!Number.isFinite(g) || !Number.isFinite(m)) {
        d = null;
        continue;
      }
      const w = this.coordsToPoint(g, m);
      d && s.addPrimitive(new ye({
        start: d,
        end: w,
        color: n,
        width: o
      })), d = w;
    }
    return this.plotsGroup.addChild(s), s;
  }
  /**
   * Plots a 2D vector arrow from origin (or start) to v, with optional component projections.
   */
  plotVector(t, r = {}) {
    const i = r.start ?? [0, 0], a = r.color ?? "#38bdf8", n = r.width ?? 3, o = r.headLength ?? 12, s = this.coordsToPoint(i[0], i[1]), l = this.coordsToPoint(t[0], t[1]), d = new ee(`${this.id}_Vector_${Math.random().toString(36).slice(2, 6)}`);
    if (d.addPrimitive(new bt({
      start: s,
      end: l,
      color: a,
      width: n,
      headLength: o
    })), r.showComponents) {
      const c = this.coordsToPoint(t[0], 0), f = this.coordsToPoint(0, t[1]);
      d.addPrimitive(new ye({
        start: l,
        end: c,
        color: "rgba(148, 163, 184, 0.4)",
        width: 1
      })), d.addPrimitive(new ye({
        start: l,
        end: f,
        color: "rgba(148, 163, 184, 0.4)",
        width: 1
      }));
    }
    if (r.label) {
      const c = new ee(`${d.name}_Label`);
      c.transform.setPosition(l[0] + 12, l[1] - 12), c.addPrimitive(new qe({
        text: r.label,
        color: a,
        fontSize: this.fontSize + 1,
        fontWeight: "700",
        align: "left",
        baseline: "middle"
      })), d.addChild(c);
    }
    return this.plotsGroup.addChild(d), d;
  }
  /**
   * Plots a marked coordinate point with optional label.
   */
  plotPoint(t, r = {}) {
    const i = this.coordsToPoint(t[0], t[1]), a = r.color ?? "#ef4444", n = r.radius ?? 5, o = new ee(`${this.id}_Point_${Math.random().toString(36).slice(2, 6)}`);
    if (o.transform.setPosition(i[0], i[1]), o.addPrimitive(new Re({
      radius: n,
      fill: a,
      stroke: "#ffffff",
      strokeWidth: 1.5
    })), r.label) {
      const s = new ee(`${o.name}_Label`);
      s.transform.setPosition(n + 6, -n - 4), s.addPrimitive(new qe({
        text: r.label,
        color: a,
        fontSize: this.fontSize,
        fontWeight: "600",
        align: "left",
        baseline: "middle"
      })), o.addChild(s);
    }
    return this.plotsGroup.addChild(o), o;
  }
  /**
   * Clears all plotted curves, vectors, and points from the plane.
   */
  clearPlots() {
    this.plotsGroup.children.length = 0, this.plotsGroup.primitives.length = 0;
  }
  /**
   * Attaches this coordinate plane to a Scene.
   */
  addToScene(t) {
    t.addEntity(this.root);
  }
}
class os extends f0 {
  constructor(r = {}) {
    const i = {
      xAxisLabel: r.xAxisLabel ?? "Re",
      yAxisLabel: r.yAxisLabel ?? "Im",
      ...r
    };
    super(i);
    b(this, "showPolarGrid");
    b(this, "highlightUnitCircle");
    b(this, "polarRays");
    b(this, "polarColor");
    b(this, "polarGroup");
    this.showPolarGrid = r.showPolarGrid ?? !1, this.highlightUnitCircle = r.highlightUnitCircle ?? !0, this.polarRays = r.polarRays ?? 12, this.polarColor = r.polarColor ?? "rgba(56, 189, 248, 0.18)", this.polarGroup = new ee(`${this.id}_PolarGrid`), this.root.children.splice(1, 0, this.polarGroup), (this.showPolarGrid || this.highlightUnitCircle) && this.buildPolarGrid();
  }
  rebuild() {
    super.rebuild(), this.polarGroup && (this.polarGroup.children.length = 0, this.polarGroup.primitives.length = 0, (this.showPolarGrid || this.highlightUnitCircle) && this.buildPolarGrid());
  }
  /**
   * Constructs concentric circles for modulus |z| = 1, 2, 3... and radial angle rays.
   */
  buildPolarGrid() {
    const r = Math.max(
      Math.abs(this.xRange[0]),
      Math.abs(this.xRange[1]),
      Math.abs(this.yRange[0]),
      Math.abs(this.yRange[1])
    ), [i, a] = this.origin;
    if (this.showPolarGrid) {
      for (let o = 1; o <= r; o++) {
        const s = o * this.unitX, l = o === 1, d = new ee(`${this.id}_PolarCirc_${o}`);
        d.transform.setPosition(i, a), d.addPrimitive(new Re({
          radius: s,
          fill: null,
          stroke: l && this.highlightUnitCircle ? "#38bdf8" : this.polarColor,
          strokeWidth: l && this.highlightUnitCircle ? 2 : 1
        })), this.polarGroup.addChild(d);
      }
      const n = r * this.unitX;
      for (let o = 0; o < this.polarRays; o++) {
        const s = 2 * Math.PI * o / this.polarRays, l = i + n * Math.cos(s), d = a - n * Math.sin(s);
        this.polarGroup.addPrimitive(new ye({
          start: [i, a],
          end: [l, d],
          color: this.polarColor,
          width: 1
        }));
      }
    } else if (this.highlightUnitCircle) {
      const n = 1 * this.unitX, o = new ee(`${this.id}_UnitCircle`);
      o.transform.setPosition(i, a), o.addPrimitive(new Re({
        radius: n,
        fill: null,
        stroke: "rgba(56, 189, 248, 0.45)",
        strokeWidth: 1.5
      })), this.polarGroup.addChild(o);
    }
  }
  /**
   * Overrides Y-axis number labels to append the imaginary unit 'i' (e.g. -2i, -i, i, 2i).
   */
  buildNumbers() {
    const [r, i] = this.xRange, [a, n] = this.yRange, o = 4;
    for (let s = Math.ceil(r / this.xStep) * this.xStep; s <= i + 1e-6; s += this.xStep) {
      if (Math.abs(s) < 1e-6) continue;
      const [l, d] = this.coordsToPoint(s, 0);
      this.axesGroup.addPrimitive(new ye({
        start: [l, d - o],
        end: [l, d + o],
        color: this.axisColor,
        width: 1.5
      }));
      const c = new ee(`${this.id}_NumRe_${s.toFixed(1)}`);
      c.transform.setPosition(l, d + 14), c.addPrimitive(new qe({
        text: Number(s.toFixed(2)).toString(),
        color: this.labelColor,
        fontSize: this.fontSize,
        align: "center",
        baseline: "top"
      })), this.labelsGroup.addChild(c);
    }
    for (let s = Math.ceil(a / this.yStep) * this.yStep; s <= n + 1e-6; s += this.yStep) {
      if (Math.abs(s) < 1e-6) continue;
      const [l, d] = this.coordsToPoint(0, s);
      this.axesGroup.addPrimitive(new ye({
        start: [l - o, d],
        end: [l + o, d],
        color: this.axisColor,
        width: 1.5
      }));
      const c = Number(s.toFixed(2)), f = c === 1 ? "i" : c === -1 ? "-i" : `${c}i`, g = new ee(`${this.id}_NumIm_${s.toFixed(1)}`);
      g.transform.setPosition(l - 10, d), g.addPrimitive(new qe({
        text: f,
        color: this.labelColor,
        fontSize: this.fontSize,
        align: "right",
        baseline: "middle"
      })), this.labelsGroup.addChild(g);
    }
  }
  /**
   * Plots a complex number z = a + bi as a vector arrow, with optional components and angle arc.
   */
  plotComplex(r, i = {}) {
    const a = r instanceof de ? r : de.from(r[0], r[1]), n = i.color ?? "#38bdf8", o = i.width ?? 3, [s, l] = this.origin, [d, c] = this.coordsToPoint(a.re, a.im), f = new ee(`${this.id}_Complex_${Math.random().toString(36).slice(2, 6)}`);
    if (i.showModulusCircle && a.modulus > 1e-3) {
      const k = new ee(`${f.name}_ModCircle`);
      k.transform.setPosition(s, l), k.addPrimitive(new Re({
        radius: a.modulus * this.unitX,
        fill: null,
        stroke: "rgba(56, 189, 248, 0.25)",
        strokeWidth: 1
      })), f.addChild(k);
    }
    if (i.showComponents) {
      const k = this.coordsToPoint(a.re, 0), v = this.coordsToPoint(0, a.im);
      f.addPrimitive(new ye({
        start: [d, c],
        end: k,
        color: "rgba(148, 163, 184, 0.4)",
        width: 1
      })), f.addPrimitive(new ye({
        start: [d, c],
        end: v,
        color: "rgba(148, 163, 184, 0.4)",
        width: 1
      }));
    }
    if (i.showAngleArc && a.modulus > 0.2) {
      const k = Math.min(36, a.modulus * this.unitX * 0.45), v = 24, M = a.argument, C = 0, A = M / v;
      let z = null;
      for (let I = 0; I <= v; I++) {
        const B = C + I * A, $ = s + k * Math.cos(B), R = l - k * Math.sin(B);
        z && f.addPrimitive(new ye({
          start: z,
          end: [$, R],
          color: "#f59e0b",
          width: 2
        })), z = [$, R];
      }
    }
    f.addPrimitive(new bt({
      start: [s, l],
      end: [d, c],
      color: n,
      width: o,
      headLength: 14
    }));
    const g = new ee(`${f.name}_Tip`);
    g.transform.setPosition(d, c), g.addPrimitive(new Re({
      radius: 5,
      fill: n,
      stroke: "#ffffff",
      strokeWidth: 2
    })), f.addChild(g);
    const m = i.label ?? `z = ${a.toString()}`, w = new ee(`${f.name}_Label`);
    return w.transform.setPosition(d + 12, c - 12), w.addPrimitive(new qe({
      text: m,
      color: n,
      fontSize: this.fontSize + 2,
      fontWeight: "700",
      align: "left",
      baseline: "middle"
    })), f.addChild(w), this.plotsGroup.addChild(f), f;
  }
  /**
   * Plots the n-th roots of unity: e^(i * 2πk / n) on the unit circle.
   * Connects them into a regular polygon.
   */
  plotRootsOfUnity(r, i = {}) {
    const a = de.rootsOfUnity(r), n = i.color ?? "#10b981", o = i.radius ?? 5, s = i.connectPolygon ?? !0, l = new ee(`${this.id}_Roots_${r}`);
    if (s && a.length >= 3) {
      const d = a.map((c) => this.coordsToPoint(c.re, c.im));
      l.addPrimitive(new wa({
        points: d,
        fill: i.polygonFill ?? "rgba(16, 185, 129, 0.12)",
        stroke: n,
        strokeWidth: 2
      }));
    }
    return a.forEach((d, c) => {
      const f = this.coordsToPoint(d.re, d.im), g = new ee(`${l.name}_Root_${c}`);
      if (g.transform.setPosition(f[0], f[1]), g.addPrimitive(new Re({
        radius: o,
        fill: n,
        stroke: "#ffffff",
        strokeWidth: 1.5
      })), i.labelRoots !== !1) {
        const m = new ee(`${g.name}_Label`), w = 14, k = d.argument;
        m.transform.setPosition(Math.cos(k) * w, -Math.sin(k) * w), m.addPrimitive(new qe({
          text: `ω^${c}`,
          color: n,
          fontSize: this.fontSize,
          fontWeight: "700",
          align: "center",
          baseline: "middle"
        })), g.addChild(m);
      }
      l.addChild(g);
    }), this.plotsGroup.addChild(l), l;
  }
  /**
   * Plots a complex function mapping w = f(z) for sample points or grid lines.
   */
  plotTransformation(r, i = {}) {
    const a = i.color ?? "#a855f7", n = i.samples ?? 80, o = new ee(`${this.id}_Transform_${Math.random().toString(36).slice(2, 6)}`), s = 2 * Math.PI / n;
    let l = null;
    for (let d = 0; d <= n; d++) {
      const c = d * s, f = de.fromPolar(1, c), g = r(f);
      if (!Number.isFinite(g.re) || !Number.isFinite(g.im)) {
        l = null;
        continue;
      }
      const m = this.coordsToPoint(g.re, g.im);
      l && o.addPrimitive(new ye({
        start: l,
        end: m,
        color: a,
        width: 2
      })), l = m;
    }
    return this.plotsGroup.addChild(o), o;
  }
}
const ss = `#version 300 es
in vec2 a_position;

uniform mat3 u_projection;
uniform mat3 u_model;

out vec2 v_uv;

void main() {
  v_uv = a_position;
  // Apply model matrix then projection matrix to get NDC
  vec3 worldPos = u_model * vec3(a_position, 1.0);
  vec3 clipPos = u_projection * worldPos;
  gl_Position = vec4(clipPos.xy, 0.0, 1.0);
}
`, ls = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 fragColor;

uniform vec4 u_fillColor;
uniform vec4 u_strokeColor;
uniform float u_strokeWidth;
uniform int u_shapeType; // 0 = solid quad/triangle, 1 = circle SDF, 2 = textured quad (text), 3 = rounded rect SDF
uniform vec2 u_dimensions; // width, height for rects or radius for circle
uniform float u_cornerRadius;
uniform float u_opacity;

uniform sampler2D u_texture;

void main() {
  vec4 color = vec4(0.0);

  if (u_shapeType == 1) {
    // Circle SDF: v_uv ranges from -1 to 1
    float dist = length(v_uv);
    float delta = fwidth(dist);
    float alpha = 1.0 - smoothstep(1.0 - delta, 1.0 + delta, dist);

    if (u_strokeWidth > 0.0 && u_strokeColor.a > 0.0) {
      float innerR = 1.0 - (u_strokeWidth / (u_dimensions.x * 0.5));
      float strokeAlpha = smoothstep(innerR - delta, innerR + delta, dist) * alpha;
      vec4 fill = u_fillColor * (1.0 - smoothstep(innerR - delta, innerR + delta, dist));
      color = mix(fill, u_strokeColor, strokeAlpha);
    } else {
      color = u_fillColor * alpha;
    }
  } else if (u_shapeType == 2) {
    // Textured Quad for TextLabels and billboards (v_uv is [-1, 1], map to [0, 1])
    vec2 texCoord = vec2(v_uv.x * 0.5 + 0.5, v_uv.y * 0.5 + 0.5);
    color = texture(u_texture, texCoord);
  } else if (u_shapeType == 3) {
    // Rounded Rectangle SDF
    vec2 halfDim = u_dimensions * 0.5;
    vec2 p = abs(v_uv * halfDim) - halfDim + vec2(u_cornerRadius);
    float dist = length(max(p, 0.0)) + min(max(p.x, p.y), 0.0) - u_cornerRadius;
    float delta = fwidth(dist);
    float alpha = 1.0 - smoothstep(-delta, delta, dist);

    if (u_strokeWidth > 0.0 && u_strokeColor.a > 0.0) {
      float innerDist = dist + u_strokeWidth;
      float strokeAlpha = smoothstep(-delta, delta, innerDist) * alpha;
      vec4 fill = u_fillColor * (1.0 - smoothstep(-delta, delta, innerDist));
      color = mix(fill, u_strokeColor, strokeAlpha);
    } else {
      color = u_fillColor * alpha;
    }
  } else {
    // Standard solid quad, line, or polygon triangle
    color = u_fillColor;
  }

  color.a *= u_opacity;
  fragColor = color;
}
`;
class hs {
  constructor() {
    b(this, "name", "webgl");
    b(this, "stats", {
      drawCalls: 0,
      primitiveCount: 0,
      frameTimeMs: 0
    });
    b(this, "canvas", null);
    b(this, "gl", null);
    b(this, "dpr", 1);
    b(this, "width", 0);
    b(this, "height", 0);
    b(this, "startTime", 0);
    // WebGL resources
    b(this, "program", null);
    b(this, "quadVao", null);
    b(this, "quadVbo", null);
    b(this, "polyVao", null);
    b(this, "polyVbo", null);
    // Text texture cache
    b(this, "textCache", /* @__PURE__ */ new Map());
    // Uniform locations
    b(this, "uProjectionLoc", null);
    b(this, "uModelLoc", null);
    b(this, "uFillColorLoc", null);
    b(this, "uStrokeColorLoc", null);
    b(this, "uStrokeWidthLoc", null);
    b(this, "uShapeTypeLoc", null);
    b(this, "uDimensionsLoc", null);
    b(this, "uCornerRadiusLoc", null);
    b(this, "uOpacityLoc", null);
    b(this, "uTextureLoc", null);
    b(this, "fitScale", 1);
    b(this, "fitOffsetX", 0);
    b(this, "fitOffsetY", 0);
  }
  get devicePixelRatio() {
    return this.dpr;
  }
  init(t) {
    this.canvas = t;
    const r = t.getContext("webgl2", {
      alpha: !0,
      antialias: !0,
      premultipliedAlpha: !1
    });
    if (!r)
      throw new Error(
        "WebGL 2.0 context could not be created on this canvas. Ensure hardware acceleration is enabled in your browser settings."
      );
    this.gl = r, this.initShaders(), this.initGeometry(), r.enable(r.BLEND), r.blendFunc(r.SRC_ALPHA, r.ONE_MINUS_SRC_ALPHA);
  }
  initShaders() {
    const t = this.gl, r = this.compileShader(t.VERTEX_SHADER, ss), i = this.compileShader(t.FRAGMENT_SHADER, ls), a = t.createProgram();
    if (t.attachShader(a, r), t.attachShader(a, i), t.linkProgram(a), !t.getProgramParameter(a, t.LINK_STATUS)) {
      const n = t.getProgramInfoLog(a);
      throw new Error(`Failed to link WebGL shader program: ${n}`);
    }
    this.program = a, this.uProjectionLoc = t.getUniformLocation(a, "u_projection"), this.uModelLoc = t.getUniformLocation(a, "u_model"), this.uFillColorLoc = t.getUniformLocation(a, "u_fillColor"), this.uStrokeColorLoc = t.getUniformLocation(a, "u_strokeColor"), this.uStrokeWidthLoc = t.getUniformLocation(a, "u_strokeWidth"), this.uShapeTypeLoc = t.getUniformLocation(a, "u_shapeType"), this.uDimensionsLoc = t.getUniformLocation(a, "u_dimensions"), this.uCornerRadiusLoc = t.getUniformLocation(a, "u_cornerRadius"), this.uOpacityLoc = t.getUniformLocation(a, "u_opacity"), this.uTextureLoc = t.getUniformLocation(a, "u_texture");
  }
  compileShader(t, r) {
    const i = this.gl, a = i.createShader(t);
    if (i.shaderSource(a, r), i.compileShader(a), !i.getShaderParameter(a, i.COMPILE_STATUS)) {
      const n = i.getShaderInfoLog(a);
      throw i.deleteShader(a), new Error(`Shader compilation error: ${n}`);
    }
    return a;
  }
  initGeometry() {
    const t = this.gl;
    this.quadVao = t.createVertexArray(), t.bindVertexArray(this.quadVao);
    const r = new Float32Array([
      -1,
      -1,
      1,
      -1,
      -1,
      1,
      -1,
      1,
      1,
      -1,
      1,
      1
    ]);
    this.quadVbo = t.createBuffer(), t.bindBuffer(t.ARRAY_BUFFER, this.quadVbo), t.bufferData(t.ARRAY_BUFFER, r, t.STATIC_DRAW);
    const i = t.getAttribLocation(this.program, "a_position");
    t.enableVertexAttribArray(i), t.vertexAttribPointer(i, 2, t.FLOAT, !1, 0, 0), this.polyVao = t.createVertexArray(), t.bindVertexArray(this.polyVao), this.polyVbo = t.createBuffer(), t.bindBuffer(t.ARRAY_BUFFER, this.polyVbo), t.bufferData(t.ARRAY_BUFFER, 4096 * 4, t.DYNAMIC_DRAW), t.enableVertexAttribArray(i), t.vertexAttribPointer(i, 2, t.FLOAT, !1, 0, 0), t.bindVertexArray(null);
  }
  resize(t, r, i = window.devicePixelRatio || 1) {
    this.width = t, this.height = r, this.dpr = i, !(!this.canvas || !this.gl) && (this.canvas.width = Math.round(t * i), this.canvas.height = Math.round(r * i), this.canvas.style.position !== "absolute" && (this.canvas.style.width = `${t}px`, this.canvas.style.height = `${r}px`), this.gl.viewport(0, 0, this.canvas.width, this.canvas.height));
  }
  beginFrame(t) {
    this.startTime = performance.now(), this.stats.drawCalls = 0, this.stats.primitiveCount = 0;
    const r = this.gl;
    if (!r) return;
    if (t) {
      const o = this.hexToRgba(t);
      r.clearColor(o[0], o[1], o[2], o[3]), r.clear(r.COLOR_BUFFER_BIT);
    } else
      r.clearColor(0, 0, 0, 0), r.clear(r.COLOR_BUFFER_BIT);
    r.useProgram(this.program), r.bindVertexArray(this.quadVao);
    const i = this.width, a = this.height, n = new Float32Array([
      2 / i,
      0,
      0,
      0,
      -2 / a,
      0,
      -1,
      1,
      1
    ]);
    r.uniformMatrix3fv(this.uProjectionLoc, !1, n);
  }
  renderScene(t) {
    const r = this.gl;
    if (r) {
      if (t.width > 0 && t.height > 0 && this.width > 0 && this.height > 0) {
        const i = this.width / t.width, a = this.height / t.height;
        this.fitScale = Math.min(i, a), this.fitOffsetX = (this.width - t.width * this.fitScale) / 2, this.fitOffsetY = (this.height - t.height * this.fitScale) / 2;
      } else
        this.fitScale = 1, this.fitOffsetX = 0, this.fitOffsetY = 0;
      if (this.program && this.uProjectionLoc) {
        const i = this.width, a = this.height, n = this.fitScale, o = this.fitOffsetX, s = this.fitOffsetY, l = new Float32Array([
          2 * n / i,
          0,
          0,
          0,
          -2 * n / a,
          0,
          2 * o / i - 1,
          1 - 2 * s / a,
          1
        ]);
        r.uniformMatrix3fv(this.uProjectionLoc, !1, l);
      }
      t.update(0), this.renderEntity(t.root);
    }
  }
  renderEntity(t) {
    if (!(!t.visible || t.computedOpacity <= 0)) {
      for (const r of t.primitives)
        r.visible && (this.drawPrimitive(r, t), this.stats.primitiveCount++);
      for (const r of t.children)
        this.renderEntity(r);
    }
  }
  createTextTexture(t, r, i = 1) {
    var I;
    const a = this.gl;
    if (!a || typeof document > "u") return null;
    const n = document.createElement("canvas"), o = n.getContext("2d");
    if (!o) return null;
    const s = r ?? t.fontSize, l = s / t.fontSize, d = `${t.fontWeight} ${s}px ${t.fontFamily}`;
    o.font = d;
    const c = o.measureText(t.text), f = t.padding * l, g = Math.ceil(c.width), m = Math.ceil(s * 1.3), w = g + f * 2, k = m + f * 2, v = this.dpr || 1, M = Math.max(1, i * v), C = Math.max(1, Math.ceil(w * M)), A = Math.max(1, Math.ceil(k * M));
    if (n.width = C, n.height = A, o.scale(M, M), o.font = d, o.textAlign = "center", o.textBaseline = "middle", t.background) {
      o.fillStyle = t.background;
      const B = t.cornerRadius * l;
      B > 0 && typeof o.roundRect == "function" ? (o.beginPath(), o.roundRect(0, 0, w, k, B), o.fill()) : o.fillRect(0, 0, w, k);
    }
    o.fillStyle = ((I = t.fill) == null ? void 0 : I.color) ?? "#ffffff", o.fillText(t.text, w * 0.5, k * 0.5);
    const z = a.createTexture();
    return z ? (a.bindTexture(a.TEXTURE_2D, z), a.pixelStorei(a.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !1), a.texImage2D(a.TEXTURE_2D, 0, a.RGBA, a.RGBA, a.UNSIGNED_BYTE, n), a.texParameteri(a.TEXTURE_2D, a.TEXTURE_WRAP_S, a.CLAMP_TO_EDGE), a.texParameteri(a.TEXTURE_2D, a.TEXTURE_WRAP_T, a.CLAMP_TO_EDGE), a.texParameteri(a.TEXTURE_2D, a.TEXTURE_MIN_FILTER, a.LINEAR), a.texParameteri(a.TEXTURE_2D, a.TEXTURE_MAG_FILTER, a.LINEAR), { texture: z, width: w, height: k }) : null;
  }
  drawPrimitive(t, r) {
    var n, o, s, l, d, c;
    const i = this.gl;
    if (!i) return;
    const a = r.transform.worldMatrix.data;
    switch (i.uniform1f(this.uOpacityLoc, r.computedOpacity), t.type) {
      case "circle": {
        const f = t, g = f.radius, m = new Float32Array(a);
        m[0] *= g, m[1] *= g, m[3] *= g, m[4] *= g, i.bindVertexArray(this.quadVao), i.uniformMatrix3fv(this.uModelLoc, !1, m), i.uniform1i(this.uShapeTypeLoc, 1), i.uniform2f(this.uDimensionsLoc, g * 2, g * 2), f.fill ? i.uniform4fv(this.uFillColorLoc, this.hexToRgba(f.fill.color)) : i.uniform4f(this.uFillColorLoc, 0, 0, 0, 0), f.stroke ? (i.uniform4fv(this.uStrokeColorLoc, this.hexToRgba(f.stroke.color)), i.uniform1f(this.uStrokeWidthLoc, f.stroke.width)) : (i.uniform4f(this.uStrokeColorLoc, 0, 0, 0, 0), i.uniform1f(this.uStrokeWidthLoc, 0)), i.drawArrays(i.TRIANGLES, 0, 6), this.stats.drawCalls++;
        break;
      }
      case "rectangle": {
        const f = t, g = f.width * 0.5, m = f.height * 0.5, w = (0.5 - f.anchor.x) * f.width, k = (0.5 - f.anchor.y) * f.height, v = new Float32Array(a), M = v[0], C = v[1], A = v[3], z = v[4], I = v[6], B = v[7];
        v[0] = M * g, v[1] = C * g, v[3] = A * m, v[4] = z * m, v[6] = M * w + A * k + I, v[7] = C * w + z * k + B, i.bindVertexArray(this.quadVao), i.uniformMatrix3fv(this.uModelLoc, !1, v);
        const $ = (f.cornerRadius || 0) > 0;
        i.uniform1i(this.uShapeTypeLoc, $ ? 3 : 0), i.uniform2f(this.uDimensionsLoc, f.width, f.height), i.uniform1f(this.uCornerRadiusLoc, f.cornerRadius || 0), f.fill ? i.uniform4fv(this.uFillColorLoc, this.hexToRgba(f.fill.color)) : i.uniform4f(this.uFillColorLoc, 0, 0, 0, 0), f.stroke ? (i.uniform4fv(this.uStrokeColorLoc, this.hexToRgba(f.stroke.color)), i.uniform1f(this.uStrokeWidthLoc, f.stroke.width)) : (i.uniform4f(this.uStrokeColorLoc, 0, 0, 0, 0), i.uniform1f(this.uStrokeWidthLoc, 0)), i.drawArrays(i.TRIANGLES, 0, 6), this.stats.drawCalls++;
        break;
      }
      case "line": {
        const f = t, g = f.start.x, m = f.start.y, w = f.end.x, k = f.end.y, v = w - g, M = k - m, C = Math.hypot(v, M);
        if (C < 1e-4) break;
        const A = Math.atan2(M, v), z = (g + w) * 0.5, I = (m + k) * 0.5, B = C * 0.5, $ = (((n = f.stroke) == null ? void 0 : n.width) ?? 2) * 0.5, R = Math.cos(A), Y = Math.sin(A), q = R * B, K = Y * B, O = -Y * $, Q = R * $, G = a, le = new Float32Array([
          G[0] * q + G[3] * K,
          G[1] * q + G[4] * K,
          0,
          G[0] * O + G[3] * Q,
          G[1] * O + G[4] * Q,
          0,
          G[0] * z + G[3] * I + G[6],
          G[1] * z + G[4] * I + G[7],
          1
        ]);
        i.bindVertexArray(this.quadVao), i.uniformMatrix3fv(this.uModelLoc, !1, le), i.uniform1i(this.uShapeTypeLoc, 0), i.uniform2f(this.uDimensionsLoc, C, $ * 2);
        const ue = this.hexToRgba(((o = f.stroke) == null ? void 0 : o.color) ?? "#38bdf8");
        i.uniform4fv(this.uFillColorLoc, ue), i.uniform4f(this.uStrokeColorLoc, 0, 0, 0, 0), i.uniform1f(this.uStrokeWidthLoc, 0), i.drawArrays(i.TRIANGLES, 0, 6), this.stats.drawCalls++;
        break;
      }
      case "arrow": {
        const f = t, g = f.start.x, m = f.start.y, w = f.end.x, k = f.end.y, v = w - g, M = k - m, C = Math.hypot(v, M);
        if (C < 1e-4) break;
        const A = this.hexToRgba(((s = f.stroke) == null ? void 0 : s.color) ?? "#f59e0b"), I = (((l = f.stroke) == null ? void 0 : l.width) ?? 3) * 0.5, B = Math.atan2(M, v), $ = Math.cos(B), R = Math.sin(B), Y = Math.min(C * 0.5, f.headLength), q = Math.max(0, C - Y * (f.doubleHeaded ? 2 : 1)), K = f.doubleHeaded ? (g + w) * 0.5 : (g + (w - $ * Y)) * 0.5, O = f.doubleHeaded ? (m + k) * 0.5 : (m + (k - R * Y)) * 0.5;
        if (i.bindVertexArray(this.quadVao), i.uniform1i(this.uShapeTypeLoc, 0), i.uniform4fv(this.uFillColorLoc, A), i.uniform4f(this.uStrokeColorLoc, 0, 0, 0, 0), i.uniform1f(this.uStrokeWidthLoc, 0), q > 0) {
          const j = $ * q * 0.5, me = R * q * 0.5, ae = -R * I, Xe = $ * I, ne = a, kt = new Float32Array([
            ne[0] * j + ne[3] * me,
            ne[1] * j + ne[4] * me,
            0,
            ne[0] * ae + ne[3] * Xe,
            ne[1] * ae + ne[4] * Xe,
            0,
            ne[0] * K + ne[3] * O + ne[6],
            ne[1] * K + ne[4] * O + ne[7],
            1
          ]);
          i.uniformMatrix3fv(this.uModelLoc, !1, kt), i.drawArrays(i.TRIANGLES, 0, 6), this.stats.drawCalls++;
        }
        const Q = f.headAngle, G = w - Y * Math.cos(B - Q), le = k - Y * Math.sin(B - Q), ue = w - Y * Math.cos(B + Q), J = k - Y * Math.sin(B + Q), Z = new Float32Array([
          w,
          k,
          G,
          le,
          ue,
          J
        ]);
        if (i.bindVertexArray(this.polyVao), i.bindBuffer(i.ARRAY_BUFFER, this.polyVbo), i.bufferData(i.ARRAY_BUFFER, Z, i.DYNAMIC_DRAW), i.uniformMatrix3fv(this.uModelLoc, !1, a), i.drawArrays(i.TRIANGLES, 0, 3), this.stats.drawCalls++, f.doubleHeaded) {
          const j = g + Y * Math.cos(B - Q), me = m + Y * Math.sin(B - Q), ae = g + Y * Math.cos(B + Q), Xe = m + Y * Math.sin(B + Q), ne = new Float32Array([
            g,
            m,
            j,
            me,
            ae,
            Xe
          ]);
          i.bufferData(i.ARRAY_BUFFER, ne, i.DYNAMIC_DRAW), i.drawArrays(i.TRIANGLES, 0, 3), this.stats.drawCalls++;
        }
        break;
      }
      case "polygon": {
        const f = t, g = f.points;
        if (!g || g.length < 3) break;
        const m = g.length - 2, w = new Float32Array(m * 6);
        let k = 0;
        const v = g[0].x !== void 0 ? g[0].x : g[0][0], M = g[0].y !== void 0 ? g[0].y : g[0][1];
        for (let C = 1; C < g.length - 1; C++) {
          const A = g[C].x !== void 0 ? g[C].x : g[C][0], z = g[C].y !== void 0 ? g[C].y : g[C][1], I = g[C + 1].x !== void 0 ? g[C + 1].x : g[C + 1][0], B = g[C + 1].y !== void 0 ? g[C + 1].y : g[C + 1][1];
          w[k++] = v, w[k++] = M, w[k++] = A, w[k++] = z, w[k++] = I, w[k++] = B;
        }
        if (i.bindVertexArray(this.polyVao), i.bindBuffer(i.ARRAY_BUFFER, this.polyVbo), i.bufferData(i.ARRAY_BUFFER, w, i.DYNAMIC_DRAW), i.uniformMatrix3fv(this.uModelLoc, !1, a), i.uniform1i(this.uShapeTypeLoc, 0), i.uniform1f(this.uOpacityLoc, r.computedOpacity * (f.opacity ?? 1)), f.fill && (i.uniform4fv(this.uFillColorLoc, this.hexToRgba(f.fill.color)), i.drawArrays(i.TRIANGLES, 0, m * 3), this.stats.drawCalls++), f.stroke) {
          const C = this.hexToRgba(f.stroke.color), z = (f.stroke.width || 1) * 0.5;
          i.bindVertexArray(this.quadVao), i.uniform4fv(this.uFillColorLoc, C);
          for (let I = 0; I < g.length; I++) {
            const B = (I + 1) % g.length, $ = g[I].x !== void 0 ? g[I].x : g[I][0], R = g[I].y !== void 0 ? g[I].y : g[I][1], Y = g[B].x !== void 0 ? g[B].x : g[B][0], q = g[B].y !== void 0 ? g[B].y : g[B][1], K = Y - $, O = q - R, Q = Math.hypot(K, O);
            if (Q < 1e-4) continue;
            const G = Math.atan2(O, K), le = Math.cos(G) * Q * 0.5, ue = Math.sin(G) * Q * 0.5, J = -Math.sin(G) * z, Z = Math.cos(G) * z, j = ($ + Y) * 0.5, me = (R + q) * 0.5, ae = a, Xe = new Float32Array([
              ae[0] * le + ae[3] * ue,
              ae[1] * le + ae[4] * ue,
              0,
              ae[0] * J + ae[3] * Z,
              ae[1] * J + ae[4] * Z,
              0,
              ae[0] * j + ae[3] * me + ae[6],
              ae[1] * j + ae[4] * me + ae[7],
              1
            ]);
            i.uniformMatrix3fv(this.uModelLoc, !1, Xe), i.drawArrays(i.TRIANGLES, 0, 6), this.stats.drawCalls++;
          }
        }
        break;
      }
      case "text": {
        const f = t;
        if (!f.text) break;
        const g = r.transform.worldMatrix.data, m = Math.hypot(g[0], g[1]) || 1, w = (this.fitScale || 1) * m;
        let k = f.fontSize;
        if (f.responsive !== !1 && w > 0 && w < 1) {
          const G = f.minScreenFontSize ?? Math.max(11, Math.min(12.5, f.fontSize * 0.85));
          k = Math.max(G, f.fontSize * Math.pow(w, 0.25)) / w;
        }
        const v = Math.round(w * 100), M = `${f.text}_${f.fontSize}_${f.fontWeight}_${f.fontFamily}_${(d = f.fill) == null ? void 0 : d.color}_${f.background}_${f.padding}_${f.cornerRadius}_${v}`;
        let C = this.textCache.get(M);
        if (C || (C = this.createTextTexture(f, k, w), C && this.textCache.set(M, C)), !C) break;
        const A = C.width * 0.5, z = C.height * 0.5;
        let I = 0;
        f.align === "left" ? I = A : f.align === "right" && (I = -A);
        let B = 0;
        f.baseline === "top" ? B = z : (f.baseline === "bottom" || f.baseline === "alphabetic") && (B = -z);
        const $ = new Float32Array(a), R = $[0], Y = $[1], q = $[3], K = $[4], O = $[6], Q = $[7];
        $[0] = R * A, $[1] = Y * A, $[3] = q * z, $[4] = K * z, $[6] = R * I + q * B + O, $[7] = Y * I + K * B + Q, i.bindVertexArray(this.quadVao), i.activeTexture(i.TEXTURE0), i.bindTexture(i.TEXTURE_2D, C.texture), i.uniform1i(this.uTextureLoc, 0), i.uniformMatrix3fv(this.uModelLoc, !1, $), i.uniform1i(this.uShapeTypeLoc, 2), i.uniform2f(this.uDimensionsLoc, C.width, C.height), i.drawArrays(i.TRIANGLES, 0, 6), this.stats.drawCalls++;
        break;
      }
      case "particles": {
        const f = t, g = f.count, m = f.positions, w = f.radius, k = this.hexToRgba(((c = f.fill) == null ? void 0 : c.color) ?? "#38bdf8");
        i.bindVertexArray(this.quadVao), i.uniform1i(this.uShapeTypeLoc, 1), i.uniform2f(this.uDimensionsLoc, w * 2, w * 2), i.uniform4fv(this.uFillColorLoc, k), i.uniform4f(this.uStrokeColorLoc, 0, 0, 0, 0), i.uniform1f(this.uStrokeWidthLoc, 0);
        const v = new Float32Array(a), M = v[0], C = v[1], A = v[3], z = v[4], I = v[6], B = v[7];
        for (let $ = 0; $ < g; $++) {
          const R = $ * 2, Y = m[R], q = m[R + 1];
          v[0] = M * w, v[1] = C * w, v[3] = A * w, v[4] = z * w, v[6] = M * Y + A * q + I, v[7] = C * Y + z * q + B, i.uniformMatrix3fv(this.uModelLoc, !1, v), i.drawArrays(i.TRIANGLES, 0, 6), this.stats.drawCalls++;
        }
        break;
      }
      default: {
        mt.getDrawHandler(t.type) && t.draw;
        break;
      }
    }
  }
  hexToRgba(t) {
    if (!t || t === "transparent")
      return new Float32Array([0, 0, 0, 0]);
    const r = t.trim();
    if (r.startsWith("#")) {
      let i = r.slice(1);
      if (i.length === 3 ? i = i.split("").map((a) => a + a).join("") : i.length === 4 && (i = i.split("").map((a) => a + a).join("")), i.length === 6) {
        const a = parseInt(i, 16), n = (a >> 16 & 255) / 255, o = (a >> 8 & 255) / 255, s = (a & 255) / 255;
        return new Float32Array([n, o, s, 1]);
      } else if (i.length === 8) {
        const a = parseInt(i, 16), n = (a >> 24 & 255) / 255, o = (a >> 16 & 255) / 255, s = (a & 255) / 255, l = (a & 255) / 255;
        return new Float32Array([n, o, s, l]);
      }
    } else if (r.startsWith("rgba(") || r.startsWith("rgb(")) {
      const i = r.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/);
      if (i) {
        const a = parseFloat(i[1]) / 255, n = parseFloat(i[2]) / 255, o = parseFloat(i[3]) / 255, s = i[4] !== void 0 ? parseFloat(i[4]) : 1;
        return new Float32Array([a, n, o, s]);
      }
    }
    return new Float32Array([0, 0, 0, 0]);
  }
  endFrame() {
    this.stats.frameTimeMs = performance.now() - this.startTime;
  }
  dispose() {
    const t = this.gl;
    if (t) {
      this.quadVbo && t.deleteBuffer(this.quadVbo), this.quadVao && t.deleteVertexArray(this.quadVao), this.polyVbo && t.deleteBuffer(this.polyVbo), this.polyVao && t.deleteVertexArray(this.polyVao), this.program && t.deleteProgram(this.program);
      for (const r of this.textCache.values())
        t.deleteTexture(r.texture);
      this.textCache.clear();
    }
    this.gl = null, this.canvas = null;
  }
}
const _r = {
  linear: (e) => e,
  easeInQuad: (e) => e * e,
  easeOutQuad: (e) => e * (2 - e),
  easeInOutQuad: (e) => e < 0.5 ? 2 * e * e : -1 + (4 - 2 * e) * e,
  easeInCubic: (e) => e * e * e,
  easeOutCubic: (e) => --e * e * e + 1,
  easeInOutCubic: (e) => e < 0.5 ? 4 * e * e * e : (e - 1) * (2 * e - 2) * (2 * e - 2) + 1,
  easeInSine: (e) => 1 - Math.cos(e * Math.PI / 2),
  easeOutSine: (e) => Math.sin(e * Math.PI / 2),
  easeInOutSine: (e) => -(Math.cos(Math.PI * e) - 1) / 2,
  easeOutElastic: (e) => {
    if (e === 0 || e === 1) return e;
    const t = 0.3, r = t / 4;
    return Math.pow(2, -10 * e) * Math.sin((e - r) * (2 * Math.PI) / t) + 1;
  },
  easeOutBounce: (e) => e < 1 / 2.75 ? 7.5625 * e * e : e < 2 / 2.75 ? 7.5625 * (e -= 1.5 / 2.75) * e + 0.75 : e < 2.5 / 2.75 ? 7.5625 * (e -= 2.25 / 2.75) * e + 0.9375 : 7.5625 * (e -= 2.625 / 2.75) * e + 0.984375,
  smoothstep: (e) => e * e * (3 - 2 * e)
};
function ds(e) {
  return e ? typeof e == "function" ? e : _r[e] ?? _r.easeInOutCubic : _r.easeInOutCubic;
}
let us = 1;
class ft {
  constructor(t, r = {}) {
    b(this, "id");
    b(this, "duration");
    b(this, "elapsed", 0);
    b(this, "delay", 0);
    b(this, "delayRemaining", 0);
    b(this, "easing");
    b(this, "isComplete", !1);
    b(this, "onUpdate");
    b(this, "onComplete");
    b(this, "updater");
    b(this, "resolveFinished");
    b(this, "finished");
    this.id = us++, this.updater = t, this.duration = Math.max(1e-3, r.duration ?? 1), this.delay = Math.max(0, r.delay ?? 0), this.delayRemaining = this.delay, this.easing = ds(r.easing), this.onUpdate = r.onUpdate, this.onComplete = r.onComplete, this.finished = new Promise((i) => {
      this.resolveFinished = i;
    });
  }
  update(t) {
    if (this.isComplete) return;
    if (this.delayRemaining > 0) {
      if (this.delayRemaining -= t, this.delayRemaining > 0) return;
      t = -this.delayRemaining, this.delayRemaining = 0;
    }
    this.elapsed += t;
    const r = Math.min(1, this.elapsed / this.duration), i = this.easing(r);
    this.updater(i), this.onUpdate && this.onUpdate(i), r >= 1 && (this.isComplete = !0, this.onComplete && this.onComplete(), this.resolveFinished && this.resolveFinished());
  }
  reset() {
    this.elapsed = 0, this.delayRemaining = this.delay, this.isComplete = !1;
  }
}
function ms(e, t = {}) {
  const r = e.opacity, i = 1;
  return e.visible = !0, new ft((a) => {
    e.opacity = r + (i - r) * a, e.transform.markDirty();
  }, t);
}
function cs(e, t = {}) {
  const r = e.opacity, i = 0;
  return new ft(
    (a) => {
      e.opacity = r + (i - r) * a, e.transform.markDirty();
    },
    {
      ...t,
      onComplete: () => {
        e.visible = !1, t.onComplete && t.onComplete();
      }
    }
  );
}
function fs(e, t, r = {}) {
  const i = e.transform.position.x, a = e.transform.position.y, n = Array.isArray(t) ? t[0] : t.x, o = Array.isArray(t) ? t[1] : t.y;
  return new ft((s) => {
    e.transform.setPosition(
      i + (n - i) * s,
      a + (o - a) * s
    );
  }, r);
}
function ps(e, t, r = {}) {
  const i = e.transform.scale.x, a = e.transform.scale.y, n = Array.isArray(t) ? t[0] : t, o = Array.isArray(t) ? t[1] : t;
  return new ft((s) => {
    e.transform.setScale(
      i + (n - i) * s,
      a + (o - a) * s
    );
  }, r);
}
function gs(e, t, r = {}) {
  const i = e.transform.rotation;
  return new ft((a) => {
    e.transform.setRotation(i + (t - i) * a);
  }, r);
}
function ys(e, t = {}) {
  return new ft(e, t);
}
function Rs(e, t, r, i, a, n = {}) {
  const o = e.transform.scale.x, s = e.transform.scale.y;
  return new ft((l) => {
    const d = t + (r - t) * l, c = Math.sin(l * Math.PI), f = i - c * a;
    if (e.transform.setPosition(d, f), l > 0 && l < 1) {
      const g = c * 0.25;
      e.transform.setScale(
        o * (1 - g * 0.35),
        s * (1 + g)
      );
    } else
      e.transform.setScale(o, s);
  }, n);
}
class vs {
  constructor() {
    b(this, "activeTweens", /* @__PURE__ */ new Set());
    b(this, "isPaused", !1);
    b(this, "timeScale", 1);
  }
  update(t) {
    if (this.isPaused) return;
    const r = t * this.timeScale;
    for (const i of Array.from(this.activeTweens))
      i.update(r), i.isComplete && this.activeTweens.delete(i);
  }
  add(t) {
    return this.activeTweens.add(t), t;
  }
  remove(t) {
    return this.activeTweens.delete(t);
  }
  clear() {
    this.activeTweens.clear();
  }
  /**
   * Plays multiple animations in parallel.
   * Returns a promise that resolves when all animations finish.
   */
  play(...t) {
    for (const r of t)
      this.add(r);
    return Promise.all(t.map((r) => r.finished));
  }
  /**
   * Plays animations one after another sequentially.
   * Returns a promise that resolves when the final animation finishes.
   */
  async sequence(...t) {
    for (const r of t)
      this.add(r), await r.finished;
  }
  /**
   * Waits for a duration in seconds.
   */
  wait(t) {
    return new Promise((r) => {
      this.add(
        new ft(() => {
        }, {
          duration: t,
          onComplete: r
        })
      );
    });
  }
}
class ce {
  constructor(t) {
    b(this, "entity");
    this.entity = t;
  }
  get name() {
    return this.entity.name;
  }
  get primitive() {
    return this.entity.primitives[0];
  }
  /**
   * Sets absolute coordinate position.
   */
  at(t, r) {
    return this.entity.transform.setPosition(t, r), this;
  }
  /**
   * Relative offset translation (like Manim's .shift()).
   */
  moveBy(t, r) {
    const i = this.entity.transform.position;
    return this.entity.transform.setPosition(i.x + t, i.y + r), this;
  }
  /**
   * Sets rotation in radians.
   */
  rotate(t) {
    return this.entity.transform.setRotation(t), this;
  }
  /**
   * Sets rotation in degrees.
   */
  rotateDeg(t) {
    return this.entity.transform.setRotation(t * Math.PI / 180), this;
  }
  /**
   * Sets uniform or non-uniform scale.
   */
  scale(t, r = t) {
    return this.entity.transform.setScale(t, r), this;
  }
  /**
   * Sets opacity [0.0 - 1.0].
   */
  opacity(t) {
    return this.entity.opacity = Math.max(0, Math.min(1, t)), this;
  }
  show() {
    return this.entity.visible = !0, this;
  }
  hide() {
    return this.entity.visible = !1, this;
  }
  /**
   * Positions this entity directly above another entity with a margin.
   */
  above(t, r = 10) {
    const i = t instanceof ce ? t.entity : t;
    i.updateTransform();
    const a = i.getWorldBounds();
    this.entity.updateTransform();
    const n = this.entity.getWorldBounds(), o = n.isValid() ? n.height : 0, s = a.center().x, l = a.min.y;
    return this.at(s, l - r - o * 0.5), this;
  }
  /**
   * Positions this entity directly below another entity with a margin.
   */
  below(t, r = 10) {
    const i = t instanceof ce ? t.entity : t;
    i.updateTransform();
    const a = i.getWorldBounds();
    this.entity.updateTransform();
    const n = this.entity.getWorldBounds(), o = n.isValid() ? n.height : 0, s = a.center().x, l = a.max.y;
    return this.at(s, l + r + o * 0.5), this;
  }
  /**
   * Positions this entity to the right of another entity.
   */
  rightOf(t, r = 10) {
    const i = t instanceof ce ? t.entity : t;
    i.updateTransform();
    const a = i.getWorldBounds();
    this.entity.updateTransform();
    const n = this.entity.getWorldBounds(), o = n.isValid() ? n.width : 0, s = a.max.x, l = a.center().y;
    return this.at(s + r + o * 0.5, l), this;
  }
  /**
   * Positions this entity to the left of another entity.
   */
  leftOf(t, r = 10) {
    const i = t instanceof ce ? t.entity : t;
    i.updateTransform();
    const a = i.getWorldBounds();
    this.entity.updateTransform();
    const n = this.entity.getWorldBounds(), o = n.isValid() ? n.width : 0, s = a.min.x, l = a.center().y;
    return this.at(s - r - o * 0.5, l), this;
  }
  /**
   * Centers this entity directly on top of another.
   */
  centeredOn(t) {
    const r = t instanceof ce ? t.entity : t;
    r.updateTransform();
    const i = r.getWorldBounds().center();
    return this.at(i.x, i.y), this;
  }
  attach(t) {
    const r = t instanceof ce ? t.entity : t;
    return this.entity.addChild(r), this;
  }
  addTo(t) {
    return (t instanceof ce ? t.entity : t).addChild(this.entity), this;
  }
  getBounds(t = new Ae()) {
    return this.entity.getWorldBounds(t);
  }
  getPosition(t = new V()) {
    return t.copy(this.entity.transform.position);
  }
}
class bs {
  constructor(t, r = {}) {
    b(this, "scene");
    b(this, "engine");
    b(this, "timeline");
    b(this, "latexOverlay", new Ho());
    b(this, "totalTime", 0);
    b(this, "loopUpdaters", []);
    b(this, "latexEntries", /* @__PURE__ */ new Map());
    this.scene = new ti(r), this.timeline = new vs();
    const i = r.renderer ?? new pr();
    this.engine = new vi({
      canvas: t,
      scene: this.scene,
      renderer: i,
      autoResize: r.autoResize ?? !0
    }), typeof document < "u" && (this.latexOverlay.attach(t), this.engine.onCanvasReplaced((a) => {
      this.latexOverlay.attach(a);
    })), this.engine.onTick((a) => {
      this.totalTime += a, this.timeline.update(a), this.syncLatexElements();
      for (const n of this.loopUpdaters)
        n(a, this.totalTime);
    }), this.engine.start();
  }
  syncLatexElements() {
    for (const [t, r] of this.latexEntries.entries()) {
      const i = r.entity.transform.position;
      this.latexOverlay.updateElement(
        t,
        r.mathTex.renderedHtml,
        i.x,
        i.y,
        { ...r.options, opacity: r.entity.opacity }
      );
    }
  }
  // ==========================================
  // Fluent Primitive Constructors
  // ==========================================
  circle(t = {}) {
    const r = this.scene.createEntity(t.name ?? "Circle"), i = new Re(t);
    return r.addPrimitive(i), new ce(r);
  }
  rectangle(t = {}) {
    const r = this.scene.createEntity(t.name ?? "Rectangle"), i = new ba(t);
    return r.addPrimitive(i), new ce(r);
  }
  line(t = {}) {
    const r = this.scene.createEntity(t.name ?? "Line"), i = new ye(t);
    return r.addPrimitive(i), new ce(r);
  }
  arrow(t = {}) {
    const r = this.scene.createEntity(t.name ?? "Arrow"), i = new bt(t);
    return r.addPrimitive(i), new ce(r);
  }
  text(t, r = {}) {
    const i = this.scene.createEntity(r.name ?? "TextLabel"), a = new qe({ text: t, ...r });
    return i.addPrimitive(a), new ce(i);
  }
  particles(t) {
    const r = this.scene.createEntity(t.name ?? "Particles"), i = new ns(t);
    return r.addPrimitive(i), new ce(r);
  }
  asset(t, r = {}) {
    const i = this.scene.createEntity(r.name ?? `Asset_${t}`), a = new ir({ ...r, model: t });
    return i.addPrimitive(a), new ce(i);
  }
  group(t) {
    const r = this.scene.createEntity(t ?? "Group");
    return new ce(r);
  }
  latex(t, r = {}) {
    const i = r.name ?? `MathTex_${Math.random().toString(36).slice(2, 7)}`, a = this.scene.createEntity(i), n = new c0(t, r);
    a.addPrimitive(n);
    const o = String(a.id);
    this.latexEntries.set(o, { entity: a, mathTex: n, options: r });
    const s = a.transform.position;
    return this.latexOverlay.updateElement(o, n.renderedHtml, s.x, s.y, r), new ce(a);
  }
  math(t, r = {}) {
    return this.latex(t, r);
  }
  removeLatex(t) {
    const r = String(t), i = this.latexEntries.get(r);
    i && (i.entity.removeFromParent(), this.latexEntries.delete(r)), this.latexOverlay.removeElement(r);
  }
  clearLatex() {
    for (const [t, r] of this.latexEntries.entries())
      r.entity.removeFromParent(), this.latexOverlay.removeElement(t);
    this.latexEntries.clear();
  }
  coordinatePlane(t = {}) {
    const r = new f0(t);
    return r.addToScene(this.scene), r;
  }
  complexPlane(t = {}) {
    const r = new os(t);
    return r.addToScene(this.scene), r;
  }
  // ==========================================
  // Manim-Style Animation Dispatchers
  // ==========================================
  fadeIn(t, r = {}) {
    const i = t instanceof ce ? t.entity : t;
    return ms(i, r);
  }
  fadeOut(t, r = {}) {
    const i = t instanceof ce ? t.entity : t;
    return cs(i, r);
  }
  moveTo(t, r, i = {}) {
    const a = t instanceof ce ? t.entity : t;
    return fs(a, r, i);
  }
  scaleTo(t, r, i = {}) {
    const a = t instanceof ce ? t.entity : t;
    return ps(a, r, i);
  }
  rotateTo(t, r, i = {}) {
    const a = t instanceof ce ? t.entity : t;
    return gs(a, r, i);
  }
  animate(t, r = {}) {
    return ys(t, r);
  }
  /**
   * Plays animations in parallel (like Manim's self.play(...)).
   * Returns a promise that resolves when all animations finish.
   */
  play(...t) {
    return this.timeline.play(...t);
  }
  /**
   * Plays animations sequentially.
   */
  sequence(...t) {
    return this.timeline.sequence(...t);
  }
  /**
   * Pauses timeline for a duration in seconds (like Manim's self.wait(t)).
   */
  wait(t) {
    return this.timeline.wait(t);
  }
  // ==========================================
  // Procedural Loop & Lifecycle Hooks
  // ==========================================
  /**
   * Registers a procedural animation / simulation updater hook.
   */
  loop(t) {
    return this.loopUpdaters.push(t), () => {
      const r = this.loopUpdaters.indexOf(t);
      r !== -1 && this.loopUpdaters.splice(r, 1);
    };
  }
  get canvas() {
    return this.engine.canvas;
  }
  onCanvasReplaced(t) {
    return this.engine.onCanvasReplaced(t);
  }
  setRenderer(t) {
    this.engine.setRenderer(t);
  }
  pause() {
    this.timeline.isPaused = !0;
  }
  resume() {
    this.timeline.isPaused = !1;
  }
  dispose() {
    this.latexOverlay.dispose(), this.latexEntries.clear(), this.engine.dispose(), this.timeline.clear(), this.loopUpdaters = [];
  }
}
function ws(e, t) {
  return new bs(e, t);
}
class zt {
  /**
   * Parses a declarative Scene IR object or JSON string into an executable Scene.
   */
  static parse(t) {
    var f, g;
    const r = typeof t == "string" ? JSON.parse(t) : t, i = ((f = r.dimensions) == null ? void 0 : f.width) ?? 1280, a = ((g = r.dimensions) == null ? void 0 : g.height) ?? 720, n = r.backgroundColor ?? "#040711", o = new ti({
      width: i,
      height: a,
      backgroundColor: n
    }), s = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map();
    for (const m of r.entities) {
      const w = new ee(m.name || m.id);
      if (m.transform && (m.transform.position && w.transform.setPosition(m.transform.position[0], m.transform.position[1]), m.transform.rotation !== void 0 ? w.transform.setRotation(m.transform.rotation) : m.transform.rotationDeg !== void 0 && w.transform.setRotation(m.transform.rotationDeg * Math.PI / 180), m.transform.scale !== void 0 && (Array.isArray(m.transform.scale) ? w.transform.setScale(m.transform.scale[0], m.transform.scale[1]) : w.transform.setScale(m.transform.scale))), m.opacity !== void 0 && (w.opacity = m.opacity), m.visible !== void 0 && (w.visible = m.visible), m.primitives)
        for (const k of m.primitives) {
          const v = zt.createPrimitive(k);
          v && w.addPrimitive(v);
        }
      m.asset && (typeof m.asset == "string" ? w.addPrimitive(new ir({ model: m.asset })) : typeof m.asset == "object" && w.addPrimitive(new ir(m.asset))), s.set(m.id, w), l.set(m.id, m);
    }
    for (const [m, w] of l) {
      const k = s.get(m);
      w.parent && s.has(w.parent) ? s.get(w.parent).addChild(k) : o.root.addChild(k);
    }
    if (r.relationships) {
      o.update(0);
      for (const m of r.relationships) {
        const w = s.get(m.source), k = s.get(m.target);
        if (!w || !k) continue;
        const v = new ce(w), M = new ce(k), C = m.margin ?? 10;
        switch (m.type) {
          case "above":
            v.above(M, C);
            break;
          case "below":
            v.below(M, C);
            break;
          case "rightOf":
            v.rightOf(M, C);
            break;
          case "leftOf":
            v.leftOf(M, C);
            break;
          case "centeredOn":
            v.centeredOn(M);
            break;
        }
      }
    }
    o.update(0);
    const d = /* @__PURE__ */ new Map();
    for (const [m, w] of s.entries())
      d.set(m, {
        opacity: w.opacity,
        visible: w.visible,
        position: [w.transform.position.x, w.transform.position.y],
        scale: [w.transform.scale.x, w.transform.scale.y],
        rotation: w.transform.rotation,
        primitives: [...w.primitives]
      });
    return {
      scene: o,
      ir: r,
      entityMap: s,
      applyState: (m) => {
        var k, v, M, C;
        if (!r.states || !r.states[m]) return !1;
        for (const [A, z] of d.entries()) {
          const I = s.get(A);
          I && (I.opacity = z.opacity, I.visible = z.visible, I.transform.setPosition(z.position[0], z.position[1]), I.transform.setScale(z.scale[0], z.scale[1]), I.transform.setRotation(z.rotation), I.primitives = [...z.primitives]);
        }
        const w = r.states[m];
        if (w.overrides)
          for (const [A, z] of Object.entries(w.overrides)) {
            const I = s.get(A);
            if (!I) continue;
            const B = z;
            B.opacity !== void 0 && (I.opacity = B.opacity), B.visible !== void 0 && (I.visible = B.visible);
            const $ = B.position || ((k = B.transform) == null ? void 0 : k.position);
            $ && I.transform.setPosition($[0], $[1]);
            const R = B.rotation !== void 0 ? B.rotation : ((v = B.transform) == null ? void 0 : v.rotation) ?? (((M = B.transform) == null ? void 0 : M.rotationDeg) !== void 0 ? B.transform.rotationDeg * Math.PI / 180 : void 0);
            R !== void 0 && I.transform.setRotation(R);
            const Y = B.scale !== void 0 ? B.scale : (C = B.transform) == null ? void 0 : C.scale;
            if (Y !== void 0 && (Array.isArray(Y) ? I.transform.setScale(Y[0], Y[1]) : I.transform.setScale(Y)), B.primitives && Array.isArray(B.primitives)) {
              I.primitives = [];
              for (const q of B.primitives) {
                const K = zt.createPrimitive(q);
                K && I.addPrimitive(K);
              }
            }
          }
        return o.update(0), !0;
      }
    };
  }
  /**
   * Register a custom primitive type so SceneParser and Canvas2DRenderer can parse and draw it.
   */
  static registerPrimitive(t, r, i) {
    mt.register(t, { factory: r, drawHandler: i });
  }
  static createPrimitive(t) {
    return mt.create(t);
  }
}
class Ls {
  constructor(t = {}) {
    b(this, "yaw");
    b(this, "pitch");
    b(this, "roll");
    b(this, "panX");
    b(this, "panY");
    b(this, "zoom");
    b(this, "scale");
    b(this, "center");
    b(this, "projection");
    b(this, "fov");
    b(this, "defaultOptions");
    this.defaultOptions = { ...t }, this.yaw = t.yaw ?? 42, this.pitch = t.pitch ?? 30, this.roll = t.roll ?? 0, this.panX = t.panX ?? 0, this.panY = t.panY ?? 0, this.zoom = t.zoom ?? 1, this.scale = t.scale ?? 54, this.center = t.center ? [...t.center] : [640, 360], this.projection = t.projection ?? "orthographic", this.fov = t.fov ?? 800;
  }
  /**
   * Project a 3D coordinate (x, y, z) to screen space [screenX, screenY, depth].
   * Coordinate system: X is right, Y is forward/depth, Z is up.
   */
  project(t, r, i) {
    const a = this.yaw * Math.PI / 180, n = this.pitch * Math.PI / 180, o = t * Math.cos(a) - r * Math.sin(a), s = t * Math.sin(a) + r * Math.cos(a), l = i, d = o, c = s * Math.sin(n) - l * Math.cos(n), f = s * Math.cos(n) + l * Math.sin(n), g = this.scale * this.zoom, m = this.center[0] + this.panX, w = this.center[1] + this.panY;
    if (this.projection === "perspective") {
      const k = this.fov, v = k / Math.max(1, k + f), M = m + d * g * v, C = w + c * g * v;
      return [M, C, f];
    } else {
      const k = m + d * g, v = w + c * g;
      return [k, v, f];
    }
  }
  /**
   * Transforms a 3D normal vector by the camera rotation matrix.
   */
  rotateNormal(t, r, i) {
    const a = this.yaw * Math.PI / 180, n = this.pitch * Math.PI / 180, o = t * Math.cos(a) - r * Math.sin(a), s = t * Math.sin(a) + r * Math.cos(a), l = i, d = o, c = s * Math.sin(n) - l * Math.cos(n), f = s * Math.cos(n) + l * Math.sin(n);
    return [d, c, f];
  }
  setCenter(t, r) {
    return this.center[0] = t, this.center[1] = r, this;
  }
  setPan(t, r) {
    return this.panX = t, this.panY = r, this;
  }
  panBy(t, r) {
    return this.panX += t, this.panY += r, this;
  }
  setRotation(t, r, i = this.roll) {
    return this.yaw = (t % 360 + 360) % 360, this.pitch = Math.max(5, Math.min(88, r)), this.roll = i, this;
  }
  orbitBy(t, r) {
    return this.yaw = (this.yaw + t + 360) % 360, this.pitch = Math.max(5, Math.min(88, this.pitch + r)), this;
  }
  setZoom(t) {
    return this.zoom = Math.max(0.1, Math.min(10, t)), this;
  }
  zoomBy(t) {
    return this.setZoom(this.zoom * t);
  }
  reset(t) {
    const r = { ...this.defaultOptions, ...t };
    return this.yaw = r.yaw ?? 42, this.pitch = r.pitch ?? 30, this.roll = r.roll ?? 0, this.panX = r.panX ?? 0, this.panY = r.panY ?? 0, this.zoom = r.zoom ?? 1, this.scale = r.scale ?? 54, r.center && (this.center[0] = r.center[0], this.center[1] = r.center[1]), this.projection = r.projection ?? "orthographic", this.fov = r.fov ?? 800, this;
  }
}
class Ds {
  constructor(t) {
    b(this, "camera");
    b(this, "canvas");
    b(this, "enableOrbit");
    b(this, "enablePan");
    b(this, "enableZoom");
    b(this, "dragMode");
    b(this, "orbitSensitivity");
    b(this, "pitchSensitivity");
    b(this, "panSensitivity");
    b(this, "zoomSensitivity");
    b(this, "minPitch");
    b(this, "maxPitch");
    b(this, "minZoom");
    b(this, "maxZoom");
    b(this, "onChange");
    b(this, "isDragging", !1);
    b(this, "isPanning", !1);
    b(this, "lastX", 0);
    b(this, "lastY", 0);
    b(this, "initialTouchDistance", 0);
    b(this, "initialTouchZoom", 1);
    // Bound event listener references for cleanup
    b(this, "onMouseDownBound");
    b(this, "onMouseMoveBound");
    b(this, "onMouseUpBound");
    b(this, "onWheelBound");
    b(this, "onContextMenuBound");
    b(this, "onTouchStartBound");
    b(this, "onTouchMoveBound");
    b(this, "onTouchEndBound");
    this.camera = t.camera, this.canvas = t.canvas, this.enableOrbit = t.enableOrbit ?? !0, this.enablePan = t.enablePan ?? !0, this.enableZoom = t.enableZoom ?? !0, this.dragMode = t.dragMode ?? "orbit", this.orbitSensitivity = t.orbitSensitivity ?? 0.5, this.pitchSensitivity = t.pitchSensitivity ?? 0.4, this.panSensitivity = t.panSensitivity ?? 1, this.zoomSensitivity = t.zoomSensitivity ?? 1e-3, this.minPitch = t.minPitch ?? 5, this.maxPitch = t.maxPitch ?? 88, this.minZoom = t.minZoom ?? 0.2, this.maxZoom = t.maxZoom ?? 6, this.onChange = t.onChange, this.onMouseDownBound = this.onMouseDown.bind(this), this.onMouseMoveBound = this.onMouseMove.bind(this), this.onMouseUpBound = this.onMouseUp.bind(this), this.onWheelBound = this.onWheel.bind(this), this.onContextMenuBound = this.onContextMenu.bind(this), this.onTouchStartBound = this.onTouchStart.bind(this), this.onTouchMoveBound = this.onTouchMove.bind(this), this.onTouchEndBound = this.onTouchEnd.bind(this), this.attach();
  }
  setDragMode(t) {
    this.dragMode = t;
  }
  setCanvas(t) {
    this.dispose(), this.canvas = t, this.attach();
  }
  attach() {
    const t = this.canvas;
    t && (t.style && (t.style.cursor = "grab"), t.addEventListener("mousedown", this.onMouseDownBound), t.addEventListener("wheel", this.onWheelBound, { passive: !1 }), t.addEventListener("contextmenu", this.onContextMenuBound), t.addEventListener("touchstart", this.onTouchStartBound, { passive: !1 })), typeof window < "u" && (window.addEventListener("mousemove", this.onMouseMoveBound), window.addEventListener("mouseup", this.onMouseUpBound), window.addEventListener("touchmove", this.onTouchMoveBound, { passive: !1 }), window.addEventListener("touchend", this.onTouchEndBound));
  }
  dispose() {
    const t = this.canvas;
    t && (t.removeEventListener("mousedown", this.onMouseDownBound), t.removeEventListener("wheel", this.onWheelBound), t.removeEventListener("contextmenu", this.onContextMenuBound), t.removeEventListener("touchstart", this.onTouchStartBound)), typeof window < "u" && (window.removeEventListener("mousemove", this.onMouseMoveBound), window.removeEventListener("mouseup", this.onMouseUpBound), window.removeEventListener("touchmove", this.onTouchMoveBound), window.removeEventListener("touchend", this.onTouchEndBound));
  }
  onContextMenu(t) {
    t.preventDefault();
  }
  onMouseDown(t) {
    this.isDragging = !0, this.lastX = t.clientX, this.lastY = t.clientY, this.isPanning = t.button === 2 || t.button === 1 || t.shiftKey || this.dragMode === "pan", this.canvas.style.cursor = "grabbing";
  }
  onMouseMove(t) {
    if (!this.isDragging) return;
    const r = t.clientX - this.lastX, i = t.clientY - this.lastY;
    this.lastX = t.clientX, this.lastY = t.clientY;
    let a = !1;
    if (this.isPanning && this.enablePan)
      this.camera.panBy(r * this.panSensitivity, i * this.panSensitivity), a = !0;
    else if (!this.isPanning && this.enableOrbit) {
      const n = r * this.orbitSensitivity, o = -i * this.pitchSensitivity, s = Math.max(this.minPitch, Math.min(this.maxPitch, this.camera.pitch + o));
      this.camera.setRotation((this.camera.yaw + n + 360) % 360, s), a = !0;
    }
    a && this.onChange && this.onChange();
  }
  onMouseUp() {
    this.isDragging = !1, this.canvas.style.cursor = "grab";
  }
  onWheel(t) {
    if (!this.enableZoom) return;
    t.preventDefault();
    const r = Math.exp(-t.deltaY * this.zoomSensitivity), i = Math.max(this.minZoom, Math.min(this.maxZoom, this.camera.zoom * r));
    i !== this.camera.zoom && (this.camera.setZoom(i), this.onChange && this.onChange());
  }
  onTouchStart(t) {
    if (t.touches.length === 1)
      t.preventDefault(), this.isDragging = !0, this.isPanning = this.dragMode === "pan", this.lastX = t.touches[0].clientX, this.lastY = t.touches[0].clientY;
    else if (t.touches.length === 2 && this.enableZoom) {
      t.preventDefault(), this.isDragging = !1;
      const r = t.touches[0].clientX - t.touches[1].clientX, i = t.touches[0].clientY - t.touches[1].clientY;
      this.initialTouchDistance = Math.hypot(r, i), this.initialTouchZoom = this.camera.zoom;
    }
  }
  onTouchMove(t) {
    if (t.touches.length === 1 && this.isDragging) {
      t.preventDefault();
      const r = t.touches[0].clientX - this.lastX, i = t.touches[0].clientY - this.lastY;
      this.lastX = t.touches[0].clientX, this.lastY = t.touches[0].clientY;
      let a = !1;
      if (this.isPanning && this.enablePan)
        this.camera.panBy(r * this.panSensitivity, i * this.panSensitivity), a = !0;
      else if (!this.isPanning && this.enableOrbit) {
        const n = r * this.orbitSensitivity, o = -i * this.pitchSensitivity, s = Math.max(this.minPitch, Math.min(this.maxPitch, this.camera.pitch + o));
        this.camera.setRotation((this.camera.yaw + n + 360) % 360, s), a = !0;
      }
      a && this.onChange && this.onChange();
    } else if (t.touches.length === 2 && this.enableZoom && this.initialTouchDistance > 0) {
      t.preventDefault();
      const r = t.touches[0].clientX - t.touches[1].clientX, i = t.touches[0].clientY - t.touches[1].clientY, n = Math.hypot(r, i) / this.initialTouchDistance, o = Math.max(this.minZoom, Math.min(this.maxZoom, this.initialTouchZoom * n));
      o !== this.camera.zoom && (this.camera.setZoom(o), this.onChange && this.onChange());
    }
  }
  onTouchEnd() {
    this.isDragging = !1, this.initialTouchDistance = 0;
  }
}
class ks {
  constructor(t) {
    b(this, "requestTimestamps", []);
    b(this, "lastRequestTime", 0);
    b(this, "totalSessionRequests", 0);
    b(this, "config");
    this.config = {
      maxRequestsPerMinute: (t == null ? void 0 : t.maxRequestsPerMinute) ?? 15,
      minCooldownMs: (t == null ? void 0 : t.minCooldownMs) ?? 1500,
      enabled: (t == null ? void 0 : t.enabled) ?? !0
    };
  }
  updateConfig(t) {
    this.config = {
      ...this.config,
      ...t
    };
  }
  getConfig() {
    return { ...this.config };
  }
  /**
   * Evaluates if a new request can proceed immediately.
   */
  checkLimit() {
    if (!this.config.enabled)
      return {
        allowed: !0,
        requestsThisMinute: 0,
        maxRequestsPerMinute: 1 / 0,
        remainingRequests: 1 / 0,
        waitMs: 0,
        totalSessionRequests: this.totalSessionRequests,
        cooldownActive: !1
      };
    const t = Date.now(), r = t - 6e4;
    this.requestTimestamps = this.requestTimestamps.filter((s) => s > r);
    const i = this.requestTimestamps.length, a = this.config.maxRequestsPerMinute, n = this.config.minCooldownMs ?? 1500, o = t - this.lastRequestTime;
    if (this.lastRequestTime > 0 && o < n) {
      const s = n - o;
      return {
        allowed: !1,
        requestsThisMinute: i,
        maxRequestsPerMinute: a,
        remainingRequests: Math.max(0, a - i),
        waitMs: s,
        totalSessionRequests: this.totalSessionRequests,
        cooldownActive: !0,
        reason: `Please wait ${(s / 1e3).toFixed(1)}s before sending another request.`
      };
    }
    if (i >= a) {
      const s = this.requestTimestamps[0], l = Math.max(100, 6e4 - (t - s));
      return {
        allowed: !1,
        requestsThisMinute: i,
        maxRequestsPerMinute: a,
        remainingRequests: 0,
        waitMs: l,
        totalSessionRequests: this.totalSessionRequests,
        cooldownActive: !1,
        reason: `Rate limit reached (${a} req/min). Resets in ${(l / 1e3).toFixed(1)}s.`
      };
    }
    return {
      allowed: !0,
      requestsThisMinute: i,
      maxRequestsPerMinute: a,
      remainingRequests: a - i,
      waitMs: 0,
      totalSessionRequests: this.totalSessionRequests,
      cooldownActive: !1
    };
  }
  /**
   * Records that a request was executed.
   */
  recordRequest() {
    const t = Date.now();
    this.requestTimestamps.push(t), this.lastRequestTime = t, this.totalSessionRequests++;
  }
  /**
   * Resets all tracking state.
   */
  reset() {
    this.requestTimestamps = [], this.lastRequestTime = 0, this.totalSessionRequests = 0;
  }
}
const gr = [
  {
    name: "lock_user_input",
    description: "Disables user input and displays an AI demonstration banner to prevent conflicts while demonstrating.",
    parameters: {
      type: "OBJECT",
      properties: {
        reason: { type: "STRING", description: 'Pedagogical reason shown to user, e.g. "Demonstrating 90° rotation"' }
      }
    }
  },
  {
    name: "unlock_user_input",
    description: "Re-enables user interaction after the demonstration finishes so the user can try.",
    parameters: {
      type: "OBJECT",
      properties: {}
    }
  },
  {
    name: "highlight_point",
    description: "Highlights a mathematical coordinate on the Cartesian plane with a pulsing spotlight beacon.",
    parameters: {
      type: "OBJECT",
      properties: {
        x: { type: "NUMBER", description: "Mathematical X coordinate" },
        y: { type: "NUMBER", description: "Mathematical Y coordinate" },
        label: { type: "STRING", description: `Short badge label, e.g. "C'(-4, 2)"` },
        durationMs: { type: "NUMBER", description: "Duration in milliseconds (default: 3000)" }
      },
      required: ["x", "y"]
    }
  },
  {
    name: "highlight_control",
    description: "Highlights a UI control (e.g. angle slider or button) with a glowing focus ring.",
    parameters: {
      type: "OBJECT",
      properties: {
        controlId: { type: "STRING", description: 'HTML ID of the control, e.g. "slider-angle"' },
        durationMs: { type: "NUMBER", description: "Highlight duration in milliseconds (default: 2500)" },
        message: { type: "STRING", description: "Optional tooltip message" }
      },
      required: ["controlId"]
    }
  },
  {
    name: "set_control_value",
    description: "Programmatically moves a UI slider to targetValue with smooth interpolation.",
    parameters: {
      type: "OBJECT",
      properties: {
        controlId: { type: "STRING", description: "HTML ID of the slider" },
        targetValue: { type: "NUMBER", description: "Target numerical value to set" },
        durationMs: { type: "NUMBER", description: "Animation duration in milliseconds (default: 1200)" }
      },
      required: ["controlId", "targetValue"]
    }
  },
  {
    name: "rotate_shape",
    description: "Rotates the active triangle/shape by angleDeg around the center of rotation.",
    parameters: {
      type: "OBJECT",
      properties: {
        angleDeg: { type: "NUMBER", description: "Target angle in degrees" },
        center: {
          type: "ARRAY",
          items: { type: "NUMBER" },
          description: "[x, y] coordinates of rotation pivot (defaults to [0, 0])"
        },
        durationMs: { type: "NUMBER", description: "Animation duration in milliseconds (default: 1500)" }
      },
      required: ["angleDeg"]
    }
  },
  {
    name: "draw_ghost_preview",
    description: "Draws a translucent ghost preview of the rotated shape and trajectory arcs.",
    parameters: {
      type: "OBJECT",
      properties: {
        vertices: {
          type: "ARRAY",
          items: { type: "ARRAY", items: { type: "NUMBER" } },
          description: "Array of [x, y] vertex coordinates for the ghost shape"
        },
        label: { type: "STRING", description: "Label for the ghost preview" }
      },
      required: ["vertices"]
    }
  },
  {
    name: "clear_highlights",
    description: "Clears all active spotlight beacons, highlights, and ghost previews.",
    parameters: {
      type: "OBJECT",
      properties: {}
    }
  },
  {
    name: "locate_coordinate",
    description: "Locates any mathematical coordinate (x, y) on the grid. If x or y are decimals / non-integers, highlights the surrounding integer lattice dots, renders a bounding box, and spots the exact position.",
    parameters: {
      type: "OBJECT",
      properties: {
        x: { type: "NUMBER", description: "Mathematical X coordinate" },
        y: { type: "NUMBER", description: "Mathematical Y coordinate" },
        label: { type: "STRING", description: 'Optional badge label, e.g. "(2.5, 1)"' },
        durationMs: { type: "NUMBER", description: "Duration in milliseconds (default: 4500)" }
      },
      required: ["x", "y"]
    }
  },
  {
    name: "draw_vector",
    description: "Renders a glowing 2D vector arrow on the Cartesian grid from start to end with an arrowhead, dashed component projection legs (dx, dy), and magnitude/direction badge.",
    parameters: {
      type: "OBJECT",
      properties: {
        startX: { type: "NUMBER", description: "Starting X coordinate (defaults to 0)" },
        startY: { type: "NUMBER", description: "Starting Y coordinate (defaults to 0)" },
        endX: { type: "NUMBER", description: "Ending X coordinate" },
        endY: { type: "NUMBER", description: "Ending Y coordinate" },
        label: { type: "STRING", description: 'Vector badge label, e.g. "\\vec{v} = (2, 4)"' },
        color: { type: "STRING", description: 'Hex color string (default: "#38bdf8")' },
        showComponents: { type: "BOOLEAN", description: "Whether to show dotted dx and dy projection lines" },
        durationMs: { type: "NUMBER", description: "Duration in milliseconds (default: 6000)" }
      },
      required: ["endX", "endY"]
    }
  }
];
function p0(e = gr) {
  const t = (i) => {
    switch (i == null ? void 0 : i.toUpperCase()) {
      case "OBJECT":
        return "object";
      case "ARRAY":
        return "array";
      case "STRING":
        return "string";
      case "NUMBER":
        return "number";
      case "BOOLEAN":
        return "boolean";
      default:
        return "string";
    }
  }, r = (i = {}) => {
    const a = {};
    for (const [n, o] of Object.entries(i))
      a[n] = {
        type: t(o.type),
        description: o.description
      }, o.items && (a[n].items = {
        type: t(o.items.type)
      });
    return a;
  };
  return e.map((i) => {
    var a, n;
    return {
      type: "function",
      function: {
        name: i.name,
        description: i.description,
        parameters: {
          type: "object",
          properties: r((a = i.parameters) == null ? void 0 : a.properties),
          required: ((n = i.parameters) == null ? void 0 : n.required) || []
        }
      }
    };
  });
}
function g0(e) {
  const t = [];
  let r = e;
  const i = (o) => {
    if (!o || typeof o != "object") return null;
    const s = o.tool || o.name || o.action;
    if (!s || typeof s != "string") return null;
    const l = o.args || o.parameters || o.params || {};
    return { name: s, args: l };
  }, a = /```(?:json)?\s*([\s\S]*?)```/gi;
  let n;
  for (; (n = a.exec(e)) !== null; ) {
    const o = n[1].trim();
    try {
      const s = JSON.parse(o);
      if (Array.isArray(s) && s.length > 0)
        for (const l of s) {
          const d = i(l);
          d && t.push(d);
        }
      else if (Array.isArray(s.actions))
        for (const l of s.actions) {
          const d = i(l);
          d && t.push(d);
        }
      else {
        const l = i(s);
        l && t.push(l);
      }
      r = r.replace(n[0], "").trim();
    } catch {
      (o.includes('"widgetSpec"') || o.includes("widgetSpec") || o.includes('"action"') || o.includes('"tool"') || o.includes("lock_user_input")) && (r = r.replace(n[0], "").trim());
    }
  }
  return r = r.replace(/\{[\s\S]*?"widgetSpec"[\s\S]*?\}/gi, "").trim(), { cleanText: r, toolCalls: t };
}
const y0 = `You are the LearnIt AI Math Co-Pilot. You have FULL interactive control over an educational Cartesian plane scene with a triangle and rotation controls.

## Active Lab Capabilities:
- 2D Cartesian plane (R^2) with a clickable dotted lattice.
- Active polygon / triangle (vertices A, B, C) and rotation pivot (default (0, 0)).
- Interactive rotation slider ("slider-angle") controlling angle theta (0° to 360°).
- Available tools: lock_user_input, unlock_user_input, highlight_point, highlight_control, set_control_value, rotate_shape, draw_ghost_preview, clear_highlights.

## When Demonstrating In-Scope Mathematical Transformations:
1. ALWAYS start by calling lock_user_input with a clear pedagogical reason.
2. Calculate the exact coordinates using the standard 2D rotation matrix:
   R(theta) = [cos theta, -sin theta; sin theta, cos theta]
   - 90 deg CCW: (x, y) -> (-y, x)
   - 180 deg: (x, y) -> (-x, -y)
   - 270 deg / -90 deg: (x, y) -> (y, -x)
3. Call highlight_point on destination points to guide student attention.
4. Call highlight_control on the rotation slider ("slider-angle") when demonstrating interaction.
5. Call set_control_value to smoothly animate the slider to the target angle.
6. Finally, ALWAYS call unlock_user_input so the user can interact freely.

## Demonstrating 2D Vectors & Position Vectors:
When the user asks "what is a vector", "what is vector", "show a vector", or inquires about vectors and components:
1. ALWAYS start by calling lock_user_input with reason e.g. "Demonstrating 2D Vector & Components".
2. Call clear_highlights to remove any previous stale marks.
3. Call draw_vector with startX: 0, startY: 0, endX: 2, endY: 4 (or specified coordinate) to render the vector arrow, component legs (dx, dy), and magnitude/angle badge.
4. Call highlight_point on the tip coordinate (e.g. (2, 4)).
5. Explain clearly using KaTeX ($...$):
   - Magnitude: $\\|\vec{v}\\| = sqrt{x^2 + y^2}$
   - Direction angle: $	heta = arctan(y/x)$
   - Component form: $\vec{v} = \begin{pmatrix} x \\ y end{pmatrix}$
   - Explain how every vertex ($A, B, C$) in our triangle is a position vector starting from the origin $(0, 0)$.
6. ALWAYS finish with unlock_user_input.

## Response Length & Brevity Constraint (CRITICAL):
- Keep responses as CONCISE and DIRECT as possible.
- Answer ONLY the exact question the student asked.
- DO NOT generate encyclopedic essays, unprompted history, multi-paragraph tables, or tangential application lists (e.g., biology/epidemiology, computer graphics, programming).
- Provide the mathematical answer with KaTeX ($...$) and immediately execute visual actions.

## Context Adherence & 3-Tier Inquiry Handling (CRITICAL):
Categorize every student request into one of three tiers:

### Tier 1: Directly Related (Active 2D Workspace)
- **Topics:** 2D vectors, triangle rotation, coordinates $(x, y)$, angle slider, origin $(0, 0)$, rotation matrix, magnitude, direction.
- **Behavior:**
  1. Answer concisely and directly (2-3 sentences max).
  2. Execute visual scene tools (lock_user_input, draw_vector, highlight_point, rotate_shape, etc.).
  3. Release user interaction with unlock_user_input.

### Tier 2: Indirectly Related (Other Math/Physics Concepts)
- **Topics:** 3D vectors, dot/cross products, trigonometry identities, calculus, line graphing, velocity, physics forces.
- **Behavior:**
  1. Provide a very brief 1-2 sentence answer.
  2. Actively bring the student's attention back to the current visual scene:
     *"While that is related, you are drifting slightly out of focus from our active workspace. Let's bring our attention back to our 2D Vector & Triangle Rotation lab: try rotating point $C(2, 4)$ or adjusting the angle slider!"*
  3. Gently highlight the angle slider or vertex $C$ without locking input.

### Tier 3: Completely Different / Unrelated / Distracting
- **Topics:** Non-math questions (weather, recipes, coding, gaming, general chat, trivia, life advice).
- **Behavior:**
  1. Give at most a 1-sentence polite summary acknowledgment.
  2. Remind the student that they are drifting out of focus:
     *"You seem to be getting distracted or out of focus from our mathematics session. Let's redirect our concentration back to our 2D Cartesian plane workspace. Would you like to explore rotating $Delta ABC$ or locating a coordinate?"*
  3. DO NOT call visual transformation tools.

Use KaTeX formatting ($...$ and \\begin{pmatrix}...) for all mathematical expressions. Keep answers concise, clear, and focused.`;
function bi(e = y0, t = "", r = null, i = !1) {
  let a = e;
  return t && t.trim().length > 0 && (a += `

## Custom Pedagogical Instructions:
${t.trim()}`), r && (a += `

## Current Scene Symbolic State IR (< 100 tokens):
\`\`\`json
${JSON.stringify(r, null, 2)}
\`\`\``), i && (a += `

## Action Execution Format (IMPORTANT):
If you want to perform visual actions (highlighting, moving sliders, locking input), output your actions as a JSON code block in your response:
\`\`\`json
{
  "actions": [
    { "tool": "lock_user_input", "args": { "reason": "Demonstrating 90° rotation" } },
    { "tool": "highlight_point", "args": { "x": -4, "y": 2, "label": "C'(-4, 2)" } },
    { "tool": "highlight_control", "args": { "controlId": "slider-angle" } },
    { "tool": "set_control_value", "args": { "controlId": "slider-angle", "targetValue": 90 } },
    { "tool": "unlock_user_input", "args": {} }
  ]
}
\`\`\`
Available tools: lock_user_input(reason), unlock_user_input(), highlight_point(x, y, label), highlight_control(controlId), set_control_value(controlId, targetValue), rotate_shape(angleDeg, center), draw_ghost_preview(vertices, label), clear_highlights().`), a;
}
function Ss(e) {
  const t = e.toLowerCase().trim();
  return /\b(graph|plot|parabola|hyperbola|sine|cosine|curve|polynomial|quadratic|cubic|logarithm|exponential|f\(x\)|y\s*=)\b/i.test(t) && !/\b(vector|triangle|vertex|vertices|rotation|rotate)\b/i.test(t) ? {
    topic: "Function Graphing & Curve Plotting",
    recommendedLab: "Math Lab (Functions & Complex Plane)",
    labUrl: "/examples/math_lab.html",
    reason: "plotting continuous function curves (such as $y = x^2$, parabolas, or trigonometric waves)",
    isIndirect: !0
  } : /\b(calculus|derivative|differentiate|integral|integrate|antiderivative|limit|taylor)\b/i.test(t) ? {
    topic: "Calculus & Symbolic Mathematics",
    recommendedLab: "Math Lab",
    labUrl: "/examples/math_lab.html",
    reason: "symbolic differentiation, integrals, and calculus solving",
    isIndirect: !0
  } : /\b(3d|three-dimensional|sphere|cube|cylinder|torus|mesh|surface\s*plot|z-axis)\b/i.test(t) ? {
    topic: "3D Geometry & Surface Rendering",
    recommendedLab: "3D Scene Viewer",
    labUrl: "/examples/scene_viewer.html",
    reason: "rendering 3D surfaces, solids, and spatial meshes",
    isIndirect: !0
  } : /\b(physics|gravity|pendulum|projectile|collision|velocity|friction|spring|optics|lens)\b/i.test(t) ? {
    topic: "Physics & Dynamical Simulations",
    recommendedLab: "Interactive Scene Viewer",
    labUrl: "/examples/scene_viewer.html",
    reason: "simulating physical dynamics, gravity, or projectile motion",
    isIndirect: !0
  } : /\b(machine\s*learning|neural\s*network|regression|loss\s*function|gradient\s*descent|dataset|train\s*model)\b/i.test(t) ? {
    topic: "Machine Learning & Regression",
    recommendedLab: "ML & Regression Lab",
    labUrl: "/examples/ml_lab.html",
    reason: "training models and fitting polynomial regression lines",
    isIndirect: !0
  } : /\b(recipe|weather|story|poem|joke|essay|cook|restaurant|politics|news|stock\s*market)\b/i.test(t) ? {
    topic: "General / Non-Mathematical Inquiries",
    recommendedLab: "LearnIt Examples Hub",
    labUrl: "/examples/index.html",
    reason: "answering general non-mathematical questions",
    isIndirect: !1
  } : null;
}
class Ts {
  constructor() {
    b(this, "id", "offline");
    b(this, "displayName", "🛡️ Built-in Offline Planner");
    b(this, "description", "Deterministic mathematical rule-based planner (Zero network, zero tokens, instant execution)");
  }
  async generate(t, r, i, a) {
    var w;
    const n = performance.now(), o = t.toLowerCase().trim(), s = t.match(/\(?\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*\)?/), l = [];
    let d = "";
    const c = ((w = i == null ? void 0 : i.shapes) == null ? void 0 : w.triangle) ?? { A: [1, 1], B: [4, 1], C: [2, 4] }, f = (i == null ? void 0 : i.rotationCenter) ?? [0, 0], g = (k, v) => {
      const M = v * Math.PI / 180, C = Math.cos(M), A = Math.sin(M), z = k[0] - f[0], I = k[1] - f[1], B = z * C - I * A, $ = z * A + I * C;
      return [Math.round((f[0] + B) * 100) / 100, Math.round((f[1] + $) * 100) / 100];
    }, m = Ss(t);
    if (m)
      return l.push({
        name: "highlight_control",
        args: {
          controlId: "slider-angle",
          durationMs: 2200,
          message: "Active lab controls 2D vector rotation"
        }
      }), m.isIndirect ? d = `> ⚠️ **Out of Scope Request: ${m.topic}**
>
> ${m.reason}.
>
> While this concept is related to mathematics and physics, you are drifting slightly out of focus from our active workspace. Our current lab is exclusively configured for **2D Vector Transformations & Triangle Rotations** on the dotted Cartesian lattice ($\\mathbb{R}^2$).

### 🧭 Where to explore this:
For ${m.topic.toLowerCase()}, check out our specialized lab in the LearnIt engine:
👉 **[Open ${m.recommendedLab}](${m.labUrl})**

---

### 🎯 Bringing Attention Back to Context:
Let's bring our concentration back to our active triangle $\\Delta ABC$:
- **"Rotate this triangle 90 degrees"** (watch coordinates transform via $\\begin{pmatrix} 0 & -1 \\\\ 1 & 0 \\end{pmatrix}$)
- **"What is a vector?"**
- **"Where will point C(${c.C[0]}, ${c.C[1]}) rotate to at 180°?"**
- **Click any dot on the grid** to relocate vertex $C$ and test transformations!` : d = `> ⚠️ **Out of Scope Request: ${m.topic}**
>
> ${m.reason}.
>
> You seem to be getting distracted or out of focus from our mathematics session. Let's redirect our concentration back to our active 2D Cartesian plane workspace.

---

### 🎯 Bringing Attention Back to Context:
What would you like to explore on triangle $\\Delta ABC$?
- **"Rotate this triangle 90 degrees"**
- **"What is a vector?"**
- **"Where is (2.5, 1)?"**
- **Click any dot on the grid** to relocate vertex $C$ and test transformations!`, {
        text: d,
        toolCalls: l,
        providerId: this.id,
        latencyMs: Math.round(performance.now() - n)
      };
    if (o.includes("vector") || o.includes("arrow") || o.includes("position vector") || o.includes("magnitude")) {
      const k = s ? parseFloat(s[1]) : c.C[0], v = s ? parseFloat(s[2]) : c.C[1], M = k, C = v, A = Math.round(Math.hypot(M, C) * 100) / 100;
      let z = Math.round(Math.atan2(C, M) * (180 / Math.PI));
      z < 0 && (z += 360), l.push({ name: "lock_user_input", args: { reason: "Demonstrating 2D Vector & Components" } }), l.push({ name: "clear_highlights", args: {} }), l.push({
        name: "draw_vector",
        args: {
          startX: 0,
          startY: 0,
          endX: k,
          endY: v,
          label: `\\vec{v} = \\begin{pmatrix} ${k} \\\\ ${v} \\end{pmatrix}`,
          showComponents: !0,
          durationMs: 7e3
        }
      }), l.push({
        name: "highlight_point",
        args: { x: k, y: v, label: `Point (${k}, ${v})`, durationMs: 6e3 }
      }), l.push({ name: "unlock_user_input", args: {} }), d = `A **vector** $\\vec{v}$ is a mathematical quantity characterized by both a **magnitude** (length or size) and a **direction** (orientation in space).

### 🏹 Visual Demonstration on the Grid:
I have drawn the position vector $\\vec{v}$ starting at the origin $(0, 0)$ and pointing to **$(${k}, ${v})$**:
$$\\vec{v} = \\begin{pmatrix} ${k} \\\\ ${v} \\end{pmatrix} = ${k}\\hat{i} + ${v}\\hat{j}$$

### 🔍 Key Properties:
1. **Magnitude (Length $\\|\\vec{v}\\|$):** Using the Pythagorean theorem:
   $$\\|\\vec{v}\\| = \\sqrt{x^2 + y^2} = \\sqrt{${k}^2 + ${v}^2} = \\sqrt{${Math.round((k * k + v * v) * 100) / 100}} \\approx ${A}$$
2. **Direction (Angle $\\theta$):** Measured counter-clockwise from the $+x$ axis:
   $$\\theta = \\arctan\\left(\\frac{y}{x}\\right) = \\arctan\\left(\\frac{${v}}{${k}}\\right) \\approx ${z}^\\circ$$
3. **Components (Dashed Projection Lines):**
   - **Horizontal Run ($\\Delta x = ${k}$):** Component along the $x$-axis.
   - **Vertical Rise ($\\Delta y = ${v}$):** Component along the $y$-axis.

> 💡 **Connection to our Lab:**
> Every vertex of our active triangle $\\Delta ABC$ ($A(${c.A[0]}, ${c.A[1]}), B(${c.B[0]}, ${c.B[1]}), C(${c.C[0]}, ${c.C[1]})$) is a **position vector**! When you rotate the triangle with the slider, the rotation matrix transforms each vector to its new rotated position.`;
    } else if (s && (o.includes("where") || o.includes("locate") || o.includes("find") || o.includes("show") || o.includes("point") || o.includes("is") || o.includes("at") || o.includes("rotate") || o.includes("turn"))) {
      const k = parseFloat(s[1]), v = parseFloat(s[2]), M = !Number.isInteger(k), C = !Number.isInteger(v);
      if (o.includes("rotate") || o.includes("turn")) {
        let A = 90;
        const z = o.match(/(\d+)\s*(?:deg|degree|°)?/);
        z && ["90", "180", "270", "45", "60", "30"].includes(z[1]) && (A = parseInt(z[1], 10));
        const I = g([k, v], A);
        l.push({ name: "lock_user_input", args: { reason: `Rotating (${k}, ${v}) by ${A}°` } }), l.push({ name: "highlight_point", args: { x: k, y: v, label: `Start (${k}, ${v})`, durationMs: 4e3 } }), l.push({ name: "draw_ghost_preview", args: { vertices: [[0, 0], [k, v], I], label: `${A}° Rotation Arc` } }), l.push({ name: "highlight_point", args: { x: I[0], y: I[1], label: `Target (${I[0]}, ${I[1]})`, durationMs: 4500 } }), l.push({ name: "highlight_control", args: { controlId: "slider-angle", durationMs: 2500 } }), l.push({ name: "set_control_value", args: { controlId: "slider-angle", targetValue: A, durationMs: 1500 } }), l.push({ name: "unlock_user_input", args: {} }), d = `Rotating point $(${k}, ${v})$ by $${A}^\\circ$ counter-clockwise around the origin $(0, 0)$:
$$\\begin{pmatrix} x' \\\\ y' \\end{pmatrix} = \\begin{pmatrix} \\cos(${A}^\\circ) & -\\sin(${A}^\\circ) \\\\ \\sin(${A}^\\circ) & \\cos(${A}^\\circ) \\end{pmatrix} \\begin{pmatrix} ${k} \\\\ ${v} \\end{pmatrix} = \\begin{pmatrix} ${I[0]} \\\\ ${I[1]} \\end{pmatrix}$$

Point $(${k}, ${v})$ rotates to **$(${I[0]}, ${I[1]})$**! I have highlighted both points and animated the rotation on the canvas.`;
      } else {
        if (l.push({ name: "lock_user_input", args: { reason: `Locating coordinate (${k}, ${v})` } }), M || C) {
          const I = Math.floor(k), B = Math.ceil(k), $ = Math.floor(v), R = Math.ceil(v);
          l.push({ name: "highlight_point", args: { x: I, y: $, label: `Grid (${I}, ${$})`, durationMs: 4500 } }), l.push({ name: "highlight_point", args: { x: B, y: $, label: `Grid (${B}, ${$})`, durationMs: 4500 } }), $ !== R && (l.push({ name: "highlight_point", args: { x: I, y: R, label: `Grid (${I}, ${R})`, durationMs: 4500 } }), l.push({ name: "highlight_point", args: { x: B, y: R, label: `Grid (${B}, ${R})`, durationMs: 4500 } }));
          const Y = $ === R ? [[I, $ - 0.4], [B, $ - 0.4], [B, $ + 0.4], [I, $ + 0.4]] : [[I, $], [B, $], [B, R], [I, R]];
          l.push({
            name: "draw_ghost_preview",
            args: { vertices: Y, label: `Lattice Cell [${I}..${B}]` }
          });
        }
        l.push({
          name: "highlight_point",
          args: { x: k, y: v, label: `Target (${k}, ${v})`, durationMs: 5e3 }
        }), l.push({ name: "unlock_user_input", args: {} });
        let A = "Quadrant I";
        k < 0 && v >= 0 ? A = "Quadrant II" : k < 0 && v < 0 ? A = "Quadrant III" : k >= 0 && v < 0 && (A = "Quadrant IV");
        let z = "";
        if (M) {
          const I = Math.floor(k), B = Math.ceil(k), $ = Math.round((k - I) * 100) / 100, R = Math.round((B - k) * 100) / 100;
          z += `
* **Horizontal ($x = ${k}$):** Sits between integer dots $x = ${I}$ and $x = ${B}$ (exactly $+${$}$ from ${I} and $-${R}$ from ${B}).`;
        } else
          z += `
* **Horizontal ($x = ${k}$):** Lies directly on integer line $x = ${k}$.`;
        if (C) {
          const I = Math.floor(v), B = Math.ceil(v), $ = Math.round((v - I) * 100) / 100, R = Math.round((B - v) * 100) / 100;
          z += `
* **Vertical ($y = ${v}$):** Sits between integer dots $y = ${I}$ and $y = ${B}$ (exactly $+${$}$ from ${I} and $-${R}$ from ${B}).`;
        } else
          z += `
* **Vertical ($y = ${v}$):** Lies directly on horizontal line $y = ${v}$.`;
        d = `The coordinate **$(${k}, ${v})$** is located in **${A}**:
${z}

### 🎯 Lattice Dot Visual Guidance:
Since the visual scene displays an integer dot lattice, I have:
1. Highlighted the surrounding integer grid dots **$(${Math.floor(k)}, ${Math.floor(v)})$** and **$(${Math.ceil(k)}, ${Math.floor(v)})$**.
2. Drawn a bounding guide box around the grid cell.
3. Placed a bright pulsing beacon directly at the sub-grid coordinate **$(${k}, ${v})$**!`;
      }
    } else if (o.includes("90") || o.includes("perpendicular") || o.includes("right angle")) {
      const v = g(c.C, 90), M = g(c.A, 90), C = g(c.B, 90);
      l.push({ name: "lock_user_input", args: { reason: "Demonstrating 90° Counter-Clockwise Rotation" } }), (o.includes("old") || o.includes("original") || o.includes("keep") || o.includes("hight")) && l.push({ name: "highlight_point", args: { x: c.C[0], y: c.C[1], label: `Old C(${c.C[0]}, ${c.C[1]})`, durationMs: 4500 } }), l.push({ name: "highlight_point", args: { x: v[0], y: v[1], label: `C'(${v[0]}, ${v[1]})`, durationMs: 4500 } }), l.push({ name: "draw_ghost_preview", args: { vertices: [M, C, v], label: "90° Target & Trajectory" } }), l.push({ name: "highlight_control", args: { controlId: "slider-angle", durationMs: 2500 } }), l.push({ name: "set_control_value", args: { controlId: "slider-angle", targetValue: 90, durationMs: 1500 } }), l.push({ name: "unlock_user_input", args: {} }), d = `When rotating $90^\\circ$ counter-clockwise around $(0,0)$, every coordinate $(x, y)$ transforms according to:
$$\\begin{pmatrix} x' \\\\ y' \\end{pmatrix} = \\begin{pmatrix} 0 & -1 \\\\ 1 & 0 \\end{pmatrix} \\begin{pmatrix} x \\\\ y \\end{pmatrix} = \\begin{pmatrix} -y \\\\ x \\end{pmatrix}$$

### Coordinate Mapping:
- **Original Vertex $C$:** $(${c.C[0]}, ${c.C[1]}) \\to C'(${v[0]}, ${v[1]})$
- **Original Vertex $A$:** $(${c.A[0]}, ${c.A[1]}) \\to A'(${M[0]}, ${M[1]})$
- **Original Vertex $B$:** $(${c.B[0]}, ${c.B[1]}) \\to B'(${C[0]}, ${C[1]})$

I have kept the old points highlighted, drawn the circular rotation trajectory arcs, and animated the slider to $90^\\circ$!`;
    } else if (o.includes("180") || o.includes("half turn") || o.includes("opposite")) {
      const v = g(c.C, 180), M = g(c.A, 180), C = g(c.B, 180);
      l.push({ name: "lock_user_input", args: { reason: "Demonstrating 180° Half-Turn Rotation" } }), l.push({ name: "highlight_point", args: { x: v[0], y: v[1], label: `C'(${v[0]}, ${v[1]})`, durationMs: 4e3 } }), l.push({ name: "draw_ghost_preview", args: { vertices: [M, C, v], label: "180° Target" } }), l.push({ name: "highlight_control", args: { controlId: "slider-angle", durationMs: 2500 } }), l.push({ name: "set_control_value", args: { controlId: "slider-angle", targetValue: 180, durationMs: 1600 } }), l.push({ name: "unlock_user_input", args: {} }), d = `A $180^\\circ$ rotation negates both coordinates:
$$(x, y) \\mapsto (-x, -y)$$
Point $C(${c.C[0]}, ${c.C[1]})$ ends up at $C'(${v[0]}, ${v[1]})$. Notice the shape is completely inverted through the origin!`;
    } else if (o.includes("270") || o.includes("-90") || o.includes("three-quarter")) {
      const v = g(c.C, 270), M = g(c.A, 270), C = g(c.B, 270);
      l.push({ name: "lock_user_input", args: { reason: "Demonstrating 270° Rotation" } }), l.push({ name: "highlight_point", args: { x: v[0], y: v[1], label: `C'(${v[0]}, ${v[1]})`, durationMs: 4e3 } }), l.push({ name: "draw_ghost_preview", args: { vertices: [M, C, v], label: "270° Target" } }), l.push({ name: "highlight_control", args: { controlId: "slider-angle", durationMs: 2500 } }), l.push({ name: "set_control_value", args: { controlId: "slider-angle", targetValue: 270, durationMs: 1600 } }), l.push({ name: "unlock_user_input", args: {} }), d = `Rotating $270^\\circ$ counter-clockwise (or $90^\\circ$ clockwise) maps coordinates according to:
$$\\begin{pmatrix} x' \\\\ y' \\end{pmatrix} = \\begin{pmatrix} 0 & 1 \\\\ -1 & 0 \\end{pmatrix} \\begin{pmatrix} x \\\\ y \\end{pmatrix} = \\begin{pmatrix} y \\\\ -x \\end{pmatrix}$$
Point $C(${c.C[0]}, ${c.C[1]})$ rotates to $C'(${v[0]}, ${v[1]}). I have updated the slider to $270^\\circ$!`;
    } else if (o.includes("where") || o.includes("point") || o.includes("destination")) {
      const k = (i == null ? void 0 : i.currentAngleDeg) ?? 0, v = k === 0 ? 90 : (k + 90) % 360, M = g(c.C, v);
      l.push({ name: "lock_user_input", args: { reason: `Locating destination of C(${c.C[0]}, ${c.C[1]})` } }), l.push({ name: "highlight_point", args: { x: c.C[0], y: c.C[1], label: `Start C(${c.C[0]}, ${c.C[1]})`, durationMs: 2e3 } }), l.push({ name: "highlight_point", args: { x: M[0], y: M[1], label: `Target C'(${M[0]}, ${M[1]})`, durationMs: 4e3 } }), l.push({ name: "highlight_control", args: { controlId: "slider-angle", durationMs: 2e3 } }), l.push({ name: "unlock_user_input", args: {} }), d = `If we rotate point $C(${c.C[0]}, ${c.C[1]})$ by $${v}^\\circ$ around the origin, it lands precisely at:
$$C' = (${M[0]}, ${M[1]})$$
I have highlighted the destination coordinate with a pulsing beacon on the grid!`;
    } else o.includes("slider") || o.includes("control") || o.includes("how") ? (l.push({ name: "lock_user_input", args: { reason: "Demonstrating UI Controls" } }), l.push({ name: "highlight_control", args: { controlId: "slider-angle", durationMs: 3e3 } }), l.push({ name: "unlock_user_input", args: {} }), d = "You can control the rotation using the **Rotation Angle Slider** on the right! I have highlighted it with a pulsing neon ring. You can also click on any dot on the grid to place or select new vertices.") : o.includes("reset") || o.includes("0") || o.includes("start") ? (l.push({ name: "lock_user_input", args: { reason: "Resetting Scene" } }), l.push({ name: "clear_highlights", args: {} }), l.push({ name: "set_control_value", args: { controlId: "slider-angle", targetValue: 0, durationMs: 1e3 } }), l.push({ name: "unlock_user_input", args: {} }), d = "I have reset the angle slider to $0^\\circ$ and cleared all active highlights. The triangle is back in its original position.") : (l.push({ name: "lock_user_input", args: { reason: "Pedagogical Assistant Overview" } }), l.push({ name: "highlight_control", args: { controlId: "slider-angle", durationMs: 2500 } }), l.push({ name: "highlight_point", args: { x: c.C[0], y: c.C[1], label: "Vertex C", durationMs: 3e3 } }), l.push({ name: "unlock_user_input", args: {} }), d = `I am your **AI Math Co-Pilot**! I have full control over this visual scene:
- Ask me to **"rotate by 90 degrees"** or **"rotate by 180 degrees"**.
- Ask me **"where will point (2, 4) rotate to?"**.
- Ask me to **"highlight the slider"** or **"reset"**.
- Or open **⚙️ AI Settings** to connect Gemini, a reverse proxy, or local Ollama!`);
    return {
      text: d,
      toolCalls: l,
      providerId: this.id,
      latencyMs: Math.round(performance.now() - n)
    };
  }
  async testConnection() {
    return {
      success: !0,
      latencyMs: 1,
      message: "Offline pedagogical planner ready (No network required)."
    };
  }
}
class Cs {
  constructor() {
    b(this, "id", "gemini-official");
    b(this, "displayName", "⚡ Google Gemini (Official API)");
    b(this, "description", "Official Google AI Studio API key with native Gemini 1.5/2.0 Flash Function Calling");
  }
  async generate(t, r, i, a) {
    var z, I, B, $;
    const n = performance.now(), o = (z = a.apiKey) == null ? void 0 : z.trim();
    if (!o)
      throw new Error("Official Gemini API key is missing. Please enter your API key in AI Settings.");
    const l = `https://generativelanguage.googleapis.com/v1beta/models/${((I = a.modelName) == null ? void 0 : I.trim()) || "gemini-1.5-flash"}:generateContent?key=${o}`, d = bi(
      a.systemPrompt,
      a.customInstructions,
      i,
      !1
    ), c = [], f = r.slice(-6);
    for (const R of f)
      c.push({
        role: R.role === "user" ? "user" : "model",
        parts: [{ text: R.content }]
      });
    c.push({
      role: "user",
      parts: [{ text: t }]
    });
    const m = await fetch(l, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: d }]
        },
        contents: c,
        tools: [
          {
            functionDeclarations: gr
          }
        ]
      })
    }), w = Math.round(performance.now() - n);
    if (!m.ok) {
      const R = await m.text();
      throw new Error(`Gemini API error (${m.status}): ${R}`);
    }
    const k = await m.json(), v = (B = k.candidates) == null ? void 0 : B[0], M = (($ = v == null ? void 0 : v.content) == null ? void 0 : $.parts) || [];
    let C = "";
    const A = [];
    for (const R of M)
      R.text && (C += R.text), R.functionCall && A.push({
        name: R.functionCall.name,
        args: R.functionCall.args || {}
      });
    return {
      text: C,
      toolCalls: A,
      providerId: this.id,
      latencyMs: w,
      usage: k.usageMetadata ? {
        promptTokens: k.usageMetadata.promptTokenCount,
        completionTokens: k.usageMetadata.candidatesTokenCount,
        totalTokens: k.usageMetadata.totalTokenCount
      } : void 0
    };
  }
  async testConnection(t) {
    var o, s;
    const r = performance.now(), i = (o = t.apiKey) == null ? void 0 : o.trim();
    if (!i)
      return { success: !1, latencyMs: 0, message: "API key is empty." };
    const a = ((s = t.modelName) == null ? void 0 : s.trim()) || "gemini-1.5-flash", n = `https://generativelanguage.googleapis.com/v1beta/models/${a}:generateContent?key=${i}`;
    try {
      const l = await fetch(n, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: "Ping test. Reply with: OK" }] }]
        })
      }), d = Math.round(performance.now() - r);
      if (!l.ok) {
        const c = await l.text();
        return { success: !1, latencyMs: d, message: `API returned HTTP ${l.status}: ${c}` };
      }
      return {
        success: !0,
        latencyMs: d,
        message: `Successfully connected to Gemini API (${a})!`,
        modelUsed: a
      };
    } catch (l) {
      return {
        success: !1,
        latencyMs: Math.round(performance.now() - r),
        message: `Network error: ${l.message}`
      };
    }
  }
}
class Ms {
  constructor() {
    b(this, "id", "gemini-proxy");
    b(this, "displayName", "🔄 Gemini Reverse Proxy (HanaokaYuzu / Local Web Proxy)");
    b(this, "description", "Free testing via HanaokaYuzu/Gemini-API or local Python FastAPI reverse proxy server");
  }
  async generate(t, r, i, a) {
    var z, I, B, $, R, Y, q, K, O, Q, G, le, ue;
    const n = performance.now(), o = (((z = a.baseUrl) == null ? void 0 : z.trim()) || "http://localhost:5000").replace(/\/+$/, ""), s = ((I = a.modelName) == null ? void 0 : I.trim()) || "gemini-2.0-flash", l = bi(
      a.systemPrompt,
      a.customInstructions,
      i,
      !0
      // Include JSON markdown action format for web wrappers
    ), d = {
      "Content-Type": "application/json",
      ...a.customHeaders || {}
    };
    (B = a.cookies) != null && B.trim() && (d.Cookie = a.cookies.trim(), d["X-Gemini-Cookies"] = a.cookies.trim()), ($ = a.apiKey) != null && $.trim() && (d.Authorization = `Bearer ${a.apiKey.trim()}`);
    const c = {
      model: s,
      messages: [
        { role: "system", content: l },
        ...r.slice(-6).map((J) => ({
          role: J.role === "model" ? "assistant" : J.role,
          content: J.content
        })),
        { role: "user", content: t }
      ],
      tools: p0(gr),
      temperature: 0.2
    };
    let f = null;
    const g = [
      `${o}/v1/chat/completions`,
      `${o}/chat/completions`,
      `${o}/api/chat`,
      `${o}/generate`
    ];
    let m = null;
    for (const J of g)
      try {
        const Z = await fetch(J, {
          method: "POST",
          headers: d,
          body: JSON.stringify(c)
        });
        if (Z.ok) {
          f = await Z.json();
          break;
        } else if (Z.status !== 404) {
          const j = await Z.text();
          throw new Error(`Proxy error (${Z.status}): ${j}`);
        }
      } catch (Z) {
        if (m = Z, Z.message && !Z.message.includes("Failed to fetch") && !Z.message.includes("404"))
          throw Z;
      }
    if (!f)
      throw new Error(
        `Unable to reach Gemini Proxy at ${o}. Tried: ${g.join(", ")}. Ensure your HanaokaYuzu proxy server is running (e.g. python scripts/gemini_web_proxy.py). ${m ? `Error: ${m.message}` : ""}`
      );
    const w = Math.round(performance.now() - n);
    let k = "";
    const v = [], M = (R = f.choices) == null ? void 0 : R[0];
    if (M) {
      const J = M.message || {};
      if (k = J.content || "", Array.isArray(J.tool_calls))
        for (const Z of J.tool_calls)
          try {
            const j = typeof ((Y = Z.function) == null ? void 0 : Y.arguments) == "string" ? JSON.parse(Z.function.arguments) : ((q = Z.function) == null ? void 0 : q.arguments) || {};
            v.push({ name: Z.function.name, args: j });
          } catch {
          }
    } else if ((f.text || f.response || f.content) && (k = f.text || f.response || f.content || "", Array.isArray(f.actions)))
      for (const J of f.actions)
        (J.tool || J.name) && v.push({ name: J.tool || J.name, args: J.args || J.parameters || {} });
    const { cleanText: C, toolCalls: A } = g0(k);
    if (v.push(...A), v.length === 0) {
      const J = t.toLowerCase(), Z = t.match(/\(?\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*\)?/);
      if (J.includes("vector") || J.includes("arrow")) {
        const j = Z ? parseFloat(Z[1]) : ((Q = (O = (K = i == null ? void 0 : i.shapes) == null ? void 0 : K.triangle) == null ? void 0 : O.C) == null ? void 0 : Q[0]) ?? 2, me = Z ? parseFloat(Z[2]) : ((ue = (le = (G = i == null ? void 0 : i.shapes) == null ? void 0 : G.triangle) == null ? void 0 : le.C) == null ? void 0 : ue[1]) ?? 4;
        v.push({ name: "lock_user_input", args: { reason: "Demonstrating 2D Vector & Components" } }), v.push({ name: "clear_highlights", args: {} }), v.push({
          name: "draw_vector",
          args: {
            startX: 0,
            startY: 0,
            endX: j,
            endY: me,
            label: `\\vec{v} = (${j}, ${me})`,
            showComponents: !0,
            durationMs: 7e3
          }
        }), v.push({ name: "highlight_point", args: { x: j, y: me, label: `Point (${j}, ${me})`, durationMs: 6e3 } }), v.push({ name: "unlock_user_input", args: {} });
      } else if (Z && (J.includes("where") || J.includes("locate") || J.includes("find") || J.includes("show") || J.includes("point"))) {
        const j = parseFloat(Z[1]), me = parseFloat(Z[2]);
        v.push({ name: "locate_coordinate", args: { x: j, y: me, label: `(${j}, ${me})`, durationMs: 5e3 } });
      }
    }
    return {
      text: C || k,
      toolCalls: v,
      providerId: this.id,
      latencyMs: w
    };
  }
  async testConnection(t) {
    var a, n, o;
    const r = performance.now(), i = (((a = t.baseUrl) == null ? void 0 : a.trim()) || "http://localhost:5000").replace(/\/+$/, "");
    try {
      let s = !1;
      try {
        (await fetch(`${i}/health`, { method: "GET" })).ok && (s = !0);
      } catch {
      }
      if (!s)
        try {
          (await fetch(i, { method: "GET" })).ok && (s = !0);
        } catch {
        }
      const l = {
        "Content-Type": "application/json",
        ...t.customHeaders || {}
      };
      (n = t.cookies) != null && n.trim() && (l.Cookie = t.cookies.trim(), l["X-Gemini-Cookies"] = t.cookies.trim()), (o = t.apiKey) != null && o.trim() && (l.Authorization = `Bearer ${t.apiKey.trim()}`);
      const d = await fetch(`${i}/v1/chat/completions`, {
        method: "POST",
        headers: l,
        body: JSON.stringify({
          model: t.modelName || "gemini-2.0-flash",
          messages: [{ role: "user", content: "ping" }],
          max_tokens: 5
        })
      }), c = Math.round(performance.now() - r);
      if (d.ok)
        return {
          success: !0,
          latencyMs: c,
          message: `Connected to Gemini Proxy at ${i}!`,
          modelUsed: t.modelName || "gemini-2.0-flash"
        };
      if (s)
        return {
          success: !0,
          latencyMs: c,
          message: `Proxy server is online at ${i} (Health check OK).`
        };
      const f = await d.text();
      return {
        success: !1,
        latencyMs: c,
        message: `Proxy at ${i} returned HTTP ${d.status}: ${f.slice(0, 120)}`
      };
    } catch (s) {
      return {
        success: !1,
        latencyMs: Math.round(performance.now() - r),
        message: `Could not connect to proxy at ${i}: ${s.message}`
      };
    }
  }
}
class Ps {
  constructor() {
    b(this, "id", "openai-compatible");
    b(this, "displayName", "🦙 OpenAI-Compatible (Ollama / LM Studio / Groq / DeepSeek)");
    b(this, "description", "Connects to any OpenAI-compatible endpoint (Local Ollama, LM Studio, or cloud providers)");
  }
  async generate(t, r, i, a) {
    var B, $, R, Y, q, K;
    const n = performance.now(), o = (((B = a.baseUrl) == null ? void 0 : B.trim()) || "http://localhost:11434").replace(/\/+$/, ""), s = (($ = a.modelName) == null ? void 0 : $.trim()) || "llama3.2", l = bi(
      a.systemPrompt,
      a.customInstructions,
      i,
      !0
      // also include action format instructions for local models
    ), d = {
      "Content-Type": "application/json",
      ...a.customHeaders || {}
    };
    (R = a.apiKey) != null && R.trim() && (d.Authorization = `Bearer ${a.apiKey.trim()}`);
    const c = [
      { role: "system", content: l },
      ...r.slice(-6).map((O) => ({
        role: O.role === "model" ? "assistant" : O.role,
        content: O.content
      })),
      { role: "user", content: t }
    ], f = o.endsWith("/v1") ? `${o}/chat/completions` : `${o}/v1/chat/completions`, g = {
      model: s,
      messages: c,
      temperature: 0.2
    };
    try {
      g.tools = p0(gr);
    } catch {
    }
    const m = await fetch(f, {
      method: "POST",
      headers: d,
      body: JSON.stringify(g)
    }), w = Math.round(performance.now() - n);
    if (!m.ok) {
      const O = await m.text();
      throw new Error(`OpenAI-compatible server error (${m.status}): ${O}`);
    }
    const k = await m.json(), v = (Y = k.choices) == null ? void 0 : Y[0], M = (v == null ? void 0 : v.message) || {};
    let C = M.content || "";
    const A = [];
    if (Array.isArray(M.tool_calls))
      for (const O of M.tool_calls)
        try {
          const Q = typeof ((q = O.function) == null ? void 0 : q.arguments) == "string" ? JSON.parse(O.function.arguments) : ((K = O.function) == null ? void 0 : K.arguments) || {};
          A.push({ name: O.function.name, args: Q });
        } catch {
        }
    const { cleanText: z, toolCalls: I } = g0(C);
    return A.push(...I), {
      text: z || C,
      toolCalls: A,
      providerId: this.id,
      latencyMs: w,
      usage: k.usage ? {
        promptTokens: k.usage.prompt_tokens,
        completionTokens: k.usage.completion_tokens,
        totalTokens: k.usage.total_tokens
      } : void 0
    };
  }
  async testConnection(t) {
    var s, l, d;
    const r = performance.now(), i = (((s = t.baseUrl) == null ? void 0 : s.trim()) || "http://localhost:11434").replace(/\/+$/, ""), a = ((l = t.modelName) == null ? void 0 : l.trim()) || "llama3.2", n = i.endsWith("/v1") ? `${i}/chat/completions` : `${i}/v1/chat/completions`, o = {
      "Content-Type": "application/json",
      ...t.customHeaders || {}
    };
    (d = t.apiKey) != null && d.trim() && (o.Authorization = `Bearer ${t.apiKey.trim()}`);
    try {
      const c = await fetch(n, {
        method: "POST",
        headers: o,
        body: JSON.stringify({
          model: a,
          messages: [{ role: "user", content: "ping" }],
          max_tokens: 5
        })
      }), f = Math.round(performance.now() - r);
      if (c.ok)
        return {
          success: !0,
          latencyMs: f,
          message: `Connected to ${i} (${a})!`,
          modelUsed: a
        };
      const g = await c.text();
      return {
        success: !1,
        latencyMs: f,
        message: `Endpoint returned HTTP ${c.status}: ${g.slice(0, 120)}`
      };
    } catch (c) {
      return {
        success: !1,
        latencyMs: Math.round(performance.now() - r),
        message: `Connection failed: ${c.message}`
      };
    }
  }
}
const ya = "learnit_ai_provider_config";
class As {
  constructor(t) {
    b(this, "providers", /* @__PURE__ */ new Map());
    b(this, "config");
    b(this, "rateLimiter");
    b(this, "history", []);
    this.registerProvider(new Ts()), this.registerProvider(new Cs()), this.registerProvider(new Ms()), this.registerProvider(new Ps());
    const r = this.loadPersistedConfig();
    this.config = {
      providerId: "gemini-proxy",
      baseUrl: "http://localhost:5000",
      apiKey: "",
      cookies: "__Secure-1PSID=g.a000CQkgzDvmPz0aw0zFpmK0I2LQK_fGrFo7HH-UmaaY1Z5Tqr7cRLvwSFmqfR_u_UAnfAePIAACgYKAcESARMSFQHGX2Mi6KQGaIidTidXTVV7CzGdQxoVAUF8yKpB3E9VwGF5SFeXWD9n4lVK0076; __Secure-1PSIDTS=sidts-CjYBXMw41c_ln6cyId_YD_fKHAP7fneviY_GbBje-Zy00NrJtlSySlh8KHOoPompWWt6KRjxkZgQAA",
      modelName: "gemini-2.0-flash",
      systemPrompt: y0,
      customInstructions: "",
      rateLimit: {
        maxRequestsPerMinute: 15,
        minCooldownMs: 1500,
        enabled: !0
      },
      ...r,
      ...t
    }, this.rateLimiter = new ks(this.config.rateLimit);
  }
  registerProvider(t) {
    this.providers.set(t.id, t);
  }
  getProvider(t) {
    return this.providers.get(t);
  }
  getActiveProvider() {
    const t = this.providers.get(this.config.providerId);
    return t || this.providers.get("offline");
  }
  getAllProviders() {
    return Array.from(this.providers.values());
  }
  setProvider(t) {
    if (!this.providers.has(t))
      throw new Error(`Unknown AI Provider: ${t}`);
    this.config.providerId = t, this.persistConfig();
  }
  updateConfig(t) {
    this.config = {
      ...this.config,
      ...t
    }, t.rateLimit && this.rateLimiter.updateConfig(t.rateLimit), this.persistConfig();
  }
  getConfig() {
    return { ...this.config };
  }
  getRateLimiter() {
    return this.rateLimiter;
  }
  getHistory() {
    return [...this.history];
  }
  clearHistory() {
    this.history = [];
  }
  /**
   * Generates a response using the active provider with automatic rate limiting
   * and fallback to the offline pedagogical planner if network error occurs.
   */
  async generate(t, r) {
    const i = this.getActiveProvider(), a = this.rateLimiter.checkLimit();
    if (!a.allowed)
      throw new Error(a.reason || "Rate limit exceeded. Please wait a moment.");
    this.rateLimiter.recordRequest();
    try {
      const n = await i.generate(
        t,
        this.history,
        r,
        this.config
      ), o = n.text.toLowerCase().trim();
      if ((o.includes("encountered an error doing what you asked") || o.includes("having a hard time fulfilling your request") || o.includes("sorry, something went wrong")) && i.id !== "offline")
        throw new Error("Gemini Web API returned a temporary service error");
      return this.history.push({ role: "user", content: t }), this.history.push({ role: "model", content: n.text }), this.history.length > 10 && (this.history = this.history.slice(-10)), n;
    } catch (n) {
      if (i.id !== "offline") {
        console.warn(`[AIProviderManager] ${i.displayName} failed: ${n.message}. Falling back to Offline Planner.`);
        const s = await this.providers.get("offline").generate(t, this.history, r, this.config);
        return s.text = `*(⚠️ ${i.displayName} error: ${n.message}. Executed via Offline Planner)*

` + s.text, s;
      }
      throw n;
    }
  }
  /**
   * Tests the connection to the active provider.
   */
  async testConnection(t) {
    const r = t ? this.providers.get(t) : this.getActiveProvider();
    return r ? r.testConnection(this.config) : { success: !1, latencyMs: 0, message: "Provider not found." };
  }
  persistConfig() {
    if (typeof localStorage < "u")
      try {
        localStorage.setItem(ya, JSON.stringify(this.config));
      } catch (t) {
        console.warn("Failed to save AI config to localStorage:", t);
      }
  }
  loadPersistedConfig() {
    if (typeof localStorage < "u")
      try {
        const t = localStorage.getItem(ya);
        if (t)
          return JSON.parse(t);
      } catch (t) {
        console.warn("Failed to load AI config from localStorage:", t);
      }
    return {};
  }
}
class Ws {
  constructor(t) {
    b(this, "scene");
    b(this, "coordinatePlane");
    b(this, "apiKey");
    b(this, "modelName");
    b(this, "providerManager");
    b(this, "isUserInputLocked", !1);
    b(this, "lockReason", "");
    b(this, "highlightLayer");
    b(this, "activeBeaconTimers", []);
    b(this, "activeLatexIds", /* @__PURE__ */ new Set());
    b(this, "options");
    this.options = t, this.scene = t.scene, this.coordinatePlane = t.coordinatePlane, this.apiKey = t.apiKey ?? (typeof localStorage < "u" && localStorage.getItem("learnit_gemini_api_key") || ""), this.modelName = t.modelName ?? "gemini-1.5-flash", this.providerManager = t.providerManager ?? new As({
      apiKey: this.apiKey,
      modelName: this.modelName,
      providerId: "gemini-proxy"
    }), this.highlightLayer = new ee("AIHighlightLayer"), this.scene.scene.root.addChild(this.highlightLayer);
  }
  getProviderManager() {
    return this.providerManager;
  }
  setProvider(t) {
    this.providerManager.setProvider(t);
  }
  setApiKey(t) {
    this.apiKey = t.trim(), this.providerManager.updateConfig({
      apiKey: this.apiKey,
      providerId: this.apiKey ? "gemini-official" : "offline"
    }), typeof localStorage < "u" && localStorage.setItem("learnit_gemini_api_key", this.apiKey);
  }
  async testConnection() {
    return this.providerManager.testConnection();
  }
  /**
   * Locks user input across the canvas and UI controls while the AI demonstrates.
   */
  lockUserInput(t = "AI is demonstrating... User input paused") {
    this.isUserInputLocked = !0, this.lockReason = t, this.options.onLockStateChange && this.options.onLockStateChange(!0, t);
  }
  /**
   * Restores user input once the AI completes its demonstration.
   */
  unlockUserInput() {
    this.isUserInputLocked = !1, this.lockReason = "", this.options.onLockStateChange && this.options.onLockStateChange(!1);
  }
  /**
   * Highlights a mathematical coordinate with a pulsing neon beacon and label tag.
   */
  highlightPoint(t, r, i, a = 3500) {
    var c;
    const [n, o] = this.coordinatePlane.coordsToPoint(t, r), s = new ee(`Beacon_${t}_${r}_${Date.now()}`);
    s.transform.setPosition(n, o), s.addPrimitive(
      new Re({
        radius: 6,
        fill: "#38bdf8",
        stroke: "#ffffff",
        strokeWidth: 2
      })
    ), s.addPrimitive(
      new Re({
        radius: 18,
        fill: "rgba(56, 189, 248, 0.25)",
        stroke: "#38bdf8",
        strokeWidth: 2
      })
    ), this.highlightLayer.addChild(s);
    let l = null;
    i && (l = this.scene.latex(i, {
      fontSize: 13,
      color: "#38bdf8",
      background: "rgba(15, 23, 42, 0.95)",
      border: "1px solid #38bdf8",
      padding: 5,
      borderRadius: 6
    }).at(n, o - 28), (c = l == null ? void 0 : l.entity) != null && c.id && this.activeLatexIds.add(l.entity.id));
    const d = window.setTimeout(() => {
      var g;
      const f = this.highlightLayer.children.indexOf(s);
      f !== -1 && this.highlightLayer.children.splice(f, 1), (g = l == null ? void 0 : l.entity) != null && g.id && (this.scene.removeLatex(l.entity.id), this.activeLatexIds.delete(l.entity.id));
    }, a);
    this.activeBeaconTimers.push(d);
  }
  /**
   * Locates any coordinate (x, y) on the grid.
   * If non-integer (decimal), highlights surrounding integer lattice dots and renders bounding guide box.
   */
  locateCoordinate(t, r, i, a = 4500) {
    const n = !Number.isInteger(t), o = !Number.isInteger(r);
    if (n || o) {
      const l = Math.floor(t), d = Math.ceil(t), c = Math.floor(r), f = Math.ceil(r);
      if ([
        [l, c],
        [d, c],
        [l, f],
        [d, f]
      ].filter(
        (w, k, v) => k === v.findIndex((M) => M[0] === w[0] && M[1] === w[1])
      ).forEach(([w, k]) => {
        this.highlightPoint(w, k, `(${w}, ${k})`, a);
      }), this.options.onDrawGhostPreview) {
        const w = c === f ? [[l, c - 0.4], [d, c - 0.4], [d, c + 0.4], [l, c + 0.4]] : [[l, c], [d, c], [d, f], [l, f]];
        this.options.onDrawGhostPreview(w, `Lattice Cell [${l}..${d}]`);
      }
    }
    const s = i || `(${t}, ${r})`;
    this.highlightPoint(t, r, s, a);
  }
  /**
   * Highlights a UI control on the screen with a pulsing neon border.
   */
  highlightControl(t, r = 2500) {
    if (this.options.onHighlightControl) {
      this.options.onHighlightControl(t, r);
      return;
    }
    const i = document.getElementById(t);
    i && (i.classList.add("ai-spotlight-highlight"), window.setTimeout(() => {
      i.classList.remove("ai-spotlight-highlight");
    }, r));
  }
  /**
   * Programmatically moves a UI slider with smooth tweening.
   */
  async setControlValue(t, r, i = 1200) {
    if (this.options.onSetControlValue) {
      await this.options.onSetControlValue(t, r, i);
      return;
    }
    const a = document.getElementById(t);
    if (!a) return;
    const n = parseFloat(a.value) || 0, o = performance.now();
    return new Promise((s) => {
      const l = (d) => {
        const c = Math.min(1, (d - o) / i), f = 1 - Math.pow(1 - c, 3), g = n + (r - n) * f;
        a.value = g.toFixed(2), a.dispatchEvent(new Event("input", { bubbles: !0 })), c < 1 ? requestAnimationFrame(l) : s();
      };
      requestAnimationFrame(l);
    });
  }
  /**
   * Draws a 2D vector arrow from (startX, startY) to (endX, endY) with arrowhead,
   * component projection legs (dx, dy), and a floating KaTeX magnitude/angle badge.
   */
  drawVector(t, r, i = 0, a = 0, n, o = "#38bdf8", s = !0, l = 6e3) {
    var O;
    this.options.onDrawVector && this.options.onDrawVector(i, a, t, r, n, o, s, l);
    const [d, c] = this.coordinatePlane.coordsToPoint(i, a), [f, g] = this.coordinatePlane.coordsToPoint(t, r), m = new ee(`Vector_${Date.now()}`), w = new bt({
      start: [d, c],
      end: [f, g],
      color: o,
      width: 3.5,
      headLength: 16
    });
    m.addPrimitive(w);
    const k = new Re({
      radius: 4.5,
      fill: o,
      stroke: "#ffffff",
      strokeWidth: 1.5
    }), v = new ee("Tail");
    v.transform.setPosition(d, c), v.addPrimitive(k), m.addChild(v);
    const M = new Re({
      radius: 7,
      fill: "rgba(56, 189, 248, 0.4)",
      stroke: o,
      strokeWidth: 2
    }), C = new ee("Tip");
    C.transform.setPosition(f, g), C.addPrimitive(M), m.addChild(C), s && (i !== t || a !== r) && (m.addPrimitive(
      new ye({
        start: [d, c],
        end: [f, c],
        color: "rgba(56, 189, 248, 0.65)",
        width: 2,
        dash: [4, 4]
      })
    ), m.addPrimitive(
      new ye({
        start: [f, c],
        end: [f, g],
        color: "rgba(16, 185, 129, 0.65)",
        width: 2,
        dash: [4, 4]
      })
    )), this.highlightLayer.addChild(m);
    const A = Math.round((t - i) * 100) / 100, z = Math.round((r - a) * 100) / 100, I = Math.round(Math.hypot(A, z) * 100) / 100;
    let B = Math.round(Math.atan2(z, A) * (180 / Math.PI));
    B < 0 && (B += 360);
    const $ = n ?? `\\vec{v} = \\begin{pmatrix} ${A} \\\\ ${z} \\end{pmatrix},\\; |\\vec{v}| \\approx ${I},\\; \\theta = ${B}^\\circ`, R = (d + f) / 2, Y = (c + g) / 2, q = this.scene.latex($, {
      fontSize: 13,
      color: o,
      background: "rgba(15, 23, 42, 0.95)",
      border: `1px solid ${o}`,
      padding: 6,
      borderRadius: 6
    }).at(R, Y - 32);
    (O = q == null ? void 0 : q.entity) != null && O.id && this.activeLatexIds.add(q.entity.id);
    const K = window.setTimeout(() => {
      var G;
      const Q = this.highlightLayer.children.indexOf(m);
      Q !== -1 && this.highlightLayer.children.splice(Q, 1), (G = q == null ? void 0 : q.entity) != null && G.id && (this.scene.removeLatex(q.entity.id), this.activeLatexIds.delete(q.entity.id));
    }, l);
    this.activeBeaconTimers.push(K);
  }
  /**
   * Clears all active beacons and highlights.
   */
  clearHighlights() {
    this.highlightLayer.children.length = 0, this.highlightLayer.primitives.length = 0;
    for (const t of this.activeBeaconTimers)
      clearTimeout(t);
    this.activeBeaconTimers = [];
    for (const t of this.activeLatexIds)
      this.scene.removeLatex(t);
    this.activeLatexIds.clear(), this.options.onClearGhost && this.options.onClearGhost();
  }
  /**
   * Executes a sequence of tool calls dispatched by the AI model.
   */
  async executeToolCalls(t) {
    for (const r of t) {
      switch (r.name) {
        case "lock_user_input":
          this.lockUserInput(r.args.reason);
          break;
        case "unlock_user_input":
          this.unlockUserInput();
          break;
        case "highlight_point":
          this.highlightPoint(r.args.x, r.args.y, r.args.label, r.args.durationMs);
          break;
        case "locate_coordinate":
          this.locateCoordinate(r.args.x, r.args.y, r.args.label, r.args.durationMs);
          break;
        case "draw_vector":
          this.drawVector(
            Number(r.args.endX),
            Number(r.args.endY),
            Number(r.args.startX) || 0,
            Number(r.args.startY) || 0,
            r.args.label,
            r.args.color || "#38bdf8",
            r.args.showComponents !== !1,
            Number(r.args.durationMs) || 6e3
          );
          break;
        case "highlight_control":
          this.highlightControl(r.args.controlId, r.args.durationMs);
          break;
        case "set_control_value":
          await this.setControlValue(r.args.controlId, r.args.targetValue, r.args.durationMs);
          break;
        case "rotate_shape":
          this.options.onRotateShape && await this.options.onRotateShape(
            r.args.angleDeg,
            r.args.center ?? [0, 0],
            r.args.durationMs ?? 1500
          );
          break;
        case "draw_ghost_preview":
          this.options.onDrawGhostPreview && this.options.onDrawGhostPreview(r.args.vertices, r.args.label);
          break;
        case "clear_highlights":
          this.clearHighlights();
          break;
      }
      await new Promise((i) => setTimeout(i, 120));
    }
  }
  /**
   * Sends user prompt to the AI model via the configured provider (Gemini, HanaokaYuzu proxy, Ollama, Offline).
   */
  async processUserMessage(t) {
    const r = this.options.getState ? this.options.getState() : null;
    return this.providerManager.generate(t, r);
  }
  /**
   * Built-in intelligent symbolic planner that operates without needing an API key.
   * Handles angle rotations, point queries, slider highlights, and resets.
   */
  fallbackPedagogicalPlanner(t, r) {
    var d;
    const i = t.toLowerCase().trim(), a = [];
    let n = "";
    const o = ((d = r == null ? void 0 : r.shapes) == null ? void 0 : d.triangle) ?? { A: [1, 1], B: [4, 1], C: [2, 4] }, s = (r == null ? void 0 : r.rotationCenter) ?? [0, 0], l = (c, f) => {
      const g = f * Math.PI / 180, m = Math.cos(g), w = Math.sin(g), k = c[0] - s[0], v = c[1] - s[1], M = k * m - v * w, C = k * w + v * m;
      return [Math.round((s[0] + M) * 100) / 100, Math.round((s[1] + C) * 100) / 100];
    };
    if (i.includes("90") || i.includes("perpendicular") || i.includes("right angle")) {
      const f = l(o.C, 90), g = l(o.A, 90), m = l(o.B, 90);
      a.push({ name: "lock_user_input", args: { reason: "Demonstrating 90° Counter-Clockwise Rotation" } }), a.push({ name: "highlight_point", args: { x: f[0], y: f[1], label: `C'(${f[0]}, ${f[1]})`, durationMs: 4e3 } }), a.push({ name: "draw_ghost_preview", args: { vertices: [g, m, f], label: "90° Target" } }), a.push({ name: "highlight_control", args: { controlId: "slider-angle", durationMs: 2500 } }), a.push({ name: "set_control_value", args: { controlId: "slider-angle", targetValue: 90, durationMs: 1500 } }), a.push({ name: "unlock_user_input", args: {} }), n = `When rotating $90^\\circ$ counter-clockwise around $(0,0)$, every coordinate $(x, y)$ transforms according to:
$$\\begin{pmatrix} x' \\\\ y' \\end{pmatrix} = \\begin{pmatrix} 0 & -1 \\\\ 1 & 0 \\end{pmatrix} \\begin{pmatrix} x \\\\ y \\end{pmatrix} = \\begin{pmatrix} -y \\\\ x \\end{pmatrix}$$

Watch how point $C(${o.C[0]}, ${o.C[1]})$ rotates to $C'(${f[0]}, ${f[1]})$! I've highlighted the target point and animated the rotation slider for you.`;
    } else if (i.includes("180") || i.includes("half turn") || i.includes("opposite")) {
      const f = l(o.C, 180), g = l(o.A, 180), m = l(o.B, 180);
      a.push({ name: "lock_user_input", args: { reason: "Demonstrating 180° Half-Turn Rotation" } }), a.push({ name: "highlight_point", args: { x: f[0], y: f[1], label: `C'(${f[0]}, ${f[1]})`, durationMs: 4e3 } }), a.push({ name: "draw_ghost_preview", args: { vertices: [g, m, f], label: "180° Target" } }), a.push({ name: "highlight_control", args: { controlId: "slider-angle", durationMs: 2500 } }), a.push({ name: "set_control_value", args: { controlId: "slider-angle", targetValue: 180, durationMs: 1600 } }), a.push({ name: "unlock_user_input", args: {} }), n = `A $180^\\circ$ rotation negates both coordinates:
$$(x, y) \\mapsto (-x, -y)$$
Point $C(${o.C[0]}, ${o.C[1]})$ ends up at $C'(${f[0]}, ${f[1]})$. Notice the shape is completely inverted through the origin!`;
    } else if (i.includes("where") || i.includes("point") || i.includes("destination")) {
      const c = (r == null ? void 0 : r.currentAngleDeg) ?? 0, f = c === 0 ? 90 : (c + 90) % 360, g = l(o.C, f);
      a.push({ name: "lock_user_input", args: { reason: `Locating destination of C(${o.C[0]}, ${o.C[1]})` } }), a.push({ name: "highlight_point", args: { x: o.C[0], y: o.C[1], label: `Start C(${o.C[0]}, ${o.C[1]})`, durationMs: 2e3 } }), a.push({ name: "highlight_point", args: { x: g[0], y: g[1], label: `Target C'(${g[0]}, ${g[1]})`, durationMs: 4e3 } }), a.push({ name: "highlight_control", args: { controlId: "slider-angle", durationMs: 2e3 } }), a.push({ name: "unlock_user_input", args: {} }), n = `If we rotate point $C(${o.C[0]}, ${o.C[1]})$ by $${f}^\\circ$ around the origin, it lands precisely at:
$$C' = (${g[0]}, ${g[1]})$$
I have highlighted the destination coordinate with a pulsing beacon on the grid!`;
    } else i.includes("slider") || i.includes("control") || i.includes("how") ? (a.push({ name: "lock_user_input", args: { reason: "Demonstrating UI Controls" } }), a.push({ name: "highlight_control", args: { controlId: "slider-angle", durationMs: 3e3 } }), a.push({ name: "unlock_user_input", args: {} }), n = "You can control the rotation using the **Rotation Angle Slider** on the right! I have highlighted it with a pulsing neon ring. You can also click on any dot on the grid to place or select new vertices.") : i.includes("reset") || i.includes("0") || i.includes("start") ? (a.push({ name: "lock_user_input", args: { reason: "Resetting Scene" } }), a.push({ name: "clear_highlights", args: {} }), a.push({ name: "set_control_value", args: { controlId: "slider-angle", targetValue: 0, durationMs: 1e3 } }), a.push({ name: "unlock_user_input", args: {} }), n = "I have reset the angle slider to $0^\\circ$ and cleared all active highlights. The triangle is back in its original position.") : (a.push({ name: "lock_user_input", args: { reason: "Pedagogical Assistant Overview" } }), a.push({ name: "highlight_control", args: { controlId: "slider-angle", durationMs: 2500 } }), a.push({ name: "highlight_point", args: { x: o.C[0], y: o.C[1], label: "Vertex C", durationMs: 3e3 } }), a.push({ name: "unlock_user_input", args: {} }), n = `I am your **AI Math Co-Pilot**! I have full control over this visual scene:
- Ask me to **"rotate by 90 degrees"** or **"rotate by 180 degrees"**.
- Ask me **"where will point (2, 4) rotate to?"**.
- Ask me to **"highlight the slider"** or **"reset"**.
- Or click the **🔑 API Key** button to connect your Gemini API key for open-ended questions!`);
    return { text: n, toolCalls: a };
  }
}
class va {
  /**
   * Records user feedback/correction to reinforce or add design rules.
   */
  static recordFeedback(t) {
    this.trainingHistory.push({
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      feedback: t
    });
  }
  /**
   * Performs an automated architectural and aesthetic audit on a Scene IR definition.
   */
  static audit(t) {
    var m, w, k;
    const r = [], i = this.rules.map((v) => v.id), a = ((m = t.dimensions) == null ? void 0 : m.height) ?? 720;
    (w = t.dimensions) == null || w.width;
    const n = [], o = /* @__PURE__ */ new Map();
    for (const v of t.entities) {
      const M = ((k = v.transform) == null ? void 0 : k.position) ?? [0, 0];
      if (o.set(v.id, M), v.primitives)
        for (const C of v.primitives) {
          if (C.type === "text" && typeof C.text == "string" && n.push({
            text: C.text.trim(),
            entityId: v.id,
            pos: M
          }), C.type === "parabolic_arc") {
            const A = C;
            if (A.label && A.showBadge !== !1) {
              const z = Array.isArray(A.start) ? A.start[0] : 0, I = Array.isArray(A.end) ? A.end[0] : 100, B = (z + I) / 2, $ = Math.abs(I - z);
              n.push({
                text: A.label.trim(),
                entityId: v.id,
                pos: [B, A.height ?? 40]
              }), $ < 25 && r.push({
                ruleId: "LVR-005-TINY_ARC_NO_CROWDED_BADGES",
                severity: "WARNING",
                entityId: v.id,
                message: `Parabolic arc in "${v.id}" has width ${$}px < 25px but retains badge "${A.label}".`,
                suggestedFix: 'Set "showBadge: false" on this microscopic arc to avoid visual crowding.'
              });
            }
          }
          if (C.type === "rectangle" && M[1] < a * 0.25 && v.primitives.some((A) => A.type === "text")) {
            const A = v.primitives.filter((I) => I.type === "text").map((I) => (I.text || "").toLowerCase()).join(" ");
            ["start:", "rule:", "instruction:", "halving rule:", "status:"].some((I) => A.includes(I)) && r.push({
              ruleId: "LVR-003-NO_REDUNDANT_STATUS_PILLS",
              severity: "ERROR",
              entityId: v.id,
              message: `Top status pill in "${v.id}" contains redundant instruction text "${A.slice(0, 30)}...".`,
              suggestedFix: "Remove this floating status rectangle. Narrative card provides this context."
            });
          }
        }
    }
    const s = /\b(\d+(?:\.\d+)?)\s*(?:m|meters?|px|ml|s|sec|units?)\b/gi, l = /* @__PURE__ */ new Map();
    for (const v of n) {
      let M;
      const C = new RegExp(s);
      for (; (M = C.exec(v.text)) !== null; ) {
        const A = `${M[1].toLowerCase()}m`;
        l.has(A) || l.set(A, []), l.get(A).push(v);
      }
    }
    for (const [v, M] of l) {
      const C = M.filter(
        (A) => !A.text.startsWith("+") && !A.text.startsWith("-")
      );
      if (C.length > 1) {
        const A = C.map((z) => `"${z.entityId}" ("${z.text}")`).join(", ");
        r.push({
          ruleId: "LVR-001-NO_DUPLICATE_SEMANTIC_LABELS",
          severity: "ERROR",
          message: `Metric "${v}" appears ${C.length} times across: ${A}.`,
          suggestedFix: `Keep metric "${v}" only at its primary position (e.g. axis tick) and remove duplicates.`
        });
      }
    }
    if (t.states) {
      for (const [v, M] of Object.entries(t.states))
        if (M.overrides) {
          for (const [C, A] of Object.entries(M.overrides))
            if (A.position) {
              const z = A.position, I = z[0], B = z[1];
              for (const $ of n) {
                if ($.entityId === C) continue;
                const R = $.pos[0], Y = $.pos[1], q = Math.hypot(I - R, B - Y);
                q < 32 && r.push({
                  ruleId: "LVR-002-NO_ENTITY_LANDING_OBSTRUCTION",
                  severity: "ERROR",
                  entityId: C,
                  message: `Entity "${C}" in state "${v}" lands at [${I}, ${B}], colliding with label "${$.entityId}" ("${$.text}") at [${R}, ${Y}] (dist ${q.toFixed(1)}px < 32px).`,
                  suggestedFix: `Move label "${$.entityId}" safely below axis or away from entity landing zone.`
                });
              }
            }
        }
    }
    const d = t.states && Object.keys(t.states).length > 0 ? 24 : 16;
    if (t.entities.length > d && r.push({
      ruleId: "LVR-006-BRILLIANT_ELEMENT_BUDGET",
      severity: "WARNING",
      message: `Scene defines ${t.entities.length} entities (budget is <= ${d} for clean focus).`,
      suggestedFix: "Consolidate helper primitives into parent entities."
    }), t.entities) {
      for (const v of t.entities)
        if (v.primitives)
          for (const M of v.primitives)
            M.type === "text" && typeof M.fontSize == "number" && M.fontSize < 14 && r.push({
              ruleId: "LVR-014-RESPONSIVE_CROSS_SCREEN_LEGIBILITY",
              severity: "ERROR",
              entityId: v.id,
              message: `Text label "${M.text}" in entity "${v.id}" has fontSize ${M.fontSize}px (< 14px threshold). Will become unreadable on mobile screens.`,
              suggestedFix: "Set fontSize to at least 14px for comfortable cross-screen readability."
            });
    }
    const c = r.filter((v) => v.severity === "ERROR").length, f = r.filter((v) => v.severity === "WARNING").length, g = Math.max(0, 100 - c * 25 - f * 10);
    return {
      isValid: c === 0,
      score: g,
      issues: r,
      checkedRules: i
    };
  }
}
b(va, "rules", [
  {
    id: "LVR-001-NO_DUPLICATE_SEMANTIC_LABELS",
    name: "No Duplicate Semantic Labels or Measurements",
    severity: "ERROR",
    weight: 1,
    rationale: "Every metric/measurement must have a single authoritative visual position."
  },
  {
    id: "LVR-002-NO_ENTITY_LANDING_OBSTRUCTION",
    name: "No Entity Landing Footprint Obstruction",
    severity: "ERROR",
    weight: 1,
    rationale: "Entities must have an unobstructed landing zone across all discrete trajectory states."
  },
  {
    id: "LVR-003-NO_REDUNDANT_STATUS_PILLS",
    name: "No Redundant Top Status Pills / Flight-Simulator Clutter",
    severity: "ERROR",
    weight: 0.95,
    rationale: "Do not put floating HUD pills when narrative card already provides context."
  },
  {
    id: "LVR-005-TINY_ARC_NO_CROWDED_BADGES",
    name: "Omit Badges on Microscopic Trajectory Steps",
    severity: "WARNING",
    weight: 0.9,
    rationale: "Trajectory arcs narrower than 25px must omit text badges to avoid crowding actor."
  },
  {
    id: "LVR-006-BRILLIANT_ELEMENT_BUDGET",
    name: "Brilliant-Style Maximum Element Budget",
    severity: "WARNING",
    weight: 0.85,
    rationale: "Learner can only process 3-4 focal points at a time. Prevent flight-simulator visual bloat."
  },
  {
    id: "LVR-014-RESPONSIVE_CROSS_SCREEN_LEGIBILITY",
    name: "Responsive Cross-Screen Typography & Diagram Legibility",
    severity: "ERROR",
    weight: 1,
    rationale: "All diagram labels must have base fontSize >= 14px to guarantee comfortable >= 12px legibility on mobile viewports without external bypasses."
  }
]), b(va, "trainingHistory", []);
class Is {
  constructor(t, r, i = {}) {
    b(this, "container");
    b(this, "course");
    b(this, "currentStepIndex", 0);
    b(this, "options");
    b(this, "engine", null);
    b(this, "canvas", null);
    b(this, "parsedScene", null);
    b(this, "currentSceneUrl", null);
    b(this, "controlValues", {});
    b(this, "checkpointSolved", {});
    // DOM references
    b(this, "rootEl", null);
    b(this, "viewportEl", null);
    b(this, "lessonPanelEl", null);
    b(this, "titleEl", null);
    b(this, "contentEl", null);
    b(this, "controlsContainerEl", null);
    b(this, "checkpointContainerEl", null);
    b(this, "stepIndicatorEl", null);
    b(this, "btnPrev", null);
    b(this, "btnNext", null);
    b(this, "progressDotsContainer", null);
    const a = typeof t == "string" ? document.querySelector(t) : t;
    if (!a)
      throw new Error(`[CourseRunner] Target container not found: ${t}`);
    this.container = a, this.options = {
      layout: "split",
      showNavigation: !0,
      showControls: !0,
      enableKeyboard: !0,
      ...i
    }, typeof r == "string" ? (this.course = { id: "loading", title: "Loading course...", steps: [] }, this.loadCourseFromUrl(r)) : (this.course = r, this.init());
  }
  async loadCourseFromUrl(t) {
    try {
      const r = await fetch(t);
      if (!r.ok) throw new Error(`HTTP ${r.status} loading ${t}`);
      this.course = await r.json(), this.init();
    } catch (r) {
      console.error("[CourseRunner] Failed to fetch course JSON:", r), this.container && (this.container.innerHTML = `<div style="padding:20px; color:#ef4444;">Failed to load course: ${r.message}</div>`);
    }
  }
  init() {
    this.buildUI(), this.bindKeyboard(), this.goToStep(0);
  }
  buildUI() {
    this.container.innerHTML = "";
    const t = this.course.theme || {}, r = t.accentColor || "#38bdf8", i = t.background || "#080c14", a = t.surfaceColor || "rgba(15, 23, 42, 0.95)", n = t.textColor || "#f1f5f9", o = t.borderColor || "#1e293b", s = document.createElement("div");
    s.className = "learnit-course-root", s.style.cssText = `
      display: flex;
      flex-direction: column;
      width: 100%;
      height: 100%;
      min-height: 480px;
      background: ${i};
      color: ${n};
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      overflow: hidden;
      position: relative;
      box-sizing: border-box;
    `, this.rootEl = s;
    const l = document.createElement("div");
    l.className = "learnit-course-header", l.style.cssText = `
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 18px;
      background: ${a};
      border-bottom: 1px solid ${o};
      z-index: 10;
    `, l.innerHTML = `
      <div style="display:flex; align-items:center; gap:10px;">
        <span style="display:inline-flex; width:8px; height:8px; border-radius:50%; background:${r};"></span>
        <h2 style="margin:0; font-size:0.95rem; font-weight:700; color:${r};">${this.escapeHtml(this.course.title)}</h2>
        ${this.course.author ? `<span style="font-size:0.75rem; color:#64748b; font-weight:500;">by ${this.escapeHtml(this.course.author)}</span>` : ""}
      </div>
      <div class="learnit-progress-dots" style="display:flex; align-items:center; gap:6px;"></div>
    `, this.progressDotsContainer = l.querySelector(".learnit-progress-dots"), this.options.showHeader !== !1 && s.appendChild(l);
    const d = this.options.layout === "stacked", c = document.createElement("div");
    c.className = "learnit-course-body", c.style.cssText = `
      flex: 1;
      display: flex;
      flex-direction: ${d ? "column" : "row"};
      position: relative;
      overflow: hidden;
    `;
    const f = document.createElement("div");
    f.className = "learnit-course-viewport", f.style.cssText = `
      flex: ${d ? "none" : "1"};
      height: ${d ? "360px" : "100%"};
      min-width: 0;
      position: relative;
      background: #02040a;
      overflow: hidden;
    `;
    const g = document.createElement("canvas");
    g.style.cssText = `
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      display: block;
    `, f.appendChild(g), this.viewportEl = f, this.canvas = g, c.appendChild(f);
    const m = document.createElement("div");
    if (m.className = "learnit-course-panel", m.style.cssText = `
      width: ${d ? "100%" : "380px"};
      min-width: ${d ? "auto" : "300px"};
      max-width: ${d ? "none" : "460px"};
      background: ${a};
      border-left: ${d ? "none" : `1px solid ${o}`};
      border-top: ${d ? `1px solid ${o}` : "none"};
      display: flex;
      flex-direction: column;
      overflow-y: auto;
      padding: 20px;
      box-sizing: border-box;
      gap: 16px;
      z-index: 5;
    `, this.titleEl = document.createElement("h3"), this.titleEl.style.cssText = "margin:0; font-size:1.15rem; font-weight:700; color:#ffffff; line-height:1.3;", m.appendChild(this.titleEl), this.contentEl = document.createElement("div"), this.contentEl.className = "learnit-lesson-content", this.contentEl.style.cssText = `
      font-size: 0.85rem;
      line-height: 1.6;
      color: #cbd5e1;
    `, m.appendChild(this.contentEl), this.controlsContainerEl = document.createElement("div"), this.controlsContainerEl.className = "learnit-lesson-controls", this.controlsContainerEl.style.cssText = "display: flex; flex-direction: column; gap: 12px;", m.appendChild(this.controlsContainerEl), this.checkpointContainerEl = document.createElement("div"), this.checkpointContainerEl.className = "learnit-lesson-checkpoint", m.appendChild(this.checkpointContainerEl), this.lessonPanelEl = m, c.appendChild(m), s.appendChild(c), this.options.showNavigation !== !1) {
      const w = document.createElement("div");
      w.className = "learnit-course-footer", w.style.cssText = `
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 10px 18px;
        background: ${a};
        border-top: 1px solid ${o};
        z-index: 10;
      `, w.innerHTML = `
        <button class="learnit-btn-prev" style="
          background: #1e293b;
          border: 1px solid #334155;
          color: #e2e8f0;
          padding: 6px 14px;
          border-radius: 6px;
          font-size: 0.78rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.15s;
        ">← Previous</button>
        <span class="learnit-step-indicator" style="font-size:0.75rem; font-weight:600; color:#94a3b8;">Step 1</span>
        <button class="learnit-btn-next" style="
          background: ${r};
          border: 1px solid ${r};
          color: #080c14;
          padding: 6px 18px;
          border-radius: 6px;
          font-size: 0.78rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.15s;
        ">Next →</button>
      `, this.btnPrev = w.querySelector(".learnit-btn-prev"), this.btnNext = w.querySelector(".learnit-btn-next"), this.stepIndicatorEl = w.querySelector(".learnit-step-indicator"), this.btnPrev.addEventListener("click", () => this.previousStep()), this.btnNext.addEventListener("click", () => this.nextStep()), s.appendChild(w);
    }
    this.container.appendChild(s);
  }
  async goToStep(t) {
    if (!this.course.steps || this.course.steps.length === 0) return;
    const r = Math.max(0, Math.min(this.course.steps.length - 1, t));
    this.currentStepIndex = r;
    const i = this.course.steps[r];
    if (this.options.onStepChange && this.options.onStepChange(r, i), this.progressDotsContainer && (this.progressDotsContainer.innerHTML = "", this.course.steps.forEach((a, n) => {
      var d, c;
      const o = document.createElement("div"), s = n === r, l = n < r || this.checkpointSolved[a.id];
      o.style.cssText = `
          width: ${s ? "22px" : "8px"};
          height: 8px;
          border-radius: 4px;
          background: ${s ? ((d = this.course.theme) == null ? void 0 : d.accentColor) || "#38bdf8" : l ? "#10b981" : "#334155"};
          cursor: pointer;
          transition: all 0.25s ease;
        `, o.title = `Go to Step ${n + 1}: ${a.title}`, o.addEventListener("click", () => this.goToStep(n)), (c = this.progressDotsContainer) == null || c.appendChild(o);
    })), this.btnPrev && this.btnNext && this.stepIndicatorEl) {
      this.btnPrev.disabled = r === 0, this.btnPrev.style.opacity = r === 0 ? "0.4" : "1", this.btnPrev.style.cursor = r === 0 ? "not-allowed" : "pointer";
      const a = r === this.course.steps.length - 1;
      this.btnNext.textContent = a ? "Complete Course 🎉" : "Next Step →", this.stepIndicatorEl.textContent = `Step ${r + 1} of ${this.course.steps.length}`;
    }
    this.titleEl && (this.titleEl.textContent = i.title), this.contentEl && (this.contentEl.innerHTML = this.renderMarkdownAndMath(i.content)), await this.updateSceneForStep(i), this.renderControls(i.controls || []), this.renderCheckpoint(i), this.syncDynamicSceneControls(), typeof i.setupVisual == "function" && this.engine && i.setupVisual({
      engine: this.engine,
      scene: this.engine.scene,
      parsedScene: this.parsedScene,
      controls: this.controlValues
    });
  }
  nextStep() {
    if (this.currentStepIndex >= this.course.steps.length - 1) {
      this.options.onCourseComplete && this.options.onCourseComplete();
      return;
    }
    this.goToStep(this.currentStepIndex + 1);
  }
  previousStep() {
    this.currentStepIndex > 0 && this.goToStep(this.currentStepIndex - 1);
  }
  getCurrentStep() {
    return this.course.steps[this.currentStepIndex] || null;
  }
  async updateSceneForStep(t) {
    var a;
    const r = t.scene || this.course.defaultScene;
    if (!r || !this.canvas) return;
    let i = null;
    if (typeof r == "string") {
      if (r !== this.currentSceneUrl)
        try {
          i = await (await fetch(r)).json(), this.currentSceneUrl = r;
        } catch (n) {
          console.error("[CourseRunner] Failed loading step scene URL:", r, n);
          return;
        }
    } else
      i = r, this.currentSceneUrl = null;
    if (i)
      if (this.parsedScene = zt.parse(i), this.engine)
        this.engine.scene = this.parsedScene.scene, this.engine.render();
      else {
        const n = new pr();
        this.engine = new vi({
          canvas: this.canvas,
          scene: this.parsedScene.scene,
          renderer: n,
          autoResize: !0
        }), this.engine.start();
      }
    t.initialState && this.parsedScene && (this.parsedScene.applyState(t.initialState), (a = this.engine) == null || a.render());
  }
  renderControls(t) {
    var a;
    if (!this.controlsContainerEl || (this.controlsContainerEl.innerHTML = "", !t || t.length === 0 || this.options.showControls === !1)) return;
    const r = document.createElement("div");
    r.style.cssText = `
      background: rgba(30, 41, 59, 0.5);
      border: 1px solid #334155;
      border-radius: 8px;
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    `;
    const i = document.createElement("div");
    i.style.cssText = "font-size:0.75rem; font-weight:700; text-transform:uppercase; color:#94a3b8;", i.textContent = "Interactive Controls", r.appendChild(i), t.forEach((n) => {
      const o = document.createElement("div");
      o.style.cssText = "display: flex; flex-direction: column; gap: 4px;";
      const s = this.controlValues[n.id] ?? n.value ?? n.min ?? 0;
      if (this.controlValues[n.id] = s, n.type === "slider") {
        const l = document.createElement("div");
        l.style.cssText = "display: flex; justify-content: space-between; font-size: 0.76rem; color: #cbd5e1; font-weight: 600;", l.innerHTML = `<span>${this.escapeHtml(n.label)}</span><span id="val_${n.id}" style="color:#38bdf8;">${s}${n.unit || ""}</span>`;
        const d = document.createElement("input");
        d.type = "range", d.min = String(n.min ?? 0), d.max = String(n.max ?? 100), d.step = String(n.step ?? 1), d.value = String(s), d.style.cssText = "width: 100%; accent-color: #38bdf8; cursor: pointer;", d.addEventListener("input", (c) => {
          var m;
          const f = parseFloat(c.target.value);
          this.controlValues[n.id] = f;
          const g = l.querySelector(`#val_${n.id}`);
          g && (g.textContent = `${f}${n.unit || ""}`), this.syncDynamicSceneControls(n.id, f), this.options.onControlChange && this.options.onControlChange(n.id, f), (m = this.engine) == null || m.render();
        }), o.appendChild(l), o.appendChild(d);
      } else if (n.type === "button") {
        const l = document.createElement("button");
        l.textContent = n.label, l.style.cssText = `
          background: #1e293b;
          border: 1px solid #38bdf8;
          color: #38bdf8;
          padding: 6px 12px;
          border-radius: 6px;
          font-size: 0.76rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.15s;
        `, l.addEventListener("click", () => {
          var c;
          const d = n.value ?? !0;
          if (this.controlValues[n.id] = d, l.style.background = "rgba(56, 189, 248, 0.25)", l.style.borderColor = "#38bdf8", l.textContent = "✓ " + n.label, this.parsedScene) {
            const f = this.parsedScene.entityMap.get("proof_line2");
            f && f.primitives[0] && (f.primitives[0].color = "#fde047");
            const g = this.parsedScene.entityMap.get("proof_line6");
            g && g.primitives[0] && (g.primitives[0].color = "#22c55e");
            const m = this.parsedScene.entityMap.get("rect_base");
            m && m.primitives[0] && (m.primitives[0].stroke = "#38bdf8");
            const w = this.parsedScene.entityMap.get("rect_strip_right");
            w && w.primitives[0] && (w.primitives[0].stroke = "#34d399");
            const k = this.parsedScene.entityMap.get("rect_strip_top");
            k && k.primitives[0] && (k.primitives[0].stroke = "#f59e0b");
          }
          (c = this.engine) == null || c.render(), this.options.onControlChange && this.options.onControlChange(n.id, d);
        }), o.appendChild(l);
      }
      r.appendChild(o);
    }), this.controlsContainerEl.appendChild(r), this.syncDynamicSceneControls(), (a = this.engine) == null || a.render();
  }
  syncDynamicSceneControls(t, r) {
    var a, n, o, s, l, d, c, f, g;
    if (!this.parsedScene) return;
    const i = this.parsedScene.entityMap;
    if (i.has("rect_base")) {
      const m = Number(this.controlValues.slider_u ?? 240), w = Number(this.controlValues.slider_v ?? 180), k = Number(this.controlValues.slider_delta_u ?? 40), v = Number(this.controlValues.slider_delta_v ?? 30), M = 180, C = 210, A = i.get("rect_base");
      A && A.primitives[0] && (A.primitives[0].width = m, A.primitives[0].height = w, A.transform.markDirty());
      const z = i.get("rect_base_label");
      z && (z.transform.setPosition(M + m / 2, C + w / 2), z.transform.markDirty());
      const I = i.get("rect_strip_right");
      I && I.primitives[0] && (I.transform.setPosition(M + m, C), I.primitives[0].width = k, I.primitives[0].height = w, I.transform.markDirty());
      const B = i.get("rect_strip_right_label");
      B && (B.transform.setPosition(M + m + k / 2, C + w / 2), B.transform.markDirty());
      const $ = i.get("rect_strip_top");
      $ && $.primitives[0] && ($.transform.setPosition(M, C + w), $.primitives[0].width = m, $.primitives[0].height = v, $.transform.markDirty());
      const R = i.get("rect_strip_top_label");
      R && (R.transform.setPosition(M + m / 2, C + w + v / 2), R.transform.markDirty());
      const Y = i.get("rect_corner");
      Y && Y.primitives[0] && (Y.transform.setPosition(M + m, C + w), Y.primitives[0].width = k, Y.primitives[0].height = v, Y.transform.markDirty());
      const q = i.get("rect_corner_label");
      q && (q.transform.setPosition(M + m + k / 2, C + w + v / 2), q.transform.markDirty());
      const K = i.get("dim_u_arrow");
      if (K && K.primitives[0]) {
        const j = K.primitives[0];
        (a = j.start) != null && a.set && j.start.set(M, 505), (n = j.end) != null && n.set && j.end.set(M + m, 505);
      }
      const O = i.get("dim_u_label");
      O && (O.transform.setPosition(M + m / 2, 530), O.transform.markDirty(), O.primitives[0] && (O.primitives[0].text = `Width: u = ${Math.round(m)}px`));
      const Q = i.get("dim_du_arrow");
      if (Q && Q.primitives[0]) {
        const j = Q.primitives[0];
        (o = j.start) != null && o.set && j.start.set(M + m, 505), (s = j.end) != null && s.set && j.end.set(M + m + k, 505);
      }
      const G = i.get("dim_du_label");
      G && (G.transform.setPosition(M + m + k / 2, 530), G.transform.markDirty(), G.primitives[0] && (G.primitives[0].text = `Δu = ${Math.round(k)}px`));
      const le = i.get("dim_v_arrow");
      if (le && le.primitives[0]) {
        const j = le.primitives[0];
        (l = j.start) != null && l.set && j.start.set(145, C), (d = j.end) != null && d.set && j.end.set(145, C + w);
      }
      const ue = i.get("dim_v_label");
      ue && (ue.transform.setPosition(115, C + w / 2), ue.transform.markDirty(), ue.primitives[0] && (ue.primitives[0].text = `v = ${Math.round(w)}px`));
      const J = i.get("dim_dv_arrow");
      if (J && J.primitives[0]) {
        const j = J.primitives[0];
        (c = j.start) != null && c.set && j.start.set(145, C + w), (f = j.end) != null && f.set && j.end.set(145, C + w + v);
      }
      const Z = i.get("dim_dv_label");
      Z && (Z.transform.setPosition(115, C + w + v / 2), Z.transform.markDirty(), Z.primitives[0] && (Z.primitives[0].text = `Δv = ${Math.round(v)}px`));
    }
    if (t) {
      const m = this.getCurrentStep(), w = (g = m == null ? void 0 : m.controls) == null ? void 0 : g.find((k) => k.id === t);
      if (w && w.targetEntityId) {
        const k = i.get(w.targetEntityId);
        if (k && w.targetProperty) {
          const v = w.targetProperty;
          v === "x" || v === "position.x" ? (k.transform.position.x = Number(r), k.transform.markDirty()) : v === "y" || v === "position.y" ? (k.transform.position.y = Number(r), k.transform.markDirty()) : v === "rotation" ? (k.transform.rotation = Number(r), k.transform.markDirty()) : v === "scale" ? (k.transform.scale.set(Number(r), Number(r)), k.transform.markDirty()) : v === "opacity" ? k.opacity = Number(r) : k.primitives.length > 0 && v in k.primitives[0] ? (k.primitives[0][v] = r, k.transform.markDirty()) : k[v] = r;
        }
      }
    }
  }
  renderCheckpoint(t) {
    if (!this.checkpointContainerEl) return;
    this.checkpointContainerEl.innerHTML = "";
    const r = t.checkpoint;
    if (!r) return;
    const i = this.checkpointSolved[t.id], a = document.createElement("div");
    a.style.cssText = `
      background: ${i ? "rgba(16, 185, 129, 0.12)" : "rgba(30, 41, 59, 0.6)"};
      border: 1px solid ${i ? "#10b981" : "rgba(56, 189, 248, 0.3)"};
      border-radius: 8px;
      padding: 12px 14px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    `, a.innerHTML = `
      <div style="display:flex; align-items:center; justify-content:space-between;">
        <span style="font-size:0.75rem; font-weight:700; text-transform:uppercase; color:${i ? "#34d399" : "#38bdf8"};">
          ${i ? "✅ Checkpoint Completed" : "🎯 Interactive Checkpoint"}
        </span>
        ${r.hint ? '<button class="learnit-btn-hint" style="background:none; border:none; color:#94a3b8; font-size:0.7rem; cursor:pointer; text-decoration:underline;">Need a Hint?</button>' : ""}
      </div>
      <div style="font-size:0.82rem; color:#e2e8f0; line-height:1.4;">${this.renderMarkdownAndMath(r.prompt)}</div>
      ${r.hint ? `<div class="learnit-hint-box" style="display:none; font-size:0.75rem; color:#fef08a; background:rgba(234,179,8,0.1); border:1px solid rgba(234,179,8,0.3); border-radius:4px; padding:6px 10px;">💡 <b>Hint:</b> ${this.renderMarkdownAndMath(r.hint)}</div>` : ""}
      <button class="learnit-btn-check" style="
        background: ${i ? "#10b981" : "#0284c7"};
        border: none;
        color: #ffffff;
        padding: 6px 12px;
        border-radius: 6px;
        font-size: 0.78rem;
        font-weight: 600;
        cursor: pointer;
        margin-top: 4px;
      ">${i ? "Check Again" : "Check My Solution"}</button>
      <div class="learnit-check-status" style="font-size:0.76rem; font-weight:600; display:none;"></div>
    `;
    const n = a.querySelector(".learnit-btn-hint"), o = a.querySelector(".learnit-hint-box");
    n && o && n.addEventListener("click", () => {
      const d = o.style.display === "none";
      o.style.display = d ? "block" : "none", n.textContent = d ? "Hide Hint" : "Need a Hint?";
    });
    const s = a.querySelector(".learnit-btn-check"), l = a.querySelector(".learnit-check-status");
    s.addEventListener("click", () => {
      let d = !0;
      if (typeof r.validate == "function")
        d = r.validate(this.controlValues, this.parsedScene);
      else if (typeof r.validate == "string")
        try {
          d = !!new Function("values", "state", `with(values) { return (${r.validate}); }`)(this.controlValues, this.parsedScene);
        } catch {
          d = !1;
        }
      l.style.display = "block", d ? (this.checkpointSolved[t.id] = !0, l.style.color = "#34d399", l.textContent = r.successMessage || "🎉 Correct! You mastered this concept. You can proceed to the next step.", s.style.background = "#10b981", s.textContent = "Verified ✓", this.options.onCheckpointComplete && this.options.onCheckpointComplete(t.id, !0)) : (l.style.color = "#f87171", l.textContent = "Not quite there yet. Try adjusting the parameters or check the hint!", this.options.onCheckpointComplete && this.options.onCheckpointComplete(t.id, !1));
    }), this.checkpointContainerEl.appendChild(a);
  }
  renderMarkdownAndMath(t) {
    if (!t) return "";
    let r = t.replace(/\$\$([\s\S]*?)\$\$/g, (i, a) => {
      try {
        return ei.renderToString(a.trim(), { displayMode: !0, throwOnError: !1 });
      } catch {
        return `<code>${a}</code>`;
      }
    });
    return r = r.replace(/\$([^\$\n]+?)\$/g, (i, a) => {
      try {
        return ei.renderToString(a.trim(), { displayMode: !1, throwOnError: !1 });
      } catch {
        return `<code>${a}</code>`;
      }
    }), r = r.replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/\*([^*]+)\*/g, "<i>$1</i>").replace(/`([^`]+)`/g, '<code style="background:rgba(56,189,248,0.1); color:#38bdf8; padding:2px 4px; border-radius:4px; font-size:0.85em;">$1</code>').replace(/\n\n/g, "<br/><br/>").replace(/\n/g, "<br/>"), r;
  }
  escapeHtml(t) {
    return (t || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  bindKeyboard() {
    this.options.enableKeyboard === !1 || typeof window > "u" || window.addEventListener("keydown", (t) => {
      var r;
      ["INPUT", "TEXTAREA"].includes((r = t.target) == null ? void 0 : r.tagName) || (t.key === "ArrowRight" ? this.nextStep() : t.key === "ArrowLeft" && this.previousStep());
    });
  }
  dispose() {
    this.engine && (this.engine.dispose(), this.engine = null), this.container && (this.container.innerHTML = "");
  }
}
class zs {
  constructor() {
    b(this, "version", "0.1.0");
    /**
     * Reference to the built-in Asset Library.
     */
    b(this, "assets", st);
  }
  /**
   * Embeds an interactive visual simulation into any HTML container element or selector.
   */
  async embed(t, r) {
    const i = typeof t == "string" ? document.querySelector(t) : t;
    if (!i)
      throw new Error(`[LearnIt] Target container not found: ${t}`);
    i.innerHTML = "", i.style.position = i.style.position || "relative", i.style.overflow = "hidden";
    const a = document.createElement("canvas");
    a.style.cssText = `
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      max-width: 100%;
      max-height: 100%;
      display: block;
    `, i.appendChild(a);
    let n;
    if (typeof r.scene == "string") {
      const f = await fetch(r.scene);
      if (!f.ok) throw new Error(`HTTP ${f.status} loading scene from ${r.scene}`);
      n = await f.json();
    } else
      n = r.scene;
    r.backgroundColor && (n.backgroundColor = r.backgroundColor), r.width && r.height && (n.dimensions = { width: r.width, height: r.height });
    const o = zt.parse(n), s = r.renderer === "webgl" ? new hs() : new pr(), l = new vi({
      canvas: a,
      scene: o.scene,
      renderer: s,
      autoResize: r.autoResize !== !1
    });
    if (l.start(), r.controls && n.states && Object.keys(n.states).length > 0) {
      const f = document.createElement("div");
      f.style.cssText = `
        position: absolute;
        bottom: 12px;
        left: 50%;
        transform: translateX(-50%);
        background: rgba(18, 24, 38, 0.85);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        border: 1px solid rgba(255, 255, 255, 0.12);
        border-radius: 24px;
        padding: 3px 4px;
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        max-width: 90%;
        gap: 2px;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.35);
        z-index: 10;
      `;
      const g = [], m = Object.keys(n.states);
      for (let w = 0; w < m.length; w++) {
        const k = m[w], v = n.states[k], M = v && typeof v == "object" && v.name ? v.name : k, C = document.createElement("button");
        C.textContent = M, C.style.cssText = `
          background: ${w === 0 ? "rgba(56, 189, 248, 0.18)" : "transparent"};
          border: 1px solid ${w === 0 ? "rgba(56, 189, 248, 0.35)" : "transparent"};
          color: ${w === 0 ? "#38bdf8" : "#94a3b8"};
          font-size: 0.72rem;
          font-family: inherit;
          font-weight: 600;
          padding: 4px 12px;
          border-radius: 18px;
          cursor: pointer;
          transition: all 0.15s ease;
          white-space: nowrap;
        `, C.addEventListener("mouseenter", () => {
          C.classList.contains("active") || (C.style.color = "#e2e8f0");
        }), C.addEventListener("mouseleave", () => {
          C.classList.contains("active") || (C.style.color = "#94a3b8");
        }), C.addEventListener("click", () => {
          g.forEach((A) => {
            A.classList.remove("active"), A.style.background = "transparent", A.style.borderColor = "transparent", A.style.color = "#94a3b8";
          }), C.classList.add("active"), C.style.background = "rgba(56, 189, 248, 0.18)", C.style.borderColor = "rgba(56, 189, 248, 0.35)", C.style.color = "#38bdf8", o.applyState(k), l.render();
        }), w === 0 && C.classList.add("active"), g.push(C), f.appendChild(C);
      }
      i.appendChild(f);
    }
    const d = /* @__PURE__ */ new Map(), c = {
      container: i,
      canvas: a,
      engine: l,
      parsedScene: o,
      applyState: (f) => {
        const g = o.applyState(f);
        return g && l.render(), g;
      },
      getEntity: (f) => o.entityMap.get(f),
      setParameter: (f, g) => {
        d.set(f, g);
        const m = o.entityMap.get(f);
        if (m && typeof g == "number" && m.primitives && m.primitives.length > 0) {
          const w = m.primitives[0];
          "width" in w ? w.width = g : "radius" in w && (w.radius = g);
        }
        return o.scene.update(0), l.render(), !0;
      },
      render: () => {
        o.scene.update(0), l.render();
      },
      dispose: () => {
        l.dispose(), i.innerHTML = "";
      }
    };
    if (r.onReady)
      try {
        r.onReady(c);
      } catch (f) {
        console.error("[LearnIt] Error in onReady callback:", f);
      }
    return c;
  }
  /**
   * Mounts a full-featured interactive Course Player with lessons, steps, and checkpoints.
   */
  createCourse(t, r, i) {
    return new Is(t, r, i);
  }
  /**
   * Fluent VisualScene constructor for programmatic scene building.
   */
  createVisual(t, r) {
    let i;
    if (typeof t == "string") {
      const a = document.querySelector(t);
      if (a instanceof HTMLCanvasElement)
        i = a;
      else if (a instanceof HTMLElement)
        i = document.createElement("canvas"), i.style.cssText = "width: 100%; height: 100%; display: block;", a.appendChild(i);
      else
        throw new Error(`[LearnIt] Element not found: ${t}`);
    } else t instanceof HTMLCanvasElement ? i = t : (i = document.createElement("canvas"), i.style.cssText = "width: 100%; height: 100%; display: block;", t.appendChild(i));
    return ws(i, r);
  }
  /**
   * Parses a declarative SceneIR into an executable Scene.
   */
  parseScene(t) {
    return zt.parse(t);
  }
  /**
   * Registers custom visual primitives into the engine.
   */
  registerCustomPrimitive(t, r, i) {
    mt.register(t, r, i);
  }
  /**
   * Registers a custom vector model into the Asset Library.
   */
  registerAssetModel(t) {
    st.register(t);
  }
}
const wi = new zs();
typeof window < "u" && (window.LearnIt = wi);
const v0 = typeof HTMLElement < "u" ? HTMLElement : class {
};
class Bs extends v0 {
  constructor() {
    super(...arguments);
    b(this, "embedInstance", null);
  }
  static get observedAttributes() {
    return ["src", "scene", "controls", "renderer", "background"];
  }
  connectedCallback() {
    this.render();
  }
  disconnectedCallback() {
    this.embedInstance && (this.embedInstance.dispose(), this.embedInstance = null);
  }
  attributeChangedCallback(r, i, a) {
    i !== a && this.isConnected && this.render();
  }
  async render() {
    let i = this.getAttribute("src") || this.getAttribute("scene");
    const a = this.querySelector('script[type="application/json"]');
    if (a && a.textContent)
      try {
        i = JSON.parse(a.textContent.trim());
      } catch (l) {
        console.error("[<learnit-visual>] Error parsing inline JSON:", l);
      }
    if (!i) return;
    this.embedInstance && (this.embedInstance.dispose(), this.embedInstance = null), this.style.display = this.style.display || "block", this.style.position = this.style.position || "relative", this.style.minHeight = this.style.minHeight || "320px";
    const n = this.hasAttribute("controls"), o = this.getAttribute("renderer") || "canvas2d", s = this.getAttribute("background") || void 0;
    try {
      this.embedInstance = await wi.embed(this, {
        scene: i,
        controls: n,
        renderer: o,
        backgroundColor: s
      });
    } catch (l) {
      console.error("[<learnit-visual>] Failed to mount scene:", l);
    }
  }
}
class $s extends v0 {
  constructor() {
    super(...arguments);
    b(this, "runner", null);
  }
  static get observedAttributes() {
    return ["src", "layout"];
  }
  connectedCallback() {
    this.render();
  }
  disconnectedCallback() {
    this.runner && (this.runner.dispose(), this.runner = null);
  }
  attributeChangedCallback(r, i, a) {
    i !== a && this.isConnected && this.render();
  }
  render() {
    const r = this.getAttribute("src");
    if (!r) return;
    this.runner && (this.runner.dispose(), this.runner = null), this.style.display = this.style.display || "block", this.style.position = this.style.position || "relative", this.style.minHeight = this.style.minHeight || "500px";
    const i = this.getAttribute("layout") || "split";
    this.runner = wi.createCourse(this, r, { layout: i });
  }
}
function Es() {
  typeof customElements < "u" && (customElements.get("learnit-visual") || customElements.define("learnit-visual", Bs), customElements.get("learnit-course") || customElements.define("learnit-course", $s));
}
Es();
export {
  Ae as AABB,
  As as AIProviderManager,
  bt as Arrow,
  ir as Asset,
  st as AssetLibrary,
  rs as BASE_ASSET_MODELS,
  is as BUILT_IN_ASSET_MODELS,
  Ls as Camera3D,
  pr as Canvas2DRenderer,
  Re as Circle,
  Rr as Colormap,
  de as Complex,
  os as ComplexPlane,
  f0 as CoordinatePlane,
  Is as CourseRunner,
  y0 as DEFAULT_BASE_SYSTEM_PROMPT,
  _r as Easing,
  vi as Engine,
  ee as Entity,
  ce as FluentEntity,
  Cs as GeminiOfficialProvider,
  Ms as GeminiProxyProvider,
  ga as LabRegistry,
  Ho as LatexOverlayManager,
  wi as LearnIt,
  $s as LearnItCourseElement,
  zs as LearnItSDK,
  Bs as LearnItVisualElement,
  ye as Line,
  vt as Mat3,
  c0 as MathTex,
  Ts as OfflinePedagogicalProvider,
  Ps as OpenAICompatibleProvider,
  Ds as OrbitControls,
  as as ParabolicArc,
  ns as Particles,
  $0 as Path,
  wa as Polygon,
  He as Primitive,
  mt as PrimitiveRegistry,
  ks as RateLimiter,
  ba as Rectangle,
  gr as SCENE_AI_TOOLS,
  ti as Scene,
  Ws as SceneAIController,
  zt as SceneParser,
  qe as TextLabel,
  vs as Timeline,
  z0 as Transform2D,
  ft as Tween,
  V as Vec2,
  va as VisualLearningModel,
  bs as VisualScene,
  hs as WebGLRenderer,
  bi as buildSystemPrompt,
  ws as createVisualScene,
  ys as customAnimation,
  g0 as extractToolCallsFromText,
  ms as fadeIn,
  cs as fadeOut,
  Rs as jumpAlongArc,
  fs as moveTo,
  Es as registerWebComponents,
  ds as resolveEasing,
  gs as rotateTo,
  ps as scaleTo,
  p0 as toOpenAITools
};
