import {
  createVisualScene,
  Line,
  Rectangle,
  Arrow,
  Circle,
  Entity,
  Polygon,
  Camera3D,
  OrbitControls,
  Colormap,
  Canvas2DRenderer,
  WebGLRenderer,
  Complex,
  ComplexPlane,
  CoordinatePlane,
  MathTex
} from '@learnit/runtime';

// DOM Elements
const canvas = document.getElementById('stage') as HTMLCanvasElement;
const tabIntegral = document.getElementById('tab-integral') as HTMLButtonElement;
const tabComplex = document.getElementById('tab-complex') as HTMLButtonElement;
const tabSurface = document.getElementById('tab-surface') as HTMLButtonElement;
const tabFourier = document.getElementById('tab-fourier') as HTMLButtonElement;
const tabRectangle = document.getElementById('tab-rectangle') as HTMLButtonElement;
const tabVectors = document.getElementById('tab-vectors') as HTMLButtonElement;
const tabMatrices = document.getElementById('tab-matrices') as HTMLButtonElement;

const btnCanvas = document.getElementById('btn-canvas') as HTMLButtonElement | null;
const btnWebGL = document.getElementById('btn-webgl') as HTMLButtonElement | null;
const hudBackend = document.getElementById('hud-backend') as HTMLSpanElement | null;
const hudFps = document.getElementById('hud-fps') as HTMLSpanElement;
const hudFrameTime = document.getElementById('hud-frame-time') as HTMLSpanElement;
const hudModule = document.getElementById('hud-module') as HTMLSpanElement;
const hudExtra = document.getElementById('hud-extra') as HTMLDivElement;
const controlsPanel = document.getElementById('controls-panel') as HTMLDivElement;

type ActiveModule = 'integral' | 'complex' | 'surface' | 'fourier' | 'rectangle' | 'vectors' | 'matrices';
let currentActiveModule: ActiveModule = 'integral';

// Initialize Visual Scene
const v = createVisualScene(canvas, {
  width: 1280,
  height: 720,
  backgroundColor: '#03060f'
});

// Telemetry state
let frameCount = 0;
let lastFpsUpdate = performance.now();

// ==========================================
// MODULE 1: AREA UNDER CURVE (CALCULUS)
// ==========================================

// Mathematical function: f(x) = 2.0 + 1.2 * sin(x) + 0.25 * x
function mathFunc(x: number): number {
  return 2.0 + 1.2 * Math.sin(x) + 0.25 * x;
}

// Analytical integral: F(x) = 2.0*x - 1.2*cos(x) + 0.125*x^2
function mathIntegral(a: number, b: number): number {
  const F = (x: number) => 2.0 * x - 1.2 * Math.cos(x) + 0.125 * x * x;
  return F(b) - F(a);
}

let integralN = 16;
let integralA = 1.0;
let integralB = 7.0;
let integralMethod: 'left' | 'right' | 'midpoint' | 'trapezoid' = 'midpoint';

// Geometry storage for dynamic integral updates
const CURVE_SAMPLES = 80;
const curveLines: Line[] = [];
let riemannRectangles: Rectangle[] = [];

function setupIntegralScene(): void {
  v.scene.root.children.length = 0; // Clear existing entities

  v.text('Definite Integral as Limit of Riemann Sums', {
    fontSize: 20,
    fontWeight: '700',
    color: '#38bdf8'
  }).at(640, 48);

  v.text('∫ₐᵇ f(x) dx = lim (N→∞) ∑ f(xᵢ*) Δx', {
    fontSize: 14,
    fontWeight: '600',
    color: '#94a3b8'
  }).at(640, 76);

  // Coordinate Axes
  // X axis: y = 540, x from 160 to 1100
  // Y axis: x = 200, y from 140 to 570
  v.line({
    start: [160, 540],
    end: [1120, 540],
    color: '#475569',
    width: 2
  });

  v.line({
    start: [200, 570],
    end: [200, 140],
    color: '#475569',
    width: 2
  });

  v.text('x', { fontSize: 14, color: '#94a3b8' }).at(1135, 540);
  v.text('y', { fontSize: 14, color: '#94a3b8' }).at(200, 125);

  // Function Curve segments
  curveLines.length = 0;
  for (let i = 0; i < CURVE_SAMPLES; i++) {
    const line = new Line({
      start: [0, 0],
      end: [0, 0],
      color: '#f59e0b',
      width: 3,
      cap: 'round'
    });
    curveLines.push(line);
    const lineEnt = v.scene.createEntity(`CurveSeg_${i}`);
    lineEnt.addPrimitive(line);
  }

  updateIntegralVisuals();
}

function mapX(x: number): number {
  // maps x in [0, 8] to screen [200, 1080]
  return 200 + x * 110;
}

function mapY(y: number): number {
  // maps y in [0, 6] to screen [540, 150]
  return 540 - y * 65;
}

function updateIntegralVisuals(): void {
  // 1. Update curve line segments
  const xMin = 0.5;
  const xMax = 7.8;
  const dxCurve = (xMax - xMin) / CURVE_SAMPLES;
  for (let i = 0; i < CURVE_SAMPLES; i++) {
    const x1 = xMin + i * dxCurve;
    const x2 = x1 + dxCurve;
    const y1 = mathFunc(x1);
    const y2 = mathFunc(x2);

    curveLines[i].start.set(mapX(x1), mapY(y1));
    curveLines[i].end.set(mapX(x2), mapY(y2));
  }

  // 2. Clear old rectangles
  for (const r of riemannRectangles) {
    const ent = v.scene.root.children.find((c) => c.primitives.includes(r));
    if (ent) v.scene.root.removeChild(ent);
  }
  riemannRectangles = [];

  // 3. Generate Riemann Rectangles
  const dx = (integralB - integralA) / integralN;
  let approxArea = 0;

  for (let i = 0; i < integralN; i++) {
    const xLeft = integralA + i * dx;
    const xRight = xLeft + dx;

    let evalX = xLeft;
    if (integralMethod === 'right') evalX = xRight;
    else if (integralMethod === 'midpoint') evalX = (xLeft + xRight) * 0.5;

    const h = mathFunc(evalX);
    approxArea += h * dx;

    const screenX1 = mapX(xLeft);
    const screenX2 = mapX(xRight);
    const rectW = screenX2 - screenX1;
    const rectH = h * 65;
    const rectCenterY = 540 - rectH * 0.5;
    const rectCenterX = screenX1 + rectW * 0.5;

    const rect = new Rectangle({
      width: rectW - 1,
      height: rectH,
      fill: 'rgba(56, 189, 248, 0.38)',
      stroke: '#38bdf8',
      strokeWidth: 1.5,
      anchor: [0.5, 0.5]
    });

    const rectEnt = v.scene.createEntity(`Rect_${i}`);
    rectEnt.transform.setPosition(rectCenterX, rectCenterY);
    rectEnt.addPrimitive(rect);
    riemannRectangles.push(rect);
  }

  // Calculate Exact Area & Error
  const exactArea = mathIntegral(integralA, integralB);
  const error = Math.abs(approxArea - exactArea);

  hudExtra.innerHTML = `
    <div>Subdivisions: <span class="val">${integralN}</span> | Method: <span class="val">${integralMethod.toUpperCase()}</span></div>
    <div>Approx Area S_N: <span class="val" style="color: #38bdf8;">${approxArea.toFixed(4)}</span></div>
    <div>Exact Integral: <span class="val" style="color: #4ade80;">${exactArea.toFixed(4)}</span></div>
    <div>Error |Δ|: <span class="val" style="color: ${error < 0.05 ? '#4ade80' : '#f59e0b'};">${error.toFixed(4)}</span></div>
  `;
}

function renderIntegralControls(): void {
  controlsPanel.innerHTML = `
    <div style="font-size: 0.85rem; font-weight: 700; color: #38bdf8; margin-bottom: 12px;">Riemann Integration Controls</div>
    
    <div class="param-group">
      <div class="param-label">
        <span>Subdivisions (N)</span>
        <span id="label-n" style="color: #38bdf8;">${integralN}</span>
      </div>
      <input type="range" id="slider-n" class="param-slider" min="4" max="64" step="2" value="${integralN}" />
    </div>

    <div class="param-group">
      <div class="param-label">
        <span>Interval Boundary (b)</span>
        <span id="label-b" style="color: #38bdf8;">${integralB.toFixed(1)}</span>
      </div>
      <input type="range" id="slider-b" class="param-slider" min="3.0" max="7.5" step="0.2" value="${integralB}" />
    </div>

    <div class="param-group">
      <div class="param-label"><span>Riemann Rule</span></div>
      <select id="select-method">
        <option value="left" ${integralMethod === 'left' ? 'selected' : ''}>Left Riemann Sum</option>
        <option value="right" ${integralMethod === 'right' ? 'selected' : ''}>Right Riemann Sum</option>
        <option value="midpoint" ${integralMethod === 'midpoint' ? 'selected' : ''}>Midpoint Rule (Recommended)</option>
      </select>
    </div>

    <div style="font-size: 0.72rem; color: #94a3b8; line-height: 1.4; margin-top: 14px; background: rgba(30, 41, 59, 0.6); padding: 8px; border-radius: 6px;">
      💡 As <b>N → ∞</b>, the discrete rectangle sum converges directly to the continuous definite integral with zero error.
    </div>
  `;

  document.getElementById('slider-n')!.addEventListener('input', (e) => {
    integralN = parseInt((e.target as HTMLInputElement).value);
    document.getElementById('label-n')!.textContent = integralN.toString();
    updateIntegralVisuals();
  });

  document.getElementById('slider-b')!.addEventListener('input', (e) => {
    integralB = parseFloat((e.target as HTMLInputElement).value);
    document.getElementById('label-b')!.textContent = integralB.toFixed(1);
    updateIntegralVisuals();
  });

  document.getElementById('select-method')!.addEventListener('change', (e) => {
    integralMethod = (e.target as HTMLSelectElement).value as any;
    updateIntegralVisuals();
  });
}


// ==========================================
// MODULE 2: VECTOR MATHEMATICS
// ==========================================

let vecUx = 3.5;
let vecUy = 1.8;
let vecVx = -1.2;
let vecVy = 3.0;

const VEC_SCALE = 55; // Pixels per unit
const ORIGIN = { x: 640, y: 400 };

let arrowU: Arrow;
let arrowV: Arrow;
let arrowW: Arrow;
let arrowGhostV: Arrow;
let arrowGhostU: Arrow;
let labelU: any;
let labelV: any;
let labelW: any;

function setupVectorScene(): void {
  v.scene.root.children.length = 0;

  v.text('Vector Addition & Parallelogram Law', {
    fontSize: 20,
    fontWeight: '700',
    color: '#38bdf8'
  }).at(640, 48);

  v.text('w⃗ = u⃗ + v⃗ (Head-to-Tail Triangle & Parallelogram Rule)', {
    fontSize: 14,
    color: '#94a3b8'
  }).at(640, 76);

  // Background Grid Lines
  for (let x = -8; x <= 8; x++) {
    v.line({
      start: [ORIGIN.x + x * VEC_SCALE, 120],
      end: [ORIGIN.x + x * VEC_SCALE, 680],
      color: x === 0 ? '#64748b' : 'rgba(51, 65, 85, 0.4)',
      width: x === 0 ? 2 : 1
    });
  }
  for (let y = -5; y <= 5; y++) {
    v.line({
      start: [200, ORIGIN.y + y * VEC_SCALE],
      end: [1080, ORIGIN.y + y * VEC_SCALE],
      color: y === 0 ? '#64748b' : 'rgba(51, 65, 85, 0.4)',
      width: y === 0 ? 2 : 1
    });
  }

  // Ghost Parallelogram vectors
  arrowGhostV = new Arrow({
    start: [0, 0],
    end: [0, 0],
    color: 'rgba(52, 211, 153, 0.4)',
    width: 2,
    headLength: 10
  });
  const ghostVEnt = v.scene.createEntity('GhostV');
  ghostVEnt.addPrimitive(arrowGhostV);

  arrowGhostU = new Arrow({
    start: [0, 0],
    end: [0, 0],
    color: 'rgba(56, 189, 248, 0.4)',
    width: 2,
    headLength: 10
  });
  const ghostUEnt = v.scene.createEntity('GhostU');
  ghostUEnt.addPrimitive(arrowGhostU);

  // Vector U (Cyan)
  arrowU = new Arrow({
    start: [ORIGIN.x, ORIGIN.y],
    end: [ORIGIN.x + vecUx * VEC_SCALE, ORIGIN.y - vecUy * VEC_SCALE],
    color: '#38bdf8',
    width: 3.5,
    headLength: 14
  });
  const entU = v.scene.createEntity('VecU');
  entU.addPrimitive(arrowU);

  // Vector V (Emerald)
  arrowV = new Arrow({
    start: [ORIGIN.x, ORIGIN.y],
    end: [ORIGIN.x + vecVx * VEC_SCALE, ORIGIN.y - vecVy * VEC_SCALE],
    color: '#34d399',
    width: 3.5,
    headLength: 14
  });
  const entV = v.scene.createEntity('VecV');
  entV.addPrimitive(arrowV);

  // Resultant Vector W = U + V (Amber)
  arrowW = new Arrow({
    start: [ORIGIN.x, ORIGIN.y],
    end: [ORIGIN.x + (vecUx + vecVx) * VEC_SCALE, ORIGIN.y - (vecUy + vecVy) * VEC_SCALE],
    color: '#f59e0b',
    width: 4,
    headLength: 16
  });
  const entW = v.scene.createEntity('VecW');
  entW.addPrimitive(arrowW);

  // Dynamic Labels
  labelU = v.text('u⃗', { fontSize: 14, color: '#38bdf8', fontWeight: '700' });
  labelV = v.text('v⃗', { fontSize: 14, color: '#34d399', fontWeight: '700' });
  labelW = v.text('w⃗ = u⃗ + v⃗', {
    fontSize: 14,
    color: '#fef3c7',
    background: 'rgba(245, 158, 11, 0.35)',
    padding: 4,
    fontWeight: '700'
  });

  updateVectorVisuals();
}

function updateVectorVisuals(): void {
  const uEndX = ORIGIN.x + vecUx * VEC_SCALE;
  const uEndY = ORIGIN.y - vecUy * VEC_SCALE;

  const vEndX = ORIGIN.x + vecVx * VEC_SCALE;
  const vEndY = ORIGIN.y - vecVy * VEC_SCALE;

  const wEndX = ORIGIN.x + (vecUx + vecVx) * VEC_SCALE;
  const wEndY = ORIGIN.y - (vecUy + vecVy) * VEC_SCALE;

  arrowU.end.set(uEndX, uEndY);
  arrowV.end.set(vEndX, vEndY);
  arrowW.end.set(wEndX, wEndY);

  // Ghost vectors completing parallelogram
  arrowGhostV.start.set(uEndX, uEndY);
  arrowGhostV.end.set(wEndX, wEndY);

  arrowGhostU.start.set(vEndX, vEndY);
  arrowGhostU.end.set(wEndX, wEndY);

  labelU.at(uEndX + 10, uEndY - 10);
  labelV.at(vEndX + 10, vEndY - 10);
  labelW.at(wEndX + 12, wEndY - 12);

  // Vector Math Telemetry
  const magU = Math.hypot(vecUx, vecUy);
  const magV = Math.hypot(vecVx, vecVy);
  const magW = Math.hypot(vecUx + vecVx, vecUy + vecVy);
  const dot = vecUx * vecVx + vecUy * vecVy;
  const cosTheta = Math.max(-1, Math.min(1, dot / (magU * magV || 1)));
  const angleDeg = (Math.acos(cosTheta) * 180) / Math.PI;

  hudExtra.innerHTML = `
    <div>|u⃗| = <span class="val" style="color: #38bdf8;">${magU.toFixed(2)}</span> | |v⃗| = <span class="val" style="color: #34d399;">${magV.toFixed(2)}</span></div>
    <div>|w⃗| = |u⃗+v⃗| = <span class="val" style="color: #f59e0b;">${magW.toFixed(2)}</span></div>
    <div>Dot Product u⃗·v⃗: <span class="val">${dot.toFixed(2)}</span></div>
    <div>Angle θ: <span class="val">${angleDeg.toFixed(1)}°</span></div>
  `;
}

