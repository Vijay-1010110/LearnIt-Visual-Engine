import { Primitive } from './Primitive';
import { AABB } from '../math/AABB';
import { AssetLibrary } from '../assets/AssetLibrary';
import type { AssetOptions, ResolvedAssetOptions } from '../assets/AssetModels';

export type { AssetOptions } from '../assets/AssetModels';

/**
 * High-level STEM Asset Primitive.
 * Renders built-in and user-registered scalable vector models.
 */
export class Asset extends Primitive {
  public readonly type = 'asset';
  public model: string;
  public scaleX = 1;
  public scaleY = 1;
  public color: string = '#38bdf8';
  public secondaryColor: string = '#94a3b8';
  public flipX = false;
  public flipY = false;
  public wireframe = false;
  public props: Record<string, any> = {};

  constructor(options: AssetOptions = {}) {
    super();
    this.model = options.model ?? 'car';

    const def = AssetLibrary.get(this.model);
    this.color = options.color ?? def?.defaultColor ?? '#38bdf8';
    this.secondaryColor = options.secondaryColor ?? def?.defaultSecondaryColor ?? '#94a3b8';

    if (options.scale !== undefined) {
      if (Array.isArray(options.scale)) {
        this.scaleX = options.scale[0];
        this.scaleY = options.scale[1];
      } else {
        this.scaleX = options.scale;
        this.scaleY = options.scale;
      }
    }
    if (options.scaleX !== undefined) this.scaleX = options.scaleX;
    if (options.scaleY !== undefined) this.scaleY = options.scaleY;

    if (options.flipX !== undefined) this.flipX = options.flipX;
    if (options.flipY !== undefined) this.flipY = options.flipY;
    if (options.wireframe !== undefined) this.wireframe = options.wireframe;
    if (options.opacity !== undefined) this.opacity = options.opacity;

    // Collect model-specific options into props
    if (options.props && typeof options.props === 'object') {
      Object.assign(this.props, options.props);
    }
    const knownKeys = new Set([
      'model', 'scale', 'scaleX', 'scaleY', 'color', 'secondaryColor',
      'strokeColor', 'strokeWidth', 'flipX', 'flipY', 'wireframe', 'opacity', 'visible', 'props'
    ]);
    for (const [key, val] of Object.entries(options)) {
      if (!knownKeys.has(key)) {
        this.props[key] = val;
      }
    }
  }

  public getLocalBounds(out?: AABB): AABB {
    const box = out ?? new AABB();
    const def = AssetLibrary.get(this.model);
    const bounds = def?.defaultBounds ?? { minX: -25, minY: -25, maxX: 25, maxY: 25 };

    const absSx = Math.abs(this.scaleX);
    const absSy = Math.abs(this.scaleY);

    let minX = bounds.minX * absSx;
    let maxX = bounds.maxX * absSx;
    let minY = bounds.minY * absSy;
    let maxY = bounds.maxY * absSy;

    if (this.flipX) {
      const temp = minX;
      minX = -maxX;
      maxX = -temp;
    }
    if (this.flipY) {
      const temp = minY;
      minY = -maxY;
      maxY = -temp;
    }

    box.min.set(minX, minY);
    box.max.set(maxX, maxY);
    return box;
  }

  public draw(ctx: CanvasRenderingContext2D, dpr: number): void {
    if (!this.visible || this.opacity <= 0) return;

    const def = AssetLibrary.get(this.model);
    ctx.save();

    if (this.opacity < 1.0) {
      ctx.globalAlpha *= this.opacity;
    }

    const sx = (this.flipX ? -1 : 1) * this.scaleX;
    const sy = (this.flipY ? -1 : 1) * this.scaleY;

    if (sx !== 1 || sy !== 1) {
      ctx.scale(sx, sy);
    }

    if (def) {
      const resolvedOptions: ResolvedAssetOptions = {
        scaleX: this.scaleX,
        scaleY: this.scaleY,
        color: this.color,
        secondaryColor: this.secondaryColor,
        strokeColor: this.stroke?.color ?? '#ffffff',
        strokeWidth: this.stroke?.width ?? 2,
        wireframe: this.wireframe,
        opacity: this.opacity,
        props: this.props
      };
      def.draw(ctx, resolvedOptions, dpr);
    } else {
      // Fallback placeholder if unknown model name
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.strokeRect(-25, -25, 50, 50);
      ctx.font = 'bold 10px sans-serif';
      ctx.fillStyle = '#ef4444';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`? ${this.model}`, 0, 0);
    }

    ctx.restore();
  }
}
