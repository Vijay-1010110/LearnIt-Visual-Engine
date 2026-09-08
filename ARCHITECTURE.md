# Architecture Specification: LearnItVisualEngine

## 1. System Overview

LearnItVisualEngine is divided into two distinct decoupled domains:
1. **Server-Side AI & Compilation Pipeline:** Translates high-level educational intent into optimized, validated, and baked visual data.
2. **Client-Side Playback Runtime:** A tiny, hardware-accelerated web engine that parses compact data and renders 60 FPS visuals with minimal battery and CPU usage.

```text
┌─────────────────────────────────────────────────────────────┐
│                     AI / SERVER SIDE                        │
│                                                             │
│  General LLM (Pedagogical Dialogue / Tutor Logic)           │
│       ↓                                                     │
│  Visual Intent (Semantic requirement: e.g. "Show Pascal's") │
│       ↓                                                     │
│  Visual Planner AI (Spatial layout, timing, components)      │
│       ↓                                                     │
│  Scene IR (Intermediate Representation in JSON/Protocol)    │
│       ↓                                                     │
│  Validator + Conflict Checker (Deterministic geometry test) │
│       ↓                                                     │
│  Simulation Baker & Compiler (Compute heavy physics once)   │
│       ↓                                                     │
│  Compact Visual Package (.viz / scene.json + binaries)      │
└──────────────────────────┬──────────────────────────────────┘
                           │  HTTP / CDN (< 50 KB payload)
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                    BROWSER SIDE                             │
│                                                             │
│  <visual-scene> (Custom Web Component)                      │
│       ↓                                                     │
│  Scene Loader & Decompressor                                │
│       ↓                                                     │
│  Tiny Runtime Core (Entity-Component / Scene Graph)        │
│       ↓                                                     │
│  Constraint / Relationship Evaluator                        │
│       ↓                                                     │
│  Animation Timeline & Interpolator                          │
│       ↓                                                     │
│  Unified Renderer Abstraction                               │
│       ↓                                                     │
│  WebGL2 / WebGL1  ───►  [WebGPU (Future)]  ───►  Canvas 2D │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. Layered Architecture: Layers 0 through 17

### Layer 0: Web Element (`<visual-scene>`)
The engine is consumed by web applications as a zero-dependency Custom Element. The host application (e.g. AI Tutor chat interface) interacts purely via HTML attributes, DOM properties, and standard Custom Events.

```html
<!-- Declarative Playback -->
<visual-scene 
    src="/assets/scenes/pascal_law.viz"
    mode="procedural" 
    state="step_one"
    autoplay 
    controls>
</visual-scene>
```

#### JavaScript API:
```typescript
interface VisualSceneElement extends HTMLElement {
  load(data: ScenePackage | string): Promise<void>;
  play(): void;
  pause(): void;
  seek(timeSeconds: number): void;
  setState(stateName: string, transitionDuration?: number): void;
  getSemanticTree(): SemanticSceneNode;
  exportFrame(): Promise<Blob>;
}
```

---

### Layer 1: Tiny Runtime Core
The core runtime orchestrates entities, transforms, component data, and lifecycle updates. It strictly avoids external dependencies.

#### Core Modules:
- **`Engine`**: Main tick loop (`requestAnimationFrame`), delta-time accumulator, event emitter.
- **`Scene`**: Root container holding the entity registry, global environment settings, and camera.
- **`Entity`**: Unique ID (`number`), name/tag, parent reference, children list, component bitmask.
- **`Transform2D`**: Local position $(x, y)$, rotation $\theta$, scale $(s_x, s_y)$, and computed world matrix $M_{world} \in \mathbb{R}^{3\times3}$.
- **`Property`**: Reactive animatable properties with dirty tracking to avoid unnecessary matrix recalculations.
- **`Timeline`**: Master clock, active tracks, keyframe samplers.

---

### Layer 2: Rendering Backend Abstraction
The rendering layer abstracts drawing behind a lean hardware-agnostic interface. The runtime detects device capabilities at startup and establishes an optimal pipeline.

```text
                  IRenderer (Interface)
                            │
         ┌──────────────────┼──────────────────┐
         ▼                  ▼                  ▼
    WebGLRenderer     WebGPURenderer     Canvas2DRenderer
  (WebGL2 / WebGL1)      (Modern)           (Fallback)
