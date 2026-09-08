# Roadmap & Action Items (TODOS): LearnItVisualEngine

This roadmap outlines all tasks across the development phases of LearnItVisualEngine. Check items off as they are completed.

---

## Milestone 0: Documentation & Project Setup (Foundation)
- [x] Create project goal specification (`PROJECT_GOAL.md`)
- [x] Create complete 18-layer architecture document (`ARCHITECTURE.md`)
- [x] Create system context & technical invariants document (`CONTEXT.md`)
- [x] Create 3-stage iterative workflow document (`WORKFLOW.md`)
- [x] Create roadmap and milestone tracking (`TODOS.md`)
- [x] Create session handover protocol (`HANDOVER_CONTEXT.md`)
- [x] Create timestamped progress tracking journal (`JOURNAL.md`)
- [x] Create root project guide (`README.md`)
- [x] Initialize repository package structure (`package.json`, `tsconfig.json`, `vite.config.ts`)

---

## Milestone 1: Math Library & Core Runtime Foundation (Stage 1)
- [x] Implement zero-allocation 2D math primitives:
  - [x] `Vec2` (vector operations, dot, normal, magnitude, lerp)
  - [x] `Mat3` (matrix affine transforms, translation, rotation, scale, inversion)
  - [x] `AABB` (Axis-Aligned Bounding Box calculation, union, intersection)
- [x] Implement `Entity` and `Scene` hierarchy:
  - [x] Unique ID assignment and entity lifecycle (`create`, `destroy`, `findByName`)
  - [x] Parent-child node hierarchy with local-to-world transform calculation
  - [x] Hierarchical dirty flag propagation to avoid redundant matrix math
- [x] Implement basic Scene IR parser:
  - [x] JSON schema definition for entities and transform properties (`packages/runtime/src/parser/SceneIR.ts`)
  - [x] Scene deserializer into runtime entity tree (`packages/runtime/src/parser/SceneParser.ts`)

---

## Milestone 2: Rendering Abstraction & Primitives (Stage 1)
- [x] Define `IRenderer` interface:
  - [x] Context initialization, viewport resize, clear, frame begin, frame end
  - [x] Batching and draw call contract
- [x] Implement `Canvas2DRenderer` (Universal Fallback):
  - [x] Smooth line, stroke, fill, and transform stack integration
  - [x] Circle, rectangle, rounded rectangle, polygon rendering
  - [x] Arrowhead rendering with parametric heads
  - [x] Text rendering with crisp DPR scaling
- [x] Implement `WebGLRenderer` (Primary GPU Backend):
  - [x] WebGL2 / WebGL1 context creation and extension checks
  - [x] Dynamic vertex/index buffer management
  - [x] Shaders for anti-aliased 2D shapes (SDF circles, rects, lines)
  - [x] Instanced/batched draw calls for high-density primitives (`Particles`)
- [x] Implement Semantic Primitives:
  - [x] `Circle`, `Rectangle`, `Line`, `Arrow`, `TextLabel`, `Particles`

---

## Milestone 3: Animation Timeline & Manim-Style Fluent Controller (Stage 1)
- [x] Implement `Timeline`:
  - [x] Master clock with play, pause, sequence, and parallel execution
  - [x] Promise-based animation triggers (`await v.play(...)`)
- [x] Implement Interpolators & Easing Curves:
  - [x] `linear`, `easeInQuad`, `easeOutQuad`, `easeInOutCubic`, `bounce`, `elastic`, `smoothstep`
  - [x] Tween property interpolation (`moveTo`, `scaleTo`, `rotateTo`, `fadeIn`, `fadeOut`)
- [x] Implement High-Level Manim-Style Fluent Controller (`packages/runtime/src/controller/`):
  - [x] `VisualScene`: Simple one-line scene generation (`v.circle()`, `v.rectangle()`, `v.text()`, `v.arrow()`, `v.particles()`)
  - [x] `FluentEntity`: Chainable spatial layout (`.at()`, `.moveBy()`, `.scale()`, `.above()`, `.below()`, `.rightOf()`)
  - [x] Interactive Air Compression Pressure Wave simulation demo (`examples/pressure_waves.html`)
- [x] Implement Adaptive Visual State Machine:
  - [x] Named visual states (`SceneIRState`)
  - [x] Declarative transitions between property sets (`applyState`)

---

## Milestone 4: Web Component Shell (`<visual-scene>`)
- [ ] Scaffold Custom Element class `VisualSceneElement`:
  - [ ] Shadow DOM encapsulation
  - [ ] Canvas mounting, automatic DevicePixelRatio (DPR) handling
  - [ ] ResizeObserver for dynamic responsive layout
- [ ] Implement public JavaScript API:
  - [ ] `.load(sceneData)`
  - [ ] `.play()`, `.pause()`, `.seek(time)`
  - [ ] `.setState(stateName, duration)`
  - [ ] Custom event dispatching (`"scene-loaded"`, `"state-changed"`, `"timeline-ended"`)

