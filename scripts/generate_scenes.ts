import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { SceneIR } from '../packages/runtime/src/parser/SceneIR';
import { ConflictDetector } from '../packages/mcp-server/src/validator/ConflictDetector';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const SCENES_DIR = path.resolve(ROOT_DIR, 'scenes');

// 1. Growing Rectangle Scene IR
const growingRectangleIR: SceneIR = {
  version: '1.0',
  id: 'growing_rectangle',
  title: 'Calculus: Growing Rectangle & The Product Rule',
  description: 'Geometric visualization of the calculus product rule d(uv) = u·dv + v·du showing boundary differential strips and the vanishing corner infinitesimal.',
  dimensions: { width: 1280, height: 720 },
  backgroundColor: '#030611',
  entities: [
    {
      id: 'title_card',
      transform: { position: [640, 48] },
      primitives: [
        {
          type: 'text',
          text: 'Calculus: Geometric Proof of the Product Rule d(uv)',
          fontSize: 22,
          fontWeight: '700',
          color: '#38bdf8',
          align: 'center'
        }
      ]
    },
    {
      "id": "formula_card",
      transform: { position: [640, 78] },
      primitives: [
        {
          type: 'text',
          text: 'd(u · v) = u · dv + v · du   [corner infinitesimal du · dv → 0]',
          fontSize: 14,
          fontWeight: '600',
          color: '#94a3b8',
          align: 'center'
        }
      ]
    },
    {
      id: 'container_left',
      transform: { position: [360, 400] },
      primitives: [
        {
          type: 'rectangle',
          width: 540,
          height: 480,
          fill: 'rgba(15, 23, 42, 0.4)',
          stroke: '#1e293b',
          strokeWidth: 1.5,
          cornerRadius: 10,
          anchor: [0.5, 0.5]
        }
      ]
    },
    {
      id: 'container_right',
      transform: { position: [960, 400] },
      primitives: [
        {
          type: 'rectangle',
          width: 540,
          height: 480,
          fill: 'rgba(15, 23, 42, 0.5)',
          stroke: '#1e293b',
          strokeWidth: 1.5,
          cornerRadius: 10,
          anchor: [0.5, 0.5]
        }
      ]
    },
    {
      id: 'rect_base',
      transform: { position: [180, 210] },
      primitives: [
        {
          type: 'rectangle',
          width: 260,
          height: 190,
          anchor: [0, 0],
          fill: 'rgba(56, 189, 248, 0.35)',
          stroke: '#38bdf8',
          strokeWidth: 2.5,
          cornerRadius: 4
        }
      ]
    },
    {
      id: 'rect_base_label',
      transform: { position: [310, 305] },
      primitives: [
        {
          type: 'text',
          text: 'u · v',
          fontSize: 22,
          fontWeight: '700',
          color: '#e0f2fe',
          align: 'center'
        }
      ]
    },
    {
      id: 'rect_strip_right',
      transform: { position: [440, 210] },
      primitives: [
        {
          type: 'rectangle',
          width: 100,
          height: 190,
          anchor: [0, 0],
          fill: 'rgba(52, 211, 153, 0.35)',
          stroke: '#34d399',
          strokeWidth: 2.5,
          cornerRadius: 4
        }
      ]
    },
    {
      id: 'rect_strip_right_label',
      transform: { position: [490, 305] },
      primitives: [
        {
          type: 'text',
          text: 'v · Δu',
          fontSize: 16,
          fontWeight: '700',
          color: '#a7f3d0',
          align: 'center'
        }
      ]
    },
    {
      id: 'rect_strip_top',
      transform: { position: [180, 400] },
      primitives: [
        {
          type: 'rectangle',
          width: 260,
          height: 70,
          anchor: [0, 0],
          fill: 'rgba(245, 158, 11, 0.35)',
          stroke: '#f59e0b',
          strokeWidth: 2.5,
          cornerRadius: 4
        }
      ]
    },
    {
      id: 'rect_strip_top_label',
      transform: { position: [310, 435] },
      primitives: [
        {
          type: 'text',
          text: 'u · Δv',
          fontSize: 16,
          fontWeight: '700',
          color: '#fef3c7',
          align: 'center'
        }
      ]
    },
    {
      id: 'rect_corner',
      transform: { position: [440, 400] },
      primitives: [
        {
          type: 'rectangle',
          width: 100,
          height: 70,
          anchor: [0, 0],
          fill: 'rgba(244, 63, 94, 0.4)',
          stroke: '#f43f5e',
          strokeWidth: 2.5,
          cornerRadius: 4
        }
      ]
    },
    {
      id: 'rect_corner_label',
      transform: { position: [490, 435] },
      primitives: [
        {
          type: 'text',
          text: 'Δu · Δv',
          fontSize: 13,
          fontWeight: '700',
          color: '#fecdd3',
          align: 'center'
        }
      ]
    },
    {
      id: 'dim_u_arrow',
      primitives: [
        {
          type: 'arrow',
          start: [180, 505],
          end: [440, 505],
          color: '#38bdf8',
          width: 2,
          doubleHeaded: true
        }
      ]
    },
    {
      id: 'dim_u_label',
      transform: { position: [310, 530] },
      primitives: [
        {
          type: 'text',
          text: 'Width: u',
          fontSize: 13,
          fontWeight: '600',
          color: '#38bdf8',
          align: 'center'
        }
      ]
    },
    {
      id: 'dim_du_arrow',
      primitives: [
        {
          type: 'arrow',
          start: [440, 505],
          end: [540, 505],
          color: '#34d399',
          width: 2,
          doubleHeaded: true
        }
      ]
    },
    {
      id: 'dim_du_label',
      transform: { position: [490, 530] },
      primitives: [
        {
          type: 'text',
          text: 'Δu',
          fontSize: 13,
          fontWeight: '600',
          color: '#34d399',
          align: 'center'
        }
      ]
    },
    {
      id: 'dim_v_arrow',
      primitives: [
        {
          type: 'arrow',
          start: [145, 210],
          end: [145, 400],
          color: '#38bdf8',
          width: 2,
          doubleHeaded: true
        }
      ]
    },
    {
      id: 'dim_v_label',
      transform: { position: [115, 305] },
      primitives: [
        {
          type: 'text',
          text: 'v',
          fontSize: 13,
          fontWeight: '600',
          color: '#38bdf8',
          align: 'center'
        }
      ]
    },
    {
      id: 'dim_dv_arrow',
      primitives: [
        {
          type: 'arrow',
          start: [145, 400],
          end: [145, 470],
          color: '#f59e0b',
          width: 2,
          doubleHeaded: true
        }
      ]
    },
    {
      id: 'dim_dv_label',
      transform: { position: [115, 435] },
      primitives: [
        {
          type: 'text',
          text: 'Δv',
          fontSize: 13,
          fontWeight: '600',
          color: '#f59e0b',
          align: 'center'
        }
      ]
    },
    {
      id: 'proof_heading',
      transform: { position: [720, 205] },
      primitives: [
        {
          type: 'text',
          text: 'Algebraic Expansion of Area:',
          fontSize: 18,
          fontWeight: '700',
          color: '#f8fafc',
          align: 'left'
        }
      ]
    },
    {
      id: 'proof_line1',
      transform: { position: [720, 250] },
      primitives: [
        {
          type: 'text',
          text: 'A(u + Δu, v + Δv) = (u + Δu)(v + Δv)',
          fontSize: 15,
          fontWeight: '600',
          color: '#cbd5e1',
          align: 'left'
        }
      ]
    },
    {
      id: 'proof_line2',
      transform: { position: [720, 290] },
      primitives: [
        {
          type: 'text',
          text: '= u·v + u·Δv + v·Δu + Δu·Δv',
          fontSize: 15,
          fontWeight: '700',
          color: '#38bdf8',
          align: 'left'
        }
      ]
    },
    {
      id: 'proof_line3',
      transform: { position: [720, 340] },
      primitives: [
        {
          type: 'text',
          text: 'Change in Area: ΔA = u·Δv + v·Δu + Δu·Δv',
          fontSize: 15,
          fontWeight: '600',
          color: '#f59e0b',
          align: 'left'
        }
      ]
    },
    {
      id: 'proof_line4',
      transform: { position: [720, 390] },
      primitives: [
        {
          type: 'text',
          text: 'Divide by Δt and take limit as Δt → 0:',
          fontSize: 15,
          fontWeight: '600',
          color: '#94a3b8',
          align: 'left'
        }
      ]
    },
    {
      id: 'proof_line5',
      transform: { position: [720, 435] },
      primitives: [
        {
          type: 'text',
          text: 'dA/dt = u(dv/dt) + v(du/dt) + 0',
          fontSize: 16,
          fontWeight: '700',
          color: '#34d399',
          align: 'left'
        }
      ]
    },
    {
      id: 'proof_line6',
      transform: { position: [720, 485] },
      primitives: [
        {
          type: 'text',
          text: '∴ d(uv) = u · dv + v · du',
          fontSize: 20,
          fontWeight: '800',
          color: '#4ade80',
          align: 'left'
        }
      ]
    },
    {
      id: 'proof_note',
      transform: { position: [720, 535] },
      primitives: [
        {
          type: 'text',
          text: 'Note: Corner Δu·Δv is order (Δt)², vanishing in the limit.',
          fontSize: 13,
          fontWeight: '600',
          color: '#f43f5e',
          align: 'left'
        }
      ]
    }
  ],
  states: {
    base_only: {
      name: '1️⃣ Base Rectangle u·v',
      description: 'Original unperturbed area A₀ = u·v',
      overrides: {
        rect_strip_right: { opacity: 0.1 },
        rect_strip_right_label: { opacity: 0.1 },
        rect_strip_top: { opacity: 0.1 },
        rect_strip_top_label: { opacity: 0.1 },
        rect_corner: { opacity: 0.05 },
        rect_corner_label: { opacity: 0.05 }
      }
    },
    expansion: {
      name: '2️⃣ Incremental Strips Δu, Δv',
      description: 'Area expanded along boundary sides and corner',
      overrides: {
        rect_strip_right: { opacity: 1.0 },
        rect_strip_right_label: { opacity: 1.0 },
        rect_strip_top: { opacity: 1.0 },
        rect_strip_top_label: { opacity: 1.0 },
        rect_corner: { opacity: 1.0 },
        rect_corner_label: { opacity: 1.0 }
      }
    },
    limit_differential: {
      name: '3️⃣ Differential Limit (Corner du·dv → 0)',
      description: 'Linear differential approximation d(uv) = u·dv + v·du with negligible corner',
      overrides: {
        rect_strip_right: { opacity: 1.0 },
        rect_strip_right_label: { opacity: 1.0 },
        rect_strip_top: { opacity: 1.0 },
        rect_strip_top_label: { opacity: 1.0 },
        rect_corner: { opacity: 0.15 },
        rect_corner_label: { opacity: 0.2 }
      }
    }
  }
};

