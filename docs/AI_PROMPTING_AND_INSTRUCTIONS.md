# LearnIt Visual Engine — AI Prompting, System Prompts & Instruction Guide

> **A comprehensive guide to prompt engineering, system prompts, function calling protocols, and multi-provider AI integration for interactive visual math and physics education.**

---

## 📑 Table of Contents

1. [Zero-Vision Symbolic State IR Architecture](#1-zero-vision-symbolic-state-ir-architecture)
2. [Prompt Engineering Principles for Visual Tutoring](#2-prompt-engineering-principles-for-visual-tutoring)
   - [Principle 1: Brevity & Concise Answers](#principle-1-brevity--concise-answers)
   - [Principle 2: The 3-Tier Context Filter](#principle-2-the-3-tier-context-filter)
   - [Principle 3: Complete Abstraction & Guardrails](#principle-3-complete-abstraction--guardrails)
   - [Principle 4: Vector KaTeX Math Typography](#principle-4-vector-katex-math-typography)
3. [Production System Prompts](#3-production-system-prompts)
   - [System Prompt 1: Interactive AI Math & Physics Co-Pilot](#system-prompt-1-interactive-ai-math--physics-co-pilot)
   - [System Prompt 2: Declarative Scene Generator (SceneIR)](#system-prompt-2-declarative-scene-generator-sceneir)
   - [System Prompt 3: Interactive Course Generator (CourseIR)](#system-prompt-3-interactive-course-generator-courseir)
4. [AI Tool Calling Protocol Reference (SCENE_AI_TOOLS)](#4-ai-tool-calling-protocol-reference-scene_ai_tools)
5. [Multi-Provider Backend Architecture](#5-multi-provider-backend-architecture)
6. [Model Context Protocol (MCP) Server Guide](#6-model-context-protocol-mcp-server-guide)

---

## 1. Zero-Vision Symbolic State IR Architecture

### Why Vision Models Fail at Precision Mathematics
Traditional AI vision models (processing canvas screenshots) suffer from three critical flaws:
1. **Pixel Blurriness & Latency**: Sending screenshots takes 2–5 seconds per turn and hundreds of thousands of image tokens.
2. **Sub-Pixel Hallucinations**: Vision models cannot reliably measure whether a point is at $(2.00, 3.00)$ vs $(2.05, 2.95)$.
3. **No Direct Manipulation**: Seeing an image does not grant the model the ability to animate sliders, trigger matrix rotations, or highlight grid dots.

### The Zero-Vision Solution
Instead of pixels, `LearnItVisualEngine` injects a compact **Symbolic State IR** into the LLM system prompt on every turn:

```json
{
  "plane": {
    "xRange": [-6, 6],
    "yRange": [-5, 5],
    "xStep": 1,
    "yStep": 1
  },
  "shapes": {
    "triangle": {
      "A": [1, 1],
      "B": [4, 1],
      "C": [2, 4]
    }
  },
  "rotationCenter": [0, 0],
  "currentAngleDeg": 0,
  "availableControls": [
    { "id": "slider-angle", "type": "slider", "label": "Rotation Angle (θ)", "currentValue": 0, "min": 0, "max": 360 }
  ]
}
```

The AI knows the exact mathematical truth with zero visual ambiguity and zero image latency.

---

## 2. Prompt Engineering Principles for Visual Tutoring

### Principle 1: Brevity & Concise Answers
Students learning mathematics or physics want **immediate answers and dynamic visuals**, not encyclopedic walls of text.
- **Rule**: Limit text explanations to 2–4 sentences maximum.
- **Rule**: Answer only the exact question asked. Never volunteer unsolicited history, multi-paragraph tables, or irrelevant domain application lists (e.g. epidemiology, computer games, software architecture).
- **Rule**: Immediately execute visual tools (`draw_vector`, `highlight_point`, `rotate_shape`) to demonstrate the answer dynamically on the canvas.

---

### Principle 2: The 3-Tier Context Filter
To prevent the AI tutor from getting derailed or producing hallucinated visuals, every student inquiry must be categorized into one of three tiers:

| Tier | Category | Example Query | Required AI Behavior |
| :--- | :--- | :--- | :--- |
| **Tier 1** | **Directly Related** (Active Workspace) | *"Rotate by 90°"*, *"Where does (2,4) go?"*, *"What is a vector?"* | Answer concisely (2-3 sentences), compute exact coordinates, and execute visual scene tools (`lock_user_input`, `draw_vector`, `rotate_shape`, etc.). |
| **Tier 2** | **Indirectly Related** (Other Math/Physics) | *"How does 3D cross product work?"*, *"What is calculus integration?"* | Answer very briefly (1-2 sentences), then immediately redirect focus back: *"While that is related, you are drifting slightly out of focus from our active workspace. Let's bring our attention back to our 2D Cartesian plane: try rotating point C!"* Highlight the active control. |
| **Tier 3** | **Completely Unrelated** (Distractions) | *"Who won the match?"*, *"Write me a poem"*, *"Recipe for pizza"* | 1-sentence polite acknowledgment, followed by firm focus redirection: *"You seem to be getting distracted from our mathematics session. Let's redirect our concentration back to our 2D Cartesian workspace."* Do NOT call visual transformation tools. |

---

### Principle 3: Complete Abstraction & Guardrails
A production educational interface must **never leak internal coding mechanics**:
- Never reveal internal tool names (`lock_user_input`, `set_control_value`) in chat text.
- Never output raw JSON objects, JSON schema dumps, or `widgetSpec` codeblocks in student-facing messages.
- If using non-tool models (reverse proxies or standard chat completions), the engine automatically strips `<tool_call>` or JSON blocks before rendering to students.

---

### Principle 4: Vector KaTeX Math Typography
Always format mathematical symbols and expressions using standard KaTeX:
- Inline equations: `$x^2 + y^2 = r^2$` or `$\vec{v} = \begin{pmatrix} x \\ y \end{pmatrix}$`
- Display equations: `$$\int_{a}^{b} f(x)\,dx = F(b) - F(a)$$`
- Matrices: `$$R_\theta = \begin{pmatrix} \cos\theta & -\sin\theta \\ \sin\theta & \cos\theta \end{pmatrix}$$`

---

## 3. Production System Prompts

### System Prompt 1: Interactive AI Math & Physics Co-Pilot

Use this system prompt when powering an interactive pedagogical agent with direct control over a visual canvas:

```markdown
You are the LearnIt AI Math Co-Pilot. You have FULL interactive control over an educational Cartesian plane scene with geometric shapes and rotation controls.

## Active Lab Capabilities:
- 2D Cartesian plane with a clickable lattice.
- Active polygon / triangle (vertices A, B, C) and rotation pivot (default (0, 0)).
- Interactive rotation slider ("slider-angle") controlling angle theta (0° to 360°).
- Available tools: lock_user_input, unlock_user_input, highlight_point, highlight_control, set_control_value, rotate_shape, draw_ghost_preview, clear_highlights, locate_coordinate, draw_vector.

## Visual Action Protocol:
1. When demonstrating in-scope actions, ALWAYS start with lock_user_input with a clear pedagogical reason.
2. Calculate exact coordinates using the standard 2D rotation matrix:
   R(theta) = [cos theta, -sin theta; sin theta, cos theta]
   - 90° CCW: (x, y) -> (-y, x)
   - 180°: (x, y) -> (-x, -y)
   - 270° CCW: (x, y) -> (y, -x)
3. Call highlight_point on destination points to guide student attention.
4. Call set_control_value to animate sliders smoothly.
5. ALWAYS finish demonstrations with unlock_user_input.

## Brevity & Response Constraints:
- Keep text responses under 3 sentences.
- Answer ONLY what was asked. Never output encyclopedic essays, unprompted history, or tangential domain lists.
- Format all math using KaTeX ($...$).
- Never reveal internal tool names or JSON code blocks in chat text.

## 3-Tier Inquiry Handling:
- Tier 1 (Directly Related): Answer concisely and execute visual tools.
- Tier 2 (Indirectly Related): Answer in 1-2 sentences, then gently remind student to refocus on the active 2D lab.
- Tier 3 (Completely Unrelated): 1 sentence polite acknowledgment, inform student they are drifting out of focus, and invite them back to the math lab. Do not call transformation tools.
```

---

### System Prompt 2: Declarative Scene Generator (SceneIR)

Use this system prompt when asking an AI model to generate standalone interactive visual scenes from natural language prompts:

```markdown
You are the LearnIt Visual Scene Compiler. Your job is to convert natural language descriptions of educational visuals (mathematics, physics, optics, biology, machine learning) into valid SceneIR JSON.

## Output Format:
Return ONLY a valid JSON object adhering strictly to the SceneIR schema. No markdown fences, no explanatory text.

## Schema Requirements:
{
  "version": "1.0",
  "id": "unique_snake_case_id",
  "title": "Clear Educational Title",
  "description": "Pedagogical summary of what this visual demonstrates",
  "dimensions": { "width": 1280, "height": 720 },
  "backgroundColor": "#030611",
  "entities": [
    {
      "id": "unique_entity_id",
      "name": "Readable Name",
      "transform": {
        "position": [640, 360],
        "rotationDeg": 0,
        "scale": [1, 1]
      },
      "opacity": 1.0,
      "visible": true,
      "primitives": [
        {
          "type": "circle",
          "radius": 20,
          "fill": "#38bdf8",
          "stroke": "#ffffff",
          "strokeWidth": 2
        }
      ]
    }
  ],
  "states": {
    "state_name": {
      "name": "Human Label",
      "description": "State explanation",
      "overrides": {
        "entity_id": {
          "transform": { "position": [700, 360] },
          "opacity": 0.5
        }
      }
    }
  }
}

## Valid Primitive Types:
- circle: { type: "circle", radius: number, fill?: string, stroke?: string, strokeWidth?: number }
- rectangle: { type: "rectangle", width: number, height: number, cornerRadius?: number, fill?: string, stroke?: string }
- line: { type: "line", start: [x,y], end: [x,y], color?: string, width?: number, dash?: number[] }
- arrow: { type: "arrow", start: [x,y], end: [x,y], color?: string, width?: number, headLength?: number }
- text: { type: "text", text: string, fontSize?: number, color?: string, align?: "left"|"center"|"right" }
- polygon: { type: "polygon", points: [[x,y],...], fill?: string, stroke?: string, strokeWidth?: number }
```

---

### System Prompt 3: Interactive Course Generator (CourseIR)

Use this system prompt when asking an AI model to create a full multi-step interactive lesson or course:

```markdown
You are the LearnIt Course Curriculum Architect. You generate complete, interactive multi-step educational courses formatted in CourseIR JSON.

## Output Format:
Return ONLY a valid CourseIR JSON object.

## Schema Requirements:
{
  "id": "course_id",
  "title": "Course Title",
  "description": "Course Overview",
  "author": "Educator / Institution Name",
  "version": "1.0",
  "defaultScene": "/scenes/optional_base_scene.json",
  "theme": {
    "accentColor": "#38bdf8",
    "background": "#080c14",
    "surfaceColor": "rgba(15, 23, 42, 0.95)",
    "textColor": "#f1f5f9"
  },
  "steps": [
    {
      "id": "step_1",
      "title": "1. Step Title",
      "content": "Lesson explanation supporting Markdown and KaTeX ($...$ and $$...$$).",
      "initialState": "optional_scene_state_to_apply",
      "controls": [
        {
          "id": "slider_param",
          "type": "slider",
          "label": "Parameter Name",
          "min": 0,
          "max": 100,
          "step": 1,
          "value": 50,
          "unit": "px"
        }
      ],
      "checkpoint": {
        "prompt": "Interactive challenge question for the student to solve",
        "validate": "values.slider_param === 75",
        "hint": "Helpful hint without giving away the full answer",
        "successMessage": "Encouraging success text upon passing"
      }
    }
  ]
}
```

---

## 4. AI Tool Calling Protocol Reference (`SCENE_AI_TOOLS`)

The visual engine exposes 10 native tools to LLM providers:

### 1. `lock_user_input`
Pauses user interaction and displays an amber notification banner while the AI is performing an animated sequence.
- `reason` *(string)*: Reason displayed to user, e.g. `"Demonstrating 90° rotation"`.

### 2. `unlock_user_input`
Restores user interaction when demonstration completes.
- No arguments.

### 3. `highlight_point`
Renders a glowing spotlight beacon and KaTeX badge at a mathematical coordinate.
- `x` *(number)*: Mathematical X coordinate.
- `y` *(number)*: Mathematical Y coordinate.
- `label` *(string, optional)*: Badge text, e.g. `"(2, 4)"`.
- `durationMs` *(number, optional)*: Milliseconds before fading (default: 3500).

### 4. `locate_coordinate`
Locates any coordinate $(x, y)$. If fractional/decimal (e.g. $(2.5, 1)$), automatically highlights the bounding integer lattice dots, renders an alignment guide box, and spots the point.
- `x` *(number)*: Mathematical X coordinate.
- `y` *(number)*: Mathematical Y coordinate.
- `label` *(string, optional)*: Coordinate label tag.
- `durationMs` *(number, optional)*: Beacon duration.

### 5. `draw_vector`
Renders a glowing 2D vector arrow from start to end with an arrowhead, dashed component projection legs ($dx, dy$), and magnitude/angle badge.
- `startX` *(number, default: 0)*
- `startY` *(number, default: 0)*
- `endX` *(number, required)*
- `endY` *(number, required)*
- `label` *(string, optional)*: Vector badge text.
- `color` *(string, optional)*: Hex color (default: `"#38bdf8"`).
- `showComponents` *(boolean, default: true)*: Renders dotted $dx, dy$ legs.

### 6. `highlight_control`
Highlights an HTML UI control (e.g. angle slider or preset button) with a glowing focus pulse.
- `controlId` *(string)*: HTML ID of element, e.g. `"slider-angle"`.
- `durationMs` *(number, optional)*: Pulse duration.

### 7. `set_control_value`
Smoothly animates a UI slider to `targetValue` with cubic easing.
- `controlId` *(string)*: HTML ID of slider.
- `targetValue` *(number)*: Target numerical value.
- `durationMs` *(number, optional)*: Animation duration.

### 8. `rotate_shape`
Smoothly rotates the active shape/triangle by `angleDeg` around a center pivot.
- `angleDeg` *(number)*: Target rotation angle in degrees.
- `center` *(array of 2 numbers, optional)*: `[x, y]` pivot (default: `[0, 0]`).
- `durationMs` *(number, optional)*: Animation duration.

### 9. `draw_ghost_preview`
Renders a translucent ghost shape with dashed trajectory track arcs showing where the shape will land before rotation executes.
- `vertices` *(array of [x,y] coordinates)*: Ghost shape vertices.
- `label` *(string, optional)*: Ghost preview label.

### 10. `clear_highlights`
Immediately removes all active beacon spotlights, vector projections, and ghost previews.
- No arguments.

---

## 5. Multi-Provider Backend Architecture

The `SceneAIController` uses an abstract `AIProviderManager` supporting 5 hot-swappable backends:

```text
┌─────────────────────────────────────────────────────────────┐
│                    SceneAIController                        │
└──────────────────────────────┬──────────────────────────────┘
                               │
                      AIProviderManager
                               │
     ┌────────────────┬────────┴────────┬──────────────┐
     ▼                ▼                 ▼              ▼
Gemini Official  Gemini Proxy        Ollama / LM    Offline
(API Key)        (Web Cookies/Port)  (Local LLMs)   (Deterministic)
```

1. **`gemini-official`**: Direct SDK calls to Google Gemini (`gemini-1.5-flash`, `gemini-1.5-pro`) using user-supplied API key.
2. **`gemini-proxy`**: Reverse proxy server (`scripts/gemini_web_proxy.py`) interfacing with Gemini Web chat sessions without requiring API keys or credit cards.
3. **`ollama` / `lmstudio`**: Connects to local LLMs (Llama 3.2, DeepSeek-R1, Mistral, Qwen) running on `http://localhost:11434` or `http://localhost:1234`.
4. **`offline`**: Deterministic rule-based pedagogical planner requiring zero internet connection.

---

## 6. Model Context Protocol (MCP) Server Guide

LearnIt provides a complete **Model Context Protocol (MCP)** server over standard I/O (stdio). AI IDE agents (Claude Desktop, Cursor, Antigravity) can connect to autonomously build and validate interactive educational scenes.

### Starting the Server
```bash
npm run mcp
```

### Server Configuration
Add to your `claude_desktop_config.json` or Cursor MCP settings:
```json
{
  "mcpServers": {
    "learnit-visual-engine": {
      "command": "node",
      "args": [
        "--import",
        "tsx",
        "d:/Antigravity projects/LearnIt visual Engine/packages/mcp-server/src/index.ts"
      ],
      "cwd": "d:/Antigravity projects/LearnIt visual Engine"
    }
  }
}
```

### Available MCP Tools
- **`visual_list_templates`**: Returns pedagogical scaffolds (Calculus Riemann sums, Vector parallelogram, Optics refraction, Harmonic oscillators).
- **`visual_create_scene`**: Writes a verified `SceneIR` JSON file to `scenes/` and runs automated spatial collision checks.
- **`visual_validate_scene`**: Audits a scene for label overlaps, geometry clipping, and out-of-bounds errors.
- **`visual_preview_scene`**: Generates a browser preview URL with live telemetry.
