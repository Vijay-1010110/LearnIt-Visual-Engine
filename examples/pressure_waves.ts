import {
  createVisualScene,
  Canvas2DRenderer,
  WebGLRenderer,
  Line
} from '@learnit/runtime';

// DOM Elements
const canvas = document.getElementById('stage') as HTMLCanvasElement;
const btnCanvas = document.getElementById('btn-canvas') as HTMLButtonElement;
const btnWebGL = document.getElementById('btn-webgl') as HTMLButtonElement;
const btnPlay = document.getElementById('btn-play') as HTMLButtonElement;
const btnReset = document.getElementById('btn-reset') as HTMLButtonElement;

const hudBackend = document.getElementById('hud-backend') as HTMLSpanElement;
const hudFps = document.getElementById('hud-fps') as HTMLSpanElement;
const hudFrameTime = document.getElementById('hud-frame-time') as HTMLSpanElement;
const hudDrawCalls = document.getElementById('hud-draw-calls') as HTMLSpanElement;

const sliderFreq = document.getElementById('slider-freq') as HTMLInputElement;
const valFreq = document.getElementById('val-freq') as HTMLSpanElement;
const sliderAmp = document.getElementById('slider-amp') as HTMLInputElement;
const valAmp = document.getElementById('val-amp') as HTMLSpanElement;
const sliderSpeed = document.getElementById('slider-speed') as HTMLInputElement;
const valSpeed = document.getElementById('val-speed') as HTMLSpanElement;
const valWavelength = document.getElementById('val-wavelength') as HTMLSpanElement;

// Simulation Physical Parameters
let freq = 1.2; // Frequency f (Hz)
let amplitude = 26; // Particle displacement amplitude A (px)
let soundSpeed = 240; // Wave propagation velocity vs (px/s)
let isPlaying = true;
let simTime = 0;

// Initialize Visual Engine with Manim-Style Fluent Controller
const v = createVisualScene(canvas, {
  width: 1280,
  height: 720,
  backgroundColor: '#040711'
});

// ==========================================
// 1. Manim-Style Fluent Scene Construction
// ==========================================

// Title and Subtitle with fluent positioning
v.text('Longitudinal Air Compression Pressure Waves', {
  fontSize: 20,
  fontWeight: '700',
  color: '#38bdf8'
}).at(640, 48);

v.text('Piston oscillation generates alternating high-density compression and low-density rarefaction bands', {
  fontSize: 13,
  fontWeight: '400',
  color: '#94a3b8'
}).at(640, 74);

// Acoustic Tube (Transparent cylinder with guide borders)
v.rectangle({
  width: 780,
  height: 180,
  fill: 'rgba(15, 23, 42, 0.65)',
  stroke: '#334155',
  strokeWidth: 2,
  cornerRadius: 6
}).at(660, 200);

// Driver Actuator & Piston
v.rectangle({
  width: 60,
  height: 90,
  fill: '#1e293b',
  stroke: '#475569',
  strokeWidth: 2,
  cornerRadius: 4
}).at(200, 200);

const pistonShaft = v.rectangle({
  width: 90,
  height: 16,
  fill: '#64748b',
  stroke: '#94a3b8',
  strokeWidth: 1.5
}).at(235, 200);

const pistonHead = v.rectangle({
  width: 20,
  height: 174,
  fill: '#e2e8f0',
  stroke: '#cbd5e1',
  strokeWidth: 2,
  cornerRadius: 4
}).at(270, 200);

// Sound Propagation Direction Arrow
v.arrow({
  start: [0, 0],
  end: [120, 0],
  color: '#38bdf8',
  width: 3,
  headLength: 12
}).at(720, 310);

v.text('Wave Propagation v →', {
  fontSize: 12,
  fontWeight: '600',
  color: '#38bdf8'
}).at(780, 328);

// ==========================================
// 2. Gas Molecules (Particles System)
// ==========================================
const PARTICLE_COUNT = 800;
const TUBE_LENGTH = 750;
const TUBE_HEIGHT = 168;
const ORIGIN_X = 275;
const ORIGIN_Y = 116;

const equilibriumX = new Float32Array(PARTICLE_COUNT);
const equilibriumY = new Float32Array(PARTICLE_COUNT);

