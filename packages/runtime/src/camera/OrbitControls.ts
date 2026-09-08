import { Camera3D } from './Camera3D';

export type DragMode = 'orbit' | 'pan';

export interface OrbitControlsOptions {
  camera: Camera3D;
  canvas: HTMLElement;
  enableOrbit?: boolean;
  enablePan?: boolean;
  enableZoom?: boolean;
  dragMode?: DragMode; // Default mode for single-finger touch or primary left-click
  orbitSensitivity?: number; // degrees per pixel (default: 0.5)
  pitchSensitivity?: number; // degrees per pixel (default: 0.4)
  panSensitivity?: number;   // pixels per pixel (default: 1.0)
  zoomSensitivity?: number;  // zoom delta per wheel pixel (default: 0.001)
  minPitch?: number;         // default: 5
  maxPitch?: number;         // default: 88
  minZoom?: number;          // default: 0.2
  maxZoom?: number;          // default: 6.0
  onChange?: () => void;
}

export class OrbitControls {
  public camera: Camera3D;
  public canvas: HTMLElement;
  public enableOrbit: boolean;
  public enablePan: boolean;
  public enableZoom: boolean;
  public dragMode: DragMode;
  public orbitSensitivity: number;
  public pitchSensitivity: number;
  public panSensitivity: number;
  public zoomSensitivity: number;
  public minPitch: number;
  public maxPitch: number;
  public minZoom: number;
  public maxZoom: number;
  public onChange?: () => void;

  private isDragging = false;
  private isPanning = false;
  private lastX = 0;
  private lastY = 0;
  private initialTouchDistance = 0;
  private initialTouchZoom = 1.0;

  // Bound event listener references for cleanup
  private onMouseDownBound: (e: MouseEvent) => void;
  private onMouseMoveBound: (e: MouseEvent) => void;
  private onMouseUpBound: (e: MouseEvent) => void;
  private onWheelBound: (e: WheelEvent) => void;
  private onContextMenuBound: (e: MouseEvent) => void;
  private onTouchStartBound: (e: TouchEvent) => void;
  private onTouchMoveBound: (e: TouchEvent) => void;
  private onTouchEndBound: (e: TouchEvent) => void;

  constructor(options: OrbitControlsOptions) {
    this.camera = options.camera;
    this.canvas = options.canvas;
    this.enableOrbit = options.enableOrbit ?? true;
    this.enablePan = options.enablePan ?? true;
    this.enableZoom = options.enableZoom ?? true;
    this.dragMode = options.dragMode ?? 'orbit';
    this.orbitSensitivity = options.orbitSensitivity ?? 0.5;
    this.pitchSensitivity = options.pitchSensitivity ?? 0.4;
    this.panSensitivity = options.panSensitivity ?? 1.0;
    this.zoomSensitivity = options.zoomSensitivity ?? 0.001;
    this.minPitch = options.minPitch ?? 5;
    this.maxPitch = options.maxPitch ?? 88;
    this.minZoom = options.minZoom ?? 0.2;
    this.maxZoom = options.maxZoom ?? 6.0;
    this.onChange = options.onChange;

    this.onMouseDownBound = this.onMouseDown.bind(this);
    this.onMouseMoveBound = this.onMouseMove.bind(this);
    this.onMouseUpBound = this.onMouseUp.bind(this);
    this.onWheelBound = this.onWheel.bind(this);
    this.onContextMenuBound = this.onContextMenu.bind(this);
    this.onTouchStartBound = this.onTouchStart.bind(this);
    this.onTouchMoveBound = this.onTouchMove.bind(this);
    this.onTouchEndBound = this.onTouchEnd.bind(this);

    this.attach();
  }

  public setDragMode(mode: DragMode): void {
    this.dragMode = mode;
  }

  public setCanvas(newCanvas: HTMLElement): void {
    this.dispose();
    this.canvas = newCanvas;
    this.attach();
  }

  public attach(): void {
    const el = this.canvas;
    if (el) {
      if (el.style) el.style.cursor = 'grab';
      el.addEventListener('mousedown', this.onMouseDownBound);
      el.addEventListener('wheel', this.onWheelBound, { passive: false });
      el.addEventListener('contextmenu', this.onContextMenuBound);
      el.addEventListener('touchstart', this.onTouchStartBound, { passive: false });
    }

    if (typeof window !== 'undefined') {
      window.addEventListener('mousemove', this.onMouseMoveBound);
      window.addEventListener('mouseup', this.onMouseUpBound);
      window.addEventListener('touchmove', this.onTouchMoveBound, { passive: false });
      window.addEventListener('touchend', this.onTouchEndBound);
    }
  }

