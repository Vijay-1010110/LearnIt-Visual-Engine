# Development Tracking Journal: LearnItVisualEngine

An append-only chronological log recording architectural decisions, engineering milestones, test outcomes, and project evolution.

---

## Log Entries

### [LOG-001] 2026-09-06T17:41:44+05:30 - Project Inception & Strategy Alignment
- **Author:** System / AI Assistant
- **Category:** Architecture / Planning
- **Context:**
  User initiated the **LearnItVisualEngine** project with a clear requirement: build a low-resource browser execution visual engine optimized for interactive educational explanations. Core philosophy agreed upon:
  > "AI creates scene once → compiler bakes compact data → browser replays data locally as a lightweight visual."
- **Key Decisions:**
  1. Adopted an 18-layer architecture (Layers 0 through 17) spanning the custom `<visual-scene>` web element down to compact `.viz` binary packages.
  2. Established three distinct execution modes: Mode A (Static Diagrams), Mode B (Procedural Parameter Animations), Mode C (Baked Simulation Replay).
  3. Decoupled authoring from replay: The browser runtime will never execute physics solvers or AI models.
  4. Agreed on a strict 3-stage progression:
     - **Stage 1:** Engine runtime first (math, scene graph, WebGL/Canvas renderers, primitives, timeline).
     - **Stage 2:** Manual authoring and visual verification using hand-crafted test scenes (Hydraulic press, Pythagorean proof, thermal gas diffusion).
     - **Stage 3:** Model Context Protocol (MCP) AI tooling to enable autonomous AI scene creation and validation.
- **Artifacts Created:**
  - `implementation_plan.md` created and approved.
- **Status:** Complete.

---

### [LOG-002] 2026-09-06T17:43:30+05:30 - Foundational Documentation Suite Initialized
- **Author:** System / AI Assistant
- **Category:** Documentation & Governance
- **Summary:**
  Generated the primary documentation set establishing the technical foundation, rules of engagement, and progress tracking for the repository.
- **Deliverables Established:**
  - `PROJECT_GOAL.md`: Vision, problem statement, performance budgets (< 45 KB gzipped, 60 FPS on low-tier mobile), and non-goals.
  - `ARCHITECTURE.md`: Exhaustive 18-layer technical blueprint detailing WebGL/Canvas pipelines, scene graph, constraints, collision detection, and `.viz` container specifications.
  - `CONTEXT.md`: System mental model, inviolable architectural invariants, technology stack choices (TypeScript, Vite, WebGL2/Canvas), and terminology glossary.
  - `WORKFLOW.md`: Detailed guide for the 3-stage iterative development cycle.
  - `TODOS.md`: Actionable checklist across Milestones 0 through 8.
  - `HANDOVER_CONTEXT.md`: High-fidelity context snapshot for session resumption across human and AI developers.
  - `JOURNAL.md`: This tracking log.
  - `README.md`: Central navigation and introductory portal.
- **Next Planned Action:**
  Initialize project files (`package.json`, `tsconfig.json`, `vite.config.ts`) and scaffold the runtime package for Milestone 1.
- **Status:** Milestone 0 documentation complete.

---

### [LOG-003] 2026-09-06T17:53:35+05:30 - Milestone 1 Implemented: 2D Math, Scene Graph & Dual Renderers
- **Author:** System / AI Assistant
- **Category:** Implementation & Verification
- **Summary:**
  Successfully built and verified the core runtime engine foundation (Stage 1). Implemented zero-allocation 2D math, hierarchical scene graph with dirty-flag caching, dual renderers (`Canvas2DRenderer` and `WebGLRenderer`), core semantic primitives, and an interactive browser test harness.
