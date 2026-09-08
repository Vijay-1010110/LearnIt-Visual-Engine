import { createVisualScene, VisualScene } from '../packages/runtime/src/controller/VisualScene';
import { WebGLRenderer } from '../packages/runtime/src/renderers/WebGLRenderer';
import { Canvas2DRenderer } from '../packages/runtime/src/renderers/Canvas2DRenderer';

// --- Linear Algebra & Regression Math (Zero Dependencies) ---

interface DataPoint {
  x: number;
  y: number;
}

// Pseudo-random Gaussian using Box-Muller transform
function createRng(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;

  function next(): number {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  }

  function nextGaussian(mean = 0, std = 1): number {
    const u1 = Math.max(1e-15, next());
    const u2 = next();
    const z0 = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
    return mean + z0 * std;
  }

  return { next, nextGaussian };
}

// Ground truth underlying natural function f(x)
function groundTruth(x: number): number {
  return Math.sin(1.15 * Math.PI * x) - 0.3 * Math.cos(2.4 * Math.PI * x);
}

// Gaussian elimination with partial pivoting to solve A * w = b
function solveLinearSystem(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M: number[][] = A.map((row, i) => [...row, b[i]]);

  for (let i = 0; i < n; i++) {
    let maxRow = i;
    for (let k = i + 1; k < n; k++) {
      if (Math.abs(M[k][i]) > Math.abs(M[maxRow][i])) {
        maxRow = k;
      }
    }
    [M[i], M[maxRow]] = [M[maxRow], M[i]];

    if (Math.abs(M[i][i]) < 1e-12) continue;

    for (let k = i + 1; k < n; k++) {
      const factor = M[k][i] / M[i][i];
      for (let j = i; j <= n; j++) {
        M[k][j] -= factor * M[i][j];
      }
    }
  }

  const result = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let sum = M[i][n];
    for (let j = i + 1; j < n; j++) {
      sum -= M[i][j] * result[j];
    }
    result[i] = Math.abs(M[i][i]) > 1e-12 ? sum / M[i][i] : 0;
  }
  return result;
}

// Ridge Polynomial Regression: (X^T * X + lambda * I') * W = X^T * Y
function fitPolynomial(points: DataPoint[], degree: number, lambda: number = 0): number[] {
  const m = degree + 1;
  const XtX: number[][] = Array.from({ length: m }, () => new Array(m).fill(0));
  const XtY: number[] = new Array(m).fill(0);

  for (const p of points) {
    const powers = new Array(m);
    powers[0] = 1;
    for (let j = 1; j < m; j++) {
      powers[j] = powers[j - 1] * p.x;
    }

    for (let r = 0; r < m; r++) {
      XtY[r] += powers[r] * p.y;
      for (let c = 0; c < m; c++) {
        XtX[r][c] += powers[r] * powers[c];
      }
    }
  }

  // Regularize weights w_1 .. w_d (do not penalize bias w_0)
  for (let r = 1; r < m; r++) {
    XtX[r][r] += lambda;
  }

  return solveLinearSystem(XtX, XtY);
}

// Evaluate polynomial prediction at x: y = w0 + w1*x + w2*x^2 + ...
function evalPoly(weights: number[], x: number): number {
  let res = 0;
  let xp = 1;
  for (let i = 0; i < weights.length; i++) {
    res += weights[i] * xp;
    xp *= x;
  }
  return res;
}

// Mean Squared Error (MSE)
function computeMSE(points: DataPoint[], weights: number[]): number {
  if (points.length === 0) return 0;
  let sum = 0;
  for (const p of points) {
    const diff = evalPoly(weights, p.x) - p.y;
    sum += diff * diff;
  }
  return sum / points.length;
}

// --- Application Controller & Visual Scene ---

class MLLaboratoryApp {
  private v: VisualScene;

  // Hyperparameters
  private degree = 3;
  private lambda = 0;
  private sampleCount = 16;
  private noise = 0.20;
  private showTestPoints = true;
  private showResiduals = true;
  private seed = 42;
  private isWebGL = false;

  // Datasets
  private trainPoints: DataPoint[] = [];
  private testPoints: DataPoint[] = [];

