# AGENTS.md — LearnIt Visual Engine & Interactive Course Rulebook

> **MANDATORY READING FOR ALL AI AGENTS & CONTRIBUTORS**  
> This rulebook establishes the architectural, pedagogical, and UI/UX design standards for `LearnItVisualEngine` and `LearnHub LMS`. Any AI agent creating or modifying courses, interactive simulations, or LMS interfaces MUST strictly adhere to the guidelines below to preserve interface integrity, learner focus, and visual quality.

---

## 1. Core Pedagogical Philosophy ("The Learner Philosophy")

Inspired by world-class active-learning platforms like Brilliant.org, education is **not** passive reading or watching a video. It is **active prediction and guided deduction**:

```text
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│ 1. EXPLORE      │ ──► │ 2. PREDICT      │ ──► │ 3. VERIFY       │ ──► │ 4. INTUITION    │
│ Interactive toy │     │ Active question │     │ Instant tactile │     │ Conceptual "why"│
│ builds context  │     │ forces thought  │     │ feedback + XP   │     │ builds schema   │
└─────────────────┘     └─────────────────┘     └─────────────────┘     └─────────────────┘
```

1. **Active Prediction Over Passive Explanation:**
   - Never show the answer or formula before the learner has attempted to predict it.
   - Always ask an intuitive question *before* formalizing equations.
2. **First-Principles Progression:**
   - Every complex topic must be broken down into bite-sized, single-concept steps.
   - Each step must fit entirely on a single screen without vertical scrolling whenever possible.
3. **Seamless Visual-Text Connection:**
   - Visual simulations must **never** feel like detached widgets or separate card boxes.
   - The visual mounts directly inline with the question narrative with a 100% transparent background, harmonizing with the course backdrop.
4. **Inspired, Never Copied:**
   - Adopt the *pedagogical principles* of Brilliant (single-column cards, tactile interaction, immediate validation), but maintain LearnHub’s own distinctive, premium identity:
     - **Cosmic Obsidian theme** (`#080c14` with subtle radial sapphire glow).
     - **Electric cyan & royal blue accents** (`#38bdf8`, `#2563eb`).
     - **Segmented luminous progress tracking**.
     - **Do NOT copy literal trademarked brand assets** (e.g. green streak diamond, literal 3 milestone dots, or verbatim trademarked labels).

---

## 2. UI/UX Designography & Component Standards

### A. Stage Card Architecture
- **Max Width:** Centered container with `max-width: 680px`.
- **Card Background:** Frosted glassmorphism (`rgba(15, 20, 32, 0.92)` with `backdrop-filter: blur(16px)`).
- **Border:** Subtle translucent border (`rgba(255, 255, 255, 0.08)`).
- **No Rogue Lines:** Never add separate pseudo-element top lines or horizontal stripes to the card stage. Verification glow must apply uniformly to the card border (`border-color: rgba(16, 185, 129, 0.45)` with soft ambient box-shadow).

### B. Inline Visual Simulation (100% Transparent)
- Canvas backgrounds must always be `'transparent'`.
- No inner borders, separate card containers, or debug headers around the visual canvas.
- Dimensions: Virtual coordinate space typically $800 \times 380$ (or $1280 \times 720$), scaled responsively via DPR-aware aspect ratio fitting (`fitScale`, `fitOffsetX`, `fitOffsetY`).
- **Coordinate Graph Cleanliness:**
  - Coordinate axes ($t, v$) must have clean arrowheads and tick marks aligned with label numbers.
  - Coordinate math must match function slopes exactly so data points never detach from curves.

### C. Direct-Axis Interactive Sliders (The Invisible Track)
- **NO Separate Scrubber Boxes:** Never put a separate card box labeled "Timeline Scrubber" or "Slider Controls" beneath the visual.
- **The Axis IS the Track:** The horizontal coordinate axis itself acts as the slider track. The track is invisible.
- **Precision Teardrop Pointer Handle:**
  - Placed directly beneath the horizontal axis tick:
    ```svg
    <svg viewBox="0 0 28 34" width="28" height="34" class="teardrop-svg">
      <path d="M14 0 C15 4, 26 14, 26 21 A12 12 0 1 1 2 21 C2 14, 13 4, 14 0 Z" fill="#ffffff" />
      <circle cx="14" cy="21" r="5.5" fill="#2563eb" />
    </svg>
    ```
  - **Tip:** Points vertically UP directly at the axis tick and vertical dashed projection guide.
  - **Shell:** Smooth white droplet body (`#ffffff`) with soft shadow.
  - **Core:** Vibrant blue circle (`#2563eb`).
