import { describe, it, expect } from 'vitest';
import { Easing } from '../packages/runtime/src/animation/Easing';
import { Tween, fadeIn, fadeOut, moveTo, scaleTo, jumpAlongArc } from '../packages/runtime/src/animation/Tween';
import { Timeline } from '../packages/runtime/src/animation/Timeline';
import { Entity } from '../packages/runtime/src/core/Entity';
import { FluentEntity } from '../packages/runtime/src/controller/FluentEntity';
import { Circle } from '../packages/runtime/src/primitives/Circle';
import { ParabolicArc } from '../packages/runtime/src/primitives/ParabolicArc';
import { PrimitiveRegistry } from '../packages/runtime/src/primitives/PrimitiveRegistry';

describe('Easing Curves', () => {
  it('evaluates boundary conditions correctly', () => {
    expect(Easing.linear(0)).toBe(0);
    expect(Easing.linear(1)).toBe(1);
    expect(Easing.easeInQuad(0)).toBe(0);
    expect(Easing.easeInQuad(1)).toBe(1);
    expect(Easing.easeInOutCubic(0)).toBe(0);
    expect(Easing.easeInOutCubic(1)).toBe(1);
  });

  it('computes intermediate quadratic values', () => {
    expect(Easing.easeInQuad(0.5)).toBe(0.25);
    expect(Easing.easeOutQuad(0.5)).toBe(0.75);
    expect(Easing.easeInOutQuad(0.5)).toBe(0.5);
  });
});

describe('Tween & Animations', () => {
  it('updates progress and triggers onComplete', async () => {
    let currentVal = 0;
    const tween = new Tween(
      (p) => {
        currentVal = p * 100;
      },
      { duration: 0.1, easing: 'linear' }
    );

    expect(tween.isComplete).toBe(false);
    tween.update(0.05);
    expect(currentVal).toBeCloseTo(50, 1);
    expect(tween.isComplete).toBe(false);

    tween.update(0.05);
    expect(currentVal).toBeCloseTo(100, 1);
    expect(tween.isComplete).toBe(true);

    await tween.finished;
  });

  it('animates entity position via moveTo', async () => {
    const entity = new Entity('Mover');
    entity.transform.setPosition(0, 0);

    const tween = moveTo(entity, [100, 200], { duration: 0.1, easing: 'linear' });
    tween.update(0.05);
    expect(entity.transform.position.x).toBeCloseTo(50, 1);
    expect(entity.transform.position.y).toBeCloseTo(100, 1);

    tween.update(0.05);
    expect(entity.transform.position.x).toBeCloseTo(100, 1);
    expect(entity.transform.position.y).toBeCloseTo(200, 1);
    await tween.finished;
  });

  it('animates opacity via fadeIn and fadeOut', async () => {
    const entity = new Entity('Fader');
    entity.opacity = 0;

    const inTween = fadeIn(entity, { duration: 0.1, easing: 'linear' });
    inTween.update(0.1);
    expect(entity.opacity).toBeCloseTo(1.0, 2);

    const outTween = fadeOut(entity, { duration: 0.1, easing: 'linear' });
    outTween.update(0.1);
    expect(entity.opacity).toBeCloseTo(0.0, 2);
    expect(entity.visible).toBe(false);
  });
});

describe('Timeline Execution', () => {
  it('executes parallel animations with play()', async () => {
    const timeline = new Timeline();
    const e1 = new Entity('E1');
    const e2 = new Entity('E2');

    const t1 = moveTo(e1, [50, 50], { duration: 0.1 });
    const t2 = scaleTo(e2, [2, 2], { duration: 0.1 });

    const playPromise = timeline.play(t1, t2);

    timeline.update(0.05);
    expect(t1.isComplete).toBe(false);
    expect(t2.isComplete).toBe(false);

    timeline.update(0.05);
    expect(t1.isComplete).toBe(true);
    expect(t2.isComplete).toBe(true);

    await playPromise;
  });
});

describe('FluentEntity Chaining & Layout', () => {
  it('chains spatial transforms fluently', () => {
    const entity = new Entity('Box');
    const fluent = new FluentEntity(entity);

    fluent.at(100, 100).moveBy(20, -10).scale(2).opacity(0.8);

    expect(entity.transform.position.x).toBe(120);
    expect(entity.transform.position.y).toBe(90);
    expect(entity.transform.scale.x).toBe(2);
    expect(entity.opacity).toBe(0.8);
  });

  it('positions entities relative to one another with above()', () => {
    const baseEntity = new Entity('Base');
    baseEntity.transform.setPosition(200, 300);
    baseEntity.addPrimitive(new Circle({ radius: 30 }));
    const base = new FluentEntity(baseEntity);

    const topEntity = new Entity('Top');
    topEntity.addPrimitive(new Circle({ radius: 10 }));
    const top = new FluentEntity(topEntity);

    // Position top directly above base with margin 15
    top.above(base, 15);

    // Base circle center is at (200, 300), radius 30 => top boundary is 300 - 30 = 270.
    // Top circle radius 10 (half-height = 10), margin = 15.
    // Expected center Y = 270 - 15 - 10 = 245.
    expect(top.getPosition().x).toBe(200);
    expect(top.getPosition().y).toBeCloseTo(245, 1);
  });

  it('animates an entity along a parabolic arc with jumpAlongArc', async () => {
    const frog = new Entity('Frog');
    frog.transform.setPosition(0, 150);

    const tween = jumpAlongArc(frog, 0, 100, 150, 40, { duration: 0.1, easing: 'linear' });

    // Midpoint: apex of jump
    tween.update(0.05);
    expect(frog.transform.position.x).toBeCloseTo(50, 1);
    // At t=0.5, arch = sin(pi/2) = 1.0, y = 150 - 40 = 110
    expect(frog.transform.position.y).toBeCloseTo(110, 1);

    // Completion: landing
    tween.update(0.05);
    expect(frog.transform.position.x).toBeCloseTo(100, 1);
    expect(frog.transform.position.y).toBeCloseTo(150, 1);
    expect(tween.isComplete).toBe(true);

    await tween.finished;
  });

  it('creates and bounds a ParabolicArc primitive', () => {
    const arc = new ParabolicArc({
      start: [0, 100],
      end: [100, 100],
      height: 50,
      label: '+50m'
    });

    const bounds = arc.getLocalBounds();
    expect(bounds.min.x).toBeLessThanOrEqual(0);
    expect(bounds.max.x).toBeGreaterThanOrEqual(100);
    // Peak is 100 - 50 = 50, so min.y should be <= 50
    expect(bounds.min.y).toBeLessThanOrEqual(50);
    expect(bounds.max.y).toBeGreaterThanOrEqual(100);

    // Verify it is registered in PrimitiveRegistry
    const fromRegistry = PrimitiveRegistry.create({
      type: 'parabolic_arc',
      start: [10, 20],
      end: [80, 20],
      height: 30
    });
    expect(fromRegistry).toBeInstanceOf(ParabolicArc);
  });
});

