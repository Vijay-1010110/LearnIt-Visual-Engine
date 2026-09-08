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

export const ELECTROMAGNETISM_ASSET_MODELS: AssetModelDefinition[] = [
  // 1. RESISTOR
  {
    name: 'resistor',
    aliases: ['resistor_symbol', 'circuit_resistor'],
    description: 'Standard zigzag electronic schematic resistor with lead terminals.',
    defaultBounds: { minX: -30, minY: -15, maxX: 30, maxY: 15 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#94a3b8',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Leads
      ctx.beginPath();
      ctx.moveTo(-28, 0); ctx.lineTo(-16, 0);
      // Zigzag
      ctx.lineTo(-12, -8);
      ctx.lineTo(-6, 8);
      ctx.lineTo(0, -8);
      ctx.lineTo(6, 8);
      ctx.lineTo(12, -8);
      ctx.lineTo(16, 0);
      // Right lead
      ctx.lineTo(28, 0);
      ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.restore();
    }
  },

  // 2. CAPACITOR
  {
    name: 'capacitor',
    aliases: ['parallel_plate_capacitor', 'circuit_capacitor'],
    description: 'Parallel plate dielectric capacitor schematic with electric charge terminals.',
    defaultBounds: { minX: -25, minY: -20, maxX: 25, maxY: 20 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#64748b',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Left lead and plate
      ctx.beginPath();
      ctx.moveTo(-24, 0); ctx.lineTo(-5, 0);
      ctx.moveTo(-5, -16); ctx.lineTo(-5, 16);
      ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();

      // Right plate and lead
      ctx.beginPath();
      ctx.moveTo(5, -16); ctx.lineTo(5, 16);
      ctx.moveTo(5, 0); ctx.lineTo(24, 0);
      ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.restore();
    }
  },

  // 3. INDUCTOR
  {
    name: 'inductor',
    aliases: ['choke_coil', 'circuit_inductor'],
    description: 'Coiled inductor schematic symbol with four magnetic wire loops.',
    defaultBounds: { minX: -30, minY: -15, maxX: 30, maxY: 15 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#94a3b8',
    draw: (ctx, options) => {
      const { color } = options;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-28, 0); ctx.lineTo(-18, 0);
      ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();

      // 4 coil arcs
      for (let i = 0; i < 4; i++) {
        const cx = -13.5 + i * 9;
        ctx.beginPath();
        ctx.arc(cx, 0, 4.5, Math.PI, 0);
        ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();
      }

      ctx.beginPath();
      ctx.moveTo(18, 0); ctx.lineTo(28, 0);
      ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.restore();
    }
  },

  // 4. DC_BATTERY
  {
    name: 'dc_battery',
    aliases: ['dc_source', 'voltage_cell'],
    description: 'Direct current DC voltage cell symbol with long positive and short negative plates.',
    defaultBounds: { minX: -25, minY: -20, maxX: 25, maxY: 20 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#fbbf24',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Negative lead & short thick plate
      ctx.beginPath();
      ctx.moveTo(-24, 0); ctx.lineTo(-6, 0);
      ctx.moveTo(-6, -8); ctx.lineTo(-6, 8);
      ctx.strokeStyle = color; ctx.lineWidth = 3.5; ctx.stroke();

      // Positive lead & long thin plate
      ctx.beginPath();
      ctx.moveTo(6, -18); ctx.lineTo(6, 18);
      ctx.moveTo(6, 0); ctx.lineTo(24, 0);
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();

      // Plus sign above positive terminal
      ctx.beginPath();
      ctx.moveTo(14, -14); ctx.lineTo(20, -14);
      ctx.moveTo(17, -17); ctx.lineTo(17, -11);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.restore();
    }
  },

  // 5. AC_SOURCE
  {
    name: 'ac_source',
    aliases: ['alternator_symbol', 'ac_voltage'],
    description: 'Alternating current AC generator schematic circle containing harmonic wave.',
    defaultBounds: { minX: -25, minY: -20, maxX: 25, maxY: 20 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#cbd5e1',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Leads
      ctx.beginPath();
      ctx.moveTo(-24, 0); ctx.lineTo(-14, 0);
      ctx.moveTo(14, 0); ctx.lineTo(24, 0);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 2; ctx.stroke();

      // Generator circle
      ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();

      // Sine wave inside
      ctx.beginPath();
      ctx.moveTo(-8, 0);
      ctx.quadraticCurveTo(-4, -7, 0, 0);
      ctx.quadraticCurveTo(4, 7, 8, 0);
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
    }
  },

  // 6. SWITCH_SPST
  {
    name: 'switch_spst',
    aliases: ['knife_switch', 'circuit_breaker'],
    description: 'Single pole single throw SPST open electrical switch with contact terminals.',
    defaultBounds: { minX: -25, minY: -20, maxX: 25, maxY: 15 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#94a3b8',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Left terminal & lead
      ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(-12, 0);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.arc(-12, 0, 3, 0, Math.PI * 2);
      ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.stroke();

      // Open switch blade angled up
      ctx.beginPath(); ctx.moveTo(-10, -2); ctx.lineTo(10, -14);
      ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();

      // Right terminal & lead
      ctx.beginPath(); ctx.arc(12, 0, 3, 0, Math.PI * 2);
      ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(15, 0); ctx.lineTo(24, 0);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
    }
  },

  // 7. LIGHT_BULB
  {
    name: 'light_bulb',
    aliases: ['incandescent_lamp', 'filament_bulb'],
    description: 'Incandescent lamp globe with tungsten filament crossed loops and emission glow.',
    defaultBounds: { minX: -25, minY: -25, maxX: 25, maxY: 25 },
    defaultColor: '#fbbf24',
    defaultSecondaryColor: '#38bdf8',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Glass bulb circle
      ctx.beginPath(); ctx.arc(0, -4, 16, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(251, 191, 36, 0.15)'; ctx.fill();
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();

      // Filament cross inside
      ctx.beginPath();
      ctx.moveTo(-7, 3); ctx.lineTo(7, -11);
      ctx.moveTo(7, 3); ctx.lineTo(-7, -11);
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();

      // Screw base
      ctx.beginPath(); ctx.rect(-7, 12, 14, 8);
      ctx.fillStyle = '#64748b'; ctx.fill();
      ctx.restore();
    }
  },

  // 8. VOLTMETER
  {
    name: 'voltmeter',
    aliases: ['voltage_meter', 'potential_meter'],
    description: 'Schematic voltmeter circle with central V badge and high-impedance parallel leads.',
    defaultBounds: { minX: -25, minY: -20, maxX: 25, maxY: 20 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#ffffff',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Leads
      ctx.beginPath();
      ctx.moveTo(-24, 0); ctx.lineTo(-14, 0);
      ctx.moveTo(14, 0); ctx.lineTo(24, 0);
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2; ctx.stroke();

      // Meter circle
      ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.8)'; ctx.fill();
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();

      // Letter V
      ctx.beginPath();
      ctx.moveTo(-6, -6); ctx.lineTo(0, 7); ctx.lineTo(6, -6);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.restore();
    }
  },

  // 9. AMMETER
  {
    name: 'ammeter',
    aliases: ['current_meter', 'amp_meter'],
    description: 'Schematic ammeter circle with central A badge and low-impedance series leads.',
    defaultBounds: { minX: -25, minY: -20, maxX: 25, maxY: 20 },
    defaultColor: '#10b981',
    defaultSecondaryColor: '#ffffff',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Leads
      ctx.beginPath();
      ctx.moveTo(-24, 0); ctx.lineTo(-14, 0);
      ctx.moveTo(14, 0); ctx.lineTo(24, 0);
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2; ctx.stroke();

      // Meter circle
      ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.8)'; ctx.fill();
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();

      // Letter A
      ctx.beginPath();
      ctx.moveTo(-5, 7); ctx.lineTo(0, -6); ctx.lineTo(5, 7);
      ctx.moveTo(-3, 2); ctx.lineTo(3, 2);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
    }
  },

  // 10. GROUND_EARTH
  {
    name: 'ground_earth',
    aliases: ['chassis_ground', 'zero_potential'],
    description: 'Standard electrical earth ground symbol with descending parallel bars.',
    defaultBounds: { minX: -20, minY: -20, maxX: 20, maxY: 20 },
    defaultColor: '#94a3b8',
    defaultSecondaryColor: '#64748b',
    draw: (ctx, options) => {
      const { color } = options;
      ctx.save();
      // Vertical lead down to ground
      ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(0, 0);
      ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();

      // Three descending horizontal bars
      ctx.beginPath();
      ctx.moveTo(-16, 0); ctx.lineTo(16, 0);
      ctx.moveTo(-10, 6); ctx.lineTo(10, 6);
      ctx.moveTo(-4, 12); ctx.lineTo(4, 12);
      ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.restore();
    }
  },

  // 11. BAR_MAGNET
  {
    name: 'bar_magnet',
    aliases: ['dipole_magnet', 'north_south_magnet'],
    description: 'Dipolar permanent bar magnet with red North pole and blue South pole.',
    defaultBounds: { minX: -30, minY: -15, maxX: 30, maxY: 15 },
    defaultColor: '#ef4444',
    defaultSecondaryColor: '#3b82f6',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // North pole (red, left)
      ctx.beginPath(); ctx.rect(-26, -10, 26, 20);
      ctx.fillStyle = color; ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1; ctx.stroke();

      // South pole (blue, right)
      ctx.beginPath(); ctx.rect(0, -10, 26, 20);
      ctx.fillStyle = secondaryColor; ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1; ctx.stroke();

      // N label
      ctx.beginPath();
      ctx.moveTo(-17, 5); ctx.lineTo(-17, -5); ctx.lineTo(-9, 5); ctx.lineTo(-9, -5);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();

      // S label
      ctx.beginPath();
      ctx.arc(13, -2.5, 2.5, Math.PI, 0);
      ctx.arc(13, 2.5, 2.5, 0, Math.PI);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
    }
  },

  // 12. MAGNETIC_COMPASS
  {
    name: 'magnetic_compass',
    aliases: ['direction_compass', 'compass_needle'],
    description: 'Pivoting magnetic compass needle with cardinal dial markings.',
    defaultBounds: { minX: -25, minY: -25, maxX: 25, maxY: 25 },
    defaultColor: '#ef4444',
    defaultSecondaryColor: '#cbd5e1',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Outer brass ring
      ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.8)'; ctx.fill();
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 2; ctx.stroke();

      // North needle (red tip)
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(-4, 0); ctx.lineTo(0, -18); ctx.lineTo(4, 0);
      ctx.fillStyle = color; ctx.fill();

      // South needle (white tip)
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(-4, 0); ctx.lineTo(0, 18); ctx.lineTo(4, 0);
      ctx.fillStyle = '#94a3b8'; ctx.fill();

      // Pivot pin
      ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#fbbf24'; ctx.fill();
      ctx.restore();
    }
  },

  // 13. SOLENOID
  {
    name: 'solenoid',
    aliases: ['electromagnet_coil', 'cylindrical_solenoid'],
    description: 'Electromagnetic helical coil wound tightly around central magnetic core axis.',
    defaultBounds: { minX: -30, minY: -20, maxX: 30, maxY: 20 },
    defaultColor: '#f59e0b',
    defaultSecondaryColor: '#64748b',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Core rod inside
      ctx.beginPath(); ctx.rect(-26, -6, 52, 12);
      ctx.fillStyle = secondaryColor; ctx.fill();

      // Solenoid winding helical loops
      for (let x = -22; x <= 22; x += 9) {
        ctx.beginPath();
        ctx.ellipse(x, 0, 4, 14, 0, 0, Math.PI * 2);
        ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();
      }
      ctx.restore();
    }
  },

  // 14. LORENTZ_WIRE
  {
    name: 'lorentz_wire',
    aliases: ['magnetic_force_wire', 'f_ilb'],
    description: 'Current carrying conductor perpendicular to magnetic field showing Lorentz deflection force.',
    defaultBounds: { minX: -25, minY: -25, maxX: 25, maxY: 25 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#22c55e',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Wire cross section (current out of page dot)
      ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fillStyle = '#334155'; ctx.fill();
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.fillStyle = color; ctx.fill();

      // Magnetic field circular lines
      ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)'; ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]); ctx.stroke();
      ctx.setLineDash([]);

      // Lorentz force arrow upward
      ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(0, -26);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-5, -20); ctx.lineTo(0, -28); ctx.lineTo(5, -20);
      ctx.fillStyle = secondaryColor; ctx.fill();
      ctx.restore();
    }
  },

  // 15. TRANSFORMER
  {
    name: 'transformer',
    aliases: ['mutual_induction', 'transformer_core'],
    description: 'Magnetic iron laminated core transformer with primary and secondary voltage coils.',
    defaultBounds: { minX: -30, minY: -25, maxX: 30, maxY: 25 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#fbbf24',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Dual iron core plates
      ctx.beginPath();
      ctx.moveTo(-3, -22); ctx.lineTo(-3, 22);
      ctx.moveTo(3, -22); ctx.lineTo(3, 22);
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2; ctx.stroke();

      // Primary coil (left)
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(-10, -12 + i * 12, 6, Math.PI * 0.5, Math.PI * 1.5);
        ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();
      }

      // Secondary coil (right)
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.arc(10, -15 + i * 10, 5, -Math.PI * 0.5, Math.PI * 0.5);
        ctx.strokeStyle = secondaryColor; ctx.lineWidth = 2.5; ctx.stroke();
      }
      ctx.restore();
    }
  },

  // 16. GALVANOMETER
  {
    name: 'galvanometer',
    aliases: ['d_arsonval_meter', 'current_detector'],
    description: 'Center-zero sensitive galvanometer with bi-directional deflection needle.',
    defaultBounds: { minX: -25, minY: -25, maxX: 25, maxY: 25 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#ef4444',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Circular dial frame
      ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.8)'; ctx.fill();
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();

      // Scale arc
      ctx.beginPath(); ctx.arc(0, 4, 15, Math.PI * 1.25, Math.PI * 1.75);
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.5; ctx.stroke();

      // Center tick (zero)
      ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(0, -8);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();

      // Deflected needle pointer
      ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(9, -8);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 8, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff'; ctx.fill();
      ctx.restore();
    }
  }
];
