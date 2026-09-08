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

export const QUANTUM_ASSET_MODELS: AssetModelDefinition[] = [
  // 1. BOHR_ATOM
  {
    name: 'bohr_atom',
    aliases: ['bohr_model', 'atomic_orbitals', 'rutherford_atom'],
    description: 'Bohr planetary atomic model with nucleus and concentric quantized electron shells.',
    defaultBounds: { minX: -32, minY: -32, maxX: 32, maxY: 32 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#ef4444',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Quantized circular orbital orbits
      [14, 24, 30].forEach((r, idx) => {
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)'; ctx.lineWidth = 1.2;
        ctx.setLineDash([3, 3]);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      // Dense positive nucleus (protons/neutrons)
      ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fillStyle = secondaryColor; ctx.fill();

      // Electron particle orbiting on n=2 shell
      const ex = Math.cos(1.2) * 24;
      const ey = Math.sin(1.2) * 24;
      ctx.beginPath(); ctx.arc(ex, ey, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = color; ctx.fill();
      ctx.restore();
    }
  },

  // 2. WAVE_PACKET
  {
    name: 'wave_packet',
    aliases: ['gaussian_packet', 'de_broglie_packet'],
    description: 'Localized quantum matter wave packet bounded inside a Gaussian probability envelope.',
    defaultBounds: { minX: -40, minY: -25, maxX: 40, maxY: 25 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#ec4899',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Gaussian envelope
      ctx.beginPath();
      for (let x = -36; x <= 36; x += 2) {
        const env = Math.exp(-Math.pow(x / 14, 2)) * 18;
        if (x === -36) ctx.moveTo(x, -env); else ctx.lineTo(x, -env);
      }
      ctx.strokeStyle = 'rgba(236, 72, 153, 0.4)'; ctx.lineWidth = 1; ctx.setLineDash([2, 2]); ctx.stroke();
      ctx.beginPath();
      for (let x = -36; x <= 36; x += 2) {
        const env = Math.exp(-Math.pow(x / 14, 2)) * 18;
        if (x === -36) ctx.moveTo(x, env); else ctx.lineTo(x, env);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Oscillating packet wave inside
      ctx.beginPath();
      for (let x = -36; x <= 36; x += 1) {
        const env = Math.exp(-Math.pow(x / 14, 2));
        const y = Math.cos(x * 0.45) * env * 18;
        if (x === -36) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = color; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.restore();
    }
  },

  // 3. DOUBLE_SLIT_DETECTOR
  {
    name: 'double_slit_detector',
    aliases: ['which_way_detector', 'wavefunction_collapse'],
    description: 'Double-slit aperture with quantum observer sensor collapsing interference into particle hits.',
    defaultBounds: { minX: -30, minY: -25, maxX: 30, maxY: 25 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#fbbf24',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Double slit barrier
      ctx.fillStyle = '#64748b';
      ctx.fillRect(-12, -22, 4, 12);
      ctx.fillRect(-12, -6, 4, 12);
      ctx.fillRect(-12, 10, 4, 12);

      // Quantum detector sensor at upper slit
      ctx.beginPath(); ctx.arc(-10, -10, 5, 0, Math.PI * 2);
      ctx.fillStyle = secondaryColor; ctx.fill();

      // Screen target right
      ctx.beginPath(); ctx.moveTo(22, -22); ctx.lineTo(22, 22);
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2; ctx.stroke();

      // Individual particle impact dots
      [-10, 6].forEach(y => {
        ctx.beginPath(); ctx.arc(22, y, 3, 0, Math.PI * 2);
        ctx.fillStyle = color; ctx.fill();
      });
      ctx.restore();
    }
  },

  // 4. PHOTON_PACKET
  {
    name: 'photon_packet',
    aliases: ['light_quantum', 'gamma_ray'],
    description: 'Oscillating transverse electromagnetic photon packet wave with direction arrow.',
    defaultBounds: { minX: -35, minY: -20, maxX: 35, maxY: 20 },
    defaultColor: '#fbbf24',
    defaultSecondaryColor: '#ef4444',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Modulated sinusoidal wave packet
      ctx.beginPath();
      for (let x = -28; x <= 22; x += 1) {
        const env = Math.sin(((x + 28) / 50) * Math.PI);
        const y = Math.sin(x * 0.5) * env * 14;
        if (x === -28) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();

      // Direction arrow at front
      ctx.beginPath();
      ctx.moveTo(22, 0); ctx.lineTo(32, 0);
      ctx.lineTo(26, -4); ctx.moveTo(32, 0); ctx.lineTo(26, 4);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
    }
  },

  // 5. POTENTIAL_BARRIER
  {
    name: 'potential_barrier',
    aliases: ['quantum_tunneling', 'tunnel_barrier'],
    description: 'Finite potential energy barrier step with quantum wave tunneling exponentially through.',
    defaultBounds: { minX: -35, minY: -25, maxX: 35, maxY: 25 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#64748b',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Rectangular potential energy barrier V0
      ctx.beginPath(); ctx.rect(-8, -18, 16, 36);
      ctx.fillStyle = 'rgba(100, 116, 139, 0.4)'; ctx.fill();
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 1.5; ctx.stroke();

      // Incident harmonic wave (left)
      ctx.beginPath();
      for (let x = -32; x <= -8; x += 1) {
        const y = Math.sin(x * 0.6) * 12;
        if (x === -32) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      // Tunneling decaying exponential (inside barrier)
      for (let x = -8; x <= 8; x += 1) {
        const y = Math.sin(-8 * 0.6) * 12 * Math.exp(-(x + 8) * 0.12);
        ctx.lineTo(x, y);
      }
      // Transmitted wave (right, reduced amplitude)
      for (let x = 8; x <= 32; x += 1) {
        const y = Math.sin(x * 0.6) * 4;
        ctx.lineTo(x, y);
      }
      ctx.strokeStyle = color; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.restore();
    }
  },

  // 6. BLOCH_SPHERE
  {
    name: 'bloch_sphere',
    aliases: ['qubit_sphere', 'quantum_state_vector'],
    description: 'Bloch sphere geometry representing single-qubit quantum state vector superposition.',
    defaultBounds: { minX: -30, minY: -30, maxX: 30, maxY: 30 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#ec4899',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Sphere boundary
      ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)'; ctx.lineWidth = 1.5; ctx.stroke();

      // Equatorial dashed ellipse
      ctx.beginPath(); ctx.ellipse(0, 0, 24, 8, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)'; ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.stroke();
      ctx.setLineDash([]);

      // Z axis (vertical through poles |0> and |1>)
      ctx.beginPath(); ctx.moveTo(0, -28); ctx.lineTo(0, 28);
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.5; ctx.stroke();

      // State vector |psi>
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(14, -14);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.beginPath(); ctx.arc(14, -14, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = secondaryColor; ctx.fill();
      ctx.restore();
    }
  },

  // 7. STERN_GERLACH
  {
    name: 'stern_gerlach',
    aliases: ['spin_quantization', 'magnetic_splitting'],
    description: 'Stern-Gerlach apparatus with shaped magnetic poles deflecting atoms by discrete spin.',
    defaultBounds: { minX: -30, minY: -25, maxX: 30, maxY: 25 },
    defaultColor: '#ef4444',
    defaultSecondaryColor: '#38bdf8',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Top knife-edge pole (North)
      ctx.beginPath();
      ctx.moveTo(-14, -20); ctx.lineTo(14, -20); ctx.lineTo(0, -8); ctx.closePath();
      ctx.fillStyle = color; ctx.fill();

      // Bottom concave pole (South)
      ctx.beginPath();
      ctx.moveTo(-14, 20); ctx.lineTo(14, 20); ctx.lineTo(14, 12);
      ctx.quadraticCurveTo(0, 6, -14, 12); ctx.closePath();
      ctx.fillStyle = '#3b82f6'; ctx.fill();

      // Deflected split atom beams (spin-up and spin-down)
      ctx.beginPath();
      ctx.moveTo(-26, 0); ctx.lineTo(-4, 0);
      ctx.moveTo(-4, 0); ctx.lineTo(24, -12); // spin up
      ctx.moveTo(-4, 0); ctx.lineTo(24, 12);  // spin down
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.restore();
    }
  },

  // 8. ALPHA_DECAY
  {
    name: 'alpha_decay',
    aliases: ['nuclear_decay', 'alpha_particle'],
    description: 'Heavy radioactive parent nucleus undergoing alpha decay, ejecting a helium-4 nucleus.',
    defaultBounds: { minX: -30, minY: -25, maxX: 35, maxY: 25 },
    defaultColor: '#f59e0b',
    defaultSecondaryColor: '#ef4444',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Daughter nucleus (large cluster)
      ctx.beginPath(); ctx.arc(-10, 0, 14, 0, Math.PI * 2);
      ctx.fillStyle = color; ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1; ctx.stroke();

      // Ejected alpha particle (He-4 cluster)
      ctx.beginPath(); ctx.arc(22, -6, 6, 0, Math.PI * 2);
      ctx.fillStyle = secondaryColor; ctx.fill();

      // Trajectory escape dashed line
      ctx.beginPath(); ctx.moveTo(4, -2); ctx.lineTo(16, -5);
      ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1.5; ctx.setLineDash([2, 2]); ctx.stroke();
      ctx.restore();
    }
  },

  // 9. FEYNMAN_VERTEX
  {
    name: 'feynman_vertex',
    aliases: ['qed_vertex', 'feynman_diagram'],
    description: 'Quantum electrodynamics QED interaction vertex with electron lines and virtual wavy photon.',
    defaultBounds: { minX: -30, minY: -25, maxX: 30, maxY: 25 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#fbbf24',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Electron line in
      ctx.beginPath(); ctx.moveTo(-24, 18); ctx.lineTo(0, 0);
      ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();

      // Electron line out
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-24, -18);
      ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();

      // Wavy photon line right
      ctx.beginPath();
      for (let x = 0; x <= 26; x += 1) {
        const y = Math.sin(x * 0.8) * 4;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 2; ctx.stroke();

      // Interaction vertex point
      ctx.beginPath(); ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff'; ctx.fill();
      ctx.restore();
    }
  },

  // 10. QUANTUM_OSCILLATOR
  {
    name: 'quantum_oscillator',
    aliases: ['harmonic_well', 'sho_levels'],
    description: 'Parabolic harmonic oscillator potential well with equi-spaced discrete energy tiers.',
    defaultBounds: { minX: -30, minY: -30, maxX: 30, maxY: 25 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#10b981',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Parabolic potential well V(x) = 1/2 k x^2
      ctx.beginPath();
      ctx.moveTo(-26, -24);
      ctx.quadraticCurveTo(0, 24, 26, -24);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.6)'; ctx.lineWidth = 2; ctx.stroke();

      // Discrete energy levels
      const levels = [
        { y: 14, w: 10 },
        { y: 4, w: 16 },
        { y: -6, w: 22 },
        { y: -16, w: 25 }
      ];
      levels.forEach(lvl => {
        ctx.beginPath();
        ctx.moveTo(-lvl.w, lvl.y); ctx.lineTo(lvl.w, lvl.y);
        ctx.strokeStyle = secondaryColor; ctx.lineWidth = 2; ctx.stroke();
      });
      ctx.restore();
    }
  },

  // 11. CLOUD_CHAMBER
  {
    name: 'cloud_chamber',
    aliases: ['wilson_chamber', 'particle_tracks'],
    description: 'Subatomic particle ionization condensation tracks curling under perpendicular magnetic field.',
    defaultBounds: { minX: -25, minY: -25, maxX: 25, maxY: 25 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#ffffff',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Chamber circular window
      ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.fillStyle = '#0f172a'; ctx.fill();
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();

      // Curving spiral particle tracks
      ctx.beginPath();
      ctx.arc(4, 0, 12, 0.4, Math.PI * 1.6);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 1.5; ctx.stroke();

      ctx.beginPath();
      ctx.arc(-6, -2, 7, -1, Math.PI);
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.restore();
    }
  },

  // 12. MASS_SPECTROMETER
  {
    name: 'mass_spectrometer',
    aliases: ['isotope_separator', 'lorentz_deflector'],
    description: 'Magnetic sector analyzer separating charged isotopes into circular arcs by mass-to-charge ratio.',
    defaultBounds: { minX: -30, minY: -25, maxX: 30, maxY: 25 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#f97316',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Ion source collimator
      ctx.beginPath(); ctx.rect(-26, 8, 12, 12);
      ctx.fillStyle = '#475569'; ctx.fill();

      // Magnetic deflection arc chamber
      ctx.beginPath();
      ctx.arc(-14, 0, 22, Math.PI * 0.5, 0, true);
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();

      // Lighter isotope track (smaller radius)
      ctx.beginPath();
      ctx.arc(-14, 0, 16, Math.PI * 0.5, 0, true);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.restore();
    }
  },

  // 13. ELECTRON_SPIN
  {
    name: 'electron_spin',
    aliases: ['spin_half', 'intrinsic_angular_momentum'],
    description: 'Fermion electron sphere rotating around spin vector S with intrinsic magnetic dipole moment.',
    defaultBounds: { minX: -25, minY: -30, maxX: 25, maxY: 30 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#fbbf24',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Electron sphere
      ctx.beginPath(); ctx.arc(0, 4, 14, 0, Math.PI * 2);
      ctx.fillStyle = color; ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1; ctx.stroke();

      // Spin rotation equatorial arrow
      ctx.beginPath(); ctx.arc(0, 4, 18, 0.2, Math.PI * 0.9);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 2; ctx.stroke();

      // Spin axis vector S pointing up
      ctx.beginPath(); ctx.moveTo(0, 18); ctx.lineTo(0, -24);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-4, -18); ctx.lineTo(0, -26); ctx.lineTo(4, -18);
      ctx.fillStyle = '#ffffff'; ctx.fill();
      ctx.restore();
    }
  },

  // 14. ENERGY_LEVELS
  {
    name: 'energy_levels',
    aliases: ['quantum_ladder', 'state_transitions'],
    description: 'Quantized energy eigenstate ladder with upward absorption or downward photon emission arrow.',
    defaultBounds: { minX: -25, minY: -30, maxX: 25, maxY: 30 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#ef4444',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Energy levels E1, E2, E3, E4
      const levels = [22, 6, -8, -20];
      levels.forEach(y => {
        ctx.beginPath(); ctx.moveTo(-20, y); ctx.lineTo(20, y);
        ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
      });

      // Quantum jump arrow from E1 to E3
      ctx.beginPath(); ctx.moveTo(6, 22); ctx.lineTo(6, -8);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(3, -2); ctx.lineTo(6, -9); ctx.lineTo(9, -2);
      ctx.fillStyle = secondaryColor; ctx.fill();
      ctx.restore();
    }
  }
];