---

## Milestone 5: Manual Work & Canonical Test Suite (Stage 2)
- [x] Build interactive browser test harness (`examples/index.html`):
  - [x] Switcher between WebGL and Canvas 2D renderers
  - [x] FPS counter, draw call counter, and frame timing metrics
  - [x] Planetary orbital system and hydraulic piston schematic
- [x] Build Air Compression Pressure Wave simulation (`examples/pressure_waves.html`):
  - [x] 800-particle acoustic wave simulation with longitudinal compression/rarefaction
  - [x] Dynamic real-time sinusoidal pressure curve ΔP(x, t)
- [x] Build Interactive Math Laboratory (`examples/math_lab.html`):
  - [x] **Area Under Curve:** Dynamic Riemann sums (Left, Right, Midpoint) converging to definite integral
  - [x] **Vector Mathematics:** Vector addition, components, parallelogram rule, dot product, and angle θ
  - [x] **2D Matrix Transformation:** Real-time coordinate grid deformation, basis vectors î' and ĵ', determinant area scaling, and smooth transition animations
  - [x] **Area Under Surface (Multivariable Calculus):** 2.5D isometric projection, $N \times N$ Riemann cuboid volume mesh, Painter's algorithm depth-sorting, yaw rotation controls, and analytical double integral $\iint f(x, y) \, dA$
  - [x] **Fourier Series Wave Synthesis:** Harmonic decomposition (Square, Sawtooth, Triangle), 15-order phasor epicycles, live oscilloscope wave buffer, and Gibbs phenomenon
  - [x] **Growing Rectangle Area (Calculus & Optimization):** Geometric proof of Product Rule $d(uv) = u\,dv + v\,du$ with color-coded boundary strips, and fixed-perimeter area optimization parabola ($A(w) = w(P/2 - w)$)
- [x] Build Machine Learning Bias-Variance Laboratory (`examples/ml_lab.html`):
  - [x] **Overfitting & Underfitting:** Dual-graph interactive regression visualizer ($f(x)$ vs $\hat{f}(x)$)
  - [x] **Bias-Variance Loss Curves:** Real-time $MSE_{train}$ vs $MSE_{test}$ across polynomial degrees $d \in [1, 14]$
  - [x] **Ridge L2 Regularization:** Weight decay slider demonstrating how $\lambda$ eliminates boundary oscillations
- [ ] Perform cross-browser testing (Chrome, Firefox, Edge, mobile emulator)

---

## Milestone 6: Constraint System & Conflict Detector
- [x] Implement Spatial Relationship Resolver:
  - [x] `above`, `below`, `rightOf`, `leftOf`, `centeredOn` in `SceneParser`
- [x] Implement Deterministic Visual Conflict Detector:
  - [x] Label-to-geometry collision detection
  - [x] Label-to-label text collision detection
  - [x] Viewport out-of-bounds detection
  - [x] Structured JSON issue reporter for AI feedback (`ConflictDetector.ts`)

---

## Milestone 7: Simulation Baker & Binary Packaging (.viz)
- [ ] Develop Server-Side Simulation Baker:
  - [ ] Headless physics runner generating trajectory keyframes
  - [ ] Keyframe quantization (Float32 to Uint16 normalized coordinates)
  - [ ] Temporal delta compression
- [ ] Implement `.viz` Binary Packager & Decompressor:
  - [ ] Binary container format writer (header + JSON metadata + binary state blobs)
  - [ ] Browser-side fast ArrayBuffer parser and GPU buffer uploader

---

## Milestone 8: MCP AI Tool Suite (Stage 3)
- [x] Scaffold MCP Server (`packages/mcp-server`):
  - [x] Model Context Protocol stdio transport setup (JSON-RPC 2.0)
- [x] Implement MCP Tools:
  - [x] `visual_list_templates`: Pedagogical scaffolds for calculus, optics, linear algebra
  - [x] `visual_create_scene`: Generates and writes Scene IR JSON
  - [x] `visual_validate_scene`: Runs deterministic spatial conflict detector and returns violations
  - [x] `visual_preview_scene`: Live preview URL and inspection summary
- [x] End-to-End AI prompt-to-visualization validation test (`scripts/test_mcp.ts`)
- [x] Create declarative scenes and pedagogical templates:
  - [x] `optics_lens.json`: Thin lens refraction & ray tracing
  - [x] `spring_oscillator.json`: Harmonic motion & Hooke's law
  - [x] `ml_overfitting.json`: Bias-variance tradeoff with interactive state machine
  - [x] `fourier_series.json`: Square wave harmonic decomposition with odd harmonics
  - [x] `growing_rectangle.json`: Geometric calculus product rule proof with boundary differentials
- [x] Expand MCP templates suite to 7 production templates across calculus, linear algebra, physics, machine learning, and signal processing.
