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

export const WAVES_OPTICS_ASSET_MODELS: AssetModelDefinition[] = [
  // 1. WATER_WAVE
  {
    name: 'water_wave',
    aliases: ['ocean_swell', 'fluid_wave'],
    description: 'Sinusoidal water surface wave with transparent depth gradient and floating crest highlights.',
    defaultBounds: { minX: -40, minY: -25, maxX: 40, maxY: 25 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#0284c7',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Shaded water body
      ctx.beginPath();
      ctx.moveTo(-36, 20);
      for (let x = -36; x <= 36; x += 2) {
        const y = Math.sin((x / 36) * Math.PI * 2) * 8;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(36, 20);
      ctx.closePath();
      ctx.fillStyle = 'rgba(14, 165, 233, 0.25)'; ctx.fill();

      // Glowing surface wave
      ctx.beginPath();
      for (let x = -36; x <= 36; x += 2) {
        const y = Math.sin((x / 36) * Math.PI * 2) * 8;
        if (x === -36) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.restore();
    }
  },

  // 2. SINE_WAVE
  {
    name: 'sine_wave',
    aliases: ['harmonic_wave', 'sine_function'],
    description: 'Pure harmonic mathematical sine curve showing crests, troughs, and baseline.',
    defaultBounds: { minX: -40, minY: -25, maxX: 40, maxY: 25 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#64748b',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Baseline
      ctx.beginPath(); ctx.moveTo(-36, 0); ctx.lineTo(36, 0);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.stroke();
      ctx.setLineDash([]);

      // Sine wave
      ctx.beginPath();
      for (let x = -36; x <= 36; x += 2) {
        const y = Math.sin((x / 36) * Math.PI * 3) * 16;
        if (x === -36) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.restore();
    }
  },

  // 3. STANDING_WAVE
  {
    name: 'standing_wave',
    aliases: ['nodes_antinodes', 'resonant_mode'],
    description: 'Standing wave envelope with stationary nodes and oscillating antinode loops.',
    defaultBounds: { minX: -40, minY: -25, maxX: 40, maxY: 25 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#fbbf24',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Positive envelope
      ctx.beginPath();
      for (let x = -36; x <= 36; x += 2) {
        const y = Math.sin((x / 36) * Math.PI * 2) * 16;
        if (x === -36) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();

      // Negative envelope
      ctx.beginPath();
      for (let x = -36; x <= 36; x += 2) {
        const y = -Math.sin((x / 36) * Math.PI * 2) * 16;
        if (x === -36) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();

      // Stationary nodes (dots at x = -36, 0, 36)
      [-36, 0, 36].forEach(x => {
        ctx.beginPath(); ctx.arc(x, 0, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = secondaryColor; ctx.fill();
      });
      ctx.restore();
    }
  },

  // 4. CIRCULAR_RIPPLE
  {
    name: 'circular_ripple',
    aliases: ['huygens_wavefront', 'water_droplet_rings'],
    description: 'Concentric circular wavefront ripples emanating outward from central disturbance.',
    defaultBounds: { minX: -30, minY: -30, maxX: 30, maxY: 30 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#0ea5e9',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      [8, 16, 25].forEach((r, idx) => {
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.strokeStyle = color;
        ctx.globalAlpha = 1 - idx * 0.3;
        ctx.lineWidth = 2;
        ctx.stroke();
      });
      ctx.globalAlpha = 1.0;
      // Center droplet point
      ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fillStyle = secondaryColor; ctx.fill();
      ctx.restore();
    }
  },

  // 5. CONVEX_LENS
  {
    name: 'convex_lens',
    aliases: ['converging_lens', 'biconvex_lens'],
    description: 'Biconvex optical converging glass lens with refraction center axis.',
    defaultBounds: { minX: -16, minY: -32, maxX: 16, maxY: 32 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#e0f2fe',
    draw: (ctx, options) => {
      const { color, secondaryColor, wireframe } = options;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, -28);
      ctx.quadraticCurveTo(14, 0, 0, 28);
      ctx.quadraticCurveTo(-14, 0, 0, -28);
      ctx.closePath();
      if (wireframe) {
        ctx.strokeStyle = color; ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.25)'; ctx.fill();
        ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
      }
      // Optical axis tick
      ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(16, 0);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)'; ctx.lineWidth = 1; ctx.setLineDash([2, 2]); ctx.stroke();
      ctx.restore();
    }
  },

  // 6. CONCAVE_LENS
  {
    name: 'concave_lens',
    aliases: ['diverging_lens', 'biconcave_lens'],
    description: 'Biconcave optical diverging glass lens narrower at center than edges.',
    defaultBounds: { minX: -16, minY: -32, maxX: 16, maxY: 32 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#e0f2fe',
    draw: (ctx, options) => {
      const { color, secondaryColor, wireframe } = options;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-12, -28);
      ctx.lineTo(12, -28);
      ctx.quadraticCurveTo(4, 0, 12, 28);
      ctx.lineTo(-12, 28);
      ctx.quadraticCurveTo(-4, 0, -12, -28);
      ctx.closePath();
      if (wireframe) {
        ctx.strokeStyle = color; ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.25)'; ctx.fill();
        ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
      }
      ctx.restore();
    }
  },

  // 7. PLANE_MIRROR
  {
    name: 'plane_mirror',
    aliases: ['flat_mirror', 'reflector'],
    description: 'Flat front-surface optical mirror with rear diagonal hatching.',
    defaultBounds: { minX: -10, minY: -32, maxX: 15, maxY: 32 },
    defaultColor: '#cbd5e1',
    defaultSecondaryColor: '#64748b',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Mirror reflective plane line
      ctx.beginPath(); ctx.moveTo(0, -28); ctx.lineTo(0, 28);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();

      // Rear diagonal hatch lines
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 1.2;
      for (let y = -24; y <= 24; y += 8) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(8, y + 6); ctx.stroke();
      }
      ctx.restore();
    }
  },

  // 8. CONCAVE_MIRROR
  {
    name: 'concave_mirror',
    aliases: ['converging_mirror', 'parabolic_mirror'],
    description: 'Curved converging concave spherical reflector focusing rays to real focal point.',
    defaultBounds: { minX: -15, minY: -32, maxX: 15, maxY: 32 },
    defaultColor: '#cbd5e1',
    defaultSecondaryColor: '#64748b',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Curving reflector arc
      ctx.beginPath();
      ctx.arc(15, 0, 32, Math.PI * 0.75, Math.PI * 1.25);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();

      // Rear backing hatch
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 1;
      for (let a = Math.PI * 0.78; a <= Math.PI * 1.22; a += 0.1) {
        const x = 15 + Math.cos(a) * 32;
        const y = Math.sin(a) * 32;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y - 3); ctx.stroke();
      }
      ctx.restore();
    }
  },

  // 9. CONVEX_MIRROR
  {
    name: 'convex_mirror',
    aliases: ['diverging_mirror', 'security_mirror'],
    description: 'Curved diverging convex spherical reflector with virtual focus behind mirror.',
    defaultBounds: { minX: -15, minY: -32, maxX: 15, maxY: 32 },
    defaultColor: '#cbd5e1',
    defaultSecondaryColor: '#64748b',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Curving reflector arc
      ctx.beginPath();
      ctx.arc(-15, 0, 32, -Math.PI * 0.25, Math.PI * 0.25);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();

      // Rear backing hatch
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 1;
      for (let a = -Math.PI * 0.22; a <= Math.PI * 0.22; a += 0.1) {
        const x = -15 + Math.cos(a) * 32;
        const y = Math.sin(a) * 32;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 3); ctx.stroke();
      }
      ctx.restore();
    }
  },

  // 10. OPTICAL_PRISM
  {
    name: 'optical_prism',
    aliases: ['dispersion_prism', 'triangular_prism'],
    description: 'Equilateral glass prism displaying chromatic dispersion from white light into spectrum.',
    defaultBounds: { minX: -30, minY: -25, maxX: 30, maxY: 25 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#ef4444',
    draw: (ctx, options) => {
      const { color, secondaryColor, wireframe } = options;
      ctx.save();
      // Glass prism triangle
      ctx.beginPath();
      ctx.moveTo(0, -22); ctx.lineTo(24, 20); ctx.lineTo(-24, 20); ctx.closePath();
      if (wireframe) {
        ctx.strokeStyle = color; ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.2)'; ctx.fill();
        ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
      }

      // Incident ray left
      ctx.beginPath(); ctx.moveTo(-32, 4); ctx.lineTo(-12, 0);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();

      // Refracted/dispersed rays right
      const colors = ['#ef4444', '#f59e0b', '#22c55e', '#38bdf8', '#a855f7'];
      colors.forEach((c, i) => {
        ctx.beginPath();
        ctx.moveTo(12, -2 + i * 2); ctx.lineTo(32, 6 + i * 3);
        ctx.strokeStyle = c; ctx.lineWidth = 1.5; ctx.stroke();
      });
      ctx.restore();
    }
  },

  // 11. BEAM_SPLITTER
  {
    name: 'beam_splitter',
    aliases: ['semi_transparent_mirror', 'cube_splitter'],
    description: 'Optical cube beam splitter dividing incoming ray into transmitted and reflected paths.',
    defaultBounds: { minX: -25, minY: -25, maxX: 25, maxY: 25 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#fbbf24',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Cube
      ctx.beginPath(); ctx.rect(-16, -16, 32, 32);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.15)'; ctx.fill();
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();

      // Diagonal semi-reflective coating
      ctx.beginPath(); ctx.moveTo(-16, 16); ctx.lineTo(16, -16);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 2; ctx.stroke();

      // Incoming ray from left
      ctx.beginPath(); ctx.moveTo(-28, 0); ctx.lineTo(0, 0);
      ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2; ctx.stroke();

      // Transmitted ray straight right
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(26, 0);
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.6)'; ctx.lineWidth = 1.5; ctx.stroke();

      // Reflected ray deflected upward
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -26);
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.6)'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.restore();
    }
  },

  // 12. LASER_DIODE
  {
    name: 'laser_diode',
    aliases: ['laser_pointer', 'coherent_source'],
    description: 'Collimated laser module emitting high-intensity coherent monochromatic beam.',
    defaultBounds: { minX: -30, minY: -15, maxX: 35, maxY: 15 },
    defaultColor: '#ef4444',
    defaultSecondaryColor: '#64748b',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Metal casing
      ctx.beginPath(); ctx.rect(-26, -8, 26, 16);
      ctx.fillStyle = secondaryColor; ctx.fill();
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.5; ctx.stroke();

      // Aperture nozzle
      ctx.beginPath(); ctx.rect(0, -5, 6, 10);
      ctx.fillStyle = '#1e293b'; ctx.fill();

      // Laser beam line
      ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(34, 0);
      ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.stroke();
      // Beam core glow
      ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(34, 0);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1; ctx.stroke();
      ctx.restore();
    }
  },

  // 13. DIFFRACTION_SLIT
  {
    name: 'diffraction_slit',
    aliases: ['double_slit', 'young_slits', 'aperture_mask'],
    description: 'Aperture barrier mask with twin slits generating interference pattern.',
    defaultBounds: { minX: -25, minY: -30, maxX: 25, maxY: 30 },
    defaultColor: '#64748b',
    defaultSecondaryColor: '#38bdf8',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Barrier segments (3 blocks creating 2 slits)
      ctx.fillStyle = color;
      ctx.fillRect(-2, -26, 4, 18); // top
      ctx.fillRect(-2, -4, 4, 8);   // center divider
      ctx.fillRect(-2, 8, 4, 18);   // bottom

      // Radiating wavefront arcs from slits
      [-6, 6].forEach(slitY => {
        [8, 16].forEach(r => {
          ctx.beginPath();
          ctx.arc(2, slitY, r, -Math.PI / 3, Math.PI / 3);
          ctx.strokeStyle = secondaryColor; ctx.lineWidth = 1.2; ctx.stroke();
        });
      });
      ctx.restore();
    }
  },

  // 14. POLARIZER
  {
    name: 'polarizer',
    aliases: ['polaroid_filter', 'transmission_axis'],
    description: 'Linear polarizing optical filter plate with parallel transmission grid axis.',
    defaultBounds: { minX: -25, minY: -30, maxX: 25, maxY: 30 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#94a3b8',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Circular rim holder
      ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.6)'; ctx.fill();
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 2.5; ctx.stroke();

      // Polarizing transmission lines
      ctx.strokeStyle = color; ctx.lineWidth = 1.5;
      for (let x = -16; x <= 16; x += 6) {
        const halfH = Math.sqrt(Math.max(0, 20 * 20 - x * x));
        ctx.beginPath(); ctx.moveTo(x, -halfH); ctx.lineTo(x, halfH); ctx.stroke();
      }
      ctx.restore();
    }
  },

  // 15. FIBER_OPTIC
  {
    name: 'fiber_optic',
    aliases: ['light_pipe', 'total_internal_reflection', 'tir'],
    description: 'Curving dielectric optical fiber demonstrating total internal reflection along core.',
    defaultBounds: { minX: -35, minY: -25, maxX: 35, maxY: 25 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#ef4444',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Fiber core boundaries
      ctx.beginPath();
      ctx.moveTo(-32, -10); ctx.bezierCurveTo(-10, -20, 10, 0, 32, -10);
      ctx.moveTo(-32, 10); ctx.bezierCurveTo(-10, 0, 10, 20, 32, 10);
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();

      // Bouncing light ray (TIR)
      ctx.beginPath();
      ctx.moveTo(-30, 0);
      ctx.lineTo(-20, -12);
      ctx.lineTo(-4, 6);
      ctx.lineTo(12, -8);
      ctx.lineTo(26, 8);
      ctx.lineTo(32, 0);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
    }
  },

  // 16. INTERFEROMETER
  {
    name: 'interferometer',
    aliases: ['michelson_interferometer', 'fringe_detector'],
    description: 'Michelson optical interferometer layout with beam splitter, two orthogonal mirrors, and detector.',
    defaultBounds: { minX: -30, minY: -30, maxX: 30, maxY: 30 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#ef4444',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Beam splitter in center
      ctx.beginPath(); ctx.rect(-8, -8, 16, 16);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.2)'; ctx.fill();
      ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-8, 8); ctx.lineTo(8, -8); ctx.stroke();

      // Mirror 1 (top)
      ctx.beginPath(); ctx.moveTo(-12, -26); ctx.lineTo(12, -26);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.stroke();

      // Mirror 2 (right)
      ctx.beginPath(); ctx.moveTo(26, -12); ctx.lineTo(26, 12);
      ctx.stroke();

      // Detector (bottom)
      ctx.beginPath(); ctx.rect(-8, 22, 16, 6);
      ctx.fillStyle = '#64748b'; ctx.fill();

      // Laser paths
      ctx.beginPath();
      ctx.moveTo(-28, 0); ctx.lineTo(0, 0); // from source
      ctx.moveTo(0, 0); ctx.lineTo(0, -26); // to top mirror
      ctx.moveTo(0, 0); ctx.lineTo(26, 0);  // to right mirror
      ctx.moveTo(0, 0); ctx.lineTo(0, 22);  // to detector
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.restore();
    }
  }
];