  // Canvas Viewport Coordinates (1280 x 720)
  // Left: Regression Plot (590w x 530h)
  private readonly leftPlot = {
    x: 70,
    y: 110,
    w: 590,
    h: 530,
    xMin: -1.05,
    xMax: 1.05,
    yMin: -1.8,
    yMax: 1.8
  };

  // Right: Bias-Variance Curve Plot (500w x 530h)
  private readonly rightPlot = {
    x: 720,
    y: 110,
    w: 500,
    h: 530,
    dMin: 1,
    dMax: 14,
    mseMax: 1.2
  };

  constructor() {
    const canvas = document.getElementById('stage') as HTMLCanvasElement;
    this.v = createVisualScene(canvas, {
      width: 1280,
      height: 720,
      backgroundColor: '#030611',
      renderer: new Canvas2DRenderer()
    });

    this.generateDatasets();
    this.bindUI();
    this.render();
  }

  private generateDatasets(): void {
    const rng = createRng(this.seed);
    this.trainPoints = [];
    this.testPoints = [];

    // Generate stratified training points
    for (let i = 0; i < this.sampleCount; i++) {
      const step = 1.9 / (this.sampleCount - 1);
      const x = -0.95 + i * step + (rng.next() - 0.5) * 0.04;
      const cleanY = groundTruth(x);
      const y = cleanY + rng.nextGaussian(0, this.noise);
      this.trainPoints.push({ x, y });
    }

    // Generate 25 held-out test points across the domain
    const testRng = createRng(this.seed + 999);
    for (let i = 0; i < 25; i++) {
      const x = -0.92 + testRng.next() * 1.84;
      const cleanY = groundTruth(x);
      const y = cleanY + testRng.nextGaussian(0, this.noise);
      this.testPoints.push({ x, y });
    }
  }

  private toLeftPx(x: number, y: number): [number, number] {
    const lp = this.leftPlot;
    const px = lp.x + ((x - lp.xMin) / (lp.xMax - lp.xMin)) * lp.w;
    const py = lp.y + lp.h - ((y - lp.yMin) / (lp.yMax - lp.yMin)) * lp.h;
    return [px, py];
  }

  private toRightPx(degree: number, mse: number): [number, number] {
    const rp = this.rightPlot;
    const px = rp.x + ((degree - rp.dMin) / (rp.dMax - rp.dMin)) * rp.w;
    const norm = Math.min(1, Math.log10(1 + mse * 4) / Math.log10(1 + rp.mseMax * 4));
    const py = rp.y + rp.h - norm * rp.h;
    return [px, py];
  }

  private render(): void {
    // Clear root scene entities
    this.v.scene.root.children.length = 0;

    // 1. Train current model
    const weights = fitPolynomial(this.trainPoints, this.degree, this.lambda);
    const trainMSE = computeMSE(this.trainPoints, weights);
    const testMSE = computeMSE(this.testPoints, weights);

    // 2. Compute loss curves for all degrees 1..14
    const allTrainMSE: number[] = [];
    const allTestMSE: number[] = [];
    for (let d = 1; d <= 14; d++) {
      const w = fitPolynomial(this.trainPoints, d, this.lambda);
      allTrainMSE.push(computeMSE(this.trainPoints, w));
      allTestMSE.push(computeMSE(this.testPoints, w));
    }

    // 3. Render Background Panels & Titles
    this.renderPanels();

    // 4. Render Left Graph (Regression Visualizer)
    this.renderRegressionPlot(weights);

    // 5. Render Right Graph (Bias-Variance Tradeoff Curves)
    this.renderLossCurves(allTrainMSE, allTestMSE, trainMSE, testMSE);

    // 6. Update HUD Telemetry
    this.updateHUD(trainMSE, testMSE);
  }