function renderVectorControls(): void {
  controlsPanel.innerHTML = `
    <div style="font-size: 0.85rem; font-weight: 700; color: #38bdf8; margin-bottom: 12px;">Vector Components</div>

    <div class="param-group">
      <div class="param-label"><span>u⃗ = [ <b id="lbl-ux">${vecUx.toFixed(1)}</b>, <b id="lbl-uy">${vecUy.toFixed(1)}</b> ]</span></div>
      <input type="range" id="slider-ux" class="param-slider" min="-5" max="5" step="0.2" value="${vecUx}" />
      <input type="range" id="slider-uy" class="param-slider" min="-5" max="5" step="0.2" value="${vecUy}" style="margin-top: 4px;" />
    </div>

    <div class="param-group">
      <div class="param-label"><span>v⃗ = [ <b id="lbl-vx">${vecVx.toFixed(1)}</b>, <b id="lbl-vy">${vecVy.toFixed(1)}</b> ]</span></div>
      <input type="range" id="slider-vx" class="param-slider" min="-5" max="5" step="0.2" value="${vecVx}" style="accent-color: #34d399;" />
      <input type="range" id="slider-vy" class="param-slider" min="-5" max="5" step="0.2" value="${vecVy}" style="margin-top: 4px; accent-color: #34d399;" />
    </div>

    <div class="param-group">
      <div class="param-label"><span>Presets</span></div>
      <div class="presets-grid">
        <button class="btn-preset" id="p-ortho">Perpendicular (90°)</button>
        <button class="btn-preset" id="p-opp">Opposite (-u⃗)</button>
        <button class="btn-preset" id="p-equal">Symmetric</button>
        <button class="btn-preset" id="p-reset">Reset</button>
      </div>
    </div>
  `;

  document.getElementById('slider-ux')!.addEventListener('input', (e) => {
    vecUx = parseFloat((e.target as HTMLInputElement).value);
    document.getElementById('lbl-ux')!.textContent = vecUx.toFixed(1);
    updateVectorVisuals();
  });
  document.getElementById('slider-uy')!.addEventListener('input', (e) => {
    vecUy = parseFloat((e.target as HTMLInputElement).value);
    document.getElementById('lbl-uy')!.textContent = vecUy.toFixed(1);
    updateVectorVisuals();
  });
  document.getElementById('slider-vx')!.addEventListener('input', (e) => {
    vecVx = parseFloat((e.target as HTMLInputElement).value);
    document.getElementById('lbl-vx')!.textContent = vecVx.toFixed(1);
    updateVectorVisuals();
  });
  document.getElementById('slider-vy')!.addEventListener('input', (e) => {
    vecVy = parseFloat((e.target as HTMLInputElement).value);
    document.getElementById('lbl-vy')!.textContent = vecVy.toFixed(1);
    updateVectorVisuals();
  });

  document.getElementById('p-ortho')!.addEventListener('click', () => {
    vecUx = 3.0; vecUy = 0; vecVx = 0; vecVy = 3.0;
    renderVectorControls();
    updateVectorVisuals();
  });
  document.getElementById('p-opp')!.addEventListener('click', () => {
    vecUx = 3.0; vecUy = 2.0; vecVx = -3.0; vecVy = -2.0;
    renderVectorControls();
    updateVectorVisuals();
  });
  document.getElementById('p-equal')!.addEventListener('click', () => {
    vecUx = 2.5; vecUy = 2.5; vecVx = -2.5; vecVy = 2.5;
    renderVectorControls();
    updateVectorVisuals();
  });
  document.getElementById('p-reset')!.addEventListener('click', () => {
    vecUx = 3.5; vecUy = 1.8; vecVx = -1.2; vecVy = 3.0;
    renderVectorControls();
    updateVectorVisuals();
  });
}


// ==========================================
// MODULE 3: 2D MATRIX TRANSFORMATION
// ==========================================

// Matrix M = [ a, c ]
//            [ b, d ]
let matA = 1.0;
let matB = 0.0;
let matC = 0.0;
let matD = 1.0;

const GRID_EXTENT = 5;
const MATRIX_GRID_SCALE = 50;
const MATRIX_ORIGIN = { x: 640, y: 400 };

const matrixGridLines: Line[] = [];
let arrowBasisI: Arrow;
let arrowBasisJ: Arrow;
let labelBasisI: any;
let labelBasisJ: any;
let unitParallelogramLines: Line[] = [];

function setupMatrixScene(): void {
  v.scene.root.children.length = 0;

  v.text('2D Linear Matrix Transformation & Determinant', {
    fontSize: 20,
    fontWeight: '700',
    color: '#38bdf8'
  }).at(640, 48);

  v.text('M = [ a  c ] : transforms basis vectors î and ĵ, deforming all 2D space', {
    fontSize: 14,
    color: '#94a3b8'
  }).at(640, 76);

  // Allocate 22 grid lines (11 vertical, 11 horizontal)
  matrixGridLines.length = 0;
  for (let i = -GRID_EXTENT; i <= GRID_EXTENT; i++) {
    // vertical line
    const vLine = new Line({ start: [0, 0], end: [0, 0], color: 'rgba(71, 85, 105, 0.4)', width: i === 0 ? 2 : 1 });
    matrixGridLines.push(vLine);
    const vEnt = v.scene.createEntity(`MatVLine_${i}`);
    vEnt.addPrimitive(vLine);

    // horizontal line
    const hLine = new Line({ start: [0, 0], end: [0, 0], color: 'rgba(71, 85, 105, 0.4)', width: i === 0 ? 2 : 1 });
    matrixGridLines.push(hLine);
    const hEnt = v.scene.createEntity(`MatHLine_${i}`);
    hEnt.addPrimitive(hLine);
  }

  // 4 edges of transformed unit square
  unitParallelogramLines.length = 0;
  for (let i = 0; i < 4; i++) {
    const edge = new Line({ start: [0, 0], end: [0, 0], color: '#f59e0b', width: 2.5 });
    unitParallelogramLines.push(edge);
    const ent = v.scene.createEntity(`SquareEdge_${i}`);
    ent.addPrimitive(edge);
  }

  // Basis Vectors î' (Red/Amber) and ĵ' (Green/Cyan)
  arrowBasisI = new Arrow({
    start: [MATRIX_ORIGIN.x, MATRIX_ORIGIN.y],
    end: [0, 0],
    color: '#ef4444',
    width: 4,
    headLength: 14
  });
  const entI = v.scene.createEntity('BasisI');
  entI.addPrimitive(arrowBasisI);

  arrowBasisJ = new Arrow({
    start: [MATRIX_ORIGIN.x, MATRIX_ORIGIN.y],
    end: [0, 0],
    color: '#10b981',
    width: 4,
    headLength: 14
  });
  const entJ = v.scene.createEntity('BasisJ');
  entJ.addPrimitive(arrowBasisJ);

  labelBasisI = v.text("î' = [a, b]", { fontSize: 13, color: '#ef4444', fontWeight: '700' });
  labelBasisJ = v.text("ĵ' = [c, d]", { fontSize: 13, color: '#10b981', fontWeight: '700' });

  updateMatrixVisuals();
}

function transformPoint(x: number, y: number): [number, number] {
  // Apply matrix M:
  // x' = a*x + c*y
  // y' = b*x + d*y
  const transX = matA * x + matC * y;
  const transY = matB * x + matD * y;

  return [
    MATRIX_ORIGIN.x + transX * MATRIX_GRID_SCALE,
    MATRIX_ORIGIN.y - transY * MATRIX_GRID_SCALE
  ];
}

function updateMatrixVisuals(): void {
  // 1. Update Grid lines
  let idx = 0;
  for (let i = -GRID_EXTENT; i <= GRID_EXTENT; i++) {
    // Vertical line x = i, y from -GRID_EXTENT to +GRID_EXTENT
    const p1V = transformPoint(i, -GRID_EXTENT);
    const p2V = transformPoint(i, GRID_EXTENT);
    matrixGridLines[idx].start.set(p1V[0], p1V[1]);
    matrixGridLines[idx].end.set(p2V[0], p2V[1]);
    matrixGridLines[idx].stroke!.color = i === 0 ? '#94a3b8' : 'rgba(71, 85, 105, 0.45)';
    idx++;

    // Horizontal line y = i, x from -GRID_EXTENT to +GRID_EXTENT
    const p1H = transformPoint(-GRID_EXTENT, i);
    const p2H = transformPoint(GRID_EXTENT, i);
    matrixGridLines[idx].start.set(p1H[0], p1H[1]);
    matrixGridLines[idx].end.set(p2H[0], p2H[1]);
    matrixGridLines[idx].stroke!.color = i === 0 ? '#94a3b8' : 'rgba(71, 85, 105, 0.45)';
    idx++;
  }

  // 2. Update Transformed Unit Square
  const p00 = transformPoint(0, 0);
  const p10 = transformPoint(1, 0);
  const p11 = transformPoint(1, 1);
  const p01 = transformPoint(0, 1);

  unitParallelogramLines[0].start.set(p00[0], p00[1]);
  unitParallelogramLines[0].end.set(p10[0], p10[1]);

  unitParallelogramLines[1].start.set(p10[0], p10[1]);
  unitParallelogramLines[1].end.set(p11[0], p11[1]);

  unitParallelogramLines[2].start.set(p11[0], p11[1]);
  unitParallelogramLines[2].end.set(p01[0], p01[1]);

  unitParallelogramLines[3].start.set(p01[0], p01[1]);
  unitParallelogramLines[3].end.set(p00[0], p00[1]);

  // 3. Update Basis Vectors
  arrowBasisI.end.set(p10[0], p10[1]);
  arrowBasisJ.end.set(p01[0], p01[1]);

  labelBasisI.at(p10[0] + 15, p10[1]);
  labelBasisJ.at(p01[0], p01[1] - 15);

  // 4. Determinant Calculation
  const det = matA * matD - matB * matC;
  const isSingular = Math.abs(det) < 0.001;
  const isFlipped = det < 0;

  hudExtra.innerHTML = `
    <div>Matrix: <b>[ [${matA.toFixed(2)}, ${matC.toFixed(2)}], [${matB.toFixed(2)}, ${matD.toFixed(2)}] ]</b></div>
    <div>Determinant det(M): <span class="val" style="color: ${isSingular ? '#ef4444' : isFlipped ? '#f59e0b' : '#4ade80'};">${det.toFixed(2)}</span></div>
    <div>Area Scale: <span class="val">${Math.abs(det).toFixed(2)}x</span></div>
    ${isSingular ? '<div style="color: #ef4444; font-weight: 700;">⚠️ Singular: Space collapsed to a line!</div>' : ''}
    ${isFlipped ? '<div style="color: #f59e0b;">⚠️ Orientation reversed (Space flipped)!</div>' : ''}
  `;
}

function animateMatrixTransition(targetA: number, targetB: number, targetC: number, targetD: number): void {
  const startA = matA;
  const startB = matB;
  const startC = matC;
  const startD = matD;

  v.play(
    v.animate((progress) => {
      matA = startA + (targetA - startA) * progress;
      matB = startB + (targetB - startB) * progress;
      matC = startC + (targetC - startC) * progress;
      matD = startD + (targetD - startD) * progress;
      updateMatrixVisuals();
      renderMatrixControls();
    }, { duration: 1.0, easing: 'easeInOutCubic' })
  );
}

function renderMatrixControls(): void {
  controlsPanel.innerHTML = `
    <div style="font-size: 0.85rem; font-weight: 700; color: #38bdf8; margin-bottom: 12px;">Matrix Components</div>

    <div style="background: rgba(15, 23, 42, 0.7); padding: 8px; border-radius: 6px; margin-bottom: 12px; font-family: monospace; font-size: 0.85rem; text-align: center;">
      [ <span style="color: #ef4444;">${matA.toFixed(2)}</span> , <span style="color: #10b981;">${matC.toFixed(2)}</span> ]<br/>
      [ <span style="color: #ef4444;">${matB.toFixed(2)}</span> , <span style="color: #10b981;">${matD.toFixed(2)}</span> ]
    </div>

    <div class="param-group">
      <div class="param-label"><span>î' (Col 1): a = ${matA.toFixed(2)}, b = ${matB.toFixed(2)}</span></div>
      <input type="range" id="sl-a" class="param-slider" min="-2.5" max="2.5" step="0.1" value="${matA}" style="accent-color: #ef4444;" />
      <input type="range" id="sl-b" class="param-slider" min="-2.5" max="2.5" step="0.1" value="${matB}" style="margin-top: 4px; accent-color: #ef4444;" />
    </div>

    <div class="param-group">
      <div class="param-label"><span>ĵ' (Col 2): c = ${matC.toFixed(2)}, d = ${matD.toFixed(2)}</span></div>
      <input type="range" id="sl-c" class="param-slider" min="-2.5" max="2.5" step="0.1" value="${matC}" style="accent-color: #10b981;" />
      <input type="range" id="sl-d" class="param-slider" min="-2.5" max="2.5" step="0.1" value="${matD}" style="margin-top: 4px; accent-color: #10b981;" />
    </div>

    <div class="param-group">
      <div class="param-label"><span>Transform Presets</span></div>
      <div class="presets-grid">
        <button class="btn-preset" id="pm-ident">Identity</button>
        <button class="btn-preset" id="pm-rot45">Rotate 45°</button>
        <button class="btn-preset" id="pm-rot90">Rotate 90°</button>
        <button class="btn-preset" id="pm-shearx">Shear X</button>
        <button class="btn-preset" id="pm-sheary">Shear Y</button>
        <button class="btn-preset" id="pm-scale">Non-Uniform Scale</button>
        <button class="btn-preset" id="pm-reflect">Reflection</button>
        <button class="btn-preset" id="pm-collapse">Singular (det=0)</button>
      </div>
    </div>

    <button class="btn-action" id="btn-animate-matrix">✨ Animate from Identity</button>
  `;

  document.getElementById('sl-a')!.addEventListener('input', (e) => {
    matA = parseFloat((e.target as HTMLInputElement).value);
    updateMatrixVisuals();
  });
  document.getElementById('sl-b')!.addEventListener('input', (e) => {
    matB = parseFloat((e.target as HTMLInputElement).value);
    updateMatrixVisuals();
  });
  document.getElementById('sl-c')!.addEventListener('input', (e) => {
    matC = parseFloat((e.target as HTMLInputElement).value);
    updateMatrixVisuals();
  });
  document.getElementById('sl-d')!.addEventListener('input', (e) => {
    matD = parseFloat((e.target as HTMLInputElement).value);
    updateMatrixVisuals();
  });

  // Presets
  document.getElementById('pm-ident')!.addEventListener('click', () => animateMatrixTransition(1, 0, 0, 1));
  document.getElementById('pm-rot45')!.addEventListener('click', () => animateMatrixTransition(Math.cos(Math.PI/4), Math.sin(Math.PI/4), -Math.sin(Math.PI/4), Math.cos(Math.PI/4)));
  document.getElementById('pm-rot90')!.addEventListener('click', () => animateMatrixTransition(0, 1, -1, 0));
  document.getElementById('pm-shearx')!.addEventListener('click', () => animateMatrixTransition(1, 0, 1.2, 1));
  document.getElementById('pm-sheary')!.addEventListener('click', () => animateMatrixTransition(1, 1.2, 0, 1));
  document.getElementById('pm-scale')!.addEventListener('click', () => animateMatrixTransition(1.8, 0, 0, 0.6));
  document.getElementById('pm-reflect')!.addEventListener('click', () => animateMatrixTransition(-1, 0, 0, 1));
  document.getElementById('pm-collapse')!.addEventListener('click', () => animateMatrixTransition(1.2, 0.6, 1.2, 0.6));

  document.getElementById('btn-animate-matrix')!.addEventListener('click', () => {
    const curA = matA, curB = matB, curC = matC, curD = matD;
    matA = 1; matB = 0; matC = 0; matD = 1;
    animateMatrixTransition(curA, curB, curC, curD);
  });
}


// ==========================================
// MODULE 4: FOURIER SERIES WAVE SYNTHESIS
// ==========================================

let fourierWaveform: 'square' | 'sawtooth' | 'triangle' = 'square';
let fourierHarmonics = 5;
let fourierSpeed = 1.4;
let fourierShowEpicycles = true;
let fourierIsPlaying = true;
let fourierTime = 0;
const fourierHistory: number[] = [];
const FOURIER_MAX_HISTORY = 240;

interface EpicyclePrimitiveGroup {
  circleEntity: Entity;
  circle: Circle;
  line: Line;
}
const fourierEpicycles: EpicyclePrimitiveGroup[] = [];
let fourierLaserLine: Line | null = null;
const fourierWaveSegments: Line[] = [];

function getHarmonicInfo(n: number): { k: number; amp: number } {
  if (fourierWaveform === 'square') {
    const k = 2 * n - 1;
    const amp = 4 / (Math.PI * k);
    return { k, amp };
  } else if (fourierWaveform === 'sawtooth') {
    const k = n;
    const amp = (2 * Math.pow(-1, n + 1)) / (Math.PI * k);
    return { k, amp };
  } else {
    const k = 2 * n - 1;
    const amp = (8 * Math.pow(-1, (k - 1) / 2)) / (Math.PI * Math.PI * k * k);
    return { k, amp };
  }
}