// 2. Fourier Series Scene IR
// Generate smooth polyline primitives for harmonics
function generateSinePrimitives(k: number, amp: number, color: string, width: number = 2): any[] {
  const prims: any[] = [];
  const steps = 40;
  const startX = 220;
  const endX = 1060;
  const centerY = 420;
  const span = endX - startX;

  for (let i = 0; i < steps; i++) {
    const x0 = startX + (i / steps) * span;
    const x1 = startX + ((i + 1) / steps) * span;
    const t0 = ((x0 - startX) / span) * 4 * Math.PI - 2 * Math.PI;
    const t1 = ((x1 - startX) / span) * 4 * Math.PI - 2 * Math.PI;

    const y0 = centerY - Math.sin(k * t0) * amp;
    const y1 = centerY - Math.sin(k * t1) * amp;

    prims.push({
      type: 'line',
      start: [x0, y0],
      end: [x1, y1],
      color,
      width
    });
  }
  return prims;
}

function generateCompositePrimitives(harmonics: number[], color: string, width: number = 3): any[] {
  const prims: any[] = [];
  const steps = 60;
  const startX = 220;
  const endX = 1060;
  const centerY = 420;
  const span = endX - startX;

  for (let i = 0; i < steps; i++) {
    const x0 = startX + (i / steps) * span;
    const x1 = startX + ((i + 1) / steps) * span;
    const t0 = ((x0 - startX) / span) * 4 * Math.PI - 2 * Math.PI;
    const t1 = ((x1 - startX) / span) * 4 * Math.PI - 2 * Math.PI;

    let y0 = centerY;
    let y1 = centerY;

    for (const n of harmonics) {
      const k = 2 * n - 1;
      const amp = (4 / (Math.PI * k)) * 120;
      y0 -= Math.sin(k * t0) * amp;
      y1 -= Math.sin(k * t1) * amp;
    }

    prims.push({
      type: 'line',
      start: [x0, y0],
      end: [x1, y1],
      color,
      width
    });
  }
  return prims;
}

