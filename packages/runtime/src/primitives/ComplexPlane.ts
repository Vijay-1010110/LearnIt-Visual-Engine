import { CoordinatePlane, CoordinatePlaneOptions } from './CoordinatePlane';
import { Complex } from '../math/Complex';
import { Entity } from '../core/Entity';
import { Line } from './Line';
import { Circle } from './Circle';
import { Arrow } from './Arrow';
import { Polygon } from './Polygon';
import { TextLabel } from './TextLabel';

export interface ComplexPlaneOptions extends CoordinatePlaneOptions {
  showPolarGrid?: boolean;       // Show concentric circles (|z|=r) and radial rays
  highlightUnitCircle?: boolean; // Bold highlight for |z| = 1
  polarRays?: number;            // Number of angular radial spokes (default: 12)
  polarColor?: string;           // Color of polar grid circles & rays
}

export interface ComplexPlotOptions {
  color?: string;
  width?: number;
  label?: string;
  showComponents?: boolean;     // Draw dashed projection lines to Re and Im axes
  showAngleArc?: boolean;       // Draw angle arc for θ = arg(z)
  showModulusCircle?: boolean;  // Draw circle of radius |z|
}

export interface RootsOfUnityOptions {
  color?: string;
  connectPolygon?: boolean;
  polygonFill?: string;
  radius?: number;
  labelRoots?: boolean;
}

/**
 * High-Level Complex Plane (Argand Diagram).
 * Extends CoordinatePlane with Real (Re) & Imaginary (Im) axes,
 * concentric polar modulus grids, unit circle geometry, roots of unity,
 * and complex number vector representations.
 */
export class ComplexPlane extends CoordinatePlane {
  public showPolarGrid: boolean;
  public highlightUnitCircle: boolean;
  public polarRays: number;
  public polarColor: string;

  protected polarGroup: Entity;

  constructor(options: ComplexPlaneOptions = {}) {
    const opts: ComplexPlaneOptions = {
      xAxisLabel: options.xAxisLabel ?? 'Re',
      yAxisLabel: options.yAxisLabel ?? 'Im',
      ...options
    };

    super(opts);

    this.showPolarGrid = options.showPolarGrid ?? false;
    this.highlightUnitCircle = options.highlightUnitCircle ?? true;
    this.polarRays = options.polarRays ?? 12; // Every 30 degrees (π/6)
    this.polarColor = options.polarColor ?? 'rgba(56, 189, 248, 0.18)';

    this.polarGroup = new Entity(`${this.id}_PolarGrid`);
    // Insert polar grid behind axes but above Cartesian grid
    this.root.children.splice(1, 0, this.polarGroup);

    if (this.showPolarGrid || this.highlightUnitCircle) {
      this.buildPolarGrid();
    }
  }

  public override rebuild(): void {
    super.rebuild();
    if (this.polarGroup) {
      this.polarGroup.children.length = 0;
      this.polarGroup.primitives.length = 0;
      if (this.showPolarGrid || this.highlightUnitCircle) {
        this.buildPolarGrid();
      }
    }
  }

  /**
   * Constructs concentric circles for modulus |z| = 1, 2, 3... and radial angle rays.
   */
  protected buildPolarGrid(): void {
    const maxRadiusMath = Math.max(
      Math.abs(this.xRange[0]), Math.abs(this.xRange[1]),
      Math.abs(this.yRange[0]), Math.abs(this.yRange[1])
    );

    const [originX, originY] = this.origin;

    if (this.showPolarGrid) {
      // Concentric Circles
      for (let r = 1; r <= maxRadiusMath; r++) {
        const radiusPx = r * this.unitX;
        const isUnit = r === 1;

        const circleEnt = new Entity(`${this.id}_PolarCirc_${r}`);
        circleEnt.transform.setPosition(originX, originY);
        circleEnt.addPrimitive(new Circle({
          radius: radiusPx,
          fill: null,
          stroke: isUnit && this.highlightUnitCircle ? '#38bdf8' : this.polarColor,
          strokeWidth: isUnit && this.highlightUnitCircle ? 2 : 1
        }));
        this.polarGroup.addChild(circleEnt);
      }

      // Radial Rays (Spokes)
      const rayLenPx = maxRadiusMath * this.unitX;
      for (let i = 0; i < this.polarRays; i++) {
        const angle = (2 * Math.PI * i) / this.polarRays;
        const endX = originX + rayLenPx * Math.cos(angle);
        const endY = originY - rayLenPx * Math.sin(angle);

        this.polarGroup.addPrimitive(new Line({
          start: [originX, originY],
          end: [endX, endY],
          color: this.polarColor,
          width: 1
        }));
      }
    } else if (this.highlightUnitCircle) {
      // Draw standalone unit circle |z| = 1
      const unitRadiusPx = 1 * this.unitX;
      const unitCircEnt = new Entity(`${this.id}_UnitCircle`);
      unitCircEnt.transform.setPosition(originX, originY);
      unitCircEnt.addPrimitive(new Circle({
        radius: unitRadiusPx,
        fill: null,
        stroke: 'rgba(56, 189, 248, 0.45)',
        strokeWidth: 1.5
      }));
      this.polarGroup.addChild(unitCircEnt);
    }
  }

