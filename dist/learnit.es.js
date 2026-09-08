var Ta = Object.defineProperty;
var Ca = (r, e, t) => e in r ? Ta(r, e, { enumerable: !0, configurable: !0, writable: !0, value: t }) : r[e] = t;
var y = (r, e, t) => Ca(r, typeof e != "symbol" ? e + "" : e, t);
const Oe = class Oe {
  constructor(e = 0, t = 0) {
    y(this, "x");
    y(this, "y");
    this.x = e, this.y = t;
  }
  set(e, t) {
    return this.x = e, this.y = t, this;
  }
  copy(e) {
    return this.x = e.x, this.y = e.y, this;
  }
  clone() {
    return new Oe(this.x, this.y);
  }
  add(e) {
    return this.x += e.x, this.y += e.y, this;
  }
  static add(e, t, i = new Oe()) {
    return i.set(e.x + t.x, e.y + t.y);
  }
  sub(e) {
    return this.x -= e.x, this.y -= e.y, this;
  }
  static sub(e, t, i = new Oe()) {
    return i.set(e.x - t.x, e.y - t.y);
  }
  scale(e) {
    return this.x *= e, this.y *= e, this;
  }
  static scale(e, t, i = new Oe()) {
    return i.set(e.x * t, e.y * t);
  }
  dot(e) {
    return this.x * e.x + this.y * e.y;
  }
  /**
   * 2D scalar cross product (determinant): a.x * b.y - a.y * b.x
   */
  cross(e) {
    return this.x * e.y - this.y * e.x;
  }
  lengthSq() {
    return this.x * this.x + this.y * this.y;
  }
  length() {
    return Math.hypot(this.x, this.y);
  }
  normalize() {
    const e = this.length();
    return e > 1e-9 ? (this.x /= e, this.y /= e) : (this.x = 0, this.y = 0), this;
  }
  distanceSq(e) {
    const t = this.x - e.x, i = this.y - e.y;
    return t * t + i * i;
  }
  distance(e) {
    return Math.hypot(this.x - e.x, this.y - e.y);
  }
  lerp(e, t) {
    return this.x += (e.x - this.x) * t, this.y += (e.y - this.y) * t, this;
  }
  static lerp(e, t, i, a = new Oe()) {
    return a.set(
      e.x + (t.x - e.x) * i,
      e.y + (t.y - e.y) * i
    );
  }
  equals(e, t = 1e-6) {
    return Math.abs(this.x - e.x) <= t && Math.abs(this.y - e.y) <= t;
  }
  toArray() {
    return [this.x, this.y];
  }
  static fromArray(e) {
    return new Oe(e[0] ?? 0, e[1] ?? 0);
  }
};
y(Oe, "ZERO", Object.freeze(new Oe(0, 0))), y(Oe, "ONE", Object.freeze(new Oe(1, 1)));
let oe = Oe;
class gt {
  constructor() {
    y(this, "data");
    this.data = new Float32Array(9), this.identity();
  }
  identity() {
    const e = this.data;
    return e[0] = 1, e[3] = 0, e[6] = 0, e[1] = 0, e[4] = 1, e[7] = 0, e[2] = 0, e[5] = 0, e[8] = 1, this;
  }
  set(e, t, i, a, s, n) {
    const o = this.data;
    return o[0] = e, o[3] = i, o[6] = s, o[1] = t, o[4] = a, o[7] = n, o[2] = 0, o[5] = 0, o[8] = 1, this;
  }
  copy(e) {
    return this.data.set(e.data), this;
  }
  clone() {
    const e = new gt();
    return e.data.set(this.data), e;
  }
  /**
   * Constructs affine matrix from components: Translation, Rotation, Scale, and Pivot.
   * M = Translate(tx, ty) * Rotate(rad) * Scale(sx, sy) * Translate(-px, -py)
   */
  fromTransform(e, t, i, a, s, n = 0, o = 0) {
    const h = Math.cos(i), u = Math.sin(i), m = h * a, f = u * a, d = -u * s, v = h * s, x = e - (m * n + d * o), b = t - (f * n + v * o);
    return this.set(m, f, d, v, x, b);
  }
  /**
   * Multiplies this matrix by another: this = this * other
   */
  multiply(e) {
    return gt.multiply(this, e, this), this;
  }
  /**
   * Computes out = a * b
   */
  static multiply(e, t, i = new gt()) {
    const a = e.data, s = t.data, n = i.data, o = a[0], h = a[1], u = a[3], m = a[4], f = a[6], d = a[7], v = s[0], x = s[1], b = s[3], w = s[4], C = s[6], T = s[7];
    return n[0] = o * v + u * x, n[1] = h * v + m * x, n[2] = 0, n[3] = o * b + u * w, n[4] = h * b + m * w, n[5] = 0, n[6] = o * C + u * T + f, n[7] = h * C + m * T + d, n[8] = 1, i;
  }
  /**
   * Inverts the affine 3x3 matrix in-place.
   */
  invert() {
    const e = this.data, t = e[0], i = e[1], a = e[3], s = e[4], n = e[6], o = e[7], h = t * s - i * a;
    if (Math.abs(h) < 1e-12)
      return this.identity(), this;
    const u = 1 / h, m = s * u, f = -i * u, d = -a * u, v = t * u, x = (a * o - s * n) * u, b = (i * n - t * o) * u;
    return e[0] = m, e[3] = d, e[6] = x, e[1] = f, e[4] = v, e[7] = b, e[2] = 0, e[5] = 0, e[8] = 1, this;
  }
  /**
   * Transforms a 2D point (applies rotation, scale, and translation).
   */
  transformPoint(e, t = new oe()) {
    const i = this.data, a = e.x, s = e.y;
    return t.set(
      i[0] * a + i[3] * s + i[6],
      i[1] * a + i[4] * s + i[7]
    );
  }
  /**
   * Transforms a 2D vector (direction/magnitude only, ignores translation).
   */
  transformVector(e, t = new oe()) {
    const i = this.data, a = e.x, s = e.y;
    return t.set(
      i[0] * a + i[3] * s,
      i[1] * a + i[4] * s
    );
  }
  getTranslation(e = new oe()) {
    return e.set(this.data[6], this.data[7]);
  }
  getScale(e = new oe()) {
    const t = this.data, i = Math.hypot(t[0], t[1]), a = Math.hypot(t[3], t[4]);
    return e.set(i, a);
  }
  getRotation() {
    return Math.atan2(this.data[1], this.data[0]);
  }
}
class Ce {
  constructor(e = Number.POSITIVE_INFINITY, t = Number.POSITIVE_INFINITY, i = Number.NEGATIVE_INFINITY, a = Number.NEGATIVE_INFINITY) {
    y(this, "min");
    y(this, "max");
    this.min = new oe(e, t), this.max = new oe(i, a);
  }
  reset() {
    return this.min.set(Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY), this.max.set(Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY), this;
  }
  set(e, t, i, a) {
    return this.min.set(e, t), this.max.set(i, a), this;
  }
  copy(e) {
    return this.min.copy(e.min), this.max.copy(e.max), this;
  }
  clone() {
    return new Ce(this.min.x, this.min.y, this.max.x, this.max.y);
  }
  get width() {
    return Math.max(0, this.max.x - this.min.x);
  }
  get height() {
    return Math.max(0, this.max.y - this.min.y);
  }
  center(e = new oe()) {
    return e.set((this.min.x + this.max.x) * 0.5, (this.min.y + this.max.y) * 0.5);
  }
  expandToIncludePoint(e) {
    return e.x < this.min.x && (this.min.x = e.x), e.y < this.min.y && (this.min.y = e.y), e.x > this.max.x && (this.max.x = e.x), e.y > this.max.y && (this.max.y = e.y), this;
  }
  expandToIncludeAABB(e) {
    return e.min.x < this.min.x && (this.min.x = e.min.x), e.min.y < this.min.y && (this.min.y = e.min.y), e.max.x > this.max.x && (this.max.x = e.max.x), e.max.y > this.max.y && (this.max.y = e.max.y), this;
  }
  containsPoint(e) {
    return e.x >= this.min.x && e.x <= this.max.x && e.y >= this.min.y && e.y <= this.max.y;
  }
  intersects(e) {
    return !(this.max.x < e.min.x || this.min.x > e.max.x || this.max.y < e.min.y || this.min.y > e.max.y);
  }
  /**
   * Transforms the 4 corners of this AABB by a matrix and calculates the new bounding box.
   */
  transform(e, t = new Ce()) {
    const i = this.min.x, a = this.min.y, s = this.max.x, n = this.max.y;
    t.reset();
    const o = new oe();
    return e.transformPoint(o.set(i, a), o), t.expandToIncludePoint(o), e.transformPoint(o.set(s, a), o), t.expandToIncludePoint(o), e.transformPoint(o.set(s, n), o), t.expandToIncludePoint(o), e.transformPoint(o.set(i, n), o), t.expandToIncludePoint(o), t;
  }
  isValid() {
    return this.min.x <= this.max.x && this.min.y <= this.max.y;
  }
}
const ae = class ae {
  static initBuiltIns() {
    ae.initialized || (ae.initialized = !0, ae.register("spectrum", [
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
    ]), ae.register("viridis", [
      { t: 0, color: [68, 1, 84] },
      { t: 0.25, color: [59, 82, 139] },
      { t: 0.5, color: [33, 145, 140] },
      { t: 0.75, color: [94, 201, 98] },
      { t: 1, color: [253, 231, 37] }
    ]), ae.register("plasma", [
      { t: 0, color: [13, 8, 135] },
      { t: 0.25, color: [126, 3, 168] },
      { t: 0.5, color: [204, 71, 120] },
      { t: 0.75, color: [248, 149, 64] },
      { t: 1, color: [240, 249, 33] }
    ]), ae.register("ocean", [
      { t: 0, color: [15, 23, 42] },
      { t: 0.25, color: [14, 116, 144] },
      { t: 0.5, color: [6, 182, 212] },
      { t: 0.75, color: [52, 211, 153] },
      { t: 1, color: [224, 242, 254] }
    ]), ae.register("sunset", [
      { t: 0, color: [49, 10, 82] },
      { t: 0.3, color: [180, 24, 80] },
      { t: 0.65, color: [249, 115, 22] },
      { t: 1, color: [250, 204, 21] }
    ]), ae.register("turbo", [
      { t: 0, color: [48, 18, 59] },
      { t: 0.2, color: [70, 134, 251] },
      { t: 0.4, color: [27, 229, 181] },
      { t: 0.6, color: [164, 252, 60] },
      { t: 0.8, color: [251, 155, 38] },
      { t: 1, color: [122, 4, 3] }
    ]), ae.register("coolwarm", [
      { t: 0, color: [59, 76, 192] },
      { t: 0.5, color: [221, 221, 221] },
      { t: 1, color: [180, 4, 38] }
    ]));
  }
  /**
   * Register a custom colormap palette.
   */
  static register(e, t) {
    const i = [...t].sort((a, s) => a.t - s.t);
    ae.maps.set(e.toLowerCase(), i);
  }
  static listNames() {
    return ae.initialized || ae.initBuiltIns(), Array.from(ae.maps.keys());
  }
  /**
   * Sample the colormap at normalized value t in [0, 1], returning [R, G, B].
   */
  static sampleRgb(e, t) {
    ae.initialized || ae.initBuiltIns();
    const i = ae.maps.get(e.toLowerCase()) ?? ae.maps.get("spectrum"), a = Math.max(0, Math.min(1, t));
    if (a <= i[0].t) return [...i[0].color];
    if (a >= i[i.length - 1].t) return [...i[i.length - 1].color];
    for (let s = 0; s < i.length - 1; s++) {
      const n = i[s], o = i[s + 1];
      if (a >= n.t && a <= o.t) {
        const h = o.t - n.t, u = h > 0 ? (a - n.t) / h : 0, m = Math.round(n.color[0] + (o.color[0] - n.color[0]) * u), f = Math.round(n.color[1] + (o.color[1] - n.color[1]) * u), d = Math.round(n.color[2] + (o.color[2] - n.color[2]) * u);
        return [m, f, d];
      }
    }
    return [255, 255, 255];
  }
  /**
   * Sample the colormap at normalized value t, returning a CSS rgb() string.
   */
  static sample(e, t) {
    const [i, a, s] = ae.sampleRgb(e, t);
    return `rgb(${i}, ${a}, ${s})`;
  }
  /**
   * Sample the colormap at normalized value t, returning a hex color string (#rrggbb).
   */
  static sampleHex(e, t) {
    const [i, a, s] = ae.sampleRgb(e, t);
    return `#${((1 << 24) + (i << 16) + (a << 8) + s).toString(16).slice(1)}`;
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
  static sampleWithLighting(e, t, i, a = [0.42, -0.56, 0.71], s = 0.38, n = 0.62) {
    const [o, h, u] = ae.sampleRgb(e, t);
    if (!i) return `rgb(${o}, ${h}, ${u})`;
    const m = i[0] * a[0] + i[1] * a[1] + i[2] * a[2], f = Math.max(0, Math.min(1.4, s + n * Math.max(0, m))), d = Math.min(255, Math.round(o * f)), v = Math.min(255, Math.round(h * f)), x = Math.min(255, Math.round(u * f));
    return `rgb(${d}, ${v}, ${x})`;
  }
  /**
   * Returns a CSS linear-gradient representation of the palette.
   */
  static toCssGradient(e, t = "to right") {
    ae.initialized || ae.initBuiltIns();
    const a = (ae.maps.get(e.toLowerCase()) ?? ae.maps.get("spectrum")).map((s) => `rgb(${s.color[0]}, ${s.color[1]}, ${s.color[2]}) ${Math.round(s.t * 100)}%`);
    return `linear-gradient(${t}, ${a.join(", ")})`;
  }
};
y(ae, "maps", /* @__PURE__ */ new Map()), y(ae, "initialized", !1);
let I0 = ae;
I0.initBuiltIns();
class he {
  constructor(e = 0, t = 0) {
    y(this, "re");
    y(this, "im");
    this.re = e, this.im = t;
  }
  static from(e, t = 0) {
    return new he(e, t);
  }
  static fromPolar(e, t) {
    return new he(e * Math.cos(t), e * Math.sin(t));
  }
  static i() {
    return new he(0, 1);
  }
  static zero() {
    return new he(0, 0);
  }
  static one() {
    return new he(1, 0);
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
    return new he(this.re, -this.im);
  }
  /** Negation: -z = -a - bi */
  negate() {
    return new he(-this.re, -this.im);
  }
  /** Addition: z1 + z2 */
  add(e) {
    return typeof e == "number" ? new he(this.re + e, this.im) : new he(this.re + e.re, this.im + e.im);
  }
  /** Subtraction: z1 - z2 */
  sub(e) {
    return typeof e == "number" ? new he(this.re - e, this.im) : new he(this.re - e.re, this.im - e.im);
  }
  /** Multiplication: (a + bi)(c + di) = (ac - bd) + (ad + bc)i */
  multiply(e) {
    return typeof e == "number" ? new he(this.re * e, this.im * e) : new he(
      this.re * e.re - this.im * e.im,
      this.re * e.im + this.im * e.re
    );
  }
  /** Division: (a + bi) / (c + di) */
  divide(e) {
    if (typeof e == "number")
      return new he(this.re / e, this.im / e);
    const t = e.re * e.re + e.im * e.im;
    if (t === 0) throw new Error("Division by zero in Complex.divide");
    return new he(
      (this.re * e.re + this.im * e.im) / t,
      (this.im * e.re - this.re * e.im) / t
    );
  }
  /** Exponential: e^z = e^a * (cos(b) + i sin(b)) */
  exp() {
    const e = Math.exp(this.re);
    return new he(e * Math.cos(this.im), e * Math.sin(this.im));
  }
  /** Integer power: z^n */
  pow(e) {
    if (e === 0) return he.one();
    const t = Math.pow(this.modulus, e), i = this.argument * e;
    return he.fromPolar(t, i);
  }
  /** Square root: sqrt(z) (principal branch) */
  sqrt() {
    const e = Math.sqrt(this.modulus), t = this.argument * 0.5;
    return he.fromPolar(e, t);
  }
  /** Calculates the n-th roots of unity: e^(i * 2πk / n) for k = 0, ..., n-1 */
  static rootsOfUnity(e) {
    if (e <= 0) return [];
    const t = [];
    for (let i = 0; i < e; i++) {
      const a = 2 * Math.PI * i / e;
      t.push(he.fromPolar(1, a));
    }
    return t;
  }
  toArray() {
    return [this.re, this.im];
  }
  toString(e = 2) {
    const t = Math.abs(this.re) < 1e-10 ? 0 : Number(this.re.toFixed(e)), i = Math.abs(this.im) < 1e-10 ? 0 : Number(this.im.toFixed(e));
    if (i === 0) return `${t}`;
    if (t === 0) return i === 1 ? "i" : i === -1 ? "-i" : `${i}i`;
    const a = i > 0 ? "+" : "-", s = Math.abs(i) === 1 ? "" : `${Math.abs(i)}`;
    return `${t} ${a} ${s}i`;
  }
  toLatex(e = 2) {
    const t = Math.abs(this.re) < 1e-10 ? 0 : Number(this.re.toFixed(e)), i = Math.abs(this.im) < 1e-10 ? 0 : Number(this.im.toFixed(e));
    if (i === 0) return `${t}`;
    if (t === 0) return i === 1 ? "i" : i === -1 ? "-i" : `${i}i`;
    const a = i > 0 ? "+" : "-", s = Math.abs(i) === 1 ? "" : `${Math.abs(i)}`;
    return `${t} ${a} ${s}i`;
  }
  toPolarLatex(e = 2) {
    const t = Number(this.modulus.toFixed(e)), i = Number(this.argument.toFixed(e));
    return `${t} e^{${i}i}`;
  }
}
class Aa {
  constructor() {
    y(this, "position", new oe(0, 0));
    y(this, "scale", new oe(1, 1));
    y(this, "rotation", 0);
    // in radians
    y(this, "pivot", new oe(0, 0));
    y(this, "localMatrix", new gt());
    y(this, "worldMatrix", new gt());
    y(this, "isLocalDirty", !0);
    y(this, "isWorldDirty", !0);
  }
  setPosition(e, t) {
    return (this.position.x !== e || this.position.y !== t) && (this.position.set(e, t), this.markDirty()), this;
  }
  setScale(e, t = e) {
    return (this.scale.x !== e || this.scale.y !== t) && (this.scale.set(e, t), this.markDirty()), this;
  }
  setRotation(e) {
    return this.rotation !== e && (this.rotation = e, this.markDirty()), this;
  }
  setPivot(e, t) {
    return (this.pivot.x !== e || this.pivot.y !== t) && (this.pivot.set(e, t), this.markDirty()), this;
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
  updateWorldMatrix(e) {
    const t = this.isWorldDirty;
    return this.isLocalDirty && this.updateLocalMatrix(), this.isWorldDirty ? (e ? gt.multiply(e, this.localMatrix, this.worldMatrix) : this.worldMatrix.copy(this.localMatrix), this.isWorldDirty = !1, !0) : t;
  }
}
let Pa = 1;
class J {
  constructor(e = "") {
    y(this, "id");
    y(this, "name");
    y(this, "transform");
    y(this, "parent", null);
    y(this, "children", []);
    y(this, "visible", !0);
    y(this, "opacity", 1);
    y(this, "computedOpacity", 1);
    y(this, "primitives", []);
    this.id = Pa++, this.name = e || `Entity_${this.id}`, this.transform = new Aa();
  }
  addChild(e) {
    if (e === this)
      throw new Error("Cannot add an entity as a child of itself.");
    return e.parent && e.parent.removeChild(e), e.parent = this, e.transform.markDirty(), this.children.push(e), this;
  }
  removeChild(e) {
    const t = this.children.indexOf(e);
    return t !== -1 ? (e.parent = null, e.transform.markDirty(), this.children.splice(t, 1), !0) : !1;
  }
  removeFromParent() {
    return this.parent ? this.parent.removeChild(this) : !1;
  }
  addPrimitive(e) {
    return this.primitives.push(e), this;
  }
  removePrimitive(e) {
    const t = this.primitives.indexOf(e);
    return t !== -1 ? (this.primitives.splice(t, 1), !0) : !1;
  }
  findByName(e) {
    if (this.name === e) return this;
    for (const t of this.children) {
      const i = t.findByName(e);
      if (i) return i;
    }
    return null;
  }
  markTransformDirty() {
    this.transform.markDirty();
    for (const e of this.children)
      e.transform.isWorldDirty = !0, e.markTransformDirty();
  }
  /**
   * Propagates world transform matrices and hierarchical opacity.
   * Only recomputes matrices if an ancestor or this entity is dirty.
   */
  updateTransform(e, t = 1) {
    this.computedOpacity = this.opacity * t;
    const i = this.transform.updateWorldMatrix(e);
    for (const a of this.children)
      i && (a.transform.isWorldDirty = !0), a.updateTransform(this.transform.worldMatrix, this.computedOpacity);
  }
  /**
   * Calculates the combined world-space AABB bounding box of this entity
   * and all its children.
   */
  getWorldBounds(e = new Ce()) {
    e.reset();
    const t = new Ce();
    for (const a of this.primitives)
      a.visible && (a.getLocalBounds(t), t.isValid() && (t.transform(this.transform.worldMatrix, t), e.expandToIncludeAABB(t)));
    const i = new Ce();
    for (const a of this.children)
      a.visible && (a.getWorldBounds(i), i.isValid() && e.expandToIncludeAABB(i));
    return e;
  }
}
class er {
  constructor(e = {}) {
    y(this, "root");
    y(this, "width");
    y(this, "height");
    y(this, "backgroundColor");
    this.root = new J("Root"), this.width = e.width ?? 1280, this.height = e.height ?? 720, this.backgroundColor = e.backgroundColor ?? "#0f172a";
  }
  createEntity(e) {
    const t = new J(e);
    return this.root.addChild(t), t;
  }
  addEntity(e) {
    this.root.addChild(e);
  }
  findByName(e) {
    return this.root.findByName(e);
  }
  /**
   * Advances animations and computes all hierarchical transforms.
   */
  update(e) {
    this.root.updateTransform();
  }
}
class Qe {
  constructor() {
    y(this, "visible", !0);
    y(this, "opacity", 1);
    y(this, "fill", { color: "#3b82f6" });
    y(this, "stroke", null);
  }
}
class Ie extends Qe {
  constructor(t = {}) {
    super();
    y(this, "type", "circle");
    y(this, "radius");
    y(this, "startAngle");
    y(this, "endAngle");
    this.radius = t.radius ?? 20, this.startAngle = t.startAngle ?? 0, this.endAngle = t.endAngle ?? Math.PI * 2, t.fill !== void 0 && (this.fill = t.fill ? { color: t.fill } : null), t.stroke && (this.stroke = {
      color: t.stroke,
      width: t.strokeWidth ?? 2
    });
  }
  getLocalBounds(t = new Ce()) {
    var n;
    const i = this.radius, a = (((n = this.stroke) == null ? void 0 : n.width) ?? 0) * 0.5, s = i + a;
    return t.set(-s, -s, s, s);
  }
}
class vi extends Qe {
  constructor(t = {}) {
    super();
    y(this, "type", "rectangle");
    y(this, "width");
    y(this, "height");
    y(this, "cornerRadius");
    y(this, "anchor");
    this.width = t.width ?? 100, this.height = t.height ?? 60, this.cornerRadius = t.cornerRadius ?? 0, Array.isArray(t.anchor) ? this.anchor = new oe(t.anchor[0], t.anchor[1]) : t.anchor ? this.anchor = t.anchor.clone() : this.anchor = new oe(0.5, 0.5), t.fill !== void 0 && (this.fill = t.fill ? { color: t.fill } : null), t.stroke && (this.stroke = {
      color: t.stroke,
      width: t.strokeWidth ?? 2
    });
  }
  getLocalBounds(t = new Ce()) {
    var h;
    const i = (((h = this.stroke) == null ? void 0 : h.width) ?? 0) * 0.5, a = -this.width * this.anchor.x - i, s = -this.height * this.anchor.y - i, n = this.width * (1 - this.anchor.x) + i, o = this.height * (1 - this.anchor.y) + i;
    return t.set(a, s, n, o);
  }
}
class ge extends Qe {
  constructor(t = {}) {
    super();
    y(this, "type", "line");
    y(this, "start");
    y(this, "end");
    this.fill = null, Array.isArray(t.start) ? this.start = new oe(t.start[0], t.start[1]) : t.start ? this.start = t.start.clone() : this.start = new oe(0, 0), Array.isArray(t.end) ? this.end = new oe(t.end[0], t.end[1]) : t.end ? this.end = t.end.clone() : this.end = new oe(100, 0), this.stroke = {
      color: t.color ?? "#38bdf8",
      width: t.width ?? 3,
      dash: t.dash,
      cap: t.cap ?? "round"
    };
  }
  getLocalBounds(t = new Ce()) {
    var h;
    const i = (((h = this.stroke) == null ? void 0 : h.width) ?? 1) * 0.5, a = Math.min(this.start.x, this.end.x) - i, s = Math.min(this.start.y, this.end.y) - i, n = Math.max(this.start.x, this.end.x) + i, o = Math.max(this.start.y, this.end.y) + i;
    return t.set(a, s, n, o);
  }
}
class vt extends Qe {
  constructor(t = {}) {
    super();
    y(this, "type", "arrow");
    y(this, "start");
    y(this, "end");
    y(this, "headLength");
    y(this, "headAngle");
    y(this, "doubleHeaded");
    this.fill = null, Array.isArray(t.start) ? this.start = new oe(t.start[0], t.start[1]) : t.start ? this.start = t.start.clone() : this.start = new oe(0, 0), Array.isArray(t.end) ? this.end = new oe(t.end[0], t.end[1]) : t.end ? this.end = t.end.clone() : this.end = new oe(120, 0), this.headLength = t.headLength ?? 14, this.headAngle = t.headAngle ?? Math.PI / 6, this.doubleHeaded = t.doubleHeaded ?? !1, this.stroke = {
      color: t.color ?? "#f59e0b",
      // amber-500
      width: t.width ?? 3,
      cap: "round",
      join: "round"
    };
  }
  getLocalBounds(t = new Ce()) {
    var h;
    const i = Math.max(((h = this.stroke) == null ? void 0 : h.width) ?? 1, this.headLength), a = Math.min(this.start.x, this.end.x) - i, s = Math.min(this.start.y, this.end.y) - i, n = Math.max(this.start.x, this.end.x) + i, o = Math.max(this.start.y, this.end.y) + i;
    return t.set(a, s, n, o);
  }
}
class Fe extends Qe {
  constructor(t = {}) {
    super();
    y(this, "type", "text");
    y(this, "text");
    y(this, "fontSize");
    y(this, "fontFamily");
    y(this, "fontWeight");
    y(this, "align");
    y(this, "baseline");
    y(this, "background");
    y(this, "padding");
    y(this, "cornerRadius");
    this.text = t.text ?? "", this.fontSize = t.fontSize ?? 16, this.fontFamily = t.fontFamily ?? "system-ui, -apple-system, sans-serif", this.fontWeight = t.fontWeight ?? "600", this.align = t.align ?? "center", this.baseline = t.baseline ?? "middle", this.background = t.background ?? null, this.padding = t.padding ?? 4, this.cornerRadius = t.cornerRadius ?? 4, this.fill = { color: t.color ?? "#f8fafc" }, this.stroke = null;
  }
  get font() {
    return `${this.fontWeight} ${this.fontSize}px ${this.fontFamily}`;
  }
  getLocalBounds(t = new Ce()) {
    const i = this.text.length * this.fontSize * 0.6 + this.padding * 2, a = this.fontSize + this.padding * 2;
    let s = 0, n = i;
    this.align === "center" ? (s = -i * 0.5, n = i * 0.5) : this.align === "right" && (s = -i, n = 0);
    let o = 0, h = a;
    return this.baseline === "middle" ? (o = -a * 0.5, h = a * 0.5) : (this.baseline === "bottom" || this.baseline === "alphabetic") && (o = -a, h = 0), t.set(s, o, n, h);
  }
}
class yi extends Qe {
  constructor(t = {}) {
    super();
    y(this, "type", "polygon");
    y(this, "points", []);
    t.points && (this.points = t.points.map(
      (i) => Array.isArray(i) ? new oe(i[0], i[1]) : i.clone()
    )), t.fill !== void 0 && (this.fill = t.fill ? { color: t.fill } : null), t.stroke && (this.stroke = {
      color: t.stroke,
      width: t.strokeWidth ?? 1
    }), t.opacity !== void 0 && (this.opacity = t.opacity);
  }
  setPoints(t) {
    if (this.points.length === t.length)
      for (let i = 0; i < t.length; i++) {
        const a = t[i];
        Array.isArray(a) ? this.points[i].set(a[0], a[1]) : this.points[i].set(a.x, a.y);
      }
    else
      this.points = t.map(
        (i) => Array.isArray(i) ? new oe(i[0], i[1]) : i.clone()
      );
  }
  getLocalBounds(t = new Ce()) {
    var h;
    if (this.points.length === 0) return t.set(0, 0, 0, 0);
    let i = 1 / 0, a = 1 / 0, s = -1 / 0, n = -1 / 0;
    for (const u of this.points)
      u.x < i && (i = u.x), u.y < a && (a = u.y), u.x > s && (s = u.x), u.y > n && (n = u.y);
    const o = (((h = this.stroke) == null ? void 0 : h.width) ?? 0) * 0.5;
    return t.set(i - o, a - o, s + o, n + o);
  }
}
class I extends Error {
  // The underlying error message without any context added.
  constructor(e, t) {
    var i = "KaTeX parse error: " + e, a, s, n = t && t.loc;
    if (n && n.start <= n.end) {
      var o = n.lexer.input;
      a = n.start, s = n.end, a === o.length ? i += " at end of input: " : i += " at position " + (a + 1) + ": ";
      var h = o.slice(a, s).replace(/[^]/g, "$&̲"), u;
      a > 15 ? u = "…" + o.slice(a - 15, a) : u = o.slice(0, a);
      var m;
      s + 15 < o.length ? m = o.slice(s, s + 15) + "…" : m = o.slice(s), i += u + h + m;
    }
    super(i), this.name = "ParseError", this.position = void 0, this.length = void 0, this.rawMessage = void 0, Object.setPrototypeOf(this, I.prototype), this.position = a, a != null && s != null && (this.length = s - a), this.rawMessage = e;
  }
}
var za = /([A-Z])/g, $a = (r) => r.replace(za, "-$1").toLowerCase(), Ra = {
  "&": "&amp;",
  ">": "&gt;",
  "<": "&lt;",
  '"': "&quot;",
  "'": "&#x27;"
}, Ea = /[&><"']/g, Ae = (r) => String(r).replace(Ea, (e) => Ra[e]), Jt = (r) => r.type === "ordgroup" || r.type === "color" ? r.body.length === 1 ? Jt(r.body[0]) : r : r.type === "font" ? Jt(r.body) : r, Ia = /* @__PURE__ */ new Set(["mathord", "textord", "atom"]), et = (r) => Ia.has(Jt(r).type), Ba = (r) => {
  var e = /^[\x00-\x20]*([^\\/#?]*?)(:|&#0*58|&#x0*3a|&colon)/i.exec(r);
  return e ? e[2] !== ":" || !/^[a-zA-Z][a-zA-Z0-9+\-.]*$/.test(e[1]) ? null : e[1].toLowerCase() : "_relative";
}, B0 = {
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
    cliProcessor: (r) => "#" + r
  },
  macros: {
    type: "object",
    cli: "-m, --macro <def>",
    cliDescription: "Define custom macro of the form '\\foo:expansion' (use multiple -m arguments for multiple macros).",
    cliDefault: [],
    cliProcessor: (r, e) => (e.push(r), e)
  },
  minRuleThickness: {
    type: "number",
    description: "Specifies a minimum thickness, in ems, for fraction lines, `\\sqrt` top lines, `{array}` vertical lines, `\\hline`, `\\hdashline`, `\\underline`, `\\overline`, and the borders of `\\fbox`, `\\boxed`, and `\\fcolorbox`.",
    processor: (r) => Math.max(0, r),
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
    processor: (r) => Math.max(0, r),
    cli: "-s, --max-size <n>",
    cliProcessor: parseInt
  },
  maxExpand: {
    type: "number",
    default: 1e3,
    description: "Limit the number of macro expansions to the specified number, to prevent e.g. infinite macro loops. If set to Infinity, the macro expander will try to fully expand as in LaTeX.",
    processor: (r) => Math.max(0, r),
    cli: "-e, --max-expand <n>",
    cliProcessor: (r) => r === "Infinity" ? 1 / 0 : parseInt(r)
  },
  globalGroup: {
    type: "boolean",
    cli: !1
  }
};
function Da(r) {
  if (typeof r != "string")
    return r.enum[0];
  switch (r) {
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
function La(r) {
  if (Object.prototype.hasOwnProperty.call(r, "default") && r.default !== void 0)
    return r.default;
  var e = Array.isArray(r.type) ? r.type[0] : r.type;
  return Da(e);
}
function Na(r, e, t, i) {
  var a = Object.prototype.hasOwnProperty.call(t, e) ? t[e] : void 0, s = Object.prototype.hasOwnProperty.call(i, "processor") ? i.processor : void 0;
  r[e] = a !== void 0 ? s ? s(a) : a : La(i);
}
class tr {
  constructor(e) {
    e === void 0 && (e = {}), this.displayMode = void 0, this.output = void 0, this.leqno = void 0, this.fleqn = void 0, this.throwOnError = void 0, this.errorColor = void 0, this.macros = void 0, this.minRuleThickness = void 0, this.colorIsTextColor = void 0, this.strict = void 0, this.trust = void 0, this.maxSize = void 0, this.maxExpand = void 0, this.globalGroup = void 0, e = e || {};
    for (var t of Object.keys(B0)) {
      var i = B0[t];
      i && Na(this, t, e, i);
    }
  }
  /**
   * Report nonstrict (non-LaTeX-compatible) input.
   * Can safely not be called if `this.strict` is false in JavaScript.
   */
  reportNonstrict(e, t, i) {
    var a = this.strict;
    if (typeof a == "function" && (a = a(e, t, i)), !(!a || a === "ignore")) {
      if (a === !0 || a === "error")
        throw new I("LaTeX-incompatible input and strict mode is set to 'error': " + (t + " [" + e + "]"), i);
      a === "warn" ? typeof console < "u" && console.warn("LaTeX-incompatible input and strict mode is set to 'warn': " + (t + " [" + e + "]")) : typeof console < "u" && console.warn("LaTeX-incompatible input and strict mode is set to " + ("unrecognized '" + a + "': " + t + " [" + e + "]"));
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
  useStrictBehavior(e, t, i) {
    var a = this.strict;
    if (typeof a == "function")
      try {
        a = a(e, t, i);
      } catch {
        a = "error";
      }
    return !a || a === "ignore" ? !1 : a === !0 || a === "error" ? !0 : a === "warn" ? (typeof console < "u" && console.warn("LaTeX-incompatible input and strict mode is set to 'warn': " + (t + " [" + e + "]")), !1) : (typeof console < "u" && console.warn("LaTeX-incompatible input and strict mode is set to " + ("unrecognized '" + a + "': " + t + " [" + e + "]")), !1);
  }
  /**
   * Check whether to test potentially dangerous input, and return
   * `true` (trusted) or `false` (untrusted).  The sole argument `context`
   * should be an object with `command` field specifying the relevant LaTeX
   * command (as a string starting with `\`), and any other arguments, etc.
   * If `context` has a `url` field, a `protocol` field will automatically
   * get added by this function (changing the specified object).
   */
  isTrusted(e) {
    if ("url" in e && e.url && !e.protocol) {
      var t = Ba(e.url);
      if (t == null)
        return !1;
      e.protocol = t;
    }
    var i = typeof this.trust == "function" ? this.trust(e) : this.trust;
    return !!i;
  }
}
class it {
  constructor(e, t, i) {
    this.id = void 0, this.size = void 0, this.cramped = void 0, this.id = e, this.size = t, this.cramped = i;
  }
  /**
   * Get the style of a superscript given a base in the current style.
   */
  sup() {
    return Ye[qa[this.id]];
  }
  /**
   * Get the style of a subscript given a base in the current style.
   */
  sub() {
    return Ye[Oa[this.id]];
  }
  /**
   * Get the style of a fraction numerator given the fraction in the current
   * style.
   */
  fracNum() {
    return Ye[Fa[this.id]];
  }
  /**
   * Get the style of a fraction denominator given the fraction in the current
   * style.
   */
  fracDen() {
    return Ye[Ha[this.id]];
  }
  /**
   * Get the cramped version of a style (in particular, cramping a cramped style
   * doesn't change the style).
   */
  cramp() {
    return Ye[Wa[this.id]];
  }
  /**
   * Get a text or display version of this style.
   */
  text() {
    return Ye[Ga[this.id]];
  }
  /**
   * Return true if this style is tightly spaced (scriptstyle/scriptscriptstyle)
   */
  isTight() {
    return this.size >= 2;
  }
}
var rr = 0, e0 = 1, Mt = 2, Ze = 3, It = 4, He = 5, Tt = 6, $e = 7, Ye = [new it(rr, 0, !1), new it(e0, 0, !0), new it(Mt, 1, !1), new it(Ze, 1, !0), new it(It, 2, !1), new it(He, 2, !0), new it(Tt, 3, !1), new it($e, 3, !0)], qa = [It, He, It, He, Tt, $e, Tt, $e], Oa = [He, He, He, He, $e, $e, $e, $e], Fa = [Mt, Ze, It, He, Tt, $e, Tt, $e], Ha = [Ze, Ze, He, He, $e, $e, $e, $e], Wa = [e0, e0, Ze, Ze, He, He, $e, $e], Ga = [rr, e0, Mt, Ze, Mt, Ze, Mt, Ze], X = {
  DISPLAY: Ye[rr],
  TEXT: Ye[Mt],
  SCRIPT: Ye[It],
  SCRIPTSCRIPT: Ye[Tt]
}, D0 = [{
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
function Ya(r) {
  for (var e = 0; e < D0.length; e++)
    for (var t = D0[e], i = 0; i < t.blocks.length; i++) {
      var a = t.blocks[i];
      if (r >= a[0] && r <= a[1])
        return t.name;
    }
  return null;
}
var Qt = [];
D0.forEach((r) => r.blocks.forEach((e) => Qt.push(...e)));
function bi(r) {
  for (var e = 0; e < Qt.length; e += 2)
    if (r >= Qt[e] && r <= Qt[e + 1])
      return !0;
  return !1;
}
var Se = (r) => r + " " + r, St = 80, Xa = function(e, t) {
  return "M95," + (622 + e + t) + `
c-2.7,0,-7.17,-2.7,-13.5,-8c-5.8,-5.3,-9.5,-10,-9.5,-14
c0,-2,0.3,-3.3,1,-4c1.3,-2.7,23.83,-20.7,67.5,-54
c44.2,-33.3,65.8,-50.3,66.5,-51c1.3,-1.3,3,-2,5,-2c4.7,0,8.7,3.3,12,10
s173,378,173,378c0.7,0,35.3,-71,104,-213c68.7,-142,137.5,-285,206.5,-429
c69,-144,104.5,-217.7,106.5,-221
l` + e / 2.075 + " -" + e + `
c5.3,-9.3,12,-14,20,-14
H400000v` + (40 + e) + `H845.2724
s-225.272,467,-225.272,467s-235,486,-235,486c-2.7,4.7,-9,7,-19,7
c-6,0,-10,-1,-12,-3s-194,-422,-194,-422s-65,47,-65,47z
M` + (834 + e) + " " + t + "h400000v" + (40 + e) + "h-400000z";
}, Ua = function(e, t) {
  return "M263," + (601 + e + t) + `c0.7,0,18,39.7,52,119
c34,79.3,68.167,158.7,102.5,238c34.3,79.3,51.8,119.3,52.5,120
c340,-704.7,510.7,-1060.3,512,-1067
l` + e / 2.084 + " -" + e + `
c4.7,-7.3,11,-11,19,-11
H40000v` + (40 + e) + `H1012.3
s-271.3,567,-271.3,567c-38.7,80.7,-84,175,-136,283c-52,108,-89.167,185.3,-111.5,232
c-22.3,46.7,-33.8,70.3,-34.5,71c-4.7,4.7,-12.3,7,-23,7s-12,-1,-12,-1
s-109,-253,-109,-253c-72.7,-168,-109.3,-252,-110,-252c-10.7,8,-22,16.7,-34,26
c-22,17.3,-33.3,26,-34,26s-26,-26,-26,-26s76,-59,76,-59s76,-60,76,-60z
M` + (1001 + e) + " " + t + "h400000v" + (40 + e) + "h-400000z";
}, Va = function(e, t) {
  return "M983 " + (10 + e + t) + `
l` + e / 3.13 + " -" + e + `
c4,-6.7,10,-10,18,-10 H400000v` + (40 + e) + `
H1013.1s-83.4,268,-264.1,840c-180.7,572,-277,876.3,-289,913c-4.7,4.7,-12.7,7,-24,7
s-12,0,-12,0c-1.3,-3.3,-3.7,-11.7,-7,-25c-35.3,-125.3,-106.7,-373.3,-214,-744
c-10,12,-21,25,-33,39s-32,39,-32,39c-6,-5.3,-15,-14,-27,-26s25,-30,25,-30
c26.7,-32.7,52,-63,76,-91s52,-60,52,-60s208,722,208,722
c56,-175.3,126.3,-397.3,211,-666c84.7,-268.7,153.8,-488.2,207.5,-658.5
c53.7,-170.3,84.5,-266.8,92.5,-289.5z
M` + (1001 + e) + " " + t + "h400000v" + (40 + e) + "h-400000z";
}, _a = function(e, t) {
  return "M424," + (2398 + e + t) + `
c-1.3,-0.7,-38.5,-172,-111.5,-514c-73,-342,-109.8,-513.3,-110.5,-514
c0,-2,-10.7,14.3,-32,49c-4.7,7.3,-9.8,15.7,-15.5,25c-5.7,9.3,-9.8,16,-12.5,20
s-5,7,-5,7c-4,-3.3,-8.3,-7.7,-13,-13s-13,-13,-13,-13s76,-122,76,-122s77,-121,77,-121
s209,968,209,968c0,-2,84.7,-361.7,254,-1079c169.3,-717.3,254.7,-1077.7,256,-1081
l` + e / 4.223 + " -" + e + `c4,-6.7,10,-10,18,-10 H400000
v` + (40 + e) + `H1014.6
s-87.3,378.7,-272.6,1166c-185.3,787.3,-279.3,1182.3,-282,1185
c-2,6,-10,9,-24,9
c-8,0,-12,-0.7,-12,-2z M` + (1001 + e) + " " + t + `
h400000v` + (40 + e) + "h-400000z";
}, ja = function(e, t) {
  return "M473," + (2713 + e + t) + `
c339.3,-1799.3,509.3,-2700,510,-2702 l` + e / 5.298 + " -" + e + `
c3.3,-7.3,9.3,-11,18,-11 H400000v` + (40 + e) + `H1017.7
s-90.5,478,-276.2,1466c-185.7,988,-279.5,1483,-281.5,1485c-2,6,-10,9,-24,9
c-8,0,-12,-0.7,-12,-2c0,-1.3,-5.3,-32,-16,-92c-50.7,-293.3,-119.7,-693.3,-207,-1200
c0,-1.3,-5.3,8.7,-16,30c-10.7,21.3,-21.3,42.7,-32,64s-16,33,-16,33s-26,-26,-26,-26
s76,-153,76,-153s77,-151,77,-151c0.7,0.7,35.7,202,105,604c67.3,400.7,102,602.7,104,
606zM` + (1001 + e) + " " + t + "h400000v" + (40 + e) + "H1017.7z";
}, Ka = function(e) {
  var t = e / 2;
  return "M400000 " + e + " H0 L" + t + " 0 l65 45 L145 " + (e - 80) + " H400000z";
}, Za = function(e, t, i) {
  var a = i - 54 - t - e;
  return "M702 " + (e + t) + "H400000" + (40 + e) + `
H742v` + a + `l-4 4-4 4c-.667.7 -2 1.5-4 2.5s-4.167 1.833-6.5 2.5-5.5 1-9.5 1
h-12l-28-84c-16.667-52-96.667 -294.333-240-727l-212 -643 -85 170
c-4-3.333-8.333-7.667-13 -13l-13-13l77-155 77-156c66 199.333 139 419.667
219 661 l218 661zM702 ` + t + "H400000v" + (40 + e) + "H742z";
}, Ja = function(e, t, i) {
  t = 1e3 * t;
  var a = "";
  switch (e) {
    case "sqrtMain":
      a = Xa(t, St);
      break;
    case "sqrtSize1":
      a = Ua(t, St);
      break;
    case "sqrtSize2":
      a = Va(t, St);
      break;
    case "sqrtSize3":
      a = _a(t, St);
      break;
    case "sqrtSize4":
      a = ja(t, St);
      break;
    case "sqrtTall":
      a = Za(t, St, i);
  }
  return a;
}, Qa = function(e, t) {
  switch (e) {
    case "⎜":
      return Se("M291 0 H417 V" + t + " H291z");
    case "∣":
      return Se("M145 0 H188 V" + t + " H145z");
    case "∥":
      return Se("M145 0 H188 V" + t + " H145z") + Se("M367 0 H410 V" + t + " H367z");
    case "⎟":
      return Se("M457 0 H583 V" + t + " H457z");
    case "⎢":
      return Se("M319 0 H403 V" + t + " H319z");
    case "⎥":
      return Se("M263 0 H347 V" + t + " H263z");
    case "⎪":
      return Se("M384 0 H504 V" + t + " H384z");
    case "⏐":
      return Se("M312 0 H355 V" + t + " H312z");
    case "‖":
      return Se("M257 0 H300 V" + t + " H257z") + Se("M478 0 H521 V" + t + " H478z");
    default:
      return "";
  }
}, zr = {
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
  leftlinesegment: Se("M40 281 V428 H0 V94 H40 V241 H400000 v40z"),
  leftbracketunder: Se("M0 0 h120 V290 H399995 v120 H0z"),
  leftbracketover: Se("M0 440 h120 V150 H399995 v-120 H0z"),
  leftmapsto: Se("M40 281 V448H0V74H40V241H400000v40z"),
  // tofrom is from glyph U+21C4 in font KaTeX AMS Regular
  leftToFrom: `M0 147h400000v40H0zm0 214c68 40 115.7 95.7 143 167h22c15.3 0 23
-.3 23-1 0-1.3-5.3-13.7-16-37-18-35.3-41.3-69-70-101l-7-8h399905v-40H95l7-8
c28.7-32 52-65.7 70-101 10.7-23.3 16-35.7 16-37 0-.7-7.7-1-23-1h-22C115.7 265.3
 68 321 0 361zm0-174v-40h399900v40zm100 154v40h399900v-40z`,
  longequal: Se("M0 50 h400000 v40H0z m0 194h40000v40H0z"),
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
  rightlinesegment: Se("M399960 241 V94 h40 V428 h-40 V281 H0 v-40z"),
  rightbracketunder: Se("M399995 0 h-120 V290 H0 v120 H400000z"),
  rightbracketover: Se("M399995 440 h-120 V150 H0 v-120 H399995z"),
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
}, es = function(e, t) {
  switch (e) {
    case "lbrack":
      return "M403 1759 V84 H666 V0 H319 V1759 v" + t + ` v1759 v84 h347 v-84
H403z M403 1759 V0 H319 V1759 v` + t + " v1759 v84 h84z";
    case "rbrack":
      return "M347 1759 V0 H0 V84 H263 V1759 v" + t + ` v1759 H0 v84 H347z
M347 1759 V0 H263 V1759 v` + t + " v1759 h84z";
    case "vert":
      return "M145 15 v585 v" + t + ` v585 c2.667,10,9.667,15,21,15
c10,0,16.667,-5,20,-15 v-585 v` + -t + ` v-585 c-2.667,-10,-9.667,-15,-21,-15
c-10,0,-16.667,5,-20,15z M188 15 H145 v585 v` + t + " v585 h43z";
    case "doublevert":
      return "M145 15 v585 v" + t + ` v585 c2.667,10,9.667,15,21,15
c10,0,16.667,-5,20,-15 v-585 v` + -t + ` v-585 c-2.667,-10,-9.667,-15,-21,-15
c-10,0,-16.667,5,-20,15z M188 15 H145 v585 v` + t + ` v585 h43z
M367 15 v585 v` + t + ` v585 c2.667,10,9.667,15,21,15
c10,0,16.667,-5,20,-15 v-585 v` + -t + ` v-585 c-2.667,-10,-9.667,-15,-21,-15
c-10,0,-16.667,5,-20,15z M410 15 H367 v585 v` + t + " v585 h43z";
    case "lfloor":
      return "M319 602 V0 H403 V602 v" + t + ` v1715 h263 v84 H319z
MM319 602 V0 H403 V602 v` + t + " v1715 H319z";
    case "rfloor":
      return "M319 602 V0 H403 V602 v" + t + ` v1799 H0 v-84 H319z
MM319 602 V0 H403 V602 v` + t + " v1715 H319z";
    case "lceil":
      return "M403 1759 V84 H666 V0 H319 V1759 v" + t + ` v602 h84z
M403 1759 V0 H319 V1759 v` + t + " v602 h84z";
    case "rceil":
      return "M347 1759 V0 H0 V84 H263 V1759 v" + t + ` v602 h84z
M347 1759 V0 h-84 V1759 v` + t + " v602 h84z";
    case "lparen":
      return `M863,9c0,-2,-2,-5,-6,-9c0,0,-17,0,-17,0c-12.7,0,-19.3,0.3,-20,1
c-5.3,5.3,-10.3,11,-15,17c-242.7,294.7,-395.3,682,-458,1162c-21.3,163.3,-33.3,349,
-36,557 l0,` + (t + 84) + `c0.2,6,0,26,0,60c2,159.3,10,310.7,24,454c53.3,528,210,
949.7,470,1265c4.7,6,9.7,11.7,15,17c0.7,0.7,7,1,19,1c0,0,18,0,18,0c4,-4,6,-7,6,-9
c0,-2.7,-3.3,-8.7,-10,-18c-135.3,-192.7,-235.5,-414.3,-300.5,-665c-65,-250.7,-102.5,
-544.7,-112.5,-882c-2,-104,-3,-167,-3,-189
l0,-` + (t + 92) + `c0,-162.7,5.7,-314,17,-454c20.7,-272,63.7,-513,129,-723c65.3,
-210,155.3,-396.3,270,-559c6.7,-9.3,10,-15.3,10,-18z`;
    case "rparen":
      return `M76,0c-16.7,0,-25,3,-25,9c0,2,2,6.3,6,13c21.3,28.7,42.3,60.3,
63,95c96.7,156.7,172.8,332.5,228.5,527.5c55.7,195,92.8,416.5,111.5,664.5
c11.3,139.3,17,290.7,17,454c0,28,1.7,43,3.3,45l0,` + (t + 9) + `
c-3,4,-3.3,16.7,-3.3,38c0,162,-5.7,313.7,-17,455c-18.7,248,-55.8,469.3,-111.5,664
c-55.7,194.7,-131.8,370.3,-228.5,527c-20.7,34.7,-41.7,66.3,-63,95c-2,3.3,-4,7,-6,11
c0,7.3,5.7,11,17,11c0,0,11,0,11,0c9.3,0,14.3,-0.3,15,-1c5.3,-5.3,10.3,-11,15,-17
c242.7,-294.7,395.3,-681.7,458,-1161c21.3,-164.7,33.3,-350.7,36,-558
l0,-` + (t + 144) + `c-2,-159.3,-10,-310.7,-24,-454c-53.3,-528,-210,-949.7,
-470,-1265c-4.7,-6,-9.7,-11.7,-15,-17c-0.7,-0.7,-6.7,-1,-18,-1z`;
    default:
      throw new Error("Unknown stretchy delimiter.");
  }
};
function ts(r) {
  return "toText" in r;
}
class Pt {
  // Never used; needed for satisfying interface.
  constructor(e) {
    this.children = void 0, this.classes = void 0, this.height = void 0, this.depth = void 0, this.maxFontSize = void 0, this.style = void 0, this.children = e, this.classes = [], this.height = 0, this.depth = 0, this.maxFontSize = 0, this.style = {};
  }
  hasClass(e) {
    return this.classes.includes(e);
  }
  /** Convert the fragment into a node. */
  toNode() {
    for (var e = document.createDocumentFragment(), t = 0; t < this.children.length; t++)
      e.appendChild(this.children[t].toNode());
    return e;
  }
  /** Convert the fragment into HTML markup. */
  toMarkup() {
    for (var e = "", t = 0; t < this.children.length; t++)
      e += this.children[t].toMarkup();
    return e;
  }
  /**
   * Converts the math node into a string, similar to innerText. Applies to
   * MathDomNode's only.
   */
  toText() {
    return this.children.map((e) => {
      if (ts(e))
        return e.toText();
      throw new Error("Expected MathDomNode with toText, got " + e.constructor.name);
    }).join("");
  }
}
var L0 = {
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
}, rs = {
  ex: !0,
  em: !0,
  mu: !0
}, wi = function(e) {
  return typeof e != "string" && (e = e.unit), e in L0 || e in rs || e === "ex";
}, ve = function(e, t) {
  var i;
  if (e.unit in L0)
    i = L0[e.unit] / t.fontMetrics().ptPerEm / t.sizeMultiplier;
  else if (e.unit === "mu")
    i = t.fontMetrics().cssEmPerMu;
  else {
    var a;
    if (t.style.isTight() ? a = t.havingStyle(t.style.text()) : a = t, e.unit === "ex")
      i = a.fontMetrics().xHeight;
    else if (e.unit === "em")
      i = a.fontMetrics().quad;
    else
      throw new I("Invalid unit: '" + e.unit + "'");
    a !== t && (i *= a.sizeMultiplier / t.sizeMultiplier);
  }
  return Math.min(e.number * i, t.maxSize);
}, L = function(e) {
  return +e.toFixed(4) + "em";
}, ot = function(e) {
  return e.filter((t) => t).join(" ");
}, ir = function(e) {
  var t = "";
  for (var i of Object.keys(e)) {
    var a = e[i];
    a !== void 0 && (t += $a(i) + ":" + a + ";");
  }
  return t;
}, xi = function(e, t, i) {
  if (this.classes = e || [], this.attributes = {}, this.height = 0, this.depth = 0, this.maxFontSize = 0, this.style = i || {}, t) {
    t.style.isTight() && this.classes.push("mtight");
    var a = t.getColor();
    a && (this.style.color = a);
  }
}, ki = function(e) {
  var t = document.createElement(e);
  t.className = ot(this.classes), Object.assign(t.style, this.style);
  for (var i of Object.keys(this.attributes))
    t.setAttribute(i, this.attributes[i]);
  for (var a = 0; a < this.children.length; a++)
    t.appendChild(this.children[a].toNode());
  return t;
}, is = /[\s"'>/=\x00-\x1f]/, Si = function(e) {
  var t = "<" + e;
  this.classes.length && (t += ' class="' + Ae(ot(this.classes)) + '"');
  var i = ir(this.style);
  i && (t += ' style="' + Ae(i) + '"');
  for (var a of Object.keys(this.attributes)) {
    if (is.test(a))
      throw new I("Invalid attribute name '" + a + "'");
    t += " " + a + '="' + Ae(this.attributes[a]) + '"';
  }
  t += ">";
  for (var s = 0; s < this.children.length; s++)
    t += this.children[s].toMarkup();
  return t += "</" + e + ">", t;
};
class zt {
  constructor(e, t, i, a) {
    this.children = void 0, this.attributes = void 0, this.classes = void 0, this.height = void 0, this.depth = void 0, this.width = void 0, this.maxFontSize = void 0, this.style = void 0, this.italic = void 0, xi.call(this, e, i, a), this.children = t || [];
  }
  /**
   * Sets an arbitrary attribute on the span. Warning: use this wisely. Not
   * all browsers support attributes the same, and having too many custom
   * attributes is probably bad.
   */
  setAttribute(e, t) {
    this.attributes[e] = t;
  }
  hasClass(e) {
    return this.classes.includes(e);
  }
  toNode() {
    return ki.call(this, "span");
  }
  toMarkup() {
    return Si.call(this, "span");
  }
}
class i0 {
  constructor(e, t, i, a) {
    this.children = void 0, this.attributes = void 0, this.classes = void 0, this.height = void 0, this.depth = void 0, this.maxFontSize = void 0, this.style = void 0, xi.call(this, t, a), this.children = i || [], this.setAttribute("href", e);
  }
  setAttribute(e, t) {
    this.attributes[e] = t;
  }
  hasClass(e) {
    return this.classes.includes(e);
  }
  toNode() {
    return ki.call(this, "a");
  }
  toMarkup() {
    return Si.call(this, "a");
  }
}
class as {
  constructor(e, t, i) {
    this.src = void 0, this.alt = void 0, this.classes = void 0, this.height = void 0, this.depth = void 0, this.maxFontSize = void 0, this.style = void 0, this.alt = t, this.src = e, this.classes = ["mord"], this.height = 0, this.depth = 0, this.maxFontSize = 0, this.style = i;
  }
  hasClass(e) {
    return this.classes.includes(e);
  }
  toNode() {
    var e = document.createElement("img");
    return e.src = this.src, e.alt = this.alt, e.className = "mord", Object.assign(e.style, this.style), e;
  }
  toMarkup() {
    var e = '<img src="' + Ae(this.src) + '"' + (' alt="' + Ae(this.alt) + '"'), t = ir(this.style);
    return t && (e += ' style="' + Ae(t) + '"'), e += "'/>", e;
  }
}
var ss = {
  î: "ı̂",
  ï: "ı̈",
  í: "ı́",
  // 'ī': '\u0131\u0304', // enable when we add Extended Latin
  ì: "ı̀"
};
class De {
  constructor(e, t, i, a, s, n, o, h) {
    this.text = void 0, this.height = void 0, this.depth = void 0, this.italic = void 0, this.skew = void 0, this.width = void 0, this.maxFontSize = void 0, this.classes = void 0, this.style = void 0, this.text = e, this.height = t || 0, this.depth = i || 0, this.italic = a || 0, this.skew = s || 0, this.width = n || 0, this.classes = o || [], this.style = h || {}, this.maxFontSize = 0;
    var u = Ya(this.text.charCodeAt(0));
    u && this.classes.push(u + "_fallback"), /[îïíì]/.test(this.text) && (this.text = ss[this.text]);
  }
  hasClass(e) {
    return this.classes.includes(e);
  }
  /**
   * Creates a text node or span from a symbol node. Note that a span is only
   * created if it is needed.
   */
  toNode() {
    var e = document.createTextNode(this.text), t = null;
    return this.italic > 0 && (t = document.createElement("span"), t.style.marginRight = L(this.italic)), this.classes.length > 0 && (t = t || document.createElement("span"), t.className = ot(this.classes)), Object.keys(this.style).length > 0 && (t = t || document.createElement("span"), Object.assign(t.style, this.style)), t ? (t.appendChild(e), t) : e;
  }
  /**
   * Creates markup for a symbol node.
   */
  toMarkup() {
    var e = !1, t = "<span";
    this.classes.length && (e = !0, t += ' class="', t += Ae(ot(this.classes)), t += '"');
    var i = "";
    this.italic > 0 && (i += "margin-right:" + L(this.italic) + ";"), i += ir(this.style), i && (e = !0, t += ' style="' + Ae(i) + '"');
    var a = Ae(this.text);
    return e ? (t += ">", t += a, t += "</span>", t) : a;
  }
}
class Je {
  constructor(e, t) {
    this.children = void 0, this.attributes = void 0, this.children = e || [], this.attributes = t || {};
  }
  toNode() {
    var e = "http://www.w3.org/2000/svg", t = document.createElementNS(e, "svg");
    for (var i of Object.keys(this.attributes))
      t.setAttribute(i, this.attributes[i]);
    for (var a = 0; a < this.children.length; a++)
      t.appendChild(this.children[a].toNode());
    return t;
  }
  toMarkup() {
    var e = '<svg xmlns="http://www.w3.org/2000/svg"';
    for (var t of Object.keys(this.attributes))
      e += " " + t + '="' + Ae(this.attributes[t]) + '"';
    e += ">";
    for (var i = 0; i < this.children.length; i++)
      e += this.children[i].toMarkup();
    return e += "</svg>", e;
  }
}
class lt {
  constructor(e, t) {
    this.pathName = void 0, this.alternate = void 0, this.pathName = e, this.alternate = t;
  }
  toNode() {
    var e = "http://www.w3.org/2000/svg", t = document.createElementNS(e, "path");
    return this.alternate ? t.setAttribute("d", this.alternate) : t.setAttribute("d", zr[this.pathName]), t;
  }
  toMarkup() {
    return this.alternate ? '<path d="' + Ae(this.alternate) + '"/>' : '<path d="' + Ae(zr[this.pathName]) + '"/>';
  }
}
class N0 {
  constructor(e) {
    this.attributes = void 0, this.attributes = e || {};
  }
  toNode() {
    var e = "http://www.w3.org/2000/svg", t = document.createElementNS(e, "line");
    for (var i of Object.keys(this.attributes))
      t.setAttribute(i, this.attributes[i]);
    return t;
  }
  toMarkup() {
    var e = "<line";
    for (var t of Object.keys(this.attributes))
      e += " " + t + '="' + Ae(this.attributes[t]) + '"';
    return e += "/>", e;
  }
}
function ns(r) {
  if (r instanceof De)
    return r;
  throw new Error("Expected symbolNode but got " + String(r) + ".");
}
function os(r) {
  if (r instanceof zt)
    return r;
  throw new Error("Expected span<HtmlDomNode> but got " + String(r) + ".");
}
var ls = (r) => r instanceof zt || r instanceof i0 || r instanceof Pt, Xe = {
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
}, v0 = {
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
}, $r = {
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
function hs(r, e) {
  Xe[r] = e;
}
function ar(r, e, t) {
  if (!Xe[e])
    throw new Error("Font metrics not found for font: " + e + ".");
  var i = r.charCodeAt(0), a = Xe[e][i];
  if (!a && r[0] in $r && (i = $r[r[0]].charCodeAt(0), a = Xe[e][i]), !a && t === "text" && bi(i) && (a = Xe[e][77]), a)
    return {
      depth: a[0],
      height: a[1],
      italic: a[2],
      skew: a[3],
      width: a[4]
    };
}
var y0 = {};
function cs(r) {
  var e;
  if (r >= 5 ? e = 0 : r >= 3 ? e = 1 : e = 2, !y0[e]) {
    var t = y0[e] = {
      cssEmPerMu: v0.quad[e] / 18
    };
    for (var i of Object.keys(v0))
      t[i] = v0[i][e];
  }
  return y0[e];
}
var me = {
  math: {},
  text: {}
};
function l(r, e, t, i, a, s) {
  me[r][a] = {
    font: e,
    group: t,
    replace: i
  }, s && i && (me[r][i] = me[r][a]);
}
var c = "math", R = "text", p = "main", k = "ams", fe = "accent-token", O = "bin", Re = "close", $t = "inner", W = "mathord", ke = "op-token", Le = "open", Ot = "punct", S = "rel", tt = "spacing", M = "textord";
l(c, p, S, "≡", "\\equiv", !0);
l(c, p, S, "≺", "\\prec", !0);
l(c, p, S, "≻", "\\succ", !0);
l(c, p, S, "∼", "\\sim", !0);
l(c, p, S, "⊥", "\\perp");
l(c, p, S, "⪯", "\\preceq", !0);
l(c, p, S, "⪰", "\\succeq", !0);
l(c, p, S, "≃", "\\simeq", !0);
l(c, p, S, "∣", "\\mid", !0);
l(c, p, S, "≪", "\\ll", !0);
l(c, p, S, "≫", "\\gg", !0);
l(c, p, S, "≍", "\\asymp", !0);
l(c, p, S, "∥", "\\parallel");
l(c, p, S, "⋈", "\\bowtie", !0);
l(c, p, S, "⌣", "\\smile", !0);
l(c, p, S, "⊑", "\\sqsubseteq", !0);
l(c, p, S, "⊒", "\\sqsupseteq", !0);
l(c, p, S, "≐", "\\doteq", !0);
l(c, p, S, "⌢", "\\frown", !0);
l(c, p, S, "∋", "\\ni", !0);
l(c, p, S, "∝", "\\propto", !0);
l(c, p, S, "⊢", "\\vdash", !0);
l(c, p, S, "⊣", "\\dashv", !0);
l(c, p, S, "∋", "\\owns");
l(c, p, Ot, ".", "\\ldotp");
l(c, p, Ot, "⋅", "\\cdotp");
l(c, p, Ot, "⋅", "·");
l(R, p, M, "⋅", "·");
l(c, p, M, "#", "\\#");
l(R, p, M, "#", "\\#");
l(c, p, M, "&", "\\&");
l(R, p, M, "&", "\\&");
l(c, p, M, "ℵ", "\\aleph", !0);
l(c, p, M, "∀", "\\forall", !0);
l(c, p, M, "ℏ", "\\hbar", !0);
l(c, p, M, "∃", "\\exists", !0);
l(c, p, M, "∇", "\\nabla", !0);
l(c, p, M, "♭", "\\flat", !0);
l(c, p, M, "ℓ", "\\ell", !0);
l(c, p, M, "♮", "\\natural", !0);
l(c, p, M, "♣", "\\clubsuit", !0);
l(c, p, M, "℘", "\\wp", !0);
l(c, p, M, "♯", "\\sharp", !0);
l(c, p, M, "♢", "\\diamondsuit", !0);
l(c, p, M, "ℜ", "\\Re", !0);
l(c, p, M, "♡", "\\heartsuit", !0);
l(c, p, M, "ℑ", "\\Im", !0);
l(c, p, M, "♠", "\\spadesuit", !0);
l(c, p, M, "§", "\\S", !0);
l(R, p, M, "§", "\\S");
l(c, p, M, "¶", "\\P", !0);
l(R, p, M, "¶", "\\P");
l(c, p, M, "†", "\\dag");
l(R, p, M, "†", "\\dag");
l(R, p, M, "†", "\\textdagger");
l(c, p, M, "‡", "\\ddag");
l(R, p, M, "‡", "\\ddag");
l(R, p, M, "‡", "\\textdaggerdbl");
l(c, p, Re, "⎱", "\\rmoustache", !0);
l(c, p, Le, "⎰", "\\lmoustache", !0);
l(c, p, Re, "⟯", "\\rgroup", !0);
l(c, p, Le, "⟮", "\\lgroup", !0);
l(c, p, O, "∓", "\\mp", !0);
l(c, p, O, "⊖", "\\ominus", !0);
l(c, p, O, "⊎", "\\uplus", !0);
l(c, p, O, "⊓", "\\sqcap", !0);
l(c, p, O, "∗", "\\ast");
l(c, p, O, "⊔", "\\sqcup", !0);
l(c, p, O, "◯", "\\bigcirc", !0);
l(c, p, O, "∙", "\\bullet", !0);
l(c, p, O, "‡", "\\ddagger");
l(c, p, O, "≀", "\\wr", !0);
l(c, p, O, "⨿", "\\amalg");
l(c, p, O, "&", "\\And");
l(c, p, S, "⟵", "\\longleftarrow", !0);
l(c, p, S, "⇐", "\\Leftarrow", !0);
l(c, p, S, "⟸", "\\Longleftarrow", !0);
l(c, p, S, "⟶", "\\longrightarrow", !0);
l(c, p, S, "⇒", "\\Rightarrow", !0);
l(c, p, S, "⟹", "\\Longrightarrow", !0);
l(c, p, S, "↔", "\\leftrightarrow", !0);
l(c, p, S, "⟷", "\\longleftrightarrow", !0);
l(c, p, S, "⇔", "\\Leftrightarrow", !0);
l(c, p, S, "⟺", "\\Longleftrightarrow", !0);
l(c, p, S, "↦", "\\mapsto", !0);
l(c, p, S, "⟼", "\\longmapsto", !0);
l(c, p, S, "↗", "\\nearrow", !0);
l(c, p, S, "↩", "\\hookleftarrow", !0);
l(c, p, S, "↪", "\\hookrightarrow", !0);
l(c, p, S, "↘", "\\searrow", !0);
l(c, p, S, "↼", "\\leftharpoonup", !0);
l(c, p, S, "⇀", "\\rightharpoonup", !0);
l(c, p, S, "↙", "\\swarrow", !0);
l(c, p, S, "↽", "\\leftharpoondown", !0);
l(c, p, S, "⇁", "\\rightharpoondown", !0);
l(c, p, S, "↖", "\\nwarrow", !0);
l(c, p, S, "⇌", "\\rightleftharpoons", !0);
l(c, k, S, "≮", "\\nless", !0);
l(c, k, S, "", "\\@nleqslant");
l(c, k, S, "", "\\@nleqq");
l(c, k, S, "⪇", "\\lneq", !0);
l(c, k, S, "≨", "\\lneqq", !0);
l(c, k, S, "", "\\@lvertneqq");
l(c, k, S, "⋦", "\\lnsim", !0);
l(c, k, S, "⪉", "\\lnapprox", !0);
l(c, k, S, "⊀", "\\nprec", !0);
l(c, k, S, "⋠", "\\npreceq", !0);
l(c, k, S, "⋨", "\\precnsim", !0);
l(c, k, S, "⪹", "\\precnapprox", !0);
l(c, k, S, "≁", "\\nsim", !0);
l(c, k, S, "", "\\@nshortmid");
l(c, k, S, "∤", "\\nmid", !0);
l(c, k, S, "⊬", "\\nvdash", !0);
l(c, k, S, "⊭", "\\nvDash", !0);
l(c, k, S, "⋪", "\\ntriangleleft");
l(c, k, S, "⋬", "\\ntrianglelefteq", !0);
l(c, k, S, "⊊", "\\subsetneq", !0);
l(c, k, S, "", "\\@varsubsetneq");
l(c, k, S, "⫋", "\\subsetneqq", !0);
l(c, k, S, "", "\\@varsubsetneqq");
l(c, k, S, "≯", "\\ngtr", !0);
l(c, k, S, "", "\\@ngeqslant");
l(c, k, S, "", "\\@ngeqq");
l(c, k, S, "⪈", "\\gneq", !0);
l(c, k, S, "≩", "\\gneqq", !0);
l(c, k, S, "", "\\@gvertneqq");
l(c, k, S, "⋧", "\\gnsim", !0);
l(c, k, S, "⪊", "\\gnapprox", !0);
l(c, k, S, "⊁", "\\nsucc", !0);
l(c, k, S, "⋡", "\\nsucceq", !0);
l(c, k, S, "⋩", "\\succnsim", !0);
l(c, k, S, "⪺", "\\succnapprox", !0);
l(c, k, S, "≆", "\\ncong", !0);
l(c, k, S, "", "\\@nshortparallel");
l(c, k, S, "∦", "\\nparallel", !0);
l(c, k, S, "⊯", "\\nVDash", !0);
l(c, k, S, "⋫", "\\ntriangleright");
l(c, k, S, "⋭", "\\ntrianglerighteq", !0);
l(c, k, S, "", "\\@nsupseteqq");
l(c, k, S, "⊋", "\\supsetneq", !0);
l(c, k, S, "", "\\@varsupsetneq");
l(c, k, S, "⫌", "\\supsetneqq", !0);
l(c, k, S, "", "\\@varsupsetneqq");
l(c, k, S, "⊮", "\\nVdash", !0);
l(c, k, S, "⪵", "\\precneqq", !0);
l(c, k, S, "⪶", "\\succneqq", !0);
l(c, k, S, "", "\\@nsubseteqq");
l(c, k, O, "⊴", "\\unlhd");
l(c, k, O, "⊵", "\\unrhd");
l(c, k, S, "↚", "\\nleftarrow", !0);
l(c, k, S, "↛", "\\nrightarrow", !0);
l(c, k, S, "⇍", "\\nLeftarrow", !0);
l(c, k, S, "⇏", "\\nRightarrow", !0);
l(c, k, S, "↮", "\\nleftrightarrow", !0);
l(c, k, S, "⇎", "\\nLeftrightarrow", !0);
l(c, k, S, "△", "\\vartriangle");
l(c, k, M, "ℏ", "\\hslash");
l(c, k, M, "▽", "\\triangledown");
l(c, k, M, "◊", "\\lozenge");
l(c, k, M, "Ⓢ", "\\circledS");
l(c, k, M, "®", "\\circledR");
l(R, k, M, "®", "\\circledR");
l(c, k, M, "∡", "\\measuredangle", !0);
l(c, k, M, "∄", "\\nexists");
l(c, k, M, "℧", "\\mho");
l(c, k, M, "Ⅎ", "\\Finv", !0);
l(c, k, M, "⅁", "\\Game", !0);
l(c, k, M, "‵", "\\backprime");
l(c, k, M, "▲", "\\blacktriangle");
l(c, k, M, "▼", "\\blacktriangledown");
l(c, k, M, "■", "\\blacksquare");
l(c, k, M, "⧫", "\\blacklozenge");
l(c, k, M, "★", "\\bigstar");
l(c, k, M, "∢", "\\sphericalangle", !0);
l(c, k, M, "∁", "\\complement", !0);
l(c, k, M, "ð", "\\eth", !0);
l(R, p, M, "ð", "ð");
l(c, k, M, "╱", "\\diagup");
l(c, k, M, "╲", "\\diagdown");
l(c, k, M, "□", "\\square");
l(c, k, M, "□", "\\Box");
l(c, k, M, "◊", "\\Diamond");
l(c, k, M, "¥", "\\yen", !0);
l(R, k, M, "¥", "\\yen", !0);
l(c, k, M, "✓", "\\checkmark", !0);
l(R, k, M, "✓", "\\checkmark");
l(c, k, M, "ℶ", "\\beth", !0);
l(c, k, M, "ℸ", "\\daleth", !0);
l(c, k, M, "ℷ", "\\gimel", !0);
l(c, k, M, "ϝ", "\\digamma", !0);
l(c, k, M, "ϰ", "\\varkappa");
l(c, k, Le, "┌", "\\@ulcorner", !0);
l(c, k, Re, "┐", "\\@urcorner", !0);
l(c, k, Le, "└", "\\@llcorner", !0);
l(c, k, Re, "┘", "\\@lrcorner", !0);
l(c, k, S, "≦", "\\leqq", !0);
l(c, k, S, "⩽", "\\leqslant", !0);
l(c, k, S, "⪕", "\\eqslantless", !0);
l(c, k, S, "≲", "\\lesssim", !0);
l(c, k, S, "⪅", "\\lessapprox", !0);
l(c, k, S, "≊", "\\approxeq", !0);
l(c, k, O, "⋖", "\\lessdot");
l(c, k, S, "⋘", "\\lll", !0);
l(c, k, S, "≶", "\\lessgtr", !0);
l(c, k, S, "⋚", "\\lesseqgtr", !0);
l(c, k, S, "⪋", "\\lesseqqgtr", !0);
l(c, k, S, "≑", "\\doteqdot");
l(c, k, S, "≓", "\\risingdotseq", !0);
l(c, k, S, "≒", "\\fallingdotseq", !0);
l(c, k, S, "∽", "\\backsim", !0);
l(c, k, S, "⋍", "\\backsimeq", !0);
l(c, k, S, "⫅", "\\subseteqq", !0);
l(c, k, S, "⋐", "\\Subset", !0);
l(c, k, S, "⊏", "\\sqsubset", !0);
l(c, k, S, "≼", "\\preccurlyeq", !0);
l(c, k, S, "⋞", "\\curlyeqprec", !0);
l(c, k, S, "≾", "\\precsim", !0);
l(c, k, S, "⪷", "\\precapprox", !0);
l(c, k, S, "⊲", "\\vartriangleleft");
l(c, k, S, "⊴", "\\trianglelefteq");
l(c, k, S, "⊨", "\\vDash", !0);
l(c, k, S, "⊪", "\\Vvdash", !0);
l(c, k, S, "⌣", "\\smallsmile");
l(c, k, S, "⌢", "\\smallfrown");
l(c, k, S, "≏", "\\bumpeq", !0);
l(c, k, S, "≎", "\\Bumpeq", !0);
l(c, k, S, "≧", "\\geqq", !0);
l(c, k, S, "⩾", "\\geqslant", !0);
l(c, k, S, "⪖", "\\eqslantgtr", !0);
l(c, k, S, "≳", "\\gtrsim", !0);
l(c, k, S, "⪆", "\\gtrapprox", !0);
l(c, k, O, "⋗", "\\gtrdot");
l(c, k, S, "⋙", "\\ggg", !0);
l(c, k, S, "≷", "\\gtrless", !0);
l(c, k, S, "⋛", "\\gtreqless", !0);
l(c, k, S, "⪌", "\\gtreqqless", !0);
l(c, k, S, "≖", "\\eqcirc", !0);
l(c, k, S, "≗", "\\circeq", !0);
l(c, k, S, "≜", "\\triangleq", !0);
l(c, k, S, "∼", "\\thicksim");
l(c, k, S, "≈", "\\thickapprox");
l(c, k, S, "⫆", "\\supseteqq", !0);
l(c, k, S, "⋑", "\\Supset", !0);
l(c, k, S, "⊐", "\\sqsupset", !0);
l(c, k, S, "≽", "\\succcurlyeq", !0);
l(c, k, S, "⋟", "\\curlyeqsucc", !0);
l(c, k, S, "≿", "\\succsim", !0);
l(c, k, S, "⪸", "\\succapprox", !0);
l(c, k, S, "⊳", "\\vartriangleright");
l(c, k, S, "⊵", "\\trianglerighteq");
l(c, k, S, "⊩", "\\Vdash", !0);
l(c, k, S, "∣", "\\shortmid");
l(c, k, S, "∥", "\\shortparallel");
l(c, k, S, "≬", "\\between", !0);
l(c, k, S, "⋔", "\\pitchfork", !0);
l(c, k, S, "∝", "\\varpropto");
l(c, k, S, "◀", "\\blacktriangleleft");
l(c, k, S, "∴", "\\therefore", !0);
l(c, k, S, "∍", "\\backepsilon");
l(c, k, S, "▶", "\\blacktriangleright");
l(c, k, S, "∵", "\\because", !0);
l(c, k, S, "⋘", "\\llless");
l(c, k, S, "⋙", "\\gggtr");
l(c, k, O, "⊲", "\\lhd");
l(c, k, O, "⊳", "\\rhd");
l(c, k, S, "≂", "\\eqsim", !0);
l(c, p, S, "⋈", "\\Join");
l(c, k, S, "≑", "\\Doteq", !0);
l(c, k, O, "∔", "\\dotplus", !0);
l(c, k, O, "∖", "\\smallsetminus");
l(c, k, O, "⋒", "\\Cap", !0);
l(c, k, O, "⋓", "\\Cup", !0);
l(c, k, O, "⩞", "\\doublebarwedge", !0);
l(c, k, O, "⊟", "\\boxminus", !0);
l(c, k, O, "⊞", "\\boxplus", !0);
l(c, k, O, "⋇", "\\divideontimes", !0);
l(c, k, O, "⋉", "\\ltimes", !0);
l(c, k, O, "⋊", "\\rtimes", !0);
l(c, k, O, "⋋", "\\leftthreetimes", !0);
l(c, k, O, "⋌", "\\rightthreetimes", !0);
l(c, k, O, "⋏", "\\curlywedge", !0);
l(c, k, O, "⋎", "\\curlyvee", !0);
l(c, k, O, "⊝", "\\circleddash", !0);
l(c, k, O, "⊛", "\\circledast", !0);
l(c, k, O, "⋅", "\\centerdot");
l(c, k, O, "⊺", "\\intercal", !0);
l(c, k, O, "⋒", "\\doublecap");
l(c, k, O, "⋓", "\\doublecup");
l(c, k, O, "⊠", "\\boxtimes", !0);
l(c, k, S, "⇢", "\\dashrightarrow", !0);
l(c, k, S, "⇠", "\\dashleftarrow", !0);
l(c, k, S, "⇇", "\\leftleftarrows", !0);
l(c, k, S, "⇆", "\\leftrightarrows", !0);
l(c, k, S, "⇚", "\\Lleftarrow", !0);
l(c, k, S, "↞", "\\twoheadleftarrow", !0);
l(c, k, S, "↢", "\\leftarrowtail", !0);
l(c, k, S, "↫", "\\looparrowleft", !0);
l(c, k, S, "⇋", "\\leftrightharpoons", !0);
l(c, k, S, "↶", "\\curvearrowleft", !0);
l(c, k, S, "↺", "\\circlearrowleft", !0);
l(c, k, S, "↰", "\\Lsh", !0);
l(c, k, S, "⇈", "\\upuparrows", !0);
l(c, k, S, "↿", "\\upharpoonleft", !0);
l(c, k, S, "⇃", "\\downharpoonleft", !0);
l(c, p, S, "⊶", "\\origof", !0);
l(c, p, S, "⊷", "\\imageof", !0);
l(c, k, S, "⊸", "\\multimap", !0);
l(c, k, S, "↭", "\\leftrightsquigarrow", !0);
l(c, k, S, "⇉", "\\rightrightarrows", !0);
l(c, k, S, "⇄", "\\rightleftarrows", !0);
l(c, k, S, "↠", "\\twoheadrightarrow", !0);
l(c, k, S, "↣", "\\rightarrowtail", !0);
l(c, k, S, "↬", "\\looparrowright", !0);
l(c, k, S, "↷", "\\curvearrowright", !0);
l(c, k, S, "↻", "\\circlearrowright", !0);
l(c, k, S, "↱", "\\Rsh", !0);
l(c, k, S, "⇊", "\\downdownarrows", !0);
l(c, k, S, "↾", "\\upharpoonright", !0);
l(c, k, S, "⇂", "\\downharpoonright", !0);
l(c, k, S, "⇝", "\\rightsquigarrow", !0);
l(c, k, S, "⇝", "\\leadsto");
l(c, k, S, "⇛", "\\Rrightarrow", !0);
l(c, k, S, "↾", "\\restriction");
l(c, p, M, "‘", "`");
l(c, p, M, "$", "\\$");
l(R, p, M, "$", "\\$");
l(R, p, M, "$", "\\textdollar");
l(c, p, M, "%", "\\%");
l(R, p, M, "%", "\\%");
l(c, p, M, "_", "\\_");
l(R, p, M, "_", "\\_");
l(R, p, M, "_", "\\textunderscore");
l(c, p, M, "∠", "\\angle", !0);
l(c, p, M, "∞", "\\infty", !0);
l(c, p, M, "′", "\\prime");
l(c, p, M, "△", "\\triangle");
l(c, p, M, "Γ", "\\Gamma", !0);
l(c, p, M, "Δ", "\\Delta", !0);
l(c, p, M, "Θ", "\\Theta", !0);
l(c, p, M, "Λ", "\\Lambda", !0);
l(c, p, M, "Ξ", "\\Xi", !0);
l(c, p, M, "Π", "\\Pi", !0);
l(c, p, M, "Σ", "\\Sigma", !0);
l(c, p, M, "Υ", "\\Upsilon", !0);
l(c, p, M, "Φ", "\\Phi", !0);
l(c, p, M, "Ψ", "\\Psi", !0);
l(c, p, M, "Ω", "\\Omega", !0);
l(c, p, M, "A", "Α");
l(c, p, M, "B", "Β");
l(c, p, M, "E", "Ε");
l(c, p, M, "Z", "Ζ");
l(c, p, M, "H", "Η");
l(c, p, M, "I", "Ι");
l(c, p, M, "K", "Κ");
l(c, p, M, "M", "Μ");
l(c, p, M, "N", "Ν");
l(c, p, M, "O", "Ο");
l(c, p, M, "P", "Ρ");
l(c, p, M, "T", "Τ");
l(c, p, M, "X", "Χ");
l(c, p, M, "¬", "\\neg", !0);
l(c, p, M, "¬", "\\lnot");
l(c, p, M, "⊤", "\\top");
l(c, p, M, "⊥", "\\bot");
l(c, p, M, "∅", "\\emptyset");
l(c, k, M, "∅", "\\varnothing");
l(c, p, W, "α", "\\alpha", !0);
l(c, p, W, "β", "\\beta", !0);
l(c, p, W, "γ", "\\gamma", !0);
l(c, p, W, "δ", "\\delta", !0);
l(c, p, W, "ϵ", "\\epsilon", !0);
l(c, p, W, "ζ", "\\zeta", !0);
l(c, p, W, "η", "\\eta", !0);
l(c, p, W, "θ", "\\theta", !0);
l(c, p, W, "ι", "\\iota", !0);
l(c, p, W, "κ", "\\kappa", !0);
l(c, p, W, "λ", "\\lambda", !0);
l(c, p, W, "μ", "\\mu", !0);
l(c, p, W, "ν", "\\nu", !0);
l(c, p, W, "ξ", "\\xi", !0);
l(c, p, W, "ο", "\\omicron", !0);
l(c, p, W, "π", "\\pi", !0);
l(c, p, W, "ρ", "\\rho", !0);
l(c, p, W, "σ", "\\sigma", !0);
l(c, p, W, "τ", "\\tau", !0);
l(c, p, W, "υ", "\\upsilon", !0);
l(c, p, W, "ϕ", "\\phi", !0);
l(c, p, W, "χ", "\\chi", !0);
l(c, p, W, "ψ", "\\psi", !0);
l(c, p, W, "ω", "\\omega", !0);
l(c, p, W, "ε", "\\varepsilon", !0);
l(c, p, W, "ϑ", "\\vartheta", !0);
l(c, p, W, "ϖ", "\\varpi", !0);
l(c, p, W, "ϱ", "\\varrho", !0);
l(c, p, W, "ς", "\\varsigma", !0);
l(c, p, W, "φ", "\\varphi", !0);
l(c, p, O, "∗", "*", !0);
l(c, p, O, "+", "+");
l(c, p, O, "−", "-", !0);
l(c, p, O, "⋅", "\\cdot", !0);
l(c, p, O, "∘", "\\circ", !0);
l(c, p, O, "÷", "\\div", !0);
l(c, p, O, "±", "\\pm", !0);
l(c, p, O, "×", "\\times", !0);
l(c, p, O, "∩", "\\cap", !0);
l(c, p, O, "∪", "\\cup", !0);
l(c, p, O, "∖", "\\setminus", !0);
l(c, p, O, "∧", "\\land");
l(c, p, O, "∨", "\\lor");
l(c, p, O, "∧", "\\wedge", !0);
l(c, p, O, "∨", "\\vee", !0);
l(c, p, M, "√", "\\surd");
l(c, p, Le, "⟨", "\\langle", !0);
l(c, p, Le, "∣", "\\lvert");
l(c, p, Le, "∥", "\\lVert");
l(c, p, Re, "?", "?");
l(c, p, Re, "!", "!");
l(c, p, Re, "⟩", "\\rangle", !0);
l(c, p, Re, "∣", "\\rvert");
l(c, p, Re, "∥", "\\rVert");
l(c, p, S, "=", "=");
l(c, p, S, ":", ":");
l(c, p, S, "≈", "\\approx", !0);
l(c, p, S, "≅", "\\cong", !0);
l(c, p, S, "≥", "\\ge");
l(c, p, S, "≥", "\\geq", !0);
l(c, p, S, "←", "\\gets");
l(c, p, S, ">", "\\gt", !0);
l(c, p, S, "∈", "\\in", !0);
l(c, p, S, "", "\\@not");
l(c, p, S, "⊂", "\\subset", !0);
l(c, p, S, "⊃", "\\supset", !0);
l(c, p, S, "⊆", "\\subseteq", !0);
l(c, p, S, "⊇", "\\supseteq", !0);
l(c, k, S, "⊈", "\\nsubseteq", !0);
l(c, k, S, "⊉", "\\nsupseteq", !0);
l(c, p, S, "⊨", "\\models");
l(c, p, S, "←", "\\leftarrow", !0);
l(c, p, S, "≤", "\\le");
l(c, p, S, "≤", "\\leq", !0);
l(c, p, S, "<", "\\lt", !0);
l(c, p, S, "→", "\\rightarrow", !0);
l(c, p, S, "→", "\\to");
l(c, k, S, "≱", "\\ngeq", !0);
l(c, k, S, "≰", "\\nleq", !0);
l(c, p, tt, " ", "\\ ");
l(c, p, tt, " ", "\\space");
l(c, p, tt, " ", "\\nobreakspace");
l(R, p, tt, " ", "\\ ");
l(R, p, tt, " ", " ");
l(R, p, tt, " ", "\\space");
l(R, p, tt, " ", "\\nobreakspace");
l(c, p, tt, "", "\\nobreak");
l(c, p, tt, "", "\\allowbreak");
l(c, p, Ot, ",", ",");
l(c, p, Ot, ";", ";");
l(c, k, O, "⊼", "\\barwedge", !0);
l(c, k, O, "⊻", "\\veebar", !0);
l(c, p, O, "⊙", "\\odot", !0);
l(c, p, O, "⊕", "\\oplus", !0);
l(c, p, O, "⊗", "\\otimes", !0);
l(c, p, M, "∂", "\\partial", !0);
l(c, p, O, "⊘", "\\oslash", !0);
l(c, k, O, "⊚", "\\circledcirc", !0);
l(c, k, O, "⊡", "\\boxdot", !0);
l(c, p, O, "△", "\\bigtriangleup");
l(c, p, O, "▽", "\\bigtriangledown");
l(c, p, O, "†", "\\dagger");
l(c, p, O, "⋄", "\\diamond");
l(c, p, O, "⋆", "\\star");
l(c, p, O, "◃", "\\triangleleft");
l(c, p, O, "▹", "\\triangleright");
l(c, p, Le, "{", "\\{");
l(R, p, M, "{", "\\{");
l(R, p, M, "{", "\\textbraceleft");
l(c, p, Re, "}", "\\}");
l(R, p, M, "}", "\\}");
l(R, p, M, "}", "\\textbraceright");
l(c, p, Le, "{", "\\lbrace");
l(c, p, Re, "}", "\\rbrace");
l(c, p, Le, "[", "\\lbrack", !0);
l(R, p, M, "[", "\\lbrack", !0);
l(c, p, Re, "]", "\\rbrack", !0);
l(R, p, M, "]", "\\rbrack", !0);
l(c, p, Le, "(", "\\lparen", !0);
l(c, p, Re, ")", "\\rparen", !0);
l(R, p, M, "<", "\\textless", !0);
l(R, p, M, ">", "\\textgreater", !0);
l(c, p, Le, "⌊", "\\lfloor", !0);
l(c, p, Re, "⌋", "\\rfloor", !0);
l(c, p, Le, "⌈", "\\lceil", !0);
l(c, p, Re, "⌉", "\\rceil", !0);
l(c, p, M, "\\", "\\backslash");
l(c, p, M, "∣", "|");
l(c, p, M, "∣", "\\vert");
l(R, p, M, "|", "\\textbar", !0);
l(c, p, M, "∥", "\\|");
l(c, p, M, "∥", "\\Vert");
l(R, p, M, "∥", "\\textbardbl");
l(R, p, M, "~", "\\textasciitilde");
l(R, p, M, "\\", "\\textbackslash");
l(R, p, M, "^", "\\textasciicircum");
l(c, p, S, "↑", "\\uparrow", !0);
l(c, p, S, "⇑", "\\Uparrow", !0);
l(c, p, S, "↓", "\\downarrow", !0);
l(c, p, S, "⇓", "\\Downarrow", !0);
l(c, p, S, "↕", "\\updownarrow", !0);
l(c, p, S, "⇕", "\\Updownarrow", !0);
l(c, p, ke, "∐", "\\coprod");
l(c, p, ke, "⋁", "\\bigvee");
l(c, p, ke, "⋀", "\\bigwedge");
l(c, p, ke, "⨄", "\\biguplus");
l(c, p, ke, "⋂", "\\bigcap");
l(c, p, ke, "⋃", "\\bigcup");
l(c, p, ke, "∫", "\\int");
l(c, p, ke, "∫", "\\intop");
l(c, p, ke, "∬", "\\iint");
l(c, p, ke, "∭", "\\iiint");
l(c, p, ke, "∏", "\\prod");
l(c, p, ke, "∑", "\\sum");
l(c, p, ke, "⨂", "\\bigotimes");
l(c, p, ke, "⨁", "\\bigoplus");
l(c, p, ke, "⨀", "\\bigodot");
l(c, p, ke, "∮", "\\oint");
l(c, p, ke, "∯", "\\oiint");
l(c, p, ke, "∰", "\\oiiint");
l(c, p, ke, "⨆", "\\bigsqcup");
l(c, p, ke, "∫", "\\smallint");
l(R, p, $t, "…", "\\textellipsis");
l(c, p, $t, "…", "\\mathellipsis");
l(R, p, $t, "…", "\\ldots", !0);
l(c, p, $t, "…", "\\ldots", !0);
l(c, p, $t, "⋯", "\\@cdots", !0);
l(c, p, $t, "⋱", "\\ddots", !0);
l(c, p, M, "⋮", "\\varvdots");
l(R, p, M, "⋮", "\\varvdots");
l(c, p, fe, "ˊ", "\\acute");
l(c, p, fe, "ˋ", "\\grave");
l(c, p, fe, "¨", "\\ddot");
l(c, p, fe, "~", "\\tilde");
l(c, p, fe, "ˉ", "\\bar");
l(c, p, fe, "˘", "\\breve");
l(c, p, fe, "ˇ", "\\check");
l(c, p, fe, "^", "\\hat");
l(c, p, fe, "⃗", "\\vec");
l(c, p, fe, "˙", "\\dot");
l(c, p, fe, "˚", "\\mathring");
l(c, p, W, "", "\\@imath");
l(c, p, W, "", "\\@jmath");
l(c, p, M, "ı", "ı");
l(c, p, M, "ȷ", "ȷ");
l(R, p, M, "ı", "\\i", !0);
l(R, p, M, "ȷ", "\\j", !0);
l(R, p, M, "ß", "\\ss", !0);
l(R, p, M, "æ", "\\ae", !0);
l(R, p, M, "œ", "\\oe", !0);
l(R, p, M, "ø", "\\o", !0);
l(R, p, M, "Æ", "\\AE", !0);
l(R, p, M, "Œ", "\\OE", !0);
l(R, p, M, "Ø", "\\O", !0);
l(R, p, fe, "ˊ", "\\'");
l(R, p, fe, "ˋ", "\\`");
l(R, p, fe, "ˆ", "\\^");
l(R, p, fe, "˜", "\\~");
l(R, p, fe, "ˉ", "\\=");
l(R, p, fe, "˘", "\\u");
l(R, p, fe, "˙", "\\.");
l(R, p, fe, "¸", "\\c");
l(R, p, fe, "˚", "\\r");
l(R, p, fe, "ˇ", "\\v");
l(R, p, fe, "¨", '\\"');
l(R, p, fe, "˝", "\\H");
l(R, p, fe, "◯", "\\textcircled");
var Mi = {
  "--": !0,
  "---": !0,
  "``": !0,
  "''": !0
};
l(R, p, M, "–", "--", !0);
l(R, p, M, "–", "\\textendash");
l(R, p, M, "—", "---", !0);
l(R, p, M, "—", "\\textemdash");
l(R, p, M, "‘", "`", !0);
l(R, p, M, "‘", "\\textquoteleft");
l(R, p, M, "’", "'", !0);
l(R, p, M, "’", "\\textquoteright");
l(R, p, M, "“", "``", !0);
l(R, p, M, "“", "\\textquotedblleft");
l(R, p, M, "”", "''", !0);
l(R, p, M, "”", "\\textquotedblright");
l(c, p, M, "°", "\\degree", !0);
l(R, p, M, "°", "\\degree");
l(R, p, M, "°", "\\textdegree", !0);
l(c, p, M, "£", "\\pounds");
l(c, p, M, "£", "\\mathsterling", !0);
l(R, p, M, "£", "\\pounds");
l(R, p, M, "£", "\\textsterling", !0);
l(c, k, M, "✠", "\\maltese");
l(R, k, M, "✠", "\\maltese");
var Rr = '0123456789/@."';
for (var b0 = 0; b0 < Rr.length; b0++) {
  var Er = Rr.charAt(b0);
  l(c, p, M, Er, Er);
}
var Ir = '0123456789!@*()-=+";:?/.,';
for (var w0 = 0; w0 < Ir.length; w0++) {
  var Br = Ir.charAt(w0);
  l(R, p, M, Br, Br);
}
var t0 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
for (var x0 = 0; x0 < t0.length; x0++) {
  var Xt = t0.charAt(x0);
  l(c, p, W, Xt, Xt), l(R, p, M, Xt, Xt);
}
l(c, k, M, "C", "ℂ");
l(R, k, M, "C", "ℂ");
l(c, k, M, "H", "ℍ");
l(R, k, M, "H", "ℍ");
l(c, k, M, "N", "ℕ");
l(R, k, M, "N", "ℕ");
l(c, k, M, "P", "ℙ");
l(R, k, M, "P", "ℙ");
l(c, k, M, "Q", "ℚ");
l(R, k, M, "Q", "ℚ");
l(c, k, M, "R", "ℝ");
l(R, k, M, "R", "ℝ");
l(c, k, M, "Z", "ℤ");
l(R, k, M, "Z", "ℤ");
l(c, p, W, "h", "ℎ");
l(R, p, W, "h", "ℎ");
var Y;
for (var Pe = 0; Pe < t0.length; Pe++) {
  var ye = t0.charAt(Pe);
  Y = String.fromCharCode(55349, 56320 + Pe), l(c, p, W, ye, Y), l(R, p, M, ye, Y), Y = String.fromCharCode(55349, 56372 + Pe), l(c, p, W, ye, Y), l(R, p, M, ye, Y), Y = String.fromCharCode(55349, 56424 + Pe), l(c, p, W, ye, Y), l(R, p, M, ye, Y), Y = String.fromCharCode(55349, 56580 + Pe), l(c, p, W, ye, Y), l(R, p, M, ye, Y), Y = String.fromCharCode(55349, 56684 + Pe), l(c, p, W, ye, Y), l(R, p, M, ye, Y), Y = String.fromCharCode(55349, 56736 + Pe), l(c, p, W, ye, Y), l(R, p, M, ye, Y), Y = String.fromCharCode(55349, 56788 + Pe), l(c, p, W, ye, Y), l(R, p, M, ye, Y), Y = String.fromCharCode(55349, 56840 + Pe), l(c, p, W, ye, Y), l(R, p, M, ye, Y), Y = String.fromCharCode(55349, 56944 + Pe), l(c, p, W, ye, Y), l(R, p, M, ye, Y), Pe < 26 && (Y = String.fromCharCode(55349, 56632 + Pe), l(c, p, W, ye, Y), l(R, p, M, ye, Y), Y = String.fromCharCode(55349, 56476 + Pe), l(c, p, W, ye, Y), l(R, p, M, ye, Y));
}
Y = "𝕜";
l(c, p, W, "k", Y);
l(R, p, M, "k", Y);
for (var mt = 0; mt < 10; mt++) {
  var at = mt.toString();
  Y = String.fromCharCode(55349, 57294 + mt), l(c, p, W, at, Y), l(R, p, M, at, Y), Y = String.fromCharCode(55349, 57314 + mt), l(c, p, W, at, Y), l(R, p, M, at, Y), Y = String.fromCharCode(55349, 57324 + mt), l(c, p, W, at, Y), l(R, p, M, at, Y), Y = String.fromCharCode(55349, 57334 + mt), l(c, p, W, at, Y), l(R, p, M, at, Y);
}
var q0 = "ÐÞþ";
for (var k0 = 0; k0 < q0.length; k0++) {
  var Ut = q0.charAt(k0);
  l(c, p, W, Ut, Ut), l(R, p, M, Ut, Ut);
}
var O0 = {
  mathClass: "mathbf",
  textClass: "textbf",
  font: "Main-Bold"
}, Dr = {
  mathClass: "mathnormal",
  textClass: "textit",
  font: "Math-Italic"
}, Lr = {
  mathClass: "boldsymbol",
  textClass: "boldsymbol",
  font: "Main-BoldItalic"
}, us = {
  mathClass: "mathscr",
  textClass: "textscr",
  font: "Script-Regular"
}, pt = {
  mathClass: "",
  textClass: "",
  font: ""
}, Nr = {
  mathClass: "mathfrak",
  textClass: "textfrak",
  font: "Fraktur-Regular"
}, qr = {
  mathClass: "mathbb",
  textClass: "textbb",
  font: "AMS-Regular"
}, Or = {
  mathClass: "mathboldfrak",
  textClass: "textboldfrak",
  font: "Fraktur-Regular"
}, F0 = {
  mathClass: "mathsf",
  textClass: "textsf",
  font: "SansSerif-Regular"
}, H0 = {
  mathClass: "mathboldsf",
  textClass: "textboldsf",
  font: "SansSerif-Bold"
}, Fr = {
  mathClass: "mathitsf",
  textClass: "textitsf",
  font: "SansSerif-Italic"
}, W0 = {
  mathClass: "mathtt",
  textClass: "texttt",
  font: "Typewriter-Regular"
}, Hr = [
  O0,
  O0,
  // A-Z, a-z
  Dr,
  Dr,
  // A-Z, a-z
  Lr,
  Lr,
  // A-Z, a-z
  // Map fancy A-Z letters to script, not calligraphic.
  // This aligns with unicode-math and math fonts (except Cambria Math).
  us,
  pt,
  // A-Z script, a-z — no font
  pt,
  pt,
  // A-Z bold script, a-z bold script — no font
  Nr,
  Nr,
  // A-Z, a-z
  qr,
  qr,
  // A-Z double-struck, k double-struck
  // Note that we are using a bold font, but font metrics for regular Fraktur.
  Or,
  Or,
  // A-Z, a-z
  F0,
  F0,
  // A-Z, a-z
  H0,
  H0,
  // A-Z, a-z
  Fr,
  Fr,
  // A-Z, a-z
  pt,
  pt,
  // A-Z bold italic sans, a-z bold italic sans - no font
  W0,
  W0
  // A-Z, a-z
], ds = [
  O0,
  // 0-9
  pt,
  // 0-9 double-struck. No KaTeX font.
  F0,
  // 0-9
  H0,
  // 0-9
  W0
  // 0-9
], ms = (r) => {
  var e = r.charCodeAt(0), t = r.charCodeAt(1), i = (e - 55296) * 1024 + (t - 56320) + 65536;
  if (119808 <= i && i < 120484) {
    var a = Math.floor((i - 119808) / 26);
    return Hr[a];
  } else if (120782 <= i && i <= 120831) {
    var s = Math.floor((i - 120782) / 10);
    return ds[s];
  } else {
    if (i === 120485 || i === 120486)
      return Hr[0];
    if (120486 < i && i < 120782)
      return pt;
    throw new I("Unsupported character: " + r);
  }
}, a0 = function(e, t, i) {
  if (me[i][e]) {
    var a = me[i][e].replace;
    a && (e = a);
  }
  return {
    value: e,
    metrics: ar(e, t, i)
  };
}, ze = function(e, t, i, a, s) {
  var n = a0(e, t, i), o = n.metrics;
  e = n.value;
  var h;
  if (o) {
    var u = o.italic;
    (i === "text" || a && a.font === "mathit") && (u = 0), h = new De(e, o.height, o.depth, u, o.skew, o.width, s);
  } else
    typeof console < "u" && console.warn("No character metrics " + ("for '" + e + "' in style '" + t + "' and mode '" + i + "'")), h = new De(e, 0, 0, 0, 0, 0, s);
  if (a) {
    h.maxFontSize = a.sizeMultiplier, a.style.isTight() && h.classes.push("mtight");
    var m = a.getColor();
    m && (h.style.color = m);
  }
  return h;
}, sr = function(e, t, i, a) {
  return a === void 0 && (a = []), i.font === "boldsymbol" && a0(e, "Main-Bold", t).metrics ? ze(e, "Main-Bold", t, i, a.concat(["mathbf"])) : e === "\\" || me[t][e].font === "main" ? ze(e, "Main-Regular", t, i, a) : ze(e, "AMS-Regular", t, i, a.concat(["amsrm"]));
}, fs = function(e, t, i) {
  return i !== "textord" && a0(e, "Math-BoldItalic", t).metrics ? {
    fontName: "Math-BoldItalic",
    fontClass: "boldsymbol"
  } : {
    fontName: "Main-Bold",
    fontClass: "mathbf"
  };
}, s0 = function(e, t) {
  var i = e.type === "mathord" ? "mathord" : "textord", a = e.mode, s = e.text, n = ["mord"], o = t.font, h = t.fontFamily, u = t.fontWeight, m = t.fontShape, f = a === "math" || a === "text" && !!o, d = f ? o : h, v = "", x = "";
  if (s.charCodeAt(0) === 55349) {
    var b = ms(s);
    v = b.font, x = b[a + "Class"];
  }
  if (v)
    return ze(s, v, a, t, n.concat(x));
  if (d) {
    var w, C;
    if (d === "boldsymbol") {
      var T = fs(s, a, i);
      w = T.fontName, C = [T.fontClass];
    } else f ? (w = G0[o].fontName, C = [o]) : (w = Vt(h, u, m), C = [h, u, m]);
    if (a0(s, w, a).metrics)
      return ze(s, w, a, t, n.concat(C));
    if (Object.prototype.hasOwnProperty.call(Mi, s) && w.slice(0, 10) === "Typewriter") {
      for (var A = [], $ = 0; $ < s.length; $++)
        A.push(ze(s[$], w, a, t, n.concat(C)));
      return rt(A);
    }
  }
  if (i === "mathord")
    return ze(s, "Math-Italic", a, t, n.concat(["mathnormal"]));
  if (i === "textord") {
    var P = me[a][s] && me[a][s].font;
    if (P === "ams") {
      var z = Vt("amsrm", u, m);
      return ze(s, z, a, t, n.concat("amsrm", u, m));
    } else if (P === "main" || !P) {
      var B = Vt("textrm", u, m);
      return ze(s, B, a, t, n.concat(u, m));
    } else {
      var N = Vt(P, u, m);
      return ze(s, N, a, t, n.concat(N, u, m));
    }
  } else
    throw new Error("unexpected type: " + i + " in makeOrd");
}, ps = (r, e) => {
  if (ot(r.classes) !== ot(e.classes) || r.skew !== e.skew || r.maxFontSize !== e.maxFontSize || r.italic !== 0 && r.hasClass("mathnormal"))
    return !1;
  if (r.classes.length === 1) {
    var t = r.classes[0];
    if (t === "mbin" || t === "mord")
      return !1;
  }
  for (var i of Object.keys(r.style))
    if (r.style[i] !== e.style[i])
      return !1;
  for (var a of Object.keys(e.style))
    if (r.style[a] !== e.style[a])
      return !1;
  return !0;
}, Ti = (r) => {
  for (var e = 0; e < r.length - 1; e++) {
    var t = r[e], i = r[e + 1];
    t instanceof De && i instanceof De && ps(t, i) && (t.text += i.text, t.height = Math.max(t.height, i.height), t.depth = Math.max(t.depth, i.depth), t.italic = i.italic, r.splice(e + 1, 1), e--);
  }
  return r;
}, nr = function(e) {
  for (var t = 0, i = 0, a = 0, s = 0; s < e.children.length; s++) {
    var n = e.children[s];
    n.height > t && (t = n.height), n.depth > i && (i = n.depth), n.maxFontSize > a && (a = n.maxFontSize);
  }
  e.height = t, e.depth = i, e.maxFontSize = a;
}, E = function(e, t, i, a) {
  var s = new zt(e, t, i, a);
  return nr(s), s;
}, ht = (r, e, t, i) => new zt(r, e, t, i), Ct = function(e, t, i) {
  var a = E([e], [], t);
  return a.height = Math.max(i || t.fontMetrics().defaultRuleThickness, t.minRuleThickness), a.style.borderBottomWidth = L(a.height), a.maxFontSize = 1, a;
}, gs = function(e, t, i, a) {
  var s = new i0(e, t, i, a);
  return nr(s), s;
}, rt = function(e) {
  var t = new Pt(e);
  return nr(t), t;
}, At = function(e, t) {
  return e instanceof Pt ? E([], [e], t) : e;
}, vs = function(e) {
  if (e.positionType === "individualShift") {
    for (var t = e.children, i = [t[0]], a = -t[0].shift - t[0].elem.depth, s = a, n = 1; n < t.length; n++) {
      var o = -t[n].shift - s - t[n].elem.depth, h = o - (t[n - 1].elem.height + t[n - 1].elem.depth);
      s = s + o, i.push({
        type: "kern",
        size: h
      }), i.push(t[n]);
    }
    return {
      children: i,
      depth: a
    };
  }
  var u;
  if (e.positionType === "top") {
    for (var m = e.positionData, f = 0; f < e.children.length; f++) {
      var d = e.children[f];
      m -= d.type === "kern" ? d.size : d.elem.height + d.elem.depth;
    }
    u = m;
  } else if (e.positionType === "bottom")
    u = -e.positionData;
  else {
    var v = e.children[0];
    if (v.type !== "elem")
      throw new Error('First child must have type "elem".');
    if (e.positionType === "shift")
      u = -v.elem.depth - e.positionData;
    else if (e.positionType === "firstBaseline")
      u = -v.elem.depth;
    else
      throw new Error("Invalid positionType " + e.positionType + ".");
  }
  return {
    children: e.children,
    depth: u
  };
}, te = function(e, t) {
  for (var i = vs(e), a = i.children, s = i.depth, n = 0, o = 0; o < a.length; o++) {
    var h = a[o];
    if (h.type === "elem") {
      var u = h.elem;
      n = Math.max(n, u.maxFontSize, u.height);
    }
  }
  n += 2;
  var m = E(["pstrut"], []);
  m.style.height = L(n);
  for (var f = [], d = s, v = s, x = s, b = 0; b < a.length; b++) {
    var w = a[b];
    if (w.type === "kern")
      x += w.size;
    else {
      var C = w.elem, T = w.wrapperClasses || [], A = w.wrapperStyle || {}, $ = E(T, [m, C], void 0, A);
      $.style.top = L(-n - x - C.depth), w.marginLeft && ($.style.marginLeft = w.marginLeft), w.marginRight && ($.style.marginRight = w.marginRight), f.push($), x += C.height + C.depth;
    }
    d = Math.min(d, x), v = Math.max(v, x);
  }
  var P = E(["vlist"], f);
  P.style.height = L(v);
  var z;
  if (d < 0) {
    var B = E([], []), N = E(["vlist"], [B]);
    N.style.height = L(-d);
    var F = E(["vlist-s"], [new De("​")]);
    z = [E(["vlist-r"], [P, F]), E(["vlist-r"], [N])];
  } else
    z = [E(["vlist-r"], [P])];
  var H = E(["vlist-t"], z);
  return z.length === 2 && H.classes.push("vlist-t2"), H.height = v, H.depth = -d, H;
}, Ci = (r, e) => {
  var t = E(["mspace"], [], e), i = ve(r, e);
  return t.style.marginRight = L(i), t;
}, Vt = (r, e, t) => {
  var i, a;
  switch (r) {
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
      i = r;
  }
  return e === "textbf" && t === "textit" ? a = "BoldItalic" : e === "textbf" ? a = "Bold" : t === "textit" ? a = "Italic" : a = "Regular", i + "-" + a;
}, G0 = {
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
}, Ai = {
  //   path, width, height
  vec: ["vec", 0.471, 0.714],
  // values from the font glyph
  oiintSize1: ["oiintSize1", 0.957, 0.499],
  // oval to overlay the integrand
  oiintSize2: ["oiintSize2", 1.472, 0.659],
  oiiintSize1: ["oiiintSize1", 1.304, 0.499],
  oiiintSize2: ["oiiintSize2", 1.98, 0.659]
}, Pi = function(e, t) {
  var i = Ai[e], a = i[0], s = i[1], n = i[2], o = new lt(a), h = new Je([o], {
    width: L(s),
    height: L(n),
    // Override CSS rule `.katex svg { width: 100% }`
    style: "width:" + L(s),
    viewBox: "0 0 " + 1e3 * s + " " + 1e3 * n,
    preserveAspectRatio: "xMinYMin"
  }), u = ht(["katex-overlay"], [h], t);
  return u.height = n, u.style.height = L(n), u.style.width = L(s), u;
}, pe = {
  number: 3,
  unit: "mu"
}, ft = {
  number: 4,
  unit: "mu"
}, je = {
  number: 5,
  unit: "mu"
}, ys = {
  mord: {
    mop: pe,
    mbin: ft,
    mrel: je,
    minner: pe
  },
  mop: {
    mord: pe,
    mop: pe,
    mrel: je,
    minner: pe
  },
  mbin: {
    mord: ft,
    mop: ft,
    mopen: ft,
    minner: ft
  },
  mrel: {
    mord: je,
    mop: je,
    mopen: je,
    minner: je
  },
  mopen: {},
  mclose: {
    mop: pe,
    mbin: ft,
    mrel: je,
    minner: pe
  },
  mpunct: {
    mord: pe,
    mop: pe,
    mrel: je,
    mopen: pe,
    mclose: pe,
    mpunct: pe,
    minner: pe
  },
  minner: {
    mord: pe,
    mop: pe,
    mbin: ft,
    mrel: je,
    mopen: pe,
    mpunct: pe,
    minner: pe
  }
}, bs = {
  mord: {
    mop: pe
  },
  mop: {
    mord: pe,
    mop: pe
  },
  mbin: {},
  mrel: {},
  mopen: {},
  mclose: {
    mop: pe
  },
  mpunct: {},
  minner: {
    mop: pe
  }
}, zi = {}, Bt = {}, Dt = {};
function q(r) {
  for (var e = r.type, t = r.names, i = r.htmlBuilder, a = r.mathmlBuilder, s = 0; s < t.length; ++s)
    zi[t[s]] = r;
  e && (i && (Bt[e] = i), a && (Dt[e] = a));
}
function yt(r) {
  var e = r.type, t = r.htmlBuilder, i = r.mathmlBuilder;
  t && (Bt[e] = t), i && (Dt[e] = i);
}
var Lt = function(e) {
  return e.type === "ordgroup" && e.body.length === 1 ? e.body[0] : e;
}, we = function(e) {
  return e.type === "ordgroup" ? e.body : [e];
}, ws = /* @__PURE__ */ new Set(["leftmost", "mbin", "mopen", "mrel", "mop", "mpunct"]), xs = /* @__PURE__ */ new Set(["rightmost", "mrel", "mclose", "mpunct"]), ks = {
  display: X.DISPLAY,
  text: X.TEXT,
  script: X.SCRIPT,
  scriptscript: X.SCRIPTSCRIPT
}, Ss = {
  mord: "mord",
  mop: "mop",
  mbin: "mbin",
  mrel: "mrel",
  mopen: "mopen",
  mclose: "mclose",
  mpunct: "mpunct",
  minner: "minner"
}, Me = function(e, t, i, a) {
  a === void 0 && (a = [null, null]);
  for (var s = [], n = 0; n < e.length; n++) {
    var o = ee(e[n], t);
    if (o instanceof Pt) {
      var h = o.children;
      s.push(...h);
    } else
      s.push(o);
  }
  if (Ti(s), !i)
    return s;
  var u = t;
  if (e.length === 1) {
    var m = e[0];
    m.type === "sizing" ? u = t.havingSize(m.size) : m.type === "styling" && (u = t.havingStyle(ks[m.style]));
  }
  var f = E([a[0] || "leftmost"], [], t), d = E([a[1] || "rightmost"], [], t), v = i === "root";
  return Y0(s, (x, b) => {
    var w = b.classes[0], C = x.classes[0];
    w === "mbin" && xs.has(C) ? b.classes[0] = "mord" : C === "mbin" && ws.has(w) && (x.classes[0] = "mord");
  }, {
    node: f
  }, d, v), Y0(s, (x, b) => {
    var w, C, T = U0(b), A = U0(x), $ = T && A ? x.hasClass("mtight") ? (w = bs[T]) == null ? void 0 : w[A] : (C = ys[T]) == null ? void 0 : C[A] : null;
    if ($)
      return Ci($, u);
  }, {
    node: f
  }, d, v), s;
}, Y0 = function(e, t, i, a, s) {
  a && e.push(a);
  for (var n = 0; n < e.length; n++) {
    var o = e[n], h = $i(o);
    if (h) {
      Y0(h.children, t, i, null, s);
      continue;
    }
    var u = !o.hasClass("mspace");
    if (u) {
      var m = t(o, i.node);
      m && (i.insertAfter ? i.insertAfter(m) : (e.unshift(m), n++));
    }
    u ? i.node = o : s && o.hasClass("katex-newline") && (i.node = E(["leftmost"])), i.insertAfter = /* @__PURE__ */ ((f) => (d) => {
      e.splice(f + 1, 0, d), n++;
    })(n);
  }
  a && e.pop();
}, $i = function(e) {
  return e instanceof Pt || e instanceof i0 || e instanceof zt && e.hasClass("enclosing") ? e : null;
}, X0 = function(e, t) {
  var i = $i(e);
  if (i) {
    var a = i.children;
    if (a.length) {
      if (t === "right")
        return X0(a[a.length - 1], "right");
      if (t === "left")
        return X0(a[0], "left");
    }
  }
  return e;
}, U0 = function(e, t) {
  if (!e)
    return null;
  t && (e = X0(e, t));
  var i = e.classes[0];
  return Ss[i] || null;
}, Nt = function(e, t) {
  var i = ["nulldelimiter"].concat(e.baseSizingClasses());
  return E(t.concat(i));
}, ee = function(e, t, i) {
  if (!e)
    return E();
  if (Bt[e.type]) {
    var a = Bt[e.type](e, t);
    if (i && t.size !== i.size) {
      a = E(t.sizingClasses(i), [a], t);
      var s = t.sizeMultiplier / i.sizeMultiplier;
      a.height *= s, a.depth *= s;
    }
    return a;
  } else
    throw new I("Got group of unknown type: '" + e.type + "'");
};
function _t(r, e) {
  var t = E(["katex-base"], r, e), i = E(["katex-strut"]);
  return i.style.height = L(t.height + t.depth), t.depth && (i.style.verticalAlign = L(-t.depth)), t.children.unshift(i), t;
}
function V0(r, e) {
  var t = null;
  r.length === 1 && r[0].type === "tag" && (t = r[0].tag, r = r[0].body);
  var i = Me(r, e, "root"), a;
  i.length === 2 && i[1].hasClass("katex-tag") && (a = i.pop());
  for (var s = [], n = [], o = 0; o < i.length; o++)
    if (n.push(i[o]), i[o].hasClass("mbin") || i[o].hasClass("mrel") || i[o].hasClass("allowbreak")) {
      for (var h = !1; o < i.length - 1 && i[o + 1].hasClass("mspace") && !i[o + 1].hasClass("katex-newline"); )
        o++, n.push(i[o]), i[o].hasClass("nobreak") && (h = !0);
      h || (s.push(_t(n, e)), n = []);
    } else i[o].hasClass("katex-newline") && (n.pop(), n.length > 0 && (s.push(_t(n, e)), n = []), s.push(i[o]));
  n.length > 0 && s.push(_t(n, e));
  var u;
  t ? (u = _t(Me(t, e, !0), e), u.classes = ["katex-tag"], s.push(u)) : a && s.push(a);
  var m = E(["katex-html"], s);
  if (m.setAttribute("aria-hidden", "true"), u) {
    var f = u.children[0];
    f.style.height = L(m.height + m.depth), m.depth && (f.style.verticalAlign = L(-m.depth));
  }
  return m;
}
function Ri(r) {
  return new Pt(r);
}
class D {
  constructor(e, t, i) {
    this.type = void 0, this.attributes = void 0, this.children = void 0, this.classes = void 0, this.type = e, this.attributes = {}, this.children = t || [], this.classes = i || [];
  }
  /**
   * Sets an attribute on a MathML node. MathML depends on attributes to convey a
   * semantic content, so this is used heavily.
   */
  setAttribute(e, t) {
    this.attributes[e] = t;
  }
  /**
   * Gets an attribute on a MathML node.
   */
  getAttribute(e) {
    return this.attributes[e];
  }
  /**
   * Converts the math node into a MathML-namespaced DOM element.
   */
  toNode() {
    var e = document.createElementNS("http://www.w3.org/1998/Math/MathML", this.type);
    for (var t of Object.entries(this.attributes)) {
      var i = t[0], a = t[1];
      e.setAttribute(i, a);
    }
    this.classes.length > 0 && (e.className = ot(this.classes));
    for (var s = 0; s < this.children.length; s++)
      if (this.children[s] instanceof xe && this.children[s + 1] instanceof xe) {
        for (var n = this.children[s].toText() + this.children[++s].toText(); this.children[s + 1] instanceof xe; )
          n += this.children[++s].toText();
        e.appendChild(new xe(n).toNode());
      } else
        e.appendChild(this.children[s].toNode());
    return e;
  }
  /**
   * Converts the math node into an HTML markup string.
   */
  toMarkup() {
    var e = "<" + this.type;
    for (var t of Object.entries(this.attributes)) {
      var i = t[0], a = t[1];
      e += " " + i + '="', e += Ae(a), e += '"';
    }
    this.classes.length > 0 && (e += ' class ="' + Ae(ot(this.classes)) + '"'), e += ">";
    for (var s = 0; s < this.children.length; s++)
      e += this.children[s].toMarkup();
    return e += "</" + this.type + ">", e;
  }
  /**
   * Converts the math node into a string, similar to innerText, but escaped.
   */
  toText() {
    return this.children.map((e) => e.toText()).join("");
  }
}
class xe {
  constructor(e) {
    this.text = void 0, this.text = e;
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
    return Ae(this.toText());
  }
  /**
   * Converts the text node into a string
   * (representing the text itself).
   */
  toText() {
    return this.text;
  }
}
class Ei {
  /**
   * Create a Space node with width given in CSS ems.
   */
  constructor(e) {
    this.width = void 0, this.character = void 0, this.width = e, e >= 0.05555 && e <= 0.05556 ? this.character = " " : e >= 0.1666 && e <= 0.1667 ? this.character = " " : e >= 0.2222 && e <= 0.2223 ? this.character = " " : e >= 0.2777 && e <= 0.2778 ? this.character = "  " : e >= -0.05556 && e <= -0.05555 ? this.character = " ⁣" : e >= -0.1667 && e <= -0.1666 ? this.character = " ⁣" : e >= -0.2223 && e <= -0.2222 ? this.character = " ⁣" : e >= -0.2778 && e <= -0.2777 ? this.character = " ⁣" : this.character = null;
  }
  /**
   * Converts the math node into a MathML-namespaced DOM element.
   */
  toNode() {
    if (this.character)
      return document.createTextNode(this.character);
    var e = document.createElementNS("http://www.w3.org/1998/Math/MathML", "mspace");
    return e.setAttribute("width", L(this.width)), e;
  }
  /**
   * Converts the math node into an HTML markup string.
   */
  toMarkup() {
    return this.character ? "<mtext>" + this.character + "</mtext>" : '<mspace width="' + L(this.width) + '"/>';
  }
  /**
   * Converts the math node into a string, similar to innerText.
   */
  toText() {
    return this.character ? this.character : " ";
  }
}
var Ms = /* @__PURE__ */ new Set(["\\imath", "\\jmath"]), Ts = /* @__PURE__ */ new Set(["mrow", "mtable"]), We = function(e, t, i) {
  var a, s;
  return me[t][e] && me[t][e].replace && e.charCodeAt(0) !== 55349 && !(Object.prototype.hasOwnProperty.call(Mi, e) && ((i == null || (a = i.fontFamily) == null ? void 0 : a.slice(4, 6)) === "tt" || (i == null || (s = i.font) == null ? void 0 : s.slice(4, 6)) === "tt")) && (e = me[t][e].replace), new xe(e);
}, or = function(e) {
  return e.length === 1 ? e[0] : new D("mrow", e);
}, Cs = {
  mathit: "italic",
  boldsymbol: (r) => r.type === "textord" ? "bold" : "bold-italic",
  mathbf: "bold",
  mathbb: "double-struck",
  mathsfit: "sans-serif-italic",
  mathfrak: "fraktur",
  mathscr: "script",
  mathcal: "script",
  mathsf: "sans-serif",
  mathtt: "monospace"
}, lr = (r, e) => {
  if (r.mode === "text") {
    if (e.fontFamily === "texttt")
      return "monospace";
    if (e.fontFamily === "textsf")
      return e.fontShape === "textit" && e.fontWeight === "textbf" ? "sans-serif-bold-italic" : e.fontShape === "textit" ? "sans-serif-italic" : e.fontWeight === "textbf" ? "bold-sans-serif" : "sans-serif";
    if (e.fontShape === "textit" && e.fontWeight === "textbf")
      return "bold-italic";
    if (e.fontShape === "textit")
      return "italic";
    if (e.fontWeight === "textbf")
      return "bold";
  }
  var t = e.font;
  if (!t || t === "mathnormal")
    return null;
  var i = r.mode, a = Cs[t];
  if (a)
    return typeof a == "function" ? a(r) : a;
  var s = r.text;
  if (Ms.has(s))
    return null;
  if (me[i][s]) {
    var n = me[i][s].replace;
    n && (s = n);
  }
  var o = G0[t].fontName;
  return ar(s, o, i) ? G0[t].variant : null;
};
function S0(r) {
  if (!r)
    return !1;
  if (r.type === "mi" && r.children.length === 1) {
    var e = r.children[0];
    return e instanceof xe && e.text === ".";
  } else if (r.type === "mo" && r.children.length === 1 && r.getAttribute("separator") === "true" && r.getAttribute("lspace") === "0em" && r.getAttribute("rspace") === "0em") {
    var t = r.children[0];
    return t instanceof xe && t.text === ",";
  } else
    return !1;
}
var Ne = function(e, t, i) {
  if (e.length === 1) {
    var a = ne(e[0], t);
    return i && a instanceof D && a.type === "mo" && (a.setAttribute("lspace", "0em"), a.setAttribute("rspace", "0em")), [a];
  }
  for (var s = [], n, o = 0; o < e.length; o++) {
    var h = ne(e[o], t);
    if (h instanceof D && n instanceof D) {
      if (h.type === "mtext" && n.type === "mtext" && h.getAttribute("mathvariant") === n.getAttribute("mathvariant")) {
        n.children.push(...h.children);
        continue;
      } else if (h.type === "mn" && n.type === "mn") {
        n.children.push(...h.children);
        continue;
      } else if (S0(h) && n.type === "mn") {
        n.children.push(...h.children);
        continue;
      } else if (h.type === "mn" && S0(n))
        h.children = [...n.children, ...h.children], s.pop();
      else if ((h.type === "msup" || h.type === "msub") && h.children.length >= 1 && (n.type === "mn" || S0(n))) {
        var u = h.children[0];
        u instanceof D && u.type === "mn" && (u.children = [...n.children, ...u.children], s.pop());
      } else if (n.type === "mi" && n.children.length === 1) {
        var m = n.children[0];
        if (m instanceof xe && m.text === "̸" && (h.type === "mo" || h.type === "mi" || h.type === "mn")) {
          var f = h.children[0];
          f instanceof xe && f.text.length > 0 && (f.text = f.text.slice(0, 1) + "̸" + f.text.slice(1), s.pop());
        }
      }
    }
    s.push(h), n = h;
  }
  return s;
}, ct = function(e, t, i) {
  return or(Ne(e, t, i));
}, ne = function(e, t) {
  if (!e)
    return new D("mrow");
  if (Dt[e.type])
    return Dt[e.type](e, t);
  throw new I("Got group of unknown type: '" + e.type + "'");
};
function Wr(r, e, t, i, a) {
  var s = Ne(r, t), n;
  s.length === 1 && s[0] instanceof D && Ts.has(s[0].type) ? n = s[0] : n = new D("mrow", s);
  var o = new D("annotation", [new xe(e)]);
  o.setAttribute("encoding", "application/x-tex");
  var h = new D("semantics", [n, o]), u = new D("math", [h]);
  u.setAttribute("xmlns", "http://www.w3.org/1998/Math/MathML"), i && u.setAttribute("display", "block");
  var m = a ? "katex" : "katex-mathml";
  return E([m], [u]);
}
var As = [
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
], Gr = [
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
], Yr = function(e, t) {
  return t.size < 2 ? e : As[e - 1][t.size - 1];
};
class Ke {
  constructor(e) {
    this.style = void 0, this.color = void 0, this.size = void 0, this.textSize = void 0, this.phantom = void 0, this.font = void 0, this.fontFamily = void 0, this.fontWeight = void 0, this.fontShape = void 0, this.sizeMultiplier = void 0, this.maxSize = void 0, this.minRuleThickness = void 0, this._fontMetrics = void 0, this.style = e.style, this.color = e.color, this.size = e.size || Ke.BASESIZE, this.textSize = e.textSize || this.size, this.phantom = !!e.phantom, this.font = e.font || "", this.fontFamily = e.fontFamily || "", this.fontWeight = e.fontWeight || "", this.fontShape = e.fontShape || "", this.sizeMultiplier = Gr[this.size - 1], this.maxSize = e.maxSize, this.minRuleThickness = e.minRuleThickness, this._fontMetrics = void 0;
  }
  /**
   * Returns a new options object with the same properties as "this".  Properties
   * from "extension" will be copied to the new options object.
   */
  extend(e) {
    var t = {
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
    return Object.assign(t, e), new Ke(t);
  }
  /**
   * Return an options object with the given style. If `this.style === style`,
   * returns `this`.
   */
  havingStyle(e) {
    return this.style === e ? this : this.extend({
      style: e,
      size: Yr(this.textSize, e)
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
  havingSize(e) {
    return this.size === e && this.textSize === e ? this : this.extend({
      style: this.style.text(),
      size: e,
      textSize: e,
      sizeMultiplier: Gr[e - 1]
    });
  }
  /**
   * Like `this.havingSize(BASESIZE).havingStyle(style)`. If `style` is omitted,
   * changes to at least `\textstyle`.
   */
  havingBaseStyle(e) {
    e = e || this.style.text();
    var t = Yr(Ke.BASESIZE, e);
    return this.size === t && this.textSize === Ke.BASESIZE && this.style === e ? this : this.extend({
      style: e,
      size: t
    });
  }
  /**
   * Remove the effect of sizing changes such as \Huge.
   * Keep the effect of the current style, such as \scriptstyle.
   */
  havingBaseSizing() {
    var e;
    switch (this.style.id) {
      case 4:
      case 5:
        e = 3;
        break;
      case 6:
      case 7:
        e = 1;
        break;
      default:
        e = 6;
    }
    return this.extend({
      style: this.style.text(),
      size: e
    });
  }
  /**
   * Create a new options object with the given color.
   */
  withColor(e) {
    return this.extend({
      color: e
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
  withFont(e) {
    return this.extend({
      font: e
    });
  }
  /**
   * Create a new options objects with the given fontFamily.
   */
  withTextFontFamily(e) {
    return this.extend({
      fontFamily: e,
      font: ""
    });
  }
  /**
   * Creates a new options object with the given font weight
   */
  withTextFontWeight(e) {
    return this.extend({
      fontWeight: e,
      font: ""
    });
  }
  /**
   * Creates a new options object with the given font weight
   */
  withTextFontShape(e) {
    return this.extend({
      fontShape: e,
      font: ""
    });
  }
  /**
   * Return the CSS sizing classes required to switch from enclosing options
   * `oldOptions` to `this`. Returns an array of classes.
   */
  sizingClasses(e) {
    return e.size !== this.size ? ["katex-sizing", "reset-size" + e.size, "size" + this.size] : [];
  }
  /**
   * Return the CSS sizing classes required to switch to the base size. Like
   * `this.havingSize(BASESIZE).sizingClasses(this)`.
   */
  baseSizingClasses() {
    return this.size !== Ke.BASESIZE ? ["katex-sizing", "reset-size" + this.size, "size" + Ke.BASESIZE] : [];
  }
  /**
   * Return the font metrics for this size.
   */
  fontMetrics() {
    return this._fontMetrics || (this._fontMetrics = cs(this.size)), this._fontMetrics;
  }
  /**
   * Gets the CSS color of the current options object
   */
  getColor() {
    return this.phantom ? "transparent" : this.color;
  }
}
Ke.BASESIZE = 6;
var Ii = function(e) {
  return new Ke({
    style: e.displayMode ? X.DISPLAY : X.TEXT,
    maxSize: e.maxSize,
    minRuleThickness: e.minRuleThickness
  });
}, Bi = function(e, t) {
  if (t.displayMode) {
    var i = ["katex-display"];
    t.leqno && i.push("leqno"), t.fleqn && i.push("fleqn"), e = E(i, [e]);
  }
  return e;
}, Ps = function(e, t, i) {
  var a = Ii(i), s;
  if (i.output === "mathml")
    return Wr(e, t, a, i.displayMode, !0);
  if (i.output === "html") {
    var n = V0(e, a);
    s = E(["katex"], [n]);
  } else {
    var o = Wr(e, t, a, i.displayMode, !1), h = V0(e, a);
    s = E(["katex"], [o, h]);
  }
  return Bi(s, i);
}, zs = function(e, t, i) {
  var a = Ii(i), s = V0(e, a), n = E(["katex"], [s]);
  return Bi(n, i);
}, $s = {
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
}, n0 = function(e) {
  var t = new D("mo", [new xe($s[e.replace(/^\\/, "")])]);
  return t.setAttribute("stretchy", "true"), t;
}, Rs = {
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
}, Es = /* @__PURE__ */ new Set(["widehat", "widecheck", "widetilde", "utilde"]), o0 = function(e, t) {
  function i() {
    var h = 4e5, u = e.label.slice(1);
    if (Es.has(u) && "base" in e) {
      var m = e.base.type === "ordgroup" ? e.base.body.length : 1, f, d, v;
      if (m > 5)
        u === "widehat" || u === "widecheck" ? (f = 420, h = 2364, v = 0.42, d = u + "4") : (f = 312, h = 2340, v = 0.34, d = "tilde4");
      else {
        var x = [1, 1, 2, 2, 3, 3][m];
        u === "widehat" || u === "widecheck" ? (h = [0, 1062, 2364, 2364, 2364][x], f = [0, 239, 300, 360, 420][x], v = [0, 0.24, 0.3, 0.3, 0.36, 0.42][x], d = u + x) : (h = [0, 600, 1033, 2339, 2340][x], f = [0, 260, 286, 306, 312][x], v = [0, 0.26, 0.286, 0.3, 0.306, 0.34][x], d = "tilde" + x);
      }
      var b = new lt(d), w = new Je([b], {
        width: "100%",
        height: L(v),
        viewBox: "0 0 " + h + " " + f,
        preserveAspectRatio: "none"
      });
      return {
        span: ht([], [w], t),
        minWidth: 0,
        height: v
      };
    } else {
      var C = [], T = Rs[u];
      if (!T)
        throw new Error('No SVG data for "' + u + '".');
      var A = T[0], $ = T[1], P = T[2], z = P / 1e3, B = A.length, N, F;
      if (B === 1) {
        if (T.length !== 4)
          throw new Error('Expected 4-tuple for single-path SVG data "' + u + '".');
        N = ["hide-tail"], F = [T[3]];
      } else if (B === 2)
        N = ["halfarrow-left", "halfarrow-right"], F = ["xMinYMin", "xMaxYMin"];
      else if (B === 3)
        N = ["brace-left", "brace-center", "brace-right"], F = ["xMinYMin", "xMidYMin", "xMaxYMin"];
      else
        throw new Error(`Correct katexImagesData or update code here to support
                    ` + B + " children.");
      for (var H = 0; H < B; H++) {
        var Q = new lt(A[H]), G = new Je([Q], {
          width: "400em",
          height: L(z),
          viewBox: "0 0 " + h + " " + P,
          preserveAspectRatio: F[H] + " slice"
        }), Z = ht([N[H]], [G], t);
        if (B === 1)
          return {
            span: Z,
            minWidth: $,
            height: z
          };
        Z.style.height = L(z), C.push(Z);
      }
      return {
        span: E(["katex-stretchy"], C, t),
        minWidth: $,
        height: z
      };
    }
  }
  var a = i(), s = a.span, n = a.minWidth, o = a.height;
  return s.height = o, s.style.height = L(o), n > 0 && (s.style.minWidth = L(n)), s;
}, Is = function(e, t, i, a, s) {
  var n, o = e.height + e.depth + i + a;
  if (/fbox|color|angl/.test(t)) {
    if (n = E(["katex-stretchy", t], [], s), t === "fbox") {
      var h = s.color && s.getColor();
      h && (n.style.borderColor = h);
    }
  } else {
    var u = [];
    /^[bx]cancel$/.test(t) && u.push(new N0({
      x1: "0",
      y1: "0",
      x2: "100%",
      y2: "100%",
      "stroke-width": "0.046em"
    })), /^x?cancel$/.test(t) && u.push(new N0({
      x1: "0",
      y1: "100%",
      x2: "100%",
      y2: "0",
      "stroke-width": "0.046em"
    }));
    var m = new Je(u, {
      width: "100%",
      height: L(o)
    });
    n = ht([], [m], s);
  }
  return n.height = o, n.style.height = L(o), n;
}, Bs = ["bin", "close", "inner", "open", "punct", "rel"], Ds = ["accent-token", "mathord", "op-token", "spacing", "textord"], Ls = new Set(Bs), Ns = new Set(Ds);
function qs(r) {
  return Ls.has(r);
}
function K(r, e) {
  if (!r || r.type !== e)
    throw new Error("Expected node of type " + e + ", but got " + (r ? "node of type " + r.type : String(r)));
  return r;
}
function l0(r) {
  var e = h0(r);
  if (!e)
    throw new Error("Expected node of symbol group type, but got " + (r ? "node of type " + r.type : String(r)));
  return e;
}
function h0(r) {
  return r.type === "atom" || Ns.has(r.type) ? r : null;
}
function hr(r, e, t) {
  var i = "";
  for (var a of r.body)
    if (a.type === "textord")
      i += a.text;
    else if (t && a.type === "spacing" && a.text === " ")
      i += " ";
    else
      throw new I(e, r);
  return i;
}
var Di = (r) => {
  if (r instanceof De)
    return r;
  if (ls(r) && r.children.length === 1)
    return Di(r.children[0]);
}, Li = (r, e) => {
  var t, i, a;
  r && r.type === "supsub" ? (i = K(r.base, "accent"), t = i.base, r.base = t, a = os(ee(r, e)), r.base = i) : (i = K(r, "accent"), t = i.base);
  var s = ee(t, e.havingCrampedStyle()), n = i.isShifty && et(t), o = 0;
  if (n) {
    var h, u;
    o = (h = (u = Di(s)) == null ? void 0 : u.skew) != null ? h : 0;
  }
  var m = i.label === "\\c", f = m ? s.height + s.depth : Math.min(s.height, e.fontMetrics().xHeight), d;
  if (i.isStretchy)
    d = o0(i, e), d = te({
      positionType: "firstBaseline",
      children: [{
        type: "elem",
        elem: s
      }, {
        type: "elem",
        elem: d,
        wrapperClasses: ["svg-align"],
        wrapperStyle: o > 0 ? {
          width: "calc(100% - " + L(2 * o) + ")",
          marginLeft: L(2 * o)
        } : void 0
      }]
    });
  else {
    var v, x;
    i.label === "\\vec" ? (v = Pi("vec", e), x = Ai.vec[1]) : (v = s0({
      type: "textord",
      mode: i.mode,
      text: i.label
    }, e), v = ns(v), v.italic = 0, x = v.width, m && (f += v.depth)), d = E(["accent-body"], [v]);
    var b = i.label === "\\textcircled";
    b && (d.classes.push("accent-full"), f = s.height);
    var w = o;
    b || (w -= x / 2), d.style.left = L(w), i.label === "\\textcircled" && (d.style.top = ".2em"), d = te({
      positionType: "firstBaseline",
      children: [{
        type: "elem",
        elem: s
      }, {
        type: "kern",
        size: -f
      }, {
        type: "elem",
        elem: d
      }]
    });
  }
  var C = E(["mord", "katex-accent"], [d], e);
  return a ? (a.children[0] = C, a.height = Math.max(C.height, a.height), a.classes[0] = "mord", a) : C;
}, Os = (r, e) => {
  var t = r.isStretchy ? n0(r.label) : new D("mo", [We(r.label, r.mode)]), i = new D("mover", [ne(r.base, e), t]);
  return i.setAttribute("accent", "true"), i;
}, Fs = new RegExp(["\\acute", "\\grave", "\\ddot", "\\tilde", "\\bar", "\\breve", "\\check", "\\hat", "\\vec", "\\dot", "\\mathring"].map((r) => "\\" + r).join("|"));
q({
  type: "accent",
  names: ["\\acute", "\\grave", "\\ddot", "\\tilde", "\\bar", "\\breve", "\\check", "\\hat", "\\vec", "\\dot", "\\mathring", "\\widecheck", "\\widehat", "\\widetilde", "\\overrightarrow", "\\overleftarrow", "\\Overrightarrow", "\\overleftrightarrow", "\\overgroup", "\\overlinesegment", "\\overleftharpoon", "\\overrightharpoon"],
  numArgs: 1,
  handler: (r, e) => {
    var t = Lt(e[0]), i = !Fs.test(r.funcName), a = !i || r.funcName === "\\widehat" || r.funcName === "\\widetilde" || r.funcName === "\\widecheck";
    return {
      type: "accent",
      mode: r.parser.mode,
      label: r.funcName,
      isStretchy: i,
      isShifty: a,
      base: t
    };
  },
  htmlBuilder: Li,
  mathmlBuilder: Os
});
q({
  type: "accent",
  names: ["\\'", "\\`", "\\^", "\\~", "\\=", "\\u", "\\.", '\\"', "\\c", "\\r", "\\H", "\\v", "\\textcircled"],
  numArgs: 1,
  allowedInText: !0,
  allowedInMath: !0,
  // unless in strict mode
  argTypes: ["primitive"],
  handler: (r, e) => {
    var t = e[0], i = r.parser.mode;
    return i === "math" && (r.parser.settings.reportNonstrict("mathVsTextAccents", "LaTeX's accent " + r.funcName + " works only in text mode"), i = "text"), {
      type: "accent",
      mode: i,
      label: r.funcName,
      isStretchy: !1,
      isShifty: !0,
      base: t
    };
  }
});
q({
  type: "accentUnder",
  names: ["\\underleftarrow", "\\underrightarrow", "\\underleftrightarrow", "\\undergroup", "\\underlinesegment", "\\utilde"],
  numArgs: 1,
  handler: (r, e) => {
    var t = r.parser, i = r.funcName, a = e[0];
    return {
      type: "accentUnder",
      mode: t.mode,
      label: i,
      base: a
    };
  },
  htmlBuilder: (r, e) => {
    var t = ee(r.base, e), i = o0(r, e), a = r.label === "\\utilde" ? 0.12 : 0, s = te({
      positionType: "top",
      positionData: t.height,
      children: [{
        type: "elem",
        elem: i,
        wrapperClasses: ["svg-align"]
      }, {
        type: "kern",
        size: a
      }, {
        type: "elem",
        elem: t
      }]
    });
    return E(["mord", "accentunder"], [s], e);
  },
  mathmlBuilder: (r, e) => {
    var t = n0(r.label), i = new D("munder", [ne(r.base, e), t]);
    return i.setAttribute("accentunder", "true"), i;
  }
});
var jt = (r) => {
  var e = new D("mpadded", r ? [r] : []);
  return e.setAttribute("width", "+0.6em"), e.setAttribute("lspace", "0.3em"), e;
};
q({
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
  handler(r, e, t) {
    var i = r.parser, a = r.funcName;
    return {
      type: "xArrow",
      mode: i.mode,
      label: a,
      body: e[0],
      below: t[0]
    };
  },
  htmlBuilder(r, e) {
    var t = e.style, i = e.havingStyle(t.sup()), a = At(ee(r.body, i, e), e), s = r.label.slice(0, 2) === "\\x" ? "x" : "cd";
    a.classes.push(s + "-arrow-pad");
    var n;
    r.below && (i = e.havingStyle(t.sub()), n = At(ee(r.below, i, e), e), n.classes.push(s + "-arrow-pad"));
    var o = o0(r, e), h = -e.fontMetrics().axisHeight + 0.5 * o.height, u = -e.fontMetrics().axisHeight - 0.5 * o.height - 0.111;
    (a.depth > 0.25 || r.label === "\\xleftequilibrium") && (u -= a.depth);
    var m;
    if (n) {
      var f = -e.fontMetrics().axisHeight + n.height + 0.5 * o.height + 0.111;
      m = te({
        positionType: "individualShift",
        children: [{
          type: "elem",
          elem: a,
          shift: u
        }, {
          type: "elem",
          elem: o,
          shift: h,
          wrapperClasses: ["svg-align"]
        }, {
          type: "elem",
          elem: n,
          shift: f
        }]
      });
    } else
      m = te({
        positionType: "individualShift",
        children: [{
          type: "elem",
          elem: a,
          shift: u
        }, {
          type: "elem",
          elem: o,
          shift: h,
          wrapperClasses: ["svg-align"]
        }]
      });
    return E(["mrel", "x-arrow"], [m], e);
  },
  mathmlBuilder(r, e) {
    var t = n0(r.label);
    t.setAttribute("minsize", r.label.charAt(0) === "x" ? "1.75em" : "3.0em");
    var i;
    if (r.body) {
      var a = jt(ne(r.body, e));
      if (r.below) {
        var s = jt(ne(r.below, e));
        i = new D("munderover", [t, s, a]);
      } else
        i = new D("mover", [t, a]);
    } else if (r.below) {
      var n = jt(ne(r.below, e));
      i = new D("munder", [t, n]);
    } else
      i = jt(), i = new D("mover", [t, i]);
    return i;
  }
});
function Hs(r, e) {
  var t = Me(r.body, e, !0);
  return E([r.mclass], t, e);
}
function Ws(r, e) {
  var t, i = Ne(r.body, e);
  return r.mclass === "minner" ? t = new D("mpadded", i) : r.mclass === "mord" ? r.isCharacterBox ? (t = i[0], t.type = "mi") : t = new D("mi", i) : (r.isCharacterBox ? (t = i[0], t.type = "mo") : t = new D("mo", i), r.mclass === "mbin" ? (t.attributes.lspace = "0.22em", t.attributes.rspace = "0.22em") : r.mclass === "mpunct" ? (t.attributes.lspace = "0em", t.attributes.rspace = "0.17em") : (r.mclass === "mopen" || r.mclass === "mclose") && (t.attributes.lspace = "0em", t.attributes.rspace = "0em")), t;
}
q({
  type: "mclass",
  names: ["\\mathord", "\\mathbin", "\\mathrel", "\\mathopen", "\\mathclose", "\\mathpunct", "\\mathinner"],
  numArgs: 1,
  primitive: !0,
  handler(r, e) {
    var t = r.parser, i = r.funcName, a = e[0];
    return {
      type: "mclass",
      mode: t.mode,
      mclass: "m" + i.slice(5),
      body: we(a),
      isCharacterBox: et(a)
    };
  },
  htmlBuilder: Hs,
  mathmlBuilder: Ws
});
var c0 = (r) => {
  var e = r.type === "ordgroup" && r.body.length ? r.body[0] : r;
  return e.type === "atom" && (e.family === "bin" || e.family === "rel") ? "m" + e.family : "mord";
};
q({
  type: "mclass",
  names: ["\\@binrel"],
  numArgs: 2,
  handler(r, e) {
    var t = r.parser;
    return {
      type: "mclass",
      mode: t.mode,
      mclass: c0(e[0]),
      body: we(e[1]),
      isCharacterBox: et(e[1])
    };
  }
});
q({
  type: "mclass",
  names: ["\\stackrel", "\\overset", "\\underset"],
  numArgs: 2,
  handler(r, e) {
    var t = r.parser, i = r.funcName, a = e[1], s = e[0], n;
    i !== "\\stackrel" ? n = c0(a) : n = "mrel";
    var o = {
      type: "op",
      mode: a.mode,
      limits: !0,
      alwaysHandleSupSub: !0,
      parentIsSupSub: !1,
      symbol: !1,
      suppressBaseShift: i !== "\\stackrel",
      body: we(a)
    }, h = i === "\\underset" ? {
      type: "supsub",
      mode: s.mode,
      base: o,
      sub: s
    } : {
      type: "supsub",
      mode: s.mode,
      base: o,
      sup: s
    };
    return {
      type: "mclass",
      mode: t.mode,
      mclass: n,
      body: [h],
      isCharacterBox: et(h)
    };
  }
});
q({
  type: "pmb",
  names: ["\\pmb"],
  numArgs: 1,
  allowedInText: !0,
  handler(r, e) {
    var t = r.parser;
    return {
      type: "pmb",
      mode: t.mode,
      mclass: c0(e[0]),
      body: we(e[0])
    };
  },
  htmlBuilder(r, e) {
    var t = Me(r.body, e, !0), i = E([r.mclass], t, e);
    return i.style.textShadow = "0.02em 0.01em 0.04px", i;
  },
  mathmlBuilder(r, e) {
    var t = Ne(r.body, e), i = new D("mstyle", t);
    return i.setAttribute("style", "text-shadow: 0.02em 0.01em 0.04px"), i;
  }
});
var Gs = {
  ">": "\\\\cdrightarrow",
  "<": "\\\\cdleftarrow",
  "=": "\\\\cdlongequal",
  A: "\\uparrow",
  V: "\\downarrow",
  "|": "\\Vert",
  ".": "no arrow"
}, Xr = () => ({
  type: "styling",
  body: [],
  mode: "math",
  style: "display",
  resetFont: !0
}), Ur = (r) => r.type === "textord" && r.text === "@", Ys = (r, e) => (r.type === "mathord" || r.type === "atom") && r.text === e;
function Xs(r, e, t) {
  var i = Gs[r];
  switch (i) {
    case "\\\\cdrightarrow":
    case "\\\\cdleftarrow":
      return t.callFunction(i, [e[0]], [e[1]]);
    case "\\uparrow":
    case "\\downarrow": {
      var a = t.callFunction("\\\\cdleft", [e[0]], []), s = {
        type: "atom",
        text: i,
        mode: "math",
        family: "rel"
      }, n = t.callFunction("\\Big", [s], []), o = t.callFunction("\\\\cdright", [e[1]], []), h = {
        type: "ordgroup",
        mode: "math",
        body: [a, n, o]
      };
      return t.callFunction("\\\\cdparent", [h], []);
    }
    case "\\\\cdlongequal":
      return t.callFunction("\\\\cdlongequal", [], []);
    case "\\Vert": {
      var u = {
        type: "textord",
        text: "\\Vert",
        mode: "math"
      };
      return t.callFunction("\\Big", [u], []);
    }
    default:
      return {
        type: "textord",
        text: " ",
        mode: "math"
      };
  }
}
function Us(r) {
  var e = [];
  for (r.gullet.beginGroup(), r.gullet.macros.set("\\cr", "\\\\\\relax"), r.gullet.beginGroup(); ; ) {
    e.push(r.parseExpression(!1, "\\\\")), r.gullet.endGroup(), r.gullet.beginGroup();
    var t = r.fetch().text;
    if (t === "&" || t === "\\\\")
      r.consume();
    else if (t === "\\end") {
      e[e.length - 1].length === 0 && e.pop();
      break;
    } else
      throw new I("Expected \\\\ or \\cr or \\end", r.nextToken);
  }
  for (var i = [], a = [i], s = 0; s < e.length; s++) {
    for (var n = e[s], o = Xr(), h = 0; h < n.length; h++)
      if (!Ur(n[h]))
        o.body.push(n[h]);
      else {
        i.push(o), h += 1;
        var u = l0(n[h]).text, m = new Array(2);
        if (m[0] = {
          type: "ordgroup",
          mode: "math",
          body: []
        }, m[1] = {
          type: "ordgroup",
          mode: "math",
          body: []
        }, !"=|.".includes(u)) if ("<>AV".includes(u))
          for (var f = 0; f < 2; f++) {
            for (var d = !0, v = h + 1; v < n.length; v++) {
              if (Ys(n[v], u)) {
                d = !1, h = v;
                break;
              }
              if (Ur(n[v]))
                throw new I("Missing a " + u + " character to complete a CD arrow.", n[v]);
              m[f].body.push(n[v]);
            }
            if (d)
              throw new I("Missing a " + u + " character to complete a CD arrow.", n[h]);
          }
        else
          throw new I('Expected one of "<>AV=|." after @', n[h]);
        var x = Xs(u, m, r), b = {
          type: "styling",
          body: [x],
          mode: "math",
          style: "display",
          // CD is always displaystyle.
          resetFont: !0
        };
        i.push(b), o = Xr();
      }
    s % 2 === 0 ? i.push(o) : i.shift(), i = [], a.push(i);
  }
  r.gullet.endGroup(), r.gullet.endGroup();
  var w = new Array(a[0].length).fill({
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
    cols: w,
    colSeparationType: "CD",
    hLinesBeforeRow: new Array(a.length + 1).fill([])
  };
}
q({
  type: "cdlabel",
  names: ["\\\\cdleft", "\\\\cdright"],
  numArgs: 1,
  handler(r, e) {
    var t = r.parser, i = r.funcName;
    return {
      type: "cdlabel",
      mode: t.mode,
      side: i.slice(4),
      label: e[0]
    };
  },
  htmlBuilder(r, e) {
    var t = e.havingStyle(e.style.sup()), i = At(ee(r.label, t, e), e);
    return i.classes.push("cd-label-" + r.side), i.style.bottom = L(0.8 - i.depth), i.height = 0, i.depth = 0, i;
  },
  mathmlBuilder(r, e) {
    var t = new D("mrow", [ne(r.label, e)]);
    return t = new D("mpadded", [t]), t.setAttribute("width", "0"), r.side === "left" && t.setAttribute("lspace", "-1width"), t.setAttribute("voffset", "0.7em"), t = new D("mstyle", [t]), t.setAttribute("displaystyle", "false"), t.setAttribute("scriptlevel", "1"), t;
  }
});
q({
  type: "cdlabelparent",
  names: ["\\\\cdparent"],
  numArgs: 1,
  handler(r, e) {
    var t = r.parser;
    return {
      type: "cdlabelparent",
      mode: t.mode,
      fragment: e[0]
    };
  },
  htmlBuilder(r, e) {
    var t = At(ee(r.fragment, e), e);
    return t.classes.push("cd-vert-arrow"), t;
  },
  mathmlBuilder(r, e) {
    return new D("mrow", [ne(r.fragment, e)]);
  }
});
q({
  type: "textord",
  names: ["\\@char"],
  numArgs: 1,
  allowedInText: !0,
  handler(r, e) {
    var t = r.parser, i = K(e[0], "ordgroup"), a = hr(i, "\\@char has non-numeric argument"), s = parseInt(a), n;
    if (isNaN(s))
      throw new I("\\@char has non-numeric argument " + a);
    if (s < 0 || s > 1114111)
      throw new I("\\@char with invalid code point " + a);
    return s <= 65535 ? n = String.fromCharCode(s) : (s -= 65536, n = String.fromCharCode((s >> 10) + 55296, (s & 1023) + 56320)), {
      type: "textord",
      mode: t.mode,
      text: n
    };
  }
});
var Vs = (r, e) => {
  var t = Me(r.body, e.withColor(r.color), !1);
  return rt(t);
}, _s = (r, e) => {
  var t = Ne(r.body, e.withColor(r.color)), i = new D("mstyle", t);
  return i.setAttribute("mathcolor", r.color), i;
};
q({
  type: "color",
  names: ["\\textcolor"],
  numArgs: 2,
  allowedInText: !0,
  argTypes: ["color", "original"],
  handler(r, e) {
    var t = r.parser, i = K(e[0], "color-token").color, a = e[1];
    return {
      type: "color",
      mode: t.mode,
      color: i,
      body: we(a)
    };
  },
  htmlBuilder: Vs,
  mathmlBuilder: _s
});
q({
  type: "color",
  names: ["\\color"],
  numArgs: 1,
  allowedInText: !0,
  argTypes: ["color"],
  handler(r, e) {
    var t = r.parser, i = r.breakOnTokenText, a = K(e[0], "color-token").color;
    t.gullet.macros.set("\\current@color", a);
    var s = t.parseExpression(!0, i);
    return {
      type: "color",
      mode: t.mode,
      color: a,
      body: s
    };
  }
});
q({
  type: "cr",
  names: ["\\\\"],
  numArgs: 0,
  numOptionalArgs: 0,
  allowedInText: !0,
  handler(r, e, t) {
    var i = r.parser, a = i.gullet.future().text === "[" ? i.parseSizeGroup(!0) : null, s = !i.settings.displayMode || !i.settings.useStrictBehavior("newLineInDisplayMode", "In LaTeX, \\\\ or \\newline does nothing in display mode");
    return {
      type: "cr",
      mode: i.mode,
      newLine: s,
      size: a && K(a, "size").value
    };
  },
  // The following builders are called only at the top level,
  // not within tabular/array environments.
  htmlBuilder(r, e) {
    var t = E(["mspace"], [], e);
    return r.newLine && (t.classes.push("katex-newline"), r.size && (t.style.marginTop = L(ve(r.size, e)))), t;
  },
  mathmlBuilder(r, e) {
    var t = new D("mspace");
    return r.newLine && (t.setAttribute("linebreak", "newline"), r.size && t.setAttribute("height", L(ve(r.size, e)))), t;
  }
});
var _0 = {
  "\\global": "\\global",
  "\\long": "\\\\globallong",
  "\\\\globallong": "\\\\globallong",
  "\\def": "\\gdef",
  "\\gdef": "\\gdef",
  "\\edef": "\\xdef",
  "\\xdef": "\\xdef",
  "\\let": "\\\\globallet",
  "\\futurelet": "\\\\globalfuture"
}, Ni = (r) => {
  var e = r.text;
  if (/^(?:[\\{}$&#^_]|EOF)$/.test(e))
    throw new I("Expected a control sequence", r);
  return e;
}, js = (r) => {
  var e = r.gullet.popToken();
  return e.text === "=" && (e = r.gullet.popToken(), e.text === " " && (e = r.gullet.popToken())), e;
}, qi = (r, e, t, i) => {
  var a = r.gullet.macros.get(t.text);
  a == null && (t.noexpand = !0, a = {
    tokens: [t],
    numArgs: 0,
    // reproduce the same behavior in expansion
    unexpandable: !r.gullet.isExpandable(t.text)
  }), r.gullet.macros.set(e, a, i);
};
q({
  type: "internal",
  names: [
    "\\global",
    "\\long",
    "\\\\globallong"
    // can’t be entered directly
  ],
  numArgs: 0,
  allowedInText: !0,
  handler(r) {
    var e = r.parser, t = r.funcName;
    e.consumeSpaces();
    var i = e.fetch();
    if (_0[i.text])
      return (t === "\\global" || t === "\\\\globallong") && (i.text = _0[i.text]), K(e.parseFunction(), "internal");
    throw new I("Invalid token after macro prefix", i);
  }
});
q({
  type: "internal",
  names: ["\\def", "\\gdef", "\\edef", "\\xdef"],
  numArgs: 0,
  allowedInText: !0,
  primitive: !0,
  handler(r) {
    var e = r.parser, t = r.funcName, i = e.gullet.popToken(), a = i.text;
    if (/^(?:[\\{}$&#^_]|EOF)$/.test(a))
      throw new I("Expected a control sequence", i);
    for (var s = 0, n, o = [[]]; e.gullet.future().text !== "{"; )
      if (i = e.gullet.popToken(), i.text === "#") {
        if (e.gullet.future().text === "{") {
          n = e.gullet.future(), o[s].push("{");
          break;
        }
        if (i = e.gullet.popToken(), !/^[1-9]$/.test(i.text))
          throw new I('Invalid argument number "' + i.text + '"');
        if (parseInt(i.text) !== s + 1)
          throw new I('Argument number "' + i.text + '" out of order');
        s++, o.push([]);
      } else {
        if (i.text === "EOF")
          throw new I("Expected a macro definition");
        o[s].push(i.text);
      }
    var h = e.gullet.consumeArg(), u = h.tokens;
    return n && u.unshift(n), (t === "\\edef" || t === "\\xdef") && (u = e.gullet.expandTokens(u), u.reverse()), e.gullet.macros.set(a, {
      tokens: u,
      numArgs: s,
      delimiters: o
    }, t === _0[t]), {
      type: "internal",
      mode: e.mode
    };
  }
});
q({
  type: "internal",
  names: [
    "\\let",
    "\\\\globallet"
    // can’t be entered directly
  ],
  numArgs: 0,
  allowedInText: !0,
  primitive: !0,
  handler(r) {
    var e = r.parser, t = r.funcName, i = Ni(e.gullet.popToken());
    e.gullet.consumeSpaces();
    var a = js(e);
    return qi(e, i, a, t === "\\\\globallet"), {
      type: "internal",
      mode: e.mode
    };
  }
});
q({
  type: "internal",
  names: [
    "\\futurelet",
    "\\\\globalfuture"
    // can’t be entered directly
  ],
  numArgs: 0,
  allowedInText: !0,
  primitive: !0,
  handler(r) {
    var e = r.parser, t = r.funcName, i = Ni(e.gullet.popToken()), a = e.gullet.popToken(), s = e.gullet.popToken();
    return qi(e, i, s, t === "\\\\globalfuture"), e.gullet.pushToken(s), e.gullet.pushToken(a), {
      type: "internal",
      mode: e.mode
    };
  }
});
var Rt = function(e, t, i) {
  var a = me.math[e] && me.math[e].replace, s = ar(a || e, t, i);
  if (!s)
    throw new Error("Unsupported symbol " + e + " and font size " + t + ".");
  return s;
}, cr = function(e, t, i, a) {
  var s = i.havingBaseStyle(t), n = E(a.concat(s.sizingClasses(i)), [e], i), o = s.sizeMultiplier / i.sizeMultiplier;
  return n.height *= o, n.depth *= o, n.maxFontSize = s.sizeMultiplier, n;
}, Oi = function(e, t, i) {
  var a = t.havingBaseStyle(i), s = (1 - t.sizeMultiplier / a.sizeMultiplier) * t.fontMetrics().axisHeight;
  e.classes.push("delimcenter"), e.style.top = L(s), e.height -= s, e.depth += s;
}, Ks = function(e, t, i, a, s, n) {
  var o = ze(e, "Main-Regular", s, a), h = cr(o, t, a, n);
  return Oi(h, a, t), h;
}, Zs = function(e, t, i, a) {
  return ze(e, "Size" + t + "-Regular", i, a);
}, Fi = function(e, t, i, a, s, n) {
  var o = Zs(e, t, s, a), h = cr(E(["delimsizing", "size" + t], [o], a), X.TEXT, a, n);
  return i && Oi(h, a, X.TEXT), h;
}, M0 = function(e, t, i) {
  var a;
  t === "Size1-Regular" ? a = "delim-size1" : a = "delim-size4";
  var s = E(["delimsizinginner", a], [E([], [ze(e, t, i)])]);
  return {
    type: "elem",
    elem: s
  };
}, T0 = function(e, t, i) {
  var a = Xe["Size4-Regular"][e.charCodeAt(0)] ? Xe["Size4-Regular"][e.charCodeAt(0)][4] : Xe["Size1-Regular"][e.charCodeAt(0)][4], s = new lt("inner", Qa(e, Math.round(1e3 * t))), n = new Je([s], {
    width: L(a),
    height: L(t),
    // Override CSS rule `.katex svg { width: 100% }`
    style: "width:" + L(a),
    viewBox: "0 0 " + 1e3 * a + " " + Math.round(1e3 * t),
    preserveAspectRatio: "xMinYMin"
  }), o = ht([], [n], i);
  return o.height = t, o.style.height = L(t), o.style.width = L(a), {
    type: "elem",
    elem: o
  };
}, j0 = 8e-3, Kt = {
  type: "kern",
  size: -1 * j0
}, Js = /* @__PURE__ */ new Set(["|", "\\lvert", "\\rvert", "\\vert"]), Qs = /* @__PURE__ */ new Set(["\\|", "\\lVert", "\\rVert", "\\Vert"]), Hi = function(e, t, i, a, s, n) {
  var o, h, u, m, f = "", d = 0;
  o = u = m = e, h = null;
  var v = "Size1-Regular";
  e === "\\uparrow" ? u = m = "⏐" : e === "\\Uparrow" ? u = m = "‖" : e === "\\downarrow" ? o = u = "⏐" : e === "\\Downarrow" ? o = u = "‖" : e === "\\updownarrow" ? (o = "\\uparrow", u = "⏐", m = "\\downarrow") : e === "\\Updownarrow" ? (o = "\\Uparrow", u = "‖", m = "\\Downarrow") : Js.has(e) ? (u = "∣", f = "vert", d = 333) : Qs.has(e) ? (u = "∥", f = "doublevert", d = 556) : e === "[" || e === "\\lbrack" ? (o = "⎡", u = "⎢", m = "⎣", v = "Size4-Regular", f = "lbrack", d = 667) : e === "]" || e === "\\rbrack" ? (o = "⎤", u = "⎥", m = "⎦", v = "Size4-Regular", f = "rbrack", d = 667) : e === "\\lfloor" || e === "⌊" ? (u = o = "⎢", m = "⎣", v = "Size4-Regular", f = "lfloor", d = 667) : e === "\\lceil" || e === "⌈" ? (o = "⎡", u = m = "⎢", v = "Size4-Regular", f = "lceil", d = 667) : e === "\\rfloor" || e === "⌋" ? (u = o = "⎥", m = "⎦", v = "Size4-Regular", f = "rfloor", d = 667) : e === "\\rceil" || e === "⌉" ? (o = "⎤", u = m = "⎥", v = "Size4-Regular", f = "rceil", d = 667) : e === "(" || e === "\\lparen" ? (o = "⎛", u = "⎜", m = "⎝", v = "Size4-Regular", f = "lparen", d = 875) : e === ")" || e === "\\rparen" ? (o = "⎞", u = "⎟", m = "⎠", v = "Size4-Regular", f = "rparen", d = 875) : e === "\\{" || e === "\\lbrace" ? (o = "⎧", h = "⎨", m = "⎩", u = "⎪", v = "Size4-Regular") : e === "\\}" || e === "\\rbrace" ? (o = "⎫", h = "⎬", m = "⎭", u = "⎪", v = "Size4-Regular") : e === "\\lgroup" || e === "⟮" ? (o = "⎧", m = "⎩", u = "⎪", v = "Size4-Regular") : e === "\\rgroup" || e === "⟯" ? (o = "⎫", m = "⎭", u = "⎪", v = "Size4-Regular") : e === "\\lmoustache" || e === "⎰" ? (o = "⎧", m = "⎭", u = "⎪", v = "Size4-Regular") : (e === "\\rmoustache" || e === "⎱") && (o = "⎫", m = "⎩", u = "⎪", v = "Size4-Regular");
  var x = Rt(o, v, s), b = x.height + x.depth, w = Rt(u, v, s), C = w.height + w.depth, T = Rt(m, v, s), A = T.height + T.depth, $ = 0, P = 1;
  if (h !== null) {
    var z = Rt(h, v, s);
    $ = z.height + z.depth, P = 2;
  }
  var B = b + A + $, N = Math.max(0, Math.ceil((t - B) / (P * C))), F = B + N * P * C, H = a.fontMetrics().axisHeight;
  i && (H *= a.sizeMultiplier);
  var Q = F / 2 - H, G = [];
  if (f.length > 0) {
    var Z = F - b - A, U = Math.round(F * 1e3), le = es(f, Math.round(Z * 1e3)), ce = new lt(f, le), j = L(d / 1e3), _ = L(U / 1e3), V = new Je([ce], {
      width: j,
      height: _,
      viewBox: "0 0 " + d + " " + U
    }), ue = ht([], [V], a);
    ue.height = U / 1e3, ue.style.width = j, ue.style.height = _, G.push({
      type: "elem",
      elem: ue
    });
  } else {
    if (G.push(M0(m, v, s)), G.push(Kt), h === null) {
      var re = F - b - A + 2 * j0;
      G.push(T0(u, re, a));
    } else {
      var qe = (F - b - A - $) / 2 + 2 * j0;
      G.push(T0(u, qe, a)), G.push(Kt), G.push(M0(h, v, s)), G.push(Kt), G.push(T0(u, qe, a));
    }
    G.push(Kt), G.push(M0(o, v, s));
  }
  var ie = a.havingBaseStyle(X.TEXT), wt = te({
    positionType: "bottom",
    positionData: Q,
    children: G
  });
  return cr(E(["delimsizing", "mult"], [wt], ie), X.TEXT, a, n);
}, C0 = 80, A0 = 0.08, P0 = function(e, t, i, a, s) {
  var n = Ja(e, a, i), o = new lt(e, n), h = new Je([o], {
    // Note: 1000:1 ratio of viewBox to document em width.
    width: "400em",
    height: L(t),
    viewBox: "0 0 400000 " + i,
    preserveAspectRatio: "xMinYMin slice"
  });
  return ht(["hide-tail"], [h], s);
}, en = function(e, t) {
  var i = t.havingBaseSizing(), a = Ui("\\surd", e * i.sizeMultiplier, Xi, i), s = i.sizeMultiplier, n = Math.max(0, t.minRuleThickness - t.fontMetrics().sqrtRuleThickness), o, h, u, m, f;
  return a.type === "small" ? (m = 1e3 + 1e3 * n + C0, e < 1 ? s = 1 : e < 1.4 && (s = 0.7), h = (1 + n + A0) / s, u = (1 + n) / s, o = P0("sqrtMain", h, m, n, t), o.style.minWidth = "0.853em", f = 0.833 / s) : a.type === "large" ? (m = (1e3 + C0) * Et[a.size], u = (Et[a.size] + n) / s, h = (Et[a.size] + n + A0) / s, o = P0("sqrtSize" + a.size, h, m, n, t), o.style.minWidth = "1.02em", f = 1 / s) : (h = e + n + A0, u = e + n, m = Math.floor(1e3 * e + n) + C0, o = P0("sqrtTall", h, m, n, t), o.style.minWidth = "0.742em", f = 1.056), o.height = u, o.style.height = L(h), {
    span: o,
    advanceWidth: f,
    // Calculate the actual line width.
    // This actually should depend on the chosen font -- e.g. \boldmath
    // should use the thicker surd symbols from e.g. KaTeX_Main-Bold, and
    // have thicker rules.
    ruleWidth: (t.fontMetrics().sqrtRuleThickness + n) * s
  };
}, Wi = /* @__PURE__ */ new Set(["(", "\\lparen", ")", "\\rparen", "[", "\\lbrack", "]", "\\rbrack", "\\{", "\\lbrace", "\\}", "\\rbrace", "\\lfloor", "\\rfloor", "⌊", "⌋", "\\lceil", "\\rceil", "⌈", "⌉", "\\surd"]), tn = /* @__PURE__ */ new Set(["\\uparrow", "\\downarrow", "\\updownarrow", "\\Uparrow", "\\Downarrow", "\\Updownarrow", "|", "\\|", "\\vert", "\\Vert", "\\lvert", "\\rvert", "\\lVert", "\\rVert", "\\lgroup", "\\rgroup", "⟮", "⟯", "\\lmoustache", "\\rmoustache", "⎰", "⎱"]), Gi = /* @__PURE__ */ new Set(["<", ">", "\\langle", "\\rangle", "/", "\\backslash", "\\lt", "\\gt"]), Et = [0, 1.2, 1.8, 2.4, 3], Yi = function(e, t, i, a, s) {
  if (e === "<" || e === "\\lt" || e === "⟨" ? e = "\\langle" : (e === ">" || e === "\\gt" || e === "⟩") && (e = "\\rangle"), Wi.has(e) || Gi.has(e))
    return Fi(e, t, !1, i, a, s);
  if (tn.has(e))
    return Hi(e, Et[t], !1, i, a, s);
  throw new I("Illegal delimiter: '" + e + "'");
}, rn = [{
  type: "small",
  style: X.SCRIPTSCRIPT
}, {
  type: "small",
  style: X.SCRIPT
}, {
  type: "small",
  style: X.TEXT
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
}], an = [{
  type: "small",
  style: X.SCRIPTSCRIPT
}, {
  type: "small",
  style: X.SCRIPT
}, {
  type: "small",
  style: X.TEXT
}, {
  type: "stack"
}], Xi = [{
  type: "small",
  style: X.SCRIPTSCRIPT
}, {
  type: "small",
  style: X.SCRIPT
}, {
  type: "small",
  style: X.TEXT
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
}], sn = function(e) {
  if (e.type === "small")
    return "Main-Regular";
  if (e.type === "large")
    return "Size" + e.size + "-Regular";
  if (e.type === "stack")
    return "Size4-Regular";
  var t = e.type;
  throw new Error("Add support for delim type '" + t + "' here.");
}, Ui = function(e, t, i, a) {
  for (var s = Math.min(2, 3 - a.style.size), n = s; n < i.length; n++) {
    var o = i[n];
    if (o.type === "stack")
      break;
    var h = Rt(e, sn(o), "math"), u = h.height + h.depth;
    if (o.type === "small") {
      var m = a.havingBaseStyle(o.style);
      u *= m.sizeMultiplier;
    }
    if (u > t)
      return o;
  }
  return i[i.length - 1];
}, K0 = function(e, t, i, a, s, n) {
  e === "<" || e === "\\lt" || e === "⟨" ? e = "\\langle" : (e === ">" || e === "\\gt" || e === "⟩") && (e = "\\rangle");
  var o;
  Gi.has(e) ? o = rn : Wi.has(e) ? o = Xi : o = an;
  var h = Ui(e, t, o, a);
  return h.type === "small" ? Ks(e, h.style, i, a, s, n) : h.type === "large" ? Fi(e, h.size, i, a, s, n) : Hi(e, t, i, a, s, n);
}, z0 = function(e, t, i, a, s, n) {
  var o = a.fontMetrics().axisHeight * a.sizeMultiplier, h = 901, u = 5 / a.fontMetrics().ptPerEm, m = Math.max(t - o, i + o), f = Math.max(
    // In real TeX, calculations are done using integral values which are
    // 65536 per pt, or 655360 per em. So, the division here truncates in
    // TeX but doesn't here, producing different results. If we wanted to
    // exactly match TeX's calculation, we could do
    //   Math.floor(655360 * maxDistFromAxis / 500) *
    //    delimiterFactor / 655360
    // (To see the difference, compare
    //    x^{x^{\left(\rule{0.1em}{0.68em}\right)}}
    // in TeX and KaTeX)
    m / 500 * h,
    2 * m - u
  );
  return K0(e, f, !0, a, s, n);
}, Vr = {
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
}, nn = /* @__PURE__ */ new Set(["(", "\\lparen", ")", "\\rparen", "[", "\\lbrack", "]", "\\rbrack", "\\{", "\\lbrace", "\\}", "\\rbrace", "\\lfloor", "\\rfloor", "⌊", "⌋", "\\lceil", "\\rceil", "⌈", "⌉", "<", ">", "\\langle", "⟨", "\\rangle", "⟩", "\\lt", "\\gt", "\\lvert", "\\rvert", "\\lVert", "\\rVert", "\\lgroup", "\\rgroup", "⟮", "⟯", "\\lmoustache", "\\rmoustache", "⎰", "⎱", "/", "\\backslash", "|", "\\vert", "\\|", "\\Vert", "\\uparrow", "\\Uparrow", "\\downarrow", "\\Downarrow", "\\updownarrow", "\\Updownarrow", "."]);
function _r(r) {
  return "isMiddle" in r;
}
function u0(r, e) {
  var t = h0(r);
  if (t && nn.has(t.text))
    return t;
  throw t ? new I("Invalid delimiter '" + t.text + "' after '" + e.funcName + "'", r) : new I("Invalid delimiter type '" + r.type + "'", r);
}
q({
  type: "delimsizing",
  names: ["\\bigl", "\\Bigl", "\\biggl", "\\Biggl", "\\bigr", "\\Bigr", "\\biggr", "\\Biggr", "\\bigm", "\\Bigm", "\\biggm", "\\Biggm", "\\big", "\\Big", "\\bigg", "\\Bigg"],
  numArgs: 1,
  argTypes: ["primitive"],
  handler: (r, e) => {
    var t = u0(Lt(e[0]), r);
    return {
      type: "delimsizing",
      mode: r.parser.mode,
      size: Vr[r.funcName].size,
      mclass: Vr[r.funcName].mclass,
      delim: t.text
    };
  },
  htmlBuilder: (r, e) => r.delim === "." ? E([r.mclass]) : Yi(r.delim, r.size, e, r.mode, [r.mclass]),
  mathmlBuilder: (r) => {
    var e = [];
    r.delim !== "." && e.push(We(r.delim, r.mode));
    var t = new D("mo", e);
    r.mclass === "mopen" || r.mclass === "mclose" ? t.setAttribute("fence", "true") : t.setAttribute("fence", "false"), t.setAttribute("stretchy", "true");
    var i = L(Et[r.size]);
    return t.setAttribute("minsize", i), t.setAttribute("maxsize", i), t;
  }
});
function jr(r) {
  if (!r.body)
    throw new Error("Bug: The leftright ParseNode wasn't fully parsed.");
}
q({
  type: "leftright-right",
  names: ["\\right"],
  numArgs: 1,
  primitive: !0,
  handler: (r, e) => {
    var t = r.parser.gullet.macros.get("\\current@color");
    if (t && typeof t != "string")
      throw new I("\\current@color set to non-string in \\right");
    return {
      type: "leftright-right",
      mode: r.parser.mode,
      delim: u0(e[0], r).text,
      color: t
      // undefined if not set via \color
    };
  }
});
q({
  type: "leftright",
  names: ["\\left"],
  numArgs: 1,
  primitive: !0,
  handler: (r, e) => {
    var t = u0(e[0], r), i = r.parser;
    ++i.leftrightDepth;
    var a = i.parseExpression(!1);
    --i.leftrightDepth, i.expect("\\right", !1);
    var s = K(i.parseFunction(), "leftright-right");
    return {
      type: "leftright",
      mode: i.mode,
      body: a,
      left: t.text,
      right: s.delim,
      rightColor: s.color
    };
  },
  htmlBuilder: (r, e) => {
    jr(r);
    for (var t = Me(r.body, e, !0, ["mopen", "mclose"]), i = 0, a = 0, s = !1, n = 0; n < t.length; n++) {
      var o = t[n];
      _r(o) ? s = !0 : (i = Math.max(t[n].height, i), a = Math.max(t[n].depth, a));
    }
    i *= e.sizeMultiplier, a *= e.sizeMultiplier;
    var h;
    if (r.left === "." ? h = Nt(e, ["mopen"]) : h = z0(r.left, i, a, e, r.mode, ["mopen"]), t.unshift(h), s)
      for (var u = 1; u < t.length; u++) {
        var m = t[u];
        if (_r(m)) {
          var f = m.isMiddle;
          t[u] = z0(f.delim, i, a, f.options, r.mode, []);
        }
      }
    var d;
    if (r.right === ".")
      d = Nt(e, ["mclose"]);
    else {
      var v = r.rightColor ? e.withColor(r.rightColor) : e;
      d = z0(r.right, i, a, v, r.mode, ["mclose"]);
    }
    return t.push(d), E(["minner"], t, e);
  },
  mathmlBuilder: (r, e) => {
    jr(r);
    var t = Ne(r.body, e);
    if (r.left !== ".") {
      var i = new D("mo", [We(r.left, r.mode)]);
      i.setAttribute("fence", "true"), t.unshift(i);
    }
    if (r.right !== ".") {
      var a = new D("mo", [We(r.right, r.mode)]);
      a.setAttribute("fence", "true"), r.rightColor && a.setAttribute("mathcolor", r.rightColor), t.push(a);
    }
    return or(t);
  }
});
q({
  type: "middle",
  names: ["\\middle"],
  numArgs: 1,
  primitive: !0,
  handler: (r, e) => {
    var t = u0(e[0], r);
    if (!r.parser.leftrightDepth)
      throw new I("\\middle without preceding \\left", t);
    return {
      type: "middle",
      mode: r.parser.mode,
      delim: t.text
    };
  },
  htmlBuilder: (r, e) => {
    var t;
    return r.delim === "." ? t = Nt(e, []) : (t = Yi(r.delim, 1, e, r.mode, []), t.isMiddle = {
      delim: r.delim,
      options: e
    }), t;
  },
  mathmlBuilder: (r, e) => {
    var t = r.delim === "\\vert" || r.delim === "|" ? We("|", "text") : We(r.delim, r.mode), i = new D("mo", [t]);
    return i.setAttribute("fence", "true"), i.setAttribute("lspace", "0.05em"), i.setAttribute("rspace", "0.05em"), i;
  }
});
var on = (r, e) => {
  var t = At(ee(r.body, e), e), i = r.label.slice(1), a = e.sizeMultiplier, s, n, o = et(r.body);
  if (i === "sout")
    s = E(["katex-stretchy", "katex-sout"]), s.height = e.fontMetrics().defaultRuleThickness / a, n = -0.5 * e.fontMetrics().xHeight;
  else if (i === "phase") {
    var h = ve({
      number: 0.6,
      unit: "pt"
    }, e), u = ve({
      number: 0.35,
      unit: "ex"
    }, e), m = e.havingBaseSizing();
    a = a / m.sizeMultiplier;
    var f = t.height + t.depth + h + u;
    t.style.paddingLeft = L(f / 2 + h);
    var d = Math.floor(1e3 * f * a), v = Ka(d), x = new Je([new lt("phase", v)], {
      width: "400em",
      height: L(d / 1e3),
      viewBox: "0 0 400000 " + d,
      preserveAspectRatio: "xMinYMin slice"
    });
    s = ht(["hide-tail"], [x], e), s.style.height = L(f), n = t.depth + h + u;
  } else {
    /cancel/.test(i) ? o || t.classes.push("cancel-pad") : i === "angl" ? t.classes.push("anglpad") : t.classes.push("boxpad");
    var b, w, C = 0;
    /box/.test(i) ? (C = Math.max(
      e.fontMetrics().fboxrule,
      // default
      e.minRuleThickness
    ), b = e.fontMetrics().fboxsep + (i === "colorbox" ? 0 : C), w = b) : i === "angl" ? (C = Math.max(e.fontMetrics().defaultRuleThickness, e.minRuleThickness), b = 4 * C, w = Math.max(0, 0.25 - t.depth)) : (b = o ? 0.2 : 0, w = b), s = Is(t, i, b, w, e), /fbox|boxed|fcolorbox/.test(i) ? (s.style.borderStyle = "solid", s.style.borderWidth = L(C)) : i === "angl" && C !== 0.049 && (s.style.borderTopWidth = L(C), s.style.borderRightWidth = L(C)), n = t.depth + w, r.backgroundColor && (s.style.backgroundColor = r.backgroundColor, r.borderColor && (s.style.borderColor = r.borderColor));
  }
  var T;
  if (r.backgroundColor)
    T = te({
      positionType: "individualShift",
      children: [
        // Put the color background behind inner;
        {
          type: "elem",
          elem: s,
          shift: n
        },
        {
          type: "elem",
          elem: t,
          shift: 0
        }
      ]
    });
  else {
    var A = /cancel|phase/.test(i) ? ["svg-align"] : [];
    T = te({
      positionType: "individualShift",
      children: [
        // Write the \cancel stroke on top of inner.
        {
          type: "elem",
          elem: t,
          shift: 0
        },
        {
          type: "elem",
          elem: s,
          shift: n,
          wrapperClasses: A
        }
      ]
    });
  }
  return /cancel/.test(i) && (T.height = t.height, T.depth = t.depth), /cancel/.test(i) && !o ? E(["mord", "cancel-lap"], [T], e) : E(["mord"], [T], e);
}, ln = (r, e) => {
  var t, i = new D(r.label.includes("colorbox") ? "mpadded" : "menclose", [ne(r.body, e)]);
  switch (r.label) {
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
      if (t = e.fontMetrics().fboxsep * e.fontMetrics().ptPerEm, i.setAttribute("width", "+" + 2 * t + "pt"), i.setAttribute("height", "+" + 2 * t + "pt"), i.setAttribute("lspace", t + "pt"), i.setAttribute("voffset", t + "pt"), r.label === "\\fcolorbox") {
        var a = Math.max(
          e.fontMetrics().fboxrule,
          // default
          e.minRuleThickness
        );
        i.setAttribute("style", "border: " + L(a) + " solid " + r.borderColor);
      }
      break;
    case "\\xcancel":
      i.setAttribute("notation", "updiagonalstrike downdiagonalstrike");
      break;
  }
  return r.backgroundColor && i.setAttribute("mathbackground", r.backgroundColor), i;
};
q({
  type: "enclose",
  names: ["\\colorbox"],
  numArgs: 2,
  allowedInText: !0,
  argTypes: ["color", "hbox"],
  handler(r, e, t) {
    var i = r.parser, a = r.funcName, s = K(e[0], "color-token").color, n = e[1];
    return {
      type: "enclose",
      mode: i.mode,
      label: a,
      backgroundColor: s,
      body: n
    };
  },
  htmlBuilder: on,
  mathmlBuilder: ln
});
q({
  type: "enclose",
  names: ["\\fcolorbox"],
  numArgs: 3,
  allowedInText: !0,
  argTypes: ["color", "color", "hbox"],
  handler(r, e, t) {
    var i = r.parser, a = r.funcName, s = K(e[0], "color-token").color, n = K(e[1], "color-token").color, o = e[2];
    return {
      type: "enclose",
      mode: i.mode,
      label: a,
      backgroundColor: n,
      borderColor: s,
      body: o
    };
  }
});
q({
  type: "enclose",
  names: ["\\fbox"],
  numArgs: 1,
  argTypes: ["hbox"],
  allowedInText: !0,
  handler(r, e) {
    var t = r.parser;
    return {
      type: "enclose",
      mode: t.mode,
      label: "\\fbox",
      body: e[0]
    };
  }
});
q({
  type: "enclose",
  names: ["\\cancel", "\\bcancel", "\\xcancel", "\\phase"],
  numArgs: 1,
  handler(r, e) {
    var t = r.parser, i = r.funcName, a = e[0];
    return {
      type: "enclose",
      mode: t.mode,
      label: i,
      body: a
    };
  }
});
q({
  type: "enclose",
  names: ["\\sout"],
  numArgs: 1,
  allowedInText: !0,
  handler(r, e) {
    var t = r.parser, i = r.funcName;
    t.mode === "math" && t.settings.reportNonstrict("mathVsSout", "LaTeX's \\sout works only in text mode");
    var a = e[0];
    return {
      type: "enclose",
      mode: t.mode,
      label: i,
      body: a
    };
  }
});
q({
  type: "enclose",
  names: ["\\angl"],
  numArgs: 1,
  argTypes: ["hbox"],
  allowedInText: !1,
  handler(r, e) {
    var t = r.parser;
    return {
      type: "enclose",
      mode: t.mode,
      label: "\\angl",
      body: e[0]
    };
  }
});
var Vi = {};
function Ue(r) {
  for (var e = r.type, t = r.names, i = r.props, a = r.handler, s = r.htmlBuilder, n = r.mathmlBuilder, o = {
    type: e,
    numArgs: i.numArgs || 0,
    allowedInText: !1,
    numOptionalArgs: 0,
    handler: a
  }, h = 0; h < t.length; ++h)
    Vi[t[h]] = o;
  s && (Bt[e] = s), n && (Dt[e] = n);
}
var _i = {};
function g(r, e) {
  _i[r] = e;
}
class Ee {
  // End offset, zero-based exclusive.
  constructor(e, t, i) {
    this.lexer = void 0, this.start = void 0, this.end = void 0, this.lexer = e, this.start = t, this.end = i;
  }
  /**
   * Merges two `SourceLocation`s from location providers, given they are
   * provided in order of appearance.
   * - Returns the first one's location if only the first is provided.
   * - Returns a merged range of the first and the last if both are provided
   *   and their lexers match.
   * - Otherwise, returns null.
   */
  static range(e, t) {
    return t ? !e || !e.loc || !t.loc || e.loc.lexer !== t.loc.lexer ? null : new Ee(e.loc.lexer, e.loc.start, t.loc.end) : e && e.loc;
  }
}
class Be {
  // used in \noexpand
  constructor(e, t) {
    this.text = void 0, this.loc = void 0, this.noexpand = void 0, this.treatAsRelax = void 0, this.text = e, this.loc = t;
  }
  /**
   * Given a pair of tokens (this and endToken), compute a `Token` encompassing
   * the whole input range enclosed by these two.
   */
  range(e, t) {
    return new Be(t, Ee.range(this, e));
  }
}
function Kr(r) {
  var e = [];
  r.consumeSpaces();
  var t = r.fetch().text;
  for (t === "\\relax" && (r.consume(), r.consumeSpaces(), t = r.fetch().text); t === "\\hline" || t === "\\hdashline"; )
    r.consume(), e.push(t === "\\hdashline"), r.consumeSpaces(), t = r.fetch().text;
  return e;
}
var d0 = (r) => {
  var e = r.parser.settings;
  if (!e.displayMode)
    throw new I("{" + r.envName + "} can be used only in display mode.");
}, hn = /* @__PURE__ */ new Set(["gather", "gather*"]);
function ur(r) {
  if (!r.includes("ed"))
    return !r.includes("*");
}
function dt(r, e, t) {
  var i = e.hskipBeforeAndAfter, a = e.addJot, s = e.cols, n = e.arraystretch, o = e.colSeparationType, h = e.autoTag, u = e.singleRow, m = e.emptySingleRow, f = e.maxNumCols, d = e.leqno;
  if (r.gullet.beginGroup(), u || r.gullet.macros.set("\\cr", "\\\\\\relax"), !n) {
    var v = r.gullet.expandMacroAsText("\\arraystretch");
    if (v == null)
      n = 1;
    else if (n = parseFloat(v), !n || n < 0)
      throw new I("Invalid \\arraystretch: " + v);
  }
  r.gullet.beginGroup();
  var x = [], b = [x], w = [], C = [], T = h != null ? [] : void 0;
  function A() {
    h && r.gullet.macros.set("\\@eqnsw", "1", !0);
  }
  function $() {
    T && (r.gullet.macros.get("\\df@tag") ? (T.push(r.subparse([new Be("\\df@tag")])), r.gullet.macros.set("\\df@tag", void 0, !0)) : T.push(!!h && r.gullet.macros.get("\\@eqnsw") === "1"));
  }
  for (A(), C.push(Kr(r)); ; ) {
    var P = r.parseExpression(!1, u ? "\\end" : "\\\\");
    r.gullet.endGroup(), r.gullet.beginGroup();
    var z = {
      type: "ordgroup",
      mode: r.mode,
      body: P
    };
    t && (z = {
      type: "styling",
      mode: r.mode,
      style: t,
      resetFont: !0,
      body: [z]
    }), x.push(z);
    var B = r.fetch().text;
    if (B === "&") {
      if (f && x.length === f) {
        if (u || o)
          throw new I("Too many tab characters: &", r.nextToken);
        r.settings.reportNonstrict("textEnv", "Too few columns specified in the {array} column argument.");
      }
      r.consume();
    } else if (B === "\\end") {
      $(), x.length === 1 && z.type === "styling" && z.body.length === 1 && z.body[0].type === "ordgroup" && z.body[0].body.length === 0 && (b.length > 1 || !m) && !Array.isArray(T == null ? void 0 : T[T.length - 1]) && b.pop(), C.length < b.length + 1 && C.push([]);
      break;
    } else if (B === "\\\\") {
      r.consume();
      var N = void 0;
      r.gullet.future().text !== " " && (N = r.parseSizeGroup(!0)), w.push(N ? N.value : null), $(), C.push(Kr(r)), x = [], b.push(x), A();
    } else
      throw new I("Expected & or \\\\ or \\cr or \\end", r.nextToken);
  }
  return r.gullet.endGroup(), r.gullet.endGroup(), {
    type: "array",
    mode: r.mode,
    addJot: a,
    arraystretch: n,
    body: b,
    cols: s,
    rowGaps: w,
    hskipBeforeAndAfter: i,
    hLinesBeforeRow: C,
    colSeparationType: o,
    tags: T,
    leqno: d
  };
}
function dr(r) {
  return r.slice(0, 1) === "d" ? "display" : "text";
}
var Ve = function(e, t) {
  var i, a, s = e.body.length, n = e.hLinesBeforeRow, o = 0, h = new Array(s), u = [], m = Math.max(
    // From LaTeX \showthe\arrayrulewidth. Equals 0.04 em.
    t.fontMetrics().arrayRuleWidth,
    t.minRuleThickness
  ), f = 1 / t.fontMetrics().ptPerEm, d = 5 * f;
  if (e.colSeparationType && e.colSeparationType === "small") {
    var v = t.havingStyle(X.SCRIPT).sizeMultiplier;
    d = 0.2778 * (v / t.sizeMultiplier);
  }
  var x = e.colSeparationType === "CD" ? ve({
    number: 3,
    unit: "ex"
  }, t) : 12 * f, b = 3 * f, w = e.arraystretch * x, C = 0.7 * w, T = 0.3 * w, A = 0;
  function $(Gt) {
    for (var Yt = 0; Yt < Gt.length; ++Yt)
      Yt > 0 && (A += 0.25), u.push({
        pos: A,
        isDashed: Gt[Yt]
      });
  }
  for ($(n[0]), i = 0; i < e.body.length; ++i) {
    var P = e.body[i], z = C, B = T;
    o < P.length && (o = P.length);
    var N = {
      cells: new Array(P.length),
      height: 0,
      depth: 0,
      pos: 0
    };
    for (a = 0; a < P.length; ++a) {
      var F = ee(P[a], t);
      B < F.depth && (B = F.depth), z < F.height && (z = F.height), N.cells[a] = F;
    }
    var H = e.rowGaps[i], Q = 0;
    H && (Q = ve(H, t), Q > 0 && (Q += T, B < Q && (B = Q), Q = 0)), e.addJot && i < e.body.length - 1 && (B += b), N.height = z, N.depth = B, A += z, N.pos = A, A += B + Q, h[i] = N, $(n[i + 1]);
  }
  var G = A / 2 + t.fontMetrics().axisHeight, Z = e.cols || [], U = [], le, ce, j = [];
  if (e.tags && e.tags.some((Gt) => Gt))
    for (i = 0; i < s; ++i) {
      var _ = h[i], V = _.pos - G, ue = e.tags[i], re = void 0;
      ue === !0 ? re = E(["eqn-num"], [], t) : ue === !1 ? re = E([], [], t) : re = E([], Me(ue, t, !0), t), re.depth = _.depth, re.height = _.height, j.push({
        type: "elem",
        elem: re,
        shift: V
      });
    }
  for (
    a = 0, ce = 0;
    // Continue while either there are more columns or more column
    // descriptions, so trailing separators don't get lost.
    a < o || ce < Z.length;
    ++a, ++ce
  ) {
    for (var qe, ie = Z[ce], wt = !0; ((wr = ie) == null ? void 0 : wr.type) === "separator"; ) {
      var wr;
      if (wt || (le = E(["arraycolsep"], []), le.style.width = L(t.fontMetrics().doubleRuleSep), U.push(le)), ie.separator === "|" || ie.separator === ":") {
        var va = ie.separator === "|" ? "solid" : "dashed", xt = E(["vertical-separator"], [], t);
        xt.style.height = L(A), xt.style.borderRightWidth = L(m), xt.style.borderRightStyle = va, xt.style.margin = "0 " + L(-m / 2);
        var xr = A - G;
        xr && (xt.style.verticalAlign = L(-xr)), U.push(xt);
      } else
        throw new I("Invalid separator type: " + ie.separator);
      ce++, ie = Z[ce], wt = !1;
    }
    if (!(a >= o)) {
      var kt = void 0;
      if (a > 0 || e.hskipBeforeAndAfter) {
        var kr, Sr;
        kt = (kr = (Sr = ie) == null ? void 0 : Sr.pregap) != null ? kr : d, kt !== 0 && (le = E(["arraycolsep"], []), le.style.width = L(kt), U.push(le));
      }
      var Mr = [];
      for (i = 0; i < s; ++i) {
        var Ft = h[i], Ht = Ft.cells[a];
        if (Ht) {
          var ya = Ft.pos - G;
          Ht.depth = Ft.depth, Ht.height = Ft.height, Mr.push({
            type: "elem",
            elem: Ht,
            shift: ya
          });
        }
      }
      var ba = te({
        positionType: "individualShift",
        children: Mr
      }), wa = E(["col-align-" + (((qe = ie) == null ? void 0 : qe.align) || "c")], [ba]);
      if (U.push(wa), a < o - 1 || e.hskipBeforeAndAfter) {
        var Tr, Cr;
        kt = (Tr = (Cr = ie) == null ? void 0 : Cr.postgap) != null ? Tr : d, kt !== 0 && (le = E(["arraycolsep"], []), le.style.width = L(kt), U.push(le));
      }
    }
  }
  var Wt = E(["mtable"], U);
  if (u.length > 0) {
    for (var xa = Ct("katex-hline", t, m), ka = Ct("katex-hdashline", t, m), g0 = [{
      type: "elem",
      elem: Wt,
      shift: 0
    }]; u.length > 0; ) {
      var Ar = u.pop(), Pr = Ar.pos - G;
      Ar.isDashed ? g0.push({
        type: "elem",
        elem: ka,
        shift: Pr
      }) : g0.push({
        type: "elem",
        elem: xa,
        shift: Pr
      });
    }
    Wt = te({
      positionType: "individualShift",
      children: g0
    });
  }
  if (j.length === 0)
    return E(["mord"], [Wt], t);
  var Sa = te({
    positionType: "individualShift",
    children: j
  }), Ma = E(["katex-tag"], [Sa], t);
  return rt([Wt, Ma]);
}, cn = {
  c: "center ",
  l: "left ",
  r: "right "
}, _e = function(e, t) {
  for (var i = [], a = new D("mtd", [], ["mtr-glue"]), s = new D("mtd", [], ["mml-eqn-num"]), n = 0; n < e.body.length; n++) {
    for (var o = e.body[n], h = [], u = 0; u < o.length; u++)
      h.push(new D("mtd", [ne(o[u], t)]));
    e.tags && e.tags[n] && (h.unshift(a), h.push(a), e.leqno ? h.unshift(s) : h.push(s)), i.push(new D("mtr", h));
  }
  var m = new D("mtable", i), f = e.arraystretch === 0.5 ? 0.1 : 0.16 + e.arraystretch - 1 + (e.addJot ? 0.09 : 0);
  m.setAttribute("rowspacing", L(f));
  var d = "", v = "";
  if (e.cols && e.cols.length > 0) {
    var x = e.cols, b = "", w = !1, C = 0, T = x.length;
    x[0].type === "separator" && (d += "top ", C = 1), x[x.length - 1].type === "separator" && (d += "bottom ", T -= 1);
    for (var A = C; A < T; A++) {
      var $ = x[A];
      $.type === "align" ? (v += cn[$.align], w && (b += "none "), w = !0) : $.type === "separator" && w && (b += $.separator === "|" ? "solid " : "dashed ", w = !1);
    }
    m.setAttribute("columnalign", v.trim()), /[sd]/.test(b) && m.setAttribute("columnlines", b.trim());
  }
  if (e.colSeparationType === "align") {
    for (var P = e.cols || [], z = "", B = 1; B < P.length; B++)
      z += B % 2 ? "0em " : "1em ";
    m.setAttribute("columnspacing", z.trim());
  } else e.colSeparationType === "alignat" || e.colSeparationType === "gather" ? m.setAttribute("columnspacing", "0em") : e.colSeparationType === "small" ? m.setAttribute("columnspacing", "0.2778em") : e.colSeparationType === "CD" ? m.setAttribute("columnspacing", "0.5em") : m.setAttribute("columnspacing", "1em");
  var N = "", F = e.hLinesBeforeRow;
  d += F[0].length > 0 ? "left " : "", d += F[F.length - 1].length > 0 ? "right " : "";
  for (var H = 1; H < F.length - 1; H++)
    N += F[H].length === 0 ? "none " : F[H][0] ? "dashed " : "solid ";
  return /[sd]/.test(N) && m.setAttribute("rowlines", N.trim()), d !== "" && (m = new D("menclose", [m]), m.setAttribute("notation", d.trim())), e.arraystretch && e.arraystretch < 1 && (m = new D("mstyle", [m]), m.setAttribute("scriptlevel", "1")), m;
}, ji = function(e, t) {
  e.envName.includes("ed") || d0(e);
  var i = [], a = e.envName === "split", s = dt(e.parser, {
    cols: i,
    addJot: !0,
    autoTag: a ? void 0 : ur(e.envName),
    emptySingleRow: !0,
    colSeparationType: e.envName.includes("at") ? "alignat" : "align",
    maxNumCols: a ? 2 : void 0,
    leqno: e.parser.settings.leqno
  }, "display"), n = 0, o = 0, h = {
    type: "ordgroup",
    mode: e.mode,
    body: []
  };
  if (t[0] && t[0].type === "ordgroup") {
    var u = "Number of columns should be a positive integer", m = hr(t[0], u);
    if (!/^[0-9]+$/.test(m) || Number(m) < 1)
      throw new I(u, t[0]);
    n = Number(m), o = n * 2;
  }
  var f = !o;
  s.body.forEach(function(b) {
    for (var w = 1; w < b.length; w += 2) {
      var C = K(b[w], "styling"), T = K(C.body[0], "ordgroup");
      T.body.unshift(h);
    }
    if (f)
      o < b.length && (o = b.length);
    else {
      var A = b.length / 2;
      if (n < A)
        throw new I("Too many math in a row: " + ("expected " + n + ", but got " + A), b[0]);
    }
  });
  for (var d = 0; d < o; ++d) {
    var v = "r", x = 0;
    d % 2 === 1 ? v = "l" : d > 0 && f && (x = 1), i[d] = {
      type: "align",
      align: v,
      pregap: x,
      postgap: 0
    };
  }
  return s.colSeparationType = f ? "align" : "alignat", s;
};
Ue({
  type: "array",
  names: ["array", "darray"],
  props: {
    numArgs: 1
  },
  handler(r, e) {
    var t = h0(e[0]), i = t ? [e[0]] : K(e[0], "ordgroup").body, a = i.map(function(n) {
      var o = l0(n), h = o.text;
      if ("lcr".includes(h))
        return {
          type: "align",
          align: h
        };
      if (h === "|")
        return {
          type: "separator",
          separator: "|"
        };
      if (h === ":")
        return {
          type: "separator",
          separator: ":"
        };
      throw new I("Unknown column alignment: " + h, n);
    }), s = {
      cols: a,
      hskipBeforeAndAfter: !0,
      // \@preamble in lttab.dtx
      maxNumCols: a.length
    };
    return dt(r.parser, s, dr(r.envName));
  },
  htmlBuilder: Ve,
  mathmlBuilder: _e
});
Ue({
  type: "array",
  names: ["matrix", "pmatrix", "bmatrix", "Bmatrix", "vmatrix", "Vmatrix", "matrix*", "pmatrix*", "bmatrix*", "Bmatrix*", "vmatrix*", "Vmatrix*"],
  props: {
    numArgs: 0
  },
  handler(r) {
    var e = {
      matrix: null,
      pmatrix: ["(", ")"],
      bmatrix: ["[", "]"],
      Bmatrix: ["\\{", "\\}"],
      vmatrix: ["|", "|"],
      Vmatrix: ["\\Vert", "\\Vert"]
    }[r.envName.replace("*", "")], t = "c", i = {
      hskipBeforeAndAfter: !1,
      cols: [{
        type: "align",
        align: t
      }]
    };
    if (r.envName.charAt(r.envName.length - 1) === "*") {
      var a = r.parser;
      if (a.consumeSpaces(), a.fetch().text === "[") {
        if (a.consume(), a.consumeSpaces(), t = a.fetch().text, !"lcr".includes(t))
          throw new I("Expected l or c or r", a.nextToken);
        a.consume(), a.consumeSpaces(), a.expect("]"), a.consume(), i.cols = [{
          type: "align",
          align: t
        }];
      }
    }
    var s = dt(r.parser, i, dr(r.envName)), n = Math.max(0, ...s.body.map((o) => o.length));
    return s.cols = new Array(n).fill({
      type: "align",
      align: t
    }), e ? {
      type: "leftright",
      mode: r.mode,
      body: [s],
      left: e[0],
      right: e[1],
      rightColor: void 0
      // \right uninfluenced by \color in array
    } : s;
  },
  htmlBuilder: Ve,
  mathmlBuilder: _e
});
Ue({
  type: "array",
  names: ["smallmatrix"],
  props: {
    numArgs: 0
  },
  handler(r) {
    var e = {
      arraystretch: 0.5
    }, t = dt(r.parser, e, "script");
    return t.colSeparationType = "small", t;
  },
  htmlBuilder: Ve,
  mathmlBuilder: _e
});
Ue({
  type: "array",
  names: ["subarray"],
  props: {
    numArgs: 1
  },
  handler(r, e) {
    var t = h0(e[0]), i = t ? [e[0]] : K(e[0], "ordgroup").body, a = i.map(function(o) {
      var h = l0(o), u = h.text;
      if ("lc".includes(u))
        return {
          type: "align",
          align: u
        };
      throw new I("Unknown column alignment: " + u, o);
    });
    if (a.length > 1)
      throw new I("{subarray} can contain only one column");
    var s = {
      cols: a,
      hskipBeforeAndAfter: !1,
      arraystretch: 0.5
    }, n = dt(r.parser, s, "script");
    if (n.body.length > 0 && n.body[0].length > 1)
      throw new I("{subarray} can contain only one column");
    return n;
  },
  htmlBuilder: Ve,
  mathmlBuilder: _e
});
Ue({
  type: "array",
  names: ["cases", "dcases", "rcases", "drcases"],
  props: {
    numArgs: 0
  },
  handler(r) {
    var e = {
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
    }, t = dt(r.parser, e, dr(r.envName));
    return {
      type: "leftright",
      mode: r.mode,
      body: [t],
      left: r.envName.includes("r") ? "." : "\\{",
      right: r.envName.includes("r") ? "\\}" : ".",
      rightColor: void 0
    };
  },
  htmlBuilder: Ve,
  mathmlBuilder: _e
});
Ue({
  type: "array",
  names: ["align", "align*", "aligned", "split"],
  props: {
    numArgs: 0
  },
  handler: ji,
  htmlBuilder: Ve,
  mathmlBuilder: _e
});
Ue({
  type: "array",
  names: ["gathered", "gather", "gather*"],
  props: {
    numArgs: 0
  },
  handler(r) {
    hn.has(r.envName) && d0(r);
    var e = {
      cols: [{
        type: "align",
        align: "c"
      }],
      addJot: !0,
      colSeparationType: "gather",
      autoTag: ur(r.envName),
      emptySingleRow: !0,
      leqno: r.parser.settings.leqno
    };
    return dt(r.parser, e, "display");
  },
  htmlBuilder: Ve,
  mathmlBuilder: _e
});
Ue({
  type: "array",
  names: ["alignat", "alignat*", "alignedat"],
  props: {
    numArgs: 1
  },
  handler: ji,
  htmlBuilder: Ve,
  mathmlBuilder: _e
});
Ue({
  type: "array",
  names: ["equation", "equation*"],
  props: {
    numArgs: 0
  },
  handler(r) {
    d0(r);
    var e = {
      autoTag: ur(r.envName),
      emptySingleRow: !0,
      singleRow: !0,
      maxNumCols: 1,
      leqno: r.parser.settings.leqno
    };
    return dt(r.parser, e, "display");
  },
  htmlBuilder: Ve,
  mathmlBuilder: _e
});
Ue({
  type: "array",
  names: ["CD"],
  props: {
    numArgs: 0
  },
  handler(r) {
    return d0(r), Us(r.parser);
  },
  htmlBuilder: Ve,
  mathmlBuilder: _e
});
g("\\nonumber", "\\gdef\\@eqnsw{0}");
g("\\notag", "\\nonumber");
q({
  type: "text",
  // Doesn't matter what this is.
  names: ["\\hline", "\\hdashline"],
  numArgs: 0,
  allowedInText: !0,
  allowedInMath: !0,
  handler(r, e) {
    throw new I(r.funcName + " valid only within array environment");
  }
});
var Zr = Vi;
q({
  type: "environment",
  names: ["\\begin", "\\end"],
  numArgs: 1,
  argTypes: ["text"],
  handler(r, e) {
    var t = r.parser, i = r.funcName, a = e[0];
    if (a.type !== "ordgroup")
      throw new I("Invalid environment name", a);
    var s = hr(a, "Environment name should contain only text characters and spaces", !0);
    if (i === "\\begin") {
      if (!Object.prototype.hasOwnProperty.call(Zr, s))
        throw new I("No such environment: " + s, a);
      var n = Zr[s], o = t.parseArguments("\\begin{" + s + "}", n), h = o.args, u = o.optArgs, m = {
        mode: t.mode,
        envName: s,
        parser: t
      }, f = n.handler(m, h, u);
      t.expect("\\end", !1);
      var d = t.nextToken, v = K(t.parseFunction(), "environment");
      if (v.name !== s)
        throw new I("Mismatch: \\begin{" + s + "} matched by \\end{" + v.name + "}", d);
      return f;
    }
    return {
      type: "environment",
      mode: t.mode,
      name: s,
      nameGroup: a
    };
  }
});
var un = (r, e) => {
  var t = r.font, i = e.withFont(t);
  return ee(r.body, i);
}, dn = (r, e) => {
  var t = r.font, i = e.withFont(t);
  return ne(r.body, i);
}, Jr = {
  "\\Bbb": "\\mathbb",
  "\\bold": "\\mathbf",
  "\\frak": "\\mathfrak"
};
q({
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
  handler: (r, e) => {
    var t = r.parser, i = r.funcName, a = Lt(e[0]), s = i in Jr ? Jr[i] : i;
    return {
      type: "font",
      mode: t.mode,
      font: s.slice(1),
      body: a
    };
  },
  htmlBuilder: un,
  mathmlBuilder: dn
});
q({
  type: "mclass",
  names: ["\\boldsymbol", "\\bm"],
  numArgs: 1,
  handler: (r, e) => {
    var t = r.parser, i = e[0];
    return {
      type: "mclass",
      mode: t.mode,
      mclass: c0(i),
      body: [{
        type: "font",
        mode: t.mode,
        font: "boldsymbol",
        body: i
      }],
      isCharacterBox: et(i)
    };
  }
});
q({
  type: "font",
  names: ["\\rm", "\\sf", "\\tt", "\\bf", "\\it", "\\cal"],
  numArgs: 0,
  allowedInText: !0,
  handler: (r, e) => {
    var t = r.parser, i = r.funcName, a = r.breakOnTokenText, s = t.mode, n = t.parseExpression(!0, a);
    return {
      type: "font",
      mode: s,
      font: "math" + i.slice(1),
      body: {
        type: "ordgroup",
        mode: t.mode,
        body: n
      }
    };
  }
});
var mn = (r, e) => {
  var t = e.style, i = t.fracNum(), a = t.fracDen(), s;
  s = e.havingStyle(i);
  var n = ee(r.numer, s, e);
  if (r.continued) {
    var o = 8.5 / e.fontMetrics().ptPerEm, h = 3.5 / e.fontMetrics().ptPerEm;
    n.height = n.height < o ? o : n.height, n.depth = n.depth < h ? h : n.depth;
  }
  s = e.havingStyle(a);
  var u = ee(r.denom, s, e), m, f, d;
  r.hasBarLine ? (r.barSize ? (f = ve(r.barSize, e), m = Ct("frac-line", e, f)) : m = Ct("frac-line", e), f = m.height, d = m.height) : (m = null, f = 0, d = e.fontMetrics().defaultRuleThickness);
  var v, x, b;
  t.size === X.DISPLAY.size ? (v = e.fontMetrics().num1, f > 0 ? x = 3 * d : x = 7 * d, b = e.fontMetrics().denom1) : (f > 0 ? (v = e.fontMetrics().num2, x = d) : (v = e.fontMetrics().num3, x = 3 * d), b = e.fontMetrics().denom2);
  var w;
  if (m) {
    var T = e.fontMetrics().axisHeight;
    v - n.depth - (T + 0.5 * f) < x && (v += x - (v - n.depth - (T + 0.5 * f))), T - 0.5 * f - (u.height - b) < x && (b += x - (T - 0.5 * f - (u.height - b)));
    var A = -(T - 0.5 * f);
    w = te({
      positionType: "individualShift",
      children: [{
        type: "elem",
        elem: u,
        shift: b
      }, {
        type: "elem",
        elem: m,
        shift: A
      }, {
        type: "elem",
        elem: n,
        shift: -v
      }]
    });
  } else {
    var C = v - n.depth - (u.height - b);
    C < x && (v += 0.5 * (x - C), b += 0.5 * (x - C)), w = te({
      positionType: "individualShift",
      children: [{
        type: "elem",
        elem: u,
        shift: b
      }, {
        type: "elem",
        elem: n,
        shift: -v
      }]
    });
  }
  s = e.havingStyle(t), w.height *= s.sizeMultiplier / e.sizeMultiplier, w.depth *= s.sizeMultiplier / e.sizeMultiplier;
  var $;
  t.size === X.DISPLAY.size ? $ = e.fontMetrics().delim1 : t.size === X.SCRIPTSCRIPT.size ? $ = e.havingStyle(X.SCRIPT).fontMetrics().delim2 : $ = e.fontMetrics().delim2;
  var P, z;
  return r.leftDelim == null ? P = Nt(e, ["mopen"]) : P = K0(r.leftDelim, $, !0, e.havingStyle(t), r.mode, ["mopen"]), r.continued ? z = E([]) : r.rightDelim == null ? z = Nt(e, ["mclose"]) : z = K0(r.rightDelim, $, !0, e.havingStyle(t), r.mode, ["mclose"]), E(["mord"].concat(s.sizingClasses(e)), [P, E(["mfrac"], [w]), z], e);
}, fn = (r, e) => {
  var t = new D("mfrac", [ne(r.numer, e), ne(r.denom, e)]);
  if (!r.hasBarLine)
    t.setAttribute("linethickness", "0px");
  else if (r.barSize) {
    var i = ve(r.barSize, e);
    t.setAttribute("linethickness", L(i));
  }
  if (r.leftDelim != null || r.rightDelim != null) {
    var a = [];
    if (r.leftDelim != null) {
      var s = new D("mo", [new xe(r.leftDelim.replace("\\", ""))]);
      s.setAttribute("fence", "true"), a.push(s);
    }
    if (a.push(t), r.rightDelim != null) {
      var n = new D("mo", [new xe(r.rightDelim.replace("\\", ""))]);
      n.setAttribute("fence", "true"), a.push(n);
    }
    return or(a);
  }
  return t;
}, Ki = (r, e) => {
  if (!e)
    return r;
  var t = {
    type: "styling",
    mode: r.mode,
    style: e,
    body: [r]
  };
  return t;
};
q({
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
  handler: (r, e) => {
    var t = r.parser, i = r.funcName, a = e[0], s = e[1], n, o = null, h = null;
    switch (i) {
      case "\\cfrac":
      case "\\dfrac":
      case "\\frac":
      case "\\tfrac":
        n = !0;
        break;
      case "\\\\atopfrac":
        n = !1;
        break;
      case "\\dbinom":
      case "\\binom":
      case "\\tbinom":
        n = !1, o = "(", h = ")";
        break;
      case "\\\\bracefrac":
        n = !1, o = "\\{", h = "\\}";
        break;
      case "\\\\brackfrac":
        n = !1, o = "[", h = "]";
        break;
      default:
        throw new Error("Unrecognized genfrac command");
    }
    var u = i === "\\cfrac", m = null;
    return u || i.startsWith("\\d") ? m = "display" : i.startsWith("\\t") && (m = "text"), Ki({
      type: "genfrac",
      mode: t.mode,
      numer: a,
      denom: s,
      continued: u,
      hasBarLine: n,
      leftDelim: o,
      rightDelim: h,
      barSize: null
    }, m);
  },
  htmlBuilder: mn,
  mathmlBuilder: fn
});
q({
  type: "infix",
  names: ["\\over", "\\choose", "\\atop", "\\brace", "\\brack"],
  numArgs: 0,
  infix: !0,
  handler(r) {
    var e = r.parser, t = r.funcName, i = r.token, a;
    switch (t) {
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
      mode: e.mode,
      replaceWith: a,
      token: i
    };
  }
});
var Qr = ["display", "text", "script", "scriptscript"], ei = function(e) {
  var t = null;
  return e.length > 0 && (t = e, t = t === "." ? null : t), t;
};
q({
  type: "genfrac",
  names: ["\\genfrac"],
  numArgs: 6,
  allowedInArgument: !0,
  argTypes: ["math", "math", "size", "text", "math", "math"],
  handler(r, e) {
    var t = r.parser, i = e[4], a = e[5], s = Lt(e[0]), n = s.type === "atom" && s.family === "open" ? ei(s.text) : null, o = Lt(e[1]), h = o.type === "atom" && o.family === "close" ? ei(o.text) : null, u = K(e[2], "size"), m, f = null;
    u.isBlank ? m = !0 : (f = u.value, m = f.number > 0);
    var d = null, v = e[3];
    if (v.type === "ordgroup") {
      if (v.body.length > 0) {
        var x = K(v.body[0], "textord");
        d = Qr[Number(x.text)];
      }
    } else
      v = K(v, "textord"), d = Qr[Number(v.text)];
    return Ki({
      type: "genfrac",
      mode: t.mode,
      numer: i,
      denom: a,
      continued: !1,
      hasBarLine: m,
      barSize: f,
      leftDelim: n,
      rightDelim: h
    }, d);
  }
});
q({
  type: "infix",
  names: ["\\above"],
  numArgs: 1,
  argTypes: ["size"],
  infix: !0,
  handler(r, e) {
    var t = r.parser;
    r.funcName;
    var i = r.token;
    return {
      type: "infix",
      mode: t.mode,
      replaceWith: "\\\\abovefrac",
      size: K(e[0], "size").value,
      token: i
    };
  }
});
q({
  type: "genfrac",
  names: ["\\\\abovefrac"],
  numArgs: 3,
  argTypes: ["math", "size", "math"],
  handler: (r, e) => {
    var t = r.parser;
    r.funcName;
    var i = e[0], a = K(e[1], "infix").size;
    if (!a)
      throw new Error("\\\\abovefrac expected size, but got " + String(a));
    var s = e[2], n = a.number > 0;
    return {
      type: "genfrac",
      mode: t.mode,
      numer: i,
      denom: s,
      continued: !1,
      hasBarLine: n,
      barSize: a,
      leftDelim: null,
      rightDelim: null
    };
  }
});
var Zi = (r, e) => {
  var t = e.style, i, a;
  r.type === "supsub" ? (i = r.sup ? ee(r.sup, e.havingStyle(t.sup()), e) : ee(r.sub, e.havingStyle(t.sub()), e), a = K(r.base, "horizBrace")) : a = K(r, "horizBrace");
  var s = ee(a.base, e.havingBaseStyle(X.DISPLAY)), n = o0(a, e), o;
  if (a.isOver ? o = te({
    positionType: "firstBaseline",
    children: [{
      type: "elem",
      elem: s
    }, {
      type: "kern",
      size: 0.1
    }, {
      type: "elem",
      elem: n,
      wrapperClasses: ["svg-align"]
    }]
  }) : o = te({
    positionType: "bottom",
    positionData: s.depth + 0.1 + n.height,
    children: [{
      type: "elem",
      elem: n,
      wrapperClasses: ["svg-align"]
    }, {
      type: "kern",
      size: 0.1
    }, {
      type: "elem",
      elem: s
    }]
  }), i) {
    var h = E(["minner", a.isOver ? "mover" : "munder"], [o], e);
    a.isOver ? o = te({
      positionType: "firstBaseline",
      children: [{
        type: "elem",
        elem: h
      }, {
        type: "kern",
        size: 0.2
      }, {
        type: "elem",
        elem: i
      }]
    }) : o = te({
      positionType: "bottom",
      positionData: h.depth + 0.2 + i.height + i.depth,
      children: [{
        type: "elem",
        elem: i
      }, {
        type: "kern",
        size: 0.2
      }, {
        type: "elem",
        elem: h
      }]
    });
  }
  return E(["minner", a.isOver ? "mover" : "munder"], [o], e);
}, pn = (r, e) => {
  var t = n0(r.label);
  return new D(r.isOver ? "mover" : "munder", [ne(r.base, e), t]);
};
q({
  type: "horizBrace",
  names: ["\\overbrace", "\\underbrace", "\\overbracket", "\\underbracket"],
  numArgs: 1,
  handler(r, e) {
    var t = r.parser, i = r.funcName;
    return {
      type: "horizBrace",
      mode: t.mode,
      label: i,
      isOver: i.includes("\\over"),
      base: e[0]
    };
  },
  htmlBuilder: Zi,
  mathmlBuilder: pn
});
q({
  type: "href",
  names: ["\\href"],
  numArgs: 2,
  argTypes: ["url", "original"],
  allowedInText: !0,
  handler: (r, e) => {
    var t = r.parser, i = e[1], a = K(e[0], "url").url;
    return t.settings.isTrusted({
      command: "\\href",
      url: a
    }) ? {
      type: "href",
      mode: t.mode,
      href: a,
      body: we(i)
    } : t.formatUnsupportedCmd("\\href");
  },
  htmlBuilder: (r, e) => {
    var t = Me(r.body, e, !1);
    return gs(r.href, [], t, e);
  },
  mathmlBuilder: (r, e) => {
    var t = ct(r.body, e);
    return t instanceof D || (t = new D("mrow", [t])), t.setAttribute("href", r.href), t;
  }
});
q({
  type: "href",
  names: ["\\url"],
  numArgs: 1,
  argTypes: ["url"],
  allowedInText: !0,
  handler: (r, e) => {
    var t = r.parser, i = K(e[0], "url").url;
    if (!t.settings.isTrusted({
      command: "\\url",
      url: i
    }))
      return t.formatUnsupportedCmd("\\url");
    for (var a = [], s = 0; s < i.length; s++) {
      var n = i[s];
      n === "~" && (n = "\\textasciitilde"), a.push({
        type: "textord",
        mode: "text",
        text: n
      });
    }
    var o = {
      type: "text",
      mode: t.mode,
      font: "\\texttt",
      body: a
    };
    return {
      type: "href",
      mode: t.mode,
      href: i,
      body: we(o)
    };
  }
});
q({
  type: "hbox",
  names: ["\\hbox"],
  numArgs: 1,
  argTypes: ["text"],
  allowedInText: !0,
  primitive: !0,
  handler(r, e) {
    var t = r.parser;
    return {
      type: "hbox",
      mode: t.mode,
      body: we(e[0])
    };
  },
  htmlBuilder(r, e) {
    var t = Me(r.body, e.withFont(""), !1);
    return rt(t);
  },
  mathmlBuilder(r, e) {
    return new D("mrow", Ne(r.body, e.withFont("")));
  }
});
q({
  type: "html",
  names: ["\\htmlClass", "\\htmlId", "\\htmlStyle", "\\htmlData"],
  numArgs: 2,
  argTypes: ["raw", "original"],
  allowedInText: !0,
  handler: (r, e) => {
    var t = r.parser, i = r.funcName;
    r.token;
    var a = K(e[0], "raw").string, s = e[1];
    t.settings.strict && t.settings.reportNonstrict("htmlExtension", "HTML extension is disabled on strict mode");
    var n, o = {};
    switch (i) {
      case "\\htmlClass":
        o.class = a, n = {
          command: "\\htmlClass",
          class: a
        };
        break;
      case "\\htmlId":
        o.id = a, n = {
          command: "\\htmlId",
          id: a
        };
        break;
      case "\\htmlStyle":
        o.style = a, n = {
          command: "\\htmlStyle",
          style: a
        };
        break;
      case "\\htmlData": {
        for (var h = "{,}", u = [], m = "", f = 0; f < a.length; f++)
          a.startsWith(h, f) ? (m += ",", f += h.length - 1) : a[f] === "," ? (u.push(m), m = "") : m += a[f];
        u.push(m);
        for (var d = 0; d < u.length; d++) {
          var v = u[d], x = v.indexOf("=");
          if (x < 0)
            throw new I("\\htmlData key/value '" + v + "' missing equals sign");
          var b = v.slice(0, x), w = v.slice(x + 1);
          o["data-" + b.trim()] = w;
        }
        n = {
          command: "\\htmlData",
          attributes: o
        };
        break;
      }
      default:
        throw new Error("Unrecognized html command");
    }
    return t.settings.isTrusted(n) ? {
      type: "html",
      mode: t.mode,
      attributes: o,
      body: we(s)
    } : t.formatUnsupportedCmd(i);
  },
  htmlBuilder: (r, e) => {
    var t = Me(r.body, e, !1), i = ["enclosing"];
    r.attributes.class && i.push(...r.attributes.class.trim().split(/\s+/));
    var a = E(i, t, e);
    for (var s of Object.entries(r.attributes)) {
      var n = s[0], o = s[1];
      n !== "class" && a.setAttribute(n, o);
    }
    return a;
  },
  mathmlBuilder: (r, e) => ct(r.body, e)
});
q({
  type: "htmlmathml",
  names: ["\\html@mathml"],
  numArgs: 2,
  allowedInArgument: !0,
  allowedInText: !0,
  handler: (r, e) => {
    var t = r.parser;
    return {
      type: "htmlmathml",
      mode: t.mode,
      html: we(e[0]),
      mathml: we(e[1])
    };
  },
  htmlBuilder: (r, e) => {
    var t = Me(r.html, e, !1);
    return rt(t);
  },
  mathmlBuilder: (r, e) => ct(r.mathml, e)
});
var $0 = function(e) {
  if (/^[-+]? *(\d+(\.\d*)?|\.\d+)$/.test(e))
    return {
      number: +e,
      unit: "bp"
    };
  var t = /([-+]?) *(\d+(?:\.\d*)?|\.\d+) *([a-z]{2})/.exec(e);
  if (!t)
    throw new I("Invalid size: '" + e + "' in \\includegraphics");
  var i = {
    number: +(t[1] + t[2]),
    // sign + magnitude, cast to number
    unit: t[3]
  };
  if (!wi(i))
    throw new I("Invalid unit: '" + i.unit + "' in \\includegraphics.");
  return i;
};
q({
  type: "includegraphics",
  names: ["\\includegraphics"],
  numArgs: 1,
  numOptionalArgs: 1,
  argTypes: ["raw", "url"],
  allowedInText: !1,
  handler: (r, e, t) => {
    var i = r.parser, a = {
      number: 0,
      unit: "em"
    }, s = {
      number: 0.9,
      unit: "em"
    }, n = {
      number: 0,
      unit: "em"
    }, o = "";
    if (t[0])
      for (var h = K(t[0], "raw").string, u = h.split(","), m = 0; m < u.length; m++) {
        var f = u[m].split("=");
        if (f.length === 2) {
          var d = f[1].trim();
          switch (f[0].trim()) {
            case "alt":
              o = d;
              break;
            case "width":
              a = $0(d);
              break;
            case "height":
              s = $0(d);
              break;
            case "totalheight":
              n = $0(d);
              break;
            default:
              throw new I("Invalid key: '" + f[0] + "' in \\includegraphics.");
          }
        }
      }
    var v = K(e[0], "url").url;
    return o === "" && (o = v, o = o.replace(/^.*[\\/]/, ""), o = o.substring(0, o.lastIndexOf("."))), i.settings.isTrusted({
      command: "\\includegraphics",
      url: v
    }) ? {
      type: "includegraphics",
      mode: i.mode,
      alt: o,
      width: a,
      height: s,
      totalheight: n,
      src: v
    } : i.formatUnsupportedCmd("\\includegraphics");
  },
  htmlBuilder: (r, e) => {
    var t = ve(r.height, e), i = 0;
    r.totalheight.number > 0 && (i = ve(r.totalheight, e) - t);
    var a = 0;
    r.width.number > 0 && (a = ve(r.width, e));
    var s = {
      height: L(t + i)
    };
    a > 0 && (s.width = L(a)), i > 0 && (s.verticalAlign = L(-i));
    var n = new as(r.src, r.alt, s);
    return n.height = t, n.depth = i, n;
  },
  mathmlBuilder: (r, e) => {
    var t = new D("mglyph", []);
    t.setAttribute("alt", r.alt);
    var i = ve(r.height, e), a = 0;
    if (r.totalheight.number > 0 && (a = ve(r.totalheight, e) - i, t.setAttribute("valign", L(-a))), t.setAttribute("height", L(i + a)), r.width.number > 0) {
      var s = ve(r.width, e);
      t.setAttribute("width", L(s));
    }
    return t.setAttribute("src", r.src), t;
  }
});
q({
  type: "kern",
  names: ["\\kern", "\\mkern", "\\hskip", "\\mskip"],
  numArgs: 1,
  argTypes: ["size"],
  primitive: !0,
  allowedInText: !0,
  handler(r, e) {
    var t = r.parser, i = r.funcName, a = K(e[0], "size");
    if (t.settings.strict) {
      var s = i[1] === "m", n = a.value.unit === "mu";
      s ? (n || t.settings.reportNonstrict("mathVsTextUnits", "LaTeX's " + i + " supports only mu units, " + ("not " + a.value.unit + " units")), t.mode !== "math" && t.settings.reportNonstrict("mathVsTextUnits", "LaTeX's " + i + " works only in math mode")) : n && t.settings.reportNonstrict("mathVsTextUnits", "LaTeX's " + i + " doesn't support mu units");
    }
    return {
      type: "kern",
      mode: t.mode,
      dimension: a.value
    };
  },
  htmlBuilder(r, e) {
    return Ci(r.dimension, e);
  },
  mathmlBuilder(r, e) {
    var t = ve(r.dimension, e);
    return new Ei(t);
  }
});
q({
  type: "lap",
  names: ["\\mathllap", "\\mathrlap", "\\mathclap"],
  numArgs: 1,
  allowedInText: !0,
  handler: (r, e) => {
    var t = r.parser, i = r.funcName, a = e[0];
    return {
      type: "lap",
      mode: t.mode,
      alignment: i.slice(5),
      body: a
    };
  },
  htmlBuilder: (r, e) => {
    var t;
    r.alignment === "clap" ? (t = E([], [ee(r.body, e)]), t = E(["katex-inner"], [t], e)) : t = E(["katex-inner"], [ee(r.body, e)]);
    var i = E(["katex-fix"], []), a = E([r.alignment], [t, i], e), s = E(["katex-strut"]);
    return s.style.height = L(a.height + a.depth), a.depth && (s.style.verticalAlign = L(-a.depth)), a.children.unshift(s), a = E(["katex-thinbox"], [a], e), E(["mord", "katex-vbox"], [a], e);
  },
  mathmlBuilder: (r, e) => {
    var t = new D("mpadded", [ne(r.body, e)]);
    if (r.alignment !== "rlap") {
      var i = r.alignment === "llap" ? "-1" : "-0.5";
      t.setAttribute("lspace", i + "width");
    }
    return t.setAttribute("width", "0px"), t;
  }
});
q({
  type: "styling",
  names: ["\\(", "$"],
  numArgs: 0,
  allowedInText: !0,
  allowedInMath: !1,
  handler(r, e) {
    var t = r.funcName, i = r.parser, a = i.mode;
    i.switchMode("math");
    var s = t === "\\(" ? "\\)" : "$", n = i.parseExpression(!1, s);
    return i.expect(s), i.switchMode(a), {
      type: "styling",
      mode: i.mode,
      style: "text",
      resetFont: !0,
      body: n
    };
  }
});
q({
  type: "text",
  // Doesn't matter what this is.
  names: ["\\)", "\\]"],
  numArgs: 0,
  allowedInText: !0,
  allowedInMath: !1,
  handler(r, e) {
    throw new I("Mismatched " + r.funcName);
  }
});
var ti = (r, e) => {
  switch (e.style.size) {
    case X.DISPLAY.size:
      return r.display;
    case X.TEXT.size:
      return r.text;
    case X.SCRIPT.size:
      return r.script;
    case X.SCRIPTSCRIPT.size:
      return r.scriptscript;
    default:
      return r.text;
  }
};
q({
  type: "mathchoice",
  names: ["\\mathchoice"],
  numArgs: 4,
  primitive: !0,
  handler: (r, e) => {
    var t = r.parser;
    return {
      type: "mathchoice",
      mode: t.mode,
      display: we(e[0]),
      text: we(e[1]),
      script: we(e[2]),
      scriptscript: we(e[3])
    };
  },
  htmlBuilder: (r, e) => {
    var t = ti(r, e), i = Me(t, e, !1);
    return rt(i);
  },
  mathmlBuilder: (r, e) => {
    var t = ti(r, e);
    return ct(t, e);
  }
});
var Ji = (r, e, t, i, a, s, n) => {
  r = E([], [r]);
  var o = t && et(t), h, u;
  if (e) {
    var m = ee(e, i.havingStyle(a.sup()), i);
    u = {
      elem: m,
      kern: Math.max(i.fontMetrics().bigOpSpacing1, i.fontMetrics().bigOpSpacing3 - m.depth)
    };
  }
  if (t) {
    var f = ee(t, i.havingStyle(a.sub()), i);
    h = {
      elem: f,
      kern: Math.max(i.fontMetrics().bigOpSpacing2, i.fontMetrics().bigOpSpacing4 - f.height)
    };
  }
  var d;
  if (u && h) {
    var v = i.fontMetrics().bigOpSpacing5 + h.elem.height + h.elem.depth + h.kern + r.depth + n;
    d = te({
      positionType: "bottom",
      positionData: v,
      children: [{
        type: "kern",
        size: i.fontMetrics().bigOpSpacing5
      }, {
        type: "elem",
        elem: h.elem,
        marginLeft: L(-s)
      }, {
        type: "kern",
        size: h.kern
      }, {
        type: "elem",
        elem: r
      }, {
        type: "kern",
        size: u.kern
      }, {
        type: "elem",
        elem: u.elem,
        marginLeft: L(s)
      }, {
        type: "kern",
        size: i.fontMetrics().bigOpSpacing5
      }]
    });
  } else if (h) {
    var x = r.height - n;
    d = te({
      positionType: "top",
      positionData: x,
      children: [{
        type: "kern",
        size: i.fontMetrics().bigOpSpacing5
      }, {
        type: "elem",
        elem: h.elem,
        marginLeft: L(-s)
      }, {
        type: "kern",
        size: h.kern
      }, {
        type: "elem",
        elem: r
      }]
    });
  } else if (u) {
    var b = r.depth + n;
    d = te({
      positionType: "bottom",
      positionData: b,
      children: [{
        type: "elem",
        elem: r
      }, {
        type: "kern",
        size: u.kern
      }, {
        type: "elem",
        elem: u.elem,
        marginLeft: L(s)
      }, {
        type: "kern",
        size: i.fontMetrics().bigOpSpacing5
      }]
    });
  } else
    return r;
  var w = [d];
  if (h && s !== 0 && !o) {
    var C = E(["mspace"], [], i);
    C.style.marginRight = L(s), w.unshift(C);
  }
  return E(["mop", "op-limits"], w, i);
}, Qi = /* @__PURE__ */ new Set(["\\smallint"]), ea = (r, e) => {
  var t, i, a = !1, s;
  r.type === "supsub" ? (t = r.sup, i = r.sub, s = K(r.base, "op"), a = !0) : s = K(r, "op");
  var n = e.style, o = !1;
  n.size === X.DISPLAY.size && s.symbol && !Qi.has(s.name) && (o = !0);
  var h, u;
  if (s.symbol) {
    var m = o ? "Size2-Regular" : "Size1-Regular", f = "";
    if ((s.name === "\\oiint" || s.name === "\\oiiint") && (f = s.name.slice(1), s.name = f === "oiint" ? "\\iint" : "\\iiint"), h = ze(s.name, m, "math", e, ["mop", "op-symbol", o ? "large-op" : "small-op"]), u = h.italic, f.length > 0) {
      var d = Pi(f + "Size" + (o ? "2" : "1"), e);
      h = te({
        positionType: "individualShift",
        children: [{
          type: "elem",
          elem: h,
          shift: 0
        }, {
          type: "elem",
          elem: d,
          shift: o ? 0.08 : 0
        }]
      }), s.name = "\\" + f, h.classes.unshift("mop"), h.italic = u;
    }
  } else if (s.body) {
    var v = Me(s.body, e, !0);
    v.length === 1 && v[0] instanceof De ? (h = v[0], h.classes[0] = "mop") : h = E(["mop"], v, e);
  } else {
    for (var x = [], b = 1; b < s.name.length; b++)
      x.push(sr(s.name[b], s.mode, e));
    h = E(["mop"], x, e);
  }
  var w = 0, C = 0;
  if ((h instanceof De || s.name === "\\oiint" || s.name === "\\oiiint") && !s.suppressBaseShift) {
    var T;
    w = (h.height - h.depth) / 2 - e.fontMetrics().axisHeight, C = (T = h.italic) != null ? T : 0;
  }
  return a ? Ji(h, t, i, e, n, C, w) : (w && (h.style.position = "relative", h.style.top = L(w)), h);
}, gn = (r, e) => {
  var t;
  if (r.symbol)
    t = new D("mo", [We(r.name, r.mode)]), Qi.has(r.name) && t.setAttribute("largeop", "false");
  else if (r.body)
    t = new D("mo", Ne(r.body, e));
  else {
    t = new D("mi", [new xe(r.name.slice(1))]);
    var i = new D("mo", [We("⁡", "text")]);
    r.parentIsSupSub ? t = new D("mrow", [t, i]) : t = Ri([t, i]);
  }
  return t;
}, vn = {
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
q({
  type: "op",
  names: ["\\coprod", "\\bigvee", "\\bigwedge", "\\biguplus", "\\bigcap", "\\bigcup", "\\intop", "\\prod", "\\sum", "\\bigotimes", "\\bigoplus", "\\bigodot", "\\bigsqcup", "\\smallint", "∏", "∐", "∑", "⋀", "⋁", "⋂", "⋃", "⨀", "⨁", "⨂", "⨄", "⨆"],
  numArgs: 0,
  handler: (r, e) => {
    var t = r.parser, i = r.funcName, a = i;
    return a.length === 1 && (a = vn[a]), {
      type: "op",
      mode: t.mode,
      limits: !0,
      parentIsSupSub: !1,
      symbol: !0,
      name: a
    };
  },
  htmlBuilder: ea,
  mathmlBuilder: gn
});
q({
  type: "op",
  names: ["\\mathop"],
  numArgs: 1,
  primitive: !0,
  handler: (r, e) => {
    var t = r.parser, i = e[0];
    return {
      type: "op",
      mode: t.mode,
      limits: !1,
      parentIsSupSub: !1,
      symbol: !1,
      body: we(i)
    };
  }
});
var yn = {
  "∫": "\\int",
  "∬": "\\iint",
  "∭": "\\iiint",
  "∮": "\\oint",
  "∯": "\\oiint",
  "∰": "\\oiiint"
};
q({
  type: "op",
  names: ["\\arcsin", "\\arccos", "\\arctan", "\\arctg", "\\arcctg", "\\arg", "\\ch", "\\cos", "\\cosec", "\\cosh", "\\cot", "\\cotg", "\\coth", "\\csc", "\\ctg", "\\cth", "\\deg", "\\dim", "\\exp", "\\hom", "\\ker", "\\lg", "\\ln", "\\log", "\\sec", "\\sin", "\\sinh", "\\sh", "\\tan", "\\tanh", "\\tg", "\\th"],
  numArgs: 0,
  handler(r) {
    var e = r.parser, t = r.funcName;
    return {
      type: "op",
      mode: e.mode,
      limits: !1,
      parentIsSupSub: !1,
      symbol: !1,
      name: t
    };
  }
});
q({
  type: "op",
  names: ["\\det", "\\gcd", "\\inf", "\\lim", "\\max", "\\min", "\\Pr", "\\sup"],
  numArgs: 0,
  handler(r) {
    var e = r.parser, t = r.funcName;
    return {
      type: "op",
      mode: e.mode,
      limits: !0,
      parentIsSupSub: !1,
      symbol: !1,
      name: t
    };
  }
});
q({
  type: "op",
  names: ["\\int", "\\iint", "\\iiint", "\\oint", "\\oiint", "\\oiiint", "∫", "∬", "∭", "∮", "∯", "∰"],
  numArgs: 0,
  allowedInArgument: !0,
  handler(r) {
    var e = r.parser, t = r.funcName, i = t;
    return i.length === 1 && (i = yn[i]), {
      type: "op",
      mode: e.mode,
      limits: !1,
      parentIsSupSub: !1,
      symbol: !0,
      name: i
    };
  }
});
var ta = (r, e) => {
  var t, i, a = !1, s;
  r.type === "supsub" ? (t = r.sup, i = r.sub, s = K(r.base, "operatorname"), a = !0) : s = K(r, "operatorname");
  var n;
  if (s.body.length > 0) {
    for (var o = s.body.map((f) => {
      var d = "text" in f ? f.text : void 0;
      return typeof d == "string" ? {
        type: "textord",
        mode: f.mode,
        text: d
      } : f;
    }), h = Me(o, e.withFont("mathrm"), !0), u = 0; u < h.length; u++) {
      var m = h[u];
      m instanceof De && (m.text = m.text.replace(/\u2212/, "-").replace(/\u2217/, "*"));
    }
    n = E(["mop"], h, e);
  } else
    n = E(["mop"], [], e);
  return a ? Ji(n, t, i, e, e.style, 0, 0) : n;
}, bn = (r, e) => {
  for (var t = Ne(r.body, e.withFont("mathrm")), i = !0, a = 0; a < t.length; a++) {
    var s = t[a];
    if (!(s instanceof Ei)) if (s instanceof D)
      switch (s.type) {
        case "mi":
        case "mn":
        case "mspace":
        case "mtext":
          break;
        // Do nothing yet.
        case "mo": {
          var n = s.children[0];
          s.children.length === 1 && n instanceof xe ? n.text = n.text.replace(/\u2212/, "-").replace(/\u2217/, "*") : i = !1;
          break;
        }
        default:
          i = !1;
      }
    else
      i = !1;
  }
  if (i) {
    var o = t.map((m) => m.toText()).join("");
    t = [new xe(o)];
  }
  var h = new D("mi", t);
  h.setAttribute("mathvariant", "normal");
  var u = new D("mo", [We("⁡", "text")]);
  return r.parentIsSupSub ? new D("mrow", [h, u]) : Ri([h, u]);
};
q({
  type: "operatorname",
  names: ["\\operatorname@", "\\operatornamewithlimits"],
  numArgs: 1,
  handler: (r, e) => {
    var t = r.parser, i = r.funcName, a = e[0];
    return {
      type: "operatorname",
      mode: t.mode,
      body: we(a),
      alwaysHandleSupSub: i === "\\operatornamewithlimits",
      limits: !1,
      parentIsSupSub: !1
    };
  },
  htmlBuilder: ta,
  mathmlBuilder: bn
});
g("\\operatorname", "\\@ifstar\\operatornamewithlimits\\operatorname@");
yt({
  type: "ordgroup",
  htmlBuilder(r, e) {
    return r.semisimple ? rt(Me(r.body, e, !1)) : E(["mord"], Me(r.body, e, !0), e);
  },
  mathmlBuilder(r, e) {
    return ct(r.body, e, !0);
  }
});
q({
  type: "overline",
  names: ["\\overline"],
  numArgs: 1,
  handler(r, e) {
    var t = r.parser, i = e[0];
    return {
      type: "overline",
      mode: t.mode,
      body: i
    };
  },
  htmlBuilder(r, e) {
    var t = ee(r.body, e.havingCrampedStyle()), i = Ct("overline-line", e), a = e.fontMetrics().defaultRuleThickness, s = te({
      positionType: "firstBaseline",
      children: [{
        type: "elem",
        elem: t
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
    return E(["mord", "katex-overline"], [s], e);
  },
  mathmlBuilder(r, e) {
    var t = new D("mo", [new xe("‾")]);
    t.setAttribute("stretchy", "true");
    var i = new D("mover", [ne(r.body, e), t]);
    return i.setAttribute("accent", "true"), i;
  }
});
q({
  type: "phantom",
  names: ["\\phantom"],
  numArgs: 1,
  allowedInText: !0,
  handler: (r, e) => {
    var t = r.parser, i = e[0];
    return {
      type: "phantom",
      mode: t.mode,
      body: we(i)
    };
  },
  htmlBuilder: (r, e) => {
    var t = Me(r.body, e.withPhantom(), !1);
    return rt(t);
  },
  mathmlBuilder: (r, e) => {
    var t = Ne(r.body, e);
    return new D("mphantom", t);
  }
});
g("\\hphantom", "\\smash{\\phantom{#1}}");
q({
  type: "vphantom",
  names: ["\\vphantom"],
  numArgs: 1,
  allowedInText: !0,
  handler: (r, e) => {
    var t = r.parser, i = e[0];
    return {
      type: "vphantom",
      mode: t.mode,
      body: i
    };
  },
  htmlBuilder: (r, e) => {
    var t = E(["katex-inner"], [ee(r.body, e.withPhantom())]), i = E(["katex-fix"], []);
    return E(["mord", "rlap"], [t, i], e);
  },
  mathmlBuilder: (r, e) => {
    var t = Ne(we(r.body), e), i = new D("mphantom", t), a = new D("mpadded", [i]);
    return a.setAttribute("width", "0px"), a;
  }
});
q({
  type: "raisebox",
  names: ["\\raisebox"],
  numArgs: 2,
  argTypes: ["size", "hbox"],
  allowedInText: !0,
  handler(r, e) {
    var t = r.parser, i = K(e[0], "size").value, a = e[1];
    return {
      type: "raisebox",
      mode: t.mode,
      dy: i,
      body: a
    };
  },
  htmlBuilder(r, e) {
    var t = ee(r.body, e), i = ve(r.dy, e);
    return te({
      positionType: "shift",
      positionData: -i,
      children: [{
        type: "elem",
        elem: t
      }]
    });
  },
  mathmlBuilder(r, e) {
    var t = new D("mpadded", [ne(r.body, e)]), i = r.dy.number + r.dy.unit;
    return t.setAttribute("voffset", i), t;
  }
});
var ra = (r, e) => {
  var t = r.parser;
  return {
    type: "reflectbox",
    mode: t.mode,
    body: e[0]
  };
};
q({
  type: "reflectbox",
  names: ["\\reflectbox"],
  numArgs: 1,
  argTypes: ["hbox"],
  allowedInText: !0,
  handler: ra,
  htmlBuilder(r, e) {
    return E(["mord", "reflectbox"], [ee(r.body, e)], e);
  },
  mathmlBuilder(r, e) {
    return ne(r.body, e);
  }
});
q({
  type: "reflectbox",
  names: ["\\mathreflectbox"],
  numArgs: 1,
  argTypes: ["math"],
  handler: ra
});
q({
  type: "internal",
  names: ["\\relax"],
  numArgs: 0,
  allowedInText: !0,
  allowedInArgument: !0,
  handler(r) {
    var e = r.parser;
    return {
      type: "internal",
      mode: e.mode
    };
  }
});
q({
  type: "rule",
  names: ["\\rule"],
  numArgs: 2,
  numOptionalArgs: 1,
  allowedInText: !0,
  allowedInMath: !0,
  argTypes: ["size", "size", "size"],
  handler(r, e, t) {
    var i = r.parser, a = t[0], s = K(e[0], "size"), n = K(e[1], "size");
    return {
      type: "rule",
      mode: i.mode,
      shift: a && K(a, "size").value,
      width: s.value,
      height: n.value
    };
  },
  htmlBuilder(r, e) {
    var t = E(["mord", "katex-rule"], [], e), i = ve(r.width, e), a = ve(r.height, e), s = r.shift ? ve(r.shift, e) : 0;
    return t.style.borderRightWidth = L(i), t.style.borderTopWidth = L(a), t.style.bottom = L(s), t.width = i, t.height = a + s, t.depth = -s, t.maxFontSize = a * 1.125 * e.sizeMultiplier, t;
  },
  mathmlBuilder(r, e) {
    var t = ve(r.width, e), i = ve(r.height, e), a = r.shift ? ve(r.shift, e) : 0, s = e.color && e.getColor() || "black", n = new D("mspace");
    n.setAttribute("mathbackground", s), n.setAttribute("width", L(t)), n.setAttribute("height", L(i));
    var o = new D("mpadded", [n]);
    return a >= 0 ? o.setAttribute("height", L(a)) : (o.setAttribute("height", L(a)), o.setAttribute("depth", L(-a))), o.setAttribute("voffset", L(a)), o;
  }
});
function ia(r, e, t) {
  for (var i = Me(r, e, !1), a = e.sizeMultiplier / t.sizeMultiplier, s = 0; s < i.length; s++) {
    var n = i[s].classes.indexOf("katex-sizing");
    n < 0 ? Array.prototype.push.apply(i[s].classes, e.sizingClasses(t)) : i[s].classes[n + 1] === "reset-size" + e.size && (i[s].classes[n + 1] = "reset-size" + t.size), i[s].height *= a, i[s].depth *= a;
  }
  return rt(i);
}
var ri = ["\\tiny", "\\sixptsize", "\\scriptsize", "\\footnotesize", "\\small", "\\normalsize", "\\large", "\\Large", "\\LARGE", "\\huge", "\\Huge"], wn = (r, e) => {
  var t = e.havingSize(r.size);
  return ia(r.body, t, e);
};
q({
  type: "sizing",
  names: ri,
  numArgs: 0,
  allowedInText: !0,
  handler: (r, e) => {
    var t = r.breakOnTokenText, i = r.funcName, a = r.parser, s = a.parseExpression(!1, t);
    return {
      type: "sizing",
      mode: a.mode,
      // Figure out what size to use based on the list of functions above
      size: ri.indexOf(i) + 1,
      body: s
    };
  },
  htmlBuilder: wn,
  mathmlBuilder: (r, e) => {
    var t = e.havingSize(r.size), i = Ne(r.body, t), a = new D("mstyle", i);
    return a.setAttribute("mathsize", L(t.sizeMultiplier)), a;
  }
});
q({
  type: "smash",
  names: ["\\smash"],
  numArgs: 1,
  numOptionalArgs: 1,
  allowedInText: !0,
  handler: (r, e, t) => {
    var i = r.parser, a = !1, s = !1, n = t[0] && K(t[0], "ordgroup");
    if (n)
      for (var o, h = 0; h < n.body.length; ++h) {
        var u = n.body[h];
        if (o = l0(u).text, o === "t")
          a = !0;
        else if (o === "b")
          s = !0;
        else {
          a = !1, s = !1;
          break;
        }
      }
    else
      a = !0, s = !0;
    var m = e[0];
    return {
      type: "smash",
      mode: i.mode,
      body: m,
      smashHeight: a,
      smashDepth: s
    };
  },
  htmlBuilder: (r, e) => {
    var t = E([], [ee(r.body, e)]);
    if (!r.smashHeight && !r.smashDepth)
      return t;
    if (r.smashHeight && (t.height = 0), r.smashDepth && (t.depth = 0), r.smashHeight && r.smashDepth)
      return E(["mord", "katex-smash"], [t], e);
    if (t.children)
      for (var i = 0; i < t.children.length; i++)
        r.smashHeight && (t.children[i].height = 0), r.smashDepth && (t.children[i].depth = 0);
    var a = te({
      positionType: "firstBaseline",
      children: [{
        type: "elem",
        elem: t
      }]
    });
    return E(["mord"], [a], e);
  },
  mathmlBuilder: (r, e) => {
    var t = new D("mpadded", [ne(r.body, e)]);
    return r.smashHeight && t.setAttribute("height", "0px"), r.smashDepth && t.setAttribute("depth", "0px"), t;
  }
});
q({
  type: "sqrt",
  names: ["\\sqrt"],
  numArgs: 1,
  numOptionalArgs: 1,
  handler(r, e, t) {
    var i = r.parser, a = t[0], s = e[0];
    return {
      type: "sqrt",
      mode: i.mode,
      body: s,
      index: a
    };
  },
  htmlBuilder(r, e) {
    var t = ee(r.body, e.havingCrampedStyle());
    t.height === 0 && (t.height = e.fontMetrics().xHeight), t = At(t, e);
    var i = e.fontMetrics(), a = i.defaultRuleThickness, s = a;
    e.style.id < X.TEXT.id && (s = e.fontMetrics().xHeight);
    var n = a + s / 4, o = t.height + t.depth + n + a, h = en(o, e), u = h.span, m = h.ruleWidth, f = h.advanceWidth, d = u.height - m;
    d > t.height + t.depth + n && (n = (n + d - t.height - t.depth) / 2);
    var v = u.height - t.height - n - m;
    t.style.paddingLeft = L(f);
    var x = te({
      positionType: "firstBaseline",
      children: [{
        type: "elem",
        elem: t,
        wrapperClasses: ["svg-align"]
      }, {
        type: "kern",
        size: -(t.height + v)
      }, {
        type: "elem",
        elem: u
      }, {
        type: "kern",
        size: m
      }]
    });
    if (r.index) {
      var b = e.havingStyle(X.SCRIPTSCRIPT), w = ee(r.index, b, e), C = 0.6 * (x.height - x.depth), T = te({
        positionType: "shift",
        positionData: -C,
        children: [{
          type: "elem",
          elem: w
        }]
      }), A = E(["katex-root"], [T]);
      return E(["mord", "sqrt"], [A, x], e);
    } else
      return E(["mord", "sqrt"], [x], e);
  },
  mathmlBuilder(r, e) {
    var t = r.body, i = r.index;
    return i ? new D("mroot", [ne(t, e), ne(i, e)]) : new D("msqrt", [ne(t, e)]);
  }
});
var Z0 = {
  display: X.DISPLAY,
  text: X.TEXT,
  script: X.SCRIPT,
  scriptscript: X.SCRIPTSCRIPT
};
function xn(r) {
  return r in Z0;
}
q({
  type: "styling",
  names: ["\\displaystyle", "\\textstyle", "\\scriptstyle", "\\scriptscriptstyle"],
  numArgs: 0,
  allowedInText: !0,
  primitive: !0,
  handler(r, e) {
    var t = r.breakOnTokenText, i = r.funcName, a = r.parser, s = a.parseExpression(!0, t), n = i.slice(1, i.length - 5);
    if (!xn(n))
      throw new Error("Unknown style: " + n);
    return {
      type: "styling",
      mode: a.mode,
      // Figure out what style to use by pulling out the style from
      // the function name
      style: n,
      body: s
    };
  },
  htmlBuilder(r, e) {
    var t = Z0[r.style], i = e.havingStyle(t);
    return r.resetFont && (i = i.withFont("")), ia(r.body, i, e);
  },
  mathmlBuilder(r, e) {
    var t = Z0[r.style], i = e.havingStyle(t);
    r.resetFont && (i = i.withFont(""));
    var a = Ne(r.body, i), s = new D("mstyle", a), n = {
      display: ["0", "true"],
      text: ["0", "false"],
      script: ["1", "false"],
      scriptscript: ["2", "false"]
    }, o = n[r.style];
    return s.setAttribute("scriptlevel", o[0]), s.setAttribute("displaystyle", o[1]), s;
  }
});
var kn = function(e, t) {
  var i = e.base;
  if (i)
    if (i.type === "op") {
      var a = i.limits && (t.style.size === X.DISPLAY.size || i.alwaysHandleSupSub);
      return a ? ea : null;
    } else if (i.type === "operatorname") {
      var s = i.alwaysHandleSupSub && (t.style.size === X.DISPLAY.size || i.limits);
      return s ? ta : null;
    } else {
      if (i.type === "accent")
        return et(i.base) ? Li : null;
      if (i.type === "horizBrace") {
        var n = !e.sub;
        return n === i.isOver ? Zi : null;
      } else
        return null;
    }
  else return null;
};
yt({
  type: "supsub",
  htmlBuilder(r, e) {
    var t = kn(r, e);
    if (t)
      return t(r, e);
    var i = r.base, a = r.sup, s = r.sub, n = ee(i, e), o, h, u = e.fontMetrics(), m = 0, f = 0, d = i && et(i);
    if (a) {
      var v = e.havingStyle(e.style.sup());
      o = ee(a, v, e), d || (m = n.height - v.fontMetrics().supDrop * v.sizeMultiplier / e.sizeMultiplier);
    }
    if (s) {
      var x = e.havingStyle(e.style.sub());
      h = ee(s, x, e), d || (f = n.depth + x.fontMetrics().subDrop * x.sizeMultiplier / e.sizeMultiplier);
    }
    var b;
    e.style === X.DISPLAY ? b = u.sup1 : e.style.cramped ? b = u.sup3 : b = u.sup2;
    var w = e.sizeMultiplier, C = L(0.5 / u.ptPerEm / w), T = null;
    if (h) {
      var A = r.base && r.base.type === "op" && r.base.name && (r.base.name === "\\oiint" || r.base.name === "\\oiiint");
      if (n instanceof De || A) {
        var $;
        T = L(-(($ = n.italic) != null ? $ : 0));
      }
    }
    var P;
    if (o && h) {
      m = Math.max(m, b, o.depth + 0.25 * u.xHeight), f = Math.max(f, u.sub2);
      var z = u.defaultRuleThickness, B = 4 * z;
      if (m - o.depth - (h.height - f) < B) {
        f = B - (m - o.depth) + h.height;
        var N = 0.8 * u.xHeight - (m - o.depth);
        N > 0 && (m += N, f -= N);
      }
      var F = [{
        type: "elem",
        elem: h,
        shift: f,
        marginRight: C,
        marginLeft: T
      }, {
        type: "elem",
        elem: o,
        shift: -m,
        marginRight: C
      }];
      P = te({
        positionType: "individualShift",
        children: F
      });
    } else if (h) {
      f = Math.max(f, u.sub1, h.height - 0.8 * u.xHeight);
      var H = [{
        type: "elem",
        elem: h,
        marginLeft: T,
        marginRight: C
      }];
      P = te({
        positionType: "shift",
        positionData: f,
        children: H
      });
    } else if (o)
      m = Math.max(m, b, o.depth + 0.25 * u.xHeight), P = te({
        positionType: "shift",
        positionData: -m,
        children: [{
          type: "elem",
          elem: o,
          marginRight: C
        }]
      });
    else
      throw new Error("supsub must have either sup or sub.");
    var Q = U0(n, "right") || "mord";
    return E([Q], [n, E(["msupsub"], [P])], e);
  },
  mathmlBuilder(r, e) {
    var t = !1, i, a;
    r.base && r.base.type === "horizBrace" && (a = !!r.sup, a === r.base.isOver && (t = !0, i = r.base.isOver)), r.base && (r.base.type === "op" || r.base.type === "operatorname") && (r.base.parentIsSupSub = !0);
    var s = [ne(r.base, e)];
    r.sub && s.push(ne(r.sub, e)), r.sup && s.push(ne(r.sup, e));
    var n;
    if (t)
      n = i ? "mover" : "munder";
    else if (r.sub)
      if (r.sup) {
        var u = r.base;
        u && u.type === "op" && u.limits && e.style === X.DISPLAY || u && u.type === "operatorname" && u.alwaysHandleSupSub && (e.style === X.DISPLAY || u.limits) ? n = "munderover" : n = "msubsup";
      } else {
        var h = r.base;
        h && h.type === "op" && h.limits && (e.style === X.DISPLAY || h.alwaysHandleSupSub) || h && h.type === "operatorname" && h.alwaysHandleSupSub && (h.limits || e.style === X.DISPLAY) ? n = "munder" : n = "msub";
      }
    else {
      var o = r.base;
      o && o.type === "op" && o.limits && (e.style === X.DISPLAY || o.alwaysHandleSupSub) || o && o.type === "operatorname" && o.alwaysHandleSupSub && (o.limits || e.style === X.DISPLAY) ? n = "mover" : n = "msup";
    }
    return new D(n, s);
  }
});
yt({
  type: "atom",
  htmlBuilder(r, e) {
    return sr(r.text, r.mode, e, ["m" + r.family]);
  },
  mathmlBuilder(r, e) {
    var t = new D("mo", [We(r.text, r.mode)]);
    if (r.family === "bin") {
      var i = lr(r, e);
      i === "bold-italic" && t.setAttribute("mathvariant", i);
    } else r.family === "punct" ? t.setAttribute("separator", "true") : (r.family === "open" || r.family === "close") && t.setAttribute("stretchy", "false");
    return t;
  }
});
var aa = {
  mi: "italic",
  mn: "normal",
  mtext: "normal"
};
yt({
  type: "mathord",
  htmlBuilder(r, e) {
    return s0(r, e);
  },
  mathmlBuilder(r, e) {
    var t = new D("mi", [We(r.text, r.mode, e)]), i = lr(r, e) || "italic";
    return i !== aa[t.type] && t.setAttribute("mathvariant", i), t;
  }
});
yt({
  type: "textord",
  htmlBuilder(r, e) {
    return s0(r, e);
  },
  mathmlBuilder(r, e) {
    var t = We(r.text, r.mode, e), i = lr(r, e) || "normal", a;
    return r.mode === "text" ? a = new D("mtext", [t]) : /[0-9]/.test(r.text) ? a = new D("mn", [t]) : r.text === "\\prime" ? a = new D("mo", [t]) : a = new D("mi", [t]), i !== aa[a.type] && a.setAttribute("mathvariant", i), a;
  }
});
var ii = /* @__PURE__ */ new Map([["\\nobreak", "nobreak"], ["\\allowbreak", "allowbreak"]]), ai = /* @__PURE__ */ new Map([[" ", {}], ["\\ ", {}], ["~", {
  className: "nobreak"
}], ["\\space", {}], ["\\nobreakspace", {
  className: "nobreak"
}]]);
yt({
  type: "spacing",
  htmlBuilder(r, e) {
    var t = ai.get(r.text), i = ii.get(r.text);
    if (t) {
      var a = t.className || "";
      if (r.mode === "text") {
        var s = s0(r, e);
        return s.classes.push(a), s;
      } else
        return E(["mspace", a], [sr(r.text, r.mode, e)], e);
    } else {
      if (i)
        return E(["mspace", i], [], e);
      throw new I('Unknown type of space "' + r.text + '"');
    }
  },
  mathmlBuilder(r, e) {
    var t;
    if (ai.has(r.text))
      t = new D("mtext", [new xe(" ")]);
    else {
      if (ii.has(r.text))
        return new D("mspace");
      throw new I('Unknown type of space "' + r.text + '"');
    }
    return t;
  }
});
var si = () => {
  var r = new D("mtd", []);
  return r.setAttribute("width", "50%"), r;
};
yt({
  type: "tag",
  mathmlBuilder(r, e) {
    var t = new D("mtable", [new D("mtr", [si(), new D("mtd", [ct(r.body, e)]), si(), new D("mtd", [ct(r.tag, e)])])]);
    return t.setAttribute("width", "100%"), t;
  }
});
var ni = {
  "\\text": void 0,
  "\\textrm": "textrm",
  "\\textsf": "textsf",
  "\\texttt": "texttt",
  "\\textnormal": "textrm"
}, oi = {
  "\\textbf": "textbf",
  "\\textmd": "textmd"
}, Sn = {
  "\\textit": "textit",
  "\\textup": "textup"
}, li = (r, e) => {
  var t = r.font;
  if (t) {
    if (ni[t])
      return e.withTextFontFamily(ni[t]);
    if (oi[t])
      return e.withTextFontWeight(oi[t]);
    if (t === "\\emph")
      return e.fontShape === "textit" ? e.withTextFontShape("textup") : e.withTextFontShape("textit");
  } else return e;
  return e.withTextFontShape(Sn[t]);
};
q({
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
  handler(r, e) {
    var t = r.parser, i = r.funcName, a = e[0];
    return {
      type: "text",
      mode: t.mode,
      body: we(a),
      font: i
    };
  },
  htmlBuilder(r, e) {
    var t = li(r, e), i = Me(r.body, t, !0);
    return E(["mord", "text"], i, t);
  },
  mathmlBuilder(r, e) {
    var t = li(r, e);
    return ct(r.body, t);
  }
});
q({
  type: "underline",
  names: ["\\underline"],
  numArgs: 1,
  allowedInText: !0,
  handler(r, e) {
    var t = r.parser;
    return {
      type: "underline",
      mode: t.mode,
      body: e[0]
    };
  },
  htmlBuilder(r, e) {
    var t = ee(r.body, e), i = Ct("underline-line", e), a = e.fontMetrics().defaultRuleThickness, s = te({
      positionType: "top",
      positionData: t.height,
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
        elem: t
      }]
    });
    return E(["mord", "katex-underline"], [s], e);
  },
  mathmlBuilder(r, e) {
    var t = new D("mo", [new xe("‾")]);
    t.setAttribute("stretchy", "true");
    var i = new D("munder", [ne(r.body, e), t]);
    return i.setAttribute("accentunder", "true"), i;
  }
});
q({
  type: "vcenter",
  names: ["\\vcenter"],
  numArgs: 1,
  argTypes: ["original"],
  // In LaTeX, \vcenter can act only on a box.
  allowedInText: !1,
  handler(r, e) {
    var t = r.parser;
    return {
      type: "vcenter",
      mode: t.mode,
      body: e[0]
    };
  },
  htmlBuilder(r, e) {
    var t = ee(r.body, e), i = e.fontMetrics().axisHeight, a = 0.5 * (t.height - i - (t.depth + i));
    return te({
      positionType: "shift",
      positionData: a,
      children: [{
        type: "elem",
        elem: t
      }]
    });
  },
  mathmlBuilder(r, e) {
    var t = new D("mpadded", [ne(r.body, e)], ["vcenter"]);
    return new D("mrow", [t]);
  }
});
q({
  type: "verb",
  names: ["\\verb"],
  numArgs: 0,
  allowedInText: !0,
  handler(r, e, t) {
    throw new I("\\verb ended by end of line instead of matching delimiter");
  },
  htmlBuilder(r, e) {
    for (var t = hi(r), i = [], a = e.havingStyle(e.style.text()), s = 0; s < t.length; s++) {
      var n = t[s];
      n === "~" && (n = "\\textasciitilde"), i.push(ze(n, "Typewriter-Regular", r.mode, a, ["mord", "texttt"]));
    }
    return E(["mord", "text"].concat(a.sizingClasses(e)), Ti(i), a);
  },
  mathmlBuilder(r, e) {
    var t = new xe(hi(r)), i = new D("mtext", [t]);
    return i.setAttribute("mathvariant", "monospace"), i;
  }
});
var hi = (r) => r.body.replace(/ /g, r.star ? "␣" : " "), st = zi, sa = `[ \r
	]`, Mn = "\\\\[a-zA-Z@]+", Tn = "\\\\[^\uD800-\uDFFF]", Cn = "(" + Mn + ")" + sa + "*", An = `\\\\(
|[ \r	]+
?)[ \r	]*`, J0 = "[̀-ͯ]", Pn = new RegExp(J0 + "+$"), zn = "(" + sa + "+)|" + // whitespace
(An + "|") + // \whitespace
"([!-\\[\\]-‧‪-퟿豈-￿]" + // single codepoint
(J0 + "*") + // ...plus accents
"|[\uD800-\uDBFF][\uDC00-\uDFFF]" + // surrogate pair
(J0 + "*") + // ...plus accents
"|\\\\verb\\*([^]).*?\\4|\\\\verb([^*a-zA-Z]).*?\\5" + // \verb unstarred
("|" + Cn) + // \macroName + spaces
("|" + Tn + ")");
class ci {
  constructor(e, t) {
    this.input = void 0, this.settings = void 0, this.tokenRegex = void 0, this.catcodes = void 0, this.input = e, this.settings = t, this.tokenRegex = new RegExp(zn, "g"), this.catcodes = {
      "%": 14,
      // comment character
      "~": 13
      // active character
    };
  }
  setCatcode(e, t) {
    this.catcodes[e] = t;
  }
  /**
   * This function lexes a single token.
   */
  lex() {
    var e = this.input, t = this.tokenRegex.lastIndex;
    if (t === e.length)
      return new Be("EOF", new Ee(this, t, t));
    var i = this.tokenRegex.exec(e);
    if (i === null || i.index !== t)
      throw new I("Unexpected character: '" + e[t] + "'", new Be(e[t], new Ee(this, t, t + 1)));
    var a = i[6] || i[3] || (i[2] ? "\\ " : " ");
    if (this.catcodes[a] === 14) {
      var s = e.indexOf(`
`, this.tokenRegex.lastIndex);
      return s === -1 ? (this.tokenRegex.lastIndex = e.length, this.settings.reportNonstrict("commentAtEnd", "% comment has no terminating newline; LaTeX would fail because of commenting the end of math mode (e.g. $)")) : this.tokenRegex.lastIndex = s + 1, this.lex();
    }
    return new Be(a, new Ee(this, t, this.tokenRegex.lastIndex));
  }
}
class $n {
  /**
   * Both arguments are optional.  The first argument is an object of
   * built-in mappings which never change.  The second argument is an object
   * of initial (global-level) mappings, which will constantly change
   * according to any global/top-level `set`s done.
   */
  constructor(e, t) {
    e === void 0 && (e = {}), t === void 0 && (t = {}), this.current = void 0, this.builtins = void 0, this.undefStack = void 0, this.current = t, this.builtins = e, this.undefStack = [];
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
      throw new I("Unbalanced namespace destruction: attempt to pop global namespace; please report this as a bug");
    var e = this.undefStack.pop();
    for (var t of Object.keys(e))
      e[t] === void 0 ? delete this.current[t] : this.current[t] = e[t];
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
  has(e) {
    return Object.prototype.hasOwnProperty.call(this.current, e) || Object.prototype.hasOwnProperty.call(this.builtins, e);
  }
  /**
   * Get the current value of a name, or `undefined` if there is no value.
   *
   * Note: Do not use `if (namespace.get(...))` to detect whether a macro
   * is defined, as the definition may be the empty string which evaluates
   * to `false` in JavaScript.  Use `if (namespace.get(...) != null)` or
   * `if (namespace.has(...))`.
   */
  get(e) {
    return Object.prototype.hasOwnProperty.call(this.current, e) ? this.current[e] : Object.prototype.hasOwnProperty.call(this.builtins, e) ? this.builtins[e] : void 0;
  }
  /**
   * Set the current value of a name, and optionally set it globally too.
   * Local set() sets the current value and (when appropriate) adds an undo
   * operation to the undo stack.  Global set() may change the undo
   * operation at every level, so takes time linear in their number.
   * A value of undefined means to delete existing definitions.
   */
  set(e, t, i) {
    if (i === void 0 && (i = !1), i) {
      for (var a = 0; a < this.undefStack.length; a++)
        delete this.undefStack[a][e];
      this.undefStack.length > 0 && (this.undefStack[this.undefStack.length - 1][e] = t);
    } else {
      var s = this.undefStack[this.undefStack.length - 1];
      s && !Object.prototype.hasOwnProperty.call(s, e) && (s[e] = Object.prototype.hasOwnProperty.call(this.current, e) ? this.current[e] : void 0);
    }
    t == null ? delete this.current[e] : this.current[e] = t;
  }
}
var Rn = _i;
g("\\noexpand", function(r) {
  var e = r.popToken();
  return r.isExpandable(e.text) && (e.noexpand = !0, e.treatAsRelax = !0), {
    tokens: [e],
    numArgs: 0
  };
});
g("\\expandafter", function(r) {
  var e = r.popToken();
  return r.expandOnce(!0), {
    tokens: [e],
    numArgs: 0
  };
});
g("\\@firstoftwo", function(r) {
  var e = r.consumeArgs(2);
  return {
    tokens: e[0],
    numArgs: 0
  };
});
g("\\@secondoftwo", function(r) {
  var e = r.consumeArgs(2);
  return {
    tokens: e[1],
    numArgs: 0
  };
});
g("\\@ifnextchar", function(r) {
  var e = r.consumeArgs(3);
  r.consumeSpaces();
  var t = r.future();
  return e[0].length === 1 && e[0][0].text === t.text ? {
    tokens: e[1],
    numArgs: 0
  } : {
    tokens: e[2],
    numArgs: 0
  };
});
g("\\@ifstar", "\\@ifnextchar *{\\@firstoftwo{#1}}");
g("\\TextOrMath", function(r) {
  var e = r.consumeArgs(2);
  return r.mode === "text" ? {
    tokens: e[0],
    numArgs: 0
  } : {
    tokens: e[1],
    numArgs: 0
  };
});
var ui = {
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
g("\\char", function(r) {
  var e = r.popToken(), t, i = 0;
  if (e.text === "'")
    t = 8, e = r.popToken();
  else if (e.text === '"')
    t = 16, e = r.popToken();
  else if (e.text === "`")
    if (e = r.popToken(), e.text[0] === "\\")
      i = e.text.charCodeAt(1);
    else {
      if (e.text === "EOF")
        throw new I("\\char` missing argument");
      i = e.text.charCodeAt(0);
    }
  else
    t = 10;
  if (t) {
    if (i = ui[e.text], i == null || i >= t)
      throw new I("Invalid base-" + t + " digit " + e.text);
    for (var a; (a = ui[r.future().text]) != null && a < t; )
      i *= t, i += a, r.popToken();
  }
  return "\\@char{" + i + "}";
});
var mr = (r, e, t, i) => {
  var a = r.consumeArg().tokens;
  if (a.length !== 1)
    throw new I("\\newcommand's first argument must be a macro name");
  var s = a[0].text, n = r.isDefined(s);
  if (n && !e)
    throw new I("\\newcommand{" + s + "} attempting to redefine " + (s + "; use \\renewcommand"));
  if (!n && !t)
    throw new I("\\renewcommand{" + s + "} when command " + s + " does not yet exist; use \\newcommand");
  var o = 0;
  if (a = r.consumeArg().tokens, a.length === 1 && a[0].text === "[") {
    for (var h = "", u = r.expandNextToken(); u.text !== "]" && u.text !== "EOF"; )
      h += u.text, u = r.expandNextToken();
    if (!h.match(/^\s*[0-9]+\s*$/))
      throw new I("Invalid number of arguments: " + h);
    o = parseInt(h), a = r.consumeArg().tokens;
  }
  return n && i || r.macros.set(s, {
    tokens: a,
    numArgs: o
  }), "";
};
g("\\newcommand", (r) => mr(r, !1, !0, !1));
g("\\renewcommand", (r) => mr(r, !0, !1, !1));
g("\\providecommand", (r) => mr(r, !0, !0, !0));
g("\\message", (r) => {
  var e = r.consumeArgs(1)[0];
  return console.log(e.reverse().map((t) => t.text).join("")), "";
});
g("\\errmessage", (r) => {
  var e = r.consumeArgs(1)[0];
  return console.error(e.reverse().map((t) => t.text).join("")), "";
});
g("\\show", (r) => {
  var e = r.popToken(), t = e.text;
  return console.log(e, r.macros.get(t), st[t], me.math[t], me.text[t]), "";
});
g("\\bgroup", "{");
g("\\egroup", "}");
g("~", "\\nobreakspace");
g("\\lq", "`");
g("\\rq", "'");
g("\\aa", "\\r a");
g("\\AA", "\\r A");
g("\\textcopyright", "\\html@mathml{\\textcircled{c}}{\\char`©}");
g("\\copyright", "\\TextOrMath{\\textcopyright}{\\text{\\textcopyright}}");
g("\\textregistered", "\\html@mathml{\\textcircled{\\scriptsize R}}{\\char`®}");
g("ℬ", "\\mathscr{B}");
g("ℰ", "\\mathscr{E}");
g("ℱ", "\\mathscr{F}");
g("ℋ", "\\mathscr{H}");
g("ℐ", "\\mathscr{I}");
g("ℒ", "\\mathscr{L}");
g("ℳ", "\\mathscr{M}");
g("ℛ", "\\mathscr{R}");
g("ℭ", "\\mathfrak{C}");
g("ℌ", "\\mathfrak{H}");
g("ℨ", "\\mathfrak{Z}");
g("\\Bbbk", "\\Bbb{k}");
g("\\llap", "\\mathllap{\\textrm{#1}}");
g("\\rlap", "\\mathrlap{\\textrm{#1}}");
g("\\clap", "\\mathclap{\\textrm{#1}}");
g("\\mathstrut", "\\vphantom{(}");
g("\\underbar", "\\underline{\\text{#1}}");
g("\\not", '\\html@mathml{\\mathrel{\\mathrlap\\@not}\\nobreak}{\\char"338}');
g("\\neq", "\\html@mathml{\\mathrel{\\not=}}{\\mathrel{\\char`≠}}");
g("\\ne", "\\neq");
g("≠", "\\neq");
g("\\notin", "\\html@mathml{\\mathrel{{\\in}\\mathllap{/\\mskip1mu}}}{\\mathrel{\\char`∉}}");
g("∉", "\\notin");
g("≘", "\\html@mathml{\\mathrel{=\\kern{-1em}\\raisebox{0.4em}{$\\scriptsize\\frown$}}}{\\mathrel{\\char`≘}}");
g("≙", "\\html@mathml{\\stackrel{\\tiny\\wedge}{=}}{\\mathrel{\\char`≘}}");
g("≚", "\\html@mathml{\\stackrel{\\tiny\\vee}{=}}{\\mathrel{\\char`≚}}");
g("≛", "\\html@mathml{\\stackrel{\\scriptsize\\star}{=}}{\\mathrel{\\char`≛}}");
g("≝", "\\html@mathml{\\stackrel{\\tiny\\mathrm{def}}{=}}{\\mathrel{\\char`≝}}");
g("≞", "\\html@mathml{\\stackrel{\\tiny\\mathrm{m}}{=}}{\\mathrel{\\char`≞}}");
g("≟", "\\html@mathml{\\stackrel{\\tiny?}{=}}{\\mathrel{\\char`≟}}");
g("⟂", "\\perp");
g("‼", "\\mathclose{!\\mkern-0.8mu!}");
g("∌", "\\notni");
g("⌜", "\\ulcorner");
g("⌝", "\\urcorner");
g("⌞", "\\llcorner");
g("⌟", "\\lrcorner");
g("©", "\\copyright");
g("®", "\\textregistered");
g("\\ulcorner", '\\html@mathml{\\@ulcorner}{\\mathop{\\char"231c}}');
g("\\urcorner", '\\html@mathml{\\@urcorner}{\\mathop{\\char"231d}}');
g("\\llcorner", '\\html@mathml{\\@llcorner}{\\mathop{\\char"231e}}');
g("\\lrcorner", '\\html@mathml{\\@lrcorner}{\\mathop{\\char"231f}}');
g("\\vdots", "{\\varvdots\\rule{0pt}{15pt}}");
g("⋮", "\\vdots");
g("\\varGamma", "\\mathit{\\Gamma}");
g("\\varDelta", "\\mathit{\\Delta}");
g("\\varTheta", "\\mathit{\\Theta}");
g("\\varLambda", "\\mathit{\\Lambda}");
g("\\varXi", "\\mathit{\\Xi}");
g("\\varPi", "\\mathit{\\Pi}");
g("\\varSigma", "\\mathit{\\Sigma}");
g("\\varUpsilon", "\\mathit{\\Upsilon}");
g("\\varPhi", "\\mathit{\\Phi}");
g("\\varPsi", "\\mathit{\\Psi}");
g("\\varOmega", "\\mathit{\\Omega}");
g("\\substack", "\\begin{subarray}{c}#1\\end{subarray}");
g("\\colon", "\\nobreak\\mskip2mu\\mathpunct{}\\mathchoice{\\mkern-3mu}{\\mkern-3mu}{}{}{:}\\mskip6mu\\relax");
g("\\boxed", "\\fbox{$\\displaystyle{#1}$}");
g("\\iff", "\\DOTSB\\;\\Longleftrightarrow\\;");
g("\\implies", "\\DOTSB\\;\\Longrightarrow\\;");
g("\\impliedby", "\\DOTSB\\;\\Longleftarrow\\;");
g("\\dddot", "{\\overset{\\raisebox{-0.1ex}{\\normalsize ...}}{#1}}");
g("\\ddddot", "{\\overset{\\raisebox{-0.1ex}{\\normalsize ....}}{#1}}");
var di = {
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
}, En = /* @__PURE__ */ new Set(["bin", "rel"]);
g("\\dots", function(r) {
  var e = "\\dotso", t = r.expandAfterFuture().text;
  return t in di ? e = di[t] : (t.slice(0, 4) === "\\not" || t in me.math && En.has(me.math[t].group)) && (e = "\\dotsb"), e;
});
var fr = {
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
g("\\dotso", function(r) {
  var e = r.future().text;
  return e in fr ? "\\ldots\\," : "\\ldots";
});
g("\\dotsc", function(r) {
  var e = r.future().text;
  return e in fr && e !== "," ? "\\ldots\\," : "\\ldots";
});
g("\\cdots", function(r) {
  var e = r.future().text;
  return e in fr ? "\\@cdots\\," : "\\@cdots";
});
g("\\dotsb", "\\cdots");
g("\\dotsm", "\\cdots");
g("\\dotsi", "\\!\\cdots");
g("\\dotsx", "\\ldots\\,");
g("\\DOTSI", "\\relax");
g("\\DOTSB", "\\relax");
g("\\DOTSX", "\\relax");
g("\\tmspace", "\\TextOrMath{\\kern#1#3}{\\mskip#1#2}\\relax");
g("\\,", "\\tmspace+{3mu}{.1667em}");
g("\\thinspace", "\\,");
g("\\>", "\\mskip{4mu}");
g("\\:", "\\tmspace+{4mu}{.2222em}");
g("\\medspace", "\\:");
g("\\;", "\\tmspace+{5mu}{.2777em}");
g("\\thickspace", "\\;");
g("\\!", "\\tmspace-{3mu}{.1667em}");
g("\\negthinspace", "\\!");
g("\\negmedspace", "\\tmspace-{4mu}{.2222em}");
g("\\negthickspace", "\\tmspace-{5mu}{.277em}");
g("\\enspace", "\\kern.5em ");
g("\\enskip", "\\hskip.5em\\relax");
g("\\quad", "\\hskip1em\\relax");
g("\\qquad", "\\hskip2em\\relax");
g("\\tag", "\\@ifstar\\tag@literal\\tag@paren");
g("\\tag@paren", "\\tag@literal{({#1})}");
g("\\tag@literal", (r) => {
  if (r.macros.get("\\df@tag"))
    throw new I("Multiple \\tag");
  return "\\gdef\\df@tag{\\text{#1}}";
});
g("\\bmod", "\\mathchoice{\\mskip1mu}{\\mskip1mu}{\\mskip5mu}{\\mskip5mu}\\mathbin{\\rm mod}\\mathchoice{\\mskip1mu}{\\mskip1mu}{\\mskip5mu}{\\mskip5mu}");
g("\\pod", "\\allowbreak\\mathchoice{\\mkern18mu}{\\mkern8mu}{\\mkern8mu}{\\mkern8mu}(#1)");
g("\\pmod", "\\pod{{\\rm mod}\\mkern6mu#1}");
g("\\mod", "\\allowbreak\\mathchoice{\\mkern18mu}{\\mkern12mu}{\\mkern12mu}{\\mkern12mu}{\\rm mod}\\,\\,#1");
g("\\newline", "\\\\\\relax");
g("\\TeX", "\\textrm{\\html@mathml{T\\kern-.1667em\\raisebox{-.5ex}{E}\\kern-.125emX}{TeX}}");
var na = L(Xe["Main-Regular"][84][1] - 0.7 * Xe["Main-Regular"][65][1]);
g("\\LaTeX", "\\textrm{\\html@mathml{" + ("L\\kern-.36em\\raisebox{" + na + "}{\\scriptstyle A}") + "\\kern-.15em\\TeX}{LaTeX}}");
g("\\KaTeX", "\\textrm{\\html@mathml{" + ("K\\kern-.17em\\raisebox{" + na + "}{\\scriptstyle A}") + "\\kern-.15em\\TeX}{KaTeX}}");
g("\\hspace", "\\@ifstar\\@hspacer\\@hspace");
g("\\@hspace", "\\hskip #1\\relax");
g("\\@hspacer", "\\rule{0pt}{0pt}\\hskip #1\\relax");
g("\\ordinarycolon", ":");
g("\\vcentcolon", "\\mathrel{\\mathop\\ordinarycolon}");
g("\\dblcolon", '\\html@mathml{\\mathrel{\\vcentcolon\\mathrel{\\mkern-.9mu}\\vcentcolon}}{\\mathop{\\char"2237}}');
g("\\coloneqq", '\\html@mathml{\\mathrel{\\vcentcolon\\mathrel{\\mkern-1.2mu}=}}{\\mathop{\\char"2254}}');
g("\\Coloneqq", '\\html@mathml{\\mathrel{\\dblcolon\\mathrel{\\mkern-1.2mu}=}}{\\mathop{\\char"2237\\char"3d}}');
g("\\coloneq", '\\html@mathml{\\mathrel{\\vcentcolon\\mathrel{\\mkern-1.2mu}\\mathrel{-}}}{\\mathop{\\char"3a\\char"2212}}');
g("\\Coloneq", '\\html@mathml{\\mathrel{\\dblcolon\\mathrel{\\mkern-1.2mu}\\mathrel{-}}}{\\mathop{\\char"2237\\char"2212}}');
g("\\eqqcolon", '\\html@mathml{\\mathrel{=\\mathrel{\\mkern-1.2mu}\\vcentcolon}}{\\mathop{\\char"2255}}');
g("\\Eqqcolon", '\\html@mathml{\\mathrel{=\\mathrel{\\mkern-1.2mu}\\dblcolon}}{\\mathop{\\char"3d\\char"2237}}');
g("\\eqcolon", '\\html@mathml{\\mathrel{\\mathrel{-}\\mathrel{\\mkern-1.2mu}\\vcentcolon}}{\\mathop{\\char"2239}}');
g("\\Eqcolon", '\\html@mathml{\\mathrel{\\mathrel{-}\\mathrel{\\mkern-1.2mu}\\dblcolon}}{\\mathop{\\char"2212\\char"2237}}');
g("\\colonapprox", '\\html@mathml{\\mathrel{\\vcentcolon\\mathrel{\\mkern-1.2mu}\\approx}}{\\mathop{\\char"3a\\char"2248}}');
g("\\Colonapprox", '\\html@mathml{\\mathrel{\\dblcolon\\mathrel{\\mkern-1.2mu}\\approx}}{\\mathop{\\char"2237\\char"2248}}');
g("\\colonsim", '\\html@mathml{\\mathrel{\\vcentcolon\\mathrel{\\mkern-1.2mu}\\sim}}{\\mathop{\\char"3a\\char"223c}}');
g("\\Colonsim", '\\html@mathml{\\mathrel{\\dblcolon\\mathrel{\\mkern-1.2mu}\\sim}}{\\mathop{\\char"2237\\char"223c}}');
g("∷", "\\dblcolon");
g("∹", "\\eqcolon");
g("≔", "\\coloneqq");
g("≕", "\\eqqcolon");
g("⩴", "\\Coloneqq");
g("\\ratio", "\\vcentcolon");
g("\\coloncolon", "\\dblcolon");
g("\\colonequals", "\\coloneqq");
g("\\coloncolonequals", "\\Coloneqq");
g("\\equalscolon", "\\eqqcolon");
g("\\equalscoloncolon", "\\Eqqcolon");
g("\\colonminus", "\\coloneq");
g("\\coloncolonminus", "\\Coloneq");
g("\\minuscolon", "\\eqcolon");
g("\\minuscoloncolon", "\\Eqcolon");
g("\\coloncolonapprox", "\\Colonapprox");
g("\\coloncolonsim", "\\Colonsim");
g("\\simcolon", "\\mathrel{\\sim\\mathrel{\\mkern-1.2mu}\\vcentcolon}");
g("\\simcoloncolon", "\\mathrel{\\sim\\mathrel{\\mkern-1.2mu}\\dblcolon}");
g("\\approxcolon", "\\mathrel{\\approx\\mathrel{\\mkern-1.2mu}\\vcentcolon}");
g("\\approxcoloncolon", "\\mathrel{\\approx\\mathrel{\\mkern-1.2mu}\\dblcolon}");
g("\\notni", "\\html@mathml{\\not\\ni}{\\mathrel{\\char`∌}}");
g("\\limsup", "\\DOTSB\\operatorname*{lim\\,sup}");
g("\\liminf", "\\DOTSB\\operatorname*{lim\\,inf}");
g("\\injlim", "\\DOTSB\\operatorname*{inj\\,lim}");
g("\\projlim", "\\DOTSB\\operatorname*{proj\\,lim}");
g("\\varlimsup", "\\DOTSB\\operatorname*{\\overline{lim}}");
g("\\varliminf", "\\DOTSB\\operatorname*{\\underline{lim}}");
g("\\varinjlim", "\\DOTSB\\operatorname*{\\underrightarrow{lim}}");
g("\\varprojlim", "\\DOTSB\\operatorname*{\\underleftarrow{lim}}");
g("\\gvertneqq", "\\html@mathml{\\@gvertneqq}{≩}");
g("\\lvertneqq", "\\html@mathml{\\@lvertneqq}{≨}");
g("\\ngeqq", "\\html@mathml{\\@ngeqq}{≱}");
g("\\ngeqslant", "\\html@mathml{\\@ngeqslant}{≱}");
g("\\nleqq", "\\html@mathml{\\@nleqq}{≰}");
g("\\nleqslant", "\\html@mathml{\\@nleqslant}{≰}");
g("\\nshortmid", "\\html@mathml{\\@nshortmid}{∤}");
g("\\nshortparallel", "\\html@mathml{\\@nshortparallel}{∦}");
g("\\nsubseteqq", "\\html@mathml{\\@nsubseteqq}{⊈}");
g("\\nsupseteqq", "\\html@mathml{\\@nsupseteqq}{⊉}");
g("\\varsubsetneq", "\\html@mathml{\\@varsubsetneq}{⊊}");
g("\\varsubsetneqq", "\\html@mathml{\\@varsubsetneqq}{⫋}");
g("\\varsupsetneq", "\\html@mathml{\\@varsupsetneq}{⊋}");
g("\\varsupsetneqq", "\\html@mathml{\\@varsupsetneqq}{⫌}");
g("\\imath", "\\html@mathml{\\@imath}{ı}");
g("\\jmath", "\\html@mathml{\\@jmath}{ȷ}");
g("\\llbracket", "\\html@mathml{\\mathopen{[\\mkern-3.2mu[}}{\\mathopen{\\char`⟦}}");
g("\\rrbracket", "\\html@mathml{\\mathclose{]\\mkern-3.2mu]}}{\\mathclose{\\char`⟧}}");
g("⟦", "\\llbracket");
g("⟧", "\\rrbracket");
g("\\lBrace", "\\html@mathml{\\mathopen{\\{\\mkern-3.2mu[}}{\\mathopen{\\char`⦃}}");
g("\\rBrace", "\\html@mathml{\\mathclose{]\\mkern-3.2mu\\}}}{\\mathclose{\\char`⦄}}");
g("↤", "\\mapsfrom");
g("\\mapsfrom", "\\html@mathml{\\mathrel{\\mathreflectbox{\\mapsto}}}{\\mathrel{\\char`↤}}");
g("⦃", "\\lBrace");
g("⦄", "\\rBrace");
g("\\minuso", "\\mathbin{\\html@mathml{{\\mathrlap{\\mathchoice{\\kern{0.145em}}{\\kern{0.145em}}{\\kern{0.1015em}}{\\kern{0.0725em}}\\circ}{-}}}{\\char`⦵}}");
g("⦵", "\\minuso");
g("\\darr", "\\downarrow");
g("\\dArr", "\\Downarrow");
g("\\Darr", "\\Downarrow");
g("\\lang", "\\langle");
g("\\rang", "\\rangle");
g("\\uarr", "\\uparrow");
g("\\uArr", "\\Uparrow");
g("\\Uarr", "\\Uparrow");
g("\\N", "\\mathbb{N}");
g("\\R", "\\mathbb{R}");
g("\\Z", "\\mathbb{Z}");
g("\\alef", "\\aleph");
g("\\alefsym", "\\aleph");
g("\\Alpha", "\\mathrm{A}");
g("\\Beta", "\\mathrm{B}");
g("\\bull", "\\bullet");
g("\\Chi", "\\mathrm{X}");
g("\\clubs", "\\clubsuit");
g("\\cnums", "\\mathbb{C}");
g("\\Complex", "\\mathbb{C}");
g("\\Dagger", "\\ddagger");
g("\\diamonds", "\\diamondsuit");
g("\\empty", "\\emptyset");
g("\\Epsilon", "\\mathrm{E}");
g("\\Eta", "\\mathrm{H}");
g("\\exist", "\\exists");
g("\\harr", "\\leftrightarrow");
g("\\hArr", "\\Leftrightarrow");
g("\\Harr", "\\Leftrightarrow");
g("\\hearts", "\\heartsuit");
g("\\image", "\\Im");
g("\\infin", "\\infty");
g("\\Iota", "\\mathrm{I}");
g("\\isin", "\\in");
g("\\Kappa", "\\mathrm{K}");
g("\\larr", "\\leftarrow");
g("\\lArr", "\\Leftarrow");
g("\\Larr", "\\Leftarrow");
g("\\lrarr", "\\leftrightarrow");
g("\\lrArr", "\\Leftrightarrow");
g("\\Lrarr", "\\Leftrightarrow");
g("\\Mu", "\\mathrm{M}");
g("\\natnums", "\\mathbb{N}");
g("\\Nu", "\\mathrm{N}");
g("\\Omicron", "\\mathrm{O}");
g("\\plusmn", "\\pm");
g("\\rarr", "\\rightarrow");
g("\\rArr", "\\Rightarrow");
g("\\Rarr", "\\Rightarrow");
g("\\real", "\\Re");
g("\\reals", "\\mathbb{R}");
g("\\Reals", "\\mathbb{R}");
g("\\Rho", "\\mathrm{P}");
g("\\sdot", "\\cdot");
g("\\sect", "\\S");
g("\\spades", "\\spadesuit");
g("\\sub", "\\subset");
g("\\sube", "\\subseteq");
g("\\supe", "\\supseteq");
g("\\Tau", "\\mathrm{T}");
g("\\thetasym", "\\vartheta");
g("\\weierp", "\\wp");
g("\\Zeta", "\\mathrm{Z}");
g("\\argmin", "\\DOTSB\\operatorname*{arg\\,min}");
g("\\argmax", "\\DOTSB\\operatorname*{arg\\,max}");
g("\\plim", "\\DOTSB\\mathop{\\operatorname{plim}}\\limits");
g("\\bra", "\\mathinner{\\langle{#1}|}");
g("\\ket", "\\mathinner{|{#1}\\rangle}");
g("\\braket", "\\mathinner{\\langle{#1}\\rangle}");
g("\\Bra", "\\left\\langle#1\\right|");
g("\\Ket", "\\left|#1\\right\\rangle");
var oa = (r) => (e) => {
  var t = e.consumeArg().tokens, i = e.consumeArg().tokens, a = e.consumeArg().tokens, s = e.consumeArg().tokens, n = e.macros.get("|"), o = e.macros.get("\\|");
  e.macros.beginGroup();
  var h = (f) => (d) => {
    r && (d.macros.set("|", n), a.length && d.macros.set("\\|", o));
    var v = f;
    if (!f && a.length) {
      var x = d.future();
      x.text === "|" && (d.popToken(), v = !0);
    }
    return {
      tokens: v ? a : i,
      numArgs: 0
    };
  };
  e.macros.set("|", h(!1)), a.length && e.macros.set("\\|", h(!0));
  var u = e.consumeArg().tokens, m = e.expandTokens([
    ...s,
    ...u,
    ...t
    // reversed
  ]);
  return e.macros.endGroup(), {
    tokens: m.reverse(),
    numArgs: 0
  };
};
g("\\bra@ket", oa(!1));
g("\\bra@set", oa(!0));
g("\\Braket", "\\bra@ket{\\left\\langle}{\\,\\middle\\vert\\,}{\\,\\middle\\vert\\,}{\\right\\rangle}");
g("\\Set", "\\bra@set{\\left\\{\\:}{\\;\\middle\\vert\\;}{\\;\\middle\\Vert\\;}{\\:\\right\\}}");
g("\\set", "\\bra@set{\\{\\,}{\\mid}{}{\\,\\}}");
g("\\angln", "{\\angl n}");
g("\\blue", "\\textcolor{##6495ed}{#1}");
g("\\orange", "\\textcolor{##ffa500}{#1}");
g("\\pink", "\\textcolor{##ff00af}{#1}");
g("\\red", "\\textcolor{##df0030}{#1}");
g("\\green", "\\textcolor{##28ae7b}{#1}");
g("\\gray", "\\textcolor{gray}{#1}");
g("\\purple", "\\textcolor{##9d38bd}{#1}");
g("\\blueA", "\\textcolor{##ccfaff}{#1}");
g("\\blueB", "\\textcolor{##80f6ff}{#1}");
g("\\blueC", "\\textcolor{##63d9ea}{#1}");
g("\\blueD", "\\textcolor{##11accd}{#1}");
g("\\blueE", "\\textcolor{##0c7f99}{#1}");
g("\\tealA", "\\textcolor{##94fff5}{#1}");
g("\\tealB", "\\textcolor{##26edd5}{#1}");
g("\\tealC", "\\textcolor{##01d1c1}{#1}");
g("\\tealD", "\\textcolor{##01a995}{#1}");
g("\\tealE", "\\textcolor{##208170}{#1}");
g("\\greenA", "\\textcolor{##b6ffb0}{#1}");
g("\\greenB", "\\textcolor{##8af281}{#1}");
g("\\greenC", "\\textcolor{##74cf70}{#1}");
g("\\greenD", "\\textcolor{##1fab54}{#1}");
g("\\greenE", "\\textcolor{##0d923f}{#1}");
g("\\goldA", "\\textcolor{##ffd0a9}{#1}");
g("\\goldB", "\\textcolor{##ffbb71}{#1}");
g("\\goldC", "\\textcolor{##ff9c39}{#1}");
g("\\goldD", "\\textcolor{##e07d10}{#1}");
g("\\goldE", "\\textcolor{##a75a05}{#1}");
g("\\redA", "\\textcolor{##fca9a9}{#1}");
g("\\redB", "\\textcolor{##ff8482}{#1}");
g("\\redC", "\\textcolor{##f9685d}{#1}");
g("\\redD", "\\textcolor{##e84d39}{#1}");
g("\\redE", "\\textcolor{##bc2612}{#1}");
g("\\maroonA", "\\textcolor{##ffbde0}{#1}");
g("\\maroonB", "\\textcolor{##ff92c6}{#1}");
g("\\maroonC", "\\textcolor{##ed5fa6}{#1}");
g("\\maroonD", "\\textcolor{##ca337c}{#1}");
g("\\maroonE", "\\textcolor{##9e034e}{#1}");
g("\\purpleA", "\\textcolor{##ddd7ff}{#1}");
g("\\purpleB", "\\textcolor{##c6b9fc}{#1}");
g("\\purpleC", "\\textcolor{##aa87ff}{#1}");
g("\\purpleD", "\\textcolor{##7854ab}{#1}");
g("\\purpleE", "\\textcolor{##543b78}{#1}");
g("\\mintA", "\\textcolor{##f5f9e8}{#1}");
g("\\mintB", "\\textcolor{##edf2df}{#1}");
g("\\mintC", "\\textcolor{##e0e5cc}{#1}");
g("\\grayA", "\\textcolor{##f6f7f7}{#1}");
g("\\grayB", "\\textcolor{##f0f1f2}{#1}");
g("\\grayC", "\\textcolor{##e3e5e6}{#1}");
g("\\grayD", "\\textcolor{##d6d8da}{#1}");
g("\\grayE", "\\textcolor{##babec2}{#1}");
g("\\grayF", "\\textcolor{##888d93}{#1}");
g("\\grayG", "\\textcolor{##626569}{#1}");
g("\\grayH", "\\textcolor{##3b3e40}{#1}");
g("\\grayI", "\\textcolor{##21242c}{#1}");
g("\\kaBlue", "\\textcolor{##314453}{#1}");
g("\\kaGreen", "\\textcolor{##71B307}{#1}");
var la = {
  "^": !0,
  // Parser.js
  _: !0,
  // Parser.js
  "\\limits": !0,
  // Parser.js
  "\\nolimits": !0
  // Parser.js
};
class In {
  constructor(e, t, i) {
    this.settings = void 0, this.expansionCount = void 0, this.lexer = void 0, this.macros = void 0, this.stack = void 0, this.mode = void 0, this.settings = t, this.expansionCount = 0, this.feed(e), this.macros = new $n(Rn, t.macros), this.mode = i, this.stack = [];
  }
  /**
   * Feed a new input string to the same MacroExpander
   * (with existing macros etc.).
   */
  feed(e) {
    this.lexer = new ci(e, this.settings);
  }
  /**
   * Switches between "text" and "math" modes.
   */
  switchMode(e) {
    this.mode = e;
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
  pushToken(e) {
    this.stack.push(e);
  }
  /**
   * Append an array of tokens to the token stack.
   */
  pushTokens(e) {
    this.stack.push(...e);
  }
  /**
   * Find an macro argument without expanding tokens and append the array of
   * tokens to the token stack. Uses Token as a container for the result.
   */
  scanArgument(e) {
    var t, i, a;
    if (e) {
      if (this.consumeSpaces(), this.future().text !== "[")
        return null;
      t = this.popToken();
      var s = this.consumeArg(["]"]);
      a = s.tokens, i = s.end;
    } else {
      var n = this.consumeArg();
      a = n.tokens, t = n.start, i = n.end;
    }
    return this.pushToken(new Be("EOF", i.loc)), this.pushTokens(a), new Be("", Ee.range(t, i));
  }
  /**
   * Consume all following space tokens, without expansion.
   */
  consumeSpaces() {
    for (; ; ) {
      var e = this.future();
      if (e.text === " ")
        this.stack.pop();
      else
        break;
    }
  }
  /**
   * Consume an argument from the token stream, and return the resulting array
   * of tokens and start/end token.
   */
  consumeArg(e) {
    var t = [], i = e && e.length > 0;
    i || this.consumeSpaces();
    var a = this.future(), s, n = 0, o = 0;
    do {
      if (s = this.popToken(), t.push(s), s.text === "{")
        ++n;
      else if (s.text === "}") {
        if (--n, n === -1)
          throw new I("Extra }", s);
      } else if (s.text === "EOF")
        throw new I("Unexpected end of input in a macro argument, expected '" + (e && i ? e[o] : "}") + "'", s);
      if (e && i)
        if ((n === 0 || n === 1 && e[o] === "{") && s.text === e[o]) {
          if (++o, o === e.length) {
            t.splice(-o, o);
            break;
          }
        } else
          o = 0;
    } while (n !== 0 || i);
    return a.text === "{" && t[t.length - 1].text === "}" && (t.pop(), t.shift()), t.reverse(), {
      tokens: t,
      start: a,
      end: s
    };
  }
  /**
   * Consume the specified number of (delimited) arguments from the token
   * stream and return the resulting array of arguments.
   */
  consumeArgs(e, t) {
    if (t) {
      if (t.length !== e + 1)
        throw new I("The length of delimiters doesn't match the number of args!");
      for (var i = t[0], a = 0; a < i.length; a++) {
        var s = this.popToken();
        if (i[a] !== s.text)
          throw new I("Use of the macro doesn't match its definition", s);
      }
    }
    for (var n = [], o = 0; o < e; o++)
      n.push(this.consumeArg(t && t[o + 1]).tokens);
    return n;
  }
  /**
   * Increment `expansionCount` by the specified amount.
   * Throw an error if it exceeds `maxExpand`.
   */
  countExpansion(e) {
    if (this.expansionCount += e, this.expansionCount > this.settings.maxExpand)
      throw new I("Too many expansions: infinite loop or need to increase maxExpand setting");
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
  expandOnce(e) {
    var t = this.popToken(), i = t.text, a = t.noexpand ? null : this._getExpansion(i);
    if (a == null || e && a.unexpandable) {
      if (e && a == null && i[0] === "\\" && !this.isDefined(i))
        throw new I("Undefined control sequence: " + i);
      return this.pushToken(t), !1;
    }
    this.countExpansion(1);
    var s = a.tokens, n = this.consumeArgs(a.numArgs, a.delimiters);
    if (a.numArgs) {
      s = s.slice();
      for (var o = s.length - 1; o >= 0; --o) {
        var h = s[o];
        if (h.text === "#") {
          if (o === 0)
            throw new I("Incomplete placeholder at end of macro body", h);
          if (h = s[--o], h.text === "#")
            s.splice(o + 1, 1);
          else if (/^[1-9]$/.test(h.text))
            s.splice(o, 2, ...n[+h.text - 1]);
          else
            throw new I("Not a valid argument number", h);
        }
      }
    }
    return this.pushTokens(s), s.length;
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
        var e = this.stack.pop();
        return e.treatAsRelax && (e.text = "\\relax"), e;
      }
  }
  /**
   * Fully expand the given macro name and return the resulting list of
   * tokens, or return `undefined` if no such macro is defined.
   */
  expandMacro(e) {
    return this.macros.has(e) ? this.expandTokens([new Be(e)]) : void 0;
  }
  /**
   * Fully expand the given token stream and return the resulting list of
   * tokens.  Note that the input tokens are in reverse order, but the
   * output tokens are in forward order.
   */
  expandTokens(e) {
    var t = [], i = this.stack.length;
    for (this.pushTokens(e); this.stack.length > i; )
      if (this.expandOnce(!0) === !1) {
        var a = this.stack.pop();
        a.treatAsRelax && (a.noexpand = !1, a.treatAsRelax = !1), t.push(a);
      }
    return this.countExpansion(t.length), t;
  }
  /**
   * Fully expand the given macro name and return the result as a string,
   * or return `undefined` if no such macro is defined.
   */
  expandMacroAsText(e) {
    var t = this.expandMacro(e);
    return t && t.map((i) => i.text).join("");
  }
  /**
   * Returns the expanded macro as a reversed array of tokens and a macro
   * argument count.  Or returns `null` if no such macro.
   */
  _getExpansion(e) {
    var t = this.macros.get(e);
    if (t == null)
      return t;
    if (e.length === 1) {
      var i = this.lexer.catcodes[e];
      if (i != null && i !== 13)
        return;
    }
    var a = typeof t == "function" ? t(this) : t;
    if (typeof a == "string") {
      var s = 0;
      if (a.includes("#"))
        for (var n = a.replace(/##/g, ""); n.includes("#" + (s + 1)); )
          ++s;
      for (var o = new ci(a, this.settings), h = [], u = o.lex(); u.text !== "EOF"; )
        h.push(u), u = o.lex();
      h.reverse();
      var m = {
        tokens: h,
        numArgs: s
      };
      return m;
    }
    return a;
  }
  /**
   * Determine whether a command is currently "defined" (has some
   * functionality), meaning that it's a macro (in the current group),
   * a function, a symbol, or one of the special commands listed in
   * `implicitCommands`.
   */
  isDefined(e) {
    return this.macros.has(e) || Object.prototype.hasOwnProperty.call(st, e) || Object.prototype.hasOwnProperty.call(me.math, e) || Object.prototype.hasOwnProperty.call(me.text, e) || Object.prototype.hasOwnProperty.call(la, e);
  }
  /**
   * Determine whether a command is expandable.
   */
  isExpandable(e) {
    var t = this.macros.get(e);
    return t != null ? typeof t == "string" || typeof t == "function" || !t.unexpandable : Object.prototype.hasOwnProperty.call(st, e) && !st[e].primitive;
  }
}
var mi = /^[₊₋₌₍₎₀₁₂₃₄₅₆₇₈₉ₐₑₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓᵦᵧᵨᵩᵪ]/, Zt = Object.freeze({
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
}), R0 = {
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
}, fi = {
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
class m0 {
  constructor(e, t) {
    this.mode = void 0, this.gullet = void 0, this.settings = void 0, this.leftrightDepth = void 0, this.nextToken = void 0, this.mode = "math", this.gullet = new In(e, t, this.mode), this.settings = t, this.leftrightDepth = 0, this.nextToken = null;
  }
  /**
   * Checks a result to make sure it has the right type, and throws an
   * appropriate error otherwise.
   */
  expect(e, t) {
    if (t === void 0 && (t = !0), this.fetch().text !== e)
      throw new I("Expected '" + e + "', got '" + this.fetch().text + "'", this.fetch());
    t && this.consume();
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
  switchMode(e) {
    this.mode = e, this.gullet.switchMode(e);
  }
  /**
   * Main parsing function, which parses an entire input.
   */
  parse() {
    this.settings.globalGroup || this.gullet.beginGroup(), this.settings.colorIsTextColor && this.gullet.macros.set("\\color", "\\textcolor");
    try {
      var e = this.parseExpression(!1);
      return this.expect("EOF"), this.settings.globalGroup || this.gullet.endGroup(), e;
    } finally {
      this.gullet.endGroups();
    }
  }
  /**
   * Fully parse a separate sequence of tokens as a separate job.
   * Tokens should be specified in reverse order, as in a MacroDefinition.
   */
  subparse(e) {
    var t = this.nextToken;
    this.consume(), this.gullet.pushToken(new Be("}")), this.gullet.pushTokens(e);
    var i = this.parseExpression(!1);
    return this.expect("}"), this.nextToken = t, i;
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
  parseExpression(e, t) {
    for (var i = []; ; ) {
      this.mode === "math" && this.consumeSpaces();
      var a = this.fetch();
      if (m0.endOfExpression.has(a.text) || t && a.text === t || e && st[a.text] && st[a.text].infix)
        break;
      var s = this.parseAtom(t);
      if (s) {
        if (s.type === "internal")
          continue;
      } else break;
      i.push(s);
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
  handleInfixNodes(e) {
    for (var t = -1, i, a = 0; a < e.length; a++) {
      var s = e[a];
      if (s.type === "infix") {
        if (t !== -1)
          throw new I("only one infix operator per group", s.token);
        t = a, i = s.replaceWith;
      }
    }
    if (t !== -1 && i) {
      var n, o, h = e.slice(0, t), u = e.slice(t + 1);
      h.length === 1 && h[0].type === "ordgroup" ? n = h[0] : n = {
        type: "ordgroup",
        mode: this.mode,
        body: h
      }, u.length === 1 && u[0].type === "ordgroup" ? o = u[0] : o = {
        type: "ordgroup",
        mode: this.mode,
        body: u
      };
      var m;
      return i === "\\\\abovefrac" ? m = this.callFunction(i, [n, e[t], o], []) : m = this.callFunction(i, [n, o], []), [m];
    } else
      return e;
  }
  /**
   * Handle a subscript or superscript with nice errors.
   */
  handleSupSubscript(e) {
    var t = this.fetch(), i = t.text;
    this.consume(), this.consumeSpaces();
    var a;
    do {
      var s;
      a = this.parseGroup(e);
    } while (((s = a) == null ? void 0 : s.type) === "internal");
    if (!a)
      throw new I("Expected group after '" + i + "'", t);
    return a;
  }
  /**
   * Converts the textual input of an unsupported command into a text node
   * contained within a color node whose color is determined by errorColor
   */
  formatUnsupportedCmd(e) {
    for (var t = [], i = 0; i < e.length; i++)
      t.push({
        type: "textord",
        mode: "text",
        text: e[i]
      });
    var a = {
      type: "text",
      mode: this.mode,
      body: t
    }, s = {
      type: "color",
      mode: this.mode,
      color: this.settings.errorColor,
      body: [a]
    };
    return s;
  }
  /**
   * Parses a group with optional super/subscripts.
   */
  parseAtom(e) {
    var t = this.parseGroup("atom", e);
    if ((t == null ? void 0 : t.type) === "internal" || this.mode === "text")
      return t;
    for (var i, a; ; ) {
      this.consumeSpaces();
      var s = this.fetch();
      if (s.text === "\\limits" || s.text === "\\nolimits") {
        if (t && t.type === "op")
          t.limits = s.text === "\\limits", t.alwaysHandleSupSub = !0;
        else if (t && t.type === "operatorname")
          t.alwaysHandleSupSub && (t.limits = s.text === "\\limits");
        else
          throw new I("Limit controls must follow a math operator", s);
        this.consume();
      } else if (s.text === "^") {
        if (i)
          throw new I("Double superscript", s);
        i = this.handleSupSubscript("superscript");
      } else if (s.text === "_") {
        if (a)
          throw new I("Double subscript", s);
        a = this.handleSupSubscript("subscript");
      } else if (s.text === "'") {
        if (i)
          throw new I("Double superscript", s);
        var n = {
          type: "textord",
          mode: this.mode,
          text: "\\prime"
        }, o = [n];
        for (this.consume(); this.fetch().text === "'"; )
          o.push(n), this.consume();
        this.fetch().text === "^" && o.push(this.handleSupSubscript("superscript")), i = {
          type: "ordgroup",
          mode: this.mode,
          body: o
        };
      } else if (Zt[s.text]) {
        var h = mi.test(s.text), u = [];
        for (u.push(new Be(Zt[s.text])), this.consume(); ; ) {
          var m = this.fetch().text;
          if (!Zt[m] || mi.test(m) !== h)
            break;
          u.unshift(new Be(Zt[m])), this.consume();
        }
        var f = this.subparse(u);
        h ? a = {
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
      base: t,
      sup: i,
      sub: a
    } : i ? {
      type: "supsub",
      mode: this.mode,
      base: t,
      sup: i
    } : a ? {
      type: "supsub",
      mode: this.mode,
      base: t,
      sub: a
    } : t;
  }
  /**
   * Parses an entire function, including its base and all of its arguments.
   */
  parseFunction(e, t) {
    var i = this.fetch(), a = i.text, s = st[a];
    if (!s)
      return null;
    if (this.consume(), t && t !== "atom" && !s.allowedInArgument)
      throw new I("Got function '" + a + "' with no arguments" + (t ? " as " + t : ""), i);
    if (this.mode === "text" && !s.allowedInText)
      throw new I("Can't use function '" + a + "' in text mode", i);
    if (this.mode === "math" && s.allowedInMath === !1)
      throw new I("Can't use function '" + a + "' in math mode", i);
    var n = this.parseArguments(a, s), o = n.args, h = n.optArgs;
    return this.callFunction(a, o, h, i, e);
  }
  /**
   * Call a function handler with a suitable context and arguments.
   */
  callFunction(e, t, i, a, s) {
    var n = {
      funcName: e,
      parser: this,
      token: a,
      breakOnTokenText: s
    }, o = st[e];
    if (o && o.handler)
      return o.handler(n, t, i);
    throw new I("No function handler for " + e);
  }
  /**
   * Parses the arguments of a function or environment
   */
  parseArguments(e, t) {
    var i, a = (i = t.numOptionalArgs) != null ? i : 0, s = t.numArgs + a;
    if (s === 0)
      return {
        args: [],
        optArgs: []
      };
    for (var n = [], o = [], h = 0; h < s; h++) {
      var u, m = (u = t.argTypes) == null ? void 0 : u[h], f = h < a;
      ("primitive" in t && t.primitive && m == null || // \sqrt expands into primitive if optional argument doesn't exist
      t.type === "sqrt" && h === 1 && o[0] == null) && (m = "primitive");
      var d = this.parseGroupOfType("argument to '" + e + "'", m, f);
      if (f)
        o.push(d);
      else if (d != null)
        n.push(d);
      else
        throw new I("Null argument, please report this as a bug");
    }
    return {
      args: n,
      optArgs: o
    };
  }
  /**
   * Parses a group when the mode is changing.
   */
  parseGroupOfType(e, t, i) {
    switch (t) {
      case "color":
        return this.parseColorGroup(i);
      case "size":
        return this.parseSizeGroup(i);
      case "url":
        return this.parseUrlGroup(i);
      case "math":
      case "text":
        return this.parseArgumentGroup(i, t);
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
        var s = this.parseStringGroup(i);
        return s != null ? {
          type: "raw",
          mode: "text",
          string: s.text
        } : null;
      }
      case "primitive": {
        if (i)
          throw new I("A primitive argument cannot be optional");
        var n = this.parseGroup(e);
        if (n == null)
          throw new I("Expected group as " + e, this.fetch());
        return n;
      }
      case "original":
      case void 0:
        return this.parseArgumentGroup(i);
      default:
        throw new I("Unknown group type as " + e, this.fetch());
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
  parseStringGroup(e) {
    var t = this.gullet.scanArgument(e);
    if (t == null)
      return null;
    for (var i = "", a; (a = this.fetch()).text !== "EOF"; )
      i += a.text, this.consume();
    return this.consume(), t.text = i, t;
  }
  /**
   * Parses a regex-delimited group: the largest sequence of tokens
   * whose concatenated strings match `regex`. Returns the string
   * formed by the tokens plus some position information.
   */
  parseRegexGroup(e, t) {
    for (var i = this.fetch(), a = i, s = "", n; (n = this.fetch()).text !== "EOF" && e.test(s + n.text); )
      a = n, s += a.text, this.consume();
    if (s === "")
      throw new I("Invalid " + t + ": '" + i.text + "'", i);
    return i.range(a, s);
  }
  /**
   * Parses a color description.
   */
  parseColorGroup(e) {
    var t = this.parseStringGroup(e);
    if (t == null)
      return null;
    var i = /^(#[a-f0-9]{3,4}|#[a-f0-9]{6}|#[a-f0-9]{8}|[a-f0-9]{6}|[a-z]+)$/i.exec(t.text);
    if (!i)
      throw new I("Invalid color: '" + t.text + "'", t);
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
  parseSizeGroup(e) {
    var t, i = !1;
    if (this.gullet.consumeSpaces(), !e && this.gullet.future().text !== "{" ? t = this.parseRegexGroup(/^[-+]? *(?:$|\d+|\d+\.\d*|\.\d*) *[a-z]{0,2} *$/, "size") : t = this.parseStringGroup(e), !t)
      return null;
    !e && t.text.length === 0 && (t.text = "0pt", i = !0);
    var a = /([-+]?) *(\d+(?:\.\d*)?|\.\d+) *([a-z]{2})/.exec(t.text);
    if (!a)
      throw new I("Invalid size: '" + t.text + "'", t);
    var s = {
      number: +(a[1] + a[2]),
      // sign + magnitude, cast to number
      unit: a[3]
    };
    if (!wi(s))
      throw new I("Invalid unit: '" + s.unit + "'", t);
    return {
      type: "size",
      mode: this.mode,
      value: s,
      isBlank: i
    };
  }
  /**
   * Parses an URL, checking escaped letters and allowed protocols,
   * and setting the catcode of % as an active character (as in \hyperref).
   */
  parseUrlGroup(e) {
    this.gullet.lexer.setCatcode("%", 13), this.gullet.lexer.setCatcode("~", 12);
    var t = this.parseStringGroup(e);
    if (this.gullet.lexer.setCatcode("%", 14), this.gullet.lexer.setCatcode("~", 13), t == null)
      return null;
    var i = t.text.replace(/\\([#$%&~_^{}])/g, "$1");
    return {
      type: "url",
      mode: this.mode,
      url: i
    };
  }
  /**
   * Parses an argument with the mode specified.
   */
  parseArgumentGroup(e, t) {
    var i = this.gullet.scanArgument(e);
    if (i == null)
      return null;
    var a = this.mode;
    t && this.switchMode(t), this.gullet.beginGroup();
    var s = this.parseExpression(!1, "EOF");
    this.expect("EOF"), this.gullet.endGroup();
    var n = {
      type: "ordgroup",
      mode: this.mode,
      loc: i.loc,
      body: s
    };
    return t && this.switchMode(a), n;
  }
  /**
   * Parses an ordinary group, which is either a single nucleus (like "x")
   * or an expression in braces (like "{x+y}") or an implicit group, a group
   * that starts at the current position, and ends right before a higher explicit
   * group ends, or at EOF.
   */
  parseGroup(e, t) {
    var i = this.fetch(), a = i.text, s;
    if (a === "{" || a === "\\begingroup") {
      this.consume();
      var n = a === "{" ? "}" : "\\endgroup";
      this.gullet.beginGroup();
      var o = this.parseExpression(!1, n), h = this.fetch();
      this.expect(n), this.gullet.endGroup(), s = {
        type: "ordgroup",
        mode: this.mode,
        loc: Ee.range(i, h),
        body: o,
        // A group formed by \begingroup...\endgroup is a semi-simple group
        // which doesn't affect spacing in math mode, i.e., is transparent.
        // https://tex.stackexchange.com/questions/1930/when-should-one-
        // use-begingroup-instead-of-bgroup
        semisimple: a === "\\begingroup" || void 0
      };
    } else if (s = this.parseFunction(t, e) || this.parseSymbol(), s == null && a[0] === "\\" && !Object.prototype.hasOwnProperty.call(la, a)) {
      if (this.settings.throwOnError)
        throw new I("Undefined control sequence: " + a, i);
      s = this.formatUnsupportedCmd(a), this.consume();
    }
    return s;
  }
  /**
   * Form ligature-like combinations of characters for text mode.
   * This includes inputs like "--", "---", "``" and "''".
   * The result will simply replace multiple textord nodes with a single
   * character in each value by a single textord node having multiple
   * characters in its value.  The representation is still ASCII source.
   * The group will be modified in place.
   */
  formLigatures(e) {
    for (var t = e.length - 1, i = 0; i < t; ++i) {
      var a = e[i];
      if (a.type === "textord") {
        var s = a.text, n = e[i + 1];
        if (!(!n || n.type !== "textord")) {
          if (s === "-" && n.text === "-") {
            var o = e[i + 2];
            i + 1 < t && o && o.type === "textord" && o.text === "-" ? (e.splice(i, 3, {
              type: "textord",
              mode: "text",
              loc: Ee.range(a, o),
              text: "---"
            }), t -= 2) : (e.splice(i, 2, {
              type: "textord",
              mode: "text",
              loc: Ee.range(a, n),
              text: "--"
            }), t -= 1);
          }
          (s === "'" || s === "`") && n.text === s && (e.splice(i, 2, {
            type: "textord",
            mode: "text",
            loc: Ee.range(a, n),
            text: s + s
          }), t -= 1);
        }
      }
    }
  }
  /**
   * Parse a single symbol out of the string. Here, we handle single character
   * symbols and special functions like \verb.
   */
  parseSymbol() {
    var e = this.fetch(), t = e.text;
    if (/^\\verb[^a-zA-Z]/.test(t)) {
      this.consume();
      var i = t.slice(5), a = i.charAt(0) === "*";
      if (a && (i = i.slice(1)), i.length < 2 || i.charAt(0) !== i.slice(-1))
        throw new I(`\\verb assertion failed --
                    please report what input caused this bug`);
      return i = i.slice(1, -1), {
        type: "verb",
        mode: "text",
        body: i,
        star: a
      };
    }
    Object.prototype.hasOwnProperty.call(fi, t[0]) && !me[this.mode][t[0]] && (this.settings.strict && this.mode === "math" && this.settings.reportNonstrict("unicodeTextInMathMode", 'Accented Unicode text character "' + t[0] + '" used in math mode', e), t = fi[t[0]] + t.slice(1));
    var s = Pn.exec(t);
    s && (t = t.substring(0, s.index), t === "i" ? t = "ı" : t === "j" && (t = "ȷ"));
    var n;
    if (me[this.mode][t]) {
      this.settings.strict && this.mode === "math" && q0.includes(t) && this.settings.reportNonstrict("unicodeTextInMathMode", 'Latin-1/Unicode text character "' + t[0] + '" used in math mode', e);
      var o = me[this.mode][t].group, h = Ee.range(e), u;
      qs(o) ? u = {
        type: "atom",
        mode: this.mode,
        family: o,
        loc: h,
        text: t
      } : u = {
        type: o,
        mode: this.mode,
        loc: h,
        text: t
      }, n = u;
    } else if (t.charCodeAt(0) >= 128)
      this.settings.strict && (bi(t.charCodeAt(0)) ? this.mode === "math" && this.settings.reportNonstrict("unicodeTextInMathMode", 'Unicode text character "' + t[0] + '" used in math mode', e) : this.settings.reportNonstrict("unknownSymbol", 'Unrecognized Unicode character "' + t[0] + '"' + (" (" + t.charCodeAt(0) + ")"), e)), n = {
        type: "textord",
        mode: "text",
        loc: Ee.range(e),
        text: t
      };
    else
      return null;
    if (this.consume(), s)
      for (var m = 0; m < s[0].length; m++) {
        var f = s[0][m];
        if (!R0[f])
          throw new I("Unknown accent ' " + f + "'", e);
        var d = R0[f][this.mode] || R0[f].text;
        if (!d)
          throw new I("Accent " + f + " unsupported in " + this.mode + " mode", e);
        n = {
          type: "accent",
          mode: this.mode,
          loc: Ee.range(e),
          label: d,
          isStretchy: !1,
          isShifty: !0,
          base: n
        };
      }
    return n;
  }
}
m0.endOfExpression = /* @__PURE__ */ new Set(["}", "\\endgroup", "\\end", "\\right", "&"]);
var pr = function(e, t) {
  if (!(typeof e == "string" || e instanceof String))
    throw new TypeError("KaTeX can only parse string typed expression");
  var i = new m0(e, t);
  delete i.gullet.macros.current["\\df@tag"];
  var a = i.parse();
  if (delete i.gullet.macros.current["\\current@color"], delete i.gullet.macros.current["\\color"], i.gullet.macros.get("\\df@tag")) {
    if (!t.displayMode)
      throw new I("\\tag works only in display equations");
    a = [{
      type: "tag",
      mode: "text",
      body: a,
      tag: i.subparse([new Be("\\df@tag")])
    }];
  }
  return a;
}, ha = function(e, t, i) {
  t.textContent = "";
  var a = gr(e, i).toNode();
  t.appendChild(a);
};
typeof document < "u" && document.compatMode !== "CSS1Compat" && (typeof console < "u" && console.warn("Warning: KaTeX doesn't work in quirks mode. Make sure your website has a suitable doctype."), ha = function() {
  throw new I("KaTeX doesn't work in quirks mode.");
});
var Bn = function(e, t) {
  var i = gr(e, t).toMarkup();
  return i;
}, Dn = function(e, t) {
  var i = new tr(t);
  return pr(e, i);
}, ca = function(e, t, i) {
  if (i.throwOnError || !(e instanceof I))
    throw e;
  var a = E(["katex-error"], [new De(t)]);
  return a.setAttribute("title", e.toString()), a.setAttribute("style", "color:" + i.errorColor), a;
}, gr = function(e, t) {
  var i = new tr(t);
  try {
    var a = pr(e, i);
    return Ps(a, e, i);
  } catch (s) {
    return ca(s, e, i);
  }
}, Ln = function(e, t) {
  var i = new tr(t);
  try {
    var a = pr(e, i);
    return zs(a, e, i);
  } catch (s) {
    return ca(s, e, i);
  }
}, Nn = "0.18.7", qn = {
  Span: zt,
  Anchor: i0,
  SymbolNode: De,
  SvgNode: Je,
  PathNode: lt,
  LineNode: N0
}, Q0 = {
  /**
   * Current KaTeX version
   */
  version: Nn,
  /**
   * Renders the given LaTeX into an HTML+MathML combination, and adds
   * it as a child to the specified DOM node.
   */
  render: ha,
  /**
   * Renders the given LaTeX into an HTML+MathML combination string,
   * for sending to the client.
   */
  renderToString: Bn,
  /**
   * KaTeX error, usually during parsing.
   */
  ParseError: I,
  /**
   * The schema of Settings
   */
  SETTINGS_SCHEMA: B0,
  /**
   * Parses the given LaTeX into KaTeX's internal parse tree structure,
   * without rendering to HTML or MathML.
   *
   * NOTE: This method is not currently recommended for public use.
   * The internal tree representation is unstable and is very likely
   * to change. Use at your own risk.
   */
  __parse: Dn,
  /**
   * Renders the given LaTeX into an HTML+MathML internal DOM tree
   * representation, without flattening that representation to a string.
   *
   * NOTE: This method is not currently recommended for public use.
   * The internal tree representation is unstable and is very likely
   * to change. Use at your own risk.
   */
  __renderToDomTree: gr,
  /**
   * Renders the given LaTeX into an HTML internal DOM tree representation,
   * without MathML and without flattening that representation to a string.
   *
   * NOTE: This method is not currently recommended for public use.
   * The internal tree representation is unstable and is very likely
   * to change. Use at your own risk.
   */
  __renderToHTMLTree: Ln,
  /**
   * extends internal font metrics object with a new object
   * each key in the new object represents a font name
  */
  __setFontMetrics: hs,
  /**
   * adds a new symbol to builtin symbols table
   */
  __defineSymbol: l,
  /**
   * adds a new function to builtin function list,
   * which directly produce parse tree elements
   * and have their own html/mathml builders
   */
  __defineFunction: q,
  /**
   * adds a new macro to builtin macro list
   */
  __defineMacro: g,
  /**
   * Expose the dom tree node types, which can be useful for type checking nodes.
   *
   * NOTE: These methods are not currently recommended for public use.
   * The internal tree representation is unstable and is very likely
   * to change. Use at your own risk.
   */
  __domTree: qn
};
function On() {
  if (typeof document > "u" || document.getElementById("learnit-katex-style")) return;
  const e = document.createElement("link");
  e.id = "learnit-katex-style", e.rel = "stylesheet", e.href = "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css", e.crossOrigin = "anonymous", document.head.appendChild(e);
}
class Fn {
  constructor() {
    y(this, "container", null);
    y(this, "activeElements", /* @__PURE__ */ new Map());
    On();
  }
  attach(e) {
    const t = e.parentElement;
    if (!t) return;
    window.getComputedStyle(t).position === "static" && (t.style.position = "relative"), this.container || (this.container = document.createElement("div"), this.container.className = "learnit-latex-overlay", this.container.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        overflow: hidden;
        z-index: 10;
      `, t.appendChild(this.container));
  }
  updateElement(e, t, i, a, s) {
    if (!this.container) return;
    const n = String(e);
    let o = this.activeElements.get(n);
    o || (o = document.createElement("div"), o.id = `latex_${n}`, this.container.appendChild(o), this.activeElements.set(n, o)), o.innerHTML = t;
    const h = s.align ?? "center";
    let u = "-50%";
    h === "left" ? u = "0%" : h === "right" && (u = "-100%");
    const m = s.background ? `background: ${s.background};` : "", f = s.border ? `border: ${s.border};` : "", d = s.padding ?? 4, v = s.borderRadius ?? 6, x = s.fontSize ?? 18, b = s.color ?? "#f8fafc", w = s.opacity ?? 1;
    o.style.cssText = `
      position: absolute;
      left: ${i}px;
      top: ${a}px;
      transform: translate(${u}, -50%);
      font-size: ${x}px;
      color: ${b};
      ${m}
      ${f}
      padding: ${d}px ${d * 1.5}px;
      border-radius: ${v}px;
      opacity: ${w};
      line-height: 1.2;
      user-select: text;
      white-space: nowrap;
      box-shadow: ${s.background ? "0 4px 12px rgba(0,0,0,0.3)" : "none"};
      transition: opacity 0.15s ease;
    `;
  }
  removeElement(e) {
    const t = String(e), i = this.activeElements.get(t);
    i && i.parentElement && i.parentElement.removeChild(i), this.activeElements.delete(t);
  }
  clear() {
    for (const e of this.activeElements.values())
      e.parentElement && e.parentElement.removeChild(e);
    this.activeElements.clear();
  }
  dispose() {
    this.clear(), this.container && this.container.parentElement && (this.container.parentElement.removeChild(this.container), this.container = null);
  }
}
class ua extends Qe {
  constructor(t = "", i = {}) {
    super();
    y(this, "type", "mathtex");
    y(this, "tex");
    y(this, "fontSize");
    y(this, "color");
    y(this, "displayMode");
    y(this, "background");
    y(this, "padding");
    y(this, "border");
    y(this, "borderRadius");
    y(this, "align");
    y(this, "renderedHtml", "");
    this.tex = t, this.fontSize = i.fontSize ?? 18, this.color = i.color ?? "#f8fafc", this.displayMode = i.displayMode ?? !1, this.background = i.background, this.padding = i.padding ?? 4, this.border = i.border, this.borderRadius = i.borderRadius ?? 6, this.align = i.align ?? "center", this.fill = { color: this.color }, this.compile();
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
      this.renderedHtml = Q0.renderToString(this.tex, {
        displayMode: this.displayMode,
        throwOnError: !1,
        output: "htmlAndMathml"
      });
    } catch {
      this.renderedHtml = `<span style="color: #ef4444; font-family: monospace;">[LaTeX Error: ${this.tex}]</span>`;
    }
  }
  setTex(t) {
    this.tex !== t && (this.tex = t, this.compile());
  }
  getLocalBounds(t = new Ce()) {
    const i = this.tex.length * (this.fontSize * 0.7) + this.padding * 2, a = this.fontSize * 1.5 + this.padding * 2;
    let s = -i * 0.5, n = i * 0.5;
    return this.align === "left" ? (s = 0, n = i) : this.align === "right" && (s = -i, n = 0), t.set(s, -a * 0.5, n, a * 0.5);
  }
}
function Te(r, e, t, i = "#ffffff") {
  t ? (r.strokeStyle = e || i, r.stroke()) : (r.fillStyle = e, r.fill());
}
const Hn = [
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
    draw: (r, e) => {
      const { color: t, secondaryColor: i, wireframe: a, props: s } = e, n = s.wheelColor ?? (a ? t : "#0f172a"), o = s.hubColor ?? "#94a3b8", h = s.windowColor ?? (a ? t : "rgba(186, 230, 253, 0.4)"), u = s.headlights !== !1;
      r.beginPath(), r.moveTo(-50, 4), r.lineTo(-50, -4), r.quadraticCurveTo(-46, -10, -32, -10), r.lineTo(-18, -24), r.lineTo(15, -24), r.lineTo(32, -8), r.lineTo(48, -4), r.quadraticCurveTo(52, 0, 52, 6), r.lineTo(42, 6), r.arc(30, 6, 12, 0, Math.PI, !0), r.lineTo(-18, 6), r.arc(-30, 6, 12, 0, Math.PI, !0), r.lineTo(-50, 6), r.closePath(), Te(r, t, a), r.strokeStyle = a ? t : "#0284c7", r.lineWidth = 2, r.stroke(), a || (r.beginPath(), r.moveTo(-15, -22), r.lineTo(-3, -22), r.lineTo(-3, -9), r.lineTo(-14, -9), r.closePath(), r.fillStyle = h, r.fill(), r.strokeStyle = "rgba(255, 255, 255, 0.3)", r.lineWidth = 1.5, r.stroke(), r.beginPath(), r.moveTo(1, -22), r.lineTo(13, -22), r.lineTo(28, -9), r.lineTo(1, -9), r.closePath(), r.fillStyle = h, r.fill(), r.strokeStyle = "rgba(255, 255, 255, 0.3)", r.lineWidth = 1.5, r.stroke());
      const m = 10, f = (d, v) => {
        r.beginPath(), r.arc(d, v, m, 0, Math.PI * 2), Te(r, n, a), r.strokeStyle = a ? t : "#334155", r.lineWidth = 2, r.stroke(), a || (r.beginPath(), r.arc(d, v, m * 0.55, 0, Math.PI * 2), r.fillStyle = o, r.fill(), r.beginPath(), r.arc(d, v, m * 0.25, 0, Math.PI * 2), r.fillStyle = "#0f172a", r.fill());
      };
      if (f(-30, 8), f(30, 8), u && (r.beginPath(), r.arc(-49, -2, 3, 0, Math.PI * 2), r.fillStyle = "#ef4444", r.fill(), r.beginPath(), r.arc(50, 0, 3.5, 0, Math.PI * 2), r.fillStyle = "#fbbf24", r.fill(), !a)) {
        r.save();
        const d = r.createRadialGradient(50, 0, 2, 75, 4, 30);
        d.addColorStop(0, "rgba(251, 191, 36, 0.35)"), d.addColorStop(1, "rgba(251, 191, 36, 0)"), r.fillStyle = d, r.beginPath(), r.moveTo(50, -2), r.lineTo(85, -12), r.lineTo(85, 16), r.lineTo(50, 4), r.closePath(), r.fill(), r.restore();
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
    draw: (r, e) => {
      const { color: t, secondaryColor: i, wireframe: a } = e, s = 18, n = { x: -28, y: 4 }, o = { x: 28, y: 4 }, h = { x: -2, y: 4 }, u = { x: -12, y: -18 }, m = { x: 18, y: -20 }, f = { x: 17, y: -28 }, d = { x: -15, y: -24 }, v = (x) => {
        if (r.beginPath(), r.arc(x.x, x.y, s, 0, Math.PI * 2), r.strokeStyle = i, r.lineWidth = 2.5, r.stroke(), !a) {
          r.strokeStyle = "rgba(148, 163, 184, 0.4)", r.lineWidth = 1;
          for (let b = 0; b < 8; b++) {
            const w = b * Math.PI / 4;
            r.beginPath(), r.moveTo(x.x, x.y), r.lineTo(x.x + Math.cos(w) * s, x.y + Math.sin(w) * s), r.stroke();
          }
          r.beginPath(), r.arc(x.x, x.y, 3, 0, Math.PI * 2), r.fillStyle = i, r.fill();
        }
      };
      v(n), v(o), r.beginPath(), r.strokeStyle = t, r.lineWidth = 3, r.lineCap = "round", r.lineJoin = "round", r.moveTo(h.x, h.y), r.lineTo(n.x, n.y), r.lineTo(u.x, u.y), r.lineTo(h.x, h.y), r.lineTo(m.x, m.y), r.moveTo(u.x, u.y), r.lineTo(m.x, m.y), r.stroke(), r.beginPath(), r.moveTo(m.x, m.y), r.lineTo(h.x, h.y), r.stroke(), r.beginPath(), r.strokeStyle = i, r.lineWidth = 2.5, r.moveTo(m.x, m.y), r.lineTo(o.x, o.y), r.stroke(), r.beginPath(), r.strokeStyle = "#f8fafc", r.lineWidth = 2.5, r.moveTo(m.x, m.y), r.lineTo(f.x, f.y), r.lineTo(f.x + 8, f.y), r.stroke(), r.beginPath(), r.strokeStyle = i, r.lineWidth = 2.5, r.moveTo(u.x, u.y), r.lineTo(d.x, d.y), r.stroke(), r.beginPath(), r.fillStyle = "#0f172a", r.strokeStyle = "#f8fafc", r.lineWidth = 1.5, r.ellipse(d.x, d.y, 8, 3, -0.1, 0, Math.PI * 2), r.fill(), r.stroke(), r.beginPath(), r.arc(h.x, h.y, 4, 0, Math.PI * 2), r.fillStyle = "#fbbf24", r.fill(), r.beginPath(), r.moveTo(h.x, h.y), r.lineTo(h.x + 6, h.y + 7), r.strokeStyle = i, r.lineWidth = 2, r.stroke();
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
    draw: (r, e) => {
      const { color: t, secondaryColor: i, wireframe: a, props: s } = e, n = s.mass ?? s.label ?? "M";
      r.beginPath(), r.roundRect(-36, -14, 72, 18, [4, 4, 2, 2]), Te(r, t, a), r.strokeStyle = a ? t : "#38bdf8", r.lineWidth = 2, r.stroke(), r.beginPath(), r.strokeStyle = i, r.lineWidth = 3, r.lineCap = "round", r.moveTo(36, -5), r.lineTo(41, -5), r.stroke(), r.beginPath(), r.arc(41, -5, 3.5, 0, Math.PI * 2), r.fillStyle = i, r.fill(), r.beginPath(), r.moveTo(-36, -5), r.lineTo(-41, -5), r.stroke(), r.beginPath(), r.arc(-41, -5, 3.5, 0, Math.PI * 2), r.fillStyle = i, r.fill();
      const o = (h) => {
        r.beginPath(), r.arc(h, 8, 7, 0, Math.PI * 2), Te(r, a ? t : "#0f172a", a), r.strokeStyle = "#94a3b8", r.lineWidth = 2, r.stroke(), a || (r.beginPath(), r.arc(h, 8, 2.5, 0, Math.PI * 2), r.fillStyle = "#f8fafc", r.fill());
      };
      o(-22), o(22), n && !a && (r.font = "bold 12px sans-serif", r.textAlign = "center", r.textBaseline = "middle", r.fillStyle = "#f8fafc", r.fillText(String(n), 0, -5));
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
    draw: (r, e) => {
      const { color: t, secondaryColor: i, wireframe: a, props: s } = e;
      if (s.thrust !== !1 && !a) {
        r.save();
        const o = r.createLinearGradient(0, 22, 0, 48);
        o.addColorStop(0, "#fef08a"), o.addColorStop(0.4, "#f97316"), o.addColorStop(1, "rgba(239, 68, 68, 0)"), r.beginPath(), r.moveTo(-7, 22), r.quadraticCurveTo(-14, 34, 0, 48), r.quadraticCurveTo(14, 34, 7, 22), r.closePath(), r.fillStyle = o, r.fill(), r.restore();
      }
      r.beginPath(), r.moveTo(-8, 16), r.lineTo(-10, 22), r.lineTo(10, 22), r.lineTo(8, 16), r.closePath(), Te(r, a ? t : "#334155", a), r.strokeStyle = "#94a3b8", r.lineWidth = 1.5, r.stroke(), r.beginPath(), r.moveTo(-12, 6), r.lineTo(-24, 20), r.lineTo(-12, 18), r.closePath(), r.moveTo(12, 6), r.lineTo(24, 20), r.lineTo(12, 18), r.closePath(), Te(r, i, a), r.strokeStyle = a ? t : "#b91c1c", r.lineWidth = 1.5, r.stroke(), r.beginPath(), r.moveTo(-12, -22), r.lineTo(-12, 16), r.lineTo(12, 16), r.lineTo(12, -22), r.closePath(), Te(r, t, a), r.strokeStyle = a ? t : "#cbd5e1", r.lineWidth = 2, r.stroke(), r.beginPath(), r.moveTo(-12, -22), r.quadraticCurveTo(-8, -40, 0, -48), r.quadraticCurveTo(8, -40, 12, -22), r.closePath(), Te(r, i, a), r.strokeStyle = a ? t : "#b91c1c", r.lineWidth = 2, r.stroke(), a || (r.beginPath(), r.arc(0, -6, 5.5, 0, Math.PI * 2), r.fillStyle = "#0284c7", r.fill(), r.strokeStyle = "#38bdf8", r.lineWidth = 2, r.stroke(), r.beginPath(), r.arc(-1.5, -7.5, 2, 0, Math.PI * 2), r.fillStyle = "rgba(255, 255, 255, 0.7)", r.fill());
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
    draw: (r, e) => {
      const { color: t, secondaryColor: i, wireframe: a, props: s } = e, n = s.angle ?? 0.25, o = s.length ?? 65, h = s.bobRadius ?? 12, u = -40, m = Math.sin(n) * o, f = u + Math.cos(n) * o;
      if (r.beginPath(), r.moveTo(-24, u), r.lineTo(24, u), r.strokeStyle = t, r.lineWidth = 3, r.stroke(), !a) {
        r.strokeStyle = "rgba(148, 163, 184, 0.5)", r.lineWidth = 1.5;
        for (let d = -20; d <= 20; d += 8)
          r.beginPath(), r.moveTo(d, u), r.lineTo(d + 5, u - 7), r.stroke();
      }
      r.beginPath(), r.arc(0, u, 3.5, 0, Math.PI * 2), r.fillStyle = "#f8fafc", r.fill(), !a && Math.abs(n) > 0.05 && (r.save(), r.beginPath(), r.setLineDash([4, 4]), r.moveTo(0, u), r.lineTo(0, u + o + 5), r.strokeStyle = "rgba(148, 163, 184, 0.35)", r.lineWidth = 1, r.stroke(), r.restore()), r.beginPath(), r.moveTo(0, u), r.lineTo(m, f), r.strokeStyle = t, r.lineWidth = 2, r.stroke(), r.beginPath(), r.arc(m, f, h, 0, Math.PI * 2), Te(r, i, a), r.strokeStyle = a ? t : "#d97706", r.lineWidth = 2, r.stroke(), a || (r.beginPath(), r.arc(m - h * 0.35, f - h * 0.35, h * 0.35, 0, Math.PI * 2), r.fillStyle = "rgba(255, 255, 255, 0.55)", r.fill());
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
    draw: (r, e) => {
      const { color: t, secondaryColor: i, wireframe: a, props: s } = e, n = s.radius ?? 18, o = -12, h = s.leftHeight ?? 38, u = s.rightHeight ?? 24;
      r.beginPath(), r.moveTo(0, -38), r.lineTo(0, o), r.strokeStyle = t, r.lineWidth = 3.5, r.stroke(), r.beginPath(), r.moveTo(-16, -38), r.lineTo(16, -38), r.strokeStyle = t, r.lineWidth = 3, r.stroke(), r.beginPath(), r.strokeStyle = "#f8fafc", r.lineWidth = 2, r.arc(0, o, n, Math.PI, 0, !1), r.stroke(), r.beginPath(), r.moveTo(-n, o), r.lineTo(-n, o + h), r.stroke(), r.beginPath(), r.moveTo(n, o), r.lineTo(n, o + u), r.stroke();
      const m = (f, d, v) => {
        r.beginPath(), r.roundRect(f - 18 / 2, d, 18, 16, 3), Te(r, i, a), r.strokeStyle = "#0284c7", r.lineWidth = 1.5, r.stroke(), a || (r.font = "bold 10px sans-serif", r.fillStyle = "#f8fafc", r.textAlign = "center", r.textBaseline = "middle", r.fillText(v, f, d + 16 / 2));
      };
      m(-n, o + h, s.m1Label ?? "m₁"), m(n, o + u, s.m2Label ?? "m₂"), r.beginPath(), r.arc(0, o, n, 0, Math.PI * 2), Te(r, a ? t : "#1e293b", a), r.strokeStyle = t, r.lineWidth = 2.5, r.stroke(), a || (r.beginPath(), r.arc(0, o, n * 0.65, 0, Math.PI * 2), r.strokeStyle = "rgba(255, 255, 255, 0.2)", r.lineWidth = 1.5, r.stroke(), r.beginPath(), r.arc(0, o, 3.5, 0, Math.PI * 2), r.fillStyle = "#f8fafc", r.fill());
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
    draw: (r, e) => {
      const { color: t, secondaryColor: i, wireframe: a, props: s } = e, n = s.coils ?? 6, o = s.compression ?? 1, h = s.label ?? s.mass ?? "m", u = -52, m = 18 * o, f = 28, d = 28;
      if (r.beginPath(), r.moveTo(u, -22), r.lineTo(u, 22), r.strokeStyle = "#64748b", r.lineWidth = 3, r.stroke(), !a) {
        r.strokeStyle = "rgba(100, 116, 139, 0.4)", r.lineWidth = 1.5;
        for (let $ = -18; $ <= 18; $ += 7)
          r.beginPath(), r.moveTo(u, $), r.lineTo(u - 6, $ + 6), r.stroke();
      }
      const v = u, x = m, b = x - v, w = 10, T = (b - w * 2) / (n * 2), A = 12;
      r.beginPath(), r.moveTo(v, 0), r.lineTo(v + w, 0);
      for (let $ = 0; $ < n * 2; $++) {
        const P = v + w + T * ($ + 0.5), z = $ % 2 === 0 ? -A : A;
        r.lineTo(P, z);
      }
      r.lineTo(x - w, 0), r.lineTo(x, 0), r.strokeStyle = t, r.lineWidth = 2.5, r.lineCap = "round", r.lineJoin = "round", r.stroke(), r.beginPath(), r.roundRect(x, -d / 2, f, d, 4), Te(r, i, a), r.strokeStyle = a ? t : "#0284c7", r.lineWidth = 2, r.stroke(), !a && h && (r.font = "bold 13px sans-serif", r.fillStyle = "#f8fafc", r.textAlign = "center", r.textBaseline = "middle", r.fillText(String(h), x + f / 2, 0));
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
    draw: (r, e) => {
      const { color: t, secondaryColor: i, wireframe: a, props: s } = e, n = Math.max(0, Math.min(1, s.fillLevel ?? 0.65)), o = 22, h = -30, u = 28, m = 5;
      if (n > 0.02 && !a) {
        const f = u - (u - h - 6) * n;
        r.save(), r.beginPath(), r.moveTo(-o + m, u), r.quadraticCurveTo(o - m, u, o - m, u), r.lineTo(o - 2, f), r.quadraticCurveTo(0, f + 3, -o + 2, f), r.closePath(), r.fillStyle = i, r.globalAlpha = e.opacity * (s.liquidOpacity ?? 0.7), r.fill(), r.beginPath(), r.ellipse(0, f, o - 2, 3, 0, 0, Math.PI * 2), r.strokeStyle = "rgba(255, 255, 255, 0.4)", r.lineWidth = 1.5, r.stroke(), r.restore();
      }
      if (r.beginPath(), r.moveTo(-o - 4, h - 2), r.lineTo(-o, h + 2), r.lineTo(-o, u - m), r.quadraticCurveTo(-o, u, -o + m, u), r.lineTo(o - m, u), r.quadraticCurveTo(o, u, o, u - m), r.lineTo(o, h), r.lineTo(o + 2, h - 2), r.strokeStyle = t, r.lineWidth = 2.5, r.lineCap = "round", r.stroke(), r.beginPath(), r.ellipse(0, h, o, 3, 0, 0, Math.PI * 2), r.strokeStyle = "rgba(255, 255, 255, 0.35)", r.lineWidth = 1.5, r.stroke(), !a) {
        r.strokeStyle = "rgba(255, 255, 255, 0.6)", r.lineWidth = 1.5;
        const f = u - h - 10;
        for (let d = 1; d <= 3; d++) {
          const v = u - f / 4 * d;
          r.beginPath(), r.moveTo(-o + 2, v), r.lineTo(-o + 8, v), r.stroke();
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
    draw: (r, e) => {
      const { color: t, secondaryColor: i, wireframe: a, props: s } = e, n = Math.max(0, Math.min(1, s.chargeLevel ?? 0.75));
      if (r.beginPath(), r.roundRect(28, -7, 6, 14, [0, 2, 2, 0]), Te(r, a ? t : "#94a3b8", a), r.strokeStyle = "#cbd5e1", r.lineWidth = 1.5, r.stroke(), r.beginPath(), r.roundRect(-30, -15, 58, 30, 4), Te(r, t, a), r.strokeStyle = a ? t : "#64748b", r.lineWidth = 2, r.stroke(), n > 0.05 && !a) {
        const h = 44 * n;
        r.beginPath(), r.roundRect(-24, -9, h, 18, 2), r.fillStyle = i, r.fill();
      }
      a || (r.font = "bold 12px sans-serif", r.textAlign = "center", r.textBaseline = "middle", r.fillStyle = "#f8fafc", r.fillText("+", 20, 0), r.fillText("−", -20, 0));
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
    draw: (r, e) => {
      const { color: t, secondaryColor: i, wireframe: a } = e, s = { x: 0, y: 0 };
      r.beginPath(), r.strokeStyle = i, r.lineWidth = 2.5, r.lineCap = "round", r.moveTo(s.x, s.y), r.lineTo(-26, 35), r.moveTo(s.x, s.y), r.lineTo(0, 36), r.moveTo(s.x, s.y), r.lineTo(26, 35), r.stroke(), r.beginPath(), r.moveTo(-16, 20), r.lineTo(16, 20), r.strokeStyle = "rgba(255, 255, 255, 0.4)", r.lineWidth = 1.5, r.stroke(), r.beginPath(), r.arc(s.x, s.y, 4.5, 0, Math.PI * 2), r.fillStyle = "#0f172a", r.strokeStyle = i, r.lineWidth = 2, r.fill(), r.stroke(), r.save(), r.translate(s.x, s.y), r.rotate(-0.38), r.beginPath(), r.moveTo(-26, -6), r.lineTo(28, -8), r.lineTo(28, 8), r.lineTo(-26, 6), r.closePath(), Te(r, t, a), r.strokeStyle = a ? t : "#38bdf8", r.lineWidth = 2, r.stroke(), r.beginPath(), r.roundRect(28, -10, 8, 20, 2), Te(r, i, a), r.strokeStyle = "#f8fafc", r.lineWidth = 1.5, r.stroke(), r.beginPath(), r.rect(-32, -4, 6, 8), Te(r, a ? t : "#334155", a), r.stroke(), r.beginPath(), r.rect(-36, -3, 4, 6), Te(r, a ? t : "#0f172a", a), r.stroke(), r.restore();
    }
  }
], be = class be {
  static initBuiltIns() {
    if (!be.initialized) {
      be.initialized = !0;
      for (const e of Hn)
        be.register(e);
    }
  }
  /**
   * Register an asset model definition.
   */
  static register(e) {
    const t = e.name.toLowerCase();
    if (be.models.set(t, e), e.aliases)
      for (const i of e.aliases)
        be.models.set(i.toLowerCase(), e);
  }
  /**
   * Get an asset model definition by name or alias.
   */
  static get(e) {
    if (be.initialized || be.initBuiltIns(), !!e)
      return be.models.get(e.toLowerCase());
  }
  /**
   * Check if an asset model exists by name or alias.
   */
  static has(e) {
    return be.initialized || be.initBuiltIns(), e ? be.models.has(e.toLowerCase()) : !1;
  }
  /**
   * List all unique primary registered model names.
   */
  static list() {
    be.initialized || be.initBuiltIns();
    const e = /* @__PURE__ */ new Set();
    for (const t of be.models.values())
      e.add(t.name);
    return Array.from(e);
  }
  /**
   * Reset or clear custom models (primarily for test isolation).
   */
  static reset() {
    be.models.clear(), be.initialized = !1, be.initBuiltIns();
  }
};
y(be, "models", /* @__PURE__ */ new Map()), y(be, "initialized", !1);
let nt = be;
nt.initBuiltIns();
class r0 extends Qe {
  constructor(t = {}) {
    super();
    y(this, "type", "asset");
    y(this, "model");
    y(this, "scaleX", 1);
    y(this, "scaleY", 1);
    y(this, "color", "#38bdf8");
    y(this, "secondaryColor", "#94a3b8");
    y(this, "flipX", !1);
    y(this, "flipY", !1);
    y(this, "wireframe", !1);
    y(this, "props", {});
    this.model = t.model ?? "car";
    const i = nt.get(this.model);
    this.color = t.color ?? (i == null ? void 0 : i.defaultColor) ?? "#38bdf8", this.secondaryColor = t.secondaryColor ?? (i == null ? void 0 : i.defaultSecondaryColor) ?? "#94a3b8", t.scale !== void 0 && (Array.isArray(t.scale) ? (this.scaleX = t.scale[0], this.scaleY = t.scale[1]) : (this.scaleX = t.scale, this.scaleY = t.scale)), t.scaleX !== void 0 && (this.scaleX = t.scaleX), t.scaleY !== void 0 && (this.scaleY = t.scaleY), t.flipX !== void 0 && (this.flipX = t.flipX), t.flipY !== void 0 && (this.flipY = t.flipY), t.wireframe !== void 0 && (this.wireframe = t.wireframe), t.opacity !== void 0 && (this.opacity = t.opacity);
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
      "visible"
    ]);
    for (const [s, n] of Object.entries(t))
      a.has(s) || (this.props[s] = n);
  }
  getLocalBounds(t) {
    const i = t ?? new Ce(), a = nt.get(this.model), s = (a == null ? void 0 : a.defaultBounds) ?? { minX: -25, minY: -25, maxX: 25, maxY: 25 }, n = Math.abs(this.scaleX), o = Math.abs(this.scaleY);
    let h = s.minX * n, u = s.maxX * n, m = s.minY * o, f = s.maxY * o;
    if (this.flipX) {
      const d = h;
      h = -u, u = -d;
    }
    if (this.flipY) {
      const d = m;
      m = -f, f = -d;
    }
    return i.min.set(h, m), i.max.set(u, f), i;
  }
  draw(t, i) {
    var o, h;
    if (!this.visible || this.opacity <= 0) return;
    const a = nt.get(this.model);
    t.save(), this.opacity < 1 && (t.globalAlpha *= this.opacity);
    const s = (this.flipX ? -1 : 1) * this.scaleX, n = (this.flipY ? -1 : 1) * this.scaleY;
    if ((s !== 1 || n !== 1) && t.scale(s, n), a) {
      const u = {
        scaleX: this.scaleX,
        scaleY: this.scaleY,
        color: this.color,
        secondaryColor: this.secondaryColor,
        strokeColor: ((o = this.stroke) == null ? void 0 : o.color) ?? "#ffffff",
        strokeWidth: ((h = this.stroke) == null ? void 0 : h.width) ?? 2,
        wireframe: this.wireframe,
        opacity: this.opacity,
        props: this.props
      };
      a.draw(t, u, i);
    } else
      t.strokeStyle = "#ef4444", t.lineWidth = 2, t.strokeRect(-25, -25, 50, 50), t.font = "bold 10px sans-serif", t.fillStyle = "#ef4444", t.textAlign = "center", t.textBaseline = "middle", t.fillText(`? ${this.model}`, 0, 0);
    t.restore();
  }
}
const se = class se {
  static initBuiltIns() {
    se.initialized || (se.initialized = !0, se.register("circle", (e) => new Ie({
      radius: e.radius,
      fill: e.fill,
      stroke: e.stroke,
      strokeWidth: e.strokeWidth
    })), se.register("rectangle", (e) => new vi({
      width: e.width,
      height: e.height,
      cornerRadius: e.cornerRadius,
      anchor: e.anchor,
      fill: e.fill,
      stroke: e.stroke,
      strokeWidth: e.strokeWidth
    })), se.register("line", (e) => new ge({
      start: e.start,
      end: e.end,
      color: e.color,
      width: e.width,
      dash: e.dash,
      cap: e.cap
    })), se.register("arrow", (e) => new vt({
      start: e.start,
      end: e.end,
      color: e.color,
      width: e.width,
      headLength: e.headLength,
      doubleHeaded: e.doubleHeaded
    })), se.register("text", (e) => new Fe({
      text: e.text,
      fontSize: e.fontSize,
      fontWeight: e.fontWeight,
      color: e.color,
      background: e.background,
      padding: e.padding,
      cornerRadius: e.cornerRadius,
      align: e.align,
      baseline: e.baseline
    })), se.register("polygon", (e) => new yi({
      points: e.points,
      fill: e.fill,
      stroke: e.stroke,
      strokeWidth: e.strokeWidth,
      opacity: e.opacity
    })), se.register("mathtex", (e) => new ua(e.tex, {
      fontSize: e.fontSize,
      color: e.color,
      displayMode: e.displayMode,
      background: e.background,
      padding: e.padding,
      border: e.border,
      borderRadius: e.borderRadius,
      align: e.align,
      opacity: e.opacity
    })), se.register("asset", (e) => new r0(e)));
  }
  static register(e, t) {
    const i = e.toLowerCase();
    typeof t == "function" ? se.registrations.set(i, { factory: t }) : se.registrations.set(i, t);
  }
  static create(e) {
    if (se.initialized || se.initBuiltIns(), !e || !e.type) return null;
    const t = se.registrations.get(e.type.toLowerCase());
    return t ? t.factory(e) : null;
  }
  static getDrawHandler(e) {
    var t;
    return se.initialized || se.initBuiltIns(), (t = se.registrations.get(e.toLowerCase())) == null ? void 0 : t.drawHandler;
  }
  static has(e) {
    return se.initialized || se.initBuiltIns(), se.registrations.has(e.toLowerCase());
  }
  static listRegisteredTypes() {
    return se.initialized || se.initBuiltIns(), Array.from(se.registrations.keys());
  }
};
y(se, "registrations", /* @__PURE__ */ new Map()), y(se, "initialized", !1);
let ut = se;
ut.initBuiltIns();
class f0 {
  constructor() {
    y(this, "name", "canvas2d");
    y(this, "stats", {
      drawCalls: 0,
      primitiveCount: 0,
      frameTimeMs: 0
    });
    y(this, "canvas", null);
    y(this, "ctx", null);
    y(this, "dpr", 1);
    y(this, "width", 0);
    y(this, "height", 0);
    y(this, "startTime", 0);
    y(this, "fitScale", 1);
    y(this, "fitOffsetX", 0);
    y(this, "fitOffsetY", 0);
  }
  get viewportWidth() {
    return this.width;
  }
  get viewportHeight() {
    return this.height;
  }
  init(e) {
    this.canvas = e;
    const t = e.getContext("2d", { alpha: !0 });
    if (!t)
      throw new Error("Unable to obtain Canvas2D context.");
    this.ctx = t;
  }
  resize(e, t, i = window.devicePixelRatio || 1) {
    this.width = e, this.height = t, this.dpr = i, this.canvas && (this.canvas.width = Math.round(e * i), this.canvas.height = Math.round(t * i), this.canvas.style.position !== "absolute" && (this.canvas.style.width = `${e}px`, this.canvas.style.height = `${t}px`));
  }
  beginFrame(e) {
    this.startTime = performance.now(), this.stats.drawCalls = 0, this.stats.primitiveCount = 0, !(!this.ctx || !this.canvas) && (this.ctx.setTransform(1, 0, 0, 1, 0, 0), e && e !== "transparent" && e !== "none" ? (this.ctx.fillStyle = e, this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height), this.stats.drawCalls++) : this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height));
  }
  renderScene(e) {
    if (this.ctx) {
      if (e.width > 0 && e.height > 0 && this.width > 0 && this.height > 0) {
        const t = this.width / e.width, i = this.height / e.height;
        this.fitScale = Math.min(t, i), this.fitOffsetX = (this.width - e.width * this.fitScale) / 2, this.fitOffsetY = (this.height - e.height * this.fitScale) / 2;
      } else
        this.fitScale = 1, this.fitOffsetX = 0, this.fitOffsetY = 0;
      e.update(0), this.renderEntity(e.root);
    }
  }
  renderEntity(e) {
    if (!e.visible || e.computedOpacity <= 0) return;
    const t = this.ctx;
    if (!t) return;
    const i = e.transform.worldMatrix.data, a = this.dpr, s = this.fitScale, n = s * a, o = i[0] * n, h = i[1] * n, u = i[3] * n, m = i[4] * n, f = (i[6] * s + this.fitOffsetX) * a, d = (i[7] * s + this.fitOffsetY) * a;
    t.save(), t.setTransform(o, h, u, m, f, d), t.globalAlpha = e.computedOpacity;
    for (const v of e.primitives)
      v.visible && (this.drawPrimitive(v), this.stats.primitiveCount++);
    t.restore();
    for (const v of e.children)
      this.renderEntity(v);
  }
  drawPrimitive(e) {
    var i, a, s, n, o, h, u, m, f;
    const t = this.ctx;
    if (t)
      switch (e.type) {
        case "circle": {
          const d = e;
          t.beginPath(), t.arc(0, 0, d.radius, d.startAngle, d.endAngle), d.fill && (t.fillStyle = d.fill.color, t.fill(), this.stats.drawCalls++), d.stroke && (t.strokeStyle = d.stroke.color, t.lineWidth = d.stroke.width, t.stroke(), this.stats.drawCalls++);
          break;
        }
        case "rectangle": {
          const d = e, v = -d.width * d.anchor.x, x = -d.height * d.anchor.y, b = d.width, w = d.height;
          t.beginPath(), d.cornerRadius > 0 && typeof t.roundRect == "function" ? t.roundRect(v, x, b, w, d.cornerRadius) : t.rect(v, x, b, w), d.fill && (t.fillStyle = d.fill.color, t.fill(), this.stats.drawCalls++), d.stroke && (t.strokeStyle = d.stroke.color, t.lineWidth = d.stroke.width, t.stroke(), this.stats.drawCalls++);
          break;
        }
        case "line": {
          const d = e;
          t.beginPath(), (i = d.stroke) != null && i.dash ? t.setLineDash(d.stroke.dash) : t.setLineDash([]), t.lineCap = ((a = d.stroke) == null ? void 0 : a.cap) ?? "round", t.strokeStyle = ((s = d.stroke) == null ? void 0 : s.color) ?? "#38bdf8", t.lineWidth = ((n = d.stroke) == null ? void 0 : n.width) ?? 2, t.moveTo(d.start.x, d.start.y), t.lineTo(d.end.x, d.end.y), t.stroke(), this.stats.drawCalls++;
          break;
        }
        case "arrow": {
          const d = e, v = d.end.x - d.start.x, x = d.end.y - d.start.y, b = Math.atan2(x, v), w = Math.hypot(v, x);
          if (t.save(), t.beginPath(), t.strokeStyle = ((o = d.stroke) == null ? void 0 : o.color) ?? "#f59e0b", t.fillStyle = ((h = d.stroke) == null ? void 0 : h.color) ?? "#f59e0b", t.lineWidth = ((u = d.stroke) == null ? void 0 : u.width) ?? 3, t.lineCap = "round", t.lineJoin = "round", t.moveTo(d.start.x, d.start.y), t.lineTo(d.end.x, d.end.y), t.stroke(), this.stats.drawCalls++, w > 5) {
            const C = d.headLength, T = d.headAngle, A = d.end.x - C * Math.cos(b - T), $ = d.end.y - C * Math.sin(b - T), P = d.end.x - C * Math.cos(b + T), z = d.end.y - C * Math.sin(b + T);
            if (t.beginPath(), t.moveTo(d.end.x, d.end.y), t.lineTo(A, $), t.lineTo(P, z), t.closePath(), t.fill(), this.stats.drawCalls++, d.doubleHeaded) {
              const B = d.start.x + C * Math.cos(b - T), N = d.start.y + C * Math.sin(b - T), F = d.start.x + C * Math.cos(b + T), H = d.start.y + C * Math.sin(b + T);
              t.beginPath(), t.moveTo(d.start.x, d.start.y), t.lineTo(B, N), t.lineTo(F, H), t.closePath(), t.fill(), this.stats.drawCalls++;
            }
          }
          t.restore();
          break;
        }
        case "text": {
          const d = e;
          if (t.font = d.font, t.textAlign = d.align, t.textBaseline = d.baseline, d.background) {
            const v = t.measureText(d.text), x = d.padding, b = v.width, w = d.fontSize;
            let C = 0;
            d.align === "center" ? C = -b * 0.5 - x : d.align === "right" ? C = -b - x : C = -x;
            let T = 0;
            d.baseline === "middle" ? T = -w * 0.5 - x : d.baseline === "bottom" || d.baseline === "alphabetic" ? T = -w - x : T = -x, t.fillStyle = d.background, d.cornerRadius > 0 && typeof t.roundRect == "function" ? (t.beginPath(), t.roundRect(C, T, b + x * 2, w + x * 2, d.cornerRadius), t.fill()) : t.fillRect(C, T, b + x * 2, w + x * 2), this.stats.drawCalls++;
          }
          t.fillStyle = ((m = d.fill) == null ? void 0 : m.color) ?? "#f8fafc", t.fillText(d.text, 0, 0), this.stats.drawCalls++;
          break;
        }
        case "particles": {
          const d = e, v = d.count, x = d.positions, b = d.radius, w = ((f = d.fill) == null ? void 0 : f.color) ?? "#38bdf8";
          t.fillStyle = w, t.beginPath();
          for (let C = 0; C < v; C++) {
            const T = C * 2, A = x[T], $ = x[T + 1];
            t.moveTo(A + b, $), t.arc(A, $, b, 0, Math.PI * 2);
          }
          t.fill(), this.stats.drawCalls++;
          break;
        }
        case "polygon": {
          const d = e;
          if (d.points.length < 3) break;
          t.save(), d.opacity !== void 0 && d.opacity !== 1 && (t.globalAlpha *= d.opacity), t.beginPath(), t.moveTo(d.points[0].x, d.points[0].y);
          for (let v = 1; v < d.points.length; v++)
            t.lineTo(d.points[v].x, d.points[v].y);
          t.closePath(), d.fill && (t.fillStyle = d.fill.color, t.fill(), this.stats.drawCalls++), d.stroke && (t.strokeStyle = d.stroke.color, t.lineWidth = d.stroke.width, t.lineCap = d.stroke.cap ?? "round", t.lineJoin = d.stroke.join ?? "round", t.stroke(), this.stats.drawCalls++), t.restore();
          break;
        }
        default: {
          const d = ut.getDrawHandler(e.type);
          d ? (d(t, e, this.dpr), this.stats.drawCalls++) : typeof e.draw == "function" && (e.draw(t, this.dpr), this.stats.drawCalls++);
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
class vr {
  constructor(e) {
    y(this, "scene");
    y(this, "renderer");
    y(this, "canvas");
    y(this, "isRunning", !1);
    y(this, "rafId", null);
    y(this, "lastTime", 0);
    y(this, "resizeObserver", null);
    y(this, "resizeTarget", null);
    y(this, "tickCallbacks", []);
    y(this, "canvasReplacedCallbacks", []);
    y(this, "loop", (e) => {
      if (!this.isRunning) return;
      const t = Math.min((e - this.lastTime) / 1e3, 0.1);
      this.lastTime = e;
      for (const i of this.tickCallbacks)
        i(t);
      this.scene.update(t), this.render(), typeof requestAnimationFrame < "u" && (this.rafId = requestAnimationFrame(this.loop));
    });
    y(this, "handleResize", () => {
      const e = this.resizeTarget || typeof document < "u" && this.canvas.parentElement || this.canvas, t = typeof e.getBoundingClientRect == "function" ? e.getBoundingClientRect() : { width: this.canvas.width, height: this.canvas.height }, i = Math.floor(t.width) || this.scene.width, a = Math.floor(t.height) || this.scene.height, s = typeof window < "u" && window.devicePixelRatio || 1;
      this.renderer.resize(i, a, s), this.isRunning || this.render();
    });
    this.canvas = e.canvas, this.scene = e.scene ?? new er(), this.renderer = e.renderer ?? new f0(), this.renderer.init(this.canvas), e.autoResize !== !1 && this.setupAutoResize();
  }
  onCanvasReplaced(e) {
    return this.canvasReplacedCallbacks.push(e), () => {
      const t = this.canvasReplacedCallbacks.indexOf(e);
      t !== -1 && this.canvasReplacedCallbacks.splice(t, 1);
    };
  }
  setRenderer(e) {
    if (this.renderer !== e) {
      if (this.renderer.dispose(), typeof document < "u" && this.canvas && this.canvas.parentElement) {
        this.resizeObserver && this.resizeTarget && this.resizeObserver.unobserve(this.resizeTarget);
        const t = this.canvas, i = t.parentElement;
        if (i) {
          const a = document.createElement("canvas");
          a.id = t.id, a.className = t.className, a.style.cssText = t.style.cssText, a.width = t.width, a.height = t.height, i.replaceChild(a, t), this.canvas = a, this.resizeTarget = i || this.canvas, this.resizeObserver && this.resizeObserver.observe(this.resizeTarget);
          for (const s of this.canvasReplacedCallbacks)
            s(a);
        }
      }
      this.renderer = e, this.renderer.init(this.canvas), this.handleResize();
    }
  }
  onTick(e) {
    return this.tickCallbacks.push(e), () => {
      const t = this.tickCallbacks.indexOf(e);
      t !== -1 && this.tickCallbacks.splice(t, 1);
    };
  }
  start() {
    this.isRunning || (this.isRunning = !0, this.lastTime = performance.now(), this.loop(this.lastTime));
  }
  stop() {
    this.isRunning = !1, this.rafId !== null && (typeof cancelAnimationFrame < "u" && cancelAnimationFrame(this.rafId), this.rafId = null);
  }
  step(e) {
    for (const t of this.tickCallbacks)
      t(e);
    this.scene.update(e), this.render();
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
  static register(e) {
    Ge.modules.set(e.id.toLowerCase(), e);
  }
  static unregister(e) {
    return Ge.modules.delete(e.toLowerCase());
  }
  static get(e) {
    return Ge.modules.get(e.toLowerCase());
  }
  static has(e) {
    return Ge.modules.has(e.toLowerCase());
  }
  static list() {
    return Array.from(Ge.modules.values());
  }
  static listIds() {
    return Array.from(Ge.modules.keys());
  }
  static getByCategory(e) {
    return Ge.list().filter((t) => {
      var i;
      return ((i = t.category) == null ? void 0 : i.toLowerCase()) === e.toLowerCase();
    });
  }
};
y(Ge, "modules", /* @__PURE__ */ new Map());
let pi = Ge;
class Wn extends Qe {
  constructor(t) {
    var i, a;
    super();
    y(this, "type", "particles");
    y(this, "count");
    y(this, "positions");
    // Interleaved [x0, y0, x1, y1, ...]
    y(this, "radius");
    y(this, "boundsWidth");
    y(this, "boundsHeight");
    this.count = t.count, this.positions = new Float32Array(this.count * 2), this.radius = t.radius ?? 2.5, this.boundsWidth = ((i = t.bounds) == null ? void 0 : i.width) ?? 600, this.boundsHeight = ((a = t.bounds) == null ? void 0 : a.height) ?? 200, this.fill = { color: t.color ?? "#38bdf8" }, this.stroke = null;
  }
  setParticle(t, i, a) {
    const s = t * 2;
    this.positions[s] = i, this.positions[s + 1] = a;
  }
  getParticle(t, i = new oe()) {
    const a = t * 2;
    return i.set(this.positions[a], this.positions[a + 1]);
  }
  getLocalBounds(t = new Ce()) {
    return t.set(
      -this.radius,
      -this.radius,
      this.boundsWidth + this.radius,
      this.boundsHeight + this.radius
    );
  }
}
class da {
  constructor(e = {}) {
    y(this, "id");
    y(this, "root");
    y(this, "origin");
    y(this, "unitX");
    y(this, "unitY");
    y(this, "xRange");
    y(this, "yRange");
    y(this, "xStep");
    y(this, "yStep");
    y(this, "subdivisions");
    y(this, "gridStyle");
    y(this, "dotRadius");
    y(this, "dotColor");
    y(this, "gridColor");
    y(this, "subdivisionColor");
    y(this, "axisColor");
    y(this, "axisWidth");
    y(this, "showArrows");
    y(this, "showNumbers");
    y(this, "labelColor");
    y(this, "fontSize");
    y(this, "xAxisLabel");
    y(this, "yAxisLabel");
    y(this, "gridGroup");
    y(this, "axesGroup");
    y(this, "labelsGroup");
    y(this, "plotsGroup");
    this.id = e.id ?? `CoordinatePlane_${Math.random().toString(36).slice(2, 8)}`, this.root = new J(this.id), this.origin = e.origin ?? [640, 360];
    const t = e.unitSize ?? 60;
    this.unitX = Array.isArray(t) ? t[0] : t, this.unitY = Array.isArray(t) ? t[1] : t, this.xRange = e.xRange ?? [-5, 5], this.yRange = e.yRange ?? [-4, 4], this.xStep = e.xStep ?? 1, this.yStep = e.yStep ?? 1, this.subdivisions = e.subdivisions ?? 0, this.gridStyle = e.gridStyle ?? "lines", this.dotRadius = e.dotRadius ?? 2.5, this.dotColor = e.dotColor ?? "rgba(148, 163, 184, 0.45)", this.gridColor = e.gridColor ?? "rgba(51, 65, 85, 0.35)", this.subdivisionColor = e.subdivisionColor ?? "rgba(30, 41, 59, 0.2)", this.axisColor = e.axisColor ?? "#94a3b8", this.axisWidth = e.axisWidth ?? 2, this.showArrows = e.showArrows ?? !0, this.showNumbers = e.showNumbers ?? !0, this.labelColor = e.labelColor ?? "#64748b", this.fontSize = e.fontSize ?? 11, this.xAxisLabel = e.xAxisLabel ?? "x", this.yAxisLabel = e.yAxisLabel ?? "y", this.gridGroup = new J(`${this.id}_Grid`), this.axesGroup = new J(`${this.id}_Axes`), this.labelsGroup = new J(`${this.id}_Labels`), this.plotsGroup = new J(`${this.id}_Plots`), this.root.addChild(this.gridGroup), this.root.addChild(this.axesGroup), this.root.addChild(this.labelsGroup), this.root.addChild(this.plotsGroup), this.rebuild();
  }
  /**
   * Converts mathematical coordinate (x, y) to canvas screen pixel coordinate (sx, sy).
   */
  coordsToPoint(e, t) {
    const i = this.origin[0] + e * this.unitX, a = this.origin[1] - t * this.unitY;
    return [i, a];
  }
  /**
   * Converts canvas screen pixel coordinate (sx, sy) to mathematical coordinate (x, y).
   */
  pointToCoords(e, t) {
    const i = (e - this.origin[0]) / this.unitX, a = (this.origin[1] - t) / this.unitY;
    return [i, a];
  }
  /**
   * Finds the closest discrete grid lattice point to a screen pixel coordinate.
   * Useful for interactive snapping, vertex placement, and dot clicking.
   */
  getNearestGridPoint(e, t, i = 28) {
    const [a, s] = this.pointToCoords(e, t), n = Math.round(a / this.xStep) * this.xStep, o = Math.round(s / this.yStep) * this.yStep, [h, u] = this.xRange, [m, f] = this.yRange;
    if (n < h - 1e-4 || n > u + 1e-4 || o < m - 1e-4 || o > f + 1e-4)
      return null;
    const [d, v] = this.coordsToPoint(n, o), x = e - d, b = t - v, w = Math.sqrt(x * x + b * b);
    return w <= i ? {
      x: n,
      y: o,
      screenX: d,
      screenY: v,
      distance: w
    } : null;
  }
  /**
   * Clears and redraws grid lines, axes, and number labels.
   */
  rebuild() {
    this.gridGroup.children.length = 0, this.gridGroup.primitives.length = 0, this.axesGroup.children.length = 0, this.axesGroup.primitives.length = 0, this.labelsGroup.children.length = 0, this.labelsGroup.primitives.length = 0, this.buildGrid(), this.buildAxes(), this.showNumbers && this.buildNumbers();
  }
  buildGrid() {
    const [e, t] = this.xRange, [i, a] = this.yRange;
    if (this.gridStyle === "dots" || this.gridStyle === "both")
      for (let s = Math.ceil(e / this.xStep) * this.xStep; s <= t + 1e-6; s += this.xStep)
        for (let n = Math.ceil(i / this.yStep) * this.yStep; n <= a + 1e-6; n += this.yStep) {
          const [o, h] = this.coordsToPoint(s, n), u = new J(`${this.id}_Dot_${s.toFixed(1)}_${n.toFixed(1)}`);
          u.transform.setPosition(o, h), u.addPrimitive(
            new Ie({
              radius: this.dotRadius,
              fill: this.dotColor,
              stroke: null
            })
          ), this.gridGroup.addChild(u);
        }
    if (this.gridStyle === "lines" || this.gridStyle === "both") {
      if (this.subdivisions > 1) {
        const s = this.xStep / this.subdivisions, n = this.yStep / this.subdivisions;
        for (let o = Math.ceil(e / s) * s; o <= t + 1e-6; o += s)
          if (Math.abs(o % this.xStep) > 1e-5) {
            const [h, u] = this.coordsToPoint(o, i), [m, f] = this.coordsToPoint(o, a);
            this.gridGroup.addPrimitive(new ge({
              start: [h, u],
              end: [m, f],
              color: this.subdivisionColor,
              width: 1
            }));
          }
        for (let o = Math.ceil(i / n) * n; o <= a + 1e-6; o += n)
          if (Math.abs(o % this.yStep) > 1e-5) {
            const [h, u] = this.coordsToPoint(e, o), [m, f] = this.coordsToPoint(t, o);
            this.gridGroup.addPrimitive(new ge({
              start: [h, u],
              end: [m, f],
              color: this.subdivisionColor,
              width: 1
            }));
          }
      }
      for (let s = Math.ceil(e / this.xStep) * this.xStep; s <= t + 1e-6; s += this.xStep) {
        if (Math.abs(s) < 1e-6) continue;
        const [n, o] = this.coordsToPoint(s, i), [h, u] = this.coordsToPoint(s, a);
        this.gridGroup.addPrimitive(new ge({
          start: [n, o],
          end: [h, u],
          color: this.gridColor,
          width: 1
        }));
      }
      for (let s = Math.ceil(i / this.yStep) * this.yStep; s <= a + 1e-6; s += this.yStep) {
        if (Math.abs(s) < 1e-6) continue;
        const [n, o] = this.coordsToPoint(e, s), [h, u] = this.coordsToPoint(t, s);
        this.gridGroup.addPrimitive(new ge({
          start: [n, o],
          end: [h, u],
          color: this.gridColor,
          width: 1
        }));
      }
    }
  }
  buildAxes() {
    const [e, t] = this.xRange, [i, a] = this.yRange, [s, n] = this.coordsToPoint(e, 0), [o, h] = this.coordsToPoint(t, 0);
    this.showArrows ? this.axesGroup.addPrimitive(new vt({
      start: [s, n],
      end: [o, h],
      color: this.axisColor,
      width: this.axisWidth,
      headLength: 12
    })) : this.axesGroup.addPrimitive(new ge({
      start: [s, n],
      end: [o, h],
      color: this.axisColor,
      width: this.axisWidth
    }));
    const [u, m] = this.coordsToPoint(0, i), [f, d] = this.coordsToPoint(0, a);
    if (this.showArrows ? this.axesGroup.addPrimitive(new vt({
      start: [u, m],
      end: [f, d],
      color: this.axisColor,
      width: this.axisWidth,
      headLength: 12
    })) : this.axesGroup.addPrimitive(new ge({
      start: [u, m],
      end: [f, d],
      color: this.axisColor,
      width: this.axisWidth
    })), this.xAxisLabel) {
      const [v, x] = this.coordsToPoint(t, 0), b = new J(`${this.id}_XLabel`);
      b.transform.setPosition(v + 16, x), b.addPrimitive(new Fe({
        text: this.xAxisLabel,
        color: this.axisColor,
        fontSize: this.fontSize + 2,
        fontWeight: "700",
        align: "left",
        baseline: "middle"
      })), this.labelsGroup.addChild(b);
    }
    if (this.yAxisLabel) {
      const [v, x] = this.coordsToPoint(0, a), b = new J(`${this.id}_YLabel`);
      b.transform.setPosition(v, x - 18), b.addPrimitive(new Fe({
        text: this.yAxisLabel,
        color: this.axisColor,
        fontSize: this.fontSize + 2,
        fontWeight: "700",
        align: "center",
        baseline: "bottom"
      })), this.labelsGroup.addChild(b);
    }
  }
  buildNumbers() {
    const [e, t] = this.xRange, [i, a] = this.yRange, s = 4;
    for (let n = Math.ceil(e / this.xStep) * this.xStep; n <= t + 1e-6; n += this.xStep) {
      if (Math.abs(n) < 1e-6) continue;
      const [o, h] = this.coordsToPoint(n, 0);
      this.axesGroup.addPrimitive(new ge({
        start: [o, h - s],
        end: [o, h + s],
        color: this.axisColor,
        width: 1.5
      }));
      const u = new J(`${this.id}_NumX_${n.toFixed(1)}`);
      u.transform.setPosition(o, h + 14), u.addPrimitive(new Fe({
        text: Number(n.toFixed(2)).toString(),
        color: this.labelColor,
        fontSize: this.fontSize,
        align: "center",
        baseline: "top"
      })), this.labelsGroup.addChild(u);
    }
    for (let n = Math.ceil(i / this.yStep) * this.yStep; n <= a + 1e-6; n += this.yStep) {
      if (Math.abs(n) < 1e-6) continue;
      const [o, h] = this.coordsToPoint(0, n);
      this.axesGroup.addPrimitive(new ge({
        start: [o - s, h],
        end: [o + s, h],
        color: this.axisColor,
        width: 1.5
      }));
      const u = new J(`${this.id}_NumY_${n.toFixed(1)}`);
      u.transform.setPosition(o - 10, h), u.addPrimitive(new Fe({
        text: Number(n.toFixed(2)).toString(),
        color: this.labelColor,
        fontSize: this.fontSize,
        align: "right",
        baseline: "middle"
      })), this.labelsGroup.addChild(u);
    }
  }
  /**
   * Plots a mathematical function y = f(x) across the plane.
   */
  plot(e, t = {}) {
    const i = t.xRange ?? this.xRange, a = t.samples ?? 200, s = t.color ?? "#38bdf8", n = t.width ?? 2.5, o = new J(`${this.id}_Plot_${Math.random().toString(36).slice(2, 6)}`), h = (i[1] - i[0]) / a;
    let u = null;
    for (let m = 0; m <= a; m++) {
      const f = i[0] + m * h, d = e(f);
      if (!Number.isFinite(d) || Math.abs(d) > 1e4) {
        u = null;
        continue;
      }
      const v = this.coordsToPoint(f, d);
      u && o.addPrimitive(new ge({
        start: u,
        end: v,
        color: s,
        width: n
      })), u = v;
    }
    return this.plotsGroup.addChild(o), o;
  }
  /**
   * Plots a parametric curve [x(t), y(t)] for t in [tMin, tMax].
   */
  plotParametric(e, t, i = {}) {
    const a = i.samples ?? 200, s = i.color ?? "#f59e0b", n = i.width ?? 2.5, o = new J(`${this.id}_Parametric_${Math.random().toString(36).slice(2, 6)}`), h = (t[1] - t[0]) / a;
    let u = null;
    for (let m = 0; m <= a; m++) {
      const f = t[0] + m * h, [d, v] = e(f);
      if (!Number.isFinite(d) || !Number.isFinite(v)) {
        u = null;
        continue;
      }
      const x = this.coordsToPoint(d, v);
      u && o.addPrimitive(new ge({
        start: u,
        end: x,
        color: s,
        width: n
      })), u = x;
    }
    return this.plotsGroup.addChild(o), o;
  }
  /**
   * Plots a 2D vector arrow from origin (or start) to v, with optional component projections.
   */
  plotVector(e, t = {}) {
    const i = t.start ?? [0, 0], a = t.color ?? "#38bdf8", s = t.width ?? 3, n = t.headLength ?? 12, o = this.coordsToPoint(i[0], i[1]), h = this.coordsToPoint(e[0], e[1]), u = new J(`${this.id}_Vector_${Math.random().toString(36).slice(2, 6)}`);
    if (u.addPrimitive(new vt({
      start: o,
      end: h,
      color: a,
      width: s,
      headLength: n
    })), t.showComponents) {
      const m = this.coordsToPoint(e[0], 0), f = this.coordsToPoint(0, e[1]);
      u.addPrimitive(new ge({
        start: h,
        end: m,
        color: "rgba(148, 163, 184, 0.4)",
        width: 1
      })), u.addPrimitive(new ge({
        start: h,
        end: f,
        color: "rgba(148, 163, 184, 0.4)",
        width: 1
      }));
    }
    if (t.label) {
      const m = new J(`${u.name}_Label`);
      m.transform.setPosition(h[0] + 12, h[1] - 12), m.addPrimitive(new Fe({
        text: t.label,
        color: a,
        fontSize: this.fontSize + 1,
        fontWeight: "700",
        align: "left",
        baseline: "middle"
      })), u.addChild(m);
    }
    return this.plotsGroup.addChild(u), u;
  }
  /**
   * Plots a marked coordinate point with optional label.
   */
  plotPoint(e, t = {}) {
    const i = this.coordsToPoint(e[0], e[1]), a = t.color ?? "#ef4444", s = t.radius ?? 5, n = new J(`${this.id}_Point_${Math.random().toString(36).slice(2, 6)}`);
    if (n.transform.setPosition(i[0], i[1]), n.addPrimitive(new Ie({
      radius: s,
      fill: a,
      stroke: "#ffffff",
      strokeWidth: 1.5
    })), t.label) {
      const o = new J(`${n.name}_Label`);
      o.transform.setPosition(s + 6, -s - 4), o.addPrimitive(new Fe({
        text: t.label,
        color: a,
        fontSize: this.fontSize,
        fontWeight: "600",
        align: "left",
        baseline: "middle"
      })), n.addChild(o);
    }
    return this.plotsGroup.addChild(n), n;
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
  addToScene(e) {
    e.addEntity(this.root);
  }
}
class Gn extends da {
  constructor(t = {}) {
    const i = {
      xAxisLabel: t.xAxisLabel ?? "Re",
      yAxisLabel: t.yAxisLabel ?? "Im",
      ...t
    };
    super(i);
    y(this, "showPolarGrid");
    y(this, "highlightUnitCircle");
    y(this, "polarRays");
    y(this, "polarColor");
    y(this, "polarGroup");
    this.showPolarGrid = t.showPolarGrid ?? !1, this.highlightUnitCircle = t.highlightUnitCircle ?? !0, this.polarRays = t.polarRays ?? 12, this.polarColor = t.polarColor ?? "rgba(56, 189, 248, 0.18)", this.polarGroup = new J(`${this.id}_PolarGrid`), this.root.children.splice(1, 0, this.polarGroup), (this.showPolarGrid || this.highlightUnitCircle) && this.buildPolarGrid();
  }
  rebuild() {
    super.rebuild(), this.polarGroup && (this.polarGroup.children.length = 0, this.polarGroup.primitives.length = 0, (this.showPolarGrid || this.highlightUnitCircle) && this.buildPolarGrid());
  }
  /**
   * Constructs concentric circles for modulus |z| = 1, 2, 3... and radial angle rays.
   */
  buildPolarGrid() {
    const t = Math.max(
      Math.abs(this.xRange[0]),
      Math.abs(this.xRange[1]),
      Math.abs(this.yRange[0]),
      Math.abs(this.yRange[1])
    ), [i, a] = this.origin;
    if (this.showPolarGrid) {
      for (let n = 1; n <= t; n++) {
        const o = n * this.unitX, h = n === 1, u = new J(`${this.id}_PolarCirc_${n}`);
        u.transform.setPosition(i, a), u.addPrimitive(new Ie({
          radius: o,
          fill: null,
          stroke: h && this.highlightUnitCircle ? "#38bdf8" : this.polarColor,
          strokeWidth: h && this.highlightUnitCircle ? 2 : 1
        })), this.polarGroup.addChild(u);
      }
      const s = t * this.unitX;
      for (let n = 0; n < this.polarRays; n++) {
        const o = 2 * Math.PI * n / this.polarRays, h = i + s * Math.cos(o), u = a - s * Math.sin(o);
        this.polarGroup.addPrimitive(new ge({
          start: [i, a],
          end: [h, u],
          color: this.polarColor,
          width: 1
        }));
      }
    } else if (this.highlightUnitCircle) {
      const s = 1 * this.unitX, n = new J(`${this.id}_UnitCircle`);
      n.transform.setPosition(i, a), n.addPrimitive(new Ie({
        radius: s,
        fill: null,
        stroke: "rgba(56, 189, 248, 0.45)",
        strokeWidth: 1.5
      })), this.polarGroup.addChild(n);
    }
  }
  /**
   * Overrides Y-axis number labels to append the imaginary unit 'i' (e.g. -2i, -i, i, 2i).
   */
  buildNumbers() {
    const [t, i] = this.xRange, [a, s] = this.yRange, n = 4;
    for (let o = Math.ceil(t / this.xStep) * this.xStep; o <= i + 1e-6; o += this.xStep) {
      if (Math.abs(o) < 1e-6) continue;
      const [h, u] = this.coordsToPoint(o, 0);
      this.axesGroup.addPrimitive(new ge({
        start: [h, u - n],
        end: [h, u + n],
        color: this.axisColor,
        width: 1.5
      }));
      const m = new J(`${this.id}_NumRe_${o.toFixed(1)}`);
      m.transform.setPosition(h, u + 14), m.addPrimitive(new Fe({
        text: Number(o.toFixed(2)).toString(),
        color: this.labelColor,
        fontSize: this.fontSize,
        align: "center",
        baseline: "top"
      })), this.labelsGroup.addChild(m);
    }
    for (let o = Math.ceil(a / this.yStep) * this.yStep; o <= s + 1e-6; o += this.yStep) {
      if (Math.abs(o) < 1e-6) continue;
      const [h, u] = this.coordsToPoint(0, o);
      this.axesGroup.addPrimitive(new ge({
        start: [h - n, u],
        end: [h + n, u],
        color: this.axisColor,
        width: 1.5
      }));
      const m = Number(o.toFixed(2)), f = m === 1 ? "i" : m === -1 ? "-i" : `${m}i`, d = new J(`${this.id}_NumIm_${o.toFixed(1)}`);
      d.transform.setPosition(h - 10, u), d.addPrimitive(new Fe({
        text: f,
        color: this.labelColor,
        fontSize: this.fontSize,
        align: "right",
        baseline: "middle"
      })), this.labelsGroup.addChild(d);
    }
  }
  /**
   * Plots a complex number z = a + bi as a vector arrow, with optional components and angle arc.
   */
  plotComplex(t, i = {}) {
    const a = t instanceof he ? t : he.from(t[0], t[1]), s = i.color ?? "#38bdf8", n = i.width ?? 3, [o, h] = this.origin, [u, m] = this.coordsToPoint(a.re, a.im), f = new J(`${this.id}_Complex_${Math.random().toString(36).slice(2, 6)}`);
    if (i.showModulusCircle && a.modulus > 1e-3) {
      const b = new J(`${f.name}_ModCircle`);
      b.transform.setPosition(o, h), b.addPrimitive(new Ie({
        radius: a.modulus * this.unitX,
        fill: null,
        stroke: "rgba(56, 189, 248, 0.25)",
        strokeWidth: 1
      })), f.addChild(b);
    }
    if (i.showComponents) {
      const b = this.coordsToPoint(a.re, 0), w = this.coordsToPoint(0, a.im);
      f.addPrimitive(new ge({
        start: [u, m],
        end: b,
        color: "rgba(148, 163, 184, 0.4)",
        width: 1
      })), f.addPrimitive(new ge({
        start: [u, m],
        end: w,
        color: "rgba(148, 163, 184, 0.4)",
        width: 1
      }));
    }
    if (i.showAngleArc && a.modulus > 0.2) {
      const b = Math.min(36, a.modulus * this.unitX * 0.45), w = 24, C = a.argument, T = 0, A = C / w;
      let $ = null;
      for (let P = 0; P <= w; P++) {
        const z = T + P * A, B = o + b * Math.cos(z), N = h - b * Math.sin(z);
        $ && f.addPrimitive(new ge({
          start: $,
          end: [B, N],
          color: "#f59e0b",
          width: 2
        })), $ = [B, N];
      }
    }
    f.addPrimitive(new vt({
      start: [o, h],
      end: [u, m],
      color: s,
      width: n,
      headLength: 14
    }));
    const d = new J(`${f.name}_Tip`);
    d.transform.setPosition(u, m), d.addPrimitive(new Ie({
      radius: 5,
      fill: s,
      stroke: "#ffffff",
      strokeWidth: 2
    })), f.addChild(d);
    const v = i.label ?? `z = ${a.toString()}`, x = new J(`${f.name}_Label`);
    return x.transform.setPosition(u + 12, m - 12), x.addPrimitive(new Fe({
      text: v,
      color: s,
      fontSize: this.fontSize + 2,
      fontWeight: "700",
      align: "left",
      baseline: "middle"
    })), f.addChild(x), this.plotsGroup.addChild(f), f;
  }
  /**
   * Plots the n-th roots of unity: e^(i * 2πk / n) on the unit circle.
   * Connects them into a regular polygon.
   */
  plotRootsOfUnity(t, i = {}) {
    const a = he.rootsOfUnity(t), s = i.color ?? "#10b981", n = i.radius ?? 5, o = i.connectPolygon ?? !0, h = new J(`${this.id}_Roots_${t}`);
    if (o && a.length >= 3) {
      const u = a.map((m) => this.coordsToPoint(m.re, m.im));
      h.addPrimitive(new yi({
        points: u,
        fill: i.polygonFill ?? "rgba(16, 185, 129, 0.12)",
        stroke: s,
        strokeWidth: 2
      }));
    }
    return a.forEach((u, m) => {
      const f = this.coordsToPoint(u.re, u.im), d = new J(`${h.name}_Root_${m}`);
      if (d.transform.setPosition(f[0], f[1]), d.addPrimitive(new Ie({
        radius: n,
        fill: s,
        stroke: "#ffffff",
        strokeWidth: 1.5
      })), i.labelRoots !== !1) {
        const v = new J(`${d.name}_Label`), x = 14, b = u.argument;
        v.transform.setPosition(Math.cos(b) * x, -Math.sin(b) * x), v.addPrimitive(new Fe({
          text: `ω^${m}`,
          color: s,
          fontSize: this.fontSize,
          fontWeight: "700",
          align: "center",
          baseline: "middle"
        })), d.addChild(v);
      }
      h.addChild(d);
    }), this.plotsGroup.addChild(h), h;
  }
  /**
   * Plots a complex function mapping w = f(z) for sample points or grid lines.
   */
  plotTransformation(t, i = {}) {
    const a = i.color ?? "#a855f7", s = i.samples ?? 80, n = new J(`${this.id}_Transform_${Math.random().toString(36).slice(2, 6)}`), o = 2 * Math.PI / s;
    let h = null;
    for (let u = 0; u <= s; u++) {
      const m = u * o, f = he.fromPolar(1, m), d = t(f);
      if (!Number.isFinite(d.re) || !Number.isFinite(d.im)) {
        h = null;
        continue;
      }
      const v = this.coordsToPoint(d.re, d.im);
      h && n.addPrimitive(new ge({
        start: h,
        end: v,
        color: a,
        width: 2
      })), h = v;
    }
    return this.plotsGroup.addChild(n), n;
  }
}
const Yn = `#version 300 es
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
`, Xn = `#version 300 es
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
class Un {
  constructor() {
    y(this, "name", "webgl");
    y(this, "stats", {
      drawCalls: 0,
      primitiveCount: 0,
      frameTimeMs: 0
    });
    y(this, "canvas", null);
    y(this, "gl", null);
    y(this, "dpr", 1);
    y(this, "width", 0);
    y(this, "height", 0);
    y(this, "startTime", 0);
    // WebGL resources
    y(this, "program", null);
    y(this, "quadVao", null);
    y(this, "quadVbo", null);
    y(this, "polyVao", null);
    y(this, "polyVbo", null);
    // Text texture cache
    y(this, "textCache", /* @__PURE__ */ new Map());
    // Uniform locations
    y(this, "uProjectionLoc", null);
    y(this, "uModelLoc", null);
    y(this, "uFillColorLoc", null);
    y(this, "uStrokeColorLoc", null);
    y(this, "uStrokeWidthLoc", null);
    y(this, "uShapeTypeLoc", null);
    y(this, "uDimensionsLoc", null);
    y(this, "uCornerRadiusLoc", null);
    y(this, "uOpacityLoc", null);
    y(this, "uTextureLoc", null);
    y(this, "fitScale", 1);
    y(this, "fitOffsetX", 0);
    y(this, "fitOffsetY", 0);
  }
  get devicePixelRatio() {
    return this.dpr;
  }
  init(e) {
    this.canvas = e;
    const t = e.getContext("webgl2", {
      alpha: !0,
      antialias: !0,
      premultipliedAlpha: !1
    });
    if (!t)
      throw new Error(
        "WebGL 2.0 context could not be created on this canvas. Ensure hardware acceleration is enabled in your browser settings."
      );
    this.gl = t, this.initShaders(), this.initGeometry(), t.enable(t.BLEND), t.blendFunc(t.SRC_ALPHA, t.ONE_MINUS_SRC_ALPHA);
  }
  initShaders() {
    const e = this.gl, t = this.compileShader(e.VERTEX_SHADER, Yn), i = this.compileShader(e.FRAGMENT_SHADER, Xn), a = e.createProgram();
    if (e.attachShader(a, t), e.attachShader(a, i), e.linkProgram(a), !e.getProgramParameter(a, e.LINK_STATUS)) {
      const s = e.getProgramInfoLog(a);
      throw new Error(`Failed to link WebGL shader program: ${s}`);
    }
    this.program = a, this.uProjectionLoc = e.getUniformLocation(a, "u_projection"), this.uModelLoc = e.getUniformLocation(a, "u_model"), this.uFillColorLoc = e.getUniformLocation(a, "u_fillColor"), this.uStrokeColorLoc = e.getUniformLocation(a, "u_strokeColor"), this.uStrokeWidthLoc = e.getUniformLocation(a, "u_strokeWidth"), this.uShapeTypeLoc = e.getUniformLocation(a, "u_shapeType"), this.uDimensionsLoc = e.getUniformLocation(a, "u_dimensions"), this.uCornerRadiusLoc = e.getUniformLocation(a, "u_cornerRadius"), this.uOpacityLoc = e.getUniformLocation(a, "u_opacity"), this.uTextureLoc = e.getUniformLocation(a, "u_texture");
  }
  compileShader(e, t) {
    const i = this.gl, a = i.createShader(e);
    if (i.shaderSource(a, t), i.compileShader(a), !i.getShaderParameter(a, i.COMPILE_STATUS)) {
      const s = i.getShaderInfoLog(a);
      throw i.deleteShader(a), new Error(`Shader compilation error: ${s}`);
    }
    return a;
  }
  initGeometry() {
    const e = this.gl;
    this.quadVao = e.createVertexArray(), e.bindVertexArray(this.quadVao);
    const t = new Float32Array([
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
    this.quadVbo = e.createBuffer(), e.bindBuffer(e.ARRAY_BUFFER, this.quadVbo), e.bufferData(e.ARRAY_BUFFER, t, e.STATIC_DRAW);
    const i = e.getAttribLocation(this.program, "a_position");
    e.enableVertexAttribArray(i), e.vertexAttribPointer(i, 2, e.FLOAT, !1, 0, 0), this.polyVao = e.createVertexArray(), e.bindVertexArray(this.polyVao), this.polyVbo = e.createBuffer(), e.bindBuffer(e.ARRAY_BUFFER, this.polyVbo), e.bufferData(e.ARRAY_BUFFER, 4096 * 4, e.DYNAMIC_DRAW), e.enableVertexAttribArray(i), e.vertexAttribPointer(i, 2, e.FLOAT, !1, 0, 0), e.bindVertexArray(null);
  }
  resize(e, t, i = window.devicePixelRatio || 1) {
    this.width = e, this.height = t, this.dpr = i, !(!this.canvas || !this.gl) && (this.canvas.width = Math.round(e * i), this.canvas.height = Math.round(t * i), this.canvas.style.position !== "absolute" && (this.canvas.style.width = `${e}px`, this.canvas.style.height = `${t}px`), this.gl.viewport(0, 0, this.canvas.width, this.canvas.height));
  }
  beginFrame(e) {
    this.startTime = performance.now(), this.stats.drawCalls = 0, this.stats.primitiveCount = 0;
    const t = this.gl;
    if (!t) return;
    if (e) {
      const n = this.hexToRgba(e);
      t.clearColor(n[0], n[1], n[2], n[3]), t.clear(t.COLOR_BUFFER_BIT);
    } else
      t.clearColor(0, 0, 0, 0), t.clear(t.COLOR_BUFFER_BIT);
    t.useProgram(this.program), t.bindVertexArray(this.quadVao);
    const i = this.width, a = this.height, s = new Float32Array([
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
    t.uniformMatrix3fv(this.uProjectionLoc, !1, s);
  }
  renderScene(e) {
    const t = this.gl;
    if (t) {
      if (e.width > 0 && e.height > 0 && this.width > 0 && this.height > 0) {
        const i = this.width / e.width, a = this.height / e.height;
        this.fitScale = Math.min(i, a), this.fitOffsetX = (this.width - e.width * this.fitScale) / 2, this.fitOffsetY = (this.height - e.height * this.fitScale) / 2;
      } else
        this.fitScale = 1, this.fitOffsetX = 0, this.fitOffsetY = 0;
      if (this.program && this.uProjectionLoc) {
        const i = this.width, a = this.height, s = this.fitScale, n = this.fitOffsetX, o = this.fitOffsetY, h = new Float32Array([
          2 * s / i,
          0,
          0,
          0,
          -2 * s / a,
          0,
          2 * n / i - 1,
          1 - 2 * o / a,
          1
        ]);
        t.uniformMatrix3fv(this.uProjectionLoc, !1, h);
      }
      e.update(0), this.renderEntity(e.root);
    }
  }
  renderEntity(e) {
    if (!(!e.visible || e.computedOpacity <= 0)) {
      for (const t of e.primitives)
        t.visible && (this.drawPrimitive(t, e), this.stats.primitiveCount++);
      for (const t of e.children)
        this.renderEntity(t);
    }
  }
  createTextTexture(e) {
    var d;
    const t = this.gl;
    if (!t || typeof document > "u") return null;
    const i = document.createElement("canvas"), a = i.getContext("2d");
    if (!a) return null;
    a.font = e.font;
    const s = a.measureText(e.text), n = e.padding, o = Math.ceil(s.width), h = Math.ceil(e.fontSize * 1.3), u = o + n * 2, m = h + n * 2;
    i.width = Math.max(1, u), i.height = Math.max(1, m), a.font = e.font, a.textAlign = "center", a.textBaseline = "middle", e.background && (a.fillStyle = e.background, e.cornerRadius > 0 && typeof a.roundRect == "function" ? (a.beginPath(), a.roundRect(0, 0, u, m, e.cornerRadius), a.fill()) : a.fillRect(0, 0, u, m)), a.fillStyle = ((d = e.fill) == null ? void 0 : d.color) ?? "#ffffff", a.fillText(e.text, u * 0.5, m * 0.5);
    const f = t.createTexture();
    return f ? (t.bindTexture(t.TEXTURE_2D, f), t.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !1), t.texImage2D(t.TEXTURE_2D, 0, t.RGBA, t.RGBA, t.UNSIGNED_BYTE, i), t.texParameteri(t.TEXTURE_2D, t.TEXTURE_WRAP_S, t.CLAMP_TO_EDGE), t.texParameteri(t.TEXTURE_2D, t.TEXTURE_WRAP_T, t.CLAMP_TO_EDGE), t.texParameteri(t.TEXTURE_2D, t.TEXTURE_MIN_FILTER, t.LINEAR), t.texParameteri(t.TEXTURE_2D, t.TEXTURE_MAG_FILTER, t.LINEAR), { texture: f, width: u, height: m }) : null;
  }
  drawPrimitive(e, t) {
    var s, n, o, h, u, m;
    const i = this.gl;
    if (!i) return;
    const a = t.transform.worldMatrix.data;
    switch (i.uniform1f(this.uOpacityLoc, t.computedOpacity), e.type) {
      case "circle": {
        const f = e, d = f.radius, v = new Float32Array(a);
        v[0] *= d, v[1] *= d, v[3] *= d, v[4] *= d, i.bindVertexArray(this.quadVao), i.uniformMatrix3fv(this.uModelLoc, !1, v), i.uniform1i(this.uShapeTypeLoc, 1), i.uniform2f(this.uDimensionsLoc, d * 2, d * 2), f.fill ? i.uniform4fv(this.uFillColorLoc, this.hexToRgba(f.fill.color)) : i.uniform4f(this.uFillColorLoc, 0, 0, 0, 0), f.stroke ? (i.uniform4fv(this.uStrokeColorLoc, this.hexToRgba(f.stroke.color)), i.uniform1f(this.uStrokeWidthLoc, f.stroke.width)) : (i.uniform4f(this.uStrokeColorLoc, 0, 0, 0, 0), i.uniform1f(this.uStrokeWidthLoc, 0)), i.drawArrays(i.TRIANGLES, 0, 6), this.stats.drawCalls++;
        break;
      }
      case "rectangle": {
        const f = e, d = f.width * 0.5, v = f.height * 0.5, x = (0.5 - f.anchor.x) * f.width, b = (0.5 - f.anchor.y) * f.height, w = new Float32Array(a), C = w[0], T = w[1], A = w[3], $ = w[4], P = w[6], z = w[7];
        w[0] = C * d, w[1] = T * d, w[3] = A * v, w[4] = $ * v, w[6] = C * x + A * b + P, w[7] = T * x + $ * b + z, i.bindVertexArray(this.quadVao), i.uniformMatrix3fv(this.uModelLoc, !1, w);
        const B = (f.cornerRadius || 0) > 0;
        i.uniform1i(this.uShapeTypeLoc, B ? 3 : 0), i.uniform2f(this.uDimensionsLoc, f.width, f.height), i.uniform1f(this.uCornerRadiusLoc, f.cornerRadius || 0), f.fill ? i.uniform4fv(this.uFillColorLoc, this.hexToRgba(f.fill.color)) : i.uniform4f(this.uFillColorLoc, 0, 0, 0, 0), f.stroke ? (i.uniform4fv(this.uStrokeColorLoc, this.hexToRgba(f.stroke.color)), i.uniform1f(this.uStrokeWidthLoc, f.stroke.width)) : (i.uniform4f(this.uStrokeColorLoc, 0, 0, 0, 0), i.uniform1f(this.uStrokeWidthLoc, 0)), i.drawArrays(i.TRIANGLES, 0, 6), this.stats.drawCalls++;
        break;
      }
      case "line": {
        const f = e, d = f.start.x, v = f.start.y, x = f.end.x, b = f.end.y, w = x - d, C = b - v, T = Math.hypot(w, C);
        if (T < 1e-4) break;
        const A = Math.atan2(C, w), $ = (d + x) * 0.5, P = (v + b) * 0.5, z = T * 0.5, B = (((s = f.stroke) == null ? void 0 : s.width) ?? 2) * 0.5, N = Math.cos(A), F = Math.sin(A), H = N * z, Q = F * z, G = -F * B, Z = N * B, U = a, le = new Float32Array([
          U[0] * H + U[3] * Q,
          U[1] * H + U[4] * Q,
          0,
          U[0] * G + U[3] * Z,
          U[1] * G + U[4] * Z,
          0,
          U[0] * $ + U[3] * P + U[6],
          U[1] * $ + U[4] * P + U[7],
          1
        ]);
        i.bindVertexArray(this.quadVao), i.uniformMatrix3fv(this.uModelLoc, !1, le), i.uniform1i(this.uShapeTypeLoc, 0), i.uniform2f(this.uDimensionsLoc, T, B * 2);
        const ce = this.hexToRgba(((n = f.stroke) == null ? void 0 : n.color) ?? "#38bdf8");
        i.uniform4fv(this.uFillColorLoc, ce), i.uniform4f(this.uStrokeColorLoc, 0, 0, 0, 0), i.uniform1f(this.uStrokeWidthLoc, 0), i.drawArrays(i.TRIANGLES, 0, 6), this.stats.drawCalls++;
        break;
      }
      case "arrow": {
        const f = e, d = f.start.x, v = f.start.y, x = f.end.x, b = f.end.y, w = x - d, C = b - v, T = Math.hypot(w, C);
        if (T < 1e-4) break;
        const A = this.hexToRgba(((o = f.stroke) == null ? void 0 : o.color) ?? "#f59e0b"), P = (((h = f.stroke) == null ? void 0 : h.width) ?? 3) * 0.5, z = Math.atan2(C, w), B = Math.cos(z), N = Math.sin(z), F = Math.min(T * 0.5, f.headLength), H = Math.max(0, T - F * (f.doubleHeaded ? 2 : 1)), Q = f.doubleHeaded ? (d + x) * 0.5 : (d + (x - B * F)) * 0.5, G = f.doubleHeaded ? (v + b) * 0.5 : (v + (b - N * F)) * 0.5;
        if (i.bindVertexArray(this.quadVao), i.uniform1i(this.uShapeTypeLoc, 0), i.uniform4fv(this.uFillColorLoc, A), i.uniform4f(this.uStrokeColorLoc, 0, 0, 0, 0), i.uniform1f(this.uStrokeWidthLoc, 0), H > 0) {
          const V = B * H * 0.5, ue = N * H * 0.5, re = -N * P, qe = B * P, ie = a, wt = new Float32Array([
            ie[0] * V + ie[3] * ue,
            ie[1] * V + ie[4] * ue,
            0,
            ie[0] * re + ie[3] * qe,
            ie[1] * re + ie[4] * qe,
            0,
            ie[0] * Q + ie[3] * G + ie[6],
            ie[1] * Q + ie[4] * G + ie[7],
            1
          ]);
          i.uniformMatrix3fv(this.uModelLoc, !1, wt), i.drawArrays(i.TRIANGLES, 0, 6), this.stats.drawCalls++;
        }
        const Z = f.headAngle, U = x - F * Math.cos(z - Z), le = b - F * Math.sin(z - Z), ce = x - F * Math.cos(z + Z), j = b - F * Math.sin(z + Z), _ = new Float32Array([
          x,
          b,
          U,
          le,
          ce,
          j
        ]);
        if (i.bindVertexArray(this.polyVao), i.bindBuffer(i.ARRAY_BUFFER, this.polyVbo), i.bufferData(i.ARRAY_BUFFER, _, i.DYNAMIC_DRAW), i.uniformMatrix3fv(this.uModelLoc, !1, a), i.drawArrays(i.TRIANGLES, 0, 3), this.stats.drawCalls++, f.doubleHeaded) {
          const V = d + F * Math.cos(z - Z), ue = v + F * Math.sin(z - Z), re = d + F * Math.cos(z + Z), qe = v + F * Math.sin(z + Z), ie = new Float32Array([
            d,
            v,
            V,
            ue,
            re,
            qe
          ]);
          i.bufferData(i.ARRAY_BUFFER, ie, i.DYNAMIC_DRAW), i.drawArrays(i.TRIANGLES, 0, 3), this.stats.drawCalls++;
        }
        break;
      }
      case "polygon": {
        const f = e, d = f.points;
        if (!d || d.length < 3) break;
        const v = d.length - 2, x = new Float32Array(v * 6);
        let b = 0;
        const w = d[0].x !== void 0 ? d[0].x : d[0][0], C = d[0].y !== void 0 ? d[0].y : d[0][1];
        for (let T = 1; T < d.length - 1; T++) {
          const A = d[T].x !== void 0 ? d[T].x : d[T][0], $ = d[T].y !== void 0 ? d[T].y : d[T][1], P = d[T + 1].x !== void 0 ? d[T + 1].x : d[T + 1][0], z = d[T + 1].y !== void 0 ? d[T + 1].y : d[T + 1][1];
          x[b++] = w, x[b++] = C, x[b++] = A, x[b++] = $, x[b++] = P, x[b++] = z;
        }
        if (i.bindVertexArray(this.polyVao), i.bindBuffer(i.ARRAY_BUFFER, this.polyVbo), i.bufferData(i.ARRAY_BUFFER, x, i.DYNAMIC_DRAW), i.uniformMatrix3fv(this.uModelLoc, !1, a), i.uniform1i(this.uShapeTypeLoc, 0), i.uniform1f(this.uOpacityLoc, t.computedOpacity * (f.opacity ?? 1)), f.fill && (i.uniform4fv(this.uFillColorLoc, this.hexToRgba(f.fill.color)), i.drawArrays(i.TRIANGLES, 0, v * 3), this.stats.drawCalls++), f.stroke) {
          const T = this.hexToRgba(f.stroke.color), $ = (f.stroke.width || 1) * 0.5;
          i.bindVertexArray(this.quadVao), i.uniform4fv(this.uFillColorLoc, T);
          for (let P = 0; P < d.length; P++) {
            const z = (P + 1) % d.length, B = d[P].x !== void 0 ? d[P].x : d[P][0], N = d[P].y !== void 0 ? d[P].y : d[P][1], F = d[z].x !== void 0 ? d[z].x : d[z][0], H = d[z].y !== void 0 ? d[z].y : d[z][1], Q = F - B, G = H - N, Z = Math.hypot(Q, G);
            if (Z < 1e-4) continue;
            const U = Math.atan2(G, Q), le = Math.cos(U) * Z * 0.5, ce = Math.sin(U) * Z * 0.5, j = -Math.sin(U) * $, _ = Math.cos(U) * $, V = (B + F) * 0.5, ue = (N + H) * 0.5, re = a, qe = new Float32Array([
              re[0] * le + re[3] * ce,
              re[1] * le + re[4] * ce,
              0,
              re[0] * j + re[3] * _,
              re[1] * j + re[4] * _,
              0,
              re[0] * V + re[3] * ue + re[6],
              re[1] * V + re[4] * ue + re[7],
              1
            ]);
            i.uniformMatrix3fv(this.uModelLoc, !1, qe), i.drawArrays(i.TRIANGLES, 0, 6), this.stats.drawCalls++;
          }
        }
        break;
      }
      case "text": {
        const f = e;
        if (!f.text) break;
        const d = `${f.text}_${f.fontSize}_${f.fontWeight}_${f.font}_${(u = f.fill) == null ? void 0 : u.color}_${f.background}_${f.padding}_${f.cornerRadius}`;
        let v = this.textCache.get(d);
        if (v || (v = this.createTextTexture(f), v && this.textCache.set(d, v)), !v) break;
        const x = v.width * 0.5, b = v.height * 0.5;
        let w = 0;
        f.align === "left" ? w = x : f.align === "right" && (w = -x);
        let C = 0;
        f.baseline === "top" ? C = b : (f.baseline === "bottom" || f.baseline === "alphabetic") && (C = -b);
        const T = new Float32Array(a), A = T[0], $ = T[1], P = T[3], z = T[4], B = T[6], N = T[7];
        T[0] = A * x, T[1] = $ * x, T[3] = P * b, T[4] = z * b, T[6] = A * w + P * C + B, T[7] = $ * w + z * C + N, i.bindVertexArray(this.quadVao), i.activeTexture(i.TEXTURE0), i.bindTexture(i.TEXTURE_2D, v.texture), i.uniform1i(this.uTextureLoc, 0), i.uniformMatrix3fv(this.uModelLoc, !1, T), i.uniform1i(this.uShapeTypeLoc, 2), i.uniform2f(this.uDimensionsLoc, v.width, v.height), i.drawArrays(i.TRIANGLES, 0, 6), this.stats.drawCalls++;
        break;
      }
      case "particles": {
        const f = e, d = f.count, v = f.positions, x = f.radius, b = this.hexToRgba(((m = f.fill) == null ? void 0 : m.color) ?? "#38bdf8");
        i.bindVertexArray(this.quadVao), i.uniform1i(this.uShapeTypeLoc, 1), i.uniform2f(this.uDimensionsLoc, x * 2, x * 2), i.uniform4fv(this.uFillColorLoc, b), i.uniform4f(this.uStrokeColorLoc, 0, 0, 0, 0), i.uniform1f(this.uStrokeWidthLoc, 0);
        const w = new Float32Array(a), C = w[0], T = w[1], A = w[3], $ = w[4], P = w[6], z = w[7];
        for (let B = 0; B < d; B++) {
          const N = B * 2, F = v[N], H = v[N + 1];
          w[0] = C * x, w[1] = T * x, w[3] = A * x, w[4] = $ * x, w[6] = C * F + A * H + P, w[7] = T * F + $ * H + z, i.uniformMatrix3fv(this.uModelLoc, !1, w), i.drawArrays(i.TRIANGLES, 0, 6), this.stats.drawCalls++;
        }
        break;
      }
      default: {
        ut.getDrawHandler(e.type) && e.draw;
        break;
      }
    }
  }
  hexToRgba(e) {
    if (!e || e === "transparent")
      return new Float32Array([0, 0, 0, 0]);
    const t = e.trim();
    if (t.startsWith("#")) {
      let i = t.slice(1);
      if (i.length === 3 ? i = i.split("").map((a) => a + a).join("") : i.length === 4 && (i = i.split("").map((a) => a + a).join("")), i.length === 6) {
        const a = parseInt(i, 16), s = (a >> 16 & 255) / 255, n = (a >> 8 & 255) / 255, o = (a & 255) / 255;
        return new Float32Array([s, n, o, 1]);
      } else if (i.length === 8) {
        const a = parseInt(i, 16), s = (a >> 24 & 255) / 255, n = (a >> 16 & 255) / 255, o = (a & 255) / 255, h = (a & 255) / 255;
        return new Float32Array([s, n, o, h]);
      }
    } else if (t.startsWith("rgba(") || t.startsWith("rgb(")) {
      const i = t.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/);
      if (i) {
        const a = parseFloat(i[1]) / 255, s = parseFloat(i[2]) / 255, n = parseFloat(i[3]) / 255, o = i[4] !== void 0 ? parseFloat(i[4]) : 1;
        return new Float32Array([a, s, n, o]);
      }
    }
    return new Float32Array([0, 0, 0, 0]);
  }
  endFrame() {
    this.stats.frameTimeMs = performance.now() - this.startTime;
  }
  dispose() {
    const e = this.gl;
    if (e) {
      this.quadVbo && e.deleteBuffer(this.quadVbo), this.quadVao && e.deleteVertexArray(this.quadVao), this.polyVbo && e.deleteBuffer(this.polyVbo), this.polyVao && e.deleteVertexArray(this.polyVao), this.program && e.deleteProgram(this.program);
      for (const t of this.textCache.values())
        e.deleteTexture(t.texture);
      this.textCache.clear();
    }
    this.gl = null, this.canvas = null;
  }
}
const E0 = {
  linear: (r) => r,
  easeInQuad: (r) => r * r,
  easeOutQuad: (r) => r * (2 - r),
  easeInOutQuad: (r) => r < 0.5 ? 2 * r * r : -1 + (4 - 2 * r) * r,
  easeInCubic: (r) => r * r * r,
  easeOutCubic: (r) => --r * r * r + 1,
  easeInOutCubic: (r) => r < 0.5 ? 4 * r * r * r : (r - 1) * (2 * r - 2) * (2 * r - 2) + 1,
  easeInSine: (r) => 1 - Math.cos(r * Math.PI / 2),
  easeOutSine: (r) => Math.sin(r * Math.PI / 2),
  easeInOutSine: (r) => -(Math.cos(Math.PI * r) - 1) / 2,
  easeOutElastic: (r) => {
    if (r === 0 || r === 1) return r;
    const e = 0.3, t = e / 4;
    return Math.pow(2, -10 * r) * Math.sin((r - t) * (2 * Math.PI) / e) + 1;
  },
  easeOutBounce: (r) => r < 1 / 2.75 ? 7.5625 * r * r : r < 2 / 2.75 ? 7.5625 * (r -= 1.5 / 2.75) * r + 0.75 : r < 2.5 / 2.75 ? 7.5625 * (r -= 2.25 / 2.75) * r + 0.9375 : 7.5625 * (r -= 2.625 / 2.75) * r + 0.984375,
  smoothstep: (r) => r * r * (3 - 2 * r)
};
function Vn(r) {
  return r ? typeof r == "function" ? r : E0[r] ?? E0.easeInOutCubic : E0.easeInOutCubic;
}
let _n = 1;
class bt {
  constructor(e, t = {}) {
    y(this, "id");
    y(this, "duration");
    y(this, "elapsed", 0);
    y(this, "delay", 0);
    y(this, "delayRemaining", 0);
    y(this, "easing");
    y(this, "isComplete", !1);
    y(this, "onUpdate");
    y(this, "onComplete");
    y(this, "updater");
    y(this, "resolveFinished");
    y(this, "finished");
    this.id = _n++, this.updater = e, this.duration = Math.max(1e-3, t.duration ?? 1), this.delay = Math.max(0, t.delay ?? 0), this.delayRemaining = this.delay, this.easing = Vn(t.easing), this.onUpdate = t.onUpdate, this.onComplete = t.onComplete, this.finished = new Promise((i) => {
      this.resolveFinished = i;
    });
  }
  update(e) {
    if (this.isComplete) return;
    if (this.delayRemaining > 0) {
      if (this.delayRemaining -= e, this.delayRemaining > 0) return;
      e = -this.delayRemaining, this.delayRemaining = 0;
    }
    this.elapsed += e;
    const t = Math.min(1, this.elapsed / this.duration), i = this.easing(t);
    this.updater(i), this.onUpdate && this.onUpdate(i), t >= 1 && (this.isComplete = !0, this.onComplete && this.onComplete(), this.resolveFinished && this.resolveFinished());
  }
  reset() {
    this.elapsed = 0, this.delayRemaining = this.delay, this.isComplete = !1;
  }
}
function jn(r, e = {}) {
  const t = r.opacity, i = 1;
  return r.visible = !0, new bt((a) => {
    r.opacity = t + (i - t) * a, r.transform.markDirty();
  }, e);
}
function Kn(r, e = {}) {
  const t = r.opacity, i = 0;
  return new bt(
    (a) => {
      r.opacity = t + (i - t) * a, r.transform.markDirty();
    },
    {
      ...e,
      onComplete: () => {
        r.visible = !1, e.onComplete && e.onComplete();
      }
    }
  );
}
function Zn(r, e, t = {}) {
  const i = r.transform.position.x, a = r.transform.position.y, s = Array.isArray(e) ? e[0] : e.x, n = Array.isArray(e) ? e[1] : e.y;
  return new bt((o) => {
    r.transform.setPosition(
      i + (s - i) * o,
      a + (n - a) * o
    );
  }, t);
}
function Jn(r, e, t = {}) {
  const i = r.transform.scale.x, a = r.transform.scale.y, s = Array.isArray(e) ? e[0] : e, n = Array.isArray(e) ? e[1] : e;
  return new bt((o) => {
    r.transform.setScale(
      i + (s - i) * o,
      a + (n - a) * o
    );
  }, t);
}
function Qn(r, e, t = {}) {
  const i = r.transform.rotation;
  return new bt((a) => {
    r.transform.setRotation(i + (e - i) * a);
  }, t);
}
function eo(r, e = {}) {
  return new bt(r, e);
}
class to {
  constructor() {
    y(this, "activeTweens", /* @__PURE__ */ new Set());
    y(this, "isPaused", !1);
    y(this, "timeScale", 1);
  }
  update(e) {
    if (this.isPaused) return;
    const t = e * this.timeScale;
    for (const i of Array.from(this.activeTweens))
      i.update(t), i.isComplete && this.activeTweens.delete(i);
  }
  add(e) {
    return this.activeTweens.add(e), e;
  }
  remove(e) {
    return this.activeTweens.delete(e);
  }
  clear() {
    this.activeTweens.clear();
  }
  /**
   * Plays multiple animations in parallel.
   * Returns a promise that resolves when all animations finish.
   */
  play(...e) {
    for (const t of e)
      this.add(t);
    return Promise.all(e.map((t) => t.finished));
  }
  /**
   * Plays animations one after another sequentially.
   * Returns a promise that resolves when the final animation finishes.
   */
  async sequence(...e) {
    for (const t of e)
      this.add(t), await t.finished;
  }
  /**
   * Waits for a duration in seconds.
   */
  wait(e) {
    return new Promise((t) => {
      this.add(
        new bt(() => {
        }, {
          duration: e,
          onComplete: t
        })
      );
    });
  }
}
class de {
  constructor(e) {
    y(this, "entity");
    this.entity = e;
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
  at(e, t) {
    return this.entity.transform.setPosition(e, t), this;
  }
  /**
   * Relative offset translation (like Manim's .shift()).
   */
  moveBy(e, t) {
    const i = this.entity.transform.position;
    return this.entity.transform.setPosition(i.x + e, i.y + t), this;
  }
  /**
   * Sets rotation in radians.
   */
  rotate(e) {
    return this.entity.transform.setRotation(e), this;
  }
  /**
   * Sets rotation in degrees.
   */
  rotateDeg(e) {
    return this.entity.transform.setRotation(e * Math.PI / 180), this;
  }
  /**
   * Sets uniform or non-uniform scale.
   */
  scale(e, t = e) {
    return this.entity.transform.setScale(e, t), this;
  }
  /**
   * Sets opacity [0.0 - 1.0].
   */
  opacity(e) {
    return this.entity.opacity = Math.max(0, Math.min(1, e)), this;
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
  above(e, t = 10) {
    const i = e instanceof de ? e.entity : e;
    i.updateTransform();
    const a = i.getWorldBounds();
    this.entity.updateTransform();
    const s = this.entity.getWorldBounds(), n = s.isValid() ? s.height : 0, o = a.center().x, h = a.min.y;
    return this.at(o, h - t - n * 0.5), this;
  }
  /**
   * Positions this entity directly below another entity with a margin.
   */
  below(e, t = 10) {
    const i = e instanceof de ? e.entity : e;
    i.updateTransform();
    const a = i.getWorldBounds();
    this.entity.updateTransform();
    const s = this.entity.getWorldBounds(), n = s.isValid() ? s.height : 0, o = a.center().x, h = a.max.y;
    return this.at(o, h + t + n * 0.5), this;
  }
  /**
   * Positions this entity to the right of another entity.
   */
  rightOf(e, t = 10) {
    const i = e instanceof de ? e.entity : e;
    i.updateTransform();
    const a = i.getWorldBounds();
    this.entity.updateTransform();
    const s = this.entity.getWorldBounds(), n = s.isValid() ? s.width : 0, o = a.max.x, h = a.center().y;
    return this.at(o + t + n * 0.5, h), this;
  }
  /**
   * Positions this entity to the left of another entity.
   */
  leftOf(e, t = 10) {
    const i = e instanceof de ? e.entity : e;
    i.updateTransform();
    const a = i.getWorldBounds();
    this.entity.updateTransform();
    const s = this.entity.getWorldBounds(), n = s.isValid() ? s.width : 0, o = a.min.x, h = a.center().y;
    return this.at(o - t - n * 0.5, h), this;
  }
  /**
   * Centers this entity directly on top of another.
   */
  centeredOn(e) {
    const t = e instanceof de ? e.entity : e;
    t.updateTransform();
    const i = t.getWorldBounds().center();
    return this.at(i.x, i.y), this;
  }
  attach(e) {
    const t = e instanceof de ? e.entity : e;
    return this.entity.addChild(t), this;
  }
  addTo(e) {
    return (e instanceof de ? e.entity : e).addChild(this.entity), this;
  }
  getBounds(e = new Ce()) {
    return this.entity.getWorldBounds(e);
  }
  getPosition(e = new oe()) {
    return e.copy(this.entity.transform.position);
  }
}
class ro {
  constructor(e, t = {}) {
    y(this, "scene");
    y(this, "engine");
    y(this, "timeline");
    y(this, "latexOverlay", new Fn());
    y(this, "totalTime", 0);
    y(this, "loopUpdaters", []);
    y(this, "latexEntries", /* @__PURE__ */ new Map());
    this.scene = new er(t), this.timeline = new to();
    const i = t.renderer ?? new f0();
    this.engine = new vr({
      canvas: e,
      scene: this.scene,
      renderer: i,
      autoResize: t.autoResize ?? !0
    }), typeof document < "u" && (this.latexOverlay.attach(e), this.engine.onCanvasReplaced((a) => {
      this.latexOverlay.attach(a);
    })), this.engine.onTick((a) => {
      this.totalTime += a, this.timeline.update(a), this.syncLatexElements();
      for (const s of this.loopUpdaters)
        s(a, this.totalTime);
    }), this.engine.start();
  }
  syncLatexElements() {
    for (const [e, t] of this.latexEntries.entries()) {
      const i = t.entity.transform.position;
      this.latexOverlay.updateElement(
        e,
        t.mathTex.renderedHtml,
        i.x,
        i.y,
        { ...t.options, opacity: t.entity.opacity }
      );
    }
  }
  // ==========================================
  // Fluent Primitive Constructors
  // ==========================================
  circle(e = {}) {
    const t = this.scene.createEntity(e.name ?? "Circle"), i = new Ie(e);
    return t.addPrimitive(i), new de(t);
  }
  rectangle(e = {}) {
    const t = this.scene.createEntity(e.name ?? "Rectangle"), i = new vi(e);
    return t.addPrimitive(i), new de(t);
  }
  line(e = {}) {
    const t = this.scene.createEntity(e.name ?? "Line"), i = new ge(e);
    return t.addPrimitive(i), new de(t);
  }
  arrow(e = {}) {
    const t = this.scene.createEntity(e.name ?? "Arrow"), i = new vt(e);
    return t.addPrimitive(i), new de(t);
  }
  text(e, t = {}) {
    const i = this.scene.createEntity(t.name ?? "TextLabel"), a = new Fe({ text: e, ...t });
    return i.addPrimitive(a), new de(i);
  }
  particles(e) {
    const t = this.scene.createEntity(e.name ?? "Particles"), i = new Wn(e);
    return t.addPrimitive(i), new de(t);
  }
  asset(e, t = {}) {
    const i = this.scene.createEntity(t.name ?? `Asset_${e}`), a = new r0({ ...t, model: e });
    return i.addPrimitive(a), new de(i);
  }
  group(e) {
    const t = this.scene.createEntity(e ?? "Group");
    return new de(t);
  }
  latex(e, t = {}) {
    const i = t.name ?? `MathTex_${Math.random().toString(36).slice(2, 7)}`, a = this.scene.createEntity(i), s = new ua(e, t);
    a.addPrimitive(s);
    const n = String(a.id);
    this.latexEntries.set(n, { entity: a, mathTex: s, options: t });
    const o = a.transform.position;
    return this.latexOverlay.updateElement(n, s.renderedHtml, o.x, o.y, t), new de(a);
  }
  math(e, t = {}) {
    return this.latex(e, t);
  }
  removeLatex(e) {
    const t = String(e), i = this.latexEntries.get(t);
    i && (i.entity.removeFromParent(), this.latexEntries.delete(t)), this.latexOverlay.removeElement(t);
  }
  clearLatex() {
    for (const [e, t] of this.latexEntries.entries())
      t.entity.removeFromParent(), this.latexOverlay.removeElement(e);
    this.latexEntries.clear();
  }
  coordinatePlane(e = {}) {
    const t = new da(e);
    return t.addToScene(this.scene), t;
  }
  complexPlane(e = {}) {
    const t = new Gn(e);
    return t.addToScene(this.scene), t;
  }
  // ==========================================
  // Manim-Style Animation Dispatchers
  // ==========================================
  fadeIn(e, t = {}) {
    const i = e instanceof de ? e.entity : e;
    return jn(i, t);
  }
  fadeOut(e, t = {}) {
    const i = e instanceof de ? e.entity : e;
    return Kn(i, t);
  }
  moveTo(e, t, i = {}) {
    const a = e instanceof de ? e.entity : e;
    return Zn(a, t, i);
  }
  scaleTo(e, t, i = {}) {
    const a = e instanceof de ? e.entity : e;
    return Jn(a, t, i);
  }
  rotateTo(e, t, i = {}) {
    const a = e instanceof de ? e.entity : e;
    return Qn(a, t, i);
  }
  animate(e, t = {}) {
    return eo(e, t);
  }
  /**
   * Plays animations in parallel (like Manim's self.play(...)).
   * Returns a promise that resolves when all animations finish.
   */
  play(...e) {
    return this.timeline.play(...e);
  }
  /**
   * Plays animations sequentially.
   */
  sequence(...e) {
    return this.timeline.sequence(...e);
  }
  /**
   * Pauses timeline for a duration in seconds (like Manim's self.wait(t)).
   */
  wait(e) {
    return this.timeline.wait(e);
  }
  // ==========================================
  // Procedural Loop & Lifecycle Hooks
  // ==========================================
  /**
   * Registers a procedural animation / simulation updater hook.
   */
  loop(e) {
    return this.loopUpdaters.push(e), () => {
      const t = this.loopUpdaters.indexOf(e);
      t !== -1 && this.loopUpdaters.splice(t, 1);
    };
  }
  get canvas() {
    return this.engine.canvas;
  }
  onCanvasReplaced(e) {
    return this.engine.onCanvasReplaced(e);
  }
  setRenderer(e) {
    this.engine.setRenderer(e);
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
function io(r, e) {
  return new ro(r, e);
}
class qt {
  /**
   * Parses a declarative Scene IR object or JSON string into an executable Scene.
   */
  static parse(e) {
    var m, f;
    const t = typeof e == "string" ? JSON.parse(e) : e, i = ((m = t.dimensions) == null ? void 0 : m.width) ?? 1280, a = ((f = t.dimensions) == null ? void 0 : f.height) ?? 720, s = t.backgroundColor ?? "#040711", n = new er({
      width: i,
      height: a,
      backgroundColor: s
    }), o = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Map();
    for (const d of t.entities) {
      const v = new J(d.name || d.id);
      if (d.transform && (d.transform.position && v.transform.setPosition(d.transform.position[0], d.transform.position[1]), d.transform.rotation !== void 0 ? v.transform.setRotation(d.transform.rotation) : d.transform.rotationDeg !== void 0 && v.transform.setRotation(d.transform.rotationDeg * Math.PI / 180), d.transform.scale !== void 0 && (Array.isArray(d.transform.scale) ? v.transform.setScale(d.transform.scale[0], d.transform.scale[1]) : v.transform.setScale(d.transform.scale))), d.opacity !== void 0 && (v.opacity = d.opacity), d.visible !== void 0 && (v.visible = d.visible), d.primitives)
        for (const x of d.primitives) {
          const b = qt.createPrimitive(x);
          b && v.addPrimitive(b);
        }
      d.asset && (typeof d.asset == "string" ? v.addPrimitive(new r0({ model: d.asset })) : typeof d.asset == "object" && v.addPrimitive(new r0(d.asset))), o.set(d.id, v), h.set(d.id, d);
    }
    for (const [d, v] of h) {
      const x = o.get(d);
      v.parent && o.has(v.parent) ? o.get(v.parent).addChild(x) : n.root.addChild(x);
    }
    if (t.relationships) {
      n.update(0);
      for (const d of t.relationships) {
        const v = o.get(d.source), x = o.get(d.target);
        if (!v || !x) continue;
        const b = new de(v), w = new de(x), C = d.margin ?? 10;
        switch (d.type) {
          case "above":
            b.above(w, C);
            break;
          case "below":
            b.below(w, C);
            break;
          case "rightOf":
            b.rightOf(w, C);
            break;
          case "leftOf":
            b.leftOf(w, C);
            break;
          case "centeredOn":
            b.centeredOn(w);
            break;
        }
      }
    }
    return n.update(0), {
      scene: n,
      ir: t,
      entityMap: o,
      applyState: (d) => {
        if (!t.states || !t.states[d]) return !1;
        const v = t.states[d];
        for (const [x, b] of Object.entries(v.overrides)) {
          const w = o.get(x);
          w && (b.opacity !== void 0 && (w.opacity = b.opacity), b.visible !== void 0 && (w.visible = b.visible), b.position && w.transform.setPosition(b.position[0], b.position[1]));
        }
        return n.update(0), !0;
      }
    };
  }
  /**
   * Register a custom primitive type so SceneParser and Canvas2DRenderer can parse and draw it.
   */
  static registerPrimitive(e, t, i) {
    ut.register(e, { factory: t, drawHandler: i });
  }
  static createPrimitive(e) {
    return ut.create(e);
  }
}
class yo {
  constructor(e = {}) {
    y(this, "yaw");
    y(this, "pitch");
    y(this, "roll");
    y(this, "panX");
    y(this, "panY");
    y(this, "zoom");
    y(this, "scale");
    y(this, "center");
    y(this, "projection");
    y(this, "fov");
    y(this, "defaultOptions");
    this.defaultOptions = { ...e }, this.yaw = e.yaw ?? 42, this.pitch = e.pitch ?? 30, this.roll = e.roll ?? 0, this.panX = e.panX ?? 0, this.panY = e.panY ?? 0, this.zoom = e.zoom ?? 1, this.scale = e.scale ?? 54, this.center = e.center ? [...e.center] : [640, 360], this.projection = e.projection ?? "orthographic", this.fov = e.fov ?? 800;
  }
  /**
   * Project a 3D coordinate (x, y, z) to screen space [screenX, screenY, depth].
   * Coordinate system: X is right, Y is forward/depth, Z is up.
   */
  project(e, t, i) {
    const a = this.yaw * Math.PI / 180, s = this.pitch * Math.PI / 180, n = e * Math.cos(a) - t * Math.sin(a), o = e * Math.sin(a) + t * Math.cos(a), h = i, u = n, m = o * Math.sin(s) - h * Math.cos(s), f = o * Math.cos(s) + h * Math.sin(s), d = this.scale * this.zoom, v = this.center[0] + this.panX, x = this.center[1] + this.panY;
    if (this.projection === "perspective") {
      const b = this.fov, w = b / Math.max(1, b + f), C = v + u * d * w, T = x + m * d * w;
      return [C, T, f];
    } else {
      const b = v + u * d, w = x + m * d;
      return [b, w, f];
    }
  }
  /**
   * Transforms a 3D normal vector by the camera rotation matrix.
   */
  rotateNormal(e, t, i) {
    const a = this.yaw * Math.PI / 180, s = this.pitch * Math.PI / 180, n = e * Math.cos(a) - t * Math.sin(a), o = e * Math.sin(a) + t * Math.cos(a), h = i, u = n, m = o * Math.sin(s) - h * Math.cos(s), f = o * Math.cos(s) + h * Math.sin(s);
    return [u, m, f];
  }
  setCenter(e, t) {
    return this.center[0] = e, this.center[1] = t, this;
  }
  setPan(e, t) {
    return this.panX = e, this.panY = t, this;
  }
  panBy(e, t) {
    return this.panX += e, this.panY += t, this;
  }
  setRotation(e, t, i = this.roll) {
    return this.yaw = (e % 360 + 360) % 360, this.pitch = Math.max(5, Math.min(88, t)), this.roll = i, this;
  }
  orbitBy(e, t) {
    return this.yaw = (this.yaw + e + 360) % 360, this.pitch = Math.max(5, Math.min(88, this.pitch + t)), this;
  }
  setZoom(e) {
    return this.zoom = Math.max(0.1, Math.min(10, e)), this;
  }
  zoomBy(e) {
    return this.setZoom(this.zoom * e);
  }
  reset(e) {
    const t = { ...this.defaultOptions, ...e };
    return this.yaw = t.yaw ?? 42, this.pitch = t.pitch ?? 30, this.roll = t.roll ?? 0, this.panX = t.panX ?? 0, this.panY = t.panY ?? 0, this.zoom = t.zoom ?? 1, this.scale = t.scale ?? 54, t.center && (this.center[0] = t.center[0], this.center[1] = t.center[1]), this.projection = t.projection ?? "orthographic", this.fov = t.fov ?? 800, this;
  }
}
class bo {
  constructor(e) {
    y(this, "camera");
    y(this, "canvas");
    y(this, "enableOrbit");
    y(this, "enablePan");
    y(this, "enableZoom");
    y(this, "dragMode");
    y(this, "orbitSensitivity");
    y(this, "pitchSensitivity");
    y(this, "panSensitivity");
    y(this, "zoomSensitivity");
    y(this, "minPitch");
    y(this, "maxPitch");
    y(this, "minZoom");
    y(this, "maxZoom");
    y(this, "onChange");
    y(this, "isDragging", !1);
    y(this, "isPanning", !1);
    y(this, "lastX", 0);
    y(this, "lastY", 0);
    y(this, "initialTouchDistance", 0);
    y(this, "initialTouchZoom", 1);
    // Bound event listener references for cleanup
    y(this, "onMouseDownBound");
    y(this, "onMouseMoveBound");
    y(this, "onMouseUpBound");
    y(this, "onWheelBound");
    y(this, "onContextMenuBound");
    y(this, "onTouchStartBound");
    y(this, "onTouchMoveBound");
    y(this, "onTouchEndBound");
    this.camera = e.camera, this.canvas = e.canvas, this.enableOrbit = e.enableOrbit ?? !0, this.enablePan = e.enablePan ?? !0, this.enableZoom = e.enableZoom ?? !0, this.dragMode = e.dragMode ?? "orbit", this.orbitSensitivity = e.orbitSensitivity ?? 0.5, this.pitchSensitivity = e.pitchSensitivity ?? 0.4, this.panSensitivity = e.panSensitivity ?? 1, this.zoomSensitivity = e.zoomSensitivity ?? 1e-3, this.minPitch = e.minPitch ?? 5, this.maxPitch = e.maxPitch ?? 88, this.minZoom = e.minZoom ?? 0.2, this.maxZoom = e.maxZoom ?? 6, this.onChange = e.onChange, this.onMouseDownBound = this.onMouseDown.bind(this), this.onMouseMoveBound = this.onMouseMove.bind(this), this.onMouseUpBound = this.onMouseUp.bind(this), this.onWheelBound = this.onWheel.bind(this), this.onContextMenuBound = this.onContextMenu.bind(this), this.onTouchStartBound = this.onTouchStart.bind(this), this.onTouchMoveBound = this.onTouchMove.bind(this), this.onTouchEndBound = this.onTouchEnd.bind(this), this.attach();
  }
  setDragMode(e) {
    this.dragMode = e;
  }
  setCanvas(e) {
    this.dispose(), this.canvas = e, this.attach();
  }
  attach() {
    const e = this.canvas;
    e && (e.style && (e.style.cursor = "grab"), e.addEventListener("mousedown", this.onMouseDownBound), e.addEventListener("wheel", this.onWheelBound, { passive: !1 }), e.addEventListener("contextmenu", this.onContextMenuBound), e.addEventListener("touchstart", this.onTouchStartBound, { passive: !1 })), typeof window < "u" && (window.addEventListener("mousemove", this.onMouseMoveBound), window.addEventListener("mouseup", this.onMouseUpBound), window.addEventListener("touchmove", this.onTouchMoveBound, { passive: !1 }), window.addEventListener("touchend", this.onTouchEndBound));
  }
  dispose() {
    const e = this.canvas;
    e && (e.removeEventListener("mousedown", this.onMouseDownBound), e.removeEventListener("wheel", this.onWheelBound), e.removeEventListener("contextmenu", this.onContextMenuBound), e.removeEventListener("touchstart", this.onTouchStartBound)), typeof window < "u" && (window.removeEventListener("mousemove", this.onMouseMoveBound), window.removeEventListener("mouseup", this.onMouseUpBound), window.removeEventListener("touchmove", this.onTouchMoveBound), window.removeEventListener("touchend", this.onTouchEndBound));
  }
  onContextMenu(e) {
    e.preventDefault();
  }
  onMouseDown(e) {
    this.isDragging = !0, this.lastX = e.clientX, this.lastY = e.clientY, this.isPanning = e.button === 2 || e.button === 1 || e.shiftKey || this.dragMode === "pan", this.canvas.style.cursor = "grabbing";
  }
  onMouseMove(e) {
    if (!this.isDragging) return;
    const t = e.clientX - this.lastX, i = e.clientY - this.lastY;
    this.lastX = e.clientX, this.lastY = e.clientY;
    let a = !1;
    if (this.isPanning && this.enablePan)
      this.camera.panBy(t * this.panSensitivity, i * this.panSensitivity), a = !0;
    else if (!this.isPanning && this.enableOrbit) {
      const s = t * this.orbitSensitivity, n = -i * this.pitchSensitivity, o = Math.max(this.minPitch, Math.min(this.maxPitch, this.camera.pitch + n));
      this.camera.setRotation((this.camera.yaw + s + 360) % 360, o), a = !0;
    }
    a && this.onChange && this.onChange();
  }
  onMouseUp() {
    this.isDragging = !1, this.canvas.style.cursor = "grab";
  }
  onWheel(e) {
    if (!this.enableZoom) return;
    e.preventDefault();
    const t = Math.exp(-e.deltaY * this.zoomSensitivity), i = Math.max(this.minZoom, Math.min(this.maxZoom, this.camera.zoom * t));
    i !== this.camera.zoom && (this.camera.setZoom(i), this.onChange && this.onChange());
  }
  onTouchStart(e) {
    if (e.touches.length === 1)
      e.preventDefault(), this.isDragging = !0, this.isPanning = this.dragMode === "pan", this.lastX = e.touches[0].clientX, this.lastY = e.touches[0].clientY;
    else if (e.touches.length === 2 && this.enableZoom) {
      e.preventDefault(), this.isDragging = !1;
      const t = e.touches[0].clientX - e.touches[1].clientX, i = e.touches[0].clientY - e.touches[1].clientY;
      this.initialTouchDistance = Math.hypot(t, i), this.initialTouchZoom = this.camera.zoom;
    }
  }
  onTouchMove(e) {
    if (e.touches.length === 1 && this.isDragging) {
      e.preventDefault();
      const t = e.touches[0].clientX - this.lastX, i = e.touches[0].clientY - this.lastY;
      this.lastX = e.touches[0].clientX, this.lastY = e.touches[0].clientY;
      let a = !1;
      if (this.isPanning && this.enablePan)
        this.camera.panBy(t * this.panSensitivity, i * this.panSensitivity), a = !0;
      else if (!this.isPanning && this.enableOrbit) {
        const s = t * this.orbitSensitivity, n = -i * this.pitchSensitivity, o = Math.max(this.minPitch, Math.min(this.maxPitch, this.camera.pitch + n));
        this.camera.setRotation((this.camera.yaw + s + 360) % 360, o), a = !0;
      }
      a && this.onChange && this.onChange();
    } else if (e.touches.length === 2 && this.enableZoom && this.initialTouchDistance > 0) {
      e.preventDefault();
      const t = e.touches[0].clientX - e.touches[1].clientX, i = e.touches[0].clientY - e.touches[1].clientY, s = Math.hypot(t, i) / this.initialTouchDistance, n = Math.max(this.minZoom, Math.min(this.maxZoom, this.initialTouchZoom * s));
      n !== this.camera.zoom && (this.camera.setZoom(n), this.onChange && this.onChange());
    }
  }
  onTouchEnd() {
    this.isDragging = !1, this.initialTouchDistance = 0;
  }
}
class ao {
  constructor(e) {
    y(this, "requestTimestamps", []);
    y(this, "lastRequestTime", 0);
    y(this, "totalSessionRequests", 0);
    y(this, "config");
    this.config = {
      maxRequestsPerMinute: (e == null ? void 0 : e.maxRequestsPerMinute) ?? 15,
      minCooldownMs: (e == null ? void 0 : e.minCooldownMs) ?? 1500,
      enabled: (e == null ? void 0 : e.enabled) ?? !0
    };
  }
  updateConfig(e) {
    this.config = {
      ...this.config,
      ...e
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
    const e = Date.now(), t = e - 6e4;
    this.requestTimestamps = this.requestTimestamps.filter((o) => o > t);
    const i = this.requestTimestamps.length, a = this.config.maxRequestsPerMinute, s = this.config.minCooldownMs ?? 1500, n = e - this.lastRequestTime;
    if (this.lastRequestTime > 0 && n < s) {
      const o = s - n;
      return {
        allowed: !1,
        requestsThisMinute: i,
        maxRequestsPerMinute: a,
        remainingRequests: Math.max(0, a - i),
        waitMs: o,
        totalSessionRequests: this.totalSessionRequests,
        cooldownActive: !0,
        reason: `Please wait ${(o / 1e3).toFixed(1)}s before sending another request.`
      };
    }
    if (i >= a) {
      const o = this.requestTimestamps[0], h = Math.max(100, 6e4 - (e - o));
      return {
        allowed: !1,
        requestsThisMinute: i,
        maxRequestsPerMinute: a,
        remainingRequests: 0,
        waitMs: h,
        totalSessionRequests: this.totalSessionRequests,
        cooldownActive: !1,
        reason: `Rate limit reached (${a} req/min). Resets in ${(h / 1e3).toFixed(1)}s.`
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
    const e = Date.now();
    this.requestTimestamps.push(e), this.lastRequestTime = e, this.totalSessionRequests++;
  }
  /**
   * Resets all tracking state.
   */
  reset() {
    this.requestTimestamps = [], this.lastRequestTime = 0, this.totalSessionRequests = 0;
  }
}
const p0 = [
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
function ma(r = p0) {
  const e = (i) => {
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
  }, t = (i = {}) => {
    const a = {};
    for (const [s, n] of Object.entries(i))
      a[s] = {
        type: e(n.type),
        description: n.description
      }, n.items && (a[s].items = {
        type: e(n.items.type)
      });
    return a;
  };
  return r.map((i) => {
    var a, s;
    return {
      type: "function",
      function: {
        name: i.name,
        description: i.description,
        parameters: {
          type: "object",
          properties: t((a = i.parameters) == null ? void 0 : a.properties),
          required: ((s = i.parameters) == null ? void 0 : s.required) || []
        }
      }
    };
  });
}
function fa(r) {
  const e = [];
  let t = r;
  const i = (n) => {
    if (!n || typeof n != "object") return null;
    const o = n.tool || n.name || n.action;
    if (!o || typeof o != "string") return null;
    const h = n.args || n.parameters || n.params || {};
    return { name: o, args: h };
  }, a = /```(?:json)?\s*([\s\S]*?)```/gi;
  let s;
  for (; (s = a.exec(r)) !== null; ) {
    const n = s[1].trim();
    try {
      const o = JSON.parse(n);
      if (Array.isArray(o) && o.length > 0)
        for (const h of o) {
          const u = i(h);
          u && e.push(u);
        }
      else if (Array.isArray(o.actions))
        for (const h of o.actions) {
          const u = i(h);
          u && e.push(u);
        }
      else {
        const h = i(o);
        h && e.push(h);
      }
      t = t.replace(s[0], "").trim();
    } catch {
      (n.includes('"widgetSpec"') || n.includes("widgetSpec") || n.includes('"action"') || n.includes('"tool"') || n.includes("lock_user_input")) && (t = t.replace(s[0], "").trim());
    }
  }
  return t = t.replace(/\{[\s\S]*?"widgetSpec"[\s\S]*?\}/gi, "").trim(), { cleanText: t, toolCalls: e };
}
const pa = `You are the LearnIt AI Math Co-Pilot. You have FULL interactive control over an educational Cartesian plane scene with a triangle and rotation controls.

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
function yr(r = pa, e = "", t = null, i = !1) {
  let a = r;
  return e && e.trim().length > 0 && (a += `

## Custom Pedagogical Instructions:
${e.trim()}`), t && (a += `

## Current Scene Symbolic State IR (< 100 tokens):
\`\`\`json
${JSON.stringify(t, null, 2)}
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
function so(r) {
  const e = r.toLowerCase().trim();
  return /\b(graph|plot|parabola|hyperbola|sine|cosine|curve|polynomial|quadratic|cubic|logarithm|exponential|f\(x\)|y\s*=)\b/i.test(e) && !/\b(vector|triangle|vertex|vertices|rotation|rotate)\b/i.test(e) ? {
    topic: "Function Graphing & Curve Plotting",
    recommendedLab: "Math Lab (Functions & Complex Plane)",
    labUrl: "/examples/math_lab.html",
    reason: "plotting continuous function curves (such as $y = x^2$, parabolas, or trigonometric waves)",
    isIndirect: !0
  } : /\b(calculus|derivative|differentiate|integral|integrate|antiderivative|limit|taylor)\b/i.test(e) ? {
    topic: "Calculus & Symbolic Mathematics",
    recommendedLab: "Math Lab",
    labUrl: "/examples/math_lab.html",
    reason: "symbolic differentiation, integrals, and calculus solving",
    isIndirect: !0
  } : /\b(3d|three-dimensional|sphere|cube|cylinder|torus|mesh|surface\s*plot|z-axis)\b/i.test(e) ? {
    topic: "3D Geometry & Surface Rendering",
    recommendedLab: "3D Scene Viewer",
    labUrl: "/examples/scene_viewer.html",
    reason: "rendering 3D surfaces, solids, and spatial meshes",
    isIndirect: !0
  } : /\b(physics|gravity|pendulum|projectile|collision|velocity|friction|spring|optics|lens)\b/i.test(e) ? {
    topic: "Physics & Dynamical Simulations",
    recommendedLab: "Interactive Scene Viewer",
    labUrl: "/examples/scene_viewer.html",
    reason: "simulating physical dynamics, gravity, or projectile motion",
    isIndirect: !0
  } : /\b(machine\s*learning|neural\s*network|regression|loss\s*function|gradient\s*descent|dataset|train\s*model)\b/i.test(e) ? {
    topic: "Machine Learning & Regression",
    recommendedLab: "ML & Regression Lab",
    labUrl: "/examples/ml_lab.html",
    reason: "training models and fitting polynomial regression lines",
    isIndirect: !0
  } : /\b(recipe|weather|story|poem|joke|essay|cook|restaurant|politics|news|stock\s*market)\b/i.test(e) ? {
    topic: "General / Non-Mathematical Inquiries",
    recommendedLab: "LearnIt Examples Hub",
    labUrl: "/examples/index.html",
    reason: "answering general non-mathematical questions",
    isIndirect: !1
  } : null;
}
class no {
  constructor() {
    y(this, "id", "offline");
    y(this, "displayName", "🛡️ Built-in Offline Planner");
    y(this, "description", "Deterministic mathematical rule-based planner (Zero network, zero tokens, instant execution)");
  }
  async generate(e, t, i, a) {
    var x;
    const s = performance.now(), n = e.toLowerCase().trim(), o = e.match(/\(?\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*\)?/), h = [];
    let u = "";
    const m = ((x = i == null ? void 0 : i.shapes) == null ? void 0 : x.triangle) ?? { A: [1, 1], B: [4, 1], C: [2, 4] }, f = (i == null ? void 0 : i.rotationCenter) ?? [0, 0], d = (b, w) => {
      const C = w * Math.PI / 180, T = Math.cos(C), A = Math.sin(C), $ = b[0] - f[0], P = b[1] - f[1], z = $ * T - P * A, B = $ * A + P * T;
      return [Math.round((f[0] + z) * 100) / 100, Math.round((f[1] + B) * 100) / 100];
    }, v = so(e);
    if (v)
      return h.push({
        name: "highlight_control",
        args: {
          controlId: "slider-angle",
          durationMs: 2200,
          message: "Active lab controls 2D vector rotation"
        }
      }), v.isIndirect ? u = `> ⚠️ **Out of Scope Request: ${v.topic}**
>
> ${v.reason}.
>
> While this concept is related to mathematics and physics, you are drifting slightly out of focus from our active workspace. Our current lab is exclusively configured for **2D Vector Transformations & Triangle Rotations** on the dotted Cartesian lattice ($\\mathbb{R}^2$).

### 🧭 Where to explore this:
For ${v.topic.toLowerCase()}, check out our specialized lab in the LearnIt engine:
👉 **[Open ${v.recommendedLab}](${v.labUrl})**

---

### 🎯 Bringing Attention Back to Context:
Let's bring our concentration back to our active triangle $\\Delta ABC$:
- **"Rotate this triangle 90 degrees"** (watch coordinates transform via $\\begin{pmatrix} 0 & -1 \\\\ 1 & 0 \\end{pmatrix}$)
- **"What is a vector?"**
- **"Where will point C(${m.C[0]}, ${m.C[1]}) rotate to at 180°?"**
- **Click any dot on the grid** to relocate vertex $C$ and test transformations!` : u = `> ⚠️ **Out of Scope Request: ${v.topic}**
>
> ${v.reason}.
>
> You seem to be getting distracted or out of focus from our mathematics session. Let's redirect our concentration back to our active 2D Cartesian plane workspace.

---

### 🎯 Bringing Attention Back to Context:
What would you like to explore on triangle $\\Delta ABC$?
- **"Rotate this triangle 90 degrees"**
- **"What is a vector?"**
- **"Where is (2.5, 1)?"**
- **Click any dot on the grid** to relocate vertex $C$ and test transformations!`, {
        text: u,
        toolCalls: h,
        providerId: this.id,
        latencyMs: Math.round(performance.now() - s)
      };
    if (n.includes("vector") || n.includes("arrow") || n.includes("position vector") || n.includes("magnitude")) {
      const b = o ? parseFloat(o[1]) : m.C[0], w = o ? parseFloat(o[2]) : m.C[1], C = b, T = w, A = Math.round(Math.hypot(C, T) * 100) / 100;
      let $ = Math.round(Math.atan2(T, C) * (180 / Math.PI));
      $ < 0 && ($ += 360), h.push({ name: "lock_user_input", args: { reason: "Demonstrating 2D Vector & Components" } }), h.push({ name: "clear_highlights", args: {} }), h.push({
        name: "draw_vector",
        args: {
          startX: 0,
          startY: 0,
          endX: b,
          endY: w,
          label: `\\vec{v} = \\begin{pmatrix} ${b} \\\\ ${w} \\end{pmatrix}`,
          showComponents: !0,
          durationMs: 7e3
        }
      }), h.push({
        name: "highlight_point",
        args: { x: b, y: w, label: `Point (${b}, ${w})`, durationMs: 6e3 }
      }), h.push({ name: "unlock_user_input", args: {} }), u = `A **vector** $\\vec{v}$ is a mathematical quantity characterized by both a **magnitude** (length or size) and a **direction** (orientation in space).

### 🏹 Visual Demonstration on the Grid:
I have drawn the position vector $\\vec{v}$ starting at the origin $(0, 0)$ and pointing to **$(${b}, ${w})$**:
$$\\vec{v} = \\begin{pmatrix} ${b} \\\\ ${w} \\end{pmatrix} = ${b}\\hat{i} + ${w}\\hat{j}$$

### 🔍 Key Properties:
1. **Magnitude (Length $\\|\\vec{v}\\|$):** Using the Pythagorean theorem:
   $$\\|\\vec{v}\\| = \\sqrt{x^2 + y^2} = \\sqrt{${b}^2 + ${w}^2} = \\sqrt{${Math.round((b * b + w * w) * 100) / 100}} \\approx ${A}$$
2. **Direction (Angle $\\theta$):** Measured counter-clockwise from the $+x$ axis:
   $$\\theta = \\arctan\\left(\\frac{y}{x}\\right) = \\arctan\\left(\\frac{${w}}{${b}}\\right) \\approx ${$}^\\circ$$
3. **Components (Dashed Projection Lines):**
   - **Horizontal Run ($\\Delta x = ${b}$):** Component along the $x$-axis.
   - **Vertical Rise ($\\Delta y = ${w}$):** Component along the $y$-axis.

> 💡 **Connection to our Lab:**
> Every vertex of our active triangle $\\Delta ABC$ ($A(${m.A[0]}, ${m.A[1]}), B(${m.B[0]}, ${m.B[1]}), C(${m.C[0]}, ${m.C[1]})$) is a **position vector**! When you rotate the triangle with the slider, the rotation matrix transforms each vector to its new rotated position.`;
    } else if (o && (n.includes("where") || n.includes("locate") || n.includes("find") || n.includes("show") || n.includes("point") || n.includes("is") || n.includes("at") || n.includes("rotate") || n.includes("turn"))) {
      const b = parseFloat(o[1]), w = parseFloat(o[2]), C = !Number.isInteger(b), T = !Number.isInteger(w);
      if (n.includes("rotate") || n.includes("turn")) {
        let A = 90;
        const $ = n.match(/(\d+)\s*(?:deg|degree|°)?/);
        $ && ["90", "180", "270", "45", "60", "30"].includes($[1]) && (A = parseInt($[1], 10));
        const P = d([b, w], A);
        h.push({ name: "lock_user_input", args: { reason: `Rotating (${b}, ${w}) by ${A}°` } }), h.push({ name: "highlight_point", args: { x: b, y: w, label: `Start (${b}, ${w})`, durationMs: 4e3 } }), h.push({ name: "draw_ghost_preview", args: { vertices: [[0, 0], [b, w], P], label: `${A}° Rotation Arc` } }), h.push({ name: "highlight_point", args: { x: P[0], y: P[1], label: `Target (${P[0]}, ${P[1]})`, durationMs: 4500 } }), h.push({ name: "highlight_control", args: { controlId: "slider-angle", durationMs: 2500 } }), h.push({ name: "set_control_value", args: { controlId: "slider-angle", targetValue: A, durationMs: 1500 } }), h.push({ name: "unlock_user_input", args: {} }), u = `Rotating point $(${b}, ${w})$ by $${A}^\\circ$ counter-clockwise around the origin $(0, 0)$:
$$\\begin{pmatrix} x' \\\\ y' \\end{pmatrix} = \\begin{pmatrix} \\cos(${A}^\\circ) & -\\sin(${A}^\\circ) \\\\ \\sin(${A}^\\circ) & \\cos(${A}^\\circ) \\end{pmatrix} \\begin{pmatrix} ${b} \\\\ ${w} \\end{pmatrix} = \\begin{pmatrix} ${P[0]} \\\\ ${P[1]} \\end{pmatrix}$$

Point $(${b}, ${w})$ rotates to **$(${P[0]}, ${P[1]})$**! I have highlighted both points and animated the rotation on the canvas.`;
      } else {
        if (h.push({ name: "lock_user_input", args: { reason: `Locating coordinate (${b}, ${w})` } }), C || T) {
          const P = Math.floor(b), z = Math.ceil(b), B = Math.floor(w), N = Math.ceil(w);
          h.push({ name: "highlight_point", args: { x: P, y: B, label: `Grid (${P}, ${B})`, durationMs: 4500 } }), h.push({ name: "highlight_point", args: { x: z, y: B, label: `Grid (${z}, ${B})`, durationMs: 4500 } }), B !== N && (h.push({ name: "highlight_point", args: { x: P, y: N, label: `Grid (${P}, ${N})`, durationMs: 4500 } }), h.push({ name: "highlight_point", args: { x: z, y: N, label: `Grid (${z}, ${N})`, durationMs: 4500 } }));
          const F = B === N ? [[P, B - 0.4], [z, B - 0.4], [z, B + 0.4], [P, B + 0.4]] : [[P, B], [z, B], [z, N], [P, N]];
          h.push({
            name: "draw_ghost_preview",
            args: { vertices: F, label: `Lattice Cell [${P}..${z}]` }
          });
        }
        h.push({
          name: "highlight_point",
          args: { x: b, y: w, label: `Target (${b}, ${w})`, durationMs: 5e3 }
        }), h.push({ name: "unlock_user_input", args: {} });
        let A = "Quadrant I";
        b < 0 && w >= 0 ? A = "Quadrant II" : b < 0 && w < 0 ? A = "Quadrant III" : b >= 0 && w < 0 && (A = "Quadrant IV");
        let $ = "";
        if (C) {
          const P = Math.floor(b), z = Math.ceil(b), B = Math.round((b - P) * 100) / 100, N = Math.round((z - b) * 100) / 100;
          $ += `
* **Horizontal ($x = ${b}$):** Sits between integer dots $x = ${P}$ and $x = ${z}$ (exactly $+${B}$ from ${P} and $-${N}$ from ${z}).`;
        } else
          $ += `
* **Horizontal ($x = ${b}$):** Lies directly on integer line $x = ${b}$.`;
        if (T) {
          const P = Math.floor(w), z = Math.ceil(w), B = Math.round((w - P) * 100) / 100, N = Math.round((z - w) * 100) / 100;
          $ += `
* **Vertical ($y = ${w}$):** Sits between integer dots $y = ${P}$ and $y = ${z}$ (exactly $+${B}$ from ${P} and $-${N}$ from ${z}).`;
        } else
          $ += `
* **Vertical ($y = ${w}$):** Lies directly on horizontal line $y = ${w}$.`;
        u = `The coordinate **$(${b}, ${w})$** is located in **${A}**:
${$}

### 🎯 Lattice Dot Visual Guidance:
Since the visual scene displays an integer dot lattice, I have:
1. Highlighted the surrounding integer grid dots **$(${Math.floor(b)}, ${Math.floor(w)})$** and **$(${Math.ceil(b)}, ${Math.floor(w)})$**.
2. Drawn a bounding guide box around the grid cell.
3. Placed a bright pulsing beacon directly at the sub-grid coordinate **$(${b}, ${w})$**!`;
      }
    } else if (n.includes("90") || n.includes("perpendicular") || n.includes("right angle")) {
      const w = d(m.C, 90), C = d(m.A, 90), T = d(m.B, 90);
      h.push({ name: "lock_user_input", args: { reason: "Demonstrating 90° Counter-Clockwise Rotation" } }), (n.includes("old") || n.includes("original") || n.includes("keep") || n.includes("hight")) && h.push({ name: "highlight_point", args: { x: m.C[0], y: m.C[1], label: `Old C(${m.C[0]}, ${m.C[1]})`, durationMs: 4500 } }), h.push({ name: "highlight_point", args: { x: w[0], y: w[1], label: `C'(${w[0]}, ${w[1]})`, durationMs: 4500 } }), h.push({ name: "draw_ghost_preview", args: { vertices: [C, T, w], label: "90° Target & Trajectory" } }), h.push({ name: "highlight_control", args: { controlId: "slider-angle", durationMs: 2500 } }), h.push({ name: "set_control_value", args: { controlId: "slider-angle", targetValue: 90, durationMs: 1500 } }), h.push({ name: "unlock_user_input", args: {} }), u = `When rotating $90^\\circ$ counter-clockwise around $(0,0)$, every coordinate $(x, y)$ transforms according to:
$$\\begin{pmatrix} x' \\\\ y' \\end{pmatrix} = \\begin{pmatrix} 0 & -1 \\\\ 1 & 0 \\end{pmatrix} \\begin{pmatrix} x \\\\ y \\end{pmatrix} = \\begin{pmatrix} -y \\\\ x \\end{pmatrix}$$

### Coordinate Mapping:
- **Original Vertex $C$:** $(${m.C[0]}, ${m.C[1]}) \\to C'(${w[0]}, ${w[1]})$
- **Original Vertex $A$:** $(${m.A[0]}, ${m.A[1]}) \\to A'(${C[0]}, ${C[1]})$
- **Original Vertex $B$:** $(${m.B[0]}, ${m.B[1]}) \\to B'(${T[0]}, ${T[1]})$

I have kept the old points highlighted, drawn the circular rotation trajectory arcs, and animated the slider to $90^\\circ$!`;
    } else if (n.includes("180") || n.includes("half turn") || n.includes("opposite")) {
      const w = d(m.C, 180), C = d(m.A, 180), T = d(m.B, 180);
      h.push({ name: "lock_user_input", args: { reason: "Demonstrating 180° Half-Turn Rotation" } }), h.push({ name: "highlight_point", args: { x: w[0], y: w[1], label: `C'(${w[0]}, ${w[1]})`, durationMs: 4e3 } }), h.push({ name: "draw_ghost_preview", args: { vertices: [C, T, w], label: "180° Target" } }), h.push({ name: "highlight_control", args: { controlId: "slider-angle", durationMs: 2500 } }), h.push({ name: "set_control_value", args: { controlId: "slider-angle", targetValue: 180, durationMs: 1600 } }), h.push({ name: "unlock_user_input", args: {} }), u = `A $180^\\circ$ rotation negates both coordinates:
$$(x, y) \\mapsto (-x, -y)$$
Point $C(${m.C[0]}, ${m.C[1]})$ ends up at $C'(${w[0]}, ${w[1]})$. Notice the shape is completely inverted through the origin!`;
    } else if (n.includes("270") || n.includes("-90") || n.includes("three-quarter")) {
      const w = d(m.C, 270), C = d(m.A, 270), T = d(m.B, 270);
      h.push({ name: "lock_user_input", args: { reason: "Demonstrating 270° Rotation" } }), h.push({ name: "highlight_point", args: { x: w[0], y: w[1], label: `C'(${w[0]}, ${w[1]})`, durationMs: 4e3 } }), h.push({ name: "draw_ghost_preview", args: { vertices: [C, T, w], label: "270° Target" } }), h.push({ name: "highlight_control", args: { controlId: "slider-angle", durationMs: 2500 } }), h.push({ name: "set_control_value", args: { controlId: "slider-angle", targetValue: 270, durationMs: 1600 } }), h.push({ name: "unlock_user_input", args: {} }), u = `Rotating $270^\\circ$ counter-clockwise (or $90^\\circ$ clockwise) maps coordinates according to:
$$\\begin{pmatrix} x' \\\\ y' \\end{pmatrix} = \\begin{pmatrix} 0 & 1 \\\\ -1 & 0 \\end{pmatrix} \\begin{pmatrix} x \\\\ y \\end{pmatrix} = \\begin{pmatrix} y \\\\ -x \\end{pmatrix}$$
Point $C(${m.C[0]}, ${m.C[1]})$ rotates to $C'(${w[0]}, ${w[1]}). I have updated the slider to $270^\\circ$!`;
    } else if (n.includes("where") || n.includes("point") || n.includes("destination")) {
      const b = (i == null ? void 0 : i.currentAngleDeg) ?? 0, w = b === 0 ? 90 : (b + 90) % 360, C = d(m.C, w);
      h.push({ name: "lock_user_input", args: { reason: `Locating destination of C(${m.C[0]}, ${m.C[1]})` } }), h.push({ name: "highlight_point", args: { x: m.C[0], y: m.C[1], label: `Start C(${m.C[0]}, ${m.C[1]})`, durationMs: 2e3 } }), h.push({ name: "highlight_point", args: { x: C[0], y: C[1], label: `Target C'(${C[0]}, ${C[1]})`, durationMs: 4e3 } }), h.push({ name: "highlight_control", args: { controlId: "slider-angle", durationMs: 2e3 } }), h.push({ name: "unlock_user_input", args: {} }), u = `If we rotate point $C(${m.C[0]}, ${m.C[1]})$ by $${w}^\\circ$ around the origin, it lands precisely at:
$$C' = (${C[0]}, ${C[1]})$$
I have highlighted the destination coordinate with a pulsing beacon on the grid!`;
    } else n.includes("slider") || n.includes("control") || n.includes("how") ? (h.push({ name: "lock_user_input", args: { reason: "Demonstrating UI Controls" } }), h.push({ name: "highlight_control", args: { controlId: "slider-angle", durationMs: 3e3 } }), h.push({ name: "unlock_user_input", args: {} }), u = "You can control the rotation using the **Rotation Angle Slider** on the right! I have highlighted it with a pulsing neon ring. You can also click on any dot on the grid to place or select new vertices.") : n.includes("reset") || n.includes("0") || n.includes("start") ? (h.push({ name: "lock_user_input", args: { reason: "Resetting Scene" } }), h.push({ name: "clear_highlights", args: {} }), h.push({ name: "set_control_value", args: { controlId: "slider-angle", targetValue: 0, durationMs: 1e3 } }), h.push({ name: "unlock_user_input", args: {} }), u = "I have reset the angle slider to $0^\\circ$ and cleared all active highlights. The triangle is back in its original position.") : (h.push({ name: "lock_user_input", args: { reason: "Pedagogical Assistant Overview" } }), h.push({ name: "highlight_control", args: { controlId: "slider-angle", durationMs: 2500 } }), h.push({ name: "highlight_point", args: { x: m.C[0], y: m.C[1], label: "Vertex C", durationMs: 3e3 } }), h.push({ name: "unlock_user_input", args: {} }), u = `I am your **AI Math Co-Pilot**! I have full control over this visual scene:
- Ask me to **"rotate by 90 degrees"** or **"rotate by 180 degrees"**.
- Ask me **"where will point (2, 4) rotate to?"**.
- Ask me to **"highlight the slider"** or **"reset"**.
- Or open **⚙️ AI Settings** to connect Gemini, a reverse proxy, or local Ollama!`);
    return {
      text: u,
      toolCalls: h,
      providerId: this.id,
      latencyMs: Math.round(performance.now() - s)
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
class oo {
  constructor() {
    y(this, "id", "gemini-official");
    y(this, "displayName", "⚡ Google Gemini (Official API)");
    y(this, "description", "Official Google AI Studio API key with native Gemini 1.5/2.0 Flash Function Calling");
  }
  async generate(e, t, i, a) {
    var $, P, z, B;
    const s = performance.now(), n = ($ = a.apiKey) == null ? void 0 : $.trim();
    if (!n)
      throw new Error("Official Gemini API key is missing. Please enter your API key in AI Settings.");
    const h = `https://generativelanguage.googleapis.com/v1beta/models/${((P = a.modelName) == null ? void 0 : P.trim()) || "gemini-1.5-flash"}:generateContent?key=${n}`, u = yr(
      a.systemPrompt,
      a.customInstructions,
      i,
      !1
    ), m = [], f = t.slice(-6);
    for (const N of f)
      m.push({
        role: N.role === "user" ? "user" : "model",
        parts: [{ text: N.content }]
      });
    m.push({
      role: "user",
      parts: [{ text: e }]
    });
    const v = await fetch(h, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: u }]
        },
        contents: m,
        tools: [
          {
            functionDeclarations: p0
          }
        ]
      })
    }), x = Math.round(performance.now() - s);
    if (!v.ok) {
      const N = await v.text();
      throw new Error(`Gemini API error (${v.status}): ${N}`);
    }
    const b = await v.json(), w = (z = b.candidates) == null ? void 0 : z[0], C = ((B = w == null ? void 0 : w.content) == null ? void 0 : B.parts) || [];
    let T = "";
    const A = [];
    for (const N of C)
      N.text && (T += N.text), N.functionCall && A.push({
        name: N.functionCall.name,
        args: N.functionCall.args || {}
      });
    return {
      text: T,
      toolCalls: A,
      providerId: this.id,
      latencyMs: x,
      usage: b.usageMetadata ? {
        promptTokens: b.usageMetadata.promptTokenCount,
        completionTokens: b.usageMetadata.candidatesTokenCount,
        totalTokens: b.usageMetadata.totalTokenCount
      } : void 0
    };
  }
  async testConnection(e) {
    var n, o;
    const t = performance.now(), i = (n = e.apiKey) == null ? void 0 : n.trim();
    if (!i)
      return { success: !1, latencyMs: 0, message: "API key is empty." };
    const a = ((o = e.modelName) == null ? void 0 : o.trim()) || "gemini-1.5-flash", s = `https://generativelanguage.googleapis.com/v1beta/models/${a}:generateContent?key=${i}`;
    try {
      const h = await fetch(s, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: "Ping test. Reply with: OK" }] }]
        })
      }), u = Math.round(performance.now() - t);
      if (!h.ok) {
        const m = await h.text();
        return { success: !1, latencyMs: u, message: `API returned HTTP ${h.status}: ${m}` };
      }
      return {
        success: !0,
        latencyMs: u,
        message: `Successfully connected to Gemini API (${a})!`,
        modelUsed: a
      };
    } catch (h) {
      return {
        success: !1,
        latencyMs: Math.round(performance.now() - t),
        message: `Network error: ${h.message}`
      };
    }
  }
}
class lo {
  constructor() {
    y(this, "id", "gemini-proxy");
    y(this, "displayName", "🔄 Gemini Reverse Proxy (HanaokaYuzu / Local Web Proxy)");
    y(this, "description", "Free testing via HanaokaYuzu/Gemini-API or local Python FastAPI reverse proxy server");
  }
  async generate(e, t, i, a) {
    var $, P, z, B, N, F, H, Q, G, Z, U, le, ce;
    const s = performance.now(), n = ((($ = a.baseUrl) == null ? void 0 : $.trim()) || "http://localhost:5000").replace(/\/+$/, ""), o = ((P = a.modelName) == null ? void 0 : P.trim()) || "gemini-2.0-flash", h = yr(
      a.systemPrompt,
      a.customInstructions,
      i,
      !0
      // Include JSON markdown action format for web wrappers
    ), u = {
      "Content-Type": "application/json",
      ...a.customHeaders || {}
    };
    (z = a.cookies) != null && z.trim() && (u.Cookie = a.cookies.trim(), u["X-Gemini-Cookies"] = a.cookies.trim()), (B = a.apiKey) != null && B.trim() && (u.Authorization = `Bearer ${a.apiKey.trim()}`);
    const m = {
      model: o,
      messages: [
        { role: "system", content: h },
        ...t.slice(-6).map((j) => ({
          role: j.role === "model" ? "assistant" : j.role,
          content: j.content
        })),
        { role: "user", content: e }
      ],
      tools: ma(p0),
      temperature: 0.2
    };
    let f = null;
    const d = [
      `${n}/v1/chat/completions`,
      `${n}/chat/completions`,
      `${n}/api/chat`,
      `${n}/generate`
    ];
    let v = null;
    for (const j of d)
      try {
        const _ = await fetch(j, {
          method: "POST",
          headers: u,
          body: JSON.stringify(m)
        });
        if (_.ok) {
          f = await _.json();
          break;
        } else if (_.status !== 404) {
          const V = await _.text();
          throw new Error(`Proxy error (${_.status}): ${V}`);
        }
      } catch (_) {
        if (v = _, _.message && !_.message.includes("Failed to fetch") && !_.message.includes("404"))
          throw _;
      }
    if (!f)
      throw new Error(
        `Unable to reach Gemini Proxy at ${n}. Tried: ${d.join(", ")}. Ensure your HanaokaYuzu proxy server is running (e.g. python scripts/gemini_web_proxy.py). ${v ? `Error: ${v.message}` : ""}`
      );
    const x = Math.round(performance.now() - s);
    let b = "";
    const w = [], C = (N = f.choices) == null ? void 0 : N[0];
    if (C) {
      const j = C.message || {};
      if (b = j.content || "", Array.isArray(j.tool_calls))
        for (const _ of j.tool_calls)
          try {
            const V = typeof ((F = _.function) == null ? void 0 : F.arguments) == "string" ? JSON.parse(_.function.arguments) : ((H = _.function) == null ? void 0 : H.arguments) || {};
            w.push({ name: _.function.name, args: V });
          } catch {
          }
    } else if ((f.text || f.response || f.content) && (b = f.text || f.response || f.content || "", Array.isArray(f.actions)))
      for (const j of f.actions)
        (j.tool || j.name) && w.push({ name: j.tool || j.name, args: j.args || j.parameters || {} });
    const { cleanText: T, toolCalls: A } = fa(b);
    if (w.push(...A), w.length === 0) {
      const j = e.toLowerCase(), _ = e.match(/\(?\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*\)?/);
      if (j.includes("vector") || j.includes("arrow")) {
        const V = _ ? parseFloat(_[1]) : ((Z = (G = (Q = i == null ? void 0 : i.shapes) == null ? void 0 : Q.triangle) == null ? void 0 : G.C) == null ? void 0 : Z[0]) ?? 2, ue = _ ? parseFloat(_[2]) : ((ce = (le = (U = i == null ? void 0 : i.shapes) == null ? void 0 : U.triangle) == null ? void 0 : le.C) == null ? void 0 : ce[1]) ?? 4;
        w.push({ name: "lock_user_input", args: { reason: "Demonstrating 2D Vector & Components" } }), w.push({ name: "clear_highlights", args: {} }), w.push({
          name: "draw_vector",
          args: {
            startX: 0,
            startY: 0,
            endX: V,
            endY: ue,
            label: `\\vec{v} = (${V}, ${ue})`,
            showComponents: !0,
            durationMs: 7e3
          }
        }), w.push({ name: "highlight_point", args: { x: V, y: ue, label: `Point (${V}, ${ue})`, durationMs: 6e3 } }), w.push({ name: "unlock_user_input", args: {} });
      } else if (_ && (j.includes("where") || j.includes("locate") || j.includes("find") || j.includes("show") || j.includes("point"))) {
        const V = parseFloat(_[1]), ue = parseFloat(_[2]);
        w.push({ name: "locate_coordinate", args: { x: V, y: ue, label: `(${V}, ${ue})`, durationMs: 5e3 } });
      }
    }
    return {
      text: T || b,
      toolCalls: w,
      providerId: this.id,
      latencyMs: x
    };
  }
  async testConnection(e) {
    var a, s, n;
    const t = performance.now(), i = (((a = e.baseUrl) == null ? void 0 : a.trim()) || "http://localhost:5000").replace(/\/+$/, "");
    try {
      let o = !1;
      try {
        (await fetch(`${i}/health`, { method: "GET" })).ok && (o = !0);
      } catch {
      }
      if (!o)
        try {
          (await fetch(i, { method: "GET" })).ok && (o = !0);
        } catch {
        }
      const h = {
        "Content-Type": "application/json",
        ...e.customHeaders || {}
      };
      (s = e.cookies) != null && s.trim() && (h.Cookie = e.cookies.trim(), h["X-Gemini-Cookies"] = e.cookies.trim()), (n = e.apiKey) != null && n.trim() && (h.Authorization = `Bearer ${e.apiKey.trim()}`);
      const u = await fetch(`${i}/v1/chat/completions`, {
        method: "POST",
        headers: h,
        body: JSON.stringify({
          model: e.modelName || "gemini-2.0-flash",
          messages: [{ role: "user", content: "ping" }],
          max_tokens: 5
        })
      }), m = Math.round(performance.now() - t);
      if (u.ok)
        return {
          success: !0,
          latencyMs: m,
          message: `Connected to Gemini Proxy at ${i}!`,
          modelUsed: e.modelName || "gemini-2.0-flash"
        };
      if (o)
        return {
          success: !0,
          latencyMs: m,
          message: `Proxy server is online at ${i} (Health check OK).`
        };
      const f = await u.text();
      return {
        success: !1,
        latencyMs: m,
        message: `Proxy at ${i} returned HTTP ${u.status}: ${f.slice(0, 120)}`
      };
    } catch (o) {
      return {
        success: !1,
        latencyMs: Math.round(performance.now() - t),
        message: `Could not connect to proxy at ${i}: ${o.message}`
      };
    }
  }
}
class ho {
  constructor() {
    y(this, "id", "openai-compatible");
    y(this, "displayName", "🦙 OpenAI-Compatible (Ollama / LM Studio / Groq / DeepSeek)");
    y(this, "description", "Connects to any OpenAI-compatible endpoint (Local Ollama, LM Studio, or cloud providers)");
  }
  async generate(e, t, i, a) {
    var z, B, N, F, H, Q;
    const s = performance.now(), n = (((z = a.baseUrl) == null ? void 0 : z.trim()) || "http://localhost:11434").replace(/\/+$/, ""), o = ((B = a.modelName) == null ? void 0 : B.trim()) || "llama3.2", h = yr(
      a.systemPrompt,
      a.customInstructions,
      i,
      !0
      // also include action format instructions for local models
    ), u = {
      "Content-Type": "application/json",
      ...a.customHeaders || {}
    };
    (N = a.apiKey) != null && N.trim() && (u.Authorization = `Bearer ${a.apiKey.trim()}`);
    const m = [
      { role: "system", content: h },
      ...t.slice(-6).map((G) => ({
        role: G.role === "model" ? "assistant" : G.role,
        content: G.content
      })),
      { role: "user", content: e }
    ], f = n.endsWith("/v1") ? `${n}/chat/completions` : `${n}/v1/chat/completions`, d = {
      model: o,
      messages: m,
      temperature: 0.2
    };
    try {
      d.tools = ma(p0);
    } catch {
    }
    const v = await fetch(f, {
      method: "POST",
      headers: u,
      body: JSON.stringify(d)
    }), x = Math.round(performance.now() - s);
    if (!v.ok) {
      const G = await v.text();
      throw new Error(`OpenAI-compatible server error (${v.status}): ${G}`);
    }
    const b = await v.json(), w = (F = b.choices) == null ? void 0 : F[0], C = (w == null ? void 0 : w.message) || {};
    let T = C.content || "";
    const A = [];
    if (Array.isArray(C.tool_calls))
      for (const G of C.tool_calls)
        try {
          const Z = typeof ((H = G.function) == null ? void 0 : H.arguments) == "string" ? JSON.parse(G.function.arguments) : ((Q = G.function) == null ? void 0 : Q.arguments) || {};
          A.push({ name: G.function.name, args: Z });
        } catch {
        }
    const { cleanText: $, toolCalls: P } = fa(T);
    return A.push(...P), {
      text: $ || T,
      toolCalls: A,
      providerId: this.id,
      latencyMs: x,
      usage: b.usage ? {
        promptTokens: b.usage.prompt_tokens,
        completionTokens: b.usage.completion_tokens,
        totalTokens: b.usage.total_tokens
      } : void 0
    };
  }
  async testConnection(e) {
    var o, h, u;
    const t = performance.now(), i = (((o = e.baseUrl) == null ? void 0 : o.trim()) || "http://localhost:11434").replace(/\/+$/, ""), a = ((h = e.modelName) == null ? void 0 : h.trim()) || "llama3.2", s = i.endsWith("/v1") ? `${i}/chat/completions` : `${i}/v1/chat/completions`, n = {
      "Content-Type": "application/json",
      ...e.customHeaders || {}
    };
    (u = e.apiKey) != null && u.trim() && (n.Authorization = `Bearer ${e.apiKey.trim()}`);
    try {
      const m = await fetch(s, {
        method: "POST",
        headers: n,
        body: JSON.stringify({
          model: a,
          messages: [{ role: "user", content: "ping" }],
          max_tokens: 5
        })
      }), f = Math.round(performance.now() - t);
      if (m.ok)
        return {
          success: !0,
          latencyMs: f,
          message: `Connected to ${i} (${a})!`,
          modelUsed: a
        };
      const d = await m.text();
      return {
        success: !1,
        latencyMs: f,
        message: `Endpoint returned HTTP ${m.status}: ${d.slice(0, 120)}`
      };
    } catch (m) {
      return {
        success: !1,
        latencyMs: Math.round(performance.now() - t),
        message: `Connection failed: ${m.message}`
      };
    }
  }
}
const gi = "learnit_ai_provider_config";
class co {
  constructor(e) {
    y(this, "providers", /* @__PURE__ */ new Map());
    y(this, "config");
    y(this, "rateLimiter");
    y(this, "history", []);
    this.registerProvider(new no()), this.registerProvider(new oo()), this.registerProvider(new lo()), this.registerProvider(new ho());
    const t = this.loadPersistedConfig();
    this.config = {
      providerId: "gemini-proxy",
      baseUrl: "http://localhost:5000",
      apiKey: "",
      cookies: "__Secure-1PSID=g.a000CQkgzDvmPz0aw0zFpmK0I2LQK_fGrFo7HH-UmaaY1Z5Tqr7cRLvwSFmqfR_u_UAnfAePIAACgYKAcESARMSFQHGX2Mi6KQGaIidTidXTVV7CzGdQxoVAUF8yKpB3E9VwGF5SFeXWD9n4lVK0076; __Secure-1PSIDTS=sidts-CjYBXMw41c_ln6cyId_YD_fKHAP7fneviY_GbBje-Zy00NrJtlSySlh8KHOoPompWWt6KRjxkZgQAA",
      modelName: "gemini-2.0-flash",
      systemPrompt: pa,
      customInstructions: "",
      rateLimit: {
        maxRequestsPerMinute: 15,
        minCooldownMs: 1500,
        enabled: !0
      },
      ...t,
      ...e
    }, this.rateLimiter = new ao(this.config.rateLimit);
  }
  registerProvider(e) {
    this.providers.set(e.id, e);
  }
  getProvider(e) {
    return this.providers.get(e);
  }
  getActiveProvider() {
    const e = this.providers.get(this.config.providerId);
    return e || this.providers.get("offline");
  }
  getAllProviders() {
    return Array.from(this.providers.values());
  }
  setProvider(e) {
    if (!this.providers.has(e))
      throw new Error(`Unknown AI Provider: ${e}`);
    this.config.providerId = e, this.persistConfig();
  }
  updateConfig(e) {
    this.config = {
      ...this.config,
      ...e
    }, e.rateLimit && this.rateLimiter.updateConfig(e.rateLimit), this.persistConfig();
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
  async generate(e, t) {
    const i = this.getActiveProvider(), a = this.rateLimiter.checkLimit();
    if (!a.allowed)
      throw new Error(a.reason || "Rate limit exceeded. Please wait a moment.");
    this.rateLimiter.recordRequest();
    try {
      const s = await i.generate(
        e,
        this.history,
        t,
        this.config
      ), n = s.text.toLowerCase().trim();
      if ((n.includes("encountered an error doing what you asked") || n.includes("having a hard time fulfilling your request") || n.includes("sorry, something went wrong")) && i.id !== "offline")
        throw new Error("Gemini Web API returned a temporary service error");
      return this.history.push({ role: "user", content: e }), this.history.push({ role: "model", content: s.text }), this.history.length > 10 && (this.history = this.history.slice(-10)), s;
    } catch (s) {
      if (i.id !== "offline") {
        console.warn(`[AIProviderManager] ${i.displayName} failed: ${s.message}. Falling back to Offline Planner.`);
        const o = await this.providers.get("offline").generate(e, this.history, t, this.config);
        return o.text = `*(⚠️ ${i.displayName} error: ${s.message}. Executed via Offline Planner)*

` + o.text, o;
      }
      throw s;
    }
  }
  /**
   * Tests the connection to the active provider.
   */
  async testConnection(e) {
    const t = e ? this.providers.get(e) : this.getActiveProvider();
    return t ? t.testConnection(this.config) : { success: !1, latencyMs: 0, message: "Provider not found." };
  }
  persistConfig() {
    if (typeof localStorage < "u")
      try {
        localStorage.setItem(gi, JSON.stringify(this.config));
      } catch (e) {
        console.warn("Failed to save AI config to localStorage:", e);
      }
  }
  loadPersistedConfig() {
    if (typeof localStorage < "u")
      try {
        const e = localStorage.getItem(gi);
        if (e)
          return JSON.parse(e);
      } catch (e) {
        console.warn("Failed to load AI config from localStorage:", e);
      }
    return {};
  }
}
class wo {
  constructor(e) {
    y(this, "scene");
    y(this, "coordinatePlane");
    y(this, "apiKey");
    y(this, "modelName");
    y(this, "providerManager");
    y(this, "isUserInputLocked", !1);
    y(this, "lockReason", "");
    y(this, "highlightLayer");
    y(this, "activeBeaconTimers", []);
    y(this, "activeLatexIds", /* @__PURE__ */ new Set());
    y(this, "options");
    this.options = e, this.scene = e.scene, this.coordinatePlane = e.coordinatePlane, this.apiKey = e.apiKey ?? (typeof localStorage < "u" && localStorage.getItem("learnit_gemini_api_key") || ""), this.modelName = e.modelName ?? "gemini-1.5-flash", this.providerManager = e.providerManager ?? new co({
      apiKey: this.apiKey,
      modelName: this.modelName,
      providerId: "gemini-proxy"
    }), this.highlightLayer = new J("AIHighlightLayer"), this.scene.scene.root.addChild(this.highlightLayer);
  }
  getProviderManager() {
    return this.providerManager;
  }
  setProvider(e) {
    this.providerManager.setProvider(e);
  }
  setApiKey(e) {
    this.apiKey = e.trim(), this.providerManager.updateConfig({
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
  lockUserInput(e = "AI is demonstrating... User input paused") {
    this.isUserInputLocked = !0, this.lockReason = e, this.options.onLockStateChange && this.options.onLockStateChange(!0, e);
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
  highlightPoint(e, t, i, a = 3500) {
    var m;
    const [s, n] = this.coordinatePlane.coordsToPoint(e, t), o = new J(`Beacon_${e}_${t}_${Date.now()}`);
    o.transform.setPosition(s, n), o.addPrimitive(
      new Ie({
        radius: 6,
        fill: "#38bdf8",
        stroke: "#ffffff",
        strokeWidth: 2
      })
    ), o.addPrimitive(
      new Ie({
        radius: 18,
        fill: "rgba(56, 189, 248, 0.25)",
        stroke: "#38bdf8",
        strokeWidth: 2
      })
    ), this.highlightLayer.addChild(o);
    let h = null;
    i && (h = this.scene.latex(i, {
      fontSize: 13,
      color: "#38bdf8",
      background: "rgba(15, 23, 42, 0.95)",
      border: "1px solid #38bdf8",
      padding: 5,
      borderRadius: 6
    }).at(s, n - 28), (m = h == null ? void 0 : h.entity) != null && m.id && this.activeLatexIds.add(h.entity.id));
    const u = window.setTimeout(() => {
      var d;
      const f = this.highlightLayer.children.indexOf(o);
      f !== -1 && this.highlightLayer.children.splice(f, 1), (d = h == null ? void 0 : h.entity) != null && d.id && (this.scene.removeLatex(h.entity.id), this.activeLatexIds.delete(h.entity.id));
    }, a);
    this.activeBeaconTimers.push(u);
  }
  /**
   * Locates any coordinate (x, y) on the grid.
   * If non-integer (decimal), highlights surrounding integer lattice dots and renders bounding guide box.
   */
  locateCoordinate(e, t, i, a = 4500) {
    const s = !Number.isInteger(e), n = !Number.isInteger(t);
    if (s || n) {
      const h = Math.floor(e), u = Math.ceil(e), m = Math.floor(t), f = Math.ceil(t);
      if ([
        [h, m],
        [u, m],
        [h, f],
        [u, f]
      ].filter(
        (x, b, w) => b === w.findIndex((C) => C[0] === x[0] && C[1] === x[1])
      ).forEach(([x, b]) => {
        this.highlightPoint(x, b, `(${x}, ${b})`, a);
      }), this.options.onDrawGhostPreview) {
        const x = m === f ? [[h, m - 0.4], [u, m - 0.4], [u, m + 0.4], [h, m + 0.4]] : [[h, m], [u, m], [u, f], [h, f]];
        this.options.onDrawGhostPreview(x, `Lattice Cell [${h}..${u}]`);
      }
    }
    const o = i || `(${e}, ${t})`;
    this.highlightPoint(e, t, o, a);
  }
  /**
   * Highlights a UI control on the screen with a pulsing neon border.
   */
  highlightControl(e, t = 2500) {
    if (this.options.onHighlightControl) {
      this.options.onHighlightControl(e, t);
      return;
    }
    const i = document.getElementById(e);
    i && (i.classList.add("ai-spotlight-highlight"), window.setTimeout(() => {
      i.classList.remove("ai-spotlight-highlight");
    }, t));
  }
  /**
   * Programmatically moves a UI slider with smooth tweening.
   */
  async setControlValue(e, t, i = 1200) {
    if (this.options.onSetControlValue) {
      await this.options.onSetControlValue(e, t, i);
      return;
    }
    const a = document.getElementById(e);
    if (!a) return;
    const s = parseFloat(a.value) || 0, n = performance.now();
    return new Promise((o) => {
      const h = (u) => {
        const m = Math.min(1, (u - n) / i), f = 1 - Math.pow(1 - m, 3), d = s + (t - s) * f;
        a.value = d.toFixed(2), a.dispatchEvent(new Event("input", { bubbles: !0 })), m < 1 ? requestAnimationFrame(h) : o();
      };
      requestAnimationFrame(h);
    });
  }
  /**
   * Draws a 2D vector arrow from (startX, startY) to (endX, endY) with arrowhead,
   * component projection legs (dx, dy), and a floating KaTeX magnitude/angle badge.
   */
  drawVector(e, t, i = 0, a = 0, s, n = "#38bdf8", o = !0, h = 6e3) {
    var G;
    this.options.onDrawVector && this.options.onDrawVector(i, a, e, t, s, n, o, h);
    const [u, m] = this.coordinatePlane.coordsToPoint(i, a), [f, d] = this.coordinatePlane.coordsToPoint(e, t), v = new J(`Vector_${Date.now()}`), x = new vt({
      start: [u, m],
      end: [f, d],
      color: n,
      width: 3.5,
      headLength: 16
    });
    v.addPrimitive(x);
    const b = new Ie({
      radius: 4.5,
      fill: n,
      stroke: "#ffffff",
      strokeWidth: 1.5
    }), w = new J("Tail");
    w.transform.setPosition(u, m), w.addPrimitive(b), v.addChild(w);
    const C = new Ie({
      radius: 7,
      fill: "rgba(56, 189, 248, 0.4)",
      stroke: n,
      strokeWidth: 2
    }), T = new J("Tip");
    T.transform.setPosition(f, d), T.addPrimitive(C), v.addChild(T), o && (i !== e || a !== t) && (v.addPrimitive(
      new ge({
        start: [u, m],
        end: [f, m],
        color: "rgba(56, 189, 248, 0.65)",
        width: 2,
        dash: [4, 4]
      })
    ), v.addPrimitive(
      new ge({
        start: [f, m],
        end: [f, d],
        color: "rgba(16, 185, 129, 0.65)",
        width: 2,
        dash: [4, 4]
      })
    )), this.highlightLayer.addChild(v);
    const A = Math.round((e - i) * 100) / 100, $ = Math.round((t - a) * 100) / 100, P = Math.round(Math.hypot(A, $) * 100) / 100;
    let z = Math.round(Math.atan2($, A) * (180 / Math.PI));
    z < 0 && (z += 360);
    const B = s ?? `\\vec{v} = \\begin{pmatrix} ${A} \\\\ ${$} \\end{pmatrix},\\; |\\vec{v}| \\approx ${P},\\; \\theta = ${z}^\\circ`, N = (u + f) / 2, F = (m + d) / 2, H = this.scene.latex(B, {
      fontSize: 13,
      color: n,
      background: "rgba(15, 23, 42, 0.95)",
      border: `1px solid ${n}`,
      padding: 6,
      borderRadius: 6
    }).at(N, F - 32);
    (G = H == null ? void 0 : H.entity) != null && G.id && this.activeLatexIds.add(H.entity.id);
    const Q = window.setTimeout(() => {
      var U;
      const Z = this.highlightLayer.children.indexOf(v);
      Z !== -1 && this.highlightLayer.children.splice(Z, 1), (U = H == null ? void 0 : H.entity) != null && U.id && (this.scene.removeLatex(H.entity.id), this.activeLatexIds.delete(H.entity.id));
    }, h);
    this.activeBeaconTimers.push(Q);
  }
  /**
   * Clears all active beacons and highlights.
   */
  clearHighlights() {
    this.highlightLayer.children.length = 0, this.highlightLayer.primitives.length = 0;
    for (const e of this.activeBeaconTimers)
      clearTimeout(e);
    this.activeBeaconTimers = [];
    for (const e of this.activeLatexIds)
      this.scene.removeLatex(e);
    this.activeLatexIds.clear(), this.options.onClearGhost && this.options.onClearGhost();
  }
  /**
   * Executes a sequence of tool calls dispatched by the AI model.
   */
  async executeToolCalls(e) {
    for (const t of e) {
      switch (t.name) {
        case "lock_user_input":
          this.lockUserInput(t.args.reason);
          break;
        case "unlock_user_input":
          this.unlockUserInput();
          break;
        case "highlight_point":
          this.highlightPoint(t.args.x, t.args.y, t.args.label, t.args.durationMs);
          break;
        case "locate_coordinate":
          this.locateCoordinate(t.args.x, t.args.y, t.args.label, t.args.durationMs);
          break;
        case "draw_vector":
          this.drawVector(
            Number(t.args.endX),
            Number(t.args.endY),
            Number(t.args.startX) || 0,
            Number(t.args.startY) || 0,
            t.args.label,
            t.args.color || "#38bdf8",
            t.args.showComponents !== !1,
            Number(t.args.durationMs) || 6e3
          );
          break;
        case "highlight_control":
          this.highlightControl(t.args.controlId, t.args.durationMs);
          break;
        case "set_control_value":
          await this.setControlValue(t.args.controlId, t.args.targetValue, t.args.durationMs);
          break;
        case "rotate_shape":
          this.options.onRotateShape && await this.options.onRotateShape(
            t.args.angleDeg,
            t.args.center ?? [0, 0],
            t.args.durationMs ?? 1500
          );
          break;
        case "draw_ghost_preview":
          this.options.onDrawGhostPreview && this.options.onDrawGhostPreview(t.args.vertices, t.args.label);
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
  async processUserMessage(e) {
    const t = this.options.getState ? this.options.getState() : null;
    return this.providerManager.generate(e, t);
  }
  /**
   * Built-in intelligent symbolic planner that operates without needing an API key.
   * Handles angle rotations, point queries, slider highlights, and resets.
   */
  fallbackPedagogicalPlanner(e, t) {
    var u;
    const i = e.toLowerCase().trim(), a = [];
    let s = "";
    const n = ((u = t == null ? void 0 : t.shapes) == null ? void 0 : u.triangle) ?? { A: [1, 1], B: [4, 1], C: [2, 4] }, o = (t == null ? void 0 : t.rotationCenter) ?? [0, 0], h = (m, f) => {
      const d = f * Math.PI / 180, v = Math.cos(d), x = Math.sin(d), b = m[0] - o[0], w = m[1] - o[1], C = b * v - w * x, T = b * x + w * v;
      return [Math.round((o[0] + C) * 100) / 100, Math.round((o[1] + T) * 100) / 100];
    };
    if (i.includes("90") || i.includes("perpendicular") || i.includes("right angle")) {
      const f = h(n.C, 90), d = h(n.A, 90), v = h(n.B, 90);
      a.push({ name: "lock_user_input", args: { reason: "Demonstrating 90° Counter-Clockwise Rotation" } }), a.push({ name: "highlight_point", args: { x: f[0], y: f[1], label: `C'(${f[0]}, ${f[1]})`, durationMs: 4e3 } }), a.push({ name: "draw_ghost_preview", args: { vertices: [d, v, f], label: "90° Target" } }), a.push({ name: "highlight_control", args: { controlId: "slider-angle", durationMs: 2500 } }), a.push({ name: "set_control_value", args: { controlId: "slider-angle", targetValue: 90, durationMs: 1500 } }), a.push({ name: "unlock_user_input", args: {} }), s = `When rotating $90^\\circ$ counter-clockwise around $(0,0)$, every coordinate $(x, y)$ transforms according to:
$$\\begin{pmatrix} x' \\\\ y' \\end{pmatrix} = \\begin{pmatrix} 0 & -1 \\\\ 1 & 0 \\end{pmatrix} \\begin{pmatrix} x \\\\ y \\end{pmatrix} = \\begin{pmatrix} -y \\\\ x \\end{pmatrix}$$

Watch how point $C(${n.C[0]}, ${n.C[1]})$ rotates to $C'(${f[0]}, ${f[1]})$! I've highlighted the target point and animated the rotation slider for you.`;
    } else if (i.includes("180") || i.includes("half turn") || i.includes("opposite")) {
      const f = h(n.C, 180), d = h(n.A, 180), v = h(n.B, 180);
      a.push({ name: "lock_user_input", args: { reason: "Demonstrating 180° Half-Turn Rotation" } }), a.push({ name: "highlight_point", args: { x: f[0], y: f[1], label: `C'(${f[0]}, ${f[1]})`, durationMs: 4e3 } }), a.push({ name: "draw_ghost_preview", args: { vertices: [d, v, f], label: "180° Target" } }), a.push({ name: "highlight_control", args: { controlId: "slider-angle", durationMs: 2500 } }), a.push({ name: "set_control_value", args: { controlId: "slider-angle", targetValue: 180, durationMs: 1600 } }), a.push({ name: "unlock_user_input", args: {} }), s = `A $180^\\circ$ rotation negates both coordinates:
$$(x, y) \\mapsto (-x, -y)$$
Point $C(${n.C[0]}, ${n.C[1]})$ ends up at $C'(${f[0]}, ${f[1]})$. Notice the shape is completely inverted through the origin!`;
    } else if (i.includes("where") || i.includes("point") || i.includes("destination")) {
      const m = (t == null ? void 0 : t.currentAngleDeg) ?? 0, f = m === 0 ? 90 : (m + 90) % 360, d = h(n.C, f);
      a.push({ name: "lock_user_input", args: { reason: `Locating destination of C(${n.C[0]}, ${n.C[1]})` } }), a.push({ name: "highlight_point", args: { x: n.C[0], y: n.C[1], label: `Start C(${n.C[0]}, ${n.C[1]})`, durationMs: 2e3 } }), a.push({ name: "highlight_point", args: { x: d[0], y: d[1], label: `Target C'(${d[0]}, ${d[1]})`, durationMs: 4e3 } }), a.push({ name: "highlight_control", args: { controlId: "slider-angle", durationMs: 2e3 } }), a.push({ name: "unlock_user_input", args: {} }), s = `If we rotate point $C(${n.C[0]}, ${n.C[1]})$ by $${f}^\\circ$ around the origin, it lands precisely at:
$$C' = (${d[0]}, ${d[1]})$$
I have highlighted the destination coordinate with a pulsing beacon on the grid!`;
    } else i.includes("slider") || i.includes("control") || i.includes("how") ? (a.push({ name: "lock_user_input", args: { reason: "Demonstrating UI Controls" } }), a.push({ name: "highlight_control", args: { controlId: "slider-angle", durationMs: 3e3 } }), a.push({ name: "unlock_user_input", args: {} }), s = "You can control the rotation using the **Rotation Angle Slider** on the right! I have highlighted it with a pulsing neon ring. You can also click on any dot on the grid to place or select new vertices.") : i.includes("reset") || i.includes("0") || i.includes("start") ? (a.push({ name: "lock_user_input", args: { reason: "Resetting Scene" } }), a.push({ name: "clear_highlights", args: {} }), a.push({ name: "set_control_value", args: { controlId: "slider-angle", targetValue: 0, durationMs: 1e3 } }), a.push({ name: "unlock_user_input", args: {} }), s = "I have reset the angle slider to $0^\\circ$ and cleared all active highlights. The triangle is back in its original position.") : (a.push({ name: "lock_user_input", args: { reason: "Pedagogical Assistant Overview" } }), a.push({ name: "highlight_control", args: { controlId: "slider-angle", durationMs: 2500 } }), a.push({ name: "highlight_point", args: { x: n.C[0], y: n.C[1], label: "Vertex C", durationMs: 3e3 } }), a.push({ name: "unlock_user_input", args: {} }), s = `I am your **AI Math Co-Pilot**! I have full control over this visual scene:
- Ask me to **"rotate by 90 degrees"** or **"rotate by 180 degrees"**.
- Ask me **"where will point (2, 4) rotate to?"**.
- Ask me to **"highlight the slider"** or **"reset"**.
- Or click the **🔑 API Key** button to connect your Gemini API key for open-ended questions!`);
    return { text: s, toolCalls: a };
  }
}
class uo {
  constructor(e, t, i = {}) {
    y(this, "container");
    y(this, "course");
    y(this, "currentStepIndex", 0);
    y(this, "options");
    y(this, "engine", null);
    y(this, "canvas", null);
    y(this, "parsedScene", null);
    y(this, "currentSceneUrl", null);
    y(this, "controlValues", {});
    y(this, "checkpointSolved", {});
    // DOM references
    y(this, "rootEl", null);
    y(this, "viewportEl", null);
    y(this, "lessonPanelEl", null);
    y(this, "titleEl", null);
    y(this, "contentEl", null);
    y(this, "controlsContainerEl", null);
    y(this, "checkpointContainerEl", null);
    y(this, "stepIndicatorEl", null);
    y(this, "btnPrev", null);
    y(this, "btnNext", null);
    y(this, "progressDotsContainer", null);
    const a = typeof e == "string" ? document.querySelector(e) : e;
    if (!a)
      throw new Error(`[CourseRunner] Target container not found: ${e}`);
    this.container = a, this.options = {
      layout: "split",
      showNavigation: !0,
      showControls: !0,
      enableKeyboard: !0,
      ...i
    }, typeof t == "string" ? (this.course = { id: "loading", title: "Loading course...", steps: [] }, this.loadCourseFromUrl(t)) : (this.course = t, this.init());
  }
  async loadCourseFromUrl(e) {
    try {
      const t = await fetch(e);
      if (!t.ok) throw new Error(`HTTP ${t.status} loading ${e}`);
      this.course = await t.json(), this.init();
    } catch (t) {
      console.error("[CourseRunner] Failed to fetch course JSON:", t), this.container && (this.container.innerHTML = `<div style="padding:20px; color:#ef4444;">Failed to load course: ${t.message}</div>`);
    }
  }
  init() {
    this.buildUI(), this.bindKeyboard(), this.goToStep(0);
  }
  buildUI() {
    this.container.innerHTML = "";
    const e = this.course.theme || {}, t = e.accentColor || "#38bdf8", i = e.background || "#080c14", a = e.surfaceColor || "rgba(15, 23, 42, 0.95)", s = e.textColor || "#f1f5f9", n = e.borderColor || "#1e293b", o = document.createElement("div");
    o.className = "learnit-course-root", o.style.cssText = `
      display: flex;
      flex-direction: column;
      width: 100%;
      height: 100%;
      min-height: 480px;
      background: ${i};
      color: ${s};
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      overflow: hidden;
      position: relative;
      box-sizing: border-box;
    `, this.rootEl = o;
    const h = document.createElement("div");
    h.className = "learnit-course-header", h.style.cssText = `
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 18px;
      background: ${a};
      border-bottom: 1px solid ${n};
      z-index: 10;
    `, h.innerHTML = `
      <div style="display:flex; align-items:center; gap:10px;">
        <span style="display:inline-flex; width:8px; height:8px; border-radius:50%; background:${t};"></span>
        <h2 style="margin:0; font-size:0.95rem; font-weight:700; color:${t};">${this.escapeHtml(this.course.title)}</h2>
        ${this.course.author ? `<span style="font-size:0.75rem; color:#64748b; font-weight:500;">by ${this.escapeHtml(this.course.author)}</span>` : ""}
      </div>
      <div class="learnit-progress-dots" style="display:flex; align-items:center; gap:6px;"></div>
    `, this.progressDotsContainer = h.querySelector(".learnit-progress-dots"), this.options.showHeader !== !1 && o.appendChild(h);
    const u = this.options.layout === "stacked", m = document.createElement("div");
    m.className = "learnit-course-body", m.style.cssText = `
      flex: 1;
      display: flex;
      flex-direction: ${u ? "column" : "row"};
      position: relative;
      overflow: hidden;
    `;
    const f = document.createElement("div");
    f.className = "learnit-course-viewport", f.style.cssText = `
      flex: ${u ? "none" : "1"};
      height: ${u ? "360px" : "100%"};
      min-width: 0;
      position: relative;
      background: #02040a;
      overflow: hidden;
    `;
    const d = document.createElement("canvas");
    d.style.cssText = `
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      display: block;
    `, f.appendChild(d), this.viewportEl = f, this.canvas = d, m.appendChild(f);
    const v = document.createElement("div");
    if (v.className = "learnit-course-panel", v.style.cssText = `
      width: ${u ? "100%" : "380px"};
      min-width: ${u ? "auto" : "300px"};
      max-width: ${u ? "none" : "460px"};
      background: ${a};
      border-left: ${u ? "none" : `1px solid ${n}`};
      border-top: ${u ? `1px solid ${n}` : "none"};
      display: flex;
      flex-direction: column;
      overflow-y: auto;
      padding: 20px;
      box-sizing: border-box;
      gap: 16px;
      z-index: 5;
    `, this.titleEl = document.createElement("h3"), this.titleEl.style.cssText = "margin:0; font-size:1.15rem; font-weight:700; color:#ffffff; line-height:1.3;", v.appendChild(this.titleEl), this.contentEl = document.createElement("div"), this.contentEl.className = "learnit-lesson-content", this.contentEl.style.cssText = `
      font-size: 0.85rem;
      line-height: 1.6;
      color: #cbd5e1;
    `, v.appendChild(this.contentEl), this.controlsContainerEl = document.createElement("div"), this.controlsContainerEl.className = "learnit-lesson-controls", this.controlsContainerEl.style.cssText = "display: flex; flex-direction: column; gap: 12px;", v.appendChild(this.controlsContainerEl), this.checkpointContainerEl = document.createElement("div"), this.checkpointContainerEl.className = "learnit-lesson-checkpoint", v.appendChild(this.checkpointContainerEl), this.lessonPanelEl = v, m.appendChild(v), o.appendChild(m), this.options.showNavigation !== !1) {
      const x = document.createElement("div");
      x.className = "learnit-course-footer", x.style.cssText = `
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 10px 18px;
        background: ${a};
        border-top: 1px solid ${n};
        z-index: 10;
      `, x.innerHTML = `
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
          background: ${t};
          border: 1px solid ${t};
          color: #080c14;
          padding: 6px 18px;
          border-radius: 6px;
          font-size: 0.78rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.15s;
        ">Next →</button>
      `, this.btnPrev = x.querySelector(".learnit-btn-prev"), this.btnNext = x.querySelector(".learnit-btn-next"), this.stepIndicatorEl = x.querySelector(".learnit-step-indicator"), this.btnPrev.addEventListener("click", () => this.previousStep()), this.btnNext.addEventListener("click", () => this.nextStep()), o.appendChild(x);
    }
    this.container.appendChild(o);
  }
  async goToStep(e) {
    if (!this.course.steps || this.course.steps.length === 0) return;
    const t = Math.max(0, Math.min(this.course.steps.length - 1, e));
    this.currentStepIndex = t;
    const i = this.course.steps[t];
    if (this.options.onStepChange && this.options.onStepChange(t, i), this.progressDotsContainer && (this.progressDotsContainer.innerHTML = "", this.course.steps.forEach((a, s) => {
      var u, m;
      const n = document.createElement("div"), o = s === t, h = s < t || this.checkpointSolved[a.id];
      n.style.cssText = `
          width: ${o ? "22px" : "8px"};
          height: 8px;
          border-radius: 4px;
          background: ${o ? ((u = this.course.theme) == null ? void 0 : u.accentColor) || "#38bdf8" : h ? "#10b981" : "#334155"};
          cursor: pointer;
          transition: all 0.25s ease;
        `, n.title = `Go to Step ${s + 1}: ${a.title}`, n.addEventListener("click", () => this.goToStep(s)), (m = this.progressDotsContainer) == null || m.appendChild(n);
    })), this.btnPrev && this.btnNext && this.stepIndicatorEl) {
      this.btnPrev.disabled = t === 0, this.btnPrev.style.opacity = t === 0 ? "0.4" : "1", this.btnPrev.style.cursor = t === 0 ? "not-allowed" : "pointer";
      const a = t === this.course.steps.length - 1;
      this.btnNext.textContent = a ? "Complete Course 🎉" : "Next Step →", this.stepIndicatorEl.textContent = `Step ${t + 1} of ${this.course.steps.length}`;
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
  async updateSceneForStep(e) {
    var a;
    const t = e.scene || this.course.defaultScene;
    if (!t || !this.canvas) return;
    let i = null;
    if (typeof t == "string") {
      if (t !== this.currentSceneUrl)
        try {
          i = await (await fetch(t)).json(), this.currentSceneUrl = t;
        } catch (s) {
          console.error("[CourseRunner] Failed loading step scene URL:", t, s);
          return;
        }
    } else
      i = t, this.currentSceneUrl = null;
    if (i)
      if (this.parsedScene = qt.parse(i), this.engine)
        this.engine.scene = this.parsedScene.scene, this.engine.render();
      else {
        const s = new f0();
        this.engine = new vr({
          canvas: this.canvas,
          scene: this.parsedScene.scene,
          renderer: s,
          autoResize: !0
        }), this.engine.start();
      }
    e.initialState && this.parsedScene && (this.parsedScene.applyState(e.initialState), (a = this.engine) == null || a.render());
  }
  renderControls(e) {
    var a;
    if (!this.controlsContainerEl || (this.controlsContainerEl.innerHTML = "", !e || e.length === 0 || this.options.showControls === !1)) return;
    const t = document.createElement("div");
    t.style.cssText = `
      background: rgba(30, 41, 59, 0.5);
      border: 1px solid #334155;
      border-radius: 8px;
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    `;
    const i = document.createElement("div");
    i.style.cssText = "font-size:0.75rem; font-weight:700; text-transform:uppercase; color:#94a3b8;", i.textContent = "Interactive Controls", t.appendChild(i), e.forEach((s) => {
      const n = document.createElement("div");
      n.style.cssText = "display: flex; flex-direction: column; gap: 4px;";
      const o = this.controlValues[s.id] ?? s.value ?? s.min ?? 0;
      if (this.controlValues[s.id] = o, s.type === "slider") {
        const h = document.createElement("div");
        h.style.cssText = "display: flex; justify-content: space-between; font-size: 0.76rem; color: #cbd5e1; font-weight: 600;", h.innerHTML = `<span>${this.escapeHtml(s.label)}</span><span id="val_${s.id}" style="color:#38bdf8;">${o}${s.unit || ""}</span>`;
        const u = document.createElement("input");
        u.type = "range", u.min = String(s.min ?? 0), u.max = String(s.max ?? 100), u.step = String(s.step ?? 1), u.value = String(o), u.style.cssText = "width: 100%; accent-color: #38bdf8; cursor: pointer;", u.addEventListener("input", (m) => {
          var v;
          const f = parseFloat(m.target.value);
          this.controlValues[s.id] = f;
          const d = h.querySelector(`#val_${s.id}`);
          d && (d.textContent = `${f}${s.unit || ""}`), this.syncDynamicSceneControls(s.id, f), this.options.onControlChange && this.options.onControlChange(s.id, f), (v = this.engine) == null || v.render();
        }), n.appendChild(h), n.appendChild(u);
      } else if (s.type === "button") {
        const h = document.createElement("button");
        h.textContent = s.label, h.style.cssText = `
          background: #1e293b;
          border: 1px solid #38bdf8;
          color: #38bdf8;
          padding: 6px 12px;
          border-radius: 6px;
          font-size: 0.76rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.15s;
        `, h.addEventListener("click", () => {
          var m;
          const u = s.value ?? !0;
          if (this.controlValues[s.id] = u, h.style.background = "rgba(56, 189, 248, 0.25)", h.style.borderColor = "#38bdf8", h.textContent = "✓ " + s.label, this.parsedScene) {
            const f = this.parsedScene.entityMap.get("proof_line2");
            f && f.primitives[0] && (f.primitives[0].color = "#fde047");
            const d = this.parsedScene.entityMap.get("proof_line6");
            d && d.primitives[0] && (d.primitives[0].color = "#22c55e");
            const v = this.parsedScene.entityMap.get("rect_base");
            v && v.primitives[0] && (v.primitives[0].stroke = "#38bdf8");
            const x = this.parsedScene.entityMap.get("rect_strip_right");
            x && x.primitives[0] && (x.primitives[0].stroke = "#34d399");
            const b = this.parsedScene.entityMap.get("rect_strip_top");
            b && b.primitives[0] && (b.primitives[0].stroke = "#f59e0b");
          }
          (m = this.engine) == null || m.render(), this.options.onControlChange && this.options.onControlChange(s.id, u);
        }), n.appendChild(h);
      }
      t.appendChild(n);
    }), this.controlsContainerEl.appendChild(t), this.syncDynamicSceneControls(), (a = this.engine) == null || a.render();
  }
  syncDynamicSceneControls(e, t) {
    var a, s, n, o, h, u, m, f, d;
    if (!this.parsedScene) return;
    const i = this.parsedScene.entityMap;
    if (i.has("rect_base")) {
      const v = Number(this.controlValues.slider_u ?? 240), x = Number(this.controlValues.slider_v ?? 180), b = Number(this.controlValues.slider_delta_u ?? 40), w = Number(this.controlValues.slider_delta_v ?? 30), C = 180, T = 210, A = i.get("rect_base");
      A && A.primitives[0] && (A.primitives[0].width = v, A.primitives[0].height = x, A.transform.markDirty());
      const $ = i.get("rect_base_label");
      $ && ($.transform.setPosition(C + v / 2, T + x / 2), $.transform.markDirty());
      const P = i.get("rect_strip_right");
      P && P.primitives[0] && (P.transform.setPosition(C + v, T), P.primitives[0].width = b, P.primitives[0].height = x, P.transform.markDirty());
      const z = i.get("rect_strip_right_label");
      z && (z.transform.setPosition(C + v + b / 2, T + x / 2), z.transform.markDirty());
      const B = i.get("rect_strip_top");
      B && B.primitives[0] && (B.transform.setPosition(C, T + x), B.primitives[0].width = v, B.primitives[0].height = w, B.transform.markDirty());
      const N = i.get("rect_strip_top_label");
      N && (N.transform.setPosition(C + v / 2, T + x + w / 2), N.transform.markDirty());
      const F = i.get("rect_corner");
      F && F.primitives[0] && (F.transform.setPosition(C + v, T + x), F.primitives[0].width = b, F.primitives[0].height = w, F.transform.markDirty());
      const H = i.get("rect_corner_label");
      H && (H.transform.setPosition(C + v + b / 2, T + x + w / 2), H.transform.markDirty());
      const Q = i.get("dim_u_arrow");
      if (Q && Q.primitives[0]) {
        const V = Q.primitives[0];
        (a = V.start) != null && a.set && V.start.set(C, 505), (s = V.end) != null && s.set && V.end.set(C + v, 505);
      }
      const G = i.get("dim_u_label");
      G && (G.transform.setPosition(C + v / 2, 530), G.transform.markDirty(), G.primitives[0] && (G.primitives[0].text = `Width: u = ${Math.round(v)}px`));
      const Z = i.get("dim_du_arrow");
      if (Z && Z.primitives[0]) {
        const V = Z.primitives[0];
        (n = V.start) != null && n.set && V.start.set(C + v, 505), (o = V.end) != null && o.set && V.end.set(C + v + b, 505);
      }
      const U = i.get("dim_du_label");
      U && (U.transform.setPosition(C + v + b / 2, 530), U.transform.markDirty(), U.primitives[0] && (U.primitives[0].text = `Δu = ${Math.round(b)}px`));
      const le = i.get("dim_v_arrow");
      if (le && le.primitives[0]) {
        const V = le.primitives[0];
        (h = V.start) != null && h.set && V.start.set(145, T), (u = V.end) != null && u.set && V.end.set(145, T + x);
      }
      const ce = i.get("dim_v_label");
      ce && (ce.transform.setPosition(115, T + x / 2), ce.transform.markDirty(), ce.primitives[0] && (ce.primitives[0].text = `v = ${Math.round(x)}px`));
      const j = i.get("dim_dv_arrow");
      if (j && j.primitives[0]) {
        const V = j.primitives[0];
        (m = V.start) != null && m.set && V.start.set(145, T + x), (f = V.end) != null && f.set && V.end.set(145, T + x + w);
      }
      const _ = i.get("dim_dv_label");
      _ && (_.transform.setPosition(115, T + x + w / 2), _.transform.markDirty(), _.primitives[0] && (_.primitives[0].text = `Δv = ${Math.round(w)}px`));
    }
    if (e) {
      const v = this.getCurrentStep(), x = (d = v == null ? void 0 : v.controls) == null ? void 0 : d.find((b) => b.id === e);
      if (x && x.targetEntityId) {
        const b = i.get(x.targetEntityId);
        if (b && x.targetProperty) {
          const w = x.targetProperty;
          w === "x" || w === "position.x" ? (b.transform.position.x = Number(t), b.transform.markDirty()) : w === "y" || w === "position.y" ? (b.transform.position.y = Number(t), b.transform.markDirty()) : w === "rotation" ? (b.transform.rotation = Number(t), b.transform.markDirty()) : w === "scale" ? (b.transform.scale.set(Number(t), Number(t)), b.transform.markDirty()) : w === "opacity" ? b.opacity = Number(t) : b.primitives.length > 0 && w in b.primitives[0] ? (b.primitives[0][w] = t, b.transform.markDirty()) : b[w] = t;
        }
      }
    }
  }
  renderCheckpoint(e) {
    if (!this.checkpointContainerEl) return;
    this.checkpointContainerEl.innerHTML = "";
    const t = e.checkpoint;
    if (!t) return;
    const i = this.checkpointSolved[e.id], a = document.createElement("div");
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
        ${t.hint ? '<button class="learnit-btn-hint" style="background:none; border:none; color:#94a3b8; font-size:0.7rem; cursor:pointer; text-decoration:underline;">Need a Hint?</button>' : ""}
      </div>
      <div style="font-size:0.82rem; color:#e2e8f0; line-height:1.4;">${this.renderMarkdownAndMath(t.prompt)}</div>
      ${t.hint ? `<div class="learnit-hint-box" style="display:none; font-size:0.75rem; color:#fef08a; background:rgba(234,179,8,0.1); border:1px solid rgba(234,179,8,0.3); border-radius:4px; padding:6px 10px;">💡 <b>Hint:</b> ${this.renderMarkdownAndMath(t.hint)}</div>` : ""}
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
    const s = a.querySelector(".learnit-btn-hint"), n = a.querySelector(".learnit-hint-box");
    s && n && s.addEventListener("click", () => {
      const u = n.style.display === "none";
      n.style.display = u ? "block" : "none", s.textContent = u ? "Hide Hint" : "Need a Hint?";
    });
    const o = a.querySelector(".learnit-btn-check"), h = a.querySelector(".learnit-check-status");
    o.addEventListener("click", () => {
      let u = !0;
      if (typeof t.validate == "function")
        u = t.validate(this.controlValues, this.parsedScene);
      else if (typeof t.validate == "string")
        try {
          u = !!new Function("values", "state", `with(values) { return (${t.validate}); }`)(this.controlValues, this.parsedScene);
        } catch {
          u = !1;
        }
      h.style.display = "block", u ? (this.checkpointSolved[e.id] = !0, h.style.color = "#34d399", h.textContent = t.successMessage || "🎉 Correct! You mastered this concept. You can proceed to the next step.", o.style.background = "#10b981", o.textContent = "Verified ✓", this.options.onCheckpointComplete && this.options.onCheckpointComplete(e.id, !0)) : (h.style.color = "#f87171", h.textContent = "Not quite there yet. Try adjusting the parameters or check the hint!", this.options.onCheckpointComplete && this.options.onCheckpointComplete(e.id, !1));
    }), this.checkpointContainerEl.appendChild(a);
  }
  renderMarkdownAndMath(e) {
    if (!e) return "";
    let t = e.replace(/\$\$([\s\S]*?)\$\$/g, (i, a) => {
      try {
        return Q0.renderToString(a.trim(), { displayMode: !0, throwOnError: !1 });
      } catch {
        return `<code>${a}</code>`;
      }
    });
    return t = t.replace(/\$([^\$\n]+?)\$/g, (i, a) => {
      try {
        return Q0.renderToString(a.trim(), { displayMode: !1, throwOnError: !1 });
      } catch {
        return `<code>${a}</code>`;
      }
    }), t = t.replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/\*([^*]+)\*/g, "<i>$1</i>").replace(/`([^`]+)`/g, '<code style="background:rgba(56,189,248,0.1); color:#38bdf8; padding:2px 4px; border-radius:4px; font-size:0.85em;">$1</code>').replace(/\n\n/g, "<br/><br/>").replace(/\n/g, "<br/>"), t;
  }
  escapeHtml(e) {
    return (e || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  bindKeyboard() {
    this.options.enableKeyboard === !1 || typeof window > "u" || window.addEventListener("keydown", (e) => {
      var t;
      ["INPUT", "TEXTAREA"].includes((t = e.target) == null ? void 0 : t.tagName) || (e.key === "ArrowRight" ? this.nextStep() : e.key === "ArrowLeft" && this.previousStep());
    });
  }
  dispose() {
    this.engine && (this.engine.dispose(), this.engine = null), this.container && (this.container.innerHTML = "");
  }
}
class mo {
  constructor() {
    y(this, "version", "0.1.0");
    /**
     * Reference to the built-in Asset Library.
     */
    y(this, "assets", nt);
  }
  /**
   * Embeds an interactive visual simulation into any HTML container element or selector.
   */
  async embed(e, t) {
    const i = typeof e == "string" ? document.querySelector(e) : e;
    if (!i)
      throw new Error(`[LearnIt] Target container not found: ${e}`);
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
    let s;
    if (typeof t.scene == "string") {
      const f = await fetch(t.scene);
      if (!f.ok) throw new Error(`HTTP ${f.status} loading scene from ${t.scene}`);
      s = await f.json();
    } else
      s = t.scene;
    t.backgroundColor && (s.backgroundColor = t.backgroundColor), t.width && t.height && (s.dimensions = { width: t.width, height: t.height });
    const n = qt.parse(s), o = t.renderer === "webgl" ? new Un() : new f0(), h = new vr({
      canvas: a,
      scene: n.scene,
      renderer: o,
      autoResize: t.autoResize !== !1
    });
    if (h.start(), t.controls && s.states && Object.keys(s.states).length > 0) {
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
      const d = [], v = Object.keys(s.states);
      for (let x = 0; x < v.length; x++) {
        const b = v[x], w = s.states[b], C = w && typeof w == "object" && w.name ? w.name : b, T = document.createElement("button");
        T.textContent = C, T.style.cssText = `
          background: ${x === 0 ? "rgba(56, 189, 248, 0.18)" : "transparent"};
          border: 1px solid ${x === 0 ? "rgba(56, 189, 248, 0.35)" : "transparent"};
          color: ${x === 0 ? "#38bdf8" : "#94a3b8"};
          font-size: 0.72rem;
          font-family: inherit;
          font-weight: 600;
          padding: 4px 12px;
          border-radius: 18px;
          cursor: pointer;
          transition: all 0.15s ease;
          white-space: nowrap;
        `, T.addEventListener("mouseenter", () => {
          T.classList.contains("active") || (T.style.color = "#e2e8f0");
        }), T.addEventListener("mouseleave", () => {
          T.classList.contains("active") || (T.style.color = "#94a3b8");
        }), T.addEventListener("click", () => {
          d.forEach((A) => {
            A.classList.remove("active"), A.style.background = "transparent", A.style.borderColor = "transparent", A.style.color = "#94a3b8";
          }), T.classList.add("active"), T.style.background = "rgba(56, 189, 248, 0.18)", T.style.borderColor = "rgba(56, 189, 248, 0.35)", T.style.color = "#38bdf8", n.applyState(b), h.render();
        }), x === 0 && T.classList.add("active"), d.push(T), f.appendChild(T);
      }
      i.appendChild(f);
    }
    const u = /* @__PURE__ */ new Map(), m = {
      container: i,
      canvas: a,
      engine: h,
      parsedScene: n,
      applyState: (f) => {
        const d = n.applyState(f);
        return d && h.render(), d;
      },
      getEntity: (f) => n.entityMap.get(f),
      setParameter: (f, d) => {
        u.set(f, d);
        const v = n.entityMap.get(f);
        if (v && typeof d == "number" && v.primitives && v.primitives.length > 0) {
          const x = v.primitives[0];
          "width" in x ? x.width = d : "radius" in x && (x.radius = d);
        }
        return n.scene.update(0), h.render(), !0;
      },
      render: () => {
        n.scene.update(0), h.render();
      },
      dispose: () => {
        h.dispose(), i.innerHTML = "";
      }
    };
    if (t.onReady)
      try {
        t.onReady(m);
      } catch (f) {
        console.error("[LearnIt] Error in onReady callback:", f);
      }
    return m;
  }
  /**
   * Mounts a full-featured interactive Course Player with lessons, steps, and checkpoints.
   */
  createCourse(e, t, i) {
    return new uo(e, t, i);
  }
  /**
   * Fluent VisualScene constructor for programmatic scene building.
   */
  createVisual(e, t) {
    let i;
    if (typeof e == "string") {
      const a = document.querySelector(e);
      if (a instanceof HTMLCanvasElement)
        i = a;
      else if (a instanceof HTMLElement)
        i = document.createElement("canvas"), i.style.cssText = "width: 100%; height: 100%; display: block;", a.appendChild(i);
      else
        throw new Error(`[LearnIt] Element not found: ${e}`);
    } else e instanceof HTMLCanvasElement ? i = e : (i = document.createElement("canvas"), i.style.cssText = "width: 100%; height: 100%; display: block;", e.appendChild(i));
    return io(i, t);
  }
  /**
   * Parses a declarative SceneIR into an executable Scene.
   */
  parseScene(e) {
    return qt.parse(e);
  }
  /**
   * Registers custom visual primitives into the engine.
   */
  registerCustomPrimitive(e, t, i) {
    ut.register(e, t, i);
  }
  /**
   * Registers a custom vector model into the Asset Library.
   */
  registerAssetModel(e) {
    nt.register(e);
  }
}
const br = new mo();
typeof window < "u" && (window.LearnIt = br);
const ga = typeof HTMLElement < "u" ? HTMLElement : class {
};
class fo extends ga {
  constructor() {
    super(...arguments);
    y(this, "embedInstance", null);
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
  attributeChangedCallback(t, i, a) {
    i !== a && this.isConnected && this.render();
  }
  async render() {
    let i = this.getAttribute("src") || this.getAttribute("scene");
    const a = this.querySelector('script[type="application/json"]');
    if (a && a.textContent)
      try {
        i = JSON.parse(a.textContent.trim());
      } catch (h) {
        console.error("[<learnit-visual>] Error parsing inline JSON:", h);
      }
    if (!i) return;
    this.embedInstance && (this.embedInstance.dispose(), this.embedInstance = null), this.style.display = this.style.display || "block", this.style.position = this.style.position || "relative", this.style.minHeight = this.style.minHeight || "320px";
    const s = this.hasAttribute("controls"), n = this.getAttribute("renderer") || "canvas2d", o = this.getAttribute("background") || void 0;
    try {
      this.embedInstance = await br.embed(this, {
        scene: i,
        controls: s,
        renderer: n,
        backgroundColor: o
      });
    } catch (h) {
      console.error("[<learnit-visual>] Failed to mount scene:", h);
    }
  }
}
class po extends ga {
  constructor() {
    super(...arguments);
    y(this, "runner", null);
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
  attributeChangedCallback(t, i, a) {
    i !== a && this.isConnected && this.render();
  }
  render() {
    const t = this.getAttribute("src");
    if (!t) return;
    this.runner && (this.runner.dispose(), this.runner = null), this.style.display = this.style.display || "block", this.style.position = this.style.position || "relative", this.style.minHeight = this.style.minHeight || "500px";
    const i = this.getAttribute("layout") || "split";
    this.runner = br.createCourse(this, t, { layout: i });
  }
}
function go() {
  typeof customElements < "u" && (customElements.get("learnit-visual") || customElements.define("learnit-visual", fo), customElements.get("learnit-course") || customElements.define("learnit-course", po));
}
go();
export {
  Ce as AABB,
  co as AIProviderManager,
  vt as Arrow,
  r0 as Asset,
  nt as AssetLibrary,
  Hn as BUILT_IN_ASSET_MODELS,
  yo as Camera3D,
  f0 as Canvas2DRenderer,
  Ie as Circle,
  I0 as Colormap,
  he as Complex,
  Gn as ComplexPlane,
  da as CoordinatePlane,
  uo as CourseRunner,
  pa as DEFAULT_BASE_SYSTEM_PROMPT,
  E0 as Easing,
  vr as Engine,
  J as Entity,
  de as FluentEntity,
  oo as GeminiOfficialProvider,
  lo as GeminiProxyProvider,
  pi as LabRegistry,
  Fn as LatexOverlayManager,
  br as LearnIt,
  po as LearnItCourseElement,
  mo as LearnItSDK,
  fo as LearnItVisualElement,
  ge as Line,
  gt as Mat3,
  ua as MathTex,
  no as OfflinePedagogicalProvider,
  ho as OpenAICompatibleProvider,
  bo as OrbitControls,
  Wn as Particles,
  yi as Polygon,
  Qe as Primitive,
  ut as PrimitiveRegistry,
  ao as RateLimiter,
  vi as Rectangle,
  p0 as SCENE_AI_TOOLS,
  er as Scene,
  wo as SceneAIController,
  qt as SceneParser,
  Fe as TextLabel,
  to as Timeline,
  Aa as Transform2D,
  bt as Tween,
  oe as Vec2,
  ro as VisualScene,
  Un as WebGLRenderer,
  yr as buildSystemPrompt,
  io as createVisualScene,
  eo as customAnimation,
  fa as extractToolCallsFromText,
  jn as fadeIn,
  Kn as fadeOut,
  Zn as moveTo,
  go as registerWebComponents,
  Vn as resolveEasing,
  Qn as rotateTo,
  Jn as scaleTo,
  ma as toOpenAITools
};
