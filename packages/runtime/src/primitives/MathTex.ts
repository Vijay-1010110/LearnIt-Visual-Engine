import katex from 'katex';
import { Primitive } from './Primitive';
import { AABB } from '../math/AABB';

export interface MathTexOptions {
  tex?: string;
  fontSize?: number;
  color?: string;
  displayMode?: boolean;
  background?: string;
  padding?: number;
  border?: string;
  borderRadius?: number;
  align?: 'left' | 'center' | 'right';
  opacity?: number;
}

/**
 * Ensures KaTeX CSS stylesheet is injected in the document head for mathematical typography.
 */
function ensureKaTeXStyles(): void {
  if (typeof document === 'undefined') return;
  const existing = document.getElementById('learnit-katex-style');
  if (existing) return;

  const link = document.createElement('link');
  link.id = 'learnit-katex-style';
  link.rel = 'stylesheet';
  link.href = 'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css';
  link.crossOrigin = 'anonymous';
  document.head.appendChild(link);
}

/**
 * Manages an HTML overlay layer positioned above the canvas for 100% crisp vector KaTeX mathematical equations.
 */
export class LatexOverlayManager {
  private container: HTMLDivElement | null = null;
  private activeElements: Map<string, HTMLDivElement> = new Map();

  constructor() {
    ensureKaTeXStyles();
  }

  public attach(canvas: HTMLCanvasElement): void {
    const parent = canvas.parentElement;
    if (!parent) return;

    // Ensure parent has relative or absolute positioning
    const parentStyle = window.getComputedStyle(parent);
    if (parentStyle.position === 'static') {
      parent.style.position = 'relative';
    }

    if (!this.container) {
      this.container = document.createElement('div');
      this.container.className = 'learnit-latex-overlay';
      this.container.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        overflow: hidden;
        z-index: 10;
      `;
      parent.appendChild(this.container);
    }
  }

  public updateElement(
    id: string | number,
    html: string,
    x: number,
    y: number,
    options: MathTexOptions
  ): void {
    if (!this.container) return;
    const key = String(id);

    let el = this.activeElements.get(key);
    if (!el) {
      el = document.createElement('div');
      el.id = `latex_${key}`;
      this.container.appendChild(el);
      this.activeElements.set(key, el);
    }

    el.innerHTML = html;

    const align = options.align ?? 'center';
    let translateX = '-50%';
    if (align === 'left') translateX = '0%';
    else if (align === 'right') translateX = '-100%';

    const bgStyle = options.background ? `background: ${options.background};` : '';
    const borderStyle = options.border ? `border: ${options.border};` : '';
    const pad = options.padding ?? 4;
    const radius = options.borderRadius ?? 6;
    const fontSize = options.fontSize ?? 18;
    const color = options.color ?? '#f8fafc';
    const opacity = options.opacity ?? 1.0;

    el.style.cssText = `
      position: absolute;
      left: ${x}px;
      top: ${y}px;
      transform: translate(${translateX}, -50%);
      font-size: ${fontSize}px;
      color: ${color};
      ${bgStyle}
      ${borderStyle}
      padding: ${pad}px ${pad * 1.5}px;
      border-radius: ${radius}px;
      opacity: ${opacity};
      line-height: 1.2;
      user-select: text;
      white-space: nowrap;
      box-shadow: ${options.background ? '0 4px 12px rgba(0,0,0,0.3)' : 'none'};
      transition: opacity 0.15s ease;
    `;
  }

  public removeElement(id: string | number): void {
    const key = String(id);
    const el = this.activeElements.get(key);
    if (el && el.parentElement) {
      el.parentElement.removeChild(el);
    }
    this.activeElements.delete(key);
  }

  public clear(): void {
    for (const el of this.activeElements.values()) {
      if (el.parentElement) el.parentElement.removeChild(el);
    }
    this.activeElements.clear();
  }

  public dispose(): void {
    this.clear();
    if (this.container && this.container.parentElement) {
      this.container.parentElement.removeChild(this.container);
      this.container = null;
    }
  }
}

/**
 * MathTex primitive: Compiles LaTeX expressions into high-DPI mathematical typography.
 */
export class MathTex extends Primitive {
  public readonly type = 'mathtex';
  public tex: string;
  public fontSize: number;
  public color: string;
  public displayMode: boolean;
  public background?: string;
  public padding: number;
  public border?: string;
  public borderRadius: number;
  public align: 'left' | 'center' | 'right';
  public renderedHtml: string = '';

  constructor(tex = '', options: MathTexOptions = {}) {
    super();
    this.tex = tex;
    this.fontSize = options.fontSize ?? 18;
    this.color = options.color ?? '#f8fafc';
    this.displayMode = options.displayMode ?? false;
    this.background = options.background;
    this.padding = options.padding ?? 4;
    this.border = options.border;
    this.borderRadius = options.borderRadius ?? 6;
    this.align = options.align ?? 'center';

    this.fill = { color: this.color };
    this.compile();
  }

  /**
   * Compiles LaTeX string into HTML via KaTeX.
   */
  public compile(): void {
    if (!this.tex) {
      this.renderedHtml = '';
      return;
    }

    try {
      this.renderedHtml = katex.renderToString(this.tex, {
        displayMode: this.displayMode,
        throwOnError: false,
        output: 'htmlAndMathml'
      });
    } catch {
      // Fallback to escaped plain text if KaTeX encounters parsing syntax error
      this.renderedHtml = `<span style="color: #ef4444; font-family: monospace;">[LaTeX Error: ${this.tex}]</span>`;
    }
  }

  public setTex(newTex: string): void {
    if (this.tex !== newTex) {
      this.tex = newTex;
      this.compile();
    }
  }

  public getLocalBounds(out = new AABB()): AABB {
    const approxWidth = this.tex.length * (this.fontSize * 0.7) + this.padding * 2;
    const approxHeight = this.fontSize * 1.5 + this.padding * 2;

    let minX = -approxWidth * 0.5;
    let maxX = approxWidth * 0.5;
    if (this.align === 'left') {
      minX = 0;
      maxX = approxWidth;
    } else if (this.align === 'right') {
      minX = -approxWidth;
      maxX = 0;
    }

    return out.set(minX, -approxHeight * 0.5, maxX, approxHeight * 0.5);
  }
}
