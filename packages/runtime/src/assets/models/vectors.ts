import type { AssetModelDefinition, ResolvedAssetOptions } from '../AssetModels';

function drawArrow(ctx: CanvasRenderingContext2D, fromX: number, fromY: number, toX: number, toY: number, color: string, width = 2.5): void {
  const headLen = 7;
  const angle = Math.atan2(toY - fromY, toX - fromX);
  ctx.beginPath();
  ctx.moveTo(fromX, fromY);
  ctx.lineTo(toX, toY);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(toX, toY);
  ctx.lineTo(toX - headLen * Math.cos(angle - Math.PI / 6), toY - headLen * Math.sin(angle - Math.PI / 6));
  ctx.lineTo(toX - headLen * Math.cos(angle + Math.PI / 6), toY - headLen * Math.sin(angle + Math.PI / 6));
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

export const VECTOR_ASSET_MODELS: AssetModelDefinition[] = [
  // 1. BASIS_2D
  {
    name: 'basis_2d',
    aliases: ['standard_basis', 'unit_vectors_2d', 'i_hat_j_hat'],
    description: 'Orthogonal 2D standard basis vectors (i-hat and j-hat) from origin.',
    defaultBounds: { minX: -10, minY: -35, maxX: 35, maxY: 10 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#f43f5e',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Axes guides
      ctx.beginPath();
      ctx.moveTo(-8, 0); ctx.lineTo(32, 0);
      ctx.moveTo(0, 8); ctx.lineTo(0, -32);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)'; ctx.lineWidth = 1; ctx.stroke();

      // i-hat (horizontal)
      drawArrow(ctx, 0, 0, 24, 0, color, 3);
      // j-hat (vertical)
      drawArrow(ctx, 0, 0, 0, -24, secondaryColor, 3);
      // Origin dot
      ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff'; ctx.fill();
      ctx.restore();
    }
  },

  // 2. BASIS_3D
  {
    name: 'basis_3d',
    aliases: ['unit_vectors_3d', 'xyz_frame'],
    description: 'Isometric 3D coordinate basis vectors for X, Y, and Z axes.',
    defaultBounds: { minX: -30, minY: -35, maxX: 30, maxY: 25 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#22c55e',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Z axis (up)
      drawArrow(ctx, 0, 0, 0, -30, '#ef4444', 2.5);
      // X axis (down-left isometric)
      drawArrow(ctx, 0, 0, -24, 16, color, 2.5);
      // Y axis (down-right isometric)
      drawArrow(ctx, 0, 0, 24, 16, secondaryColor, 2.5);

      // Central vertex
      ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff'; ctx.fill();
      ctx.restore();
    }
  },

  // 3. VECTOR_PROJECTION
  {
    name: 'vector_projection',
    aliases: ['proj_u_v', 'orthogonal_projection'],
    description: 'Vector u projected orthogonally onto vector v with perpendicular drop line.',
    defaultBounds: { minX: -15, minY: -30, maxX: 40, maxY: 15 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#eab308',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Base vector v (along x axis)
      drawArrow(ctx, 0, 0, 36, 0, '#94a3b8', 2);

      // Target vector u (angled)
      drawArrow(ctx, 0, 0, 22, -22, color, 2.5);

      // Orthogonal drop line to v
      ctx.beginPath();
      ctx.moveTo(22, -22); ctx.lineTo(22, 0);
      ctx.strokeStyle = '#f43f5e'; ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]); ctx.stroke();
      ctx.setLineDash([]);

      // Projection vector along v
      drawArrow(ctx, 0, 0, 22, 0, secondaryColor, 3.5);
      ctx.restore();
    }
  },

  // 4. CROSS_PRODUCT_RH
  {
    name: 'cross_product_rh',
    aliases: ['vector_cross_product', 'right_hand_rule'],
    description: 'Vectors A and B spanning a base plane with perpendicular cross product vector A x B.',
    defaultBounds: { minX: -30, minY: -35, maxX: 35, maxY: 25 },
    defaultColor: '#a855f7',
    defaultSecondaryColor: '#38bdf8',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Spanning plane parallelogram
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(26, 6); ctx.lineTo(6, 20); ctx.lineTo(-20, 14); ctx.closePath();
      ctx.fillStyle = 'rgba(56, 189, 248, 0.15)'; ctx.fill();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)'; ctx.lineWidth = 1; ctx.stroke();

      // Vector a
      drawArrow(ctx, 0, 0, 26, 6, secondaryColor, 2.5);
      // Vector b
      drawArrow(ctx, 0, 0, -18, 13, '#10b981', 2.5);
      // Vector a x b (normal, straight up)
      drawArrow(ctx, 0, 0, 0, -32, color, 3);
      ctx.restore();
    }
  },

  // 5. DOT_PRODUCT_ARC
  {
    name: 'dot_product_arc',
    aliases: ['vector_angle', 'inner_product'],
    description: 'Two vectors originating from origin with an angular sweep arc theta.',
    defaultBounds: { minX: -10, minY: -30, maxX: 35, maxY: 15 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#fbbf24',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Vector A
      drawArrow(ctx, 0, 0, 32, 0, color, 2.5);
      // Vector B (at 45 deg)
      drawArrow(ctx, 0, 0, 24, -22, color, 2.5);

      // Angle arc theta
      ctx.beginPath();
      ctx.arc(0, 0, 14, -0.74, 0);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
    }
  },

  // 6. VECTOR_PARALLELOGRAM
  {
    name: 'vector_parallelogram',
    aliases: ['parallelogram_law', 'vector_sum_area'],
    description: 'Parallelogram law of vector addition showing diagonal resultant vector R = A + B.',
    defaultBounds: { minX: -10, minY: -30, maxX: 40, maxY: 10 },
    defaultColor: '#10b981',
    defaultSecondaryColor: '#38bdf8',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Sides
      drawArrow(ctx, 0, 0, 24, 0, secondaryColor, 2);
      drawArrow(ctx, 0, 0, 10, -22, secondaryColor, 2);

      // Dashed parallelogram completion
      ctx.beginPath();
      ctx.moveTo(24, 0); ctx.lineTo(34, -22); ctx.lineTo(10, -22);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.5)'; ctx.setLineDash([3, 3]); ctx.stroke();
      ctx.setLineDash([]);

      // Diagonal resultant vector
      drawArrow(ctx, 0, 0, 34, -22, color, 3);
      ctx.restore();
    }
  },

  // 7. SHEAR_GRID
  {
    name: 'shear_grid',
    aliases: ['linear_transform_grid', 'matrix_shear'],
    description: 'Sheared affine coordinate grid showing non-orthogonal transformed basis.',
    defaultBounds: { minX: -35, minY: -30, maxX: 35, maxY: 30 },
    defaultColor: '#f59e0b',
    defaultSecondaryColor: '#38bdf8',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)'; ctx.lineWidth = 1;
      // Sheared vertical lines (slanted by 0.5)
      for (let x = -20; x <= 20; x += 10) {
        ctx.beginPath(); ctx.moveTo(x - 10, 20); ctx.lineTo(x + 10, -20); ctx.stroke();
      }
      // Horizontal lines
      for (let y = -20; y <= 20; y += 10) {
        ctx.beginPath(); ctx.moveTo(-28, y); ctx.lineTo(28, y); ctx.stroke();
      }
      // Transformed basis arrow
      drawArrow(ctx, 0, 0, 15, -15, color, 2.5);
      ctx.restore();
    }
  },

  // 8. EIGENVECTOR_AXIS
  {
    name: 'eigenvector_axis',
    aliases: ['eigen_axis', 'eigenvalue_vector'],
    description: 'Invariant span line where vector v scales purely by eigenvalue lambda without rotation.',
    defaultBounds: { minX: -35, minY: -30, maxX: 35, maxY: 30 },
    defaultColor: '#ec4899',
    defaultSecondaryColor: '#38bdf8',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Invariant eigen-axis span line
      ctx.beginPath();
      ctx.moveTo(-32, 24); ctx.lineTo(32, -24);
      ctx.strokeStyle = 'rgba(236, 72, 153, 0.4)'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]); ctx.stroke();
      ctx.setLineDash([]);

      // Original vector v
      drawArrow(ctx, 0, 0, 14, -10.5, secondaryColor, 2.5);
      // Scaled transformed vector Av = lambda * v
      drawArrow(ctx, 0, 0, 26, -19.5, color, 2.5);
      ctx.restore();
    }
  },

  // 9. NULL_SPACE_PLANE
  {
    name: 'null_space_plane',
    aliases: ['kernel_projection', 'null_vector'],
    description: 'Geometric kernel null space where non-zero vectors collapse directly to origin.',
    defaultBounds: { minX: -30, minY: -30, maxX: 30, maxY: 25 },
    defaultColor: '#64748b',
    defaultSecondaryColor: '#f43f5e',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Null space line
      ctx.beginPath();
      ctx.moveTo(-24, 18); ctx.lineTo(24, -18);
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();

      // Collapse vector pointing directly into origin
      drawArrow(ctx, -18, -18, 0, 0, secondaryColor, 2);

      // Target zero vector origin
      ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff'; ctx.fill();
      ctx.restore();
    }
  },

  // 10. LINEAR_COMBINATION
  {
    name: 'linear_combination',
    aliases: ['vector_span', 'linear_sum'],
    description: 'Tip-to-tail linear combination of vectors c1*u and c2*v reaching target vector.',
    defaultBounds: { minX: -10, minY: -30, maxX: 35, maxY: 10 },
    defaultColor: '#22c55e',
    defaultSecondaryColor: '#38bdf8',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Vector 1 (u)
      drawArrow(ctx, 0, 0, 18, 0, secondaryColor, 2);
      // Vector 2 (v added at tip of u)
      drawArrow(ctx, 18, 0, 28, -20, '#fbbf24', 2);
      // Resultant vector
      drawArrow(ctx, 0, 0, 28, -20, color, 3);
      ctx.restore();
    }
  },

  // 11. VECTOR_FIELD_GRID
  {
    name: 'vector_field_grid',
    aliases: ['direction_field', 'vector_arrows'],
    description: '3x3 grid of uniform vector field arrows demonstrating flow direction.',
    defaultBounds: { minX: -30, minY: -30, maxX: 30, maxY: 30 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#0ea5e9',
    draw: (ctx, options) => {
      const { color } = options;
      ctx.save();
      const coords = [-18, 0, 18];
      coords.forEach(x => {
        coords.forEach(y => {
          drawArrow(ctx, x - 5, y + 5, x + 5, y - 5, color, 1.5);
        });
      });
      ctx.restore();
    }
  },

  // 12. ROTATION_MATRIX_ARC
  {
    name: 'rotation_matrix_arc',
    aliases: ['frame_rotation', 'so2_rotation'],
    description: 'Coordinate frame rotated by angle theta with circular sweep indicator.',
    defaultBounds: { minX: -25, minY: -30, maxX: 30, maxY: 15 },
    defaultColor: '#06b6d4',
    defaultSecondaryColor: '#fbbf24',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Original frame
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(24, 0);
      ctx.moveTo(0, 0); ctx.lineTo(0, -24);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)'; ctx.lineWidth = 1.5; ctx.stroke();

      // Rotated frame (30 deg)
      const cos = Math.cos(-0.52), sin = Math.sin(-0.52);
      drawArrow(ctx, 0, 0, 24 * cos, 24 * sin, color, 2.5);
      drawArrow(ctx, 0, 0, -24 * sin, 24 * cos, color, 2.5);

      // Sweep arc
      ctx.beginPath(); ctx.arc(0, 0, 16, -0.52, 0);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
    }
  }
];