// Seed pseudo-random equilibrium positions uniformly throughout the tube
let seed = 42;
function pseudoRandom(): number {
  seed = (seed * 9301 + 49297) % 233280;
  return seed / 233280;
}

for (let i = 0; i < PARTICLE_COUNT; i++) {
  equilibriumX[i] = pseudoRandom() * TUBE_LENGTH;
  equilibriumY[i] = pseudoRandom() * TUBE_HEIGHT;
}

const particlesEntity = v.particles({
  count: PARTICLE_COUNT,
  radius: 2.8,
  color: '#38bdf8',
  bounds: { width: TUBE_LENGTH, height: TUBE_HEIGHT }
}).at(ORIGIN_X, ORIGIN_Y);

const particlesPrimitive = particlesEntity.primitive as any;

// ==========================================
// 3. Dynamic Pressure Graph Components
// ==========================================
const GRAPH_BASELINE_Y = 530;
const GRAPH_AMPLITUDE = 60;
const GRAPH_START_X = 270;
const GRAPH_WIDTH = 760;

// Graph Container Background
v.rectangle({
  width: 780,
  height: 170,
  fill: 'rgba(15, 23, 42, 0.55)',
  stroke: '#1e293b',
  strokeWidth: 1.5,
  cornerRadius: 6
}).at(660, GRAPH_BASELINE_Y);

// Pressure Axis
v.line({
  start: [GRAPH_START_X, GRAPH_BASELINE_Y],
  end: [GRAPH_START_X + GRAPH_WIDTH, GRAPH_BASELINE_Y],
  color: '#475569',
  width: 1.5,
  dash: [6, 4]
});

v.text('Pressure Variation ΔP(x, t)', {
  fontSize: 13,
  fontWeight: '700',
  color: '#e2e8f0'
}).at(360, 465);

v.text('+ΔP (Compression)', {
  fontSize: 11,
  color: '#ef4444',
  fontWeight: '600'
}).at(GRAPH_START_X + 60, GRAPH_BASELINE_Y - GRAPH_AMPLITUDE - 10);

v.text('-ΔP (Rarefaction)', {
  fontSize: 11,
  color: '#38bdf8',
  fontWeight: '600'
}).at(GRAPH_START_X + 60, GRAPH_BASELINE_Y + GRAPH_AMPLITUDE + 10);

// Graph Wave Segments (50 line segments forming continuous sine curve)
const SEGMENTS = 50;
const waveLines: Line[] = [];
for (let i = 0; i < SEGMENTS; i++) {
  const linePrim = new Line({
    start: [0, 0],
    end: [10, 0],
    color: '#f59e0b',
    width: 2.5,
    cap: 'round'
  });
  waveLines.push(linePrim);
  const lineEntity = v.scene.createEntity(`WaveSeg_${i}`);
  lineEntity.addPrimitive(linePrim);
}

// Annotation Callouts for Compression and Rarefaction
const compressionCallout = v.text('Compression Band', {
  fontSize: 11,
  fontWeight: '700',
  color: '#fee2e2',
  background: 'rgba(239, 68, 68, 0.4)',
  padding: 4
}).at(480, 100);

const rarefactionCallout = v.text('Rarefaction Band', {
  fontSize: 11,
  fontWeight: '700',
  color: '#e0f2fe',
  background: 'rgba(56, 189, 248, 0.35)',
  padding: 4
}).at(580, 100);


// ==========================================
// 4. Procedural Simulation & Frame Loop
// ==========================================
let frameCount = 0;
let lastFpsUpdate = performance.now();
let currentFps = 60.0;

