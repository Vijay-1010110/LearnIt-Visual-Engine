import { SceneIR } from '../../../runtime/src/parser/SceneIR';

export interface SceneTemplateMeta {
  id: string;
  name: string;
  category: 'calculus' | 'linear_algebra' | 'physics' | 'geometry' | 'machine_learning' | 'signal_processing';
  description: string;
  template: SceneIR;
}

export const SCENE_TEMPLATES: Record<string, SceneTemplateMeta> = {
  calculus_integral: {
    id: 'calculus_integral',
    name: 'Definite Integral & Riemann Sums',
    category: 'calculus',
    description: 'Template for plotting a continuous mathematical curve with approximating Riemann rectangles and coordinate axes.',
    template: {
      version: '1.0',
      id: 'template_calculus',
      title: 'Calculus: Area Under Curve',
      dimensions: { width: 1280, height: 720 },
      backgroundColor: '#050814',
      entities: [
        {
          id: 'title',
          transform: { position: [640, 48] },
          primitives: [
            { type: 'text', text: 'Area Under Curve ∫ f(x) dx', fontSize: 20, fontWeight: '700', color: '#38bdf8' }
          ]
        },
        {
          id: 'axis_x',
          primitives: [{ type: 'line', start: [160, 540], end: [1120, 540], color: '#475569', width: 2 }]
        },
        {
          id: 'axis_y',
          primitives: [{ type: 'line', start: [200, 570], end: [200, 140], color: '#475569', width: 2 }]
        }
      ]
    }
  },

  vector_addition: {
    id: 'vector_addition',
    name: 'Vector Mathematics & Parallelogram',
    category: 'linear_algebra',
    description: 'Template for 2D vectors with origin axes, component projections, and resultant vector addition.',
    template: {
      version: '1.0',
      id: 'template_vectors',
      title: 'Vector Addition w⃗ = u⃗ + v⃗',
      dimensions: { width: 1280, height: 720 },
      backgroundColor: '#050814',
      entities: [
        {
          id: 'title',
          transform: { position: [640, 48] },
          primitives: [{ type: 'text', text: 'Vector Addition: Parallelogram Rule', fontSize: 20, color: '#38bdf8' }]
        },
        {
          id: 'vec_u',
          primitives: [{ type: 'arrow', start: [640, 400], end: [800, 300], color: '#38bdf8', width: 4 }]
        },
        {
          id: 'vec_v',
          primitives: [{ type: 'arrow', start: [640, 400], end: [550, 250], color: '#34d399', width: 4 }]
        }
      ]
    }
  },

  physics_optics: {
    id: 'physics_optics',
    name: 'Geometric Optics: Thin Lens Refraction',
    category: 'physics',
    description: 'Template for thin convex/concave lens refraction with focal points, optical axis, and ray tracing.',
    template: {
      version: '1.0',
      id: 'template_optics',
      title: 'Thin Lens Ray Tracing',
      dimensions: { width: 1280, height: 720 },
      backgroundColor: '#050814',
      entities: [
        {
          id: 'axis',
          primitives: [{ type: 'line', start: [100, 360], end: [1180, 360], color: '#475569', width: 1.5, dash: [8, 4] }]
        },
        {
          id: 'lens',
          transform: { position: [640, 360] },
          primitives: [
            { type: 'rectangle', width: 28, height: 320, cornerRadius: 14, fill: 'rgba(56, 189, 248, 0.25)', stroke: '#38bdf8', strokeWidth: 2 }
          ]
        }
      ]
    }
  },

  ml_regression: {
    id: 'ml_regression',
    name: 'Machine Learning: Bias-Variance & Overfitting',
    category: 'machine_learning',
    description: 'Template for machine learning curve fitting, bias-variance tradeoff, noisy training samples, and polynomial degree comparisons.',
    template: {
      version: '1.0',
      id: 'template_ml_regression',
      title: 'Machine Learning Curve Fitting',
      dimensions: { width: 1280, height: 720 },
      backgroundColor: '#030611',
      entities: [
        {
          id: 'title',
          transform: { position: [640, 50] },
          primitives: [{ type: 'text', text: 'Polynomial Regression: Bias vs Variance', fontSize: 20, color: '#38bdf8' }]
        },
        {
          id: 'axis_x',
          transform: { position: [640, 380] },
          primitives: [{ type: 'line', start: [-450, 0], end: [450, 0], color: '#475569', width: 1.5 }]
        },
        {
          id: 'axis_y',
          transform: { position: [640, 380] },
          primitives: [{ type: 'line', start: [0, -220], end: [0, 220], color: '#475569', width: 1.5 }]
        }
      ]
    }
  },

  fourier_synthesis: {
    id: 'fourier_synthesis',
    name: 'Fourier Series & Harmonic Wave Synthesis',
    category: 'signal_processing',
    description: 'Template for decomposing and synthesizing periodic waveforms into sinusoidal harmonics f(t) = 4/π Σ sin((2k-1)t)/(2k-1).',
    template: {
      version: '1.0',
      id: 'template_fourier',
      title: 'Fourier Series Wave Synthesis',
      dimensions: { width: 1280, height: 720 },
      backgroundColor: '#030611',
      entities: [
        {
          id: 'title',
          transform: { position: [640, 48] },
          primitives: [{ type: 'text', text: 'Fourier Series: Harmonic Wave Synthesis', fontSize: 20, color: '#38bdf8' }]
        },
        {
          id: 'axis_x',
          primitives: [{ type: 'line', start: [180, 400], end: [1100, 400], color: '#475569', width: 1.5 }]
        },
        {
          id: 'axis_y',
          primitives: [{ type: 'line', start: [640, 160], end: [640, 620], color: '#475569', width: 1.5 }]
        }
      ]
    }
  },

  growing_rectangle: {
    id: 'growing_rectangle',
    name: 'Calculus: Product Rule & Area Expansion',
    category: 'calculus',
    description: 'Template for geometric calculus proofs showing rectangle boundary differential strips d(uv) = u·dv + v·du.',
    template: {
      version: '1.0',
      id: 'template_growing_rectangle',
      title: 'Calculus: Geometric Product Rule',
      dimensions: { width: 1280, height: 720 },
      backgroundColor: '#030611',
      entities: [
        {
          id: 'title',
          transform: { position: [640, 48] },
          primitives: [{ type: 'text', text: 'Geometric Proof: d(uv) = u·dv + v·du', fontSize: 20, color: '#38bdf8' }]
        },
        {
          id: 'base_rect',
          transform: { position: [200, 240] },
          primitives: [{ type: 'rectangle', width: 260, height: 180, fill: 'rgba(56, 189, 248, 0.35)', stroke: '#38bdf8', strokeWidth: 2 }]
        }
      ]
    }
  },

  surface_integral: {
    id: 'surface_integral',
    name: 'Multivariable Calculus: Area Under Surface (Double Integral)',
    category: 'calculus',
    description: 'Template for 3D isometric surface plotting, multivariable double integrals ∬ f(x,y) dA, and Riemann cuboid volume approximations.',
    template: {
      version: '1.0',
      id: 'template_surface_integral',
      title: 'Multivariable Calculus: Area Under Surface',
      dimensions: { width: 1280, height: 720 },
      backgroundColor: '#03060f',
      entities: [
        {
          id: 'title',
          transform: { position: [640, 48] },
          primitives: [{ type: 'text', text: 'Double Integral ∬ f(x,y) dA', fontSize: 20, color: '#38bdf8' }]
        }
      ]
    }
  }
};
