# GEMINI.md — Antigravity Agent Guidelines for LearnIt Visual Engine

This file defines the project-specific rules and instructions for Antigravity coding agents working on `LearnItVisualEngine` and the `LearnHub LMS`.

---

## 1. Golden Rules for UI/UX & Course Design

1. **Adhere to the Learner Philosophy:**
   - Active prediction comes before explanation. Never present formulas or answers without first challenging the learner to predict or interact.
   - Ground abstract formulas in physical or geometric intuition (e.g. Rate of change $\to$ water filling a bottle; Calculus product rule $\to$ growing rectangles; Probability $\to$ Galton pegboards and optical beam splitters).
2. **Designography & Single-Screen Focus:**
   - Keep the learning stage card centered (`max-width: 680px`), styled with frosted glassmorphism on a cosmic obsidian backdrop (`#080c14`).
   - Visual simulations must mount 100% transparently directly inline with the text narrative. Never enclose them in separate card boxes, frames, or borders.
   - For short numbers/units, use a 2x2 grid (`.learnhub-2x2-grid`). For sentence-length answers, use a stacked 1-column list (`.learnhub-2x2-grid.single-col`).
3. **Sliders & Axis Interactivity:**
   - Sliders must be directly attached to the graph axis with invisible tracks.
   - Never show separate "Timeline Scrubber" widget boxes.
   - Use the precision teardrop pointer (`.axis-teardrop-pointer`) positioned directly beneath the axis tick, supporting direct mouse/touch dragging and keyboard arrow navigation.
4. **Original Identity ("Inspired, Not Copied"):**
   - Apply Brilliant's pedagogical principles, but never copy literal brand trademarks (no green streak diamonds, no verbatim 3 milestone dots, no proprietary assets). Use LearnHub's signature electric cyan, cosmic obsidian, and luminous segmented progress tracker.
5. **No Broken Lines or Rogue Top Bars:**
   - Never add bright pseudo-element horizontal lines to the top of cards (`.card-success-border` is banned).
   - Never display internal debug labels (such as "Interactive Physics Engine") in the learner UI.
6. **Diagram Typography & The "Viewer's Eye Rule":**
   - Text on diagrams must be comfortably readable to the viewer's eye at normal distance without squinting or zooming. It must never be microscopic specks, nor clunky/oversized ($> 22\text{px}$).
   - Standardize scene IR virtual coordinates to $800 \times 320\text{--}360$ (with canvas container height $\ge 260\text{px}$, scaling to $\approx 0.75\text{--}0.78\times$).
   - Calibrate virtual font sizes to achieve an effective on-screen size of $\approx 13\text{--}16\text{px}$:
     - `16–17px` bold for ticks/distances ($2f, f$) $\to \approx 12.5 - 13.5\text{px}$ on screen.
     - `18–20px` bold for primary labels ($F_1, F_2$, Object, Real Image, Convex Lens) $\to \approx 14 - 16\text{px}$ on screen.
   - Every label must be placed in a dedicated entity with `transform.position: [x, y]` offset $16\text{--}24\text{px}$ from geometric vertices. Never leave text at $(0, 0)$.
7. **Built-in STEM Asset Library:**
   - When building courses involving vehicles, machinery, dynamics carts, rockets, oscillators, or laboratory apparatus, always pull from the built-in Asset Library: `"asset": "car"`, `"bicycle"` (`"cycle"`), `"cart"` (`"toy"`), `"rocket"`, `"pendulum"`, `"pulley"`, `"spring_mass"` (`"spring"`), `"beaker"`, `"battery"`, or `"telescope"`.
   - Never assemble dozens of low-level lines/circles for standard physical apparatus.
   - Refer to [`docs/ASSET_LIBRARY.md`](file:///d:/Antigravity%20projects/LearnIt%20visual%20Engine/docs/ASSET_LIBRARY.md) and [`scenes/asset_showcase.json`](file:///d:/Antigravity%20projects/LearnIt%20visual%20Engine/scenes/asset_showcase.json).

---

## 2. Technical Code Invariants

- **`Vec2` Methods:** Always call `Vec2.set(x, y)` on vector primitive coordinates (`line.start.set()`, `line.end.set()`). Never assign raw arrays (`line.start = [x, y]`).
- **Entity Transforms:** Primitives using absolute scene coordinates must have entity `transform.position: [0, 0]`. Text primitives render at `(0, 0)`, so position text entities using `transform.position: [x, y]`.
- **Dedicated Text Entities:** Never embed text primitives in root `[0, 0]` entities unless intentionally at origin. Always position text labels using dedicated entities.
- **Authoring Blueprints:** When creating new courses or lessons, always use [`templates/course_template.json`](file:///d:/Antigravity%20projects/LearnIt%20visual%20Engine/templates/course_template.json) and [`templates/scene_template.json`](file:///d:/Antigravity%20projects/LearnIt%20visual%20Engine/templates/scene_template.json), following the guide in [`templates/README.md`](file:///d:/Antigravity%20projects/LearnIt%20visual%20Engine/templates/README.md).
- **Asset Library:** Use `AssetLibrary.get()`, `AssetLibrary.register()`, `scene.asset()`, or `{ "type": "asset", "model": "..." }`.
- **Testing & Verification:**
  - Run `npx vitest run` to ensure all 124 unit tests pass.
  - Run `npm run build` to verify library bundles and dist assets compile without errors.

Refer to [`AGENTS.md`](file:///d:/Antigravity%20projects/LearnIt%20visual%20Engine/AGENTS.md) and [`docs/COURSE_DESIGN_AND_UI_PHILOSOPHY.md`](file:///d:/Antigravity%20projects/LearnIt%20visual%20Engine/docs/COURSE_DESIGN_AND_UI_PHILOSOPHY.md) for full architectural specifications.
