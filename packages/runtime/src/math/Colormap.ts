export type RgbColor = [number, number, number];

export interface ColorStop {
  t: number; // In range [0, 1]
  color: RgbColor; // [R, G, B] each 0..255
}

/**
 * Colormap provides scientific and artistic color palettes,
 * 1D perceptual gradient sampling, and 3D hillshade diffuse lighting.
 */
export class Colormap {
  private static maps: Map<string, ColorStop[]> = new Map();
  private static initialized = false;

  public static initBuiltIns(): void {
    if (Colormap.initialized) return;
    Colormap.initialized = true;

    // 1. Spectral Sunset (Red -> Yellow -> Green -> Cyan -> Blue -> Magenta)
    Colormap.register('spectrum', [
      { t: 0.00, color: [239, 68, 68] },   // Red
      { t: 0.20, color: [249, 115, 22] },  // Orange
      { t: 0.40, color: [234, 179, 8] },   // Yellow
      { t: 0.60, color: [34, 197, 94] },   // Green
      { t: 0.80, color: [6, 182, 212] },   // Cyan
      { t: 1.00, color: [168, 85, 247] }   // Purple
    ]);

    // 2. Viridis (Matplotlib standard perceptual)
    Colormap.register('viridis', [
      { t: 0.00, color: [68, 1, 84] },
      { t: 0.25, color: [59, 82, 139] },
      { t: 0.50, color: [33, 145, 140] },
      { t: 0.75, color: [94, 201, 98] },
      { t: 1.00, color: [253, 231, 37] }
    ]);

    // 3. Plasma (Vibrant perceptual)
    Colormap.register('plasma', [
      { t: 0.00, color: [13, 8, 135] },
      { t: 0.25, color: [126, 3, 168] },
      { t: 0.50, color: [204, 71, 120] },
      { t: 0.75, color: [248, 149, 64] },
      { t: 1.00, color: [240, 249, 33] }
    ]);

    // 4. Ocean Depth
    Colormap.register('ocean', [
      { t: 0.00, color: [15, 23, 42] },
      { t: 0.25, color: [14, 116, 144] },
      { t: 0.50, color: [6, 182, 212] },
      { t: 0.75, color: [52, 211, 153] },
      { t: 1.00, color: [224, 242, 254] }
    ]);

    // 5. Sunset Heat
    Colormap.register('sunset', [
      { t: 0.00, color: [49, 10, 82] },
      { t: 0.30, color: [180, 24, 80] },
      { t: 0.65, color: [249, 115, 22] },
      { t: 1.00, color: [250, 204, 21] }
    ]);

    // 6. Turbo (Smooth perceptual rainbow)
    Colormap.register('turbo', [
      { t: 0.00, color: [48, 18, 59] },
      { t: 0.20, color: [70, 134, 251] },
      { t: 0.40, color: [27, 229, 181] },
      { t: 0.60, color: [164, 252, 60] },
      { t: 0.80, color: [251, 155, 38] },
      { t: 1.00, color: [122, 4, 3] }
    ]);

    // 7. Coolwarm (Diverging cold to warm)
    Colormap.register('coolwarm', [
      { t: 0.00, color: [59, 76, 192] },
      { t: 0.50, color: [221, 221, 221] },
      { t: 1.00, color: [180, 4, 38] }
    ]);
  }

  /**
   * Register a custom colormap palette.
   */
  public static register(name: string, stops: ColorStop[]): void {
    const sorted = [...stops].sort((a, b) => a.t - b.t);
    Colormap.maps.set(name.toLowerCase(), sorted);
  }

  public static listNames(): string[] {
    if (!Colormap.initialized) Colormap.initBuiltIns();
    return Array.from(Colormap.maps.keys());
  }

  /**
   * Sample the colormap at normalized value t in [0, 1], returning [R, G, B].
   */
  public static sampleRgb(name: string, t: number): RgbColor {
    if (!Colormap.initialized) Colormap.initBuiltIns();

    const stops = Colormap.maps.get(name.toLowerCase()) ?? Colormap.maps.get('spectrum')!;
    const clampedT = Math.max(0, Math.min(1, t));

    if (clampedT <= stops[0].t) return [...stops[0].color];
    if (clampedT >= stops[stops.length - 1].t) return [...stops[stops.length - 1].color];

    for (let i = 0; i < stops.length - 1; i++) {
      const s0 = stops[i];
      const s1 = stops[i + 1];
      if (clampedT >= s0.t && clampedT <= s1.t) {
        const span = s1.t - s0.t;
        const localT = span > 0 ? (clampedT - s0.t) / span : 0;
        const r = Math.round(s0.color[0] + (s1.color[0] - s0.color[0]) * localT);
        const g = Math.round(s0.color[1] + (s1.color[1] - s0.color[1]) * localT);
        const b = Math.round(s0.color[2] + (s1.color[2] - s0.color[2]) * localT);
        return [r, g, b];
      }
    }

    return [255, 255, 255];
  }

  /**
   * Sample the colormap at normalized value t, returning a CSS rgb() string.
   */
  public static sample(name: string, t: number): string {
    const [r, g, b] = Colormap.sampleRgb(name, t);
    return `rgb(${r}, ${g}, ${b})`;
  }

  /**
   * Sample the colormap at normalized value t, returning a hex color string (#rrggbb).
   */
  public static sampleHex(name: string, t: number): string {
    const [r, g, b] = Colormap.sampleRgb(name, t);
    const hex = ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
    return `#${hex}`;
  }

  /**
   * Sample the colormap with 3D diffuse hillshade normal lighting.
   *
   * @param name Palette name
   * @param t Normalized value [0, 1]
   * @param normal Surface normal vector [nx, ny, nz]
   * @param lightDir Normalized light vector [lx, ly, lz] (defaults to [0.42, -0.56, 0.71])
   * @param ambient Ambient light factor (default: 0.38)
   * @param diffuse Diffuse light factor (default: 0.62)
   */
  public static sampleWithLighting(
    name: string,
    t: number,
    normal?: [number, number, number],
    lightDir: [number, number, number] = [0.42, -0.56, 0.71],
    ambient = 0.38,
    diffuse = 0.62
  ): string {
    const [r, g, b] = Colormap.sampleRgb(name, t);
    if (!normal) return `rgb(${r}, ${g}, ${b})`;

    const dot = normal[0] * lightDir[0] + normal[1] * lightDir[1] + normal[2] * lightDir[2];
    const shade = Math.max(0.0, Math.min(1.4, ambient + diffuse * Math.max(0, dot)));

    const lr = Math.min(255, Math.round(r * shade));
    const lg = Math.min(255, Math.round(g * shade));
    const lb = Math.min(255, Math.round(b * shade));
    return `rgb(${lr}, ${lg}, ${lb})`;
  }

  /**
   * Returns a CSS linear-gradient representation of the palette.
   */
  public static toCssGradient(name: string, angle = 'to right'): string {
    if (!Colormap.initialized) Colormap.initBuiltIns();
    const stops = Colormap.maps.get(name.toLowerCase()) ?? Colormap.maps.get('spectrum')!;
    const stopStrings = stops.map(s => `rgb(${s.color[0]}, ${s.color[1]}, ${s.color[2]}) ${Math.round(s.t * 100)}%`);
    return `linear-gradient(${angle}, ${stopStrings.join(', ')})`;
  }
}

Colormap.initBuiltIns();
