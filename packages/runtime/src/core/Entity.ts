import { Transform2D } from './Transform2D';
import { Mat3 } from '../math/Mat3';
import { AABB } from '../math/AABB';
import { Primitive } from '../primitives/Primitive';

let nextEntityId = 1;

/**
 * Node in the hierarchical scene graph.
 * Manages spatial transform, parent-child relationships, visibility,
 * and attached visual primitives.
 */
export class Entity {
  public readonly id: number;
  public name: string;
  public readonly transform: Transform2D;

  public parent: Entity | null = null;
  public readonly children: Entity[] = [];

  public visible = true;
  public opacity = 1.0;
  public computedOpacity = 1.0;

  public readonly primitives: Primitive[] = [];

  constructor(name = '') {
    this.id = nextEntityId++;
    this.name = name || `Entity_${this.id}`;
    this.transform = new Transform2D();
  }

  public addChild(child: Entity): this {
    if (child === this) {
      throw new Error("Cannot add an entity as a child of itself.");
    }
    if (child.parent) {
      child.parent.removeChild(child);
    }
    child.parent = this;
    child.transform.markDirty();
    this.children.push(child);
    return this;
  }

  public removeChild(child: Entity): boolean {
    const idx = this.children.indexOf(child);
    if (idx !== -1) {
      child.parent = null;
      child.transform.markDirty();
      this.children.splice(idx, 1);
      return true;
    }
    return false;
  }

  public removeFromParent(): boolean {
    if (this.parent) {
      return this.parent.removeChild(this);
    }
    return false;
  }

  public addPrimitive(primitive: Primitive): this {
    this.primitives.push(primitive);
    return this;
  }

  public removePrimitive(primitive: Primitive): boolean {
    const idx = this.primitives.indexOf(primitive);
    if (idx !== -1) {
      this.primitives.splice(idx, 1);
      return true;
    }
    return false;
  }

  public findByName(name: string): Entity | null {
    if (this.name === name) return this;
    for (const child of this.children) {
      const found = child.findByName(name);
      if (found) return found;
    }
    return null;
  }

  public markTransformDirty(): void {
    this.transform.markDirty();
    for (const child of this.children) {
      child.transform.isWorldDirty = true;
      child.markTransformDirty();
    }
  }

  /**
   * Propagates world transform matrices and hierarchical opacity.
   * Only recomputes matrices if an ancestor or this entity is dirty.
   */
  public updateTransform(parentWorldMatrix?: Mat3, parentOpacity = 1.0): void {
    this.computedOpacity = this.opacity * parentOpacity;

    const matrixChanged = this.transform.updateWorldMatrix(parentWorldMatrix);

    for (const child of this.children) {
      if (matrixChanged) {
        child.transform.isWorldDirty = true;
      }
      child.updateTransform(this.transform.worldMatrix, this.computedOpacity);
    }
  }

  /**
   * Calculates the combined world-space AABB bounding box of this entity
   * and all its children.
   */
  public getWorldBounds(out = new AABB()): AABB {
    out.reset();

    const localAABB = new AABB();
    for (const prim of this.primitives) {
      if (!prim.visible) continue;
      prim.getLocalBounds(localAABB);
      if (localAABB.isValid()) {
        localAABB.transform(this.transform.worldMatrix, localAABB);
        out.expandToIncludeAABB(localAABB);
      }
    }

    const childAABB = new AABB();
    for (const child of this.children) {
      if (!child.visible) continue;
      child.getWorldBounds(childAABB);
      if (childAABB.isValid()) {
        out.expandToIncludeAABB(childAABB);
      }
    }

    return out;
  }
}
