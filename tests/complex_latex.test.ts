import { describe, it, expect, vi } from 'vitest';
import {
  Complex,
  CoordinatePlane,
  ComplexPlane,
  MathTex,
  LatexOverlayManager,
  Scene,
  VisualScene
} from '../packages/runtime/src';

describe('Complex Numbers & Graph Plane Suite', () => {
  describe('Complex Math Operations', () => {
    it('creates complex numbers in Cartesian and Polar forms', () => {
      const z1 = Complex.from(3, 4);
      expect(z1.re).toBe(3);
      expect(z1.im).toBe(4);
      expect(z1.modulus).toBeCloseTo(5);
      expect(z1.argument).toBeCloseTo(Math.atan2(4, 3));

      const zPolar = Complex.fromPolar(2, Math.PI / 2);
      expect(zPolar.re).toBeCloseTo(0);
      expect(zPolar.im).toBeCloseTo(2);
    });

    it('performs addition, subtraction, multiplication, and division', () => {
      const z1 = Complex.from(1, 2);
      const z2 = Complex.from(3, 4);

      // (1 + 2i) + (3 + 4i) = 4 + 6i
      const sum = z1.add(z2);
      expect(sum.re).toBe(4);
      expect(sum.im).toBe(6);

      // (1 + 2i) - (3 + 4i) = -2 - 2i
      const diff = z1.sub(z2);
      expect(diff.re).toBe(-2);
      expect(diff.im).toBe(-2);

      // (1 + 2i) * (3 + 4i) = (3 - 8) + (4 + 6)i = -5 + 10i
      const prod = z1.multiply(z2);
      expect(prod.re).toBe(-5);
      expect(prod.im).toBe(10);

      // (1 + i) / (1 - i) = i
      const a = Complex.from(1, 1);
      const b = Complex.from(1, -1);
      const quot = a.divide(b);
      expect(quot.re).toBeCloseTo(0);
      expect(quot.im).toBeCloseTo(1);
    });

    it('computes powers, roots, and conjugates', () => {
      const z = Complex.from(1, 1); // sqrt(2) * e^(i * pi/4)

      // Conjugate
      const conj = z.conjugate();
      expect(conj.re).toBe(1);
      expect(conj.im).toBe(-1);

      // (1 + i)^2 = 2i
      const zSq = z.pow(2);
      expect(zSq.re).toBeCloseTo(0);
      expect(zSq.im).toBeCloseTo(2);

      // sqrt(2i) should be 1 + i
      const sqrt2i = Complex.from(0, 2).sqrt();
      expect(sqrt2i.re).toBeCloseTo(1);
      expect(sqrt2i.im).toBeCloseTo(1);
    });

    it('calculates the n-th roots of unity forming a regular polygon on the unit circle', () => {
      // 4th roots of unity: 1, i, -1, -i
      const roots4 = Complex.rootsOfUnity(4);
      expect(roots4.length).toBe(4);

      expect(roots4[0].re).toBeCloseTo(1);
      expect(roots4[0].im).toBeCloseTo(0);

      expect(roots4[1].re).toBeCloseTo(0);
      expect(roots4[1].im).toBeCloseTo(1);

      expect(roots4[2].re).toBeCloseTo(-1);
      expect(roots4[2].im).toBeCloseTo(0);

      expect(roots4[3].re).toBeCloseTo(0);
      expect(roots4[3].im).toBeCloseTo(-1);

      // All roots must lie exactly on the unit circle (|z| = 1)
      for (const r of roots4) {
        expect(r.modulus).toBeCloseTo(1.0);
      }
    });

    it('formats numbers into readable and LaTeX strings', () => {
      expect(Complex.from(3, 4).toLatex()).toBe('3 + 4i');
      expect(Complex.from(0, 1).toLatex()).toBe('i');
      expect(Complex.from(0, -1).toLatex()).toBe('-i');
      expect(Complex.from(5, 0).toLatex()).toBe('5');
      expect(Complex.from(2, -3).toLatex()).toBe('2 - 3i');
    });
  });

  describe('CoordinatePlane', () => {
    it('accurately maps between math coordinates and screen pixels', () => {
      const plane = new CoordinatePlane({
        origin: [500, 400],
        unitSize: 50,
        xRange: [-5, 5],
        yRange: [-4, 4]
      });

      // (0, 0) should be at origin
      const ptOrigin = plane.coordsToPoint(0, 0);
      expect(ptOrigin).toEqual([500, 400]);

      // (2, 3) should be at (500 + 2*50, 400 - 3*50) = (600, 250)
      const pt = plane.coordsToPoint(2, 3);
      expect(pt).toEqual([600, 250]);

      // Reverse mapping roundtrip
      const coords = plane.pointToCoords(600, 250);
      expect(coords[0]).toBeCloseTo(2);
      expect(coords[1]).toBeCloseTo(3);
    });

    it('generates function plot curve polylines', () => {
      const plane = new CoordinatePlane({
        origin: [400, 300],
        unitSize: 40,
        xRange: [-2, 2]
      });

      // Plot y = x^2
      const plotEnt = plane.plot((x) => x * x, { samples: 50 });
      expect(plotEnt).toBeDefined();
      expect(plotEnt.primitives.length).toBe(50); // 50 line segments
    });

    it('generates parametric curve polylines', () => {
      const plane = new CoordinatePlane({
        origin: [400, 300],
        unitSize: 40
      });

      // Circle of radius 2: [2*cos(t), 2*sin(t)]
      const paramEnt = plane.plotParametric(
        (t) => [2 * Math.cos(t), 2 * Math.sin(t)],
        [0, 2 * Math.PI],
        { samples: 32 }
      );
      expect(paramEnt).toBeDefined();
      expect(paramEnt.primitives.length).toBe(32);
    });

    it('plots 2D vector arrows with components', () => {
      const plane = new CoordinatePlane({
        origin: [400, 300],
        unitSize: 40
      });

      const vecEnt = plane.plotVector([3, 2], {
        label: 'v = (3, 2)',
        showComponents: true
      });

      expect(vecEnt).toBeDefined();
      // Arrow primitive + 2 dashed component lines = 3 primitives
      expect(vecEnt.primitives.length).toBe(3);
      // Child entity for label
      expect(vecEnt.children.length).toBe(1);
    });
  });

  describe('ComplexPlane', () => {
    it('builds Real (Re) and Imaginary (Im) axes and numbers with imaginary units', () => {
      const plane = new ComplexPlane({
        origin: [600, 400],
        unitSize: 50,
        xRange: [-4, 4],
        yRange: [-3, 3],
        showPolarGrid: true
      });

      expect(plane.xAxisLabel).toBe('Re');
      expect(plane.yAxisLabel).toBe('Im');
      expect(plane.showPolarGrid).toBe(true);

      const scene = new Scene();
      plane.addToScene(scene);
      expect(scene.root.children.length).toBe(1);
    });

    it('plots complex numbers with modulus circles and angle arcs', () => {
      const plane = new ComplexPlane({
        origin: [600, 400],
        unitSize: 50
      });

      const z = Complex.from(3, 3);
      const zEnt = plane.plotComplex(z, {
        showComponents: true,
        showAngleArc: true,
        showModulusCircle: true
      });

      expect(zEnt).toBeDefined();
      // Has Arrow primitive + 2 dashed projection lines + 24 arc segments
      expect(zEnt.primitives.length).toBeGreaterThan(1);
      // Has Tip circle and Label children
      expect(zEnt.children.length).toBeGreaterThanOrEqual(2);
    });

    it('plots roots of unity regular polygon', () => {
      const plane = new ComplexPlane({
        origin: [600, 400],
        unitSize: 50
      });

      const rootsEnt = plane.plotRootsOfUnity(5, { connectPolygon: true });
      expect(rootsEnt).toBeDefined();
      // Inscribed pentagon polygon primitive
      expect(rootsEnt.primitives.length).toBe(1);
      // 5 root vertex children
      expect(rootsEnt.children.length).toBe(5);
    });
  });

  describe('KaTeX Mathematical LaTeX Typesetting Suite', () => {
    it('compiles arithmetic, calculus, and physics LaTeX expressions into HTML/MathML', () => {
      // Calculus integral
      const calculusTex = new MathTex('\\int_{a}^{b} f(x)\\,dx = F(b) - F(a)', { fontSize: 20 });
      expect(calculusTex.renderedHtml).toContain('katex');
      expect(calculusTex.renderedHtml).toContain('<math');
      expect(calculusTex.renderedHtml).toContain('int');

      // Physics Maxwell equation: ∇ × E = -∂B/∂t
      const physicsTex = new MathTex('\\vec{\\nabla} \\times \\vec{E} = -\\frac{\\partial \\vec{B}}{\\partial t}');
      expect(physicsTex.renderedHtml).toContain('katex');
      expect(physicsTex.renderedHtml).toContain('nabla');
      expect(physicsTex.renderedHtml).toContain('partial');

      // Euler formula
      const eulerTex = new MathTex('e^{i\\pi} + 1 = 0');
      expect(eulerTex.renderedHtml).toContain('katex');
      expect(eulerTex.renderedHtml).toContain('π');
    });

    it('handles syntax errors gracefully without throwing exceptions', () => {
      // Invalid LaTeX syntax
      const brokenTex = new MathTex('\\frac{unfinished');
      expect(brokenTex.renderedHtml).toBeDefined();
      expect(brokenTex.renderedHtml.length).toBeGreaterThan(0);
    });

    it('LatexOverlayManager manages DOM nodes and updates styles', () => {
      const mockParent = {
        style: { position: '' },
        appendChild: vi.fn(),
        removeChild: vi.fn()
      };
      const mockCanvas = {
        parentElement: mockParent
      } as unknown as HTMLCanvasElement;

      const mockDiv = {
        id: '',
        className: '',
        style: { cssText: '' },
        appendChild: vi.fn(),
        removeChild: vi.fn(),
        parentElement: mockParent
      };

      const originalDoc = globalThis.document;
      const originalWindow = globalThis.window;

      globalThis.document = {
        createElement: vi.fn().mockReturnValue(mockDiv),
        getElementById: vi.fn().mockReturnValue(null),
        head: { appendChild: vi.fn() }
      } as any;

      globalThis.window = {
        getComputedStyle: vi.fn().mockReturnValue({ position: 'static' })
      } as any;

      const manager = new LatexOverlayManager();
      manager.attach(mockCanvas);

      manager.updateElement('math_1', '<span class="katex">x^2</span>', 200, 150, {
        fontSize: 18,
        color: '#38bdf8'
      });

      manager.removeElement('math_1');
      manager.dispose();

      // Cleanup
      globalThis.document = originalDoc;
      globalThis.window = originalWindow;
    });

    it('VisualScene correctly registers, removes, and clears latex entries with numeric and string IDs', () => {
      const mockCanvas = {
        parentElement: null,
        getContext: vi.fn().mockReturnValue({
          setTransform: vi.fn(),
          clearRect: vi.fn(),
          fillRect: vi.fn(),
          save: vi.fn(),
          restore: vi.fn()
        })
      } as unknown as HTMLCanvasElement;

      const v = new VisualScene(mockCanvas, { autoResize: false });
      const item = v.latex('x^2 + y^2 = r^2', { fontSize: 16 });
      const entityId = item.entity.id;

      expect(typeof entityId).toBe('number');
      expect((v as any).latexEntries.has(String(entityId))).toBe(true);

      // Removing by numeric id should cleanly remove entry
      v.removeLatex(entityId);
      expect((v as any).latexEntries.has(String(entityId))).toBe(false);

      // Adding multiple items and clearLatex
      v.latex('A');
      v.latex('B');
      expect((v as any).latexEntries.size).toBe(2);

      v.clearLatex();
      expect((v as any).latexEntries.size).toBe(0);

      v.engine.stop();
    });
  });
});
