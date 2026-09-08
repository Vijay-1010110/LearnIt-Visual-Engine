import { Entity } from '../core/Entity';
import { Scene } from '../core/Scene';
import { Line } from './Line';
import { Arrow } from './Arrow';
import { Circle } from './Circle';
import { TextLabel } from './TextLabel';

export interface CoordinatePlaneOptions {
  id?: string;
  origin?: [number, number];       // Screen pixel position of (0, 0)
  unitSize?: number | [number, number]; // Screen pixels per math unit (e.g. 60)
  xRange?: [number, number];       // Math x-axis range [min, max] (e.g. [-5, 5])
  yRange?: [number, number];       // Math y-axis range [min, max] (e.g. [-4, 4])
  xStep?: number;                  // Math step between major grid lines (default: 1)
  yStep?: number;                  // Math step between major grid lines (default: 1)
  subdivisions?: number;           // Minor subdivisions between steps (default: 0)
  gridColor?: string;              // Color of major grid lines
  subdivisionColor?: string;       // Color of minor grid lines
  axisColor?: string;              // Color of main X and Y axes
  axisWidth?: number;              // Width of main axes
  showArrows?: boolean;            // Arrowheads on positive axes
  showNumbers?: boolean;           // Numerical labels along axes
  labelColor?: string;             // Color of numerical and axis labels
  fontSize?: number;               // Font size of axis numbers
  xAxisLabel?: string;             // Label on X-axis (e.g. "x")
  yAxisLabel?: string;             // Label on Y-axis (e.g. "y")
  gridStyle?: 'lines' | 'dots' | 'both'; // Grid rendering style (default: 'lines')
  dotRadius?: number;              // Radius of dots when gridStyle is 'dots' or 'both' (default: 2.5)
  dotColor?: string;               // Color of grid dots (default: 'rgba(148, 163, 184, 0.45)')
}

export interface CurvePlotOptions {
  color?: string;
  width?: number;
  samples?: number;
  xRange?: [number, number];
  opacity?: number;
}

export interface ParametricPlotOptions {
  color?: string;
  width?: number;
  samples?: number;
  opacity?: number;
}

export interface VectorPlotOptions {
  start?: [number, number];
  color?: string;
  width?: number;
  headLength?: number;
  label?: string;
  showComponents?: boolean;
}

/**
 * High-Level 2D Coordinate Plane.
 * Manages Cartesian grids, axis ticks, coordinate mapping, and mathematical curve plotting.
 */
export class CoordinatePlane {
  public readonly id: string;
  public readonly root: Entity;

  public origin: [number, number];
  public unitX: number;
  public unitY: number;
  public xRange: [number, number];
  public yRange: [number, number];
  public xStep: number;
  public yStep: number;
  public subdivisions: number;

  public gridStyle: 'lines' | 'dots' | 'both';
  public dotRadius: number;
  public dotColor: string;

  public gridColor: string;
  public subdivisionColor: string;
  public axisColor: string;
  public axisWidth: number;
  public showArrows: boolean;
  public showNumbers: boolean;
  public labelColor: string;
  public fontSize: number;
  public xAxisLabel: string;
  public yAxisLabel: string;

  protected gridGroup: Entity;
  protected axesGroup: Entity;
  protected labelsGroup: Entity;
  protected plotsGroup: Entity;

  constructor(options: CoordinatePlaneOptions = {}) {
    this.id = options.id ?? `CoordinatePlane_${Math.random().toString(36).slice(2, 8)}`;
    this.root = new Entity(this.id);

    this.origin = options.origin ?? [640, 360];
    const u = options.unitSize ?? 60;
    this.unitX = Array.isArray(u) ? u[0] : u;
    this.unitY = Array.isArray(u) ? u[1] : u;

    this.xRange = options.xRange ?? [-5, 5];
    this.yRange = options.yRange ?? [-4, 4];
    this.xStep = options.xStep ?? 1;
    this.yStep = options.yStep ?? 1;
    this.subdivisions = options.subdivisions ?? 0;

    this.gridStyle = options.gridStyle ?? 'lines';
    this.dotRadius = options.dotRadius ?? 2.5;
    this.dotColor = options.dotColor ?? 'rgba(148, 163, 184, 0.45)';

    this.gridColor = options.gridColor ?? 'rgba(51, 65, 85, 0.35)';
    this.subdivisionColor = options.subdivisionColor ?? 'rgba(30, 41, 59, 0.2)';
    this.axisColor = options.axisColor ?? '#94a3b8';
    this.axisWidth = options.axisWidth ?? 2;
    this.showArrows = options.showArrows ?? true;
    this.showNumbers = options.showNumbers ?? true;
    this.labelColor = options.labelColor ?? '#64748b';
    this.fontSize = options.fontSize ?? 11;
    this.xAxisLabel = options.xAxisLabel ?? 'x';
    this.yAxisLabel = options.yAxisLabel ?? 'y';

    this.gridGroup = new Entity(`${this.id}_Grid`);
    this.axesGroup = new Entity(`${this.id}_Axes`);
    this.labelsGroup = new Entity(`${this.id}_Labels`);
    this.plotsGroup = new Entity(`${this.id}_Plots`);

    this.root.addChild(this.gridGroup);
    this.root.addChild(this.axesGroup);
    this.root.addChild(this.labelsGroup);
    this.root.addChild(this.plotsGroup);

    this.rebuild();
  }

