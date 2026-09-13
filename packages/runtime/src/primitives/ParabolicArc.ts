import { Primitive } from './Primitive';
import { AABB } from '../math/AABB';
import { Vec2 } from '../math/Vec2';

export interface ParabolicArcOptions {
  start?: Vec2 | [number, number];
  end?: Vec2 | [number, number];
  height?: number; // Peak height of the parabolic arc above chord line
  color?: string;
  width?: number;
  dash?: number[];
  cap?: 'butt' | 'round' | 'square';
  label?: string; // Optional badge text at peak (e.g. "+50m")
  labelColor?: string;
  labelBackground?: string;
  labelFontSize?: number;
  showBadge?: boolean;
}

/**
 * ParabolicArc Primitive for trajectory curves, projectile leaps,
 * and discrete step visualizations (e.g. Zeno's frog jumps).
 */
export class ParabolicArc extends Primitive {
  public readonly type = 'parabolic_arc';
  public start: Vec2;
  public end: Vec2;
  public height: number;
  public label?: string;
  public labelColor: string;
  public labelBackground: string;
  public labelFontSize: number;
  public showBadge: boolean;

  constructor(options: ParabolicArcOptions = {}) {
    super();
    this.fill = null;

    if (Array.isArray(options.start)) {
      this.start = new Vec2(options.start[0], options.start[1]);
    } else if (options.start && typeof (options.start as any).clone === 'function') {
      this.start = (options.start as Vec2).clone();
    } else if (options.start && typeof options.start === 'object') {
      this.start = new Vec2((options.start as any).x ?? 0, (options.start as any).y ?? 0);
    } else {
      this.start = new Vec2(0, 0);
    }

    if (Array.isArray(options.end)) {
      this.end = new Vec2(options.end[0], options.end[1]);
    } else if (options.end && typeof (options.end as any).clone === 'function') {
      this.end = (options.end as Vec2).clone();
    } else if (options.end && typeof options.end === 'object') {
      this.end = new Vec2((options.end as any).x ?? 100, (options.end as any).y ?? 0);
    } else {
      this.end = new Vec2(100, 0);
    }

    this.height = options.height ?? 40;
    this.label = options.label;
    this.labelColor = options.labelColor ?? '#ffffff';
    this.labelBackground = options.labelBackground ?? 'rgba(15, 23, 42, 0.9)';
    this.labelFontSize = options.labelFontSize ?? 11;
    this.showBadge = options.showBadge ?? (!!options.label);

    this.stroke = {
      color: options.color ?? '#38bdf8',
      width: options.width ?? 2.5,
      dash: options.dash,
      cap: options.cap ?? 'round'
    };
  }

  public getLocalBounds(out = new AABB()): AABB {
    const pad = (this.stroke?.width ?? 1) * 0.5;
    const minX = Math.min(this.start.x, this.end.x) - pad;
    const maxX = Math.max(this.start.x, this.end.x) + pad;
    const chordMinY = Math.min(this.start.y, this.end.y);
    const chordMaxY = Math.max(this.start.y, this.end.y);
    const peakY = (this.start.y + this.end.y) * 0.5 - this.height;

    const chordWidth = Math.abs(this.end.x - this.start.x);
    const hasBadge = this.showBadge && !!this.label && chordWidth >= 30;
    const minY = Math.min(chordMinY, peakY) - pad - (hasBadge ? 16 : 0);
    const maxY = chordMaxY + pad;
    return out.set(minX, minY, maxX, maxY);
  }

  public draw(ctx: CanvasRenderingContext2D, dpr: number, fitScale: number = 1): void {
    if (!this.visible || this.opacity <= 0) return;

    ctx.save();
    if (this.opacity < 1.0) {
      ctx.globalAlpha *= this.opacity;
    }

    const stroke = this.stroke;
    if (stroke) {
      ctx.strokeStyle = stroke.color ?? '#38bdf8';
      ctx.lineWidth = stroke.width ?? 2.5;
      ctx.lineCap = stroke.cap ?? 'round';
      if (stroke.dash && stroke.dash.length > 0) {
        ctx.setLineDash(stroke.dash);
      } else {
        ctx.setLineDash([]);
      }
    }

    const midX = (this.start.x + this.end.x) * 0.5;
    const midY = (this.start.y + this.end.y) * 0.5;
    const cpY = midY - this.height * 2; // Quadratic control point for apex height

    // Draw smooth parabolic curve
    ctx.beginPath();
    ctx.moveTo(this.start.x, this.start.y);
    ctx.quadraticCurveTo(midX, cpY, this.end.x, this.end.y);
    ctx.stroke();

    // Draw Apex Badge if label is provided and chord is wide enough (preventing overlap with landing entities)
    const chordWidth = Math.abs(this.end.x - this.start.x);
    if (this.showBadge && this.label && chordWidth >= 30) {
      ctx.setLineDash([]);
      const apexY = midY - this.height;

      let effectiveFontSize = this.labelFontSize;
      if (fitScale > 0 && fitScale < 1.0) {
        const minFloor = 11;
        const targetScreenSize = Math.max(minFloor, this.labelFontSize * Math.pow(fitScale, 0.25));
        effectiveFontSize = targetScreenSize / fitScale;
      }

      const fontScaleFactor = effectiveFontSize / this.labelFontSize;
      ctx.font = `bold ${effectiveFontSize}px system-ui, sans-serif`;
      const textMetrics = ctx.measureText(this.label);
      const textW = textMetrics.width;
      const padX = 7 * fontScaleFactor;
      const badgeW = textW + padX * 2;
      const badgeH = effectiveFontSize + 6 * fontScaleFactor;
      const badgeX = midX - badgeW * 0.5;
      const badgeY = apexY - badgeH - 3 * fontScaleFactor;

      // Badge Pill Background
      ctx.fillStyle = this.labelBackground;
      ctx.strokeStyle = stroke?.color ?? '#38bdf8';
      ctx.lineWidth = 1;

      const cornerRadius = 6 * fontScaleFactor;
      if (typeof ctx.roundRect === 'function') {
        ctx.beginPath();
        ctx.roundRect(badgeX, badgeY, badgeW, badgeH, cornerRadius);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillRect(badgeX, badgeY, badgeW, badgeH);
        ctx.strokeRect(badgeX, badgeY, badgeW, badgeH);
      }

      // Badge Label Text
      ctx.fillStyle = this.labelColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.label, midX, badgeY + badgeH * 0.5);
    }

    ctx.restore();
  }
}
