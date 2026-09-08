import { AABB } from '../math/AABB';
import { MATH_ASSET_MODELS } from './models/math';
import { CALCULUS_ASSET_MODELS } from './models/calculus';
import { VECTOR_ASSET_MODELS } from './models/vectors';
import { MECHANICS_ASSET_MODELS } from './models/classical_mechanics';
import { SPACE_ASSET_MODELS } from './models/space_astronomy';
import { WAVES_OPTICS_ASSET_MODELS } from './models/waves_optics';
import { ELECTROMAGNETISM_ASSET_MODELS } from './models/electromagnetism';
import { THERMODYNAMICS_ASSET_MODELS } from './models/thermodynamics';
import { CHEMISTRY_ASSET_MODELS } from './models/chemistry';
import { QUANTUM_ASSET_MODELS } from './models/quantum';

export interface AssetModelBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export interface AssetOptions {
  model?: string;
  scale?: number | [number, number];
  scaleX?: number;
  scaleY?: number;
  color?: string;
  secondaryColor?: string;
  strokeColor?: string;
  strokeWidth?: number;
  flipX?: boolean;
  flipY?: boolean;
  wireframe?: boolean;
  opacity?: number;
  [key: string]: any;
}

export interface ResolvedAssetOptions {
  scaleX: number;
  scaleY: number;
  color: string;
  secondaryColor: string;
  strokeColor: string;
  strokeWidth: number;
  wireframe: boolean;
  opacity: number;
  props: Record<string, any>;
}

export interface AssetModelDefinition {
  name: string;
  aliases?: string[];
  description?: string;
  defaultBounds: AssetModelBounds;
  defaultColor?: string;
  defaultSecondaryColor?: string;
  draw: (ctx: CanvasRenderingContext2D, options: ResolvedAssetOptions, dpr: number) => void;
}

// Helper to set fill or stroke depending on wireframe
function applyFill(ctx: CanvasRenderingContext2D, color: string, wireframe: boolean, fallbackStroke = '#ffffff'): void {
  if (wireframe) {
    ctx.strokeStyle = color || fallbackStroke;
    ctx.stroke();
  } else {
    ctx.fillStyle = color;
    ctx.fill();
  }
}

/**
 * Built-in vector drawing routines for STEM educational models.
 */
