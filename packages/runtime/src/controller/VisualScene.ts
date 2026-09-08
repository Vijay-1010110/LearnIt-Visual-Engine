import { Engine } from '../core/Engine';
import { Scene, SceneOptions } from '../core/Scene';
import { Entity } from '../core/Entity';
import { FluentEntity } from './FluentEntity';
import { Timeline } from '../animation/Timeline';
import {
  Tween,
  TweenOptions,
  fadeIn as fnFadeIn,
  fadeOut as fnFadeOut,
  moveTo as fnMoveTo,
  scaleTo as fnScaleTo,
  rotateTo as fnRotateTo,
  customAnimation
} from '../animation/Tween';
import { Circle, CircleOptions } from '../primitives/Circle';
import { Rectangle, RectangleOptions } from '../primitives/Rectangle';
import { Line, LineOptions } from '../primitives/Line';
import { Arrow, ArrowOptions } from '../primitives/Arrow';
import { TextLabel, TextLabelOptions } from '../primitives/TextLabel';
import { Particles, ParticlesOptions } from '../primitives/Particles';
import { CoordinatePlane, CoordinatePlaneOptions } from '../primitives/CoordinatePlane';
import { ComplexPlane, ComplexPlaneOptions } from '../primitives/ComplexPlane';
import { MathTex, MathTexOptions, LatexOverlayManager } from '../primitives/MathTex';
import { Asset, AssetOptions } from '../primitives/Asset';
import { IRenderer } from '../renderers/IRenderer';
import { Canvas2DRenderer } from '../renderers/Canvas2DRenderer';

export interface VisualSceneOptions extends SceneOptions {
  renderer?: IRenderer;
  autoResize?: boolean;
}

/**
 * Manim-inspired high-level Director and Scene Controller.
 * Enables creating educational visuals and animations with simple, concise lines of code.
 */
export class VisualScene {
  public readonly scene: Scene;
  public readonly engine: Engine;
  public readonly timeline: Timeline;
  public readonly latexOverlay = new LatexOverlayManager();

  private totalTime = 0;
  private loopUpdaters: Array<(dt: number, totalTime: number) => void> = [];
  private latexEntries: Map<string, { entity: Entity; mathTex: MathTex; options: MathTexOptions }> = new Map();

  constructor(canvas: HTMLCanvasElement, options: VisualSceneOptions = {}) {
    this.scene = new Scene(options);
    this.timeline = new Timeline();

    const renderer = options.renderer ?? new Canvas2DRenderer();
    this.engine = new Engine({
      canvas,
      scene: this.scene,
      renderer,
      autoResize: options.autoResize ?? true
    });

    if (typeof document !== 'undefined') {
      this.latexOverlay.attach(canvas);
      this.engine.onCanvasReplaced((newCanvas) => {
        this.latexOverlay.attach(newCanvas);
      });
    }

    // Wire up engine loop to drive timeline, custom loop updaters, and LaTeX overlay sync
    this.engine.onTick((dt: number) => {
      this.totalTime += dt;
      this.timeline.update(dt);
      this.syncLatexElements();
      for (const updater of this.loopUpdaters) {
        updater(dt, this.totalTime);
      }
    });

    this.engine.start();
  }

  private syncLatexElements(): void {
    for (const [id, entry] of this.latexEntries.entries()) {
      const pos = entry.entity.transform.position;
      this.latexOverlay.updateElement(
        id,
        entry.mathTex.renderedHtml,
        pos.x,
        pos.y,
        { ...entry.options, opacity: entry.entity.opacity }
      );
    }
  }

  // ==========================================
  // Fluent Primitive Constructors
  // ==========================================

  public circle(options: CircleOptions & { name?: string } = {}): FluentEntity {
    const entity = this.scene.createEntity(options.name ?? 'Circle');
    const prim = new Circle(options);
    entity.addPrimitive(prim);
    return new FluentEntity(entity);
  }

  public rectangle(options: RectangleOptions & { name?: string } = {}): FluentEntity {
    const entity = this.scene.createEntity(options.name ?? 'Rectangle');
    const prim = new Rectangle(options);
    entity.addPrimitive(prim);
    return new FluentEntity(entity);
  }

  public line(options: LineOptions & { name?: string } = {}): FluentEntity {
    const entity = this.scene.createEntity(options.name ?? 'Line');
    const prim = new Line(options);
    entity.addPrimitive(prim);
    return new FluentEntity(entity);
  }

  public arrow(options: ArrowOptions & { name?: string } = {}): FluentEntity {
    const entity = this.scene.createEntity(options.name ?? 'Arrow');
    const prim = new Arrow(options);
    entity.addPrimitive(prim);
    return new FluentEntity(entity);
  }

  public text(
    textContent: string,
    options: Omit<TextLabelOptions, 'text'> & { name?: string } = {}
  ): FluentEntity {
    const entity = this.scene.createEntity(options.name ?? 'TextLabel');
    const prim = new TextLabel({ text: textContent, ...options });
    entity.addPrimitive(prim);
    return new FluentEntity(entity);
  }

  public particles(options: ParticlesOptions & { name?: string }): FluentEntity {
    const entity = this.scene.createEntity(options.name ?? 'Particles');
    const prim = new Particles(options);
    entity.addPrimitive(prim);
    return new FluentEntity(entity);
  }

