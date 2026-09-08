var wa = Object.defineProperty;
var ka = (i, e, t) => e in i ? wa(i, e, { enumerable: !0, configurable: !0, writable: !0, value: t }) : i[e] = t;
var b = (i, e, t) => ka(i, typeof e != "symbol" ? e + "" : e, t);
const Ne = class Ne {
  constructor(e = 0, t = 0) {
    b(this, "x");
    b(this, "y");
    this.x = e, this.y = t;
  }
  set(e, t) {
    return this.x = e, this.y = t, this;
  }
  copy(e) {
    return this.x = e.x, this.y = e.y, this;
  }
  clone() {
    return new Ne(this.x, this.y);
  }
  add(e) {
    return this.x += e.x, this.y += e.y, this;
  }
  static add(e, t, r = new Ne()) {
    return r.set(e.x + t.x, e.y + t.y);
  }
  sub(e) {
    return this.x -= e.x, this.y -= e.y, this;
  }
  static sub(e, t, r = new Ne()) {
    return r.set(e.x - t.x, e.y - t.y);
  }
  scale(e) {
    return this.x *= e, this.y *= e, this;
  }
  static scale(e, t, r = new Ne()) {
    return r.set(e.x * t, e.y * t);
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
    const t = this.x - e.x, r = this.y - e.y;
    return t * t + r * r;
  }
  distance(e) {
    return Math.hypot(this.x - e.x, this.y - e.y);
  }
  lerp(e, t) {
    return this.x += (e.x - this.x) * t, this.y += (e.y - this.y) * t, this;
  }
  static lerp(e, t, r, a = new Ne()) {
    return a.set(
      e.x + (t.x - e.x) * r,
      e.y + (t.y - e.y) * r
    );
  }
  equals(e, t = 1e-6) {
    return Math.abs(this.x - e.x) <= t && Math.abs(this.y - e.y) <= t;
  }
  toArray() {
    return [this.x, this.y];
  }
  static fromArray(e) {
    return new Ne(e[0] ?? 0, e[1] ?? 0);
  }
};
b(Ne, "ZERO", Object.freeze(new Ne(0, 0))), b(Ne, "ONE", Object.freeze(new Ne(1, 1)));
let oe = Ne;
class mt {
  constructor() {
    b(this, "data");
    this.data = new Float32Array(9), this.identity();
  }
  identity() {
    const e = this.data;
    return e[0] = 1, e[3] = 0, e[6] = 0, e[1] = 0, e[4] = 1, e[7] = 0, e[2] = 0, e[5] = 0, e[8] = 1, this;
  }
  set(e, t, r, a, s, n) {
    const l = this.data;
    return l[0] = e, l[3] = r, l[6] = s, l[1] = t, l[4] = a, l[7] = n, l[2] = 0, l[5] = 0, l[8] = 1, this;
  }
  copy(e) {
    return this.data.set(e.data), this;
  }
  clone() {
    const e = new mt();
    return e.data.set(this.data), e;
  }
  /**
   * Constructs affine matrix from components: Translation, Rotation, Scale, and Pivot.
   * M = Translate(tx, ty) * Rotate(rad) * Scale(sx, sy) * Translate(-px, -py)
   */
  fromTransform(e, t, r, a, s, n = 0, l = 0) {
    const h = Math.cos(r), u = Math.sin(r), m = h * a, f = u * a, d = -u * s, v = h * s, w = e - (m * n + d * l), y = t - (f * n + v * l);
    return this.set(m, f, d, v, w, y);
  }
  /**
   * Multiplies this matrix by another: this = this * other
   */
  multiply(e) {
    return mt.multiply(this, e, this), this;
  }
  /**
   * Computes out = a * b
   */
  static multiply(e, t, r = new mt()) {
    const a = e.data, s = t.data, n = r.data, l = a[0], h = a[1], u = a[3], m = a[4], f = a[6], d = a[7], v = s[0], w = s[1], y = s[3], x = s[4], T = s[6], C = s[7];
    return n[0] = l * v + u * w, n[1] = h * v + m * w, n[2] = 0, n[3] = l * y + u * x, n[4] = h * y + m * x, n[5] = 0, n[6] = l * T + u * C + f, n[7] = h * T + m * C + d, n[8] = 1, r;
  }
  /**
   * Inverts the affine 3x3 matrix in-place.
   */
  invert() {
    const e = this.data, t = e[0], r = e[1], a = e[3], s = e[4], n = e[6], l = e[7], h = t * s - r * a;
    if (Math.abs(h) < 1e-12)
      return this.identity(), this;
    const u = 1 / h, m = s * u, f = -r * u, d = -a * u, v = t * u, w = (a * l - s * n) * u, y = (r * n - t * l) * u;
    return e[0] = m, e[3] = d, e[6] = w, e[1] = f, e[4] = v, e[7] = y, e[2] = 0, e[5] = 0, e[8] = 1, this;
  }
  /**
   * Transforms a 2D point (applies rotation, scale, and translation).
   */
  transformPoint(e, t = new oe()) {
    const r = this.data, a = e.x, s = e.y;
    return t.set(
      r[0] * a + r[3] * s + r[6],
      r[1] * a + r[4] * s + r[7]
    );
  }
  /**
   * Transforms a 2D vector (direction/magnitude only, ignores translation).
   */
  transformVector(e, t = new oe()) {
    const r = this.data, a = e.x, s = e.y;
    return t.set(
      r[0] * a + r[3] * s,
      r[1] * a + r[4] * s
    );
  }
  getTranslation(e = new oe()) {
    return e.set(this.data[6], this.data[7]);
  }
  getScale(e = new oe()) {
    const t = this.data, r = Math.hypot(t[0], t[1]), a = Math.hypot(t[3], t[4]);
    return e.set(r, a);
  }
  getRotation() {
    return Math.atan2(this.data[1], this.data[0]);
  }
}
class ze {
  constructor(e = Number.POSITIVE_INFINITY, t = Number.POSITIVE_INFINITY, r = Number.NEGATIVE_INFINITY, a = Number.NEGATIVE_INFINITY) {
    b(this, "min");
    b(this, "max");
    this.min = new oe(e, t), this.max = new oe(r, a);
  }
  reset() {
    return this.min.set(Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY), this.max.set(Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY), this;
  }
  set(e, t, r, a) {
    return this.min.set(e, t), this.max.set(r, a), this;
  }
  copy(e) {
    return this.min.copy(e.min), this.max.copy(e.max), this;
  }
  clone() {
    return new ze(this.min.x, this.min.y, this.max.x, this.max.y);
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
  transform(e, t = new ze()) {
    const r = this.min.x, a = this.min.y, s = this.max.x, n = this.max.y;
    t.reset();
    const l = new oe();
    return e.transformPoint(l.set(r, a), l), t.expandToIncludePoint(l), e.transformPoint(l.set(s, a), l), t.expandToIncludePoint(l), e.transformPoint(l.set(s, n), l), t.expandToIncludePoint(l), e.transformPoint(l.set(r, n), l), t.expandToIncludePoint(l), t;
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
    const r = [...t].sort((a, s) => a.t - s.t);
    ae.maps.set(e.toLowerCase(), r);
  }
  static listNames() {
    return ae.initialized || ae.initBuiltIns(), Array.from(ae.maps.keys());
  }
  /**
   * Sample the colormap at normalized value t in [0, 1], returning [R, G, B].
   */
  static sampleRgb(e, t) {
    ae.initialized || ae.initBuiltIns();
    const r = ae.maps.get(e.toLowerCase()) ?? ae.maps.get("spectrum"), a = Math.max(0, Math.min(1, t));
    if (a <= r[0].t) return [...r[0].color];
    if (a >= r[r.length - 1].t) return [...r[r.length - 1].color];
    for (let s = 0; s < r.length - 1; s++) {
      const n = r[s], l = r[s + 1];
      if (a >= n.t && a <= l.t) {
        const h = l.t - n.t, u = h > 0 ? (a - n.t) / h : 0, m = Math.round(n.color[0] + (l.color[0] - n.color[0]) * u), f = Math.round(n.color[1] + (l.color[1] - n.color[1]) * u), d = Math.round(n.color[2] + (l.color[2] - n.color[2]) * u);
        return [m, f, d];
      }
    }
    return [255, 255, 255];
  }
  /**
   * Sample the colormap at normalized value t, returning a CSS rgb() string.
   */
  static sample(e, t) {
    const [r, a, s] = ae.sampleRgb(e, t);
    return `rgb(${r}, ${a}, ${s})`;
  }
  /**
   * Sample the colormap at normalized value t, returning a hex color string (#rrggbb).
   */
  static sampleHex(e, t) {
    const [r, a, s] = ae.sampleRgb(e, t);
    return `#${((1 << 24) + (r << 16) + (a << 8) + s).toString(16).slice(1)}`;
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
  static sampleWithLighting(e, t, r, a = [0.42, -0.56, 0.71], s = 0.38, n = 0.62) {
    const [l, h, u] = ae.sampleRgb(e, t);
    if (!r) return `rgb(${l}, ${h}, ${u})`;
    const m = r[0] * a[0] + r[1] * a[1] + r[2] * a[2], f = Math.max(0, Math.min(1.4, s + n * Math.max(0, m))), d = Math.min(255, Math.round(l * f)), v = Math.min(255, Math.round(h * f)), w = Math.min(255, Math.round(u * f));
    return `rgb(${d}, ${v}, ${w})`;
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
b(ae, "maps", /* @__PURE__ */ new Map()), b(ae, "initialized", !1);
let $0 = ae;
$0.initBuiltIns();
class he {
  constructor(e = 0, t = 0) {
    b(this, "re");
    b(this, "im");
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
    const t = Math.pow(this.modulus, e), r = this.argument * e;
    return he.fromPolar(t, r);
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
    for (let r = 0; r < e; r++) {
      const a = 2 * Math.PI * r / e;
      t.push(he.fromPolar(1, a));
    }
    return t;
  }
  toArray() {
    return [this.re, this.im];
  }
  toString(e = 2) {
    const t = Math.abs(this.re) < 1e-10 ? 0 : Number(this.re.toFixed(e)), r = Math.abs(this.im) < 1e-10 ? 0 : Number(this.im.toFixed(e));
    if (r === 0) return `${t}`;
    if (t === 0) return r === 1 ? "i" : r === -1 ? "-i" : `${r}i`;
    const a = r > 0 ? "+" : "-", s = Math.abs(r) === 1 ? "" : `${Math.abs(r)}`;
    return `${t} ${a} ${s}i`;
  }
  toLatex(e = 2) {
    const t = Math.abs(this.re) < 1e-10 ? 0 : Number(this.re.toFixed(e)), r = Math.abs(this.im) < 1e-10 ? 0 : Number(this.im.toFixed(e));
    if (r === 0) return `${t}`;
    if (t === 0) return r === 1 ? "i" : r === -1 ? "-i" : `${r}i`;
    const a = r > 0 ? "+" : "-", s = Math.abs(r) === 1 ? "" : `${Math.abs(r)}`;
    return `${t} ${a} ${s}i`;
  }
  toPolarLatex(e = 2) {
    const t = Number(this.modulus.toFixed(e)), r = Number(this.argument.toFixed(e));
    return `${t} e^{${r}i}`;
  }
}
class Sa {
  constructor() {
    b(this, "position", new oe(0, 0));
    b(this, "scale", new oe(1, 1));
    b(this, "rotation", 0);
    // in radians
    b(this, "pivot", new oe(0, 0));
    b(this, "localMatrix", new mt());
    b(this, "worldMatrix", new mt());
    b(this, "isLocalDirty", !0);
    b(this, "isWorldDirty", !0);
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
    return this.isLocalDirty && this.updateLocalMatrix(), this.isWorldDirty ? (e ? mt.multiply(e, this.localMatrix, this.worldMatrix) : this.worldMatrix.copy(this.localMatrix), this.isWorldDirty = !1, !0) : t;
  }
}
let Ma = 1;
class J {
  constructor(e = "") {
    b(this, "id");
    b(this, "name");
    b(this, "transform");
    b(this, "parent", null);
    b(this, "children", []);
    b(this, "visible", !0);
    b(this, "opacity", 1);
    b(this, "computedOpacity", 1);
    b(this, "primitives", []);
    this.id = Ma++, this.name = e || `Entity_${this.id}`, this.transform = new Sa();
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
      const r = t.findByName(e);
      if (r) return r;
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
    const r = this.transform.updateWorldMatrix(e);
    for (const a of this.children)
      r && (a.transform.isWorldDirty = !0), a.updateTransform(this.transform.worldMatrix, this.computedOpacity);
  }
  /**
   * Calculates the combined world-space AABB bounding box of this entity
   * and all its children.
   */
  getWorldBounds(e = new ze()) {
    e.reset();
    const t = new ze();
    for (const a of this.primitives)
      a.visible && (a.getLocalBounds(t), t.isValid() && (t.transform(this.transform.worldMatrix, t), e.expandToIncludeAABB(t)));
    const r = new ze();
    for (const a of this.children)
      a.visible && (a.getWorldBounds(r), r.isValid() && e.expandToIncludeAABB(r));
    return e;
  }
}
class K0 {
  constructor(e = {}) {
    b(this, "root");
    b(this, "width");
    b(this, "height");
    b(this, "backgroundColor");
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
class lt {
  constructor() {
    b(this, "visible", !0);
    b(this, "opacity", 1);
    b(this, "fill", { color: "#3b82f6" });
    b(this, "stroke", null);
  }
}
class Re extends lt {
  constructor(t = {}) {
    super();
    b(this, "type", "circle");
    b(this, "radius");
    b(this, "startAngle");
    b(this, "endAngle");
    this.radius = t.radius ?? 20, this.startAngle = t.startAngle ?? 0, this.endAngle = t.endAngle ?? Math.PI * 2, t.fill !== void 0 && (this.fill = t.fill ? { color: t.fill } : null), t.stroke && (this.stroke = {
      color: t.stroke,
      width: t.strokeWidth ?? 2
    });
  }
  getLocalBounds(t = new ze()) {
    var n;
    const r = this.radius, a = (((n = this.stroke) == null ? void 0 : n.width) ?? 0) * 0.5, s = r + a;
    return t.set(-s, -s, s, s);
  }
}
class mi extends lt {
  constructor(t = {}) {
    super();
    b(this, "type", "rectangle");
    b(this, "width");
    b(this, "height");
    b(this, "cornerRadius");
    b(this, "anchor");
    this.width = t.width ?? 100, this.height = t.height ?? 60, this.cornerRadius = t.cornerRadius ?? 0, Array.isArray(t.anchor) ? this.anchor = new oe(t.anchor[0], t.anchor[1]) : t.anchor ? this.anchor = t.anchor.clone() : this.anchor = new oe(0.5, 0.5), t.fill !== void 0 && (this.fill = t.fill ? { color: t.fill } : null), t.stroke && (this.stroke = {
      color: t.stroke,
      width: t.strokeWidth ?? 2
    });
  }
  getLocalBounds(t = new ze()) {
    var h;
    const r = (((h = this.stroke) == null ? void 0 : h.width) ?? 0) * 0.5, a = -this.width * this.anchor.x - r, s = -this.height * this.anchor.y - r, n = this.width * (1 - this.anchor.x) + r, l = this.height * (1 - this.anchor.y) + r;
    return t.set(a, s, n, l);
  }
}
class ge extends lt {
  constructor(t = {}) {
    super();
    b(this, "type", "line");
    b(this, "start");
    b(this, "end");
    this.fill = null, Array.isArray(t.start) ? this.start = new oe(t.start[0], t.start[1]) : t.start ? this.start = t.start.clone() : this.start = new oe(0, 0), Array.isArray(t.end) ? this.end = new oe(t.end[0], t.end[1]) : t.end ? this.end = t.end.clone() : this.end = new oe(100, 0), this.stroke = {
      color: t.color ?? "#38bdf8",
      width: t.width ?? 3,
      dash: t.dash,
      cap: t.cap ?? "round"
    };
  }
  getLocalBounds(t = new ze()) {
    var h;
    const r = (((h = this.stroke) == null ? void 0 : h.width) ?? 1) * 0.5, a = Math.min(this.start.x, this.end.x) - r, s = Math.min(this.start.y, this.end.y) - r, n = Math.max(this.start.x, this.end.x) + r, l = Math.max(this.start.y, this.end.y) + r;
    return t.set(a, s, n, l);
  }
}
class pt extends lt {
  constructor(t = {}) {
    super();
    b(this, "type", "arrow");
    b(this, "start");
    b(this, "end");
    b(this, "headLength");
    b(this, "headAngle");
    b(this, "doubleHeaded");
    this.fill = null, Array.isArray(t.start) ? this.start = new oe(t.start[0], t.start[1]) : t.start ? this.start = t.start.clone() : this.start = new oe(0, 0), Array.isArray(t.end) ? this.end = new oe(t.end[0], t.end[1]) : t.end ? this.end = t.end.clone() : this.end = new oe(120, 0), this.headLength = t.headLength ?? 14, this.headAngle = t.headAngle ?? Math.PI / 6, this.doubleHeaded = t.doubleHeaded ?? !1, this.stroke = {
      color: t.color ?? "#f59e0b",
      // amber-500
      width: t.width ?? 3,
      cap: "round",
      join: "round"
    };
  }
  getLocalBounds(t = new ze()) {
    var h;
    const r = Math.max(((h = this.stroke) == null ? void 0 : h.width) ?? 1, this.headLength), a = Math.min(this.start.x, this.end.x) - r, s = Math.min(this.start.y, this.end.y) - r, n = Math.max(this.start.x, this.end.x) + r, l = Math.max(this.start.y, this.end.y) + r;
    return t.set(a, s, n, l);
  }
}
class qe extends lt {
  constructor(t = {}) {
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
    this.text = t.text ?? "", this.fontSize = t.fontSize ?? 16, this.fontFamily = t.fontFamily ?? "system-ui, -apple-system, sans-serif", this.fontWeight = t.fontWeight ?? "600", this.align = t.align ?? "center", this.baseline = t.baseline ?? "middle", this.background = t.background ?? null, this.padding = t.padding ?? 4, this.cornerRadius = t.cornerRadius ?? 4, this.fill = { color: t.color ?? "#f8fafc" }, this.stroke = null;
  }
  get font() {
    return `${this.fontWeight} ${this.fontSize}px ${this.fontFamily}`;
  }
  getLocalBounds(t = new ze()) {
    const r = this.text.length * this.fontSize * 0.6 + this.padding * 2, a = this.fontSize + this.padding * 2;
    let s = 0, n = r;
    this.align === "center" ? (s = -r * 0.5, n = r * 0.5) : this.align === "right" && (s = -r, n = 0);
    let l = 0, h = a;
    return this.baseline === "middle" ? (l = -a * 0.5, h = a * 0.5) : (this.baseline === "bottom" || this.baseline === "alphabetic") && (l = -a, h = 0), t.set(s, l, n, h);
  }
}
class pi extends lt {
  constructor(t = {}) {
    super();
    b(this, "type", "polygon");
    b(this, "points", []);
    t.points && (this.points = t.points.map(
      (r) => Array.isArray(r) ? new oe(r[0], r[1]) : r.clone()
    )), t.fill !== void 0 && (this.fill = t.fill ? { color: t.fill } : null), t.stroke && (this.stroke = {
      color: t.stroke,
      width: t.strokeWidth ?? 1
    }), t.opacity !== void 0 && (this.opacity = t.opacity);
  }
  setPoints(t) {
    if (this.points.length === t.length)
      for (let r = 0; r < t.length; r++) {
        const a = t[r];
        Array.isArray(a) ? this.points[r].set(a[0], a[1]) : this.points[r].set(a.x, a.y);
      }
    else
      this.points = t.map(
        (r) => Array.isArray(r) ? new oe(r[0], r[1]) : r.clone()
      );
  }
  getLocalBounds(t = new ze()) {
    var h;
    if (this.points.length === 0) return t.set(0, 0, 0, 0);
    let r = 1 / 0, a = 1 / 0, s = -1 / 0, n = -1 / 0;
    for (const u of this.points)
      u.x < r && (r = u.x), u.y < a && (a = u.y), u.x > s && (s = u.x), u.y > n && (n = u.y);
    const l = (((h = this.stroke) == null ? void 0 : h.width) ?? 0) * 0.5;
    return t.set(r - l, a - l, s + l, n + l);
  }
}
class I extends Error {
  // The underlying error message without any context added.
  constructor(e, t) {
    var r = "KaTeX parse error: " + e, a, s, n = t && t.loc;
    if (n && n.start <= n.end) {
      var l = n.lexer.input;
      a = n.start, s = n.end, a === l.length ? r += " at end of input: " : r += " at position " + (a + 1) + ": ";
      var h = l.slice(a, s).replace(/[^]/g, "$&̲"), u;
      a > 15 ? u = "…" + l.slice(a - 15, a) : u = l.slice(0, a);
      var m;
      s + 15 < l.length ? m = l.slice(s, s + 15) + "…" : m = l.slice(s), r += u + h + m;
    }
    super(r), this.name = "ParseError", this.position = void 0, this.length = void 0, this.rawMessage = void 0, Object.setPrototypeOf(this, I.prototype), this.position = a, a != null && s != null && (this.length = s - a), this.rawMessage = e;
  }
}
var Ca = /([A-Z])/g, Ta = (i) => i.replace(Ca, "-$1").toLowerCase(), Aa = {
  "&": "&amp;",
  ">": "&gt;",
  "<": "&lt;",
  '"': "&quot;",
  "'": "&#x27;"
}, za = /[&><"']/g, Me = (i) => String(i).replace(za, (e) => Aa[e]), jt = (i) => i.type === "ordgroup" || i.type === "color" ? i.body.length === 1 ? jt(i.body[0]) : i : i.type === "font" ? jt(i.body) : i, $a = /* @__PURE__ */ new Set(["mathord", "textord", "atom"]), Ze = (i) => $a.has(jt(i).type), Ea = (i) => {
  var e = /^[\x00-\x20]*([^\\/#?]*?)(:|&#0*58|&#x0*3a|&colon)/i.exec(i);
  return e ? e[2] !== ":" || !/^[a-zA-Z][a-zA-Z0-9+\-.]*$/.test(e[1]) ? null : e[1].toLowerCase() : "_relative";
}, E0 = {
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
    cliProcessor: (i) => "#" + i
  },
  macros: {
    type: "object",
    cli: "-m, --macro <def>",
    cliDescription: "Define custom macro of the form '\\foo:expansion' (use multiple -m arguments for multiple macros).",
    cliDefault: [],
    cliProcessor: (i, e) => (e.push(i), e)
  },
  minRuleThickness: {
    type: "number",
    description: "Specifies a minimum thickness, in ems, for fraction lines, `\\sqrt` top lines, `{array}` vertical lines, `\\hline`, `\\hdashline`, `\\underline`, `\\overline`, and the borders of `\\fbox`, `\\boxed`, and `\\fcolorbox`.",
    processor: (i) => Math.max(0, i),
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
    processor: (i) => Math.max(0, i),
    cli: "-s, --max-size <n>",
    cliProcessor: parseInt
  },
  maxExpand: {
    type: "number",
    default: 1e3,
    description: "Limit the number of macro expansions to the specified number, to prevent e.g. infinite macro loops. If set to Infinity, the macro expander will try to fully expand as in LaTeX.",
    processor: (i) => Math.max(0, i),
    cli: "-e, --max-expand <n>",
    cliProcessor: (i) => i === "Infinity" ? 1 / 0 : parseInt(i)
  },
  globalGroup: {
    type: "boolean",
    cli: !1
  }
};
function Ra(i) {
  if (typeof i != "string")
    return i.enum[0];
  switch (i) {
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
function Pa(i) {
  if (Object.prototype.hasOwnProperty.call(i, "default") && i.default !== void 0)
    return i.default;
  var e = Array.isArray(i.type) ? i.type[0] : i.type;
  return Ra(e);
}
function Ia(i, e, t, r) {
  var a = Object.prototype.hasOwnProperty.call(t, e) ? t[e] : void 0, s = Object.prototype.hasOwnProperty.call(r, "processor") ? r.processor : void 0;
  i[e] = a !== void 0 ? s ? s(a) : a : Pa(r);
}
class Z0 {
  constructor(e) {
    e === void 0 && (e = {}), this.displayMode = void 0, this.output = void 0, this.leqno = void 0, this.fleqn = void 0, this.throwOnError = void 0, this.errorColor = void 0, this.macros = void 0, this.minRuleThickness = void 0, this.colorIsTextColor = void 0, this.strict = void 0, this.trust = void 0, this.maxSize = void 0, this.maxExpand = void 0, this.globalGroup = void 0, e = e || {};
    for (var t of Object.keys(E0)) {
      var r = E0[t];
      r && Ia(this, t, e, r);
    }
  }
  /**
   * Report nonstrict (non-LaTeX-compatible) input.
   * Can safely not be called if `this.strict` is false in JavaScript.
   */
  reportNonstrict(e, t, r) {
    var a = this.strict;
    if (typeof a == "function" && (a = a(e, t, r)), !(!a || a === "ignore")) {
      if (a === !0 || a === "error")
        throw new I("LaTeX-incompatible input and strict mode is set to 'error': " + (t + " [" + e + "]"), r);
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
  useStrictBehavior(e, t, r) {
    var a = this.strict;
    if (typeof a == "function")
      try {
        a = a(e, t, r);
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
      var t = Ea(e.url);
      if (t == null)
        return !1;
      e.protocol = t;
    }
    var r = typeof this.trust == "function" ? this.trust(e) : this.trust;
    return !!r;
  }
}
class et {
  constructor(e, t, r) {
    this.id = void 0, this.size = void 0, this.cramped = void 0, this.id = e, this.size = t, this.cramped = r;
  }
  /**
   * Get the style of a superscript given a base in the current style.
   */
  sup() {
    return Ge[Da[this.id]];
  }
  /**
   * Get the style of a subscript given a base in the current style.
   */
  sub() {
    return Ge[La[this.id]];
  }
  /**
   * Get the style of a fraction numerator given the fraction in the current
   * style.
   */
  fracNum() {
    return Ge[Ba[this.id]];
  }
  /**
   * Get the style of a fraction denominator given the fraction in the current
   * style.
   */
  fracDen() {
    return Ge[Na[this.id]];
  }
  /**
   * Get the cramped version of a style (in particular, cramping a cramped style
   * doesn't change the style).
   */
  cramp() {
    return Ge[qa[this.id]];
  }
  /**
   * Get a text or display version of this style.
   */
  text() {
    return Ge[Oa[this.id]];
  }
  /**
   * Return true if this style is tightly spaced (scriptstyle/scriptscriptstyle)
   */
  isTight() {
    return this.size >= 2;
  }
}
var J0 = 0, Zt = 1, wt = 2, je = 3, Et = 4, Oe = 5, kt = 6, Ae = 7, Ge = [new et(J0, 0, !1), new et(Zt, 0, !0), new et(wt, 1, !1), new et(je, 1, !0), new et(Et, 2, !1), new et(Oe, 2, !0), new et(kt, 3, !1), new et(Ae, 3, !0)], Da = [Et, Oe, Et, Oe, kt, Ae, kt, Ae], La = [Oe, Oe, Oe, Oe, Ae, Ae, Ae, Ae], Ba = [wt, je, Et, Oe, kt, Ae, kt, Ae], Na = [je, je, Oe, Oe, Ae, Ae, Ae, Ae], qa = [Zt, Zt, je, je, Oe, Oe, Ae, Ae], Oa = [J0, Zt, wt, je, wt, je, wt, je], V = {
  DISPLAY: Ge[J0],
  TEXT: Ge[wt],
  SCRIPT: Ge[Et],
  SCRIPTSCRIPT: Ge[kt]
}, R0 = [{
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
function Fa(i) {
  for (var e = 0; e < R0.length; e++)
    for (var t = R0[e], r = 0; r < t.blocks.length; r++) {
      var a = t.blocks[r];
      if (i >= a[0] && i <= a[1])
        return t.name;
    }
  return null;
}
var Kt = [];
R0.forEach((i) => i.blocks.forEach((e) => Kt.push(...e)));
function fi(i) {
  for (var e = 0; e < Kt.length; e += 2)
    if (i >= Kt[e] && i <= Kt[e + 1])
      return !0;
  return !1;
}
var ke = (i) => i + " " + i, xt = 80, Ha = function(e, t) {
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
}, Ga = function(e, t) {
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
}, Ua = function(e, t) {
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
}, Va = function(e, t) {
  return "M473," + (2713 + e + t) + `
c339.3,-1799.3,509.3,-2700,510,-2702 l` + e / 5.298 + " -" + e + `
c3.3,-7.3,9.3,-11,18,-11 H400000v` + (40 + e) + `H1017.7
s-90.5,478,-276.2,1466c-185.7,988,-279.5,1483,-281.5,1485c-2,6,-10,9,-24,9
c-8,0,-12,-0.7,-12,-2c0,-1.3,-5.3,-32,-16,-92c-50.7,-293.3,-119.7,-693.3,-207,-1200
c0,-1.3,-5.3,8.7,-16,30c-10.7,21.3,-21.3,42.7,-32,64s-16,33,-16,33s-26,-26,-26,-26
s76,-153,76,-153s77,-151,77,-151c0.7,0.7,35.7,202,105,604c67.3,400.7,102,602.7,104,
606zM` + (1001 + e) + " " + t + "h400000v" + (40 + e) + "H1017.7z";
}, Wa = function(e) {
  var t = e / 2;
  return "M400000 " + e + " H0 L" + t + " 0 l65 45 L145 " + (e - 80) + " H400000z";
}, Ya = function(e, t, r) {
  var a = r - 54 - t - e;
  return "M702 " + (e + t) + "H400000" + (40 + e) + `
H742v` + a + `l-4 4-4 4c-.667.7 -2 1.5-4 2.5s-4.167 1.833-6.5 2.5-5.5 1-9.5 1
h-12l-28-84c-16.667-52-96.667 -294.333-240-727l-212 -643 -85 170
c-4-3.333-8.333-7.667-13 -13l-13-13l77-155 77-156c66 199.333 139 419.667
219 661 l218 661zM702 ` + t + "H400000v" + (40 + e) + "H742z";
}, Xa = function(e, t, r) {
  t = 1e3 * t;
  var a = "";
  switch (e) {
    case "sqrtMain":
      a = Ha(t, xt);
      break;
    case "sqrtSize1":
      a = Ga(t, xt);
      break;
    case "sqrtSize2":
      a = Ua(t, xt);
      break;
    case "sqrtSize3":
      a = _a(t, xt);
      break;
    case "sqrtSize4":
      a = Va(t, xt);
      break;
    case "sqrtTall":
      a = Ya(t, xt, r);
  }
  return a;
}, ja = function(e, t) {
  switch (e) {
    case "⎜":
      return ke("M291 0 H417 V" + t + " H291z");
    case "∣":
      return ke("M145 0 H188 V" + t + " H145z");
    case "∥":
      return ke("M145 0 H188 V" + t + " H145z") + ke("M367 0 H410 V" + t + " H367z");
    case "⎟":
      return ke("M457 0 H583 V" + t + " H457z");
    case "⎢":
      return ke("M319 0 H403 V" + t + " H319z");
    case "⎥":
      return ke("M263 0 H347 V" + t + " H263z");
    case "⎪":
      return ke("M384 0 H504 V" + t + " H384z");
    case "⏐":
      return ke("M312 0 H355 V" + t + " H312z");
    case "‖":
      return ke("M257 0 H300 V" + t + " H257z") + ke("M478 0 H521 V" + t + " H478z");
    default:
      return "";
  }
}, Cr = {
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
  leftlinesegment: ke("M40 281 V428 H0 V94 H40 V241 H400000 v40z"),
  leftbracketunder: ke("M0 0 h120 V290 H399995 v120 H0z"),
  leftbracketover: ke("M0 440 h120 V150 H399995 v-120 H0z"),
  leftmapsto: ke("M40 281 V448H0V74H40V241H400000v40z"),
  // tofrom is from glyph U+21C4 in font KaTeX AMS Regular
  leftToFrom: `M0 147h400000v40H0zm0 214c68 40 115.7 95.7 143 167h22c15.3 0 23
-.3 23-1 0-1.3-5.3-13.7-16-37-18-35.3-41.3-69-70-101l-7-8h399905v-40H95l7-8
c28.7-32 52-65.7 70-101 10.7-23.3 16-35.7 16-37 0-.7-7.7-1-23-1h-22C115.7 265.3
 68 321 0 361zm0-174v-40h399900v40zm100 154v40h399900v-40z`,
  longequal: ke("M0 50 h400000 v40H0z m0 194h40000v40H0z"),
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
  rightlinesegment: ke("M399960 241 V94 h40 V428 h-40 V281 H0 v-40z"),
  rightbracketunder: ke("M399995 0 h-120 V290 H0 v120 H400000z"),
  rightbracketover: ke("M399995 440 h-120 V150 H0 v-120 H399995z"),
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
}, Ka = function(e, t) {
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
function Za(i) {
  return "toText" in i;
}
class Ct {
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
      if (Za(e))
        return e.toText();
      throw new Error("Expected MathDomNode with toText, got " + e.constructor.name);
    }).join("");
  }
}
var P0 = {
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
}, Ja = {
  ex: !0,
  em: !0,
  mu: !0
}, gi = function(e) {
  return typeof e != "string" && (e = e.unit), e in P0 || e in Ja || e === "ex";
}, ve = function(e, t) {
  var r;
  if (e.unit in P0)
    r = P0[e.unit] / t.fontMetrics().ptPerEm / t.sizeMultiplier;
  else if (e.unit === "mu")
    r = t.fontMetrics().cssEmPerMu;
  else {
    var a;
    if (t.style.isTight() ? a = t.havingStyle(t.style.text()) : a = t, e.unit === "ex")
      r = a.fontMetrics().xHeight;
    else if (e.unit === "em")
      r = a.fontMetrics().quad;
    else
      throw new I("Invalid unit: '" + e.unit + "'");
    a !== t && (r *= a.sizeMultiplier / t.sizeMultiplier);
  }
  return Math.min(e.number * r, t.maxSize);
}, B = function(e) {
  return +e.toFixed(4) + "em";
}, it = function(e) {
  return e.filter((t) => t).join(" ");
}, Q0 = function(e) {
  var t = "";
  for (var r of Object.keys(e)) {
    var a = e[r];
    a !== void 0 && (t += Ta(r) + ":" + a + ";");
  }
  return t;
}, vi = function(e, t, r) {
  if (this.classes = e || [], this.attributes = {}, this.height = 0, this.depth = 0, this.maxFontSize = 0, this.style = r || {}, t) {
    t.style.isTight() && this.classes.push("mtight");
    var a = t.getColor();
    a && (this.style.color = a);
  }
}, yi = function(e) {
  var t = document.createElement(e);
  t.className = it(this.classes), Object.assign(t.style, this.style);
  for (var r of Object.keys(this.attributes))
    t.setAttribute(r, this.attributes[r]);
  for (var a = 0; a < this.children.length; a++)
    t.appendChild(this.children[a].toNode());
  return t;
}, Qa = /[\s"'>/=\x00-\x1f]/, bi = function(e) {
  var t = "<" + e;
  this.classes.length && (t += ' class="' + Me(it(this.classes)) + '"');
  var r = Q0(this.style);
  r && (t += ' style="' + Me(r) + '"');
  for (var a of Object.keys(this.attributes)) {
    if (Qa.test(a))
      throw new I("Invalid attribute name '" + a + "'");
    t += " " + a + '="' + Me(this.attributes[a]) + '"';
  }
  t += ">";
  for (var s = 0; s < this.children.length; s++)
    t += this.children[s].toMarkup();
  return t += "</" + e + ">", t;
};
class Tt {
  constructor(e, t, r, a) {
    this.children = void 0, this.attributes = void 0, this.classes = void 0, this.height = void 0, this.depth = void 0, this.width = void 0, this.maxFontSize = void 0, this.style = void 0, this.italic = void 0, vi.call(this, e, r, a), this.children = t || [];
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
    return yi.call(this, "span");
  }
  toMarkup() {
    return bi.call(this, "span");
  }
}
class Qt {
  constructor(e, t, r, a) {
    this.children = void 0, this.attributes = void 0, this.classes = void 0, this.height = void 0, this.depth = void 0, this.maxFontSize = void 0, this.style = void 0, vi.call(this, t, a), this.children = r || [], this.setAttribute("href", e);
  }
  setAttribute(e, t) {
    this.attributes[e] = t;
  }
  hasClass(e) {
    return this.classes.includes(e);
  }
  toNode() {
    return yi.call(this, "a");
  }
  toMarkup() {
    return bi.call(this, "a");
  }
}
class es {
  constructor(e, t, r) {
    this.src = void 0, this.alt = void 0, this.classes = void 0, this.height = void 0, this.depth = void 0, this.maxFontSize = void 0, this.style = void 0, this.alt = t, this.src = e, this.classes = ["mord"], this.height = 0, this.depth = 0, this.maxFontSize = 0, this.style = r;
  }
  hasClass(e) {
    return this.classes.includes(e);
  }
  toNode() {
    var e = document.createElement("img");
    return e.src = this.src, e.alt = this.alt, e.className = "mord", Object.assign(e.style, this.style), e;
  }
  toMarkup() {
    var e = '<img src="' + Me(this.src) + '"' + (' alt="' + Me(this.alt) + '"'), t = Q0(this.style);
    return t && (e += ' style="' + Me(t) + '"'), e += "'/>", e;
  }
}
var ts = {
  î: "ı̂",
  ï: "ı̈",
  í: "ı́",
  // 'ī': '\u0131\u0304', // enable when we add Extended Latin
  ì: "ı̀"
};
class Ie {
  constructor(e, t, r, a, s, n, l, h) {
    this.text = void 0, this.height = void 0, this.depth = void 0, this.italic = void 0, this.skew = void 0, this.width = void 0, this.maxFontSize = void 0, this.classes = void 0, this.style = void 0, this.text = e, this.height = t || 0, this.depth = r || 0, this.italic = a || 0, this.skew = s || 0, this.width = n || 0, this.classes = l || [], this.style = h || {}, this.maxFontSize = 0;
    var u = Fa(this.text.charCodeAt(0));
    u && this.classes.push(u + "_fallback"), /[îïíì]/.test(this.text) && (this.text = ts[this.text]);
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
    return this.italic > 0 && (t = document.createElement("span"), t.style.marginRight = B(this.italic)), this.classes.length > 0 && (t = t || document.createElement("span"), t.className = it(this.classes)), Object.keys(this.style).length > 0 && (t = t || document.createElement("span"), Object.assign(t.style, this.style)), t ? (t.appendChild(e), t) : e;
  }
  /**
   * Creates markup for a symbol node.
   */
  toMarkup() {
    var e = !1, t = "<span";
    this.classes.length && (e = !0, t += ' class="', t += Me(it(this.classes)), t += '"');
    var r = "";
    this.italic > 0 && (r += "margin-right:" + B(this.italic) + ";"), r += Q0(this.style), r && (e = !0, t += ' style="' + Me(r) + '"');
    var a = Me(this.text);
    return e ? (t += ">", t += a, t += "</span>", t) : a;
  }
}
class Ke {
  constructor(e, t) {
    this.children = void 0, this.attributes = void 0, this.children = e || [], this.attributes = t || {};
  }
  toNode() {
    var e = "http://www.w3.org/2000/svg", t = document.createElementNS(e, "svg");
    for (var r of Object.keys(this.attributes))
      t.setAttribute(r, this.attributes[r]);
    for (var a = 0; a < this.children.length; a++)
      t.appendChild(this.children[a].toNode());
    return t;
  }
  toMarkup() {
    var e = '<svg xmlns="http://www.w3.org/2000/svg"';
    for (var t of Object.keys(this.attributes))
      e += " " + t + '="' + Me(this.attributes[t]) + '"';
    e += ">";
    for (var r = 0; r < this.children.length; r++)
      e += this.children[r].toMarkup();
    return e += "</svg>", e;
  }
}
class at {
  constructor(e, t) {
    this.pathName = void 0, this.alternate = void 0, this.pathName = e, this.alternate = t;
  }
  toNode() {
    var e = "http://www.w3.org/2000/svg", t = document.createElementNS(e, "path");
    return this.alternate ? t.setAttribute("d", this.alternate) : t.setAttribute("d", Cr[this.pathName]), t;
  }
  toMarkup() {
    return this.alternate ? '<path d="' + Me(this.alternate) + '"/>' : '<path d="' + Me(Cr[this.pathName]) + '"/>';
  }
}
class I0 {
  constructor(e) {
    this.attributes = void 0, this.attributes = e || {};
  }
  toNode() {
    var e = "http://www.w3.org/2000/svg", t = document.createElementNS(e, "line");
    for (var r of Object.keys(this.attributes))
      t.setAttribute(r, this.attributes[r]);
    return t;
  }
  toMarkup() {
    var e = "<line";
    for (var t of Object.keys(this.attributes))
      e += " " + t + '="' + Me(this.attributes[t]) + '"';
    return e += "/>", e;
  }
}
function rs(i) {
  if (i instanceof Ie)
    return i;
  throw new Error("Expected symbolNode but got " + String(i) + ".");
}
function is(i) {
  if (i instanceof Tt)
    return i;
  throw new Error("Expected span<HtmlDomNode> but got " + String(i) + ".");
}
var as = (i) => i instanceof Tt || i instanceof Qt || i instanceof Ct, Ue = {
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
}, m0 = {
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
}, Tr = {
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
function ss(i, e) {
  Ue[i] = e;
}
function er(i, e, t) {
  if (!Ue[e])
    throw new Error("Font metrics not found for font: " + e + ".");
  var r = i.charCodeAt(0), a = Ue[e][r];
  if (!a && i[0] in Tr && (r = Tr[i[0]].charCodeAt(0), a = Ue[e][r]), !a && t === "text" && fi(r) && (a = Ue[e][77]), a)
    return {
      depth: a[0],
      height: a[1],
      italic: a[2],
      skew: a[3],
      width: a[4]
    };
}
var p0 = {};
function ns(i) {
  var e;
  if (i >= 5 ? e = 0 : i >= 3 ? e = 1 : e = 2, !p0[e]) {
    var t = p0[e] = {
      cssEmPerMu: m0.quad[e] / 18
    };
    for (var r of Object.keys(m0))
      t[r] = m0[r][e];
  }
  return p0[e];
}
var de = {
  math: {},
  text: {}
};
function o(i, e, t, r, a, s) {
  de[i][a] = {
    font: e,
    group: t,
    replace: r
  }, s && r && (de[i][r] = de[i][a]);
}
var c = "math", E = "text", p = "main", k = "ams", me = "accent-token", O = "bin", $e = "close", At = "inner", G = "mathord", we = "op-token", De = "open", Bt = "punct", S = "rel", Je = "spacing", M = "textord";
o(c, p, S, "≡", "\\equiv", !0);
o(c, p, S, "≺", "\\prec", !0);
o(c, p, S, "≻", "\\succ", !0);
o(c, p, S, "∼", "\\sim", !0);
o(c, p, S, "⊥", "\\perp");
o(c, p, S, "⪯", "\\preceq", !0);
o(c, p, S, "⪰", "\\succeq", !0);
o(c, p, S, "≃", "\\simeq", !0);
o(c, p, S, "∣", "\\mid", !0);
o(c, p, S, "≪", "\\ll", !0);
o(c, p, S, "≫", "\\gg", !0);
o(c, p, S, "≍", "\\asymp", !0);
o(c, p, S, "∥", "\\parallel");
o(c, p, S, "⋈", "\\bowtie", !0);
o(c, p, S, "⌣", "\\smile", !0);
o(c, p, S, "⊑", "\\sqsubseteq", !0);
o(c, p, S, "⊒", "\\sqsupseteq", !0);
o(c, p, S, "≐", "\\doteq", !0);
o(c, p, S, "⌢", "\\frown", !0);
o(c, p, S, "∋", "\\ni", !0);
o(c, p, S, "∝", "\\propto", !0);
o(c, p, S, "⊢", "\\vdash", !0);
o(c, p, S, "⊣", "\\dashv", !0);
o(c, p, S, "∋", "\\owns");
o(c, p, Bt, ".", "\\ldotp");
o(c, p, Bt, "⋅", "\\cdotp");
o(c, p, Bt, "⋅", "·");
o(E, p, M, "⋅", "·");
o(c, p, M, "#", "\\#");
o(E, p, M, "#", "\\#");
o(c, p, M, "&", "\\&");
o(E, p, M, "&", "\\&");
o(c, p, M, "ℵ", "\\aleph", !0);
o(c, p, M, "∀", "\\forall", !0);
o(c, p, M, "ℏ", "\\hbar", !0);
o(c, p, M, "∃", "\\exists", !0);
o(c, p, M, "∇", "\\nabla", !0);
o(c, p, M, "♭", "\\flat", !0);
o(c, p, M, "ℓ", "\\ell", !0);
o(c, p, M, "♮", "\\natural", !0);
o(c, p, M, "♣", "\\clubsuit", !0);
o(c, p, M, "℘", "\\wp", !0);
o(c, p, M, "♯", "\\sharp", !0);
o(c, p, M, "♢", "\\diamondsuit", !0);
o(c, p, M, "ℜ", "\\Re", !0);
o(c, p, M, "♡", "\\heartsuit", !0);
o(c, p, M, "ℑ", "\\Im", !0);
o(c, p, M, "♠", "\\spadesuit", !0);
o(c, p, M, "§", "\\S", !0);
o(E, p, M, "§", "\\S");
o(c, p, M, "¶", "\\P", !0);
o(E, p, M, "¶", "\\P");
o(c, p, M, "†", "\\dag");
o(E, p, M, "†", "\\dag");
o(E, p, M, "†", "\\textdagger");
o(c, p, M, "‡", "\\ddag");
o(E, p, M, "‡", "\\ddag");
o(E, p, M, "‡", "\\textdaggerdbl");
o(c, p, $e, "⎱", "\\rmoustache", !0);
o(c, p, De, "⎰", "\\lmoustache", !0);
o(c, p, $e, "⟯", "\\rgroup", !0);
o(c, p, De, "⟮", "\\lgroup", !0);
o(c, p, O, "∓", "\\mp", !0);
o(c, p, O, "⊖", "\\ominus", !0);
o(c, p, O, "⊎", "\\uplus", !0);
o(c, p, O, "⊓", "\\sqcap", !0);
o(c, p, O, "∗", "\\ast");
o(c, p, O, "⊔", "\\sqcup", !0);
o(c, p, O, "◯", "\\bigcirc", !0);
o(c, p, O, "∙", "\\bullet", !0);
o(c, p, O, "‡", "\\ddagger");
o(c, p, O, "≀", "\\wr", !0);
o(c, p, O, "⨿", "\\amalg");
o(c, p, O, "&", "\\And");
o(c, p, S, "⟵", "\\longleftarrow", !0);
o(c, p, S, "⇐", "\\Leftarrow", !0);
o(c, p, S, "⟸", "\\Longleftarrow", !0);
o(c, p, S, "⟶", "\\longrightarrow", !0);
o(c, p, S, "⇒", "\\Rightarrow", !0);
o(c, p, S, "⟹", "\\Longrightarrow", !0);
o(c, p, S, "↔", "\\leftrightarrow", !0);
o(c, p, S, "⟷", "\\longleftrightarrow", !0);
o(c, p, S, "⇔", "\\Leftrightarrow", !0);
o(c, p, S, "⟺", "\\Longleftrightarrow", !0);
o(c, p, S, "↦", "\\mapsto", !0);
o(c, p, S, "⟼", "\\longmapsto", !0);
o(c, p, S, "↗", "\\nearrow", !0);
o(c, p, S, "↩", "\\hookleftarrow", !0);
o(c, p, S, "↪", "\\hookrightarrow", !0);
o(c, p, S, "↘", "\\searrow", !0);
o(c, p, S, "↼", "\\leftharpoonup", !0);
o(c, p, S, "⇀", "\\rightharpoonup", !0);
o(c, p, S, "↙", "\\swarrow", !0);
o(c, p, S, "↽", "\\leftharpoondown", !0);
o(c, p, S, "⇁", "\\rightharpoondown", !0);
o(c, p, S, "↖", "\\nwarrow", !0);
o(c, p, S, "⇌", "\\rightleftharpoons", !0);
o(c, k, S, "≮", "\\nless", !0);
o(c, k, S, "", "\\@nleqslant");
o(c, k, S, "", "\\@nleqq");
o(c, k, S, "⪇", "\\lneq", !0);
o(c, k, S, "≨", "\\lneqq", !0);
o(c, k, S, "", "\\@lvertneqq");
o(c, k, S, "⋦", "\\lnsim", !0);
o(c, k, S, "⪉", "\\lnapprox", !0);
o(c, k, S, "⊀", "\\nprec", !0);
o(c, k, S, "⋠", "\\npreceq", !0);
o(c, k, S, "⋨", "\\precnsim", !0);
o(c, k, S, "⪹", "\\precnapprox", !0);
o(c, k, S, "≁", "\\nsim", !0);
o(c, k, S, "", "\\@nshortmid");
o(c, k, S, "∤", "\\nmid", !0);
o(c, k, S, "⊬", "\\nvdash", !0);
o(c, k, S, "⊭", "\\nvDash", !0);
o(c, k, S, "⋪", "\\ntriangleleft");
o(c, k, S, "⋬", "\\ntrianglelefteq", !0);
o(c, k, S, "⊊", "\\subsetneq", !0);
o(c, k, S, "", "\\@varsubsetneq");
o(c, k, S, "⫋", "\\subsetneqq", !0);
o(c, k, S, "", "\\@varsubsetneqq");
o(c, k, S, "≯", "\\ngtr", !0);
o(c, k, S, "", "\\@ngeqslant");
o(c, k, S, "", "\\@ngeqq");
o(c, k, S, "⪈", "\\gneq", !0);
o(c, k, S, "≩", "\\gneqq", !0);
o(c, k, S, "", "\\@gvertneqq");
o(c, k, S, "⋧", "\\gnsim", !0);
o(c, k, S, "⪊", "\\gnapprox", !0);
o(c, k, S, "⊁", "\\nsucc", !0);
o(c, k, S, "⋡", "\\nsucceq", !0);
o(c, k, S, "⋩", "\\succnsim", !0);
o(c, k, S, "⪺", "\\succnapprox", !0);
o(c, k, S, "≆", "\\ncong", !0);
o(c, k, S, "", "\\@nshortparallel");
o(c, k, S, "∦", "\\nparallel", !0);
o(c, k, S, "⊯", "\\nVDash", !0);
o(c, k, S, "⋫", "\\ntriangleright");
o(c, k, S, "⋭", "\\ntrianglerighteq", !0);
o(c, k, S, "", "\\@nsupseteqq");
o(c, k, S, "⊋", "\\supsetneq", !0);
o(c, k, S, "", "\\@varsupsetneq");
o(c, k, S, "⫌", "\\supsetneqq", !0);
o(c, k, S, "", "\\@varsupsetneqq");
o(c, k, S, "⊮", "\\nVdash", !0);
o(c, k, S, "⪵", "\\precneqq", !0);
o(c, k, S, "⪶", "\\succneqq", !0);
o(c, k, S, "", "\\@nsubseteqq");
o(c, k, O, "⊴", "\\unlhd");
o(c, k, O, "⊵", "\\unrhd");
o(c, k, S, "↚", "\\nleftarrow", !0);
o(c, k, S, "↛", "\\nrightarrow", !0);
o(c, k, S, "⇍", "\\nLeftarrow", !0);
o(c, k, S, "⇏", "\\nRightarrow", !0);
o(c, k, S, "↮", "\\nleftrightarrow", !0);
o(c, k, S, "⇎", "\\nLeftrightarrow", !0);
o(c, k, S, "△", "\\vartriangle");
o(c, k, M, "ℏ", "\\hslash");
o(c, k, M, "▽", "\\triangledown");
o(c, k, M, "◊", "\\lozenge");
o(c, k, M, "Ⓢ", "\\circledS");
o(c, k, M, "®", "\\circledR");
o(E, k, M, "®", "\\circledR");
o(c, k, M, "∡", "\\measuredangle", !0);
o(c, k, M, "∄", "\\nexists");
o(c, k, M, "℧", "\\mho");
o(c, k, M, "Ⅎ", "\\Finv", !0);
o(c, k, M, "⅁", "\\Game", !0);
o(c, k, M, "‵", "\\backprime");
o(c, k, M, "▲", "\\blacktriangle");
o(c, k, M, "▼", "\\blacktriangledown");
o(c, k, M, "■", "\\blacksquare");
o(c, k, M, "⧫", "\\blacklozenge");
o(c, k, M, "★", "\\bigstar");
o(c, k, M, "∢", "\\sphericalangle", !0);
o(c, k, M, "∁", "\\complement", !0);
o(c, k, M, "ð", "\\eth", !0);
o(E, p, M, "ð", "ð");
o(c, k, M, "╱", "\\diagup");
o(c, k, M, "╲", "\\diagdown");
o(c, k, M, "□", "\\square");
o(c, k, M, "□", "\\Box");
o(c, k, M, "◊", "\\Diamond");
o(c, k, M, "¥", "\\yen", !0);
o(E, k, M, "¥", "\\yen", !0);
o(c, k, M, "✓", "\\checkmark", !0);
o(E, k, M, "✓", "\\checkmark");
o(c, k, M, "ℶ", "\\beth", !0);
o(c, k, M, "ℸ", "\\daleth", !0);
o(c, k, M, "ℷ", "\\gimel", !0);
o(c, k, M, "ϝ", "\\digamma", !0);
o(c, k, M, "ϰ", "\\varkappa");
o(c, k, De, "┌", "\\@ulcorner", !0);
o(c, k, $e, "┐", "\\@urcorner", !0);
o(c, k, De, "└", "\\@llcorner", !0);
o(c, k, $e, "┘", "\\@lrcorner", !0);
o(c, k, S, "≦", "\\leqq", !0);
o(c, k, S, "⩽", "\\leqslant", !0);
o(c, k, S, "⪕", "\\eqslantless", !0);
o(c, k, S, "≲", "\\lesssim", !0);
o(c, k, S, "⪅", "\\lessapprox", !0);
o(c, k, S, "≊", "\\approxeq", !0);
o(c, k, O, "⋖", "\\lessdot");
o(c, k, S, "⋘", "\\lll", !0);
o(c, k, S, "≶", "\\lessgtr", !0);
o(c, k, S, "⋚", "\\lesseqgtr", !0);
o(c, k, S, "⪋", "\\lesseqqgtr", !0);
o(c, k, S, "≑", "\\doteqdot");
o(c, k, S, "≓", "\\risingdotseq", !0);
o(c, k, S, "≒", "\\fallingdotseq", !0);
o(c, k, S, "∽", "\\backsim", !0);
o(c, k, S, "⋍", "\\backsimeq", !0);
o(c, k, S, "⫅", "\\subseteqq", !0);
o(c, k, S, "⋐", "\\Subset", !0);
o(c, k, S, "⊏", "\\sqsubset", !0);
o(c, k, S, "≼", "\\preccurlyeq", !0);
o(c, k, S, "⋞", "\\curlyeqprec", !0);
o(c, k, S, "≾", "\\precsim", !0);
o(c, k, S, "⪷", "\\precapprox", !0);
o(c, k, S, "⊲", "\\vartriangleleft");
o(c, k, S, "⊴", "\\trianglelefteq");
o(c, k, S, "⊨", "\\vDash", !0);
o(c, k, S, "⊪", "\\Vvdash", !0);
o(c, k, S, "⌣", "\\smallsmile");
o(c, k, S, "⌢", "\\smallfrown");
o(c, k, S, "≏", "\\bumpeq", !0);
o(c, k, S, "≎", "\\Bumpeq", !0);
o(c, k, S, "≧", "\\geqq", !0);
o(c, k, S, "⩾", "\\geqslant", !0);
o(c, k, S, "⪖", "\\eqslantgtr", !0);
o(c, k, S, "≳", "\\gtrsim", !0);
o(c, k, S, "⪆", "\\gtrapprox", !0);
o(c, k, O, "⋗", "\\gtrdot");
o(c, k, S, "⋙", "\\ggg", !0);
o(c, k, S, "≷", "\\gtrless", !0);
o(c, k, S, "⋛", "\\gtreqless", !0);
o(c, k, S, "⪌", "\\gtreqqless", !0);
o(c, k, S, "≖", "\\eqcirc", !0);
o(c, k, S, "≗", "\\circeq", !0);
o(c, k, S, "≜", "\\triangleq", !0);
o(c, k, S, "∼", "\\thicksim");
o(c, k, S, "≈", "\\thickapprox");
o(c, k, S, "⫆", "\\supseteqq", !0);
o(c, k, S, "⋑", "\\Supset", !0);
o(c, k, S, "⊐", "\\sqsupset", !0);
o(c, k, S, "≽", "\\succcurlyeq", !0);
o(c, k, S, "⋟", "\\curlyeqsucc", !0);
o(c, k, S, "≿", "\\succsim", !0);
o(c, k, S, "⪸", "\\succapprox", !0);
o(c, k, S, "⊳", "\\vartriangleright");
o(c, k, S, "⊵", "\\trianglerighteq");
o(c, k, S, "⊩", "\\Vdash", !0);
o(c, k, S, "∣", "\\shortmid");
o(c, k, S, "∥", "\\shortparallel");
o(c, k, S, "≬", "\\between", !0);
o(c, k, S, "⋔", "\\pitchfork", !0);
o(c, k, S, "∝", "\\varpropto");
o(c, k, S, "◀", "\\blacktriangleleft");
o(c, k, S, "∴", "\\therefore", !0);
o(c, k, S, "∍", "\\backepsilon");
o(c, k, S, "▶", "\\blacktriangleright");
o(c, k, S, "∵", "\\because", !0);
o(c, k, S, "⋘", "\\llless");
o(c, k, S, "⋙", "\\gggtr");
o(c, k, O, "⊲", "\\lhd");
o(c, k, O, "⊳", "\\rhd");
o(c, k, S, "≂", "\\eqsim", !0);
o(c, p, S, "⋈", "\\Join");
o(c, k, S, "≑", "\\Doteq", !0);
o(c, k, O, "∔", "\\dotplus", !0);
o(c, k, O, "∖", "\\smallsetminus");
o(c, k, O, "⋒", "\\Cap", !0);
o(c, k, O, "⋓", "\\Cup", !0);
o(c, k, O, "⩞", "\\doublebarwedge", !0);
o(c, k, O, "⊟", "\\boxminus", !0);
o(c, k, O, "⊞", "\\boxplus", !0);
o(c, k, O, "⋇", "\\divideontimes", !0);
o(c, k, O, "⋉", "\\ltimes", !0);
o(c, k, O, "⋊", "\\rtimes", !0);
o(c, k, O, "⋋", "\\leftthreetimes", !0);
o(c, k, O, "⋌", "\\rightthreetimes", !0);
o(c, k, O, "⋏", "\\curlywedge", !0);
o(c, k, O, "⋎", "\\curlyvee", !0);
o(c, k, O, "⊝", "\\circleddash", !0);
o(c, k, O, "⊛", "\\circledast", !0);
o(c, k, O, "⋅", "\\centerdot");
o(c, k, O, "⊺", "\\intercal", !0);
o(c, k, O, "⋒", "\\doublecap");
o(c, k, O, "⋓", "\\doublecup");
o(c, k, O, "⊠", "\\boxtimes", !0);
o(c, k, S, "⇢", "\\dashrightarrow", !0);
o(c, k, S, "⇠", "\\dashleftarrow", !0);
o(c, k, S, "⇇", "\\leftleftarrows", !0);
o(c, k, S, "⇆", "\\leftrightarrows", !0);
o(c, k, S, "⇚", "\\Lleftarrow", !0);
o(c, k, S, "↞", "\\twoheadleftarrow", !0);
o(c, k, S, "↢", "\\leftarrowtail", !0);
o(c, k, S, "↫", "\\looparrowleft", !0);
o(c, k, S, "⇋", "\\leftrightharpoons", !0);
o(c, k, S, "↶", "\\curvearrowleft", !0);
o(c, k, S, "↺", "\\circlearrowleft", !0);
o(c, k, S, "↰", "\\Lsh", !0);
o(c, k, S, "⇈", "\\upuparrows", !0);
o(c, k, S, "↿", "\\upharpoonleft", !0);
o(c, k, S, "⇃", "\\downharpoonleft", !0);
o(c, p, S, "⊶", "\\origof", !0);
o(c, p, S, "⊷", "\\imageof", !0);
o(c, k, S, "⊸", "\\multimap", !0);
o(c, k, S, "↭", "\\leftrightsquigarrow", !0);
o(c, k, S, "⇉", "\\rightrightarrows", !0);
o(c, k, S, "⇄", "\\rightleftarrows", !0);
o(c, k, S, "↠", "\\twoheadrightarrow", !0);
o(c, k, S, "↣", "\\rightarrowtail", !0);
o(c, k, S, "↬", "\\looparrowright", !0);
o(c, k, S, "↷", "\\curvearrowright", !0);
o(c, k, S, "↻", "\\circlearrowright", !0);
o(c, k, S, "↱", "\\Rsh", !0);
o(c, k, S, "⇊", "\\downdownarrows", !0);
o(c, k, S, "↾", "\\upharpoonright", !0);
o(c, k, S, "⇂", "\\downharpoonright", !0);
o(c, k, S, "⇝", "\\rightsquigarrow", !0);
o(c, k, S, "⇝", "\\leadsto");
o(c, k, S, "⇛", "\\Rrightarrow", !0);
o(c, k, S, "↾", "\\restriction");
o(c, p, M, "‘", "`");
o(c, p, M, "$", "\\$");
o(E, p, M, "$", "\\$");
o(E, p, M, "$", "\\textdollar");
o(c, p, M, "%", "\\%");
o(E, p, M, "%", "\\%");
o(c, p, M, "_", "\\_");
o(E, p, M, "_", "\\_");
o(E, p, M, "_", "\\textunderscore");
o(c, p, M, "∠", "\\angle", !0);
o(c, p, M, "∞", "\\infty", !0);
o(c, p, M, "′", "\\prime");
o(c, p, M, "△", "\\triangle");
o(c, p, M, "Γ", "\\Gamma", !0);
o(c, p, M, "Δ", "\\Delta", !0);
o(c, p, M, "Θ", "\\Theta", !0);
o(c, p, M, "Λ", "\\Lambda", !0);
o(c, p, M, "Ξ", "\\Xi", !0);
o(c, p, M, "Π", "\\Pi", !0);
o(c, p, M, "Σ", "\\Sigma", !0);
o(c, p, M, "Υ", "\\Upsilon", !0);
o(c, p, M, "Φ", "\\Phi", !0);
o(c, p, M, "Ψ", "\\Psi", !0);
o(c, p, M, "Ω", "\\Omega", !0);
o(c, p, M, "A", "Α");
o(c, p, M, "B", "Β");
o(c, p, M, "E", "Ε");
o(c, p, M, "Z", "Ζ");
o(c, p, M, "H", "Η");
o(c, p, M, "I", "Ι");
o(c, p, M, "K", "Κ");
o(c, p, M, "M", "Μ");
o(c, p, M, "N", "Ν");
o(c, p, M, "O", "Ο");
o(c, p, M, "P", "Ρ");
o(c, p, M, "T", "Τ");
o(c, p, M, "X", "Χ");
o(c, p, M, "¬", "\\neg", !0);
o(c, p, M, "¬", "\\lnot");
o(c, p, M, "⊤", "\\top");
o(c, p, M, "⊥", "\\bot");
o(c, p, M, "∅", "\\emptyset");
o(c, k, M, "∅", "\\varnothing");
o(c, p, G, "α", "\\alpha", !0);
o(c, p, G, "β", "\\beta", !0);
o(c, p, G, "γ", "\\gamma", !0);
o(c, p, G, "δ", "\\delta", !0);
o(c, p, G, "ϵ", "\\epsilon", !0);
o(c, p, G, "ζ", "\\zeta", !0);
o(c, p, G, "η", "\\eta", !0);
o(c, p, G, "θ", "\\theta", !0);
o(c, p, G, "ι", "\\iota", !0);
o(c, p, G, "κ", "\\kappa", !0);
o(c, p, G, "λ", "\\lambda", !0);
o(c, p, G, "μ", "\\mu", !0);
o(c, p, G, "ν", "\\nu", !0);
o(c, p, G, "ξ", "\\xi", !0);
o(c, p, G, "ο", "\\omicron", !0);
o(c, p, G, "π", "\\pi", !0);
o(c, p, G, "ρ", "\\rho", !0);
o(c, p, G, "σ", "\\sigma", !0);
o(c, p, G, "τ", "\\tau", !0);
o(c, p, G, "υ", "\\upsilon", !0);
o(c, p, G, "ϕ", "\\phi", !0);
o(c, p, G, "χ", "\\chi", !0);
o(c, p, G, "ψ", "\\psi", !0);
o(c, p, G, "ω", "\\omega", !0);
o(c, p, G, "ε", "\\varepsilon", !0);
o(c, p, G, "ϑ", "\\vartheta", !0);
o(c, p, G, "ϖ", "\\varpi", !0);
o(c, p, G, "ϱ", "\\varrho", !0);
o(c, p, G, "ς", "\\varsigma", !0);
o(c, p, G, "φ", "\\varphi", !0);
o(c, p, O, "∗", "*", !0);
o(c, p, O, "+", "+");
o(c, p, O, "−", "-", !0);
o(c, p, O, "⋅", "\\cdot", !0);
o(c, p, O, "∘", "\\circ", !0);
o(c, p, O, "÷", "\\div", !0);
o(c, p, O, "±", "\\pm", !0);
o(c, p, O, "×", "\\times", !0);
o(c, p, O, "∩", "\\cap", !0);
o(c, p, O, "∪", "\\cup", !0);
o(c, p, O, "∖", "\\setminus", !0);
o(c, p, O, "∧", "\\land");
o(c, p, O, "∨", "\\lor");
o(c, p, O, "∧", "\\wedge", !0);
o(c, p, O, "∨", "\\vee", !0);
o(c, p, M, "√", "\\surd");
o(c, p, De, "⟨", "\\langle", !0);
o(c, p, De, "∣", "\\lvert");
o(c, p, De, "∥", "\\lVert");
o(c, p, $e, "?", "?");
o(c, p, $e, "!", "!");
o(c, p, $e, "⟩", "\\rangle", !0);
o(c, p, $e, "∣", "\\rvert");
o(c, p, $e, "∥", "\\rVert");
o(c, p, S, "=", "=");
o(c, p, S, ":", ":");
o(c, p, S, "≈", "\\approx", !0);
o(c, p, S, "≅", "\\cong", !0);
o(c, p, S, "≥", "\\ge");
o(c, p, S, "≥", "\\geq", !0);
o(c, p, S, "←", "\\gets");
o(c, p, S, ">", "\\gt", !0);
o(c, p, S, "∈", "\\in", !0);
o(c, p, S, "", "\\@not");
o(c, p, S, "⊂", "\\subset", !0);
o(c, p, S, "⊃", "\\supset", !0);
o(c, p, S, "⊆", "\\subseteq", !0);
o(c, p, S, "⊇", "\\supseteq", !0);
o(c, k, S, "⊈", "\\nsubseteq", !0);
o(c, k, S, "⊉", "\\nsupseteq", !0);
o(c, p, S, "⊨", "\\models");
o(c, p, S, "←", "\\leftarrow", !0);
o(c, p, S, "≤", "\\le");
o(c, p, S, "≤", "\\leq", !0);
o(c, p, S, "<", "\\lt", !0);
o(c, p, S, "→", "\\rightarrow", !0);
o(c, p, S, "→", "\\to");
o(c, k, S, "≱", "\\ngeq", !0);
o(c, k, S, "≰", "\\nleq", !0);
o(c, p, Je, " ", "\\ ");
o(c, p, Je, " ", "\\space");
o(c, p, Je, " ", "\\nobreakspace");
o(E, p, Je, " ", "\\ ");
o(E, p, Je, " ", " ");
o(E, p, Je, " ", "\\space");
o(E, p, Je, " ", "\\nobreakspace");
o(c, p, Je, "", "\\nobreak");
o(c, p, Je, "", "\\allowbreak");
o(c, p, Bt, ",", ",");
o(c, p, Bt, ";", ";");
o(c, k, O, "⊼", "\\barwedge", !0);
o(c, k, O, "⊻", "\\veebar", !0);
o(c, p, O, "⊙", "\\odot", !0);
o(c, p, O, "⊕", "\\oplus", !0);
o(c, p, O, "⊗", "\\otimes", !0);
o(c, p, M, "∂", "\\partial", !0);
o(c, p, O, "⊘", "\\oslash", !0);
o(c, k, O, "⊚", "\\circledcirc", !0);
o(c, k, O, "⊡", "\\boxdot", !0);
o(c, p, O, "△", "\\bigtriangleup");
o(c, p, O, "▽", "\\bigtriangledown");
o(c, p, O, "†", "\\dagger");
o(c, p, O, "⋄", "\\diamond");
o(c, p, O, "⋆", "\\star");
o(c, p, O, "◃", "\\triangleleft");
o(c, p, O, "▹", "\\triangleright");
o(c, p, De, "{", "\\{");
o(E, p, M, "{", "\\{");
o(E, p, M, "{", "\\textbraceleft");
o(c, p, $e, "}", "\\}");
o(E, p, M, "}", "\\}");
o(E, p, M, "}", "\\textbraceright");
o(c, p, De, "{", "\\lbrace");
o(c, p, $e, "}", "\\rbrace");
o(c, p, De, "[", "\\lbrack", !0);
o(E, p, M, "[", "\\lbrack", !0);
o(c, p, $e, "]", "\\rbrack", !0);
o(E, p, M, "]", "\\rbrack", !0);
o(c, p, De, "(", "\\lparen", !0);
o(c, p, $e, ")", "\\rparen", !0);
o(E, p, M, "<", "\\textless", !0);
o(E, p, M, ">", "\\textgreater", !0);
o(c, p, De, "⌊", "\\lfloor", !0);
o(c, p, $e, "⌋", "\\rfloor", !0);
o(c, p, De, "⌈", "\\lceil", !0);
o(c, p, $e, "⌉", "\\rceil", !0);
o(c, p, M, "\\", "\\backslash");
o(c, p, M, "∣", "|");
o(c, p, M, "∣", "\\vert");
o(E, p, M, "|", "\\textbar", !0);
o(c, p, M, "∥", "\\|");
o(c, p, M, "∥", "\\Vert");
o(E, p, M, "∥", "\\textbardbl");
o(E, p, M, "~", "\\textasciitilde");
o(E, p, M, "\\", "\\textbackslash");
o(E, p, M, "^", "\\textasciicircum");
o(c, p, S, "↑", "\\uparrow", !0);
o(c, p, S, "⇑", "\\Uparrow", !0);
o(c, p, S, "↓", "\\downarrow", !0);
o(c, p, S, "⇓", "\\Downarrow", !0);
o(c, p, S, "↕", "\\updownarrow", !0);
o(c, p, S, "⇕", "\\Updownarrow", !0);
o(c, p, we, "∐", "\\coprod");
o(c, p, we, "⋁", "\\bigvee");
o(c, p, we, "⋀", "\\bigwedge");
o(c, p, we, "⨄", "\\biguplus");
o(c, p, we, "⋂", "\\bigcap");
o(c, p, we, "⋃", "\\bigcup");
o(c, p, we, "∫", "\\int");
o(c, p, we, "∫", "\\intop");
o(c, p, we, "∬", "\\iint");
o(c, p, we, "∭", "\\iiint");
o(c, p, we, "∏", "\\prod");
o(c, p, we, "∑", "\\sum");
o(c, p, we, "⨂", "\\bigotimes");
o(c, p, we, "⨁", "\\bigoplus");
o(c, p, we, "⨀", "\\bigodot");
o(c, p, we, "∮", "\\oint");
o(c, p, we, "∯", "\\oiint");
o(c, p, we, "∰", "\\oiiint");
o(c, p, we, "⨆", "\\bigsqcup");
o(c, p, we, "∫", "\\smallint");
o(E, p, At, "…", "\\textellipsis");
o(c, p, At, "…", "\\mathellipsis");
o(E, p, At, "…", "\\ldots", !0);
o(c, p, At, "…", "\\ldots", !0);
o(c, p, At, "⋯", "\\@cdots", !0);
o(c, p, At, "⋱", "\\ddots", !0);
o(c, p, M, "⋮", "\\varvdots");
o(E, p, M, "⋮", "\\varvdots");
o(c, p, me, "ˊ", "\\acute");
o(c, p, me, "ˋ", "\\grave");
o(c, p, me, "¨", "\\ddot");
o(c, p, me, "~", "\\tilde");
o(c, p, me, "ˉ", "\\bar");
o(c, p, me, "˘", "\\breve");
o(c, p, me, "ˇ", "\\check");
o(c, p, me, "^", "\\hat");
o(c, p, me, "⃗", "\\vec");
o(c, p, me, "˙", "\\dot");
o(c, p, me, "˚", "\\mathring");
o(c, p, G, "", "\\@imath");
o(c, p, G, "", "\\@jmath");
o(c, p, M, "ı", "ı");
o(c, p, M, "ȷ", "ȷ");
o(E, p, M, "ı", "\\i", !0);
o(E, p, M, "ȷ", "\\j", !0);
o(E, p, M, "ß", "\\ss", !0);
o(E, p, M, "æ", "\\ae", !0);
o(E, p, M, "œ", "\\oe", !0);
o(E, p, M, "ø", "\\o", !0);
o(E, p, M, "Æ", "\\AE", !0);
o(E, p, M, "Œ", "\\OE", !0);
o(E, p, M, "Ø", "\\O", !0);
o(E, p, me, "ˊ", "\\'");
o(E, p, me, "ˋ", "\\`");
o(E, p, me, "ˆ", "\\^");
o(E, p, me, "˜", "\\~");
o(E, p, me, "ˉ", "\\=");
o(E, p, me, "˘", "\\u");
o(E, p, me, "˙", "\\.");
o(E, p, me, "¸", "\\c");
o(E, p, me, "˚", "\\r");
o(E, p, me, "ˇ", "\\v");
o(E, p, me, "¨", '\\"');
o(E, p, me, "˝", "\\H");
o(E, p, me, "◯", "\\textcircled");
var xi = {
  "--": !0,
  "---": !0,
  "``": !0,
  "''": !0
};
o(E, p, M, "–", "--", !0);
o(E, p, M, "–", "\\textendash");
o(E, p, M, "—", "---", !0);
o(E, p, M, "—", "\\textemdash");
o(E, p, M, "‘", "`", !0);
o(E, p, M, "‘", "\\textquoteleft");
o(E, p, M, "’", "'", !0);
o(E, p, M, "’", "\\textquoteright");
o(E, p, M, "“", "``", !0);
o(E, p, M, "“", "\\textquotedblleft");
o(E, p, M, "”", "''", !0);
o(E, p, M, "”", "\\textquotedblright");
o(c, p, M, "°", "\\degree", !0);
o(E, p, M, "°", "\\degree");
o(E, p, M, "°", "\\textdegree", !0);
o(c, p, M, "£", "\\pounds");
o(c, p, M, "£", "\\mathsterling", !0);
o(E, p, M, "£", "\\pounds");
o(E, p, M, "£", "\\textsterling", !0);
o(c, k, M, "✠", "\\maltese");
o(E, k, M, "✠", "\\maltese");
var Ar = '0123456789/@."';
for (var f0 = 0; f0 < Ar.length; f0++) {
  var zr = Ar.charAt(f0);
  o(c, p, M, zr, zr);
}
var $r = '0123456789!@*()-=+";:?/.,';
for (var g0 = 0; g0 < $r.length; g0++) {
  var Er = $r.charAt(g0);
  o(E, p, M, Er, Er);
}
var Jt = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
for (var v0 = 0; v0 < Jt.length; v0++) {
  var Gt = Jt.charAt(v0);
  o(c, p, G, Gt, Gt), o(E, p, M, Gt, Gt);
}
o(c, k, M, "C", "ℂ");
o(E, k, M, "C", "ℂ");
o(c, k, M, "H", "ℍ");
o(E, k, M, "H", "ℍ");
o(c, k, M, "N", "ℕ");
o(E, k, M, "N", "ℕ");
o(c, k, M, "P", "ℙ");
o(E, k, M, "P", "ℙ");
o(c, k, M, "Q", "ℚ");
o(E, k, M, "Q", "ℚ");
o(c, k, M, "R", "ℝ");
o(E, k, M, "R", "ℝ");
o(c, k, M, "Z", "ℤ");
o(E, k, M, "Z", "ℤ");
o(c, p, G, "h", "ℎ");
o(E, p, G, "h", "ℎ");
var _;
for (var Ce = 0; Ce < Jt.length; Ce++) {
  var ye = Jt.charAt(Ce);
  _ = String.fromCharCode(55349, 56320 + Ce), o(c, p, G, ye, _), o(E, p, M, ye, _), _ = String.fromCharCode(55349, 56372 + Ce), o(c, p, G, ye, _), o(E, p, M, ye, _), _ = String.fromCharCode(55349, 56424 + Ce), o(c, p, G, ye, _), o(E, p, M, ye, _), _ = String.fromCharCode(55349, 56580 + Ce), o(c, p, G, ye, _), o(E, p, M, ye, _), _ = String.fromCharCode(55349, 56684 + Ce), o(c, p, G, ye, _), o(E, p, M, ye, _), _ = String.fromCharCode(55349, 56736 + Ce), o(c, p, G, ye, _), o(E, p, M, ye, _), _ = String.fromCharCode(55349, 56788 + Ce), o(c, p, G, ye, _), o(E, p, M, ye, _), _ = String.fromCharCode(55349, 56840 + Ce), o(c, p, G, ye, _), o(E, p, M, ye, _), _ = String.fromCharCode(55349, 56944 + Ce), o(c, p, G, ye, _), o(E, p, M, ye, _), Ce < 26 && (_ = String.fromCharCode(55349, 56632 + Ce), o(c, p, G, ye, _), o(E, p, M, ye, _), _ = String.fromCharCode(55349, 56476 + Ce), o(c, p, G, ye, _), o(E, p, M, ye, _));
}
_ = "𝕜";
o(c, p, G, "k", _);
o(E, p, M, "k", _);
for (var ct = 0; ct < 10; ct++) {
  var tt = ct.toString();
  _ = String.fromCharCode(55349, 57294 + ct), o(c, p, G, tt, _), o(E, p, M, tt, _), _ = String.fromCharCode(55349, 57314 + ct), o(c, p, G, tt, _), o(E, p, M, tt, _), _ = String.fromCharCode(55349, 57324 + ct), o(c, p, G, tt, _), o(E, p, M, tt, _), _ = String.fromCharCode(55349, 57334 + ct), o(c, p, G, tt, _), o(E, p, M, tt, _);
}
var D0 = "ÐÞþ";
for (var y0 = 0; y0 < D0.length; y0++) {
  var Ut = D0.charAt(y0);
  o(c, p, G, Ut, Ut), o(E, p, M, Ut, Ut);
}
var L0 = {
  mathClass: "mathbf",
  textClass: "textbf",
  font: "Main-Bold"
}, Rr = {
  mathClass: "mathnormal",
  textClass: "textit",
  font: "Math-Italic"
}, Pr = {
  mathClass: "boldsymbol",
  textClass: "boldsymbol",
  font: "Main-BoldItalic"
}, os = {
  mathClass: "mathscr",
  textClass: "textscr",
  font: "Script-Regular"
}, dt = {
  mathClass: "",
  textClass: "",
  font: ""
}, Ir = {
  mathClass: "mathfrak",
  textClass: "textfrak",
  font: "Fraktur-Regular"
}, Dr = {
  mathClass: "mathbb",
  textClass: "textbb",
  font: "AMS-Regular"
}, Lr = {
  mathClass: "mathboldfrak",
  textClass: "textboldfrak",
  font: "Fraktur-Regular"
}, B0 = {
  mathClass: "mathsf",
  textClass: "textsf",
  font: "SansSerif-Regular"
}, N0 = {
  mathClass: "mathboldsf",
  textClass: "textboldsf",
  font: "SansSerif-Bold"
}, Br = {
  mathClass: "mathitsf",
  textClass: "textitsf",
  font: "SansSerif-Italic"
}, q0 = {
  mathClass: "mathtt",
  textClass: "texttt",
  font: "Typewriter-Regular"
}, Nr = [
  L0,
  L0,
  // A-Z, a-z
  Rr,
  Rr,
  // A-Z, a-z
  Pr,
  Pr,
  // A-Z, a-z
  // Map fancy A-Z letters to script, not calligraphic.
  // This aligns with unicode-math and math fonts (except Cambria Math).
  os,
  dt,
  // A-Z script, a-z — no font
  dt,
  dt,
  // A-Z bold script, a-z bold script — no font
  Ir,
  Ir,
  // A-Z, a-z
  Dr,
  Dr,
  // A-Z double-struck, k double-struck
  // Note that we are using a bold font, but font metrics for regular Fraktur.
  Lr,
  Lr,
  // A-Z, a-z
  B0,
  B0,
  // A-Z, a-z
  N0,
  N0,
  // A-Z, a-z
  Br,
  Br,
  // A-Z, a-z
  dt,
  dt,
  // A-Z bold italic sans, a-z bold italic sans - no font
  q0,
  q0
  // A-Z, a-z
], ls = [
  L0,
  // 0-9
  dt,
  // 0-9 double-struck. No KaTeX font.
  B0,
  // 0-9
  N0,
  // 0-9
  q0
  // 0-9
], hs = (i) => {
  var e = i.charCodeAt(0), t = i.charCodeAt(1), r = (e - 55296) * 1024 + (t - 56320) + 65536;
  if (119808 <= r && r < 120484) {
    var a = Math.floor((r - 119808) / 26);
    return Nr[a];
  } else if (120782 <= r && r <= 120831) {
    var s = Math.floor((r - 120782) / 10);
    return ls[s];
  } else {
    if (r === 120485 || r === 120486)
      return Nr[0];
    if (120486 < r && r < 120782)
      return dt;
    throw new I("Unsupported character: " + i);
  }
}, e0 = function(e, t, r) {
  if (de[r][e]) {
    var a = de[r][e].replace;
    a && (e = a);
  }
  return {
    value: e,
    metrics: er(e, t, r)
  };
}, Te = function(e, t, r, a, s) {
  var n = e0(e, t, r), l = n.metrics;
  e = n.value;
  var h;
  if (l) {
    var u = l.italic;
    (r === "text" || a && a.font === "mathit") && (u = 0), h = new Ie(e, l.height, l.depth, u, l.skew, l.width, s);
  } else
    typeof console < "u" && console.warn("No character metrics " + ("for '" + e + "' in style '" + t + "' and mode '" + r + "'")), h = new Ie(e, 0, 0, 0, 0, 0, s);
  if (a) {
    h.maxFontSize = a.sizeMultiplier, a.style.isTight() && h.classes.push("mtight");
    var m = a.getColor();
    m && (h.style.color = m);
  }
  return h;
}, tr = function(e, t, r, a) {
  return a === void 0 && (a = []), r.font === "boldsymbol" && e0(e, "Main-Bold", t).metrics ? Te(e, "Main-Bold", t, r, a.concat(["mathbf"])) : e === "\\" || de[t][e].font === "main" ? Te(e, "Main-Regular", t, r, a) : Te(e, "AMS-Regular", t, r, a.concat(["amsrm"]));
}, cs = function(e, t, r) {
  return r !== "textord" && e0(e, "Math-BoldItalic", t).metrics ? {
    fontName: "Math-BoldItalic",
    fontClass: "boldsymbol"
  } : {
    fontName: "Main-Bold",
    fontClass: "mathbf"
  };
}, t0 = function(e, t) {
  var r = e.type === "mathord" ? "mathord" : "textord", a = e.mode, s = e.text, n = ["mord"], l = t.font, h = t.fontFamily, u = t.fontWeight, m = t.fontShape, f = a === "math" || a === "text" && !!l, d = f ? l : h, v = "", w = "";
  if (s.charCodeAt(0) === 55349) {
    var y = hs(s);
    v = y.font, w = y[a + "Class"];
  }
  if (v)
    return Te(s, v, a, t, n.concat(w));
  if (d) {
    var x, T;
    if (d === "boldsymbol") {
      var C = cs(s, a, r);
      x = C.fontName, T = [C.fontClass];
    } else f ? (x = O0[l].fontName, T = [l]) : (x = _t(h, u, m), T = [h, u, m]);
    if (e0(s, x, a).metrics)
      return Te(s, x, a, t, n.concat(T));
    if (Object.prototype.hasOwnProperty.call(xi, s) && x.slice(0, 10) === "Typewriter") {
      for (var z = [], P = 0; P < s.length; P++)
        z.push(Te(s[P], x, a, t, n.concat(T)));
      return Qe(z);
    }
  }
  if (r === "mathord")
    return Te(s, "Math-Italic", a, t, n.concat(["mathnormal"]));
  if (r === "textord") {
    var A = de[a][s] && de[a][s].font;
    if (A === "ams") {
      var $ = _t("amsrm", u, m);
      return Te(s, $, a, t, n.concat("amsrm", u, m));
    } else if (A === "main" || !A) {
      var D = _t("textrm", u, m);
      return Te(s, D, a, t, n.concat(u, m));
    } else {
      var N = _t(A, u, m);
      return Te(s, N, a, t, n.concat(N, u, m));
    }
  } else
    throw new Error("unexpected type: " + r + " in makeOrd");
}, us = (i, e) => {
  if (it(i.classes) !== it(e.classes) || i.skew !== e.skew || i.maxFontSize !== e.maxFontSize || i.italic !== 0 && i.hasClass("mathnormal"))
    return !1;
  if (i.classes.length === 1) {
    var t = i.classes[0];
    if (t === "mbin" || t === "mord")
      return !1;
  }
  for (var r of Object.keys(i.style))
    if (i.style[r] !== e.style[r])
      return !1;
  for (var a of Object.keys(e.style))
    if (i.style[a] !== e.style[a])
      return !1;
  return !0;
}, wi = (i) => {
  for (var e = 0; e < i.length - 1; e++) {
    var t = i[e], r = i[e + 1];
    t instanceof Ie && r instanceof Ie && us(t, r) && (t.text += r.text, t.height = Math.max(t.height, r.height), t.depth = Math.max(t.depth, r.depth), t.italic = r.italic, i.splice(e + 1, 1), e--);
  }
  return i;
}, rr = function(e) {
  for (var t = 0, r = 0, a = 0, s = 0; s < e.children.length; s++) {
    var n = e.children[s];
    n.height > t && (t = n.height), n.depth > r && (r = n.depth), n.maxFontSize > a && (a = n.maxFontSize);
  }
  e.height = t, e.depth = r, e.maxFontSize = a;
}, R = function(e, t, r, a) {
  var s = new Tt(e, t, r, a);
  return rr(s), s;
}, st = (i, e, t, r) => new Tt(i, e, t, r), St = function(e, t, r) {
  var a = R([e], [], t);
  return a.height = Math.max(r || t.fontMetrics().defaultRuleThickness, t.minRuleThickness), a.style.borderBottomWidth = B(a.height), a.maxFontSize = 1, a;
}, ds = function(e, t, r, a) {
  var s = new Qt(e, t, r, a);
  return rr(s), s;
}, Qe = function(e) {
  var t = new Ct(e);
  return rr(t), t;
}, Mt = function(e, t) {
  return e instanceof Ct ? R([], [e], t) : e;
}, ms = function(e) {
  if (e.positionType === "individualShift") {
    for (var t = e.children, r = [t[0]], a = -t[0].shift - t[0].elem.depth, s = a, n = 1; n < t.length; n++) {
      var l = -t[n].shift - s - t[n].elem.depth, h = l - (t[n - 1].elem.height + t[n - 1].elem.depth);
      s = s + l, r.push({
        type: "kern",
        size: h
      }), r.push(t[n]);
    }
    return {
      children: r,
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
  for (var r = ms(e), a = r.children, s = r.depth, n = 0, l = 0; l < a.length; l++) {
    var h = a[l];
    if (h.type === "elem") {
      var u = h.elem;
      n = Math.max(n, u.maxFontSize, u.height);
    }
  }
  n += 2;
  var m = R(["pstrut"], []);
  m.style.height = B(n);
  for (var f = [], d = s, v = s, w = s, y = 0; y < a.length; y++) {
    var x = a[y];
    if (x.type === "kern")
      w += x.size;
    else {
      var T = x.elem, C = x.wrapperClasses || [], z = x.wrapperStyle || {}, P = R(C, [m, T], void 0, z);
      P.style.top = B(-n - w - T.depth), x.marginLeft && (P.style.marginLeft = x.marginLeft), x.marginRight && (P.style.marginRight = x.marginRight), f.push(P), w += T.height + T.depth;
    }
    d = Math.min(d, w), v = Math.max(v, w);
  }
  var A = R(["vlist"], f);
  A.style.height = B(v);
  var $;
  if (d < 0) {
    var D = R([], []), N = R(["vlist"], [D]);
    N.style.height = B(-d);
    var F = R(["vlist-s"], [new Ie("​")]);
    $ = [R(["vlist-r"], [A, F]), R(["vlist-r"], [N])];
  } else
    $ = [R(["vlist-r"], [A])];
  var H = R(["vlist-t"], $);
  return $.length === 2 && H.classes.push("vlist-t2"), H.height = v, H.depth = -d, H;
}, ki = (i, e) => {
  var t = R(["mspace"], [], e), r = ve(i, e);
  return t.style.marginRight = B(r), t;
}, _t = (i, e, t) => {
  var r, a;
  switch (i) {
    case "amsrm":
      r = "AMS";
      break;
    case "textrm":
      r = "Main";
      break;
    case "textsf":
      r = "SansSerif";
      break;
    case "texttt":
      r = "Typewriter";
      break;
    default:
      r = i;
  }
  return e === "textbf" && t === "textit" ? a = "BoldItalic" : e === "textbf" ? a = "Bold" : t === "textit" ? a = "Italic" : a = "Regular", r + "-" + a;
}, O0 = {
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
}, Si = {
  //   path, width, height
  vec: ["vec", 0.471, 0.714],
  // values from the font glyph
  oiintSize1: ["oiintSize1", 0.957, 0.499],
  // oval to overlay the integrand
  oiintSize2: ["oiintSize2", 1.472, 0.659],
  oiiintSize1: ["oiiintSize1", 1.304, 0.499],
  oiiintSize2: ["oiiintSize2", 1.98, 0.659]
}, Mi = function(e, t) {
  var r = Si[e], a = r[0], s = r[1], n = r[2], l = new at(a), h = new Ke([l], {
    width: B(s),
    height: B(n),
    // Override CSS rule `.katex svg { width: 100% }`
    style: "width:" + B(s),
    viewBox: "0 0 " + 1e3 * s + " " + 1e3 * n,
    preserveAspectRatio: "xMinYMin"
  }), u = st(["katex-overlay"], [h], t);
  return u.height = n, u.style.height = B(n), u.style.width = B(s), u;
}, pe = {
  number: 3,
  unit: "mu"
}, ut = {
  number: 4,
  unit: "mu"
}, Ye = {
  number: 5,
  unit: "mu"
}, ps = {
  mord: {
    mop: pe,
    mbin: ut,
    mrel: Ye,
    minner: pe
  },
  mop: {
    mord: pe,
    mop: pe,
    mrel: Ye,
    minner: pe
  },
  mbin: {
    mord: ut,
    mop: ut,
    mopen: ut,
    minner: ut
  },
  mrel: {
    mord: Ye,
    mop: Ye,
    mopen: Ye,
    minner: Ye
  },
  mopen: {},
  mclose: {
    mop: pe,
    mbin: ut,
    mrel: Ye,
    minner: pe
  },
  mpunct: {
    mord: pe,
    mop: pe,
    mrel: Ye,
    mopen: pe,
    mclose: pe,
    mpunct: pe,
    minner: pe
  },
  minner: {
    mord: pe,
    mop: pe,
    mbin: ut,
    mrel: Ye,
    mopen: pe,
    mpunct: pe,
    minner: pe
  }
}, fs = {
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
}, Ci = {}, Rt = {}, Pt = {};
function q(i) {
  for (var e = i.type, t = i.names, r = i.htmlBuilder, a = i.mathmlBuilder, s = 0; s < t.length; ++s)
    Ci[t[s]] = i;
  e && (r && (Rt[e] = r), a && (Pt[e] = a));
}
function ft(i) {
  var e = i.type, t = i.htmlBuilder, r = i.mathmlBuilder;
  t && (Rt[e] = t), r && (Pt[e] = r);
}
var It = function(e) {
  return e.type === "ordgroup" && e.body.length === 1 ? e.body[0] : e;
}, be = function(e) {
  return e.type === "ordgroup" ? e.body : [e];
}, gs = /* @__PURE__ */ new Set(["leftmost", "mbin", "mopen", "mrel", "mop", "mpunct"]), vs = /* @__PURE__ */ new Set(["rightmost", "mrel", "mclose", "mpunct"]), ys = {
  display: V.DISPLAY,
  text: V.TEXT,
  script: V.SCRIPT,
  scriptscript: V.SCRIPTSCRIPT
}, bs = {
  mord: "mord",
  mop: "mop",
  mbin: "mbin",
  mrel: "mrel",
  mopen: "mopen",
  mclose: "mclose",
  mpunct: "mpunct",
  minner: "minner"
}, Se = function(e, t, r, a) {
  a === void 0 && (a = [null, null]);
  for (var s = [], n = 0; n < e.length; n++) {
    var l = ee(e[n], t);
    if (l instanceof Ct) {
      var h = l.children;
      s.push(...h);
    } else
      s.push(l);
  }
  if (wi(s), !r)
    return s;
  var u = t;
  if (e.length === 1) {
    var m = e[0];
    m.type === "sizing" ? u = t.havingSize(m.size) : m.type === "styling" && (u = t.havingStyle(ys[m.style]));
  }
  var f = R([a[0] || "leftmost"], [], t), d = R([a[1] || "rightmost"], [], t), v = r === "root";
  return F0(s, (w, y) => {
    var x = y.classes[0], T = w.classes[0];
    x === "mbin" && vs.has(T) ? y.classes[0] = "mord" : T === "mbin" && gs.has(x) && (w.classes[0] = "mord");
  }, {
    node: f
  }, d, v), F0(s, (w, y) => {
    var x, T, C = G0(y), z = G0(w), P = C && z ? w.hasClass("mtight") ? (x = fs[C]) == null ? void 0 : x[z] : (T = ps[C]) == null ? void 0 : T[z] : null;
    if (P)
      return ki(P, u);
  }, {
    node: f
  }, d, v), s;
}, F0 = function(e, t, r, a, s) {
  a && e.push(a);
  for (var n = 0; n < e.length; n++) {
    var l = e[n], h = Ti(l);
    if (h) {
      F0(h.children, t, r, null, s);
      continue;
    }
    var u = !l.hasClass("mspace");
    if (u) {
      var m = t(l, r.node);
      m && (r.insertAfter ? r.insertAfter(m) : (e.unshift(m), n++));
    }
    u ? r.node = l : s && l.hasClass("katex-newline") && (r.node = R(["leftmost"])), r.insertAfter = /* @__PURE__ */ ((f) => (d) => {
      e.splice(f + 1, 0, d), n++;
    })(n);
  }
  a && e.pop();
}, Ti = function(e) {
  return e instanceof Ct || e instanceof Qt || e instanceof Tt && e.hasClass("enclosing") ? e : null;
}, H0 = function(e, t) {
  var r = Ti(e);
  if (r) {
    var a = r.children;
    if (a.length) {
      if (t === "right")
        return H0(a[a.length - 1], "right");
      if (t === "left")
        return H0(a[0], "left");
    }
  }
  return e;
}, G0 = function(e, t) {
  if (!e)
    return null;
  t && (e = H0(e, t));
  var r = e.classes[0];
  return bs[r] || null;
}, Dt = function(e, t) {
  var r = ["nulldelimiter"].concat(e.baseSizingClasses());
  return R(t.concat(r));
}, ee = function(e, t, r) {
  if (!e)
    return R();
  if (Rt[e.type]) {
    var a = Rt[e.type](e, t);
    if (r && t.size !== r.size) {
      a = R(t.sizingClasses(r), [a], t);
      var s = t.sizeMultiplier / r.sizeMultiplier;
      a.height *= s, a.depth *= s;
    }
    return a;
  } else
    throw new I("Got group of unknown type: '" + e.type + "'");
};
function Vt(i, e) {
  var t = R(["katex-base"], i, e), r = R(["katex-strut"]);
  return r.style.height = B(t.height + t.depth), t.depth && (r.style.verticalAlign = B(-t.depth)), t.children.unshift(r), t;
}
function U0(i, e) {
  var t = null;
  i.length === 1 && i[0].type === "tag" && (t = i[0].tag, i = i[0].body);
  var r = Se(i, e, "root"), a;
  r.length === 2 && r[1].hasClass("katex-tag") && (a = r.pop());
  for (var s = [], n = [], l = 0; l < r.length; l++)
    if (n.push(r[l]), r[l].hasClass("mbin") || r[l].hasClass("mrel") || r[l].hasClass("allowbreak")) {
      for (var h = !1; l < r.length - 1 && r[l + 1].hasClass("mspace") && !r[l + 1].hasClass("katex-newline"); )
        l++, n.push(r[l]), r[l].hasClass("nobreak") && (h = !0);
      h || (s.push(Vt(n, e)), n = []);
    } else r[l].hasClass("katex-newline") && (n.pop(), n.length > 0 && (s.push(Vt(n, e)), n = []), s.push(r[l]));
  n.length > 0 && s.push(Vt(n, e));
  var u;
  t ? (u = Vt(Se(t, e, !0), e), u.classes = ["katex-tag"], s.push(u)) : a && s.push(a);
  var m = R(["katex-html"], s);
  if (m.setAttribute("aria-hidden", "true"), u) {
    var f = u.children[0];
    f.style.height = B(m.height + m.depth), m.depth && (f.style.verticalAlign = B(-m.depth));
  }
  return m;
}
function Ai(i) {
  return new Ct(i);
}
class L {
  constructor(e, t, r) {
    this.type = void 0, this.attributes = void 0, this.children = void 0, this.classes = void 0, this.type = e, this.attributes = {}, this.children = t || [], this.classes = r || [];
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
      var r = t[0], a = t[1];
      e.setAttribute(r, a);
    }
    this.classes.length > 0 && (e.className = it(this.classes));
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
      var r = t[0], a = t[1];
      e += " " + r + '="', e += Me(a), e += '"';
    }
    this.classes.length > 0 && (e += ' class ="' + Me(it(this.classes)) + '"'), e += ">";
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
    return Me(this.toText());
  }
  /**
   * Converts the text node into a string
   * (representing the text itself).
   */
  toText() {
    return this.text;
  }
}
class zi {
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
    return e.setAttribute("width", B(this.width)), e;
  }
  /**
   * Converts the math node into an HTML markup string.
   */
  toMarkup() {
    return this.character ? "<mtext>" + this.character + "</mtext>" : '<mspace width="' + B(this.width) + '"/>';
  }
  /**
   * Converts the math node into a string, similar to innerText.
   */
  toText() {
    return this.character ? this.character : " ";
  }
}
var xs = /* @__PURE__ */ new Set(["\\imath", "\\jmath"]), ws = /* @__PURE__ */ new Set(["mrow", "mtable"]), Fe = function(e, t, r) {
  var a, s;
  return de[t][e] && de[t][e].replace && e.charCodeAt(0) !== 55349 && !(Object.prototype.hasOwnProperty.call(xi, e) && ((r == null || (a = r.fontFamily) == null ? void 0 : a.slice(4, 6)) === "tt" || (r == null || (s = r.font) == null ? void 0 : s.slice(4, 6)) === "tt")) && (e = de[t][e].replace), new xe(e);
}, ir = function(e) {
  return e.length === 1 ? e[0] : new L("mrow", e);
}, ks = {
  mathit: "italic",
  boldsymbol: (i) => i.type === "textord" ? "bold" : "bold-italic",
  mathbf: "bold",
  mathbb: "double-struck",
  mathsfit: "sans-serif-italic",
  mathfrak: "fraktur",
  mathscr: "script",
  mathcal: "script",
  mathsf: "sans-serif",
  mathtt: "monospace"
}, ar = (i, e) => {
  if (i.mode === "text") {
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
  var r = i.mode, a = ks[t];
  if (a)
    return typeof a == "function" ? a(i) : a;
  var s = i.text;
  if (xs.has(s))
    return null;
  if (de[r][s]) {
    var n = de[r][s].replace;
    n && (s = n);
  }
  var l = O0[t].fontName;
  return er(s, l, r) ? O0[t].variant : null;
};
function b0(i) {
  if (!i)
    return !1;
  if (i.type === "mi" && i.children.length === 1) {
    var e = i.children[0];
    return e instanceof xe && e.text === ".";
  } else if (i.type === "mo" && i.children.length === 1 && i.getAttribute("separator") === "true" && i.getAttribute("lspace") === "0em" && i.getAttribute("rspace") === "0em") {
    var t = i.children[0];
    return t instanceof xe && t.text === ",";
  } else
    return !1;
}
var Le = function(e, t, r) {
  if (e.length === 1) {
    var a = se(e[0], t);
    return r && a instanceof L && a.type === "mo" && (a.setAttribute("lspace", "0em"), a.setAttribute("rspace", "0em")), [a];
  }
  for (var s = [], n, l = 0; l < e.length; l++) {
    var h = se(e[l], t);
    if (h instanceof L && n instanceof L) {
      if (h.type === "mtext" && n.type === "mtext" && h.getAttribute("mathvariant") === n.getAttribute("mathvariant")) {
        n.children.push(...h.children);
        continue;
      } else if (h.type === "mn" && n.type === "mn") {
        n.children.push(...h.children);
        continue;
      } else if (b0(h) && n.type === "mn") {
        n.children.push(...h.children);
        continue;
      } else if (h.type === "mn" && b0(n))
        h.children = [...n.children, ...h.children], s.pop();
      else if ((h.type === "msup" || h.type === "msub") && h.children.length >= 1 && (n.type === "mn" || b0(n))) {
        var u = h.children[0];
        u instanceof L && u.type === "mn" && (u.children = [...n.children, ...u.children], s.pop());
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
}, nt = function(e, t, r) {
  return ir(Le(e, t, r));
}, se = function(e, t) {
  if (!e)
    return new L("mrow");
  if (Pt[e.type])
    return Pt[e.type](e, t);
  throw new I("Got group of unknown type: '" + e.type + "'");
};
function qr(i, e, t, r, a) {
  var s = Le(i, t), n;
  s.length === 1 && s[0] instanceof L && ws.has(s[0].type) ? n = s[0] : n = new L("mrow", s);
  var l = new L("annotation", [new xe(e)]);
  l.setAttribute("encoding", "application/x-tex");
  var h = new L("semantics", [n, l]), u = new L("math", [h]);
  u.setAttribute("xmlns", "http://www.w3.org/1998/Math/MathML"), r && u.setAttribute("display", "block");
  var m = a ? "katex" : "katex-mathml";
  return R([m], [u]);
}
var Ss = [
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
], Or = [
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
], Fr = function(e, t) {
  return t.size < 2 ? e : Ss[e - 1][t.size - 1];
};
class Xe {
  constructor(e) {
    this.style = void 0, this.color = void 0, this.size = void 0, this.textSize = void 0, this.phantom = void 0, this.font = void 0, this.fontFamily = void 0, this.fontWeight = void 0, this.fontShape = void 0, this.sizeMultiplier = void 0, this.maxSize = void 0, this.minRuleThickness = void 0, this._fontMetrics = void 0, this.style = e.style, this.color = e.color, this.size = e.size || Xe.BASESIZE, this.textSize = e.textSize || this.size, this.phantom = !!e.phantom, this.font = e.font || "", this.fontFamily = e.fontFamily || "", this.fontWeight = e.fontWeight || "", this.fontShape = e.fontShape || "", this.sizeMultiplier = Or[this.size - 1], this.maxSize = e.maxSize, this.minRuleThickness = e.minRuleThickness, this._fontMetrics = void 0;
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
    return Object.assign(t, e), new Xe(t);
  }
  /**
   * Return an options object with the given style. If `this.style === style`,
   * returns `this`.
   */
  havingStyle(e) {
    return this.style === e ? this : this.extend({
      style: e,
      size: Fr(this.textSize, e)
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
      sizeMultiplier: Or[e - 1]
    });
  }
  /**
   * Like `this.havingSize(BASESIZE).havingStyle(style)`. If `style` is omitted,
   * changes to at least `\textstyle`.
   */
  havingBaseStyle(e) {
    e = e || this.style.text();
    var t = Fr(Xe.BASESIZE, e);
    return this.size === t && this.textSize === Xe.BASESIZE && this.style === e ? this : this.extend({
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
    return this.size !== Xe.BASESIZE ? ["katex-sizing", "reset-size" + this.size, "size" + Xe.BASESIZE] : [];
  }
  /**
   * Return the font metrics for this size.
   */
  fontMetrics() {
    return this._fontMetrics || (this._fontMetrics = ns(this.size)), this._fontMetrics;
  }
  /**
   * Gets the CSS color of the current options object
   */
  getColor() {
    return this.phantom ? "transparent" : this.color;
  }
}
Xe.BASESIZE = 6;
var $i = function(e) {
  return new Xe({
    style: e.displayMode ? V.DISPLAY : V.TEXT,
    maxSize: e.maxSize,
    minRuleThickness: e.minRuleThickness
  });
}, Ei = function(e, t) {
  if (t.displayMode) {
    var r = ["katex-display"];
    t.leqno && r.push("leqno"), t.fleqn && r.push("fleqn"), e = R(r, [e]);
  }
  return e;
}, Ms = function(e, t, r) {
  var a = $i(r), s;
  if (r.output === "mathml")
    return qr(e, t, a, r.displayMode, !0);
  if (r.output === "html") {
    var n = U0(e, a);
    s = R(["katex"], [n]);
  } else {
    var l = qr(e, t, a, r.displayMode, !1), h = U0(e, a);
    s = R(["katex"], [l, h]);
  }
  return Ei(s, r);
}, Cs = function(e, t, r) {
  var a = $i(r), s = U0(e, a), n = R(["katex"], [s]);
  return Ei(n, r);
}, Ts = {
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
}, r0 = function(e) {
  var t = new L("mo", [new xe(Ts[e.replace(/^\\/, "")])]);
  return t.setAttribute("stretchy", "true"), t;
}, As = {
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
}, zs = /* @__PURE__ */ new Set(["widehat", "widecheck", "widetilde", "utilde"]), i0 = function(e, t) {
  function r() {
    var h = 4e5, u = e.label.slice(1);
    if (zs.has(u) && "base" in e) {
      var m = e.base.type === "ordgroup" ? e.base.body.length : 1, f, d, v;
      if (m > 5)
        u === "widehat" || u === "widecheck" ? (f = 420, h = 2364, v = 0.42, d = u + "4") : (f = 312, h = 2340, v = 0.34, d = "tilde4");
      else {
        var w = [1, 1, 2, 2, 3, 3][m];
        u === "widehat" || u === "widecheck" ? (h = [0, 1062, 2364, 2364, 2364][w], f = [0, 239, 300, 360, 420][w], v = [0, 0.24, 0.3, 0.3, 0.36, 0.42][w], d = u + w) : (h = [0, 600, 1033, 2339, 2340][w], f = [0, 260, 286, 306, 312][w], v = [0, 0.26, 0.286, 0.3, 0.306, 0.34][w], d = "tilde" + w);
      }
      var y = new at(d), x = new Ke([y], {
        width: "100%",
        height: B(v),
        viewBox: "0 0 " + h + " " + f,
        preserveAspectRatio: "none"
      });
      return {
        span: st([], [x], t),
        minWidth: 0,
        height: v
      };
    } else {
      var T = [], C = As[u];
      if (!C)
        throw new Error('No SVG data for "' + u + '".');
      var z = C[0], P = C[1], A = C[2], $ = A / 1e3, D = z.length, N, F;
      if (D === 1) {
        if (C.length !== 4)
          throw new Error('Expected 4-tuple for single-path SVG data "' + u + '".');
        N = ["hide-tail"], F = [C[3]];
      } else if (D === 2)
        N = ["halfarrow-left", "halfarrow-right"], F = ["xMinYMin", "xMaxYMin"];
      else if (D === 3)
        N = ["brace-left", "brace-center", "brace-right"], F = ["xMinYMin", "xMidYMin", "xMaxYMin"];
      else
        throw new Error(`Correct katexImagesData or update code here to support
                    ` + D + " children.");
      for (var H = 0; H < D; H++) {
        var Q = new at(z[H]), U = new Ke([Q], {
          width: "400em",
          height: B($),
          viewBox: "0 0 " + h + " " + A,
          preserveAspectRatio: F[H] + " slice"
        }), Z = st([N[H]], [U], t);
        if (D === 1)
          return {
            span: Z,
            minWidth: P,
            height: $
          };
        Z.style.height = B($), T.push(Z);
      }
      return {
        span: R(["katex-stretchy"], T, t),
        minWidth: P,
        height: $
      };
    }
  }
  var a = r(), s = a.span, n = a.minWidth, l = a.height;
  return s.height = l, s.style.height = B(l), n > 0 && (s.style.minWidth = B(n)), s;
}, $s = function(e, t, r, a, s) {
  var n, l = e.height + e.depth + r + a;
  if (/fbox|color|angl/.test(t)) {
    if (n = R(["katex-stretchy", t], [], s), t === "fbox") {
      var h = s.color && s.getColor();
      h && (n.style.borderColor = h);
    }
  } else {
    var u = [];
    /^[bx]cancel$/.test(t) && u.push(new I0({
      x1: "0",
      y1: "0",
      x2: "100%",
      y2: "100%",
      "stroke-width": "0.046em"
    })), /^x?cancel$/.test(t) && u.push(new I0({
      x1: "0",
      y1: "100%",
      x2: "100%",
      y2: "0",
      "stroke-width": "0.046em"
    }));
    var m = new Ke(u, {
      width: "100%",
      height: B(l)
    });
    n = st([], [m], s);
  }
  return n.height = l, n.style.height = B(l), n;
}, Es = ["bin", "close", "inner", "open", "punct", "rel"], Rs = ["accent-token", "mathord", "op-token", "spacing", "textord"], Ps = new Set(Es), Is = new Set(Rs);
function Ds(i) {
  return Ps.has(i);
}
function K(i, e) {
  if (!i || i.type !== e)
    throw new Error("Expected node of type " + e + ", but got " + (i ? "node of type " + i.type : String(i)));
  return i;
}
function a0(i) {
  var e = s0(i);
  if (!e)
    throw new Error("Expected node of symbol group type, but got " + (i ? "node of type " + i.type : String(i)));
  return e;
}
function s0(i) {
  return i.type === "atom" || Is.has(i.type) ? i : null;
}
function sr(i, e, t) {
  var r = "";
  for (var a of i.body)
    if (a.type === "textord")
      r += a.text;
    else if (t && a.type === "spacing" && a.text === " ")
      r += " ";
    else
      throw new I(e, i);
  return r;
}
var Ri = (i) => {
  if (i instanceof Ie)
    return i;
  if (as(i) && i.children.length === 1)
    return Ri(i.children[0]);
}, Pi = (i, e) => {
  var t, r, a;
  i && i.type === "supsub" ? (r = K(i.base, "accent"), t = r.base, i.base = t, a = is(ee(i, e)), i.base = r) : (r = K(i, "accent"), t = r.base);
  var s = ee(t, e.havingCrampedStyle()), n = r.isShifty && Ze(t), l = 0;
  if (n) {
    var h, u;
    l = (h = (u = Ri(s)) == null ? void 0 : u.skew) != null ? h : 0;
  }
  var m = r.label === "\\c", f = m ? s.height + s.depth : Math.min(s.height, e.fontMetrics().xHeight), d;
  if (r.isStretchy)
    d = i0(r, e), d = te({
      positionType: "firstBaseline",
      children: [{
        type: "elem",
        elem: s
      }, {
        type: "elem",
        elem: d,
        wrapperClasses: ["svg-align"],
        wrapperStyle: l > 0 ? {
          width: "calc(100% - " + B(2 * l) + ")",
          marginLeft: B(2 * l)
        } : void 0
      }]
    });
  else {
    var v, w;
    r.label === "\\vec" ? (v = Mi("vec", e), w = Si.vec[1]) : (v = t0({
      type: "textord",
      mode: r.mode,
      text: r.label
    }, e), v = rs(v), v.italic = 0, w = v.width, m && (f += v.depth)), d = R(["accent-body"], [v]);
    var y = r.label === "\\textcircled";
    y && (d.classes.push("accent-full"), f = s.height);
    var x = l;
    y || (x -= w / 2), d.style.left = B(x), r.label === "\\textcircled" && (d.style.top = ".2em"), d = te({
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
  var T = R(["mord", "katex-accent"], [d], e);
  return a ? (a.children[0] = T, a.height = Math.max(T.height, a.height), a.classes[0] = "mord", a) : T;
}, Ls = (i, e) => {
  var t = i.isStretchy ? r0(i.label) : new L("mo", [Fe(i.label, i.mode)]), r = new L("mover", [se(i.base, e), t]);
  return r.setAttribute("accent", "true"), r;
}, Bs = new RegExp(["\\acute", "\\grave", "\\ddot", "\\tilde", "\\bar", "\\breve", "\\check", "\\hat", "\\vec", "\\dot", "\\mathring"].map((i) => "\\" + i).join("|"));
q({
  type: "accent",
  names: ["\\acute", "\\grave", "\\ddot", "\\tilde", "\\bar", "\\breve", "\\check", "\\hat", "\\vec", "\\dot", "\\mathring", "\\widecheck", "\\widehat", "\\widetilde", "\\overrightarrow", "\\overleftarrow", "\\Overrightarrow", "\\overleftrightarrow", "\\overgroup", "\\overlinesegment", "\\overleftharpoon", "\\overrightharpoon"],
  numArgs: 1,
  handler: (i, e) => {
    var t = It(e[0]), r = !Bs.test(i.funcName), a = !r || i.funcName === "\\widehat" || i.funcName === "\\widetilde" || i.funcName === "\\widecheck";
    return {
      type: "accent",
      mode: i.parser.mode,
      label: i.funcName,
      isStretchy: r,
      isShifty: a,
      base: t
    };
  },
  htmlBuilder: Pi,
  mathmlBuilder: Ls
});
q({
  type: "accent",
  names: ["\\'", "\\`", "\\^", "\\~", "\\=", "\\u", "\\.", '\\"', "\\c", "\\r", "\\H", "\\v", "\\textcircled"],
  numArgs: 1,
  allowedInText: !0,
  allowedInMath: !0,
  // unless in strict mode
  argTypes: ["primitive"],
  handler: (i, e) => {
    var t = e[0], r = i.parser.mode;
    return r === "math" && (i.parser.settings.reportNonstrict("mathVsTextAccents", "LaTeX's accent " + i.funcName + " works only in text mode"), r = "text"), {
      type: "accent",
      mode: r,
      label: i.funcName,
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
  handler: (i, e) => {
    var t = i.parser, r = i.funcName, a = e[0];
    return {
      type: "accentUnder",
      mode: t.mode,
      label: r,
      base: a
    };
  },
  htmlBuilder: (i, e) => {
    var t = ee(i.base, e), r = i0(i, e), a = i.label === "\\utilde" ? 0.12 : 0, s = te({
      positionType: "top",
      positionData: t.height,
      children: [{
        type: "elem",
        elem: r,
        wrapperClasses: ["svg-align"]
      }, {
        type: "kern",
        size: a
      }, {
        type: "elem",
        elem: t
      }]
    });
    return R(["mord", "accentunder"], [s], e);
  },
  mathmlBuilder: (i, e) => {
    var t = r0(i.label), r = new L("munder", [se(i.base, e), t]);
    return r.setAttribute("accentunder", "true"), r;
  }
});
var Wt = (i) => {
  var e = new L("mpadded", i ? [i] : []);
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
  handler(i, e, t) {
    var r = i.parser, a = i.funcName;
    return {
      type: "xArrow",
      mode: r.mode,
      label: a,
      body: e[0],
      below: t[0]
    };
  },
  htmlBuilder(i, e) {
    var t = e.style, r = e.havingStyle(t.sup()), a = Mt(ee(i.body, r, e), e), s = i.label.slice(0, 2) === "\\x" ? "x" : "cd";
    a.classes.push(s + "-arrow-pad");
    var n;
    i.below && (r = e.havingStyle(t.sub()), n = Mt(ee(i.below, r, e), e), n.classes.push(s + "-arrow-pad"));
    var l = i0(i, e), h = -e.fontMetrics().axisHeight + 0.5 * l.height, u = -e.fontMetrics().axisHeight - 0.5 * l.height - 0.111;
    (a.depth > 0.25 || i.label === "\\xleftequilibrium") && (u -= a.depth);
    var m;
    if (n) {
      var f = -e.fontMetrics().axisHeight + n.height + 0.5 * l.height + 0.111;
      m = te({
        positionType: "individualShift",
        children: [{
          type: "elem",
          elem: a,
          shift: u
        }, {
          type: "elem",
          elem: l,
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
          elem: l,
          shift: h,
          wrapperClasses: ["svg-align"]
        }]
      });
    return R(["mrel", "x-arrow"], [m], e);
  },
  mathmlBuilder(i, e) {
    var t = r0(i.label);
    t.setAttribute("minsize", i.label.charAt(0) === "x" ? "1.75em" : "3.0em");
    var r;
    if (i.body) {
      var a = Wt(se(i.body, e));
      if (i.below) {
        var s = Wt(se(i.below, e));
        r = new L("munderover", [t, s, a]);
      } else
        r = new L("mover", [t, a]);
    } else if (i.below) {
      var n = Wt(se(i.below, e));
      r = new L("munder", [t, n]);
    } else
      r = Wt(), r = new L("mover", [t, r]);
    return r;
  }
});
function Ns(i, e) {
  var t = Se(i.body, e, !0);
  return R([i.mclass], t, e);
}
function qs(i, e) {
  var t, r = Le(i.body, e);
  return i.mclass === "minner" ? t = new L("mpadded", r) : i.mclass === "mord" ? i.isCharacterBox ? (t = r[0], t.type = "mi") : t = new L("mi", r) : (i.isCharacterBox ? (t = r[0], t.type = "mo") : t = new L("mo", r), i.mclass === "mbin" ? (t.attributes.lspace = "0.22em", t.attributes.rspace = "0.22em") : i.mclass === "mpunct" ? (t.attributes.lspace = "0em", t.attributes.rspace = "0.17em") : (i.mclass === "mopen" || i.mclass === "mclose") && (t.attributes.lspace = "0em", t.attributes.rspace = "0em")), t;
}
q({
  type: "mclass",
  names: ["\\mathord", "\\mathbin", "\\mathrel", "\\mathopen", "\\mathclose", "\\mathpunct", "\\mathinner"],
  numArgs: 1,
  primitive: !0,
  handler(i, e) {
    var t = i.parser, r = i.funcName, a = e[0];
    return {
      type: "mclass",
      mode: t.mode,
      mclass: "m" + r.slice(5),
      body: be(a),
      isCharacterBox: Ze(a)
    };
  },
  htmlBuilder: Ns,
  mathmlBuilder: qs
});
var n0 = (i) => {
  var e = i.type === "ordgroup" && i.body.length ? i.body[0] : i;
  return e.type === "atom" && (e.family === "bin" || e.family === "rel") ? "m" + e.family : "mord";
};
q({
  type: "mclass",
  names: ["\\@binrel"],
  numArgs: 2,
  handler(i, e) {
    var t = i.parser;
    return {
      type: "mclass",
      mode: t.mode,
      mclass: n0(e[0]),
      body: be(e[1]),
      isCharacterBox: Ze(e[1])
    };
  }
});
q({
  type: "mclass",
  names: ["\\stackrel", "\\overset", "\\underset"],
  numArgs: 2,
  handler(i, e) {
    var t = i.parser, r = i.funcName, a = e[1], s = e[0], n;
    r !== "\\stackrel" ? n = n0(a) : n = "mrel";
    var l = {
      type: "op",
      mode: a.mode,
      limits: !0,
      alwaysHandleSupSub: !0,
      parentIsSupSub: !1,
      symbol: !1,
      suppressBaseShift: r !== "\\stackrel",
      body: be(a)
    }, h = r === "\\underset" ? {
      type: "supsub",
      mode: s.mode,
      base: l,
      sub: s
    } : {
      type: "supsub",
      mode: s.mode,
      base: l,
      sup: s
    };
    return {
      type: "mclass",
      mode: t.mode,
      mclass: n,
      body: [h],
      isCharacterBox: Ze(h)
    };
  }
});
q({
  type: "pmb",
  names: ["\\pmb"],
  numArgs: 1,
  allowedInText: !0,
  handler(i, e) {
    var t = i.parser;
    return {
      type: "pmb",
      mode: t.mode,
      mclass: n0(e[0]),
      body: be(e[0])
    };
  },
  htmlBuilder(i, e) {
    var t = Se(i.body, e, !0), r = R([i.mclass], t, e);
    return r.style.textShadow = "0.02em 0.01em 0.04px", r;
  },
  mathmlBuilder(i, e) {
    var t = Le(i.body, e), r = new L("mstyle", t);
    return r.setAttribute("style", "text-shadow: 0.02em 0.01em 0.04px"), r;
  }
});
var Os = {
  ">": "\\\\cdrightarrow",
  "<": "\\\\cdleftarrow",
  "=": "\\\\cdlongequal",
  A: "\\uparrow",
  V: "\\downarrow",
  "|": "\\Vert",
  ".": "no arrow"
}, Hr = () => ({
  type: "styling",
  body: [],
  mode: "math",
  style: "display",
  resetFont: !0
}), Gr = (i) => i.type === "textord" && i.text === "@", Fs = (i, e) => (i.type === "mathord" || i.type === "atom") && i.text === e;
function Hs(i, e, t) {
  var r = Os[i];
  switch (r) {
    case "\\\\cdrightarrow":
    case "\\\\cdleftarrow":
      return t.callFunction(r, [e[0]], [e[1]]);
    case "\\uparrow":
    case "\\downarrow": {
      var a = t.callFunction("\\\\cdleft", [e[0]], []), s = {
        type: "atom",
        text: r,
        mode: "math",
        family: "rel"
      }, n = t.callFunction("\\Big", [s], []), l = t.callFunction("\\\\cdright", [e[1]], []), h = {
        type: "ordgroup",
        mode: "math",
        body: [a, n, l]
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
function Gs(i) {
  var e = [];
  for (i.gullet.beginGroup(), i.gullet.macros.set("\\cr", "\\\\\\relax"), i.gullet.beginGroup(); ; ) {
    e.push(i.parseExpression(!1, "\\\\")), i.gullet.endGroup(), i.gullet.beginGroup();
    var t = i.fetch().text;
    if (t === "&" || t === "\\\\")
      i.consume();
    else if (t === "\\end") {
      e[e.length - 1].length === 0 && e.pop();
      break;
    } else
      throw new I("Expected \\\\ or \\cr or \\end", i.nextToken);
  }
  for (var r = [], a = [r], s = 0; s < e.length; s++) {
    for (var n = e[s], l = Hr(), h = 0; h < n.length; h++)
      if (!Gr(n[h]))
        l.body.push(n[h]);
      else {
        r.push(l), h += 1;
        var u = a0(n[h]).text, m = new Array(2);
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
              if (Fs(n[v], u)) {
                d = !1, h = v;
                break;
              }
              if (Gr(n[v]))
                throw new I("Missing a " + u + " character to complete a CD arrow.", n[v]);
              m[f].body.push(n[v]);
            }
            if (d)
              throw new I("Missing a " + u + " character to complete a CD arrow.", n[h]);
          }
        else
          throw new I('Expected one of "<>AV=|." after @', n[h]);
        var w = Hs(u, m, i), y = {
          type: "styling",
          body: [w],
          mode: "math",
          style: "display",
          // CD is always displaystyle.
          resetFont: !0
        };
        r.push(y), l = Hr();
      }
    s % 2 === 0 ? r.push(l) : r.shift(), r = [], a.push(r);
  }
  i.gullet.endGroup(), i.gullet.endGroup();
  var x = new Array(a[0].length).fill({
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
    cols: x,
    colSeparationType: "CD",
    hLinesBeforeRow: new Array(a.length + 1).fill([])
  };
}
q({
  type: "cdlabel",
  names: ["\\\\cdleft", "\\\\cdright"],
  numArgs: 1,
  handler(i, e) {
    var t = i.parser, r = i.funcName;
    return {
      type: "cdlabel",
      mode: t.mode,
      side: r.slice(4),
      label: e[0]
    };
  },
  htmlBuilder(i, e) {
    var t = e.havingStyle(e.style.sup()), r = Mt(ee(i.label, t, e), e);
    return r.classes.push("cd-label-" + i.side), r.style.bottom = B(0.8 - r.depth), r.height = 0, r.depth = 0, r;
  },
  mathmlBuilder(i, e) {
    var t = new L("mrow", [se(i.label, e)]);
    return t = new L("mpadded", [t]), t.setAttribute("width", "0"), i.side === "left" && t.setAttribute("lspace", "-1width"), t.setAttribute("voffset", "0.7em"), t = new L("mstyle", [t]), t.setAttribute("displaystyle", "false"), t.setAttribute("scriptlevel", "1"), t;
  }
});
q({
  type: "cdlabelparent",
  names: ["\\\\cdparent"],
  numArgs: 1,
  handler(i, e) {
    var t = i.parser;
    return {
      type: "cdlabelparent",
      mode: t.mode,
      fragment: e[0]
    };
  },
  htmlBuilder(i, e) {
    var t = Mt(ee(i.fragment, e), e);
    return t.classes.push("cd-vert-arrow"), t;
  },
  mathmlBuilder(i, e) {
    return new L("mrow", [se(i.fragment, e)]);
  }
});
q({
  type: "textord",
  names: ["\\@char"],
  numArgs: 1,
  allowedInText: !0,
  handler(i, e) {
    var t = i.parser, r = K(e[0], "ordgroup"), a = sr(r, "\\@char has non-numeric argument"), s = parseInt(a), n;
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
var Us = (i, e) => {
  var t = Se(i.body, e.withColor(i.color), !1);
  return Qe(t);
}, _s = (i, e) => {
  var t = Le(i.body, e.withColor(i.color)), r = new L("mstyle", t);
  return r.setAttribute("mathcolor", i.color), r;
};
q({
  type: "color",
  names: ["\\textcolor"],
  numArgs: 2,
  allowedInText: !0,
  argTypes: ["color", "original"],
  handler(i, e) {
    var t = i.parser, r = K(e[0], "color-token").color, a = e[1];
    return {
      type: "color",
      mode: t.mode,
      color: r,
      body: be(a)
    };
  },
  htmlBuilder: Us,
  mathmlBuilder: _s
});
q({
  type: "color",
  names: ["\\color"],
  numArgs: 1,
  allowedInText: !0,
  argTypes: ["color"],
  handler(i, e) {
    var t = i.parser, r = i.breakOnTokenText, a = K(e[0], "color-token").color;
    t.gullet.macros.set("\\current@color", a);
    var s = t.parseExpression(!0, r);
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
  handler(i, e, t) {
    var r = i.parser, a = r.gullet.future().text === "[" ? r.parseSizeGroup(!0) : null, s = !r.settings.displayMode || !r.settings.useStrictBehavior("newLineInDisplayMode", "In LaTeX, \\\\ or \\newline does nothing in display mode");
    return {
      type: "cr",
      mode: r.mode,
      newLine: s,
      size: a && K(a, "size").value
    };
  },
  // The following builders are called only at the top level,
  // not within tabular/array environments.
  htmlBuilder(i, e) {
    var t = R(["mspace"], [], e);
    return i.newLine && (t.classes.push("katex-newline"), i.size && (t.style.marginTop = B(ve(i.size, e)))), t;
  },
  mathmlBuilder(i, e) {
    var t = new L("mspace");
    return i.newLine && (t.setAttribute("linebreak", "newline"), i.size && t.setAttribute("height", B(ve(i.size, e)))), t;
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
}, Ii = (i) => {
  var e = i.text;
  if (/^(?:[\\{}$&#^_]|EOF)$/.test(e))
    throw new I("Expected a control sequence", i);
  return e;
}, Vs = (i) => {
  var e = i.gullet.popToken();
  return e.text === "=" && (e = i.gullet.popToken(), e.text === " " && (e = i.gullet.popToken())), e;
}, Di = (i, e, t, r) => {
  var a = i.gullet.macros.get(t.text);
  a == null && (t.noexpand = !0, a = {
    tokens: [t],
    numArgs: 0,
    // reproduce the same behavior in expansion
    unexpandable: !i.gullet.isExpandable(t.text)
  }), i.gullet.macros.set(e, a, r);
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
  handler(i) {
    var e = i.parser, t = i.funcName;
    e.consumeSpaces();
    var r = e.fetch();
    if (_0[r.text])
      return (t === "\\global" || t === "\\\\globallong") && (r.text = _0[r.text]), K(e.parseFunction(), "internal");
    throw new I("Invalid token after macro prefix", r);
  }
});
q({
  type: "internal",
  names: ["\\def", "\\gdef", "\\edef", "\\xdef"],
  numArgs: 0,
  allowedInText: !0,
  primitive: !0,
  handler(i) {
    var e = i.parser, t = i.funcName, r = e.gullet.popToken(), a = r.text;
    if (/^(?:[\\{}$&#^_]|EOF)$/.test(a))
      throw new I("Expected a control sequence", r);
    for (var s = 0, n, l = [[]]; e.gullet.future().text !== "{"; )
      if (r = e.gullet.popToken(), r.text === "#") {
        if (e.gullet.future().text === "{") {
          n = e.gullet.future(), l[s].push("{");
          break;
        }
        if (r = e.gullet.popToken(), !/^[1-9]$/.test(r.text))
          throw new I('Invalid argument number "' + r.text + '"');
        if (parseInt(r.text) !== s + 1)
          throw new I('Argument number "' + r.text + '" out of order');
        s++, l.push([]);
      } else {
        if (r.text === "EOF")
          throw new I("Expected a macro definition");
        l[s].push(r.text);
      }
    var h = e.gullet.consumeArg(), u = h.tokens;
    return n && u.unshift(n), (t === "\\edef" || t === "\\xdef") && (u = e.gullet.expandTokens(u), u.reverse()), e.gullet.macros.set(a, {
      tokens: u,
      numArgs: s,
      delimiters: l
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
  handler(i) {
    var e = i.parser, t = i.funcName, r = Ii(e.gullet.popToken());
    e.gullet.consumeSpaces();
    var a = Vs(e);
    return Di(e, r, a, t === "\\\\globallet"), {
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
  handler(i) {
    var e = i.parser, t = i.funcName, r = Ii(e.gullet.popToken()), a = e.gullet.popToken(), s = e.gullet.popToken();
    return Di(e, r, s, t === "\\\\globalfuture"), e.gullet.pushToken(s), e.gullet.pushToken(a), {
      type: "internal",
      mode: e.mode
    };
  }
});
var zt = function(e, t, r) {
  var a = de.math[e] && de.math[e].replace, s = er(a || e, t, r);
  if (!s)
    throw new Error("Unsupported symbol " + e + " and font size " + t + ".");
  return s;
}, nr = function(e, t, r, a) {
  var s = r.havingBaseStyle(t), n = R(a.concat(s.sizingClasses(r)), [e], r), l = s.sizeMultiplier / r.sizeMultiplier;
  return n.height *= l, n.depth *= l, n.maxFontSize = s.sizeMultiplier, n;
}, Li = function(e, t, r) {
  var a = t.havingBaseStyle(r), s = (1 - t.sizeMultiplier / a.sizeMultiplier) * t.fontMetrics().axisHeight;
  e.classes.push("delimcenter"), e.style.top = B(s), e.height -= s, e.depth += s;
}, Ws = function(e, t, r, a, s, n) {
  var l = Te(e, "Main-Regular", s, a), h = nr(l, t, a, n);
  return Li(h, a, t), h;
}, Ys = function(e, t, r, a) {
  return Te(e, "Size" + t + "-Regular", r, a);
}, Bi = function(e, t, r, a, s, n) {
  var l = Ys(e, t, s, a), h = nr(R(["delimsizing", "size" + t], [l], a), V.TEXT, a, n);
  return r && Li(h, a, V.TEXT), h;
}, x0 = function(e, t, r) {
  var a;
  t === "Size1-Regular" ? a = "delim-size1" : a = "delim-size4";
  var s = R(["delimsizinginner", a], [R([], [Te(e, t, r)])]);
  return {
    type: "elem",
    elem: s
  };
}, w0 = function(e, t, r) {
  var a = Ue["Size4-Regular"][e.charCodeAt(0)] ? Ue["Size4-Regular"][e.charCodeAt(0)][4] : Ue["Size1-Regular"][e.charCodeAt(0)][4], s = new at("inner", ja(e, Math.round(1e3 * t))), n = new Ke([s], {
    width: B(a),
    height: B(t),
    // Override CSS rule `.katex svg { width: 100% }`
    style: "width:" + B(a),
    viewBox: "0 0 " + 1e3 * a + " " + Math.round(1e3 * t),
    preserveAspectRatio: "xMinYMin"
  }), l = st([], [n], r);
  return l.height = t, l.style.height = B(t), l.style.width = B(a), {
    type: "elem",
    elem: l
  };
}, V0 = 8e-3, Yt = {
  type: "kern",
  size: -1 * V0
}, Xs = /* @__PURE__ */ new Set(["|", "\\lvert", "\\rvert", "\\vert"]), js = /* @__PURE__ */ new Set(["\\|", "\\lVert", "\\rVert", "\\Vert"]), Ni = function(e, t, r, a, s, n) {
  var l, h, u, m, f = "", d = 0;
  l = u = m = e, h = null;
  var v = "Size1-Regular";
  e === "\\uparrow" ? u = m = "⏐" : e === "\\Uparrow" ? u = m = "‖" : e === "\\downarrow" ? l = u = "⏐" : e === "\\Downarrow" ? l = u = "‖" : e === "\\updownarrow" ? (l = "\\uparrow", u = "⏐", m = "\\downarrow") : e === "\\Updownarrow" ? (l = "\\Uparrow", u = "‖", m = "\\Downarrow") : Xs.has(e) ? (u = "∣", f = "vert", d = 333) : js.has(e) ? (u = "∥", f = "doublevert", d = 556) : e === "[" || e === "\\lbrack" ? (l = "⎡", u = "⎢", m = "⎣", v = "Size4-Regular", f = "lbrack", d = 667) : e === "]" || e === "\\rbrack" ? (l = "⎤", u = "⎥", m = "⎦", v = "Size4-Regular", f = "rbrack", d = 667) : e === "\\lfloor" || e === "⌊" ? (u = l = "⎢", m = "⎣", v = "Size4-Regular", f = "lfloor", d = 667) : e === "\\lceil" || e === "⌈" ? (l = "⎡", u = m = "⎢", v = "Size4-Regular", f = "lceil", d = 667) : e === "\\rfloor" || e === "⌋" ? (u = l = "⎥", m = "⎦", v = "Size4-Regular", f = "rfloor", d = 667) : e === "\\rceil" || e === "⌉" ? (l = "⎤", u = m = "⎥", v = "Size4-Regular", f = "rceil", d = 667) : e === "(" || e === "\\lparen" ? (l = "⎛", u = "⎜", m = "⎝", v = "Size4-Regular", f = "lparen", d = 875) : e === ")" || e === "\\rparen" ? (l = "⎞", u = "⎟", m = "⎠", v = "Size4-Regular", f = "rparen", d = 875) : e === "\\{" || e === "\\lbrace" ? (l = "⎧", h = "⎨", m = "⎩", u = "⎪", v = "Size4-Regular") : e === "\\}" || e === "\\rbrace" ? (l = "⎫", h = "⎬", m = "⎭", u = "⎪", v = "Size4-Regular") : e === "\\lgroup" || e === "⟮" ? (l = "⎧", m = "⎩", u = "⎪", v = "Size4-Regular") : e === "\\rgroup" || e === "⟯" ? (l = "⎫", m = "⎭", u = "⎪", v = "Size4-Regular") : e === "\\lmoustache" || e === "⎰" ? (l = "⎧", m = "⎭", u = "⎪", v = "Size4-Regular") : (e === "\\rmoustache" || e === "⎱") && (l = "⎫", m = "⎩", u = "⎪", v = "Size4-Regular");
  var w = zt(l, v, s), y = w.height + w.depth, x = zt(u, v, s), T = x.height + x.depth, C = zt(m, v, s), z = C.height + C.depth, P = 0, A = 1;
  if (h !== null) {
    var $ = zt(h, v, s);
    P = $.height + $.depth, A = 2;
  }
  var D = y + z + P, N = Math.max(0, Math.ceil((t - D) / (A * T))), F = D + N * A * T, H = a.fontMetrics().axisHeight;
  r && (H *= a.sizeMultiplier);
  var Q = F / 2 - H, U = [];
  if (f.length > 0) {
    var Z = F - y - z, W = Math.round(F * 1e3), le = Ka(f, Math.round(Z * 1e3)), ce = new at(f, le), j = B(d / 1e3), X = B(W / 1e3), Y = new Ke([ce], {
      width: j,
      height: X,
      viewBox: "0 0 " + d + " " + W
    }), ue = st([], [Y], a);
    ue.height = W / 1e3, ue.style.width = j, ue.style.height = X, U.push({
      type: "elem",
      elem: ue
    });
  } else {
    if (U.push(x0(m, v, s)), U.push(Yt), h === null) {
      var re = F - y - z + 2 * V0;
      U.push(w0(u, re, a));
    } else {
      var Be = (F - y - z - P) / 2 + 2 * V0;
      U.push(w0(u, Be, a)), U.push(Yt), U.push(x0(h, v, s)), U.push(Yt), U.push(w0(u, Be, a));
    }
    U.push(Yt), U.push(x0(l, v, s));
  }
  var ie = a.havingBaseStyle(V.TEXT), vt = te({
    positionType: "bottom",
    positionData: Q,
    children: U
  });
  return nr(R(["delimsizing", "mult"], [vt], ie), V.TEXT, a, n);
}, k0 = 80, S0 = 0.08, M0 = function(e, t, r, a, s) {
  var n = Xa(e, a, r), l = new at(e, n), h = new Ke([l], {
    // Note: 1000:1 ratio of viewBox to document em width.
    width: "400em",
    height: B(t),
    viewBox: "0 0 400000 " + r,
    preserveAspectRatio: "xMinYMin slice"
  });
  return st(["hide-tail"], [h], s);
}, Ks = function(e, t) {
  var r = t.havingBaseSizing(), a = Gi("\\surd", e * r.sizeMultiplier, Hi, r), s = r.sizeMultiplier, n = Math.max(0, t.minRuleThickness - t.fontMetrics().sqrtRuleThickness), l, h, u, m, f;
  return a.type === "small" ? (m = 1e3 + 1e3 * n + k0, e < 1 ? s = 1 : e < 1.4 && (s = 0.7), h = (1 + n + S0) / s, u = (1 + n) / s, l = M0("sqrtMain", h, m, n, t), l.style.minWidth = "0.853em", f = 0.833 / s) : a.type === "large" ? (m = (1e3 + k0) * $t[a.size], u = ($t[a.size] + n) / s, h = ($t[a.size] + n + S0) / s, l = M0("sqrtSize" + a.size, h, m, n, t), l.style.minWidth = "1.02em", f = 1 / s) : (h = e + n + S0, u = e + n, m = Math.floor(1e3 * e + n) + k0, l = M0("sqrtTall", h, m, n, t), l.style.minWidth = "0.742em", f = 1.056), l.height = u, l.style.height = B(h), {
    span: l,
    advanceWidth: f,
    // Calculate the actual line width.
    // This actually should depend on the chosen font -- e.g. \boldmath
    // should use the thicker surd symbols from e.g. KaTeX_Main-Bold, and
    // have thicker rules.
    ruleWidth: (t.fontMetrics().sqrtRuleThickness + n) * s
  };
}, qi = /* @__PURE__ */ new Set(["(", "\\lparen", ")", "\\rparen", "[", "\\lbrack", "]", "\\rbrack", "\\{", "\\lbrace", "\\}", "\\rbrace", "\\lfloor", "\\rfloor", "⌊", "⌋", "\\lceil", "\\rceil", "⌈", "⌉", "\\surd"]), Zs = /* @__PURE__ */ new Set(["\\uparrow", "\\downarrow", "\\updownarrow", "\\Uparrow", "\\Downarrow", "\\Updownarrow", "|", "\\|", "\\vert", "\\Vert", "\\lvert", "\\rvert", "\\lVert", "\\rVert", "\\lgroup", "\\rgroup", "⟮", "⟯", "\\lmoustache", "\\rmoustache", "⎰", "⎱"]), Oi = /* @__PURE__ */ new Set(["<", ">", "\\langle", "\\rangle", "/", "\\backslash", "\\lt", "\\gt"]), $t = [0, 1.2, 1.8, 2.4, 3], Fi = function(e, t, r, a, s) {
  if (e === "<" || e === "\\lt" || e === "⟨" ? e = "\\langle" : (e === ">" || e === "\\gt" || e === "⟩") && (e = "\\rangle"), qi.has(e) || Oi.has(e))
    return Bi(e, t, !1, r, a, s);
  if (Zs.has(e))
    return Ni(e, $t[t], !1, r, a, s);
  throw new I("Illegal delimiter: '" + e + "'");
}, Js = [{
  type: "small",
  style: V.SCRIPTSCRIPT
}, {
  type: "small",
  style: V.SCRIPT
}, {
  type: "small",
  style: V.TEXT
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
}], Qs = [{
  type: "small",
  style: V.SCRIPTSCRIPT
}, {
  type: "small",
  style: V.SCRIPT
}, {
  type: "small",
  style: V.TEXT
}, {
  type: "stack"
}], Hi = [{
  type: "small",
  style: V.SCRIPTSCRIPT
}, {
  type: "small",
  style: V.SCRIPT
}, {
  type: "small",
  style: V.TEXT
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
}], en = function(e) {
  if (e.type === "small")
    return "Main-Regular";
  if (e.type === "large")
    return "Size" + e.size + "-Regular";
  if (e.type === "stack")
    return "Size4-Regular";
  var t = e.type;
  throw new Error("Add support for delim type '" + t + "' here.");
}, Gi = function(e, t, r, a) {
  for (var s = Math.min(2, 3 - a.style.size), n = s; n < r.length; n++) {
    var l = r[n];
    if (l.type === "stack")
      break;
    var h = zt(e, en(l), "math"), u = h.height + h.depth;
    if (l.type === "small") {
      var m = a.havingBaseStyle(l.style);
      u *= m.sizeMultiplier;
    }
    if (u > t)
      return l;
  }
  return r[r.length - 1];
}, W0 = function(e, t, r, a, s, n) {
  e === "<" || e === "\\lt" || e === "⟨" ? e = "\\langle" : (e === ">" || e === "\\gt" || e === "⟩") && (e = "\\rangle");
  var l;
  Oi.has(e) ? l = Js : qi.has(e) ? l = Hi : l = Qs;
  var h = Gi(e, t, l, a);
  return h.type === "small" ? Ws(e, h.style, r, a, s, n) : h.type === "large" ? Bi(e, h.size, r, a, s, n) : Ni(e, t, r, a, s, n);
}, C0 = function(e, t, r, a, s, n) {
  var l = a.fontMetrics().axisHeight * a.sizeMultiplier, h = 901, u = 5 / a.fontMetrics().ptPerEm, m = Math.max(t - l, r + l), f = Math.max(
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
  return W0(e, f, !0, a, s, n);
}, Ur = {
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
}, tn = /* @__PURE__ */ new Set(["(", "\\lparen", ")", "\\rparen", "[", "\\lbrack", "]", "\\rbrack", "\\{", "\\lbrace", "\\}", "\\rbrace", "\\lfloor", "\\rfloor", "⌊", "⌋", "\\lceil", "\\rceil", "⌈", "⌉", "<", ">", "\\langle", "⟨", "\\rangle", "⟩", "\\lt", "\\gt", "\\lvert", "\\rvert", "\\lVert", "\\rVert", "\\lgroup", "\\rgroup", "⟮", "⟯", "\\lmoustache", "\\rmoustache", "⎰", "⎱", "/", "\\backslash", "|", "\\vert", "\\|", "\\Vert", "\\uparrow", "\\Uparrow", "\\downarrow", "\\Downarrow", "\\updownarrow", "\\Updownarrow", "."]);
function _r(i) {
  return "isMiddle" in i;
}
function o0(i, e) {
  var t = s0(i);
  if (t && tn.has(t.text))
    return t;
  throw t ? new I("Invalid delimiter '" + t.text + "' after '" + e.funcName + "'", i) : new I("Invalid delimiter type '" + i.type + "'", i);
}
q({
  type: "delimsizing",
  names: ["\\bigl", "\\Bigl", "\\biggl", "\\Biggl", "\\bigr", "\\Bigr", "\\biggr", "\\Biggr", "\\bigm", "\\Bigm", "\\biggm", "\\Biggm", "\\big", "\\Big", "\\bigg", "\\Bigg"],
  numArgs: 1,
  argTypes: ["primitive"],
  handler: (i, e) => {
    var t = o0(It(e[0]), i);
    return {
      type: "delimsizing",
      mode: i.parser.mode,
      size: Ur[i.funcName].size,
      mclass: Ur[i.funcName].mclass,
      delim: t.text
    };
  },
  htmlBuilder: (i, e) => i.delim === "." ? R([i.mclass]) : Fi(i.delim, i.size, e, i.mode, [i.mclass]),
  mathmlBuilder: (i) => {
    var e = [];
    i.delim !== "." && e.push(Fe(i.delim, i.mode));
    var t = new L("mo", e);
    i.mclass === "mopen" || i.mclass === "mclose" ? t.setAttribute("fence", "true") : t.setAttribute("fence", "false"), t.setAttribute("stretchy", "true");
    var r = B($t[i.size]);
    return t.setAttribute("minsize", r), t.setAttribute("maxsize", r), t;
  }
});
function Vr(i) {
  if (!i.body)
    throw new Error("Bug: The leftright ParseNode wasn't fully parsed.");
}
q({
  type: "leftright-right",
  names: ["\\right"],
  numArgs: 1,
  primitive: !0,
  handler: (i, e) => {
    var t = i.parser.gullet.macros.get("\\current@color");
    if (t && typeof t != "string")
      throw new I("\\current@color set to non-string in \\right");
    return {
      type: "leftright-right",
      mode: i.parser.mode,
      delim: o0(e[0], i).text,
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
  handler: (i, e) => {
    var t = o0(e[0], i), r = i.parser;
    ++r.leftrightDepth;
    var a = r.parseExpression(!1);
    --r.leftrightDepth, r.expect("\\right", !1);
    var s = K(r.parseFunction(), "leftright-right");
    return {
      type: "leftright",
      mode: r.mode,
      body: a,
      left: t.text,
      right: s.delim,
      rightColor: s.color
    };
  },
  htmlBuilder: (i, e) => {
    Vr(i);
    for (var t = Se(i.body, e, !0, ["mopen", "mclose"]), r = 0, a = 0, s = !1, n = 0; n < t.length; n++) {
      var l = t[n];
      _r(l) ? s = !0 : (r = Math.max(t[n].height, r), a = Math.max(t[n].depth, a));
    }
    r *= e.sizeMultiplier, a *= e.sizeMultiplier;
    var h;
    if (i.left === "." ? h = Dt(e, ["mopen"]) : h = C0(i.left, r, a, e, i.mode, ["mopen"]), t.unshift(h), s)
      for (var u = 1; u < t.length; u++) {
        var m = t[u];
        if (_r(m)) {
          var f = m.isMiddle;
          t[u] = C0(f.delim, r, a, f.options, i.mode, []);
        }
      }
    var d;
    if (i.right === ".")
      d = Dt(e, ["mclose"]);
    else {
      var v = i.rightColor ? e.withColor(i.rightColor) : e;
      d = C0(i.right, r, a, v, i.mode, ["mclose"]);
    }
    return t.push(d), R(["minner"], t, e);
  },
  mathmlBuilder: (i, e) => {
    Vr(i);
    var t = Le(i.body, e);
    if (i.left !== ".") {
      var r = new L("mo", [Fe(i.left, i.mode)]);
      r.setAttribute("fence", "true"), t.unshift(r);
    }
    if (i.right !== ".") {
      var a = new L("mo", [Fe(i.right, i.mode)]);
      a.setAttribute("fence", "true"), i.rightColor && a.setAttribute("mathcolor", i.rightColor), t.push(a);
    }
    return ir(t);
  }
});
q({
  type: "middle",
  names: ["\\middle"],
  numArgs: 1,
  primitive: !0,
  handler: (i, e) => {
    var t = o0(e[0], i);
    if (!i.parser.leftrightDepth)
      throw new I("\\middle without preceding \\left", t);
    return {
      type: "middle",
      mode: i.parser.mode,
      delim: t.text
    };
  },
  htmlBuilder: (i, e) => {
    var t;
    return i.delim === "." ? t = Dt(e, []) : (t = Fi(i.delim, 1, e, i.mode, []), t.isMiddle = {
      delim: i.delim,
      options: e
    }), t;
  },
  mathmlBuilder: (i, e) => {
    var t = i.delim === "\\vert" || i.delim === "|" ? Fe("|", "text") : Fe(i.delim, i.mode), r = new L("mo", [t]);
    return r.setAttribute("fence", "true"), r.setAttribute("lspace", "0.05em"), r.setAttribute("rspace", "0.05em"), r;
  }
});
var rn = (i, e) => {
  var t = Mt(ee(i.body, e), e), r = i.label.slice(1), a = e.sizeMultiplier, s, n, l = Ze(i.body);
  if (r === "sout")
    s = R(["katex-stretchy", "katex-sout"]), s.height = e.fontMetrics().defaultRuleThickness / a, n = -0.5 * e.fontMetrics().xHeight;
  else if (r === "phase") {
    var h = ve({
      number: 0.6,
      unit: "pt"
    }, e), u = ve({
      number: 0.35,
      unit: "ex"
    }, e), m = e.havingBaseSizing();
    a = a / m.sizeMultiplier;
    var f = t.height + t.depth + h + u;
    t.style.paddingLeft = B(f / 2 + h);
    var d = Math.floor(1e3 * f * a), v = Wa(d), w = new Ke([new at("phase", v)], {
      width: "400em",
      height: B(d / 1e3),
      viewBox: "0 0 400000 " + d,
      preserveAspectRatio: "xMinYMin slice"
    });
    s = st(["hide-tail"], [w], e), s.style.height = B(f), n = t.depth + h + u;
  } else {
    /cancel/.test(r) ? l || t.classes.push("cancel-pad") : r === "angl" ? t.classes.push("anglpad") : t.classes.push("boxpad");
    var y, x, T = 0;
    /box/.test(r) ? (T = Math.max(
      e.fontMetrics().fboxrule,
      // default
      e.minRuleThickness
    ), y = e.fontMetrics().fboxsep + (r === "colorbox" ? 0 : T), x = y) : r === "angl" ? (T = Math.max(e.fontMetrics().defaultRuleThickness, e.minRuleThickness), y = 4 * T, x = Math.max(0, 0.25 - t.depth)) : (y = l ? 0.2 : 0, x = y), s = $s(t, r, y, x, e), /fbox|boxed|fcolorbox/.test(r) ? (s.style.borderStyle = "solid", s.style.borderWidth = B(T)) : r === "angl" && T !== 0.049 && (s.style.borderTopWidth = B(T), s.style.borderRightWidth = B(T)), n = t.depth + x, i.backgroundColor && (s.style.backgroundColor = i.backgroundColor, i.borderColor && (s.style.borderColor = i.borderColor));
  }
  var C;
  if (i.backgroundColor)
    C = te({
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
    var z = /cancel|phase/.test(r) ? ["svg-align"] : [];
    C = te({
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
          wrapperClasses: z
        }
      ]
    });
  }
  return /cancel/.test(r) && (C.height = t.height, C.depth = t.depth), /cancel/.test(r) && !l ? R(["mord", "cancel-lap"], [C], e) : R(["mord"], [C], e);
}, an = (i, e) => {
  var t, r = new L(i.label.includes("colorbox") ? "mpadded" : "menclose", [se(i.body, e)]);
  switch (i.label) {
    case "\\cancel":
      r.setAttribute("notation", "updiagonalstrike");
      break;
    case "\\bcancel":
      r.setAttribute("notation", "downdiagonalstrike");
      break;
    case "\\phase":
      r.setAttribute("notation", "phasorangle");
      break;
    case "\\sout":
      r.setAttribute("notation", "horizontalstrike");
      break;
    case "\\fbox":
      r.setAttribute("notation", "box");
      break;
    case "\\angl":
      r.setAttribute("notation", "actuarial");
      break;
    case "\\fcolorbox":
    case "\\colorbox":
      if (t = e.fontMetrics().fboxsep * e.fontMetrics().ptPerEm, r.setAttribute("width", "+" + 2 * t + "pt"), r.setAttribute("height", "+" + 2 * t + "pt"), r.setAttribute("lspace", t + "pt"), r.setAttribute("voffset", t + "pt"), i.label === "\\fcolorbox") {
        var a = Math.max(
          e.fontMetrics().fboxrule,
          // default
          e.minRuleThickness
        );
        r.setAttribute("style", "border: " + B(a) + " solid " + i.borderColor);
      }
      break;
    case "\\xcancel":
      r.setAttribute("notation", "updiagonalstrike downdiagonalstrike");
      break;
  }
  return i.backgroundColor && r.setAttribute("mathbackground", i.backgroundColor), r;
};
q({
  type: "enclose",
  names: ["\\colorbox"],
  numArgs: 2,
  allowedInText: !0,
  argTypes: ["color", "hbox"],
  handler(i, e, t) {
    var r = i.parser, a = i.funcName, s = K(e[0], "color-token").color, n = e[1];
    return {
      type: "enclose",
      mode: r.mode,
      label: a,
      backgroundColor: s,
      body: n
    };
  },
  htmlBuilder: rn,
  mathmlBuilder: an
});
q({
  type: "enclose",
  names: ["\\fcolorbox"],
  numArgs: 3,
  allowedInText: !0,
  argTypes: ["color", "color", "hbox"],
  handler(i, e, t) {
    var r = i.parser, a = i.funcName, s = K(e[0], "color-token").color, n = K(e[1], "color-token").color, l = e[2];
    return {
      type: "enclose",
      mode: r.mode,
      label: a,
      backgroundColor: n,
      borderColor: s,
      body: l
    };
  }
});
q({
  type: "enclose",
  names: ["\\fbox"],
  numArgs: 1,
  argTypes: ["hbox"],
  allowedInText: !0,
  handler(i, e) {
    var t = i.parser;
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
  handler(i, e) {
    var t = i.parser, r = i.funcName, a = e[0];
    return {
      type: "enclose",
      mode: t.mode,
      label: r,
      body: a
    };
  }
});
q({
  type: "enclose",
  names: ["\\sout"],
  numArgs: 1,
  allowedInText: !0,
  handler(i, e) {
    var t = i.parser, r = i.funcName;
    t.mode === "math" && t.settings.reportNonstrict("mathVsSout", "LaTeX's \\sout works only in text mode");
    var a = e[0];
    return {
      type: "enclose",
      mode: t.mode,
      label: r,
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
  handler(i, e) {
    var t = i.parser;
    return {
      type: "enclose",
      mode: t.mode,
      label: "\\angl",
      body: e[0]
    };
  }
});
var Ui = {};
function _e(i) {
  for (var e = i.type, t = i.names, r = i.props, a = i.handler, s = i.htmlBuilder, n = i.mathmlBuilder, l = {
    type: e,
    numArgs: r.numArgs || 0,
    allowedInText: !1,
    numOptionalArgs: 0,
    handler: a
  }, h = 0; h < t.length; ++h)
    Ui[t[h]] = l;
  s && (Rt[e] = s), n && (Pt[e] = n);
}
var _i = {};
function g(i, e) {
  _i[i] = e;
}
class Ee {
  // End offset, zero-based exclusive.
  constructor(e, t, r) {
    this.lexer = void 0, this.start = void 0, this.end = void 0, this.lexer = e, this.start = t, this.end = r;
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
class Pe {
  // used in \noexpand
  constructor(e, t) {
    this.text = void 0, this.loc = void 0, this.noexpand = void 0, this.treatAsRelax = void 0, this.text = e, this.loc = t;
  }
  /**
   * Given a pair of tokens (this and endToken), compute a `Token` encompassing
   * the whole input range enclosed by these two.
   */
  range(e, t) {
    return new Pe(t, Ee.range(this, e));
  }
}
function Wr(i) {
  var e = [];
  i.consumeSpaces();
  var t = i.fetch().text;
  for (t === "\\relax" && (i.consume(), i.consumeSpaces(), t = i.fetch().text); t === "\\hline" || t === "\\hdashline"; )
    i.consume(), e.push(t === "\\hdashline"), i.consumeSpaces(), t = i.fetch().text;
  return e;
}
var l0 = (i) => {
  var e = i.parser.settings;
  if (!e.displayMode)
    throw new I("{" + i.envName + "} can be used only in display mode.");
}, sn = /* @__PURE__ */ new Set(["gather", "gather*"]);
function or(i) {
  if (!i.includes("ed"))
    return !i.includes("*");
}
function ht(i, e, t) {
  var r = e.hskipBeforeAndAfter, a = e.addJot, s = e.cols, n = e.arraystretch, l = e.colSeparationType, h = e.autoTag, u = e.singleRow, m = e.emptySingleRow, f = e.maxNumCols, d = e.leqno;
  if (i.gullet.beginGroup(), u || i.gullet.macros.set("\\cr", "\\\\\\relax"), !n) {
    var v = i.gullet.expandMacroAsText("\\arraystretch");
    if (v == null)
      n = 1;
    else if (n = parseFloat(v), !n || n < 0)
      throw new I("Invalid \\arraystretch: " + v);
  }
  i.gullet.beginGroup();
  var w = [], y = [w], x = [], T = [], C = h != null ? [] : void 0;
  function z() {
    h && i.gullet.macros.set("\\@eqnsw", "1", !0);
  }
  function P() {
    C && (i.gullet.macros.get("\\df@tag") ? (C.push(i.subparse([new Pe("\\df@tag")])), i.gullet.macros.set("\\df@tag", void 0, !0)) : C.push(!!h && i.gullet.macros.get("\\@eqnsw") === "1"));
  }
  for (z(), T.push(Wr(i)); ; ) {
    var A = i.parseExpression(!1, u ? "\\end" : "\\\\");
    i.gullet.endGroup(), i.gullet.beginGroup();
    var $ = {
      type: "ordgroup",
      mode: i.mode,
      body: A
    };
    t && ($ = {
      type: "styling",
      mode: i.mode,
      style: t,
      resetFont: !0,
      body: [$]
    }), w.push($);
    var D = i.fetch().text;
    if (D === "&") {
      if (f && w.length === f) {
        if (u || l)
          throw new I("Too many tab characters: &", i.nextToken);
        i.settings.reportNonstrict("textEnv", "Too few columns specified in the {array} column argument.");
      }
      i.consume();
    } else if (D === "\\end") {
      P(), w.length === 1 && $.type === "styling" && $.body.length === 1 && $.body[0].type === "ordgroup" && $.body[0].body.length === 0 && (y.length > 1 || !m) && !Array.isArray(C == null ? void 0 : C[C.length - 1]) && y.pop(), T.length < y.length + 1 && T.push([]);
      break;
    } else if (D === "\\\\") {
      i.consume();
      var N = void 0;
      i.gullet.future().text !== " " && (N = i.parseSizeGroup(!0)), x.push(N ? N.value : null), P(), T.push(Wr(i)), w = [], y.push(w), z();
    } else
      throw new I("Expected & or \\\\ or \\cr or \\end", i.nextToken);
  }
  return i.gullet.endGroup(), i.gullet.endGroup(), {
    type: "array",
    mode: i.mode,
    addJot: a,
    arraystretch: n,
    body: y,
    cols: s,
    rowGaps: x,
    hskipBeforeAndAfter: r,
    hLinesBeforeRow: T,
    colSeparationType: l,
    tags: C,
    leqno: d
  };
}
function lr(i) {
  return i.slice(0, 1) === "d" ? "display" : "text";
}
var Ve = function(e, t) {
  var r, a, s = e.body.length, n = e.hLinesBeforeRow, l = 0, h = new Array(s), u = [], m = Math.max(
    // From LaTeX \showthe\arrayrulewidth. Equals 0.04 em.
    t.fontMetrics().arrayRuleWidth,
    t.minRuleThickness
  ), f = 1 / t.fontMetrics().ptPerEm, d = 5 * f;
  if (e.colSeparationType && e.colSeparationType === "small") {
    var v = t.havingStyle(V.SCRIPT).sizeMultiplier;
    d = 0.2778 * (v / t.sizeMultiplier);
  }
  var w = e.colSeparationType === "CD" ? ve({
    number: 3,
    unit: "ex"
  }, t) : 12 * f, y = 3 * f, x = e.arraystretch * w, T = 0.7 * x, C = 0.3 * x, z = 0;
  function P(Ft) {
    for (var Ht = 0; Ht < Ft.length; ++Ht)
      Ht > 0 && (z += 0.25), u.push({
        pos: z,
        isDashed: Ft[Ht]
      });
  }
  for (P(n[0]), r = 0; r < e.body.length; ++r) {
    var A = e.body[r], $ = T, D = C;
    l < A.length && (l = A.length);
    var N = {
      cells: new Array(A.length),
      height: 0,
      depth: 0,
      pos: 0
    };
    for (a = 0; a < A.length; ++a) {
      var F = ee(A[a], t);
      D < F.depth && (D = F.depth), $ < F.height && ($ = F.height), N.cells[a] = F;
    }
    var H = e.rowGaps[r], Q = 0;
    H && (Q = ve(H, t), Q > 0 && (Q += C, D < Q && (D = Q), Q = 0)), e.addJot && r < e.body.length - 1 && (D += y), N.height = $, N.depth = D, z += $, N.pos = z, z += D + Q, h[r] = N, P(n[r + 1]);
  }
  var U = z / 2 + t.fontMetrics().axisHeight, Z = e.cols || [], W = [], le, ce, j = [];
  if (e.tags && e.tags.some((Ft) => Ft))
    for (r = 0; r < s; ++r) {
      var X = h[r], Y = X.pos - U, ue = e.tags[r], re = void 0;
      ue === !0 ? re = R(["eqn-num"], [], t) : ue === !1 ? re = R([], [], t) : re = R([], Se(ue, t, !0), t), re.depth = X.depth, re.height = X.height, j.push({
        type: "elem",
        elem: re,
        shift: Y
      });
    }
  for (
    a = 0, ce = 0;
    // Continue while either there are more columns or more column
    // descriptions, so trailing separators don't get lost.
    a < l || ce < Z.length;
    ++a, ++ce
  ) {
    for (var Be, ie = Z[ce], vt = !0; ((gr = ie) == null ? void 0 : gr.type) === "separator"; ) {
      var gr;
      if (vt || (le = R(["arraycolsep"], []), le.style.width = B(t.fontMetrics().doubleRuleSep), W.push(le)), ie.separator === "|" || ie.separator === ":") {
        var ma = ie.separator === "|" ? "solid" : "dashed", yt = R(["vertical-separator"], [], t);
        yt.style.height = B(z), yt.style.borderRightWidth = B(m), yt.style.borderRightStyle = ma, yt.style.margin = "0 " + B(-m / 2);
        var vr = z - U;
        vr && (yt.style.verticalAlign = B(-vr)), W.push(yt);
      } else
        throw new I("Invalid separator type: " + ie.separator);
      ce++, ie = Z[ce], vt = !1;
    }
    if (!(a >= l)) {
      var bt = void 0;
      if (a > 0 || e.hskipBeforeAndAfter) {
        var yr, br;
        bt = (yr = (br = ie) == null ? void 0 : br.pregap) != null ? yr : d, bt !== 0 && (le = R(["arraycolsep"], []), le.style.width = B(bt), W.push(le));
      }
      var xr = [];
      for (r = 0; r < s; ++r) {
        var Nt = h[r], qt = Nt.cells[a];
        if (qt) {
          var pa = Nt.pos - U;
          qt.depth = Nt.depth, qt.height = Nt.height, xr.push({
            type: "elem",
            elem: qt,
            shift: pa
          });
        }
      }
      var fa = te({
        positionType: "individualShift",
        children: xr
      }), ga = R(["col-align-" + (((Be = ie) == null ? void 0 : Be.align) || "c")], [fa]);
      if (W.push(ga), a < l - 1 || e.hskipBeforeAndAfter) {
        var wr, kr;
        bt = (wr = (kr = ie) == null ? void 0 : kr.postgap) != null ? wr : d, bt !== 0 && (le = R(["arraycolsep"], []), le.style.width = B(bt), W.push(le));
      }
    }
  }
  var Ot = R(["mtable"], W);
  if (u.length > 0) {
    for (var va = St("katex-hline", t, m), ya = St("katex-hdashline", t, m), d0 = [{
      type: "elem",
      elem: Ot,
      shift: 0
    }]; u.length > 0; ) {
      var Sr = u.pop(), Mr = Sr.pos - U;
      Sr.isDashed ? d0.push({
        type: "elem",
        elem: ya,
        shift: Mr
      }) : d0.push({
        type: "elem",
        elem: va,
        shift: Mr
      });
    }
    Ot = te({
      positionType: "individualShift",
      children: d0
    });
  }
  if (j.length === 0)
    return R(["mord"], [Ot], t);
  var ba = te({
    positionType: "individualShift",
    children: j
  }), xa = R(["katex-tag"], [ba], t);
  return Qe([Ot, xa]);
}, nn = {
  c: "center ",
  l: "left ",
  r: "right "
}, We = function(e, t) {
  for (var r = [], a = new L("mtd", [], ["mtr-glue"]), s = new L("mtd", [], ["mml-eqn-num"]), n = 0; n < e.body.length; n++) {
    for (var l = e.body[n], h = [], u = 0; u < l.length; u++)
      h.push(new L("mtd", [se(l[u], t)]));
    e.tags && e.tags[n] && (h.unshift(a), h.push(a), e.leqno ? h.unshift(s) : h.push(s)), r.push(new L("mtr", h));
  }
  var m = new L("mtable", r), f = e.arraystretch === 0.5 ? 0.1 : 0.16 + e.arraystretch - 1 + (e.addJot ? 0.09 : 0);
  m.setAttribute("rowspacing", B(f));
  var d = "", v = "";
  if (e.cols && e.cols.length > 0) {
    var w = e.cols, y = "", x = !1, T = 0, C = w.length;
    w[0].type === "separator" && (d += "top ", T = 1), w[w.length - 1].type === "separator" && (d += "bottom ", C -= 1);
    for (var z = T; z < C; z++) {
      var P = w[z];
      P.type === "align" ? (v += nn[P.align], x && (y += "none "), x = !0) : P.type === "separator" && x && (y += P.separator === "|" ? "solid " : "dashed ", x = !1);
    }
    m.setAttribute("columnalign", v.trim()), /[sd]/.test(y) && m.setAttribute("columnlines", y.trim());
  }
  if (e.colSeparationType === "align") {
    for (var A = e.cols || [], $ = "", D = 1; D < A.length; D++)
      $ += D % 2 ? "0em " : "1em ";
    m.setAttribute("columnspacing", $.trim());
  } else e.colSeparationType === "alignat" || e.colSeparationType === "gather" ? m.setAttribute("columnspacing", "0em") : e.colSeparationType === "small" ? m.setAttribute("columnspacing", "0.2778em") : e.colSeparationType === "CD" ? m.setAttribute("columnspacing", "0.5em") : m.setAttribute("columnspacing", "1em");
  var N = "", F = e.hLinesBeforeRow;
  d += F[0].length > 0 ? "left " : "", d += F[F.length - 1].length > 0 ? "right " : "";
  for (var H = 1; H < F.length - 1; H++)
    N += F[H].length === 0 ? "none " : F[H][0] ? "dashed " : "solid ";
  return /[sd]/.test(N) && m.setAttribute("rowlines", N.trim()), d !== "" && (m = new L("menclose", [m]), m.setAttribute("notation", d.trim())), e.arraystretch && e.arraystretch < 1 && (m = new L("mstyle", [m]), m.setAttribute("scriptlevel", "1")), m;
}, Vi = function(e, t) {
  e.envName.includes("ed") || l0(e);
  var r = [], a = e.envName === "split", s = ht(e.parser, {
    cols: r,
    addJot: !0,
    autoTag: a ? void 0 : or(e.envName),
    emptySingleRow: !0,
    colSeparationType: e.envName.includes("at") ? "alignat" : "align",
    maxNumCols: a ? 2 : void 0,
    leqno: e.parser.settings.leqno
  }, "display"), n = 0, l = 0, h = {
    type: "ordgroup",
    mode: e.mode,
    body: []
  };
  if (t[0] && t[0].type === "ordgroup") {
    var u = "Number of columns should be a positive integer", m = sr(t[0], u);
    if (!/^[0-9]+$/.test(m) || Number(m) < 1)
      throw new I(u, t[0]);
    n = Number(m), l = n * 2;
  }
  var f = !l;
  s.body.forEach(function(y) {
    for (var x = 1; x < y.length; x += 2) {
      var T = K(y[x], "styling"), C = K(T.body[0], "ordgroup");
      C.body.unshift(h);
    }
    if (f)
      l < y.length && (l = y.length);
    else {
      var z = y.length / 2;
      if (n < z)
        throw new I("Too many math in a row: " + ("expected " + n + ", but got " + z), y[0]);
    }
  });
  for (var d = 0; d < l; ++d) {
    var v = "r", w = 0;
    d % 2 === 1 ? v = "l" : d > 0 && f && (w = 1), r[d] = {
      type: "align",
      align: v,
      pregap: w,
      postgap: 0
    };
  }
  return s.colSeparationType = f ? "align" : "alignat", s;
};
_e({
  type: "array",
  names: ["array", "darray"],
  props: {
    numArgs: 1
  },
  handler(i, e) {
    var t = s0(e[0]), r = t ? [e[0]] : K(e[0], "ordgroup").body, a = r.map(function(n) {
      var l = a0(n), h = l.text;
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
    return ht(i.parser, s, lr(i.envName));
  },
  htmlBuilder: Ve,
  mathmlBuilder: We
});
_e({
  type: "array",
  names: ["matrix", "pmatrix", "bmatrix", "Bmatrix", "vmatrix", "Vmatrix", "matrix*", "pmatrix*", "bmatrix*", "Bmatrix*", "vmatrix*", "Vmatrix*"],
  props: {
    numArgs: 0
  },
  handler(i) {
    var e = {
      matrix: null,
      pmatrix: ["(", ")"],
      bmatrix: ["[", "]"],
      Bmatrix: ["\\{", "\\}"],
      vmatrix: ["|", "|"],
      Vmatrix: ["\\Vert", "\\Vert"]
    }[i.envName.replace("*", "")], t = "c", r = {
      hskipBeforeAndAfter: !1,
      cols: [{
        type: "align",
        align: t
      }]
    };
    if (i.envName.charAt(i.envName.length - 1) === "*") {
      var a = i.parser;
      if (a.consumeSpaces(), a.fetch().text === "[") {
        if (a.consume(), a.consumeSpaces(), t = a.fetch().text, !"lcr".includes(t))
          throw new I("Expected l or c or r", a.nextToken);
        a.consume(), a.consumeSpaces(), a.expect("]"), a.consume(), r.cols = [{
          type: "align",
          align: t
        }];
      }
    }
    var s = ht(i.parser, r, lr(i.envName)), n = Math.max(0, ...s.body.map((l) => l.length));
    return s.cols = new Array(n).fill({
      type: "align",
      align: t
    }), e ? {
      type: "leftright",
      mode: i.mode,
      body: [s],
      left: e[0],
      right: e[1],
      rightColor: void 0
      // \right uninfluenced by \color in array
    } : s;
  },
  htmlBuilder: Ve,
  mathmlBuilder: We
});
_e({
  type: "array",
  names: ["smallmatrix"],
  props: {
    numArgs: 0
  },
  handler(i) {
    var e = {
      arraystretch: 0.5
    }, t = ht(i.parser, e, "script");
    return t.colSeparationType = "small", t;
  },
  htmlBuilder: Ve,
  mathmlBuilder: We
});
_e({
  type: "array",
  names: ["subarray"],
  props: {
    numArgs: 1
  },
  handler(i, e) {
    var t = s0(e[0]), r = t ? [e[0]] : K(e[0], "ordgroup").body, a = r.map(function(l) {
      var h = a0(l), u = h.text;
      if ("lc".includes(u))
        return {
          type: "align",
          align: u
        };
      throw new I("Unknown column alignment: " + u, l);
    });
    if (a.length > 1)
      throw new I("{subarray} can contain only one column");
    var s = {
      cols: a,
      hskipBeforeAndAfter: !1,
      arraystretch: 0.5
    }, n = ht(i.parser, s, "script");
    if (n.body.length > 0 && n.body[0].length > 1)
      throw new I("{subarray} can contain only one column");
    return n;
  },
  htmlBuilder: Ve,
  mathmlBuilder: We
});
_e({
  type: "array",
  names: ["cases", "dcases", "rcases", "drcases"],
  props: {
    numArgs: 0
  },
  handler(i) {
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
    }, t = ht(i.parser, e, lr(i.envName));
    return {
      type: "leftright",
      mode: i.mode,
      body: [t],
      left: i.envName.includes("r") ? "." : "\\{",
      right: i.envName.includes("r") ? "\\}" : ".",
      rightColor: void 0
    };
  },
  htmlBuilder: Ve,
  mathmlBuilder: We
});
_e({
  type: "array",
  names: ["align", "align*", "aligned", "split"],
  props: {
    numArgs: 0
  },
  handler: Vi,
  htmlBuilder: Ve,
  mathmlBuilder: We
});
_e({
  type: "array",
  names: ["gathered", "gather", "gather*"],
  props: {
    numArgs: 0
  },
  handler(i) {
    sn.has(i.envName) && l0(i);
    var e = {
      cols: [{
        type: "align",
        align: "c"
      }],
      addJot: !0,
      colSeparationType: "gather",
      autoTag: or(i.envName),
      emptySingleRow: !0,
      leqno: i.parser.settings.leqno
    };
    return ht(i.parser, e, "display");
  },
  htmlBuilder: Ve,
  mathmlBuilder: We
});
_e({
  type: "array",
  names: ["alignat", "alignat*", "alignedat"],
  props: {
    numArgs: 1
  },
  handler: Vi,
  htmlBuilder: Ve,
  mathmlBuilder: We
});
_e({
  type: "array",
  names: ["equation", "equation*"],
  props: {
    numArgs: 0
  },
  handler(i) {
    l0(i);
    var e = {
      autoTag: or(i.envName),
      emptySingleRow: !0,
      singleRow: !0,
      maxNumCols: 1,
      leqno: i.parser.settings.leqno
    };
    return ht(i.parser, e, "display");
  },
  htmlBuilder: Ve,
  mathmlBuilder: We
});
_e({
  type: "array",
  names: ["CD"],
  props: {
    numArgs: 0
  },
  handler(i) {
    return l0(i), Gs(i.parser);
  },
  htmlBuilder: Ve,
  mathmlBuilder: We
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
  handler(i, e) {
    throw new I(i.funcName + " valid only within array environment");
  }
});
var Yr = Ui;
q({
  type: "environment",
  names: ["\\begin", "\\end"],
  numArgs: 1,
  argTypes: ["text"],
  handler(i, e) {
    var t = i.parser, r = i.funcName, a = e[0];
    if (a.type !== "ordgroup")
      throw new I("Invalid environment name", a);
    var s = sr(a, "Environment name should contain only text characters and spaces", !0);
    if (r === "\\begin") {
      if (!Object.prototype.hasOwnProperty.call(Yr, s))
        throw new I("No such environment: " + s, a);
      var n = Yr[s], l = t.parseArguments("\\begin{" + s + "}", n), h = l.args, u = l.optArgs, m = {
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
var on = (i, e) => {
  var t = i.font, r = e.withFont(t);
  return ee(i.body, r);
}, ln = (i, e) => {
  var t = i.font, r = e.withFont(t);
  return se(i.body, r);
}, Xr = {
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
  handler: (i, e) => {
    var t = i.parser, r = i.funcName, a = It(e[0]), s = r in Xr ? Xr[r] : r;
    return {
      type: "font",
      mode: t.mode,
      font: s.slice(1),
      body: a
    };
  },
  htmlBuilder: on,
  mathmlBuilder: ln
});
q({
  type: "mclass",
  names: ["\\boldsymbol", "\\bm"],
  numArgs: 1,
  handler: (i, e) => {
    var t = i.parser, r = e[0];
    return {
      type: "mclass",
      mode: t.mode,
      mclass: n0(r),
      body: [{
        type: "font",
        mode: t.mode,
        font: "boldsymbol",
        body: r
      }],
      isCharacterBox: Ze(r)
    };
  }
});
q({
  type: "font",
  names: ["\\rm", "\\sf", "\\tt", "\\bf", "\\it", "\\cal"],
  numArgs: 0,
  allowedInText: !0,
  handler: (i, e) => {
    var t = i.parser, r = i.funcName, a = i.breakOnTokenText, s = t.mode, n = t.parseExpression(!0, a);
    return {
      type: "font",
      mode: s,
      font: "math" + r.slice(1),
      body: {
        type: "ordgroup",
        mode: t.mode,
        body: n
      }
    };
  }
});
var hn = (i, e) => {
  var t = e.style, r = t.fracNum(), a = t.fracDen(), s;
  s = e.havingStyle(r);
  var n = ee(i.numer, s, e);
  if (i.continued) {
    var l = 8.5 / e.fontMetrics().ptPerEm, h = 3.5 / e.fontMetrics().ptPerEm;
    n.height = n.height < l ? l : n.height, n.depth = n.depth < h ? h : n.depth;
  }
  s = e.havingStyle(a);
  var u = ee(i.denom, s, e), m, f, d;
  i.hasBarLine ? (i.barSize ? (f = ve(i.barSize, e), m = St("frac-line", e, f)) : m = St("frac-line", e), f = m.height, d = m.height) : (m = null, f = 0, d = e.fontMetrics().defaultRuleThickness);
  var v, w, y;
  t.size === V.DISPLAY.size ? (v = e.fontMetrics().num1, f > 0 ? w = 3 * d : w = 7 * d, y = e.fontMetrics().denom1) : (f > 0 ? (v = e.fontMetrics().num2, w = d) : (v = e.fontMetrics().num3, w = 3 * d), y = e.fontMetrics().denom2);
  var x;
  if (m) {
    var C = e.fontMetrics().axisHeight;
    v - n.depth - (C + 0.5 * f) < w && (v += w - (v - n.depth - (C + 0.5 * f))), C - 0.5 * f - (u.height - y) < w && (y += w - (C - 0.5 * f - (u.height - y)));
    var z = -(C - 0.5 * f);
    x = te({
      positionType: "individualShift",
      children: [{
        type: "elem",
        elem: u,
        shift: y
      }, {
        type: "elem",
        elem: m,
        shift: z
      }, {
        type: "elem",
        elem: n,
        shift: -v
      }]
    });
  } else {
    var T = v - n.depth - (u.height - y);
    T < w && (v += 0.5 * (w - T), y += 0.5 * (w - T)), x = te({
      positionType: "individualShift",
      children: [{
        type: "elem",
        elem: u,
        shift: y
      }, {
        type: "elem",
        elem: n,
        shift: -v
      }]
    });
  }
  s = e.havingStyle(t), x.height *= s.sizeMultiplier / e.sizeMultiplier, x.depth *= s.sizeMultiplier / e.sizeMultiplier;
  var P;
  t.size === V.DISPLAY.size ? P = e.fontMetrics().delim1 : t.size === V.SCRIPTSCRIPT.size ? P = e.havingStyle(V.SCRIPT).fontMetrics().delim2 : P = e.fontMetrics().delim2;
  var A, $;
  return i.leftDelim == null ? A = Dt(e, ["mopen"]) : A = W0(i.leftDelim, P, !0, e.havingStyle(t), i.mode, ["mopen"]), i.continued ? $ = R([]) : i.rightDelim == null ? $ = Dt(e, ["mclose"]) : $ = W0(i.rightDelim, P, !0, e.havingStyle(t), i.mode, ["mclose"]), R(["mord"].concat(s.sizingClasses(e)), [A, R(["mfrac"], [x]), $], e);
}, cn = (i, e) => {
  var t = new L("mfrac", [se(i.numer, e), se(i.denom, e)]);
  if (!i.hasBarLine)
    t.setAttribute("linethickness", "0px");
  else if (i.barSize) {
    var r = ve(i.barSize, e);
    t.setAttribute("linethickness", B(r));
  }
  if (i.leftDelim != null || i.rightDelim != null) {
    var a = [];
    if (i.leftDelim != null) {
      var s = new L("mo", [new xe(i.leftDelim.replace("\\", ""))]);
      s.setAttribute("fence", "true"), a.push(s);
    }
    if (a.push(t), i.rightDelim != null) {
      var n = new L("mo", [new xe(i.rightDelim.replace("\\", ""))]);
      n.setAttribute("fence", "true"), a.push(n);
    }
    return ir(a);
  }
  return t;
}, Wi = (i, e) => {
  if (!e)
    return i;
  var t = {
    type: "styling",
    mode: i.mode,
    style: e,
    body: [i]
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
  handler: (i, e) => {
    var t = i.parser, r = i.funcName, a = e[0], s = e[1], n, l = null, h = null;
    switch (r) {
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
        n = !1, l = "(", h = ")";
        break;
      case "\\\\bracefrac":
        n = !1, l = "\\{", h = "\\}";
        break;
      case "\\\\brackfrac":
        n = !1, l = "[", h = "]";
        break;
      default:
        throw new Error("Unrecognized genfrac command");
    }
    var u = r === "\\cfrac", m = null;
    return u || r.startsWith("\\d") ? m = "display" : r.startsWith("\\t") && (m = "text"), Wi({
      type: "genfrac",
      mode: t.mode,
      numer: a,
      denom: s,
      continued: u,
      hasBarLine: n,
      leftDelim: l,
      rightDelim: h,
      barSize: null
    }, m);
  },
  htmlBuilder: hn,
  mathmlBuilder: cn
});
q({
  type: "infix",
  names: ["\\over", "\\choose", "\\atop", "\\brace", "\\brack"],
  numArgs: 0,
  infix: !0,
  handler(i) {
    var e = i.parser, t = i.funcName, r = i.token, a;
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
      token: r
    };
  }
});
var jr = ["display", "text", "script", "scriptscript"], Kr = function(e) {
  var t = null;
  return e.length > 0 && (t = e, t = t === "." ? null : t), t;
};
q({
  type: "genfrac",
  names: ["\\genfrac"],
  numArgs: 6,
  allowedInArgument: !0,
  argTypes: ["math", "math", "size", "text", "math", "math"],
  handler(i, e) {
    var t = i.parser, r = e[4], a = e[5], s = It(e[0]), n = s.type === "atom" && s.family === "open" ? Kr(s.text) : null, l = It(e[1]), h = l.type === "atom" && l.family === "close" ? Kr(l.text) : null, u = K(e[2], "size"), m, f = null;
    u.isBlank ? m = !0 : (f = u.value, m = f.number > 0);
    var d = null, v = e[3];
    if (v.type === "ordgroup") {
      if (v.body.length > 0) {
        var w = K(v.body[0], "textord");
        d = jr[Number(w.text)];
      }
    } else
      v = K(v, "textord"), d = jr[Number(v.text)];
    return Wi({
      type: "genfrac",
      mode: t.mode,
      numer: r,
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
  handler(i, e) {
    var t = i.parser;
    i.funcName;
    var r = i.token;
    return {
      type: "infix",
      mode: t.mode,
      replaceWith: "\\\\abovefrac",
      size: K(e[0], "size").value,
      token: r
    };
  }
});
q({
  type: "genfrac",
  names: ["\\\\abovefrac"],
  numArgs: 3,
  argTypes: ["math", "size", "math"],
  handler: (i, e) => {
    var t = i.parser;
    i.funcName;
    var r = e[0], a = K(e[1], "infix").size;
    if (!a)
      throw new Error("\\\\abovefrac expected size, but got " + String(a));
    var s = e[2], n = a.number > 0;
    return {
      type: "genfrac",
      mode: t.mode,
      numer: r,
      denom: s,
      continued: !1,
      hasBarLine: n,
      barSize: a,
      leftDelim: null,
      rightDelim: null
    };
  }
});
var Yi = (i, e) => {
  var t = e.style, r, a;
  i.type === "supsub" ? (r = i.sup ? ee(i.sup, e.havingStyle(t.sup()), e) : ee(i.sub, e.havingStyle(t.sub()), e), a = K(i.base, "horizBrace")) : a = K(i, "horizBrace");
  var s = ee(a.base, e.havingBaseStyle(V.DISPLAY)), n = i0(a, e), l;
  if (a.isOver ? l = te({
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
  }) : l = te({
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
  }), r) {
    var h = R(["minner", a.isOver ? "mover" : "munder"], [l], e);
    a.isOver ? l = te({
      positionType: "firstBaseline",
      children: [{
        type: "elem",
        elem: h
      }, {
        type: "kern",
        size: 0.2
      }, {
        type: "elem",
        elem: r
      }]
    }) : l = te({
      positionType: "bottom",
      positionData: h.depth + 0.2 + r.height + r.depth,
      children: [{
        type: "elem",
        elem: r
      }, {
        type: "kern",
        size: 0.2
      }, {
        type: "elem",
        elem: h
      }]
    });
  }
  return R(["minner", a.isOver ? "mover" : "munder"], [l], e);
}, un = (i, e) => {
  var t = r0(i.label);
  return new L(i.isOver ? "mover" : "munder", [se(i.base, e), t]);
};
q({
  type: "horizBrace",
  names: ["\\overbrace", "\\underbrace", "\\overbracket", "\\underbracket"],
  numArgs: 1,
  handler(i, e) {
    var t = i.parser, r = i.funcName;
    return {
      type: "horizBrace",
      mode: t.mode,
      label: r,
      isOver: r.includes("\\over"),
      base: e[0]
    };
  },
  htmlBuilder: Yi,
  mathmlBuilder: un
});
q({
  type: "href",
  names: ["\\href"],
  numArgs: 2,
  argTypes: ["url", "original"],
  allowedInText: !0,
  handler: (i, e) => {
    var t = i.parser, r = e[1], a = K(e[0], "url").url;
    return t.settings.isTrusted({
      command: "\\href",
      url: a
    }) ? {
      type: "href",
      mode: t.mode,
      href: a,
      body: be(r)
    } : t.formatUnsupportedCmd("\\href");
  },
  htmlBuilder: (i, e) => {
    var t = Se(i.body, e, !1);
    return ds(i.href, [], t, e);
  },
  mathmlBuilder: (i, e) => {
    var t = nt(i.body, e);
    return t instanceof L || (t = new L("mrow", [t])), t.setAttribute("href", i.href), t;
  }
});
q({
  type: "href",
  names: ["\\url"],
  numArgs: 1,
  argTypes: ["url"],
  allowedInText: !0,
  handler: (i, e) => {
    var t = i.parser, r = K(e[0], "url").url;
    if (!t.settings.isTrusted({
      command: "\\url",
      url: r
    }))
      return t.formatUnsupportedCmd("\\url");
    for (var a = [], s = 0; s < r.length; s++) {
      var n = r[s];
      n === "~" && (n = "\\textasciitilde"), a.push({
        type: "textord",
        mode: "text",
        text: n
      });
    }
    var l = {
      type: "text",
      mode: t.mode,
      font: "\\texttt",
      body: a
    };
    return {
      type: "href",
      mode: t.mode,
      href: r,
      body: be(l)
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
  handler(i, e) {
    var t = i.parser;
    return {
      type: "hbox",
      mode: t.mode,
      body: be(e[0])
    };
  },
  htmlBuilder(i, e) {
    var t = Se(i.body, e.withFont(""), !1);
    return Qe(t);
  },
  mathmlBuilder(i, e) {
    return new L("mrow", Le(i.body, e.withFont("")));
  }
});
q({
  type: "html",
  names: ["\\htmlClass", "\\htmlId", "\\htmlStyle", "\\htmlData"],
  numArgs: 2,
  argTypes: ["raw", "original"],
  allowedInText: !0,
  handler: (i, e) => {
    var t = i.parser, r = i.funcName;
    i.token;
    var a = K(e[0], "raw").string, s = e[1];
    t.settings.strict && t.settings.reportNonstrict("htmlExtension", "HTML extension is disabled on strict mode");
    var n, l = {};
    switch (r) {
      case "\\htmlClass":
        l.class = a, n = {
          command: "\\htmlClass",
          class: a
        };
        break;
      case "\\htmlId":
        l.id = a, n = {
          command: "\\htmlId",
          id: a
        };
        break;
      case "\\htmlStyle":
        l.style = a, n = {
          command: "\\htmlStyle",
          style: a
        };
        break;
      case "\\htmlData": {
        for (var h = "{,}", u = [], m = "", f = 0; f < a.length; f++)
          a.startsWith(h, f) ? (m += ",", f += h.length - 1) : a[f] === "," ? (u.push(m), m = "") : m += a[f];
        u.push(m);
        for (var d = 0; d < u.length; d++) {
          var v = u[d], w = v.indexOf("=");
          if (w < 0)
            throw new I("\\htmlData key/value '" + v + "' missing equals sign");
          var y = v.slice(0, w), x = v.slice(w + 1);
          l["data-" + y.trim()] = x;
        }
        n = {
          command: "\\htmlData",
          attributes: l
        };
        break;
      }
      default:
        throw new Error("Unrecognized html command");
    }
    return t.settings.isTrusted(n) ? {
      type: "html",
      mode: t.mode,
      attributes: l,
      body: be(s)
    } : t.formatUnsupportedCmd(r);
  },
  htmlBuilder: (i, e) => {
    var t = Se(i.body, e, !1), r = ["enclosing"];
    i.attributes.class && r.push(...i.attributes.class.trim().split(/\s+/));
    var a = R(r, t, e);
    for (var s of Object.entries(i.attributes)) {
      var n = s[0], l = s[1];
      n !== "class" && a.setAttribute(n, l);
    }
    return a;
  },
  mathmlBuilder: (i, e) => nt(i.body, e)
});
q({
  type: "htmlmathml",
  names: ["\\html@mathml"],
  numArgs: 2,
  allowedInArgument: !0,
  allowedInText: !0,
  handler: (i, e) => {
    var t = i.parser;
    return {
      type: "htmlmathml",
      mode: t.mode,
      html: be(e[0]),
      mathml: be(e[1])
    };
  },
  htmlBuilder: (i, e) => {
    var t = Se(i.html, e, !1);
    return Qe(t);
  },
  mathmlBuilder: (i, e) => nt(i.mathml, e)
});
var T0 = function(e) {
  if (/^[-+]? *(\d+(\.\d*)?|\.\d+)$/.test(e))
    return {
      number: +e,
      unit: "bp"
    };
  var t = /([-+]?) *(\d+(?:\.\d*)?|\.\d+) *([a-z]{2})/.exec(e);
  if (!t)
    throw new I("Invalid size: '" + e + "' in \\includegraphics");
  var r = {
    number: +(t[1] + t[2]),
    // sign + magnitude, cast to number
    unit: t[3]
  };
  if (!gi(r))
    throw new I("Invalid unit: '" + r.unit + "' in \\includegraphics.");
  return r;
};
q({
  type: "includegraphics",
  names: ["\\includegraphics"],
  numArgs: 1,
  numOptionalArgs: 1,
  argTypes: ["raw", "url"],
  allowedInText: !1,
  handler: (i, e, t) => {
    var r = i.parser, a = {
      number: 0,
      unit: "em"
    }, s = {
      number: 0.9,
      unit: "em"
    }, n = {
      number: 0,
      unit: "em"
    }, l = "";
    if (t[0])
      for (var h = K(t[0], "raw").string, u = h.split(","), m = 0; m < u.length; m++) {
        var f = u[m].split("=");
        if (f.length === 2) {
          var d = f[1].trim();
          switch (f[0].trim()) {
            case "alt":
              l = d;
              break;
            case "width":
              a = T0(d);
              break;
            case "height":
              s = T0(d);
              break;
            case "totalheight":
              n = T0(d);
              break;
            default:
              throw new I("Invalid key: '" + f[0] + "' in \\includegraphics.");
          }
        }
      }
    var v = K(e[0], "url").url;
    return l === "" && (l = v, l = l.replace(/^.*[\\/]/, ""), l = l.substring(0, l.lastIndexOf("."))), r.settings.isTrusted({
      command: "\\includegraphics",
      url: v
    }) ? {
      type: "includegraphics",
      mode: r.mode,
      alt: l,
      width: a,
      height: s,
      totalheight: n,
      src: v
    } : r.formatUnsupportedCmd("\\includegraphics");
  },
  htmlBuilder: (i, e) => {
    var t = ve(i.height, e), r = 0;
    i.totalheight.number > 0 && (r = ve(i.totalheight, e) - t);
    var a = 0;
    i.width.number > 0 && (a = ve(i.width, e));
    var s = {
      height: B(t + r)
    };
    a > 0 && (s.width = B(a)), r > 0 && (s.verticalAlign = B(-r));
    var n = new es(i.src, i.alt, s);
    return n.height = t, n.depth = r, n;
  },
  mathmlBuilder: (i, e) => {
    var t = new L("mglyph", []);
    t.setAttribute("alt", i.alt);
    var r = ve(i.height, e), a = 0;
    if (i.totalheight.number > 0 && (a = ve(i.totalheight, e) - r, t.setAttribute("valign", B(-a))), t.setAttribute("height", B(r + a)), i.width.number > 0) {
      var s = ve(i.width, e);
      t.setAttribute("width", B(s));
    }
    return t.setAttribute("src", i.src), t;
  }
});
q({
  type: "kern",
  names: ["\\kern", "\\mkern", "\\hskip", "\\mskip"],
  numArgs: 1,
  argTypes: ["size"],
  primitive: !0,
  allowedInText: !0,
  handler(i, e) {
    var t = i.parser, r = i.funcName, a = K(e[0], "size");
    if (t.settings.strict) {
      var s = r[1] === "m", n = a.value.unit === "mu";
      s ? (n || t.settings.reportNonstrict("mathVsTextUnits", "LaTeX's " + r + " supports only mu units, " + ("not " + a.value.unit + " units")), t.mode !== "math" && t.settings.reportNonstrict("mathVsTextUnits", "LaTeX's " + r + " works only in math mode")) : n && t.settings.reportNonstrict("mathVsTextUnits", "LaTeX's " + r + " doesn't support mu units");
    }
    return {
      type: "kern",
      mode: t.mode,
      dimension: a.value
    };
  },
  htmlBuilder(i, e) {
    return ki(i.dimension, e);
  },
  mathmlBuilder(i, e) {
    var t = ve(i.dimension, e);
    return new zi(t);
  }
});
q({
  type: "lap",
  names: ["\\mathllap", "\\mathrlap", "\\mathclap"],
  numArgs: 1,
  allowedInText: !0,
  handler: (i, e) => {
    var t = i.parser, r = i.funcName, a = e[0];
    return {
      type: "lap",
      mode: t.mode,
      alignment: r.slice(5),
      body: a
    };
  },
  htmlBuilder: (i, e) => {
    var t;
    i.alignment === "clap" ? (t = R([], [ee(i.body, e)]), t = R(["katex-inner"], [t], e)) : t = R(["katex-inner"], [ee(i.body, e)]);
    var r = R(["katex-fix"], []), a = R([i.alignment], [t, r], e), s = R(["katex-strut"]);
    return s.style.height = B(a.height + a.depth), a.depth && (s.style.verticalAlign = B(-a.depth)), a.children.unshift(s), a = R(["katex-thinbox"], [a], e), R(["mord", "katex-vbox"], [a], e);
  },
  mathmlBuilder: (i, e) => {
    var t = new L("mpadded", [se(i.body, e)]);
    if (i.alignment !== "rlap") {
      var r = i.alignment === "llap" ? "-1" : "-0.5";
      t.setAttribute("lspace", r + "width");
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
  handler(i, e) {
    var t = i.funcName, r = i.parser, a = r.mode;
    r.switchMode("math");
    var s = t === "\\(" ? "\\)" : "$", n = r.parseExpression(!1, s);
    return r.expect(s), r.switchMode(a), {
      type: "styling",
      mode: r.mode,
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
  handler(i, e) {
    throw new I("Mismatched " + i.funcName);
  }
});
var Zr = (i, e) => {
  switch (e.style.size) {
    case V.DISPLAY.size:
      return i.display;
    case V.TEXT.size:
      return i.text;
    case V.SCRIPT.size:
      return i.script;
    case V.SCRIPTSCRIPT.size:
      return i.scriptscript;
    default:
      return i.text;
  }
};
q({
  type: "mathchoice",
  names: ["\\mathchoice"],
  numArgs: 4,
  primitive: !0,
  handler: (i, e) => {
    var t = i.parser;
    return {
      type: "mathchoice",
      mode: t.mode,
      display: be(e[0]),
      text: be(e[1]),
      script: be(e[2]),
      scriptscript: be(e[3])
    };
  },
  htmlBuilder: (i, e) => {
    var t = Zr(i, e), r = Se(t, e, !1);
    return Qe(r);
  },
  mathmlBuilder: (i, e) => {
    var t = Zr(i, e);
    return nt(t, e);
  }
});
var Xi = (i, e, t, r, a, s, n) => {
  i = R([], [i]);
  var l = t && Ze(t), h, u;
  if (e) {
    var m = ee(e, r.havingStyle(a.sup()), r);
    u = {
      elem: m,
      kern: Math.max(r.fontMetrics().bigOpSpacing1, r.fontMetrics().bigOpSpacing3 - m.depth)
    };
  }
  if (t) {
    var f = ee(t, r.havingStyle(a.sub()), r);
    h = {
      elem: f,
      kern: Math.max(r.fontMetrics().bigOpSpacing2, r.fontMetrics().bigOpSpacing4 - f.height)
    };
  }
  var d;
  if (u && h) {
    var v = r.fontMetrics().bigOpSpacing5 + h.elem.height + h.elem.depth + h.kern + i.depth + n;
    d = te({
      positionType: "bottom",
      positionData: v,
      children: [{
        type: "kern",
        size: r.fontMetrics().bigOpSpacing5
      }, {
        type: "elem",
        elem: h.elem,
        marginLeft: B(-s)
      }, {
        type: "kern",
        size: h.kern
      }, {
        type: "elem",
        elem: i
      }, {
        type: "kern",
        size: u.kern
      }, {
        type: "elem",
        elem: u.elem,
        marginLeft: B(s)
      }, {
        type: "kern",
        size: r.fontMetrics().bigOpSpacing5
      }]
    });
  } else if (h) {
    var w = i.height - n;
    d = te({
      positionType: "top",
      positionData: w,
      children: [{
        type: "kern",
        size: r.fontMetrics().bigOpSpacing5
      }, {
        type: "elem",
        elem: h.elem,
        marginLeft: B(-s)
      }, {
        type: "kern",
        size: h.kern
      }, {
        type: "elem",
        elem: i
      }]
    });
  } else if (u) {
    var y = i.depth + n;
    d = te({
      positionType: "bottom",
      positionData: y,
      children: [{
        type: "elem",
        elem: i
      }, {
        type: "kern",
        size: u.kern
      }, {
        type: "elem",
        elem: u.elem,
        marginLeft: B(s)
      }, {
        type: "kern",
        size: r.fontMetrics().bigOpSpacing5
      }]
    });
  } else
    return i;
  var x = [d];
  if (h && s !== 0 && !l) {
    var T = R(["mspace"], [], r);
    T.style.marginRight = B(s), x.unshift(T);
  }
  return R(["mop", "op-limits"], x, r);
}, ji = /* @__PURE__ */ new Set(["\\smallint"]), Ki = (i, e) => {
  var t, r, a = !1, s;
  i.type === "supsub" ? (t = i.sup, r = i.sub, s = K(i.base, "op"), a = !0) : s = K(i, "op");
  var n = e.style, l = !1;
  n.size === V.DISPLAY.size && s.symbol && !ji.has(s.name) && (l = !0);
  var h, u;
  if (s.symbol) {
    var m = l ? "Size2-Regular" : "Size1-Regular", f = "";
    if ((s.name === "\\oiint" || s.name === "\\oiiint") && (f = s.name.slice(1), s.name = f === "oiint" ? "\\iint" : "\\iiint"), h = Te(s.name, m, "math", e, ["mop", "op-symbol", l ? "large-op" : "small-op"]), u = h.italic, f.length > 0) {
      var d = Mi(f + "Size" + (l ? "2" : "1"), e);
      h = te({
        positionType: "individualShift",
        children: [{
          type: "elem",
          elem: h,
          shift: 0
        }, {
          type: "elem",
          elem: d,
          shift: l ? 0.08 : 0
        }]
      }), s.name = "\\" + f, h.classes.unshift("mop"), h.italic = u;
    }
  } else if (s.body) {
    var v = Se(s.body, e, !0);
    v.length === 1 && v[0] instanceof Ie ? (h = v[0], h.classes[0] = "mop") : h = R(["mop"], v, e);
  } else {
    for (var w = [], y = 1; y < s.name.length; y++)
      w.push(tr(s.name[y], s.mode, e));
    h = R(["mop"], w, e);
  }
  var x = 0, T = 0;
  if ((h instanceof Ie || s.name === "\\oiint" || s.name === "\\oiiint") && !s.suppressBaseShift) {
    var C;
    x = (h.height - h.depth) / 2 - e.fontMetrics().axisHeight, T = (C = h.italic) != null ? C : 0;
  }
  return a ? Xi(h, t, r, e, n, T, x) : (x && (h.style.position = "relative", h.style.top = B(x)), h);
}, dn = (i, e) => {
  var t;
  if (i.symbol)
    t = new L("mo", [Fe(i.name, i.mode)]), ji.has(i.name) && t.setAttribute("largeop", "false");
  else if (i.body)
    t = new L("mo", Le(i.body, e));
  else {
    t = new L("mi", [new xe(i.name.slice(1))]);
    var r = new L("mo", [Fe("⁡", "text")]);
    i.parentIsSupSub ? t = new L("mrow", [t, r]) : t = Ai([t, r]);
  }
  return t;
}, mn = {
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
  handler: (i, e) => {
    var t = i.parser, r = i.funcName, a = r;
    return a.length === 1 && (a = mn[a]), {
      type: "op",
      mode: t.mode,
      limits: !0,
      parentIsSupSub: !1,
      symbol: !0,
      name: a
    };
  },
  htmlBuilder: Ki,
  mathmlBuilder: dn
});
q({
  type: "op",
  names: ["\\mathop"],
  numArgs: 1,
  primitive: !0,
  handler: (i, e) => {
    var t = i.parser, r = e[0];
    return {
      type: "op",
      mode: t.mode,
      limits: !1,
      parentIsSupSub: !1,
      symbol: !1,
      body: be(r)
    };
  }
});
var pn = {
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
  handler(i) {
    var e = i.parser, t = i.funcName;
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
  handler(i) {
    var e = i.parser, t = i.funcName;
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
  handler(i) {
    var e = i.parser, t = i.funcName, r = t;
    return r.length === 1 && (r = pn[r]), {
      type: "op",
      mode: e.mode,
      limits: !1,
      parentIsSupSub: !1,
      symbol: !0,
      name: r
    };
  }
});
var Zi = (i, e) => {
  var t, r, a = !1, s;
  i.type === "supsub" ? (t = i.sup, r = i.sub, s = K(i.base, "operatorname"), a = !0) : s = K(i, "operatorname");
  var n;
  if (s.body.length > 0) {
    for (var l = s.body.map((f) => {
      var d = "text" in f ? f.text : void 0;
      return typeof d == "string" ? {
        type: "textord",
        mode: f.mode,
        text: d
      } : f;
    }), h = Se(l, e.withFont("mathrm"), !0), u = 0; u < h.length; u++) {
      var m = h[u];
      m instanceof Ie && (m.text = m.text.replace(/\u2212/, "-").replace(/\u2217/, "*"));
    }
    n = R(["mop"], h, e);
  } else
    n = R(["mop"], [], e);
  return a ? Xi(n, t, r, e, e.style, 0, 0) : n;
}, fn = (i, e) => {
  for (var t = Le(i.body, e.withFont("mathrm")), r = !0, a = 0; a < t.length; a++) {
    var s = t[a];
    if (!(s instanceof zi)) if (s instanceof L)
      switch (s.type) {
        case "mi":
        case "mn":
        case "mspace":
        case "mtext":
          break;
        // Do nothing yet.
        case "mo": {
          var n = s.children[0];
          s.children.length === 1 && n instanceof xe ? n.text = n.text.replace(/\u2212/, "-").replace(/\u2217/, "*") : r = !1;
          break;
        }
        default:
          r = !1;
      }
    else
      r = !1;
  }
  if (r) {
    var l = t.map((m) => m.toText()).join("");
    t = [new xe(l)];
  }
  var h = new L("mi", t);
  h.setAttribute("mathvariant", "normal");
  var u = new L("mo", [Fe("⁡", "text")]);
  return i.parentIsSupSub ? new L("mrow", [h, u]) : Ai([h, u]);
};
q({
  type: "operatorname",
  names: ["\\operatorname@", "\\operatornamewithlimits"],
  numArgs: 1,
  handler: (i, e) => {
    var t = i.parser, r = i.funcName, a = e[0];
    return {
      type: "operatorname",
      mode: t.mode,
      body: be(a),
      alwaysHandleSupSub: r === "\\operatornamewithlimits",
      limits: !1,
      parentIsSupSub: !1
    };
  },
  htmlBuilder: Zi,
  mathmlBuilder: fn
});
g("\\operatorname", "\\@ifstar\\operatornamewithlimits\\operatorname@");
ft({
  type: "ordgroup",
  htmlBuilder(i, e) {
    return i.semisimple ? Qe(Se(i.body, e, !1)) : R(["mord"], Se(i.body, e, !0), e);
  },
  mathmlBuilder(i, e) {
    return nt(i.body, e, !0);
  }
});
q({
  type: "overline",
  names: ["\\overline"],
  numArgs: 1,
  handler(i, e) {
    var t = i.parser, r = e[0];
    return {
      type: "overline",
      mode: t.mode,
      body: r
    };
  },
  htmlBuilder(i, e) {
    var t = ee(i.body, e.havingCrampedStyle()), r = St("overline-line", e), a = e.fontMetrics().defaultRuleThickness, s = te({
      positionType: "firstBaseline",
      children: [{
        type: "elem",
        elem: t
      }, {
        type: "kern",
        size: 3 * a
      }, {
        type: "elem",
        elem: r
      }, {
        type: "kern",
        size: a
      }]
    });
    return R(["mord", "katex-overline"], [s], e);
  },
  mathmlBuilder(i, e) {
    var t = new L("mo", [new xe("‾")]);
    t.setAttribute("stretchy", "true");
    var r = new L("mover", [se(i.body, e), t]);
    return r.setAttribute("accent", "true"), r;
  }
});
q({
  type: "phantom",
  names: ["\\phantom"],
  numArgs: 1,
  allowedInText: !0,
  handler: (i, e) => {
    var t = i.parser, r = e[0];
    return {
      type: "phantom",
      mode: t.mode,
      body: be(r)
    };
  },
  htmlBuilder: (i, e) => {
    var t = Se(i.body, e.withPhantom(), !1);
    return Qe(t);
  },
  mathmlBuilder: (i, e) => {
    var t = Le(i.body, e);
    return new L("mphantom", t);
  }
});
g("\\hphantom", "\\smash{\\phantom{#1}}");
q({
  type: "vphantom",
  names: ["\\vphantom"],
  numArgs: 1,
  allowedInText: !0,
  handler: (i, e) => {
    var t = i.parser, r = e[0];
    return {
      type: "vphantom",
      mode: t.mode,
      body: r
    };
  },
  htmlBuilder: (i, e) => {
    var t = R(["katex-inner"], [ee(i.body, e.withPhantom())]), r = R(["katex-fix"], []);
    return R(["mord", "rlap"], [t, r], e);
  },
  mathmlBuilder: (i, e) => {
    var t = Le(be(i.body), e), r = new L("mphantom", t), a = new L("mpadded", [r]);
    return a.setAttribute("width", "0px"), a;
  }
});
q({
  type: "raisebox",
  names: ["\\raisebox"],
  numArgs: 2,
  argTypes: ["size", "hbox"],
  allowedInText: !0,
  handler(i, e) {
    var t = i.parser, r = K(e[0], "size").value, a = e[1];
    return {
      type: "raisebox",
      mode: t.mode,
      dy: r,
      body: a
    };
  },
  htmlBuilder(i, e) {
    var t = ee(i.body, e), r = ve(i.dy, e);
    return te({
      positionType: "shift",
      positionData: -r,
      children: [{
        type: "elem",
        elem: t
      }]
    });
  },
  mathmlBuilder(i, e) {
    var t = new L("mpadded", [se(i.body, e)]), r = i.dy.number + i.dy.unit;
    return t.setAttribute("voffset", r), t;
  }
});
var Ji = (i, e) => {
  var t = i.parser;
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
  handler: Ji,
  htmlBuilder(i, e) {
    return R(["mord", "reflectbox"], [ee(i.body, e)], e);
  },
  mathmlBuilder(i, e) {
    return se(i.body, e);
  }
});
q({
  type: "reflectbox",
  names: ["\\mathreflectbox"],
  numArgs: 1,
  argTypes: ["math"],
  handler: Ji
});
q({
  type: "internal",
  names: ["\\relax"],
  numArgs: 0,
  allowedInText: !0,
  allowedInArgument: !0,
  handler(i) {
    var e = i.parser;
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
  handler(i, e, t) {
    var r = i.parser, a = t[0], s = K(e[0], "size"), n = K(e[1], "size");
    return {
      type: "rule",
      mode: r.mode,
      shift: a && K(a, "size").value,
      width: s.value,
      height: n.value
    };
  },
  htmlBuilder(i, e) {
    var t = R(["mord", "katex-rule"], [], e), r = ve(i.width, e), a = ve(i.height, e), s = i.shift ? ve(i.shift, e) : 0;
    return t.style.borderRightWidth = B(r), t.style.borderTopWidth = B(a), t.style.bottom = B(s), t.width = r, t.height = a + s, t.depth = -s, t.maxFontSize = a * 1.125 * e.sizeMultiplier, t;
  },
  mathmlBuilder(i, e) {
    var t = ve(i.width, e), r = ve(i.height, e), a = i.shift ? ve(i.shift, e) : 0, s = e.color && e.getColor() || "black", n = new L("mspace");
    n.setAttribute("mathbackground", s), n.setAttribute("width", B(t)), n.setAttribute("height", B(r));
    var l = new L("mpadded", [n]);
    return a >= 0 ? l.setAttribute("height", B(a)) : (l.setAttribute("height", B(a)), l.setAttribute("depth", B(-a))), l.setAttribute("voffset", B(a)), l;
  }
});
function Qi(i, e, t) {
  for (var r = Se(i, e, !1), a = e.sizeMultiplier / t.sizeMultiplier, s = 0; s < r.length; s++) {
    var n = r[s].classes.indexOf("katex-sizing");
    n < 0 ? Array.prototype.push.apply(r[s].classes, e.sizingClasses(t)) : r[s].classes[n + 1] === "reset-size" + e.size && (r[s].classes[n + 1] = "reset-size" + t.size), r[s].height *= a, r[s].depth *= a;
  }
  return Qe(r);
}
var Jr = ["\\tiny", "\\sixptsize", "\\scriptsize", "\\footnotesize", "\\small", "\\normalsize", "\\large", "\\Large", "\\LARGE", "\\huge", "\\Huge"], gn = (i, e) => {
  var t = e.havingSize(i.size);
  return Qi(i.body, t, e);
};
q({
  type: "sizing",
  names: Jr,
  numArgs: 0,
  allowedInText: !0,
  handler: (i, e) => {
    var t = i.breakOnTokenText, r = i.funcName, a = i.parser, s = a.parseExpression(!1, t);
    return {
      type: "sizing",
      mode: a.mode,
      // Figure out what size to use based on the list of functions above
      size: Jr.indexOf(r) + 1,
      body: s
    };
  },
  htmlBuilder: gn,
  mathmlBuilder: (i, e) => {
    var t = e.havingSize(i.size), r = Le(i.body, t), a = new L("mstyle", r);
    return a.setAttribute("mathsize", B(t.sizeMultiplier)), a;
  }
});
q({
  type: "smash",
  names: ["\\smash"],
  numArgs: 1,
  numOptionalArgs: 1,
  allowedInText: !0,
  handler: (i, e, t) => {
    var r = i.parser, a = !1, s = !1, n = t[0] && K(t[0], "ordgroup");
    if (n)
      for (var l, h = 0; h < n.body.length; ++h) {
        var u = n.body[h];
        if (l = a0(u).text, l === "t")
          a = !0;
        else if (l === "b")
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
      mode: r.mode,
      body: m,
      smashHeight: a,
      smashDepth: s
    };
  },
  htmlBuilder: (i, e) => {
    var t = R([], [ee(i.body, e)]);
    if (!i.smashHeight && !i.smashDepth)
      return t;
    if (i.smashHeight && (t.height = 0), i.smashDepth && (t.depth = 0), i.smashHeight && i.smashDepth)
      return R(["mord", "katex-smash"], [t], e);
    if (t.children)
      for (var r = 0; r < t.children.length; r++)
        i.smashHeight && (t.children[r].height = 0), i.smashDepth && (t.children[r].depth = 0);
    var a = te({
      positionType: "firstBaseline",
      children: [{
        type: "elem",
        elem: t
      }]
    });
    return R(["mord"], [a], e);
  },
  mathmlBuilder: (i, e) => {
    var t = new L("mpadded", [se(i.body, e)]);
    return i.smashHeight && t.setAttribute("height", "0px"), i.smashDepth && t.setAttribute("depth", "0px"), t;
  }
});
q({
  type: "sqrt",
  names: ["\\sqrt"],
  numArgs: 1,
  numOptionalArgs: 1,
  handler(i, e, t) {
    var r = i.parser, a = t[0], s = e[0];
    return {
      type: "sqrt",
      mode: r.mode,
      body: s,
      index: a
    };
  },
  htmlBuilder(i, e) {
    var t = ee(i.body, e.havingCrampedStyle());
    t.height === 0 && (t.height = e.fontMetrics().xHeight), t = Mt(t, e);
    var r = e.fontMetrics(), a = r.defaultRuleThickness, s = a;
    e.style.id < V.TEXT.id && (s = e.fontMetrics().xHeight);
    var n = a + s / 4, l = t.height + t.depth + n + a, h = Ks(l, e), u = h.span, m = h.ruleWidth, f = h.advanceWidth, d = u.height - m;
    d > t.height + t.depth + n && (n = (n + d - t.height - t.depth) / 2);
    var v = u.height - t.height - n - m;
    t.style.paddingLeft = B(f);
    var w = te({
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
    if (i.index) {
      var y = e.havingStyle(V.SCRIPTSCRIPT), x = ee(i.index, y, e), T = 0.6 * (w.height - w.depth), C = te({
        positionType: "shift",
        positionData: -T,
        children: [{
          type: "elem",
          elem: x
        }]
      }), z = R(["katex-root"], [C]);
      return R(["mord", "sqrt"], [z, w], e);
    } else
      return R(["mord", "sqrt"], [w], e);
  },
  mathmlBuilder(i, e) {
    var t = i.body, r = i.index;
    return r ? new L("mroot", [se(t, e), se(r, e)]) : new L("msqrt", [se(t, e)]);
  }
});
var Y0 = {
  display: V.DISPLAY,
  text: V.TEXT,
  script: V.SCRIPT,
  scriptscript: V.SCRIPTSCRIPT
};
function vn(i) {
  return i in Y0;
}
q({
  type: "styling",
  names: ["\\displaystyle", "\\textstyle", "\\scriptstyle", "\\scriptscriptstyle"],
  numArgs: 0,
  allowedInText: !0,
  primitive: !0,
  handler(i, e) {
    var t = i.breakOnTokenText, r = i.funcName, a = i.parser, s = a.parseExpression(!0, t), n = r.slice(1, r.length - 5);
    if (!vn(n))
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
  htmlBuilder(i, e) {
    var t = Y0[i.style], r = e.havingStyle(t);
    return i.resetFont && (r = r.withFont("")), Qi(i.body, r, e);
  },
  mathmlBuilder(i, e) {
    var t = Y0[i.style], r = e.havingStyle(t);
    i.resetFont && (r = r.withFont(""));
    var a = Le(i.body, r), s = new L("mstyle", a), n = {
      display: ["0", "true"],
      text: ["0", "false"],
      script: ["1", "false"],
      scriptscript: ["2", "false"]
    }, l = n[i.style];
    return s.setAttribute("scriptlevel", l[0]), s.setAttribute("displaystyle", l[1]), s;
  }
});
var yn = function(e, t) {
  var r = e.base;
  if (r)
    if (r.type === "op") {
      var a = r.limits && (t.style.size === V.DISPLAY.size || r.alwaysHandleSupSub);
      return a ? Ki : null;
    } else if (r.type === "operatorname") {
      var s = r.alwaysHandleSupSub && (t.style.size === V.DISPLAY.size || r.limits);
      return s ? Zi : null;
    } else {
      if (r.type === "accent")
        return Ze(r.base) ? Pi : null;
      if (r.type === "horizBrace") {
        var n = !e.sub;
        return n === r.isOver ? Yi : null;
      } else
        return null;
    }
  else return null;
};
ft({
  type: "supsub",
  htmlBuilder(i, e) {
    var t = yn(i, e);
    if (t)
      return t(i, e);
    var r = i.base, a = i.sup, s = i.sub, n = ee(r, e), l, h, u = e.fontMetrics(), m = 0, f = 0, d = r && Ze(r);
    if (a) {
      var v = e.havingStyle(e.style.sup());
      l = ee(a, v, e), d || (m = n.height - v.fontMetrics().supDrop * v.sizeMultiplier / e.sizeMultiplier);
    }
    if (s) {
      var w = e.havingStyle(e.style.sub());
      h = ee(s, w, e), d || (f = n.depth + w.fontMetrics().subDrop * w.sizeMultiplier / e.sizeMultiplier);
    }
    var y;
    e.style === V.DISPLAY ? y = u.sup1 : e.style.cramped ? y = u.sup3 : y = u.sup2;
    var x = e.sizeMultiplier, T = B(0.5 / u.ptPerEm / x), C = null;
    if (h) {
      var z = i.base && i.base.type === "op" && i.base.name && (i.base.name === "\\oiint" || i.base.name === "\\oiiint");
      if (n instanceof Ie || z) {
        var P;
        C = B(-((P = n.italic) != null ? P : 0));
      }
    }
    var A;
    if (l && h) {
      m = Math.max(m, y, l.depth + 0.25 * u.xHeight), f = Math.max(f, u.sub2);
      var $ = u.defaultRuleThickness, D = 4 * $;
      if (m - l.depth - (h.height - f) < D) {
        f = D - (m - l.depth) + h.height;
        var N = 0.8 * u.xHeight - (m - l.depth);
        N > 0 && (m += N, f -= N);
      }
      var F = [{
        type: "elem",
        elem: h,
        shift: f,
        marginRight: T,
        marginLeft: C
      }, {
        type: "elem",
        elem: l,
        shift: -m,
        marginRight: T
      }];
      A = te({
        positionType: "individualShift",
        children: F
      });
    } else if (h) {
      f = Math.max(f, u.sub1, h.height - 0.8 * u.xHeight);
      var H = [{
        type: "elem",
        elem: h,
        marginLeft: C,
        marginRight: T
      }];
      A = te({
        positionType: "shift",
        positionData: f,
        children: H
      });
    } else if (l)
      m = Math.max(m, y, l.depth + 0.25 * u.xHeight), A = te({
        positionType: "shift",
        positionData: -m,
        children: [{
          type: "elem",
          elem: l,
          marginRight: T
        }]
      });
    else
      throw new Error("supsub must have either sup or sub.");
    var Q = G0(n, "right") || "mord";
    return R([Q], [n, R(["msupsub"], [A])], e);
  },
  mathmlBuilder(i, e) {
    var t = !1, r, a;
    i.base && i.base.type === "horizBrace" && (a = !!i.sup, a === i.base.isOver && (t = !0, r = i.base.isOver)), i.base && (i.base.type === "op" || i.base.type === "operatorname") && (i.base.parentIsSupSub = !0);
    var s = [se(i.base, e)];
    i.sub && s.push(se(i.sub, e)), i.sup && s.push(se(i.sup, e));
    var n;
    if (t)
      n = r ? "mover" : "munder";
    else if (i.sub)
      if (i.sup) {
        var u = i.base;
        u && u.type === "op" && u.limits && e.style === V.DISPLAY || u && u.type === "operatorname" && u.alwaysHandleSupSub && (e.style === V.DISPLAY || u.limits) ? n = "munderover" : n = "msubsup";
      } else {
        var h = i.base;
        h && h.type === "op" && h.limits && (e.style === V.DISPLAY || h.alwaysHandleSupSub) || h && h.type === "operatorname" && h.alwaysHandleSupSub && (h.limits || e.style === V.DISPLAY) ? n = "munder" : n = "msub";
      }
    else {
      var l = i.base;
      l && l.type === "op" && l.limits && (e.style === V.DISPLAY || l.alwaysHandleSupSub) || l && l.type === "operatorname" && l.alwaysHandleSupSub && (l.limits || e.style === V.DISPLAY) ? n = "mover" : n = "msup";
    }
    return new L(n, s);
  }
});
ft({
  type: "atom",
  htmlBuilder(i, e) {
    return tr(i.text, i.mode, e, ["m" + i.family]);
  },
  mathmlBuilder(i, e) {
    var t = new L("mo", [Fe(i.text, i.mode)]);
    if (i.family === "bin") {
      var r = ar(i, e);
      r === "bold-italic" && t.setAttribute("mathvariant", r);
    } else i.family === "punct" ? t.setAttribute("separator", "true") : (i.family === "open" || i.family === "close") && t.setAttribute("stretchy", "false");
    return t;
  }
});
var ea = {
  mi: "italic",
  mn: "normal",
  mtext: "normal"
};
ft({
  type: "mathord",
  htmlBuilder(i, e) {
    return t0(i, e);
  },
  mathmlBuilder(i, e) {
    var t = new L("mi", [Fe(i.text, i.mode, e)]), r = ar(i, e) || "italic";
    return r !== ea[t.type] && t.setAttribute("mathvariant", r), t;
  }
});
ft({
  type: "textord",
  htmlBuilder(i, e) {
    return t0(i, e);
  },
  mathmlBuilder(i, e) {
    var t = Fe(i.text, i.mode, e), r = ar(i, e) || "normal", a;
    return i.mode === "text" ? a = new L("mtext", [t]) : /[0-9]/.test(i.text) ? a = new L("mn", [t]) : i.text === "\\prime" ? a = new L("mo", [t]) : a = new L("mi", [t]), r !== ea[a.type] && a.setAttribute("mathvariant", r), a;
  }
});
var Qr = /* @__PURE__ */ new Map([["\\nobreak", "nobreak"], ["\\allowbreak", "allowbreak"]]), ei = /* @__PURE__ */ new Map([[" ", {}], ["\\ ", {}], ["~", {
  className: "nobreak"
}], ["\\space", {}], ["\\nobreakspace", {
  className: "nobreak"
}]]);
ft({
  type: "spacing",
  htmlBuilder(i, e) {
    var t = ei.get(i.text), r = Qr.get(i.text);
    if (t) {
      var a = t.className || "";
      if (i.mode === "text") {
        var s = t0(i, e);
        return s.classes.push(a), s;
      } else
        return R(["mspace", a], [tr(i.text, i.mode, e)], e);
    } else {
      if (r)
        return R(["mspace", r], [], e);
      throw new I('Unknown type of space "' + i.text + '"');
    }
  },
  mathmlBuilder(i, e) {
    var t;
    if (ei.has(i.text))
      t = new L("mtext", [new xe(" ")]);
    else {
      if (Qr.has(i.text))
        return new L("mspace");
      throw new I('Unknown type of space "' + i.text + '"');
    }
    return t;
  }
});
var ti = () => {
  var i = new L("mtd", []);
  return i.setAttribute("width", "50%"), i;
};
ft({
  type: "tag",
  mathmlBuilder(i, e) {
    var t = new L("mtable", [new L("mtr", [ti(), new L("mtd", [nt(i.body, e)]), ti(), new L("mtd", [nt(i.tag, e)])])]);
    return t.setAttribute("width", "100%"), t;
  }
});
var ri = {
  "\\text": void 0,
  "\\textrm": "textrm",
  "\\textsf": "textsf",
  "\\texttt": "texttt",
  "\\textnormal": "textrm"
}, ii = {
  "\\textbf": "textbf",
  "\\textmd": "textmd"
}, bn = {
  "\\textit": "textit",
  "\\textup": "textup"
}, ai = (i, e) => {
  var t = i.font;
  if (t) {
    if (ri[t])
      return e.withTextFontFamily(ri[t]);
    if (ii[t])
      return e.withTextFontWeight(ii[t]);
    if (t === "\\emph")
      return e.fontShape === "textit" ? e.withTextFontShape("textup") : e.withTextFontShape("textit");
  } else return e;
  return e.withTextFontShape(bn[t]);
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
  handler(i, e) {
    var t = i.parser, r = i.funcName, a = e[0];
    return {
      type: "text",
      mode: t.mode,
      body: be(a),
      font: r
    };
  },
  htmlBuilder(i, e) {
    var t = ai(i, e), r = Se(i.body, t, !0);
    return R(["mord", "text"], r, t);
  },
  mathmlBuilder(i, e) {
    var t = ai(i, e);
    return nt(i.body, t);
  }
});
q({
  type: "underline",
  names: ["\\underline"],
  numArgs: 1,
  allowedInText: !0,
  handler(i, e) {
    var t = i.parser;
    return {
      type: "underline",
      mode: t.mode,
      body: e[0]
    };
  },
  htmlBuilder(i, e) {
    var t = ee(i.body, e), r = St("underline-line", e), a = e.fontMetrics().defaultRuleThickness, s = te({
      positionType: "top",
      positionData: t.height,
      children: [{
        type: "kern",
        size: a
      }, {
        type: "elem",
        elem: r
      }, {
        type: "kern",
        size: 3 * a
      }, {
        type: "elem",
        elem: t
      }]
    });
    return R(["mord", "katex-underline"], [s], e);
  },
  mathmlBuilder(i, e) {
    var t = new L("mo", [new xe("‾")]);
    t.setAttribute("stretchy", "true");
    var r = new L("munder", [se(i.body, e), t]);
    return r.setAttribute("accentunder", "true"), r;
  }
});
q({
  type: "vcenter",
  names: ["\\vcenter"],
  numArgs: 1,
  argTypes: ["original"],
  // In LaTeX, \vcenter can act only on a box.
  allowedInText: !1,
  handler(i, e) {
    var t = i.parser;
    return {
      type: "vcenter",
      mode: t.mode,
      body: e[0]
    };
  },
  htmlBuilder(i, e) {
    var t = ee(i.body, e), r = e.fontMetrics().axisHeight, a = 0.5 * (t.height - r - (t.depth + r));
    return te({
      positionType: "shift",
      positionData: a,
      children: [{
        type: "elem",
        elem: t
      }]
    });
  },
  mathmlBuilder(i, e) {
    var t = new L("mpadded", [se(i.body, e)], ["vcenter"]);
    return new L("mrow", [t]);
  }
});
q({
  type: "verb",
  names: ["\\verb"],
  numArgs: 0,
  allowedInText: !0,
  handler(i, e, t) {
    throw new I("\\verb ended by end of line instead of matching delimiter");
  },
  htmlBuilder(i, e) {
    for (var t = si(i), r = [], a = e.havingStyle(e.style.text()), s = 0; s < t.length; s++) {
      var n = t[s];
      n === "~" && (n = "\\textasciitilde"), r.push(Te(n, "Typewriter-Regular", i.mode, a, ["mord", "texttt"]));
    }
    return R(["mord", "text"].concat(a.sizingClasses(e)), wi(r), a);
  },
  mathmlBuilder(i, e) {
    var t = new xe(si(i)), r = new L("mtext", [t]);
    return r.setAttribute("mathvariant", "monospace"), r;
  }
});
var si = (i) => i.body.replace(/ /g, i.star ? "␣" : " "), rt = Ci, ta = `[ \r
	]`, xn = "\\\\[a-zA-Z@]+", wn = "\\\\[^\uD800-\uDFFF]", kn = "(" + xn + ")" + ta + "*", Sn = `\\\\(
|[ \r	]+
?)[ \r	]*`, X0 = "[̀-ͯ]", Mn = new RegExp(X0 + "+$"), Cn = "(" + ta + "+)|" + // whitespace
(Sn + "|") + // \whitespace
"([!-\\[\\]-‧‪-퟿豈-￿]" + // single codepoint
(X0 + "*") + // ...plus accents
"|[\uD800-\uDBFF][\uDC00-\uDFFF]" + // surrogate pair
(X0 + "*") + // ...plus accents
"|\\\\verb\\*([^]).*?\\4|\\\\verb([^*a-zA-Z]).*?\\5" + // \verb unstarred
("|" + kn) + // \macroName + spaces
("|" + wn + ")");
class ni {
  constructor(e, t) {
    this.input = void 0, this.settings = void 0, this.tokenRegex = void 0, this.catcodes = void 0, this.input = e, this.settings = t, this.tokenRegex = new RegExp(Cn, "g"), this.catcodes = {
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
      return new Pe("EOF", new Ee(this, t, t));
    var r = this.tokenRegex.exec(e);
    if (r === null || r.index !== t)
      throw new I("Unexpected character: '" + e[t] + "'", new Pe(e[t], new Ee(this, t, t + 1)));
    var a = r[6] || r[3] || (r[2] ? "\\ " : " ");
    if (this.catcodes[a] === 14) {
      var s = e.indexOf(`
`, this.tokenRegex.lastIndex);
      return s === -1 ? (this.tokenRegex.lastIndex = e.length, this.settings.reportNonstrict("commentAtEnd", "% comment has no terminating newline; LaTeX would fail because of commenting the end of math mode (e.g. $)")) : this.tokenRegex.lastIndex = s + 1, this.lex();
    }
    return new Pe(a, new Ee(this, t, this.tokenRegex.lastIndex));
  }
}
class Tn {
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
  set(e, t, r) {
    if (r === void 0 && (r = !1), r) {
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
var An = _i;
g("\\noexpand", function(i) {
  var e = i.popToken();
  return i.isExpandable(e.text) && (e.noexpand = !0, e.treatAsRelax = !0), {
    tokens: [e],
    numArgs: 0
  };
});
g("\\expandafter", function(i) {
  var e = i.popToken();
  return i.expandOnce(!0), {
    tokens: [e],
    numArgs: 0
  };
});
g("\\@firstoftwo", function(i) {
  var e = i.consumeArgs(2);
  return {
    tokens: e[0],
    numArgs: 0
  };
});
g("\\@secondoftwo", function(i) {
  var e = i.consumeArgs(2);
  return {
    tokens: e[1],
    numArgs: 0
  };
});
g("\\@ifnextchar", function(i) {
  var e = i.consumeArgs(3);
  i.consumeSpaces();
  var t = i.future();
  return e[0].length === 1 && e[0][0].text === t.text ? {
    tokens: e[1],
    numArgs: 0
  } : {
    tokens: e[2],
    numArgs: 0
  };
});
g("\\@ifstar", "\\@ifnextchar *{\\@firstoftwo{#1}}");
g("\\TextOrMath", function(i) {
  var e = i.consumeArgs(2);
  return i.mode === "text" ? {
    tokens: e[0],
    numArgs: 0
  } : {
    tokens: e[1],
    numArgs: 0
  };
});
var oi = {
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
g("\\char", function(i) {
  var e = i.popToken(), t, r = 0;
  if (e.text === "'")
    t = 8, e = i.popToken();
  else if (e.text === '"')
    t = 16, e = i.popToken();
  else if (e.text === "`")
    if (e = i.popToken(), e.text[0] === "\\")
      r = e.text.charCodeAt(1);
    else {
      if (e.text === "EOF")
        throw new I("\\char` missing argument");
      r = e.text.charCodeAt(0);
    }
  else
    t = 10;
  if (t) {
    if (r = oi[e.text], r == null || r >= t)
      throw new I("Invalid base-" + t + " digit " + e.text);
    for (var a; (a = oi[i.future().text]) != null && a < t; )
      r *= t, r += a, i.popToken();
  }
  return "\\@char{" + r + "}";
});
var hr = (i, e, t, r) => {
  var a = i.consumeArg().tokens;
  if (a.length !== 1)
    throw new I("\\newcommand's first argument must be a macro name");
  var s = a[0].text, n = i.isDefined(s);
  if (n && !e)
    throw new I("\\newcommand{" + s + "} attempting to redefine " + (s + "; use \\renewcommand"));
  if (!n && !t)
    throw new I("\\renewcommand{" + s + "} when command " + s + " does not yet exist; use \\newcommand");
  var l = 0;
  if (a = i.consumeArg().tokens, a.length === 1 && a[0].text === "[") {
    for (var h = "", u = i.expandNextToken(); u.text !== "]" && u.text !== "EOF"; )
      h += u.text, u = i.expandNextToken();
    if (!h.match(/^\s*[0-9]+\s*$/))
      throw new I("Invalid number of arguments: " + h);
    l = parseInt(h), a = i.consumeArg().tokens;
  }
  return n && r || i.macros.set(s, {
    tokens: a,
    numArgs: l
  }), "";
};
g("\\newcommand", (i) => hr(i, !1, !0, !1));
g("\\renewcommand", (i) => hr(i, !0, !1, !1));
g("\\providecommand", (i) => hr(i, !0, !0, !0));
g("\\message", (i) => {
  var e = i.consumeArgs(1)[0];
  return console.log(e.reverse().map((t) => t.text).join("")), "";
});
g("\\errmessage", (i) => {
  var e = i.consumeArgs(1)[0];
  return console.error(e.reverse().map((t) => t.text).join("")), "";
});
g("\\show", (i) => {
  var e = i.popToken(), t = e.text;
  return console.log(e, i.macros.get(t), rt[t], de.math[t], de.text[t]), "";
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
var li = {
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
}, zn = /* @__PURE__ */ new Set(["bin", "rel"]);
g("\\dots", function(i) {
  var e = "\\dotso", t = i.expandAfterFuture().text;
  return t in li ? e = li[t] : (t.slice(0, 4) === "\\not" || t in de.math && zn.has(de.math[t].group)) && (e = "\\dotsb"), e;
});
var cr = {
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
g("\\dotso", function(i) {
  var e = i.future().text;
  return e in cr ? "\\ldots\\," : "\\ldots";
});
g("\\dotsc", function(i) {
  var e = i.future().text;
  return e in cr && e !== "," ? "\\ldots\\," : "\\ldots";
});
g("\\cdots", function(i) {
  var e = i.future().text;
  return e in cr ? "\\@cdots\\," : "\\@cdots";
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
g("\\tag@literal", (i) => {
  if (i.macros.get("\\df@tag"))
    throw new I("Multiple \\tag");
  return "\\gdef\\df@tag{\\text{#1}}";
});
g("\\bmod", "\\mathchoice{\\mskip1mu}{\\mskip1mu}{\\mskip5mu}{\\mskip5mu}\\mathbin{\\rm mod}\\mathchoice{\\mskip1mu}{\\mskip1mu}{\\mskip5mu}{\\mskip5mu}");
g("\\pod", "\\allowbreak\\mathchoice{\\mkern18mu}{\\mkern8mu}{\\mkern8mu}{\\mkern8mu}(#1)");
g("\\pmod", "\\pod{{\\rm mod}\\mkern6mu#1}");
g("\\mod", "\\allowbreak\\mathchoice{\\mkern18mu}{\\mkern12mu}{\\mkern12mu}{\\mkern12mu}{\\rm mod}\\,\\,#1");
g("\\newline", "\\\\\\relax");
g("\\TeX", "\\textrm{\\html@mathml{T\\kern-.1667em\\raisebox{-.5ex}{E}\\kern-.125emX}{TeX}}");
var ra = B(Ue["Main-Regular"][84][1] - 0.7 * Ue["Main-Regular"][65][1]);
g("\\LaTeX", "\\textrm{\\html@mathml{" + ("L\\kern-.36em\\raisebox{" + ra + "}{\\scriptstyle A}") + "\\kern-.15em\\TeX}{LaTeX}}");
g("\\KaTeX", "\\textrm{\\html@mathml{" + ("K\\kern-.17em\\raisebox{" + ra + "}{\\scriptstyle A}") + "\\kern-.15em\\TeX}{KaTeX}}");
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
var ia = (i) => (e) => {
  var t = e.consumeArg().tokens, r = e.consumeArg().tokens, a = e.consumeArg().tokens, s = e.consumeArg().tokens, n = e.macros.get("|"), l = e.macros.get("\\|");
  e.macros.beginGroup();
  var h = (f) => (d) => {
    i && (d.macros.set("|", n), a.length && d.macros.set("\\|", l));
    var v = f;
    if (!f && a.length) {
      var w = d.future();
      w.text === "|" && (d.popToken(), v = !0);
    }
    return {
      tokens: v ? a : r,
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
g("\\bra@ket", ia(!1));
g("\\bra@set", ia(!0));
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
var aa = {
  "^": !0,
  // Parser.js
  _: !0,
  // Parser.js
  "\\limits": !0,
  // Parser.js
  "\\nolimits": !0
  // Parser.js
};
class $n {
  constructor(e, t, r) {
    this.settings = void 0, this.expansionCount = void 0, this.lexer = void 0, this.macros = void 0, this.stack = void 0, this.mode = void 0, this.settings = t, this.expansionCount = 0, this.feed(e), this.macros = new Tn(An, t.macros), this.mode = r, this.stack = [];
  }
  /**
   * Feed a new input string to the same MacroExpander
   * (with existing macros etc.).
   */
  feed(e) {
    this.lexer = new ni(e, this.settings);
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
    var t, r, a;
    if (e) {
      if (this.consumeSpaces(), this.future().text !== "[")
        return null;
      t = this.popToken();
      var s = this.consumeArg(["]"]);
      a = s.tokens, r = s.end;
    } else {
      var n = this.consumeArg();
      a = n.tokens, t = n.start, r = n.end;
    }
    return this.pushToken(new Pe("EOF", r.loc)), this.pushTokens(a), new Pe("", Ee.range(t, r));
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
    var t = [], r = e && e.length > 0;
    r || this.consumeSpaces();
    var a = this.future(), s, n = 0, l = 0;
    do {
      if (s = this.popToken(), t.push(s), s.text === "{")
        ++n;
      else if (s.text === "}") {
        if (--n, n === -1)
          throw new I("Extra }", s);
      } else if (s.text === "EOF")
        throw new I("Unexpected end of input in a macro argument, expected '" + (e && r ? e[l] : "}") + "'", s);
      if (e && r)
        if ((n === 0 || n === 1 && e[l] === "{") && s.text === e[l]) {
          if (++l, l === e.length) {
            t.splice(-l, l);
            break;
          }
        } else
          l = 0;
    } while (n !== 0 || r);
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
      for (var r = t[0], a = 0; a < r.length; a++) {
        var s = this.popToken();
        if (r[a] !== s.text)
          throw new I("Use of the macro doesn't match its definition", s);
      }
    }
    for (var n = [], l = 0; l < e; l++)
      n.push(this.consumeArg(t && t[l + 1]).tokens);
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
    var t = this.popToken(), r = t.text, a = t.noexpand ? null : this._getExpansion(r);
    if (a == null || e && a.unexpandable) {
      if (e && a == null && r[0] === "\\" && !this.isDefined(r))
        throw new I("Undefined control sequence: " + r);
      return this.pushToken(t), !1;
    }
    this.countExpansion(1);
    var s = a.tokens, n = this.consumeArgs(a.numArgs, a.delimiters);
    if (a.numArgs) {
      s = s.slice();
      for (var l = s.length - 1; l >= 0; --l) {
        var h = s[l];
        if (h.text === "#") {
          if (l === 0)
            throw new I("Incomplete placeholder at end of macro body", h);
          if (h = s[--l], h.text === "#")
            s.splice(l + 1, 1);
          else if (/^[1-9]$/.test(h.text))
            s.splice(l, 2, ...n[+h.text - 1]);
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
    return this.macros.has(e) ? this.expandTokens([new Pe(e)]) : void 0;
  }
  /**
   * Fully expand the given token stream and return the resulting list of
   * tokens.  Note that the input tokens are in reverse order, but the
   * output tokens are in forward order.
   */
  expandTokens(e) {
    var t = [], r = this.stack.length;
    for (this.pushTokens(e); this.stack.length > r; )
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
    return t && t.map((r) => r.text).join("");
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
      var r = this.lexer.catcodes[e];
      if (r != null && r !== 13)
        return;
    }
    var a = typeof t == "function" ? t(this) : t;
    if (typeof a == "string") {
      var s = 0;
      if (a.includes("#"))
        for (var n = a.replace(/##/g, ""); n.includes("#" + (s + 1)); )
          ++s;
      for (var l = new ni(a, this.settings), h = [], u = l.lex(); u.text !== "EOF"; )
        h.push(u), u = l.lex();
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
    return this.macros.has(e) || Object.prototype.hasOwnProperty.call(rt, e) || Object.prototype.hasOwnProperty.call(de.math, e) || Object.prototype.hasOwnProperty.call(de.text, e) || Object.prototype.hasOwnProperty.call(aa, e);
  }
  /**
   * Determine whether a command is expandable.
   */
  isExpandable(e) {
    var t = this.macros.get(e);
    return t != null ? typeof t == "string" || typeof t == "function" || !t.unexpandable : Object.prototype.hasOwnProperty.call(rt, e) && !rt[e].primitive;
  }
}
var hi = /^[₊₋₌₍₎₀₁₂₃₄₅₆₇₈₉ₐₑₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓᵦᵧᵨᵩᵪ]/, Xt = Object.freeze({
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
}), A0 = {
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
}, ci = {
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
class h0 {
  constructor(e, t) {
    this.mode = void 0, this.gullet = void 0, this.settings = void 0, this.leftrightDepth = void 0, this.nextToken = void 0, this.mode = "math", this.gullet = new $n(e, t, this.mode), this.settings = t, this.leftrightDepth = 0, this.nextToken = null;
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
    this.consume(), this.gullet.pushToken(new Pe("}")), this.gullet.pushTokens(e);
    var r = this.parseExpression(!1);
    return this.expect("}"), this.nextToken = t, r;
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
    for (var r = []; ; ) {
      this.mode === "math" && this.consumeSpaces();
      var a = this.fetch();
      if (h0.endOfExpression.has(a.text) || t && a.text === t || e && rt[a.text] && rt[a.text].infix)
        break;
      var s = this.parseAtom(t);
      if (s) {
        if (s.type === "internal")
          continue;
      } else break;
      r.push(s);
    }
    return this.mode === "text" && this.formLigatures(r), this.handleInfixNodes(r);
  }
  /**
   * Rewrites infix operators such as \over with corresponding commands such
   * as \frac.
   *
   * There can only be one infix operator per group.  If there's more than one
   * then the expression is ambiguous.  This can be resolved by adding {}.
   */
  handleInfixNodes(e) {
    for (var t = -1, r, a = 0; a < e.length; a++) {
      var s = e[a];
      if (s.type === "infix") {
        if (t !== -1)
          throw new I("only one infix operator per group", s.token);
        t = a, r = s.replaceWith;
      }
    }
    if (t !== -1 && r) {
      var n, l, h = e.slice(0, t), u = e.slice(t + 1);
      h.length === 1 && h[0].type === "ordgroup" ? n = h[0] : n = {
        type: "ordgroup",
        mode: this.mode,
        body: h
      }, u.length === 1 && u[0].type === "ordgroup" ? l = u[0] : l = {
        type: "ordgroup",
        mode: this.mode,
        body: u
      };
      var m;
      return r === "\\\\abovefrac" ? m = this.callFunction(r, [n, e[t], l], []) : m = this.callFunction(r, [n, l], []), [m];
    } else
      return e;
  }
  /**
   * Handle a subscript or superscript with nice errors.
   */
  handleSupSubscript(e) {
    var t = this.fetch(), r = t.text;
    this.consume(), this.consumeSpaces();
    var a;
    do {
      var s;
      a = this.parseGroup(e);
    } while (((s = a) == null ? void 0 : s.type) === "internal");
    if (!a)
      throw new I("Expected group after '" + r + "'", t);
    return a;
  }
  /**
   * Converts the textual input of an unsupported command into a text node
   * contained within a color node whose color is determined by errorColor
   */
  formatUnsupportedCmd(e) {
    for (var t = [], r = 0; r < e.length; r++)
      t.push({
        type: "textord",
        mode: "text",
        text: e[r]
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
    for (var r, a; ; ) {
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
        if (r)
          throw new I("Double superscript", s);
        r = this.handleSupSubscript("superscript");
      } else if (s.text === "_") {
        if (a)
          throw new I("Double subscript", s);
        a = this.handleSupSubscript("subscript");
      } else if (s.text === "'") {
        if (r)
          throw new I("Double superscript", s);
        var n = {
          type: "textord",
          mode: this.mode,
          text: "\\prime"
        }, l = [n];
        for (this.consume(); this.fetch().text === "'"; )
          l.push(n), this.consume();
        this.fetch().text === "^" && l.push(this.handleSupSubscript("superscript")), r = {
          type: "ordgroup",
          mode: this.mode,
          body: l
        };
      } else if (Xt[s.text]) {
        var h = hi.test(s.text), u = [];
        for (u.push(new Pe(Xt[s.text])), this.consume(); ; ) {
          var m = this.fetch().text;
          if (!Xt[m] || hi.test(m) !== h)
            break;
          u.unshift(new Pe(Xt[m])), this.consume();
        }
        var f = this.subparse(u);
        h ? a = {
          type: "ordgroup",
          mode: "math",
          body: f
        } : r = {
          type: "ordgroup",
          mode: "math",
          body: f
        };
      } else
        break;
    }
    return r && a ? {
      type: "supsub",
      mode: this.mode,
      base: t,
      sup: r,
      sub: a
    } : r ? {
      type: "supsub",
      mode: this.mode,
      base: t,
      sup: r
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
    var r = this.fetch(), a = r.text, s = rt[a];
    if (!s)
      return null;
    if (this.consume(), t && t !== "atom" && !s.allowedInArgument)
      throw new I("Got function '" + a + "' with no arguments" + (t ? " as " + t : ""), r);
    if (this.mode === "text" && !s.allowedInText)
      throw new I("Can't use function '" + a + "' in text mode", r);
    if (this.mode === "math" && s.allowedInMath === !1)
      throw new I("Can't use function '" + a + "' in math mode", r);
    var n = this.parseArguments(a, s), l = n.args, h = n.optArgs;
    return this.callFunction(a, l, h, r, e);
  }
  /**
   * Call a function handler with a suitable context and arguments.
   */
  callFunction(e, t, r, a, s) {
    var n = {
      funcName: e,
      parser: this,
      token: a,
      breakOnTokenText: s
    }, l = rt[e];
    if (l && l.handler)
      return l.handler(n, t, r);
    throw new I("No function handler for " + e);
  }
  /**
   * Parses the arguments of a function or environment
   */
  parseArguments(e, t) {
    var r, a = (r = t.numOptionalArgs) != null ? r : 0, s = t.numArgs + a;
    if (s === 0)
      return {
        args: [],
        optArgs: []
      };
    for (var n = [], l = [], h = 0; h < s; h++) {
      var u, m = (u = t.argTypes) == null ? void 0 : u[h], f = h < a;
      ("primitive" in t && t.primitive && m == null || // \sqrt expands into primitive if optional argument doesn't exist
      t.type === "sqrt" && h === 1 && l[0] == null) && (m = "primitive");
      var d = this.parseGroupOfType("argument to '" + e + "'", m, f);
      if (f)
        l.push(d);
      else if (d != null)
        n.push(d);
      else
        throw new I("Null argument, please report this as a bug");
    }
    return {
      args: n,
      optArgs: l
    };
  }
  /**
   * Parses a group when the mode is changing.
   */
  parseGroupOfType(e, t, r) {
    switch (t) {
      case "color":
        return this.parseColorGroup(r);
      case "size":
        return this.parseSizeGroup(r);
      case "url":
        return this.parseUrlGroup(r);
      case "math":
      case "text":
        return this.parseArgumentGroup(r, t);
      case "hbox": {
        var a = this.parseArgumentGroup(r, "text");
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
        var s = this.parseStringGroup(r);
        return s != null ? {
          type: "raw",
          mode: "text",
          string: s.text
        } : null;
      }
      case "primitive": {
        if (r)
          throw new I("A primitive argument cannot be optional");
        var n = this.parseGroup(e);
        if (n == null)
          throw new I("Expected group as " + e, this.fetch());
        return n;
      }
      case "original":
      case void 0:
        return this.parseArgumentGroup(r);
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
    for (var r = "", a; (a = this.fetch()).text !== "EOF"; )
      r += a.text, this.consume();
    return this.consume(), t.text = r, t;
  }
  /**
   * Parses a regex-delimited group: the largest sequence of tokens
   * whose concatenated strings match `regex`. Returns the string
   * formed by the tokens plus some position information.
   */
  parseRegexGroup(e, t) {
    for (var r = this.fetch(), a = r, s = "", n; (n = this.fetch()).text !== "EOF" && e.test(s + n.text); )
      a = n, s += a.text, this.consume();
    if (s === "")
      throw new I("Invalid " + t + ": '" + r.text + "'", r);
    return r.range(a, s);
  }
  /**
   * Parses a color description.
   */
  parseColorGroup(e) {
    var t = this.parseStringGroup(e);
    if (t == null)
      return null;
    var r = /^(#[a-f0-9]{3,4}|#[a-f0-9]{6}|#[a-f0-9]{8}|[a-f0-9]{6}|[a-z]+)$/i.exec(t.text);
    if (!r)
      throw new I("Invalid color: '" + t.text + "'", t);
    var a = r[0];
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
    var t, r = !1;
    if (this.gullet.consumeSpaces(), !e && this.gullet.future().text !== "{" ? t = this.parseRegexGroup(/^[-+]? *(?:$|\d+|\d+\.\d*|\.\d*) *[a-z]{0,2} *$/, "size") : t = this.parseStringGroup(e), !t)
      return null;
    !e && t.text.length === 0 && (t.text = "0pt", r = !0);
    var a = /([-+]?) *(\d+(?:\.\d*)?|\.\d+) *([a-z]{2})/.exec(t.text);
    if (!a)
      throw new I("Invalid size: '" + t.text + "'", t);
    var s = {
      number: +(a[1] + a[2]),
      // sign + magnitude, cast to number
      unit: a[3]
    };
    if (!gi(s))
      throw new I("Invalid unit: '" + s.unit + "'", t);
    return {
      type: "size",
      mode: this.mode,
      value: s,
      isBlank: r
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
    var r = t.text.replace(/\\([#$%&~_^{}])/g, "$1");
    return {
      type: "url",
      mode: this.mode,
      url: r
    };
  }
  /**
   * Parses an argument with the mode specified.
   */
  parseArgumentGroup(e, t) {
    var r = this.gullet.scanArgument(e);
    if (r == null)
      return null;
    var a = this.mode;
    t && this.switchMode(t), this.gullet.beginGroup();
    var s = this.parseExpression(!1, "EOF");
    this.expect("EOF"), this.gullet.endGroup();
    var n = {
      type: "ordgroup",
      mode: this.mode,
      loc: r.loc,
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
    var r = this.fetch(), a = r.text, s;
    if (a === "{" || a === "\\begingroup") {
      this.consume();
      var n = a === "{" ? "}" : "\\endgroup";
      this.gullet.beginGroup();
      var l = this.parseExpression(!1, n), h = this.fetch();
      this.expect(n), this.gullet.endGroup(), s = {
        type: "ordgroup",
        mode: this.mode,
        loc: Ee.range(r, h),
        body: l,
        // A group formed by \begingroup...\endgroup is a semi-simple group
        // which doesn't affect spacing in math mode, i.e., is transparent.
        // https://tex.stackexchange.com/questions/1930/when-should-one-
        // use-begingroup-instead-of-bgroup
        semisimple: a === "\\begingroup" || void 0
      };
    } else if (s = this.parseFunction(t, e) || this.parseSymbol(), s == null && a[0] === "\\" && !Object.prototype.hasOwnProperty.call(aa, a)) {
      if (this.settings.throwOnError)
        throw new I("Undefined control sequence: " + a, r);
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
    for (var t = e.length - 1, r = 0; r < t; ++r) {
      var a = e[r];
      if (a.type === "textord") {
        var s = a.text, n = e[r + 1];
        if (!(!n || n.type !== "textord")) {
          if (s === "-" && n.text === "-") {
            var l = e[r + 2];
            r + 1 < t && l && l.type === "textord" && l.text === "-" ? (e.splice(r, 3, {
              type: "textord",
              mode: "text",
              loc: Ee.range(a, l),
              text: "---"
            }), t -= 2) : (e.splice(r, 2, {
              type: "textord",
              mode: "text",
              loc: Ee.range(a, n),
              text: "--"
            }), t -= 1);
          }
          (s === "'" || s === "`") && n.text === s && (e.splice(r, 2, {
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
      var r = t.slice(5), a = r.charAt(0) === "*";
      if (a && (r = r.slice(1)), r.length < 2 || r.charAt(0) !== r.slice(-1))
        throw new I(`\\verb assertion failed --
                    please report what input caused this bug`);
      return r = r.slice(1, -1), {
        type: "verb",
        mode: "text",
        body: r,
        star: a
      };
    }
    Object.prototype.hasOwnProperty.call(ci, t[0]) && !de[this.mode][t[0]] && (this.settings.strict && this.mode === "math" && this.settings.reportNonstrict("unicodeTextInMathMode", 'Accented Unicode text character "' + t[0] + '" used in math mode', e), t = ci[t[0]] + t.slice(1));
    var s = Mn.exec(t);
    s && (t = t.substring(0, s.index), t === "i" ? t = "ı" : t === "j" && (t = "ȷ"));
    var n;
    if (de[this.mode][t]) {
      this.settings.strict && this.mode === "math" && D0.includes(t) && this.settings.reportNonstrict("unicodeTextInMathMode", 'Latin-1/Unicode text character "' + t[0] + '" used in math mode', e);
      var l = de[this.mode][t].group, h = Ee.range(e), u;
      Ds(l) ? u = {
        type: "atom",
        mode: this.mode,
        family: l,
        loc: h,
        text: t
      } : u = {
        type: l,
        mode: this.mode,
        loc: h,
        text: t
      }, n = u;
    } else if (t.charCodeAt(0) >= 128)
      this.settings.strict && (fi(t.charCodeAt(0)) ? this.mode === "math" && this.settings.reportNonstrict("unicodeTextInMathMode", 'Unicode text character "' + t[0] + '" used in math mode', e) : this.settings.reportNonstrict("unknownSymbol", 'Unrecognized Unicode character "' + t[0] + '"' + (" (" + t.charCodeAt(0) + ")"), e)), n = {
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
        if (!A0[f])
          throw new I("Unknown accent ' " + f + "'", e);
        var d = A0[f][this.mode] || A0[f].text;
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
h0.endOfExpression = /* @__PURE__ */ new Set(["}", "\\endgroup", "\\end", "\\right", "&"]);
var ur = function(e, t) {
  if (!(typeof e == "string" || e instanceof String))
    throw new TypeError("KaTeX can only parse string typed expression");
  var r = new h0(e, t);
  delete r.gullet.macros.current["\\df@tag"];
  var a = r.parse();
  if (delete r.gullet.macros.current["\\current@color"], delete r.gullet.macros.current["\\color"], r.gullet.macros.get("\\df@tag")) {
    if (!t.displayMode)
      throw new I("\\tag works only in display equations");
    a = [{
      type: "tag",
      mode: "text",
      body: a,
      tag: r.subparse([new Pe("\\df@tag")])
    }];
  }
  return a;
}, sa = function(e, t, r) {
  t.textContent = "";
  var a = dr(e, r).toNode();
  t.appendChild(a);
};
typeof document < "u" && document.compatMode !== "CSS1Compat" && (typeof console < "u" && console.warn("Warning: KaTeX doesn't work in quirks mode. Make sure your website has a suitable doctype."), sa = function() {
  throw new I("KaTeX doesn't work in quirks mode.");
});
var En = function(e, t) {
  var r = dr(e, t).toMarkup();
  return r;
}, Rn = function(e, t) {
  var r = new Z0(t);
  return ur(e, r);
}, na = function(e, t, r) {
  if (r.throwOnError || !(e instanceof I))
    throw e;
  var a = R(["katex-error"], [new Ie(t)]);
  return a.setAttribute("title", e.toString()), a.setAttribute("style", "color:" + r.errorColor), a;
}, dr = function(e, t) {
  var r = new Z0(t);
  try {
    var a = ur(e, r);
    return Ms(a, e, r);
  } catch (s) {
    return na(s, e, r);
  }
}, Pn = function(e, t) {
  var r = new Z0(t);
  try {
    var a = ur(e, r);
    return Cs(a, e, r);
  } catch (s) {
    return na(s, e, r);
  }
}, In = "0.18.7", Dn = {
  Span: Tt,
  Anchor: Qt,
  SymbolNode: Ie,
  SvgNode: Ke,
  PathNode: at,
  LineNode: I0
}, j0 = {
  /**
   * Current KaTeX version
   */
  version: In,
  /**
   * Renders the given LaTeX into an HTML+MathML combination, and adds
   * it as a child to the specified DOM node.
   */
  render: sa,
  /**
   * Renders the given LaTeX into an HTML+MathML combination string,
   * for sending to the client.
   */
  renderToString: En,
  /**
   * KaTeX error, usually during parsing.
   */
  ParseError: I,
  /**
   * The schema of Settings
   */
  SETTINGS_SCHEMA: E0,
  /**
   * Parses the given LaTeX into KaTeX's internal parse tree structure,
   * without rendering to HTML or MathML.
   *
   * NOTE: This method is not currently recommended for public use.
   * The internal tree representation is unstable and is very likely
   * to change. Use at your own risk.
   */
  __parse: Rn,
  /**
   * Renders the given LaTeX into an HTML+MathML internal DOM tree
   * representation, without flattening that representation to a string.
   *
   * NOTE: This method is not currently recommended for public use.
   * The internal tree representation is unstable and is very likely
   * to change. Use at your own risk.
   */
  __renderToDomTree: dr,
  /**
   * Renders the given LaTeX into an HTML internal DOM tree representation,
   * without MathML and without flattening that representation to a string.
   *
   * NOTE: This method is not currently recommended for public use.
   * The internal tree representation is unstable and is very likely
   * to change. Use at your own risk.
   */
  __renderToHTMLTree: Pn,
  /**
   * extends internal font metrics object with a new object
   * each key in the new object represents a font name
  */
  __setFontMetrics: ss,
  /**
   * adds a new symbol to builtin symbols table
   */
  __defineSymbol: o,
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
  __domTree: Dn
};
function Ln() {
  if (typeof document > "u" || document.getElementById("learnit-katex-style")) return;
  const e = document.createElement("link");
  e.id = "learnit-katex-style", e.rel = "stylesheet", e.href = "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css", e.crossOrigin = "anonymous", document.head.appendChild(e);
}
class Bn {
  constructor() {
    b(this, "container", null);
    b(this, "activeElements", /* @__PURE__ */ new Map());
    Ln();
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
  updateElement(e, t, r, a, s) {
    if (!this.container) return;
    const n = String(e);
    let l = this.activeElements.get(n);
    l || (l = document.createElement("div"), l.id = `latex_${n}`, this.container.appendChild(l), this.activeElements.set(n, l)), l.innerHTML = t;
    const h = s.align ?? "center";
    let u = "-50%";
    h === "left" ? u = "0%" : h === "right" && (u = "-100%");
    const m = s.background ? `background: ${s.background};` : "", f = s.border ? `border: ${s.border};` : "", d = s.padding ?? 4, v = s.borderRadius ?? 6, w = s.fontSize ?? 18, y = s.color ?? "#f8fafc", x = s.opacity ?? 1;
    l.style.cssText = `
      position: absolute;
      left: ${r}px;
      top: ${a}px;
      transform: translate(${u}, -50%);
      font-size: ${w}px;
      color: ${y};
      ${m}
      ${f}
      padding: ${d}px ${d * 1.5}px;
      border-radius: ${v}px;
      opacity: ${x};
      line-height: 1.2;
      user-select: text;
      white-space: nowrap;
      box-shadow: ${s.background ? "0 4px 12px rgba(0,0,0,0.3)" : "none"};
      transition: opacity 0.15s ease;
    `;
  }
  removeElement(e) {
    const t = String(e), r = this.activeElements.get(t);
    r && r.parentElement && r.parentElement.removeChild(r), this.activeElements.delete(t);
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
class oa extends lt {
  constructor(t = "", r = {}) {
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
    this.tex = t, this.fontSize = r.fontSize ?? 18, this.color = r.color ?? "#f8fafc", this.displayMode = r.displayMode ?? !1, this.background = r.background, this.padding = r.padding ?? 4, this.border = r.border, this.borderRadius = r.borderRadius ?? 6, this.align = r.align ?? "center", this.fill = { color: this.color }, this.compile();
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
      this.renderedHtml = j0.renderToString(this.tex, {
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
  getLocalBounds(t = new ze()) {
    const r = this.tex.length * (this.fontSize * 0.7) + this.padding * 2, a = this.fontSize * 1.5 + this.padding * 2;
    let s = -r * 0.5, n = r * 0.5;
    return this.align === "left" ? (s = 0, n = r) : this.align === "right" && (s = -r, n = 0), t.set(s, -a * 0.5, n, a * 0.5);
  }
}
const ne = class ne {
  static initBuiltIns() {
    ne.initialized || (ne.initialized = !0, ne.register("circle", (e) => new Re({
      radius: e.radius,
      fill: e.fill,
      stroke: e.stroke,
      strokeWidth: e.strokeWidth
    })), ne.register("rectangle", (e) => new mi({
      width: e.width,
      height: e.height,
      cornerRadius: e.cornerRadius,
      anchor: e.anchor,
      fill: e.fill,
      stroke: e.stroke,
      strokeWidth: e.strokeWidth
    })), ne.register("line", (e) => new ge({
      start: e.start,
      end: e.end,
      color: e.color,
      width: e.width,
      dash: e.dash,
      cap: e.cap
    })), ne.register("arrow", (e) => new pt({
      start: e.start,
      end: e.end,
      color: e.color,
      width: e.width,
      headLength: e.headLength,
      doubleHeaded: e.doubleHeaded
    })), ne.register("text", (e) => new qe({
      text: e.text,
      fontSize: e.fontSize,
      fontWeight: e.fontWeight,
      color: e.color,
      background: e.background,
      padding: e.padding,
      cornerRadius: e.cornerRadius,
      align: e.align,
      baseline: e.baseline
    })), ne.register("polygon", (e) => new pi({
      points: e.points,
      fill: e.fill,
      stroke: e.stroke,
      strokeWidth: e.strokeWidth,
      opacity: e.opacity
    })), ne.register("mathtex", (e) => new oa(e.tex, {
      fontSize: e.fontSize,
      color: e.color,
      displayMode: e.displayMode,
      background: e.background,
      padding: e.padding,
      border: e.border,
      borderRadius: e.borderRadius,
      align: e.align,
      opacity: e.opacity
    })));
  }
  static register(e, t) {
    const r = e.toLowerCase();
    typeof t == "function" ? ne.registrations.set(r, { factory: t }) : ne.registrations.set(r, t);
  }
  static create(e) {
    if (ne.initialized || ne.initBuiltIns(), !e || !e.type) return null;
    const t = ne.registrations.get(e.type.toLowerCase());
    return t ? t.factory(e) : null;
  }
  static getDrawHandler(e) {
    var t;
    return ne.initialized || ne.initBuiltIns(), (t = ne.registrations.get(e.toLowerCase())) == null ? void 0 : t.drawHandler;
  }
  static has(e) {
    return ne.initialized || ne.initBuiltIns(), ne.registrations.has(e.toLowerCase());
  }
  static listRegisteredTypes() {
    return ne.initialized || ne.initBuiltIns(), Array.from(ne.registrations.keys());
  }
};
b(ne, "registrations", /* @__PURE__ */ new Map()), b(ne, "initialized", !1);
let ot = ne;
ot.initBuiltIns();
class c0 {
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
  init(e) {
    this.canvas = e;
    const t = e.getContext("2d", { alpha: !0 });
    if (!t)
      throw new Error("Unable to obtain Canvas2D context.");
    this.ctx = t;
  }
  resize(e, t, r = window.devicePixelRatio || 1) {
    this.width = e, this.height = t, this.dpr = r, this.canvas && (this.canvas.width = Math.round(e * r), this.canvas.height = Math.round(t * r), this.canvas.style.position !== "absolute" && (this.canvas.style.width = `${e}px`, this.canvas.style.height = `${t}px`));
  }
  beginFrame(e) {
    this.startTime = performance.now(), this.stats.drawCalls = 0, this.stats.primitiveCount = 0, !(!this.ctx || !this.canvas) && (this.ctx.setTransform(1, 0, 0, 1, 0, 0), e && e !== "transparent" && e !== "none" ? (this.ctx.fillStyle = e, this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height), this.stats.drawCalls++) : this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height));
  }
  renderScene(e) {
    if (this.ctx) {
      if (e.width > 0 && e.height > 0 && this.width > 0 && this.height > 0) {
        const t = this.width / e.width, r = this.height / e.height;
        this.fitScale = Math.min(t, r), this.fitOffsetX = (this.width - e.width * this.fitScale) / 2, this.fitOffsetY = (this.height - e.height * this.fitScale) / 2;
      } else
        this.fitScale = 1, this.fitOffsetX = 0, this.fitOffsetY = 0;
      e.update(0), this.renderEntity(e.root);
    }
  }
  renderEntity(e) {
    if (!e.visible || e.computedOpacity <= 0) return;
    const t = this.ctx;
    if (!t) return;
    const r = e.transform.worldMatrix.data, a = this.dpr, s = this.fitScale, n = s * a, l = r[0] * n, h = r[1] * n, u = r[3] * n, m = r[4] * n, f = (r[6] * s + this.fitOffsetX) * a, d = (r[7] * s + this.fitOffsetY) * a;
    t.save(), t.setTransform(l, h, u, m, f, d), t.globalAlpha = e.computedOpacity;
    for (const v of e.primitives)
      v.visible && (this.drawPrimitive(v), this.stats.primitiveCount++);
    t.restore();
    for (const v of e.children)
      this.renderEntity(v);
  }
  drawPrimitive(e) {
    var r, a, s, n, l, h, u, m, f;
    const t = this.ctx;
    if (t)
      switch (e.type) {
        case "circle": {
          const d = e;
          t.beginPath(), t.arc(0, 0, d.radius, d.startAngle, d.endAngle), d.fill && (t.fillStyle = d.fill.color, t.fill(), this.stats.drawCalls++), d.stroke && (t.strokeStyle = d.stroke.color, t.lineWidth = d.stroke.width, t.stroke(), this.stats.drawCalls++);
          break;
        }
        case "rectangle": {
          const d = e, v = -d.width * d.anchor.x, w = -d.height * d.anchor.y, y = d.width, x = d.height;
          t.beginPath(), d.cornerRadius > 0 && typeof t.roundRect == "function" ? t.roundRect(v, w, y, x, d.cornerRadius) : t.rect(v, w, y, x), d.fill && (t.fillStyle = d.fill.color, t.fill(), this.stats.drawCalls++), d.stroke && (t.strokeStyle = d.stroke.color, t.lineWidth = d.stroke.width, t.stroke(), this.stats.drawCalls++);
          break;
        }
        case "line": {
          const d = e;
          t.beginPath(), (r = d.stroke) != null && r.dash ? t.setLineDash(d.stroke.dash) : t.setLineDash([]), t.lineCap = ((a = d.stroke) == null ? void 0 : a.cap) ?? "round", t.strokeStyle = ((s = d.stroke) == null ? void 0 : s.color) ?? "#38bdf8", t.lineWidth = ((n = d.stroke) == null ? void 0 : n.width) ?? 2, t.moveTo(d.start.x, d.start.y), t.lineTo(d.end.x, d.end.y), t.stroke(), this.stats.drawCalls++;
          break;
        }
        case "arrow": {
          const d = e, v = d.end.x - d.start.x, w = d.end.y - d.start.y, y = Math.atan2(w, v), x = Math.hypot(v, w);
          if (t.save(), t.beginPath(), t.strokeStyle = ((l = d.stroke) == null ? void 0 : l.color) ?? "#f59e0b", t.fillStyle = ((h = d.stroke) == null ? void 0 : h.color) ?? "#f59e0b", t.lineWidth = ((u = d.stroke) == null ? void 0 : u.width) ?? 3, t.lineCap = "round", t.lineJoin = "round", t.moveTo(d.start.x, d.start.y), t.lineTo(d.end.x, d.end.y), t.stroke(), this.stats.drawCalls++, x > 5) {
            const T = d.headLength, C = d.headAngle, z = d.end.x - T * Math.cos(y - C), P = d.end.y - T * Math.sin(y - C), A = d.end.x - T * Math.cos(y + C), $ = d.end.y - T * Math.sin(y + C);
            if (t.beginPath(), t.moveTo(d.end.x, d.end.y), t.lineTo(z, P), t.lineTo(A, $), t.closePath(), t.fill(), this.stats.drawCalls++, d.doubleHeaded) {
              const D = d.start.x + T * Math.cos(y - C), N = d.start.y + T * Math.sin(y - C), F = d.start.x + T * Math.cos(y + C), H = d.start.y + T * Math.sin(y + C);
              t.beginPath(), t.moveTo(d.start.x, d.start.y), t.lineTo(D, N), t.lineTo(F, H), t.closePath(), t.fill(), this.stats.drawCalls++;
            }
          }
          t.restore();
          break;
        }
        case "text": {
          const d = e;
          if (t.font = d.font, t.textAlign = d.align, t.textBaseline = d.baseline, d.background) {
            const v = t.measureText(d.text), w = d.padding, y = v.width, x = d.fontSize;
            let T = 0;
            d.align === "center" ? T = -y * 0.5 - w : d.align === "right" ? T = -y - w : T = -w;
            let C = 0;
            d.baseline === "middle" ? C = -x * 0.5 - w : d.baseline === "bottom" || d.baseline === "alphabetic" ? C = -x - w : C = -w, t.fillStyle = d.background, d.cornerRadius > 0 && typeof t.roundRect == "function" ? (t.beginPath(), t.roundRect(T, C, y + w * 2, x + w * 2, d.cornerRadius), t.fill()) : t.fillRect(T, C, y + w * 2, x + w * 2), this.stats.drawCalls++;
          }
          t.fillStyle = ((m = d.fill) == null ? void 0 : m.color) ?? "#f8fafc", t.fillText(d.text, 0, 0), this.stats.drawCalls++;
          break;
        }
        case "particles": {
          const d = e, v = d.count, w = d.positions, y = d.radius, x = ((f = d.fill) == null ? void 0 : f.color) ?? "#38bdf8";
          t.fillStyle = x, t.beginPath();
          for (let T = 0; T < v; T++) {
            const C = T * 2, z = w[C], P = w[C + 1];
            t.moveTo(z + y, P), t.arc(z, P, y, 0, Math.PI * 2);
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
          const d = ot.getDrawHandler(e.type);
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
class mr {
  constructor(e) {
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
    b(this, "loop", (e) => {
      if (!this.isRunning) return;
      const t = Math.min((e - this.lastTime) / 1e3, 0.1);
      this.lastTime = e;
      for (const r of this.tickCallbacks)
        r(t);
      this.scene.update(t), this.render(), typeof requestAnimationFrame < "u" && (this.rafId = requestAnimationFrame(this.loop));
    });
    b(this, "handleResize", () => {
      const e = this.resizeTarget || typeof document < "u" && this.canvas.parentElement || this.canvas, t = typeof e.getBoundingClientRect == "function" ? e.getBoundingClientRect() : { width: this.canvas.width, height: this.canvas.height }, r = Math.floor(t.width) || this.scene.width, a = Math.floor(t.height) || this.scene.height, s = typeof window < "u" && window.devicePixelRatio || 1;
      this.renderer.resize(r, a, s), this.isRunning || this.render();
    });
    this.canvas = e.canvas, this.scene = e.scene ?? new K0(), this.renderer = e.renderer ?? new c0(), this.renderer.init(this.canvas), e.autoResize !== !1 && this.setupAutoResize();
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
        const t = this.canvas, r = t.parentElement;
        if (r) {
          const a = document.createElement("canvas");
          a.id = t.id, a.className = t.className, a.style.cssText = t.style.cssText, a.width = t.width, a.height = t.height, r.replaceChild(a, t), this.canvas = a, this.resizeTarget = r || this.canvas, this.resizeObserver && this.resizeObserver.observe(this.resizeTarget);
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
const He = class He {
  static register(e) {
    He.modules.set(e.id.toLowerCase(), e);
  }
  static unregister(e) {
    return He.modules.delete(e.toLowerCase());
  }
  static get(e) {
    return He.modules.get(e.toLowerCase());
  }
  static has(e) {
    return He.modules.has(e.toLowerCase());
  }
  static list() {
    return Array.from(He.modules.values());
  }
  static listIds() {
    return Array.from(He.modules.keys());
  }
  static getByCategory(e) {
    return He.list().filter((t) => {
      var r;
      return ((r = t.category) == null ? void 0 : r.toLowerCase()) === e.toLowerCase();
    });
  }
};
b(He, "modules", /* @__PURE__ */ new Map());
let ui = He;
class Nn extends lt {
  constructor(t) {
    var r, a;
    super();
    b(this, "type", "particles");
    b(this, "count");
    b(this, "positions");
    // Interleaved [x0, y0, x1, y1, ...]
    b(this, "radius");
    b(this, "boundsWidth");
    b(this, "boundsHeight");
    this.count = t.count, this.positions = new Float32Array(this.count * 2), this.radius = t.radius ?? 2.5, this.boundsWidth = ((r = t.bounds) == null ? void 0 : r.width) ?? 600, this.boundsHeight = ((a = t.bounds) == null ? void 0 : a.height) ?? 200, this.fill = { color: t.color ?? "#38bdf8" }, this.stroke = null;
  }
  setParticle(t, r, a) {
    const s = t * 2;
    this.positions[s] = r, this.positions[s + 1] = a;
  }
  getParticle(t, r = new oe()) {
    const a = t * 2;
    return r.set(this.positions[a], this.positions[a + 1]);
  }
  getLocalBounds(t = new ze()) {
    return t.set(
      -this.radius,
      -this.radius,
      this.boundsWidth + this.radius,
      this.boundsHeight + this.radius
    );
  }
}
class la {
  constructor(e = {}) {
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
    this.id = e.id ?? `CoordinatePlane_${Math.random().toString(36).slice(2, 8)}`, this.root = new J(this.id), this.origin = e.origin ?? [640, 360];
    const t = e.unitSize ?? 60;
    this.unitX = Array.isArray(t) ? t[0] : t, this.unitY = Array.isArray(t) ? t[1] : t, this.xRange = e.xRange ?? [-5, 5], this.yRange = e.yRange ?? [-4, 4], this.xStep = e.xStep ?? 1, this.yStep = e.yStep ?? 1, this.subdivisions = e.subdivisions ?? 0, this.gridStyle = e.gridStyle ?? "lines", this.dotRadius = e.dotRadius ?? 2.5, this.dotColor = e.dotColor ?? "rgba(148, 163, 184, 0.45)", this.gridColor = e.gridColor ?? "rgba(51, 65, 85, 0.35)", this.subdivisionColor = e.subdivisionColor ?? "rgba(30, 41, 59, 0.2)", this.axisColor = e.axisColor ?? "#94a3b8", this.axisWidth = e.axisWidth ?? 2, this.showArrows = e.showArrows ?? !0, this.showNumbers = e.showNumbers ?? !0, this.labelColor = e.labelColor ?? "#64748b", this.fontSize = e.fontSize ?? 11, this.xAxisLabel = e.xAxisLabel ?? "x", this.yAxisLabel = e.yAxisLabel ?? "y", this.gridGroup = new J(`${this.id}_Grid`), this.axesGroup = new J(`${this.id}_Axes`), this.labelsGroup = new J(`${this.id}_Labels`), this.plotsGroup = new J(`${this.id}_Plots`), this.root.addChild(this.gridGroup), this.root.addChild(this.axesGroup), this.root.addChild(this.labelsGroup), this.root.addChild(this.plotsGroup), this.rebuild();
  }
  /**
   * Converts mathematical coordinate (x, y) to canvas screen pixel coordinate (sx, sy).
   */
  coordsToPoint(e, t) {
    const r = this.origin[0] + e * this.unitX, a = this.origin[1] - t * this.unitY;
    return [r, a];
  }
  /**
   * Converts canvas screen pixel coordinate (sx, sy) to mathematical coordinate (x, y).
   */
  pointToCoords(e, t) {
    const r = (e - this.origin[0]) / this.unitX, a = (this.origin[1] - t) / this.unitY;
    return [r, a];
  }
  /**
   * Finds the closest discrete grid lattice point to a screen pixel coordinate.
   * Useful for interactive snapping, vertex placement, and dot clicking.
   */
  getNearestGridPoint(e, t, r = 28) {
    const [a, s] = this.pointToCoords(e, t), n = Math.round(a / this.xStep) * this.xStep, l = Math.round(s / this.yStep) * this.yStep, [h, u] = this.xRange, [m, f] = this.yRange;
    if (n < h - 1e-4 || n > u + 1e-4 || l < m - 1e-4 || l > f + 1e-4)
      return null;
    const [d, v] = this.coordsToPoint(n, l), w = e - d, y = t - v, x = Math.sqrt(w * w + y * y);
    return x <= r ? {
      x: n,
      y: l,
      screenX: d,
      screenY: v,
      distance: x
    } : null;
  }
  /**
   * Clears and redraws grid lines, axes, and number labels.
   */
  rebuild() {
    this.gridGroup.children.length = 0, this.gridGroup.primitives.length = 0, this.axesGroup.children.length = 0, this.axesGroup.primitives.length = 0, this.labelsGroup.children.length = 0, this.labelsGroup.primitives.length = 0, this.buildGrid(), this.buildAxes(), this.showNumbers && this.buildNumbers();
  }
  buildGrid() {
    const [e, t] = this.xRange, [r, a] = this.yRange;
    if (this.gridStyle === "dots" || this.gridStyle === "both")
      for (let s = Math.ceil(e / this.xStep) * this.xStep; s <= t + 1e-6; s += this.xStep)
        for (let n = Math.ceil(r / this.yStep) * this.yStep; n <= a + 1e-6; n += this.yStep) {
          const [l, h] = this.coordsToPoint(s, n), u = new J(`${this.id}_Dot_${s.toFixed(1)}_${n.toFixed(1)}`);
          u.transform.setPosition(l, h), u.addPrimitive(
            new Re({
              radius: this.dotRadius,
              fill: this.dotColor,
              stroke: null
            })
          ), this.gridGroup.addChild(u);
        }
    if (this.gridStyle === "lines" || this.gridStyle === "both") {
      if (this.subdivisions > 1) {
        const s = this.xStep / this.subdivisions, n = this.yStep / this.subdivisions;
        for (let l = Math.ceil(e / s) * s; l <= t + 1e-6; l += s)
          if (Math.abs(l % this.xStep) > 1e-5) {
            const [h, u] = this.coordsToPoint(l, r), [m, f] = this.coordsToPoint(l, a);
            this.gridGroup.addPrimitive(new ge({
              start: [h, u],
              end: [m, f],
              color: this.subdivisionColor,
              width: 1
            }));
          }
        for (let l = Math.ceil(r / n) * n; l <= a + 1e-6; l += n)
          if (Math.abs(l % this.yStep) > 1e-5) {
            const [h, u] = this.coordsToPoint(e, l), [m, f] = this.coordsToPoint(t, l);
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
        const [n, l] = this.coordsToPoint(s, r), [h, u] = this.coordsToPoint(s, a);
        this.gridGroup.addPrimitive(new ge({
          start: [n, l],
          end: [h, u],
          color: this.gridColor,
          width: 1
        }));
      }
      for (let s = Math.ceil(r / this.yStep) * this.yStep; s <= a + 1e-6; s += this.yStep) {
        if (Math.abs(s) < 1e-6) continue;
        const [n, l] = this.coordsToPoint(e, s), [h, u] = this.coordsToPoint(t, s);
        this.gridGroup.addPrimitive(new ge({
          start: [n, l],
          end: [h, u],
          color: this.gridColor,
          width: 1
        }));
      }
    }
  }
  buildAxes() {
    const [e, t] = this.xRange, [r, a] = this.yRange, [s, n] = this.coordsToPoint(e, 0), [l, h] = this.coordsToPoint(t, 0);
    this.showArrows ? this.axesGroup.addPrimitive(new pt({
      start: [s, n],
      end: [l, h],
      color: this.axisColor,
      width: this.axisWidth,
      headLength: 12
    })) : this.axesGroup.addPrimitive(new ge({
      start: [s, n],
      end: [l, h],
      color: this.axisColor,
      width: this.axisWidth
    }));
    const [u, m] = this.coordsToPoint(0, r), [f, d] = this.coordsToPoint(0, a);
    if (this.showArrows ? this.axesGroup.addPrimitive(new pt({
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
      const [v, w] = this.coordsToPoint(t, 0), y = new J(`${this.id}_XLabel`);
      y.transform.setPosition(v + 16, w), y.addPrimitive(new qe({
        text: this.xAxisLabel,
        color: this.axisColor,
        fontSize: this.fontSize + 2,
        fontWeight: "700",
        align: "left",
        baseline: "middle"
      })), this.labelsGroup.addChild(y);
    }
    if (this.yAxisLabel) {
      const [v, w] = this.coordsToPoint(0, a), y = new J(`${this.id}_YLabel`);
      y.transform.setPosition(v, w - 18), y.addPrimitive(new qe({
        text: this.yAxisLabel,
        color: this.axisColor,
        fontSize: this.fontSize + 2,
        fontWeight: "700",
        align: "center",
        baseline: "bottom"
      })), this.labelsGroup.addChild(y);
    }
  }
  buildNumbers() {
    const [e, t] = this.xRange, [r, a] = this.yRange, s = 4;
    for (let n = Math.ceil(e / this.xStep) * this.xStep; n <= t + 1e-6; n += this.xStep) {
      if (Math.abs(n) < 1e-6) continue;
      const [l, h] = this.coordsToPoint(n, 0);
      this.axesGroup.addPrimitive(new ge({
        start: [l, h - s],
        end: [l, h + s],
        color: this.axisColor,
        width: 1.5
      }));
      const u = new J(`${this.id}_NumX_${n.toFixed(1)}`);
      u.transform.setPosition(l, h + 14), u.addPrimitive(new qe({
        text: Number(n.toFixed(2)).toString(),
        color: this.labelColor,
        fontSize: this.fontSize,
        align: "center",
        baseline: "top"
      })), this.labelsGroup.addChild(u);
    }
    for (let n = Math.ceil(r / this.yStep) * this.yStep; n <= a + 1e-6; n += this.yStep) {
      if (Math.abs(n) < 1e-6) continue;
      const [l, h] = this.coordsToPoint(0, n);
      this.axesGroup.addPrimitive(new ge({
        start: [l - s, h],
        end: [l + s, h],
        color: this.axisColor,
        width: 1.5
      }));
      const u = new J(`${this.id}_NumY_${n.toFixed(1)}`);
      u.transform.setPosition(l - 10, h), u.addPrimitive(new qe({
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
    const r = t.xRange ?? this.xRange, a = t.samples ?? 200, s = t.color ?? "#38bdf8", n = t.width ?? 2.5, l = new J(`${this.id}_Plot_${Math.random().toString(36).slice(2, 6)}`), h = (r[1] - r[0]) / a;
    let u = null;
    for (let m = 0; m <= a; m++) {
      const f = r[0] + m * h, d = e(f);
      if (!Number.isFinite(d) || Math.abs(d) > 1e4) {
        u = null;
        continue;
      }
      const v = this.coordsToPoint(f, d);
      u && l.addPrimitive(new ge({
        start: u,
        end: v,
        color: s,
        width: n
      })), u = v;
    }
    return this.plotsGroup.addChild(l), l;
  }
  /**
   * Plots a parametric curve [x(t), y(t)] for t in [tMin, tMax].
   */
  plotParametric(e, t, r = {}) {
    const a = r.samples ?? 200, s = r.color ?? "#f59e0b", n = r.width ?? 2.5, l = new J(`${this.id}_Parametric_${Math.random().toString(36).slice(2, 6)}`), h = (t[1] - t[0]) / a;
    let u = null;
    for (let m = 0; m <= a; m++) {
      const f = t[0] + m * h, [d, v] = e(f);
      if (!Number.isFinite(d) || !Number.isFinite(v)) {
        u = null;
        continue;
      }
      const w = this.coordsToPoint(d, v);
      u && l.addPrimitive(new ge({
        start: u,
        end: w,
        color: s,
        width: n
      })), u = w;
    }
    return this.plotsGroup.addChild(l), l;
  }
  /**
   * Plots a 2D vector arrow from origin (or start) to v, with optional component projections.
   */
  plotVector(e, t = {}) {
    const r = t.start ?? [0, 0], a = t.color ?? "#38bdf8", s = t.width ?? 3, n = t.headLength ?? 12, l = this.coordsToPoint(r[0], r[1]), h = this.coordsToPoint(e[0], e[1]), u = new J(`${this.id}_Vector_${Math.random().toString(36).slice(2, 6)}`);
    if (u.addPrimitive(new pt({
      start: l,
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
      m.transform.setPosition(h[0] + 12, h[1] - 12), m.addPrimitive(new qe({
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
    const r = this.coordsToPoint(e[0], e[1]), a = t.color ?? "#ef4444", s = t.radius ?? 5, n = new J(`${this.id}_Point_${Math.random().toString(36).slice(2, 6)}`);
    if (n.transform.setPosition(r[0], r[1]), n.addPrimitive(new Re({
      radius: s,
      fill: a,
      stroke: "#ffffff",
      strokeWidth: 1.5
    })), t.label) {
      const l = new J(`${n.name}_Label`);
      l.transform.setPosition(s + 6, -s - 4), l.addPrimitive(new qe({
        text: t.label,
        color: a,
        fontSize: this.fontSize,
        fontWeight: "600",
        align: "left",
        baseline: "middle"
      })), n.addChild(l);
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
class qn extends la {
  constructor(t = {}) {
    const r = {
      xAxisLabel: t.xAxisLabel ?? "Re",
      yAxisLabel: t.yAxisLabel ?? "Im",
      ...t
    };
    super(r);
    b(this, "showPolarGrid");
    b(this, "highlightUnitCircle");
    b(this, "polarRays");
    b(this, "polarColor");
    b(this, "polarGroup");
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
    ), [r, a] = this.origin;
    if (this.showPolarGrid) {
      for (let n = 1; n <= t; n++) {
        const l = n * this.unitX, h = n === 1, u = new J(`${this.id}_PolarCirc_${n}`);
        u.transform.setPosition(r, a), u.addPrimitive(new Re({
          radius: l,
          fill: null,
          stroke: h && this.highlightUnitCircle ? "#38bdf8" : this.polarColor,
          strokeWidth: h && this.highlightUnitCircle ? 2 : 1
        })), this.polarGroup.addChild(u);
      }
      const s = t * this.unitX;
      for (let n = 0; n < this.polarRays; n++) {
        const l = 2 * Math.PI * n / this.polarRays, h = r + s * Math.cos(l), u = a - s * Math.sin(l);
        this.polarGroup.addPrimitive(new ge({
          start: [r, a],
          end: [h, u],
          color: this.polarColor,
          width: 1
        }));
      }
    } else if (this.highlightUnitCircle) {
      const s = 1 * this.unitX, n = new J(`${this.id}_UnitCircle`);
      n.transform.setPosition(r, a), n.addPrimitive(new Re({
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
    const [t, r] = this.xRange, [a, s] = this.yRange, n = 4;
    for (let l = Math.ceil(t / this.xStep) * this.xStep; l <= r + 1e-6; l += this.xStep) {
      if (Math.abs(l) < 1e-6) continue;
      const [h, u] = this.coordsToPoint(l, 0);
      this.axesGroup.addPrimitive(new ge({
        start: [h, u - n],
        end: [h, u + n],
        color: this.axisColor,
        width: 1.5
      }));
      const m = new J(`${this.id}_NumRe_${l.toFixed(1)}`);
      m.transform.setPosition(h, u + 14), m.addPrimitive(new qe({
        text: Number(l.toFixed(2)).toString(),
        color: this.labelColor,
        fontSize: this.fontSize,
        align: "center",
        baseline: "top"
      })), this.labelsGroup.addChild(m);
    }
    for (let l = Math.ceil(a / this.yStep) * this.yStep; l <= s + 1e-6; l += this.yStep) {
      if (Math.abs(l) < 1e-6) continue;
      const [h, u] = this.coordsToPoint(0, l);
      this.axesGroup.addPrimitive(new ge({
        start: [h - n, u],
        end: [h + n, u],
        color: this.axisColor,
        width: 1.5
      }));
      const m = Number(l.toFixed(2)), f = m === 1 ? "i" : m === -1 ? "-i" : `${m}i`, d = new J(`${this.id}_NumIm_${l.toFixed(1)}`);
      d.transform.setPosition(h - 10, u), d.addPrimitive(new qe({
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
  plotComplex(t, r = {}) {
    const a = t instanceof he ? t : he.from(t[0], t[1]), s = r.color ?? "#38bdf8", n = r.width ?? 3, [l, h] = this.origin, [u, m] = this.coordsToPoint(a.re, a.im), f = new J(`${this.id}_Complex_${Math.random().toString(36).slice(2, 6)}`);
    if (r.showModulusCircle && a.modulus > 1e-3) {
      const y = new J(`${f.name}_ModCircle`);
      y.transform.setPosition(l, h), y.addPrimitive(new Re({
        radius: a.modulus * this.unitX,
        fill: null,
        stroke: "rgba(56, 189, 248, 0.25)",
        strokeWidth: 1
      })), f.addChild(y);
    }
    if (r.showComponents) {
      const y = this.coordsToPoint(a.re, 0), x = this.coordsToPoint(0, a.im);
      f.addPrimitive(new ge({
        start: [u, m],
        end: y,
        color: "rgba(148, 163, 184, 0.4)",
        width: 1
      })), f.addPrimitive(new ge({
        start: [u, m],
        end: x,
        color: "rgba(148, 163, 184, 0.4)",
        width: 1
      }));
    }
    if (r.showAngleArc && a.modulus > 0.2) {
      const y = Math.min(36, a.modulus * this.unitX * 0.45), x = 24, T = a.argument, C = 0, z = T / x;
      let P = null;
      for (let A = 0; A <= x; A++) {
        const $ = C + A * z, D = l + y * Math.cos($), N = h - y * Math.sin($);
        P && f.addPrimitive(new ge({
          start: P,
          end: [D, N],
          color: "#f59e0b",
          width: 2
        })), P = [D, N];
      }
    }
    f.addPrimitive(new pt({
      start: [l, h],
      end: [u, m],
      color: s,
      width: n,
      headLength: 14
    }));
    const d = new J(`${f.name}_Tip`);
    d.transform.setPosition(u, m), d.addPrimitive(new Re({
      radius: 5,
      fill: s,
      stroke: "#ffffff",
      strokeWidth: 2
    })), f.addChild(d);
    const v = r.label ?? `z = ${a.toString()}`, w = new J(`${f.name}_Label`);
    return w.transform.setPosition(u + 12, m - 12), w.addPrimitive(new qe({
      text: v,
      color: s,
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
  plotRootsOfUnity(t, r = {}) {
    const a = he.rootsOfUnity(t), s = r.color ?? "#10b981", n = r.radius ?? 5, l = r.connectPolygon ?? !0, h = new J(`${this.id}_Roots_${t}`);
    if (l && a.length >= 3) {
      const u = a.map((m) => this.coordsToPoint(m.re, m.im));
      h.addPrimitive(new pi({
        points: u,
        fill: r.polygonFill ?? "rgba(16, 185, 129, 0.12)",
        stroke: s,
        strokeWidth: 2
      }));
    }
    return a.forEach((u, m) => {
      const f = this.coordsToPoint(u.re, u.im), d = new J(`${h.name}_Root_${m}`);
      if (d.transform.setPosition(f[0], f[1]), d.addPrimitive(new Re({
        radius: n,
        fill: s,
        stroke: "#ffffff",
        strokeWidth: 1.5
      })), r.labelRoots !== !1) {
        const v = new J(`${d.name}_Label`), w = 14, y = u.argument;
        v.transform.setPosition(Math.cos(y) * w, -Math.sin(y) * w), v.addPrimitive(new qe({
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
  plotTransformation(t, r = {}) {
    const a = r.color ?? "#a855f7", s = r.samples ?? 80, n = new J(`${this.id}_Transform_${Math.random().toString(36).slice(2, 6)}`), l = 2 * Math.PI / s;
    let h = null;
    for (let u = 0; u <= s; u++) {
      const m = u * l, f = he.fromPolar(1, m), d = t(f);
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
const On = `#version 300 es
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
`, Fn = `#version 300 es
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
class Hn {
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
    const e = this.gl, t = this.compileShader(e.VERTEX_SHADER, On), r = this.compileShader(e.FRAGMENT_SHADER, Fn), a = e.createProgram();
    if (e.attachShader(a, t), e.attachShader(a, r), e.linkProgram(a), !e.getProgramParameter(a, e.LINK_STATUS)) {
      const s = e.getProgramInfoLog(a);
      throw new Error(`Failed to link WebGL shader program: ${s}`);
    }
    this.program = a, this.uProjectionLoc = e.getUniformLocation(a, "u_projection"), this.uModelLoc = e.getUniformLocation(a, "u_model"), this.uFillColorLoc = e.getUniformLocation(a, "u_fillColor"), this.uStrokeColorLoc = e.getUniformLocation(a, "u_strokeColor"), this.uStrokeWidthLoc = e.getUniformLocation(a, "u_strokeWidth"), this.uShapeTypeLoc = e.getUniformLocation(a, "u_shapeType"), this.uDimensionsLoc = e.getUniformLocation(a, "u_dimensions"), this.uCornerRadiusLoc = e.getUniformLocation(a, "u_cornerRadius"), this.uOpacityLoc = e.getUniformLocation(a, "u_opacity"), this.uTextureLoc = e.getUniformLocation(a, "u_texture");
  }
  compileShader(e, t) {
    const r = this.gl, a = r.createShader(e);
    if (r.shaderSource(a, t), r.compileShader(a), !r.getShaderParameter(a, r.COMPILE_STATUS)) {
      const s = r.getShaderInfoLog(a);
      throw r.deleteShader(a), new Error(`Shader compilation error: ${s}`);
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
    const r = e.getAttribLocation(this.program, "a_position");
    e.enableVertexAttribArray(r), e.vertexAttribPointer(r, 2, e.FLOAT, !1, 0, 0), this.polyVao = e.createVertexArray(), e.bindVertexArray(this.polyVao), this.polyVbo = e.createBuffer(), e.bindBuffer(e.ARRAY_BUFFER, this.polyVbo), e.bufferData(e.ARRAY_BUFFER, 4096 * 4, e.DYNAMIC_DRAW), e.enableVertexAttribArray(r), e.vertexAttribPointer(r, 2, e.FLOAT, !1, 0, 0), e.bindVertexArray(null);
  }
  resize(e, t, r = window.devicePixelRatio || 1) {
    this.width = e, this.height = t, this.dpr = r, !(!this.canvas || !this.gl) && (this.canvas.width = Math.round(e * r), this.canvas.height = Math.round(t * r), this.canvas.style.position !== "absolute" && (this.canvas.style.width = `${e}px`, this.canvas.style.height = `${t}px`), this.gl.viewport(0, 0, this.canvas.width, this.canvas.height));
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
    const r = this.width, a = this.height, s = new Float32Array([
      2 / r,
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
        const r = this.width / e.width, a = this.height / e.height;
        this.fitScale = Math.min(r, a), this.fitOffsetX = (this.width - e.width * this.fitScale) / 2, this.fitOffsetY = (this.height - e.height * this.fitScale) / 2;
      } else
        this.fitScale = 1, this.fitOffsetX = 0, this.fitOffsetY = 0;
      if (this.program && this.uProjectionLoc) {
        const r = this.width, a = this.height, s = this.fitScale, n = this.fitOffsetX, l = this.fitOffsetY, h = new Float32Array([
          2 * s / r,
          0,
          0,
          0,
          -2 * s / a,
          0,
          2 * n / r - 1,
          1 - 2 * l / a,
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
    const r = document.createElement("canvas"), a = r.getContext("2d");
    if (!a) return null;
    a.font = e.font;
    const s = a.measureText(e.text), n = e.padding, l = Math.ceil(s.width), h = Math.ceil(e.fontSize * 1.3), u = l + n * 2, m = h + n * 2;
    r.width = Math.max(1, u), r.height = Math.max(1, m), a.font = e.font, a.textAlign = "center", a.textBaseline = "middle", e.background && (a.fillStyle = e.background, e.cornerRadius > 0 && typeof a.roundRect == "function" ? (a.beginPath(), a.roundRect(0, 0, u, m, e.cornerRadius), a.fill()) : a.fillRect(0, 0, u, m)), a.fillStyle = ((d = e.fill) == null ? void 0 : d.color) ?? "#ffffff", a.fillText(e.text, u * 0.5, m * 0.5);
    const f = t.createTexture();
    return f ? (t.bindTexture(t.TEXTURE_2D, f), t.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !1), t.texImage2D(t.TEXTURE_2D, 0, t.RGBA, t.RGBA, t.UNSIGNED_BYTE, r), t.texParameteri(t.TEXTURE_2D, t.TEXTURE_WRAP_S, t.CLAMP_TO_EDGE), t.texParameteri(t.TEXTURE_2D, t.TEXTURE_WRAP_T, t.CLAMP_TO_EDGE), t.texParameteri(t.TEXTURE_2D, t.TEXTURE_MIN_FILTER, t.LINEAR), t.texParameteri(t.TEXTURE_2D, t.TEXTURE_MAG_FILTER, t.LINEAR), { texture: f, width: u, height: m }) : null;
  }
  drawPrimitive(e, t) {
    var s, n, l, h, u, m;
    const r = this.gl;
    if (!r) return;
    const a = t.transform.worldMatrix.data;
    switch (r.uniform1f(this.uOpacityLoc, t.computedOpacity), e.type) {
      case "circle": {
        const f = e, d = f.radius, v = new Float32Array(a);
        v[0] *= d, v[1] *= d, v[3] *= d, v[4] *= d, r.bindVertexArray(this.quadVao), r.uniformMatrix3fv(this.uModelLoc, !1, v), r.uniform1i(this.uShapeTypeLoc, 1), r.uniform2f(this.uDimensionsLoc, d * 2, d * 2), f.fill ? r.uniform4fv(this.uFillColorLoc, this.hexToRgba(f.fill.color)) : r.uniform4f(this.uFillColorLoc, 0, 0, 0, 0), f.stroke ? (r.uniform4fv(this.uStrokeColorLoc, this.hexToRgba(f.stroke.color)), r.uniform1f(this.uStrokeWidthLoc, f.stroke.width)) : (r.uniform4f(this.uStrokeColorLoc, 0, 0, 0, 0), r.uniform1f(this.uStrokeWidthLoc, 0)), r.drawArrays(r.TRIANGLES, 0, 6), this.stats.drawCalls++;
        break;
      }
      case "rectangle": {
        const f = e, d = f.width * 0.5, v = f.height * 0.5, w = (0.5 - f.anchor.x) * f.width, y = (0.5 - f.anchor.y) * f.height, x = new Float32Array(a), T = x[0], C = x[1], z = x[3], P = x[4], A = x[6], $ = x[7];
        x[0] = T * d, x[1] = C * d, x[3] = z * v, x[4] = P * v, x[6] = T * w + z * y + A, x[7] = C * w + P * y + $, r.bindVertexArray(this.quadVao), r.uniformMatrix3fv(this.uModelLoc, !1, x);
        const D = (f.cornerRadius || 0) > 0;
        r.uniform1i(this.uShapeTypeLoc, D ? 3 : 0), r.uniform2f(this.uDimensionsLoc, f.width, f.height), r.uniform1f(this.uCornerRadiusLoc, f.cornerRadius || 0), f.fill ? r.uniform4fv(this.uFillColorLoc, this.hexToRgba(f.fill.color)) : r.uniform4f(this.uFillColorLoc, 0, 0, 0, 0), f.stroke ? (r.uniform4fv(this.uStrokeColorLoc, this.hexToRgba(f.stroke.color)), r.uniform1f(this.uStrokeWidthLoc, f.stroke.width)) : (r.uniform4f(this.uStrokeColorLoc, 0, 0, 0, 0), r.uniform1f(this.uStrokeWidthLoc, 0)), r.drawArrays(r.TRIANGLES, 0, 6), this.stats.drawCalls++;
        break;
      }
      case "line": {
        const f = e, d = f.start.x, v = f.start.y, w = f.end.x, y = f.end.y, x = w - d, T = y - v, C = Math.hypot(x, T);
        if (C < 1e-4) break;
        const z = Math.atan2(T, x), P = (d + w) * 0.5, A = (v + y) * 0.5, $ = C * 0.5, D = (((s = f.stroke) == null ? void 0 : s.width) ?? 2) * 0.5, N = Math.cos(z), F = Math.sin(z), H = N * $, Q = F * $, U = -F * D, Z = N * D, W = a, le = new Float32Array([
          W[0] * H + W[3] * Q,
          W[1] * H + W[4] * Q,
          0,
          W[0] * U + W[3] * Z,
          W[1] * U + W[4] * Z,
          0,
          W[0] * P + W[3] * A + W[6],
          W[1] * P + W[4] * A + W[7],
          1
        ]);
        r.bindVertexArray(this.quadVao), r.uniformMatrix3fv(this.uModelLoc, !1, le), r.uniform1i(this.uShapeTypeLoc, 0), r.uniform2f(this.uDimensionsLoc, C, D * 2);
        const ce = this.hexToRgba(((n = f.stroke) == null ? void 0 : n.color) ?? "#38bdf8");
        r.uniform4fv(this.uFillColorLoc, ce), r.uniform4f(this.uStrokeColorLoc, 0, 0, 0, 0), r.uniform1f(this.uStrokeWidthLoc, 0), r.drawArrays(r.TRIANGLES, 0, 6), this.stats.drawCalls++;
        break;
      }
      case "arrow": {
        const f = e, d = f.start.x, v = f.start.y, w = f.end.x, y = f.end.y, x = w - d, T = y - v, C = Math.hypot(x, T);
        if (C < 1e-4) break;
        const z = this.hexToRgba(((l = f.stroke) == null ? void 0 : l.color) ?? "#f59e0b"), A = (((h = f.stroke) == null ? void 0 : h.width) ?? 3) * 0.5, $ = Math.atan2(T, x), D = Math.cos($), N = Math.sin($), F = Math.min(C * 0.5, f.headLength), H = Math.max(0, C - F * (f.doubleHeaded ? 2 : 1)), Q = f.doubleHeaded ? (d + w) * 0.5 : (d + (w - D * F)) * 0.5, U = f.doubleHeaded ? (v + y) * 0.5 : (v + (y - N * F)) * 0.5;
        if (r.bindVertexArray(this.quadVao), r.uniform1i(this.uShapeTypeLoc, 0), r.uniform4fv(this.uFillColorLoc, z), r.uniform4f(this.uStrokeColorLoc, 0, 0, 0, 0), r.uniform1f(this.uStrokeWidthLoc, 0), H > 0) {
          const Y = D * H * 0.5, ue = N * H * 0.5, re = -N * A, Be = D * A, ie = a, vt = new Float32Array([
            ie[0] * Y + ie[3] * ue,
            ie[1] * Y + ie[4] * ue,
            0,
            ie[0] * re + ie[3] * Be,
            ie[1] * re + ie[4] * Be,
            0,
            ie[0] * Q + ie[3] * U + ie[6],
            ie[1] * Q + ie[4] * U + ie[7],
            1
          ]);
          r.uniformMatrix3fv(this.uModelLoc, !1, vt), r.drawArrays(r.TRIANGLES, 0, 6), this.stats.drawCalls++;
        }
        const Z = f.headAngle, W = w - F * Math.cos($ - Z), le = y - F * Math.sin($ - Z), ce = w - F * Math.cos($ + Z), j = y - F * Math.sin($ + Z), X = new Float32Array([
          w,
          y,
          W,
          le,
          ce,
          j
        ]);
        if (r.bindVertexArray(this.polyVao), r.bindBuffer(r.ARRAY_BUFFER, this.polyVbo), r.bufferData(r.ARRAY_BUFFER, X, r.DYNAMIC_DRAW), r.uniformMatrix3fv(this.uModelLoc, !1, a), r.drawArrays(r.TRIANGLES, 0, 3), this.stats.drawCalls++, f.doubleHeaded) {
          const Y = d + F * Math.cos($ - Z), ue = v + F * Math.sin($ - Z), re = d + F * Math.cos($ + Z), Be = v + F * Math.sin($ + Z), ie = new Float32Array([
            d,
            v,
            Y,
            ue,
            re,
            Be
          ]);
          r.bufferData(r.ARRAY_BUFFER, ie, r.DYNAMIC_DRAW), r.drawArrays(r.TRIANGLES, 0, 3), this.stats.drawCalls++;
        }
        break;
      }
      case "polygon": {
        const f = e, d = f.points;
        if (!d || d.length < 3) break;
        const v = d.length - 2, w = new Float32Array(v * 6);
        let y = 0;
        const x = d[0].x !== void 0 ? d[0].x : d[0][0], T = d[0].y !== void 0 ? d[0].y : d[0][1];
        for (let C = 1; C < d.length - 1; C++) {
          const z = d[C].x !== void 0 ? d[C].x : d[C][0], P = d[C].y !== void 0 ? d[C].y : d[C][1], A = d[C + 1].x !== void 0 ? d[C + 1].x : d[C + 1][0], $ = d[C + 1].y !== void 0 ? d[C + 1].y : d[C + 1][1];
          w[y++] = x, w[y++] = T, w[y++] = z, w[y++] = P, w[y++] = A, w[y++] = $;
        }
        if (r.bindVertexArray(this.polyVao), r.bindBuffer(r.ARRAY_BUFFER, this.polyVbo), r.bufferData(r.ARRAY_BUFFER, w, r.DYNAMIC_DRAW), r.uniformMatrix3fv(this.uModelLoc, !1, a), r.uniform1i(this.uShapeTypeLoc, 0), r.uniform1f(this.uOpacityLoc, t.computedOpacity * (f.opacity ?? 1)), f.fill && (r.uniform4fv(this.uFillColorLoc, this.hexToRgba(f.fill.color)), r.drawArrays(r.TRIANGLES, 0, v * 3), this.stats.drawCalls++), f.stroke) {
          const C = this.hexToRgba(f.stroke.color), P = (f.stroke.width || 1) * 0.5;
          r.bindVertexArray(this.quadVao), r.uniform4fv(this.uFillColorLoc, C);
          for (let A = 0; A < d.length; A++) {
            const $ = (A + 1) % d.length, D = d[A].x !== void 0 ? d[A].x : d[A][0], N = d[A].y !== void 0 ? d[A].y : d[A][1], F = d[$].x !== void 0 ? d[$].x : d[$][0], H = d[$].y !== void 0 ? d[$].y : d[$][1], Q = F - D, U = H - N, Z = Math.hypot(Q, U);
            if (Z < 1e-4) continue;
            const W = Math.atan2(U, Q), le = Math.cos(W) * Z * 0.5, ce = Math.sin(W) * Z * 0.5, j = -Math.sin(W) * P, X = Math.cos(W) * P, Y = (D + F) * 0.5, ue = (N + H) * 0.5, re = a, Be = new Float32Array([
              re[0] * le + re[3] * ce,
              re[1] * le + re[4] * ce,
              0,
              re[0] * j + re[3] * X,
              re[1] * j + re[4] * X,
              0,
              re[0] * Y + re[3] * ue + re[6],
              re[1] * Y + re[4] * ue + re[7],
              1
            ]);
            r.uniformMatrix3fv(this.uModelLoc, !1, Be), r.drawArrays(r.TRIANGLES, 0, 6), this.stats.drawCalls++;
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
        const w = v.width * 0.5, y = v.height * 0.5;
        let x = 0;
        f.align === "left" ? x = w : f.align === "right" && (x = -w);
        let T = 0;
        f.baseline === "top" ? T = y : (f.baseline === "bottom" || f.baseline === "alphabetic") && (T = -y);
        const C = new Float32Array(a), z = C[0], P = C[1], A = C[3], $ = C[4], D = C[6], N = C[7];
        C[0] = z * w, C[1] = P * w, C[3] = A * y, C[4] = $ * y, C[6] = z * x + A * T + D, C[7] = P * x + $ * T + N, r.bindVertexArray(this.quadVao), r.activeTexture(r.TEXTURE0), r.bindTexture(r.TEXTURE_2D, v.texture), r.uniform1i(this.uTextureLoc, 0), r.uniformMatrix3fv(this.uModelLoc, !1, C), r.uniform1i(this.uShapeTypeLoc, 2), r.uniform2f(this.uDimensionsLoc, v.width, v.height), r.drawArrays(r.TRIANGLES, 0, 6), this.stats.drawCalls++;
        break;
      }
      case "particles": {
        const f = e, d = f.count, v = f.positions, w = f.radius, y = this.hexToRgba(((m = f.fill) == null ? void 0 : m.color) ?? "#38bdf8");
        r.bindVertexArray(this.quadVao), r.uniform1i(this.uShapeTypeLoc, 1), r.uniform2f(this.uDimensionsLoc, w * 2, w * 2), r.uniform4fv(this.uFillColorLoc, y), r.uniform4f(this.uStrokeColorLoc, 0, 0, 0, 0), r.uniform1f(this.uStrokeWidthLoc, 0);
        const x = new Float32Array(a), T = x[0], C = x[1], z = x[3], P = x[4], A = x[6], $ = x[7];
        for (let D = 0; D < d; D++) {
          const N = D * 2, F = v[N], H = v[N + 1];
          x[0] = T * w, x[1] = C * w, x[3] = z * w, x[4] = P * w, x[6] = T * F + z * H + A, x[7] = C * F + P * H + $, r.uniformMatrix3fv(this.uModelLoc, !1, x), r.drawArrays(r.TRIANGLES, 0, 6), this.stats.drawCalls++;
        }
        break;
      }
      default: {
        ot.getDrawHandler(e.type) && e.draw;
        break;
      }
    }
  }
  hexToRgba(e) {
    if (!e || e === "transparent")
      return new Float32Array([0, 0, 0, 0]);
    const t = e.trim();
    if (t.startsWith("#")) {
      let r = t.slice(1);
      if (r.length === 3 ? r = r.split("").map((a) => a + a).join("") : r.length === 4 && (r = r.split("").map((a) => a + a).join("")), r.length === 6) {
        const a = parseInt(r, 16), s = (a >> 16 & 255) / 255, n = (a >> 8 & 255) / 255, l = (a & 255) / 255;
        return new Float32Array([s, n, l, 1]);
      } else if (r.length === 8) {
        const a = parseInt(r, 16), s = (a >> 24 & 255) / 255, n = (a >> 16 & 255) / 255, l = (a & 255) / 255, h = (a & 255) / 255;
        return new Float32Array([s, n, l, h]);
      }
    } else if (t.startsWith("rgba(") || t.startsWith("rgb(")) {
      const r = t.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/);
      if (r) {
        const a = parseFloat(r[1]) / 255, s = parseFloat(r[2]) / 255, n = parseFloat(r[3]) / 255, l = r[4] !== void 0 ? parseFloat(r[4]) : 1;
        return new Float32Array([a, s, n, l]);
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
const z0 = {
  linear: (i) => i,
  easeInQuad: (i) => i * i,
  easeOutQuad: (i) => i * (2 - i),
  easeInOutQuad: (i) => i < 0.5 ? 2 * i * i : -1 + (4 - 2 * i) * i,
  easeInCubic: (i) => i * i * i,
  easeOutCubic: (i) => --i * i * i + 1,
  easeInOutCubic: (i) => i < 0.5 ? 4 * i * i * i : (i - 1) * (2 * i - 2) * (2 * i - 2) + 1,
  easeInSine: (i) => 1 - Math.cos(i * Math.PI / 2),
  easeOutSine: (i) => Math.sin(i * Math.PI / 2),
  easeInOutSine: (i) => -(Math.cos(Math.PI * i) - 1) / 2,
  easeOutElastic: (i) => {
    if (i === 0 || i === 1) return i;
    const e = 0.3, t = e / 4;
    return Math.pow(2, -10 * i) * Math.sin((i - t) * (2 * Math.PI) / e) + 1;
  },
  easeOutBounce: (i) => i < 1 / 2.75 ? 7.5625 * i * i : i < 2 / 2.75 ? 7.5625 * (i -= 1.5 / 2.75) * i + 0.75 : i < 2.5 / 2.75 ? 7.5625 * (i -= 2.25 / 2.75) * i + 0.9375 : 7.5625 * (i -= 2.625 / 2.75) * i + 0.984375,
  smoothstep: (i) => i * i * (3 - 2 * i)
};
function Gn(i) {
  return i ? typeof i == "function" ? i : z0[i] ?? z0.easeInOutCubic : z0.easeInOutCubic;
}
let Un = 1;
class gt {
  constructor(e, t = {}) {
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
    this.id = Un++, this.updater = e, this.duration = Math.max(1e-3, t.duration ?? 1), this.delay = Math.max(0, t.delay ?? 0), this.delayRemaining = this.delay, this.easing = Gn(t.easing), this.onUpdate = t.onUpdate, this.onComplete = t.onComplete, this.finished = new Promise((r) => {
      this.resolveFinished = r;
    });
  }
  update(e) {
    if (this.isComplete) return;
    if (this.delayRemaining > 0) {
      if (this.delayRemaining -= e, this.delayRemaining > 0) return;
      e = -this.delayRemaining, this.delayRemaining = 0;
    }
    this.elapsed += e;
    const t = Math.min(1, this.elapsed / this.duration), r = this.easing(t);
    this.updater(r), this.onUpdate && this.onUpdate(r), t >= 1 && (this.isComplete = !0, this.onComplete && this.onComplete(), this.resolveFinished && this.resolveFinished());
  }
  reset() {
    this.elapsed = 0, this.delayRemaining = this.delay, this.isComplete = !1;
  }
}
function _n(i, e = {}) {
  const t = i.opacity, r = 1;
  return i.visible = !0, new gt((a) => {
    i.opacity = t + (r - t) * a, i.transform.markDirty();
  }, e);
}
function Vn(i, e = {}) {
  const t = i.opacity, r = 0;
  return new gt(
    (a) => {
      i.opacity = t + (r - t) * a, i.transform.markDirty();
    },
    {
      ...e,
      onComplete: () => {
        i.visible = !1, e.onComplete && e.onComplete();
      }
    }
  );
}
function Wn(i, e, t = {}) {
  const r = i.transform.position.x, a = i.transform.position.y, s = Array.isArray(e) ? e[0] : e.x, n = Array.isArray(e) ? e[1] : e.y;
  return new gt((l) => {
    i.transform.setPosition(
      r + (s - r) * l,
      a + (n - a) * l
    );
  }, t);
}
function Yn(i, e, t = {}) {
  const r = i.transform.scale.x, a = i.transform.scale.y, s = Array.isArray(e) ? e[0] : e, n = Array.isArray(e) ? e[1] : e;
  return new gt((l) => {
    i.transform.setScale(
      r + (s - r) * l,
      a + (n - a) * l
    );
  }, t);
}
function Xn(i, e, t = {}) {
  const r = i.transform.rotation;
  return new gt((a) => {
    i.transform.setRotation(r + (e - r) * a);
  }, t);
}
function jn(i, e = {}) {
  return new gt(i, e);
}
class Kn {
  constructor() {
    b(this, "activeTweens", /* @__PURE__ */ new Set());
    b(this, "isPaused", !1);
    b(this, "timeScale", 1);
  }
  update(e) {
    if (this.isPaused) return;
    const t = e * this.timeScale;
    for (const r of Array.from(this.activeTweens))
      r.update(t), r.isComplete && this.activeTweens.delete(r);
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
        new gt(() => {
        }, {
          duration: e,
          onComplete: t
        })
      );
    });
  }
}
class fe {
  constructor(e) {
    b(this, "entity");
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
    const r = this.entity.transform.position;
    return this.entity.transform.setPosition(r.x + e, r.y + t), this;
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
    const r = e instanceof fe ? e.entity : e;
    r.updateTransform();
    const a = r.getWorldBounds();
    this.entity.updateTransform();
    const s = this.entity.getWorldBounds(), n = s.isValid() ? s.height : 0, l = a.center().x, h = a.min.y;
    return this.at(l, h - t - n * 0.5), this;
  }
  /**
   * Positions this entity directly below another entity with a margin.
   */
  below(e, t = 10) {
    const r = e instanceof fe ? e.entity : e;
    r.updateTransform();
    const a = r.getWorldBounds();
    this.entity.updateTransform();
    const s = this.entity.getWorldBounds(), n = s.isValid() ? s.height : 0, l = a.center().x, h = a.max.y;
    return this.at(l, h + t + n * 0.5), this;
  }
  /**
   * Positions this entity to the right of another entity.
   */
  rightOf(e, t = 10) {
    const r = e instanceof fe ? e.entity : e;
    r.updateTransform();
    const a = r.getWorldBounds();
    this.entity.updateTransform();
    const s = this.entity.getWorldBounds(), n = s.isValid() ? s.width : 0, l = a.max.x, h = a.center().y;
    return this.at(l + t + n * 0.5, h), this;
  }
  /**
   * Positions this entity to the left of another entity.
   */
  leftOf(e, t = 10) {
    const r = e instanceof fe ? e.entity : e;
    r.updateTransform();
    const a = r.getWorldBounds();
    this.entity.updateTransform();
    const s = this.entity.getWorldBounds(), n = s.isValid() ? s.width : 0, l = a.min.x, h = a.center().y;
    return this.at(l - t - n * 0.5, h), this;
  }
  /**
   * Centers this entity directly on top of another.
   */
  centeredOn(e) {
    const t = e instanceof fe ? e.entity : e;
    t.updateTransform();
    const r = t.getWorldBounds().center();
    return this.at(r.x, r.y), this;
  }
  attach(e) {
    const t = e instanceof fe ? e.entity : e;
    return this.entity.addChild(t), this;
  }
  addTo(e) {
    return (e instanceof fe ? e.entity : e).addChild(this.entity), this;
  }
  getBounds(e = new ze()) {
    return this.entity.getWorldBounds(e);
  }
  getPosition(e = new oe()) {
    return e.copy(this.entity.transform.position);
  }
}
class Zn {
  constructor(e, t = {}) {
    b(this, "scene");
    b(this, "engine");
    b(this, "timeline");
    b(this, "latexOverlay", new Bn());
    b(this, "totalTime", 0);
    b(this, "loopUpdaters", []);
    b(this, "latexEntries", /* @__PURE__ */ new Map());
    this.scene = new K0(t), this.timeline = new Kn();
    const r = t.renderer ?? new c0();
    this.engine = new mr({
      canvas: e,
      scene: this.scene,
      renderer: r,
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
      const r = t.entity.transform.position;
      this.latexOverlay.updateElement(
        e,
        t.mathTex.renderedHtml,
        r.x,
        r.y,
        { ...t.options, opacity: t.entity.opacity }
      );
    }
  }
  // ==========================================
  // Fluent Primitive Constructors
  // ==========================================
  circle(e = {}) {
    const t = this.scene.createEntity(e.name ?? "Circle"), r = new Re(e);
    return t.addPrimitive(r), new fe(t);
  }
  rectangle(e = {}) {
    const t = this.scene.createEntity(e.name ?? "Rectangle"), r = new mi(e);
    return t.addPrimitive(r), new fe(t);
  }
  line(e = {}) {
    const t = this.scene.createEntity(e.name ?? "Line"), r = new ge(e);
    return t.addPrimitive(r), new fe(t);
  }
  arrow(e = {}) {
    const t = this.scene.createEntity(e.name ?? "Arrow"), r = new pt(e);
    return t.addPrimitive(r), new fe(t);
  }
  text(e, t = {}) {
    const r = this.scene.createEntity(t.name ?? "TextLabel"), a = new qe({ text: e, ...t });
    return r.addPrimitive(a), new fe(r);
  }
  particles(e) {
    const t = this.scene.createEntity(e.name ?? "Particles"), r = new Nn(e);
    return t.addPrimitive(r), new fe(t);
  }
  group(e) {
    const t = this.scene.createEntity(e ?? "Group");
    return new fe(t);
  }
  latex(e, t = {}) {
    const r = t.name ?? `MathTex_${Math.random().toString(36).slice(2, 7)}`, a = this.scene.createEntity(r), s = new oa(e, t);
    a.addPrimitive(s);
    const n = String(a.id);
    this.latexEntries.set(n, { entity: a, mathTex: s, options: t });
    const l = a.transform.position;
    return this.latexOverlay.updateElement(n, s.renderedHtml, l.x, l.y, t), new fe(a);
  }
  math(e, t = {}) {
    return this.latex(e, t);
  }
  removeLatex(e) {
    const t = String(e), r = this.latexEntries.get(t);
    r && (r.entity.removeFromParent(), this.latexEntries.delete(t)), this.latexOverlay.removeElement(t);
  }
  clearLatex() {
    for (const [e, t] of this.latexEntries.entries())
      t.entity.removeFromParent(), this.latexOverlay.removeElement(e);
    this.latexEntries.clear();
  }
  coordinatePlane(e = {}) {
    const t = new la(e);
    return t.addToScene(this.scene), t;
  }
  complexPlane(e = {}) {
    const t = new qn(e);
    return t.addToScene(this.scene), t;
  }
  // ==========================================
  // Manim-Style Animation Dispatchers
  // ==========================================
  fadeIn(e, t = {}) {
    const r = e instanceof fe ? e.entity : e;
    return _n(r, t);
  }
  fadeOut(e, t = {}) {
    const r = e instanceof fe ? e.entity : e;
    return Vn(r, t);
  }
  moveTo(e, t, r = {}) {
    const a = e instanceof fe ? e.entity : e;
    return Wn(a, t, r);
  }
  scaleTo(e, t, r = {}) {
    const a = e instanceof fe ? e.entity : e;
    return Yn(a, t, r);
  }
  rotateTo(e, t, r = {}) {
    const a = e instanceof fe ? e.entity : e;
    return Xn(a, t, r);
  }
  animate(e, t = {}) {
    return jn(e, t);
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
function Jn(i, e) {
  return new Zn(i, e);
}
class Lt {
  /**
   * Parses a declarative Scene IR object or JSON string into an executable Scene.
   */
  static parse(e) {
    var m, f;
    const t = typeof e == "string" ? JSON.parse(e) : e, r = ((m = t.dimensions) == null ? void 0 : m.width) ?? 1280, a = ((f = t.dimensions) == null ? void 0 : f.height) ?? 720, s = t.backgroundColor ?? "#040711", n = new K0({
      width: r,
      height: a,
      backgroundColor: s
    }), l = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Map();
    for (const d of t.entities) {
      const v = new J(d.name || d.id);
      if (d.transform && (d.transform.position && v.transform.setPosition(d.transform.position[0], d.transform.position[1]), d.transform.rotation !== void 0 ? v.transform.setRotation(d.transform.rotation) : d.transform.rotationDeg !== void 0 && v.transform.setRotation(d.transform.rotationDeg * Math.PI / 180), d.transform.scale !== void 0 && (Array.isArray(d.transform.scale) ? v.transform.setScale(d.transform.scale[0], d.transform.scale[1]) : v.transform.setScale(d.transform.scale))), d.opacity !== void 0 && (v.opacity = d.opacity), d.visible !== void 0 && (v.visible = d.visible), d.primitives)
        for (const w of d.primitives) {
          const y = Lt.createPrimitive(w);
          y && v.addPrimitive(y);
        }
      l.set(d.id, v), h.set(d.id, d);
    }
    for (const [d, v] of h) {
      const w = l.get(d);
      v.parent && l.has(v.parent) ? l.get(v.parent).addChild(w) : n.root.addChild(w);
    }
    if (t.relationships) {
      n.update(0);
      for (const d of t.relationships) {
        const v = l.get(d.source), w = l.get(d.target);
        if (!v || !w) continue;
        const y = new fe(v), x = new fe(w), T = d.margin ?? 10;
        switch (d.type) {
          case "above":
            y.above(x, T);
            break;
          case "below":
            y.below(x, T);
            break;
          case "rightOf":
            y.rightOf(x, T);
            break;
          case "leftOf":
            y.leftOf(x, T);
            break;
          case "centeredOn":
            y.centeredOn(x);
            break;
        }
      }
    }
    return n.update(0), {
      scene: n,
      ir: t,
      entityMap: l,
      applyState: (d) => {
        if (!t.states || !t.states[d]) return !1;
        const v = t.states[d];
        for (const [w, y] of Object.entries(v.overrides)) {
          const x = l.get(w);
          x && (y.opacity !== void 0 && (x.opacity = y.opacity), y.visible !== void 0 && (x.visible = y.visible), y.position && x.transform.setPosition(y.position[0], y.position[1]));
        }
        return n.update(0), !0;
      }
    };
  }
  /**
   * Register a custom primitive type so SceneParser and Canvas2DRenderer can parse and draw it.
   */
  static registerPrimitive(e, t, r) {
    ot.register(e, { factory: t, drawHandler: r });
  }
  static createPrimitive(e) {
    return ot.create(e);
  }
}
class mo {
  constructor(e = {}) {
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
    this.defaultOptions = { ...e }, this.yaw = e.yaw ?? 42, this.pitch = e.pitch ?? 30, this.roll = e.roll ?? 0, this.panX = e.panX ?? 0, this.panY = e.panY ?? 0, this.zoom = e.zoom ?? 1, this.scale = e.scale ?? 54, this.center = e.center ? [...e.center] : [640, 360], this.projection = e.projection ?? "orthographic", this.fov = e.fov ?? 800;
  }
  /**
   * Project a 3D coordinate (x, y, z) to screen space [screenX, screenY, depth].
   * Coordinate system: X is right, Y is forward/depth, Z is up.
   */
  project(e, t, r) {
    const a = this.yaw * Math.PI / 180, s = this.pitch * Math.PI / 180, n = e * Math.cos(a) - t * Math.sin(a), l = e * Math.sin(a) + t * Math.cos(a), h = r, u = n, m = l * Math.sin(s) - h * Math.cos(s), f = l * Math.cos(s) + h * Math.sin(s), d = this.scale * this.zoom, v = this.center[0] + this.panX, w = this.center[1] + this.panY;
    if (this.projection === "perspective") {
      const y = this.fov, x = y / Math.max(1, y + f), T = v + u * d * x, C = w + m * d * x;
      return [T, C, f];
    } else {
      const y = v + u * d, x = w + m * d;
      return [y, x, f];
    }
  }
  /**
   * Transforms a 3D normal vector by the camera rotation matrix.
   */
  rotateNormal(e, t, r) {
    const a = this.yaw * Math.PI / 180, s = this.pitch * Math.PI / 180, n = e * Math.cos(a) - t * Math.sin(a), l = e * Math.sin(a) + t * Math.cos(a), h = r, u = n, m = l * Math.sin(s) - h * Math.cos(s), f = l * Math.cos(s) + h * Math.sin(s);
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
  setRotation(e, t, r = this.roll) {
    return this.yaw = (e % 360 + 360) % 360, this.pitch = Math.max(5, Math.min(88, t)), this.roll = r, this;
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
class po {
  constructor(e) {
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
    const t = e.clientX - this.lastX, r = e.clientY - this.lastY;
    this.lastX = e.clientX, this.lastY = e.clientY;
    let a = !1;
    if (this.isPanning && this.enablePan)
      this.camera.panBy(t * this.panSensitivity, r * this.panSensitivity), a = !0;
    else if (!this.isPanning && this.enableOrbit) {
      const s = t * this.orbitSensitivity, n = -r * this.pitchSensitivity, l = Math.max(this.minPitch, Math.min(this.maxPitch, this.camera.pitch + n));
      this.camera.setRotation((this.camera.yaw + s + 360) % 360, l), a = !0;
    }
    a && this.onChange && this.onChange();
  }
  onMouseUp() {
    this.isDragging = !1, this.canvas.style.cursor = "grab";
  }
  onWheel(e) {
    if (!this.enableZoom) return;
    e.preventDefault();
    const t = Math.exp(-e.deltaY * this.zoomSensitivity), r = Math.max(this.minZoom, Math.min(this.maxZoom, this.camera.zoom * t));
    r !== this.camera.zoom && (this.camera.setZoom(r), this.onChange && this.onChange());
  }
  onTouchStart(e) {
    if (e.touches.length === 1)
      e.preventDefault(), this.isDragging = !0, this.isPanning = this.dragMode === "pan", this.lastX = e.touches[0].clientX, this.lastY = e.touches[0].clientY;
    else if (e.touches.length === 2 && this.enableZoom) {
      e.preventDefault(), this.isDragging = !1;
      const t = e.touches[0].clientX - e.touches[1].clientX, r = e.touches[0].clientY - e.touches[1].clientY;
      this.initialTouchDistance = Math.hypot(t, r), this.initialTouchZoom = this.camera.zoom;
    }
  }
  onTouchMove(e) {
    if (e.touches.length === 1 && this.isDragging) {
      e.preventDefault();
      const t = e.touches[0].clientX - this.lastX, r = e.touches[0].clientY - this.lastY;
      this.lastX = e.touches[0].clientX, this.lastY = e.touches[0].clientY;
      let a = !1;
      if (this.isPanning && this.enablePan)
        this.camera.panBy(t * this.panSensitivity, r * this.panSensitivity), a = !0;
      else if (!this.isPanning && this.enableOrbit) {
        const s = t * this.orbitSensitivity, n = -r * this.pitchSensitivity, l = Math.max(this.minPitch, Math.min(this.maxPitch, this.camera.pitch + n));
        this.camera.setRotation((this.camera.yaw + s + 360) % 360, l), a = !0;
      }
      a && this.onChange && this.onChange();
    } else if (e.touches.length === 2 && this.enableZoom && this.initialTouchDistance > 0) {
      e.preventDefault();
      const t = e.touches[0].clientX - e.touches[1].clientX, r = e.touches[0].clientY - e.touches[1].clientY, s = Math.hypot(t, r) / this.initialTouchDistance, n = Math.max(this.minZoom, Math.min(this.maxZoom, this.initialTouchZoom * s));
      n !== this.camera.zoom && (this.camera.setZoom(n), this.onChange && this.onChange());
    }
  }
  onTouchEnd() {
    this.isDragging = !1, this.initialTouchDistance = 0;
  }
}
class Qn {
  constructor(e) {
    b(this, "requestTimestamps", []);
    b(this, "lastRequestTime", 0);
    b(this, "totalSessionRequests", 0);
    b(this, "config");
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
    this.requestTimestamps = this.requestTimestamps.filter((l) => l > t);
    const r = this.requestTimestamps.length, a = this.config.maxRequestsPerMinute, s = this.config.minCooldownMs ?? 1500, n = e - this.lastRequestTime;
    if (this.lastRequestTime > 0 && n < s) {
      const l = s - n;
      return {
        allowed: !1,
        requestsThisMinute: r,
        maxRequestsPerMinute: a,
        remainingRequests: Math.max(0, a - r),
        waitMs: l,
        totalSessionRequests: this.totalSessionRequests,
        cooldownActive: !0,
        reason: `Please wait ${(l / 1e3).toFixed(1)}s before sending another request.`
      };
    }
    if (r >= a) {
      const l = this.requestTimestamps[0], h = Math.max(100, 6e4 - (e - l));
      return {
        allowed: !1,
        requestsThisMinute: r,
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
      requestsThisMinute: r,
      maxRequestsPerMinute: a,
      remainingRequests: a - r,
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
const u0 = [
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
function ha(i = u0) {
  const e = (r) => {
    switch (r == null ? void 0 : r.toUpperCase()) {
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
  }, t = (r = {}) => {
    const a = {};
    for (const [s, n] of Object.entries(r))
      a[s] = {
        type: e(n.type),
        description: n.description
      }, n.items && (a[s].items = {
        type: e(n.items.type)
      });
    return a;
  };
  return i.map((r) => {
    var a, s;
    return {
      type: "function",
      function: {
        name: r.name,
        description: r.description,
        parameters: {
          type: "object",
          properties: t((a = r.parameters) == null ? void 0 : a.properties),
          required: ((s = r.parameters) == null ? void 0 : s.required) || []
        }
      }
    };
  });
}
function ca(i) {
  const e = [];
  let t = i;
  const r = (n) => {
    if (!n || typeof n != "object") return null;
    const l = n.tool || n.name || n.action;
    if (!l || typeof l != "string") return null;
    const h = n.args || n.parameters || n.params || {};
    return { name: l, args: h };
  }, a = /```(?:json)?\s*([\s\S]*?)```/gi;
  let s;
  for (; (s = a.exec(i)) !== null; ) {
    const n = s[1].trim();
    try {
      const l = JSON.parse(n);
      if (Array.isArray(l) && l.length > 0)
        for (const h of l) {
          const u = r(h);
          u && e.push(u);
        }
      else if (Array.isArray(l.actions))
        for (const h of l.actions) {
          const u = r(h);
          u && e.push(u);
        }
      else {
        const h = r(l);
        h && e.push(h);
      }
      t = t.replace(s[0], "").trim();
    } catch {
      (n.includes('"widgetSpec"') || n.includes("widgetSpec") || n.includes('"action"') || n.includes('"tool"') || n.includes("lock_user_input")) && (t = t.replace(s[0], "").trim());
    }
  }
  return t = t.replace(/\{[\s\S]*?"widgetSpec"[\s\S]*?\}/gi, "").trim(), { cleanText: t, toolCalls: e };
}
const ua = `You are the LearnIt AI Math Co-Pilot. You have FULL interactive control over an educational Cartesian plane scene with a triangle and rotation controls.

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
function pr(i = ua, e = "", t = null, r = !1) {
  let a = i;
  return e && e.trim().length > 0 && (a += `

## Custom Pedagogical Instructions:
${e.trim()}`), t && (a += `

## Current Scene Symbolic State IR (< 100 tokens):
\`\`\`json
${JSON.stringify(t, null, 2)}
\`\`\``), r && (a += `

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
function eo(i) {
  const e = i.toLowerCase().trim();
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
class to {
  constructor() {
    b(this, "id", "offline");
    b(this, "displayName", "🛡️ Built-in Offline Planner");
    b(this, "description", "Deterministic mathematical rule-based planner (Zero network, zero tokens, instant execution)");
  }
  async generate(e, t, r, a) {
    var w;
    const s = performance.now(), n = e.toLowerCase().trim(), l = e.match(/\(?\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*\)?/), h = [];
    let u = "";
    const m = ((w = r == null ? void 0 : r.shapes) == null ? void 0 : w.triangle) ?? { A: [1, 1], B: [4, 1], C: [2, 4] }, f = (r == null ? void 0 : r.rotationCenter) ?? [0, 0], d = (y, x) => {
      const T = x * Math.PI / 180, C = Math.cos(T), z = Math.sin(T), P = y[0] - f[0], A = y[1] - f[1], $ = P * C - A * z, D = P * z + A * C;
      return [Math.round((f[0] + $) * 100) / 100, Math.round((f[1] + D) * 100) / 100];
    }, v = eo(e);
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
      const y = l ? parseFloat(l[1]) : m.C[0], x = l ? parseFloat(l[2]) : m.C[1], T = y, C = x, z = Math.round(Math.hypot(T, C) * 100) / 100;
      let P = Math.round(Math.atan2(C, T) * (180 / Math.PI));
      P < 0 && (P += 360), h.push({ name: "lock_user_input", args: { reason: "Demonstrating 2D Vector & Components" } }), h.push({ name: "clear_highlights", args: {} }), h.push({
        name: "draw_vector",
        args: {
          startX: 0,
          startY: 0,
          endX: y,
          endY: x,
          label: `\\vec{v} = \\begin{pmatrix} ${y} \\\\ ${x} \\end{pmatrix}`,
          showComponents: !0,
          durationMs: 7e3
        }
      }), h.push({
        name: "highlight_point",
        args: { x: y, y: x, label: `Point (${y}, ${x})`, durationMs: 6e3 }
      }), h.push({ name: "unlock_user_input", args: {} }), u = `A **vector** $\\vec{v}$ is a mathematical quantity characterized by both a **magnitude** (length or size) and a **direction** (orientation in space).

### 🏹 Visual Demonstration on the Grid:
I have drawn the position vector $\\vec{v}$ starting at the origin $(0, 0)$ and pointing to **$(${y}, ${x})$**:
$$\\vec{v} = \\begin{pmatrix} ${y} \\\\ ${x} \\end{pmatrix} = ${y}\\hat{i} + ${x}\\hat{j}$$

### 🔍 Key Properties:
1. **Magnitude (Length $\\|\\vec{v}\\|$):** Using the Pythagorean theorem:
   $$\\|\\vec{v}\\| = \\sqrt{x^2 + y^2} = \\sqrt{${y}^2 + ${x}^2} = \\sqrt{${Math.round((y * y + x * x) * 100) / 100}} \\approx ${z}$$
2. **Direction (Angle $\\theta$):** Measured counter-clockwise from the $+x$ axis:
   $$\\theta = \\arctan\\left(\\frac{y}{x}\\right) = \\arctan\\left(\\frac{${x}}{${y}}\\right) \\approx ${P}^\\circ$$
3. **Components (Dashed Projection Lines):**
   - **Horizontal Run ($\\Delta x = ${y}$):** Component along the $x$-axis.
   - **Vertical Rise ($\\Delta y = ${x}$):** Component along the $y$-axis.

> 💡 **Connection to our Lab:**
> Every vertex of our active triangle $\\Delta ABC$ ($A(${m.A[0]}, ${m.A[1]}), B(${m.B[0]}, ${m.B[1]}), C(${m.C[0]}, ${m.C[1]})$) is a **position vector**! When you rotate the triangle with the slider, the rotation matrix transforms each vector to its new rotated position.`;
    } else if (l && (n.includes("where") || n.includes("locate") || n.includes("find") || n.includes("show") || n.includes("point") || n.includes("is") || n.includes("at") || n.includes("rotate") || n.includes("turn"))) {
      const y = parseFloat(l[1]), x = parseFloat(l[2]), T = !Number.isInteger(y), C = !Number.isInteger(x);
      if (n.includes("rotate") || n.includes("turn")) {
        let z = 90;
        const P = n.match(/(\d+)\s*(?:deg|degree|°)?/);
        P && ["90", "180", "270", "45", "60", "30"].includes(P[1]) && (z = parseInt(P[1], 10));
        const A = d([y, x], z);
        h.push({ name: "lock_user_input", args: { reason: `Rotating (${y}, ${x}) by ${z}°` } }), h.push({ name: "highlight_point", args: { x: y, y: x, label: `Start (${y}, ${x})`, durationMs: 4e3 } }), h.push({ name: "draw_ghost_preview", args: { vertices: [[0, 0], [y, x], A], label: `${z}° Rotation Arc` } }), h.push({ name: "highlight_point", args: { x: A[0], y: A[1], label: `Target (${A[0]}, ${A[1]})`, durationMs: 4500 } }), h.push({ name: "highlight_control", args: { controlId: "slider-angle", durationMs: 2500 } }), h.push({ name: "set_control_value", args: { controlId: "slider-angle", targetValue: z, durationMs: 1500 } }), h.push({ name: "unlock_user_input", args: {} }), u = `Rotating point $(${y}, ${x})$ by $${z}^\\circ$ counter-clockwise around the origin $(0, 0)$:
$$\\begin{pmatrix} x' \\\\ y' \\end{pmatrix} = \\begin{pmatrix} \\cos(${z}^\\circ) & -\\sin(${z}^\\circ) \\\\ \\sin(${z}^\\circ) & \\cos(${z}^\\circ) \\end{pmatrix} \\begin{pmatrix} ${y} \\\\ ${x} \\end{pmatrix} = \\begin{pmatrix} ${A[0]} \\\\ ${A[1]} \\end{pmatrix}$$

Point $(${y}, ${x})$ rotates to **$(${A[0]}, ${A[1]})$**! I have highlighted both points and animated the rotation on the canvas.`;
      } else {
        if (h.push({ name: "lock_user_input", args: { reason: `Locating coordinate (${y}, ${x})` } }), T || C) {
          const A = Math.floor(y), $ = Math.ceil(y), D = Math.floor(x), N = Math.ceil(x);
          h.push({ name: "highlight_point", args: { x: A, y: D, label: `Grid (${A}, ${D})`, durationMs: 4500 } }), h.push({ name: "highlight_point", args: { x: $, y: D, label: `Grid (${$}, ${D})`, durationMs: 4500 } }), D !== N && (h.push({ name: "highlight_point", args: { x: A, y: N, label: `Grid (${A}, ${N})`, durationMs: 4500 } }), h.push({ name: "highlight_point", args: { x: $, y: N, label: `Grid (${$}, ${N})`, durationMs: 4500 } }));
          const F = D === N ? [[A, D - 0.4], [$, D - 0.4], [$, D + 0.4], [A, D + 0.4]] : [[A, D], [$, D], [$, N], [A, N]];
          h.push({
            name: "draw_ghost_preview",
            args: { vertices: F, label: `Lattice Cell [${A}..${$}]` }
          });
        }
        h.push({
          name: "highlight_point",
          args: { x: y, y: x, label: `Target (${y}, ${x})`, durationMs: 5e3 }
        }), h.push({ name: "unlock_user_input", args: {} });
        let z = "Quadrant I";
        y < 0 && x >= 0 ? z = "Quadrant II" : y < 0 && x < 0 ? z = "Quadrant III" : y >= 0 && x < 0 && (z = "Quadrant IV");
        let P = "";
        if (T) {
          const A = Math.floor(y), $ = Math.ceil(y), D = Math.round((y - A) * 100) / 100, N = Math.round(($ - y) * 100) / 100;
          P += `
* **Horizontal ($x = ${y}$):** Sits between integer dots $x = ${A}$ and $x = ${$}$ (exactly $+${D}$ from ${A} and $-${N}$ from ${$}).`;
        } else
          P += `
* **Horizontal ($x = ${y}$):** Lies directly on integer line $x = ${y}$.`;
        if (C) {
          const A = Math.floor(x), $ = Math.ceil(x), D = Math.round((x - A) * 100) / 100, N = Math.round(($ - x) * 100) / 100;
          P += `
* **Vertical ($y = ${x}$):** Sits between integer dots $y = ${A}$ and $y = ${$}$ (exactly $+${D}$ from ${A} and $-${N}$ from ${$}).`;
        } else
          P += `
* **Vertical ($y = ${x}$):** Lies directly on horizontal line $y = ${x}$.`;
        u = `The coordinate **$(${y}, ${x})$** is located in **${z}**:
${P}

### 🎯 Lattice Dot Visual Guidance:
Since the visual scene displays an integer dot lattice, I have:
1. Highlighted the surrounding integer grid dots **$(${Math.floor(y)}, ${Math.floor(x)})$** and **$(${Math.ceil(y)}, ${Math.floor(x)})$**.
2. Drawn a bounding guide box around the grid cell.
3. Placed a bright pulsing beacon directly at the sub-grid coordinate **$(${y}, ${x})$**!`;
      }
    } else if (n.includes("90") || n.includes("perpendicular") || n.includes("right angle")) {
      const x = d(m.C, 90), T = d(m.A, 90), C = d(m.B, 90);
      h.push({ name: "lock_user_input", args: { reason: "Demonstrating 90° Counter-Clockwise Rotation" } }), (n.includes("old") || n.includes("original") || n.includes("keep") || n.includes("hight")) && h.push({ name: "highlight_point", args: { x: m.C[0], y: m.C[1], label: `Old C(${m.C[0]}, ${m.C[1]})`, durationMs: 4500 } }), h.push({ name: "highlight_point", args: { x: x[0], y: x[1], label: `C'(${x[0]}, ${x[1]})`, durationMs: 4500 } }), h.push({ name: "draw_ghost_preview", args: { vertices: [T, C, x], label: "90° Target & Trajectory" } }), h.push({ name: "highlight_control", args: { controlId: "slider-angle", durationMs: 2500 } }), h.push({ name: "set_control_value", args: { controlId: "slider-angle", targetValue: 90, durationMs: 1500 } }), h.push({ name: "unlock_user_input", args: {} }), u = `When rotating $90^\\circ$ counter-clockwise around $(0,0)$, every coordinate $(x, y)$ transforms according to:
$$\\begin{pmatrix} x' \\\\ y' \\end{pmatrix} = \\begin{pmatrix} 0 & -1 \\\\ 1 & 0 \\end{pmatrix} \\begin{pmatrix} x \\\\ y \\end{pmatrix} = \\begin{pmatrix} -y \\\\ x \\end{pmatrix}$$

### Coordinate Mapping:
- **Original Vertex $C$:** $(${m.C[0]}, ${m.C[1]}) \\to C'(${x[0]}, ${x[1]})$
- **Original Vertex $A$:** $(${m.A[0]}, ${m.A[1]}) \\to A'(${T[0]}, ${T[1]})$
- **Original Vertex $B$:** $(${m.B[0]}, ${m.B[1]}) \\to B'(${C[0]}, ${C[1]})$

I have kept the old points highlighted, drawn the circular rotation trajectory arcs, and animated the slider to $90^\\circ$!`;
    } else if (n.includes("180") || n.includes("half turn") || n.includes("opposite")) {
      const x = d(m.C, 180), T = d(m.A, 180), C = d(m.B, 180);
      h.push({ name: "lock_user_input", args: { reason: "Demonstrating 180° Half-Turn Rotation" } }), h.push({ name: "highlight_point", args: { x: x[0], y: x[1], label: `C'(${x[0]}, ${x[1]})`, durationMs: 4e3 } }), h.push({ name: "draw_ghost_preview", args: { vertices: [T, C, x], label: "180° Target" } }), h.push({ name: "highlight_control", args: { controlId: "slider-angle", durationMs: 2500 } }), h.push({ name: "set_control_value", args: { controlId: "slider-angle", targetValue: 180, durationMs: 1600 } }), h.push({ name: "unlock_user_input", args: {} }), u = `A $180^\\circ$ rotation negates both coordinates:
$$(x, y) \\mapsto (-x, -y)$$
Point $C(${m.C[0]}, ${m.C[1]})$ ends up at $C'(${x[0]}, ${x[1]})$. Notice the shape is completely inverted through the origin!`;
    } else if (n.includes("270") || n.includes("-90") || n.includes("three-quarter")) {
      const x = d(m.C, 270), T = d(m.A, 270), C = d(m.B, 270);
      h.push({ name: "lock_user_input", args: { reason: "Demonstrating 270° Rotation" } }), h.push({ name: "highlight_point", args: { x: x[0], y: x[1], label: `C'(${x[0]}, ${x[1]})`, durationMs: 4e3 } }), h.push({ name: "draw_ghost_preview", args: { vertices: [T, C, x], label: "270° Target" } }), h.push({ name: "highlight_control", args: { controlId: "slider-angle", durationMs: 2500 } }), h.push({ name: "set_control_value", args: { controlId: "slider-angle", targetValue: 270, durationMs: 1600 } }), h.push({ name: "unlock_user_input", args: {} }), u = `Rotating $270^\\circ$ counter-clockwise (or $90^\\circ$ clockwise) maps coordinates according to:
$$\\begin{pmatrix} x' \\\\ y' \\end{pmatrix} = \\begin{pmatrix} 0 & 1 \\\\ -1 & 0 \\end{pmatrix} \\begin{pmatrix} x \\\\ y \\end{pmatrix} = \\begin{pmatrix} y \\\\ -x \\end{pmatrix}$$
Point $C(${m.C[0]}, ${m.C[1]})$ rotates to $C'(${x[0]}, ${x[1]}). I have updated the slider to $270^\\circ$!`;
    } else if (n.includes("where") || n.includes("point") || n.includes("destination")) {
      const y = (r == null ? void 0 : r.currentAngleDeg) ?? 0, x = y === 0 ? 90 : (y + 90) % 360, T = d(m.C, x);
      h.push({ name: "lock_user_input", args: { reason: `Locating destination of C(${m.C[0]}, ${m.C[1]})` } }), h.push({ name: "highlight_point", args: { x: m.C[0], y: m.C[1], label: `Start C(${m.C[0]}, ${m.C[1]})`, durationMs: 2e3 } }), h.push({ name: "highlight_point", args: { x: T[0], y: T[1], label: `Target C'(${T[0]}, ${T[1]})`, durationMs: 4e3 } }), h.push({ name: "highlight_control", args: { controlId: "slider-angle", durationMs: 2e3 } }), h.push({ name: "unlock_user_input", args: {} }), u = `If we rotate point $C(${m.C[0]}, ${m.C[1]})$ by $${x}^\\circ$ around the origin, it lands precisely at:
$$C' = (${T[0]}, ${T[1]})$$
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
class ro {
  constructor() {
    b(this, "id", "gemini-official");
    b(this, "displayName", "⚡ Google Gemini (Official API)");
    b(this, "description", "Official Google AI Studio API key with native Gemini 1.5/2.0 Flash Function Calling");
  }
  async generate(e, t, r, a) {
    var P, A, $, D;
    const s = performance.now(), n = (P = a.apiKey) == null ? void 0 : P.trim();
    if (!n)
      throw new Error("Official Gemini API key is missing. Please enter your API key in AI Settings.");
    const h = `https://generativelanguage.googleapis.com/v1beta/models/${((A = a.modelName) == null ? void 0 : A.trim()) || "gemini-1.5-flash"}:generateContent?key=${n}`, u = pr(
      a.systemPrompt,
      a.customInstructions,
      r,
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
            functionDeclarations: u0
          }
        ]
      })
    }), w = Math.round(performance.now() - s);
    if (!v.ok) {
      const N = await v.text();
      throw new Error(`Gemini API error (${v.status}): ${N}`);
    }
    const y = await v.json(), x = ($ = y.candidates) == null ? void 0 : $[0], T = ((D = x == null ? void 0 : x.content) == null ? void 0 : D.parts) || [];
    let C = "";
    const z = [];
    for (const N of T)
      N.text && (C += N.text), N.functionCall && z.push({
        name: N.functionCall.name,
        args: N.functionCall.args || {}
      });
    return {
      text: C,
      toolCalls: z,
      providerId: this.id,
      latencyMs: w,
      usage: y.usageMetadata ? {
        promptTokens: y.usageMetadata.promptTokenCount,
        completionTokens: y.usageMetadata.candidatesTokenCount,
        totalTokens: y.usageMetadata.totalTokenCount
      } : void 0
    };
  }
  async testConnection(e) {
    var n, l;
    const t = performance.now(), r = (n = e.apiKey) == null ? void 0 : n.trim();
    if (!r)
      return { success: !1, latencyMs: 0, message: "API key is empty." };
    const a = ((l = e.modelName) == null ? void 0 : l.trim()) || "gemini-1.5-flash", s = `https://generativelanguage.googleapis.com/v1beta/models/${a}:generateContent?key=${r}`;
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
class io {
  constructor() {
    b(this, "id", "gemini-proxy");
    b(this, "displayName", "🔄 Gemini Reverse Proxy (HanaokaYuzu / Local Web Proxy)");
    b(this, "description", "Free testing via HanaokaYuzu/Gemini-API or local Python FastAPI reverse proxy server");
  }
  async generate(e, t, r, a) {
    var P, A, $, D, N, F, H, Q, U, Z, W, le, ce;
    const s = performance.now(), n = (((P = a.baseUrl) == null ? void 0 : P.trim()) || "http://localhost:5000").replace(/\/+$/, ""), l = ((A = a.modelName) == null ? void 0 : A.trim()) || "gemini-2.0-flash", h = pr(
      a.systemPrompt,
      a.customInstructions,
      r,
      !0
      // Include JSON markdown action format for web wrappers
    ), u = {
      "Content-Type": "application/json",
      ...a.customHeaders || {}
    };
    ($ = a.cookies) != null && $.trim() && (u.Cookie = a.cookies.trim(), u["X-Gemini-Cookies"] = a.cookies.trim()), (D = a.apiKey) != null && D.trim() && (u.Authorization = `Bearer ${a.apiKey.trim()}`);
    const m = {
      model: l,
      messages: [
        { role: "system", content: h },
        ...t.slice(-6).map((j) => ({
          role: j.role === "model" ? "assistant" : j.role,
          content: j.content
        })),
        { role: "user", content: e }
      ],
      tools: ha(u0),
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
        const X = await fetch(j, {
          method: "POST",
          headers: u,
          body: JSON.stringify(m)
        });
        if (X.ok) {
          f = await X.json();
          break;
        } else if (X.status !== 404) {
          const Y = await X.text();
          throw new Error(`Proxy error (${X.status}): ${Y}`);
        }
      } catch (X) {
        if (v = X, X.message && !X.message.includes("Failed to fetch") && !X.message.includes("404"))
          throw X;
      }
    if (!f)
      throw new Error(
        `Unable to reach Gemini Proxy at ${n}. Tried: ${d.join(", ")}. Ensure your HanaokaYuzu proxy server is running (e.g. python scripts/gemini_web_proxy.py). ${v ? `Error: ${v.message}` : ""}`
      );
    const w = Math.round(performance.now() - s);
    let y = "";
    const x = [], T = (N = f.choices) == null ? void 0 : N[0];
    if (T) {
      const j = T.message || {};
      if (y = j.content || "", Array.isArray(j.tool_calls))
        for (const X of j.tool_calls)
          try {
            const Y = typeof ((F = X.function) == null ? void 0 : F.arguments) == "string" ? JSON.parse(X.function.arguments) : ((H = X.function) == null ? void 0 : H.arguments) || {};
            x.push({ name: X.function.name, args: Y });
          } catch {
          }
    } else if ((f.text || f.response || f.content) && (y = f.text || f.response || f.content || "", Array.isArray(f.actions)))
      for (const j of f.actions)
        (j.tool || j.name) && x.push({ name: j.tool || j.name, args: j.args || j.parameters || {} });
    const { cleanText: C, toolCalls: z } = ca(y);
    if (x.push(...z), x.length === 0) {
      const j = e.toLowerCase(), X = e.match(/\(?\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*\)?/);
      if (j.includes("vector") || j.includes("arrow")) {
        const Y = X ? parseFloat(X[1]) : ((Z = (U = (Q = r == null ? void 0 : r.shapes) == null ? void 0 : Q.triangle) == null ? void 0 : U.C) == null ? void 0 : Z[0]) ?? 2, ue = X ? parseFloat(X[2]) : ((ce = (le = (W = r == null ? void 0 : r.shapes) == null ? void 0 : W.triangle) == null ? void 0 : le.C) == null ? void 0 : ce[1]) ?? 4;
        x.push({ name: "lock_user_input", args: { reason: "Demonstrating 2D Vector & Components" } }), x.push({ name: "clear_highlights", args: {} }), x.push({
          name: "draw_vector",
          args: {
            startX: 0,
            startY: 0,
            endX: Y,
            endY: ue,
            label: `\\vec{v} = (${Y}, ${ue})`,
            showComponents: !0,
            durationMs: 7e3
          }
        }), x.push({ name: "highlight_point", args: { x: Y, y: ue, label: `Point (${Y}, ${ue})`, durationMs: 6e3 } }), x.push({ name: "unlock_user_input", args: {} });
      } else if (X && (j.includes("where") || j.includes("locate") || j.includes("find") || j.includes("show") || j.includes("point"))) {
        const Y = parseFloat(X[1]), ue = parseFloat(X[2]);
        x.push({ name: "locate_coordinate", args: { x: Y, y: ue, label: `(${Y}, ${ue})`, durationMs: 5e3 } });
      }
    }
    return {
      text: C || y,
      toolCalls: x,
      providerId: this.id,
      latencyMs: w
    };
  }
  async testConnection(e) {
    var a, s, n;
    const t = performance.now(), r = (((a = e.baseUrl) == null ? void 0 : a.trim()) || "http://localhost:5000").replace(/\/+$/, "");
    try {
      let l = !1;
      try {
        (await fetch(`${r}/health`, { method: "GET" })).ok && (l = !0);
      } catch {
      }
      if (!l)
        try {
          (await fetch(r, { method: "GET" })).ok && (l = !0);
        } catch {
        }
      const h = {
        "Content-Type": "application/json",
        ...e.customHeaders || {}
      };
      (s = e.cookies) != null && s.trim() && (h.Cookie = e.cookies.trim(), h["X-Gemini-Cookies"] = e.cookies.trim()), (n = e.apiKey) != null && n.trim() && (h.Authorization = `Bearer ${e.apiKey.trim()}`);
      const u = await fetch(`${r}/v1/chat/completions`, {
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
          message: `Connected to Gemini Proxy at ${r}!`,
          modelUsed: e.modelName || "gemini-2.0-flash"
        };
      if (l)
        return {
          success: !0,
          latencyMs: m,
          message: `Proxy server is online at ${r} (Health check OK).`
        };
      const f = await u.text();
      return {
        success: !1,
        latencyMs: m,
        message: `Proxy at ${r} returned HTTP ${u.status}: ${f.slice(0, 120)}`
      };
    } catch (l) {
      return {
        success: !1,
        latencyMs: Math.round(performance.now() - t),
        message: `Could not connect to proxy at ${r}: ${l.message}`
      };
    }
  }
}
class ao {
  constructor() {
    b(this, "id", "openai-compatible");
    b(this, "displayName", "🦙 OpenAI-Compatible (Ollama / LM Studio / Groq / DeepSeek)");
    b(this, "description", "Connects to any OpenAI-compatible endpoint (Local Ollama, LM Studio, or cloud providers)");
  }
  async generate(e, t, r, a) {
    var $, D, N, F, H, Q;
    const s = performance.now(), n = ((($ = a.baseUrl) == null ? void 0 : $.trim()) || "http://localhost:11434").replace(/\/+$/, ""), l = ((D = a.modelName) == null ? void 0 : D.trim()) || "llama3.2", h = pr(
      a.systemPrompt,
      a.customInstructions,
      r,
      !0
      // also include action format instructions for local models
    ), u = {
      "Content-Type": "application/json",
      ...a.customHeaders || {}
    };
    (N = a.apiKey) != null && N.trim() && (u.Authorization = `Bearer ${a.apiKey.trim()}`);
    const m = [
      { role: "system", content: h },
      ...t.slice(-6).map((U) => ({
        role: U.role === "model" ? "assistant" : U.role,
        content: U.content
      })),
      { role: "user", content: e }
    ], f = n.endsWith("/v1") ? `${n}/chat/completions` : `${n}/v1/chat/completions`, d = {
      model: l,
      messages: m,
      temperature: 0.2
    };
    try {
      d.tools = ha(u0);
    } catch {
    }
    const v = await fetch(f, {
      method: "POST",
      headers: u,
      body: JSON.stringify(d)
    }), w = Math.round(performance.now() - s);
    if (!v.ok) {
      const U = await v.text();
      throw new Error(`OpenAI-compatible server error (${v.status}): ${U}`);
    }
    const y = await v.json(), x = (F = y.choices) == null ? void 0 : F[0], T = (x == null ? void 0 : x.message) || {};
    let C = T.content || "";
    const z = [];
    if (Array.isArray(T.tool_calls))
      for (const U of T.tool_calls)
        try {
          const Z = typeof ((H = U.function) == null ? void 0 : H.arguments) == "string" ? JSON.parse(U.function.arguments) : ((Q = U.function) == null ? void 0 : Q.arguments) || {};
          z.push({ name: U.function.name, args: Z });
        } catch {
        }
    const { cleanText: P, toolCalls: A } = ca(C);
    return z.push(...A), {
      text: P || C,
      toolCalls: z,
      providerId: this.id,
      latencyMs: w,
      usage: y.usage ? {
        promptTokens: y.usage.prompt_tokens,
        completionTokens: y.usage.completion_tokens,
        totalTokens: y.usage.total_tokens
      } : void 0
    };
  }
  async testConnection(e) {
    var l, h, u;
    const t = performance.now(), r = (((l = e.baseUrl) == null ? void 0 : l.trim()) || "http://localhost:11434").replace(/\/+$/, ""), a = ((h = e.modelName) == null ? void 0 : h.trim()) || "llama3.2", s = r.endsWith("/v1") ? `${r}/chat/completions` : `${r}/v1/chat/completions`, n = {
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
          message: `Connected to ${r} (${a})!`,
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
const di = "learnit_ai_provider_config";
class so {
  constructor(e) {
    b(this, "providers", /* @__PURE__ */ new Map());
    b(this, "config");
    b(this, "rateLimiter");
    b(this, "history", []);
    this.registerProvider(new to()), this.registerProvider(new ro()), this.registerProvider(new io()), this.registerProvider(new ao());
    const t = this.loadPersistedConfig();
    this.config = {
      providerId: "gemini-proxy",
      baseUrl: "http://localhost:5000",
      apiKey: "",
      cookies: "__Secure-1PSID=g.a000CQkgzDvmPz0aw0zFpmK0I2LQK_fGrFo7HH-UmaaY1Z5Tqr7cRLvwSFmqfR_u_UAnfAePIAACgYKAcESARMSFQHGX2Mi6KQGaIidTidXTVV7CzGdQxoVAUF8yKpB3E9VwGF5SFeXWD9n4lVK0076; __Secure-1PSIDTS=sidts-CjYBXMw41c_ln6cyId_YD_fKHAP7fneviY_GbBje-Zy00NrJtlSySlh8KHOoPompWWt6KRjxkZgQAA",
      modelName: "gemini-2.0-flash",
      systemPrompt: ua,
      customInstructions: "",
      rateLimit: {
        maxRequestsPerMinute: 15,
        minCooldownMs: 1500,
        enabled: !0
      },
      ...t,
      ...e
    }, this.rateLimiter = new Qn(this.config.rateLimit);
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
    const r = this.getActiveProvider(), a = this.rateLimiter.checkLimit();
    if (!a.allowed)
      throw new Error(a.reason || "Rate limit exceeded. Please wait a moment.");
    this.rateLimiter.recordRequest();
    try {
      const s = await r.generate(
        e,
        this.history,
        t,
        this.config
      ), n = s.text.toLowerCase().trim();
      if ((n.includes("encountered an error doing what you asked") || n.includes("having a hard time fulfilling your request") || n.includes("sorry, something went wrong")) && r.id !== "offline")
        throw new Error("Gemini Web API returned a temporary service error");
      return this.history.push({ role: "user", content: e }), this.history.push({ role: "model", content: s.text }), this.history.length > 10 && (this.history = this.history.slice(-10)), s;
    } catch (s) {
      if (r.id !== "offline") {
        console.warn(`[AIProviderManager] ${r.displayName} failed: ${s.message}. Falling back to Offline Planner.`);
        const l = await this.providers.get("offline").generate(e, this.history, t, this.config);
        return l.text = `*(⚠️ ${r.displayName} error: ${s.message}. Executed via Offline Planner)*

` + l.text, l;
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
        localStorage.setItem(di, JSON.stringify(this.config));
      } catch (e) {
        console.warn("Failed to save AI config to localStorage:", e);
      }
  }
  loadPersistedConfig() {
    if (typeof localStorage < "u")
      try {
        const e = localStorage.getItem(di);
        if (e)
          return JSON.parse(e);
      } catch (e) {
        console.warn("Failed to load AI config from localStorage:", e);
      }
    return {};
  }
}
class fo {
  constructor(e) {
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
    this.options = e, this.scene = e.scene, this.coordinatePlane = e.coordinatePlane, this.apiKey = e.apiKey ?? (typeof localStorage < "u" && localStorage.getItem("learnit_gemini_api_key") || ""), this.modelName = e.modelName ?? "gemini-1.5-flash", this.providerManager = e.providerManager ?? new so({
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
  highlightPoint(e, t, r, a = 3500) {
    var m;
    const [s, n] = this.coordinatePlane.coordsToPoint(e, t), l = new J(`Beacon_${e}_${t}_${Date.now()}`);
    l.transform.setPosition(s, n), l.addPrimitive(
      new Re({
        radius: 6,
        fill: "#38bdf8",
        stroke: "#ffffff",
        strokeWidth: 2
      })
    ), l.addPrimitive(
      new Re({
        radius: 18,
        fill: "rgba(56, 189, 248, 0.25)",
        stroke: "#38bdf8",
        strokeWidth: 2
      })
    ), this.highlightLayer.addChild(l);
    let h = null;
    r && (h = this.scene.latex(r, {
      fontSize: 13,
      color: "#38bdf8",
      background: "rgba(15, 23, 42, 0.95)",
      border: "1px solid #38bdf8",
      padding: 5,
      borderRadius: 6
    }).at(s, n - 28), (m = h == null ? void 0 : h.entity) != null && m.id && this.activeLatexIds.add(h.entity.id));
    const u = window.setTimeout(() => {
      var d;
      const f = this.highlightLayer.children.indexOf(l);
      f !== -1 && this.highlightLayer.children.splice(f, 1), (d = h == null ? void 0 : h.entity) != null && d.id && (this.scene.removeLatex(h.entity.id), this.activeLatexIds.delete(h.entity.id));
    }, a);
    this.activeBeaconTimers.push(u);
  }
  /**
   * Locates any coordinate (x, y) on the grid.
   * If non-integer (decimal), highlights surrounding integer lattice dots and renders bounding guide box.
   */
  locateCoordinate(e, t, r, a = 4500) {
    const s = !Number.isInteger(e), n = !Number.isInteger(t);
    if (s || n) {
      const h = Math.floor(e), u = Math.ceil(e), m = Math.floor(t), f = Math.ceil(t);
      if ([
        [h, m],
        [u, m],
        [h, f],
        [u, f]
      ].filter(
        (w, y, x) => y === x.findIndex((T) => T[0] === w[0] && T[1] === w[1])
      ).forEach(([w, y]) => {
        this.highlightPoint(w, y, `(${w}, ${y})`, a);
      }), this.options.onDrawGhostPreview) {
        const w = m === f ? [[h, m - 0.4], [u, m - 0.4], [u, m + 0.4], [h, m + 0.4]] : [[h, m], [u, m], [u, f], [h, f]];
        this.options.onDrawGhostPreview(w, `Lattice Cell [${h}..${u}]`);
      }
    }
    const l = r || `(${e}, ${t})`;
    this.highlightPoint(e, t, l, a);
  }
  /**
   * Highlights a UI control on the screen with a pulsing neon border.
   */
  highlightControl(e, t = 2500) {
    if (this.options.onHighlightControl) {
      this.options.onHighlightControl(e, t);
      return;
    }
    const r = document.getElementById(e);
    r && (r.classList.add("ai-spotlight-highlight"), window.setTimeout(() => {
      r.classList.remove("ai-spotlight-highlight");
    }, t));
  }
  /**
   * Programmatically moves a UI slider with smooth tweening.
   */
  async setControlValue(e, t, r = 1200) {
    if (this.options.onSetControlValue) {
      await this.options.onSetControlValue(e, t, r);
      return;
    }
    const a = document.getElementById(e);
    if (!a) return;
    const s = parseFloat(a.value) || 0, n = performance.now();
    return new Promise((l) => {
      const h = (u) => {
        const m = Math.min(1, (u - n) / r), f = 1 - Math.pow(1 - m, 3), d = s + (t - s) * f;
        a.value = d.toFixed(2), a.dispatchEvent(new Event("input", { bubbles: !0 })), m < 1 ? requestAnimationFrame(h) : l();
      };
      requestAnimationFrame(h);
    });
  }
  /**
   * Draws a 2D vector arrow from (startX, startY) to (endX, endY) with arrowhead,
   * component projection legs (dx, dy), and a floating KaTeX magnitude/angle badge.
   */
  drawVector(e, t, r = 0, a = 0, s, n = "#38bdf8", l = !0, h = 6e3) {
    var U;
    this.options.onDrawVector && this.options.onDrawVector(r, a, e, t, s, n, l, h);
    const [u, m] = this.coordinatePlane.coordsToPoint(r, a), [f, d] = this.coordinatePlane.coordsToPoint(e, t), v = new J(`Vector_${Date.now()}`), w = new pt({
      start: [u, m],
      end: [f, d],
      color: n,
      width: 3.5,
      headLength: 16
    });
    v.addPrimitive(w);
    const y = new Re({
      radius: 4.5,
      fill: n,
      stroke: "#ffffff",
      strokeWidth: 1.5
    }), x = new J("Tail");
    x.transform.setPosition(u, m), x.addPrimitive(y), v.addChild(x);
    const T = new Re({
      radius: 7,
      fill: "rgba(56, 189, 248, 0.4)",
      stroke: n,
      strokeWidth: 2
    }), C = new J("Tip");
    C.transform.setPosition(f, d), C.addPrimitive(T), v.addChild(C), l && (r !== e || a !== t) && (v.addPrimitive(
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
    const z = Math.round((e - r) * 100) / 100, P = Math.round((t - a) * 100) / 100, A = Math.round(Math.hypot(z, P) * 100) / 100;
    let $ = Math.round(Math.atan2(P, z) * (180 / Math.PI));
    $ < 0 && ($ += 360);
    const D = s ?? `\\vec{v} = \\begin{pmatrix} ${z} \\\\ ${P} \\end{pmatrix},\\; |\\vec{v}| \\approx ${A},\\; \\theta = ${$}^\\circ`, N = (u + f) / 2, F = (m + d) / 2, H = this.scene.latex(D, {
      fontSize: 13,
      color: n,
      background: "rgba(15, 23, 42, 0.95)",
      border: `1px solid ${n}`,
      padding: 6,
      borderRadius: 6
    }).at(N, F - 32);
    (U = H == null ? void 0 : H.entity) != null && U.id && this.activeLatexIds.add(H.entity.id);
    const Q = window.setTimeout(() => {
      var W;
      const Z = this.highlightLayer.children.indexOf(v);
      Z !== -1 && this.highlightLayer.children.splice(Z, 1), (W = H == null ? void 0 : H.entity) != null && W.id && (this.scene.removeLatex(H.entity.id), this.activeLatexIds.delete(H.entity.id));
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
      await new Promise((r) => setTimeout(r, 120));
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
    const r = e.toLowerCase().trim(), a = [];
    let s = "";
    const n = ((u = t == null ? void 0 : t.shapes) == null ? void 0 : u.triangle) ?? { A: [1, 1], B: [4, 1], C: [2, 4] }, l = (t == null ? void 0 : t.rotationCenter) ?? [0, 0], h = (m, f) => {
      const d = f * Math.PI / 180, v = Math.cos(d), w = Math.sin(d), y = m[0] - l[0], x = m[1] - l[1], T = y * v - x * w, C = y * w + x * v;
      return [Math.round((l[0] + T) * 100) / 100, Math.round((l[1] + C) * 100) / 100];
    };
    if (r.includes("90") || r.includes("perpendicular") || r.includes("right angle")) {
      const f = h(n.C, 90), d = h(n.A, 90), v = h(n.B, 90);
      a.push({ name: "lock_user_input", args: { reason: "Demonstrating 90° Counter-Clockwise Rotation" } }), a.push({ name: "highlight_point", args: { x: f[0], y: f[1], label: `C'(${f[0]}, ${f[1]})`, durationMs: 4e3 } }), a.push({ name: "draw_ghost_preview", args: { vertices: [d, v, f], label: "90° Target" } }), a.push({ name: "highlight_control", args: { controlId: "slider-angle", durationMs: 2500 } }), a.push({ name: "set_control_value", args: { controlId: "slider-angle", targetValue: 90, durationMs: 1500 } }), a.push({ name: "unlock_user_input", args: {} }), s = `When rotating $90^\\circ$ counter-clockwise around $(0,0)$, every coordinate $(x, y)$ transforms according to:
$$\\begin{pmatrix} x' \\\\ y' \\end{pmatrix} = \\begin{pmatrix} 0 & -1 \\\\ 1 & 0 \\end{pmatrix} \\begin{pmatrix} x \\\\ y \\end{pmatrix} = \\begin{pmatrix} -y \\\\ x \\end{pmatrix}$$

Watch how point $C(${n.C[0]}, ${n.C[1]})$ rotates to $C'(${f[0]}, ${f[1]})$! I've highlighted the target point and animated the rotation slider for you.`;
    } else if (r.includes("180") || r.includes("half turn") || r.includes("opposite")) {
      const f = h(n.C, 180), d = h(n.A, 180), v = h(n.B, 180);
      a.push({ name: "lock_user_input", args: { reason: "Demonstrating 180° Half-Turn Rotation" } }), a.push({ name: "highlight_point", args: { x: f[0], y: f[1], label: `C'(${f[0]}, ${f[1]})`, durationMs: 4e3 } }), a.push({ name: "draw_ghost_preview", args: { vertices: [d, v, f], label: "180° Target" } }), a.push({ name: "highlight_control", args: { controlId: "slider-angle", durationMs: 2500 } }), a.push({ name: "set_control_value", args: { controlId: "slider-angle", targetValue: 180, durationMs: 1600 } }), a.push({ name: "unlock_user_input", args: {} }), s = `A $180^\\circ$ rotation negates both coordinates:
$$(x, y) \\mapsto (-x, -y)$$
Point $C(${n.C[0]}, ${n.C[1]})$ ends up at $C'(${f[0]}, ${f[1]})$. Notice the shape is completely inverted through the origin!`;
    } else if (r.includes("where") || r.includes("point") || r.includes("destination")) {
      const m = (t == null ? void 0 : t.currentAngleDeg) ?? 0, f = m === 0 ? 90 : (m + 90) % 360, d = h(n.C, f);
      a.push({ name: "lock_user_input", args: { reason: `Locating destination of C(${n.C[0]}, ${n.C[1]})` } }), a.push({ name: "highlight_point", args: { x: n.C[0], y: n.C[1], label: `Start C(${n.C[0]}, ${n.C[1]})`, durationMs: 2e3 } }), a.push({ name: "highlight_point", args: { x: d[0], y: d[1], label: `Target C'(${d[0]}, ${d[1]})`, durationMs: 4e3 } }), a.push({ name: "highlight_control", args: { controlId: "slider-angle", durationMs: 2e3 } }), a.push({ name: "unlock_user_input", args: {} }), s = `If we rotate point $C(${n.C[0]}, ${n.C[1]})$ by $${f}^\\circ$ around the origin, it lands precisely at:
$$C' = (${d[0]}, ${d[1]})$$
I have highlighted the destination coordinate with a pulsing beacon on the grid!`;
    } else r.includes("slider") || r.includes("control") || r.includes("how") ? (a.push({ name: "lock_user_input", args: { reason: "Demonstrating UI Controls" } }), a.push({ name: "highlight_control", args: { controlId: "slider-angle", durationMs: 3e3 } }), a.push({ name: "unlock_user_input", args: {} }), s = "You can control the rotation using the **Rotation Angle Slider** on the right! I have highlighted it with a pulsing neon ring. You can also click on any dot on the grid to place or select new vertices.") : r.includes("reset") || r.includes("0") || r.includes("start") ? (a.push({ name: "lock_user_input", args: { reason: "Resetting Scene" } }), a.push({ name: "clear_highlights", args: {} }), a.push({ name: "set_control_value", args: { controlId: "slider-angle", targetValue: 0, durationMs: 1e3 } }), a.push({ name: "unlock_user_input", args: {} }), s = "I have reset the angle slider to $0^\\circ$ and cleared all active highlights. The triangle is back in its original position.") : (a.push({ name: "lock_user_input", args: { reason: "Pedagogical Assistant Overview" } }), a.push({ name: "highlight_control", args: { controlId: "slider-angle", durationMs: 2500 } }), a.push({ name: "highlight_point", args: { x: n.C[0], y: n.C[1], label: "Vertex C", durationMs: 3e3 } }), a.push({ name: "unlock_user_input", args: {} }), s = `I am your **AI Math Co-Pilot**! I have full control over this visual scene:
- Ask me to **"rotate by 90 degrees"** or **"rotate by 180 degrees"**.
- Ask me **"where will point (2, 4) rotate to?"**.
- Ask me to **"highlight the slider"** or **"reset"**.
- Or click the **🔑 API Key** button to connect your Gemini API key for open-ended questions!`);
    return { text: s, toolCalls: a };
  }
}
class no {
  constructor(e, t, r = {}) {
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
    const a = typeof e == "string" ? document.querySelector(e) : e;
    if (!a)
      throw new Error(`[CourseRunner] Target container not found: ${e}`);
    this.container = a, this.options = {
      layout: "split",
      showNavigation: !0,
      showControls: !0,
      enableKeyboard: !0,
      ...r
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
    const e = this.course.theme || {}, t = e.accentColor || "#38bdf8", r = e.background || "#080c14", a = e.surfaceColor || "rgba(15, 23, 42, 0.95)", s = e.textColor || "#f1f5f9", n = e.borderColor || "#1e293b", l = document.createElement("div");
    l.className = "learnit-course-root", l.style.cssText = `
      display: flex;
      flex-direction: column;
      width: 100%;
      height: 100%;
      min-height: 480px;
      background: ${r};
      color: ${s};
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      overflow: hidden;
      position: relative;
      box-sizing: border-box;
    `, this.rootEl = l;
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
    `, this.progressDotsContainer = h.querySelector(".learnit-progress-dots"), this.options.showHeader !== !1 && l.appendChild(h);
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
    `, v.appendChild(this.contentEl), this.controlsContainerEl = document.createElement("div"), this.controlsContainerEl.className = "learnit-lesson-controls", this.controlsContainerEl.style.cssText = "display: flex; flex-direction: column; gap: 12px;", v.appendChild(this.controlsContainerEl), this.checkpointContainerEl = document.createElement("div"), this.checkpointContainerEl.className = "learnit-lesson-checkpoint", v.appendChild(this.checkpointContainerEl), this.lessonPanelEl = v, m.appendChild(v), l.appendChild(m), this.options.showNavigation !== !1) {
      const w = document.createElement("div");
      w.className = "learnit-course-footer", w.style.cssText = `
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 10px 18px;
        background: ${a};
        border-top: 1px solid ${n};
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
      `, this.btnPrev = w.querySelector(".learnit-btn-prev"), this.btnNext = w.querySelector(".learnit-btn-next"), this.stepIndicatorEl = w.querySelector(".learnit-step-indicator"), this.btnPrev.addEventListener("click", () => this.previousStep()), this.btnNext.addEventListener("click", () => this.nextStep()), l.appendChild(w);
    }
    this.container.appendChild(l);
  }
  async goToStep(e) {
    if (!this.course.steps || this.course.steps.length === 0) return;
    const t = Math.max(0, Math.min(this.course.steps.length - 1, e));
    this.currentStepIndex = t;
    const r = this.course.steps[t];
    if (this.options.onStepChange && this.options.onStepChange(t, r), this.progressDotsContainer && (this.progressDotsContainer.innerHTML = "", this.course.steps.forEach((a, s) => {
      var u, m;
      const n = document.createElement("div"), l = s === t, h = s < t || this.checkpointSolved[a.id];
      n.style.cssText = `
          width: ${l ? "22px" : "8px"};
          height: 8px;
          border-radius: 4px;
          background: ${l ? ((u = this.course.theme) == null ? void 0 : u.accentColor) || "#38bdf8" : h ? "#10b981" : "#334155"};
          cursor: pointer;
          transition: all 0.25s ease;
        `, n.title = `Go to Step ${s + 1}: ${a.title}`, n.addEventListener("click", () => this.goToStep(s)), (m = this.progressDotsContainer) == null || m.appendChild(n);
    })), this.btnPrev && this.btnNext && this.stepIndicatorEl) {
      this.btnPrev.disabled = t === 0, this.btnPrev.style.opacity = t === 0 ? "0.4" : "1", this.btnPrev.style.cursor = t === 0 ? "not-allowed" : "pointer";
      const a = t === this.course.steps.length - 1;
      this.btnNext.textContent = a ? "Complete Course 🎉" : "Next Step →", this.stepIndicatorEl.textContent = `Step ${t + 1} of ${this.course.steps.length}`;
    }
    this.titleEl && (this.titleEl.textContent = r.title), this.contentEl && (this.contentEl.innerHTML = this.renderMarkdownAndMath(r.content)), await this.updateSceneForStep(r), this.renderControls(r.controls || []), this.renderCheckpoint(r), this.syncDynamicSceneControls(), typeof r.setupVisual == "function" && this.engine && r.setupVisual({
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
    let r = null;
    if (typeof t == "string") {
      if (t !== this.currentSceneUrl)
        try {
          r = await (await fetch(t)).json(), this.currentSceneUrl = t;
        } catch (s) {
          console.error("[CourseRunner] Failed loading step scene URL:", t, s);
          return;
        }
    } else
      r = t, this.currentSceneUrl = null;
    if (r)
      if (this.parsedScene = Lt.parse(r), this.engine)
        this.engine.scene = this.parsedScene.scene, this.engine.render();
      else {
        const s = new c0();
        this.engine = new mr({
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
    const r = document.createElement("div");
    r.style.cssText = "font-size:0.75rem; font-weight:700; text-transform:uppercase; color:#94a3b8;", r.textContent = "Interactive Controls", t.appendChild(r), e.forEach((s) => {
      const n = document.createElement("div");
      n.style.cssText = "display: flex; flex-direction: column; gap: 4px;";
      const l = this.controlValues[s.id] ?? s.value ?? s.min ?? 0;
      if (this.controlValues[s.id] = l, s.type === "slider") {
        const h = document.createElement("div");
        h.style.cssText = "display: flex; justify-content: space-between; font-size: 0.76rem; color: #cbd5e1; font-weight: 600;", h.innerHTML = `<span>${this.escapeHtml(s.label)}</span><span id="val_${s.id}" style="color:#38bdf8;">${l}${s.unit || ""}</span>`;
        const u = document.createElement("input");
        u.type = "range", u.min = String(s.min ?? 0), u.max = String(s.max ?? 100), u.step = String(s.step ?? 1), u.value = String(l), u.style.cssText = "width: 100%; accent-color: #38bdf8; cursor: pointer;", u.addEventListener("input", (m) => {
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
            const w = this.parsedScene.entityMap.get("rect_strip_right");
            w && w.primitives[0] && (w.primitives[0].stroke = "#34d399");
            const y = this.parsedScene.entityMap.get("rect_strip_top");
            y && y.primitives[0] && (y.primitives[0].stroke = "#f59e0b");
          }
          (m = this.engine) == null || m.render(), this.options.onControlChange && this.options.onControlChange(s.id, u);
        }), n.appendChild(h);
      }
      t.appendChild(n);
    }), this.controlsContainerEl.appendChild(t), this.syncDynamicSceneControls(), (a = this.engine) == null || a.render();
  }
  syncDynamicSceneControls(e, t) {
    var a, s, n, l, h, u, m, f, d;
    if (!this.parsedScene) return;
    const r = this.parsedScene.entityMap;
    if (r.has("rect_base")) {
      const v = Number(this.controlValues.slider_u ?? 240), w = Number(this.controlValues.slider_v ?? 180), y = Number(this.controlValues.slider_delta_u ?? 40), x = Number(this.controlValues.slider_delta_v ?? 30), T = 180, C = 210, z = r.get("rect_base");
      z && z.primitives[0] && (z.primitives[0].width = v, z.primitives[0].height = w, z.transform.markDirty());
      const P = r.get("rect_base_label");
      P && (P.transform.setPosition(T + v / 2, C + w / 2), P.transform.markDirty());
      const A = r.get("rect_strip_right");
      A && A.primitives[0] && (A.transform.setPosition(T + v, C), A.primitives[0].width = y, A.primitives[0].height = w, A.transform.markDirty());
      const $ = r.get("rect_strip_right_label");
      $ && ($.transform.setPosition(T + v + y / 2, C + w / 2), $.transform.markDirty());
      const D = r.get("rect_strip_top");
      D && D.primitives[0] && (D.transform.setPosition(T, C + w), D.primitives[0].width = v, D.primitives[0].height = x, D.transform.markDirty());
      const N = r.get("rect_strip_top_label");
      N && (N.transform.setPosition(T + v / 2, C + w + x / 2), N.transform.markDirty());
      const F = r.get("rect_corner");
      F && F.primitives[0] && (F.transform.setPosition(T + v, C + w), F.primitives[0].width = y, F.primitives[0].height = x, F.transform.markDirty());
      const H = r.get("rect_corner_label");
      H && (H.transform.setPosition(T + v + y / 2, C + w + x / 2), H.transform.markDirty());
      const Q = r.get("dim_u_arrow");
      if (Q && Q.primitives[0]) {
        const Y = Q.primitives[0];
        (a = Y.start) != null && a.set && Y.start.set(T, 505), (s = Y.end) != null && s.set && Y.end.set(T + v, 505);
      }
      const U = r.get("dim_u_label");
      U && (U.transform.setPosition(T + v / 2, 530), U.transform.markDirty(), U.primitives[0] && (U.primitives[0].text = `Width: u = ${Math.round(v)}px`));
      const Z = r.get("dim_du_arrow");
      if (Z && Z.primitives[0]) {
        const Y = Z.primitives[0];
        (n = Y.start) != null && n.set && Y.start.set(T + v, 505), (l = Y.end) != null && l.set && Y.end.set(T + v + y, 505);
      }
      const W = r.get("dim_du_label");
      W && (W.transform.setPosition(T + v + y / 2, 530), W.transform.markDirty(), W.primitives[0] && (W.primitives[0].text = `Δu = ${Math.round(y)}px`));
      const le = r.get("dim_v_arrow");
      if (le && le.primitives[0]) {
        const Y = le.primitives[0];
        (h = Y.start) != null && h.set && Y.start.set(145, C), (u = Y.end) != null && u.set && Y.end.set(145, C + w);
      }
      const ce = r.get("dim_v_label");
      ce && (ce.transform.setPosition(115, C + w / 2), ce.transform.markDirty(), ce.primitives[0] && (ce.primitives[0].text = `v = ${Math.round(w)}px`));
      const j = r.get("dim_dv_arrow");
      if (j && j.primitives[0]) {
        const Y = j.primitives[0];
        (m = Y.start) != null && m.set && Y.start.set(145, C + w), (f = Y.end) != null && f.set && Y.end.set(145, C + w + x);
      }
      const X = r.get("dim_dv_label");
      X && (X.transform.setPosition(115, C + w + x / 2), X.transform.markDirty(), X.primitives[0] && (X.primitives[0].text = `Δv = ${Math.round(x)}px`));
    }
    if (e) {
      const v = this.getCurrentStep(), w = (d = v == null ? void 0 : v.controls) == null ? void 0 : d.find((y) => y.id === e);
      if (w && w.targetEntityId) {
        const y = r.get(w.targetEntityId);
        if (y && w.targetProperty) {
          const x = w.targetProperty;
          x === "x" || x === "position.x" ? (y.transform.position.x = Number(t), y.transform.markDirty()) : x === "y" || x === "position.y" ? (y.transform.position.y = Number(t), y.transform.markDirty()) : x === "rotation" ? (y.transform.rotation = Number(t), y.transform.markDirty()) : x === "scale" ? (y.transform.scale.set(Number(t), Number(t)), y.transform.markDirty()) : x === "opacity" ? y.opacity = Number(t) : y.primitives.length > 0 && x in y.primitives[0] ? (y.primitives[0][x] = t, y.transform.markDirty()) : y[x] = t;
        }
      }
    }
  }
  renderCheckpoint(e) {
    if (!this.checkpointContainerEl) return;
    this.checkpointContainerEl.innerHTML = "";
    const t = e.checkpoint;
    if (!t) return;
    const r = this.checkpointSolved[e.id], a = document.createElement("div");
    a.style.cssText = `
      background: ${r ? "rgba(16, 185, 129, 0.12)" : "rgba(30, 41, 59, 0.6)"};
      border: 1px solid ${r ? "#10b981" : "rgba(56, 189, 248, 0.3)"};
      border-radius: 8px;
      padding: 12px 14px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    `, a.innerHTML = `
      <div style="display:flex; align-items:center; justify-content:space-between;">
        <span style="font-size:0.75rem; font-weight:700; text-transform:uppercase; color:${r ? "#34d399" : "#38bdf8"};">
          ${r ? "✅ Checkpoint Completed" : "🎯 Interactive Checkpoint"}
        </span>
        ${t.hint ? '<button class="learnit-btn-hint" style="background:none; border:none; color:#94a3b8; font-size:0.7rem; cursor:pointer; text-decoration:underline;">Need a Hint?</button>' : ""}
      </div>
      <div style="font-size:0.82rem; color:#e2e8f0; line-height:1.4;">${this.renderMarkdownAndMath(t.prompt)}</div>
      ${t.hint ? `<div class="learnit-hint-box" style="display:none; font-size:0.75rem; color:#fef08a; background:rgba(234,179,8,0.1); border:1px solid rgba(234,179,8,0.3); border-radius:4px; padding:6px 10px;">💡 <b>Hint:</b> ${this.renderMarkdownAndMath(t.hint)}</div>` : ""}
      <button class="learnit-btn-check" style="
        background: ${r ? "#10b981" : "#0284c7"};
        border: none;
        color: #ffffff;
        padding: 6px 12px;
        border-radius: 6px;
        font-size: 0.78rem;
        font-weight: 600;
        cursor: pointer;
        margin-top: 4px;
      ">${r ? "Check Again" : "Check My Solution"}</button>
      <div class="learnit-check-status" style="font-size:0.76rem; font-weight:600; display:none;"></div>
    `;
    const s = a.querySelector(".learnit-btn-hint"), n = a.querySelector(".learnit-hint-box");
    s && n && s.addEventListener("click", () => {
      const u = n.style.display === "none";
      n.style.display = u ? "block" : "none", s.textContent = u ? "Hide Hint" : "Need a Hint?";
    });
    const l = a.querySelector(".learnit-btn-check"), h = a.querySelector(".learnit-check-status");
    l.addEventListener("click", () => {
      let u = !0;
      if (typeof t.validate == "function")
        u = t.validate(this.controlValues, this.parsedScene);
      else if (typeof t.validate == "string")
        try {
          u = !!new Function("values", "state", `with(values) { return (${t.validate}); }`)(this.controlValues, this.parsedScene);
        } catch {
          u = !1;
        }
      h.style.display = "block", u ? (this.checkpointSolved[e.id] = !0, h.style.color = "#34d399", h.textContent = t.successMessage || "🎉 Correct! You mastered this concept. You can proceed to the next step.", l.style.background = "#10b981", l.textContent = "Verified ✓", this.options.onCheckpointComplete && this.options.onCheckpointComplete(e.id, !0)) : (h.style.color = "#f87171", h.textContent = "Not quite there yet. Try adjusting the parameters or check the hint!", this.options.onCheckpointComplete && this.options.onCheckpointComplete(e.id, !1));
    }), this.checkpointContainerEl.appendChild(a);
  }
  renderMarkdownAndMath(e) {
    if (!e) return "";
    let t = e.replace(/\$\$([\s\S]*?)\$\$/g, (r, a) => {
      try {
        return j0.renderToString(a.trim(), { displayMode: !0, throwOnError: !1 });
      } catch {
        return `<code>${a}</code>`;
      }
    });
    return t = t.replace(/\$([^\$\n]+?)\$/g, (r, a) => {
      try {
        return j0.renderToString(a.trim(), { displayMode: !1, throwOnError: !1 });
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
class oo {
  constructor() {
    b(this, "version", "0.1.0");
  }
  /**
   * Embeds an interactive visual simulation into any HTML container element or selector.
   */
  async embed(e, t) {
    const r = typeof e == "string" ? document.querySelector(e) : e;
    if (!r)
      throw new Error(`[LearnIt] Target container not found: ${e}`);
    r.innerHTML = "", r.style.position = r.style.position || "relative", r.style.overflow = "hidden";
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
    `, r.appendChild(a);
    let s;
    if (typeof t.scene == "string") {
      const f = await fetch(t.scene);
      if (!f.ok) throw new Error(`HTTP ${f.status} loading scene from ${t.scene}`);
      s = await f.json();
    } else
      s = t.scene;
    t.backgroundColor && (s.backgroundColor = t.backgroundColor), t.width && t.height && (s.dimensions = { width: t.width, height: t.height });
    const n = Lt.parse(s), l = t.renderer === "webgl" ? new Hn() : new c0(), h = new mr({
      canvas: a,
      scene: n.scene,
      renderer: l,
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
      for (let w = 0; w < v.length; w++) {
        const y = v[w], x = s.states[y], T = x && typeof x == "object" && x.name ? x.name : y, C = document.createElement("button");
        C.textContent = T, C.style.cssText = `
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
          d.forEach((z) => {
            z.classList.remove("active"), z.style.background = "transparent", z.style.borderColor = "transparent", z.style.color = "#94a3b8";
          }), C.classList.add("active"), C.style.background = "rgba(56, 189, 248, 0.18)", C.style.borderColor = "rgba(56, 189, 248, 0.35)", C.style.color = "#38bdf8", n.applyState(y), h.render();
        }), w === 0 && C.classList.add("active"), d.push(C), f.appendChild(C);
      }
      r.appendChild(f);
    }
    const u = /* @__PURE__ */ new Map(), m = {
      container: r,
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
          const w = v.primitives[0];
          "width" in w ? w.width = d : "radius" in w && (w.radius = d);
        }
        return n.scene.update(0), h.render(), !0;
      },
      render: () => {
        n.scene.update(0), h.render();
      },
      dispose: () => {
        h.dispose(), r.innerHTML = "";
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
  createCourse(e, t, r) {
    return new no(e, t, r);
  }
  /**
   * Fluent VisualScene constructor for programmatic scene building.
   */
  createVisual(e, t) {
    let r;
    if (typeof e == "string") {
      const a = document.querySelector(e);
      if (a instanceof HTMLCanvasElement)
        r = a;
      else if (a instanceof HTMLElement)
        r = document.createElement("canvas"), r.style.cssText = "width: 100%; height: 100%; display: block;", a.appendChild(r);
      else
        throw new Error(`[LearnIt] Element not found: ${e}`);
    } else e instanceof HTMLCanvasElement ? r = e : (r = document.createElement("canvas"), r.style.cssText = "width: 100%; height: 100%; display: block;", e.appendChild(r));
    return Jn(r, t);
  }
  /**
   * Parses a declarative SceneIR into an executable Scene.
   */
  parseScene(e) {
    return Lt.parse(e);
  }
  /**
   * Registers custom visual primitives into the engine.
   */
  registerCustomPrimitive(e, t, r) {
    ot.register(e, t, r);
  }
}
const fr = new oo();
typeof window < "u" && (window.LearnIt = fr);
const da = typeof HTMLElement < "u" ? HTMLElement : class {
};
class lo extends da {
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
  attributeChangedCallback(t, r, a) {
    r !== a && this.isConnected && this.render();
  }
  async render() {
    let r = this.getAttribute("src") || this.getAttribute("scene");
    const a = this.querySelector('script[type="application/json"]');
    if (a && a.textContent)
      try {
        r = JSON.parse(a.textContent.trim());
      } catch (h) {
        console.error("[<learnit-visual>] Error parsing inline JSON:", h);
      }
    if (!r) return;
    this.embedInstance && (this.embedInstance.dispose(), this.embedInstance = null), this.style.display = this.style.display || "block", this.style.position = this.style.position || "relative", this.style.minHeight = this.style.minHeight || "320px";
    const s = this.hasAttribute("controls"), n = this.getAttribute("renderer") || "canvas2d", l = this.getAttribute("background") || void 0;
    try {
      this.embedInstance = await fr.embed(this, {
        scene: r,
        controls: s,
        renderer: n,
        backgroundColor: l
      });
    } catch (h) {
      console.error("[<learnit-visual>] Failed to mount scene:", h);
    }
  }
}
class ho extends da {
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
  attributeChangedCallback(t, r, a) {
    r !== a && this.isConnected && this.render();
  }
  render() {
    const t = this.getAttribute("src");
    if (!t) return;
    this.runner && (this.runner.dispose(), this.runner = null), this.style.display = this.style.display || "block", this.style.position = this.style.position || "relative", this.style.minHeight = this.style.minHeight || "500px";
    const r = this.getAttribute("layout") || "split";
    this.runner = fr.createCourse(this, t, { layout: r });
  }
}
function co() {
  typeof customElements < "u" && (customElements.get("learnit-visual") || customElements.define("learnit-visual", lo), customElements.get("learnit-course") || customElements.define("learnit-course", ho));
}
co();
export {
  ze as AABB,
  so as AIProviderManager,
  pt as Arrow,
  mo as Camera3D,
  c0 as Canvas2DRenderer,
  Re as Circle,
  $0 as Colormap,
  he as Complex,
  qn as ComplexPlane,
  la as CoordinatePlane,
  no as CourseRunner,
  ua as DEFAULT_BASE_SYSTEM_PROMPT,
  z0 as Easing,
  mr as Engine,
  J as Entity,
  fe as FluentEntity,
  ro as GeminiOfficialProvider,
  io as GeminiProxyProvider,
  ui as LabRegistry,
  Bn as LatexOverlayManager,
  fr as LearnIt,
  ho as LearnItCourseElement,
  oo as LearnItSDK,
  lo as LearnItVisualElement,
  ge as Line,
  mt as Mat3,
  oa as MathTex,
  to as OfflinePedagogicalProvider,
  ao as OpenAICompatibleProvider,
  po as OrbitControls,
  Nn as Particles,
  pi as Polygon,
  lt as Primitive,
  ot as PrimitiveRegistry,
  Qn as RateLimiter,
  mi as Rectangle,
  u0 as SCENE_AI_TOOLS,
  K0 as Scene,
  fo as SceneAIController,
  Lt as SceneParser,
  qe as TextLabel,
  Kn as Timeline,
  Sa as Transform2D,
  gt as Tween,
  oe as Vec2,
  Zn as VisualScene,
  Hn as WebGLRenderer,
  pr as buildSystemPrompt,
  Jn as createVisualScene,
  jn as customAnimation,
  ca as extractToolCallsFromText,
  _n as fadeIn,
  Vn as fadeOut,
  Wn as moveTo,
  co as registerWebComponents,
  Gn as resolveEasing,
  Xn as rotateTo,
  Yn as scaleTo,
  ha as toOpenAITools
};
