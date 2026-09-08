# Course Designography & Pedagogical UI/UX Philosophy

> **Master Design System & Pedagogical Guidelines for LearnIt Visual Engine and LearnHub Courses**

This document details the visual designography, pedagogical principles, and interaction architecture used across LearnHub. It serves as the canonical design and engineering reference for authors, developers, and AI agents building interactive STEM courses.

---

## 1. The Learner Philosophy: Active Prediction Over Passive Explanation

Traditional educational content often relies on passive consumption: watching an 8-minute video or reading several paragraphs before answering a multiple-choice quiz. 

LearnHub is engineered around the **active prediction cycle** inspired by modern pedagogical platforms like Brilliant.org:

```text
┌─────────────────────────────────────────────────────────────────────────────┐
│                       THE ACTIVE PREDICTION CYCLE                           │
└─────────────────────────────────────────────────────────────────────────────┘

  1. EXPLORE (Context & Concrete Model)
     │ • Present a concrete, physical analogy (e.g. water bottle, Galton board)
     │ • Allow tactile manipulation (scrubbing time, isolating ray paths)
     ▼
  2. PREDICT (Active Cognitive Engagement)
     │ • Ask a direct question BEFORE giving the formula or answer
     │ • Force the learner to commit to a hypothesis
     ▼
  3. VERIFY (Immediate Tactile Feedback)
     │ • Highlight chosen answer in emerald green with checkmark badge
     │ • Award XP and update progress tracker
     ▼
  4. INTUITION (Deep Conceptual Schema)
     │ • Unlock conceptual derivation via "[ 💡 View Intuition ]"
     │ • Reinforce why the answer makes sense geometrically and intuitively
     ▼
  5. NEXT STEP (Bite-Sized Mastery)
       • Transition seamlessly to the next step without cognitive overload
```

### Dual-Representation Mental Models
Whenever introducing abstract mathematical concepts, pair them with dual physical representations:
- **Rate of Change:** Liquid volume filling a bottle over time $\leftrightarrow$ Slope $\frac{\Delta v}{\Delta t}$ on a coordinate plane.
- **Calculus Product Rule:** Expanding 2D rectangle with differential strips $u\cdot dv + v\cdot du$ and vanishing corner infinitesimal $du\cdot dv$.
- **Binomial / Normal Distribution:** Physical ball dropping through a Galton pegboard $\leftrightarrow$ Optical photon splitting through beam splitters with 50/50 probability.

---

## 2. Visual Designography & Aesthetic System

LearnHub uses an original visual identity designed for deep focus and high contrast: **Cosmic Obsidian & Frosted Glassmorphism**.

### Design Tokens & Color Palette

| Token | Value | Usage |
| :--- | :--- | :--- |
| **`--bg-canvas`** | `#080c14` with radial gradient `#0c1424` | Viewport backdrop |
| **`--bg-card`** | `rgba(15, 20, 32, 0.92)` | Main stage container (`backdrop-filter: blur(16px)`) |
| **`--border-card`** | `rgba(255, 255, 255, 0.08)` | Subtle card perimeter |
| **`--accent-cyan`** | `#38bdf8` | Interactive highlights, graphs, and live points |
| **`--accent-blue`** | `#2563eb` | Primary gradient buttons, pointer core |
| **`--accent-emerald`** | `#10b981` | Verification success, correct option border, XP reward |
| **`--text-primary`** | `#f8fafc` | Titles, narrative body, active values |
| **`--text-secondary`**| `#94a3b8` | Subtitles, guidance notes, unselected options |
| **`--text-dim`** | `#64748b` | Keyboard badges, axis labels, graduations |

### Focused Single-Column Card Architecture
- **Max Width:** `680px`, centered horizontally and vertically in the viewport.
- **Zero Scroll Goal:** The question, visual simulation, options, and actions fit inside a single view without vertical page scrolling.
- **Card Top Integrity:** Never add top pseudo-element stripes (`.card-success-border` is strictly banned). Verification glow must apply uniformly to the card border.

---

## 3. Inline Visuals & Direct-Axis Sliders

### A. Inline Visual Simulation (100% Transparent)
The visual engine mounts directly into the narrative container with `backgroundColor: "transparent"`. 
- **No Separate Card:** The canvas must not be wrapped in an inner card or box with its own background.
- **Aspect Ratio Scaling:** The scene virtual dimensions (typically $800 \times 380$) scale dynamically to fit the container width while preserving aspect ratio.

### B. Direct X-Axis Interactive Slider (The Invisible Track)
Traditional sliders place a bulky separate widget below the graph with redundant labels ("Timeline Scrubber", "0s, 2.5s, 5s..."). LearnHub attaches the slider **directly to the coordinate graph's horizontal axis**:

