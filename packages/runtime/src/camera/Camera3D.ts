export type ProjectionMode = 'orthographic' | 'perspective';

export interface Camera3DOptions {
  yaw?: number;        // Azimuth angle in degrees (default: 42)
  pitch?: number;      // Elevation angle in degrees (default: 30)
  roll?: number;       // In-plane rotation in degrees (default: 0)
  panX?: number;       // Viewport horizontal offset in pixels (default: 0)
  panY?: number;       // Viewport vertical offset in pixels (default: 0)
  zoom?: number;       // Scale multiplier (default: 1.0)
  scale?: number;      // Base units to pixels scale (default: 54)
  center?: [number, number]; // Screen projection origin [cx, cy] (default: [640, 360])
  projection?: ProjectionMode; // 'orthographic' | 'perspective' (default: 'orthographic')
  fov?: number;        // Perspective depth divisor in pixels (default: 800)
}

/**
 * Camera3D provides unified 3D-to-2D projection, view transforms,
 * and normal transformations for math graphs, surfaces, and vector fields.
 */
export class Camera3D {
  public yaw: number;
  public pitch: number;
  public roll: number;
  public panX: number;
  public panY: number;
  public zoom: number;
  public scale: number;
  public center: [number, number];
  public projection: ProjectionMode;
  public fov: number;

  private defaultOptions: Camera3DOptions;

  constructor(options: Camera3DOptions = {}) {
    this.defaultOptions = { ...options };
    this.yaw = options.yaw ?? 42;
    this.pitch = options.pitch ?? 30;
    this.roll = options.roll ?? 0;
    this.panX = options.panX ?? 0;
    this.panY = options.panY ?? 0;
    this.zoom = options.zoom ?? 1.0;
    this.scale = options.scale ?? 54;
    this.center = options.center ? [...options.center] : [640, 360];
    this.projection = options.projection ?? 'orthographic';
    this.fov = options.fov ?? 800;
  }

  /**
   * Project a 3D coordinate (x, y, z) to screen space [screenX, screenY, depth].
   * Coordinate system: X is right, Y is forward/depth, Z is up.
   */
  public project(x: number, y: number, z: number): [number, number, number] {
    const radYaw = (this.yaw * Math.PI) / 180;
    const radPitch = (this.pitch * Math.PI) / 180;

    // 1. Rotate around Z (Yaw)
    const xr = x * Math.cos(radYaw) - y * Math.sin(radYaw);
    const yr = x * Math.sin(radYaw) + y * Math.cos(radYaw);
    const zr = z;

    // 2. Rotate around camera horizontal axis (Pitch elevation)
    const xCam = xr;
    const yCam = yr * Math.sin(radPitch) - zr * Math.cos(radPitch);
    const depth = yr * Math.cos(radPitch) + zr * Math.sin(radPitch);

    // 3. Screen scale and origin
    const S = this.scale * this.zoom;
    const cx = this.center[0] + this.panX;
    const cy = this.center[1] + this.panY;

    if (this.projection === 'perspective') {
      const fov = this.fov;
      const perspectiveScale = fov / Math.max(1, fov + depth);
      const sx = cx + xCam * S * perspectiveScale;
      const sy = cy + yCam * S * perspectiveScale;
      return [sx, sy, depth];
    } else {
      const sx = cx + xCam * S;
      const sy = cy + yCam * S;
      return [sx, sy, depth];
    }
  }

  /**
   * Transforms a 3D normal vector by the camera rotation matrix.
   */
  public rotateNormal(nx: number, ny: number, nz: number): [number, number, number] {
    const radYaw = (this.yaw * Math.PI) / 180;
    const radPitch = (this.pitch * Math.PI) / 180;

    const xr = nx * Math.cos(radYaw) - ny * Math.sin(radYaw);
    const yr = nx * Math.sin(radYaw) + ny * Math.cos(radYaw);
    const zr = nz;

    const xCam = xr;
    const yCam = yr * Math.sin(radPitch) - zr * Math.cos(radPitch);
    const zCam = yr * Math.cos(radPitch) + zr * Math.sin(radPitch);

    return [xCam, yCam, zCam];
  }

  public setCenter(cx: number, cy: number): this {
    this.center[0] = cx;
    this.center[1] = cy;
    return this;
  }

  public setPan(x: number, y: number): this {
    this.panX = x;
    this.panY = y;
    return this;
  }

  public panBy(dx: number, dy: number): this {
    this.panX += dx;
    this.panY += dy;
    return this;
  }

  public setRotation(yaw: number, pitch: number, roll: number = this.roll): this {
    this.yaw = (yaw % 360 + 360) % 360;
    this.pitch = Math.max(5, Math.min(88, pitch));
    this.roll = roll;
    return this;
  }

  public orbitBy(dYaw: number, dPitch: number): this {
    this.yaw = (this.yaw + dYaw + 360) % 360;
    this.pitch = Math.max(5, Math.min(88, this.pitch + dPitch));
    return this;
  }

  public setZoom(zoom: number): this {
    this.zoom = Math.max(0.1, Math.min(10.0, zoom));
    return this;
  }

  public zoomBy(factor: number): this {
    return this.setZoom(this.zoom * factor);
  }

  public reset(options?: Partial<Camera3DOptions>): this {
    const opts = { ...this.defaultOptions, ...options };
    this.yaw = opts.yaw ?? 42;
    this.pitch = opts.pitch ?? 30;
    this.roll = opts.roll ?? 0;
    this.panX = opts.panX ?? 0;
    this.panY = opts.panY ?? 0;
    this.zoom = opts.zoom ?? 1.0;
    this.scale = opts.scale ?? 54;
    if (opts.center) {
      this.center[0] = opts.center[0];
      this.center[1] = opts.center[1];
    }
    this.projection = opts.projection ?? 'orthographic';
    this.fov = opts.fov ?? 800;
    return this;
  }
}