  public dispose(): void {
    const el = this.canvas;
    if (el) {
      el.removeEventListener('mousedown', this.onMouseDownBound);
      el.removeEventListener('wheel', this.onWheelBound);
      el.removeEventListener('contextmenu', this.onContextMenuBound);
      el.removeEventListener('touchstart', this.onTouchStartBound);
    }

    if (typeof window !== 'undefined') {
      window.removeEventListener('mousemove', this.onMouseMoveBound);
      window.removeEventListener('mouseup', this.onMouseUpBound);
      window.removeEventListener('touchmove', this.onTouchMoveBound);
      window.removeEventListener('touchend', this.onTouchEndBound);
    }
  }

  private onContextMenu(e: MouseEvent): void {
    e.preventDefault();
  }

  private onMouseDown(e: MouseEvent): void {
    this.isDragging = true;
    this.lastX = e.clientX;
    this.lastY = e.clientY;

    // Pan triggered by right button (2), middle button (1), shift key, or dragMode === 'pan'
    this.isPanning = e.button === 2 || e.button === 1 || e.shiftKey || this.dragMode === 'pan';
    this.canvas.style.cursor = 'grabbing';
  }

  private onMouseMove(e: MouseEvent): void {
    if (!this.isDragging) return;

    const dx = e.clientX - this.lastX;
    const dy = e.clientY - this.lastY;
    this.lastX = e.clientX;
    this.lastY = e.clientY;

    let changed = false;

    if (this.isPanning && this.enablePan) {
      this.camera.panBy(dx * this.panSensitivity, dy * this.panSensitivity);
      changed = true;
    } else if (!this.isPanning && this.enableOrbit) {
      const dYaw = dx * this.orbitSensitivity;
      const dPitch = -dy * this.pitchSensitivity;
      const newPitch = Math.max(this.minPitch, Math.min(this.maxPitch, this.camera.pitch + dPitch));
      this.camera.setRotation((this.camera.yaw + dYaw + 360) % 360, newPitch);
      changed = true;
    }

    if (changed && this.onChange) {
      this.onChange();
    }
  }

  private onMouseUp(): void {
    this.isDragging = false;
    this.canvas.style.cursor = 'grab';
  }

  private onWheel(e: WheelEvent): void {
    if (!this.enableZoom) return;
    e.preventDefault();

    const factor = Math.exp(-e.deltaY * this.zoomSensitivity);
    const newZoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.camera.zoom * factor));
    if (newZoom !== this.camera.zoom) {
      this.camera.setZoom(newZoom);
      if (this.onChange) {
        this.onChange();
      }
    }
  }

  private onTouchStart(e: TouchEvent): void {
    if (e.touches.length === 1) {
      e.preventDefault();
      this.isDragging = true;
      this.isPanning = this.dragMode === 'pan';
      this.lastX = e.touches[0].clientX;
      this.lastY = e.touches[0].clientY;
    } else if (e.touches.length === 2 && this.enableZoom) {
      e.preventDefault();
      this.isDragging = false;
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      this.initialTouchDistance = Math.hypot(dx, dy);
      this.initialTouchZoom = this.camera.zoom;
    }
  }

  private onTouchMove(e: TouchEvent): void {
    if (e.touches.length === 1 && this.isDragging) {
      e.preventDefault();
      const dx = e.touches[0].clientX - this.lastX;
      const dy = e.touches[0].clientY - this.lastY;
      this.lastX = e.touches[0].clientX;
      this.lastY = e.touches[0].clientY;

      let changed = false;
      if (this.isPanning && this.enablePan) {
        this.camera.panBy(dx * this.panSensitivity, dy * this.panSensitivity);
        changed = true;
      } else if (!this.isPanning && this.enableOrbit) {
        const dYaw = dx * this.orbitSensitivity;
        const dPitch = -dy * this.pitchSensitivity;
        const newPitch = Math.max(this.minPitch, Math.min(this.maxPitch, this.camera.pitch + dPitch));
        this.camera.setRotation((this.camera.yaw + dYaw + 360) % 360, newPitch);
        changed = true;
      }

      if (changed && this.onChange) {
        this.onChange();
      }
    } else if (e.touches.length === 2 && this.enableZoom && this.initialTouchDistance > 0) {
      e.preventDefault();
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const ratio = dist / this.initialTouchDistance;
      const newZoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.initialTouchZoom * ratio));
      if (newZoom !== this.camera.zoom) {
        this.camera.setZoom(newZoom);
        if (this.onChange) {
          this.onChange();
        }
      }
    }
  }

  private onTouchEnd(): void {
    this.isDragging = false;
    this.initialTouchDistance = 0;
  }
}
