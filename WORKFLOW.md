# Development & Iteration Workflow: LearnItVisualEngine

This document defines the 3-stage development sequence for LearnItVisualEngine:
1. **Stage 1: Engine First** (Core runtime, primitives, rendering abstraction)
2. **Stage 2: Manual Work & Testing** (Hand-crafted test scenes, visual verification harness)
3. **Stage 3: MCP AI Tooling** (Exposing compilation, validation, and preview tools to AI agents)

---

## Stage 1: Engine First (Runtime Foundation)

Before building AI generation tools or visual compilers, the client runtime must be fully established and capable of deterministically rendering, animating, and handling states.

```text
┌────────────────────────────────────────────────────────┐
│ STAGE 1: ENGINE FIRST                                  │
│                                                        │
│  [2D Math & Transforms] ──► [Entity Scene Graph]       │
│                                   │                    │
│                                   ▼                    │
│  [Rendering Abstraction] ──► [WebGL2 & Canvas2D]       │
│                                   │                    │
│                                   ▼                    │
│  [Semantic Primitives] ──► [Timeline & Interpolators]  │
│                                   │                    │
│                                   ▼                    │
│  [<visual-scene> Web Component Shell]                  │
└────────────────────────────────────────────────────────┘
```

### Steps in Stage 1:
1. **Scaffold Runtime Package:** Set up TypeScript compilation, Vite development server, and packaging configuration.
2. **2D Math Library:** Fast, zero-allocation flat array math (`Vec2`, `Mat3`, bounding boxes `AABB`).
3. **Scene Graph & Entity Management:** Hierarchical tree with parent-child propagation, dirty flags, and local-to-world matrix calculations.
4. **Renderer Abstraction:** Define `IRenderer` interface and implement:
   - `WebGLRenderer`: Batched instanced drawing, custom shaders for smooth 2D primitives.
   - `Canvas2DRenderer`: Complete fallback implementation for environments without WebGL.
5. **Semantic Primitives:** Implement `Circle`, `Rectangle`, `Line`, `Arrow`, `Polygon`, `TextLabel`, `Grid`, and `ParticleEmitter`.
6. **Timeline & Property Tweens:** Master clock, easing functions (`linear`, `easeInQuad`, `easeInOutCubic`, etc.), and property interpolation.
7. **Web Component Integration:** Encapsulate everything into `<visual-scene>`.

---

## Stage 2: Manual Work & Testing (Hand-Crafted Fixtures)

Once the engine core functions, we rigorously test and validate its capabilities by hand-crafting declarative Scene IR JSON fixtures and testing them in standalone browser harnesses.

```text
┌────────────────────────────────────────────────────────┐
│ STAGE 2: MANUAL WORK & TESTING                         │
│                                                        │
│  Hand-Crafted JSON ──► [Manual Browser Harness]        │
│                                   │                    │
│                                   ▼                    │
│  3 Canonical Scenarios:                                │
│   • Test A: Static Geometric Proof (Mode A)            │
│   • Test B: Hydraulic Press Animation (Mode B)        │
│   • Test C: Baked Gas Particle Diffusion (Mode C)      │
│                                   │                    │
│                                   ▼                    │
│  Verification Checklist:                               │
│   ✔ 60 FPS verified on throttled CPU                   │
│   ✔ Pixel parity between WebGL and Canvas 2D           │
│   ✔ State transitions (.setState) smooth & instant     │
│   ✔ Zero memory leaks during timeline loops            │
└────────────────────────────────────────────────────────┘
```

### Canonical Test Cases:
- **Test Case 1 (Mode A - Static):** Pythagorean Theorem geometric proof with color-coded area squares, dynamic angle arcs, and math labels.
- **Test Case 2 (Mode B - Procedural):** Hydraulic Press demonstrating Pascal's Principle ($F_1/A_1 = F_2/A_2$), moving pistons, fluid displacement, dynamic force vectors, and interactive drag scrubbing.
- **Test Case 3 (Mode C - Baked):** Gas particle thermal diffusion, showing 1,000 particles expanding into a vacuum chamber from precomputed trajectory keyframes.

---

## Stage 3: MCP AI Tooling & Automated Pipeline

Once the engine runtime reliably executes manual scenes, we expose the authoring, baking, and validation capabilities to AI assistants using the **Model Context Protocol (MCP)**.

```text
┌────────────────────────────────────────────────────────┐
│ STAGE 3: MCP AI TOOLING                                │
│                                                        │
│  AI Agent (Claude / Gemini / Antigravity)              │
│       │                                                │
│       ▼                                                │
│  MCP Server (LearnIt Visual Engine Tools)              │
│   ├── visual_create_scene       (Write Scene IR)       │
│   ├── visual_validate_scene     (Detect collisions)    │
│   ├── visual_bake_simulation    (Run offline physics)  │
│   ├── visual_preview_render     (Capture screenshot)   │
│   └── visual_package_asset      (Export .viz binary)   │
│       │                                                │
│       ▼                                                │
│  Automated Verification Loop                           │
│   1. AI generates IR                                   │
│   2. Validator checks overlaps                         │
│   3. AI inspects preview image                         │
│   4. Output verified asset                             │
└────────────────────────────────────────────────────────┘
```

### MCP Tool Specifications:

#### 1. `visual_create_scene`
- **Purpose:** Creates or updates a declarative Scene IR file.
- **Input:** JSON payload with entities, primitives, relationships, and animations.
- **Output:** Scene validation status and file path.

#### 2. `visual_validate_scene`
- **Purpose:** Runs the deterministic Visual Conflict Detector.
- **Checks:** Overlapping labels, text occluded by shapes, entities positioned out of view, low contrast text.
- **Output:** Structured report of violations with exact geometric coordinates and suggested fixes.

#### 3. `visual_bake_simulation`
- **Purpose:** Bakes a physical or mathematical simulation (e.g. n-body, fluid grid, heat equation) on the server into compressed trajectory buffers.
- **Output:** Binary keyframe track ready for Mode C playback.

#### 4. `visual_preview_render`
- **Purpose:** Headless render of any scene or timeline timestamp into a PNG/WebP screenshot.
- **Output:** Image artifact allowing multimodal AI agents to visually inspect their own creations.

#### 5. `visual_package_asset`
- **Purpose:** Compiles JSON IR and binary buffers into an optimized single-file `.viz` package.
- **Output:** Final cached asset ready for distribution.

---

## Summary of Workflow Progression

| Phase | Primary Focus | Success Criterion |
| :--- | :--- | :--- |
| **Phase 1** | Engine Core Runtime | Standalone canvas renders primitives and handles animations cleanly |
| **Phase 2** | Manual Verification | 3 Canonical test scenes execute at 60 FPS across WebGL and Canvas 2D |
| **Phase 3** | MCP AI Tools | AI agent generates, verifies, and packages scenes without human code edits |
