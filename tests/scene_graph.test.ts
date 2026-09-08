import { describe, it, expect } from 'vitest';
import { Entity } from '../packages/runtime/src/core/Entity';
import { Circle } from '../packages/runtime/src/primitives/Circle';
import { Rectangle } from '../packages/runtime/src/primitives/Rectangle';
import { Vec2 } from '../packages/runtime/src/math/Vec2';

describe('Scene Graph & Hierarchical Transforms', () => {
  it('manages parent and child tree relationships', () => {
    const parent = new Entity('Parent');
    const child = new Entity('Child');

    parent.addChild(child);

    expect(child.parent).toBe(parent);
    expect(parent.children).toContain(child);
    expect(parent.findByName('Child')).toBe(child);

    parent.removeChild(child);
    expect(child.parent).toBeNull();
    expect(parent.children.length).toBe(0);
  });

  it('propagates translation through hierarchy', () => {
    const parent = new Entity('Parent');
    parent.transform.setPosition(100, 200);

    const child = new Entity('Child');
    child.transform.setPosition(30, 40);

    parent.addChild(child);
    parent.updateTransform();

    const worldPoint = child.transform.worldMatrix.transformPoint(new Vec2(0, 0));
    expect(worldPoint.x).toBe(130);
    expect(worldPoint.y).toBe(240);
  });

  it('propagates rotation and scale through hierarchy', () => {
    const parent = new Entity('Parent');
    parent.transform.setPosition(100, 100);
    parent.transform.setRotation(Math.PI / 2); // 90 deg clockwise

    const child = new Entity('Child');
    child.transform.setPosition(50, 0); // 50 units along parent's local X

    parent.addChild(child);
    parent.updateTransform();

    // After 90 deg rotation, (50, 0) becomes (0, 50).
    // Plus parent translation (100, 100) => (100, 150)
    const childWorldPos = child.transform.worldMatrix.transformPoint(new Vec2(0, 0));
    expect(childWorldPos.x).toBeCloseTo(100, 5);
    expect(childWorldPos.y).toBeCloseTo(150, 5);
  });

  it('multiplies hierarchical opacity down the tree', () => {
    const parent = new Entity('Parent');
    parent.opacity = 0.5;

    const child = new Entity('Child');
    child.opacity = 0.8;

    parent.addChild(child);
    parent.updateTransform();

    expect(parent.computedOpacity).toBe(0.5);
    expect(child.computedOpacity).toBeCloseTo(0.4, 5);
  });

  it('computes combined world AABB bounds of primitives', () => {
    const parent = new Entity('Parent');
    parent.transform.setPosition(100, 100);

    const circle = new Circle({ radius: 25 });
    parent.addPrimitive(circle);

    const child = new Entity('Child');
    child.transform.setPosition(100, 0); // at world (200, 100)
    const rect = new Rectangle({ width: 40, height: 40, anchor: [0.5, 0.5] });
    child.addPrimitive(rect);

    parent.addChild(child);
    parent.updateTransform();

    const bounds = parent.getWorldBounds();
    // Parent circle: centered at (100, 100), radius 25 => [75, 75] to [125, 125]
    // Child rect: centered at (200, 100), size 40x40 => [180, 80] to [220, 120]
    // Combined bounds: minX = 75, maxX = 220, minY = 75, maxY = 125
    expect(bounds.min.x).toBeCloseTo(75, 1);
    expect(bounds.max.x).toBeCloseTo(220, 1);
    expect(bounds.min.y).toBeCloseTo(75, 1);
    expect(bounds.max.y).toBeCloseTo(125, 1);
  });
});
