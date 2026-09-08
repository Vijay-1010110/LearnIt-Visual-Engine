// DOM Elements
const canvas = document.getElementById('stage') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;

const btnPlay = document.getElementById('btn-play') as HTMLButtonElement;
const btnReset = document.getElementById('btn-reset') as HTMLButtonElement;
const hudFps = document.getElementById('hud-fps') as HTMLSpanElement;

const sliderAmp = document.getElementById('slider-amp') as HTMLInputElement;
const valAmp = document.getElementById('val-amp') as HTMLSpanElement;
const sliderWavelength = document.getElementById('slider-wavelength') as HTMLInputElement;
const valWavelength = document.getElementById('val-wavelength') as HTMLSpanElement;
const sliderFreq = document.getElementById('slider-freq') as HTMLInputElement;
const valFreq = document.getElementById('val-freq') as HTMLSpanElement;
const sliderDepth = document.getElementById('slider-depth') as HTMLInputElement;
const valDepth = document.getElementById('val-depth') as HTMLSpanElement;

const checkOrbitals = document.getElementById('check-orbitals') as HTMLInputElement;
const checkGerstner = document.getElementById('check-gerstner') as HTMLInputElement;
const checkBuoy = document.getElementById('check-buoy') as HTMLInputElement;
const checkCaustics = document.getElementById('check-caustics') as HTMLInputElement;

// Simulation State
let isPlaying = true;
let simTime = 0;
let lastFrameTime = performance.now();
let fpsCounter = 60;
let frameCount = 0;
let fpsTimer = 0;

// Physical Parameters
let amplitude = 24;
let wavelength = 180;
let frequency = 0.8;
let baseDepth = 240;

function updateParamReadouts() {
  valAmp.textContent = `${amplitude} px`;
  valWavelength.textContent = `${wavelength} px`;
  valFreq.textContent = `${frequency.toFixed(1)} Hz`;
  valDepth.textContent = `${baseDepth} px`;
}

// Event Listeners
sliderAmp.addEventListener('input', (e) => {
  amplitude = parseFloat((e.target as HTMLInputElement).value);
  updateParamReadouts();
});

sliderWavelength.addEventListener('input', (e) => {
  wavelength = parseFloat((e.target as HTMLInputElement).value);
  updateParamReadouts();
});

sliderFreq.addEventListener('input', (e) => {
  frequency = parseFloat((e.target as HTMLInputElement).value);
  updateParamReadouts();
});

sliderDepth.addEventListener('input', (e) => {
  baseDepth = parseFloat((e.target as HTMLInputElement).value);
  updateParamReadouts();
});

btnPlay.addEventListener('click', () => {
  isPlaying = !isPlaying;
  btnPlay.textContent = isPlaying ? '⏸ Pause' : '▶ Play';
  btnPlay.classList.toggle('primary', isPlaying);
});

btnReset.addEventListener('click', () => {
  simTime = 0;
});

// Auto-resize canvas with high DPR
function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.resetTransform?.();
  ctx.scale(dpr, dpr);
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Surface height and gradient calculation
function getWaveSurface(x0: number, t: number, k: number, omega: number, isGerstner: boolean): { x: number; y: number; slope: number } {
  const phase = k * x0 - omega * t;
  let x = x0;
  let y = baseDepth;
  let slope = 0;

  if (isGerstner) {
    // Stokes 2nd-order / Gerstner trochoidal formulation
    x = x0 - amplitude * Math.sin(phase);
    y = baseDepth - amplitude * Math.cos(phase) + 0.5 * k * amplitude * amplitude * Math.cos(2 * phase);
    slope = k * amplitude * Math.sin(phase) - k * k * amplitude * amplitude * Math.sin(2 * phase);
  } else {
    // Pure sinusoidal transverse wave
    y = baseDepth - amplitude * Math.sin(phase);
    slope = -k * amplitude * Math.cos(phase);
  }

  return { x, y, slope };
}