- **Key Deliverables:**
  1. **2D Math Engine (`packages/runtime/src/math/`):**
     - `Vec2.ts`: In-place mutation and immutable static operations, dot, cross, length, lerp.
     - `Mat3.ts`: 3x3 column-major affine transform matrix, fast affine inversion, point/vector transform.
     - `AABB.ts`: Axis-aligned bounding box calculation, intersection, and matrix transformation.
  2. **Core Scene Graph (`packages/runtime/src/core/`):**
     - `Transform2D.ts`: Position, scale, rotation, pivot, dirty flag matrix caching.
     - `Entity.ts`: Hierarchical parent-child tree, world matrix propagation, recursive opacity, world AABB bounds.
     - `Scene.ts`: Root container, background color, update tick.
     - `Engine.ts`: RAF loop, delta time clamping, auto-resize with `ResizeObserver`, dynamic renderer switching.
  3. **Semantic Primitives (`packages/runtime/src/primitives/`):**
     - `Circle`, `Rectangle`, `Line`, `Arrow` (parametric head), `TextLabel` (crisp font and background badge).
  4. **Dual Renderers (`packages/runtime/src/renderers/`):**
     - `Canvas2DRenderer`: Universal high-precision 2D canvas drawing with DPR scaling and matrix transforms.
     - `WebGLRenderer`: WebGL2 GPU-accelerated renderer with SDF fragment shaders for antialiased circles and rects.
  5. **Interactive Test Harness (`examples/index.html` & `examples/harness.ts`):**
     - Live 1-click switcher between Canvas 2D and WebGL 2.0.
     - Performance HUD tracking FPS, frame time, draw calls, and primitive counts.
     - 3-tier deep hierarchical orbital system (Star &rarr; Planet &rarr; Moon) with tangent velocity arrow.
     - Hydraulic piston schematic with animated oscillating fluid and force vector.
- **Verification & Metrics:**
  - Automated Tests: 16/16 Vitest unit tests passed (`math.test.ts`, `scene_graph.test.ts`).
  - TypeScript: `tsc --noEmit` passed with 0 errors.
  - Production Build: Full engine + harness builds to **9.30 KB gzipped** (well below the $\le$ 45 KB budget).
- **Next Planned Action:**
  Implement the declarative Scene IR parser and Timeline interpolators for Milestone 3.
- **Status:** Milestone 1 complete.

---

### [LOG-004] 2026-09-07T00:03:35+05:30 - Manim-Style Controller & Air Compression Wave Demo
- **Author:** System / AI Assistant
- **Category:** Feature Implementation & Verification
- **Summary:**
  Implemented a high-level, fluent scene-building API providing a Manim-style authoring experience in TypeScript, and built an interactive physical simulation of **Longitudinal Air Compression Pressure Waves**.
- **Key Deliverables:**
  1. **Animation & Easing Engine (`packages/runtime/src/animation/`):**
     - `Easing.ts`: Full suite of easing curves (`linear`, `easeInQuad`, `easeOutQuad`, `easeInOutQuad`, `easeInOutCubic`, `easeOutElastic`, `easeOutBounce`, `smoothstep`).
     - `Tween.ts`: Property interpolator with Manim-style animation factories (`fadeIn`, `fadeOut`, `moveTo`, `scaleTo`, `rotateTo`, `customAnimation`).
     - `Timeline.ts`: Scheduler supporting parallel (`play(...)`), serial (`sequence(...)`), and wait intervals.
  2. **Manim-Style Fluent Controller (`packages/runtime/src/controller/`):**
     - `VisualScene.ts`: High-level director enabling visual creation with simple lines of code (`v.circle()`, `v.rectangle()`, `v.text()`, `v.arrow()`, `v.particles()`, `await v.play(...)`, `v.loop(...)`).
     - `FluentEntity.ts`: Chainable spatial layout helper (`.at(x, y)`, `.moveBy(dx, dy)`, `.scale(s)`, `.above(other)`, `.below(other)`, `.rightOf(other)`).
     - `createVisualScene(canvas)`: 1-line scene initialization factory.
  3. **High-Density Particle Primitive (`packages/runtime/src/primitives/Particles.ts`):**
     - Batched particle buffer supporting 800+ gas molecules in a single draw call in both `Canvas2DRenderer` and `WebGLRenderer`.
  4. **Air Compression Pressure Wave Simulation (`examples/pressure_waves.html` & `examples/pressure_waves.ts`):**
     - Acoustic transparent cylinder driven by a harmonic oscillating piston at left boundary.
     - 800 gas molecules executing longitudinal wave oscillations: $\xi(x_0, t) = A \cos(k x_0 - \omega t)$, displaying visible moving bands of high-density **Compression** and low-density **Rarefaction**.
     - Dynamic real-time sinusoidal pressure curve $\Delta P(x, t)$ plotted synchronously below the tube with traveling crests matching compressions.
     - Dynamic markers tracking traveling compression and rarefaction wavefronts.
     - Interactive controls for wave frequency ($f$), amplitude ($A$), sound propagation speed ($v$), and 1-click WebGL/Canvas2D renderer switching.