function setupFourierScene(): void {
  v.scene.root.children.length = 0;
  fourierHistory.length = 0;
  fourierTime = 0;

  v.text('Fourier Series: Harmonic Wave Synthesis', {
    fontSize: 20,
    fontWeight: '700',
    color: '#c084fc'
  }).at(640, 48);

  v.text('f(t) = ∑ bn · sin(n·ωt) : Multiple harmonic sine waves combining into complex waveforms', {
    fontSize: 14,
    color: '#94a3b8'
  }).at(640, 76);

  // Left Container: Phasor Circles
  v.rectangle({
    width: 420,
    height: 520,
    fill: 'rgba(15, 23, 42, 0.4)',
    stroke: '#1e293b',
    strokeWidth: 1.5,
    cornerRadius: 10
  }).at(260, 390);

  v.text('ROTATING PHASORS (EPICYCLES)', {
    fontSize: 12,
    fontWeight: '700',
    color: '#38bdf8'
  }).at(80, 155);

  // Right Container: Synthesized Wave
  v.rectangle({
    width: 700,
    height: 520,
    fill: 'rgba(15, 23, 42, 0.4)',
    stroke: '#1e293b',
    strokeWidth: 1.5,
    cornerRadius: 10
  }).at(880, 390);

  v.text('SYNTHESIZED TIME-DOMAIN WAVEFORM', {
    fontSize: 12,
    fontWeight: '700',
    color: '#f43f5e'
  }).at(560, 155);

  // Cross axes for epicycles
  v.line({ start: [70, 390], end: [450, 390], color: 'rgba(71, 85, 105, 0.35)', width: 1 });
  v.line({ start: [260, 200], end: [260, 580], color: 'rgba(71, 85, 105, 0.35)', width: 1 });

  // Right axes for waveform
  v.line({ start: [550, 390], end: [1210, 390], color: 'rgba(71, 85, 105, 0.5)', width: 1.5 });
  v.line({ start: [550, 280], end: [1210, 280], color: 'rgba(51, 65, 85, 0.35)', width: 1, dash: [4, 4] });
  v.line({ start: [550, 500], end: [1210, 500], color: 'rgba(51, 65, 85, 0.35)', width: 1, dash: [4, 4] });
  v.text('+1.0', { fontSize: 10, color: '#64748b' }).at(530, 284);
  v.text('-1.0', { fontSize: 10, color: '#64748b' }).at(530, 504);
  v.text('0.0', { fontSize: 10, color: '#64748b' }).at(534, 394);

  // Allocate 15 Epicycles
  fourierEpicycles.length = 0;
  const colors = ['#38bdf8', '#34d399', '#f59e0b', '#ec4899', '#a855f7', '#60a5fa', '#f97316'];
  for (let i = 0; i < 15; i++) {
    const col = colors[i % colors.length];
    const circle = new Circle({
      radius: 10,
      fill: null,
      stroke: col,
      strokeWidth: 1.2
    });
    const line = new Line({
      start: [0, 0],
      end: [0, 0],
      color: col,
      width: 2
    });

    const cEnt = v.scene.createEntity(`F_EpiCirc_${i}`);
    cEnt.addPrimitive(circle);
    const lEnt = v.scene.createEntity(`F_EpiLine_${i}`);
    lEnt.addPrimitive(line);

    fourierEpicycles.push({ circleEntity: cEnt, circle, line });
  }

  fourierLaserLine = new Line({
    start: [260, 390],
    end: [550, 390],
    color: 'rgba(244, 63, 94, 0.65)',
    width: 1.5,
    dash: [4, 4]
  });
  const laserEnt = v.scene.createEntity('F_Laser');
  laserEnt.addPrimitive(fourierLaserLine);

  fourierWaveSegments.length = 0;
  for (let i = 0; i < FOURIER_MAX_HISTORY - 1; i++) {
    const seg = new Line({
      start: [550, 390],
      end: [550, 390],
      color: '#f43f5e',
      width: 2.6
    });
    fourierWaveSegments.push(seg);
    const ent = v.scene.createEntity(`F_WaveSeg_${i}`);
    ent.addPrimitive(seg);
  }

  updateFourierVisuals();
}

function updateFourierTick(dt: number): void {
  fourierTime += dt * fourierSpeed * 2.0;

  let yVal = 0;
  for (let n = 1; n <= fourierHarmonics; n++) {
    const { k, amp } = getHarmonicInfo(n);
    yVal += amp * Math.sin(k * fourierTime);
  }

  fourierHistory.unshift(yVal);
  if (fourierHistory.length > FOURIER_MAX_HISTORY) {
    fourierHistory.pop();
  }

  updateFourierVisuals();
}

function updateFourierVisuals(): void {
  const EPI_X = 260;
  const EPI_Y = 390;
  const SCALE = 110;

  let curX = EPI_X;
  let curY = EPI_Y;

  for (let i = 0; i < 15; i++) {
    const pair = fourierEpicycles[i];
    if (i < fourierHarmonics && fourierShowEpicycles) {
      const n = i + 1;
      const { k, amp } = getHarmonicInfo(n);
      const radius = Math.abs(amp) * SCALE;
      const angle = k * fourierTime;

      pair.circle.radius = radius;
      pair.circle.visible = true;
      pair.circleEntity.transform.setPosition(curX, curY);

      const nextX = curX + radius * Math.cos(angle);
      const nextY = curY - radius * Math.sin(angle);

      pair.line.start.set(curX, curY);
      pair.line.end.set(nextX, nextY);
      pair.line.visible = true;

      curX = nextX;
      curY = nextY;
    } else {
      pair.circle.visible = false;
      pair.line.visible = false;
    }
  }

  if (fourierLaserLine) {
    fourierLaserLine.start.set(curX, curY);
    fourierLaserLine.end.set(550, curY);
    fourierLaserLine.visible = fourierShowEpicycles;
  }

  const WAVE_X = 550;
  const DX = 650 / (FOURIER_MAX_HISTORY - 1);
  for (let i = 0; i < fourierWaveSegments.length; i++) {
    const seg = fourierWaveSegments[i];
    if (i < fourierHistory.length - 1) {
      const x0 = WAVE_X + i * DX;
      const y0 = 390 - fourierHistory[i] * SCALE;
      const x1 = WAVE_X + (i + 1) * DX;
      const y1 = 390 - fourierHistory[i + 1] * SCALE;

      seg.start.set(x0, y0);
      seg.end.set(x1, y1);
      seg.visible = true;
    } else {
      seg.visible = false;
    }
  }

  hudExtra.innerHTML = `
    Waveform: <span class="val" style="color: #c084fc;">${fourierWaveform.toUpperCase()}</span> |
    Harmonics: <span class="val">${fourierHarmonics}</span> |
    Instantaneous y(t): <span class="val">${(fourierHistory[0] ?? 0).toFixed(3)}</span>
  `;
}

function renderFourierControls(): void {
  controlsPanel.innerHTML = `
    <div class="panel-section-title">Harmonic Waveform</div>
    <select id="sel-fourier-wave" style="margin-bottom: 12px;">
      <option value="square" ${fourierWaveform === 'square' ? 'selected' : ''}>Square Wave (Odd Harmonics)</option>
      <option value="sawtooth" ${fourierWaveform === 'sawtooth' ? 'selected' : ''}>Sawtooth Wave (All Harmonics)</option>
      <option value="triangle" ${fourierWaveform === 'triangle' ? 'selected' : ''}>Triangle Wave (1/n² Falloff)</option>
    </select>

    <div class="param-group">
      <div class="param-label">
        <span>Harmonics (N):</span>
        <span class="val" id="val-fourier-n">${fourierHarmonics}</span>
      </div>
      <input type="range" id="sl-fourier-n" class="param-slider" min="1" max="15" step="1" value="${fourierHarmonics}" />
    </div>

    <div class="param-group">
      <div class="param-label">
        <span>Wave Frequency / Speed:</span>
        <span class="val" id="val-fourier-speed">${fourierSpeed.toFixed(1)}x</span>
      </div>
      <input type="range" id="sl-fourier-speed" class="param-slider" min="0.5" max="3.0" step="0.1" value="${fourierSpeed}" />
    </div>

    <div style="margin-top: 10px; display: flex; flex-direction: column; gap: 8px;">
      <label style="display: flex; align-items: center; gap: 8px; font-size: 0.76rem; color: #cbd5e1; cursor: pointer;">
        <input type="checkbox" id="chk-fourier-epi" ${fourierShowEpicycles ? 'checked' : ''} style="accent-color: #c084fc;" />
        <span>Show Rotating Phasors (Epicycles)</span>
      </label>
    </div>

    <button class="btn-action" id="btn-fourier-play" style="margin-top: 14px; background: #9333ea; border-color: #c084fc;">
      ${fourierIsPlaying ? 'Pause Animation' : 'Resume Animation'}
    </button>
  `;

  document.getElementById('sel-fourier-wave')!.addEventListener('change', (e) => {
    fourierWaveform = (e.target as HTMLSelectElement).value as any;
    fourierHistory.length = 0;
    updateFourierVisuals();
  });

  document.getElementById('sl-fourier-n')!.addEventListener('input', (e) => {
    fourierHarmonics = parseInt((e.target as HTMLInputElement).value, 10);
    document.getElementById('val-fourier-n')!.textContent = `${fourierHarmonics}`;
    fourierHistory.length = 0;
    updateFourierVisuals();
  });

  document.getElementById('sl-fourier-speed')!.addEventListener('input', (e) => {
    fourierSpeed = parseFloat((e.target as HTMLInputElement).value);
    document.getElementById('val-fourier-speed')!.textContent = `${fourierSpeed.toFixed(1)}x`;
  });

  document.getElementById('chk-fourier-epi')!.addEventListener('change', (e) => {
    fourierShowEpicycles = (e.target as HTMLInputElement).checked;
    updateFourierVisuals();
  });

  const btnPlay = document.getElementById('btn-fourier-play')!;
  btnPlay.addEventListener('click', () => {
    fourierIsPlaying = !fourierIsPlaying;
    btnPlay.textContent = fourierIsPlaying ? 'Pause Animation' : 'Resume Animation';
  });
}


// ==========================================
// MODULE 5: AREA UNDER SURFACE (MULTIVARIABLE)
// ==========================================

let surfaceRes = 8; // NxN cuboids for discrete Riemann sum
let surfaceYaw = 42; // degrees azimuth
let surfacePitch = 30; // degrees elevation
let surfaceZoom = 1.0;
let surfacePanX = 0; // Screen-space Pan X offset (free move)
let surfacePanY = 0; // Screen-space Pan Y offset (free move)
let surfaceInteractionMode: 'orbit' | 'pan' = 'orbit'; // Left-drag behavior
let surfaceEnableLighting = true; // 3D hillshade diffuse lighting
let surfaceAutoRotate = false;
let surfaceSweepSlicing = false;
let surfaceSliceTime = 0;
type SurfaceMode = 'gradient_surface' | 'fubini_surface' | 'gradient_mesh' | 'both' | 'cuboids' | 'wireframe';
let surfaceMode: SurfaceMode = 'gradient_surface'; // Default to pure gradient surface view
let surfaceFunctionType: 'wave' | 'paraboloid' | 'saddle' | 'gaussian' = 'wave';
let surfaceColormap: 'spectrum' | 'viridis' | 'plasma' | 'ocean' | 'sunset' = 'spectrum';
let surfaceSliceAxis: 'y' | 'x' = 'y';
let surfaceSlicePos = 0.0; // Slicing plane coordinate in [-2.4, 2.4]

// Centralized 3D Camera instance
const surfaceCamera = new Camera3D({
  yaw: 42,
  pitch: 30,
  scale: 54,
  zoom: 1.0,
  center: [580, 410]
});

function syncCameraFromVars(): void {
  surfaceCamera.yaw = surfaceYaw;
  surfaceCamera.pitch = surfacePitch;
  surfaceCamera.panX = surfacePanX;
  surfaceCamera.panY = surfacePanY;
  surfaceCamera.zoom = surfaceZoom;
}

function syncVarsFromCamera(): void {
  surfaceYaw = surfaceCamera.yaw;
  surfacePitch = surfaceCamera.pitch;
  surfacePanX = surfaceCamera.panX;
  surfacePanY = surfaceCamera.panY;
  surfaceZoom = surfaceCamera.zoom;
}

function surfaceFunc(x: number, y: number): number {
  switch (surfaceFunctionType) {
    case 'wave':
      return Math.max(0.08, 1.35 + 0.75 * Math.sin(x) * Math.cos(y) + 0.3 * Math.cos(1.2 * x));
    case 'paraboloid':
      return Math.max(0.08, 2.6 - 0.28 * (x * x + y * y));
    case 'saddle':
      return Math.max(0.08, 1.45 + 0.32 * (x * x - y * y));
    case 'gaussian':
      return Math.max(0.08, 2.4 * Math.exp(-(x * x + y * y) / 2.6));
  }
}

function surfaceExactVolume(): number {
  switch (surfaceFunctionType) {
    case 'wave':
      return 34.35;
    case 'paraboloid':
      return 37.12;
    case 'saddle':
      return 36.25;
    case 'gaussian':
      return 19.82;
  }
}

function surfaceZRange(): [number, number] {
  switch (surfaceFunctionType) {
    case 'wave': return [0.3, 2.4];
    case 'paraboloid': return [0.1, 2.6];
    case 'saddle': return [0.1, 2.8];
    case 'gaussian': return [0.08, 2.4];
  }
}

