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

export const THERMODYNAMICS_ASSET_MODELS: AssetModelDefinition[] = [
  // 1. PISTON_CHAMBER
  {
    name: 'piston_chamber',
    aliases: ['gas_cylinder', 'expansion_piston'],
    description: 'Gas expansion cylinder fitted with a movable compression piston head.',
    defaultBounds: { minX: -25, minY: -30, maxX: 25, maxY: 30 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#f97316',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Cylinder walls (U-shaped)
      ctx.beginPath();
      ctx.moveTo(-18, -26); ctx.lineTo(-18, 24); ctx.lineTo(18, 24); ctx.lineTo(18, -26);
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 3; ctx.stroke();

      // Gas volume at bottom
      ctx.beginPath(); ctx.rect(-16, 2, 32, 21);
      ctx.fillStyle = 'rgba(249, 115, 22, 0.2)'; ctx.fill();

      // Piston head
      ctx.beginPath(); ctx.rect(-16, -6, 32, 8);
      ctx.fillStyle = color; ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1; ctx.stroke();

      // Piston connecting rod
      ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(0, -28);
      ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 3.5; ctx.stroke();
      ctx.restore();
    }
  },

  // 2. THERMOMETER
  {
    name: 'thermometer',
    aliases: ['temperature_gauge', 'mercury_thermometer'],
    description: 'Capillary glass thermometer with fluid reservoir bulb and graduated temperature marks.',
    defaultBounds: { minX: -15, minY: -35, maxX: 15, maxY: 35 },
    defaultColor: '#ef4444',
    defaultSecondaryColor: '#cbd5e1',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Glass stem tube
      ctx.beginPath();
      ctx.moveTo(-4, -28); ctx.lineTo(-4, 16);
      ctx.moveTo(4, -28); ctx.lineTo(4, 16);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 2; ctx.stroke();

      // Reservoir bulb at bottom
      ctx.beginPath(); ctx.arc(0, 20, 9, 0, Math.PI * 2);
      ctx.fillStyle = color; ctx.fill();

      // Liquid column inside stem
      ctx.beginPath(); ctx.rect(-2, -6, 4, 24);
      ctx.fillStyle = color; ctx.fill();

      // Ticks along right side
      for (let y = -22; y <= 10; y += 6) {
        ctx.beginPath(); ctx.moveTo(4, y); ctx.lineTo(9, y);
        ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.2; ctx.stroke();
      }
      ctx.restore();
    }
  },

  // 3. CARNOT_ENGINE
  {
    name: 'carnot_engine',
    aliases: ['heat_engine', 'thermo_cycle'],
    description: 'Heat engine diagram transferring heat Qh from hot reservoir to cold reservoir Qc doing work W.',
    defaultBounds: { minX: -30, minY: -30, maxX: 30, maxY: 30 },
    defaultColor: '#ef4444',
    defaultSecondaryColor: '#38bdf8',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Hot source Th (top)
      ctx.beginPath(); ctx.rect(-22, -28, 44, 10);
      ctx.fillStyle = color; ctx.fill();

      // Engine circle (center)
      ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.fillStyle = '#334155'; ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.stroke();

      // Cold sink Tc (bottom)
      ctx.beginPath(); ctx.rect(-22, 18, 44, 10);
      ctx.fillStyle = secondaryColor; ctx.fill();

      // Heat flow arrows
      // Qh down to engine
      ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(0, -11);
      ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();
      // Qc down to sink
      ctx.beginPath(); ctx.moveTo(0, 11); ctx.lineTo(0, 18);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 2.5; ctx.stroke();

      // Work arrow right
      ctx.beginPath(); ctx.moveTo(11, 0); ctx.lineTo(24, 0);
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.restore();
    }
  },

  // 4. HEAT_SINK
  {
    name: 'heat_sink',
    aliases: ['radiator_fins', 'thermal_sink'],
    description: 'Aluminum cooling heat sink with multiple vertical thermal dissipation fins.',
    defaultBounds: { minX: -25, minY: -25, maxX: 25, maxY: 25 },
    defaultColor: '#94a3b8',
    defaultSecondaryColor: '#ef4444',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Base plate
      ctx.beginPath(); ctx.rect(-22, 14, 44, 8);
      ctx.fillStyle = color; ctx.fill();
      ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1; ctx.stroke();

      // 5 cooling fins
      [-18, -9, 0, 9, 18].forEach(x => {
        ctx.beginPath(); ctx.rect(x - 2, -18, 4, 32);
        ctx.fillStyle = color; ctx.fill();
        ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1; ctx.stroke();
      });

      // Thermal heat arrows upward
      [-13, 5].forEach(x => {
        ctx.beginPath(); ctx.moveTo(x, 10); ctx.lineTo(x, -6);
        ctx.strokeStyle = secondaryColor; ctx.lineWidth = 1.5; ctx.stroke();
      });
      ctx.restore();
    }
  },

  // 5. VENTURI_TUBE
  {
    name: 'venturi_tube',
    aliases: ['bernoulli_tube', 'constriction_flow'],
    description: 'Bernoulli constriction pipe demonstrating velocity increase and static pressure reduction.',
    defaultBounds: { minX: -35, minY: -20, maxX: 35, maxY: 20 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#64748b',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Top wall with neck constriction
      ctx.beginPath();
      ctx.moveTo(-32, -16);
      ctx.lineTo(-12, -16);
      ctx.quadraticCurveTo(0, -6, 12, -16);
      ctx.lineTo(32, -16);
      // Bottom wall with symmetric constriction
      ctx.moveTo(-32, 16);
      ctx.lineTo(-12, 16);
      ctx.quadraticCurveTo(0, 6, 12, 16);
      ctx.lineTo(32, 16);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 2.5; ctx.stroke();

      // Fluid flow streamline arrows
      [-2, 2].forEach(y => {
        ctx.beginPath();
        ctx.moveTo(-28, y * 3);
        ctx.quadraticCurveTo(0, y, 28, y * 3);
        ctx.strokeStyle = color; ctx.lineWidth = 1.8; ctx.stroke();
      });
      ctx.restore();
    }
  },

  // 6. FLUID_STREAMLINE
  {
    name: 'fluid_streamline',
    aliases: ['aerodynamic_flow', 'laminar_lines'],
    description: 'Smooth laminar fluid streamlines curving cleanly around an obstacle.',
    defaultBounds: { minX: -35, minY: -25, maxX: 35, maxY: 25 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#94a3b8',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Obstacle cylinder
      ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fillStyle = secondaryColor; ctx.fill();

      // Diverging streamlines
      [-18, -9, 9, 18].forEach(y => {
        ctx.beginPath();
        ctx.moveTo(-32, y);
        ctx.quadraticCurveTo(0, y > 0 ? y + 6 : y - 6, 32, y);
        ctx.strokeStyle = color; ctx.lineWidth = 1.8; ctx.stroke();
      });
      ctx.restore();
    }
  },

  // 7. BUOYANCY_BLOCK
  {
    name: 'buoyancy_block',
    aliases: ['archimedes_principle', 'floating_body'],
    description: 'Buoyant solid block partially immersed in fluid with upward Archimedes buoyant force.',
    defaultBounds: { minX: -25, minY: -25, maxX: 25, maxY: 25 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#fbbf24',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Water level line
      ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(24, 0);
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();

      // Fluid body below line
      ctx.beginPath(); ctx.rect(-24, 0, 48, 22);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.2)'; ctx.fill();

      // Floating solid block
      ctx.beginPath(); ctx.rect(-12, -10, 24, 20);
      ctx.fillStyle = secondaryColor; ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.stroke();

      // Upward buoyant force arrow Fb
      ctx.beginPath(); ctx.moveTo(0, 10); ctx.lineTo(0, -18);
      ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-4, -14); ctx.lineTo(0, -20); ctx.lineTo(4, -14);
      ctx.fillStyle = '#22c55e'; ctx.fill();
      ctx.restore();
    }
  },

  // 8. PRESSURE_DIAL
  {
    name: 'pressure_dial',
    aliases: ['bourdon_gauge', 'manometer_dial'],
    description: 'Circular pressure meter dial with pointer needle and high-pressure warning zone.',
    defaultBounds: { minX: -25, minY: -25, maxX: 25, maxY: 25 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#ef4444',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Gauge casing
      ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.fillStyle = '#0f172a'; ctx.fill();
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();

      // Dial scale arc
      ctx.beginPath(); ctx.arc(0, 0, 16, Math.PI * 0.75, Math.PI * 2.25);
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2; ctx.stroke();

      // Redline danger sector
      ctx.beginPath(); ctx.arc(0, 0, 16, Math.PI * 1.85, Math.PI * 2.25);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 3; ctx.stroke();

      // Indicator needle deflected
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(10, -10);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff'; ctx.fill();
      ctx.restore();
    }
  },

  // 9. BUNSEN_FLAME
  {
    name: 'bunsen_flame',
    aliases: ['gas_flame', 'combustion_cone'],
    description: 'Hot thermal flame showing luminous outer combustion envelope and blue inner reducing cone.',
    defaultBounds: { minX: -15, minY: -30, maxX: 15, maxY: 25 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#fbbf24',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Outer amber/cyan sheath
      ctx.beginPath();
      ctx.moveTo(-10, 16);
      ctx.bezierCurveTo(-14, 0, -8, -18, 0, -26);
      ctx.bezierCurveTo(8, -18, 14, 0, 10, 16);
      ctx.closePath();
      ctx.fillStyle = secondaryColor; ctx.fill();

      // Inner intense blue reaction core
      ctx.beginPath();
      ctx.moveTo(-6, 16);
      ctx.bezierCurveTo(-8, 6, -4, -6, 0, -12);
      ctx.bezierCurveTo(4, -6, 8, 6, 6, 16);
      ctx.closePath();
      ctx.fillStyle = color; ctx.fill();
      ctx.restore();
    }
  },

  // 10. STIRLING_CYLINDER
  {
    name: 'stirling_cylinder',
    aliases: ['stirling_engine', 'regenerator_cylinder'],
    description: 'External heat Stirling engine cylinder with hot and cold expansion zones.',
    defaultBounds: { minX: -30, minY: -20, maxX: 30, maxY: 20 },
    defaultColor: '#ef4444',
    defaultSecondaryColor: '#38bdf8',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Cylinder barrel
      ctx.beginPath(); ctx.rect(-26, -14, 52, 28);
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2; ctx.stroke();

      // Hot zone left
      ctx.beginPath(); ctx.rect(-25, -13, 20, 26);
      ctx.fillStyle = 'rgba(239, 68, 68, 0.3)'; ctx.fill();

      // Cold zone right
      ctx.beginPath(); ctx.rect(5, -13, 20, 26);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.3)'; ctx.fill();

      // Center displacer piston
      ctx.beginPath(); ctx.rect(-5, -12, 10, 24);
      ctx.fillStyle = '#64748b'; ctx.fill();
      ctx.restore();
    }
  },

  // 11. U_TUBE_MANOMETER
  {
    name: 'u_tube_manometer',
    aliases: ['differential_manometer', 'u_tube'],
    description: 'Glass U-tube liquid manometer column indicating differential fluid head pressure.',
    defaultBounds: { minX: -25, minY: -30, maxX: 25, maxY: 30 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#cbd5e1',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Outer glass tube contour
      ctx.beginPath();
      ctx.moveTo(-18, -24);
      ctx.lineTo(-18, 14);
      ctx.arc(0, 14, 18, Math.PI, 0, true);
      ctx.lineTo(18, -24);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 2.5; ctx.stroke();

      // Fluid column inside (differential heights: left higher, right lower)
      ctx.beginPath();
      ctx.moveTo(-16, -6);
      ctx.lineTo(-16, 14);
      ctx.arc(0, 14, 16, Math.PI, 0, true);
      ctx.lineTo(16, 6);
      ctx.strokeStyle = color; ctx.lineWidth = 6; ctx.stroke();
      ctx.restore();
    }
  },

  // 12. HYDRAULIC_PRESS
  {
    name: 'hydraulic_press',
    aliases: ['pascal_press', 'hydraulic_jack'],
    description: 'Pascal law hydraulic jack with narrow master piston and broad slave piston.',
    defaultBounds: { minX: -30, minY: -25, maxX: 30, maxY: 25 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#fbbf24',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Fluid passage base
      ctx.beginPath();
      ctx.moveTo(-24, 0); ctx.lineTo(-24, 20); ctx.lineTo(24, 20); ctx.lineTo(24, -10);
      ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2.5; ctx.stroke();

      // Fluid fill
      ctx.beginPath();
      ctx.rect(-22, 6, 44, 12);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.3)'; ctx.fill();

      // Small piston (left)
      ctx.beginPath(); ctx.rect(-22, 0, 10, 6);
      ctx.fillStyle = secondaryColor; ctx.fill();

      // Large piston (right)
      ctx.beginPath(); ctx.rect(4, -10, 20, 8);
      ctx.fillStyle = secondaryColor; ctx.fill();
      ctx.restore();
    }
  },

  // 13. CALORIMETER
  {
    name: 'calorimeter',
    aliases: ['bomb_calorimeter', 'dewar_vessel'],
    description: 'Double-walled insulated calorimeter vessel with internal stirrer and thermometer.',
    defaultBounds: { minX: -25, minY: -30, maxX: 25, maxY: 30 },
    defaultColor: '#cbd5e1',
    defaultSecondaryColor: '#38bdf8',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Outer insulated beaker
      ctx.beginPath(); ctx.rect(-18, -16, 36, 40);
      ctx.fillStyle = 'rgba(100, 116, 139, 0.3)'; ctx.fill();
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();

      // Water contents inside
      ctx.beginPath(); ctx.rect(-15, -4, 30, 26);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.3)'; ctx.fill();

      // Stirrer rod
      ctx.beginPath();
      ctx.moveTo(-6, -24); ctx.lineTo(-6, 18); ctx.lineTo(2, 18);
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.8; ctx.stroke();

      // Thermometer stem
      ctx.beginPath(); ctx.moveTo(6, -24); ctx.lineTo(6, 14);
      ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
    }
  },

  // 14. HEAT_EXCHANGER
  {
    name: 'heat_exchanger',
    aliases: ['shell_tube', 'counterflow_exchanger'],
    description: 'Concentric counterflow heat exchange pipe with thermal gradient arrows.',
    defaultBounds: { minX: -30, minY: -20, maxX: 30, maxY: 20 },
    defaultColor: '#ef4444',
    defaultSecondaryColor: '#38bdf8',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Outer shell pipe
      ctx.beginPath(); ctx.rect(-26, -14, 52, 28);
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2; ctx.stroke();

      // Hot fluid tube (red, left to right)
      ctx.beginPath(); ctx.moveTo(-26, -4); ctx.lineTo(26, -4);
      ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.stroke();

      // Cold fluid tube (blue, right to left)
      ctx.beginPath(); ctx.moveTo(26, 4); ctx.lineTo(-26, 4);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 3; ctx.stroke();
      ctx.restore();
    }
  }
];