- **Verification & Metrics:**
  - Automated Tests: **24/24 Vitest unit tests passed** (including 8 new tests in `tests/animation.test.ts`).
  - TypeScript: `tsc --noEmit` passed with 0 errors.
  - Production Build: Full multi-page build including both interactive demo harnesses compiles in 514ms to ~12 KB gzipped.
- **Status:** Complete.

---

### [LOG-005] 2026-09-07T00:27:10+05:30 - Interactive Math Lab Implemented (Calculus & Linear Algebra)
- **Author:** System / AI Assistant
- **Category:** Feature Implementation & Verification
- **Summary:**
  Built a comprehensive educational math studio (`examples/math_lab.html` & `examples/math_lab.ts`) demonstrating three textbook-grade visual modules powered by the engine's fluent Manim-style controller:
  1. **Area Under Curve (Calculus / Integration):**
     - Dynamic Riemann sums demonstrating convergence to the definite integral $\int_a^b f(x) dx$.
     - Live rectangle subdivision ($N \in [4, 64]$), rule switcher (Left, Right, Midpoint), and real-time analytical error display.
  2. **Vector Mathematics (Linear Algebra):**
     - Vectors $\vec{u}$, $\vec{v}$, and resultant $\vec{w} = \vec{u} + \vec{v}$ with interactive coordinate sliders.
     - Parallelogram rule ghost lines, orthogonal projections, live magnitude, dot product $\vec{u} \cdot \vec{v}$, and angle $\theta$.
  3. **2D Matrix Transformation (Linear Algebra):**
     - 2D coordinate grid deformation under $M = \begin{bmatrix} a & c \\ b & d \end{bmatrix}$.
     - Basis vectors $\hat{i}' = [a, b]$ and $\hat{j}' = [c, d]$, transformed unit square, and determinant area scaling $|\det(M)|$.
     - Built-in transform presets (Rotation, Shear X/Y, Scale, Reflection, Singular/Projection $\det=0$) and animated transitions from Identity.
- **Verification & Metrics:**
  - Automated Tests: 24/24 Vitest unit tests passed.
  - TypeScript: `tsc --noEmit` passed with 0 errors.
  - Multi-Page Build: Vite bundles all 3 demo applications in 570ms.
- **Status:** Complete.

---

### [LOG-006] 2026-09-07T01:15:00+05:30 - MCP AI Tool Suite & Scene Deserializer Verified
- **Author:** System / AI Assistant
- **Category:** Architecture & Tooling
- **Summary:**
  Implemented the Stage 3 Model Context Protocol (MCP) AI Tool Suite and Scene Deserialization Engine:
  1. **Declarative Scene IR & Parser (`packages/runtime/src/parser/`):**
     - Full JSON schema (`SceneIR.ts`) supporting entities, transforms, primitives, declarative spatial relationships (`above`, `below`, `rightOf`, `leftOf`, `centeredOn`), and interactive state transitions.
     - Robust deserializer (`SceneParser.ts`) turning pure JSON into live executable Scene graphs.
  2. **Deterministic Spatial Conflict Detector (`packages/mcp-server/src/validator/ConflictDetector.ts`):**
     - Spatial collision and occlusion auditing preventing label overlap, geometry occlusion, and canvas out-of-bounds errors before rendering.
  3. **Stdio JSON-RPC 2.0 MCP Server (`packages/mcp-server/src/index.ts`):**
     - `visual_list_templates`: Pedagogical scaffolds for calculus, optics, linear algebra, and mechanics.
     - `visual_create_scene`: Creates/updates declarative educational visual scenes and returns preview URLs.
     - `visual_validate_scene`: Performs spatial collision and boundary checks on Scene IR.
     - `visual_preview_scene`: Inspects scene metadata, entity counts, and live browser link.
  4. **Dynamic AI Scene Runner (`examples/scene_viewer.html` & `examples/scene_viewer.ts`):**
     - Universal browser harness capable of loading any scene via URL parameter (e.g. `?scene=spring_oscillator` or `?scene=optics_lens`), with interactive tutor state buttons.
  5. **Automated Verification:**
     - Automated MCP client script (`scripts/test_mcp.ts`) ran end-to-end handshake, created `spring_oscillator.json`, validated zero visual conflicts, and verified preview URL.
     - Unit tests expanded to **31/31 passing Vitest tests** across 5 test files (`parser.test.ts`, `conflict_detector.test.ts`).
     - TypeScript `tsc --noEmit` and Vite production build both passed with 0 errors.
- **Status:** Complete.

