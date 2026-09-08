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

export const CHEMISTRY_ASSET_MODELS: AssetModelDefinition[] = [
  // 1. ERLENMEYER_FLASK
  {
    name: 'erlenmeyer_flask',
    aliases: ['conical_flask', 'titration_flask'],
    description: 'Conical Erlenmeyer laboratory glass flask with narrow neck and colored solution.',
    defaultBounds: { minX: -25, minY: -30, maxX: 25, maxY: 30 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#10b981',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Glass outline
      ctx.beginPath();
      ctx.moveTo(-6, -24);
      ctx.lineTo(-6, -12);
      ctx.lineTo(-20, 24);
      ctx.lineTo(20, 24);
      ctx.lineTo(6, -12);
      ctx.lineTo(6, -24);
      ctx.closePath();
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();

      // Liquid fill
      ctx.beginPath();
      ctx.moveTo(-16, 12);
      ctx.lineTo(-20, 24);
      ctx.lineTo(20, 24);
      ctx.lineTo(16, 12);
      ctx.closePath();
      ctx.fillStyle = 'rgba(16, 185, 129, 0.4)'; ctx.fill();
      ctx.restore();
    }
  },

  // 2. TEST_TUBE
  {
    name: 'test_tube',
    aliases: ['reaction_tube', 'boiling_tube'],
    description: 'Glass test tube with rounded hemispherical bottom and liquid meniscus.',
    defaultBounds: { minX: -15, minY: -30, maxX: 15, maxY: 30 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#ec4899',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Cylindrical tube with hemispherical bottom
      ctx.beginPath();
      ctx.moveTo(-7, -24);
      ctx.lineTo(-7, 18);
      ctx.arc(0, 18, 7, Math.PI, 0, true);
      ctx.lineTo(7, -24);
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();

      // Liquid solution
      ctx.beginPath();
      ctx.moveTo(-6, 2);
      ctx.lineTo(-6, 18);
      ctx.arc(0, 18, 6, Math.PI, 0, true);
      ctx.lineTo(6, 2);
      ctx.closePath();
      ctx.fillStyle = 'rgba(236, 72, 153, 0.45)'; ctx.fill();
      ctx.restore();
    }
  },

  // 3. BURETTE
  {
    name: 'burette',
    aliases: ['titration_burette', 'volumetric_tube'],
    description: 'Graduated titration burette column with stopcock valve and dispensing tip.',
    defaultBounds: { minX: -15, minY: -35, maxX: 15, maxY: 35 },
    defaultColor: '#cbd5e1',
    defaultSecondaryColor: '#38bdf8',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Column body
      ctx.beginPath();
      ctx.moveTo(-5, -30); ctx.lineTo(-5, 14);
      ctx.lineTo(-2, 22); ctx.lineTo(-2, 28);
      ctx.moveTo(5, -30); ctx.lineTo(5, 14);
      ctx.lineTo(2, 22); ctx.lineTo(2, 28);
      ctx.strokeStyle = color; ctx.lineWidth = 1.8; ctx.stroke();

      // Stopcock valve crossbar
      ctx.beginPath(); ctx.rect(-8, 16, 16, 4);
      ctx.fillStyle = '#ef4444'; ctx.fill();

      // Liquid droplet dispensing
      ctx.beginPath(); ctx.arc(0, 32, 2, 0, Math.PI * 2);
      ctx.fillStyle = secondaryColor; ctx.fill();
      ctx.restore();
    }
  },

  // 4. PIPETTE
  {
    name: 'pipette',
    aliases: ['dropper', 'volumetric_pipette'],
    description: 'Suction laboratory transfer pipette with flexible rubber bulb head.',
    defaultBounds: { minX: -15, minY: -35, maxX: 15, maxY: 35 },
    defaultColor: '#cbd5e1',
    defaultSecondaryColor: '#f43f5e',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Rubber suction bulb
      ctx.beginPath(); ctx.arc(0, -22, 9, 0, Math.PI * 2);
      ctx.fillStyle = secondaryColor; ctx.fill();

      // Glass stem narrowing to tip
      ctx.beginPath();
      ctx.moveTo(-4, -13); ctx.lineTo(-4, 16); ctx.lineTo(-1, 28);
      ctx.moveTo(4, -13); ctx.lineTo(4, 16); ctx.lineTo(1, 28);
      ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.restore();
    }
  },

  // 5. REAGENT_BOTTLE
  {
    name: 'reagent_bottle',
    aliases: ['chemical_jar', 'media_bottle'],
    description: 'Glass chemical storage bottle with ground stopper cap and label panel.',
    defaultBounds: { minX: -20, minY: -30, maxX: 20, maxY: 30 },
    defaultColor: '#d97706',
    defaultSecondaryColor: '#f8fafc',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Glass stopper
      ctx.beginPath(); ctx.rect(-5, -26, 10, 8);
      ctx.fillStyle = '#92400e'; ctx.fill();

      // Bottle shoulders & body
      ctx.beginPath();
      ctx.moveTo(-6, -18); ctx.lineTo(-16, -8); ctx.lineTo(-16, 24);
      ctx.lineTo(16, 24); ctx.lineTo(16, -8); ctx.lineTo(6, -18);
      ctx.closePath();
      ctx.fillStyle = 'rgba(217, 119, 6, 0.4)'; ctx.fill();
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();

      // Label paper
      ctx.beginPath(); ctx.rect(-10, 0, 20, 14);
      ctx.fillStyle = secondaryColor; ctx.fill();
      ctx.restore();
    }
  },

  // 6. WATER_MOLECULE
  {
    name: 'water_molecule',
    aliases: ['h2o_molecule', 'dihydrogen_monoxide'],
    description: 'Bent H2O molecule showing oxygen atom bonded to two hydrogens at 104.5 degrees.',
    defaultBounds: { minX: -30, minY: -25, maxX: 30, maxY: 25 },
    defaultColor: '#ef4444',
    defaultSecondaryColor: '#f8fafc',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Covalent bonds
      ctx.beginPath();
      ctx.moveTo(0, -6); ctx.lineTo(-18, 14);
      ctx.moveTo(0, -6); ctx.lineTo(18, 14);
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 3; ctx.stroke();

      // Central oxygen sphere
      ctx.beginPath(); ctx.arc(0, -6, 12, 0, Math.PI * 2);
      ctx.fillStyle = color; ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1; ctx.stroke();

      // Two hydrogen spheres
      [[-18, 14], [18, 14]].forEach(([x, y]) => {
        ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2);
        ctx.fillStyle = secondaryColor; ctx.fill();
        ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1; ctx.stroke();
      });
      ctx.restore();
    }
  },

  // 7. BENZENE_RING
  {
    name: 'benzene_ring',
    aliases: ['aromatic_ring', 'c6h6_ring'],
    description: 'Hexagonal Kekule aromatic benzene ring with alternating conjugated double bonds.',
    defaultBounds: { minX: -25, minY: -28, maxX: 25, maxY: 28 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#fbbf24',
    draw: (ctx, options) => {
      const { color } = options;
      ctx.save();
      const r = 22;
      // Outer hexagon
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();

      // Inner aromatic resonance circle
      ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2);
      ctx.strokeStyle = color; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.restore();
    }
  },

  // 8. GAUZE_STAND
  {
    name: 'gauze_stand',
    aliases: ['tripod_gauze', 'ceramic_gauze'],
    description: 'Ceramic wire gauze mesh supported on a three-legged laboratory iron tripod.',
    defaultBounds: { minX: -25, minY: -25, maxX: 25, maxY: 25 },
    defaultColor: '#94a3b8',
    defaultSecondaryColor: '#475569',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Tripod legs
      ctx.beginPath();
      ctx.moveTo(-18, -2); ctx.lineTo(-24, 24);
      ctx.moveTo(0, -2); ctx.lineTo(0, 24);
      ctx.moveTo(18, -2); ctx.lineTo(24, 24);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 2.5; ctx.stroke();

      // Tripod ring & wire gauze plate
      ctx.beginPath(); ctx.rect(-22, -8, 44, 6);
      ctx.fillStyle = color; ctx.fill();
      ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1; ctx.stroke();

      // White ceramic center pad
      ctx.beginPath(); ctx.rect(-10, -8, 20, 6);
      ctx.fillStyle = '#ffffff'; ctx.fill();
      ctx.restore();
    }
  },

  // 9. PETRI_DISH
  {
    name: 'petri_dish',
    aliases: ['culture_plate', 'agar_dish'],
    description: 'Shallow circular transparent agar culture plate with bacterial colony dots.',
    defaultBounds: { minX: -28, minY: -18, maxX: 28, maxY: 18 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#22c55e',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Dish rim ellipse
      ctx.beginPath(); ctx.ellipse(0, 0, 26, 14, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.15)'; ctx.fill();
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();

      // Culture colony dots
      const colonies = [[-8, -3], [5, 4], [-2, 2], [10, -4]];
      colonies.forEach(([x, y]) => {
        ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fillStyle = secondaryColor; ctx.fill();
      });
      ctx.restore();
    }
  },

  // 10. MICROSCOPE
  {
    name: 'microscope',
    aliases: ['optical_microscope', 'lab_microscope'],
    description: 'Laboratory optical compound microscope with eyepiece tube, nosepiece, and stage.',
    defaultBounds: { minX: -25, minY: -30, maxX: 25, maxY: 30 },
    defaultColor: '#cbd5e1',
    defaultSecondaryColor: '#38bdf8',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Base foot
      ctx.beginPath(); ctx.rect(-18, 22, 36, 6);
      ctx.fillStyle = '#334155'; ctx.fill();

      // Arm pillar
      ctx.beginPath();
      ctx.moveTo(8, 22); ctx.lineTo(14, 0); ctx.lineTo(4, -14);
      ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.stroke();

      // Eyepiece angled tube
      ctx.save();
      ctx.translate(-4, -14);
      ctx.rotate(-0.4);
      ctx.beginPath(); ctx.rect(-4, -14, 8, 24);
      ctx.fillStyle = secondaryColor; ctx.fill();
      ctx.restore();

      // Stage plate
      ctx.beginPath(); ctx.rect(-14, 6, 22, 4);
      ctx.fillStyle = '#64748b'; ctx.fill();
      ctx.restore();
    }
  },

  // 11. SPECTROMETER
  {
    name: 'spectrometer',
    aliases: ['spectrophotometer', 'optical_spectrometer'],
    description: 'Spectrophotometer instrument housing with cuvette slot and spectral readout.',
    defaultBounds: { minX: -30, minY: -20, maxX: 30, maxY: 20 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#fbbf24',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Main chassis
      ctx.beginPath(); ctx.rect(-26, -14, 52, 28);
      ctx.fillStyle = '#1e293b'; ctx.fill();
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();

      // Cuvette chamber lid
      ctx.beginPath(); ctx.rect(-18, -10, 14, 18);
      ctx.fillStyle = '#334155'; ctx.fill();

      // Digital display screen
      ctx.beginPath(); ctx.rect(4, -8, 18, 12);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.2)'; ctx.fill();
      ctx.strokeStyle = color; ctx.lineWidth = 1; ctx.stroke();
      ctx.restore();
    }
  },

  // 12. DISTILLATION_FLASK
  {
    name: 'distillation_flask',
    aliases: ['fractionating_flask', 'still_pot'],
    description: 'Round-bottom distillation boiling flask with lateral condenser sidearm neck.',
    defaultBounds: { minX: -25, minY: -30, maxX: 25, maxY: 30 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#f97316',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Spherical bulb
      ctx.beginPath(); ctx.arc(0, 10, 16, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(249, 115, 22, 0.25)'; ctx.fill();
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();

      // Vertical neck
      ctx.beginPath();
      ctx.moveTo(-5, -6); ctx.lineTo(-5, -24);
      ctx.moveTo(5, -6); ctx.lineTo(5, -24);
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();

      // Angled sidearm tube
      ctx.beginPath();
      ctx.moveTo(5, -16); ctx.lineTo(24, -4);
      ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.restore();
    }
  },

  // 13. GRADUATED_CYLINDER
  {
    name: 'graduated_cylinder',
    aliases: ['measuring_cylinder', 'volume_cylinder'],
    description: 'Tall cylindrical glass measuring cylinder with volume calibration tick marks.',
    defaultBounds: { minX: -16, minY: -35, maxX: 16, maxY: 35 },
    defaultColor: '#cbd5e1',
    defaultSecondaryColor: '#38bdf8',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Base hexagonal foot
      ctx.beginPath(); ctx.rect(-14, 26, 28, 5);
      ctx.fillStyle = '#64748b'; ctx.fill();

      // Tall cylinder body
      ctx.beginPath();
      ctx.moveTo(-8, -28); ctx.lineTo(-8, 26);
      ctx.moveTo(8, -28); ctx.lineTo(8, 26);
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();

      // Fluid fill inside
      ctx.beginPath(); ctx.rect(-6, 2, 12, 24);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.35)'; ctx.fill();

      // Graduated volume ticks
      for (let y = -20; y <= 16; y += 6) {
        ctx.beginPath(); ctx.moveTo(2, y); ctx.lineTo(7, y);
        ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.2; ctx.stroke();
      }
      ctx.restore();
    }
  },

  // 14. BUNSEN_BURNER
  {
    name: 'bunsen_burner',
    aliases: ['lab_burner', 'gas_burner'],
    description: 'Laboratory gas burner with heavy base, air collar, and vertical mixing chimney barrel.',
    defaultBounds: { minX: -20, minY: -30, maxX: 20, maxY: 30 },
    defaultColor: '#94a3b8',
    defaultSecondaryColor: '#38bdf8',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Cast iron base
      ctx.beginPath(); ctx.rect(-16, 20, 32, 6);
      ctx.fillStyle = '#334155'; ctx.fill();

      // Air collar
      ctx.beginPath(); ctx.rect(-8, 12, 16, 8);
      ctx.fillStyle = '#64748b'; ctx.fill();

      // Vertical barrel chimney
      ctx.beginPath(); ctx.rect(-5, -16, 10, 28);
      ctx.fillStyle = color; ctx.fill();
      ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1.5; ctx.stroke();

      // Blue pilot flame
      ctx.beginPath();
      ctx.moveTo(-4, -16);
      ctx.bezierCurveTo(-6, -24, 0, -30, 0, -30);
      ctx.bezierCurveTo(0, -30, 6, -24, 4, -16);
      ctx.fillStyle = secondaryColor; ctx.fill();
      ctx.restore();
    }
  }
];