- **Interaction:**
  - Direct canvas pointer listeners (`pointerdown`, `pointermove`, `pointerup` with pointer capture) allow learners to click or drag anywhere along the axis.
  - Backed by an invisible `<input type="range">` overlaid on the axis for full touch and keyboard accessibility (`←`, `→` arrow keys).

### D. Option Cards Grid Architecture
Choose the options layout according to the content length:

| Option Content Type | Layout Pattern | Example |
| :--- | :--- | :--- |
| **Short Numbers / Formulas / Units** | **2x2 Tactile Grid** (`grid-template-columns: repeat(2, 1fr)`) | `[ 20 ]` `[ 30 ]`<br>`[ 40 ]` `[ 50 ]` |
| **Full Sentences / Descriptive Text** | **Stacked Vertical List** (`grid-template-columns: 1fr`) | `[ The ball will end up in the middle. ]`<br>`[ The ball will end up on the left. ]` |

- **Keyboard Badges:** Include keyboard shortcut indicators (`[1]`, `[2]`, `[3]`, `[4]`) on option cards.
- **Fill-in-the-Blank Answer Slot:** When questions have units (e.g. $\frac{\text{ml}}{\text{s}}$), display a centered answer preview box `[   ]` that dynamically updates when an option is selected.
- **Verified Correct State:**
  - Selected correct option lights up with **emerald green border (`#10b981`)** and a **square green checkmark badge (`✓`)** at the top right corner.
  - Incorrect options shake briefly with red feedback (`#ef4444`).

### E. Action Bar & Intuition Controls
- Footer buttons must be **centered** with ample spacing:
  - **Before Check:** A prominent pill button: `Check Answer` (disabled until an option is selected).
  - **After Verification:** Switches cleanly to two side-by-side pills:
    - `[ 💡 View Intuition ]`: Secondary ghost pill (`rgba(255, 255, 255, 0.08)`). Smoothly reveals the conceptual derivation.
    - `[ Next Step → ]`: Primary gradient pill (`#0284c7` to `#2563eb`). Advances to the next concept.
  - Buttons must use `white-space: nowrap` so button labels never awkwardly wrap onto multiple lines.

### F. Diagram Typography & The "Viewer's Eye Rule" (Comfortable Legibility)
- **The Core Rule:** Diagram annotations, labels, coordinate ticks, and math symbols must be immediately comfortable to the learner's eye at default screen scaling without squinting or straining. They must never be microscopic specks, nor oversized and clumsy.
- **Virtual Space Calibration ($800 \times 320$ Standard, $\ge 260\text{px}$ Container Height):**
  - Always design canvas scene IRs against a standardized coordinate resolution (typically $800 \times 320$ or $800 \times 360$).
  - In responsive LMS containers (width $\approx 540\text{--}640\text{px}$, height $\ge 260\text{px}$), the responsive canvas scales virtual space by $\approx 0.75\text{--}0.78\times$.
  - **Calibrated Font Sizes (Effective Reading Size $\approx 13\text{--}16\text{px}$):**
    | Label Type | Virtual Font Size | Weight | Effective On-Screen Size | Purpose |
    | :--- | :--- | :--- | :--- | :--- |
    | **Coordinate Ticks / Minor Marks** | `16px – 17px` | `700` | $\approx 12.5 - 13.5\text{px}$ | Axis numbers, distance indicators ($2f, f$) |
    | **Geometric & Physical Elements** | `18px – 20px` | `700` | $\approx 14 - 16\text{px}$ | Focal points ($F_1, F_2$), Object, Real Image |
    | **Diagram Headers / Focal Titles** | `18px – 20px` | `700` | $\approx 14 - 16\text{px}$ | Prominent interface names, convex lens callouts |
  - **No Clumsy Oversizing:** Keep virtual fonts $\le 20\text{px}$ (never $> 22\text{px}$) so labels never overpower geometric ray weights or clip container boundaries.