  private renderPanels(): void {
    // Left Box Container
    this.v.rectangle({
      width: this.leftPlot.w + 24,
      height: this.leftPlot.h + 24,
      fill: 'rgba(15, 23, 42, 0.45)',
      stroke: '#1e293b',
      strokeWidth: 1.5,
      cornerRadius: 10
    }).at(this.leftPlot.x + this.leftPlot.w / 2, this.leftPlot.y + this.leftPlot.h / 2);

    // Left Title
    this.v.text('MODEL HYPOTHESIS vs GROUND TRUTH', {
      fontSize: 13,
      fontWeight: '700',
      color: '#38bdf8'
    }).at(this.leftPlot.x + 10, this.leftPlot.y - 14);

    // Right Box Container
    this.v.rectangle({
      width: this.rightPlot.w + 24,
      height: this.rightPlot.h + 24,
      fill: 'rgba(15, 23, 42, 0.45)',
      stroke: '#1e293b',
      strokeWidth: 1.5,
      cornerRadius: 10
    }).at(this.rightPlot.x + this.rightPlot.w / 2, this.rightPlot.y + this.rightPlot.h / 2);

    // Right Title
    this.v.text('BIAS - VARIANCE TRADEOFF (LOSS CURVES)', {
      fontSize: 13,
      fontWeight: '700',
      color: '#c084fc'
    }).at(this.rightPlot.x + 10, this.rightPlot.y - 14);
  }

  private renderRegressionPlot(weights: number[]): void {
    const lp = this.leftPlot;

    // Grid lines & Zero-axis
    for (let gx = -1.0; gx <= 1.0; gx += 0.5) {
      const [px0, py0] = this.toLeftPx(gx, lp.yMin);
      const [, py1] = this.toLeftPx(gx, lp.yMax);
      const isZero = Math.abs(gx) < 0.01;
      this.v.line({
        start: [px0, py0],
        end: [px0, py1],
        color: isZero ? '#475569' : '#1e293b',
        width: isZero ? 1.5 : 1
      });
      this.v.text(gx.toFixed(1), { fontSize: 10, color: '#64748b' }).at(px0 - 8, py0 + 12);
    }

    for (let gy = -1.5; gy <= 1.5; gy += 0.5) {
      const [px0, py0] = this.toLeftPx(lp.xMin, gy);
      const [px1] = this.toLeftPx(lp.xMax, gy);
      const isZero = Math.abs(gy) < 0.01;
      this.v.line({
        start: [px0, py0],
        end: [px1, py0],
        color: isZero ? '#475569' : '#1e293b',
        width: isZero ? 1.5 : 1
      });
      if (!isZero) {
        this.v.text(gy.toFixed(1), { fontSize: 10, color: '#64748b' }).at(px0 - 24, py0 - 4);
      }
    }

    // 1. Draw True Ground Truth Curve f(x)
    const curveSteps = 140;
    for (let i = 0; i < curveSteps; i++) {
      const x0 = lp.xMin + (i / curveSteps) * (lp.xMax - lp.xMin);
      const x1 = lp.xMin + ((i + 1) / curveSteps) * (lp.xMax - lp.xMin);
      const p0 = this.toLeftPx(x0, groundTruth(x0));
      const p1 = this.toLeftPx(x1, groundTruth(x1));
      this.v.line({ start: p0, end: p1, color: '#22c55e', width: 2.2 });
    }

    // 2. Draw Fitted Model Hypothesis Curve f_hat(x)
    for (let i = 0; i < curveSteps; i++) {
      const x0 = lp.xMin + (i / curveSteps) * (lp.xMax - lp.xMin);
      const x1 = lp.xMin + ((i + 1) / curveSteps) * (lp.xMax - lp.xMin);
      const y0 = Math.max(-2.5, Math.min(2.5, evalPoly(weights, x0)));
      const y1 = Math.max(-2.5, Math.min(2.5, evalPoly(weights, x1)));
      const p0 = this.toLeftPx(x0, y0);
      const p1 = this.toLeftPx(x1, y1);
      this.v.line({ start: p0, end: p1, color: '#f43f5e', width: 3.2 });
    }

    // 3. Draw Residual Stems (if enabled)
    if (this.showResiduals) {
      for (const pt of this.trainPoints) {
        const predY = evalPoly(weights, pt.x);
        const pTrain = this.toLeftPx(pt.x, pt.y);
        const pPred = this.toLeftPx(pt.x, Math.max(-2.5, Math.min(2.5, predY)));
        this.v.line({
          start: pTrain,
          end: pPred,
          color: 'rgba(244, 63, 94, 0.45)',
          width: 1.5,
          dash: [3, 3]
        });
      }
    }

    // 4. Draw Test Points (if enabled)
    if (this.showTestPoints) {
      for (const pt of this.testPoints) {
        const [px, py] = this.toLeftPx(pt.x, pt.y);
        this.v.circle({
          radius: 5,
          fill: 'transparent',
          stroke: '#ec4899',
          strokeWidth: 2
        }).at(px, py);
      }
    }

    // 5. Draw Training Data Points
    for (const pt of this.trainPoints) {
      const [px, py] = this.toLeftPx(pt.x, pt.y);
      this.v.circle({
        radius: 6,
        fill: '#38bdf8',
        stroke: '#030611',
        strokeWidth: 2
      }).at(px, py);
    }
  }

