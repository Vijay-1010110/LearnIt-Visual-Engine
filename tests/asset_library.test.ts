import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  Asset,
  AssetLibrary,
  AssetOptions,
  SceneParser,
  SceneIR,
  VisualScene,
  AABB
} from '../packages/runtime/src';

describe('AssetLibrary & Asset Primitive', () => {
  beforeEach(() => {
    AssetLibrary.initBuiltIns();
  });

  describe('AssetLibrary Registry & Catalog', () => {
    it('initializes with at least 100 built-in STEM models across all domains', () => {
      const models = AssetLibrary.list();
      // Core base models
      expect(models).toContain('car');
      expect(models).toContain('bicycle');
      expect(models).toContain('cart');
      expect(models).toContain('rocket');
      expect(models).toContain('pendulum');
      expect(models).toContain('pulley');
      expect(models).toContain('spring_mass');
      expect(models).toContain('beaker');
      expect(models).toContain('battery');
      expect(models).toContain('telescope');

      // Math & Algebra
      expect(models).toContain('coordinate_grid');
      expect(models).toContain('unit_circle');
      expect(models).toContain('pythagorean_triangle');

      // Calculus
      expect(models).toContain('tangent_secant');
      expect(models).toContain('riemann_strip');
      expect(models).toContain('differential_triangle');

      // Vectors & Linear Algebra
      expect(models).toContain('basis_2d');
      expect(models).toContain('basis_3d');
      expect(models).toContain('cross_product_rh');

      // Classical Mechanics
      expect(models).toContain('lever_fulcrum');
      expect(models).toContain('inclined_plane');
      expect(models).toContain('double_pendulum');

      // Space & Astronomy
      expect(models).toContain('sun_star');
      expect(models).toContain('gas_giant');
      expect(models).toContain('black_hole');

      // Waves & Optics
      expect(models).toContain('water_wave');
      expect(models).toContain('sine_wave');
      expect(models).toContain('convex_lens');

      // Electromagnetism
      expect(models).toContain('resistor');
      expect(models).toContain('capacitor');
      expect(models).toContain('bar_magnet');

      // Thermodynamics
      expect(models).toContain('piston_chamber');
      expect(models).toContain('thermometer');
      expect(models).toContain('carnot_engine');

      // Chemistry
      expect(models).toContain('erlenmeyer_flask');
      expect(models).toContain('benzene_ring');
      expect(models).toContain('water_molecule');

      // Quantum Physics
      expect(models).toContain('bohr_atom');
      expect(models).toContain('wave_packet');
      expect(models).toContain('bloch_sphere');

      expect(models.length).toBeGreaterThanOrEqual(100);
    });

    it('resolves model aliases correctly', () => {
      expect(AssetLibrary.has('bicycle')).toBe(true);
      expect(AssetLibrary.has('cycle')).toBe(true);
      expect(AssetLibrary.has('bike')).toBe(true);
      expect(AssetLibrary.get('cycle')?.name).toBe('bicycle');

      expect(AssetLibrary.has('cart')).toBe(true);
      expect(AssetLibrary.has('toy')).toBe(true);
      expect(AssetLibrary.get('toy')?.name).toBe('cart');

      expect(AssetLibrary.has('spring')).toBe(true);
      expect(AssetLibrary.get('spring')?.name).toBe('spring_mass');
    });

    it('is case-insensitive', () => {
      expect(AssetLibrary.has('CAR')).toBe(true);
      expect(AssetLibrary.has('Car')).toBe(true);
      expect(AssetLibrary.get('bIcYcLe')?.name).toBe('bicycle');
    });

    it('allows registering custom models', () => {
      const customModel = {
        name: 'custom_drone',
        aliases: ['quadcopter'],
        defaultBounds: { minX: -20, minY: -10, maxX: 20, maxY: 10 },
        draw: vi.fn()
      };
      AssetLibrary.register(customModel);

      expect(AssetLibrary.has('custom_drone')).toBe(true);
      expect(AssetLibrary.has('quadcopter')).toBe(true);
      expect(AssetLibrary.get('quadcopter')?.name).toBe('custom_drone');
    });
  });

  describe('Asset Primitive Instance & Bounds', () => {
    it('creates an Asset primitive with defaults', () => {
      const asset = new Asset({ model: 'car' });
      expect(asset.type).toBe('asset');
      expect(asset.model).toBe('car');
      expect(asset.color).toBe('#38bdf8');
      expect(asset.scaleX).toBe(1);
      expect(asset.scaleY).toBe(1);
    });

    it('calculates bounds accurately based on model and uniform scale', () => {
      const asset = new Asset({ model: 'car', scale: 2.0 });
      const bounds = asset.getLocalBounds();
      // default car bounds are minX: -55, maxX: 55, minY: -28, maxY: 18
      expect(bounds.min.x).toBe(-110);
      expect(bounds.max.x).toBe(110);
      expect(bounds.min.y).toBe(-56);
      expect(bounds.max.y).toBe(36);
    });

    it('handles non-uniform scaling [scaleX, scaleY]', () => {
      const asset = new Asset({ model: 'cart', scale: [1.5, 2.0] });
      const bounds = asset.getLocalBounds();
      // default cart bounds: minX: -42, minY: -20, maxX: 42, maxY: 16
      expect(bounds.min.x).toBeCloseTo(-42 * 1.5);
      expect(bounds.max.x).toBeCloseTo(42 * 1.5);
      expect(bounds.min.y).toBeCloseTo(-20 * 2.0);
      expect(bounds.max.y).toBeCloseTo(16 * 2.0);
    });

    it('handles flipX and flipY', () => {
      const asset = new Asset({ model: 'car', flipX: true, flipY: true });
      expect(asset.flipX).toBe(true);
      expect(asset.flipY).toBe(true);
      const bounds = asset.getLocalBounds();
      expect(bounds.min.x).toBe(-55);
      expect(bounds.max.x).toBe(55);
    });
  });

  describe('Canvas 2D Rendering of All Built-in Models', () => {
    function createMockCtx(): CanvasRenderingContext2D {
      return {
        save: vi.fn(),
        restore: vi.fn(),
        beginPath: vi.fn(),
        closePath: vi.fn(),
        moveTo: vi.fn(),
        lineTo: vi.fn(),
        arc: vi.fn(),
        ellipse: vi.fn(),
        quadraticCurveTo: vi.fn(),
        bezierCurveTo: vi.fn(),
        rect: vi.fn(),
        roundRect: vi.fn(),
        strokeRect: vi.fn(),
        fillRect: vi.fn(),
        clearRect: vi.fn(),
        stroke: vi.fn(),
        fill: vi.fn(),
        scale: vi.fn(),
        rotate: vi.fn(),
        translate: vi.fn(),
        fillText: vi.fn(),
        setLineDash: vi.fn(),
        createLinearGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
        createRadialGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
        lineWidth: 1,
        strokeStyle: '#000',
        fillStyle: '#000',
        lineCap: 'butt',
        lineJoin: 'miter',
        globalAlpha: 1,
        font: '10px sans-serif',
        textAlign: 'start',
        textBaseline: 'alphabetic'
      } as unknown as CanvasRenderingContext2D;
    }

    it('draws every single registered built-in model without throwing exceptions', () => {
      const allModels = AssetLibrary.list();
      expect(allModels.length).toBeGreaterThanOrEqual(100);

      for (const model of allModels) {
        const asset = new Asset({ model, color: '#38bdf8', secondaryColor: '#f59e0b' });
        const mockCtx = createMockCtx();
        expect(() => asset.draw(mockCtx, 1.0)).not.toThrow();
        expect(mockCtx.save).toHaveBeenCalled();
        expect(mockCtx.restore).toHaveBeenCalled();
      }
    });

    it('draws models in wireframe mode without errors', () => {
      const asset = new Asset({ model: 'car', wireframe: true });
      const mockCtx = createMockCtx();
      expect(() => asset.draw(mockCtx, 1.0)).not.toThrow();
    });

    it('renders graceful fallback box for unknown model names', () => {
      const asset = new Asset({ model: 'non_existent_unregistered_model' });
      const mockCtx = createMockCtx();
      expect(() => asset.draw(mockCtx, 1.0)).not.toThrow();
      expect(mockCtx.strokeRect).toHaveBeenCalled();
      expect(mockCtx.fillText).toHaveBeenCalledWith('? non_existent_unregistered_model', 0, 0);
    });
  });

  describe('SceneParser Scene IR Integration', () => {
    it('parses an asset primitive in entity primitives array', () => {
      const ir: SceneIR = {
        version: '1.0',
        id: 'test-asset-scene',
        title: 'Asset Test',
        dimensions: { width: 800, height: 320 },
        entities: [
          {
            id: 'car1',
            transform: { position: [100, 200] },
            primitives: [
              {
                type: 'asset',
                model: 'car',
                color: '#38bdf8',
                scale: 1.2
              }
            ]
          }
        ]
      };

      const result = SceneParser.parse(ir);
      const entity = result.entityMap.get('car1');
      expect(entity).toBeDefined();
      expect(entity?.primitives.length).toBe(1);
      const prim = entity?.primitives[0] as Asset;
      expect(prim.type).toBe('asset');
      expect(prim.model).toBe('car');
      expect(prim.color).toBe('#38bdf8');
      expect(prim.scaleX).toBe(1.2);
    });

    it('parses entity-level string shorthand: "asset": "bicycle"', () => {
      const ir: SceneIR = {
        version: '1.0',
        id: 'test-shorthand-scene',
        title: 'Shorthand Test',
        dimensions: { width: 800, height: 320 },
        entities: [
          {
            id: 'bike1',
            transform: { position: [250, 150] },
            asset: 'bicycle'
          }
        ]
      };

      const result = SceneParser.parse(ir);
      const entity = result.entityMap.get('bike1');
      expect(entity).toBeDefined();
      expect(entity?.primitives.length).toBe(1);
      const prim = entity?.primitives[0] as Asset;
      expect(prim.type).toBe('asset');
      expect(prim.model).toBe('bicycle');
    });

    it('parses entity-level object shorthand: "asset": { model: "rocket", thrust: true }', () => {
      const ir: SceneIR = {
        version: '1.0',
        id: 'test-object-shorthand',
        title: 'Object Shorthand Test',
        dimensions: { width: 800, height: 320 },
        entities: [
          {
            id: 'rocket1',
            transform: { position: [400, 160] },
            asset: {
              model: 'rocket',
              color: '#f8fafc',
              secondaryColor: '#ef4444',
              scale: 0.8,
              thrust: true
            }
          }
        ]
      };

      const result = SceneParser.parse(ir);
      const entity = result.entityMap.get('rocket1');
      expect(entity).toBeDefined();
      const prim = entity?.primitives[0] as Asset;
      expect(prim.type).toBe('asset');
      expect(prim.model).toBe('rocket');
      expect(prim.scaleX).toBe(0.8);
      expect(prim.props.thrust).toBe(true);
    });
  });

  describe('VisualScene Fluent Builder', () => {
    it('creates an asset entity using scene.asset()', () => {
      const mockCanvas = {
        width: 800,
        height: 600,
        getContext: vi.fn(() => null)
      } as unknown as HTMLCanvasElement;
      const mockRenderer = {
        init: vi.fn(),
        beginFrame: vi.fn(),
        render: vi.fn(),
        renderScene: vi.fn(),
        endFrame: vi.fn(),
        dispose: vi.fn(),
        resize: vi.fn(),
        stats: { fps: 60, frameTimeMs: 16, drawCalls: 0 }
      };
      const vs = new VisualScene(mockCanvas, { renderer: mockRenderer as any, autoResize: false });

      const fluent = vs.asset('cart', {
        name: 'dynamicsCart',
        color: '#2563eb',
        scale: 1.5
      }).at(300, 180);

      expect(fluent).toBeDefined();
      const entity = fluent.entity;
      expect(entity.name).toBe('dynamicsCart');
      expect(entity.transform.position.x).toBe(300);
      expect(entity.transform.position.y).toBe(180);
      expect(entity.primitives.length).toBe(1);

      const asset = entity.primitives[0] as Asset;
      expect(asset.type).toBe('asset');
      expect(asset.model).toBe('cart');
      expect(asset.scaleX).toBe(1.5);
    });
  });
});