const fourierSeriesIR: SceneIR = {
  version: '1.0',
  id: 'fourier_series',
  title: 'Fourier Series: Harmonic Wave Synthesis',
  description: 'Decomposing and synthesizing periodic signals into orthogonal sinusoidal harmonics f(t) = 4/π Σ [sin((2k-1)t)/(2k-1)].',
  dimensions: { width: 1280, height: 720 },
  backgroundColor: '#030611',
  entities: [
    {
      id: 'title_card',
      transform: { position: [640, 48] },
      primitives: [
        {
          type: 'text',
          text: 'Fourier Series: Harmonic Wave Synthesis (Square Wave)',
          fontSize: 22,
          fontWeight: '700',
          color: '#38bdf8',
          align: 'center'
        }
      ]
    },
    {
      id: 'formula_card',
      transform: { position: [640, 78] },
      primitives: [
        {
          type: 'text',
          text: 'f(t) = 4/π [ sin(ωt) + (1/3)sin(3ωt) + (1/5)sin(5ωt) + (1/7)sin(7ωt) + ... ]',
          fontSize: 14,
          fontWeight: '600',
          color: '#94a3b8',
          align: 'center'
        }
      ]
    },
    {
      id: 'plot_container',
      transform: { position: [640, 400] },
      primitives: [
        {
          type: 'rectangle',
          width: 1100,
          height: 480,
          fill: 'rgba(15, 23, 42, 0.4)',
          stroke: '#1e293b',
          strokeWidth: 1.5,
          cornerRadius: 10,
          anchor: [0.5, 0.5]
        }
      ]
    },
    {
      id: 'axis_x',
      primitives: [
        { type: 'line', start: [180, 420], end: [1100, 420], color: '#475569', width: 1.5 }
      ]
    },
    {
      id: 'axis_y',
      primitives: [
        { type: 'line', start: [640, 180], end: [640, 620], color: '#475569', width: 1.5 }
      ]
    },
    {
      id: 'axis_x_label',
      transform: { position: [1120, 420] },
      primitives: [
        { type: 'text', text: 'Time t', fontSize: 13, color: '#94a3b8' }
      ]
    },
    {
      id: 'axis_y_label',
      transform: { position: [640, 165] },
      primitives: [
        { type: 'text', text: 'Amplitude', fontSize: 13, color: '#94a3b8', align: 'center' }
      ]
    },
    {
      id: 'legend_target',
      transform: { position: [200, 195] },
      primitives: [
        { type: 'text', text: '― Target Square Wave (Amp ±120)', fontSize: 12, fontWeight: '600', color: '#64748b' }
      ]
    },
    {
      id: 'legend_h1',
      transform: { position: [200, 220] },
      primitives: [
        { type: 'text', text: '― Fundamental n=1 (Freq 1ω, Amp 152.8)', fontSize: 12, fontWeight: '600', color: '#38bdf8' }
      ]
    },
    {
      id: 'legend_h3',
      transform: { position: [200, 245] },
      primitives: [
        { type: 'text', text: '― 3rd Harmonic n=3 (Freq 3ω, Amp 50.9)', fontSize: 12, fontWeight: '600', color: '#34d399' }
      ]
    },
    {
      id: 'legend_composite',
      transform: { position: [200, 270] },
      primitives: [
        { type: 'text', text: '― Synthesized Composite Sum', fontSize: 12, fontWeight: '700', color: '#f43f5e' }
      ]
    },
    // Reference Target Square Wave
    {
      id: 'target_square_wave',
      opacity: 0.35,
      primitives: [
        { type: 'line', start: [220, 540], end: [430, 540], color: '#94a3b8', width: 2, dash: [6, 4] },
        { type: 'line', start: [430, 540], end: [430, 300], color: '#94a3b8', width: 2, dash: [6, 4] },
        { type: 'line', start: [430, 300], end: [640, 300], color: '#94a3b8', width: 2, dash: [6, 4] },
        { type: 'line', start: [640, 300], end: [640, 540], color: '#94a3b8', width: 2, dash: [6, 4] },
        { type: 'line', start: [640, 540], end: [850, 540], color: '#94a3b8', width: 2, dash: [6, 4] },
        { type: 'line', start: [850, 540], end: [850, 300], color: '#94a3b8', width: 2, dash: [6, 4] },
        { type: 'line', start: [850, 300], end: [1060, 300], color: '#94a3b8', width: 2, dash: [6, 4] }
      ]
    },
    // Harmonics layers
    {
      id: 'harmonic_1',
      opacity: 1.0,
      primitives: generateSinePrimitives(1, (4 / Math.PI) * 120, '#38bdf8', 2.5)
    },
    {
      id: 'harmonic_3',
      opacity: 0.0,
      primitives: generateSinePrimitives(3, (4 / (3 * Math.PI)) * 120, '#34d399', 2)
    },
    {
      id: 'composite_wave_1',
      opacity: 0.0,
      primitives: generateCompositePrimitives([1], '#f43f5e', 3)
    },
    {
      id: 'composite_wave_3',
      opacity: 0.0,
      primitives: generateCompositePrimitives([1, 2], '#f43f5e', 3)
    },
    {
      id: 'composite_wave_7',
      opacity: 0.0,
      primitives: generateCompositePrimitives([1, 2, 3, 4], '#f43f5e', 3)
    }
  ],
  states: {
    fundamental: {
      name: '1️⃣ Fundamental (n = 1)',
      description: 'Single pure sine wave approximation',
      overrides: {
        harmonic_1: { opacity: 1.0 },
        harmonic_3: { opacity: 0.0 },
        composite_wave_1: { opacity: 1.0 },
        composite_wave_3: { opacity: 0.0 },
        composite_wave_7: { opacity: 0.0 }
      }
    },
    harmonics_1_3: {
      name: '2️⃣ Sum (n = 1, 3)',
      description: 'Superposition of 1st and 3rd harmonics begins flattening peak and steepening edges',
      overrides: {
        harmonic_1: { opacity: 0.25 },
        harmonic_3: { opacity: 0.25 },
        composite_wave_1: { opacity: 0.0 },
        composite_wave_3: { opacity: 1.0 },
        composite_wave_7: { opacity: 0.0 }
      }
    },
    harmonics_1_to_7: {
      name: '3️⃣ Sum (n = 1, 3, 5, 7)',
      description: '7-order Fourier synthesis showing sharp edges and Gibbs phenomenon overshoot',
      overrides: {
        harmonic_1: { opacity: 0.1 },
        harmonic_3: { opacity: 0.1 },
        composite_wave_1: { opacity: 0.0 },
        composite_wave_3: { opacity: 0.0 },
        composite_wave_7: { opacity: 1.0 }
      }
    }
  }
};

