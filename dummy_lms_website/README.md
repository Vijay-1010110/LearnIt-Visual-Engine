# LearnHub LMS - 3rd-Party Integration Demonstration Platform

This directory contains a complete, decoupled educational LMS platform demonstrating how any external web developer can integrate the **LearnIt Visual Engine** into their own website or course platform.

---

## 🌟 Architecture & Decoupling Overview

```
                        3rd-Party LMS Website (Host)
┌────────────────────────────────────────────────────────────────────────┐
│  Top Navigation (Progress Bar, XP Counter, Reset Button)              │
├───────────────────┬─────────────────────────────────┬──────────────────┤
│ Chapter Accordion │ Slide Viewer Stage              │ Real-Time LMS    │
│ & Lessons Nav     │ - Theory (Markdown + KaTeX)     │ Telemetry Stream │
│                   │ - Interactive Visual Simulation │ - [LMS] Events   │
│ - Chapter 1 (2 L) │ - Interactive Quiz Checkpoint   │ - [ENGINE] Events│
│ - Chapter 2 (1 L) │ - Embedded Multi-Step Course    │ - [CHECKPOINT]   │
│ - Chapter 3 (1 L) │ Previous / Next Navigation Dots │ Student Stats    │
└───────────────────┴─────────────────────────────────┴──────────────────┘
                                     │
           Embedded via Standard UMD / ESM / WebComponents
                                     ▼
                     ┌──────────────────────────────┐
                     │ LearnIt Visual Engine Bundle │
                     │  (/dist/learnit.umd.cjs)     │
                     └──────────────────────────────┘
```

### Key Principles Demonstrated:
1. **Completely Standalone**: This dummy LMS runs in its own directory (`dummy_lms_website/`) without modifying the internal engine architecture.
2. **Decoupled Engine Consumption**: Consumes the compiled `dist/learnit.umd.cjs` bundle or ESM `LearnIt` SDK just like an external website hosted on another domain or CDN would.
3. **Structured Pedagogical Hierarchy**:
   - **Course**: Title, Instructor, Description, Curriculum.
   - **Chapters**: Thematic modules (Optics, Oscillations, Calculus).
   - **Lessons**: Bite-sized topic units (10–15 min each).
   - **Slides**:
     - `text`: Structured theory with LaTeX formulas ($$...$$ and $...$).
     - `visual`: Interactive simulation mounted via `<learnit-visual>` or `LearnIt.embed()`.
     - `checkpoint`: Active-learning quiz challenge with instant verification, XP rewards, and feedback.
     - `course_embed`: Full interactive multi-step course runner (`LearnIt.createCourse()`).
4. **Bi-Directional Telemetry**: Demonstrates how an LMS host can listen to student progress events, score updates, and simulation state changes.
5. **State Persistence**: Student progress, completed slides, checkpoint answers, and XP persist across browser reloads using `localStorage`.

---

## 🚀 Live Testing & URLs

When the Vite dev server is running (`npm run dev`):
- **Dummy LMS Website**: [http://localhost:3000/dummy_lms_website/index.html](http://localhost:3000/dummy_lms_website/index.html)
- **Engine Test Harness & Examples Hub**: [http://localhost:3000/examples/index.html](http://localhost:3000/examples/index.html)

---

## 📂 File Structure

| File | Purpose |
|---|---|
| `index.html` | The LMS HTML shell featuring curriculum sidebar, slide stage, and telemetry console |
| `styles.css` | Modern, responsive dark-themed styling simulating Coursera / Brilliant / edX |
| `app.js` | Course loader, chapter/lesson switcher, slide renderer, checkpoint validator, and telemetry logger |
| `courses_data.json` | Declarative JSON course curriculum (3 chapters, 4 lessons, 10 slides) |
| `README.md` | This integration guide |

---

## 🛠️ How an External Developer Adapts This

To adapt this pattern for your own website or LMS:

1. **Include LearnIt in your HTML `<head>`**:
   ```html
   <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css" />
   <script src="https://your-cdn.com/learnit.umd.cjs"></script>
   ```

2. **Mount a visual simulation anywhere**:
   ```html
   <!-- Method A: Zero-JS Web Component -->
   <learnit-visual src="/scenes/optics_lens.json" controls style="height: 400px; width: 100%;"></learnit-visual>

   <!-- Method B: 1-Line JavaScript API -->
   <script>
     const visual = await window.LearnIt.embed('#my-container', {
       scene: '/scenes/optics_lens.json',
       controls: true
     });
   </script>
   ```

3. **Embed an entire course player**:
   ```javascript
   const course = window.LearnIt.createCourse('#course-container', '/scenes/sample_course.json', {
     layout: 'split',
     onStepChange: (index, step) => {
       console.log('Progressed to step:', step.title);
     },
     onCheckpointComplete: (stepId, passed) => {
       myLmsApi.recordScore(stepId, passed ? 100 : 0);
     }
   });
   ```

---

## 🎨 Pedagogical Designography & UI/UX Standards

LearnHub implements an active-learning interface inspired by Brilliant.org's pedagogical principles. All developers and AI agents working on courses must follow our canonical rulebooks:

- **[AGENTS.md](../AGENTS.md)**: Universal AI agent rulebook for course architecture, single-screen focus, tactile 2x2 grids, and direct x-axis teardrop sliders.
- **[GEMINI.md](../GEMINI.md)**: Antigravity-specific golden rules for UI/UX integrity.
- **[docs/COURSE_DESIGN_AND_UI_PHILOSOPHY.md](../docs/COURSE_DESIGN_AND_UI_PHILOSOPHY.md)**: Master design system specification detailing color tokens, active prediction cycles, dual-representation models, and anti-patterns.

