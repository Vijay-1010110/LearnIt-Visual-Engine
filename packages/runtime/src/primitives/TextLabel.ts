import { Primitive } from './Primitive';
import { AABB } from '../math/AABB';

export interface TextLabelOptions {
  text?: string;
  fontSize?: number;
  fontFamily?: string;
  fontWeight?: string;
  color?: string;
  align?: 'left' | 'center' | 'right';
  baseline?: 'top' | 'middle' | 'bottom' | 'alphabetic';
  background?: string;
  padding?: number;
  cornerRadius?: number;
  responsive?: boolean;
  minScreenFontSize?: number;
}

export class TextLabel extends Primitive {
  public readonly type = 'text';
  public text: string;
  public fontSize: number;
  public fontFamily: string;
  public fontWeight: string;
  public align: 'left' | 'center' | 'right';
  public baseline: 'top' | 'middle' | 'bottom' | 'alphabetic';
  public background: string | null;
  public padding: number;
  public cornerRadius: number;
  public responsive: boolean;
  public minScreenFontSize?: number;

  constructor(options: TextLabelOptions = {}) {
    super();
    this.text = options.text ?? '';
    this.fontSize = options.fontSize ?? 16;
    this.fontFamily = options.fontFamily ?? 'system-ui, -apple-system, sans-serif';
    this.fontWeight = options.fontWeight ?? '600';
    this.align = options.align ?? 'center';
    this.baseline = options.baseline ?? 'middle';
    this.background = options.background ?? null;
    this.padding = options.padding ?? 4;
    this.cornerRadius = options.cornerRadius ?? 4;
    this.responsive = options.responsive !== false; // Default true: adaptively legible across all screens
    this.minScreenFontSize = options.minScreenFontSize;

    this.fill = { color: options.color ?? '#f8fafc' }; // slate-50
    this.stroke = null;
  }

  public get font(): string {
    return `${this.fontWeight} ${this.fontSize}px ${this.fontFamily}`;
  }

  public getLocalBounds(out = new AABB()): AABB {
    // Fast estimation if canvas context is not immediately available
    // Approximate average char width ~ 0.6 * fontSize
    const approxWidth = (this.text.length * this.fontSize * 0.6) + this.padding * 2;
    const approxHeight = this.fontSize + this.padding * 2;

    let minX = 0;
    let maxX = approxWidth;
    if (this.align === 'center') {
      minX = -approxWidth * 0.5;
      maxX = approxWidth * 0.5;
    } else if (this.align === 'right') {
      minX = -approxWidth;
      maxX = 0;
    }

    let minY = 0;
    let maxY = approxHeight;
    if (this.baseline === 'middle') {
      minY = -approxHeight * 0.5;
      maxY = approxHeight * 0.5;
    } else if (this.baseline === 'bottom' || this.baseline === 'alphabetic') {
      minY = -approxHeight;
      maxY = 0;
    }

    return out.set(minX, minY, maxX, maxY);
  }
}
