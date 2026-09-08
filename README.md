# LearnItVisualEngine

> **Ultra-lightweight, hardware-accelerated 2D visual engine and compilation pipeline for interactive educational web experiences.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Target Bundle](https://img.shields.io/badge/Bundle%20Budget-%3C%2045%20KB%20gzipped-brightgreen)](#performance-targets)
[![FPS Target](https://img.shields.io/badge/Performance-60%20FPS%20on%20Mobile-blue)](#performance-targets)

---

## 💡 Core Philosophy

```text
AI creates scene once ──► Compiler bakes compact data ──► Browser replays data locally
```

Traditional web educational visuals either rely on **heavy video files** (MP4/GIF: high bandwidth, no interactivity, blurry math text) or **heavy 3D/physics frameworks** (Three.js/Matter.js: 1-2 MB bundle, battery drain, poor mobile frame rates).

**LearnItVisualEngine** introduces an asymmetric architecture:
- **Server/AI does the heavy lifting:** Complex physical simulations (fluids, particles, thermal diffusion) are calculated once and baked into compact trajectory streams.
- **Browser runs a tiny deterministic runtime (< 45 KB):** The client simply replays and interpolates state data using 2D GPU acceleration (WebGL with Canvas 2D fallback). **No AI models, no physics solvers run on the client.**

---

## 🏛️ Architecture Overview

The system is organized into **18 distinct layers (Layer 0 to Layer 17)**:

```text
┌─────────────────────────────────────────────────────────────┐
│                     AI / SERVER SIDE                        │
│                                                             │
│  General LLM (Tutor / Pedagogical Agent)                    │
│       ↓                                                     │
│  Visual Intent ──► Visual Planner AI ──► Scene IR           │
│                                              ↓              │
│  Validator + Conflict Detector ◄─────────────┘              │
│       ↓                                                     │
│  Compiler & Simulation Baker ──► Compact .viz Package       │
└──────────────────────────┬──────────────────────────────────┘
                           │  HTTP / CDN (< 50 KB)
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                    BROWSER SIDE                             │
│                                                             │
│  <visual-scene> (Web Component Shell)                       │
│       ↓                                                     │
│  Scene Loader & Decompressor                                │
│       ↓                                                     │
│  Tiny Runtime Core (Scene Graph, Transforms, Dirty Flags)   │
│       ↓                                                     │
│  Animation Timeline & State Machine (.setState)             │
│       ↓                                                     │
│  Hardware-Accelerated Renderer (WebGL2 / WebGL1 / Canvas2D) │
└─────────────────────────────────────────────────────────────┘
```

### Three Execution Modes

| Mode | Use Case | CPU Usage | Replay Mechanism |
| :--- | :--- | :--- | :--- |
| **Mode A: Static** | Geometry proofs, labeled diagrams | ~0% idle | Rendered once to GPU buffer |
| **Mode B: Procedural** | Vector math, moving pistons, graphs | 2–5% | Evaluated on timeline via math curves |
| **Mode C: Baked** | Fluid flow, gas diffusion, collisions | 3–8% | Interpolated from baked keyframe streams |

---

## 🔄 3-Stage Development Workflow

We follow a strict 3-stage iterative engineering cycle:

1. **Stage 1: Engine First (Runtime Foundation)**
   - Core 2D math (`Vec2`, `Mat3`, `AABB`).
   - Hierarchical scene graph with dirty flag transform caching.
   - Hardware-accelerated WebGL renderer with seamless Canvas 2D fallback.
   - Semantic primitives (`Circle`, `Rectangle`, `Line`, `Arrow`, `TextLabel`, `Grid`).
   - Timeline, keyframing, and adaptive state machine (`.setState()`).
   - Drop-in `<visual-scene>` Custom Web Component.

2. **Stage 2: Manual Work & Verification**
   - Author canonical test scenes by hand in declarative JSON IR.
   - Test Case 1: Pythagorean Theorem proof (Mode A).
   - Test Case 2: Pascal's Principle hydraulic lift with interactive drag (Mode B).
   - Test Case 3: Thermal gas particle diffusion with 1,000 particles (Mode C).
   - Verify 60 FPS performance and visual parity across browsers and mobile viewports.

3. **Stage 3: MCP AI Tooling**
   - Expose authoring, baking, and validation to AI via the Model Context Protocol (MCP).
   - AI tools: `visual_create_scene`, `visual_validate_scene`, `visual_bake_simulation`, `visual_preview_render`, `visual_package_asset`.
   - Enable autonomous AI tutors to generate, test, and render verified visual explanations.

---

## 📚 Documentation Index

| Guide | Description |
| :--- | :--- |
| [**DEVELOPER_GUIDE.md**](file:///d:/Antigravity%20projects/LearnIt%20visual%20Engine/docs/DEVELOPER_GUIDE.md) | **Master Developer Manual**: API reference, primitives, renderers, timelines, coordinate planes, and custom extensions |
| [**AI_PROMPTING_AND_INSTRUCTIONS.md**](file:///d:/Antigravity%20projects/LearnIt%20visual%20Engine/docs/AI_PROMPTING_AND_INSTRUCTIONS.md) | **AI Engineering & Prompts**: Zero-vision Symbolic State IR, 3-tier pedagogy, production system prompts, and tool calling protocols |
| [**EMBEDDING_GUIDE.md**](file:///d:/Antigravity%20projects/LearnIt%20visual%20Engine/docs/EMBEDDING_GUIDE.md) | **Website & Framework Integration**: Copy-pasteable recipes for React, Next.js, Vue 3, vanilla HTML, WordPress, and LMS |
| [**Dummy LMS Website**](file:///d:/Antigravity%20projects/LearnIt%20visual%20Engine/dummy_lms_website/README.md) | **Standalone Educational Platform**: Reference implementation of a decoupled 3rd-party LMS with courses, chapters, lessons, and telemetry |
| [**SCENE_IR_SPECIFICATION.md**](file:///d:/Antigravity%20projects/LearnIt%20visual%20Engine/docs/SCENE_IR_SPECIFICATION.md) | **Declarative Scene Schema**: Complete JSON specification for primitives, transforms, and state transitions |
| [**PROJECT_GOAL.md**](file:///d:/Antigravity%20projects/LearnIt%20visual%20Engine/PROJECT_GOAL.md) | Vision, problem statement, performance KPIs, and non-goals |
| [**ARCHITECTURE.md**](file:///d:/Antigravity%20projects/LearnIt%20visual%20Engine/ARCHITECTURE.md) | Comprehensive 18-layer technical blueprint and data flow |
| [**JOURNAL.md**](file:///d:/Antigravity%20projects/LearnIt%20visual%20Engine/JOURNAL.md) | Chronological development log with ISO timestamps |

---

## ⚡ Quick Start & Commands

```bash
# 1. Clone and install dependencies
npm install

# 2. Launch live development server (http://localhost:3000)
npm run dev

# 3. Run automated unit test suite (97 tests)
npm test

# 4. Build production bundles (dist/learnit.umd.cjs & dist/learnit.es.js)
npm run build

# 5. Start the Model Context Protocol (MCP) AI server
npm run mcp
```

### 3-Line Integration Example

```html
<!-- Load the standalone engine in your <head> -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css" />
<script src="dist/learnit.umd.cjs"></script>

<!-- 1. Drop in an interactive visual simulation -->
<learnit-visual scene="/scenes/spring_oscillator.json" controls style="height: 380px; width: 100%;"></learnit-visual>

<!-- 2. Drop in a multi-step interactive lesson player -->
<learnit-course src="/scenes/sample_course.json" layout="split" style="height: 560px;"></learnit-course>
```

- **Standalone Dummy LMS Platform**: [`http://localhost:3000/dummy_lms_website/index.html`](http://localhost:3000/dummy_lms_website/index.html)
- **Engine Integration Showcase**: [`http://localhost:3000/examples/integration_demo.html`](http://localhost:3000/examples/integration_demo.html)
