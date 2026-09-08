import { AABB } from '../math/AABB';

export interface StrokeStyle {
  color: string;
  width: number;
  dash?: number[];
  cap?: 'butt' | 'round' | 'square';
  join?: 'miter' | 'round' | 'bevel';
}

export interface FillStyle {
  color: string;
}

export abstract class Primitive {
  public abstract readonly type: string;
  public visible = true;
  public opacity = 1.0;
  public fill: FillStyle | null = { color: '#3b82f6' };
  public stroke: StrokeStyle | null = null;

  public abstract getLocalBounds(out?: AABB): AABB;
}
