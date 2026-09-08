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

export const SPACE_ASSET_MODELS: AssetModelDefinition[] = [
  // 1. SUN_STAR
  {
    name: 'sun_star',
    aliases: ['star_core', 'solar_sphere'],
    description: 'Blazing stellar sun with glowing photosphere core and radial coronal flare rays.',
    defaultBounds: { minX: -35, minY: -35, maxX: 35, maxY: 35 },
    defaultColor: '#f59e0b',
    defaultSecondaryColor: '#fef08a',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Corona rays
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        const len = i % 2 === 0 ? 30 : 24;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 16, Math.sin(a) * 16);
        ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
        ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
      }

      // Core photosphere
      ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.fillStyle = color; ctx.fill();
      // Inner hot core
      ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fillStyle = secondaryColor; ctx.fill();
      ctx.restore();
    }
  },

  // 2. ROCKY_PLANET
  {
    name: 'rocky_planet',
    aliases: ['terrestrial_planet', 'earth_globe'],
    description: 'Terrestrial rocky planet with continent landmasses and atmospheric limb glow.',
    defaultBounds: { minX: -25, minY: -25, maxX: 25, maxY: 25 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#10b981',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Ocean planet disk
      ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.fillStyle = color; ctx.fill();

      // Continents
      ctx.beginPath();
      ctx.arc(-5, -4, 9, 0.4, Math.PI * 1.5);
      ctx.fillStyle = secondaryColor; ctx.fill();
      ctx.beginPath();
      ctx.arc(8, 8, 6, 0, Math.PI * 2);
      ctx.fillStyle = secondaryColor; ctx.fill();

      // Atmosphere rim
      ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.restore();
    }
  },

  // 3. GAS_GIANT
  {
    name: 'gas_giant',
    aliases: ['saturn_planet', 'ringed_planet'],
    description: 'Banded giant gas planet encircled by an elliptical planetary ring system.',
    defaultBounds: { minX: -38, minY: -25, maxX: 38, maxY: 25 },
    defaultColor: '#fbbf24',
    defaultSecondaryColor: '#f97316',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Back ring arc
      ctx.save();
      ctx.beginPath(); ctx.ellipse(0, 0, 36, 10, -0.3, Math.PI, 0);
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.6)'; ctx.lineWidth = 3; ctx.stroke();
      ctx.restore();

      // Planet sphere
      ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.fillStyle = color; ctx.fill();

      // Cloud bands
      ctx.beginPath(); ctx.rect(-15, -4, 30, 4);
      ctx.fillStyle = secondaryColor; ctx.fill();
      ctx.beginPath(); ctx.rect(-14, 4, 28, 3);
      ctx.fillStyle = secondaryColor; ctx.fill();

      // Front ring arc
      ctx.beginPath(); ctx.ellipse(0, 0, 36, 10, -0.3, 0, Math.PI);
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.9)'; ctx.lineWidth = 3.5; ctx.stroke();
      ctx.restore();
    }
  },

  // 4. MOON_CRATER
  {
    name: 'moon_crater',
    aliases: ['lunar_crescent', 'cratered_moon'],
    description: 'Crescent moon surface peppered with circular meteorite impact craters.',
    defaultBounds: { minX: -25, minY: -25, maxX: 25, maxY: 25 },
    defaultColor: '#e2e8f0',
    defaultSecondaryColor: '#94a3b8',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Full moon body
      ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.fillStyle = color; ctx.fill();

      // Craters with rim shadows
      const craters = [
        { x: -6, y: -6, r: 4.5 },
        { x: 5, y: 7, r: 3.5 },
        { x: 8, y: -8, r: 2.5 },
        { x: -4, y: 8, r: 3 }
      ];
      craters.forEach(c => {
        ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.fillStyle = secondaryColor; ctx.fill();
        ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1; ctx.stroke();
      });
      ctx.restore();
    }
  },

  // 5. ORBIT_ELLIPSE
  {
    name: 'orbit_ellipse',
    aliases: ['kepler_orbit', 'planetary_orbit'],
    description: 'Keplerian elliptical orbit with primary focal star and orbiting planet.',
    defaultBounds: { minX: -40, minY: -25, maxX: 40, maxY: 25 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#fbbf24',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Elliptical trajectory
      ctx.beginPath(); ctx.ellipse(4, 0, 32, 18, 0, 0, Math.PI * 2);
      ctx.strokeStyle = color; ctx.lineWidth = 1.8; ctx.setLineDash([4, 3]); ctx.stroke();
      ctx.setLineDash([]);

      // Focus 1: Star at (-12, 0)
      ctx.beginPath(); ctx.arc(-12, 0, 7, 0, Math.PI * 2);
      ctx.fillStyle = secondaryColor; ctx.fill();

      // Orbiting planet at right vertex
      ctx.beginPath(); ctx.arc(36, 0, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#38bdf8'; ctx.fill();
      ctx.restore();
    }
  },

  // 6. SATELLITE_DISH
  {
    name: 'satellite_dish',
    aliases: ['parabolic_antenna', 'deep_space_dish'],
    description: 'Parabolic communications reflector dish focused toward satellite signals.',
    defaultBounds: { minX: -25, minY: -30, maxX: 25, maxY: 30 },
    defaultColor: '#94a3b8',
    defaultSecondaryColor: '#38bdf8',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Tripod base
      ctx.beginPath();
      ctx.moveTo(-16, 24); ctx.lineTo(0, 10); ctx.lineTo(16, 24);
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 2.5; ctx.stroke();

      // Parabolic bowl angled upward
      ctx.beginPath();
      ctx.ellipse(0, 2, 22, 10, -0.4, Math.PI * 0.1, Math.PI * 1.1);
      ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.stroke();

      // Feed horn receiver sub-reflector
      ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(-8, -14);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.beginPath(); ctx.arc(-8, -14, 3, 0, Math.PI * 2);
      ctx.fillStyle = secondaryColor; ctx.fill();
      ctx.restore();
    }
  },

  // 7. SPACE_TELESCOPE
  {
    name: 'space_telescope',
    aliases: ['orbital_observatory', 'jwst_hubble'],
    description: 'Orbital space observatory tube with wide solar array wings and sunshield.',
    defaultBounds: { minX: -40, minY: -25, maxX: 40, maxY: 25 },
    defaultColor: '#cbd5e1',
    defaultSecondaryColor: '#38bdf8',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Central telescope barrel
      ctx.beginPath(); ctx.rect(-10, -8, 20, 16);
      ctx.fillStyle = color; ctx.fill();
      ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.5; ctx.stroke();

      // Aperture cover
      ctx.beginPath(); ctx.arc(10, 0, 8, -Math.PI / 2, Math.PI / 2);
      ctx.fillStyle = '#0f172a'; ctx.fill();

      // Solar panel wings (left and right)
      [[-36, -6, 24, 12], [12, -6, 24, 12]].forEach(([x, y, w, h]) => {
        ctx.beginPath(); ctx.rect(x, y, w, h);
        ctx.fillStyle = 'rgba(56, 189, 248, 0.35)'; ctx.fill();
        ctx.strokeStyle = secondaryColor; ctx.lineWidth = 1.5; ctx.stroke();
        // Solar grid line
        ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
      });
      ctx.restore();
    }
  },

  // 8. LUNAR_LANDER
  {
    name: 'lunar_lander',
    aliases: ['apollo_lem', 'moon_lander'],
    description: 'Apollo lunar module descent stage with landing pads and ascent cabin.',
    defaultBounds: { minX: -30, minY: -30, maxX: 30, maxY: 25 },
    defaultColor: '#fbbf24',
    defaultSecondaryColor: '#94a3b8',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Descent gold foil octagonal body
      ctx.beginPath();
      ctx.rect(-14, -6, 28, 14);
      ctx.fillStyle = color; ctx.fill();
      ctx.strokeStyle = '#d97706'; ctx.lineWidth = 1.5; ctx.stroke();

      // Ascent upper cockpit
      ctx.beginPath(); ctx.arc(0, -12, 10, Math.PI, 0);
      ctx.fillStyle = secondaryColor; ctx.fill();

      // Four landing struts
      ctx.beginPath();
      ctx.moveTo(-12, 8); ctx.lineTo(-24, 22); // left
      ctx.moveTo(12, 8); ctx.lineTo(24, 22);   // right
      ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2; ctx.stroke();

      // Landing footpads
      ctx.beginPath();
      ctx.moveTo(-28, 22); ctx.lineTo(-20, 22);
      ctx.moveTo(20, 22); ctx.lineTo(28, 22);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
      ctx.restore();
    }
  },

  // 9. COMET
  {
    name: 'comet',
    aliases: ['dirty_snowball', 'comet_tail'],
    description: 'Streaking icy comet with luminous dust coma and sweeping glowing ion tail.',
    defaultBounds: { minX: -35, minY: -20, maxX: 35, maxY: 20 },
    defaultColor: '#38bdf8',
    defaultSecondaryColor: '#ffffff',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Sweeping ion tail
      ctx.beginPath();
      ctx.moveTo(12, -4);
      ctx.lineTo(-32, -14);
      ctx.lineTo(-24, 0);
      ctx.lineTo(-32, 14);
      ctx.lineTo(12, 4);
      ctx.closePath();
      ctx.fillStyle = 'rgba(56, 189, 248, 0.25)'; ctx.fill();

      // Nucleus coma glow
      ctx.beginPath(); ctx.arc(14, 0, 8, 0, Math.PI * 2);
      ctx.fillStyle = color; ctx.fill();

      // Dense ice nucleus
      ctx.beginPath(); ctx.arc(16, 0, 4, 0, Math.PI * 2);
      ctx.fillStyle = secondaryColor; ctx.fill();
      ctx.restore();
    }
  },

  // 10. BLACK_HOLE
  {
    name: 'black_hole',
    aliases: ['singularity', 'event_horizon', 'schwarzschild'],
    description: 'Relativistic Schwarzschild event horizon warped inside a glowing accretion disk.',
    defaultBounds: { minX: -35, minY: -25, maxX: 35, maxY: 25 },
    defaultColor: '#f97316',
    defaultSecondaryColor: '#000000',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Warped glowing accretion disk back
      ctx.beginPath(); ctx.ellipse(0, 0, 32, 12, -0.2, 0, Math.PI * 2);
      ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.stroke();

      // Event horizon shadow disk
      ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fillStyle = secondaryColor; ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1; ctx.stroke();

      // Photon ring inner edge
      ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.restore();
    }
  },

  // 11. SPACE_STATION
  {
    name: 'space_station',
    aliases: ['iss_module', 'orbital_habitat'],
    description: 'Modular space station featuring pressurized nodes and four flanking solar arrays.',
    defaultBounds: { minX: -38, minY: -25, maxX: 38, maxY: 25 },
    defaultColor: '#cbd5e1',
    defaultSecondaryColor: '#38bdf8',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Main central truss
      ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(34, 0);
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2.5; ctx.stroke();

      // Habitation modules
      ctx.beginPath(); ctx.rect(-6, -12, 12, 24);
      ctx.fillStyle = color; ctx.fill();
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 1.5; ctx.stroke();

      // Four solar panel wings
      [[-32, -14], [-32, 4], [22, -14], [22, 4]].forEach(([x, y]) => {
        ctx.beginPath(); ctx.rect(x, y, 10, 10);
        ctx.fillStyle = 'rgba(56, 189, 248, 0.4)'; ctx.fill();
        ctx.strokeStyle = secondaryColor; ctx.lineWidth = 1; ctx.stroke();
      });
      ctx.restore();
    }
  },

  // 12. RADIO_TELESCOPE
  {
    name: 'radio_telescope',
    aliases: ['dish_array', 'vla_antenna'],
    description: 'Steerable parabolic radio astronomy antenna on azimuth-elevation turntable mount.',
    defaultBounds: { minX: -28, minY: -30, maxX: 28, maxY: 30 },
    defaultColor: '#cbd5e1',
    defaultSecondaryColor: '#38bdf8',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Pedestal tower
      ctx.beginPath(); ctx.rect(-5, 8, 10, 18);
      ctx.fillStyle = '#475569'; ctx.fill();

      // Base footing
      ctx.beginPath(); ctx.moveTo(-15, 26); ctx.lineTo(15, 26);
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 3; ctx.stroke();

      // Deep parabolic collector
      ctx.beginPath();
      ctx.ellipse(0, 0, 24, 12, 0, Math.PI, 0);
      ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.stroke();

      // Focal tripod horn
      ctx.beginPath();
      ctx.moveTo(-16, 0); ctx.lineTo(0, -18); ctx.lineTo(16, 0);
      ctx.strokeStyle = secondaryColor; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -18, 3, 0, Math.PI * 2);
      ctx.fillStyle = secondaryColor; ctx.fill();
      ctx.restore();
    }
  },

  // 13. SOLAR_FLARE
  {
    name: 'solar_flare',
    aliases: ['coronal_mass_ejection', 'prominence_loop'],
    description: 'Magnetic coronal prominence loop erupting plasma from stellar limb.',
    defaultBounds: { minX: -30, minY: -30, maxX: 30, maxY: 25 },
    defaultColor: '#ef4444',
    defaultSecondaryColor: '#fbbf24',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Stellar surface arc at bottom
      ctx.beginPath(); ctx.arc(0, 30, 26, Math.PI, 0);
      ctx.fillStyle = secondaryColor; ctx.fill();

      // Twisted magnetic prominence plasma loop
      ctx.beginPath();
      ctx.moveTo(-12, 6);
      ctx.bezierCurveTo(-18, -25, 18, -25, 12, 6);
      ctx.strokeStyle = color; ctx.lineWidth = 4.5; ctx.stroke();

      // Inner core glow
      ctx.beginPath();
      ctx.moveTo(-10, 6);
      ctx.bezierCurveTo(-14, -20, 14, -20, 10, 6);
      ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
    }
  },

  // 14. ASTEROID
  {
    name: 'asteroid',
    aliases: ['meteoroid', 'space_rock'],
    description: 'Tumbling irregular low-gravity asteroid boulder with impact pits.',
    defaultBounds: { minX: -25, minY: -25, maxX: 25, maxY: 25 },
    defaultColor: '#64748b',
    defaultSecondaryColor: '#475569',
    draw: (ctx, options) => {
      const { color, secondaryColor } = options;
      ctx.save();
      // Irregular polygon outline
      ctx.beginPath();
      ctx.moveTo(-18, -8);
      ctx.lineTo(-12, -18);
      ctx.lineTo(8, -19);
      ctx.lineTo(19, -9);
      ctx.lineTo(21, 6);
      ctx.lineTo(10, 18);
      ctx.lineTo(-8, 19);
      ctx.lineTo(-20, 8);
      ctx.closePath();
      ctx.fillStyle = color; ctx.fill();
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.5; ctx.stroke();

      // Impact crater pits
      [[-6, -4, 3], [6, 4, 4], [-2, 8, 2]].forEach(([x, y, r]) => {
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = secondaryColor; ctx.fill();
      });
      ctx.restore();
    }
  }
];