export const BASE_ASSET_MODELS: AssetModelDefinition[] = [
  // =========================================================================
  // 1. CAR — Aerodynamic vehicle with wheels, cabin, headlights & taillights
  // =========================================================================
  {
    name: 'car',
    aliases: ['automobile', 'sedan', 'vehicle'],
    description: 'Sleek aerodynamic car with wheels, windows, headlights, and chassis.',
    defaultBounds: { minX: -55, minY: -28, maxX: 55, maxY: 18 },
    defaultColor: '#38bdf8', // Vibrant cyan paint
    defaultSecondaryColor: '#1e293b', // Dark chassis / wheels
    draw: (ctx, options) => {
      const { color, secondaryColor, wireframe, props } = options;
      const wheelColor = props.wheelColor ?? (wireframe ? color : '#0f172a');
      const hubColor = props.hubColor ?? '#94a3b8';
      const windowColor = props.windowColor ?? (wireframe ? color : 'rgba(186, 230, 253, 0.4)');
      const headlight = props.headlights !== false;

      // 1. Lower Chassis & Body Shell
      ctx.beginPath();
      // Start rear bumper
      ctx.moveTo(-50, 4);
      ctx.lineTo(-50, -4);
      // Rear trunk slope
      ctx.quadraticCurveTo(-46, -10, -32, -10);
      // Rear windshield
      ctx.lineTo(-18, -24);
      // Roof line
      ctx.lineTo(15, -24);
      // Front windshield
      ctx.lineTo(32, -8);
      // Front hood
      ctx.lineTo(48, -4);
      // Front bumper
      ctx.quadraticCurveTo(52, 0, 52, 6);
      ctx.lineTo(42, 6);
      // Front wheel well arch
      ctx.arc(30, 6, 12, 0, Math.PI, true);
      // Underbody
      ctx.lineTo(-18, 6);
      // Rear wheel well arch
      ctx.arc(-30, 6, 12, 0, Math.PI, true);
      ctx.lineTo(-50, 6);
      ctx.closePath();

      applyFill(ctx, color, wireframe);
      ctx.strokeStyle = wireframe ? color : '#0284c7';
      ctx.lineWidth = 2;
      ctx.stroke();

      // 2. Cabin Windows
      if (!wireframe) {
        // Rear window
        ctx.beginPath();
        ctx.moveTo(-15, -22);
        ctx.lineTo(-3, -22);
        ctx.lineTo(-3, -9);
        ctx.lineTo(-14, -9);
        ctx.closePath();
        ctx.fillStyle = windowColor;
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Front window
        ctx.beginPath();
        ctx.moveTo(1, -22);
        ctx.lineTo(13, -22);
        ctx.lineTo(28, -9);
        ctx.lineTo(1, -9);
        ctx.closePath();
        ctx.fillStyle = windowColor;
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // 3. Wheels (Tire + Rim + Hub)
      const wheelRadius = 10;
      const drawWheel = (wx: number, wy: number) => {
        // Outer Tire
        ctx.beginPath();
        ctx.arc(wx, wy, wheelRadius, 0, Math.PI * 2);
        applyFill(ctx, wheelColor, wireframe);
        ctx.strokeStyle = wireframe ? color : '#334155';
        ctx.lineWidth = 2;
        ctx.stroke();

        if (!wireframe) {
          // Inner Rim
          ctx.beginPath();
          ctx.arc(wx, wy, wheelRadius * 0.55, 0, Math.PI * 2);
          ctx.fillStyle = hubColor;
          ctx.fill();

          // Spokes / Hub center
          ctx.beginPath();
          ctx.arc(wx, wy, wheelRadius * 0.25, 0, Math.PI * 2);
          ctx.fillStyle = '#0f172a';
          ctx.fill();
        }
      };

      drawWheel(-30, 8);
      drawWheel(30, 8);

      // 4. Headlights & Taillights
      if (headlight) {
        // Taillight (Red)
        ctx.beginPath();
        ctx.arc(-49, -2, 3, 0, Math.PI * 2);
        ctx.fillStyle = '#ef4444';
        ctx.fill();

        // Headlight (Warm Amber / Cyan Glow)
        ctx.beginPath();
        ctx.arc(50, 0, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = '#fbbf24';
        ctx.fill();

        // Subtle forward headlight beam
        if (!wireframe) {
          ctx.save();
          const grad = ctx.createRadialGradient(50, 0, 2, 75, 4, 30);
          grad.addColorStop(0, 'rgba(251, 191, 36, 0.35)');
          grad.addColorStop(1, 'rgba(251, 191, 36, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(50, -2);
          ctx.lineTo(85, -12);
          ctx.lineTo(85, 16);
          ctx.lineTo(50, 4);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }
    }
  },

  // =========================================================================
  // 2. BICYCLE — Complete frame, wheels with spokes, handlebars, saddle
  // =========================================================================
  {
    name: 'bicycle',
    aliases: ['cycle', 'bike'],
    description: 'Road/track bicycle with diamond frame, spoked wheels, handlebars, and pedals.',
    defaultBounds: { minX: -48, minY: -36, maxX: 48, maxY: 24 },
    defaultColor: '#38bdf8', // Frame color
    defaultSecondaryColor: '#94a3b8', // Components / spokes
    draw: (ctx, options) => {
      const { color, secondaryColor, wireframe } = options;
      const wheelR = 18;
      const rearAxle = { x: -28, y: 4 };
      const frontAxle = { x: 28, y: 4 };
      const bottomBracket = { x: -2, y: 4 };
      const seatLug = { x: -12, y: -18 };
      const headTube = { x: 18, y: -20 };
      const handlebar = { x: 17, y: -28 };
      const saddle = { x: -15, y: -24 };

      // 1. Spoked Wheels
      const drawBikeWheel = (center: { x: number; y: number }) => {
        // Outer Tire & Rim
        ctx.beginPath();
        ctx.arc(center.x, center.y, wheelR, 0, Math.PI * 2);
        ctx.strokeStyle = secondaryColor;
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // 8 Radial Spokes
        if (!wireframe) {
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
          ctx.lineWidth = 1;
          for (let i = 0; i < 8; i++) {
            const ang = (i * Math.PI) / 4;
            ctx.beginPath();
            ctx.moveTo(center.x, center.y);
            ctx.lineTo(center.x + Math.cos(ang) * wheelR, center.y + Math.sin(ang) * wheelR);
            ctx.stroke();
          }
          // Center Axle Hub
          ctx.beginPath();
          ctx.arc(center.x, center.y, 3, 0, Math.PI * 2);
          ctx.fillStyle = secondaryColor;
          ctx.fill();
        }
      };

      drawBikeWheel(rearAxle);
      drawBikeWheel(frontAxle);

      // 2. Diamond Frame Tubing
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Rear Triangle: BottomBracket -> RearAxle -> SeatLug -> BottomBracket
      ctx.moveTo(bottomBracket.x, bottomBracket.y);
      ctx.lineTo(rearAxle.x, rearAxle.y);
      ctx.lineTo(seatLug.x, seatLug.y);
      ctx.lineTo(bottomBracket.x, bottomBracket.y);

      // Main Triangle: SeatLug -> HeadTube -> BottomBracket
      ctx.lineTo(headTube.x, headTube.y);
      ctx.moveTo(seatLug.x, seatLug.y);
      ctx.lineTo(headTube.x, headTube.y);
      ctx.stroke();

      // Down tube: HeadTube to BottomBracket
      ctx.beginPath();
      ctx.moveTo(headTube.x, headTube.y);
      ctx.lineTo(bottomBracket.x, bottomBracket.y);
      ctx.stroke();

      // Front Fork: HeadTube -> FrontAxle
      ctx.beginPath();
      ctx.strokeStyle = secondaryColor;
      ctx.lineWidth = 2.5;
      ctx.moveTo(headTube.x, headTube.y);
      ctx.lineTo(frontAxle.x, frontAxle.y);
      ctx.stroke();

      // 3. Handlebars & Stem
      ctx.beginPath();
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 2.5;
      ctx.moveTo(headTube.x, headTube.y);
      ctx.lineTo(handlebar.x, handlebar.y);
      // Flat / Drop bar curve
      ctx.lineTo(handlebar.x + 8, handlebar.y);
      ctx.stroke();

      // 4. Seatpost & Saddle
      ctx.beginPath();
      ctx.strokeStyle = secondaryColor;
      ctx.lineWidth = 2.5;
      ctx.moveTo(seatLug.x, seatLug.y);
      ctx.lineTo(saddle.x, saddle.y);
      ctx.stroke();

      // Saddle Seat
      ctx.beginPath();
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 1.5;
      ctx.ellipse(saddle.x, saddle.y, 8, 3, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 5. Crankset / Pedal
      ctx.beginPath();
      ctx.arc(bottomBracket.x, bottomBracket.y, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#fbbf24';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(bottomBracket.x, bottomBracket.y);
      ctx.lineTo(bottomBracket.x + 6, bottomBracket.y + 7);
      ctx.strokeStyle = secondaryColor;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  },

  // =========================================================================
  // 3. CART — Physics lab / dynamics cart with wheels and collision bumper
  // =========================================================================
  {
    name: 'cart',
    aliases: ['toy', 'lab_cart', 'dynamics_cart'],
    description: 'Low-friction dynamics lab cart with bumper, wheels, and payload bed.',
    defaultBounds: { minX: -42, minY: -20, maxX: 42, maxY: 16 },
    defaultColor: '#2563eb', // Blue cart body
    defaultSecondaryColor: '#f59e0b', // Amber bumper / accent
    draw: (ctx, options) => {
      const { color, secondaryColor, wireframe, props } = options;
      const massLabel = props.mass ?? props.label ?? 'M';

      // 1. Main Cart Body Bed
      ctx.beginPath();
      ctx.roundRect(-36, -14, 72, 18, [4, 4, 2, 2]);
      applyFill(ctx, color, wireframe);
      ctx.strokeStyle = wireframe ? color : '#38bdf8';
      ctx.lineWidth = 2;
      ctx.stroke();

      // 2. Spring Collision Bumper (Front / Right)
      ctx.beginPath();
      ctx.strokeStyle = secondaryColor;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.moveTo(36, -5);
      ctx.lineTo(41, -5);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(41, -5, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = secondaryColor;
      ctx.fill();

      // Rear bumper
      ctx.beginPath();
      ctx.moveTo(-36, -5);
      ctx.lineTo(-41, -5);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-41, -5, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = secondaryColor;
      ctx.fill();

      // 3. Precision Low-Friction Wheels
      const drawCartWheel = (wx: number) => {
        ctx.beginPath();
        ctx.arc(wx, 8, 7, 0, Math.PI * 2);
        applyFill(ctx, wireframe ? color : '#0f172a', wireframe);
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 2;
        ctx.stroke();

        if (!wireframe) {
          ctx.beginPath();
          ctx.arc(wx, 8, 2.5, 0, Math.PI * 2);
          ctx.fillStyle = '#f8fafc';
          ctx.fill();
        }
      };

      drawCartWheel(-22);
      drawCartWheel(22);

      // 4. Cart Mass / Label
      if (massLabel && !wireframe) {
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#f8fafc';
        ctx.fillText(String(massLabel), 0, -5);
      }
    }
  },

  // =========================================================================
  // 4. ROCKET — Spacecraft fuselage, nose cone, stabilizing fins, thruster plume
  // =========================================================================
  {
    name: 'rocket',
    aliases: ['spacecraft', 'missile'],
    description: 'Aerodynamic rocket with fuselage, nose cone, fins, and toggleable exhaust thrust.',
    defaultBounds: { minX: -26, minY: -50, maxX: 26, maxY: 48 },
    defaultColor: '#f1f5f9', // Hull white/silver
    defaultSecondaryColor: '#ef4444', // Red fins & nose
    draw: (ctx, options) => {
      const { color, secondaryColor, wireframe, props } = options;
      const thrust = props.thrust !== false;

      // 1. Exhaust Flame Plume (if thrust enabled)
      if (thrust && !wireframe) {
        ctx.save();
        const flameGrad = ctx.createLinearGradient(0, 22, 0, 48);
        flameGrad.addColorStop(0, '#fef08a'); // Bright core
        flameGrad.addColorStop(0.4, '#f97316'); // Orange
        flameGrad.addColorStop(1, 'rgba(239, 68, 68, 0)'); // Fading red

        ctx.beginPath();
        ctx.moveTo(-7, 22);
        ctx.quadraticCurveTo(-14, 34, 0, 48);
        ctx.quadraticCurveTo(14, 34, 7, 22);
        ctx.closePath();
        ctx.fillStyle = flameGrad;
        ctx.fill();
        ctx.restore();
      }

      // 2. Bell Rocket Nozzle
      ctx.beginPath();
      ctx.moveTo(-8, 16);
      ctx.lineTo(-10, 22);
      ctx.lineTo(10, 22);
      ctx.lineTo(8, 16);
      ctx.closePath();
      applyFill(ctx, wireframe ? color : '#334155', wireframe);
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // 3. Side Stabilizing Fins
      ctx.beginPath();
      // Left Fin
      ctx.moveTo(-12, 6);
      ctx.lineTo(-24, 20);
      ctx.lineTo(-12, 18);
      ctx.closePath();
      // Right Fin
      ctx.moveTo(12, 6);
      ctx.lineTo(24, 20);
      ctx.lineTo(12, 18);
      ctx.closePath();
      applyFill(ctx, secondaryColor, wireframe);
      ctx.strokeStyle = wireframe ? color : '#b91c1c';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // 4. Cylindrical Fuselage
      ctx.beginPath();
      ctx.moveTo(-12, -22);
      ctx.lineTo(-12, 16);
      ctx.lineTo(12, 16);
      ctx.lineTo(12, -22);
      ctx.closePath();
      applyFill(ctx, color, wireframe);
      ctx.strokeStyle = wireframe ? color : '#cbd5e1';
      ctx.lineWidth = 2;
      ctx.stroke();

      // 5. Aerodynamic Ogive Nose Cone
      ctx.beginPath();
      ctx.moveTo(-12, -22);
      ctx.quadraticCurveTo(-8, -40, 0, -48);
      ctx.quadraticCurveTo(8, -40, 12, -22);
      ctx.closePath();
      applyFill(ctx, secondaryColor, wireframe);
      ctx.strokeStyle = wireframe ? color : '#b91c1c';
      ctx.lineWidth = 2;
      ctx.stroke();

      // 6. Viewport Porthole Window
      if (!wireframe) {
        ctx.beginPath();
        ctx.arc(0, -6, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = '#0284c7';
        ctx.fill();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Glass reflection glint
        ctx.beginPath();
        ctx.arc(-1.5, -7.5, 2, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.fill();
      }
    }
  },

  // =========================================================================
  // 5. PENDULUM — Ceiling mount, suspension cord/rod, reflective weighted bob
  // =========================================================================
  {
    name: 'pendulum',
    aliases: ['simple_pendulum', 'oscillator'],
    description: 'Suspended pendulum with mount pivot, suspension rod, and weighted bob.',
    defaultBounds: { minX: -35, minY: -45, maxX: 35, maxY: 45 },
    defaultColor: '#94a3b8', // Rod & mount
    defaultSecondaryColor: '#f59e0b', // Amber bob
    draw: (ctx, options) => {
      const { color, secondaryColor, wireframe, props } = options;
      const angle = props.angle ?? 0.25; // Radians from vertical
      const length = props.length ?? 65;
      const bobRadius = props.bobRadius ?? 12;

      const pivotY = -40;
      const bobX = Math.sin(angle) * length;
      const bobY = pivotY + Math.cos(angle) * length;

      // 1. Ceiling Mount Anchor & Hash Lines
      ctx.beginPath();
      ctx.moveTo(-24, pivotY);
      ctx.lineTo(24, pivotY);
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.stroke();

      // Hash marks
      if (!wireframe) {
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.5)';
        ctx.lineWidth = 1.5;
        for (let x = -20; x <= 20; x += 8) {
          ctx.beginPath();
          ctx.moveTo(x, pivotY);
          ctx.lineTo(x + 5, pivotY - 7);
          ctx.stroke();
        }
      }

      // 2. Pivot Pin
      ctx.beginPath();
      ctx.arc(0, pivotY, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = '#f8fafc';
      ctx.fill();

      // 3. Equilibrium Dashed Reference Line
      if (!wireframe && Math.abs(angle) > 0.05) {
        ctx.save();
        ctx.beginPath();
        ctx.setLineDash([4, 4]);
        ctx.moveTo(0, pivotY);
        ctx.lineTo(0, pivotY + length + 5);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      }

      // 4. Suspension Rod / Cord
      ctx.beginPath();
      ctx.moveTo(0, pivotY);
      ctx.lineTo(bobX, bobY);
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.stroke();

      // 5. Weighted Metal Bob Sphere
      ctx.beginPath();
      ctx.arc(bobX, bobY, bobRadius, 0, Math.PI * 2);
      applyFill(ctx, secondaryColor, wireframe);
      ctx.strokeStyle = wireframe ? color : '#d97706';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Specular highlight on bob
      if (!wireframe) {
        ctx.beginPath();
        ctx.arc(bobX - bobRadius * 0.35, bobY - bobRadius * 0.35, bobRadius * 0.35, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.fill();
      }
    }
  },

  // =========================================================================
  // 6. PULLEY — Bracket, grooved sheave wheel, hanging cables & masses
  // =========================================================================
  {
    name: 'pulley',
    aliases: ['sheave', 'atwood_pulley'],
    description: 'Grooved pulley wheel on axle bracket with hanging cables and weights.',
    defaultBounds: { minX: -35, minY: -40, maxX: 35, maxY: 45 },
    defaultColor: '#94a3b8', // Wheel rim & bracket
    defaultSecondaryColor: '#38bdf8', // Hanging weights
    draw: (ctx, options) => {
      const { color, secondaryColor, wireframe, props } = options;
      const wheelR = props.radius ?? 18;
      const centerY = -12;
      const leftDrop = props.leftHeight ?? 38;
      const rightDrop = props.rightHeight ?? 24;

      // 1. Overhead Mount Bracket
      ctx.beginPath();
      ctx.moveTo(0, -38);
      ctx.lineTo(0, centerY);
      ctx.strokeStyle = color;
      ctx.lineWidth = 3.5;
      ctx.stroke();

      // Mount base plate
      ctx.beginPath();
      ctx.moveTo(-16, -38);
      ctx.lineTo(16, -38);
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.stroke();

      // 2. Cables (Tangential drops)
      ctx.beginPath();
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 2;
      // Wrap over pulley top
      ctx.arc(0, centerY, wheelR, Math.PI, 0, false);
      ctx.stroke();

      // Left cable drop
      ctx.beginPath();
      ctx.moveTo(-wheelR, centerY);
      ctx.lineTo(-wheelR, centerY + leftDrop);
      ctx.stroke();

      // Right cable drop
      ctx.beginPath();
      ctx.moveTo(wheelR, centerY);
      ctx.lineTo(wheelR, centerY + rightDrop);
      ctx.stroke();

      // 3. Hanging Mass Blocks
      const drawWeight = (wx: number, wy: number, label: string) => {
        const wWidth = 18;
        const wHeight = 16;
        ctx.beginPath();
        ctx.roundRect(wx - wWidth / 2, wy, wWidth, wHeight, 3);
        applyFill(ctx, secondaryColor, wireframe);
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        if (!wireframe) {
          ctx.font = 'bold 10px sans-serif';
          ctx.fillStyle = '#f8fafc';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(label, wx, wy + wHeight / 2);
        }
      };

      drawWeight(-wheelR, centerY + leftDrop, props.m1Label ?? 'm₁');
      drawWeight(wheelR, centerY + rightDrop, props.m2Label ?? 'm₂');

      // 4. Pulley Sheave Wheel (Rendered on top of cable wrap)
      ctx.beginPath();
      ctx.arc(0, centerY, wheelR, 0, Math.PI * 2);
      applyFill(ctx, wireframe ? color : '#1e293b', wireframe);
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Inner groove ring & center axle
      if (!wireframe) {
        ctx.beginPath();
        ctx.arc(0, centerY, wheelR * 0.65, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(0, centerY, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = '#f8fafc';
        ctx.fill();
      }
    }
  },

  // =========================================================================
  // 7. SPRING_MASS — Helical coiled spring, anchor wall, attached mass block
  // =========================================================================
  {
    name: 'spring_mass',
    aliases: ['spring', 'harmonic_oscillator', 'mass_spring'],
    description: 'Helical coiled spring connected to an anchor wall and inertial mass block.',
    defaultBounds: { minX: -60, minY: -25, maxX: 60, maxY: 25 },
    defaultColor: '#94a3b8', // Spring coil
    defaultSecondaryColor: '#38bdf8', // Mass block
    draw: (ctx, options) => {
      const { color, secondaryColor, wireframe, props } = options;
      const coils = props.coils ?? 6;
      const compression = props.compression ?? 1.0; // 1.0 = relaxed, <1 compressed, >1 extended
      const massLabel = props.label ?? props.mass ?? 'm';

      const wallX = -52;
      const massStartX = 18 * compression;
      const massWidth = 28;
      const massHeight = 28;

      // 1. Support Wall & Hashes
      ctx.beginPath();
      ctx.moveTo(wallX, -22);
      ctx.lineTo(wallX, 22);
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 3;
      ctx.stroke();

      if (!wireframe) {
        ctx.strokeStyle = 'rgba(100, 116, 139, 0.4)';
        ctx.lineWidth = 1.5;
        for (let y = -18; y <= 18; y += 7) {
          ctx.beginPath();
          ctx.moveTo(wallX, y);
          ctx.lineTo(wallX - 6, y + 6);
          ctx.stroke();
        }
      }

      // 2. Coiled Spring (Zigzag / Helical Path)
      const springStart = wallX;
      const springEnd = massStartX;
      const totalLen = springEnd - springStart;
      const leadIn = 10;
      const activeLen = totalLen - leadIn * 2;
      const step = activeLen / (coils * 2);
      const amp = 12;

      ctx.beginPath();
      ctx.moveTo(springStart, 0);
      ctx.lineTo(springStart + leadIn, 0);

      for (let i = 0; i < coils * 2; i++) {
        const x = springStart + leadIn + step * (i + 0.5);
        const y = i % 2 === 0 ? -amp : amp;
        ctx.lineTo(x, y);
      }

      ctx.lineTo(springEnd - leadIn, 0);
      ctx.lineTo(springEnd, 0);

      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();

      // 3. Mass Block
      ctx.beginPath();
      ctx.roundRect(springEnd, -massHeight / 2, massWidth, massHeight, 4);
      applyFill(ctx, secondaryColor, wireframe);
      ctx.strokeStyle = wireframe ? color : '#0284c7';
      ctx.lineWidth = 2;
      ctx.stroke();

      if (!wireframe && massLabel) {
        ctx.font = 'bold 13px sans-serif';
        ctx.fillStyle = '#f8fafc';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(massLabel), springEnd + massWidth / 2, 0);
      }
    }
  },

  // =========================================================================
  // 8. BEAKER — Laboratory glass beaker with graduations and fluid fill
  // =========================================================================
  {
    name: 'beaker',
    aliases: ['glassware', 'flask', 'fluid_container'],
    description: 'Graduated laboratory beaker with measurement marks and configurable fluid fill.',
    defaultBounds: { minX: -28, minY: -36, maxX: 28, maxY: 34 },
    defaultColor: '#94a3b8', // Glass outline
    defaultSecondaryColor: '#38bdf8', // Liquid fill
    draw: (ctx, options) => {
      const { color, secondaryColor, wireframe, props } = options;
      const fillLevel = Math.max(0, Math.min(1, props.fillLevel ?? 0.65)); // 0.0 to 1.0
      const bW = 22; // half-width
      const topY = -30;
      const botY = 28;
      const cornerR = 5;

      // 1. Liquid Volume (Fill Level)
      if (fillLevel > 0.02 && !wireframe) {
        const liqY = botY - (botY - topY - 6) * fillLevel;
        ctx.save();
        ctx.beginPath();
        // Base corners
        ctx.moveTo(-bW + cornerR, botY);
        ctx.quadraticCurveTo(bW - cornerR, botY, bW - cornerR, botY);
        ctx.lineTo(bW - 2, liqY);
        // Meniscus surface curve
        ctx.quadraticCurveTo(0, liqY + 3, -bW + 2, liqY);
        ctx.closePath();

        ctx.fillStyle = secondaryColor;
        ctx.globalAlpha = options.opacity * (props.liquidOpacity ?? 0.7);
        ctx.fill();

        // Meniscus surface outline
        ctx.beginPath();
        ctx.ellipse(0, liqY, bW - 2, 3, 0, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
      }

      // 2. Glass Beaker Outline with Spout
      ctx.beginPath();
      // Pouring spout (top left)
      ctx.moveTo(-bW - 4, topY - 2);
      ctx.lineTo(-bW, topY + 2);
      ctx.lineTo(-bW, botY - cornerR);
      // Bottom left corner
      ctx.quadraticCurveTo(-bW, botY, -bW + cornerR, botY);
      // Flat base
      ctx.lineTo(bW - cornerR, botY);
      // Bottom right corner
      ctx.quadraticCurveTo(bW, botY, bW, botY - cornerR);
      // Right rim
      ctx.lineTo(bW, topY);
      ctx.lineTo(bW + 2, topY - 2);

      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Top rim opening
      ctx.beginPath();
      ctx.ellipse(0, topY, bW, 3, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // 3. Etched Graduation Ticks
      if (!wireframe) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.lineWidth = 1.5;
        const totalHeight = botY - topY - 10;
        for (let i = 1; i <= 3; i++) {
          const gy = botY - (totalHeight / 4) * i;
          ctx.beginPath();
          ctx.moveTo(-bW + 2, gy);
          ctx.lineTo(-bW + 8, gy);
          ctx.stroke();
        }
      }
    }
  },

  // =========================================================================
  // 9. BATTERY — DC voltage cell with positive/negative poles & charge bar
  // =========================================================================
  {
    name: 'battery',
    aliases: ['dc_source', 'cell', 'power_cell'],
    description: 'DC electrical cell with positive/negative terminals and charge level.',
    defaultBounds: { minX: -36, minY: -18, maxX: 38, maxY: 18 },
    defaultColor: '#334155', // Casing
    defaultSecondaryColor: '#10b981', // Emerald charge level
    draw: (ctx, options) => {
      const { color, secondaryColor, wireframe, props } = options;
      const charge = Math.max(0, Math.min(1, props.chargeLevel ?? 0.75));

      // 1. Positive Cathode Terminal Nub (Right)
      ctx.beginPath();
      ctx.roundRect(28, -7, 6, 14, [0, 2, 2, 0]);
      applyFill(ctx, wireframe ? color : '#94a3b8', wireframe);
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // 2. Main Battery Body Cylinder
      ctx.beginPath();
      ctx.roundRect(-30, -15, 58, 30, 4);
      applyFill(ctx, color, wireframe);
      ctx.strokeStyle = wireframe ? color : '#64748b';
      ctx.lineWidth = 2;
      ctx.stroke();

      // 3. Internal Charge Level Indicator
      if (charge > 0.05 && !wireframe) {
        const totalBarW = 44;
        const barW = totalBarW * charge;
        ctx.beginPath();
        ctx.roundRect(-24, -9, barW, 18, 2);
        ctx.fillStyle = secondaryColor;
        ctx.fill();
      }

      // 4. Polarity Symbols (+ / -)
      if (!wireframe) {
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#f8fafc';
        // Positive sign near right terminal
        ctx.fillText('+', 20, 0);
        // Negative sign near left base
        ctx.fillText('−', -20, 0);
      }
    }
  },

  // =========================================================================
  // 10. TELESCOPE — Refractor optical barrel on tripod stand
  // =========================================================================
  {
    name: 'telescope',
    aliases: ['refractor', 'optics_tube'],
    description: 'Astronomical refractor telescope on tripod mount with objective hood.',
    defaultBounds: { minX: -42, minY: -32, maxX: 42, maxY: 38 },
    defaultColor: '#e2e8f0', // Optical tube
    defaultSecondaryColor: '#0284c7', // Tripod & mount
    draw: (ctx, options) => {
      const { color, secondaryColor, wireframe } = options;
      const pivot = { x: 0, y: 0 };

      // 1. Tripod Legs
      ctx.beginPath();
      ctx.strokeStyle = secondaryColor;
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      // Left leg
      ctx.moveTo(pivot.x, pivot.y);
      ctx.lineTo(-26, 35);
      // Center leg
      ctx.moveTo(pivot.x, pivot.y);
      ctx.lineTo(0, 36);
      // Right leg
      ctx.moveTo(pivot.x, pivot.y);
      ctx.lineTo(26, 35);
      ctx.stroke();

      // Tripod Spreader Bar
      ctx.beginPath();
      ctx.moveTo(-16, 20);
      ctx.lineTo(16, 20);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Mount Swivel Head
      ctx.beginPath();
      ctx.arc(pivot.x, pivot.y, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = secondaryColor;
      ctx.lineWidth = 2;
      ctx.fill();
      ctx.stroke();

      // 2. Optical Telescope Barrel (tilted at ~22 degrees)
      ctx.save();
      ctx.translate(pivot.x, pivot.y);
      ctx.rotate(-0.38); // ~22 deg upward angle

      // Main optical tube
      ctx.beginPath();
      ctx.moveTo(-26, -6);
      ctx.lineTo(28, -8);
      ctx.lineTo(28, 8);
      ctx.lineTo(-26, 6);
      ctx.closePath();
      applyFill(ctx, color, wireframe);
      ctx.strokeStyle = wireframe ? color : '#38bdf8';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Objective Hood (front end)
      ctx.beginPath();
      ctx.roundRect(28, -10, 8, 20, 2);
      applyFill(ctx, secondaryColor, wireframe);
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Eyepiece / Star Diagonal (rear end)
      ctx.beginPath();
      ctx.rect(-32, -4, 6, 8);
      applyFill(ctx, wireframe ? color : '#334155', wireframe);
      ctx.stroke();

      ctx.beginPath();
      ctx.rect(-36, -3, 4, 6);
      applyFill(ctx, wireframe ? color : '#0f172a', wireframe);
      ctx.stroke();

      ctx.restore();
    }
  }
];

export const BUILT_IN_ASSET_MODELS: AssetModelDefinition[] = [
  ...BASE_ASSET_MODELS,
  ...MATH_ASSET_MODELS,
  ...CALCULUS_ASSET_MODELS,
  ...VECTOR_ASSET_MODELS,
  ...MECHANICS_ASSET_MODELS,
  ...SPACE_ASSET_MODELS,
  ...WAVES_OPTICS_ASSET_MODELS,
  ...ELECTROMAGNETISM_ASSET_MODELS,
  ...THERMODYNAMICS_ASSET_MODELS,
  ...CHEMISTRY_ASSET_MODELS,
  ...QUANTUM_ASSET_MODELS,
];