function getAltitudeColormap(t: number, normal?: [number, number, number], alpha = 0.88): { fill: string; stroke: string } {
  const ct = Math.max(0, Math.min(1, t));
  let rgb = Colormap.sampleRgb(surfaceColormap, ct);

  // Apply 3D volumetric hillshade lighting if normal is provided
  if (surfaceEnableLighting && normal) {
    // Light vector pointing down-right towards surface
    const lx = 0.42, ly = -0.56, lz = 0.71;
    const dot = normal[0] * lx + normal[1] * ly + normal[2] * lz;
    const factor = Math.max(0.42, Math.min(1.22, 0.75 + 0.38 * dot));
    rgb = [
      Math.min(255, Math.round(rgb[0] * factor)),
      Math.min(255, Math.round(rgb[1] * factor)),
      Math.min(255, Math.round(rgb[2] * factor))
    ];
  }

  const fill = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(2)})`;
  const stroke = `rgba(${Math.min(255, rgb[0] + 30)}, ${Math.min(255, rgb[1] + 30)}, ${Math.min(255, rgb[2] + 30)}, ${(alpha * 0.9).toFixed(2)})`;
  return { fill, stroke };
}

// Surface Quad Mesh (16x16 = 256 gradient facets for ultra-smooth gradients)
const SURFACE_QUAD_RES = 16;
const surfaceQuadPolygons: Polygon[] = [];

// 3D Riemann Cuboids
interface CuboidEdgeGroup {
  topLines: Line[];
  pillarLines: Line[];
}
const cuboidEdgeGroups: CuboidEdgeGroup[] = [];

// Surface Wireframe Lattice
const MESH_GRID_LINES = 11;
const MESH_SEGS_PER_LINE = 16;
const surfaceWireLines: Line[] = [];

// 3D Coordinate Axes and Ground Box
let axisLineX: Line;
let axisLineY: Line;
let axisLineZ: Line;
let axisLabelX: any;
let axisLabelY: any;
let axisLabelZ: any;
const groundBoxLines: Line[] = [];

// Fubini Slicing Plane Polygon & Highlight Curve
let fubiniSlicePolygon: Polygon;
const fubiniIntersectionLines: Line[] = [];
let fubiniBaseLine: Line;

function projectSurfacePoint(x: number, y: number, z: number): [number, number, number] {
  syncCameraFromVars();
  return surfaceCamera.project(x, y, z);
}

function setupSurfaceScene(): void {
  v.scene.root.children.length = 0;

  v.text('Multivariable Calculus: Area & Volume Under Surface', {
    fontSize: 20,
    fontWeight: '700',
    color: '#38bdf8'
  }).at(640, 48);

  v.text('∬_R f(x, y) dA : Gradient Colored Surface  •  Fubini Iterated Slicing: ∬ f dA = ∫ A(y) dy', {
    fontSize: 14,
    fontWeight: '600',
    color: '#94a3b8'
  }).at(640, 76);

  // 1. Allocate Ground Bounding Box (4 lines on z=0)
  groundBoxLines.length = 0;
  for (let i = 0; i < 4; i++) {
    const l = new Line({ start: [0, 0], end: [0, 0], color: 'rgba(71, 85, 105, 0.45)', width: 1.5 });
    groundBoxLines.push(l);
    const ent = v.scene.createEntity(`SurfGround_${i}`);
    ent.addPrimitive(l);
  }

  // 2. Allocate 3D Coordinate Axes
  axisLineX = new Line({ start: [0, 0], end: [0, 0], color: '#f43f5e', width: 2.2 });
  const entAxX = v.scene.createEntity('SurfAxX');
  entAxX.addPrimitive(axisLineX);
  axisLabelX = v.text('+X', { fontSize: 13, fontWeight: '700', color: '#f43f5e' });

  axisLineY = new Line({ start: [0, 0], end: [0, 0], color: '#10b981', width: 2.2 });
  const entAxY = v.scene.createEntity('SurfAxY');
  entAxY.addPrimitive(axisLineY);
  axisLabelY = v.text('+Y', { fontSize: 13, fontWeight: '700', color: '#10b981' });

  axisLineZ = new Line({ start: [0, 0], end: [0, 0], color: '#38bdf8', width: 2.5 });
  const entAxZ = v.scene.createEntity('SurfAxZ');
  entAxZ.addPrimitive(axisLineZ);
  axisLabelZ = v.text('+Z = f(x, y)', { fontSize: 13, fontWeight: '700', color: '#38bdf8', align: 'center' });

  // 3. Allocate 144 Gradient Surface Quad Polygons (12x12)
  surfaceQuadPolygons.length = 0;
  const totalQuads = SURFACE_QUAD_RES * SURFACE_QUAD_RES;
  for (let q = 0; q < totalQuads; q++) {
    const poly = new Polygon({
      points: [[0, 0], [0, 0], [0, 0], [0, 0]],
      fill: 'rgba(56, 189, 248, 0.8)',
      stroke: 'rgba(255, 255, 255, 0.2)',
      strokeWidth: 0.8
    });
    surfaceQuadPolygons.push(poly);
    const ent = v.scene.createEntity(`SurfQuad_${q}`);
    ent.addPrimitive(poly);
  }

  // 4. Allocate Fubini Slicing Plane Polygon & Top Glowing Intersection Curve
  fubiniSlicePolygon = new Polygon({
    points: [],
    fill: 'rgba(245, 158, 11, 0.48)',
    stroke: '#fbbf24',
    strokeWidth: 1.5
  });
  const fubPolyEnt = v.scene.createEntity('FubiniSlicePoly');
  fubPolyEnt.addPrimitive(fubiniSlicePolygon);

  fubiniBaseLine = new Line({ start: [0, 0], end: [0, 0], color: '#f59e0b', width: 2.5 });
  const fubBaseEnt = v.scene.createEntity('FubiniBaseLine');
  fubBaseEnt.addPrimitive(fubiniBaseLine);

  fubiniIntersectionLines.length = 0;
  for (let s = 0; s < 20; s++) {
    const l = new Line({ start: [0, 0], end: [0, 0], color: '#fde047', width: 3.2, cap: 'round' });
    fubiniIntersectionLines.push(l);
    const ent = v.scene.createEntity(`FubInterSeg_${s}`);
    ent.addPrimitive(l);
  }

  // 5. Allocate Cuboid Lines (up to 14x14 = 196 cuboids)
  cuboidEdgeGroups.length = 0;
  const maxCuboids = 14 * 14;
  for (let k = 0; k < maxCuboids; k++) {
    const topLines: Line[] = [];
    for (let e = 0; e < 4; e++) {
      const l = new Line({ start: [0, 0], end: [0, 0], color: '#38bdf8', width: 1.5 });
      topLines.push(l);
      const ent = v.scene.createEntity(`CubTop_${k}_${e}`);
      ent.addPrimitive(l);
    }
    const pillarLines: Line[] = [];
    for (let p = 0; p < 3; p++) {
      const l = new Line({ start: [0, 0], end: [0, 0], color: 'rgba(56, 189, 248, 0.4)', width: 1 });
      pillarLines.push(l);
      const ent = v.scene.createEntity(`CubPil_${k}_${p}`);
      ent.addPrimitive(l);
    }
    cuboidEdgeGroups.push({ topLines, pillarLines });
  }

  // 6. Allocate Surface Wireframe Lattice Lines
  surfaceWireLines.length = 0;
  const totalWireSegs = 2 * MESH_GRID_LINES * MESH_SEGS_PER_LINE;
  for (let s = 0; s < totalWireSegs; s++) {
    const l = new Line({ start: [0, 0], end: [0, 0], color: 'rgba(56, 189, 248, 0.65)', width: 1.2 });
    surfaceWireLines.push(l);
    const ent = v.scene.createEntity(`SurfWire_${s}`);
    ent.addPrimitive(l);
  }

  updateSurfaceVisuals();
}

function updateSurfaceTick(dt: number): void {
  if (surfaceAutoRotate) {
    surfaceYaw = (surfaceYaw + dt * 24) % 360;
    const valYaw = document.getElementById('val-surf-yaw');
    if (valYaw) valYaw.textContent = `${surfaceYaw.toFixed(0)}°`;
    const slYaw = document.getElementById('sl-surf-yaw') as HTMLInputElement | null;
    if (slYaw) slYaw.value = `${surfaceYaw.toFixed(0)}`;
  }

  if (surfaceSweepSlicing) {
    surfaceSliceTime += dt * 1.6;
    surfaceSlicePos = 2.3 * Math.sin(surfaceSliceTime);
    const valSlice = document.getElementById('val-surf-slice');
    if (valSlice) valSlice.textContent = surfaceSlicePos.toFixed(2);
    const slSlice = document.getElementById('sl-surf-slice') as HTMLInputElement | null;
    if (slSlice) slSlice.value = `${surfaceSlicePos.toFixed(2)}`;
  }

  updateSurfaceVisuals();
}

function updateSurfaceVisuals(): void {
  // 1. Update Ground Box
  const gb0 = projectSurfacePoint(-2.5, -2.5, 0);
  const gb1 = projectSurfacePoint(2.5, -2.5, 0);
  const gb2 = projectSurfacePoint(2.5, 2.5, 0);
  const gb3 = projectSurfacePoint(-2.5, 2.5, 0);

  groundBoxLines[0].start.set(gb0[0], gb0[1]);
  groundBoxLines[0].end.set(gb1[0], gb1[1]);
  groundBoxLines[1].start.set(gb1[0], gb1[1]);
  groundBoxLines[1].end.set(gb2[0], gb2[1]);
  groundBoxLines[2].start.set(gb2[0], gb2[1]);
  groundBoxLines[2].end.set(gb3[0], gb3[1]);
  groundBoxLines[3].start.set(gb3[0], gb3[1]);
  groundBoxLines[3].end.set(gb0[0], gb0[1]);

  // 2. Update Coordinate Axes
  const o = projectSurfacePoint(0, 0, 0);
  const axX = projectSurfacePoint(3.1, 0, 0);
  const axY = projectSurfacePoint(0, 3.1, 0);
  const axZ = projectSurfacePoint(0, 0, 3.0);

  axisLineX.start.set(o[0], o[1]);
  axisLineX.end.set(axX[0], axX[1]);
  if (axisLabelX) axisLabelX.at(axX[0] + 10, axX[1] + 8);

  axisLineY.start.set(o[0], o[1]);
  axisLineY.end.set(axY[0], axY[1]);
  if (axisLabelY) axisLabelY.at(axY[0] - 12, axY[1] + 8);

  axisLineZ.start.set(o[0], o[1]);
  axisLineZ.end.set(axZ[0], axZ[1]);
  if (axisLabelZ) axisLabelZ.at(axZ[0], axZ[1] - 16);

  // 3. Render Gradient-Colored Surface Quads
  const showGradientSurface = surfaceMode === 'fubini_surface' || surfaceMode === 'gradient_surface' || surfaceMode === 'gradient_mesh';
  const isFubiniActive = surfaceMode === 'fubini_surface';
  const isPureGradient = surfaceMode === 'gradient_surface';
  const quadAlpha = isFubiniActive ? 0.65 : (isPureGradient ? 0.96 : 0.88);
  const [minZ, maxZ] = surfaceZRange();

  if (showGradientSurface) {
    const qdx = 5.0 / SURFACE_QUAD_RES;
    const qdy = 5.0 / SURFACE_QUAD_RES;

    interface QuadSortData {
      depth: number;
      pts: [number, number][];
      color: { fill: string; stroke: string };
    }
    const quads: QuadSortData[] = [];

    for (let qi = 0; qi < SURFACE_QUAD_RES; qi++) {
      const qx0 = -2.5 + qi * qdx;
      const qx1 = qx0 + qdx;

      for (let qj = 0; qj < SURFACE_QUAD_RES; qj++) {
        const qy0 = -2.5 + qj * qdy;
        const qy1 = qy0 + qdy;

        const z00 = surfaceFunc(qx0, qy0);
        const z10 = surfaceFunc(qx1, qy0);
        const z11 = surfaceFunc(qx1, qy1);
        const z01 = surfaceFunc(qx0, qy1);
        const zAvg = (z00 + z10 + z11 + z01) * 0.25;

        // 3D Quad normal calculation for realistic hillshade lighting
        const uZ = z10 - z00;
        const vZ = z01 - z00;
        let nx = -uZ * qdy;
        let ny = -qdx * vZ;
        let nz = qdx * qdy;
        const nLen = Math.hypot(nx, ny, nz) || 1;
        nx /= nLen; ny /= nLen; nz /= nLen;

        const p00 = projectSurfacePoint(qx0, qy0, z00);
        const p10 = projectSurfacePoint(qx1, qy0, z10);
        const p11 = projectSurfacePoint(qx1, qy1, z11);
        const p01 = projectSurfacePoint(qx0, qy1, z01);

        const avgDepth = (p00[2] + p10[2] + p11[2] + p01[2]) * 0.25;
        const normZ = (zAvg - minZ) / Math.max(0.01, maxZ - minZ);
        const color = getAltitudeColormap(normZ, [nx, ny, nz], quadAlpha);

        quads.push({
          depth: avgDepth,
          pts: [
            [p00[0], p00[1]],
            [p10[0], p10[1]],
            [p11[0], p11[1]],
            [p01[0], p01[1]]
          ],
          color
        });
      }
    }

    // Painter's algorithm sort back-to-front
    quads.sort((a, b) => a.depth - b.depth);

    for (let k = 0; k < surfaceQuadPolygons.length; k++) {
      const poly = surfaceQuadPolygons[k];
      if (k < quads.length) {
        const q = quads[k];
        poly.setPoints(q.pts);
        if (poly.fill) poly.fill.color = q.color.fill;
        if (poly.stroke) {
          if (isPureGradient) {
            poly.stroke.color = 'rgba(255, 255, 255, 0.12)';
            poly.stroke.width = 0.35;
          } else {
            poly.stroke.color = q.color.stroke;
            poly.stroke.width = isFubiniActive ? 0.45 : 0.8;
          }
        }
        poly.visible = true;
      } else {
        poly.visible = false;
      }
    }
  } else {
    surfaceQuadPolygons.forEach(p => p.visible = false);
  }

  // 4. Render Full Surface + Fubini Slicing Plane
  if (isFubiniActive) {
    const isYSlice = surfaceSliceAxis === 'y';
    const sPos = surfaceSlicePos;
    const NUM_SLICE_SEGS = 20;
    const dS = 5.0 / NUM_SLICE_SEGS;

    // Plane polygon points: bottom-right, bottom-left, then follow surface curve left-to-right
    const planePoints: [number, number][] = [];

    if (isYSlice) {
      // Bottom corners on ground z = 0
      const bLeft = projectSurfacePoint(-2.5, sPos, 0);
      const bRight = projectSurfacePoint(2.5, sPos, 0);
      planePoints.push([bRight[0], bRight[1]]);
      planePoints.push([bLeft[0], bLeft[1]]);

      // Top curve points from x = -2.5 to x = +2.5
      let sliceArea = 0;
      for (let s = 0; s <= NUM_SLICE_SEGS; s++) {
        const cx = -2.5 + s * dS;
        const cz = surfaceFunc(cx, sPos);
        const pt = projectSurfacePoint(cx, sPos, cz);
        planePoints.push([pt[0], pt[1]]);

        if (s < NUM_SLICE_SEGS) {
          const midX = cx + dS * 0.5;
          sliceArea += surfaceFunc(midX, sPos) * dS;
          const nextPt = projectSurfacePoint(cx + dS, sPos, surfaceFunc(cx + dS, sPos));
          const line = fubiniIntersectionLines[s];
          line.start.set(pt[0], pt[1]);
          line.end.set(nextPt[0], nextPt[1]);
          line.stroke!.color = '#fde047';
          line.stroke!.width = 3.4;
          line.visible = true;
        }
      }

      fubiniBaseLine.start.set(bLeft[0], bLeft[1]);
      fubiniBaseLine.end.set(bRight[0], bRight[1]);
      fubiniBaseLine.visible = true;

      fubiniSlicePolygon.setPoints(planePoints);
      fubiniSlicePolygon.visible = true;

      const valArea = document.getElementById('val-surf-slice-area');
      if (valArea) valArea.textContent = sliceArea.toFixed(3);
    } else {
      // Slicing along X: x = sPos, y varies
      const bLeft = projectSurfacePoint(sPos, -2.5, 0);
      const bRight = projectSurfacePoint(sPos, 2.5, 0);
      planePoints.push([bRight[0], bRight[1]]);
      planePoints.push([bLeft[0], bLeft[1]]);

      let sliceArea = 0;
      for (let s = 0; s <= NUM_SLICE_SEGS; s++) {
        const cy = -2.5 + s * dS;
        const cz = surfaceFunc(sPos, cy);
        const pt = projectSurfacePoint(sPos, cy, cz);
        planePoints.push([pt[0], pt[1]]);

        if (s < NUM_SLICE_SEGS) {
          const midY = cy + dS * 0.5;
          sliceArea += surfaceFunc(sPos, midY) * dS;
          const nextPt = projectSurfacePoint(sPos, cy + dS, surfaceFunc(sPos, cy + dS));
          const line = fubiniIntersectionLines[s];
          line.start.set(pt[0], pt[1]);
          line.end.set(nextPt[0], nextPt[1]);
          line.stroke!.color = '#fde047';
          line.stroke!.width = 3.4;
          line.visible = true;
        }
      }

      fubiniBaseLine.start.set(bLeft[0], bLeft[1]);
      fubiniBaseLine.end.set(bRight[0], bRight[1]);
      fubiniBaseLine.visible = true;

      fubiniSlicePolygon.setPoints(planePoints);
      fubiniSlicePolygon.visible = true;

      const valArea = document.getElementById('val-surf-slice-area');
      if (valArea) valArea.textContent = sliceArea.toFixed(3);
    }
  } else {
    fubiniSlicePolygon.visible = false;
    fubiniBaseLine.visible = false;
    fubiniIntersectionLines.forEach(l => l.visible = false);
  }

  // 5. Update 3D Riemann Cuboids
  const N = surfaceRes;
  const dx = 5.0 / N;
  const dy = 5.0 / N;

  interface CuboidData {
    depth: number;
    z: number;
    corners: [number, number, number][];
    baseCorners: [number, number, number][];
  }

  const cuboids: CuboidData[] = [];
  let approxVol = 0;

  for (let i = 0; i < N; i++) {
    const x0 = -2.5 + i * dx;
    const x1 = x0 + dx;
    const xc = x0 + dx * 0.5;

    for (let j = 0; j < N; j++) {
      const y0 = -2.5 + j * dy;
      const y1 = y0 + dy;
      const yc = y0 + dy * 0.5;

      const z = surfaceFunc(xc, yc);
      approxVol += z * dx * dy;

      const c0 = projectSurfacePoint(x0, y0, z);
      const c1 = projectSurfacePoint(x1, y0, z);
      const c2 = projectSurfacePoint(x1, y1, z);
      const c3 = projectSurfacePoint(x0, y1, z);

      const b0 = projectSurfacePoint(x0, y0, 0);
      const b1 = projectSurfacePoint(x1, y0, 0);
      const b2 = projectSurfacePoint(x1, y1, 0);
      const b3 = projectSurfacePoint(x0, y1, 0);

      const centerProj = projectSurfacePoint(xc, yc, z);
      cuboids.push({
        z,
        depth: centerProj[2],
        corners: [c0, c1, c2, c3],
        baseCorners: [b0, b1, b2, b3]
      });
    }
  }

  cuboids.sort((a, b) => a.depth - b.depth);

  const showCuboids = surfaceMode === 'both' || surfaceMode === 'cuboids';
  for (let k = 0; k < cuboidEdgeGroups.length; k++) {
    const group = cuboidEdgeGroups[k];
    if (k < cuboids.length && showCuboids) {
      const c = cuboids[k];
      const normZ = (c.z - minZ) / Math.max(0.01, maxZ - minZ);
      const col = getAltitudeColormap(normZ, undefined, 0.9);

      for (let e = 0; e < 4; e++) {
        const p0 = c.corners[e];
        const p1 = c.corners[(e + 1) % 4];
        group.topLines[e].start.set(p0[0], p0[1]);
        group.topLines[e].end.set(p1[0], p1[1]);
        group.topLines[e].stroke!.color = col.stroke;
        group.topLines[e].visible = true;
      }

      for (let p = 0; p < 3; p++) {
        const top = c.corners[p];
        const bot = c.baseCorners[p];
        group.pillarLines[p].start.set(top[0], top[1]);
        group.pillarLines[p].end.set(bot[0], bot[1]);
        group.pillarLines[p].stroke!.color = col.fill;
        group.pillarLines[p].visible = true;
      }
    } else {
      group.topLines.forEach(l => l.visible = false);
      group.pillarLines.forEach(l => l.visible = false);
    }
  }

  // 6. Update Surface Wireframe Lattice
  const showMesh = surfaceMode === 'gradient_mesh' || surfaceMode === 'both' || surfaceMode === 'wireframe';
  let segIdx = 0;

  const dXMesh = 5.0 / MESH_SEGS_PER_LINE;
  const dYGrid = 5.0 / (MESH_GRID_LINES - 1);

  for (let gi = 0; gi < MESH_GRID_LINES; gi++) {
    const curY = -2.5 + gi * dYGrid;
    for (let si = 0; si < MESH_SEGS_PER_LINE; si++) {
      const curX0 = -2.5 + si * dXMesh;
      const curX1 = curX0 + dXMesh;
      const pA = projectSurfacePoint(curX0, curY, surfaceFunc(curX0, curY));
      const pB = projectSurfacePoint(curX1, curY, surfaceFunc(curX1, curY));

      if (segIdx < surfaceWireLines.length) {
        const line = surfaceWireLines[segIdx++];
        line.start.set(pA[0], pA[1]);
        line.end.set(pB[0], pB[1]);
        line.stroke!.color = 'rgba(56, 189, 248, 0.7)';
        line.visible = showMesh;
      }
    }
  }

  const dYMesh = 5.0 / MESH_SEGS_PER_LINE;
  const dXGrid = 5.0 / (MESH_GRID_LINES - 1);

  for (let gj = 0; gj < MESH_GRID_LINES; gj++) {
    const curX = -2.5 + gj * dXGrid;
    for (let sj = 0; sj < MESH_SEGS_PER_LINE; sj++) {
      const curY0 = -2.5 + sj * dYMesh;
      const curY1 = curY0 + dYMesh;
      const pA = projectSurfacePoint(curX, curY0, surfaceFunc(curX, curY0));
      const pB = projectSurfacePoint(curX, curY1, surfaceFunc(curX, curY1));

      if (segIdx < surfaceWireLines.length) {
        const line = surfaceWireLines[segIdx++];
        line.start.set(pA[0], pA[1]);
        line.end.set(pB[0], pB[1]);
        line.stroke!.color = 'rgba(52, 211, 153, 0.6)';
        line.visible = showMesh;
      }
    }
  }

  while (segIdx < surfaceWireLines.length) {
    surfaceWireLines[segIdx++].visible = false;
  }

  // 7. Update Telemetry HUD
  const exactVol = surfaceExactVolume();
  const err = Math.abs(approxVol - exactVol);
  hudExtra.innerHTML = `
    Approx Volume (V_N): <span class="val">${approxVol.toFixed(3)}</span> |
    Exact Volume: <span class="val val-good">${exactVol.toFixed(3)}</span> |
    Error: <span class="val" style="color: ${err < 1.0 ? '#4ade80' : '#f87171'};">${err.toFixed(3)}</span> |
    Grid: <span class="val">${N * N}</span> columns
  `;
}

function syncSurfaceControlsUI(): void {
  const slYaw = document.getElementById('sl-surf-yaw') as HTMLInputElement | null;
  if (slYaw) slYaw.value = `${surfaceYaw.toFixed(0)}`;
  const valYaw = document.getElementById('val-surf-yaw');
  if (valYaw) valYaw.textContent = `${surfaceYaw.toFixed(0)}°`;

  const slPitch = document.getElementById('sl-surf-pitch') as HTMLInputElement | null;
  if (slPitch) slPitch.value = `${surfacePitch.toFixed(0)}`;
  const valPitch = document.getElementById('val-surf-pitch');
  if (valPitch) valPitch.textContent = `${surfacePitch.toFixed(0)}°`;

  const slPanX = document.getElementById('sl-surf-panx') as HTMLInputElement | null;
  if (slPanX) slPanX.value = `${surfacePanX.toFixed(0)}`;
  const valPanX = document.getElementById('val-surf-panx');
  if (valPanX) valPanX.textContent = `${surfacePanX.toFixed(0)} px`;

  const slPanY = document.getElementById('sl-surf-pany') as HTMLInputElement | null;
  if (slPanY) slPanY.value = `${surfacePanY.toFixed(0)}`;
  const valPanY = document.getElementById('val-surf-pany');
  if (valPanY) valPanY.textContent = `${surfacePanY.toFixed(0)} px`;

  const slZoom = document.getElementById('sl-surf-zoom') as HTMLInputElement | null;
  if (slZoom) slZoom.value = `${surfaceZoom.toFixed(2)}`;
  const valZoom = document.getElementById('val-surf-zoom');
  if (valZoom) valZoom.textContent = `${surfaceZoom.toFixed(2)}x`;
}

function renderSurfaceControls(): void {
  const cmapGradients: Record<string, string> = {
    spectrum: 'linear-gradient(to right, #0e7490, #06b6d4, #10b981, #f59e0b, #f43f5e)',
    viridis: 'linear-gradient(to right, #440154, #31688e, #35b779, #fde725)',
    plasma: 'linear-gradient(to right, #0d0887, #9c179e, #ed7953, #f0f921)',
    ocean: 'linear-gradient(to right, #0c4a6e, #2563eb, #06b6d4, #e0f2fe)',
    sunset: 'linear-gradient(to right, #881337, #e11d48, #f59e0b, #fef08a)'
  };

  controlsPanel.innerHTML = `
    <div class="panel-section-title">Surface & Volume Controls</div>

    <!-- Quick Mode Jump Buttons -->
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-bottom: 12px;">
      <button id="btn-surf-quick-gradient" class="btn-preset" style="${surfaceMode === 'gradient_surface' ? 'background: #7c3aed; border-color: #a78bfa; color: white; font-weight: 700;' : 'background: #1e293b; color: #cbd5e1;'}">
        🌈 Gradient Surface
      </button>
      <button id="btn-surf-quick-fubini" class="btn-preset" style="${surfaceMode === 'fubini_surface' ? 'background: #d97706; border-color: #fbbf24; color: white; font-weight: 700;' : 'background: #1e293b; color: #cbd5e1;'}">
        ✨ Slicing Plane
      </button>
    </div>

    <!-- Interaction Mode (Rotate vs Pan) -->
    <div class="param-group">
      <div class="param-label">
        <span>Mouse Drag Mode:</span>
        <span class="val" id="val-surf-drag-mode">${surfaceInteractionMode === 'orbit' ? '🔄 3D Orbit' : '🖐️ Free Pan / Move'}</span>
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px;">
        <button id="btn-mode-orbit" class="btn-preset" style="${surfaceInteractionMode === 'orbit' ? 'background: #0284c7; border-color: #38bdf8; font-weight:700;' : ''}">🔄 Orbit / Rotate</button>
        <button id="btn-mode-pan" class="btn-preset" style="${surfaceInteractionMode === 'pan' ? 'background: #0284c7; border-color: #38bdf8; font-weight:700;' : ''}">🖐️ Free Move / Pan</button>
      </div>
    </div>

    <div class="param-group">
      <div class="param-label">
        <span>Surface Function z = f(x, y):</span>
      </div>
      <select id="sel-surf-func">
        <option value="wave" ${surfaceFunctionType === 'wave' ? 'selected' : ''}>🌊 Wave / Ripples</option>
        <option value="paraboloid" ${surfaceFunctionType === 'paraboloid' ? 'selected' : ''}>🔵 Paraboloid Dome</option>
        <option value="saddle" ${surfaceFunctionType === 'saddle' ? 'selected' : ''}>🐎 Saddle (Hyperbolic Paraboloid)</option>
        <option value="gaussian" ${surfaceFunctionType === 'gaussian' ? 'selected' : ''}>🏔️ Gaussian Mountain</option>
      </select>
    </div>

    <div class="param-group">
      <div class="param-label">
        <span>Colormap Palette:</span>
      </div>
      <select id="sel-surf-cmap">
        <option value="spectrum" ${surfaceColormap === 'spectrum' ? 'selected' : ''}>🌈 Spectral Sunset (Cyan → Emerald → Amber → Rose)</option>
        <option value="viridis" ${surfaceColormap === 'viridis' ? 'selected' : ''}>🌿 Viridis (Purple → Teal → Mint → Yellow)</option>
        <option value="plasma" ${surfaceColormap === 'plasma' ? 'selected' : ''}>🔥 Plasma (Indigo → Magenta → Orange → Gold)</option>
        <option value="ocean" ${surfaceColormap === 'ocean' ? 'selected' : ''}>🌊 Ocean Depth (Navy → Royal Blue → Cyan → Ice)</option>
        <option value="sunset" ${surfaceColormap === 'sunset' ? 'selected' : ''}>🌅 Sunset Heat (Maroon → Crimson → Amber → Yellow)</option>
      </select>
      <div id="surf-cmap-bar" style="height: 10px; border-radius: 4px; margin-top: 6px; border: 1px solid rgba(255,255,255,0.15); background: ${cmapGradients[surfaceColormap]};"></div>
    </div>

    <div class="param-group">
      <div class="param-label">
        <span>Display Mode:</span>
      </div>
      <select id="sel-surf-mode">
        <option value="gradient_surface" ${surfaceMode === 'gradient_surface' ? 'selected' : ''}>🌈 Gradient Colored Surface (Smooth 3D)</option>
        <option value="fubini_surface" ${surfaceMode === 'fubini_surface' ? 'selected' : ''}>✨ Full Surface + Fubini Slicing Plane</option>
        <option value="gradient_mesh" ${surfaceMode === 'gradient_mesh' ? 'selected' : ''}>📐 Gradient Surface + Wireframe Grid</option>
        <option value="both" ${surfaceMode === 'both' ? 'selected' : ''}>🧱 3D Riemann Cuboids + Surface Mesh</option>
        <option value="cuboids" ${surfaceMode === 'cuboids' ? 'selected' : ''}>📊 3D Riemann Cuboids (Volume Elements)</option>
        <option value="wireframe" ${surfaceMode === 'wireframe' ? 'selected' : ''}>🕸️ Continuous Wireframe Lattice Only</option>
      </select>
    </div>

    <div class="param-group">
      <label style="display: flex; align-items: center; gap: 8px; font-size: 0.76rem; color: #cbd5e1; cursor: pointer;">
        <input type="checkbox" id="chk-surf-lighting" ${surfaceEnableLighting ? 'checked' : ''} style="accent-color: #38bdf8;" />
        <span>💡 3D Hillshade Lighting & Volumetric Depth</span>
      </label>
    </div>

    <div class="param-group" id="group-surf-slice" style="display: ${surfaceMode === 'fubini_surface' ? 'block' : 'none'};">
      <div class="param-label">
        <span>Slicing Axis:</span>
        <div style="display: flex; gap: 4px;">
          <button id="btn-slice-axis-y" class="btn-preset" style="padding: 2px 8px; ${surfaceSliceAxis === 'y' ? 'background: #0284c7; border-color: #38bdf8;' : ''}">Slice along Y</button>
          <button id="btn-slice-axis-x" class="btn-preset" style="padding: 2px 8px; ${surfaceSliceAxis === 'x' ? 'background: #0284c7; border-color: #38bdf8;' : ''}">Slice along X</button>
        </div>
      </div>

      <div class="param-label" style="margin-top: 8px;">
        <span>Slice Position (${surfaceSliceAxis}):</span>
        <span class="val" id="val-surf-slice">${surfaceSlicePos.toFixed(2)}</span>
      </div>
      <input type="range" id="sl-surf-slice" class="param-slider" min="-2.4" max="2.4" step="0.05" value="${surfaceSlicePos}" />

      <div style="font-size: 0.76rem; color: #fbbf24; margin-top: 6px; font-family: ui-monospace, monospace; background: rgba(15, 23, 42, 0.7); padding: 4px 8px; border-radius: 4px; border: 1px solid rgba(245, 158, 11, 0.3);">
        Slice Area A(${surfaceSliceAxis}): <span id="val-surf-slice-area" style="font-weight: 700; color: #fde047;">0.000</span>
      </div>

      <button class="btn-action" id="btn-surf-sweep" style="margin-top: 8px; background: #d97706; border-color: #fbbf24;">
        ${surfaceSweepSlicing ? '⏸ Pause Slicing Sweep' : '▶ Animate Slicing Sweep'}
      </button>
    </div>

    <!-- Free Move / Pan Sliders -->
    <div class="param-group" style="margin-top: 10px;">
      <div class="param-label">
        <span>Pan Offset X:</span>
        <span class="val" id="val-surf-panx">${surfacePanX.toFixed(0)} px</span>
      </div>
      <input type="range" id="sl-surf-panx" class="param-slider" min="-300" max="300" step="5" value="${surfacePanX}" />
    </div>

    <div class="param-group">
      <div class="param-label">
        <span>Pan Offset Y:</span>
        <span class="val" id="val-surf-pany">${surfacePanY.toFixed(0)} px</span>
      </div>
      <input type="range" id="sl-surf-pany" class="param-slider" min="-250" max="250" step="5" value="${surfacePanY}" />
    </div>

    <div class="param-group">
      <div class="param-label">
        <span>Camera Zoom:</span>
        <span class="val" id="val-surf-zoom">${surfaceZoom.toFixed(2)}x</span>
      </div>
      <div style="display: flex; gap: 6px; align-items: center;">
        <input type="range" id="sl-surf-zoom" class="param-slider" min="0.5" max="2.2" step="0.05" value="${surfaceZoom}" style="flex: 1;" />
        <button id="btn-zoom-in" class="btn-preset" style="padding: 2px 8px;" title="Zoom In">➕</button>
        <button id="btn-zoom-out" class="btn-preset" style="padding: 2px 8px;" title="Zoom Out">➖</button>
      </div>
    </div>

    <div class="param-group">
      <div class="param-label">
        <span>Camera Yaw (Azimuth):</span>
        <span class="val" id="val-surf-yaw">${surfaceYaw.toFixed(0)}°</span>
      </div>
      <input type="range" id="sl-surf-yaw" class="param-slider" min="0" max="360" step="2" value="${surfaceYaw}" />
    </div>

    <div class="param-group">
      <div class="param-label">
        <span>Camera Pitch (Elevation):</span>
        <span class="val" id="val-surf-pitch">${surfacePitch.toFixed(0)}°</span>
      </div>
      <input type="range" id="sl-surf-pitch" class="param-slider" min="12" max="84" step="1" value="${surfacePitch}" />
    </div>

    <div class="param-group">
      <div class="param-label">
        <span>Riemann Sum Grid:</span>
        <span class="val" id="val-surf-res">${surfaceRes} × ${surfaceRes} (${surfaceRes * surfaceRes} cols)</span>
      </div>
      <input type="range" id="sl-surf-res" class="param-slider" min="4" max="14" step="1" value="${surfaceRes}" />
    </div>

    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-top: 10px;">
      <button class="btn-preset" id="btn-surf-reset-cam" style="background: #334155; border-color: #64748b; color: white;">
        🎯 Reset View
      </button>
      <button class="btn-preset" id="btn-surf-orbit" style="background: #0284c7; border-color: #38bdf8; color: white;">
        ${surfaceAutoRotate ? '⏹ Stop Orbit' : '🔄 Auto-Orbit'}
      </button>
    </div>

    <div style="font-size: 0.72rem; color: #94a3b8; margin-top: 10px; line-height: 1.5; background: rgba(15, 23, 42, 0.6); padding: 8px; border-radius: 6px; border: 1px solid #1e293b;">
      💡 <b>Left Drag:</b> ${surfaceInteractionMode === 'orbit' ? 'Rotate 3D' : 'Free Pan / Move Around'}<br/>
      🖐️ <b>Right-Click / Shift+Drag:</b> Free Pan<br/>
      🔍 <b>Scroll Wheel / Pinch:</b> Zoom In & Out
    </div>
  `;

  // Quick Mode buttons
  document.getElementById('btn-surf-quick-gradient')!.addEventListener('click', () => {
    surfaceMode = 'gradient_surface';
    setupSurfaceScene();
    renderSurfaceControls();
  });
  document.getElementById('btn-surf-quick-fubini')!.addEventListener('click', () => {
    surfaceMode = 'fubini_surface';
    setupSurfaceScene();
    renderSurfaceControls();
  });

  // Mode buttons (Orbit vs Pan)
  document.getElementById('btn-mode-orbit')!.addEventListener('click', () => {
    surfaceInteractionMode = 'orbit';
    surfaceControls.setDragMode('orbit');
    renderSurfaceControls();
  });
  document.getElementById('btn-mode-pan')!.addEventListener('click', () => {
    surfaceInteractionMode = 'pan';
    surfaceControls.setDragMode('pan');
    renderSurfaceControls();
  });

  document.getElementById('sel-surf-func')!.addEventListener('change', (e) => {
    surfaceFunctionType = (e.target as HTMLSelectElement).value as any;
    setupSurfaceScene();
  });

  document.getElementById('sel-surf-cmap')!.addEventListener('change', (e) => {
    surfaceColormap = (e.target as HTMLSelectElement).value as any;
    const bar = document.getElementById('surf-cmap-bar');
    if (bar) bar.style.background = cmapGradients[surfaceColormap];
    updateSurfaceVisuals();
  });

  document.getElementById('sel-surf-mode')!.addEventListener('change', (e) => {
    surfaceMode = (e.target as HTMLSelectElement).value as any;
    const groupSlice = document.getElementById('group-surf-slice');
    if (groupSlice) groupSlice.style.display = surfaceMode === 'fubini_surface' ? 'block' : 'none';
    setupSurfaceScene();
    renderSurfaceControls();
  });

  document.getElementById('chk-surf-lighting')!.addEventListener('change', (e) => {
    surfaceEnableLighting = (e.target as HTMLInputElement).checked;
    updateSurfaceVisuals();
  });

  const btnAxisY = document.getElementById('btn-slice-axis-y');
  const btnAxisX = document.getElementById('btn-slice-axis-x');
  if (btnAxisY && btnAxisX) {
    btnAxisY.addEventListener('click', () => {
      surfaceSliceAxis = 'y';
      renderSurfaceControls();
      updateSurfaceVisuals();
    });
    btnAxisX.addEventListener('click', () => {
      surfaceSliceAxis = 'x';
      renderSurfaceControls();
      updateSurfaceVisuals();
    });
  }

  const slSlice = document.getElementById('sl-surf-slice');
  if (slSlice) {
    slSlice.addEventListener('input', (e) => {
      surfaceSlicePos = parseFloat((e.target as HTMLInputElement).value);
      const valSlice = document.getElementById('val-surf-slice');
      if (valSlice) valSlice.textContent = surfaceSlicePos.toFixed(2);
      updateSurfaceVisuals();
    });
  }

  const btnSweep = document.getElementById('btn-surf-sweep');
  if (btnSweep) {
    btnSweep.addEventListener('click', () => {
      surfaceSweepSlicing = !surfaceSweepSlicing;
      btnSweep.textContent = surfaceSweepSlicing ? '⏸ Pause Slicing Sweep' : '▶ Animate Slicing Sweep';
    });
  }

  // Pan controls
  document.getElementById('sl-surf-panx')!.addEventListener('input', (e) => {
    surfacePanX = parseFloat((e.target as HTMLInputElement).value);
    document.getElementById('val-surf-panx')!.textContent = `${surfacePanX.toFixed(0)} px`;
    updateSurfaceVisuals();
  });

  document.getElementById('sl-surf-pany')!.addEventListener('input', (e) => {
    surfacePanY = parseFloat((e.target as HTMLInputElement).value);
    document.getElementById('val-surf-pany')!.textContent = `${surfacePanY.toFixed(0)} px`;
    updateSurfaceVisuals();
  });

  // Zoom controls
  document.getElementById('sl-surf-zoom')!.addEventListener('input', (e) => {
    surfaceZoom = parseFloat((e.target as HTMLInputElement).value);
    document.getElementById('val-surf-zoom')!.textContent = `${surfaceZoom.toFixed(2)}x`;
    updateSurfaceVisuals();
  });
  document.getElementById('btn-zoom-in')!.addEventListener('click', () => {
    surfaceZoom = Math.min(2.5, surfaceZoom + 0.15);
    syncSurfaceControlsUI();
    updateSurfaceVisuals();
  });
  document.getElementById('btn-zoom-out')!.addEventListener('click', () => {
    surfaceZoom = Math.max(0.4, surfaceZoom - 0.15);
    syncSurfaceControlsUI();
    updateSurfaceVisuals();
  });

  // Reset Camera View
  document.getElementById('btn-surf-reset-cam')!.addEventListener('click', () => {
    surfaceYaw = 42;
    surfacePitch = 30;
    surfacePanX = 0;
    surfacePanY = 0;
    surfaceZoom = 1.0;
    syncSurfaceControlsUI();
    updateSurfaceVisuals();
  });

  document.getElementById('sl-surf-res')!.addEventListener('input', (e) => {
    surfaceRes = parseInt((e.target as HTMLInputElement).value, 10);
    document.getElementById('val-surf-res')!.textContent = `${surfaceRes} × ${surfaceRes} (${surfaceRes * surfaceRes} cols)`;
    setupSurfaceScene();
  });

  document.getElementById('sl-surf-yaw')!.addEventListener('input', (e) => {
    surfaceYaw = parseFloat((e.target as HTMLInputElement).value);
    document.getElementById('val-surf-yaw')!.textContent = `${surfaceYaw.toFixed(0)}°`;
    updateSurfaceVisuals();
  });

  document.getElementById('sl-surf-pitch')!.addEventListener('input', (e) => {
    surfacePitch = parseFloat((e.target as HTMLInputElement).value);
    document.getElementById('val-surf-pitch')!.textContent = `${surfacePitch.toFixed(0)}°`;
    updateSurfaceVisuals();
  });

  const btnOrbit = document.getElementById('btn-surf-orbit')!;
  btnOrbit.addEventListener('click', () => {
    surfaceAutoRotate = !surfaceAutoRotate;
    btnOrbit.textContent = surfaceAutoRotate ? '⏹ Stop Orbit' : '🔄 Auto-Orbit';
  });
}


// ==========================================
// MODULE 6: GROWING RECTANGLE & PRODUCT RULE
// ==========================================

let rectMode: 'product_rule' | 'optimization' = 'product_rule';
let rectU = 280;
let rectV = 180;
let rectDu = 70;
let rectDv = 55;
let rectOptWidth = 140;
let rectIsAnimating = false;
let rectAnimTime = 0;

let rectBase: Rectangle | null = null;
let rectStripRight: Rectangle | null = null;
let rectStripTop: Rectangle | null = null;
let rectCorner: Rectangle | null = null;

let rectBaseEnt: any = null;
let rectStripRightEnt: any = null;
let rectStripTopEnt: any = null;
let rectCornerEnt: any = null;

let lblBaseText: any = null;
let lblRightText: any = null;
let lblTopText: any = null;
let lblCornerText: any = null;

const parabolaLines: Line[] = [];
let parabolaCurrentDot: Circle | null = null;
let parabolaDotEntity: Entity | null = null;

function setupRectangleScene(): void {
  v.scene.root.children.length = 0;

  v.text('Calculus & Geometry: Growing Rectangle Area', {
    fontSize: 20,
    fontWeight: '700',
    color: '#4ade80'
  }).at(640, 48);

  v.text('d(u · v) = u · dv + v · du : Geometric decomposition of the product rule via expanding boundary strips', {
    fontSize: 14,
    color: '#94a3b8'
  }).at(640, 76);

  rectBase = new Rectangle({
    width: rectU,
    height: rectV,
    fill: 'rgba(2, 132, 199, 0.35)',
    stroke: '#0284c7',
    strokeWidth: 2,
    anchor: [0, 0]
  });
  rectBaseEnt = v.scene.createEntity('RectBase');
  rectBaseEnt.addPrimitive(rectBase);

  rectStripRight = new Rectangle({
    width: rectDu,
    height: rectV,
    fill: 'rgba(16, 185, 129, 0.35)',
    stroke: '#10b981',
    strokeWidth: 2,
    anchor: [0, 0]
  });
  rectStripRightEnt = v.scene.createEntity('RectStripRight');
  rectStripRightEnt.addPrimitive(rectStripRight);

  rectStripTop = new Rectangle({
    width: rectU,
    height: rectDv,
    fill: 'rgba(245, 158, 11, 0.35)',
    stroke: '#f59e0b',
    strokeWidth: 2,
    anchor: [0, 0]
  });
  rectStripTopEnt = v.scene.createEntity('RectStripTop');
  rectStripTopEnt.addPrimitive(rectStripTop);

  rectCorner = new Rectangle({
    width: rectDu,
    height: rectDv,
    fill: 'rgba(244, 63, 94, 0.45)',
    stroke: '#f43f5e',
    strokeWidth: 2,
    anchor: [0, 0]
  });
  rectCornerEnt = v.scene.createEntity('RectCorner');
  rectCornerEnt.addPrimitive(rectCorner);

  lblBaseText = v.text('u · v', { fontSize: 16, fontWeight: '700', color: '#38bdf8' });
  lblRightText = v.text('v · Δu', { fontSize: 13, fontWeight: '700', color: '#34d399' });
  lblTopText = v.text('u · Δv', { fontSize: 13, fontWeight: '700', color: '#fbbf24' });
  lblCornerText = v.text('Δu·Δv', { fontSize: 11, fontWeight: '700', color: '#f43f5e' });

  parabolaLines.length = 0;
  for (let i = 0; i < 40; i++) {
    const l = new Line({ start: [0, 0], end: [0, 0], color: '#38bdf8', width: 2.2 });
    parabolaLines.push(l);
    const ent = v.scene.createEntity(`ParaLine_${i}`);
    ent.addPrimitive(l);
  }

  parabolaCurrentDot = new Circle({
    radius: 6,
    fill: '#f59e0b',
    stroke: '#ffffff',
    strokeWidth: 2
  });
  parabolaDotEntity = v.scene.createEntity('ParaDot');
  parabolaDotEntity.addPrimitive(parabolaCurrentDot);

  updateRectangleVisuals();
}

function updateRectangleTick(dt: number): void {
  rectAnimTime += dt * 2.0;
  if (rectMode === 'product_rule') {
    rectDu = 45 + 35 * Math.sin(rectAnimTime);
    rectDv = 35 + 25 * Math.cos(rectAnimTime * 1.3);
  } else {
    rectOptWidth = 175 + 110 * Math.sin(rectAnimTime);
  }
  updateRectangleVisuals();
}

function updateRectangleVisuals(): void {
  if (rectMode === 'product_rule') {
    rectBaseEnt.visible = true;
    rectStripRightEnt.visible = true;
    rectStripTopEnt.visible = true;
    rectCornerEnt.visible = true;
    parabolaLines.forEach(l => l.visible = false);
    if (parabolaCurrentDot) parabolaCurrentDot.visible = false;

    const OX = 100;
    const OY = 200;

    rectBase!.width = rectU;
    rectBase!.height = rectV;
    rectBaseEnt.transform.setPosition(OX, OY);

    rectStripRight!.width = rectDu;
    rectStripRight!.height = rectV;
    rectStripRightEnt.transform.setPosition(OX + rectU, OY);

    rectStripTop!.width = rectU;
    rectStripTop!.height = rectDv;
    rectStripTopEnt.transform.setPosition(OX, OY + rectV);

    rectCorner!.width = rectDu;
    rectCorner!.height = rectDv;
    rectCornerEnt.transform.setPosition(OX + rectU, OY + rectV);

    lblBaseText.at(OX + rectU * 0.5, OY + rectV * 0.5);
    lblRightText.at(OX + rectU + rectDu * 0.5, OY + rectV * 0.5);
    lblTopText.at(OX + rectU * 0.5, OY + rectV + rectDv * 0.5);
    lblCornerText.at(OX + rectU + rectDu * 0.5, OY + rectV + rectDv * 0.5);

    const aBase = rectU * rectV;
    const aRight = rectV * rectDu;
    const aTop = rectU * rectDv;
    const aCorner = rectDu * rectDv;

    hudExtra.innerHTML = `
      Original Area (u·v): <span class="val">${aBase.toFixed(0)}</span> |
      Right (v·Δu): <span class="val" style="color: #34d399;">${aRight.toFixed(0)}</span> |
      Top (u·Δv): <span class="val" style="color: #fbbf24;">${aTop.toFixed(0)}</span> |
      Corner (Δu·Δv): <span class="val" style="color: #f43f5e;">${aCorner.toFixed(0)}</span>
    `;
  } else {
    const w = rectOptWidth;
    const h = 350 - w;
    const OX = 100;
    const OY = 220;

    rectBase!.width = w;
    rectBase!.height = h;
    rectBaseEnt.transform.setPosition(OX, OY);

    rectStripRightEnt.visible = false;
    rectStripTopEnt.visible = false;
    rectCornerEnt.visible = false;
    lblRightText.entity.visible = false;
    lblTopText.entity.visible = false;
    lblCornerText.entity.visible = false;

    lblBaseText.entity.visible = true;
    lblBaseText.at(OX + w * 0.5, OY + h * 0.5);

    parabolaLines.forEach(l => l.visible = true);
    if (parabolaCurrentDot) parabolaCurrentDot.visible = true;

    const GX = 720;
    const GY = 540;
    const GW = 480;
    const GH = 320;
    const maxA = 175 * 175;

    for (let i = 0; i < parabolaLines.length; i++) {
      const w0 = (i / parabolaLines.length) * 350;
      const w1 = ((i + 1) / parabolaLines.length) * 350;
      const a0 = w0 * (350 - w0);
      const a1 = w1 * (350 - w1);

      const px0 = GX + (w0 / 350) * GW;
      const py0 = GY - (a0 / maxA) * GH;
      const px1 = GX + (w1 / 350) * GW;
      const py1 = GY - (a1 / maxA) * GH;

      parabolaLines[i].start.set(px0, py0);
      parabolaLines[i].end.set(px1, py1);
    }

    const curA = w * h;
    const dotX = GX + (w / 350) * GW;
    const dotY = GY - (curA / maxA) * GH;
    parabolaDotEntity?.transform.setPosition(dotX, dotY);

    const isSquare = Math.abs(w - 175) < 3;
    hudExtra.innerHTML = `
      Width w: <span class="val">${w.toFixed(0)}</span> |
      Height h: <span class="val">${h.toFixed(0)}</span> |
      Area A: <span class="val" style="color: ${isSquare ? '#4ade80' : '#38bdf8'}; font-weight:700;">${curA.toFixed(0)} px²</span>
      ${isSquare ? '<span style="color: #4ade80; font-weight:700;"> (MAX AREA: SQUARE!)</span>' : ''}
    `;
  }
}

function renderRectangleControls(): void {
  controlsPanel.innerHTML = `
    <div class="panel-section-title">Calculus & Geometry Mode</div>
    <select id="sel-rect-mode" style="margin-bottom: 12px;">
      <option value="product_rule" ${rectMode === 'product_rule' ? 'selected' : ''}>Calculus: Product Rule Proof</option>
      <option value="optimization" ${rectMode === 'optimization' ? 'selected' : ''}>Optimization: Max Area (Square)</option>
    </select>

    ${rectMode === 'product_rule' ? `
      <div class="param-group">
        <div class="param-label">
          <span>Width (u):</span>
          <span class="val" id="val-rect-u">${rectU} px</span>
        </div>
        <input type="range" id="sl-rect-u" class="param-slider" min="140" max="380" step="5" value="${rectU}" />
      </div>

      <div class="param-group">
        <div class="param-label">
          <span>Height (v):</span>
          <span class="val" id="val-rect-v">${rectV} px</span>
        </div>
        <input type="range" id="sl-rect-v" class="param-slider" min="100" max="260" step="5" value="${rectV}" />
      </div>

      <div class="param-group">
        <div class="param-label">
          <span>Growth Δu:</span>
          <span class="val" id="val-rect-du">${rectDu.toFixed(0)} px</span>
        </div>
        <input type="range" id="sl-rect-du" class="param-slider" min="10" max="100" step="2" value="${rectDu}" />
      </div>

      <div class="param-group">
        <div class="param-label">
          <span>Growth Δv:</span>
          <span class="val" id="val-rect-dv">${rectDv.toFixed(0)} px</span>
        </div>
        <input type="range" id="sl-rect-dv" class="param-slider" min="10" max="90" step="2" value="${rectDv}" />
      </div>
    ` : `
      <div class="param-group">
        <div class="param-label">
          <span>Width (w):</span>
          <span class="val" id="val-rect-optw">${rectOptWidth.toFixed(0)} px</span>
        </div>
        <input type="range" id="sl-rect-optw" class="param-slider" min="50" max="300" step="5" value="${rectOptWidth}" />
      </div>
      <div style="font-size: 0.74rem; color: #94a3b8; line-height: 1.4; margin-top: 6px;">
        Fixed Perimeter: P = 700 px.<br/>
        Height h = 350 - w.<br/>
        Area A(w) = w · (350 - w).<br/>
        Peak occurs at w = 175 px (Square!).
      </div>
    `}

    <button class="btn-action" id="btn-rect-anim" style="margin-top: 14px; background: #059669; border-color: #10b981;">
      ${rectIsAnimating ? 'Stop Animation' : '✨ Animate Growth Pulse'}
    </button>
  `;

  document.getElementById('sel-rect-mode')!.addEventListener('change', (e) => {
    rectMode = (e.target as HTMLSelectElement).value as any;
    setupRectangleScene();
    renderRectangleControls();
  });

  if (rectMode === 'product_rule') {
    document.getElementById('sl-rect-u')!.addEventListener('input', (e) => {
      rectU = parseFloat((e.target as HTMLInputElement).value);
      document.getElementById('val-rect-u')!.textContent = `${rectU} px`;
      updateRectangleVisuals();
    });
    document.getElementById('sl-rect-v')!.addEventListener('input', (e) => {
      rectV = parseFloat((e.target as HTMLInputElement).value);
      document.getElementById('val-rect-v')!.textContent = `${rectV} px`;
      updateRectangleVisuals();
    });
    document.getElementById('sl-rect-du')!.addEventListener('input', (e) => {
      rectDu = parseFloat((e.target as HTMLInputElement).value);
      document.getElementById('val-rect-du')!.textContent = `${rectDu.toFixed(0)} px`;
      updateRectangleVisuals();
    });
    document.getElementById('sl-rect-dv')!.addEventListener('input', (e) => {
      rectDv = parseFloat((e.target as HTMLInputElement).value);
      document.getElementById('val-rect-dv')!.textContent = `${rectDv.toFixed(0)} px`;
      updateRectangleVisuals();
    });
  } else {
    document.getElementById('sl-rect-optw')!.addEventListener('input', (e) => {
      rectOptWidth = parseFloat((e.target as HTMLInputElement).value);
      document.getElementById('val-rect-optw')!.textContent = `${rectOptWidth.toFixed(0)} px`;
      updateRectangleVisuals();
    });
  }

  const btnAnim = document.getElementById('btn-rect-anim')!;
  btnAnim.addEventListener('click', () => {
    rectIsAnimating = !rectIsAnimating;
    btnAnim.textContent = rectIsAnimating ? 'Stop Animation' : '✨ Animate Growth Pulse';
  });
}

// ==========================================
// MODULE 7: COMPLEX ANALYSIS & EULER DUAL PERSPECTIVE
// ==========================================

type ComplexSubMode = 'euler' | 'vector';
let complexSubMode: ComplexSubMode = 'euler';

// Vector Explorer State
let complexRe = 2.4;
let complexIm = 1.8;
let complexShowPolar = true;
let complexShowModulus = true;
let complexShowRoots = false;
let complexRootsN = 5;
let complexPlaneInst: ComplexPlane | null = null;
let complexFormulaMathTex: MathTex | null = null;
let complexPhysicsMathTex: MathTex | null = null;

// Euler Dual Perspective State
let eulerTheta = 0.85; // Current phasor angle in radians
let eulerSpeed = 0.8;  // Angular velocity in rad/s
let eulerIsPlaying = true;
let eulerShowSine = true;
let eulerShowCosine = true;
let eulerShowBeams = true;

let eulerComplexPlane: ComplexPlane | null = null;
let eulerWavePlane: CoordinatePlane | null = null;
let eulerDynamicGroup: Entity | null = null;
let eulerFormulaMathTex: MathTex | null = null;
let eulerIdentityMathTex: MathTex | null = null;

function setupComplexScene(): void {
  v.scene.root.children.length = 0;
  v.latexOverlay.clear();

  if (complexSubMode === 'euler') {
    setupEulerScene();
  } else {
    setupVectorSceneDetailed();
  }
}

function setupEulerScene(): void {
  // Title Banner
  v.latex(
    '\\mathbf{e^{i\\theta} = \\cos\\theta + i\\sin\\theta} \\quad \\text{Euler\'s Formula: Complex Plane and Wave Perspective}',
    {
      fontSize: 17,
      color: '#38bdf8',
      background: 'rgba(15, 23, 42, 0.92)',
      border: '1px solid rgba(56, 189, 248, 0.35)',
      padding: 7,
      borderRadius: 8
    }
  ).at(560, 36);

  // Left Plane Subtitle
  v.latex(
    '\\mathbb{C} \\text{ Argand Unit Circle } (|z| = 1)',
    {
      fontSize: 13,
      color: '#94a3b8',
      background: 'rgba(15, 23, 42, 0.7)',
      padding: 4,
      borderRadius: 4
    }
  ).at(200, 200);

  // Right Plane Subtitle
  v.latex(
    '\\text{2D Harmonic Waves: } \\theta \\mapsto (\\cos\\theta, \\sin\\theta)',
    {
      fontSize: 13,
      color: '#94a3b8',
      background: 'rgba(15, 23, 42, 0.7)',
      padding: 4,
      borderRadius: 4
    }
  ).at(620, 200);

  // 1. Left: Complex Plane (Origin at (200, 390))
  eulerComplexPlane = new ComplexPlane({
    origin: [200, 390],
    unitSize: 100,
    xRange: [-1.6, 1.6],
    yRange: [-1.5, 1.5],
    xStep: 1,
    yStep: 1,
    showPolarGrid: true,
    polarRays: 12,
    polarColor: 'rgba(56, 189, 248, 0.15)',
    highlightUnitCircle: true,
    gridColor: 'rgba(51, 65, 85, 0.35)',
    axisColor: '#94a3b8',
    axisWidth: 2,
    xAxisLabel: 'Re',
    yAxisLabel: 'Im'
  });
  eulerComplexPlane.addToScene(v.scene);

  // 2. Right: 2D Wave Coordinate Plane (Origin at (430, 390))
  eulerWavePlane = new CoordinatePlane({
    origin: [430, 390],
    unitSize: [60, 100],
    xRange: [0, 8.0],
    yRange: [-1.5, 1.5],
    xStep: 1.5708,
    yStep: 1.0,
    gridColor: 'rgba(51, 65, 85, 0.35)',
    axisColor: '#94a3b8',
    axisWidth: 2,
    xAxisLabel: 'θ (rad)',
    yAxisLabel: 'Value',
    showNumbers: false
  });
  eulerWavePlane.addToScene(v.scene);

  // Custom Radian and Amplitude Labels for 2D Wave Plane
  v.latex('+1', { fontSize: 11, color: '#64748b' }).at(416, 290);
  v.latex('0', { fontSize: 11, color: '#64748b' }).at(418, 390);
  v.latex('-1', { fontSize: 11, color: '#64748b' }).at(416, 490);

  v.latex('0', { fontSize: 11, color: '#64748b' }).at(430, 408);
  v.latex('\\frac{\\pi}{2}', { fontSize: 12, color: '#94a3b8' }).at(430 + 1.5708 * 60, 412);
  v.latex('\\pi', { fontSize: 13, color: '#94a3b8' }).at(430 + 3.1416 * 60, 410);
  v.latex('\\frac{3\\pi}{2}', { fontSize: 12, color: '#94a3b8' }).at(430 + 4.7124 * 60, 412);
  v.latex('2\\pi', { fontSize: 13, color: '#94a3b8' }).at(430 + 6.2832 * 60, 410);

  // Plot static wave curves
  rebuildEulerWaves();

  // Wave Legends
  v.latex('\\color{#38bdf8}{y = \\sin\\theta}', { fontSize: 12, background: 'rgba(15, 23, 42, 0.7)', padding: 3, borderRadius: 4 }).at(850, 310);
  v.latex('\\color{#f59e0b}{y = \\cos\\theta}', { fontSize: 12, background: 'rgba(15, 23, 42, 0.7)', padding: 3, borderRadius: 4 }).at(850, 460);

  // Dynamic entity group for phasor, projection beams, and tracer dots
  eulerDynamicGroup = new Entity('EulerDynamicGroup');
  v.scene.root.addChild(eulerDynamicGroup);

  // Persistent KaTeX Formula Cards
  const formulaFluent = v.latex('', {
    fontSize: 14,
    color: '#f8fafc',
    background: 'rgba(15, 23, 42, 0.94)',
    border: '1px solid rgba(56, 189, 248, 0.4)',
    padding: 10,
    borderRadius: 8
  }).at(750, 115);
  eulerFormulaMathTex = formulaFluent.primitive as MathTex;

  const identityFluent = v.latex('', {
    fontSize: 14,
    color: '#cbd5e1',
    background: 'rgba(15, 23, 42, 0.92)',
    border: '1px solid rgba(51, 65, 85, 0.6)',
    padding: 8,
    borderRadius: 8
  }).at(200, 560);
  eulerIdentityMathTex = identityFluent.primitive as MathTex;

  updateEulerVisuals();
}

function rebuildEulerWaves(): void {
  if (!eulerWavePlane) return;
  eulerWavePlane.clearPlots();

  if (eulerShowSine) {
    eulerWavePlane.plot((x) => Math.sin(x), {
      xRange: [0, 8.0],
      color: '#38bdf8',
      width: 2.8,
      samples: 250
    });
  }

  if (eulerShowCosine) {
    eulerWavePlane.plot((x) => Math.cos(x), {
      xRange: [0, 8.0],
      color: '#f59e0b',
      width: 2.2,
      samples: 250,
      opacity: 0.85
    });
  }
}

function updateEulerVisuals(): void {
  if (!eulerDynamicGroup || !eulerWavePlane) return;

  eulerDynamicGroup.children.length = 0;
  eulerDynamicGroup.primitives.length = 0;

  const normTheta = ((eulerTheta % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  const cosVal = Math.cos(normTheta);
  const sinVal = Math.sin(normTheta);
  const deg = (normTheta * 180) / Math.PI;

  const origX = 200;
  const origY = 390;
  const unitR = 100;
  const tipX = origX + unitR * cosVal;
  const tipY = origY - unitR * sinVal;

  const waveOrigX = 430;
  const waveUnitX = 60;
  const waveUnitY = 100;
  const sinePointX = waveOrigX + waveUnitX * normTheta;
  const cosPointX = waveOrigX + waveUnitX * normTheta;
  const cosPointY = origY - waveUnitY * cosVal;

  // 1. Angle Arc on Complex Plane
  if (normTheta > 0.05) {
    const arcEnt = new Entity('EulerArc');
    arcEnt.transform.setPosition(origX, origY);
    arcEnt.addPrimitive(
      new Circle({
        radius: 28,
        startAngle: -normTheta,
        endAngle: 0,
        fill: 'rgba(56, 189, 248, 0.2)',
        stroke: '#38bdf8',
        strokeWidth: 1.5
      })
    );
    eulerDynamicGroup.addChild(arcEnt);
  }

  // 2. Real Component Projection Bar (on Re-axis)
  if (eulerShowCosine) {
    eulerDynamicGroup.addPrimitive(
      new Line({
        start: [origX, origY],
        end: [tipX, origY],
        color: '#f59e0b',
        width: 3.8
      })
    );
  }

  // 3. Imaginary Component Projection Dashed Line
  if (eulerShowSine) {
    eulerDynamicGroup.addPrimitive(
      new Line({
        start: [tipX, origY],
        end: [tipX, tipY],
        color: '#38bdf8',
        width: 2.2,
        dash: [4, 4]
      })
    );
    eulerDynamicGroup.addPrimitive(
      new Line({
        start: [origX, origY],
        end: [origX, tipY],
        color: '#38bdf8',
        width: 3.5
      })
    );
  }

  // 4. Complex Phasor Vector Arrow
  eulerDynamicGroup.addPrimitive(
    new Arrow({
      start: [origX, origY],
      end: [tipX, tipY],
      color: '#38bdf8',
      width: 3.2,
      headLength: 12
    })
  );

  // 5. Phasor Tip Dot
  const tipDot = new Entity('EulerPhasorTip');
  tipDot.transform.setPosition(tipX, tipY);
  tipDot.addPrimitive(
    new Circle({
      radius: 5.5,
      fill: '#ffffff',
      stroke: '#38bdf8',
      strokeWidth: 2
    })
  );
  eulerDynamicGroup.addChild(tipDot);

  // 6. Horizontal Projection Beam (Complex Tip -> Sine Wave)
  if (eulerShowBeams && eulerShowSine) {
    eulerDynamicGroup.addPrimitive(
      new Line({
        start: [tipX, tipY],
        end: [sinePointX, tipY],
        color: '#38bdf8',
        width: 2.2,
        dash: [6, 4]
      })
    );
  }

  // 7. Sine Wave Tracer Dot & Vertical Dropper
  if (eulerShowSine) {
    eulerDynamicGroup.addPrimitive(
      new Line({
        start: [sinePointX, origY],
        end: [sinePointX, tipY],
        color: 'rgba(56, 189, 248, 0.45)',
        width: 1.5,
        dash: [3, 3]
      })
    );

    const sineDot = new Entity('EulerSineDot');
    sineDot.transform.setPosition(sinePointX, tipY);
    sineDot.addPrimitive(
      new Circle({
        radius: 5.5,
        fill: '#38bdf8',
        stroke: '#ffffff',
        strokeWidth: 2
      })
    );
    eulerDynamicGroup.addChild(sineDot);
  }

  // 8. Cosine Wave Tracer Dot & Vertical Dropper
  if (eulerShowCosine) {
    eulerDynamicGroup.addPrimitive(
      new Line({
        start: [cosPointX, origY],
        end: [cosPointX, cosPointY],
        color: 'rgba(245, 158, 11, 0.45)',
        width: 1.5,
        dash: [3, 3]
      })
    );

    const cosDot = new Entity('EulerCosDot');
    cosDot.transform.setPosition(cosPointX, cosPointY);
    cosDot.addPrimitive(
      new Circle({
        radius: 5,
        fill: '#f59e0b',
        stroke: '#ffffff',
        strokeWidth: 1.8
      })
    );
    eulerDynamicGroup.addChild(cosDot);
  }

  // 9. Update LaTeX Formula Cards
  const signStr = sinVal >= 0 ? '+' : '-';
  const absSinStr = Math.abs(sinVal).toFixed(2);
  const cosStr = cosVal.toFixed(2);
  const thetaRadStr = normTheta.toFixed(2);
  const thetaDegStr = deg.toFixed(1);

  const mathFormula = `\\begin{aligned}