  private renderLossCurves(allTrainMSE: number[], allTestMSE: number[], curTrainMSE: number, curTestMSE: number): void {
    const rp = this.rightPlot;

    // Background Shaded Zones: Underfit (1-2), Optimal (3-4), Overfit (5-14)
    const [xZone1] = this.toRightPx(1, 0);
    const [xZone2] = this.toRightPx(2.5, 0);
    const [xZone3] = this.toRightPx(4.5, 0);
    const [xZone4] = this.toRightPx(14, 0);

    // Underfit zone tint
    this.v.rectangle({
      width: xZone2 - xZone1,
      height: rp.h,
      fill: 'rgba(245, 158, 11, 0.07)',
      anchor: [0, 0]
    }).at(xZone1, rp.y);

    this.v.text('UNDERFITTING ZONE', { fontSize: 10, fontWeight: '700', color: 'rgba(251, 191, 36, 0.6)' })
      .at(xZone1 + 8, rp.y + 18);

    // Optimal zone tint
    this.v.rectangle({
      width: xZone3 - xZone2,
      height: rp.h,
      fill: 'rgba(34, 197, 94, 0.1)',
      anchor: [0, 0]
    }).at(xZone2, rp.y);

    this.v.text('SWEET SPOT', { fontSize: 10, fontWeight: '700', color: 'rgba(74, 222, 128, 0.8)' })
      .at(xZone2 + 6, rp.y + 18);

    // Overfitting zone tint
    this.v.rectangle({
      width: xZone4 - xZone3,
      height: rp.h,
      fill: 'rgba(239, 68, 68, 0.08)',
      anchor: [0, 0]
    }).at(xZone3, rp.y);

    this.v.text('OVERFITTING ZONE (HIGH VARIANCE)', { fontSize: 10, fontWeight: '700', color: 'rgba(248, 113, 113, 0.6)' })
      .at(xZone3 + 12, rp.y + 18);

    // X Ticks (Degrees 1 to 14)
    for (let d = 1; d <= 14; d++) {
      const [px, py] = this.toRightPx(d, 0);
      const isCur = d === this.degree;
      this.v.line({
        start: [px, rp.y],
        end: [px, rp.y + rp.h],
        color: isCur ? 'rgba(56, 189, 248, 0.3)' : '#1e293b',
        width: 1
      });
      this.v.text(`d=${d}`, {
        fontSize: 9,
        fontWeight: isCur ? '700' : '400',
        color: isCur ? '#38bdf8' : '#64748b'
      }).at(px - 10, py + 12);
    }

    // Y Axis Zero Base
    const [, pyBase] = this.toRightPx(1, 0);
    this.v.line({
      start: [rp.x, pyBase],
      end: [rp.x + rp.w, pyBase],
      color: '#475569',
      width: 1.5
    });

    // Draw Training Loss Polyline (Blue)
    for (let i = 0; i < allTrainMSE.length - 1; i++) {
      const d0 = i + 1;
      const d1 = i + 2;
      const p0 = this.toRightPx(d0, allTrainMSE[i]);
      const p1 = this.toRightPx(d1, allTrainMSE[i + 1]);
      this.v.line({ start: p0, end: p1, color: '#60a5fa', width: 2.5 });
      this.v.circle({ radius: 3.5, fill: '#60a5fa' }).at(p0[0], p0[1]);
    }
    const lastTrainPt = this.toRightPx(14, allTrainMSE[13]);
    this.v.circle({ radius: 3.5, fill: '#60a5fa' }).at(lastTrainPt[0], lastTrainPt[1]);

    // Draw Test / Validation Loss Polyline (Red/U-Curve)
    for (let i = 0; i < allTestMSE.length - 1; i++) {
      const d0 = i + 1;
      const d1 = i + 2;
      const p0 = this.toRightPx(d0, allTestMSE[i]);
      const p1 = this.toRightPx(d1, allTestMSE[i + 1]);
      this.v.line({ start: p0, end: p1, color: '#ef4444', width: 2.8 });
      this.v.circle({ radius: 3.5, fill: '#ef4444' }).at(p0[0], p0[1]);
    }
    const lastTestPt = this.toRightPx(14, allTestMSE[13]);
    this.v.circle({ radius: 3.5, fill: '#ef4444' }).at(lastTestPt[0], lastTestPt[1]);

    // Active Cursor on Current Degree
    const [curPx] = this.toRightPx(this.degree, 0);
    this.v.line({
      start: [curPx, rp.y],
      end: [curPx, rp.y + rp.h],
      color: '#38bdf8',
      width: 2,
      dash: [4, 4]
    });

    // Highlighting Current Dots
    const pCurTrain = this.toRightPx(this.degree, curTrainMSE);
    const pCurTest = this.toRightPx(this.degree, curTestMSE);

    this.v.circle({ radius: 7, fill: '#60a5fa', stroke: '#ffffff', strokeWidth: 2 }).at(pCurTrain[0], pCurTrain[1]);
    this.v.circle({ radius: 7, fill: '#ef4444', stroke: '#ffffff', strokeWidth: 2 }).at(pCurTest[0], pCurTest[1]);
  }

