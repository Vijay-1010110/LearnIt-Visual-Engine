import { Entity } from '../core/Entity';
import { Primitive } from '../primitives/Primitive';
import { Vec2 } from '../math/Vec2';
import { AABB } from '../math/AABB';

/**
 * Fluent wrapper around Entity providing a declarative, Manim-style
 * method chaining API for spatial positioning, styling, and scene layout.
 */
export class FluentEntity {
  public readonly entity: Entity;

  constructor(entity: Entity) {
    this.entity = entity;
  }

  public get name(): string {
    return this.entity.name;
  }

  public get primitive(): Primitive | undefined {
    return this.entity.primitives[0];
  }

  /**
   * Sets absolute coordinate position.
   */
  public at(x: number, y: number): this {
    this.entity.transform.setPosition(x, y);
    return this;
  }

  /**
   * Relative offset translation (like Manim's .shift()).
   */
  public moveBy(dx: number, dy: number): this {
    const pos = this.entity.transform.position;
    this.entity.transform.setPosition(pos.x + dx, pos.y + dy);
    return this;
  }

  /**
   * Sets rotation in radians.
   */
  public rotate(radians: number): this {
    this.entity.transform.setRotation(radians);
    return this;
  }

  /**
   * Sets rotation in degrees.
   */
  public rotateDeg(degrees: number): this {
    this.entity.transform.setRotation((degrees * Math.PI) / 180);
    return this;
  }

  /**
   * Sets uniform or non-uniform scale.
   */
  public scale(sx: number, sy = sx): this {
    this.entity.transform.setScale(sx, sy);
    return this;
  }

  /**
   * Sets opacity [0.0 - 1.0].
   */
  public opacity(alpha: number): this {
    this.entity.opacity = Math.max(0, Math.min(1, alpha));
    return this;
  }

  public show(): this {
    this.entity.visible = true;
    return this;
  }

  public hide(): this {
    this.entity.visible = false;
    return this;
  }

  /**
   * Positions this entity directly above another entity with a margin.
   */
  public above(other: FluentEntity | Entity, margin = 10): this {
    const target = other instanceof FluentEntity ? other.entity : other;
    target.updateTransform();
    const targetBounds = target.getWorldBounds();

    this.entity.updateTransform();
    const myBounds = this.entity.getWorldBounds();
    const myHeight = myBounds.isValid() ? myBounds.height : 0;

    const targetCenterX = targetBounds.center().x;
    const targetTopY = targetBounds.min.y;

    this.at(targetCenterX, targetTopY - margin - myHeight * 0.5);
    return this;
  }

  /**
   * Positions this entity directly below another entity with a margin.
   */
  public below(other: FluentEntity | Entity, margin = 10): this {
    const target = other instanceof FluentEntity ? other.entity : other;
    target.updateTransform();
    const targetBounds = target.getWorldBounds();

    this.entity.updateTransform();
    const myBounds = this.entity.getWorldBounds();
    const myHeight = myBounds.isValid() ? myBounds.height : 0;

    const targetCenterX = targetBounds.center().x;
    const targetBottomY = targetBounds.max.y;

    this.at(targetCenterX, targetBottomY + margin + myHeight * 0.5);
    return this;
  }

  /**
   * Positions this entity to the right of another entity.
   */
  public rightOf(other: FluentEntity | Entity, margin = 10): this {
    const target = other instanceof FluentEntity ? other.entity : other;
    target.updateTransform();
    const targetBounds = target.getWorldBounds();

    this.entity.updateTransform();
    const myBounds = this.entity.getWorldBounds();
    const myWidth = myBounds.isValid() ? myBounds.width : 0;

    const targetRightX = targetBounds.max.x;
    const targetCenterY = targetBounds.center().y;

    this.at(targetRightX + margin + myWidth * 0.5, targetCenterY);
    return this;
  }

  /**
   * Positions this entity to the left of another entity.
   */
  public leftOf(other: FluentEntity | Entity, margin = 10): this {
    const target = other instanceof FluentEntity ? other.entity : other;
    target.updateTransform();
    const targetBounds = target.getWorldBounds();

    this.entity.updateTransform();
    const myBounds = this.entity.getWorldBounds();
    const myWidth = myBounds.isValid() ? myBounds.width : 0;

    const targetLeftX = targetBounds.min.x;
    const targetCenterY = targetBounds.center().y;

    this.at(targetLeftX - margin - myWidth * 0.5, targetCenterY);
    return this;
  }

  /**
   * Centers this entity directly on top of another.
   */
  public centeredOn(other: FluentEntity | Entity): this {
    const target = other instanceof FluentEntity ? other.entity : other;
    target.updateTransform();
    const center = target.getWorldBounds().center();
    this.at(center.x, center.y);
    return this;
  }

  public attach(child: FluentEntity | Entity): this {
    const childEntity = child instanceof FluentEntity ? child.entity : child;
    this.entity.addChild(childEntity);
    return this;
  }

  public addTo(parent: FluentEntity | Entity): this {
    const parentEntity = parent instanceof FluentEntity ? parent.entity : parent;
    parentEntity.addChild(this.entity);
    return this;
  }

  public getBounds(out = new AABB()): AABB {
    return this.entity.getWorldBounds(out);
  }

  public getPosition(out = new Vec2()): Vec2 {
    return out.copy(this.entity.transform.position);
  }
}