- **Dedicated Text Entities (The (0,0) Ban):**
  - In LearnItVisualEngine, text primitives render at $(0, 0)$ relative to their parent entity transform.
  - **NEVER** embed text primitives inside root entities with `transform.position: [0, 0]` unless the text is intentionally pinned at the top-left origin.
  - Always position labels using a dedicated entity with `transform.position: [x, y]`, offset by $16\text{--}24\text{px}$ from the physical feature (arrowhead, tick, focus dot).
  - Use `baseline` (`"top"`, `"bottom"`, `"middle"`) and `align` (`"center"`, `"left"`, `"right"`) to ensure text never collides with or obscures geometric rays or vectors.
- **High-Contrast Dark Theme Palette:**
  - Active objects / positive elements: `#4ade80` (emerald)
  - Transformed images / conjugate elements: `#f87171` (coral rose)
  - Foci / Key milestones: `#fbbf24` / `#f59e0b` (amber gold)
  - Refracted rays: `#38bdf8` (electric cyan), `#ef4444` (bright red), `#a855f7` (violet)
  - Axis labels & distances: `#94a3b8` / `#cbd5e1` (bright silver slate). Never use low-contrast dark grays ($< \#64748b$).

---

## 3. Technical & Architectural Invariants

1. **Preserve Vector Instance Types (`Vec2`):**
   - In `Line` primitives, `line.start` and `line.end` are `Vec2` instances.
   - Always update coordinates using `line.start.set(x, y)` and `line.end.set(x, y)`. Never overwrite them with plain Arrays (`[x, y]`), which corrupts `x` and `y` property access.
2. **Entity Transforms vs Primitive Coordinates:**
   - If an entity uses absolute scene coordinates in its primitives, its `transform.position` MUST be `[0, 0]`.
   - Never apply non-zero entity transform translations to entities whose primitives already have absolute scene coordinates (this causes double-offsetting and broken axes).
   - Text primitives render at `(0, 0)` of their entity transform, so position text entities by setting `transform.position: [x, y]`.
3. **No Unused Telemetry / Debug Elements:**
   - Never render debug text (such as "✦ Interactive Physics Engine") in learner-facing views.
   - All internal telemetry goes to the Inspector Drawer (`🛠 Dev`).
4. **All 124 Unit Tests Must Remain Passing:**
   - Always run `npx vitest run` before completing any changes.
   - Always verify the production bundles build cleanly with `npm run build`.
5. **Diagram Text Legibility & Dedicated Entities:**
   - Never place text primitives inside entities with `transform.position: [0, 0]` unless intentionally at $(0, 0)$.
   - Every label must be its own dedicated entity with `transform.position: [x, y]`.
   - Standardize virtual scene coordinates to $800 \times 320\text{--}360$ (canvas container height $\ge 260\text{px}$).
   - Font sizes must be calibrated between $16\text{px}$ and $20\text{px}$ bold (effective on-screen $13\text{--}16\text{px}$): comfortably legible at normal reading distance without squinting, yet never oversized or clunky ($> 22\text{px}$).
6. **Use Built-in STEM Asset Library:**
   - Never stitch dozens of low-level circles, lines, or polygons to build common STEM objects.
   - Use the high-fidelity built-in Asset Library: `"asset": "car"`, `"bicycle"`, `"cart"`, `"rocket"`, `"pendulum"`, `"pulley"`, `"spring_mass"`, `"beaker"`, `"battery"`, or `"telescope"`.
   - Models scale smoothly, compute their own physical bounds, and support high-contrast theme styling and custom options.
7. **Mandatory Engine-Only Visual Invariant (Zero External Canvas Bypasses):**
   - **ALL visuals MUST be engine-dependent scenes** (`.json` IR loaded and rendered via `LearnItVisualEngine` / `window.LearnIt.embed(...)`).
   - **NEVER** create bespoke, hardcoded React `<canvas>` components or external stages to bypass the engine.
   - **Why this is critical for AI Integration**: Future LMS capabilities (e.g., AI Tutor inspection, automated curriculum generation, real-time AI visual reasoning, and Creator Studio editing) depend on querying and modifying the structured scene graph (`entities`, `primitives`, `states`, `transforms`). External React components are black boxes to AI agents and the studio runtime.
   - If the engine lacks a feature or renderer capability, **implement that feature directly in `packages/learnit-engine`**, never hack around it with ad-hoc React stages.
8. **Brilliant-Style Clean Visual Strategy (Anti-Crowding & Single Cognitive Focus):**
   - **One Core Concept at a Glance**: A visual simulation must convey ONE primary intuitive mental model. Do not overload a single stage with flight-simulator telemetry, multi-column metric decks, or sprawling diagnostic tables.
   - **Eliminate Diagram Overcrowding**:
     - Never clutter the coordinate plane with multiple overlapping callout pills or intersecting dashed pointer lines.
     - Maintain generous whitespace and visual breathing room.
     - **Mathematical Formulas Belong in Narrative**: Never draw long algebraic expressions as plain raster text inside canvas boxes (e.g., `lim (x^2 - 1)/(x - 1) = 2.000` in a canvas rectangle). Mathematical equations MUST be typeset in the lesson narrative using real KaTeX LaTeX ($$\lim_{x \to 1} \frac{x^2 - 1}{x - 1} = 2$$).
     - Keep canvas annotations minimal: single-point labels (e.g., `Hole at (1, 2)`), coordinate ticks, and clean directional approach arrows with ample clearance from curves and points.
     - If the learner needs numerical breakdowns or step telemetry, keep it in the pedagogical narrative or post-answer intuition panel—NEVER plastered over the visual canvas.

---

## 4. Checklist for Creating New Chapters & Steps

- [ ] Does Step 1 provide an intuitive, exploratory mental model?
- [ ] Does Step 2 ask an active prediction question *before* giving the answer?
- [ ] Is the visual mounted inline with `backgroundColor: "transparent"`?
- [ ] Are common STEM models pulled from the Asset Library (`"asset": "car"`, etc.)?
- [ ] Is diagram text comfortable to the viewer's eye (16–20px virtual, 13–16px effective on screen) and never microscopic or clumsy?
- [ ] Are all diagram text labels placed in dedicated positioned entities (never overlapping at (0,0))?
- [ ] Are short numerical options arranged in a 2x2 grid, and sentence options stacked vertically?
- [ ] Are interactive sliders attached directly to coordinate axes with teardrop pointers rather than separate widget boxes?
- [ ] Does verifying the answer reveal the `[ 💡 View Intuition ]` button and `[ Next Step → ]`?
- [ ] Was the content created following `templates/course_template.json` and `templates/scene_template.json`?
- [ ] Do all unit tests pass green (`npx vitest run`)?

---

## 5. Authoring Templates & Working Blueprints

When authoring new courses, chapters, or lessons, **always** use the standardized blueprints in `templates/`:

1. **Course & Lesson Blueprint:** [`templates/course_template.json`](file:///d:/Antigravity%20projects/LearnIt%20visual%20Engine/templates/course_template.json)  
   Turnkey JSON schema for courses, chapters, and 3-step lessons (`explore` $\to$ `predict` $\to$ `deduce/scrub`).
2. **Scene IR Blueprint:** [`templates/scene_template.json`](file:///d:/Antigravity%20projects/LearnIt%20visual%20Engine/templates/scene_template.json)  
   Standard $800 \times 320$ virtual canvas, transparent background, and dedicated positioned text entities.
3. **Working Physics Example:** [`scenes/momentum_collision.json`](file:///d:/Antigravity%20projects/LearnIt%20visual%20Engine/scenes/momentum_collision.json)  
   Fully operational elastic collision reference scene with pucks, velocity vectors, and center of mass.
4. **STEM Asset Library Catalog:** [`docs/ASSET_LIBRARY.md`](file:///d:/Antigravity%20projects/LearnIt%20visual%20Engine/docs/ASSET_LIBRARY.md) & [`scenes/asset_showcase.json`](file:///d:/Antigravity%20projects/LearnIt%20visual%20Engine/scenes/asset_showcase.json)  
   Complete catalog of 10 built-in vector models (`car`, `bicycle`, `cart`, `rocket`, `pendulum`, `pulley`, `spring_mass`, `beaker`, `battery`, `telescope`) with parameter guides.
5. **Authoring Guide & Typography Cheat Sheet:** [`templates/README.md`](file:///d:/Antigravity%20projects/LearnIt%20visual%20Engine/templates/README.md)  
   Complete guide covering typography calibration, options layout matrix, and anti-patterns.