1. **The Graph Axis IS the Track:** The slider track is invisible. The physical coordinate axis serves as the track.
2. **Precision Teardrop Pointer Handle:**
   An SVG pointer positioned directly beneath the axis tick:
   ```svg
   <svg viewBox="0 0 28 34" width="28" height="34" class="teardrop-svg">
     <path d="M14 0 C15 4, 26 14, 26 21 A12 12 0 1 1 2 21 C2 14, 13 4, 14 0 Z" fill="#ffffff" />
     <circle cx="14" cy="21" r="5.5" fill="#2563eb" />
   </svg>
   ```
   - **Tip:** $(14, 0)$ points directly UP at the axis tick and dashed projection line.
   - **Shell:** Smooth white droplet body (`#ffffff`) with soft shadow.
   - **Core:** Vibrant blue circle (`#2563eb`).
3. **Multi-Input & Coordinate Mapping:**
   - **Direct Dragging:** Learners can touch or drag anywhere across the graph or axis. A pointer listener with `setPointerCapture` updates the value in real time.
   - **Accessible Input:** An invisible `<input type="range" min="0" max="10" step="0.1">` overlays the axis, allowing keyboard arrow keys (`←`, `→`) to scrub seamlessly.
   - **Responsive Projection:** Screen pixels are calculated via virtual matrix projection:
     $$\text{axisLeft} = \text{canvasRelLeft} + X_{\text{scene}} \times \text{fitScale} + \text{fitOffsetX}$$
     $$\text{pointerTop} = \text{canvasRelTop} + Y_{\text{scene}} \times \text{fitScale} + \text{fitOffsetY}$$

---

## 4. Option Grids & Verification Feedback

### A. Dynamic Options Layout

Depending on the length of the option content, apply the appropriate layout pattern:

```text
PATTERN A: 2x2 Tactile Grid (Short Numbers / Formulas / Units)
┌───────────────────────┬───────────────────────┐
│ [1]        20         │ [2]        30         │
├───────────────────────┼───────────────────────┤
│ [3]        40     [✓] │ [4]        50         │
└───────────────────────┴───────────────────────┘

PATTERN B: Stacked Vertical Cards (Sentence-Length Answers)
┌───────────────────────────────────────────────┐
│ The ball and the photon end up in the middle. │ [✓]
├───────────────────────────────────────────────┤
│ The ball and the photon end up on the left.   │
├───────────────────────────────────────────────┤
│ The ball and the photon end up on the right.  │
└───────────────────────────────────────────────┘
```

- **Short Numerical Answers:** 2 columns $\times$ 2 rows (`.learnhub-2x2-grid`).
- **Full Sentence Answers:** 1 column stacked cards (`.learnhub-2x2-grid.single-col`).
- **Keyboard Badges:** Small tactile badges `[1]`, `[2]`, `[3]`, `[4]` embedded inside the cards.

### B. Unit Answer Slot
When a question involves physical units (e.g. $\frac{\text{ml}}{\text{s}}$ or $\text{m}/\text{s}^2$):
- Display a centered preview box `[   ]` with the unit beside it.
- Selecting an option previews that number inside the box immediately before checking.

### C. Verification & Action Bar
- **Initial State:** Centered `Check Answer` pill button (disabled until an option is selected).
- **Verified State:**
  - Correct option lights up with emerald border (`#10b981`) and a green checkmark badge `✓` at top-right.
  - Action buttons transform into two side-by-side pills:
    - `[ 💡 View Intuition ]`: Secondary ghost pill revealing conceptual explanations.
    - `[ Next Step → ]`: Primary gradient pill advancing to the next step.
  - **No Button Text Wrapping:** Buttons must use `white-space: nowrap` and sufficient container spacing so that labels never wrap into two lines.

---

## 5. Diagram Typography & The "Viewer's Eye Rule"

### A. The Core Principle
Mathematical and physical diagrams depend on instant visual comprehension. If a learner cannot comfortably read labels, distance markers, or vector symbols without squinting or leaning in, the pedagogical loop breaks. Conversely, oversized or bulky text overpowers delicate ray lines, collides with geometry, and appears amateurish.

The **Viewer's Eye Rule** mandates:
1. **Comfortable Legibility at Standard Viewport:** Every diagram label must be immediately readable at normal reading distance without zooming.
2. **Proportional Refinement:** Font size, weight, and stroke contrast must harmonize with geometric line thicknesses (typically 1.5–3px).

### B. Virtual-to-Physical Scaling Calibration
In LearnItVisualEngine, scenes specify a virtual resolution (standardized at $800 \times 320\text{--}360$ virtual units, paired with a container height $\ge 260\text{px}$). In responsive LMS layouts, the stage card width is typically $560\text{--}640\text{px}$, resulting in an engine `fitScale` of $\approx 0.75\text{--}0.78\times$.

Author scenes using this calibrated typography scale to guarantee effective on-screen reading sizes of $\approx 13\text{--}16\text{px}$ (standard body reading size):

| Hierarchy / Role | Virtual Font Size | Weight | Effective On-Screen Size | Typical Usage |
| :--- | :--- | :--- | :--- | :--- |
| **Axis Ticks & Reference Distances** | `16px – 17px` | `700` | $\approx 12.5 - 13.5\text{px}$ | $t$, $v$, $2f$, $f$, grid increments |
| **Physical Entities & Conjugate Points** | `18px – 20px` | `700` | $\approx 14 - 16\text{px}$ | $F_1, F_2$, "Object ($d_o=2f$)", "Real Image" |
| **Interface / Lens Headers** | `18px – 20px` | `700` | $\approx 14 - 16\text{px}$ | "Convex Lens", "Optical Center", Scene titles |
| **Prohibited Upper Bound** | $> 22\text{px}$ | — | $> 17\text{px}$ | ⛔ **BANNED**: Overwhelms diagram geometry |

