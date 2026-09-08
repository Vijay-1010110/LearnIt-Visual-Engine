# Handover & Session Resumption Context: LearnItVisualEngine

## 1. Handover Purpose
This document provides an immediate, high-fidelity context snapshot for any AI agent or engineer resuming work on LearnItVisualEngine. Read this file first when opening or continuing a session.

---

## 2. Current Project State

- **Active Stage:** **Stage 1 (Runtime & Controller), Stage 2 (Visual Demos), and Stage 3 (MCP AI Tool Suite) Core Complete**.
- **Completed Deliverables:**
  - `package.json`, `tsconfig.json`, `vite.config.ts` (Full TS/Vite setup with path aliases).
  - 2D Math Engine: `Vec2`, `Mat3` (column-major 3x3 affine matrix), `AABB`.
  - Core Scene Graph: `Transform2D` (dirty-flag caching), `Entity` (hierarchy & opacity), `Scene`, `Engine` (tick loop & resize).
  - Semantic Primitives: `Circle`, `Rectangle`, `Line`, `Arrow`, `TextLabel`, and `Particles` (high-density batched molecules).
  - Dual Renderers: `Canvas2DRenderer` (universal fallback) and `WebGLRenderer` (WebGL2 with SDF shaders).
  - Animation & Easing Engine: `Easing.ts`, `Tween.ts`, `Timeline.ts`.
  - Manim-Style Fluent Controller: `VisualScene.ts`, `FluentEntity.ts` (`createVisualScene`, `v.circle()`, `v.rectangle()`, `v.text()`, `v.particles()`, `v.play(...)`, `v.loop(...)`).
  - Declarative Scene IR Parser: `packages/runtime/src/parser/SceneIR.ts`, `SceneParser.ts` (JSON schema, deserializer, auto-layout, interactive states).
  - Deterministic Spatial Conflict Detector: `packages/mcp-server/src/validator/ConflictDetector.ts` (label collisions, occlusion, OOB warnings).
  - Stdio JSON-RPC 2.0 MCP Server: `packages/mcp-server/src/index.ts` (`visual_list_templates`, `visual_create_scene`, `visual_validate_scene`, `visual_preview_scene`).
  - Unit Tests: **31/31 Vitest tests passing** across 5 test suites (`math.test.ts`, `scene_graph.test.ts`, `animation.test.ts`, `conflict_detector.test.ts`, `parser.test.ts`).
  - Interactive Demos & Runners:
    1. `examples/index.html`: Orbiting planetary system + hydraulic piston schematic.
    2. `examples/pressure_waves.html`: Acoustic tube with 800 gas molecules, longitudinal compression/rarefaction waves, and synchronized real-time sinusoidal pressure graph.
    3. `examples/math_lab.html`: Interactive Math Studio with Area Under Curve (Riemann sums), Vector Math (components & parallelogram rule), and 2D Matrix Transformations (grid deformation & determinant).
    4. `examples/scene_viewer.html`: Universal browser scene viewer running any declarative Scene IR (`?scene=spring_oscillator` or `?scene=optics_lens`).
  - Production Bundle: **~12 KB gzipped** total multi-page build (< 45 KB budget).
- **Current Blockers:** None.

---

## 3. Immediate Next Actions

When resuming work, execute the following sequence:

1. **Custom Web Component Shell (`<visual-scene>`):**
   - Implement custom element encapsulating the canvas, Shadow DOM, and auto-resize.
2. **Server-Side Simulation Baker (Milestone 7):**
   - Headless node runner generating trajectory keyframes with delta compression.
3. **Binary Packaging (`.viz` container):**
   - Compile static + trajectory assets into compact binary format.

---

## 4. Key Architectural Invariants (Do Not Violate)

1. **No Client Physics Engines:** Simulations are computed upstream and replayed via baked keyframes. Never install or import Matter.js, Box2D, or Cannon into the runtime.
2. **Budget Constraint:** Runtime bundle must stay under 45 KB gzipped.
3. **Universal Fallback:** Everything must render cleanly on WebGL (primary) and Canvas 2D (fallback).
4. **Engine First:** Complete the manual test cases (Stage 1 & 2) before proceeding to the MCP AI authoring tools (Stage 3).

---

## 5. Directory Map (Target Layout)

```text
d:\Antigravity projects\LearnIt visual Engine\
├── docs/                       # Architectural specifications & guides
├── packages/
│   ├── runtime/                # Browser playback engine (< 45 KB)
│   │   ├── src/
│   │   │   ├── core/           # Engine, Scene, Entity, Property
│   │   │   ├── math/           # Vec2, Mat3, AABB
│   │   │   ├── primitives/     # Circle, Rect, Line, Arrow, Label, Grid
│   │   │   ├── renderers/      # IRenderer, WebGLRenderer, Canvas2DRenderer
│   │   │   ├── timeline/       # Clock, Tracks, Keyframes, Easings
│   │   │   └── web-component/  # <visual-scene> Custom Element
│   │   └── package.json
│   ├── compiler/               # Server-side validator, baker & .viz packager
│   └── mcp-server/             # Model Context Protocol tools for AI agents
├── examples/                   # Manual test fixtures & interactive demos
├── PROJECT_GOAL.md
├── ARCHITECTURE.md
├── CONTEXT.md
├── WORKFLOW.md
├── TODOS.md
├── HANDOVER_CONTEXT.md
├── JOURNAL.md
└── README.md
```

---

## 6. How to Update This Document
At the conclusion of every working session:
1. Update **Current Project State** and **Completed Deliverables**.
2. Revise **Immediate Next Actions** with the precise next task.
3. Append a new timestamped log entry in [JOURNAL.md](file:///d:/Antigravity%20projects/LearnIt%20visual%20Engine/JOURNAL.md).