  /**
   * Overrides Y-axis number labels to append the imaginary unit 'i' (e.g. -2i, -i, i, 2i).
   */
  protected override buildNumbers(): void {
    const [xMin, xMax] = this.xRange;
    const [yMin, yMax] = this.yRange;
    const tickLen = 4;

    // Real Axis (X) numbers
    for (let x = Math.ceil(xMin / this.xStep) * this.xStep; x <= xMax + 1e-6; x += this.xStep) {
      if (Math.abs(x) < 1e-6) continue;
      const [sx, sy] = this.coordsToPoint(x, 0);

      this.axesGroup.addPrimitive(new Line({
        start: [sx, sy - tickLen],
        end: [sx, sy + tickLen],
        color: this.axisColor,
        width: 1.5
      }));

      const numEnt = new Entity(`${this.id}_NumRe_${x.toFixed(1)}`);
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

    // Imaginary Axis (Y) numbers with 'i'
    for (let y = Math.ceil(yMin / this.yStep) * this.yStep; y <= yMax + 1e-6; y += this.yStep) {
      if (Math.abs(y) < 1e-6) continue;
      const [sx, sy] = this.coordsToPoint(0, y);

      this.axesGroup.addPrimitive(new Line({
        start: [sx - tickLen, sy],
        end: [sx + tickLen, sy],
        color: this.axisColor,
        width: 1.5
      }));

      const val = Number(y.toFixed(2));
      const iText = val === 1 ? 'i' : val === -1 ? '-i' : `${val}i`;

      const numEnt = new Entity(`${this.id}_NumIm_${y.toFixed(1)}`);
      numEnt.transform.setPosition(sx - 10, sy);
      numEnt.addPrimitive(new TextLabel({
        text: iText,
        color: this.labelColor,
        fontSize: this.fontSize,
        align: 'right',
        baseline: 'middle'
      }));
      this.labelsGroup.addChild(numEnt);
    }
  }

  /**
   * Plots a complex number z = a + bi as a vector arrow, with optional components and angle arc.
   */
  public plotComplex(
    zInput: Complex | [number, number],
    options: ComplexPlotOptions = {}
  ): Entity {
    const z = zInput instanceof Complex ? zInput : Complex.from(zInput[0], zInput[1]);
    const color = options.color ?? '#38bdf8';
    const width = options.width ?? 3;

    const [originX, originY] = this.origin;
    const [ptX, ptY] = this.coordsToPoint(z.re, z.im);

    const compEnt = new Entity(`${this.id}_Complex_${Math.random().toString(36).slice(2, 6)}`);

    // Modulus circle
    if (options.showModulusCircle && z.modulus > 1e-3) {
      const modCirc = new Entity(`${compEnt.name}_ModCircle`);
      modCirc.transform.setPosition(originX, originY);
      modCirc.addPrimitive(new Circle({
        radius: z.modulus * this.unitX,
        fill: null,
        stroke: 'rgba(56, 189, 248, 0.25)',
        strokeWidth: 1
      }));
      compEnt.addChild(modCirc);
    }

    // Component projections to Re and Im axes
    if (options.showComponents) {
      const projRe = this.coordsToPoint(z.re, 0);
      const projIm = this.coordsToPoint(0, z.im);

      compEnt.addPrimitive(new Line({
        start: [ptX, ptY],
        end: projRe,
        color: 'rgba(148, 163, 184, 0.4)',
        width: 1
      }));

      compEnt.addPrimitive(new Line({
        start: [ptX, ptY],
        end: projIm,
        color: 'rgba(148, 163, 184, 0.4)',
        width: 1
      }));
    }

    // Angle Arc for θ = arg(z)
    if (options.showAngleArc && z.modulus > 0.2) {
      const arcRadius = Math.min(36, z.modulus * this.unitX * 0.45);
      const arcSamples = 24;
      const angle = z.argument;
      const startAngle = 0;
      const dTheta = angle / arcSamples;

      let prevArcPt: [number, number] | null = null;
      for (let i = 0; i <= arcSamples; i++) {
        const a = startAngle + i * dTheta;
        const ax = originX + arcRadius * Math.cos(a);
        const ay = originY - arcRadius * Math.sin(a);

        if (prevArcPt) {
          compEnt.addPrimitive(new Line({
            start: prevArcPt,
            end: [ax, ay],
            color: '#f59e0b',
            width: 2
          }));
        }
        prevArcPt = [ax, ay];
      }
    }

    // Main Vector Arrow from origin
    compEnt.addPrimitive(new Arrow({
      start: [originX, originY],
      end: [ptX, ptY],
      color,
      width,
      headLength: 14
    }));

    // Point on tip
    const tipPoint = new Entity(`${compEnt.name}_Tip`);
    tipPoint.transform.setPosition(ptX, ptY);
    tipPoint.addPrimitive(new Circle({
      radius: 5,
      fill: color,
      stroke: '#ffffff',
      strokeWidth: 2
    }));
    compEnt.addChild(tipPoint);

    // Label
    const labelText = options.label ?? `z = ${z.toString()}`;
    const lblEnt = new Entity(`${compEnt.name}_Label`);
    lblEnt.transform.setPosition(ptX + 12, ptY - 12);
    lblEnt.addPrimitive(new TextLabel({
      text: labelText,
      color,
      fontSize: this.fontSize + 2,
      fontWeight: '700',
      align: 'left',
      baseline: 'middle'
    }));
    compEnt.addChild(lblEnt);

    this.plotsGroup.addChild(compEnt);
    return compEnt;
  }

  /**
   * Plots the n-th roots of unity: e^(i * 2πk / n) on the unit circle.
   * Connects them into a regular polygon.
   */
  public plotRootsOfUnity(n: number, options: RootsOfUnityOptions = {}): Entity {
    const roots = Complex.rootsOfUnity(n);
    const color = options.color ?? '#10b981';
    const radius = options.radius ?? 5;
    const connect = options.connectPolygon ?? true;

    const groupEnt = new Entity(`${this.id}_Roots_${n}`);

    // Inscribed regular polygon
    if (connect && roots.length >= 3) {
      const polygonPoints: [number, number][] = roots.map(r => this.coordsToPoint(r.re, r.im));

      groupEnt.addPrimitive(new Polygon({
        points: polygonPoints,
        fill: options.polygonFill ?? 'rgba(16, 185, 129, 0.12)',
        stroke: color,
        strokeWidth: 2
      }));
    }

    // Root vertices and labels
    roots.forEach((root, k) => {
      const pt = this.coordsToPoint(root.re, root.im);

      const ptEnt = new Entity(`${groupEnt.name}_Root_${k}`);
      ptEnt.transform.setPosition(pt[0], pt[1]);
      ptEnt.addPrimitive(new Circle({
        radius,
        fill: color,
        stroke: '#ffffff',
        strokeWidth: 1.5
      }));

      if (options.labelRoots !== false) {
        const lblEnt = new Entity(`${ptEnt.name}_Label`);
        const offset = 14;
        const angle = root.argument;
        lblEnt.transform.setPosition(Math.cos(angle) * offset, -Math.sin(angle) * offset);
        lblEnt.addPrimitive(new TextLabel({
          text: `ω^${k}`,
          color,
          fontSize: this.fontSize,
          fontWeight: '700',
          align: 'center',
          baseline: 'middle'
        }));
        ptEnt.addChild(lblEnt);
      }

      groupEnt.addChild(ptEnt);
    });

    this.plotsGroup.addChild(groupEnt);
    return groupEnt;
  }

  /**
   * Plots a complex function mapping w = f(z) for sample points or grid lines.
   */
  public plotTransformation(
    f: (z: Complex) => Complex,
    options: { color?: string; samples?: number } = {}
  ): Entity {
    const color = options.color ?? '#a855f7';
    const samples = options.samples ?? 80;
    const groupEnt = new Entity(`${this.id}_Transform_${Math.random().toString(36).slice(2, 6)}`);

    // Sample unit circle under mapping
    const dt = (2 * Math.PI) / samples;
    let prevPt: [number, number] | null = null;

    for (let i = 0; i <= samples; i++) {
      const theta = i * dt;
      const z = Complex.fromPolar(1, theta);
      const w = f(z);

      if (!Number.isFinite(w.re) || !Number.isFinite(w.im)) {
        prevPt = null;
        continue;
      }

      const screenPt = this.coordsToPoint(w.re, w.im);
      if (prevPt) {
        groupEnt.addPrimitive(new Line({
          start: prevPt,
          end: screenPt,
          color,
          width: 2
        }));
      }
      prevPt = screenPt;
    }

    this.plotsGroup.addChild(groupEnt);
    return groupEnt;
  }
}
