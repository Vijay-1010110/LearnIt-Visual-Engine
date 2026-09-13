import { IRenderer, RenderStats } from './IRenderer';
import { Scene } from '../core/Scene';
import { Entity } from '../core/Entity';
import { Circle } from '../primitives/Circle';
import { Rectangle } from '../primitives/Rectangle';
import { Line } from '../primitives/Line';
import { Arrow } from '../primitives/Arrow';
import { TextLabel } from '../primitives/TextLabel';
import { Particles } from '../primitives/Particles';
import { Polygon } from '../primitives/Polygon';
import { Path } from '../primitives/Path';
import { PrimitiveRegistry } from '../primitives/PrimitiveRegistry';

export class Canvas2DRenderer implements IRenderer {
  public readonly name = 'canvas2d';
  public readonly stats: RenderStats = {
    drawCalls: 0,
    primitiveCount: 0,
    frameTimeMs: 0
  };

  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private dpr = 1;
  private width = 0;
  private height = 0;
  private startTime = 0;
  private fitScale = 1;
  private fitOffsetX = 0;
  private fitOffsetY = 0;

  public get viewportWidth(): number {
    return this.width;
  }

  public get viewportHeight(): number {
    return this.height;
  }

  public init(canvas: HTMLCanvasElement): void {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) {
      throw new Error("Unable to obtain Canvas2D context.");
    }
    this.ctx = ctx;
  }

  public resize(width: number, height: number, dpr = window.devicePixelRatio || 1): void {
    this.width = width;
    this.height = height;
    this.dpr = dpr;

    if (!this.canvas) return;

    this.canvas.width = Math.round(width * dpr);
    this.canvas.height = Math.round(height * dpr);

    // Only set inline style pixel width/height if canvas is not absolutely positioned or percentage-sized
    if (this.canvas.style.position !== 'absolute') {
      this.canvas.style.width = `${width}px`;
      this.canvas.style.height = `${height}px`;
    }
  }

  public beginFrame(clearColor?: string): void {
    this.startTime = performance.now();
    this.stats.drawCalls = 0;
    this.stats.primitiveCount = 0;

    if (!this.ctx || !this.canvas) return;

    // Reset transform to native pixel dimensions
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);

    if (clearColor && clearColor !== 'transparent' && clearColor !== 'none') {
      this.ctx.fillStyle = clearColor;
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      this.stats.drawCalls++;
    } else {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
  }

  public renderScene(scene: Scene): void {
    if (!this.ctx) return;

    // Compute aspect-ratio fit scale and centering offsets for virtual scene dimensions
    if (scene.width > 0 && scene.height > 0 && this.width > 0 && this.height > 0) {
      const scaleX = this.width / scene.width;
      const scaleY = this.height / scene.height;
      this.fitScale = Math.min(scaleX, scaleY);
      this.fitOffsetX = (this.width - scene.width * this.fitScale) / 2;
      this.fitOffsetY = (this.height - scene.height * this.fitScale) / 2;
    } else {
      this.fitScale = 1;
      this.fitOffsetX = 0;
      this.fitOffsetY = 0;
    }

    // Update dirty matrices across scene hierarchy
    scene.update(0);

    // Recursively render entity hierarchy
    this.renderEntity(scene.root);
  }

  private renderEntity(entity: Entity): void {
    if (!entity.visible || entity.computedOpacity <= 0) return;
    const ctx = this.ctx;
    if (!ctx) return;

    const m = entity.transform.worldMatrix.data;
    // Map column-major Mat3 to Canvas 2D matrix with DPR and fit scaling:
    // [0: a, 1: b, 3: c, 4: d, 6: tx, 7: ty]
    const dpr = this.dpr;
    const scale = this.fitScale;
    const s = scale * dpr;

    const a = m[0] * s;
    const b = m[1] * s;
    const c = m[3] * s;
    const d = m[4] * s;
    const tx = (m[6] * scale + this.fitOffsetX) * dpr;
    const ty = (m[7] * scale + this.fitOffsetY) * dpr;

    ctx.save();
    ctx.setTransform(a, b, c, d, tx, ty);
    ctx.globalAlpha = entity.computedOpacity;

    for (const primitive of entity.primitives) {
      if (!primitive.visible) continue;
      this.drawPrimitive(primitive, entity);
      this.stats.primitiveCount++;
    }

    ctx.restore();

    // Render children
    for (const child of entity.children) {
      this.renderEntity(child);
    }
  }

  private drawPrimitive(primitive: any, entity?: Entity): void {
    const ctx = this.ctx;
    if (!ctx) return;

    switch (primitive.type) {
      case 'circle': {
        const circle = primitive as Circle;
        ctx.beginPath();
        ctx.arc(0, 0, circle.radius, circle.startAngle, circle.endAngle);

        if (circle.fill) {
          ctx.fillStyle = circle.fill.color;
          ctx.fill();
          this.stats.drawCalls++;
        }
        if (circle.stroke) {
          ctx.strokeStyle = circle.stroke.color;
          ctx.lineWidth = circle.stroke.width;
          ctx.stroke();
          this.stats.drawCalls++;
        }
        break;
      }

      case 'rectangle': {
        const rect = primitive as Rectangle;
        const x = -rect.width * rect.anchor.x;
        const y = -rect.height * rect.anchor.y;
        const w = rect.width;
        const h = rect.height;

        ctx.beginPath();
        if (rect.cornerRadius > 0 && typeof ctx.roundRect === 'function') {
          ctx.roundRect(x, y, w, h, rect.cornerRadius);
        } else {
          ctx.rect(x, y, w, h);
        }

        if (rect.fill) {
          ctx.fillStyle = rect.fill.color;
          ctx.fill();
          this.stats.drawCalls++;
        }
        if (rect.stroke) {
          ctx.strokeStyle = rect.stroke.color;
          ctx.lineWidth = rect.stroke.width;
          ctx.stroke();
          this.stats.drawCalls++;
        }
        break;
      }

      case 'line': {
        const line = primitive as Line;
        ctx.beginPath();
        if (line.stroke?.dash) {
          ctx.setLineDash(line.stroke.dash);
        } else {
          ctx.setLineDash([]);
        }
        ctx.lineCap = line.stroke?.cap ?? 'round';
        ctx.strokeStyle = line.stroke?.color ?? '#38bdf8';
        ctx.lineWidth = line.stroke?.width ?? 2;

        ctx.moveTo(line.start.x, line.start.y);
        ctx.lineTo(line.end.x, line.end.y);
        ctx.stroke();
        this.stats.drawCalls++;
        break;
      }

      case 'arrow': {
        const arrow = primitive as Arrow;
        const dx = arrow.end.x - arrow.start.x;
        const dy = arrow.end.y - arrow.start.y;
        const angle = Math.atan2(dy, dx);
        const len = Math.hypot(dx, dy);

        ctx.save();
        ctx.beginPath();
        ctx.strokeStyle = arrow.stroke?.color ?? '#f59e0b';
        ctx.fillStyle = arrow.stroke?.color ?? '#f59e0b';
        ctx.lineWidth = arrow.stroke?.width ?? 3;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // Main shaft
        ctx.moveTo(arrow.start.x, arrow.start.y);
        ctx.lineTo(arrow.end.x, arrow.end.y);
        ctx.stroke();
        this.stats.drawCalls++;

        if (len > 5) {
          // Arrowhead
          const hLen = arrow.headLength;
          const hAngle = arrow.headAngle;

          const p1x = arrow.end.x - hLen * Math.cos(angle - hAngle);
          const p1y = arrow.end.y - hLen * Math.sin(angle - hAngle);
          const p2x = arrow.end.x - hLen * Math.cos(angle + hAngle);
          const p2y = arrow.end.y - hLen * Math.sin(angle + hAngle);

          ctx.beginPath();
          ctx.moveTo(arrow.end.x, arrow.end.y);
          ctx.lineTo(p1x, p1y);
          ctx.lineTo(p2x, p2y);
          ctx.closePath();
          ctx.fill();
          this.stats.drawCalls++;

          if (arrow.doubleHeaded) {
            const startP1x = arrow.start.x + hLen * Math.cos(angle - hAngle);
            const startP1y = arrow.start.y + hLen * Math.sin(angle - hAngle);
            const startP2x = arrow.start.x + hLen * Math.cos(angle + hAngle);
            const startP2y = arrow.start.y + hLen * Math.sin(angle + hAngle);

            ctx.beginPath();
            ctx.moveTo(arrow.start.x, arrow.start.y);
            ctx.lineTo(startP1x, startP1y);
            ctx.lineTo(startP2x, startP2y);
            ctx.closePath();
            ctx.fill();
            this.stats.drawCalls++;
          }
        }
        ctx.restore();
        break;
      }

      case 'text': {
        const text = primitive as TextLabel;

        let entityScale = 1;
        if (entity) {
          const m = entity.transform.worldMatrix.data;
          entityScale = Math.hypot(m[0], m[1]) || 1;
        }
        const f = (this.fitScale || 1) * entityScale;

        // Dynamic cross-screen legibility compensation:
        // Ensures labels never shrink below readable threshold (12px) on mobile
        // while perfectly maintaining exact authored size on desktop (f >= 1.0)
        let effectiveFontSize = text.fontSize;
        if (text.responsive !== false && f > 0 && f < 1.0) {
          const minFloor = text.minScreenFontSize ?? Math.max(11, Math.min(12.5, text.fontSize * 0.85));
          const targetScreenSize = Math.max(minFloor, text.fontSize * Math.pow(f, 0.25));
          effectiveFontSize = targetScreenSize / f;
        }

        ctx.font = `${text.fontWeight} ${effectiveFontSize}px ${text.fontFamily}`;
        ctx.textAlign = text.align;
        ctx.textBaseline = text.baseline;

        const fontScaleFactor = effectiveFontSize / text.fontSize;

        if (text.background) {
          const metrics = ctx.measureText(text.text);
          const pad = text.padding * fontScaleFactor;
          const textW = metrics.width;
          const textH = effectiveFontSize;

          let bgX = 0;
          if (text.align === 'center') bgX = -textW * 0.5 - pad;
          else if (text.align === 'right') bgX = -textW - pad;
          else bgX = -pad;

          let bgY = 0;
          if (text.baseline === 'middle') bgY = -textH * 0.5 - pad;
          else if (text.baseline === 'bottom' || text.baseline === 'alphabetic') bgY = -textH - pad;
          else bgY = -pad;

          const cornerRadius = text.cornerRadius * fontScaleFactor;
          ctx.fillStyle = text.background;
          if (cornerRadius > 0 && typeof ctx.roundRect === 'function') {
            ctx.beginPath();
            ctx.roundRect(bgX, bgY, textW + pad * 2, textH + pad * 2, cornerRadius);
            ctx.fill();
          } else {
            ctx.fillRect(bgX, bgY, textW + pad * 2, textH + pad * 2);
          }
          this.stats.drawCalls++;
        }

        ctx.fillStyle = text.fill?.color ?? '#f8fafc';
        ctx.fillText(text.text, 0, 0);
        this.stats.drawCalls++;
        break;
      }

      case 'particles': {
        const p = primitive as Particles;
        const count = p.count;
        const pos = p.positions;
        const r = p.radius;
        const color = p.fill?.color ?? '#38bdf8';

        ctx.fillStyle = color;
        ctx.beginPath();
        for (let i = 0; i < count; i++) {
          const idx = i * 2;
          const px = pos[idx];
          const py = pos[idx + 1];
          ctx.moveTo(px + r, py);
          ctx.arc(px, py, r, 0, Math.PI * 2);
        }
        ctx.fill();
        this.stats.drawCalls++;
        break;
      }

      case 'polygon': {
        const poly = primitive as Polygon;
        if (poly.points.length < 3) break;

        ctx.save();
        if (poly.opacity !== undefined && poly.opacity !== 1.0) {
          ctx.globalAlpha *= poly.opacity;
        }

        ctx.beginPath();
        ctx.moveTo(poly.points[0].x, poly.points[0].y);
        for (let i = 1; i < poly.points.length; i++) {
          ctx.lineTo(poly.points[i].x, poly.points[i].y);
        }
        ctx.closePath();

        if (poly.fill) {
          ctx.fillStyle = poly.fill.color;
          ctx.fill();
          this.stats.drawCalls++;
        }

        if (poly.stroke) {
          ctx.strokeStyle = poly.stroke.color;
          ctx.lineWidth = poly.stroke.width;
          ctx.lineCap = poly.stroke.cap ?? 'round';
          ctx.lineJoin = poly.stroke.join ?? 'round';
          ctx.stroke();
          this.stats.drawCalls++;
        }

        ctx.restore();
        break;
      }

      case 'path': {
        const pathPrim = primitive as Path;
        if (pathPrim.points.length < 2) break;

        ctx.save();
        if (pathPrim.opacity !== undefined && pathPrim.opacity !== 1.0) {
          ctx.globalAlpha *= pathPrim.opacity;
        }

        const st = pathPrim.stroke;
        if (st?.dash && st.dash.length > 0) {
          ctx.setLineDash(st.dash);
        } else {
          ctx.setLineDash([]);
        }
        ctx.strokeStyle = st?.color ?? '#0ea5e9';
        ctx.lineWidth = st?.width ?? 3;
        ctx.lineCap = st?.cap ?? 'round';
        ctx.lineJoin = st?.join ?? 'round';

        ctx.beginPath();
        ctx.moveTo(pathPrim.points[0].x, pathPrim.points[0].y);

        if (pathPrim.points.length === 2) {
          ctx.lineTo(pathPrim.points[1].x, pathPrim.points[1].y);
        } else {
          // Smooth Catmull-Rom spline converted to cubic Bezier curves
          const pts = pathPrim.points;
          const n = pts.length;
          for (let i = 0; i < n - 1; i++) {
            const p0 = pts[i === 0 ? 0 : i - 1];
            const p1 = pts[i];
            const p2 = pts[i + 1];
            const p3 = pts[i + 2 < n ? i + 2 : n - 1];

            const cp1x = p1.x + (p2.x - p0.x) / 6;
            const cp1y = p1.y + (p2.y - p0.y) / 6;
            const cp2x = p2.x - (p3.x - p1.x) / 6;
            const cp2y = p2.y - (p3.y - p1.y) / 6;

            ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, p2.x, p2.y);
          }
        }

        if (pathPrim.closed) {
          ctx.closePath();
        }

        if (pathPrim.fill) {
          ctx.fillStyle = pathPrim.fill.color;
          ctx.fill();
          this.stats.drawCalls++;
        }

        ctx.stroke();
        this.stats.drawCalls++;
        ctx.restore();
        break;
      }

      default: {
        const handler = PrimitiveRegistry.getDrawHandler(primitive.type);
        if (handler) {
          handler(ctx, primitive, this.dpr, this.fitScale);
          this.stats.drawCalls++;
        } else if (typeof primitive.draw === 'function') {
          primitive.draw(ctx, this.dpr, this.fitScale);
          this.stats.drawCalls++;
        }
        break;
      }
    }
  }

  public endFrame(): void {
    this.stats.frameTimeMs = performance.now() - this.startTime;
  }

  public dispose(): void {
    this.ctx = null;
    this.canvas = null;
  }
}
