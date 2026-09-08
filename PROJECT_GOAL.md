# Project Goal: LearnItVisualEngine

## 1. Executive Summary

**LearnItVisualEngine** is a purpose-built, ultra-lightweight 2D/2.5D visual runtime and compilation pipeline engineered specifically for interactive educational content on the web.

The engine is built around a single foundational philosophy:
> **"AI creates a scene once → compiler converts it into compact executable/baked data → browser replays that data as a normal, lightweight web visual."**

In standard educational platforms, dynamic visual explanations (e.g., physics experiments, hydraulic pressure, particle diffusion, geometric proofs, data structures) either suffer from the heavyweight, non-interactive constraints of video (MP4/GIF) or the massive performance overhead of full client-side 3D/physics engines (Three.js, Matter.js, Rapier).

LearnItVisualEngine decouples **scene generation and simulation** (server-side / AI-driven) from **scene playback and interaction** (tiny, deterministic, GPU-accelerated browser runtime). The browser never runs AI models or expensive physics simulations.

---

## 2. Problem Statement

Modern web-based learning tools encounter a fundamental trilemma:

| Approach | Interactivity | File Size / Bandwidth | Device Performance (Budget Mobile) | Authoring Speed |
| :--- | :--- | :--- | :--- | :--- |
| **Pre-rendered Video (MP4/WebM)** | ❌ None (only scrub/pause) | ❌ High (5–50 MB per video) | ⚠️ Decent video decoding, blurry text scaling | ❌ Slow (Manim/Blender render times) |
| **Heavy Client Engine (Three.js/Matter.js)** | ✅ High | ❌ High bundle (0.5–2 MB JS), high memory | ❌ Severe frame drops, high battery drain, crashes | ⚠️ Requires extensive manual coding |
| **Static Images / SVG** | ❌ None | ✅ Tiny (10–100 KB) | ✅ Fast | ✅ Fast |
| **LearnItVisualEngine (Target)** | **✅ High (states, scrubbing, drag)** | **✅ Extremely compact (< 50 KB runtime, < 20 KB scene data)** | **✅ 60 FPS steady on low-end hardware** | **✅ Instant AI generation via Visual IR** |

---

## 3. Core Principles & Architecture Pillars

1. **Lightweight Browser Runtime (< 50 KB gzipped):**
   The browser engine is a lean playback runtime containing only what is strictly necessary: scene loader, scene graph, timeline, primitive drawing, constraint evaluation, and rendering. No physics solvers, no AI weights, no extraneous UI frameworks.
2. **Deterministic Playback & Server-Side Baking:**
   Expensive physical simulations (fluid dynamics, particle collisions, wave equations) are pre-calculated and baked into compressed trajectory keyframes on the server. The client only performs simple linear or spline interpolation between keyframe states.
3. **Hardware Agnostic & Resilient Rendering:**
   Primary rendering targets WebGL / WebGL2 for 2D GPU acceleration. WebGPU support is architected as an interchangeable backend. A robust 2D Canvas fallback ensures full rendering on legacy devices or restricted environments.
4. **Three Execution Modes:**
   - **Mode A (Static):** Pure geometric diagrams and annotated schematics (near 0% CPU idle).
   - **Mode B (Procedural):** Lightweight mathematical and geometric animations computed locally on the timeline (moving arrows, rotating shapes, scaling vectors, path tracing).
   - **Mode C (Baked):** Complex simulations played via compressed keyframe streams (fluid movement, gas diffusion, multi-body kinematics).
5. **Adaptive State Machine for AI Tutors:**
   Visuals are not monolithic one-way movies. They expose discrete pedagogical states (e.g., `NORMAL`, `HIGHLIGHT_FORCE`, `SHOW_PRESSURE_VECTORS`, `COMPARE_AREAS`). The tutor AI can toggle states instantaneously without generating new scenes.
6. **Drop-in Web Component:**
   Exposed cleanly as `<visual-scene src="..." mode="...">`, completely encapsulating rendering complexity away from the tutor interface.

---

## 4. Key Performance Indicators (KPIs)

- **Runtime Core Size:** $\le$ 45 KB gzipped (core engine + WebGL/Canvas renderers).
- **Scene Payload Size:** $\le$ 25 KB for typical procedural scenes; $\le$ 150 KB for complex baked multi-thousand particle simulations.
- **Frame Rate Target:** 60 FPS sustained on low-tier mobile devices (e.g., Mali-G52 / Adreno 610 GPUs).
- **Time to First Frame (TTFF):** $\le$ 100 ms from scene payload arrival to active GPU display.
- **Memory Footprint:** $\le$ 15 MB heap allocation in browser.
- **Battery Impact:** Near-zero CPU utilization during pause; GPU batching to minimize draw calls ($\le$ 5 draw calls per frame for standard scenes).

---

## 5. Non-Goals (What the Engine Is NOT)

- **Not a General 3D Game Engine:** We do not aim to compete with Three.js or Babylon.js for 3D worlds, meshes, or complex PBR materials.
- **Not a Client-Side Physics Playground:** The browser runtime will not include general-purpose 2D/3D physics engines (e.g., Box2D, Rapier) for real-time sandbox simulation.
- **Not an In-Browser Video Generator:** We do not encode or transcode MP4/WebM video in the browser.
- **Not an AI Execution Environment:** No ONNX, TensorFlow.js, or local LLMs run inside this engine. AI lives strictly upstream in the compilation pipeline.

---

## 6. Implementation Roadmap Overview

- **Step 1:** Develop the engine runtime core with Canvas 2D and WebGL renderers.
- **Step 2:** Validate with manual test scenes (mechanical systems, vector math, particle diffusion).
- **Step 3:** Implement constraint detection and timeline interpolators.
- **Step 4:** Integrate MCP (Model Context Protocol) AI tooling to enable direct LLM authoring, validation, and automated debugging.