```

#### Fallback Priority:
1. **WebGL2 / WebGL1:** Default path. High performance, 2D batching via dynamic instanced buffers, custom fragment shaders for antialiasing and particle rendering.
2. **WebGPU:** Optional modern high-throughput backend for dense particle streams.
3. **Canvas 2D:** Fallback for headless environments, server-side thumbnail generation, or devices with disabled hardware acceleration.

---

### Layer 3: Semantic Rendering Primitives
Scenes are expressed via high-level educational and geometric primitives. The runtime compiler decomposes these into low-level vertex buffers (triangles, quads, lines).

| Primitive | Description | GPU Realization |
| :--- | :--- | :--- |
| **`Shape` / `Polygon`** | Convex/concave 2D polygons | Triangulated mesh / Fan buffer |
| **`Circle` / `Arc`** | Circles, sectors, rings | Quad with signed distance field (SDF) fragment shader |
| **`Rectangle`** | Rounded/flat bounding boxes | SDF quad with corner radius uniforms |
| **`Line` / `Arrow`** | Directed vectors, dimension lines | Instanced thick line segments with parametric arrowheads |
| **`Text` / `Label`** | LaTeX math / Unicode labels | SDF glyph atlas (MSDF) or high-res Canvas text texture |
| **`Grid` / `Axis`** | Coordinate planes, ticks, scales | Instanced line strips or procedural grid shader |
| **`ParticleSystem`** | Gas molecules, fluid markers | Instanced point sprites or storage buffer quads |
| **`Graph` / `Plot`** | Function plots, data curves | Continuous strip mesh with adaptive subdivision |
| **`Node` / `Edge`** | Conceptual graphs, flowcharts | Combined circles/boxes linked by dynamic bezier splines |

---

### Layer 4: Scene Graph & Transform Hierarchy
Hierarchical grouping allows composite pedagogical objects (e.g., a hydraulic press consisting of pistons, fluid chamber, valves, and labels) to move, scale, and rotate as a unified entity.

- **Dirty Flag Propagation:** World matrices are only recomputed when an entity or one of its ancestors is flagged dirty.
- **Flat Array Storage:** Transforms are stored in flat `Float32Array` buffers for cache-friendly matrix multiplication.

$$\begin{bmatrix} x' \\ y' \\ 1 \end{bmatrix} = M_{parent} \cdot \begin{bmatrix} \cos\theta & -\sin\theta & t_x \\ \sin\theta & \cos\theta & t_y \\ 0 & 0 & 1 \end{bmatrix} \cdot \begin{bmatrix} x \\ y \\ 1 \end{bmatrix}$$

---

### Layer 5: Spatial / Relationship System
Rather than forcing the AI to compute absolute pixel positions for every single object, entities can declare semantic spatial relationships:

```json
{
  "relationships": [
    { "type": "attached_to", "source": "force_arrow", "target": "piston_small", "anchor": "top_center" },
    { "type": "above", "source": "pressure_label", "target": "fluid_chamber", "offset": 15 },
    { "type": "aligned_with", "source": "gauge_a", "target": "gauge_b", "axis": "horizontal" }
  ]
}
```

#### Supported Relationships:
- `attached_to(target, anchorPoint)`
- `above(target, margin)` / `below(target, margin)`
- `left_of(target, margin)` / `right_of(target, margin)`
- `inside(target, padding)`
- `aligned_with(target, axis)`
- `avoids(target, clearRadius)`

---

### Layer 6: Constraint System
A lightweight, deterministic 1D/2D constraint solver (Cassowary-inspired or iterative relaxation) runs at scene initialization or layout resize.
- Guarantees labels never overlap target objects.
- Ensures all essential text remains within viewport bounds ($[0, 0]$ to $[W, H]$).
- Resolves anchor points dynamically when viewports scale between desktop and mobile portrait mode.

---

### Layer 7: Collision & Visual Conflict Detector
Runs on both the server (during validation before baking) and optionally in development builds on the client.

#### Detection Capabilities:
1. **Label-Object Overlap:** Ensures readable text is not occluded by underlying geometry.
2. **Label-Label Collision:** Detects crowded typography.
3. **Out-of-Bounds Detection:** Flags any entity positioned outside visible camera frustum.
4. **Contrast / Legibility Conflict:** Warns if foreground text color contrasts poorly with background fill.

When conflicts occur, a concise structured error payload is returned to the AI Visual Planner:
```json
{
  "status": "conflict_detected",
  "conflicts": [
    {
      "type": "label_overlap",
      "source": "label_f1",
      "collidingWith": "piston_cylinder",
      "suggestedFix": "shift_y_negative_20"
    }
  ]
}
```

---

### Layer 8: Animation Timeline
Stores animation as discrete tracks and property keyframes rather than bloated per-frame snapshots.

```json
{
  "tracks": [
    {
      "target": "piston_small",
      "property": "position.y",
      "keyframes": [
        { "time": 0.0, "value": 200.0, "easing": "easeInOutQuad" },
        { "time": 1.5, "value": 320.0 }
      ]
    }
  ]
}
```

#### Supported Interpolations:
- Linear, Step, Smoothstep.
- Cubic Bézier curves (`easeIn`, `easeOut`, `easeInOut`, custom control points).
- Morph targets for dynamic path interpolation.

---

### Layers 9, 10, 11: Baked Animation, Data Format & Compression
For complex physics (e.g. fluid flow, heat diffusion, gas particle collisions):
1. **Server-Side Baking (Layer 9):** A headless server runs the exact simulation (e.g., 2D Navier-Stokes or rigid-body physics) once.
2. **Replayable State Format (Layer 10):** Simulation results are stripped of physics metadata and saved purely as time-indexed state matrices:
   $$\mathbf{S}(t) = \begin{bmatrix} x_1 & y_1 & u_1 & v_1 & c_1 \\ \vdots & \vdots & \vdots & \vdots & \vdots \\ x_N & y_N & u_N & v_N & c_N \end{bmatrix}$$
3. **Keyframe Compression (Layer 11):**
   - Coordinates quantized to 16-bit unsigned integers (`uint16`) normalized against scene bounding box.
   - Temporal delta compression ($S(t_k) - S(t_{k-1})$).
   - LZ4 / Deflate compression of binary byte streams.

---

### Layer 12: Static Geometry Cache & CDN Strategy
Scenes are designed as immutable, versioned assets (e.g. `hydraulics_v3.viz`).
- Cache-Control headers set to `public, max-age=31536000, immutable`.
- Shared geometry buffers (e.g. standard arrowheads, calipers, coordinate grids) are cached globally across distinct scenes.

---

### Layer 13: Three Rendering Modes

```text
┌─────────────────────────────────────────────────────────────────┐
│                      EXECUTION MODES                            │
├───────────────────┬──────────────────────┬──────────────────────┤
│ Mode A: STATIC    │ Mode B: PROCEDURAL   │ Mode C: BAKED        │
├───────────────────┼──────────────────────┼──────────────────────┤
│ • Interactive     │ • Parameter-driven   │ • Complex physics    │
│   diagrams        │   animations         │   replays            │
│ • Geometric       │ • Timeline keyframes │ • Multi-particle gas │
│   proofs          │ • Vector transforms  │ • Fluid diffusion    │
│ • Annotated       │ • Function plots     │ • Dense n-body       │
│   schematics      │ • Formula derivations│   simulations        │
│ • CPU: ~0% idle   │ • CPU: 2-5% active   │ • CPU: 3-8% active   │
└───────────────────┴──────────────────────┴──────────────────────┘
```

---

### Layer 14: Lightweight Interaction Layer
Provides interactive affordances without requiring real-time physics simulation:
- **Scrubbing:** Direct timeline seeking via pointer or slider.
- **Precomputed State Lookup:** If a student drags a piston from $y=0$ to $y=100$, the fluid level and output piston positions are sampled from a precomputed parametric curve $y_2 = f(y_1)$.
- **Tooltips & Hit Testing:** Fast bounding box and SDF point queries for hover/click explanations.

---

### Layer 15: Adaptive Visual State Machine
Enables AI tutors to control the visual context dynamically via discrete states:

```typescript
// Tutor AI instructs the scene:
visual.setState("highlight_pascal_ratio", { duration: 0.6 });
```

State changes trigger declarative transitions:
- Opacity changes (fading background distractions).
- Color emphasis (highlighting high-pressure zones).
- Label reveals (displaying formula callouts).

---

### Layer 16: Accessibility & Web Integration
To satisfy educational accessibility standards (WCAG 2.1 AA):
- **Semantic DOM Shadow Root:** An invisible mirror DOM tree updated with each state change, exposing role, name, and live-region announcements to screen readers.
- **High Contrast Mode:** Dynamic CSS variable bindings for color-blind safe palettes.
- **Prefers-Reduced-Motion:** Automatically flattens animations into sequential step-by-step slides when `prefers-reduced-motion` is active.

---

### Layer 17: Visual Package Format (`.viz`)
A compact binary package combining scene metadata, layout, animation tracks, and baked binary streams into a single asset:

```text
[Header: 16 bytes]
  - Magic: "LNVZ" (4 bytes)
  - Version: uint16
  - Flags: uint16
  - Scene JSON Offset: uint32
  - Binary Buffers Offset: uint32

[Chunk 1: Scene IR JSON (Compressed)]
  - Metadata, Entities, Primitives, Constraints, State Machine

[Chunk 2: Binary Blobs]
  - Geometry vertex arrays (Float32Array)
  - Animation keyframe buffers (Uint16Array)
  - Simulation trajectory streams
```

---

## 3. End-to-End AI Generation & Execution Flow

```text
1. User asks question: "How does hydraulic brake work?"
2. Tutor LLM determines pedagogical visual intent.
3. Visual Planner AI outputs Scene IR (entities, constraints, states).
4. Validator checks for collisions, off-screen items, contrast.
   └── If conflicts: Planner fixes coordinates iteratively.
5. Compiler bakes hydraulic motion curves into keyframe buffers.
6. Compiler outputs hydraulic_brakes.viz (< 40 KB).
7. Web client downloads .viz → <visual-scene> renders immediately.
8. Tutor LLM talks student through concepts, triggering .setState("apply_brake").
```
