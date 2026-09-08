import { describe, it, expect } from 'vitest';
import { Vec2 } from '../packages/runtime/src/math/Vec2';
import { Mat3 } from '../packages/runtime/src/math/Mat3';
import { AABB } from '../packages/runtime/src/math/AABB';

describe('Vec2 Math', () => {
  it('performs vector addition and subtraction correctly', () => {
    const v1 = new Vec2(3, 4);
    const v2 = new Vec2(1, 2);

    v1.add(v2);
    expect(v1.x).toBe(4);
    expect(v1.y).toBe(6);

    v1.sub(v2);
    expect(v1.x).toBe(3);
    expect(v1.y).toBe(4);
  });

  it('calculates length, dot product, and normalization', () => {
    const v = new Vec2(3, 4);
    expect(v.length()).toBe(5);
    expect(v.dot(new Vec2(2, 0))).toBe(6);

    v.normalize();
    expect(v.length()).toBeCloseTo(1.0, 5);
    expect(v.x).toBeCloseTo(0.6, 5);
    expect(v.y).toBeCloseTo(0.8, 5);
  });

  it('performs scalar cross product (determinant)', () => {
    const a = new Vec2(1, 0);
    const b = new Vec2(0, 1);
    expect(a.cross(b)).toBe(1);
    expect(b.cross(a)).toBe(-1);
  });

  it('interpolates linearly between vectors', () => {
    const a = new Vec2(0, 0);
    const b = new Vec2(10, 20);
    const mid = Vec2.lerp(a, b, 0.5);
    expect(mid.x).toBe(5);
    expect(mid.y).toBe(10);
  });
});

describe('Mat3 Matrix Transformations', () => {
  it('initializes to identity matrix', () => {
    const m = new Mat3();
    const p = new Vec2(10, 20);
    const out = m.transformPoint(p);
    expect(out.x).toBe(10);
    expect(out.y).toBe(20);
  });

  it('translates points accurately', () => {
    const m = new Mat3().fromTransform(50, 100, 0, 1, 1);
    const p = new Vec2(10, 20);
    const out = m.transformPoint(p);
    expect(out.x).toBe(60);
    expect(out.y).toBe(120);
  });

  it('rotates points around origin', () => {
    const m = new Mat3().fromTransform(0, 0, Math.PI / 2, 1, 1);
    const p = new Vec2(10, 0);
    const out = m.transformPoint(p);
    expect(out.x).toBeCloseTo(0, 5);
    expect(out.y).toBeCloseTo(10, 5);
  });

  it('scales points accurately', () => {
    const m = new Mat3().fromTransform(0, 0, 0, 2, 3);
    const p = new Vec2(5, 10);
    const out = m.transformPoint(p);
    expect(out.x).toBe(10);
    expect(out.y).toBe(30);
  });

  it('inverts affine matrix correctly', () => {
    const m = new Mat3().fromTransform(100, 200, Math.PI / 4, 2, 2);
    const inv = m.clone().invert();

    const p = new Vec2(50, 50);
    const transformed = m.transformPoint(p);
    const restored = inv.transformPoint(transformed);

    expect(restored.x).toBeCloseTo(50, 4);
    expect(restored.y).toBeCloseTo(50, 4);
  });
});

describe('AABB Bounding Box', () => {
  it('calculates width, height, and center', () => {
    const box = new AABB(10, 20, 50, 80);
    expect(box.width).toBe(40);
    expect(box.height).toBe(60);
    const center = box.center();
    expect(center.x).toBe(30);
    expect(center.y).toBe(50);
  });

  it('detects point containment and AABB intersection', () => {
    const b1 = new AABB(0, 0, 100, 100);
    const b2 = new AABB(50, 50, 150, 150);
    const b3 = new AABB(200, 200, 300, 300);

    expect(b1.containsPoint(new Vec2(50, 50))).toBe(true);
    expect(b1.containsPoint(new Vec2(150, 50))).toBe(false);

    expect(b1.intersects(b2)).toBe(true);
    expect(b1.intersects(b3)).toBe(false);
  });
});
