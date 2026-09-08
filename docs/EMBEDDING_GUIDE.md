# LearnIt Visual Engine — Web Developer & Course Integration Guide

`LearnItVisualEngine` is a standalone, embeddable interactive math, physics, and science visual engine. It is designed to be integrated into any third-party website, course platform, blog, or documentation site with minimal effort.

As a web developer or educator, **you create the curriculum, lesson explanations, and visual configurations**; the engine handles rendering, mathematical typography (KaTeX), interactive physics, timelines, and touch/mouse responsiveness.

---

## 🚀 3 Ways to Integrate

### Method 1: Drop-In HTML Custom Web Components (Zero JS)

Works in any HTML page, CMS (WordPress, Webflow, Shopify), or frontend framework (React, Vue, Svelte, Angular).

1. Add the engine script in your `<head>`:
```html
<script src="https://cdn.yourdomain.com/learnit.umd.cjs"></script>
```

2. Drop the custom tags anywhere in your HTML:
```html
<!-- Interactive Visual with State Switcher Controls -->
<learnit-visual scene="/scenes/growing_rectangle.json" controls style="height: 400px;"></learnit-visual>

<!-- Multi-Step Interactive Course Player -->
<learnit-course src="/courses/calculus_product_rule.json" layout="split"></learnit-course>
```

---

### Method 2: JavaScript / TypeScript SDK (`LearnIt.embed`)

For programmatic control over scenes, transitions, and state changes:

```html
<div id="my-visual" style="width: 100%; height: 500px;"></div>

<script type="module">
  import { LearnIt } from 'learnit-visual-engine';
  // Or in UMD: const { LearnIt } = window;

  const visual = await LearnIt.embed('#my-visual', {
    scene: '/scenes/spring_oscillator.json',
    controls: true,
    renderer: 'canvas2d', // or 'webgl'
    onReady: (inst) => {
      console.log('Simulation ready!', inst);
    }
  });

  // Switch scene states dynamically:
  visual.applyState('damped');
</script>
```

---

### Method 3: Interactive Course Player (`LearnIt.createCourse`)

Mounts a complete educational lesson player into any container with step navigation, lesson text, LaTeX formulas, interactive sliders, challenge checkpoints, and LMS completion hooks.

```javascript
const course = LearnIt.createCourse('#course-container', '/scenes/sample_course.json', {
  layout: 'split', // 'split' | 'stacked' | 'overlay'
  onStepChange: (index, step) => {
    // Send progress telemetry to your backend / LMS (SCORM, xAPI, Canvas, Moodle)
    fetch('/api/user/progress', {
      method: 'POST',
      body: JSON.stringify({ stepIndex: index, stepId: step.id })
    });
  },
  onCheckpointComplete: (stepId, success) => {
    console.log(`Student completed quiz checkpoint on ${stepId}:`, success);
  },
  onCourseComplete: () => {
    alert('Congratulations on completing the course!');
  }
});
```

---

## ⚛️ Framework Integration Recipes

### React / Next.js Component

```tsx
import React, { useEffect, useRef } from 'react';
import { LearnIt, CourseRunner } from 'learnit-visual-engine';

interface CourseProps {
  courseUrl: string;
  onComplete?: () => void;
}

export const InteractiveCourse: React.FC<CourseProps> = ({ courseUrl, onComplete }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const runnerRef = useRef<CourseRunner | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    runnerRef.current = LearnIt.createCourse(containerRef.current, courseUrl, {
      layout: 'split',
      onCourseComplete: onComplete
    });

    return () => {
      runnerRef.current?.dispose();
    };
  }, [courseUrl]);

  return <div ref={containerRef} style={{ width: '100%', height: '600px' }} />;
};
```

---

### Vue 3 Component

```vue
<template>
  <div ref="mountRef" style="width: 100%; height: 550px;" />
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { LearnIt } from 'learnit-visual-engine';

const props = defineProps({
  sceneUrl: String
});

const mountRef = ref(null);
let instance = null;

onMounted(async () => {
  if (mountRef.value) {
    instance = await LearnIt.embed(mountRef.value, {
      scene: props.sceneUrl,
      controls: true
    });
  }
});

onUnmounted(() => {
  instance?.dispose();
});
</script>
```

---

## 📝 Course Authoring Specification (`CourseIR`)

Course authors define interactive lessons using clean declarative JSON.

```json
{
  "id": "intro_to_vectors",
  "title": "Interactive Vectors & Coordinate Geometry",
  "author": "Department of Mathematics",
  "version": "1.0",
  "theme": {
    "accentColor": "#38bdf8",
    "background": "#080c14"
  },
  "defaultScene": "/scenes/vector_math.json",
  "steps": [
    {
      "id": "step_1",
      "title": "1. Vector Components",
      "content": "A 2D vector $\\vec{v}$ consists of horizontal and vertical components:\n\n$$\\vec{v} = \\begin{pmatrix} x \\\\ y \\end{pmatrix}$$\n\nIts Euclidean norm (magnitude) is $|\vec{v}| = \\sqrt{x^2 + y^2}$.",
      "initialState": "base_state",
      "controls": [
        {
          "id": "slider_x",
          "type": "slider",
          "label": "Vector X",
          "min": -5,
          "max": 5,
          "step": 1,
          "value": 3
        }
      ],
      "checkpoint": {
        "prompt": "Set Vector X to 4 to complete the challenge.",
        "validate": "values.slider_x === 4",
        "hint": "Drag the slider to 4.",
        "successMessage": "Correct! You unlocked the next step."
      }
    }
  ]
}
```

---

## 🏛️ Live Reference Implementation: Standalone Dummy LMS

To explore a complete, production-grade integration in action, check out the **Dummy LMS Platform** in the `/dummy_lms_website/` folder:
- **Live URL**: [http://localhost:3000/dummy_lms_website/index.html](http://localhost:3000/dummy_lms_website/index.html)
- **Features Demonstrated**:
  - Full Course Hierarchy: **Course** → **Chapters** → **Lessons** → **Slides**.
  - All 4 Slide Types: Markdown/LaTeX theory cards, `<learnit-visual>` simulation mounts, interactive quiz checkpoints, and full multi-step course embeds.
  - Live LMS Telemetry Feed: Real-time event logging between the host LMS and LearnIt engine.
  - Student Progress Tracking: XP rewards and automatic `localStorage` persistence.

