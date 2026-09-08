# LearnIt Visual Engine — STEM Asset Library Guide

The **LearnIt STEM Asset Library** provides a suite of high-fidelity, resolution-independent vector models and physical apparatus for physics, engineering, chemistry, and mathematics visualizations.

Instead of manually constructing complex objects from raw lines, circles, and polygons, course authors and AI agents can instantiate models declaratively or programmatically with automatic physical bounds calculation, crisp vector rendering, and full theme synchronization.

---

## 1. Quickstart: How to Use Assets

### A. Declarative Scene IR (Shorthand)
In any Scene IR JSON file, simply add the `"asset"` key to an entity:

```json
{
  "id": "car_lead",
  "transform": { "position": [180, 160] },
  "asset": "car"
}
```

Or configure colors, scale, and custom model properties:

```json
{
  "id": "chem_beaker",
  "transform": { "position": [350, 200] },
  "asset": {
    "model": "beaker",
    "color": "#cbd5e1",
    "secondaryColor": "#38bdf8",
    "scale": 1.2,
    "fillLevel": 0.75,
    "liquidOpacity": 0.8
  }
}
```

### B. Declarative Scene IR (Primitive Level)
Assets can also be defined in an entity's `primitives` array:

```json
{
  "id": "rocket_staged",
  "transform": { "position": [400, 180] },
  "primitives": [
    {
      "type": "asset",
      "model": "rocket",
      "color": "#f8fafc",
      "secondaryColor": "#ef4444",
      "scale": 0.9,
      "thrust": true
    }
  ]
}
```

### C. Programmatic TypeScript API (`VisualScene`)
```ts
import { LearnIt } from '@learnit/runtime';

const scene = LearnIt.createVisual('#canvas-container');

// Add a dynamics lab cart
scene.asset('cart', {
  color: '#2563eb',
  secondaryColor: '#f59e0b',
  scale: 1.2,
  label: 'm₁'
}).at(200, 150);

// Add a swinging pendulum
scene.asset('pendulum', {
  color: '#94a3b8',
  secondaryColor: '#f59e0b',
  angle: 0.4,
  length: 80
}).at(500, 100);
```

---

## 2. Built-in STEM Models Catalog

| Model | Primary Aliases | Description | Default Colors | Key Parameters |
| :--- | :--- | :--- | :--- | :--- |
| **`car`** | `automobile`, `sedan`, `vehicle` | Aerodynamic sedan with wheels, frosted cabin glass, headlights with forward beam, and taillights. | Primary: `#38bdf8`<br>Secondary: `#1e293b` | `headlights: boolean`<br>`wheelColor: string`<br>`windowColor: string` |
| **`bicycle`** | `cycle`, `bike` | Track bicycle with diamond frame geometry, dual spoked wheels, handlebars, pedals, and saddle. | Primary: `#38bdf8`<br>Secondary: `#94a3b8` | `wireframe: boolean` |
| **`cart`** | `toy`, `lab_cart`, `dynamics_cart` | Physics lab dynamics cart with collision bumpers, low-friction wheels, and payload bed. | Primary: `#2563eb`<br>Secondary: `#f59e0b` | `label: string` (or `mass`) |
| **`rocket`** | `spacecraft`, `missile` | Spacecraft fuselage with ogive nose cone, delta stabilizing fins, nozzle, and viewport window. | Primary: `#f1f5f9`<br>Secondary: `#ef4444` | `thrust: boolean` (toggles exhaust flame) |
| **`pendulum`** | `simple_pendulum`, `oscillator` | Ceiling mount with hash lines, rigid rod, equilibrium guide, and reflective spherical bob. | Primary: `#94a3b8`<br>Secondary: `#f59e0b` | `angle: number` (radians)<br>`length: number`<br>`bobRadius: number` |
| **`pulley`** | `sheave`, `atwood_pulley` | Bracket with grooved sheave wheel, axle pin, and dual hanging ropes with suspended mass blocks. | Primary: `#94a3b8`<br>Secondary: `#38bdf8` | `leftHeight: number`<br>`rightHeight: number`<br>`m1Label: string`, `m2Label: string` |
| **`spring_mass`** | `spring`, `harmonic_oscillator` | Helical coiled spring anchored to support wall with attached inertial mass block. | Primary: `#94a3b8`<br>Secondary: `#38bdf8` | `compression: number`<br>`coils: number`<br>`label: string` |
| **`beaker`** | `glassware`, `flask`, `fluid_container` | Graduated laboratory glass beaker with etched tick marks, spout lip, and curved meniscus. | Primary: `#94a3b8`<br>Secondary: `#38bdf8` | `fillLevel: number` (0.0 to 1.0)<br>`liquidOpacity: number` |
| **`battery`** | `dc_source`, `cell`, `power_cell` | DC chemical cell with positive/negative cathode poles, polarity symbols, and charge bar. | Primary: `#334155`<br>Secondary: `#10b981` | `chargeLevel: number` (0.0 to 1.0) |
| **`telescope`** | `refractor`, `optics_tube` | Astronomical refractor telescope on three-point tripod mount with angled optical tube and eyepiece. | Primary: `#e2e8f0`<br>Secondary: `#0284c7` | `tiltAngle: number` (radians) |

---

## 3. General Asset Properties

Every asset primitive accepts standard spatial and styling parameters:

- **`scale`**: `number | [number, number]` — Uniform scale factor or non-uniform `[scaleX, scaleY]`.
- **`color`**: `string` — Primary body or frame color.
- **`secondaryColor`**: `string` — Accent color (wheels, bumpers, fins, fluid, or bob).
- **`flipX`**: `boolean` — Mirror horizontally across the vertical axis (e.g. car facing left vs. right).
- **`flipY`**: `boolean` — Mirror vertically.
- **`wireframe`**: `boolean` — Renders high-contrast technical line contours without solid color fills.
- **`opacity`**: `number` — Alpha transparency multiplier ($0.0$ to $1.0$).

---

## 4. Extensibility: Registering Custom Models

You can register custom models into the engine at runtime via `AssetLibrary.register()`:

```ts
import { AssetLibrary } from '@learnit/runtime';

AssetLibrary.register({
  name: 'quadcopter',
  aliases: ['drone', 'uav'],
  description: '4-rotor delivery drone with landing skids.',
  defaultBounds: { minX: -40, minY: -20, maxX: 40, maxY: 20 },
  defaultColor: '#38bdf8',
  defaultSecondaryColor: '#f59e0b',
  draw: (ctx, options) => {
    // Canvas 2D vector drawing code
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fillStyle = options.color;
    ctx.fill();
  }
});
```

Once registered, the model is immediately usable in any Scene IR JSON via `"asset": "quadcopter"`, in unit tests, and across all LMS courses!
