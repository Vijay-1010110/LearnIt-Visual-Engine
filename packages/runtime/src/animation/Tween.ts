import { EasingFunction, EasingName, resolveEasing } from './Easing';
import { Entity } from '../core/Entity';
import { Vec2 } from '../math/Vec2';

export interface TweenOptions {
  duration?: number;
  easing?: EasingName | EasingFunction;
  delay?: number;
  onUpdate?: (progress: number) => void;
  onComplete?: () => void;
}

let nextTweenId = 1;

/**
 * An animatable unit that interpolates state over time.
 */
export class Tween {
  public readonly id: number;
  public duration: number;
  public elapsed = 0;
  public delay = 0;
  public delayRemaining = 0;
  public easing: EasingFunction;
  public isComplete = false;

  public onUpdate?: (progress: number) => void;
  public onComplete?: () => void;

  private updater: (progress: number) => void;
  private resolveFinished?: () => void;
  public readonly finished: Promise<void>;

  constructor(updater: (progress: number) => void, options: TweenOptions = {}) {
    this.id = nextTweenId++;
    this.updater = updater;
    this.duration = Math.max(0.001, options.duration ?? 1.0);
    this.delay = Math.max(0, options.delay ?? 0);
    this.delayRemaining = this.delay;
    this.easing = resolveEasing(options.easing);
    this.onUpdate = options.onUpdate;
    this.onComplete = options.onComplete;

    this.finished = new Promise<void>((resolve) => {
      this.resolveFinished = resolve;
    });
  }

  public update(dt: number): void {
    if (this.isComplete) return;

    if (this.delayRemaining > 0) {
      this.delayRemaining -= dt;
      if (this.delayRemaining > 0) return;
      // Subtract overshoot from elapsed
      dt = -this.delayRemaining;
      this.delayRemaining = 0;
    }

    this.elapsed += dt;
    const rawProgress = Math.min(1.0, this.elapsed / this.duration);
    const easedProgress = this.easing(rawProgress);

    this.updater(easedProgress);
    if (this.onUpdate) {
      this.onUpdate(easedProgress);
    }

    if (rawProgress >= 1.0) {
      this.isComplete = true;
      if (this.onComplete) {
        this.onComplete();
      }
      if (this.resolveFinished) {
        this.resolveFinished();
      }
    }
  }

  public reset(): void {
    this.elapsed = 0;
    this.delayRemaining = this.delay;
    this.isComplete = false;
  }
}

// ==========================================
// Manim-Style Fluent Animation Generators
// ==========================================

export function fadeIn(entity: Entity, options: TweenOptions = {}): Tween {
  const startOpacity = entity.opacity;
  const targetOpacity = 1.0;
  entity.visible = true;

  return new Tween((t) => {
    entity.opacity = startOpacity + (targetOpacity - startOpacity) * t;
    entity.transform.markDirty();
  }, options);
}

export function fadeOut(entity: Entity, options: TweenOptions = {}): Tween {
  const startOpacity = entity.opacity;
  const targetOpacity = 0.0;

  return new Tween(
    (t) => {
      entity.opacity = startOpacity + (targetOpacity - startOpacity) * t;
      entity.transform.markDirty();
    },
    {
      ...options,
      onComplete: () => {
        entity.visible = false;
        if (options.onComplete) options.onComplete();
      }
    }
  );
}

export function moveTo(
  entity: Entity,
  target: Vec2 | [number, number],
  options: TweenOptions = {}
): Tween {
  const startX = entity.transform.position.x;
  const startY = entity.transform.position.y;
  const endX = Array.isArray(target) ? target[0] : target.x;
  const endY = Array.isArray(target) ? target[1] : target.y;

  return new Tween((t) => {
    entity.transform.setPosition(
      startX + (endX - startX) * t,
      startY + (endY - startY) * t
    );
  }, options);
}

export function scaleTo(
  entity: Entity,
  targetScale: number | [number, number],
  options: TweenOptions = {}
): Tween {
  const startSX = entity.transform.scale.x;
  const startSY = entity.transform.scale.y;
  const endSX = Array.isArray(targetScale) ? targetScale[0] : targetScale;
  const endSY = Array.isArray(targetScale) ? targetScale[1] : targetScale;

  return new Tween((t) => {
    entity.transform.setScale(
      startSX + (endSX - startSX) * t,
      startSY + (endSY - startSY) * t
    );
  }, options);
}

export function rotateTo(
  entity: Entity,
  targetRadians: number,
  options: TweenOptions = {}
): Tween {
  const startRot = entity.transform.rotation;
  return new Tween((t) => {
    entity.transform.setRotation(startRot + (targetRadians - startRot) * t);
  }, options);
}

export function customAnimation(
  updater: (progress: number) => void,
  options: TweenOptions = {}
): Tween {
  return new Tween(updater, options);
}

/**
 * Trajectory jump animation along a parabolic arc with natural squash and stretch physics.
 * Perfect for STEM projectiles, hopping mascots, and discrete leap series (e.g. Zeno's paradox).
 */
export function jumpAlongArc(
  entity: Entity,
  startX: number,
  endX: number,
  baselineY: number,
  arcHeight: number,
  options: TweenOptions = {}
): Tween {
  const baseScaleX = entity.transform.scale.x;
  const baseScaleY = entity.transform.scale.y;

  return new Tween((t) => {
    const x = startX + (endX - startX) * t;
    const arch = Math.sin(t * Math.PI);
    const y = baselineY - arch * arcHeight;
    entity.transform.setPosition(x, y);

    if (t > 0 && t < 1) {
      const stretch = arch * 0.25;
      entity.transform.setScale(
        baseScaleX * (1 - stretch * 0.35),
        baseScaleY * (1 + stretch)
      );
    } else {
      entity.transform.setScale(baseScaleX, baseScaleY);
    }
  }, options);
}

