import { Vec2 } from '../math/Vec2';
import { Mat3 } from '../math/Mat3';

/**
 * Encapsulates 2D transformation state (position, rotation, scale, pivot)
 * with dirty-flag propagation to avoid redundant matrix multiplications.
 */
export class Transform2D {
  public readonly position = new Vec2(0, 0);
  public readonly scale = new Vec2(1, 1);
  public rotation = 0; // in radians
  public readonly pivot = new Vec2(0, 0);

  public readonly localMatrix = new Mat3();
  public readonly worldMatrix = new Mat3();

  public isLocalDirty = true;
  public isWorldDirty = true;

  public setPosition(x: number, y: number): this {
    if (this.position.x !== x || this.position.y !== y) {
      this.position.set(x, y);
      this.markDirty();
    }
    return this;
  }

  public setScale(sx: number, sy = sx): this {
    if (this.scale.x !== sx || this.scale.y !== sy) {
      this.scale.set(sx, sy);
      this.markDirty();
    }
    return this;
  }

  public setRotation(radians: number): this {
    if (this.rotation !== radians) {
      this.rotation = radians;
      this.markDirty();
    }
    return this;
  }

  public setPivot(px: number, py: number): this {
    if (this.pivot.x !== px || this.pivot.y !== py) {
      this.pivot.set(px, py);
      this.markDirty();
    }
    return this;
  }

  public markDirty(): void {
    this.isLocalDirty = true;
    this.isWorldDirty = true;
  }

  public updateLocalMatrix(): void {
    if (!this.isLocalDirty) return;

    this.localMatrix.fromTransform(
      this.position.x,
      this.position.y,
      this.rotation,
      this.scale.x,
      this.scale.y,
      this.pivot.x,
      this.pivot.y
    );

    this.isLocalDirty = false;
  }

  public updateWorldMatrix(parentWorldMatrix?: Mat3): boolean {
    const wasWorldDirty = this.isWorldDirty;

    if (this.isLocalDirty) {
      this.updateLocalMatrix();
    }

    if (this.isWorldDirty) {
      if (parentWorldMatrix) {
        Mat3.multiply(parentWorldMatrix, this.localMatrix, this.worldMatrix);
      } else {
        this.worldMatrix.copy(this.localMatrix);
      }
      this.isWorldDirty = false;
      return true; // world matrix changed
    }

    return wasWorldDirty;
  }
}
