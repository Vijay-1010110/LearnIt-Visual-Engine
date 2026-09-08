import { SceneIR } from '../parser/SceneIR';
import { SceneParser, ParsedSceneResult } from '../parser/SceneParser';
import { Engine } from '../core/Engine';
import { Canvas2DRenderer } from '../renderers/Canvas2DRenderer';
import { WebGLRenderer } from '../renderers/WebGLRenderer';
import { VisualScene, createVisualScene } from '../controller/VisualScene';
import { CourseIR, CourseRunnerOptions } from '../course/CourseIR';
import { CourseRunner } from '../course/CourseRunner';
import { PrimitiveRegistry, PrimitiveFactory, DrawHandler } from '../primitives/PrimitiveRegistry';
import { AssetLibrary } from '../assets/AssetLibrary';
import type { AssetModelDefinition } from '../assets/AssetModels';

export interface EmbedOptions {
  scene: SceneIR | string;
  width?: number;
  height?: number;
  backgroundColor?: string;
  renderer?: 'canvas2d' | 'webgl';
  autoResize?: boolean;
  controls?: boolean;
  onReady?: (instance: EmbedResult) => void;
}

export interface EmbedResult {
  container: HTMLElement;
  canvas: HTMLCanvasElement;
  engine: Engine;
  parsedScene: ParsedSceneResult;
  applyState: (stateName: string) => boolean;
  getEntity: (entityId: string) => import('../core/Entity').Entity | undefined;
  setParameter: (name: string, value: any) => boolean;
  render: () => void;
  dispose: () => void;
}

/**
 * Top-level Embed SDK providing one-liner integration for external websites,
 * course platforms, documentation sites, and frameworks.
 */
export class LearnItSDK {
  public readonly version = '0.1.0';

  /**
   * Embeds an interactive visual simulation into any HTML container element or selector.
   */
  public async embed(
    target: HTMLElement | string,
    options: EmbedOptions
  ): Promise<EmbedResult> {
    const container = typeof target === 'string' ? (document.querySelector(target) as HTMLElement) : target;
    if (!container) {
      throw new Error(`[LearnIt] Target container not found: ${target}`);
    }

    container.innerHTML = '';
    container.style.position = container.style.position || 'relative';
    container.style.overflow = 'hidden';

    // Create Canvas
    const canvas = document.createElement('canvas');
    canvas.style.cssText = `
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      max-width: 100%;
      max-height: 100%;
      display: block;
    `;
    container.appendChild(canvas);

    // Fetch scene IR if passed as URL string
    let sceneIR: SceneIR;
    if (typeof options.scene === 'string') {
      const res = await fetch(options.scene);
      if (!res.ok) throw new Error(`HTTP ${res.status} loading scene from ${options.scene}`);
      sceneIR = await res.json();
    } else {
      sceneIR = options.scene;
    }

    // Override background / dimensions if specified in options
    if (options.backgroundColor) {
      sceneIR.backgroundColor = options.backgroundColor;
    }
    if (options.width && options.height) {
      sceneIR.dimensions = { width: options.width, height: options.height };
    }

    const parsedScene = SceneParser.parse(sceneIR);

    const renderer = options.renderer === 'webgl' ? new WebGLRenderer() : new Canvas2DRenderer();
    const engine = new Engine({
      canvas,
      scene: parsedScene.scene,
      renderer,
      autoResize: options.autoResize !== false
    });

    engine.start();

    // Optional Quick Controls Bar
    if (options.controls && sceneIR.states && Object.keys(sceneIR.states).length > 0) {
      const bar = document.createElement('div');
      bar.style.cssText = `
        position: absolute;
        bottom: 12px;
        left: 50%;
        transform: translateX(-50%);
        background: rgba(18, 24, 38, 0.85);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        border: 1px solid rgba(255, 255, 255, 0.12);
        border-radius: 24px;
        padding: 3px 4px;
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        max-width: 90%;
        gap: 2px;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.35);
        z-index: 10;
      `;
      const buttons: HTMLButtonElement[] = [];
      const stateKeys = Object.keys(sceneIR.states);
      for (let i = 0; i < stateKeys.length; i++) {
        const stateName = stateKeys[i];
        const stateObj = sceneIR.states[stateName];
        const stateLabel = (stateObj && typeof stateObj === 'object' && (stateObj as any).name)
          ? (stateObj as any).name
          : stateName;

        const btn = document.createElement('button');
        btn.textContent = stateLabel;
        btn.style.cssText = `
          background: ${i === 0 ? 'rgba(56, 189, 248, 0.18)' : 'transparent'};
          border: 1px solid ${i === 0 ? 'rgba(56, 189, 248, 0.35)' : 'transparent'};
          color: ${i === 0 ? '#38bdf8' : '#94a3b8'};
          font-size: 0.72rem;
          font-family: inherit;
          font-weight: 600;
          padding: 4px 12px;
          border-radius: 18px;
          cursor: pointer;
          transition: all 0.15s ease;
          white-space: nowrap;
        `;
        btn.addEventListener('mouseenter', () => {
          if (!btn.classList.contains('active')) {
            btn.style.color = '#e2e8f0';
          }
        });
        btn.addEventListener('mouseleave', () => {
          if (!btn.classList.contains('active')) {
            btn.style.color = '#94a3b8';
          }
        });
        btn.addEventListener('click', () => {
          buttons.forEach(b => {
            b.classList.remove('active');
            b.style.background = 'transparent';
            b.style.borderColor = 'transparent';
            b.style.color = '#94a3b8';
          });
          btn.classList.add('active');
          btn.style.background = 'rgba(56, 189, 248, 0.18)';
          btn.style.borderColor = 'rgba(56, 189, 248, 0.35)';
          btn.style.color = '#38bdf8';
          parsedScene.applyState(stateName);
          engine.render();
        });
        if (i === 0) btn.classList.add('active');
        buttons.push(btn);
        bar.appendChild(btn);
      }
      container.appendChild(bar);
    }

    const parameters = new Map<string, any>();

    const result: EmbedResult = {
      container,
      canvas,
      engine,
      parsedScene,
      applyState: (stateName: string) => {
        const ok = parsedScene.applyState(stateName);
        if (ok) engine.render();
        return ok;
      },
      getEntity: (entityId: string) => {
        return parsedScene.entityMap.get(entityId);
      },
      setParameter: (name: string, value: any) => {
        parameters.set(name, value);
        // If entity with this name exists and value is number/object, update transform or primitive
        const entity = parsedScene.entityMap.get(name);
        if (entity) {
          if (typeof value === 'number') {
            if (entity.primitives && entity.primitives.length > 0) {
              const prim: any = entity.primitives[0];
              if ('width' in prim) prim.width = value;
              else if ('radius' in prim) prim.radius = value;
            }
          }
        }
        parsedScene.scene.update(0);
        engine.render();
        return true;
      },
      render: () => {
        parsedScene.scene.update(0);
        engine.render();
      },
      dispose: () => {
        engine.dispose();
        container.innerHTML = '';
      }
    };

    if (options.onReady) {
      try {
        options.onReady(result);
      } catch (err) {
        console.error('[LearnIt] Error in onReady callback:', err);
      }
    }

    return result;
  }

