import type { AssetModelDefinition, ResolvedAssetOptions } from '../AssetModels';

function applyFill(ctx: CanvasRenderingContext2D, color: string, wireframe: boolean, fallbackStroke = '#ffffff'): void {
  if (wireframe) {
    ctx.strokeStyle = color || fallbackStroke;
    ctx.stroke();
  } else {
    ctx.fillStyle = color;
    ctx.fill();
  }
}

export const CALCULUS_ASSET_MODELS: AssetModelDefinition[] = [
  // 1. TANGENT_SECANT
  {
    name: 'tangent_secant',
    aliases: ['derivative_tangent', 'tangent_line'],
    description: 'Smooth curve with tangent line at point P and secant line through Q.',
    defaultBounds: { minX: -40, minY: -30, maxX: 40, maxY: 30 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#fbbf24',
    draw: (ctx, options) => {
      const { color, secondaryColor, wireframe } = options;
      ctx.save();
      // Parabolic curve
      ctx.beginPath();
      ctx.moveTo(-35, 20);
      ctx.quadraticCurveTo(0, -25, 35, 20);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Tangent line at vertex (0, -2.5)
      ctx.beginPath();
      ctx.moveTo(-35, -2.5);
      ctx.lineTo(35, -2.5);
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Tangent point
      ctx.beginPath(); ctx.arc(0, -2.5, 4, 0, Math.PI * 2);
      ctx.fillStyle = secondaryColor; ctx.fill();

      // Secant line through (-20, 7) and (20, 7)
      ctx.beginPath();
      ctx.moveTo(-32, 7); ctx.lineTo(32, 7);
      ctx.strokeStyle = '#ec4899';
      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
  },

  // 2. RIEMANN_STRIP
  {
    name: 'riemann_strip',
    aliases: ['riemann_sum', 'integral_rectangles'],
    description: 'Approximating Riemann rectangles under a continuous function curve.',
    defaultBounds: { minX: -40, minY: -30, maxX: 40, maxY: 25 },
    defaultColor: '#22c55e',
    defaultSecondaryColor: '#38bdf8',
    draw: (ctx, options) => {
      const { color, secondaryColor, wireframe } = options;
      ctx.save();
      // Base axis
      ctx.beginPath(); ctx.moveTo(-38, 20); ctx.lineTo(38, 20);
      ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.5; ctx.stroke();

      // Riemann strips
      const strips = [
        { x: -30, w: 12, h: 22 },
        { x: -18, w: 12, h: 36 },
        { x: -6, w: 12, h: 44 },
        { x: 6, w: 12, h: 38 },
        { x: 18, w: 12, h: 26 },
      ];
      strips.forEach(s => {
        ctx.beginPath();
        ctx.rect(s.x, 20 - s.h, s.w, s.h);
        if (wireframe) {
          ctx.strokeStyle = color;
          ctx.stroke();
        } else {
          ctx.fillStyle = 'rgba(34, 197, 94, 0.25)';
          ctx.fill();
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      });

      // Continuous curve over strips
      ctx.beginPath();
      ctx.moveTo(-36, 12);
      ctx.bezierCurveTo(-20, -28, 5, -28, 36, 14);
      ctx.strokeStyle = secondaryColor;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();
    }
  },

  // 3. DIFFERENTIAL_TRIANGLE
  {
    name: 'differential_triangle',
    aliases: ['dx_dy_triangle', 'leibniz_triangle'],
    description: 'Infinitesimal dx dy right triangle illustrating slope ratio dy/dx.',
    defaultBounds: { minX: -35, minY: -30, maxX: 35, maxY: 30 },
    defaultColor: '#f59e0b',
    defaultSecondaryColor: '#38bdf8',
    draw: (ctx, options) => {
      const { color, secondaryColor, wireframe } = options;
      ctx.save();
      // Triangle dx, dy
      ctx.beginPath();
      ctx.moveTo(-20, 18);
      ctx.lineTo(20, 18); // dx
      ctx.lineTo(20, -18); // dy
      ctx.closePath();
      if (wireframe) {
        ctx.strokeStyle = color; ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(245, 158, 11, 0.2)'; ctx.fill();
        ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
      }
      // Right angle square
      ctx.beginPath();
      ctx.rect(13, 11, 7, 7);
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.7)'; ctx.stroke();

      // Tangent hypotenuse extended
      ctx.beginPath();
      ctx.moveTo(-30, 27); ctx.lineTo(30, -27);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
    }
  },

  // 4. INFLECTION_MARKER
  {
    name: 'inflection_marker',
    aliases: ['inflection_point', 'concavity_change'],
    description: 'Cubic inflection curve marking concavity transition from concave-down to concave-up.',
    defaultBounds: { minX: -35, minY: -30, maxX: 35, maxY: 30 },
    defaultColor: '#a855f7',
    defaultSecondaryColor: '#38bdf8',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // S-shaped cubic curve
      ctx.beginPath();
      ctx.moveTo(-30, 24);
      ctx.bezierCurveTo(-15, 24, -10, 0, 0, 0);
      ctx.bezierCurveTo(10, 0, 15, -24, 30, -24);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 2.5; ctx.stroke();

      // Inflection tangent crossing through point
      ctx.beginPath();
      ctx.moveTo(-22, 14); ctx.lineTo(22, -14);
      ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.setLineDash([4, 3]); ctx.stroke();
      ctx.setLineDash([]);

      // Inflection center point
      ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = color; ctx.fill();
      ctx.restore();
    }
  },

  // 5. INTEGRAL_AREA
  {
    name: 'integral_area',
    aliases: ['area_under_curve', 'definite_integral'],
    description: 'Continuous curve with shaded integral region under curve from x = a to x = b.',
    defaultBounds: { minX: -40, minY: -30, maxX: 40, maxY: 25 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#10b981',
    draw: (ctx, options) => {
      const { color, secondaryColor, wireframe } = options;
      ctx.save();
      // Axis
      ctx.beginPath(); ctx.moveTo(-38, 20); ctx.lineTo(38, 20);
      ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.5; ctx.stroke();

      // Integral filled area between a (-24) and b (24)
      ctx.beginPath();
      ctx.moveTo(-24, 20);
      ctx.lineTo(-24, 0);
      ctx.bezierCurveTo(-10, -24, 10, -24, 24, 4);
      ctx.lineTo(24, 20);
      ctx.closePath();
      if (!wireframe) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.22)'; ctx.fill();
      }
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 1.5; ctx.stroke();

      // Boundary vertical lines a, b
      ctx.beginPath();
      ctx.moveTo(-24, 20); ctx.lineTo(-24, 0);
      ctx.moveTo(24, 20); ctx.lineTo(24, 4);
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();

      // Full curve extension
      ctx.beginPath();
      ctx.moveTo(-34, 14);
      ctx.bezierCurveTo(-20, -22, 10, -24, 34, 16);
      ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.restore();
    }
  },

  // 6. GRADIENT_ARROW
  {
    name: 'gradient_arrow',
    aliases: ['del_operator', 'nabla_gradient'],
    description: 'Multivariable contour elevation rings with gradient vector arrow pointing uphill.',
    defaultBounds: { minX: -35, minY: -35, maxX: 35, maxY: 35 },
    defaultColor: '#ef4444',
    defaultSecondaryColor: '#38bdf8',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Elliptical contour lines
      [12, 22, 32].forEach((r, idx) => {
        ctx.beginPath();
        ctx.ellipse(0, 4, r, r * 0.6, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(56, 189, 248, ${0.3 + idx * 0.25})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });

      // Gradient vector perpendicular to contours pointing upward
      ctx.beginPath();
      ctx.moveTo(0, 16); ctx.lineTo(0, -26);
      ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.stroke();
      // Arrowhead
      ctx.beginPath();
      ctx.moveTo(-6, -20); ctx.lineTo(0, -30); ctx.lineTo(6, -20);
      ctx.fillStyle = color; ctx.fill();
      ctx.restore();
    }
  },

  // 7. SADDLE_SURFACE
  {
    name: 'saddle_surface',
    aliases: ['hyperbolic_paraboloid', 'saddle_point'],
    description: 'Isometric wireframe saddle surface featuring a minimax saddle equilibrium point.',
    defaultBounds: { minX: -36, minY: -30, maxX: 36, maxY: 30 },
    defaultColor: '#f43f5e',
    defaultSecondaryColor: '#38bdf8',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Curving saddle parabolas
      ctx.beginPath();
      ctx.moveTo(-30, -10); ctx.quadraticCurveTo(0, 15, 30, -10);
      ctx.moveTo(-30, 0); ctx.quadraticCurveTo(0, 25, 30, 0);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)'; ctx.lineWidth = 1.5; ctx.stroke();

      // Transverse upward parabolas
      ctx.beginPath();
      ctx.moveTo(-20, 20); ctx.quadraticCurveTo(0, -15, 20, 20);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 2; ctx.stroke();

      // Central saddle point
      ctx.beginPath(); ctx.arc(0, 4, 4, 0, Math.PI * 2);
      ctx.fillStyle = color; ctx.fill();
      ctx.restore();
    }
  },

  // 8. ASYMPTOTE_LINE
  {
    name: 'asymptote_line',
    aliases: ['hyperbolic_asymptote', 'limit_infinity'],
    description: 'Rational hyperbola curving towards vertical and horizontal dashed asymptotes.',
    defaultBounds: { minX: -35, minY: -35, maxX: 35, maxY: 35 },
    defaultColor: '#fbbf24',
    defaultSecondaryColor: '#38bdf8',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Dashed asymptotes
      ctx.beginPath();
      ctx.moveTo(-32, 0); ctx.lineTo(32, 0); // horiz
      ctx.moveTo(0, -32); ctx.lineTo(0, 32); // vert
      ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]); ctx.stroke();
      ctx.setLineDash([]);

      // Branch 1 (top right)
      ctx.beginPath();
      ctx.moveTo(3, -30);
      ctx.quadraticCurveTo(5, -5, 30, -3);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 2.5; ctx.stroke();

      // Branch 2 (bottom left)
      ctx.beginPath();
      ctx.moveTo(-3, 30);
      ctx.quadraticCurveTo(-5, 5, -30, 3);
      ctx.stroke();
      ctx.restore();
    }
  },

  // 9. VECTOR_CURL
  {
    name: 'vector_curl',
    aliases: ['curl_operator', 'rotational_field'],
    description: 'Concentric circular vector field streamlines depicting non-zero mathematical curl.',
    defaultBounds: { minX: -35, minY: -35, maxX: 35, maxY: 35 },
    defaultColor: '#06b6d4',
    defaultSecondaryColor: '#ec4899',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Concentric circular arcs with arrowheads
      [14, 26].forEach(r => {
        ctx.beginPath();
        ctx.arc(0, 0, r, 0.3, Math.PI * 1.8);
        ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
        // Arrowhead
        const angle = Math.PI * 1.8;
        const x = Math.cos(angle) * r;
        const y = Math.sin(angle) * r;
        ctx.beginPath();
        ctx.moveTo(x - 5, y - 2); ctx.lineTo(x, y); ctx.lineTo(x - 1, y + 5);
        ctx.strokeStyle = color; ctx.stroke();
      });
      // Center rotation point
      ctx.beginPath(); ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = secondaryColor; ctx.fill();
      ctx.restore();
    }
  },

  // 10. SECANT_LINE
  {
    name: 'secant_line',
    aliases: ['average_rate_of_change', 'secant_slope'],
    description: 'Secant line intersecting a curve at two points with delta X and delta Y steps.',
    defaultBounds: { minX: -40, minY: -30, maxX: 40, maxY: 30 },
    defaultColor: '#f97316',
    defaultSecondaryColor: '#38bdf8',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Parabolic curve
      ctx.beginPath();
      ctx.moveTo(-35, 22); ctx.quadraticCurveTo(-5, -20, 35, -22);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)'; ctx.lineWidth = 2; ctx.stroke();

      // Secant line through (-18, 9) and (18, -16)
      ctx.beginPath();
      ctx.moveTo(-32, 22); ctx.lineTo(32, -28);
      ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();

      // Points P1 and P2
      [[-18, 10], [18, -16]].forEach(([x, y]) => {
        ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fillStyle = secondaryColor; ctx.fill();
      });

      // Delta x and Delta y step
      ctx.beginPath();
      ctx.moveTo(-18, 10); ctx.lineTo(18, 10); ctx.lineTo(18, -16);
      ctx.strokeStyle = 'rgba(249, 115, 22, 0.6)'; ctx.setLineDash([3, 3]); ctx.lineWidth = 1.5; ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
  },

  // 11. CURVATURE_CIRCLE
  {
    name: 'curvature_circle',
    aliases: ['osculating_circle', 'radius_of_curvature'],
    description: 'Osculating circle nestled against the apex of a curve showing instantaneous radius.',
    defaultBounds: { minX: -35, minY: -35, maxX: 35, maxY: 35 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#fbbf24',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Curve
      ctx.beginPath();
      ctx.moveTo(-32, 20); ctx.quadraticCurveTo(0, -25, 32, 20);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.5)'; ctx.lineWidth = 2; ctx.stroke();

      // Osculating circle inside curve
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();

      // Radius vector
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(0, -18);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fillStyle = secondaryColor; ctx.fill();
      ctx.restore();
    }
  },

  // 12. TAYLOR_POLYNOMIAL
  {
    name: 'taylor_polynomial',
    aliases: ['taylor_series', 'polynomial_approximation'],
    description: 'Base function curve with linear and quadratic Taylor polynomial approximations.',
    defaultBounds: { minX: -35, minY: -30, maxX: 35, maxY: 30 },
    defaultColor: '#10b981',
    defaultSecondaryColor: '#ec4899',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Sine-like true function
      ctx.beginPath();
      ctx.moveTo(-32, 16);
      ctx.bezierCurveTo(-15, -28, 15, 28, 32, -16);
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2; ctx.stroke();

      // Linear approximation (tangent at 0)
      ctx.beginPath(); ctx.moveTo(-20, 20); ctx.lineTo(20, -20);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 1.5; ctx.setLineDash([4, 3]); ctx.stroke();
      ctx.setLineDash([]);

      // Cubic approximation (hugging closer)
      ctx.beginPath();
      ctx.moveTo(-25, 22); ctx.bezierCurveTo(-10, -18, 10, 18, 25, -22);
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();

      // Expansion center point
      ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#fbbf24'; ctx.fill();
      ctx.restore();
    }
  },

  // 13. CONTOUR_LOOP
  {
    name: 'contour_loop',
    aliases: ['level_curves', 'topographic_contours'],
    description: 'Nested concentric level curves depicting scalar field elevation contours.',
    defaultBounds: { minX: -35, minY: -30, maxX: 35, maxY: 30 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#22c55e',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      const contours = [
        { rx: 32, ry: 22, alpha: 0.3 },
        { rx: 22, ry: 15, alpha: 0.5 },
        { rx: 12, ry: 8, alpha: 0.8 },
      ];
      contours.forEach(c => {
        ctx.beginPath();
        ctx.ellipse(0, 0, c.rx, c.ry, 0, 0, Math.PI * 2);
        ctx.strokeStyle = color;
        ctx.globalAlpha = c.alpha;
        ctx.lineWidth = 1.8;
        ctx.stroke();
      });
      ctx.globalAlpha = 1.0;
      // Peak point
      ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fillStyle = secondaryColor; ctx.fill();
      ctx.restore();
    }
  },

  // 14. STEP_FUNCTION
  {
    name: 'step_function',
    aliases: ['heaviside_step', 'floor_function', 'staircase_graph'],
    description: 'Piecewise step function with jump discontinuities and open/closed circle terminals.',
    defaultBounds: { minX: -35, minY: -25, maxX: 35, maxY: 25 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#cbd5e1',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Axis
      ctx.beginPath(); ctx.moveTo(-32, 0); ctx.lineTo(32, 0);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)'; ctx.lineWidth = 1; ctx.stroke();

      // Step 1: y = -12, from -30 to -5
      ctx.beginPath(); ctx.moveTo(-30, 12); ctx.lineTo(-6, 12);
      ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();
      // Open circle at -6
      ctx.beginPath(); ctx.arc(-6, 12, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#080c14'; ctx.fill(); ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.stroke();

      // Step 2: y = 0, from -6 to 14
      ctx.beginPath(); ctx.arc(-6, 0, 3, 0, Math.PI * 2);
      ctx.fillStyle = color; ctx.fill();
      ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(14, 0);
      ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();
      // Open circle at 14
      ctx.beginPath(); ctx.arc(14, 0, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#080c14'; ctx.fill(); ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.stroke();

      // Step 3: y = -12 (upwards in screen coords)
      ctx.beginPath(); ctx.arc(14, -12, 3, 0, Math.PI * 2);
      ctx.fillStyle = color; ctx.fill();
      ctx.beginPath(); ctx.moveTo(17, -12); ctx.lineTo(30, -12);
      ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.restore();
    }
  },

  // 15. LIMIT_BRACKET
  {
    name: 'limit_bracket',
    aliases: ['epsilon_delta', 'limit_definition'],
    description: 'Epsilon-delta limit interval surrounding point L on function curve.',
    defaultBounds: { minX: -35, minY: -30, maxX: 35, maxY: 30 },
    defaultColor: '#eab308',
    defaultSecondaryColor: '#38bdf8',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Curve
      ctx.beginPath();
      ctx.moveTo(-30, 20); ctx.lineTo(30, -20);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 2; ctx.stroke();

      // Epsilon-delta bounding box
      ctx.beginPath();
      ctx.rect(-14, -12, 28, 24);
      ctx.fillStyle = 'rgba(234, 179, 8, 0.15)'; ctx.fill();
      ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]); ctx.stroke();
      ctx.setLineDash([]);

      // Center point L
      ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.fillStyle = color; ctx.fill();
      ctx.restore();
    }
  }
];
