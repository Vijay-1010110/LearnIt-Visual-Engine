import { Primitive } from './Primitive';
import { Circle } from './Circle';
import { Rectangle } from './Rectangle';
import { Line } from './Line';
import { Arrow } from './Arrow';
import { TextLabel } from './TextLabel';
import { Polygon } from './Polygon';
import { Path } from './Path';
import { MathTex } from './MathTex';
import { Asset } from './Asset';
import { ParabolicArc } from './ParabolicArc';

export type PrimitiveFactory<T extends Primitive = Primitive> = (def: any) => T | null;
export type DrawHandler<T extends Primitive = Primitive> = (ctx: CanvasRenderingContext2D, primitive: T, dpr: number) => void;

export interface PrimitiveRegistration<T extends Primitive = Primitive> {
  factory: PrimitiveFactory<T>;
  drawHandler?: DrawHandler<T>;
}

/**
 * Open-Closed Primitive Registry.
 * Allows core and third-party extensions to register custom shapes,
 * math plots, vector fields, and SVG/LaTeX elements without modifying the core parser.
 */
export class PrimitiveRegistry {
  private static registrations: Map<string, PrimitiveRegistration> = new Map();
  private static initialized = false;

  public static initBuiltIns(): void {
    if (PrimitiveRegistry.initialized) return;
    PrimitiveRegistry.initialized = true;

    PrimitiveRegistry.register('circle', (def: any) => new Circle({
      radius: def.radius,
      fill: def.fill,
      stroke: def.stroke,
      strokeWidth: def.strokeWidth
    }));

    PrimitiveRegistry.register('rectangle', (def: any) => new Rectangle({
      width: def.width,
      height: def.height,
      cornerRadius: def.cornerRadius,
      anchor: def.anchor,
      fill: def.fill,
      stroke: def.stroke,
      strokeWidth: def.strokeWidth
    }));

    PrimitiveRegistry.register('line', (def: any) => new Line({
      start: def.start,
      end: def.end,
      color: def.color,
      width: def.width,
      dash: def.dash,
      cap: def.cap
    }));

    PrimitiveRegistry.register('arrow', (def: any) => new Arrow({
      start: def.start,
      end: def.end,
      color: def.color,
      width: def.width,
      headLength: def.headLength,
      doubleHeaded: def.doubleHeaded
    }));

    PrimitiveRegistry.register('text', (def: any) => new TextLabel({
      text: def.text,
      fontSize: def.fontSize,
      fontFamily: def.fontFamily,
      fontWeight: def.fontWeight,
      color: def.color,
      background: def.background,
      padding: def.padding,
      cornerRadius: def.cornerRadius,
      align: def.align,
      baseline: def.baseline,
      responsive: def.responsive,
      minScreenFontSize: def.minScreenFontSize
    }));

    PrimitiveRegistry.register('polygon', (def: any) => new Polygon({
      points: def.points,
      fill: def.fill,
      stroke: def.stroke,
      strokeWidth: def.strokeWidth,
      opacity: def.opacity
    }));

    PrimitiveRegistry.register('path', (def: any) => new Path({
      points: def.points,
      color: def.color,
      stroke: def.stroke,
      width: def.width,
      strokeWidth: def.strokeWidth,
      dash: def.dash,
      cap: def.cap,
      join: def.join,
      fill: def.fill,
      closed: def.closed,
      opacity: def.opacity
    }));

    PrimitiveRegistry.register('mathtex', (def: any) => new MathTex(def.tex, {
      fontSize: def.fontSize,
      color: def.color,
      displayMode: def.displayMode,
      background: def.background,
      padding: def.padding,
      border: def.border,
      borderRadius: def.borderRadius,
      align: def.align,
      opacity: def.opacity
    }));

    PrimitiveRegistry.register('asset', (def: any) => new Asset(def));
    PrimitiveRegistry.register('parabolic_arc', (def: any) => new ParabolicArc(def));
  }

  public static register(type: string, registration: PrimitiveRegistration | PrimitiveFactory): void {
    const key = type.toLowerCase();
    if (typeof registration === 'function') {
      PrimitiveRegistry.registrations.set(key, { factory: registration });
    } else {
      PrimitiveRegistry.registrations.set(key, registration);
    }
  }

  public static create(def: { type: string; [key: string]: any }): Primitive | null {
    if (!PrimitiveRegistry.initialized) {
      PrimitiveRegistry.initBuiltIns();
    }
    if (!def || !def.type) return null;
    const reg = PrimitiveRegistry.registrations.get(def.type.toLowerCase());
    if (reg) {
      return reg.factory(def);
    }
    return null;
  }

  public static getDrawHandler(type: string): DrawHandler | undefined {
    if (!PrimitiveRegistry.initialized) {
      PrimitiveRegistry.initBuiltIns();
    }
    return PrimitiveRegistry.registrations.get(type.toLowerCase())?.drawHandler;
  }

  public static has(type: string): boolean {
    if (!PrimitiveRegistry.initialized) {
      PrimitiveRegistry.initBuiltIns();
    }
    return PrimitiveRegistry.registrations.has(type.toLowerCase());
  }

  public static listRegisteredTypes(): string[] {
    if (!PrimitiveRegistry.initialized) {
      PrimitiveRegistry.initBuiltIns();
    }
    return Array.from(PrimitiveRegistry.registrations.keys());
  }
}

// Auto-initialize built-ins upon module import
PrimitiveRegistry.initBuiltIns();
