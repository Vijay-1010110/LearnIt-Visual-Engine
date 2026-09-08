import {
  Engine,
  Scene,
  Entity,
  Circle,
  Rectangle,
  Line,
  Arrow,
  TextLabel,
  Canvas2DRenderer,
  WebGLRenderer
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
const hudPrimitives = document.getElementById('hud-primitives') as HTMLSpanElement;

const sliderSpeed = document.getElementById('slider-speed') as HTMLInputElement;
const valSpeed = document.getElementById('val-speed') as HTMLSpanElement;
const sliderScale = document.getElementById('slider-scale') as HTMLInputElement;
const valScale = document.getElementById('val-scale') as HTMLSpanElement;
const sliderPiston = document.getElementById('slider-piston') as HTMLInputElement;
const valPiston = document.getElementById('val-piston') as HTMLSpanElement;
const sliderOpacity = document.getElementById('slider-opacity') as HTMLInputElement;
const valOpacity = document.getElementById('val-opacity') as HTMLSpanElement;

// Parameters
let speedMultiplier = 1.0;
let isPlaying = true;
let totalTime = 0;
let manualPistonOffset = 0;

// Setup Scene
const scene = new Scene({
  width: 1280,
  height: 720,
  backgroundColor: '#090d16'
});

// ==========================================
// 1. Orbital Hierarchical System (Left Side)
// ==========================================
const orbitSystem = scene.createEntity('OrbitSystem');
orbitSystem.transform.setPosition(380, 360);

// Sun (Root of hierarchy)
const sun = new Circle({
  radius: 38,
  fill: '#f59e0b',
  stroke: '#fbbf24',
  strokeWidth: 4
});
orbitSystem.addPrimitive(sun);

const sunLabel = new TextLabel({
  text: 'Star (Center)',
  fontSize: 13,
  color: '#fef3c7',
  background: 'rgba(15, 23, 42, 0.8)',
  padding: 4
});
const sunLabelEntity = new Entity('SunLabel');
sunLabelEntity.transform.setPosition(0, 56);
sunLabelEntity.addPrimitive(sunLabel);
orbitSystem.addChild(sunLabelEntity);

// Orbit guide path
const orbitPath = new Circle({
  radius: 180,
  fill: null,
  stroke: 'rgba(148, 163, 184, 0.25)',
  strokeWidth: 1.5
});
orbitSystem.addPrimitive(orbitPath);

// Rotating Arm for Planet
const planetArm = new Entity('PlanetArm');
orbitSystem.addChild(planetArm);

// Planet Entity (Tier 2 in hierarchy)
const planet = new Entity('Planet');
planet.transform.setPosition(180, 0);
planetArm.addChild(planet);

const planetBody = new Circle({
  radius: 18,
  fill: '#38bdf8',
  stroke: '#7dd3fc',
  strokeWidth: 3
});
planet.addPrimitive(planetBody);

// Tangent Velocity Vector (Arrow attached to planet)
const velocityArrow = new Arrow({
  start: [0, 0],
  end: [0, -65],
  color: '#4ade80',
  width: 3,
  headLength: 12
});
planet.addPrimitive(velocityArrow);

const planetLabel = new TextLabel({
  text: 'Planet v = 29.8 km/s',
  fontSize: 12,
  color: '#e0f2fe',
  background: 'rgba(15, 23, 42, 0.85)',
  padding: 4
});
const planetLabelEntity = new Entity('PlanetLabel');
planetLabelEntity.transform.setPosition(0, 32);
planetLabelEntity.addPrimitive(planetLabel);
planet.addChild(planetLabelEntity);

// Moon Arm (Tier 3 in hierarchy)
const moonArm = new Entity('MoonArm');
planet.addChild(moonArm);

const moon = new Entity('Moon');
moon.transform.setPosition(50, 0);
moonArm.addChild(moon);

const moonBody = new Circle({
  radius: 7,
  fill: '#e2e8f0',
  stroke: '#94a3b8',
  strokeWidth: 1.5
});
moon.addPrimitive(moonBody);


// ==========================================
// 2. Hydraulic Piston Demo (Right Side)
// ==========================================
const hydraulicSystem = scene.createEntity('HydraulicSystem');
hydraulicSystem.transform.setPosition(880, 360);

// Cylinder Housing
const cylinder = new Rectangle({
  width: 160,
  height: 240,
  fill: 'rgba(30, 41, 59, 0.7)',
  stroke: '#64748b',
  strokeWidth: 3,
  cornerRadius: 6,
  anchor: [0.5, 0.5]
});
hydraulicSystem.addPrimitive(cylinder);

// Cylinder centerline datum
const centerDatum = new Line({
  start: [0, -125],
  end: [0, 125],
  color: 'rgba(148, 163, 184, 0.35)',
  width: 1.5,
  dash: [4, 4]
});
hydraulicSystem.addPrimitive(centerDatum);

// Fluid Volume
const fluidEntity = new Entity('FluidVolume');
fluidEntity.transform.setPosition(0, 60);
hydraulicSystem.addChild(fluidEntity);

const fluid = new Rectangle({
  width: 154,
  height: 110,
  fill: 'rgba(14, 165, 233, 0.65)',
  stroke: null,
  anchor: [0.5, 0.5]
});
fluidEntity.addPrimitive(fluid);

// Piston Head & Rod (Moving Entity)
const pistonHead = new Entity('PistonHead');
pistonHead.transform.setPosition(0, 0);
hydraulicSystem.addChild(pistonHead);

const pistonPlate = new Rectangle({
  width: 154,
  height: 24,
  fill: '#e2e8f0',
  stroke: '#94a3b8',
  strokeWidth: 2,
  cornerRadius: 4,
  anchor: [0.5, 0.5]
});
pistonHead.addPrimitive(pistonPlate);

const pistonRod = new Rectangle({
  width: 20,
  height: 90,
  fill: '#94a3b8',
  stroke: '#cbd5e1',
  strokeWidth: 2,
  anchor: [0.5, 1.0]
});
pistonHead.addPrimitive(pistonRod);

// Force Arrow applied to Piston
const forceArrow = new Arrow({
  start: [0, -140],
  end: [0, -95],
  color: '#ef4444',
  width: 4,
  headLength: 14
});
pistonHead.addPrimitive(forceArrow);

const forceLabel = new TextLabel({
  text: 'F₁ = P · A₁',
  fontSize: 13,
  color: '#fee2e2',
  background: 'rgba(239, 68, 68, 0.25)',
  padding: 4
});
const forceLabelEntity = new Entity('ForceLabel');
forceLabelEntity.transform.setPosition(0, -160);
forceLabelEntity.addPrimitive(forceLabel);
pistonHead.addChild(forceLabelEntity);

// Title Annotations
const titleEntity = scene.createEntity('HeaderTitle');
titleEntity.transform.setPosition(640, 60);
const titleLabel = new TextLabel({
  text: 'LearnIt Visual Engine — Multi-Tier Scene Graph & Dual Renderers',
  fontSize: 18,
  fontWeight: '700',
  color: '#38bdf8'
});
titleEntity.addPrimitive(titleLabel);


// ==========================================
// 3. Engine Initialization & Renderer Setup
// ==========================================
const canvasRenderer = new Canvas2DRenderer();
let activeRendererType: 'canvas2d' | 'webgl' = 'canvas2d';

const engine = new Engine({
  canvas,
  scene,
  renderer: canvasRenderer,
  autoResize: true
});

// FPS Calculation
let frameCount = 0;
let lastFpsUpdate = performance.now();
let currentFps = 60.0;

// Animation Tick Loop
engine.onTick((dt: number) => {
  if (isPlaying) {
    totalTime += dt * speedMultiplier;
  }

  // 1. Rotate Planet Arm (Orbit)
  planetArm.transform.setRotation(totalTime * 0.8);

  // 2. Rotate Moon Arm (Moon Orbit)
  moonArm.transform.setRotation(totalTime * 3.2);

  // 3. Animate Hydraulic Piston (Procedural Sine oscillation + manual slider offset)
  const oscPiston = isPlaying ? Math.sin(totalTime * 2.0) * 35 : 0;
  const currentPistonY = oscPiston + manualPistonOffset;
  pistonHead.transform.setPosition(0, currentPistonY);

  // Adjust fluid height inversely to match piston
  fluidEntity.transform.setPosition(0, 60 + currentPistonY * 0.5);
  fluid.height = 110 - currentPistonY;

  // FPS calculations
  frameCount++;
  const now = performance.now();
  if (now - lastFpsUpdate >= 250) {
    currentFps = (frameCount * 1000) / (now - lastFpsUpdate);
    frameCount = 0;
    lastFpsUpdate = now;

    hudFps.textContent = currentFps.toFixed(1);
    hudFps.className = currentFps >= 55 ? 'val val-good' : 'val';
    hudFrameTime.textContent = `${engine.renderer.stats.frameTimeMs.toFixed(2)} ms`;
    hudDrawCalls.textContent = engine.renderer.stats.drawCalls.toString();
    hudPrimitives.textContent = engine.renderer.stats.primitiveCount.toString();
  }
});

// Start Engine Loop
engine.start();


// ==========================================
// 4. UI Controls & Interactive Listeners
// ==========================================
btnCanvas.addEventListener('click', () => {
  if (activeRendererType === 'canvas2d') return;
  activeRendererType = 'canvas2d';
  btnCanvas.classList.add('active');
  btnWebGL.classList.remove('active');
  hudBackend.textContent = 'Canvas 2D';

  engine.setRenderer(new Canvas2DRenderer());
});

btnWebGL.addEventListener('click', () => {
  if (activeRendererType === 'webgl') return;
  try {
    const webglRenderer = new WebGLRenderer();
    engine.setRenderer(webglRenderer);
    activeRendererType = 'webgl';
    btnWebGL.classList.add('active');
    btnCanvas.classList.remove('active');
    hudBackend.textContent = 'WebGL 2.0';
  } catch (err: any) {
    alert(`WebGL 2.0 initialization failed: ${err.message}`);
  }
});

btnPlay.addEventListener('click', () => {
  isPlaying = !isPlaying;
  btnPlay.textContent = isPlaying ? 'Pause' : 'Resume';
});

btnReset.addEventListener('click', () => {
  totalTime = 0;
  manualPistonOffset = 0;
  speedMultiplier = 1.0;
  sliderSpeed.value = '1.0';
  valSpeed.textContent = '1.0x';
  sliderScale.value = '1.0';
  valScale.textContent = '1.0x';
  sliderPiston.value = '0';
  valPiston.textContent = '0 px';
  sliderOpacity.value = '1.0';
  valOpacity.textContent = '1.0';

  orbitSystem.transform.setScale(1.0);
  scene.root.opacity = 1.0;
});

sliderSpeed.addEventListener('input', (e) => {
  speedMultiplier = parseFloat((e.target as HTMLInputElement).value);
  valSpeed.textContent = `${speedMultiplier.toFixed(1)}x`;
});

sliderScale.addEventListener('input', (e) => {
  const scale = parseFloat((e.target as HTMLInputElement).value);
  valScale.textContent = `${scale.toFixed(2)}x`;
  orbitSystem.transform.setScale(scale);
});

sliderPiston.addEventListener('input', (e) => {
  manualPistonOffset = parseFloat((e.target as HTMLInputElement).value);
  valPiston.textContent = `${manualPistonOffset} px`;
});

sliderOpacity.addEventListener('input', (e) => {
  const op = parseFloat((e.target as HTMLInputElement).value);
  valOpacity.textContent = op.toFixed(2);
  scene.root.opacity = op;
});
