# Context & Technical Invariants: LearnItVisualEngine

## 1. System Mental Model

LearnItVisualEngine is not a game engine or general-purpose canvas animation library. It is an **asymmetric visual compilation and playback engine** designed to bring interactive, textbook-grade visual demonstrations to learners on any device (including $50 budget Android phones with slow CPUs and constrained RAM).

The key architectural asymmetry:
- **Generation & Simulation is Heavy & Asynchronous:** Runs on server / AI infrastructure. Can use high-precision numerical methods, raycasting, physics, and LLM reasoning.
- **Playback & Rendering is Featherweight & Synchronous:** Runs directly inside the student's browser on the UI thread at 60 FPS using GPU hardware instancing. Zero dependencies, zero physics engines, zero AI weights.

```text
[AI / Server: Complex & Deliberate] ──(Bakes to .viz)──► [Browser: Fast, Lean & Deterministic]
```

---

## 2. Inviolable Architectural Invariants

Any agent, engineer, or automated system contributing to this codebase **must adhere to these invariants without exception**:

1. **The Browser Never Runs Raw Physics Solvers:**
   Never import physics engines (e.g., Matter.js, Cannon.js, Box2D, Rapier) into the browser runtime bundle. All multi-body physics, particle dynamics, fluid Navier-Stokes, or elasticity calculations are computed upstream and baked into discrete state tracks.
2. **Zero Bulky Framework Dependencies in Runtime Core:**
   The client runtime (`packages/runtime`) must not depend on React, Vue, Three.js, Pixi.js, or external math libraries. It must be written in clean, modern TypeScript with direct WebGL/Canvas APIs. Bundle size budget: **$\le$ 45 KB gzipped**.
3. **Graceful Degradation Mandatory:**
   Visual scenes must render identically across rendering backends:
   - Priority 1: WebGL2 (instanced buffers, fast shaders)
   - Priority 2: WebGL1 (for older Android / Safari)
   - Priority 3: Canvas 2D (pure raster fallback for headless/legacy)
   A scene must never fail to display because WebGL is disabled or context is lost.
4. **Visual IR Must Be Decoupled from Rendering APIs:**
   The Scene Intermediate Representation (IR) is a pure declarative data format. It must never contain raw shader code, DOM manipulation handles, or platform-specific pointers.
5. **Deterministic Constraint Resolution:**
   Layout rules and anchor relationships (`above`, `inside`, `aligned_with`) must resolve deterministically to exact pixel coordinates. Ambiguity must be caught by the Visual Conflict Detector at compile time.
6. **State-Driven, Not Just Frame-Driven:**
   Scenes must support discrete named pedagogical states (`setState("show_labels")`) so that conversational AI tutors can guide students through interactive visual explanations without regenerating assets.

---

## 3. Technology Stack Decisions

| Component | Choice | Justification |
| :--- | :--- | :--- |
| **Language** | TypeScript (ES2022 target) | Strict type safety across IR, compiler, and runtime |
| **Module Format** | ESM (ECMAScript Modules) | Native browser compatibility, tree-shaking |
| **Bundler / Dev Server** | Vite | Instant HMR, minimal dev overhead, compact rollup builds |
| **Testing** | Vitest | Fast unit testing, headless canvas simulation support |
| **Primary Graphics API** | WebGL 2.0 / WebGL 1.0 | Broadest hardware acceleration support on mobile |
| **Fallback Graphics API** | Canvas 2D (`CanvasRenderingContext2D`) | Guaranteed universal fallback |
| **Binary Packaging** | Custom `.viz` container | Fast single-request asset loading with typed array offsets |
| **AI Tooling Protocol** | Model Context Protocol (MCP) | Direct standard integration with Claude/Gemini/Antigravity |

---

## 4. Terminology Glossary

- **Scene IR (Intermediate Representation):** The JSON schema that defines entities, geometric primitives, hierarchical transforms, constraints, and timeline tracks.
- **Baked State Track:** A compressed binary stream of precomputed entity positions, rotations, or particle coordinates over time.
- **Visual Conflict Detector:** The deterministic geometry subsystem that audits a scene for label overlaps, occlusion, and out-of-bounds errors.
- **Mode A (Static):** Single-frame diagram or proof with zero animation overhead.
- **Mode B (Procedural):** Lightweight property tweens (moving a piston, rotating a gear) calculated via math curves on the client.
- **Mode C (Baked):** High-density simulation replay (fluid flow, gas diffusion) interpolated from server-computed keyframes.
- **Adaptive Visual State:** A named configuration of scene properties (opacity, color, visibility) that can be triggered dynamically.
- **`<visual-scene>`:** The Custom Web Component element embedding the engine into host pages.

---

## 5. Guidelines for AI Agents Working on this Repo

- **Read Before Writing:** Always consult [ARCHITECTURE.md](file:///d:/Antigravity%20projects/LearnIt%20visual%20Engine/ARCHITECTURE.md) and [WORKFLOW.md](file:///d:/Antigravity%20projects/LearnIt%20visual%20Engine/WORKFLOW.md) before implementing or refactoring core modules.
- **Keep Runtime Modular:** Separate the runtime core (`src/core/`), rendering backends (`src/renderers/`), and primitives (`src/primitives/`).
- **Always Test Manually First:** Build standalone HTML test fixtures in `examples/` or `tests/manual/` before hooking up automated AI generators.
- **Update the Journal:** Log all structural modifications and milestone completions in [JOURNAL.md](file:///d:/Antigravity%20projects/LearnIt%20visual%20Engine/JOURNAL.md) with timestamps.