  /**
   * Converts mathematical coordinate (x, y) to canvas screen pixel coordinate (sx, sy).
   */
  public coordsToPoint(x: number, y: number): [number, number] {
    const sx = this.origin[0] + x * this.unitX;
    const sy = this.origin[1] - y * this.unitY; // Screen Y goes down
    return [sx, sy];
  }

  /**
   * Converts canvas screen pixel coordinate (sx, sy) to mathematical coordinate (x, y).
   */
  public pointToCoords(sx: number, sy: number): [number, number] {
    const x = (sx - this.origin[0]) / this.unitX;
    const y = (this.origin[1] - sy) / this.unitY;
    return [x, y];
  }

  /**
   * Finds the closest discrete grid lattice point to a screen pixel coordinate.
   * Useful for interactive snapping, vertex placement, and dot clicking.
   */
  public getNearestGridPoint(
    screenX: number,
    screenY: number,
    snapThresholdPx = 28
  ): { x: number; y: number; screenX: number; screenY: number; distance: number } | null {
    const [mathX, mathY] = this.pointToCoords(screenX, screenY);
    const snappedX = Math.round(mathX / this.xStep) * this.xStep;
    const snappedY = Math.round(mathY / this.yStep) * this.yStep;

    const [xMin, xMax] = this.xRange;
    const [yMin, yMax] = this.yRange;

    // Check bounds
    if (snappedX < xMin - 1e-4 || snappedX > xMax + 1e-4 || snappedY < yMin - 1e-4 || snappedY > yMax + 1e-4) {
      return null;
    }

    const [snapSx, snapSy] = this.coordsToPoint(snappedX, snappedY);
    const dx = screenX - snapSx;
    const dy = screenY - snapSy;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist <= snapThresholdPx) {
      return {
        x: snappedX,
        y: snappedY,
        screenX: snapSx,
        screenY: snapSy,
        distance: dist
      };
    }
    return null;
  }

  /**
   * Clears and redraws grid lines, axes, and number labels.
   */
  public rebuild(): void {
    this.gridGroup.children.length = 0;
    this.gridGroup.primitives.length = 0;
    this.axesGroup.children.length = 0;
    this.axesGroup.primitives.length = 0;
    this.labelsGroup.children.length = 0;
    this.labelsGroup.primitives.length = 0;

    this.buildGrid();
    this.buildAxes();
    if (this.showNumbers) {
      this.buildNumbers();
    }
  }

  protected buildGrid(): void {
    const [xMin, xMax] = this.xRange;
    const [yMin, yMax] = this.yRange;

    // 1. Dotted Lattice Grid
    if (this.gridStyle === 'dots' || this.gridStyle === 'both') {
      for (let x = Math.ceil(xMin / this.xStep) * this.xStep; x <= xMax + 1e-6; x += this.xStep) {
        for (let y = Math.ceil(yMin / this.yStep) * this.yStep; y <= yMax + 1e-6; y += this.yStep) {
          const [sx, sy] = this.coordsToPoint(x, y);
          const dotEnt = new Entity(`${this.id}_Dot_${x.toFixed(1)}_${y.toFixed(1)}`);
          dotEnt.transform.setPosition(sx, sy);
          dotEnt.addPrimitive(
            new Circle({
              radius: this.dotRadius,
              fill: this.dotColor,
              stroke: null
            })
          );
          this.gridGroup.addChild(dotEnt);
        }
      }
    }

    // 2. Continuous Lines Grid
    if (this.gridStyle === 'lines' || this.gridStyle === 'both') {
      // Minor subdivisions
      if (this.subdivisions > 1) {
        const minorXStep = this.xStep / this.subdivisions;
        const minorYStep = this.yStep / this.subdivisions;

        for (let x = Math.ceil(xMin / minorXStep) * minorXStep; x <= xMax + 1e-6; x += minorXStep) {
          if (Math.abs(x % this.xStep) > 1e-5) {
            const [sx1, sy1] = this.coordsToPoint(x, yMin);
            const [sx2, sy2] = this.coordsToPoint(x, yMax);
            this.gridGroup.addPrimitive(new Line({
              start: [sx1, sy1],
              end: [sx2, sy2],
              color: this.subdivisionColor,
              width: 1
            }));
          }
        }

        for (let y = Math.ceil(yMin / minorYStep) * minorYStep; y <= yMax + 1e-6; y += minorYStep) {
          if (Math.abs(y % this.yStep) > 1e-5) {
            const [sx1, sy1] = this.coordsToPoint(xMin, y);
            const [sx2, sy2] = this.coordsToPoint(xMax, y);
            this.gridGroup.addPrimitive(new Line({
              start: [sx1, sy1],
              end: [sx2, sy2],
              color: this.subdivisionColor,
              width: 1
            }));
          }
        }
      }

      // Major vertical grid lines
      for (let x = Math.ceil(xMin / this.xStep) * this.xStep; x <= xMax + 1e-6; x += this.xStep) {
        if (Math.abs(x) < 1e-6) continue; // Axis handles x=0
        const [sx1, sy1] = this.coordsToPoint(x, yMin);
        const [sx2, sy2] = this.coordsToPoint(x, yMax);
        this.gridGroup.addPrimitive(new Line({
          start: [sx1, sy1],
          end: [sx2, sy2],
          color: this.gridColor,
          width: 1
        }));
      }

      // Major horizontal grid lines
      for (let y = Math.ceil(yMin / this.yStep) * this.yStep; y <= yMax + 1e-6; y += this.yStep) {
        if (Math.abs(y) < 1e-6) continue; // Axis handles y=0
        const [sx1, sy1] = this.coordsToPoint(xMin, y);
        const [sx2, sy2] = this.coordsToPoint(xMax, y);
        this.gridGroup.addPrimitive(new Line({
          start: [sx1, sy1],
          end: [sx2, sy2],
          color: this.gridColor,
          width: 1
        }));
      }
    }
  }

  protected buildAxes(): void {
    const [xMin, xMax] = this.xRange;
    const [yMin, yMax] = this.yRange;

    // X-Axis
    const [xStart, yZeroStart] = this.coordsToPoint(xMin, 0);
    const [xEnd, yZeroEnd] = this.coordsToPoint(xMax, 0);

    if (this.showArrows) {
      this.axesGroup.addPrimitive(new Arrow({
        start: [xStart, yZeroStart],
        end: [xEnd, yZeroEnd],
        color: this.axisColor,
        width: this.axisWidth,
        headLength: 12
      }));
    } else {
      this.axesGroup.addPrimitive(new Line({
        start: [xStart, yZeroStart],
        end: [xEnd, yZeroEnd],
        color: this.axisColor,
        width: this.axisWidth
      }));
    }

    // Y-Axis
    const [xZeroStart, yStart] = this.coordsToPoint(0, yMin);
    const [xZeroEnd, yEnd] = this.coordsToPoint(0, yMax);

    if (this.showArrows) {
      this.axesGroup.addPrimitive(new Arrow({
        start: [xZeroStart, yStart],
        end: [xZeroEnd, yEnd],
        color: this.axisColor,
        width: this.axisWidth,
        headLength: 12
      }));
    } else {
      this.axesGroup.addPrimitive(new Line({
        start: [xZeroStart, yStart],
        end: [xZeroEnd, yEnd],
        color: this.axisColor,
        width: this.axisWidth
      }));
    }

    // Axis End Labels (e.g. "x", "y")
    if (this.xAxisLabel) {
      const [lblX, lblY] = this.coordsToPoint(xMax, 0);
      const xLblEnt = new Entity(`${this.id}_XLabel`);
      xLblEnt.transform.setPosition(lblX + 16, lblY);
      xLblEnt.addPrimitive(new TextLabel({
        text: this.xAxisLabel,
        color: this.axisColor,
        fontSize: this.fontSize + 2,
        fontWeight: '700',
        align: 'left',
        baseline: 'middle'
      }));
      this.labelsGroup.addChild(xLblEnt);
    }

    if (this.yAxisLabel) {
      const [lblX, lblY] = this.coordsToPoint(0, yMax);
      const yLblEnt = new Entity(`${this.id}_YLabel`);
      yLblEnt.transform.setPosition(lblX, lblY - 18);
      yLblEnt.addPrimitive(new TextLabel({
        text: this.yAxisLabel,
        color: this.axisColor,
        fontSize: this.fontSize + 2,
        fontWeight: '700',
        align: 'center',
        baseline: 'bottom'
      }));
      this.labelsGroup.addChild(yLblEnt);
    }
  }

  protected buildNumbers(): void {
    const [xMin, xMax] = this.xRange;
    const [yMin, yMax] = this.yRange;
    const tickLen = 4;

    // X-Axis tick marks and numbers
    for (let x = Math.ceil(xMin / this.xStep) * this.xStep; x <= xMax + 1e-6; x += this.xStep) {
      if (Math.abs(x) < 1e-6) continue;
      const [sx, sy] = this.coordsToPoint(x, 0);

      // Tick
      this.axesGroup.addPrimitive(new Line({
        start: [sx, sy - tickLen],
        end: [sx, sy + tickLen],
        color: this.axisColor,
        width: 1.5
      }));

      // Label
      const numEnt = new Entity(`${this.id}_NumX_${x.toFixed(1)}`);
      numEnt.transform.setPosition(sx, sy + 14);
      numEnt.addPrimitive(new TextLabel({
        text: Number(x.toFixed(2)).toString(),
        color: this.labelColor,
        fontSize: this.fontSize,
        align: 'center',
        baseline: 'top'
      }));
      this.labelsGroup.addChild(numEnt);
    }

    // Y-Axis tick marks and numbers
    for (let y = Math.ceil(yMin / this.yStep) * this.yStep; y <= yMax + 1e-6; y += this.yStep) {
      if (Math.abs(y) < 1e-6) continue;
      const [sx, sy] = this.coordsToPoint(0, y);

      // Tick
      this.axesGroup.addPrimitive(new Line({
        start: [sx - tickLen, sy],
        end: [sx + tickLen, sy],
        color: this.axisColor,
        width: 1.5
      }));

      // Label
      const numEnt = new Entity(`${this.id}_NumY_${y.toFixed(1)}`);
      numEnt.transform.setPosition(sx - 10, sy);
      numEnt.addPrimitive(new TextLabel({
        text: Number(y.toFixed(2)).toString(),
        color: this.labelColor,
        fontSize: this.fontSize,
        align: 'right',
        baseline: 'middle'
      }));
      this.labelsGroup.addChild(numEnt);
    }
  }

  /**
   * Plots a mathematical function y = f(x) across the plane.
   */
  public plot(f: (x: number) => number, options: CurvePlotOptions = {}): Entity {
    const range = options.xRange ?? this.xRange;
    const samples = options.samples ?? 200;
    const color = options.color ?? '#38bdf8';
    const width = options.width ?? 2.5;

    const curveEnt = new Entity(`${this.id}_Plot_${Math.random().toString(36).slice(2, 6)}`);
    const dx = (range[1] - range[0]) / samples;

    let prevPoint: [number, number] | null = null;

    for (let i = 0; i <= samples; i++) {
      const x = range[0] + i * dx;
      const y = f(x);

      if (!Number.isFinite(y) || Math.abs(y) > 1e4) {
        prevPoint = null;
        continue;
      }

      const screenPt = this.coordsToPoint(x, y);

      if (prevPoint) {
        curveEnt.addPrimitive(new Line({
          start: prevPoint,
          end: screenPt,
          color,
          width
        }));
      }

      prevPoint = screenPt;
    }

    this.plotsGroup.addChild(curveEnt);
    return curveEnt;
  }

  /**
   * Plots a parametric curve [x(t), y(t)] for t in [tMin, tMax].
   */
  public plotParametric(
    f: (t: number) => [number, number],
    tRange: [number, number],
    options: ParametricPlotOptions = {}
  ): Entity {
    const samples = options.samples ?? 200;
    const color = options.color ?? '#f59e0b';
    const width = options.width ?? 2.5;

    const curveEnt = new Entity(`${this.id}_Parametric_${Math.random().toString(36).slice(2, 6)}`);
    const dt = (tRange[1] - tRange[0]) / samples;

    let prevPoint: [number, number] | null = null;

    for (let i = 0; i <= samples; i++) {
      const t = tRange[0] + i * dt;
      const [x, y] = f(t);

      if (!Number.isFinite(x) || !Number.isFinite(y)) {
        prevPoint = null;
        continue;
      }

      const screenPt = this.coordsToPoint(x, y);

      if (prevPoint) {
        curveEnt.addPrimitive(new Line({
          start: prevPoint,
          end: screenPt,
          color,
          width
        }));
      }

      prevPoint = screenPt;
    }

    this.plotsGroup.addChild(curveEnt);
    return curveEnt;
  }

  /**
   * Plots a 2D vector arrow from origin (or start) to v, with optional component projections.
   */
  public plotVector(v: [number, number], options: VectorPlotOptions = {}): Entity {
    const startMath = options.start ?? [0, 0];
    const color = options.color ?? '#38bdf8';
    const width = options.width ?? 3;
    const headLength = options.headLength ?? 12;

    const startPt = this.coordsToPoint(startMath[0], startMath[1]);
    const endPt = this.coordsToPoint(v[0], v[1]);

    const vecEnt = new Entity(`${this.id}_Vector_${Math.random().toString(36).slice(2, 6)}`);

    // Main vector arrow
    vecEnt.addPrimitive(new Arrow({
      start: startPt,
      end: endPt,
      color,
      width,
      headLength
    }));

    // Component projections to X and Y axes
    if (options.showComponents) {
      const projX = this.coordsToPoint(v[0], 0);
      const projY = this.coordsToPoint(0, v[1]);

      // Dashed line to X-axis
      vecEnt.addPrimitive(new Line({
        start: endPt,
        end: projX,
        color: 'rgba(148, 163, 184, 0.4)',
        width: 1
      }));

      // Dashed line to Y-axis
      vecEnt.addPrimitive(new Line({
        start: endPt,
        end: projY,
        color: 'rgba(148, 163, 184, 0.4)',
        width: 1
      }));
    }

    // Label
    if (options.label) {
      const lblEnt = new Entity(`${vecEnt.name}_Label`);
      lblEnt.transform.setPosition(endPt[0] + 12, endPt[1] - 12);
      lblEnt.addPrimitive(new TextLabel({
        text: options.label,
        color,
        fontSize: this.fontSize + 1,
        fontWeight: '700',
        align: 'left',
        baseline: 'middle'
      }));
      vecEnt.addChild(lblEnt);
    }

    this.plotsGroup.addChild(vecEnt);
    return vecEnt;
  }

  /**
   * Plots a marked coordinate point with optional label.
   */
  public plotPoint(
    coords: [number, number],
    options: { radius?: number; color?: string; label?: string } = {}
  ): Entity {
    const pt = this.coordsToPoint(coords[0], coords[1]);
    const color = options.color ?? '#ef4444';
    const radius = options.radius ?? 5;

    const ptEnt = new Entity(`${this.id}_Point_${Math.random().toString(36).slice(2, 6)}`);
    ptEnt.transform.setPosition(pt[0], pt[1]);
    ptEnt.addPrimitive(new Circle({
      radius,
      fill: color,
      stroke: '#ffffff',
      strokeWidth: 1.5
    }));

    if (options.label) {
      const lblEnt = new Entity(`${ptEnt.name}_Label`);
      lblEnt.transform.setPosition(radius + 6, -radius - 4);
      lblEnt.addPrimitive(new TextLabel({
        text: options.label,
        color,
        fontSize: this.fontSize,
        fontWeight: '600',
        align: 'left',
        baseline: 'middle'
      }));
      ptEnt.addChild(lblEnt);
    }

    this.plotsGroup.addChild(ptEnt);
    return ptEnt;
  }

  /**
   * Clears all plotted curves, vectors, and points from the plane.
   */
  public clearPlots(): void {
    this.plotsGroup.children.length = 0;
    this.plotsGroup.primitives.length = 0;
  }

  /**
   * Attaches this coordinate plane to a Scene.
   */
  public addToScene(scene: Scene): void {
    scene.addEntity(this.root);
  }
}
