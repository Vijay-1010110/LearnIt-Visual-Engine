import { Scene } from './Scene';
import { IRenderer } from '../renderers/IRenderer';
import { Canvas2DRenderer } from '../renderers/Canvas2DRenderer';

export interface EngineOptions {
  canvas: HTMLCanvasElement;
  scene?: Scene;
  renderer?: IRenderer;
  autoResize?: boolean;
}

/**
 * Main application orchestrator managing the frame tick loop,
 * render cycles, resize observation, and renderer backend switching.
 */
export class Engine {
  public scene: Scene;
  public renderer: IRenderer;
  public canvas: HTMLCanvasElement;

  private isRunning = false;
  private rafId: number | null = null;
  private lastTime = 0;
  private resizeObserver: ResizeObserver | null = null;
  private resizeTarget: HTMLElement | HTMLCanvasElement | null = null;

  private tickCallbacks: Array<(dt: number) => void> = [];
  private canvasReplacedCallbacks: Array<(newCanvas: HTMLCanvasElement) => void> = [];

  constructor(options: EngineOptions) {
    this.canvas = options.canvas;
    this.scene = options.scene ?? new Scene();
    this.renderer = options.renderer ?? new Canvas2DRenderer();

    this.renderer.init(this.canvas);

    if (options.autoResize !== false) {
      this.setupAutoResize();
    }
  }

  public onCanvasReplaced(callback: (newCanvas: HTMLCanvasElement) => void): () => void {
    this.canvasReplacedCallbacks.push(callback);
    return () => {
      const idx = this.canvasReplacedCallbacks.indexOf(callback);
      if (idx !== -1) this.canvasReplacedCallbacks.splice(idx, 1);
    };
  }

  public setRenderer(newRenderer: IRenderer): void {
    if (this.renderer === newRenderer) return;

    this.renderer.dispose();

    // In browsers, an HTML5 canvas context cannot change its type ('2d' <-> 'webgl2') once initialized.
    // When changing renderer backend, replace the canvas element in the DOM with a clean clone
    // so getContext('webgl2') or getContext('2d') succeeds cleanly without returning null.
    if (typeof document !== 'undefined' && this.canvas && this.canvas.parentElement) {
      if (this.resizeObserver && this.resizeTarget) {
        this.resizeObserver.unobserve(this.resizeTarget);
      }
      const oldCanvas = this.canvas;
      const parent = oldCanvas.parentElement;
      if (parent) {
        const newCanvas = document.createElement('canvas');
        newCanvas.id = oldCanvas.id;
        newCanvas.className = oldCanvas.className;
        newCanvas.style.cssText = oldCanvas.style.cssText;
        newCanvas.width = oldCanvas.width;
        newCanvas.height = oldCanvas.height;

        parent.replaceChild(newCanvas, oldCanvas);
        this.canvas = newCanvas;

        this.resizeTarget = parent || this.canvas;
        if (this.resizeObserver) {
          this.resizeObserver.observe(this.resizeTarget);
        }

        for (const cb of this.canvasReplacedCallbacks) {
          cb(newCanvas);
        }
      }
    }

    this.renderer = newRenderer;
    this.renderer.init(this.canvas);
    this.handleResize();
  }

  public onTick(callback: (dt: number) => void): () => void {
    this.tickCallbacks.push(callback);
    return () => {
      const idx = this.tickCallbacks.indexOf(callback);
      if (idx !== -1) this.tickCallbacks.splice(idx, 1);
    };
  }

  public start(): void {
    if (this.isRunning) return;
    this.isRunning = true;
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  public stop(): void {
    this.isRunning = false;
    if (this.rafId !== null) {
      if (typeof cancelAnimationFrame !== 'undefined') {
        cancelAnimationFrame(this.rafId);
      }
      this.rafId = null;
    }
  }

  public step(dtSeconds: number): void {
    for (const cb of this.tickCallbacks) {
      cb(dtSeconds);
    }
    this.scene.update(dtSeconds);
    this.render();
  }

  public render(): void {
    this.renderer.beginFrame(this.scene.backgroundColor);
    this.renderer.renderScene(this.scene);
    this.renderer.endFrame();
  }

  private loop = (currentTime: number): void => {
    if (!this.isRunning) return;

    const dt = Math.min((currentTime - this.lastTime) / 1000, 0.1); // Clamp max dt to 100ms
    this.lastTime = currentTime;

    for (const cb of this.tickCallbacks) {
      cb(dt);
    }

    this.scene.update(dt);
    this.render();

    if (typeof requestAnimationFrame !== 'undefined') {
      this.rafId = requestAnimationFrame(this.loop);
    }
  };

  public resize(): void {
    this.handleResize();
  }

  private setupAutoResize(): void {
    this.resizeTarget = (typeof document !== 'undefined' && this.canvas.parentElement) || this.canvas;
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => {
        this.handleResize();
      });
      this.resizeObserver.observe(this.resizeTarget);
    } else if (typeof window !== 'undefined') {
      window.addEventListener('resize', this.handleResize);
    }
    this.handleResize();
  }

  private handleResize = (): void => {
    const target = this.resizeTarget || (typeof document !== 'undefined' && this.canvas.parentElement) || this.canvas;
    const rect = typeof target.getBoundingClientRect === 'function'
      ? target.getBoundingClientRect()
      : { width: this.canvas.width, height: this.canvas.height };
    const width = Math.floor(rect.width) || this.scene.width;
    const height = Math.floor(rect.height) || this.scene.height;
    const dpr = (typeof window !== 'undefined' && window.devicePixelRatio) || 1;

    this.renderer.resize(width, height, dpr);
    if (!this.isRunning) {
      this.render();
    }
  };

  public dispose(): void {
    this.stop();
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
      this.resizeTarget = null;
    } else if (typeof window !== 'undefined') {
      window.removeEventListener('resize', this.handleResize);
    }
    this.renderer.dispose();
  }
}
