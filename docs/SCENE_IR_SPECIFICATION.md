# LearnIt Visual Engine — SceneIR Specification & Schema Reference

> **The definitive schema documentation for authoring declarative, interactive 2D educational scenes in LearnItVisualEngine.**

---

## 📑 Table of Contents

1. [Introduction to SceneIR](#1-introduction-to-sceneir)
2. [Root Structure](#2-root-structure)
3. [Entity Specification](#3-entity-specification)
   - [Spatial Transform & Hierarchy](#spatial-transform--hierarchy)
   - [Visibility & Opacity](#visibility--opacity)
4. [Primitive Types](#4-primitive-types)
   - [circle](#circle)
   - [rectangle](#rectangle)
   - [line](#line)
   - [arrow](#arrow)
   - [text](#text)
   - [polygon](#polygon)
5. [State Machine Overrides (`states`)](#5-state-machine-overrides-states)
6. [Complete Production Examples](#6-complete-production-examples)
   - [Example 1: Harmonic Spring Oscillator (Physics)](#example-1-harmonic-spring-oscillator-physics)
   - [Example 2: Thin Lens Refraction (Optics)](#example-2-thin-lens-refraction-optics)

---

## 1. Introduction to SceneIR

`SceneIR` is a compact, JSON-serializable intermediate representation (IR) describing 2D educational scenes.
It decouples **pedagogical scene authoring** from **GPU rendering**. Authors and AI models generate SceneIR JSON; the engine parses, validates, and renders it at 60 FPS using WebGL 2.0 or Canvas 2D.

---

## 2. Root Structure

A SceneIR document has the following top-level fields:

```typescript
interface SceneIR {
  version: string;                    // Schema version, e.g. "1.0"
  id: string;                         // Unique scene identifier
  title: string;                      // Display title
  description?: string;               // Pedagogical overview
  dimensions?: {
    width: number;                    // Virtual coordinate width (default: 1280)
    height: number;                   // Virtual coordinate height (default: 720)
  };
  backgroundColor?: string;           // Hex or rgba clear color (default: "#040711")
  entities: SceneIREntity[];          // Array of visual entities
  states?: Record<string, SceneState>; // Named interactive states
}
```

---

## 3. Entity Specification

An entity is a node in the scene graph. It has a 2D transform, an opacity multiplier, and an array of attached primitives:

```typescript
interface SceneIREntity {
  id: string;                         // Unique entity ID
  name?: string;                      // Human-readable label
  transform?: {
    position?: [number, number];      // [x, y] screen coordinates
    rotationDeg?: number;             // Rotation in degrees (or rotation in radians)
    scale?: number | [number, number];// Uniform or non-uniform scale
  };
  opacity?: number;                   // 0.0 (transparent) to 1.0 (opaque)
  visible?: boolean;                  // Visibility toggle
  primitives: SceneIRPrimitive[];     // Geometric and text shapes
  children?: SceneIREntity[];         // Nested child entities
}
```

---

## 4. Primitive Types

### `circle`
Renders an anti-aliased circle or disk.

```json
{
  "type": "circle",
  "radius": 24,
  "fill": "#38bdf8",
  "stroke": "#ffffff",
  "strokeWidth": 2
}
```

### `rectangle`
Renders an axis-aligned box with optional rounded corners and anchor point.

```json
{
  "type": "rectangle",
  "width": 160,
  "height": 90,
  "cornerRadius": 8,
  "anchor": [0.5, 0.5],
  "fill": "rgba(30, 41, 59, 0.9)",
  "stroke": "#38bdf8",
  "strokeWidth": 1.5
}
```

### `line`
Renders a 2D line segment between two points with optional dash patterns.

```json
{
  "type": "line",
  "start": [100, 360],
  "end": [500, 360],
  "color": "#94a3b8",
  "width": 2,
  "dash": [6, 4],
  "cap": "round"
}
```

### `arrow`
Renders a vector arrow pointing from start to end with an arrowhead.

```json
{
  "type": "arrow",
  "start": [200, 400],
  "end": [450, 200],
  "color": "#f59e0b",
  "width": 3,
  "headLength": 16,
  "doubleHeaded": false
}
```

### `text`
Renders crisp typographical labels with optional background badges and alignments.

```json
{
  "type": "text",
  "text": "F_net = m · a",
  "fontSize": 18,
  "fontWeight": "700",
  "color": "#f8fafc",
  "background": "rgba(15, 23, 42, 0.9)",
  "padding": 6,
  "cornerRadius": 6,
  "align": "center",
  "baseline": "middle"
}
```

### `polygon`
Renders an arbitrary closed polygon defined by an array of $[x, y]$ vertices.

```json
{
  "type": "polygon",
  "points": [
    [200, 300],
    [400, 300],
    [300, 150]
  ],
  "fill": "rgba(56, 189, 248, 0.25)",
  "stroke": "#38bdf8",
  "strokeWidth": 2
}
```

---

## 5. State Machine Overrides (`states`)

The `states` dictionary enables interactive step-by-step scene exploration without writing JavaScript. When a state is triggered via `.applyState('name')` or `<learnit-visual controls>`, the engine smoothly overrides entity transforms and opacities:

```json
"states": {
  "equilibrium": {
    "name": "1. Equilibrium",
    "description": "Mass at rest where spring force equals zero",
    "overrides": {
      "mass_block": {
        "transform": { "position": [450, 360] },
        "opacity": 1.0
      },
      "force_arrow": {
        "opacity": 0.0
      }
    }
  },
  "stretched": {
    "name": "2. Max Extension",
    "description": "Restoring force points toward origin",
    "overrides": {
      "mass_block": {
        "transform": { "position": [680, 360] }
      },
      "force_arrow": {
        "opacity": 1.0
      }
    }
  }
}
```

---

## 6. Complete Production Examples

### Example 1: Harmonic Spring Oscillator (Physics)

```json
{
  "version": "1.0",
  "id": "spring_oscillator",
  "title": "Physics: Simple Harmonic Oscillator",
  "description": "Hooke's Law restoring force F = -kx acting on an oscillating block.",
  "dimensions": { "width": 1280, "height": 720 },
  "backgroundColor": "#030611",
  "entities": [
    {
      "id": "wall",
      "transform": { "position": [150, 360] },
      "primitives": [
        { "type": "rectangle", "width": 20, "height": 200, "fill": "#334155" }
      ]
    },
    {
      "id": "ground",
      "transform": { "position": [640, 465] },
      "primitives": [
        { "type": "line", "start": [150, 0], "end": [1100, 0], "color": "#475569", "width": 3 }
      ]
    },
    {
      "id": "mass_block",
      "transform": { "position": [500, 415] },
      "primitives": [
        { "type": "rectangle", "width": 90, "height": 90, "cornerRadius": 6, "fill": "#0284c7", "stroke": "#38bdf8", "strokeWidth": 2 },
        { "type": "text", "text": "m = 2 kg", "fontSize": 14, "color": "#ffffff", "align": "center" }
      ]
    },
    {
      "id": "restoring_force_arrow",
      "transform": { "position": [500, 330] },
      "opacity": 0,
      "primitives": [
        { "type": "arrow", "start": [0, 0], "end": [-120, 0], "color": "#ef4444", "width": 3, "headLength": 14 },
        { "type": "text", "text": "F = -kx", "fontSize": 14, "color": "#f87171", "align": "center" }
      ]
    }
  ],
  "states": {
    "equilibrium": {
      "name": "Equilibrium (x = 0)",
      "overrides": {
        "mass_block": { "transform": { "position": [500, 415] } },
        "restoring_force_arrow": { "opacity": 0 }
      }
    },
    "displaced": {
      "name": "Displaced (+x)",
      "overrides": {
        "mass_block": { "transform": { "position": [720, 415] } },
        "restoring_force_arrow": { "opacity": 1 }
      }
    }
  }
}
```

### Example 2: Thin Lens Refraction (Optics)

```json
{
  "version": "1.0",
  "id": "optics_lens",
  "title": "Geometric Optics: Thin Convex Lens",
  "description": "Ray tracing through a biconvex lens demonstrating focal point convergence.",
  "dimensions": { "width": 1280, "height": 720 },
  "backgroundColor": "#02040a",
  "entities": [
    {
      "id": "optical_axis",
      "transform": { "position": [640, 360] },
      "primitives": [
        { "type": "line", "start": [-500, 0], "end": [500, 0], "color": "#475569", "width": 1.5, "dash": [6, 4] }
      ]
    },
    {
      "id": "lens",
      "transform": { "position": [640, 360] },
      "primitives": [
        { "type": "line", "start": [0, -180], "end": [0, 180], "color": "#38bdf8", "width": 4 },
        { "type": "text", "text": "Biconvex Lens (f = 200 mm)", "fontSize": 13, "color": "#94a3b8", "align": "center" }
      ]
    },
    {
      "id": "focal_point_f1",
      "transform": { "position": [440, 360] },
      "primitives": [
        { "type": "circle", "radius": 4, "fill": "#f59e0b" },
        { "type": "text", "text": "F1", "fontSize": 12, "color": "#fef08a", "align": "center" }
      ]
    },
    {
      "id": "focal_point_f2",
      "transform": { "position": [840, 360] },
      "primitives": [
        { "type": "circle", "radius": 4, "fill": "#f59e0b" },
        { "type": "text", "text": "F2", "fontSize": 12, "color": "#fef08a", "align": "center" }
      ]
    }
  ]
}
```