  /**
   * Mounts a full-featured interactive Course Player with lessons, steps, and checkpoints.
   */
  public createCourse(
    target: HTMLElement | string,
    courseOrUrl: CourseIR | string,
    options?: CourseRunnerOptions
  ): CourseRunner {
    return new CourseRunner(target, courseOrUrl, options);
  }

  /**
   * Fluent VisualScene constructor for programmatic scene building.
   */
  public createVisual(
    canvasOrContainer: HTMLCanvasElement | HTMLElement | string,
    options?: any
  ): VisualScene {
    let canvas: HTMLCanvasElement;
    if (typeof canvasOrContainer === 'string') {
      const el = document.querySelector(canvasOrContainer);
      if (el instanceof HTMLCanvasElement) {
        canvas = el;
      } else if (el instanceof HTMLElement) {
        canvas = document.createElement('canvas');
        canvas.style.cssText = 'width: 100%; height: 100%; display: block;';
        el.appendChild(canvas);
      } else {
        throw new Error(`[LearnIt] Element not found: ${canvasOrContainer}`);
      }
    } else if (canvasOrContainer instanceof HTMLCanvasElement) {
      canvas = canvasOrContainer;
    } else {
      canvas = document.createElement('canvas');
      canvas.style.cssText = 'width: 100%; height: 100%; display: block;';
      canvasOrContainer.appendChild(canvas);
    }

    return createVisualScene(canvas, options);
  }

  /**
   * Parses a declarative SceneIR into an executable Scene.
   */
  public parseScene(input: SceneIR | string): ParsedSceneResult {
    return SceneParser.parse(input);
  }

  /**
   * Registers custom visual primitives into the engine.
   */
  public registerCustomPrimitive(
    type: string,
    factory: PrimitiveFactory,
    drawHandler?: DrawHandler
  ): void {
    PrimitiveRegistry.register(type, factory, drawHandler);
  }

  /**
   * Reference to the built-in Asset Library.
   */
  public readonly assets = AssetLibrary;

  /**
   * Registers a custom vector model into the Asset Library.
   */
  public registerAssetModel(def: AssetModelDefinition): void {
    AssetLibrary.register(def);
  }
}

/**
 * Global LearnIt singleton instance.
 */
export const LearnIt = new LearnItSDK();

// Attach to window if in browser environment
if (typeof window !== 'undefined') {
  (window as any).LearnIt = LearnIt;
}
