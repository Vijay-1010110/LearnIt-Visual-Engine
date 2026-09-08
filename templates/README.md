# LearnIt Course & Scene Authoring Templates

Welcome to the **LearnIt Visual Engine & LearnHub LMS Authoring Toolkit**. This directory provides ready-to-use blueprints and guidelines for instructional designers, educators, and AI agents creating interactive, visually intuitive STEM courses.

---

## 📁 Toolkit Contents

| File | Type | Purpose |
| :--- | :--- | :--- |
| [`templates/course_template.json`](./course_template.json) | **Course Blueprint** | Copy-pasteable course schema containing chapters, lessons, and steps. |
| [`templates/scene_template.json`](./scene_template.json) | **Scene IR Blueprint** | Copy-pasteable 2D virtual coordinate canvas with calibrated typography. |
| [`scenes/momentum_collision.json`](../scenes/momentum_collision.json) | **Working Example** | Complete physics simulation demonstrating elastic collision and momentum conservation. |
| [`scenes/asset_showcase.json`](../scenes/asset_showcase.json) | **Asset Showcase** | Interactive exhibition of all 10 built-in STEM models (`car`, `bicycle`, `cart`, `rocket`, `pendulum`, etc.). |
| [`docs/ASSET_LIBRARY.md`](../docs/ASSET_LIBRARY.md) | **Asset Docs** | Complete catalog of models, aliases, parameter ranges, and custom registration. |

---

## 🚀 Quickstart: Authoring a New Lesson in 5 Minutes

### Step 1: Copy the Scene Blueprint
1. Duplicate `templates/scene_template.json` to `scenes/my_new_topic.json`.
2. Keep the virtual coordinate dimensions set to **$800 \times 320$** (or $800 \times 360$):
   ```json
   "dimensions": { "width": 800, "height": 320 },
   "backgroundColor": "transparent"
   ```
3. Place your geometric elements (lines, shapes, curves) in the virtual space.
4. Add text labels in **dedicated entities** with `transform.position: [x, y]` (never at origin `[0, 0]`).

### Step 2: Calibrate Diagram Typography (The Viewer's Eye Rule)
Ensure labels are immediately comfortable to the learner's eye at default zoom:

| Hierarchy / Role | Virtual Font Size | Weight | Effective On-Screen Size | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| **Coordinate Ticks / Minor Marks** | `16px – 17px` | `700` | $\approx 12.5 - 13.5\text{px}$ | Axis numbers, distance indicators ($2f, f$) |
| **Geometric & Physical Elements** | `18px – 20px` | `700` | $\approx 14 - 16\text{px}$ | Key bodies, focal points ($F_1, F_2$), Object, Image |
| **Diagram Headers / Focal Titles** | `18px – 20px` | `700` | $\approx 14 - 16\text{px}$ | Prominent system titles, lens callouts |
| **Prohibited Upper Bound** | $> 22\text{px}$ | — | $> 17\text{px}$ | ⛔ **BANNED**: Overpowers geometric lines |

### Step 3: Copy the Lesson Blueprint
Open `templates/course_template.json` and follow the **Learner Philosophy Progression**:

```text
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│ 1. EXPLORE      │ ──► │ 2. PREDICT      │ ──► │ 3. VERIFY       │ ──► │ 4. INTUITION    │
│ Interactive toy │     │ Active question │     │ Instant tactile │     │ Conceptual "why"│
│ builds context  │     │ forces thought  │     │ feedback + XP   │     │ builds schema   │
└─────────────────┘     └─────────────────┘     └─────────────────┘     └─────────────────┘
```

1. **Step 1 (`stepType: "explore"`):**
   - Provide an exploratory mental model.
   - Use `chips: [ { "label": "...", "color": "...", "state": "..." } ]` to allow toggling physical states.
   - **Never** place quiz questions in Step 1.
2. **Step 2 (`stepType: "predict"`):**
   - Ask an active prediction question *before* formalizing formulas.
   - Choose the options layout:
     - **Short numbers / formulas / units:** Set `"isGrid2x2": true` (Pattern A).
     - **Full descriptive sentences:** Set `"isGrid2x2": false` (Pattern B: stacked list).
   - If the answer has units (e.g. $\frac{\text{m}}{\text{s}}$ or $\text{ml}$), add `"unit": "\\frac{\\text{m}}{\\text{s}}"`.
3. **Step 3 (`stepType: "predict"` or `"derive"`):**
   - Provide a direct-axis slider (`"hasTeardropSlider": true`) or parameter scrubber.
   - Verify conceptual invariance.
4. **Intuition (`checkpoint.explanation`):**
   - Always supply an `explanation` field explaining *why* the answer is physically or geometrically true.
   - This explanation is revealed by the learner clicking `[ 💡 View Intuition ]`.

---

## 🎨 Cosmic Obsidian Color Palette

```css
/* Object & Input Entities */
--color-object: #4ade80; /* Emerald Green */

/* Transformed / Conjugate Output Entities */
--color-image:  #f87171; /* Coral Rose */

/* Milestone Points & Foci */
--color-focal:  #fbbf24; /* Amber Gold */

/* Vectors & Optical Traces */
--color-trace:  #38bdf8; /* Electric Cyan */
--color-ray2:   #c084fc; /* Lavender Purple */

/* Coordinate Grid & Secondary Ticks */
--color-axis:   #475569; /* Muted Slate */
--color-tick:   #cbd5e1; /* Bright Silver */
```

---

## ⛔ Banned Anti-Patterns

1. **Separate Scrubber Boxes:** Never put a separate box labeled "Timeline Scrubber" below the canvas. Sliders must attach directly to the coordinate axis.
2. **Top Card Pseudo-Lines:** Never add bright horizontal lines or `.card-success-border` to the card stage.
3. **Unpositioned Text at Origin:** Text primitives render at $(0, 0)$ of their parent entity. Always create dedicated entities with `transform.position: [x, y]`.
4. **Microscopic or Oversized Text:** Never use $< 16\text{px}$ or $> 22\text{px}$ in $800 \times 320$ scene space.
5. **Passive Formulas First:** Never present formulas or answers before challenging the learner to predict.

---

## ✅ Quality Checklist

Before submitting a new course or lesson:
- [ ] Virtual scene dimensions standardized to $800 \times 320$ (or $800 \times 360$).
- [ ] All diagram text labels positioned in dedicated entities (`transform.position: [x, y]`).
- [ ] Diagram text sizes between $16\text{px}$ and $20\text{px}$ bold (Viewer's Eye Rule).
- [ ] Canvas `backgroundColor` is `'transparent'`.
- [ ] Physical apparatus pulled from the Asset Library (`"asset": "car"`, `"cart"`, `"rocket"`, etc.) instead of manually assembled.
- [ ] Step 1 explores without quiz questions; Step 2 asks an active prediction question.
- [ ] Short options formatted in 2x2 grid; sentence options stacked vertically.
- [ ] `npx vitest run` passes 100% green.