  private updateHUD(trainMSE: number, testMSE: number): void {
    const badge = document.getElementById('hudStateBadge')!;
    const hudDegree = document.getElementById('hudDegree')!;
    const hudTrainMSE = document.getElementById('hudTrainMSE')!;
    const hudTestMSE = document.getElementById('hudTestMSE')!;
    const hudLambda = document.getElementById('hudLambda')!;
    const hudDiagnosis = document.getElementById('hudDiagnosis')!;

    hudDegree.textContent = `${this.degree}`;
    hudTrainMSE.textContent = trainMSE.toFixed(4);
    hudTestMSE.textContent = testMSE.toFixed(4);
    hudLambda.textContent = this.lambda.toFixed(3);

    // Update diagnosis
    if (this.degree <= 2) {
      badge.textContent = 'High Bias (Underfit)';
      badge.className = 'state-badge state-underfit';
      hudDiagnosis.textContent = 'Model is too simple to capture the underlying pattern. Both training and validation errors are high.';
    } else if (this.degree <= 4 || this.lambda >= 0.02) {
      badge.textContent = this.lambda >= 0.02 ? 'Regularized (Generalizing)' : 'Sweet Spot (Optimal)';
      badge.className = 'state-badge state-optimal';
      hudDiagnosis.textContent = 'Model captures true signal while ignoring noise. Validation loss is minimized.';
    } else {
      badge.textContent = 'High Variance (Overfit)';
      badge.className = 'state-badge state-overfit';
      hudDiagnosis.textContent = 'Model fits training noise and oscillates wildly near boundaries. Validation loss spikes dramatically!';
    }
  }