v.loop((dt: number) => {
  if (isPlaying) {
    simTime += dt;
  }

  const omega = 2 * Math.PI * freq;
  const k = omega / soundSpeed; // Wave number k = 2pi / lambda
  const wavelength = soundSpeed / freq;
  valWavelength.textContent = `${wavelength.toFixed(0)} px`;

  // 1. Animate Piston Oscillation
  const pistonDisplacement = Math.cos(omega * simTime) * amplitude;
  pistonHead.at(270 + pistonDisplacement, 200);
  pistonShaft.at(235 + pistonDisplacement * 0.5, 200);

  // 2. Animate Air Molecule Positions (Longitudinal Wave Formula)
  const posArray = particlesPrimitive.positions;
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const x0 = equilibriumX[i];
    const y0 = equilibriumY[i];

    // Longitudinal displacement: xi(x0, t) = A * cos(k * x0 - omega * t)
    const displacement = Math.cos(k * x0 - omega * simTime) * amplitude;

    const idx = i * 2;
    posArray[idx] = x0 + displacement;
    posArray[idx + 1] = y0;
  }

  // 3. Update Dynamic Pressure Curve Segments
  const stepX = GRAPH_WIDTH / SEGMENTS;
  for (let i = 0; i < SEGMENTS; i++) {
    const x1 = GRAPH_START_X + i * stepX;
    const x2 = x1 + stepX;

    const phase1 = k * (i * stepX) - omega * simTime;
    const phase2 = k * ((i + 1) * stepX) - omega * simTime;

    // Pressure is in quadrature with displacement (spatial derivative dxi/dx)
    // d(cos(k*x - omega*t))/dx = -k * sin(k*x - omega*t)
    // Hence compression corresponds to positive pressure peaks
    const y1 = GRAPH_BASELINE_Y - Math.sin(phase1) * GRAPH_AMPLITUDE;
    const y2 = GRAPH_BASELINE_Y - Math.sin(phase2) * GRAPH_AMPLITUDE;

    waveLines[i].start.set(x1, y1);
    waveLines[i].end.set(x2, y2);
  }

  // 4. Update Dynamic Marker Positions tracking the first traveling wave crest
  const firstCrestX = GRAPH_START_X + ((simTime * soundSpeed + wavelength * 0.25) % wavelength);
  const firstTroughX = GRAPH_START_X + ((simTime * soundSpeed + wavelength * 0.75) % wavelength);

  compressionCallout.at(firstCrestX, 100);
  rarefactionCallout.at(firstTroughX, 100);

  // 5. Update Telemetry HUD
  frameCount++;
  const now = performance.now();
  if (now - lastFpsUpdate >= 250) {
    currentFps = (frameCount * 1000) / (now - lastFpsUpdate);
    frameCount = 0;
    lastFpsUpdate = now;

    hudFps.textContent = currentFps.toFixed(1);
    hudFps.className = currentFps >= 55 ? 'val val-good' : 'val';
    hudFrameTime.textContent = `${v.engine.renderer.stats.frameTimeMs.toFixed(2)} ms`;
    hudDrawCalls.textContent = v.engine.renderer.stats.drawCalls.toString();
  }
});


// ==========================================
// 5. Interactive UI Listeners
// ==========================================
btnCanvas.addEventListener('click', () => {
  v.setRenderer(new Canvas2DRenderer());
  btnCanvas.classList.add('active');
  btnWebGL.classList.remove('active');
  hudBackend.textContent = 'Canvas 2D';
});

btnWebGL.addEventListener('click', () => {
  try {
    v.setRenderer(new WebGLRenderer());
    btnWebGL.classList.add('active');
    btnCanvas.classList.remove('active');
    hudBackend.textContent = 'WebGL 2.0';
  } catch (err: any) {
    alert(`WebGL 2.0 unavailable: ${err.message}`);
  }
});

btnPlay.addEventListener('click', () => {
  isPlaying = !isPlaying;
  btnPlay.textContent = isPlaying ? 'Pause' : 'Resume';
});

btnReset.addEventListener('click', () => {
  simTime = 0;
  freq = 1.2;
  amplitude = 26;
  soundSpeed = 240;

  sliderFreq.value = '1.2';
  valFreq.textContent = '1.2 Hz';
  sliderAmp.value = '26';
  valAmp.textContent = '26 px';
  sliderSpeed.value = '240';
  valSpeed.textContent = '240 px/s';
});

sliderFreq.addEventListener('input', (e) => {
  freq = parseFloat((e.target as HTMLInputElement).value);
  valFreq.textContent = `${freq.toFixed(1)} Hz`;
});

sliderAmp.addEventListener('input', (e) => {
  amplitude = parseFloat((e.target as HTMLInputElement).value);
  valAmp.textContent = `${amplitude} px`;
});

sliderSpeed.addEventListener('input', (e) => {
  soundSpeed = parseFloat((e.target as HTMLInputElement).value);
  valSpeed.textContent = `${soundSpeed} px/s`;
});