e^{i\\theta} &= \\cos\\theta + i\\sin\\theta \\\\[4pt]
e^{${thetaRadStr}i} &= \\mathbf{${cosStr}} ${signStr} \\mathbf{${absSinStr}}i \\\\[4pt]
\\theta &= ${thetaRadStr}\\text{ rad } (${thetaDegStr}^\\circ) \\\\[4pt]
\\color{#f59e0b}{\\text{Re: } \\cos\\theta} &= ${cosStr} \\\\[3pt]
\\color{#38bdf8}{\\text{Im: } \\sin\\theta} &= ${sinVal.toFixed(2)} \\\\[4pt]
|e^{i\\theta}| &= \\sqrt{${cosStr}^2 + ${absSinStr}^2} = 1.00
\\end{aligned}`;

  if (eulerFormulaMathTex) {
    eulerFormulaMathTex.setTex(mathFormula);
  }

  // Identity Card logic
  const isNearPi = Math.abs(normTheta - Math.PI) < 0.15;
  let identityFormula = '';
  if (isNearPi) {
    identityFormula = `\\mathbf{e^{i\\pi} + 1 = 0} \\quad \\color{#10b981}{\\text{Euler's Identity! } (\\theta = \\pi = 180^\\circ)}`;
  } else if (normTheta < 0.12 || Math.abs(normTheta - 2 * Math.PI) < 0.12) {
    identityFormula = `e^{i(0)} = 1 + 0i = 1 \\quad (\\theta = 0^\\circ)`;
  } else if (Math.abs(normTheta - Math.PI / 2) < 0.12) {
    identityFormula = `e^{i\\frac{\\pi}{2}} = 0 + 1i = i \\quad (\\theta = 90^\\circ)`;
  } else if (Math.abs(normTheta - 3 * Math.PI / 2) < 0.12) {
    identityFormula = `e^{i\\frac{3\\pi}{2}} = 0 - 1i = -i \\quad (\\theta = 270^\\circ)`;
  } else {
    identityFormula = `e^{i\\theta} = \\cos\\theta + i\\sin\\theta \\quad [\\text{Try Preset } \\theta = \\pi \\text{ below!}]`;
  }

  if (eulerIdentityMathTex) {
    eulerIdentityMathTex.setTex(identityFormula);
  }

  // HUD telemetry
  hudExtra.innerHTML = `
    θ: <span class="val">${deg.toFixed(1)}° (${normTheta.toFixed(2)} rad)</span> &nbsp;|&nbsp; 
    e<sup>iθ</sup> = <span class="val">${cosStr} ${signStr} ${absSinStr}i</span> &nbsp;|&nbsp;
    |z| = <span class="val">1.00</span>
  `;
}

function updateEulerTick(dt: number): void {
  eulerTheta = (eulerTheta + eulerSpeed * dt) % (2 * Math.PI);
  updateEulerVisuals();

  const slTheta = document.getElementById('sl-euler-theta') as HTMLInputElement | null;
  if (slTheta) {
    slTheta.value = eulerTheta.toFixed(2);
    const lblTheta = document.getElementById('val-euler-theta');
    if (lblTheta) {
      lblTheta.textContent = `${eulerTheta.toFixed(2)} rad (${((eulerTheta * 180 / Math.PI) % 360).toFixed(0)}°)`;
    }
  }
}

function setupVectorSceneDetailed(): void {
  // Title Banner
  v.latex(
    '\\mathbb{C} \\text{ Complex Plane and Euler Form: } z = a + bi = r e^{i\\theta}',
    {
      fontSize: 18,
      color: '#38bdf8',
      background: 'rgba(15, 23, 42, 0.9)',
      border: '1px solid rgba(56, 189, 248, 0.35)',
      padding: 8,
      borderRadius: 8
    }
  ).at(620, 36);

  complexPlaneInst = new ComplexPlane({
    origin: [450, 400],
    unitSize: 64,
    xRange: [-5.0, 5.0],
    yRange: [-4.0, 4.0],
    showPolarGrid: complexShowPolar,
    highlightUnitCircle: true,
    gridColor: 'rgba(51, 65, 85, 0.4)',
    axisColor: '#94a3b8',
    axisWidth: 2
  });
  complexPlaneInst.addToScene(v.scene);

  const formulaFluent = v.latex('', {
    name: 'ComplexFormulaCard',
    fontSize: 16,
    color: '#f8fafc',
    background: 'rgba(15, 23, 42, 0.92)',
    border: '1px solid rgba(56, 189, 248, 0.4)',
    padding: 12,
    borderRadius: 8
  }).at(890, 240);
  complexFormulaMathTex = formulaFluent.primitive as MathTex;

  const physicsFluent = v.latex('', {
    name: 'ComplexPhysicsPill',
    fontSize: 15,
    color: '#10b981',
    background: 'rgba(15, 23, 42, 0.9)',
    border: '1px solid rgba(16, 185, 129, 0.4)',
    padding: 8,
    borderRadius: 6
  }).at(890, 440);
  complexPhysicsMathTex = physicsFluent.primitive as MathTex;

  updateComplexVectorVisuals();
}

function updateComplexVectorVisuals(): void {
  if (!complexPlaneInst) return;

  complexPlaneInst.showPolarGrid = complexShowPolar;
  complexPlaneInst.rebuild();
  complexPlaneInst.clearPlots();

  const z = Complex.from(complexRe, complexIm);

  if (complexShowRoots) {
    complexPlaneInst.plotRootsOfUnity(complexRootsN, {
      color: '#10b981',
      connectPolygon: true,
      polygonFill: 'rgba(16, 185, 129, 0.15)',
      radius: 5
    });
  }

  complexPlaneInst.plotComplex(z, {
    color: '#38bdf8',
    width: 3.5,
    showComponents: true,
    showAngleArc: true,
    showModulusCircle: complexShowModulus,
    label: `z = ${z.toLatex()}`
  });

  const r = z.modulus;
  const thetaRad = z.argument;
  const thetaDeg = (thetaRad * 180) / Math.PI;

  const sign = z.im >= 0 ? '+' : '-';
  const absIm = Math.abs(z.im).toFixed(2);
  const reStr = z.re.toFixed(2);

  const mathFormula = `\\begin{aligned}
z &= ${reStr} ${sign} ${absIm}i \\\\[6pt]
|z| &= \\sqrt{a^2 + b^2} = ${r.toFixed(2)} \\\\[6pt]
\\theta &= \\operatorname{atan2}(b, a) = ${thetaRad.toFixed(2)}\\text{ rad } (${thetaDeg.toFixed(1)}^\\circ) \\\\[6pt]
z &= ${r.toFixed(2)}\\, e^{${thetaRad.toFixed(2)} i}
\\end{aligned}`;

  if (complexFormulaMathTex) {
    complexFormulaMathTex.setTex(mathFormula);
  }

  const physicsLatex = complexShowRoots
    ? `z^{${complexRootsN}} = 1 \\implies z_k = \\exp\\left(\\frac{2\\pi i k}{${complexRootsN}}\\right)`
    : `e^{i\\pi} + 1 = 0 \\quad \\text{(Euler's Identity)}`;

  if (complexPhysicsMathTex) {
    complexPhysicsMathTex.setTex(physicsLatex);
  }

  hudExtra.innerHTML = `
    Modulus: <span class="val">|z| = ${r.toFixed(2)}</span> &nbsp;|&nbsp; 
    Phase: <span class="val">θ = ${thetaDeg.toFixed(1)}°</span>
  `;
}

function renderComplexControls(): void {
  controlsPanel.innerHTML = `
    <div style="font-size: 0.85rem; font-weight: 700; color: #38bdf8; margin-bottom: 12px;">Complex Plane & Euler Controls</div>

    <div style="display: flex; gap: 6px; margin-bottom: 14px;">
      <button id="btn-submode-euler" class="btn-preset" style="flex: 1; ${complexSubMode === 'euler' ? 'background: #0284c7; color: white; border-color: #38bdf8;' : ''}">
        🌊 Euler & Waves
      </button>
      <button id="btn-submode-vector" class="btn-preset" style="flex: 1; ${complexSubMode === 'vector' ? 'background: #0284c7; color: white; border-color: #38bdf8;' : ''}">
        ↗ Vector & Roots
      </button>
    </div>

    ${complexSubMode === 'euler' ? `
      <div class="param-group">
        <button class="btn-action" id="btn-euler-play" style="background: ${eulerIsPlaying ? '#0369a1' : '#059669'}; border-color: #38bdf8; margin-bottom: 10px;">
          ${eulerIsPlaying ? '⏸ Pause Continuous Rotation' : '▶ Play Phasor Rotation'}
        </button>
      </div>

      <div class="param-group">
        <div class="param-label">
          <span>Phasor Angle (θ)</span>
          <span id="val-euler-theta" style="color: #38bdf8;">${eulerTheta.toFixed(2)} rad (${((eulerTheta * 180 / Math.PI) % 360).toFixed(0)}°)</span>
        </div>
        <input type="range" id="sl-euler-theta" class="param-slider" min="0" max="6.283" step="0.02" value="${eulerTheta}" />
      </div>

      <div class="param-group">
        <div class="param-label">
          <span>Rotation Speed</span>
          <span id="val-euler-speed" style="color: #38bdf8;">${eulerSpeed.toFixed(1)} rad/s</span>
        </div>
        <input type="range" id="sl-euler-speed" class="param-slider" min="0.1" max="3.0" step="0.1" value="${eulerSpeed}" />
      </div>

      <div class="param-group">
        <div class="param-label"><span>Wave & Projection Layers</span></div>
        <label style="display: flex; align-items: center; gap: 8px; font-size: 0.78rem; color: #cbd5e1; cursor: pointer; margin-bottom: 5px;">
          <input type="checkbox" id="chk-euler-sine" ${eulerShowSine ? 'checked' : ''} style="accent-color: #38bdf8;" />
          Show Sine Wave (Cyan: Im = sin θ)
        </label>
        <label style="display: flex; align-items: center; gap: 8px; font-size: 0.78rem; color: #cbd5e1; cursor: pointer; margin-bottom: 5px;">
          <input type="checkbox" id="chk-euler-cos" ${eulerShowCosine ? 'checked' : ''} style="accent-color: #f59e0b;" />
          Show Cosine Wave (Amber: Re = cos θ)
        </label>
        <label style="display: flex; align-items: center; gap: 8px; font-size: 0.78rem; color: #cbd5e1; cursor: pointer;">
          <input type="checkbox" id="chk-euler-beams" ${eulerShowBeams ? 'checked' : ''} style="accent-color: #38bdf8;" />
          Projection Tracer Beams (Complex ↔ Wave)
        </label>
      </div>

      <div class="param-group">
        <div class="param-label"><span>Key Angle Presets</span></div>
        <div class="presets-grid">
          <button class="btn-preset" id="pre-euler-0">θ = 0 (1)</button>
          <button class="btn-preset" id="pre-euler-pi4">θ = π/4 (45°)</button>
          <button class="btn-preset" id="pre-euler-pi2">θ = π/2 (i)</button>
          <button class="btn-preset" id="pre-euler-pi" style="color: #10b981; font-weight: 700;">θ = π (-1) ★</button>
          <button class="btn-preset" id="pre-euler-3pi2">θ = 3π/2 (-i)</button>
          <button class="btn-preset" id="pre-euler-2pi">θ = 2π (1)</button>
        </div>
      </div>

      <div style="font-size: 0.72rem; color: #94a3b8; line-height: 1.4; margin-top: 14px; background: rgba(30, 41, 59, 0.6); padding: 8px; border-radius: 6px;">
        💡 <b>Dual Perspective Insight:</b> The horizontal dashed beam connects the complex tip $(\\cos\\theta, \\sin\\theta)$ directly across to the 2D sine wave. Circular rotation in $\\mathbb{C}$ translates into harmonic waves!
      </div>
    ` : `
      <div class="param-group">
        <div class="param-label">
          <span>Real Part (a = Re)</span>
          <span id="label-re" style="color: #38bdf8;">${complexRe.toFixed(2)}</span>
        </div>
        <input type="range" id="slider-re" class="param-slider" min="-4.0" max="4.0" step="0.1" value="${complexRe}" />
      </div>

      <div class="param-group">
        <div class="param-label">
          <span>Imaginary Part (b = Im)</span>
          <span id="label-im" style="color: #38bdf8;">${complexIm.toFixed(2)}</span>
        </div>
        <input type="range" id="slider-im" class="param-slider" min="-3.2" max="3.2" step="0.1" value="${complexIm}" />
      </div>

      <div class="param-group">
        <div class="param-label"><span>Polar Circle Grid</span></div>
        <label style="display: flex; align-items: center; gap: 8px; font-size: 0.78rem; color: #cbd5e1; cursor: pointer;">
          <input type="checkbox" id="check-polar" ${complexShowPolar ? 'checked' : ''} style="accent-color: #38bdf8;" />
          Concentric Modulus Circles & Rays
        </label>
      </div>

      <div class="param-group">
        <div class="param-label"><span>Modulus Circle (|z|)</span></div>
        <label style="display: flex; align-items: center; gap: 8px; font-size: 0.78rem; color: #cbd5e1; cursor: pointer;">
          <input type="checkbox" id="check-modulus" ${complexShowModulus ? 'checked' : ''} style="accent-color: #38bdf8;" />
          Display radius |z| circle
        </label>
      </div>

      <div class="param-group">
        <div class="param-label">
          <span>Roots of Unity (z^N = 1)</span>
          <span id="label-roots-n" style="color: #10b981;">${complexShowRoots ? `N = ${complexRootsN}` : 'Off'}</span>
        </div>
        <select id="select-roots">
          <option value="0" ${!complexShowRoots ? 'selected' : ''}>Disabled (Single Vector)</option>
          <option value="3" ${complexShowRoots && complexRootsN === 3 ? 'selected' : ''}>3rd Roots (Equilateral Triangle)</option>
          <option value="4" ${complexShowRoots && complexRootsN === 4 ? 'selected' : ''}>4th Roots (Square: ±1, ±i)</option>
          <option value="5" ${complexShowRoots && complexRootsN === 5 ? 'selected' : ''}>5th Roots (Regular Pentagon)</option>
          <option value="6" ${complexShowRoots && complexRootsN === 6 ? 'selected' : ''}>6th Roots (Regular Hexagon)</option>
          <option value="8" ${complexShowRoots && complexRootsN === 8 ? 'selected' : ''}>8th Roots (Regular Octagon)</option>
        </select>
      </div>

      <div class="presets-grid">
        <button class="btn-preset" id="preset-euler">Euler: i</button>
        <button class="btn-preset" id="preset-golden">1 + i√3</button>
        <button class="btn-preset" id="preset-diag">3 + 2i</button>
        <button class="btn-preset" id="preset-neg">-2 - 2i</button>
      </div>

      <div style="font-size: 0.72rem; color: #94a3b8; line-height: 1.4; margin-top: 14px; background: rgba(30, 41, 59, 0.6); padding: 8px; border-radius: 6px;">
        💡 Every mathematical equation above is rendered natively in real-time via <b>KaTeX</b>.
      </div>
    `}
  `;

  // Attach event listeners
  document.getElementById('btn-submode-euler')?.addEventListener('click', () => {
    if (complexSubMode !== 'euler') {
      complexSubMode = 'euler';
      setupComplexScene();
      renderComplexControls();
    }
  });

  document.getElementById('btn-submode-vector')?.addEventListener('click', () => {
    if (complexSubMode !== 'vector') {
      complexSubMode = 'vector';
      setupComplexScene();
      renderComplexControls();
    }
  });

  if (complexSubMode === 'euler') {
    const btnPlay = document.getElementById('btn-euler-play') as HTMLButtonElement | null;
    btnPlay?.addEventListener('click', () => {
      eulerIsPlaying = !eulerIsPlaying;
      btnPlay.textContent = eulerIsPlaying ? '⏸ Pause Continuous Rotation' : '▶ Play Phasor Rotation';
      btnPlay.style.background = eulerIsPlaying ? '#0369a1' : '#059669';
    });

    const slTheta = document.getElementById('sl-euler-theta') as HTMLInputElement | null;
    slTheta?.addEventListener('input', (e) => {
      eulerTheta = parseFloat((e.target as HTMLInputElement).value);
      const lbl = document.getElementById('val-euler-theta');
      if (lbl) {
        lbl.textContent = `${eulerTheta.toFixed(2)} rad (${((eulerTheta * 180 / Math.PI) % 360).toFixed(0)}°)`;
      }
      updateEulerVisuals();
    });

    const slSpeed = document.getElementById('sl-euler-speed') as HTMLInputElement | null;
    slSpeed?.addEventListener('input', (e) => {
      eulerSpeed = parseFloat((e.target as HTMLInputElement).value);
      const lbl = document.getElementById('val-euler-speed');
      if (lbl) lbl.textContent = `${eulerSpeed.toFixed(1)} rad/s`;
    });

    document.getElementById('chk-euler-sine')?.addEventListener('change', (e) => {
      eulerShowSine = (e.target as HTMLInputElement).checked;
      rebuildEulerWaves();
      updateEulerVisuals();
    });

    document.getElementById('chk-euler-cos')?.addEventListener('change', (e) => {
      eulerShowCosine = (e.target as HTMLInputElement).checked;
      rebuildEulerWaves();
      updateEulerVisuals();
    });

    document.getElementById('chk-euler-beams')?.addEventListener('change', (e) => {
      eulerShowBeams = (e.target as HTMLInputElement).checked;
      updateEulerVisuals();
    });

    // Preset handlers
    const setAngle = (ang: number) => {
      eulerTheta = ang;
      if (slTheta) slTheta.value = ang.toFixed(2);
      const lbl = document.getElementById('val-euler-theta');
      if (lbl) lbl.textContent = `${ang.toFixed(2)} rad (${((ang * 180 / Math.PI) % 360).toFixed(0)}°)`;
      updateEulerVisuals();
    };

    document.getElementById('pre-euler-0')?.addEventListener('click', () => setAngle(0));
    document.getElementById('pre-euler-pi4')?.addEventListener('click', () => setAngle(Math.PI / 4));
    document.getElementById('pre-euler-pi2')?.addEventListener('click', () => setAngle(Math.PI / 2));
    document.getElementById('pre-euler-pi')?.addEventListener('click', () => setAngle(Math.PI));
    document.getElementById('pre-euler-3pi2')?.addEventListener('click', () => setAngle(3 * Math.PI / 2));
    document.getElementById('pre-euler-2pi')?.addEventListener('click', () => setAngle(2 * Math.PI));
  } else {
    // Vector controls listeners
    document.getElementById('slider-re')?.addEventListener('input', (e) => {
      complexRe = parseFloat((e.target as HTMLInputElement).value);
      document.getElementById('label-re')!.textContent = complexRe.toFixed(2);
      updateComplexVectorVisuals();
    });

    document.getElementById('slider-im')?.addEventListener('input', (e) => {
      complexIm = parseFloat((e.target as HTMLInputElement).value);
      document.getElementById('label-im')!.textContent = complexIm.toFixed(2);
      updateComplexVectorVisuals();
    });

    document.getElementById('check-polar')?.addEventListener('change', (e) => {
      complexShowPolar = (e.target as HTMLInputElement).checked;
      updateComplexVectorVisuals();
    });

    document.getElementById('check-modulus')?.addEventListener('change', (e) => {
      complexShowModulus = (e.target as HTMLInputElement).checked;
      updateComplexVectorVisuals();
    });

    document.getElementById('select-roots')?.addEventListener('change', (e) => {
      const val = parseInt((e.target as HTMLSelectElement).value);
      if (val === 0) {
        complexShowRoots = false;
        document.getElementById('label-roots-n')!.textContent = 'Off';
      } else {
        complexShowRoots = true;
        complexRootsN = val;
        document.getElementById('label-roots-n')!.textContent = `N = ${val}`;
      }
      updateComplexVectorVisuals();
    });

    const setVec = (re: number, im: number) => {
      complexRe = re; complexIm = im;
      (document.getElementById('slider-re') as HTMLInputElement).value = String(re);
      (document.getElementById('slider-im') as HTMLInputElement).value = String(im);
      document.getElementById('label-re')!.textContent = re.toFixed(2);
      document.getElementById('label-im')!.textContent = im.toFixed(2);
      updateComplexVectorVisuals();
    };

    document.getElementById('preset-euler')?.addEventListener('click', () => setVec(0, 1));
    document.getElementById('preset-golden')?.addEventListener('click', () => setVec(1, 1.73));
    document.getElementById('preset-diag')?.addEventListener('click', () => setVec(3, 2));
    document.getElementById('preset-neg')?.addEventListener('click', () => setVec(-2, -2));
  }
}


// ==========================================
// TAB SWITCHING & ROUTING
// ==========================================

function switchTab(module: ActiveModule): void {
  currentActiveModule = module;
  window.history.replaceState(null, '', `?tab=${module}`);

  tabIntegral.classList.toggle('active', module === 'integral');
  tabComplex.classList.toggle('active', module === 'complex');
  tabSurface.classList.toggle('active', module === 'surface');
  tabFourier.classList.toggle('active', module === 'fourier');
  tabRectangle.classList.toggle('active', module === 'rectangle');
  tabVectors.classList.toggle('active', module === 'vectors');
  tabMatrices.classList.toggle('active', module === 'matrices');

  if (module !== 'complex') {
    v.latexOverlay.clear();
  }

  if (typeof surfaceControls !== 'undefined' && surfaceControls) {
    surfaceControls.enableOrbit = (module === 'surface');
    surfaceControls.enablePan = (module === 'surface');
    surfaceControls.enableZoom = (module === 'surface');
    if (module !== 'surface') {
      canvas.style.cursor = 'default';
    }
  }

  if (module === 'integral') {
    hudModule.textContent = 'Calculus: Riemann Sums';
    hudModule.style.color = '#f59e0b';
    setupIntegralScene();
    renderIntegralControls();
  } else if (module === 'complex') {
    hudModule.textContent = 'Complex Analysis & LaTeX Typesetting';
    hudModule.style.color = '#38bdf8';
    setupComplexScene();
    renderComplexControls();
  } else if (module === 'surface') {
    hudModule.textContent = 'Multivariable: 3D Surface & Cuboids';
    hudModule.style.color = '#38bdf8';
    setupSurfaceScene();
    renderSurfaceControls();
  } else if (module === 'fourier') {
    hudModule.textContent = 'Harmonics: Fourier Wave Synthesis';
    hudModule.style.color = '#c084fc';
    setupFourierScene();
    renderFourierControls();
  } else if (module === 'rectangle') {
    hudModule.textContent = 'Geometry: Growing Rect & Product Rule';
    hudModule.style.color = '#4ade80';
    setupRectangleScene();
    renderRectangleControls();
  } else if (module === 'vectors') {
    hudModule.textContent = 'Linear Algebra: Vectors';
    hudModule.style.color = '#34d399';
    setupVectorScene();
    renderVectorControls();
  } else if (module === 'matrices') {
    hudModule.textContent = 'Linear Algebra: Matrix Transform';
    hudModule.style.color = '#38bdf8';
    setupMatrixScene();
    renderMatrixControls();
  }
}

tabIntegral.addEventListener('click', () => switchTab('integral'));
tabComplex.addEventListener('click', () => switchTab('complex'));
tabSurface.addEventListener('click', () => switchTab('surface'));
tabFourier.addEventListener('click', () => switchTab('fourier'));
tabRectangle.addEventListener('click', () => switchTab('rectangle'));
tabVectors.addEventListener('click', () => switchTab('vectors'));
tabMatrices.addEventListener('click', () => switchTab('matrices'));

// Unified 3D Orbit and Free Move (Pan) Controls via OrbitControls
const surfaceControls = new OrbitControls({
  camera: surfaceCamera,
  canvas,
  dragMode: surfaceInteractionMode,
  onChange: () => {
    if (currentActiveModule === 'surface') {
      syncVarsFromCamera();
      syncSurfaceControlsUI();
      updateSurfaceVisuals();
    }
  }
});

// Rebind 3D orbit & pan controls when canvas context is hot-swapped
v.onCanvasReplaced((newCanvas) => {
  surfaceControls.setCanvas(newCanvas);
});

// Renderer Backend Toggle (Canvas 2D <-> WebGL 2.0)
if (btnCanvas && btnWebGL) {
  btnCanvas.addEventListener('click', () => {
    v.setRenderer(new Canvas2DRenderer());
    btnCanvas.classList.add('active');
    btnWebGL.classList.remove('active');
    if (hudBackend) hudBackend.textContent = 'Canvas 2D';
  });

  btnWebGL.addEventListener('click', () => {
    try {
      v.setRenderer(new WebGLRenderer());
      btnWebGL.classList.add('active');
      btnCanvas.classList.remove('active');
      if (hudBackend) hudBackend.textContent = 'WebGL 2.0';
    } catch (err: any) {
      alert(`WebGL 2.0 initialization failed: ${err.message}`);
    }
  });
}

// Initial boot - check URL query parameter, defaulting to 'surface' for direct access
const urlTab = (new URLSearchParams(window.location.search).get('tab') as ActiveModule | null);
switchTab(urlTab || 'surface');

// Frame Telemetry Loop & Updaters
v.loop((dt: number) => {
  frameCount++;
  const now = performance.now();
  if (now - lastFpsUpdate >= 250) {
    const fps = (frameCount * 1000) / (now - lastFpsUpdate);
    frameCount = 0;
    lastFpsUpdate = now;

    hudFps.textContent = fps.toFixed(1);
    hudFps.className = fps >= 55 ? 'val val-good' : 'val';
    hudFrameTime.textContent = `${v.engine.renderer.stats.frameTimeMs.toFixed(2)} ms`;
  }

  if (currentActiveModule === 'fourier' && fourierIsPlaying) {
    updateFourierTick(dt);
  } else if (currentActiveModule === 'surface' && surfaceAutoRotate) {
    updateSurfaceTick(dt);
  } else if (currentActiveModule === 'rectangle' && rectIsAnimating) {
    updateRectangleTick(dt);
  } else if (currentActiveModule === 'complex' && complexSubMode === 'euler' && eulerIsPlaying) {
    updateEulerTick(dt);
  }
});