### C. Dedicated Text Entity Invariant (The (0,0) Ban)
Text primitives in LearnItVisualEngine render at $(0, 0)$ relative to the entity's coordinate system:
```json
// ⛔ WRONG: Places label at origin (0, 0), creating overlapping smears at top-left
{
  "id": "object_arrow",
  "transform": { "position": [0, 0] },
  "primitives": [
    { "type": "arrow", "start": [160, 190], "end": [160, 90] },
    { "type": "text", "text": "Object" } // Renders at (0, 0)!
  ]
}

// ✅ CORRECT: Dedicated positioned entity with intentional offset
{
  "id": "label_object",
  "transform": { "position": [160, 70] },
  "primitives": [
    {
      "type": "text",
      "text": "Object (dₒ = 2f)",
      "fontSize": 14,
      "fontWeight": "700",
      "color": "#4ade80",
      "align": "center",
      "baseline": "bottom"
    }
  ]
}
```

### D. Dark Theme Contrast & Color Semantics
On the Cosmic Obsidian backdrop (`#080c14` / `#0f1420`):
- **Object / Input State:** Emerald green (`#4ade80`, `#22c55e`)
- **Image / Output State:** Rose coral (`#f87171`, `#fb7185`)
- **Milestone Points / Foci:** Amber gold (`#fbbf24`, `#f59e0b`)
- **Refracted Rays / Traces:** Electric cyan (`#38bdf8`), Vivid red (`#ef4444`), Purple (`#a855f7`)
- **Reference Labels:** High-contrast muted silver (`#94a3b8`, `#cbd5e1`). Never use dark grays ($< \#64748b$) that disappear on dark backgrounds.

---

## 6. Technical Rules & Anti-Patterns (Banned Practices)

### ⛔ Strictly Prohibited Anti-Patterns

1. **BANNED: Separate Scrubber Boxes**
   - *Never* place a separate card container labeled "Timeline Scrubber" or "Slider Controls" below the canvas. Sliders must attach directly to coordinate axes.
2. **BANNED: Top Card Pseudo-Element Lines**
   - *Never* add `.card-success-border` or bright horizontal lines to the top edge of cards. Verification glow applies uniformly to the card border.
3. **BANNED: Visible Telemetry / Debug Labels**
   - *Never* render labels like "✦ Interactive Physics Engine" in learner-facing views. Telemetry belongs exclusively in the Dev Inspector Drawer (`🛠 Dev`).
4. **BANNED: Raw Array Overwrite of `Vec2` Coordinates**
   - *Never* assign `vLine.start = [x, y]`. In `Line` primitives, `start` and `end` are `Vec2` instances. Always call `vLine.start.set(x, y)`.
5. **BANNED: Combining Entity Transforms with Absolute Coordinates**
   - If an entity's primitives use absolute coordinates (e.g. $[240, 310]$), the entity's `transform.position` MUST be $[0, 0]$. Applying non-zero translations causes double-offsetting and broken axes.
6. **BANNED: Microscopic or Clumsy/Oversized Diagram Text**
   - *Never* leave text primitives unpositioned in root entities at $[0, 0]$, creating overlapping smears.
   - *Never* use microscopic fonts ($< 16\text{px}$ in $800 \times 320$ virtual space).
   - *Never* use oversized fonts ($> 22\text{px}$) that clutter geometric rays and overwhelm line weights.

---

## 7. Course & Step Authoring Checklist

When authoring a new lesson or step in `courses_data.json`:

- [ ] **Step 1 (Explore):** Provides a concrete, interactive physical model without quizzing.
- [ ] **Step 2 (Predict):** Asks an active hypothesis question before presenting formal math.
- [ ] **Step 3 (Deduce / Scrub):** Enables direct tactile manipulation (e.g. direct-axis slider).
- [ ] **Visual Transparency:** Scene `backgroundColor` is `'transparent'`.
- [ ] **Diagram Legibility:** Text adheres to the Viewer's Eye Rule ($16\text{--}20\text{px}$ virtual, $13\text{--}16\text{px}$ effective), with no microscopic specks or clumsy oversized fonts.
- [ ] **Positioned Text Entities:** Every diagram label has its own dedicated entity (`transform.position: [x, y]`), never overlapping at $(0, 0)$.
- [ ] **Math Typography:** All equations wrapped in KaTeX `$$...$$` or `$...$`.
- [ ] **Option Layout:** 2x2 grid for short numbers; single-column stacked for text sentences.
- [ ] **Intuition Derivation:** Clear explanation provided for the `[ 💡 View Intuition ]` button.
- [ ] **Automated Tests:** All 103 unit tests pass (`npx vitest run`).

