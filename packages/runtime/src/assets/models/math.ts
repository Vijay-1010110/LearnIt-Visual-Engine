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

export const MATH_ASSET_MODELS: AssetModelDefinition[] = [
  // 1. COORDINATE_GRID
  {
    name: 'coordinate_grid',
    aliases: ['cartesian_grid', 'grid_axes'],
    description: 'Cartesian coordinate grid with X/Y axes, arrows, and minor ticks.',
    defaultBounds: { minX: -45, minY: -45, maxX: 45, maxY: 45 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#64748b',
    draw: (ctx, options) => {
      const { color, secondaryColor, wireframe } = options;
      ctx.save();
      // Minor grid
      ctx.strokeStyle = 'rgba(100, 116, 139, 0.25)';
      ctx.lineWidth = 1;
      for (let i = -40; i <= 40; i += 10) {
        ctx.beginPath(); ctx.moveTo(i, -40); ctx.lineTo(i, 40); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-40, i); ctx.lineTo(40, i); ctx.stroke();
      }
      // Main axes
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      // X axis
      ctx.beginPath(); ctx.moveTo(-44, 0); ctx.lineTo(44, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(40, -4); ctx.lineTo(46, 0); ctx.lineTo(40, 4); ctx.stroke();
      // Y axis
      ctx.beginPath(); ctx.moveTo(0, 44); ctx.lineTo(0, -44); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-4, -40); ctx.lineTo(0, -46); ctx.lineTo(4, -40); ctx.stroke();
      ctx.restore();
    }
  },

  // 2. UNIT_CIRCLE
  {
    name: 'unit_circle',
    aliases: ['trig_circle', 'circle_radians'],
    description: 'Unit circle with radius vector, angle theta arc, and cosine/sine projections.',
    defaultBounds: { minX: -40, minY: -40, maxX: 40, maxY: 40 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#fbbf24',
    draw: (ctx, options) => {
      const { color, secondaryColor, wireframe, props } = options;
      const angle = props.angle ?? 0.785; // 45 deg default
      const r = 32;
      ctx.save();
      // Circle
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)'; ctx.lineWidth = 1.5; ctx.stroke();
      // Axes
      ctx.beginPath(); ctx.moveTo(-36, 0); ctx.lineTo(36, 0); ctx.moveTo(0, -36); ctx.lineTo(0, 36);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)'; ctx.stroke();
      // Radius vector
      const px = Math.cos(angle) * r;
      const py = -Math.sin(angle) * r;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(px, py);
      ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();
      // Projections (cos, sin)
      ctx.beginPath(); ctx.setLineDash([3, 3]);
      ctx.moveTo(px, 0); ctx.lineTo(px, py);
      ctx.strokeStyle = '#4ade80'; ctx.stroke();
      // Angle arc
      ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(0, 0, 10, 0, -angle, true);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 1.5; ctx.stroke();
      // Point
      ctx.beginPath(); ctx.arc(px, py, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = '#f8fafc'; ctx.fill();
      ctx.restore();
    }
  },

  // 3. BALANCE_SCALE
  {
    name: 'balance_scale',
    aliases: ['equality_scale', 'weigh_scale'],
    description: 'Two-pan balance scale representing algebraic equations and equilibrium.',
    defaultBounds: { minX: -45, minY: -35, maxX: 45, maxY: 30 },
    defaultColor: '#94a3b8',
    defaultSecondaryColor: '#38bdf8',
    draw: (ctx, options) => {
      const { color, secondaryColor, wireframe } = options;
      ctx.save();
      // Base stand
      ctx.beginPath(); ctx.moveTo(-20, 26); ctx.lineTo(20, 26); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 26); ctx.lineTo(0, -18);
      ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.stroke();
      // Fulcrum pivot
      ctx.beginPath(); ctx.arc(0, -18, 4, 0, Math.PI * 2); ctx.fillStyle = '#f8fafc'; ctx.fill();
      // Beam
      ctx.beginPath(); ctx.moveTo(-36, -18); ctx.lineTo(36, -18);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 2.5; ctx.stroke();
      // Left pan & chains
      ctx.beginPath(); ctx.moveTo(-36, -18); ctx.lineTo(-44, 4); ctx.moveTo(-36, -18); ctx.lineTo(-28, 4);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.5)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.beginPath(); ctx.arc(-36, 4, 10, 0, Math.PI); ctx.fillStyle = color; ctx.fill();
      // Right pan & chains
      ctx.beginPath(); ctx.moveTo(36, -18); ctx.lineTo(28, 4); ctx.moveTo(36, -18); ctx.lineTo(44, 4);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(36, 4, 10, 0, Math.PI); ctx.fill();
      ctx.restore();
    }
  },

  // 4. FUNCTION_MACHINE
  {
    name: 'function_machine',
    aliases: ['transfer_box', 'black_box'],
    description: 'Mathematical function input-output processing machine.',
    defaultBounds: { minX: -40, minY: -25, maxX: 40, maxY: 25 },
    defaultColor: '#1e293b',
    defaultSecondaryColor: '#38bdf8',
    draw: (ctx, options) => {
      const { color, secondaryColor, wireframe } = options;
      ctx.save();
      // Main box
      ctx.beginPath(); ctx.roundRect(-25, -20, 50, 40, 6);
      applyFill(ctx, color, wireframe);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 2; ctx.stroke();
      // Input funnel (left)
      ctx.beginPath(); ctx.moveTo(-36, -10); ctx.lineTo(-25, -6); ctx.lineTo(-25, 6); ctx.lineTo(-36, 10); ctx.closePath();
      ctx.fillStyle = '#0284c7'; ctx.fill();
      // Output spout (right)
      ctx.beginPath(); ctx.moveTo(25, -6); ctx.lineTo(36, -10); ctx.lineTo(36, 10); ctx.lineTo(25, 6); ctx.closePath();
      ctx.fillStyle = '#0284c7'; ctx.fill();
      // Label f(x)
      ctx.font = 'bold 13px sans-serif'; ctx.fillStyle = '#f8fafc'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('f(x)', 0, 0);
      ctx.restore();
    }
  },

  // 5. NUMBER_LINE
  {
    name: 'number_line',
    aliases: ['axis_slider', 'metric_line'],
    description: 'Horizontal number line with origin zero, negative/positive tick marks.',
    defaultBounds: { minX: -50, minY: -15, maxX: 50, maxY: 15 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#fbbf24',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Main line
      ctx.beginPath(); ctx.moveTo(-46, 0); ctx.lineTo(46, 0);
      ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();
      // Arrows
      ctx.beginPath(); ctx.moveTo(-42, -4); ctx.lineTo(-48, 0); ctx.lineTo(-42, 4);
      ctx.moveTo(42, -4); ctx.lineTo(48, 0); ctx.lineTo(42, 4); ctx.stroke();
      // Ticks
      for (let x = -36; x <= 36; x += 12) {
        ctx.beginPath(); ctx.moveTo(x, -5); ctx.lineTo(x, 5);
        ctx.strokeStyle = x === 0 ? secondaryColor : 'rgba(203, 213, 225, 0.6)';
        ctx.lineWidth = x === 0 ? 2.5 : 1.5; ctx.stroke();
      }
      ctx.restore();
    }
  },

  // 6. MATRIX_BRACKET
  {
    name: 'matrix_bracket',
    aliases: ['matrix_2x2', 'tensor_bracket'],
    description: '2x2 square matrix with square enclosing brackets.',
    defaultBounds: { minX: -30, minY: -25, maxX: 30, maxY: 25 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#f8fafc',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Left bracket [
      ctx.beginPath(); ctx.moveTo(-22, -20); ctx.lineTo(-26, -20); ctx.lineTo(-26, 20); ctx.lineTo(-22, 20);
      ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();
      // Right bracket ]
      ctx.beginPath(); ctx.moveTo(22, -20); ctx.lineTo(26, -20); ctx.lineTo(26, 20); ctx.lineTo(22, 20); ctx.stroke();
      // 4 Elements dots/text
      ctx.font = 'bold 11px sans-serif'; ctx.fillStyle = secondaryColor; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('a', -12, -9); ctx.fillText('b', 12, -9);
      ctx.fillText('c', -12, 9); ctx.fillText('d', 12, 9);
      ctx.restore();
    }
  },

  // 7. POLYNOMIAL_CURVE
  {
    name: 'polynomial_curve',
    aliases: ['parabola', 'quadratic_curve'],
    description: 'Smooth quadratic polynomial curve with vertex and roots.',
    defaultBounds: { minX: -40, minY: -30, maxX: 40, maxY: 30 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#f43f5e',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Parabola path: y = a*x^2 - 15
      ctx.beginPath();
      for (let x = -32; x <= 32; x += 2) {
        const y = 20 - 0.045 * x * x;
        if (x === -32) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();
      // Vertex dot
      ctx.beginPath(); ctx.arc(0, 20, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = secondaryColor; ctx.fill();
      ctx.restore();
    }
  },

  // 8. VENN_DIAGRAM
  {
    name: 'venn_diagram',
    aliases: ['set_intersection', 'set_union'],
    description: 'Intersecting dual-circle Venn diagram with shaded overlap region.',
    defaultBounds: { minX: -45, minY: -25, maxX: 45, maxY: 25 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#a855f7',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Left circle
      ctx.beginPath(); ctx.arc(-14, 0, 22, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.25)'; ctx.fill();
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
      // Right circle
      ctx.beginPath(); ctx.arc(14, 0, 22, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(168, 85, 247, 0.25)'; ctx.fill();
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
    }
  },

  // 9. GEOMETRIC_COMPASS
  {
    name: 'geometric_compass',
    aliases: ['divider_tool', 'drawing_compass'],
    description: 'V-shaped drafting compass with pivot hinge and pencil lead.',
    defaultBounds: { minX: -25, minY: -35, maxX: 25, maxY: 35 },
    defaultColor: '#cbd5e1',
    defaultSecondaryColor: '#38bdf8',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Top hinge
      ctx.beginPath(); ctx.arc(0, -28, 4, 0, Math.PI * 2);
      ctx.fillStyle = secondaryColor; ctx.fill();
      // Left leg (needle)
      ctx.beginPath(); ctx.moveTo(0, -28); ctx.lineTo(-18, 28);
      ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();
      // Right leg (pencil)
      ctx.beginPath(); ctx.moveTo(0, -28); ctx.lineTo(18, 28); ctx.stroke();
      // Lead tip
      ctx.beginPath(); ctx.arc(18, 28, 2, 0, Math.PI * 2); ctx.fillStyle = '#0f172a'; ctx.fill();
      ctx.restore();
    }
  },

  // 10. PROTRACTOR
  {
    name: 'protractor',
    aliases: ['angle_measurer', 'degree_ruler'],
    description: 'Semicircular angle protractor with degree graduation marks.',
    defaultBounds: { minX: -40, minY: -25, maxX: 40, maxY: 10 },
    defaultColor: '#94a3b8',
    defaultSecondaryColor: '#38bdf8',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Semicircle
      ctx.beginPath(); ctx.arc(0, 0, 34, Math.PI, 0, false); ctx.closePath();
      ctx.fillStyle = 'rgba(30, 41, 59, 0.4)'; ctx.fill();
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
      // Radial degree ticks
      for (let d = 0; d <= 180; d += 30) {
        const rad = (d * Math.PI) / 180;
        ctx.beginPath();
        ctx.moveTo(Math.cos(rad) * 34, -Math.sin(rad) * 34);
        ctx.lineTo(Math.cos(rad) * 26, -Math.sin(rad) * 26);
        ctx.strokeStyle = secondaryColor; ctx.lineWidth = 1.2; ctx.stroke();
      }
      ctx.restore();
    }
  },

  // 11. TANGENT_SECANT
  {
    name: 'tangent_secant',
    aliases: ['circle_tangent'],
    description: 'Circle intersected by a secant and tangent line.',
    defaultBounds: { minX: -35, minY: -35, maxX: 35, maxY: 35 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#fbbf24',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
      // Tangent line (touches at (0, -24))
      ctx.beginPath(); ctx.moveTo(-32, -24); ctx.lineTo(32, -24);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 2; ctx.stroke();
      // Secant line
      ctx.beginPath(); ctx.moveTo(-32, 10); ctx.lineTo(32, -10);
      ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.restore();
    }
  },

  // 12. ANGLE_ARC
  {
    name: 'angle_arc',
    aliases: ['theta_angle', 'geometric_angle'],
    description: 'Geometric angle rays with labeled theta arc.',
    defaultBounds: { minX: -30, minY: -30, maxX: 30, maxY: 10 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#fbbf24',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      const origin = { x: -20, y: 5 };
      ctx.beginPath(); ctx.moveTo(origin.x, origin.y); ctx.lineTo(25, 5);
      ctx.moveTo(origin.x, origin.y); ctx.lineTo(15, -25);
      ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();
      // Arc
      ctx.beginPath(); ctx.arc(origin.x, origin.y, 16, 0, -0.7, true);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
    }
  },

  // 13. PARALLEL_TRANSVERSAL
  {
    name: 'parallel_transversal',
    aliases: ['alternate_angles', 'parallel_lines'],
    description: 'Pair of parallel lines intersected by an angled transversal.',
    defaultBounds: { minX: -35, minY: -30, maxX: 35, maxY: 30 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#ef4444',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Two horizontal lines
      ctx.beginPath(); ctx.moveTo(-32, -12); ctx.lineTo(32, -12);
      ctx.moveTo(-32, 12); ctx.lineTo(32, 12);
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
      // Transversal
      ctx.beginPath(); ctx.moveTo(-18, -26); ctx.lineTo(18, 26);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
    }
  },

  // 14. PYTHAGOREAN_TRIANGLE
  {
    name: 'pythagorean_triangle',
    aliases: ['right_triangle', 'pythagoras'],
    description: 'Right-angled triangle with square boxes on legs and hypotenuse.',
    defaultBounds: { minX: -30, minY: -30, maxX: 30, maxY: 25 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#4ade80',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      ctx.beginPath(); ctx.moveTo(-20, 18); ctx.lineTo(20, 18); ctx.lineTo(-20, -18); ctx.closePath();
      ctx.fillStyle = 'rgba(56, 189, 248, 0.2)'; ctx.fill();
      ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();
      // Right angle square
      ctx.beginPath(); ctx.rect(-20, 10, 8, 8);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.restore();
    }
  },

  // 15. FRACTION_CIRCLE
  {
    name: 'fraction_circle',
    aliases: ['pie_fraction', 'fraction_wheel'],
    description: 'Fractional circle divided into equal sectors with highlighted segment.',
    defaultBounds: { minX: -30, minY: -30, maxX: 30, maxY: 30 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#fbbf24',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(30, 41, 59, 0.5)'; ctx.fill();
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
      // Highlighted 1/4 sector
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 24, -Math.PI / 2, 0); ctx.closePath();
      ctx.fillStyle = secondaryColor; ctx.fill();
      ctx.restore();
    }
  },

  // 16. CLOCK_FACE
  {
    name: 'clock_face',
    aliases: ['modular_clock', 'radian_clock'],
    description: 'Clock face representing modular arithmetic and angular cycles.',
    defaultBounds: { minX: -30, minY: -30, maxX: 30, maxY: 30 },
    defaultColor: '#cbd5e1',
    defaultSecondaryColor: '#38bdf8',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
      // Hour hand
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(10, -8);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 2.5; ctx.stroke();
      // Minute hand
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -18);
      ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.restore();
    }
  },

  // 17. ABACUS
  {
    name: 'abacus',
    aliases: ['soroban', 'counting_frame'],
    description: 'Classical counting abacus with wooden frame, rods, and beads.',
    defaultBounds: { minX: -35, minY: -25, maxX: 35, maxY: 25 },
    defaultColor: '#94a3b8',
    defaultSecondaryColor: '#fbbf24',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      ctx.beginPath(); ctx.rect(-30, -20, 60, 40);
      ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();
      // Middle beam
      ctx.beginPath(); ctx.moveTo(-30, -5); ctx.lineTo(30, -5); ctx.stroke();
      // 4 Rods
      [-18, -6, 6, 18].forEach(rx => {
        ctx.beginPath(); ctx.moveTo(rx, -20); ctx.lineTo(rx, 20);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)'; ctx.lineWidth = 1.2; ctx.stroke();
        // Beads
        ctx.beginPath(); ctx.arc(rx, -12, 3.5, 0, Math.PI * 2);
        ctx.arc(rx, 8, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = secondaryColor; ctx.fill();
      });
      ctx.restore();
    }
  },

  // 18. NORMAL_DISTRIBUTION
  {
    name: 'normal_distribution',
    aliases: ['gaussian_curve', 'bell_curve'],
    description: 'Gaussian probability density bell curve with standard deviation markings.',
    defaultBounds: { minX: -45, minY: -25, maxX: 45, maxY: 15 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#4ade80',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      ctx.beginPath();
      for (let x = -40; x <= 40; x += 2) {
        const y = 12 - 32 * Math.exp(-0.5 * (x / 14) ** 2);
        if (x === -40) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();
      // Baseline
      ctx.beginPath(); ctx.moveTo(-44, 12); ctx.lineTo(44, 12);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.5)'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.restore();
    }
  },

  // 19. DICE_CUBE
  {
    name: 'dice_cube',
    aliases: ['probability_die', 'cube_die'],
    description: 'Isometric 3D probability die showing pips.',
    defaultBounds: { minX: -25, minY: -25, maxX: 25, maxY: 25 },
    defaultColor: '#f8fafc',
    defaultSecondaryColor: '#ef4444',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      ctx.beginPath();
      // Top face
      ctx.moveTo(0, -20); ctx.lineTo(18, -10); ctx.lineTo(0, 0); ctx.lineTo(-18, -10); ctx.closePath();
      ctx.fillStyle = color; ctx.fill(); ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.5; ctx.stroke();
      // Left face
      ctx.beginPath(); ctx.moveTo(-18, -10); ctx.lineTo(0, 0); ctx.lineTo(0, 20); ctx.lineTo(-18, 10); ctx.closePath();
      ctx.fillStyle = '#cbd5e1'; ctx.fill(); ctx.stroke();
      // Right face
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(18, -10); ctx.lineTo(18, 10); ctx.lineTo(0, 20); ctx.closePath();
      ctx.fillStyle = '#94a3b8'; ctx.fill(); ctx.stroke();
      // Center pip
      ctx.beginPath(); ctx.arc(0, -10, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = secondaryColor; ctx.fill();
      ctx.restore();
    }
  },

  // 20. FIBONACCI_SPIRAL
  {
    name: 'fibonacci_spiral',
    aliases: ['golden_spiral', 'golden_ratio'],
    description: 'Logarithmic golden spiral expanding through Fibonacci rectangles.',
    defaultBounds: { minX: -35, minY: -25, maxX: 35, maxY: 25 },
    defaultColor: '#fbbf24',
    defaultSecondaryColor: '#64748b',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Golden rectangles outer bounds
      ctx.beginPath(); ctx.rect(-30, -20, 60, 40);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 1; ctx.stroke();
      // Spiral curve
      ctx.beginPath();
      for (let t = 0; t <= 12; t += 0.2) {
        const r = 2 * Math.exp(0.18 * t);
        const x = r * Math.cos(t);
        const y = r * Math.sin(t);
        if (t === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.restore();
    }
  },

  // 21. FROG — Mascot for Zeno's Paradox and Discrete Step Convergence
  {
    name: 'frog',
    aliases: ['zeno_frog', 'amphibian', 'jumping_frog'],
    description: 'Charming STEM mascot frog with big cute eyes, rounded body, and jumping posture.',
    defaultBounds: { minX: -24, minY: -22, maxX: 24, maxY: 18 },
    defaultColor: '#22c55e',
    defaultSecondaryColor: '#15803d',
    draw: (ctx, options) => {
      const { color, secondaryColor, wireframe } = options;
      ctx.save();

      // 1. Back feet
      ctx.fillStyle = secondaryColor || '#15803d';
      ctx.beginPath();
      ctx.ellipse(-14, 12, 6, 4, -0.3, 0, Math.PI * 2);
      ctx.ellipse(14, 12, 6, 4, 0.3, 0, Math.PI * 2);
      ctx.fill();

      // 2. Main Body
      ctx.fillStyle = color || '#22c55e';
      ctx.strokeStyle = secondaryColor || '#15803d';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 4, 16, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 3. Belly (lighter patch)
      ctx.fillStyle = 'rgba(220, 252, 231, 0.85)';
      ctx.beginPath();
      ctx.ellipse(0, 7, 10, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      // 4. Front paws
      ctx.fillStyle = color || '#22c55e';
      ctx.beginPath();
      ctx.ellipse(-7, 13, 3.5, 2.5, 0, 0, Math.PI * 2);
      ctx.ellipse(7, 13, 3.5, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // 5. Eye sockets (raised bumps on top)
      ctx.fillStyle = color || '#22c55e';
      ctx.beginPath();
      ctx.arc(-8, -6, 6.5, 0, Math.PI * 2);
      ctx.arc(8, -6, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 6. Eyeballs (white)
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-8, -6, 4.5, 0, Math.PI * 2);
      ctx.arc(8, -6, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // 7. Pupils (shiny black with catchlight)
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(-7, -6, 2.2, 0, Math.PI * 2);
      ctx.arc(9, -6, 2.2, 0, Math.PI * 2);
      ctx.fill();

      // Twinkle catchlights
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-8, -7, 1, 0, Math.PI * 2);
      ctx.arc(8, -7, 1, 0, Math.PI * 2);
      ctx.fill();

      // 8. Cheeks (subtle blush)
      ctx.fillStyle = 'rgba(244, 114, 182, 0.4)';
      ctx.beginPath();
      ctx.arc(-11, 4, 2.5, 0, Math.PI * 2);
      ctx.arc(11, 4, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // 9. Smile
      ctx.strokeStyle = '#14532d';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 3, 4.5, 0.2, Math.PI - 0.2);
      ctx.stroke();

      ctx.restore();
    }
  }
];