// Animation loop
function render(now: number) {
  const dt = Math.min((now - lastFrameTime) / 1000, 0.1);
  lastFrameTime = now;

  if (isPlaying) {
    simTime += dt;
  }

  // FPS readout
  frameCount++;
  fpsTimer += dt;
  if (fpsTimer >= 0.5) {
    fpsCounter = Math.round(frameCount / fpsTimer);
    hudFps.textContent = `${fpsCounter} FPS`;
    frameCount = 0;
    fpsTimer = 0;
  }

  const rect = canvas.getBoundingClientRect();
  const width = rect.width;
  const height = rect.height;

  ctx.clearRect(0, 0, width, height);

  const k = (2 * Math.PI) / wavelength;
  const omega = 2 * Math.PI * frequency;
  const isGerstner = checkGerstner.checked;

  // 1. Sunlight Caustic Rays (Penetrating water from wave crests)
  if (checkCaustics.checked) {
    ctx.save();
    for (let x = 0; x <= width + wavelength; x += wavelength) {
      // Find crest position: phase = 0 or 2pi
      const crestPhaseX = ((omega * simTime) % (2 * Math.PI)) / k;
      const beamX = (x + crestPhaseX) % (width + wavelength) - wavelength / 2;

      const grad = ctx.createLinearGradient(beamX, baseDepth - amplitude, beamX + 40, height);
      grad.addColorStop(0, 'rgba(56, 189, 248, 0.22)');
      grad.addColorStop(0.5, 'rgba(56, 189, 248, 0.08)');
      grad.addColorStop(1, 'rgba(56, 189, 248, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(beamX - 12, baseDepth - amplitude + 5);
      ctx.lineTo(beamX + 12, baseDepth - amplitude + 5);
      ctx.lineTo(beamX + 55, height);
      ctx.lineTo(beamX - 35, height);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // 2. Orbital Particle Tracks (Underwater Circular Motion)
  if (checkOrbitals.checked) {
    const xStep = Math.max(70, wavelength / 2);
    const depthLevels = [40, 90, 150];

    ctx.save();
    for (let x0 = 40; x0 < width; x0 += xStep) {
      for (const z0 of depthLevels) {
        // Orbit radius decays exponentially with depth: r = A * exp(-k * z)
        const radius = amplitude * Math.exp(-k * z0);
        if (radius < 2) continue;

        const centerY = baseDepth + z0;

        // Faint circular orbit path
        ctx.beginPath();
        ctx.arc(x0, centerY, radius, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
        ctx.setLineDash([3, 3]);
        ctx.lineWidth = 1;
        ctx.stroke();

        // Current orbital particle position
        const phase = k * x0 - omega * simTime;
        const px = x0 - radius * Math.sin(phase);
        const py = centerY - radius * Math.cos(phase);

        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(px, py, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = '#38bdf8';
        ctx.fill();

        // Subtle motion vector line
        ctx.beginPath();
        ctx.moveTo(x0, centerY);
        ctx.lineTo(px, py);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // 3. Water Volume & Continuous Surface Path
  const points: { x: number; y: number }[] = [];
  const stepPx = 4;
  for (let x0 = -20; x0 <= width + 20; x0 += stepPx) {
    points.push(getWaveSurface(x0, simTime, k, omega, isGerstner));
  }

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i].x, points[i].y);
  }
  ctx.lineTo(width + 20, height);
  ctx.lineTo(-20, height);
  ctx.closePath();

  // Ocean depth gradient
  const waterGrad = ctx.createLinearGradient(0, baseDepth - amplitude, 0, height);
  waterGrad.addColorStop(0, 'rgba(2, 132, 199, 0.75)'); // Vibrant sapphire top
  waterGrad.addColorStop(0.35, 'rgba(3, 105, 161, 0.85)'); // Deep blue
  waterGrad.addColorStop(1, 'rgba(8, 12, 20, 0.96)'); // Cosmic obsidian depth
  ctx.fillStyle = waterGrad;
  ctx.fill();

  // Surface boundary line with foam glow
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i].x, points[i].y);
  }
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Soft crest crestline glint
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y - 1);
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i].x, points[i].y - 1);
  }
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();

  // 4. Floating Navigation Buoy / Vessel
  if (checkBuoy.checked) {
    const buoyX0 = width * 0.45;
    const surface = getWaveSurface(buoyX0, simTime, k, omega, isGerstner);
    const tiltAngle = Math.atan(surface.slope);

    ctx.save();
    ctx.translate(surface.x, surface.y);
    ctx.rotate(tiltAngle);

    // Buoy Floating Hull
    ctx.beginPath();
    ctx.roundRect(-16, -4, 32, 14, [2, 2, 6, 6]);
    ctx.fillStyle = '#ef4444'; // Red marine hull
    ctx.fill();
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Buoy Upper Tower
    ctx.beginPath();
    ctx.moveTo(-8, -4);
    ctx.lineTo(-4, -26);
    ctx.lineTo(4, -26);
    ctx.lineTo(8, -4);
    ctx.closePath();
    ctx.fillStyle = '#f59e0b'; // Amber cage
    ctx.fill();
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Flashing Amber Beacon on Top
    const flash = Math.sin(simTime * 6) > 0;
    ctx.beginPath();
    ctx.arc(0, -29, 4, 0, Math.PI * 2);
    ctx.fillStyle = flash ? '#fef08a' : '#b45309';
    ctx.fill();

    if (flash) {
      ctx.beginPath();
      ctx.arc(0, -29, 10, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(254, 240, 138, 0.35)';
      ctx.fill();
    }

    ctx.restore();
  }

  // 5. Educational Reference Annotations (Wavelength λ & Amplitude A)
  ctx.save();
  // Dashed equilibrium water line
  ctx.beginPath();
  ctx.setLineDash([6, 6]);
  ctx.moveTo(30, baseDepth);
  ctx.lineTo(width - 30, baseDepth);
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.setLineDash([]);

  // Equilibrium label
  ctx.font = 'bold 13px sans-serif';
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('Equilibrium (y = 0)', 34, baseDepth - 8);

  // Wavelength λ indicator bracket near top
  const arrowY = baseDepth - amplitude - 24;
  const startX = width * 0.15;
  const endX = startX + wavelength;

  ctx.beginPath();
  ctx.moveTo(startX, arrowY);
  ctx.lineTo(endX, arrowY);
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Bracket tick ends
  ctx.beginPath();
  ctx.moveTo(startX, arrowY - 6);
  ctx.lineTo(startX, arrowY + 6);
  ctx.moveTo(endX, arrowY - 6);
  ctx.lineTo(endX, arrowY + 6);
  ctx.stroke();

  // Wavelength text
  ctx.font = 'bold 14px sans-serif';
  ctx.fillStyle = '#fbbf24';
  ctx.textAlign = 'center';
  ctx.fillText(`Wavelength λ = ${wavelength}px`, startX + wavelength / 2, arrowY - 8);

  ctx.restore();

  requestAnimationFrame(render);
}

requestAnimationFrame(render);
