import { describe, it, expect, vi } from 'vitest';
import {
  PrimitiveRegistry,
  Primitive,
  AABB,
  SceneParser,
  Canvas2DRenderer,
  WebGLRenderer,
  Camera3D,
  OrbitControls,
  Colormap,
  LabRegistry,
  LabModule,
  Engine,
  VisualScene
} from '../packages/runtime/src';

// Custom test primitive: Star shape
class StarPrimitive extends Primitive {
  public readonly type = 'star';
  public points: number;
  public innerRadius: number;
  public outerRadius: number;

  constructor(options: { points?: number; innerRadius?: number; outerRadius?: number; fill?: string } = {}) {
    super();
    this.points = options.points ?? 5;
    this.innerRadius = options.innerRadius ?? 10;
    this.outerRadius = options.outerRadius ?? 25;
    if (options.fill) {
      this.fill = { color: options.fill };
    }
  }

  public getLocalBounds(out: AABB = new AABB()): AABB {
    return out.set(-this.outerRadius, -this.outerRadius, this.outerRadius, this.outerRadius);
  }
}

describe('Extensible Engine Architecture', () => {
  describe('PrimitiveRegistry & Dynamic Shape Registration', () => {
    it('has built-in primitives pre-registered', () => {
      expect(PrimitiveRegistry.has('circle')).toBe(true);
      expect(PrimitiveRegistry.has('rectangle')).toBe(true);
      expect(PrimitiveRegistry.has('line')).toBe(true);
      expect(PrimitiveRegistry.has('arrow')).toBe(true);
      expect(PrimitiveRegistry.has('text')).toBe(true);
      expect(PrimitiveRegistry.has('polygon')).toBe(true);
    });

    it('allows registering a custom primitive and parsing it via SceneParser', () => {
      const drawSpy = vi.fn();

      SceneParser.registerPrimitive(
        'star',
        (def) => new StarPrimitive({
          points: def.points,
          innerRadius: def.innerRadius,
          outerRadius: def.outerRadius,
          fill: def.fill
        }),
        (ctx, primitive, dpr) => {
          drawSpy(ctx, primitive, dpr);
        }
      );

      expect(PrimitiveRegistry.has('star')).toBe(true);

      const parsed = SceneParser.parse({
        version: '1.0',
        id: 'test_custom_primitive',
        title: 'Custom Primitive Test',
        entities: [
          {
            id: 'star_entity',
            transform: { position: [100, 150] },
            primitives: [
              {
                type: 'star',
                points: 8,
                innerRadius: 15,
                outerRadius: 30,
                fill: '#eab308'
              }
            ]
          }
        ]
      });

      const starEntity = parsed.entityMap.get('star_entity');
      expect(starEntity).toBeDefined();
      expect(starEntity!.primitives.length).toBe(1);

      const star = starEntity!.primitives[0] as StarPrimitive;
      expect(star.type).toBe('star');
      expect(star.points).toBe(8);
      expect(star.innerRadius).toBe(15);
      expect(star.outerRadius).toBe(30);
      expect(star.fill?.color).toBe('#eab308');

      // Test custom renderer draw handler
      const mockCtx = {
        save: vi.fn(),
        restore: vi.fn(),
        setTransform: vi.fn(),
        clearRect: vi.fn()
      };
      const mockCanvas = {
        width: 800,
        height: 600,
        getContext: vi.fn().mockReturnValue(mockCtx)
      } as unknown as HTMLCanvasElement;

      const renderer = new Canvas2DRenderer();
      renderer.init(mockCanvas);
      renderer.renderScene(parsed.scene);

      expect(drawSpy).toHaveBeenCalledTimes(1);
      expect(drawSpy).toHaveBeenCalledWith(mockCtx, star, expect.any(Number));
    });
  });

  describe('Camera3D & OrbitControls', () => {
    it('initializes with specified or default options', () => {
      const cam = new Camera3D({
        yaw: 45,
        pitch: 35,
        scale: 60,
        zoom: 1.5,
        center: [500, 300]
      });

      expect(cam.yaw).toBe(45);
      expect(cam.pitch).toBe(35);
      expect(cam.scale).toBe(60);
      expect(cam.zoom).toBe(1.5);
      expect(cam.center).toEqual([500, 300]);
    });

    it('projects 3D coordinates to screen space with depth', () => {
      const cam = new Camera3D({
        yaw: 0,
        pitch: 0,
        scale: 50,
        zoom: 1.0,
        center: [400, 300]
      });

      // At yaw=0, pitch=0:
      // xCam = x, yCam = -z, depth = y
      // sx = cx + x * S, sy = cy - z * S
      const [sx, sy, depth] = cam.project(2, 5, 3);
      expect(sx).toBeCloseTo(400 + 2 * 50);
      expect(sy).toBeCloseTo(300 - 3 * 50);
      expect(depth).toBeCloseTo(5);
    });

    it('handles orbit, pan, zoom, and reset operations', () => {
      const cam = new Camera3D({ yaw: 40, pitch: 30, panX: 0, panY: 0, zoom: 1.0 });

      cam.orbitBy(15, 10);
      expect(cam.yaw).toBe(55);
      expect(cam.pitch).toBe(40);

      cam.panBy(25, -15);
      expect(cam.panX).toBe(25);
      expect(cam.panY).toBe(-15);

      cam.zoomBy(1.2);
      expect(cam.zoom).toBeCloseTo(1.2);

      cam.reset();
      expect(cam.yaw).toBe(40);
      expect(cam.pitch).toBe(30);
      expect(cam.panX).toBe(0);
      expect(cam.panY).toBe(0);
      expect(cam.zoom).toBe(1.0);
    });

    it('supports perspective projection mode', () => {
      const cam = new Camera3D({
        yaw: 0,
        pitch: 0,
        scale: 50,
        zoom: 1.0,
        center: [400, 300],
        projection: 'perspective',
        fov: 500
      });

      const [sxNear] = cam.project(2, 0, 0);
      const [sxFoV] = cam.project(2, 500, 0); // depth = 500 -> perspectiveScale = 500 / (500 + 500) = 0.5

      expect(sxNear - 400).toBeCloseTo(100);
      expect(sxFoV - 400).toBeCloseTo(50);
    });

    it('transforms normal vectors accurately for lighting calculations', () => {
      const cam0 = new Camera3D({ yaw: 0, pitch: 0 });
      // At pitch 0, Z (up normal [0, 0, 1]) projects to negative camera Y:
      const [nx0, ny0, nz0] = cam0.rotateNormal(0, 0, 1);
      expect(nx0).toBeCloseTo(0);
      expect(ny0).toBeCloseTo(-1);
      expect(nz0).toBeCloseTo(0);

      // At pitch 90, Z points directly along camera depth:
      const cam90 = new Camera3D({ yaw: 0, pitch: 90 });
      const [nx90, ny90, nz90] = cam90.rotateNormal(0, 0, 1);
      expect(nx90).toBeCloseTo(0);
      expect(ny90).toBeCloseTo(0);
      expect(nz90).toBeCloseTo(1);
    });
  });

  describe('Colormap & Hillshade Shading', () => {
    it('includes all 7 scientific and artistic colormap palettes', () => {
      const names = Colormap.listNames();
      expect(names).toContain('spectrum');
      expect(names).toContain('viridis');
      expect(names).toContain('plasma');
      expect(names).toContain('ocean');
      expect(names).toContain('sunset');
      expect(names).toContain('turbo');
      expect(names).toContain('coolwarm');
    });

    it('samples colors continuously with smooth interpolation', () => {
      const rgb0 = Colormap.sampleRgb('viridis', 0.0);
      const rgb1 = Colormap.sampleRgb('viridis', 1.0);
      const rgbMid = Colormap.sampleRgb('viridis', 0.5);

      expect(rgb0).toEqual([68, 1, 84]);
      expect(rgb1).toEqual([253, 231, 37]);
      expect(rgbMid[0]).toBeGreaterThan(20);
      expect(rgbMid[0]).toBeLessThan(100);
    });

    it('applies 3D hillshade diffuse lighting based on surface normal', () => {
      const lightFacingNormal: [number, number, number] = [0.42, -0.56, 0.71];
      const lightAwayNormal: [number, number, number] = [-0.42, 0.56, -0.71];

      const litColor = Colormap.sampleWithLighting('spectrum', 0.5, lightFacingNormal);
      const unlitColor = Colormap.sampleWithLighting('spectrum', 0.5, lightAwayNormal);

      expect(litColor).not.toEqual(unlitColor);
      expect(litColor.startsWith('rgb(')).toBe(true);
      expect(unlitColor.startsWith('rgb(')).toBe(true);
    });

    it('generates valid CSS linear-gradient string', () => {
      const grad = Colormap.toCssGradient('ocean', 'to bottom');
      expect(grad.startsWith('linear-gradient(to bottom,')).toBe(true);
      expect(grad).toContain('rgb(');
    });

    it('supports custom user-registered palettes', () => {
      Colormap.register('monochrome', [
        { t: 0.0, color: [0, 0, 0] },
        { t: 1.0, color: [255, 255, 255] }
      ]);

      expect(Colormap.listNames()).toContain('monochrome');
      const mid = Colormap.sampleRgb('monochrome', 0.5);
      expect(mid[0]).toBe(128);
      expect(mid[1]).toBe(128);
      expect(mid[2]).toBe(128);
    });
  });

  describe('LabRegistry (Dynamic Lab Modules)', () => {
    it('registers and retrieves custom interactive lab modules', () => {
      const mockSetup = vi.fn();
      const mockTeardown = vi.fn();

      const testModule: LabModule = {
        id: 'quantum_lab',
        name: 'Quantum Wave Simulator',
        category: 'physics',
        icon: '⚛️',
        description: 'Schrödinger wave packet evolution',
        setup: mockSetup,
        teardown: mockTeardown
      };

      LabRegistry.register(testModule);

      expect(LabRegistry.has('quantum_lab')).toBe(true);
      expect(LabRegistry.get('quantum_lab')?.name).toBe('Quantum Wave Simulator');

      const physicsLabs = LabRegistry.getByCategory('physics');
      expect(physicsLabs.some(l => l.id === 'quantum_lab')).toBe(true);

      const mod = LabRegistry.get('quantum_lab')!;
      mod.setup({});
      expect(mockSetup).toHaveBeenCalledTimes(1);

      LabRegistry.unregister('quantum_lab');
      expect(LabRegistry.has('quantum_lab')).toBe(false);
    });
  });

  describe('Dynamic Renderer Switching & WebGL2 Architecture', () => {
    it('clones canvas and fires onCanvasReplaced when switching renderers', () => {
      // Mock DOM environment
      const mockParent = {
        replaceChild: vi.fn()
      };
      const mockOldCanvas = {
        id: 'main-canvas',
        className: 'render-surface',
        style: { cssText: 'width: 100%; height: 100%;' },
        width: 1200,
        height: 800,
        parentElement: mockParent,
        getContext: vi.fn(),
        getBoundingClientRect: vi.fn().mockReturnValue({ width: 1200, height: 800 })
      } as unknown as HTMLCanvasElement;

      const mockNewCanvas = {
        id: '',
        className: '',
        style: { cssText: '' },
        width: 0,
        height: 0,
        getBoundingClientRect: vi.fn().mockReturnValue({ width: 1200, height: 800 })
      };

      const originalDoc = globalThis.document;
      globalThis.document = {
        createElement: vi.fn().mockImplementation((tag: string) => {
          if (tag === 'canvas') return mockNewCanvas;
          return {};
        })
      } as any;

      const mockInitialRenderer = {
        name: 'mock',
        stats: { drawCalls: 0, primitiveCount: 0, frameTimeMs: 0 },
        init: vi.fn(),
        renderScene: vi.fn(),
        beginFrame: vi.fn(),
        endFrame: vi.fn(),
        resize: vi.fn(),
        dispose: vi.fn()
      };

      const engine = new Engine({
        canvas: mockOldCanvas,
        renderer: mockInitialRenderer,
        autoResize: false
      });

      const canvasReplacedSpy = vi.fn();
      engine.onCanvasReplaced(canvasReplacedSpy);

      const mockTargetRenderer = {
        name: 'mockTarget',
        stats: { drawCalls: 0, primitiveCount: 0, frameTimeMs: 0 },
        init: vi.fn(),
        renderScene: vi.fn(),
        beginFrame: vi.fn(),
        endFrame: vi.fn(),
        resize: vi.fn(),
        dispose: vi.fn()
      };

      engine.setRenderer(mockTargetRenderer);

      // Verify canvas was cloned with matching attributes
      expect(mockParent.replaceChild).toHaveBeenCalledWith(mockNewCanvas, mockOldCanvas);
      expect(mockNewCanvas.id).toBe('main-canvas');
      expect(mockNewCanvas.className).toBe('render-surface');
      expect(mockNewCanvas.width).toBe(1200);
      expect(mockNewCanvas.height).toBe(800);

      // Verify callbacks fired
      expect(canvasReplacedSpy).toHaveBeenCalledTimes(1);
      expect(canvasReplacedSpy).toHaveBeenCalledWith(mockNewCanvas);

      // Verify new renderer initialized with new canvas
      expect(mockTargetRenderer.init).toHaveBeenCalledWith(mockNewCanvas);

      // Cleanup
      globalThis.document = originalDoc;
    });

    it('OrbitControls updates target canvas and event listeners via setCanvas', () => {
      const cam = new Camera3D();
      const oldRemoveListener = vi.fn();
      const oldAddListener = vi.fn();
      const newAddListener = vi.fn();

      const oldCanvas = {
        style: { cursor: '' },
        addEventListener: oldAddListener,
        removeEventListener: oldRemoveListener
      } as unknown as HTMLElement;

      const newCanvas = {
        style: { cursor: '' },
        addEventListener: newAddListener,
        removeEventListener: vi.fn()
      } as unknown as HTMLElement;

      const controls = new OrbitControls({ camera: cam, canvas: oldCanvas });
      expect(oldAddListener).toHaveBeenCalled();

      controls.setCanvas(newCanvas);
      expect(oldRemoveListener).toHaveBeenCalled();
      expect(newAddListener).toHaveBeenCalled();

      controls.dispose();
    });

    it('WebGLRenderer throws descriptive error if WebGL 2.0 context is unavailable', () => {
      const mockCanvas = {
        getContext: vi.fn().mockReturnValue(null)
      } as unknown as HTMLCanvasElement;

      const renderer = new WebGLRenderer();
      expect(() => renderer.init(mockCanvas)).toThrow('WebGL 2.0 context could not be created');
    });

    it('VisualScene forwards renderer replacement and updates canvas getter', () => {
      const mockCanvas = {
        width: 800,
        height: 600,
        getContext: vi.fn().mockReturnValue({
          save: vi.fn(),
          restore: vi.fn(),
          setTransform: vi.fn(),
          clearRect: vi.fn(),
          fillRect: vi.fn()
        })
      } as unknown as HTMLCanvasElement;

      const scene = new VisualScene(mockCanvas, {
        autoResize: false
      });

      expect(scene.canvas).toBe(mockCanvas);

      const mockNewRenderer = {
        name: 'webgl2',
        stats: { drawCalls: 0, primitiveCount: 0, frameTimeMs: 0 },
        init: vi.fn(),
        renderScene: vi.fn(),
        beginFrame: vi.fn(),
        endFrame: vi.fn(),
        resize: vi.fn(),
        dispose: vi.fn()
      };

      scene.setRenderer(mockNewRenderer);
      expect(mockNewRenderer.init).toHaveBeenCalled();

      scene.dispose();
    });
  });
});