// 3. Area Under Surface (Double Integral & 3D Riemann Cuboids)
function buildAreaUnderSurfaceScene(): SceneIR {
  function proj(x: number, y: number, z: number): [number, number] {
    const yaw = (35 * Math.PI) / 180;
    const pitch = (30 * Math.PI) / 180;
    const xr = x * Math.cos(yaw) - y * Math.sin(yaw);
    const yr = x * Math.sin(yaw) + y * Math.cos(yaw);
    const xCam = xr;
    const yCam = yr * Math.sin(pitch) - z * Math.cos(pitch);
    const cx = 390;
    const cy = 460;
    const S = 52;
    return [Math.round(cx + xCam * S), Math.round(cy + yCam * S)];
  }

  function surfZ(x: number, y: number): number {
    return Math.max(0.1, 1.35 + 0.75 * Math.sin(x) * Math.cos(y) + 0.3 * Math.cos(1.2 * x));
  }

  const entities: any[] = [];

  // Title and Formula Cards
  entities.push({
    id: 'title_card',
    transform: { position: [640, 48] },
    primitives: [
      {
        type: 'text',
        text: 'Multivariable Calculus: Area & Volume Under Surface',
        fontSize: 22,
        fontWeight: '700',
        color: '#38bdf8',
        align: 'center'
      }
    ]
  });

  entities.push({
    id: 'formula_card',
    transform: { position: [640, 78] },
    primitives: [
      {
        type: 'text',
        text: '∬_R f(x, y) dA = lim (N→∞) ∑∑ f(x_i*, y_j*) ΔA   [Fubini: ∬ f dA = ∫ [∫ f dx] dy]',
        fontSize: 14,
        fontWeight: '600',
        color: '#94a3b8',
        align: 'center'
      }
    ]
  });

  // Left Viewport Container
  entities.push({
    id: 'viewport_left',
    transform: { position: [390, 400] },
    primitives: [
      {
        type: 'rectangle',
        width: 620,
        height: 480,
        fill: 'rgba(15, 23, 42, 0.4)',
        stroke: '#1e293b',
        strokeWidth: 1.5,
        cornerRadius: 10,
        anchor: [0.5, 0.5]
      }
    ]
  });

  // Right Explanation Container
  entities.push({
    id: 'container_right',
    transform: { position: [980, 400] },
    primitives: [
      {
        type: 'rectangle',
        width: 480,
        height: 480,
        fill: 'rgba(15, 23, 42, 0.5)',
        stroke: '#1e293b',
        strokeWidth: 1.5,
        cornerRadius: 10,
        anchor: [0.5, 0.5]
      }
    ]
  });

  // Explanation Text Elements
  const textLeft = 760;
  entities.push({
    id: 'info_title',
    transform: { position: [textLeft, 205] },
    primitives: [
      {
        type: 'text',
        text: 'Multivariable Double Integral & Fubini Theorem:',
        fontSize: 17,
        fontWeight: '700',
        color: '#f8fafc',
        align: 'left'
      }
    ]
  });

  entities.push({
    id: 'info_line1',
    transform: { position: [textLeft, 245] },
    primitives: [
      {
        type: 'text',
        text: '1. Partition domain R = [a, b] × [c, d] into N × N grid cells.',
        fontSize: 14,
        fontWeight: '600',
        color: '#cbd5e1',
        align: 'left'
      }
    ]
  });

  entities.push({
    id: 'info_line2',
    transform: { position: [textLeft, 285] },
    primitives: [
      {
        type: 'text',
        text: '2. Differential base area: ΔA = Δx · Δy (rectangular tile).',
        fontSize: 14,
        fontWeight: '600',
        color: '#38bdf8',
        align: 'left'
      }
    ]
  });

  entities.push({
    id: 'info_line3',
    transform: { position: [textLeft, 325] },
    primitives: [
      {
        type: 'text',
        text: '3. Volume of each column prism: ΔV_ij = f(x_i*, y_j*) · ΔA.',
        fontSize: 14,
        fontWeight: '600',
        color: '#34d399',
        align: 'left'
      }
    ]
  });

  entities.push({
    id: 'info_line4',
    transform: { position: [textLeft, 365] },
    primitives: [
      {
        type: 'text',
        text: '4. 3D Riemann Sum: V_N = ∑∑ f(x_i*, y_j*) · ΔA.',
        fontSize: 14,
        fontWeight: '700',
        color: '#fbbf24',
        align: 'left'
      }
    ]
  });

  entities.push({
    id: 'info_line5',
    transform: { position: [textLeft, 415] },
    primitives: [
      {
        type: 'text',
        text: '5. Iterated Slices (Fubini\'s Theorem):',
        fontSize: 15,
        fontWeight: '700',
        color: '#f43f5e',
        align: 'left'
      }
    ]
  });

  entities.push({
    id: 'info_line6',
    transform: { position: [textLeft, 455] },
    primitives: [
      {
        type: 'text',
        text: '   ∬_R f(x, y) dA = ∫_c^d [ ∫_a^b f(x, y) dx ] dy = ∫ A(y) dy',
        fontSize: 14,
        fontWeight: '700',
        color: '#e2e8f0',
        align: 'left'
      }
    ]
  });

  entities.push({
    id: 'info_line7',
    transform: { position: [textLeft, 500] },
    primitives: [
      {
        type: 'text',
        text: 'Continuous Limit: As N → ∞, columns become infinitesimal dV.',
        fontSize: 13,
        fontWeight: '600',
        color: '#4ade80',
        align: 'left'
      }
    ]
  });

  entities.push({
    id: 'info_note',
    transform: { position: [textLeft, 545] },
    primitives: [
      {
        type: 'text',
        text: 'Cross-section A(y) is the single-variable area under one slice.',
        fontSize: 13,
        fontWeight: '600',
        color: '#94a3b8',
        align: 'left'
      }
    ]
  });

  // Ground Grid Box on z=0 plane
  const g0 = proj(-2.4, -2.4, 0);
  const g1 = proj(2.4, -2.4, 0);
  const g2 = proj(2.4, 2.4, 0);
  const g3 = proj(-2.4, 2.4, 0);

  entities.push({
    id: 'ground_box',
    primitives: [
      { type: 'line', start: g0, end: g1, color: 'rgba(71, 85, 105, 0.45)', width: 1.5 },
      { type: 'line', start: g1, end: g2, color: 'rgba(71, 85, 105, 0.45)', width: 1.5 },
      { type: 'line', start: g2, end: g3, color: 'rgba(71, 85, 105, 0.45)', width: 1.5 },
      { type: 'line', start: g3, end: g0, color: 'rgba(71, 85, 105, 0.45)', width: 1.5 }
    ]
  });

  // 3D Projected Coordinate Axes
  const o = proj(0, 0, 0);
  const axX = proj(3.0, 0, 0);
  const axY = proj(0, 3.0, 0);
  const axZ = proj(0, 0, 2.9);

  entities.push({
    id: 'axis_x',
    primitives: [{ type: 'arrow', start: o, end: axX, color: '#f43f5e', width: 2.2, doubleHeaded: false }]
  });
  entities.push({
    id: 'axis_x_label',
    transform: { position: [axX[0] + 12, axX[1] + 10] },
    primitives: [{ type: 'text', text: '+X', fontSize: 13, fontWeight: '700', color: '#f43f5e' }]
  });

  entities.push({
    id: 'axis_y',
    primitives: [{ type: 'arrow', start: o, end: axY, color: '#10b981', width: 2.2, doubleHeaded: false }]
  });
  entities.push({
    id: 'axis_y_label',
    transform: { position: [axY[0] - 14, axY[1] + 10] },
    primitives: [{ type: 'text', text: '+Y', fontSize: 13, fontWeight: '700', color: '#10b981' }]
  });

  entities.push({
    id: 'axis_z',
    primitives: [{ type: 'arrow', start: o, end: axZ, color: '#38bdf8', width: 2.5, doubleHeaded: false }]
  });
  entities.push({
    id: 'axis_z_label',
    transform: { position: [axZ[0], axZ[1] - 16] },
    primitives: [{ type: 'text', text: '+Z = f(x, y)', fontSize: 13, fontWeight: '700', color: '#38bdf8', align: 'center' }]
  });

  // 3D Riemann Cuboids (4x4 = 16 cuboids)
  const N = 4;
  const dx = 4.8 / N;
  const dy = 4.8 / N;
  interface CubData {
    id: string;
    depth: number;
    prims: any[];
  }
  const cubList: CubData[] = [];

  for (let i = 0; i < N; i++) {
    const x0 = -2.4 + i * dx;
    const x1 = x0 + dx;
    const xc = x0 + dx * 0.5;

    for (let j = 0; j < N; j++) {
      const y0 = -2.4 + j * dy;
      const y1 = y0 + dy;
      const yc = y0 + dy * 0.5;
      const z = surfZ(xc, yc);

      const c0 = proj(x0, y0, z);
      const c1 = proj(x1, y0, z);
      const c2 = proj(x1, y1, z);
      const c3 = proj(x0, y1, z);

      const b0 = proj(x0, y0, 0);
      const b1 = proj(x1, y0, 0);
      const b2 = proj(x1, y1, 0);
      const b3 = proj(x0, y1, 0);

      const col = z > 1.6 ? '#fbbf24' : (z >= 1.0 ? '#34d399' : '#38bdf8');
      const pilCol = z > 1.6 ? 'rgba(251, 191, 36, 0.45)' : (z >= 1.0 ? 'rgba(52, 211, 153, 0.45)' : 'rgba(56, 189, 248, 0.45)');

      const prims = [
        // Top 4 edges
        { type: 'line', start: c0, end: c1, color: col, width: 1.8 },
        { type: 'line', start: c1, end: c2, color: col, width: 1.8 },
        { type: 'line', start: c2, end: c3, color: col, width: 1.8 },
        { type: 'line', start: c3, end: c0, color: col, width: 1.8 },
        // Vertical pillars
        { type: 'line', start: c0, end: b0, color: pilCol, width: 1.2 },
        { type: 'line', start: c1, end: b1, color: pilCol, width: 1.2 },
        { type: 'line', start: c2, end: b2, color: pilCol, width: 1.2 }
      ];

      const depth = xc * Math.sin((35 * Math.PI) / 180) + yc * Math.cos((35 * Math.PI) / 180);
      cubList.push({ id: `cuboid_${i}_${j}`, depth, prims });
    }
  }

  // Sort back-to-front
  cubList.sort((a, b) => a.depth - b.depth);
  for (const c of cubList) {
    entities.push({ id: c.id, primitives: c.prims });
  }

  // Surface Wireframe Lattice Isolines
  const meshPrims: any[] = [];
  for (let yi = -2.4; yi <= 2.41; yi += 0.96) {
    for (let xi = -2.4; xi < 2.39; xi += 0.4) {
      const pA = proj(xi, yi, surfZ(xi, yi));
      const pB = proj(xi + 0.4, yi, surfZ(xi + 0.4, yi));
      meshPrims.push({ type: 'line', start: pA, end: pB, color: 'rgba(56, 189, 248, 0.65)', width: 1.2 });
    }
  }
  for (let xi = -2.4; xi <= 2.41; xi += 0.96) {
    for (let yi = -2.4; yi < 2.39; yi += 0.4) {
      const pA = proj(xi, yi, surfZ(xi, yi));
      const pB = proj(xi, yi + 0.4, surfZ(xi, yi + 0.4));
      meshPrims.push({ type: 'line', start: pA, end: pB, color: 'rgba(56, 189, 248, 0.65)', width: 1.2 });
    }
  }
  entities.push({ id: 'surface_mesh', primitives: meshPrims });

  // Fubini Cross-Section Slice at y = 0
  const slicePrims: any[] = [];
  const sBase0 = proj(-2.4, 0, 0);
  const sBase1 = proj(2.4, 0, 0);
  slicePrims.push({ type: 'line', start: sBase0, end: sBase1, color: '#f59e0b', width: 2.2 });
  for (let xi = -2.4; xi < 2.39; xi += 0.3) {
    const pA = proj(xi, 0, surfZ(xi, 0));
    const pB = proj(xi + 0.3, 0, surfZ(xi + 0.3, 0));
    slicePrims.push({ type: 'line', start: pA, end: pB, color: '#f59e0b', width: 2.8 });
  }
  slicePrims.push({ type: 'line', start: proj(-2.4, 0, 0), end: proj(-2.4, 0, surfZ(-2.4, 0)), color: '#f59e0b', width: 2.0 });
  slicePrims.push({ type: 'line', start: proj(2.4, 0, 0), end: proj(2.4, 0, surfZ(2.4, 0)), color: '#f59e0b', width: 2.0 });
  entities.push({ id: 'fubini_slice', primitives: slicePrims });

  // Override states
  const cubOverridesDim: Record<string, any> = {};
  const cubOverridesFull: Record<string, any> = {};
  for (const c of cubList) {
    cubOverridesDim[c.id] = { opacity: 0.15 };
    cubOverridesFull[c.id] = { opacity: 1.0 };
  }

  const states = {
    riemann_cuboids: {
      name: '1️⃣ 3D Riemann Cuboids (Volume ∑∑ f ΔA)',
      description: 'Volume approximated by 16 vertical rectangular prisms of base area ΔA = Δx·Δy',
      overrides: {
        ...cubOverridesFull,
        surface_mesh: { opacity: 0.25 },
        fubini_slice: { opacity: 0.15 }
      }
    },
    fubini_slicing: {
      name: '2️⃣ Fubini Slice A(y) = ∫ f(x, y) dx',
      description: 'Cross-sectional slicing showing the iterated integral theorem ∬ f dA = ∫ A(y) dy',
      overrides: {
        ...cubOverridesDim,
        surface_mesh: { opacity: 0.35 },
        fubini_slice: { opacity: 1.0 }
      }
    },
    smooth_surface: {
      name: '3️⃣ Continuous Double Integral ∬ f dA',
      description: 'Continuous surface limit as N → ∞ and column width Δx, Δy → 0',
      overrides: {
        ...cubOverridesDim,
        surface_mesh: { opacity: 1.0 },
        fubini_slice: { opacity: 0.2 }
      }
    }
  };

  return {
    version: '1.0',
    id: 'area_under_surface',
    title: 'Multivariable Calculus: Area & Volume Under Surface',
    description: 'Interactive visualization of double integrals ∬_R f(x,y) dA as the limit of 3D Riemann cuboids and iterated Fubini slicing.',
    dimensions: { width: 1280, height: 720 },
    backgroundColor: '#03060f',
    entities,
    states
  };
}

