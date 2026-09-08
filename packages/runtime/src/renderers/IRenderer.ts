import { Scene } from '../core/Scene';

export interface RenderStats {
  drawCalls: number;
  primitiveCount: number;
  frameTimeMs: number;
}

/**
 * Common hardware-agnostic contract for all rendering backends
 * (Canvas 2D, WebGL 1/2, WebGPU).
 */
export interface IRenderer {
  readonly name: string;
  readonly stats: RenderStats;

  init(canvas: HTMLCanvasElement): void;
  resize(width: number, height: number, dpr?: number): void;
  beginFrame(clearColor?: string): void;
  renderScene(scene: Scene): void;
  endFrame(): void;
  dispose(): void;
}