---

### [LOG-007] 2026-09-07T02:30:00+05:30 - Machine Learning Overfitting & Underfitting Lab Implemented
- **Author:** System / AI Assistant
- **Category:** Feature Implementation & Verification
- **Summary:**
  Built a comprehensive educational Machine Learning studio (`examples/ml_lab.html` & `examples/ml_lab.ts`) demonstrating polynomial regression, bias-variance tradeoff, and regularization:
  1. **Dual-Graph Coordinated Layout:**
     - Left Canvas: Ground truth function $f(x)$, noisy training dots, held-out validation dots, fitted polynomial $\hat{f}(x)$, and residual error stems.
     - Right Canvas: Bias-variance tradeoff loss curves ($MSE_{train}$ vs $MSE_{test}$) plotted against model degree ($d \in [1, 14]$) with color-coded *Underfitting*, *Sweet Spot*, and *Overfitting* zones.
  2. **Mathematical Solver:**
     - Zero-dependency closed-form OLS and Ridge regression solver using Normal Equations:
       $$(X^T X + \lambda I') W = X^T Y$$
     - Solved with Gaussian elimination with partial pivoting in pure TypeScript.
  3. **Interactive AI Presets & Controls:**
     - 🔴 **Underfitting (High Bias):** Degree 1 linear model.
     - 🟢 **Optimal Fit (Sweet Spot):** Degree 3 balanced model.
     - 🟣 **Overfitting (High Variance):** Degree 12 oscillating model (Runge's phenomenon).
     - 🛡️ **Regularized (Ridge L2):** Degree 12 with $\lambda = 0.05$ demonstrating weight decay stabilization.
     - Sliders for degree ($1 \le d \le 14$), $\lambda$, sample count $N$, noise level $\sigma$, and "🎲 Resample Data" button.
  4. **MCP AI Tooling & Declarative Scene:**
     - Added `ml_regression` template to `SCENE_TEMPLATES` in `packages/mcp-server/src/templates/index.ts`.
     - Saved canonical declarative scene `scenes/ml_overfitting.json` viewable via `examples/scene_viewer.html?scene=ml_overfitting`.
  5. **Verification & Metrics:**
     - 31/31 Vitest unit tests passed.
     - `npm run test:mcp` passed all 4 tools and 4 templates.
     - TypeScript `tsc --noEmit` passed with 0 errors.
     - Multi-page production build compiles in ~770ms to ~12 KB gzipped (< 45 KB budget).
- **Status:** Complete.

---

### [LOG-008] 2026-09-07T13:30:00+05:30 - Multivariable Surface, Fourier Synthesis & Growing Rectangle Implemented
- **Author:** System / AI Assistant
- **Category:** Feature Implementation & Verification
- **Summary:**
  Implemented three major educational mathematics and physics visual modules in `examples/math_lab.html`, generated declarative Scene IR definitions, registered MCP templates, and passed all verification checks:
  1. **Multivariable Calculus: Area Under Surface (Double Integral):**
     - Mathematical function: $f(x, y) = 1.8 + \sin(x) \cdot \cos(y) + 0.1(x + y)$ over $[0, 3] \times [0, 3]$.
     - 2.5D Isometric projection ($sx = cx + (x - y)S\cos 30^\circ$, $sy = cy + (x + y)S\sin 30^\circ - zS_z$) requiring zero heavy 3D engine dependencies.
     - Discrete Riemann volume cuboids with height-based color grading, Painter's algorithm depth-sorting, 3D yaw angle rotation slider, and auto-orbiting tick loop.
     - Exact double integral ($V_{\text{exact}} \approx 31.623$) vs Riemann sum approximation with dynamic error percentage telemetry.
  2. **Fourier Series: Harmonic Wave Synthesis:**
     - Decomposes and synthesizes Square, Sawtooth, and Triangle waves from mathematical harmonic series:
       $$f(t) = \frac{4}{\pi} \sum_{k=1}^N \frac{\sin((2k-1)\omega t)}{2k-1}$$
     - 15-order rotating phasor epicycle chain with connected radius vector arrows, moving laser tracer line, and continuous oscilloscope waveform history buffer.
     - Harmonic count slider ($N \in [1, 15]$), wave type selector, animation speed, and epicycle visibility toggle.
  3. **Growing Rectangle: Calculus Product Rule & Optimization:**
     - Dual-mode visualization:
       - **Mode A (Product Rule Proof):** Geometric decomposition of $d(uv) = u\,dv + v\,du + du\,dv$ with color-coded sub-rectangles: base $u \cdot v$ (blue), horizontal boundary strip $v \cdot \Delta u$ (green), vertical boundary strip $u \cdot \Delta v$ (amber), and infinitesimal corner $\Delta u \cdot \Delta v$ (rose).
       - **Mode B (Fixed-Perimeter Optimization):** Fixed wire perimeter $P = 700\text{px}$, area parabola $A(w) = w(350 - w)$, with real-time dot tracking along the curve showing maximum area is achieved precisely at a square ($w = h = 175\text{px}$).
       - Live sinusoidal expansion animation and dimensions sliders.
  4. **Declarative Scene IR & MCP Tooling:**
     - Created `scenes/fourier_series.json` and `scenes/growing_rectangle.json` with multi-state pedagogical transitions.
     - Audited all scenes through `ConflictDetector` (0 label overlaps, 0 out-of-bounds violations).
     - Expanded `packages/mcp-server/src/templates/index.ts` with `fourier_synthesis`, `growing_rectangle`, and `surface_integral`, expanding MCP templates to 7.
  5. **Verification & Metrics:**
     - Unit Tests: **31/31 passed** in Vitest.
     - MCP Test Suite: **Passed** all 4 tools and 7 templates.
     - TypeScript: `tsc --noEmit` **0 errors**.
     - Production Build: `math_lab` bundle is **9.60 KB gzipped** (well within the $\le 45\text{ KB}$ budget).
- **Status:** Complete.

---

### [LOG-009] 2026-09-07T13:48:00+05:30 - Scene Viewer Responsive Letterboxing & Rectangle Alignment Fix
- **Author:** System / AI Assistant
- **Category:** Bug Fix & UI/UX Polish
- **Summary:**
  Diagnosed and resolved visual misalignment in `scenes/growing_rectangle.json` and viewport layout clipping in `examples/scene_viewer.html`:
  1. **Rectangle Anchor & Gap Correction:**
     - Added explicit `anchor: [0, 0]` to all 4 rectangular sub-primitives (`rect_base`, `rect_strip_right`, `rect_strip_top`, `rect_corner`).
     - Previously, default center origin `[0.5, 0.5]` caused the blue base and orange strips to spill over the left border and created artificial 85px and 50px gaps between strips.
     - Recalculated coordinates so $u \cdot v$ ($260 \times 190$), $v \cdot \Delta u$ ($100 \times 190$), $u \cdot \Delta v$ ($260 \times 70$), and $\Delta u \cdot \Delta v$ ($100 \times 70$) lock together as a seamless unified $(u + \Delta u) \times (v + \Delta v)$ expanding block.
  2. **Centered Text Labels & Synchronized Dimension Arrows:**
     - Re-centered all 4 sub-rectangle labels directly in the middle of their respective color blocks (`u·v` at $(310, 305)$, `v·Δu` at $(490, 305)$, `u·Δv` at $(310, 435)$, `Δu·Δv` at $(490, 435)$).
     - Added matched horizontal bottom dimension arrows ($180 \to 440 \to 540$) and vertical left dimension arrows ($210 \to 400 \to 470$).
  3. **Viewport Aspect Ratio & Header HUD Integration:**
     - Relocated the floating `.hud` card into the persistent top navigation header bar (`.header-hud`), completely eliminating title text occlusion.
     - Implemented centered `.canvas-frame` with `aspect-ratio: 16 / 9` and fixed coordinate resolution in `scene_viewer.ts` (`renderer.resize(1280, 720, dpr)` with `autoResize: false`).
     - Eliminates widescreen coordinate distortion and prevents 1280x720 scenes from scrunching into the left margin on wide monitors.
  4. **Verification:**
     - Vitest tests: 31/31 passed.
     - `ConflictDetector`: 0 collisions, 0 out-of-bounds violations.
     - Build: 0 errors in 944ms.
- **Status:** Complete.

---

### [LOG-010] 2026-09-09T19:40:00+05:30 - ParabolicArc Primitive, Trajectory Tweening & Engine-Only Visual Invariant
- **Author:** System / AI Assistant
- **Category:** Engine Architecture, Core Primitives, Trajectory Tweening & Engine-Only Visual Invariant
- **Summary:**
  1. **Mandatory Engine-Only Invariant & Rulebook Enforcement:**
     - Established Rule 7 (Mandatory Engine-Only Invariant) and Rule 8 (Brilliant-Style Clean Visual Strategy) across `packages/learnit-engine/AGENTS.md`, `docs/curriculum/AGENT_PEDAGOGICAL_GUIDELINES.md`, and `docs/03_INTERACTIVE_LEARNING_ENGINE.md`.
     - Strictly prohibits any external React canvas bypasses or disconnected stages. All visual scenes must be declared as Scene IR JSON and executed by `LearnItVisualEngine` (`window.LearnIt.embed()`).
  2. **ParabolicArc Primitive (`packages/runtime/src/primitives/ParabolicArc.ts`):**
     - Built a first-class mathematical trajectory curve primitive with start/end chord endpoints, apex height, custom stroke styling, and integrated apex badge labels (e.g. `+50m`, `+25m`).
     - Polymorphic rendering via `Canvas2DRenderer` and registered in `PrimitiveRegistry` as `"parabolic_arc"`.
     - Supports automatic axis-aligned bounding box (AABB) computation for collision and clipping detection.
  3. **Trajectory Animation Tweening (`packages/runtime/src/animation/Tween.ts`):**
     - Added `jumpAlongArc(entity, startX, endX, baselineY, arcHeight, options)` calculating quadratic trajectory positions ($x(t), y(t) = \text{baseY} - \sin(t\pi) \cdot h$) alongside dynamic squash and stretch scaling.
  4. **Engine Unit Testing & Build Sync:**
     - Added unit tests in `tests/animation.test.ts` for `jumpAlongArc` trajectory interpolation and `ParabolicArc` creation, bounding, and registry resolution.
     - Vitest passed **126/126 unit tests** (13 test suites).
     - Built production bundle (`learnit.es.js` and `learnit.umd.cjs`) and synced to `public/learnit.es.js` and `src/lib/engine/learnit.es.js`.
  5. **Zeno Frog Pond Scene (`public/scenes/frog_pond_zeno.json`):**
     - Reconstructed the frog paradox visualization purely in Scene IR JSON using the built-in `"frog"` vector mascot asset (`{"type": "asset", "model": "frog"}`) and 5 `parabolic_arc` primitives.
     - Implemented states: `default`/`jump_0` (start at 0m), `jump_1` through `jump_5` (halving leaps $50\text{m} \to 25\text{m} \to 12.5\text{m} \dots$), `jump_sequence` (all 5 arcs statically visible for Step 2), and `limit_destination` (highlighting the 100m shore for Step 3).
  6. **Interactive Learner Controls (`src/components/learner/VisualStage.tsx`):**
     - Mounted clean, non-intrusive action buttons (`[ 🐸 Jump Next Half ]` and `[ ↺ Reset ]`) positioned strictly on the bottom of the visual canvas.
     - Wired interactive stepping directly to the engine instance's `applyState` and `getEntity('frog_mascot')` with smooth squash-and-stretch leap animations.
- **Status:** Complete.

---

### [LOG-011] 2026-09-09T19:55:00+05:30 - VisualLearningModel, Rule Ingestion Engine & Duplicate/Landing Fixes
- **Author:** System / AI Assistant
- **Category:** AI Architecture, Self-Improving Design Validator, Scene Geometry Refactor
- **Summary:**
  1. **Visual Geometry Fixes in `public/scenes/frog_pond_zeno.json`**:
     - **Removed Duplicate "100m"**: Eliminated `shore_flag` and `shore_label` which redundantly labeled "100m Shore" at the water line. The coordinate axis tick label `100m` below the ruler is now the sole authoritative metric.
     - **Eliminated Entity Landing Zone Occlusion**: Removed all text, flag poles, and obstacles from $X = 700$ at the water line. Replaced with clean `pad_100` shore landing bank, ensuring the frog has a 100% unobstructed runway across all 5 halving jump states.
     - **Removed Crowded Microscopic Arc Badges**: Disabled text badge on `arc_5` (chord width $18.75\text{px} < 25\text{px}$), eliminating text floating directly over the mascot's head in Step 2.
  2. **Self-Improving Visual Learning System (`docs/curriculum/LEARNED_VISUAL_RULES.json`)**:
     - Created persistent knowledge base recording learned design constraints, user corrections, severity levels, and automated heuristic rules:
       - `LVR-001-NO_DUPLICATE_SEMANTIC_LABELS`: Banning duplicate metric numbers in the same visual.
       - `LVR-002-NO_ENTITY_LANDING_OBSTRUCTION`: Banning text/obstacles within 32px of any entity's landing coordinates across all states.
       - `LVR-003-NO_REDUNDANT_STATUS_PILLS`: Banning redundant floating HUD banners.
       - `LVR-004-ACTION_CONTROLS_ON_BOTTOM_ONLY`: Enforcing buttons below canvas.
       - `LVR-005-TINY_ARC_NO_CROWDED_BADGES`: Banning badges on arcs $< 25\text{px}$ wide.
       - `LVR-006-BRILLIANT_ELEMENT_BUDGET`: Enforcing cognitive element budget $\le 24$ entities.
  3. **VisualLearningModel AI Engine (`packages/runtime/src/ai/VisualLearningModel.ts`)**:
     - Integrated into engine's AI subsystem with deterministic audit engine and dynamic feedback reinforcement.
     - Added comprehensive unit test suite in `tests/visual_learning.test.ts`. All 6 tests passed.
     - Overall engine test suite now stands at **132/132 unit tests passing**.
  4. **Automated Visual Audit CLI (`scripts/audit-visuals.mjs` & `scripts/train-visual-model.mjs`)**:
     - Added `npm run visual:audit` which scans and validates all 13 scenes in `public/scenes/`.
     - Added `npm run visual:train` which ingests real-time user design corrections, increments training iterations, and updates heuristic weights.
- **Status:** Complete.

---

### [LOG-012] 2026-09-09T22:05:00+05:30 - Badge Occlusion Elimination & Pedagogical Infinite Continuation Wording
- **Author:** System / AI Assistant
- **Category:** Primitive Safeguards, Pedagogical Integrity, UI Feedback Refactor
- **Summary:**
  1. **Engine-Level Primitive Safeguard (`ParabolicArc.ts`)**:
     - Implemented a chord width threshold (`chordWidth >= 30px`) in `ParabolicArc.draw()` and `getLocalBounds()`.
     - If an arc's chord width is narrower than $30\text{px}$, apex text badges are suppressed at the primitive level, physically preventing badges from being drawn underneath or behind landing mascots/entities regardless of scene JSON configuration.
     - Rebuilt engine distribution (`npm run build`) and synced `dist/learnit.es.js` to `public/learnit.es.js` and `src/lib/engine/learnit.es.js`.
  2. **Pedagogical Truth in Interactive Controls (`VisualStage.tsx`)**:
     - Eliminated the misleading terminal text `'All Jumps Completed'`. In Zeno's paradox, halving never terminates, so terminal wording taught the opposite of the mathematical reality.
     - Replaced with continuous truth: `'Infinitely Many Jumps Remain (∞)'` alongside an explanatory pedagogical note:
       > `✦ Every jump cuts the gap in half (3.125m → 1.56m → 0.78m...). The jumps never end!`
  3. **Learned Rules Knowledge Base Update (`LEARNED_VISUAL_RULES.json`)**:
     - Added rule `LVR-007-NO_MISLEADING_PEDAGOGICAL_TERMINATION` banning terminal phrases on infinite mathematical processes.
     - Recorded training iteration `TR-004`.
- **Status:** Complete.

---

### [LOG-013] 2026-09-10T00:55:00+05:30 - Chapter 2 Visual Scene Architecture: The Broken Drawbridge & One-Sided Limits
- **Author:** System / AI Assistant
- **Category:** Scene Architecture, Declarative IR, Pedagogical Curriculum Expansion
- **Summary:**
  1. **Declarative Scene IR (`public/scenes/broken_bridge_limits.json`)**:
     - Built the visual scene for Chapter 2 ("The Broken Bridge: One-Sided Limits & Discontinuity") purely in Scene IR JSON.
     - Modeled the piecewise river drawbridge:
       $$f(x) = \begin{cases} x + 1 & x \le 2 \quad (\text{Left ramp climbs to } 3) \\ x - 1 & x > 2 \quad (\text{Right road begins at } 1) \end{cases}$$
     - Implemented endpoints (solid circle at $(2, 3)$, open ring at $(2, 1)$), directional approach probes (emerald left probe for $x \to 2^-$, amber right probe for $x \to 2^+$), and jump cliff dimension bracket ($\Delta_{\text{jump}} = 2\text{ units}$).
     - Scored **100/100 (0 violations)** on automated `npm run visual:audit` complying strictly with all 9 Learned Visual Rules (element budget $\le 10 \le 20$, zero duplicate labels, no top HUD pills, no occlusion).
  2. **Chapter 2 Curriculum Architecture (`src/lib/coursesData.ts`)**:
     - **Lesson 2.1 ("The Broken Drawbridge: Left-Hand vs. Right-Hand Limits")**:
       - Step 1: River canyon premise & Binary Dilemma (Does consensus limit exist? Yes / No, DNE).
       - Step 2: Decoding superscript notation $x \to 2^-$ and $x \to 2^+$ with Multiple Choice.
       - Step 3: Golden Consensus Rule ($\lim = L \iff \lim^- = \lim^+ = L$) with Token Scaffold.
       - Step 4: Quantitative convergence on $g(x) = x - 1$ with Native Numeric Input.
     - **Lesson 2.2 ("Potholes vs. Cliffs: Removable vs. Jump Discontinuities")**:
       - Step 1: Pothole vs. Cliff Binary Dilemma.
       - Step 2: Repairing removable holes algebraically ($h(2) = 4$) with Multiple Choice.
       - Step 3: Quantitative Jump Magnitude formula ($|L^+ - L^-| = 2$) with Native Numeric Input.
  3. **Interaction Modalities & Invariant Safeguards**:
     - All user inputs obey `LVR-008-NO_NEON_GLOW_ON_INPUTS` (clean geometric boxes) and `LVR-009-NATIVE_SYSTEM_KEYBOARD_PREFERENCE` (native HTML `<input inputMode="decimal" />`, autoFocus, zero virtual keypad).
- **Status:** Complete.

---

### [LOG-014] 2026-09-10T02:08:00+05:30 - Chapter 3 Visual Scene Architecture: Squeeze Theorem & Factoring Singularities
- **Author:** System / AI Assistant
- **Category:** Scene Architecture, Declarative IR, Pedagogical Curriculum Expansion
- **Summary:**
  1. **Declarative Scene IR (`public/scenes/squeeze_theorem_trap.json`)**:
     - Built the dedicated visual scene for Chapter 3 ("Algebraic Sleight of Hand & The Squeeze Trap") purely in Scene IR JSON.
     - Modeled the converging parabolic jaws:
       - Upper ceiling parabola $y = +0.5 x^2$ (emerald `#34d399`, width 2.5).
       - Lower floor parabola $y = -0.5 x^2$ (amber `#fbbf24`, width 2.5).
       - Trapped oscillatory waveform $y = x^2 \sin(k/x)$ (sky-blue `#38bdf8`, width 2) pinched to $(0,0)$.
     - Implemented dynamic states (`default`, `highlight_ceiling`, `highlight_floor`, `pinched`) with directional compression arrows.
     - Validated via `npm run visual:audit` with **100/100 score (0 violations)** against all 9 Learned Visual Rules.
  2. **Chapter 3 Curriculum Expansion (`src/lib/coursesData.ts`)**:
     - **Lesson 3.1 ("Factoring Away the 0/0 Singularity")**:
       - Step 1: Removable Singularity Dilemma (0/0 indeterminate form) $\to$ **Binary Dilemma**.
       - Step 2: Legal Cancellation Principle ($x \ne 1 \implies (x - 1) \ne 0$) $\to$ **Multiple Choice** (shuffled).
       - Step 3: Factor & Cancel Scaffold on $g(x) = \frac{x^2 - 4}{x - 2}$ $\to$ **Token Scaffold** ($[ 4 ]$).
       - Step 4: Quantitative Factoring Convergence on $h(x) = \frac{x^2 - 9}{x - 3}$ $\to$ **Native Numeric Input** ($[ 6 ]$).
     - **Lesson 3.2 ("The Squeeze (Sandwich) Theorem Trap")**:
       - Step 1: Wild Oscillator Dilemma $\to$ **Binary Dilemma**.
       - Step 2: Bounding Envelope Convergence (ceiling & floor $\to 0$) $\to$ **Multiple Choice** (shuffled).
       - Step 3: Golden Squeeze Rule $\lim_{x \to 0} x^2 \sin(1/x) = [ 0 ]$ $\to$ **Token Scaffold**.
       - Step 4: Sensor Signal Magnitude $\to$ **Native Numeric Input** ($[ 0 ]$).
  3. **Strict Compliance**:
     - All user inputs adhere to `LVR-008` (clean geometric boxes without neon glow) and `LVR-009` (native system keyboard with autoFocus & Enter submission).
- **Status:** Complete.
