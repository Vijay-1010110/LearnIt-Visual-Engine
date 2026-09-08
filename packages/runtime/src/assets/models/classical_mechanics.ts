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

export const MECHANICS_ASSET_MODELS: AssetModelDefinition[] = [
  // 1. LEVER_FULCRUM
  {
    name: 'lever_fulcrum',
    aliases: ['seesaw', 'first_class_lever'],
    description: 'First-class lever balance beam resting on a central triangular fulcrum with load masses.',
    defaultBounds: { minX: -40, minY: -25, maxX: 40, maxY: 25 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#fbbf24',
    draw: (ctx, options) => {
      const { color, secondaryColor, wireframe } = options;
      ctx.save();
      // Triangular fulcrum at bottom
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(-12, 20); ctx.lineTo(12, 20); ctx.closePath();
      if (wireframe) {
        ctx.strokeStyle = '#94a3b8'; ctx.stroke();
      } else {
        ctx.fillStyle = '#475569'; ctx.fill();
        ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.5; ctx.stroke();
      }

      // Ground line
      ctx.beginPath(); ctx.moveTo(-35, 20); ctx.lineTo(35, 20);
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 2; ctx.stroke();

      // Lever beam
      ctx.beginPath();
      ctx.rect(-36, -5, 72, 6);
      if (wireframe) {
        ctx.strokeStyle = color; ctx.stroke();
      } else {
        ctx.fillStyle = color; ctx.fill();
      }

      // Pivot pin
      ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff'; ctx.fill();

      // Masses on both sides
      // Left load (large)
      ctx.beginPath(); ctx.rect(-34, -18, 12, 13);
      ctx.fillStyle = secondaryColor; ctx.fill();
      // Right load (small)
      ctx.beginPath(); ctx.rect(24, -13, 8, 8);
      ctx.fillStyle = secondaryColor; ctx.fill();
      ctx.restore();
    }
  },

  // 2. INCLINED_PLANE
  {
    name: 'inclined_plane',
    aliases: ['ramp', 'wedge_slope'],
    description: 'Incline ramp triangle with sliding block mass and normal/friction force indicators.',
    defaultBounds: { minX: -35, minY: -25, maxX: 35, maxY: 25 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#f97316',
    draw: (ctx, options) => {
      const { color, secondaryColor, wireframe } = options;
      ctx.save();
      // Triangular wedge ramp
      ctx.beginPath();
      ctx.moveTo(-30, 20); ctx.lineTo(30, 20); ctx.lineTo(30, -10); ctx.closePath();
      if (wireframe) {
        ctx.strokeStyle = color; ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.15)'; ctx.fill();
        ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
      }

      // Block sliding on ramp slope
      ctx.save();
      ctx.translate(6, 2);
      ctx.rotate(Math.atan2(-30, 60)); // slope angle
      ctx.beginPath();
      ctx.rect(-8, -12, 16, 12);
      ctx.fillStyle = secondaryColor; ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1; ctx.stroke();
      ctx.restore();
      ctx.restore();
    }
  },

  // 3. WEDGE_BLOCK
  {
    name: 'wedge_block',
    aliases: ['chock', 'splitter_wedge'],
    description: 'Mechanical wedge demonstrating splitting mechanical advantage.',
    defaultBounds: { minX: -25, minY: -30, maxX: 25, maxY: 30 },
    defaultColor: '#94a3b8',
    defaultSecondaryColor: '#38bdf8',
    draw: (ctx, options) => {
      const { color, secondaryColor, wireframe } = options;
      ctx.save();
      // Vertical wedge pointed down
      ctx.beginPath();
      ctx.moveTo(-16, -24); ctx.lineTo(16, -24); ctx.lineTo(0, 24); ctx.closePath();
      if (wireframe) {
        ctx.strokeStyle = color; ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.25)'; ctx.fill();
        ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
      }

      // Driving force arrow down
      ctx.beginPath();
      ctx.moveTo(0, -28); ctx.lineTo(0, -12);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.restore();
    }
  },

  // 4. SCREW_THREAD
  {
    name: 'screw_thread',
    aliases: ['lead_screw', 'helical_fastener'],
    description: 'Machined helical screw thread showcasing pitch distance and inclined-plane cylinder wrapping.',
    defaultBounds: { minX: -20, minY: -35, maxX: 20, maxY: 35 },
    defaultColor: '#cbd5e1',
    defaultSecondaryColor: '#38bdf8',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Cylinder body
      ctx.beginPath();
      ctx.rect(-10, -25, 20, 52);
      ctx.fillStyle = 'rgba(100, 116, 139, 0.3)'; ctx.fill();
      ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.stroke();

      // Screw head
      ctx.beginPath(); ctx.rect(-15, -30, 30, 7);
      ctx.fillStyle = '#64748b'; ctx.fill(); ctx.stroke();

      // Slanted threads
      for (let y = -20; y <= 20; y += 8) {
        ctx.beginPath();
        ctx.moveTo(-10, y); ctx.lineTo(10, y + 4);
        ctx.strokeStyle = secondaryColor; ctx.lineWidth = 2; ctx.stroke();
      }
      ctx.restore();
    }
  },

  // 5. GEARS
  {
    name: 'gears',
    aliases: ['spur_gears', 'cogwheels', 'gear_train'],
    description: 'Pair of meshed spur cogwheels transferring torque with opposite rotational directions.',
    defaultBounds: { minX: -40, minY: -25, maxX: 40, maxY: 25 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#f59e0b',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Left gear (radius 18, 8 teeth)
      ctx.save();
      ctx.translate(-18, 0);
      ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.2)'; ctx.fill();
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
      // Teeth
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 16, Math.sin(a) * 16, 3, 0, Math.PI * 2);
        ctx.fillStyle = color; ctx.fill();
      }
      ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff'; ctx.fill();
      ctx.restore();

      // Right gear (radius 14, 6 teeth)
      ctx.save();
      ctx.translate(16, 0);
      ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(245, 158, 11, 0.2)'; ctx.fill();
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 2; ctx.stroke();
      // Teeth
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 + 0.25;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 13, Math.sin(a) * 13, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = secondaryColor; ctx.fill();
      }
      ctx.beginPath(); ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff'; ctx.fill();
      ctx.restore();
      ctx.restore();
    }
  },

  // 6. WHEEL_AXLE
  {
    name: 'wheel_axle',
    aliases: ['windlass', 'concentric_wheel_axle'],
    description: 'Concentric large wheel and smaller drum axle for mechanical torque amplification.',
    defaultBounds: { minX: -30, minY: -30, maxX: 30, maxY: 30 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#eab308',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Large wheel outer rim
      ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();

      // Small drum axle
      ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(234, 179, 8, 0.2)'; ctx.fill();
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 2; ctx.stroke();

      // Radial spokes
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 10, Math.sin(a) * 10);
        ctx.lineTo(Math.cos(a) * 26, Math.sin(a) * 26);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.5)'; ctx.lineWidth = 1.5; ctx.stroke();
      }
      // Center bore
      ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff'; ctx.fill();
      ctx.restore();
    }
  },

  // 7. BLOCK_TACKLE
  {
    name: 'block_tackle',
    aliases: ['compound_pulley', 'crane_sheave'],
    description: 'Compound pulley block and tackle system with multi-strand mechanical advantage.',
    defaultBounds: { minX: -25, minY: -35, maxX: 25, maxY: 35 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#fbbf24',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Top ceiling mount
      ctx.beginPath(); ctx.moveTo(-18, -32); ctx.lineTo(18, -32);
      ctx.strokeStyle = '#64748b'; ctx.lineWidth = 3; ctx.stroke();

      // Upper fixed pulley
      ctx.beginPath(); ctx.arc(0, -18, 9, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.2)'; ctx.fill();
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();

      // Lower moving pulley
      ctx.beginPath(); ctx.arc(0, 10, 9, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.2)'; ctx.fill();
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();

      // Ropes running between sheaves
      ctx.beginPath();
      ctx.moveTo(-9, -18); ctx.lineTo(-9, 10);
      ctx.moveTo(9, -18); ctx.lineTo(9, 10);
      ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 1.5; ctx.stroke();

      // Hanging load weight at bottom
      ctx.beginPath(); ctx.rect(-8, 22, 16, 12);
      ctx.fillStyle = secondaryColor; ctx.fill();
      ctx.restore();
    }
  },

  // 8. FLYWHEEL
  {
    name: 'flywheel',
    aliases: ['rotary_flywheel', 'rotational_inertia'],
    description: 'Heavy perimeter rim flywheel with curved rotation velocity indicator.',
    defaultBounds: { minX: -30, minY: -30, maxX: 30, maxY: 30 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#06b6d4',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Heavy outer rim
      ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.strokeStyle = color; ctx.lineWidth = 5; ctx.stroke();

      // Inner hub
      ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#334155'; ctx.fill();
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();

      // Spokes
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 8, Math.sin(a) * 8);
        ctx.lineTo(Math.cos(a) * 23, Math.sin(a) * 23);
        ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2; ctx.stroke();
      }

      // Curved rotation arrow
      ctx.beginPath(); ctx.arc(0, 0, 16, -1.2, 0.8);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
    }
  },

  // 9. AIR_PUCK
  {
    name: 'air_puck',
    aliases: ['hockey_puck', 'frictionless_disk'],
    description: 'Frictionless air hockey puck with velocity vector and cushion bumper.',
    defaultBounds: { minX: -30, minY: -25, maxX: 35, maxY: 25 },
    defaultColor: '#ef4444',
    defaultSecondaryColor: '#38bdf8',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Puck cylindrical base
      ctx.beginPath(); ctx.ellipse(0, 4, 18, 10, 0, 0, Math.PI * 2);
      ctx.fillStyle = color; ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.stroke();

      // Center knob
      ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#b91c1c'; ctx.fill();

      // Velocity vector arrow pointing right
      ctx.beginPath();
      ctx.moveTo(18, 0); ctx.lineTo(34, 0);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(30, -4); ctx.lineTo(36, 0); ctx.lineTo(30, 4);
      ctx.fillStyle = secondaryColor; ctx.fill();
      ctx.restore();
    }
  },

  // 10. CONICAL_PENDULUM
  {
    name: 'conical_pendulum',
    aliases: ['circular_pendulum', 'centripetal_pendulum'],
    description: 'Conical pendulum swinging along horizontal circular trajectory with centripetal tension.',
    defaultBounds: { minX: -30, minY: -35, maxX: 30, maxY: 25 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#fbbf24',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Ceiling suspension pivot
      ctx.beginPath(); ctx.arc(0, -28, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff'; ctx.fill();

      // Dotted horizontal orbit ellipse
      ctx.beginPath(); ctx.ellipse(0, 14, 22, 7, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)'; ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]); ctx.stroke();
      ctx.setLineDash([]);

      // Pendulum string to orbit edge
      ctx.beginPath(); ctx.moveTo(0, -28); ctx.lineTo(18, 14);
      ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.stroke();

      // Bob mass
      ctx.beginPath(); ctx.arc(18, 14, 6, 0, Math.PI * 2);
      ctx.fillStyle = secondaryColor; ctx.fill();
      ctx.restore();
    }
  },

  // 11. DOUBLE_PENDULUM
  {
    name: 'double_pendulum',
    aliases: ['chaotic_pendulum', 'two_link_pendulum'],
    description: 'Two-link jointed chaotic double pendulum with two articulated bobs.',
    defaultBounds: { minX: -25, minY: -35, maxX: 35, maxY: 35 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#ec4899',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Pivot
      ctx.beginPath(); ctx.arc(0, -28, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff'; ctx.fill();

      // Rod 1 to Bob 1
      ctx.beginPath(); ctx.moveTo(0, -28); ctx.lineTo(14, -6);
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();

      // Bob 1
      ctx.beginPath(); ctx.arc(14, -6, 5, 0, Math.PI * 2);
      ctx.fillStyle = color; ctx.fill();

      // Rod 2 to Bob 2
      ctx.beginPath(); ctx.moveTo(14, -6); ctx.lineTo(26, 22);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 2; ctx.stroke();

      // Bob 2
      ctx.beginPath(); ctx.arc(26, 22, 6, 0, Math.PI * 2);
      ctx.fillStyle = secondaryColor; ctx.fill();
      ctx.restore();
    }
  },

  // 12. CENTRIFUGAL_GOVERNOR
  {
    name: 'centrifugal_governor',
    aliases: ['watt_governor', 'flyball_governor'],
    description: 'Rotational speed centrifugal governor with articulated flyballs and central collar.',
    defaultBounds: { minX: -30, minY: -30, maxX: 30, maxY: 30 },
    defaultColor: '#94a3b8',
    defaultSecondaryColor: '#38bdf8',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Vertical spindle shaft
      ctx.beginPath(); ctx.moveTo(0, -28); ctx.lineTo(0, 28);
      ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.stroke();

      // Articulated arms with flyballs
      // Left arm
      ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(-20, 0); ctx.lineTo(0, 16);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.beginPath(); ctx.arc(-20, 0, 5, 0, Math.PI * 2);
      ctx.fillStyle = secondaryColor; ctx.fill();

      // Right arm
      ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(20, 0); ctx.lineTo(0, 16);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.beginPath(); ctx.arc(20, 0, 5, 0, Math.PI * 2);
      ctx.fillStyle = secondaryColor; ctx.fill();
      ctx.restore();
    }
  },

  // 13. CANNON
  {
    name: 'cannon',
    aliases: ['artillery_barrel', 'projectile_launcher'],
    description: 'Angled artillery barrel with wheels for projectile kinematics trajectory demonstrations.',
    defaultBounds: { minX: -30, minY: -25, maxX: 30, maxY: 25 },
    defaultColor: '#475569',
    defaultSecondaryColor: '#38bdf8',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Wheels
      ctx.beginPath(); ctx.arc(-6, 12, 10, 0, Math.PI * 2);
      ctx.fillStyle = '#1e293b'; ctx.fill();
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2; ctx.stroke();

      // Cannon barrel slanted at 35 deg
      ctx.save();
      ctx.translate(-6, 6);
      ctx.rotate(-0.55);
      ctx.beginPath();
      ctx.rect(-6, -7, 34, 14);
      ctx.fillStyle = color; ctx.fill();
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 1.5; ctx.stroke();
      // Muzzle rim
      ctx.beginPath(); ctx.rect(26, -9, 4, 18);
      ctx.fillStyle = '#64748b'; ctx.fill();
      ctx.restore();
      ctx.restore();
    }
  },

  // 14. DYNAMOMETER
  {
    name: 'dynamometer',
    aliases: ['spring_scale', 'force_meter', 'newton_meter'],
    description: 'Cylindrical spring dynamometer with calibrated newton scale and bottom load hook.',
    defaultBounds: { minX: -15, minY: -35, maxX: 15, maxY: 35 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#fbbf24',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Top ring
      ctx.beginPath(); ctx.arc(0, -28, 4, 0, Math.PI * 2);
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2; ctx.stroke();

      // Body casing
      ctx.beginPath(); ctx.rect(-8, -22, 16, 42);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.8)'; ctx.fill();
      ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.stroke();

      // Internal spring coils
      ctx.beginPath();
      ctx.moveTo(0, -18);
      for (let y = -15; y <= 8; y += 4) {
        ctx.lineTo(y % 8 === 0 ? 4 : -4, y);
      }
      ctx.lineTo(0, 12);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 1.5; ctx.stroke();

      // Bottom hook
      ctx.beginPath();
      ctx.arc(0, 26, 5, 0, Math.PI);
      ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
    }
  },

  // 15. BALLISTIC_PENDULUM
  {
    name: 'ballistic_pendulum',
    aliases: ['bullet_block', 'momentum_pendulum'],
    description: 'Suspended wooden block for measuring bullet speed via inelastic collision recoil height.',
    defaultBounds: { minX: -30, minY: -35, maxX: 30, maxY: 30 },
    defaultColor: '#d97706',
    defaultSecondaryColor: '#ef4444',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Top ceiling
      ctx.beginPath(); ctx.moveTo(-20, -28); ctx.lineTo(20, -28);
      ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2; ctx.stroke();

      // Dual suspension strings
      ctx.beginPath();
      ctx.moveTo(-10, -28); ctx.lineTo(-10, 6);
      ctx.moveTo(10, -28); ctx.lineTo(10, 6);
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.2; ctx.stroke();

      // Wooden target block
      ctx.beginPath(); ctx.rect(-14, 6, 28, 16);
      ctx.fillStyle = color; ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1; ctx.stroke();

      // Incoming bullet projectile
      ctx.beginPath(); ctx.rect(-28, 12, 8, 4);
      ctx.fillStyle = secondaryColor; ctx.fill();
      ctx.restore();
    }
  },

  // 16. GYROSCOPE
  {
    name: 'gyroscope',
    aliases: ['gimbal_gyro', 'precession_rotor'],
    description: 'Precision spinning rotor flywheel on gimbal ring with needle pivot support.',
    defaultBounds: { minX: -25, minY: -30, maxX: 25, maxY: 30 },
    defaultColor: '#fbbf24',
    defaultSecondaryColor: '#38bdf8',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Outer gimbal ring
      ctx.beginPath(); ctx.ellipse(0, 0, 22, 22, 0, 0, Math.PI * 2);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 2; ctx.stroke();

      // Rotor disc
      ctx.beginPath(); ctx.ellipse(0, 0, 18, 6, 0, 0, Math.PI * 2);
      ctx.fillStyle = color; ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1; ctx.stroke();

      // Central axle needle
      ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(0, 26);
      ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2.5; ctx.stroke();

      // Base support stand
      ctx.beginPath(); ctx.moveTo(0, 26); ctx.lineTo(-12, 29); ctx.lineTo(12, 29); ctx.closePath();
      ctx.fillStyle = '#475569'; ctx.fill();
      ctx.restore();
    }
  }
];