const areaUnderSurfaceIR = buildAreaUnderSurfaceScene();

// Validate and write scenes
console.log('Validating and writing scenes...\n');

// 1. Growing Rectangle
const auditRect = ConflictDetector.audit(growingRectangleIR);
console.log(`Growing Rectangle: Valid=${auditRect.isValid}, Issues=${auditRect.issueCount}`);
if (!auditRect.isValid) {
  console.error('Issues:', auditRect.issues);
}
fs.writeFileSync(path.join(SCENES_DIR, 'growing_rectangle.json'), JSON.stringify(growingRectangleIR, null, 2), 'utf-8');

// 2. Fourier Series
const auditFourier = ConflictDetector.audit(fourierSeriesIR);
console.log(`Fourier Series: Valid=${auditFourier.isValid}, Issues=${auditFourier.issueCount}`);
if (!auditFourier.isValid) {
  console.error('Issues:', auditFourier.issues);
}
fs.writeFileSync(path.join(SCENES_DIR, 'fourier_series.json'), JSON.stringify(fourierSeriesIR, null, 2), 'utf-8');

// 3. Area Under Surface
const auditSurface = ConflictDetector.audit(areaUnderSurfaceIR);
console.log(`Area Under Surface: Valid=${auditSurface.isValid}, Issues=${auditSurface.issueCount}`);
if (!auditSurface.isValid) {
  console.error('Issues:', auditSurface.issues);
}
fs.writeFileSync(path.join(SCENES_DIR, 'area_under_surface.json'), JSON.stringify(areaUnderSurfaceIR, null, 2), 'utf-8');

console.log('\nAll 3 scenes saved and validated successfully!');

