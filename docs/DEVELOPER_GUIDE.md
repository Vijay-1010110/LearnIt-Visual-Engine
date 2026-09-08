# LearnIt Visual Engine — Master Developer Guide

> **Ultra-lightweight, hardware-accelerated 2D visual engine and compilation pipeline for interactive educational web experiences.**

`LearnItVisualEngine` provides an asymmetric educational graphics framework: the author (or AI) specifies high-level declarative scenes, mathematical curves, or courses, and the browser runs a compact, high-performance runtime with zero external physics overhead, native KaTeX typography, and 60 FPS hardware acceleration.

---

## 📑 Table of Contents

1. [Architectural Philosophy & Execution Modes](#1-architectural-philosophy--execution-modes)
2. [Quick Start & Installation](#2-quick-start--installation)
3. [Integration Methods](#3-integration-methods)
   - [Method A: Web Components (Zero-JS)](#method-a-web-components-zero-js)
   - [Method B: Embed SDK (LearnIt.embed)](#method-b-embed-sdk-learnitembed)
   - [Method C: Interactive Course Player (LearnIt.createCourse)](#method-c-interactive-course-player-learnitcreatecourse)
   - [Method D: Fluent VisualScene API](#method-d-fluent-visualscene-api)
4. [Primitives & Mathematical Objects](#4-primitives--mathematical-objects)
   - [Basic Shapes](#basic-shapes)
   - [CoordinatePlane](#coordinateplane)
   - [ComplexPlane](#complexplane)
   - [MathTex (Vector LaTeX Typography)](#mathtex-vector-latex-typography)
   - [Custom Primitives Extension](#custom-primitives-extension)
5. [Animation, Timeline & State Machine](#5-animation-timeline--state-machine)
6. [Renderers: Canvas 2D & WebGL 2.0](#6-renderers-canvas-2d--webgl-20)
7. [Responsive Scaling & High-DPI Displays](#7-responsive-scaling--high-dpi-displays)
8. [Course Authoring System (CourseIR)](#8-course-authoring-system-courseir)

---

## 1. Architectural Philosophy & Execution Modes

```text
Author / AI specifies intent ──► Compact Scene / Course IR ──► Browser replayer (< 45 KB runtime)
```

Traditional web educational visuals either rely on **heavy video files** (MP4/GIF: high bandwidth, no interactivity, blurry math text) or **heavy 3D/physics frameworks** (Three.js/Matter.js: 1-2 MB bundle, battery drain, poor mobile frame rates).

LearnIt introduces an asymmetric model with three execution modes:
- **Mode A: Static Proofs & Diagrams**: Rendered once to GPU buffer (e.g. Pythagorean theorem, labeled geometric optics). CPU idle is ~0%.
- **Mode B: Procedural Math**: Dynamic mathematical functions evaluated on timeline (e.g. vector rotations, Taylor series, trigonometric waves). CPU usage is 2–5%.
- **Mode C: Baked Trajectory Streams**: Complex physics (particles, fluid flow) are computed ahead-of-time and interpolated in the browser as compact keyframe streams.

---

## 2. Quick Start & Installation

### Option 1: Standalone Script Tag (CDN / Local)
No bundler or build step required. Drop into any HTML page:
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css" />
<script src="dist/learnit.umd.cjs"></script>
```
*Creates `window.LearnIt`.*

### Option 2: NPM Package / ES Module
For Vite, Webpack, Next.js, Nuxt, Astro, or SvelteKit:
```bash
npm install learnit-visual-engine
```
```typescript
import { LearnIt, createVisualScene, CoordinatePlane } from 'learnit-visual-engine';
```

---

## 3. Integration Methods

### Method A: Web Components (Zero-JS)
Ideal for CMS platforms (WordPress, Webflow, Shopify), documentation sites, and static blogs.

```html
<!-- Embed an interactive visual with state buttons -->
<learnit-visual scene="/scenes/spring_oscillator.json" controls style="height: 380px; width: 100%;"></learnit-visual>

<!-- Embed a multi-step interactive course -->
<learnit-course src="/scenes/sample_course.json" layout="split" style="height: 560px;"></learnit-course>
```

Web components automatically register on page load and support responsive layout.

---

### Method B: Embed SDK (`LearnIt.embed`)
Mounts any declarative scene into an existing `<div>` or `<canvas>`:

```typescript
const instance = await LearnIt.embed('#simulation-box', {
  scene: '/scenes/growing_rectangle.json', // or pass SceneIR JSON object directly
  controls: true,                        // auto-generate state switcher buttons
  renderer: 'canvas2d',                  // 'canvas2d' | 'webgl'
  autoResize: true
});

// Programmatically switch states:
instance.applyState('expansion');

// Clean up when leaving page/component:
instance.dispose();
```

---

### Method C: Interactive Course Player (`LearnIt.createCourse`)
Mounts a responsive, multi-step lesson player into any container:

```typescript
const courseRunner = LearnIt.createCourse('#course-container', '/scenes/sample_course.json', {
  layout: 'split',         // 'split' (desktop side-by-side) or 'stacked' (mobile vertical)
  showNavigation: true,    // previous/next step buttons
  showControls: true,      // interactive sliders/buttons
  enableKeyboard: true,    // Left/Right arrow keys change steps
  onStepChange: (index, step) => {
    console.log(`Student reached step ${index + 1}: ${step.title}`);
    // Sync with your LMS backend (SCORM, xAPI, Canvas, Moodle)
  },
  onCheckpointComplete: (stepId, success) => {
    console.log(`Checkpoint ${stepId} status:`, success ? 'PASSED' : 'FAILED');
  },
  onCourseComplete: () => {
    alert('🎉 Course completed!');
  }
});
```

---

### Method D: Fluent `VisualScene` API
For developers writing procedural animations in JavaScript or TypeScript:

```typescript
import { createVisualScene } from 'learnit-visual-engine';

const canvas = document.getElementById('stage') as HTMLCanvasElement;
const v = createVisualScene(canvas, { width: 1280, height: 720 });

// 1. Add a circle
const ball = v.circle({ radius: 30, fill: '#38bdf8' }).at(200, 360);

// 2. Add LaTeX formula
v.latex('E = mc^2', { fontSize: 20, color: '#f8fafc' }).at(200, 300);

// 3. Animate smoothly
v.timeline.add(
  ball.entity.transform.position,
  { x: 800 },
  { duration: 2.0, ease: 'easeOutQuad' }
);
```

---

## 4. Primitives & Mathematical Objects

All visual objects inherit from `Primitive` and attach to `Entity` nodes in the hierarchical scene graph.

### Basic Shapes
- **Circle**: `new Circle({ radius: 25, fill: '#38bdf8', stroke: '#ffffff', strokeWidth: 2 })`
- **Rectangle**: `new Rectangle({ width: 120, height: 80, cornerRadius: 8, fill: '#1e293b' })`
- **Line**: `new Line({ start: [0, 0], end: [200, 100], color: '#38bdf8', width: 2, dash: [4, 4] })`
- **Arrow**: `new Arrow({ start: [0, 0], end: [150, 0], color: '#f59e0b', width: 3, headLength: 14 })`
- **TextLabel**: `new TextLabel({ text: 'Velocity (v)', fontSize: 16, color: '#e2e8f0' })`
- **Polygon**: `new Polygon({ points: [[0,0], [100,0], [50,80]], fill: 'rgba(56,189,248,0.3)', stroke: '#38bdf8' })`

---

### CoordinatePlane
A high-level 2D Cartesian coordinate grid with axis labels, tick marks, clickable lattice points, and curve plotting:

```typescript
import { CoordinatePlane } from 'learnit-visual-engine';

const plane = new CoordinatePlane({
  origin: [450, 360],              // Screen pixel center of (0, 0)
  unitSize: 60,                     // Pixels per math unit
  xRange: [-6, 6],
  yRange: [-5, 5],
  gridStyle: 'dots',                // 'dots' | 'lines' | 'both'
  dotRadius: 2.5,
  dotColor: 'rgba(148, 163, 184, 0.45)',
  showNumbers: true,
  xAxisLabel: 'x',
  yAxisLabel: 'y'
});

plane.addToScene(scene);

// Convert between math and screen coordinates:
const [screenX, screenY] = plane.coordsToPoint(2, 3);
const [mathX, mathY] = plane.pointToCoords(screenX, screenY);

// Interactive grid snapping (e.g. mouse clicks):
const snapped = plane.getNearestGridPoint(e.clientX - rect.left, e.clientY - rect.top, 25);
if (snapped) {
  console.log(`Snapped to discrete point (${snapped.x}, ${snapped.y})`);
}

// Plot a mathematical function y = f(x):
plane.plotFunction((x) => Math.sin(x), { color: '#38bdf8', width: 2.5 });
```

---

### ComplexPlane
Argand diagram representation for complex numbers:

```typescript
import { ComplexPlane, Complex } from 'learnit-visual-engine';

const plane = new ComplexPlane({ origin: [640, 360], unitSize: 50 });
plane.addToScene(scene);

const z = Complex.from(3, 4); // 3 + 4i
plane.plotComplex(z, {
  showComponents: true,     // Re and Im projection lines
  showAngleArc: true,       // Arg(z) angle arc
  showModulusCircle: true   // |z| radius circle
});

// Plot roots of unity polygon:
plane.plotRootsOfUnity(5, { connectPolygon: true });
```

---

### MathTex (Vector LaTeX Typography)
Renders 100% crisp mathematical equations via KaTeX in an overlay layer synchronized with the canvas:

```typescript
v.latex('\\int_{0}^{\\infty} e^{-x^2} dx = \\frac{\\sqrt{\\pi}}{2}', {
  fontSize: 18,
  color: '#38bdf8',
  background: 'rgba(15, 23, 42, 0.9)',
  border: '1px solid rgba(56, 189, 248, 0.3)',
  padding: 6,
  borderRadius: 8
}).at(300, 100);
```

---

### Custom Primitives Extension
Extend the engine with your own domain-specific primitives (e.g., custom circuits, molecules, or neural network nodes):

```typescript
import { PrimitiveRegistry, Primitive, PrimitiveFactory, DrawHandler } from 'learnit-visual-engine';

// 1. Define custom primitive class
class ResistorPrimitive extends Primitive {
  public resistance: number;
  constructor(resistance = 100) {
    super();
    this.type = 'resistor';
    this.resistance = resistance;
  }
}

// 2. Define factory & 2D canvas draw handler
const factory: PrimitiveFactory = (cfg) => new ResistorPrimitive(cfg.resistance);
const drawHandler: DrawHandler = (ctx, prim) => {
  ctx.beginPath();
  // Draw zigzag resistor waveform...
  ctx.strokeStyle = '#f59e0b';
  ctx.stroke();
};

// 3. Register into engine
PrimitiveRegistry.register('resistor', factory, drawHandler);
```

---

## 5. Animation, Timeline & State Machine

`LearnItVisualEngine` includes a deterministic timeline and tweening engine:

```typescript
import { Timeline, Tween } from 'learnit-visual-engine';

const timeline = new Timeline();

// Smooth property tweening:
const tween = new Tween(
  ball.transform.position,
  { x: 500, y: 200 },
  {
    duration: 1.5,
    ease: 'easeInOutCubic',
    onUpdate: (val) => console.log('Position:', val),
    onComplete: () => console.log('Arrived!')
  }
);

timeline.addTween(tween);

// In your game/render loop:
timeline.update(dt);
```

### Supported Easing Functions
- Linear: `'linear'`
- Quadratic: `'easeInQuad'`, `'easeOutQuad'`, `'easeInOutQuad'`
- Cubic: `'easeInCubic'`, `'easeOutCubic'`, `'easeInOutCubic'`
- Quartic, Quintic, Exponential, and Elastic: `'easeOutElastic'`

---

## 6. Renderers: Canvas 2D & WebGL 2.0

LearnIt includes two pluggable renderers implementing `IRenderer`:
- `Canvas2DRenderer`: Universal compatibility, zero shader compilation, fallback for older devices.
- `WebGLRenderer`: Hardware-accelerated GPU pipeline with SDF (Signed Distance Field) anti-aliasing for shapes, high-speed particle rendering, and instanced draw calls.

### Switching Renderers at Runtime
```typescript
engine.setRenderer(new WebGLRenderer());
```
The engine automatically handles HTML5 canvas context replacement seamlessly without re-instantiating the scene graph.

---

## 7. Responsive Scaling & High-DPI Displays

The engine uses physical-to-CSS pixel mapping with device pixel ratio (DPR) awareness:
- `canvas.width = Math.round(width * dpr)` (buffer resolution)
- `canvas.style.width = width + 'px'` (CSS layout)
- Transforms are scaled automatically via `ctx.setTransform(a*dpr, b*dpr, c*dpr, d*dpr, tx*dpr, ty*dpr)`.
- All scene coordinates (`sx`, `sy`), `plane.coordsToPoint()`, and mouse events (`e.clientX - rect.left`) operate strictly in **CSS pixels**, ensuring 1:1 parity across standard, Retina, and 125%/150% Windows scaled displays.

---

## 8. Course Authoring System (CourseIR)

Courses are defined in declarative JSON:
```json
{
  "id": "calculus_product_rule_101",
  "title": "Calculus: The Geometric Product Rule",
  "author": "LearnIt Faculty",
  "defaultScene": "/scenes/growing_rectangle.json",
  "steps": [
    {
      "id": "step_intro",
      "title": "1. The Initial Area A = u · v",
      "content": "Imagine a rectangle with side lengths $u$ and $v$. The total area is $$A = u \\cdot v$$",
      "initialState": "initial_uv",
      "controls": [
        { "id": "slider_u", "type": "slider", "label": "Base Width (u)", "min": 100, "max": 350, "value": 240 }
      ],
      "checkpoint": {
        "prompt": "Set base width $u = 300\\text{px}$ to establish a wide initial rectangle.",
        "validate": "values.slider_u >= 295 && values.slider_u <= 305",
        "hint": "Drag the 'Base Width (u)' slider to 300px.",
        "successMessage": "Correct! You unlocked the next step."
      }
    }
  ]
}
```
See [`docs/EMBEDDING_GUIDE.md`](file:///d:/Antigravity%20projects/LearnIt%20visual%20Engine/docs/EMBEDDING_GUIDE.md) for complete framework integration recipes (React, Next.js, Vue 3, vanilla HTML, and WordPress).