  private bindUI(): void {
    const sliderDegree = document.getElementById('sliderDegree') as HTMLInputElement;
    const sliderLambda = document.getElementById('sliderLambda') as HTMLInputElement;
    const sliderSamples = document.getElementById('sliderSamples') as HTMLInputElement;
    const sliderNoise = document.getElementById('sliderNoise') as HTMLInputElement;

    const lblDegree = document.getElementById('lblDegree')!;
    const lblLambda = document.getElementById('lblLambda')!;
    const lblSamples = document.getElementById('lblSamples')!;
    const lblNoise = document.getElementById('lblNoise')!;

    const chkTestPoints = document.getElementById('chkTestPoints') as HTMLInputElement;
    const chkResiduals = document.getElementById('chkResiduals') as HTMLInputElement;
    const btnResample = document.getElementById('btnResample')!;
    const btnToggleRenderer = document.getElementById('btnToggleRenderer')!;

    // Presets
    const btnUnderfit = document.getElementById('btnUnderfit')!;
    const btnOptimal = document.getElementById('btnOptimal')!;
    const btnOverfit = document.getElementById('btnOverfit')!;
    const btnRidge = document.getElementById('btnRidge')!;

    const clearPresetActive = () => {
      [btnUnderfit, btnOptimal, btnOverfit, btnRidge].forEach(b => b.classList.remove('active'));
    };

    sliderDegree.addEventListener('input', () => {
      this.degree = parseInt(sliderDegree.value, 10);
      lblDegree.textContent = `${this.degree}`;
      clearPresetActive();
      this.render();
    });

    sliderLambda.addEventListener('input', () => {
      this.lambda = parseFloat(sliderLambda.value);
      lblLambda.textContent = this.lambda.toFixed(3);
      clearPresetActive();
      this.render();
    });

    sliderSamples.addEventListener('input', () => {
      this.sampleCount = parseInt(sliderSamples.value, 10);
      lblSamples.textContent = `${this.sampleCount}`;
      this.generateDatasets();
      this.render();
    });

    sliderNoise.addEventListener('input', () => {
      this.noise = parseFloat(sliderNoise.value);
      lblNoise.textContent = this.noise.toFixed(2);
      this.generateDatasets();
      this.render();
    });

    chkTestPoints.addEventListener('change', () => {
      this.showTestPoints = chkTestPoints.checked;
      this.render();
    });

    chkResiduals.addEventListener('change', () => {
      this.showResiduals = chkResiduals.checked;
      this.render();
    });

    btnResample.addEventListener('click', () => {
      this.seed = Math.floor(Math.random() * 100000);
      this.generateDatasets();
      this.render();
    });

    btnToggleRenderer.addEventListener('click', () => {
      this.isWebGL = !this.isWebGL;
      const nextRenderer = this.isWebGL ? new WebGLRenderer() : new Canvas2DRenderer();
      this.v.setRenderer(nextRenderer);
      btnToggleRenderer.textContent = `Renderer: ${this.isWebGL ? 'WebGL' : 'Canvas 2D'}`;
    });

    // Preset handlers
    btnUnderfit.addEventListener('click', () => {
      clearPresetActive();
      btnUnderfit.classList.add('active');
      this.degree = 1;
      this.lambda = 0;
      sliderDegree.value = '1';
      lblDegree.textContent = '1';
      sliderLambda.value = '0';
      lblLambda.textContent = '0.000';
      this.render();
    });

    btnOptimal.addEventListener('click', () => {
      clearPresetActive();
      btnOptimal.classList.add('active');
      this.degree = 3;
      this.lambda = 0;
      sliderDegree.value = '3';
      lblDegree.textContent = '3';
      sliderLambda.value = '0';
      lblLambda.textContent = '0.000';
      this.render();
    });

    btnOverfit.addEventListener('click', () => {
      clearPresetActive();
      btnOverfit.classList.add('active');
      this.degree = 12;
      this.lambda = 0;
      sliderDegree.value = '12';
      lblDegree.textContent = '12';
      sliderLambda.value = '0';
      lblLambda.textContent = '0.000';
      this.render();
    });

    btnRidge.addEventListener('click', () => {
      clearPresetActive();
      btnRidge.classList.add('active');
      this.degree = 12;
      this.lambda = 0.05;
      sliderDegree.value = '12';
      lblDegree.textContent = '12';
      sliderLambda.value = '0.05';
      lblLambda.textContent = '0.050';
      this.render();
    });
  }
}

// Initialize on DOM load
window.addEventListener('DOMContentLoaded', () => {
  new MLLaboratoryApp();
});