  public asset(model: string, options: AssetOptions & { name?: string } = {}): FluentEntity {
    const entity = this.scene.createEntity(options.name ?? `Asset_${model}`);
    const prim = new Asset({ ...options, model });
    entity.addPrimitive(prim);
    return new FluentEntity(entity);
  }

  public group(name?: string): FluentEntity {
    const entity = this.scene.createEntity(name ?? 'Group');
    return new FluentEntity(entity);
  }

  public latex(tex: string, options: MathTexOptions & { name?: string } = {}): FluentEntity {
    const name = options.name ?? `MathTex_${Math.random().toString(36).slice(2, 7)}`;
    const entity = this.scene.createEntity(name);
    const mathTex = new MathTex(tex, options);
    entity.addPrimitive(mathTex);

    const key = String(entity.id);
    this.latexEntries.set(key, { entity, mathTex, options });

    // Initial position update
    const pos = entity.transform.position;
    this.latexOverlay.updateElement(key, mathTex.renderedHtml, pos.x, pos.y, options);

    return new FluentEntity(entity);
  }

  public math(tex: string, options: MathTexOptions & { name?: string } = {}): FluentEntity {
    return this.latex(tex, options);
  }

  public removeLatex(entityId: string | number): void {
    const key = String(entityId);
    const entry = this.latexEntries.get(key);
    if (entry) {
      entry.entity.removeFromParent();
      this.latexEntries.delete(key);
    }
    this.latexOverlay.removeElement(key);
  }

  public clearLatex(): void {
    for (const [key, entry] of this.latexEntries.entries()) {
      entry.entity.removeFromParent();
      this.latexOverlay.removeElement(key);
    }
    this.latexEntries.clear();
  }

  public coordinatePlane(options: CoordinatePlaneOptions = {}): CoordinatePlane {
    const plane = new CoordinatePlane(options);
    plane.addToScene(this.scene);
    return plane;
  }

  public complexPlane(options: ComplexPlaneOptions = {}): ComplexPlane {
    const plane = new ComplexPlane(options);
    plane.addToScene(this.scene);
    return plane;
  }

  // ==========================================
  // Manim-Style Animation Dispatchers
  // ==========================================

  public fadeIn(target: FluentEntity | Entity, options: TweenOptions = {}): Tween {
    const entity = target instanceof FluentEntity ? target.entity : target;
    return fnFadeIn(entity, options);
  }

  public fadeOut(target: FluentEntity | Entity, options: TweenOptions = {}): Tween {
    const entity = target instanceof FluentEntity ? target.entity : target;
    return fnFadeOut(entity, options);
  }

  public moveTo(
    target: FluentEntity | Entity,
    targetPos: [number, number],
    options: TweenOptions = {}
  ): Tween {
    const entity = target instanceof FluentEntity ? target.entity : target;
    return fnMoveTo(entity, targetPos, options);
  }

  public scaleTo(
    target: FluentEntity | Entity,
    scale: number | [number, number],
    options: TweenOptions = {}
  ): Tween {
    const entity = target instanceof FluentEntity ? target.entity : target;
    return fnScaleTo(entity, scale, options);
  }

  public rotateTo(
    target: FluentEntity | Entity,
    radians: number,
    options: TweenOptions = {}
  ): Tween {
    const entity = target instanceof FluentEntity ? target.entity : target;
    return fnRotateTo(entity, radians, options);
  }

  public animate(
    updater: (progress: number) => void,
    options: TweenOptions = {}
  ): Tween {
    return customAnimation(updater, options);
  }

  /**
   * Plays animations in parallel (like Manim's self.play(...)).
   * Returns a promise that resolves when all animations finish.
   */
  public play(...tweens: Tween[]): Promise<void[]> {
    return this.timeline.play(...tweens);
  }

  /**
   * Plays animations sequentially.
   */
  public sequence(...tweens: Tween[]): Promise<void> {
    return this.timeline.sequence(...tweens);
  }

  /**
   * Pauses timeline for a duration in seconds (like Manim's self.wait(t)).
   */
  public wait(seconds: number): Promise<void> {
    return this.timeline.wait(seconds);
  }

  // ==========================================
  // Procedural Loop & Lifecycle Hooks
  // ==========================================

  /**
   * Registers a procedural animation / simulation updater hook.
   */
  public loop(callback: (dt: number, totalTime: number) => void): () => void {
    this.loopUpdaters.push(callback);
    return () => {
      const idx = this.loopUpdaters.indexOf(callback);
      if (idx !== -1) this.loopUpdaters.splice(idx, 1);
    };
  }

  public get canvas(): HTMLCanvasElement {
    return this.engine.canvas;
  }

  public onCanvasReplaced(callback: (newCanvas: HTMLCanvasElement) => void): () => void {
    return this.engine.onCanvasReplaced(callback);
  }

  public setRenderer(renderer: IRenderer): void {
    this.engine.setRenderer(renderer);
  }

  public pause(): void {
    this.timeline.isPaused = true;
  }

  public resume(): void {
    this.timeline.isPaused = false;
  }

  public dispose(): void {
    this.latexOverlay.dispose();
    this.latexEntries.clear();
    this.engine.dispose();
    this.timeline.clear();
    this.loopUpdaters = [];
  }
}

/**
 * 1-line factory function to create a new VisualScene controller.
 */
export function createVisualScene(
  canvas: HTMLCanvasElement,
  options?: VisualSceneOptions
): VisualScene {
  return new VisualScene(canvas, options);
}
